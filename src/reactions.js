// ---------- the world reacts: window glass, lamps that can be shot out, grass that bends, marks, splashes and prints ----------
// What is broken is a set of short keys. The host keeps it, says when something breaks, and it is saved with the world.
// Marks, prints and bent grass are each PC's own and are never sent.
const broken=new Set(),BROKEN_MAX=1600;
const okKey=k=>typeof k==='string'&&/^(w-?\d{1,5}_-?\d{1,5}|u-?\d{1,5}_-?\d{1,5}\.\d{1,3}|l-?\d{1,5}_-?\d{1,5}|t-?\d{1,5}_-?\d{1,5}\.-?\d{1,3}|c\d{1,3}\.\d{1,2}|g-?\d{1,5}_-?\d{1,5}\.\d|f\d{1,3}\.[01]|r\d{1,3}|v-?\d{1,5}_-?\d{1,5}\.[0-5]|h)$/.test(k);
function okBroken(a){return Array.isArray(a)?[...a.filter(okKey).slice(0,BROKEN_MAX),...a.filter(okDown).slice(0,DOWN_MAX)]:[]}      // what cars knocked down (smash.js) is in the same list
let reactVer=1,drawnVer=0,lampBack=0;
function reactLoad(a){broken.clear();const L=okBroken(a);for(const k of L)if(okKey(k))broken.add(k);downLoad(L.filter(k=>!okKey(k)));lampBack=0;reactVer++}

// ---- glass in every window ----
const atKey=(c,x,z)=>c+Math.round(x*2)+'_'+Math.round(z*2);
// old: it was broken before anybody came. up: a window upstairs, [dx,dz] to the inside and how high the floor is
const glassList=panes.map(([x,z,hor,w,y0,y1,old,up])=>({x,z,hor,w:w-.06,y0,y1,old:!!old,up,k:y0>3?atKey('u',x,z)+'.'+Math.round(y0):atKey('w',x,z)})),paneBy=new Map(glassList.map(p=>[p.k,p]));
const streetLamps=lamps.map(([x,z])=>({x,z,y:height(x,z)+5.06,k:atKey('l',x,z)}));
const paneAt=o=>paneBy.get(atKey('w',o.x,o.z)),paneGone=p=>p.old||broken.has(p.k),paneIn=o=>o.k==='w'&&!!paneAt(o)&&!paneGone(paneAt(o)),lampOut=()=>broken.has('h');
const flatTris=(a,flat)=>{const g=new THREE.BufferGeometry(),p=[];for(const[x,y]of a)flat?p.push(x,0,y):p.push(x,y,0);g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();return g};
const glassTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d');q.fillStyle='rgba(255,255,255,.55)';q.fillRect(0,0,64,64);q.strokeStyle='#fff';for(const[a,w]of[[14,7],[28,2],[62,4]]){q.lineWidth=w;q.beginPath();q.moveTo(a,0);q.lineTo(a-30,64);q.stroke()}return new THREE.CanvasTexture(c)})();
const inst=(geo,mat,n)=>{const m=new THREE.InstancedMesh(geo,mat,Math.max(1,n)),o=new THREE.Object3D();m.frustumCulled=false;o.scale.setScalar(0);o.updateMatrix();for(let i=0;i<m.count;i++)m.setMatrixAt(i,o.matrix);scene.add(m);return m};
const rO=new THREE.Object3D();rO.rotation.order='YXZ';
function setI(m,i,x,y,z,sx,sy,sz,ry=0,rx=0){rO.position.set(x,y,z);rO.rotation.set(rx,ry,0);rO.scale.set(sx,sy,sz);rO.updateMatrix();m.setMatrixAt(i,rO.matrix);m.instanceMatrix.needsUpdate=true}
const paneM=new THREE.MeshLambertMaterial({color:lin('#9fc0c6'),map:glassTex,transparent:true,opacity:.36,depthWrite:false,side:THREE.DoubleSide});
const jagM=new THREE.MeshLambertMaterial({color:lin('#cfe4e6'),transparent:true,opacity:.6,depthWrite:false,side:THREE.DoubleSide});
// what is left in the frame, and what lies under the window, in a square one unit across
const jag=[],spill=[];
for(let s=0;s<4;s++){let t=-.5;for(let i=0;t<.46;i++){const len=.07+hash(s,i)*.2,e=Math.min(.5,t+len),tip=t+(e-t)*hash(i,s+7),deep=.05+hash(i+3,s)*.22,P=(u,v)=>s===0?[u,-.5+v]:s===1?[u,.5-v]:s===2?[-.5+v,u]:[.5-v,u];if(hash(s+11,i)<.75)jag.push(P(t,0),P(e,0),P(tip,deep));t=e}}
for(let i=0;i<22;i++){const x=(hash(i,21)-.5)*1.15,z=(hash(i,22)-.5)*.75,r=.025+hash(i,23)*.06,a=hash(i,24)*6.3;for(let k=0;k<3;k++)spill.push([x+Math.sin(a+k*2.1)*r*(k?1:1.7),z+Math.cos(a+k*2.1)*r*(k?1:1.7)])}
// only the windows near by are drawn: NEARGLASS of them at the most, the broken ones once more with what is left in the frame
const NEARGLASS=700,paneI=inst(new THREE.PlaneGeometry(1,1),paneM,NEARGLASS),jagI=inst(flatTris(jag),jagM,NEARGLASS),spillI=inst(flatTris(spill,true),jagM,NEARGLASS*2),glassAt={x:1e9,z:0};let glassNear=[];
paneI.renderOrder=2;jagI.renderOrder=2;
function drawPanes(){glassAt.x=cam.position.x;glassAt.z=cam.position.z;glassNear=glassList.filter(p=>Math.abs(p.x-glassAt.x)<130&&Math.abs(p.z-glassAt.z)<130);
  if(glassNear.length>NEARGLASS){const d=p=>(p.x-glassAt.x)**2+(p.z-glassAt.z)**2;glassNear.sort((a,b)=>d(a)-d(b)).length=NEARGLASS}
  let a=0,b=0,c=0;for(const p of glassNear){const ry=p.hor?0:Math.PI/2,y=(p.y0+p.y1)/2,h=p.y1-p.y0;if(!paneGone(p)){setI(paneI,a++,p.x,y,p.z,p.w,h,1,ry);continue}
    setI(jagI,b++,p.x,y,p.z,p.w,h,1,ry);if(p.up)setI(spillI,c++,p.x+p.up[0]*.5,p.up[2]+.018,p.z+p.up[1]*.5,p.w,1,1,ry);
    else for(const s of[-.5,.5]){const x=p.x+(p.hor?0:s),z=p.z+(p.hor?s:0);setI(spillI,c++,x,floorAt(x,z)+.018,z,p.w,1,1,ry)}}
  paneI.count=a;jagI.count=b;spillI.count=c}
// whoever jumps in through a shop window takes the glass along
function throughGlass(){if(me.car>=0||me.st)return;for(const p of glassNear)if(!p.up&&!paneGone(p)&&Math.abs(p.x-me.x)<2&&Math.abs(p.z-me.z)<2&&Math.abs(p.hor?p.z-me.z:p.x-me.x)<.3&&Math.abs(p.hor?p.x-me.x:p.z-me.z)<p.w/2&&me.y+.45>p.y0&&me.y<p.y1)smash(p.k)}

// ---- lights under ceilings, traffic lights, floodlights ----
const tubeKey=(x,y,z)=>atKey('t',x,z)+'.'+Math.round(y*5),tubes=fixtures.map(f=>({...f,k:tubeKey(f.x,f.y,f.z)})),tubeBy=new Map(tubes.map(t=>[t.k,t]));
const TUBES=420,tubeM=new THREE.MeshLambertMaterial(),tubeI=[new THREE.BoxGeometry(1,1,1),new THREE.CylinderGeometry(.5,.5,1,12).rotateX(Math.PI/2)].map(g=>{const m=inst(g,tubeM,TUBES);m.setColorAt(0,new THREE.Color());return m}),tubeC=new Map(),tubeCol=c=>{let q=tubeC.get(c);if(!q)tubeC.set(c,q=lin(c));return q};
function drawTubes(){const n=[0,0],X=cam.position.x,Z=cam.position.z;for(const t of tubes){if(t.m){t.m.visible=!broken.has(t.k);continue}const r=t.ry===undefined&&t.rx===undefined?62:125;if(Math.abs(t.x-X)>r||Math.abs(t.z-Z)>r||broken.has(t.k))continue;const o=t.o?1:0,i=n[o];if(i>=TUBES)continue;n[o]++;setI(tubeI[o],i,t.x,t.y,t.z,t.w,t.h,t.d,t.ry||0,t.rx||0);tubeI[o].setColorAt(i,tubeCol(t.c));tubeI[o].instanceColor.needsUpdate=true}tubeI.forEach((m,o)=>m.count=n[o])}
function breakTubes(o,d,max,by){const rd=[1/(d.x||1e-9),1/(d.y||1e-9),1/(d.z||1e-9)];
  for(const t of tubes){if(Math.abs(t.x-o.x)>max+2||Math.abs(t.z-o.z)>max+2||broken.has(t.k))continue;const e=t.ry===undefined&&t.rx===undefined?.05:.07,w=(t.ry?Math.max(t.w,t.d):t.w)/2+e,h=t.h/2+e,p=(t.ry?Math.max(t.w,t.d):t.d)/2+e;
    let a=-1e9,b=1e9;for(const[c,s,k]of[[t.x-o.x,w,0],[t.y-o.y,h,1],[t.z-o.z,p,2]]){const u=(c-s)*rd[k],v=(c+s)*rd[k];a=Math.max(a,Math.min(u,v));b=Math.min(b,Math.max(u,v))}
    if(a<=b&&b>0&&a<max+.3)smash(t.k,by)}}

// ---- car windows and headlights ----
const wreckGlass=[];   // filled by wrecks.js: every pane still whole in a wreck
function carGlassOf(c){if(!c.gm){c.gm=[];c.m.g.traverse(o=>{if(o.isMesh&&o.material===carGlass())c.gm.push(o)})}return c.gm}
function drawCars(){cars.forEach((c,i)=>{glassLook(c);const L=c.m.lamps.children;for(const s of[0,1])L[0].children[s*2].visible=L[1+s].visible=!broken.has('f'+i+'.'+s)})}

function drawBroken(){if(drawnVer===reactVer){if(Math.hypot(cam.position.x-glassAt.x,cam.position.z-glassAt.z)>8){drawPanes();drawTubes()}return}drawnVer=reactVer;drawPanes();drawTubes();drawCars();for(const w of wreckGlass)w.m.visible=!broken.has(w.k)}

// ---- something breaks ----
SFX.glass=[{ref:7,max:95,echo:.3,len:.9},(q,t)=>{nz(q,t,.6,.09,5200,{type:'highpass'});for(let i=0;i<14;i++){const a=t+.02+Math.random()*.38;os(q,a,.05+Math.random()*.07,.05+Math.random()*.08,rand(2600,6800),{type:'triangle'})}nz(q,t+.06,.25,.3,3400,{to:1800,q:1.4})}];
SFX.tink=[{ref:4,max:60,echo:.2,len:.4},(q,t)=>{os(q,t,.16,.16,rand(1500,2600),{type:'triangle'});os(q,t,.08,.1,rand(3400,4600));nz(q,t,.2,.03,3000,{q:2})}];
SFX.splash=[{ref:4,max:45,len:.5},(q,t,v=1)=>{nz(q,t,.3*v,.22,1500,{to:500,q:.8,a:.015});nz(q,t+.05,.15*v,.2,3600,{to:2200,a:.02})}];
const cGlassBit=lin('#d5ecee'),cSparkBit=C('#ffcf6a'),cDirtBit=lin('#6f5337'),cWallBit=lin('#b9b2a0'),cWater=lin('#b4cbd4');
const spray=(x,y,z,n,c,v,up,s,l)=>{for(let i=0;i<n;i++)bit(x,y,z,rand(-v,v),rand(0,up),rand(-v,v),rand(s*.5,s),rand(l*.6,l),c)};
function spotOf(k){const p=paneBy.get(k);if(p)return{x:p.x,y:(p.y0+p.y1)/2,z:p.z,r:30};
  if(k[0]==='t'){const t=tubeBy.get(k);return t&&{x:t.x,y:t.y,z:t.z,r:20}}
  if(k[0]==='l'){const L=streetLamps.find(q=>q.k===k);return L&&{x:L.x,y:L.y,z:L.z,r:24}}
  if(k==='h')return hm.h&&{x:hm.h.x,y:2.45,z:hm.h.z,r:18};
  if(k[0]==='r'){const s=RSETS[+k.slice(1)];return s&&{x:s.x,y:s.y,z:s.z,r:16}}
  if(k[0]==='g'){const w=wreckGlass.find(q=>q.k===k);return w&&{x:w.x,y:height(w.x,w.z)+1.2,z:w.z,r:26}}
  if(k[0]==='v')return null;      // a wheel somebody took off a wreck (wheels.js) does not break
  const c=cars[+k.slice(1).split('.')[0]];return c&&{x:c.x,y:height(c.x,c.z)+1.2,z:c.z,r:26}}
function showBreak(k){const s=spotOf(k);if(!s||Math.hypot(s.x-me.x,s.z-me.z)>90)return;const lamp=k[0]==='l'||k[0]==='t'||k[0]==='r'||k==='h';
  sfx('glass',s.x,s.y,s.z);spray(s.x,s.y,s.z,lamp?8:16,cGlassBit,1.8,1.6,.07,.9);if(lamp)spray(s.x,s.y,s.z,14,cSparkBit,2.6,2.4,.035,.6)}
// mine: this PC broke it. The host makes the noise that the dead hear, and tells the others
function smash(k,by){if(broken.has(k)||!okKey(k)||broken.size>=BROKEN_MAX||!spotOf(k))return;broken.add(k);reactVer++;showBreak(k);
  if(net.host){const s=spotOf(k);noise(s.x,s.z,s.r,by??net.id);net.event({k:'brk',b:k});if(k==='h')lampBack=0}else net.event({k:'brk',b:k})}
{const ev=net.on.event,join=net.on.join;
  net.on.event=(from,e)=>{if(e?.k==='brk'){if(mode!=='menu'&&okKey(e.b))net.host?smash(e.b,from):!broken.has(e.b)&&(broken.add(e.b),reactVer++,showBreak(e.b));return}
    if(e?.k==='brkq'){if(net.host)net.event({k:'brkl',l:allBroken()},from);return}if(e?.k==='brkl'){if(!net.host)reactLoad(e.l);return}ev(from,e)};
  net.on.join=(id,slot,n)=>{join(id,slot,n);net.event({k:'brkl',l:allBroken()},id)}}

// ---- a shot or a swing ----
// break the glass and lamps along a line from o in direction d, as far as max
function breakAlong(o,d,max,by){
  breakWrecks(o,d,max,by);breakTubes(o,d,max,by);breakRadios(o,d,max,by);
  for(const p of glassList){if(paneGone(p))continue;const a=p.hor?d.z:d.x;if(Math.abs(a)<1e-4)continue;const t=((p.hor?p.z-o.z:p.x-o.x))/a;if(t<=0||t>max)continue;const y=o.y+d.y*t,u=p.hor?o.x+d.x*t-p.x:o.z+d.z*t-p.z;if(Math.abs(u)<p.w/2&&y>p.y0&&y<p.y1)smash(p.k,by)}
  const ball=(x,y,z,r,extra)=>{const t=(x-o.x)*d.x+(y-o.y)*d.y+(z-o.z)*d.z;return t>0&&t<max+extra&&Math.hypot(o.x+d.x*t-x,o.y+d.y*t-y,o.z+d.z*t-z)<r};
  for(const L of streetLamps)if(!broken.has(L.k)&&ball(L.x,L.y,L.z,.3,.6))smash(L.k,by);
  if(hm.h&&!lampOut()&&ball(hm.h.x,2.45,hm.h.z,.24,.3))smash('h',by);
  cars.forEach((c,i)=>{const near=(c.x-o.x)*d.x+(c.z-o.z)*d.z;if(near<-4||near>max+5||Math.hypot(c.x-o.x-d.x*near,c.z-o.z-d.z*near)>c.K.half+1)return;c.m.g.updateMatrixWorld(true);
    for(const s of[0,1]){const v=new THREE.Vector3((s?1:-1)*c.K.lx,c.K.ly,c.K.front+.03).applyMatrix4(c.m.body.matrixWorld);if(!broken.has('f'+i+'.'+s)&&ball(v.x,v.y,v.z,.2,.7))smash('f'+i+'.'+s,by)}
    const G=carGlassOf(c);rRay.set(o,d);rRay.far=max+2.2;const h=rRay.intersectObjects(G.filter(m=>m.visible),false)[0];if(h)smash('c'+i+'.'+G.indexOf(h.object),by)})}
const rRay=new THREE.Raycaster();
// wrecks: their place is the boot, a couple of metres from the middle of the car
function breakWrecks(o,d,max,by){const near=wreckGlass.filter(w=>{const t=(w.x-o.x)*d.x+(w.z-o.z)*d.z;return!broken.has(w.k)&&t>-6&&t<max+7&&Math.hypot(w.x-o.x-d.x*t,w.z-o.z-d.z*t)<6});if(!near.length)return;
  for(const w of near)w.m.updateWorldMatrix(true,false);rRay.set(o,d);rRay.far=max+2.2;const h=rRay.intersectObjects(near.map(w=>w.m),false)[0];if(h)smash(near.find(w=>w.m===h.object).k,by)}
function swingBreak(){breakAlong(new THREE.Vector3(me.x,me.y+1.45,me.z),fwd(),1.9)}

// ---- where a bullet ends up: water, metal, earth, wood or wall ----
const MARKS=90,markI=inst(new THREE.CircleGeometry(1,7),new THREE.MeshBasicMaterial({color:lin('#14110e'),transparent:true,opacity:.8,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),MARKS);
let markN=0;
function mark(x,y,z,ry,rx,r){setI(markI,markN++%MARKS,x,y,z,r,r,r,ry,rx)}
function hitWhat(x,y,z,d){const X=x+d.x*.04,Y=y+d.y*.04,Z=z+d.z*.04;
  for(let i=gi(X-.3);i<=gi(X+.3);i++)for(let j=gi(Z-.3);j<=gi(Z+.3);j++)for(const o of grid[j*GN+i]){if(o.off||Y<o.y0||Y>o.y1)continue;
    if(o.r){if(Math.hypot(X-o.x,Z-o.z)<o.r+.03)return{tree:true}}else if(X>o.x0&&X<o.x1&&Z>o.z0&&Z<o.z1){
      // the face it came in through: the one it has gone the shortest way past
      const a=d.x>0?(x-o.x0)/d.x:d.x<0?(x-o.x1)/d.x:1e9,b=d.z>0?(z-o.z0)/d.z:d.z<0?(z-o.z1)/d.z:1e9,c=d.y>0?(y-o.y0)/d.y:d.y<0?(y-o.y1)/d.y:1e9,m=[a,b,c].map(v=>v<-.06||v>.5?1e9:Math.abs(v)),k=m.indexOf(Math.min(...m));
      if(m[k]>=1e9)return{};return k===0?{ry:d.x>0?-Math.PI/2:Math.PI/2,rx:0}:k===1?{ry:d.z>0?Math.PI:0,rx:0}:{ry:0,rx:d.y>0?Math.PI/2:-Math.PI/2}}}
  return null}
function impact(src,d,m){
  if(d.y<-.01){const t=(LAKE.y-src.y)/d.y;if(t>0&&t<=m+.1){const x=src.x+d.x*t,z=src.z+d.z*t;if(x<-210&&z<10&&lakeD(x,z)<.9){if(ICE.e>-lakeD(x,z)){spray(x,LAKE.y+.06,z,7,cIceBit,1,2.4,.045,.55);mark(x,LAKE.y+ICE.y+.012,z,0,-Math.PI/2,.05);sfx('icechip',x,LAKE.y,z,{v:.5});return}spray(x,LAKE.y+.03,z,12,cWater,.9,3.4,.07,.7);sfx('splash',x,LAKE.y,z);return}}}
  if(m>=139)return;const x=src.x+d.x*m,y=src.y+d.y*m,z=src.z+d.z*m;
  const shotCar=cars.find(c=>Math.hypot(x-c.x,z-c.z)<c.K.half+.35&&y<height(c.x,c.z)+2.6&&y>height(x,z)+.15);if(shotCar){carHole(shotCar,src,d,m);spray(x,y,z,7,cSparkBit,2.2,2,.03,.35);sfx('tink',x,y,z);return}
  const W=hitWhat(x,y,z,d);
  if(W?.tree){spray(x,y,z,6,cWood,1.2,1.8,.055,.6);return}
  if(W){spray(x-d.x*.06,y,z-d.z*.06,5,cWallBit,.9,1.4,.05,.5);if(W.ry!==undefined)mark(x-d.x*.004,y-d.y*.004,z-d.z*.004,W.ry,W.rx,.035);return}
  if(y-height(x,z)<.5){const fy=floorAt(x,z);spray(x,fy+.05,z,7,cDirtBit,.8,2.4,.055,.55);mark(x,fy+.012,z,0,-Math.PI/2,.06);return}
  spray(x,y,z,4,cWallBit,.9,1.4,.05,.45)}

// ---- footprints and wading ----
const PRINTS=150,printI=inst(new THREE.CircleGeometry(1,8).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:lin('#241a10'),transparent:true,opacity:.38,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),PRINTS);
let printN=0;const walked=new Map();
function step1(id,x,y,z,wet){let w=walked.get(id);if(!w){walked.set(id,w={x,z,s:1});return}const dx=x-w.x,dz=z-w.z,d=Math.hypot(dx,dz);if(d<.72)return;w.x=x;w.z=z;w.s=-w.s;if(d>3)return;
  if(x<-210&&z<10&&lakeD(x,z)<.8&&y<LAKE.y){spray(x,LAKE.y+.02,z,6,cWater,.8,1.7,.055,.5);sfx('splash',x,LAKE.y,z,{v:.4});return}
  const g=height(x,z);if(SNOW.value>.3){snowStep(x,y,z,dx/d,dz/d,w.s,g);return}if(y>g+.15||floorAt(x,z)-g>.02||!(dirtAt(x,z)>.6||(wet&&dirtAt(x,z)>.25)))return;
  const u=dx/d,v=dz/d;setI(printI,printN++%PRINTS,x+v*w.s*.11,g+.014,z-u*w.s*.11,.065,1,.14,Math.atan2(u,v))}

// ---- grass gives way ----
function bendGrass(){const P=grassPush;let n=0;const put=(x,z,r,k=1)=>{if(n<P.length&&Math.hypot(x-cam.position.x,z-cam.position.z)<26)P[n++].set(x,z,r,k)};
  if(mode!=='menu'){for(const p of[me,...mates.values()]){if(p!==me||me.car<0&&me.y<height(me.x,me.z)+.5){put(p.x,p.z,p.cr||p.st?1.3:1);if(p.pr){const s=Math.sin(p.face),c=Math.cos(p.face);put(p.x+s*.6,p.z+c*.6,1);put(p.x-s*.8,p.z-c*.8,1)}}}
    for(const c of cars){const s=Math.sin(c.yaw),k=Math.cos(c.yaw),l=c.K.half-.8;for(const a of[-l,0,l])put(c.x+s*a,c.z+k*a,1.5)}
    const near=[...zeds.values()].map(z=>[Math.hypot(z.x-me.x,z.z-me.z),z]).filter(a=>a[0]<24).sort((a,b)=>a[0]-b[0]);for(const[,z]of near)put(z.x,z.z,z.st===3?1.3:.95);
    for(const c of corpses.values())put(c.rag.p[0].x,c.rag.p[0].z,1)}
  for(;n<P.length;n++)P[n].z=0}

function reactTick(dt){drawBroken();bendGrass();if(mode==='menu')return;throughGlass();
  const wet=rainV>.25;if(me.car<0&&!me.st)step1('me',me.x,me.y,me.z,wet);for(const m of mates.values())if(!m.st)step1(m.id,m.x,m.y,m.z,wet);for(const z of zeds.values())if(z.st!==3&&Math.abs(z.x-me.x)<22&&Math.abs(z.z-me.z)<22)step1(z.id,z.x,z.y,z.z,wet);if(walked.size>200)walked.clear();
  // the lamp at home gets a new bulb at seven in the morning
  if(net.host&&lampOut()){lampBack||=g.t+(((7-hourOf(g.t)+24)%24)||24)*20;if(g.t>=lampBack){broken.delete('h');lampBack=0;reactVer++;net.event({k:'brkl',l:allBroken()});tell('A new bulb is in the lamp at home')}}}
