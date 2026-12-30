'use strict'
// The map and gallery work before opening the book. Only the first reading action
// needs the full text. A local script also works for an independent file: tool.
const AtlasBook = (() => {
  let rows, pictures, pending
  function image(file) {
    const source = document.getElementById('atlas-images')
    if (!pictures && source) {
      pictures = JSON.parse(source.textContent)
      source.remove()
    }
    return pictures ? pictures[file] : './images/' + file
  }
  function plainText(part) {
    if (typeof part === 'string') return part
    const [kind, ...children] = part
    if (kind === 'img') return '〔嵌字〕'
    if (kind === 'foot') return children[1]
    return children.map(plainText).join('')
  }
  function prepare(data) {
    if (!data?.rows?.[41] || !data.rows[10282]) throw Error('原文数据不完整')
    for (const [id, line] of Object.entries(data.rows)) {
      DB.book[id] = DB.figs[id]?.[0] || (id === '20' ? '封面' :
        typeof line === 'string' ? line : line.map(plainText).join(''))
    }
    rows = data.rows
  }
  function load() {
    if (rows) return Promise.resolve()
    if (pending) return pending
    const block = document.getElementById('atlas-original')
    if (block) {
      prepare(JSON.parse(block.textContent))
      block.remove()
      return Promise.resolve()
    }
    const script = document.createElement('script')
    pending = new Promise((resolve, reject) => {
      script.onload = () => {
        try { prepare(window.AtlasOriginal); resolve() } catch (error) { reject(error) }
      }
      script.onerror = () => reject(Error('载入失败'))
      script.src = './data/original.js'
      document.head.append(script)
    }).finally(() => {
      delete window.AtlasOriginal
      script.remove()
      pending = null
    })
    return pending
  }
  function format(part, id) {
    if (typeof part === 'string') return esc(part)
    const [tag, ...children] = part
    if (tag === 'img') return '<img class="glyph" alt="〔原书嵌字〕" src="'+image(children[0])+'">'
    if (tag === 'foot') {
      const [dest, mark] = children
      return button('foot:'+dest, esc(mark), 'noteref', (dest>id?'查看注释':'返回正文')+mark)
    }
    if (!['i','b','sub','sup'].includes(tag)) return ''
    return '<'+tag+'>'+children.map(child=>format(child,id)).join('')+'</'+tag+'>'
  }
  function html(id) {
    const line = rows?.[id]
    return Array.isArray(line) ? line.map(part=>format(part,id)).join('') : esc(line)
  }
  return {image, load, html, get ready(){return !!rows}}
})()

function bookTop(ref,q) {
  const id=ref?ranges(ref)[0][0]:0
  const list=[['','选择章节'],[20,'卷首与献词'],...DB.chapters.map(i=>[i,DB.heads[i]])]
  const current=id===0?'':id<41?20:DB.chapters[lastLE(DB.chapters,id)]
  return field('qbook','搜索原文、注释或事件',q)+'<div class="field"><select id="bookSel" aria-label="选择原书章节">'+
    options(list,current)+'</select>'+button('bookindex','全书目录','chip')+'</div>'
}

let bookLoad=0
function reader(ref='',q='') {
  if (!AtlasBook.ready) {
    const token=++bookLoad
    modalType='loadingBook'
    modal('原书查阅','',true)
    $('body').innerHTML='<p role="status">正在打开《天朝的崩溃》…</p>'
    const current=()=>token===bookLoad&&modalType==='loadingBook'
    Promise.resolve().then(()=>AtlasBook.load()).then(()=>{
      if(current())reader(ref,q)
    }).catch(()=>{
      if(!current())return
      $('body').innerHTML='<p role="alert">暂时无法打开原文，请重试或使用完整离线版。</p><button id="bookRetry" class="chip">重新加载</button>'
      $('bookRetry').onclick=()=>reader(ref,q)
    })
    return
  }
  modalType='read'
  readerRef=String(ref)
  readerQuery=q
  modal('原书查阅',bookTop(ref,q),true)
  $('qbook').oninput=()=>{readerQuery=$('qbook').value;bookBody()}
  $('bookSel').onchange=()=>reader($('bookSel').value)
  bookBody()
}

function bookDirectory() {
  const list=ids.filter(n=>DB.heads[n]!=='注释').map(n=>{
    const title=esc(DB.heads[n])
    return button('read:'+n,DB.chapters.includes(n)?'<b>'+title+'</b>':'<span>'+title+'</span>',
      DB.chapters.includes(n)?'ev bookChapter':'ev bookSection')
  }).join('')
  return '<div class="bookIntro"><img src="'+AtlasBook.image('cover.jpg')+'" alt="天朝的崩溃封面" width="600" height="791">'+
    '<div><h3>天朝的崩溃</h3><p>鸦片战争再研究</p><p class="sm">茅海建 著<br>生活·读书·新知三联书店<br>2014 年 10 月</p></div></div>'+
    '<div class="pillrow bookTools">'+button('read:20','卷首与献词','chip')+button('atlas:maps','战场图','chip')+
    button('atlas:charts','表格与编制图','chip')+button('names','人名、船名对照','chip')+'</div>'+
    '<p class="sm">点注号往返正文与注释，点图表可放大。行号用于定位原文，段落旁的「地图」可查看相关事件。</p>'+list
}

function bookSearch(q) {
  const needle=q.toLowerCase()
  const matches=[]
  B.forEach((s,i)=>{if(s && s.toLowerCase().includes(needle))matches.push(i)})
  const events=E.filter(e=>e.str.toLowerCase().includes(needle))
  const body=$('body')
  body.innerHTML='<p class="sm" role="status">原文 '+matches.length+' 处 · 地图事件 '+events.length+' 条</p>'+
    (events.length?'<details class="bookEvents"><summary>查看匹配的地图事件</summary></details>':'')+
    (events.length||matches.length?'':'<p class="empty">未找到匹配内容，请缩短关键词或从目录查找。</p>')+
    '<div id="bookHits"></div>'
  const extra=body.querySelector('details')
  if(extra)extra.ontoggle=()=>{
    if(extra.open&&!extra.querySelector('.ev'))extra.insertAdjacentHTML('beforeend',events.map(e=>item(e)).join(''))
  }
  let offset=0
  const hits=$('bookHits')
  function append(){
    const page=matches.slice(offset,offset+60)
    const html=page.map(i=>{
      const s=B[i],k=s.toLowerCase().indexOf(needle)
      const text=(k>35?'…':'')+esc(s.slice(Math.max(0,k-35),k))+'<mark>'+esc(s.slice(k,k+q.length))+'</mark>'+
        esc(s.slice(k+q.length,k+q.length+55))+(k+q.length+55<s.length?'…':'')
      return button('read:'+i,'<div><small>'+esc(labelRef(i))+' · '+i+'</small><div class="found">'+text+'</div></div>','ev')
    }).join('')
    hits.insertAdjacentHTML('beforeend',html)
    offset+=page.length
    if(offset>=matches.length)more.hidden=true
  }
  const more=document.createElement('button')
  more.textContent='显示更多结果'
  more.className='chip'
  body.append(more)
  more.onclick=append
  append()
}

function bookBody(){
  const body=$('body'),q=readerQuery.trim(),ref=readerRef
  body.className='dbody'
  body.scrollTop=0
  if(q)return bookSearch(q)
  if(!ref){body.innerHTML=bookDirectory();return}
  const spans=ranges(ref), n=spans[0][0]
  const chapterIndex=lastLE(DB.chapters,n)
  const start=n<41?1:DB.chapters[chapterIndex]
  const end=n<41?41:DB.chapters[chapterIndex+1]||B.length
  const links=spans.map(([l,r])=>button('read:'+l+(r!==l?'-'+r:''),l===r?'第 '+l+' 行':l+'–'+r+' 行','chip')).join('')
  body.classList.add('reader')
  const nav='<div id="refNav"><div class="meta">'+esc(labelRef(ref))+'</div><div class="pillrow">'+links+
    (active&&ref!==active.ref?button('read:'+active.ref,'本条出处','chip'):'')+
    button('gotoCurrent','回到地图','chip on')+'</div></div>'
  body.innerHTML=nav+B.slice(start,end).map((s,j)=>bookBlock(start+j,s,spans)).join('')+chapterNav(start,end)
  const target=$('b'+n)
  if(target){
    body.scrollTop=target.getBoundingClientRect().top-body.getBoundingClientRect().top-$('refNav').offsetHeight-12
    target.focus({preventScroll:true})
  }
}

function bookBlock(i,s,spans){
  if(!s)return ''
  const hit=spans.some(([l,r])=>i>=l&&i<=r)
  const count=linesToEvents.get(i)?.length
  const num='<small>'+i+(i===9943?button('names','打开中外文对照索引','linebtn'):'')+
    (count?button('frompara:'+i,'地图 · '+count+' 条','linebtn'):'')+'</small>'
  const start=' id="b'+i+'" tabindex="-1" class="'+(hit?'target':'')+'"'
  if(i===20)return '<figure'+start+'><img class="frontCover" src="'+AtlasBook.image('cover.jpg')+'" width="600" height="791" alt="天朝的崩溃封面"></figure>'
  if(DB.figs[i])return '<figure'+start+'>'+num+button('figure:'+i,figImg(i)+'<span>'+esc(s)+' · 轻点放大</span>','readerfig')+'</figure>'
  const content=AtlasBook.html(i)
  return '<p'+start+'>'+num+(DB.heads[i]?'<b>'+content+'</b>':content)+'</p>'
}
