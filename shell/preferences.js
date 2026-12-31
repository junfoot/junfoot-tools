'use strict'
function bindPreferences(host, catalog) {
  const byId = id => document.getElementById(id)
  const dialog = byId('preferences')
  const scope = byId('scope')
  const status = byId('dataStatus')
  const size = catalog.downloadBytes ? (catalog.downloadBytes/1e6).toFixed(1)+' MB' : ''
  byId('bytes').textContent=size
  const tip='四工具离线版 '+size+'，保存为 junfootTools.html'
  byId('offline').title=tip
  byId('offline').setAttribute('aria-label','下载四工具离线包 · '+tip)
  byId('offlineHelp').textContent=tip+'。'+(catalog.offline?'再次下载会保存原始离线包。':'点击顶栏的「离线版」即可下载。')+'请用浏览器打开文件。离线包包含地图原书正文、图表和注释，不包含山河纪读和你的本机记录。'
  const items = {
    posture: {local:['mf.studio.v2']},
    maoxuan: {local:['position','large','appearance'].map(key=>'junfoot:maoxuan:v1:'+key),session:['junfoot:maoxuan:v1:session']}
  }
  const choose=confirm=>{
    byId('manage').hidden=confirm
    byId('confirmClear').hidden=!confirm
  }
  byId('settings').onclick=()=>{
    status.textContent=''
    choose(false)
    host.call(host.active,'pause')
    dialog.showModal()
    dialog.scrollTop=0
  }
  dialog.onclose=()=>{
    if(!document.hidden)host.call(host.active,'resume')
    byId('settings').focus({preventScroll:true})
  }
  byId('reviewClear').onclick=()=>{
    byId('clearWarning').textContent='确认清除「'+scope.selectedOptions[0].textContent+'」？相关工具将重置，清除后无法恢复。其他站点数据不会被删除。'
    status.textContent=''
    choose(true)
    byId('cancelClear').focus()
  }
  byId('cancelClear').onclick=()=>{
    choose(false)
    byId('reviewClear').focus()
  }
  byId('erase').onclick=()=>{
    const ids=scope.value==='all'?Object.keys(items):[scope.value]
    const active=host.active?.tool
    const operations=[]
    try {
      for (const id of ids) {
        for (const [type,keys] of Object.entries(items[id])) {
          const storage=type==='local'?localStorage:sessionStorage
          for (const key of keys) {storage.getItem(key);operations.push({storage,key})}
        }
      }
      // Detach first so late progress saves cannot restore the removed keys.
      for(const id of ids)host.drop(host.records.get(id))
      for(const {storage,key} of operations)storage.removeItem(key)
      if(operations.some(({storage,key})=>storage.getItem(key)!=null))throw Error('retained')
      status.textContent='已清除所选数据。其他标签页如仍打开，可能再次写入记录。'
    } catch {
      status.textContent='浏览器限制了本机存储，未能确认全部清除。请检查浏览器的站点数据设置。'
    } finally {
      if(active && !host.active)host.show(active)
      choose(false)
      scope.focus()
    }
  }
}
