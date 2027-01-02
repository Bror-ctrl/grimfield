// ---------- power at home: the switch box on the wall, the cables, and what the fence, lights and alarm do ----------
// Power comes from the town's grid until the power cut, and then from the generator (body.js). It goes from the switch box through cables along the ground,
// at most PWLEN metres from one thing to the next (PWHOME from the box, which may be on the far side of the house), and through fences and gates that stand next to each other. Every PC works the cables out from what is built.
// hm.pw.on: the big lever on the box. heat: each shock warms the fuse, and too many at once blow it: the lever drops, and somebody has to go out and pull it up.
// The host decides who is shocked and when the fuse blows. Everyone draws it.
const PWLEN=16,PWHOME=30,PWFUSE=30,PWCOOL=.8;
hm.pw={on:1,heat:0};
const pwB=b=>BUILD[b.k].pw;let pwSet=new Set(),pwKey='',pwFences=[],pwT=0,pwLast={};

// ---- the box on the wall: near the generator, beside no window or door, with room to stand in front of it ----
function pwSpot(h){if(h.fuse!==undefined)return h.fuse;const G=genSpot(h),q={};let best=null,bs=1e9;
  for(const[nx,nz]of[[0,-1],[0,1],[1,0],[-1,0]]){const L=nx?h.d:h.w;for(let a=-L/2+.5;a<=L/2-.5;a+=.25){const X=h.x+(nx?nx*h.w/2:a),Z=h.z+(nz?nz*h.d/2:a),x=X+nx*.2,z=Z+nz*.2;if(h.ops.some(o=>Math.hypot(o.x-X,o.z-Z)<o.w/2+.5))continue;
      let ok=true;for(const[d,r]of[[.42,.16],[.85,.34]]){q.x=X+nx*d;q.z=Z+nz*d;const u=q.x,v=q.z;push(q,r,height(u,v));if(Math.hypot(q.x-u,q.z-v)>.03)ok=false}if(!ok)continue;
      const g=G?Math.hypot(G.x-x,G.z-z):3;if(g<1.55)continue;const c=g+Math.abs(a)*.02;if(c<bs){bs=c;best={x,z,nx,nz,ry:Math.atan2(nx,nz),hw:nx?.1:.22,hd:nx?.22:.1}}}}
  if(best)best.y=height(best.x+best.nx*.4,best.z+best.nz*.4);return h.fuse=best}
const pwBox=pwPart('box',b=>{b.bev(0,0,0,.44,.6,.18,'#6f787b');b.box(0,0,.092,.36,.5,.008,'#5c6568');b.box(-.02,.02,.1,.07,.34,.008,'#1b1f22');pwBolt(b,0,.205,.1,.55);for(const x of[-.12,.12])b.cyl(x,-.72,-.02,.022,.022,.9,'#3a3f41',6);b.box(0,.33,.02,.5,.03,.24,'#565e60')});
const pwLev=new THREE.Group();pwLev.add(pwPart('lev',b=>{b.box(0,.1,.02,.035,.22,.035,'#9aa09e');b.cyl(0,.22,.03,.032,.032,.15,'#b8392a',8,1,0,Math.PI/2)}));pwLev.position.set(-.02,.0,.11);pwBox.add(pwLev);
const pwLamp=pwPart('boxled',b=>b.cyl(.14,-.06,.105,.03,.03,.02,'#ffffff',8,1,Math.PI/2),PWMAT.led0);pwBox.add(pwLamp);pwBox.visible=false;pwLev.a=1;scene.add(pwBox);
PULLS.push({k:'lever',get x(){return pwBox.visible?pwBox.position.x:1e6},get z(){return pwBox.visible?pwBox.position.z:1e6},o:pwLev,at:[0,.22,.03],wob:.12,d:.72});
const pwUsed=()=>!!hm.h&&(!!hm.gen||[...builds.values()].some(pwB));

// ---- the cables ----
const pwEnds=b=>b.r&1?[[b.x,b.z-1],[b.x,b.z+1]]:[[b.x-1,b.z],[b.x+1,b.z]],pwPts=b=>BUILD[b.k].wire?pwEnds(b):[[b.x,b.z]];
const pwRects=()=>{const h=hm.h,R=[];for(const D of dwellings)if(Math.hypot(D.x-h.x,D.z-h.z)<45){R.push({x:D.x,z:D.z,a:0,w:D.w/2,d:D.d/2});for(const[x0,x1,z0,z1]of D.home?.wings||D.wings||[])R.push({x:(x0+x1)/2,z:(z0+z1)/2,a:0,w:(x1-x0)/2,d:(z1-z0)/2})}return R};
// the nearest two ends of two things, and the way for a cable between them, around the houses
function pwWay(A,B,R,far=PWLEN){let b=null,bd=far;for(const p of A)for(const q of B){const d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d<bd){bd=d;b=[p,q]}}if(!b)return null;if(bd<.8)return{d:0,P:null};
  if(!R.some(r=>gasCuts(r,b[0],b[1],.08)))return{d:bd,P:b};const P=gasPath(b[0],b[1],R,.12);let d=0;for(let i=1;i<P.length;i++){d+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1])}
  return d<=far&&!P.some((p,i)=>i&&R.some(r=>gasCuts(r,P[i-1],p,-.05)))?{d,P}:null}
function pwLinks(){const S=pwSpot(hm.h),out={set:new Set(),L:[]};if(!S)return out;const R=pwRects(),N=[...builds.values()].filter(b=>BUILD[b.k].pw||BUILD[b.k].wire).map(b=>({b,p:pwPts(b),d:1e9,P:null,to:null}));
  let last={p:[[S.x+S.nx*.02,S.z+S.nz*.02]]};for(;;){for(const n of N)if(!n.in){const w=n.d>0&&pwWay(last.p,n.p,R,last.b?PWLEN:PWHOME);if(w&&w.d<n.d){n.d=w.d;n.P=w.P;n.from=last}}
    let m=null;for(const n of N)if(!n.in&&n.d<1e8&&(!m||n.d<m.d))m=n;if(!m)return out;m.in=1;out.set.add(m.b.id);if(m.P)out.L.push({P:m.P,y0:m.from.b?BUILD[m.from.b.k].wire?.24:.5:null,y1:BUILD[m.b.k].wire?.24:.5});last=m}}
const pwCable=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshLambertMaterial({color:lin('#1d1f21')}));pwCable.frustumCulled=false;pwCable.receiveShadow=true;pwCable.visible=false;scene.add(pwCable);
function pwDraw(L){const v=[],n=[],W=.02,S=pwSpot(hm.h);
  for(const{P,y0,y1}of L){const Q=[],g=(x,z)=>height(x,z)+.022;let s=0;const[a,b]=[P[0],P[P.length-1]];Q.push([a[0],y0===null?S.y+1.03:height(a[0],a[1])+y0,a[1]]);
    for(let i=1;i<P.length;i++){const[x0,z0]=P[i-1],[x1,z1]=P[i],l=Math.hypot(x1-x0,z1-z0)||1,k=Math.max(1,Math.ceil(l/.4));for(let j=i>1?1:0;j<=k;j++){const t=j/k,w=Math.sin(Math.PI*t)*Math.min(.16,l*.03)*Math.sin((s+l*t)*1.7+x0);const x=lerp(x0,x1,t)-(z1-z0)/l*w,z=lerp(z0,z1,t)+(x1-x0)/l*w;Q.push([x,g(x,z),z])}s+=l}
    Q.push([b[0],height(b[0],b[1])+y1,b[1]]);
    for(let i=1;i<Q.length;i++){const[p,q]=[Q[i-1],Q[i]],d=[q[0]-p[0],q[1]-p[1],q[2]-p[2]],h=Math.hypot(d[0],d[2]),l=Math.hypot(h,d[1]);if(l<.005)continue;const sx=h>.01?-d[2]/h:1,sz=h>.01?d[0]/h:0,ux=sz*-d[1]/l,uy=(h||0)/l,uz=sx*d[1]/l,up=h>.01?[ux,uy,uz]:[0,0,1],C=[[sx,0,sz],up,[-sx,0,-sz],[-up[0],-up[1],-up[2]]];
      for(let c=0;c<4;c++){const A=C[c],B=C[(c+1)%4],N=[A[0]+B[0],A[1]+B[1],A[2]+B[2]].map(e=>e*.707),e=(o,f)=>[o[0]+f[0]*W,o[1]+f[1]*W,o[2]+f[2]*W];v.push(...e(p,A),...e(q,A),...e(q,B),...e(p,A),...e(q,B),...e(p,B));for(let k=0;k<6;k++)n.push(...N)}}}
  pwCable.geometry.dispose();const G=pwCable.geometry=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(v,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));pwCable.visible=v.length>0}
pwCable.material.side=THREE.DoubleSide;
function pwSync(){const k=hm.i+','+bVer+','+pwUsed()+!!hm.gen;if(k===pwKey)return;pwKey=k;pwSet=new Set();pwFences=[];const S=hm.h&&pwUsed()&&pwSpot(hm.h);pwBox.visible=!!S;
  if(S){pwBox.position.set(S.x,S.y+1.3,S.z);pwBox.rotation.y=S.ry;const{set,L}=pwLinks();pwSet=set;const G=hm.gen&&genSpot(hm.h);if(G){const P=gasPath([S.x+S.nx*.02,S.z+S.nz*.02],[G.x+(S.nx?S.nx*.3:Math.sign(S.x-G.x)*.44),G.z+(S.nz?S.nz*.3:Math.sign(S.z-G.z)*.44)],pwRects(),.1);L.push({P,y0:null,y1:.3})}pwDraw(L);pwFences=[...builds.values()].filter(b=>b.k==='e'&&set.has(b.id))}else pwCable.visible=false}

// ---- who has power ----
const pwOn=()=>!!hm.h&&!!hm.pw.on&&homePower(),pwLive=b=>pwOn()&&pwSet.has(b.id),pwLit=b=>b.k==='l'&&!b.o&&b.hp>=BUILD.l.hp/2&&pwLive(b)&&nightK>.2;
// how much faster the generator drinks with the yard on it
const genLoad=()=>{if(!hm.h||!hm.pw.on)return 1;let n=1;for(const b of builds.values())if(pwSet.has(b.id))n+=b.k==='e'?.02:b.k==='s'?.03:pwLit(b)?.08:0;return n};
const pwCount=()=>{const n={e:0,l:0,s:0};for(const b of builds.values())if(pwSet.has(b.id)&&n[b.k]!==undefined)n[b.k]++;return[n.l&&n.l+(n.l>1?' lights':' light'),n.e&&n.e+(n.e>1?' fences':' fence'),n.s&&n.s+(n.s>1?' alarms':' alarm')].filter(Boolean).join(', ')};
function pwSay(b){if(!pwB(b))return'';return'. '+(b.hp<BUILD[b.k].hp/2&&b.k!=='e'?'It is broken':!hm.h?'It needs a home with power':!pwSet.has(b.id)?'No cable reaches it. It has to stand within '+PWLEN+' metres of your home or of another powered thing':!homePower()?'There is no power. Start the generator':!hm.pw.on?'The switch box is off':'It has power')}

// ---- the box: F pulls the lever ----
{const was=nearHome;nearHome=function(){was();const S=pwBox.visible&&hm.h?.fuse;if(!S||me.y>S.y+1.5)return;const d=Math.hypot(Math.max(0,Math.abs(me.x-S.x)-S.hw),Math.max(0,Math.abs(me.z-S.z)-S.hd));if(d>1.05||(me.x-S.x)*S.nx+(me.z-S.z)*S.nz<0)return;
  const use={k:'fuse',h:hm.h,d};act1('use','fuse',d,{use},S.x,S.y+1.3,S.z);if(!near.use||d<near.use.d){near.use=use;near.op=null}}}
{const was=useHome;useHome=function(){if(near.use?.k!=='fuse')return was();usePull('lever',()=>ask({k:'pwsw',o:hm.pw.on?0:1}),.42)}}
{const was=homeTip;homeTip=function(){if(near.use?.k!=='fuse'||claimT||fixT)return was();const n=pwCount();return(hm.pw.on?'F: switch the yard off':'F: switch the yard on')+(n?', '+n:'')+(homePower()?'':'. There is no power. Start the generator')}}
{const was=hostHome;hostHome=function(e,by){if(e.k!=='pwsw')return was(e,by);const o=e.o?1:0;if(hm.pw.on===o)return;hm.pw.on=o;if(o)hm.pw.heat=0;homeT=0}}

// ---- the network and saved worlds ----
{const ev=net.on.event;net.on.event=(from,e)=>{if(mode!=='menu'&&e?.k==='pwsw'){if(net.host)hostHome(e,from);return}
  if(e?.k==='zap'){if(!net.host)pwZapSeen(F(e.i)|0,F(e.b)|0);return}if(e?.k==='fuse'){if(!net.host)pwBlown();return}
  if(e?.k==='pzap'){const id=net.host?from:e.i;if(net.host)net.event({k:'pzap',i:from});const m=mates.get(id);if(m){m.m.zf=performance.now();pwArcTo(m.x,m.y+1,m.z)}return}ev(from,e)}}
{const was=homeMsg;homeMsg=function(){return{...was(),pw:hm.pw.on}}}
{const was=takeHome;takeHome=function(e,q){was(e,q);hm.pw.on=e.pw===0?0:1}}
{const was=snapshot;snapshot=function(){return{...was(),pw:hm.pw.on}}}
{const was=okWorld;okWorld=function(o){const w=was(o);if(w)w.pw=o.pw===0?0:1;return w}}
{const was=clearHome;clearHome=function(){was();hm.pw={on:1,heat:0};pwLev.a=1;pwLast={}}}
{const was=loadWorld;loadWorld=function(id){was(id);const o=worlds().find(w=>w.id===id);if(o){hm.pw.on=o.pw;pwLev.a=o.pw}}}

// ---- shocks (host) ----
const pwGap=(b,x,z)=>Math.hypot(Math.max(0,b.sol.x0-x,x-b.sol.x1),Math.max(0,b.sol.z0-z,z-b.sol.z1));
const pwOut=(b,x,z)=>{let nx=b.r&1?Math.sign(x-b.x)||1:0,nz=b.r&1?0:Math.sign(z-b.z)||1;return[nx,nz]};
function pwShock(z,b){const T=TYPES[z.t],big=T.boss||z.t===2,[nx,nz]=pwOut(b,z.x,z.z);z.zpT=g.t+1.6;
  hitZed(z.id,T.boss?10:16,nx*(big?.6:3.2),nz*(big?.6:3.2),'zed',0,0,0);
  if(z.st!==3&&!T.boss&&!T.gun){z.stg=big?.25:.7;z.op=null;z.at=0;if(z.st===2)z.st=1}
  if(genOn()&&!gridOn())hm.gen.f=Math.max(0,hm.gen.f-.5);pwZapSeen(z.id,b.id);net.event({k:'zap',i:z.id,b:b.id});
  if((hm.pw.heat+=1)>PWFUSE){hm.pw.on=0;hm.pw.heat=0;homeT=0;net.event({k:'fuse'});pwBlown()}}
function pwHost(dt){hm.pw.heat=Math.max(0,hm.pw.heat-dt*PWCOOL);if((pwT-=dt)>0||!pwFences.length||!pwOn())return;pwT=.1;
  for(const z of[...zeds.values()]){if(z.st===3||(z.zpT||0)>g.t||z.hu||TYPES[z.t].gun&&kind(z))continue;for(const b of pwFences)if(Math.abs(b.x-z.x)<1.6&&Math.abs(b.z-z.z)<1.6&&Math.abs(z.y-b.y)<1.6&&pwGap(b,z.x,z.z)<(z.op===b?.75:.42)){pwShock(z,b);break}if(!hm.pw.on)return}}
// and me, each on their own PC: a small shock for touching it, and for climbing over it
let pwMeT=0,pwPush=null;
function pwMe(dt){pwMeT-=dt;if(pwPush){const p=pwPush;me.x+=p.x*dt*3.4;me.z+=p.z*dt*3.4;push(me,.34,me.y);if((p.t-=dt)<0)pwPush=null}
  if(pwMeT>0||me.st||me.safe||me.car>=0||!pwFences.length||!pwOn())return;for(const b of pwFences)if(Math.abs(me.y-b.y)<1.7&&pwGap(b,me.x,me.z)<(me.vl?.5:.37)){
    const[nx,nz]=pwOut(b,me.x,me.z);pwMeT=1.5;if(!me.vl)pwPush={x:nx,z:nz,t:.16};if(me.hp>10)hurt(6);else sfx('hurt');punched(me.hj,nx,nz,1,0,50);if(mine.m)mine.m.zf=performance.now();pwArc(b,me.x,me.y+1,me.z);log('The fence is live. The lever on the switch box turns it off');net.event({k:'pzap',i:net.id});return}}

// ---- what a shock looks like ----
const PWARC=6,pwArcs=Array.from({length:PWARC},()=>{const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(new Float32Array(9*12*3),3));const m=new THREE.Mesh(G,new THREE.MeshBasicMaterial({color:'#bfe2ff',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.frustumCulled=false;m.visible=false;scene.add(m);return{m,t:0}});let pwArcN=0;
const cPwSpark=C('#cfe6ff');
function pwArc(b,x,y,z){const s=b.sol;if(!s||Math.hypot(x-cam.position.x,z-cam.position.z)>90)return;const X=clamp(x,s.x0,s.x1),Z=clamp(z,s.z0,s.z1),Y=b.y+clamp(y-b.y,.5,1.4);Object.assign(pwArcs[pwArcN++%PWARC],{t:.38,a:[X,Y,Z],b:[x,y,z]});
  sfx('zap',X,Y,Z);for(let i=0;i<14;i++)bit(X,Y,Z,rand(-2,2),rand(0,3),rand(-2,2),rand(.015,.035),rand(.2,.5),cPwSpark);b.zf=performance.now()}
function pwArcTo(x,y,z){let q=null,d=1.6;for(const b of pwFences){const e=pwGap(b,x,z);if(e<d){d=e;q=b}}if(q)pwArc(q,x,y,z)}
function pwZapSeen(i,bi){const z=zeds.get(i),b=builds.get(bi);if(!z||!b)return;const m=models.get(i);if(m)m.zf=performance.now();z.hit=1;pwArc(b,z.x,z.y+(z.t===4?.4:1.15),z.z);if(!net.host)hm.pw.heat+=1}
function pwBlown(){hm.pw.on=0;hm.pw.heat=0;log('The fuse blew. Pull up the lever on the switch box');const S=hm.h?.fuse;if(!S)return;sfx('fuseblow',S.x,S.y+1.3,S.z);for(let i=0;i<24;i++)bit(S.x+S.nx*.15,S.y+1.3,S.z+S.nz*.15,rand(-1.5,1.5)+S.nx*1.5,rand(0,3),rand(-1.5,1.5)+S.nz*1.5,rand(.02,.04),rand(.3,.7),cSpark);for(let i=0;i<4;i++)smokePuff(v3(S.x+S.nx*.2,S.y+1.4,S.z+S.nz*.2),rand(-.2,.2),rand(.4,.9),rand(-.2,.2),.1,1.6,.4)}
// the body goes stiff and shakes. Laid over the finished pose
function pwShake(m){if(!m?.zf)return;const t=(performance.now()-m.zf)/620;if(t>=1){m.zf=0;return}const w=1-t*t,s=Math.sin(t*58)*w,c=Math.sin(t*71+1)*w;
  m.up.rotation.x-=.22*w-s*.09;m.up.rotation.z+=c*.1;m.head.rotation.x-=.4*w+s*.12;m.head.rotation.z+=s*.14;for(const[S,g]of[['R',-1],['L',1]]){m[S].rotation.z+=g*(.35*w+s*.12);m[S].rotation.x+=c*.16;m[S+'e'].rotation.x+=s*.2;m['L'+S].rotation.x+=c*.06*g}m.hips.position.x+=s*.018}
{const was=zedPose;zedPose=function(m,z,dt,now){was(m,z,dt,now);if(z.t!==OX)pwShake(m)}}
{const was=dress;dress=function(m,s,dt){const r=was(m,s,dt);pwShake(m);return r}}

// ---- the alarm ----
function pwAlarms(dt){for(const b of builds.values()){if(b.k!=='s')continue;b.ring-=dt;b.near=(b.near||0)-dt;
    if(b.near<=0){b.near=.4;b.see=b.hp>=BUILD.s.hp/2&&pwLive(b)&&[...zeds.values()].some(z=>z.st!==3&&!kind(z)&&z.hu!==3&&Math.hypot(z.x-b.x,z.z-b.z)<PWLEN)}
    if(!b.see){if(b.ring<-3)marks.delete('alarm'+b.id);b.on=b.ring>0;continue}b.on=true;if(b.ring>0)continue;b.ring=1.7;if(!b.o){sfx('siren',b.x,b.y+2,b.z);if(net.host&&(b.nz||0)<g.t){b.nz=g.t+5;noise(b.x,b.z,42)}}
    marks.set('alarm'+b.id,{x:b.x,z:b.z,n:'Alarm',c:'#ff6a4a'});
    if(me.bed&&Math.hypot(me.x-b.x,me.z-b.z)<60){me.bed=false;log('The alarm woke you')}else if(g.t-alarmSaid>20||g.t<alarmSaid){alarmSaid=g.t;log('The alarm at home is going off')}}}
{const was=simBuilds;simBuilds=function(dt){was(dt);pwSync();if(net.host)pwHost(dt);else hm.pw.heat=Math.max(0,hm.pw.heat-dt*PWCOOL);pwMe(dt);pwAlarms(dt)}}

// ---- a shot puts out a lamp or an alarm: it is as broken as if it had been beaten to half its strength ----
{const was=breakAlong;breakAlong=function(o,d,max,by){was(o,d,max,by);for(const b of builds.values()){if(b.k!=='l'&&b.k!=='s'||b.hp<BUILD[b.k].hp/2)continue;const y=b.y+(b.k==='l'?2.48:2.3),t=(b.x-o.x)*d.x+(y-o.y)*d.y+(b.z-o.z)*d.z;if(t<0||t>max+.5||Math.hypot(o.x+d.x*t-b.x,o.y+d.y*t-y,o.z+d.z*t-b.z)>(b.k==='l'?.36:.2))continue;askBuild({k:'bshoot',id:b.id})}}}
{const was=hostBuild;hostBuild=function(e,by){if(e.k!=='bshoot')return was(e,by);const b=builds.get(e.id);if(!b||b.k!=='l'&&b.k!=='s')return;b.hp=Math.min(b.hp,BUILD[b.k].hp*.45);objT=0}}
{const was=buildEvent;buildEvent=function(e,from){if(net.host&&e.k==='bshoot')return hostBuild(e,from);was(e,from)}}

// ---- drawing: light on the ground, the beam, the red lamp, the gate's leaf, the lever ----
const PWN=24,pwGlow=[glow(rgba(new THREE.ConeGeometry(2.3,6,16,1,true).translate(0,-3,0),(x,y)=>.07*(1+y/6)**1.5).rotateX(-(Math.PI/2-.43)),PWN,{side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false}),
  glow(rgba(new THREE.CircleGeometry(1,28).rotateX(-Math.PI/2),(x,y,z)=>.5*Math.max(0,1-Math.hypot(x,z))),PWN,{blending:THREE.AdditiveBlending,fog:false}),
  glow(rgba(new THREE.IcosahedronGeometry(1,2),()=>.16),PWN,{color:lin('#ff3a20'),blending:THREE.AdditiveBlending,fog:false})];bodyShow.push(...pwGlow,pwBox,pwCable,...pwArcs.map(a=>a.m));
for(const m of pwGlow)for(let i=0;i<PWN;i++)hideI(m,i);
let pwMine=null,pwLum=0;
function pwView(dt,now){
  if(mode==='menu'){pwBox.visible=pwCable.visible=false;for(const m of pwGlow)m.visible=false;for(const a of pwArcs)a.m.visible=false;pwKey='';if(pwLum){pwLum=0;pwMine=null}return}
  const on=pwOn(),t=now/1000;let n=0,r=0,best=null,bd=48,ring=null;
  for(const b of builds.values()){const live=pwLive(b),m=b.m;
    if(b.k==='g'){b.a??=b.o;if(b.a!==b.o)b.a=b.o?Math.min(1,b.a+dt*2.2):Math.max(0,b.a-dt*2.4);m.leaf.rotation.y=-lidEase(b.a)*1.62}
    else if(b.k==='e'){m.led.material=!live?PWMAT.led0:performance.now()-(b.zf||-1e9)<500?PWMAT.led2:PWMAT.led1;
      if(live&&(b.tk=(b.tk??rand(0,1.4))-dt)<0){b.tk=rand(1.1,1.6);if(Math.abs(b.x-me.x)<9&&Math.abs(b.z-me.z)<9){sfx('fencetick',b.x,b.y+1,b.z);if(Math.random()<.2){const u=rand(-.9,.9);for(let i=0;i<3;i++)bit(b.x+(b.r&1?0:u),b.y+1.1,b.z+(b.r&1?u:0),rand(-.6,.6),rand(.2,1),rand(-.6,.6),.016,.25,cPwSpark)}}}}
    else if(b.k==='l'){const lit=pwLit(b);m.lens.material=lit?PWMAT.lens1:PWMAT.lens0;if(lit&&n<PWN){const a=b.r*Math.PI/2,s=Math.sin(a),c=Math.cos(a),q=Math.hypot(b.x-me.x,b.z-me.z);putI(pwGlow[0],n,b.x+s*.14,b.y+2.48,b.z+c*.14,1,1,1,a,0);const gx=b.x+s*4.6,gz=b.z+c*4.6;putI(pwGlow[1],n,gx,height(gx,gz)+.07,gz,4.4,1,5.2,a,0);n++;if(q<bd){bd=q;best=b}}
      if(b.lit!==undefined&&b.lit!==lit&&feelOn())sfx('gasclick',b.x,b.y+1.5,b.z);b.lit=lit}
    else if(b.k==='s'){const a=b.on&&live,f=a?.5+.5*Math.sin(t*11):0;m.lens.material=a&&f>.35?PWMAT.red1:PWMAT.red0;if(a){m.spin.rotation.y=t*11;if(r<PWN)putI(pwGlow[2],r++,b.x,b.y+2.41,b.z,.25+.5*f,.25+.5*f,.25+.5*f,0,0);if(Math.hypot(b.x-me.x,b.z-me.z)<30)ring=b}}}
  for(const[m,k]of[[pwGlow[0],n],[pwGlow[1],n],[pwGlow[2],r]]){m.visible=k>0;m.count=k;if(k)m.instanceMatrix.needsUpdate=true}pwGlow[0].material.opacity=Math.min(1,nightK*1.1);pwGlow[1].material.opacity=Math.min(1,nightK*1.1);
  // one real light, for the nearest: it is the one that flares use, so the number of lights stays the same
  const flare=thrown.some(o=>o.k==='flare'||o.k==='molotov');if(flare){throwGlow.distance=16;pwLum=0;pwMine=null}
  else{const red=ring&&nightK>.3&&Math.sin(t*11)>0&&(!best||bd>6),want=best;if(pwMine!==want){pwLum=Math.max(0,pwLum-dt*5);if(!pwLum)pwMine=want}else pwLum=Math.min(1,pwLum+dt*5);
    if(red){throwGlow.position.set(ring.x,ring.y+2.5,ring.z);throwGlow.color.set(0xff3018);throwGlow.distance=16;throwGlow.intensity=1.6}
    else if(pwMine){const b=pwMine,a=b.r*Math.PI/2;throwGlow.position.set(b.x+Math.sin(a)*2.6,b.y+2.7,b.z+Math.cos(a)*2.6);throwGlow.color.set(0xffe2b0);throwGlow.distance=20;throwGlow.intensity=2.3*pwLum*nightK}else throwGlow.intensity=0}
  // the box
  if(pwBox.visible){const w=hm.pw.on;if(pwLast.on!==undefined&&pwLast.on!==w&&hm.h?.fuse)sfx('pwlever',hm.h.fuse.x,hm.h.fuse.y+1.3,hm.h.fuse.z);pwLast.on=w;pwLev.a=clamp(pwLev.a+(w?dt*4.5:-dt*5.5),0,1);pwLev.rotation.x=lerp(2.5,.25,smooth(pwLev.a));
    pwLamp.material=!homePower()?PWMAT.led0:!w?PWMAT.red1:hm.pw.heat>PWFUSE*.5?Math.sin(t*16)>0?PWMAT.led2:PWMAT.led0:PWMAT.led1}
  // and the sparks between the wire and whoever touches it
  for(const A of pwArcs){A.m.visible=A.t>0;if(A.t<=0)continue;A.t-=dt;const V=A.m.geometry.attributes.position.array,N=9,P=[];for(let i=0;i<=N;i++){const k=i/N,j=Math.sin(k*Math.PI)*.16;P.push([0,1,2].map(e=>lerp(A.a[e],A.b[e],k)+rand(-j,j)))}
    let o=0;for(let i=0;i<N;i++)for(const[x,y]of[[0,.014],[.014,0]]){const p=P[i],q=P[i+1];for(const[e,s]of[[p,1],[p,-1],[q,1],[p,-1],[q,-1],[q,1]]){V[o++]=e[0]+x*s;V[o++]=e[1]+y*s;V[o++]=e[2]}}A.m.geometry.attributes.position.needsUpdate=true}
  let hum=null,hd=9;if(on)for(const b of pwFences){const d=pwGap(b,me.x,me.z);if(d<hd){hd=d;hum=b}}if(hum){const L=loop('pwhum',(L,g)=>{const lp=filtN('lowpass',500,1,g);src(L,lp,'sawtooth',50);src(L,lp,'sine',100)});if(L)put(L,.05,hum.x,hum.z,1.5,9)}}
{const was=weatherLook;weatherLook=function(dt,now){was(dt,now);pwView(dt,now)}}
const pwTest={get set(){return pwSet},spot:pwSpot,box:pwBox,on:pwOn,live:pwLive,load:genLoad,say:pwSay,links:pwLinks,get heat(){return hm.pw.heat},light:throwGlow,lit:pwLit};
setTimeout(()=>Object.assign(GF,{pw:pwTest,askBuild,placeBuild,homes,genSpot,roomFor,buildTip:()=>nearB&&buildTip()}),0);
