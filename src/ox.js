// ---------- the Ox: one huge dead man who settles somewhere in the valley, and is gone for days once he is killed ----------
// Included after events.js. There is never more than one. `beast` is what everybody knows about him (where he lives, his strength, which sores are burst);
// when a player is near he is also an ordinary entry in zeds, of type OX, with z.oa = what he is doing: {k: act, n: number of the act, t: how long}.
// The host decides (simOx). Every PC plays the same act and works out by itself what it does to its own player and the car it keeps (oxTouch), like a zombie's bite.
// By day he sleeps where he lives, at night he walks round it. His hide stops most of a bullet; the three sores on his back do not. A charge that ends in
// a wall, a tree or a car leaves him on his knees for a moment. Somebody he cannot reach gets a rock.
const OX=TYPES.length,OXS=1.72,OXR=.82;TYPES.push({hp:4200,v:2.9,idle:1.3,d:34,r:.8,s:OXS,boss:1});
const OXD={walk:0,sleep:0,wake:3.2,swipe:1.5,slam:2.2,wind:1.25,charge:2.8,stop:1.1,daze:4.6,lift:2.1,roar:2.7,reel:1.3,die:2.7},OXK=Object.keys(OXD),OXHIT={swipe:.62,slam:1.05,lift:1.2};
const OXDAY=3,OXSTAY=5*480,OXHOLD=.11;      // first day he can come, how long he stays when nobody finds him (game seconds), and a sore's share of his strength
let beast=null,oxNext=0,oxT=0,oxDusk=-1;
const oxMax=n=>Math.round(TYPES[OX].hp*(1+.55*(Math.max(1,n)-1))),oxZ=()=>beast&&zeds.get(beast.id)||null,oxAct=(z,k)=>{z.oa={k,n:(z.oa?.n||0)%999+1,t:0,done:0}};

// ---- what he looks like ----
const oxSoreM=new THREE.MeshLambertMaterial({vertexColors:true,emissive:new THREE.Color('#8a2a08').convertSRGBToLinear()});
function oxModel(){
  const H='#77785f',m=human({zed:1,seed:3,skin:H,shirt:'#73745c',pants:'#3c4349',boot:'#2a211a',plain:1,tuck:1,collar:0,bare:1,big:1.6,thick:1.16,size:OXS}),v=(c,a=.3)=>(r,i)=>shade(c,1-a/2+hash(r*7+i,31)*a),put=(bone,b)=>{const q=mesh(b);m[bone].add(q);return q};
  m.R.position.x=-.3;m.L.position.x=.3;m.R.scale.setScalar(1.22);m.L.scale.setScalar(1.28);m.LR.position.x=-.135;m.LL.position.x=.135;m.head.position.set(0,.47,.1);m.head.scale.setScalar(.86);
  // the back has grown into a hump, and the belly hangs over the belt
  let b=new Build();b.j=.07;b.loft([[-.02,.2,.06,-.13],[.1,.26,.12,-.15],[.24,.31,.17,-.16],[.37,.34,.19,-.15],[.47,.31,.18,-.12],[.55,.2,.13,-.07],[.59,.06,.05,-.05]],v('#6f6b57'),13,ID,.86);
  b.loft([[-.13,.19,.1,.03],[-.05,.235,.17,.05],[.06,.24,.185,.05],[.17,.22,.16,.04],[.26,.16,.1,.05]],v(H,.22),13,ID,.9);
  for(const s of[-1,1])b.loft([[-.1,.07,.08,0],[-.03,.115,.13,0],[.05,.11,.12,0],[.11,.05,.06,0]],v('#6f6b57'),9,mat4(s*.3,.41,-.02,1,1,1,0,0,s*-.5),.85);
  b.j=0;for(let i=0;i<5;i++)b.bev(.03-i*.004,.52-i*.1,-.305-.03*Math.sin(i*.9)+(i>3?.05:0),.05,.045,.05,'#a39a78',0,.3);                      // the spine shows
  for(const[x,y,z,w,a]of[[.1,.12,.232,.15,.5],[-.12,.02,.215,.12,-.35],[-.03,.2,.2,.1,1.2]]){b.box(x,y,z,w,.014,.012,'#4a1814',x*1.6,0,a);for(let i=-1;i<2;i++)b.box(x+Math.cos(a)*i*w*.3,y+Math.sin(a)*i*w*.3,z+.004,.008,.036,.01,'#1d1a17',x*1.6,0,a)}      // somebody once sewed him up
  b.box(.17,.24,.165,.05,.44,.014,'#2f363b',.5,-.12,.1);b.box(-.19,.02,.165,.05,.2,.014,'#2f363b',-.55,.1,-.1);put('up',b);
  // the collar, and the bell somebody hung on it so that they would hear him coming
  b=new Build();for(let i=0;i<18;i++){const a=i/18*6.283,s=Math.sin(a),c=Math.cos(a);b.box(s*.19,.455-c*.075,.035+c*.17,.03,.055,.034,i%2?'#4a4d4c':'#35393a',a,0,i%2?1.57:.5)}put('up',b);
  m.bell=new THREE.Group();m.bell.position.set(0,.37,.245);b=new Build();b.cyl(0,-.02,0,.012,.012,.06,'#4a4d4c',6);b.loft([[-.25,.088,.066,0],[-.235,.083,.06,0],[-.1,.062,.045,0],[-.055,.045,.03,0],[-.045,.01,.01,0]],v('#8d6c34',.26),12,ID,.72);b.box(0,-.25,0,.13,.006,.09,'#1b1610');m.bell.add(mesh(b));
  m.clap=new THREE.Group();m.clap.position.set(0,-.1,0);b=new Build();b.cyl(0,-.085,0,.008,.008,.16,'#35393a',5);b.ball(0,-.17,0,.024,'#35393a');m.clap.add(mesh(b));m.bell.add(m.clap);m.up.add(m.bell);
  // the right arm ends in a club of bone, with the iron he was chained to grown into it
  b=new Build();b.j=.13;b.loft([[-.47,.05,.05,.01],[-.445,.115,.12,.01],[-.37,.15,.155,.012],[-.27,.145,.15,.008],[-.16,.115,.12,0],[-.05,.09,.095,0],[.04,.07,.075,0]],v('#7a6a54',.36),11,ID,.84);b.j=0;
  for(const[a,y,l,t]of[[.4,-.4,.12,.5],[1.7,-.35,.14,.2],[2.9,-.43,.11,.6],[4.1,-.33,.13,.1],[5.2,-.41,.14,.5],[3.5,-.24,.1,-.1],[.9,-.22,.09,0]]){const s=Math.sin(a),c=Math.cos(a);b.add(shape(THREE.CylinderGeometry,.004,.032,l,5),new THREE.Matrix4().compose(new THREE.Vector3(s*(.13+l*.3),y-t*.04,c*(.13+l*.3)),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(s,-t,c).normalize()),new THREE.Vector3(1,1,1)),lin('#b3a884'))}
  for(const[y,r]of[[-.11,.108],[-.19,.132]])for(let i=0;i<12;i++){const a=i/12*6.283+y*9;b.box(Math.sin(a)*r,y+Math.sin(a*2)*.012,Math.cos(a)*r,.026,.044,.03,i%2?'#4a4d4c':'#35393a',a,0,i%2?1.57:.4)}
  for(let i=0;i<3;i++)b.box(.05+i*.012,-.24-i*.05,.13-i*.01,.026,.05,.026,i%2?'#4a4d4c':'#35393a',i,0,i%2?1.2:.2);put('Re',b);
  // three sores on the back: full, and burst
  m.sores=[[.15,.44,-.3,.115],[-.17,.33,-.31,.1],[.05,.17,-.315,.09]].map(([x,y,z,r],i)=>{const g=new THREE.Group(),f=new Build(),e=new Build();g.position.set(x,y,z);
    f.ball(0,0,0,r,'#c9702c',1,.82,2,i,.22);for(let k=0;k<9;k++){const a=k*2.4,q=.35+k%3*.3;f.ball(Math.sin(a)*q*r,Math.cos(a)*q*r,-Math.sqrt(1-q*q)*r*.8,r*.2,k%2?'#e0a24a':'#a33a1c',1,1,1)}
    for(let k=0;k<10;k++){const a=k/10*6.283;e.bev(Math.sin(a)*r*.82,Math.cos(a)*r*.82,-.012,r*.5,r*.42,.035,k%2?'#4a1814':'#5b2a1e',0,0,-a)}e.ball(0,0,.012,r*.72,'#1f0a08',1,.4,1);for(let k=0;k<4;k++)e.box((k-1.5)*r*.4,-r*(.9+k%2*.3),-.005,.016,r*(.7+k%2*.5),.012,'#3a1210');
    const a=new THREE.Mesh(f.geo(),oxSoreM),c=mesh(e);a.castShadow=true;c.visible=false;g.add(a,c);m.up.add(g);return{g,full:a,burst:c,r}});
  m.rock=oxRock(1);m.rock.visible=false;m.g.add(m.rock);return m}
function oxRock(k=OXS){const b=new Build();b.ball(0,0,0,.24/k*1.3,'#6e695f',.85,.95,1,.4,.25);b.ball(.1/k,.06/k,.08/k,.16/k*1.3,'#5d584e',.9,1,1,1,.25);b.ball(-.12/k,-.06/k,.02,.15/k*1.3,'#5a4733',.9,1,1,2,.25);return mesh(b)}
const zombieModel0=zombieModel;zombieModel=(t,id)=>t===OX?oxModel():zombieModel0(t,id);

// ---- where a shot goes into him: it follows the body as it is drawn. parts: 0 hide, 1 head, 2-4 the sores, 5 legs ----
const OXBOX=[['head',[0,.06,0],'head',[0,.18,0],.13,1],['hips',[0,0,0],'up',[0,.12,0],.25,0],['up',[0,.12,-.04],'up',[0,.42,-.07],.3,0],['R',[0,0,0],'Re',[0,0,0],.1,0],['Re',[0,-.06,0],'Re',[0,-.36,0],.17,0],['L',[0,0,0],'Le',[0,0,0],.1,0],['Le',[0,0,0],'Lh',[0,-.07,0],.085,0],
  ['LR',[0,0,0],'LRk',[0,0,0],.13,5],['LRk',[0,0,0],'LRk',[0,-.46,0],.1,5],['LL',[0,0,0],'LLk',[0,0,0],.13,5],['LLk',[0,0,0],'LLk',[0,-.46,0],.1,5]],_oa=new THREE.Vector3(),_ob=new THREE.Vector3(),_oc=new THREE.Vector3();
function oxRay(z,o,d,max){
  const m=models.get(z.id);if(!m)return null;_oc.set(z.x-o.x,z.y+1.4-o.y,z.z-o.z);const al=_oc.dot(d);if(al<-2.5||al-2.5>max||_oc.lengthSq()-al*al>7)return null;m.g.updateMatrixWorld(true);let t=max,part=-1;
  const ball=(r,n)=>{const tc=_oc.dot(d),off=_oc.lengthSq()-tc*tc;if(tc>0&&off<r*r){const q=Math.max(0,tc-Math.sqrt(r*r-off));if(q<t){t=q;part=n}}};
  for(const[a,p,b,q,r0,n]of OXBOX){m[a].localToWorld(_oa.fromArray(p));m[b].localToWorld(_ob.fromArray(q));const r=r0*OXS,N=Math.ceil(_oa.distanceTo(_ob)/(r*.7))||1;for(let i=0;i<=N;i++){_oc.copy(_oa).lerp(_ob,i/N).sub(o);ball(r,n)}}
  // a sore that is hit at all counts, as long as the rest of him is not clearly in front of it
  m.sores.forEach((s,i)=>{if(!s.full.visible)return;_oc.copy(s.g.getWorldPosition(_oa)).sub(o);const tc=_oc.dot(d),off=_oc.lengthSq()-tc*tc,r=s.r*OXS*1.2;if(tc>0&&off<r*r&&tc-r<t+.05&&tc-r<max){t=Math.min(t,Math.max(0,tc-Math.sqrt(r*r-off)));part=2+i}});
  return part<0?null:{z,t,head:part===1,part}}

// ---- what hurts him (host) ----
let oxSaid=0;
function hitOx(z,d,kx,kz,by,hd,kind,part){
  const B=beast;if(!B||z.oa.k==='die'||z.st===3)return;const own=by!=='zed'&&by!=='bandit'&&by!=='heli',n=part>=2&&part<=4?part-2:-1,sore=n>=0&&!(B.burst>>n&1);d=Math.min(d,220);
  const all=B.burst===7,tom=isTom(B),k=!own?.15:kind===8?1.2:kind===9?1:sore?tom?z.oa.k==='daze'?1.9:.9:1.5:part===1?.5:(kind>3?.5:.34)*(all?1.6:1),dmg=d*k*(z.oa.k==='daze'?1.3:1);
  z.hp-=dmg;z.hit=1;z.calm=0;if(own){z.al=12;z.by=by;z.byT=g.t;if(up_(by)){const p=everyone().find(p=>p.id===by);z.lx=p.x;z.lz=p.z;z.seenT=g.t}}
  z.poise=(z.poise||0)+(kind===8?d*.55:kind===9?130:kind===6?45:kind===2?d*.28:d*.05);
  if(sore&&own){B.sore[n]-=dmg;if(B.sore[n]<=0){B.burst|=1<<n;z.hp-=B.max*.08;z.poise+=200;oxBurst(z,n);net.event({k:'oxb',n})}}
  if(z.hp<=0){z.hp=0;B.hp=0;B.by=by;if(own)g.k[by]=(g.k[by]||0)+1;oxAct(z,'die');return}
  B.hp=z.hp;if(z.oa.k==='sleep')return oxAct(z,'wake');
  if(z.poise>100&&g.t>(z.safe||0)&&['walk','swipe','slam','wind','lift','stop'].includes(z.oa.k)){z.poise=0;z.safe=g.t+9;oxAct(z,'reel')}}
function oxBurst(z,n){const m=models.get(z.id),s=m?.sores[n];if(!s)return;m.g.updateMatrixWorld(true);const p=s.g.getWorldPosition(v3(0,0,0));sfx('oxburst',p.x,p.y,p.z);sfx('oxhurt',p.x,p.y,p.z);for(let i=0;i<46;i++)bit(p.x,p.y,p.z,rand(-3.4,3.4)-Math.sin(z.yaw)*2,rand(-1,4),rand(-3.4,3.4)-Math.cos(z.yaw)*2,rand(.04,.13),rand(.5,1.1),i%3?cb:cOoze)}
const cOoze=lin('#b9702a');

// ---- getting about. He is too wide for doors and for most gaps ----
const bigClear=(x,z,X,Z)=>{const d=Math.hypot(X-x,Z-z),n=Math.ceil(d/.5),sx=-(Z-z)/(d||1)*.85,sz=(X-x)/(d||1)*.85;for(let i=1;i<=n;i++){const a=x+(X-x)*i/n,b=z+(Z-z)*i/n;if(!inFree(a,b)||!inFree(a+sx,b+sz)||!inFree(a-sx,b-sz))return false}return true};
function oxWay(z,X,Z,dt){if(bigClear(z.x,z.z,X,Z)){z.path=null;return[X,Z]}z.pt=(z.pt||0)-dt;const P=z.path;if(!P||z.pt<0||Math.hypot(P.X-X,P.Z-Z)>5){pBig=true;try{z.path={X,Z,w:findPath(z.x,z.z,X,Z)}}finally{pBig=false}z.pt=1.6}
  const w=z.path.w;while(w.length&&(Math.hypot(w[0][0]-z.x,w[0][1]-z.z)<1.2||w.length>1&&bigClear(z.x,z.z,...w[1])))w.shift();return w[0]||[X,Z]}
// fences, signs and what players have put up do not stop him
function oxSmash(z,v){const s=Math.sin(z.yaw),c=Math.cos(z.yaw),x=z.x+s*.5,y=z.z+c*.5;for(const S of knocksNear(z.x,z.z,2.5))if(!S.down&&S.K.e<=60&&Math.abs(S.y-z.y)<2&&touches(S,x,y,OXR+.15))knockDown([S],z.yaw,v>6?16:9);
  const b=blocking(z,s*1.6,c*1.6)||blocking(z,s*.6,c*.6);if(b&&(z.bhT||0)<g.t){z.bhT=g.t+.4;buildHit(b,v>6?999:70)}}
function oxStep(z,a,v,dt){const ox=z.x,oz=z.z;z.x+=Math.sin(a)*v*dt;z.z+=Math.cos(a)*v*dt;push(z,OXR,z.y);z.y=height(z.x,z.z);const made=((z.x-ox)*Math.sin(a)+(z.z-oz)*Math.cos(a))/dt;z.v=Math.hypot(z.x-ox,z.z-oz)/dt;return made}
function oxGo(z,X,Z,v,dt){const[x,y]=oxWay(z,X,Z,dt),a=Math.atan2(x-z.x,y-z.z),off=Math.abs(wrap(a-z.yaw));z.yaw=turn(z.yaw,a,dt*2.3);const V=v*Math.max(.12,Math.cos(Math.min(1.5,off)));oxSmash(z,V);const made=oxStep(z,z.yaw,V,dt);
  z.stuck=made<V*.3&&off<.6?(z.stuck||0)+dt:0;if(z.stuck>1){z.stuck=0;z.path=null;z.sideT=.9;z.side=Math.random()<.5?1:-1}if(z.sideT>0){z.sideT-=dt;oxStep(z,z.yaw+1.4*z.side,v*.8,dt)}}
// his arms and his weight on whoever else is in the way
function oxOthers(z,x,y,r,d,f){for(const q of zeds.values())if(q!==z&&q.st!==3&&!rides(q)&&Math.hypot(q.x-x,q.z-y)<r&&Math.abs(q.y-z.y)<2){const a=Math.atan2(q.x-z.x,q.z-z.z);hitZed(q.id,d,Math.sin(a)*f,Math.cos(a)*f,'zed',0,9)}}

// ---- what he does (host) ----
function simOx(z,T,dt,pl,up){
  const B=beast;if(!B||B.id!==z.id){zeds.delete(z.id);return}z.oa??={k:'walk',n:1,t:0,done:0};z.kx=z.kz=0;z.v=0;z.st=z.oa.k==='sleep'?0:1;const a=z.oa,t0=a.t;a.t+=dt;z.al=Math.max(0,(z.al||0)-dt);z.poise=Math.max(0,(z.poise||0)-12*dt);z.cd=Math.max(0,(z.cd||0)-dt);z.cdC=Math.max(0,(z.cdC??3)-dt);z.cdR=Math.max(0,(z.cdR??5)-dt);
  if(z.hp<=0&&a.k!=='die'){oxAct(z,'die');return}B.x=z.x;B.z=z.z;B.hp=z.hp;
  const fall=z.hp/B.max<.33?2:z.hp/B.max<.66?1:0,ph=B.ph,done=a.t>=OXD[a.k],at=h=>t0<h&&a.t>=h,inCar=p=>p.car>=0&&cars[p.car]?carNear(cars[p.car],z.x,z.z):p,gap=p=>{const q=inCar(p);return Math.hypot(q.x-z.x,q.z-z.z)},face=(p,k)=>{const q=inCar(p);z.yaw=turn(z.yaw,Math.atan2(q.x-z.x,q.z-z.z),dt*k)};
  let p=up.find(q=>q.id===z.tg)||null,nd=1e9;for(const q of up)nd=Math.min(nd,gap(q));
  if(a.k==='sleep'){if(z.al>0||nd<2.4)oxAct(z,'wake');else if(nightK>.6&&nd>25)oxAct(z,'walk');return}
  // who is there
  if((z.lk=(z.lk||0)-dt)<0){z.lk=.25;let b=null,bs=1e9;for(const q of up){const d=gap(q);if(d>(z.al?75:45)*(q.cr?.6:1)*seenK(q))continue;if(d>4&&Math.cos(Math.atan2(q.x-z.x,q.z-z.z)-z.yaw)<(z.al||z.seenT>g.t-10?-2:.2))continue;
      const dx=q.x-z.x,dy=q.y+1.2-z.y-2.5,dz=q.z-z.z,L=Math.hypot(dx,dy,dz)||1;if(d>3&&ray(z.x,z.y+2.5,z.z,dx/L,dy/L,dz/L,L,false)<L-(q.car>=0?3.2:.3))continue;const s=d-(q.id===z.tg?4:0)-(q.id===z.by&&g.t-z.byT<6?7:0);if(s<bs){bs=s;b=q}}
    z.sees=!!b;if(b){if(!z.met){z.met=1;if(a.k==='walk'&&bs>6){z.tg=b.id;oxAct(z,'roar')}}z.tg=b.id;p=b;z.seenT=g.t;z.al=12;z.lx=b.x;z.lz=b.z}}
  if(p&&z.seenT<g.t-3)p=null;if(Math.hypot(z.x-B.lx,z.z-B.lz)>(isTom(B)?46:170)){p=null;z.homeT=isTom(B)?4:10}if(z.homeT>0){z.homeT-=dt;p=null}
  const q=p&&inCar(p),d=p?gap(p):1e9,high=p&&Math.abs(p.y-z.y)>2.2,down=p&&(p.id===net.id?me.kd:p.kd),sp=(1+ph*.14)*(z.slow>g.t?.6:1);
  // where they are going, so that running straight on is not enough
  if(p){const o=z.tp;if(o&&o.id===p.id&&dt>0){const k=1-Math.exp(-dt*5);o.vx=lerp(o.vx,clamp((p.x-o.x)/dt,-9,9),k);o.vz=lerp(o.vz,clamp((p.z-o.z)/dt,-9,9),k);o.x=p.x;o.z=p.z}else z.tp={id:p.id,x:p.x,z:p.z,vx:0,vz:0}}else z.tp=null;
  const ahead=t=>({x:p.x+z.tp.vx*t,z:p.z+z.tp.vz*t,y:p.y}),to=(o,k)=>{z.yaw=turn(z.yaw,Math.atan2(o.x-z.x,o.z-z.z),dt*k)};
  for(const t of traps.values())if(Math.hypot(t.x-z.x,t.z-z.z)<1.3){z.hp-=60;z.slow=g.t+4;z.poise+=30;z.calm=0;sfx('broke',t.x,z.y+.3,t.z);gone(traps,t.id,true);objT=0;if(z.hp<=0)return oxAct(z,'die')}
  const step=()=>{if(fall>B.ph){B.ph=fall;oxAct(z,'roar');return}oxAct(z,'walk')};
  switch(a.k){
  case'wake':if(done){z.met=1;step()}else if(a.t>1.6&&p)face(p,1.5);return;
  case'roar':if(p)face(p,1.5);if(at(.7)){for(const o of zeds.values())if(o!==z&&o.st===0&&!TYPES[o.t].gun&&Math.hypot(o.x-z.x,o.z-z.z)<75)o.inv={x:z.x+rand(-6,6),z:z.z+rand(-6,6),t:40};if(B.ph)isTom(B)?raid9(B.lx,B.lz,1+B.ph+pl.length,8+pl.length*2,pl,28,46):spawnZeds(1+B.ph+pl.length,26,58,pl)}if(done)step();return;
  case'swipe':if(a.t<.5&&p)face(p,1.5);if(a.t>.42&&a.t<.75)oxStep(z,z.yaw,2.2,dt);if(at(OXHIT.swipe))oxOthers(z,z.x+Math.sin(z.yaw)*1.5,z.z+Math.cos(z.yaw)*1.5,2,140,9);if(done){z.cd=.75-ph*.25;step()}return;
  case'slam':if(a.t<.8&&p)face(p,1.3);if(at(OXHIT.slam)){const x=z.x+Math.sin(z.yaw)*1.7,y=z.z+Math.cos(z.yaw)*1.7;oxOthers(z,x,y,2.6,160,9);noise(x,y,45,'');for(const S of knocksNear(x,y,3))if(!S.down&&S.K.e<=34&&Math.hypot(S.x-x,S.z-y)<3)knockDown([S],Math.atan2(S.x-z.x,S.z-z.z),12)}if(done){z.cd=1-ph*.25;step()}return;
  case'wind':if(a.t<1.05&&p)p.car>=0?face(p,3):to(ahead(Math.min(1.1,d/12)*.75),3.2);if(done){z.run=0;z.runL=Math.min(34,(p?d:12)+11);z.jam=0;oxAct(z,'charge')}return;
  case'charge':{if(p&&z.run<d)face(p,.75);const V=(11.5+ph)*Math.min(1,.45+a.t*1.6);oxSmash(z,V);const made=oxStep(z,z.yaw,V,dt);z.run+=Math.max(0,made)*dt;oxOthers(z,z.x+Math.sin(z.yaw)*.6,z.z+Math.cos(z.yaw)*.6,1.5,200,12);
    if(made<V*.45){if((z.jam+=dt)>.06){z.hp-=B.max*(isTom(B)?.035:.02);oxAct(z,z.hp>0?'daze':'die')}}else z.jam=0;if(z.oa===a&&(z.run>z.runL||done))oxAct(z,'stop');return}
  case'stop':oxStep(z,z.yaw,Math.max(0,7*(1-a.t/.7)),dt);if(done)step();return;
  case'daze':if(a.t<.55)oxStep(z,z.yaw,-5.4*(1-a.t/.55),dt);z.v=0;if(z.pin>0&&a.t>2.5){z.pin-=dt;a.t=2.5}if(done)step();return;       // thrown back from what he ran into
  case'reel':if(done)step();return;
  case'lift':if(p&&a.t<1.1)face(p,2.6);if(at(OXHIT.lift)){const s=Math.sin(z.yaw),c=Math.cos(z.yaw),o=[z.x+s*.7,z.y+3.3,z.z+c*.7],P=p?p.car>=0?q:ahead(clamp(d/19,.45,2)*.8):{x:z.lx,z:z.lz,y:z.y},dx=P.x-o[0],dz=P.z-o[2],dy=(P.y??p?.y??z.y)+1-o[1],tt=clamp(Math.hypot(dx,dz)/19,.45,2),e={k:'oxr',p:o.map(r1),v:[dx/tt,dy/tt+6.5*tt,dz/tt].map(r1)};net.event(e);oxThrow(e)}if(done){z.cdR=(high?2:5.4)-ph*.8;z.cd=.3;step()}return;
  case'die':if(done){z.st=3;z.dt=0;z.dx=Math.sin(z.yaw)*3;z.dz=Math.cos(z.yaw)*3;z.hd=0;B.dead=g.t;oxNext=g.t+rand(5,8)*480;B.hp=0}return}
  // walking: after somebody, to where he last knew them to be, or round his own place
  if(fall>B.ph){B.ph=fall;return oxAct(z,'roar')}
  if(z.lure>0&&!(d<7)){z.lure-=dt;if(z.inv){if(Math.hypot(z.inv.x-z.x,z.inv.z-z.z)>2)oxGo(z,z.inv.x,z.inv.z,4*sp,dt);return}}
  if(p){z.calm=0;const off=Math.abs(wrap(Math.atan2(q.x-z.x,q.z-z.z)-z.yaw));
    if(!high&&d<2.3&&off<.75){if(z.cd<=0&&!down)oxAct(z,Math.random()<.6?'swipe':'slam');else face(p,1.9);return}
    if(z.cd<=0&&!down){if(!high&&d<4.3&&off<.5&&Math.random()<dt*1.6)return oxAct(z,'slam');
      if(z.sees&&!high&&d>7&&d<27&&off<.45&&z.cdC<=0&&Math.abs(p.y-z.y)<1.6&&sight(z.x,z.y+1.5,z.z,q.x,p.y+1.3,q.z)|(p.car>=0&&d>7&&d<27&&off<.45&&z.cdC<=0)){z.cdC=6.8-ph*1.2;return oxAct(z,'wind')}
      if(z.sees&&(high?d<40:d>9&&d<45)&&off<.5&&z.cdR<=0)return oxAct(z,'lift')}
    if(high&&d<6){face(p,2);return}oxGo(z,q.x,q.z,(d>7?5.3:T.v)*sp,dt);return}
  z.calm=(z.calm||0)+dt;if(z.calm>25){z.hp=Math.min(B.max,z.hp+B.max*(isTom(B)?.0006:.004)*dt);z.met=0}
  if(z.al>0&&z.lx!==undefined&&!(z.homeT>0)){if(Math.hypot(z.lx-z.x,z.lz-z.z)>2.5)oxGo(z,z.lx,z.lz,3.4*sp,dt);else z.yaw+=Math.sin(g.t*1.1)*dt*1.1;return}
  const hd=Math.hypot(B.lx-z.x,B.lz-z.z);if(nightK>.5){if(!z.beat||Math.hypot(z.beat[0]-z.x,z.beat[1]-z.z)<2||(z.beatT-=dt)<0){z.beatT=40;for(let i=0;i<12;i++){const w=rand(0,6.28),r=isTom(B)?rand(5,24):rand(8,55),x=B.lx+Math.sin(w)*r,y=B.lz+Math.cos(w)*r;if(inFree(x,y)&&!inPost(x,y,20)&&!deepWater(x,y)){z.beat=[x,y];break}}}if(z.beat)oxGo(z,...z.beat,T.idle,dt)}
  else if(hd>1.5)oxGo(z,B.lx,B.lz,hd>20?3:T.idle,dt);else if(Math.abs(wrap(B.la-z.yaw))>.1)z.yaw=turn(z.yaw,B.la,dt*1.2);else if(z.calm>4)oxAct(z,'sleep')}

// ---- where he lives, and when he comes ----
function oxLair(pl,at){const h=hm.h||{x:0,z:0},P=PLACES.filter(p=>p.r<120&&p.n!=='Trading post'&&p.n!=='Gravel quarry'&&p.n!=='Helicopter crash'&&!CAMPS.some(c=>c.n===p.n)&&Math.hypot(p.x-h.x,p.z-h.z)>230&&Math.hypot(p.x,p.z)>190);
  for(let i=0;i<14;i++){const p=one(P),q=at||openGround(p.x,p.z,p.r+12,p.r+75,5,(x,z)=>!placeAt(x,z,3)&&[0,1,2,3,4,5,6,7,8,9,10,11].every(i=>{const a=x+Math.sin(i*.524)*(i%2?7:5),b=z+Math.cos(i*.524)*(i%2?7:5);return inFree(a,b)&&!onRoad(a,b)})&&nearD(pl,x,z)>170&&Math.hypot(x-BUNK.x,z-BUNK.z)>90&&Math.hypot(x-76,z-207)>90&&!(heliC&&Math.hypot(x-heliC.x,z-heliC.z)<60));if(q)return[r1(q[0]),r1(q[1]),p.n]}return null}
function oxCome(pl,at){const q=oxLair(pl,at);if(!q)return false;const max=oxMax(pl.length);beast={lx:q[0],lz:q[1],la:r1(rand(0,6.28)),n:q[2],x:q[0],z:q[1],max,hp:max,sore:[1,1,1].map(()=>max*OXHOLD),burst:0,ph:0,at:g.t,dead:0,id:0,known:0};const e={k:'oxh',x:q[0],z:q[1],n:q[2]};net.event(e);oxHeard(e);return true}
const oxNear=(pl,r)=>beast&&pl.some(p=>Math.hypot(p.x-beast.x,p.z-beast.z)<r);
function oxLife(dt,pl){
  if((oxT-=dt)>0)return;oxT=.5;const B=beast;
  if(!B){if(!knows('okill'))return;if(dayOf(g.t)>=OXDAY&&!hordeOn.on&&pl.some(p=>!p.safe)){oxNext||=g.t+rand(20,300);if(g.t>oxNext&&!oxCome(pl))oxNext=g.t+20}return}
  if(B.dead){if(g.t>oxNext||g.t-B.dead>900&&!oxNear(pl,160)){beast=null}return}
  const z=zeds.get(B.id);if(z)B.fresh=g.t;
  else if(oxNear(pl,92)){addZed(B.x,B.z,OX);const q=zeds.get(zid-1),n=oxMax(pl.length);if(n>B.max&&B.hp>=B.max){B.max=n;B.hp=n;B.sore=B.sore.map(()=>n*OXHOLD)}q.hp=B.hp;q.yaw=B.la;q.oa={k:nightK>.5||Math.hypot(B.x-B.lx,B.z-B.lz)>3?'walk':'sleep',n:1,t:0,done:0};B.id=q.id}
  else{B.hp=Math.min(B.max,B.hp+B.max*(isTom(B)?.0003:.002));if(Math.hypot(B.x-B.lx,B.z-B.lz)>1){B.x=B.lx;B.z=B.lz}if(g.t-Math.max(B.at,B.fresh||0)>OXSTAY&&!isTom(B)&&!oxNear(pl,200)){beast=null;oxNext=g.t+rand(60,400)}}}
const simJobsX=simJobs;simJobs=function(dt,pl,up){simJobsX(dt,pl,up);oxLife(dt,pl)};
// a roar from far off: you hear which way, and the first time also where
function oxHeard(e){if(mode==='menu')return;const x=clamp(F(e.x),-HALF,HALF),z=clamp(F(e.z),-HALF,HALF),d=Math.hypot(x-me.x,z-me.z)||1,k=Math.min(1,70/d);if(e.n)log('Something huge is roaring, '+wayOf(me,{x,z})+' of here, near '+chatText(String(e.n)).slice(0,40));sfx('oxroar',me.x+(x-me.x)*k,me.y+4,me.z+(z-me.z)*k,{v:.8})}

// ---- the same for everyone: a few numbers go along with every picture of the world ----
function packOx(){const B=beast;if(!B)return 0;const z=zeds.get(B.id),a=z?.oa;return[B.lx,B.lz,B.la,B.dead?1:0,z?B.id:0,a?OXK.indexOf(a.k):0,a?.n|0,r1(a?.t||0),Math.round(B.hp/B.max*1000),B.burst,B.ph]}
function takeOx(o){if(!Array.isArray(o)||o.length<11||!o.every(Number.isFinite)){beast=null;return}
  if(!beast||beast.lx!==o[0]||beast.lz!==o[1])beast={lx:clamp(o[0],-LIM,LIM),lz:clamp(o[1],-LIM,LIM),la:o[2],known:0,max:1000,sore:[],burst:0};const B=beast;B.dead=o[3];B.id=o[4];B.hp=clamp(o[8],0,1000);B.burst=o[9]&7;B.ph=clamp(o[10]|0,0,2);
  const z=zeds.get(B.id);if(!z)return;const k=OXK[o[5]]||'walk';if(!z.oa||z.oa.n!==o[6])z.oa={k,n:o[6],t:o[7],done:o[7]>(OXHIT[k]??.3)+.35?1:0};else if(Math.abs(z.oa.t-o[7])>.25)z.oa.t=o[7]}
{const w0=net.on.world,e0=net.on.event;net.on.world=m=>{w0(m);if(mode==='join'&&m?.g)takeOx(m.ox)};
net.on.event=(from,e)=>{if(e?.k==='oxr'||e?.k==='oxb'||e?.k==='oxh'){if(net.host||mode==='menu')return;if(e.k==='oxr')oxThrow(e);else if(e.k==='oxh')oxHeard(e);else{const z=oxZ();if(z)oxBurst(z,clamp(e.n|0,0,2))}return}e0(from,e)}}
const okOx=o=>{if(!o||![o.lx,o.lz,o.la,o.max,o.hp,o.at].every(Number.isFinite))return null;const max=clamp(o.max,500,20000);return{lx:clamp(o.lx,-LIM,LIM),lz:clamp(o.lz,-LIM,LIM),la:o.la%6.3,n:clean(String(o.n||'')).slice(0,40),max,hp:clamp(o.hp,1,max),sore:[0,1,2].map(i=>clampN(o.sore?.[i],1,max,max*OXHOLD)),burst:(o.burst|0)&7,ph:clamp(o.ph|0,0,2),at:clamp(o.at,0,1e7),known:o.known?1:0}};
const snapshotX=snapshot;snapshot=function(){const o=snapshotX(),B=beast;o.oxn=Math.round(oxNext);if(B&&!B.dead&&net.host)o.ox={lx:B.lx,lz:B.lz,la:B.la,n:B.n,max:B.max,hp:Math.round(B.hp),sore:B.sore.map(Math.round),burst:B.burst,ph:B.ph,at:Math.round(B.at),known:B.known};return o};
const okWorldX=okWorld;okWorld=function(o){const w=okWorldX(o);if(w){w.oxn=clampN(o.oxn,0,1e7,0);const q=okOx(o.ox);if(q)w.ox=q}return w};
const clearHomeX=clearHome;clearHome=function(){clearHomeX();beast=null;oxNext=0;oxT=0;me.kd=0;for(const r of oxRocks)scene.remove(r.m);oxRocks.length=oxWaves.length=0};
const loadWorldX=loadWorld;loadWorld=function(id){loadWorldX(id);const w=worlds().find(w=>w.id===wd.id);if(!w)return;oxNext=w.oxn;if(w.ox)beast={...w.ox,x:w.ox.lx,z:w.ox.lz,dead:0,id:0}};

// ---- what it does to me, and to the cars this PC keeps ----
const oxRocks=[],oxWaves=[];let oxStepN=0,oxHitN=0;
// thrown off my feet: two seconds on the ground, and nobody is hit again before they are up
function knockMe(x,z,v,up=3){if(me.st||me.safe||me.car>=0||me.bed||me.lad||me.kd)return;const l=Math.hypot(x,z)||1,f=Math.sin(me.face)*x+Math.cos(me.face)*z;me.kd=f>0?-2:2;me.vx=x/l*v;me.vz=z/l*v;me.vy=Math.max(me.vy,up);me.y+=.06;me.cr=0;me.re=0;me.reN=0;me.heal=0;me.use=null;me.aim=me.ads=false;me.fill=null;me.cv=null;searching=null;if(ui)closeBag();bagDirty=true}
function kdStep(dt){if(!me.kd)return;if(me.st||me.car>=0||me.bed||me.lad){me.kd=0;return}const s=Math.sign(me.kd),v=Math.abs(me.kd)-dt;me.kd=v>0?s*v:0;me.aim=me.ads=false}
const myGround=()=>me.y<=standAt(me.x,me.z,me.y)+.3,oxOpen=(x,y,z)=>{const dx=me.x-x,dz=me.z-z,d=Math.hypot(dx,dz)||1;return d<1||ray(x,y+1.3,z,dx/d,0,dz/d,d,false)>=d-.4};
function oxCar(z,x,y,r,v){for(const c of cars){if(Math.abs(c.y-z.y)>2||Math.hypot(c.x-x,c.z-y)>c.K.half+r)continue;const q=carNear(c,x,y);if(Math.hypot(q.x-x,q.z-y)>r)continue;const s=Math.sin(c.yaw),k=Math.cos(c.yaw),a=Math.atan2(c.x-z.x,c.z-z.z),dx=Math.sin(a),dz=Math.cos(a),now=performance.now();if(c.oxT>now)continue;c.oxT=now+500;
    sfx('crash',q.x,c.y+.8,q.z,{e:.8});for(let i=0;i<12;i++)bit(q.x,c.y+rand(.5,1.2),q.z,rand(-3,3),rand(1,4),rand(-3,3),rand(.03,.08),.8,cGlass);c.lean+=Math.sign(q.lx||1)*.09;
    if(me.car===c.i){hurt(v*.9);me.jolt=1;camHit(rand(-1,1),.8,rand(-1,1))}
    if(drives(c)||net.host&&(!c.seats[0]||npcD(c))){c.hp=Math.max(0,c.hp-v*1.5);const ax=-(dx*k-dz*s),az=-(dx*s+dz*k);crashDent(c,v,[q.lx,q.lz,ax,az]);if(drives(c)){c.vx+=dx*6;c.vz+=dz*6;c.w+=rand(-1.4,1.4)}else carsT=0}}}
const groundHit=(x,y,z,n,w)=>{for(let i=0;i<n;i++){const a=rand(0,6.28);bit(x+Math.sin(a)*rand(0,w),y+.1,z+Math.cos(a)*rand(0,w),Math.sin(a)*rand(.5,5),rand(1.5,6.5),Math.cos(a)*rand(.5,5),rand(.05,.2),rand(.5,1.1),i%2?cDust:cSoil)}for(let i=0;i<7;i++)smokePuff(v3(x+rand(-w,w),y+.4,z+rand(-w,w)),rand(-1.5,1.5),rand(.3,1),rand(-1.5,1.5),rand(.9,1.7),1.5,.4)};
const cSoil=lin('#4d3d2a');
function oxShake(x,z,k,r=40){const d=Math.hypot(x-me.x,z-me.z);if(d<r){const q=(1-d/r)**2*k;camHit(rand(-.6,.6)*q,-q,rand(-.6,.6)*q)}}
function oxTouch(dt){
  for(let i=oxWaves.length;i--;){const w=oxWaves[i],r0=w.r;w.r+=dt*13;const n=Math.min(16,w.r*5|0);for(let k=0;k<n;k++){const a=rand(0,6.28),x=w.x+Math.sin(a)*w.r,z=w.z+Math.cos(a)*w.r;bit(x,floorAt(x,z,w.y+1)+.05,z,Math.sin(a)*1.5,rand(1.2,3.2)*(1-w.r/9),Math.cos(a)*1.5,rand(.05,.14),.45,k%2?cDust:cSoil)}
    const d=Math.hypot(me.x-w.x,me.z-w.z);if(!w.hit&&d<=w.r&&d>r0-.6&&me.car<0&&!me.st&&Math.abs(me.y-w.y)<2){w.hit=1;if(myGround()&&oxOpen(w.x,w.y,w.z)){hurtBy(24*RULES.hit()*(1-d/10),w,6);me.vx+=(me.x-w.x)/(d||1)*5;me.vz+=(me.z-w.z)/(d||1)*5}}if(w.r>6.2)oxWaves.splice(i,1)}
  oxFly(dt);const z=oxZ();if(!z||!z.oa)return;const a=z.oa;if(!net.host)a.t+=dt;const s=Math.sin(z.yaw),c=Math.cos(z.yaw),dx=me.x-z.x,dz=me.z-z.z,d=Math.hypot(dx,dz)||.1,off=Math.abs(wrap(Math.atan2(dx,dz)-z.yaw)),mine_=!me.st&&!me.safe&&me.car<0&&Math.abs(me.y-z.y)<2.2;
  if(a.n!==z.on){const was=z.ok;z.on=a.n;z.ok=a.k;const v=(n,o)=>sfx(n,z.x,z.y+2.6,z.z,o);if(a.k==='roar'||a.k==='wake')a.snd=0;if(a.k==='swipe'||a.k==='slam'||a.k==='lift')v('oxgrunt');if(a.k==='wind')v('oxgrowl');if(a.k==='reel'||a.k==='daze')v('oxhurt');if(a.k==='die')v('oxdie');
    if(a.k==='daze'&&was==='charge'){const x=z.x+s*1.2,y=z.z+c*1.2;sfx('crash',x,z.y+1.2,y,{e:1});sfx('oxslam',x,z.y,y);oxShake(x,y,1.6);groundHit(x,z.y+.6,y,26,.7);const t=plants.trees.find(t=>Math.hypot(t.x-x,t.z-y)<1.9);if(t)shakeTree(t,z.x,z.z);oxCar(z,x,y,1.3,15)}}
  if((a.k==='roar'&&a.t>.55||a.k==='wake'&&a.t>1.9)&&!a.snd){a.snd=1;sfx('oxroar',z.x,z.y+2.6,z.z);oxShake(z.x,z.z,.9,60)}
  if(a.k==='charge'){if(!a.done&&mine_&&d<1.85&&off<1.25){a.done=1;hurtBy(46,z,9);knockMe(s*.8+dx/d*.6,c*.8+dz/d*.6,9.5,4);sfx('oxblow',me.x,me.y+1,me.z)}if(!a.car&&a.t>.1)oxCar(z,z.x+s*1.1,z.z+c*1.1,.5,16)}
  else if(!a.done&&a.t>=(OXHIT[a.k]??99)){a.done=1;
    if(a.k==='swipe'){const x=z.x+s*1.7,y=z.z+c*1.7;sfx('oxwhoosh',x,z.y+1.5,y);if(mine_&&d<3.35&&off<1.3&&oxOpen(z.x,z.y,z.z)){sfx('oxblow',me.x,me.y+1,me.z);hurtBy(32,z,6,Math.random()<.5?2:0);const w=z.yaw+(a.n%2?1:-1)*.9;me.hp<35&&!me.st?knockMe(Math.sin(w),Math.cos(w),6.5,2.5):(me.vx+=Math.sin(w)*8,me.vz+=Math.cos(w)*8);bitten(TYPES[OX])}oxCar(z,x,y,1.3,11)}
    if(a.k==='slam'){const x=z.x+s*1.75,y=z.z+c*1.75,g0=floorAt(x,y,z.y+.6),D=Math.hypot(me.x-x,me.z-y);sfx('oxslam',x,g0,y);oxShake(x,y,2,45);groundHit(x,g0,y,34,1);const w={x,z:y,y:g0,r:1.5,hit:0};if(mine_&&D<1.9){w.hit=1;hurtBy(52,z,6);knockMe(dx,dz,5,2.5)}oxWaves.push(w);oxCar(z,x,y,1.5,14)}}}
// the rock: everyone flies the same one
function oxThrow(e){if(!Array.isArray(e.p)||!Array.isArray(e.v)||oxRocks.length>6)return;const p=e.p.map(F),v=e.v.map(q=>clamp(F(q),-40,40)),m=oxRock(.8);scene.add(m);m.position.set(...p);sfx('oxwhoosh',...p);oxRocks.push({m,x:p[0],y:p[1],z:p[2],vx:v[0],vy:v[1],vz:v[2],t:0,acc:0})}
function oxFly(dt){for(let i=oxRocks.length;i--;){const o=oxRocks[i];o.t+=dt;o.acc+=dt;let hit=o.t>5;while(o.acc>=1/60&&!hit){o.acc-=1/60;o.vy-=13/60;const L=Math.hypot(o.vx,o.vy,o.vz)/60,k=1/60/L;if(ray(o.x,o.y,o.z,o.vx*k,o.vy*k,o.vz*k,L+.25,false)<L+.25)hit=true;o.x+=o.vx/60;o.y+=o.vy/60;o.z+=o.vz/60;if(o.y<floorAt(o.x,o.z,o.y)+.25)hit=true;if(!me.st&&!me.safe&&me.car<0&&Math.hypot(me.x-o.x,me.z-o.z)<.75&&o.y>me.y-.1&&o.y<me.y+2)hit=true}
    o.m.position.set(o.x,o.y,o.z);o.m.rotation.x+=dt*5;o.m.rotation.z+=dt*3;if(Math.random()<dt*30)bit(o.x,o.y,o.z,rand(-.5,.5),0,rand(-.5,.5),.05,.5,cSoil);if(!hit)continue;
    scene.remove(o.m);oxRocks.splice(i,1);sfx('oxrock',o.x,o.y,o.z);groundHit(o.x,o.y-.2,o.z,24,.4);oxShake(o.x,o.z,1,25);breakAlong(v3(o.x-o.vx*.08,o.y-o.vy*.08,o.z-o.vz*.08),v3(o.vx,o.vy,o.vz).normalize(),4);
    const d=Math.hypot(me.x-o.x,me.z-o.z);if(!me.st&&!me.safe&&me.car<0&&d<2.6&&Math.abs(me.y+.9-o.y)<2){const q=d<1.1?38:20*(1-d/3);hurtBy(q*RULES.hit(),{x:o.x-o.vx*.05,z:o.z-o.vz*.05},8);if(d<1.1)knockMe(o.vx,o.vz,5,2.2)}oxCar({x:o.x-o.vx*.1,y:o.y-1,z:o.z-o.vz*.1},o.x,o.z,.8,9);if(net.host)for(const q of zeds.values())if(!TYPES[q.t].boss&&q.st!==3&&Math.hypot(q.x-o.x,q.z-o.z)<1.8&&Math.abs(q.y-o.y)<2.2)hitZed(q.id,120,o.vx*.3,o.vz*.3,'zed',0,8)}}
// on the ground after a blow, and up again: the same fall the dead and the bandits have
function kdPose(m,s,a,dt){if(!s.kd){a.kt=0;return false}if(!a.kt)a.kn=(a.kn||5000)+1;a.kt=(a.kt||0)+dt;hideArms(m);const q=a.kz??={t:0,wd:0,rk:9,rp:0};Object.assign(q,{t:0,rn:a.kn,rd:s.kd>0?1:2,r0:performance.now()-Math.min(2.58,a.kt*1.29)*1000,yaw:s.face,x:s.x,y:s.y,z:s.z});hitPose(m,q);return true}

// ---- how he moves ----
const oxV=(m,n,x,y,z)=>m[n].rotation.set(x,y,z),oxMix=(m,n,k,x,y,z)=>{const r=m[n].rotation;r.set(lerp(r.x,x,k),lerp(r.y,y,k),lerp(r.z,z,k))};
// hips to a height, with both feet where they stand (or where F says)
function oxSquat(m,y,z,k,F){const h=m.hips.position;h.y=lerp(h.y,y,k);h.z=lerp(h.z,z,k);for(let i=0;i<2;i++){const f=m.ft[i],o=F?.[i];if(o){f.x=lerp(f.x,o[0],k);f.y=lerp(f.y,o[1],k);f.z=lerp(f.z,o[2],k);f.f=lerp(f.f,o[3]||0,k)}legTo(m,i?'L':'R',f.x,f.y,f.z)}}
const OXSIT=[[-.24,.07,.62,-.1],[.27,.07,.56,-.1]],OXDIG=[[-.24,.062,.02],[.26,.062,-.16]];
function oxPose(m,z,dt,now){
  const a=z.oa||{k:'walk',t:0,n:0},t=a.t,B=beast,T=now/1000;walk(m,z.v/OXS,dt);turnStep(m,z.yaw,z.v,dt);z.hit=Math.max(0,(z.hit||0)-dt*3);
  const ph=m.ph,mv=Math.min(1,z.v/1.6),run=ease(6,10,z.v),br=Math.sin(T*(1.3+(B?.ph||0)*.5)),sw=Math.sin(ph);
  for(let i=0;i<2;i++){m.ft[i].x+=(i?1:-1)*.07;m.ft[i].a+=(i?1:-1)*.12}oxSquat(m,m.hips.position.y-.05-run*.05,m.hips.position.z,1);
  // he carries the club low, and it pulls that shoulder down; the whole body rolls over each step
  m.hips.rotation.z+=Math.cos(ph)*.07*mv;m.up.rotation.x+=.4+br*.025+run*.3;m.up.rotation.z+=-Math.cos(ph)*.1*mv-.07;m.up.rotation.y-=.08;m.head.rotation.x-=.3+run*.3;m.head.rotation.z+=.05+br*.02;
  oxV(m,'R',-.5+sw*.28*mv,0,-.24-br*.015);oxV(m,'Re',-.22-sw*.1*mv,0,0);oxV(m,'L',-.55-sw*.42*mv,0,.34+br*.015);oxV(m,'Le',-.62+sw*.2*mv,0,0);let low=false;
  if(a.k==='sleep'||a.k==='wake'){const k=a.k==='sleep'?1:1-ease(.35,1.7,t),b2=Math.sin(T*.9);low=k>.02;m.hips.rotation.z*=1-k;
    if(k>0){oxSquat(m,.24,-.06,k,OXSIT);m.hips.rotation.x=lerp(m.hips.rotation.x,-.12,k);oxMix(m,'up',k,.62+b2*.045,.08,-.1);oxMix(m,'head',k,.5+b2*.05,.12,.22);oxMix(m,'R',k,-.62,0,-.3);oxMix(m,'Re',k,-.12,0,0);oxMix(m,'L',k,-.85,0,.12);oxMix(m,'Le',k,-.5,0,0)}
    if(a.k==='wake'){const q=pulse(.05,.3,.5,.9,t);m.head.rotation.x-=q*.7;const r=pulse(1.75,2.1,2.8,3.2,t);oxRoar(m,r,T)}}
  else if(a.k==='roar'){const c=pulse(0,.35,.45,.65,t);m.up.rotation.x+=c*.35;oxSquat(m,m.hips.position.y-c*.1,m.hips.position.z,1);oxRoar(m,pulse(.4,.7,2,2.6,t),T)}
  else if(a.k==='swipe'){const u=ease(0,.42,t)*(1-ease(.48,.64,t)),d=ease(.48,.68,t)*(1-ease(.95,1.45,t)),g=a.n%2?1:-1;      // the club comes round from his right, and every other time back from the left
    const w=g>0?u:0;m.up.rotation.y+=g*(-u*.75+d*.95);m.up.rotation.x+=-u*.12+d*.22;m.head.rotation.y-=g*(-u*.55+d*.6);const k=Math.max(u,d);
    oxMix(m,'R',k,-1.28,0,g>0?lerp(-1.25,.6,d/(u+d||1)):lerp(.7,-1.15,d/(u+d||1)));oxMix(m,'Re',k,-.35-u*.35,0,0);oxMix(m,'L',k,-.5+d*.7,0,.5);oxMix(m,'Le',k,-.8,0,0);
    oxSquat(m,m.hips.position.y-d*.12-u*.05,m.hips.position.z-u*.08+d*.16,1,d>u?[[-.2,.062,-.16+g*.1],[.24,.062,.2-g*.1]].map(f=>[f[0],lerp(.062,f[1],d),f[2]]):null)}
  else if(a.k==='slam'){const u=ease(0,.7,t)*(1-ease(.9,1.05,t)),d=ease(.9,1.06,t)*(1-ease(1.5,2.15,t)),k=Math.max(u,d),q=d/(u+d||1);
    m.up.rotation.x+=-u*.62+d*.62;m.head.rotation.x+=u*.1-d*.35;oxMix(m,'R',k,lerp(-2.75,-1.5,q),0,lerp(-.12,.16,q));oxMix(m,'L',k,lerp(-2.75,-1.5,q),0,lerp(.12,-.16,q));oxMix(m,'Re',k,lerp(-.75,-.05,q),0,0);oxMix(m,'Le',k,lerp(-.9,-.1,q),0,0);
    m.hips.rotation.x+=d*.28;oxSquat(m,m.hips.position.y+u*.02-d*.3,m.hips.position.z-d*.02,1,d>.02?[[-.25,.062,lerp(m.ft[0].z,.12,d)],[.27,.062,lerp(m.ft[1].z,-.1,d)]]:null)}
  else if(a.k==='wind'){const k=ease(0,.3,t),s=Math.sin(t*13),p=Math.max(0,s);m.up.rotation.x+=k*.38;m.head.rotation.x-=k*.42;m.head.rotation.z+=Math.sin(T*30)*.02;oxMix(m,'R',k,.35,0,-.5);oxMix(m,'Re',k,-.3,0,0);oxMix(m,'L',k,-1,0,.5);oxMix(m,'Le',k,-1.1,0,0);
    oxSquat(m,m.hips.position.y-k*.14,m.hips.position.z-k*.06,1,[[-.22,.062+p*.14*k,lerp(m.ft[0].z,-.12-s*.16,k),.2*p],[.24,.062,lerp(m.ft[1].z,.16,k)]])
    if(t>.2&&t<1&&Math.cos(t*13)>.6&&Math.random()<dt*40){const x=z.x-Math.cos(z.yaw)*.4,y=z.z+Math.sin(z.yaw)*.4;bit(x,z.y+.1,y,-Math.sin(z.yaw)*rand(1,4),rand(1,2.5),-Math.cos(z.yaw)*rand(1,4),rand(.04,.1),.6,cSoil)}}
  else if(a.k==='charge'){const k=ease(0,.2,t);m.up.rotation.x+=k*.12;m.up.rotation.y+=k*.42;m.head.rotation.y-=k*.35;m.head.rotation.x-=k*.1;oxMix(m,'R',k,.55+sw*.2,0,-.45);oxMix(m,'Re',k,-.35,0,0);oxMix(m,'L',k,-1.05,0,-.1);oxMix(m,'Le',k,-1.55,0,0)}
  else if(a.k==='stop'){const k=pulse(0,.15,.55,1.05,t);m.up.rotation.x-=k*.65;oxMix(m,'R',k,-.9,0,-.9);oxMix(m,'L',k,-.9,0,.9);oxSquat(m,m.hips.position.y-k*.16,m.hips.position.z-k*.14,1,k>.02?[[-.24,.062,lerp(m.ft[0].z,.3,k)],[.25,.062,lerp(m.ft[1].z,.05,k)]]:null);if(t<.5&&Math.random()<dt*60)bit(z.x+rand(-.4,.4),z.y+.1,z.z+rand(-.4,.4),Math.sin(z.yaw)*3,rand(1,3),Math.cos(z.yaw)*3,rand(.05,.12),.6,cSoil)}
  else if(a.k==='lift'){const dig=ease(0,.38,t)*(1-ease(.5,.85,t)),up=ease(.5,.95,t)*(1-ease(1.1,1.26,t)),th=ease(1.1,1.28,t)*(1-ease(1.5,2.05,t)),hold=ease(0,.35,t)*(1-ease(1.5,2.05,t)),n=dig+up+th||1,X=(dig*-1.05+up*-2.72+th*-1.35)/n,E=(dig*-.1+up*-.55+th*-.15)/n;
    m.up.rotation.x+=dig*.62-up*.62+th*.5;m.head.rotation.x-=dig*.1+th*.3;oxMix(m,'R',hold,X,0,(dig*.12+up*.02+th*.1)/n);oxMix(m,'L',hold,X,0,(dig*-.3+up*-.22+th*-.1)/n);oxMix(m,'Re',hold,E,0,0);oxMix(m,'Le',hold,E-.25,0,0);m.hips.rotation.x+=dig*.35;oxSquat(m,m.hips.position.y-dig*.36-th*.1,m.hips.position.z-dig*.1+th*.08,1,dig>.02?OXDIG.map((f,i)=>[lerp(m.ft[i].x,f[0],dig),.062,lerp(m.ft[i].z,f[2],dig)]):null)}
  else if(a.k==='daze'){const k=ease(0,.35,t)*(1-ease(3.7,4.5,t)),w=Math.sin(T*2.3);low=k>.02;oxMix(m,'up',k,.78+w*.05,w*.06,w*.07);oxMix(m,'head',k,.35+Math.sin(T*1.9)*.16,Math.sin(T*1.5)*.3,w*.22);m.hips.rotation.x=lerp(m.hips.rotation.x,.28,k);m.hips.rotation.z*=1-k;
    oxMix(m,'R',k,-1.12,0,-.3);oxMix(m,'Re',k,-.08,0,0);oxMix(m,'L',k,-1.15,0,.32);oxMix(m,'Le',k,-.35,0,0);oxSquat(m,.53,-.02,k,[[-.2,.1,-.5,1],[.26,.07,.3,0]])}
  else if(a.k==='reel'){const k=pulse(0,.12,.5,1.2,t);m.up.rotation.x-=k*.75;m.up.rotation.y+=k*.35;m.head.rotation.x-=k*.35;m.head.rotation.z+=Math.sin(T*24)*.07*k;oxMix(m,'R',k,-.2,0,-.95);oxMix(m,'L',k,-2.3,0,.4);oxMix(m,'Le',k,-1.9,0,0);oxSquat(m,m.hips.position.y-k*.12,m.hips.position.z-k*.1,1,k>.02?[[-.26,.062,lerp(m.ft[0].z,-.28,k)],[.24,.062,lerp(m.ft[1].z,.14,k)]]:null)}
  else if(a.k==='die'){const s=pulse(0,.2,.7,1.2,t),k=ease(.8,1.5,t);low=k>.02;m.up.rotation.x-=s*.6;m.up.rotation.z+=Math.sin(t*7)*.16*(1-k);oxMix(m,'up',k,-.12+ease(2,2.7,t)*.5,.1,.06);oxMix(m,'head',k,-.75+ease(1.9,2.6,t)*1.2,0,.1);m.hips.rotation.x=lerp(m.hips.rotation.x,.04,k);oxMix(m,'R',k,.05,0,-.22);oxMix(m,'Re',k,-.1,0,0);oxMix(m,'L',k,.02,0,.25);oxMix(m,'Le',k,-.15,0,0);oxSquat(m,.53,.02,k,[[-.21,.1,-.5,1],[.22,.1,-.48,1]])}
  // the rock between his hands
  const held=a.k==='lift'&&t>.36&&t<1.22;if(held!==m.rock.visible){m.rock.visible=held;if(held){const x=z.x+Math.sin(z.yaw)*1.5,y=z.z+Math.cos(z.yaw)*1.5;groundHit(x,z.y,y,18,.4);sfx('oxrip',x,z.y+.3,y)}}
  footing(m);const A=m.a??={},fresh=A.n!==undefined&&A.n!==a.n;smoothPose(m,A,fresh,dt,t>.02&&(a.k==='swipe'||a.k==='slam'||a.k==='lift'),0,!low);A.n=a.n;if(low)liftOut(m);copyPose(A.last,m);punchSeen(m,z,.3);punchPose(m,dt,false,false);
  if(held){m.g.updateMatrixWorld(true);_oa.set(0,-.36,.16);m.Re.localToWorld(_oa);_ob.set(0,-.14,.06);m.Lh.localToWorld(_ob);m.g.worldToLocal(_oa.lerp(_ob,.55));m.rock.position.copy(_oa);m.rock.rotation.set(t*.4,.4,0)}
  oxBell(m,z,dt);m.sores.forEach((s,i)=>{const on=!(B?.burst>>i&1);s.full.visible=on;s.burst.visible=!on;if(on)s.full.scale.setScalar(1+.05*Math.sin(T*2.4+i*2)+(z.hit>.5?.06:0))});oxSoreM.emissiveIntensity=.55+.3*Math.sin(T*2.4);
  // steps
  const n=Math.floor(ph/Math.PI+.02);if(z.os!==undefined&&n!==z.os&&z.v>.5){const big=z.v>6;sfx('oxstep',z.x,z.y,z.z,{e:big?1.3:.8});oxShake(z.x,z.z,big?.8:.42,big?30:22);for(let i=0;i<(big?7:3);i++)bit(z.x+rand(-.4,.4),z.y+.05,z.z+rand(-.4,.4),rand(-1,1),rand(.6,1.8),rand(-1,1),rand(.03,.09),.5,cDust);m.bv=(m.bv||0)+(n%2?1:-1)*(big?5:2.4);sfx('oxbell',z.x,z.y+2,z.z,{e:big?1:.55})}z.os=n}
function oxRoar(m,r,T){const j=Math.sin(T*47)*.03*r;m.up.rotation.x-=r*.85;m.head.rotation.x-=r*.35-j;m.head.rotation.z+=j;oxMix(m,'R',r,.1+j,0,-1.05);oxMix(m,'L',r,.1-j,0,1.05);oxMix(m,'Re',r,-.6,0,0);oxMix(m,'Le',r,-.95,0,0);oxSquat(m,m.hips.position.y-r*.07,m.hips.position.z+r*.03,1)}
// it hangs straight down whatever his chest does, and never goes into it
function oxBell(m,z,dt){const lean=m.up.rotation.x+m.hips.rotation.x;m.ba=m.ba||0;m.bv=(m.bv||0)+(-(m.ba)*42-(m.bv||0)*2.2+((m.bl??lean)-lean)*60)*Math.min(dt,.05);m.ba=clamp(m.ba+m.bv*Math.min(dt,.05),-.7,.7);m.bl=lean;m.bell.rotation.set(Math.min(.04,-lean*.92+m.ba*.35),0,m.ba*.6-m.up.rotation.z);m.clap.rotation.z=-m.ba*.5;m.clap.rotation.x=clamp(m.ba*.4,-.3,.3)}

// a car stops against him
function oxBlocks(c){const z=oxZ();if(!z||z.st===3||Math.abs(z.y-c.y)>2||Math.hypot(z.x-c.x,z.z-c.z)>c.K.half+2)return;const q=carNear(c,z.x,z.z);let dx=q.x-z.x,dz=q.z-z.z,d=Math.hypot(dx,dz);if(d>=OXR)return;if(d<.05){dx=c.x-z.x;dz=c.z-z.z;d=Math.hypot(dx,dz)||1;dx/=d;dz/=d;d=0}else{dx/=d;dz/=d}
  c.x+=dx*(OXR-d);c.z+=dz*(OXR-d);const v=c.vx*dx+c.vz*dz;if(v<0&&(z.rt||0)>performance.now()){c.vx-=dx*v*1.25;c.vz-=dz*v*1.25}}

// ---- where he lives: what is left of those who came too close, and prints as long as an arm ----
let lairM=null,lairOf='',oxPrint=0;
function lairModel(B){const b=new Build(),bo='#c9c0a2',R=rng(Math.round(B.lx*7+B.lz)),at=(a,d,w=0)=>{const x=B.lx+Math.sin(a)*d,z=B.lz+Math.cos(a)*d;b.M=mat4(x-B.lx,height(x,z)-height(B.lx,B.lz),z-B.lz,1,1,1,w);return b};
  const ribs=(a,d,k,col=bo)=>{at(a,d,R()*6);b.cyl(0,.09*k,0,.035*k,.035*k,1.1*k,col,6,1,Math.PI/2);for(let i=0;i<6;i++)for(const s of[-1,1]){const z=(-.35+i*.13)*k,r=(.3-Math.abs(i-2.5)*.03)*k;for(let j=0;j<5;j++){const q=s*(.3+j*.5);b.box(Math.sin(q)*r,.1*k+r-Math.cos(q)*r,z+j*j*.008*k,r*.54,.026*k,.03*k,col,0,0,q)}}b.ball(0,.13*k,.72*k,.12*k,col,.85,1.4);b.box(0,.06*k,.9*k,.11*k,.06*k,.16*k,col)};
  ribs(1.9,4.3,1.25);ribs(3.9,5.2,1);ribs(5.3,4.6,.85,'#b5ab8c');
  for(let i=0;i<26;i++){at(R()*6.28,1.8+R()*5.4,R()*6);const l=.2+R()*.34;b.cyl(0,.035,0,.018,.018,l,bo,5,1,Math.PI/2);for(const s of[-1,1])b.ball(0,.038,s*l/2,.032,bo)}
  for(let i=0;i<5;i++){at(R()*6.28,2.4+R()*4,R()*6);b.ball(0,.1,0,.1,'#cfc6a8',1,1.15);b.box(0,.05,.09,.1,.06,.06,'#bdb394');for(const s of[-1,1])b.box(s*.038,.11,.095,.035,.035,.03,'#1d1a15')}
  // somebody's tent, flat, and what they carried
  at(.6,6.1,.9);b.bev(0,.05,0,2.3,.1,1.6,'#566243',0,.02);b.bev(.35,.14,-.1,1.2,.13,.9,'#4b573a',.5,.07,.05);b.cyl(-.5,.17,.2,.014,.014,1.9,'#8d9490',5,1,Math.PI/2-.1,0,.8);at(.95,4.5,2);b.bev(0,.14,0,.34,.26,.44,'#6a4a33',0,1.3);b.box(.05,.18,.1,.05,.02,.4,'#3b2c20');
  for(const[a,d,w]of[[2.6,5.6,.5],[2.75,6.3,1.1],[4.7,6,.2]]){at(a,d,w);b.cyl(0,.12,0,.11,.15,1.7,'#5b4630',8,1,Math.PI/2);b.cyl(0,.12,.86,.1,.1,.02,'#b08d5c',8,1,Math.PI/2);for(let i=0;i<5;i++)b.box((i-2)*.05,.13+i%2*.05,-.95,.03,.03,.28,'#a57b4c',i*.2,.1)}
  const g=new THREE.Group();g.add(mesh(b));const s=new Build(),f=new Build();
  // blood under it all, and his own tracks going out and back
  const flat=(B2,x,z,w,l,r,col,n=9)=>{const v=[],P=i=>{const q=i/n*6.283,k=.8+hash(i,w*9)*.35,u=Math.sin(q)*w*k,t=Math.cos(q)*l*k,X=x+u*Math.cos(r)+t*Math.sin(r),Z=z-u*Math.sin(r)+t*Math.cos(r);return[X-B.lx,height(X,Z)-height(B.lx,B.lz)+.035,Z-B.lz]},c=[x-B.lx,height(x,z)-height(B.lx,B.lz)+.035,z-B.lz];for(let i=0;i<n;i++)v.push(...c,...P(i),...P((i+1)%n));B2.add(tri(v),ID,col)};
  for(const[a,d,w]of[[0,.3,1],[.9,1.3,.55],[3.6,1.5,.45],[1.9,4.2,.8],[3.9,5,.7],[.7,4.9,.6],[5.3,4.5,.6]])flat(s,B.lx+Math.sin(a)*d,B.lz+Math.cos(a)*d,w,w*1.25,a+d,'#2a100c',15);
  for(const A of[B.la,B.la+2.1,B.la+4.3])for(let i=0;i<22;i++){const d=3+i*1.55,w=A+Math.sin(i*.22)*.28,o=i%2?.36:-.36,x=B.lx+Math.sin(w)*d+Math.cos(w)*o,z=B.lz+Math.cos(w)*d-Math.sin(w)*o;if(!inFree(x,z)||onRoad(x,z))continue;flat(f,x,z,.15,.3,w,'#2c2318');flat(f,x+Math.sin(w)*.27,z+Math.cos(w)*.27,.17,.12,w,'#2c2318',7)}
  const M=new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.72,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,side:THREE.DoubleSide});for(const q of[s,f]){const k=new THREE.Mesh(q.geo(),M);k.receiveShadow=true;g.add(k)}g.position.set(B.lx,height(B.lx,B.lz),B.lz);return g}
function lairLook(){const B=beast,k=B?B.lx+','+B.lz:'';if(k!==lairOf){const near=B&&Math.hypot(B.lx-me.x,B.lz-me.z)<170;if(B&&!near)return lairOff();lairOff();lairOf=k;if(near){lairM=lairModel(B);scene.add(lairM)}}if(lairM){const d=Math.hypot(lairM.position.x-cam.position.x,lairM.position.z-cam.position.z);lairM.visible=d<Math.min(150,scene.fog.far);if(d>230)lairOff()}}
function lairOff(){if(lairM){scene.remove(lairM);lairM.traverse(o=>o.geometry?.dispose());lairM=null}lairOf=''}

// ---- on the screen: his strength while he is after us, and where he lives once I have seen him ----
const oxE=el('div');oxE.id='oxbar';oxE.hidden=true;oxE.innerHTML='<b>The Ox</b><u><i></i></u><span><em></em><em></em><em></em></span>';$('hud').append(oxE);
document.head.append(el('style','','#oxbar{position:absolute;left:50%;top:104px;transform:translateX(-50%);width:min(300px,34vw);text-align:center;text-shadow:0 1px 3px #000;pointer-events:none}#oxbar b{display:block;font-size:17px;letter-spacing:.06em;margin-bottom:3px}#oxbar u{display:block;height:9px;background:#14100ecc;border:1px solid #0008;border-radius:2px;overflow:hidden}#oxbar i{display:block;height:100%;background:#b23a24;transition:width .25s}#oxbar span{display:flex;gap:6px;justify-content:center;margin-top:5px}#oxbar em{width:11px;height:11px;border-radius:50%;background:#d98432;box-shadow:0 0 0 1px #0009}#oxbar em.x{background:#2b1512}#oxbar[hidden]{display:none}'));
function oxHud(){const B=beast,z=oxZ(),a=z?.oa,d=z?Math.hypot(z.x-me.x,z.z-me.z):1e9,on=!!z&&a&&a.k!=='sleep'&&z.st!==3&&d<65&&(B.hp<B.max||d<45);if(oxE.hidden===on)oxE.hidden=!on;if(on){txt(oxE.firstChild,isTom(B)&&(knows('dsig')||knows('tape3'))?'Tom Hask':'The Ox');oxE.querySelector('i').style.width=B.hp/B.max*100+'%';oxE.querySelectorAll('em').forEach((e,i)=>{e.className=B.burst>>i&1?'x':''})}
  if(z&&!B.known&&d<60&&models.get(z.id)?.g.visible&&inView(me,z.x,z.z)){B.known=1;log(a?.k==='sleep'?'Something huge is asleep here. Do not wake it unprepared':'That is the Ox. Get some distance')}
  if(B?.known&&!B.dead)marks.set('ox',{x:B.lx,z:B.lz,n:isTom(B)&&knows('dsig')?'Tom Hask':'The Ox',c:'#e2603c'});else marks.delete('ox')
  if(z&&B.hp<B.max*.93&&!B.burst&&!oxSaid&&a?.k!=='die'){oxSaid=1;log('Bullets hardly get through its hide. The sores on its back look softer')}if(!B)oxSaid=0}
// his body stays for a long time, and the bell on it only until somebody takes it
function oxBody(){for(const c of corpses.values())if(c.m.sores){if(c.t<2)c.ox0??=g.t;if(c.t>100&&g.t-(c.ox0??0)<1200)c.t=100;const L=bodyL.get(c.id);c.m.bell.visible=!L||L.some(i=>i.k==='oxbell');c.m.rock.visible=false}}
const weatherLookX=weatherLook;weatherLook=function(dt,now){weatherLookX(dt,now);if(mode==='menu'){lairOff();oxE.hidden=true;return}lairLook();oxHud();oxBody();const h=hourOf(g.t)|0;if(h!==oxDusk){if(h===20&&oxDusk===19&&beast&&!beast.dead)oxHeard({x:beast.lx,z:beast.lz});oxDusk=h}
  const z=oxZ();if(z?.oa?.k==='sleep'&&(z.snT=(z.snT||0)-dt)<0){z.snT=7;sfx('oxsnore',z.x,z.y+1,z.z)}else if(z?.oa?.k==='walk'&&(z.grT=(z.grT??3)-dt)<0){z.grT=rand(4,9);sfx('oxgrowl',z.x,z.y+2.5,z.z)}};

// ---- what he carries ----
ITEMS.oxbell={n:'the Ox\'s bell',p:'the Ox\'s bells',max:1,val:500,gem:1,t:'Somebody hung it on him so that they would hear him coming. The trader pays 200 coins for it.'};
MORE_MODELS.oxbell=b=>{b.loft([[-.1,.088,.066,0],[-.085,.083,.06,0],[.05,.062,.045,0],[.095,.045,.03,0],[.105,.01,.01,0]],(r,i)=>shade('#8d6c34',.87+hash(r*7+i,31)*.26),12,ID,.72);for(let i=0;i<5;i++)b.box((i-2)*.022,.115+(i%2?.006:0)+(i===2?.012:0),0,.03,.014,.02,i%2?'#4a4d4c':'#35393a',0,0,(i-2)*.3);b.ball(0,-.1,0,.022,'#35393a');return b};
const bodyLootX=bodyLoot;bodyLoot=function(z){if(z.t!==OX)return bodyLootX(z);const n=everyone().length,L=[{k:'oxbell',n:1}],gun=one(['lrr','hunt','rifle']),big={lrr:[{k:'am7',n:21}],hunt:[{k:'am7',n:25}],rifle:[{k:'am5',n:90}]}[gun];L.push(foundGun(gun),...big,{k:one(['vest','helmet']),n:1},{k:'goldbar',n:1},{k:'coin',n:60+20*n},{k:'medkit',n:1},{k:'grenade',n:Math.min(3,1+n)},{k:'silencer',n:1},{k:'scope',n:1},{k:'am9',n:24},{k:'shell',n:12});return L.filter(i=>i.k&&ITEMS[i.k])};

// ---- survivors have heard of him ----
TOPIC.ox={say:'Have you seen anything big out here?',ok:c=>!!beast&&!beast.dead,re:/\b(the ox|big one|anything big|huge|monster|giant|boss|stor zombie)\b/i,a:c=>{const B=beast;if(!B||B.dead)return'Not any more. Somebody put him down. Respect';const L=Math.hypot(B.lx-c.z.x,B.lz-c.z.z);c.then(()=>markFor(c.id,B.lx,B.lz,'The Ox'));
  return'The Ox. Sleeps '+wayOf(c.z,{x:B.lx,z:B.lz})+' of here, '+(L<300?'not far at all':'a long walk')+'. '+one(['If you hear a bell, run','Shoot the sores on his back. The rest of him doesn\'t care','Get him to run into a tree. Then he can\'t see straight for a bit','Don\'t go alone. Or bring fire','He sleeps by day. Walk softly'])}};
MENU.splice(Math.min(4,MENU.length),0,'ox');

// ---- sounds: made here, with recordings on top where there are any ----
Object.assign(SFX,{
  oxroar:[{ref:26,max:330,echo:1,len:3.2,slow:1,air:.01},(q,t)=>{throat(q,t,1.1,2.3,62,{F1:380,F2:760,F3:1700,rough:.5,rate:19,bend:1.35,to:38,a:.25,breath:.9});os(q,t,.7,2,44,{to:27,type:'sawtooth',lp:180,a:.3})}],
  oxgrunt:[{ref:9,max:90,len:.8,echo:.3},(q,t)=>throat(q,t,.8,.6,78,{F1:420,F2:800,F3:1500,rough:.4,rate:24,to:50,a:.05})],
  oxgrowl:[{ref:9,max:80,len:1.6,echo:.2},(q,t)=>throat(q,t,.6,1.3,50,{F1:300,F2:620,F3:1200,rough:.6,rate:16,bend:1.1,to:42})],
  oxhurt:[{ref:12,max:140,len:1.1,echo:.4},(q,t)=>throat(q,t,.9,.9,105,{F1:560,F2:980,F3:1900,rough:.45,rate:27,bend:1.3,to:55,a:.04})],
  oxdie:[{ref:18,max:220,len:2.8,echo:.7},(q,t)=>{throat(q,t,1,2.3,95,{F1:480,F2:820,F3:1600,rough:.5,rate:15,bend:1.1,to:28,a:.1});os(q,t+.3,.5,1.9,50,{to:22,type:'sawtooth',lp:160,a:.3})}],
  oxsnore:[{ref:6,max:55,len:4},(q,t)=>{throat(q,t,.5,2,38,{F1:260,F2:520,F3:900,rough:.8,rate:13,bend:1.1,breath:1.1});nz(q,t+2.5,.16,1.5,420,{type:'lowpass',to:160,a:.4})}],
  oxstep:[{ref:9,max:95,len:.5},(q,t,e=1)=>{os(q,t,.8*e,.22,70,{to:26});nz(q,t,.5*e,.16,260,{type:'lowpass',to:70})}],
  oxbell:[{ref:7,max:110,len:1,echo:.25,air:.012},(q,t,e=1)=>{const k=rand(.98,1.02);for(const[f,v,d]of[[562,.16,.5],[845,.13,.34],[1310,.05,.2]])os(q,t,v*e,d,f*k,{type:'square',lp:2600,a:.001});nz(q,t,.08*e,.02,2600)}],
  oxwhoosh:[{ref:5,max:50,len:.5},(q,t)=>nz(q,t,.5,.4,240,{to:900,q:1.2,a:.14})],
  oxblow:[{ref:5,max:60,len:.4},(q,t)=>{os(q,t,.9,.2,110,{to:38});nz(q,t,.7,.14,500,{type:'lowpass',to:120});crackle(q,t,.35,4,1500,.05)}],
  oxslam:[{ref:18,max:220,echo:.7,len:1.3,slow:1},(q,t)=>{os(q,t,1.2,.5,75,{to:20});nz(q,t,.9,.5,340,{type:'lowpass',to:60});crackle(q,t+.05,.4,12,900,.5)}],
  oxrip:[{ref:6,max:60,len:.7},(q,t)=>{nz(q,t,.5,.5,300,{type:'lowpass',to:900,a:.1});crackle(q,t,.35,10,1200,.5)}],
  oxrock:[{ref:12,max:140,echo:.4,len:.9},(q,t)=>{os(q,t,.9,.25,95,{to:30});nz(q,t,.7,.25,700,{type:'lowpass',to:120});crackle(q,t+.03,.5,14,1600,.45)}],
  oxburst:[{ref:8,max:80,echo:.2,len:.7},(q,t)=>{nz(q,t,.9,.22,900,{type:'lowpass',to:150});os(q,t,.5,.16,160,{to:45});crackle(q,t+.03,.4,12,800,.4)}]});
useRec('oxroar','roar',1.1,{rate:.46,tune:.04,flat:1,mix:.55});useRec('oxgrunt','roar',.6,{rate:.68,flat:1,mix:.5});useRec('oxgrowl','moan',.6,{rate:.5,flat:1,mix:.6});useRec('oxhurt','roar',.8,{rate:.75,flat:1,mix:.5});useRec('oxdie','roar',1,{rate:.4,flat:1,mix:.6});
addRec('oxstep','soft',.5,{rate:.55});addRec('oxblow','punch',.6,{rate:.7});addRec('oxslam','soft',.8,{rate:.45});addRec('oxrock','slam',.25,{rate:.5});addRec('oxburst','squish',.9,{rate:.7});
// for the tests: a picture of something in the world from a given side
function oxShot(x,y,z,a,d,w,h,up=.5){const c=new THREE.PerspectiveCamera(40,w/h,.1,400);c.position.set(x+Math.sin(a)*d,y+up,z+Math.cos(a)*d);c.lookAt(x,y,z);const o=ren.getSize(new THREE.Vector2());ren.setPixelRatio(1);ren.setSize(w,h,false);ren.render(scene,c);const k=document.createElement('canvas');k.width=w;k.height=h;k.getContext('2d').drawImage(ren.domElement,0,0);ren.setSize(o.x,o.y,false);return k}
setTimeout(()=>Object.defineProperties(Object.assign(GF,{OX,oxCome,oxAct,oxZ,oxRocks,oxWaves,oxRay,knockMe,packOx,models,oxModel,oxPose,inFree,oxM:z=>{let m=models.get(z.id);if(!m){m=enemyModel(z);scene.add(m.g);models.set(z.id,m)}return m},oxShot,worlds,bodyLoot,kdStep}),{beast:{get:()=>beast,set:v=>beast=v},oxNext:{get:()=>oxNext,set:v=>oxNext=v}}),0);
