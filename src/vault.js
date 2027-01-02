// ---------- over fences and low walls, and in and out through windows ----------
// Space climbs what is in front of me when there is something to climb, and jumps when there is not.
// me.vl is the climb I am in: n: which one, x,z: the point on the near side where I go over, a: which way, Y: how high its top is (in the world),
// D: how thick it is, k: 0 a hop with a hand on it, 1 pulling myself up, w: 1 a window (head down), p: 1 hit the glass out first, A,B: the floor before and after,
// X,Z: where I started, t: seconds so far. Friends get the same numbers once (`vl`) and run the same move on their own clock.
// The hands and feet go to real points on the edge, so the same move fits any height.
const VLT={low:.45,hop:1.26,top:2.38,boost:2.95,deep:.72,reach:.95},VLTKIND={f:1,r:1,b:1,c:1,g:1,n:1};
const _vltq=new THREE.Quaternion(),_q4=new THREE.Quaternion(),_vltY=new THREE.Vector3(0,1,0);
// a smooth line through [time, value] points
function vline(p,K){const n=K.length;if(p<=K[0][0])return K[0][1];if(p>=K[n-1][0])return K[n-1][1];let i=0;while(p>K[i+1][0])i++;const[a,u]=K[i],[b,v]=K[i+1],h=b-a,q=(p-a)/h,
  T=j=>{if(j<=0||j>=n-1)return 0;const l=(K[j][1]-K[j-1][1])/(K[j][0]-K[j-1][0]),r=(K[j+1][1]-K[j][1])/(K[j+1][0]-K[j][0]);return l*r<=0?0:2*l*r/(l+r)};      // never beyond the points themselves
  const s=T(i)*h,e=T(i+1)*h,q2=q*q,q3=q2*q;return u*(2*q3-3*q2+1)+s*(q3-2*q2+q)+v*(3*q2-2*q3)+e*(q3-q2)}

// ---- what can be climbed ----
const vltHit=(o,x,z,r)=>o.r?Math.hypot(x-o.x,z-o.z)<o.r+r:Math.hypot(x-clamp(x,o.x0,o.x1),z-clamp(z,o.z0,o.z1))<r;
// everything solid that touches a circle between two heights
function vltIn(x,z,r,y0,y1,f){for(let i=gi(x-r);i<=gi(x+r);i++)for(let j=gi(z-r);j<=gi(z+r);j++)for(const o of grid[j*GN+i])if(!o.off&&o.y0<y1&&o.y1>y0&&vltHit(o,x,z,r)&&(!f||f(o)))return o;return null}
const vltOk0=(o,y)=>o.car===undefined&&(o.sm?!!VLTKIND[o.sm.kind]&&!o.sm.down:!o.r)&&(o.wall||o.sm||o.built||!roofAt((o.x0+o.x1)/2,(o.z0+o.z1)/2,y));
// which way is straight through it from where I stand
function vltWay(o,x,z,dx,dz){
  if(o.r){const S=o.sm.sol;if(S.length<2)return Math.atan2(dx,dz);const a=S[0],b=S[S.length-1],l=Math.hypot(b.x-a.x,b.z-a.z)||1,nx=(b.z-a.z)/l,nz=-(b.x-a.x)/l,s=(a.x-x)*nx+(a.z-z)*nz<0?-1:1;return Math.atan2(nx*s,nz*s)}
  const ox=Math.max(o.x0-x,x-o.x1),oz=Math.max(o.z0-z,z-o.z1);return ox>oz?(x<o.x0?Math.PI/2:-Math.PI/2):z<o.z0?0:Math.PI}
// the climb in front of (x,y,z) for someone who looks along yaw, or null. why.s says what is wrong when there is something, but not for climbing
// bo: with somebody to stand on, up to VLT.boost and over barbed wire
function vltFind(x,y,z,yaw,why={},bo=0){const vltOk=(q,y)=>vltOk0(q,y)||!!bo&&q.sm?.kind==='z'&&!q.sm.down;let wire=0;
  const sx=Math.sin(yaw),sz=Math.cos(yaw);let o=null;
  for(let t=.1;t<=VLT.reach&&!o;t+=.06)o=vltIn(x+sx*t,z+sz*t,.1,y+VLT.low,y+1.5);
  if(!o)return null;if(o.sm?.kind==='z')wire=1;if(wire&&!bo){why.s='Barbed wire. You can\'t climb that';return null}if(!vltOk(o,y))return null;
  const a=vltWay(o,x,z,sx,sz),nx=Math.sin(a),nz=Math.cos(a),lx=nz,lz=-nx;if(nx*sx+nz*sz<.55)return null;
  // the near face, and where along it I come
  const face=(X,Z)=>{for(let t=-.45;t<1.3;t+=.02)if(vltIn(X+nx*t,Z+nz*t,.01,y+VLT.low,y+1.5,q=>q===o||q.sm&&q.sm===o.sm||vltOk(q,y)))return t;return null};
  let best=null,bs=9;
  for(const e of[0,.12,-.12,.24,-.24,.36,-.36,.5,-.5,.65,-.65]){if(Math.abs(e)>=bs)continue;const X=x+lx*e,Z=z+lz*e;let u=1e9;for(const s of[-.14,0,.14]){const q=face(X+lx*s,Z+lz*s);if(q!==null)u=Math.min(u,q)}if(u>1.25)continue;
    const fx=X+nx*u,fz=Z+nz*u;let top=-1e9,D=0,bad=0,over=1e9;
    // its top and how thick it is, as wide as my shoulders
    for(let t=.02;t<1.4&&!bad;t+=.04){let h=-1e9;for(const s of[-.24,0,.24]){const px=fx+nx*t+lx*s,pz=fz+nz*t+lz*s;for(const q of grid[gi(pz)*GN+gi(px)]){if(q.off||!vltHit(q,px,pz,.02))continue;if(q.y0>y+.9&&q.y0>top+.5){if(t<VLT.deep)over=Math.min(over,q.y0);continue}if(q.y1>y+VLT.low&&q.y0<y+1.9){if(!vltOk(q,y)){bad=1;break}h=Math.max(h,q.y1)}}}
      if(h>-1e8){top=Math.max(top,h);D=t+.02;if(D>VLT.deep)bad=1}else if(t>D+.1)break}
    if(bad||top<y+VLT.low||top>y+(bo?VLT.boost:VLT.top)||over-top<.98)continue;
    const H=top-y,win=over-top<1.7?1:0,k=bo&&(wire||H>VLT.top)?wire?3:2:!win&&H<=VLT.hop?0:1,T=vltEnd(D),free=(t,r,lo,hi)=>!vltIn(fx+nx*t,fz+nz*t,r,lo,hi);
    if(!free(-.4,.24,y+.4,y+1.5))continue;
    let ok=true;for(let t=-.3;t<T&&ok;t+=.1)ok=free(t,.25,top+.05,top+(win?.9:1.25));if(!ok)continue;
    const S=o.sm&&o.r?o.sm.sol:null;let F0=0;if(S){const c=S[0],q=(c.x-fx)*nx+(c.z-fz)*nz;F0=q-.05;D=.1}      // a fence is thinner than what stops me
    const ex=fx+nx*T,ez=fz+nz*T,ey=standAt(ex,ez,Math.min(top,y+1.2));if(ey>top-.3||ey<y-2.6||!free(T,.33,ey+.35,Math.min(top,ey+1.6)))continue;
    if(deepWater(ex,ez))continue;
    bs=Math.abs(e);best={x:fx+nx*F0,z:fz+nz*F0,a,Y:top,D,k,w:win,p:0,A:floorAt(x,z,y),B:floorAt(ex,ez,ey+.1),by:ey,X:x,Z:z}}
  if(!best)return null;
  const mid=best.D/2,wx=best.x+nx*mid,wz=best.z+nz*mid;
  if(best.w){
    if(planked.some(q=>Math.hypot(q[0]-wx,q[1]-wz)<q[2]/2+.15)||homes.some(h=>Math.abs(h.x-wx)<20&&Math.abs(h.z-wz)<20&&h.ops.some(q=>q.k==='w'&&Math.hypot(q.x-wx,q.z-wz)<q.w/2+.15&&boardsOf(q)>0))){why.s='That window is boarded up';return null}
    const P=glassList.find(q=>Math.abs(q.x-wx)<2.2&&Math.abs(q.z-wz)<2.2&&Math.abs((q.hor?q.z-wz:q.x-wx))<.5&&Math.abs(q.hor?q.x-wx:q.z-wz)<q.w/2&&Math.abs(q.y0-best.Y)<.5);best.pane=P||null;best.p=P&&!paneGone(P)?1:0}
  return best}
const vltEnd=D=>D+.56;
// how long each part takes, in seconds. t1: down and reaching up, t2: got hold of it, t3: pulled up, t4: both feet on top, t5: off it, t6: on the ground, T: done
function vltTimes(V){if(V.q)return V.q;const H=V.Y-V.A,o=V.p?.5:0;
  if(!V.k){const s=V.f?.8:1;return V.q={o,T:o+(.72+.16*H)*s,s}}
  if(V.k>1)return boTimes(V,H);
  const h=Math.max(0,H-1),t1=o+.16,t2=t1+.14+.1*h,t3=t2+.24+.34*h,t4=t3+.34,t5=t4+.12,t6=t5+Math.sqrt(2*Math.max(.3,V.Y+.46-V.B-.74)/15)+.06;return V.q={o,t1,t2,t3,t4,t5,t6,T:t6+.26}}
// where the hips, feet and hands are at V.t: [metres from the near face, height in the world]. Feet: [.., .., how far it is tipped]
function vltAt(V){const Q=vltTimes(V),t=V.t,H=V.Y-V.A,{A,B,Y,D}=V,m=D/2,E=vltEnd(D),L=K=>vline(t,K),foot=.066;
  if(V.k>1)return boAt(V,Q,L);
  if(!V.k){const o=Q.o,T=Q.T-o,s=q=>o+q*T,pk=Math.max(Y+.52,A+1.04),f=Y+.14,u0=-.42;
    return{hu:L([[s(0),u0],[s(.18),-.5],[s(.34),-.4],[s(.54),m-.02],[s(.74),D+.3],[s(.86),E-.04],[s(1),E]]),hy:L([[s(0),A+.95],[s(.15),A+.84],[s(.34),Math.max(A+1,Y+.26)],[s(.52),pk],[s(.84),B+.84],[s(.9),B+.82],[s(1),B+.95]]),
      R:[L([[s(0),u0-.05],[s(.17),-.5],[s(.34),-.5],[s(.45),-.22],[s(.58),D+.12],[s(.8),E+.08],[s(1),E]]),L([[s(0),A+foot],[s(.15),A+foot],[s(.34),Y-.16],[s(.45),f+.06],[s(.58),f],[s(.8),B+foot],[s(1),B+foot]]),L([[s(0),0],[s(.2),.7],[s(.6),.2],[s(.8),0]])],
      L:[L([[s(0),u0+.05],[s(.2),-.44],[s(.37),-.53],[s(.49),-.26],[s(.6),D+.1],[s(.88),E-.02],[s(1),E]]),L([[s(0),A+foot],[s(.19),A+foot],[s(.37),Y-.2],[s(.48),f+.1],[s(.6),f+.05],[s(.88),B+foot],[s(1),B+foot]]),L([[s(0),0],[s(.28),.8],[s(.7),.2],[s(.9),0]])],
      up:L([[s(0),.06],[s(.2),.3],[s(.5),.5],[s(.8),.26],[s(1),.06]]),roll:L([[s(.1),0],[s(.5),-.24],[s(.84),0]]),hold:[0,ease(s(.06),s(.3),t)*(1-ease(s(.56),s(.7),t))],hand:[Math.min(.05,m),.25],free:ease(s(.05),s(.3),t)*(1-ease(s(.7),s(1),t))}}
  const{o,t1,t2,t3,t4,t5,t6,T}=Q,hang=Math.max(0,H-1.82),low=V.w?1:0,d=t6-t5,fall=q=>t5+d*q,top=Y+.46-.07*low,y0=A+.95;
  return{hu:L([[o,-.44],[t1,-.5],[t2,-.48],[t3,-.47],[lerp(t3,t4,.5),-.38],[t4,m-.1],[t5,m+.06],[fall(.35),D+.28],[fall(.7),E-.08],[t6,E],[T,E]]),
    hy:L([[o,y0],[t1,y0-.16],[t2,y0+hang+.03],[t3,Y+.22],[lerp(t3,t4,.45),Y+.44],[t4,top],[t5,top],[fall(.35),top-(top-B-.74)*.14],[fall(.7),top-(top-B-.74)*.52],[t6,B+.74],[T,B+.95]]),
    R:[L([[o,-.46],[t1,-.46],[t2,-.5],[lerp(t2,t3,.5),-.46],[t3,-.44],[lerp(t3,t4,.3),-.33],[lerp(t3,t4,.62),m],[t5,m],[fall(.3),D+.26],[t6,E+.06],[T,E]]),
       L([[o,A+foot],[t1,A+foot],[t2,Math.min(Y-.72,A+.12+hang+.1)],[lerp(t2,t3,.5),Math.max(A+.16,Y-.78)],[t3,Y-.34],[lerp(t3,t4,.3),Y+.19],[lerp(t3,t4,.62),Y+foot],[t5,Y+foot+.035],[fall(.3),Y+.02],[t6,B+foot],[T,B+foot]]),
       L([[o,0],[t1,.1],[t2,.5],[t3,.9],[lerp(t3,t4,.62),.1],[t5,.5],[fall(.5),.5],[t6,0]])],
    L:[L([[o,-.4],[t1,-.4],[t2,-.46],[lerp(t2,t3,.6),-.48],[t3,-.5],[lerp(t3,t4,.5),-.46],[lerp(t3,t4,.74),-.24],[t4,m+.01],[t5,m+.01],[fall(.38),D+.24],[t6,E-.04],[T,E]]),
       L([[o,A+foot],[t1,A+foot],[t2,Math.min(Y-.66,A+.2+hang)],[lerp(t2,t3,.6),Math.max(A+.1,Y-.74)],[t3,Y-.66],[lerp(t3,t4,.5),Y-.02],[lerp(t3,t4,.74),Y+.17],[t4,Y+foot],[t5,Y+foot+.03],[fall(.38),Y],[t6,B+foot],[T,B+foot]]),
       L([[o,0],[t1,.1],[t2,.5],[lerp(t3,t4,.5),.9],[t4,.1],[t5,.4],[fall(.5),.5],[t6,0]])],
    up:L([[o,.05],[t1,.02],[t2,.06],[lerp(t2,t3,.6),.28],[t3,.85],[t4,.92+.12*low],[t5,.8+.2*low],[fall(.5),.34+.3*low],[t6,.5],[T,.05]]),roll:0,
    hold:[ease(t1,t2+.05,t)*(1-ease(t4-.04,t5+.04,t)),ease(t1,t2+.05,t)*(1-ease(t4,t5+.08,t))],hand:[Math.min(.04,m),.25],free:ease(t4,fall(.4),t)*(1-ease(t6,T,t))}}

// ---- me ----
let vltNo=0,vltLook=0,vltSee=null,vltWhy={};
const vltFree=()=>!me.st&&!me.safe&&me.car<0&&!me.lad&&!me.vl&&!me.pr&&!me.sw&&!me.bo&&!me.kd&&!me.bed&&!me.fi&&!me.rv&&!lame()&&!handsFull()&&!rdBusy()&&!me.skin;
// a hint under the screen the first few times, when I walk up to something
function vltTick(dt){if((vltLook-=dt)>0)return;vltLook=.15;vltWhy={};vltSee=vltFree()&&!me.aim&&me.y<standAt(me.x,me.z,me.y)+.1?vltFind(me.x,me.y,me.z,me.yaw,vltWhy):null}
const vltSeen=()=>+(save('vltn')||0),vltTip=()=>vltSee&&!me.vl&&vltSeen()<6?'Space: climb '+(vltSee.w?'through the window':'over'):'';
function vltTry(){if(!vltFree())return false;const why={},V=vltFind(me.x,me.y,me.z,me.yaw,why);if(!V){if(why.s){log(why.s);return true}return false}
  const cost=V.k?12:5;if(me.stam<cost){log('Too tired to climb');return true}me.stam-=cost;vltStart(V);return true}
function vltStart(V){leaveCover();V.n=++vltNo;V.t=0;V.f=me.v>4.8&&!V.p?1:0;V.v0=Math.min(me.v,5);V.y0=me.y;me.vl=V;me.cr=0;me.aim=me.ads=false;me.re=0;me.reN=0;me.fill=null;me.heal=0;me.use=null;me.bino=false;me.vx=me.vz=me.vy=0;searching=null;const s=vltSeen();if(s<6)save('vltn',String(s+1));sfx('wear')}
// true while I climb: nothing else moves me then
function vltMe(dt){const V=me.vl;if(!V)return false;if(me.st||me.kd||me.car>=0){me.vl=null;return false}
  const Q=vltTimes(V),t0=V.t;V.t+=dt;const on=q=>t0<q&&V.t>=q;
  if(V.p&&on(.3)&&V.pane)smash(V.pane.k,net.id);
  if(V.w&&on(Q.o?.3:Q.t1))vltBars(V);
  if(V.k?on(Q.t2):on(Q.o+(Q.T-Q.o)*.17))vltSound(V,1);if(V.k&&on(lerp(Q.t2,Q.t3,.6)))vltSound(V,.5);if(V.k&&on(Q.t4))vltSound(V,.7);
  const[x,y,z]=vltRoot(V);me.x=x;me.z=z;me.y=Math.max(y-V.A+V.y0,Math.min(V.y0,V.by));me.face=turn(me.face,V.a,dt*14);me.v=0;me.vx=me.vz=me.vy=0;
  if(V.t>=Q.T){me.y=V.by;me.vl=null;sfx('land',undefined,0,0,{e:V.k?.7:.4});const v=V.k?0:V.v0*.8;me.vx=Math.sin(V.a)*v;me.vz=Math.cos(V.a)*v}
  return true}
const vltSound=(V,e)=>{const o=vltIn(V.x+Math.sin(V.a)*V.D/2,V.z+Math.cos(V.a)*V.D/2,.1,V.Y-.5,V.Y),k=o?.sm?.kind;sfx(k==='c'?'wirefall':k==='g'?'clang':k?'thunk':'wear',V.x,V.Y,V.z,{v:k==='c'?.3:.5,e:e*.5})};
// the cross bars of the window go with the glass, so that there is room for somebody
let vltBarL=null;
function vltBars(V){vltBarL??=[...knocks.values()].filter(S=>S.kind==='w');for(const S of vltBarL)if(!S.down&&Math.hypot(S.x-V.x-Math.sin(V.a)*V.D/2,S.z-V.z-Math.cos(V.a)*V.D/2)<1.3)knockDown([S],V.a,4)}
// where the whole body is: its feet when it stands, and as much higher as the hips are
function vltRoot(V){const P=V.P=vltAt(V),sn=Math.sin(V.a),cs=Math.cos(V.a),k=ease(0,V.k>1?.5:Math.min(.2,vltTimes(V).T*.25),V.t),y=Math.max(Math.min(V.A,V.B),P.hy-.95);return[lerp(V.X,V.x+sn*P.hu,k),y,lerp(V.Z,V.z+cs*P.hu,k)]}
const vltPack=()=>{const V=me.vl,r=v=>Math.round(v*100)/100;return V?[V.n,r(V.x),r(V.z),Math.round(V.a*1000)/1000,r(V.Y),r(V.D),V.k,V.w,V.p,V.f,r(V.A),r(V.B),r(V.X),r(V.Z)]:0};
function vltTake(m,a){if(!Array.isArray(a)||a.length!==14||!a.every(Number.isFinite))return;if(m.vln===a[0])return;m.vln=a[0];const[n,x,z,w,Y,D,k,i,p,f,A,B,X,Z]=a;if(Math.hypot(x-m.tx,z-m.tz)>4||Y-A>3.3||Y-A<.2||D>1||D<0)return;m.vl={n,x,z,a:w,Y,D,k:clamp(k|0,0,3),w:i?1:0,p:p?1:0,f:f?1:0,A,B,X,Z,t:0}}

// ---- the body ----
function vltPose(m,s,a,dt){const V=s.vl;
  if(!V){if(a.vo){const k=a.vo.k-=dt*5;if(k>0&&!s.st&&!(s.car>=0))m.g.position.add(_wq.copy(a.vo.d).multiplyScalar(smooth(k)));else a.vo=null}return false}
  if(s!==me){V.t+=dt;if(V.t>=vltTimes(V).T){const[x,,z]=vltRoot(V);a.vo={d:V3sub(x-s.x,V.B-m.g.position.y,z-s.z),k:1};if(a.vo.d.length()>2.5)a.vo=null;s.vl=null;return vltPose(m,s,a,0)}}
  vltBody(m,V);return true}
const V3sub=(x,y,z)=>new THREE.Vector3(x,y,z);
// the move itself, for anybody. V as above, V.t is set by whoever calls
function vltBody(m,V){const[x,y,z]=vltRoot(V),P=V.P,sn=Math.sin(V.a),cs=Math.cos(V.a),Q=vltTimes(V),st=ease(0,.14,V.t),en=1-ease(Q.T-.12,Q.T,V.t),w=Math.min(st,en);
  hideArms(m);const U=u=>(V.x+sn*u-x)*sn+(V.z+cs*u-z)*cs,g=m.g;      // metres in front of the body
  g.position.set(x,y,z);g.rotation.set(0,V.a,0,'YXZ');
  const side=(V.X-V.x)*cs-(V.Z-V.z)*sn,off=side*(1-ease(0,V.k>1?.5:Math.min(.2,Q.T*.25),V.t));      // I may have come in a little to one side
  m.hips.position.set(0,P.hy-y,0);m.hips.rotation.set(P.up*.35,0,P.roll);m.up.rotation.set(P.up*.75,0,-P.roll*.5);m.head.rotation.set(-P.up*.7,0,-P.roll*.4);
  const F=m.ft??=[{},{}];for(const[i,S,q]of[[0,'R',P.R],[1,'L',P.L]]){const o=F[i],e=i?1:-1;o.x=e*(V.k>1?.15:V.k?.1:.11)-(V.k?0:P.roll*.55)*(V.k?0:1);o.y=q[1]-y;o.z=U(q[0]);o.f=q[2];o.a=e*.1;o.up=0;
      const tz=tipZ(o.f)-tipZ(0),ty=tipY(o.f)-tipY(0);legTo(m,S,o.x,o.y+ty,o.z+tz)}
  // arms: swinging free, and on the edge while they hold it
  for(const[S,e,h]of[['R',-1,P.hold[0]],['L',1,P.hold[1]]]){
    const o=V3sub(e*(.27+.14*P.free),-.08+.16*P.free+.36*(P.arm||0),.16+.1*P.free);m[S+'h'].rotation.set(-.12,-e*1.25,0,'YXZ');
    if(h<=0){reach(m,S,o,e*.9,-.5,-.5);continue}
    // first up in front of the chest, then out to the edge: never through what I climb
    g.updateMatrixWorld(true);const X=e*P.hand[1],u=P.hand[0]-.03-(V.k===1&&V.t<1.2?.2*(1-ease(.7,1,h)):0),c=m.up.worldToLocal(V3sub(V.x+sn*u+cs*X,(P.hand[2]??V.Y+.108)+(V.k>1?0:.2*(1-ease(.7,1,h))),V.z+cs*u-sn*X)),k=ease(0,.5,h),mid=V3sub(e*.22,.42,.2);
    if(V.t<(V.k?Q.t3:Q.o+(Q.T-Q.o)*.45))o.lerp(mid,k).lerp(c,ease(.45,1,h));else o.lerp(c,h);reach(m,S,o,e,-.12,-.35);
    // palm down on the edge, fingers over it
    _vltq.copy(g.quaternion).multiply(_q1.setFromEuler(_oe.set(-1.25,0,0))).multiply(_q4.setFromAxisAngle(_vltY,Math.PI));m[S].getWorldQuaternion(_q2);_q2.multiply(m[S+'e'].quaternion).invert();m[S+'h'].quaternion.slerp(_q2.multiply(_vltq),h)}
  // hitting the glass out with the elbow, turned away from it
  if(V.p&&V.t<.55){const b=pulse(0,.2,.34,.55,V.t),j=ease(.2,.29,V.t)*(1-ease(.34,.5,V.t));m.up.rotation.y+=(.5-1.25*j)*b;m.head.rotation.y+=.5*b;m.head.rotation.x+=.25*b;m.up.rotation.x+=.14*j;withArm(m,'R',b,()=>{reach(m,'R',V3sub(-.02,.38,.2),-1,.1,.25+.9*j)})}}
setTimeout(()=>Object.assign(GF,{vltFind,vltStart,vltMe,vltAt,vltTimes,vltBody,vltTry}),0);
