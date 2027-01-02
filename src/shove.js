// ---------- shoving and kicking the dead away ----------
// V: with somebody dead in front of me I shove it back with both hands. If it is already stumbling, if it crawls, or if I come running, I kick it instead,
// and that often puts it on its back. With nobody near, V is still the binoculars. The host decides what it does (hostShove), and everybody sees the
// stumble through the same fields as any other blow: rk 10 is a shove, 11 a kick, and the way it goes is in the punch code (hits.js).
Object.assign(OVER,{shovez:1,kickz:1});Object.assign(GEST,{shovez:.58,kickz:.74});PUNCH.push(.8,1.1);
const SHV={shovez:{hit:.17,r:1.5,cost:16,cd:.62},kickz:{hit:.29,r:1.65,cost:22,cd:.85}};
let shvT=0,shvK='',shvTired=0,shvGo=null;                       // what is left of the move: my steps are short meanwhile
const shvFoe=z=>z.st!==3&&!rides(z)&&!z.cl&&!z.hu&&!kind(z)&&Math.abs(z.y-me.y)<1.3;
const crawlsZ=z=>TYPES[z.t].low||!TYPES[z.t].gun&&noLegs(z);
const stumbles=z=>!isDown(z)&&z.rk>9&&hitAge(z)<.95;
// the ones I would reach, nearest first
function shvReach(r,cone=.45){const s=Math.sin(me.yaw),c=Math.cos(me.yaw),L=[];for(const z of zeds.values()){if(!shvFoe(z)||isDown(z))continue;const[x,y]=nearBody(z,me.x,me.z),dx=x-me.x,dz=y-me.z,d=Math.hypot(dx,dz)||.01;
    if(d<r+TYPES[z.t].r-.4&&(dx*s+dz*c)/d>cone&&!walled(me.x,me.z,z.x,z.z)&&ray(me.x,me.y+1,me.z,dx/d,0,dz/d,d,false)>=d-.1)L.push({z,d})}return L.sort((a,b)=>a.d-b.d)}
const canShove=()=>!me.st&&!me.safe&&!(me.car>=0)&&!me.lad&&!me.bed&&!me.fi&&!me.kd&&!me.rd&&!me.use&&!me.rv&&!me.bino&&!me.gr&&!ui&&!(shvT>0)&&!(me.swing>.3);
function vKey(){if(me.rd==='haul')return;if(!me.bino&&me.car<0&&shvReach(2.5,.2).length){shove();return}if(!me.bino&&me.car<0&&doorKick())return;lookFar(!me.bino)}
function shove(D){if(!canShove())return false;const L=D?[]:shvReach(2.3,.2),z=L[0]?.z,k=D||z&&(crawlsZ(z)||stumbles(z))||me.v>5?'kickz':'shovez',K=SHV[k];
  if(me.stam<K.cost){if(!(shove.t>g.t)){shove.t=g.t+4;log('You are too tired to push')}return false}
  me.stam-=K.cost;me.re=me.reN=0;me.fill=null;me.heal=0;me.cr=0;searching=null;const run=me.v>5;me.cd=Math.max(me.cd,K.cd);shvT=GEST[k];shvK=k;shvTired=1.05;gesture(k);sfx('swing',undefined,0,0,{e:k==='kickz'?.7:1.1});if(z)me.face=me.yaw;
  // a step in, so that it lands on the one who is just out of reach
  {const gap=z?L[0].d-TYPES[z.t].r+.4-(k==='kickz'?1.35:1.15):0;shvGo=gap>.02?{t:K.hit,v:Math.min(4,gap/K.hit),x:(z.x-me.x)/L[0].d,z:(z.z-me.z)/L[0].d}:null}
  if(D){const gap=doorRel(D,me.x,me.z).n-KICKN;me.face=Math.atan2(-D.nx,-D.nz);if(Math.abs(gap)>.02)shvGo={t:K.hit,v:clamp(gap/K.hit,-3,4),x:-D.nx,z:-D.nz}}
  setTimeout(()=>{if(me.st||me.kd||me.gk!==k)return;if(D){doorHit(D,run);return}const H=shvReach(K.r).slice(0,k==='shovez'?2:1);if(!H.length)return;shove.seen=(shove.seen||0)+1;
    for(const{z}of H){const l=Math.hypot(z.x-me.x,z.z-me.z)||1,a=Math.atan2(Math.sin(me.yaw)+(z.x-me.x)/l,Math.cos(me.yaw)+(z.z-me.z)/l),e={k:'shv',i:z.id,a:Math.round(a*100)/100,w:k==='kickz'?1:0,r:run?1:0};
      if(net.host)hostShove(e,net.id);else{net.event(e);if(z.t!==OX)punched(z.lo??={},Math.sin(a),Math.cos(a),e.w?11:10,0,1)}sfx(e.w?'punch':'thud',z.x,z.y+1.1,z.z);sfx('wear',z.x,z.y+1.1,z.z,{v:.35})}
    learn(1,.6);landed1(k==='kickz')},K.hit*1000);return true}
// how fast it goes back at first, by kind: runners are light, the big one hardly moves
const SHVV=[4.4,5,1.5,4.6,3.4,3.3];
function hostShove(e,from){const z=zeds.get(e.i),P=everyone().find(p=>p.id===from);if(!net.host||!z||z.st===3||!P||P.st||Math.hypot(P.x-z.x,P.z-z.z)>3.2)return;if(z.t===OX)return;const a=F(e.a);shoved(z,a,e.w?1:0,e.r?1:0,from);
  // whoever stands right behind it is pushed back too
  if(!isDown(z)&&z.t!==2){let n=0;for(const o of zeds.values())if(o!==z&&n<2&&o.t!==OX&&o.st!==3&&!isDown(o)&&!o.cl&&!o.hu&&!TYPES[o.t].gun&&o.t!==2&&Math.abs(o.y-z.y)<1){const dx=o.x-z.x,dz=o.z-z.z,d=Math.hypot(dx,dz)||1;if(d<1.05&&(dx*Math.sin(a)+dz*Math.cos(a))/d>.5){n++;shoved(o,a,0,0,from,.55)}}}}
// also for others who push the dead away: shoved(z, direction, 1 for a kick, 1 for at a run, who, how hard)
function shoved(z,a,kick,run,by,pow=1){const was=stumbles(z),low=crawlsZ(z),T=TYPES[z.t],v=(SHVV[z.t]??2.6)*(low?.7:1)*(kick?1.1:1)*(run?1.15:1)*pow,s=Math.sin(a),c=Math.cos(a);
  z.poise=(z.poise||0)+(kick&&(was||run)?30:0);z.kx=z.kz=0;const sh=z.shot;hitZed(z.id,kick?7:0,0,0,by,0,0,0);z.shot=sh;if(z.st===3){z.dx=s*6;z.dz=c*6;return}
  hitWith(z,0,s,c,kick?11:10,0);z.kx=s*v;z.kz=c*v;if(isDown(z)){z.kx*=.6;z.kz*=.6}
  z.stg=z.t===2?.3:(kick?1:.9)*Math.max(.7,pow);if(z.st===2&&z.t!==2){z.st=1;z.at=0;z.done=1;z.op=null}if(z.sc&&z.t===3){z.sc=0;z.st=1}}      // a scream stops too
// ---- the one who is pushed: backwards on its heels with the arms going round
const shvDir=z=>wrap((z.pc/10|0)/64*TAU-z.yaw);
function stumbleGo(z){if(!stumbles(z)||crawlsZ(z)||TYPES[z.t].gun)return null;const a=hitAge(z);return{v:(SHVV[z.t]??2.6)*Math.exp(-3*a)*(1-ease(.7,.95,a)),rel:shvDir(z)}}
function stumblePose(m,z,a,gun){if(a>.95)return;const r=shvDir(z),f=Math.cos(r),s=Math.sin(r),q=z.t===2?.35:crawlsZ(z)?.4:gun?.55:1,b=pulse(0,.1,.28,.92,a)*q,w=Math.sin(a*15+z.id)*b;
  m.up.rotation.x+=f*.55*b;m.up.rotation.z-=s*.45*b-w*.08;m.head.rotation.x-=f*.42*b;m.head.rotation.z+=s*.3*b+w*.12;if(crawlsZ(z))return;
  m.hips.position.y-=.05*b;m.hips.position.z+=f*.05*b;if(gun)return;
  const wd=(z.wd||0)&3;if(!(wd&2)){m.R.rotation.x=lerp(m.R.rotation.x,-.75+w*.7,b);m.R.rotation.z=lerp(m.R.rotation.z,-1.15+w*.25,b);m.Re.rotation.x=lerp(m.Re.rotation.x,-.55,b)}
  if(!(wd&1)){m.L.rotation.x=lerp(m.L.rotation.x,-.75-w*.7,b);m.L.rotation.z=lerp(m.L.rotation.z,1.15+w*.25,b);m.Le.rotation.x=lerp(m.Le.rotation.x,-.55,b)}}
// ---- the one who pushes. The weapon stays in the hand: a long gun is turned across and pushed with
{const was=overPose;overPose=function(m,s,k,p,t,gun){if(k==='shovez')return shovePose(m,s,p);if(k==='kickz')return kickPose(m,s,p);was(m,s,k,p,t,gun)}}
const planted=(m,f=0)=>{const F=m.ft;if(!F)return;legTo(m,'L',F[1].x,F[1].y,F[1].z+f);legTo(m,'R',F[0].x,F[0].y,F[0].z)};
function shovePose(m,s,p){const wind=pulse(0,.14,.17,.32,p),k=pulse(.15,.32,.46,.95,p),on=ease(0,.14,p)*(1-ease(.72,1,p)),W=WEP[s.w],i=m.wm.findIndex(w=>w.visible),w=m.wm[i],still=1-(m.go||0);
  // the weight goes back a little, then forward on to the left foot
  m.hips.position.z+=(.13*k-.05*wind)*still;m.hips.position.y-=.07*k+.03*wind;if(m.ft){const F=m.ft[1];F.z+=.2*k*still;F.y+=Math.sin(clamp(p/.34,0,1)*Math.PI)*.05*still;planted(m)}
  m.up.rotation.x+=.3*k-.12*wind;m.head.rotation.x-=.2*k;
  if(w&&!W.melee&&GRIP[i]){const G=GRIP[i],ql=i===1?HOLD.LP:HOLD.L,long=i!==1&&i!==6;
    if(long){_mw.setFromEuler(_oe.set(0,Math.PI/2-.2,.4,'ZYX'));w.quaternion.slerp(_mw,on);w.position.lerp(_mo.set(-.14,.36,.27-.04*wind+.25*k),on)}else{w.position.z-=.08*on;w.position.y-=.05*on}w.updateMatrix();
    hand(m,'R',onGun(w,G[0],HOLD.R),w,HOLD.R);if(long)hand(m,'L',onGun(w,G[1],ql),w,ql);else palm(m,'L',on,k,wind);return}
  // the two-handed ones are pushed with the free left hand, bare hands push together
  if(w&&W.melee)m.up.rotation.y-=.3*k;palm(m,'L',on,k,wind);if(!w)palm(m,'R',on,k,wind)}
function palm(m,S,on,k,wind){const g=S==='L'?1:-1;withArm(m,S,on,()=>{hand(m,S,V(g*lerp(.17,.11,k),lerp(.3,.48,k),.24-.05*wind+.31*k));m[S+'h'].rotation.set(-1.25,g*-.2,0)})}
function kickPose(m,s,p){const up=ease(0,.3,p)*(1-ease(.62,.98,p)),out=pulse(.27,.4,.5,.72,p),F=m.ft?.[0];if(!F)return;
  // the knee comes up, the sole goes out at belly height, and the foot is set down again in front of where it was
  m.hips.position.z+=.07*out-.04*up;m.hips.position.y-=.035*up;m.hips.position.x+=.05*up;m.hips.rotation.x-=.24*out+.06*up;m.hips.rotation.y+=.3*out;
  const A=V(F.x,F.y,F.z).lerp(V(-.11,.56,.3),up*(1-out)).lerp(V(-.05,.86,.84),out);F.x=A.x;F.y=A.y;F.z=A.z;F.f=lerp(F.f,-.95,Math.max(out,up*.5));
  if(m.ft)m.ft[1].f*=1-up;planted(m);m.up.rotation.x+=.1*up-.12*out;m.up.rotation.y-=.35*out;m.head.rotation.x+=.1*up+.1*out;
  const w=m.wm.find(w=>w.visible);if(!w||WEP[s.w].melee)withArm(m,'L',up*.8,()=>hand(m,'L',V(.38,.16,.2-.2*out)));if(!w)withArm(m,'R',up*.8,()=>hand(m,'R',V(-.34,.2,.1-.18*out)))}
function shvLunge(dt){const q=shvGo;if(!q)return;if((q.t-=dt)<-.01||me.st||me.kd){shvGo=null;return}me.vx=q.x*q.v;me.vz=q.z*q.v}
function shvStep(dt){shvTired=Math.max(0,shvTired-dt);if(shvT>0){shvT-=dt;if(me.st||me.kd)shvT=0}}
const shvSlow=()=>shvT>0?shvK==='kickz'?.35:.5:1;
{const was=net.on.event;net.on.event=(from,e)=>{if(e?.k==='shv'){if(mode!=='menu'&&net.host&&mates.has(from))hostShove(e,from);return}was(from,e)}}
const shoveHint=()=>{if(shove.seen>5||!canShove())return'';const L=shvReach(1.9);return L.length?'V: '+(crawlsZ(L[0].z)||stumbles(L[0].z)?'kick it away':'shove it away'):''};
setTimeout(()=>Object.assign(GF,{shove:{shove,shoved,hostShove,vKey,shvReach,stumbles}}),0);
