function source(x){return '<p><a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">'+esc(x.title)+' ↗</a><br><small>'+esc(x.org)+' · '+esc(x.version)+' · 查阅 '+x.visited+' · 需联网</small></p>'}
function visual(a,year=''){
 return a.visuals.filter(x=>allowedPage(a.volume,x.p)&&(!year||x.year==year)).map(x=>'<article><small>'+x.year+' · '+x.type+'</small><h3>'+x.title+'</h3>'+x.details.map(t=>'<p>'+t+'</p>').join('')+cite([x.p],a.volume,a)+(x.src.length?fold('查看核验来源 · 需联网',x.src.map(k=>source(a.sources.find(y=>y.id===k))).join('')):'')+'</article>').join('')||'<p>该年暂无已编目的图像或地点，不能用其他年份的照片代替。</p>'
}
function topic(i){
 let [t,s,links]=T.topics[i]
 modal(t,'<p>'+s+'</p><small>按纸面目录编排，尚未完成跨卷史料核查。</small><div class="items">'+links.filter(([v,c])=>!S.limit||v<S.v||v===S.v&&c<=chapterLimit()).map(([v,c,n])=>{
  let b=B[v],x=b.tocList.find(a=>a.c===c&&a.s===n&&a.k==='节')
  return ref(v,x.p,'<small>'+b.years+'　'+b.author+'　'+loc(v,x.p)+'</small><b>'+x.t+'</b>','link',G[x.id]?'guide':'scan')
 }).join('')+'</div>')
}
// Only expand explicit spans. A memoir year and the year it discusses do not form a range.
function eventYears(date){
 const start=date.match(/^(?:约|书列|据本卷)?((?:1[5-9]|20)\d{2})(?!\d|年代)/)
 if(!start)return ['未定年或时段']
 const first=start[1],tail=date.slice(start[0].length)
 const span=tail.match(/^[^，。；（）]{0,12}?(至|—|或|及|、)((?:1[5-9]|20)\d{2})(?!\d|年代)/)
 if(!span)return [first]
 const count=Number(span[2])-Number(first)+1
 return /[至—]/.test(span[1])&&count>0&&count<=150
  ?Array.from({length:count},(_,i)=>String(Number(first)+i)):[first,span[2]]
}
function namedActor(list,name){
 // 早期章节有顿号分隔与“某某等”的写法。书名、文名和同姓人员不自动归人。
 return !name || list.split(/[\s、，,；;]+/u).some(n=>n===name||n===name+'等'||n===name+'等十一人'||n===name+'和两名同伴')
}
function explore(sid=''){
 const allowed=x=>x&&(!S.limit||x.volume<S.v||x.volume===S.v&&x.chapter<=chapterLimit())
 const a=[G[sid],G[S.context],G[B[S.v].pagesInfo[S.p][5]]].find(allowed)||Object.values(G).find(x=>x.volume===S.v&&allowed(x))||Object.values(G).filter(allowed).sort((x,y)=>y.id.localeCompare(x.id))[0]
 if(!a)return modal('专题与年表','<p>已开启章节限制。读到第一章或关闭限制后，可以查看年表。</p>')
 const years=[...new Set([...a.events.flatMap(x=>eventYears(x.date)),...a.edges.flatMap(x=>eventYears(x[3])),...a.visuals.map(x=>String(x.year))])].sort()
 modal('专题与年表','<div class="row">'+T.topics.map(([t],i)=>btn('topic',t,i,'cite')).join('')+'</div><hr class="rule"><label>年表范围 <select id="exploreSection">'+Object.values(G).filter(x=>!S.limit||x.volume<S.v||x.volume===S.v&&x.chapter<=chapterLimit()).sort((x,y)=>x.id.localeCompare(y.id)).map(x=>'<option value="'+x.id+'" '+(x===a?'selected':'')+'>'+vol(x.volume)+' · '+x.chapter+'章'+x.section+'节　'+esc(x.title)+'</option>').join('')+'</select></label><br><small>'+vol(a.volume)+'第'+a.chapter+'章第'+a.section+'节 · 按年筛选事件、人物、关系与地点。跨年记录列在所涉各年，可能的年份也列出，请以每条所标时间为准。</small><div class="row filter"><select id="year" aria-label="年份"><option value="">全部年份</option>'+years.map(y=>'<option>'+esc(y)+'</option>').join('')+'</select><select id="who" aria-label="人物"><option value="">全部人物</option>'+a.cards.filter(x=>x.type==='人物').map(x=>x.name).map(n=>'<option>'+n+'</option>').join('')+'</select></div><div id="explored"></div>')
 function refresh(){
  const year=$('#year').value,who=$('#who').value,events=a.events.filter(x=>allowedPage(a.volume,x.p)&&(!year||eventYears(x.date).includes(year))&&namedActor(x.who,who))
  
  let edges=a.edges.filter(([l,t,r,d,p])=>allowedPage(a.volume,p)&&(!year||eventYears(d).includes(year))&&(!who||[l,r].includes(who)))
  const people=a.cards.filter(c=>c.refs.some(n=>allowedPage(a.volume,n))&&c.type==='人物'&&(!who||c.name===who)&&(!year||events.some(x=>namedActor(x.who,c.name))||edges.some(([l,,r])=>[l,r].includes(c.name))))
  const caption='<p class="muted">关系只表示所列行动。箭头从行动者指向对象。</p>'
  $('#explored').innerHTML='<div class="items"><h3>时间线</h3>'+events.map(x=>'<article><time>'+esc(x.date)+'</time><span class="tag">'+esc(x.type)+'</span><p>'+eventDescription(a,x)+'</p>'+cite([x.p],a.volume,a)+(x.src||[]).map(k=>source(a.sources.find(y=>y.id===k))).join('')+'</article>').join('')+(events.length?'':'没有符合条件的记录。')+'</div><h3>人物在本节的经历</h3>'+people.map(c=>card(c,a)).join('')+'<h3 style="margin-top:20px">关系图</h3>'+caption+edges.map(([l,t,r,d,p])=>'<div class="edge"><strong>'+l+'</strong><span>'+t+' →</span><strong>'+r+'</strong></div><div><small>'+d+'</small>'+cite([p],a.volume,a)+'</div>').join('')+fold('关系文字列表',edges.map(([l,t,r,d,p])=>'<p>'+d+'　'+l+' → '+r+'　'+t+cite([p],a.volume,a)+'</p>').join('')||'无记录')+'<div class="items"><h3>图像与地点</h3>'+visual({...a,visuals:a.visuals.filter(x=>!who||events.some(e=>(x.events?x.events.includes(e.id):e.p===x.p)||a.id==='v02c01s01'&&x.p===37&&namedActor(e.who,'政協')))},year)+'</div>'
 }
 $('#exploreSection').onchange=e=>explore(e.target.value)
 $('#year').onchange=$('#who').onchange=refresh;refresh()
}
function searchBox(ask=false,term=''){bookSearch.open(ask,term)}
async function runSearch(start=0){return bookSearch.run(start)}
function notes(){readStore.notes()}
function move(delta){
 let p=S.order?book.order[book.order.indexOf(S.p)+delta]:S.p+delta
 if(!p||p<1||p>book.pages)return msg('已到本卷边界')
 const a=info[0],b=book.pagesInfo[p][0]
 if(+a&&+b&&Math.abs(+b- +a)>1)msg('印刷页序有跳号，请核对相邻扫描页')
 go(S.v,p,S.mode==='guide'?'scan':S.mode,false,S.mode==='immerse'&&tail(S.v,p)&&delta>0?tail(S.v,p).id:'',false,false,delta)
}
function options(){
 modal('阅读设置','<div class="row">正文与解读字号 '+btn('size','A−',-1)+S.size+btn('size','A＋',1)+'</div><p><label><input id="limit" type="checkbox" '+(S.limit?'checked':'')+'> 只看到当前章节</label></p><small>隐藏后续目录、跨卷推荐与搜索结果，原页和自行跳转仍保留。</small><p><label><input id="order" type="checkbox" '+(S.order?'checked':'')+'> 按印刷顺序翻页（修正第五卷局部倒序）</label></p>'+ (S.mode==='immerse'?'':btn('wide',wide?'恢复侧栏':'收起侧栏'))+'<p>← → 翻原书　/ 搜索　Esc 收起详解、关闭或返回。沉浸阅读时，Page Up / Down 滚动原页或当前栏。</p><small>书页位置自动保存。数字框按 PDF 页序跳转。</small>')
 $('#limit').onchange=e=>{S.limit=e.target.checked;save();preserveLayout();options()}
 $('#order').onchange=e=>{S.order=e.target.checked;save()}
}
function restore(){
 returnPoint=validAnchor(S.checkpoint)?{...S.checkpoint,depth:0}:null
 openReadingAnchor({...S,zoom:S.mode==='immerse'?S.readZoom:S.zoom},false)
}
document.addEventListener('scroll',e=>{
 if(!e.target?.isConnected)return
 if(e.target?.classList?.contains('guide')){S.pos=e.target.scrollTop;saveScroll()}
 if(e.target?.classList?.contains('source')){S.img=e.target.scrollTop;S.x=e.target.scrollLeft;saveScroll()}
},true)
document.addEventListener('click',e=>{
 let el=e.target.closest('[data-a]');if(!el||!B)return
 let a=el.dataset.a,v=el.dataset.v
 switch(a){
 case 'study':openStudy(el,v);break
 case 'localPhoto':e.preventDefault();openLocalPhoto(el);break
 case 'scalePhoto':scalePhoto(+v);break
 case 'contextVisual':modal('图像与地点',visual({...g,visuals:[g.visuals[+v]]}));break
 case 'quickCard':modal(esc(g.cards[v].name),card(g.cards[v]).replace('<details ','<details open '));break
 case 'returnReading':returnReading();break
 case 'resumeMain':returnReading();break
 case 'volumeRead':volumeResume(+v);break
 case 'fromCover':go(+v,B[v].order[0],'immerse');break
 case 'readSection':go(G[v].volume,+el.dataset.page||G[v].pages[0],'immerse',true,v,false,!!el.dataset.check);break
 case 'collapse':{
  S.collapsed=!S.collapsed
  const paper=$('.folio'),source=$('.source'),fraction=(source.scrollTop+source.clientHeight*.4-paper.offsetTop)/Math.max(1,paper.offsetHeight)
  $('.immersive').classList.toggle('collapsed',S.collapsed)
  el.setAttribute('aria-expanded',String(!S.collapsed))
  source.scrollTop=Math.max(0,paper.offsetTop+fraction*paper.offsetHeight-source.clientHeight*.4)
  el.textContent=S.collapsed?'打开伴读':'收起伴读';save();break
 }
 case 'focusLine':focusLine(+v);break
 case 'zoomImm':resizeScan(+v);break
 case 'home':home();break
 case 'back':back();break
 case 'resume':restore();break
 case 'volume':volume(+v);break
 case 'section':go(G[v].volume,G[v]===tail(S.v,S.p)?S.p:G[v].pages[0],S.mode==='immerse'?'immerse':'guide',true,v);break
 case 'topic':topic(+v);break
 case 'go':openRelated(el);break
 case 'moreModes':modal('更多阅读方式','<div class="extraModes">'+[['scan','原页','只看原书扫描页'],['guide','导读','通读本节讲解'],['split','并排','原页与整节导读对照'],['text','文字','查找文字与脚注']].map(([id,t,h])=>btn('mode',t+'<small>'+h+'</small>',id,id===S.mode?'active':'')).join('')+'</div><div class="row">'+btn('mark',S.marks[cur()]?'★ 已存':'☆ 书签')+btn('notes','阅读手记')+btn('explore','专题与年表')+btn('ask','问这套书')+btn('cards','资料')+btn('options','设置')+'</div>');break
 case 'mode':switchReadingMode(v);break
 case 'close':sheet.close();break
 case 'toc':modal('本卷目录',toc(book));sheet.querySelector('.here')?.scrollIntoView({block:'center'});break
 case 'cards':modal('资料',side());break
 case 'visual':modal('图像与地点','<div class="items">'+visual(g||G.v02c01s01)+'</div>');break
 case 'explore':explore();break
 case 'options':options();break
 case 'review':modal('本章复盘','<p>'+g.review+'</p>'+cite(g.reviewRefs));break
 case 'prev':move(-1);break
 case 'next':move(1);break
 case 'zoom':zoom=+v?Math.max(60,Math.min(240,zoom+(+v))):100;replaceScanZoom();break
 case 'size':S.size=Math.min(28,Math.max(14,S.size+(+v)));save();document.documentElement.style.setProperty('--size',S.size+'px');options();sheet.querySelector('[data-a=size][data-v="'+v+'"]').focus({preventScroll:true});break
 case 'wide':wide=!wide;sheet.close();preserveLayout();break
 case 'mark':readStore.mark(el);break
 case 'notes':notes();break
 case 'note':readStore.note();break
 case 'saveNote':readStore.saveNote();break
 case 'export':readStore.export();break
 case 'lookup':if($('#q')&&sheet.open){$('#q').value=v;runSearch()}else searchBox(false,v);break
 case 'more':runSearch(+v);break
 case 'ask':searchBox(true);break
 case 'search':searchBox();break
 case 'notePage':{
  const [p,id,sid]=v.split(',')
  go(S.v,+p,'text',true,sid)
  $('.guide').dataset.noteTarget=id
  break
 }
 case 'foot':{
  const {block,page,sid}=el.dataset
  if(block&&+page!==S.p){
   go(S.v,+page,'text',true,sid)
   $('.guide').dataset.noteTarget=block
  }else{
   const n=block?document.getElementById(block):[...document.querySelectorAll('.note')].find(x=>x.textContent.startsWith(v+' '))
   if(n){n.scrollIntoView();n.style.background='#f5e2b8'}
   else msg('本页未找到注释，请核对原书')
  }
  break
 }
 case 'about':modal('编校进度','<p>原著 7 卷 · 72 章 · 297 节 · 5,453 页</p><p>补充阅读 4 册 · 67 章 · 2,341 页。按原书编目，与原著缺卷分列。</p><p>纸面目录已录入，按扫描页眉分段定位。所有页均运行本地文字识别，正文可能有漏字。已编 '+Object.keys(G).length+' 节，余 '+(297-Object.keys(G).length)+' 节待编。</p><p>第五卷部分相邻页倒序，阅读器默认按印刷顺序翻页。</p><p>资料从本站载入，手记保留在当前浏览器。复核记录保留尚待查证的原件与异文。<a href="./reviews.html" target="_blank" rel="noopener">查看逐节记录 ↗</a></p>'+Object.values(G).filter(x=>!S.limit||x.volume<S.v||x.volume===S.v&&x.chapter<=chapterLimit()).sort((a,b)=>a.id.localeCompare(b.id)).map(x=>ref(x.volume,x.pages[0],vol(x.volume)+' 第'+x.chapter+'章第'+x.section+'节 · '+esc(x.title)+'<br><small>'+esc(!T.checks?.[x.id]?x.status:x.status.includes('待独立复核')?'已完成章内抽签独立复核':x.id==='v02c01s01'?'已复读样板':'已另轮重点复核')+'</small>','link','immerse')).join(''));break
 }
})
document.addEventListener('keydown',e=>{
 if(sheet.open||!B||['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)||e.ctrlKey||e.metaKey)return
 if(e.key==='/'){e.preventDefault();searchBox()}
 if(document.body.classList.contains('reader')){
  if((e.key==='PageDown'||e.key==='PageUp')&&($('.guide')||$('.immersive')||e.target.closest('.companion'))){
   const pane=e.target.closest('.source,.guide,.left,.right,.companion')||$('.guide')||$('.source')
   e.preventDefault();pane.scrollBy({top:(e.key==='PageDown'?1:-1)*Math.max(40,pane.clientHeight-64)})
   return
  }
  if(e.key==='ArrowRight'||e.key==='PageDown'){e.preventDefault();move(1)}
  if(e.key==='ArrowLeft'||e.key==='PageUp'){e.preventDefault();move(-1)}
  if(e.key==='Escape'){
   if($('.current:not([hidden])'))$('[data-a=clearLine]').click()
   else if($('.desk.inspecting .drawerClose')?.offsetWidth)$('.drawerClose').click()
   else back()
  }
 }
})
loadReader()
