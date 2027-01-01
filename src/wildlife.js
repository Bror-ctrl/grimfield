// ---------- birds: flocks overhead, and crows on the ground that take off ----------
// Only for looking at: nothing here can be hit, and it changes nothing in the game. Deer and rabbits are in hunt.js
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
function fly(t){const day=nightK<.6;
  for(const F of flocks){if(Math.hypot(F.x-me.x,F.z-me.z)>170)moveFlock(F);F.birds.forEach((B,i)=>{B.visible=day;if(!day)return;const a=t*F.v+i*.13+(i%2)*.05,R=F.R+(i%3)*1.7,s=Math.sign(F.v);
    B.position.set(F.x+Math.cos(a)*R,F.y+F.h+(i%4)*.9+Math.sin(t*.7+i)*.8,F.z+Math.sin(a)*R);B.rotation.set(0,-a+(s>0?0:Math.PI),-s*.25);flap(B,Math.sin(t*8+i*1.7)*(Math.sin(t*.6+i+F.n)>-.1?.6:.07)+.12)})}
  const people=[me,...mates.values()];
  for(const[i,c]of crows.entries()){const B=c.B,d=Math.hypot(c.x-me.x,c.z-me.z);if(d>90){B.visible=false;if(c.up&&t>c.t+20)c.up=false;continue}
    if(!c.up){const p=people.find(p=>Math.hypot(p.x-c.x,p.z-c.z)<9);if(p&&day){c.up=true;c.t=t;c.a=Math.atan2(c.x-p.x,c.z-p.z)+(hash(i,1)-.5);if(d<30&&i%3===0)sfx('crow',c.x,1,c.z)}}
    if(c.up){const u=t-c.t;B.visible=day&&u<6;if(u>45&&!people.some(p=>Math.hypot(p.x-c.x,p.z-c.z)<35))c.up=false;if(!B.visible)continue;B.position.set(c.x+Math.sin(c.a)*u*6,height(c.x,c.z)+.15+u*3.4-u*u*.12,c.z+Math.cos(c.a)*u*6);B.rotation.set(-.3,c.a,0);flap(B,Math.sin(u*17+i)*.8);continue}
    B.visible=day;const peck=Math.sin(t*2.3+i*4),hopping=Math.sin(t*.9+i*2.7)>.8;B.position.set(c.x+Math.sin(t*.13+i)*.5,height(c.x,c.z)+(onRoad(c.x,c.z)||roadD(c.x,c.z)<6?.17:.09)+(hopping?Math.abs(Math.sin(t*9))*.08:0),c.z+Math.cos(t*.11+i*2)*.5);B.rotation.set(peck>.7?.5:0,i*2.1+Math.sin(t*.3+i)*.8,0);flap(B,-1.25)}
  drawBirds()}
