'use strict'
// 只在当前阅读窗口保留一批检索结果。返回时不用联网，也不会混用新书页的卷节范围。
const bookSearch=(()=>{
 let origin=null, last=null, serial=0, observer
 function clear(){
  observer?.disconnect()
  origin=last=null
  serial++
 }
 function askSection({v,p,sid}){
  const a=G[sid]
  if(!a||a.volume!==v)return ''
  const questions=a.quiz.slice(0,2).map(([,question,answer,pages])=>{
   const refs=pages.filter(n=>!S.limit||B[v].pagesInfo[n][1]<=chapterLimit(v,p))
   return fold(esc(question),'<p>'+esc(answer)+'</p>'+refs.map(n=>
    '<button class="cite" data-question-page="'+n+'">PDF '+n+'</button>').join(' '))
  })
  return questions.length?'<div class="askSection"><small>本节编写的问答 · 点题看答案和出处</small>'+questions.join('')+'</div>':''
 }
 function open(ask=false,term='',snapshot=null){
  serial++
  const inReader=document.body.classList.contains('reader')
  origin=snapshot?.origin||{v:S.v,p:S.p,sid:S.context||B[S.v].pagesInfo[S.p][5],ask,limit:S.limit}
  const {v,p,sid}=origin
  const intro=ask?'本地关键词检索，未接入生成模型。'+(G[sid]?'下方问答来自本节导读。':'可输入书中短语或人名，进入正文节后还可查看该节问答。'):'支持繁简及已登记的别名，优先显示原词。可输入短语，OCR 可能漏字。'
  modal(ask?'问这套书 · 关键词检索':'全书检索',
   '<p class="muted">'+intro+'</p><form class="row" id="form"><input class="grow" id="q" aria-label="搜索词" maxlength="100" placeholder="如 共同纲领、毛主席、西柏坡" value="'+esc(term)+'"><select id="scope" aria-label="范围"><option value="all">全库</option><option value="volume">本卷</option><option value="section">当前节</option><option value="external">外部补充</option></select><button class="primary">查找</button></form>'+
   '<small>检索起点　'+esc(loc(v,p))+(S.limit?' · 只看到当前章节':'')+'</small>'+
   (ask?askSection(origin):'')+'<div id="results" class="items" aria-live="polite"></div>')
  if(B[v].extra){
   $('#scope option[value=volume]').textContent='本书'
   $('#scope option[value=section]').textContent='当前章'
   $('#scope').value='volume'
  }
  if(snapshot)$('#scope').value=snapshot.scope
  else if(ask&&inReader)$('#scope').value=G[sid]?'section':'volume'
  $('#form').onsubmit=e=>{e.preventDefault();run()}
  $('#scope').onchange=()=>run()
  for(const el of sheet.querySelectorAll('[data-question-page]')){
   el.onclick=()=>{
    const n=+el.dataset.questionPage
    const section=G[sid],belongs=section?.parts&&flowPlan(section).has(n)
    go(v,n,'scan',true,belongs?sid:'')
   }
  }
  if(snapshot){
   sheet.querySelectorAll('.askSection details').forEach((d,i)=>d.open=!!snapshot.expanded[i])
   render(snapshot)
  }
  else{
   $('#q').focus()
   if(term)run()
  }
 }
 function render(state){
  const {result,scope,start,name,scroll=0,index}=state
  const el=$('#results'),external=scope==='external'
  el.dataset.term=state.q
  let h='<small>'+name+' · '+result.count+(external?' 条外部资料':' 个匹配页')
  if(result.count>60)h+=' · 第 '+(start+1)+'–'+(start+result.items.length)+' 条'
  h+='</small>'
  if(!result.count)h+='<p>在'+name+'中未检索到证据。'+(external?'仅收录已有来源说明。':'缺第一、七、九卷，且扫描识别可能漏字。')+'不能据此断言事情没有发生。</p>'
  h+=result.items.map((row,i)=>{
   if(row.url)return source(row)
   const {v,p,match,text,sid}=row
   const title=G[sid]?.title||B[v].pagesInfo[p][3]
   const snippet=match?text.split(match).map(esc).join('<mark>'+esc(match)+'</mark>'):esc(text)
   return '<button class="result" data-hit="'+i+'" data-v="'+v+','+p+',scan"><small>'+esc(loc(v,p))+' · '+esc(title)+' · '+esc(row.kind)+'</small><p>'+snippet+'</p></button>'
  }).join('')
  el.innerHTML=h+(start?btn('more','上一批',Math.max(0,start-60)):'')+(start+60<result.count?btn('more','下一批',start+60):'')
  for(const button of el.querySelectorAll('[data-hit]')){
   button.onclick=()=>{
    const index=+button.dataset.hit,item=result.items[index]
    const replace=last?.origin===state.origin&&atTarget()
    const expanded=Array.from(sheet.querySelectorAll('.askSection details'),d=>d.open)
    last={...state,index,item,expanded,scroll:sheet.scrollTop}
    go(item.v,item.p,'scan',!replace,G[item.sid]?item.sid:'')
   }
  }
  el.querySelector('[data-hit="'+index+'"]')?.focus({preventScroll:true})
  sheet.scrollTop=scroll
 }
 async function run(start=0){
  const q=$('#q').value.trim(),el=$('#results'),s=$('#scope')
  const token=++serial,scope=s.value,name=s.selectedOptions[0].textContent
  const {v,p,sid,limit}=origin
  if(!q){el.textContent='请输入关键词。';return}
  if(q!==el.dataset.term)start=0
  el.textContent='正在检索…'
  try{
   const result=await get('/search?'+new URLSearchParams({v,p,sid,q,scope,start,limit:+limit}))
   if(token!==serial||!el.isConnected)return
   render({origin,q,scope,name,start,result})
  }catch(error){
   if(token!==serial||!el.isConnected)return
   el.innerHTML='<p role="alert">未能读取检索结果，请检查网络连接。</p><button class="primary">重试检索</button>'
   el.querySelector('button').onclick=()=>run(start)
  }
 }
 function atTarget(){
  const hit=last?.item
  if(!hit||hit.v!==S.v||(G[hit.sid]&&hit.sid!==S.context)||last.origin.limit!==S.limit)return null
  if(hit.p===S.p)return hit
  if(hit.continued===S.p)return {...hit,p:S.p,head:'',match:hit.tail}
  return null
 }
 function continuation(item){
  const next=item.p===item.continued?last.item.p:item.continued
  const el=document.createElement('button')
  el.className='cite hitContinuation'
  el.textContent=(next===item.continued?'接读':'回看')+' PDF '+next
  el.onclick=()=>go(item.v,next,S.mode,false,G[item.sid]?item.sid:'')
  return el
 }
 // 将服务返回的原书字形映射回所在段或脚注。共页只使用所属节的文字。
 function ranges(item,blocks){
  const needle=item.head||item.match
  const rows=blocks.map((b,i)=>({b,i})).filter(({b})=>{
   if(b.sid&&item.sid&&b.sid!==item.sid)return false
   if(!item.continued)return true
   return b.type===(item.kind.startsWith('脚注')?'脚注':'正文')
  })
  const text=rows.map(({b})=>b.text).join('')
  if(!needle)return []
  const pos=item.head?text.lastIndexOf(needle):text.indexOf(needle)
  if(pos<0)return []
  let offset=0
  const found=[]
  for(const {b,i} of rows){
   const lo=Math.max(0,pos-offset),hi=Math.min(b.text.length,pos+needle.length-offset)
   if(hi>lo)found.push({i,lo,hi,b})
   offset+=b.text.length
  }
  return found
 }
 function textHit(el,data){
  const item=atTarget()
  if(!el.isConnected||!item||el.dataset.noteTarget||S.mode!=='text')return
  const rows=Array.from(el.querySelectorAll('p[id]'))
  const blocks=data?.blocks||rows.map(x=>({text:x.textContent}))
  const matched=ranges(item,blocks)
  for(const {i,lo,hi} of matched){
   const row=rows[i]
   if(!row)continue
   // 保留脚注按钮和跨页接读控件，不把按钮生成的 PDF 提示字计入原文偏移。
   const walker=document.createTreeWalker(row,NodeFilter.SHOW_TEXT)
   const nodes=[]
   while(walker.nextNode())nodes.push(walker.currentNode)
   let offset=0
   for(const node of nodes){
    if(node.parentElement.closest('[data-a=notePage]'))continue
    const size=node.parentElement.closest('[data-a=foot]')?node.data.split(' · ')[0].length:node.length
    const start=Math.max(0,lo-offset),end=Math.min(size,hi-offset)
    if(end>start){
     const area=document.createRange()
     area.setStart(node,start)
     area.setEnd(node,end)
     const mark=document.createElement('mark')
     mark.className='textSearchHit'
     area.surroundContents(mark)
    }
    offset+=size
   }
  }
  const mark=el.querySelector('mark.textSearchHit')
  if(mark){
   if(item.continued)mark.closest('p').after(continuation(item))
   mark.scrollIntoView({block:'center'})
  }
  else msg('命中目录或编目信息，请对照原页。')
 }
 async function scanHit(item){
  const source=$('.source'),img=source.querySelector('img'),tools=source.querySelector('.zoom')
  const hint=document.createElement('button')
  hint.className='cite hitText'
  hint.textContent='看命中文字'
  hint.title=item.match
  hint.onclick=()=>go(item.v,item.p,'text',false,G[item.sid]?item.sid:'')
  tools.append(hint)
  if(item.continued)tools.append(continuation(item))
  try{
   const data=await get('/text?v='+item.v+'&p='+item.p)
   if(!source.isConnected||!atTarget())return
   const first=ranges(item,data.blocks)[0]
   if(!first){
    hint.textContent='目录命中 · '+item.match.slice(0,12)
    hint.disabled=true
    return
   }
   const [lo,hi]=first.b.vertical||[]
   if(!(lo>=0&&hi>lo&&hi<=1))return
   const band=document.createElement('div')
   band.className='scanSearchHit'
   band.setAttribute('aria-hidden','true')
   band.style.cssText='position:absolute;pointer-events:none;border-left:4px solid var(--jade);background:#c9931c22'
   source.append(band)
   let firstPaint=true
   const paint=()=>{
    if(!source.isConnected||!img.naturalWidth)return
    const top=img.offsetTop+img.offsetHeight*lo
    Object.assign(band.style,{top:top+'px',left:img.offsetLeft+'px',width:img.offsetWidth+'px',height:img.offsetHeight*(hi-lo)+'px'})
    if(firstPaint){
     source.scrollTop=top-Math.max(tools.offsetHeight+14,source.clientHeight*.23)
     firstPaint=false
    }
   }
   observer=new ResizeObserver(paint)
   observer.observe(img)
   paint()
   hint.title='色带为近似段落位置 · '+item.match
  }catch(error){
   if(source.isConnected)hint.title='段落位置未载入，可切换文字模式重试'
  }
 }
 function mount(){
  observer?.disconnect()
  if(!last||!$('.bar'))return
  if(last.origin.limit!==S.limit){last=null;return}
  if(!$('.bar .backToResults')){
   const button=document.createElement('button')
   button.className='backToResults cite'
   button.textContent='返回结果'
   button.title=last.q
   button.onclick=()=>open(last.origin.ask,last.q,last)
   $('.bar').prepend(button)
  }
  const item=atTarget()
  if(item&&S.mode==='scan'&&$('.source')&&!$('.hitText'))scanHit(item)
 }
 return {clear,mount,textHit,open,run}
})()
function clearSearchTools(){bookSearch.clear()}
function mountSearchTools(){bookSearch.mount()}
function showTextHit(el,data){bookSearch.textHit(el,data)}
