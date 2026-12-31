'use strict'
// 对应山河纪读 server.py 的 search()。每次载入书库只创建一次，切换范围复用索引。
window.createShanheSearch = function createShanheSearch({books, guides, topics}, {source, joins, shared, convert}) {
  const table = Object.assign(Object.create(null), convert)
  Array.from('産衆羣説爲裏彙臺祕餘準啓').forEach((ch,i) => { table[ch] = '产众群说为里汇台秘余准启'[i] })
  function clean(text) {
    let result = ''
    for (const ch of text.normalize('NFKC')) result += table[ch] || ch
    return result.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')
  }

  const aliases = new Map(Object.entries({
    '洛甫':'张闻天', '罗迈':'李维汉', '毛主席':'毛泽东', '毛润之':'毛泽东', '润之':'毛泽东',
    '周总理':'周恩来', '刘主席':'刘少奇', '中国人民政治协商会议共同纲领':'共同纲领', '政協':'政协'
  }))
  // 同名异文只在已有证据的页上展开。页序和阅读章上限以各卷的印刷顺序为准。
  const variants = new Map(Object.entries({
    'person:徐冰':['徐冰','邢西萍'], 'person:茅盾':['茅盾','沈雁冰'],
    'person:吳組緗':['吳組緗','吳祖湘'], 'person:于風政':['于風政','于政風'],
    'person:從維熙':['從維熙','叢維熙'], 'person:秦兆陽':['秦兆陽','何直'],
    'doc:組織部新來的青年人':['組織部新來的青年人','組織部來了個年輕人']
  }))
  const pages = {}
  for (const book of Object.values(books)) {
    const v = book.v
    pages[v] = []
    let ceiling = 0
    book.order.forEach((p, pos) => {
      const [,chapter,,,,sid] = book.pagesInfo[p]
      ceiling = Math.max(ceiling, chapter || 0)
      pages[v][p] = {v, p, chapter, ceiling, pos, sid, joins:[], variants:new Map()}
    })
  }
  for (const g of Object.values(guides)) {
    const volume = pages[g.volume]
    for (const p of g.prefacePages || []) volume[p].sid = g.id
    for (const card of g.cards) {
      const terms = variants.get(card.entity)
      if (!terms) continue
      const [a,b] = terms.map(clean)
      for (const p of card.refs) volume[p].variants.set(a,b).set(b,a)
    }
  }
  pages[3]?.[487]?.variants.set(clean('馬寒冰'),clean('馬寒'))
  pages[3]?.[524]?.variants.set(clean('許彧青'),clean('許或青'))
  for (const rule of shared) pages[rule.v][rule.p].pair = rule
  for (const [v,p,j,sid,a,b,label='正文'] of joins) {
    pages[v][p].joins.push({next:pages[v][j], sid, a, b, left:clean(a), right:clean(b), label})
  }
  const body = (sid,raw) => ({sid, raw, index:clean(raw)})
  const entries = source.map(([v,p,meta,raw]) => {
    const page = pages[v][p]
    page.title = body(page.sid, meta)
    if (page.pair) {
      // 两节共页时，检索词不能从上半节末尾延伸到下半节开头。
      const cut = raw.indexOf('\n')
      page.bodies = [body(page.pair.left,raw.slice(0,cut)),body(page.pair.right,raw.slice(cut+1))]
    } else page.bodies = [body(page.sid,raw)]
    return page
  })

  // 先按匹配优先级分页，再将本批次命中位置还原到含标点的原书字形。
  // indexOf 的偏移按 UTF-16 计算，摘录长度按原文码点计算，兼容扩展汉字和兼容字。
  const lengths = new Map()
  function excerpt({v,p,sid,kind,rank,raw,at,term,split}) {
    const chars = Array.from(raw)
    let offset = 0, lo = -1, hi = chars.length
    for (let i=0; i<chars.length; i++) {
      const ch = chars[i]
      if (!lengths.has(ch)) lengths.set(ch,clean(ch).length)
      offset += lengths.get(ch)
      if (lo < 0 && offset > at) lo = i
      if (offset >= at + term.length) { hi = i+1; break }
    }
    lo = Math.max(lo,0)
    const text = (lo>38?'…':'') + chars.slice(Math.max(0,lo-38),hi+42).join('') + (hi+42<chars.length?'…':'')
    const match = chars.slice(lo,hi).join('')
    const item = {v,p,text,kind,rank,match,sid}
    if (split) {
      const pivot = Array.from(split.a).length
      item.head = chars.slice(lo,pivot).join('')
      item.tail = chars.slice(pivot,hi).join('')
      item.continued = split.next.p
    }
    return item
  }

  // 外部补充只检索已收录的来源信息与图注，绝不请求来源网址。
  let sources
  function external() {
    const rows = []
    for (const [v, review] of Object.entries(topics.reviews || {})) {
      if (review.version !== books[v].id) continue
      for (const item of Object.values(review.sources)) {
        rows.push({v:+v, chapter:Infinity, item, fields:[clean(JSON.stringify(item))]})
      }
    }
    for (const g of Object.values(guides)) {
      const captions = new Map()
      for (const z of g.visuals) {
        const caption = clean(z.title + z.details.join(''))
        for (const id of z.src) {
          if (!captions.has(id)) captions.set(id,[])
          captions.get(id).push(caption)
        }
      }
      for (const item of g.sources || []) {
        rows.push({v:g.volume, chapter:g.chapter, item, fields:[clean(JSON.stringify(item)), ...(captions.get(item.id)||[])]})
      }
    }
    return rows
  }

  return function search(params) {
    const key = Array.from(clean(params.get('q') || '')).slice(0,100).join('')
    if (!key) return {count:0,items:[]}
    const terms = aliases.has(key) ? [key,aliases.get(key)] : [key]
    const v = Number(params.get('v') || 2), p = Number(params.get('p') || 1)
    const scope = params.get('scope') || 'all', limit = params.get('limit') === '1'
    const start = Math.max(0, Number(params.get('start')) || 0)
    const here = pages[v][p], section = scope === 'section'
    const requested = params.get('sid')
    const sid = here.pair && (requested === here.pair.left || requested === here.pair.right) ? requested : here.sid
    if (scope === 'external') {
      if (!sources) sources = external()
      const hits = sources.filter(row =>
        (!limit || row.v<v || (row.v===v && row.chapter<=here.ceiling)) &&
        row.fields.some(field => terms.some(term => field.includes(term))))
      return {count:hits.length,items:hits.slice(start,start+60).map(row=>row.item)}
    }
    const visible = page => !limit || page.v<v || (page.v===v &&
      (page.chapter ? page.chapter<=here.ceiling : page.pos<=here.pos))
    const alt = key.replaceAll('跟著','跟着').replaceAll('存在著','存在着')
    function find(page) {
      const {v,p,title,pair} = page
      let choices = terms
      if (alt!==key && v===3 && [362,364,366].includes(p)) choices = choices.concat(alt)
      if (page.variants.has(key)) choices = choices.concat(page.variants.get(key))
      for (const term of choices) {
        const alias = term===key ? '' : '别名或异文 · '+term
        const hit = section && pair && sid!==pair.right ? -1 : title.index.indexOf(term)
        const rank = (alias ? 2 : 0) + (hit>=0 ? 0 : 1)
        for (const part of page.bodies) {
          if (section && part.sid!==sid) continue
          const at = part.index.indexOf(term)
          if (at>=0) return {v,p,sid:part.sid,raw:part.raw,at,term,rank,kind:alias || (hit>=0?'目录与原文':'正文或注释')}
        }
        if (hit>=0) return {v,p,sid:title.sid,raw:title.raw,at:hit,term,rank,kind:alias?'目录 · '+alias:'目录'}
        if (term.length<2) continue
        for (const split of page.joins) {
          if ((section && split.sid!==sid) || !visible(split.next)) continue
          const cut = term.length-1, tail = split.left.slice(-cut)
          const pos = (tail + split.right.slice(0,cut)).indexOf(term)
          if (pos>=0) {
            const kind = split.label+'跨页 · 续见 PDF '+split.next.p+(alias?' · '+alias:'')
            return {v,p,sid:split.sid,raw:split.a+split.b,at:split.left.length-tail.length+pos,term,rank,kind,split}
          }
        }
      }
    }
    const hits = []
    for (const page of entries) {
      if (((scope==='volume' || section) && page.v!==v) || !visible(page)) continue
      if (section && !page.bodies.some(part=>part.sid===sid && (sid || page.p===p))) continue
      const hit = find(page)
      if (hit) hits.push(hit)
    }
    hits.sort((a,b)=>a.rank-b.rank)
    return {count:hits.length,items:hits.slice(start,start+60).map(excerpt)}
  }
}
