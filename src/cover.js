// ---------- leaning round corners, taking cover, and where the barrel really points ----------
// me.ln runs from -1 (left) to 1 (right): how far I lean. Hold Q or E, or let cover choose the side while I aim.
// me.cv is the cover I am in: {nx,nz: straight out from it, top: how high it is, s: which way along it I face}. Q takes it and lets go.
// Both are sent to friends (`ln`, `cv`), and the host uses them for what bandits can see and hit.
const LEAN=.42,COVR=.345,LOWC=1.56,LEANS={q:0,t:0,k:''};
const shotH=s=>lerp(1.47,1.05,s===me?clamp((1.62-(me.eyeC??1.62))/.4,0,1):s.cr?1:0)-(s===me?clamp((1.22-(me.eyeC??1.62))/.6,0,1):s.pr?1:0)*.74;
const lookYaw=s=>s===me?me.yaw:s.tf??s.face??0;
// how far my head and gun are moved to the side, in the world
const leanX=s=>-Math.cos(lookYaw(s))*(s.ln||0)*LEAN,leanZ=s=>Math.sin(lookYaw(s))*(s.ln||0)*LEAN;
const canLean=()=>!me.st&&!me.vl&&!me.pr&&me.car<0&&!me.lad&&!me.fi&&!me.bed&&!me.bino&&!rdBusy()&&me.rd!=='jon'&&!doing()&&!ui;

// ---- keys. Q and E lean for as long as they are held, aiming or not. F uses things (Bror: the same keys as DayZ).
// A quick tap of Q still closes what is open, or takes and leaves cover. A tap of E says once where its old job went
// not aiming, the lean waits a moment, so that a tap does not make me nod
const leanNow=()=>LEANS.q&&(me.aim||LEANS.on||performance.now()-LEANS.t>120)?(LEANS.on=1,LEANS.q):0;
const LEANKEY={KeyQ:-1,KeyE:1};let leanPass=false;
function leanKey(e){const d=LEANKEY[e.code];if(!d||leanPass||!canLean())return false;LEANS.q=d;LEANS.k=e.code;LEANS.t=performance.now();LEANS.on=0;LEANS.tap=me.aim?200:250;return true}
addEventListener('keyup',e=>{if(!LEANS.q||e.code!==LEANS.k)return;const tap=performance.now()-LEANS.t<LEANS.tap,c=LEANS.k;LEANS.q=0;LEANS.k='';
  if(!tap||!playing||ui||me.st)return;if(c==='KeyE'){if(!save('ftip')&&ACTK.some(k=>k!=='op'&&near[k])){save('ftip','1');log('F uses things now. Q and E lean')}return}
  {leanPass=true;try{dispatchEvent(new KeyboardEvent('keydown',{code:c}))}finally{leanPass=false}setTimeout(()=>keys.delete(c),120)}});
addEventListener('blur',()=>{LEANS.q=0;LEANS.k=''});

// ---- what can be cover: anything solid from the knees to at least the belly
// how far (x,z) is from a side of o. past: how far beyond the end of that side. With n only the side that faces that way counts
function coverSide(o,x,z,n){
  let cx,cz,hw,hl,S=0,C=1;
  if(o.car!==undefined){const c=cars[o.car];cx=c.x;cz=c.z;hw=c.K.W/2;hl=c.K.half;S=Math.sin(c.yaw);C=Math.cos(c.yaw)}
  else if(o.r){const dx=x-o.x,dz=z-o.z,l=Math.hypot(dx,dz)||1;if(n&&(dx*n.nx+dz*n.nz)/l<.75)return null;return{d:l-o.r,nx:dx/l,nz:dz/l,past:-1,o}}
  else{cx=(o.x0+o.x1)/2;cz=(o.z0+o.z1)/2;hw=(o.x1-o.x0)/2;hl=(o.z1-o.z0)/2}
  const dx=x-cx,dz=z-cz,lx=dx*C-dz*S,lz=dx*S+dz*C,ax=Math.abs(lx)-hw,az=Math.abs(lz)-hl,fx={d:ax,past:az,nx:C*Math.sign(lx),nz:-S*Math.sign(lx),o},fz={d:az,past:ax,nx:S*Math.sign(lz),nz:C*Math.sign(lz),o};
  if(n){for(const f of[fx,fz])if(f.nx*n.nx+f.nz*n.nz>.8)return f;return null}
  return ax>az?fx:fz}
const coverOk=(o,y)=>!o.off&&!o.thin&&o.y0<y+.5&&o.y1>y+.8&&!(o.r&&o.r<.14);
function hugAt(x,z,y,n,far,past,face){let b=null,bs=1e9;
  for(let i=gi(x-1.2);i<=gi(x+1.2);i++)for(let j=gi(z-1.2);j<=gi(z+1.2);j++)for(const o of grid[j*GN+i]){if(!coverOk(o,y))continue;
    const q=coverSide(o,x,z,n);if(!q||q.d>far||q.d<-.2||q.past>past)continue;const s=q.d+(face===undefined?0:.3*(q.nx*Math.sin(face)+q.nz*Math.cos(face)));if(s<bs){bs=s;b=q}}
  return b}
const coverHold=(x,z)=>hugAt(x,z,me.y,me.cv,.7,0);
function takeCover(){
  if(me.cv){leaveCover();return true}
  if(me.st||me.vl||me.pr||me.car>=0||me.lad||me.bed||me.fi||me.y>standAt(me.x,me.z,me.y)+.1)return false;
  const q=hugAt(me.x,me.z,me.y,null,.95,.1,me.yaw);if(!q)return false;
  const tx=q.nz,tz=-q.nx;let s=Math.sin(me.yaw)*tx+Math.cos(me.yaw)*tz>=0?1:-1;
  me.cv={nx:q.nx,nz:q.nz,top:q.o.y1-me.y,car:q.o.car,s,out:0,ln:0,up:0,go:0,t:0,was:0};for(const k of[s,-s]){let e=0;while(e<2.4&&coverHold(me.x+tx*k*e,me.z+tz*k*e))e+=.3;if(e<2.4){me.cv.s=k;break}}      // facing the nearest end of it
  if(me.cv.top<LOWC)me.cr=1;sfx('wear');if(!save('cvtip')){save('cvtip','1');log('In cover. Aim to lean out and shoot. Q lets go')}return true}
function leaveCover(){const c=me.cv;if(!c)return;if(c.was&&me.aim)me.cr=0;me.cv=null}

// ---- which way out: over the top, or round a side? Tried in order, and the one in use is kept while it works
function leanClear(x,z,ln,h){const rx=-Math.cos(me.yaw),rz=Math.sin(me.yaw),y=me.y+h;
  if(ln){if(ray(x,y,z,rx*ln,0,rz*ln,LEAN+.16,false)<LEAN+.15)return false;x+=rx*ln*LEAN;z+=rz*ln*LEAN}
  const p=Math.max(me.pitch,-.07),c=Math.cos(p);return ray(x,y,z,Math.sin(me.yaw)*c,Math.sin(p),Math.cos(me.yaw)*c,2.6,false)>=2.5}
const overH=c=>Math.max(1.47,Math.min(1.6,c.top+.13));
// a car is one round block as high as its roof all over. From behind it I see and shoot past the edges of that, unless I point well down into it
const overCar=(c,f)=>c?.car!==undefined&&me.pitch>-.22?carFree(c.car,f):f(),overIt=f=>me.cv?.up?overCar(me.cv,f):f();
function coverPlan(c){
  const set=(ln,up,go=0)=>{c.ln=ln;c.up=up;c.go=go},low=c.was||me.cr,h=low?1.05:1.47,x=me.x,z=me.z;
  if(Math.sin(me.yaw)*c.nx+Math.cos(me.yaw)*c.nz>-.05)return set(0,0);
  const ok=(ln,up)=>up?overCar(c,()=>leanClear(x,z,ln,overH(c))):leanClear(x,z,ln,h);
  if(!c.go&&(c.ln||c.up)&&ok(c.ln,c.up))return;
  const sides=[[1,0],[-1,0]],over=[[0,1]],L=[[0,0],...(c.top<1.3?[...over,...sides]:c.top<LOWC?[...sides,...over]:sides)];
  for(const[l,u]of L)if(ok(l,u))return set(l,u);
  const tx=c.nz,tz=-c.nx;for(let s=.15;s<1;s+=.2)for(const k of[1,-1]){const X=x+tx*k*s,Z=z+tz*k*s;if(!coverHold(x+tx*k*(s-.15),z+tz*k*(s-.15)))continue;for(const l of[1,-1])if(leanClear(X,Z,l,h))return set(l,0,k)}      // a step along the wall first
  set(0,0)}

// ---- each tick, before and after my own step
function coverMove(dt,f,s,l){const c=me.cv;
  if(c){if(me.car>=0||me.lad||me.bed||me.fi||me.y>standAt(me.x,me.z,me.y)+.3||keys.has('Space')&&playing){leaveCover()}
    else{const sy=Math.sin(me.yaw),cy=Math.cos(me.yaw),ix=l?(sy*f-cy*s)/l:0,iz=l?(cy*f+sy*s)/l:0,tx=c.nz,tz=-c.nx;let a=ix*tx+iz*tz;const out=ix*c.nx+iz*c.nz;
      c.out=out>.7?c.out+dt:0;if(c.out>.22||l&&keys.has('ShiftLeft')&&out>.2){leaveCover();return}
      if(me.aim){if((c.t-=dt)<0){c.t=.08;coverPlan(c)}if(!l&&c.go)a=c.go}else{c.ln=c.up=c.go=c.t=0}
      if(Math.abs(a)<.25)a=0;const v=me.aim||leanNow()?1.5:me.cr?2:2.8,near_=.03+v*dt;if(a&&!me.aim)c.s=Math.sign(a);if(a&&!coverHold(me.x+tx*Math.sign(a)*near_,me.z+tz*Math.sign(a)*near_))a=c.vx=c.vz=0;      // the end of it: stop there
      const k=1-Math.exp(-12*dt);me.vx=lerp(c.vx||0,tx*a*v,k);me.vz=lerp(c.vz||0,tz*a*v,k);c.vx=me.vx;c.vz=me.vz;if(!a&&Math.hypot(me.vx,me.vz)<.05)me.vx=me.vz=0;
      if(c.up){if(me.cr){c.was=1;me.cr=0}}else if(c.was){c.was=0;me.cr=1}}}
  me.cu=me.cv?.up?overH(me.cv)-1.47:0;
  // how far I lean: never with the head into a wall
  let t=canLean()?leanNow()||me.cv?.ln||0:0;
  if(t){const d=Math.sign(t),h=me.y+(me.cr?1.1:1.55);t*=clamp((ray(me.x,h,me.z,-Math.cos(me.yaw)*d,0,Math.sin(me.yaw)*d,LEAN+.2,false)-.16)/LEAN,0,1)}
  me.ln=lerp(me.ln||0,t,1-Math.exp(-dt*11));if(!t&&Math.abs(me.ln)<.004)me.ln=0}
function coverKeep(dt){const c=me.cv;if(!c)return;const q=hugAt(me.x,me.z,me.y,c,.75,.12);if(!q){leaveCover();return}
  c.nx=q.nx;c.nz=q.nz;c.top=q.o.y1-me.y;c.car=q.o.car;const d=clamp(q.d-COVR,-2.4*dt,2.4*dt);me.x-=c.nx*d;me.z-=c.nz*d;
  if(!me.aim&&!fire&&!leanNow()&&!me.swing&&!(me.cd>0))me.face=turn(me.face,Math.atan2(c.nz*c.s,-c.nx*c.s),dt*9)}

// ---- the body: the shoulder against the wall, and bent out past the corner
function cornerPose(m,s,a,dt){
  const e=1-Math.exp(-dt*12),on=s.cv&&!s.act&&!s.re&&!s.se&&!s.job?1:0;a.cvk=dt?lerp(a.cvk||0,on,e):on;a.ln=dt?lerp(a.ln||0,s.ln||0,1-Math.exp(-dt*16)):s.ln||0;if(a.cvk<.01)a.cvk=0;
  if(s.cv)a.cvs=-(s.cv.nx*Math.cos(s.face)-s.cv.nz*Math.sin(s.face));
  const k=a.cvk*(a.cvs||0),l=a.ln,h=m.hips,F=m.ft;if(Math.abs(k)<.01&&Math.abs(l)<.01)return;
  h.position.x+=.03*k-.15*l;h.rotation.z+=-.11*k+.36*l;h.position.y-=.03*Math.abs(l)+.02*Math.abs(k);
  m.head.rotation.z+=.09*k-.24*l;
  if(F){const r=l>0?0:1;F[r].x-=.16*l;F[1-r].x-=.04*l;legTo(m,'R',F[0].x,F[0].y,F[0].z);legTo(m,'L',F[1].x,F[1].y,F[1].z)}}
// a free left hand rests on the wall
function coverHand(m,s,a){if(!(a.cvk>.02)||a.cvs<.5||s.re||s.swing||!WEP[s.w].melee||CARRY[s.w]?.two)return;withArm(m,'L',a.cvk,()=>{reach(m,'L',V(.33,.3,.2),.3,-1,-.5);m.Lh.rotation.set(-1.1,-1.2,0)})}

// ---- the barrel. When something solid pushes the gun up, the shot leaves the muzzle and goes where the gun points
const _bo=new THREE.Vector3(),_bz=new THREE.Vector3();
function barrelOf(m,i,ex,ey,ez){const w=m.wm[i],z=WEP[i].muz||[0,.4];if(!w)return null;w.updateWorldMatrix(true,false);
  const o=w.localToWorld(v3(0,z[0],z[1])),d=v3(0,0,1).transformDirection(w.matrixWorld);_bz.copy(o).sub(_bo.set(ex,ey,ez));const l=_bz.length()||1;_bz.divideScalar(l);
  const c=ray(ex,ey,ez,_bz.x,_bz.y,_bz.z,l,false);if(c<l)o.set(ex,ey,ez).addScaledVector(_bz,Math.max(0,c-.03));return{o,d}}
function barrel(){if(me.car>=0||WEP[me.w].melee||!mine.m)return null;
  if(sighted())return SV.near>.06&&SV.vm?barrelOf(SV.vm,me.w,cam.position.x,cam.position.y,cam.position.z):null;
  return mine.m.tk>.06?barrelOf(mine.m,me.w,me.x+leanX(me)*.8,me.y+shotH(me)-.1,me.z+leanZ(me)*.8):null}
// where a shot starts when nothing is in the way of the gun
const shotFrom=()=>v3(me.x-Math.cos(me.yaw)*.18+leanX(me),me.y+(me.cv?.up?overH(me.cv):shotH(me)),me.z+Math.sin(me.yaw)*.18+leanZ(me));
// a dot where the shot really ends, when that is not in the middle of the picture
const aimDot=document.createElement('div');aimDot.id='aimdot';aimDot.hidden=true;$('cross').after(aimDot);let dotOn=false;
function aimMark(){overIt(aimMark1)}
function aimMark1(){
  let show=false;if(mode!=='menu'&&playing&&me.aim&&!me.st&&me.car<0&&!ui&&!WEP[me.w].melee&&!me.re){
    const B=barrel();let p=null;
    if(B)p=B.o.addScaledVector(B.d,ray(B.o.x,B.o.y,B.o.z,B.d.x,B.d.y,B.d.z,90));
    else if(!sighted()){const f=fwd(),o=cam.position.clone().addScaledVector(f,camD+.2),a=o.addScaledVector(f,Math.max(1.2,ray(o.x,o.y,o.z,f.x,f.y,f.z,90))),s=shotFrom(),d=a.clone().sub(s),L=d.length();d.divideScalar(L);const t=ray(s.x,s.y,s.z,d.x,d.y,d.z,L);if(t<L-.35)p=s.addScaledVector(d,t)}
    if(p){p.project(cam);const X=p.z<1?p.x:-p.x,Y=p.z<1?p.y:1;if(B||Math.hypot(X*innerWidth,Y*innerHeight)>24){show=true;aimDot.style.transform=`translate(${(clamp(X,-.94,.94)*.5+.5)*innerWidth}px,${(.5-clamp(Y,-.9,.9)*.5)*innerHeight}px)`}}}
  if(show!==dotOn){dotOn=show;aimDot.hidden=!show}if(show)$('cross').style.opacity=.25}

// ---- what the others see of someone who leans out: a head, a shoulder and a gun
const leansOut=p=>Math.abs(p.ln||0)>.3;
const seeP=(x,y,z,p,dy=0)=>sight(x,y,z,p.x,p.y+eyeH(p)+dy,p.z)?1:leansOut(p)&&sight(x,y,z,p.x+leanX(p),p.y+eyeH(p)+dy,p.z+leanZ(p))?.6:0;
setTimeout(()=>Object.assign(GF,{takeCover,leaveCover,hugAt,barrel,shotFrom,leanKey,LEANS,leanX,seeP,mine}),0);
