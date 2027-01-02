// ---------- animation: how survivors and zombies move. Models are in models.js ----------
const ease=(a,b,x)=>smooth(clamp((x-a)/(b-a),0,1)),pulse=(a,b,c,d,x)=>ease(a,b,x)*(1-ease(c,d,x)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const V=(x,y,z)=>new THREE.Vector3(x,y,z),BN=BONES.map(b=>b[0]);
// Legs are solved from the feet up: a foot on the ground stays where it was put down while the body passes over it,
// then it rolls off the toes and swings through. So nothing slides, whichever way and however fast I go
const SHIN=.485,TAU=Math.PI*2,ANK=.43,SOLE=.062,LEGMAX=(THI+ANK)*.9985;
const softMin=(a,b,e=.0003)=>(a+b-Math.sqrt((a-b)**2+e))/2;
// where the ankle is when the foot is tipped: over the ball with the heel up (f>0), over the heel with the toes up (f<0)
const tipY=f=>SOLE*Math.cos(f)+(f>0?.12:-.065)*Math.sin(f),tipZ=f=>f>0?.12-.12*Math.cos(f)+SOLE*Math.sin(f):-.065+.065*Math.cos(f)+SOLE*Math.sin(f);
const _lv=V(0,0,0),_lq0=new THREE.Quaternion();
// one leg so that the ankle is at x,y,z in the survivor's own space
function legTo(m,S,x,y,z){const H=m['L'+S],K=m['L'+S+'k'];_lv.set(x,y,z).sub(m.hips.position).applyQuaternion(_lq0.copy(m.hips.quaternion).invert()).sub(H.position);
  let d=Math.max(.2,_lv.length());const n=LEGMAX*.982,w=LEGMAX-n;if(d>n)d=n+w*(1-Math.exp((n-d)/w));const      // the last bit gives way softly, or the knee would pop straight
    b=Math.acos(clamp((d*d-THI*THI-ANK*ANK)/(2*THI*ANK),-1,1)),l=THI+ANK*Math.cos(b),o=-ANK*Math.sin(b),c=Math.asin(clamp(_lv.x/l,-.9,.9));
  H.rotation.set(wrap(Math.atan2(_lv.z,_lv.y)-Math.atan2(o,-l*Math.cos(c))),0,c);K.rotation.set(b,0,0)}
// the ground under each foot, seen from where I stand: one foot higher on a slope, a kerb or a step. The body itself glides up and down steps
function underfoot(m,s,a,dt){const g=m.g.position,G=m.gh??=[0,0,0],y=g.y;
  if(a.gy!==undefined&&dt&&!a.air&&Math.abs(y-a.gy)<.55&&a.key!==undefined){a.gs=(a.gs||0)+clamp(a.gy-y,-.55,.55);if(Math.abs(y-a.gy)<.045+dt*1.5)a.gs-=a.gy-y}else a.gs=0;a.gy=y;
  a.gs=clamp(a.gs*Math.exp(-dt*10),-.4,.4);g.y=y+a.gs;
  const near=!a.air&&m.ft&&Math.hypot(s.x-cam.position.x,s.z-cam.position.z)<40,k=1-Math.exp(-dt*18),S=Math.sin(s.face),C=Math.cos(s.face);
  for(let i=0;i<2;i++){const o=m.ft?.[i],h=near?floorAt(s.x+o.x*C+o.z*S,s.z-o.x*S+o.z*C,y+.25)-g.y:0;G[i]=lerp(G[i],Math.abs(h)<.42?h:0,k)}
  const t=near&&Math.abs(y-height(s.x,s.z))<.12?Math.atan2(height(s.x+S*.3,s.z+C*.3)-height(s.x-S*.3,s.z-C*.3),.6):0;G[2]=lerp(G[2],clamp(t,-.5,.5),k)}
function walk(m,v,dt,limp=0,rel=0,low=0){           // legs, hips and loose arm swing. rel: where I am going, seen from where I face. low: crouching, 0 to 1
  if(Math.abs(rel)>1.95)m.bk=true;else if(Math.abs(rel)<1.55)m.bk=false;const back=!!m.bk,way=v<.1?m.dr||0:back?wrap(rel+Math.PI):rel,tw=clamp(way,-.85,.85)*(v<.1?0:1);
  v=m.sv=dt&&m.sv!==undefined?lerp(m.sv,v,1-Math.exp(-dt*11)):v;m.tw=dt&&m.tw!==undefined?lerp(m.tw,tw,1-Math.exp(-dt*9)):tw;m.dr=dt&&m.dr!==undefined?m.dr+wrap(way-m.dr)*(1-Math.exp(-dt*9)):way;
  const run=clamp((v-2.3)/3.8,0,1)*(back?.3:1)*(1-low),k=clamp(v/2,0,1),going=v<.06?0:ease(.05,1,v),go=m.go=dt&&m.go!==undefined?lerp(m.go,going,1-Math.exp(-dt*(going>m.go?11:8))):going,still=1-go,T=m.tw,jog=ease(1.7,4,v)*(1-low);
  // D: how much of the stride a foot is down, A: half of how far the body goes in that time. The pace follows from the two
  const D=lerp(lerp(.61,.55,low),lerp(.35,.27,run),jog),A=clamp(.2+.13*v,.2,lerp(.43,.4,low))*(1-limp*.15),W=TAU*v*D/(2*A);
  if(v>=.06&&go<.12&&!m.off){m.off=true;const n=Math.round(m.ph/Math.PI-D);m.ph=(n+D)*Math.PI}else if(v<.06)m.off=false;      // setting off: one foot stays under me and the other one lifts
  m.ph+=dt*(v<.06?0:W)*(back?-1:1);const p=m.ph/TAU,s=Math.sin(m.ph),c=Math.cos(m.ph),c2=Math.cos(m.ph*2);m.gait={s,c2,k,run,D,low};
  const F=m.ft??=[{},{}],cw=Math.cos(m.dr),sw0=Math.sin(m.dr),off=Math.abs(wrap(m.dr-T)),wide=lerp(lerp(.085,.05,jog),.125,low)+Math.sin(off)*.05;
  for(let i=0;i<2;i++){const g=i?1:-1,o=F[i],u=((p+i*.5)%1+1)%1,a=i?A*(1-limp*.5):A,f0=lerp(-.3,-.12,Math.max(jog,low)),f1=lerp(.62,.85,jog)*(1-low*.25);let z,y,f;
    if(u<D){const q=u/D;f=f0*(1-ease(0,.2,q))+f1*Math.pow(ease(.45,1.12,q),1.25)*1.06;z=a*(1-2*q)+tipZ(f);y=tipY(f)}
    else{const q=(u-D)/(1-D),f2=f1*.995,z0=-a+tipZ(f2),z1=a+tipZ(f0),n=1-q,vq=2*a/D*(1-D),lift=lerp(.05+limp*-.03,lerp(.2,.36,run),jog)+low*.035;
      z=z0*(1+2*q)*n*n+z1*q*q*(3-2*q)-vq*.8*q*n*n+vq*.75*q*q*n;y=lerp(tipY(f2),tipY(f0),smooth(q))+lift*Math.sin(Math.PI*smooth(Math.pow(q,.82))*.5+Math.PI*Math.pow(q,.82)*.5);
      f=q<.25?lerp(f2,f2+.28+jog*.3,Math.sin(q/.25*Math.PI/2)):lerp(f2+.28+jog*.3,f0,ease(.25,.92,q))}
    // standing: feet a little apart and turned out, one just ahead. Crouched: the left foot well ahead and flat, the right one behind on its toes
    const sf=i?0:.78*low,sx=g*lerp(i?.105:.118,i?.14:.2,low),sz=lerp(i?.045:-.045,i?.25:-.2,low)+(i?0:tipZ(sf)*low),sy=tipY(sf),sa=g*lerp(i?.2:.34,i?.1:.3,low);
    z-=.08*jog;const gx=g*wide*Math.cos(T)+sw0*z,gz=-g*wide*Math.sin(T)+cw*z;
    o.f=lerp(f,sf,still)-(m.gh?.[2]||0);o.x=lerp(gx,sx,still);o.y=lerp(y,sy,still)+(m.gh?.[i]||0);o.z=lerp(gz,sz,still);o.a=lerp(T*.9+g*.07,sa,still);o.up=u<D?0:Math.sin((u-D)/(1-D)*Math.PI)}
  // the hips: up over the leg that carries when walking, lowest over it when running
  const mid=Math.cos((p-D/2)*TAU*2),bob=lerp(.014,-.036,jog)*go*(1-low*.5),sway=-Math.cos((p-D/2)*TAU)*lerp(.024,.01,jog)*go;
  const yaw=c*(.09+run*.06)*go*(1-low*.3),roll=Math.cos((p-D/2)*TAU)*.045*go*(1-run*.3),lean=((.02+run*.13)*k+low*.2)*(back?.4:1);
  const hx=sway*Math.cos(T)+.012*still*(1-low),hz=-sway*Math.sin(T)-.03*low-.02*jog*Math.cos(T);let hy=lerp(lerp(lerp(.94,.908,jog),.968,still),lerp(.67,.59,still),low)+mid*bob-limp*go*.05*Math.max(0,-s);
  m.hips.rotation.set(lean,yaw+T-.16*low*still,lerp(-roll,.02*(1-low),still));
  // a foot on its way down a kerb reaches for it, it does not pull the whole body down with it
  for(let i=0;i<2;i++){const o=F[i];const h=(i?1:-1)*.1,dx=o.x-hx-h*Math.cos(yaw+T),dz=o.z-hz+h*Math.sin(yaw+T);hy=softMin(hy,o.y+.022+o.up*go*.6-Math.min(0,m.gh?.[i]||0)*go*.5+Math.sqrt(Math.max(.05,LEGMAX*LEGMAX-dx*dx-dz*dz)))}
  m.hips.position.set(hx,hy,hz);legTo(m,'R',F[0].x,F[0].y,F[0].z);legTo(m,'L',F[1].x,F[1].y,F[1].z);
  // the chest turns against the hips and the head stays level
  const up=m.up.rotation,hd=m.head.rotation;
  up.set(.02+(.03+run*.15)*k+c2*(.012+run*.02)*go+low*.24,-yaw*2.1-T+.1*low*still,roll*.85);hd.set(-(.02+run*.22)*k-c2*(.01+run*.018)*go-low*.36,yaw*1.1,0);
  // arms swing against the legs, a little behind them, and the elbow folds as the hand comes forward
  const sw=Math.cos(m.ph-.3),B=k*(.4+jog*.08+run*.4)*(1-low*.55),el=(e)=>-(.22+k*.1+jog*.75+run*.5+low*.55)-Math.max(0,-e)*k*(.4+run*.3)+Math.max(0,e)*jog*.25;
  m.R.rotation.set(sw*B+.06-run*.12-low*.3,0,-.16+run*.03+Math.abs(s)*run*.06);m.L.rotation.set(-sw*B+.04-run*.12-low*.42,0,.15-run*.03-Math.abs(s)*run*.06);
  m.Re.rotation.set(el(sw),0,.1);m.Le.rotation.set(el(-sw),0,-.1);
  if(still){const q=still*(1-low),mix=(o,x,y,z)=>o.rotation.set(lerp(o.rotation.x,x,q),lerp(o.rotation.y,y,q),lerp(o.rotation.z,z,q));mix(m.up,.05,.05,-.045);mix(m.head,-.03,-.08,.02)}
  m.Rh.rotation.set(-.12,1.25,.08,'YXZ');m.Lh.rotation.set(-.12,-1.25,-.08,'YXZ')}
// last of all the ankles: a foot keeps the tilt the stride gave it against the ground, however the leg above it is bent. With a knee on
// the ground the foot lies stretched behind it, and it hangs loose when I lie down
const _fq=new THREE.Quaternion(),_fv=V(0,0,0);
function footing(m,loose=0){
  const up=_fv.set(0,1,0).applyQuaternion(m.hips.quaternion).y,lie=1-ease(.25,.7,up);
  for(let i=0;i<2;i++){const S=i?'LL':'LR',o=m.ft?.[i],K=m[S+'k'],B=m[S+'f'];_fq.copy(m.hips.quaternion).multiply(m[S].quaternion);
    const ky=m.hips.position.y+_fv.set(m[S].position.x,m[S].position.y,0).applyQuaternion(m.hips.quaternion).y+_fv.set(0,-THI,0).applyQuaternion(_fq).y;
    _fq.multiply(K.quaternion).invert();_fv.set(0,1,0).applyQuaternion(_fq);const sum=Math.atan2(-_fv.z,_fv.y),side=Math.atan2(_fv.x,Math.hypot(_fv.y,_fv.z));
    const kn=(1-ease(.17,.3,ky))*ease(.9,1.35,sum),flat=clamp((o?.f||0)+loose-sum,-.72,.95);
    B.rotation.set(lerp(lerp(flat,.95,kn),m.toe??.45,lie),(o?.a||0)*(1-lie)*(1-kn)-0,clamp(-side,-.4,.4)*(1-lie)*(1-kn))}}

// Nothing snaps. The new pose takes over at once and keeps moving, and what is left of the old one is carried as a small turn on
// every joint that dies away. It starts when I begin something else, and by itself whenever a joint would jump
const newPose=()=>({q:BN.map(()=>new THREE.Quaternion()),h:V(0,0,0),gp:V(0,0,0),gq:new THREE.Quaternion()});
const copyPose=(p,m)=>{BN.forEach((n,i)=>p.q[i].copy(m[n].quaternion));p.h.copy(m.hips.position);p.gp.copy(m.g.position);p.gq.copy(m.g.quaternion)};
const _bp=V(0,0,0),_bq=new THREE.Quaternion(),_bd=new THREE.Quaternion(),NB=BN.length,fade=(w,t)=>(1+w*t)*Math.exp(-w*t),turnBetween=(a,b)=>2*Math.acos(Math.min(1,Math.abs(a.dot(b))));
// the turn that takes b to a, as an axis times an angle
function turnVec(a,b,o,i){_bd.copy(b).invert().premultiply(a);const g=_bd.w<0?-1:1,l=Math.hypot(_bd.x,_bd.y,_bd.z),k=l<1e-5?2:2*Math.atan2(l,_bd.w*g)/l;o[i]=_bd.x*g*k;o[i+1]=_bd.y*g*k;o[i+2]=_bd.z*g*k;return l<1e-5?0:k*l}
function addTurn(q,o,i,k){const x=o[i]*k,y=o[i+1]*k,z=o[i+2]*k,l=Math.hypot(x,y,z);if(l<1e-4)return;const s=Math.sin(l/2)/l;q.premultiply(_bd.set(x*s,y*s,z*s,Math.cos(l/2)))}
const slower=x=>lerp(19,10,clamp(x/1.7,0,1));
function smoothPose(m,a,fresh,dt,fast,rate=0,floor=false){
  const L=a.last,G=a.goal??=BN.map(()=>new THREE.Quaternion()),O=a.turns??=new Float32Array(NB*3),t=a.ages??=new Float32Array(NB).fill(9),W=a.rates??=new Float32Array(NB),U=a.pace??=new Float32Array(NB),lim=fast?9:.13+9*dt;
  if(!L||!dt){a.last??=newPose();BN.forEach((n,i)=>G[i].copy(m[n].quaternion));a.gh=m.hips.position.clone();a.ho=V(0,0,0);a.ht=9;copyPose(a.last,m);return}
  let most=0;BN.forEach((n,i)=>{const q=m[n].quaternion,go=turnBetween(q,G[i]),jump=fresh||go>lim&&go>U[i]*dt*1.5+.1;U[i]=go/dt;G[i].copy(q);t[i]+=dt;if(jump){const x=turnVec(L.q[i],q,O,i*3);t[i]=Math.min(dt,.02);W[i]=rate||slower(x);most=Math.max(most,x)}});
  const h=m.hips.position,hj=fresh||h.distanceTo(a.gh)>(fast?9:.035+2.4*dt);a.gh.copy(h);a.ht+=dt;if(hj){a.ho.copy(L.h).sub(h);a.ht=Math.min(dt,.02);a.hw=rate||slower(Math.max(most,a.ho.length()*2.4))}
  if(fresh&&!rate){const w=a.hw;for(let i=0;i<NB;i++)W[i]=Math.min(W[i],w*1.25)}                 // the body arrives together
  BN.forEach((n,i)=>{if(t[i]<.9)addTurn(m[n].quaternion,O,i*3,fade(W[i],t[i]))});if(a.ht<.9)h.addScaledVector(a.ho,fade(a.hw,a.ht));
  if(m.onG){m.onG=false;liftOut(m)}
  else if(floor&&(a.ht<.5||Math.min(t[9],t[10],t[11],t[12])<.5)){m.g.updateMatrixWorld(true);let u=.008;for(const B of[m.LRf,m.LLf])for(const z of[-.07,.17])u=Math.max(u,m.g.position.y-B.localToWorld(_bp.set(0,-SOLE,z)).y);h.y+=(u-.008)/m.g.scale.y}}      // half way between two poses on the ground nothing goes under it either
// the weapon in the hands goes the same way, so that the hands stay on it. On its way to or from the back it swings round the shoulder
const _slq=new THREE.Quaternion();
// both hands are needed for something: a long gun goes over the shoulder meanwhile, and comes back the same way. k: 0 in the hands, 1 on the back
function slung(m,a,g,dt,away){
  const b=m.back?.find(q=>q.i===a.w);if(!b||a.draw>0){g.s=0;if(b?.rp){b.position.copy(b.rp);b.quaternion.copy(b.rq)}return 0}
  b.rp??=b.position.clone();b.rq??=b.quaternion.clone();if(away&&g.k<0&&!g.s)g.s=1;g.s=clamp((g.s||0)+(away?dt:-dt)/.38,0,1);
  if(!away){b.position.copy(b.rp);b.quaternion.copy(b.rq);return smooth(g.s)*(b.sp&&m.back.some(q=>q!==b&&q.visible&&q.sp===b.sp)?0:1)}
  if(b.sp&&m.back.some(q=>q!==b&&q.visible&&q.sp===b.sp))return 0;const k=smooth(g.s),c=Math.sin(k*Math.PI);b.visible=true;
  b.position.copy(g.p).lerp(b.rp,k);b.position.y+=c*.34;b.position.x-=c*(b.rp.x>.1?.06:.34);b.quaternion.copy(g.q).slerp(b.rq,k);return k}
function smoothGun(m,a,fresh,dt,fast,sling){
  let w=null,k=-1;for(let i=0;i<m.wm.length;i++)if(m.wm[i]?.visible){w=m.wm[i];k=i;break}
  const g=a.gun??={k:-1,p:V(0,0,0),q:new THREE.Quaternion(),gp:V(0,0,0),gq:new THREE.Quaternion(),o:V(0,0,0),r:new Float32Array(3),t:9,w:14};
  const back=sling&&m!==SV.vm?slung(m,a,g,dt,!w):0;if(!w&&back)return;
  if(!w||m===SV.vm||a.eye>.2){g.k=w?k:-1;if(w){g.p.copy(w.position);g.q.copy(w.quaternion);g.gp.copy(g.p);g.gq.copy(g.q)}g.t=9;return}
  if(g.k!==k){g.k=k;g.t=9}
  else if(fresh||!fast&&(w.position.distanceTo(g.gp)>.03+2*dt||turnBetween(w.quaternion,g.gq)>.13+9*dt)){g.o.copy(g.p).sub(w.position);const x=turnVec(g.q,w.quaternion,g.r,0);g.t=Math.min(dt,.02);g.w=fresh?a.hw*1.25:slower(x)}
  g.gp.copy(w.position);g.gq.copy(w.quaternion);if((g.t+=dt)<.9){const f=fade(g.w,g.t);w.position.addScaledVector(g.o,f);addTurn(w.quaternion,g.r,0,f)}g.p.copy(w.position);g.q.copy(w.quaternion);
  if(back>0){const b=m.back.find(q=>q.i===a.w),c=Math.sin(back*Math.PI);w.position.lerp(b.rp,back);w.position.y+=c*.34;w.position.x-=c*(b.rp.x>.1?.06:.34);w.quaternion.slerp(b.rq,back)}}
// what comes on top of the pose (wounds, blows, hands up) has to be there before it is smoothed
function onTop(m,f){const o=m.over;m.over=f;if(!f&&o)o()}
function blend(m,key,dt,fast=false){
  const a=m.a;onTop(m);const lies=a.pr>0&&m.sx&&proneOver(m,dt);if(m.sx){slideOver(m,dt);swimOver(m,dt);booOver(m,dt)}if(lies){key='lie';fast=false}else if(!(a.swk>0))m.toe=undefined;const fresh=a.key!==undefined&&a.key!==key;footing(m,(a.air||0)*.55);
  if(fresh){const big=/^(car|bed)/.test(key)||/^(car|bed)/.test(a.key);if(big&&a.last){const o=a.from??=newPose();o.gp.copy(a.last.gp);o.gq.copy(a.last.gq)}a.big=big;a.dur=big?.5:0;a.bt=0}a.key=key;
  smoothPose(m,a,fresh,dt,fast,a.big&&fresh?10:0,!a.air&&!/^(car|bed)/.test(key));if(m.wm)smoothGun(m,a,fresh,dt,fast||lies,!/^(car|bed)/.test(key)&&!m.rag&&!(a.rise>0));
  if(a.dur&&(a.bt+=dt)<a.dur){const o=a.from,k=smooth(a.bt/a.dur);
    if(a.big&&o.gp.distanceTo(m.g.position)<6){m.g.position.lerpVectors(o.gp,_bp.copy(m.g.position),k);m.g.position.y+=Math.sin(k*Math.PI)*.2;m.g.quaternion.copy(_bq.copy(o.gq).slerp(m.g.quaternion,k))}}else a.dur=0;
  copyPose(a.last,m);if(m.pj?.on&&m!==SV.vm)punchPose(m,dt,/^w/.test(key)&&!m.wm.some(w=>w?.visible),!a.air&&!/^(car|bed|rise)/.test(key))}
// for moves that place me somewhere else themselves, such as getting into a car: what is left of the old pose is seen from the new place
function poseInto(m,key,dt){const a=m.a,L=a.last,fresh=a.key!==undefined&&a.key!==key,g=m.g;footing(m);
  if(L&&(L.gp.distanceTo(g.position)>.5||turnBetween(L.gq,g.quaternion)>.6)){_bq.copy(g.quaternion).invert();L.h.applyQuaternion(L.gq).add(L.gp).sub(g.position).applyQuaternion(_bq);L.q[0].premultiply(L.gq).premultiply(_bq);if(L.h.distanceTo(m.hips.position)>1.3)L.h.copy(m.hips.position)}
  a.key=key;a.dur=0;smoothPose(m,a,fresh,dt,false);copyPose(a.last,m)}

// ---------- hands ----------
const _hq=new THREE.Quaternion(),PR=[-.75,-.8,-.25],PL=[.7,-.9,-.1];
// where the wrist must be for the palm to sit on a point of the weapon, in chest space
const onGun=(w,pt,q)=>{_hq.copy(w.quaternion).multiply(q);return V(...pt).applyMatrix4(w.matrix).sub(_gf.copy(PALM).applyQuaternion(_hq))};
function hand(m,S,t,w,q){reach(m,S,t,...(S==='R'?PR:PL));if(!w)return;_hq.copy(w.quaternion).multiply(q);_q1.copy(m[S].quaternion).multiply(m[S+'e'].quaternion).invert();m[S+'h'].quaternion.copy(_q1.multiply(_hq))}
function track(p,K){let i=0;while(i<K.length-2&&p>K[i+1][0])i++;return K[i][1].clone().lerp(K[i+1][1],ease(K[i][0],K[i+1][0],p))}

// ---------- guns: holding, recoil, pumping and reloading ----------
const BUTT={2:.38,3:.35,6:.02,7:.31,8:.42,9:.445};      // how far behind its own origin each one ends
const KICK=[0,.8,1.7,.55,0,0,.3,.4,1.9,2.4],WELL={1:[0,-.1,-.01],3:[0,-.11,.11],7:[0,-.18,.095]};
const setPart=(w,n,ax,v,vis=true)=>{const p=w.parts?.[n];if(p){p.position[ax]=v;p.visible=vis}};
function magMid(p){p.geometry.boundingBox||p.geometry.computeBoundingBox();const b=p.geometry.boundingBox;return[(b.min.x+b.max.x)/2,(b.min.y+b.max.y)/2,(b.min.z+b.max.z)/2]}
function gunPose(m,s,dt,v){
  const a=m.a,q=m.hold,p=s.pitch||0,i=s.w,w=m.wm[i],pis=i===1,run=clamp((v-4.6)/1.6,0,1);
  if(s.reN!==a.rn){a.rn=s.reN;a.rt=0}
  const T=WEP[i].re*(s.reK||1)*(s===me?1-level(0)*.03:1),rl=s.re?Math.min(1,(a.rt+=dt)/T):(a.rt=0),one=s.re&&s.reN>0;a.up=(a.up||0)+((one?1:0)-(a.up||0))*(1-Math.exp(-dt*12));
  const up=one?a.up:Math.max(a.up,s.re?pulse(0,.12,.86,1,rl):0),kick=Math.exp(-a.shot*13)*KICK[i],draw=a.draw;
  m.up.rotation.x=lerp(m.up.rotation.x,.05-m.hips.rotation.x*.9-p*.7,q)-kick*.07;m.up.rotation.y=lerp(m.up.rotation.y+.12,pis?0:.42,q);m.head.rotation.y=lerp(-.1,pis?0:-.38,q)*(1-up);m.head.rotation.x=lerp(m.head.rotation.x,-p*.25,q)+up*.22;
  const yaw=pis?lerp(.25,0,q):lerp(.95+run*.2,-.42,q),pt=pis?lerp(.95,-p*.25,q):lerp(.36-run*.6-m.a.cr*.42,-p*.28,q);
  w.position.set(pis?lerp(-.07,-.03,q):lerp(-.1,-.09,q),(pis?lerp(.2,.43,q):lerp(.27+run*.04+m.a.cr*.04,.4,q))-draw*.16,(pis?lerp(.3,.46,q):lerp(.17,.2,q))-kick*.05);
  if(a.cvk>0){const c=a.cvk*(1-q);w.position.lerp(_wq.set(-.08,pis?.24:.16,pis?.27:.25),c)}      // in cover the gun is held upright in front of the chest
  w.position.y=lerp(w.position.y,pis?.3:.28,up);w.position.z=lerp(w.position.z,pis?.32:.22,up);
  const cvk=(a.cvk||0)*(1-q)*(1-up);const eye=a.eye=(a.eye||0)+((s.ads&&!s.re?1:0)-(a.eye||0))*(1-Math.exp(-dt*12));
  // the weapon rides with the step when it is not being aimed
  const G0=m.gait,loose=(1-q*.85)*(1-up)*G0.k;w.position.y+=G0.c2*(.008+G0.run*.022)*loose;w.position.x+=G0.s*(.008+G0.run*.022)*loose;w.position.z+=G0.s*.012*loose;
  w.rotation.set(lerp(pt,pis?-.2:-.05,up)-kick*.11+draw*.7+G0.c2*G0.run*.07*loose,lerp(yaw,pis?.15:-.3,up),(pis?0:lerp(.25,0,q))+(i===6?0:up*.55),'YXZ');
  if(cvk>0){w.rotation.x=lerp(w.rotation.x,-1.2,cvk);w.rotation.y=lerp(w.rotation.y,.25,cvk);w.rotation.z=lerp(w.rotation.z,0,cvk)}
  // long guns and the bow: stand bladed, with the butt in the right shoulder (the bow hand drawn to the cheek)
  const sh=pis?0:q*(1-up);
  if(sh>0){const bow=i===6,psi=bow?.8:.62,L=BUTT[i],el=p*.28,sx=Math.sin(psi),sz=Math.cos(psi),push=L-kick*.04;
    w.position.lerp(_wq.set((bow?-.12:-.165)+sx*push,(bow?.53:.455)+eye*(bow?.02:.035)+el*L-draw*.16,.06+sz*push),sh);
    w.rotation.x=lerp(w.rotation.x,-el-kick*.11+draw*.7,sh);w.rotation.y=lerp(w.rotation.y,psi,sh);w.rotation.z=lerp(w.rotation.z,bow?.25*(1-eye):0,sh);
    m.up.rotation.y=lerp(m.up.rotation.y,-psi,sh);m.head.rotation.y=lerp(m.head.rotation.y,psi*.95,sh)}
  // down the sights: the gun up to the eye, the head down to meet it
  a.cu=lerp(a.cu||0,s.cu||0,1-Math.exp(-dt*12));w.position.y+=eye*(pis?.15:0)+a.cu*q;m.head.rotation.z+=eye*(pis?0:.42);m.head.rotation.x+=eye*(pis?.02:.24);w.updateMatrix();
  const G=GRIP[i];let gr=G[0],gl=G[1];const ql=pis?HOLD.LP:HOLD.L;
  if(i===6){const pull=q*(a.shot<.3?0:1);gr=[0,0,lerp(.15,.02,pull)];if(a.shot<.18)gr=[0,.02,-.04]}
  if(i===2&&!s.re){const pp=pulse(.16,.3,.34,.5,a.shot)*.1;gl=[G[1][0],G[1][1],G[1][2]-pp];setPart(w,'pump','z',-pp)}else if(i===2)setPart(w,'pump','z',0);
  if(i===1)setPart(w,'slide','z',a.shot<.09||(s.re&&rl>.86&&rl<.94)?-.04:0);
  if(sh>0&&i!==6)gl=[gl[0],gl[1],lerp(gl[2],Math.min(gl[2],.25),sh)];
  let tr=onGun(w,gr,HOLD.R),tl=onGun(w,gl,ql);
  const mag=w.parts?.mag,bolt=i===8||i===9;
  // working the bolt after a shot
  if(bolt){const on=pulse(.22,.36,.72,.86,a.shot),back=pulse(.36,.48,.56,.68,a.shot);if(on&&!s.re)tr.lerp(onGun(w,[-.04,.08,-.05-back*.08],HOLD.R),on);setPart(w,'bolt','z',-back*.08)}
  const bare=(s.md??me.mods[i])&NOMAG;if(mag){mag.visible=!bare;mag.position.y=0}
  if(s.re&&!one&&mag){                        // a magazine out, to the pouch, a fresh one in
    const W=V(...(WELL[i]||magMid(mag))),well=W.clone().applyMatrix4(w.matrix),low=V(W.x,W.y-.17,W.z).applyMatrix4(w.matrix),off=PALM.clone().applyQuaternion(_hq.copy(w.quaternion).multiply(ql)),top=[0,.09,W.z],topB=[0,.09,W.z-.09];
    const palm=track(rl,[[0,tl.clone().add(off)],[.13,well],[.26,low],[.4,V(.36,.04,.2)],[.5,V(.18,-.08,.1)],[.6,V(.34,.06,.22)],[.73,low],[.8,well],[1,well]]);
    tl=rl<.8?palm.clone().sub(off):track(rl,[[.8,well.clone().sub(off)],[.86,onGun(w,top,ql)],[.93,onGun(w,topB,ql)],[1,tl]]);
    const loose=rl>.13&&rl<.8;mag.visible=!loose&&!(bare&&rl<.8);
    if(loose&&(rl<.47&&!bare||rl>.53)){const o=prop(m,'mag'+i,'mag'+i,1,mag);o.quaternion.copy(w.quaternion);o.position.copy(palm).sub(W.applyQuaternion(w.quaternion))}
    if(i!==1)setPart(w,'bolt','z',-.07*pulse(.85,.9,.93,.98,rl))}
  else if(one){                               // one round at a time: to the pocket, to the gun, pushed home
    const sh=i===2,S=sh?'L':'R',port=V(...(sh?[0,-.05,.09]:[0,.085,-.01])).applyMatrix4(w.matrix),pocket=V(sh?.22:-.24,-.06,.13),out=V(sh?.3:-.36,.14,.24),q=sh?ql:HOLD.R,off=V(sh?-PINCH.x:PINCH.x,PINCH.y,PINCH.z).applyQuaternion(_hq.copy(w.quaternion).multiply(q));
    const over=port.clone().add(V(0,.07,0)),home=(sh?tl:tr).clone().add(off),palm=track(rl,[[0,port],[.25,pocket],[.4,pocket],[.6,out],[.76,over],[.86,port],[1,port]]);
    const hp=palm.clone().sub(off);if(sh)tl=hp;else tr=hp;
    if(rl>.34&&rl<.86){const o=prop(m,'rnd',roundOf(i));o.quaternion.copy(w.quaternion).multiply(_rq.setFromAxisAngle(_ax.set(1,0,0),Math.PI/2));o.position.copy(palm)}
    m.head.rotation.x+=.1*up;
    if(bolt){const first=a.rn0===undefined;if(first)a.rn0=s.reN;const opening=s.reN===a.rn0&&rl<.22,closing=s.reN===1&&rl>.86;
      const b=opening?ease(.04,.18,rl):closing?1-ease(.88,.98,rl):1;setPart(w,'bolt','z',-.09*b);if(opening||closing)tr=onGun(w,[-.04,.08,-.05-b*.09],HOLD.R)}
    if(i===2)setPart(w,'pump','z',s.reN===1?-.1*pulse(.86,.92,.94,1,rl):0)}
  if(!one)a.rn0=undefined;
  // half side on while reloading, so the hands show from behind
  const side=up*(1-G0.k)*(one&&bolt?-1.2:1);m.hips.rotation.y+=.45*side;m.up.rotation.y+=.2*side;
  if(i===6){if(s.re){tr=track(rl,[[0,tr],[.38,V(-.15,.56,-.08)],[.52,V(-.15,.58,-.09)],[1,tr]]);setPart(w,'arrow','z',0,rl>.5)}else setPart(w,'arrow','z',q*(a.shot<.3?0:1)*-.1,a.shot>.3)}
  hand(m,'R',tr,w,HOLD.R);hand(m,'L',tl,w,ql)}

// ---------- axe, knife and bat ----------
// The weapon is placed in chest space (x: my left, y: up, z: forward) and the hands go to its handle.
// A pose is [right hand, which way the handle points from it, which way the edge faces]; a swing adds [chest lean, chest twist].
// gy: where each hand sits on the handle, measured along the model. two: both hands on it when ready to fight
const CARRY={
  14:{gy:[-.12,-.31],two:1,rest:[[-.28,-.09,.09],[-.16,-.5,.85],[0,-.87,-.5]],guard:[[-.1,.2,.3],[-.5,.82,.28],[.2,-.2,.96]]},
  4:{gy:[-.012],rest:[[-.25,-.1,.07],[0,-.2,.98],[0,-.98,-.2]],guard:[[-.15,.17,.3],[.1,.42,.9],[0,-.9,.42]]},
  5:{gy:[-.24,-.33],two:1,rest:[[-.2,.2,.23],[-.06,.74,-.67],[0,.67,.74]],guard:[[-.14,.19,.3],[-.45,.86,.24],[.2,-.2,.96]]}};
const SLASH=[                                 // wound up, struck, followed through
  [[-.3,.22,.02],[-.75,.15,-.65],[-.65,0,.75],-.05,-.75],[[-.04,.18,.47],[.25,0,.97],[.97,0,-.25],.16,.2],[[.07,.16,.42],[.7,0,.71],[.71,0,-.7],.18,.4]];
const DIAG=[
  [[-.3,.43,.02],[-.35,.62,-.7],[-.3,.65,.7],-.14,-.6],[[-.03,.13,.47],[.35,-.18,.92],[.55,-.8,-.36],.34,.28],[[.11,0,.35],[.75,-.48,.45],[0,-.7,-.72],.42,.52]];
const SWING={
  14:[[[[-.1,.6,.08],[-.1,.55,-.83],[0,.83,.55],-.24,-.18],[[-.05,.15,.46],[0,-.22,.975],[0,-.975,-.22],.46,.06],[[-.03,0,.4],[0,-.62,.78],[0,-.78,-.62],.54,.08]],DIAG],
  4:[[[[-.27,.12,.03],[.05,.05,1],[0,-1,0],0,-.4],[[-.06,.22,.53],[0,0,1],[0,-1,0],.14,.38],[[-.06,.21,.51],[0,0,1],[0,-1,0],.14,.36]],
     [[[-.36,.36,.16],[-.5,.4,.77],[.6,-.6,.52],-.05,-.45],[[0,.19,.47],[.55,-.1,.83],[.6,-.6,-.52],.14,.22],[[.17,.08,.33],[.92,-.2,.34],[.2,-.8,-.56],.18,.5]]],
  5:[SLASH,DIAG]};
// machete: one hand, quick cuts, forehand then backhand
CARRY[10]={gy:[0,0],rest:[[-.27,.02,.08],[-.08,-.62,.78],[0,-.78,-.62]],guard:[[-.22,.22,.24],[.35,.8,.48],[0,-.5,.87]]};
SWING[10]=[[[[-.4,.52,.04],[-.5,.72,-.48],[.3,.55,.78],-.14,-.7],[[-.08,.24,.52],[.42,-.12,.9],[.6,-.78,-.2],.2,.25],[[.15,.04,.3],[.8,-.52,.3],[-.1,-.75,-.65],.34,.6]],
  [[[.1,.5,.24],[.78,.62,-.08],[-.3,.45,.84],-.1,.55],[[-.12,.25,.52],[-.28,-.08,.96],[-.82,-.56,-.1],.18,-.15],[[-.43,.08,.2],[-.86,-.4,.3],[0,-.6,-.8],.26,-.55]]];
CARRY[13]=CARRY[4];SWING[13]=[SWING[4][0]];   // screwdriver: held like the knife, but it only stabs
// sledgehammer: carried on the shoulder, both hands for the blow. [0] sweeps across (even swings), [1] comes down overhead (odd)
CARRY[11]={gy:[-.1,-.3],two:1,rest:[[-.19,.2,.25],[-.08,.74,-.67],[0,.67,.74]],guard:[[-.08,.2,.31],[.45,.85,.27],[0,-.3,.95]]};
SWING[11]=[[[[-.3,.2,.08],[-.8,.16,-.58],[-.58,0,.8],-.06,-.85],[[-.04,.16,.46],[.22,0,.975],[.975,0,-.22],.2,.22],[[.12,.16,.34],[.85,-.05,.52],[.52,0,-.85],.24,.6]],
  [[[-.08,.7,.06],[0,.12,-.99],[0,.99,.12],-.32,-.16],[[-.04,.14,.46],[0,-.48,.88],[0,-.88,-.48],.52,.06],[[-.03,.03,.4],[0,-.74,.67],[0,-.67,-.74],.6,.08]]];
// spear: carried upright, levelled when ready, drawn back and driven straight out
CARRY[12]={gy:[-.05,.34],two:1,rest:[[-.29,.08,.14],[-.05,.96,.28],[0,-.28,.96]],guard:[[-.23,.1,.07],[.14,.09,.99],[0,-1,.09]]};
SWING[12]=[[[[-.27,.13,-.16],[.16,.05,.99],[0,-1,.05],-.1,-.6],[[-.08,.23,.44],[.02,0,1],[0,-1,0],.3,.12],[[-.09,.22,.4],[.02,0,1],[0,-1,0],.24,.1]]];
const CHOP=SLASH;                             // into a tree trunk: level, from the side
const _f=V(0,0,0),_x=V(0,0,0),_y=V(0,0,0),_z=V(0,0,0),_rm=new THREE.Matrix4(),_rq=new THREE.Quaternion(),_wq=V(0,0,0),_ax=V(0,0,0);
// close a hand round a handle: G is where the palm goes, d runs towards the head. The wrist follows the forearm
function gripHand(m,S,G,d,pole){
  const el=S+'e',right=S==='R';_ax.copy(d).multiplyScalar(right?-1:1);
  _f.copy(G).sub(m[S].position).normalize();
  for(let n=0;n<2;n++){
    _x.copy(_ax);_y.copy(_f).addScaledVector(_x,-_f.dot(_x));if(_y.lengthSq()<.01)_y.set(0,0,1).addScaledVector(_x,-_x.z);_y.normalize().negate();_z.crossVectors(_x,_y);
    _rq.setFromRotationMatrix(_rm.makeBasis(_x,_y,_z));_wq.copy(G).sub(_gf.copy(PALM).applyQuaternion(_rq));reach(m,S,_wq,...pole);
    _f.set(0,-1,0).applyQuaternion(_hq.copy(m[S].quaternion).multiply(m[el].quaternion))}
  m[S+'h'].quaternion.copy(_hq.copy(m[S].quaternion).multiply(m[el].quaternion).invert().multiply(_rq))}
const mix3=(a,b,k)=>V(lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k));
const poseMix=(A,B,k)=>[0,1,2].map(i=>mix3(A[i],B[i],k).toArray()).concat([lerp(A[3]||0,B[3]||0,k),lerp(A[4]||0,B[4]||0,k)]);
function meleePose(m,s){
  const a=m.a,C=CARRY[s.w],w=m.wm[s.w],gt=m.gait,ready=Math.max(m.hold,a.cr*.8);
  const idle=poseMix(C.rest,C.guard,ready),loose=1-ready,swung=m.R.rotation.x*loose;
  idle[0][2]-=swung*.22;idle[0][1]+=Math.abs(swung)*.05+gt.run*.1*loose*(s.w===5?.3:1);
  let P=idle,k=0,wind=0;
  if(s.swing){const q=1-s.swing,S=a.chop?CHOP:SWING[s.w][(s.w===11?s.ml:a.n)%SWING[s.w].length];   // the host hits by the same odd and even for the sledgehammer
    const K=[[0,idle],[.26,S[0]],[.44,S[1]],[.6,S[2]],[1,idle]];let i=0;while(i<3&&q>K[i+1][0])i++;
    P=poseMix(K[i][1],K[i+1][1],ease(K[i][0],K[i+1][0],q));
    wind=pulse(0,.26,.26,.44,q);k=ease(.26,.44,q)*(1-ease(.62,1,q))}
  const[g,dd,bb,lean,tw]=P,G=V(...g),d=V(...dd).normalize(),e=V(...bb);e.addScaledVector(d,-e.dot(d)).normalize();
  w.quaternion.setFromRotationMatrix(_rm.makeBasis(_x.crossVectors(d,e),d,e));w.position.copy(G).addScaledVector(d,-C.gy[0]);
  gripHand(m,'R',G,d,PR);
  const both=C.two?Math.max(ready,ease(0,.12,1-s.swing)*(s.swing?1:0)):0;
  if(both>.01){const q0=[m.L.quaternion.clone(),m.Le.quaternion.clone(),m.Lh.quaternion.clone()];gripHand(m,'L',G.clone().addScaledVector(d,s.w===12?clamp(.39-(G.z-.07)*.75,.1,.39):C.gy[1]-C.gy[0]),d,PL);   // the spear slides through the front hand
    ['L','Le','Lh'].forEach((n,i)=>m[n].quaternion.copy(_q1.copy(q0[i]).slerp(m[n].quaternion,both)))}
  else if(s.w===4&&(ready>.01||s.swing)){const q0=[m.L.quaternion.clone(),m.Le.quaternion.clone(),m.Lh.quaternion.clone()];reach(m,'L',V(.12,.17,.27),...PL);const o=Math.max(ready,s.swing?1:0);
    ['L','Le','Lh'].forEach((n,i)=>m[n].quaternion.copy(_q1.copy(q0[i]).slerp(m[n].quaternion,o)))}
  // the body goes with it: weight back to wind up, then a step into the blow with the hips leading
  m.up.rotation.x+=lean;m.up.rotation.y+=tw*.75;m.hips.rotation.y+=tw*.25;m.head.rotation.y-=tw*.85;m.head.rotation.x-=lean*.6;
  if(s.swing){const push=s.w===12?2:1,sink=s.w===11&&s.ml&1?2:1;m.hips.position.z+=(k*.11-wind*.05)*push;m.hips.position.y-=(k*.08+wind*.02)*sink;
    m.LL.rotation.x-=k*.55;m.LLk.rotation.x+=k*.55;m.LR.rotation.x+=k*.28-wind*.12;m.LRk.rotation.x+=wind*.28+k*.1}}

// ---------- kneeling and small jobs with the hands ----------
const hideArms=m=>{for(const w of m.wm)w.visible=false};
function kneel(m,s,t){m.hips.position.set(0,.56,0);m.hips.rotation.set(0,m.hips.rotation.y*.3,0);if(m.ft)m.ft[0].f=m.ft[1].f=m.ft[0].a=m.ft[1].a=0;m.up.rotation.set(.55,0,0);m.LR.rotation.set(-1.5,0,0);m.LRk.rotation.x=1.55;m.LL.rotation.set(.05,0,0);m.LLk.rotation.x=1.6;m.head.rotation.set(.1,0,0);hideArms(m);
  if(s.rv){const d=Math.pow(Math.max(0,Math.sin(t*10.5)),2);m.up.rotation.x+=d*.14;hand(m,'R',V(-.035,.02-d*.09,.43));hand(m,'L',V(.035,.04-d*.09,.43))}      // pressing on the chest
  else if(s.se){m.head.rotation.set(.22,Math.sin(t*2.1)*.2,0);m.up.rotation.y=Math.sin(t*2.6)*.1;hand(m,'R',V(-.13+Math.sin(t*7)*.08,.02+Math.sin(t*5.3)*.06,.38+Math.cos(t*7)*.09));hand(m,'L',V(.13+Math.sin(t*6.1+2)*.08,.04+Math.sin(t*4.4+1)*.06,.36+Math.cos(t*6.1+2)*.09))}
  else{hand(m,'R',V(-.08+Math.cos(t*3)*.05,.08,.42+Math.sin(t*3)*.05));hand(m,'L',V(.16,.02,.3))}m.Rh.rotation.set(.3,1.2,0);m.Lh.rotation.set(.3,-1.2,0)}
function handJob(m,k,t,jt=9){hideArms(m);
  if(k!==7&&k!==11){const sh=Math.sin(t*.9);m.hips.position.x+=sh*.018;m.hips.rotation.z-=sh*.02;m.up.rotation.z+=sh*.025;m.up.rotation.x+=Math.sin(t*1.7)*.014}
  if(k===7||k===11){kneel(m,{},t);const c=t*6,x=k===11?.1:0,y=k===11?-.08:.08,z=k===11?.3:.45;hand(m,'R',V(x-.08+Math.cos(c)*.06,y+Math.sin(c)*.06,z));hand(m,'L',V(x+.09,y+.02,z));return}   // treating a friend, or splinting my own leg
  if(k===1){bandage(m,t,jt);return}
  if((k===2||k===3)&&m.uk&&m.uk!=='pills'&&m.uk!=='pain'){consumeAnim(m,m.uk,t,jt);return}
  if(k===2){const b=Math.pow(Math.abs(Math.sin(t*4.5)),3);m.head.rotation.x=.06+b*.08;hand(m,'R',V(-.05,.47+b*.05,.2));m.Rh.rotation.set(-.4,1,0)}
  if(k===3){m.head.rotation.x=-.32;m.up.rotation.x-=.08;hand(m,'R',V(-.07,.53+Math.sin(t*8)*.008,.18));m.Rh.rotation.set(-.9,1,0)}
  if(k===6&&jt<.45){const f=ease(.2,.45,jt);m.up.rotation.x+=.05;hand(m,'R',V(lerp(-.08,-.3,f),.3,lerp(.5,.26,f)));hand(m,'L',V(.18,.1,.2));return}      // pulling the door open
  if(k===6){m.head.rotation.set(Math.sin(t*1.7)*.12,Math.sin(t*2.1)*.22,0);m.up.rotation.x+=.14;hand(m,'R',V(-.15+Math.sin(t*6.3)*.07,.3+Math.sin(t*3.9)*.13,.42+Math.cos(t*6.3)*.08));hand(m,'L',V(.15+Math.sin(t*5.4+2)*.07,.26+Math.sin(t*3.1+1)*.13,.4+Math.cos(t*5.4+2)*.08))}   // going through a cupboard
  if(k===8){m.up.rotation.x+=.12;m.head.rotation.set(.42,.12*Math.sin(t*1.3),0);hand(m,'L',V(.08,.12,.28));hand(m,'R',V(-.07+Math.sin(t*4)*.04,.15+Math.sin(t*5.5)*.03,.3))}   // looking in my backpack
  if(k===9)m.up.rotation.x+=.24;   // at the workbench
  if(k===12){m.up.rotation.x+=.36;m.head.rotation.x=.2;hand(m,'R',V(-.13,.08+Math.sin(t*3)*.04,.48));hand(m,'L',V(.13,.08+Math.cos(t*2.6)*.04,.48))}   // sorting the storage chest
  if(k===13){m.head.rotation.set(.04,0,.08);hand(m,'R',V(-.1,.36+Math.sin(t*5)*.01,.46));hand(m,'L',V(.12,.08,.2))}   // turning the radio dial
  if(k===3)holdProp(m,'pills',.6);
  if(k===5)hammerAt(m,t,V(.04,.2,.47));
  if(k===9){m.head.rotation.x=.34;hammerAt(m,t,V(.02,.08,.46))}
  if(k===14){m.head.rotation.set(.06,Math.sin(t*.8)*.08,0);const o=Math.sin(t*2.2);hand(m,'R',V(-.12,.2+o*.02,.42+o*.03));m.Rh.rotation.set(-.2,1.5,0);setAt(prop(m,'coins','coins'),-.1,.25+o*.02,.48+o*.03);hand(m,'L',V(.24,.02,.14))}}   // trading: coins held out

// a hammer in the right hand, driving a nail at P (chest space); the other hand steadies the work. Chips fly on each blow
const _hm=V(0,0,0),CHIP=lin('#a8854f');
function hammerAt(m,t,P){
  const ph=(t%.62)/.62,up=ph<.72?ease(0,.6,ph):1-ease(.72,.92,ph);          // lifted, held, brought down fast
  const d=V(0,lerp(-.12,.92,up),lerp(1,.28,up)).normalize(),G=V(P.x-.09,P.y+.02+up*.17,P.z-.17-up*.05),o=prop(m,'hammer','hammer');
  o.position.copy(G).addScaledVector(d,.02);o.quaternion.setFromUnitVectors(UP,d);gripHand(m,'R',G.clone(),d,PR);
  setAt(prop(m,'nail','nail'),P.x-.09,P.y-.04,P.z+.005,V(0,.25,-1).normalize());reach(m,'L',V(P.x+.06,P.y-.07,P.z-.05),...PL);
  if(ph<(m.hp??0)){m.g.updateMatrixWorld(true);m.up.localToWorld(_hm.set(P.x-.09,P.y-.04,P.z));for(let i=0;i<5;i++)bit(_hm.x,_hm.y,_hm.z,rand(-1,1),rand(.5,2),rand(-1,1),rand(.01,.025),rand(.25,.45),CHIP)}m.hp=ph}

// ---------- bandaging, eating and drinking: big enough to read from behind ----------
// things I hold that are not in one hand: a bandage roll and its loose end, cans, bottles, a spoon. They live in chest space
const PROPS={
  // true to size (a hair over, so they can be seen): 12 gauge, 9 mm, 5.56 and 7.62
  shell:()=>new Build().cyl(0,.006,0,.0108,.0108,.054,'#c2362a',10).cyl(0,-.027,0,.0112,.0112,.014,'#d0a044',10).cyl(0,-.0345,0,.0122,.0122,.002,'#b08a36',10),
  rd9:()=>new Build().cyl(0,-.004,0,.0056,.0058,.022,'#d0a044',8).cyl(0,.012,0,.002,.0052,.011,'#a8653a',8),
  rd5:()=>new Build().cyl(0,-.009,0,.0052,.0055,.044,'#d0a044',8).cyl(0,.016,0,.0034,.0052,.006,'#d0a044',8).cyl(0,.0265,0,.0008,.0032,.017,'#a8653a',8),
  rd7:()=>new Build().cyl(0,-.011,0,.0062,.0066,.054,'#d0a044',8).cyl(0,.0195,0,.0044,.0062,.007,'#d0a044',8).cyl(0,.0325,0,.001,.0042,.021,'#a8653a',8),
  box:()=>new Build().box(0,0,0,.035,.12,.07,'#33352d'),
  roll:()=>new Build().cyl(0,0,0,.045,.045,.07,'#e4dfd0',12).cyl(0,0,0,.016,.016,.074,'#a89f8a',8),
  tail:()=>new Build().box(0,0,0,.006,1,.055,'#e4dfd0'),
  lid:()=>new Build().cyl(0,0,0,.052,.052,.006,'#c3c7c4',12),
  part:()=>new Build().cyl(0,0,0,.06,.06,.06,'#5a6064',10).cyl(0,.036,0,.03,.04,.014,'#b9bec0',10).box(.062,-.012,0,.05,.018,.04,'#3d4245'),
  screw:()=>new Build().cyl(0,0,0,.008,.008,.035,'#c3cbce',6).cyl(0,.021,0,.015,.015,.008,'#c9a23c',6),
  hammer:()=>new Build().cyl(0,.05,0,.014,.016,.24,'#8a6a48',8).box(0,.175,.006,.036,.04,.11,'#4a4f52').box(0,.175,-.055,.03,.02,.03,'#b9bec0'),
  nail:()=>new Build().cyl(0,0,0,.004,.004,.06,'#b9bec0',6).cyl(0,.032,0,.011,.011,.006,'#b9bec0',8),
  pan:()=>new Build().cyl(0,0,0,.1,.085,.035,'#26282a',14).cyl(0,.019,0,.086,.086,.004,'#3a3d40',14).box(0,.004,-.17,.026,.016,.16,'#17191b'),
  map:()=>{const b=new Build().box(0,0,0,.36,.005,.26,'#cdbf94');for(const[x,z,w,d,r,c]of[[-.02,.02,.34,.008,.35,'#6d5b44'],[.05,-.03,.008,.22,.2,'#6d5b44'],[-.09,.05,.07,.06,0,'#7f9163'],[.1,.06,.09,.07,.4,'#7f9163'],[-.1,-.07,.08,.04,0,'#6f93a8'],[.02,.01,.02,.02,0,'#a8341f']])b.box(x,.004,z,w,.002,d,c,r);b.box(-.06,.004,0,.003,.002,.26,'#a8976c');b.box(.06,.004,0,.003,.002,.26,'#a8976c');return b},
  coins:()=>new Build().cyl(0,0,0,.022,.022,.012,'#d0a044',10).cyl(.014,.012,.006,.022,.022,.012,'#c9a23c',10),
  spoon:()=>new Build().box(0,0,0,.012,.13,.006,'#c9ccc8').box(0,.075,0,.032,.04,.008,'#c9ccc8')};
// one of each kind is kept: a hand that held a shell must not keep it when a rifle round is asked for
function prop(m,key,name,sc=1,like){if(key!==name)key+=' '+name;m.cp??={};let o=m.cp[key];if(!o){o=m.cp[key]=like?new THREE.Mesh(like.geometry,like.material):PROPS[name]?new THREE.Mesh(PROPS[name]().geo(),MAT):itemModel(name);o.castShadow=true;m.up.add(o)}o.scale.setScalar(sc);o.visible=true;return o}
const noProps=m=>{for(const n in m.cp)m.cp[n].visible=false};
// the bandage on the left forearm: rings that appear one after another as it is wound
function wrap_(m,n){
  if(!m.wrap){if(!n)return;m.wrap=Array.from({length:6},(_,i)=>{const r=new THREE.Mesh(new Build().cyl(0,0,0,.07-i*.0032,.073-i*.0032,.028,i%2?'#d6d0be':'#ebe7da',10).geo(),MAT);r.position.set(0,-.075-i*.027,0);r.rotation.set(i%2?.1:-.08,0,i%3?.07:-.06);m.Le.add(r);return r})}
  m.wrap.forEach((r,i)=>r.visible=i<n)}
function bandage(m,t,jt){
  const done=clamp((jt-.25)/1.6,0,1),w=ease(0,.25,jt);
  m.hips.rotation.y+=.55*w;m.up.rotation.y+=.45*w;m.up.rotation.x+=.1*w;m.head.rotation.set(.3*w,.2*w,0);   // turned so the arm shows from behind

  reach(m,'L',V(.31,.27,.33),1,-.25,-.2);m.Lh.rotation.set(-.2,-1.25,0);
  const el=_wq.set(0,-1,0).applyQuaternion(m.L.quaternion).multiplyScalar(UPA).add(m.L.position).clone(),d=V(0,-1,0).applyQuaternion(_hq.copy(m.L.quaternion).multiply(m.Le.quaternion));
  const u=V(0,1,0).addScaledVector(d,-d.y).normalize(),v=V(0,0,0).crossVectors(d,u),at=el.addScaledVector(d,.07+done*.13),an=jt*11;
  const hp=at.clone().addScaledVector(u,Math.cos(an)*.12).addScaledVector(v,Math.sin(an)*.12);
  reach(m,'R',hp.clone().add(V(-.04,0,-.03)),...PR);m.Rh.rotation.set(-.3,1.2,0);
  const roll=prop(m,'roll','roll');roll.position.copy(hp);roll.quaternion.setFromUnitVectors(V(0,1,0),d);
  const tl=prop(m,'tail','tail'),mid=at.clone().addScaledVector(_y.copy(hp).sub(at).normalize(),.05),len=mid.distanceTo(hp);
  tl.position.copy(mid).lerp(hp,.5);tl.scale.set(1,len,1);tl.quaternion.setFromUnitVectors(V(0,1,0),_y.copy(hp).sub(mid).normalize());
  wrap_(m,Math.ceil(done*6))}
const roundOf=w=>w===2?'shell':w===3?'rd5':w>7?'rd7':'rd9';
// pressing rounds into a magazine: one every .35 s, from the pocket to the lips and thumbed down
function fillPose(m,s,dt){
  const a=m.a,F=s.fill;if(a.fn!==F.n){a.fd=clamp(a.ft||.35,.19,.35);a.fn=F.n;a.ft=0}const p=Math.min(1,(a.ft+=dt)/a.fd);   // keeps time with how fast the rounds go in
  hideArms(m);const turned=-.55*(1-m.gait.k);m.hips.rotation.y+=turned;m.up.rotation.y+=turned*.3;m.up.rotation.x+=.1;m.head.rotation.set(.38,.1,0);
  const part=m.wm[F.w]?.parts?.mag,mid=part&&magMid(part),tall=part?part.geometry.boundingBox.max.y-mid[1]:.06,lip=.285,at=V(.03,lip-tall,.34),press=pulse(.6,.78,.84,1,p);
  const o=prop(m,'fill'+F.w,part?'fill'+F.w:'box',1,part);o.rotation.set(0,0,0);o.position.copy(at);if(part)o.position.sub(_wq.fromArray(mid));o.position.y-=press*.006;
  grab(m,'L',at.x+.03,Math.min(at.y-.01,lip-.07)-press*.006,at.z);
  // the round is pinched between thumb and finger, set on the lips of the magazine and pushed down with the thumb
  const over=V(.03,lip+.03-press*.032,.335),tip=track(p,[[0,V(.03,lip+.03,.335)],[.3,V(-.25,-.06,.19)],[.55,over],[1,over]]);
  pinch(m,tip,V(0,0,1),[-1,-.45,-.1]);
  if(p>.3&&p<.82){const r=prop(m,'rnd',roundOf(F.w));r.rotation.set(Math.PI/2,0,0);r.position.copy(tip)}}
// the right hand holds something small between thumb and first finger, at P in chest space
const PINCH=V(-.03,-.1,.045),_tipv=V(0,0,0);
function pinch(m,P,d,pl){gripHand(m,'R',P,d,pl);_tipv.copy(PINCH).sub(PALM).applyQuaternion(_hq.copy(m.R.quaternion).multiply(m.Re.quaternion).multiply(m.Rh.quaternion));gripHand(m,'R',_wq.copy(P).sub(_tipv).clone(),d,pl)}

// binoculars up to the eyes, elbows out
function binoPose(m,s){hideArms(m);const y=.6,z=.17,p=s.pitch||0;m.up.rotation.x-=p*.4;m.head.rotation.set(-p*.4,0,0);
  const o=prop(m,'binoc','binoc',.7);o.position.set(0,y,z);o.rotation.set(0,0,0);
  grab(m,'R',-.085,y-.01,z,V(0,0,1));grab(m,'L',.085,y-.01,z,V(0,0,1))}

// how long it takes, and what is done first: a can is opened, a bottle unscrewed, a packet torn
const TINS=['beans','beansh','soup','souph','peach'],DRINK=['water','dirty','soda'];
const useTime=k=>TAKE_T[k]??(TINS.includes(k)?2.8:DRINK.includes(k)?2.2:ITEMS[k]?.food?1.9:1.1);
const MOUTH=V(0,.57,.13),UP=V(0,1,0);
const setAt=(o,x,y,z,d=UP)=>{o.position.set(x,y,z);o.quaternion.setFromUnitVectors(UP,d)};
const grab=(m,S,x,y,z,d=UP)=>gripHand(m,S,V(x,y,z),d,S==='R'?[-1,-.45,-.1]:[1,-.45,-.1]);
function consumeAnim(m,k,t,jt){if(viceAnim(m,k,t,jt))return;
  const w=ease(0,.25,jt),turned=(DRINK.includes(k)?-1:1)*w;m.hips.rotation.y+=.5*turned;m.up.rotation.y+=.4*turned;   // half side on, so it shows from behind
  if(TINS.includes(k)){const T=useTime(k),open=jt<1.15,can=prop(m,'can',k,.85),cx=.1,cy=.19,cz=.32;setAt(can,cx,cy,cz);grab(m,'L',cx+.05,cy,cz-.01);
    if(open){const a=jt*11,up=ease(.85,1.1,jt);m.head.rotation.set(.35*w,.1,0);m.up.rotation.x+=.08*w;
      grab(m,'R',cx-.06+Math.cos(a)*.03,cy+.13+up*.08,cz+Math.sin(a)*.03,V(1,0,0));if(up){const l=prop(m,'lid','lid');setAt(l,cx-.05,cy+.09+up*.09,cz,V(up*.8,1,0).normalize())}}
    else{const b=pulse(0,.35,.65,1,((jt-1.15)/.55)%1),sx=lerp(cx-.05,-.03,b),sy=lerp(cy+.12,MOUTH.y-.06,b),sz=lerp(cz,.2,b),d=V(lerp(.25,.35,b),lerp(-.95,.55,b),lerp(0,-.75,b)).normalize();
      grab(m,'R',sx-.05,sy,sz,d);setAt(prop(m,'spoon','spoon'),sx,sy,sz,d);m.head.rotation.set(lerp(.22,-.08,b),0,0)}
    return}
  if(DRINK.includes(k)){const soda=k==='soda',o=prop(m,'drink',k,soda?.85:1),open=jt<.5,q=ease(.5,.95,jt)*(1-ease(1.95,2.2,jt));
    const d=V(0,1,0).lerp(V(0,-.08,-1),q).normalize(),c=V(.04,.2,.31).lerp(_y.copy(MOUTH).addScaledVector(d,soda?-.1:-.17),q);setAt(o,c.x,c.y,c.z,d);
    m.head.rotation.set(lerp(.2,-.3,q),0,0);m.up.rotation.x-=.08*q;
    if(open){grab(m,'L',c.x+.045,c.y-.03,c.z,d);const a=jt*14;grab(m,'R',c.x-.04+Math.cos(a)*.02,c.y+(soda?.11:.17)+ease(.35,.5,jt)*.05,c.z+Math.sin(a)*.02,V(1,0,0))}
    else{grab(m,'R',c.x-.045,c.y,c.z,d);grab(m,'L',c.x+.045,c.y,c.z,d)}      // both hands, one on each side
    return}
  const o=prop(m,'food',k,.75),tear=pulse(.1,.3,.4,.6,jt),b=pulse(0,.35,.65,1,((Math.max(0,jt-.55))/.6)%1)*(jt>.55?1:0);
  const c=V(.02,.22,.31).lerp(V(-.02,MOUTH.y-.06,.22),b);setAt(o,c.x,c.y,c.z,V(0,1,-.5*b).normalize());grab(m,'R',c.x-.07,c.y,c.z);
  if(jt<.55){grab(m,'L',c.x+.07+tear*.1,c.y+tear*.04,c.z);m.head.rotation.set(.3*w,0,0)}else{reach(m,'L',V(.24,.02,.14),...PL);m.head.rotation.set(lerp(.15,-.05,b),0,0)}}

// ---------- locks: kneeling square to them, with the tool on the metal ----------
// the point the tool goes into, the way the front faces, and how: 0 crowbar, 1 key, 2 screwdriver in a lock, 3 screwdriver under a bonnet
function lockPoint(b){
  if(styT&&near.sty?.k==='case')return boxPoint();
  if(!b||b.k!=='safe'&&b.k!=='strong'&&b.k!=='bonnet')return null;const L=lockOf(b);if(!L||!L.t)return null;
  if(b.k==='bonnet'){          // work from whichever side of the nose I am on, over the wing
    const{M,truck}=b.bay,e=M.elements,ax=V(e[0],e[1],e[2]).normalize(),sd=(me.x-e[12])*ax.x+(me.z-e[14])*ax.z<0?-1:1,P=(truck?V(sd*.74,1.52,2.72):V(sd*.48,.85,1.43)).applyMatrix4(M);
    return[P.x,P.y,P.z,Math.atan2(ax.x*sd,ax.z*sd),3,boxId(b),lockDone(b)].map(v=>Math.round(v*100)/100)}
  const F=b.k==='safe'?b.fr:b.lid;if(!F)return null;
  const[u,y]=b.k==='safe'?[F.w/2-(L.pry?.04:.1),F.y+F.h*.56]:[L.pry?.14:0,F.y-(L.pry?.035:.07)],f=F.d/2+(b.k==='safe'||L.pry?.012:.04),c=Math.cos(F.ry),s=Math.sin(F.ry);
  return[b.x+u*c+f*s,y,b.z-u*s+f*c,F.ry,L.pry?0:L.pick?2:1,boxId(b),lockDone(b)].map(v=>Math.round(v*100)/100)}
const lockDone=b=>searching===b?clamp(searchT/searchNeed,0,1):0;
// how far the lid or door has given while it is worked on, 0 to 1 of its swing: forced a bit further with each heave
const lockGive=(how,p,pull)=>how===0?.05+.2*p+pull*(.05+.06*p):how===1?.16*ease(.55,.95,p):.16*ease(.82,.97,p);
const _lw=V(0,0,0),_lu=V(0,0,0),_lq=new THREE.Quaternion();
function lockPose(m,[x,y,z,ry,how,id,done],a,dt,s){
  if(how===3)return bonnetPose(m,[x,y,z,ry],a,dt,done);
  const f=V(Math.sin(ry),0,Math.cos(ry)),left=V(-f.z,0,f.x),key=how===1,pick=how===2,dist=how?.6:.68;
  a.lt=a.lk===how?a.lt+dt:0;a.lk=how;const ph=(a.lt%.8)/.8,pull=key?0:ease(.05,.6,ph)*(1-ease(.74,.98,ph));
  // in front of it, a little to the left so the right hand is in line with the work
  const px=x+f.x*dist+left.x*.1,pz=z+f.z*dist+left.z*.1;s.pull=a.lt>.4?pull:0;
  // the tool stays on the edge as it moves: a lid rises from its back hinge, a door swings out from its far side
  {const B=boxes[id],give=smooth(lockGive(how,done,s.pull));if(B?.lid){y+=Math.sin(give*1.75)*B.lid.d*.9}else if(B?.fr){const t=give*1.4,w=B.fr.w-.08;x+=f.x*w*Math.sin(t)+left.x*w*(1-Math.cos(t))*(how?1:1);z+=f.z*w*Math.sin(t)+left.z*w*(1-Math.cos(t))}}
  m.g.position.set(px,floorAt(px,pz),pz);m.g.rotation.set(0,ry+Math.PI,0,'YXZ');
  walk(m,0,dt);hideArms(m);kneel(m,{},0);const high=clamp(y-m.g.position.y-.45,-.15,.4);m.hips.position.y+=high*.7;
  m.up.rotation.set(.42-high*.3-pull*.16,how?0:.06+pull*.14,0);m.head.rotation.set(.16-high*.2+pull*.06,0,0);m.g.updateMatrixWorld(true);
  m.up.getWorldQuaternion(_lq).invert();const local=v=>m.up.worldToLocal(v),tip=V(x,y,z);
  if(key){                                     // the key goes in, is turned, and comes round again
    const o=prop(m,'safekey','safekey',.55),turn=ease(.35,.75,(a.lt%1.1)/1.1),push=ease(0,.3,a.lt),at=local(tip.clone().addScaledVector(f,.075+.1*(1-push)));
    o.position.copy(at);_lu.copy(f).applyQuaternion(_lq);o.quaternion.setFromUnitVectors(V(0,1,0),_lu);o.quaternion.premultiply(_q1.setFromAxisAngle(_lu,turn*1.5));
    const G=local(tip.clone().addScaledVector(f,.15+.1*(1-push))),d=V(-left.x,.25+turn*.5,-left.z).normalize().applyQuaternion(_lq);gripHand(m,'R',G,d,PR);
    reach(m,'L',local(tip.clone().addScaledVector(left,.2).addScaledVector(f,.06)).add(V(0,-.08,0)),...PL);return}
  if(pick){                                    // the tip feels for the pins while the other hand keeps the lock under tension
    const tw=Math.sin(a.lt*9)*.5+Math.sin(a.lt*23)*.2,jab=Math.max(0,Math.sin(a.lt*6.5))*.012,d=f.clone().multiplyScalar(-1).addScaledVector(left,.22+Math.sin(a.lt*4)*.07);d.y=.06+Math.sin(a.lt*5.3)*.07;d.normalize();
    screwdriver(m,local(tip.clone().addScaledVector(d,-.2+jab)),d.applyQuaternion(_lq),tw);
    reach(m,'L',local(tip.clone().addScaledVector(left,.09).addScaledVector(f,.07)).add(V(0,-.07,0)),...PL);return}
  // crowbar: the flat end sits in the gap, both hands haul the bar round, then it springs back and is set again
  m.hips.position.z-=pull*.07;m.g.updateMatrixWorld(true);m.up.getWorldQuaternion(_lq).invert();
  const chest=y-m.g.position.y<.6,u=f.clone().multiplyScalar(.86).addScaledVector(left,chest?-.22:-.5+pull*.42);u.y=chest?.62-pull*.4:.3;u.normalize();
  const o=prop(m,'crowbar','crowbar',1),mid=local(tip.clone().addScaledVector(u,.3));_lu.copy(u).applyQuaternion(_lq);
  o.position.copy(mid);o.quaternion.setFromUnitVectors(V(0,1,0),_lu);
  gripHand(m,'R',local(tip.clone().addScaledVector(u,.52)),_lu.clone(),PR);gripHand(m,'L',local(tip.clone().addScaledVector(u,.34)),_lu.clone(),PL)}

// the screwdriver with its grip at G (chest space), pointing along d, turned by tw, held in the right hand
function screwdriver(m,G,d,tw){const o=prop(m,'sdrv','screwdriver',1);o.position.copy(G);o.quaternion.setFromUnitVectors(V(0,1,0),d);o.quaternion.premultiply(_q1.setFromAxisAngle(d,tw));
  gripHand(m,'R',G.clone(),d.clone(),PR)}
// taking an engine apart: bent over the wing, turning screws, one hand steadying the part
function bonnetPose(m,[x,y,z,ry],a,dt,done){
  const f=V(Math.sin(ry),0,Math.cos(ry)),left=V(-f.z,0,f.x),px=x+f.x*.68+left.x*.1,pz=z+f.z*.68+left.z*.1;
  a.lt=a.lk===3?a.lt+dt:0;a.lk=3;m.g.position.set(px,floorAt(px,pz),pz);m.g.rotation.set(0,ry+Math.PI,0,'YXZ');walk(m,0,dt);hideArms(m);
  const h=y-m.g.position.y,low=clamp(1.5-h,0,.65),ph=(a.lt%1.1)/1.1,turn=ease(0,.6,ph),wrench=ph>.75?Math.sin((ph-.75)*50)*.02:0;
  m.hips.position.y-=low*.14;m.LL.rotation.x=m.LR.rotation.x=-low*.25;m.LLk.rotation.x=m.LRk.rotation.x=low*.5;
  m.up.rotation.set(low*.95,0,0);m.head.rotation.set(.3-low*.2,0,0);m.g.updateMatrixWorld(true);m.up.getWorldQuaternion(_lq).invert();
  const local=v=>m.up.worldToLocal(v),d=f.clone().multiplyScalar(-.5).addScaledVector(left,.12);d.y=-.86;d.normalize();
  const tip=V(x,y+.01,z).addScaledVector(left,wrench),G=local(tip.clone().addScaledVector(d,-.2));screwdriver(m,G,d.applyQuaternion(_lq),turn*2.4-1.2);
  // the part being taken off: its screws back out, then it comes away in the other hand
  const part=prop(m,'part','part'),free=ease(.82,1,done),at=V(x,y+.035*ease(0,.8,done),z).addScaledVector(left,.1).addScaledVector(f,free*.22);at.y+=free*.2;
  part.position.copy(local(at.clone()));part.quaternion.copy(_lq);part.rotateY(ry+turn*.15);
  for(let i=0;i<3&&!free;i++){const b=ry+i*2.1,o=prop(m,'screw'+i,'screw'),out=ease(i*.24,i*.24+.24,done);
    o.position.copy(local(V(at.x+Math.sin(b)*.075,at.y+.005+.04*out,at.z+Math.cos(b)*.075)));o.quaternion.copy(_lq);o.rotateY(out*14)}
  reach(m,'L',local(at.clone().addScaledVector(left,.06).addScaledVector(f,.07).add(V(0,.04,0))),...PL)}

// over the fire with a pan: the food is shaken and tossed now and then
function cookPose(m,s,t){kneel(m,s,t);m.head.rotation.x=.25;const ph=(t%1.3)/1.3,toss=pulse(0,.12,.12,.3,ph),j=Math.sin(t*11)*.006,P=V(.02,.46+toss*.05+j,.48);
  setAt(prop(m,'pan','pan'),P.x,P.y,P.z,V(0,1,-toss*.5).normalize());gripHand(m,'R',V(P.x-.01,P.y+.004-toss*.03,P.z-.2),V(.05,toss*.4,1).normalize(),PR);
  const air=ph<.34?Math.sin(ph/.34*Math.PI):0,f=prop(m,'cooked_'+m.uk,m.uk,1),g=f.geometry??f.children[0]?.geometry;
  if(g){if(!g.boundingBox)g.computeBoundingBox();const b=g.boundingBox,k=.13/Math.max(b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z,.01);f.scale.setScalar(k);
    f.rotation.set(0,0,ph<.34?ph/.34*Math.PI*2:0);f.position.copy(b.getCenter(V(0,0,0)).multiplyScalar(-k).applyEuler(f.rotation)).add(V(P.x,P.y+.045+air*.12,P.z))}
  hand(m,'L',V(.17,.04,.26))}
// the paper map, held up in both hands
function mapPose(m){hideArms(m);const o=prop(m,'map','map'),c=V(0,.27,.4),d=V(0,.72,-.7).normalize();setAt(o,c.x,c.y,c.z,d);m.head.rotation.set(.34,0,0);
  grab(m,'R',-.18,c.y-.02,c.z-.02,V(0,.7,.72));grab(m,'L',.18,c.y-.02,c.z-.02,V(0,.7,.72))}
// on the edge of the bed, on the way in or out
function bedSit(m,s,dt){const B=bedOf(s),z=B.z+B.hd-.08;walk(m,0,dt);m.g.position.set(B.x+((s.c??net.slot)-1.5)*.18,floorAt(B.x,B.z+B.hd+.3),z);m.g.rotation.set(0,0,0,'YXZ');
  for(const w of[...m.wm,...m.back])w.visible=false;m.hips.position.y=.74;m.LR.rotation.x=m.LL.rotation.x=-1.35;m.LRk.rotation.x=m.LLk.rotation.x=1.4;m.up.rotation.set(.14,0,0);m.head.rotation.set(.12,0,0);hand(m,'R',V(-.2,-.02,.16));hand(m,'L',V(.2,-.02,.16))}

// ---------- one thing at a time: a short move for everything else I do ----------
// seconds each one takes. gesture() starts one; friends see it through pack()
const GEST={build:1.3,unbuild:1.2,give:1,pick:.6,drop:.55,door:.5,torch:.4,wear:1,wearh:.9,wearg:1,wearl:1.3,wears:1.5,mod:.9,pill:1,fire:1.5,feed:.9,spikes:1.3,craft:1.1,chest:.65,radio:1,pump:2.1,cord:1,pour:1.5,throw:.7};
function gesture(k){me.gk=k;me.gn=(me.gn||0)+1}
// the thing in my right hand while I use it
function holdProp(m,k,sc=.5){for(const n in m.pr)m.pr[n].visible=n===k;if(!k)return;m.pr??={};let o=m.pr[k];if(!o){o=m.pr[k]=itemModel(k);o.scale.setScalar(sc);o.position.set(0,-.085,.045);m.Rh.add(o)}o.visible=true}
function squat(m,k,lean){m.hips.position.y-=.38*k;m.LR.rotation.x-=1.05*k;m.LRk.rotation.x+=1.6*k;m.LL.rotation.x-=.6*k;m.LLk.rotation.x+=1.4*k;m.up.rotation.x+=lean*k}
function gesturePose(m,k,p,t,v){
  if(storyGesture(m,k,p))return;
  hideArms(m);const still=v<.6?1:0,e=pulse(0,.3,.65,1,p),w=pulse(0,.3,.72,1,p),h=(S,x,y,z)=>{const o=S==='R'?-.23:.23;hand(m,S,V(lerp(o,x,w),lerp(-.06,y,w)+Math.sin(w*Math.PI)*.04,lerp(.05,z,w)))};
  m.up.rotation.x+=.06*w;m.head.rotation.x+=.08*w;m.hips.position.x+=Math.sin(w*Math.PI/2)*.012;
  if(k==='build'){squat(m,still*.6,.3);m.head.rotation.x=.25;hammerAt(m,t,V(.02,.12,.5));return}
  if(k==='unbuild'){squat(m,still*.6,.4);m.head.rotation.x=.25;const a=Math.sin(t*8);h('R',-.1,.14+a*.07,.48-a*.06);h('L',.1,.14-a*.07,.48+a*.04);return}
  if(k==='give'){const f=pulse(0,.35,.6,1,p);m.head.rotation.x=.08*f;h('R',-.1,.22,.3+.24*f);setAt(prop(m,'coins','coins'),-.08,lerp(.1,.27,w),lerp(.15,.36+.24*f,w));return}
  if(k==='puke'){pukePose(m,p,t);return}
  if(k==='pick'){squat(m,e*still,.55);m.head.rotation.x=.25*e;h('R',-.12,lerp(.1,-.14,e),lerp(.2,.44,e))}
  if(k==='drop'){const f=ease(.15,.55,p);m.up.rotation.y+=lerp(.25,-.15,f);h('R',-.16,lerp(.24,.2,f),lerp(.1,.52,f))}
  if(k==='throw'){           // overarm: wind up behind the ear with the other arm pointing ahead, let go at p=.4 from head height, follow through across the body
    const wind=ease(0,.25,p),go=ease(.27,.42,p),fol=ease(.42,.68,p),back=1-ease(.72,1,p);
    const at=V(-.23,-.06,.05).lerp(V(-.3,.6,-.2),wind).lerp(V(-.2,.66,.4),go).lerp(V(.06,.1,.42),fol).lerp(V(-.23,-.06,.05),1-back);hand(m,'R',at);
    hand(m,'L',V(.23,-.06,.05).lerp(V(.17,.46,.5),wind*(1-fol)).lerp(V(.3,.08,-.12),fol*back));
    m.up.rotation.y+=(-.55*wind+1*go)*back;m.up.rotation.x+=(-.12*wind+.4*go)*back;m.head.rotation.y=(.35*wind-.55*go)*back;
    m.LL.rotation.x-=.35*wind*back*still;m.LLk.rotation.x+=.3*go*back*still;m.LR.rotation.x+=.22*go*back*still;
    holdProp(m,p<.4?m.thr:'',.9)}
  if(k==='door'){const f=pulse(.25,.5,.6,.85,p);m.up.rotation.x+=.1*e+.06*f;m.up.rotation.y+=.1*e-.24*f;m.LL.rotation.x-=.18*e*still;m.LLk.rotation.x+=.18*e*still;h('R',-.12,.3,.38+.14*f)}
  if(k==='torch'){m.head.rotation.x=.2*e;h('L',.07,.34,.2+.04*pulse(.3,.45,.5,.65,p))}
  if(k==='wear'){m.head.rotation.x=.14;const y=lerp(.66,.4,ease(.35,.8,p));h('R',-.14,y,.1);h('L',.14,y,.1);m.Rh.rotation.set(-1,1,0);m.Lh.rotation.set(-1,-1,0)}
  if(k==='wearh'){const u=ease(.15,.6,p);m.head.rotation.x=lerp(.3,.05,u);h('R',-.12,lerp(.3,.72,u),lerp(.28,.1,u));h('L',.12,lerp(.3,.72,u),lerp(.28,.1,u));m.Rh.rotation.set(-.5,.6,0);m.Lh.rotation.set(-.5,-.6,0)}
  if(k==='wearg'){const a=p<.5?1:-1,f=pulse(0,.2,.3,.5,p%.5);m.head.rotation.x=.35;h('R',-.06-a*.02+(a<0?-.07*f:0),.22,.32);h('L',.06-a*.02+(a>0?.07*f:0),.22,.32);m.Rh.rotation.set(-.9,.7,0);m.Lh.rotation.set(-.9,-.7,0)}
  if(k==='wearl'){const u=ease(.35,.8,p),d=pulse(0,.25,.4,.85,p);squat(m,d*still*.55,.75);m.up.rotation.x+=d*(1-still)*.25;m.head.rotation.x=.3;h('R',-.19,lerp(-.34,.0,u),lerp(.3,.14,u));h('L',.19,lerp(-.34,.0,u),lerp(.3,.14,u))}
  if(k==='wears'){squat(m,e*still,.75);m.head.rotation.x=.35*e;const a=Math.sin(t*9)*.03*e;h('R',.02+a,-.3,.4);h('L',.18-a,-.3,.4)}
  if(k==='mod'){m.head.rotation.x=.38;h('R',-.09,.18,.34);h('L',.08+Math.sin(t*13)*.015,.2+Math.cos(t*11)*.02,.36)}
  if(k==='pill'){handJob(m,3,t);holdProp(m,'pills',.6)}
  if(k==='fire'||k==='spikes'){squat(m,still,.4);m.head.rotation.x=.25;const a=Math.sin(t*9)*.07;h('R',-.12+a*.4,.0+a,.44);h('L',.12-a*.4,.0-a,.44);holdProp(m,k==='fire'?'wood':'')}
  if(k==='feed'){squat(m,e*still,.35);const f=ease(.3,.65,p);h('R',-.15,lerp(.22,.06,f),lerp(.08,.52,f));holdProp(m,p<.55?'wood':'')}
  if(k==='craft'){handJob(m,5,t);m.up.rotation.x+=.15;m.head.rotation.x=.3}
  if(k==='chest'){squat(m,e*still*.5,.5);h('R',-.12,.06,.22+.28*e);h('L',.12,.06,.22+.28*e)}
  if(k==='radio'){m.head.rotation.x=.06;m.head.rotation.z=.1;h('R',-.09,.48,.2);m.Rh.rotation.set(-.6,1,0);h('L',.14,.2,.34)}
  if(k==='pump'){const a=Math.sin(t*6.5);if(pumpHold(m,p,t))return;m.up.rotation.x+=.22-a*.1;h('R',-.05,.18+a*.16,.4);h('L',.05,.18+a*.16,.4)}
  if(k==='cord'){const f=ease(.42,.6,p)*(1-ease(.8,1,p));squat(m,still*(1-f*.6)*.7,.6);m.up.rotation.y-=f*.5;h('R',lerp(-.06,-.24,f),lerp(-.06,.32,f),lerp(.44,.04,f));h('L',.14,-.02,.4)}
  if(k==='pour'){squat(m,still*.5,.45);m.head.rotation.x=.25;h('R',-.09,.14+Math.sin(t*12)*.006,.4);h('L',.05,.08,.42);holdProp(m,'fuel',.6)}}

// ---------- survivors ----------
// bare hands: fists up in front of the chin, and a straight punch from one side, then the other
function fistPose(m,s){
  const a=m.a,right=a.n%2===0,q=s.swing?1-s.swing:0,wind=s.swing?pulse(0,.16,.18,.34,q):0,k=s.swing?pulse(.18,.36,.44,.8,q):0,up=Math.max(m.hold,s.swing?ease(0,.12,q)*(1-ease(.85,1,q)):0);if(up<.01)return;
  const N=['R','Re','Rh','L','Le','Lh'],q0=N.map(n=>m[n].quaternion.clone()),b=Math.sin(performance.now()/190)*.008*(1-k);
  const t=(right?1:-1)*(k*.5-wind*.3);                    // the shoulder follows the fist
  const at=(x,hit)=>{const p=V(x*.13,.3+b,.27);if(hit){p.z-=.13*wind;p.x+=x*.07*wind;p.lerp(V(-.58*Math.sin(t)+x*.03,.45,.58*Math.cos(t)),k)}return p};
  hand(m,'R',at(-1,right));hand(m,'L',at(1,!right));m.Rh.rotation.set(0,-1.3,0);m.Lh.rotation.set(0,1.3,0);
  N.forEach((n,i)=>m[n].quaternion.copy(_q1.copy(q0[i]).slerp(m[n].quaternion,up)));
  m.up.rotation.y+=t;m.head.rotation.y-=t;m.up.rotation.x+=.1*up+.12*k;m.hips.position.z+=.08*k;
  m.LL.rotation.x-=.3*k;m.LLk.rotation.x+=.3*k;m.LR.rotation.x+=.2*k}

function dress(m,s,dt){                       // pose for all survivors
  if((s.hb||s.st===1)&&haulHeld(m,s))return;
  const a=m.a??={x:s.x,z:s.z,rel:0,air:0,land:0,shot:9,sh:s.sh,ml:s.ml,n:0,rt:0,flinch:0,hp:s.hp,draw:0,w:s.w,idle:0,cr:s.cr?1:0,y:s.y,vy:0},v=s.st?0:s.v,t=performance.now()/1000,job=s===me?me.job:s.job|0;
  if(s.sh!==a.sh){if(s.sh>a.sh){a.shot=0;a.case=1;a.draw=0}a.sh=s.sh}if(s.ml!==a.ml){a.ml=s.ml;a.n++;const fx=Math.sin(s.face),fz=Math.cos(s.face);a.chop=s.w===AXE&&plants.trees.find(t=>{const dx=t.x-s.x,dz=t.z-s.z,d=Math.hypot(dx,dz);return d<2.3&&(dx*fx+dz*fz)/d>.6});if(a.chop&&m!==SV.vm)chopped(a.chop,s)}if(s.w!==a.w){a.wo=a.draw>STOW?a.wo:a.w;a.w=s.w;a.draw=m===SV.vm||s.st||s.car>=0?STOW:1;a.rt=0}if(s.hp<a.hp-3)a.flinch=1;a.hp=s.hp;if(s.hj&&m!==SV.vm){const n=m.pn;punchSeen(m,s.hj,1);if(m.pn!==n)a.flinch=0}
  a.shot+=dt;a.draw=Math.max(0,a.draw-dt*3);a.flinch=Math.max(0,a.flinch-dt*4);a.land=Math.max(0,a.land-dt*4.5);
  const dx=s.x-a.x,dz=s.z-a.z,d=Math.hypot(dx,dz);if(d>1e-4&&d<2)a.rel=wrap(a.rel+wrap(Math.atan2(dx,dz)-s.face-a.rel)*Math.min(1,dt*14));a.x=s.x;a.z=s.z;
  a.cr+=((s.cr?1:0)-a.cr)*(1-Math.exp(-dt*11));if(dt>0){const vy=Math.abs(s.y-a.y)<1?(s.y-a.y)/dt:0;a.vy+=(clamp(vy,-7,7)-a.vy)*(1-Math.exp(-dt*12))}a.y=s.y;
  const stand=!s.st&&!s.bed&&!(s.car>=0),high=stand&&!s.vl&&!(s===me?me.lad:s.ld)&&s.y-standAt(s.x,s.z,s.y)>.14;if(!high&&a.air>.5)a.land=1;a.air=high?Math.min(1,a.air+dt*8):Math.max(0,a.air-dt*9);
  if(m.rag&&!s.st)riseFrom(m,s,a);
  if(!m.rag||!s.st){m.g.position.set(s.x,stand?Math.max(s.y,floorAt(s.x,s.z)):s.y,s.z);m.g.rotation.set(0,s.face,0,'YXZ');if(stand&&m!==SV.vm)underfoot(m,s,a,dt);else if(m.gh)m.gh.fill(0);walk(m,v*(1-a.air),dt,0,a.rel,a.cr);if(s.limp&&!s.st&&!(s.car>=0)&&!s.bed)limpPose(m,s.limp,v*(1-a.air),true);if(stand&&!a.air){turnStep(m,s.face,v,dt);leanPose(m,s,a,dt);cornerPose(m,s,a,dt)}else m.ty=s.face}
  proneTick(m,s,a,dt);glideTick(m,s,a,dt);booTick(m,s,a,dt);cigTick(m,s,dt);
  if(typeof carAct==='function'&&carAct(m,s,dt))return blend(m,'caract',dt);
  const W=stowing(m,s,a);if(W===s.w)a.md=s.md;
  m.wm.forEach((w,i)=>{w.visible=i===W&&!s.st;if(i!==s.w)return;if(w.visible&&w.at)w.at.forEach((q,k)=>{if(q)q.visible=!!((s.md??me.mods[me.w])>>k&1)});if(w.visible&&w.parts.irons)w.parts.irons.visible=!((s.md??me.mods[me.w])&18)});{const used={};for(const w of m.back){w.visible=w.i!==W&&!!(s.hv>>w.i&1)&&!used[w.sp];if(w.visible&&w.sp)used[w.sp]=1}}
  if(m.rag){if(s.st){for(const w of m.wm)w.visible=false;const h=m.rag.p[0],dx=s.x-h.x,dz=s.z-h.z,d=Math.hypot(dx,dz);if(d>.8){const k=(d>4?1:Math.min(1,dt*3))*(d-.75)/d;for(const p of m.rag.p){p.x+=dx*k;p.z+=dz*k;p.o.x+=dx*k;p.o.z+=dz*k}m.rag.sleep=false;m.rag.still=0}m.rag.update(dt);return}m.rag=null;m.hips.position.set(0,.95,0);m.hips.rotation.set(0,0,0);walk(m,0,0);a.dur=0}
  if(s.bed&&bedOf(s)){m.g.visible=true;a.up0=.6;const bunk=bedOf(s).y;if((a.down=(a.down??0)+dt)<.6&&!bunk){bedSit(m,s,dt);return blend(m,'bedsit',dt)}walk(m,0,dt);const B=bedOf(s);if(B.y){m.g.position.set(B.x,B.y,B.z+.88+(1-smooth(clamp(a.down/.9,0,1)))*1.5);m.g.rotation.set(-Math.PI/2,0,0,'YXZ')}else{m.g.position.set(hm.h.bed.x+.82,.86,hm.h.bed.z+((s.c??net.slot)-1.5)*.16);m.g.rotation.set(-Math.PI/2,Math.PI/2,0,'YXZ')}for(const w of[...m.wm,...m.back])w.visible=false;m.up.rotation.x+=Math.sin(t*1.6)*.02;return blend(m,'bed',dt)}
  if(s.car>=0&&cars[s.car]&&!s.st&&sit(m,s,dt))return blend(m,'car'+s.car+s.seat,dt);
  if(s.st){m.g.updateMatrixWorld(true);const y=Math.random()*.8-.4+s.face;m.rag=new Ragdoll(m,-Math.sin(y)*1.4,-Math.cos(y)*1.4,false);return}m.g.visible=true;
  const car=s.car>=0?'car'+s.car+s.seat:'';
  a.down=0;if(a.up0>0&&bedOf(s)&&!bedOf(s).y&&!s.st){a.up0-=dt;if(a.up0>0){bedSit(m,s,dt);return blend(m,'bedup',dt)}}
  {const q=job+(s.se?'s':'');if(a.q!==q){a.q=q;a.jt=0}a.jt+=dt}
  holdProp(m,'');noProps(m);m.uk=s===me?me.use?.k:s.uk;m.thr=s===me?thk:s.tk;
  if(job===1)a.wrapT=t;else if(a.wrapT&&t-a.wrapT>45)a.wrapT=0;if(job!==1)wrap_(m,a.wrapT&&!s.st?6:0);
  if(a.gn!==s.gn){a.gn=s.gn;a.g=s.gk;a.gt=0}if(a.g&&(a.gt+=dt)>(GEST[a.g]||0))a.g='';
  // breathing, looking around when standing still, jumping, landing and being hit
  const br=Math.sin(t*1.1+(s.c|0))*.012;m.up.rotation.x+=br;a.idle=v<.1&&!s.act?a.idle+dt:0;if(a.idle>3){const k=ease(3,4,a.idle);m.head.rotation.y+=Math.sin(t*.55+(s.c|0)*2)*.55*k;m.up.rotation.y+=Math.sin(t*.55+(s.c|0)*2-.5)*.08*k}
  vicePose(m,s,a,t,v,dt);
  if(a.air){const k=a.air,up=clamp(a.vy/4,-1,1),set=(o,x)=>o.rotation.x=lerp(o.rotation.x,x,k);   // knees up going up, legs reaching for the ground coming down
    set(m.LR,-.6-.45*up);set(m.LRk,.85+.6*up);set(m.LL,-.22+.2*up);set(m.LLk,.6+.3*up);
    m.R.rotation.z-=(.35-.2*up)*k;m.L.rotation.z+=(.35-.2*up)*k;m.R.rotation.x-=.3*up*k;m.L.rotation.x-=.3*up*k;m.up.rotation.x+=(.14-.06*up)*k}
  if(a.land){const k=Math.sin(a.land*Math.PI)*.8;m.hips.position.y-=.16*k;m.LR.rotation.x-=.45*k;m.LL.rotation.x-=.45*k;m.LRk.rotation.x+=.9*k;m.LLk.rotation.x+=.9*k;m.up.rotation.x+=.2*k}
  if(a.flinch){const k=Math.sin(a.flinch*Math.PI);m.up.rotation.x-=.25*k;m.up.rotation.z+=.12*k;m.head.rotation.x-=.2*k}
  if(vltPose(m,s,a,dt))return blend(m,'vlt',dt,true);
  if(kdPose(m,s,a,dt))return blend(m,'kd',dt);
  if(!car&&!s.rv){const k=wildPose(m,s,t,a);if(k)return blend(m,k,dt)}
  if(!car&&a.g&&!s.rv&&!OVER[a.g]){gesturePose(m,a.g,a.gt/GEST[a.g],t,v);return blend(m,'g'+a.gn,dt)}
  const lk=!car&&!s.rv&&s.lock;if(lk){m.overCar=true;lockPose(m,lk,a,dt,s);return blend(m,'bed'+'lock',dt)}else a.lk=-1;   // 'bed…': glide into place instead of jumping
  if(!car&&(s===me?me.lad:s.ld)){ladPose(m,s);return blend(m,'bedlad',dt)}
  if(!car&&(s===me?me.bino:s.bino)&&!s.rv&&!s.se&&!job){binoPose(m,s);return blend(m,'bino',dt)}
  if(!car&&s.fill&&!s.rv&&!s.se){fillPose(m,s,dt);return blend(m,'fill',dt)}
  if(!car&&!s.rv&&job===4&&m.uk){hideArms(m);s.stv?stovePose(m,s,t):cookPose(m,s,t);return blend(m,s.stv?'stove':'cook',dt)}
  if(!car&&(s===me?mapOn:s.mp)&&!s.rv&&!s.se&&!job){mapPose(m);return blend(m,'map',dt)}
  if(!car&&s.rd&&!s.rv&&!s.se&&!job){const k=readPose(m,s.rd,t);if(k)return blend(m,'rd'+k,dt)}
  if(!car&&(s.rv||job===4||(s.se&&!job))){kneel(m,s,t);if(s.se&&a.jt<.45){const f=ease(.2,.45,a.jt);hand(m,'R',V(lerp(-.08,-.28,f),lerp(.1,.22,f),lerp(.5,.3,f)))}return blend(m,'kneel',dt)}
  if(job&&job!==4){handJob(m,job,t,a.jt);return blend(m,car+'job'+job,dt)}
  m.hold+=((s.act||s.re?1:0)-m.hold)*(1-Math.exp(-dt*13));
  const S=W===s.w?s:Object.assign(Object.create(s),{w:W,md:a.md,re:0,reN:0,swing:0}),dr=a.draw;a.draw=car?0:drawK(a);
  if(!WEP[W].melee){gunPose(m,S,dt,v);if(car)sitTurn(m,S)}else if(W)meleePose(m,S);else fistPose(m,S);
  a.draw=dr;coverHand(m,s,a);shellOut(m,s,a);
  if(!car){stowReach(m,s,a,W);tailPose(m,s,a,t,v,dt);dragPose(m,s,a);if(a.rise>0){risePose(m,s,a,v,dt);return blend(m,'rise',dt)}}
  blend(m,car+'w'+s.w,dt,s.swing>0||a.shot<.3||!!SHV[a.g])}
// what my hands are busy with, so friends can see it too: 1 bandage, 2 eat, 3 drink, 4 crouch at a fire, 5 hammer, 6 search a cupboard,
// 7 treat a friend, 8 backpack, 9 workbench, 11 splint, 12 storage chest, 13 radio
const TALL=['fridge','cupboard','wardrobe','shelf','medbox','locker','armory','gas','trunk','dumpster','cargo'];
let lootTall=false;
function myJob(){
  if(dial)return 13;
  if(searching){lootTall=(TALL.includes(searching.k)||!!searching.boot)&&!(searching.fr?.h<1.1);if(near.box===searching)me.face=Math.atan2(searching.x-me.x,searching.z-me.z)}
  if(me.heal)return 1;
  if(me.use){const k=me.use.k;return me.use.cook?4:k==='splint'?11:k==='medkit'?1:k==='pills'||k==='pain'?3:ITEMS[k].food>(ITEMS[k].water||0)?2:3}
  if(fixT)return 5;if(patT)return 7;if(searching)return lootTall?6:0;
  const B=!me.st&&ui&&!ui.book&&ivThing();if(B){const q=ivXZ(B);lootTall=!B.rag&&(TALL.includes(B.k)||!!B.boot)&&!(B.fr?.h<1.1);me.face=Math.atan2(q.x-me.x,q.z-me.z);return lootTall?6:4}
  const L=ui?.loot;if(L?.trade){me.face=Math.atan2(POST.stand.x-me.x,POST.stand.z-me.z);return 14}if(L?.box)lootTall=(TALL.includes(L.box.k)||!!L.box.boot)&&!(L.box.fr?.h<1.1);if(ui)return!L?8:L.bench?(L.cid===undefined?9:0):L.chest?(L.cid===undefined||L.cid===-9?12:0):L.radio?13:lootTall?6:4;
  return 0}

// ---------- zombies ----------
// the dead are smoothed like the living, only looser
function zedPose(m,z,dt,now){if(z.t===OX)return oxPose(m,z,dt,now);zedMove(m,z,dt,now);footing(m);const a=m.a??={},k=z.st+(z.t===4||noLegs(z)?'c':'');smoothPose(m,a,a.key!==undefined&&a.key!==k,dt,false,0,z.st!==4);a.key=k;copyPose(a.last,m);
  const down=isDown(z),c=z.t===4||noLegs(z);if(!down)punchSeen(m,z,z.t===2?.45:c?.7:1);punchPose(m,dt,!c,!c&&!down&&z.st!==4)}
function zedMove(m,z,dt,now){
  const id=z.id,low=z.t===4;z.hit=Math.max(0,(z.hit||0)-dt*3.2);const crawl=low||noLegs(z);
  const sb=stumbleGo(z);walk(m,sb?sb.v:z.v,dt,z.t===0?[.45,.1,.75][id%3]:0,sb?sb.rel:0);if(!crawl)turnStep(m,z.yaw,z.v,dt);const s=Math.sin(now/420+id),c2=Math.cos(now/560+id*2),ph=m.ph,mv=Math.min(1,z.v);
  m.up.rotation.z=s*.09;m.up.rotation.x+=z.t===1?.28:.2;m.head.rotation.set(-.12+c2*.06,m.head.rotation.y+c2*.15,.16*s+(id%3-1)*.14);
  if(z.st===4){const k=clamp((m.cl=(m.cl||0)+dt)/.9,0,1),l=pulse(0,.35,.55,.85,k),r=pulse(.35,.65,.8,1,k);m.LL.rotation.set(-1.7*l-.2,0,.3*l);m.LLk.rotation.x=1.6*l+.3;m.LR.rotation.set(-1.7*r-.2,0,-.3*r);m.LRk.rotation.x=1.7*r+.3;
    m.up.rotation.x=.35+l*.35;m.up.rotation.z=-.2*l+.2*r;m.R.rotation.set(-1.5+r*.5,0,-.3);m.L.rotation.set(-1.3+l*.4,0,.3);m.Re.rotation.x=m.Le.rotation.x=-.35;m.head.rotation.x=-.4;return}
  m.cl=0;
  if(crawl){                      // it drags itself: one arm reaches out flat, then hauls the body up to it while the other reaches
    const on=z.v>.08?1:.12,c=ph*.75,pr=Math.max(0,Math.sin(c))*on,pl=Math.max(0,-Math.sin(c))*on,lift=Math.max(pr,pl),w=Math.sin(c)*on,rr=Math.max(0,Math.cos(c))*on,rl=Math.max(0,-Math.cos(c))*on;
    m.hips.position.set(w*.04,.2+lift*.05,-.35+Math.sin(c*2)*.05*on);m.hips.rotation.set(1.42-lift*.05,w*.2,w*.06);m.up.rotation.set(-.1-lift*.24,-w*.22,w*.14);m.head.rotation.set(-.9+lift*.18,w*.2,w*.18);
    for(const[S,E,g,pull,reachOut]of[['R','Re',-1,pr,rr],['L','Le',1,pl,rl]]){m[S].rotation.set(-2.75+pull*.6-reachOut*.18,0,g*(.22+pull*.62));m[E].rotation.x=-.25-pull*1.35-reachOut*.1}
    m.LR.rotation.set(.1+pl*.12,0,-.1-pl*.16);m.LL.rotation.set(.06+pr*.12,0,.14+pr*.16);m.LRk.rotation.set(.2+pl*.55,0,0);m.LLk.rotation.set(.4+pr*.5,0,0);
    if(z.st===2){m.atk=(m.atk||0)+dt;const q=(m.atk%1.15)/1.15,u=pulse(0,.3,.34,.48,q),d=pulse(.34,.48,.6,.9,q);m.R.rotation.x=-2.7-u*.7+d*1.1;m.L.rotation.x=-2.7+d*.3;m.Re.rotation.x=-.5-u*.6+d*.3;m.up.rotation.x-=u*.25;m.head.rotation.x+=u*.3-d*.25}else m.atk=0;hitPose(m,z);return}
  // every kind carries itself differently
  if(z.t===2){m.hips.rotation.z=Math.cos(ph)*.11*mv;m.hips.position.y-=Math.abs(Math.sin(ph))*.07*mv;m.up.rotation.z=-Math.cos(ph)*.14*mv+s*.04;m.LR.rotation.z=-.12;m.LL.rotation.z=.12;m.head.rotation.z*=.4;m.head.rotation.x+=.12}
  if(z.t===3){const j=Math.pow(Math.sin(now/130+id*3),9);m.head.rotation.z+=j*.45;m.head.rotation.y+=Math.pow(Math.sin(now/190+id),11)*.6;m.up.rotation.y+=j*.15}
  if(z.st===5){const j=Math.sin(now/40)*.05;m.up.rotation.x=-.3;m.head.rotation.set(-.55+j,0,0);m.R.rotation.set(.35+j,0,-.75);m.L.rotation.set(.35-j,0,.75);m.Re.rotation.x=m.Le.rotation.x=-.9;m.LR.rotation.z=-.15;m.LL.rotation.z=.15;woundPose(m,z);hitPose(m,z);return}
  if(z.st===0){m.R.rotation.x-=.15;m.Re.rotation.x=-.5;if(z.v<.1){m.up.rotation.x+=.08+s*.05;m.up.rotation.y+=c2*.18;m.head.rotation.x+=.22+s*.12;m.hips.rotation.z+=s*.03;zedIdle(m,z,now/1000)}
    else if(id%4===1){m.R.rotation.set(.1,0,-.1);m.Re.rotation.x=-.1;m.up.rotation.z+=.12}else if(id%4===2){m.L.rotation.set(-1.2+s*.15,0,.05);m.Le.rotation.x=-.3}}
  if(z.st===1){
    if(z.t===1){const w=Math.sin(ph),sp=Math.min(1,z.v/4);m.up.rotation.x+=.2*sp;m.head.rotation.x-=.35*sp;m.R.rotation.set(-.5+w*1.5*sp,0,-.35);m.L.rotation.set(-.5-w*1.5*sp,0,.35);m.Re.rotation.x=-.7-w*.4;m.Le.rotation.x=-.7+w*.4}
    else if(z.t===2){const w=Math.sin(ph);m.R.rotation.set(-.35+w*.3,0,-.42);m.L.rotation.set(-.35-w*.3,0,.42);m.Re.rotation.x=m.Le.rotation.x=-.75}
    else{const one=z.t===0&&id%5===2;m.R.rotation.set(-1.32+s*.14,.12,0);m.L.rotation.set(one?.15:-1.48-s*.12,-.12,one?.18:0);m.Re.rotation.x=-.32-c2*.12;m.Le.rotation.x=-.2+s*.12;m.Rh.rotation.x=.35;m.Lh.rotation.x=.45}}
  if(z.st===2){m.atk=(m.atk||0)+dt;const n=m.atk/1.15|0,q=m.atk%1.15/1.15,u=pulse(0,.3,.34,.48,q),d=pulse(.34,.48,.62,.95,q),arms=(z.wd||0)&3,kind=arms===1?1:arms===2?2:z.t===2?0:(id+n)%3;      // the hit lands at .43
    if(arms===3){m.up.rotation.x=.2-u*.45+d*.6;m.head.rotation.x=-u*.25+d*.45;m.hips.position.z+=d*.14}   // no arms left: it bites
    else if(kind===0){m.R.rotation.set(-1.2-u*1.7+d*.55,0,.1-u*.35);m.L.rotation.set(-1.3-u*1.5+d*.55,0,-.1+u*.35);m.Re.rotation.x=m.Le.rotation.x=-.3-u*.8;m.up.rotation.x=.25-u*.4+d*.35;m.head.rotation.x=-.25+u*.15-d*.15;if(z.t===2){m.hips.position.y-=d*.2;m.LR.rotation.x-=d*.5;m.LL.rotation.x-=d*.5;m.LRk.rotation.x+=d;m.LLk.rotation.x+=d}}
    else{const S=kind===1?'R':'L',O=kind===1?'L':'R',g=kind===1?-1:1;m[S].rotation.set(-1.1-u*.6,0,g*(u*1.15-d*.75));m[S+'e'].rotation.x=-.3-u*.5;m[O].rotation.set(-1.35,0,-g*.1);m[O+'e'].rotation.x=-.25;m.up.rotation.y+=g*u*.55-g*d*.65;m.up.rotation.x+=d*.2;m.head.rotation.y-=g*u*.35-g*d*.4}
    m.LL.rotation.x-=d*.35;m.LLk.rotation.x+=d*.25}else m.atk=0;
  zedStart(m,z,dt);
  woundPose(m,z);hitPose(m,z)}
