(()=>{
'use strict'
const $=s=>document.querySelector(s), storage='mf.studio.v2'
const all=[...upper,...lower,...extra,...newMoves], book=Object.fromEntries(all.map(e=>[e.id,e]))
// Older saved routines can reference moves which are no longer present.
const isMove=id=>typeof id==='string'&&Object.prototype.hasOwnProperty.call(book,id)
const moveList=items=>Array.isArray(items)?items.filter(isMove):[]
let persist=true
function loadPreferences(){
  let raw
  try {
    raw=JSON.parse(localStorage.getItem(storage))
  } catch {
    persist=false
  }
  const db=raw&&typeof raw==='object'&&!Array.isArray(raw)?raw:{}
  db.stars=moveList(db.stars)
  db.custom=moveList(db.custom)
  db.history=Array.isArray(db.history)?db.history.filter(row=>
    row&&isMove(row.id)&&Number.isFinite(row.sec)&&row.sec>=0&&
    typeof row.day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(row.day)
  ):[]
  db.speed=[1,.75,.5].includes(db.speed)?db.speed:1
  db.en=[1,'1',true].includes(db.en)?1:0
  db.sound=[1,'1',true].includes(db.sound)?1:0
  return db
}
let db=loadPreferences()
function save(data=db){
  try {
    localStorage.setItem(storage,JSON.stringify(data))
    persist=true
    return true
  } catch {
    if(persist)msg(L('当前无法保存本机进度。','Local storage is unavailable.'))
    persist=false
  }
}
let {en,stars,history,speed,sound}=db
const L=(a,b)=>en?b:a,T=a=>a[+en], pad=x=>String(x).padStart(2,'0'),clock=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60)), esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const areas={all:['全部','All'],neck:['颈部','Neck'],shoulder:['肩部','Shoulders'],back:['背部','Back'],chest:['胸与手臂','Chest & arms'],cardio:['心肺','Cardio'],core:['核心','Core'],hip:['髋部','Hips'],leg:['腿踝','Legs & ankles'],saved:['收藏','Favorites']}
const kinds={mobility:['活动度','Mobility'],control:['控制','Control'],strength:['力量','Strength'],stretch:['拉伸','Stretch'],balance:['平衡','Balance'],power:['爆发力','Power'],cardio:['有氧','Cardio']}
const presets=[
 {name:['全身舒展','Full-body flow'],list:['reach','W','rotate','hinge','squat','cat','bird','bridge']},
 {name:['久坐间歇','Desk break'],list:['chin','reach','rotate','cuff','W']},
 {name:['肩胛与上背','Shoulders & back'],list:['chin','wall','push','cuff','W','row','rotate']},
 {name:['核心与脊柱','Core & spine'],list:['rotate','hinge','cat','bird','bridge']},
 {name:['髋膝与脚踝','Hips, knees & ankles'],list:['hinge','squat','lunge','side','ankle','toes','calf','flexor','ham','bridge']},
 {name:['完整练习','Full collection'],list:['chin','reach','rotate','cuff','W','wall','push','row','hinge','squat','lunge','side','ankle','toes','calf','flexor','ham','cat','bird','bridge']},
 {name:['核心稳定与臀桥','Core stability'],list:['cat','bird','bridge','deadbug','side']},
 {name:['单脚平衡与提踵','Balance & calves'],list:['march','side','balance','calfraise','lunge']},
 {name:['工位起身活动','Desk & chair'],list:['chin','rotate','W','reach','sitstand']},
 {name:['靠墙练抬臂','Wall reach'],list:['rotate','wall','push','cuff','W','reach']},
 {name:['深蹲与脚踝活动','Ankle & squat'],list:['march','squat','ankle','squat','calf','kneeCalf']},
 {name:['屈髋与臀部发力','Hip hinge'],list:['march','bridge','hinge','bird','hinge']},
 {name:['弹力带划船与抗旋转','Band skills'],list:['rotate','reach','bandrow','pallof']}
]
const glyphs={
 play:'<path fill="currentColor" stroke-width="0" d="M6 4q0-2.4 2.1-1.2l13 7.8q1.8 1.3 0 2.7l-13 7.8Q6 22 6 20Z"/>',
 pause:'<path fill="currentColor" stroke="none" d="M5 4h5v16H5zM14 4h5v16h-5z"/>',
 next:'<path d="M18 5v14"/><path fill="currentColor" d="m6 6 8 6-8 6Z"/>',
 prev:'<path d="M6 5v14"/><path fill="currentColor" d="m18 6-8 6 8 6Z"/>',
 down:'<path d="m6 9 6 6 6-6"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',
 check:'<path d="m4 12 5 5L20 6"/>',add:'<path d="M5 12h14M12 5v14"/>',
 heart:'<path d="M20.8 5.4a5.55 5.55 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 1 0-7.8 7.8L12 21l8.8-7.8a5.5 5.5 0 0 0 0-7.8Z"/>',
 time:'<circle cx="12" cy="12" r="9"/><path d="M12 6.5v6l4 2"/>',
 fit:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',small:'<path d="M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5"/>',
 user:'<circle cx="12" cy="4" r="2.25"/><path d="M3 8q9 3 18 0m-12 2v4l-2 7m8-11v4l2 7m-8-7h6"/>',
 help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4 2.83q-1 .34-1 2M12 17h.02"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 home:'<circle cx="12" cy="12" r="9.6"/><path d="m10 8 6 4-6 4z" fill="currentColor"/>',
 log:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 3 3 5-5"/>',
 edit:'<path d="M4 6h4m4 0h8M4 12h10m4 0h2M4 18h2m4 0h10"/><circle cx="10" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="8" cy="18" r="2"/>',
 rotate:'<path d="M3 16a10 5 0 1 1 6 3.6M3 20v-4h4M9 8V5a3 3 0 0 1 6 0v3M12 6v8"/>',
 wind:'<path d="M3 8h9a3 3 0 1 0-3-3M2 12h17a2.6 2.6 0 1 0-2.6-2.6M4 16h10a3 3 0 1 1-3 3"/>',
 sound:'<path d="M3 9v6h4l5 5V4L7 9zM15 9q3 3 0 6m3-9q6 6 0 12"/>',
 mute:'<path d="M3 9v6h4l5 5V4L7 9zM16 9l6 6m-6 0 6-6"/>',
 reset:'<path d="M4 9a8.6 8.6 0 1 1 0 6M4 4v5h5"/>',
 zoom:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5M7 10.5h7m-3.5-3.5v7"/>',
 search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 book:'<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14"/>',
 bulb:'<path d="M9 17c0-3-4-3-4-8a7 7 0 1 1 14 0c0 5-4 5-4 8ZM10 21h4"/>',
 shield:'<path d="m12 2 8 3v7q0 6-8 10-8-4-8-10V5zM8 12l3 3 5-6"/>',
}
function ico(key,size=20){return '<svg class="icon" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+glyphs[key]+'</svg>'}
function btn(a,content,cl='',label='',attr=''){return '<button type="button" data-action="'+a+'" class="'+cl+'" '+(label?'aria-label="'+esc(label)+'" title="'+esc(label)+'"':'')+' '+attr+'>'+content+'</button>'}
const ib=(a,i,label,cl='iconBtn',attr='')=>btn(a,ico(i),cl,label,attr)
let plan=presets[0],idx=0,view='home',tab=0,sel=0,area='all',query='',zone='serratus',cam=19,draft=[],full=false,tipTimer
let phase='preview',run=false,ts=0,pre=0,demo=1.88,drag=null,complete=new Set(),elapsed=0,autoDemo=!matchMedia('(prefers-reduced-motion: reduce)').matches,voiceLast='',spent=0
let thumbCache={},currentModal='',focusRet=null
const cur=()=>book[plan.list[idx]],timing=window.AcademyTiming
const {seconds:secs,swap:hasSwap,study}=timing
const total=e=>timing.total(e,speed)
const duration=p=>Math.ceil(p.list.reduce((v,id,i)=>v+total(book[id])+(!i||study(book[id])||study(book[p.list[i-1]])?3:7),0))
const dur=p=>clock(duration(p))
const eCount=n=>L(n+' 个动作',n+(n===1?' move':' moves')),nCount=n=>L(n+' 次',n+(n===1?' rep':' reps'))
const dose=e=>study(e)?L('教学演示','Demo only'):e.mode==='duration'?clock(e.tempo):e.mode==='hold'?L('每侧 '+e.tempo+' 秒',e.tempo+'s / side'):e.mode==='split'?L('每侧 '+e.reps/2+' 次',e.reps/2+' reps / side'):e.id==='march'?L(e.reps+' 步',e.reps+' steps'):nCount(e.reps)
const pages={home:['跟练教室','Practice'],courses:['课程中心','Courses'],grid:['动作百科','Moves'],user:['人体图谱','Anatomy'],learn:['训练知识','Learn'],log:['练习记录','History']}
const compact={home:['跟练','Train'],courses:['课程','Plans'],grid:['动作','Moves'],user:['图谱','Body'],learn:['知识','Learn']}
const navIcons={home:'home',courses:'log',grid:'grid',user:'user',learn:'book'}
const customPlan=()=>db.custom?.length?{name:['我的课程','My routine'],list:db.custom}:null
let kind='all'
const msg=(t)=>{const x=$('#toast');x.innerText=t;x.className='show';clearTimeout(tipTimer);tipTimer=setTimeout(()=>x.className='',2400)}
function header(){
 const navigation=Object.keys(navIcons).map(id=>btn('page:'+id,ico(navIcons[id],19)+'<span class="long">'+T(pages[id])+'</span><span class="short">'+T(compact[id])+'</span>',view===id?'active':'',T(pages[id]))).join('')
 const lang='<div class="lang">'+btn('lang:0','中',en?'':'on','中文')+btn('lang:1','EN',en?'on':'','English')+'</div>'
 $('header').innerHTML='<div class="bar"><button class="brand" data-action="brandHome" aria-label="'+L('奶龙身体训练学院','Nailong Training Academy')+'"><img src="'+$('link[rel=icon]').href+'" alt=""><span class="long">'+L('奶龙身体训练学院','Nailong Academy')+'</span><span class="short">'+L('训练学院','Academy')+'</span></button><nav>'+navigation+'</nav><div class="tools">'+lang+
   ib('page:log','log',T(pages.log),'iconBtn'+(view==='log'?' active':''))+ib('help','help',L('使用与安全','Help & safety'))+'</div></div>'
 $('nav').setAttribute('aria-label',L('训练学院导航','Academy pages'))
 document.documentElement.lang=en?'en':'zh-Hans'
 $('header .active')?.setAttribute('aria-current','page')
 $('.lang .on')?.setAttribute('aria-pressed','true')
}
const heart=e=>ib('fav:'+e.id,'heart',stars.includes(e.id)?L('移出收藏','Remove favorite'):L('收藏','Favorite'),'heart iconBtn '+(stars.includes(e.id)?'liked':''),'aria-pressed="'+stars.includes(e.id)+'"')
const fig=(e,bg='')=>'<div class="thumb '+bg+'"><img alt="" data-fig="'+e.id+'"></div>'
let thumbCanvas
function thumbs(root=document){
 for(let im of root.querySelectorAll('img[data-fig]:not([src])')){
   const id=im.dataset.fig
   if(!thumbCache[id]){
     if(!thumbCanvas){
       thumbCanvas=document.createElement('canvas')
       thumbCanvas.width=340;thumbCanvas.height=252
     }
     frog(thumbCanvas,id,['rotate','row'].includes(id)?.82:.985,1,angles[id],true)
     thumbCache[id]=thumbCanvas.toDataURL('image/png')
   }
   im.src=thumbCache[id]
 }
}
const academy=createAcademy({L,T,btn,ico,fig,book,presets,thumbs,study,dose,dur,duration,eCount,modal,close,loadPlan,customPlan,changePage})
function render(){
 header();$('main').className=view
 if(view==='home')practice()
 if(view==='grid')library()
 if(view==='user')map()
 if(view==='log')logs()
 if(view==='courses')academy.coursePage()
 if(view==='learn')academy.learnPage()
 syncAnimation()
}
function progressText(){
 const guided=plan.list.filter(id=>!study(book[id])).length
 return guided?complete.size+' / '+guided+' '+L('完整跟播','full plays'):L('教学演示 · 不计记录','Demo · no log')
}
function practice(){
 // Replacing main also replaces the nodes covered by the display cache.
 token=''
 drag=null
 const e=cur()
 $('main').innerHTML='<div class="titleRow"><div class="planTitle">'+btn('plans',T(plan.name)+ico('down',24),'planName')+'<span>'+eCount(plan.list.length)+'</span><span>'+ico('time',17)+dur(plan)+'</span></div>'+btn('custom',ico('edit',18)+L('自定义课程','Build routine'),'outline')+'</div>'+
 '<div class="classroom"><section id="player" class="panel '+(full?'full':'')+'"><div class="scene"><canvas id="model" aria-label="'+T(e.name)+'" role="img"></canvas><div id="status"></div><div class="sceneBtns">'+ib('audio',sound?'sound':'mute',L('语音提示','Voice cues'),'glass','id="audio"')+ib('full',full?'small':'fit',L('专注模式','Focus mode'),'glass','id="fit"')+'</div><div id="big"></div><div id="cue"></div>'+btn('angle',ico('rotate',19)+'<span id="angleLabel">3D</span>','glass turn',L('切换视角，也可左右拖动奶龙','Cycle views or drag horizontally'))+'</div>'+
 '<div class="deck"><div class="seek"><b id="now"></b><input type="range" min="0" max="1000" step="1" value="0" id="track" aria-label="'+L('动作进度','Seek in exercise')+'"><span id="length"></span></div><div class="controls">'+btn('speed',speed+'×','speed',L('调节速度','Playback speed'))+'<div class="group">'+ib('prev','prev',L('上一动作','Previous exercise'),'iconBtn',idx?'':'disabled')+btn('play','','primary','', 'id="play"')+ib('next','next',L('下一动作','Next exercise'),'iconBtn',idx===plan.list.length-1?'disabled':'')+'</div>'+ib('reset','reset',L('重新演示','Reset demo'),'iconBtn')+'</div></div></section><section id="lesson" class="panel"></section></div>'+
 '<section id="queue"><div class="row"><h2>'+L('练习顺序','Routine')+'</h2><span class="count">'+progressText()+'</span></div><div id="strip">'+plan.list.map((id,i)=>btn('choose:'+i,'<div class="tileArt">'+fig(book[id])+'<span class="no '+(complete.has(i)?'done':'')+'">'+(complete.has(i)?ico('check',15):pad(i+1))+'</span></div><strong>'+T(book[id].name)+'</strong><small>'+dose(book[id])+' · '+clock(Math.ceil(total(book[id])))+'</small>','tile'+(i===idx?' current':''))).join('')+'</div></section>'+
 '<footer>'+btn('help',ico('shield',17)+L('跟练须知与安全提示','Practice & safety'))+'<span>Nailong Academy</span></footer>'
 lesson();thumbs();syncFocusMode();resize();update();ro?.disconnect();ro?.observe($('#model'))
 const strip=$('#strip'),tile=$('.tile.current')
 tile.setAttribute('aria-current','step')
 strip.scrollLeft=Math.max(0,tile.offsetLeft-strip.offsetLeft-strip.clientWidth/2+tile.clientWidth/2)
 $('#model').onpointerdown=ev=>{drag={x:ev.clientX,a:cam};ev.target.setPointerCapture(ev.pointerId)}
 $('#model').onpointermove=ev=>{if(drag){cam=(drag.a+(ev.clientX-drag.x)*.6+720)%360;draw()}}
 $('#model').onlostpointercapture=()=>drag=null
 $('#track').oninput=ev=>{pause();pre=0;skipFlag=true;phase='work';ts=Math.min(+ev.target.value/1000*total(e),total(e)-.025);update();draw()}
 syncAnimation()
}
function studyText(e){
 if(e.id==='swim')return L('仅限岸上学习。结伴前往有救生员的泳池，安全上岸后再使用设备。','Study on deck. Swim with a buddy at a lifeguarded pool. Put your device away until safely out.')
 if(e.id==='speedStand')return L('先熟练普通坐站。失稳或速度明显下降就停，不追赶示范。','Learn regular chair stands first. Stop if control or speed drops.')
 if(e.id==='bench')return L('先看路径。实际卧推需可靠保护架、合适的保护人员和指导，勿跟随画面匆忙举重。','Study the path. Use safeties, a competent spotter and coaching. Never rush to match the clip.')
 if(study(e))return L('技术示范，先确认器械稳固。实际练习按自身能力选择阻力和休息，不追赶画面。','Study the movement first. Check equipment and choose your own resistance, pace and rest.')
 if(['walk','bike'].includes(e.id))return L('画面仅示意节奏。注意周围环境，停稳后再操作设备。','The pace is illustrative. Keep your surroundings in view and stop safely before using your device.')
 return ''
}
// Two landmarks for teaching, not a measure of activation. Some phases share the same structure.
const phaseTargets={reach:[1,0],row:[1,0],cat:[1,0],bird:[2,0],squat:[2,1],goblet:[2,1],
  lunge:[0,2],press:[2,0],pushup:[0,2],wallpushup:[0,2],splitSquat:[2,1],deadbug:[0,2],
  carry:[0,2],sitstand:[1,0],kneeCalf:[1,0],bandrow:[2,1],walk:[1,0],swim:[2,1],speedStand:[1,0],
  toes:[0,0],side:[0,0],ham:[0,0],cuff:[0,0],latStretch:[1,0]}
function cycleLabels(e){
 switch(e.id){
  case 'bike':return [L('左脚下踩','Left downstroke'),L('左脚回程','Left recovery')]
  case 'swim':return [L('水下划臂','Underwater pull'),L('转体换气','Body roll')]
  case 'walk':return [L('摆臂迈步','Relaxed steps'),L('平稳呼吸','Steady breathing')]
  case 'carry':return [L('握稳负重','Steady grip'),L('稳定骨盆','Level pelvis')]
  default:return e.cues.map(T)
 }
}
function breakdown(e){
 const notes=phaseNotes[e.id],label=cycleLabels(e)
 const cards=[0,1].map(i=>{
   const target=e.muscles[phaseTargets[e.id]?.[i]??i]
   const map='<span class="phaseMap" aria-hidden="true">'+atlas([target[0]],target[0])+'</span>'
   return btn('studyPhase:'+i,map+'<span><strong>'+('0'+(i+1))+'　'+label[i]+'</strong><small>'+L('观察 ','Focus on ')+target[1+en]+'</small>'+notes[i*2+en]+'</span>','phaseNote')
 }).join('')
 const both=e.mode==='alternate'||hasSwap(e)
 return '<div class="breakdown"><p>'+T(e.purpose)+'</p><div class="sideTools">'+
  btn('repeatDemo',ico('play',16)+L('循环示范','Loop demo'),'link')+
  (both?btn('swapDemo',ico('rotate',16)+L('换侧看','Other side'),'link'):'')+
  '</div><small>'+L('点选阶段暂停看动作。切换到分解预览将结束当前动作的计时。','Select a phase to freeze the demo. Studying a phase ends this step’s timer.')+'</small>'+
  cards+
  '<p class="note">'+L('肌群标色为结构示意，不能据此测量发力大小。','Highlights show structures, not the amount of force.')+'</p></div>'
}
function phasePreview(v,swap=false){
 const e=cur(),side=swap?-state().side:state().side
 pause()
 if(phase!=='preview')reset()
 const ct=timing.cycles[e.id],len=ct||e.tempo
 const part=timing.hold(e)?[.075,.48]:e.id==='speedStand'?[.24,.63]:[.34,.72]
 const offset=side===1?0:e.mode==='alternate'?e.tempo:hasSwap(e)?secs(e)/2:0
 demo=(offset+part[+v]*len)/timing.rate(e,speed)+(offset&&hasSwap(e)?5:0)
 autoDemo=false
 token='';update();draw();syncAnimation()
 if($('#model').getBoundingClientRect().bottom<90)$('#player').scrollIntoView({block:'center'})
}
function highlight(s){
 if(tab!==3)return
 const phase=s.cn
 document.querySelectorAll('.phaseNote').forEach((b,i)=>{
   const active=!s.sw&&i===phase
   if(active!==b.classList.contains('now')){
     b.classList.toggle('now',active)
     b.setAttribute('aria-pressed',String(active))
   }
 })
}
function lesson(){
 const e=cur(),m=e.muscles,z=m[sel],zones=m.map(s=>s[0])
 let tags=[T(areas[e.region]),T(kinds[e.kind]),dose(e),T(e.equip)]
 const top='<div class="lessonTitle"><div><h1>'+T(e.name)+'</h1><div class="subname">'+e.name[1-en]+'</div></div>'+heart(e)+'</div><div class="tags">'+tags.map(t=>'<span>'+t+'</span>').join('')+'</div>'
 const tabs='<div class="tabs" role="group" aria-label="'+L('动作详情','Exercise details')+'">'+[L('动作要领','Steps'),L('肌肉解析','Muscles'),L('练习提示','Tips'),L('分解','Phases')].map((s,i)=>btn('tab:'+i,s,i===tab?'active':'')).join('')+'</div>'
 let mini='<div class="mini">'+btn('detail',atlas(zones,z[0])+ico('zoom',17),'atlasSmall',L('放大肌群图','Enlarge muscle map'))+
 '<div class="targets"><h2 class="subhead">'+(e.region==='cardio'?L('相关结构','Structures'):L('目标肌群','Target muscles'))+'</h2>'+m.map(([id,zh,eng],i)=>btn('muscle:'+i,'<i></i>'+[zh,eng][en],'target '+(i===sel?'targetActive':''))).join('')+'</div></div>'
 let focus='<div class="explain"><h2 class="subhead">'+z[1+en]+'</h2><small>'+z[2-en]+'</small><p>'+z[3+en]+'</p></div>'
 let tips=(ic,label,s)=>'<div class="tip"><h2 class="subhead">'+ico(ic,18)+label+'</h2><p>'+T(s)+'</p></div>'
 let body=tab===0?'<ol>'+e.steps.map((s,i)=>'<li><i>'+(i+1)+'</i><span>'+T(s)+'</span></li>').join('')+'</ol>'+mini:
 tab===1?mini+focus+'<p class="tissue">'+T(e.tissue)+'</p>'+btn('detail',ico('book',17)+L('查看图谱与资料','Anatomy & sources'),'link'):
 tab===3?breakdown(e):tips('wind',L('应该感受到','What to feel'),e.feel)+tips('shield',L('避免这些错误','Watch out for'),e.avoid)+tips('bulb',L('简化练法','Make it easier'),e.easy)+btn('detail',L('参考资料','References'),'link')
 $('#lesson').innerHTML=top+(studyText(e)?'<p class="safetyNote">'+studyText(e)+'</p>':'')+tabs+'<div class="lessonBody">'+body+'</div>'+academy.context(e.id)
 highlight(state())
 document.querySelectorAll('#lesson .tabs button,#lesson .target').forEach(b=>b.setAttribute('aria-pressed',String(b.matches('.active,.targetActive'))))
}
function detail(){
 const e=cur(),m=e.muscles
 modal('detail',T(e.name),'<p>'+T(e.purpose)+'</p><div class="deepMap">'+atlas(m.map(r=>r[0]),m[sel][0])+'</div><div class="labels">'+L('<span>正面</span><span>背面</span>','<span>Front</span><span>Back</span>')+'</div>'+note()+
 '<div class="muscleList">'+m.map((z,i)=>btn('detailMuscle:'+i,'<strong>'+z[1+en]+'</strong> <small>'+z[2-en]+'</small><p>'+z[3+en]+'</p>',sel===i?'chosen':'')).join('')+'</div><p>'+T(e.tissue)+'</p><h3>'+L('参考资料','Further reading')+'</h3><div class="refs">'+e.refs.map(([k,url])=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+k+'</a>').join('')+'</div>')
}
const note=()=>'<div class="note">'+L('颜色标示大致位置，深层结构以体表投影表示。颜色用于区分选择，不代表肌电或发力强度。心脏为内部器官，膈肌参与呼吸。','Highlights mark approximate locations. Deep structures are projected onto the surface. Color indicates selection, not activation.')+'</div>'
function modal(type,title,body){
 const m=$('#modal');if(!m.open)focusRet=document.activeElement
 let y=currentModal===type?m.scrollTop:0
 currentModal=type
 m.innerHTML='<div class="modalHead"><h2 id="modalTitle">'+title+'</h2>'+ib('close','x',L('关闭','Close'))+'</div><div class="modalBody">'+body+'</div>'
 m.setAttribute('aria-labelledby','modalTitle')
 if(!m.open)m.showModal()
 m.querySelectorAll('.choices button,.muscleList button,.planList button').forEach(b=>b.setAttribute('aria-pressed',String(b.classList.contains('chosen'))))
 m.scrollTop=y
 syncAnimation()
}
function close(){if($('#modal').open)$('#modal').close();currentModal=''}
function pick(){
 const ps=db.custom?.length?presets.concat({name:['我的课程','My routine'],list:db.custom}):presets
 const cards=ps.map((p,i)=>{
   const selected=p.name[0]===plan.name[0]
   const cover=fig(book[p.list[0]])
   const summary='<div><b>'+T(p.name)+'</b><span>'+eCount(p.list.length)+' · '+dur(p)+'</span></div>'
   return btn('plan:'+i,cover+summary+(selected?ico('check'):''),selected?'chosen':'')
 })
 modal('plans',L('选择课程','Choose routine'),btn('catalog',ico('book',17)+L('查看全部课程与专项','Browse all courses'),'link')+'<div class="planList">'+cards.join('')+'</div><p class="note">'+L('时长含开始准备、换边和动作间休息。切换课程会结束当前跟练，已完成的动作会保留在记录里。','Times include prep, side switches and breaks. Changing routines ends this session. Completed exercises stay in History.')+'</p>')
 thumbs($('#modal'))
}
function custom(openOrder=false){
 const order='<details id="draftOrder"'+(openOrder?' open':'')+'><summary>'+L('调整顺序与重复动作','Reorder or repeat moves')+'</summary>'+
    draft.map((id,i)=>'<div class="editLine"><b>'+pad(i+1)+' '+T(book[id].name)+'</b>'+
      btn('earlier:'+i,'↑','outline',L('上移','Move up'),i?'':'disabled')+
      btn('later:'+i,'↓','outline',L('下移','Move down'),i<draft.length-1?'':'disabled')+
      ib('repeatStep:'+i,'add',L('重复此动作','Repeat exercise'))+
      ib('removeStep:'+i,'x',L('移除此项','Remove this step'))+'</div>').join('')+'</details>'
 modal('custom',L('自定义课程','Build a routine'),'<div class="row"><span>'+eCount(draft.length)+' · '+(draft.length?dur({list:draft}):'00:00')+'</span>'+btn('cleardraft',L('清空','Clear'),'link')+'</div><p class="note">'+L('按点击顺序加入，再点移除最后一项。保存后替换上次自定义课程。','Tap in practice order. Tap again to remove the last occurrence. Saving replaces your previous custom routine.')+'</p>'+order+'<div class="choices">'+all.map(e=>btn('draft:'+e.id,'<i>'+(draft.includes(e.id)?(draft.filter(id=>id===e.id).length>1?'×'+draft.filter(id=>id===e.id).length:draft.indexOf(e.id)+1):ico('add',15))+'</i>'+T(e.name),draft.includes(e.id)?'chosen':'')).join('')+'</div><div class="sticky">'+btn('adopt',L('保存并载入','Save & load'),'primary wide','',draft.length?'':'disabled')+'</div>')
}
function help(){
 modal('help',L('跟练须知','Practice guide'),'<div class="guide">'+[
 [L('先确认安全条件','Check safety first'),L('适用于一般健康成年人。技术示范用于学习路线，不按画面抢举器械。练习中出现疼痛或头晕请停止；胸痛、异常气短或濒晕等紧急症状请立即停止并寻求紧急帮助。','For generally healthy adults. Study technique without racing the animation. Stop for pain or dizziness. For chest pain, unusual shortness of breath or near-fainting stop immediately and seek emergency help.')],
 [L('先看一遍，再开始','Preview before starting'),L('预览和标有教学演示的步骤不记入跟播记录。选择队列中的动作只会预览，可从所选项开始。左右拖动奶龙可换视角。点击开始跟练后有 3 秒准备，动作之间休息 7 秒。暂停后可拖进度条分解动作。','The looping preview does not log progress. Drag Nailong to rotate. Start with 3 seconds of prep and 7 seconds between exercises. Pause and scrub to study a movement.')],
 [L('节奏与左右侧','Pace and sides'),L('左右均指你自己的身体。交替动作每侧各算一次。分侧练习留出 5 秒换边。语音可在右上角开启，使用设备支持的声音。调速会改变按次跟练与技术示范的时长，定时保持、有氧计时和休息不变。','Left and right refer to your own body. Each side counts as one alternating rep. Separate sets allow 5 seconds to switch. Enable speech at the top right if supported. Speed affects reps and technique clips, not timed holds, endurance timers or breaks.')],
 [L('按自己的范围练习','Choose your own range'),L('先轻松走动 5–10 分钟。用稳固的墙面和防滑垫。奶龙的身体比例和关节轨迹是教学示意，练到温和牵拉或可控用力即可。每个动作的次数和时间都是入门示例。','Warm up with 5–10 minutes of easy walking. Use a stable wall and non-slip mat. These stylized movements and doses are examples. Keep the effort controlled and the stretch gentle.')],
 [L('什么时候停下','When to stop'),L('出现疼痛、关节夹挤、麻木、无力或头晕时停止。近期受伤、手术后或活动明显受限请先咨询专业人员。持续或加重的不适需要就医。','Stop for pain, pinching, numbness, weakness or dizziness. Get individualized advice after injury or surgery, or if movement is severely restricted. Seek medical care for persistent or worsening symptoms.')],
 [L('关于教学内容','About the lessons'),L('肌肉图谱用于认识动作和相关组织，无法诊断体态问题或测量实际力量。每个动作的肌肉解析中附有资料。收藏和练习记录仅存于本浏览器。','The anatomy map explains movement, without diagnosing posture or measuring force. Open the muscle details for sources. Favorites and progress are stored in this browser only.')]
 ].map(([t,s])=>'<h3>'+t+'</h3><p>'+s+'</p>').join('')+'<div class="refs"><a target="_blank" rel="noopener noreferrer" href="https://www.heart.org/en/health-topics/heart-attack/warning-signs-of-a-heart-attack">AHA · Warning signs</a><a target="_blank" rel="noopener" href="https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/stretching/art-20546848">Mayo Clinic · Stretching</a><a target="_blank" rel="noopener" href="https://pubmed.ncbi.nlm.nih.gov/39614059/">Sports Medicine · Flexibility</a><a target="_blank" rel="noopener" href="https://pubmed.ncbi.nlm.nih.gov/38834878/">Sports Medicine – Open · Posture</a></div></div>')
}
function library(){
 $('main').innerHTML='<div class="titleRow"><h1>'+T(pages.grid)+'</h1>'+btn('custom',ico('edit',18)+L('自定义课程','Build routine'),'outline')+'</div><div class="filter"><div class="chips">'+Object.keys(areas).map(k=>btn('filter:'+k,(k==='saved'?ico('heart',16):'')+T(areas[k]),area===k?'on':'')).join('')+'</div><div class="filters"><select id="kind" aria-label="'+L('动作类型','Movement type')+'">'+Object.entries({all:['所有类型','All types'],...kinds}).map(([k,name])=>'<option value="'+k+'"'+(kind===k?' selected':'')+'>'+T(name)+'</option>').join('')+'</select><label class="search">'+ico('search',18)+'<input type="search" value="'+esc(query)+'" placeholder="'+L('搜索动作或肌肉','Exercise or muscle')+'"></label></div></div><div id="cards"></div>'
 $('.search input').setAttribute('aria-label',L('搜索动作或肌肉','Search exercises or muscles'))
 syncChoices()
 $('#kind').onchange=ev=>{kind=ev.target.value;results()}
 $('.search input').oninput=ev=>{query=ev.target.value;results()};results()
}
function results(){
 let list=all.filter(e=>(kind==='all'||e.kind===kind)&&(area==='all'||e.region===area||area==='saved'&&stars.includes(e.id))&&[...e.name,...e.muscles.flat(),...e.equip,...areas[e.region],...kinds[e.kind]].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 $('#cards').innerHTML=list.map(e=>'<article class="panel">'+btn('single:'+e.id,fig(e)+'<div class="cardText"><b>'+T(e.name)+'</b><small>'+e.name[1-en]+'</small><div>'+T(kinds[e.kind])+' · '+dose(e)+' · '+T(e.equip)+'</div></div>','cardBtn')+heart(e)+'</article>').join('')||'<p class="empty">'+(area==='saved'?L('点动作旁的爱心即可收藏。','Tap the heart beside an exercise to save it.'):L('没有匹配的动作，试试其他关键词。','No matches. Try another search.'))+'</p>'
 thumbs()
}
let regions={}
for(const e of all)for(const [id,zh,an,cz,ce] of e.muscles){if(!regions[id])regions[id]={name:[zh,an],ex:[]};regions[id].ex.push([e,cz,ce])}
regions.traps.name=['斜方肌中下束','Middle & lower trapezius']
regions.abs.name=['腹肌群','Abdominals']
function syncChoices(){
 document.querySelectorAll('.chips button').forEach(b=>b.setAttribute('aria-pressed',String(b.classList.contains('on'))))
}
function map(){
 let z=regions[zone]
 $('main').innerHTML='<div class="titleRow"><h1>'+T(pages.user)+'</h1>'+btn('trackType:system',ico('book',18)+L('身体系统','Body systems'),'outline')+'</div><div class="maps"><section class="panel anatomy"><h2 class="subhead">'+L('点选肌群，查找对应动作','Select a region to find exercises')+'</h2><div id="atlas">'+atlas([zone],zone)+'</div><div class="labels">'+L('<span>正面</span><span>背面</span>','<span>Front</span><span>Back</span>')+'</div>'+note()+'</section><section><div class="chips">'+Object.entries(regions).map(([id,{name}])=>btn('zone:'+id,T(name),zone===id?'on':'')).join('')+'</div><div class="panel detail"><h2>'+T(z.name)+'</h2><small>'+z.name[1-en]+'</small>'+z.ex.map(([e,zh,eng])=>btn('single:'+e.id,fig(e)+'<div><b>'+T(e.name)+'</b><p>'+[zh,eng][en]+'</p></div>'+ico('home',24),'match')).join('')+'</div></section></div>'
 thumbs()
 syncChoices()
}
function logs(){
 const days=new Map()
 let elapsedSeconds=0
 for(const row of history){
   if(!days.has(row.day))days.set(row.day,[])
   days.get(row.day).push(row)
   elapsedSeconds+=row.sec
 }
 const stats=[[days.size,L('练习天数','Days')],[history.length,L('完整跟播','Full plays')],[clock(elapsedSeconds),L('跟练时长','Active time')]]
 const journal=history.length?[...days].map(([day,rows])=>
   '<h2 class="subhead">'+day+'</h2>'+rows.map(o=>btn('single:'+o.id,ico('check')+'<b>'+T(book[o.id].name)+'</b><span>'+clock(o.sec)+'</span>','logRow')).join('')
 ).join(''):'<div class="empty"><img src="'+finishArt+'" alt=""><h2>'+
   L('完成第一个动作，留下练习记录','Finish one exercise to start your history')+'</h2>'+
   btn('page:home',L('回到跟练教室','Go to practice'),'primary')+'</div>'
 $('main').innerHTML='<div class="titleRow"><h1>'+T(pages.log)+'</h1></div>'+
   '<div class="stats panel">'+stats.map(([v,k])=>'<div><b>'+v+'</b>'+k+'</div>').join('')+'</div>'+
   '<div class="journal panel">'+journal+'</div><footer>'+
   L('只记录完整跟播的动作与时长，不代表实际运动量。教学演示不计入记录。','Only unskipped guided plays are logged. Demos do not count. Actual effort is not measured.')+
   (history.length?btn('erase',L('清除记录','Clear history'),'link'):'')+'</footer>'+
   '<section class="dataSettings panel"><h2>'+L('本机数据','Local data')+'</h2><p class="note">'+
   L('练习记录、收藏、自定义课程和偏好保存在本机浏览器中，不会自动过期。共用设备时，其他使用者也可能看到。清除浏览器数据也会删除这些内容。',
     'This browser stores your history, favorites, routine and preferences without an expiry date. Others sharing this browser may see them. Clearing browser data also removes them.')+
   '</p><p class="note">'+L('语音只朗读口令，无需麦克风。声音由浏览器或系统提供，部分语音可能需要联网。跟练时会尝试保持屏幕常亮，暂停或离开即释放。',
     'Voice cues use browser or system speech, with no microphone. Some voices may require a network connection. Screen wake lock is requested during practice and released on pause or exit.')+'</p>'+btn('eraseAll',L('清除本机全部训练学院数据','Clear all studio data'),'outline')+'</section>'
}
function clearStudio(){
 try { localStorage.removeItem(storage) }
 catch {
   modal('error',L('清除失败','Unable to clear data'),'<p>'+L('浏览器限制了本机存储访问。请检查浏览器设置。','This browser restricted access to local storage. Check browser settings.')+'</p>')
   return
 }
 close()
 db={en:0,stars:[],history:[],speed:1,sound:0,custom:[]}
 ;({en,stars,history,speed,sound}=db)
 persist=true
 plan=presets[0]
 idx=0
 tab=0
 draft=[]
 elapsed=0
 complete.clear()
 reset()
 render()
 msg('已清除本机训练学院数据。')
}

let credited=0,skipFlag=false,lastT=performance.now(),lastFrame=0,token='',lock=null
const supportsVoice=('speechSynthesis'in window)&&('SpeechSynthesisUtterance'in window)
function speak(s){
 if(!sound||!supportsVoice||!s)return
 try{speechSynthesis.cancel();let a=new SpeechSynthesisUtterance(s);a.lang=L('zh-CN','en-US');a.rate=1.05;speechSynthesis.speak(a)}catch{}
}
function stopvoice(){if(supportsVoice)speechSynthesis.cancel();voiceLast=''}
let wakeGeneration=0, wakeNotice=false, activeTool=true, frameId=null
function warnNoLock(){
 if(wakeNotice)return
 wakeNotice=true
 msg(L('无法保持屏幕常亮，练习时请留意自动锁屏。','Keep an eye on auto-lock. Screen wake lock is unavailable.'))
}
async function awake(){
 if(!navigator.wakeLock)return warnNoLock()
  const policy=document.permissionsPolicy||document.featurePolicy
  if(window!==window.top&&policy?.allowsFeature?.('screen-wake-lock')===false)return warnNoLock()
 const generation=++wakeGeneration
 try{
   const granted=await navigator.wakeLock.request('screen')
   // A grant may arrive after pause, a route change, or a second play request.
   if(generation!==wakeGeneration||!run||!activeTool||document.hidden){
     await granted.release()
     return
   }
   lock=granted
   granted.addEventListener('release',()=>{
     if(lock===granted){
       lock=null
       if(run&&!document.hidden)warnNoLock()
     }
   })
 }catch{
   if(generation===wakeGeneration&&run)warnNoLock()
 }
}
function pause(){
 run=false
 stopvoice()
 ++wakeGeneration
 const oldLock=lock
 lock=null
 oldLock?.release().catch(()=>{})
 lastT=performance.now()
 syncAnimation()
}
function syncAnimation(resume=true){
 const shouldPaint=activeTool&&!document.hidden&&view==='home'&&!$('#modal').open&&
   (run||(phase==='preview'&&autoDemo))
 if(shouldPaint&&frameId===null){
   if(resume)lastT=performance.now()
   frameId=requestAnimationFrame(frame)
 }else if(!shouldPaint&&frameId!==null){
   cancelAnimationFrame(frameId)
   frameId=null
 }
}
function leaveTool(){
 activeTool=false
 pause()
 update()
}
function activateTool(){
 activeTool=true
 resize()
 syncAnimation()
}
window.addEventListener('leaveTool',leaveTool)
window.addEventListener('activateTool',activateTool)
window.addEventListener('pagehide',leaveTool)
window.addEventListener('pageshow',ev=>{if(ev.persisted&&!window.frameElement?.hidden)activateTool()})
function reset(){credited=0;ts=0;pre=0;phase='preview';demo=1.9;spent=0;skipFlag=false;sel=0;cam=angles[cur().id];lastT=performance.now();voiceLast='';token='';autoDemo=!matchMedia('(prefers-reduced-motion: reduce)').matches}
function jump(i){if(i<0||i>=plan.list.length)return;pause();idx=i;if(study(cur()))full=false;reset();practice()}
function loadPlan(p){close();pause();plan=p;idx=0;view='home';tab=0;complete.clear();elapsed=0;reset();render();window.scrollTo(0,0)}
function changePage(next){if(view!==next){pause();view=next;full=false;document.body.classList.remove('fullscreen');if(next==='grid'){query='';area='all';kind='all'}render();window.scrollTo(0,0)}}
function toggle(){
 if(!activeTool||document.hidden)return
 if(run){pause();update();return}
 if(phase==='preview'||phase==='done'){
   if(phase==='done'){complete.clear();idx=0;reset();elapsed=0;practice()}
   ts=0;phase='prep';pre=3;spent=0;skipFlag=false;voiceLast=''
 }
 run=true;lastT=performance.now();awake();update();draw();syncAnimation()
}
function state(){
 const e=cur(),pv=phase==='preview'
 const {rep,side,sw,part,f,cn:repCue,left}=timing.sample(e,pv?demo:ts,speed)
 let value=motionValue(e.id,e.mode,f,part),direction=''
 const cyclic=timing.cycles[e.id],cn=cyclic?Number(value>=.5):repCue
 // Keep a readable cue during fast cycles. Frozen frames identify the precise teaching phase.
 let cue=cyclic&&pv&&!autoDemo?cycleLabels(e)[cn]:T(e.cues[cyclic?0:cn])
 if(hasSwap(e)||e.mode==='alternate'){
   const first=side===1
   direction=first?L('左侧','Left'):L('右侧','Right')
   if(['bird','deadbug'].includes(e.id))direction=first?L('右手 · 左腿','R arm · L leg'):L('左手 · 右腿','L arm · R leg')
   if(['ankle','ham','splitSquat'].includes(e.id))direction=first?L('左脚在前','Left forward'):L('右脚在前','Right forward')
   if(['flexor','calf','kneeCalf'].includes(e.id))direction=first?L('左脚在后','Left back'):L('右脚在后','Right back')
   if(e.id==='balance')direction=first?L('抬左脚','Lift left'):L('抬右脚','Lift right')
   if(e.id==='pallof')direction=first?L('锚点在左','Anchor left'):L('锚点在右','Anchor right')
   if(e.id==='chestStretch')direction=first?L('左臂扶门','Left arm'):L('右臂扶门','Right arm')
 }
 if(timing.hold(e)&&f>=.9)cue=L('慢慢收回','Ease back')
 if(!pv&&phase==='prep'){cue=L('准备','Get ready');value=0;direction=''}
 if(sw){cue=L('换边准备','Change sides');direction='';value=0}
 return {value,side,cue,direction,sw,rep,pv,cn,remaining:sw?left:Math.ceil(pre),f,left}
}
function resize(){
 const c=$('#model');if(!c)return
 const b=c.getBoundingClientRect(),k=Math.min(2.1,1090/Math.max(b.width,1),720/Math.max(b.height,1))
 c.width=Math.round(b.width*k);c.height=Math.round(b.height*k);draw()
}
function draw(){
 const c=$('#model');if(!c||!c.width||!c.height)return
 const e=cur(),s=state();frog(c,e.id,s.value,s.side,cam)
 const a=Math.round((cam+720)%360)
 $('#angleLabel').textContent= a===0?L('正面','Front'):a===90?L('侧面','Side'):a===180?L('背面','Back'):a===270?L('侧面','Side'):'3D'
}
const put=(s,v)=>{let el=$(s);if(el&&el.innerHTML!==v)el.innerHTML=v}
function update(){
 if(view!=='home')return
 const e=cur(),s=state(),prep=phase==='prep',preview=s.pv,tt=total(e),x=preview?0:ts
 highlight(s)
 let stateName=preview?L('动作预览','Preview'):phase==='done'?L('已结束','Finished'):!run?L('已暂停','Paused'):prep?L('准备中','Prepare'):s.sw?L('换边','Switch'):study(e)?L('示范中','Demo'):timing.timed(e)?clock(s.left):(s.rep+1)+' / '+e.reps+(e.id==='march'?L(' 步',' steps'):L(' 次',' reps'))
 let key=[idx,en,stateName,s.cue,s.direction,s.remaining,run,phase,s.rep,sound,full,preview&&autoDemo].join()
 if(token!==key){
   token=key
   $('#fit').setAttribute('aria-pressed',String(full))
   $('#audio').setAttribute('aria-pressed',String(Boolean(sound)))
   put('#status','<b>'+pad(idx+1)+' <em>/ '+pad(plan.list.length)+'</em></b><span>'+stateName+'</span>'+(preview?btn('stopDemo',ico(autoDemo?'pause':'play',14),'demoBtn',autoDemo?L('暂停预览','Pause preview'):L('继续预览','Resume preview')):''))
   put('#play',ico(run?'pause':'play',21)+(run?L('暂停','Pause'):preview?study(e)?L('看示范','Watch'):idx?L('从此练','Start here'):L('开始跟练','Start'):phase==='done'?L('再练一轮','Replay'):L('继续','Resume')))
   put('#cue',prep||s.sw?'<span>'+T(e.name)+'</span>':(s.direction?'<strong>'+s.direction+'</strong>':'')+ico('wind',19)+'<span>'+s.cue+'</span>')
   put('#big',prep||s.sw?'<div><b>'+s.remaining+'</b><span>'+(s.sw?s.cue:pre>3?L('休息','Rest'):L('准备','Ready'))+'</span>'+btn('skip',L('跳过','Skip'),'glass')+'</div>':'')
   $('#big').classList.toggle('visible',prep||s.sw)
   if(run&&sound&&(!timing.cycles[e.id]||prep||voiceLast!==idx+'-cycle')&&(e.id!=='march'||prep||s.rep%3===0&&s.cn===0)){
     let code=timing.cycles[e.id]&&!prep?idx+'-cycle':[idx,s.rep,s.cn,prep,s.sw,s.cue].join()
     if(voiceLast!==code){voiceLast=code;speak(prep?T(e.name):s.sw?s.cue:(s.cn===0&&s.direction?s.direction+' ':'')+s.cue)}
   }
 }
 const range=$('#track');range.value=1000*x/tt;range.style.setProperty('--fill',(x/tt*100)+'%')
 const now=clock(Math.floor(x)),length=clock(Math.ceil(tt))
 if($('#now').textContent!==now||$('#length').textContent!==length){
   put('#now',now);put('#length',length)
   range.setAttribute('aria-valuetext',now+' / '+length)
 }
}
function finishSet(){
 let e=cur()
 if(!study(e)&&!skipFlag&&credited>=secs(e)-.48){
   complete.add(idx)
   const d=new Date()
   history.unshift({id:e.id,day:d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate()),sec:Math.round(spent)})
   db.history=history;save()
 }
 if(idx+1<plan.list.length){
   idx++;reset();if(study(cur())||study(e)){pause();full=false;practice();msg(L('请先阅读下一项要点，再自行开始。','Read the next exercise before starting.'));return}phase='prep';pre=7;practice();return
 }
 pause();phase='done';ts=total(e);if(full)focusMode()
 practice()
 modal('success',L('本轮结束','Session finished'),'<div class="finish"><img src="'+finishArt+'" alt=""><h2>'+L('本轮播放结束','Playback finished')+'</h2><p>'+progressText()+(plan.list.every(id=>study(book[id]))?'':' · '+L('跟播时间 ','Guided time ')+clock(elapsed))+'</p><p class="note">'+L('记录仅表示完整跟播。预览、跳过与技术示范不计入，不衡量实际动作质量。','Only unskipped guided plays count. Demos do not count. Technique is not assessed.')+'</p>'+btn('again',L('再练一轮','Go again'),'primary')+btn('history',L('查看记录','View history'),'outline')+'</div>')
}
function frame(now){
 frameId=null
 let dt=Math.max(0,(now-lastT)/1000);lastT=now
 if(view==='home'&&!document.hidden&&!$('#modal').open){
   let e=cur()
   if(run){
     if(dt>3){
       pause();update();msg(L('画面中断，跟练已暂停。','Paused after a display interruption.'));return
     }
     if(phase==='prep'){
       pre-=dt
       if(pre<=0){dt=-pre;phase='work';pre=0}
     }
     if(phase==='work'){
       const end=total(e),next=Math.min(end,ts+dt)
       if(!study(e)){
         // Count only the active part of a frame spanning a side change or the end.
         const mid=(end-5)/2
         const rest=hasSwap(e)?Math.max(0,Math.min(next,mid+5)-Math.max(ts,mid)):0
         const active=Math.max(0,next-ts-rest)
         elapsed+=active;spent+=active;credited+=active*timing.rate(e,speed)
       }
       ts=next
       if(ts>=end)finishSet()
     }
   }else if(phase==='preview'&&autoDemo&&!drag){
     demo=(demo+Math.min(.22,dt))%(hasSwap(e)||e.mode==='alternate'?total(e):timing.period(e)/timing.rate(e,speed))
   }
   if(now-lastFrame>=40&&(run||phase==='preview'&&autoDemo)){
     lastFrame=now;update();if(phase!=='prep')draw()
   }
 }
 // A completed set may have scheduled the next scene or opened a dialog.
 syncAnimation(false)
}
function syncFocusMode(){
 document.body.classList.toggle('fullscreen',full)
 $('#player').classList.toggle('full',full)
 for(const el of document.querySelectorAll('header,main>.titleRow,#lesson,#queue,main>footer'))el.inert=full
 const fit=$('#fit'),label=full?L('退出专注','Exit focus'):L('专注模式','Focus mode')
 fit.innerHTML=ico(full?'small':'fit')+(full?'<span>'+label+'</span>':'')
 fit.title=label;fit.setAttribute('aria-label',label)
}
function focusMode(){
 full=!full;syncFocusMode();token='';resize();update()
 $('#fit').focus({preventScroll:true})
}
function rotateCam(){let views=[angles[cur().id],0,90,180,270];cam=views[(views.indexOf(cam)+1)%views.length];draw()}
function act(a,v){
 switch(a){
 case 'brandHome':changePage('home');break
 case 'page':if(view==='learn'&&v==='learn'){academy.resetLesson();academy.learnPage();window.scrollTo(0,0)}else changePage(v);break
 case 'lang':en=Number(v);db.en=en;save();stopvoice();token='';render();break
 case 'fav':stars=stars.includes(v)?stars.filter(id=>id!==v):stars.concat(v);db.stars=stars;save();if(view==='home')lesson();else results();break
 case 'tab':tab=+v;lesson();break
 case 'muscle':sel=+v;tab=1;lesson();break
 case 'detailMuscle':sel=+v;lesson();detail();break
 case 'angle':rotateCam();break
 case 'full':focusMode();break
 case 'play':toggle();break
 case 'stopDemo':autoDemo=!autoDemo;token='';update();draw();syncAnimation();break
 case 'audio':
   if(!supportsVoice){msg(L('此浏览器不支持语音，请跟随文字提示。','Speech unavailable. Follow the on-screen cues.'));break}
   sound=1-sound;$('#audio').setAttribute('aria-pressed',String(Boolean(sound)));$('#audio').innerHTML=ico(sound?'sound':'mute');db.sound=sound;save();stopvoice();if(sound)speak(L('语音已开启','Voice cues on'));msg(sound?L('语音提示已开启','Voice cues on'):L('语音提示已关闭','Voice cues off'));break
 case 'speed':{
   const speeds=[1,.75,.5],old=speed;speed=speeds[(speeds.indexOf(speed)+1)%speeds.length]
   let e=cur(),convert=x=>timing.convert(e,x,old,speed)
   ts=convert(ts);demo=convert(demo);db.speed=speed;save();token='';practice();msg(timing.timed(e)&&!study(e)?L('保持与有氧计时不随倍速改变。','Hold and endurance timers stay fixed.'):L('跟练速度 ','Speed ')+speed+'×');break
 }
 case 'prev':jump(idx-1);break
 case 'next':jump(idx+1);break
 case 'choose':jump(+v);break
 case 'reset':jump(idx);break
 case 'skip':if(phase==='prep'){phase='work';pre=0}else if(state().sw)ts=secs(cur())/timing.rate(cur(),speed)/2+5;update();draw();break
 case 'plans':pick();break
 case 'catalog':close();changePage('courses');break
 case 'plan':loadPlan(presets[+v]||{name:['我的课程','My routine'],list:db.custom});break
 case 'custom':draft=[...(db.custom.length?db.custom:plan.list)];custom();break
 case 'cleardraft':draft=[];custom();break
 case 'draft':
   if(draft.includes(v))draft.splice(draft.lastIndexOf(v),1)
   else draft.push(v)
   custom();break
 case 'earlier':case 'later':case 'repeatStep':case 'removeStep':{
   const i=+v
   if(a==='removeStep')draft.splice(i,1)
   else if(a==='repeatStep')draft.splice(i,0,draft[i])
   else draft.splice(i+(a==='earlier'?-1:1),0,draft.splice(i,1)[0])
   custom(true);break
 }
 case 'adopt':if(draft.length){db.custom=[...draft];save();loadPlan({name:['我的课程','My routine'],list:db.custom})}break
 case 'single':
   if(view==='learn'){
     const e=book[v]
     modal('peek',T(e.name),fig(e)+'<p>'+T(e.purpose)+'</p><p class="note">'+T(e.equip)+' · '+dose(e)+'</p><p>'+T(e.avoid)+'</p><p class="note">'+
       L('进入单项练习会替换当前队列。关闭此页可继续阅读或返回原课堂。','Opening a single exercise replaces the queue. Close to keep your current class.')+'</p>'+
       btn('replace:'+v,L('进入单项演示','Open exercise'),'primary wide'))
     thumbs($('#modal'))
   }else loadPlan({name:['单项练习','Single exercise'],list:[v]})
   break
 case 'replace':loadPlan({name:['单项练习','Single exercise'],list:[v]});break
 case 'filter':area=v;library();break
 case 'zone':if(regions[v]){zone=v;map()}break
 case 'studyPhase':phasePreview(v);break
 case 'swapDemo':phasePreview(state().cn,true);break
 case 'repeatDemo':pause();reset();autoDemo=true;update();draw();syncAnimation();break
 case 'detail':detail();break
 case 'help':help();break
 case 'close':close();break
 case 'again':close();toggle();break
 case 'history':close();changePage('log');break
 case 'erase':modal('erase',L('清除本机的练习记录？','Clear practice history?'),'<p>'+L('删除后无法恢复，收藏和自定义课程会保留。','This cannot be undone. Favorites and your routine are kept.')+'</p>'+btn('clear',L('确认清除','Clear history'),'primary')+btn('close',L('取消','Cancel'),'outline'));break
 case 'eraseAll':
   modal('eraseAll',L('清除全部训练学院数据？','Clear all studio data?'),
     '<p>'+L('练习记录、收藏和自定义课程将永久删除，偏好恢复默认。其他工具的数据会保留。',
       'History, favorites and your routine will be permanently deleted. Studio preferences will reset. Other tools are unaffected.')+'</p>'+
     btn('close',L('取消','Cancel'),'outline')+btn('clearAll',L('确认清除','Clear all'),'primary'))
   break
 case 'clearAll':clearStudio();break
 case 'clear':
   if(!save({...db,history:[]})){
      modal('error',L('清除失败','Unable to clear data'),'<p>'+L('无法写入本机，请检查浏览器存储权限。原记录已保留。','Storage unavailable. The history has been kept.')+'</p>')
      break
   }
   history=[];complete.clear();db.history=history;close();logs();break
 default:academy.act(a,v)
 }
}
document.addEventListener('click',ev=>{
 let b=ev.target.closest('[data-action]')
 if(!b){const z=ev.target.closest('#atlas [data-zone]');if(z)act('zone',z.dataset.zone);return}
 const [a,v]=b.dataset.action.split(':')
 if(run&&['detail','help','plans','custom','system','principle'].includes(a)){pause();update()}
 const restore=document.activeElement===b
 act(a,v)
 // Rebuilding a selection, dialogue or toolbar must not drop keyboard focus.
 if(restore&&!b.isConnected){
   const root=$('#modal').open?$('#modal'):document
   const next=[...root.querySelectorAll('[data-action]')].find(el=>el.dataset.action===b.dataset.action&&!el.disabled)
   const fallback=$('#modal').open?$('#modal button'):a==='page'?$('nav .active'):$('#play')||$('nav .active')
   ;(next||fallback)?.focus({preventScroll:true})
 }
})
$('#modal').addEventListener('close',()=>{currentModal='';if(focusRet?.isConnected&&focusRet!==document.body)focusRet.focus({preventScroll:true});else if(document.activeElement===document.body)($('#play')||$('nav .active'))?.focus({preventScroll:true});syncAnimation()})
$('#modal').addEventListener('click',ev=>{if(ev.target===$('#modal')){let b=ev.target.getBoundingClientRect();if(ev.clientX<b.left||ev.clientX>b.right||ev.clientY<b.top||ev.clientY>b.bottom)close()}})
window.addEventListener('resize',resize)
const ro=window.ResizeObserver?new ResizeObserver(()=>{if(view==='home')resize()}):null
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&run){pause();update()}
 syncAnimation()
})
document.addEventListener('keydown',ev=>{
 if($('#modal').open||view!=='home')return
 if(ev.key==='Escape'&&full){focusMode();return}
 if(ev.target.matches('input,textarea,button'))return
 if(ev.code==='Space'){ev.preventDefault();toggle()}
 
})
render()
if(!persist)msg(L('当前无法保存本机进度。','Local storage is unavailable.'))
})();
