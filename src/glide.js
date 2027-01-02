// ---------- sliding and swimming ----------
// Crouch while sprinting slides: me.sl={t,a,v0}, friends get `sl`. The gun stays in the hands and can be fired.
// me.sw is 1 while I swim: everywhere the lake is deeper than SWIM.on. The body floats with its feet SWIM.f under the surface, so that
// treading water is standing upright with the head out, and nothing jumps when the feet leave the ground. Friends get `sw`.
// a.slk, a.swk and a.swh (lying flat in the water, from how fast I go) are worked out on every PC.
const SLIDE={T:1.05,min:5.1,cost:9},SWIM={on:1.34,off:1.2,f:1.3,slow:1.15,fast:1.95};
const canSlide=()=>me.v>SLIDE.min&&!me.cr&&!me.pr&&!me.st&&!me.safe&&me.car<0&&!me.lad&&!me.vl&&!me.kd&&!me.sw&&!me.bo&&!lame()&&!me.rv&&me.stam>SLIDE.cost&&me.y<standAt(me.x,me.z,me.y)+.08&&!inLake();
function slideTry(){if(!canSlide())return false;leaveCover();const v=Math.hypot(me.vx,me.vz);me.sl={t:0,a:Math.atan2(me.vx,me.vz),v0:Math.min(8,v*1.18),d:0};me.stam-=SLIDE.cost;me.cr=1;sfx('wear');sfx('shuffle');return true}
function slideMe(dt){const S=me.sl;if(!S)return false;if(me.st||me.kd||me.car>=0||me.vl||me.pr){me.sl=null;return false}
  S.t+=dt;const sn=Math.sin(S.a),cs=Math.cos(S.a),gy=standAt(me.x,me.z,me.y),hill=clamp((height(me.x-sn*.5,me.z-cs*.5)-height(me.x+sn*.5,me.z+cs*.5)),-.6,.6);
  const p=S.t/(SLIDE.T*(1+hill*.8)),v=S.v0*Math.pow(Math.max(0,1-p),.62),ox=me.x,oz=me.z,y0=me.y;me.x+=sn*v*dt;me.z+=cs*v*dt;push(me,.34,me.y);apartMe(ox,oz,dt,false);me.x=clamp(me.x,-LIM,LIM);me.z=clamp(me.z,-LIM,LIM);
  const g2=standAt(me.x,me.z,me.y),went=Math.hypot(me.x-ox,me.z-oz)/(dt||1);me.vy=me.y>g2+.02?me.vy-15*dt:0;me.y=Math.max(g2,me.y+me.vy*dt);if(y0-g2>0&&y0-g2<.3){me.y=g2;me.vy=0}
  me.v=went;me.vx=sn*went;me.vz=cs*went;me.face=turn(me.face,S.a,dt*12);
  if((S.d-=dt)<0&&v>1.5){S.d=.05;const c=dirtAt(me.x,me.z)>.3?cDust:cGrassBit;for(let i=0;i<2;i++)bit(me.x+sn*.5+rand(-.15,.15),me.y+.05,me.z+cs*.5+rand(-.15,.15),sn*v*.25+rand(-.8,.8),rand(.3,1.3),cs*v*.25+rand(-.8,.8),rand(.02,.05),rand(.25,.5),c)}
  if(p>=.9||went<v*.35||me.y>g2+.4||inLake()){me.sl=null;if((keys.has('ShiftLeft')||keys.has('ShiftRight'))&&keys.has('KeyW'))me.cr=0;me.slE=.25}
  return true}
const cGrassBit=new THREE.Color('#6f7f3a');

// ---- swimming ----
const swimD=(x,z)=>x<-210&&z<10&&lakeD(x,z)<0&&!deckAt(x,z)&&!iceAt(x,z)?LAKE.y-height(x,z):0;
// the edge of a dock in front of me that I can climb
function dockAt(){if(!me.sw)return null;const s=Math.sin(me.yaw),c=Math.cos(me.yaw);for(const D of DECKS){const x=clamp(me.x,D.x0+.3,D.x1-.3),z=clamp(me.z,D.z0+.3,D.z1-.3),E=[[me.x-D.x0,-1,0],[D.x1-me.x,1,0],[me.z-D.z0,0,-1],[D.z1-me.z,0,1]].filter(e=>e[0]<0);if(E.length!==1)continue;
    const[d,nx,nz]=E[0];if(-d>1||-(nx*s+nz*c)<.45)continue;const X=nx?(nx<0?D.x0:D.x1):x,Z=nz?(nz<0?D.z0:D.z1):z;if(!vltIn(X-nx*.8,Z-nz*.8,.3,D.y+.3,D.y+1.5))return{x:X,z:Z,a:Math.atan2(-nx,-nz),Y:D.y,D:.3,k:1,w:0,p:0,A:me.y,B:D.y,by:D.y,X:me.x,Z:me.z}}return iceEdge()}
const swimTip=()=>me.sw&&!me.vl?(me.stam<20?'You are getting tired. Swim to the shore':dockAt()?'Space: climb up':''):'';
function swimMe(dt,f,s,fast){if(handsFull()){me.sw=0;return false}const dep=swimD(me.x,me.z),fl=LAKE.y-SWIM.f;
  if(!me.sw){if(dep<SWIM.on||me.y>fl+.02||me.st||me.safe)return false;me.sw=1;me.swT=0;me.sst=me.stam;me.sl=null;me.cr=0;me.pr=0;me.cv=null;searching=null;const v=-(me.vy||0);if(v>2){spray(me.x,LAKE.y+.03,me.z,clamp(v*5,10,40)|0,cWater,1.6,1+v*.45,.08,.8);sfx('splash',me.x,LAKE.y,me.z,{v:clamp(v/8,.4,1)})}me.sv=[me.vx*.6,me.vz*.6]}
  if(dep<SWIM.off||me.st||me.kd||me.car>=0){me.sw=0;return false}
  me.aim=me.ads=false;me.re=me.reN=0;me.heal=0;me.use=null;me.fill=null;me.bino=false;me.swing=0;me.cr=0;me.wet=100;
  me.stam=me.sst;      // nobody gets their breath back out here
  const l=Math.hypot(f,s),tired=me.stam<1,hard=fast&&l&&!tired&&!(me.swX&&me.stam<20),load=1+Math.max(0,me.items.length/Math.max(1,room())-.5);me.swX=fast&&me.stam<2?1:me.stam>20?0:me.swX;
  const sp=!l?0:tired?.6:(hard?SWIM.fast:SWIM.slow)*(lame()?.7:1),sy=Math.sin(me.yaw),cy=Math.cos(me.yaw),e=1-Math.exp(-dt*2.6),v=me.sv??=[0,0];me.stam=me.sst=clamp(me.stam-dt*load*(hard?6.5:l?.75:.15),0,100);
  v[0]=lerp(v[0],l?(sy*f-cy*s)/l*sp:0,e);v[1]=lerp(v[1],l?(cy*f+sy*s)/l*sp:0,e);const ox=me.x,oz=me.z;let x=ox+v[0]*dt,z=oz+v[1]*dt;
  // a dock is over the water: I stop at its edge and have to climb
  const near=(x,z)=>iceAt(x,z)||DECKS.some(D=>x>D.x0-.38&&x<D.x1+.38&&z>D.z0-.38&&z<D.z1+.38);if(near(x,z)&&!near(ox,oz)){if(!near(x,oz))z=oz;else if(!near(ox,z))x=ox;else{x=ox;z=oz}}
  me.x=clamp(x,-LIM,LIM);me.z=clamp(z,-LIM,LIM);push(me,.36,LAKE.y-.6);apartMe(ox,oz,dt,!l);
  const t=me.swT+=dt,want=fl+Math.sin(t*1.9)*.025-(tired?.1:0);me.vy+=((want-me.y)*26-me.vy*5.5)*dt;me.y=Math.max(height(me.x,me.z),me.y+me.vy*dt);
  me.vx=v[0];me.vz=v[1];me.v=Math.hypot(v[0],v[1]);if(me.v<.05)me.v=0;if(l)me.face=turn(me.face,Math.atan2(v[0],v[1]),dt*3.2);else me.face=turn(me.face,me.yaw,dt*1.5);
  if((me.swS=(me.swS||0)-dt*(.5+me.v))<0){me.swS=1.5;sfx('splash',me.x,LAKE.y,me.z,{v:hard?.3:.14})}
  if(tired&&(me.swH=(me.swH||0)+dt)>1){me.swH=0;hurt(5);log('You can\'t stay afloat much longer')}
  return true}
// knocked out in the water: floating, and the waves take me to the shore
function floatMe(dt){if(haulerOf(net.id)||!(me.x<-210&&me.z<10)||deckAt(me.x,me.z))return;const d=LAKE.y-height(me.x,me.z);if(d<.3)return;me.sw=0;const dx=me.x-LAKE.x,dz=me.z-LAKE.z,l=Math.hypot(dx,dz)||1;me.x+=dx/l*dt*2.2;me.z+=dz/l*dt*2.2;me.y=Math.max(me.y,LAKE.y-.2)}

// ---- the body ----
function glideTick(m,s,a,dt){const on=!s.st&&!(s.car>=0)&&!s.bed&&!s.kd,E=(k,to,r)=>{a[k]=clamp((a[k]||0)+Math.sign(to-(a[k]||0))*dt*r,0,1);if(Math.abs(a[k]-to)<dt*r)a[k]=to};
  E('slk',on&&s.sl?1:0,s.sl?5.5:3.6);E('swk',on&&s.sw&&!s.vl?1:0,s.vl||s.st?6:2.4);if(!a.swk){a.swh=0;return}
  const v=s.v||0;a.swh=lerp(a.swh||0,ease(.15,.9,v),1-Math.exp(-dt*3));a.swf=lerp(a.swf||0,ease(1.25,1.75,v),1-Math.exp(-dt*3));a.swp=(a.swp||0)+dt*lerp(3.4,lerp(3.5,5.2,a.swf),a.swh);
  // rings and drops where the arms break the surface
  if((a.swd=(a.swd||0)-dt)<0&&Math.hypot(s.x-cam.position.x,s.z-cam.position.z)<45){a.swd=.09;const r=.3+.3*a.swh,w=rand(0,6.28);spray(s.x+Math.sin(w)*r+Math.sin(s.face)*.5*a.swh,LAKE.y+.02,s.z+Math.cos(w)*r+Math.cos(s.face)*.5*a.swh,a.swf>.5?3:1,cWater,.35+.5*a.swf,.5+.9*a.swf,.045,.4)}}
const _gdq=new THREE.Quaternion(),_gde=new THREE.Euler(),_gdp=new THREE.Vector3(),_gdm=new THREE.Matrix4();
// a full pose laid over another: k 0..1. fn sets the bones
function laid(m,k,N,fn){const o=N.map(n=>m[n].quaternion.clone()),p=m.hips.position.clone();fn();if(k>=1)return;N.forEach((n,i)=>m[n].quaternion.copy(_gdq.copy(o[i]).slerp(m[n].quaternion,k)));if(N.includes('hips'))m.hips.position.lerp(p,1-k)}
function slideOver(m,dt){const a=m.a,k=smooth(a.slk||0);if(!k)return;const s=m.sx,hold=m.wm.some(w=>w?.visible),R0=legAt(m,'R',V(0,0,0)),L0=legAt(m,'L',V(0,0,0)),T0=[m.ft?.[0]?.f||0,m.ft?.[1]?.f||0];
  laid(m,k,['hips','up','head',...(hold?[]:['L','Le','Lh'])],()=>{const j=Math.sin(performance.now()/38)*.008;
    m.hips.position.set(0,.185+j,-.1);m.hips.rotation.set(-.62,.1,-.16);const sit=hold?.5:.28;m.up.rotation.set(sit,-.08,.1);m.head.rotation.set(.1,0,.04);
    if(!hold){m.hips.updateMatrix();m.up.updateMatrix();_gdm.multiplyMatrices(m.hips.matrix,m.up.matrix).invert();reach(m,'L',_gdp.set(.42,.1,-.42).applyMatrix4(_gdm),.9,.1,-.5);_gdq.copy(m.hips.quaternion).multiply(m.up.quaternion).multiply(m.L.quaternion).multiply(m.Le.quaternion).invert();m.Lh.quaternion.copy(_gdq.multiply(_q4.setFromEuler(_gde.set(1.3,.5,0,'YXZ'))))}});
  const F=m.ft??=[{},{}];F[0].f=lerp(T0[0],-.55,k);F[0].a=-.15*k;F[1].f=lerp(T0[1],-.1,k);F[1].a=.1*k;legTo(m,'R',lerp(R0.x,-.1,k),Math.max(.085,lerp(R0.y,.13,k)),lerp(R0.z,.74,k));legTo(m,'L',lerp(L0.x,.17,k),Math.max(.08,lerp(L0.y,.1,k)),lerp(L0.z,.34,k))}
function swimOver(m,dt){const a=m.a,k=smooth(a.swk||0);if(!k)return;const s=m.sx,h=a.swh||0,f=a.swf||0,p=a.swp||0;hideArms(m);for(const o of m.up.children)if(!o.isBone&&!m.back.includes(o)&&m.wm.includes(o))o.visible=false;
  laid(m,k,BN,()=>{
    const br=p%TAU/TAU,       // breast stroke: 0-.3 the hands sweep out and in, .3-.5 they shoot forward and the legs kick, then it glides
      roll=Math.sin(p)*.42*f*h,up=(1-f)*h*Math.sin(clamp(br/.42,0,1)*Math.PI);
    m.hips.position.set(0,lerp(.95,1.13+up*.02,h),lerp(0,-.3,h));m.hips.rotation.set(lerp(.1,1.34-up*.22,h),0,0);_gdq.setFromAxisAngle(_py3,roll);m.hips.quaternion.multiply(_gdq);m.up.rotation.set(lerp(.02,-.06-up*.2,h),roll*.35,0);
    const side=f*h*Math.max(0,Math.sin(p+.5))*.95;m.head.rotation.set(lerp(-.08,-.95+up*-.1+f*.3,h),side,0);
    for(const[S,e]of[['R',-1],['L',1]]){const q=p+(e<0?0:Math.PI),L=m['L'+S],K=m['L'+S+'k'];
      // legs: treading, the frog kick, the flutter kick
      const tr=[-.55-.3*Math.sin(q),.95+.45*Math.cos(q),.24+.12*Math.cos(q)],kd=ease(.18,.34,br)*(1-ease(.36,.52,br)),op=ease(.3,.42,br)*(1-ease(.48,.66,br)),fr=[-.85*kd+.06,1.55*kd+.12,.07+.5*kd*.9+.42*op],w=Math.sin(p*3+(e<0?0:Math.PI)),fl=[.03-.2*w,.2+.17*Math.cos(p*3+(e<0?0:Math.PI)),.05],
        M=i=>lerp(tr[i],lerp(fr[i],fl[i],f),h);L.rotation.set(M(0),0,e*M(2),'XYZ');K.rotation.set(Math.max(.03,M(1)),0,0);
      // arms
      const t=[.4+.13*Math.sin(p*1.15),.16+.05*Math.cos(p*2.3),.3+.07*Math.cos(p*1.15)],bs=vline3(br,BREAST),cr=vline3(((p+(e<0?0:Math.PI))%TAU)/TAU,FRONT),X=i=>lerp(t[i],lerp(bs[i],cr[i],f),h);
      reach(m,S,_gdp.set(e*X(0),X(1),X(2)),e*lerp(.9,1,h),lerp(-.5,-.15,h),lerp(-.5,-.7,h));m[S+'h'].rotation.set(lerp(-.35,-.1,h),-e*lerp(1.2,1.5,h),0,'YXZ')}});
  const F=m.ft??=[{},{}];for(const o of F){o.f=lerp(o.f||0,.9,k);o.a=0}m.toe=lerp(m.toe??.45,1.05,k*h)}
const _py3=new THREE.Vector3(0,1,0);
// where a hand is through a stroke: [0..1, out to the side, towards the head, down into the water], seen from the chest
const BREAST=[[0,.1,.93,.1],[.14,.5,.8,.16],[.27,.42,.42,.3],[.36,.1,.34,.28],[.52,.08,.86,.14],[1,.1,.93,.1]],FRONT=[[0,.16,.96,.1],[.14,.13,.82,.34],[.32,.1,.4,.5],[.5,.24,-.02,.24],[.62,.38,.06,-.14],[.78,.4,.5,-.3],[.9,.24,.84,-.12],[1,.16,.96,.1]];
function vline3(t,K){let i=0;while(t>K[i+1][0])i++;const A=K[i],B=K[i+1],q=smooth((t-A[0])/(B[0]-A[0])),l=(t-A[0])/(B[0]-A[0]),k=lerp(l,q,.35);return[1,2,3].map(j=>lerp(A[j],B[j],k))}
setTimeout(()=>Object.assign(GF,{slideTry,swimMe,slideMe,dockAt,LAKE,lakeD}),0);
