'use strict'
// Supplemental titles share the catalogue, text, search and PDF transport with the seven volumes.
window.extraBooks=(()=>{
  const routes={
    1:['1949—1952',11,2,6,'从土改到“三反”“五反”，沿着政策在城乡的推行过程往下读。'],
    7:['1969—1971',13,17,20,'从中共九大读到九一三事件及其余波。'],
    9:['1977—1978',14,5,7,'从1976年的政局变化读起，接着看邓小平复出和1978年底的转折。']
  }
  function entry(b,p){
    const h=b.heads.findLast(x=>x.p<=p)
    const section=h.parts.findLast(x=>x.p<=p)
    const [hits,count]=b.pagesInfo[p].slice(7)
    return {h,section,hits,count}
  }
  function shelf(){
    const timeline=$('.timeline')
    const items=Object.values(B).filter(b=>b.extra)
    if(!items.length)return
    timeline.previousElementSibling.querySelector('small').textContent='虚线处为缺卷，可从补读章节读起'
    for(const [i,[years]] of Object.entries(routes)){
      timeline.children[i-1].outerHTML=btn('extraRoute','补读 · 缺'+vol(+i)+'<br>'+years,i,'route')
    }
    timeline.insertAdjacentHTML('afterend','<div class="sectionTitle"><h2>补充阅读</h2><small>4 册 · 67 章 · 2,341 页</small></div>'+
      '<div class="extraShelf">'+items.map(b=>btn('volume',cover(b)+'<span><b>'+esc(b.name)+'</b><small>'+esc(b.author)+
        '</small><small>'+(S.seen[b.id]?'读至 PDF '+S.seen[b.id]:b.sub+' · '+b.pages+' 页')+'</small></span>',b.v,'extraBook')).join('')+'</div>')
  }
  function cover(b){
    // The third PDF opens on a review, without a printed cover.
    return b.v===13?'<span class="extraCover" aria-hidden="true">毛泽东<br>最后的<br>革命</span>':
      '<img alt="" class="cover" src="'+scan(b.v,1,240)+'">'
  }
  function route(i){
    const [years,v,first,last,lead]=routes[i],b=B[v]
    const chapters=b.heads.filter(x=>x.c>=first&&x.c<=last)
    modal(years+'　补读','<h3>《'+esc(b.name)+'》</h3><small>'+esc(b.author)+' · 第 '+first+'—'+last+' 章</small>'+
      '<p>'+lead+'</p>'+ref(v,chapters[0].p,'从第 '+first+' 章读起 →','primary','immerse')+
      '<div class="toc">'+chapters.map(h=>ref(v,h.p,'<small>PDF '+h.p+'</small>'+esc(h.t),'link','immerse')).join('')+
      '</div><p>'+btn('volume','查看全书目录',v)+'</p>')
  }
  function toc(b,reading){
    const current=reading&&entry(b,S.p)
    const link=(x,cls='')=>ref(b.v,x.p,'<small>'+x.p+'</small>'+esc(x.t),
      cls+(current&&(current.section||current.h)===x?' here':''),reading?S.mode:'immerse')
    return '<div class="toc"><small>补充阅读　·　PDF 页序</small><h3>'+esc(b.name)+'</h3>'+
      b.heads.filter(x=>!reading||allowedPage(b.v,x.p)).map(h=>h.parts.length?
        fold(esc(h.t),link(h)+h.parts.map(s=>link(s,'minor')).join(''),current?.h===h):link(h)).join('')+'</div>'
  }
  function volume(b){
    const seen=S.seen[b.id],first=b.heads.find(x=>x.c===1)
    modal(esc(b.name),'<div class="flex extraIntro">'+cover(b)+'<div><b>'+esc(b.author)+'</b><p>'+b.chapters.length+
      ' 章 · '+b.pages+' 页</p><small>'+b.status+'</small><div class="row">'+
      btn('volumeRead',seen?'继续阅读':'从首页读起',b.v,'primary')+
      (seen?btn('fromCover','从首页读起',b.v):ref(b.v,first.p,'直接读第一章','secondary','immerse'))+
      '</div></div></div><p>'+esc(b.intro)+'</p>'+toc(b,false))
  }

  function cards(chapter,page){
    return (chapter?.terms||[]).map(([term,note],i)=>({
      term,note,here:page.hits.includes(i),
      html:fold(esc(term),'<p>'+esc(note)+'</p>'+btn('lookup','在本书中查找',term,'cite'))
    }))
  }
  function guide(b,p){
    const page=entry(b,p),{h}=page,ch=b.chapters[h.c-1]
    const lead='<div class="label">'+esc(b.name)+' · PDF '+h.p+'—'+h.end+'</div><h2>'+esc(h.t)+'</h2>'
    if(!ch)return lead+'<p>'+esc(b.intro)+'</p>'+btn('volume','全书目录',b.v)
    return lead+'<p class="lead">'+esc(ch.question)+'</p><p>'+esc(ch.guide)+'</p>'+
      ref(b.v,h.p,'读章首 · PDF '+h.p,'primary','immerse')+
      '<h3>本章词条</h3>'+cards(ch,page).map(x=>x.html).join('')+
      fold('本章回顾','<p>'+esc(ch.recap)+'</p>')+'<small>'+b.status+'</small>'
  }
  function side(b,p){
    const page=entry(b,p),ch=b.chapters[page.h.c-1]
    const list=cards(ch,page)
    return '<h3>随页资料</h3><small>'+esc(loc(b.v,p))+'</small><p>'+esc(b.pagesInfo[p][3])+'</p>'+
      list.filter(x=>x.here).map(x=>x.html).join('')+
      (list.some(x=>!x.here)?fold('本章其他词条',list.filter(x=>!x.here).map(x=>x.html).join('')):'')+
      '<div class="row">'+btn('volume','全书概览',b.v)+btn('search','检索原文')+'</div>'+
      '<div class="panel">'+btn('note','本页笔记　＋')+'<p>'+esc(S.notes[cur()]||'尚无笔记')+'</p></div>'+btn('notes','全部书签与笔记 →')
  }
  function brief(b,p){
    const page=entry(b,p),{h,section}=page,ch=b.chapters[h.c-1]
    const count=p-h.p+1,total=h.end-h.p+1
    const list=cards(ch,page)
    const hit=list.find(x=>x.here)
    const label=!ch?'全书导览':p===h.p?'本章导读':p===h.end?'本章回顾':hit?'本页词条 · '+hit.term:'带着问题读'
    const body=!ch?b.intro:p===h.p?ch.guide:p===h.end?ch.recap:hit?hit.note:ch.question
    const note='<section class="story"><div class="storyLabel">'+esc(label)+'</div><p>'+esc(body)+'</p></section>'
    const details=ch?fold('本章导读','<b>'+esc(ch.question)+'</b><p>'+esc(ch.guide)+'</p>')+
      [...list].sort((a,b)=>b.here-a.here).map(x=>x.html).join('')+
      fold('本章回顾','<p>'+esc(ch.recap)+'</p>',p===h.end):''
    return '<div class="pageBrief accompanied"><div class="pageLabel">'+esc(b.short)+(h.c?' · 第 '+h.c+' 章':'')+
      ' · PDF '+p+'</div><h3>'+esc(section?.t||h.t)+'</h3><div class="folioProgress"><span style="width:'+
      100*count/total+'%"></span></div><small class="progressText">'+count+' / '+total+' 页</small>'+
      '<div class="autoReading">'+note+'</div>'+btn('drawer','展开伴读','','drawerOpen')+'</div>'+
      '<section id="selectedBlock" class="story" hidden></section>'+
      fold('本页文字 · '+page.count+' 段','<div class="extraText">正在读取本页文字…</div>')+details+
      '<div class="row">'+btn('note','本页笔记')+btn('search','检索原文')+'</div>'
  }
  async function bind(panel,st,b=book,p=S.p){
    const paper=$('.folio'),selected=panel.querySelector('#selectedBlock')
    const content=panel.querySelector('.extraText'),page=entry(b,p)
    let data
    try{
      data=await get('/text?v='+b.v+'&p='+p)
    }catch{
      if(!panel.isConnected)return
      content.textContent=''
      readingFailure(content,'本页文字',()=>bind(panel,st,b,p))
      return
    }
    if(!panel.isConnected||!paper.isConnected)return
    content.innerHTML='<small>'+esc(data.status)+'</small>'+data.blocks.map(row=>'<p>'+esc(row.text)+'</p>').join('')
    if(!data.blocks.some(row=>row.vertical))return
    $('.zoom small').textContent=info[4]+' · 点击段落看文字'
    function show(i){
      const row=data.blocks[i]?.text
      selected.hidden=!row
      for(const target of paper.querySelectorAll('[data-line]')){
        const active=+target.dataset.line===i
        target.classList.toggle('lit',active)
        target.setAttribute('aria-pressed',String(active))
      }
      st.line=i
      if(!row)return
      const words=cards(b.chapters[page.h.c-1],page).filter(x=>row.replace(/\s+/g,'').includes(x.term))
      selected.innerHTML='<div class="storyLabel">第 '+(i+1)+' 段<button type="button">收起段落</button></div>'+
        '<p>'+esc(row)+'</p><small>'+b.status+'</small>'+words.map(x=>x.html).join('')
      selected.querySelector('button').onclick=()=>{show();save()}
    }
    data.blocks.forEach(({vertical:band,text},i)=>{
      if(!band)return
      const x=document.createElement('button')
      x.dataset.line=i
      x.style.top=100*band[0]+'%'
      x.style.height=100*(band[1]-band[0])+'%'
      x.setAttribute('aria-label','查看第 '+(i+1)+' 段　'+text.slice(0,56))
      x.setAttribute('aria-controls','selectedBlock')
      paper.append(x)
      x.onclick=()=>{
        if(S.collapsed)$('.foldReader').click()
        show(i)
        if(panel.querySelector('.drawerOpen').offsetWidth)panel.querySelector('.drawerOpen').click()
        panel.scrollTop+=selected.getBoundingClientRect().top-panel.getBoundingClientRect().top-58
        save()
      }
    })
    show(data.blocks[st.line]?.vertical?st.line:undefined)
    if(st.top&&!panel.scrollTop)panel.scrollTop=st.top
  }
  document.addEventListener('click',event=>{
    const el=event.target.closest('[data-a]')
    if(el?.dataset.a==='extraRoute')route(+el.dataset.v)
  })
  return {shelf,volume,toc,brief,guide,side,bind}
})()
