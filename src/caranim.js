// ---------- cars: doors, bonnet and boot that open, and what people do with their hands ----------
// Getting in, out and changing seat is worked out on every PC from who sits where. Work on a car (boot, bonnet, repairs) is sent as `ca`.
const CAW={openhood:.65,opentrunk:.65,shuthood:.6,shuttrunk:.6,bat:1.8,xbat:1.6,tyre:2.6,xtyre:2.4,fuel:2.6,pump:2.8,hp:2.6,lean:Infinity,rummage:Infinity},CAK=Object.keys(CAW);
const CAD={in:1.25,out:1.1,shift:.6,roll:.7,horn:.35,lights:.45,start:.8};
const acts=new Map(),caSeat=new Map();let caSeq=0,caUI=null;
const carBusy=()=>{const a=acts.get(net.id);return!!a&&a.k in CAW&&a.k!=='lean'&&a.k!=='rummage'},carGetting=id=>{const a=acts.get(id);return!!a&&(a.k==='in'||a.k==='shift')};
function act(id,k,c,o){const old=acts.get(id);if(old)actEnd(id,old);const a={k,c,t:0,dur:CAD[k]??CAW[k],...o};acts.set(id,a);if(id===net.id&&k in CAW)a.seq=++caSeq;return a}
const caModel=id=>id===net.id?mine.m:mates.get(id)?.m;
function actEnd(id,a){acts.delete(id);const m=caModel(id);if(a.prop){a.prop.parent?.remove(a.prop);a.prop=null}if(a.hose){scene.remove(a.hose);a.hose=null}if(m?.a){m.a.key=undefined;m.a.dur=0}}
const caPack=()=>{const a=acts.get(net.id);return a&&a.k in CAW?{ca:[CAK.indexOf(a.k),a.c,a.seq,a.j|0]}:{}};
function caTake(id,s){const a=acts.get(id),e=s.ca;if(!Array.isArray(e)){if(a&&a.k in CAW)actEnd(id,a);return}const k=CAK[e[0]|0],i=e[1]|0;if(!k||!cars[i]||a?.seq===e[2]&&a.k===k)return;const n=act(id,k,i,{seq:e[2],j:clamp(e[3]|0,0,5)});caSound(n)}
function caSound(a){const c=cars[a.c],s={openhood:'cardoor',opentrunk:'cardoor',bat:'wrench',xbat:'wrench',tyre:'wrench',xtyre:'wrench',hp:'wrench',fuel:'pour',pump:'pour'}[a.k];if(s)sfx(s,c.x,c.y+1,c.z,{v:.7})}

// ---------- where to stand for a job, and doing it ----------
function carSpot(c,k,j){const K=c.K,w=c.m.wheels[clamp(j,0,c.m.wheels.length-1)],F=c.m.filler;
  const[lx,lz,ax,az]=k==='tyre'||k==='xtyre'?[w.s*(K.wx+.62),w.z,w.s*K.wx,w.z]:k==='fuel'||k==='pump'?[F[0]-.5,F[2],F[0],F[2]]:/trunk|rummage/.test(k)?[0,-K.half-.42,0,-K.half]:[0,K.half+.42,0,K.half-.4];
  const s=Math.sin(c.yaw),q=Math.cos(c.yaw),at=(x,z)=>[c.x+q*x+s*z,c.z-s*x+q*z],[x,z]=at(lx,lz),[tx,tz]=at(ax,az);return{x,z,face:Math.atan2(tx-x,tz-z)}}
function carWork(k,c,o={}){const a=act(net.id,k,c.i,o),p=carSpot(c,k,a.j|0),t={x:p.x,z:p.z};push(t,.34,floorAt(p.x,p.z));const free=Math.hypot(t.x-p.x,t.z-p.z)<.25;
  Object.assign(a,{x0:me.x,z0:me.z,x1:free?t.x:me.x,z1:free?t.z:me.z,face:free?p.face:Math.atan2(p.x-me.x,p.z-me.z),hp0:me.hp});me.vx=me.vz=0;caSound(a);return a}
const caBench=c=>openBag({bench:1,cid:c.i,n:cap1(c.K.n),items:[]}),caChest=c=>openBag({chest:1,cid:c.i,n:'Trunk',items:[]});
// a boot stays open until somebody closes it, once opening.js keeps that for everyone
const caKeeps=()=>typeof setOpen==='function';
const carOpen=(c,part)=>{if(carBusy())return;const boot=part!=='hood'&&caKeeps(),id='car'+c.i;
  if(boot&&isOpen(id)){caChest(c);caUI={i:c.i,part};act(net.id,'rummage',c.i);return}if(boot)setOpen(id,true);carWork(part==='hood'?'openhood':'opentrunk',c,{done:()=>{(part==='hood'?caBench:caChest)(c);caUI={i:c.i,part};act(net.id,part==='hood'?'lean':'rummage',c.i)}})};
// a repair from the bonnet panel: close the panel, do it with your hands, then go back under the bonnet
function carDo(c,p,pay){if(carBusy())return;const K=c.K,j=p==='tyre'?Math.min(c.ty,K.tyres-1):p==='xtyre'?Math.max(0,c.ty-1):0;caUI=null;closeBag();
  carWork(p,c,{j,done:()=>{if(c.seats[0])return log('The driver has to get out first');if(pay&&!pay())return;askCar({k:'carfix',c:c.i,p});bagDirty=true;carOpen(c,'hood')}})}

// ---------- every step ----------
let caQuiet=2;
function caStep(dt){
  if(cars[0]?.fresh){cars[0].fresh=0;caQuiet=2;for(const[id,a]of acts)actEnd(id,a);caSeat.clear();caUI=null;for(const c of cars){c.ang={};c.sig=''}}caQuiet-=dt;
  const now=new Map();for(const c of cars)c.seats.forEach((id,n)=>{if(id)now.set(id,[c.i,n])});
  for(const[id,[i,n]]of now){const was=caSeat.get(id);if(caQuiet<=0){if(!was||was[0]!==i)act(id,'in',i,{n});else if(was[1]!==n)act(id,'shift',i,{n,from:was[1]})}}
  for(const[id,[i,n]]of caSeat)if(!now.has(id)&&(id===net.id||mates.has(id))){const c=cars[i],v=Math.hypot(c.vx,c.vz),P=id===net.id?me:mates.get(id);act(id,v>4?'roll':'out',i,{n,x:P.x,z:P.z,tx:id===net.id?me.x:P.tx,tz:id===net.id?me.z:P.tz})}
  caSeat.clear();for(const[id,v]of now)caSeat.set(id,v);
  // the driver turns the key, reaches for the lights and beats the horn
  const mc=cars[me.car];if(mc&&me.seat===0){const on=!!mc.on,li=me.fl;if(!acts.get(net.id)){if(on&&mc.wasOn===false)act(net.id,'start',mc.i);else if(mc.wasLi!==undefined&&li!==mc.wasLi)act(net.id,'lights',mc.i)}if(!carGetting(net.id))mc.wasOn=on;mc.wasLi=li}else for(const c of cars){c.wasOn=false;c.wasLi=undefined}
  const a=acts.get(net.id);
  // closing the panel closes the bonnet or boot
  if(caUI&&!(ui?.loot&&ui.loot.cid===caUI.i)){const c=cars[caUI.i],k=caUI.part;caUI=null;if(k!=='hood'&&caKeeps()){if(a&&a.k in CAW)actEnd(net.id,a)}else if(!me.st&&me.car<0&&me.hurt<.9&&Math.hypot(me.x-c.x,me.z-c.z)<c.K.half+2)carWork(k==='hood'?'shuthood':'shuttrunk',c);else if(a&&a.k in CAW)actEnd(net.id,a)}
  for(const[id,a]of acts){const c=cars[a.c],P=id===net.id?me:mates.get(id);if(!c||!P){actEnd(id,a);continue}a.t+=dt;
    if(id===net.id&&a.k in CAW){
      const moved=['KeyW','KeyA','KeyS','KeyD','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].some(keyOn);
      if(me.st||me.car>=0||moved||fire&&!ui||me.hp<a.hp0-3||c.seats[0]&&!/trunk|rummage|shut/.test(a.k)){if(ui?.loot?.cid===c.i)closeBag();caUI=null;actEnd(id,a);continue}
      if(a.x0!==undefined){const u=smooth(clamp(a.t/.35,0,1));me.x=lerp(a.x0,a.x1,u);me.z=lerp(a.z0,a.z1,u);me.y=height(me.x,me.z);me.face=turn(me.face,a.face,dt*14)}me.vx=me.vz=0}
    if(a.t>=a.dur){actEnd(id,a);if(id===net.id&&a.done)a.done()}}
  // nobody drives off with the boot open
  if(caKeeps())for(const c of cars)if(c.seats[0]===net.id&&isOpen('car'+c.i))setOpen('car'+c.i,false);
  for(const c of cars)caCar(c,dt)}
// doors, lids and what lies in the boot
function caCar(c,dt){const want={},K=c.K,truck=K.half>2.5,set=(k,v)=>{want[k]=Math.max(want[k]||0,v)};
  for(const[,a]of acts){if(a.c!==c.i)continue;const u=a.t/a.dur;
    if(a.k==='in'||a.k==='out'){const k=truck&&a.n>1?'lid':'d'+a.n;set(k,a.k==='in'?+(u<.8):+(u<.72))}
    else if(a.k==='roll')set(truck&&a.n>1?'lid':'d'+a.n,+(u<.6));
    else if(a.k==='opentrunk')set('lid',+(a.t>.15));else if(a.k==='rummage')set('lid',1);else if(a.k==='shuttrunk')set('lid',+(a.t<.25));
    else if(a.k==='openhood')set('hood',+(a.t>.15));else if(a.k==='shuthood')set('hood',+(a.t<.25));else if(a.k==='lean'||a.k==='bat'||a.k==='xbat'||a.k==='hp')set('hood',1)}
  const A=c.ang??={},move=k=>{const t=want[k]||0,v=A[k]||0;return A[k]=v+clamp(t-v,-dt*(k[0]==='d'?4.2:3),dt*(k[0]==='d'?4.2:3))};
  c.m.doors.forEach((d,n)=>d.g.rotation.y=-d.s*smooth(move('d'+n))*1.15);c.m.hood.rotation.x=-smooth(move('hood'))*1.05;c.m.lid.g.rotation.x=Math.max(smooth(move('lid')),c.trunkA||0)*c.m.lid.ax;
  c.m.batt.visible=!!c.bat;
  const sig=c.items.map(i=>i.k).join();if(sig!==c.sig){c.sig=sig;const G=c.m.cargo;G.clear();c.items.slice(0,truck?32:16).forEach((it,n)=>{const m=itemModel(it.k),w=ITEMS[it.k]?.w,col=n%4,row=n/4|0;m.scale.setScalar(w?.55:.7);
    if(truck)m.position.set((col-1.5)*.21,1.12,-2.6+row*.34);else m.position.set((col-1.5)*.3,.66,-1.98+row*.24);if(w)m.rotation.set(0,Math.PI/2,Math.PI/2);else if(it.k==='tyre'){m.rotation.x=Math.PI/2;m.position.y-=.05}else m.rotation.y=(n*1.7)%.8-.4;G.add(m)})}}

// ---------- the people ----------
const _ca=new THREE.Vector3(),_cq=new THREE.Quaternion();
const caSnap=m=>({q:BN.map(n=>m[n].quaternion.clone()),h:m.hips.position.clone()});
function caMix(m,a,b,k){BN.forEach((n,i)=>m[n].quaternion.copy(_cq.copy(a.q[i]).slerp(b.q[i],k)));m.hips.position.lerpVectors(a.h,b.h,k)}
function caArm(m,A,k,x=-1.25,z=0){const o=A==='R'?-1:1;_cq.setFromEuler(new THREE.Euler(x,0,o*z));m[A].quaternion.slerp(_cq,k);_cq.setFromEuler(new THREE.Euler(-.35,0,0));m[A+'e'].quaternion.slerp(_cq,k)}
// getting in (k goes 0 to 1) or out (1 to 0): open the door, move between the ground and the seat, close it
function caDoor(m,s,a,dt,c,out){const K=c.K,n=a.n,seat=K.seats[n],truck=K.half>2.5,back=truck&&n>1,u=clamp(a.t/a.dur,0,1),S=Math.sign(seat[0]);
  sit(m,{...s,car:a.c,seat:n},dt);const inside=caSnap(m);let x=S*(K.W/2+.45),y=0,z=seat[2]+.05,yaw=-S*Math.PI/2;if(back){x=seat[0]*.6;z=-K.half-.55;yaw=0}
  if(out){_ca.set(s.x,s.y,s.z);c.g.worldToLocal(_ca);x=_ca.x;y=_ca.y;z=_ca.z;yaw=wrap(s.face-c.yaw)}
  // duck at the door first, then slide in, so the head passes under the roof
  const mv=out?1-ease(.22,.62,u):ease(.42,.78,u),cr=back?0:(out?1-ease(.58,.74,u):ease(.24,.44,u))*(1-mv)*(truck?.35:1);
  walk(m,0,0);m.hips.position.set(x,y+.95-cr*.36,z);m.hips.rotation.set(0,yaw,0);m.up.rotation.x+=cr*.8;m.head.rotation.x-=cr*.35;m.LR.rotation.x-=cr*1.05;m.LL.rotation.x-=cr*1.05;m.LRk.rotation.x+=cr*1.75;m.LLk.rotation.x+=cr*1.75;
  const outside=caSnap(m);
  caMix(m,outside,inside,mv);const arc=Math.sin(mv*Math.PI);m.hips.position.y+=arc*(back?.45:truck?.22:0);if(!truck)m.hips.position.y-=Math.sin(Math.min(1,mv*1.5)*Math.PI*.5)*(1-mv)*.25;m.up.rotation.x+=arc*(truck?.3:.55);m.head.rotation.x+=arc*.2;const step=Math.sin(mv*Math.PI);m.LR.rotation.x-=step*.5;m.LRk.rotation.x+=step*.45;
  const hand1=S>0?'R':'L',hand2=S>0?'L':'R';
  if(!out){caArm(m,hand1,pulse(0,.14,.24,.36,u),-1.35,.15);if(!back)caArm(m,hand2,pulse(.7,.8,.86,.98,u),-1.0,.95)}
  else{if(!back)caArm(m,hand2,pulse(0,.1,.2,.32,u),-1.1,.9);caArm(m,hand1,pulse(.68,.76,.84,.96,u),-1.35,.1)}
  for(const w of m.wm)w.visible=false}
function caProp(m,a,k){if(!a.prop){a.prop=itemModel(k);m.up.add(a.prop)}return a.prop}
function caTool(m,a){if(!a.prop){const b=new Build();b.box(0,0,.07,.028,.018,.2,'#8d9294').box(-.02,0,.185,.018,.02,.05,'#8d9294').box(.02,0,.185,.018,.02,.05,'#8d9294');a.prop=mesh(b,false);m.up.add(a.prop)}return a.prop}
function caNozzle(m,a,c){if(!a.prop){const b=new Build();b.box(0,0,0,.05,.09,.07,'#b8281f').box(0,.04,.09,.03,.03,.16,'#9a9d9e');a.prop=mesh(b,false);m.up.add(a.prop);
    a.hose=new THREE.Mesh(carGeo.hose??=new THREE.CylinderGeometry(.022,.022,1,6),carMats.h??=new THREE.MeshLambertMaterial({color:'#141516'}));scene.add(a.hose)}
  const p=GAS.reduce((b,q)=>Math.hypot(q[0]-c.x,q[1]-c.z)<Math.hypot(b[0]-c.x,b[1]-c.z)?q:b),A=new THREE.Vector3(p[0],height(p[0],p[1])+1.1,p[1]),B=a.prop.getWorldPosition(new THREE.Vector3()),D=B.clone().sub(A),L=D.length()||1;
  a.hose.position.copy(A).add(B).multiplyScalar(.5);a.hose.scale.set(1,L,1);a.hose.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),D.divideScalar(L));return a.prop}
function carAct(m,s,dt){                      // called from dress(). True while a car action poses this survivor
  const id=s===me?net.id:s.id,a=acts.get(id);if(!a||s.st||m.rag)return false;const c=cars[a.c];if(!c)return false;const k=a.k,u=clamp(a.t/a.dur,0,1),t=a.t;
  const done=()=>{if(m.a){m.a.key='caract';m.a.dur=0}return true},seated=s.car===a.c;
  if(k==='in'||k==='out'){if(k==='in'&&!seated)return false;if(k==='out'){if(s.car>=0)return false;if(Math.hypot((s===me?s.x:s.tx)-a.tx,(s===me?s.z:s.tz)-a.tz)>.6){actEnd(id,a);return false}}m.g.visible=true;caDoor(m,s,a,dt,c,k==='out');return done()}
  if(k==='roll'){if(s.car>=0)return false;const w=smooth(u);m.hips.position.y=.95-Math.sin(u*Math.PI)*.5;m.hips.rotation.x=w*Math.PI*2;m.up.rotation.x=.9;m.LR.rotation.x=m.LL.rotation.x=-1.6;m.LRk.rotation.x=m.LLk.rotation.x=1.9;m.R.rotation.x=m.L.rotation.x=-1.4;for(const w of m.wm)w.visible=false;return done()}
  if(k==='shift'){if(!seated)return false;sit(m,s,dt);const p=c.K.seats[a.from],q=c.K.seats[a.n],e=smooth(u),arc=Math.sin(e*Math.PI);m.hips.position.set(lerp(p[0],q[0],e),lerp(p[1],q[1],e)+arc*.16,lerp(p[2],q[2],e));m.up.rotation.x+=arc*.45;m.R.rotation.x-=arc*.5;m.L.rotation.x-=arc*.5;for(const w of m.wm)w.visible=false;return done()}
  if(k==='horn'||k==='lights'||k==='start'){if(!seated)return false;sit(m,s,dt);const e=Math.sin(u*Math.PI),W=c.K.wheel,p=c.K.seats[s.seat],base=W[1]-p[1]-.05,fz=W[2]-p[2];
    const T=k==='horn'?V(0,base-e*.02,fz-.1+e*.07):k==='lights'?V(.2,base+.03,fz+.02*e):V(-.17,base-.08,fz+.02*e);const q=m.R.quaternion.clone(),r=m.Re.quaternion.clone();reach(m,'R',T,-.75,-.85,-.2);const q1=m.R.quaternion.clone(),r1_=m.Re.quaternion.clone(),w=pulse(0,.25,.75,1,u);m.R.quaternion.copy(q).slerp(q1,w);m.Re.quaternion.copy(r).slerp(r1_,w);if(k==='start')m.Rh.rotation.z=ease(.3,.6,u)*1.1;return done()}
  if(s.car>=0)return false;for(const w of m.wm)w.visible=false;const w0=ease(0,.25,t);
  if(t<.3&&s===me){const mv=Math.hypot(a.x1-a.x0,a.z1-a.z0);if(mv>.3){walk(m,3,dt);m.hips.position.y=.93;return done()}}
  if(k==='openhood'||k==='opentrunk'||k==='shuthood'||k==='shuttrunk'){const shut=k[0]==='s',e=shut?1-ease(.05,.4,t):ease(.15,.55,t),high=/hood/.test(k)?0:.2;
    m.up.rotation.x=.28-e*.22;hand(m,'R',V(-.24,-.12+e*(.55+high),.46-e*.14));hand(m,'L',V(.24,-.12+e*(.55+high),.46-e*.14));m.head.rotation.x=.15-e*.3}
  else if(k==='lean'){m.up.rotation.x=.42+Math.sin(t*1.3)*.02;m.head.rotation.set(.25,Math.sin(t*.9)*.2,0);hand(m,'R',V(-.24,-.12,.44));hand(m,'L',V(.22,-.1+Math.sin(t*2.2)*.03,.46))}
  else if(k==='rummage'){m.up.rotation.set(.5,Math.sin(t*1.7)*.12,0);m.head.rotation.set(.2,Math.sin(t*1.7+.5)*.25,0);hand(m,'R',V(-.16+Math.sin(t*3.1)*.09,-.16+Math.sin(t*4.3)*.05,.5));hand(m,'L',V(.18+Math.sin(t*2.6+2)*.08,-.14,.46+Math.cos(t*3.4)*.05))}
  else if(k==='bat'||k==='xbat'){const e=k==='bat'?ease(.15,.75,u):1-ease(.2,.85,u),y=lerp(.16,-.08,e),z=lerp(.34,.56,e),gone=k==='bat'&&u>.85;m.up.rotation.x=.15+e*.45;m.head.rotation.x=.2+e*.15;
    hand(m,'R',V(-.17,y+(gone?Math.sin(t*14)*.03:0),z));hand(m,'L',V(.17,y,z));const p=caProp(m,a,'battery');p.position.set(0,y+.02,z+.04);p.visible=k==='bat'?u<.82:u>.25}
  else if(k==='tyre'||k==='xtyre'){m.hips.position.y=.62;m.LR.rotation.set(-1.45,0,0);m.LRk.rotation.x=1.5;m.LL.rotation.set(.05,0,0);m.LLk.rotation.x=1.55;
    const e=k==='tyre'?ease(.12,.55,u):1-ease(.45,.88,u),spin=pulse(.55,.65,.86,.94,k==='tyre'?u:1-u),y=lerp(.06,-.12,e),z=lerp(.34,.56,e);m.up.rotation.x=.18+e*.2;m.head.rotation.x=.25;
    const p=caProp(m,a,'tyre');p.position.set(0,y,z+.08);p.visible=k==='tyre'?u<.6:u>.4;
    if(spin>.5){hand(m,'R',V(-.02+Math.cos(t*9)*.12,-.14+Math.sin(t*9)*.12,.55));hand(m,'L',V(.18,-.1,.5))}else{hand(m,'R',V(-.22,y,z));hand(m,'L',V(.22,y,z))}}
  else if(k==='fuel'){const e=pulse(0,.2,.85,1,u),y=lerp(-.16,.02,e);m.up.rotation.x=.1+e*.14;m.head.rotation.x=.35;hand(m,'R',V(-.1,y+.16,.34+e*.06));hand(m,'L',V(.07,y-.08,.38+e*.1));const p=caProp(m,a,'fuel');p.position.set(-.02,y+.02,.4+e*.08);p.rotation.set(e*1.15,0,0)}
  else if(k==='pump'){const e=pulse(0,.2,.88,1,u);m.up.rotation.x=.08+e*.18;m.head.rotation.set(.25,Math.sin(t*1.4)*.25*e,0);hand(m,'R',V(-.08,-.18*e,.3+e*.2));hand(m,'L',V(.2,-.3,.12));const p=caNozzle(m,a,c);p.position.set(-.08,-.18*e,.34+e*.22);p.rotation.x=.35}
  else if(k==='hp'){const b=Math.sin(t*9);m.up.rotation.x=.55+Math.sin(t*2.3)*.04;m.head.rotation.set(.3,.08*Math.sin(t*1.7),0);const y=-.06+b*.03,z=.5+Math.cos(t*9)*.05;hand(m,'R',V(-.1+b*.07,y,z));hand(m,'L',V(.2,-.12,.44));const p=caTool(m,a);p.position.set(-.1+b*.07,y-.05,z);p.rotation.y=b*.5}
  return done()}
