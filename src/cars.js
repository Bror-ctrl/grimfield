// ---------- cars: find the parts, get in and drive. The driver's own PC moves the car, the host decides who sits where and keeps parts and trunks ----------
const GAS=STATIONS.flatMap(s=>s.pumps);      // every gas pump on the map
const cars=carSpots.map((q,i)=>{const K=CARK[q.truck?'truck':'sedan'],m=carModel(q,i),c={i,K,q,m,g:m.g,x:q.x,z:q.z,y:height(q.x,q.z),yaw:q.ry,vx:0,vz:0,w:0,sr:0,pitch:0,roll:0,lean:0,dive:0,bat:0,ty:0,fuel:0,hp:0,dm:0,items:[],cap:K.cap,seats:K.seats.map(()=>null),on:false,li:0,hb:0,bl:0,hz:0,br:0,rv:0,bt:0,turned:0,mv:0,buf:[],play:null,src:'',ex:0,ez:0,ea:0,fix:false,lv:0};
  c.sol=K.rings.map(t=>({x:0,z:0,r:K.W/2,t,y0:0,y1:0,off:false,q:0,car:i,cells:[]}));scene.add(m.g);return c});
// events.js: a seat holding '@12' has person 12 in it, and the host drives for them. stowed: an event car that is put away
const npcD=c=>c.seats[0]?.[0]==='@',stowed=c=>!!c.q.ev&&Math.abs(c.x-c.q.x)+Math.abs(c.z-c.q.z)<1;
const drives=c=>c.seats[0]===net.id,ready=c=>c.bat&&c.ty>=c.K.tyres&&c.hp>5&&c.fuel>0,kmh=c=>Math.round(Math.hypot(c.vx,c.vz)*3.6),seatOf=id=>{for(const c of cars){const s=c.seats.indexOf(id);if(s>=0)return[c,s]}return null};
const r3=v=>Math.round(v*1000)/1000,askCar=e=>net.host?hostCar(e,net.id):net.event(e);
me.car=-1;me.seat=0;let leaving=false,carsT=0,carsAt=0,horned=0;
// collision circles live in the same grid as walls and trees, so people, zombies and bullets meet cars like anything else
function ring(c){for(const o of c.sol){const x=c.x+Math.sin(c.yaw)*o.t,z=c.z+Math.cos(c.yaw)*o.t;o.y0=c.y-.2;o.y1=c.y+c.K.hgt;if(Math.abs(x-o.x)+Math.abs(z-o.z)<.004&&o.cells.length)continue;for(const k of o.cells)k.splice(k.indexOf(o),1);o.cells=[];o.x=x;o.z=z;for(let i=gi(x-o.r);i<=gi(x+o.r);i++)for(let j=gi(z-o.r);j<=gi(z+o.r);j++){const k=grid[j*GN+i];k.push(o);o.cells.push(k)}}}
function carFree(i,f){const c=cars[i];if(!c)return f();for(const o of c.sol)o.off=true;try{return f()}finally{for(const o of c.sol)o.off=false}}      // do something as if this car were not there
// c.ty counts the tyres that are on, c.tm says which wheels have them (one bit a wheel)
const tyreOn=(c,j)=>c.tm>>j&1;
function pose(c,dt){                          // stand on the ground with all four wheels
  const K=c.K,s=Math.sin(c.yaw),k=Math.cos(c.yaw),f=K.wz[0],b=K.wz[K.wz.length-1],W=K.wx,at=(x,z)=>floorAt(c.x+k*x+s*z,c.z-s*x+k*z),a=at(W,f),d=at(-W,f),e=at(W,b),h=at(-W,b),q=dt?1-Math.exp(-dt*13):1;
  const vf=c.vx*s+c.vz*k,acc=dt?clamp((vf-c.lv)/dt,-14,14):0;c.lv=vf;
  c.y=lerp(c.y,(a+d+e+h)/4,dt?1-Math.exp(-dt*20):1);c.pitch=lerp(c.pitch,Math.atan2((e+h-a-d)/2,f-b),q);c.roll=lerp(c.roll,Math.atan2((a+e-d-h)/2,W*2),q);
  const P=sinkOf(c,dt);c.lean=lerp(c.lean,clamp(c.w*vf*.0055,-.07,.07),dt?1-Math.exp(-dt*6):1);c.dive=lerp(c.dive,clamp(-acc*.0045,-.05,.05),dt?1-Math.exp(-dt*6):1);
  c.g.position.set(c.x,c.y+P.y,c.z);c.g.rotation.set(c.pitch+P.rx,c.yaw,c.roll+P.rz);c.m.body.rotation.set(c.dive,0,c.lean);c.m.body.position.y=c.on?Math.sin(performance.now()/17)*.0025:0;
  c.ph=((c.ph||0)+vf*dt/K.rr)%6.2832;c.m.wheels.forEach((w,j)=>{w.spin.rotation.x=c.ph;w.p.rotation.y=w.front?c.sr:0;const on=wheelSeen(c,j);w.full.visible=on;w.bare.visible=!on;w.p.position.y=K.rr-(on&&!wheelJob(c,j)?P.at(w):0)});c.m.sw.rotation.z=-c.sr*3;carLamps(c,vf);ring(c);c.g.updateMatrixWorld(true)}
// ---------- lights and dashboard ----------
const carF=c=>(c.li?1:0)|(c.hb?2:0)|(c.bl>0?4:0)|(c.bl<0?8:0)|(c.hz?16:0)|(c.br?32:0)|(c.rv?64:0);
function carSetF(c,f){f|=0;const was=c.bl||c.hz;c.li=f&1;c.hb=f>>1&1;c.bl=f&4?1:f&8?-1:0;c.hz=f>>4&1;c.br=f>>5&1;c.rv=f>>6&1;if(!was&&(c.bl||c.hz))c.bt=performance.now()}
const blinkOn=c=>!!(c.bat&&(c.bl||c.hz))&&(performance.now()-c.bt)%800<420;
function carLamps(c,vf){const m=c.m,S=m.sig,D=m.dials,bat=!!c.bat,li=bat&&!!c.li,hi=li&&!!c.hb,b=blinkOn(c),l=b&&(c.hz||c.bl>0),r=b&&(c.hz||c.bl<0);
  m.lamps.visible=li;m.lamps.children.forEach((k,i)=>{if(i)k.scale.set(hi?1.15:1,hi?1.15:1,hi?2:1)});S.left.visible=D.left.visible=!!l;S.right.visible=D.right.visible=!!r;S.brake.visible=bat&&!!c.br;S.rev.visible=bat&&!!c.rv;
  D.high.visible=hi;D.warn.visible=bat&&(c.hp<25||c.fuel<5);
  const turn_=(g,u)=>g.rotation.z=-2.3+4.6*clamp(u,0,1);turn_(D.spd,Math.abs(vf)*3.6/100);turn_(D.fuel,bat?c.fuel/c.K.tank:0);turn_(D.temp,bat?c.hp/100:0)}
function resetCars(){for(const c of cars){const s=carStart(c.i);Object.assign(c,{kept:0,usedAt:0,npc:null,x:c.q.x,z:c.q.z,yaw:c.q.ry,vx:0,vz:0,w:0,sr:0,bat:s[0],ty:s[1],tm:(1<<s[1])-1,fuel:s[2],hp:s[3],dm:dentGuess(c.i,s[3]),died:0,hpWas:0,items:[],on:false,li:0,hb:0,bl:0,hz:0,br:0,rv:0,rad:0,mv:0,buf:[],play:null,src:'',ex:0,ez:0,ea:0,fix:false});c.seats.fill(null);noHoles(c);c.fresh=1;pose(c,0)}me.car=-1;leaving=false;carsT=0}
function loadCars(a){(a||[]).forEach((o,i)=>{const c=cars[i];if(!o||!c||c.q.ev&&!o.k)return;Object.assign(c,{kept:o.k||0,x:o.x,z:o.z,yaw:o.a,bat:o.b,ty:o.y,tm:tyreMask(o.m,o.y,c.K.tyres),fuel:o.f,hp:o.h,dm:o.dn,hpWas:0,items:o.it});
    const p={};let bad=0;carFree(i,()=>{for(const t of c.K.rings){const x=p.x=c.x+Math.sin(c.yaw)*t,z=p.z=c.z+Math.cos(c.yaw)*t;push(p,c.K.W/2-.05,height(x,z));bad=Math.max(bad,Math.hypot(p.x-x,p.z-z))}});if(bad>.35)Object.assign(c,{x:c.q.x,z:c.q.z,yaw:c.q.ry});pose(c,0)})}      // something stands there now: back to where it was found
const carSave=()=>cars.map(c=>({...(c.kept?{k:1}:{}),x:r1(c.x),z:r1(c.z),a:r3(c.yaw%6.28319),b:c.bat,y:c.ty,m:c.tm,f:r1(c.fuel),h:r1(c.hp),dn:c.dm,it:c.items}));

// ---------- driving ----------
const tyreGrip=(x,z)=>typeof onRoad==='function'?onRoad(x,z)>0:roadD(x,z)<4.6||pathD(x,z)<1.8;
function driveStep(c,dt,I){                        // one small step. I: th throttle, st steering (left is +), hb handbrake
  const K=c.K;let s=Math.sin(c.yaw),k=Math.cos(c.yaw),vf=c.vx*s+c.vz*k,vl=c.vx*k-c.vz*s;const road=tyreGrip(c.x,c.z),top=(road?K.v:K.vo)*(c.hp<25?.6:1),av=Math.abs(vf);let a=0,fr=road?1:2.4;
  if(I.th>0){if(vf<-.4)a=13*slipK(c.x,c.z);else if(c.on)a=vf<top?K.a*(1.15-vf/top):-4}else if(I.th<0){if(vf>.4)a=-14*slipK(c.x,c.z);else if(c.on)a=vf>-6?-K.a*.75:2}else fr+=c.seats[0]?1.3:6;if(I.hb)fr+=7;
  const sl=(height(c.x-s,c.z-k)-height(c.x+s,c.z+k))*.5;if(av>.35||I.th)a+=clamp(sl,-.7,.7)*6;
  vf+=a*dt;vf-=Math.sign(vf)*Math.min(Math.abs(vf),fr*dt);
  const mx=lerp(.6,.12,Math.min(1,av/20)),want=I.st*mx,d=want-c.sr;c.sr+=clamp(d,-dt*(I.st?2.1:3.4),dt*(I.st?2.1:3.4));
  const gr=slipK(c.x,c.z),lim=(road?9.5:6.5)*gr*(I.hb?1.7:1)/Math.max(av,2);c.w=lerp(c.w,clamp(vf*Math.tan(c.sr)/K.wb,-lim,lim),1-Math.exp(-9*dt));
  vl*=Math.exp(-(I.hb?1.5:road?9:4.5)*gr*gr*dt);c.slip=Math.abs(vl)+(I.hb&&av>4?2:0);c.yaw+=c.w*dt;s=Math.sin(c.yaw);k=Math.cos(c.yaw);c.vx=vf*s+vl*k;c.vz=vf*k-vl*s;c.x+=c.vx*dt;c.z+=c.vz*dt;
  // walls, trees and other cars push back where they touch, which also turns the car
  knockCar(c,I,dt);ramBuilt(c);let hit=0;const p={};carFree(c.i,()=>{for(const t of K.rings){const ax=Math.sin(c.yaw)*t,az=Math.cos(c.yaw)*t,x=p.x=c.x+ax,z=p.z=c.z+az;push(p,K.W/2,floorAt(x,z));const dx=p.x-x,dz=p.z-z,l=Math.hypot(dx,dz);if(l<1e-4)continue;const nx=dx/l,nz=dz/l,arm=(az*nx-ax*nz);c.x+=dx;c.z+=dz;c.yaw+=arm*Math.min(l,.2)*.16;
      const vn=(c.vx+az*c.w)*nx+(c.vz-ax*c.w)*nz;if(vn<0){c.vx-=nx*vn*1.12;c.vz-=nz*vn*1.12;c.w+=clamp(arm*-vn*.16,-1.6,1.6);if(-vn>hit){hit=-vn;c.hitAt=[-(nx*k-nz*s)*K.W/2,t-(nx*s+nz*k)*K.W/2,-(nx*k-nz*s),-(nx*s+nz*k)]}}}});
  return hit}
function crash(c,v){if(v<3.5||(c.ct||0)>performance.now())return;c.ct=performance.now()+350;c.hp=Math.max(0,c.hp-(v-3)*1.9);crashDent(c,v,c.hitAt);sfx('crash',c.x,c.y+.8,c.z,{e:Math.min(1,v/16)});const s=Math.sin(c.yaw),q=Math.cos(c.yaw),d=(c.vx*s+c.vz*q)<0?-1:1;for(let i=0;i<8;i++)bit(c.x+s*c.K.half*d,c.y+.6,c.z+q*c.K.half*d,rand(-2,2),rand(.5,3),rand(-2,2),rand(.03,.08),.7,cGlass);
  if(v>10&&!me.safe){hurt((v-9)*3);if(v>16&&typeof breakLeg==='function'&&Math.random()<.35)breakLeg()}if(c.hp<=5)log('The engine is broken. Repair it with scrap metal')}
const cGlass=C('#b9c8cc'),cSmoke=C('#55585a'),cDust=C('#8d7a5a');
function ram(c){                              // zombies in the way
  oxBlocks(c);
  const K=c.K,s=Math.sin(c.yaw),k=Math.cos(c.yaw),v=Math.hypot(c.vx,c.vz),now=performance.now();if(v<3.2)return;if(!npcD(c))dogRam(c,s,k,v,now);
  for(const z of zeds.values()){if(z.st===3||(z.rt||0)>now||rides(z)||npcD(c)&&TYPES[z.t].own)continue;const dx=z.x-c.x,dz=z.z-c.z;if(Math.abs(dx)+Math.abs(dz)>K.half+2.6)continue;const lz=dx*s+dz*k,lx=dx*k-dz*s;if(Math.abs(lz)>K.half+(z.t===OX?OXR+.05:.35)+v*.03||Math.abs(lx)>K.W/2+(z.t===OX?OXR:.28))continue;if((lz>0)!==(c.vx*s+c.vz*k>0)&&Math.abs(lz)>.6)continue;
    z.rt=now+450;const big=TYPES[z.t].hp>=200,e={k:'hit',i:z.id,d:Math.min(200,Math.round(v*9.5)),x:r1(c.vx*.45+k*Math.sign(lx)*1.5),z:r1(c.vz*.45-s*Math.sign(lx)*1.5),h:0,w:9};net.host?hitZed(e.i,e.d,e.x,e.z,npcD(c)?'bandit':net.id,0,9):net.event(e);
    const m=z.t===OX?.3:big?.62:K.half>2.5?.96:.9;c.vx*=m;c.vz*=m;c.hp=Math.max(0,c.hp-(big?5:1.1));ramDent(c,lx,lz,big,v);sfx('bump',z.x,z.y+1,z.z);blood(z.x,z.y+.9,z.z,10)}}
// zombies beat on a car with people in it. The car takes all of it, the people inside none
function carNear(c,x,z){const s=Math.sin(c.yaw),k=Math.cos(c.yaw),dx=x-c.x,dz=z-c.z,lx=clamp(dx*k-dz*s,-c.K.W/2,c.K.W/2),lz=clamp(dx*s+dz*k,-c.K.half,c.K.half);return{x:c.x+k*lx+s*lz,z:c.z-s*lx+k*lz,lx,lz}}      // the point of the car closest to here
function carStruck(z){                       // every PC sees and hears the blow; the one that keeps the car's condition (driver, or host without a driver) takes it off
  const T=TYPES[z.t],fx=z.x+Math.sin(z.yaw)*1.1*T.s,fz=z.z+Math.cos(z.yaw)*1.1*T.s;
  for(const c of cars){if(!c.seats.some(Boolean)||Math.abs(z.y-c.y)>1.5||Math.hypot(z.x-c.x,z.z-c.z)>c.K.half+2.5)continue;const q=carNear(c,z.x,z.z),f=carNear(c,fx,fz);if(Math.hypot(q.x-z.x,q.z-z.z)>1.15*T.s||Math.hypot(f.x-fx,f.z-fz)>.4)continue;
    const e=Math.min(1,T.d/22);if(Math.abs(q.lx)>c.K.W/2-.02)c.lean+=Math.sign(q.lx)*(.02+.04*e);else c.dive-=Math.sign(q.lz)*(.015+.03*e);      // it rocks away from the blow
    sfx('bump',q.x,z.y+1,q.z);for(let i=0;i<3;i++)bit(q.x,z.y+rand(.7,1.1),q.z,rand(-1.2,1.2),rand(.5,2),rand(-1.2,1.2),rand(.02,.05),.5,cGlass);
    if(drives(c)||net.host&&(!c.seats[0]||npcD(c))){const was=c.hp;c.hp=Math.max(0,c.hp-T.d*.22);beatDent(c,q.lx,q.lz,e);if(!drives(c))carsT=Math.min(carsT,performance.now()+400);if(was>5&&c.hp<=5&&me.car===c.i)log('The engine is broken. Repair it with scrap metal')}
    return}}
const keyOn=k=>playing&&!ui&&!me.st&&keys.has(k);

// ---------- cars other people drive: play their path back a moment later, smoothly ----------
function feed(c,src,L){if(!Array.isArray(L))return;if(c.src!==src){c.src=src;c.buf=[];c.play=null;c.fix=true}for(const a of L.slice(0,6)){if(!Array.isArray(a)||a.length<8||!a.every(Number.isFinite))continue;const l=c.buf[c.buf.length-1];if(l&&a[0]<=l[0])continue;a[1]=clamp(a[1],-HALF,HALF);a[2]=clamp(a[2],-HALF,HALF);c.buf.push(a)}while(c.buf.length>24)c.buf.shift()}
const DELAY=135;
function follow(c,dt){const B=c.buf,n=B.length;let X=c.x-c.ex,Z=c.z-c.ez,A=c.yaw-c.ea;
  if(n){const L=B[n-1],want=L[0]-DELAY;if(c.play===null)c.play=want;c.play+=dt*1000;const e=want-c.play;c.play+=Math.abs(e)>450?e:e*Math.min(1,dt*.5);const t=c.play;let i=n-1;while(i>0&&B[i][0]>t)i--;const a=B[i],b=B[i+1];
    if(b&&t>=a[0]){const T=(b[0]-a[0])/1000,u=(t-a[0])/1000/T,u2=u*u,u3=u2*u,h0=2*u3-3*u2+1,h1=u3-2*u2+u,h2=3*u2-2*u3,h3=u3-u2;X=h0*a[1]+h1*T*a[4]+h2*b[1]+h3*T*b[4];Z=h0*a[2]+h1*T*a[5]+h2*b[2]+h3*T*b[5];A=h0*a[3]+h1*T*a[6]+h2*b[3]+h3*T*b[6];c.vx=lerp(a[4],b[4],u);c.vz=lerp(a[5],b[5],u);c.w=lerp(a[6],b[6],u);c.sr=lerp(a[7],b[7],u)}
    else{const u=clamp((t-a[0])/1000,0,.28);X=a[1]+a[4]*u;Z=a[2]+a[5]*u;A=a[3]+a[6]*u;c.vx=a[4];c.vz=a[5];c.w=a[6];c.sr=a[7];if(t-a[0]>600)c.vx=c.vz=c.w=0}}
  else if(c.rest){[X,Z,A]=c.rest;c.vx=c.vz=c.w=0}
  if(c.fix){c.fix=false;c.ex=c.x-X;c.ez=c.z-Z;c.ea=((c.yaw-A)%6.28319+9.42478)%6.28319-3.14159;if(Math.hypot(c.ex,c.ez)>7)c.ex=c.ez=c.ea=0}
  const k=Math.exp(-dt*7);c.ex*=k;c.ez*=k;c.ea*=k;c.x=X+c.ex;c.z=Z+c.ez;c.yaw=A+c.ea}
const sample=c=>[Math.round(performance.now()),r1(c.x),r1(c.z),r3(c.yaw),r1(c.vx),r1(c.vz),r3(c.w),r3(c.sr)];
function wire(c){c.out=(c.out||[]).filter(a=>performance.now()-a[0]<400).slice(-2);c.out.push(sample(c));return[c.i,c.out,r1(c.fuel),r1(c.hp),carF(c),c.dm]}
const unwire=(a,src)=>{const c=cars[a?.[0]];if(!c||drives(c))return;feed(c,src,a[1]);c.fuel=clamp(F(a[2]),0,c.K.tank);c.hp=clamp(F(a[3]),0,100);carSetF(c,a[4]);c.dm=F(a[5])&DMAX};
const carPack=()=>{const c=cars[me.car];return{...(c&&drives(c)?{cs:wire(c)}:{}),...caPack()}};                     // sent by a driver, and by anyone working on a car
const carTake=(id,s)=>{if(Array.isArray(s.cs)&&cars[s.cs[0]]?.seats[0]===id)unwire(s.cs,id);caTake(id,s)};        // received from a driver
const carRoll=()=>cars.filter(c=>npcD(c)||c.mv&&!c.seats[0]).map(wire),carRolls=L=>{if(Array.isArray(L))for(const a of L)if(Array.isArray(a)&&cars[a[0]]&&(!cars[a[0]].seats[0]||npcD(cars[a[0]])))unwire(a,'host')};      // empty cars still rolling
const carsMsg=()=>({k:'cars',d:cars.map(c=>[r1(c.x),r1(c.z),r3(c.yaw),c.bat,c.ty,r1(c.fuel),r1(c.hp),c.seats,c.items,c.mv?1:0,carF(c),c.tm,c.dm,c.rad|0])});
function carNet(now){if(now<carsT||now<carsAt+120)return;carsT=now+4000;carsAt=now;net.event(carsMsg())}
function takeCars(e){if(!Array.isArray(e.d))return;e.d.forEach((a,i)=>{const c=cars[i];if(!c||!Array.isArray(a))return;const was=c.seats[0];c.bat=a[3]?1:0;c.ty=clamp(F(a[4])|0,0,c.K.tyres);c.tm=tyreMask(a[11],c.ty,c.K.tyres);c.items=okItems(a[8],c.cap);const mineNow=drives(c);
    if(!(leaving&&me.car<0&&Array.isArray(a[7])&&a[7].includes(net.id)))c.seats=c.K.seats.map((_,n)=>typeof a[7]?.[n]==='string'?a[7][n]:null);
    if(!mineNow||!drives(c)){c.fuel=clamp(F(a[5]),0,c.K.tank);c.hp=clamp(F(a[6]),0,100);c.dm=F(a[12])&DMAX}
    c.rad=clamp(F(a[13])|0,0,3);if(!c.seats[0])carSetF(c,F(a[10]));
    if(!c.seats[0]&&!a[9]){const r=[clamp(F(a[0]),-HALF,HALF),clamp(F(a[1]),-HALF,HALF),F(a[2])];if(!c.rest||c.src!=='rest'||r.some((v,n)=>Math.abs(v-c.rest[n])>.002)){c.rest=r;c.src='rest';c.buf=[];c.play=null;c.fix=true;c.wake=performance.now()+2500}}else if(c.src==='rest'&&!c.seats[0]){c.fix=true;c.wake=performance.now()+2500}});
  if(leaving&&!e.d.some(a=>a?.[7]?.includes?.(net.id)))leaving=false;bagDirty=true}

// ---------- the host's side ----------
function setSelf(c,s){if(!Array.isArray(s)||s.length<8||!s.every(Number.isFinite))return;Object.assign(c,{x:clamp(s[1],-HALF,HALF),z:clamp(s[2],-HALF,HALF),yaw:s[3],vx:clamp(s[4],-40,40),vz:clamp(s[5],-40,40),w:clamp(s[6],-5,5),sr:clamp(s[7],-1,1),ex:0,ez:0,ea:0})}
function freeSeat(id,s){const q=seatOf(id);if(!q)return;const[c,n]=q;c.seats[n]=null;if(!n){if(id!==net.id)setSelf(c,s);c.mv=1;c.src='';c.buf=[];c.out=[]}carsT=0}
function hostCar(e,by){const c=cars[e.c];if(!c)return;const P=by===net.id?me:mates.get(by);if(!P)return;const back=(k,n)=>{const it=okItem({k,n});if(it)by===net.id?receive(it,true):net.event({k:'got',it},by)};
  if(e.k==='carin'){if(npcD(c))return;const cur=seatOf(by);if(P.st||(!cur&&Math.hypot(P.x-c.x,P.z-c.z)>c.K.half+4))return;if(cur&&cur[0]!==c)return;const from=cur?cur[1]:-1,N=c.seats.length;let n=cur&&from&&!c.seats[0]?0:-1;for(let i=1;i<=N&&n<0;i++){const j=(from+i+N)%N;if(!c.seats[j]){n=j;break}}if(n<0){tell(cur?'No other seat is free':'The car is full',by);return}if(cur)freeSeat(by,e.s);c.seats[n]=by;c.rest=null;if(!n)c.mv=0;carsT=0}
  else if(e.k==='carout')freeSeat(by,e.s);
  else if(e.k==='cardent')hostDent(c,e,P);
  else if(e.k==='carhorn'){if(c.seats[0]!==by||!c.bat)return;for(const z of zeds.values())if(z.st<2&&Math.hypot(z.x-c.x,z.z-c.z)<46){z.tg=by;z.al=10}horn(c);net.event({k:'carhorn',c:c.i})}
  else if(e.k==='carfix'){const p=e.p,K=c.K,give1={bat:['battery',1],tyre:['tyre',1],fuel:['fuel',1],hp:['scrap',2]}[p],far1=Math.hypot(P.x-c.x,P.z-c.z)>K.half+5;
    const ok=!c.seats[0]&&!far1&&({bat:!c.bat,tyre:c.ty<K.tyres,fuel:c.fuel<K.tank-3,hp:c.hp<100||carWorn(c),xbat:!!c.bat,xtyre:c.ty>0,pump:atPump(c)}[p]);if(!ok){if(Array.isArray(give1))back(...give1);if(c.seats[0])tell('The driver has to get out first',by);return}
    if(p==='bat')c.bat=1;if(p==='tyre'){let w=e.w|0;if(!(w>=0&&w<K.tyres)||tyreOn(c,w))for(w=0;tyreOn(c,w);w++);c.tm|=1<<w;c.ty++}if(p==='fuel'){c.fuel=Math.min(K.tank,c.fuel+CAN_L);back('ecan',1)}if(p==='hp'){c.hp=Math.min(100,c.hp+20);mendDents(c)}if(p==='xbat'){c.bat=0;back('battery',1)}if(p==='xtyre'){let w=e.w|0;if(!(w>=0&&w<K.tyres))for(w=K.tyres-1;!tyreOn(c,w);w--);if(!tyreOn(c,w))return;      // somebody else was quicker
      c.tm&=~(1<<w);c.ty--;back('tyre',1)}if(p==='pump'){const f=c.fuel+(e.l===undefined?K.tank:clamp(F(e.l),0,6));c.fuel=f>K.tank-.2?K.tank:f}carsT=0;bagDirty=true}}
const atPump=c=>GAS.some(p=>Math.hypot(p[0]-c.x,p[1]-c.z)<c.K.half+3.2);
function horn(c){sfx('horn',c.x,c.y+1,c.z,{e:c.K.half>2.5})}

// ---------- every step: move the cars, then everyone who sits in them ----------
// a parked car a little way off is drawn as one piece, put together when it gets that far. Close by, and while anybody is at it, it is some twenty parts that all can move
const CARFAR=30;let busyT=0,joinedAt=0;
function carsBusy(){const t=performance.now();if(t<busyT)return;busyT=t+300;for(const c of cars){if(Math.hypot(c.x-cam.position.x,c.z-cam.position.z)>200)continue;const r=(c.K.half+3.5)**2,by=p=>p&&(p.x-c.x)**2+(p.z-c.z)**2<r;let b=by(me);if(!b)for(const m of mates.values())if(by(m)){b=true;break}if(!b)for(const z of zeds.values())if(z.st!==3&&by(z)){b=true;break}if(b)c.busyTo=t+1500}}
const _ci=new THREE.Matrix4(),_cfm=new THREE.Matrix4(),_cfn=new THREE.Matrix3();
function carLook(c){const d=Math.hypot(c.x-cam.position.x,c.z-cam.position.z),still=!c.seats.some(Boolean)&&!c.mv&&!c.hz&&!c.bl&&!(c.busyTo>performance.now())&&!bending.has(c)&&!c.flame?.visible&&!(Math.hypot(c.vx||0,c.vz||0)>.01)&&!c.m.lamps.visible;
  const key=c.x+','+c.z+','+c.yaw+','+c.tm+','+c.shape+','+reactVer,far=d<190&&still&&d>(c.far?CARFAR-4:CARFAR)&&(c.far?c.farKey===key:performance.now()-joinedAt>30);      // one car at a time, it takes a few milliseconds
  c.g.visible=d<190&&!far&&!stowed(c);
  if(!far){if(c.far){scene.remove(c.far);c.far.children.forEach(m=>m.geometry.dispose());c.far=null}return}
  if(c.far)return;joinedAt=performance.now();c.farKey=key;const L=[],gl=[];let N0=0,N1=0;c.g.updateMatrixWorld(true);_ci.copy(c.g.matrixWorld).invert();
  const walk=o=>{if(!o.visible)return;if(o.isMesh&&!o.isSkinnedMesh){const n=(o.geometry.index||o.geometry.attributes.position).count;if(o.material===CMAT){L.push(o);N0+=n}else if(o.material===carGlass()){gl.push(o);N1+=n}}for(const q of o.children)walk(q)};
  for(const o of c.g.children)walk(o);
  const join=(list,n,mat,colour)=>{const P=new Float32Array(n*3),N=new Float32Array(n*3),K=colour?new Float32Array(n*3):null;let w=0;for(const o of list){const A=o.geometry.attributes,I=o.geometry.index?.array,p=A.position.array,q=A.normal?.array,k=A.color?.array,e=_cfm.multiplyMatrices(_ci,o.matrixWorld).elements,f=_cfn.getNormalMatrix(_cfm).elements,cnt=I?I.length:A.position.count;
      for(let i=0;i<cnt;i++,w+=3){const j=(I?I[i]:i)*3,x=p[j],y=p[j+1],z=p[j+2];P[w]=e[0]*x+e[4]*y+e[8]*z+e[12];P[w+1]=e[1]*x+e[5]*y+e[9]*z+e[13];P[w+2]=e[2]*x+e[6]*y+e[10]*z+e[14];
        if(q){const a=q[j],b=q[j+1],d=q[j+2],u=f[0]*a+f[3]*b+f[6]*d,v=f[1]*a+f[4]*b+f[7]*d,t=f[2]*a+f[5]*b+f[8]*d,l=Math.sqrt(u*u+v*v+t*t)||1;N[w]=u/l;N[w+1]=v/l;N[w+2]=t/l}if(K){K[w]=k[j];K[w+1]=k[j+1];K[w+2]=k[j+2]}}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));if(K)g.setAttribute('color',new THREE.BufferAttribute(K,3));return new THREE.Mesh(g,mat)};
  const f=c.far=new THREE.Group(),m=join(L,N0,CMAT,true);m.castShadow=m.receiveShadow=true;f.add(m);if(N1){const w=join(gl,N1,carGlass());w.geometry.computeVertexNormals();w.renderOrder=2;f.add(w)}
  f.applyMatrix4(c.g.matrixWorld);scene.add(f)}
let noiseT=0;const _sv=new THREE.Vector3();
function seatAt(c,n){const s=c.K.seats[n];return c.g.localToWorld(_sv.set(s[0],s[1],s[2]))}
function simCars(dt){if(mode==='menu'||(mode==='solo'&&!playing)||!(dt>0))return;bendSome(2);carsBusy();
  for(const c of cars){if(Math.hypot(c.x-cam.position.x,c.z-cam.position.z)<190)carWear(c,dt);carLook(c);c.on=!!c.seats[0]&&!!ready(c);
    const mineC=drives(c);
    const npc=net.host&&npcD(c);if(mineC||npc||(net.host&&!c.seats[0]&&c.mv)){const I=npc?npcDrive(c,dt):mineC&&!carGetting(net.id)?{th:(keyOn('KeyW')||keyOn('ArrowUp')?1:0)-(keyOn('KeyS')||keyOn('ArrowDown')?1:0),st:(keyOn('KeyA')||keyOn('ArrowLeft')?1:0)-(keyOn('KeyD')||keyOn('ArrowRight')?1:0)+wheelWeave(),hb:keyOn('Space')}:{th:0,st:0,hb:false};
      let r=dt;const y0=c.yaw;while(r>1e-5){const h=Math.min(r,.017);r-=h;const v=driveStep(c,h,I);if(mineC)crash(c,v)}c.ex=c.ez=c.ea=0;c.src='';if(mineC){ram(c);if(c.on){const v=Math.hypot(c.vx,c.vz);c.fuel=Math.max(0,c.fuel-dt*(.008+v*.009*(c.K.half>2.5?1.5:1)));if(!c.fuel)log('Out of fuel')}}
      else if(npc){ram(c);c.hp=Math.max(c.hp,8)}
      else if(Math.hypot(c.vx,c.vz)<.06){c.mv=0;c.vx=c.vz=c.w=0;carsT=0}}
    else if(!net.host||c.seats[0]){const y0=c.yaw;follow(c,dt)}
    if(!c.seats[0])c.bl=c.br=c.rv=0;
    else if(mineC){const vf=c.vx*Math.sin(c.yaw)+c.vz*Math.cos(c.yaw),th=(keyOn('KeyW')||keyOn('ArrowUp')?1:0)-(keyOn('KeyS')||keyOn('ArrowDown')?1:0);
      c.br=c.bat&&(keyOn('Space')||th<0&&vf>.4||th>0&&vf<-.4)?1:0;c.rv=c.on&&(vf<-.3||th<0&&vf<=.4)?1:0;
      // the blinker stops by itself when the wheel comes back after the turn
      if(c.bl){if(c.sr*c.bl>.07)c.turned=1;else if(c.turned&&Math.abs(c.sr)<.02)c.bl=c.turned=0}
      const b=blinkOn(c);if(b!==c.bwas){c.bwas=b;if(c.bl||c.hz)sfx('dry',c.x,c.y+1,c.z,{v:b?.22:.14})}}
    const near1=Math.hypot(c.x-cam.position.x,c.z-cam.position.z)<160;if(near1||c.seats[0]||c.mv||c.fix||c.src&&c.src!=='rest'||c.wake>performance.now())pose(c,dt);      // the others stand still, far away
    const v=Math.hypot(c.vx,c.vz),s=Math.sin(c.yaw),k=Math.cos(c.yaw);
    if(v>5&&!tyreGrip(c.x,c.z)&&Math.random()<dt*22){const q=Math.random()<.5?1:-1;bit(c.x-s*c.K.half*.7+k*q*c.K.wx,c.y+.15,c.z-k*c.K.half*.7-s*q*c.K.wx,rand(-.6,.6),rand(1,2.4),rand(-.6,.6),rand(.05,.13),.6,cDust)}}
  // the engine draws zombies
  if(net.host&&(noiseT-=dt)<0){noiseT=.5;for(const c of cars)if(c.on){const r=13+Math.hypot(c.vx,c.vz)*1.5;for(const z of zeds.values())if(z.st===0&&Math.hypot(z.x-c.x,z.z-c.z)<r){z.tg=c.seats[0];z.al=7}}}
  for(const m of mates.values())m.car=-1;for(const z of zeds.values())if(rides(z))z.car=-1;let in1=null;
  for(const c of cars)c.seats.forEach((id,n)=>{if(!id)return;if(id===net.id){in1=[c,n];return}if(isRider(id)){rideSeat(c,n,id);return}const m=mates.get(id);if(!m){if(net.host)freeSeat(id);return}m.car=c.i;m.seat=n;const p=seatAt(c,n);m.x=m.tx=p.x;m.z=m.tz=p.z;m.y=m.ty=p.y-.5;if(net.host&&m.st)freeSeat(id)});
  if(in1){const[c,n]=in1;if(me.car!==c.i||me.seat!==n){const first=me.car!==c.i;me.car=c.i;me.seat=n;me.cyaw=c.yaw;if(first){me.yaw=c.yaw;me.pitch=-.17;me.aim=false;fire=false;camD=3;closeBag()}if(!n){c.buf=[];c.play=null;me.fl=c.li;const L=lacks(c);if(L)log('It needs '+L)}else if(first)log('You are a passenger. Press C to change seat')}
    if(me.st){leaveCar(true);return}const p=seatAt(c,n);me.x=p.x;me.y=p.y-.5;me.z=p.z;me.vx=me.vz=me.vy=0;
    me.yaw+=c.yaw-me.cyaw;me.cyaw=c.yaw;if(n===0)me.face=c.yaw;const v=c.vx*Math.sin(c.yaw)+c.vz*Math.cos(c.yaw);
    if(performance.now()-(me.looked||0)>1300&&Math.abs(v)>2.5&&n===0){me.yaw=turn(me.yaw,c.yaw+(v<-2.5?0:0),dt*1.5);me.pitch=lerp(me.pitch,-.17,1-Math.exp(-dt*1.5))}c.li=n===0?(me.fl?1:0):c.li}
  else if(me.car>=0){me.car=-1;me.cd=.2}
  if(ui?.loot&&ui.loot.cid>=0){const c=cars[ui.loot.cid];if(!c||Math.hypot(c.x-me.x,c.z-me.z)>c.K.half+3)closeBag()}
  caStep(dt);engine(dt)}
// ---------- getting in and out ----------
function lacks(c){const L=[];if(!c.bat)L.push('a battery');const n=c.K.tyres-c.ty;if(n>0)L.push(n>1?n+' wheels':'1 wheel');if(c.fuel<=0)L.push('fuel');if(c.hp<=5)L.push('engine repairs');return L.length>1?L.slice(0,-1).join(', ')+' and '+L[L.length-1]:L[0]||''}
function nearCar(){near.car=null;near.carD=9;near.w=null;let bd=1.15;for(const c of cars){const dx=me.x-c.x,dz=me.z-c.z;if(stowed(c)||Math.abs(dx)+Math.abs(dz)>7||Math.abs(me.y-c.y)>1.6)continue;const s=Math.sin(c.yaw),k=Math.cos(c.yaw),lz=dx*s+dz*k,lx=dx*k-dz*s,K=c.K,ox=Math.abs(lx)-K.W/2,oz=Math.abs(lz)-K.half,d=Math.hypot(Math.max(0,ox),Math.max(0,oz));if(d<bd){bd=near.carD=d;near.car=c;near.part=oz>-.15&&Math.abs(lx)<K.W/2+.15?(lz>0?'hood':'trunk'):'door'}}
  const c=near.car;if(!c){near.alt=[];return}
  const K=c.K,s=Math.sin(c.yaw),k=Math.cos(c.yaw),dx=me.x-c.x,dz=me.z-c.z,lz=dx*s+dz*k,lx=dx*k-dz*s,F=c.m.filler,at=(x,z)=>Math.hypot(lx-x,lz-z),L=[];
  let w=-1,wd=.95;c.m.wheels.forEach((q,j)=>{const d=at(q.s*K.W/2,q.z);if(d<wd&&lx*q.s>K.W/2-.1){wd=d;w=j}});
  if(w>=0)L.push({part:'wheel',w,d:wd,can:tyreOn(c,w)?wheelAim():count('tyre')>0});
  const fd=at(F[0],F[2]);if(fd<.95&&lx<-K.W/2+.1)L.push({part:'cap',w:null,d:fd,can:count('fuel')>0&&c.fuel<K.tank-3});
  // F does what you are standing at when there is something to do there with what you carry; the rest is a scroll away
  const best=L.filter(o=>o.can).sort((a,b)=>a.d-b.d)[0],first={part:near.part,w:null};near.alt=[...L,first].filter(o=>o!==(best||first));
  if(best){near.part=best.part;near.w=best.w;near.alt=near.alt.map(o=>o===best?first:o)}}
function carSpotAt(c,part,w){const K=c.K,s=Math.sin(c.yaw),k=Math.cos(c.yaw),[x,y,z]=part==='wheel'?[c.m.wheels[w].s*K.W/2,K.rr+.35,c.m.wheels[w].z]:part==='cap'?[c.m.filler[0],c.m.filler[1]+.2,c.m.filler[2]]:[0,part==='door'?1.5:1.2,part==='hood'?K.half-.5:part==='trunk'?.5-K.half:0];return[c.x+k*x+s*z,c.y+y,c.z-s*x+k*z]}
// every car thing within reach, what F does by itself first (choose.js lets you scroll to the others)
function carActs(){const c=near.car;for(const o of[{part:near.part,w:near.w},...near.alt])act1('car',c.i+o.part+(o.w??''),near.carD,{car:c,part:o.part,w:o.w},...carSpotAt(c,o.part,o.w))}
function useCar(){const c=near.car;if(!c||carBusy())return;const p=near.part;if(p==='door'){if(Math.hypot(c.vx,c.vz)>4)return;if(npcD(c))return log('Somebody is sitting in it');return askCar({k:'carin',c:c.i})}
  if(c.seats[0]&&p!=='trunk')return log('The driver has to get out first');const take=k=>()=>{if(!count(k))return false;lose(k,1);return true};
  if(p==='wheel'){const w=near.w;if(!wheelFree(c,w))return;if(tyreOn(c,w))carDo(c,'xtyre',null,w);else if(count('tyre'))carDo(c,'tyre',take('tyre'),w);else log('You need a car wheel')}
  else if(p==='cap'){if(c.fuel>=c.K.tank-3)log('The tank is full');else if(count('fuel'))carDo(c,'fuel',take('fuel'));else log('You need a full fuel can')}
  else carOpen(c,p)}
function carTip(){const c=near.car,L=lacks(c),p=near.part;if(p==='hood')return'F: look under the bonnet'+(L?'. Needs '+L:'');if(p==='trunk')return'F: open the trunk';
  if(p==='wheel')return tyreOn(c,near.w)?'F: take this wheel off':count('tyre')?'F: put a wheel on here':'A wheel is missing here. Needs a car wheel';
  if(p==='cap'){const t=Math.floor(c.fuel)+' of '+c.K.tank+' L';return c.fuel>=c.K.tank-3?'Fuel cap. The tank is full, '+t:count('fuel')?'F: pour in a fuel can, '+t:'Fuel cap, '+t+'. Needs a fuel can'}
  const n=c.seats.filter(s=>!s).length;return npcD(c)?'Somebody is sitting in it':!n?'The car is full':(c.seats[0]?'F: get in with '+(mates.get(c.seats[0])?.n||'a friend'):'F: get in the '+c.K.n)+(L?'. Needs '+L:'')+(!c.seats[0]&&near.alt.some(o=>o.part==='wheel'&&tyreOn(c,o.w))?'. Look down to take this wheel off':'')}
function exitSpot(c,n){const K=c.K,s=Math.sin(c.yaw),k=Math.cos(c.yaw),[sx,,sz]=K.seats[n],q={};for(const[lx,lz]of[[K.half>2.5&&n>1?sx*.6:Math.sign(sx)*(K.W/2+.5),K.half>2.5&&n>1?-K.half-.6:sz+(K.half>2.5?-.08:n>1?-.48:-.36)],[-Math.sign(sx)*(K.W/2+.5),sz],[0,-K.half-.6],[0,K.half+.6],[K.W/2+.5,-K.half],[-K.W/2-.5,-K.half],[K.W/2+.5,K.half],[-K.W/2-.5,K.half]]){const x=c.x+k*lx+s*lz,z=c.z-s*lx+k*lz;q.x=x;q.z=z;push(q,.34,floorAt(x,z));if(Math.hypot(q.x-x,q.z-z)<.12)return[q.x,q.z]}return null}
function leaveCar(force){const c=cars[me.car];if(!c)return;const n=me.seat,p=exitSpot(c,n);if(!p&&!force){log('No room to get out here');return}const v=Math.hypot(c.vx,c.vz),e={k:'carout',c:c.i};if(!n)e.s=sample(c);
  if(net.host)hostCar(e,net.id);else{net.event(e);c.seats[n]=null;leaving=true;if(!n){c.rest=[c.x,c.z,c.yaw];c.src='rest';c.buf=[]}}
  const vx=c.vx,vz=c.vz;me.car=-1;me.fl=0;if(p){me.x=p[0];me.z=p[1]}me.y=height(me.x,me.z);me.vx=vx*.5;me.vz=vz*.5;me.face=me.yaw;camD=1;if(v>6.5&&!me.st){hurt((v-5)*3.2);if(v>11&&typeof breakLeg==='function')breakLeg()}}
function carMe(dt){                           // what you can do in a seat
  for(const k in near)near[k]=null;const c=cars[me.car];me.rv=null;if(me.seat===0){if(playing&&fire&&!fired){fired=true;if(performance.now()>horned&&c.bat){horned=performance.now()+500;askCar({k:'carhorn',c:c.i});if(!net.host)horn(c);act(net.id,'horn',c.i)}}return}
  me.face=me.aim||fire||me.cd>0?me.yaw:c.yaw;me.v=.6;if(playing&&fire&&!ui&&!carGetting(net.id)&&me.w&&(WEP[me.w].auto||!fired))carFree(me.car,attack)}
function carKey(e){                           // true when a key was used
  if(me.car<0||me.st)return false;me.bino=false;const c=cars[me.car];
  if(me.seat===0&&/^(Comma|Period|KeyJ|KeyK)$/.test(e.code)){if(e.repeat)return true;if(!c.bat){log('The car needs a battery');return true}const was=c.bl||c.hz;
    if(e.code==='KeyJ')c.hz^=1;else if(e.code==='KeyK'){c.hb^=1;if(c.hb)me.fl=c.li=1}else{const s=e.code==='Comma'?1:-1;c.bl=c.bl===s?0:s;c.turned=0}if(!was&&(c.bl||c.hz))c.bt=performance.now();sfx('dry',c.x,c.y+1,c.z,{v:.3});return true}
  if(e.code==='KeyB'){if(!e.repeat)carRadio();return true}if(e.code==='KeyF'){leaveCar();return true}if(e.code==='KeyC'){askCar({k:'carin',c:c.i,s:me.seat?undefined:sample(c)});return true}return me.seat===0&&(/^Digit|^KeyR$/.test(e.code))}
addEventListener('mousemove',e=>{if(playing&&!ui&&Math.abs(e.movementX)+Math.abs(e.movementY)>1)me.looked=performance.now()});

// ---------- what you see ----------
// hands on the wheel where it really is. Reversing, a car's driver puts an arm behind the other seat and looks back
const _wh=new THREE.Vector3(),_wp=new THREE.Vector3();
function driverPose(m,c,dt){const big=c.K.half>2.5,p=c.K.seats[0],r=big?.22:.17,turn_=clamp(c.m.sw.rotation.z,-.65,.65),sw=c.m.sw;
  const k=m.rvk=clamp((m.rvk||0)+(c.rv?dt:-dt)*2.2,0,1),e=smooth(k),free=!big&&!c.seats[1],bk=free?e:0;
  m.up.rotation.set(-.06,(big?.35:-.6)*e,0);m.head.rotation.set(.1,lerp(clamp(c.sr*.9,-.5,.5),big?1.25:-1.5,e),0);
  m.g.updateMatrixWorld(true);
  // nine and three o'clock: neither hand ever comes over to the other side
  for(const[S,q]of[['R',2.97],['L',.17]]){const t=S==='L'?lerp(q+turn_,.75,bk):q+turn_;
    const u=t-sw.rotation.z;_wh.set(Math.cos(u)*r,Math.sin(u)*r,-.065);sw.localToWorld(_wh);m.up.worldToLocal(_wh);
    if(S==='R'&&bk){_wp.set(p[0]-.66,p[1]+.57,p[2]-.17);c.m.body.localToWorld(_wp);m.up.worldToLocal(_wp);_wh.lerp(_wp,bk);_wh.y+=Math.sin(bk*3.1416)*.14}
    reach(m,S,_wh,S==='R'?-.75:.7,-.85,-.2);m[S+'h'].rotation.set(-.5,S==='R'?1.2:-1.2,0)}}
function sit(m,s,dt){                         // pose in a seat. Returns true when nothing else may move the arms
  const c=cars[s.car],n=s.seat,p=c.K.seats[n],dr=n===0;m.g.visible=true;walk(m,0,dt);c.m.body.getWorldPosition(m.g.position);c.m.body.getWorldQuaternion(m.g.quaternion);m.hips.position.set(...p);m.hips.rotation.set(-.08,0,0);m.up.rotation.set(-.06,0,0);m.head.rotation.set(.1,dr?clamp(c.sr*.9,-.5,.5):0,0);
  const up=c.K.half>2.5?0:.14;const big=c.K.half>2.5,rear=big&&n>1;for(const[a,b,q]of[['LR','LRk',-.1],['LL','LLk',.1]]){m[a].rotation.set(rear?-1.62:-1.42-up,0,q);m[b].rotation.set(rear?.8:big?1.25:.8,0,0)}for(const w of m.back)w.visible=false;for(const w of m.wm)w.visible=false;
  if(dr){driverPose(m,c,dt);return true}
  if(WEP[s.w].melee){m.R.rotation.set(-.55,0,-.12);m.L.rotation.set(-.55,0,.12);m.Re.rotation.set(-.75,0,.25);m.Le.rotation.set(-.75,0,-.25);return true}m.wm[s.w].visible=true;return false}
const sitTurn=(m,s)=>{const c=cars[s.car];if(!s.act)return;let d=(s.face-c.yaw)%6.28319;if(d>3.14159)d-=6.28319;if(d<-3.14159)d+=6.28319;m.up.rotation.y+=clamp(d,-2.3,2.3)*m.hold};
function carCam(dt){const c=cars[me.car];if(!c)return false;const aim=me.aim&&me.seat>0,f=fwd(),v=Math.hypot(c.vx,c.vz),up=c.K.cam[1],wd=aim?2.6:c.K.cam[0]+v*.07,hx=c.x,hy=c.y+up,hz=c.z;
  const free=carFree(c.i,()=>Math.max(.6,ray(hx,hy,hz,-f.x,-f.y,-f.z,wd+.3)-.3));camD=free<camD?free:lerp(camD,Math.min(free,wd),1-Math.exp(-dt*5));cam.position.set(hx-f.x*camD,hy-f.y*camD,hz-f.z*camD);cam.position.y=Math.max(cam.position.y,height(cam.position.x,cam.position.z)+.35);cam.rotation.set(me.pitch,me.yaw+Math.PI,0);joltCam();
  const nf=aim?44:62+Math.min(10,v*.5);if(Math.abs(nf-fov)>.05){fov=lerp(fov,nf,1-Math.exp(-dt*6));cam.fov=fov;cam.updateProjectionMatrix()}cam.updateMatrixWorld();
  const on=c.li&&c.bat,hi=on&&c.hb;torch.intensity=on?hi?lerp(5,13,nightK):9:0;torch.distance=hi?lerp(80,140,nightK):70;torch.angle=hi?.5:.62;if(on){torch.position.copy(cam.worldToLocal(c.g.localToWorld(_sv.set(0,c.K.ly+.35,c.K.front+.1))));torch.target.position.copy(cam.worldToLocal(c.g.localToWorld(_sv.set(0,c.K.ly-(hi?.3:1.5),c.K.front+(hi?30:12)))))}
  sky.position.copy(cam.position);torchOut=true;return true}
let torchOut=false;const torchBack=()=>{if(!torchOut)return;torchOut=false;torch.distance=38;torch.angle=.5;torch.position.set(.25,-.1,0);torch.target.position.set(0,0,-10)};
const dash=el('div');dash.id='dash';dash.hidden=true;dash.style.cssText='position:absolute;right:18px;bottom:18px;width:300px';const dashC=el('canvas');dashC.width=600;dashC.height=336;dashC.style.cssText='display:block;width:300px;height:168px';const dashT=el('div');dashT.style.cssText='font-size:15px;font-weight:700;text-align:right;margin-top:4px;color:#ff8b6e';dash.append(dashC,dashT);$('hud').append(dash);
document.querySelector('#pause .keys').insertAdjacentHTML('beforeend','<h4>Driving</h4>'+[['F','Get in or out'],['C','Change seat'],['W A S D','Drive'],['Space','Handbrake'],['','Horn','Left click'],['L','Car lights'],['K','High beam'],[', .','Blinker left and right'],['J','Hazard lights']].map(([k,s,w])=>`<b>${w||k.split(' ').map(q=>`<kbd>${q}</kbd>`).join(' ')}</b><span>${s}</span>`).join(''));
function carHud(){const c=cars[me.car],dr=c&&me.seat===0;dash.hidden=!c||me.st>0;$('gun').style.visibility=dr?'hidden':'';if(dr||(c&&WEP[me.w].melee))$('cross').style.opacity=0;if(!c)return;dash.style.bottom=dr?'18px':'118px';carGauges(c);const L=lacks(c);txt(dashT,L?'Needs '+L:'')}
// one panel: a speedometer with the number in the middle, fuel and engine as bars, and the little lamps along the top
function carGauges(c){const g=dashC.getContext('2d'),bat=!!c.bat,b=blinkOn(c),v=kmh(c);g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,300,168);g.lineCap='round';g.textBaseline='alphabetic';
  const box=(x,y,w,h,r,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();g.fill()},text=(t,x,y,px,col,al='center')=>{g.fillStyle=col;g.font='800 '+px+'px system-ui,sans-serif';g.textAlign=al;g.fillText(t,x,y)};
  box(0,0,300,168,16,'rgba(14,17,20,.66)');g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=1;g.beginPath();g.moveTo(14,38);g.lineTo(286,38);g.stroke();
  // the lamps
  const off='rgba(255,255,255,.16)',arrow=(x,d,on)=>{g.fillStyle=on?'#3ee06a':off;g.beginPath();g.moveTo(x+d*10,20);g.lineTo(x,11);g.lineTo(x,16);g.lineTo(x-d*9,16);g.lineTo(x-d*9,24);g.lineTo(x,24);g.lineTo(x,29);g.closePath();g.fill()};
  arrow(28,-1,b&&(c.hz||c.bl>0));arrow(272,1,b&&(c.hz||c.bl<0));
  const li=bat&&c.li,hi=li&&c.hb,lc=hi?'#4a9cff':li?'#6fe08a':off;g.fillStyle=lc;g.beginPath();g.arc(96,20,8,-1.5708,1.5708);g.fill();g.strokeStyle=lc;g.lineWidth=2.4;for(let k=-1;k<2;k++){g.beginPath();g.moveTo(79,20+k*5.5+(hi?0:2));g.lineTo(90,20+k*5.5-(hi?0:1));g.stroke()}
  g.strokeStyle=bat&&c.br?'#ff5a46':off;g.lineWidth=2.4;g.beginPath();g.arc(150,20,7,0,6.2832);g.stroke();for(const d of[-1,1]){g.beginPath();g.arc(150,20,11.5,(d>0?0:3.1416)-.8,(d>0?0:3.1416)+.8);g.stroke()}text('!',150,24.5,12,bat&&c.br?'#ff5a46':off);
  text('R',204,26,17,bat&&c.rv?'#ffffff':off);
  // the speedometer
  const x=82,y=106,r=52,a0=2.356,sw=4.712,top=c.K.half>2.5?80:100,u=clamp(v/top,0,1);g.lineWidth=9;g.strokeStyle='rgba(255,255,255,.13)';g.beginPath();g.arc(x,y,r,a0,a0+sw);g.stroke();
  if(u>.005){g.strokeStyle=u>.8?'#ff6a4a':'#f0a33c';g.beginPath();g.arc(x,y,r,a0,a0+sw*u);g.stroke()}
  g.lineWidth=1.5;g.strokeStyle='rgba(255,255,255,.4)';for(let i=0;i<=10;i++){const a=a0+i*sw/10;g.beginPath();g.moveTo(x+Math.cos(a)*(r-10),y+Math.sin(a)*(r-10));g.lineTo(x+Math.cos(a)*(r-(i%5?13:16)),y+Math.sin(a)*(r-(i%5?13:16)));g.stroke()}
  text(v,x,y+9,30,'#fff');text('km/h',x,y+25,11,'rgba(255,255,255,.65)');text(c.rv?'R':v<1?'N':'D',x,y+46,13,c.rv?'#fff':'rgba(255,255,255,.65)');
  // fuel and engine
  const bar=(y,name,val,frac,low)=>{text(name,160,y,11,'rgba(255,255,255,.65)','left');text(bat?val:'',282,y,13,low?'#ff8b6e':'#fff','right');box(160,y+7,122,8,4,'rgba(255,255,255,.13)');const w=122*clamp(bat?frac:0,0,1);if(w>1)box(160,y+7,Math.max(8,w),8,4,low?'#ff6a4a':'#f0e4c0')};
  bar(70,'FUEL',Math.ceil(c.fuel)+' / '+c.K.tank+' L',c.fuel/c.K.tank,c.fuel<5);bar(116,'ENGINE',Math.round(c.hp)+'%',c.hp/100,c.hp<25);
  text(c.K.n.toUpperCase(),282,156,10,'rgba(255,255,255,.4)','right')}
// the bonnet: what is fitted and what you can do about it
function carRows(L){const c=cars[L.cid],K=c.K,row=(ic,t,s,...B)=>{const d=el('div','rec'),m=el('img'),q=el('div');m.src=icons[ic];m.alt='';q.append(el('b','',t),el('span','',s));d.append(m,q,...B);return d},have=k=>'You have '+count(k),use=(k,n,p)=>()=>{if(count(k)<n)return;carDo(c,p,()=>{if(count(k)<n)return false;lose(k,n);return true})},off=p=>()=>carDo(c,p);
  return[row('battery',c.bat?'Battery fitted':'No battery',c.bat?'Lights, horn and engine work':have('battery'),c.bat?btn('Take out',off('xbat')):btn('Fit',use('battery',1,'bat'),!count('battery'))),
    row('tyre','Wheels: '+c.ty+' of '+K.tyres,c.ty<K.tyres?'Stand where one is missing to put it on. '+have('tyre'):'Stand at a wheel to take it off'),
    row('fuel','Fuel: '+Math.ceil(c.fuel)+' of '+K.tank+' litres',atPump(c)?'Use the gas station pump':'Pour in a can at the fuel cap. '+have('fuel')),
    row('scrap','Engine: '+Math.round(c.hp)+'%',carWorn(c)?'2 scrap. '+DENT_TELL:'Needs 2 scrap. '+have('scrap'),btn('Repair',use('scrap',2,'hp'),count('scrap')<2||c.hp>=100&&!carWorn(c)))]}
