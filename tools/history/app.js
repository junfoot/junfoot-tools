'use strict'
const $=q=>document.querySelector(q), main=$('#main'),sheet=$('#sheet')
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[x])
const cn='〇一二三四五六七八九十', vol=v=>B?.[v]?.short||'第'+cn[v]+'卷', key='shanhe-reader-1'
let B,G,T,S=readStore.load(key),wide=false,book,info,g,tab='人物',zoom=100,context='',timer,historyStack=[],request=0
let scrollSave=0
function save(){
 clearTimeout(scrollSave);scrollSave=0
 return readStore.save(S)
}
// 屏幕上随时保留准确位置，滚动中合并写入。翻页、离开窗口或刷新时立即落盘。
function saveScroll(){
 if(!scrollSave)scrollSave=setTimeout(save,120)
}
addEventListener('pagehide',()=>{if(scrollSave)save()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&scrollSave)save()})
const get=staticReader.get
const btn=(a,s,v='',cls='')=>'<button class="'+cls+'" data-a="'+a+'" data-v="'+esc(v)+'">'+s+'</button>'
const scan=(v,p,w)=>w===240?'./covers/'+v+'.jpg':[v,p,w].join(':')
const fold=(t,s,o=false)=>'<details '+(o?'open':'')+'><summary>'+t+'</summary>'+s+'</details>'
const starts=(v,p)=>Object.values(G).find(x=>x.volume==v&&x.pages[0]==p)
const tail=(v,p)=>Object.values(G).find(x=>x.volume==v&&x.pages[1]==p&&x.id!==B[v].pagesInfo[p][5])
const evidence=(v,p)=>g&&g===tail(v,p)?'evidence':'scan'
const ref=(v,p,t='',cls='cite',mode='scan')=>btn('go',t||'PDF '+p,[v,p,cls==='cite'?evidence(v,p):mode],cls)
const jump=x=>relatedLink(g,x,false)
function loc(v,p){
 let [n,c,s,title,state]=B[v].pagesInfo[p]
 if(B[v].extra)return vol(v)+(c?'／第'+c+'章':'')+'／PDF '+p
 return vol(v)+(c?'／第'+(cn[c]||'十'+cn[c-10])+'章':'')+(tail(v,p)?'／第'+cn[tail(v,p).section]+'节末、'+(s?'第'+cn[s]+'节':'后续内容'):s?'／第'+cn[s]+'节':'')+(n?'／'+(state.includes('推定')||state.includes('定位')?'约':'')+n+' 页':'')+'／PDF '+p
}
function cite(ps,v=g?.volume||2,owner=g){
 return ps.filter(p=>allowedPage(v,p)).map(p=>{
  const b=B[v].pagesInfo[p]
  const title=(b[0]?(/推定|定位/.test(b[4])?'约第 ':'第 ')+b[0]+' 页 · ':'')+'PDF '+p
  const sid=owner?.volume===v&&(owner.pages.includes(p)||b[5]===owner.id)?owner.id:''
  const choose=!sid&&tail(v,p)&&starts(v,p)?'data-both="true" ':''
  const link=btn('go',title,[v,p,'scan'],'cite').replace('<button ','<button data-sid="'+sid+'" '+choose)
  return '<span title="'+esc(loc(v,p))+'">'+link+'</span>'
 }).join(' ')
}
function msg(s){clearTimeout(timer);$('#toast').textContent=s;timer=setTimeout(()=>$('#toast').textContent='',2400)}
function modal(title,body){
 sheet.classList.remove('lightbox')
 sheet.setAttribute('aria-labelledby','sheetTitle')
 sheet.innerHTML='<div class="dialoghead"><h2 id="sheetTitle">'+title+'</h2>'+btn('close','×').replace('<button ','<button aria-label="关闭" ')+'</div>'+body
 if(!sheet.open)sheet.showModal()
 sheet.scrollTop=0
}
const id=(v,p)=>B[v].id+':'+p, cur=()=>id(S.v,S.p)
function mountain(){
 let paths=''
 for(let j=0;j<3;j++){
  for(let i=0;i<28;i++){
   let d=''
   for(let x=0;x<=700;x+=4){
    let y=206-x*.11+46*j+3*i-(45+15*Math.cos(x/33))*Math.sin(x/65+j*5)-27*Math.cos(x/40+j*4)-9*Math.sin(x/14+j*8+i*.05)-4*Math.cos(x/6+j*3)
    d+=(x?'L':'M')+x+' '+y.toFixed(1)
   }
   paths+='<path d="'+d+'" fill="none" stroke="#296152" stroke-width=".95" opacity="'+(.26+j*.13)+'"/>'
  }
 }
 return '<svg class="mountains" viewBox="0 0 700 250" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="fade"><stop stop-color="#e5ebe1"/><stop offset=".64" stop-color="#e5ebe1" stop-opacity="0"/></linearGradient></defs><circle cx="475" cy="79" r="37" fill="#b95e41"/>'+paths+'<rect width="700" height="250" fill="url(#fade)"/></svg>'
}
function home(){
 if($('.desk')&&book?.v===S.v&&+$('#page').value===S.p){rememberSpot();save()}
 clearSearchTools()
 returnPoint=null
 sheet.close();document.body.className='';historyStack=[];context='';g=null;let b=B[S.v],a=b.pagesInfo[S.p]
 main.innerHTML='<div class="wrap"><section class="hero">'+mountain()+'<div class="label">'+(S.started?'继续阅读':'从第二卷封面读起')+'</div><h1>'+(S.started?esc(a[3]):esc(b.name)+'　'+esc(b.sub))+'</h1><div>'+loc(S.v,S.p)+'</div><div class="row">'+btn('resume',S.started?'接着读　→':'开始阅读　→','','primary')+(S.started?'':btn('readSection','直接读第一章','v02c01s01'))+btn('notes','阅读手记')+'</div></section><div class="sectionTitle"><h2>中華人民共和國史</h2><small>本站藏书　7 卷 · 5,453 页　'+btn('about','版本与编校')+'</small></div><div class="shelf">'+Object.values(B).filter(x=>!x.extra).map(x=>btn('volume','<img alt="'+x.name+' 封面" src="'+scan(x.v,1,240)+'"><b>'+x.name+'</b><span>'+vol(x.v)+' · '+x.years+'</span><span>'+x.author+'　'+(S.seen[x.id]?'读至 PDF '+S.seen[x.id]:'')+'</span>',x.v,'book')).join('')+'</div><div class="sectionTitle"><h2>年代与空档</h2><small>虚线处缺卷，前史仍可检索</small></div><div class="timeline">'+Array.from({length:10},(_,i)=>B[i+1]?btn('volume',vol(i+1)+'<br>'+B[i+1].years,i+1):'<span>缺'+vol(i+1)+'<br>'+({0:'1953 以前',6:'1969—1971',8:'1977—1978'})[i]+'</span>').join('')+'</div><hr class="rule"><div class="sectionTitle"><h2>循题而读</h2>'+btn('explore','人物、年表与地点　→')+'</div><div class="topics">'+T.topics.map(([t,s],i)=>btn('topic','<h3>'+t+'　↗</h3><small>'+s+'</small>',i,'topic')).join('')+'</div><small>专题提供原文章节路径。全书 '+Object.keys(G).length+' 节可随文阅读。阅读进度与手记仅保存在当前浏览器，可在「阅读手记」中导出。</small></div>'
 if(validAnchor(S.checkpoint))$('.hero .row').insertAdjacentHTML('afterbegin',btn('resumeMain','回读正文 · '+vol(S.checkpoint.v)+' PDF '+S.checkpoint.p,'','primary'))
 window.extraBooks?.shelf()
 readStore.banner()
 window.scrollTo(0,0)
}
function volRead(v){
 const r=T.reviews?.[v]
 return r?.version===B[v].id?r:null
}
function auditItems(v,p){
 const r=volRead(v)
 if(!r||S.limit)return ''
 return r.checks.filter(x=>!p||x[3].includes(p)).map(([d,t,s,ps,keys])=>
  fold(esc(t),'<small>'+esc(d)+' · 编辑对读</small><p>'+esc(s)+'</p>'+cite(ps,v)+keys.map(k=>source(r.sources[k])).join(''))).join('')
}
function pairItems(v,p=0){
 if(S.limit)return ''
 return Object.values(T.pairs||{}).map(({versions,checks,sources})=>{
  const vs=Object.keys(versions)
  if(!versions[v]||vs.some(i=>versions[i]!==B[i].id))return ''
  const rows=checks.filter(x=>!p||x[6][v].includes(p))
  if(!rows.length)return ''
  const links=ps=>vs.map(i=>'<p>'+vol(+i)+' · '+esc(B[i].author)+'</p>'+cite(ps[i],+i)).join('')
  const h=rows.map(([,d,t,a,b,l,ps,keys])=>fold(esc(t),'<small>'+esc(d)+' · 编辑对读</small><p>'+esc(a)+'</p><p>'+esc(b)+'</p>'+links(ps)+fold('依据和限度','<p>'+esc(l)+'</p>'+keys.map(k=>source(sources[k])).join('')))).join('')
  return fold('跨卷核查　'+vs.map(i=>vol(+i)).join('与')+' · '+rows.length+' 处',h)
 }).join('')
}
function readVolume(v,p=0){
 const r=volRead(v),b=B[v]
 if(!r)return ''
 const kind=p?b.pagesInfo[p][6]:'',start=b.tocList.filter(x=>x.k==='节'&&x.s===1)
 const visible=!S.limit||v<S.v
 if(!visible&&!p)return '<small>已开启章节限制。关闭后可看全卷路线和卷末对读。</small>'
 const introKind=r.introKind||'導言',introLabel=introKind==='序言'?'序言':'导言'
 const parts=r.reading.filter(x=>!p||x[3].includes(p)||kind===introKind&&x[3].some(i=>b.pagesInfo[i][6]===introKind))
 let h=parts.map(([t,k,s,ps])=>fold(esc(t),'<div class="tag">'+esc(k)+'</div><p>'+esc(s)+'</p>'+cite(ps,v),!!p&&ps.includes(p))).join('')
 if(!p||kind===introKind)h+=ref(v,r.introPage||b.start,'从'+introLabel+'读起　·　'+(r.nIntro?'校读稿与 '+r.nIntro+' 条注释':'校读稿，'+introLabel+'无脚注'),'link','text')
 if(r.postscript&&(!p||kind==='後記'))h+=ref(v,r.postscript[0],'从后记读起　·　'+(r.nPost?'校读稿与 '+r.nPost+' 条注释':'校读稿，后记无脚注'),'link','text')
 if(!p){
  h=fold('读懂这一卷',h)+fold('沿着问题读各章',r.route.map((t,i)=>ref(v,start[i].p,'<small>第'+(i+1)+'章</small>'+esc(t),'link','guide')).join(''))
  h+=fold('大事记和正文怎样对读？　'+r.checks.length+' 处',auditItems(v,0))
  h+=pairItems(v)
 }
 if(!p||kind==='大事記'){
  let body=Object.entries(r.years).map(([y,ls])=>{
   const a=ls.filter(x=>!p||x[2].includes(p))
   return a.length?fold(y+' 年　'+a.length+' 条',a.map(([d,t,ps])=>'<p><b>'+esc(d)+'</b>　'+esc(t)+'</p>'+cite(ps,v)).join(''),!!p):''
  }).join('')
  body='<p>按原书日期列简目，点页码核原文。部分日期与正文有出入。</p>'+body
  h+=p?body:fold('按年查大事记',body)
 }
 if(!p||kind==='參考文獻'){
  let body=Object.entries(r.bib).map(([cat,ls])=>{
   const a=ls.filter(x=>!p||x[2]===p||x[4]===p)
   return a.length?fold(esc(cat)+'　'+a.length+' 项',a.map(([t,ed,i,hits,more])=>'<p>'+esc(t)+'　<small>'+esc(ed)+'</small></p>'+cite(more?[i,more]:[i],v)+(p&&hits.length?fold('含相同字样的脚注页　'+hits.length,cite(hits,v)):'')).join(''),!!p):''
  }).join('')
  body='<p>按卷末分类列简目。作者、出版信息请回原页查。切到书目页的导读可查同字脚注，须另核版本。</p>'+body
  h+=p?body:fold('查参考文献',body)
 }
 if(!p||kind==='索引'){
  const pages=Object.keys(r.index)
  let body='<p>纸本索引按原书顺序列词目。点词目查正文或导言，同字可能指不同人。跨页的条目列在起页。</p>'
  if(!p)body+='<input type="search" id="findEntry" aria-label="筛选索引词目" placeholder="输入繁体或简体词目">'
  body+=pages.filter(i=>!p||+i===p).map(i=>{
   const a=r.index[i]
   return '<div class="entries">'+fold('PDF '+i+'　'+esc(a[0][0])+' 至 '+esc(a.at(-1)[0]),cite([+i],v)+a.map(([t,ps,miss,more,key],j)=>'<details data-entry="'+[v,i,j]+'" data-word="'+esc(t+' '+key)+'"><summary>'+esc(t)+'　<small>'+ps.length+' 页'+(miss.length?' · 有待核页':'')+'</small></summary></details>').join(''),!!p)+'</div>'
  }).join('')
  h+=p?body:fold('查纸本索引',body)
 }
 return h
}
document.addEventListener('toggle',e=>{
 const el=e.target
 if(!el.open||!el.dataset.entry||el.children.length>1)return
 const [v,i,j]=el.dataset.entry.split(',').map(Number)
 const [word,ps,miss,more]=volRead(v).index[i][j]
 const r=volRead(v),note=r.indexNotes?.[word],split=r.splitIndex?.[word]||{}
 const single=ps.filter(k=>!miss.includes(k)&&!split[k])
 const pairs=Object.entries(split).map(([p,q])=>'<p>这个词分印在两页，请连读</p>'+cite([+p,q].sort((a,b)=>B[v].order.indexOf(a)-B[v].order.indexOf(b)),v)).join('')
 el.insertAdjacentHTML('beforeend','<div>'+(note?'<p>'+esc(note[1])+'</p>':'')+(more?'索引接下页 '+cite([more],v)+'<br>':'')+pairs+(miss.length?'<p>纸目原列，未在本页找到全称。请核对简称、上下文和页码</p>'+cite(miss,v):'')+(single.length?'<p>纸目所列、单页可查到同字</p>'+cite(single,v):'')+(note?.[2]?.length?'<p>另可对读（编辑补查）</p>'+cite(note[2],v):'')+'</div>')
},true)
document.addEventListener('input',e=>{
 if(e.target.id!=='findEntry')return
 const key=e.target.value.trim()
 sheet.querySelectorAll('.entries').forEach(group=>{
  let count=0
  for(const row of group.querySelectorAll('[data-entry]')){
   row.hidden=!row.dataset.word.includes(key)
   if(!row.hidden)count++
  }
  group.hidden=!count
  group.firstElementChild.open=!!key&&!!count
 })
})
function volume(v){
 if(B[v].extra)return extraBooks.volume(B[v])
 let b=B[v], [t,s,...ps]=T.intro[v]
 modal(vol(v)+'　'+b.name,'<div class="flex"><img class="cover" src="'+scan(v,1,240)+'"><div><b>'+b.sub+'</b><p>'+b.author+'　'+b.years+'</p><small>'+b.publisher+' · '+b.year+'<br>ISBN '+b.isbn+' · '+b.pages+' 页</small><div class="row">'+btn('volumeRead',S.seen[b.id]?'继续阅读':'从封面读起',v,'primary')+(S.seen[b.id]?btn('fromCover','从封面读起',v):'')+'</div></div></div><hr class="rule"><h3>'+t+'</h3><p>'+s+'</p><small>'+(volRead(v)?'已通读 · 校读与外部核查分列':'据卷首、目录或后记初读，待通卷核实')+'</small><div>'+cite(ps,v)+'</div>'+readVolume(v)+toc(b,false)+fold('版本信息','<p>'+esc(b.edition)+'</p>'))
}
function toc(b,reading=true){
 if(b.extra)return extraBooks.toc(b,reading)
 let h='<div class="toc"><small>'+vol(b.v)+'　'+b.years+'</small><h3>'+b.name+'</h3>',inner='',title='',open=false
 const link=(p,name,n,cls='')=>ref(b.v,p,(n?'<small>'+n+'</small>':'')+name,cls+(reading&&!g&&b.v===S.v&&S.p===p&&name!=="章首页"?' here':''),!reading||S.mode==='immerse'?'immerse':Object.values(G).some(q=>q.volume===b.v&&q.pages[0]===p)?'guide':'scan')
 h+=fold('书前页',[[1,'封面'],[2,'封底'],[3,'扉页'],[4,'版权页'],[5,'總序'],...(b.v===6?[[8,'序言']]:[]),[b.toc,'纸面目录']].map(([p,t])=>link(p,t,'PDF '+p)).join(''))
 function flush(){if(title)h+=fold(title,inner,open);inner='';title=''}
 for(let x of b.tocList){
  if(reading&&S.limit&&(x.c>chapterLimit()||!allowedPage(b.v,x.p)))continue
  if(x.k==='章'||x.k==='篇'){
   flush()
   if(x.k==='篇'){if(!reading||!S.limit||allowedPage(b.v,x.p))h+=link(x.p,x.t,x.n);continue}
   title=x.label+'　'+x.t;open=reading&&x.c===info[1];inner=link(x.p,'章首页',x.n)
  }else{
   const here=reading&&x.k==='节'&&x.id===context
   inner+=link(x.p,x.label+'　'+x.t+(reading&&g&&!here&&S.p===x.p?'<small>同页</small>':'')+(x.listed!==x.n?'<small>目录原列 '+x.listed+'</small>':''),x.n,(x.k==='目'?'sub':'minor')+(here?' here':''))
  }
 }
 flush();return h+'</div>'
}
function go(v,p,mode='scan',push=true,requested='',restoring=false,checking=false,step=0){
 const carry=step===1&&mode==='immerse'?crossingTo(v,p):''
 if(!B[v]||!Number.isInteger(p)||p<1||!B[v].pagesInfo[p])return msg('没有这一页')
 const inReader=!!$('.desk')
 if(inReader&&!restoring){
  rememberSpot()
  if(push){
   const origin=readingAnchor()
   if(!returnPoint&&(checking||mode!=='immerse'&&['immerse','guide','split','text'].includes(S.mode))){
    returnPoint={...origin,depth:historyStack.length};S.checkpoint=returnPoint
   }
   historyStack.push(origin)
  }
 }else if(push)stopChecking()
 sheet.close();book=B[v];info=book.pagesInfo[p]
 const wanted=G[requested]
 const owned=wanted&&wanted.volume===v&&(wanted.pages.includes(p)||wanted.prefacePages?.includes(p)||info[5]===requested)
 context=Object.values(G).find(x=>x.volume===v&&x.prefacePages?.includes(p))?.id||(owned?requested:'')||(mode==='evidence'&&tail(v,p)?.id)||info[5]
 g=G[context];if(mode==='evidence')mode='scan'
 if(v!==S.v||p!==S.p||context!==S.context){
  S.pos=0;S.img=0;S.x=0
  if(!restoring)S.focus=null
 }
 Object.assign(S,{v,p,mode,context,started:true})
 if(!returnPoint)S.seen[book.id]=p
 reader(carry);save()
}
function back(){
 if(returnPoint&&historyStack.length<=returnPoint.depth+1)return returnReading()
 const r=historyStack.pop()
 if(r)return openReadingAnchor(r,false)
 home()
}
function restoreScroll(y=0,z=0,x=0){
 const article=$('.guide'),source=$('.source'),image=source?.querySelector('img')
 if(article){article.scrollTop=y;article.dataset.scroll=y}
 if(source){
  const restore=()=>{if(source.isConnected){source.scrollTop=z;source.scrollLeft=x}}
  restore()
  if(image&&!image.naturalWidth)image.addEventListener('load',restore,{once:true})
 }
}
function reader(carry=''){
 document.body.className='reader';document.documentElement.style.setProperty('--size',S.size+'px')
 let modes=[['immerse','沉浸'],['scan','原页'],['guide','导读'],['split','并排'],['text','文字']]
 main.innerHTML='<div class="bar">'+btn('back','← 返回')+btn('toc','目录','','mobile dir')+'<span class="location">'+vol(S.v)+' · '+(info[1]?'第'+info[1]+'章':'')+(g?.prefacePages?.includes(S.p)?' 章引':g?' 第'+g.section+'节':info[2]?' 第'+info[2]+'节':'')+'　'+(info[0]?(info[4].includes('推定')?'约':'')+'印 '+info[0]:'')+'</span><span class="grow"></span><div class="choices">'+modes.filter(([k])=>['immerse','scan'].includes(k)).map(([k,t])=>btn('mode',t,k,k===S.mode?'active':'')).join('')+btn('moreModes',({guide:'导读',split:'并排',text:'文字'})[S.mode]||'更多 ▾')+'</div>'+btn('mark',S.marks[cur()]?'★ 已存':'☆ 书签','','red')+btn('note','笔记')+btn('cards','资料','','mobile cards')+btn('options','设置')+'</div><div class="desk '+(wide?'wide':'')+'"><aside class="left">'+(S.mode==='immerse'?'':toc(book))+'</aside><div class="center '+(S.mode==='guide'?'reading':S.mode)+'">'+(['scan','split'].includes(S.mode)?original():'')+(['text','guide','split'].includes(S.mode)?'<article class="guide">'+(S.mode==='text'?'正在读取…':guide())+'</article>':'')+'</div><aside class="right">'+(S.mode==='immerse'?'':side())+'</aside></div>'
 main.insertAdjacentHTML('beforeend','<div class="turnbar" role="navigation" aria-label="原书翻页">'+btn('prev','‹　上一页')+'<label class="nums">PDF <input aria-label="PDF 页序" id="page" type="number" min="1" max="'+book.pages+'" value="'+S.p+'"><small> / '+book.pages+'</small></label>'+btn('next','下一页　›','','primary')+'</div>')
 const seq=S.order?book.order.indexOf(S.p):S.p-1
 $('.turnbar [data-a=prev]').disabled=seq===0
 $('.turnbar [data-a=next]').disabled=seq===book.pages-1
 if(S.mode==='immerse'){if(g&&info[6]!=='空白页')mountImmersion(false,carry);else mountBookPage(carry)}
 if(returnPoint) $('.bar').insertAdjacentHTML('afterbegin',btn('returnReading','↩ 回读 '+vol(returnPoint.v)+' PDF '+returnPoint.p,'','primary'))
 if(wide&&S.mode!=='immerse')document.querySelectorAll('.mobile').forEach(e=>e.style.display='block')
 if(S.mode==='text')transcript()
 $('#page').onchange=e=>{
  const n=Number(e.target.value)
  if(!Number.isInteger(n)||n<1||n>book.pages){
   e.target.value=S.p;msg('请输入 1 至 '+book.pages+' 的 PDF 页码');return
  }
  if(n!==S.p)go(S.v,n,S.mode==='immerse'?'immerse':'scan')
 }
 $('#page').onkeydown=e=>{if(e.key==='Enter')e.target.blur()}
 bookControls()
 $('.left .here')?.scrollIntoView({block:'center'})
}
function original(){return '<div class="source"><div class="zoom">'+btn('zoom','−',-20)+btn('zoom',zoom+'%',0)+btn('zoom','＋',20)+'<small>　'+info[4]+' · '+info[6]+'</small></div><img alt="原书扫描页" style="width:'+zoom+'%" data-scan="'+scan(S.v,S.p,zoom>120?1750:1150)+'"></div>'}
function footButton(block,n){
 const id=block.noteIDs?.[block.refs?.indexOf(n)]
 const target=id?.match(/^(.+)p(\d+)b\d+$/)
 if(!target)return btn('foot', '['+n+']', n, 'cite')
 const label=+target[2]===S.p?'':' · PDF '+target[2]
 return '<button class="cite" data-a="foot" data-v="'+esc(n)+'" data-block="'+esc(id)+'" data-page="'+target[2]+'" data-sid="'+esc(target[1])+'">['+esc(n)+']'+label+'</button>'
}
function noteTurn(link,label,sid){
 return link?btn('notePage',label+' · PDF '+link.p,[link.p,link.id,sid].join(','),'cite'):''
}
async function transcript(){
 const el=$('.guide')
 let a
 try{a=await get('/text?v='+S.v+'&p='+S.p)}
 catch(e){el.textContent='';readingFailure(el,'本页文字',transcript);return}
 if(!el.isConnected)return
 el.innerHTML='<div class="label">'+loc(S.v,S.p)+'</div><p class="muted">'+(a.status||'本地 OCR 可能有错字、漏行或栏序错误。请与原图对照。')+'</p>'+a.blocks.map(b=>'<p id="'+esc(b.id)+'" class="'+(b.type==='脚注'?'note':'')+'">'+noteTurn(b.prevNote,'接注 '+b.number+'，回上页',b.sid)+(book.extra?esc(b.text):b.type==='标题'?'<b>'+esc(b.text)+'</b>':esc(b.text).replace(/\[(\d+)\]/g,(_,n)=>footButton(b,n)))+noteTurn(b.nextNote,'接读下页注释 →',b.sid)+'</p>').join('')+ref(S.v,S.p,'对照原页 →')
 if(el.dataset.scroll)el.scrollTop=+el.dataset.scroll
 if(el.isConnected&&el.dataset.noteTarget){
  const note=document.getElementById(el.dataset.noteTarget)
  if(note){note.scrollIntoView();note.style.background='#f5e2b8'}
 }
 showTextHit(el,a)
}
function comparison(g){
 if(!g.parallel)return ''
 let {title,columns,rows}=g.parallel
 const body=rows.map(({cells,refs,src})=>'<tr><th scope="row">'+esc(cells[0])+'</th>'+cells.slice(1).map(t=>'<td>'+esc(t)+'</td>').join('')+'</tr><tr><td colspan="'+columns.length+'">'+cite(refs)+fold('对照材料',src.map(k=>source(g.sources.find(x=>x.id===k))).join(''))+'</td></tr>').join('')
 return fold(esc(title),'<table class="parallel"><thead><tr>'+columns.map(t=>'<th scope="col">'+esc(t)+'</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table>')
}
function evidenceLabel(k){
 const legacy=k.includes('原始材料')
 if(legacy) return /转引|轉引/.test(k)?'本书转引 · 原件未核':'旧稿材料待分级 · 未确认原件'
 return k
}
function readingIntro(a){
 if(!a.firstRead)return ''
 return '<section class="firstRead"><div class="label">初读 · 编辑导读</div>'+splitIntro(a.firstRead).map(s=>'<p>'+esc(s)+'</p>').join('')+cite(a.firstReadRefs,a.volume)+'<br><a href="./reviews.html#'+esc(a.id)+'" target="_blank" rel="noopener">本节复核记录与待核事项 ↗</a></section>'
}
function guide(){
 if(book.extra)return extraBooks.guide(book,S.p)
 if(!g&&volRead(S.v)){
  const h=readVolume(S.v,S.p)
  if(h)return '<h2>'+esc(info[3])+'</h2>'+ref(S.v,S.p,'读原页','primary')+btn('volume','本卷概览',S.v)+h+auditItems(S.v,S.p)
 }
 if(!g)return bookPageContent()
 const [t,s,refs]=g.intro
 return '<span class="label">'+vol(g.volume)+'　／　第'+(cn[g.chapter]||'十'+cn[g.chapter-10])+'章　／　第'+cn[g.section]+'节</span><h1>'+g.title+'</h1><small>原题　'+book.tocList.find(x=>x.id===g.id).t+'</small><p class="lead">'+g.lead+'</p>'+cite(g.leadRefs)+readingIntro(g)+fold('全章预读 · 带着哪几个问题读？','<p>'+g.chapterPreview+'</p>'+ref(g.volume,book.toc,'核对纸面目录'))+fold(t,'<p>'+s+'</p>'+cite(refs),true)+comparison(g)+fold('怎样看证据标识？','<p>亲查原件只用于核看过的原件或原件影像。报刊、档案录文可以查文字，转录可能出错。本书转引还隔着作者的选取和转述。回忆材料要分亲历和听说。外部研究、作者解释和编辑推断各自说明谁在下判断。</p><p>原书叙述只能确认书里这样写。要判断事情怎样发生，展开各段证据，看看材料能证明哪一步，缺了哪一环。待核表示现有材料不足。</p>')+g.parts.map(([t,k,s,r,m],i)=>'<section><div class="tag evidenceLabel">'+esc(evidenceLabel(k))+'</div><h3>'+t+'</h3><p>'+s+'</p>'+cite(r)+fold('再看一层证据','<p>'+m+'</p>'+(g.partSources?.[i]||[]).map(key=>source(g.sources.find(s=>s.id===key))).join('')+r.map(p=>ref(g.volume,p,loc(g.volume,p)+' · '+g.loc[p],'link',evidence(g.volume,p))).join(''))+'</section>').join('')+'<div class="panel"><h3>证据能支持哪一步？</h3>'+g.debates.map(([t,s,r],i)=>fold(t,'<p>'+s+'</p>'+cite(r)+(g.debateSources?.[i]||[]).map(key=>source(g.sources.find(x=>x.id===key))).join(''))).join('')+'</div><section><h3>读完这一节</h3><p>'+g.end+'</p>'+cite(g.endRefs)+g.quiz.map(([k,t,s,r])=>fold(k+'　'+t,'<p>'+s+'</p>'+cite(r))).join('')+'</section><h3>接着读</h3>'+g.cross.filter(([v,p])=>allowedPage(v,p)).map(jump).join('')+btn('review','本章复盘')+btn('explore','展开事件与人物')+btn('visual','图像与地点')
}
function card(c,a=g){
 return fold('<small>'+esc(c.type)+'　</small>'+esc(c.name),'<p>'+explainCard(c,a)+'</p>'+(c.alias?'<small>检索别名　'+esc(c.alias)+'</small><br>':'')+cite(c.refs,a.volume,a)+(c.src||[]).map(id=>a.sources.find(s=>s.id===id)).filter(Boolean).map(source).join('')+btn('lookup','查全书',c.name,'cite'))
}
function cardList(cards){
 const regular=[],groups=new Map()
 for(const c of cards){
  if(!c.group){regular.push(card(c));continue}
  if(!groups.has(c.group)) groups.set(c.group,[])
  groups.get(c.group).push(c)
 }
 return regular.join('')+[...groups].map(([label,rows])=>fold(esc(label)+' · '+rows.length+' 条',rows.map(c=>card(c)).join(''))).join('')
}
function side(kind){
 if(book.extra)return extraBooks.side(book,S.p)
 let a='<h3>随页资料</h3><small>'+loc(S.v,S.p)+'</small><p>'+info[3]+'</p>'
 const end=tail(S.v,S.p)
 if(end)a+='<p class="muted">两节共页，按节查看资料。</p>'+[end,starts(S.v,S.p)].filter(Boolean).map(x=>btn('section','第'+cn[x.section]+'节导读',x.id,x===g?'primary':'')).join('')
 if(g){
  let cs=g.cards.filter(c=>c.refs.includes(S.p)),others=g.cards.filter(c=>!c.refs.includes(S.p))
  const people='<div class="row">'+btn('explore','年表与关系','','primary')+btn('visual','图像与地点')+'</div>'+cardList(cs)+fold('本节其他卡片 · '+others.length,cardList(others))
  if(kind==='people')return people
  if(kind==='proof')a=''
  else a+=people
  a+=fold('本节证据页',Object.entries(g.loc).map(([p,t])=>ref(g.volume,p,'PDF '+p+'　'+t,'link',evidence(g.volume,p))).join(''))
 }else a+='<small>此页还没有校定的资料卡。</small><p>'+btn('volume','本卷导览',S.v,'primary')+btn('search','检索原文')+'</p>'
 const extra=auditItems(S.v,S.p)
 if(extra)a+='<h3>卷内对读</h3>'+extra
 a+=pairItems(S.v,S.p)
 return a+'<div class="panel">'+btn('note','本页笔记　＋')+'<p>'+esc(S.notes[cur()]||'尚无笔记')+'</p></div><p>'+btn('notes','全部书签与笔记 →')+'</p>'
}


let returnPoint=null
const sampleLinks={36:[null,6,null,0],37:[0,0,6,null,3,3],38:[3,3],39:[3,0,0,0],40:[0,0,0],41:[0,0,0],42:[0,1,1,0,0],43:[0,2],44:[0,3,3,null,4,4],45:[4,4,4,4,4],46:[4,5,5,5],47:[5]}
function returnReading(){
 const r=returnPoint||S.checkpoint
 if(!validAnchor(r))return msg('暂时没有可回读的位置')
 stopChecking()
 historyStack.length=Math.min(historyStack.length,Math.max(0,r.depth||0))
 openReadingAnchor(r,false)
}
function resizeScan(delta){
 const el=$('.source'),paper=$('.folio'),old=zoom
 zoom=delta?Math.min(240,Math.max(60,zoom+delta)):100
 const y=el.scrollTop+el.clientHeight/2,x=el.scrollLeft+el.clientWidth/2
 paper.style.setProperty('--zoom-factor',zoom/100)
 paper.style.width=zoom+'%';$('.immersive [data-v="0"][data-a="zoomImm"]').textContent=zoom+'%'
 el.scrollTop=y*zoom/old-el.clientHeight/2;el.scrollLeft=x*zoom/old-el.clientWidth/2
 S.readZoom=zoom;save()
}
function focusLine(k){
 const b=$('.folio [data-line="'+k+'"]')
 if(!b)return
 const el=$('.source')
 el.scrollTop+=b.getBoundingClientRect().top-el.getBoundingClientRect().top-el.clientHeight*.24
 b.click()
}
const pageReadings={
 'v02c01s01@39':['“二、三十年”是决定吗？','本书转引 · 作者解释','页首回答带着“大概”二字。注5转引的是1988年刊出的研究文章，不能据此认定当时定下了过渡期限。下一段说回答出于真诚，这是作者对当事人态度的判断。'],
 'v02c01s01@40':['为什么谈社会主义，先讲发展资本主义？','本书转引 · 原件未核','七大口头政治报告讨论的是能不能从封建经济直接走到社会主义经济。读到页末，再看工业、农业和交通怎样支撑新政权。注6、7指向《毛泽东文集》第三卷，最后一封信的引文要接到下一页读。'],
 'v02c04s03@276':['先听清梁漱溟提出的问题','原书叙述 · 编辑提示','从第三节标题下方读起。1953年9月，周恩来报告总路线后，梁漱溟提出要重视农民问题。“九天九地”形容的是他眼中的工农生活差距，并非统计数字。页下注34至36都属于上一节。']
}
function volumeNotes(v,p){
 if(S.limit)return ''
 const r=volRead(v)
 if(!r)return ''
 const note=(label,title,body,refs)=>'<article class="recheck volumeCheck"><small>'+esc(label)+'</small><b>'+esc(title)+'</b>'+body.map(t=>'<p>'+esc(t)+'</p>').join('')+refs+'</article>'
 let h=r.checks.filter(x=>x[3][0]===p).map(([d,t,s,ps])=>note('卷内对读 · '+d,t,[s],cite(ps,v))).join('')
 for(const {versions,checks} of Object.values(T.pairs||{})){
  if(!versions[v]||Object.keys(versions).some(i=>versions[i]!==B[i].id))continue
  for(const [,d,t,a,b,l,ps] of checks){
   if(ps[v]?.[0]===p)h+=note('跨卷对读 · '+d,t,[a,b,l],Object.entries(ps).map(([i,ns])=>'<p>'+vol(+i)+' '+cite(ns,+i)+'</p>').join(''))
  }
 }
 return h
}

const plans=new WeakMap()
function flowPlan(a){
 if(plans.has(a))return plans.get(a)
 const b=B[a.volume],order=b.order
 const pages=new Set([...(a.prefacePages||[]),...order.slice(order.indexOf(a.pages[0]),order.indexOf(a.pages[1])+1)].filter(p=>b.pagesInfo[p][6]!=='空白页'))
 const plan=new Map([...pages].map(p=>[p,[]]))
 function add(key,rows,refs){
  rows.forEach((x,i)=>{
   const ps=refs(x),p=ps.find(n=>pages.has(n))
   plan.get(p??a.pages[1]).push({key,x,i,away:p==null,ps})
  })
 }
 add('parts',a.parts,x=>x[3])
 add('debates',a.debates,x=>x[2])
 add('events',a.events,x=>[x.p])
 add('edges',a.edges,x=>[x[4]])
 add('rows',a.parallel?.rows||[],x=>x.refs)
 add('cards',a.cards,x=>x.refs)
 add('visuals',a.visuals,x=>[x.p])
 plans.set(a,plan)
 return plan
}
function checkNotes(names){
 return names.flatMap(name=>(T.checks?.[name]||[]).map(x=>'<article class="recheck"><small>复核补充 · '+esc(G[name]?'本节':name)+'</small><b>'+esc(x.问题)+'</b><p>'+esc(x.结论)+'</p><small>依据　'+esc(x.依据)+(/^https?:\/\/\S+$/.test(x.网址)?' '+contextLink(x.网址,'查出处'):'')+'</small>'+(x.仍待核?'<p>仍待核　'+esc(x.仍待核)+'</p>':'')+'</article>')).join('')
}
function flowHTML(a,p,i){
 const groups=new Map(),sources=new Map(),byId=new Map(a.sources.map(x=>[x.id,x]))
 let attached
 const links=ids=>{
  for(const id of ids||[]){
   if(!byId.has(id))continue
   if(!sources.has(id))sources.set(id,sources.size+1)
   attached.add(id)
  }
 }
 const headings={parts:'接着看',debates:'争议与辨析',events:'时间线',edges:'人物与关系',rows:a.parallel?.title,cards:'人物、地点与名词',visuals:'图像与地理考证'}
 for(const {key,x,i:j,away,ps} of flowPlan(a).get(p)||[]){
   if(away&&S.limit&&!ps.every(n=>allowedPage(a.volume,n)))continue
   if(key==='parts'&&j===i)continue
  let html=''
  attached=new Set()
  switch(key){
   case 'parts':
    html='<small>'+esc(evidenceLabel(x[1]))+'</small><b>'+esc(x[0])+'</b><p>'+esc(x[2])+'</p>'+(x[4]!==x[2]?'<p>'+esc(x[4])+'</p>':'')
    links(a.partSources?.[j]);break
   case 'debates':
    html='<b>'+esc(x[0])+'</b><p>'+esc(x[1])+'</p>';links(a.debateSources?.[j]);break
   case 'events':html='<p><time>'+esc(x.date)+' · '+esc(x.type)+'</time> '+eventDescription(a,x)+'</p>';break
   case 'edges':html='<p><time>'+esc(x[3])+'</time> '+x.slice(0,3).map(esc).join(' · ')+'</p>';break
   case 'rows':html=x.cells.map((c,n)=>'<p><span>'+esc(a.parallel.columns[n])+'</span> '+esc(c)+'</p>').join('');break
   case 'cards':html='<p><span>'+esc(x.type)+'</span> '+btn('quickCard',esc(x.name),j,'cite')+' '+explainCard(x,a)+'</p>';break
   case 'visuals':html='<small>'+esc(x.type)+'</small><b>'+esc(x.title)+'</b>'+x.details.map(t=>'<p>'+esc(t)+'</p>').join('');break
  }
  links(x.src)
  if(attached.size)html=html.replace(/<\/p>$/,()=>'<sup>'+[...attached].map(id=>'<a href="'+esc(byId.get(id).url)+'" title="'+esc(byId.get(id).title)+'" target="_blank" rel="noopener noreferrer">['+sources.get(id)+']</a>').join('')+'</sup></p>')
  if(away)html='<small>延伸对读 · 节外引页</small>'+html+cite(ps,a.volume)
  const h=headings[key]
  groups.set(h,(groups.get(h)||'')+'<article data-flow="'+key+'-'+j+'">'+html+'</article>')
 }
 const related=[...sources.keys()].map(id=>byId.get(id))
 return [...groups].map(([h,t])=>'<div><h4>'+esc(h)+'</h4>'+t+'</div>').join('')+
 (related.length?'<div><small>以上资料的相关出处</small>'+related.map(s=>contextLink(s.url,'['+sources.get(s.id)+'] '+s.title)).join('　')+'</div>':'')
}

function mountImmersion(samePage=false,carry=''){
 const d=$('.desk'),a=g,p=S.p,v=S.v,key=a.id+'@'+p
 if(S.readZoom)zoom=S.readZoom
 const old=S.focus?.key===key?S.focus:null
 const state=old?.paperFirst&&old.panels?old:{key,paperFirst:true,open:[],top:0,panels:[0,0,0],tab:0,drawer:samePage,carry}
 const initial=state.explicit?state.line:null,originalTop=state.top
 S.focus=state
 const shared=[tail(v,p),starts(v,p)].filter(x=>x?.parts)
 const turns=shared.length>1?shared.map(x=>'<button data-a="readSection" data-page="'+p+'" data-v="'+x.id+'" class="'+(x===a?'primary':'')+'">第'+x.section+'节</button>').join(''):''
 const parts=a.parts.map((x,i)=>i).filter(i=>a.parts[i][3].includes(p))
 const items=a.cards.filter(c=>c.refs.includes(p))
 const next=Object.values(G).filter(x=>x.volume===v&&x.id>a.id&&allowedPage(x.volume,x.pages[0])).sort((l,r)=>l.id.localeCompare(r.id))[0]
 const chapter=Object.values(G).filter(x=>x.volume===v&&x.chapter===a.chapter)
 const chapterStart=!a.prefacePages?.length&&!chapter.some(x=>x.section<a.section&&x.chapterPreview===a.chapterPreview)
 const startNotes=p===a.pages[0]?('<div class="startNotes">'+(chapterStart?'<small>全章预读</small><p>'+esc(a.chapterPreview)+'</p>':'')+'<h4>'+esc(a.intro[0])+'</h4><p>'+esc(a.intro[1])+'</p>'+readingIntro(a)+'</div>'):''
 const last=p===a.pages[1]
 const review=last&&!chapter.some(x=>x.section>a.section&&x.review===a.review)?'<h3>'+(chapter.some(x=>x.section>a.section)?'联系前后文':'全章回顾')+'</h3><p>'+esc(a.review)+'</p>'+cite(a.reviewRefs):''
 const targets=a.cross.filter(([w,n])=>allowedPage(w,n))
 const onward=last&&targets.length?'<div class="furtherReading"><h4>关联阅读</h4>'+targets.map(x=>relatedLink(a,x,true)).join('')+'</div>':''
 const opening=a.prefacePages?.includes(p)?'<div class="beforeRead"><small>章引 · 第'+a.chapter+'章</small><h3>'+esc(info[3])+'</h3><p>'+esc(a.chapterPreview)+'</p></div>':p===a.pages[0]?'<div class="beforeRead"><small>读前 · 先了解什么</small><h3>'+esc(a.title)+'</h3><p>'+esc(a.lead)+'</p></div>':''
 const closing=p===a.pages[1]?'<div class="afterRead"><small>读完这一节</small><h3>回头看</h3><p>'+esc(a.end)+'</p>'+readingQuestions(a)+'</div>':''
 const references=fold('本节导读与出处',readingIntro(a)+cite(a.leadRefs)+cite(a.endRefs)+a.quiz.map(([t,q,r,ps])=>fold(esc(t+' · '+q),esc(r)+cite(ps))).join(''))
 const notes=fold('史料与争议 · '+a.debates.length,a.debates.map(([t,r,ps],i)=>fold(esc(t),esc(r)+cite(ps)+(a.debateSources?.[i]||[]).map(id=>a.sources.find(x=>x.id===id)).filter(Boolean).map(source).join(''))).join(''))+'<p><a href="./reviews.html#'+a.id+'" target="_blank" rel="noopener">本节补查与未决问题 ↗</a></p>'
 const headings=['随文解读','人物背景','史料考证']
 const tabs=headings.map((label,i)=>'<button role="tab" id="readTab'+i+'" aria-controls="readPanel'+i+'">'+label+'</button>').join('')
 const group=(label,body,cls='')=>body?'<details class="pageGroup '+cls+'"><summary>'+label+'</summary>'+body+'</details>':''
 const art=pictureLibrary.plan[a.id]?.find(x=>x.p===p)
 const mediaHere=art||pictureLibrary.local?.some(x=>x.sid===a.id&&x.page===p)
 const fallback=pageReadings[key]
 const supplement=fallback?'<div><small>'+esc(fallback[1])+'</small><b>'+esc(fallback[0])+'</b><p>'+esc(fallback[2])+'</p></div>':''
 const reading=flowHTML(a,p,null)
 const moreChecks=volumeNotes(v,p)+(last?checkNotes([a.id]):'')
 const choices=parts.map(i=>'<button data-question="'+i+'" class="link">'+esc(a.parts[i][0])+'</button>').join('')
 const completed=closing+review+onward
 const body=pageBrief(v,p,a,state)+'<div class="current" hidden></div>'+
  group('本页解读'+(parts.length?' · '+parts.length+' 条':''),choices||'<p>'+esc(a.loc[p]||info[3])+'</p>','pageTopics')+
  group('初读与背景',opening+startNotes)+
  (mediaHere?group('本页配图','<div class="pageMedia"></div>','pagePictures'):'')+
  group('本页资料与考证','<div class="readThrough">'+reading+'</div>'+moreChecks,'pageArchive')+
  group('读后 · 本页补充',supplement,'afterPage')+
  group('读后 · 本节回顾与问答',completed,'afterSection')+
  (last&&next?'<div class="onward"><small>接着读 · 第'+next.chapter+'章 第'+next.section+'节</small>'+nextSectionButtons(next)+'</div>':'')
 const content=[
  body,
  side('people'),
  '<div class="additional"></div>'+notes+references+side('proof')+(last?'<h3>本节出处与版本</h3>'+a.sources.map(source).join(''):'')
 ].map((text,i)=>'<section role="tabpanel" id="readPanel'+i+'" aria-labelledby="readTab'+i+'" class="inset" tabindex="0" hidden>'+text+'</section>').join('')
 const panel='<aside class="companion" data-volume="'+v+'" data-page="'+p+'" aria-label="随文伴读"><div class="readHeader">'+(turns?'<div class="trail">本页两节　'+turns+'</div>':'')+'<div role="tablist" aria-label="伴读资料">'+tabs+'</div></div>'+content+'</aside>'
 if(samePage)d.querySelector('.companion').outerHTML=panel
 else{
  d.className='desk immersive'
  d.innerHTML=paperMarkup(v,p)+panel
 }
 $('.bar .dir').style.display='block'
 const pane=$('.companion'),el=$('.source'),paper=$('.folio'),current=$('.current')
 const buttons=[...pane.querySelectorAll('[role=tab]')]
 function selectPanel(i,focus=false){
  if(state.tab!==i)state.panels[state.tab]=pane.scrollTop
  state.tab=i
  buttons.forEach((button,j)=>{
   button.setAttribute('aria-selected',String(i===j))
   button.tabIndex=i===j?0:-1
   document.getElementById('readPanel'+j).hidden=i!==j
  })
  if(focus)buttons[i].focus({preventScroll:true})
  pane.scrollTop=state.top=state.panels[i]
  save()
 }
 buttons.forEach((button,i)=>{
  button.onclick=()=>{state.drawer=true;d.classList.add('inspecting');selectPanel(i)}
  button.onkeydown=e=>{
   const to={ArrowRight:(i+1)%3,ArrowLeft:(i+2)%3,Home:0,End:2}[e.key]
   if(to===undefined)return
   e.preventDefault();e.stopPropagation();selectPanel(to,true)
  }
 })
 selectPanel(state.tab)
 const pageMedia=pane.querySelector('.pageMedia')
 if(art){
  const item=pictureLibrary.catalog[art.image]
  pageMedia.innerHTML=historicFigure(item,art.term)
  const img=pageMedia.querySelector('img')
  if(img)img.onerror=()=>{img.closest('.pictureView').remove();pageMedia.querySelector('figcaption').insertAdjacentHTML('afterbegin','<small>图片暂未载入，可从出处查看。</small>')}
 }
 for(const figure of pictureLibrary.local||[]){
  if(figure.sid===a.id&&figure.page===p)pageMedia.insertAdjacentHTML('beforeend',historicFigure(figure,figure.kind==='档案图版'?'传单图版':'照片日期辨析'))
 }

 function explain(i){
  const [t,k,s]=a.parts[i]
  return '<h3>'+esc(t)+'</h3><small>'+esc(evidenceLabel(k))+'</small><p>'+esc(s)+'</p>'
 }
 function evidenceBody(i){
  const [,,,ps,r]=a.parts[i]
  const sources=(a.partSources?.[i]||[]).map(id=>a.sources.find(x=>x.id===id)).filter(Boolean)
  return '<p>'+esc(r)+'</p>'+cite(ps)+sources.map(source).join('')
 }
 const extra=pane.querySelector('.additional')
 let displayed=null
 function showEvidence(i,more){
  if(i===displayed)return
  displayed=i
  if(i==null){extra.innerHTML='';return}
  const primary=fold('详解与依据',explain(i)+evidenceBody(i),state.expanded===i)
  const others=more.map(j=>fold(esc(a.parts[j][0]),'<small>'+esc(evidenceLabel(a.parts[j][1]))+'</small><p>'+esc(a.parts[j][2])+'</p>'+evidenceBody(j))).join('')
  extra.innerHTML=primary+(others?fold('本页其他解读 · '+more.length,others):'')
  const detail=extra.querySelector('details')
  detail.ontoggle=()=>{if(detail.isConnected){state.expanded=detail.open?i:null;save()}}
 }
 const mapped=a.id==='v02c01s01'?sampleLinks[p]:null
 const brief=pane.querySelector('.pageBrief')
 const questionBox=pane.querySelector('.pageTopics')
 const questions=parts.map(i=>'<button type="button" data-pick="'+i+'">'+esc(a.parts[i][0])+'</button>').join('')
 let lines=[],contexts=null,matches=null
 function clearLine(){
  delete state.line;delete state.choice;delete state.expanded
  state.explicit=false
  for(const b of paper.querySelectorAll('.lit')){
   b.classList.remove('lit','byPage')
   b.setAttribute('aria-pressed','false')
  }
  current.hidden=true;current.textContent='';delete current.dataset.flow
  brief.hidden=false
  state.drawer=false
  d.classList.remove('inspecting')
  showEvidence(parts[0],parts.slice(1))
  selectPanel(0)
  pane.scrollTop=state.top=state.panels[0]=0
  save()
 }
 function show(line,choice,restoring=false){
  const chosen=parts.includes(choice)
  const b=lines.find(x=>x.k===line)
  if(!b&&!chosen)return
  if(b){
   matches??=ReadingMatch.pick(a,p,lines,parts)
   contexts??=contextSelection(a,p,lines,items)
  }
  const match=matches?.get(line),index=mapped?.[line]
  const i=chosen?choice:index??match?.index
  if(b)state.line=line
  else delete state.line
  state.explicit=true;state.drawer=true;state.choice=chosen?choice:null
  if(!restoring){
   if(S.collapsed)$('.foldReader').click()
   selectPanel(0)
  }
  d.classList.add('inspecting')
  brief.hidden=true
  current.hidden=false
  for(const button of paper.querySelectorAll('button[data-line]')){
   const here=+button.dataset.line===line
   button.classList.toggle('lit',here)
   button.classList.toggle('byPage',here&&i==null)
   button.setAttribute('aria-pressed',String(here))
  }
  const label=chosen?'手选本页解读':index!=null?'段落关联':match?match.kind+' · '+match.term:'本段暂无专属解读'
  const actions='<div class="lineActions">'+(b?btn('focusLine','定位原文',line,'locator'):'')+btn('clearLine','收起详解','','lineClose')+'</div>'
  const excerpt=b?'<blockquote class="lineExcerpt">'+esc(b.text.slice(0,110))+(b.text.length>110?'…':'')+'</blockquote>':''
  const missing='<p>本段还没有可确认的对应解读。'+(parts.length?'可按下方题目选读本页内容。':'可在人物背景或史料考证中查阅相关资料。')+'</p>'+excerpt
  current.innerHTML=actions+'<div class="label">'+esc(label)+'</div>'+(i!=null?explain(i):missing)
  current.dataset.flow=i==null?'':'parts-'+i
  current.querySelector('[data-a=clearLine]').onclick=clearLine
  if(b&&!chosen&&contexts.has(line)){
   current.insertAdjacentHTML('beforeend','<div class="autoContext">'+contexts.get(line)+'</div>')
   const image=current.querySelector('.oldPrint img')
   if(image)image.onerror=()=>{image.parentElement.remove();current.querySelector('.oldPrint figcaption')?.insertAdjacentHTML('beforeend','<small>未载入图片，可打开图源查看。</small>')}
  }
  if(i!=null)current.insertAdjacentHTML('beforeend',fold('解读依据与引页',evidenceBody(i)))
  if(parts.length>(i==null?0:1)){
   current.insertAdjacentHTML('beforeend','<details class="pageChoices"><summary>本页解读 · '+parts.length+' 条　切换问题</summary>'+questions+'</details>')
   for(const option of current.querySelectorAll('[data-pick]')){
    option.setAttribute('aria-pressed',String(+option.dataset.pick===i))
    option.onclick=()=>show(line,+option.dataset.pick)
   }
  }
  showEvidence(i??parts[0],i==null?parts.slice(1):parts.filter(j=>j!==i))
  if(!restoring){
   questionBox.open=false
   pane.scrollTop=state.top=state.panels[0]=0
  }
  save()
 }
 for(const button of questionBox.querySelectorAll('[data-question]')){
  button.onclick=()=>show(null,+button.dataset.question)
 }
 bindDrawer(pane,state,clearLine)
 showEvidence(parts[0],parts.slice(1))
 // 用固定的资料节点保存展开状态，段落解读的内容变化不改变资料序号。
 const outer=Array.from(pane.querySelectorAll('details')).filter(x=>!x.closest('.current,.additional'))
 outer.forEach((x,i)=>{
  x.open=state.open.includes(i)
  x.ontoggle=()=>{
   if(!x.isConnected)return
   state.open=outer.flatMap((z,j)=>z.open?[j]:[])
   save()
  }
 })
 pane.scrollTop=state.top=originalTop
 pane.onscroll=()=>{if(pane.isConnected){state.panels[state.tab]=state.top=pane.scrollTop;saveScroll()}}
 function switchSection(sid,k,automatic=false){
  const other=shared.find(x=>x.id===sid)
  if(!other||other===a)return
  g=other
  context=S.context=sid
  S.focus={key:sid+'@'+p,paperFirst:true,panels:[0,0,0],tab:0,top:0,open:[],drawer:!automatic,
   carry:a.pages[1]===p?a.id:'',autoSide:automatic&&a.pages[1]===p,hold:!automatic}
  if(k!=null){S.focus.line=k;S.focus.explicit=true}
  const loc=$('.bar .location')
  loc.textContent=loc.textContent.replace(/第\d+节/,'第'+other.section+'节')
  mountImmersion(true)
  save()
 }
 for(const button of pane.querySelectorAll('.trail [data-a=readSection]')){
  button.onclick=e=>{e.stopPropagation();switchSection(button.dataset.v)}
 }
 function attach(blocks){
  if(!pane.isConnected)return
  paper.blocks=blocks
  pageIllustration(pane,a,blocks,art)
  const candidates=new Set([a.id,...shared.map(x=>x.id)])
  let count=0
  for(const [k,b] of blocks.entries()){
   if(b.type!=='正文'||!b.vertical||b.sid&&!candidates.has(b.sid))continue
   const [lo,bottom]=b.vertical
   const cut=shared.length>1?readingCuts[shared[0].id]:null
   const hi=cut&&b.sid===shared[0].id&&lo<cut?Math.min(cut,bottom):bottom
   if(!(lo>=0&&hi>lo&&hi<=1))continue
   const sid=b.sid||a.id
   let x=paper.querySelector('[data-line="'+k+'"]')
   if(!x){
    x=document.createElement('button')
    x.dataset.line=k;x.dataset.sid=sid
    x.setAttribute('aria-label','查看段落解读　'+b.text.slice(0,72))
    x.setAttribute('aria-controls','readPanel0')
    x.style.top=100*lo+'%';x.style.height=100*(hi-lo)+'%'
    paper.append(x)
   }
   x.classList.remove('lit','byPage');x.setAttribute('aria-pressed','false')
   x.onclick=e=>{
    const from=e.isTrusted?x.getBoundingClientRect():null
    const spot=from&&e.detail?Math.min(1,Math.max(0,(e.clientY-from.top)/Math.max(1,from.height))):.5
    const before=from?el.clientHeight:0
    if(sid!==a.id){
     if(S.collapsed)$('.foldReader').click()
     switchSection(sid,k)
    }else show(k,null)
    // 窄屏抽屉占用原页下方空间。仅在所点文字会被挡住时作必要的移动。
    if(from&&(before>el.clientHeight||Math.abs(x.getBoundingClientRect().width-from.width)>1)){
     const box=x.getBoundingClientRect(),area=el.getBoundingClientRect()
     const at=box.top+box.height*spot
     if(at<area.top||at>area.bottom-8){
      el.scrollTop+=box.height<el.clientHeight-12?box.top-area.top-6:at-area.top-el.clientHeight*.4
     }
    }
   }
   if(sid===a.id)lines.push({k,text:b.text,lo,hi,refs:b.refs,noteIDs:b.noteIDs})
   count++
  }
  if(!count){
   $('.immersive .zoom small').textContent='本页可直接阅读原书'
   brief.querySelector('.readHint').textContent='本页暂无可点选段落，资料可按需展开。'
  }
  const target=state.targetLine
  delete state.targetLine
  if(target!=null){
   const seek=()=>{if(pane.isConnected)focusLine(target)}
   const img=paper.querySelector('img')
   if(img.naturalWidth)seek();else img.addEventListener('load',seek,{once:true})
  }else if(state.explicit){
   show(state.line??initial,state.choice,true)
   pane.scrollTop=state.top=originalTop
  }
 }
 followBoundary(a,p,paper,el,pane,state,switchSection)
 // 原文滚动不会选择段落。共页换节只重建伴读栏，保留同一张扫描图及其滚动位置。
 if(paper.blocks)attach(paper.blocks)
 else get('/text?v='+v+'&p='+p).then(data=>attach(data.blocks||[])).catch(e=>{
  if(!pane.isConnected)return
  $('.immersive .zoom small').textContent='段落暂不可用'
  readingFailure(brief,'段落解读',preserveLayout)
  console.warn('无法显示段落',e)
 })
}

// 同一节只在首次匹配的段落介绍同一张卡。回看该段仍能找到它。
let pictureLibrary={catalog:[],plan:{}}
function historicFigure(item,term){
 const {url,title,year,kind,source,credit,license}=item
 const saved=pictureLibrary.local?.find(x=>decodeURIComponent(x.url)===decodeURIComponent(url))
 const full=saved?fullPhoto(saved):''
 const preview=saved?'./media/'+saved.preview:''
 const licenseURL=license.match(/https?:\/\/creativecommons.org\/[^\s，。；）)]+/)?.[0]
 const code=license.match(/CC BY(-SA)? (\d\.\d)/i)
 const by=licenseURL||(code?'https://creativecommons.org/licenses/by'+(code[1]?'-sa':'')+'/'+code[2]+'/':'')
 if(!saved)return '<figure class="archiveImage"><figcaption>'+esc(title)+' · '+esc(credit)+' · '+contextLink(source,'本地文件缺失 · 查看图源')+'</figcaption></figure>'
 const rights=license.replace(licenseURL||'','').trim()
 const label=kind==='档案图版'?'按档案管理局所列图号与来源阅读。':kind==='历史地图'?'原版历史地图，界线按当时制图者标注。':kind==='人物照'?'人物资料照，年代见图注。':'背景资料照，拍摄情境以图注为准。'
 return '<figure class="archiveImage"><small>'+esc(kind)+' · '+esc(year)+(term?'　关联「'+esc(term)+'」':'')+'</small><a class="pictureView" data-a="localPhoto" href="'+esc(full)+'" aria-label="打开原图 '+esc(title)+'"><img src="'+esc(preview)+'" alt="'+esc(title)+'" referrerpolicy="no-referrer">'+(credit.includes('Wellmann')?'<span>'+esc(credit)+'</span>':'')+'</a><figcaption><b>'+esc(title)+'</b><small>'+esc(label)+'</small><small>'+esc(credit)+' · '+(by?contextLink(by,rights):esc(rights))+' · '+contextLink(source,'原始条目')+'</small></figcaption></figure>'
}

const shownContexts=new Map()
const townPositions={'北京':[39.907,116.397],'上海':[31.222,121.458],'重慶':[29.56,106.558],'成都':[30.667,104.067],'廣州':[23.117,113.25],'深圳':[22.546,114.068],'天津':[39.142,117.177],'武漢':[30.583,114.267],'西安':[34.258,108.929],'杭州':[30.294,120.161],'哈爾濱':[45.75,126.65]}
const historicalPrints={
 'v02c01s01:36':['6/62/','毛澤東.jpg','毛泽东 · 1949年政协第一届全体会议纪念刊','政协秘书处 · 刊载年份，拍摄日期未核'],
 'v04c05s01:342':['6/66/','西藏自治区筹备委员会成立1.jpg','西藏自治区筹备委员会成立大会','条目标年1956 · 摄影者未详'],
 'v04c06s02:405':['a/a0/',"People's_commune_canteen2.jpg",'人民公社食堂 · 纪念图集','条目标年1959 · 具体地点未核']
}
function contextLink(url,text){
 return '<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(text)+' ↗</a>'
}
function printPanel(data){
 const [folder,name,title,by]=data
 const url='https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(name)
 const img='https://upload.wikimedia.org/wikipedia/commons/'+folder+encodeURIComponent(name)
 return historicFigure(pictureLibrary.local?.find(x=>decodeURIComponent(x.url)===decodeURIComponent(img))||{url:img,title,source:url,credit:by,license:'公有领域标记见原始条目',kind:folder==='6/62/'?'人物照':'历史照片',year:{'6/62/':1949,'6/66/':1956,'a/a0/':1959}[folder]},'').replace('class="archiveImage"','class="archiveImage oldPrint"')
}
function localDiagram(name){
 const village=name==='西柏坡'
 const town=townPositions[name]
 if(!village&&!town)return ''
 const base=name==='北京'?'上海':name==='天津'?'上海':'北京'
 const dots=village?[[70,30,'西柏坡'],[203,88,'石家庄']]:[base,name].map(n=>{
  const [lat,lon]=townPositions[n];return [44+(lon-103)*9,16+(47-lat)*3.6,n]
 })
 const marks=dots.map(([x,y,t])=>'<g transform="translate('+x+' '+y+')"><circle r="4" fill="'+(t===name?'#a3452d':'#56776e')+'"/><text x="9" y="5">'+esc(t)+'</text></g>').join('')
 const label=village?'西柏坡在石家庄西北。会场复原地已北移，此图不标旧址坐标。':'相对方位 · 今城市参考点，不表示历史边界或行程'
 const url=village?'https://sjz.bendibao.com/jingdian/xibaipojinianguan/content/':'https://www.geonames.org/CN/largest-cities-in-china.html'
 return '<figure class="placePlot"><svg viewBox="0 0 300 120" role="img" aria-label="'+esc(label)+'"><path d="M0 30H300M0 60H300M0 90H300M75 0V120M150 0V120M225 0V120" stroke="#d6ded1"/><text x="9" y="19">↑ 北</text>'+marks+'</svg><figcaption>编辑示意 · '+esc(label)+' '+contextLink(url,village?'地理参考':'GeoNames · CC BY')+'</figcaption></figure>'
}
function contextSelection(a,p,lines,items){
 const picked=new Map()

 if(!shownContexts.has(a.id))shownContexts.set(a.id,new Map())
 const seen=shownContexts.get(a.id)
 const used=new Set()
 const visuals=a.visuals.filter(x=>x.p===p&&!/错月|排除|缺图|待取|缺原图|未取得|无图|未见原/.test(x.type))
 const photo=historicalPrints[a.id+':'+p]
 const normalize=ReadingMatch.norm
 for(const {k,text} of lines){
  const id=p+':'+k,raw=normalize(text)
  const fresh=n=>!used.has(n)&&(!seen.has(n)||seen.get(n)===id)
  const claim=n=>{used.add(n);seen.set(n,id)}
  const matched=items.filter(c=>normalize(c.name).length>1&&raw.includes(normalize(c.name))&&fresh(c.name)&&c.text&&c.text.length<=190)
  const best=matched.find(c=>c.type==='地点'&&(townPositions[c.name]||c.name==='西柏坡'))||matched.find(c=>c.type==='人物')||matched[0]
  const out=[]
  if(best){
   claim(best.name)
   const map=best.type==='地点'&&!photo?localDiagram(best.name):''
   out.push('<div class="inlineContext"><small>'+esc(best.type)+'</small> '+btn('quickCard',esc(best.name),a.cards.indexOf(best),'cite')+'<p>'+explainCard(best,a)+'</p>'+map+'</div>')
   if(map)claim('map')
  }
  if(photo&&fresh('photo:'+p)&&(a.id!=='v02c01s01'||text.includes('毛澤東'))){
   out.push(printPanel(photo));claim('photo:'+p)
  }else if(!used.has('map')&&!photo&&!used.has('visual')){
   const x=visuals.find(x=>fresh(x.title)&&x.id!=='place1949'&&
    (x.id==='photo1949'?/政治協商會議|政協/.test(text):/地[点圖图]|会场|照片|图注|影像|图版|图片|旧址|地名|位置|地理|地图|报影|画报/.test(x.type)))
   if(x){
    const intro=x.id==='photo1949'?'1949年9月，第一届政协全体会议。留意主席台和座席，照片不能确认表决时刻。':x.details.join('。').split(/(?<=。)/).find(t=>t.length>=10&&t.length<=128&&!/原书未|未附图|本节无|无照片|未找到|未取|未见图|暂无|仅链接|未下载|未裁|缺图|不能据|不据|搜索词/.test(t))
    if(intro&&intro.length<=140&&!/未取|没有照片|未找到|暂无|未见图|无照片/.test(intro)){
     const src=a.sources.find(s=>s.id===x.src[0])
     out.push('<div class="pageContext"><small>本页 · '+esc(x.type)+'</small><b>'+esc(x.title)+'</b><p>'+esc(intro)+'</p>'+btn('contextVisual','查看资料',a.visuals.indexOf(x),'cite')+(src?contextLink(src.url,x.id==='photo1949'?'档案馆会场照':'出处'):'')+'</div>')
     claim(x.title);claim('visual')
    }
   }
  }
  if(out.length)picked.set(k,out.join(''))
 }
 return picked
}

function bookPageContent(){
 const v=S.v,p=S.p,b=B[v],kind=info[6],intro=T.intro[v]
 const label=({導言:'导言',參考文獻:'参考文献',大事記:'大事记',後記:'后记'})[kind]||kind
 const section=(title,text)=>'<h3>'+esc(title)+'</h3><p>'+esc(text)+'</p>'
 const essay=section(intro[0],intro[1])
 const meta=section(b.name,b.author+'　·　'+b.years)+'<p>'+esc(b.publisher)+' · '+esc(b.year)+'<br>ISBN '+esc(b.isbn)+'</p>'
 const reading=readVolume(v,p)
 let body=''
 if(kind==='目录'){
  const r=volRead(v),chapters=b.tocList.filter(x=>x.k==='节'&&x.s===1&&(!S.limit||x.c<=chapterLimit()))
  body='<h3>本卷阅读路线</h3>'+chapters.map((x,i)=>ref(v,x.p,'第'+x.c+'章 · '+esc(r?.route?.[i]||x.t),'link','immerse')).join('')+btn('toc','展开完整目录')
 }else if(['封面','扉页','封底','版权页'].includes(kind)){
  body=meta+(kind==='版权页'?'<p>'+esc(b.edition)+'</p>':essay)+ref(v,b.toc,'看纸面目录','link','immerse')
 }else if(kind==='空白页'){
  body='<p>原书此页留白。按下方翻页键继续。</p>'
 }else if(kind==='总序'||kind==='序言'&&!reading){
  body=section('从全书看这一卷','正在读卷首说明。留意编者怎样划分年代，以及本卷作者从哪一个问题开始。')+essay
 }else{
  body=reading||essay
 }
 return '<small>'+esc(vol(v))+'　·　'+esc(label)+'　·　PDF '+p+'</small>'+body+auditItems(v,p)+pairItems(v,p)
}
function mountBookPage(carry=''){
 const desk=$('.desk')
 if(S.readZoom)zoom=S.readZoom
 desk.className='desk immersive'
 const intro=book.extra?'':bookPageContent()+volumeNotes(S.v,S.p)+(S.p===book.toc&&!S.limit?checkNotes(Object.keys(T.checks||{}).filter(n=>!G[n]&&(n.startsWith('第')?n.startsWith(vol(S.v).slice(0,-1)):S.v===2))):'')
 const key='book:'+S.v+'@'+S.p
 const st=S.focus?.key===key&&S.focus.paperFirst?S.focus:{key,top:0,open:[],paperFirst:true,carry}
 desk.innerHTML=paperMarkup(S.v,S.p)+'<aside class="companion volumePage" data-volume="'+S.v+'" data-page="'+S.p+'"><div class="readHeader">随页阅读</div><div class="inset">'+(book.extra?extraBooks.brief(book,S.p):pageBrief(S.v,S.p,null,st)+fold('本页资料与对读',intro))+'</div></aside>'
 $('.zoom small').textContent=book.extra?info[4]:'随原书翻页'
 $('.bar .dir').style.display='block'
 const panel=desk.querySelector('.companion')
 if(st.carry)panel.querySelector('.readHeader').textContent='随文伴读'
 S.focus=st
 bindDrawer(panel,st)
 if(book.extra)extraBooks.bind(panel,st)
 const details=[...panel.querySelectorAll('details')]
 for(const [i,el] of details.entries()){
  if(st.ready)el.open=st.open.includes(i)
  el.ontoggle=()=>{if(panel.isConnected){st.ready=true;st.open=details.flatMap((x,j)=>x.open?[j]:[]);save()}}
 }
 panel.scrollTop=st.top
 panel.onscroll=()=>{st.top=panel.scrollTop;saveScroll()}
}

function openLocalPhoto(link){
 const full=link.getAttribute('href'),meta=pictureLibrary.local.find(x=>fullPhoto(x)===full)
 if(!meta)return
 modal(esc(meta.title),'<div class="photoTools">'+btn('scalePhoto','−',-1)+btn('scalePhoto','适合窗口',0)+btn('scalePhoto','＋',1)+btn('scalePhoto','原尺寸',2)+'<small>'+meta.size.join(' × ')+'</small></div><div class="photoScroll"><img alt="'+esc(meta.title)+'" src="'+esc(full)+'"></div><div class="photoCredit">'+esc(meta.credit)+' · '+esc(meta.license)+'　'+contextLink(meta.source,'来源条目')+'</div>')
 sheet.classList.add('lightbox')
 const img=sheet.querySelector('.photoScroll img')
 handleLargePhoto(img,meta)
}
function scalePhoto(dir){
 const pane=sheet.querySelector('.photoScroll'),img=pane.querySelector('img')
 if(!img.naturalWidth)return
 const fit=Math.min(pane.clientWidth,pane.clientHeight*img.naturalWidth/img.naturalHeight,img.naturalWidth)
 const prev=img.width||fit
 const w=dir===2?img.naturalWidth:dir===0?fit:Math.max(fit,Math.min(Math.max(img.naturalWidth,fit*4),prev*(dir>0?1.5:2/3)))
 const x=(pane.scrollLeft+pane.clientWidth/2)/Math.max(pane.clientWidth,prev)
 const y=(pane.scrollTop+pane.clientHeight/2)/Math.max(pane.clientHeight,img.height)
 img.style.width=w+'px'
 pane.scrollLeft=x*img.width-pane.clientWidth/2;pane.scrollTop=y*img.height-pane.clientHeight/2
}
