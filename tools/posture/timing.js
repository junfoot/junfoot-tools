'use strict'
// Guided reps follow the chosen tempo. Hold and endurance targets use wall time.
// Loaded or technical moves are study clips. Watching them never earns a training log.
window.AcademyTiming=(()=>{
 const studies=new Set(['bench','press','goblet','rdl','pulldown','bandrow','pallof','carry','speedStand','swim'])
 const study=e=>studies.has(e.id)
 const swap=e=>['hold','split'].includes(e.mode)
 const timed=e=>['duration','hold'].includes(e.mode)
 const hold=e=>e.mode==='hold'||e.id==='latStretch'
 const rate=(e,v)=>timed(e)&&!study(e)?1:v
 const cycles={walk:1.3,carry:1.3,bike:1.5,swim:2.6}
 const reps=e=>study(e)&&!timed(e)?2:e.reps
 const period=e=>study(e)&&cycles[e.id]?cycles[e.id]*6:e.tempo
 const seconds=e=>period(e)*reps(e)
 const total=(e,speed)=>seconds(e)/rate(e,speed)+(swap(e)?5:0)
 function convert(e,x,from,to){
   const old=rate(e,from),next=rate(e,to),mid=seconds(e)/old/2
   return !swap(e)||x<=mid?x*old/next:x<=mid+5?mid*old/next+x-mid:(x-5)*old/next+5
 }
 function sample(e,x,speed){
   const v=rate(e,speed),t=seconds(e)/v,half=t/2
   const second=swap(e)&&x>=half+5,sw=swap(e)&&x>=half&&!second
   const part=(second?x-5:sw?half:x)*v,q=part/period(e)
   const rep=Math.min(reps(e)-1,Math.floor(q)),f=Math.min(1,Math.max(0,q-rep))
   const side=(e.mode==='alternate'?rep%2:second)?-1:1
   const cn=f<(hold(e)?.1:e.id==='speedStand'?.3:.5)?0:1
   return {rep,side,f,cn,part,sw,left:sw?Math.ceil(half+5-x):Math.ceil((1-f)*period(e)/v)}
 }
 return {study,swap,timed,hold,cycles,rate,reps,period,seconds,total,convert,sample}
})()
