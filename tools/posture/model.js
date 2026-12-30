/* Articulated Nailong. Metres are stylized. Orthographic camera. No external renderer. */
(()=>{
const {sin,cos,sqrt,abs,max,min,PI}=Math, tau=PI*2
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],len=a=>sqrt(a[0]**2+a[1]**2+a[2]**2),norm=a=>mul(a,1/(len(a)||1)),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
const X=[1,0,0],Y=[0,1,0],Z=[0,0,1],clamp=x=>max(0,min(1,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x))
function ik(a,b,pole,r=.72,k=r){
 const v=sub(b,a),d=len(v)||.01,u=norm(v),mid=(d*d+r*r-k*k)/(2*d),h=sqrt(max(0,r*r-mid*mid))
 return add(add(a,mul(u,mid)),mul(norm(cross(cross(u,pole),u)),h))
}
const yellow=[255,190,32], coffee=[88,61,37],ivory=[255,235,199]
const profiles=[[-.35,.01,.01,0],[-.29,.46,.4,0],[-.12,.73,.61,0],[.12,.92,.74,.02],[.48,.985,.79,.05],[.82,.94,.76,.036],[1.15,.82,.65,.02],[1.36,.75,.57,0],[1.55,.64,.49,0],[1.74,.53,.45,.013],[1.93,.48,.439,.045],[2.12,.466,.428,.062],[2.28,.424,.397,.067],[2.43,.322,.306,.059],[2.51,.177,.173,.05],[2.54,.001,.001,.05]]
const palette={side:15,toes:73,lunge:12,ham:62,reach:19,wall:59,chin:73,rotate:8,cuff:27,W:20,push:70,row:54,cat:81,bird:64,bridge:77,hinge:68,squat:42,flexor:68,calf:65,ankle:67}
function shape(id,t,side){
 let tilt=0,turn=0,P=[0,1.55,0],head=0,arch=0,wall=0,ground=['cat','bird'].includes(id),lying=id==='bridge',split=['calf','flexor','ankle'].includes(id),cx=0
 let legbase=.475
 if(id==='squat'||id==='hinge'||id==='row'){
   const a=id==='row'?1:t, sq=id==='squat',shank=(sq?.54:.09)*a,thigh=(sq?1.38:.71)*a
   P=[0,.135+.711*(cos(shank)+cos(thigh)),.711*(sin(shank)-sin(thigh))]
   tilt=a*(sq?.52:.91)
   if(sq)legbase=.59
 }
 if(id==='side'||id==='toes'){wall=1.375;tilt=.065;P=[id==='side'?-.273*side*t:0,1.55,.056]}
 if(id==='lunge'){legbase=1.005;P=[side*.414*t, .135+sqrt(1.425**2-(legbase-.43+.414*t)**2),-.11*t];tilt=.298*t}
 if(id==='ham'){P=[0,1.465-.066*t,-.107*t];tilt=.58*t;cx=.246}
 if(id==='rotate')turn=.79*t*side
 if(id==='chin')head=.16-.235*t
 if(id==='push'){tilt=.21-.1*t;P=[0,1.55,.17-.08*t];wall=2.04}
 if(id==='wall'){wall=1.01;tilt=.035;P=[0,1.55,.055*t]}
 if(ground){P=[0,1.065,-.64];tilt=PI/2;arch=id==='cat'?t-.42:0;cx=-.07}
 if(lying){tilt=-PI/2-.4*t;P=[0,.685+.518*t,.295-.065*t];cx=.03}
 if(split){
   let a=id==='flexor', b=id==='ankle'
   const z=a?.22+.205*t:b?.27+.24*t:.28+.21*t
   let rear=a?.34:b?.36:.39
   P=[0,(a?.31:b?.22:.135)+sqrt(1.42**2-(z+rear)**2),z]
   if(!a){wall=b?1.29:2.045;tilt=b?.035:.18+.09*t}
   cx=a?.23:b?.24:.64
 }
 function local(x,y,z){
   const factor=smooth((y-.02)/1.2),ang=turn*factor,zz=cos(ang)*z-sin(ang)*x+head*smooth((y-1.49)/.59)+(ground?arch*(.67*(min(1.56,y)-.7)**2-.36+.632*max(y-1.56,0)):0)
   const yy=y+(ground?-.076*arch*y:0)
   return add(P,[cos(ang)*x+sin(ang)*z,cos(tilt)*yy-sin(tilt)*zz,sin(tilt)*yy+cos(tilt)*zz])
 }
 let limbs=[]
 for(const s of [-1,1]){
   let hip=local(.43*s,0,0),ankle=[s*legbase,.135,0],knee,foot=Z,up=Y
   const act=s===side
   if(ground){
     hip=local(.445*s,0,0)
     const a=act&&id==='bird'?t:0
     knee=add(hip,[0,-(.866+.04*arch)*cos(a*1.58),-.91*sin(a*1.58)])
     ankle=add(knee,[0,-.06+.06*a,-.74]);foot=[0,-sin(a*1.3),-cos(a*1.3)];up=[0,-cos(a*1.3),sin(a*1.3)]
   }else if(lying){
     ankle=[s*.48,.135,1.43];knee=ik(hip,ankle,Y,.887,.91)
   }else if(split){
     const front=id==='ankle'?act:!act,h=id==='flexor',k=id==='ankle'
     ankle=[s*.415,front?.135:h?.31:k?.22:.135,front?(k?.929:1.046):h?-.34:k?-.36:-.39]
     if(!front&&(h||k)){let r=h?.62:.29;foot=[0,-sin(r),cos(r)];up=[0,cos(r),sin(r)]}
     if(front)knee=ik(hip,ankle,Z,.74,.74)
     else knee=mix(hip,ankle,.5)
   }else if(id==='side'&&act){ankle=add(hip,[s*1.42*sin(.58*t),-1.42*cos(.58*t),0]);knee=mix(hip,ankle,.5)}
   else if(id==='ham'){ankle=[s*.44,act?.17:.135,act?.609:-.154];knee=act?mix(hip,ankle,.5):ik(hip,ankle,Z,.726,.726);if(act){foot=[0,sin(.6),cos(.6)];up=[0,cos(.6),-sin(.6)]}}
   else knee=ik(hip,ankle,id==='lunge'?[s*.348,0,1]:Z,.711,.711)
   if(id==='toes'){foot=[0,sin(.464*t),cos(.464*t)];up=[0,cos(.464*t),-sin(.464*t)]}
   let sh=local(.679*s,1.39,0),el,wr,hand
   if(id==='squat'||id==='reach'){
     const a=(id==='squat'?1.57:2.965)*t,bend=.106
     el=add(sh,[s*(.205+.16*sin(a)), -.70*cos(a),.70*sin(a)])
     wr=add(el,[s*(.135*cos(a)), -.674*cos(a+bend),.674*sin(a+bend)])
   }else if(id==='wall'){
     el=[s*.675,1.13+1.04*t,wall-.147];wr=add(el,[0,.68,0]);hand=Y
     sh=add(sh,[0,.155*t,.107*t])
     el[1]+=1.55;wr[1]+=1.55
   }else if(id==='push'){
     wr=[s*.659,2.92,wall-.105];el=mix(sh,wr,.5);hand=Y
     el[0]+=s*.065
   }else if(id==='cuff'){
     const a=t*1.08
     el=local(.964*s,.76,.015);wr=add(el,[s*.703*sin(a),0,.703*cos(a)])
   }else if(id==='W'){
     el=local(1.04*s,.81,.168-t*.435);wr=local(1.46*s,1.305,.451-t*.69)
     sh=local(.679*s,1.39,-.106*t)
   }else if(id==='row'){
     el=add(sh,[.22*s,-.714*cos(t*1.71),-.714*sin(t*1.71)])
     wr=add(el,[.06*s,-.69,.064*t])
   }else if(id==='rotate'||id==='hinge'){
     el=local(.804*s,.929,.654);wr=local(.054*s,1.32+s*.113,.803);hand=sub(local(-s*.33,1.35+s*.113,.742),wr)
   }else if(ground){
     let a=!act&&id==='bird'?t:0
     sh=local(.647*s,1.38,-.07)
     wr=[s*.662,.125+1.072*(1-cos(a*PI/2)),.733+1.26*sin(a*PI/2)]
     el=mix(sh,wr,.5);el[1]-=.054;el[0]+=.087*s;hand=Z
   }else if(lying){
     wr=[s*1.02,.113,.469];el=mix(sh,wr,.51);el[0]+=.166*s;hand=Z
   }else if(id==='ham'||id==='lunge'){
     el=local(s*1.245,.941,-.003);wr=local(s*.963,.543,.386);hand=norm([-s*.3,-.8,.5])
   }else if(['ankle','calf','toes','side'].includes(id)){
     wr=[s*.69,2.75,wall-.112];el=ik(sh,wr,[s*.83,-1,0],.69,.69);hand=Y
   }else{
     el=local(s*1.034,.76,0);wr=local(s*1.045,.139,.127)
   }
   if(!hand)hand=norm(sub(wr,el))
   limbs.push({hip,knee,ankle,foot,up,sh,el,wr,hand,s})
 }
 return {local,limbs,wall,lying,ground,cx}
}

// Extended syllabus from the user's academy. The original cover poses use
// shape() unchanged. Additional exercises share its joints and rasterizer.
const originalMoves=new Set(Object.keys(palette))
Object.assign(palette,{
  bench:65,press:20,goblet:45,rdl:61,pulldown:52,pushup:69,calfraise:58,
  splitSquat:70,deadbug:64,carry:34,balance:28,march:44,sitstand:60,
  speedStand:60,kneeCalf:64,wallpushup:61,bandrow:61,walk:53,bike:64,
  swim:61,latStretch:68,chestStretch:49,pallof:35
})
// t is normalized excursion, except in continuous motions where it is a
// cyclic phase. Keep cadence independent of the length of a timed interval.
const periods={carry:1.3,walk:1.3,bike:1.5,swim:2.6}
function motionValue(id,mode,f,seconds){
 f=clamp(f)
 if(Object.hasOwn(periods,id))return ((seconds||0)/periods[id])%1
 if(mode==='hold'||id==='latStretch')return smooth(min(f,1-f)*10)
 if(id==='speedStand')return smooth(min(f/.30,(.94-f)/.56))
 return .5-.5*cos(tau*f)
}
const is=(v,...args)=>args.includes(v);
function curve(points,f){
 const n=points.length,p=f*n,k=Math.floor(p),v=p-k,u=1-v,a=points[(k+n-1)%n],b=points[k%n],c=points[(k+1)%n],d=points[(k+2)%n];
 return b.map((value,i)=>value+(c[i]-value)*v*v*(3-2*v)+v*u*.5*(u*(c[i]-a[i])-v*(d[i]-value)))
}
const stroke=[[.208,-.125,1.457],[.166,-.221,1.464],[.249,-.66,1.181],[.255,-1.05,.546],[.194,-1.186,-.108],[.224,-.93,-.864],[.132,-.525,-1.3],[.159,-.16,-1.443],[.327,.067,-1.193],[.672,.217,-.564],[.768,.256,.086],[.536,.257,.738]];
function pose(id,t,side){
 let P=[0,1.69,0],tilt=0,turn=0,wall=0,chair=0,cx=0,legbase=.424
 const swimmer=id==='swim',gait=is(id,'walk','carry'),walk=id==='walk',bike=id==='bike'
 const lying=is(id,'deadbug','bench'),floor=lying||id==='pushup'||swimmer
 const sit=is(id,'sitstand','speedStand'),squat=id==='goblet'||sit
 if(squat||id==='rdl'){
   const a=sit?1-t:t,shank=(sit?.22:squat?.482:.075)*a,thigh=(sit?1.475:squat?1.407:.602)*a
   P=[0,.15+.77*(cos(shank)+cos(thigh)),.77*(sin(shank)-sin(thigh))]
   tilt=sit?.104*a+.4*sin(t*PI):a*(squat?.47:.85)
   if(squat)legbase=.545
   if(sit){chair=.64;cx=-.22}
 }
 if(id==='pulldown'){P=[0,1.106,-.25];chair=.768;tilt=-.09;cx=-.04}
 if(id==='calfraise'){wall=1.519;tilt=.05;P=[0,1.69+.169*t,.053+.064*t]}
 if(id==='wallpushup'){tilt=.167+.169*t;P=[0,.15+1.54*cos(tilt),1.54*sin(tilt)];wall=2.135;cx=.537}
 // Keep the heel, pelvis and shoulder line aligned while lowering the trunk.
 if(id==='pushup'){tilt=PI/2-.418+.181*t;P=[0,.409+1.548*cos(tilt),-2.002+1.548*sin(tilt)];cx=-.15}
 if(id==='deadbug'){tilt=-PI/2;P=[0,.752,.19];cx=-.24}
 if(id==='bench'){tilt=-PI/2;P=[0,1.516,.32];cx=.002}
 if(id==='splitSquat'){P=[0,1.58-.56*t,.218-.072*t];tilt=.11+.114*t;cx=.183}
 if(is(id,'march','balance'))P=[-side*.263*t,1.69-.021*t,0]
 if(gait){
   P=[side*.051*sin(tau*t),1.612+.049*sin(2*tau*t-1.09),0]
   turn=-side*(walk?.12:.04)*cos(tau*t);tilt=walk?.052:.006
 }
 if(bike){P=[0,1.879,-.443];tilt=.478;cx=.127}
 if(swimmer){P=[0,1.142,-.49];tilt=PI/2;cx=.326;turn=side*.512*sin(tau*(t-.446))}
 if(id==='latStretch'){P=[0,1.592-.107*t,.543-1.093*t];tilt=.563+.717*t;cx=.774}
 if(id==='chestStretch')P=[0,1.69-.041*t,.263*t]
 if(id==='pallof'){legbase=.499;cx=.111}
 if(id==='kneeCalf'){
   const z=.123+.124*t
   P=[0,.15+sqrt(1.537**2-(z+.275)**2)-.186*t,z]
   wall=1.87;tilt=.154;cx=.518
 }
 function local(x,y,z){
   const factor=smooth((y-.02)/1.24),ang=swimmer?turn*(.513+.487*factor)+side*.407*smooth((y-1.4)/.448)*clamp(sin(tau*(t-.466))):turn*factor
   const zz=cos(ang)*z-sin(ang)*x
   return add(P,[cos(ang)*x+sin(ang)*z,cos(tilt)*y-sin(tilt)*zz,sin(tilt)*y+cos(tilt)*zz])
 }
 const limbs=[];
 for(const s of [-1,1]){
   let hip=local(.43*s,0,0),ankle=[s*legbase,.15,0],knee,foot=Z,up=Y;
   const act=s===side;
   const f=(t+(act?0:.5))%1,theta=f*tau;
   const plantar=a=>{foot=[0,-sin(a),cos(a)];up=[0,cos(a),sin(a)]};
   if(gait){
     const lead=(walk?.476:.39),travel=f<.61?1-2*f/.61:-1+2*smooth((f-.61)/.39);
     const toe=smooth((f-.445)/.176)*(1-smooth((f-.627)/.184)),heel=smooth((f-.804)/.155)+1-smooth(f/.13);
     const lift=f>.61?.112*sin(PI*(f-.61)/.39):0;
     ankle=[s*.394,.151+.158*toe+.027*heel+lift,travel*lead];
     plantar(.473*toe-.204*heel);
     knee=ik(hip,ankle,Z,.773,.773)
   }else if(bike){
     ankle=[s*.376,.74+.355*cos(theta),.096+.355*sin(theta)];
     // Keep a small knee bend throughout the arc, including beyond bottom dead centre.
     knee=ik(hip,ankle,Z,.828,.828)
   }else if(swimmer){
     const kick=.228*sin(theta*3),bend=.214*sin(theta*3-.84);
     knee=add(hip,[0,.771*sin(kick),-.771*cos(kick)]);
     ankle=add(knee,[0,.762*sin(bend),-.762*cos(bend)]);plantar(PI+.217+.094*sin(theta*3))
   }else if(id==='latStretch'){
     ankle[2]=.108; // Start after stepping back. Keep both feet planted.
     knee=ik(hip,ankle,Z,.77,.77)
   }else if(id==='chestStretch'&&act){
     ankle=[s*.424,.15+.093*max(0,sin(PI*min(1,t*1.72))),.572*smooth(t*1.72)];
     knee=ik(hip,ankle,Z,.77,.77)
   }else if(id==='pushup'){
     ankle=[s*.313,.409,-2.002];plantar(1.163);knee=mix(hip,ankle,.496)
   }else if(id==='deadbug'){
     const a=act?t:0;
     knee=add(hip,[0,.77*cos(a*1.48),.77*sin(a*1.48)]);
     ankle=add(knee,[0,-.769*sin(a*.199),.769*cos(a*.199)]);plantar(-.726)
   }else if(id==='bench'||id==='pulldown'){
     ankle=[s*.55,.15,id==='bench'?1.133:.467];knee=ik(hip,ankle,[s*.39,.68,1],.801,.8)
   }else if(id==='kneeCalf'){
     ankle=[s*.398,.15,act?-.275:.752]
     knee=ik(hip,ankle,Z,.776,.776)
   }else if(id==='splitSquat'){
     ankle=[s*.368,act?.15:.376,act?.824:-.628];if(!act)plantar(.802);
     knee=ik(hip,ankle,Z,.792,.791)
   }else if(is(id,'balance','march')&&act){
     const a=t*(id==='balance'?.458:1.177);
     knee=add(hip,[0,-.77*cos(a),.77*sin(a)]);ankle=add(knee,[0,-.766*cos(t*.183),-.766*sin(t*.183)])
   }else{
     if(id==='calfraise'){plantar(.558*t);ankle[1]+=.169*t;ankle[2]+=.064*t}
     knee=ik(hip,ankle,Z,.77,.77)
   }
   let sh=local(.679*s,1.39,0),el,wr,hand
   if(sit){
     const a=1.55-.08*t,bend=.061
     el=add(sh,[s*(.189+.109*sin(a)), -.744*cos(a),.744*sin(a)]);
     wr=add(el,[s*.081, -.728*cos(a+bend),.728*sin(a+bend)])
   }else if(id==='goblet'){
     el=local(.826*s,.751,.674);wr=local(.242*s,1.242,1.026);hand=norm([-s,.06,.21])
   }else if(id==='rdl'){
     // The weights descend close to the legs, independently of trunk tilt.
     const reach=norm([s*.157,-1,.265-.465*t])
     el=add(sh,mul(reach,.765))
     wr=add(el,mul(reach,.74))
   }else if(id==='carry'){
     el=add(sh,[.391*s,-.758,-.074*cos(theta)])
     wr=add(el,[.05*s,-.728,.055])
   }else if(walk){
     const a=-.215-.445*cos(theta);
     el=add(sh,[s*.364,-.731*cos(a),.731*sin(a)]);
     wr=add(el,[s*.022,-.728*cos(a+.558),.728*sin(a+.558)])
   }else if(swimmer){
     const [x,y,z]=curve(stroke,f);
     wr=add(sh,[s*x,y,z]);el=ik(sh,wr,[s*.378,1,.094],.771,.746);
     // Roll the hand gradually through recovery, including the phase seam.
     const recovery=smooth((f-.53)/.17)*smooth((1-f)/.145)
     hand=norm(mix(norm(sub(wr,el)),[s*.159,-.541,.83],recovery))
   }else if(bike){
     wr=[s*.564,2.464,1.335];el=ik(sh,wr,[s*.443,-.76,-.155],.77,.74);hand=Z
   }else if(id==='latStretch'){
     wr=[s*.745,1.766,2.274];el=ik(sh,wr,[s*.279,-.81,.019],.771,.743);hand=Z
   }else if(id==='chestStretch'&&act){
     el=[s*1.282,2.886,.031];wr=[s*1.282,3.618,.031];hand=Y
   }else if(id==='pallof'){
     wr=[s*.138,2.774,.824+.576*t];el=ik(sh,wr,[s*.53,-.776,-.525],.772,.739);hand=Z
   }else if(id==='press'){
     const a=.075+1.136*t;
     sh=add(sh,[s*.064*t,.103*t,.082*t]);
     el=add(sh,[s*.754*cos(a),.749*sin(a)-.116*(1-t),.302*cos(a)+.086]);wr=add(el,[s*(.215*t-.023),.724-.025*t,.069])
   }else if(id==='pulldown'){
     wr=[s*1.051,3.626-1.04*t,.576+.004*t];
     el=ik(sh,wr,[s*.734,-.926,-.43],.81,.78)
   }else if(id==='bench'){
     wr=[s*1.114,3.006-.77*t,-1.019+.34*t]
     el=ik(sh,wr,[s*.81,-.733,.706],.795,.774)
     hand=Y
   }else if(id==='wallpushup'){
     wr=[s*.839,3.017,wall-.144];el=ik(sh,wr,[s*.658,-.763,0],.771,.764);hand=Y
   }else if(id==='pushup'){
     wr=[s*.893,.14,.726];el=ik(sh,wr,[s*.774,.11,-.718],.74,.722);hand=Z
   }else if(id==='bandrow'){
     wr=[s*.59,2.816-.304*t,1.458-.702*t];el=ik(sh,wr,[s*.324,-.961,-.239],.762,.733);hand=Z
   }else if(id==='deadbug'){
     let a=!act?t*1.578:0;el=add(sh,[s*.16,.75*cos(a),-.75*sin(a)]);wr=add(el,[s*.085,.731*cos(a),-.731*sin(a)])
   }else if(id==='balance'&&!act){
     wr=[s*1.437,1.909,.226];el=ik(sh,wr,[s*.71,-.67,-.68],.76,.74);hand=Z
   }else if(id==='march'){
     const a=(act?-.667:.844)*t;
     el=add(sh,[s*.374,-.729*cos(a),.729*sin(a)]);
     wr=add(el,[s*.092,-.72*cos(a+.849),.72*sin(a+.849)])
   }else if(id==='splitSquat'){
     el=local(s*1.245,.941,-.003);wr=local(s*.963,.543,.386);hand=norm([-s*.415,-.8,.447])
   }else if(wall){
     wr=[s*.733,2.782,wall-.143];el=ik(sh,wr,[s*.656,-1,0],.786,.778);hand=Y
   }else{
     el=local(s*1.034,.76,0);wr=local(s*1.045,.139,.127)
   }
   if(!hand)hand=norm(sub(wr,el));
   limbs.push({hip,knee,ankle,foot,up,sh,el,wr,hand,s,palm:add(wr,mul(hand,.126))})
 }
 return {local,limbs,wall,chair,lying,cx,floor}
}
const navy=[33,66,87],cyan=[42,166,143],aqua=[248,192,66]
// Fixed motion envelopes (width, height, floor fraction) include reach,
// footprints, equipment and the camera tilt. No zooming between repetitions.
const framing={
  push:[5.05,5.56,.90],squat:[5,5.07,.89],row:[4.23,4.21,.865],
  press:[4.35,5.96,.89],bench:[5.56,5.08,.827],deadbug:[6.35,3.67,.82],
  swim:[6.9,3.74,.72],pushup:[5.32,3.75,.799],pulldown:[4.3,5.33,.89],
  sitstand:[5.38,5.19,.89],speedStand:[5.38,5.19,.89],
  bandrow:[5.43,5.19,.89],latStretch:[5.62,5.19,.89],balance:[4.78,5.19,.89],
  march:[4.68,5.19,.89],pallof:[4.8,5.19,.89]
}
function render(canvas,id,t=.5,side=1,yaw=palette[id],thumb=false){
 if(!Object.hasOwn(palette,id)||!canvas.width||!canvas.height)return;
 const legacy=originalMoves.has(id),water=id==='swim';
 const w=canvas.width,h=canvas.height,ctx=canvas.getContext('2d'),{local,limbs,wall,lying,ground,cx,chair=0,floor=false}=legacy?shape(id,t,side):pose(id,t,side)
 const theta=yaw*PI/180,cc=cos(theta),ss=sin(theta)
 const pitch=legacy?(ground||lying?.155:.104):(floor?.223:.129),cp=cos(pitch),sp=sin(pitch)
 const bX=w*.5
 let scale,bY
 if(legacy&&thumb){
   const H=ground?3.35:lying?3.5:id==='reach'?5.65:id==='wall'?5.69:5.07
   scale=min(h/(H-.15),w/(ground?6.03:lying?5.23:3.67))
   bY=h*.927-(h/H-scale)*H*.42-(ground||lying?.05*h:0)
 }else{
   const [W,H,base]=framing[id]||(wall?[4.3,5.65,.9]:ground||lying?[5.63,3.18,.78]:id==='reach'?[4.35,5.65,.89]:[4.35,5.19,.89])
   scale=min(h/H,w/W)
   bY=h*.5+scale*H*(base-.5)
 }
 function project([x,y,z]){
   z-=cx
   let f=cc*z-ss*x
   return [bX+scale*(x*cc+z*ss),bY-scale*(y*cp-f*sp),scale*(f*cp+y*sp)]
 }
 let buff=canvas._fbuf
 if(!buff||buff.w!==w||buff.h!==h)buff=canvas._fbuf={w,h,img:ctx.createImageData(w,h),z:new Float32Array(w*h)}
 const pix=buff.img.data, depth=buff.z
 pix.fill(0);depth.fill(-10000)
 function tri(a,b,c){
   let x0=max(0,Math.ceil(min(a[0],b[0],c[0]))),x1=min(w-1,Math.floor(max(a[0],b[0],c[0]))),y0=max(0,Math.ceil(min(a[1],b[1],c[1]))),y1=min(h-1,Math.floor(max(a[1],b[1],c[1])))
   let x=b[0]-a[0],y=b[1]-a[1],u=c[0]-a[0],v=c[1]-a[1],A=x*v-y*u
   if(abs(A)<.0001||x1<x0||y1<y0)return
   let da=v/A,db=-u/A,dc=-y/A,dd=x/A,zb=b[2]-a[2],zc=c[2]-a[2]
   let r1=b[3]-a[3],g1=b[4]-a[4],b1=b[5]-a[5],r2=c[3]-a[3],g2=c[4]-a[4],b2=c[5]-a[5]
   for(let j=y0;j<=y1;j++){
     let p=(x0-a[0])*da+(j-a[1])*db,q=(x0-a[0])*dc+(j-a[1])*dd,k=j*w+x0
     for(let i=x0;i<=x1;i++,k++,p+=da,q+=dc){
       if(p<-.0001||q<-.0001||p+q>1.0001)continue
       let z=a[2]+p*zb+q*zc
       if(depth[k]>=z)continue
       depth[k]=z;let m=k*4;pix[m]=a[3]+p*r1+q*r2;pix[m+1]=a[4]+p*g1+q*g2;pix[m+2]=a[5]+p*b1+q*b2;pix[m+3]=255
     }
   }
 }
 function vertex(pos,n,col,ao=1){
   let rv=project(pos),nx=cc*n[0]+ss*n[2],nz=cc*n[2]-ss*n[0],ny=n[1]*cp-nz*sp,facing=abs(nz*cp+n[1]*sp)
   let light=clamp((-.485*nx+.731*ny+.479*(nz*cp+n[1]*sp))*.6+.44)
   let shine=clamp(-.29*nx+.431*ny+.854*(nz*cp+n[1]*sp))**18
   let rim=(1-facing)**3*(.42+.48*light),k=(.692+.392*light)*ao
   rv.push(col[0]*k+shine*13+rim*39,col[1]*k*(.812+.259*light)+shine*20+rim*37,col[2]*k*(.76+.30*light)+shine*24+rim*38+max(0,light-.3)*19)
   return rv
 }
 function grid(n,m,fn){
   let prev=[]
   for(let j=0;j<=m;j++){
     const curr=[]
     for(let i=0;i<=n;i++){
       let a=fn(i/n,j/m)
       curr.push(a)
       if(j&&i){tri(prev[i-1],prev[i],a);tri(prev[i-1],a,curr[i-1])}
     }
     prev=curr
   }
 }
 function bead(center,r,col,ao=1,n=thumb?10:16){
   grid(n,n/2,(u,v)=>{
     let a=tau*u,b=(v-.5)*PI,nn=[cos(b)*sin(a),sin(b),cos(b)*cos(a)]
     return vertex(add(center,mul(nn,r)),nn,col,ao)
   })
 }
 function tube(path,hint=Z,N=thumb?12:20){
   let axes=[],A=null
   for(let i=0;i<path.length;i++){
     let lower=path[max(i-1,0)],upper=path[min(i+1,path.length-1)],d=sub(upper[0],lower[0]),k=norm(d)
     if(!A){A=norm(cross(k,hint));if(len(A)<.01)A=norm(cross(k,Y));if(len(A)<.01)A=X}
     let B=norm(cross(k,A)); A=norm(cross(B,k))
     axes.push([A,B,k,(lower[1]-upper[1])/(len(d)||.001)])
   }
   grid(N,path.length-1,(u,v)=>{
     let i=Math.round(v*(path.length-1)),[pos,r,col=yellow,ao=1,flat=1]=path[i],[x,y,k,l]=axes[i]
     let a=tau*u,nn=add(mul(x,cos(a)),mul(y,sin(a)*flat))
     return vertex(add(pos,mul(nn,r)),norm(add(nn,mul(k,l))),col,ao)
   })
 }
 const hd=thumb?32:64
 const interp=(y,k)=>{
   let i=0;while(i<profiles.length-2&&y>profiles[i+1][0])i++
   let a=profiles[i],b=profiles[i+1],c=profiles[max(0,i-1)],d=profiles[min(profiles.length-1,i+2)]
   const delta=b[0]-a[0],u=(y-a[0])/delta
   return a[k]+u*u*(3-2*u)*(b[k]-a[k])+u*(1-u)*delta*((1-u)*(b[k]-c[k])/(b[0]-c[0])-u*(d[k]-a[k])/(d[0]-a[0]))
 }
 function skin(y,a,pad=0){
   return local((interp(y,1)+pad)*sin(a),y,interp(y,3)+(interp(y,2)+pad)*cos(a))
 }
 function skinPoint(y,a,col,pad=0){
   let position=skin(y,a,pad),nn=norm(cross(sub(skin(y,a+.002),skin(y,a-.002)),sub(skin(y+.002,a),skin(y-.002,a))))
   let ao=.91+.09*smooth((y+.32)/.52)
   return vertex(position,nn,col,ao)
 }
 grid(hd,thumb?26:56,(u,v)=>skinPoint(-.349+2.888*v,(u-.5)*tau,yellow))
 grid(thumb?18:36,thumb?15:32,(u,v)=>{
   let a=(v-.5)*PI,y=.53+.711*sin(a),b=(u-.5)*2*1.007*Math.pow(max(0,cos(a)),.896)
   return skinPoint(y,b,ivory,.009)
 })
 for(const {hip,knee,ankle,foot,up,sh,el,wr,hand,s} of limbs){
   const end=add(ankle,mul(foot,.358))
   tube([[hip,.304,yellow,.77],[mix(hip,knee,.28),.292,yellow,.91],[mix(hip,knee,.67),.241],[knee,.202],[mix(knee,ankle,.27),.193],[mix(knee,ankle,.66),.152,mix(yellow,coffee,.055)],[ankle,.121,mix(yellow,coffee,.626)],[add(ankle,mul(foot,.063)),.113,coffee],[end,.065,coffee]],X)
   bead(knee,.202,yellow);bead(ankle,.126,mix(yellow,coffee,.75))
   tube([[-.129,.003],[-.08,.127],[.037,.174],[.214,.19],[.353,.145],[.422,.08],[.438,.002]].map(([n,r])=>[add(add(ankle,mul(foot,n)),mul(up,-.044)),r,mix(coffee,yellow,.088),.99,.493]),up)
   const a=norm(sub(el,sh))
   let q=mix(el,sh,.16),r=mix(el,wr,.16)
   tube([[add(sh,mul(a,-.15)),.025],[add(sh,mul(a,-.11)),.123],[sh,.186],[mix(sh,el,.21),.203],[mix(sh,el,.58),.191],[q,.17],[mix(mix(q,el,.73),mix(el,r,.27),.5),.167],[r,.168],[mix(el,wr,.45),.16],[mix(el,wr,.816),.13,mix(yellow,coffee,.2)],[wr,.11,mix(yellow,coffee,.76)]],X)
   bead(wr,.113,mix(yellow,coffee,.8))
   let palm=add(wr,mul(hand,.116));bead(palm,.122,coffee)
   let fingers=norm(cross(hand,X));if(len(fingers)<.01)fingers=Z
   if(wall||ground)fingers=X
   for(let i=-1;i<=1;i++){
     let base=add(palm,mul(fingers,.061*i)),end=add(add(base,mul(hand,.145-abs(i)*.02)),mul(fingers,.022*i))
     tube([[base,.052,coffee],[end,.036,coffee]],fingers,8)
     bead(end,.036,coffee,1,8)
   }
   bead(add(add(palm,mul(hand,.028)),mul(norm(cross(fingers,hand)),s*.105)),.064,coffee)
 }
 // The laughing expression follows the curved head at any camera angle.
 for(const s of [-1,1]){
   grid(16,4,(u,v)=>{
     const k=2*u-1, h=1-k*k
     return skinPoint(2.197+.047*h+.015*k+(v-.48)*.044*sqrt(max(0,h)),s*(.622+.316*k),[33,18,10],.012+.01*h)
   })
 }
 // A broad top lip and rounded jaw, with a scalloped line of visible teeth.
 const smileTop=k=>2.066+.056*k*k
 const smileDepth=k=>.394*Math.pow(max(0,1-k*k),.671)
 grid(44,12,(u,v)=>{
   const k=u*2-1
   return skinPoint(smileTop(k)-v*smileDepth(k),.572*k,mix([38,15,14],[91,32,27],v*v),.012)
 })
 grid(38,8,(u,v)=>{
   const k=u*2-1,h=sqrt(max(0,1-k*k))
   return skinPoint(1.766+(v-.51)*.113*h+.016*k*k,.284*k,mix([189,68,70],[246,135,117],v),.02)
 })
 for(let i=0;i<6;i++)grid(8,3,(u,v)=>{
   const k=(i+u-3)*.262,a=abs(k),cap=sqrt(max(0,1-(2*u-1)**2))
   return skinPoint(smileTop(k)-.009-v*(.043+.012*cap-.026*a),.572*k,[255,247,227],.023+.006*cap)
 })
 for(let i=0;i<6;i++)grid(6,3,(u,v)=>{
   const k=(i+u-3)*.21,cap=sqrt(max(0,1-(2*u-1)**2))
   return skinPoint(smileTop(k)-smileDepth(k)+.016+v*(.017+.012*cap),.572*k,[255,238,222],.029)
 })
 if(!legacy){
 // Oriented ellipsoids: frame derivatives transport the normals in world space.
 function ell(f,x,y,z,rx,ry,rz,col,n=14,spin=0,swivel=0,shade=1){
   let O=f(x,y,z),c=cos(spin),s=sin(spin),cs=cos(swivel),sn=sin(swivel);
   const orient=(i,j,k)=>norm(sub(f(x+.01*i,y+.01*j,z+.01*k),O));
   const a=orient(c*cs,s,-c*sn),b=orient(-s*cs,c,s*sn),d=orient(sn,0,cs);
   const vec=(i,j,k)=>[a[0]*i+b[0]*j+d[0]*k,a[1]*i+b[1]*j+d[1]*k,a[2]*i+b[2]*j+d[2]*k];
   if(thumb)n=max(8,Math.round(n*.28)*2);
   grid(n,Math.ceil(n*.5),(u,v)=>{
     let m=(v-.5)*PI,p=tau*u,i=sin(p)*cos(m),j=sin(m),k=cos(p)*cos(m);
     return vertex(add(O,vec(i*rx,j*ry,k*rz)),norm(vec(i/rx,j/ry,k/rz)),typeof col==='function'?col(i,j,k):col,shade)
   })
 }
 const stick=(a,b,r,c,n=9)=>tube([[a,.001,c],[mix(a,b,.024),r,c],[mix(a,b,.976),r,c],[b,.001,c]],Z,n);
 function box(x,y,z,dx,dy,dz,col){
   const center=[x,y,z],ext=[dx*.5,dy*.5,dz*.5];
   for(let k=0;k<3;k++)for(let s of [-1,1]){
     const n=[0,0,0];n[k]=s;grid(1,1,(u,v)=>{
       let p=[...center];p[k]+=s*ext[k];p[(k+1)%3]+=(2*u-1)*ext[(k+1)%3];p[(k+2)%3]+=(2*v-1)*ext[(k+2)%3];return vertex(p,n,col)
     })
   }
 }
 // Equipment is depth-tested together with the character, even from behind.
 const metal=[131,161,172],rubber=[38,59,72],edge=[61,157,144];
 function weight(center,axis=X,large=false){
   const range=large?1.956:.39,rad=large?.458:.222;
   const off=v=>add(center,mul(axis,v));
   stick(off(-range),off(range),large?.052:.044,metal,10);
   for(let s of [-1,1]){
     let d=large?1.42:.199;
     tube([[off(s*d),.001,rubber],[off(s*(d+.016)),rad*.862,rubber],[off(s*(d+.03)),rad,edge],[off(s*(d+.048)),rad,rubber],[off(s*(d+.111)),rad,rubber],[off(s*(d+.134)),rad,edge],[off(s*(d+.149)),rad*.815,navy],[off(s*(d+.157)),rad*.39,navy],[off(s*(d+.161)),rad*.394,cyan],[off(s*(d+.171)),rad*.231,cyan],[off(s*(d+.175)),.002,metal]],Z,large?20:10)
   }
 }
 const center=mid=>mix(limbs[0][mid],limbs[1][mid],.5);
 if(id==='goblet')weight(add(center('palm'),[0,-.18,.018]),Y);
 if(id==='press')for(let l of limbs)weight(l.palm,norm([1,0,-l.s*.39]));
 if(is(id,'carry','rdl'))for(let l of limbs)weight(l.palm,Z);
 if(id==='bench'){
   weight(center('palm'),X,true);
   box(0,.653,-.806,1.212,.184,3.109,navy);box(0,.547,-.806,1.194,.059,3.106,edge);
   for(let z of [-1.852,.314]){box(0,.286,z,.164,.552,.164,metal);box(0,.064,z,1.574,.124,.204,rubber)}
   // Uprights and side rails frame the bar's path without hiding the grip.
   for(const side of [-1,1]){
     const x=side*1.315
     box(x,.062,-1.15,.27,.118,1.78,rubber)
     box(x,1.724,-1.62,.115,3.38,.119,metal)
     box(x,2.04,-1.15,.095,.12,1.09,edge)
     box(x,3.16,-1.51,.097,.108,.331,cyan)
   }
 }
 if(id==='pulldown'){
   let mid=center('palm');stick(add(mid,[-1.316,0,0]),add(mid,[1.316,0,0]),.064,metal);
   for(let s of [-1,1])stick(add(mid,[s*.856,0,0]),add(mid,[s*1.321,0,0]),.08,navy);
   const top=[0,4.319,.538];stick(mid,top,.024,cyan,6);bead(top,.079,cyan)
   stick([0,.102,1.081],[0,4.319,1.081],.075,metal)
   stick([0,4.319,1.081],top,.075,metal)
   box(0,.07,.83,1.52,.14,.664,rubber)
   stick([0,1.141,1.081],[0,1.141,.338],.064,metal)
   stick([-.751,1.141,.338],[.751,1.141,.338],.118,navy)
 }
 if(id==='bandrow'){
   const top=[0,2.855,2.064];bead(top,.086,cyan);
   box(0,1.586,2.202,.149,3.17,.162,navy)
   box(0,.091,2.202,.893,.172,.473,metal)
   stick(top,[0,2.855,2.202],.061,edge)
   for(let l of limbs)stick(l.palm,top,.033,cyan,7)
 }
 if(id==='pallof'){
   const peg=[side*1.949,2.773,.385];
   box(peg[0],1.726,.281,.136,3.452,.143,navy);
   box(peg[0],.088,.28,.342,.156,.694,edge);
   box(peg[0],2.773,.294,.18,.127,.261,metal);
   bead(peg,.087,aqua);stick(peg,center('palm'),.037,cyan,8)
 }
 if(id==='chestStretch'){
   const x=side*1.595;
   box(x,2.122,.162,.391,4.244,.174,navy);
   box(x-side*.152,2.131,.168,.091,4.263,.149,edge);
   box(x-side*.118,2.131,.093,.034,4.263,.041,cyan);
   box(x-side*.09,4.247,.316,.862,.091,.245,edge)
 }
 if(id==='latStretch'){
   box(0,1.564,2.66,2.204,.175,.855,edge);
   box(0,1.596,2.229,2.205,.042,.035,cyan);
   box(0,.751,2.708,1.817,1.505,.716,navy);
   box(0,.063,2.711,1.913,.127,.792,metal)
 }
 if(id==='bike'){
   const spindle=[0,.594,.292],bearing=[0,.585,1.108],post=[0,1.397,-.428];
   for(let z of [-.861,1.09]){
     stick([-.784,.08,z],[.784,.08,z],.082,metal);
     for(let s of [-1,1])stick([s*.668,.08,z],[s*.799,.08,z],.098,rubber)
   }
   stick([0,.072,-.845],[0,.072,1.104],.102,edge);
   stick(post,[0,.094,.108],.094,metal);
   stick([0,1.209,-.354],[0,.129,-.854],.088,navy);
   stick([0,.109,.944],[0,2.456,1.471],.082,metal);
   stick([0,.741,-.12],[0,1.527,1.295],.098,navy);
   stick([-.761,2.466,1.462],[.761,2.466,1.462],.071,navy);
   for(let s of [-1,1])stick([s*.643,2.466,1.462],[s*.784,2.466,1.462],.079,cyan);
   ell((x,y,z)=>[x,y,z],0,1.436,-.439,.423,.123,.414,rubber,20);
   tube([[-.16,.001,metal],[-.157,.121,cyan],[-.144,.458,navy],[-.132,.502,cyan],[-.119,.534,edge],[-.08,.549,navy],[.08,.549,navy],[.119,.534,edge],[.132,.502,cyan],[.144,.458,navy],[.157,.121,cyan],[.16,.001,metal]].map(([x,r,c])=>[add(bearing,[x,0,0]),r,c]),Z,28);
   stick([-.231,.598,.292],[.231,.598,.292],.191,navy,18);
   for(let l of limbs){
     const end=[l.s*.231,l.ankle[1]-.146,l.ankle[2]+.196];
     const hub=add(spindle,[l.s*.231,0,0]);stick(hub,end,.043,metal);bead(hub,.063,cyan);
     box(l.s*.394,end[1]-.027,end[2],.426,.058,.271,rubber)
   }
 }
 if(chair){
   let z=id==='pulldown'?-.29:-.872;
   box(0,chair-.057,z,1.346,.122,.931,edge);
   for(let s of [-1,1])for(let f of [-1,1])box(.54*s,chair*.457,z+f*.377,.097,chair*.89,.097,metal)
   if(id!=='pulldown'){
     for(const s of [-1,1])box(s*.547,1.23,z-.405,.098,1.19,.107,metal)
     box(0,1.666,z-.405,1.278,.349,.115,edge)
   }
 }
 if(id==='balance'){
   let x=-side*1.429;
   box(x,.801,.689,.893,.135,.83,edge);
   box(x,1.699,.276,.899,.153,.135,edge);
   for(let s of [-1,1])for(let f of [-1,1]){let h=f<0?1.694:.76;box(x+.354*s,h/2,.681+f*.395,.095,h,.095,metal)}
 }
 }
 ctx.clearRect(0,0,w,h)
 if(!thumb&&!water){
   ctx.save()
   const mx=w*.5,my=bY+scale*.025,rx=min(w*.415,scale*(ground||lying?3.14:2.36)),ry=min(h*.088,rx*.208,h-my-scale*.12)
   function mat(fill){
     ctx.fillStyle=fill;ctx.beginPath()
     ctx.moveTo(mx-rx*.72,my-ry*.76);ctx.quadraticCurveTo(mx-rx*.61,my-ry,mx-rx*.49,my-ry)
     ctx.lineTo(mx+rx*.77,my-ry);ctx.quadraticCurveTo(mx+rx*.86,my-ry,mx+rx*.89,my-ry*.62)
     ctx.lineTo(mx+rx*.99,my+ry*.56);ctx.quadraticCurveTo(mx+rx*1.025,my+ry*.97,mx+rx*.88,my+ry)
     ctx.lineTo(mx-rx*.87,my+ry);ctx.quadraticCurveTo(mx-rx*1.052,my+ry,mx-rx*.97,my+ry*.456)
     ctx.closePath();ctx.fill()
   }
   let grad=ctx.createLinearGradient(0,my-ry,0,my+ry);grad.addColorStop(0,'#57bfac');grad.addColorStop(1,'#81d9bc')
   ctx.shadowBlur=scale*.19;ctx.shadowOffsetY=scale*.084;ctx.shadowColor='#2d796a38'
   ctx.translate(0,scale*.062);mat('#399f90');ctx.shadowColor='transparent';ctx.translate(0,-scale*.062);mat(grad)
   ctx.restore()
 }
 if(!water){
 function shade(x,y,rx,ry,c){
   ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);let g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,c);g.addColorStop(1,'rgba(10,65,53,0)');ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 shade(w/2,bY,scale*(ground||lying?2.39:1.39),scale*.285,'rgba(49,81,47,.32)')
 for(let leg of limbs){
   for(let pt of [leg.ankle,leg.wr,leg.knee])if(pt[1]<.32){let a=project([pt[0],0,pt[2]]);shade(a[0],a[1],scale*.478,scale*.104,'rgba(32,55,32,.38)')}
 }
 if(wall){
   let pp=[[-1,0],[1,0],[1,4.64],[-1,4.64]].map(([x,y])=>project([x,y,wall]))
   ctx.save();ctx.beginPath();pp.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()
   ctx.lineWidth=max(1.2,scale*.028);ctx.fillStyle='#efffff92';ctx.fill();ctx.strokeStyle='#70bbaa';ctx.stroke();ctx.restore()
 }
 }
 if(water){
   ctx.save();
   for(let i=0;i<9;i++){
     ctx.beginPath();
     for(let j=0;j<=40;j++){
       const x=(i-4)*.394,z=-2.403+.134*j;
       const a=project([x,1.281+.047*sin(z*5+tau*t*2+x),z]);
       if(j)ctx.lineTo(a[0],a[1]);else ctx.moveTo(a[0],a[1])
     }
     ctx.lineWidth=max(1,scale*.019);
     ctx.strokeStyle=i%2?'rgba(38,155,183,.68)':'rgba(50,154,221,.36)';
     ctx.stroke()
   }
   ctx.restore()
 }
 let tmp=render.tmp||(render.tmp=document.createElement('canvas'))
 if(tmp.width!==w||tmp.height!==h){tmp.width=w;tmp.height=h}
 tmp.getContext('2d').putImageData(buff.img,0,0);ctx.drawImage(tmp,0,0)
}
window.frog=render;window.angles=palette;window.demoIds=Object.keys(palette);window.motionValue=motionValue
})();
