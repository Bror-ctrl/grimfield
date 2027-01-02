// ---------- winter ----------
// A season that comes and goes. In a new world the first snow falls on day 7, it stays five days, thaws, and comes back every 16 days. In a world from before this, two days after it is opened.
// Everything here follows from the clock and wd.wn (the day of the first winter, saved and sent with the clock), so all PCs have the same snow and the same ice. Only the holes in the ice are sent.
// Days into winter, W: -1.5 it gets colder, 0 first snow, 1 all white, 1.8 the whole lake is frozen, 2.6 a snowstorm, 5.1 it gets milder, 6.6 all gone.
// The materials read SNOW, the lake reads ICE: both in snow.js.
const WINT={every:16,first:7};
function winterDay(){return wd.wn||WINT.first}
function winterAt(t){const d=(8+t/20)/24+1-winterDay();return d<-2?-2:((d+2)%WINT.every)-2}
function chillAt(t){const d=winterAt(t);return smooth((d+1.5)/1.9)*(1-smooth((d-5)/1.6))}
function snowy(t){const d=winterAt(t);return smooth((d+.1)/.15)*(1-smooth((d-4.9)/.3))}
function stormAt(t){const d=winterAt(t);return smooth((d-2.55)/.06)*(1-smooth((d-2.84)/.08))}
function snowAt(t){const d=winterAt(t);return d<-.1||d>5.3?0:Math.max(wetAt(t)*snowy(t),.62*smooth(d/.12)*(1-smooth((d-.72)/.15)),stormAt(t))}
function coverSnow(t){const d=winterAt(t);return smooth((d-.02)/.95)*(1-smooth((d-5.25)/1.3))}
function iceReach(t){const d=winterAt(t),L=86;return d<.45||d>6.5?0:d<5.2?L*smooth((d-.45)/1.35):L*(1-(d-5.2)/1.3)}
const noGrowth=()=>SNOW.value>.25;
{const was=okWorld;okWorld=function(o){const w=was(o);if(w&&o.wn)w.wn=clampN(o.wn,1,1e6,WINT.first)|0;return w}}
{const was=snapshot;snapshot=function(){return{...was(),wn:winterDay()}}}
{const was=loadWorld;loadWorld=function(id){was(id);const w=worlds().find(w=>w.id===wd.id);wd.wn=w?.wn||Math.max(WINT.first,w?dayOf(w.t)+2:0);setIce();wintW=null}}

// ---- sounds ----
Object.assign(SFX,{
  stepsnow:[{ref:3,max:32,len:.3},(q,t,v=1)=>{for(let i=0;i<7;i++)nz(q,t+i*.018+Math.random()*.01,(.16-.012*i)*v,.035,rand(1100,2600),{q:1.6});nz(q,t,.2*v,.15,420,{to:260,type:'lowpass',a:.02})}],
  stepice:[{ref:3,max:32,len:.25},(q,t,v=1)=>{nz(q,t,.15*v,.05,rand(3000,4200),{q:2});os(q,t,.1*v,.08,rand(260,320),{to:150,type:'triangle'})}],
  icechip:[{ref:4,max:60,echo:.35,len:.5},(q,t)=>{nz(q,t,.5,.06,2600,{q:1});os(q,t,.3,.1,330,{to:120,type:'triangle'});for(let i=0;i<7;i++)nz(q,t+.04+i*.028,.14,.03,rand(3200,6500),{q:4})}],
  icecrack:[{ref:14,max:130,echo:.6,len:1.2},(q,t)=>{os(q,t,.45,.55,900,{to:90});os(q,t+.05,.25,.7,420,{to:60});nz(q,t,.35,.07,2400,{q:1});for(let i=0;i<4;i++)nz(q,t+.1+i*.09,.16,.05,rand(1500,3600),{q:3})}]});

// ---- the ice ----
const iceM=(()=>{const n=128,K=26,p=[],d=[],ix=[];for(let k=0;k<=K;k++)for(let i=0;i<n;i++){const a=i/n*TAU,R=lakeR(a)+1.6,r=R*k/K;p.push(Math.cos(a)*r,0,Math.sin(a)*r);d.push(lakeR(a)-r)}
  for(let k=0;k<K;k++)for(let i=0;i<n;i++){const q=(i+1)%n,a=k*n+i,b=k*n+q,c=a+n,e=b+n;ix.push(a,b,e,a,e,c)}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(p.map((_,i)=>i%3===1?1:0),3));G.setAttribute('ds',new THREE.Float32BufferAttribute(d,1));G.setIndex(ix);
  const U={value:0},M=new THREE.MeshPhongMaterial({color:lin('#8fa9b6'),transparent:true,shininess:70,specular:0x2a3034,side:THREE.DoubleSide});
  M.onBeforeCompile=s=>{s.uniforms.uE=U;s.uniforms.uEye=eye;s.uniforms.uSnow=SNOW;s.vertexShader='attribute float ds;varying float vD;varying vec3 vWp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;vD=ds;');
    s.fragmentShader='varying float vD;varying vec3 vWp;uniform float uE,uSnow;uniform vec3 uEye;\n'+NOISE+'\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 q=vec3(vWp.x,2.,vWp.z);float n1=n3(q*.22),n2=n3(q*.9+5.),n4=n3(q*4.),gone=uE-vD+(n2-.5)*1.1;if(gone<0.)discard;
      float thin=1.-smoothstep(0.,1.9,gone),c1=abs(n3(q*.16+vec3(n2*.25,0.,0.))-.5),c2=abs(n3(q*.31+20.+n4*.03)-.5),near=1.-smoothstep(20.,70.,distance(vWp,uEye));
      float crack=max(1.-smoothstep(.0,.0045,c1),(1.-smoothstep(0.,.005,c2))*.7)*near;
      diffuseColor.rgb*=.62+.35*n1+.1*n4;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.8,.86),crack*.75);
      float sn=smoothstep(.38,.6,n1*.65+n2*.3+uSnow*.16)*uSnow*(1.-thin);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.70,.755,.83)*(.92+.1*n4),sn*.94);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.25,.3),thin*.75);diffuseColor.a=mix(.97,.45,thin);`)};
  const m=new THREE.Mesh(G,M);m.U=U;m.position.set(LAKE.x,LAKE.y+ICE.y-.008,LAKE.z);m.receiveShadow=true;m.renderOrder=1;m.visible=false;scene.add(m);return m})();
let iceBaked=0;
// where the dead can walk: again for the lake, when the ice has grown or melted some metres
function bakeLake(){iceBaked=ICE.e;const r=90;for(let i=Math.floor(LAKE.x-r);i<LAKE.x+r;i++)for(let j=Math.floor(LAKE.z-r);j<LAKE.z+r;j++){const x=i+.5,z=j+.5;if(lakeD(x,z)>-LAKEIN+1)continue;block[(j+HALF)*HALF*2+i+HALF]=deepWater(x,z)||hits(x,z,.33,height(x,z)).length?1:0}}
function setIce(){ICE.e=mode==='menu'?0:iceReach(g.t);iceM.U.value=ICE.e;iceM.visible=ICE.e>0;if(Math.abs(ICE.e-iceBaked)>2||!ICE.e!==!iceBaked)bakeLake()}
// the edge of the ice in front of me while I swim: Space climbs up, the same way as on to a dock
function iceEdge(){if(ICE.e<=ICE.thin)return null;const s=Math.sin(me.yaw),c=Math.cos(me.yaw);for(let d=.1;d<1.15;d+=.1){const x=me.x+s*d,z=me.z+c*d;if(!iceAt(x,z))continue;const Y=LAKE.y+ICE.y;return iceAt(x+s*.7,z+c*.7)?{x,z,a:me.yaw,Y,D:.3,k:1,w:0,p:0,A:me.y,B:Y,by:Y,X:me.x,Z:me.z}:null}return null}

// ---- holes: for fishing and for water. The host keeps them, they freeze over after about a day ----
const holes=[],HOLE_T=420,HOLE_R=.27;
function holeNear(max=1.7,min=0){let b=null,bd=max;for(const h of holes){const d=Math.hypot(h.x-me.x,h.z-me.z);if(d<bd&&d>=min&&Math.abs(me.y-LAKE.y)<1){bd=d;b=h}}return b}
const holeG=(()=>{const b=new Build();b.cyl(0,.003,0,HOLE_R,HOLE_R,.004,'#101c22',14);for(let i=0;i<15;i++){const a=i/15*TAU+hash(i,3)*.2,r=HOLE_R+.03+hash(i,5)*.05,s=.05+hash(i,7)*.06;b.box(Math.cos(a)*r,.012+hash(i,2)*.014,Math.sin(a)*r,s,.03,s*.8,i%3?'#c3d3dc':'#93adb9',a*3,hash(i,9)*.5-.25,hash(i,1)*.5-.25)}
  for(let i=0;i<9;i++){const a=hash(i,11)*TAU,r=HOLE_R+.12+hash(i,12)*.25,s=.02+hash(i,13)*.03;b.box(Math.cos(a)*r,.01,Math.sin(a)*r,s,.016,s,'#b6c9d3',a)}return b.geo()})();
function addHole(x,z,t){if(holes.some(h=>Math.hypot(h.x-x,h.z-z)<.5))return;const m=new THREE.Mesh(holeG,MAT);m.position.set(x,LAKE.y+ICE.y,z);m.receiveShadow=true;scene.add(m);holes.push({x,z,t,m});if(holes.length>16)dropHole(0)}
function dropHole(i){scene.remove(holes[i].m);holes.splice(i,1)}
const holesNet=()=>holes.map(h=>[r1(h.x),r1(h.z),Math.round(h.t)]);
function holesTake(L){if(!Array.isArray(L))return;L=L.slice(0,16).filter(a=>Array.isArray(a)&&a.every(Number.isFinite));for(let i=holes.length-1;i>=0;i--)if(!L.some(a=>Math.hypot(a[0]-holes[i].x,a[1]-holes[i].z)<.1))dropHole(i);for(const a of L)addHole(a[0],a[1],a[2])}
function hostHole(x,z,by){const P=by===net.id?me:mates.get(by);x=F(x);z=F(z);if(!P||Math.hypot((P.tx??P.x)-x,(P.tz??P.z)-z)>3.5||!iceAt(x,z))return;addHole(x,z,g.t+HOLE_T);net.event({k:'ihs',l:holesNet()})}
{const was=net.on.event;net.on.event=(from,e)=>{if(e?.k==='ih'){if(net.host&&mode!=='menu')hostHole(e.x,e.z,from);return}if(e?.k==='ihs'){if(!net.host)holesTake(e.l);return}if(e?.k==='objs'&&!net.host)holesTake(e.ih);was(from,e)}}
const iceTool=()=>me.have[AXE]?'axe':me.have[11]?'sledge':null;
let icing=null;
function iceSpot(){if(!iceAt(me.x,me.z)||me.y>LAKE.y+.4||me.car>=0||me.st||holeNear(2.2))return null;const x=me.x+Math.sin(me.yaw)*1.25,z=me.z+Math.cos(me.yaw)*1.25;return iceAt(x,z)&&!deckAt(x,z)&&lakeD(x,z)<-2.5?{x,z}:null}
function nearIce(){near.ice=null;if(icing)return;const q=iceSpot();if(!q)return;const T=iceTool();if(!T&&!count('rod')&&!count('empty'))return;q.T=T;act1('ice','',1.6,{ice:q},q.x,LAKE.y+.3,q.z);if(!ACTK.some(k=>k!=='ice'&&near[k]))near.ice=q}
const iceTip=()=>near.ice.T?'F: chop a hole in the ice':'You need an axe or a sledgehammer to get through the ice';
GEST.icehole=5.2;
function chopIce(){const q=near.ice;if(!q||icing)return;if(!q.T)return log(iceTip());me.re=0;me.face=me.yaw;gesture('icehole');icing={x:q.x,z:q.z,t:0,n:me.gn}}
function icingTick(dt){const q=icing;if(!q)return;q.t+=dt;if(me.st||me.car>=0||me.v>.5||me.gn!==q.n||me.gk!=='icehole'||fire||me.aim){icing=null;if(me.gk==='icehole')gesture('');return}
  me.face=turn(me.face,Math.atan2(q.x-me.x,q.z-me.z),dt*10);if(q.t<GEST.icehole-.55)return;icing=null;me.stam=Math.max(0,me.stam-25);if(net.host)hostHole(q.x,q.z,net.id);else{addHole(q.x,q.z,g.t+HOLE_T);net.event({k:'ih',x:r1(q.x),z:r1(q.z)})}log('You are through. Here you can fish and get water')}
const cIceBit=new THREE.Color('#dfeaf0'),cSnowBit=new THREE.Color('#e4ebf2'),_wA=new THREE.Vector3(),_wB=new THREE.Vector3(),_wC=new THREE.Vector3(),_wM=new THREE.Matrix4();
// five blows straight down. The head of the tool is where the ice breaks, and the cut gets bigger with every blow
{const was=gesturePose;gesturePose=function(m,k,p,t,v){if(k!=='icehole')return was(m,k,p,t,v);
  hideArms(m);const D=GEST.icehole,T=p*D,N=5,on=ease(0,.3,T)*(1-ease(D-.4,D,T)),S=(D-.8)/N,s=clamp((T-.3)/S,0,N-.001),f=s-Math.floor(s),up=ease(0,.5,f)*(1-ease(.56,.7,f)),P=m.g.position,a=m.g.rotation.y,last=m.ihT===undefined||m.ihT>T?-1:m.ihT;m.ihT=T;
  const X=P.x+Math.sin(a)*1.25,Z=P.z+Math.cos(a)*1.25,low=1-up;
  squat(m,(.16+.2*low)*on,0);m.up.rotation.x+=(.1+.52*low-.22*up)*on;m.head.rotation.x=(.3-.1*low)*on;
  const tool=m===mine.m?(iceTool()||'axe'):'axe',o=prop(m,'icet',tool,ICET[tool].s);
  // down: the head in the ice. Up: behind the right shoulder
  const H=handSees(m,X,P.y+.06,Z),G0=V(-.02,-.05,.42),dir=_wA.copy(H).sub(G0).normalize().lerp(_wB.set(-.25,.9,-.35).normalize(),up).normalize(),grip=G0.lerp(V(-.12,.32,.3),up*.9);
  _wC.set(1,0,0).addScaledVector(dir,-dir.x).normalize();_wB.crossVectors(_wC,dir).normalize();_wM.makeBasis(_wB.clone().multiplyScalar(ICET[tool].f),dir,_wC.clone().multiplyScalar(ICET[tool].f));o.quaternion.setFromRotationMatrix(_wM);o.position.copy(grip).addScaledVector(dir,ICET[tool].o);
  const back=q=>grip.clone().addScaledVector(dir,q);gripHand(m,'L',back(-.24),dir.clone(),PL);gripHand(m,'R',back(lerp(.04,.26,up)),dir.clone(),PR);
  for(let j=0;j<N;j++){const at=.3+(j+.7)*S;if(T>=at&&last<at){sfx('icechip',X,P.y,Z);if(Math.hypot(X-cam.position.x,Z-cam.position.z)<50){for(let i=0;i<9+j*3;i++)bit(X+rand(-.1,.1),P.y+.06,Z+rand(-.1,.1),rand(-1.4,1.4),rand(.8,2.8),rand(-1.4,1.4),rand(.015,.05),rand(.35,.75),cIceBit);if(j>2)spray(X,P.y+.05,Z,5,cWater,.7,1.8,.045,.5)}if(m===mine.m&&j===N-1)sfx('splash',X,P.y,Z,{v:.5})}}}}
const ICET={axe:{s:1,o:.1,f:1},sledge:{s:1,o:.1,f:1}};

// ---- through the ice, and cold water ----
let swam=0;
function coldWater(dt){const c=chillAt(g.t);if(c<.15||me.st){swam=me.sw;return}
  if(me.sw&&!swam){me.warm=Math.max(5,me.warm-22*c);if(ICE.e>2){sfx('icecrack',me.x,LAKE.y,me.z);for(let i=0;i<14;i++)bit(me.x+rand(-.6,.6),LAKE.y+.05,me.z+rand(-.6,.6),rand(-1,1),rand(.5,2),rand(-1,1),rand(.04,.12),.8,cIceBit);log('You went through the ice! Swim to the edge and press Space')}else log('The water is ice cold. Get out fast')}
  swam=me.sw;if(me.sw)me.warm=Math.max(0,me.warm-dt*2.2*c);
  if(!me.sw&&me.car<0&&iceAt(me.x,me.z)){const left=ICE.e-ICE.thin+lakeD(me.x,me.z);if(left<2.5&&me.v>.2&&(iceCrT-=dt)<0){iceCrT=rand(.9,1.8);sfx('icecrack',me.x,LAKE.y,me.z,{v:.35});log('The ice is thin here')}}}
let iceCrT=0;

// ---- grip on snow and ice, for cars ----
const slipK=(x,z)=>iceAt(x,z)?.3:1-.38*SNOW.value*(SNOW.value>.15?1:0);

// ---- footprints, hoof prints and tyre tracks ----
const mkPrints=(geo,n,c,o)=>{const m=inst(geo,new THREE.MeshBasicMaterial({color:lin(c),transparent:true,opacity:o,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),n);m.n=0;m.N=n;m.at=new Float32Array(n*2);return m};
const bootG=(()=>{const g=[new THREE.CircleGeometry(.055,9).scale(1,1.45,1).translate(0,.055,0),new THREE.CircleGeometry(.043,8).scale(1,1.1,1).translate(0,-.082,0)],p=[];for(const q of g)p.push(...flatPts(q));const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.rotateX(Math.PI/2);G.scale(1,1,1);return G})();
const hoofG=(()=>{const p=[];for(const s of[-1,1]){const q=new THREE.CircleGeometry(.02,7).scale(.8,2.1,1).translate(s*.019,0,0);p.push(...flatPts(q))}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(p,3));G.rotateX(Math.PI/2);return G})();
const bootP=mkPrints(bootG,460,'#5c6f88',.55),hoofP=mkPrints(hoofG,320,'#56697f',.6),tyreP=mkPrints(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),640,'#6a7c93',.42);for(const m of[bootP,hoofP,tyreP])m.material.side=THREE.DoubleSide;
function press(m,x,y,z,w,l,ry,rx=0){setI(m,m.n,x,y,z,w,1,l,ry,rx);m.at[m.n*2]=x;m.at[m.n*2+1]=z;m.n=(m.n+1)%m.N}
const slopeRx=(x,z,u,v,d=.3)=>-Math.atan2(height(x+u*d,z+v*d)-height(x-u*d,z-v*d),2*d);
function snowStep(x,y,z,u,v,s,g0){if(iceAt(x,z)&&hash(Math.floor(x/2),Math.floor(z/2))<.5)return;const fy=floorAt(x,z);if(y>fy+.15||fy-g0>.25||roofAt(x,z,fy))return;press(bootP,x+v*s*.1,fy+.016,z-u*s*.1,1.05,1.05,Math.atan2(u,v),slopeRx(x,z,u,v));if(Math.hypot(x-cam.position.x,z-cam.position.z)<25)for(let i=0;i<3;i++)bit(x+rand(-.06,.06),fy+.04,z+rand(-.06,.06),u*.5+rand(-.4,.4),rand(.3,.9),v*.5+rand(-.4,.4),rand(.012,.028),rand(.2,.4),cSnowBit)}
const trod=new Map();
function tracks(){if(SNOW.value<.3)return;
  for(const a of animals.values()){if(a.st===4||a.k>2||Math.hypot(a.x-me.x,a.z-me.z)>85)continue;let w=trod.get(a.id);if(!w){trod.set(a.id,w={x:a.x,z:a.z,s:1});continue}const dx=a.x-w.x,dz=a.z-w.z,d=Math.hypot(dx,dz),n=a.k===2?.32:.5;if(d<n)continue;w.x=a.x;w.z=a.z;w.s=-w.s;if(d>3)continue;const u=dx/d,v=dz/d,k=a.k===2?.62:1.15;press(hoofP,a.x+v*w.s*.09*k,height(a.x,a.z)+.016,a.z-u*w.s*.09*k,k,k,Math.atan2(u,v),slopeRx(a.x,a.z,u,v))}
  for(const c of cars){const sp=Math.hypot(c.vx,c.vz);if(sp<.6||Math.hypot(c.x-me.x,c.z-me.z)>110)continue;let w=trod.get('c'+c.i);if(!w){trod.set('c'+c.i,w={x:c.x,z:c.z});continue}const dx=c.x-w.x,dz=c.z-w.z,d=Math.hypot(dx,dz);if(d<.7)continue;const X=(c.x+w.x)/2,Z=(c.z+w.z)/2;w.x=c.x;w.z=c.z;if(d>6)continue;const u=dx/d,v=dz/d,S=Math.sin(c.yaw),C=Math.cos(c.yaw),b=-c.K.half*.55;
    for(const s of[-1,1]){const x=X+S*b+C*s*c.K.wx,z=Z+C*b-S*s*c.K.wx;if(roofAt(x,z,c.y))continue;press(tyreP,x,floorAt(x,z)+.02,z,.19,d*1.06,Math.atan2(u,v),slopeRx(x,z,u,v,.5))}
    if(sp>5&&Math.hypot(c.x-cam.position.x,c.z-cam.position.z)<60)for(let i=0;i<4;i++)bit(c.x-S*c.K.half*.8+rand(-.8,.8),c.y+.1,c.z-C*c.K.half*.8+rand(-.8,.8),-c.vx*.1+rand(-.8,.8),rand(.6,2),-c.vz*.1+rand(-.8,.8),rand(.03,.07),rand(.4,.8),cSnowBit)}
  if(trod.size>200)trod.clear()}
// falling snow fills them in, the oldest first. When the snow goes they go too
let fillT=0;
function fillPrints(dt){if((fillT-=dt)>0)return;fillT=.5;const all=SNOW.value<.3,n=all?1e9:snowAt(g.t)*7|0;if(!n)return;for(const m of[bootP,hoofP,tyreP]){if(all&&!m.used)continue;m.old??=0;for(let i=0;i<Math.min(n,m.N);i++){const j=(m.n+m.old++)%m.N;hideI(m,j);if(m.old>=m.N)m.old=0}m.instanceMatrix.needsUpdate=true;m.used=!all}}

// ---- snow on parked cars: a soft cover laid over the roof, the bonnet and the boot, made once for each shape of car ----
const capGeo=new Map(),capM=new THREE.MeshLambertMaterial({color:new THREE.Color(.74,.795,.87)});
function carCap(c){const key=c.K.half+'/'+c.K.W+'/'+(c.m.body?.children.length||0);if(capGeo.has(key))return capGeo.get(key);
  const q=.1,W=c.K.W+.1,L=c.K.half*2+.3,nx=Math.ceil(W/q),nz=Math.ceil(L/q),H=new Float32Array(nx*nz).fill(-9),inv=new THREE.Matrix4(),M=new THREE.Matrix4(),A=new THREE.Vector3(),B=new THREE.Vector3(),D=new THREE.Vector3(),wh=new Set(c.m.wheels?.map(w=>w.p)||[]);c.g.updateMatrixWorld(true);inv.copy(c.g.matrixWorld).invert();
  const walk=o=>{if(wh.has(o)||!o.visible||o===c.m.lamps)return;if(o.isMesh&&!o.isSkinnedMesh&&(o.material===CMAT||o.material===carGlass())){M.multiplyMatrices(inv,o.matrixWorld);const P=o.geometry.attributes.position,I=o.geometry.index,n=I?I.count:P.count,g9=i=>I?I.getX(i):i;
      for(let i=0;i<n;i+=3){A.fromBufferAttribute(P,g9(i)).applyMatrix4(M);B.fromBufferAttribute(P,g9(i+1)).applyMatrix4(M);D.fromBufferAttribute(P,g9(i+2)).applyMatrix4(M);const dt=(B.x-A.x)*(D.z-A.z)-(D.x-A.x)*(B.z-A.z);if(Math.abs(dt)<1e-7)continue;
        const x0=Math.max(0,Math.floor((Math.min(A.x,B.x,D.x)+W/2)/q-.5)),x1=Math.min(nx-1,Math.ceil((Math.max(A.x,B.x,D.x)+W/2)/q)),z0=Math.max(0,Math.floor((Math.min(A.z,B.z,D.z)+L/2)/q-.5)),z1=Math.min(nz-1,Math.ceil((Math.max(A.z,B.z,D.z)+L/2)/q));
        for(let u=x0;u<=x1;u++)for(let v=z0;v<=z1;v++){const x=(u+.5)*q-W/2,z=(v+.5)*q-L/2,b=((x-A.x)*(D.z-A.z)-(D.x-A.x)*(z-A.z))/dt,k=((B.x-A.x)*(z-A.z)-(x-A.x)*(B.z-A.z))/dt;if(b<-.01||k<-.01||b+k>1.01)continue;const y=A.y+b*(B.y-A.y)+k*(D.y-A.y);if(y>H[v*nx+u])H[v*nx+u]=y}}}for(const k of o.children)walk(k)};
  for(const o of c.g.children)walk(o);
  const at=(u,v)=>u<0||v<0||u>=nx||v>=nz?-9:H[v*nx+u],flat=(u,v)=>{const h=at(u,v);if(h<.72)return false;let n=0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(Math.abs(at(u+a,v+b)-h)<.062)n++;return n>=3},OK=new Uint8Array(nx*nz);for(let u=0;u<nx;u++)for(let v=0;v<nz;v++)OK[v*nx+u]=flat(u,v)?1:0;
  const ok=(u,v)=>u>=0&&v>=0&&u<nx&&v<nz&&OK[v*nx+u],V9=new Map(),pos=[],ix=[],vert=(u,v)=>{const k=v*(nx+1)+u;if(V9.has(k))return V9.get(k);let n=0,h=0;for(const[a,b]of[[0,0],[-1,0],[0,-1],[-1,-1]])if(ok(u+a,v+b)){n++;h+=at(u+a,v+b)}h/=n;let e=n<4?0:1;if(e){let m=0;for(let a=-2;a<2;a++)for(let b=-2;b<2;b++)if(ok(u+a,v+b))m++;e=m<16?.62:1}const i=pos.length/3;pos.push(u*q-W/2,h-.012+e*(.062+.02*vn(u*.5+3,v*.5)),v*q-L/2);V9.set(k,i);return i};
  for(let u=0;u<nx;u++)for(let v=0;v<nz;v++)if(ok(u,v)){const a=vert(u,v),b=vert(u+1,v),d=vert(u+1,v+1),e=vert(u,v+1);ix.push(a,e,b,b,e,d)}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setIndex(ix);G.computeVertexNormals();capGeo.set(key,G);return G}
function carCaps(){const s=SNOW.value;for(const c of cars){const sp=Math.hypot(c.vx,c.vz);if(sp>3&&s>.2){if(!(c.snT>g.t-5)&&c.cap?.visible)for(let i=0;i<26;i++)bit(c.x+rand(-.8,.8),c.y+1.4,c.z+rand(-1.5,1.5),c.vx*.4+rand(-1.5,1.5),rand(.5,2.5),c.vz*.4+rand(-1.5,1.5),rand(.03,.1),rand(.5,1),cSnowBit);c.snT=g.t}
    const d=Math.hypot(c.x-cam.position.x,c.z-cam.position.z),on=s>.3&&d<150&&!(g.t-c.snT<300)&&!stowed(c);if(!on){if(c.cap)c.cap.visible=false;continue}
    if(!c.cap){if(capBusy)continue;capBusy=1;c.cap=new THREE.Mesh(carCap(c),capM);c.cap.matrixAutoUpdate=false;c.cap.receiveShadow=true;scene.add(c.cap)}
    const k=c.x+','+c.z+','+c.yaw;if(c.capK!==k){c.capK=k;c.capR=!!roofAt(c.x,c.z,c.y)}c.cap.visible=!c.capR;if(c.cap.visible){c.g.updateMatrixWorld();c.cap.matrix.copy(c.g.matrixWorld);c.cap.matrix.elements[13]-=.075*(1-smooth((s-.3)/.6));c.cap.matrixWorldNeedsUpdate=true}}capBusy=0}
let capBusy=0;

// ---- the map from above: what has a roof over it gets no snow ----
const topRT=new THREE.WebGLRenderTarget(TOPN,TOPN,{type:THREE.HalfFloatType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,generateMipmaps:false}),topC=new THREE.OrthographicCamera(-TOPH,TOPH,TOPH,-TOPH,1,160),topS=new THREE.Scene(),topAt={x:1e9,z:1e9,n:-1,t:0};
topT.value=topRT.texture;topC.up.set(0,0,-1);topS.autoUpdate=topS.matrixWorldAutoUpdate=false;topS.overrideMaterial=new THREE.ShaderMaterial({side:THREE.DoubleSide,fog:false,toneMapped:false,vertexShader:'varying float y;void main(){vec4 w=modelMatrix*vec4(position,1.);y=w.y+40.;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'varying float y;void main(){gl_FragColor=vec4(y,0.,0.,1.);}'});
function drawTop(x,z){const L=[],add=m=>{if(m.isMesh&&!m.isInstancedMesh&&m.material===packed.mat)L.push(m)};for(const m of plants.far2)if(Math.hypot(m.cx-x,m.cz-z)<TOPH*1.42+m.cr)add(m);for(const p of pieces)if(p.g&&!p.fl&&Math.hypot(p.x-x,p.z-z)<TOPH*1.42+p.r)for(const m of p.g.children)if(m!==p.rooms&&m!==p.glass)add(m);
  const vis=L.map(m=>m.visible);L.forEach(m=>m.visible=true);topS.children=L;topC.position.set(x,120,z);topC.lookAt(x,0,z);topC.updateMatrixWorld();const SM=ren.shadowMap,au=SM.autoUpdate,nu=SM.needsUpdate,cc=ren.getClearColor(new THREE.Color()),ca=ren.getClearAlpha(),rt=ren.getRenderTarget();SM.autoUpdate=SM.needsUpdate=false;ren.setRenderTarget(topRT);ren.setClearColor(0,1);ren.clear();ren.render(topS,topC);ren.setRenderTarget(rt);ren.setClearColor(cc,ca);SM.autoUpdate=au;SM.needsUpdate=nu;L.forEach((m,i)=>m.visible=vis[i]);topS.children=[];topR.value.set(x,z,TOPH,1)}
function topTick(dt){if(SNOW.value<=0&&!(snowV>0))return;topAt.t-=dt;const x=cam.position.x,z=cam.position.z,far=Math.hypot(x-topAt.x,z-topAt.z);if(far<14&&topAt.t>0)return;topAt.t=1;let n=downs.size;for(const p of pieces)if(p.g)n++;n+=plants.far2.length;if(far<14&&n===topAt.n)return;topAt.n=n;topAt.x=x;topAt.z=z;drawTop(x,z)}

// ---- snow in the air ----
let snowV=0,stormV=0;
const flakeU={uC:{value:new THREE.Vector3()},uS:{value:new THREE.Vector3()},uU:{value:new THREE.Vector3()},uTop:topT,uTopR:topR,T:{value:0},W:{value:0},X:{value:new THREE.Vector2()},A:{value:0},L:{value:1}};
const flakeM=(()=>{const n=3200,p=[],c=[];for(let i=0;i<n;i++){const a=[Math.random(),Math.random(),Math.random()],r=Math.random();for(const[u,v]of[[-1,-1],[1,-1],[0,1.3]]){p.push(...a);c.push(u,v,r)}}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setAttribute('c',new THREE.Float32BufferAttribute(c,3));
  const m=new THREE.Mesh(q,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,fog:false,uniforms:flakeU,
    vertexShader:`attribute vec3 c;uniform vec3 uC,uS,uU;uniform vec2 X;uniform vec4 uTopR;uniform sampler2D uTop;uniform float T,A;varying vec2 f;varying float o;void main(){vec3 B=vec3(26.,15.,26.),p=position*B;p.y-=T*(1.1+c.z*.7);p.xz+=X;p.x+=sin(T*.9+c.z*40.)*.35;p.z+=cos(T*.7+c.z*70.)*.35;p=mod(p-uC,B)-B*.5+uC;f=c.xy;float d=distance(p,uC);o=smoothstep(.3,1.2,d)*(1.-smoothstep(9.,13.,d));
      if(c.z>A){gl_Position=vec4(2.,2.,2.,1.);return;}if(uTopR.w>.5){vec2 q=(p.xz-uTopR.xy)/(2.*uTopR.z)+.5;if(p.y+40.<texture2D(uTop,vec2(q.x,1.-q.y)).r-.15){gl_Position=vec4(2.,2.,2.,1.);return;}}
      float s=.011+.013*fract(c.z*17.)+.0011*d;p+=(uS*c.x+uU*c.y)*s;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:'uniform float L;varying vec2 f;varying float o;void main(){float r=length(f);if(r>.95)discard;gl_FragColor=vec4(vec3(.93,.96,1.)*L,o*(1.-smoothstep(.45,.95,r))*.9);}'}));m.frustumCulled=false;m.visible=false;m.renderOrder=21;scene.add(m);return m})();
bodyShow.push(flakeM,iceM);
const blown=new THREE.Vector2();
function flakes(dt,now){flakeM.visible=snowV>.02;if(!flakeM.visible)return;const w=.5+stormV*9;blown.x+=w*dt;blown.y+=w*.45*dt*Math.sin(now/5000);flakeU.X.value.copy(blown);flakeU.uC.value.copy(cam.position);flakeU.uS.value.set(1,0,0).applyQuaternion(cam.quaternion);flakeU.uU.value.set(0,1,0).applyQuaternion(cam.quaternion);flakeU.T.value=now/1000%7200;flakeU.A.value=Math.min(1,.15+snowV);flakeU.L.value=lerp(.26,1,1-nightK)}

// ---- breath in the cold ----
const breathT=new Map(),_bv=new THREE.Vector3();
function breaths(dt){if(tempAt(g.t)>3)return;const one9=(id,m,v,x,z)=>{if(!m?.head||Math.hypot(x-cam.position.x,z-cam.position.z)>17)return;let t=(breathT.get(id)??rand(0,2))-dt*(v>4?2.1:v>1?1.3:1);if(t<0){t=2.9;m.head.getWorldPosition(_bv);if(_bv.distanceTo(cam.position)>.9){const a=m.g.rotation.y+(m.head.rotation.y||0),s=Math.sin(a),c=Math.cos(a);_bv.x+=s*.17;_bv.z+=c*.17;_bv.y+=.07;smokePuff(_bv,s*.55,.05,c*.55,.045,1.25,.3)}}breathT.set(id,t)};
  if(me.car<0&&me.st<2&&!me.sw)one9('me',mine.m,me.v,me.x,me.z);for(const m of mates.values())if(m.st<2&&!(m.car>=0))one9(m.id,m.m,m.v,m.x,m.z);for(const z of zeds.values())if(z.st!==3&&TYPES[z.t].gun)one9('z'+z.id,zedBody(z),z.v,z.x,z.z);if(breathT.size>120)breathT.clear()}
const zedBody=z=>models.get(z.id);

// ---- frost at the edge of the picture when I am freezing ----
const frost=(()=>{const e=el('div');e.id='frost';e.style.cssText='position:fixed;inset:0;pointer-events:none;opacity:0;background:radial-gradient(ellipse at center,rgba(200,225,245,0) 52%,rgba(200,225,245,.34) 82%,rgba(225,240,252,.72) 100%)';$('hud').prepend(e);return e})();let frostK=-1;

// ---- what the sky and the light do. Called from weatherLook() in body.js ----
function winterSky(day){const s=SNOW.value;if(s<=0)return;const u=skyU;_gc.copy(greyB).multiplyScalar(lerp(.16,.93,day));u.b.value.lerp(_gc,s*.45);scene.fog.color.lerp(_wc.copy(_gc).convertSRGBToLinear(),s*.3);
  hemi.groundColor.lerp(_wc.setRGB(.36,.42,.52).multiplyScalar(lerp(.16,.8,day)),s*.8);hemi.intensity*=1+.1*s*(1-day);sun.intensity*=1-.16*s*day;sun.color.lerp(_wc.setRGB(1,.93,.84),s*.25*day)}
const _wc=new THREE.Color();

// ---- once a frame ----
let wintW=null;
const WSAY=[[-1.3,'The nights are getting cold. Winter comes tomorrow: find warm clothes, wood and food'],[.02,'The first snow is falling'],[1.25,'The lake is freezing over. An axe makes a hole for fishing and water'],[2.42,'A snowstorm is coming. Get under a roof'],[5.15,'It is getting milder. The ice on the lake melts from the middle'],[6.5,'The snow is gone. Winter is over for now']];
function winterTick(dt,now){const play=mode!=='menu';
  if(!play){SNOW.value=snowV=stormV=0;if(ICE.e)setIce();flakeM.visible=false;while(holes.length)dropHole(0);wintW=null;return}
  const t=g.t,d=winterAt(t);SNOW.value=coverSnow(t);setIce();
  if(wintW!==null&&d>wintW&&d-wintW<1)for(const[a,s]of WSAY)if(wintW<a&&d>=a)log(s);if(wintW===null&&d>.3&&d<5.1)log('It is winter. Stay warm');wintW=d;
  for(let i=holes.length-1;i>=0;i--)if(t>holes[i].t||!iceAt(holes[i].x,holes[i].z))dropHole(i);
  coldWater(dt);icingTick(dt);tracks();fillPrints(dt);breaths(dt);
  if(ICE.e>20&&Math.abs(lakeD(me.x,me.z))<40&&(boomT-=dt)<0){boomT=rand(14,45);const a=rand(0,TAU),r=rand(15,45);sfx('icecrack',me.x+Math.cos(a)*r,LAKE.y,me.z+Math.sin(a)*r,{v:.5})}}
let boomT=9;
// what is only drawn. The picture from above comes last, just before the frame
function winterView(dt,now){if(mode==='menu')return;const k=1-Math.exp(-dt*1.2);snowV=Math.abs(snowV-snowAt(g.t))>.5&&dt>0&&topAt.n<0?snowAt(g.t):lerp(snowV,snowAt(g.t),k);stormV=lerp(stormV,stormAt(g.t),k);flakes(dt,now);carCaps();topTick(dt);
  const f=me.st?0:Math.round(smooth((32-me.warm)/32)*50)/50;if(f!==frostK){frostK=f;frost.style.opacity=f}}
{const was=simFeel;simFeel=function(dt){was(dt);winterTick(dt,performance.now())}}
setTimeout(()=>Object.assign(GF,{winter:{WINT,winterAt,winterDay,chillAt,snowAt,stormAt,coverSnow,iceReach,ICE,SNOW,holes,holeNear,iceAt,iceEdge,chopIce,addHole,holesNet,drawTop,carCap,capGeo,prints:{bootP,hoofP,tyreP},flakeM,topRT}}),0);
