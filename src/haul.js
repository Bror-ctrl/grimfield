// ---------- getting a downed friend out: dragging by the arms, or over the shoulder ----------
// me.hl = {id, k, t}: whom I have, how (1 dragging, 2 on the shoulder, 3 laying down), and for how long. It travels as `hl`, with rd 'haul' (hands are full).
// Whoever is carried follows on their own PC too (me.hb), and every PC works out the body from where it draws the one who carries, so the two never
// come apart. The body is a ragdoll before and after. What it goes from and to is mixed in the world, so it can start from however they fell.
RDID.add('haul');
const HT={1:.75,2:1.55,3:.95},HL=1.02;      // how long each takes to get hold of, and how far behind the hips are when dragged
const handsFull=()=>me.rd==='jon'||me.rd==='haul';
// who has this one? If two grab at once, everybody picks the same one
function haulerOf(id){let b=null,bi='';const see=(i,s)=>{if(i!==id&&s.hl&&s.hl.id===id&&!s.st&&(!b||i<bi)){b=s;bi=i}};see(net.id,me);for(const m of mates.values())see(m.id,m);return b}
const okHaul=a=>Array.isArray(a)&&typeof a[0]==='string'&&HT[a[1]]?{id:a[0],k:a[1]}:null;
function haulStart(m,k){if(me.st||me.rd||m.st!==1||haulerOf(m.id))return;if(k===2&&lame()){log('You can\'t carry anyone on this leg');return}
  me.hl={id:m.id,k,t:0};me.rd='haul';me.re=me.reN=0;me.fill=null;me.cr=0;me.aim=me.ads=me.bino=false;me.gk='';if(me.cv)leaveCover();keys.delete('KeyF');sfx('wear')}
function haulOff(){if(me.rd==='haul')me.rd=0;if(me.hl)sfx('wear');me.hl=null}
function haulDown(){const q=me.hl;if(!q)return haulOff();if(q.k===2&&q.t>HT[2]*.6){q.k=3;q.t=0}else if(q.k!==3)haulOff()}
function haulStep(dt){const q=me.hl;if(!q){if(me.rd==='haul')me.rd=0;return}const D=mates.get(q.id);q.t+=dt;me.cr=0;
  if(!D||D.st!==1||me.st||me.kd||me.car>=0||me.lad||me.bed||me.rd!=='haul'||haulerOf(q.id)!==me||q.k===1&&q.t>HT[1]+.3&&D.hb?.k===1&&Math.hypot(D.hb.dx-me.x,D.hb.dz-me.z)>1.75)return haulOff();
  if(q.k===3&&q.t>HT[3])return haulOff();
  if(fire||me.aim||me.heal||me.use||searching||ui){fire=me.aim=me.ads=false;me.heal=0;me.use=null;haulDown()}
  learn(2,dt*.8)}
// my own steps and where I look: I stand still while I get hold, and drag walking backwards
const haulPace=()=>!me.hl?1:me.hl.t<HT[me.hl.k]||me.hl.k===3?0:me.hl.k===1?.4:perk(SKI.carry,5)?.82:.62;
function haulMove(dt){const q=me.hl,b=q&&mates.get(q.id)?.hb;if(!b||q.k===3||q.k===2&&q.t>.6)return;const dx=b.dx-me.x,dz=b.dz-me.z,d=Math.hypot(dx,dz)||1,v=(me.vx*dx+me.vz*dz)/d;if(q.k===1&&v>0){me.vx-=dx/d*v;me.vz-=dz/d*v}}
function haulFace(dt){const q=me.hl,b=q&&mates.get(q.id)?.hb;if(b&&(q.k===1||q.k===2&&q.t<.6)&&Math.hypot(b.dx-me.x,b.dz-me.z)>.15)me.face=q.face=turn(q.face??me.face,Math.atan2(b.dx-me.x,b.dz-me.z),dt*8)}
// ---- what F offers
{const was=buildNear;buildNear=function(){was();near.haul=null;
  if(near.mate&&haulerOf(near.mate.id)){near.mate=null;actL=actL.filter(c=>c.k!=='mate')}
  if(me.rd==='haul'){const door=c=>c.k==='use'&&/door/.test(c.f.use?.k);for(const k of ACTK)if(k!=='use')near[k]=null;if(near.use&&!/door/.test(near.use.k))near.use=null;near.op=near.use?near.op:null;actL=actL.filter(door);
    const D=mates.get(me.hl?.id);if(D&&me.hl.k<3&&me.hl.t>HT[me.hl.k]){act1('haul','0',near.use?1:0,{haul:{k:0,m:D}},D.x,D.y+(me.hl.k===2?1.7:.6),D.z);if(!near.use)near.haul=actL.at(-1).f.haul}return}
  const m=near.mate;if(m&&!me.rd&&!walled(me.x,me.z,m.x,m.z)){act1('haul','1',.1,{haul:{k:1,m}},m.x,m.y+.9,m.z);if(!lame())act1('haul','2',.2,{haul:{k:2,m}},m.x,m.y+.9,m.z)}}}
const haulTip=()=>{const q=near.haul;return q.k?q.k===1?'F: drag '+q.m.n+' away':'F: carry '+q.m.n+' over your shoulder':me.hl?.k===2?'F: lay '+q.m.n+' down':'F: let go of '+q.m.n};
function haulKey(){const q=near.haul;if(!q)return false;if(q.k)haulStart(q.m,q.k);else haulDown();return true}
// ---- the one who carries
const haulK=s=>{const q=s.hq;return q?clamp(q.t/HT[q.k],0,1):1};
{const was=readPose;readPose=function(m,id,t){return id==='haul'?haulPose(m,t):was(m,id,t)}}
const sink=(m,y,z=0)=>{m.hips.position.y-=y;m.hips.position.z+=z;const F=m.ft;if(F){legTo(m,'R',F[0].x,F[0].y,F[0].z);legTo(m,'L',F[1].x,F[1].y,F[1].z)}};
function haulPose(m,t){const s=m===mine.m?me:[...mates.values()].find(q=>q.m===m),q=s?.hl;hideArms(m);if(!q)return'haul';const p=haulK(s),w=m.up.rotation;
  if(q.k===1){const k=ease(0,.6,p),st=Math.sin(m.ph*2)*.04*(m.go||0);sink(m,.27*k+st*.4,-.1*k);w.x+=.84*k+st;m.head.rotation.x-=.34*k;w.z+=Math.sin(m.ph)*.05*(m.go||0);hand(m,'R',V(-.19,-.03,.34));hand(m,'L',V(.19,-.03,.34));return'haul1'}
  // down on bent knees, under them, and up again. Laying down is the same the other way
  const d=q.k===2?pulse(0,.3,.5,.95,p):pulse(0,.5,.72,1,p),on=q.k===2?ease(.55,.95,p):1-ease(.1,.6,p);sink(m,.36*d+.02*on,-.1*d);w.x+=.72*d+.1*on;m.head.rotation.x-=.3*d;
  w.z+=.1*on;m.head.rotation.z+=.16*on;m.hips.position.x-=.02*on;hand(m,'R',V(-.14,lerp(-.02,.2,on),.36));hand(m,'L',V(.16,lerp(-.02,.24,on),.34));return'haul2'}
// ---- the one who is carried
const _hw1=V(0,0,0),_hu1=V(0,0,0),_hq1=new THREE.Quaternion(),_hr1=new THREE.Quaternion(),_he1=new THREE.Euler();
function limpBody(m,o){for(const n of BN)if(n!=='hips'){const r=o[n];m[n].rotation.set(...(r||[0,0,0]))}}
// lying on the back, the shoulders held up, the heels dragging
const bodyDrag=(m,t,v)=>{const j=Math.sin(t*7)*.05*v;limpBody(m,{up:[.16,j*.5,0],head:[.34+j,.12,.22+j],R:[-.2,0,-.6-j],Re:[-.5,0,0],L:[-.2,0,.6-j],Le:[-.5,0,0],LR:[-.42,0,-.1-j*.6],LRk:[.12+j,0,0],LL:[-.5,0,.13],LLk:[.3-j,0,0],LRf:[.35,0,0],LLf:[.35,0,0]});return-1.2};
// over the shoulder: bent at the waist, head and arms down the back, the legs in front
const bodyCarry=(m,t,v,ph)=>{const j=Math.sin(ph)*.1*v,b=Math.sin(ph*2)*.06*v;limpBody(m,{up:[.88,0,.04],head:[.28+b,.1,j],R:[-1.95+b*2,0,-.16+j],Re:[-.2,0,0],L:[-1.85-b*2,0,.14+j],Le:[-.28,0,0],LR:[-1.02+b,0,-.04+j*.3],LRk:[.28-b,0,0],LL:[-.94-b,0,.06+j*.3],LLk:[.36+b,0,0],LRf:[.45,0,0],LLf:[.45,0,0]});return 1.08};
const bodyLaid=m=>{limpBody(m,{up:[.02,0,0],head:[.12,.3,0],R:[-.1,0,-.7],Re:[-.3,0,0],L:[-.1,0,.6],Le:[-.5,0,0],LR:[-.25,0,-.1],LRk:[.35,0,0],LL:[-.5,0,.15],LLk:[.9,0,0],LRf:[.3,0,0],LLf:[.3,0,0]});return-1.5};
function haulSnap(m){m.g.updateMatrixWorld(true);const o={q:BN.map(n=>m[n].quaternion.clone()),p:V(0,0,0),r:new THREE.Quaternion()};m.hips.getWorldPosition(o.p);m.hips.getWorldQuaternion(o.r);return o}
// let go: the body falls from just how it is held. Called from dress(), before anything else. True: somebody has them, so leave the body alone
function haulHeld(m,s){if(m===SV.vm)return false;const H=s.st===1&&haulerOf(s===me?net.id:s.id);if(H)return true;if(s.hb){s.hb=null;m.rag=new Ragdoll(m,0,0,false,0)}return false}
function haulView(dt){for(const s of[me,...mates.values()]){const q=s.hl;if(!q){s.hq=null;continue}if(!s.hq||s.hq.k!==q.k)s.hq={k:q.k,t:0};else s.hq.t+=dt;if(s===me)s.hq.t=q.t}
  for(const s of[me,...mates.values()]){if(s.st!==1)continue;const H=haulerOf(s===me?net.id:s.id);if(!H)continue;const m=s===me?mine.m:s.m,hm_=H===me?mine.m:H.m,k=H.hl.k;if(!m||!hm_)continue;
    let b=s.hb;if(!b||b.H!==H||b.k!==k){const f=haulSnap(m);m.rag=null;b=s.hb={H,k,f,dx:b&&k!==3?b.dx:s.x,dz:b&&k!==3?b.dz:s.z,d0:0,yaw:H.face+Math.PI};m.g.updateMatrixWorld(true);{const x=m.up.localToWorld(V(1,0,0)).sub(m.up.localToWorld(V(0,0,0)));b.sd=x.x*Math.cos(H.face)-x.z*Math.sin(H.face)>0?-1:1}b.d0=Math.hypot(b.dx-H.x,b.dz-H.z);
      if(k===3){const c={x:H.x+Math.sin(H.face)*1.08,z:H.z+Math.cos(H.face)*1.08};push(c,.25,H.y);if(walled(H.x,H.z,c.x,c.z)||Math.hypot(c.x-H.x,c.z-H.z)<.3){c.x=H.x;c.z=H.z}b.dx=c.x;b.dz=c.z}}
    const p=haulK(H),t=performance.now()/1000,v=Math.min(1,H.v||0);let w,pitch,yaw;
    if(k===1){let dx=b.dx-H.x,dz=b.dz-H.z,d=Math.hypot(dx,dz);if(d<.05){dx=Math.sin(H.face);dz=Math.cos(H.face);d=1}const L=lerp(b.d0,HL,ease(.1,.9,p)),c={x:H.x+dx/d*L,z:H.z+dz/d*L};push(c,.2,H.y);b.dx=c.x;b.dz=c.z;yaw=Math.atan2(c.x-H.x,c.z-H.z);
      w=ease(.25,1,p);s.x=c.x;s.z=c.z;s.y=standAt(c.x,c.z,H.y);pitch=bodyDrag(m,t,v);
      // up or down a slope or stairs the body lies along the ground
      const g1=floorAt(s.x-Math.sin(yaw)*.5,s.z-Math.cos(yaw)*.5,H.y+.3),g2=floorAt(s.x+Math.sin(yaw)*.5,s.z+Math.cos(yaw)*.5,H.y+.3);b.tl=lerp(b.tl||0,clamp(Math.atan2(g1-g2,1),-.6,.6),1-Math.exp(-dt*9));pitch+=b.tl;
      _hw1.set(s.x,Math.max(s.y,(g1+g2)/2)+.2,s.z);_hq1.setFromEuler(_he1.set(pitch,yaw,0,'YXZ'))}
    else if(k===2){w=ease(.34,.9,p);s.x=H.x;s.z=H.z;s.y=H.y;yaw=H.face+Math.PI;pitch=bodyCarry(m,t,v,hm_.ph);hm_.g.updateMatrixWorld(true);hm_.up.localToWorld(_hw1.set(.275,.67,.17));hm_.up.getWorldQuaternion(_hq1).multiply(_hr1.setFromEuler(_he1.set(pitch,Math.PI,0,'YXZ')))}
    else{w=ease(.08,.86,p);yaw=b.yaw;s.x=lerp(H.x,b.dx,w);s.z=lerp(H.z,b.dz,w);s.y=standAt(b.dx,b.dz,H.y);pitch=bodyLaid(m);_hw1.set(b.dx,s.y+.17,b.dz);_hq1.setFromEuler(_he1.set(pitch,yaw,0,'YXZ'))}
    s.vx=s.vz=0;s.face=yaw;for(const x of[...m.wm])x.visible=false;
    if(w<1){BN.forEach((n,i)=>{if(i)m[n].quaternion.slerp(b.f.q[i],1-w)});const arc=k===1?0:Math.sin(w*Math.PI)*.16,e=k===2?_hu1.copy(b.f.p).lerp(_hw1,w):_hu1.copy(b.f.p).lerp(_hw1,w);e.y+=arc;const out=k===1?0:Math.sin(Math.pow(w,.8)*Math.PI)*.38;e.x+=Math.sin(H.face)*out;e.z+=Math.cos(H.face)*out;_hw1.copy(e);_hq1.slerp(b.f.r,1-w)}
    m.g.visible=true;m.g.position.set(s.x,s.y,s.z);m.g.rotation.set(0,yaw,0,'YXZ');m.g.updateMatrixWorld(true);m.hips.position.copy(m.g.worldToLocal(_hw1));m.hips.quaternion.copy(_hr1.copy(m.g.quaternion).invert().multiply(_hq1));m.g.updateMatrixWorld(true);
    // the hands of the one who carries go where the body really is
    hm_.g.updateMatrixWorld(true);const grab_=(S,bone,x,y,z,on)=>{if(on<.01)return;const T=hm_.up.worldToLocal(m[bone].localToWorld(V(x,y,z)));withArm(hm_,S,on,()=>{hand(hm_,S,T);hm_[S+'h'].rotation.set(-.5,S==='R'?.5:-.5,0)})};
    if(k===1){const on=ease(.1,.45,p);grab_('R','R',-.03,-.1,-.05,on);grab_('L','L',.03,-.1,-.05,on)}
    else if(k===2){const g=pulse(.08,.3,.6,.82,p),h=ease(.66,.95,p);if(g>0){grab_('R','up',b.sd*.17,.16,0,g);grab_('L','up',-b.sd*.17,.16,0,g)}grab_('L','LR',0,-.2,-.13,h);grab_('R','LL',0,-.33,-.12,h)}
    else{const on=1-ease(.7,1,p);grab_('L','LR',0,-.2,-.1,on);grab_('R','LL',0,-.25,-.1,on)}
    hm_.g.updateMatrixWorld(true)}}
setTimeout(()=>Object.assign(GF,{haul:{haulStart,haulDown,haulOff,haulerOf,haulStep,haulView}}),0);
