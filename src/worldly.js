// ---------- other survivors use the valley the way you do: one group has a car, they lock up, hang cans at the door, and talk on the radio ----------
// Included after dwell.js. Only the host decides. Cars: w.car (a number in cars, saved as `c`) and w.drv {st:'go'|'drive',way,i,...} while w.go is 'drive'; a seat holds '@'+id and z.ride as in events.js.
// Traps: DTR, one list for everybody, sent as `dtr`. Radio: wkTell(w,[[0,text],[1,answer]]), `wrad`, and only those who carry a walkie-talkie hear it.
Object.assign(WS,{
  wCar:['Everybody in. Seat belts','My turn to drive','Let\'s take the car. My feet hurt'],wCar1:['Come on, old girl. Start','I\'ll take the car today'],wThere:['We\'re here. Doors quietly','Far enough. We walk from here'],wThere1:['Far enough. I walk from here'],wHomeC:['Let\'s drive home','Back to the car. We\'re going home'],wHomeC1:['Back to the car. I\'m going home'],
  wStuck:['That\'s it. We walk','It won\'t move. Out, everybody'],wStuck1:['That\'s it. I walk'],wLent:['You could have asked! Bring it back in one piece','That\'s our car! ...Fine. But bring it back'],wLent1:['You could have asked! Bring it back in one piece'],wLost:['The car\'s gone. Somebody took our car!'],wLost1:['The car\'s gone. Somebody took my car!'],
  wDoor:['Somebody\'s at the door!','They\'re kicking the door in!'],wDoor1:['Who\'s at the door?!'],wCans:['The cans! Somebody\'s outside!','Did you hear that? The cans!'],wCans1:['The cans! Who\'s there?!'],wBroke:['Somebody broke the door. Great','Look at that door. Somebody\'s been here']});

// ==================== the car ====================
const carOfW=w=>w.car>=0?cars[w.car]:null,CARV=10.5;let carTry=0,carDay=0;
// where to stop at the end of a way: at the right edge of the road, with room for the car. Returns the way, cut off there
function parkEnd(W){for(let i=W.length-2;i>Math.max(6,W.length-22);i--){const a=W[i-2],b=W[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,r=roadAt(W[i][0],W[i][1]);if(!r)continue;
    for(const o of[1.55,1.2,.8]){const k=Math.max(0,(r.hw||3)+o-1.3-(r.d??1.8)),x=W[i][0]-dz*k,z=W[i][1]+dx*k;if(![-2,0,2].every(t=>roomy(x+dx*t,z+dz*t,1.15))||Math.abs(height(x+dx*2,z+dz*2)-height(x-dx*2,z-dz*2))>.8)continue;
      if(cars.some(c=>Math.hypot(c.x-x,c.z-z)<5))continue;return{way:[...W.slice(0,i-2),[lerp(W[i-2][0],x,.5),lerp(W[i-2][1],z,.5)],[x,z],[x+dx*3,z+dz*3],[x+dx*6,z+dz*6]],x,z,yaw:Math.atan2(dx,dz)}}}return null}
const wayCar=(x,z,X,Z)=>{const W=carWay(wayIdx(wayNear(x,z),wayNear(X,Z)));if(W.length<20)return null;const e=W.at(-1);return Math.hypot(e[0]-X,e[1]-Z)<75?parkEnd(W):null};
const lineW=(w,L,k)=>{if(L.length)say1(w,L,k)};
// one group in the valley has a car, if there is one to be had
function giveCar(pl){if(g.t<carTry||wander.slice(0,WN).some(w=>w&&carOfW(w))||dayOf(g.t)<carDay)return;carTry=g.t+7;
  for(const w of wander.slice(0,WN)){const h=w&&denH(w);if(!h||w.team||w.drv||livingW(w).length||livesN(w)>4||w.noCar)continue;const[x,z]=doorStep(h);if(nearD(pl,x,z)<150)continue;const A=one(PLACES.filter(p=>{const d=Math.hypot(p.x-x,p.z-z);return d>160&&d<430})),P=A&&wayCar(A.x,A.z,x,z);if(!P||!unseen(pl,P.x,P.z)||nearD(pl,P.x,P.z)<120)continue;
    const c=takeCar(pl);if(!c)return;parkCar(c,{x:P.x,z:P.z,yaw:P.yaw,hp:rand(50,80),fuel:rand(14,24),kept:1});c.npc=null;w.car=c.i;w.carAt=[c.x,c.z];return}}
const freeC=c=>!c.seats.some(Boolean);
// drive to X,Z. false if the car is not where they are, or there is no way
function startDrive(w,X,Z,home=false,name=''){const c=carOfW(w),L=livingW(w);if(!c||w.drv||!ready(c)||c.hp<12||!freeC(c)||stowed(c)||Math.hypot(c.x-w.x,c.z-w.z)>150||Math.hypot(c.x-X,c.z-Z)<130||livesN(w)>c.K.seats.length||L.some(z=>z.hu||z.cl||z.sv?.m||z.al>0))return false;
  const P=wayCar(c.x,c.z,X,Z);if(!P)return false;w.drv={st:'go',way:P.way,d:0,X,Z,home,n:name,at:g.t,to:[P.x,P.z,P.yaw]};w.go='drive';w.path=[];w.goal=name;w.rest=1e12;w.restT=1e12;w.seek=null;w.stay=0;if(L.length){lineW(w,L,home?'wHomeC':'wCar')}return true}
function endDrive(w,why){const D=w.drv,c=carOfW(w),L=livingW(w);if(!D)return;w.drv=null;for(const z of L){if(z.ride)getOut(z);z.dr=0}if(c){if(freeC(c)||npcD(c)){c.seats=c.seats.map(s=>s?.[0]==='@'?null:s);c.on=false;c.mv=1}c.npc=null;c.li=0;c.kept=1;c.usedAt=g.t;w.carAt=[c.x,c.z];carsT=0}
  if(w.go==='drive')w.go='walk';w.rest=0;w.restT=0;w.path=[];if(why==='there'){lineW(w,L,'wThere');if(D.home)w.path=homePath(w);else{w.path=[[D.X,D.Z]];if(Math.hypot(w.x-D.X,w.z-D.Z)>30)w.path=[...wayTo(w.x,w.z,D.X,D.Z),[D.X,D.Z]];w.goal=D.n}}else if(why==='stuck')lineW(w,L,'wStuck')}
// twice a second
function carLife(w,pl){const c=carOfW(w),L=livingW(w),D=w.drv;if(!c){if(D)endDrive(w);w.car=-1;return}
  if(w.home||w.mem.every(m=>m.dead)){if(D)endDrive(w);w.car=-1;return}c.usedAt=Math.max(c.usedAt||0,g.t);c.kept=1;
  // somebody else is in it
  const who=c.seats.find(s=>s&&s[0]!=='@');if(who&&!(w.team?.id===who)){const p=everyone().find(q=>q.id===who),A=p&&L.filter(z=>distW(z,p)<45&&z.st!==7&&!z.hu);if(A?.length&&!(w.carSaid>g.t)){w.carSaid=g.t+60;if(D)endDrive(w);if(knowOf(w,who).v>=4.5&&w.mood!=='foe'){trust(w,who,-1.5);lineW(w,A,'wLent')}else if(w.mood!=='foe')anger(w,who,one(WS.eSteal),.5)}
    if(Math.hypot(c.x-w.carAt[0],c.z-w.carAt[1])>60){if(D)endDrive(w);w.car=-1;w.noCar=1;carDay=dayOf(g.t)+2;w.carGone=1}return}
  if(!D){w.carAt=[c.x,c.z];if(w.carGone)w.carGone=0;return}
  if(w.team||w.feud||w.mi||w.W||w.war||c.hp<6){endDrive(w);return}
  if(!L.length){w.rest=1e12;w.go='drive';w.path=[];
    if(D.st==='go'){const d=Math.hypot(c.x-w.x,c.z-w.z),s=1.15;if(d<2.5){D.st='drive';D.d=0;c.on=true}else{w.x+=(c.x-w.x)/d*s;w.z+=(c.z-w.z)/d*s}return}
    // out of sight the car only follows the way
    D.d+=CARV*.5/4;const i=Math.floor(D.d),W=D.way;if(i>=W.length-3){Object.assign(c,{x:D.to[0],z:D.to[1],yaw:D.to[2],vx:0,vz:0});pose(c,0);w.x=c.x;w.z=c.z;c.fuel=Math.max(3,c.fuel);return endDrive(w,'there')}
    const a=W[i],b=W[i+1],f=D.d-i;c.seats.fill(null);Object.assign(c,{x:lerp(a[0],b[0],f),z:lerp(a[1],b[1],f),yaw:Math.atan2(b[0]-a[0],b[1]-a[1]),vx:0,vz:0,mv:0});pose(c,0);carsT=Math.min(carsT,performance.now()+1500);w.x=c.x;w.z=c.z;c.fuel=Math.max(2,c.fuel-.004);
    if(nearD(pl,c.x,c.z)<235){const k=w.id_&&wander.indexOf(w);w.mem.forEach((m,j)=>{if(!m.dead&&!m.z)wanderIn(w,k,j,c.x,c.z)});c.vx=Math.sin(c.yaw)*9;c.vz=Math.cos(c.yaw)*9;w.part=0}return}
  if(D.st==='go'){if(g.t-D.at>75||Math.hypot(c.x-L[0].x,c.z-L[0].z)>170)return endDrive(w);const A=L.filter(z=>z.hu!==3);if(A.length<L.length)return endDrive(w);
    if(A.every(z=>z.ride)){D.go??=g.t+1.5;if(g.t>D.go){D.st='drive';D.dt=g.t;c.npc={i:0,stop:0,back:0,tries:0,way:D.way,wait:0};c.on=true;carsT=0}}return}
  const N=c.npc,z=zeds.get(+(c.seats[0]||'@0').slice(1));if(!N)return endDrive(w);D.d=Math.max(D.d,N.i);
  if(!z||z.st===3)return endDrive(w);if(N.done||N.i>=D.way.length)return Math.hypot(c.vx,c.vz)<1?endDrive(w,'there'):0;
  if(N.tries>2&&nearD(pl,c.x,c.z)>60&&unseen(pl,c.x,c.z)){const i=Math.min(N.i+2,D.way.length-2),a=D.way[i],b=D.way[i+1];if(unseen(pl,...a)){Object.assign(c,{x:a[0],z:a[1],yaw:Math.atan2(b[0]-a[0],b[1]-a[1]),vx:0,vz:0});pose(c,0);N.tries=0}}
  if(N.tries>4||N.stop>6.5||g.t-D.dt>200)endDrive(w,'stuck')}
{const was=wanderIn;wanderIn=function(w,i,j,x,z){const D=w.drv,c=D&&carOfW(w);if(D?.st!=='drive'||!c)return was(w,i,j,x,z);const n=c.seats.findIndex(s=>!s);if(n<0)return was(w,i,j,x,z);const m=w.mem[j],id=zid;addZed(c.x,c.z,m.t);const q=zeds.get(id);Object.assign(q,{k:m.k,hp:m.hp,cp:100+i,slot:j,mag:TYPES[m.t].mag,m:'post',tm:1,healed:0,gv:m.gv>g.t?1:0});m.z=id;boardCar(q,c,n);
    if(!n){c.npc={i:Math.min(D.way.length-1,Math.floor(D.d)+2),stop:0,back:0,tries:0,way:D.way,wait:0};c.on=true;D.dt=g.t}return q}}
// on foot to the car: the driver first, the others wait beside their doors until the driver is in
function carWalk(z,w,dt){const c=carOfW(w),L=livingW(w).filter(q=>q.hu!==3),s=L.indexOf(z);if(!c||s<0||s>=c.K.seats.length){z.st=0;return}if(z.m!=='post'){z.m='post';z.path=null}
  const q=exitSpot(c,s)||[c.x,c.z],wait=s&&!npcD(c),t=wait?offDoor(c,q):q,d=Math.hypot(z.x-t[0],z.z-t[1]);z.v=0;if(d>(wait?.7:.4)){if(z.gk||z.ju)doW(z,'');z.mv=1;z.st=1;z.drT=d<3.2?(z.drT||0)+dt:0;walkTo(z,t[0],t[1],d>9?2.9:1.7,dt);if(wait||z.drT<2.5)return}
  z.st=0;z.mv=0;z.yaw=turn(z.yaw,Math.atan2(c.x-z.x,c.z-z.z),dt*6);if(!wait&&!c.seats[s]&&(z.drT=(z.drT||0)+dt)>.35){z.drT=0;boardCar(z,c,s);sfx('cardoor',c.x,1,c.z);net.event({k:'evsnd',n:'cardoor',x:r1(c.x),z:r1(c.z)})}}
{const was=calmW;calmW=function(z,T,w,dt){if(w.drv&&w.go==='drive'&&!w.point&&!w.feud){if(z.cl||z.sv?.m||z.ride)return;return carWalk(z,w,dt)}was(z,T,w,dt)}}
{const was=witTick;witTick=function(w,L,pl,up,st,danger){const D=w.drv;if(D){if(w.go==='walk')w.go='drive';if(D.st==='drive')return true;if(w.go==='drive'&&!danger&&!w.W&&!w.war&&!up.some(p=>!(p.car>=0&&p.v>2)&&L.some(z=>distW(z,p)<16&&!z.ride&&knowOf(w,p.id).v<4.5)))return true;endDrive(w)}return was(w,L,pl,up,st,danger)}}
// some mornings they drive a long way, and where the car is decides how they get home
{const was=pickGoal;pickGoal=function(w,pl){if(w.drv){w.path=[];return}const c=carOfW(w),h=denH(w);if(!c||w.at||w.gh||!h||busyDen(w)||!ready(c)||Math.hypot(c.x-w.x,c.z-w.z)>150)return was(w,pl);const away=Math.hypot(c.x-h.x,c.z-h.z)>150;
    if(away){if(g.t>(w.awT||0)&&goHome(w,''))return;was(w,pl);return}
    if(Math.random()<.5){const P=PLACES.filter(p=>goalOk(p)&&Math.hypot(p.x-c.x,p.z-c.z)>230&&Math.hypot(p.x-c.x,p.z-c.z)<620&&nearD(pl,p.x,p.z)>(calmNow()?230:90));for(let i=0;i<3&&P.length;i++){const p=one(P);if(startDrive(w,p.x,p.z,false,p.n)){w.awT=g.t+rand(60,130);return}}}was(w,pl)}}
{const was=goHome;goHome=function(w,why){if(!was(w,why))return false;const h=denH(w),[x,z]=doorStep(h);if(toDen(w)>150)startDrive(w,x,z,true);return true}}

// ==================== the doors (doors.js) ====================
const doorsD=h=>typeof doorsOf==='function'&&h?doorsOf(h)||[]:[],shutD=(o,s,by)=>{const q=doorSt(o);if(q===s||q>2)return true;return doorSet(o,s,by)!==false};
const denOfDoor=o=>wander.slice(0,WN).find(w=>w?.den>=0&&doorsD(denH(w)).includes(o));
function doorLife(w,pl){const h=denH(w),D=doorsD(h);if(!D.length)return;if(w.dHome!==h){if(w.dHome)for(const o of doorsD(w.dHome))o.keep=null;w.dHome=h}
  for(const o of D)o.keep??=z=>wanderOf(z)===denOfDoor(o);const L=livingW(w),near=L.length>0,hr=hourOf(g.t);
  // nobody looks: they have simply done it
  if(!near){const s=w.at?nightD(hr)?1:0:1;for(const o of D){if(doorSt(o)>2&&!(w.mendT>g.t)){w.mendT=g.t+60;if(w.at&&unseen(pl,o.x,o.z))doorMend(o)}else if(nearD(pl,o.x,o.z)>40||!w.at)shutD(o,s)}w.lock=null;return}
  // out of the house: the last one turns round and locks up
  const k=w.lock;if(k){const z=zeds.get(k.i),o=D[0];if(!z||z.st===3||w.at||g.t>k.t||danger_(L)){w.lock=null;if(z)z.lck=null}else if(!k.on&&L.every(q=>!inDen(h,q.x,q.z,.3))){k.on=1;z.lck=[o.x+o.nx*.75,o.z+o.nz*.75,o]}}}
const danger_=L=>L.some(z=>z.al>0||z.sv?.m||z.hu);
{const was=leaveDen;leaveDen=function(w,walk=true){const at=w.at,h=denH(w);was(w,walk);if(!at||!h)return;const L=livingW(w),D=doorsD(h);for(const z of L)z.lck=null;if(walk&&L.length&&D.length){const o=D[0],z=L.slice().sort((a,b)=>Math.hypot(a.x-o.x,a.z-o.z)-Math.hypot(b.x-o.x,b.z-o.z)).at(-1);w.lock={i:z.id,t:g.t+40}}}}
{const was=calmW;calmW=function(z,T,w,dt){const k=z.lck;if(!k||w.at||!w.lock||w.W||w.war||w.drv&&z.ride)return was(z,T,w,dt);if(z.cl||z.sv?.m)return;z.m='post';const[x,y,o]=k,d=Math.hypot(x-z.x,y-z.z);z.v=0;if(!z.lckT&&d>.45){z.st=1;walkTo(z,x,y,1.8,dt);return}
    z.st=0;z.yaw=turn(z.yaw,Math.atan2(-o.nx,-o.nz),dt*7);if(!z.lckT){z.lckT=g.t+.5;gestW(z,'door')}else if(g.t>z.lckT&&!z.lckD){z.dkT=g.t+4;if(shutD(o,1,z.id)||g.t>z.lckT+7)z.lckD=g.t}else if(z.lckD&&g.t>z.lckD+.6){for(const q of doorsD(denH(w)))if(q!==o)shutD(q,1);z.lck=null;z.lckT=z.lckD=0;w.lock=null}}}
// somebody at a door of theirs
function doorHit(o,how,by){const w=denOfDoor(o);if(!w)return;if(typeof by==='number'&&wanderOf(zeds.get(by))===w)return;const L=livingW(w);if(['burst','down','pry'].includes(how))w.broke=1;if(!w.at||!L.length||how==='shut')return;const S=L.filter(z=>z.st===7);
  if(how==='open'||how==='try'?Math.random()<.2:how==='pry'?Math.random()<.45:true){if(S.length){wakeD(w,L,how!=='kick'&&how!=='burst');for(const z of L)z.wkT=g.t+40}if((how==='kick'||how==='burst'||how==='bash')&&!(w.doorT>g.t)){w.doorT=g.t+20;soonW(w,.5,one(L),one(L.length<2?WS.wDoor1:WS.wDoor))}for(const z of L)if(z.ch&&!['trap','lock'].includes(z.ch.k))z.ch={k:'look',x:z.x,z:z.z,yaw:Math.atan2(o.x-z.x,o.z-z.z),t:g.t+12,in:g.t,n:0}}}
setTimeout(()=>{if(typeof doorOn!=='undefined')doorOn.push((o,how,by)=>{if(net.host)try{doorHit(o,how,by)}catch(e){console.error(e)}})},0);

// ==================== cans on a string, and jaws under the windows ====================
// one of them: {id,k:'can'|'jaw',x,z,ry,s: 1 set, 0 sprung, w:half width, d: the house}
let DTR=[],dtId=1,dtT=0,dtSend=0;const dtM=new Map();
const canSpot=(h,o)=>{for(const d of[1.3,1.6,1.1,1.95]){const x=o.x+o.nx*d,z=o.z+o.nz*d,w=Math.max(.72,o.w/2+.18),A=[[x+o.ax*w,z+o.az*w],[x-o.ax*w,z-o.az*w]],y=floorAt(x,z);if(A.every(([a,b])=>clearAt(a,b,.09)&&Math.abs(floorAt(a,b)-y)<.09)&&clearAt(x,z,.3))return{k:'can',x,z,ry:Math.atan2(o.nx,o.nz),w,at:[o.x+o.nx*(d-.72),o.z+o.nz*(d-.72)]}}return null};
const jawSpots=h=>h.ops.filter(o=>o.k==='w').flatMap(o=>{for(const d of[.85,1.1]){const x=o.x+o.nx*d,z=o.z+o.nz*d;if(clearAt(x,z,.34)&&inFree(x,z)&&!roofAt(x,z,height(x,z))&&!h.ops.some(q=>q.k==='d'&&Math.hypot(q.x-x,q.z-z)<2.4))return[{k:'jaw',x,z,ry:Math.atan2(o.nx,o.nz),at:[o.x+o.nx*(d+.75),o.z+o.nz*(d+.75)]}]}return[]}).sort((a,b)=>hash(a.x,a.z)-hash(b.x,b.z)).slice(0,2);
const canD=h=>h.cans??=h.ops.filter(o=>o.k==='d').map(o=>canSpot(h,o)).filter(Boolean),jawD=h=>h.jaws??=jawSpots(h),hasT=(h,T)=>DTR.find(t=>Math.hypot(t.x-T.x,t.z-T.z)<.3);
const putT=(w,T)=>{if(hasT(denH(w),T))return;DTR.push({id:dtId++,k:T.k,x:r1(T.x*10)/10,z:r1(T.z*10)/10,ry:r1(T.ry*10)/10,w:T.w||.25,s:1,d:w.den,y:floorAt(T.x,T.z)});dtT=dtSend=0},offT=t=>{DTR=DTR.filter(q=>q!==t);dtT=dtSend=0};
const jawsW=w=>w.fake||w.style==='rob'||w.mood==='foe',canT=hr=>hr>=21.6||hr<5.9;
function trapLife(w,pl){const h=denH(w);if(!h)return;const hr=hourOf(g.t),L=livingW(w),want=canT(hr)&&w.at,N=canD(h);
  if(!L.length){for(const T of N){const t=hasT(h,T);if(want&&!t&&unseen(pl,T.x,T.z,70))putT(w,T);else if(t&&(!want||!t.s)&&unseen(pl,T.x,T.z,70))offT(t)}}
  if(jawsW(w)&&g.t>(w.jawT||0)&&(!L.length||w.go==='den'))for(const T of jawD(h)){const t=hasT(h,T);if((!t||!t.s)&&nearD(pl,T.x,T.z)>45&&unseen(pl,T.x,T.z,110)){if(t)offT(t);putT(w,T)}}}
function trapSweep(pl){const D=new Map(wander.slice(0,WN).filter(w=>w?.den>=0&&!w.mem.every(m=>m.dead)).map(w=>[w.den,w]));for(const t of DTR)if(!D.has(t.d)&&unseen(pl,t.x,t.z,90))offT(t)}
// it goes off. by: a player's id, or a number for one of the dead
function springT(t,by){if(!t||!t.s)return;t.s=0;dtT=dtSend=0;const w=wander.slice(0,WN).find(w=>w?.den===t.d);if(!w)return;const L=livingW(w);w.jawT=g.t+400;if(!w.at||!L.length)return;wakeD(w,L,false);for(const z of L){z.wkT=g.t+45;if(!z.hu&&!z.al&&(!z.ch||!['trap','lock'].includes(z.ch.k)))z.ch={k:'look',x:z.x,z:z.z,yaw:Math.atan2(t.x-z.x,t.z-z.z),t:g.t+14,in:g.t,n:0}}if(!(w.canT>g.t)){w.canT=g.t+25;soonW(w,.5,one(L),one(L.length<2?WS.wCans1:WS.wCans))}}
const onT=(t,x,z,y,ox,oz)=>{if(Math.abs((y??t.y)-t.y)>.8)return false;const s=Math.sin(t.ry),c=Math.cos(t.ry),f=(a,b)=>[(a-t.x)*c-(b-t.z)*s,(a-t.x)*s+(b-t.z)*c];const[u,v]=f(x,z);if(t.k==='jaw')return u*u+v*v<.085;if(Math.abs(u)>t.w)return false;const[,v0]=f(ox,oz);return v*v0<0&&Math.abs(v-v0)<2||Math.abs(v)<.07};
const dtSnd=t=>{sfx(t.k==='jaw'?'jawsnap':'cans',t.x,t.y+.3,t.z)};
Object.assign(SFX,{cans:[{ref:7,max:70,len:1.1},(q,t)=>{for(let i=0;i<9;i++){const a=i*.07+Math.random()*.05,f=1500+Math.random()*1900;os(q,t+a,.10*(1-i*.08),.09,f,{type:'square'});nz(q,t+a,.10*(1-i*.08),.05,f*1.4,{q:4})}}],jawsnap:[{ref:6,max:60,len:.5},(q,t)=>{nz(q,t,.6,.05,2400,{q:2});os(q,t,.3,.12,340,{type:'square'});os(q,t+.02,.14,.3,1250)}]});
// the host: the dead walk into them as well
let dtZ=0;const zWas=new Map();
function trapSim(dt){if(!DTR.length||(dtZ-=dt)>0)return;dtZ=.1;for(const t of DTR){if(!t.s)continue;for(const z of zeds.values()){if(z.st===3||z.cp>=100&&TYPES[z.t].own||z.ride||Math.abs(z.x-t.x)>2||Math.abs(z.z-t.z)>2)continue;const o=zWas.get(z.id)||[z.x,z.z];zWas.set(z.id,[z.x,z.z]);if(!onT(t,z.x,z.z,z.y,...o))continue;
      dtSnd(t);net.event({k:'evsnd',n:t.k==='jaw'?'jawsnap':'cans',x:r1(t.x),z:r1(t.z)});if(t.k==='jaw')hitZed(z.id,70,0,0,0,'bandit',0,0);springT(t,z.id);break}}if(zWas.size>80)zWas.clear()}
// every player's own feet
let meWas=null;
function trapFeet(){const o=meWas;meWas=[me.x,me.z];if(!o||!DTR.length||me.st||me.safe||me.car>=0||me.bed||ui&&me.v<.1)return;for(const t of DTR){if(!t.s||Math.abs(t.x-me.x)>2||Math.abs(t.z-me.z)>2||!onT(t,me.x,me.z,me.y,...o))continue;if(t.k==='can'&&(me.cr||Math.hypot(me.x-o[0],me.z-o[1])>2))continue;
    t.s=0;dtSnd(t);dtT=0;if(t.k==='jaw'){hurt(20);if(!me.st){breakLeg();me.cut=me.cut||80;log('A trap! It bit your leg')}}else log('Cans on a string. Whoever lives here knows you are here');trapAsk({k:'dtrip',i:t.id});break}}
const trapAsk=e=>net.host?trapDo(e,net.id):net.event(e);
function trapDo(e,by){const t=DTR.find(t=>t.id===e.i);if(!t)return;const P=by===net.id?me:mates.get(by);if(!P||Math.hypot(P.x-t.x,P.z-t.z)>6)return;if(e.k==='dtrip'){if(by===net.id)t.s=1;if(t.s){net.event({k:'evsnd',n:t.k==='jaw'?'jawsnap':'cans',x:r1(t.x),z:r1(t.z),by});springT(t,by)}}
  else if(e.k==='dtake'){const it=okItem(t.k==='jaw'?{k:'scrap',n:2}:{k:'empty',n:1});offT(t);const w=wander.slice(0,WN).find(w=>w?.den===t.d);if(w)w.jawT=g.t+900;if(it)by===net.id?receive(it,true):net.event({k:'got',it},by)}}
{const was=nearGarage;nearGarage=function(bd){was(bd);for(const t of DTR){const d=Math.hypot(t.x-me.x,t.z-me.z);if(d>1.5||Math.abs(t.y-me.y)>1)continue;act1('use','dt'+t.id,d,{use:{k:'dtrap',g:t.id,d}},t.x,t.y+.3,t.z);if(!near.use||d<(near.use.d??9)){near.use={k:'dtrap',g:t.id,d}}}}}
let dtBusy=0;
{const was=useHome;useHome=function(){const u=near.use;if(u?.k!=='dtrap')return was();const t=DTR.find(t=>t.id===u.g);if(!t||performance.now()<dtBusy)return;dtBusy=performance.now()+1500;me.face=Math.atan2(t.x-me.x,t.z-me.z);gesture('spikes');setTimeout(()=>{if(me.st||!DTR.includes(t)||Math.hypot(t.x-me.x,t.z-me.z)>2)return;sfx('place');trapAsk({k:'dtake',i:t.id})},1000)}}
{const was=homeTip;homeTip=function(){const u=near.use;if(u?.k!=='dtrap')return was();const t=DTR.find(t=>t.id===u.g);return t?'F: '+(t.k==='jaw'?t.s?'disarm the trap and take it apart':'take the trap apart':t.s?'take down the cans quietly':'pick up the cans'):''}}
// what they look like
const peg=(b,x)=>{b.cyl(x,.17,0,.018,.024,.36,'#6b4f35',6);b.cyl(x,.33,0,.026,.026,.02,'#8a8f88',6)};
function trapMesh(t){const g=new THREE.Group(),parts=[];const add=(f,y=0)=>{const b=new Build();f(b);const m=mesh(b),q=new THREE.Group();q.add(m);q.position.y=y;g.add(q);parts.push(q);return q};
  if(t.k==='can'){add(b=>{peg(b,-t.w);peg(b,t.w)});add(b=>b.box(0,0,0,t.w*2,.007,.007,'#d9d2bd'),.3);for(let i=0;i<4;i++){const q=add(b=>{b.box(0,-.02,0,.004,.05,.004,'#d9d2bd');b.cyl(0,-.085,0,.033,.033,.09,['#b9bdb8','#b5483a','#9aa39c','#c9a24a'][i],9);b.cyl(0,-.04,0,.034,.034,.006,'#dfe3de',9)},.3);q.position.x=(i-1.5)*t.w*.42;q.sw=i}}
  else{add(b=>{b.cyl(0,.012,0,.1,.1,.012,'#4a4d4a',10);b.box(0,.01,0,.5,.014,.035,'#3a3d3a');b.cyl(0,.022,0,.055,.055,.008,'#6b3a24',10)});for(const s of[-1,1]){const q=add(b=>{for(let i=0;i<9;i++){const a=i/8*Math.PI,x=Math.cos(a)*.2,z=s*Math.sin(a)*.19;if(i<8){const a2=(i+1)/8*Math.PI,x2=Math.cos(a2)*.2,z2=s*Math.sin(a2)*.19;b.box((x+x2)/2,0,(z+z2)/2,Math.hypot(x2-x,z2-z)+.008,.016,.016,'#565a56',-Math.atan2(z2-z,x2-x))}if(i%2)b.cyl(x,.022,z,.002,.009,.035,'#8d928c',5)}},.022);q.s=s}}
  g.parts=parts;g.a=t.s?0:1;g.position.set(t.x,t.y+.002,t.z);g.rotation.y=t.ry;scene.add(g);return g}
function trapLook(now){if(now>dtT){dtT=now+1e9;const on=new Set(DTR.map(t=>t.id));for(const[i,m]of dtM)if(!on.has(i)){scene.remove(m);dtM.delete(i)}for(const t of DTR)if(!dtM.has(t.id))dtM.set(t.id,trapMesh(t))}
  for(const t of DTR){const m=dtM.get(t.id);if(!m)continue;const d=Math.hypot(t.x-me.x,t.z-me.z);m.visible=d<60;if(!m.visible||t.s&&m.a===0&&m.ok||!t.s&&m.a>=1&&m.ok)continue;m.ok=1;if(t.s)m.a=0;else m.a=Math.min(1,m.a+.016/(t.k==='jaw'?.07:.7));const a=m.a;
    if(t.k==='jaw')for(const q of m.parts)q.s&&(q.rotation.x=-q.s*a*1.36);else{const f=a*a;m.parts[1].position.y=.3-f*.292;m.parts[1].rotation.y=f*.12;for(const q of m.parts)if(q.sw!==undefined){const s=Math.sin(a*26+q.sw)*(1-a)*.9;q.rotation.x=s+f*1.57;q.position.y=.3-f*.262;q.position.z=f*(.05+q.sw*.03)}}if(!(a>0&&a<1)&&m.ok<2)m.ok=2}}
const trapPack=()=>DTR.slice(0,24).map(t=>[t.id,t.k==='jaw'?1:0,r1(t.x*10)/10,r1(t.z*10)/10,t.ry,t.s,r1(t.w*10)/10,t.d]);
function trapTake(L){if(!Array.isArray(L))return;DTR=L.slice(0,24).filter(Array.isArray).map(a=>{const x=clamp(F(a[2]),-LIM,LIM),z=clamp(F(a[3]),-LIM,LIM);return{id:F(a[0])|0,k:a[1]?'jaw':'can',x,z,ry:F(a[4]),s:a[5]?1:0,w:clamp(F(a[6]),.2,2),d:F(a[7])|0,y:floorAt(x,z)}});dtT=0}

// ---- one of them hangs up the cans and locks the door for the night, and takes the cans down in the morning ----
// at night, when everybody is in: a door that is not locked yet
const openAt=(w,L,h)=>{const hr=hourOf(g.t);return(hr>21.8||hr<5)&&L.every(q=>inDen(h,q.x,q.z,.2)&&q.ch?.k!=='trap')&&!canD(h).some(T=>!hasT(h,T)&&!(w.at.trX>g.t+5))?doorsD(h).find(o=>doorSt(o)===0||doorSt(o)===2):null};
{const was=nextCh;nextCh=function(z,w,L,h){const hr=hourOf(g.t),A=w.at,busy=k=>L.some(o=>o!==z&&o.ch?.k===k);if(!deadR(z.x,z.z,16)&&!z.hu&&!busy('trap')&&!busy('lock')){
    if(canT(hr)&&hr>12||hr>=6&&hr<12){const up=hr<12,T=canD(h).find(T=>!!hasT(h,T)===up);if(T&&!(A.trX>g.t)){A.trX=g.t+14;const tx=Math.sin(T.ry),tz=Math.cos(T.ry);return{k:'trap',x:T.at[0],z:T.at[1],yaw:Math.atan2(tx,tz),t:g.t+30,T,up}}}
    const k=openAt(w,L,h);if(k&&!(A.lkX>g.t)){A.lkX=g.t+8;const q=[.75,.6,.95,1.2].flatMap(d=>[0,.3,-.3].map(l=>[k.x-k.nx*d+k.ax*l,k.z-k.nz*d+k.az*l])).find(q=>clearAt(...q,.3));if(!q)shutD(k,1);else{const[x,y]=q;return{k:'lock',x,z:y,yaw:Math.atan2(k.nx,k.nz),t:g.t+25,o:k}}}
    const o=doorsD(h).find(o=>doorSt(o)>2);if(o&&!nightD(hr)&&!(w.mendT>g.t)){w.mendT=g.t+60;return{k:'mendd',x:o.x-o.nx*.8,z:o.z-o.nz*.8,yaw:Math.atan2(o.nx,o.nz),t:g.t+28,o}}}
  return was(z,w,L,h)}}
{const was=denCalm;denCalm=function(z,T,w,dt){was(z,T,w,dt);const C=z.ch;if(!C?.in||z.cl||z.sv?.m)return;if(C.k==='look'&&!(w.at.lkX>g.t)&&g.t-C.in>2&&!(z.wkT>g.t)){const L=livingW(w),h=denH(w);if(openAt(w,L,h)||canT(hourOf(g.t))&&hourOf(g.t)>12&&!(w.at.trX>g.t)&&canD(h).some(T=>!hasT(h,T))){z.ch=null;return}}const e=g.t-C.in;
    if(C.k==='trap'){if(!C.n&&e>.3){C.n=1;gestW(z,C.up?'pick':'spikes')}else if(C.n===1&&e>(C.up?.7:1.2)){C.n=2;const t=hasT(denH(w),C.T);if(C.up){if(t)offT(t)}else if(!t)putT(w,C.T)}else if(C.n===2&&e>1.9)z.ch=null}
    else if(C.k==='lock'){if(!C.n&&e>.3){C.n=1;gestW(z,'door')}else if(C.n===1&&e>.65){C.n=2;z.dkT=g.t+4;shutD(C.o,1,z.id)}else if(C.n===2&&e>1.2)z.ch=null}
    else if(C.k==='mendd'){if(!C.n&&e>.3){C.n=1;doW(z,'nail')}if(C.n&&e>(C.h||.9)){C.h=e+1.5;sfx('hammer',C.o.x,1.3,C.o.z);net.event({k:'evsnd',n:'hammer',x:r1(C.o.x),z:r1(C.o.z)})}if(e>10){doW(z,'');doorMend(C.o);w.broke=0;z.ch=null}}}}

// ==================== the radio ====================
const WKQ=[];let wkNext=0;const hasWk=k=>k<SOL&&hash(k%997,31)<.55,wkOf=w=>{const L=w?w.mem.filter(m=>!m.dead&&hasWk(m.k)):[];return L.find(m=>m.z)||L[0]||null};
// [[who, text], ...]: who 0 is somebody from w (or o.a = a name), 1 is who answers (another group, o.w, or o.b = a name); o.at = [x,z] if w has no place. One after the other, for everyone who carries a walkie-talkie
function wkTell(w,lines,o={}){const a=wkOf(w);if(!a&&!o.a||!Array.isArray(lines))return false;const B=o.w||one(wander.slice(0,WN).filter(q=>q&&q!==w&&wkOf(q)&&!q.home).concat(null)),b=B&&wkOf(B);let t=Math.max(g.t,(WKQ.at(-1)?.at||0)+2);for(const[i,s]of lines){const m=i?b:a,G=i?B:w;if(i&&!b&&!o.b)continue;WKQ.push({at:t,w:G,k:m?.k,n:(i?o.b:o.a)||whoIs(m.k).n,s:plur(String(s),!(G||w)?.mem||livesN(G||w)<2),x:o.at?.[0],z:o.at?.[1]});t+=1.6+String(s).length*.062}wkNext=Math.max(wkNext,t+60);return true}
function radioSim(){while(WKQ.length&&g.t>=WKQ[0].at){const q=WKQ.shift(),m=q.w?.mem?.find(m=>m.k===q.k),z=m&&zeds.get(m.z);if(m?.dead||z&&(z.hu||z.al>0||z.st===7))continue;const e={k:'wrad',n:q.n,s:q.s.slice(0,140),x:r1(z?.x??q.x??q.w?.x??0),z:r1(z?.z??q.z??q.w?.z??0),i:z?z.id:-1};net.event(e);hearWk(e)}
  if(g.t<wkNext)return;if(wkNext===0||wkNext>g.t+900){wkNext=g.t+rand(40,110);return}wkNext=g.t+rand(150,280);airTime()}
// true things: where they are, what they are doing, who they have met, what is standing on the road
function airTime(){const hr=hourOf(g.t),W=wander.slice(0,WN).filter(w=>w&&!w.home&&!w.team&&!w.war&&!w.W&&wkOf(w)),near=w=>placeNear(w.x,w.z);
  if(Math.random()<.22&&CAMPS.length){const c=one(CAMPS);if(campUp(c)){const L=one(CHAT_B),n=['Sid','Rook','Mags','Dutch','Vic','Lena'],a=one(n),b=one(n.filter(q=>q!==a));let t=g.t;L.forEach(([i,s])=>{WKQ.push({at:t,n:i?b:a,s,x:c.x,z:c.z});t+=1.6+s.length*.062});return}}
  if(!W.length)return;const w=one(W),o=one(W.filter(q=>q!==w)),T=[],say=(k,...L)=>T.push([k,L]),me1=whoIs(wkOf(w).k).n,him=o&&whoIs(wkOf(o).k).n;
  if(nightD(hr)&&hr>1&&hr<5.5)return;
  if(w.at){if(hr>=20.5)say(3,[0,'Anybody still awake out there?'],[1,'Barely. Doors are locked. Goodnight, '+me1],[0,'Goodnight']);else say(1,[0,'[We\'re|I\'m] home. Kettle\'s on'],[1,'Lucky you. [We\'re|I\'m] still out by '+(o?near(o):'the road')])}
  else if(w.gh)say(3,[0,w.gh.why==='wet'?'It\'s pouring. [We\'re|I\'m] going home':w.gh.why==='hurtH'?'Somebody\'s hurt. [We\'re|I\'m] going home':'[We\'re|I\'m] going home. Nothing more today'],[1,'Copy. Mind the road']);
  else if(w.drv)say(3,[0,'[We\'re|I\'m] driving'+(w.drv.n?' to '+w.drv.n:' home')+'. Don\'t shoot at the car'],[1,'No promises']);
  else{say(2,[0,(o?him+', it\'s '+me1:'It\'s '+me1)+'. [We\'re|I\'m] near '+near(w)+'. Quiet so far'],[1,'Copy. '+(o?o.at?'[We\'re|I\'m] at home':'[We\'re|I\'m] by '+near(o):'Stay safe')]);{const G=PLACES.find(p=>p.n===w.goal);if(G&&Math.hypot(G.x-w.x,G.z-w.z)>150)say(2,[0,'[We\'re|I\'m] heading for '+w.goal+'. Anybody been there?'],[1,one(['Not lately. Tell me if there\'s food','Last week. Stay off the main street','Yes. Bring a light and don\'t stay long'])])}
  say(1,...one([[[0,'Has anybody got batteries to trade?'],[1,'For what?'],[0,'A can of peaches'],[1,'Make it two']],[[0,'What day is it?'],[1,'Does it matter?'],[0,'It\'s my birthday, I think'],[1,'Then happy birthday']],[[0,'Do you ever hear music on the other channels?'],[1,'At night, sometimes. I don\'t ask']],[[0,'I saw a deer today. A real one'],[1,'Did it look well?'],[0,'Better than me']]]))}
  const E=ev;if(E&&!E.over&&E.x!==undefined&&['strand','hurt','camp','heli'].includes(E.k)){const p=placeNear(E.x,E.z),l={strand:'There\'s a car stopped near '+p+'. Somebody waving at it',hurt:'Somebody\'s calling for help near '+p,camp:'Saw a campfire near '+p+'. Looked friendly',heli:'Did you see that? A helicopter came down near '+p}[E.k];say(6,[0,l],[1,E.k==='camp'?'Save me a seat':one(['Could be real. Could be a trap','Careful. Last time it was a trap'])])}
  for(const[n,K]of Object.entries(w.know||{})){if(K.v>=4.5)say(2,[0,'If you run into '+n+', be nice. '+n+' is alright'],[1,'Noted']);else if(K.v<0)say(3,[0,'Watch out for somebody called '+n+'. Bad news'],[1,'Thanks for the warning'])}
  if(w.carGone)say(6,[0,'Somebody stole [our|my] car. If you see it, tell [us|me]'],[1,'In this valley? Good luck']);if(w.broke)say(4,[0,'Somebody broke [our|my] door'],[1,'Did they take anything?'],[0,'I\'m counting the cans']);
  if(rainAt(g.t)>.4)say(2,[0,'Is it raining on you too?'],[1,'On everybody, '+me1]);if(w.fake&&w.mood!=='foe')say(3,[0,'Anybody out there who needs food? We\'re near '+near(w)+'. Come and say hi']);
  if(!o)for(const t of T)t[1]=t[1].filter(l=>!l[0]);let r=Math.random()*T.reduce((s,t)=>s+t[0],0),q=T[0];for(const t of T)if((r-=t[0])<0){q=t;break}if(q)wkTell(w,o?q[1]:[...q[1].slice(0,1),...(Math.random()<.4?[[0,'...Hello? Anybody?']]:[])],{w:o})}
const campUp=c=>![...zeds.values()].some(z=>z.cp===CAMPS.indexOf(c)&&z.al>0);
const CHAT_B=[[[0,'North side, all quiet'],[1,'You said that an hour ago'],[0,'It was quiet an hour ago']],[[0,'Who ate my peaches?'],[1,'What peaches?'],[0,'Exactly']],[[0,'Gate to fire. Is there any coffee left?'],[1,'There was never any coffee'],[0,'A man can hope']],[[0,'Movement at the fence'],[1,'Dead or alive?'],[0,'Crow. Never mind']],[[0,'Shift\'s over. Somebody relieve me'],[1,'Ten more minutes'],[0,'You said that ten minutes ago']]];
// far away the words break up, like a real one
const garble=(s,f)=>f<.05?s:s.split(' ').map((w,i)=>hash(i*7.3+s.length,f*9+i)<f*.55?'...':w).join(' ').replace(/(\.\.\. ?){2,}/g,'... ');
const wkTalk={n:'',t:0};
function hearWk(e){const z=e.i>=0?zeds.get(e.i):null,ms=1300+e.s.length*58,now=performance.now();if(z){z.wkU=now+ms;if(Math.hypot(z.x-me.x,z.z-me.z)<45){hearSay('w'+z.id,e.n,e.s,z);if(Math.hypot(z.x-me.x,z.z-me.z)<25)return}}
  if(!(me.wlk>0)||me.st>1||mode==='menu')return;const f=clamp((Math.hypot(e.x-me.x,e.z-me.z)-600)/1000,0,1);sfx('wkon');wkTalk.n=e.n;wkTalk.t=now+ms;wkTalk.f=f;wkTalk.on=1;chatLine(e.n+' (radio)',garble(e.s,f),'#a9cf8f')}
// the box on the screen, the hiss, and the click at the end
{const was=walkieHud;walkieHud=function(){was();const on=performance.now()<wkTalk.t&&me.wlk>0&&mode!=='menu';if(!on){if(wkTalk.on){wkTalk.on=0;if(me.wlk>0)sfx('wkoff')}return}if(!wkBox.hidden)return;wkBox.hidden=false;txt(wkText,wkTalk.n+' on the radio');wkBox.style.left='18px';wkFill.style.width=25+Math.abs(Math.sin(performance.now()*.011)+Math.sin(performance.now()*.027))*35+'%'}}
{const was=radioVoices;radioVoices=function(now){was(now);if(ac&&now<wkTalk.t&&me.wlk>0){const L=loop('walkie',(L,g)=>{const b=filtN('bandpass',1900,.8,g);src(L,b,'noise')});if(L)put(L,.02+.05*wkTalk.f)}}}
// alone on the channel: a friend out there may answer when you hold U
{const was=radioKey;radioKey=function(v){if(v&&!WK.held&&me.st<2&&playing&&!together()&&count('walkie')){const L=wander.slice(0,WN).filter(w=>w&&!w.home&&!w.war&&!w.team&&wkOf(w)&&!(w.airT>g.t)&&w.mood!=='foe'),w=L.find(w=>knowOf(w,net.id).v>=4.5)||(Math.random()<.35?L[0]:null);
    if(w&&!WKQ.length){w.airT=g.t+120;WK.solo=performance.now()+20000;const K=knowOf(w,net.id),p=placeNear(w.x,w.z),s=K.v>=4.5?nightD(hourOf(g.t))&&w.at?'Do you know what time it is? ...Are you alright?':w.at?'I hear you, '+name+'. [We\'re|I\'m] at home. Come by if you need anything':'I hear you, '+name+'. [We\'re|I\'m] near '+p+'. Are you alright?':one(['Who is this? ...Get off this channel','Hello? I don\'t know that voice. Who are you?']);WKQ.push({at:g.t+2.6,w,k:wkOf(w).k,n:whoIs(wkOf(w).k).n,s:plur(s,livesN(w)<2)})}}was(v)}}
// it hangs on their belt, and goes up to the mouth when they talk
{const was=wanderPose;wanderPose=function(m,z,dt){if(m.s&&z.cp!==undefined||m.s&&TYPES[z.t].own)m.s.wlk=z.st===3?0:hasWk(z.k)?z.wkU>performance.now()&&!z.al&&z.st<2?2:1:0;was(m,z,dt)}}
{const was=wanderDied;wanderDied=function(z){const k=z.k;was(z);if(net.host&&hasWk(k)&&wanderOf(z)&&Math.random()<.6)hostDrop({k:'walkie',n:1},z.x+Math.sin(z.yaw)*.5,z.z+Math.cos(z.yaw)*.5,z.y)}}

// ==================== every step ====================
let wlyT=0;
{const was=simWander;simWander=function(dt,pl,up){was(dt,pl,up);trapSim(dt);radioSim();if((wlyT-=dt)>0)return;wlyT=.5;giveCar(pl);trapSweep(pl);for(const w of wander.slice(0,WN))if(w){if(w.car>=0||w.drv)carLife(w,pl);doorLife(w,pl);trapLife(w,pl)}}}
{const was=weatherLook;weatherLook=function(dt,now){was(dt,now);if(mode==='menu'){if(DTR.length){DTR=[];dtT=0}}else{trapFeet();if(net.host&&now>dtSend){dtSend=now+5000;if(net.conns.size)net.event({k:'dtr',d:trapPack()})}}trapLook(now)}}
{const was=net.on.event;net.on.event=(from,e)=>{if(mode!=='menu'){if(net.host&&(e?.k==='dtrip'||e?.k==='dtake')){trapDo(e,from);return}if(!net.host){if(e?.k==='dtr'){trapTake(e.d);return}if(e?.k==='wrad'){hearWk({n:clean(e.n),s:String(e.s||'').slice(0,140),x:F(e.x),z:F(e.z),i:F(e.i)});return}if(e?.k==='evsnd'&&['cans','jawsnap','cardoor'].includes(e.n)){if(e.by!==net.id)sfx(e.n,F(e.x),height(F(e.x),F(e.z))+.4,F(e.z));return}}}was(from,e)}}
// ---- the save ----
{const was=packWander;packWander=()=>{const L=was();let j=0;for(const w of wander.slice(0,WN)){if(L[j]&&w.car>=0)L[j].c=w.car;j++}return L}}
{const was=okWander;okWander=L=>{const R=was(L),S=(Array.isArray(L)?L:[]).slice(0,WN);let n=0;for(const o of S){const r=was([o])[0];if(!r)continue;const t=R[n++];if(t&&Number.isInteger(o?.c)&&cars[o.c]?.q.ev)t.c=o.c}return R}}
{const was=loadWander;loadWander=L=>{const R=okWander(L);was(L);DTR=[];dtT=0;WKQ.length=0;wkNext=0;carTry=carDay=0;wander.forEach((w,i)=>{w.drv=null;w.car=R[i]?.c??-1;const c=carOfW(w);if(c)w.carAt=[c.x,c.z]})}}
setTimeout(()=>{Object.defineProperty(GF,'dtr',{get:()=>DTR});Object.assign(GF,{giveCar,simCars,simDoors:dt=>simDoors(dt),wayIdx,PLACES,startDrive,endDrive,carOfW,wayCar,canD,jawD,putT,springT,wkTell,airTime,hearWk,hasWk,wkOf,WKQ,doorSt:o=>doorSt(o),doorOn:typeof doorOn==="undefined"?[]:doorOn,wkTalk,trapDo,doorsD,garble,trapPack,trapTake,carTryNow:()=>carTry=0})},0);
