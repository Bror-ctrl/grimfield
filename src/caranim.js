// ---------- cars: doors, bonnet and boot that open, and what people do with their hands ----------
// Getting in, out and changing seat is worked out on every PC from who sits where. Work on a car (boot, bonnet, repairs) is sent as `ca`.
const CAW={openhood:1.2,opentrunk:.65,shuthood:.9,shuttrunk:.6,bat:2.8,xbat:2.4,tyre:2.6,xtyre:2.4,fuel:3.4,pump:Infinity,hp:2.6,lean:Infinity,rummage:Infinity,pcan:Infinity},CAK=Object.keys(CAW);
const CAD={in:1.25,out:1.1,shift:.6,roll:.7,horn:.35,lights:.45,stalk:.4,start:.8};
const acts=new Map(),caSeat=new Map();let caSeq=0,caUI=null;
const carBusy=()=>{const a=acts.get(net.id);return!!a&&a.k in CAW&&a.k!=='lean'&&a.k!=='rummage'},carGetting=id=>{const a=acts.get(id);return!!a&&(a.k==='in'||a.k==='shift')};
function act(id,k,c,o){const old=acts.get(id);if(old)actEnd(id,old);const a={k,c,t:0,dur:CAD[k]??CAW[k],...o};if(k==='bat'&&a.j)a.dur=4.2;acts.set(id,a);if(id===net.id&&k in CAW)a.seq=++caSeq;return a}
const caZed=id=>zeds.get(+id.slice(1)),caModel=id=>id===net.id?mine.m:id[0]==='@'?models.get(+id.slice(1)):mates.get(id)?.m;      // '@12': person 12 (events.js)
function actEnd(id,a){acts.delete(id);const m=caModel(id);for(const n of['prop','prop2','tool'])if(a[n]){a[n].parent?.remove(a[n]);a[n]=null}if(gasAct(a))gasEnd(a);if(m?.a){m.a.key=undefined;m.a.dur=0}}
const caPack=()=>{const a=acts.get(net.id);return a&&a.k in CAW?{ca:[CAK.indexOf(a.k),a.c,a.seq,a.j|0,...(gasAct(a)?[a.pi,a.sd,a.rn|0]:[])]}:{}};
function caTake(id,s){const a=acts.get(id),e=s.ca;if(!Array.isArray(e)){if(a&&a.k in CAW)actEnd(id,a);return}const k=CAK[e[0]|0],i=e[1]|0;if(!k||!cars[i])return;if(a?.seq===e[2]&&a.k===k){if(gasAct(a))gasTake(a,e);return}const n=act(id,k,i,{seq:e[2],j:clamp(e[3]|0,0,5)});if(gasAct(n))gasTake(n,e);caSound(n)}
function caSound(a){const c=cars[a.c],s={openhood:'cardoor',opentrunk:'cardoor',bat:'wrench',xbat:'wrench',tyre:'wrench',xtyre:'wrench',hp:'wrench',fuel:'pour'}[a.k];if(s)sfx(s,c.x,c.y+1,c.z,{v:.7})}

// ---------- where to stand for a job, and doing it ----------
// an army truck is too high to work on from the side: you step up on the front bumper
const caBumper=(c,k)=>c.K.half>2.5&&/^(bat|xbat|hp)$/.test(k);
function carSpot(c,k,j){const K=c.K,w=c.m.wheels[clamp(j,0,c.m.wheels.length-1)],F=c.m.filler;
  const[lx,lz,ax,az]=caBumper(c,k)?[.3,K.half+.8,.3,K.half-.4]:k==='tyre'||k==='xtyre'?[w.s*(K.wx+.76),w.z,w.s*K.wx,w.z]:k==='fuel'||k==='pump'?[F[0]-.62,F[2],F[0],F[2]]:k==='bat'||k==='xbat'||k==='hp'?[K.W/2+(k==='hp'?.22:.4),(k==='hp'?c.m.engine:c.m.batt.position).z,0,(k==='hp'?c.m.engine:c.m.batt.position).z]:/trunk|rummage/.test(k)?[0,-K.half-(K.half>2.5?.62:.42),0,-K.half]:[0,K.half+(K.half>2.5?.8:.42),0,K.half-.4];
  const s=Math.sin(c.yaw),q=Math.cos(c.yaw),at=(x,z)=>[c.x+q*x+s*z,c.z-s*x+q*z],[x,z]=at(lx,lz),[tx,tz]=at(ax,az);return{x,z,face:Math.atan2(tx-x,tz-z)}}
function carWork(k,c,o={}){const a=act(net.id,k,c.i,o),p=carSpot(c,k,a.j|0),t={x:p.x,z:p.z};push(t,.34,floorAt(p.x,p.z));const free=Math.hypot(t.x-p.x,t.z-p.z)<.25;
  Object.assign(a,{way:free?gasPath([me.x,me.z],[t.x,t.z],[{x:c.x,z:c.z,a:c.yaw,w:c.K.W/2,d:c.K.half}],.34):[[me.x,me.z]],face:free?p.face:Math.atan2(p.x-me.x,p.z-me.z),hp0:me.hp});me.vx=me.vz=0;caSound(a);return a}
const caBench=c=>openBag({bench:1,cid:c.i,n:cap1(c.K.n),items:[]}),caChest=c=>openBag({chest:1,cid:c.i,n:'Trunk',items:[]});
// a boot stays open until somebody closes it, once opening.js keeps that for everyone
const caKeeps=()=>typeof setOpen==='function';
// the bonnet stays up until somebody leaves its panel; 'car'+i is the boot, so the bonnet is numbered from 1000
const caLid=c=>'car'+(1000+c.i),caUnder=c=>{carWork('lean',c);caBench(c);caUI={i:c.i,part:'hood'}};
const carOpen=(c,part)=>{if(carBusy())return;const boot=part!=='hood'&&caKeeps(),id='car'+c.i;
  if(part==='hood'&&caKeeps()&&isOpen(caLid(c)))return caUnder(c);
  if(boot&&isOpen(id)){caChest(c);caUI={i:c.i,part};act(net.id,'rummage',c.i);return}if(boot)setOpen(id,true);carWork(part==='hood'?'openhood':'opentrunk',c,{done:()=>{if(part==='hood'&&caKeeps())setOpen(caLid(c),true);(part==='hood'?caBench:caChest)(c);caUI={i:c.i,part};act(net.id,part==='hood'?'lean':'rummage',c.i)}})};
// a repair from the bonnet panel: close the panel, do it with your hands, then go back under the bonnet
function carDo(c,p,pay,w){if(carBusy())return;if(p==='pump'){caUI=null;closeBag();gasBegin(c);return}const K=c.K,j=p==='bat'?+caDead(c):p==='tyre'||p==='xtyre'?w:0;caUI=null;closeBag();
  carWork(p,c,{j,done:()=>{if(c.seats[0])return log('The driver has to get out first');if(pay&&!pay())return;askCar({k:'carfix',c:c.i,p,w});bagDirty=true;if(p==='bat'||p==='xbat')c.pulled=1;if(!/tyre|fuel/.test(p))caUnder(c)}})}

// a car that was found without a battery still holds its dead one, until somebody has had it out
const caDead=c=>!c.bat&&!c.pulled&&!carStart(c.i)[0];
// u of the way along a line of points: where my feet are, going round the car and not through it
function caAlong(P,u){let L=0;for(let i=1;i<P.length;i++)L+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);let d=u*L;for(let i=1;i<P.length;i++){const l=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(d<=l||i===P.length-1){const k=l?Math.min(1,d/l):1;me.x=lerp(P[i-1][0],P[i][0],k);me.z=lerp(P[i-1][1],P[i][1],k);return}d-=l}}
// ---------- every step ----------
let caQuiet=2;
function caStep(dt){
  if(cars[0]?.fresh){cars[0].fresh=0;caQuiet=2;for(const[id,a]of acts)actEnd(id,a);caSeat.clear();caUI=null;for(const c of cars){c.ang={};c.sig='';c.pulled=0}}caQuiet-=dt;
  const now=new Map();for(const c of cars)c.seats.forEach((id,n)=>{if(id)now.set(id,[c.i,n])});
  for(const[id,[i,n]]of now){const was=caSeat.get(id);if(caQuiet<=0){if(!was||was[0]!==i)act(id,'in',i,{n});else if(was[1]!==n)act(id,'shift',i,{n,from:was[1]})}}
  for(const[id,[i,n]]of caSeat)if(!now.has(id)&&(id===net.id||mates.has(id)||id[0]==='@'&&caZed(id))){const c=cars[i],v=Math.hypot(c.vx,c.vz),P=id===net.id?me:mates.get(id)||{x:caZed(id).x,z:caZed(id).z,tx:caZed(id).tx??caZed(id).x,tz:caZed(id).tz??caZed(id).z};act(id,v>4?'roll':'out',i,{n,x:P.x,z:P.z,tx:id===net.id?me.x:P.tx,tz:id===net.id?me.z:P.tz})}
  caSeat.clear();for(const[id,v]of now)caSeat.set(id,v);
  // the driver turns the key, reaches for the lights and beats the horn
  const mc=cars[me.car];if(mc&&me.seat===0){const on=!!mc.on,li=me.fl;if(!acts.get(net.id)&&on&&mc.wasOn===false)act(net.id,'start',mc.i);if(!carGetting(net.id))mc.wasOn=on}else for(const c of cars)c.wasOn=false;
  // on every PC: the driver flicks the stalk for a blinker and reaches to the dash for the other switches
  for(const c of cars){const id=c.seats[0],f=id?carF(c)&31:undefined,o=c.wasF;c.wasF=f;if(f===undefined||o===undefined||f===o||caQuiet>0||acts.get(id))continue;if((f^o)&19)act(id,'lights',c.i);else if(f&12&~o)act(id,'stalk',c.i)}
  const a=acts.get(net.id);
  // closing the panel closes the bonnet or boot
  if(caUI&&!(ui?.loot&&ui.loot.cid===caUI.i)){const c=cars[caUI.i],k=caUI.part;caUI=null;if(k!=='hood'&&caKeeps()){if(a&&a.k in CAW)actEnd(net.id,a)}else if(!me.st&&me.car<0&&me.hurt<.9&&Math.hypot(me.x-c.x,me.z-c.z)<c.K.half+2){if(k==='hood'&&caKeeps())setOpen(caLid(c),false);carWork(k==='hood'?'shuthood':'shuttrunk',c)}else if(a&&a.k in CAW)actEnd(net.id,a)}
  for(const[id,a]of acts){const c=cars[a.c],P=id===net.id?me:mates.get(id)||id[0]==='@'&&caZed(id);if(!c||!P){actEnd(id,a);continue}a.t+=dt;
    if(id===net.id&&a.k in CAW){
      const moved=['KeyW','KeyA','KeyS','KeyD','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].some(keyOn);
      if(me.st||me.car>=0||moved||fire&&!ui||me.hp<a.hp0-3||c.seats[0]&&!/trunk|rummage|shut|pcan/.test(a.k)){if(ui?.loot?.cid===c.i)closeBag();caUI=null;actEnd(id,a);continue}
      if(gasAct(a)){me.vx=me.vz=0}else if(a.way){caAlong(a.way,smooth(clamp(a.t/.35,0,1)));me.y=height(me.x,me.z);me.face=turn(me.face,a.face,dt*14)}me.vx=me.vz=0}
    if(gasAct(a)){gasStep(id,a,c,dt);continue}
    if(a.t>=a.dur){actEnd(id,a);if(id===net.id&&a.done)a.done()}}
  // nobody drives off with the boot or the bonnet open
  if(caKeeps())for(const c of cars)if(c.seats[0]===net.id)for(const id of['car'+c.i,caLid(c)])if(isOpen(id))setOpen(id,false);
  for(const c of cars)caCar(c,dt);gasLook()}
// doors, lids and what lies in the boot
function caCar(c,dt){const want={},K=c.K,truck=K.half>2.5,set=(k,v)=>{want[k]=Math.max(want[k]||0,v)};
  for(const[,a]of acts){if(a.c!==c.i)continue;const u=a.t/a.dur;
    if(a.k==='in'||a.k==='out'){const k=truck&&a.n>1?'lid':'d'+a.n;set(k,a.k==='in'?+(u<.8):+(u<.72))}
    else if(a.k==='roll')set(truck&&a.n>1?'lid':'d'+a.n,+(u<.6));
    else if(a.k==='opentrunk')set('lid',+(a.t>.15));else if(a.k==='rummage')set('lid',1);else if(a.k==='shuttrunk')set('lid',+(a.t<.25));
    else if(a.k==='openhood')set('hood',+(a.t>.45));else if(a.k==='shuthood')set('hood',+(a.t<.35));else if(a.k==='fuel')set('flap',+(u<.92));else if(a.k==='pump')set('flap',+(a.j===3||a.j===4&&a.pt<.3));else if(a.k==='lean'||a.k==='bat'||a.k==='xbat'||a.k==='hp')set('hood',1)}
  if(caKeeps()&&isOpen(caLid(c)))set('hood',1);
  const A=c.ang??={},move=k=>{const t=want[k]||0,v=A[k]||0;const r=k[0]==='d'?4.2:k==='hood'?1.8:3;return A[k]=v+clamp(t-v,-dt*r,dt*r)};
  c.m.doors.forEach((d,n)=>d.g.rotation.y=-d.s*smooth(move('d'+n))*1.15);c.m.hood.rotation.x=-smooth(move('hood'))*(truck?1.8:1.45);c.m.lid.g.rotation.x=Math.max(smooth(move('lid')),c.trunkA||0)*c.m.lid.ax;
  // the wheel comes off the car as it comes into the hands, and is on it once it has been pushed home
  for(const[,a]of acts)if(a.c===c.i&&(a.k==='tyre'||a.k==='xtyre')){const w=c.m.wheels[a.j],u=a.t/a.dur;if(w){const on=a.k==='tyre'?u>=.6:u<=.4;w.full.visible=on;w.bare.visible=!on}}
  c.m.flap.rotation.y=smooth(move('flap'))*2.1;
  // while someone has their hands on the battery, the one in their hands is the one to see
  let inb=!!c.bat,old=caDead(c);for(const[,a]of acts)if(a.c===c.i){const u=a.t/a.dur;if(a.k==='xbat')inb=u<.34&&!!c.bat;if(a.k==='bat'){inb=u>=(a.j?.82:.72);old=!!a.j&&u<.2;if(a.j&&u>.2)c.pulled=1}}
  c.m.batt.visible=inb;c.m.dead.visible=old&&!inb;
  const sig=c.items.map(i=>i.k).join();if(sig!==c.sig){c.sig=sig;const G=c.m.cargo;G.clear();c.items.slice(0,truck?32:16).forEach((it,n)=>{const m=itemModel(it.k),w=ITEMS[it.k]?.w,col=n%4,row=n/4|0;m.scale.setScalar(w?.55:.7);
    if(truck)m.position.set((col-1.5)*.21,1.12,-2.6+row*.34);else m.position.set((col-1.5)*.3,.66,-1.98+row*.24);if(w)m.rotation.set(0,Math.PI/2,Math.PI/2);else if(it.k==='tyre'){m.rotation.x=Math.PI/2;m.position.y-=.05}else m.rotation.y=(n*1.7)%.8-.4;G.add(m)})}}

// ---------- the people ----------
const _ca=new THREE.Vector3(),_cq=new THREE.Quaternion();
const caSnap=m=>({q:BN.map(n=>m[n].quaternion.clone()),h:m.hips.position.clone()});
function caMix(m,a,b,k){BN.forEach((n,i)=>m[n].quaternion.copy(_cq.copy(a.q[i]).slerp(b.q[i],k)));m.hips.position.lerpVectors(a.h,b.h,k)}
function caArm(m,A,k,x=-1.25,z=0){const o=A==='R'?-1:1;_cq.setFromEuler(new THREE.Euler(x,0,o*z));m[A].quaternion.slerp(_cq,k);_cq.setFromEuler(new THREE.Euler(-.35,0,0));m[A+'e'].quaternion.slerp(_cq,k)}
// getting in (k goes 0 to 1) or out (1 to 0): open the door, move between the ground and the seat, close it
function caDoor(m,s,a,dt,c,out){const K=c.K,n=a.n,seat=K.seats[n],truck=K.half>2.5,back=truck&&n>1,u=clamp(a.t/a.dur,0,1),S=Math.sign(seat[0]);
  sit(m,{...s,car:a.c,seat:n},dt);const inside=caSnap(m);let x=S*(K.W/2+.45),y=0,z=seat[2]+(truck?-.08:n>1?-.48:-.36),yaw=-S*Math.PI/2;if(back){x=seat[0]*.6;z=-K.half-.55;yaw=0}
  if(out){_ca.set(s.x,s.y,s.z);c.g.worldToLocal(_ca);x=_ca.x;y=_ca.y;z=_ca.z;yaw=lerp(yaw,yaw+wrap(s.face-c.yaw-yaw),ease(.66,.95,u))}
  // duck at the door first, then slide in, so the head passes under the roof
  const mv=out?1-ease(.22,.62,u):ease(.42,.78,u),cr=back?0:(out?1-ease(.58,.74,u):ease(.24,.44,u))*(1-mv)*(truck?.35:1);
  walk(m,0,0);m.hips.position.set(x,y+.95-cr*.36,z);m.hips.rotation.set(0,yaw,0);m.up.rotation.x+=cr*.8;m.head.rotation.x-=cr*.35;m.LR.rotation.x-=cr*1.05;m.LL.rotation.x-=cr*1.05;m.LRk.rotation.x+=cr*1.75;m.LLk.rotation.x+=cr*1.75;
  const outside=caSnap(m);
  caMix(m,outside,inside,mv);if(!back)m.hips.position.z=lerp(outside.h.z,inside.h.z,smooth(clamp(mv*2.4,0,1)));if(truck){const lift=smooth(clamp(mv*3,0,1)),across=smooth(clamp((mv-.4)/.6,0,1)),O=outside.h,I=inside.h;m.hips.position.set(lerp(O.x,I.x,across),lerp(O.y,I.y,lift),back?lerp(O.z,I.z,across):m.hips.position.z)}const arc=Math.sin(mv*Math.PI);m.hips.position.y+=arc*(back?.36:truck?.36:n>1?.17:.28);if(truck&&!back)m.hips.position.z+=arc*.22;if(!truck)m.hips.position.y-=Math.sin(Math.min(1,mv*1.5)*Math.PI*.5)*(1-mv)*.25;m.up.rotation.x+=arc*(truck?.3:n>1?.9:.55);m.head.rotation.x+=arc*.2;const step=Math.sin(mv*Math.PI);m.LR.rotation.x-=step*.5;m.LRk.rotation.x+=step*.45;if(!truck){m.LR.rotation.x-=step*.65;m.LL.rotation.x-=step*.65;m.LRk.rotation.x+=step;m.LLk.rotation.x+=step}
  const hand1=S>0?'R':'L',hand2=S>0?'L':'R';
  if(!out){caArm(m,hand1,pulse(0,.14,.24,.36,u),-1.35,.15);if(!back)caArm(m,hand2,pulse(.7,.8,.86,.98,u),-1.0,.95)}
  else{if(!back)caArm(m,hand2,pulse(0,.1,.2,.32,u),-1.1,.9);caArm(m,hand1,pulse(.68,.76,.84,.96,u),-1.35,.1)}
  for(const w of m.wm)w.visible=false}
function caProp(m,a,k){if(!a.prop){a.prop=itemModel(k);m.up.add(a.prop)}return a.prop}
function caTool(m,a,n='prop'){if(!a[n]){const b=new Build();b.box(0,0,.07,.028,.018,.2,'#8d9294').box(-.02,0,.185,.018,.02,.05,'#8d9294').box(.02,0,.185,.018,.02,.05,'#8d9294');a[n]=mesh(b,false);m.up.add(a[n])}return a[n]}
// a point in the world as the hands want it: in the chest's own space
const _cw=new THREE.Vector3();
function caChestAt(m,p){_cw.copy(p);m.g.updateMatrixWorld(true);return m.up.worldToLocal(_cw).clone()}
const caOnCar=(m,c,v)=>caChestAt(m,c.m.body.localToWorld(_ca.copy(v)));
function caThing(c,a,n,make){let p=a[n];if(!p){p=a[n]=make();c.m.body.add(p)}return p}
// the battery: a dead one comes out and goes on the ground, the new one goes over the wing and into its tray
function caBattery(m,s,a,c,u){if(caBumper(c,a.k))return caOnBumper(m,s,a,c,u);
  const T=c.m.batt.position,me_=_ca.set(s.x,s.y,s.z);c.g.worldToLocal(me_);const px=me_.x,pz=me_.z;
  const over=V(T.x+.08,T.y+.5,T.z),hold=V(lerp(T.x,px,.7),Math.max(1,T.y+.2),T.z),downOld=V(px-.15,.11,pz+.5),downNew=V(px-.15,.11,pz-.5),pack=V(px+.22,1.15,pz);
  const old=caThing(c,a,'prop',()=>new THREE.Mesh(c.m.dead.geometry,CMAT));
  const neu=caThing(c,a,'prop2',()=>itemModel('battery'));let at,wrench=0;old.visible=neu.visible=false;
  if(a.k==='xbat'){at=track(u,[[0,V(px-.35,1,pz)],[.22,T.clone()],[.34,T.clone()],[.5,over],[.68,hold],[.88,pack],[1,pack]]);neu.visible=u>=.34&&u<.86;neu.position.copy(at)}
  else if(a.j){at=track(u,[[0,V(px-.35,1,pz)],[.12,T.clone()],[.2,T.clone()],[.27,over],[.34,hold],[.43,downOld],[.5,downNew],[.59,hold],[.68,over],[.78,T.clone()],[1,T.clone()]]);
    old.visible=u>=.2;old.position.copy(u<.43?at:downOld);neu.visible=u<.82;neu.position.copy(u<.5?downNew:at);wrench=ease(.82,.85,u)}
  else{at=track(u,[[0,V(px-.35,1,pz)],[.14,downNew],[.34,hold],[.52,over],[.68,T.clone()],[1,T.clone()]]);neu.visible=u<.72;neu.position.copy(u<.14?downNew:at);wrench=ease(.72,.76,u)}
  // bend and crouch as far as the hands have to go down or in
  const low=at.x>c.K.W/2+.05?clamp(.95-at.y,0,.85):0,far=clamp(px-at.x-.35,0,.8),side=clamp(Math.atan2(at.z-pz,Math.max(.15,px-at.x)),-.85,.85);
  m.hips.position.y=.95-low*.5;m.LR.rotation.x=m.LL.rotation.x=-low*.9;m.LRk.rotation.x=m.LLk.rotation.x=low*1.6;m.up.rotation.set(.18+low*.55+far*.9,side,0);m.head.rotation.set(.1,0,0);
  if(wrench){const w=caTool(m,a,'tool'),y=Math.sin(a.t*11)*.06,P=caOnCar(m,c,_cw.set(T.x+.14,T.y+.17,T.z+.05));hand(m,'R',P.clone().add(V(y,.02,-.08)));hand(m,'L',caOnCar(m,c,V(T.x,T.y+.08,T.z-.2)));w.visible=true;w.position.copy(P).add(V(y,.01,-.06));w.rotation.y=y*5}
  else{if(a.tool)a.tool.visible=false;for(const[S,dz]of[['R',-.18],['L',.18]])hand(m,S,caOnCar(m,c,V(at.x,at.y+.04,at.z+dz)))}}
// on the truck's bumper: step up, bend over the front and work down into the bay. Parts are passed in and out in the hands
function caOnBumper(m,s,a,c,u){
  const hp=a.k==='hp',T=hp?c.m.engine:c.m.batt.position,up=ease(0,.08,u)*(1-ease(.93,1,u)),near=ease(.08,.17,u)*(1-ease(.84,.93,u)),me_=_ca.set(s.x,s.y,s.z);c.g.worldToLocal(me_);
  const px=me_.x,step=Math.max(0,me_.z-(c.K.half+.31))*near;
  m.hips.position.set(0,.95+.9*up+Math.sin(up*Math.PI)*.12,step);m.LR.rotation.x=m.LL.rotation.x=m.LRk.rotation.x=m.LLk.rotation.x=0;
  m.up.rotation.set(.1+1.15*near,clamp((px-T.x)*.5,-.4,.4),0);m.head.rotation.set(-.3,0,0);
  const hold=V(px,T.y+.45,c.K.half);let at,wrench=0;
  if(hp){const bolt=Math.min(2,Math.floor(Math.max(0,u-.34)/.2));
    const plate=caThing(c,a,'prop2',caPlate),fit=ease(.14,.32,u);plate.position.lerpVectors(hold,T,fit);plate.position.y+=Math.sin(fit*Math.PI)*.15;
    at=u<.34?plate.position:V(T.x+.12,T.y+.04,T.z+.15-bolt*.14);wrench=u>=.34&&u<.86}
  else{const out=a.k==='xbat',old=caThing(c,a,'prop',()=>new THREE.Mesh(c.m.dead.geometry,CMAT)),neu=caThing(c,a,'prop2',()=>itemModel('battery'));old.visible=neu.visible=false;
    const over=V(T.x+.08,T.y+.5,T.z);
    if(out){at=track(u,[[0,hold],[.22,T.clone()],[.34,T.clone()],[.52,over],[.78,hold],[1,hold]]);neu.visible=u>=.34&&u<.86;neu.position.copy(at)}
    else if(a.j){at=track(u,[[0,hold],[.14,T.clone()],[.2,T.clone()],[.3,over],[.42,hold],[.5,hold],[.62,over],[.74,T.clone()],[1,T.clone()]]);old.visible=u>=.2&&u<.46;old.position.copy(at);neu.visible=u>=.46&&u<.82;neu.position.copy(at);wrench=u>=.82&&u<.9}
    else{at=track(u,[[0,hold],[.18,hold],[.46,over],[.66,T.clone()],[1,T.clone()]]);neu.visible=u<.72;neu.position.copy(at);wrench=u>=.72&&u<.9}}
  const w=caTool(m,a,'tool');w.visible=!!wrench;
  if(wrench){const y=Math.sin(a.t*11)*.06,P=caOnCar(m,c,_cw.set(at.x,at.y+(hp?.04:.17),at.z));hand(m,'R',P.clone().add(V(y,.02,-.08)));hand(m,'L',caOnCar(m,c,V(at.x-.18,at.y+.08,at.z)));w.position.copy(P).add(V(y,.01,-.06));w.rotation.y=y*5}
  else for(const[S,dx]of[['R',.11],['L',-.11]])hand(m,S,caOnCar(m,c,V(at.x+dx,at.y+.04,at.z)))}
const caPlate=()=>{const b=new Build();b.box(0,0,0,.18,.025,.13,'#a9aeb0');for(const x of[-.065,.065])b.cyl(x,.018,0,.018,.018,.02,'#5a3524',6);return mesh(b,false)};
// repairs: a piece of scrap is fitted on the engine, then the bolts on the rocker cover are tightened one by one
function caRepair(m,s,a,c,u){if(caBumper(c,a.k))return caOnBumper(m,s,a,c,u);
  const E=c.m.engine,me_=_ca.set(s.x,s.y,s.z);c.g.worldToLocal(me_);const px=me_.x,pz=me_.z;
  const plate=caThing(c,a,'prop2',caPlate),fit=ease(.08,.3,u);
  const bolt=Math.min(2,Math.floor(Math.max(0,u-.34)/.2)),at=V(E.x+.17,E.y+.02,E.z+.17-bolt*.15);
  plate.position.set(lerp(px-.3,E.x+.14,fit),lerp(1.05,E.y+.005,fit)+Math.sin(fit*Math.PI)*.22,lerp(pz,E.z,fit));plate.visible=true;
  const reach=u<.34?plate.position:at,low=0,far=clamp(px-reach.x-.35,0,.8),side=clamp(Math.atan2(reach.z-pz,Math.max(.15,px-reach.x)),-.85,.85);
  // well over the wing: the engine is further in than the battery
  m.hips.position.y=.95-low*.5;m.LR.rotation.x=m.LL.rotation.x=-low*.9;m.LRk.rotation.x=m.LLk.rotation.x=low*1.6;m.up.rotation.set(.5+far*1.1,side,0);m.head.rotation.set(-.35,0,0);
  const w=caTool(m,a,'tool');w.visible=u>=.34;
  if(u<.34){hand(m,'R',caOnCar(m,c,V(plate.position.x,plate.position.y+.04,plate.position.z-.08)));hand(m,'L',caOnCar(m,c,V(plate.position.x,plate.position.y+.04,plate.position.z+.08)))}
  else{const y=Math.sin(a.t*11)*.07,P=caOnCar(m,c,_cw.set(at.x,at.y+.05,at.z));hand(m,'R',P.clone().add(V(y,.02,-.08)));hand(m,'L',caOnCar(m,c,V(E.x+.16,E.y+.05,E.z+.22)));w.position.copy(P).add(V(y,.01,-.06));w.rotation.y=y*5}}
// a can, lifted to the filler and tipped in
function caPour(m,a,c,u){const F=c.m.filler,can=caThing(c,a,'prop',()=>itemModel('fuel')),up=pulse(0,.22,.86,1,u),tip=pulse(.24,.4,.74,.86,u);
  can.position.set(lerp(F[0]-.42,F[0]-.23,up),lerp(.2,F[1]+.01,up),F[2]+(1-up)*.38);can.rotation.set(0,0,-tip*(1.1+Math.sin(a.t*6)*.05));can.updateMatrix();
  const low=clamp(.85-can.position.y,0,.7);m.hips.position.y=.95-low*.5;m.LR.rotation.x=m.LL.rotation.x=-low*.9;m.LRk.rotation.x=m.LLk.rotation.x=low*1.6;m.up.rotation.set(.12+low*.6,0,0);m.head.rotation.set(.35,0,0);
  hand(m,'R',caOnCar(m,c,V(-.02,.24,-.05).applyMatrix4(can.matrix)));hand(m,'L',caOnCar(m,c,V(-.13,-.12,.07).applyMatrix4(can.matrix)))}
// ---------- the camera steps round to where the work can be seen ----------
let caK=0;const caView={at:new THREE.Vector3(),from:new THREE.Vector3()},_cm=new THREE.Matrix4(),_cat=new THREE.Vector3(),_cfr=new THREE.Vector3();
function caCam(dt){const a=acts.get(net.id),c=a&&cars[a.c],fuel=a&&(a.k==='fuel'||a.k==='pump'&&a.j===3),bay=a&&/^(openhood|shuthood|lean|bat|xbat|hp)$/.test(a.k),on=(fuel||bay)&&!me.st;
  if(on){const K=c.K,big=K.half>2.5,F=c.m.filler,L=v=>c.g.localToWorld(v);
    // the battery and engine are seen from the front of the other wing, so the one working does not stand in the way
    const batt=/bat|hp/.test(a.k),at=_cat.set(0,0,0),from=_cfr.set(0,0,0);
    if(batt&&big){at.set(.1,1.6,K.half-.1);from.set(2.1,3.05,K.half+1.9)}else if(fuel){at.set(F[0]-.15,F[1]+.12,F[2]);from.set(F[0]-.8,F[1]+1.05,F[2]-2.1)}else if(batt){const hp=a.k==='hp';at.set(hp?.15:.6,hp?c.m.engine.y:.72,hp?c.m.engine.z:K.half-.35);from.set(-.85,2.25,K.half+1.35)}else{at.set(.25,big?1.25:.8,K.half-(big?.4:.45));from.set(big?3:2.25,big?3:2.15,K.half+(big?1.7:1.5))}
    L(at);L(from);const D=_cw.copy(from).sub(at),d=D.length();D.divideScalar(d);const free=carFree(c.i,()=>ray(at.x,at.y,at.z,D.x,D.y,D.z,d+.25));from.copy(at).addScaledVector(D,Math.max(.8,Math.min(d,free-.25)));
    const q=caK?1-Math.exp(-dt*5):1;caView.at.lerp(at,q);caView.from.lerp(from,q)}
  caK=clamp(caK+(on?dt*2.8:-dt*3.5),0,1);if(!caK)return;const k=smooth(caK);
  cam.position.lerp(caView.from,k);_cm.lookAt(caView.from,caView.at,cam.up);cam.quaternion.slerp(_cq.setFromRotationMatrix(_cm),k);if(k>.3&&mine.m){mine.m.g.visible=true;gasSeen(true)}}
function carAct(m,s,dt){                      // called from dress(). True while a car action poses this survivor
  const id=s===me?net.id:s.id,a=acts.get(id);m.overCar=!!a&&!s.st&&!m.rag;if(!a||s.st||m.rag)return false;const c=cars[a.c];if(!c)return false;const k=a.k,u=clamp(a.t/a.dur,0,1),t=a.t;
  const done=()=>{if(m.a){m.a.key='caract';m.a.dur=0}return true},seated=s.car===a.c;
  if(k==='in'||k==='out'){if(k==='in'&&!seated)return false;if(k==='out'){if(s.car>=0)return false;if(Math.hypot((s===me?s.x:s.tx)-a.tx,(s===me?s.z:s.tz)-a.tz)>.6){actEnd(id,a);return false}}m.g.visible=true;caDoor(m,s,a,dt,c,k==='out');return done()}
  if(k==='roll'){if(s.car>=0)return false;const w=smooth(u);m.hips.position.y=.95-Math.sin(u*Math.PI)*.5;m.hips.rotation.x=w*Math.PI*2;m.up.rotation.x=.9;m.LR.rotation.x=m.LL.rotation.x=-1.6;m.LRk.rotation.x=m.LLk.rotation.x=1.9;m.R.rotation.x=m.L.rotation.x=-1.4;for(const w of m.wm)w.visible=false;return done()}
  if(k==='shift'){if(!seated)return false;sit(m,s,dt);const p=c.K.seats[a.from],q=c.K.seats[a.n],e=smooth(u),arc=Math.sin(e*Math.PI);const big=c.K.half>2.5;m.hips.position.set(lerp(p[0],q[0],e),lerp(p[1],q[1],e)+arc*(big?.16:0),lerp(p[2],q[2],e));m.up.rotation.x+=arc*(big?.45:.9);m.head.rotation.x+=arc*(big?0:.3);if(big&&(a.from>1)!==(a.n>1)&&u>.1&&u<.9)m.g.visible=false;m.R.rotation.x-=arc*.5;m.L.rotation.x-=arc*.5;for(const w of m.wm)w.visible=false;return done()}
  if(k==='stalk'){if(!seated)return false;sit(m,s,dt);const W=c.K.wheel,p=c.K.seats[s.seat],w=pulse(0,.3,.7,1,u),q=m.L.quaternion.clone(),r=m.Le.quaternion.clone();reach(m,'L',V(W[0]-p[0]+(c.K.half>2.5?.2:.16),W[1]-p[1]-.04,W[2]-p[2]-.03-Math.sin(u*6.28)*.02),.7,-.85,-.2);const q1=m.L.quaternion.clone(),r1_=m.Le.quaternion.clone();m.L.quaternion.copy(q).slerp(q1,w);m.Le.quaternion.copy(r).slerp(r1_,w);return done()}
  if(k==='horn'||k==='lights'||k==='start'){if(!seated)return false;sit(m,s,dt);const e=Math.sin(u*Math.PI),W=c.K.wheel,p=c.K.seats[s.seat],base=W[1]-p[1]-.05,fz=W[2]-p[2];
    const T=k==='horn'?V(0,base-e*.02,fz-.1+e*.07):k==='lights'?V(-.13,base+.03,fz+.02*e):V(-.17,base-.08,fz+.02*e);const q=m.R.quaternion.clone(),r=m.Re.quaternion.clone();reach(m,'R',T,-.75,-.85,-.2);const q1=m.R.quaternion.clone(),r1_=m.Re.quaternion.clone(),w=pulse(0,.25,.75,1,u);m.R.quaternion.copy(q).slerp(q1,w);m.Re.quaternion.copy(r).slerp(r1_,w);if(k==='start')m.Rh.rotation.z=ease(.3,.6,u)*1.1;return done()}
  if(s.car>=0)return false;for(const w of[...m.wm,...m.back||[]])w.visible=false;const w0=ease(0,.25,t);
  if(t<.3&&s===me&&!gasAct(a)&&a.way){const q=a.way[a.way.length-1],mv=Math.hypot(q[0]-a.way[0][0],q[1]-a.way[0][1]);if(mv>.3){walk(m,3,dt);m.hips.position.y=.93;return done()}}
  if(k==='openhood'||k==='shuthood'){const h=c.m.hood,L=(c.K.half>2.5?.62:1.2)+(c.m.hoodCut||0),A=c.ang?.hood||0,grab=k==='openhood'?pulse(.2,.42,.95,1.15,t):pulse(0,.15,.75,.9,t);
    m.up.rotation.x=c.K.half>2.5?.08:.12+(1-smooth(A))*.35;m.head.rotation.x=.2-A*.5;h.updateWorldMatrix(true,false);
    for(const[S,x]of[['R',-.22],['L',.22]]){const T=caChestAt(m,h.localToWorld(_ca.set(x,-.02,L)));hand(m,S,V(x,-.2,.3).lerp(T,grab))}}
  else if(k==='opentrunk'||k==='shuttrunk'){const shut=k[0]==='s',e=shut?1-ease(.05,.4,t):ease(.15,.55,t),high=.2;
    const big=c.K.half>2.5,lo=big?.34:.22;m.up.rotation.x=(big?.16:.28)-e*(big?.1:.22);hand(m,'R',V(-.24,lo+e*(.43+high-lo),.46-e*.14));hand(m,'L',V(.24,lo+e*(.43+high-lo),.46-e*.14));m.head.rotation.x=.15-e*.3}
  else if(k==='bat'||k==='xbat')caBattery(m,s,a,c,u)
  else if(k==='fuel')caPour(m,a,c,u)
  else if(gasAct(a)){gasPose(m,s,a,c,dt);return done()}
  else if(k==='lean'){m.up.rotation.x=(c.K.half>2.5?.08:.42)+Math.sin(t*1.3)*.02;m.head.rotation.set(.25,Math.sin(t*.9)*.2,0);hand(m,'R',V(-.24,-.12,.44));hand(m,'L',V(.22,-.1+Math.sin(t*2.2)*.03,.46))}
  else if(k==='rummage'){const hi=c.K.half>2.5?.4:.12;m.up.rotation.set(hi?.28:.5,Math.sin(t*1.7)*.12,0);m.head.rotation.set(.2,Math.sin(t*1.7+.5)*.25,0);hand(m,'R',V(-.16+Math.sin(t*3.1)*.09,hi-.02+Math.sin(t*4.3)*.04,.52));hand(m,'L',V(.18+Math.sin(t*2.6+2)*.08,hi,.5+Math.cos(t*3.4)*.04))}
  else if(k==='tyre'||k==='xtyre'){m.hips.position.y=.62;m.LR.rotation.set(-1.45,0,0);m.LRk.rotation.x=1.5;m.LL.rotation.set(.05,0,0);m.LLk.rotation.x=1.55;
    const e=k==='tyre'?ease(.12,.55,u):1-ease(.45,.88,u),spin=pulse(.55,.65,.86,.94,k==='tyre'?u:1-u),y=lerp(.06,-.12,e),z=lerp(.34,.56,e);m.up.rotation.x=.18+e*.2;m.head.rotation.x=.25;
    const p=caProp(m,a,'tyre');p.position.set(0,y,z+.08);p.visible=k==='tyre'?u<.6:u>.4;
    if(spin>.5){hand(m,'R',V(-.02+Math.cos(t*9)*.12,-.14+Math.sin(t*9)*.12,.55));hand(m,'L',V(.18,-.1,.5))}else{hand(m,'R',V(-.22,y,z));hand(m,'L',V(.22,y,z))}}
  else if(k==='hp')caRepair(m,s,a,c,u)
  return done()}
