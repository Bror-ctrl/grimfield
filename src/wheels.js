// ---------- taking wheels off: cars and wrecks, the jack, the nuts, and how the car sinks down where a wheel is missing ----------
// Putting one on is the same work played backwards, so everything here goes by v: 0 the wheel is on and nobody has started, 1 it is in the backpack and the jack is gone.
// Cars you can drive keep their wheels in c.tm (cars.js). A wreck keeps its missing ones in `broken` as v<place>.<wheel>, which is saved and sent already (reactions.js).
// What somebody does at a wreck has a car number from WRECK0 up. carBy() gives something that looks enough like a car for the work.
const WRECK0=2000,wrecks=boxes.filter(b=>b.boot?.W).map((b,i)=>Object.assign(b.boot.W,{i:WRECK0+i,key:atKey('v',b.x,b.z),seats:[],K:CARK[b.boot.truck?'truck':'sedan'],wreck:true,h:[],sig:''}));
for(const W of wrecks){const e=W.M.elements;W.y=e[13];W.yaw=Math.atan2(e[8],e[10])}
function carBy(i){if(i<WRECK0)return cars[i];const W=wrecks[i-WRECK0];if(!W)return;
  if(!W.m){const g=W.g=new THREE.Group(),body=new THREE.Group(),K=W.K;g.add(body);W.m={g,body,wheels:W.wheels.map(w=>{const p=new THREE.Group(),full=new THREE.Mesh(carGeo['w'+K.rr]??=wheelGeo(K.rr),CMAT),bare=new THREE.Mesh(carGeo['b'+K.rr]??=hubGeo(K.rr),CMAT);full.castShadow=bare.castShadow=true;full.visible=bare.visible=false;p.add(full,bare);p.position.set(w.s*K.wx,K.rr,w.z);g.add(p);return{p,full,bare,s:w.s,z:w.z}})};scene.add(g)}
  return W}
const wreckOn=(W,j)=>!broken.has(W.key+'.'+j),wheelOn=(c,j)=>c.wreck?wreckOn(c,j):!!tyreOn(c,j);

// ---------- how far along the work is ----------
function wheelJob(c,j){for(const a of acts.values())if(a.c===c.i&&a.j===j&&(a.k==='tyre'||a.k==='xtyre'))return a;return null}
const wheelV=a=>{const u=clamp(a.t/a.dur,0,1);return a.k==='xtyre'?u:1-u};
const OFF=.46;      // from here on the wheel is in the hands
function wheelSeen(c,j){const a=wheelJob(c,j);return a?wheelV(a)<OFF:c.wh&&c.wh.j===j&&c.wh.till>performance.now()?c.wh.on:wheelOn(c,j)}      // wh: just done here, and the host has not said so yet
// the height of every corner: 0 on its wheel, jacked up while somebody is at it, down on the hub without one
const jackUp=v=>.09*ease(.07,.2,v),cornerAt=(c,j)=>{const a=wheelJob(c,j),D=c.K.rr*.45;if(!a)return wheelSeen(c,j)?0:-D;const v=wheelV(a);return lerp(jackUp(v),-D,ease(.8,.93,v))};
// the body is stiff: it lies as level as those corners let it. y: up or down in the middle, rx and rz: how it tips, at(): how high it is over a wheel
function sinkOf(c,dt){const L=c.m?c.m.wheels:c.wheels,n=L.length,h=c.hj??=[],K=c.K;let y=0,zm=0,sx=0,sz=0,hx=0,hz=0;
  for(let j=0;j<n;j++){const t=cornerAt(c,j);h[j]=dt&&h[j]!==undefined?lerp(h[j],t,1-Math.exp(-dt*16)):t;if(Math.abs(h[j]-t)<2e-4)h[j]=t;y+=h[j]/n;zm+=L[j].z/n}
  for(let j=0;j<n;j++){const x=L[j].s*K.wx,z=L[j].z-zm;sx+=x*x;sz+=z*z;hx+=h[j]*x;hz+=h[j]*z}
  const ax=hx/sx,az=hz/sz;return{y:y-az*zm,rx:-Math.atan(az),rz:Math.atan(ax),at:w=>y+ax*w.s*K.wx+az*(w.z-zm)}}

// ---------- where it is done ----------
// the jack goes under the sill beside the wheel, towards the middle of the car. The truck's last axle has it behind
const jackSide=(c,w)=>w.z===c.K.wz[2]?-1:-Math.sign(w.z),jackAt=(c,w)=>[w.s*(c.K.W/2-.12),w.z+jackSide(c,w)*(c.K.rr+.27)];
const sillY=(c,z)=>c.K.half<2.5?(c.wreck?.285:.25):z>1.1?(c.wreck?.55:.6):.87;
function wheelStand(c,w){const z=w.z+jackSide(c,w)*.14;return[w.s*(c.K.wx+.86),z,w.s*c.K.wx,z]}
const wheelAt=(c,lx,lz)=>{const s=Math.sin(c.yaw),k=Math.cos(c.yaw);return[c.x+k*lx+s*lz,c.z-s*lx+k*lz]};
// can it be done now: nobody else at this wheel, and room to kneel
function wheelFree(c,j){if(wheelJob(c,j)){log('Somebody is already at this wheel');return false}
  const p=carSpot(c,'xtyre',j),t={x:p.x,z:p.z};push(t,.34,floorAt(p.x,p.z));if(Math.hypot(t.x-p.x,t.z-p.z)<.25&&!walled(me.x,me.z,p.x,p.z))return true;log('There is no room to work at this wheel');return false}
// beside a wheel F still gets into the car, until you look down at the wheel or crouch. The hint says so
const wheelAim=()=>me.pitch<-.38||!!me.cr;
function nearWreck(){near.wheel=null;let bd=.95;for(const W of wrecks){const dx=me.x-W.x,dz=me.z-W.z;if(Math.abs(dx)+Math.abs(dz)>6||Math.abs(me.y-W.y)>1.6)continue;const s=Math.sin(W.yaw),k=Math.cos(W.yaw),lz=dx*s+dz*k,lx=dx*k-dz*s;
    W.wheels.forEach((w,j)=>{const d=Math.hypot(lx-w.s*W.K.W/2,lz-w.z);if(d>=.95||lx*w.s<W.K.W/2-.1||!wheelSeen(W,j))return;const f={wheel:{c:W,w:j}},[x,z]=wheelAt(W,w.s*W.K.W/2,w.z);act1('wheel',W.i+'.'+j,d,f,x,W.y+W.K.rr+.35,z);if(d<bd){bd=d;near.wheel=f.wheel}})}
  if(near.car)near.wheel=null;
  // the engine and the trunk of the same wreck are within reach too: the closest one comes first
  if(near.wheel&&(near.box?.bay||near.box?.boot)&&bd<boxDist(near.box))near.box=null}
const wreckTip=()=>near.wheel.c.wheels[near.wheel.w].low?'This wheel has a flat tyre. It is no use':'F: take this wheel off';
function useWreck(){const{c,w}=near.wheel;if(carBusy())return;if(c.wheels[w].low)return log('The tyre is flat. Try another wheel');carBy(c.i);if(!wheelFree(c,w))return;
  carWork('xtyre',c,{j:w,done:()=>{const e={k:'wreckw',i:c.i,w};learn(SKI.fix,8);net.host?hostWreck(e,net.id):net.event(e);bagDirty=true}})}
// the host: the wheel is gone for everybody, and whoever took it gets it
function hostWreck(e,by){const W=wrecks[(e.i|0)-WRECK0],j=e.w|0,P=by===net.id?me:mates.get(by);if(!W||!P||!(j>=0&&j<W.wheels.length)||W.wheels[j].low||!wreckOn(W,j)||Math.hypot(P.x-W.x,P.z-W.z)>W.K.half+5)return;
  const b=W.key+'.'+j;broken.add(b);reactVer++;net.event({k:'brk',b});const it=okItem({k:'tyre',n:1});by===net.id?receive(it,true):net.event({k:'got',it},by)}

// ---------- wrecks: part of the big pieces of the world, so their corners are moved there ----------
const _whT=new THREE.Matrix4(),_whI=new THREE.Matrix4(),_whV=new THREE.Vector3(),_whE=new THREE.Euler(0,0,0,'YXZ'),_whQ=new THREE.Quaternion(),ONE3=new THREE.Vector3(1,1,1);
function moveRanges(S,f){for(const[G,R]of S.geos){const A=G.attributes.position,a=A.array,O=S.orig??=new Map();if(!O.has(G))O.set(G,R.map(([v,w])=>a.slice(v*3,w*3)));
    R.forEach(([v,w],i)=>{const p=O.get(G)[i];for(let n=0;n<p.length;n+=3){f(_whV.set(p[n],p[n+1],p[n+2]));a[v*3+n]=_whV.x;a[v*3+n+1]=_whV.y;a[v*3+n+2]=_whV.z}sendPart(G,A,v*3,p.length)})}}
let wreckVer=0;
function wreckStep(dt){const busy=new Set();for(const a of acts.values())if(a.c>=WRECK0)busy.add(a.c);const all=reactVer!==wreckVer;wreckVer=reactVer;
  for(const W of wrecks){if(W.wh&&W.wh.till<performance.now()){W.wh=null;W.live=true}if(!all&&!busy.has(W.i)&&!W.redo&&!W.live)continue;
    const on=W.wheels.map((_,j)=>wheelSeen(W,j)),was=busy.has(W.i)||W.live;if(!was&&!W.redo&&W.sig===on.join())continue;
    const P=sinkOf(W,was?dt:0),sig=on.join();W.live=busy.has(W.i)||W.hj.some((h,j)=>h!==cornerAt(W,j));
    _whT.compose(_whV.set(0,P.y,0),_whQ.setFromEuler(_whE.set(P.rx,0,P.rz)),ONE3).premultiply(W.M);      // where the wreck is now
    for(const g of W.gs)_whT.decompose(g.position,g.quaternion,g.scale);
    const M=_whI.copy(W.M).invert().premultiply(_whT);if(W.redo||W.hj.join()!==W.hs){W.hs=W.hj.join();moveRanges(W.body,v=>v.applyMatrix4(M))}
    W.wheels.forEach((w,j)=>{const job=wheelJob(W,j),hide=!!job||!on[j];if(hide!==!!w.hid||W.redo){w.hid=hide;const[x,z]=wheelAt(W,w.s*W.K.wx,w.z);moveRanges(w.S,v=>hide?v.set(x,W.y+.2,z):v)}
      if(job||!on[j]){const q=carBy(W.i).m.wheels[j];q.full.visible=!!job&&on[j];q.bare.visible=!on[j]}else if(W.m)W.m.wheels[j].full.visible=W.m.wheels[j].bare.visible=false});
    if(W.g){_whT.decompose(W.g.position,W.g.quaternion,W.g.scale);W.g.updateMatrixWorld(true)}W.sig=sig;W.redo=false}
  for(const W of wrecks)if(W.g)W.g.visible=Math.hypot(W.x-cam.position.x,W.z-cam.position.z)<110}

// ---------- the tools ----------
// a scissor jack for a car; for the truck a bottle jack on a block of wood. set(h): how high its top is
function jackMesh(big){const g=new THREE.Group(),b=new Build(),top=new Build();if(big){b.box(0,.1,0,.3,.2,.28,'#8a6a45').box(0,.1,0,.305,.02,.285,'#6a4f32').cyl(0,.215,0,.1,.1,.03,'#2b2f31',8).cyl(0,.33,0,.065,.07,.22,'#a8322a',10);top.cyl(0,-.02,0,.05,.045,.04,'#9a9fa1',8)}else{b.box(0,.012,0,.2,.024,.13,'#2b2f31');top.box(0,-.012,0,.12,.024,.09,'#2b2f31')}
  const T=mesh(top),arms=[],rod=mesh(new Build().cyl(0,0,.5,.011,.011,1,'#9a9fa1',6,1,Math.PI/2));g.add(mesh(b),T,rod);
  if(big){const p=mesh(new Build().cyl(0,.5,0,.032,.032,1,'#b9bdbd',8));g.add(p);arms.push(p)}else for(let i=0;i<4;i++){const a=mesh(new Build().box(0,0,0,.022,1,.05,'#a8322a'));g.add(a);arms.push(a)}
  g.low=big?.45:.1;g.set=h=>{h=Math.max(g.low,h);T.position.y=h;if(big){arms[0].position.y=.42;arms[0].scale.y=Math.max(.01,h-.45);g.screw=.3;return}
    const L=.19,q=(h-.04)/2,w=Math.sqrt(Math.max(.0009,L*L-q*q));g.screw=.02+q;arms.forEach((a,i)=>{const s=i&1?1:-1,u=i>1?1:-1;a.position.set(0,.02+q+u*q/2,s*w/2);a.scale.y=L;a.rotation.x=-s*u*Math.atan2(w,q)})};
  // the crank goes from the screw to the hand, both in the jack's own space
  g.crank=(x,y,z)=>{rod.position.set(.05,g.screw,0);_whV.set(x-.05,y-g.screw,z);const l=_whV.length();rod.quaternion.setFromUnitVectors(_hz,_whV.normalize());rod.scale.z=l;rod.scale.x=rod.scale.y=1};return g}
// a wheel brace: the socket is at the origin and points along -x, the handle goes up
const braceMesh=()=>{const b=new Build();b.cyl(.0,0,0,.018,.018,.06,'#6d7275',6,1,0,Math.PI/2).cyl(.05,0,0,.011,.011,.1,'#8d9294',6,1,0,Math.PI/2).box(.095,.15,0,.02,.32,.02,'#8d9294').box(.095,.29,0,.03,.09,.03,'#26292a');return mesh(b,false)};
const NUT=(i,r)=>[Math.sin(i*2.513)*r*.25,Math.cos(i*2.513)*r*.25];      // crosswise, as it should be done
function wheelSounds(c,a,dt){const was={t:a.t-dt,dur:a.dur,k:a.k},v0=wheelV(was),v1=wheelV(a),lo=Math.min(v0,v1),hi=Math.max(v0,v1),at=(n,v,o)=>{if(v>=lo&&v<hi){const w=c.m.wheels[a.j],[x,z]=wheelAt(c,w.s*c.K.wx,w.z);sfx(n,x,c.y+.4,z,o)}};
  for(let i=0;i<3;i++){at('tink',.09+i*.045,{v:.5});at('tink',.82+i*.045,{v:.5})}for(let i=0;i<5;i++)if(i%2===0)at('wrench',.225+i*.046,{v:.55});at('thunk',.475,{e:.25});at('thunk',.915,{e:.3})}

// ---------- the one who does it ----------
const _whA=new THREE.Vector3(),_whB=new THREE.Vector3(),_whM=new THREE.Matrix4();
function wheelPose(m,s,a,c){const K=c.K,w=c.m.wheels[a.j],v=wheelV(a),S=w.s,r=K.rr,big=K.half>2.5,side=jackSide(c,w),near1=S*side>0?'L':'R',far1=near1==='L'?'R':'L',tw=near1==='L'?1:-1;
  // the ground under the car, without what the jack does
  c.wreck?_whM.copy(c.M):_whM.compose(_whA.set(c.x,c.y,c.z),_whQ.setFromEuler(_whE.set(c.pitch,c.yaw,c.roll)),ONE3);const on=(x,y,z)=>new THREE.Vector3(x,y,z).applyMatrix4(_whM);
  const prop=(n,make)=>{if(!a[n]){a[n]=make();scene.add(a[n])}return a[n]};
  // kneeling, except while the wheel is lifted and put away
  const up=Math.max(1-ease(0,.06,v),ease(.5,.58,v)*(1-ease(.74,.81,v)),ease(.96,1,v)),kn=1-up;
  m.hips.position.y=lerp(.95,.56,kn);m.hips.position.z+=.1*pulse(.42,.47,.52,.58,v);const fr=Math.max(1-ease(.39,.45,v),ease(.7,.76,v));      // one foot in front, but on both knees while the wheel comes out towards the chest
  m.LR.rotation.set(lerp(.12,-1.45,fr)*kn,0,0);m.LRk.rotation.x=1.5*kn;m.LL.rotation.set(.12*kn,0,0);m.LLk.rotation.x=1.5*kn;
  const crank=Math.max(pulse(.03,.07,.2,.23,v),pulse(.77,.81,.94,.97,v)),nuts=pulse(.2,.23,.43,.46,v);
  m.up.rotation.set(.12+.5*kn*Math.max(crank,nuts*.5)+.62*pulse(.42,.47,.52,.58,v),tw*.55*crank*kn,0);m.head.rotation.set(.25,0,0);m.g.updateMatrixWorld(true);
  const chest=p=>m.up.worldToLocal(_whB.copy(p)).clone(),grab=(H,p,k=1,rest=V(H==='R'?-.24:.24,-.12,.3))=>hand(m,H,rest.lerp(chest(p),k));
  // ---- jack ----
  const J=prop('jack',()=>jackMesh(big)),[jx,jz]=jackAt(c,w),in_=Math.max(1-ease(.02,.06,v),ease(.94,.98,v));J.visible=v>.02&&v<.98;
  const top=_whA.set(jx,sillY(c,jz),jz).applyMatrix4(c.g.matrixWorld).clone(),foot=on(jx+S*in_*.34,0,jz);foot.y=floorAt(foot.x,foot.z);J.position.copy(foot);J.rotation.set(0,c.yaw+(S>0?0:Math.PI),0);
  const gone=ease(.9,.94,v);J.set(lerp(top.y-foot.y-.05*(1-ease(.04,.08,v)),J.low,Math.max(in_,gone)));J.updateMatrixWorld(true);
  const an=a.t*(big?7:11),hp=V(.44,(big?.46:.36)+Math.sin(an)*.06,big?0:Math.cos(an)*.06);J.crank(hp.x,hp.y,hp.z);const hw=J.localToWorld(hp.clone());
  // ---- wheel ----
  const W=prop('prop',()=>{const q=new THREE.Mesh(carGeo['w'+r],CMAT);q.castShadow=true;return q}),hub=w.p.getWorldPosition(new THREE.Vector3()),held=v>=OFF;W.visible=held&&v<.735;
  let grip=null;if(held){const out=ease(.46,.5,v),lift=ease(.5,.57,v),take=ease(.53,.6,v),st=clamp((v-.61)/.12,0,1),sw=smooth(st);
    const p=hub.clone().lerp(on(S*(K.wx+(big?.33:.25)),r*1.02,w.z),out);p.y+=lift*(1.14-r);
    const ang=sw*2.75,R=.36+.14*Math.sin(Math.min(1,sw*1.6)*Math.PI/2)+.1*sw,hold=V(-Math.sin(ang)*R*1.15,.15+.05*sw,Math.cos(ang)*R);      // from the chest round the right side to the back
    p.lerp(m.up.localToWorld(hold.clone()),take);W.position.copy(p);
    W.quaternion.setFromEuler(new THREE.Euler(0,c.yaw,0)).slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(0,c.yaw-ang,0)),take);W.updateMatrixWorld(true);grip=[.9*r,-.3*r,st]}
  // ---- hands ----
  const B=prop('tool',braceMesh);B.visible=v>.215&&v<.45;
  if(B.visible){const q=clamp((v-.22)/.046,0,4.999),i=q|0,f=q-i,[ny,nz]=NUT(i,r),go=Math.sin(f*Math.PI*3)*.42*pulse(0,.15,.85,1,f),off=.1*(1-pulse(0,.14,.86,1,f));
    const p=V(S*(.15+off),ny,nz);w.p.updateWorldMatrix(true,false);w.p.localToWorld(p);B.position.copy(p);B.quaternion.setFromEuler(new THREE.Euler(0,c.yaw+(S>0?0:Math.PI),0)).multiply(_whQ.setFromAxisAngle(_whX,go));B.updateMatrixWorld(true);
    grab('R',B.localToWorld(V(.1,.27,0)),nuts);grab('L',w.p.localToWorld(V(S*.16,r*.72,S*r*.62)),nuts)}
  else if(held&&W.visible){const at=x=>W.localToWorld(V(0,grip[1],x)),lz=S*grip[0];grab('L',at(lz),1-ease(.25,.5,grip[2]));grab('R',at(-lz),1-ease(.8,1,grip[2]))}
  else if(crank>0){grab(near1,hw,crank);v<.5?grab(far1,w.p.localToWorld(V(S*.13,r*.95,side*r*.1)),crank):grab(far1,hub,0,V(far1==='R'?-.17:.17,-.3,.4))}
  else{grab('R',hub,0);grab('L',hub,0)}}
const _whX=new THREE.Vector3(1,0,0);
function wheelView(c,j,at,from){const K=c.K,w=c.m.wheels[j],side=jackSide(c,w);at.set(w.s*(K.wx+.35),K.half>2.5?.7:.55,w.z+side*.15);from.set(w.s*(K.wx+1.75),1.75,w.z-side*2.15)}
resetCars();      // every car where it is found. Here, because how it stands depends on its wheels
