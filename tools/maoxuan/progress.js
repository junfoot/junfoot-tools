'use strict'

// Remember one logical reading position, not a list of queries or visited articles.
// Storage may be unavailable in a file preview or private window.
const progress = (() => {
  const key = 'junfoot:maoxuan:v1:position'
  const sizeKey = 'junfoot:maoxuan:v1:large'
  const appearanceKey = 'junfoot:maoxuan:v1:appearance'
  const resumable = 'junfoot:maoxuan:v1:session'
  let current = '', last = null, blocks = [], details = []
  let frame = 0, timer = 0, suspended = false, restoring = false
  let width = innerWidth, height = innerHeight
  let disposed = false, temporary = false
  const note = $('#storage-note')
  const settings = $('#appearance')
  const form = settings.querySelector('form')
  const preferredNight = matchMedia('(prefers-color-scheme: dark)')
  function limitedStorage() {
    temporary = true
    note.textContent = '本机存储不可用，阅读位置和排版仅在当前窗口有效。'
  }

  function read(name) {
    let value
    try { value = localStorage.getItem(name) } catch { limitedStorage(); return null }
    try { return JSON.parse(value) } catch { return null }
  }
  function store(name, value) {
    if (disposed) return
    try {
      if (value == null) localStorage.removeItem(name)
      else localStorage.setItem(name, JSON.stringify(value))
    } catch { limitedStorage() }
  }
  function session(id) {
    if (disposed) return
    try {
      if (id) sessionStorage.setItem(resumable, id)
      else sessionStorage.removeItem(resumable)
    } catch {}
  }
  function reloadKey() {
    try {
      const navigation = parent.performance.getEntriesByType('navigation')[0]
      return navigation?.type === 'reload' && last && sessionStorage.getItem(resumable) === last.key ? last.key : ''
    } catch { return '' }
  }

  last = read(key)
  if (typeof last?.key !== 'string' || !/^\d+$/.test(last.key) || !Number.isInteger(last.index) ||
      typeof last.id !== 'string' || !Number.isFinite(last.fraction)) last = null
  function setFont(large) {
    document.body.classList.toggle('largefont', large)
    $('#font').setAttribute('aria-pressed', String(large))
  }
  setFont(read(sizeKey) === true)

  function applyTheme() {
    const theme = form.elements.theme.value
    document.documentElement.dataset.theme = theme === 'auto' ? (preferredNight.matches ? 'night' : 'day') : theme
  }
  function applyAppearance() {
    applyTheme()
    document.body.dataset.face = form.elements.face.value
    document.body.dataset.spacing = form.elements.spacing.value
  }
  const saved = read(appearanceKey)
  for (const input of form.querySelectorAll('input')) {
    if (saved?.[input.name] === input.value) input.checked = true
  }
  applyAppearance()
  preferredNight.addEventListener('change', applyTheme)
  $('#settings').onclick = () => {
    capture()
    settings.showModal()
    form.querySelector('input:checked').focus({preventScroll:true})
    settings.scrollTop = 0
  }
  form.onchange = () => {
    applyAppearance()
    store(appearanceKey, Object.fromEntries(new FormData(form)))
    restore()
  }
  form.onreset = () => {
    setFont(false)
    store(sizeKey, null)
    store(appearanceKey, null)
    queueMicrotask(() => {
      applyAppearance()
      restore()
    })
  }
  settings.onclose = () => {
    $('#settings').focus({preventScroll:true})
    restore()
  }
  settings.onclick = e => { if (e.target === settings) settings.close() }

  function updateMeter() {
    const range = document.documentElement.scrollHeight - innerHeight
    const percent = range > 0 ? Math.min(100, Math.max(0, Math.round(100 * scrollY / range))) : 0
    document.querySelector('nav').style.setProperty('--progress', percent + '%')
    $('#up').title = '全篇已浏览 ' + percent + '%，返回篇首'
  }

  function flush() {
    clearTimeout(timer)
    if (current && last?.key === current) store(key, last)
  }

  function capture() {
    // Chrome can report scrollY=0 with the previous viewport dimensions as
    // soon as the shell hides this iframe. Never save that transient offset.
    try { if (window.frameElement?.hidden) return } catch {}
    if (!current || disposed || suspended || restoring || !innerHeight || !innerWidth ||
        width !== innerWidth || height !== innerHeight || document.querySelector('dialog[open]')) return

    updateMeter()
    const y = innerHeight / 2
    const hit = document.elementFromPoint(innerWidth / 2, y)
    let index = blocks.indexOf(hit?.closest('p,h2,h3,h4,figure,dt,dd,summary'))
    // The center can be whitespace between paragraphs; find the next visible block.
    if (index === -1) index = blocks.findIndex(el => el.getBoundingClientRect().bottom >= y)
    const el = blocks[index]
    const rect = el?.getBoundingClientRect()
    last = {
      key: current,
      top: scrollY <= 1,
      bottom: scrollY + innerHeight >= document.documentElement.scrollHeight - 2,
      id: el?.id || '',
      index,
      fraction: rect?.height ? (y - rect.top) / rect.height : 0,
      open: details.flatMap((detail, i) => detail.open ? [i] : [])
    }
    clearTimeout(timer)
    timer = setTimeout(flush, 220)
  }

  function restore() {
    if (suspended || !current || current !== last?.key || !innerWidth || !innerHeight) return
    restoring = true
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(() => {
      restoring = false
      if (!current || current !== last?.key || suspended || !innerWidth || !innerHeight) return
      width = innerWidth
      height = innerHeight
      const candidate = last.id && document.getElementById(last.id)
      const el = candidate && blocks.includes(candidate) ? candidate : blocks[last.index]
      if (last.bottom) window.scrollTo(0, document.documentElement.scrollHeight)
      else if (last.top || !el) window.scrollTo(0, 0)
      else {
        const box = el.getBoundingClientRect()
        const fraction = Number.isFinite(last.fraction) ? last.fraction : 0
        window.scrollBy(0, box.top + fraction * box.height - innerHeight / 2)
      }
      updateMeter()
    })
  }

  function detach() {
    if (current) {
      capture()
      flush()
    }
    cancelAnimationFrame(frame)
    restoring = false
    current = ''
    session('')
    blocks = []
    details = []
  }

  function attach(id, resume) {
    current = id
    session(id)
    width = innerWidth
    height = innerHeight
    blocks = Array.from(M.querySelectorAll('p,h2,h3,h4,figure,dt,dd,summary'))
    details = Array.from(M.querySelectorAll('details'))
    if (resume && last?.key === id) {
      if (Array.isArray(last.open)) details.forEach((d, i) => d.open = last.open.includes(i))
      restore()
    } else capture()
  }

  function addResume() {
    if (temporary) {
      const hint = document.createElement('p')
      hint.className = 'quiet'
      hint.textContent = note.textContent
      M.prepend(hint)
    }
    if (!last?.key || !Object.hasOwn(C, last.key)) return
    const section = document.createElement('div')
    section.className = 'resume'
    const link = document.createElement('a')
    link.href = '#a' + last.key
    link.dataset.resume = 'true'
    const paragraph = /^p(\d+)$/.exec(last.id)
    const where = last.top ? '篇首' : last.bottom ? '篇末' : paragraph ? '第 ' + (+paragraph[1] + 1) + ' 段' : '上次位置'
    const place = document.createElement('small')
    place.textContent = '继续阅读　·　' + vn(C[last.key].v) + '　／　' + where
    link.append(place, C[last.key].t)
    const clear = document.createElement('button')
    clear.textContent = '清除进度'
    clear.onclick = () => {
      session('')
      last = null
      store(key, null)
      section.remove()
      M.querySelector('.entry a')?.focus({preventScroll:true})
    }
    section.append(link, clear)
    M.prepend(section)
  }

  function suspend() {
    capture()
    flush()
    suspended = true
  }
  function activate() {
    suspended = false
    restore()
  }

  $('#font').onclick = () => {
    capture()
    const large = !document.body.classList.contains('largefont')
    setFont(large)
    store(sizeKey, large)
    restore()
  }
  addEventListener('scroll', () => {
    if (!current || restoring || suspended) return
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(capture)
  }, { passive: true })
  addEventListener('resize', restore)
  addEventListener('pagehide', suspend)
  addEventListener('pageshow', e => { if (e.persisted) activate() })
  addEventListener('leaveTool', suspend)
  addEventListener('activateTool', activate)
  addEventListener('destroyTool', () => {
    disposed = true
    suspended = true
    clearTimeout(timer)
    cancelAnimationFrame(frame)
  })
  document.addEventListener('visibilitychange', () => document.hidden ? flush() : restore())
  return { detach, attach, addResume, reloadKey }
})()
