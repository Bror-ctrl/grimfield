// ---------- wildlife: flocks overhead, crows on the ground that take off, and now and then a rabbit ----------
// Only for looking at: nothing here can be hit, and it changes nothing in the game.
const birdMat=new THREE.MeshBasicMaterial({color:'#2a2e33',side:THREE.DoubleSide,fog:false});
const wingG=(()=>{const b=new Build();b.add(tri([0,0,.16,0,0,-.18,.36,.02,.02, .36,.02,.02,0,0,-.18,.34,.02,-.07, .36,.02,.02,.34,.02,-.07,.72,0,-.12]),ID,'#23262a');return b.geo()})(),bodyG=(()=>{const b=new Build();b.bev(0,0,0,.11,.11,.4,'#23262a');b.bev(0,.04,.22,.09,.09,.14,'#23262a');b.add(tri([0,0,-.18,.12,0,-.4,-.12,0,-.4]),ID,'#23262a');return b.geo()})();
// all the birds are drawn in two calls: one for the bodies, one for the wings
const allBirds=[];
function birdModel(s){const B=new THREE.Group();B.r=new THREE.Object3D();B.l=new THREE.Object3D();B.l.scale.x=-1;B.add(B.r,B.l);B.scale.setScalar(s);allBirds.push(B);return B}
const flap=(B,f)=>{B.r.rotation.z=f;B.l.rotation.z=-f};
// four flocks that wheel about wherever you are. Each circles a point, and moves on to another once you have left it behind
const flocks=Array.from({length:4},(_,n)=>({n,x:1e9,z:1e9,R:14+n*5,h:17+n*4,v:(n%2?-1:1)*(.2-n*.02),birds:Array.from({length:n?5:7},(_,i)=>birdModel(1.5+(i%3)*.12))}));
function moveFlock(F){const a=Math.random()*6.283,d=25+Math.random()*55+F.n*12;F.x=me.x+Math.cos(a)*d;F.z=me.z+Math.sin(a)*d;F.y=Math.max(0,height(F.x,F.z))}
// crows picking about on the ground
const CROWS=[[-30,2.5],[32,-2],[60,7],[-66,-8],[0,30],[2,-45],[95,-40],[-150,1],[-250,12],[0,200],[150,308],[318,300],[322,8],[-318,-60],[-306,262],[200,2],[-6,-300],[-96,-322],[412,-50],[-410,30]],
  crows=CROWS.flatMap(([x,z],g)=>Array.from({length:3},(_,i)=>{const B=birdModel(.85),c={B,x:x+(hash(g,i)-.5)*3.5,z:z+(hash(i,g)-.5)*3.5,t:0,a:0,up:false};return c}));
const bodyI=new THREE.InstancedMesh(bodyG,birdMat,64),wingI=new THREE.InstancedMesh(wingG,birdMat,128);for(const m of[bodyI,wingI]){m.frustumCulled=false;m.count=0;scene.add(m)}
function drawBirds(){let n=0;for(const B of allBirds){if(!B.visible)continue;B.updateMatrixWorld(true);bodyI.setMatrixAt(n,B.matrixWorld);wingI.setMatrixAt(n*2,B.r.matrixWorld);wingI.setMatrixAt(n*2+1,B.l.matrixWorld);n++}
  bodyI.count=n;wingI.count=n*2;bodyI.instanceMatrix.needsUpdate=wingI.instanceMatrix.needsUpdate=true}
// ---- rabbits: a handful of burrows out in the open, and only now and then is one at home. The shared clock decides, so friends see it too ----
function rabbitModel(){const g=new THREE.Group(),m=p=>{const b=new Build();p(b);const q=new THREE.Mesh(b.geo(),MAT);q.castShadow=true;return q};
  g.add(m(b=>{b.bev(0,.17,-.02,.2,.2,.32,'#9a8468');b.bev(0,.2,-.09,.22,.2,.18,'#9a8468');b.bev(0,.3,.16,.14,.14,.16,'#a8937a');b.ball(0,.22,-.2,.062,'#e8e4d8');for(const s of[-1,1]){b.box(s*.075,.32,.2,.012,.025,.025,'#15130f');b.bev(s*.075,.04,-.04,.06,.07,.2,'#8a745a');b.bev(s*.05,.05,.13,.05,.1,.07,'#8a745a')}b.box(0,.29,.245,.03,.022,.012,'#6a4a40')}));
  g.inner=new THREE.Group();for(const q of[...g.children])g.inner.add(q);g.add(g.inner);g.ears=[-1,1].map(s=>{const e=m(b=>{b.bev(0,.09,0,.045,.18,.025,'#9a8468');b.box(0,.09,.014,.022,.13,.004,'#c49a8a')});e.position.set(s*.04,.35,.12);e.rotation.z=-s*.14;g.inner.add(e);return e});g.inner.scale.setScalar(1.35);return g}
const burrows=[],rabbits=new Map(),SLOT=90;          // SLOT: seconds of game time (about four and a half game hours) that a burrow is decided for
const burrowsReady=()=>{if(burrows.length)return;const L=[...around.spots].sort((a,b)=>dirtAt(b[0],b[1])-dirtAt(a[0],a[1]));for(let i=0;i<L.length&&burrows.length<180;i+=3)if(Math.max(Math.abs(L[i][0]),Math.abs(L[i][1]))>85)burrows.push({x:L[i][0],z:L[i][1],n:burrows.length})};
const atHome=(n,slot)=>hash(n*13.7+slot*.31,slot*7.1+n)<.09;
function simRabbits(dt){burrowsReady();const slot=Math.floor(g.t/SLOT),people=[me,...mates.values()];
  for(const h of burrows){let r=rabbits.get(h.n);const d=Math.hypot(h.x-me.x,h.z-me.z);
    if(!r){if(d<75&&d>18&&atHome(h.n,slot)&&h.gone!==slot){r={m:rabbitModel(),x:h.x,z:h.z,a:hash(h.n,slot)*6,t:0,hop:0,run:0,slot};scene.add(r.m);rabbits.set(h.n,r)}else continue}
    let from=null,fd=r.run?30:11;for(const p of people){const q=Math.hypot(p.x-r.x,p.z-r.z);if(q<fd){fd=q;from=p}}
    if(from&&!r.run){r.run=1e-3;r.a=Math.atan2(r.x-from.x,r.z-from.z)}
    let v=0;if(r.run){r.run+=dt;v=7.5;r.a+=Math.sin(r.run*5+h.n)*dt*2.2;if(from)r.a=lerpAng(r.a,Math.atan2(r.x-from.x,r.z-from.z),Math.min(1,dt*3))}
    else{r.t-=dt;if(r.t<0){r.t=1.5+Math.random()*3;r.hop=.35;r.a+=(Math.random()-.5)*2;if(Math.hypot(r.x-h.x,r.z-h.z)>4)r.a=Math.atan2(h.x-r.x,h.z-r.z)}if(r.hop>0){r.hop-=dt;v=1.3}}
    if(v){const p={x:r.x+Math.sin(r.a)*v*dt,z:r.z+Math.cos(r.a)*v*dt};push(p,.16,height(p.x,p.z));if(Math.hypot(p.x-r.x,p.z-r.z)<v*dt*.5)r.a+=1.9;r.x=p.x;r.z=p.z}
    const beat=v?Math.abs(Math.sin((r.run||r.hop)*(r.run?11:9))):0;r.m.position.set(r.x,height(r.x,r.z)+beat*(r.run?.22:.08),r.z);r.m.rotation.set(v?-.25*Math.cos((r.run||r.hop)*(r.run?22:18)):0,r.a,0);
    for(const[i,e]of r.m.ears.entries())e.rotation.x=r.run?-1.1:Math.sin(g.t*3+h.n+i*2)>.93?-.35:0;
    const s=r.run>3.6?Math.max(0,1-(r.run-3.6)*2):1;r.m.scale.setScalar(s);           // into the long grass and gone
    if(!s||d>95||(!r.run&&slot!==r.slot&&d>40)){scene.remove(r.m);r.m.traverse(o=>o.geometry?.dispose());rabbits.delete(h.n);if(r.run)h.gone=r.slot}}}
const lerpAng=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
let flyT=0;
function fly(t){const dt=Math.min(.1,Math.max(0,t-flyT));flyT=t;const day=nightK<.6;
  for(const F of flocks){if(Math.hypot(F.x-me.x,F.z-me.z)>170)moveFlock(F);F.birds.forEach((B,i)=>{B.visible=day;if(!day)return;const a=t*F.v+i*.13+(i%2)*.05,R=F.R+(i%3)*1.7,s=Math.sign(F.v);
    B.position.set(F.x+Math.cos(a)*R,F.y+F.h+(i%4)*.9+Math.sin(t*.7+i)*.8,F.z+Math.sin(a)*R);B.rotation.set(0,-a+(s>0?0:Math.PI),-s*.25);flap(B,Math.sin(t*8+i*1.7)*(Math.sin(t*.6+i+F.n)>-.1?.6:.07)+.12)})}
  const people=[me,...mates.values()];
  for(const[i,c]of crows.entries()){const B=c.B,d=Math.hypot(c.x-me.x,c.z-me.z);if(d>90){B.visible=false;if(c.up&&t>c.t+20)c.up=false;continue}
    if(!c.up){const p=people.find(p=>Math.hypot(p.x-c.x,p.z-c.z)<9);if(p&&day){c.up=true;c.t=t;c.a=Math.atan2(c.x-p.x,c.z-p.z)+(hash(i,1)-.5);if(d<30&&i%3===0)sfx('crow',c.x,1,c.z)}}
    if(c.up){const u=t-c.t;B.visible=day&&u<6;if(u>45&&!people.some(p=>Math.hypot(p.x-c.x,p.z-c.z)<35))c.up=false;if(!B.visible)continue;B.position.set(c.x+Math.sin(c.a)*u*6,height(c.x,c.z)+.15+u*3.4-u*u*.12,c.z+Math.cos(c.a)*u*6);B.rotation.set(-.3,c.a,0);flap(B,Math.sin(u*17+i)*.8);continue}
    B.visible=day;const peck=Math.sin(t*2.3+i*4),hopping=Math.sin(t*.9+i*2.7)>.8;B.position.set(c.x+Math.sin(t*.13+i)*.5,height(c.x,c.z)+(onRoad(c.x,c.z)||roadD(c.x,c.z)<6?.17:.09)+(hopping?Math.abs(Math.sin(t*9))*.08:0),c.z+Math.cos(t*.11+i*2)*.5);B.rotation.set(peck>.7?.5:0,i*2.1+Math.sin(t*.3+i)*.8,0);flap(B,-1.25)}
  drawBirds();simRabbits(dt)}
