// ---------- boosting a friend over a fence ----------
// What is too high to climb alone, or has barbed wire on top, can be climbed with a friend to stand on.
// me.bo: I stand with my back to it and my hands cupped. {x,z: the point on the fence, a: the way over, Y,D,A,B as in a climb}. Friends get it as numbers (`bo`).
// Somebody who climbs up on me has a climb `vl` of kind 2 (or 3: wire on top, not to be touched) with the same x and z, so every PC knows whose hands it is.
const BOO={back:.37,hands:.74,low:.6,high:1.04,sh:1.44};
const booFree=()=>vltFree()&&!me.bo&&!me.sl&&!me.cr&&!me.aim&&!me.re;
let booT=0,booV=null,booNo=0;
// what F could do here: cup my hands for somebody who is near, or step into the hands of somebody who waits
function nearBoo(){near.boo=null;if(!booFree())return;
  for(const m of mates.values()){const b=m.bo;if(!b||m.st||Math.hypot(m.x-me.x,m.z-me.z)>1.7||Math.abs(m.y-me.y)>.9||(me.x-b.x)*Math.sin(b.a)+(me.z-b.z)*Math.cos(b.a)>-.3||booUser(b))continue;near.boo={up:b,m};act1('boo',m.id,.2,{boo:near.boo},m.x,m.y+1.1,m.z);return}
  if(![...mates.values()].some(m=>!m.st&&!m.bo&&!(m.car>=0)&&Math.hypot(m.x-me.x,m.z-me.z)<7&&Math.abs(m.y-me.y)<2))return;
  const t=performance.now();if(t-booT>200){booT=t;booV=vltFind(me.x,me.y,me.z,me.yaw,{},1);if(booV&&booV.k<2)booV=null}
  if(booV){near.boo={give:booV};act1('boo','g',.6,{boo:near.boo},booV.x,me.y+1.2,booV.z)}}
const booTip=()=>near.boo.up?'F: step up on '+near.boo.m.n+' and over':'F: give a friend a boost over this';
// who climbs here right now: me, or a friend
const booUser=b=>[me,...mates.values()].find(p=>p.vl&&p.vl.k>1&&Math.hypot(p.vl.x-b.x,p.vl.z-b.z)<.4)?.vl||null;
function booKey(){if(me.bo){if(!booUser(me.bo)&&me.bo.t>.5)booEnd();return true}const b=near.boo;if(!b)return false;
  if(b.up){if(me.stam<10){log('Too tired to climb');return true}me.stam-=10;const u=b.up;vltStart({x:u.x,z:u.z,a:u.a,Y:u.Y,D:u.D,k:u.k,w:0,p:0,A:me.y,B:u.B,by:standAt(u.x+Math.sin(u.a)*vltEnd(u.D),u.z+Math.cos(u.a)*vltEnd(u.D),u.B+.3),X:me.x,Z:me.z});return true}
  const V=b.give;leaveCover();me.bo={x:V.x,z:V.z,a:V.a,Y:V.Y,D:V.D,k:V.k,A:V.A,B:V.B,t:0,n:++booNo};me.vx=me.vz=me.v=0;me.cr=0;sfx('wear');log('Your friend can step up on you now. Move to stop');return true}
function booEnd(){me.bo=null;sfx('wear')}
// true while I stand there
function booMe(dt,l){const b=me.bo;if(!b)return false;b.t+=dt;const u=booUser(b);if(me.st||me.kd||me.car>=0||l&&!u&&b.t>.5){me.bo=null;return false}
  const e=1-Math.exp(-dt*9),s=Math.sin(b.a),c=Math.cos(b.a);me.x=lerp(me.x,b.x-s*BOO.back,e);me.z=lerp(me.z,b.z-c*BOO.back,e);me.y=standAt(me.x,me.z,me.y);me.vy=0;me.v=0;me.vx=me.vz=0;me.aim=me.ads=false;me.re=0;me.heal=0;me.use=null;
  me.face=turn(me.face,wrap(b.a+Math.PI),dt*8);if(u&&!b.u)sfx('wear',undefined,0,0,{v:.6});b.u=!!u;return true}
const booPack=()=>{const b=me.bo,r=v=>Math.round(v*100)/100;return b?[r(b.x),r(b.z),Math.round(b.a*1000)/1000,r(b.Y),r(b.D),b.k,r(b.A),r(b.B)]:0};
function booTake(m,q){if(!Array.isArray(q)||q.length!==8||!q.every(Number.isFinite)||q[3]-q[6]>3.3||q[4]<0||q[4]>1){m.bo=null;return}const[x,z,a,Y,D,k,A,B]=q;if(m.bo&&m.bo.x===x&&m.bo.z===z)return;m.bo={x,z,a,Y,D,k:k===3?3:2,A,B}}

// ---- the climb: [seconds] t1 hands on the shoulders, t2 foot in the hands, t3 lifted, t4 other foot on a shoulder, t5 standing there, t6 over the top, t7 on the ground ----
function boTimes(V,H){const t1=.5,t2=.8,t3=1.3,t4=1.62,t5=2,t6=t5+.4+.12*Math.max(0,H-2.3),t7=t6+Math.sqrt(2*Math.max(.3,V.Y+.5-V.B-.74)/15)+.05;return V.q={o:0,t1,t2,t3,t4,t5,t6,t7,T:t7+.28}}
// how high the cupped hands are, seen from the floor
const booLift=t=>lerp(BOO.low,BOO.high,ease(.85,1.3,t))-.3*ease(2,2.5,t);
function boAt(V,Q,L){const{A,B,Y,D}=V,{t1,t2,t3,t4,t5,t6,t7,T}=Q,f=.066,m=D/2,E=vltEnd(D),h=-BOO.hands,b=-BOO.back,c=Y+(V.k===3?.2:.1);
  return{hu:L([[0,-1.02],[t1,-1.02],[t2,-.98],[t3,-.78],[t4,-.58],[t5,-.44],[lerp(t5,t6,.55),-.43],[t6,m],[lerp(t6,t7,.4),D+.3],[t7,E],[T,E]]),
    hy:L([[0,A+.95],[t1,A+.95],[t2,A+.9],[t3,A+BOO.high+.76],[t4,A+BOO.sh+.56],[t5,A+BOO.sh+.8],[lerp(t5,t6,.55),c+.52],[t6,c+.62],[lerp(t6,t7,.4),c+.5-(c+.5-B-.74)*.1],[lerp(t6,t7,.75),c+.5-(c+.5-B-.74)*.56],[t7,B+.74],[T,B+.95]]),
    R:[L([[0,-1.05],[t1,-1.05],[lerp(t1,t2,.5),-.95],[t2,h],[t3+.14,h],[t4+.1,-.72],[t5,-.5],[lerp(t5,t6,.55),-.36],[t6,m+.14],[lerp(t6,t7,.4),D+.5],[t7,E+.07],[T,E]]),
       L([[0,A+f],[t1,A+f],[lerp(t1,t2,.5),A+.5],[t2,A+BOO.low+.06],[t2+.05,A+BOO.low+.06],[t3,A+BOO.high+.06],[t3+.14,A+BOO.high+.07],[t4+.1,A+BOO.high+.3],[t5,A+BOO.sh+.34],[lerp(t5,t6,.55),c+.1],[t6,c+.2],[lerp(t6,t7,.4),c+.04],[lerp(t6,t7,.7),lerp(c,B,.5)],[t7,B+f],[T,B+f]]),L([[0,0],[t2,.1],[t3,.1],[t4,.6],[t5,.3],[t6,.5],[t7,0]])],
    L:[L([[0,-1],[t2,-1],[t3-.1,-.98],[lerp(t3,t4,.4),-.78],[t4,b-.05],[t5+.06,b-.05],[lerp(t5,t6,.55),-.48],[t6,-.12],[lerp(t6,t7,.35),D+.2],[t7,E-.05],[T,E]]),
       L([[0,A+f],[t2+.08,A+f],[t3,A+.62],[lerp(t3,t4,.5),A+BOO.sh+.14],[t4,A+BOO.sh+f],[t5+.06,A+BOO.sh+f],[lerp(t5,t6,.55),c-.1],[t6,c+.17],[lerp(t6,t7,.35),c+.1],[lerp(t6,t7,.7),lerp(c,B,.5)],[t7,B+f],[T,B+f]]),L([[0,0],[t2,.1],[t3,.8],[t4,.05],[t5,.2],[t6,.6],[t7,0]])],
    up:L([[0,.05],[t1,.22],[t2,.3],[t3,.3],[t4,.55],[t5,.3],[t6,.5],[lerp(t6,t7,.5),.3],[t7,.5],[T,.05]]),roll:0,
    hold:V.k===3?[1,1].map(()=>ease(.2,t1,V.t)*(1-ease(t3,t4,V.t))):[1,1].map(()=>ease(.2,t1,V.t)*(1-ease(t6-.02,t6+.12,V.t))),
    hand:V.t<t3?[b-.02,.2,A+BOO.sh+.05]:[lerp(b-.02,Math.min(.04,m),ease(lerp(t3,t4,.6),t4+.14,V.t)),.24,lerp(A+BOO.sh+.05,Y+.075,ease(t3,t4,V.t))],arm:ease(t5-.1,lerp(t5,t6,.6),V.t)*(1-ease(lerp(t6,t7,.5),t7,V.t)),free:ease(t4,t5,V.t)*(1-ease(t7,T,V.t))}}
// ---- the one below ----
function booTick(m,s,a,dt){const on=s.bo&&!s.st&&!s.kd;a.bok=clamp((a.bok||0)+(on?dt*3:-dt*3.5),0,1);if(on){const u=booUser(s.bo);a.bot=u?u.t:lerp(a.bot||0,0,1-Math.exp(-dt*6));a.bob=s.bo}}
function booOver(m,dt){const a=m.a,k=smooth(a.bok||0);if(!k)return;const t=a.bot||0,b=a.bob;hideArms(m);
  const up=ease(.85,1.3,t)*(1-ease(2.05,2.6,t)),load=ease(.75,.9,t)*(1-ease(1.3,1.7,t)),on=ease(1.5,1.65,t)*(1-ease(2,2.15,t)),y=lerp(.8,.93,up)-.02*on;
  laid(m,k,BN,()=>{m.hips.position.set(0,y,.03);m.hips.rotation.set(.1*(1-up),0,0);m.up.rotation.set(lerp(.26,.02,up)+.1*load,0,-.05*on);m.head.rotation.set(lerp(.1,-.25,up),-.3*on,-.12*on);
    const F=m.ft??=[{},{}];for(const[i,S,e]of[[0,'R',-1],[1,'L',1]]){F[i].f=0;F[i].a=e*.2;legTo(m,S,e*.19,.066,e*.03)}
    m.hips.updateMatrix();m.up.updateMatrix();_gdm.multiplyMatrices(m.hips.matrix,m.up.matrix).invert();const h=booLift(t)-.035,z=BOO.hands-BOO.back;
    for(const[S,e]of[['R',-1],['L',1]]){reach(m,S,_gdp.set(e*.085,h+.01,z-.05).applyMatrix4(_gdm),e*.9,-.45,-.3);      // palms up, fingers in each other
      _gdq.copy(m.hips.quaternion).multiply(m.up.quaternion).multiply(m[S].quaternion).multiply(m[S+'e'].quaternion).invert();m[S+'h'].quaternion.copy(_gdq.multiply(_q4.setFromEuler(_gde.set(-1.5,e*-1.05,0,'YXZ'))))}})}
setTimeout(()=>Object.assign(GF,{booKey,booMe,nearBoo,near,vltStart}),0);
