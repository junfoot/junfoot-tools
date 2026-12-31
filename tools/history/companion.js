'use strict'
// 伴读按原书页序编排。进度、资料的展开和原页滚动各自独立。
function crossingTo(v,n){
 if(S.mode!=='immerse'||v!==S.v||S.collapsed||!g||S.focus?.finished)return ''
 const order=B[v].order
 if(order[order.indexOf(S.p)+1]!==n)return ''
 return g.pages[1]===S.p?g.id:''
}
function bridgeOwner(v,p,a,state){
 const prev=G[state?.carry]
 if(!prev||prev===a||prev.volume!==v)return null
 const last=prev.pages[1],order=B[v].order
 if(last===p&&last===a?.pages[0])return prev
 return order[order.indexOf(last)+1]===p?prev:null
}
function chapterName(a){
 return B[a.volume].tocList.find(t=>t.k==='章'&&t.c===a.chapter)?.t||''
}
function studyTag(a){
 return '第'+a.chapter+'章 第'+a.section+'节'
}
// 独立短评引用本节已经读过的书页。原有节后材料和问答仍保留在深入阅读中。
const sectionRecaps={...recap2,...recap34,...recap56,...recap810}
function sectionClose(a){
 return sectionRecaps[a.id]?.[0]||a.end
}
function conciseText(s,n){
 const t=s.trim()
 if(t.length<=n)return t
 const ends=Array.from(t.matchAll(/[。？！](?:[”」』】])?/g),m=>m.index+m[0].length)
 return t.slice(0,ends.filter(i=>i<=n).pop()||ends[0]||t.length)
}
function readingLayer(kind,a,label,heading,body,action='',extra=''){
 const title=heading?'<h4>'+esc(heading)+'</h4>':''
 const condensed=kind==='after'?conciseText(body,34):kind==='chapter'?conciseText(body,38):kind==='before'?heading:''
 const preview=condensed?'<span class="shortStory">'+esc(condensed)+'</span>':''
 const content=preview+title+'<p>'+esc(body)+'</p>'
 const key=a?.id||''
 const more=action?'<button type="button" data-a="study" data-v="'+esc(action)+'" aria-label="'+esc(label+'，展开阅读')+'">展开<span aria-hidden="true"> ›</span></button>':''
 return '<section class="story" data-layer="'+kind+'" data-sid="'+key+'"><div class="storyLabel"><span>'+esc(label)+'</span>'+more+'</div>'+content+extra+'</section>'
}
function afterLayer(a,compact){
 return readingLayer('after',a,'节后回顾 · '+studyTag(a),'',conciseText(sectionClose(a),compact?76:135),'after')
}
function inPage(a,p){
 const [i,e,c]=readingMargins[a.id]?.[p]||[]
 const part=a.parts[i],event=a.events[e],card=a.cards[c]
 const sample=a.id==='v02c01s01'&&sampleNotes[p]
 let heading='',body='',label='',extra='',open=''
 // 索引随版本更新。资料有改动时也必须保守核对当页和印刷顺序。
 const order=B[a.volume].order
 const here=refs=>refs.includes(p)&&refs.every(n=>order.indexOf(n)>=0&&order.indexOf(n)<=order.indexOf(p))
 if(sample){
  label='随文 · 编辑批注';body=sample
 }else if(part&&here(part[3])){
  heading=part[0];body=part[2];label=evidenceLabel(part[1]);open='part:'+i
 }else if(event?.p===p){
  label='随文 · 事件';heading=event.date+' · '+event.type;body=event.text
 }
 if(card&&here(card.refs)&&!sample){
  if(!body){
   label='随文 · '+card.type;heading=card.name;body=card.text;open='card:'+c
  }else if(body.length+card.text.length<=142){
   extra='<div class="storyNote"><b>'+esc(card.name)+'</b>　'+esc(card.text)+'</div>'
  }
 }
 if(!body)return ''
 return readingLayer('page',a,label,heading,body,open,extra)
}
function automaticReading(v,p,a,state){
 const prev=bridgeOwner(v,p,a,state)
 const layers=[]
 if(prev)layers.push(afterLayer(prev,true))
 if(p===1){
  const start=volumeOpenings[v]
  layers.push(readingLayer('volume',null,'卷首导读 · '+vol(v),start.title,start.intro,'volume'))
 }
 if(a){
  if(state.finished)return afterLayer(a,false)
  const chapter=a.section===1&&p===(a.prefacePages?.[0]||a.pages[0])
  const before=a.pages[0]===p||prev&&prev.pages[1]===a.pages[0]
  const overview=a.id==='v02c01s01'?'恢复生产、建设工业、改变工厂归属，各要多久？把领导人的时间估计与正式决定放在一起读，留意两者的差别。':a.chapterPreview
  if(chapter)layers.push(readingLayer('chapter',a,'章首导读 · 第'+a.chapter+'章',
    a.prefacePages?.includes(p)?'':chapterName(a),conciseText(overview,before||prev?76:138),'chapter'))
  const lead=a.lead.length<34&&a.intro[1].length<72&&!a.lead.includes(a.intro[1])?a.lead+a.intro[1]:a.lead
  if(before)layers.push(readingLayer('before',a,'节前导读 · 第'+a.section+'节',a.title,lead,'before'))
  // 先读完引子，再进入本页。双重开篇和跨节交接时不额外堆叠一篇长解读。
  if(!chapter&&!before&&!prev)layers.push(inPage(a,p))
  // 共页在小屏不依靠滚动来倒计时。原页较短时仍能预先看到下半节的阅读问题。
  const next=a.pages[1]===p&&readingCuts[a.id]?starts(v,p):null
  if(next&&allowedPage(v,p)){
   layers.push('<div class="nextOnSheet"><small>本页下半 · 第'+next.section+'节</small><p>'+esc(next.title)+'</p></div>')
  }
 }
 return layers.join('')
}
function openStudy(el,action){
 const layer=el.closest('[data-layer]'),a=G[layer?.dataset.sid]
 if(action==='volume'){
  const x=volumeOpenings[S.v],b=B[S.v]
  modal('卷首导读 · '+vol(S.v),'<article class="studyText"><small>'+esc(b.author)+'　'+esc(b.years)+'</small><h3>'+esc(x.title)+'</h3>'+
    [x.intro,...x.body].map(t=>'<p>'+esc(t)+'</p>').join('')+cite(x.refs,S.v,null)+'</article>')
  return
 }
 if(!a||a.volume!==S.v)return
 const [kind,index]=action.split(':')
 if(kind==='part'&&g===a){
  const pick=document.querySelector('.pageTopics [data-question="'+Number(index)+'"]')
  if(pick){
   pick.click()
   const detail=$('.current > details:not(.pageChoices)')
   if(detail)detail.open=true
  }
  return
 }
 if(kind==='card'&&g===a){
  modal(esc(a.cards[index].name),card(a.cards[index],a).replace('<details ','<details open '))
  return
 }
 const title=studyTag(a),refs=pages=>cite(pages||[],a.volume,a)
 const para=t=>'<p>'+esc(t)+'</p>'
 let html=''
 if(kind==='chapter'){
  const list=Object.values(G).filter(x=>x.volume===a.volume&&x.chapter===a.chapter).sort((l,r)=>l.section-r.section)
  html='<h3>'+esc(chapterName(a))+'</h3>'+para(a.chapterPreview)+'<h4>本章的几个问题</h4>'+
   list.map(x=>btn('readSection','第'+x.section+'节　'+esc(x.title),x.id,'link')).join('')
 }else if(kind==='before'){
  html='<h3>'+esc(a.title)+'</h3>'+para(a.lead)+refs(a.leadRefs)+'<h4>'+esc(a.intro[0])+'</h4>'+para(a.intro[1])+refs(a.intro[2])+readingIntro(a)
 }else if(kind==='after'){
  const last=!Object.values(G).some(x=>x.volume===a.volume&&x.chapter===a.chapter&&x.section>a.section&&x.review===a.review)
  html='<h3>'+esc(a.title)+'</h3>'+para(sectionClose(a))+refs(sectionRecaps[a.id]?.[1])+'<h4>回望与衔接</h4>'+para(a.end)+refs(a.endRefs)+(last?para(a.review)+refs(a.reviewRefs):'')+
   '<h4>回看原书</h4>'+a.quiz.map(([type,q,answer,ps])=>fold(esc(q),'<small>'+esc(type)+'</small>'+para(answer)+refs(ps))).join('')
 }else return
 modal(({chapter:'章首导读 · 第'+a.chapter+'章',before:'节前导读 · '+title,after:'节后回顾 · '+title})[kind],'<article class="studyText">'+html+'</article>')
}

// 共页以后一节标题的纵坐标为界。只在向下读过该位置时切换，点段和查资料时保持原样。
// 整张图放得下、用户直接翻页、或当页有手动选择时，由下一张原页接住尚未读到的回顾。
function followBoundary(a,p,paper,source,pane,state,switchSection){
 source.onscroll=null
 const cut=readingCuts[a.id]
 const right=cut&&a.pages[1]===p?starts(a.volume,p):null
 if(a.pages[1]!==p&&!state.autoSide)return
 let previous=source.scrollTop
 source.onscroll=()=>{
  const y=source.scrollTop,dy=y-previous
  previous=y
  if(!dy||!pane.isConnected||S.focus!==state||state.explicit||state.tab||state.drawer||state.finished||
     state.hold||S.collapsed||sheet.open||pane.scrollTop>4||pane.querySelector('#readPanel0>details[open]'))return
  const height=paper.offsetHeight,view=source.clientHeight,range=source.scrollHeight-view
  if(!height||!paper.querySelector('img').naturalWidth||range<2)return
  if(dy<0){
   if(state.autoSide&&y<2&&state.carry)switchSection(state.carry,null,true)
   return
  }
  if(a.pages[1]!==p||y<2)return
  if(right){
   const boundary=paper.offsetTop+cut*height
   const trigger=Math.min(range-1,Math.max(45,boundary-view*.29))
   if(y>=trigger)switchSection(right.id,null,true)
  }else if(y>=range-2){
   state.finished=true
   const brief=pane.querySelector('.pageBrief')
   brief.querySelector('.autoReading').innerHTML=automaticReading(a.volume,p,a,state)
   brief.classList.add('accompanied')
   pane.scrollTop=state.top=0
   save()
  }
 }
}
// 只在图片编排表指定的页和段落确有该词时预览，小图与放大入口都只读本机资料。
function pageIllustration(pane,a,blocks,art){
 const note=pane.querySelector('.autoReading [data-layer=page]')
 if(!art||!note||note.querySelector('.storyPlate')||note.querySelector('.storyNote'))return
 const line=blocks[art.k]
 if(!line||line.sid&&line.sid!==a.id||!ReadingMatch.norm(line.text).includes(ReadingMatch.norm(art.term)))return
 const item=pictureLibrary.catalog[art.image]
 const saved=pictureLibrary.local?.find(x=>decodeURIComponent(x.url)===decodeURIComponent(item.url))
 if(!saved)return
 note.insertAdjacentHTML('beforeend','<figure class="storyPlate"><a data-a="localPhoto" href="'+esc(fullPhoto(saved))+'" aria-label="查看原图 '+esc(item.title)+'"><img loading="lazy" src="./media/'+esc(saved.preview)+'" alt="'+esc(item.title)+'"><span>'+esc(item.kind)+' · '+esc(item.year)+'<br>与「'+esc(art.term)+'」相关的资料图</span></a></figure>')
 note.querySelector('img').onerror=()=>note.querySelector('.storyPlate')?.remove()
}
