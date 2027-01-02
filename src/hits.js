// ---------- being hit: flinches, knockdowns, and arms and legs that no longer work ----------
// The host decides (hitWith); what it decided travels with the dead, and every machine poses it (hitPose).
// kinds: 1 bullet, 2 heavy bullet, 3 shot, 4 blade, 5 bat, 6 sledgehammer, 7 spear, 8 blast, 9 car
// parts: 0 body, 1 head, 2 left arm, 3 right arm, 4 left leg, 5 right leg. wd: 1 left arm, 2 right, 4 left leg, 8 right leg
const hitKind=w=>w===2?3:w===8||w===9?2:!w||!WEP[w].melee?1:w===5?5:w===11?6:w===12?7:4;
const downFor=z=>noLegs(z)?1.4:z.t===2?3.3:2.6;
const hitAge=z=>(performance.now()-(z.r0||0))/1000;
const isDown=z=>z.hu===3||!!z.rd&&hitAge(z)<downFor(z);
const noLegs=z=>((z.wd||0)&12)===12;
const lameK=z=>noLegs(z)?TYPES[z.t].gun?.08:.3:(z.wd||0)&12?.55:1;
function hitWith(z,d,kx,kz,kind,part){
  const T=TYPES[z.t],now=performance.now();if(!kind)return;punched(z,kx,kz,kind,part,d);
  if((kind===8||kind===9)&&d>=30&&!part&&Math.random()<.5)part=4+(Math.random()<.5);
  let lost=0;if(!T.low&&part>1){z.ld??={};z.ld[part]=(z.ld[part]||0)+d;const b=1<<(part-2);if(!((z.wd||0)&b)&&z.ld[part]>=Math.max(20,T.hp*.3)){z.wd=(z.wd||0)|b;lost=b}}
  if(isDown(z))return;
  const legsGone=lost&12&&noLegs(z);
  // balance: each blow takes some, and it comes back quickly
  let p=[0,18,75,d*1.2,d*.6,55,100,35,d>=40?100:40,100,46,58][kind];if(z.t===2&&kind!==6&&kind!==8&&kind!==9)p=0;else if(part>3)p*=1.5;
  z.poise=Math.max(0,(z.poise||0)-(now-(z.pt||now))*.05)+p;z.pt=now;
  let rd=0;if(!T.low&&!z.cl&&(legsGone||(z.poise>=(z.t===2?100:60)&&now>(z.safe||0)&&!noLegs(z)))){
    const s=Math.sin(z.yaw),c=Math.cos(z.yaw),room=k=>ray(z.x,z.y+.5,z.z,s*k,0,c*k,1.3,false)>=1.25;
    let dir=legsGone||kx*s+kz*c>0?1:-1;if(!legsGone&&!room(dir))dir=room(-dir)?-dir:0;   // losing the second leg: down on their face, to crawl
    if(dir){rd=dir<0?1:2;z.poise=0}}
  z.rn=(z.rn||0)%999+1;z.rk=kind;z.rp=part;z.rd=rd;z.r0=now;if(rd)z.safe=now+downFor(z)*1000+2000;
}
// ---- the punch of a shot: what is hit is knocked the way the bullet goes, and springs back. It is laid over the finished pose, so nothing softens it.
// One number says it all, and travels: the way it pushes (64 steps round) times 10, plus how hard (1 to 9)
const PUNCH=[0,.88,1.3,1.35,.5,.7,1,.5,1.5,1.4],punchPow=(kind,d)=>PUNCH[kind]*(kind<4?.55+Math.min(d,90)/110:1),
  punchCode=(kx,kz,pow)=>((Math.round(Math.atan2(kx,kz)/TAU*64)+64)%64)*10+clamp(Math.round(pow*4.5),1,9);
// what hits within the same moment (the pellets of one shell) counts as one punch
function punched(o,kx,kz,kind,part,d){const l=Math.hypot(kx,kz);if(!kind||l<.01)return;const t=performance.now(),f=o.pf&&t-o.pf.t<25?o.pf:o.pf={x:0,z:0,t},p=punchPow(kind,d)*(kind===3&&d<45?.5:1);
  f.x+=kx/l*p;f.z+=kz/l*p;const c=punchCode(f.x,f.z,Math.min(2,Math.hypot(f.x,f.z)));o.pn=o.pn?o.pn%999+1:1;o.pc=c;o.pp=part|0;o.pt0=t}
// springs: 0-2 chest, 3-5 head, 6 and 7 hips aside and back, 8 knees, 9 and 10 right and left arm flung out, 11 and 12 right and left leg, 13 both arms forward
const SPR=[[170,14],[150,13],[150,13],[210,13],[170,13],[190,13],[95,11],[95,11],[120,13],[120,12],[120,12],[110,13],[110,13],[120,12]],PLIM=[.75,.8,.5,.8,.7,.6,.17,.2,.16,1.1,1.1,.9,.9,.8],PEAK=SPR.map(([k,c])=>{const w=Math.sqrt(k),z=c/2/w,r=Math.sqrt(1-z*z);return w*Math.exp(z/r*Math.acos(z))});
function punch(m,code,part,size=1,soft=1){
  const J=m.pj??={x:new Float32Array(14),v:new Float32Array(14),n:0,step:9,on:0},w=(code/10|0)/64*TAU-m.g.rotation.y,p=code%10/4.5*size,f=Math.cos(w),s=Math.sin(w),side=part===2||part===4?1:part===3||part===5?-1:(J.n++&1)?1:-1,add=(i,a)=>{J.v[i]+=a*p*PEAK[i]};
  J.on=1;const hd=part===1,arm=part===2||part===3,leg=part>3,c=hd?.55:leg?.3:arm?.7:1;
  add(0,f*.55*c);add(2,-s*.42*c);add(1,-side*f*(arm?.62:leg?.12:.26));                      // the chest goes with the bullet, and the shoulder that was hit turns away
  add(3,hd?f*.95:-f*.2);add(5,hd?-s*.6:s*.16);add(4,hd?side*.45:side*f*.22);              // hit in the head it is thrown back; otherwise the head stays behind a moment
  add(6,s*.085*(hd?.6:1));add(7,f*.095*(hd?.6:1));add(8,(leg?.11:.03)*soft);
  add(9,part===3?1.1:.55);add(10,part===2?1.1:.55);add(13,f<0?-.5:.45);if(leg)add(side>0?12:11,.6);
  if(p>.62&&J.step>.55){J.step=0;J.sx=s*Math.min(1.4,p);J.sz=f*Math.min(1.4,p);J.sf=leg?(side>0?0:1):Math.abs(s)>.5?(s>0?1:0):J.n&1}}      // and a foot goes back to catch the weight
const _pq=new THREE.Quaternion(),_pr=new THREE.Quaternion(),_ps=new THREE.Quaternion(),_pe=new THREE.Euler(),_pa=[new THREE.Vector3(),new THREE.Vector3()],_pc=[0,0].map(()=>({h:new THREE.Quaternion(),k:new THREE.Quaternion(),f:new THREE.Quaternion(),h0:new THREE.Quaternion(),k0:new THREE.Quaternion()}));
function punchPose(m,dt,free,legs){
  const J=m.pj;if(!J?.on)return;const{x,v}=J;let most=0;
  for(let t=Math.min(dt,.1);t>1e-5;t-=.008){const h=Math.min(t,.008);for(let i=0;i<14;i++){v[i]+=(-SPR[i][0]*x[i]-SPR[i][1]*v[i])*h;x[i]+=v[i]*h}}
  J.step+=dt;for(let i=0;i<14;i++)most=Math.max(most,Math.abs(x[i])/PLIM[i],Math.abs(v[i])/PLIM[i]/20);if(most<.006&&J.step>.7){J.on=0;x.fill(0);v.fill(0);return}
  const o=i=>PLIM[i]*Math.tanh(x[i]/PLIM[i]),add=(b,X,Y,Z)=>{b.quaternion.premultiply(_pq.setFromEuler(_pe.set(X,Y,Z)))};
  add(m.up,o(0),o(1),o(2));add(m.head,o(3),o(4),o(5));
  if(free){const b=Math.max(0,o(13)),c=o(13);add(m.R,c*.7,0,-Math.abs(o(9))*.8);add(m.L,c*.7,0,Math.abs(o(10))*.8);m.Re.rotation.x-=b*.5+Math.abs(o(9))*.35;m.Le.rotation.x-=b*.5+Math.abs(o(10))*.35}
  if(!legs||_lv.set(0,1,0).applyQuaternion(m.hips.quaternion).y<.75)return;
  // the hips are pushed, the feet stay where they stand, and one steps back and in again
  const H=m.hips,F=m.ft,at=(S,to)=>{const q=_ps.copy(H.quaternion).multiply(m[S].quaternion);to.set(0,-THI,0).applyQuaternion(q);const ky=to.y;to.add(_lv.set(0,-ANK,0).applyQuaternion(q.multiply(m[S+'k'].quaternion))).add(_lv.copy(m[S].position).applyQuaternion(H.quaternion)).add(H.position);return ky+_lv.copy(m[S].position).applyQuaternion(H.quaternion).y+H.position.y};
  let low=9;for(let i=0;i<2;i++){const S=i?'LL':'LR',c=_pc[i];low=Math.min(low,at(S,_pa[i]));c.h.copy(m[S].quaternion);c.k.copy(m[S+'k'].quaternion);c.f.copy(H.quaternion).multiply(c.h).multiply(c.k).multiply(m[S+'f'].quaternion);legTo(m,i?'L':'R',_pa[i].x,_pa[i].y,_pa[i].z);c.h0.copy(m[S].quaternion);c.k0.copy(m[S+'k'].quaternion)}
  const k=ease(.14,.28,low),q=J.step/.62,st=q<1?pulse(0,.38,.58,1,q)*(1-(m.go||0))*k:0,up=q<1?(Math.max(0,Math.sin(clamp(q/.38,0,1)*Math.PI))+Math.max(0,Math.sin(clamp((q-.58)/.42,0,1)*Math.PI))*.6)*.06*(1-(m.go||0))*k:0;
  H.position.x+=(o(6)+(st?J.sx*st*.07:0))*k;H.position.z+=(o(7)+(st?J.sz*st*.08:0))*k;H.position.y-=Math.abs(o(8))*k+st*.025;
  for(let i=0;i<2;i++){const S=i?'LL':'LR',c=_pc[i],a=_pa[i],g=o(i?12:11)*k;if(st||up)if(i===J.sf){a.x+=J.sx*.15*st;a.z+=J.sz*.2*st;a.y+=up}
    a.y+=Math.abs(g)*.1;a.z-=Math.abs(g)*.16;legTo(m,i?'L':'R',a.x,a.y,a.z);m[S].quaternion.multiply(c.h0.invert()).multiply(c.h);m[S+'k'].quaternion.multiply(c.k0.invert()).multiply(c.k);
    _pr.copy(H.quaternion).multiply(m[S].quaternion).multiply(m[S+'k'].quaternion).invert();m[S+'f'].quaternion.copy(_pr.multiply(c.f))}}
// a new punch since the last picture? What I hit myself is shown at once, before the host has answered
function punchSeen(m,z,size){
  const L=z.lo;if(L&&L.pn!==m.ln){m.ln=L.pn;m.lt=performance.now();punch(m,L.pc,L.pp,size)}
  if(z.pn!==m.pn){const first=m.pn===undefined&&!(performance.now()-(z.pt0||0)<300);m.pn=z.pn;if(z.pn&&!first&&!(performance.now()-(m.lt||-1e9)<450))punch(m,z.pc,z.pp,size)}}
// ---- poses ----
const LIE_BACK={y:.17,hz:0,hx:-1.52,up:[-.05,0,0],head:[-.15,.3,0],R:[-.2,0,-1.1],L:[-.5,0,1.25],Re:-.3,Le:-.6,LR:[-.15,0,-.16],LL:[-.45,0,.2],LRk:.15,LLk:.7},
  SIT_UP={y:.2,hz:0,hx:-.35,up:[.55,.2,0],head:[.25,0,0],R:[.7,0,-.5],L:[-.9,0,.25],Re:-.2,Le:-.6,LR:[-1.25,0,-.15],LL:[-1.7,0,.15],LRk:.5,LLk:1.9},
  LIE_FRONT={y:.17,hz:0,hx:1.5,up:[-.05,0,0],head:[-.75,.45,0],R:[-2.5,0,-.4],L:[-2.2,0,.6],Re:-.8,Le:-.9,LR:[0,0,-.12],LL:[.05,0,.18],LRk:.15,LLk:.5},
  PUSH_UP={y:.36,hz:0,hx:1.15,up:[-.3,0,0],head:[-.8,0,0],R:[-1.25,0,-.25],L:[-1.25,0,.25],Re:-.4,Le:-.4,LR:[-.6,0,-.1],LL:[-.1,0,.1],LRk:1.5,LLk:.5},
  KNEEL_UP={y:.54,hz:0,hx:.2,up:[.4,0,0],head:[-.2,0,0],R:[-.8,0,-.2],L:[-.4,0,.25],Re:-.4,Le:-.7,LR:[.05,0,-.05],LL:[-1.65,0,.1],LRk:1.7,LLk:1.65};
const HIT_ARMS=['R','L','Re','Le'],HIT_TURNS=['up','head','R','L','LR','LL'],HIT_BENDS=['Re','Le','LRk','LLk'];
const poseNow=m=>{const q={y:m.hips.position.y,hz:m.hips.position.z,hx:m.hips.rotation.x};for(const n of HIT_TURNS){const r=m[n].rotation;q[n]=[r.x,r.y,r.z]}for(const n of HIT_BENDS)q[n]=m[n].rotation.x;return q};
function hitMix(m,A,B,w,arms){
  m.hips.position.y=lerp(A.y,B.y,w);m.hips.position.z=lerp(A.hz,B.hz,w);m.hips.rotation.x=lerp(A.hx,B.hx,w);
  for(const n of HIT_TURNS)if(arms||!HIT_ARMS.includes(n))m[n].rotation.set(lerp(A[n][0],B[n][0],w),lerp(A[n][1],B[n][1],w),lerp(A[n][2],B[n][2],w));
  for(const n of HIT_BENDS)if(arms||!HIT_ARMS.includes(n))m[n].rotation.x=lerp(A[n],B[n],w)}
// an arm or a leg that no longer works: it hangs, or drags
function woundPose(m,z,gun){
  const wd=z.wd||0;if(!wd)return;const mv=Math.min(1,z.v),ph=m.ph;
  if(gun&&wd&2&&!(wd&1)){                          // the gun goes over to the other hand
    const mir=q=>q.set(q.x,-q.y,-q.z,q.w);for(const[a,b]of[['R','L'],['Re','Le'],['Rh','Lh']]){const q=mir(m[a].quaternion.clone());m[a].quaternion.copy(mir(m[b].quaternion.clone()));m[b].quaternion.copy(q)}
    for(const w of m.wm)if(w&&w.visible){w.position.x*=-1;mir(w.quaternion)}}
  for(const[b,S,E,g]of[[1,'L','Le',1],[2,'R','Re',-1]])if(wd&b){const sw=Math.sin(ph+g)*.18*mv;m[S].rotation.set(.08+sw-m.up.rotation.x,0,g*.14);m[E].rotation.set(-.08,0,0);m.up.rotation.z-=g*.08}
  if((wd&12)&&!noLegs(z))limpPose(m,wd&4?1:-1,z.v)}
// no heel, knee, hand or head goes under the ground: lift the body by whatever the lowest one is short
const SOLES=[['LRf',0,-SOLE,-.07],['LRf',0,-SOLE,.17],['LLf',0,-SOLE,-.07],['LLf',0,-SOLE,.17]],JOINTS=[['LRk',0,0,0,.08],['LLk',0,0,0,.08],['Rh',0,-.05,0,.05],['Lh',0,-.05,0,.05],['head',0,.12,0,.13],['hips',0,0,0,.14],['up',0,.3,0,.14],['up',0,.3,.19,.03],['up',0,.3,-.19,.03]],_og=new THREE.Vector3(),_oq=new THREE.Quaternion(),_oe=new THREE.Euler();
function onGround(m){
  footing(m);m.g.updateMatrixWorld(true);m.onG=true;const k=m.g.scale.y;
  // a foot that would go under first folds its leg out of the way, whichever way lifts it, before the whole body is raised
  const under=(L,K)=>{let u=0;for(const z of[-.06,.17]){(K===m.LRk?m.LRf:m.LLf).localToWorld(_og.set(0,-SOLE,z));u=Math.max(u,floorAt(_og.x,_og.z,m.g.position.y)-_og.y)}K.localToWorld(_og.set(0,0,0));return Math.max(u,floorAt(_og.x,_og.z,m.g.position.y)+.08*k-_og.y)};
  for(const[L,K]of[[m.LR,m.LRk],[m.LL,m.LLk]]){
    let u=under(L,K);for(let i=0;i<14&&u>.01;i++){let best=null;for(const[a,b]of[[-.14,0],[.14,0],[0,.2],[0,-.2],[-.14,.25]]){const ka=K.rotation.x+b;if(ka<0||ka>2.4)continue;L.rotation.x+=a;K.rotation.x+=b;L.updateMatrixWorld(true);const v=under(L,K);if(v<u-.003){u=v;best=[a,b]}L.rotation.x-=a;K.rotation.x-=b}
      if(!best)break;L.rotation.x+=best[0];K.rotation.x+=best[1];L.updateMatrixWorld(true)}}
  footing(m);liftOut(m)}
function liftOut(m){m.g.updateMatrixWorld(true);const k=m.g.scale.y;let low=0;
  for(const[n,x,y,z,r=0]of SOLES.concat(JOINTS)){m[n].localToWorld(_og.set(x,y,z));low=Math.max(low,floorAt(_og.x,_og.z,m.g.position.y)+r*k-_og.y)}
  if(low>0&&low<1.2)m.hips.position.y+=low/k}
// what the blow does to them, over the top of whatever they were doing
function hitPose(m,z,gun){
  if(!z.rn)return;const a=hitAge(z),T=TYPES[z.t];
  if(z.rd&&a<downFor(z)){
    const back=z.rd===1,free=!gun||!back,base=poseNow(m),lie=back?LIE_BACK:LIE_FRONT,D=downFor(z),k=a*2.6/D;
    const flat={...base,up:[base.up[0],base.up[1],base.up[2]]};m.hips.rotation.y*=.3;m.hips.rotation.z*=.3;m.hips.position.x*=.3;
    let on=1;
    if(a<.42){on=(a/.42)**2;hitMix(m,flat,lie,on,free);if(!back){const b=Math.sin(on*Math.PI);m.LRk.rotation.x+=b;m.LLk.rotation.x+=b}}
    else if(noLegs(z)){on=1-ease(1,D,a);hitMix(m,base,lie,on,free)}
    else if(k<1.5){hitMix(m,lie,lie,0,free);m.head.rotation.y+=Math.sin(a*5)*.25*ease(.8,1.4,k)}
    else if(k<1.9){const w=ease(1.5,1.9,k);on=1-w*.7;hitMix(m,lie,back?SIT_UP:PUSH_UP,w,free)}
    else if(k<2.2){const w=ease(1.9,2.2,k);on=.3*(1-w);hitMix(m,back?SIT_UP:PUSH_UP,KNEEL_UP,w,free)}
    else{on=0;hitMix(m,KNEEL_UP,base,ease(2.2,2.6,k),free)}
    // on a slope the body lies along the ground, not through it
    const f=back?-1:1,s=Math.sin(z.yaw)*f*.8*T.s,c=Math.cos(z.yaw)*f*.8*T.s,y=m.g.position.y,hi=floorAt(z.x+s,z.z+c,y+.6),lo=floorAt(z.x-s,z.z-c,y+.6);
    if(Math.abs(hi-lo)<.9){const t=Math.atan2(hi-lo,1.6*T.s);m.hips.rotation.x-=f*t*on;m.hips.position.y+=((hi+lo)/2-y)/T.s*on}
    if(gun&&!back){m.g.updateMatrixWorld(true);m.up.worldToLocal(m.Rh.localToWorld(_og.set(0,-.06,0)));
      for(const w of m.wm)if(w&&w.visible){w.position.lerp(_og,on);w.quaternion.slerp(_oq.setFromEuler(_oe.set(-Math.PI/2,0,0)),on)}}
    onGround(m);
    if(a>.4&&m.thud!==z.rn){m.thud=z.rn;if(a<.7)sfx('thud',z.x,z.y+.2,z.z,{v:.5})}
    return}
  if(!z.rd&&z.rk>9)return stumblePose(m,z,a,gun);
  if(z.rd||a>.5||z.rk<4)return;      // a bullet: see punch()
  const e=(a<.07?a/.07:1-ease(.07,.5,a))*[1,1.15,1.1,1.1,1,1][z.rk-4]*(z.t===2?.45:1),side=z.rn%2?1:-1,p=z.rp,g=p===2||p===4?1:-1;
  if(p===1){m.head.rotation.x-=e*.85;m.head.rotation.z+=side*e*.3;m.up.rotation.x-=e*.18}
  else if(p===2||p===3){const S=g>0?m.L:m.R;S.rotation.x+=e*.8;S.rotation.z+=g*e*.9;m.up.rotation.y+=g*e*.5}
  else if(p>3){const L=g>0?m.LL:m.LR,K=g>0?m.LLk:m.LRk;L.rotation.x+=e*.45;K.rotation.x+=e*1.1;m.hips.position.y-=e*.13;m.up.rotation.z+=g*e*.25;m.up.rotation.x+=e*.25}
  if(z.rk===7){m.up.rotation.x+=e*.7;m.head.rotation.x+=e*.35;m.hips.position.z-=e*.16;if(!gun){m.R.rotation.x+=e*.8;m.L.rotation.x+=e*.8;m.Re.rotation.x-=e*1.2;m.Le.rotation.x-=e*1.2}}   // hands to the belly
  else if(z.rk===5||z.rk===6){m.head.rotation.z+=side*e*.55;m.head.rotation.y+=side*e*.7;m.up.rotation.z+=side*e*.35;m.up.rotation.y+=side*e*.3;m.hips.position.x+=side*e*.07}
  else if(z.rk===4){m.up.rotation.y+=side*e*.75;m.up.rotation.z+=side*e*.18;m.head.rotation.y+=side*e*.45;m.up.rotation.x-=e*.15}
  else if(p<2){m.up.rotation.x-=e*.3;m.up.rotation.y+=side*e*.3;m.hips.position.z-=e*(z.rk===3?.14:.06);if(!gun){m.R.rotation.z-=e*.45;m.L.rotation.z+=e*.45}}
}
// ---- a bad leg. g: 1 the left, -1 the right. Used for my survivor, friends, bandits and the dead
const limpOn=(ph,g)=>Math.max(0,-g*Math.sin(ph));      // how much of my weight is on the bad leg right now
function limpPose(m,g,v,hand){
  const go=m.go||0,on=limpOn(m.ph,g)**2*go,swing=limpOn(m.ph,-g)**2*go,still=1-go,F=m.ft,b=g>0?1:0,o=F[b],low=m.gait.low,h=m.hips;
  // it is held stiff and swung round, gives way when the weight comes on to it, and when I stand only the toes rest on the ground
  h.position.y-=(.03+.075*on+.02*still)*(1-low*.6);h.position.x-=g*(.045*on+.06*still);h.rotation.z+=g*(.07*swing-.05*on-.03*still);
  o.x+=g*(.07*swing+.05*still);o.z+=.1*still;o.y=lerp(o.y,Math.min(o.y,.1)+.03*swing,go);o.y+=still*(tipY(.3*(1-low))-SOLE);o.f=lerp(o.f*.45,.3*(1-low),still);o.a+=g*.2;
  legTo(m,'R',F[0].x,F[0].y,F[0].z);legTo(m,'L',F[1].x,F[1].y,F[1].z);
  // the whole body lurches over it
  m.up.rotation.z-=g*(.05+.26*on-.1*still);m.up.rotation.x+=.1+.2*on;m.head.rotation.z+=g*(.14*on);m.head.rotation.x+=.06*on;
  if(hand){const S=g>0?m.L:m.R,E=g>0?m.Le:m.Re;S.rotation.set(-.42-m.up.rotation.x*.5,0,g*.06);E.rotation.x=-.18}}      // a hand on the thigh
// ---- hitboxes for anyone on the ground (crawling, or knocked down): they follow the body as it is drawn
const HITBOX=[['head',[0,.06,0],'head',[0,.17,0],.14,1],['hips',[0,0,0],'up',[0,.18,0],.18,0],['up',[0,.18,0],'up',[0,.44,0],.2,0],
  ['R',0,'Re',0,.085,3],['Re',0,'Rh',[0,-.07,0],.075,3],['L',0,'Le',0,.085,2],['Le',0,'Lh',[0,-.07,0],.075,2],
  ['LR',0,'LRk',0,.115,5],['LRk',0,'LRk',[0,-SHIN-.04,0],.09,5],['LL',0,'LLk',0,.115,4],['LLk',0,'LLk',[0,-SHIN-.04,0],.09,4]],_ha=new THREE.Vector3(),_hb=new THREE.Vector3(),_hc=new THREE.Vector3();
const at_=(m,n,p,to)=>m[n].localToWorld(p?to.set(p[0],p[1],p[2]):to.set(0,0,0));
function bodyRay(z,m,o,d,max){                  // null, or where the ray first goes into the body
  _hc.set(z.x-o.x,z.y+.3-o.y,z.z-o.z);const along=_hc.dot(d);if(along<-2||along-2>max||_hc.lengthSq()-along*along>4)return null;
  m.g.updateMatrixWorld(true);const k=TYPES[z.t].s;let t=max,part=-1;
  for(const[a,p,b,q,r0,n]of HITBOX){at_(m,a,p,_ha);at_(m,b,q,_hb);const r=r0*k,steps=Math.ceil(_ha.distanceTo(_hb)/(r*.8))||1;
    for(let i=0;i<=steps;i++){_hc.copy(_ha).lerp(_hb,i/steps).sub(o);const tc=_hc.dot(d),off=_hc.lengthSq()-tc*tc;if(tc>0&&off<r*r){const in_=tc-Math.sqrt(r*r-off);if(in_<t){t=in_;part=n}}}}
  return part<0?null:{z,t,head:part===1,part}}
// where on a body lying down is nearest to (x,z): from the head back to the knees, for hitting with something held
function nearBody(z,x,y){
  if(!isDown(z)&&!(TYPES[z.t].low||!TYPES[z.t].gun&&noLegs(z)))return[z.x,z.z];
  const s=Math.sin(z.yaw),c=Math.cos(z.yaw),back=isDown(z)&&z.rd===1?-1:1,T=TYPES[z.t].s,a=isDown(z)?-.5:-1,b=isDown(z)?.6:.3;
  const k=clamp(((x-z.x)*s+(y-z.z)*c)*back,a*T,b*T)*back;return[z.x+s*k,z.z+c*k]}
