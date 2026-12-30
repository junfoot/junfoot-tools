'use strict'
;(() => {
  const byId = id => document.getElementById(id)
  const catalog = JSON.parse(byId('catalog').textContent)
  const host = new ToolHost(catalog)
  const nav = document.querySelector('nav')
  const download = byId('offline')
  const notice = byId('notice')
  const theme = document.querySelector('meta[name=theme-color]')
  let noticeTimer
  bindPreferences(host,catalog)
  const showNotice = (message, delay=5500) => {
    clearTimeout(noticeTimer)
    notice.textContent = message
    notice.hidden = false
    noticeTimer = setTimeout(() => notice.hidden = true, delay)
  }

  function route() {
    const tool = catalog.tools.find(item => item.id === location.hash.slice(1)) || catalog.tools[0]
    if (host.active?.tool.id !== tool.id) notice.hidden = true
    document.title = tool.name + ' · junfoot的工具箱'
    document.body.classList.toggle('music',tool.id === 'tuner')
    theme.content = tool.id === 'tuner' ? '#111922' : '#102a27'
    for (const a of nav.querySelectorAll('a')) {
      if (a.hash === '#' + tool.id) {
        a.setAttribute('aria-current','page')
        a.scrollIntoView({block:'nearest',inline:'nearest'})
      } else a.removeAttribute('aria-current')
    }
    host.show(tool)
  }
  nav.addEventListener('click', e => {
    const a = e.target.closest('a')
    if (a && a.hash === location.hash && host.active?.error) {
      e.preventDefault()
      host.retry()
    }
  })
  nav.addEventListener('keydown',e=>{
    const links=Array.from(nav.querySelectorAll('a'))
    const index=links.indexOf(e.target)
    if(index<0 || e.ctrlKey || e.altKey || e.metaKey)return
    const next={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:links.length-1}[e.key]
    if(next==null)return
    e.preventDefault()
    links[(next+links.length)%links.length].focus()
  })
  window.addEventListener('hashchange',route)

  // The offline top-level document owns its media permission. Only handle a
  // real click on this build's active tuner button. No parent auto-start.
  if (catalog.offline && location.protocol === 'file:') {
    window.junfootRequestMic = async (click, constraints) => {
      const record = host.active
      const view = record?.frame.contentWindow
      const start = record?.frame.contentDocument?.getElementById('start')
      if (record?.tool.id !== 'tuner' || record.frame.hidden || !record.tool.permissions.includes('microphone')
          || document.hidden || !start || view.location.href !== 'about:srcdoc'
          || !(click instanceof view.MouseEvent) || !click.isTrusted || click.type !== 'click'
          || click.currentTarget !== start || !start.contains(click.target)
          || navigator.userActivation?.isActive === false || !constraints?.audio) {
        throw new DOMException('请在调音器中手动开启麦克风。','NotAllowedError')
      }
      const stream = await navigator.mediaDevices.getUserMedia({audio:{
        echoCancellation:false, noiseSuppression:false, autoGainControl:false
      }})
      if (host.active !== record || record.frame.hidden || document.hidden) {
        stream.getTracks().forEach(t => t.stop())
        throw new DOMException('调音器已切出。','AbortError')
      }
      return stream
    }
  }

  // Build-time bookends + inert library reproduce the pristine package, never
  // the live DOM, user input, or running frames.
  let linkTimer
  if (catalog.offline) download.removeAttribute('href')
  download.tabIndex = 0
  download.setAttribute('role','link')
  download.onkeydown = e => {
    if (e.key === 'Enter' && !download.hasAttribute('href')) {
      e.preventDefault()
      download.click()
    }
  }
  let lastDownload = -Infinity
  download.onclick = async e => {
    if (download.hasAttribute('aria-busy') || performance.now() - lastDownload < 1600) return e.preventDefault()
    lastDownload = performance.now()
    if (!catalog.offline) {
      e.preventDefault()
      download.setAttribute('aria-busy','true')
      showNotice('正在检查离线包 · '+byId('bytes').textContent)
      const controller=new AbortController()
      const timer=setTimeout(()=>controller.abort(),12000)
      try {
        // Let the browser stream the file to disk instead of buffering the entire download in JS.
        const r=await fetch(download.href,{method:'HEAD',cache:'no-store',signal:controller.signal})
        const length=r.headers.get('Content-Length')
        if(r.status!==405 && (!r.ok||(!r.headers.has('Content-Encoding') && length && +length!==catalog.downloadBytes)))throw Error()
        const link=document.createElement('a')
        link.href=download.href
        link.download=download.download
        document.body.append(link)
        link.click()
        link.remove()
        lastDownload=performance.now()
      } catch {
        lastDownload=-Infinity
        showNotice('无法取得完整离线包，请检查网络或刷新页面后重试。')
        return
      } finally {
        clearTimeout(timer)
        download.removeAttribute('aria-busy')
      }
    }
    if (catalog.offline && !download.hasAttribute('href')) {
      try {
        const [head,tail] = JSON.parse(byId('bookends').textContent)
        const blob = new Blob([head, byId('library').innerHTML, tail],{type:'text/html;charset=utf-8'})
        if (blob.size!==catalog.downloadBytes)throw Error()
        download.href = URL.createObjectURL(blob)
      } catch {
        e.preventDefault()
        lastDownload=-Infinity
        showNotice('无法创建本机副本，请直接复制原来的离线 HTML。')
        return
      }
    }
    if (catalog.offline) {
      clearTimeout(linkTimer)
      linkTimer = setTimeout(() => {
        URL.revokeObjectURL(download.href)
        download.removeAttribute('href')
      },60000)
    }
    showNotice('已请求保存完整离线版（'+byId('bytes').textContent+'），可在下载列表查看进度。',3200)
  }
  route()
})()
