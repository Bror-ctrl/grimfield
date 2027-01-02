// ---------- more emotes. The list, the keys and the first seven are in together.js ----------
// Each one is [name, what the list says, seconds]. Survivors who like you copy them (sawEmote in wanderers.js), and friends see them through pack().
EMOTES.push(['salute','Salute',2.2],['laugh','Laugh',3],['facepalm','Facepalm',2.8],['clap','Clap',3.2],['shrug','Shrug',1.8],['bow','Bow',2.4],['flex','Flex',3.4],['no','No way',1.9],['cry','Cry',4.2],['pushup','Push-ups',600],['air','Air guitar',7]);
for(const[k,,s]of EMOTES)GEST['em_'+k]=s;
useRec('laugh','laugh',.75,{tune:.05,pitch:1,opt:{ref:4,max:45,len:2.4}});useRec('clap','clap',.5,{tune:.09,opt:{ref:3,max:40,len:.25}});
RECSETS.laugh=['laugh-1','laugh-2'];RECSETS.clap=seq(3).map(i=>'clap-'+i);
// without the recordings (a page opened from disk)
SFX.laugh0=[{ref:4,max:45,len:2},(q,t,k=1)=>{for(let i=0;i<7;i++)throat(q,t+i*.19,.3*(1-i*.09),.12,rand(190,215)*k*(1-i*.03),{F1:760,F2:1300,rough:.05,breath:.9,a:.02,to:150*k})}];
SFX.clap0=[{ref:3,max:40,len:.2},(q,t)=>{nz(q,t,.5,.05,1500,{q:1,a:.001});nz(q,t,.3,.09,800,{q:.8})}];
SFX.sob=[{ref:3,max:30,len:1},(q,t,k=1)=>{nz(q,t,.07,.3,1700,{q:1.5,a:.15});throat(q,t+.3,.13,.5,rand(230,270)*k,{F1:600,F2:1100,rough:.1,breath:1.2,a:.08,to:180*k})}];
const emoSnd=(m,n,e)=>{const p=m.g.position,own=m===mine.m;n=REC[n]||!SFX[n+'0']?n:n+'0';own?sfx(n,undefined,0,0,{e}):sfx(n,p.x,p.y+1.5,p.z,{e})};
// something that happens at moments of a gesture: true once, each time s passes one of them
const passed=(m,s,L)=>{const o=m.emS;m.emS=s;return o!==undefined&&s>o&&L.some(t=>o<t&&s>=t)};
const every=(a,b,d)=>{const L=[];for(let t=a;t<b;t+=d)L.push(t);return L},CLAPS=every(.42,2.9,.29);
// ---- sitting on the ground: everything that sits uses this
// one leg with its ankle at A and its knee towards P, both in the survivor's own space
const _sa=V(0,0,0),_sb=V(0,0,0),_sc=V(0,0,0),_sd=V(0,0,0);
function legPole(m,S,A,P){const H=m['L'+S],K=m['L'+S+'k'];_lq0.copy(m.hips.quaternion).invert();_sa.copy(A).sub(m.hips.position).applyQuaternion(_lq0).sub(H.position);let d=clamp(_sa.length(),.12,THI+ANK-.004);_sa.setLength(d);
  const a=Math.acos(clamp((THI*THI+d*d-ANK*ANK)/(2*THI*d),-1,1));_sb.copy(_sa).normalize();_sc.copy(P).applyQuaternion(_lq0).addScaledVector(_sb,-_sb.dot(_sc.copy(P).applyQuaternion(_lq0))).normalize();
  _sd.copy(_sb).multiplyScalar(Math.cos(a)*THI).addScaledVector(_sc,Math.sin(a)*THI);_sc.copy(_sa).sub(_sd).normalize();
  // the knee bends about its own side axis, so the calf stays in line with the thigh
  _sb.copy(_sd).normalize().negate();const z=V(0,0,0).crossVectors(V(0,0,0).crossVectors(_sb,_sc),_sb).normalize().negate(),x=V(0,0,0).crossVectors(_sb,z);H.quaternion.setFromRotationMatrix(_hm4.makeBasis(x,_sb,z));
  K.quaternion.setFromUnitVectors(DOWN,_sc.applyQuaternion(_lq0.copy(H.quaternion).invert()))}
// q: how far down, 0 to 1. cross: with the legs crossed, or else with the knees up
function seat(m,q,cross){const h=m.hips.position,y0=h.y;h.y=lerp(y0,cross?.16:.17,q);h.x*=1-q;h.z=lerp(h.z,-.1,q);m.hips.rotation.set(lerp(m.hips.rotation.x,cross?-.1:-.22,q),m.hips.rotation.y*(1-q),m.hips.rotation.z*(1-q));
  if(m.ft)for(const f of m.ft)f.f=f.a=0;const mid=Math.sin(q*Math.PI);
  for(const[S,g]of[['R',-1],['L',1]]){const F=cross?V(-g*.13,.085+(g>0?.015:0),g>0?.34:.2):V(g*.13,SOLE,g>0?.44:.37);
    legPole(m,S,V(g*.1,SOLE,0).lerp(F,ease(0,.8,q)),cross?V(g*ease(.3,1,q)*1.3,.35,1-.7*ease(.3,1,q)):V(g*.25,.3,1))}
  m.up.rotation.x+=(cross?.08:.2)*q+.35*mid;m.head.rotation.x-=.15*mid}
// push-ups: flat on the toes and the hands. k: 0 arms straight, 1 chest at the ground
function plank(m,k){const y=lerp(.47,.25,k);m.hips.position.set(0,y,-.12);m.hips.rotation.set(1.31+k*.13,0,0);m.up.rotation.set(-.04,0,0);m.head.rotation.set(-.55,0,0);
  for(const S of['LR','LL']){m[S].rotation.set(.02,0,S==='LR'?-.03:.03);m[S+'k'].rotation.set(.04,0,0)}
  m.g.updateMatrixWorld(true);for(const S of['R','L']){const x=S==='R'?-1:1,p=m.g.localToWorld(V(x*.3,.1,.42)),q=m.up.worldToLocal(p);reach(m,S,q,x,.1,-.5);handFlat(m,S)}}
// the palm down on the ground, fingers ahead
const _hf=new THREE.Quaternion(),_hg=new THREE.Quaternion();
function handFlat(m,S){m.up.getWorldQuaternion(_hg).invert().multiply(m.g.quaternion);handTo(m,S,V(0,0,1).applyQuaternion(_hg).toArray(),V(0,-1,0).applyQuaternion(_hg).toArray())}
// turn a hand so that the fingers point along d and the palm faces n (both seen from the chest). k: how much of the way
const _hd=V(0,0,0),_hn=V(0,0,0),_hx=V(0,0,0),_hm4=new THREE.Matrix4(),_hp=new THREE.Quaternion();
function handTo(m,S,d,n,k=1){_hd.set(-d[0],-d[1],-d[2]).normalize();_hn.set(...n).addScaledVector(_hd,-_hd.dot(_hn.set(...n))).normalize();_hx.crossVectors(_hd,_hn);
  _hp.copy(m[S].quaternion).multiply(m[S+'e'].quaternion).invert().multiply(_hf.setFromRotationMatrix(_hm4.makeBasis(_hx,_hd,_hn)));m[S+'h'].quaternion.slerp(_hp,k)}
const gesturePose1=gesturePose;
gesturePose=function(m,k,p,t,v){
  const e=k.startsWith('em_')&&k.slice(3);if(!e||!EMO[e])return gesturePose1(m,k,p,t,v);
  if(v>.6){m.a.g='';return}
  const T=GEST[k],s=p*T,w=ease(0,.32,s)*(1-ease(T-.4,T,s)),
    h=(S,x,y,z,...pole)=>{const g=S==='R'?-1:1;reach(m,S,V(lerp(.24*g,x*g,w),lerp(-.06,y,w),lerp(.05,z,w)+Math.sin(w*Math.PI)*.08),...(pole.length?[pole[0]*g,pole[1],pole[2]]:S==='R'?PR:PL))};
  hideArms(m);EMO[e](m,w,s,t,h)};
const voiceK=m=>m.vk??=.88+Math.random()*.3;                      // how high this one's voice is
const EMO={
  sit(m,w,s,t,h){const q=ease(0,.75,s),b=Math.sin(t*1.3)*.008;seat(m,q,false);m.head.rotation.y+=Math.sin(t*.5)*.4*q;m.up.rotation.x+=b;
    for(const[S,g]of[['R',-1],['L',1]]){const k=kneeAt(m,S);h(S,lerp(.24,Math.abs(k.x)-.03,q),lerp(-.06,k.y+.07,q),lerp(.05,k.z+.01,q),.8,-.7,-.2);handTo(m,S,[-g*.25,-.6,.75],[0,-.8,-.6],q)}},
  salute(m,w,s,t,h){const up=ease(.1,.42,s)*(1-ease(1.5,1.9,s));m.up.rotation.x-=.07*w;m.head.rotation.x-=.05*w;m.head.updateMatrix();const at=V(-.1,.2,.16).applyMatrix4(m.head.matrix),d=V(.86,.42,.12).normalize();
    reach(m,'R',V(-.24,-.06,.05).lerp(at.addScaledVector(d,-.13),up).add(V(-.06,0,.16).multiplyScalar(Math.sin(up*Math.PI))),-1,-.4,-.05);handTo(m,'R',[d.x,d.y,d.z],[.2,-.8,.5],up);
    h('L',.225,-.1,.01,.9,-.1,-.5);handTo(m,'L',[0,-1,.05],[-1,0,0],w);legTo(m,'R',-.075,tipY(0),0);legTo(m,'L',.075,tipY(0),0);if(m.ft){m.ft[0].a=-.12;m.ft[1].a=.12}},
  laugh(m,w,s,t,h){if(passed(m,s,[.25]))emoSnd(m,'laugh',voiceK(m));const j=Math.abs(Math.sin(t*9.5))*w,sl=Math.sin(s*2.4);m.up.rotation.x+=(.28+sl*.3)*w+j*.07;m.head.rotation.x+=(-.16-sl*.28)*w+j*.05;m.up.position.y=.03+j*.014;m.hips.position.y-=.03*w;
    h('R',.06,.06+j*.012,.235,1,-.35,-.1);h('L',.02,.0+j*.012,.235,1,-.35,-.1);m.Rh.rotation.set(0,1.5,.3);m.Lh.rotation.set(0,-1.5,-.3)},
  facepalm(m,w,s,t,h){const u=ease(.1,.5,s)*(1-ease(2.2,2.7,s)),n=Math.sin(Math.max(0,s-.8)*4.2)*u;m.head.rotation.x+=.36*u;m.head.rotation.y+=n*.16;m.up.rotation.x+=.1*u;
    m.head.updateMatrix();const at=V(.045,.21,.15).applyMatrix4(m.head.matrix),d=V(.42,.9,.05).normalize(),b=V(0,-.35,-1);reach(m,'R',V(-.24,-.06,.05).lerp(at.addScaledVector(d,-.07).addScaledVector(b,-.03),u).add(V(-.03,0,.13).multiplyScalar(Math.sin(u*Math.PI))),-.8,-.9,.1);handTo(m,'R',[d.x,d.y,d.z],[b.x,b.y,b.z],u);h('L',.25,-.05,.06)},
  clap(m,w,s,t,h){const q=((s-.42)/.29%1+1)%1,o=Math.sin(q*Math.PI);if(passed(m,s,CLAPS))emoSnd(m,'clap');m.head.rotation.x-=.04*w;m.up.rotation.x+=.02*o*w;
    h('R',.05+o*.1,.27-o*.02,.33,.7,-1,-.2);h('L',.05+o*.1,.3+o*.02,.33,.7,-1,-.2);handTo(m,'R',[.25,.75,.6],[1,-.1,-.2],w);handTo(m,'L',[-.25,.75,.6],[-1,-.1,-.2],w)},
  shrug(m,w,s,t,h){const u=pulse(.1,.45,.95,1.5,s);m.head.rotation.z+=.22*u;m.head.rotation.x-=.05*u;m.up.rotation.x-=.05*u;for(const[S,g]of[['R',-1],['L',1]]){h(S,.24+.13*u,-.06+.3*u,.05+.2*u,.35,-1,-.35);handTo(m,S,[g*.85,.1,.5],[-g*.1,1,.1],u)}},
  bow(m,w,s,t,h){const u=pulse(.1,.8,1.2,2.1,s);m.up.rotation.x+=.95*u;m.hips.rotation.x+=.18*u;m.hips.position.z-=.1*u;m.head.rotation.x+=.1*u;legTo(m,'R',-.1,tipY(0),-.16*u);legTo(m,'L',.1,tipY(0),.1*u);
    reach(m,'R',V(lerp(-.24,.06,u),lerp(-.06,.13,u),lerp(.05,.25,u)),-1,-.3,-.1);m.Rh.rotation.set(0,1.5*u+1.2*(1-u),.2);h('L',.24+.22*u,.05+.1*u,-.12*u,1,-.2,-.5)},
  flex(m,w,s,t,h){const b=s<1.7,u=b?pulse(.1,.45,1.4,1.75,s):pulse(1.75,2.1,2.9,3.35,s),j=Math.sin(t*21)*.006*u;
    if(b){m.up.rotation.x-=.1*u;h('R',lerp(.24,.37,u),lerp(-.06,.68,u)+j,lerp(.05,.1,u),1,.05,-.05);h('L',lerp(.24,.37,u),lerp(-.06,.68,u)+j,lerp(.05,.1,u),1,.05,-.05);m.head.rotation.y+=.5*Math.sin((s-.45)*2.4)*u}
    else{m.up.rotation.x+=.2*u;m.up.rotation.y+=.3*u;m.head.rotation.x-=.2*u;h('R',lerp(.24,.03,u),lerp(-.06,.1,u)+j,lerp(.05,.3,u),1,.1,0);h('L',lerp(.24,.09,u),lerp(-.06,.1,u)+j,lerp(.05,.31,u),1,.1,0)}},
  no(m,w,s,t,h){m.head.rotation.y+=Math.sin(s*8.5)*.42*w;const x=Math.sin(s*8.5+.6)*.06;h('R',.17+x,.3,.36,.6,-1,-.3);h('L',.17-x,.3,.36,.6,-1,-.3);handTo(m,'R',[.1,1,.1],[0,0,1],w);handTo(m,'L',[-.1,1,.1],[0,0,1],w)},
  cry(m,w,s,t,h){if(passed(m,s,[.5,1.6,2.7]))emoSnd(m,'sob',voiceK(m));const j=Math.pow(Math.abs(Math.sin(s*2.85)),3)*w;m.up.rotation.x+=.24*w+j*.05;m.up.position.y=.03+j*.012;m.head.rotation.x+=.3*w+j*.06;m.head.updateMatrix();
    for(const S of['R','L']){const g=S==='R'?-1:1,at=V(g*.06,.19,.16).applyMatrix4(m.head.matrix),d=V(-g*.2,.95,.1).normalize();at.addScaledVector(d,-.08);h(S,at.x*g,at.y,at.z+.03,.7,-1,.1);handTo(m,S,[d.x,d.y,d.z],[0,-.3,-1],w)}},
  pushup(m,w,s,t,h){const b=poseNow(m),P=1.5;if(s<.5){m.hips.rotation.y*=1-w;hitMix(m,b,KNEEL_UP,ease(0,.5,s),true);onGround(m);return}if(s<.9){plank(m,0);return}
    const q=(s-.9)%P/P,k=pulse(.08,.42,.5,.85,q);plank(m,k)},
  air(m,w,s,t,h){const b=t*7.6,a=Math.sin(b);m.hips.position.y-=(.07+.025*Math.abs(a))*w;m.up.rotation.x-=.12*w;m.up.rotation.y-=.25*w;m.head.rotation.x+=Math.max(0,Math.sin(b))*.42*w;m.head.rotation.y+=.2*w;
    legTo(m,'R',-.17,tipY(0),-.1);legTo(m,'L',.17,tipY(0),.14);h('R',.05,.04+Math.sin(b*2)*.07,.27,1,-.2,-.3);h('L',.4,.27+Math.sin(t*1.9)*.05,.27);m.Lh.rotation.set(-.4,-.6,0)}};
Object.assign(window.GF,{EMOTES,EMO});
