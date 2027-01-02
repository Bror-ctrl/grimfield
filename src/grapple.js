// ---------- held by the dead, and blocking ----------
// A zombie that gets close from the front sometimes takes hold instead of hitting (grabTry, on the host: z.gb, and z.st 8 for everybody). Whoever it has
// decides the rest on their own PC: me.gr = {id, t, p, n}: how far they have pushed it off and how often it has bitten. It travels as `gr`.
// Hold the right button with fists or something to hit with: guard up (`gd`). Blows from the front land on it and cost stamina.
Object.assign(OVER,{blkh:1});Object.assign(GEST,{blkh:.34});
const GDIST=.66,GRABP=[.17,.15,.24,.17],grabCool=new Map(),whoP=id=>id===net.id?me:mates.get(id),okGr=a=>Array.isArray(a)&&a.length===3?{id:F(a[0])|0,n:clamp(F(a[1])|0,0,99),p:clamp(F(a[2])/20,0,1)}:null;
let blkT=0,blkAt=0,grabWait=null;      // grabWait: the news came before the zombie did
// ---- the host: taking hold, and holding on
function grabTry(z,p){const P=whoP(p.id),q=GRABP[z.t];if(!q||!P||p.car>=0||P.st||P.kd||P.safe||P.gr||P.gd||P.hl||P.bed||(p===P?P.ld:P.lad)||z.h&&z.op||(z.wd||0)&3||noLegs(z)||Math.random()>q*(grabTry.k??1)||(grabCool.get(p.id)||0)>g.t)return false;
  const dx=z.x-P.x,dz=z.z-P.z;if(Math.cos(Math.atan2(dx,dz)-(P.face??0))<.1)return false;for(const o of zeds.values())if(o.gb===p.id)return false;
  z.gb=p.id;z.gt=0;z.ga=Math.atan2(dx,dz);z.st=8;z.at=0;z.op=null;z.done=1;grabCool.set(p.id,g.t+16);const e={k:'grb',i:z.id};p.id===net.id?grabbed(e):net.event(e,p.id);return true}
function grabEnd(z){z.gb=null;if(z.st===8){z.st=1;z.at=.5;z.done=1}}
function grabHold(z,T,dt){const P=whoP(z.gb);z.gt+=dt;if(!P||P.st||P.kd||P.car>=0||z.stg>0||isDown(z)||z.gt>14||(P.gr?.id!==z.id&&z.gt>1.3)||Math.hypot(P.x-z.x,P.z-z.z)>2.4){grabEnd(z);return false}
  z.st=8;z.v=0;z.ga=turn(z.ga,P.face??z.ga,dt*4);const D=GDIST*(z.t===2?1.14:1),X=P.x+Math.sin(z.ga)*D,Z=P.z+Math.cos(z.ga)*D,k=1-Math.exp(-dt*11);z.x=lerp(z.x,X,k);z.z=lerp(z.z,Z,k);push(z,.24,z.y);z.y=standAt(z.x,z.z,z.y);z.kx=z.kz=0;z.yaw=turn(z.yaw,Math.atan2(P.x-z.x,P.z-z.z),dt*12);z.tg=z.gb;z.al=Math.max(z.al||0,6);return true}
// ---- mine
function grabbed(e){const z=zeds.get(e.i);grabWait=z||e.w?null:{i:e.i,w:1,t:.9};if(!z||me.st||me.safe||me.car>=0||me.kd||me.gr||me.lad)return;me.gr={id:z.id,t:0,p:0,n:0,b:1.55,tap:0};me.aim=me.ads=me.bino=false;me.re=me.reN=0;me.fill=null;me.heal=0;me.use=null;me.cr=0;me.swing=0;searching=null;if(me.cv)leaveCover();if(ui)closeBag();me.gk='';keys.delete('KeyF');sfx('snarl',z.x,z.y+1.4,z.z);sfx('wear');camHit(.03,-.03,.04)}
function grabOff(free){const q=me.gr;if(!q)return;me.gr=null;grabBar.hidden=true;const z=zeds.get(q.id),e={k:'grf',i:q.id,f:free?1:0};net.host?hostFree(e,net.id):net.event(e);if(!free||!z)return;grabbed.won=(grabbed.won||0)+1;
  gesture('shovez');shvT=GEST.shovez*.7;shvK='shovez';me.cd=Math.max(me.cd,.3);sfx('thud',z.x,z.y+1.1,z.z);learn(1,2);landed1(false)}
function hostFree(e,from){const z=zeds.get(e.i),P=whoP(from);if(!z||z.gb!==from||!P)return;grabEnd(z);grabCool.set(from,g.t+13);if(e.f)setTimeout(()=>{if(zeds.has(z.id)&&z.st!==3)shoved(z,Math.atan2(z.x-P.x,z.z-P.z),0,1,from,1.05)},90)}
// each tap pushes it a bit further off. Tired arms push less
function grabTap(){const q=me.gr;if(!q||q.t<.15)return;const z=zeds.get(q.id);q.p+=(me.stam>12?.135:.075)*(weak()?.75:1)*(z?.t===2?.72:1)*(1+level(1)*.05);me.stam=Math.max(0,me.stam-3.2);q.tap=1;shvTired=.6;camHit(rand(-.006,.006),.006,rand(-.01,.01));if(Math.random()<.3)sfx('wear')}
function grabStep(dt){const q=me.gr;if(!q){if(grabWait&&(zeds.has(grabWait.i)||(grabWait.t-=dt)<0))grabbed(grabWait);return}const z=zeds.get(q.id);q.t+=dt;if(fire&&!fired){fired=true;grabTap()}fire=me.aim=false;me.use=null;me.heal=0;
  if(!z||z.st===3||me.st||me.kd||me.car>=0||q.t>.9&&z.st!==8){me.gr=null;grabBar.hidden=true;if(z)net.host?hostFree({i:q.id},net.id):net.event({k:'grf',i:q.id,f:0});return}
  q.tap=Math.max(0,q.tap-dt*6);q.p=Math.max(0,q.p-dt*.2);if(q.p>=1)return grabOff(true);
  if((q.b-=dt)<0){q.b=1.5;q.n++;setTimeout(()=>{if(me.gr!==q||me.st)return;const T=TYPES[z.t];blood(me.x+Math.sin(me.face)*.15,me.y+1.45,me.z+Math.cos(me.face)*.15,6);sfx('flesh',me.x,me.y+1.4,me.z);hurt(T.d*.8+3);camHit(.02,-.03,.05);bitten(T)},230)}
  grabBar.hidden=false;grabBar.firstChild.style.width=Math.round(q.p*100)+'%'}
const grabFace=dt=>{const z=me.gr&&zeds.get(me.gr.id);if(z)me.face=turn(me.face,Math.atan2(z.x-me.x,z.z-me.z),dt*12)},grabPace=()=>me.gr?0:1;
const grabBar=document.createElement('div');grabBar.hidden=true;grabBar.id='grabbar';grabBar.append(document.createElement('i'));document.body.append(grabBar);{const s=document.createElement('style');s.textContent='#grabbar{position:fixed;left:50%;bottom:24%;width:190px;height:7px;margin-left:-95px;border-radius:4px;background:#0009;overflow:hidden;pointer-events:none}#grabbar[hidden]{display:none}#grabbar i{display:block;height:100%;width:0;background:#e0c36a}';document.head.append(s)}
const grabHint=()=>me.gr?'Tap F to push it off':'';
addEventListener('keydown',e=>{if(!me.gr||ui||!playing||e.target.tagName==='INPUT')return;if(e.code==='KeyF'||e.code==='KeyV'||e.code==='Space'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)grabTap()}else if(!['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight','Escape','Enter','KeyL'].includes(e.code))e.stopImmediatePropagation()},true);
// ---- guard
const canGuard=()=>me.aim&&WEP[me.w].melee&&!me.st&&!me.kd&&!me.gr&&!(me.car>=0)&&!me.lad&&!me.bed&&!me.fi&&!me.rd&&!me.use&&!me.heal&&!ui&&!(me.swing>.12)&&!(shvT>0)&&me.stam>1,guardUp=()=>blkT>0;
function guardStep(dt){blkT=canGuard()?blkT+dt:0;me.gd=blkT>.09?1:0}
const GCOST={0:1.55,4:1.45,13:1.45,10:1.1},GLEAK={0:.3,4:.25,13:.25};
// does my guard take this blow? Raised just before it lands, it costs little and throws them off
function blocked(d,from,kind){if(blkAt&&performance.now()-blkAt<60)return true;if(!me.gd||me.st||me.safe||!(kind>3&&kind<8))return false;const dx=from.x-me.x,dz=from.z-me.z,a=Math.atan2(dx,dz);if(Math.cos(a-me.yaw)<.35)return false;
  const sharp=blkT<.34,ox=from.t===OX,cost=(7+d*.42)*(GCOST[me.w]||1)*(sharp?.45:1),l=Math.hypot(dx,dz)||1,held=me.stam>=cost;me.stam=Math.max(0,me.stam-cost);shvTired=Math.max(shvTired,.8);blkAt=performance.now();
  const W=WEP[me.w],x=me.x+dx/l*.4,z=me.z+dz/l*.4,y=me.y+1.3,metal=from.t!==undefined&&TYPES[from.t].gun&&TYPES[from.t].w!==5&&me.w&&me.w!==5;
  gesture('blkh');sfx(metal?'tink':me.w?'thunk':'thud',x,y,z,{e:sharp?.5:.8});if(metal)for(let i=0;i<7;i++)bit(x,y,z,rand(-1.6,1.6),rand(.4,2.4),rand(-1.6,1.6),.016,rand(.15,.35),lin('#ffd98a'));else for(let i=0;i<3&&me.w;i++)bit(x,y,z,rand(-1,1),rand(.3,1.4),rand(-1,1),.02,.4,lin('#5d4630'));
  const back=held?sharp?.5:1.5:3.6;me.vx-=dx/l*back;me.vz-=dz/l*back;camHit(0,held?-.012:-.04,rand(-.02,.02));
  const leak=held?ox?.5:sharp?0:GLEAK[me.w]??.1:.6;if(leak)hurt(d*leak);if(!held){punched(me.hj,-dx,-dz,5,0,45);blkT=0;me.gd=0;me.aim=false;log('Your guard is broken')}
  if(from.id!==undefined&&zeds.get(from.id)===from&&!ox){const e={k:'blk',i:from.id,a:Math.round(a*100)/100,p:sharp?1:0};net.host?hostBlock(e,net.id):net.event(e)}blocked.n=(blocked.n||0)+1;learn(1,sharp?1.4:.7);return true}
function hostBlock(e,from){const z=zeds.get(e.i),P=whoP(from);if(!z||z.st===3||!P||Math.hypot(P.x-z.x,P.z-z.z)>3.5||z.t===OX)return;if(e.p)shoved(z,F(e.a),0,0,from,.85);else shoved(z,F(e.a),0,0,from,.42)}
{const was=hurtBy;hurtBy=function(d,from,kind,part){if(blocked(d,from,kind))return;was(d,from,kind,part)}}
{const was=bitten;bitten=function(T){if(blkAt&&performance.now()-blkAt<60)return;was(T)}}
{const was=net.on.event;net.on.event=(from,e)=>{const k=e?.k;if(k==='grb'){if(!net.host&&mode!=='menu')grabbed(e);return}if(k==='grf'||k==='blk'){if(net.host&&mode!=='menu'&&mates.has(from))k==='grf'?hostFree(e,from):hostBlock(e,from);return}was(from,e)}}
// ---- how it looks. Guard: what is held goes across in front of the face, both fists up if there is nothing
const LONGB=[[-.25,.4,.36],[.86,.34,.38],[-.3,-.1,.95],.04,0],ONEB=[[-.17,.33,.36],[.5,.84,.2],[.3,-.35,.88],.05,-.12],BLKP={5:[[-.27,.4,.36],[.86,.38,.34],[-.3,-.1,.95],.04,0],14:LONGB,11:LONGB,12:[[-.26,.3,.37],[.9,.34,.26],[-.2,-.1,.97],.04,0],4:ONEB,13:ONEB,10:ONEB};
const HELDP=[[-.36,-.02,-.02],[-.34,.72,-.6],[0,-.6,-.72],0,0];
// what meleePose() starts from: the weapon at rest, ready, in guard, or kept out of the way while somebody hangs on
function guardMix(m,s,idle){const a=m.a,k=smooth(a.gd||0),h=smooth(a.gri||0);if(k>.001){const B=BLKP[s.w]||ONEB,b=poseMix(idle,B,k),j=a.g==='blkh'?pulse(0,.14,.24,1,a.gt/GEST.blkh):0;b[0][2]-=.1*j*k;b[0][1]-=.05*j*k;idle=b}return h>.001?poseMix(idle,HELDP,h):idle}
function guardTick(m,s,dt){const a=m.a,on=s.gd&&!s.swing&&!s.st?1:0;a.gd=clamp((a.gd||0)+(on?dt*7:-dt*6),0,1);a.gri=clamp((a.gri||0)+(s.gr?dt*6:-dt*5),0,1)}
function blkPose(m,s){const a=m.a,k=smooth(a.gd||0);if(k<.01||!WEP[s.w].melee)return;const j=a.g==='blkh'?pulse(0,.14,.24,1,a.gt/GEST.blkh):0;
  m.up.rotation.x+=(.1-.2*j)*k;m.head.rotation.x+=(.1+.1*j)*k;m.hips.position.y-=.05*k+.02*j;m.hips.position.z-=.05*j*k;if(m.ft&&(m.go||0)<.2)planted(m);
  if(!s.w){for(const S of'RL'){const g=S==='L'?1:-1;withArm(m,S,k,()=>{hand(m,S,V(g*.1,.5-.04*j,.25-.06*j));m[S+'h'].rotation.set(-.2,g*1.2,0)})}}
  else if(!CARRY[s.w]?.two)withArm(m,'L',k,()=>{hand(m,'L',V(.06,.4,.3-.05*j));m.Lh.rotation.set(-.9,-.3,0)})}
// held: leaning back from it, feet wide, pushing
function heldPose(m,s,t){const q=s.gv;if(!q)return;const k=smooth(m.a.gri||0),sw=Math.sin(q.t*4.3),p=q.p,b=q.b;m.up.rotation.x+=(-.16+.3*p-.1*b+.03*Math.sin(q.t*9))*k;m.up.rotation.y+=sw*.1*k;m.up.rotation.z+=sw*.05*k;m.head.rotation.x+=(-.08-.14*b)*k;m.head.rotation.y-=(.14+.5*b)*k;m.head.rotation.z-=(.1+.26*b)*k;
  m.hips.position.y-=(.07+.03*b)*k;m.hips.position.z-=(.04-.09*p)*k;m.hips.position.x+=sw*.025*k;if(m.ft){const A=m.ft[0],B=m.ft[1];A.z-=.24*k;A.x-=.04*k;B.z+=.1*k;B.x+=.03*k;planted(m)}
  // a long gun is turned across and held against its chest
  const i=m.wm.findIndex(w=>w.visible),w=m.wm[i],W=WEP[s.w];if(w&&!W.melee&&GRIP[i]&&i!==1&&i!==6){_mw.setFromEuler(_oe.set(0,Math.PI/2-.2,.35,'ZYX'));w.quaternion.slerp(_mw,k);w.position.lerp(_mo.set(-.14,.3,.25+.1*p-.05*b),k);w.updateMatrix();hand(m,'R',onGun(w,GRIP[i][0],HOLD.R),w,HOLD.R);hand(m,'L',onGun(w,GRIP[i][1],HOLD.L),w,HOLD.L);q.gun=1}else q.gun=0}
// the one that holds: bent over them, snapping. b: a bite, 0 to 1
function gripPose(m,z,now){const q=z.gv||{t:now/1000,b:0,p:0},t=q.t,b=q.b,p=q.p,sw=Math.sin(t*4.3),s=z.t===2?.8:1;walk(m,0,0);m.up.rotation.set((.34-.3*p+.3*b)*s,-sw*.1,-sw*.06);m.head.rotation.set(-.3+.16*p-.05*b+Math.abs(Math.sin(t*7.5))*.13*(1-b),Math.sin(t*3.1+z.id)*.2*(1-b)+.3*b,Math.sin(t*5.2)*.12*(1-b)+.22*b);
  m.hips.position.y-=.05+.02*b;m.hips.position.z+=.05*b-.06*p;m.R.rotation.set(-1.4,0,-.15);m.L.rotation.set(-1.4,0,.15);m.Re.rotation.x=m.Le.rotation.x=-.35;if(m.ft){const A=m.ft[0],B=m.ft[1];A.z+=.06;B.z-=.28;B.y+=Math.max(0,Math.sin(t*4.3))*.04;planted(m)}}
// both bodies together, when everybody has been posed: the hands go where the other one really is
function grabView(dt){for(const s of[me,...mates.values()]){const r=s.gr,z=r&&zeds.get(r.id),m=s===me?mine.m:s.m,Z=z&&models.get(z.id);if(!z||z.st===3||s.st||!m||!Z){if(s.gv){s.gv=null}continue}
    let q=s.gv;if(!q||q.id!==r.id)q=s.gv={id:r.id,t:0,p:0,n:r.n,bt:9,b:0};q.t+=dt;q.p=lerp(q.p,Math.min(1,r.p+(r.tap||0)*.12),1-Math.exp(-dt*12));if(r.n!==q.n){q.n=r.n;q.bt=0}q.bt+=dt;q.b=pulse(0,.24,.42,.95,q.bt);z.gv=q;
    const k=ease(0,.22,q.t);m.g.updateMatrixWorld(true);Z.g.updateMatrixWorld(true);const at=(M,T,S,bone,x,y,zz,on,flat)=>{const P=M.up.worldToLocal(T[bone].localToWorld(V(x,y,zz)));withArm(M,S,on,()=>{hand(M,S,P);M[S+'h'].rotation.set(flat?-1.3:-.7,S==='L'?-.25:.25,0)})};
    const wd=(z.wd||0)&3;if(!(wd&2))at(Z,m,'R','up',.2,.42,.1,k);if(!(wd&1))at(Z,m,'L','up',-.2,.42,.1,k);
    if(!q.gun){at(m,Z,'L','up',-.11,.33-.04*q.b,.25,k,1);if(!s.w)at(m,Z,'R','up',.11,.33-.04*q.b,.25,k,1)}Z.g.updateMatrixWorld(true);m.g.updateMatrixWorld(true)}
  for(const z of zeds.values())if(z.gv&&z.st!==8)z.gv=null}
setTimeout(()=>Object.assign(GF,{grapple:{grabTry,grabbed,grabTap,blocked}}),0);
