setTimeout(()=>{
const $=i=>document.getElementById(i),txt=(e,t)=>{if(e.textContent!==t)e.textContent=t},rand=(a,b)=>a+Math.random()*(b-a),F=v=>Number.isFinite(v)?v:0,r1=v=>Math.round(v*100)/100;
const save=(k,v)=>{try{if(v===undefined)return localStorage.getItem('gf-'+k);localStorage.setItem('gf-'+k,v)}catch{return null}};
// ---------- renderer ----------
const ren=new THREE.WebGLRenderer({canvas:$('c'),antialias:!(save('gfx')==='lowest'||save('gfx')!=='high'&&+save('gfauto')>3),powerPreference:'high-performance'});
ren.outputEncoding=THREE.sRGBEncoding;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.02;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(62,1,.14,1100);cam.rotation.order='YXZ';scene.add(cam);
scene.fog=new THREE.Fog(0xffffff,40,190);
MAT=grainy({nosnow:1});packed.mat=grainy({},true);packed.glass=grainy({side:THREE.FrontSide});packed.half=ren.capabilities.isWebGL2;CMAT=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});CMAT.shadowSide=THREE.DoubleSide;SMAT=CMAT.clone();SMAT.color.setScalar(.68);
const hemi=new THREE.HemisphereLight(0xffffff,0x7c7a58,.6),sun=new THREE.DirectionalLight(0xffffff,1);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-42,right:42,top:42,bottom:-42,near:1,far:190});sun.shadow.bias=-.0024;sun.shadow.normalBias=.09;
scene.add(hemi,sun,sun.target);
const torch=new THREE.SpotLight(0xfff0cc,0,38,.5,.5,1.2);cam.add(torch,torch.target);torch.position.set(.25,-.1,0);torch.target.position.set(0,0,-10);
const skyU={a:{value:new THREE.Color()},b:{value:new THREE.Color()},s:{value:new THREE.Vector3()},l:{value:new THREE.Color()},k:{value:1},t:{value:0},w:{value:0},hz:{value:0},uSnow:SNOW};
const sky=new THREE.Mesh(new THREE.SphereGeometry(900,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,toneMapped:false,uniforms:skyU,
  vertexShader:'varying vec3 v;void main(){v=normalize(position);vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader:`varying vec3 v;uniform vec3 a,b,s,l;uniform float k,t,w;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float f4(vec2 p){float r=0.,m=.5;for(int i=0;i<5;i++){r+=n(p)*m;p=p*2.03+7.1;m*=.5;}return r;}
  void main(){vec3 d=normalize(v);float y=max(d.y,0.);vec3 c=mix(b,a,smoothstep(0.,.5,y));float q=max(dot(d,s),0.);c+=l*(pow(q,10.)*.22+pow(q,90.)*.35)*k;
    if(d.y>.01){vec2 p=d.xz/(y+.16)*1.15+t*.004;float m=f4(p),e=f4(p+s.xz*.16);float cv=smoothstep(.47,.66,m)*smoothstep(.02,.16,y);float lit=clamp(.62+(m-e)*3.2,0.,1.);vec3 cc=mix(b*.72+.03,mix(vec3(1.),l,.35)*(.25+.75*k)+b*.1*(1.-k),lit);c=mix(c,cc,cv*(.35+.55*k));}
    c=mix(c,vec3(1.,.97,.88),smoothstep(.9991,.9995,q)*k);
    if(k<.5&&d.y>.05){vec2 g=floor(d.xz/(y+.3)*170.);c+=step(.9965,h(g))*(.5-k)*1.1*smoothstep(.05,.3,y);}c=mix(c,mix(b,a,smoothstep(0.,.5,y))*(.9+.25*f4(d.xz/(y+.25)*.9+t*.01)),w);gl_FragColor=vec4(c,1.);}`}));
sky.renderOrder=10;
// snow-capped mountains on the horizon, hazed with the sky colour. They go with the camera and lie behind everything, so they are never inside the map
const peaks=(()=>{const p=[],N=[],C=[],put=(...t)=>{const[a,b,c]=t,u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]];let n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];const l=Math.hypot(...n)*(n[1]<0?-1:1);n=n.map(v=>v/l);const my=(a[1]+b[1]+c[1])/3,sn=my>105+hash(a[0],b[2])*45&&n[1]>.2,k=sn?[.92,.95,1]:n[1]>.62&&my<60?[.2,.26,.17]:[.3,.32,.34];for(const v of t){p.push(...v);N.push(...n);C.push(...k)}};
  for(const[R0,step,hi,seed]of[[330,46,105,3],[520,70,235,11]]){const A=112,rows=5,P=(i,j)=>{const a=((i%A)+(j%2)*.5)/A*6.2832,r=R0+j*step+hash(i%A+seed,j)*step*.5,rg=.45+.55*smooth((vn(Math.cos(a)*3.2+seed,Math.sin(a)*3.2+seed)-.2)*1.7),pk=[-.06,.34,.72,1,.6,.1][j];return[Math.cos(a)*r,-12+hi*rg*pk*(.72+hash(i%A,j+seed)*.5),Math.sin(a)*r]};
    for(let j=0;j<rows;j++)for(let i=0;i<A;i++){const a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),d=P(i,j+1);if(j%2){put(a,b,c);put(a,c,d)}else{put(a,b,d);put(b,c,d)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexColors:true,fog:false,toneMapped:false,uniforms:skyU,vertexShader:'varying vec3 n,c,w;void main(){n=normal;c=color;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*(.9998+.00018*min(1.,length(position.xz)/900.));}',
    fragmentShader:'varying vec3 n,c,w;uniform vec3 a,b,s,l;uniform float k,hz,uSnow;void main(){float d=max(dot(normalize(n),s),0.);vec3 o=mix(c,vec3(.9,.93,.98),uSnow*smoothstep(.1,.5,abs(normalize(n).y)))*(a*.55+b*.25+l*d*.95*k);float r=length(w.xz),z=clamp(.38+(r-330.)/900.,0.,.72)+(1.-smoothstep(0.,95.,w.y))*.5;gl_FragColor=vec4(mix(o,b,clamp(max(z,hz),0.,1.)),1.);}'}));m.frustumCulled=false;return m})();
scene.add(peaks);
sky.frustumCulled=false;scene.add(sky);
buildWorld(scene,MAT);buildDetails(scene,MAT);
//#include speed.js

// ---------- day and night: 1 game hour is 20 seconds ----------
const C=h=>new THREE.Color(h),K={dt:C('#6a95ba'),db:C('#ccd4d1'),st:C('#5f76a6'),sb:C('#efb27a'),nt:C('#070d18'),nb:C('#16212e')};
const hourOf=t=>(8+t/20)%24,dayOf=t=>1+Math.floor((8+t/20)/24);
let nightK=0;
function light(hour,x,z){
  const e=hour>5&&hour<21?Math.sin((hour-5)/16*Math.PI):-.2,day=smooth(e/.35),dusk=smooth((e+.05)/.12)*(1-smooth((e-.12)/.4)),az=(hour-13)/16*Math.PI;
  nightK=1-smooth(e/.22);
  const u=skyU;u.a.value.copy(K.nt).lerp(K.st,dusk).lerp(K.dt,day);u.b.value.copy(K.nb).lerp(K.db,day).lerp(K.sb,dusk*.85);
  scene.fog.color.copy(u.b.value).lerp(K.st,.12*day).convertSRGBToLinear().multiplyScalar(lerp(.8,.62,day));scene.fog.near=lerp(22,6,nightK);scene.fog.far=lerp(240,95,nightK);
  const el=Math.max(.2,e*.8),dir=nightK>.9?new THREE.Vector3(.5,.7,.35):new THREE.Vector3(Math.sin(az)*Math.cos(el),Math.sin(el),.5*Math.cos(el));dir.normalize();
  u.s.value.copy(dir);u.k.value=1-nightK;u.l.value.set('#ffe9c4').lerp(C('#ff9d58'),dusk);
  sun.color.set('#ffe6bd').lerp(C('#ff9450'),dusk).lerp(C('#7f9fd0'),nightK).convertSRGBToLinear();sun.intensity=lerp(lerp(1.4,2.5,day),.34,nightK);
  hemi.color.set('#a9c6e6').lerp(C('#54709a'),nightK).convertSRGBToLinear();hemi.groundColor.set('#6e6a48').lerp(C('#1a2024'),nightK).convertSRGBToLinear();hemi.intensity=lerp(1.1,.62,nightK);
  x=Math.round(x);z=Math.round(z);const y=height(x,z);sun.target.position.set(x,y,z);sun.position.set(x+dir.x*95,y+dir.y*95,z+dir.z*95);
}

//#include sound.js
//#include samples.js
//#include gear.js
//#include throwables.js
//#include locks.js
//#include building.js
//#include valuables.js

// ---------- state ----------
let mode='menu',playing=false,nolock=false,hadLock=false,name=save('name')||'Survivor';
let g={t:0,k:{}};const zeds=new Map(),mates=new Map();   // mates: the other players
const SPAWN=[[-3,14],[3,-14],[-66,3],[66,-3],[3,76],[-70,-7]];
const bareHands=()=>{const h=none();h[0]=1;return h};      // you start with no weapon at all
const me={hj:{},x:0,y:0,z:0,vy:0,v:0,face:0,yaw:0,pitch:-.05,hp:100,stam:100,st:0,bleed:0,w:0,have:bareHands(),mag:none(),mods:none(),xp:[0,0,0,0],cr:0,nz:0,items:[],cap:BAG0,food:80,water:80,starve:0,use:null,bags:[],cd:0,re:0,heal:0,sh:0,ml:0,swing:0,fl:0,rv:null,rvT:0,rev:0,recoil:0,aim:false,hurt:0};
// ammo and bandages live in the backpack; me.ammo[2] and me.band read and change what is in there
const count=k=>me.items.reduce((s,i)=>s+(i.k===k?i.n:0),0);
function give(k,n){const d=ITEMS[k],mx=d.max||1;for(const i of me.items)if(i.k===k&&i.n<mx&&n>0){const a=Math.min(n,mx-i.n);i.n+=a;n-=a}while(n>0&&me.items.length<room()){const a=Math.min(n,mx);me.items.push({k,n:a});n-=a}bagDirty=true;return n}
function lose(k,n){while(n>0){let b=null;for(const i of me.items)if(i.k===k&&(!b||i.n<=b.n))b=i;if(!b)break;const a=Math.min(n,b.n);b.n-=a;n-=a;if(!b.n)me.items.splice(me.items.indexOf(b),1)}bagDirty=true}
// skills: shooting, melee, carrying, first aid. They grow with use and survive death
const SKN=['Shooting','Melee','Carrying','First aid'],lvAt=l=>25*l*(l+1),level=i=>{let l=0;while(l<10&&me.xp[i]>=lvAt(l+1))l++;return l},room=()=>me.cap+(level(2)>>1)+wearSum(me.wear,'pk');
function learn(i,n){const a=level(i);me.xp[i]=Math.min(3000,me.xp[i]+n);const b=level(i);if(b>a){log(SKN[i]+' is now level '+b);sfx('level');bagDirty=true}}
const setCount=(k,v)=>{const d=v-count(k);d>0?give(k,d):lose(k,-d)};
let bagDirty=true;me.ammo=none();for(const a of[1,2,3,6,7,8,9])Object.defineProperty(me.ammo,a,{enumerable:true,get:()=>count(AMK[a]),set:v=>setCount(AMK[a],v)});Object.defineProperty(me,'band',{get:()=>count('band'),set:v=>setCount('band',v)});
const weak=()=>me.food<20||me.water<20||me.warm<30||me.sick>45;
const mine={m:null,ws:null};
function outfit(c,w,lk){const m=playerModel(c,w,lk);
  m.wm=WEP.map((W,i)=>{const w=weaponModel(i);w.visible=false;if(W.fit)addParts(w,i);m.up.add(w);return w});
  m.back=[AXE,2,3,6,7,8,9,5,10,11,12].map(i=>{const w=weaponModel(i);w.visible=false;m.up.add(w);if(i===AXE||i===11||i===12){w.position.set(.225,.22,-.25);w.rotation.set(.08,Math.PI,-.16)}else if(i===5||i===10){w.position.set(-.235,.2,-.24);w.rotation.set(.1,0,.2)}else{const f=i===3||i===6||i===7;w.position.set(f?-.17:-.04,f?.22:.2,f?-.33:-.385);w.rotation.set(-Math.PI/2,Math.PI/2,f?.12:-.42,'ZYX');w.sp=f?1:2}if(WEP[i].melee)w.sp=i===5||i===10?4:3;w.i=i;return w});packHang(m,w);scene.add(m.g);return m}
let bornAt=0;
function fresh(near){bornAt=performance.now();
  Object.assign(me,{hp:100,stam:100,st:0,bleed:0,w:0,have:bareHands(),mag:none(),mods:none(),cr:0,items:[{k:'band',n:2},{k:'beans',n:1},{k:'water',n:1}],cap:BAG0,food:80,water:80,starve:0,use:null,cd:0,re:0,heal:0,vy:0,rv:null,swing:0});freshBody();bgKit();bagDirty=true;place(near)}
function place(near){
  if(hm.h&&(!near||![...mates.values()].some(m=>m.st===0)||[...mates.values()].some(m=>m.st===0&&inHome(m.x,m.z,25)))){const q=homeSpot();me.x=q[0];me.z=q[1];me.y=height(me.x,me.z);me.yaw=me.face=Math.atan2(hm.h.x-me.x,hm.h.z-me.z);me.pitch=-.05;return}
  let p=SPAWN[Math.random()*SPAWN.length|0];const pal=[...mates.values()].find(m=>m.st===0);
  if(near&&pal)for(let i=0;i<60;i++){const a=rand(0,6.28),d=rand(14,30),x=pal.x+Math.cos(a)*d,z=pal.z+Math.sin(a)*d;if(Math.abs(x)<LIM-18&&Math.abs(z)<LIM-18&&inFree(x,z)&&![...zeds.values()].some(q=>q.st!==3&&Math.hypot(q.x-x,q.z-z)<12)){p=[x,z];break}}
  me.x=p[0]+rand(-1,1);me.z=p[1]+rand(-1,1);me.y=height(me.x,me.z);me.yaw=me.face=Math.atan2(-me.x,-me.z);me.pitch=-.05;
}

//#include climb.js
//#include areas.js
// ---------- zombies (run by the host) ----------
const TYPES=[{hp:70,v:2.5,idle:.7,d:10,r:.42,s:1},{hp:50,v:5.1,idle:1,d:8,r:.4,s:.96},{hp:300,v:2.1,idle:.6,d:28,r:.62,s:1.22},
  {hp:60,v:2.3,idle:.8,d:7,r:.4,s:1.02},{hp:60,v:1.5,idle:.35,d:13,r:.5,s:1,low:1},{hp:170,v:2.2,idle:.6,d:14,r:.45,s:1.05}];   // screamer, crawler, armoured
// which zombie comes next: the special ones show up from day 2 and get more common
// at the army's places most of them were soldiers. A plain zombie wears uniform when its number is 4 past a multiple of 8 (ZLOOK), so a soldier takes the next such number
const ARMY=PLACES.filter(p=>['Fort Garrick','Army camp','Helicopter crash','Lost convoy'].includes(p.n)),armyAt=(x,z)=>ARMY.reduce((b,p)=>Math.max(b,1-smooth((Math.hypot(x-p.x,z-p.z)-p.r-15)/45)),0);
function pickType(x,z){const d=dayOf(g.t),q=Math.random(),a=armyAt(x,z)*Math.random();if(a>.35){if(d>1&&Math.random()<.15)return 5;while(zid%8!==4)zid++;return 0}
  const s=d<2?0:Math.min(.16,.05+d*.012);if(q<s*.3)return 3;if(q<s*.7)return 4;if(q<s)return 5;const r=Math.random();return r<.04+Math.min(.08,d*.012)?2:r<(nightK>.5?.3:.12)+.04?1:0}
let zid=1,spawnT=0,flowT=0;const flows=new Map();
const FW=80;const fq=new Int32Array(FW*FW);
function flow(p){                             // steps to player p from everywhere around. Closed doors and windows of the home cost extra
  const x0=Math.floor(p.x)-FW/2,z0=Math.floor(p.z)-FW/2,d=flows.get(p.id)?.d||new Uint16Array(FW*FW);d.fill(65535);
  let h=0,t=0;const s=FW/2*FW+FW/2,wait=[];d[s]=0;fq[t++]=s;
  while(h<t||wait.length){let i;if(wait.length&&(h>=t||wait[0][0]<=d[fq[h]])){const w=wait.shift();i=w[1];if(d[i]!==65535)continue;d[i]=w[0]}else i=fq[h++];
    const v=d[i]+1,cx=i%FW,cz=i/FW|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=cx+a,z=cz+b;if(x<0||z<0||x>=FW||z>=FW)continue;const j=z*FW+x;if(d[j]!==65535)continue;const wx=x0+x+HALF,wz=z0+z+HALF,G=wx<0||wz<0||wx>=HALF*2||wz>=HALF*2?0:gate[wz*HALF*2+wx];
      if(G){const c=gateC[G-1];if(c){const w=[v+c,j];let k=wait.length;while(k&&wait[k-1][0]>w[0])k--;wait.splice(k,0,w);continue}}else if(!inFree(x0+x,z0+z))continue;d[j]=v;fq[t++]=j}}
  flows.set(p.id,{x0,z0,d});
}
// is there a wall on the way to (X,Z)? w: half the width of the one who walks
function walledOff(z,X,Z,w){const n=Math.ceil(Math.hypot(X-z.x,Z-z.z)/.2);for(let i=1;i<=n;i++){const x=lerp(z.x,X,i/n),y=lerp(z.z,Z,i/n);if(grid[loftKey(x,y)].some(o=>!o.off&&!o.r&&o.y0<z.y+1.4&&o.y1>z.y+.5&&x>o.x0-w&&x<o.x1+w&&y>o.z0-w&&y<o.z1+w))return true}return false}
function route(z,p){                          // next step towards player p, around walls and through doors
  const f=flows.get(p.id),dx=p.x-z.x,dz=p.z-z.z,l=Math.hypot(dx,dz)||1,straight=[dx/l,dz/l];if(!f)return straight;
  let cx=Math.floor(z.x)-f.x0,cz=Math.floor(z.z)-f.z0;const at=(x,y)=>x<0||y<0||x>=FW||y>=FW?65535:f.d[y*FW+x];
  let best=at(cx,cz);if(l<1.6&&best<4)return straight;
  const tight=best===65535,stairs=towerAt(z.x,z.z);for(let k=0;k<(tight?1:3);k++){let bx=cx,bz=cz;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b)continue;if(a&&b&&(at(cx+a,cz)===65535||at(cx,cz+b)===65535))continue;const v=at(cx+a,cz+b);if(v<best&&!(tight&&stairs&&walledOff(z,f.x0+cx+a+.5,f.z0+cz+b+.5,0))){best=v;bx=cx+a;bz=cz+b}}if(bx===cx&&bz===cz||k&&stairs&&walledOff(z,f.x0+bx+.5,f.z0+bz+.5,.25))break;cx=bx;cz=bz}
  if(best===65535)return straight;const ax=f.x0+cx+.5-z.x,az=f.z0+cz+.5-z.z,m=Math.hypot(ax,az);return m<.05?straight:[ax/m,az/m];
}
const everyone=()=>[{id:net.id,x:me.x,y:me.y,z:me.z,st:me.st,sh:me.sh,w:me.w,safe:me.safe,bed:me.bed,cr:me.cr,pr:me.pr,nz:me.nz,car:me.car,v:me.v,wear:me.wear,ln:me.ln,vl:me.vl,tf:me.yaw,re:me.re>0,hp:me.hp},...mates.values()];
function addZed(x,z,t){const T=TYPES[t];zeds.set(zid,{id:zid,t,x,z,y:height(x,z),yaw:rand(0,6.28),hp:T.hp,st:0,k:0,tg:null,at:0,kx:0,kz:0,stg:0,wa:rand(0,6),wt:0,v:0});zid++}
function hitZed(i,d,kx,kz,by,hd,kind,part){
  const z=zeds.get(i);if(!z||z.st===3)return;if(z.t===OX)return hitOx(z,d,kx,kz,by,hd,kind,part);z.hp-=z.t===5?d*(hd?.6:.5):d;z.hit=1;hitWith(z,d,kx,kz,kind,part);z.kx+=kx;z.kz+=kz;z.stg=z.t===2?.08:.28;if(by!=='zed'&&by!=='bandit'){z.tg=by;z.al=Math.max(8,z.al||0);z.pal=0;z.shot=1}
  if(z.hp<=0&&!goesDown(z,by,hd,kind)){z.st=3;z.dt=0;z.dx=clamp(kx,-14,14);z.dz=clamp(kz,-14,14);z.hd=hd?1:0;g.k[by]=(g.k[by]||0)+1}
}
function simZeds(dt){
  for(const z of zeds.values()){z.px=z.x;z.pz=z.z}
  const pl=everyone(),up=pl.filter(p=>p.st===0&&!p.safe&&!inPost(p.x,p.z));
  flowT-=dt;if(flowT<0){flowT=.35;gateCosts();for(const p of up)flow(p);for(const id of flows.keys())if(!up.some(p=>p.id===id))flows.delete(id)}
  hearing(dt,pl);const gunmen=bandits();
  simHorde(dt,up);simSleep(dt,pl);simPower(dt);
  spawnT-=dt;simOutposts(dt,pl,up);const alive=[...zeds.values()].filter(z=>z.st!==3&&!TYPES[z.t].gun).length,want=wantZeds(pl);
  if(spawnT<0&&alive<want&&!hordeOn.on){spawnT=.6;spawnZeds(1,32,76,pl)}areaNews(dt,up);
  simJobs(dt,pl,up);
  for(const z of zeds.values()){
    const T=TYPES[z.t];if(z.st===3){if(!z.cnt){z.cnt=1;areaKill(z)}if(T.gun&&!z.bd){z.bd=1;banditDied(z)}if(z.j&&!z.jd){z.jd=1;jobKill(z)}z.dt+=dt;if(z.dt>2.5){if(!corpses.has(z.id))fell(z);zeds.delete(z.id)}continue}
    let near=null,nd=1e9;for(const p of up){const d=Math.hypot(p.x-z.x,p.z-z.z);if(d<nd){nd=d;near=p}}
    if(!pl.some(p=>Math.hypot(p.x-z.x,p.z-z.z)<(z.ride?330:T.own?WFAR:95))){zeds.delete(z.id);continue}
    if(dogHold(z,T,dt))continue;if(T.boss){simOx(z,T,dt,pl,up);continue}if(T.own){simPerson(z,T,dt,up);continue}if(T.gun){simBandit(z,T,dt,banditUp(z,up));continue}
    let p=null;if(z.lure>0&&!(nd<3)){z.lure-=dt;z.tg=z.lx=undefined;z.al=z.pal=z.grace=z.bt=0;z.sees=false}else p=zedThink(z,T,dt,up,near,nd,gunmen);   // a noise lure has its ear
    if(!p||!(z.sees||z.grace||Math.hypot(p.x-z.x,p.z-z.z)<2.5))p=null;             // out of sight: it only has the last place
    if(p&&biteNear(z,p))p=null;                                                            // another survivor is closer than the player
    if(z.t===3){z.scr=(z.scr??rand(0,2))-dt;if(z.sc){z.sc-=dt;z.v=0;if(z.sc<=0){z.sc=0;z.st=1}else continue}else if(p&&nd<20&&z.scr<0){z.scr=14;z.sc=1.7;z.st=5;z.v=0;z.cl=null;for(const o of zeds.values())if(o.st===0&&!TYPES[o.t].gun&&Math.hypot(o.x-z.x,o.z-z.z)<45){o.tg=p.id;o.al=14;o.pal=0}if(zeds.size<44)spawnZeds(2,32,60,pl);continue}}
    let mx=0,mz=0,v=0;z.stg=Math.max(0,z.stg-dt);z.at=Math.max(0,z.at-dt);
    if(isDown(z)){z.st=1;z.op=null;z.sc=0;z.v=0;z.x+=z.kx*dt;z.z+=z.kz*dt;const kd=Math.exp(-7*dt);z.kx*=kd;z.kz*=kd;push(z,.32,z.y);z.y=standAt(z.x,z.z,z.y);continue}   // knocked off its feet
    if(z.cl){const c=z.cl;c.t+=dt/((z.t===1?.5:.8)+Math.hypot(c.X-c.x,c.Z-c.z)*.35);const q=Math.min(1,c.t);z.st=4;z.x=lerp(c.x,c.X,q);z.z=lerp(c.z,c.Z,q);z.yaw=turn(z.yaw,Math.atan2(c.X-c.x,c.Z-c.z),dt*8);z.v=0;if(q>=1){z.cl=null;z.st=1}continue}   // climbing through a window
    const seek=p?null:(z.bt?zedBite(z,T,dt):null)||zedSeek(z,T,dt);
    const atDoor=(o)=>{const sd=Math.sign((z.x-o.x)*o.nx+(z.z-o.z)*o.nz);
      if(shut(o)||paneIn(o)){z.st=2;z.at=1.15;z.done=0;z.op=o;v=0;z.yaw=turn(z.yaw,Math.atan2(-o.nx*sd,-o.nz*sd),.6)}
      else{const al=clamp((z.x-o.x)*o.ax+(z.z-o.z)*o.az,-o.w/2+.4,o.w/2-.4);if(![...zeds.values()].some(q=>q.cl&&q.cl.o===o)){const[X,Z]=sd>0?landing(o,al):[o.x+o.ax*al+o.nx*.6,o.z+o.az*al+o.nz*.6];z.cl={o,t:0,x:z.x,z:z.z,X,Z}}v=0}};
    if(z.st===2){if(z.car&&!z.op)z.yaw=turn(z.yaw,z.cy,dt*10);if(z.at<=.65&&!z.done){z.done=1;if(z.op){if(z.op.bd)buildHit(z.op,[5,4,18,3,3,7][z.t]);else if(z.op.h===hm.h){if(paneIn(z.op))smash(paneAt(z.op).k,z.tg);if(shut(z.op))opHit(z.op,[5,4,18,3,3,7][z.t])}}else z.k++}if(z.at<=0){z.st=1;z.op=null}}
    else if(p){const car=cars[p.car],q=car?carNear(car,z.x,z.z):p,d=Math.hypot(q.x-z.x,q.z-z.z),reach=car?.8*T.s:1.35*T.s+.1;      // someone in a car: it goes for the nearest bit of the car
      z.st=1;z.car=!!car;z.cy=Math.atan2(q.x-z.x,q.z-z.z);if(d<reach&&Math.abs(p.y-z.y)<1.6&&!z.stg&&(car?d<.05||carFree(p.car,()=>ray(z.x,z.y+1,z.z,(q.x-z.x)/d,0,(q.z-z.z)/d,d,false))>=d-.05:ray(z.x,z.y+1.3,z.z,(p.x-z.x)/(d||1),0,(p.z-z.z)/(d||1),d,false)>=d-.05)){z.st=2;z.at=1.15;z.done=0;z.op=null}
      else if(d>(car?.4:.9)||Math.abs(p.y-z.y)>1.5){[mx,mz]=climb(z,p,dt)||flank(z,p)||route(z,p);v=T.v*(nightK>.5?1.15:1);z.inv=null;const o=hm.h&&!z.stg?barrier(z,mx,mz):null;if(o)atDoor(o)}
      if(!v&&!z.op&&!z.cl)z.yaw=turn(z.yaw,Math.atan2(p.x-z.x,p.z-z.z),dt*6);
    }else if(seek){z.st=z.bt||z.grace?1:0;z.inv=null;if(seek.v){[mx,mz]=climb(z,{x:seek.x,z:seek.z,y:seek.y??z.ly??0},dt)||steer(z,seek.x,seek.z,dt);v=seek.v;const o=hm.h&&!z.stg?barrier(z,mx,mz):null;if(o)atDoor(o)}}
    else if(z.inv){z.st=0;const d=Math.hypot(z.inv.x-z.x,z.inv.z-z.z);z.inv.t-=dt;if(d<3||z.inv.t<0)z.inv=null;else{[mx,mz]=climb(z,{...z.inv,y:0},dt)||steer(z,z.inv.x,z.inv.z,dt);v=T.v*.55}}
    else{z.st=0;z.wt-=dt;if(z.sg&&upAt(z)&&z.wt<0)z.sg=null;if(z.wt<0){z.wt=rand(2,6);z.wa=Math.random()<.35?null:rand(0,6.28)}if(z.wa!==null){mx=Math.sin(z.wa);mz=Math.cos(z.wa);v=T.idle}}
    if(z.stg)v*=.15;v*=lameK(z);if(traps.size){v*=onSpikes(z,dt);if(z.st===3)continue}
    if(v)z.yaw=turn(z.yaw,Math.atan2(mx,mz),dt*5);
    for(const o of zeds.values())if(o!==z&&o.st!==3){const dx=z.x-o.x,dz=z.z-o.z,d=dx*dx+dz*dz;if(d<(isDown(o)?1.1:.7)&&d>0){const l=Math.sqrt(d);z.x+=dx/l*dt*1.3;z.z+=dz/l*dt*1.3}}
    if(v&&builds.size&&z.st!==2){const b=blocking(z,mx,mz);if(b){z.st=2;z.at=1.15;z.done=0;z.op=b;z.yaw=Math.atan2(mx,mz);v=0}}
    const ox=z.x,oz=z.z;z.x+=(mx*v+z.kx)*dt;z.z+=(mz*v+z.kz)*dt;const kk=Math.exp(-(stumbles(z)?3:7)*dt);z.kx*=kk;z.kz*=kk;push(z,.32,z.y);z.y=standAt(z.x,z.z,z.y);
    z.v=v?Math.hypot(z.x-ox,z.z-oz)/dt:0;if(z.st===0&&v&&z.v<v*.3)z.wt=0;
  }
  settle(dt,pl);
}
const turn=(a,b,k)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return a+clamp(d,-k,k)*Math.min(1,Math.abs(d)*3+.05)};

// ---------- network glue ----------
const pack=()=>({n:name,lk:me.lk,c:net.slot,p:[r1(me.x),r1(me.y),r1(me.z),r1(me.face),r1(me.pitch)],v:r1(me.v),w:me.w,st:me.st,hp:Math.ceil(me.hp),sh:me.sh,ml:me.ml,fl:me.fl,rv:me.rv,re:me.re>0?me.reK||1:0,rn:me.re>0?me.reN||0:0,fi:me.fill?[me.fill.w,me.fill.n]:0,ad:me.ads&&me.aim?1:0,bl:Math.ceil(me.bleed),sf:me.safe?1:0,a:me.act?1:0,hv:me.hv||0,se:me.se?1:0,bd:me.bed?1:0,cr:me.cr?1:0,pr:me.pr?1:0,sl:me.sl?1:0,sw:me.sw?1:0,bo:booPack(),ln:r1(me.ln||0),kd:r1(me.kd||0),cv:me.cv?r1(Math.atan2(me.cv.nx,me.cv.nz))+10:0,cu:r1(me.cu||0),nz:me.nz,md:me.mods[me.w]||0,job:me.job||0,uk:me.use?.k||0,tk:thk,lo:me.lock||0,bn:me.bino?1:0,ld:me.lad?1:0,vl:vltPack(),mp:mapOn?1:0,rd:me.rd||0,hl:me.hl?[me.hl.id,me.hl.k]:0,hj:[me.hj.pn|0,me.hj.pc|0,me.hj.pp|0],gs:[me.gn||0,me.gk||''],fs:me.fi?[me.fi.ph,r1(me.fi.x),r1(me.fi.z)]:0,...bodyPack(),...carPack()});
function takeState(id,s){
  if(!s||!Array.isArray(s.p))return;let m=mates.get(id);if(!m){m={id,x:F(s.p[0]),y:F(s.p[1]),z:F(s.p[2]),face:F(s.p[3]),sh:F(s.sh),ml:F(s.ml),swing:0};mates.set(id,m)}
  m.n=clean(s.n);m.tx=clamp(F(s.p[0]),-HALF,HALF);m.ty=clamp(F(s.p[1]),-5,60);m.tz=clamp(F(s.p[2]),-HALF,HALF);m.tf=F(s.p[3]);m.pitch=clamp(F(s.p[4]),-1.5,1.5);m.v=F(s.v);m.w=clamp(F(s.w)|0,0,NW-1);m.cr=!!s.cr;m.pr=s.pr?1:0;m.sl=s.sl?1:0;m.sw=s.sw?1:0;booTake(m,s.bo);m.ln=clamp(F(s.ln),-1,1);m.kd=clamp(F(s.kd),-2,2);m.cu=clamp(F(s.cu),0,.15);{const q=F(s.cv);m.cv=q>5?{nx:Math.sin(q-10),nz:Math.cos(q-10)}:null}m.nz=clamp(F(s.nz),0,90);m.md=F(s.md)&511;m.job=F(s.job)|0;m.uk=Object.hasOwn(ITEMS,s.uk)?s.uk:null;m.bino=!!s.bn;m.ld=!!s.ld;vltTake(m,s.vl);m.ads=!!s.ad;m.mp=!!s.mp;m.rd=RDID.has(s.rd)?s.rd:0;m.hl=okHaul(s.hl);m.tk=THR.includes(s.tk)?s.tk:'grenade';m.lock=Array.isArray(s.lo)&&s.lo.length===7?s.lo.map(F):null;m.gn=F(s.gs?.[0]);{const h=m.hj??={pn:undefined},n=F(s.hj?.[0])|0;if(n&&n!==h.pn){Object.assign(h,{pn:n,pc:clamp(F(s.hj[1])|0,0,639),pp:clamp(F(s.hj[2])|0,0,5),pt0:performance.now()})}}m.fi=Array.isArray(s.fs)?[clamp(F(s.fs[0])|0,1,4),clamp(F(s.fs[1]),-HALF,HALF),clamp(F(s.fs[2]),-HALF,HALF)]:null;m.gk=Object.hasOwn(GEST,s.gs?.[1])?s.gs[1]:'';m.hp=F(s.hp);m.fl=!!s.fl;m.rv=s.rv||null;m.bl=F(s.bl);m.safe=!!s.sf;m.act=!!s.a;m.se=!!s.se;m.bed=!!s.bd;m.hv=F(s.hv);m.re=!!s.re;m.reK=clamp(F(s.re),.1,1);m.reN=clamp(F(s.rn)|0,0,99);m.fill=Array.isArray(s.fi)?{w:clamp(F(s.fi[0])|0,0,NW-1),n:clamp(F(s.fi[1])|0,0,99)}:null;
  const c=clamp(F(s.c)|0,0,3);const lk=okLook(s.lk),lkey=String(lk);if(c!==m.c||lkey!==m.lkey){if(m.m)scene.remove(m.m.g);m.c=c;m.lk=lk;m.lkey=lkey;m.m=outfit(c,undefined,lk)}mateBody(m,s);
  const st=F(s.st);if(st===1&&m.st===0)log(m.n+' is down');m.st=st;
  if(s.sh!==m.sh){if(F(s.sh)>m.sh)carFree(m.car,()=>mateShot(m));m.sh=F(s.sh)}if(s.ml!==m.ml){m.swing=1;m.ml=F(s.ml)}m.raw=s;carTake(id,s);
}
function mateGone(id){const m=mates.get(id);if(!m)return;scene.remove(m.m.g);mates.delete(id);delete g.k[id];log(m.n+' left')}
// what goes out: everybody, and the zombies that moved or changed in the last moment. The rest take turns, each at least once a second.
// i: all the zombies there are, sent when that changes and twice a second; whoever isn't on it is gone
let thinP=new Map(),thinMe=new Thin(),zSeen=new Map(),zIds='',zIdsT=0,zIdsAt=0;
function thinAll(){thinP=new Map();thinMe=new Thin();zSeen=new Map();zIds=''}
function thinZeds(now){const z=[],h=[],ids=[];for(const q of zeds.values()){ids.push(q.id);const up=upAt(q)?Math.round(q.y*10):0,
      a=[q.id,q.t,Math.round(q.x*10),Math.round(q.z*10),Math.round(q.yaw*10),q.st,q.k,Math.round(q.v*10),...(q.st===3?[r1(q.dx),r1(q.dz),q.hd]:q.rn||q.wd||q.hu?[q.rn|0,q.rk|0,q.rp|0,q.rd|0,q.wd|0,q.hu|0,q.pc|0]:[])],j=a.join()+','+up;
    let s=zSeen.get(q.id);if(!s)zSeen.set(q.id,s={j:'',t:0,w:0});if(s.j!==j){s.j=j;s.t=now}if(now-s.t>500&&now-s.w<700+q.id%8*35)continue;s.w=now;z.push(a);if(up)h.push([q.id,up])}
  if(zSeen.size>zeds.size+40)for(const id of[...zSeen.keys()])if(!zeds.has(id))zSeen.delete(id);
  const k=ids.join();if(k!==zIds){zIds=k;zIdsT=now}const o={z,h};if(now-zIdsT<500||now-zIdsAt>500){zIdsAt=now;o.i=ids}return o}
net.on={here:()=>({id:wd.id,n:wd.n,ti:wd.ti||undefined}),join:(id,slot,n)=>{thinAll();log(n+' joined');objT=0;carsT=0;areaSend=0;homeT=homeAt=0},leave:mateGone,
  state:(id,s)=>{if(mode!=='menu'&&s&&(s=Thin.join(mates.get(id)?.raw,s))){s.c=net.conns.get(id)?.slot;takeState(id,s)}},
  event:(from,e)=>{if(!e||mode==='menu')return;
    if(e.k==='hit'&&net.host)hitZed(e.i,clamp(F(e.d),0,200),clamp(F(e.x),-9,9),clamp(F(e.z),-9,9),from,e.h,clamp(F(e.w)|0,0,9),clamp(F(e.p)|0,0,5));
    if(e.k==='bshot'&&net.host)birdDown(e);
    if(e.k==='ahit'&&net.host)hitAnimal(e.i,clamp(F(e.d),0,200),clamp(F(e.x),-9,9),clamp(F(e.z),-9,9));
    if(net.host){if(e.k==='drop')hostDrop(e.it,F(e.x),F(e.z),F(e.y));if(e.k==='take')hostTake(e.id,from);if(e.k==='fire')hostFire(F(e.x),F(e.z));if(e.k==='fuel')hostFuel(e.id);if(['claim','door','fix','put','tk','big','trap','job','nojob','hand','opened','gen','gsw','gfu','cont','sty'].includes(e.k))hostHome(e,from);if(['carin','carout','carhorn','carfix','cardent'].includes(e.k))hostCar(e,from);if(e.k==='wreckw')hostWreck(e,from)}
    else if(e.k==='got'){const it=okItem(e.it);if(it)receive(it,true)}else if(e.k==='objs')objs(e);else if(e.k==='area')areaTake(e.a);else if(e.k==='home')net.home(e);else if(e.k==='cars')takeCars(e);else if(e.k==='carhorn'){const c=cars[e.c];if(c&&!drives(c))horn(c)}else if(e.k==='say')log(String(e.s||'').slice(0,80));else if(e.k==='morn')morning();
    bodyEvent(e,from);outEvent(e,from);thrEvent(e,from);lockEvent(e,from);lootEvent(e,from);buildEvent(e,from);if(e.k==='rev'){if(e.to===net.id)revived();else if(net.host)net.event(e,e.to)}},
  world:m=>{if(mode!=='join'||!m.g||!Array.isArray(m.z))return;g={t:F(m.g.t),k:m.g.k||{}};if(m.g.w)wd.wn=F(m.g.w);
    const up=new Map(Array.isArray(m.h)?m.h:[]);      // those upstairs
    const got=new Set();for(const a of m.z){const id=a[0];got.add(id);let z=zeds.get(id);const x=F(a[2])/10,zz=F(a[3])/10;if(!z){z={id,t:clamp(a[1]|0,0,TYPES.length-1),x,z:zz,yaw:F(a[4])/10,k:a[6],y:0,v:0};zeds.set(id,z)}z.tx=x;z.tz=zz;z.ty=F(up.get(id))/10;z.tyaw=F(a[4])/10;z.st=a[5];z.k=a[6];z.v=F(a[7])/10;if(z.st===3){z.dx=F(a[8]);z.dz=F(a[9]);z.hd=a[10]}else if(a.length>8){const rn=F(a[8])|0;if(rn!==(z.rn|0)){z.rn=rn;z.rk=clamp(F(a[9])|0,0,11);z.rp=clamp(F(a[10])|0,0,5);z.rd=clamp(F(a[11])|0,0,2);z.r0=z.pt0=performance.now();z.pn=rn;z.pc=clamp(F(a[14])|0,0,639);z.pp=z.rp}z.wd=F(a[12])&15;z.hu=clamp(F(a[13])|0,0,4)}else z.hu=0;const nt=F(a[1])|0;if(nt!==z.t&&nt>=W0&&nt<TYPES.length&&TYPES[z.t].own)z.t=nt}
    if(Array.isArray(m.i)){const all=new Set(m.i);for(const[id,z]of zeds)if(!all.has(id)&&!got.has(id)){if(z.st===3&&!corpses.has(id))fell(z);zeds.delete(id)}}   // a slow PC may not have drawn the fall yet
    for(const id in m.p)if(id!==net.id){const s=Thin.join(mates.get(id)?.raw,m.p[id]);if(s)takeState(id,s)}for(const id of[...mates.keys()])if(!m.p[id])mateGone(id);carRolls(m.c);takeAnimals(m.a);takeDogs(m.d);takeJo(m.jn);if(arrive&&Object.keys(m.p).every(id=>id===net.id||mates.has(id))){arrive=false;if(me.safe)place(true)}},
  lost:()=>{if(mode==='join'){quit();$('msg').textContent='The connection to the host was lost.'}}};
let sendT=0,arrive=false;
function netTick(now){
  if(mode==='menu'||mode==='solo'||now-sendT<62)return;sendT=now;net.check();lootTick();
  if(net.host){if(!net.conns.size)return;homeSend(now);areaShare(now);carNet(now);if(now>objT){objT=now+4000;net.event({k:'objs',d:[...drops.values()].map(d=>[d.id,d.it,r1(d.x),r1(d.z),r1(d.y)]),f:[...fires.values()].map(f=>[f.id,r1(f.x),r1(f.z),Math.round(f.t)]),t:[...traps.values()].map(t=>[t.id,r1(t.x),r1(t.z),r1(t.a),t.hp]),c:[...crates.values()].map(c=>[c.id,r1(c.x),r1(c.z),r1(c.age)]),o:[...opened],gn:broken.size,ih:holesNet(),b:buildsNet()})}const t=performance.now(),p={},thin=(id,s)=>{let q=thinP.get(id);if(!q)thinP.set(id,q=new Thin());p[id]=q.pack(s,t)};thin(net.id,pack());for(const[id,m]of mates)if(m.raw)thin(id,m.raw);for(const id of thinP.keys())if(!p[id])thinP.delete(id);
    net.world({t:'w',ox:packOx(),g:{t:r1(g.t),k:g.k,w:winterDay()},p,c:carRoll(),a:packAnimals(),d:packDogs(),jn:packJo(),q9:packQ9(),...thinZeds(t)})}
  else net.state(thinMe.pack(pack(),performance.now()));
}

// ---------- loot: the same for everyone (shared.js) ----------
const spots=loot.map((l,si)=>({...l,si,y:l.y!==undefined?l.y+.01:height(l.x,l.z)+.14,it:null,t:0,m:null}));
const label=i=>i.bag?'your things':itemName(i.k,i.n);
function stand(m,it,x,y,z){m.position.set(x,y,z);if(ITEMS[it.k]?.w)m.rotation.set(0,x,Math.PI/2);else m.rotation.y=x*3;m.scale.setScalar(1.25)}
function stock(s,it){if(s.m){if(it)scene.remove(s.m);else liftOff(s.m,s.y)}s.it=it;s.m=it?itemModel(it.bag?it.bk||'bundle':it.k):null;if(s.m){stand(s.m,it,s.x,s.y+(it.bag?.2:.08),s.z);scene.add(s.m)}}
const roll=k=>rollItem(k,groupCap());
function restock(){if(!net.host){for(const s of spots)stock(s,null);net.event({k:'la'});return}for(const s of spots)stock(s,Math.random()<.85?roll(s.k):null),s.t=rand(60,160)}
// a thing that keeps its own state (a magazine and its rounds) goes in as it is. Returns true if it did not fit
function stash(q){if(ITEMS[q.k].mg){if(me.items.length>=room())return true;me.items.push({...q,n:1});bagDirty=true;return false}return(q.n=give(q.k,q.n))>0}
const noRoom=()=>log(me.wear.p?'Backpack is full':'Your pockets are full. Find a backpack');
// a bigger backpack goes straight on. The old one is put down, for a friend
function strapOn(k){const old=me.wear.p;me.wear={...me.wear,p:k};if(old)putDown({k:old,n:1},true);if(mayGest())wearGesture('p');sfx('wear');bagDirty=true;redress();log('You put on the '+ITEMS[k].n+': '+ITEMS[k].cap+' more spaces')}
// put a thing in the backpack. Returns how many did not fit
function receive(it,redrop){const d=ITEMS[it.k];let left=0;
  if(d.w){if(me.have[d.w]&&WEP[d.w].melee){log('You already have a '+d.n);left=1}else if(me.have[d.w]){const L=strip(d.w,it.m||0,it.mag);if(!L.length){log('You already have a '+d.n);left=1}else{for(const q of L){log('Took '+itemName(q.k,q.n)+' from the '+d.n);if(stash(q))putDown(q,true)}}}else{me.have[d.w]=1;me.mag[d.w]=it.mag??0;me.mods[d.w]=it.m||0;swap(d.w);log('Picked up '+d.n)}bagDirty=true}
  else if(d.cap>packRoom(me.wear))strapOn(it.k)
  else if(d.mg){left=stash({k:it.k,n:1,r:it.r||0})?1:0;left?noRoom():log('Picked up '+itemName(it.k,1))}
  else{left=give(it.k,it.n);if(left<it.n)log('Picked up '+itemName(it.k,it.n-left));if(left)noRoom()}
  if(left<it.n)sfx('pickup');if(left&&redrop)putDown({...it,n:left},true);return left}
function pick(s){const i=s.it;gesture('pick');if(i.bag){{const p=s.items.find(q=>ITEMS[q.k].cap>packRoom(me.wear));if(p){s.items.splice(s.items.indexOf(p),1);strapOn(p.k)}let n=0;s.items=s.items.filter(q=>{const t=ITEMS[q.k].wear;const c=me.wear[t];if(!t||t==='p'||c&&(!ITEMS[c].mine||ITEMS[q.k].mine))return true;if(c)putDown({k:c,n:1},true);me.wear={...me.wear,[t]:q.k};n++});if(n)redress()}for(let k=1;k<NW;k++)if(s.have[k]){if(me.have[k]){s.items.push(...strip(k,s.mods?.[k]||0,s.mag[k]))}else{me.have[k]=1;me.mag[k]=s.mag[k];me.mods[k]=s.mods?.[k]||0}s.have[k]=0}
    s.items=s.items.filter(q=>q.n>0&&stash(q));bagDirty=true;sfx('pickup');if(s.items.length)log('Not everything fits. '+s.items.length+' left where you fell');else{liftOff(s.m);me.bags.splice(me.bags.indexOf(s),1);log('You have your things back')}return}
  if(s.id){if(s.want>performance.now())return;s.want=performance.now()+1500;net.host?hostTake(s.id,net.id):net.event({k:'take',id:s.id});return}
  if(s.want>performance.now())return;s.want=performance.now()+(net.host?0:800);takeFrom('s'+s.si,0)}

// ---------- things the whole group can see: dropped items and campfires. The host keeps the list ----------
const drops=new Map(),fires=new Map(),FIRE_T=240;let oid=1,objT=0;
function putDown(it,near){const a=me.face+(near?rand(-.6,.6):0),p={x:me.x+Math.sin(a)*.95,z:me.z+Math.cos(a)*.95};push(p,.2,me.y);p.x+=rand(-.12,.12);p.z+=rand(-.12,.12);net.host?hostDrop(it,p.x,p.z,me.y):net.event({k:'drop',it,x:r1(p.x),z:r1(p.z),y:r1(me.y)})}
function showDrop(id,it,x,z,at){const y=floorAt(x,z,at??0)+.02,m=itemModel(it.k);stand(m,it,x,y+.09,z);scene.add(m);drops.set(id,{id,it,x,y,z,m,t:0});tossIn(m,y)}
function gone(map,id,quiet){const d=map.get(id);if(d){flyStop(d.m);map===drops&&!quiet?liftOff(d.m):scene.remove(d.m);map.delete(id)}}
function hostDrop(it,x,z,y){it=okItem(it);if(!it)return;x=clamp(x,-LIM,LIM);z=clamp(z,-LIM,LIM);showDrop(oid++,it,x,z,y);if(drops.size>70)gone(drops,drops.keys().next().value,true);objT=0}
function hostTake(id,by){const d=drops.get(id);if(!d)return;gone(drops,id);objT=0;by===net.id?receive(d.it,true):net.event({k:'got',it:d.it},by)}
function showFire(id,x,z,t){const m=fireModel(),y=floorAt(x,z);m.position.set(x,y,z);scene.add(m);const f={id,x,y,z,t,m};fires.set(id,f);layFire(f)}
function hostFire(x,z){x=clamp(x,-LIM,LIM);z=clamp(z,-LIM,LIM);showFire(oid++,x,z,FIRE_T);if(fires.size>10)gone(fires,fires.keys().next().value);objT=0}
function hostFuel(id){const f=fires.get(id);if(f){f.t=Math.min(720,f.t+90);objT=0}}
function objs(e){buildObjs(e);if(Number.isInteger(e.gn)&&e.gn!==broken.size)net.event({k:'brkq'});if(Array.isArray(e.o)){opened.clear();for(const id of e.o.slice(0,OPEN_MAX))if(okLid(id))opened.add(id)}
  for(const[k,map,show]of[['d',drops,a=>{const it=okItem(a[1]);if(it)showDrop(a[0],it,F(a[2]),F(a[3]),F(a[4]))}],['f',fires,a=>showFire(a[0],F(a[1]),F(a[2]),F(a[3]))],['t',traps,a=>showTrap(a[0],F(a[1]),F(a[2]),F(a[3]),F(a[4]))],['c',crates,a=>showCrate(a[0],F(a[1]),F(a[2]),F(a[3]))]]){const got=new Set();for(const a of(Array.isArray(e[k])?e[k]:[]).slice(0,99)){got.add(a[0]);if(!map.has(a[0]))show(a);else if(k==='f')map.get(a[0]).t=F(a[3])}for(const id of[...map.keys()])if(!got.has(id))gone(map,id)}}
function clearObjs(){for(const id of[...crates.keys()])dropCrate(id);for(const id of[...drops.keys()])gone(drops,id,true);for(const id of[...fires.keys()])gone(fires,id)}
const fireL=new THREE.PointLight(0xff9a45,0,13,1.5);scene.add(fireL);let crackT=0;
function simFires(dt,now){let b=null,bd=60;for(const f of fires.values()){f.t-=dt*fireRate(f);if(f.t<=0&&net.host){gone(fires,f.id);objT=0;continue}const k=clamp(f.t/40,.35,1)*(f.lit??1)*(1+(f.flare||0)*.55)+.001;f.m.fl.forEach((c,i)=>{const w=now/1000*(7+i*2)+f.id+i*2;c.scale.set(k*(1+.15*Math.sin(w)),k*(1+.22*Math.sin(w*1.3)),k*(1+.15*Math.cos(w)));c.rotation.y=w*.4;c.position.x=Math.sin(w*.7)*.03});const d=Math.hypot(f.x-me.x,f.z-me.z);if(d<bd){bd=d;b=f}}
  if(light9(now)&&!(b&&bd<9))return;const lit=homePower()&&!lampOut()&&nightK>.25&&Math.hypot(hm.h.x-me.x,hm.h.z-me.z);lampM.glow.visible=nightK>.25&&homePower()&&!lampOut();
  if(lit&&lit<Math.min(bd,45)&&!(b&&bd<9)){fireL.position.set(hm.h.x,2.3,hm.h.z);fireL.distance=8.5;fireL.intensity=1.25*(1+.03*Math.sin(now/90));return}fireL.distance=13;
  if(b){fireL.position.set(b.x,b.y+.9,b.z);fireL.intensity=(1.5+nightK*1.1)*clamp(b.t/40,.4,1)*(1+.1*Math.sin(now/70)+.08*Math.sin(now/43));if((crackT-=dt)<0&&bd<26){crackT=rand(.04,.25);sfx('crackle',b.x,b.y+.4,b.z)}if(bd<14&&Math.random()<dt*5)bit(b.x+rand(-.1,.1),b.y+.5,b.z+rand(-.1,.1),rand(-.3,.3),rand(2,3.6),rand(-.3,.3),.02,.6,cSpark)}else fireL.intensity=0}
const cSpark=C('#ffb45a');
const dropsT=dt=>{if(net.host)for(const d of drops.values())if((d.t+=inHome(d.x,d.z)?0:dt)>1200){gone(drops,d.id,true);objT=0}};

// ---------- searching furniture and cars ----------
const REFILL=12*60e3;for(const b of boxes){b.items=null;b.at=0;b.y=b.up??height(b.x,b.z)}
const boxOpen=b=>{lootReady(boxId(b));return b.items};          // null on a friend's PC until the host has answered
const boxDone=b=>b.at&&Date.now()-b.at<REFILL&&b.items&&!b.items.length;
const boxDist=b=>Math.hypot(Math.max(0,Math.abs(me.x-b.x)-b.hw),Math.max(0,Math.abs(me.z-b.z)-b.hd));

//#include shared.js

// ---------- eating, drinking, cooking ----------
const rawOk=i=>ITEMS[i.k].food>0||ITEMS[i.k].water>0;
function consume(k){const d=ITEMS[k];if(!count(k)||me.st)return;if(d.ill&&me.hp<=d.ill){log('Too weak to drink that');return}if(bodyUse(k))return;lose(k,1);me.food=clamp(me.food+(d.food||0),0,100);me.water=clamp(me.water+(d.water||0),0,100);if(d.ill){me.hp-=d.ill;log((d.raw||'That water')+' made you ill')}else log((d.food>(d.water||0)?'Ate ':'Drank ')+d.n);if(d.stam)me.stam=100;if(d.left&&give(d.left,1))putDown({k:d.left,n:1},true);sfx(d.food>10?'eat':'drink')}
function startUse(k,cook){if(me.st||me.use||!count(k))return;const T=cook?2.2:useTime(k);me.use={k,cook,t:T,T};me.heal=0;if(me.gk==='puke')gesture('')}
// X: whatever I need the most of the two
function quickBoth(){const can=w=>me.items.some(i=>{const d=ITEMS[i.k],o=w==='water'?'food':'water';return d[w]>(d[o]||0)&&!d.ill&&!d.booze})&&me[w]<=94,f=can('food'),w=can('water');quick(f&&(!w||me.food<me.water)?'food':w||me.water<=me.food?'water':'food')}
function quick(w){const o=w==='water'?'food':'water';let b=null,bs=-1e9;for(const i of me.items){const d=ITEMS[i.k];if(!(d[w]>0)||d[w]<=(d[o]||0)||d.ill||d.booze)continue;const need=100-me[w],s=-Math.abs(need-d[w])+(d[w]<=need?8:0);if(s>bs){bs=s;b=i}}if(!b){log(w==='food'?'You have no food':count('dirty')?'Only dirty water. Boil it over a campfire':'You have nothing to drink');return}if(me[w]>94){log(w==='food'?'You are not hungry':'You are not thirsty');return}startUse(b.k)}
function buildFire(){if(count('wood')<3||me.st)return;if(tooHigh())return;const p={x:me.x+Math.sin(me.face)*1.25,z:me.z+Math.cos(me.face)*1.25},q={...p};push(q,.4,me.y);if(Math.hypot(p.x-q.x,p.z-q.z)>.05){log('No room for a fire here');return}lose('wood',3);gesture('fire');net.host?hostFire(p.x,p.z):net.event({k:'fire',x:r1(p.x),z:r1(p.z)});sfx('place')}
function fuel(f){if(!count('wood')||!f)return;lose('wood',1);gesture('feed');net.host?hostFuel(f.id):net.event({k:'fuel',id:f.id});log('Wood on the fire')}
function pump(){const n=count('empty');gesture('pump');if(near.pump)me.face=Math.atan2(near.pump.x-me.x,near.pump.z-me.z);toPump(near.pump);sfx('water');if(n){lose('empty',n);const l=give('dirty',n);if(l)give('empty',l);log('Filled '+(n-l)+(n-l===1?' bottle':' bottles')+' with dirty water')}else if(me.hp>8){me.water=Math.min(100,me.water+30);me.hp-=8;log('You drank the water as it was. It made you a little ill')}}
const chops=new Map();
function chop(){let b=null,bd=2.3;const s=Math.sin(me.yaw),c=Math.cos(me.yaw);for(const t of plants.trees){const dx=t.x-me.x,dz=t.z-me.z,d=Math.hypot(dx,dz);if(d<bd&&(dx*s+dz*c)/d>.6){bd=d;b=t}}if(!b)return;const q=chops.get(b)||{h:0,n:0,at:Date.now()};if(Date.now()-q.at>REFILL)q.h=q.n=0,q.at=Date.now();chops.set(b,q);sfx('chop',b.x,me.y+1,b.z);
  const y=me.y+1.1;for(let i=0;i<7;i++)bit(b.x-s*.35,y,b.z-c*.35,rand(-1.5,1.5)-s,rand(0,2.4),rand(-1.5,1.5)-c,rand(.03,.07),rand(.4,.8),cWood);if(q.n>=3){log('No more loose wood on this tree');return}if(++q.h%3===0){q.n++;if(give('wood',1))putDown({k:'wood',n:1});else log('Got a piece of wood');flyTo(itemModel('wood'),b.x-s*.4,me.y+1.3,b.z-c*.4,me)}landed1()}
const cWood=lin('#a57b4c');

// ---------- the backpack screen ----------
let ui=null,sel=null;const icons={};
// the pictures of clothes are made the first time somebody looks at them: there are far too many to make them all while loading
function makeIcons(){for(const k in ITEMS)if(ITEMS[k].wear)Object.defineProperty(icons,k,{configurable:true,enumerable:true,get(){drawIcons([k]);return icons[k]}});drawIcons(Object.keys(ITEMS).filter(k=>!ITEMS[k].wear))}
function drawIcons(ks){const SM=ren.shadowMap,auto=SM.autoUpdate,need=SM.needsUpdate;SM.autoUpdate=SM.needsUpdate=false;const S=128,rt=new THREE.WebGLRenderTarget(S,S),sc=new THREE.Scene(),oc=new THREE.OrthographicCamera(-1,1,1,-1,.1,20),px=new Uint8Array(S*S*4),cv=document.createElement('canvas'),x=cv.getContext('2d');cv.width=cv.height=S;sc.add(new THREE.HemisphereLight(0xffffff,0x8a8470,1));const d=new THREE.DirectionalLight(0xfff0d8,1.5);d.position.set(2,3,4);sc.add(d);
  const cc=new THREE.Color(),ca=ren.getClearAlpha();ren.getClearColor(cc);ren.setRenderTarget(rt);ren.setClearColor(0,0);
  for(const k of ks){const wr=ITEMS[k].wear,m=wr?wearPart(k):itemModel(k);m.castShadow=false;if(wr)m.rotation.set(wr==='s'?.55:wr==='h'?.3:.12,wr==='s'?-.7:wr==='f'||wr==='e'||wr==='h'?-.5:-.25,0);else m.rotation.set(.35,ITEMS[k].w?Math.PI/2:-.55,ITEMS[k].w?.5:0,'XYZ');if(ITEMS[k].w)m.rotation.set(0,Math.PI/2,0);const g=new THREE.Group();g.add(m);if(ITEMS[k].w)g.rotation.z=.5;sc.add(g);g.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(g),c=b.getCenter(new THREE.Vector3()),z=b.getSize(new THREE.Vector3()),h=Math.max(z.x,z.y)*.54;Object.assign(oc,{left:-h,right:h,top:h,bottom:-h});oc.updateProjectionMatrix();oc.position.set(c.x,c.y,c.z+6);ren.clear();ren.render(sc,oc);ren.readRenderTargetPixels(rt,0,0,S,S,px);sc.remove(g);
    const im=x.createImageData(S,S);for(let j=0;j<S;j++)for(let i=0;i<S;i++){const a=((S-1-j)*S+i)*4,o=(j*S+i)*4;for(let q=0;q<3;q++)im.data[o+q]=255*Math.pow(px[a+q]/255,1/2.2);im.data[o+3]=px[a+3]}x.putImageData(im,0,0);Object.defineProperty(icons,k,{configurable:true,enumerable:true,writable:true,value:cv.toDataURL()})}
  SM.autoUpdate=auto;SM.needsUpdate=need;ren.setRenderTarget(null);ren.setClearColor(cc,ca);rt.dispose()}
const el=(t,c,s)=>{const e=document.createElement(t);if(c)e.className=c;if(s!==undefined)e.textContent=s;return e},btn=(s,f,off)=>{const b=el('button','',s);b.type='button';b.disabled=!!off;b.onclick=f;return b};
function slot(i,f,on){if(!i)return el('div','sl');const mg=ITEMS[i.k].mg;const b=el('button','sl'+(on?' on':'')),m=el('img');b.type='button';m.src=icons[i.k];m.alt='';b.append(m);b.dataset.tip=cap1(itemName(i.k,i.n))+(mg?', '+(i.r||0)+' of '+ITEMS[i.k].mcap+' rounds':'');b.setAttribute('aria-label',b.dataset.tip);if(i.n>1||mg)b.append(el('b','',String(mg?i.r||0:i.n)));b.onclick=f;return b}
for(const L of ladders)if(L.hatch){const h=L.hatch,b=new Build();b.box(h.s*.475,-.03,0,.95,.05,1,'#6a6f70');for(const e of[-.3,0,.3])b.box(h.s*.475,0,e,.85,.012,.05,'#4a4f50');b.box(h.s*.86,.02,0,.05,.03,.2,'#c9a13a');h.g=new THREE.Group();h.g.add(mesh(b,true));h.g.position.set(h.x,h.y,h.z);scene.add(h.g)}
feet=()=>me.y;
const tooHigh=()=>{if(!upAt(me)&&!me.lad)return false;log('That has to stand on the ground');return true};
const nearFire=()=>{let b=null,bd=2.6;for(const f of fires.values()){const d=Math.hypot(f.x-me.x,f.z-me.z);if(d<bd&&sameLv(f.y)){bd=d;b=f}}return b};
function openBag(loot){if(me.st||mode==='menu')return;ui={loot:loot||null};sel=null;keys.clear();fire=me.aim=false;searching=null;$('bag').hidden=false;document.body.classList.add('bagon');bagDirty=true;ivT=0;ivJob=null;if(ivPlain(ui.loot)){if(ui.loot.id!==undefined)ivSeen.add(ui.loot.id)}drawBag();if(document.pointerLockElement)document.exitPointerLock()}
function closeBag(relock=true){if(!ui)return;ui=null;shutBook();$('bag').hidden=true;document.body.classList.remove('bagon');ivTipOff();keys.clear();if(relock&&!nolock&&mode!=='menu'){try{const p=$('c').requestPointerLock();p?.catch?.(()=>{})}catch{}}}      // if the browser says no, the next click takes the mouse again
function takeLoot(i){const L=ui?.loot;if(L?.id!==undefined)return takeFrom(L.id,i)}
function takeAll(){const L=ui?.loot;if(L?.id===undefined)return;takeEvery(L.id);if(!L.items.length)closeBag();else drawBag()}

// ---------- your survivor is saved on your own PC ----------
let saveT=0,fromSave=null;
const clampN=(v,a,b,d)=>Number.isFinite(v)?clamp(v,a,b):d;
function store(){if(mode==='menu'||!mine.m)return;storeWorld();const dead=me.st===2,B=me.bags.map(b=>({x:r1(b.x),y:r1(b.y),z:r1(b.z),items:b.items,have:b.have,mag:b.mag,mods:b.mods}));
  const o={v:1,hp:dead?0:Math.max(15,Math.round(me.hp)),food:r1(me.food),water:r1(me.water),items:ivSave(),have:me.have,mag:me.mag,mods:me.mods,xp:me.xp.map(Math.round),w:me.w,x:r1(me.x),y:r1(me.y),z:r1(me.z),bags:B,dead,t:net.host?Math.round(g.t):fromSave?.t||0};o.wd=wd.id;o.body=dead?null:bodySave();if(setSlot(sid,{c:o,n:name})===null)storeFull();save('char',JSON.stringify(o))}
const readSave=()=>charOf(readSlots()[sid]?.c);
function charOf(o){try{if(!o||o.v!==1)return null;if(Array.isArray(o.have)&&o.have.length===14)o.have.push(1);   // saves from when everyone had the axe
  const gun=(h,m,q)=>({have:WEP.map((_,i)=>!i||h?.[i]?1:0),mag:WEP.map((W,i)=>W.mag?clampN(m?.[i],0,capOf(i,okMods(i,q?.[i])),0)|0:0),mods:WEP.map((W,i)=>okMods(i,q?.[i]))}),oldPack={12:'bags',18:'bag2',24:'bag3'},body=okBody(o.body);if(!body.wear.p&&oldPack[o.cap])body.wear.p=oldPack[o.cap];      // saves from when everyone had a backpack, and only its size was kept
 
  return{hp:clampN(o.hp,15,100,100),food:clampN(o.food,0,100,80),water:clampN(o.water,0,100,80),items:(Array.isArray(o.items)?o.items:[]).slice(0,120).flatMap(q=>okItems([q],1).map(i=>{if(Number.isInteger(q.at)&&q.at>=0)ivPos.set(i,q.at);return i})),...gun(o.have,o.mag,o.mods),xp:[0,1,2,3].map(i=>clampN(o.xp?.[i],0,3000,0)),w:clampN(o.w,0,NW-1,0)|0,x:clampN(o.x,-LIM,LIM,0),z:clampN(o.z,-LIM,LIM,14),y:clampN(o.y,-5,60,0),dead:!!o.dead,t:clampN(o.t,0,1e7,0),wd:typeof o.wd==='string'?o.wd:'',body,
    bags:(Array.isArray(o.bags)?o.bags:[]).slice(0,3).map(b=>({x:clampN(b.x,-LIM,LIM,0),z:clampN(b.z,-LIM,LIM,0),y:clampN(b.y,-5,60,0),items:[...okItems(b.items,90),...(oldPack[b.cap]?[{k:oldPack[b.cap],n:1}]:[])],...gun(b.have,b.mag,b.mods)}))}}catch{return null}}
function addBag(o){const s={...o,y:standAt(o.x,o.z,o.y||0)+.1,m:null,it:null};stock(s,{bag:1,bk:o.items.find(q=>ITEMS[q.k].cap)?.k});me.bags.push(s);while(me.bags.length>3){const q=me.bags.shift();scene.remove(q.m)}}
function wakeUp(){                              // continue with the saved survivor, or start a new one
  for(const b of me.bags)scene.remove(b.m);me.bags=[];me.lad=null;const o=fromSave=readSave();fresh(true);me.xp=o?o.xp:[0,0,0,0];bgSkills();if(!o)return;
  for(const b of o.bags)addBag(b);if(o.dead)return;
  Object.assign(me,{hp:o.hp,food:o.food,water:o.water,items:o.items,have:o.have,mag:o.mag,mods:o.mods,w:o.have[o.w]?o.w:0},o.body);dressOwn();redress();bagDirty=true;if(net.host&&(!o.wd||o.wd===wd.id)){me.x=o.x;me.z=o.z;me.y=standAt(o.x,o.z,o.y);push(me,.34,me.y);me.y=standAt(me.x,me.z,me.y)}}
let sure=0;
function showSaved(){const o=readSave();$('mine').hidden=!o;showLookButton();sure=0;$('anew').textContent='Start over';if(o)$('minet').textContent='Your survivor: '+(o.dead?'died, wakes up with empty hands':Math.round(o.hp)+' health, '+(o.items.length||'no')+(o.items.length===1?' thing':' things')+(o.body.wear.p?', '+ITEMS[o.body.wear.p].n:', no backpack'))+'.'}
$('anew').onclick=()=>{if(!sure){sure=1;$('anew').textContent='Delete survivor?';setTimeout(()=>{sure=0;$('anew').textContent='Start over'},4000);return}const S=readSlots();delete S[sid]?.c;putSlots(S);try{localStorage.removeItem('gf-char')}catch{}showSaved();drawWorlds()};
addEventListener('pagehide',store);document.addEventListener('visibilitychange',()=>{if(document.hidden)store()});

//#include reactions.js
//#include jobs.js

//#include slots.js
//#include home.js
//#include body.js
//#include cars.js
//#include dents.js
//#include smash.js
//#include caranim.js
//#include gas.js

//#include explore.js
//#include survivor.js
//#include shelves.js
//#include anim.js
//#include hits.js
//#include moves.js
//#include solid.js
//#include vault.js
//#include prone.js
//#include glide.js
//#include boost.js
//#include tuck.js
//#include opening.js
//#include wrecks.js
//#include wheels.js
//#include garagedoors.js
//#include trader.js
//#include bandits.js
//#include storytext.js
//#include story.js
//#include brains.js
//#include wanderers.js
//#include talk.js
//#include clash.js
//#include party.js
//#include standoff.js
//#include ride.js
//#include speechtext.js
//#include captive.js
//#include farjobs.js
//#include hunt.js
//#include forage.js
//#include arms.js
//#include sights.js
//#include cover.js
//#include drunk.js
//#include bagui.js
//#include choose.js
//#include winter.js
//#include feel.js
//#include dogmodel.js
//#include dog.js

// ---------- input ----------
const keys=new Set();let fire=false,fired=false,sens=+(save('sens')||1);
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'&&e.target.type==='text'){return}
  if(ui&&playing){if(e.code==='KeyF'&&!e.repeat&&(ui.loot?.bench||ui.loot?.chest||ui.loot?.radio||ui.loot?.trade)){closeBag();return}if(['Tab','Escape','KeyI'].includes(e.code)||ui.book&&e.code==='KeyO'){e.preventDefault();if(!e.repeat){const esc=e.code==='Escape';closeBag(!esc);regrab=esc}}else if(e.code==='KeyF'&&!e.repeat&&!ui.book)ivNext()?.f();else if(e.code==='KeyS'&&!e.repeat&&!ui.book)ivTidy();else if(e.code==='KeyR'&&!e.repeat&&!ui.book){fillAll();drawBag()}return}if(e.code==='Escape'&&!e.repeat){if(playing&&(nolock||!document.pointerLockElement)){pause();return}if(!playing&&!$('pause').hidden&&performance.now()-pausedAt>250){e.preventDefault();unpause();return}}if(!playing)return;if(e.code==='Tab'||e.code==='Space'||e.ctrlKey)e.preventDefault();if(e.repeat)return;if(carKey(e))return;if(leanKey(e))return;if(e.code==='Tab'||e.code==='KeyI'){openBag();return}keys.add(e.code);if(e.code==='KeyZ'&&!me.vl&&!me.sw&&!me.bo&&!me.sl)proneKey();if(e.code==='KeyX')quickBoth();if(e.code==='Space'&&me.sw&&!me.vl){const V=dockAt();if(V){me.sw=0;vltStart(V)}}if(e.code==='Space'&&me.pr){keys.delete('Space');if(!proneMoving())getUp(true)}
  if(/^Digit[0-9]$/.test(e.code))e.code==='Digit1'?nextMelee():swap((+e.code[5]||10)-1);if(e.code==='KeyV'&&me.st===0&&!me.sw&&!me.vl&&!me.bo)vKey();if(e.code==='KeyG')startThrow();if(e.code==='KeyT')nextThrow();if(e.code==='KeyR')reload();if(e.code==='KeyC'&&!me.st&&!me.bed&&!me.vl){if(me.pr)proneMoving()||getUp(false);else if(proneK()<.05&&!me.sw&&!me.bo&&!me.sl&&!slideTry())me.cr^=1}if(e.code==='KeyL'&&me.st===0){me.fl^=1;gesture('torch');sfx('torch')}
  if(me.kd||me.vl)return;
  if(e.code==='KeyH'&&me.st===0&&me.band&&canBand()&&!me.heal){me.heal=2;me.re=0}
  if(e.code==='KeyB'&&me.st===0)pourFuel();
  if(e.code==='KeyO'&&me.st===0)openBook();
  if(e.code==='KeyQ'&&!e.repeat&&me.st===0&&!ui){if(me.rd)rdClose();else if(me.cv)leaveCover();else if(!closeNear()&&!me.aim)takeCover()}
  if(e.code==='KeyF'&&me.st===0&&gasAct(acts.get(net.id)))gasKey();else if(e.code==='KeyF'&&me.st===0&&!near.mate&&!near.pat&&!haulKey()&&!booKey()&&!joKey()&&!dogKey()&&!wildKey()){if(rdBusy()){if(CLUE[me.rd]||pan9)rdClose()}else if(near.sty)useStory();else if(near.item)pick(near.item);else if(near.use&&!near.body&&!near.box)useHome();else if(near.gas)gasKey();else if(near.car)useCar();else if(near.wheel)useWreck();else if(near.trader)openTrade();else if(near.ice)chopIce();else if(near.pump)pump();else if(near.fire)openBag();else if(near.rset)useRadio()}});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();fire=me.aim=false});
addEventListener('mousemove',e=>{if(!playing||ui)return;const k=.0022*sens*(me.bino?.15:me.ads&&me.aim?sightSens():me.aim?.6:1);me.yaw-=clamp(e.movementX,-300,300)*k;me.pitch=clamp(me.pitch-clamp(e.movementY,-300,300)*k,-1.25,1.2)});
addEventListener('mousedown',e=>{if(!playing||ui||e.target.closest?.('.card'))return;if(!nolock&&!document.pointerLockElement&&(hadLock||regrab)){try{$('c').requestPointerLock()?.catch?.(()=>{})}catch{}}wake();if(me.fi){if(e.button===0)strike();return}if(e.button===0){fire=true;fired=false}if(e.button===2)aimDown()});
addEventListener('mouseup',e=>{if(e.button===0)fire=false;if(e.button===2)aimUp()});addEventListener('contextmenu',e=>{if(mode!=='menu')e.preventDefault()});
addEventListener('wheel',e=>{if(!playing||ui||me.st===0&&me.car<0&&actScroll(e))return;let w=me.w;for(let i=0;i<NW;i++){w=(w+(e.deltaY>0?1:NW-1))%NW;if(me.have[w]&&(w||!armed()))break}swap(w)},{passive:true});
function swap(w){if(me.st||!me.have[w]||w===me.w)return;if(w&&WEP[w].melee)lastMelee=w;me.w=w;me.re=0;me.reN=0;me.fill=null;me.cd=.25;sfx('swap')}
// pressing 1 again goes on to the next hand weapon
// (from a gun it goes back to the last one held). Bare hands only count when there is nothing else
let lastMelee=0;
const armed=()=>me.have.some((h,i)=>h&&i);
function nextMelee(){const L=WEP.map((w,i)=>i&&w.melee&&me.have[i]?i:-1).filter(i=>i>=0);if(!L.length)return swap(0);if(!WEP[me.w].melee)return swap(L.includes(lastMelee)?lastMelee:L[0]);swap(L[(L.indexOf(me.w)+1)%L.length])}
function reload(){const W=WEP[me.w];if(me.st||me.kd||W.melee||me.re)return;const sp=spareMag(me.w);if(!sp&&(me.mag[me.w]>=capOf(me.w,me.mods[me.w])||!me.ammo[me.w]))return;me.fill=null;me.swapMag=sp;me.reN=0;if(!sp&&ONEBY[me.w]){me.heal=0;nextRound();return}me.reK=sp?.6:1;me.re=W.re*me.reK*(1-level(0)*.03);me.heal=0}

// ---------- attacks ----------
const v3=(x,y,z)=>new THREE.Vector3(x,y,z),fwd=()=>v3(Math.sin(me.yaw)*Math.cos(me.pitch),Math.sin(me.pitch),Math.cos(me.yaw)*Math.cos(me.pitch));
function zedRay(o,d,max){let best=null,bt=max;for(const z of zeds.values()){if(z.st===3||rides(z))continue;if(z.t===OX){const h=oxRay(z,o,d,bt);if(h){bt=h.t;best=h}continue}const T=TYPES[z.t],cr=T.gun&&(z.st===2||z.st===5||z.st===6||z.hu===2||noLegs(z)),ox=o.x-z.x,oz=o.z-z.z,A=d.x*d.x+d.z*d.z,low=T.low||!T.gun&&noLegs(z);
  if(low||isDown(z)){const m=models.get(z.id);if(m){const h=bodyRay(z,m,o,d,bt);if(h){bt=h.t;best=h}continue}}
  const hy=z.y+(low?.42:cr?1.26:1.72*T.s),hf=low?.72:0;
  const hx=z.x+Math.sin(z.yaw)*hf-o.x,hh=hy-o.y,hz=z.z+Math.cos(z.yaw)*hf-o.z,tc=hx*d.x+hh*d.y+hz*d.z,q=hx*hx+hh*hh+hz*hz-tc*tc,r=.21*T.s;if(tc>0&&q<r*r&&tc-r<bt){bt=tc-r;best={z,t:bt,head:true};continue}
  const B=ox*d.x+oz*d.z,Cc=ox*ox+oz*oz-T.r*T.r,D=B*B-A*Cc;if(D<0||A<1e-6)continue;const t=(-B-Math.sqrt(D))/A,y=o.y+d.y*t;if(t>0&&t<bt&&y>z.y&&y<z.y+(low?.5:cr?1.12:1.56*T.s)){bt=t;best={z,t,head:false,part:low?0:partAt(z,o,d,-B/A)}}}return best}
// which part of them the shot goes through: low down is a leg, out to the side an arm
function partAt(z,o,d,t){const x=o.x+d.x*t-z.x,zz=o.z+d.z*t-z.z,h=(o.y+d.y*t-z.y)/TYPES[z.t].s,side=x*Math.cos(z.yaw)-zz*Math.sin(z.yaw);
  return h<.8?side>0?4:5:Math.abs(side)>.17*TYPES[z.t].s&&h<1.5?side>0?2:3:0}
function deal(z,d,dx,dz,head,part){z.hit=1;const e={k:'hit',i:z.id,d:Math.round(d),x:r1(dx),z:r1(dz),h:head?1:0,w:hitKind(me.w),p:head?1:part|0};if(net.host)hitZed(e.i,e.d,e.x,e.z,net.id,head,e.w,e.p);else{net.event(e);punched(z.lo??={},dx,dz,e.w,e.p,e.d)}learn(WEP[me.w].melee?1:0,Math.min(d,100)/25);markT=.15;markH=head;sfx('mark',undefined,0,0,{e:head});sfx(head?'head':!WEP[me.w].melee?'flesh':!me.w?'punch':me.w===5||me.w===11?'smash':me.w===12||me.w===13?'stab':'cut',z.x,z.y+1.2,z.z)}
let markT=0,markH=false;
// a heavy weapon is drawn back first: the air is heard when it comes down
const swingSnd=(w,...a)=>{const t=WEP[w].sw<2?230/WEP[w].sw:0;t?setTimeout(()=>sfx('swing',...a),t):sfx('swing',...a)};
function attack(){
  const W=WEP[me.w];me.fill=null;if(me.re&&me.reN&&me.mag[me.w])me.re=me.reN=0;if(me.cd||me.re||me.heal||me.st)return;if(me.pr||proneK()>.05){if(proneMoving())return;if(W.melee){if(!fired)log('Stand up to swing. Z gets you up');fired=true;return}}
  if(W.melee){const cost=(W.stam||8)*(1-level(1)*.04);if(me.stam<cost)return;me.cd=W.rate;me.ml++;me.swing=1;me.stam-=cost;swingSnd(me.w,undefined,0,0,{e:!me.w?1.8:me.w===4?1.5:me.w===5?.75:me.w===11?.55:me.w===AXE?.68:me.w===10?1.25:me.w===13?1.7:1});
    const wide=W.heavy&&!(me.ml&1),many=W.heavy?(wide?3:1):W.many||2,hard=W.heavy&&!wide?1.35:1;   // a sledgehammer takes turns: down on one, then across
    setTimeout(()=>{if(me.st||me.w!==WEP.indexOf(W))return;swingBreak();let n=0;const s=Math.sin(me.yaw),c=Math.cos(me.yaw);
      for(const z of[...zeds.values()].filter(z=>z.st!==3).sort((a,b)=>Math.hypot(a.x-me.x,a.z-me.z)-Math.hypot(b.x-me.x,b.z-me.z))){const[zx,zy]=nearBody(z,me.x,me.z),dx=zx-me.x,dz=zy-me.z,d=Math.hypot(dx,dz)||.1;if(d>W.range+TYPES[z.t].r-.4||(dx*s+dz*c)/d<(W.cone||.5)||Math.abs(z.y-me.y)>2||n>=many)continue;n++;const at=zedRay(cam.position,fwd(),camD+W.range+1.5),part=at&&at.z===z?at.head?1:at.part:0;const back=me.w===4&&z.t!==OX&&(Math.sin(z.yaw)*dx+Math.cos(z.yaw)*dz)/d>.35,sly=me.w===4&&(back||z.st===0);if(sly)log(back?'Silent kill':'Silent hit');deal(z,back?200:W.d*hard*(n>1?.6:1)*(1+level(1)*.05)*(sly?4:1),s*(W.kb||4),c*(W.kb||4),false,part);blood(z.x-dx/d*.3,z.y+1.2,z.z-dz/d*.3,9)}if(n)landed1(W.heavy||me.w===5||me.w===AXE);if(!animalSwing(W,s,c)&&!n&&!dogSwing(W,s,c)&&me.w===AXE)chop()},440/(W.sw||2.6));return}
  if(!me.mag[me.w]){if(!fired){sfx('dry');fired=true}reload();return}
  me.bino=false;me.cd=W.rate;me.lastShot=performance.now();me.mag[me.w]--;me.sh++;fired=true;const quiet=me.mods[me.w]&1;me.nz=Math.round(W.ns*(quiet?.3:1));gunSound(me.w,null,quiet);if(!quiet&&W.snd)setTimeout(()=>scareBirds(me.x,me.z),0);
  const ads=sighted(),f=ads?cam.getWorldDirection(v3(0,0,0)):fwd(),o=cam.position.clone(),skip=ads?.15:camD+.2;o.addScaledVector(f,skip);let t=ray(o.x,o.y,o.z,f.x,f.y,f.z,140);const zh=zedRay(o,f,t);if(zh)t=zh.t;{const q=animalRay(o,f,t);if(q)t=q.t}{const q=birdRay(o,f,t);if(q)t=q.t}{const q=dogRay(o,f,t);if(q)t=q.t}const aim=o.addScaledVector(f,Math.max(t,1.2));
  const B=barrel(),src=B?B.o:ads?cam.position.clone():shotFrom(),base=B?B.d:aim.sub(src).normalize(),from=B?src:ads?cam.position.clone().addScaledVector(f,.6).setY(cam.position.y+f.y*.6-.09):src,sp=W.sp*spreadK(me.mods[me.w],me.aim)*aimWobble()*(1+me.v*.25)*(me.pr?.5:me.cr?.75:1)*(1-level(0)*.045)*(ads?.6:1);
  for(let i=0;i<(W.pel||1);i++){const d=base.clone().add(v3(rand(-sp,sp),rand(-sp,sp),rand(-sp,sp))).normalize();let m=ray(src.x,src.y,src.z,d.x,d.y,d.z,140);const h=zedRay(src,d,m);if(h)m=h.t;const q=animalRay(src,d,m);if(q)m=q.t;const bq=birdRay(src,d,m);if(bq)m=bq.t;const dq=dogRay(src,d,m);if(dq)m=dq.t;
    const e=src.clone().addScaledVector(d,m);if(dq){const n=W.d*(dq.head?2.2:1)*(W.pel?clamp(1.3-m/22,.25,1):1);dogHit(dq.d,n,d.x,d.z);blood(e.x,e.y,e.z,W.pel?4:8)}else if(bq)shootBird(bq.B,d,me.w===6);else if(q){hurtAnimal(q.a,W.d*(q.head?2.2:1)*(W.pel?clamp(1.3-m/22,.25,1):1),d.x,d.z);blood(e.x,e.y,e.z,W.pel?4:8)}else if(h){deal(h.z,W.d*(h.head?2.6:1)*(W.pel?clamp(1.3-m/22,.25,1):1),d.x*(W.pel?1.5:2),d.z*(W.pel?1.5:2),h.head,h.part);blood(e.x,e.y,e.z,W.pel?4:8)}else{impact(src,d,m);if(m<139)for(const c of corpses.values())if(Math.hypot(c.rag.p[0].x-e.x,c.rag.p[0].z-e.z)<1.3)c.rag.kick(e.x,e.y,e.z,{x:d.x*2.4,y:1.1,z:d.z*2.4})}
    if(me.w===6&&!bq&&m<100&&Math.random()<.65){const x=e.x-d.x*.3,z=e.z-d.z*.3;net.host?hostDrop({k:'arrow',n:1},x,z,e.y):net.event({k:'drop',it:{k:'arrow',n:1},x:r1(x),z:r1(z),y:r1(e.y)})}
    breakAlong(src,d,m);if(i<4)tracer(from.clone().addScaledVector(d,.7),e)}
  if(W.snd&&!quiet)flash(from.clone().addScaledVector(base,B?.06:ads?.9:.75));const kick=W.kick*kickK(me.mods[me.w])*(1-level(0)*.04);me.pitch=Math.min(1.2,me.pitch+kick);me.yaw+=rand(-1,1)*kick*.4;me.recoil=1;
}
function mateShot(m){gunSound(m.w,m,m.md&1);if(!(m.md&1)&&WEP[m.w].snd)scareBirds(m.x,m.z);const B=m.m.tk>.06&&!(m.car>=0)?barrelOf(m.m,m.w,m.x+leanX(m)*.8,m.y+shotH(m)-.1,m.z+leanZ(m)*.8):null,s=B?B.o:v3(m.x+leanX(m),m.y+shotH(m)-.05,m.z+leanZ(m)),d=B?B.d:v3(Math.sin(m.tf)*Math.cos(m.pitch),Math.sin(m.pitch),Math.cos(m.tf)*Math.cos(m.pitch)),t=ray(s.x,s.y,s.z,d.x,d.y,d.z,60);const h=zedRay(s,d,t);const e=s.clone().addScaledVector(d,h?h.t:t);tracer(s.clone().addScaledVector(d,.8),e);if(WEP[m.w].snd&&!(m.md&1))flash(s.addScaledVector(d,.8));if(h){h.z.hit=1;blood(e.x,e.y,e.z,6)}else impact(s,d,t)}
// effects: one pool of small cubes, one of tracer lines
const N=260,bits=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial(),N),bp=[];bits.frustumCulled=false;scene.add(bits);let bi=0;const O=new THREE.Object3D();
for(let i=0;i<N;i++){bp.push({l:0});bits.setColorAt(i,C('#fff'));O.scale.setScalar(0);O.updateMatrix();bits.setMatrixAt(i,O.matrix)}
function bit(x,y,z,vx,vy,vz,s,l,c,fall=9){const i=bi++%N;Object.assign(bp[i],{x,y,z,vx,vy,vz,s,l,L:l,fall});bits.setColorAt(i,c);bits.instanceColor.needsUpdate=true}
const cb=lin('#5c120d'),cp=lin('#a89c84');
const blood=(x,y,z,n)=>{for(let i=0;i<n;i++)bit(x,y,z,rand(-2,2),rand(-.5,2.6),rand(-2,2),rand(.03,.09),rand(.4,.8),cb)},puff=(x,y,z,n)=>{for(let i=0;i<n;i++)bit(x,y,z,rand(-1.2,1.2),rand(.2,2),rand(-1.2,1.2),rand(.02,.06),.4,cp)};
const lines=Array.from({length:12},()=>{const l=new THREE.Mesh(BOX,new THREE.MeshBasicMaterial({color:'#ffe3a0',transparent:true}));l.visible=false;l.t=0;scene.add(l);return l});let li=0;
function tracer(a,b){const l=lines[li++%12];l.position.copy(a).lerp(b,.5);l.lookAt(b);l.scale.set(.015,.015,a.distanceTo(b));l.t=.06;l.visible=true}
const fl=new THREE.PointLight(0xffc060,0,9,1.5),fm=new THREE.Mesh(new THREE.IcosahedronGeometry(.12,0),new THREE.MeshBasicMaterial({color:'#ffd983'}));fm.visible=false;scene.add(fl,fm);let flT=0;
const flash=p=>{fl.position.copy(p);fm.position.copy(p);fm.rotation.z=rand(0,3);flT=.05};
function fx(dt){reactTick(dt);for(let i=0;i<N;i++){const b=bp[i];if(b.l<=0&&!b.on)continue;b.l-=dt;b.on=b.l>0;b.vy-=b.fall*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;const g0=height(b.x,b.z)+.02;if(b.y<g0){b.y=g0;b.vx=b.vz=0}O.position.set(b.x,b.y,b.z);O.scale.setScalar(b.on?b.s:0);O.updateMatrix();bits.setMatrixAt(i,O.matrix)}bits.instanceMatrix.needsUpdate=true;
  for(const l of lines)if(l.visible&&(l.t-=dt)<0)l.visible=false;flT-=dt;fl.intensity=flT>0?2.2:0;fm.visible=flT>0}

// ---------- my survivor ----------
const near={item:null,mate:null},reviveT=()=>3*(1-level(3)*.05);
// from: who or what it came from, if it had a direction. It knocks me the same way
function hurtBy(d,from,kind,part=0){if(me.st||me.safe)return;const dx=me.x-from.x,dz=me.z-from.z,l=Math.hypot(dx,dz);if(l>.05){const h=me.hj;punched(h,dx,dz,kind,part,45);if(me.car<0&&!me.lad&&!me.act){const v=(h.pc%10)*.3;me.vx=(me.vx||0)+dx/l*v;me.vz=(me.vz||0)+dz/l*v}}hurt(d)}
function hurt(d){if(me.st||me.safe)return;me.hp-=d*(1-armor());me.hurt=1;me.heal=0;me.fill=null;sfx('hurt');if(me.hp<=0)drop()}
function drop(){{me.hp=0;me.st=1;me.use=null;me.cut=0;closeBag();me.bleed=mates.size?40:4;me.re=0;me.rv=null;me.fl=0}}
function revived(){if(me.st!==1)return;me.st=0;me.hp=45;me.rev=0;log('You are back on your feet')}
function die(){me.st=2;me.bleed=5;closeBag();addBag({x:me.x,y:me.y,z:me.z,items:[...worn(),...me.items],have:[...me.have],mag:[...me.mag],mods:[...me.mods]});me.items=[];store()}
// hunger and thirst: gentle. Low means slower and worse healing, and only a long time at zero is dangerous
function live(dt){const k=me.v>5?1.35:1;me.food=Math.max(0,me.food-dt*k*100/1200);me.water=Math.max(0,me.water-dt*k*100/900);
  for(const[w,a,b]of[['food','You are getting hungry','You are starving'],['water','You are getting thirsty','You are parched']]){const q=me[w]<=0?2:me[w]<20?1:0;if(q>(me['q'+w]||0))log(q===2?b:a);me['q'+w]=q}
  if(me.food<=0||me.water<=0){me.starve+=dt;if(me.starve>150){me.hp-=dt*.28;if(me.hp<=0)drop()}}else{me.starve=Math.max(0,me.starve-dt*4);if(me.food>55&&me.water>55&&me.hp<100&&bodyOk())me.hp=Math.min(100,me.hp+dt*.22)}}
function simMe(dt){
  actL=[];near.dog=null;shvStep(dt);haulStep(dt);
  me.cd=Math.max(0,me.cd-dt);me.hurt=Math.max(0,me.hurt-dt*1.6);me.recoil=Math.max(0,me.recoil-dt*8);me.swing=Math.max(0,me.swing-dt*(CF.hs>0?.1:1)*(WEP[me.w].sw||2.6));
  if((saveT-=dt)<0){saveT=8;store()}
  if(me.st){me.lad=me.cv=me.vl=me.sl=me.bo=null;me.sw=0;floatMe(dt);me.ln=0;if(me.car<0)me.y=Math.max(standAt(me.x,me.z,me.y),swimD(me.x,me.z)>.35?LAKE.y-.25:-99,me.y-9*dt);me.v=0;me.rv=null;me.use=null;searching=null;if(me.st===1&&![...mates.values()].some(m=>m.st===0))me.bleed=Math.min(me.bleed,5);const helped=me.st===1&&[...mates.values()].some(m=>m.rv===net.id);if(!helped)me.bleed-=dt*(haulerOf(net.id)?.4:1);if(me.st===1&&me.bleed<=0)die();else if(me.st===2&&me.bleed<=0)fresh(!hm.h)}
  else{
    kdStep(dt);const on=k=>playing&&!ui&&!me.kd&&keys.has(k);if(!me.safe){live(dt);if(!me.st)bodyLive(dt)}if(me.st)return;let f=on('KeyW')+0-on('KeyS')||on('ArrowUp')-on('ArrowDown'),s=on('KeyD')-on('KeyA')||on('ArrowRight')-on('ArrowLeft');
    const C=me.car>=0;if(C)me.cr=0;if(me.rv||searching||me.skin||me.bed||patT||dial||pan9||C)f=s=0;const l=Math.hypot(f,s),run=l&&f>=0&&!me.cr&&!lame()&&!me.aim&&!leanNow()&&!me.heal&&!me.use&&!handsFull()&&(on('ShiftLeft')||on('ShiftRight'))&&me.stam>(me.tired?25:0);me.tired=me.stam<1||(me.tired&&me.stam<25);
    const sp=l?(run?(weak()?5.8:6.6):me.aim||me.heal||me.use||leanNow()?2.2:me.cr?2.3:4.1)*wade()*legK()*limpStep()*drunkPace()*shvSlow()*haulPace()*(me.rd==='jon'?.5:1):0;if(l&&me.items.length>room()*.6)learn(2,dt*(run?.5:.3));me.stam=clamp(me.stam+(run?-15*stamCost():(shvTired?0:l?11:18)*(weak()?.5:1)*stamGain())*dt,0,100);
    const wy=me.yaw+weave(),sy=Math.sin(wy),cy=Math.cos(wy),k=1-Math.exp(-(me.kd?me.y>standAt(me.x,me.z,me.y)+.08?.6:4.5:12)*dt);me.vx=lerp(me.vx||0,l?(sy*f-cy*s)/l*sp:0,k);me.vz=lerp(me.vz||0,l?(cy*f+sy*s)/l*sp:0,k);
    shvLunge(dt);haulMove(dt);if(!C&&!me.kd&&!me.vl&&!me.pr)coverMove(dt,f,s,l);else me.ln=0;me.swims=!C&&!me.safe&&!handsFull();if(!C&&!vltMe(dt)&&!swimMe(dt,f,s,on('ShiftLeft')||on('ShiftRight'))&&!booMe(dt,l)&&!slideMe(dt)&&!proneMe(dt,f,s,on('ShiftLeft')||on('ShiftRight'))&&!ladMe(dt,f,on('ShiftLeft')||on('ShiftRight'),on('Space'))){const gy=standAt(me.x,me.z,me.y),y0=me.y;vltTick(dt);if(on('Space')&&me.y<=gy+.05&&vltTry())keys.delete('Space');else if(on('Space')&&!handsFull()&&me.y<=gy+.05&&me.stam>8&&!lame()){me.cr=0;me.vy=5.4;me.stam-=8}
    if(!me.vl){me.vy-=15*dt;me.y+=me.vy*dt;const px=me.x,pz=me.z;me.x+=me.vx*dt;me.z+=me.vz*dt;push(me,.34,me.y);if(!me.safe)apartMe(px,pz,dt,!l);const g2=standAt(me.x,me.z,Math.max(y0,me.y));if(me.y<g2||(me.vy<0&&me.y<g2+(g2>height(me.x,me.z)+.2?.42:.25)&&gy-me.y<.3&&me.vy>-3)){const v=me.vy;me.y=g2;me.vy=0;if(v<-10.5){breakLeg();if(v<-11.5)hurt((-v-11)*9)}}}if(me.st)return;
    me.v=Math.hypot(me.vx,me.vz);const act=me.aim||fire||me.swing||me.cd>0||leanNow();me.face=act?turn(me.face,me.yaw,dt*16):l?turn(me.face,Math.atan2(me.vx,me.vz),dt*11):me.face;haulFace(dt);coverKeep(dt);pumpStep(dt,l||act)}
    if(me.reN&&!me.re)me.reN=0;simFill(dt,l,run);
    if(me.re&&(me.re-=dt)<=0){me.re=0;const w=me.w,sp=me.swapMag;me.swapMag=null;if(me.reN)oneIn(w);else if(sp&&me.items.includes(sp)&&ITEMS[sp.k].mg===w)swapMag(sp);else{const n=Math.max(0,Math.min(capOf(w,me.mods[w])-me.mag[w],me.ammo[w]));me.mag[w]+=n;me.ammo[w]-=n}}
    if(me.heal&&(me.heal-=dt)<=0){me.heal=0;if(me.band){me.band--;cure('band');learn(3,12)}}
    if(me.use&&(me.use.t-=dt)<=0){const u=me.use;me.use=null;bagDirty=true;if(u.cook){if((nearFire()||stove())&&count(u.k)){lose(u.k,1);const to=ITEMS[u.k].cook;if(give(to,1))putDown({k:to,n:1},true);log(cap1(itemName(to))+' is ready');learn(3,3);sfx('water')}}else consume(u.k)}
    if(C)carMe(dt);else{nearHome();nearLad();const op0=near.op,oi0=near.oi;
    if(playing&&fire&&!me.bed&&!me.lad&&!me.kd&&!me.vl&&!me.sw&&!me.bo&&(WEP[me.w].auto||WEP[me.w].melee||!fired))overIt(attack);
    // reviving a friend
    near.mate=[...mates.values()].find(m=>m.st===1&&Math.hypot(m.x-me.x,m.z-me.z)<2.2&&sameLv(m.y))||null;if(near.mate)act1('mate',near.mate.id,0,{mate:near.mate},near.mate.x,near.mate.y+.9,near.mate.z);
    near.body=null;let nb=1.7;for(const c of corpses.values())if(!c.done&&c.t>.8&&c.t<BODY_T&&sameLv(c.rag.p[0].y))for(const k of[0,1,8,14]){const p=c.rag.p[k],d=Math.hypot(p.x-me.x,p.z-me.z);if(d<nb){nb=d;near.body=c}if(d<1.7){const o=actL.find(a=>a.f.body===c);if(!o)act1('body',c.id,d,{body:c},p.x,p.y+.35,p.z);else if(d<o.d)o.d=d}}
    near.item=null;let bd=1.9;for(const q of[...me.bags,...drops.values(),...spots])if(q.it&&sameLv(q.y)){const d=Math.hypot(q.x-me.x,q.z-me.z);if(d<bd&&!walled(me.x,me.z,q.x,q.z)){bd=d;near.item=q}if(d<1.9&&!walled(me.x,me.z,q.x,q.z))act1('item',label(q.it),d,{item:q},q.x,(q.m?.position.y??q.y??me.y)+.3,q.z)}
    near.box=null;bd=1.15;for(const b of[...boxes,...landed()])if(b.k!=='gas'&&Math.abs(b.x-me.x)<7&&Math.abs(b.z-me.z)<7&&sameLv(b.y)&&!boxDone(b)){const d=boxDist(b);if(d<1.15&&!walled(me.x,me.z,clamp(me.x,b.x-b.hw,b.x+b.hw),clamp(me.z,b.z-b.hd,b.z+b.hd))){if(d<bd){bd=d;near.box=b}act1('box',boxId(b),d,{box:b},b.x,b.fr?b.fr.y+b.fr.h*.6:me.y+(b.lid?.7:1.1),b.z)}}
    near.pump=pumps.find(p=>Math.hypot(p.x-me.x,p.z-me.z)<1.5)||(inLake()||holeNear()?LAKE:null);near.fire=nearFire();if(near.pump)act1('pump','',1.4,{pump:near.pump},...(near.pump===LAKE?[me.x+Math.sin(me.yaw),me.y+.6,me.z+Math.cos(me.yaw)]:[near.pump.x,me.y+1.2,near.pump.z]));if(near.fire)act1('fire','',Math.hypot(near.fire.x-me.x,near.fire.z-me.z),{fire:near.fire},near.fire.x,me.y+.7,near.fire.z);
    if(storyNear()&&!near.mate)near.item=near.box=near.use=near.body=near.pump=near.fire=near.op=null;
    nearBoo();nearIce();if(me.lad||me.vl||me.sw||me.bo){for(const k of ACTK)near[k]=null;near.op=null;actL=[]}
    if(near.item&&near.use&&near.use.d<.7&&Math.hypot(near.item.x-me.x,near.item.z-me.z)>1)near.item=null;   // the closest thing wins
    traderNear();if(near.trader)act1('trader','',1.3,{trader:true},POST.counter.x,me.y+1.3,POST.counter.z);patNear();if(near.mate)near.body=null;if(near.item)near.body=near.box=near.use=null;if(near.body)near.box=near.use=null;if(near.box&&near.use){if(near.use.d<bd)near.box=null;else near.use=null}const tg0=near.body||near.box;if(tg0||near.use)near.pump=near.fire=null;if(tg0||near.use?.k==='gen')near.op=null;nearCar();if(near.car)carActs();nearWreck();if(tg0||near.use||near.item||near.mate)near.car=null;if(near.box||near.body||near.use||near.item||near.mate)near.wheel=null;gasNear();wildNear(dt,on);buildNear();dogNearMe();
    choose();dogHoldKey(dt,on);simHomeMe(dt,on,op0,oi0);storyHold(dt,on);patHold(dt,on);const tg=near.body||near.box;
    if(near.mate&&on('KeyF')){if(me.rv!==near.mate.id){me.rv=near.mate.id;me.rvT=0}me.rvT+=dt;if(me.rvT>reviveT()){learn(3,40);const e={k:'rev',to:me.rv};net.event(e,net.host?me.rv:undefined);me.rv=null;me.rvT=-2;keys.delete('KeyF')}}else me.rv=null;
    const lk=near.box?lockOf(near.box):null;if(lk&&!lk.t&&on('KeyF')){keys.delete('KeyF');log(lk.say);sfx('dry');tug(near.box)}
    if(tg&&on('KeyF')){if(searching!==tg){searching=tg;searchT=0;sfx('search');if(!lk)lootReady(lootId(tg));if(tg===near.box&&!lk)setOpen(boxId(tg),true)}searchNeed=lk?lk.t:near.body?.9:1.1;searchT+=dt;if(lk?.pry)prying(tg,dt);if(lk?.pick)picking(tg,dt);if(searchT>searchNeed&&lootReady(lootId(tg))){keys.delete('KeyF');searching=null;if(lk){if(lk.use)lose(lk.use,1);unlock(tg);setOpen(boxId(tg),true);if(lk.pry)lockGives(tg)}const bx=near.box,id=lootId(tg),L=lootList(id)||[];if(bx?.cid)ask({k:'opened',id:bx.cid});if(!L.length){log(bx?'The '+boxName(bx)+' is empty':'Nothing on this body')}else{const show=()=>openBag({box:bx,n:bx?cap1(boxName(bx)):'Body',id,get items(){return lootList(id)||[]}});lk?setTimeout(()=>{if(!ui&&boxDist(bx)<2)show()},700):show()}}}else searching=null;}
    wildHold(dt,on);if(ui?.loot&&me.hurt>.9)closeBag();
  }
  if(net.host)for(const q of spots)if(!q.it&&(q.t-=dt)<0){if(!someNear(q,18)){stock(q,roll(q.k));dirtyL.add('s'+q.si)}else q.t=15}
  for(const z of zeds.values()){if(TYPES[z.t].gun)continue;if(z.sk===undefined)z.sk=z.k;if(z.k!==z.sk){z.sk=z.k;if(z.st!==3)carStruck(z);if(z.st!==3&&!me.st&&me.car<0&&Math.hypot(z.x-me.x,z.z-me.z)<1.95*TYPES[z.t].s&&Math.abs(z.y-me.y)<1.5){hurtBy(TYPES[z.t].d,z,z.t===2?6:5,[0,2,3][Math.random()*3|0]);bitten(TYPES[z.t])}}}
}

// ---------- view ----------
let camD=3,fov=62;
// ---------- bodies: they tumble, stay for a few minutes and can be searched ----------
const corpses=new Map(),BODY_T=180,BODY_N=22,poolGeo=new THREE.CircleGeometry(1,11).rotateX(-Math.PI/2),poolMat=new THREE.MeshLambertMaterial({color:lin('#270a09'),polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
{const p=poolGeo.attributes.position;for(let i=1;i<p.count;i++){const k=.7+hash((i-1)%11,5)*.5;p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}}
function bodyLoot(z){if(TYPES[z.t].gun)return banditLoot(z);const L=[],q=Math.random,sol=z.t===0&&z.id%8===4,cop=z.t===0&&z.id%8===5,add=(k,n,p=1)=>{if(q()<p)L.push(ITEMS[k].w?foundGun(k):ITEMS[k].mg?{k,n:1,r:q()*ITEMS[k].mcap*.6|0}:{k,n})};
  if(z.t===5){add('am5',15);add('am9',15,.6);add('silencer',1,.1);add('light',1,.12);add('scope',1,.08);add('band',1,.4)}else if(z.t===3){add('cloth',2,.6);add('band',1,.3)}
  else if(z.t===2){add('am5',20);add('shell',6);add('band',1,.5);if(groupCap()<18)add('bag3',1,.15)}else if(sol){add('am5',12+(q()*14|0),.5);add('rifle',1,.04);add('mag3',1,.16);add('water',1,.2)}else if(cop){add('am9',12);add('shell',4,.35);add('shotgun',1,.04);add('pistol',1,.07);add('mag1',1,.22)}
  else{add('am9',3+(q()*6|0),.28);add('band',1,.2);add('shell',2+(q()*3|0),.12);add('bar',1,.12);add('cereal',1,.07);add('soda',1,.08);add('empty',1,.08);add('cloth',1,.15);add('knife',1,.03);add('bat',1,.015);add('axe',1,.01);add('am7',3,.05);add('phone',1,.07);add('watch',1,.035);add('ring',1,.025);if(groupCap()<8)add(['bagd','bags','bagm'][q()*3|0],1,.03)}if(z.t===0&&q()<.3){const W=ZWEAR[z.id%8];add(W[q()*W.length|0],1)}else if(z.t===1&&q()<.25)add(['hoo2','sne2','jea2'][q()*3|0],1);else if(z.t===5)add(['glo4','cop3','helm1','comg','bala1'][q()*5|0],1,.35);return viceLoot(L)}
function fell(z){let m=models.get(z.id);if(m)models.delete(z.id);else{m=enemyModel(z);scene.add(m.g);m.g.position.set(z.x,z.y,z.z);m.g.rotation.set(0,z.yaw,0);walk(m,0,.01)}if(m.wm)m.wm.forEach(w=>w.visible=false);
  m.g.visible=true;const k=z.t===2?.6:1,dx=F(z.dx),dz=F(z.dz),l=Math.hypot(dx,dz)||1,f=(1.3+Math.min(3.4,l*.42))*k;
  keepBody(z);corpses.set(z.id,{id:z.id,m,rag:new Ragdoll(m,dx/l*f+Math.sin(z.yaw)*z.v*.6,dz/l*f+Math.cos(z.yaw)*z.v*.6,z.hd,k),t:0,get loot(){return bodyL.get(z.id)||null},get done(){return bodyL.get(z.id)?.length===0},pool:null});
  if(corpses.size>BODY_N){const o=[...corpses.values()].filter(c=>c!==searching).sort((a,b)=>(b.done-a.done)||b.t-a.t)[0];if(o)o.t=Math.max(o.t,BODY_T)}}
function bury(c){scene.remove(c.m.g);c.m.skin.skeleton.dispose();if(c.pool)scene.remove(c.pool);corpses.delete(c.id)}
function simBodies(dt){for(const c of corpses.values()){c.t+=dt;c.rag.update(dt);const p=c.rag.p[0];
  if(c.rag.sleep&&!c.pool){c.pool=new THREE.Mesh(poolGeo,poolMat);const q=c.rag.p[1];c.pool.position.set((p.x+q.x)/2,floorAt((p.x+q.x)/2,(p.z+q.z)/2,p.y)+.012,(p.z+q.z)/2);c.pool.rotation.y=c.id;c.pool.receiveShadow=true;c.pool.scale.setScalar(.01);scene.add(c.pool)}
  if(c.pool&&c.pool.scale.x<.62)c.pool.scale.setScalar(Math.min(.62,c.pool.scale.x+dt*.12));
  c.m.g.visible=Math.hypot(p.x-cam.position.x,p.z-cam.position.z)<Math.min(110,scene.fog.far);if(c.pool)c.pool.visible=c.m.g.visible;
  if(c.t>BODY_T){c.m.g.position.y=-(c.t-BODY_T)*.12;if(c.pool)c.pool.visible=false;if(c.t>BODY_T+4)bury(c)}}}
let searching=null,searchT=0,searchNeed=1;
//#include wildlife.js
const models=new Map(),_g=new THREE.Vector3();
function view(dt,now){
  if(mine.m){me.job=myJob();me.se=!!searching;me.lock=me.st?null:lockPoint(searching);me.act=me.aim||fire||me.cd>0||now-(me.lastShot||0)<1600;me.hv=me.have.reduce((s,h,i)=>s|(h?1<<i:0),0);dress(mine.m,me,dt);if(!me.st)wallTuck(mine.m,me,dt);if(me.aim)for(const w of mine.m.back)w.visible=false}
  for(const m of mates.values()){const k=1-Math.exp(-dt*13);m.x=lerp(m.x,m.tx,k);m.y=lerp(m.y,m.ty,k);m.z=lerp(m.z,m.tz,k);m.face=turn(m.face,m.tf,dt*12);m.swing=Math.max(0,m.swing-dt*(WEP[m.w]?.sw||2.6));dress(m.m,m,dt);if(!m.st)wallTuck(m.m,m,dt);
    if(m.fl&&!m.beam){m.beam=new THREE.Mesh(new THREE.ConeGeometry(2.2,9,10,1,true).rotateX(-Math.PI/2).translate(0,0,4.6),new THREE.MeshBasicMaterial({color:'#fff0c0',transparent:true,opacity:.1,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.beam.position.set(0,.4,.25);m.m.up.add(m.beam)}if(m.beam){m.beam.visible=m.fl&&!m.st;if(m.beam.parent!==m.m.up)m.m.up.add(m.beam)}}
  haulView(dt);simOpen(dt);simGarages(dt);wildView(dt,now);dogView(dt);joView(dt);aidHold(dt);resMarks(now);
  for(const[id,m]of models)if(!zeds.has(id)){{scene.remove(m.g);m.skin.skeleton.dispose();models.delete(id)}}
  for(const z of zeds.values()){
    if(!net.host&&z.tx!==undefined&&!rides(z)){const k=1-Math.exp(-dt*11);z.x=lerp(z.x,z.tx,k);z.z=lerp(z.z,z.tz,k);z.yaw=turn(z.yaw,z.tyaw,dt*9);z.y=standAt(z.x,z.z,z.ty||0)}
    z.up=lerp(z.up||0,z.st===4?.82:0,1-Math.exp(-dt*9));if(z.st===3){if(!corpses.has(z.id))fell(z);continue}
    let m=models.get(z.id);if(m&&m.np!==undefined&&m.np!==noPack(z)){scene.remove(m.g);m.skin?.skeleton?.dispose();m=null}if(!m){m=enemyModel(z);scene.add(m.g);models.set(z.id,m)}
    m.g.visible=Math.hypot(z.x-cam.position.x,z.z-cam.position.z)<Math.min(150,scene.fog.far);m.g.position.set(z.x,Math.max(z.y,floorAt(z.x,z.z))+z.up,z.z);m.g.rotation.set(z.up*.5,z.yaw,0,'YXZ');if(!m.g.visible)continue;
    TYPES[z.t].own?wanderPose(m,z,dt):TYPES[z.t].gun?banditPose(m,z,dt):zedPose(m,z,dt,now);if(!isDown(z)&&z.t!==OX)wallTuck(m,z,dt);
  }
  // camera over the right shoulder, pulled in by walls
  if(mode==='menu'){if(creator){creatorView(dt);return}const a=now/26000;cam.position.set(Math.sin(a)*30+4,3.4+Math.sin(a*2)*.8,Math.cos(a)*34);cam.position.y+=height(cam.position.x,cam.position.z);cam.lookAt(Math.sin(a+2.2)*40,3,Math.cos(a+2.2)*40);torch.intensity=0;sky.position.copy(cam.position);peaks.position.set(cam.position.x,0,cam.position.z);cliffHz.value=Math.min(1,skyU.hz.value*1.7);return}
  if(me.car>=0&&!me.st&&carCam(dt)){$('scope').hidden=true;sightView(dt);return}torchBack();
  const f=fwd(),head=v3(me.x,me.y+(me.st?me.hb?.k===2?1.75:.7:(me.eyeC=lerp(me.eyeC??1.62,me.kd?.75:me.pr?.62:me.cr?1.22:1.62,1-Math.exp(-dt*(me.pr?4:10))),me.crh=lerp(me.crh??1.62,me.pr?.44:me.cr&&!(me.cv&&me.cv.top<LOWC&&!me.aim)?1.22:1.62,1-Math.exp(-dt*10)))-limpDip()-Math.abs(me.ln||0)*.05),me.z),rx=-Math.cos(me.yaw),rz=Math.sin(me.yaw);
  me.shd=lerp(me.shd??1,Math.abs(me.ln||0)>.25?Math.sign(me.ln):me.cv&&!me.aim&&rx*me.cv.nx+rz*me.cv.nz<-.35?-1:1,1-Math.exp(-dt*8));const sg=me.shd*(me.aim?.48:.6)+(me.ln||0)*LEAN*.9,sn=Math.sign(sg)||1,sd=Math.max(0,ray(head.x,head.y,head.z,rx*sn,0,rz*sn,Math.abs(sg)+.25,false)-.25)*sn;head.x+=rx*sd;head.z+=rz*sd;
  if(me.bino&&(me.st||ui||fire||!count('binoc')))me.bino=false;const scoped=!!me.bino,wantD=scoped?.3:me.aim?1.45:2.75;$('scope').hidden=!scoped;$('scope').classList.toggle('bino',!!me.bino);const free=Math.max(.25,ray(head.x,head.y,head.z,-f.x,-f.y,-f.z,wantD+.25)-.25);camD=free<camD?free:lerp(camD,Math.min(free,wantD),1-Math.exp(-dt*9));
  cam.position.copy(head).addScaledVector(f,-camD);cam.position.y=Math.max(cam.position.y,height(cam.position.x,cam.position.z)+.25);cam.rotation.set(me.pitch,me.yaw+Math.PI,0);
  camFeel(dt);
  if(camD<.7&&mine.m){mine.m.g.visible=false;gasSeen(false)}
  caCam(dt);
  const nf=me.bino?9:me.aim?me.w===8?32:42:62+runFov();if(Math.abs(nf-fov)>.1){fov=lerp(fov,nf,1-Math.exp(-dt*14));cam.fov=fov;cam.updateProjectionMatrix()}
  const gl=me.mods[me.w]&4;torch.distance=gl?62:38;torch.angle=gl?.4:.5;torch.intensity=me.fl&&!me.st?(gl?4.6:2.4)*carBeam():0;sky.position.copy(cam.position);
  sightView(dt);aimMark();
}
// ---------- HUD ----------
const logs=[];function log(s){if(cantDo.test(s)&&mayGest())gesture('nope');logs.push([s,performance.now()]);if(logs.length>5)logs.shift()}
$('comp').innerHTML=['N','NE','E','SE','S','SW','W','NW'].map(s=>`<span>${s}</span>`).join('');
const tags=new Map();
function tag(id,x,y,z,t,c){let e=tags.get(id);if(!e){e=document.createElement('div');e.className='tag';$('tags').append(e);tags.set(id,e)}e.live=true;const p=v3(x,y,z).project(cam);e.hidden=p.z>1;e.style.left=(p.x*.5+.5)*innerWidth+'px';e.style.top=(-p.y*.5+.5)*innerHeight+'px';e.style.color=c;txt(e,t)}
let teamKey='',compW=0,ammoWas='';addEventListener('resize',()=>compW=0);
function hud(dt,now){
  if(mode==='menu')return;bodyHud();const h=hourOf(g.t),W=WEP[me.w];
  txt($('clock'),`Day ${dayOf(g.t)}, ${String(Math.floor(h)).padStart(2,'0')}:${String(Math.floor(h%1*6)*10).padStart(2,'0')}`);
  hordeNews();{const d=dayOf(g.t),n=hm.next-d;txt($('horde'),hm.left>0?'Horde: '+hm.left+' left':n===0?h<22?'Horde tonight at 22:00':'':n>0?'Horde in '+n+(n===1?' day':' days'):'');$('horde').className=hm.left>0||n===0?'hot':''}
  const cw=compW||=$('comp').clientWidth;[...$('comp').children].forEach((e,i)=>{let a=(Math.PI-i*Math.PI/4-me.yaw)%(Math.PI*2);if(a>Math.PI)a-=Math.PI*2;if(a<-Math.PI)a+=Math.PI*2;const on=Math.abs(a)<1.25;if(on)e.style.left=Math.round(cw/2-a*cw/2.6)+'px';e.style.opacity=on?1:0});
  $('hp').style.width=me.hp+'%';$('st').style.width=me.stam+'%';$('fo').style.width=me.food+'%';$('wa').style.width=me.water+'%';for(const[i,w]of[['fon','food'],['wan','water']]){txt($(i),String(Math.ceil(me[w])));$(i).style.color=me[w]<20?'#ff8b6e':''}if(ui){if(me.use)bagDirty=true;ivTick(dt);drawBag()}txt($('hpn'),String(Math.ceil(me.hp)));$('hpn').style.color=me.hp<30?'#ff8b6e':'';
  const am=W.melee?W.n:me.mods[me.w]&NOMAG?`<small>no magazine / ${me.ammo[me.w]}${magNote(me.w)}</small>`:`${me.mag[me.w]} <small>/ ${me.ammo[me.w]}${magNote(me.w)}</small>`;if(am!==ammoWas)$('ammo').innerHTML=ammoWas=am;
  [...$('slots').children].forEach((e,i)=>{e.className=i===me.w?'on':'';e.hidden=!me.have[i]});
  $('hurt').style.opacity=Math.min(1,me.hurt*.8+(me.hp<30&&!me.st?.35+.15*Math.sin(now/250):0));
  markT-=dt;$('mark').style.opacity=markT>0?1:0;$('mark').style.color=markH?'#ff6a4a':'#fff';$('cross').style.opacity=me.st||W.melee?.35:1;
  txt($('room'),mode==='solo'?'':'Room '+net.code);
  const team=[{id:net.id,n:name,hp:me.hp,c:net.slot,st:me.st,safe:me.safe},...mates.values()],key=JSON.stringify(team.map(m=>[m.n,Math.ceil(m.hp),m.c,m.st,m.safe,g.k[m.id]]));
  if(key!==teamKey){teamKey=key;$('team').replaceChildren(...team.map(m=>{const d=document.createElement('div');d.style.setProperty('--c',PCOL[m.c]);d.textContent=`${m.n}: ${m.st===1?'down':m.st===2?'dead':m.safe?'getting ready':(g.k[m.id]||0)+(g.k[m.id]===1?' kill':' kills')}`;const u=document.createElement('u'),i=document.createElement('i');i.style.width=clamp(m.hp,0,100)+'%';u.append(i);d.append(u);return d}))}
  for(const e of tags.values())e.live=false;
  for(const m of mates.values())if(m.st<2){const d=Math.round(Math.hypot(m.x-me.x,m.z-me.z));tag(m.id,m.x,m.y+(m.st?1.1:2.15),m.z,m.n+(m.st?' needs help, '+m.bl+' s':d>12?' '+d+' m':''),m.st?'#ff8b6e':'#fff')}
  wanderTags(now);dogTags();chatTick(now);
  me.bags.forEach((b,i)=>tag('bag'+i,b.x,b.y+.9,b.z,'Your things '+Math.round(Math.hypot(b.x-me.x,b.z-me.z))+' m','#ffe08a'));
  jobTags();
  if(hm.h){const d=Math.round(Math.hypot(hm.h.x-me.x,hm.h.z-me.z));if(d>14)tag('home',hm.h.x,3.2,hm.h.z,'Home '+d+' m','#b9d6a4')}
  const helper=[...mates.values()].find(m=>m.rv===net.id);
  actMark();for(const[k,e]of tags)if(!e.live){e.remove();tags.delete(k)}
  const nt=nearTip(),hint=(me.st||ui||!$('pause').hidden?'':me.bed?(mates.size&&[...mates.values()].some(m=>!m.safe&&!m.bed)?'Waiting for your friends to go to bed. Move to get up':'Sleeping…'):me.rv?'Reviving '+(mates.get(me.rv)?.n||'')+' '+Math.min(100,Math.max(0,Math.round(me.rvT/reviveT()*100)))+'%':me.heal?'Bandaging…':me.use?(me.use.cook?'Cooking…':ITEMS[me.use.k].v?ITEMS[me.use.k].v:ITEMS[me.use.k].food>(ITEMS[me.use.k].water||0)?'Eating…':'Drinking…'):me.re?'Reloading…':gasTip()?gasTip():nt?nt:shoveHint()?shoveHint():nearOpen()?'Q: close the '+nearOpen().name:selfTip()?selfTip():me.hp<50&&me.band?'H: use a bandage':me.food<20&&me.items.some(i=>ITEMS[i.k].food>10)?'X: eat something':me.water<20&&me.items.some(i=>ITEMS[i.k].water>10&&!ITEMS[i.k].ill)?'X: drink something':me.mods[me.w]&NOMAG?spareMag(me.w)?'R: put the magazine in':'This gun has no magazine. Find a '+ITEMS['mag'+me.w].n:W.mag&&!me.mag[me.w]&&!me.ammo[me.w]?'Out of ammo. Press 1 for a hand weapon':talkHint()?talkHint():swimTip()?swimTip():vltTip()?vltTip():!armed()&&now-bornAt<9e4?'You have no weapon. Search houses for one':'');setTip(hint,nt&&hint===nt?actRows():null);
  const big=!me.st&&now<endT?endWords():me.st===1?['You are down',helper?helper.n+' is helping you':haulerOf(net.id)?haulerOf(net.id).n+' is getting you out. '+Math.ceil(me.bleed)+' s left':mates.size?'A friend can revive you. '+Math.ceil(me.bleed)+' s left':'']:me.st===2?['You died','Back in '+Math.ceil(me.bleed)+' s. Your things stay where you fell.']:['',''];
  const bk=big.join('|');if($('big').k!==bk){$('big').k=bk;$('big').textContent=big[0];if(big[1]){const s=document.createElement('small');s.textContent=big[1];$('big').append(s)}}
  while(logs[0]&&now-logs[0][1]>5000)logs.shift();drawLog();hudFeel(dt);
  carHud();
}

// ---------- menus ----------
$('name').value=save('name')||'';$('sens').value=sens;$('vol').value=vol;
$('sens').oninput=e=>save('sens',sens=+e.target.value);$('vol').oninput=e=>{save('vol',vol=+e.target.value);if(master)master.gain.value=vol};
function begin(m){
  mode=m;name=clean($('name').value);save('name',name);g={t:0,k:{}};zeds.clear();mates.clear();thinAll();heardShots.clear();for(const c of[...corpses.values()])bury(c);clearObjs();wildReset();clearDogs();if(m==='join'){clearHome();wd={id:'',n:''}}else loadWorld($('world').value);enterSlot(m==='join'?net.wid:wd.id,m!=='join');if(mine.m)scene.remove(mine.m.g);closeCreator(false);mine.m=outfit(net.slot,undefined,me.lk);wakeUp();arrive=m==='join';me.safe=true;saveT=8;restock();feelT0=performance.now();ivFirst=true;   // nobody is attacked until they press Play
 
  if(net.host){nightK=0;spawnZeds(5,24,72,everyone(),true)}
  $('menu').hidden=true;$('hud').hidden=false;$('invite').hidden=m==='solo';$('pcode').textContent=net.code;$('ptitle').textContent=m==='host'?'Your room is open':m==='join'?'You are in':'Paused';$('pmsg').textContent='';
}
function quit(){feelT0=Infinity;store();closeBag(false);clearObjs();clearThrows();wildReset();clearDogs();clearHome();wd={id:'',n:''};fireL.intensity=0;playing=false;if(document.pointerLockElement)document.exitPointerLock();mode='menu';net.close();for(const m of mates.values())scene.remove(m.m.g);mates.clear();zeds.clear();for(const c of[...corpses.values()])bury(c);for(const s of spots)stock(s,null);for(const b of me.bags)scene.remove(b.m);me.bags=[];if(mine.m){scene.remove(mine.m.g);mine.m=null}for(const e of tags.values())e.remove();tags.clear();g.t=0;$('menu').hidden=false;$('pause').hidden=true;$('hud').hidden=true;showWorlds()}
let pausedAt=0,regrab=false;
function pause(){closeBag(false);playing=false;pausedAt=performance.now();keys.clear();fire=me.aim=false;if(mode!=='menu')$('pause').hidden=false}
function play(){wake();$('pmsg').textContent='';const go=()=>{playing=true;$('pause').hidden=true};if(nolock)return go();
  const bad=()=>{if(hadLock)$('pmsg').textContent='Click Play again in a second.';else{nolock=true;go()}};try{const p=$('c').requestPointerLock();if(p?.catch)p.catch(bad)}catch{bad()}goFull()}
// Esc closes the menu and the backpack too. In a window the browser lets go of the mouse while Esc is down, so take it when Esc comes up. If the browser says no, the next key or click takes it
function grabMouse(){try{$('c').requestPointerLock()?.catch?.(()=>{})}catch{}}
function unpause(){wake();$('pmsg').textContent='';playing=true;$('pause').hidden=true;regrab=true}
for(const n of['keydown','keyup'])addEventListener(n,e=>{if(regrab&&playing&&!ui&&!nolock&&!document.pointerLockElement&&(n==='keyup'||e.code!=='Escape'))grabMouse()});
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement){hadLock=true;regrab=false;playing=true;$('pause').hidden=true}else if(!nolock&&!ui)pause()});
const busy=b=>{for(const i of['host','solo','join'])$(i).disabled=b};
$('solo').onclick=()=>{begin('solo');$('pause').hidden=false;play()};
$('host').onclick=async()=>{wake();busy(true);$('msg').textContent='Opening a room…';try{await net.hostGame();$('msg').textContent='';begin('host');$('pause').hidden=false}catch(e){net.close();$('msg').textContent=e.message}busy(false)};
$('join').onclick=async()=>{wake();const code=$('code').value.trim().toUpperCase();if(code.length!==5){$('msg').textContent='Type the 5-letter code your friend sees after pressing Host a game.';return}busy(true);$('msg').textContent='Connecting to '+code+'…';try{const n=await net.joinGame(code,slotFor);if(n)$('name').value=n;$('msg').textContent='';if(!n){busy(false);return}begin('join');$('pause').hidden=false}catch(e){if(creator?.k==='join')closeCreator(false);$('msg').textContent=e.message}busy(false)};
$('code').onkeydown=e=>{if(e.key==='Enter')$('join').click()};
$('resume').onclick=play;$('leave').onclick=quit;
$('copy').onclick=()=>{const t=location.protocol.startsWith('http')?location.href.split('#')[0]+'#'+net.code:'Grimfield room code: '+net.code;navigator.clipboard?.writeText(t).then(()=>$('pmsg').textContent='Copied: '+t,()=>$('pmsg').textContent=t)};
const fromLink=()=>{const c=location.hash.slice(1).toUpperCase();if(/^[A-Z]{5}$/.test(c)){$('code').value=c;$('msg').textContent='Invited to room '+c+'. Type your name and press Join.'}};fromLink();addEventListener('hashchange',fromLink);
addEventListener('beforeunload',()=>{store();net.close()});

// ---------- loop. A worker keeps the host's world running while its tab is in the background ----------
let last=performance.now();
function sim(dt){if(playing)me.safe=false;if(mode==='menu'||(mode==='solo'&&!playing))return;g.t+=dt;if(net.host){simZeds(dt);simAnimals(dt);simDogs(dt);simJonas(dt)}simMe(dt);oxTouch(dt);simThrows(dt);thrHud();simBuilds(dt)}
function step(now){const dt=Math.min(.25,Math.max(0,(now-last)/1000));last=now;for(let r=dt;r>0;r-=.034)sim(Math.min(r,.034));simCars(dt);smashTick(dt);netTick(now);return dt}
// hidden: nobody sees this tab, but a host's friends are still playing in it. Everything goes on except the drawing
function frame(now,hidden){if(!hidden)requestAnimationFrame(frame);try{const dt=step(now);light(creator?10.5:mode==='menu'?18.6:hourOf(g.t),creator?creator.x:mode==='menu'?0:me.x,creator?creator.z:mode==='menu'?0:me.z);weatherLook(dt,now);view(dt,now);viceView();smokeTick(dt);sndTick(dt,now);simHatches(dt);simBodies(dt);simFeel(dt);if(mode!=='menu'&&(mode!=='solo'||playing)){simFires(dt,now);dropsT(dt);simDoors(dt);simCrates(dt,now)}explore(dt,now);simStory(dt,now);simQuest2(dt);viewQuest2(dt,now);showShelves();outLook(dt,now);fly(now/1000);skyU.t.value=now/1000;eye.value.copy(cam.position);peaks.position.set(cam.position.x*.92,0,cam.position.z*.92);sky.position.copy(cam.position);(camY=cam.position.y,updatePlants(scene,cam.position.x,cam.position.z,dt));cullTrees(cam,scene.fog.far);if(!hidden)tune(dt);fx(dt);if(!hidden){winterView(dt,now);shadowTurn();ren.render(scene,cam);sightDraw()}hud(dt,now);if(!hidden)fpsTick(now)}catch(e){console.error(e)}}
try{const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),66)'])));w.onmessage=()=>{if(document.hidden)frame(performance.now(),true)}}catch{}
window.GF={pick,receive,packT:{lookBody,ownSet},wheels:{wrecks,carBy,nearWreck,useWreck,useCar,wheelSeen,wheelAim,mine:()=>mine.m},feel:{hab:k=>hash(k,0)*HABN|0,CF,flies,moves1,shells,treeMove,builds,gone1,addBuild,gesture,camHit,placeBuild,chop,pump,dress,outfit,zedPose,log},smashTick,builds,addBuild,explode:o=>explode(o),carPose:pose,knocks,height,floorAt,downs,knocksNear,knockDown,knockDue,falling,lay,allBroken,reactLoad,inFree,driveStep,cols,pieces,nearParts,gush,walk,testSolid:o=>{solid(o);return()=>{o.off=true}},carShape,dent,crashDent,carWorn,impact,climb:{near:()=>near.use,useLad,floorMap,towerAt,upSpot},acts,gasUse,gasKey,get choices(){return[actL,actNow,actRows()]},SV,bodyL,lootId,lootList,lootReady,takeFrom,putInto,wreckGlass,tubes,streetLamps,opened,openers,wild:{animals,burrows,crows,flocks,atHome,SLOT,plants:plantsWild,picked,spawnDeer,newAnimal,hitAnimal,spook,castSpot,strike,wildKey,everyone},hitZed,broken,glassList,streetLamps,smash,breakAlong,impact,paneIn,noise,lose,crates,callDrop,level,learn,room,job:()=>hm.job,offers:()=>hm.offers,body,sim,cars,askCar,leaveCar,simCars,carSave,inHome,hourOf,dayOf,hm,homes,traps,worlds,ask,hostHome,hordeOn,storeWorld,get wd(){return wd},near,placeSpikes,drops,fires,boxes,pumps,count,give,openBag,closeBag,takeAll,putDown,buildFire,store,readSave,trees:plants.trees,ITEMS,icons,get ui(){return ui},corpses,fell,three:ren,cam,light,tune:v=>{pinned=true;lv=low?3:v<.5?2:v<.9?1:0;quality()},level2:n=>{pinned=true;lv=n;quality()},get gfx(){return[gfx,lv]},me,zeds,mates,net,spots,get g(){return g},set play(v){playing=v},keys,info:ren.info,hurt,addZed,swap,view:()=>[mode,playing]};
//#include together.js
//#include walkie.js
//#include chat.js
//#include events.js
//#include ox.js
//#include speak.js
//#include ears.js
//#include speakmore.js
//#include radiodata.js
//#include radio.js
//#include jonas.js
//#include shove.js
//#include haul.js
//#include quest2.js
//#include tom.js
//#include residents.js
//#include trips.js
//#include wits.js
//#include people.js
//#include survival.js
//#include lively.js
//#include app.js
// The saved worlds are read here, after every included file, because reading them needs code from all of them
// worlds from before homes existed only had a day count in the survivor's save
if(save('worlds')===null){const o=charOf(jsonOf('char'));if(o&&o.t>20)putWorlds([{v:1,id:newId(),n:name,t:o.t,at:Date.now(),nx:0,h:null,it:[],cap:24,tr:[],dr:[]}])}
showWorlds();
makeIcons();drawSlots();
// draw one of everything once, so nothing has to be prepared in the middle of a fight
{const tmp=new THREE.Group(),show=[bits,fm,...lines,...bodyShow],on=show.map(o=>o.visible);show.forEach(o=>o.visible=true);scene.add(tmp);view(0,0);eye.value.copy(cam.position);updatePlants(scene,cam.position.x,cam.position.z,0);cullTrees(cam,240);light(18.6,0,0);shadowTurn();
 const f=new THREE.Vector3();cam.getWorldDirection(f);const put=(o,i)=>{o.position.set(cam.position.x+f.x*9+(i%6-3)*.8,cam.position.y-1,cam.position.z+f.z*9+(i/6|0)*.8);tmp.add(o)};let i=0;
 for(let c=0;c<4;c++)put(playerModel(c).g,i++);for(let k=0;k<8;k++)put(zombieModel(0,k).g,i++);for(let k=0;k<4;k++){put(zombieModel(1,k).g,i++);put(zombieModel(2,k).g,i++)}
 for(const k in ITEMS)if(!ITEMS[k].wear||k==='hat')put(itemModel(k),i++);put(deerModel(true),i++);put(rabbitModel(),i++);put(rodMesh(),i++);put(fireModel(),i++);put(spikeModel(),i++);put(chestModel(),i++);put(toolModel(),i++);put(lampModel(),i++);for(const q of[carSpots[0]].filter(Boolean)){const m=carModel(q,0);m.lamps.visible=true;put(m.g,i++)}put(radioModel(),i++);put(gasHose(),i++);put(new THREE.Mesh(tri([0,0,0,.1,0,0,0,.1,0]),jagM),i++);put(beaconModel(),i++);put(supplyModel(),i++);put(planeModel(),i++);for(let k=0;k<3;k++)put(partModel(k),i++);for(let t=3;t<6;t++)for(let k=0;k<4;k++)put(zombieModel(t,k).g,i++);put(weaponModel(AXE),i++);for(let t=6;t<TYPES.length;t++)put(enemyModel({t,id:1,k:1}).g,i++);put(traderModel().g,i++);put(wanderModel({t:W0+3,k:SOL+1}).g,i++);put(wreckModel(),i++);put(tessModel().g,i++);put(joModel().g,i++);{const p=new THREE.Mesh(poolGeo,poolMat);p.receiveShadow=true;put(p,i++)}
 put(new THREE.Mesh(new THREE.ConeGeometry(1,1,8,1,true),new THREE.MeshBasicMaterial({color:'#fff0c0',transparent:true,opacity:.1,depthWrite:false,side:THREE.DoubleSide,fog:false})),i++);
 for(const p of tmp.children)p.traverse(o=>o.frustumCulled=false);ren.render(scene,cam);scene.remove(tmp);show.forEach((o,k)=>o.visible=on[k])}
if($('msg').textContent==='Loading the world…')$('msg').textContent='';busy(false);last=performance.now();requestAnimationFrame(frame);
},60);   // let the menu appear before the world is built
