// ---------- arms and weapons give way to walls ----------
// Runs after posing and only changes the drawing: where a hand or muzzle would stick through a wall or door,
// the gun tips up and the arms fold in.
const _tp=new THREE.Vector3(),
  TUCK={R:quat2(.3,-.12),L:quat2(.3,.12),Re:quat2(-2.35,0),Le:quat2(-2.35,0)};
function quat2(x,z){return new THREE.Quaternion().setFromEuler(new THREE.Euler(x,0,z))}
const wallNear=(x,z,y)=>{for(let i=gi(x-1.4);i<=gi(x+1.4);i++)for(let j=gi(z-1.4);j<=gi(z+1.4);j++)for(const o of grid[j*GN+i]){
  if(o.off||o.y1<y+.7||o.y0>y+2)continue;const d=o.r?Math.hypot(x-o.x,z-o.z)-o.r:Math.hypot(x-clamp(x,o.x0,o.x1),z-clamp(z,o.z0,o.z1));if(d<1.3)return true}return false};
function poke(m,w,s){            // 0 = nothing sticks into anything, 1 = fold all the way
  const x=m.g.position.x+(s.ln?leanX(s)*.8:0),z=m.g.position.z+(s.ln?leanZ(s)*.8:0);let k=0;m.g.updateMatrixWorld(true);      // leaning: seen from the chest, which is out past the corner
  const at=(o,lx,ly,lz)=>{o.localToWorld(_tp.set(lx,ly,lz));const dx=_tp.x-x,dz=_tp.z-z,l=Math.hypot(dx,dz);if(l<.26)return;
    const d=ray(x,_tp.y,z,dx/l,0,dz/l,l+.08,false);if(d<l+.08)k=Math.max(k,clamp((l+.08-d)/Math.max(.12,l-.22),0,1))};
  if(s.cu&&s.pitch>-.22)return 0;      // shooting over cover: the arms rest on it and the gun is lifted clear of it
  at(m.Rh,0,-.08,0);at(m.Lh,0,-.08,0);at(m.Re,0,0,0);at(m.Le,0,0,0);
  if(w&&w.geometry){const g=w.geometry;if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox,c=(b.max.z+b.min.z)/2;at(w,0,0,b.max.z);at(w,0,b.max.y,c);at(w,0,b.min.y,c)}
  return k}
function fold(m,w,i,k){
  if(w&&!WEP[i].melee&&w.parent===m.up){w.rotation.x-=1.35*k;w.position.z-=.1*k;w.updateMatrix();
    const G=GRIP[i],ql=i===1?HOLD.LP:HOLD.L;if(G){hand(m,'R',onGun(w,G[0],HOLD.R),w,HOLD.R);hand(m,'L',onGun(w,G[1],ql),w,ql)}}
  else for(const b in TUCK)m[b].quaternion.slerp(TUCK[b],k)}
function wallTuck(m,s,dt){
  if(!m||!m.g.visible||s.bed||s.car!==false&&s.car>=0||s.up||m.overCar){return}   // overCar: hands meant to be inside a car (caranim.js). The dead have car: false, and false>=0 is true
  const x=m.g.position.x,z=m.g.position.z;
  if(Math.hypot(x-cam.position.x,z-cam.position.z)>35||!wallNear(x,z,m.g.position.y)){m.tk=0;return}
  const i=m.wm?m.wm.findIndex(w=>w?.visible):-1,w=i<0?null:m.wm[i];
  let k=Math.max(poke(m,w,s),(m.tk||0)-dt*4);if(k<.01){m.tk=0;return}
  fold(m,w,i,k);if(k<1&&poke(m,w,s)>.15){fold(m,w,i,(1-k)*.7);k+=(1-k)*.7}
  if(!w)for(let q=0;q<2&&k<.99;q++){const r=poke(m,w,s);if(r<.03)break;fold(m,w,i,.6);k+=(1-k)*.6}      // bare hands must not show on the other side of a door
  m.tk=k}
