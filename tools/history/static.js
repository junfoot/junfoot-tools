'use strict'
// Same-origin static data for the existing reader. The only optional second origin is
// an <img> requested on an explicit full-size photo click in the Oray distribution.
const staticReader = (() => {
  const root = new URL('./', document.baseURI)
  const resolve = path => new URL(path, root).href
  const files = new Map()
  const scans = new Map()
  let current, search, paused=false
  async function bytes(name, signal) {
    const response=await fetch(resolve(name),{signal,redirect:'error'})
    if(!response.ok) throw Error('读取失败 '+name+' ('+response.status+')')
    return new Uint8Array(await response.arrayBuffer())
  }
  async function data(name) {
    if(!files.has(name)){
      const job=(async()=>{
        const raw=await bytes(name,AbortSignal.timeout(90000))
        // Some hosts already decompressed the transport body.
        const body=raw[0]===31 && raw[1]===139 ?
          new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip')) : raw
        return new Response(body).json()
      })()
      files.set(name, job)
      job.catch(()=>files.delete(name))
    }
    return files.get(name)
  }
  async function get(request){
    const {pathname,searchParams}=new URL(request,root)
    if(pathname==='/library'){
      const [library,local]=await Promise.all([data('library.json.gz'),extraBooks.load()])
      Object.assign(library.books,local)
      return library
    }
    if(pathname==='/gallery')return data('gallery.json')
    if(pathname==='/text'){
      const volume=Number(searchParams.get('v'))
      if(extraBooks.pdf(volume))return extraBooks.text(volume,Number(searchParams.get('p')))
      const name='text/'+volume+'.json.gz'
      const page=(await data(name))[searchParams.get('p')]
      if(!page) throw Error('未找到这一页')
      for(const old of files.keys()) if(old.startsWith('text/')&&old!==name) files.delete(old)
      return page
    }
    if(pathname==='/search'){
      if(!search) {
        const lib=await data('library.json.gz')
        const index=await data('search.json.gz')
        if(!search){
          extraBooks.addIndex(index)
          search=window.createShanheSearch(lib,index)
        }
        files.delete('search.json.gz')
      }
      return search(searchParams)
    }
    throw Error('未知书库请求')
  }

  function closeVolume(){
    const old=current
    current=null
    old?.controller.abort()
    old?.task?.destroy().catch(()=>{})
  }
  async function volume(v){
    if(current?.v===v)return current.promise
    closeVolume()
    const state=current={v,controller:new AbortController()}
    const {signal}=state.controller
    state.promise=(async()=>{
      const [pdf,index]=await Promise.all([import('./pdfjs/pdf.js'),data('volumes.json')])
      pdf.GlobalWorkerOptions.workerSrc=resolve('pdfjs/worker.js')
      const local=extraBooks.pdf(v)
      const {length,parts}=local?{length:local.size}:index.books[v], size=index.chunkSize
      async function part(i){
        if(local)return new Uint8Array(await local.slice(i*size,(i+1)*size).arrayBuffer())
        const raw=await bytes('books/'+v+'/'+i+'.bin',AbortSignal.any([signal,AbortSignal.timeout(60000)]))
        if(raw.length!==Math.min(length-i*size,size)) throw Error('原书分块长度错误')
        const digest=await crypto.subtle.digest('SHA-256',raw)
        const hex=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')
        if(hex!==parts[i])throw Error('原书分块版本不一致')
        return raw
      }
      // The host need not implement HTTP byte-range responses. A seek can span chunks.
      const transport=new pdf.PDFDataRangeTransport(length,await part(0),true)
      transport.requestDataRange=async(begin,end)=>{
        try {
          const buffer=new Uint8Array(end-begin)
          for(let cursor=begin;cursor<end;){
            const i=Math.floor(cursor/size), offset=cursor%size
            const piece=(await part(i)).subarray(offset,offset+end-cursor)
            buffer.set(piece,cursor-begin)
            cursor+=piece.length
          }
          if(!signal.aborted)transport.onDataRange(begin,buffer)
        }catch(error){
          if(!signal.aborted)state.controller.abort(error)
        }
      }
      signal.throwIfAborted()
      state.task=pdf.getDocument({
        range:transport,rangeChunkSize:size,disableAutoFetch:true,disableStream:true,
        cMapUrl:resolve('pdfjs/cmaps/'),cMapPacked:true,standardFontDataUrl:resolve('pdfjs/standard_fonts/'),
        iccUrl:resolve('pdfjs/iccs/'),wasmUrl:resolve('pdfjs/wasm/'),isEvalSupported:false,
        useWorkerFetch:true,stopAtErrors:true
      })
      return state.task.promise
    })()
    return state.promise
  }
  async function render(v,p,w){
    const documentReady=volume(v)
    const state=current
    const {signal}=state.controller
    const canvas=document.createElement('canvas')
    const renderPage=async()=>{
      const doc=await documentReady
      const page=await doc.getPage(p)
      signal.throwIfAborted()
      const viewport=page.getViewport({scale:w/page.getViewport({scale:1}).width})
      canvas.width=Math.ceil(viewport.width)
      canvas.height=Math.ceil(viewport.height)
      await page.render({canvas,viewport}).promise
      page.cleanup()
      return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('原页渲染失败')),'image/png'))
    }
    let stop
    try{
      const closed=new Promise((_,reject)=>{
        stop=()=>reject(signal.reason)
        signal.addEventListener('abort',stop,{once:true})
      })
      return await Promise.race([renderPage(),closed])
    }catch(error){
      if(current===state) closeVolume()
      throw error
    }finally{
      signal.removeEventListener('abort',stop)
      canvas.width=canvas.height=0
    }
  }
  function scan(v,p,w){
    const id=[v,p,w].join(':')
    if(!scans.has(id)){
      const request=render(+v,+p,+w)
      scans.set(id,request)
      request.catch(()=>{if(scans.get(id)===request)scans.delete(id)})
      if(scans.size>4)scans.delete(scans.keys().next().value)
    }
    return scans.get(id)
  }
  async function mount(img){
    const target=img.closest('.source')
    const status=document.createElement('div')
    status.className='scanStatus'
    status.setAttribute('role','status')
    status.textContent='正在读取原页…'
    target.append(status)
    try{
      const blob=await scan(...img.dataset.scan.split(':'))
      if(!img.isConnected)return
      const url=URL.createObjectURL(blob)
      const release=()=>URL.revokeObjectURL(url)
      img.addEventListener('load',release,{once:true})
      img.addEventListener('error',release,{once:true})
      img.src=url
    }catch(error){
      if(img.isConnected) {
        console.warn('原页载入失败',error)
        img.dispatchEvent(new Event('error'))
      }
    }finally{status.remove()}
  }
  function preload(v,p){ if(!paused)scan(v,p,1750).catch(()=>{}) }
  function pause(){
    paused=true
    if(typeof warmTimer!=='undefined')clearTimeout(warmTimer)
    if(typeof scrollSave!=='undefined'&&scrollSave)save()
  }
  window.junfootTool={pause,deactivate:pause,activate(){paused=false},resume(){paused=false},destroy(){pause();closeVolume()}}
  return {get,mount,preload}
})()
function fullPhoto(item){return pictureLibrary.fullBase+item.file}
function handleLargePhoto(img,meta){
  img.referrerPolicy='no-referrer'
  let timer
  function fallback(){
    clearTimeout(timer)
    img.onerror=null
    if(!img.isConnected)return
    img.src='./media/'+meta.preview
    const label=sheet.querySelector('.photoTools small')
    if(label)label.textContent='原图暂不可用，正在显示本站预览图'
  }
  timer=setTimeout(()=>{if(!img.naturalWidth)fallback()},20000)
  img.onerror=fallback
  img.onload=()=>{clearTimeout(timer);scalePhoto(0)}
  if(img.complete)img.naturalWidth?img.onload():fallback()
}
