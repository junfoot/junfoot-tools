'use strict'
// Only content + in-memory navigation. Practice playback, saved preferences and
// local history have a single owner in app.js.
window.createAcademy=({L,T,btn,ico,fig,book,presets,thumbs,study,dose,dur,duration,eCount,modal,close,loadPlan,customPlan,changePage})=>{
 const $=s=>document.querySelector(s)
 const join=rows=>rows.join('')
 const rail=(items,selected,act)=>'<div class="chips">'+join(Object.entries(items).map(([key,name])=>btn(act+':'+key,T(name),key===selected?'on':'','','aria-pressed="'+(key===selected)+'"')))+'</div>'
 const gear={
  mat:['垫子','Mat'],wall:['墙面','Wall'],chair:['靠墙稳固椅','Stable chair against wall'],support:['固定支撑','Stable support'],band:['弹力带和锚点','Band and anchor'],
  single:['一只哑铃','One dumbbell'],pair:['一对哑铃','Dumbbell pair'],bench:['杠铃、卧推凳和保护架','Bar, bench and safeties'],
  pulldown:['下拉器','Pulldown machine'],bike:['固定单车','Stationary bike'],swim:['岸上学习','On deck only'],door:['固定门框','Doorframe'],
  floor:['防滑地面','Non-slip floor'],path:['平坦路线','Level route']
 }
 const equipment={
  mat:'cat bridge bird deadbug',wall:'wall push toes ankle calf kneeCalf wallpushup side',chair:'sitstand speedStand',support:'balance calfraise latStretch',
  band:'bandrow pallof',single:'goblet',pair:'press rdl carry',bench:'bench',pulldown:'pulldown',bike:'bike',swim:'swim',door:'chestStretch',floor:'pushup march wallpushup',path:'walk carry'
 }
 function needs(list){
  const keys=Object.keys(equipment).filter(k=>list.some(id=>equipment[k].split(' ').includes(id)))
  return keys.map(k=>T(gear[k])).join(' · ')||L('徒手','No gear')
 }
 // Order is shared with the compact routine switcher.
 const daily=[
  ['reach','flow','从抬臂、转体到深蹲和臀桥','From reaching and turning to squats and bridges'],
  ['chin','flow','坐久了，花几分钟换个姿势','Change position after sitting'],
  ['row','flow','感受肩胛随双臂一起移动','Explore shoulder blade movement'],
  ['cat','control','上背转动与躯干控制','Rotation and trunk control'],
  ['ankle','range','单侧活动和温和拉伸','Single-side mobility and gentle holds'],
  ['hinge','flow','依次复习原有的 20 个动作','Revisit all 20 original moves'],
  ['deadbug','control','手脚活动时如何稳住躯干','Steady your trunk as your limbs move'],
  ['balance','control','扶稳支撑，感受重心变化','Explore weight shifts with support'],
  ['sitstand','flow','从坐姿练到站姿','Move from sitting to standing'],
  ['wall','range','比较滑墙和自由抬臂','Compare wall slides with reaching'],
  ['squat','range','两次深蹲间加入踝部活动','Compare squats before and after ankle work'],
  ['hinge','range','在相同站距下重复屈髋','Compare two hinges at the same stance'],
  ['bandrow','strength','看清锚点、拉力与抗旋转','Study anchoring, pulling and anti-rotation']
 ]
 const topics=[
  ['strength','深蹲进阶','Squat variations','sitstand squat goblet','goblet','从坐站、徒手蹲到持重示范','Chair, bodyweight and goblet squats'],
  ['strength','卧推与水平推','Horizontal push','wallpushup pushup bench','bench','比较三种支撑与推起路径','Compare pushing from a wall, floor and bench'],
  ['strength','过头推举','Overhead press','reach wall press','press','观察抬臂和肩胛上回旋','Explore elevation and upward rotation'],
  ['strength','髋铰链与硬拉','Hinge and deadlift','bridge hinge rdl','rdl','先学髋后移，再看哑铃路径','Learn hip travel before the dumbbell path'],
  ['strength','划船与水平拉','Rowing patterns','W row bandrow','bandrow','对比无负重模拟与弹力带划船','Compare rehearsal with a resisted row'],
  ['strength','高位下拉','Lat pulldown','reach cuff pulldown','pulldown','观察肘的路径和控制回程','Study the elbow path and controlled return'],
  ['strength','单腿与负重行走','Split stance and carry','lunge splitSquat carry','carry','练习支撑，观察持重时的躯干控制','Explore support and trunk control under load'],
  ['control','平衡与快速坐站','Balance and power','sitstand balance speedStand','speedStand','先熟练普通坐站，再学习速度变化','Learn ordinary chair stands before speed changes'],
  ['range','胸肩与背部伸展','Chest and back','rotate reach chestStretch latStretch','chestStretch','区分主动活动和静态保持','Compare active range with static holds'],
  ['cardio','快走入门','Brisk walking','march walk','walk','先看摆臂与步态，再以谈话感受调节节奏','Study gait and use the talk test'],
  ['cardio','固定单车','Indoor cycling','bike','bike','先调座椅，按自己的节奏骑行','Adjust the saddle and choose your pace'],
  ['cardio','自由泳原理','Freestyle principles','swim','swim','仅在岸上观看，不带设备下水','Watch on deck. Keep your device out of the water']
 ]
 const catalog=presets.map((p,i)=>({...p,cover:daily[i][0],type:daily[i][1],intro:daily[i].slice(2)}))
 for(const [type,zh,en,ids,cover,...intro] of topics)catalog.push({type,name:[zh,en],list:ids.split(' '),cover,intro})
 const groups={all:['全部','All'],flow:['日常','Daily'],strength:['力量','Strength'],range:['活动与拉伸','Mobility'],control:['稳定与平衡','Control'],cardio:['有氧','Cardio']}
 let category='all',scope='all',lessonId='',selection='principle',answer=-1
 const sources=refs=>'<div class="refs">'+join(refs.map(([name,url])=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+name+' ↗</a>'))+'</div>'
 const moveLinks=ids=>'<div class="moveLinks">'+join(ids.map(id=>btn('single:'+id,fig(book[id])+'<span>'+T(book[id].name)+'</span>'+ico('home',17),'moveLink')))+'</div>'
 const label=(name,detail)=>'<div><h1>'+name+'</h1><p class="tagline">'+detail+'</p></div>'
 function coursePage(){
   const items=catalog.map((p,i)=>[p,i]).filter(([p,i])=>(category==='all'||category===p.type)&&
     (scope==='all'||(scope==='daily'?i<13:scope==='short'?duration(p)<=300:!p.list.some(id=>study(book[id])))))
   const opts={all:['不限','All formats'],daily:['13 门日常课','13 routines'],short:['5 分钟内','Up to 5 min'],guided:['全程跟练','Guided only']}
   const heading=label(L('课程中心','Courses'),L('按目标选课，先查看顺序和所需器械。','Choose a goal, then check the order and equipment.'))
   const own=customPlan()
   $('main').innerHTML='<div class="titleRow">'+heading+btn('custom',ico('edit',17)+L('自定义课程','Build routine'),'outline')+'</div>'+
    '<div class="catalogBar">'+rail(groups,category,'courseGroup')+'<select id="courseScope" aria-label="'+L('筛选课程','Course filter')+'">'+
    join(Object.entries(opts).map(([key,name])=>'<option value="'+key+'"'+(scope===key?' selected':'')+'>'+T(name)+'</option>'))+'</select></div>'+
    (own?'<div class="ownCourse">'+btn('inspect:own',ico('heart',18)+T(own.name)+' · '+eCount(own.list.length)+ico('next',15),'link')+'</div>':'')+
    '<div class="classCards">'+join(items.map(([p,i])=>btn('inspect:'+i,
     '<div class="classArt">'+fig(book[p.cover])+'<small>'+T(groups[p.type])+'</small></div>'+
     '<span class="classCopy"><strong>'+T(p.name)+'</strong><span>'+T(p.intro)+'</span>'+
     '<small>'+ico('time',16)+dur(p)+' · '+eCount(p.list.length)+(p.list.some(id=>study(book[id]))?L(' · 含示范',' · Demo'):'')+'</small>'+
     '<span class="kit">'+needs(p.list)+'</span></span>','classCard panel')))+'</div>'+
    (items.length?'':'<div class="empty"><p>'+L('当前条件下没有匹配课程。','No matching courses.')+'</p>'+btn('courseReset',L('查看全部课程','Show all'),'outline')+'</div>')
   $('#courseScope').onchange=ev=>{scope=ev.target.value;coursePage();$('#courseScope').focus({preventScroll:true})}
   thumbs()
 }
 function inspect(key){
   const p=key==='own'?customPlan():catalog[key]
   const expl=p.list.some(id=>study(book[id]))
   const intro='<p>'+eCount(p.list.length)+' · '+L('预计播放 ','Playback ')+dur(p)+'</p><p class="kit">'+needs(p.list)+'</p>'
   const note=L('时长含准备、换边和切换时间。需要休息请暂停。','Includes preparation, changing sides and transitions. Pause as needed.')
   const studyNote=expl?L('技术示范只供学习，前后会暂停。练习时请自行安排负荷与休息。','Demos are for study. Playback pauses between demos and other steps. Choose your own load and rest.'):''
   const list=join(p.list.map((id,i)=>'<div class="stepRow">'+fig(book[id])+'<div><b>'+String(i+1).padStart(2,'0')+'　'+T(book[id].name)+'</b><small>'+T(book[id].equip)+'</small></div><em>'+dose(book[id])+'</em></div>'))
   modal('inspect',T(p.name),intro+'<p class="note">'+note+' '+studyNote+'</p>'+list+
    '<div class="sticky">'+btn('join:'+key,ico('home')+L('进入教室','Open practice'),'primary wide')+'</div>')
   thumbs($('#modal'))
 }
 const tracks={principle:['训练原理','Training lessons'],system:['身体系统','Body systems']}
 const list=()=>selection==='principle'?window.courses:window.systems
 const sub=(kind,id)=>({principle:window.courses,system:window.systems})[kind].find(row=>row.id===id)
 const covers={strength:'goblet',stretch:'calf',mobility:'ankle',control:'bird',posture:'chin',cardio:'walk',power:'balance',planning:'row'}
 const chapterLink=(key,r)=>btn(key+':'+r.id,ico(key==='system'?'user':'book',17)+T(r.name),'subject')
 function context(id){
   const topics=window.courses.filter(c=>c.ids.includes(id)).slice(0,2).map(c=>chapterLink('principle',c))
   const anatomy=window.systems.filter(c=>c.ids.includes(id)).slice(0,2).map(c=>chapterLink('system',c))
   return '<div class="subjects">'+topics.concat(anatomy).join('')+'</div>'
 }
 function indexPage(){
   const track=list()
   $('main').innerHTML='<div class="titleRow">'+label(L('训练知识','Learn'),L('从原理到动作，点开一课试着回答一个问题。','From principles to practice. Open a lesson to check your understanding.'))+'</div>'+
     rail(tracks,selection,'trackType')+'<div class="subjectCards">'+join(track.map((r,i)=>{
       const main=selection==='principle'
       const icon=main?fig(book[covers[r.id]||r.ids[0]]):ico('user',33)
       return btn(selection+':'+r.id,'<span class="bookArt">'+icon+'</span><span class="subjectCopy"><small>'+T(tracks[selection])+'　'+String(i+1).padStart(2,'0')+'</small><strong>'+T(r.name)+'</strong><span>'+T(main?r.goal:r.anatomy)+'</span></span>','subjectCard panel')
     }))+'</div>'
   thumbs()
 }
 function quizBox(q){
   const result=answer===-1?'':(q.correct===answer?L('答对了。','Correct. '):L('再想一想。','Try again. '))+T(q.why)
   return '<h3>'+T(q.q)+'</h3>'+join(q.options.map((x,i)=>btn('quiz:'+i,'<b>'+('ABCDEF'[i])+'</b>'+T(x),'quizOption'+(answer===i?(answer===q.correct?' right':' wrong'):''),'','aria-pressed="'+(i===answer)+'"')))+
    '<p class="response" role="status">'+result+'</p>'
 }
 function read(){
   const data=sub(selection,lessonId)
   const main=selection==='principle',n=list().indexOf(data)
   const cells=main?
    [[L('怎么安排','How to plan'),data.how],[L('举个例子','Example'),data.example],[L('怎样调整','Adjustments'),data.progress],[L('常见误区','Common trap'),data.trap]]:
    [[L('怎样运动','How it works'),data.mechanism],[L('观察练习','Try observing'),data.experiment],[L('留意什么','What to notice'),data.watch]]
   const text=join(cells.map(([title,p])=>'<section><h2>'+title+'</h2><p>'+T(p)+'</p></section>'))
   const connected=(main?window.systems:window.courses).filter(r=>r.ids.some(id=>data.ids.includes(id))).slice(0,4)
   const topic=main?'system':'principle'
   const next=list()[(n+1)%list().length]
   const first=book[data.ids[0]],zones=[...new Set(data.ids.flatMap(id=>book[id].muscles.map(m=>m[0])))]
   const side=main?'':'<aside class="panel systemMap"><h2>'+L('动作涉及的结构','Related structures')+'</h2>'+atlas(zones,first.muscles[0][0])+
       '<p class="note">'+L('图中仅标出例举动作的部分相关结构。内部器官与深层肌肉为示意投影。','Selected structures from these examples only. Deep muscles and organs are schematic.')+'</p>'+
       btn('page:user',L('打开人体图谱','Open anatomy map'),'link')+'</aside>'
   $('main').innerHTML='<div class="row readerNav">'+btn('trackType:'+selection,'‹ '+T(tracks[selection]),'outline')+btn(selection+':'+next.id,L('下一课','Next')+' · '+T(next.name)+' ›','link')+'</div>'+
     '<div class="lessonGrid"><article class="panel lessonText"><small>'+T(tracks[selection])+'　'+(n+1)+' / '+list().length+'</small><h1>'+T(data.name)+'</h1><p class="intro">'+T(main?data.goal:data.anatomy)+'</p>'+text+
     (data.quiz?'<section><h2>'+L('随堂一问','Quick check')+'</h2><div id="quiz">'+quizBox(data.quiz)+'</div></section>':'')+
     '<section><h2>'+L('资料与延伸阅读','Further reading')+'</h2><small>'+L('外部资料需联网。','External links require internet.')+'</small>'+sources(data.refs)+'</section></article>'+
     '<div class="lessonLinks">'+side+'<aside class="panel"><h2>'+L('去看动作','See the movements')+'</h2>'+moveLinks(data.ids)+'</aside>'+
       '<aside class="panel"><h2>'+T(tracks[topic])+'</h2><div class="subjects">'+join(connected.map(r=>chapterLink(topic,r)))+'</div></aside></div></div>'
   thumbs()
 }
 function learnPage(){lessonId?read():indexPage()}
 function openTopic(key,id){
   selection=key;lessonId=id;answer=-1;close()
   if(!$('main.learn'))changePage('learn')
   else learnPage()
   window.scrollTo(0,0)
   const title=$('main h1')
   title.tabIndex=-1;title.focus({preventScroll:true})
 }
 function act(key,v){
   switch(key){
    case 'inspect':inspect(v);break
    case 'join':loadPlan(v==='own'?customPlan():catalog[v]);break
    case 'courseGroup':category=v;coursePage();break
    case 'courseReset':category=scope='all';coursePage();break
    case 'trackType':openTopic(v,'');break
    case 'principle':case 'system':openTopic(key,v);break
    case 'quiz':{
     const q=sub(selection,lessonId).quiz
     answer=Number(v)
     $('#quiz').innerHTML=quizBox(q)
     break
    }
   }
 }
 return {coursePage,learnPage,act,context,needs,resetLesson:()=>{lessonId='';answer=-1}}
}
