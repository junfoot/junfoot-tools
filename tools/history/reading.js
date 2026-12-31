'use strict'
// 章节号为 0 的卷末附页沿用最近的正文边界。按纸本顺序，不能按 PDF 数值推测。
const chapterTables=new WeakMap()
function chapterLimit(v=S.v,p=S.p){
 const b=B[v]
 if(!chapterTables.has(b)){
  const limits=[];let current=0
  for(const n of b.order){current=Math.max(current,b.pagesInfo[n][1]||0);limits[n]=current}
  chapterTables.set(b,limits)
 }
 return chapterTables.get(b)[p]||0
}
function allowedPage(v,p){
 if(!S.limit)return true
 if(v!==S.v)return v<S.v
 const b=B[v],c=b.pagesInfo[p]?.[1]
 return c?c<=chapterLimit():b.order.indexOf(p)<=b.order.indexOf(S.p)
}
function readingAnchor(){
 const source=$('.source'),article=$('.guide')
 return {v:S.v,p:S.p,version:B[S.v].id,context:S.context,mode:S.mode,
  pos:article?.scrollTop??S.pos??0,img:source?.scrollTop??S.img??0,x:source?.scrollLeft??S.x??0,
  zoom,focus:S.focus?structuredClone(S.focus):null}
}
function validAnchor(r){
 return !!(r&&B[r.v]?.pagesInfo[r.p]&&(!r.version||B[r.v].id===r.version)
   &&['guide','text','scan','split','immerse'].includes(r.mode))
}
function visibleFocus(r){
 const f=r.focus
 if(!f||typeof f.key!=='string'||!Array.isArray(f.open))return null
 if(!f.key.startsWith('book:')&&(!Array.isArray(f.panels)||![0,1,2].includes(f.tab)))return null
 return structuredClone(f)
}
function openReadingAnchor(r,push=true){
 if(!validAnchor(r))return msg('这条记录的原书版本或页码已变化，请在目录中查找')
 if(push&&document.body.classList.contains('reader')){rememberSpot();historyStack.push(readingAnchor())}
 if(push){S.checkpoint=null;returnPoint=null}
 zoom=Math.max(60,Math.min(240,Number(r.zoom)||100))
 if(r.mode==='immerse')S.readZoom=zoom
 const id=G[r.context]?.volume===+r.v?r.context:''
 S.focus=visibleFocus(r)
 go(+r.v,+r.p,r.mode,false,id,true)
 S.pos=+r.pos||0;S.img=+r.img||0;S.x=+r.x||0
 restoreScroll(S.pos,S.img,S.x)
 save()
}
function preserveLayout(){
 const r=readingAnchor()
 openReadingAnchor(r,false)
}
function volumeResume(v){
 if(S.v===v&&S.started&&!S.checkpoint&&!$('.desk'))return restore()
 const r=S.spots?.[B[v].id]
 if(validAnchor(r)&&r.v===v&&r.p===S.seen[B[v].id])return openReadingAnchor(r)
 go(v,S.seen[B[v].id]||1,'immerse')
}
function rememberSpot(){
 if(!$('.desk')||returnPoint)return
 S.spots??={}
 S.spots[book.id]=readingAnchor()
}
function stopChecking(){
 returnPoint=null;S.checkpoint=null
}
function readingFailure(target,what,retry){
 if(!target?.isConnected)return
 const box=document.createElement('div')
 box.className='retryBox';box.setAttribute('role','alert')
 box.innerHTML='<p>'+esc(what)+'未能载入。请检查网络或重新加载本站。</p><button class="primary">重试</button>'
 box.querySelector('button').onclick=()=>{box.remove();retry()}
 target.append(box)
}
function bindScan(){
 const img=$('.source img')
 if(!img)return
 for(const b of document.querySelectorAll('.zoom button')){
  b.setAttribute('aria-label',+b.dataset.v>0?'放大原页':+b.dataset.v<0?'缩小原页':'重置原页缩放')
 }
 img.alt=loc(S.v,S.p)+(book.extra?' · '+info[4]:' · 原书扫描页，选择文字可读校读稿')
 const failed=()=>{
  if(!img.isConnected||img.naturalWidth||$('.source .retryBox'))return
  const s=img.closest('.source')
  readingFailure(s,'原页图像',()=>staticReader.mount(img))
 }
 img.addEventListener('error',failed)
 staticReader.mount(img)
}
function bookControls(){
 bindScan()
 const source=$('.source'),article=$('.guide')
 if(source){source.tabIndex=0;source.setAttribute('aria-label','原书扫描区')}
 if(article){article.tabIndex=0;article.setAttribute('aria-label',S.mode==='text'?'本页文字':'导读正文')}
 const tab=$('.bar')
 const immersive=$('.immersive')
 if(immersive){
  $('.folio').style.setProperty('--zoom-factor',zoom/100)
  const foldBtn=btn('collapse',S.collapsed?'打开伴读':'收起伴读','','foldReader')
  $('.zoom').insertAdjacentHTML('beforeend',foldBtn)
  immersive.classList.toggle('collapsed',!!S.collapsed)
  $('.foldReader').setAttribute('aria-expanded',String(!S.collapsed))
  warmNextPage(source)
 }
 if(S.mode!=='text')tab.querySelector('.choices').insertAdjacentHTML('beforeend',btn('mode','文字','text','directText'))
 tab.querySelector('[data-a=moreModes]').title='导读、并排、文字和其他操作'
 tab.querySelector('[data-a=moreModes]').setAttribute('aria-label','更多阅读方式与工具')
 mountSearchTools()
 if(S.mode==='guide'){
  $('.turnbar [data-a=prev]').textContent='‹ 上一原页'
  $('.turnbar [data-a=next]').textContent='下一原页 ›'
 }
}
// 书页上的工具单独占一行，放大或滚动时不会压住正文。
function paperMarkup(v,p){
 return '<div class="paperColumn"><div class="zoom">'+btn('zoomImm','−',-20)+btn('zoomImm',zoom+'%',0)+btn('zoomImm','＋',20)+
  '<small>原书扫描 · 点击段落看详解</small></div><div class="source"><div class="folio" style="width:'+zoom+'%"><img alt="原书扫描页" data-scan="'+scan(v,p,1750)+'"></div></div></div>'
}
function pageBrief(v,p,a,state={}){
 const b=B[v],kind=b.pagesInfo[p][6],isIntro=a?.prefacePages?.includes(p)
 const orig=a&&b.tocList.find(x=>x.k==='节'&&x.id===a.id)
 const title=isIntro?'章引':orig?.t||b.pagesInfo[p][3]||kind||vol(v)
 const index=b.order.indexOf(p),first=a?b.order.indexOf(a.pages[0]):0
 const total=a?b.order.indexOf(a.pages[1])-first+1:b.order.length
 const count=index-first+1
 const caption=a?'第'+a.chapter+'章'+(isIntro?' · 章引':' · 第'+a.section+'节'):vol(v)+' · '+(kind||'附页')
 const progress=count>0&&count<=total?'<div class="folioProgress"><span style="width:'+100*count/total+'%"></span></div><small class="progressText">'+(a?'本节':'本卷')+'第 '+count+' / '+total+' 页</small>':''
 const auto=automaticReading(v,p,a,state)
 const hint=kind==='空白页'?'原书此页留白，翻页继续。':a?'此页可直接读原书。点段落可查相关资料。':'按原书顺序继续阅读。'
 return '<div class="pageBrief'+(auto?' accompanied':'')+'"><div class="pageLabel">'+esc(caption)+'　·　PDF '+p+'</div> <h3>'+esc(title)+'</h3>'+progress+
  '<div class="autoReading">'+auto+'</div>'+ 
  '<p class="readHint">'+hint+'</p>'+btn('drawer','展开伴读','','drawerOpen')+'</div>'
}
function bindDrawer(pane,state,reset){
 const desk=pane.closest('.desk')
 const toggle=open=>{
  state.drawer=open
  desk.classList.toggle('inspecting',open)
  if(!open)pane.scrollTop=0
 }
 toggle(!!state.drawer||!!state.tab||!!state.explicit)
 pane.querySelector('.drawerOpen').onclick=()=>{toggle(true);save()}
 const bar=pane.querySelector('.readHeader')
 bar.insertAdjacentHTML('beforeend',btn('drawerClose','收起　⌄','','drawerClose'))
 bar.querySelector('.drawerClose').onclick=()=>{
  if(reset)reset()
  toggle(false);save()
 }
}
let warmTimer
function warmNextPage(source){
 clearTimeout(warmTimer)
 const v=S.v,p=S.p,img=source.querySelector('img')
 const schedule=()=>{
  if(!source.isConnected||!img.naturalWidth||navigator.connection?.saveData)return
  warmTimer=setTimeout(()=>{
   if(!source.isConnected||v!==S.v||p!==S.p)return
   const n=S.order?B[v].order[B[v].order.indexOf(p)+1]:p+1
   if(n&&B[v].pagesInfo[n]){
    staticReader.preload(v,n)
   }
  },240)
 }
 if(img.naturalWidth)schedule()
 else img.addEventListener('load',schedule,{once:true})
}
function replaceScanZoom(){
 const source=$('.source'),img=source.querySelector('img')
 const y=(source.scrollTop+source.clientHeight/2-img.offsetTop)/Math.max(1,img.height)
 const x=(source.scrollLeft+source.clientWidth/2-img.offsetLeft)/Math.max(1,img.width)
 S.zoom=zoom
 source.outerHTML=original()
 const next=$('.source'),picture=next.querySelector('img')
 const center=()=>{
  if(!next.isConnected)return
  next.scrollTop=picture.offsetTop+y*picture.height-next.clientHeight/2
  next.scrollLeft=picture.offsetLeft+x*picture.width-next.clientWidth/2
 }
 if(picture.naturalWidth)center();else picture.addEventListener('load',center,{once:true})
 next.tabIndex=0;next.setAttribute('aria-label','原书扫描区')
 bindScan();mountSearchTools();save()
}
function switchReadingMode(mode){
 const y=$('.source')?.scrollTop??S.img, x=$('.source')?.scrollLeft??S.x
 const pos=mode==='text'&&S.mode!=='text'||mode!=='text'&&S.mode==='text'?0:$('.guide')?.scrollTop??S.pos
 if(S.mode==='immerse'&&mode==='immerse')S.collapsed=false
 S.mode=mode;S.img=y;S.x=x;S.pos=pos
 sheet.close();reader();restoreScroll(pos,y,x);save()
}
function openRelated(el){
 const [v,p,mode]=el.dataset.v.split(',')
 const pair=[tail(+v,+p),starts(+v,+p)]
 if(el.dataset.both&&pair.every(Boolean)){
  modal('本页含两节','<p>'+esc(el.textContent)+'</p><p class="muted">请选择要对照的部分。</p>'+pair.map((a,j)=>
   btn('readSection',(j?'页下部 · ':'页上部 · ')+'第'+a.section+'节　'+esc(a.title),a.id,'link').replace('<button ','<button data-check="true" data-page="'+p+'" ')).join(''))
  return
 }
 go(+v,+p,S.mode==='immerse'&&el.closest('.toc')?'immerse':mode,true,el.dataset.sid||'',false,!!(el.dataset.block||el.matches('.cite')||el.closest('.furtherReading')))
 if(el.dataset.block&&S.mode==='immerse'){
  S.focus.line=+el.dataset.block
  S.focus.targetLine=+el.dataset.block;save()
 }
}
// 两处由校读稿明确到块。其余共页按节次导航或请读者选择，避免仅凭页号推断。
const exactRefs={
 'v03c04s03@2,543':['v02c08s03',1],
 'v03c05s01@2,352':['v02c05s07',4],
 'v03c05s03@2,352':['v02c05s07',4]
}
function relatedLink(a,[v,n,t],immersive){
 const left=tail(v,n),right=starts(v,n),exact=exactRefs[a.id+'@'+v+','+n]
 const mode=immersive?'immerse':a.crossModes?.[v+','+n]||(right?'guide':'scan')
 const next=/^(?:下一?节|上一?节|上一?節|下一?節|第[一二三四五六七八九十]+节)/.test(t)
 const dest=exact?.[0]||(next||mode==='guide'?right?.id:null)
 const attrs=dest?'data-sid="'+dest+'" '+(exact?'data-block="'+exact[1]+'" ':''):left&&right?'data-both="true" ':''
 return ref(v,n,esc(t)+(immersive?'':'　↗'),'link',exact&&mode==='evidence'?'immerse':mode).replace('<button ','<button '+attrs)
}
function explainCard(c,a){
 const orig=esc(c.text)
 if(c.gloss&&allowedPage(a.volume,c.gloss.p))return esc(c.gloss.text)+'<br><small>补释据 PDF '+c.gloss.p+' · 原卡　'+orig+'</small>'
 if(!a||c.text.length>10||!['概念','制度','术语'].includes(c.type))return orig
 const name=ReadingMatch.norm(c.name)
 const part=a.parts.find(x=>x[3].some(p=>c.refs.includes(p))&&ReadingMatch.norm(x[2]).includes(name))
 return orig+(part?'<br><small>同页解读</small> '+esc(part[2]):'')
}
function eventDescription(a,x){
 const extra=a.id==='v10c09s02'?({
  e15:'《人民日报》社论批评一些地方划小核算单位、分田单干或包产到户的做法。',
  e17:'据书中转述，王任重写信给《人民日报》总编辑胡绩伟，要求稳定「三级所有、队为基础」的制度。'
 })[x.id]:''
 return (x.who&&!x.text.startsWith(x.who)&&!extra?'<strong>'+esc(x.who)+'</strong> ':'')+esc(extra||'')+esc(x.text)
}
function splitIntro(text){
 if(text.includes('\n')||text.length<160)return text.split('\n')
 const chunks=[]
 let rest=text
 while(rest.length>165){
  const cut=rest.slice(82).search(/[。！？](?![”」』])/)
  if(cut<0||rest.length-83-cut<30)break
  chunks.push(rest.slice(0,83+cut));rest=rest.slice(83+cut)
 }
 return [...chunks,rest]
}
function nextSectionButtons(next){
 const intro=next.prefacePages?.[0],label=esc(next.title)
 if(!intro)return btn('readSection',label+' →',next.id,'link')
 return btn('readSection','从章引读起 · PDF '+intro+' →',next.id,'link').replace('<button ','<button data-page="'+intro+'" ')+
  btn('readSection','跳到第一节 · '+label,next.id,'link')
}
function readingQuestions(a){
 const rows=a.quiz.map(([t,q,r,ps])=>'<details class="takeaway"><summary>'+esc(q)+'</summary><small>'+esc(t)+'</small><p>'+esc(r)+'</p>'+cite(ps,a.volume)+'</details>')
 return rows.slice(0,3).join('')+(rows.length>3?fold('其余问答 · '+(rows.length-3)+' 题',rows.slice(3).join('')):'')
}
function loadReader(){
 main.dataset.started='true';main.textContent='正在打开山河纪读，首次需载入约 10 MB 的目录与导读…'
 Promise.all([get('/library'),get('/gallery').catch(()=>null)]).then(([data,pictures])=>{
  if(pictures)pictureLibrary=pictures
  B=data.books;G=data.guides;T=data.topics
  readStore.ready()
  if(!S.started&&S.v===2&&S.p===36)S.p=1
  if(!validAnchor(S.checkpoint))S.checkpoint=null
  home()
  if(!pictures)readingFailure(main,'图片目录',loadReader)
 }).catch(e=>{
  main.textContent=''
  readingFailure(main,'本站书库',loadReader)
  console.error(e)
 })
}
