"use strict";
const P=DB.places, B=DB.book, E=DB.events.map(([d,day,k,p,title,desc,ref,path,main],i)=>({d,day,k,p,title,desc,ref,path,main,i,year:d.slice(0,4),str:[d.slice(0,4)+'年'+day,k,p,title,desc,path].join(' ')}));
const phases=[
['1832','禁烟前奏','1832 — 1840.06','从吴淞侦察、虎门设防到九龙和穿鼻，缉私逐渐变成政府之间的对抗。远征军抵粤之前，作者区分了九起海上事件与其中两次双方动用国家武力的交火。'],
['1840-06-21','北上大沽','1840.06 — 12','虎门有守军，英舰却直取定海，再北上大沽。前线、翻译和驿递先后改变了北京对战争的理解。'],
['1841-01-01','虎门失守','1841.01 — 02','沙角、大角和横档防线先后被破。广东交涉没有落成双方同意的条约，此时浙江却通过停战和交还俘虏收回定海。'],
['1841-03-01','广州攻防','1841.03 — 08','从省河正面炮击到迂回越秀山，广州丧失制高点。先有赎城协议，后有三元里的民众抵抗。'],
['1841-08-10','闽浙战局','1841.08 — 1842.03','第二次北上沿厦门、定海、镇海推进，终至宁波。清军分路反攻三城，败退钱塘江以北。'],
['1842-03-18','乍浦吴淞','1842.03 — 06','从刘韵珂的密折到耆英赴浙，清廷试探求和。英军集结后横渡杭州湾，突破吴淞口，进入上海。'],
['1842-07-01','沿江迫宁','1842.07 — 08','长江与运河在镇江、瓜洲相接。英军截断漕运后进逼南京，前线交涉的速度超过了朝廷批复的速度。'],
['1842-08-30','战后回望','1842.08 以后','战争在南京签约时结束。本段继续追踪批复、退兵、税则、虎门及美法条约、台湾俘虏与广州入城争议。末三条是作者对二十世纪的回望。']];
function lastLE(array,n,fn=x=>x){let j=0;for(let i=1;i<array.length&&fn(array[i])<=n;i++)j=i;return j}
for(const e of E)e.phase=lastLE(phases,e.d,x=>x[0]);
const segs=phases.map((p,j)=>E.filter(e=>e.phase==j)),ids=Object.keys(DB.heads).map(Number).sort((a,b)=>a-b);
function chapter(num){if(+num<41)return '卷首';return DB.heads[DB.chapters[lastLE(DB.chapters,+num)]]||'自序'}
function section(num){if(+num<41)return '卷首';return DB.heads[ids[lastLE(ids,+num)]]}
function ranges(ref){return String(ref).split(',').map(g=>{const [f,t]=g.split('-').map(Number);return [f,t||f]})}
function labelRef(ref){let n=ranges(ref)[0][0],ch=chapter(n).split('　')[0],s=section(n);return s===chapter(n)?s:ch+' · '+s.replace(/^[一二三四五六七八九十]+　/,'')}
function date(e){return e.year+'年'+(e.day.startsWith('年')?e.day.slice(1):e.day)}
const K=['战事','调兵','决策','交涉','民间','战后'],colors={英:'#ae3e2e',清:'#245386',文:'#a16c22',民:'#347961'},kColors=['#a83a29','#2a5780','#815d24','#31685e','#6d5383','#7f5b47'];
const routes={},rev=a=>a.slice().reverse(),water=name=>DB.rivers.filter(r=>r[0]===name).flatMap(r=>r[2]);
function way(a,b,points){routes[a+'>'+b]=points;routes[b+'>'+a]=rev(points)}
const tokm=111.2,Y=t=>Math.log(Math.tan(Math.PI*(90+Math.max(-83,Math.min(83,t)))/360))*180/Math.PI,lat=y=>Math.atan(Math.sinh(y*Math.PI/180))*180/Math.PI;
function near(points,p){return points.reduce((z,q,i)=>Math.hypot(q[0]-p[0],q[1]-p[1])<Math.hypot(points[z][0]-p[0],points[z][1]-p[1])?i:z,0)}
function alongRiver(pt,names){for(let i=0;i<names.length-1;i++)for(let j=i+1;j<names.length;j++){let a=names[i],b=names[j],k=near(pt,P[a]),l=near(pt,P[b]);way(a,b,k<l?pt.slice(k,l+1):rev(pt.slice(l,k+1)))}}
const CJ=water('长江').concat(water('长江口'),[[121.31,31.537],[121.38,31.53],[121.513,31.436]]);
alongRiver(CJ,['南京','镇江','圌山','江阴','吴淞']);
alongRiver(water('甬江'),['宁波','镇海','招宝山']);alongRiver(water('黄浦江'),['吴淞','上海']);
const zhu=water('珠江'),hu=water('狮子洋').concat([[113.58,22.83],[113.609,22.80]]);
alongRiver(zhu.concat(hu),['缯步','白鹅潭','西炮台','广州商馆','海珠炮台','二沙尾','猎德','琵洲','琶洲','黄埔','乌涌','上横档岛','虎门']);
alongRiver(water('河南水道'),['凤凰岗','大黄滘','黄埔']);
way('凤凰岗','白鹅潭',[[113.242,23.107]]);way('澳门','西江水道',[[113.51,22.13],[113.43,22.12],[113.33,22.095],[113.23,22.19],[113.18,22.4]]);
way('西江水道','莲花山',[[113.1,22.72],[113.19,22.84],[113.36,22.87],[113.49,22.895]]);
way('香港','虎门',[[114.115,22.289],[114.05,22.327],[113.94,22.335],[113.76,22.43],[113.65,22.66]]);
way('广州','香港',zhu.slice(11).concat(hu,rev(routes['香港>虎门'])));
way('广州','虎门',zhu.slice(11).concat(hu));way('澳门','香港',[[113.7,22.16],[113.866,22.146],[114.028,22.188],[114.1,22.27]]);
way('澳门','黄埔',[[113.65,22.15],[113.74,22.32],[113.671,22.66],[113.61,22.79],...rev(hu)]);
const HK=[[114.1,22.27],[114.09,22.17],[114.31,21.98]],mac=[[113.65,22.09],[113.92,21.92],[114.31,21.98]],xm=[[115.46,22.34],[116.46,22.89],[117.37,23.37],[118.25,24.02],[118.232,24.32],[118.127,24.404]],dh=[[118.437,24.234],[119.18,24.74],[120.04,25.24],[120.7,26.41],[121.57,27.43],[122.14,28.25],[122.43,29.14]],isle=[[122.316,29.5],[122.34,29.823],[122.223,29.929],[122.11,29.963]],bohai=[[122.212,29.92],[122.494,29.93],[122.68,30.36],[122.69,31.55],[123.15,33.01],[123.48,35.51],[123.22,37.24],[122.91,37.73],[121.87,38.11],[120.74,38.28],[119.45,38.52],[118.45,38.85]];
way('澳门','厦门',mac.concat(xm));way('澳门','南韭山岛',mac.concat(xm.slice(0,3),dh));way('香港','厦门南水道',HK.concat(xm.slice(0,-1)));way('厦门','定海',rev(xm.slice(4)).concat(dh,isle));way('南韭山岛','定海',isle);
way('定海','大沽',bohai);way('定海','澳门',rev(mac.concat(xm.slice(0,3),dh,isle)));way('厦门','穿鼻山岛',rev(xm.slice(4)).concat(dh,isle,[[122.042,29.933]]));
way('定海','镇海',[[122.047,29.951],[121.99,29.961],[121.884,29.975],[121.791,29.974]]);
way('定海','黄牛礁',[[122.057,29.95],[121.97,29.974]]);way('黄牛礁','镇海',[[121.814,29.993],[121.756,29.971]]);
way('定海','宁波',routes['定海>镇海'].concat(rev(water('甬江').slice(1,6))));
way('黄牛礁','乍浦',[[121.862,30.14],[121.75,30.388],[121.443,30.49],[121.178,30.557]]);
way('乍浦','鸡骨礁',[[121.27,30.568],[121.53,30.54],[121.95,30.58],[122.15,30.86]]);
way('鸡骨礁','吴淞',[[122.04,31.263],[121.79,31.302],[121.592,31.398]]);
way('香港','吴淞',HK.concat(xm.slice(0,3),dh,[[122.593,29.39],[122.79,30.7],P.鸡骨礁],routes['鸡骨礁>吴淞']));
way('吴淞','长江口',[[121.62,31.407],[121.79,31.348]]);
way('伦敦','苏伊士',[[1.27,51.46],[1.54,50.93],[-4.9,49.4],[-10.2,43.28],[-10.12,36.55],[-5.4,35.97],[7.7,37.83],[14.13,35.7],[29.97,31.3]]);
way('苏伊士','孟买',[[33.94,27.6],[37.32,21.28],[43.33,12.64],[46.27,12.04],[52.45,13.05],[59.83,17.14],[68.62,18.32]]);
way('孟买','澳门',[[72.6,14.32],[76.84,7.32],[80.4,5.28],[90.99,6.97],[95.25,6.66],[98.46,4.57],[103.59,1.11],[104.41,1.16],[107.9,7.81],[112.46,14.34],[114.16,20.58],[113.84,21.9]]);
way('澳门','吴淞',mac.concat(xm.slice(0,3),dh,[[122.593,29.39],[122.79,30.7],P.鸡骨礁],routes['鸡骨礁>吴淞']));
way('澳门','厦门南水道',mac.concat(xm.slice(0,-1)));
way('广州商馆','澳门',routes['广州商馆>黄埔'].concat([P.黄埔],routes['黄埔>澳门']));
way('广州','澳门',routes['广州>虎门'].concat([[113.66,22.63],[113.7,22.31],[113.61,22.14]]));
way('凤凰岗','广州商馆',[[113.244,23.108],[113.233,23.11],[113.237,23.117]]);
way('白鹅潭','缯步',[[113.237,23.115],[113.231,23.123],[113.228,23.134]]);
way('上海','松江',[[121.484,31.203],[121.476,31.173],[121.443,31.159],[121.446,31.102],[121.474,31.047],[121.447,31.008],[121.393,31.008],[121.325,31.01]]);
way('运河口','镇江西门',[[119.421,32.213]]);
way('镇江西门','镇江南门',[[119.423,32.205],[119.427,32.2]]);
way('乍浦东岸','乍浦',[[121.13,30.599],[121.119,30.602],[121.11,30.602]]);
way('乍浦城南','乍浦',[[121.102,30.598]]);
way('金鸡山东滩','蟹沙岭',[[121.773,29.951],[121.767,29.948]]);
way('笠山','金鸡山',[[121.759,29.956],[121.75,29.954]]);
function routePts(a,b,kind){return [P[a],...(kind==='文'?[]:(routes[a+'>'+b]||[])),P[b]]}
function paths(e){return !e||!e.path?[]:e.path.split('/').map(z=>{let names=z.slice(2).split('>'),kind=z[0],pts=[];names.slice(1).forEach((a,i)=>pts.push(...routePts(names[i],a,kind)));return {kind,pts,names}})}
E.forEach(e=>e.routes=paths(e));
const legs=[
['1840','绕过虎门，直抵大沽','澳门 · 定海 · 大沽','1840-06-22','伯麦绕过',[[...mac,...xm.slice(0,3),...dh,P.南韭山岛,...isle,P.定海,...bohai,P.大沽]]],
['1841','再度北上，攻入浙东','香港 · 厦门 · 定海 · 宁波','1841-08-21','舰队主力再度',[[P.香港,...HK,...xm,P.厦门,...rev(xm.slice(4)),...dh,...isle,P.定海,...routes['定海>宁波'],P.宁波]]],
['1842','横渡杭州湾，溯江至南京','宁波 · 乍浦 · 吴淞 · 镇江 · 南京','1842-05-07','英军撤出宁波',[[P.宁波,...water('甬江'),P.黄牛礁,...routes['黄牛礁>乍浦'],P.乍浦,...routes['乍浦>鸡骨礁'],P.鸡骨礁,...routes['鸡骨礁>吴淞'],P.吴淞,...routes['吴淞>南京'],P.南京]]]];
legs[0][5][0].unshift(P.澳门);
const locations=Object.keys(P),keyPlaces=['广州','北京','南京','定海','厦门','大沽','香港','虎门','上海','镇江','镇海','宁波','乍浦','吴淞','澳门','天津','福州','杭州','基隆','台湾府','济南','黄埔','九龙','扬州','苏州','盛京','伦敦','孟买','巴黎','华盛顿'].filter(x=>P[x]);
const includesPlace=(e,p)=>e.p===p||e.routes.some(r=>r.names.includes(p));
const byPlace=Object.fromEntries(locations.map(p=>[p,E.filter(e=>includesPlace(e,p))]));
const views={'全局':[107.4,20.6,129,41.3],'珠江口':[113.07,21.94,114.48,23.3],'虎门':[113.55,22.704,113.717,22.848],'广州':[113.184,23.032,113.405,23.188],'厦门':[117.94,24.31,118.31,24.65],'浙东':[121.05,29.57,122.35,30.25],'杭州湾':[120.18,29.53,122.67,31.65],'长江下游':[118.47,31.01,122.61,32.58],'京津':[115.88,38.48,119.65,40.46],'世界':[-82,-4,126,57]};
function theatre(e){if(!e)return '全局';let [x,y]=P[e.p];if(x<90)return '世界';if(y>38&&x>115&&x<120)return '京津';if(y>22.69&&y<22.85&&x>113.53&&x<113.72)return '虎门';if(x>113.18&&x<113.46&&y>23.03&&y<23.19)return '广州';if(x>113&&x<114.5&&y>21.94&&y<23.31)return '珠江口';if(x>117.9&&x<118.31&&y>24.31&&y<24.66)return '厦门';if(x>121&&x<122.4&&y>29.57&&y<30.26)return '浙东';if(x>118.47&&x<122.61&&y>31&&y<32.6)return '长江下游';if(x>120.1&&x<122.68&&y>29.5&&y<31.7)return '杭州湾';return '全局'}
const codeFor={广州:'广东',虎门:'广东',珠江口:'广东',厦门:'福建',浙东:'浙江',杭州湾:'江浙',长江下游:'江苏',京津:'直隶'};




const $=s=>document.getElementById(s),cv=$('sea'),ctx=cv.getContext('2d'),bg=document.createElement('canvas'),bgc=bg.getContext('2d'),stage=$('stage');
const pal=['#ac3827','#1c666e','#684783'], font='"Microsoft YaHei","PingFang SC",sans-serif',song='"Songti SC","SimSun",serif';
let flagHits=[],W=0,H=0,ratio=1,cam=null,raf=0,active=null,follow=true,leg=-1,mainOnly=false,queue=E,group='',visible=new Set(['英','清','文','民']),legOn=new Set([0,1,2]),spots=[],viewName='全局',lastBG='',modalType='',playing=false,timer=0;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),fit=(box,top=55,btm=43,pad=36)=>{let [l,b,r,t]=box,u=Y(t),v=Y(b),s=Math.max(1,Math.min(Math.max(75,W-2*pad)/(r-l),Math.max(80,H-top-btm)/(u-v)));return {x:(l+r)/2,y:(u+v)/2+(top-btm)*.5/s,s}};
function XY(q){return [W/2+(q[0]-cam.x)*cam.s,H/2+(cam.y-Y(q[1]))*cam.s]}
function bounds(points,frac=.12,minimum=.08){let x=points.map(q=>q[0]),y=points.map(q=>q[1]),l=Math.min(...x),r=Math.max(...x),t=Math.max(...y),b=Math.min(...y),a=Math.max(minimum,r-l,t-b)*frac;return [l-a,b-a,r+a,t+a]}
function eventCam(e,local=false){
 if(!e)return fit(views['全局']);
 let p=P[e.p],region=theatre(e),pts=[p,...e.routes.filter(r=>r.kind!=='文').flatMap(r=>r.pts)];
 const box=focusBox(e);
 if(box&&(local||e.title.startsWith('英舰主攻西岸')||e.routes.every(r=>r.pts.every(([x,y])=>x>=box[0]&&x<=box[2]&&y>=box[1]&&y<=box[3]))))return fit(box,65,58,W<520?48:78);
 if(!local&&e.fight>=0&&group===battles[e.fight][0]){
  const set=fightSets[e.fight],all=set.flatMap(x=>[P[x.p],...x.routes.filter(r=>r.kind!=='文').flatMap(r=>r.pts)]);
  let span=bounds(all,.11,.09);
  if(span[2]-span[0]<1.4&&span[3]-span[1]<1.4)return fit(span,68,55,55)
 }
 if(!local&&pts.length>1&&e.routes.some(r=>r.kind!=='文')&&e.routes.every(r=>r.kind!=='英'||r.pts.every(q=>q[0]>95))){
  let bb=bounds(pts,.11,.13);if(bb[2]-bb[0]>0.07||bb[3]-bb[1]>0.07)return fit(bb,69,55,52);
 }
 if(region==='世界')return fit([p[0]-13,p[1]-8,p[0]+13,p[1]+8]);
 if(region!=='全局')return fit(views[region],60,44,38);
 return fit([p[0]-2.4,p[1]-1.9,p[0]+2.4,p[1]+1.9]);
}
function changeCam(dest,smooth=true){
 if(layout==='read'){cancelAnimationFrame(raf);cam=dest;return}
 cancelAnimationFrame(raf);$('hover').hidden=true;const a=cam,start=performance.now();
 if(!a||!smooth||matchMedia('(prefers-reduced-motion: reduce)').matches){cam=dest;draw();return}
 const k=Math.min(a.s,dest.s,Math.min(W,H)*1.9/Math.max(.002,Math.hypot(a.x-dest.x,a.y-dest.y)));
 function run(now){let f=Math.min(1,(now-start)/570),v=f*f*(3-2*f),s=Math.exp((1-v)*Math.log(a.s)+v*Math.log(dest.s));
 s=Math.max(1,s*Math.pow(Math.min(1,k/Math.sqrt(a.s*dest.s)),Math.sin(v*Math.PI)**2));
 cam={x:a.x+v*(dest.x-a.x),y:a.y+v*(dest.y-a.y),s};draw();if(f<1)raf=requestAnimationFrame(run)}
 if(Math.abs(a.s-dest.s)<.0001&&Math.abs(a.x-dest.x)+Math.abs(a.y-dest.y)<.0001){draw();return}raf=requestAnimationFrame(run)
}
function resize(){
 // A rotation or layout change invalidates captured screen coordinates.
 pointers.clear()
 drag=null
 let w=Math.round(stage.clientWidth),h=Math.round(stage.clientHeight);if(w<5||h<5){if(layout==='read')paintRuler();return}
 W=w;H=h;ratio=Math.min(window.devicePixelRatio||1,2);
 for(let c of [cv,bg]){c.width=Math.round(w*ratio);c.height=Math.round(h*ratio);c.getContext('2d').setTransform(ratio,0,0,ratio,0,0)}
 lastBG='';changeCam(viewName&&views[viewName]?fit(views[viewName]):follow?eventCam(active):cam||fit(views['全局']),false);paintRuler()
}
function trace(c,pts,close=false){c.beginPath();for(let i=0;i<pts.length;i++){let [x,y]=pts[i];if(i)c.lineTo(x,y);else c.moveTo(x,y)}if(close)c.closePath()}
function stroke(c,color,w,dash=[]){c.strokeStyle=color;c.lineWidth=w;c.setLineDash(dash);c.stroke();c.setLineDash([])}
function fill(c,color){c.fillStyle=color;c.fill()}
function dot(c,x,y,r,color,border='',w=1){c.beginPath();c.arc(x,y,r,0,Math.PI*2);if(color)fill(c,color);if(border)stroke(c,border,w)}
function word(c,str,x,y,size,color,face=font,halo='',thick=3,al='center',weight='normal'){
 c.textAlign=al;c.textBaseline='middle';c.font=weight+' '+size+'px '+face;
 if(halo){c.strokeStyle=halo;c.lineJoin='round';c.lineWidth=thick;c.strokeText(str,x,y)}c.fillStyle=color;c.fillText(str,x,y)
}
let land=DB.land.map(poly=>{let pts=poly.map(([x,y])=>[x/10000,Y(y/10000)]);let xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1]);return {pts,l:Math.min(...xs),r:Math.max(...xs),b:Math.min(...ys),t:Math.max(...ys)}});
let dust=document.createElement('canvas');dust.width=dust.height=180;let dc=dust.getContext('2d'),seed=516;
function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
for(let i=0;i<5000;i++){dc.fillStyle=i%2?'#6c562414':'#ffffff30';dc.fillRect(rand()*180,rand()*180,rand()*1.5+.2,rand()*1.4+.2)}
const relief=[[[110.9,37.6],[113.3,39.6],[114.8,40.25],[116.05,40.7],[118.35,40.9],[120.4,41.5]],[[113.95,39.8],[113.54,38.2],[113.38,36.7],[112.36,35.27],[111.57,34.9]],[[103.75,32.87],[106.07,33.51],[108.06,33.85],[110.24,33.77],[112.2,33.6]],[[105.05,28.4],[106.9,28.28],[109.1,28.7],[110.7,29.7],[111.3,30.47]],[[109,25],[111.3,24.5],[112.2,25.04],[113.43,24.95],[114.3,25.26],[115.7,25.18]],[[115.4,25.1],[116.55,25.96],[117,27.21],[117.74,27.76],[118.46,28.38],[119.73,28.69],[120.64,29.39]],[[118.3,29.3],[118.08,30.08],[117.44,30.4]],[[113.53,31.69],[114.9,31.64],[116.02,31.23],[116.32,30.87]],[[114.3,28.9],[114.01,27.65],[113.85,26.66]],[[117.19,36.2],[118.52,36.26],[118.84,35.6]],[[126.4,42],[125.5,41.5],[124.3,40.8],[123.45,40.58]],[[126.5,38.3],[127.54,37.92],[128.23,36.83],[128.22,35.66]],[[120.78,22.75],[120.94,23.62],[121.39,24.58]]];
const hills=[];for(let line of relief)for(let i=1;i<line.length;i++){let a=line[i-1],b=line[i];for(let j=0;j<28;j++){let f=rand();hills.push([a[0]*(1-f)+b[0]*f+(rand()-.5)*.73,a[1]*(1-f)+b[1]*f+(rand()-.5)*.55,rand()*.67+.44])}}
function paintLand(){
 let c=bgc,s=cam.s;c.save();c.lineJoin='round';c.lineCap='round';
 let ocean=c.createLinearGradient(0,0,W,H);ocean.addColorStop(0,'#c7ddda');ocean.addColorStop(1,'#a9cace');c.fillStyle=ocean;c.fillRect(0,0,W,H);
 let path=new Path2D();for(let g of land){if((g.l-cam.x)*s>W/2+32||(g.r-cam.x)*s<-W/2-32||(g.b-cam.y)*s>H/2+32||(g.t-cam.y)*s<-H/2-32||Math.max(g.r-g.l,g.t-g.b)*s<.65)continue;
 let lx=NaN,ly=NaN;for(let j=0;j<g.pts.length;j++){let q=g.pts[j],x=W/2+(q[0]-cam.x)*s,y=H/2+(cam.y-q[1])*s;if(Math.abs(x-lx)+Math.abs(y-ly)<.78)continue;if(!j)path.moveTo(x,y);else path.lineTo(x,y);lx=x;ly=y}path.closePath()}
 for(let [width,col] of [[20,'#ecf2e840'],[14,'#427c7f29'],[12,'#dce9de'],[9,'#c8deda'],[5,'#e4eee0'],[2,'#658986']]){c.strokeStyle=col;c.lineWidth=width;c.stroke(path)}
 let sand=c.createLinearGradient(0,0,W*.5,H);sand.addColorStop(0,'#e7dfc5');sand.addColorStop(.6,'#ede8d6');sand.addColorStop(1,'#f2ebd6');c.fillStyle=sand;c.fill(path);
 if(s>7&&s<250){c.save();c.clip(path);c.globalAlpha=Math.min(.6,55/s);for(let q of hills){let [x,y]=XY(q);if(x<-20||x>W+20||y<-20||y>H+20)continue;let r=q[2]*clamp(s*.29,3,15);trace(c,[[x-r,y+r*.25],[x-r*.3,y-r*.7],[x,y-r],[x+r*.85,y+r*.2]]);stroke(c,'#8b8e694d',.9);for(let j=0;j<4;j++){trace(c,[[x-r*.16+j*r*.17,y-r*.78+j*r*.22],[x-r*.16+j*r*.17-r*.35,y-r*.25+j*r*.2]]);stroke(c,'#82846a58',.85)}}c.restore()}
 const grid=[.01,.02,.05,.1,.2,.5,1,2,5,10,15,30,60].find(a=>a*s>=98)||60;
 c.save();c.globalAlpha=.63;
 for(let x=Math.ceil((cam.x-W/s/2)/grid)*grid;x<=cam.x+W/s/2;x+=grid){let px=XY([x,0])[0];trace(c,[[px,0],[px,H]]);stroke(c,'#4e757539',.8,[2,5]);if(px>55&&px<W-50)word(c,+Math.abs(x).toFixed(2)+'°'+(x<0?'W':'E'),px,10,12,'#456464', 'Georgia')}
 for(let y=Math.ceil(lat(cam.y-H/s/2)/grid)*grid;y<=lat(cam.y+H/s/2);y+=grid){let py=XY([0,y])[1];trace(c,[[0,py],[W,py]]);stroke(c,'#4e757539',.8,[2,5]);if(py>85&&py<H-80)word(c,+Math.abs(y).toFixed(2)+'°'+(y<0?'S':'N'),7,py-8,12,'#456464','Georgia','',1,'left')}
 c.restore();
 if(s>5){
 for(let [name,pts] of DB.lakes){trace(c,pts.map(XY),true);fill(c,'#aeced1');stroke(c,'#709ba2',.7)}
 for(let [name,width,pts] of DB.rivers){let canal=name.includes('运河'),major=/^(长江|黄河|珠江|海河|甬江|钱塘江|黄浦江)/.test(name);let a=pts.map(XY);trace(c,a);let w=Math.max(major?1.8:canal?1.4:.93,s*width/(tokm*Math.cos(pts[0][1]*Math.PI/180)));if(w>=3.2)stroke(c,'#76a0a2',w+1);stroke(c,canal?'#629397':w>3?'#b1d0d0':major?'#6fabb4':'#8bb7bb',w,canal?[4,2]:[])}
 }
 c.fillStyle=c.createPattern(dust,'repeat');c.fillRect(0,0,W,H);
 let shade=c.createRadialGradient(W*.5,H*.5,0,W*.5,H*.5,Math.hypot(W,H)*.58);shade.addColorStop(.55,'#6b562300');shade.addColorStop(1,'#6b56231d');c.fillStyle=shade;c.fillRect(0,0,W,H);c.restore();
}
function compass(c){
 const r=W<510?17:25,x=W-(W<510?33:52),y=W<510?90:102;
 if(H<250||W<365)return;
 c.save();c.translate(x,y);dot(c,0,0,r*.82,'','#31565488',.9);dot(c,0,0,r*.64,'','#31565480',.6);
 for(let i=0;i<8;i++){c.rotate(Math.PI/4);let a=i%2?r*1.1:r*.61;trace(c,[[-r*.15,0],[0,-a],[r*.15,0]],true);fill(c,'#f0efdb');stroke(c,'#375652',.65);trace(c,[[0,0],[0,-a],[r*.15,0]],true);fill(c,'#31504b')}
 dot(c,0,0,2.7,'#bc7240','#5e674e');word(c,'北',0,-r-13,13,'#294a47',song,'',1,'center','bold');c.restore()
}
function route(c,points,col,width=2.5,dash=[],alpha=1,tip=true,offset=0){
 let a=points.map(XY).filter((p,i,ar)=>!i||Math.abs(p[0]-ar[i-1][0])+Math.abs(p[1]-ar[i-1][1])>.05);if(a.length<2)return;
 if(offset) a=a.map(([x,y])=>[x+offset,y]);
 c.save();c.globalAlpha=alpha;c.lineCap=c.lineJoin='round';trace(c,a);stroke(c,'#fff8e3d9',width+1.9,dash);stroke(c,col,width,dash);
 const dist=[0];for(let i=1;i<a.length;i++)dist.push(dist[i-1]+Math.hypot(a[i][0]-a[i-1][0],a[i][1]-a[i-1][1]));
 let total=dist[dist.length-1];if(tip&&total>17){
 let n=Math.max(1,Math.min(36,Math.ceil(total/127)));for(let j=0;j<n;j++){
 let p=total*(j+.65)/n,i=dist.findIndex(v=>v>=p),[ax,ay]=a[i-1],[x,y]=a[i],f=(p-dist[i-1])/(dist[i]-dist[i-1]||1);c.save();c.translate(ax+(x-ax)*f,ay+(y-ay)*f);c.rotate(Math.atan2(y-ay,x-ax));let z=width*.3+.35;trace(c,[[6*z,0],[-5*z,-4.6*z],[-3*z,0],[-5*z,4.6*z]],true);fill(c,col);stroke(c,'#fff6da',.7);c.restore()}}
 c.restore()
}
function draw(){
 if(!cam||!W||stage.hidden)return;
 let c=ctx,s=cam.s,key=[cam.x,cam.y,cam.s,W,H].join(',');if(lastBG!==key){paintLand();lastBG=key}
 c.drawImage(bg,0,0,W,H);c.lineCap='round';c.lineJoin='round';
 tacticalScene(c);flagHits=[];const home=!active,world=s<9,dense=s>110,small=W<570,ap=active&&active.p;
 if(home){
  for(let j=0;j<3;j++)if(!portMap&&legOn.has(j)&&(leg<0||leg===j))for(let path of legs[j][5])route(c,path,pal[j],small?2.3:2.9,j===1?[7,4]:[],.98,true,j===1&&leg<0&&s<75?5:0);
 }else{
  let recent=E.slice(Math.max(0,active.i-90),active.i).filter(e=>e.phase===active.phase&&e.routes.length&&(!focusBox(active)||focusBox(e)===focusBox(active)&&active.fight===e.fight)&&(!byTroop.has(e.i)||byTroop.has(active.i))&&(!group||queue.includes(e)));
  let seen=new Set();for(let e of recent.reverse())for(let r of e.routes){if((focusBox(active)&&r.pts.some(q=>Math.hypot(q[0]-P[ap][0],q[1]-P[ap][1])>.13))||(s>220&&r.pts.some(q=>Math.hypot(q[0]-P[ap][0],q[1]-P[ap][1])>1.2))||r.kind==='文'||!visible.has(r.kind)||seen.has(r.names.join('>'))||r.pts.some(p=>p[0]<90))continue;seen.add(r.names.join('>'));route(c,r.pts,colors[r.kind],1.85,r.kind==='清'?[5,4]:[],.47,true)}
  for(let r of active.routes)if(visible.has(r.kind))route(c,r.pts,colors[r.kind],3.3,r.kind==='文'?[3,6]:r.kind==='清'?[8,4]:[],1)
 }
 const used=[[0,0,Math.min(W-55,small?248:348),small?46:64],[W-110,0,W,small?83:120],[W-65,H-172,W,H],[0,H-62,small?90:Math.min(370,W*.5),H],[W-125,H-35,W,H]],collide=box=>used.some(r=>r[0]<box[2]&&r[2]>box[0]&&r[1]<box[3]&&r[3]>box[1]);
 const seenPlaces=new Set(),curNames=active?active.routes.flatMap(r=>r.names):[];
 let order=[ap,...curNames,...(home?[]:E.slice(Math.max(0,active.i-6),active.i).reverse().map(x=>x.p)),...keyPlaces,...locations].filter(x=>x&&!seenPlaces.has(x)&&seenPlaces.add(x));
 spots=[];let labels=[];
 if(portMap)order=ports.concat(['香港']);
 for(let p of order){let [x,y]=XY(P[p]),major=keyPlaces.includes(p),focus=p===ap||portMap&&p==='香港',lit=portMap||focus||curNames.includes(p);
  if(!lit&&active&&active.fight===0&&['定海土城','震远炮城','竹山','大五奎山','晓峰岭'].includes(p))continue;
  if(!lit&&(DB.provinces.includes(p)||DB.tactical.includes(p)&&(!active||s<4600||!localName(p,active))))continue;
  if(x<3||x>W-3||y<3||y>H-3||(!lit&&!major&&s<14))continue;
  if(!lit&&spots.some(q=>Math.hypot(q.x-x,q.y-y)<(dense?10:15)))continue;
  if(!lit&&!major&&!dense&&s<37&&spots.length>17)continue;
  let radius=focus?6:lit?5:major?4.1:3.3;
  spots.push({p,x,y,radius,focus,lit,major});used.push([x-radius-2,y-radius-2,x+radius+2,y+radius+2]);
 }
 for(let v of spots){
 let {p,x,y,radius,focus,lit,major}=v;
 if(!lit&&!major&&s<32)continue;
 let size=focus?18:lit?16:major&&!small?15:14,half=p.length*size/2+(lit?9:2),hh=size/2+(lit?6:3),h=half+radius+(lit?9:5),m=hh+radius+5;
 let sides=[[h,0],[-h,0],[0,-m],[0,m],[h,-m],[-h,-m],[h,m],[-h,m]];
 if(['广州','北京','厦门','南京','杭州','天津','宁波','苏州','镇江','福州','澳门','虎门','四方炮台','上海'].includes(p))sides=[[ -h,0],[0,-m],[-h,-m],[0,m],[-h,m],[h,0],[h,-m],[h,m]];
 if(['定海','大沽','香港','吴淞'].includes(p))sides=[[h,0],[h,m],[h,-m],[0,-m],[0,m],[-h,0]];
 let best=null;
 for(let [dx,dy] of sides){let a=x+dx,b=y+dy,box=[a-half,b-hh,a+half,b+hh];if(box[0]<4||box[2]>W-4||box[1]<8||box[3]>H-7||collide(box))continue;best=[a,b,box];break}
 if(!best&&focus){let a=clamp(x,half+5,W-half-5),b=clamp(y-m,hh+5,H-hh-5);best=[a,b,[a-half,b-hh,a+half,b+hh]]}
 if(best){used.push(best[2]);v.box=best[2];labels.push([v,best,size])}
 }
 function note(str,x,y,n,sea=false,angle=0){
 let [a,b]=XY([x,y]),w=str.length*n*.45,box=[a-w,b-n*.65,a+w,b+n*.65];if(box[0]<5||box[2]>W-6||box[1]<10||box[3]>H-9||collide(box))return;
 c.save();c.translate(a,b);c.rotate(angle);word(c,str,0,0,n,sea?'#346769ab':'#6b654e9c',song,'',0,'center','normal');c.restore();used.push(box)
 }
 if(s>8&&s<105){
 let n=clamp(s*.7,15,22);
 for(let [str,a,b] of [['直 隶',115,38.4],['山 东',117.4,36.34],['河 南',113.62,33.7],['山 西',112.12,37.32],['江 苏',119.7,33.6],['安 徽',116.79,31.32],['浙 江',120.2,28.82],['江 西',115.42,27.34],['福 建',117.7,26.2],['湖 南',111.38,27.57],['湖 北',112,30.9],['陕 西',108.26,34.9],['广 东',112.47,23.97],['广 西',108.24,23.6],['四 川',104.24,30.9],['贵 州',106.68,26.69],['朝 鲜',127.46,37.87],['日 本',135.2,35.3]])note(str,a,b,n);
 for(let [str,a,b] of [['渤 海',119.78,39.09],['黄　海',124.54,34.67],['东　海',125.87,27.94],['南　海',116.82,20.4],['长 江',114.86,30.4],['黄 河',115.84,34.68],['台 湾',120.9,23.65]])note(str,a,b,Math.min(21,n),true);
 }else if(s>=105){for(let [str,a,b] of [['杭 州 湾',121.58,30.47],['甬 江',121.64,29.92],['舟 山 岛',122.112,30.08],['长 江',120.8,31.96],['长 江 口',121.75,31.426],['京杭运河',119.448,32.54],['太 湖',120.16,31.16],['省 河',113.29,23.112],['河 南 水 道',113.336,23.05],['珠 江',113.382,23.104],['狮 子 洋',113.537,22.92],['伶 仃 洋',113.739,22.39],['厦门岛',118.134,24.507],['鼓浪屿',118.063,24.445],['金 门',118.362,24.45],['广 州 城',113.262,23.127],['大 屿 山',113.943,22.236],['东 水 道',113.616,22.793],['西 水 道',113.589,22.789],['大 沽 口',117.866,38.963],['钱 塘 江',120.54,30.27]])note(str,a,b,15,true)}
 else{for(let [str,a,b] of [['大 西 洋',-35,35],['印 度 洋',77,-10],['太 平 洋',159,26],['非 洲',19,9],['欧 洲',22,52],['亚　洲',82,48]])note(str,a,b,17,true)}
 if(home&&s>11&&s<40&&W>=690&&H>395){
   const flags=[[123.29,35.4,1,-.085,'1840','北上大沽'],[119.63,25.18,1,-.057,'1841','转战闽浙'],[119.40,32.21,-1,-.108,'1842','溯江迫宁']];
   flags.forEach(([lon,la,dir,off,yr,n],j)=>{if(!legOn.has(j))return;let [x,y]=XY([lon,la]),a=x+dir*clamp(W*.142,104,157),d=y+H*off;if(a<85||a>W-85||d<69||d>H-68)return;c.save();trace(c,[[x,y],[a-dir*70,d],[a,d]]);stroke(c,pal[j],1.2);dot(c,x,y,3,pal[j],'#fff',1.2);c.fillStyle='#fffdf0f5';c.strokeStyle=pal[j];c.lineWidth=1;c.fillRect(a-66,d-16,132,32);c.strokeRect(a-66,d-16,132,32);word(c,yr,a-38,d+.6,17,pal[j],'Georgia','',1,'center','bold');word(c,n,a+22,d+.6,15,pal[j],song,'',1,'center','bold');c.restore();flagHits.push({j,x:a,y:d})});
 }
 for(let v of rev(spots)){
 let {x,y,p,radius,lit,focus,major}=v;let col=focus?'#a43625':lit?'#af582c':major?'#193e3b':'#577470';
 if(lit||home&&['广州','定海','大沽','南京','厦门','吴淞'].includes(p))dot(c,x,y,radius+4,focus?'#af302632':'#fffbeb84',focus?'#af392c':'#604e3b8a',1.15);
 if(focus)dot(c,x,y,15,'#b0322112','#b8322277',1.2);
 dot(c,x,y,radius+1,'#fffeef',col,1.2);dot(c,x,y,radius-.75,col);
 }
 for(let [v,[x,y,b],size] of rev(labels)){
 let {p,lit,focus}=v;
 if(lit){c.fillStyle=focus?'#a13a2c':'#224d4a';c.fillRect(b[0],b[1],b[2]-b[0],b[3]-b[1]);word(c,p,x,y+1,size,'#fffdf3',font,'',0,'center','bold')}
 else word(c,p,x,y+.5,size,'#173e3d',font,'#f7f4e7',3.3,'center',v.major?'600':'500')
 }
 if(active&&s>120&&W>595&&H>328&&!focusBox(active))inset(c);compass(c);let k=tokm*Math.cos(lat(cam.y)*Math.PI/180)/cam.s,dist=[.02,.05,.1,.2,.5,1,2,5,10,20,50,100,200,500,1000,2000,5000].filter(v=>v<=83*k).pop()||.01;
 $('scale').innerHTML='<span style="width:'+Math.round(dist/k)+'px"></span>'+(dist>=1?dist+' 公里':Math.round(1000*dist)+' 米');
}
function hit(x,y){let a=spots.filter(q=>Math.hypot(q.x-x,q.y-y)<12).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0]||spots.find(q=>q.box&&x>=q.box[0]&&x<=q.box[2]&&y>=q.box[1]&&y<=q.box[3]);return a&&a.p}
function manual(){cancelAnimationFrame(raf);viewName='';follow=false;syncFollow();$('view').value='';$('hover').hidden=true}
// Keep the map point under the old centroid attached to the new centroid.
function zoom(by,x=W/2,y=H/2,oldX=x,oldY=y){
 if(!cam||stage.hidden)return
 manual()
 const a=cam.s,b=clamp(by*a,Math.min(W/325,H/125),Math.max(14000,W*25))
 cam={
   x:clamp(cam.x+(oldX-W/2)/a-(x-W/2)/b,-180,180),
   y:clamp(cam.y-(oldY-H/2)/a+(y-H/2)/b,-115,115),
   s:b
 }
 draw()
}
const pointers=new Map()
let drag=null
function centroid(){
 const [[x1,y1],[x2,y2]]=[...pointers.values()]
 return {x:(x1+x2)/2,y:(y1+y2)/2,distance:Math.max(1,Math.hypot(x1-x2,y1-y2))}
}
function client(e){let box=cv.getBoundingClientRect();return [e.clientX-box.left,e.clientY-box.top]}
cv.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-150,150)*.0026),...client(e))},{passive:false});
cv.addEventListener('pointerdown',e=>{
 if(e.button>0)return
 const [x,y]=client(e)
 cv.setPointerCapture(e.pointerId)
 pointers.set(e.pointerId,[x,y])
 drag=pointers.size===1?{x,y,a:cam,did:false}:null
 $('hover').hidden=true
})
cv.addEventListener('pointermove',e=>{
 let [x,y]=client(e);
 if(!pointers.has(e.pointerId)){if(e.pointerType==='touch')return;let p=hit(x,y);cv.style.cursor=p||flagHits.some(t=>Math.abs(t.x-x)<66&&Math.abs(t.y-y)<17)?'pointer':'grab';let h=$('hover');h.hidden=!p;if(p){h.textContent=p+' · '+byPlace[p].length+' 条相关事件';h.style.left=clamp(x+14,5,W-h.offsetWidth-5)+'px';h.style.top=clamp(y-46,5,H-43)+'px'}return}
 const old=pointers.size===2&&centroid()
 pointers.set(e.pointerId,[x,y])
 if(old){
   const next=centroid()
   zoom(next.distance/old.distance,next.x,next.y,old.x,old.y)
   return
 }
 if(drag&&Math.hypot(drag.x-x,drag.y-y)>4){manual();drag.did=true;let a=drag.a;cam={s:a.s,x:clamp(a.x+(drag.x-x)/a.s,-180,180),y:clamp(a.y+(y-drag.y)/a.s,-115,115)};draw()}
});
function finishPointer(e){
 if(!pointers.delete(e.pointerId))return
 if(e.type==='pointerup'&&drag&&!drag.did){
   const [x,y]=client(e),p=hit(x,y)
   const flag=flagHits.find(t=>Math.abs(t.x-x)<66&&Math.abs(t.y-y)<17)
   if(flag)playLeg(flag.j)
   else if(p)placePage(p)
 }
 drag=null
 if(pointers.size===1){
   const [x,y]=pointers.values().next().value
   drag={x,y,a:cam,did:true}
 }
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(type,finishPointer)
cv.addEventListener('pointerleave',()=>{$('hover').hidden=true});


let overviewCache;
function inset(c){
 let p=P[active.p],x=W-163,y=H-196,w=93,h=143;
 if(p[0]<106||p[0]>126||p[1]<20||p[1]>42)return;
 const project=([lon,la])=>[w/2+(lon-118.4)*4.88,h/2+(Y(31.4)-Y(la))*4.88];
 if(!overviewCache){
 let buf=document.createElement('canvas');buf.width=w*2;buf.height=h*2;let k=buf.getContext('2d');k.scale(2,2);k.fillStyle='#b6d0d1';k.fillRect(0,0,w,h);
 for(let g of land){if(g.l>129||g.r<106||g.b>Y(44)||g.t<Y(18))continue;
 trace(k,g.pts.map(([x,y])=>[w/2+(x-118.4)*4.88,h/2+(Y(31.4)-y)*4.88]),true);fill(k,'#efe9d5');stroke(k,'#698382',.68)}
 for(let [n,b,a] of DB.rivers)if(n==='长江'||n==='黄河'){trace(k,a.map(project));stroke(k,'#749caa',.8)}
 for(let a of ['北京','南京','广州','厦门','定海']){let [u,v]=project(P[a]);dot(k,u,v,1.9,'#335753')}
 overviewCache=buf;
 }
 let [u,v]=project(p);if(spots.some(q=>q.lit&&q.x>x-24&&q.x<x+w+32&&q.y>y-22&&q.y<y+h+16))return;
 c.save();c.fillStyle='#fffcf2';c.shadowColor='#153e3c3b';c.shadowBlur=7;c.fillRect(x-4,y-4,w+8,h+8);c.shadowBlur=0;c.drawImage(overviewCache,x,y,w,h);c.strokeStyle='#9ea69b';c.lineWidth=.9;c.strokeRect(x,y,w,h);dot(c,x+u,y+v,7,'#c63f2933','#ae3422',1.2);dot(c,x+u,y+v,3.3,'#a73a2b','#fff',1.1);c.restore()
}

let portMap=false;
const ports=['广州','厦门','福州','宁波','上海'];
const icons={search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',book:'<path d="M12 6Q6 2 2 5v15q4-3 10 0 6-3 10 0V5q-4-3-10 1v14"/>',info:'<circle cx="12" cy="12" r="9.5"/><path d="M12 11v6m0-11v1"/>',notes:'<path d="M6 3h13v18H6zM3 8h5m-5 8h5m3-8h5m-5 4h5m-5 4h4"/>',home:'<path d="M3 4l6 2 6-2 6 2v15l-6-2-6 2-6-2zM9 6v15m6-17v15"/>',target:'<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/>',loc:'<path d="M12 22Q4 14 4 10a8 8 0 1 1 16 0q0 4-8 12Z"/><circle cx="12" cy="10" r="2.5"/>',play:'<path d="M6 3l14 9-14 9Z" fill="currentColor" stroke="none"/>',pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',prev:'<path fill="currentColor" stroke="none" d="M19 4 7 12l12 8ZM4 4h2.5v16H4Z"/>',next:'<path fill="currentColor" stroke="none" d="m5 4 12 8-12 8ZM17.5 4H20v16h-2.5Z"/>',close:'<path d="m5 5 14 14M19 5 5 19"/>'};
icons.expand='<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>'
icons.restore='<path d="M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6"/>'
icons.read='<path d="M5 3h14v18H5zM9 8h6m-6 4h6m-6 4h4"/>'
function ico(name,n=19){return '<svg aria-hidden="true" width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>'}
document.querySelectorAll('[data-icon]').forEach(i=>i.outerHTML=ico(i.dataset.icon));
const esc=s=>String(s||'').replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch])),click=(id,doit)=>$(id).onclick=doit;
const button=(action,label,cls='textlink',title='')=>'<button class="'+cls+'" data-act="'+esc(action)+'" title="'+esc(title)+'">'+label+'</button>';
function sourceBtn(ref){return button('read:'+ref,ico('book',19)+'<div><b>'+esc(labelRef(ref))+'</b><span>对照原文 · 文本行 '+ref.split(',').join('、')+'</span></div>','cite')}
const tag=e=>'<span class="tag" style="color:'+kColors[K.indexOf(e.k)]+'">'+e.k+'</span>';
function item(e,act='goto'){return button(act+':'+e.i,tag(e)+'<span><small>'+date(e)+'　'+e.p+(e.main?'　◆ 主线':'')+badge(e)+'</small><b>'+e.title+'</b></span>','ev'+(active===e?' current':''))}
const queryLabel=()=>group||(mainOnly?'主线':'全部'),qIndex=()=>active?queue.indexOf(active):-1;
let savedFocus=null,filterState={term:'',kind:'',part:'',place:'',main:false},readerRef='',readerQuery='';

// Changing layout should never reset the current event, camera or search.
let layout='split', beforeReading='split'
function changeLayout(mode){
 if(mode===layout)return
 if(mode==='read'){beforeReading=layout;stop()}
 const old=layout
 layout=mode
 const inMap=mode==='map',reading=mode==='read'
 $('side').hidden=inMap
 stage.hidden=reading
 $('readingBar').hidden=!reading
 document.querySelector('main').dataset.layout=layout
 $('expandMap').setAttribute('aria-pressed',String(inMap))
 $('expandMap').title=inMap?'恢复图文布局':'收起解读，放大地图'
 $('expandMap').innerHTML=ico(inMap?'restore':'expand')+'<span class="word">'+(inMap?'图文':'大图')+'</span>'
 if(reading){cancelAnimationFrame(raf);pointers.clear();drag=null;$('backToMap').focus({preventScroll:true})}
 else{
   resize()
   if(old==='read')$('readDetail').focus({preventScroll:true})
 }
}
function returnToMap(){
 if(layout==='read')changeLayout(beforeReading)
}
click('expandMap',()=>changeLayout(layout==='map'?'split':'map'))
click('readDetail',()=>changeLayout('read'))
click('backToMap',returnToMap)
function syncFollow(){$('follow').classList.toggle('sel',follow);$('follow').setAttribute('aria-pressed',String(follow))}
function legend(){
 let html='',home=!active;
 (home?[0,1,2]:['英','清','文','民']).forEach((a,j)=>{
 let col=home?pal[a]:colors[a],label=home?legs[a][0]:['英方','清方','公文','乡民'][j],on=(home?legOn:visible).has(a);
 html+=button('layer:'+a,'<i class="sw" style="border-color:'+col+';border-top-style:'+((j===1||(!home&&j===2))?'dashed':'solid')+'"></i>'+label,on?'':'muted','切换'+label+'路线')});
 const selected=$('legend').contains(document.activeElement)?document.activeElement.dataset.act:null
 $('legend').innerHTML=html
 for(const control of $('legend').children){
   control.setAttribute('aria-pressed',String(!control.classList.contains('muted')))
   if(control.dataset.act===selected)control.focus({preventScroll:true})
 }
}
function overview(){
 returnToMap()
 stop();clearGroup();portMap=false;active=null;leg=-1;legOn=new Set([0,1,2]);follow=true;viewName='全局';$('view').value=viewName;syncFollow();
 $('detail').innerHTML='<div class="eyebrow">战局总览　/　1840 — 1842</div><h2>从珠江口到南京</h2>'+overviewTools()+'<p class="intro">第一次北上，英军为何绕过虎门？两年后，舰队为何转入长江？沿三段进军路线，追踪战场、奏报与谈判如何彼此影响。</p><hr class="rule"><div class="hd"><b>三段进军路线</b><span class="sm">选择一段开始</span></div>'+
 legs.map((a,i)=>button('leg:'+i,'<time style="--year:'+pal[i]+'">'+a[0]+'</time><div><strong>'+a[1]+'</strong><span>'+a[2]+'</span></div>','leg')).join('')+
 button('playall',ico('play',17)+'从禁烟前奏开始播放','primary start')+'<div class="row" style="margin-top:13px"><span class="sm">'+E.length+' 条事件 · '+locations.length+' 个地点</span>'+button('showsearch','查看年表')+'</div><p class="sm" style="margin-top:10px">点地名看当地经历，拖动下方时间轴逐条查看。全览仅画三次进军的主要方向。</p><div class="pillrow">'+button('war','只看战争期间','chip')+button('ports','五口通商地图','chip')+button('lag','奏报时差','chip')+'</div>';
 $('side').scrollTop=0;legend();timeline();changeCam(fit(views['全局']),false)
}
function clearGroup(){group='';mainOnly=false;queue=E;filterState={term:'',kind:'',part:'',place:'',main:false}}
function setGroup(arr,name){queue=arr;group=name;mainOnly=false}
function pathString(e){return e.routes.map(r=>'<div class="path" style="color:'+colors[r.kind]+'"><b>'+({英:'英方',清:'清方',文:'公文',民:'乡民'}[r.kind])+'</b>　'+r.names.map(p=>button('place:'+p,p,'')).join(' › ')+'</div>').join('')}
function display(e,animate=true){
 if(!e)return;portMap=false;active=e;let i=qIndex(),seq=queue;
 $('detail').innerHTML='<div class="hd"><span class="eyebrow">'+phases[e.phase][1]+'</span><span class="meta">'+queryLabel()+'　'+(i+1)+' / '+seq.length+'</span></div>'+
 '<div class="date"><b>'+e.year+'</b> 年'+(e.day.startsWith('年')?e.day.slice(1):' '+e.day)+'</div><div class="tagrow">'+tag(e)+badge(e)+button('place:'+e.p,ico('loc',15)+e.p)+(e.main?'<span class="sm">◆ 主线</span>':'')+'</div><h2>'+e.title+'</h2><p>'+e.desc+'</p>'+pathString(e)+relatedFigs(e)+
 '<div class="pillrow">'+button('local','局部地图','chip')+(e.routes.length?button('route','路线全貌','chip'):'')+button('part:'+e.phase,'阶段梳理','chip')+(group?button('ungroup','退出筛选','chip on'):'')+'</div>'+sourceBtn(e.ref)+
 (e.title.includes('签订《南京条约》')?'<div class="pillrow">'+button('ports','查看五口通商地图','chip')+'</div>':'')+'<hr class="rule"><div class="hd"><b>'+(group?'筛选内前后事件':'前后事件')+'</b>'+button('showsearch','打开年表')+'</div>'+seq.slice(Math.max(0,i-1),i+3).filter(q=>q!==e).map(q=>item(q,'step')).join('')+
 (i===seq.length-1?'<p class="sm">已到本组末尾。</p>'+button('reset','返回全览','chip'):'');
 $('side').scrollTop=0;legend();timeline();if(follow){viewName='';$('view').value='';changeCam(eventCam(e),animate)}else draw()
}
function goTo(i,keep=false){
 closeModal();stop();let e=E[+i];if(!keep||!queue.includes(e))clearGroup();if(!keep){follow=true;syncFollow()}display(e)
}
function setView(v){if(!v||!views[v])return;follow=false;viewName=v;$('view').value=v;syncFollow();changeCam(fit(views[v]))}
function locator(local=true){returnToMap();if(!active)return setView('全局');viewName='';$('view').value='';if(local)changeCam(eventCam(active,true));else{let pts=[P[active.p],...active.routes.flatMap(r=>r.pts)];changeCam(fit(bounds(pts,.1,.16),64,56,50))}}
function updatePlay(){$('play').innerHTML=ico(playing?'pause':'play',22);$('play').setAttribute('aria-label',playing?'暂停':'播放');$('play').title=playing?'暂停':'播放'}
function stop(){playing=false;clearTimeout(timer);updatePlay()}
function tick(){clearTimeout(timer);timer=setTimeout(()=>{if(!playing)return;if(qIndex()>=queue.length-1){stop();return}display(queue[qIndex()+1]);if(qIndex()===queue.length-1)stop();else tick()},+$('speed').value)}
function start(){if(playing)return stop();if(!active||qIndex()>=queue.length-1)display(queue[0]);if(queue.length<2)return;playing=true;updatePlay();tick()}
function step(n){stop();let j=clamp(qIndex()+n,0,queue.length-1);display(queue[j])}
function asMain(v){let e=active;clearGroup();mainOnly=v;queue=mainOnly?E.filter(q=>q.main):E;if(!e){timeline();return}display(queue.find(q=>q.i>=e.i)||queue[queue.length-1])}
function playLeg(i){let a=legs[i],e=E.find(q=>q.d===a[3]&&q.title.includes(a[4]));stop();clearGroup();mainOnly=true;queue=E.filter(q=>q.main);follow=true;syncFollow();display(e)}
function phaseJump(i){stop();if(group)clearGroup();let e=queue.find(q=>q.phase===i);if(e){follow=true;syncFollow();display(e)}}
const tx=e=>(e.phase+(segs[e.phase].indexOf(e)+.5)/segs[e.phase].length)/phases.length;
function fromX(t){let a=clamp(t*8,0,7.999999),s=segs[Math.floor(a)],e=s[Math.floor((a%1)*s.length)];return !group&&!mainOnly?e:queue.reduce((a,b)=>Math.abs(tx(e)-tx(a))<=Math.abs(tx(e)-tx(b))?a:b)}
function paintRuler(){
 let c=$('ticks'),w=c.clientWidth,h=c.clientHeight;if(w<5||h<5)return;c.width=w*ratio;c.height=h*ratio;let g=c.getContext('2d');g.scale(ratio,ratio);
 let set=new Set(queue);for(let e of E){let x=tx(e)*w,height=set.has(e)?e.main?.68:.32:.15;g.fillStyle=!set.has(e)?'#ccc9be':active&&e.i<active.i?'#a34c39':e.main?'#426461':'#8c9f96';g.fillRect(x,h*.86-height*h,e.main?1.55:1,height*h)}
 let x=active?tx(active)*w:3;g.fillStyle='#a33827';g.fillRect(x-1.2,0,2.4,h);dot(g,x,h*.5,5,'#a33827','#faf6e9',1.4)
}
function timeline(){
 $('full').setAttribute('aria-pressed',String(!mainOnly&&!group))
 $('brief').setAttribute('aria-pressed',String(mainOnly))
 let big=document.querySelector('[data-act=playall]');if(big)big.innerHTML=ico('play',17)+(mainOnly?'播放主线 · '+queue.length+' 条':'从禁烟前奏开始播放');
 // Do not destroy the focused button as the timeline advances.
 if(!$('phases').children.length)$('phases').innerHTML=phases.map((p,j)=>button('phase:'+j,'<span>'+p[2]+'</span>'+p[1],'',p[2]+' · '+p[3])).join('')
 Array.from($('phases').children).forEach((control,j)=>{
   control.classList.toggle('on',active?.phase===j)
   control.classList.toggle('past',active?.phase>j)
   if(active?.phase===j)control.setAttribute('aria-current','step')
   else control.removeAttribute('aria-current')
 })
 const status=active?date(active)+'，'+active.p+'，'+active.title:'战局总览'
 if(document.activeElement!==$('scrub'))$('mapStatus').textContent=status
 $('sea').setAttribute('aria-label',status+'。使用左右键浏览，空格播放或暂停，亦可从事件检索选择地点。')
 $('full').classList.toggle('on',!mainOnly&&!group);$('brief').classList.toggle('on',mainOnly);$('full').title='全部 '+E.length+' 条';$('brief').title='主线 '+E.filter(e=>e.main).length+' 条';
 $('prev').disabled=qIndex()<=0;$('next').disabled=qIndex()>=queue.length-1;
 $('scrub').value=active?Math.round(tx(active)*10000):0;$('scrub').setAttribute('aria-valuetext',active?date(active)+' '+active.title:'战局总览');paintRuler()
}
function peek(t){let e=fromX(t),h=$('when'),w=$('scrub').clientWidth;h.hidden=false;h.textContent=date(e)+'　'+e.title;h.style.left=clamp(t*w,h.offsetWidth*.5,w-h.offsetWidth*.5)+'px'}
$('scrub').onpointermove=e=>{let a=$('scrub').getBoundingClientRect();peek((e.clientX-a.left)/a.width)};
$('scrub').oninput=ev=>{let t=+ev.target.value/10000;stop();let e=fromX(t);if(active!==e){display(e,false);ev.target.value=t*10000}peek(t)};
$('scrub').onchange=$('scrub').onpointerleave=$('scrub').onblur=()=>{$('when').hidden=true};
function modal(title,top='',wide=false){
 stop()
 if($('modal').hidden){
   savedFocus=document.activeElement
   document.querySelectorAll('header,main,footer').forEach(el=>el.inert=true)
 }
 $('modal').hidden=false
 $('modalTitle').textContent=title
 $('top').innerHTML=top
 $('top').hidden=!top
 $('top').scrollTop=0
 $('body').innerHTML=''
 $('body').className='dbody'
 $('body').scrollTop=0
 document.querySelector('.drawer').classList.toggle('read',wide)
 for(const control of $('top').querySelectorAll('[data-act^="atlas:"],[data-act^="updates:"]')){
   control.setAttribute('aria-pressed',String(control.classList.contains('on')))
 }
 $('close').focus()
}
function closeModal(){
 if($('modal').hidden)return
 $('modal').hidden=true
 modalType=''
 document.querySelectorAll('header,main,footer').forEach(el=>el.inert=false)
 const restore=savedFocus?.isConnected&&savedFocus.offsetWidth&&savedFocus!==document.body?savedFocus:layout==='read'?$('backToMap'):cv
 restore.focus({preventScroll:true})
}
function placePage(p){
 let a=byPlace[p];if(!a)return;modalType='place';modal(p+' · 地点年表','<div class="hd"><span class="eventmeta">'+a.length+' 条事件涉及此处或途经此处</span>'+button('zoomplace:'+p,'放大本地','chip')+'</div><div class="pillrow">'+button('pplay:'+p,'按时间浏览','chip on')+button('term:'+p,'检索正文提及','chip')+'</div>');
 $('body').innerHTML=a.map(e=>item(e)).join('')||'<p>这里只是区域参考地名。</p>';if(active&&a.includes(active))scrollCurrent()
}
function partPage(i){modalType='part';let a=phases[i];modal(a[1]+' · '+segs[i].length+' 条','<p>'+a[3]+'</p><div class="pillrow">'+button('partPlay:'+i,'只看此阶段','chip on')+button('phase:'+i,'从此处接续','chip')+'</div>');$('body').innerHTML=segs[i].map(e=>item(e)).join('');scrollCurrent()}
function scrollCurrent(){let t=$('body').querySelector('.current');if(t)$('body').scrollTop+=t.getBoundingClientRect().top-$('body').getBoundingClientRect().top-60}
const options=(list,v)=>list.map(([k,n])=>'<option value="'+esc(String(k))+'"'+(String(k)===String(v)?' selected':'')+'>'+esc(n)+'</option>').join('');
function field(id,ph,term=''){return '<label class="search">'+ico('search')+'<input type="search" autocomplete="off" aria-label="'+ph+'" id="'+id+'" placeholder="'+ph+'" value="'+esc(term)+'"></label>'}
let results=[];
function queryPage(term=null){
 if(term!==null)filterState={term,kind:'',part:'',place:'',main:false};
 let f=filterState;modalType='search';
 modal('事件检索',field('term','查地名、人名、船名或日期，支持外文名',f.term)+'<div class="field"><select id="phaseSel" aria-label="按阶段筛选">'+options([['','全部阶段'],...phases.map((a,i)=>[i,a[1]])],f.part)+'</select><select id="placeSel" aria-label="按地点筛选">'+options([['','全部地点'],...locations.slice().sort((a,b)=>a.localeCompare(b,'zh-CN')).map(p=>[p,p])],f.place)+'</select>'+button('clear','重置')+'</div><div class="filter" id="kinds"></div><div class="hd" id="resultInfo"></div>');
 $('term').oninput=()=>{f.term=$('term').value;updateQuery()};$('phaseSel').onchange=()=>{f.part=$('phaseSel').value;updateQuery()};$('placeSel').onchange=()=>{f.place=$('placeSel').value;updateQuery()};updateQuery();if(!term)scrollCurrent();if(!term&&matchMedia('(pointer:fine)').matches)$('term').focus()
}
function updateQuery(){
 const current=$('kinds').contains(document.activeElement)?document.activeElement.dataset.act:null
 let f=filterState,words=f.term.trim().toLowerCase().split(/\s+/);
 results=E.filter(e=>(!f.kind||e.k===f.kind)&&(!f.place||includesPlace(e,f.place))&&(f.part===''||e.phase===+f.part)&&(!f.main||e.main)&&words.every(w=>e.findable.includes(plain(w))));
 $('kinds').innerHTML=['',...K].map(k=>button('kind:'+k,k||'不限','chip '+(f.kind===k?'on':''))).join('')+button('only','◆ 主线','chip '+(f.main?'on':''))+button('names','中外文对照','chip')+button('updates:new','本次增订','chip');
 for(const control of $('kinds').children){
   if(control.dataset.act.startsWith('kind:')||control.dataset.act==='only'){
     control.setAttribute('aria-pressed',String(control.classList.contains('on')))
   }
   if(control.dataset.act===current)control.focus({preventScroll:true})
 }
 $('resultInfo').innerHTML='<span class="sm" role="status">找到 '+results.length+' 条</span>'+(results.length?button('playfilter','仅浏览筛选结果','chip on'):'');
 $('body').innerHTML=results.map(e=>item(e,'result')).join('')||'<div class="empty">没有匹配的事件。可清空筛选，或尝试旧地名及书中译名。</div>';$('body').scrollTop=0
}
function chosen(arr,name,idx){if(!arr.length)return;closeModal();stop();setGroup(arr,name);follow=true;syncFollow();display(idx===undefined?arr[0]:E[+idx])}
function portMode(){
 overview();portMap=true;legOn.clear();follow=false;viewName='';$('view').value='';syncFollow();$('legend').innerHTML=button('reset','返回战局总览');changeCam(fit([112.4,21.6,122.6,32.1],68,48,35));
 $('detail').innerHTML='<div class="eyebrow">条约地理　/　1842</div><h2>五口通商与香港岛</h2><p>《南京条约》把对英通商口岸从广州一地扩展到五口。香港岛另属割地条款。沿海港口的开放，随后又牵出关税、领事权限和能否入城的争议。</p>'+sourceBtn('7615-7627,8871,9553')+'<h3>由南向北查阅口岸年表</h3><div class="pillrow">'+ports.concat('香港').map(p=>button('place:'+p,p,'chip')).join('')+'</div>'+button('goto:'+E.find(e=>e.title.includes('签订《南京条约》')).i,'回到南京签约','primary start');$('side').scrollTop=0
}
function lagPage(){
 modalType='lag';modal('前线与北京','<p>把同一件事放回两个地点。先看前线发生了什么，再看北京收到的版本。点击任一日期可回到地图。</p>');
 const pairs=[['定海与北京','定海初战','定海已失，京师仍收捷报','相隔十二天，北京此时收到的仍是广东此前的报平安折。'],['浙江、广东与山东','山东先接到','广东咨文比','7月21日山东已得知定海失守，8月1日才收到广东关于缉私的警报。两封文书相隔十一天。'],['虎门与北京','穿鼻湾登陆','前线正在会谈','1月7日防线被破，次日发出的奏报到27日才抵京，琦善此时正在谈判。'],['广州与北京','白旗小船遭到炮击','凤凰岗捷报','递信艇遭击被报成大捷。京中四月初读报，广州三月下旬已复市。'],['南京与北京','江面英舰上签订','准按各条办理','签字九天后，前线才等到皇帝同意各条的谕旨。']];
 $('body').innerHTML=pairs.map(([title,a,b,d])=>'<div class="note"><h3>'+title+'</h3>'+[a,b].map(t=>item(E.find(e=>e.title.startsWith(t)))).join('')+'<p>'+d+'</p></div>').join('')
}
function notes(){
 modalType='notes';modal('专题导读','<p>从人物责任、兵器、调兵制度到军费和战后选择。点开原图表或到地图上看事件经过。</p><div class="pillrow">'+[['qing','人物与责任'],['arms','兵器与兵力'],['end','战后反思'],['stats','双方统计']].map(([k,l])=>button('anchor:'+k,l,'chip')).join('')+'</div>');
 $('body').innerHTML=DB.notes.map(([t,d,r,p],i)=>'<article class="note" id="note'+i+'"><h3>'+t+'</h3><p>'+d+'</p>'+noteExtra(i)+'<div class="hd">'+button('place:'+p,ico('loc',15)+p+'年表')+button('read:'+r,ico('book',15)+labelRef(r))+'</div></article>').join('')
}
function help(){
 modalType='help';modal('如何读这张地图');
 $('body').innerHTML='<h3>先看方向，再看发生了什么</h3><p>全览中的三种颜色分别表示三段英军进军方向。点地图上的年份进入相应事件，点地图地名看该地的年表。沿途点也可以检索。密集地点请放大，或在事件检索中直接选地名。</p><h3>跟随与定点</h3><p>跟随事件会自动取景。拖动、缩放或选择区域后，地图会固定，方便比较同一地区不同时刻的变化。事件卡上的“路线全貌”可查看跨区域移动。深色线表示本次行动，浅线是同一阶段较早的行动，均可由图例开关。</p><p>用左右方向键前后翻阅，空格播放或暂停，Esc 关闭面板。时间轴按阶段等分，刻度按事件排列，播放速度以每条事件的停留时间计。月份、时段及跨日事件按大致先后排入，日期精度以卡片为准。</p><h3>范围与取舍</h3><p>书中以1840年6月下旬远征军大批到达为战争开始，以1842年8月29日签约为结束。1832年起为前奏，签约后的节点为善后与回望，最后三条取自作者的结语。地图以书中战局为主，兼收背景、民间行动和外交，相关连续行动有时合并记录。</p><p>事件文字为阅读整理。对战果、报捷和人物责任的判断，保留作者的考证口径。原书查阅提供茅海建《天朝的崩溃》原文、注释与图表。电子文本可能有脱字、误字或行号与阅读器不一致的情况。原书所附图表可在“战役与图表”中放大。原书中的嵌字保留图片，无法按这些字直接检索。分组、图表题名和地图事件由本工具整理。</p><h3>地图的精度</h3><p>采用墨卡托投影。海岸线以现代地理轮廓为参照，珠江口、杭州湾等水域作了概化。黄河下游按1855年改道前示意，河宽随缩放调整。地名就近标示旧城、炮台或海域，慈谿指今慈城。省区只用代表点示意调兵方向。图中不表示行政边界或占领范围。</p><p>战役近景中棕色虚线勾勒城墙和工事，仅示相对位置。箭头表示起讫点与大致走向，可包括分路行动、调令或出发时的目的地。公文线只连通信双方。航路、水道、军阵与比例尺只供读图参考，不能据以量算行军里程。地区山纹为示意。</p><h3>资料</h3><p>茅海建《天朝的崩溃：鸦片战争再研究》，生活·读书·新知三联书店，2014年版。ISBN 9787108050656。</p><p class="sm">海岸轮廓据 <a href="https://datav.aliyun.com/portal/school/atlas/area_selector" target="_blank" rel="noreferrer">阿里云 DataV 地理工具</a> 与 <a href="https://github.com/topojson/world-atlas" target="_blank" rel="noreferrer">World Atlas / Natural Earth</a> 简化重绘。水系和细部据地理位置补绘。全部地图数据随工具内置。</p>'
}
const fresh=new Set(DB.newIds),fixed=new Set(DB.fixedIds),byTroop=new Map(DB.troops.map(a=>[a[0],a])),figIds=Object.keys(DB.figs).map(Number),figEvents={},linesToEvents=new Map();
function badge(e){return fresh.has(e.i)?'<span class="stamp">新增</span>':fixed.has(e.i)?'<span class="stamp revised">修订</span>':''}
const battles=[
 ['定海初战','1840-06-30','1840-07-06',/南韭山岛|定海|镇海|道头|东岳山/,'从守军发现来舰、登舰交涉，到道头登陆和县城失守。',[]],
 ['沙角与大角','1841-01-05','1841-01-10',/沙角|大角|穿鼻湾|晏臣湾|虎门/,'看穿鼻湾登陆部队如何绕到岸炮背后，再看水师的退路。',[3319]],
 ['虎门横档防线','1841-02-13','1841-02-26',/虎门|三门水道|横档岛|威远炮台|巩固炮台|靖远炮台/,'先看下横档岛的高地，再看东西两条水道如何相继失守。',[3319]],
 ['广州内河','1841-02-27','1841-03-18',/乌涌|琶洲|琵洲|二沙尾|黄埔|猎德|莲花山|大黄滘|凤凰岗|广州|白鹅潭|西江水道/,'沿省河正面推进的舰船遇到阻碍，轻舰怎样从西南出现？',[3968,4743]],
 ['广州与三元里','1841-05-10','1841-06-01',/广州|白鹅潭|猎德|炮台|凤凰岗|缯步|三元里|黄埔|香港/,'追踪夜袭、城西登陆、北面高地失守、赎城与乡民抵抗。',[4285]],
 ['厦门与鼓浪屿','1841-08-20','1841-09-05',/香港|厦门|鼓浪屿|同安|高崎/,'把石壁的朝向和英军的登陆点放在一起看。',[5242,5156]],
 ['定海再战','1841-09-18','1841-10-01',/穿鼻山岛|黄牛礁|定海|晓峰岭|大五奎山|竹山|震远炮城/,'区分战前数日的侦察、架炮和十月一日的分路进攻。',[5451,5360]],
 ['镇海与宁波','1841-10-08','1841-10-13',/镇海|金鸡山|招宝山|宁波|东岳宫|余姚/,'从甬江口两岸的山地沿江上溯，追踪镇海失守后的变化。',[5545]],
 ['浙东反攻','1842-03-01','1842-03-17',/宁波|镇海|定海|慈谿|大隐山|长溪岭|岱山|东关镇|梅墟|奉化|杭州|绍兴|余姚|曹娥/,'比对原定的多路出兵与实际抵达的部队，追至慈谿和长溪岭。',[]],
 ['乍浦','1842-05-07','1842-05-23',/宁波|镇海|黄牛礁|乍浦|天尊庙|嘉兴/,'从集结和横渡杭州湾，看到天尊庙的抵抗及城内家属的遭遇。',[6643,689]],
 ['吴淞与上海','1842-06-08','1842-06-20',/吴淞|宝山|鸡骨礁|嘉定|小沙背|上海|松江|长江口/,'沿西岸看陈化成所守的炮位、援兵退路与进入上海的水道。',[6684]],
 ['镇江','1842-07-12','1842-07-22',/镇江|北固山|瓜洲|京口|圌山|运河西岸/,'先看江面与运河，再看城外绿营、城内八旗各自面对的进攻。',[6742,6762]]
];
const inFight=(e,b)=>e.d>=b[1]&&e.d<=b[2]&&b[3].test(e.p+' '+e.path)&&!byTroop.has(e.i);
const fightSets=battles.map(b=>E.filter(e=>inFight(e,b)));
for(const e of E){
 const numbers=new Set();
 for(const [a,b] of ranges(e.ref))for(let i=a;i<=b;i++){numbers.add(i);if(!linesToEvents.has(i))linesToEvents.set(i,[]);const arr=linesToEvents.get(i);if(arr[arr.length-1]!==e)arr.push(e)}
 e.fight=fightSets.findIndex(set=>set.includes(e));
 const pics=new Set(e.fight<0?[]:battles[e.fight][5]);
 for(const n of figIds)if(numbers.has(n))pics.add(n);
 const photos=(...ns)=>ns.forEach(n=>pics.add(n));
 if(/虎门|三门水道|沙角|大角|穿鼻湾|晏臣湾|横档岛|威远炮台|巩固炮台|靖远炮台/.test(e.p)&&e.d<='1841-02-26'&&e.k!=='交涉'&&e.k!=='民间')photos(3319);
 if(e.d>='1840-06-09'&&e.d<='1840-06-30'&&/虎门|澳门|珠江口/.test(e.p)&&e.k==='调兵'&&!/防守/.test(e.title))photos(2077,2079,2083);
 if(/战舰|增援|补员|留守|首批援军/.test(e.title)&&e.d>='1842-06-01'&&e.d<='1842-07-21'&&/英|团|远征/.test(e.title))photos(6713,6717);
 if(e.d.startsWith('1841')&&/厦门|高崎/.test(e.p)&&/修|炮|岛|分兵|水勇|石壁|工事/.test(e.title+e.desc))photos(5242,5156);
 if(/土城|竹山|晓峰岭/.test(e.title+e.p)&&e.d.startsWith('1841'))photos(5451,5360);
 if(e.p==='乍浦'&&e.k==='战事')photos(689);
 if(/援浙|援粤|三省兵|六千人奉调|请调江宁/.test(e.title)&&!byTroop.has(e.i))photos(855);
 if(e.title.includes('签订《南京条约》'))photos(6435);
 e.pictures=[...pics];for(let n of pics)(figEvents[n]??=[]).push(e)
}
function figBtn(n){return button('figure:'+n,esc(DB.figs[n][0]).replace('　',' · '),'picbtn')}
const closeBoxes={
 0:[122.079,29.985,122.12,30.024],
 1:[113.575,22.707,113.727,22.807],
 2:[113.561,22.757,113.657,22.835],
 6:[122.066,29.98,122.128,30.024],
 7:[121.704,29.933,121.792,29.98],
 9:[121.084,30.576,121.143,30.617],
 10:[121.445,31.362,121.525,31.437],
 11:[119.397,32.19,119.46,32.238]};
function focusBox(e){
 const r=closeBoxes[e.fight],p=P[e.p];if(!r||p[0]<r[0]||p[0]>r[2]||p[1]<r[1]||p[1]>r[3])return null;
 return r
}
function localName(p,e){const r=focusBox(e),[x,y]=P[p];return r&&x>r[0]&&x<r[2]&&y>r[1]&&y<r[3]&&(e.fight!==0||['道头','东岳山'].includes(p))}
function relatedFigs(e){
 const isT=byTroop.has(e.i),anyProv=[e.p,...e.routes.flatMap(r=>r.names)].some(p=>DB.provinces.includes(p)),f=e.fight;
 let html='';
 if(isT)html+='<div class="troopband"><span>原表耗时 <b>'+byTroop.get(e.i)[4]+'</b></span>'+button('troops','对照 19 拨援军')+'</div>';
 if([e.p,...e.routes.flatMap(r=>r.names)].some(p=>DB.tactical.includes(p)))html+='<div class="sm approx">阵地及进攻方向据书中叙述示意，棕色虚线表示城墙或工事的大致位置。</div>';
 if(anyProv)html+='<div class="sm approx">省区标记仅示范围，连线表示调拨或行文方向。</div>';
 if(f>=0||e.pictures.length)html+='<div class="picrow">'+(f>=0?button('battle:'+f,ico('play',13)+' '+battles[f][0]+' · '+fightSets[f].length+' 条','picbtn bright'):'')+e.pictures.map(figBtn).join('')+'</div>';
 return html
}
function overviewTools(){return '<div class="pillrow shortcuts">'+button('atlas:fights','战役分解','chip on')+button('troops','19 拨援军','chip')+button('updates:new','新增 '+fresh.size+' 条','chip')+'</div>'}
function updates(tab='new'){
 let arr=tab==='new'?DB.newIds:DB.fixedIds;
 modalType='update';modal('本次增订','<div class="hd"><div class="pillrow">'+button('updates:new','新增 '+fresh.size,'chip '+(tab==='new'?'on':''))+button('updates:fix','修订 '+fixed.size,'chip '+(tab==='fix'?'on':''))+'</div>'+button('browseupdate:'+tab,'在地图上浏览','chip on')+'</div><div class="sm">按阶段跳转。修订包括时间、文字及原文出处的校正。</div><div class="pillrow">'+phases.map((p,j)=>button('sectionjump:'+j,p[1],'chip')).join('')+'</div>');
 $('body').innerHTML=phases.map((p,j)=>{let rows=arr.map(i=>E[i]).filter(e=>e.phase===j);return '<h3 id="part'+j+'">'+p[1]+' · '+rows.length+' 条</h3>'+rows.map(e=>item(e,'update'+tab)).join('')}).join('');scrollCurrent()
}
function atlas(tab='fights'){
 modalType='atlas';let pics=figIds.filter(i=>DB.figs[i][0].startsWith('图')===(tab==='maps'));
 const hint=tab==='fights'?'按作战地域和时间整理为 12 组。点一组即可逐条看攻防经过。其余行动见全部事件。':
   '选取图表可放大、查阅上下文或返回战场。标题按图中内容整理。'
 modal('战役与图表','<div class="pillrow">'+[['fights','战役分解'],['maps','战场图 12'],['charts','表与编制图 18']].map(([k,name])=>button('atlas:'+k,name,'chip '+(tab===k?'on':''))).join('')+'</div><div class="sm">'+hint+'</div>',true);
 $('body').innerHTML=tab==='fights'?battles.map((b,j)=>button('battle:'+j,'<span class="no">'+String(j+1).padStart(2,'0')+'</span><span><small>'+b[1].slice(0,7).replace('-','.')+'　 ·　'+fightSets[j].length+' 条</small><b>'+b[0]+'</b><span class="brief">'+b[4]+'</span></span><span class="chev">›</span>','ev fight')).join(''):'<div class="shelf">'+pics.map(n=>button('figure:'+n,figImg(n,true)+'<b>'+esc(DB.figs[n][0])+'</b><small>'+esc(chapter(n).split('　')[0])+' · 第 '+n+' 行 · 查看原图</small>','plate')).join('')+'</div>'
}
function figImg(n,lazy=false){
 const [title,file,width,height]=DB.figs[n]
 return '<img '+(lazy?'loading="lazy" ':'')+'alt="'+esc(title)+'" width="'+width+'" height="'+height+'" src="'+AtlasBook.image(file)+'">'
}
function figurePage(n){
 modalType='figure';
 const cat=DB.figs[n][0].startsWith('图')?'maps':'charts',all=figIds.filter(i=>DB.figs[i][0].startsWith('图')===(cat==='maps')),j=all.indexOf(n),arr=figEvents[n]||[];
 modal(DB.figs[n][0],'<div class="hd"><div class="pillrow">'+button('atlas:'+cat,'图表目录','chip')+button('read:'+n,'查出处','chip')+button('piczoom','放大','chip on')+'</div><div class="lineup">'+button('figure:'+all[(j+all.length-1)%all.length],'‹','flip','上一幅')+'<span class="sm">'+(j+1)+' / '+all.length+'</span>'+button('figure:'+all[(j+1)%all.length],'›','flip','下一幅')+'</div></div>',true);
 $('body').innerHTML='<div class="plateview" id="photo"><button data-act="piczoom" title="点击放大或缩小">'+figImg(n)+'</button></div><div class="sm sourcecaption">'+esc(chapter(n))+'　·　原书第 '+n+' 行</div>'+(n===6435?'<p class="callout">这张清单在电子书中排在第六章军费讨论处，另见'+button('read:7276-7278','第六章注四十四')+'对统计口径的说明。</p>':'')+([849,855,891,895,899,903].includes(n)?button('troops','比较 19 拨援军','chip'):'')+(arr.length?'<div class="hd"><h3>相关事件 · '+arr.length+'</h3>'+button('browsefig:'+n,'在地图上浏览','chip on')+'</div>'+arr.map(e=>item(e)).join(''):'')
}
function zoomPlate(ev){
 const ph=$('photo'),target=ph.querySelector('button'),box=target.getBoundingClientRect(),within=target.contains(ev.target)&&ev.detail;
 const x=within?(ev.clientX-box.left)/box.width:.5,y=within?(ev.clientY-box.top)/box.height:.5;
 const enlarged=ph.classList.toggle('big');
 $('top').querySelector('[data-act=piczoom]').textContent=enlarged?'适合宽度':'放大';
 ph.scrollLeft=target.offsetWidth*x-ph.clientWidth/2;ph.scrollTop=target.offsetHeight*y-ph.clientHeight/2
}
function showLines(n){
 const rows=linesToEvents.get(n)||[];
 modalType='links';modal('引用第 '+n+' 行的事件','<div class="hd">'+button('read:'+n,'回到原文','chip')+button('browsepara:'+n,'在地图上浏览','chip on')+'</div>');
 $('body').innerHTML='<div class="callout">'+esc(B[n].slice(0,120))+(B[n].length>120?'…':'')+'</div>'+rows.map(e=>item(e)).join('')
}
const troopQ=DB.troops.map(a=>E[a[0]]);
function troops(){
 modalType='troops';modal('19 拨援军','<div class="hd"><span class="sm">按奉调日排列 · 人数与表列用时</span>'+button('column','依次看路线','chip on')+'</div><div class="pillrow">'+button('strength','各省抽调数','chip')+button('read:883-905,910-918','原文与四页行程表','chip')+'</div>');
 $('body').innerHTML='<p class="sm">从朝廷下令算起，包含抽兵和行军。原表有的记首批抵达，有的只记入境。点选一行可核对到达记录和同一时期的战况。</p>'+DB.troops.map(([i,fr,to,count,days])=>{
 const val=Number(days.match(/\d+/)?.[0]||0);
 return button('column:'+i,'<span><small>'+E[i].d.replaceAll('-','.')+'　'+count+' 人</small><b>'+fr+' → '+to+'</b></span><span class="bar"><i style="width:'+(val/110*100)+'%"></i></span><span class="days">'+days+'</span>','unit'+(active===E[i]?' current':''))}).join('')+'<p class="sm">“未列”表示表中未给耗时。原表纪年或天数与正文不合处已在相应卡片说明。19 拨为作者所选样本，其他调令仍收在全部事件中。</p>';scrollCurrent()
}
function strength(){
 modalType='strength';modal('各省抽调数','<div class="pillrow">'+button('troops','19 拨援军','chip')+button('read:843-859','出处','chip')+figBtn(849)+figBtn(855)+'</div>',true);
 let rates=[['安徽',9502,3500],['湖北',20645,7300],['江西',12562,4000],['陕西',25001,5700],['河南',15491,4000],['四川',31808,7000],['吉林','约10000',2000],['黑龙江','约10000',2000],['察哈尔','—',2000],['广西',22632,3000],['湖南',27306,2500],['贵州',36737,2500],['山西',22962,1500],['甘肃',69341,3700],['云南',40042,500]];
 let coast=[['直隶','—','6790','10000余'],['盛京','—','—','500'],['山东','—','3000余','3000余'],['江苏','7800','—','—'],['浙江','7900','约10000','约10000'],['福建','—','13000余','15000余'],['广东','10000 含勇','—','—']];
 const tab=(head,rows)=>'<table class="numbers"><thead><tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(a=>'<tr>'+a.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 const placeLink=p=>P[p]?button('place:'+p,p):p;
 $('body').innerHTML='<h3>从内陆跨省区增援</h3><p>原表共列 15 个省区，调出数合计 51,200 人。正文约作 5.1 万人。部分援浙部队后来转赴江苏，各省到达人数不能直接相加。</p>'+tab(['省区','额设兵丁','调出兵丁','相对人数'],rates.map(([p,n,num])=>[placeLink(p),n,num,'<span class="bar"><i style="width:'+num/7300*100+'%"></i></span>']))+'<h3>沿海省份从本省内地抽兵</h3><p>三列各为一次增防。按战事顺序，第一次定海失守在1840年7月。第一章这里印为1841年。</p>'+tab(['省份','定海初陷后','虎门失守后','厦门失守后'],coast.map(([p,...a])=>[placeLink(p),...a]))+'<p class="sm">单位为人。横条按调出人数绘制，长条代表 7,300 人。横线表示原表留空。点有下划线的地名查相关事件。额设与抽调比率等细节见原表。</p>'
}
function tacticalScene(c){
 if(!active||cam.s<2100||!focusBox(active))return;
 const j=active.fight;
 function wall(pts,closed=true){
   trace(c,pts.map(XY),closed);if(closed)fill(c,'#a4824c15');stroke(c,'#846d4da8',3.5);stroke(c,'#fff6de',1.4,[4,4])
 }
 c.save();
 if(j===0||j===6){
  wall([[122.098,30.0178],[122.1106,30.0178],[122.111,30.011],[122.098,30.011]]);
  if(j===6)wall([[122.083,30.0021],[122.093,30.002],[122.103,30.002],[122.111,30.001],[122.121,29.998]],false)
 }
 if(j===7)wall([[121.709,29.954],[121.722,29.956],[121.721,29.9498],[121.711,29.9477]]);
 if(j===9)wall([[121.089,30.61],[121.102,30.61],[121.102,30.598],[121.089,30.598]]);
 if(j===11)wall([[119.426,32.215],[119.443,32.216],[119.45,32.213],[119.452,32.203],[119.436,32.201],[119.426,32.205]]);
 c.restore()
}
const refNames=new Map(DB.aliases.map(x=>[x[0],x]));
function plain(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[.·]/g,'')}
for(const e of E){
 e.findable=plain(e.str+' '+DB.aliases.filter(([,zh])=>zh.length>=2&&e.str.includes(zh)).map(a=>a[2]).join(' '));
}
function nameIndex(){
 modalType='names';modal('人名、船名对照',field('nameq','输入中文或外文，如 Nemesis','')+'<p class="sm" style="margin:9px 0 0">按书末对照表排列。同译名可能指不同人，事件按译名匹配，身份请对照原文。</p>');
 const show=()=>{
  const q=plain($('nameq').value.trim()),arr=DB.aliases.filter(([i,a,b,c])=>plain(a+' '+b+' '+c).includes(q));
  $('body').innerHTML='<p class="sm">'+arr.length+' 个对照条目</p>'+arr.map(([i,a,b,c])=>{
   let found=E.filter(e=>a.length>=2&&e.str.includes(a)),s=AtlasBook.ready?AtlasBook.html(i):esc(a+'（'+b+'）'+c);
   return '<div class="nameentry"><span>'+s+'</span><div class="lineup">'+(found.length?button('term:'+a,'地图 '+found.length,'chip'):'')+button('read:'+i,'原条目','chip')+button('bookterm:'+i,'搜原文','chip')+'</div></div>'
  }).join('');$('body').scrollTop=0
 };$('nameq').oninput=show;show()
}
function chapterNav(start,end){
 const prev=start===1?null:start===41?20:DB.chapters[DB.chapters.indexOf(start)-1];
 return '<div class="pillrow" style="margin-top:30px">'+(prev?button('read:'+prev,'‹ 上一章','chip'):'')+button('bookindex','回到目录','chip')+(end<B.length?button('read:'+end,'下一章 ›','chip on'):'')+'</div>'
}

function noteExtra(i){
 if(i===9)return '<div class="pillrow">'+button('troops','19 拨援军','chip on')+button('strength','各省抽调数','chip')+'</div>';
 let figs=({0:[3319],6:[689,5156,5360],7:[765,849],8:[855],10:[1008],11:[1062,1066],15:[3968,4743],16:[2077,2079,2083,6713,6717],17:[6435]})[i];
 return figs?'<div class="pillrow">'+figs.map(figBtn).join('')+'</div>':''
}
click('galleryBtn',()=>atlas());
document.addEventListener('click',ev=>{
 let b=ev.target.closest('[data-act]');if(!b)return;let [action,v]=b.dataset.act.split(':');
 switch(action){
 case 'atlas':atlas(v);break;
 case 'figure':figurePage(+v);break;
 case 'piczoom':zoomPlate(ev);break;
 case 'battle':chosen(fightSets[+v],battles[+v][0]);break;
 case 'browsefig':chosen(figEvents[+v],'图表关联');break;
 case 'troops':troops();break;
 case 'strength':strength();break;
 case 'column':chosen(troopQ,'19 拨援军',v);break;
 case 'updates':updates(v);break;
 case 'updatenew':case 'updatefix':case 'browseupdate':{
 const isnew=(action==='updatenew'||action==='browseupdate'&&v==='new');
 chosen((isnew?DB.newIds:DB.fixedIds).map(i=>E[i]),isnew?'新增':'修订',action==='browseupdate'?undefined:v);break}
 case 'sectionjump':$('body').scrollTop+=$('part'+v).getBoundingClientRect().top-$('body').getBoundingClientRect().top-8;break;
 case 'frompara':showLines(+v);break;
 case 'browsepara':chosen(linesToEvents.get(+v),'原文关联');break;
 case 'foot':reader(v);break;
 case 'names':nameIndex();break;
 case 'bookterm':{let z=refNames.get(+v);reader('',z[1].length>1?z[1]:z[2]);break}

 case 'war':chosen(E.filter(e=>e.d>='1840-06-21'&&e.d<='1842-08-29'),'战争期间');break;
 case 'ports':portMode();break;case 'lag':lagPage();break;
 case 'playall':start();break;case 'showsearch':queryPage();break;case 'reset':overview();break;case 'leg':playLeg(+v);break;
 case 'step':goTo(v,true);break;case 'goto':goTo(v);break;case 'result':chosen(results,'筛选',v);break;
 case 'place':placePage(v);break;case 'pplay':chosen(byPlace[v],v);break;case 'partPlay':chosen(segs[+v],phases[+v][1]);break;
 case 'zoomplace':closeModal();returnToMap();if(byPlace[v].length){let e=byPlace[v].find(q=>q.p===v)||byPlace[v][0];goTo(e.i)}manual();changeCam(fit(bounds([P[v]],1,.102)));break;
 case 'part':partPage(+v);break;case 'phase':closeModal();phaseJump(+v);break;case 'term':queryPage(v);break;case 'only':filterState.main=!filterState.main;updateQuery();break;
 case 'playfilter':chosen(results,'筛选');break;case 'clear':queryPage('');break;case 'kind':filterState.kind=v;updateQuery();break;
 case 'ungroup':stop();clearGroup();display(active);break;case 'local':stop();locator();break;case 'route':stop();locator(false);break;
 case 'layer':{let set=active?visible:legOn,x=active?v:+v;if(set.has(x))set.delete(x);else set.add(x);legend();draw();break}
 case 'bookindex':reader();break;case 'read':reader(v);break;case 'gotoCurrent':closeModal();break;
 case 'anchor':{let t=$('note'+({qing:0,arms:2,end:12,stats:15}[v]));$('body').scrollTop+=t.getBoundingClientRect().top-$('body').getBoundingClientRect().top;break}
 }
});
document.querySelectorAll('header nav button').forEach((control,index)=>{
 const shortLabel=document.createElement('span')
 shortLabel.className='labelShort'
 shortLabel.textContent=['战役','检索','导读','原书','说明'][index]
 control.append(shortLabel)
 control.setAttribute('aria-haspopup','dialog')
 control.setAttribute('aria-controls','modal')
 control.title=control.getAttribute('aria-label')
})
click('home',overview);click('overview',overview);click('searchBtn',()=>queryPage());click('notesBtn',notes);click('bookBtn',()=>reader());click('helpBtn',help);click('close',closeModal);click('modal',e=>{if(e.target===$('modal'))closeModal()});
click('legendOpen',()=>{
 const expanded=$('legend').classList.toggle('open')
 $('legendOpen').setAttribute('aria-expanded',String(expanded))
 if(expanded&&$('legendOpen').matches(':focus-visible'))$('legend').firstElementChild?.focus()
})
click('plus',()=>zoom(1.7));click('minus',()=>zoom(1/1.7));click('focus',()=>locator());
click('prev',()=>step(-1));click('play',start);click('next',()=>step(1));click('full',()=>{stop();asMain(false)});click('brief',()=>{stop();asMain(true)});
$('speed').onchange=()=>{if(playing)tick()};click('follow',()=>{follow=!follow;syncFollow();if(follow){viewName='';$('view').value='';changeCam(eventCam(active))}});
$('view').innerHTML=options([['','选择区域'],...Object.keys(views).map(v=>[v,v==='全局'?'沿海全图':v])],'全局');$('view').onchange=()=>setView($('view').value);
document.addEventListener('keydown',ev=>{
 if(ev.defaultPrevented||ev.isComposing||ev.ctrlKey||ev.metaKey||ev.altKey)return
 if(!$('modal').hidden){if(ev.key==='Escape'){ev.preventDefault();closeModal()}if(ev.key==='Tab'){let a=Array.from($('modal').querySelectorAll('button,input,select,a,[tabindex]')).filter(x=>x.offsetWidth&&!x.disabled);let first=a[0],last=a[a.length-1];if(ev.shiftKey&&document.activeElement===first){ev.preventDefault();last.focus()}else if(!ev.shiftKey&&document.activeElement===last){ev.preventDefault();first.focus()}}return}
 if(ev.target.matches('input,select,textarea')&&ev.target.id!=='scrub')return;
 if(ev.key==='Escape'){
   if(layout!=='read'&&$('legend').classList.contains('open')&&$('legendOpen').offsetWidth){
     $('legendOpen').click()
     $('legendOpen').focus()
   }else if(layout==='read')returnToMap()
   else if(layout==='map'){changeLayout('split');$('expandMap').focus()}
   return
 }
 if(ev.target.id==='scrub'&&['ArrowUp','ArrowDown','PageUp','PageDown','Home','End'].includes(ev.key)){
   ev.preventDefault()
   const amounts={ArrowUp:1,ArrowDown:-1,PageUp:10,PageDown:-10,Home:-queue.length,End:queue.length}
   step(amounts[ev.key])
   return
 }
 if(ev.key==='ArrowRight'||ev.key==='ArrowLeft'){ev.preventDefault();step(ev.key==='ArrowRight'?1:-1)}
 else if(ev.code==='Space'&&!ev.target.closest('button')){ev.preventDefault();start()}
 else if(layout!=='read'&&(ev.key==='+'||ev.key==='='))zoom(1.5);else if(layout!=='read'&&ev.key==='-')zoom(1/1.5);
});
function suspendMap(){
 stop()
 cancelAnimationFrame(raf)
 pointers.clear()
 drag=null
 $('hover').hidden=true
}
document.addEventListener('visibilitychange',()=>document.hidden?suspendMap():resize())
window.addEventListener('leaveTool',suspendMap)
window.addEventListener('pagehide',suspendMap)
window.addEventListener('activateTool',resize)
window.addEventListener('pageshow',e=>{if(e.persisted)resize()})
window.addEventListener('resize',resize)
resize()
overview()
if(typeof ResizeObserver!=='undefined'){const watch=new ResizeObserver(()=>{if(stage.clientWidth!==W||stage.clientHeight!==H)resize()});watch.observe(stage)}
