'use strict'
// 手记沿用旧键，进度单独保存。翻页、滚动和设置不会写回旧标签缓存的手记。
const readStore=(()=>{
 const fresh=()=>({v:2,p:1,mode:'immerse',size:18,order:true,limit:false,seen:{},spots:{}})
 const empty=()=>({notes:{},marks:{},anchors:{},noteAnchors:{},conflicts:{}})
 const object=o=>!!o&&typeof o==='object'&&!Array.isArray(o)
 const pageKey=k=>/^[\w.-]+:[1-9]\d*$/.test(k)
 const modes=new Set(['immerse','text','guide','scan','split'])
 const sameBook=k=>Object.values(B).find(b=>b.id===k.split(':')[0])
 const blocked=()=>disabled||damaged.size>0
 const damaged=new Map(), drafts=new Map()
 let name,progress,disabled=false,lastError='',editor,loadedProgress,lastProgress

 // 旧版本的手记仍可查看、导出。导入时检查所有键和值，不把备份内容直接交给渲染函数。
 function journal(raw){
  if(!object(raw)||(!object(raw.notes)&&!object(raw.marks)))throw Error('找不到有效的笔记或书签。')
  const out=empty()
  for(const [field,ok] of Object.entries({
   notes:x=>typeof x==='string',marks:x=>x===true,anchors:object,noteAnchors:object,
   conflicts:x=>Array.isArray(x)&&x.every(s=>typeof s==='string')
  })){
   if(raw[field]===undefined)continue
   if(!object(raw[field]))throw Error('手记格式不正确。')
   for(const [k,x] of Object.entries(raw[field])){
    if(!pageKey(k)||!ok(x))throw Error('手记中的页码或内容不正确。')
    out[field][k]=x
   }
  }
  return out
 }
 // 补读包与进度分开保存。浏览器可能只清理了 IndexedDB，旧页码要等同一版书重新导入后再打开。
 function absentVolume(id){
  const m=/^extra-(1[1-4])-[0-9a-f]{64}$/.exec(id)
  return m&&!B[m[1]]?+m[1]:0
 }
 function position(x,k,absentId=''){
  if(!object(x)||!Number.isInteger(x.v)||!Number.isInteger(x.p))return
  const b=B[x.v],n=b?.pagesInfo[x.p],version=b?.id||absentId
  if(!n&&(!absentId||absentVolume(absentId)!==x.v||x.p>5000))return
  if(x.p<1||k&&k!==version+':'+x.p||x.version&&x.version!==version)return
  const a={v:x.v,p:x.p,mode:modes.has(x.mode)?x.mode:'immerse',version}
  const g=typeof x.context==='string'&&G[x.context]
  if(n&&g&&g.volume===x.v&&(g.id===n[5]||g.pages[1]===x.p||g.prefacePages?.includes(x.p)))a.context=g.id
  for(const f of ['pos','img','x','y'])if(Number.isFinite(x[f])&&x[f]>=0)a[f]=x[f]
  for(const f of ['zoom','readZoom'])if(Number.isFinite(x[f])&&x[f]>=60&&x[f]<=240)a[f]=x[f]
  const z=x.focus
  if(object(z)&&[a.context+'@'+x.p,'book:'+x.v+'@'+x.p].includes(z.key)){
   const validPanels=Array.isArray(z.panels)&&z.panels.length===3&&z.panels.every(Number.isFinite)
   const t=a.focus={key:z.key,open:Array.isArray(z.open)?z.open.filter(Number.isInteger):[],top:0}
   if(validPanels){
    t.panels=z.panels.slice()
    t.tab=[0,1,2].includes(z.tab)?z.tab:0
   }
   for(const f of ['x','top','line','expanded','choice','targetLine'])if(Number.isFinite(z[f]))t[f]=z[f]
   if(z.ready)t.ready=true
   if(z.explicit)t.explicit=true
   if(z.drawer)t.drawer=true
   if(z.paperFirst)t.paperFirst=true
   if(typeof z.carry==='string'&&G[z.carry]?.volume===x.v)t.carry=z.carry
   if(z.autoSide&&t.carry)t.autoSide=true
   if(z.finished&&g?.pages?.[1]===x.p&&!readingCuts[g.id])t.finished=true
   if(z.hold)t.hold=true
  }
  return a
 }
 function restoreProgress(raw){
  const p=position(raw)
  const absent=Object.keys(raw.seen||{}).filter(absentVolume)
  const missing=[11,12,13,14].includes(raw.v)&&!B[raw.v]&&Number.isInteger(raw.p)&&raw.p>=1&&raw.p<=5000
  if(!p&&!missing)return
  const obj={...fresh(),...p,started:!!p&&!!raw.started}
  delete obj.version
  if(Number.isInteger(raw.size)&&raw.size>=14&&raw.size<=28)obj.size=raw.size
  for(const f of ['limit','order','paused','collapsed'])if(typeof raw[f]==='boolean')obj[f]=raw[f]
  if(raw.checkpoint)obj.checkpoint=position(raw.checkpoint)
  for(const b of Object.values(B)){
   const n=raw.seen?.[b.id],a=position(raw.spots?.[b.id])
   if(Number.isInteger(n)&&n>0&&n<=b.pages)obj.seen[b.id]=n
   if(a&&a.v===b.v)obj.spots[b.id]=a
  }
  for(const id of absent){
   const n=raw.seen[id]
   if(!Number.isInteger(n)||n<1||n>5000)continue
   obj.seen[id]=n
   const spot=position(raw.spots?.[id],id+':'+n,id)
   if(spot)obj.spots[id]=spot
  }
  return obj
 }
 function read(key,parse){
  let raw
  try{raw=localStorage.getItem(key)}catch{disabled=true;return}
  if(raw===null)return
  try{return parse(JSON.parse(raw),raw)}catch{damaged.set(key,raw)}
 }
 function load(key){
  name=key;progress=name+':progress'
  const old=read(name,(x,raw)=>({value:x,raw,key:name,data:journal(x)}))
  loadedProgress=read(progress,(x,raw)=>{
   if(!object(x))throw Error()
   return {value:x,raw,key:progress}
  })||old
  return {...fresh(),...(old?.data||empty())}
 }
 function ready(){
  if(loadedProgress){
   const {value,key,raw}=loadedProgress
   const pos=restoreProgress(value)
   if(pos)Object.assign(S,pos)
   else if(key===progress||value.v!==undefined||value.p!==undefined)damaged.set(key,raw)
   loadedProgress=null
  }
 }
 function cursor({marks,notes,anchors,noteAnchors,conflicts,...rest}){return rest}
 function notice(){
  if(disabled)return '当前浏览器不允许本地存储。可继续阅读，请允许站点保存数据后重新打开。'
  if(damaged.size)return '本地记录有损坏，原值已保留。现在可只读浏览，先下载原记录，再从阅读手记恢复。'
  return lastError||(Object.keys(S.seen).some(absentVolume)?'补读包尚未载入，已保留阅读位置和手记。请在「年代与空档」重新导入同一补读包。':'')
 }
 function banner(){
  const home=document.querySelector('.wrap')
  if(!home)return
  home.querySelector('#storeWarning')?.remove()
  if(notice())home.insertAdjacentHTML('afterbegin','<div class="panel" role="alert" id="storeWarning">'+
   esc(notice())+' '+btn('notes','查看阅读手记','','cite')+'</div>')
 }
 function warn(text){
  if(lastError!==text){lastError=text;banner();msg(notice())}
 }
 function save(s){
  if(blocked())return false
  try{
   const raw=localStorage.getItem(progress)
   if(raw&&raw!==lastProgress){
    const previous=read(progress,data=>{
     const state=restoreProgress(data)
     if(!state)throw Error()
     return state
    })
    if(!previous){banner();return false}
    for(const id of Object.keys(previous.seen)){
     if(id===B[s.v].id&&!s.checkpoint)continue
     s.seen[id]=previous.seen[id]
     if(previous.spots[id])s.spots[id]=previous.spots[id]
    }
   }
   if(s.started&&!s.checkpoint){
    const id=B[s.v].id
    s.seen[id]=s.p
    s.spots[id]=position({...s,zoom:s.mode==='immerse'?s.readZoom:s.zoom})
   }
   const current=JSON.stringify(cursor(s))
   localStorage.setItem(progress,current)
   lastProgress=current
   return true
  }catch{warn('本次进度没有保存，请检查浏览器存储空间并导出手记。');return false}
 }
 function latest(){return read(name,journal)||(blocked()?null:empty())}
 function showRecords(records){
  if(!records)return
  Object.assign(S,records)
  if(!B)return
  const k=cur()
  for(const el of document.querySelectorAll('[data-a=mark]')){
   el.textContent=S.marks[k]?'★ 已存':'☆ 书签'
   el.setAttribute('aria-pressed',String(!!S.marks[k]))
  }
  for(const p of document.querySelectorAll('.panel [data-a=note] + p'))p.textContent=S.notes[k]||'尚无笔记'
 }
 // 在同一来源的多个窗口间串行化手记读改写。旧浏览器用同一 IndexedDB 读写事务排队。
 function exclusive(fn){
  if(navigator.locks)return navigator.locks.request(name,fn)
  return new Promise((resolve,reject)=>{
   const req=indexedDB.open(name+'-lock',1)
   req.onupgradeneeded=()=>req.result.createObjectStore('lock')
   req.onerror=()=>reject(req.error)
   req.onsuccess=()=>{
    const db=req.result,tx=db.transaction('lock','readwrite')
    tx.onerror=()=>reject(tx.error)
    tx.objectStore('lock').get(1).onsuccess=()=>{
     try{resolve(fn())}catch(e){reject(e)}finally{db.close()}
    }
   }
  })
 }
 async function edit(change){
  return exclusive(()=>{
   const current=latest()
   if(!current||blocked())throw Error('只读状态')
   const result=change(current)
   localStorage.setItem(name,JSON.stringify({...cursor(S),...current}))
   showRecords(current)
   if(lastError){lastError='';banner()}
   return result
  })
 }
 addEventListener('storage',e=>{
  if((e.key!==name&&e.key!==null)||!name||!B)return
  showRecords(latest());banner()
  if(sheet.open&&sheet.querySelector('#journalList'))notes()
  if(sheet.open&&sheet.querySelector('#memo')&&editor&&editor.base!==(S.notes[editor.k]||'')){
   $('#draftStatus').textContent='另一窗口已修改这页。继续保存会保留两个版本。'
  }
 })
 async function mark(el){
  const k=cur(),wanted=!S.marks[k],anchor=readingAnchor()
  el.disabled=true
  try{
   await edit(j=>{
    if(wanted){
     if(j.notes[k]&&j.anchors[k]&&!j.noteAnchors[k])j.noteAnchors[k]=j.anchors[k]
     j.marks[k]=true;j.anchors[k]=anchor
    }else{
     delete j.marks[k]
     if(j.notes[k]&&j.noteAnchors[k])j.anchors[k]=j.noteAnchors[k]
     else if(!j.notes[k])delete j.anchors[k]
    }
   })
   msg(wanted?'书签已保存':'书签已取消')
  }catch{
   warn('书签未保存，请检查浏览器存储权限和可用空间。')
   if(sheet.open&&el.closest('dialog')){
    if(!$('#markStatus'))sheet.insertAdjacentHTML('beforeend','<p id="markStatus" role="alert"></p>')
    $('#markStatus').textContent=notice()
   }
  }
  finally{el.disabled=false}
 }
 const draftKey=k=>name+':draft:'+k
 function clearDraft(k){
  drafts.delete(k)
  try{sessionStorage.removeItem(draftKey(k))}catch{}
 }
 function note(){
  showRecords(latest())
  const k=cur(),base=S.notes[k]||''
  let draft=drafts.get(k)
  try{draft??=JSON.parse(sessionStorage.getItem(draftKey(k)))}catch{}
  if(typeof draft?.text!=='string'||typeof draft.base!=='string')draft=null
  editor={k,base:draft?.base??base,anchor:readingAnchor()}
  modal('本页笔记','<p>'+loc(S.v,S.p)+'</p><textarea aria-label="本页笔记" id="memo">'+esc(draft?.text??base)+'</textarea>'+
   '<p><small id="draftStatus" role="status">'+(notice()?esc(notice()):draft?'已恢复本标签中的草稿。':'点保存写入手记。关闭弹窗会在本标签保留草稿。')+'</small></p>'+
   '<div class="row">'+btn('saveNote','保存笔记','','primary')+btn('dropDraft','放弃草稿')+'</div>')
  const memo=$('#memo')
  memo.oninput=()=>{
   const d={base:editor.base,text:memo.value}
   drafts.set(k,d)
   try{sessionStorage.setItem(draftKey(k),JSON.stringify(d))}
   catch{$('#draftStatus').textContent='草稿只留在当前窗口，刷新前请保存或复制。'}
  }
  $('#sheet [data-a=dropDraft]').onclick=()=>{clearDraft(k);sheet.close()}
  memo.focus()
 }
 function copy(j,k,text){
  if(!text||text===j.notes[k])return
  const copies=j.conflicts[k]??=[]
  if(!copies.includes(text))copies.push(text)
 }
 async function saveNote(){
  const memo=$('#memo'),{k,base,anchor}=editor
  const value=memo.value.trim()?memo.value:'',button=$('#sheet [data-a=saveNote]')
  button.disabled=true;memo.readOnly=true
  try{
   const conflict=await edit(j=>{
    const current=j.notes[k]||''
    if(base!==current&&current!==value){
     copy(j,k,value)
     if(!j.anchors[k])j.anchors[k]=anchor
     return true
    }
    if(value){
     j.notes[k]=value;j.noteAnchors[k]=anchor
     if(!j.marks[k]||!j.anchors[k])j.anchors[k]=anchor
    }else{delete j.notes[k];delete j.noteAnchors[k];if(!j.marks[k])delete j.anchors[k]}
   })
   clearDraft(k)
   if(memo.isConnected)sheet.close()
   if(conflict){
    notes()
    $('#journalStatus').textContent=value?'另一窗口已修改这页。新内容保留在「其他版本」中。':'另一窗口已修改这页，未删除对方的内容。'
   }else msg(value?'笔记已保存':'笔记已清空')
  }catch{
   button.disabled=false;memo.readOnly=false
   if(memo.isConnected)$('#draftStatus').textContent='未能保存。请先复制文字，再检查存储权限和空间。'+notice()
   memo.focus()
  }
 }
 function download(text,file){
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([text],{type:'application/json'}))
  link.download=file;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000)
 }
 function backup(){
  showRecords(latest())
  const saved={...S,version:B[S.v].id}
  download(JSON.stringify(saved,null,2),'山河纪读-阅读手记.json')
 }
 function notes(){
  showRecords(latest())
  const keys=[...new Set([...Object.keys(S.marks),...Object.keys(S.notes),...Object.keys(S.conflicts)])]
  const list=keys.map(k=>{
   const b=sameBook(k),p=Number(k.split(':')[1]),a=position(S.anchors[k],k)
   const copies=S.conflicts[k]
   const absent=absentVolume(k.split(':')[0])
   const title=(S.marks[k]?'★ ':'')+(b?.pagesInfo[p]?loc(b.v,p):absent?'补读 · 待导入　PDF '+p:'旧版本 '+esc(k))
   const noteAt=position(S.noteAnchors[k],k)
   const split=S.marks[k]&&S.notes[k]&&noteAt&&a&&(a.context!==noteAt.context||a.focus?.line!==noteAt.focus?.line)
   const where=r=>r?.context&&G[r.context]&&tail(b.v,p)?' · 记录于第'+G[r.context].section+'节':''
   const content='<p style="white-space:pre-wrap">'+esc(S.notes[k])+'</p>'
   const text=title+where(a)+(split?'':content)
   const entry=!b?.pagesInfo[p]?'<p>'+text+'</p>':btn('openNote',text,k,'link')+
    (split?btn('openNote','笔记'+where(noteAt)+content,k,'link').replace('<button ','<button data-memo="true" '):'')
   return entry+(!copies?.length?'':fold('其他版本 · '+copies.length,copies.map(s=>
    '<p style="white-space:pre-wrap">'+esc(s)+'</p>').join('')+'<small>可复制需要的文字，到本页笔记中整理。</small>',true))
  }).join('')
  modal('阅读手记','<p class="muted">笔记和书签保存在当前浏览器。导出文件包含其他版本、阅读位置和设置，不含未保存的草稿。</p>'+
   '<p id="journalStatus" role="status">'+esc(notice())+'</p><div class="row">'+btn('export','导出 JSON','','primary')+
   btn('import','导入 JSON')+'<input type="file" accept=".json,application/json" id="importFile" hidden>'+
   (damaged.size?btn('rawBackup','下载受损记录')+btn('repairStore','保留原件并恢复保存'):'')+'</div>'+
   '<div id="journalList" class="items">'+(list||'<p>读到想留下的地方，点击书签或笔记。</p>')+'</div>')
  for(const el of sheet.querySelectorAll('[data-a=openNote]'))el.onclick=()=>{
   const k=el.dataset.v,a=position(el.dataset.memo?S.noteAnchors[k]:S.anchors[k],k),b=sameBook(k)
   if(a)openReadingAnchor(a)
   else go(b.v,Number(k.split(':')[1]),'immerse')
  }
  $('#sheet [data-a=import]').onclick=()=>$('#importFile').click()
  $('#importFile').onchange=async e=>{
   const file=e.target.files[0];if(!file)return
   try{
    const x=JSON.parse(await file.text())
    if(e.target.isConnected)confirmImport(journal(x),restoreProgress(x))
   }catch{
    if(e.target.isConnected)$('#journalStatus').textContent='无法读取这份手记，请选择从伴读导出的 JSON 文件。原记录没有改变。'
   }finally{e.target.value=''}
  }
  if(damaged.size){
   $('#sheet [data-a=rawBackup]').onclick=()=>download(JSON.stringify(Object.fromEntries(damaged),null,2),'山河纪读-受损原记录.json')
   $('#sheet [data-a=repairStore]').onclick=()=>confirmImport(empty(),null,true)
  }
 }
 function confirmImport(data,pos,repairOnly=false){
  modal(repairOnly?'恢复保存':'合并手记',
   (damaged.size?'<p>会先在浏览器另存受损原记录。请确认已下载原件。可识别的手记会保留。</p>':'')+
   (repairOnly?'':'<p>将合并 '+Object.keys(data.notes).length+' 条笔记、'+Object.keys(data.marks).length+
    ' 个书签。同页内容有差异时保留两个版本。</p>'+
    (pos?'<p><label><input type="checkbox" id="restorePosition"> 同时恢复备份中的阅读位置与设置</label></p>':
     '<p>未识别到可用的本书位置，只合并手记。</p>'))+
   '<p id="importStatus" role="status"></p><div class="row">'+btn('confirmImport',repairOnly?'确认恢复':'确认合并','','primary')+btn('cancelImport','取消')+'</div>')
  $('#sheet [data-a=cancelImport]').onclick=notes
  $('#sheet [data-a=confirmImport]').onclick=async e=>{
   const button=e.target,restore=$('#restorePosition')?.checked
   button.disabled=true
   try{
    await exclusive(()=>{
     if(disabled)throw Error()
     for(const [k,raw] of damaged){
      if(localStorage.getItem(k)!==raw)throw Error()
      localStorage.setItem(k+':damaged:'+Date.now(),raw)
     }
     // 旧版记录可能只有位置损坏。此时仍应合并它已能读取的笔记。
     const j=damaged.has(name)?read(name,journal)||empty():latest()
     if(!j)throw Error()
     for(const [k,text] of Object.entries(data.notes)){
      if(!j.notes[k]){
       j.notes[k]=text
       const a=position(data.noteAnchors[k]||data.anchors[k],k)
       if(a)j.noteAnchors[k]=a
      }
      else copy(j,k,text)
     }
     for(const k of Object.keys(data.marks)){
      if(j.marks[k])continue
      const a=position(data.anchors[k],k)
      if(j.notes[k]&&j.anchors[k]&&!j.noteAnchors[k])j.noteAnchors[k]=j.anchors[k]
      j.marks[k]=true
      if(a)j.anchors[k]=a
     }
     for(const [k,a] of Object.entries(data.anchors))if(!j.anchors[k])j.anchors[k]=position(a,k)
     for(const [k,ls] of Object.entries(data.conflicts))for(const text of ls)copy(j,k,text)
     const state=restore?pos:cursor(S)
     const writeProgress=restore||damaged.has(progress)
     const previous=localStorage.getItem(progress)
     if(writeProgress)localStorage.setItem(progress,JSON.stringify(state))
     try{localStorage.setItem(name,JSON.stringify({...state,...j}))}
     catch(e){
      if(writeProgress){
       if(previous===null)localStorage.removeItem(progress)
       else localStorage.setItem(progress,previous)
      }
      throw e
     }
     damaged.clear();lastError='';showRecords(j)
    })
    if(restore){S={...pos,notes:S.notes,marks:S.marks,anchors:S.anchors,noteAnchors:S.noteAnchors,conflicts:S.conflicts};home()}
    banner();notes()
    $('#journalStatus').textContent=repairOnly?'已恢复保存。':'手记合并完成。'+(restore?'可从书架接着读。':'')
   }catch{
    button.disabled=false
    $('#importStatus').textContent='暂时无法写入。请检查可用空间和存储权限，重新打开后再试。'
   }
  }
 }
 return {load,ready,banner,save,mark,note,saveNote,notes,export:backup}
})()
