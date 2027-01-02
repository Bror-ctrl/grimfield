// ---------- the moves between the moves: turning on the spot, leaning into a run, changing weapon, catching breath, getting up ----------
// Worked out on every PC from what it already knows about each survivor, so only the cold is sent (a bit in `cd`). Called from dress() in anim.js.
// Gestures in OVER are laid over whatever else the body does: the weapon stays in the hand and the legs keep walking.
const OVER={cough:1,nope:1,talk:1,show:1,rattle:1};
Object.assign(GEST,{cough:1,nope:.75,talk:1.5,show:1,rattle:.7});
const _mo=new THREE.Vector3(),_mq=new THREE.Quaternion(),_mw=new THREE.Quaternion(),_mm=new THREE.Matrix4();
// move one arm part of the way to what fn does with it
function withArm(m,S,k,fn){if(k<.01)return;const N=[S,S+'e',S+'h'],o=N.map(n=>m[n].quaternion.clone());fn();N.forEach((n,i)=>m[n].quaternion.copy(_q1.copy(o[i]).slerp(m[n].quaternion,k)))}

// the left hand goes up in front of the body and comes down the same way
const upTo=(m,k,x,y,z,...b)=>reach(m,'L',V(lerp(.27,x,k),lerp(-.08,y,k),lerp(.2,z,k)+Math.sin(k*Math.PI)*.12),...b);
// ---- feet that step when the body turns on the spot. Also used for the dead
function turnStep(m,yaw,v,dt){
  const o=m.ty??yaw;m.ty=yaw;if(!dt)return;
  const w=clamp(wrap(yaw-o)/dt,-9,9);m.tr=lerp(m.tr||0,w,1-Math.exp(-dt*10));
  const k=clamp((Math.abs(m.tr)-.4)/1.5,0,1)*(1-ease(.2,.7,v));if(k<.01)return;
  m.tp=(m.tp||0)+dt*(5.5+Math.min(7,Math.abs(m.tr)*1.5));const s=Math.sin(m.tp),d=Math.sign(m.tr),r=Math.max(0,s)*k,l=Math.max(0,-s)*k;
  m.LR.rotation.x-=.46*r;m.LRk.rotation.x+=.86*r;m.LL.rotation.x-=.46*l;m.LLk.rotation.x+=.86*l;m.LR.rotation.y+=d*.22*r;m.LL.rotation.y+=d*.22*l;
  m.hips.position.y-=.018*k;m.hips.position.x+=s*.022*k;m.hips.rotation.y-=d*.14*k;m.up.rotation.y+=d*.2*k;m.head.rotation.y+=d*.24*k}

// ---- weight: forward when setting off, back when stopping, and into the bend when running round it
function leanPose(m,s,a,dt){
  if(!dt||s.st)return;const px=a.lx??s.x,pz=a.lz??s.z;a.lx=s.x;a.lz=s.z;if(Math.hypot(s.x-px,s.z-pz)>2)return;
  const e=1-Math.exp(-dt*14),vx=lerp(a.lvx||0,(s.x-px)/dt,e),vz=lerp(a.lvz||0,(s.z-pz)/dt,e),ax=(vx-(a.lvx||0))/dt,az=(vz-(a.lvz||0))/dt;a.lvx=vx;a.lvz=vz;
  const S=Math.sin(s.face),C=Math.cos(s.face),q=1-Math.exp(-dt*9);
  a.laf=lerp(a.laf||0,clamp((ax*S+az*C)*.016,-.2,.2),q);a.las=lerp(a.las||0,clamp((ax*C-az*S)*.011,-.13,.13)+clamp((m.tr||0)*Math.hypot(vx,vz)*.011,-.16,.16),q);
  m.up.rotation.x+=a.laf;m.head.rotation.x-=a.laf*.6;m.hips.rotation.z-=a.las*.5;m.up.rotation.z-=a.las*.7;m.head.rotation.z+=a.las*.7;
  if(a.laf<0){m.hips.position.y+=a.laf*.16;m.LR.rotation.x+=a.laf*.5;m.LRk.rotation.x-=a.laf*.9;m.LL.rotation.x+=a.laf*.5;m.LLk.rotation.x-=a.laf*.9}}      // the knees take it when stopping

// ---- changing weapon: the old one goes to its place on the back or belt, then the new one comes up
// a.draw runs 1 to 0. Returns which weapon is in the hand right now
const STOW=.55;
function stowing(m,s,a){return a.draw>STOW&&a.wo>=0&&m.wm[a.wo]?a.wo:s.w}
const drawK=a=>a.draw>STOW?a.wo>0?(1-a.draw)/(1-STOW)*.6:1:a.draw/STOW;
function stowReach(m,s,a,W){
  if(!(a.draw>0)||!m.back?.length)return;const p=1-a.draw,k=W===s.w?1-ease(1-STOW,1-STOW+.38,p):ease(.08,1-STOW,p);if(k<.01||!W)return;
  const w=m.wm[W],b=m.back.find(q=>q.i===W);w.updateMatrix();
  const wr=_mo.set(0,0,0).applyMatrix4(wristAt(m,'R')).clone().applyMatrix4(_mm.copy(w.matrix).invert());                     // where the wrist sits on the weapon
  if(b){w.position.lerp(b.position,k);w.quaternion.slerp(b.quaternion,k)}else{w.position.lerp(_mo.set(-.22,-.04,.03),k);w.quaternion.slerp(_mw.setFromEuler(_oe.set(1.35,0,0)),k)}
  if(b){const arc=Math.sin(k*Math.PI);w.position.y+=arc*.34;w.position.x-=arc*(b.position.x>.1?.06:.22)}      // round the shoulder, never through the chest
  w.updateMatrix();wr.applyMatrix4(w.matrix);
  // over the shoulder for what hangs on the back: the hand stops where the arm can really reach
  if(b){const up=b.position.x>.1?.06:-.16;wr.lerp(_mo.set(up,.56,-.13),k*.85)}
  reach(m,'R',wr,b?-.9:-.8,b?.5:-.3,b?-.1:-.6);withArm(m,'L',k*.8,()=>reach(m,'L',V(.2,.06,.2),...PL))}
// the matrix from a wrist to chest space
function wristAt(m,S){const A=m[S],E=m[S+'e'],H=m[S+'h'];A.updateMatrix();E.updateMatrix();H.updateMatrix();return new THREE.Matrix4().multiplyMatrices(A.matrix,E.matrix).multiply(H.matrix)}

// ---- back on your feet: from where the body lies, over on the front, up on hands and one knee, and standing
const RISE=1.25;
function riseFrom(m,s,a){
  const q=m.hips.quaternion.clone(),h=m.hips.position.clone().multiplyScalar(m.g.scale.x),near=Math.hypot(h.x-s.x,h.z-s.z)<1.6;a.rise=RISE;a.riseW=s.w;
  const l=a.last??=newPose();a.key='down';BN.forEach((n,i)=>l.q[i].copy(m[n].quaternion));
  if(near){_mq.setFromAxisAngle(UP,-s.face);h.x-=s.x;h.z-=s.z;h.y-=s.y;l.h.copy(h.applyQuaternion(_mq));a.riseUp=_mo.set(0,0,1).applyQuaternion(q).y>0;l.q[0].copy(_mq.multiply(q))}else a.key=undefined;
  l.gp.set(s.x,s.y,s.z);l.gq.setFromAxisAngle(UP,s.face)}
function risePose(m,s,a,v,dt){
  a.rise=Math.max(0,a.rise-dt*(1+v*.5));const k=1-a.rise/RISE,base=poseNow(m),[A,B]=a.riseUp?[LIE_BACK,SIT_UP]:[LIE_FRONT,PUSH_UP];      // from the back: sit up first
  if(k<.16)hitMix(m,A,A,0,true);
  else if(k<.42)hitMix(m,A,B,ease(.16,.42,k),true);
  else if(k<.68)hitMix(m,B,KNEEL_UP,ease(.42,.68,k),true);
  else hitMix(m,KNEEL_UP,base,ease(.68,1,k),true);
  if(k<.68){m.Rh.rotation.set(-.6,.6,0);m.Lh.rotation.set(-.6,-.6,0);for(const w of m.wm)w.visible=false;a.draw=STOW;onGround(m);return}
  // the last part only lifts the body: folding a leg for a few millimetres would swing it forward
  m.g.updateMatrixWorld(true);let u=0;for(const K of[m.LRf,m.LLf])for(const z of[-.07,.17]){K.localToWorld(_og.set(0,-SOLE,z));u=Math.max(u,m.g.position.y-_og.y)}m.hips.position.y=Math.min(base.y,m.hips.position.y+u/m.g.scale.y)}

// where a knee is, seen from the chest
const kneeAt=(m,S)=>{const H=m[S==='L'?'LL':'LR'],K=m[S==='L'?'LLk':'LRk'];H.updateMatrix();m.up.updateMatrix();return K.position.clone().applyMatrix4(H.matrix).applyMatrix4(_mm.copy(m.up.matrix).invert())};
// ---- what the body says by itself ----
const coldOf=s=>s===me?me.warm<30:!!((s.cd|0)&1024);
function tailPose(m,s,a,t,v,dt){
  const c=s.c|0,gun=!WEP[s.w].melee,free=!s.act&&!s.re&&!s.swing&&m.hold<.2&&!(a.draw>0);
  // out of breath after a long run, and if it was very long: hands on the knees
  a.pf=clamp((a.pf||0)+(v>5?dt/10:-dt/(v<.3?7:11)),0,1);
  const slow=1-ease(1.5,4,v);if(a.pf>.3&&slow>0){const k=ease(.3,.8,a.pf)*slow,h=Math.sin(t*5.2+c);m.up.rotation.x+=(.1+h*.05)*k;m.up.position.y=.03+h*.008*k;m.head.rotation.x+=(-.06-h*.05)*k;if(!gun){m.R.rotation.z-=(.05+h*.03)*k;m.L.rotation.z+=(.05+h*.03)*k}
    const b=a.bow=lerp(a.bow||0,a.pf>.55&&v<.1&&free&&!gun?1:0,1-Math.exp(-dt*5));
    if(b>.01){m.up.rotation.x+=b*.78;m.head.rotation.x-=b*.42;m.hips.position.y-=b*.07;m.hips.position.z-=b*.06;m.LR.rotation.x-=b*.42;m.LL.rotation.x-=b*.42;m.LRk.rotation.x+=b*.6;m.LLk.rotation.x+=b*.6;
      for(const S of s.w?'L':'LR')withArm(m,S,b,()=>{const q=kneeAt(m,S);q.y+=.1;q.z+=.06;q.x+=S==='L'?.02:-.02;reach(m,S,q,S==='L'?1:-1,.1,-.5)})}}else{a.bow=0;m.up.position.y=.03}
  // freezing: shoulders up, a fast shake, and the arms round the body when they are free
  if(coldOf(s)){const k=1-ease(2,5,v),j=Math.sin(t*41+c)*Math.max(.25,Math.sin(t*1.7+c));m.up.rotation.z+=j*.014;m.head.rotation.y+=j*.03;m.up.rotation.x+=.09*k;m.head.rotation.x+=.05*k;
    if(free&&!gun){withArm(m,'L',.9*k,()=>reach(m,'L',V(-.07,.2+j*.006,.19),.6,-.9,.2));if(!s.w)withArm(m,'R',.9*k,()=>reach(m,'R',V(.07,.27+j*.006,.22),-.6,-.9,.2))}}
  // wading: the arms come up out of the water
  if(s.x<-210&&s.z<10&&s.y<LAKE.y-.35&&!gun&&free&&lakeD(s.x,s.z)<.8){const k=clamp((LAKE.y-s.y-.35)*1.6,0,1),w=Math.sin(m.ph)*.15*Math.min(1,v);m.up.rotation.z+=w*.3*k;withArm(m,'L',k,()=>reach(m,'L',V(.42,.24-w*.3,.16),1,-.5,-.3));withArm(m,'R',s.w?0:k,()=>reach(m,'R',V(-.42,.24+w*.3,.16),-1,-.5,-.3))}
  // little habits when nothing happens: each person at their own times
  const T=t+c*5.3+(m.hab??=Math.random()*40),q=T%12;if(a.idle>q+5&&q<2.8&&free&&!a.g&&!s.cr&&a.pf<.3&&!coldOf(s)){const k=ease(0,.45,q)*(1-ease(2.2,2.8,q)),n=hash(Math.floor(T/12),c)*HABN|0,i=Math.sin(q*9);
    if(n===0){m.head.rotation.x+=.1*k;withArm(m,'L',Math.min(1,k*3),()=>{upTo(m,k,lerp(.27,.13,ease(.5,1.7,q)),.63,.2,1,.1,.1);m.Lh.rotation.set(-.3*k,-1.4*k,.4*k)})}                // wipes the forehead
    else if(n===1){m.head.rotation.set(.34*k,.16*k,0);withArm(m,'L',k,()=>{reach(m,'L',V(.02,.27,.31),1,-.4,-.1);m.Lh.rotation.set(0,-.2,0)})}                          // looks at the wrist
    else if(n===2){m.head.rotation.z-=.16*k;m.head.rotation.x+=.1*k;withArm(m,'L',Math.min(1,k*3),()=>upTo(m,k,.13+i*.012,.5+i*.016,-.04,1,-.2,.5))}                                // scratches the neck
    else if(n===3){m.up.rotation.z+=Math.sin(q*2.3)*.07*k;m.up.rotation.x-=.07*k;m.head.rotation.z+=Math.cos(q*2.3)*.2*k;m.head.rotation.x+=Math.sin(q*2.3)*.14*k}         // loosens neck and shoulders
    else if(n===4){m.hips.rotation.y+=.2*k;m.up.rotation.y+=.5*k;m.head.rotation.y+=.7*k}                                                                                // looks back over the shoulder
    else if(n>5)habit2(m,n,q,k,i,gun,s.w);
    else{const f=pulse(.7,.95,1,1.5,q);m.head.rotation.x+=.3*k;m.LR.rotation.x+=-.5*f+.2*pulse(.3,.6,.7,.95,q);m.LRk.rotation.x+=.5*pulse(.3,.6,.75,1,q);m.hips.position.x+=.03*k}}   // kicks at a stone
  if(a.g&&OVER[a.g])overPose(m,s,a.g,a.gt/GEST[a.g],t,gun)}
function overPose(m,s,k,p,t,gun){const e=pulse(0,.22,.75,1,p);
  if(k==='cough'){const j=Math.max(0,Math.sin(p*Math.PI*4))*(1-p*.5);m.up.rotation.x+=.12*e+.2*j;m.head.rotation.x+=.1*e+.16*j;m.hips.position.y-=.02*j;withArm(m,'L',e,()=>{reach(m,'L',V(.15,.5-j*.02,.22),1,-.5,.1);m.Lh.rotation.set(-.4,-1.2,0)})}
  if(k==='nope'){m.head.rotation.y+=Math.sin(p*Math.PI*4)*.34*e;m.up.rotation.x-=.03*e;if(!gun)withArm(m,'L',e*.8,()=>{reach(m,'L',V(.33,.12,.24),.6,-1,-.1);m.Lh.rotation.set(.2,-2.4,0)})}
  if(k==='talk'){m.head.rotation.x+=Math.sin(t*7)*.06*e;m.head.rotation.z+=Math.sin(t*3.1)*.05*e;withArm(m,'L',e*.9,()=>{reach(m,'L',V(.24+Math.sin(t*6)*.05,.2+Math.sin(t*8)*.05,.3),.7,-1,-.1);m.Lh.rotation.set(.1,-2.2+Math.sin(t*6)*.3,0)})}
  if(k==='show'&&m.thr){m.head.rotation.x+=.2*e;m.head.rotation.y+=.1*e;const up=ease(.1,.4,p)*(1-ease(.75,1,p)),P=V(lerp(.24,.1,up),lerp(-.06,.3,up),lerp(.08,.43,up));if(up>.15)setAt(prop(m,'sh_'+m.thr,m.thr,.85),P.x,P.y+Math.sin(ease(.4,.7,p)*Math.PI)*.09,P.z);withArm(m,'L',e,()=>grab(m,'L',P.x+.05,P.y-.02,P.z))}      // takes it out and weighs it in the hand
  if(k==='rattle'){const j=Math.sin(p*Math.PI*6)*e;m.up.rotation.x+=.14*e-j*.05;m.head.rotation.x+=.12*e;withArm(m,gun?'L':'R',e,()=>reach(m,gun?'L':'R',V(gun?.06:-.06,.27,.46+j*.05),...(gun?PL:PR)))}}

// ---- the dead: they straighten up with a jerk when they notice somebody
function zedStart(m,z,dt){const on=z.st===1||z.st===2||z.st===5;if(m.was===undefined)m.was=on;if(on&&!m.was)m.jolt=.55;m.was=on;if(!(m.jolt>0))return;m.jolt-=dt;
  const p=1-m.jolt/.55,k=pulse(0,.22,.45,1,p);m.up.rotation.x-=.5*k;m.head.rotation.x-=.3*k;m.head.rotation.z+=Math.sin(p*26)*.16*(1-p);m.R.rotation.z-=.55*k;m.L.rotation.z+=.55*k;m.Re.rotation.x-=.5*k;m.Le.rotation.x-=.5*k;m.hips.position.y-=.03*k}

// ---- spent shells: thrown out to the right, they bounce, ring and lie for a while
const SHELLN=48,SHELL_AT={1:.02,2:.24,3:.02,7:.02,8:.42,9:.42},shells=[],shellI=[['#c9a044',.007,.03],['#b3312a',.0105,.052]].map(([c,r,l])=>{const m=new THREE.InstancedMesh(new THREE.CylinderGeometry(r,r,l,6),new THREE.MeshLambertMaterial({color:lin(c)}),SHELLN),z=new THREE.Matrix4().makeScale(0,0,0);for(let i=0;i<SHELLN;i++)m.setMatrixAt(i,z);m.frustumCulled=false;m.castShadow=false;scene.add(m);return m});
let shellNo=0;const _so1=new THREE.Object3D();
function shellOut(m,s,a){if(!a.case||a.shot<(SHELL_AT[s.w]??9))return;a.case=0;if(m===SV.vm)return;const w=m.wm[s.w],g0=m.g.position;if(Math.hypot(g0.x-cam.position.x,g0.z-cam.position.z)>25)return;
  m.g.updateMatrixWorld(true);const p=w.localToWorld(V(-.03,.055,.02)),d=w.localToWorld(V(-1,.055,.02)).sub(p).normalize(),k=s.w===2?1:0,i=shellNo++%SHELLN,o=shells[i];if(o)hideShell(i,o.k);
  shells[i]={k,x:p.x,y:p.y,z:p.z,vx:d.x*rand(1.3,2.2)+(a.lvx||0),vy:rand(1.5,2.5),vz:d.z*rand(1.3,2.2)+(a.lvz||0),rx:rand(0,6),ry:rand(0,6),w:rand(14,26),t:0,f:floorAt(p.x,p.z,g0.y)+.012,hit:0}}
const hideShell=(i,k)=>{_so1.scale.setScalar(0);_so1.updateMatrix();shellI[k].setMatrixAt(i,_so1.matrix);shellI[k].instanceMatrix.needsUpdate=true};
function simShells(dt){for(let i=0;i<SHELLN;i++){const o=shells[i];if(!o||o.rest&&o.t<14&&(o.t+=dt)<14)continue;if(o.t>=14){hideShell(i,o.k);shells[i]=null;continue}
    o.t+=dt;o.vy-=9.8*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;o.rx+=o.w*dt;
    if(o.y<o.f){o.y=o.f;o.vy=Math.abs(o.vy)*.34;o.vx*=.5;o.vz*=.5;o.w*=.5;if(!o.hit++)sfx('tink',o.x,o.y,o.z,{v:o.k?.05:.12});if(o.vy<.35||o.hit>4){o.rest=true;o.rx=Math.PI/2}}
    _so1.position.set(o.x,o.y,o.z);_so1.rotation.set(o.rx,o.ry,0,'YXZ');_so1.scale.setScalar(1);_so1.updateMatrix();shellI[o.k].setMatrixAt(i,_so1.matrix);shellI[o.k].instanceMatrix.needsUpdate=true}}
