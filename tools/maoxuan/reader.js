'use strict'

// Directory, calendar and image credits require only catalog.json. A volume
// replaces its compact entries when opened. The offline build embeds all data.
const embeddedBook = document.getElementById('book-data')
const pendingVolumes = new Map()
let generation = 0
let resumeKey = progress.reloadKey()

async function jsonFile(filename) {
  const response = await fetch('./data/' + filename + '.json')
  if (!response.ok) throw new Error('无法获取 ' + filename)
  return response.json()
}

function ensureVolume(v) {
  if (embeddedBook || C[list(v)[0]].raw) return Promise.resolve()
  if (!pendingVolumes.has(v)) {
    const load = jsonFile('volume-' + v).then(records => {
      const ids = list(v)
      if (!ids.every(id => records[id]?.v === v && records[id]?.t === C[id].t && records[id].raw?.length)) {
        throw new Error('分卷文件不完整')
      }
      for (const id of ids) C[id] = records[id]
    }).finally(() => pendingVolumes.delete(v))
    pendingVolumes.set(v, load)
  }
  return pendingVolumes.get(v)
}

function ensureAll() {
  return Promise.all(vs.map(ensureVolume))
}

function errorMessage(container, retry, label) {
  container.innerHTML = '<p role="alert"></p><button type="button">重新载入</button>'
  container.querySelector('p').textContent = label + '。请检查网络或使用完整离线版。'
  container.querySelector('button').onclick = retry
}

async function render() {
  if (!C) return
  const run = ++generation
  progress.detach()
  const hash = location.hash.slice(1) || 'home'
  const [, id, paragraph] = /^a(\d+)(?:-(\d+))?$/.exec(hash) || []
  const item = id && C[id]
  const v = /^v[1-7]$/.test(hash) ? +hash.slice(1) : 0
  const continueHere = resumeKey === id
  resumeKey = ''
  const section = item ? 'v' + item.v : v || ['proof', 'years', 'search', 'atlas'].includes(hash) ? hash : 'home'
  H.hidden = section !== 'home'
  M.className = ''
  $('#vol').value = v || item?.v || ''
  $('#short-vol').textContent = $('#vol').value ? '卷' + num[$('#vol').value] : '分卷'
  for (const anchor of document.querySelectorAll('nav a')) {
    if (anchor.hash === '#' + section) anchor.setAttribute('aria-current', 'page')
    else anchor.removeAttribute('aria-current')
  }
  document.body.classList.toggle('reading', !!item)
  try {
    if (item || hash === 'proof') {
      M.innerHTML = '<p role="status">正在载入' + (item ? vn(item.v) : '校读记录') + '…</p>'
      if (item) await ensureVolume(item.v)
      else await ensureAll()
      if (run !== generation) return
    }
    if (item) {
      M.innerHTML = article(id)
      year = Math.floor(C[id].ym / 10000)
    } else if (v) M.innerHTML = volume(v)
    else if (hash === 'proof') M.innerHTML = register()
    else if (hash === 'years') calendar()
    else if (hash === 'search') fullsearch()
    else if (hash === 'atlas') M.innerHTML = atlas()
    else {
      M.innerHTML = home()
      progress.addResume()
    }
    fill()
    window.scrollTo(0, 0)
    if (item) {
      if (paragraph != null && C[id].raw[+paragraph] && !continueHere) noteJump(+paragraph)
      else if (!continueHere && document.activeElement === document.body) focusReader($('article h2'))
      progress.attach(id, continueHere)
    }
  } catch {
    if (run !== generation) return
    if (continueHere) resumeKey = id
    errorMessage(M, render, '暂时无法打开本页')
  }
}

// An iframe with srcdoc resolves ordinary fragment links against the shell URL.
// Set the local Location.hash instead. Respect annotation links handled in-place.
function navigate(fragment, resume = false) {
  resumeKey = resume ? fragment.slice(1) : ''
  if (location.hash === '#' + fragment) render()
  else location.hash = fragment
}
function localLink(event) {
  if (event.defaultPrevented) return
  const link = event.target.closest('a[href^="#"]')
  if (!link) return
  if (window === parent && (event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0)) return
  event.preventDefault()
  navigate(link.getAttribute('href').slice(1), !!link.dataset.resume)
}
document.addEventListener('click', localLink)
document.addEventListener('auxclick', event => {
  if (event.button === 1) localLink(event)
})
addEventListener('hashchange', render)
try { history.scrollRestoration = 'manual' } catch {}
$('#vol').onchange = e => navigate(e.target.value ? 'v' + e.target.value : 'home')
$('#up').onclick = () => {
  window.scrollTo(0, 0)
  focusReader($('article h2'))
}
const lightbox = $('#lightbox')
const zoomed = $('#lightbox img')
$('#closebox').onclick = () => lightbox.close()
$('#zoom').onclick = zoomed.onclick = () => {
  const enlarged = zoomed.classList.toggle('large')
  $('#zoom').setAttribute('aria-pressed', String(enlarged))
  $('#zoom').textContent = enlarged ? '还原' : '放大'
}
lightbox.onclose = () => {
  zoomed.removeAttribute('src')
  $('#zoom').setAttribute('aria-pressed', 'false')
  $('#zoom').textContent = '放大'
}

async function initialize() {
  M.innerHTML = '<p role="status">正在载入目录…</p>'
  try {
    D = embeddedBook ? JSON.parse(embeddedBook.textContent) : await jsonFile('catalog')
    if (embeddedBook) {
      embeddedBook.textContent = ''
      embeddedBook.remove()
    }
    C = D.c
    G = D.g
    P = D.p
    vs = D.vs
    keys = Object.keys(C)
    ordered = keys.filter(k => C[k].ym).sort((i, j) => C[i].ym - C[j].ym)
    cal = D.ev
    $('#period').textContent = D.y[vs[0]].slice(0, 4) + ' — ' + D.y[vs[vs.length - 1]].slice(-4) + '　／　七卷合读'
    $('#vol').innerHTML = '<option value="">选择分卷</option>' + vs.map(v => '<option value="' + v + '">' + vn(v) + '</option>').join('')
    $('#vol').disabled = false
    if (resumeKey && C[resumeKey] && !location.hash) location.hash = 'a' + resumeKey
    else await render()
  } catch {
    errorMessage(M, initialize, '无法打开书架')
  }
}
initialize()
