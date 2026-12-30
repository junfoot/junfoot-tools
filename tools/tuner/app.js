'use strict'

;(() => {
  const $ = id => document.getElementById(id)
  const { names, holes, hz, nearest, note, cents } = Pitchline
  const hole = () => holes[Number($('hole').value)]
  const signed = n => (n > 0 ? '+' : '') + n
  let a4 = 440, bend = true, locked = 0
  let mode = '', started = 0, last = 0, raf = 0
  let session = null, downloadURL = null
  const history = [], recent = []
  let refTimer
  function showRefTip(text) {
    clearTimeout(refTimer)
    $('refTip').textContent = text
    $('refTip').hidden = !text
    if (text && document.activeElement !== $('ref')) refTimer=setTimeout(()=>showRefTip(''),4000)
  }
  function reflectSession() {
    const active = !!session
    $('start').setAttribute('aria-pressed',String(mode === 'mic'))
    $('demo').setAttribute('aria-pressed',String(mode === 'demo'))
    document.body.dataset.signal=mode || (active ? 'pending' : 'idle')
    $('quickStop').textContent=mode==='mic'?'停止监听':'取消申请'
    const bounds=$('start').getBoundingClientRect()
    $('quickStop').hidden=!active || (bounds.top>=0 && bounds.bottom<=innerHeight+1)
  }
  const target = () => locked || hz(60 + Number($('key').value) + hole()[1], a4)

  // Built standalone pages contain only the small tuner document. Capture it before
  // populating selects or starting a session so no live settings enter a download.
  const inline = !document.currentScript.src
  const standalone = inline ? '<!doctype html>' + document.documentElement.outerHTML : null
  function prepareDownload() {
    if (!standalone || downloadURL) return
    downloadURL = URL.createObjectURL(new Blob([standalone], { type:'text/html;charset=utf-8' }))
    $('save').href = downloadURL
  }
  function releaseDownload() {
    if (downloadURL) URL.revokeObjectURL(downloadURL)
    downloadURL = null
  }

  function hint(text) {
    if ($('hint').textContent !== text) $('hint').textContent = text
  }
  function reset() {
    locked = 0
    recent.length = history.length = 0
    started = performance.now()
    $('opts').hidden = !bend
    $('auto').setAttribute('aria-pressed', String(!bend))
    $('bend').setAttribute('aria-pressed', String(bend))
    if (mode === 'demo') hint(bend ? '模拟压低半音，再回到原音。' : '模拟单音在标准音附近波动。')
    else hint(bend ? '先轻轻' + (hole()[0] < 7 ? '吸' : '吹') + '响第 ' + hole()[0] + ' 孔，稳定后记住原音，再慢慢压低。' :
                     '一次只发一个音，靠近 0 音分时音准最接近目标。')
    read(0)
    draw()
  }
  function read(f) {
    const id = f ? nearest(f, a4) : 0
    const delta = f ? Math.round(cents(f, bend ? target() : hz(id, a4))) : null
    $('note').textContent = f ? note(id) : '—'
    $('freq').textContent = (f ? f.toFixed(1) : '—') + ' Hz'
    $('delta').textContent = (f ? signed(delta) : '—') + ' 音分'
    $('meter').classList.toggle('reading',!!f)
    $('meter').style.setProperty('--pitch',Math.max(0,Math.min(100,50+(delta||0)))+'%')
    $('base').textContent = bend
      ? (locked ? '已记住 ' : '标准 ') + note(nearest(target(), a4)) + ' · ' + target().toFixed(1) + ' Hz'
      : f ? '目标 ' + note(id) + ' · ' + hz(id, a4).toFixed(1) + ' Hz' : '自动识别单音'
    $('lock').disabled = !bend || mode !== 'mic' || recent.length < 5 ||
      Math.max(...recent) / Math.min(...recent) > 1.018 || Math.abs(delta) > 100 * hole()[2] + 35
    return delta
  }
  function draw() {
    const graph = $('graph'), w = graph.clientWidth, h = graph.clientHeight
    if (!w || !h) return
    const d = window.devicePixelRatio || 1
    if (graph.width !== Math.round(w*d)) graph.width = Math.round(w*d)
    if (graph.height !== Math.round(h*d)) graph.height = Math.round(h*d)
    const ctx = graph.getContext('2d')
    if (!ctx) return
    ctx.setTransform(d, 0, 0, d, 0, 0)
    ctx.clearRect(0, 0, w, h)
    const low = bend ? -100 * hole()[2] - 25 : -55, high = bend ? 35 : 55
    const y = v => 12 + (high - v) / (high - low) * (h - 42), now = performance.now()
    ctx.font = '12px system-ui'
    ctx.fillStyle = '#90a5b9'
    for (let i = 0; i <= 4; i++) {
      const x = 43 + (w-51) * i/4
      ctx.fillRect(x, 8, .25, h-35)
      ctx.fillText(i === 4 ? '现在' : (i*2-8)+'s', x - (i === 4 ? 21 : 6), h-7)
    }
    for (let v = bend ? 0 : 50; v >= low; v -= bend && hole()[2] > 1 ? 100 : bend ? 50 : 25) {
      ctx.fillStyle = v === 0 ? '#83dfc4' : '#a0b0c1'
      ctx.fillText(signed(v), 1, y(v)+4)
      ctx.fillRect(40, y(v), w-43, v % 100 === 0 ? 1 : .35)
    }
    ctx.beginPath()
    let pen = false
    for (const [time, value] of history) {
      if (value == null || value < low || value > high) { pen = false; continue }
      const x = w - 8 - (now - time) / 8000 * (w-51)
      if (pen) ctx.lineTo(x, y(value))
      else ctx.moveTo(x, y(value))
      pen = true
    }
    ctx.strokeStyle = '#78ffce'
    ctx.lineWidth = 3
    ctx.lineJoin = 'round'
    ctx.stroke()
    const value=history.at(-1)?.[1]
    if(value!=null && value>=low && value<=high){
      ctx.fillStyle='#baffea'
      ctx.beginPath()
      ctx.arc(w-8,y(value),4,0,Math.PI*2)
      ctx.fill()
    }
  }
  function frame(time) {
    if (!mode) return
    raf = requestAnimationFrame(frame)
    if (time - last < 40) return
    last = time
    let f
    if (mode === 'demo') {
      const t = (time - started)/1000
      f = bend ? target() * 2 ** (-(Math.sin(t*1.1)**2)/12) : a4 * 2 ** (Math.sin(t*2)*.025)
    } else {
      session.analyser.getFloatTimeDomainData(session.buf)
      f = session.estimate(session.buf)
    }
    if (f) {
      recent.push(f)
      if (recent.length > 6) recent.shift()
    } else recent.length = 0
    const delta = read(f)
    history.push([time, delta])
    while (history.length && history[0][0] < time-8000) history.shift()
    if (mode === 'mic') {
      if (!f) {
        const audible=session.buf.some(v=>Math.abs(v)>.006)
        hint(audible ? '检测到声音，音高不稳定。请减小背景声，只发一个音。' : '等待清晰单音…请靠近麦克风。')
      }
      else if (!bend) hint(Math.abs(delta) <= 5 ? '已接近目标音。' : delta > 0 ? '音偏高，请稍降。' : '音偏低，请稍升。')
      else if (Math.abs(delta) > 100 * hole()[2] + 35) hint('音高超出图表范围，请检查调性、孔位或串音。')
      else if (delta <= -15) hint('已低于基准 ' + -delta + ' 音分，试着保持，再慢慢放松。')
      else hint(locked ? '已记住原音，保持气流，尝试慢慢压低。' : '稳定发出自然单音，点「记住原音」。')
    }
    draw()
  }

  function stop(reason) {
    const active = session
    session = null
    mode = ''
    cancelAnimationFrame(raf)
    if (active) {
      active.source?.disconnect()
      active.stream?.getTracks().forEach(track => track.stop())
      if (active.ctx.state !== 'closed') active.ctx.close().catch(() => {})
    }
    $('start').disabled = $('demo').disabled = false
    $('start').textContent = '开启麦克风'
    $('demo').textContent = '看示范'
    $('status').textContent = '麦克风已关闭'
    reflectSession()
    reset()
    if (reason) hint(reason)
  }
  function run(next) {
    mode = next
    reset()
    $('status').textContent = next === 'demo' ? '模拟数据 · 未录音' : '正在监听'
    reflectSession()
    if (next === 'demo') $('demo').textContent = '结束示范'
    else {
      $('start').textContent = '停止监听'
      $('demo').disabled = false
    }
    raf = requestAnimationFrame(frame)
  }
  function microphoneError(error) {
    const reasons = {
      NotAllowedError:'请检查浏览器及系统授权，或下载独立调音器打开。',
      NotFoundError:'未找到麦克风，请检查设备连接。',
      NotReadableError:'麦克风可能被其他应用占用，请关闭后重试。',
      AbortError:'设备连接中断，请重试。',
      SecurityError:'浏览器限制了此页面的麦克风，请尝试独立调音器。'
    }
    return '无法开启麦克风。' + (reasons[error.name] || '请用支持音频采集的系统浏览器，或下载独立调音器。')
  }
  async function requestInput(event) {
    const constraints = {audio: {echoCancellation:false,noiseSuppression:false,autoGainControl:false}}
    if (window.parent !== window && window.frameElement &&
        window.parent.location.protocol === 'file:' &&
        typeof window.parent.junfootRequestMic === 'function') {
      return window.parent.junfootRequestMic(event, constraints)
    }
    return navigator.mediaDevices.getUserMedia(constraints)
  }
  async function startMic(event) {
    if (session) { stop(); return }
    if (!(event instanceof MouseEvent) || !event.isTrusted || event.type !== 'click' ||
        event.currentTarget !== $('start') || navigator.userActivation?.isActive === false) return
    stop()
    if (!window.isSecureContext) {
      hint('无法开启麦克风。请用 HTTPS、localhost 或下载独立调音器。')
      return
    }
    const Audio = window.AudioContext || window.webkitAudioContext
    if (!navigator.mediaDevices?.getUserMedia || !Audio) {
      hint(microphoneError({}))
      return
    }
    if (document.hidden || window.frameElement?.hidden) return
    let current
    try {
      current = {ctx:new Audio()}
      session = current
      $('start').textContent = '取消申请'
      $('demo').disabled = true
      $('status').textContent = '等待授权'
      reflectSession()
      hint('请在浏览器提示中选择是否允许使用麦克风。')
      const lost = () => {
        if (session === current) stop('麦克风已断开或权限被撤销，请检查后重新开启。')
      }
      // Start both operations within the gesture. Every acquired stream is either
      // adopted immediately or stopped, even when permission arrives after leaving.
      await Promise.all([
        current.ctx.resume(),
        requestInput(event).then(stream => {
          if (session !== current) {
            stream.getTracks().forEach(track => track.stop())
            return
          }
          current.stream = stream
          const tracks = stream.getAudioTracks()
          if (!tracks.length || tracks.some(track => track.readyState === 'ended')) { lost(); return }
          for (const track of tracks) track.addEventListener('ended', lost, {once:true})
        })
      ])
      if (session !== current) return
      const {ctx,stream} = current
      if (document.hidden || window.frameElement?.hidden) { stop(); return }
      const checkAudio = () => {
        if (session === current && ctx.state !== 'running') stop('音频已中断，请重新开启麦克风。')
      }
      ctx.addEventListener('statechange', checkAudio)
      if (ctx.state !== 'running') { checkAudio(); return }
      const analyser = current.analyser = ctx.createAnalyser()
      analyser.fftSize = Pitchline.windowSize(ctx.sampleRate)
      current.buf = new Float32Array(analyser.fftSize)
      current.estimate = Pitchline.detector(analyser.fftSize, ctx.sampleRate)
      current.source = ctx.createMediaStreamSource(stream)
      current.source.connect(analyser)
      run('mic')
    } catch (error) {
      if (!current || session === current) stop(microphoneError(error))
    }
  }

  let initialized = false
  function pause() {
    if (mode || session) stop('已暂停，请主动重新开启。')
  }
  function initialize() {
    if (initialized) return
    initialized = true
    names.forEach((name,i) => $('key').add(new Option(name+' 调', i > 6 ? i-12 : i)))
    holes.forEach(([n],i) => $('hole').add(new Option(n+' 孔'+(n < 7 ? '吸' : '吹'), i)))
    $('start').onclick = startMic
    $('quickStop').onclick = () => {
      stop()
      $('start').focus()
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(reflectSession,{threshold:[0,1]}).observe($('start'))
    } else addEventListener('scroll',reflectSession,{passive:true})
    $('demo').onclick = () => {
      const end = mode === 'demo'
      stop()
      if (!end) run('demo')
    }
    $('lock').onclick = () => {
      if (!recent.length || $('lock').disabled) return
      locked = recent.reduce((a,b) => a+b,0)/recent.length
      history.length = 0
    }
    $('auto').onclick = () => { bend = false; reset() }
    $('bend').onclick = () => { bend = true; reset() }
    $('clear').onclick = $('key').onchange = $('hole').onchange = reset
    // Keep using the last committed A4 value while the input is being edited.
    const ref=$('ref')
    ref.oninput=()=>{
      ref.setAttribute('aria-invalid',String(!ref.validity.valid))
      showRefTip(ref.validity.valid ? '' : '输入 415–466 的整数，当前使用 '+a4+' Hz')
    }
    ref.onkeydown=e=>{
      if(e.key==='Escape') { ref.value=a4; showRefTip(''); ref.removeAttribute('aria-invalid') }
      if(e.key==='Enter') ref.blur()
    }
    ref.onblur = () => {
      const valid=ref.validity.valid
      const next=valid?ref.valueAsNumber:440
      ref.value=next
      ref.removeAttribute('aria-invalid')
      showRefTip(valid?'':'基准超出范围或为空，已恢复为 440 Hz')
      if(next!==a4){a4=next;reset()}
    }
    $('save').addEventListener('click', prepareDownload)
    window.addEventListener('leaveTool', pause)
    window.addEventListener('pagehide', destroy)
    window.addEventListener('pageshow', draw)
    window.addEventListener('resize', () => { draw(); reflectSession() })
    document.addEventListener('visibilitychange', () => { if (document.hidden) pause() })
    reset()
  }
  function destroy() {
    pause()
    releaseDownload()
  }
  window.junfootTool = { initialize, activate:draw, pause, resume:draw, deactivate:pause, destroy }
  initialize()
})()

