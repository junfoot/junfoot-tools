'use strict'
// A local reader pack is data only. Never insert an imported string as markup, a URL or a file path.
window.extraBooks=(()=>{
  const editions=[
    [11,'建国史研究（一）','中华人民共和国建国史研究（一）','杨奎松','土改与社会变迁',9,530],
    [12,'建国史研究（二）','中华人民共和国建国史研究（二）','杨奎松','外交与冷战',9,337],
    [13,'毛泽东最后的革命','毛泽东最后的革命','麦克法夸尔、沈迈克','文化大革命',25,367],
    [14,'邓小平时代','邓小平时代','傅高义','改革年代',24,0]
  ]
  const routes={
    1:['1949—1952',11,2,6,'从土改到“三反”“五反”，沿着政策在城乡的推行过程往下读。'],
    7:['1969—1971',13,17,20,'从中共九大读到九一三事件及其余波。'],
    9:['1977—1978',14,5,7,'从1976年的政局变化读起，接着看邓小平复出和1978年底的转折。']
  }
  let books={},warning='',loaded
  const fail=()=>{throw Error('补读包格式或版本不符，请重新选择完整的 .shanhe 文件。')}
  const string=s=>typeof s==='string'&&s.length<=30000
  function unpack(model,raw,pdf,cover,hash){
    const [v,short,name,author,sub,count,total]=model
    const {pages,chapters,toc,intro,bands}=raw
    if(!string(intro)||!Array.isArray(chapters)||chapters.length!==count||
      !Array.isArray(pages)||!pages.length||pages.length>5000||(total&&total!==pages.length)||
      !Array.isArray(bands)||bands.length!==pages.length||
      !Array.isArray(toc)||!toc.length||toc.length>1000||toc[0].p!==1)fail()
    for(const chapter of chapters){
      const {question,title,guide,recap,terms}=chapter
      if(![question,title,guide,recap].every(string)||!Array.isArray(terms)||terms.length>50||
        !terms.every(pair=>Array.isArray(pair)&&pair.length===2&&pair.every(string)))fail()
    }
    const order=[],pagesInfo={},entries=[],heads=[]
    let prev=0,c=0,heading
    for(const row of toc){
      if(!Number.isInteger(row.p)||row.p<prev||row.p>pages.length||!string(row.t))fail()
      if(row.c!==undefined){
        c++
        if(row.c!==c||row.sub)fail()
      }
      if(!row.sub){
        if(heading)heading.end=row.p-1
        heading={p:row.p,t:row.t,c:row.c||0,end:pages.length,parts:[]}
        heads.push(heading)
      }else if(heading?.c){
        heading.parts.push({p:row.p,t:row.t})
      }else fail()
      prev=row.p
    }
    if(c!==count)fail()
    const status=v<=12?'本机 OCR 识别稿。脚注、数字与生僻字请对照扫描原页。':
      v===13?'从 PDF 文字层提取，断行、重字与脚注请核对原页。':'根据 EPUB 在本机重新分页。页码仅用于本阅读版定位。'
    for(const [i,blocks] of pages.entries()){
      const positions=bands[i]
      if(!Array.isArray(blocks)||!blocks.every(string)||!Array.isArray(positions)||positions.length!==blocks.length||
        !positions.every(x=>x===null||Array.isArray(x)&&x.length===2&&x.every(Number.isFinite)&&
          x[0]>=0&&x[1]<=1&&x[0]<x[1]))fail()
      const p=i+1,h=heads.findLast(x=>x.p<=p)
      const section=h.parts.findLast(x=>x.p<=p)
      order.push(p)
      entries[p]={h,section,blocks,positions}
      pagesInfo[p]=[null,h.c,0,section?.t||h.t,v===14?'EPUB 排印页':'PDF 原页',
        'extra'+v+'p'+h.p,h.c?'正文':'书前与附页']
    }
    return {v,id:'extra-'+v+'-'+hash,extra:true,short,name,author,sub,intro,chapters,pagesInfo,order,
      pages:pages.length,heads,entries,status,pdf,cover}
  }
  async function decode(file,verify){
    if(file.size>500*1024*1024||await file.slice(0,8).text()!=='SHANHE1\n')fail()
    let pos=8
    async function field(max,type){
      const header=await file.slice(pos,pos+36).arrayBuffer()
      if(header.byteLength!==36)fail()
      const length=new DataView(header).getUint32(0,true)
      const digest=new Uint8Array(header,4)
      pos+=36
      if(!length||length>max*1024*1024||pos+length>file.size)fail()
      const part=file.slice(pos,pos+length,type)
      pos+=length
      if(verify||type!=='application/pdf'){
        const sum=new Uint8Array(await crypto.subtle.digest('SHA-256',await part.arrayBuffer()))
        if(sum.some((x,i)=>x!==digest[i]))fail()
      }
      return [part,Array.from(digest,x=>x.toString(16).padStart(2,'0')).join('')]
    }
    const next={}
    for(const model of editions){
      const [metadata]=await field(24,'application/json')
      const [cover]=await field(1,'image/jpeg')
      const [pdf,hash]=await field(240,'application/pdf')
      if(await pdf.slice(0,5).text()!=='%PDF-')fail()
      next[model[0]]=unpack(model,JSON.parse(await metadata.text()),pdf,cover,hash)
    }
    if(pos!==file.size)fail()
    return next
  }
  function database(chunks){
    return new Promise((resolve,reject)=>{
      const open=indexedDB.open('shanhe-supplement',1)
      open.onupgradeneeded=()=>open.result.createObjectStore('library')
      open.onerror=()=>reject(open.error)
      open.onblocked=()=>reject(Error('请关闭其他阅读窗口后重试'))
      open.onsuccess=()=>{
        const db=open.result
        let transaction
        try{
          transaction=db.transaction('library',chunks?'readwrite':'readonly')
          const storage=transaction.objectStore('library')
          let result
          transaction.oncomplete=()=>resolve(Array.isArray(result)?new Blob(result):result)
          transaction.onabort=()=>reject(transaction.error)
          transaction.onerror=e=>reject(e.target.error)
          if(chunks){
            storage.clear()
            storage.put(chunks.length,'pack')
            chunks.forEach((bytes,i)=>storage.put(bytes,i))
          }else{
            const request=storage.get('pack')
            request.onsuccess=()=>{
              const value=request.result
              if(!Number.isInteger(value)){result=value;return}
              if(value<1||value>125){transaction.abort();return}
              result=[]
              for(let i=0;i<value;i++){
                const piece=storage.get(i)
                piece.onsuccess=()=>{
                  if(!(piece.result instanceof ArrayBuffer)){transaction.abort();return}
                  result[i]=new Blob([piece.result])
                }
              }
            }
          }
        }catch(error){transaction?.abort();reject(error)}
        finally{db.close()}
      }
    })
  }
  async function load(){
    try{
      if(location.host==='127.0.0.1:18089'){
        const response=await fetch('./local.shanhe',{redirect:'error',mode:'same-origin'})
        if(!response.ok)throw Error('补读包未找到')
        books=await decode(await response.blob(),true)
      }else{
        const file=await database()
        if(file)books=await decode(file,false)
      }
    }catch{
      warning='无法打开补读包，请检查本机文件或重新导入。'
      if(location.host==='127.0.0.1:18089'){
        try{
          const saved=await database()
          if(saved)books=await decode(saved,false)
        }catch{}
      }
    }
    for(const b of Object.values(books))b.image=URL.createObjectURL(b.cover)
    return books
  }
  async function install(file,button){
    if(!file)return
    button.disabled=true
    button.textContent='正在校验…'
    try{
      const next=await decode(file,true)
      if(Object.values(next).some(b=>books[b.v]&&books[b.v].id!==b.id)){
        throw Error('补读包中的书籍版本已更换。为保留原有页码和手记，本次未覆盖。')
      }
      button.textContent='正在保存…'
      // Some WebKit stores cannot persist Blob objects. Commit byte chunks
      // and their count together, so an interrupted import keeps the old pack.
      const chunks=[],size=4*1024*1024
      for(let start=0;start<file.size;start+=size){
        chunks.push(await file.slice(start,start+size).arrayBuffer())
      }
      await database(chunks)
      location.reload()
    }catch(error){
      button.disabled=false
      button.textContent='重新选择补读包'
      const reason=error.name==='Error'?error.message:'请检查文件是否完整，并确认浏览器允许本地存储且空间充足。'
      msg(reason)
    }
  }
  function shelf(){
    const timeline=$('.timeline')
    const items=Object.values(books)
    const title=timeline.previousElementSibling.querySelector('small')
    if(items.length){
      title.textContent='虚线处为缺卷，可从补读章节读起'
      for(const [i,[years]] of Object.entries(routes)){
        timeline.children[i-1].outerHTML=btn('extraRoute','补读 · 缺'+vol(+i)+'<br>'+years,i,'route')
      }
      timeline.insertAdjacentHTML('afterend','<div class="sectionTitle"><h2>补充阅读</h2><small>本机藏书　4 册 · 67 章</small></div>'+
        '<div class="extraShelf">'+items.map(b=>btn('volume',cover(b)+'<span><b>'+esc(b.name)+'</b><small>'+esc(b.author)+
          '</small><small>'+(S.seen[b.id]?'读至 PDF '+S.seen[b.id]:b.sub+' · '+b.pages+' 页')+'</small></span>',b.v,'extraBook')).join('')+'</div>')
    }else{
      title.insertAdjacentHTML('beforeend','　'+btn('extraImport','导入补读包','','cite'))
      if(warning)timeline.insertAdjacentHTML('afterend','<p role="status">'+esc(warning)+'</p>')
    }
  }
  function cover(b){
    // The third PDF opens on a review, without a printed cover.
    return b.v===13?'<span class="extraCover" aria-hidden="true">毛泽东<br>最后的<br>革命</span>':
      '<img alt="" class="cover" src="'+b.image+'">'
  }
  function route(i){
    const [years,v,first,last,lead]=routes[i],b=books[v]
    const chapters=b.heads.filter(x=>x.c>=first&&x.c<=last)
    modal(years+'　补读','<h3>《'+esc(b.name)+'》</h3><small>'+esc(b.author)+' · 第 '+first+'—'+last+' 章</small>'+
      '<p>'+lead+'</p>'+ref(v,chapters[0].p,'从第 '+first+' 章读起 →','primary','immerse')+
      '<div class="toc">'+chapters.map(h=>ref(v,h.p,'<small>PDF '+h.p+'</small>'+esc(h.t),'link','immerse')).join('')+
      '</div><p>'+btn('volume','查看全书目录',v)+'</p>')
  }
  function toc(b,reading){
    const current=reading&&b.entries[S.p]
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

  function text(v,p){
    const b=books[v],row=b.entries[p]
    const status=row.blocks.length?b.status:'本页没有可用文字，请查看原页。'
    return {status,blocks:row.blocks.map((text,i)=>({id:'extra'+v+'p'+p+'b'+i,type:'正文',text,vertical:row.positions[i]}))}
  }
  function addIndex(index){
    for(const b of Object.values(books)){
      for(const p of b.order){
        const {h,section,blocks}=b.entries[p]
        const title=h.p===p?h.t:section?.p===p?section.t:''
        index.source.push([b.v,p,title,blocks.join('')])
      }
    }
  }
  function cards(chapter,page){
    const words=page.blocks.join('').replace(/\s+/g,'')
    return (chapter?.terms||[]).map(([term,note])=>({
      term,note,here:words.includes(term),
      html:fold(esc(term),'<p>'+esc(note)+'</p>'+btn('lookup','在本书中查找',term,'cite'))
    }))
  }
  function guide(b,p){
    const page=b.entries[p],{h}=page,ch=b.chapters[h.c-1]
    const lead='<div class="label">'+esc(b.name)+' · PDF '+h.p+'—'+h.end+'</div><h2>'+esc(h.t)+'</h2>'
    if(!ch)return lead+'<p>'+esc(b.intro)+'</p>'+btn('volume','全书目录',b.v)
    return lead+'<p class="lead">'+esc(ch.question)+'</p><p>'+esc(ch.guide)+'</p>'+
      ref(b.v,h.p,'读章首 · PDF '+h.p,'primary','immerse')+
      '<h3>本章词条</h3>'+cards(ch,page).map(x=>x.html).join('')+
      fold('本章回顾','<p>'+esc(ch.recap)+'</p>')+'<small>'+b.status+'</small>'
  }
  function side(b,p){
    const page=b.entries[p],ch=b.chapters[page.h.c-1]
    const list=cards(ch,page)
    return '<h3>随页资料</h3><small>'+esc(loc(b.v,p))+'</small><p>'+esc(b.pagesInfo[p][3])+'</p>'+
      list.filter(x=>x.here).map(x=>x.html).join('')+
      (list.some(x=>!x.here)?fold('本章其他词条',list.filter(x=>!x.here).map(x=>x.html).join('')):'')+
      '<div class="row">'+btn('volume','全书概览',b.v)+btn('search','检索原文')+'</div>'+
      '<div class="panel">'+btn('note','本页笔记　＋')+'<p>'+esc(S.notes[cur()]||'尚无笔记')+'</p></div>'+btn('notes','全部书签与笔记 →')
  }
  function brief(b,p){
    const page=b.entries[p],{h,section,blocks}=page,ch=b.chapters[h.c-1]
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
      fold('本页文字 · '+blocks.length+' 段','<small>'+text(b.v,p).status+'</small>'+
        blocks.map(t=>'<p>'+esc(t)+'</p>').join(''))+details+
      '<div class="row">'+btn('note','本页笔记')+btn('search','检索原文')+'</div>'
  }
  function bind(panel,st){
    const b=book,page=b.entries[S.p],paper=$('.folio'),selected=panel.querySelector('#selectedBlock')
    if(!page.positions.some(Boolean))return
    $('.zoom small').textContent=info[4]+' · 点击段落看文字'
    function show(i){
      const row=page.blocks[i]
      selected.hidden=!row
      for(const target of paper.querySelectorAll('[data-line]')){
        const active=+target.dataset.line===i
        target.classList.toggle('lit',active)
        target.setAttribute('aria-pressed',String(active))
      }
      st.line=i
      if(!row)return
      const words=cards(b.chapters[page.h.c-1],{blocks:[row]}).filter(x=>x.here)
      selected.innerHTML='<div class="storyLabel">第 '+(i+1)+' 段<button type="button">收起段落</button></div>'+
        '<p>'+esc(row)+'</p><small>'+b.status+'</small>'+words.map(x=>x.html).join('')
      selected.querySelector('button').onclick=()=>{show();save()}
    }
    page.positions.forEach((band,i)=>{
      if(!band)return
      const x=document.createElement('button')
      x.dataset.line=i
      x.style.top=100*band[0]+'%'
      x.style.height=100*(band[1]-band[0])+'%'
      x.setAttribute('aria-label','查看第 '+(i+1)+' 段　'+page.blocks[i].slice(0,56))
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
    show(page.positions[st.line]?st.line:undefined)
  }
  document.addEventListener('click',event=>{
    const el=event.target.closest('[data-a]')
    if(el?.dataset.a==='extraRoute')route(+el.dataset.v)
    if(el?.dataset.a==='extraImport'){
      modal('导入补读包','<p>选择本机的「山河纪读补读.shanhe」，即可从三个缺卷的年代进入补读章节，或按书阅读。</p>'+
        '<p>含杨奎松《中华人民共和国建国史研究》两册、《毛泽东最后的革命》和《邓小平时代》。</p>'+
        '<p><small>仅保存在当前浏览器的本站空间，不上传。换设备或清除网站数据后需重新导入，请保留原文件并单独导出手记。</small></p>'+
        '<input type="file" accept=".shanhe" id="extraFile" hidden><button type="button" class="primary" id="choosePack">选择补读包</button>')
      const file=$('#extraFile'),button=$('#choosePack')
      button.onclick=()=>file.click()
      file.onchange=()=>{install(file.files[0],button);file.value=''}
    }
  })
  return {load:()=>loaded??=load(),pdf:v=>books[v]?.pdf,addIndex,text,shelf,volume,toc,brief,guide,side,bind}
})()
