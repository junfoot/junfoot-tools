// Each frame owns its document. An exit failure cannot interrupt the shell's route change.
class ToolHost {
  constructor(catalog) {
    this.stage = document.getElementById('stage')
    this.catalog = catalog
    this.records = new Map()
    this.active = null
    this.loading = document.getElementById('loading')
    this.failure = document.getElementById('failure')
    this.openLink = document.getElementById('standalone')
    document.getElementById('retry').onclick = () => this.retry()
    document.addEventListener('visibilitychange', () => {
      this.call(this.active, document.hidden ? 'pause' : 'resume')
    })
    window.addEventListener('pagehide', () => this.call(this.active, 'pause'))
    window.addEventListener('pageshow', e => {
      if (e.persisted) this.call(this.active, 'resume')
    })
  }

  call(record, method) {
    if (!record || !record.ready) return
    try {
      const target = record.frame.contentWindow
      const api = target.junfootTool
      if (typeof api?.[method] === 'function') {
        Promise.resolve(api[method]()).catch(error => console.warn(record.tool.id, method, error))
      } else {
        const name = {activate:'activateTool', resume:'activateTool', deactivate:'leaveTool',
                      pause:'leaveTool', destroy:'destroyTool'}[method]
        if (name) target.dispatchEvent(new target.Event(name))
      }
    } catch (error) {
      // A frame that navigated away may no longer be accessible.
      console.warn(record.tool.id, method, error)
    }
  }

  drop(record) {
    if (!record) return
    clearTimeout(record.timer)
    clearTimeout(record.poll)
    this.call(record, 'destroy')
    this.records.delete(record.tool.id)
    record.frame.remove()
    if (this.active === record) this.active = null
  }

  fail(record, text) {
    if (this.records.get(record.tool.id) !== record) return
    clearTimeout(record.timer)
    clearTimeout(record.poll)
    this.call(record, 'deactivate')
    record.frame.hidden = true
    record.error = text
    record.ready = false
    this.paint(record)
  }

  paint(record) {
    if (this.active !== record) return
    this.loading.hidden = !!(record.error || record.ready)
    this.loading.textContent = '正在打开' + record.tool.name + '…'
    this.failure.hidden = !record.error
    this.stage.setAttribute('aria-busy', String(!this.loading.hidden))
    if (record.error) {
      this.failure.querySelector('p').textContent = record.error
      this.openLink.hidden = this.catalog.offline
      if (!this.openLink.hidden) this.openLink.href = record.tool.path
    }
  }

  async loaded(record) {
    if (this.records.get(record.tool.id) !== record || record.error) return
    try {
      const win = record.frame.contentWindow
      const doc = win.document
      if (doc.URL === 'about:blank') return
      const expected = this.catalog.offline ? 'about:srcdoc'
          : new URL(record.tool.path, document.baseURI).href.split('#')[0]
      if (doc.URL.split('#')[0] !== expected) throw Error('窗口已离开原工具')
      if (win.__junfootLoadFailed) throw Error('页面资源加载失败')
      if (record.tool.ready && !doc.querySelector(record.tool.ready)) {
        if (doc.documentElement.dataset.junfoot !== record.tool.id) {
          throw Error('未找到工具页面')
        }
        record.poll = setTimeout(() => this.loaded(record), 80)
        return
      }
      if (record.initialized === doc) return
      record.initialized = doc
      await win.junfootTool?.initialize?.()
      if (this.records.get(record.tool.id) !== record || record.error) return
      clearTimeout(record.timer)
      record.ready = true
      this.call(record, this.active === record && !document.hidden ? 'activate' : 'deactivate')
      this.paint(record)
    } catch {
      this.fail(record, '页面或资源未能正常加载，请检查文件或网络后重试。')
    }
  }

  create(tool) {
    const frame = document.createElement('iframe')
    frame.id = tool.id
    frame.title = tool.name
    if (tool.permissions.length) frame.allow = tool.permissions.join('; ')
    const record = {frame, tool, ready:false}
    this.records.set(tool.id, record)
    this.active = record
    this.paint(record)
    frame.addEventListener('load', () => this.loaded(record))
    frame.addEventListener('error', () => this.fail(record, '工具加载失败，请重试。'))
    record.timer = setTimeout(() => this.fail(record, '工具载入超时。可重新加载或切换工具。'), 30000)
    try {
      if (this.catalog.offline) {
        const item = document.getElementById('doc-' + tool.id)
        frame.srcdoc = JSON.parse(item.textContent)
      } else {
        frame.src = tool.path
      }
      this.stage.append(frame)
    } catch {
      this.fail(record, '工具内容不可用，请检查文件是否完整。')
    }
  }

  show(tool) {
    const previous = this.active
    if (previous?.tool.id === tool.id) return
    if (previous) {
      // Save the reader's scroll position before display:none resets its viewport.
      this.call(previous, 'deactivate')
      previous.frame.hidden = true
    }
    let record = this.records.get(tool.id)
    if (record && record.ready) {
      // An interrupted navigation must never leave two visible tools.
      try {
        if (!record.frame.contentDocument) throw Error('不可访问')
      } catch {
        this.drop(record)
        record = null
      }
    }
    if (!record) return this.create(tool)
    this.active = record
    record.frame.hidden = !!record.error
    this.paint(record)
    if (!record.error) this.call(record, 'activate')
  }

  retry() {
    if (!this.active) return
    const tool = this.active.tool
    this.drop(this.active)
    this.show(tool)
  }
}
