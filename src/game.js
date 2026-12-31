{
const $=i=>document.getElementById(i),txt=(e,t)=>{if(e.textContent!==t)e.textContent=t},rand=(a,b)=>a+Math.random()*(b-a),F=v=>Number.isFinite(v)?v:0,r1=v=>Math.round(v*100)/100;
const save=(k,v)=>{try{if(v===undefined)return localStorage.getItem('gf-'+k);localStorage.setItem('gf-'+k,v)}catch{return null}};
// ---------- renderer ----------
const ren=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});
ren.outputEncoding=THREE.sRGBEncoding;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(65,1,.08,400);cam.rotation.order='YXZ';scene.add(cam);
scene.fog=new THREE.Fog(0xffffff,40,190);
MAT=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});MAT.shadowSide=THREE.DoubleSide;
const hemi=new THREE.HemisphereLight(0xffffff,0x7c7a58,.6),sun=new THREE.DirectionalLight(0xffffff,1);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-45,right:45,top:45,bottom:-45,near:1,far:170});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;
scene.add(hemi,sun,sun.target);
const torch=new THREE.SpotLight(0xfff0cc,0,38,.5,.5,1.2);cam.add(torch,torch.target);torch.position.set(.25,-.1,0);torch.target.position.set(0,0,-10);
const sky=new THREE.Mesh(new THREE.SphereGeometry(300,16,12),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},s:{value:new THREE.Vector3()},k:{value:1}},
  vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec3 v;uniform vec3 a,b,s;uniform float k;void main(){vec3 d=normalize(v);vec3 c=mix(b,a,smoothstep(0.,.45,d.y));float q=dot(d,s);c=mix(c,vec3(1.,.95,.8),smoothstep(.9985,.999,q)*k);c+=vec3(1.,.6,.3)*pow(max(q,0.),24.)*.22*k;gl_FragColor=vec4(c,1.);}'}));
sky.frustumCulled=false;scene.add(sky);
buildWorld(scene,MAT);
let low=save('low')==='1';
function size(){ren.setPixelRatio(low?Math.min(1,devicePixelRatio):Math.min(1.5,devicePixelRatio||1));ren.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
function quality(){sun.castShadow=!low;size()}addEventListener('resize',size);quality();

// ---------- day and night: 1 game hour is 20 seconds ----------
const C=h=>new THREE.Color(h),K={dt:C('#5b98c6'),db:C('#d3ded4'),st:C('#6d7fa6'),sb:C('#f0a665'),nt:C('#0a1220'),nb:C('#1a2734')};
const hourOf=t=>(8+t/20)%24,dayOf=t=>1+Math.floor((8+t/20)/24);
let nightK=0;
function light(hour,x,z){
  const e=hour>5&&hour<21?Math.sin((hour-5)/16*Math.PI):-.2,day=smooth(e/.35),dusk=smooth((e+.05)/.12)*(1-smooth((e-.12)/.4)),az=(hour-13)/16*Math.PI;
  nightK=1-smooth(e/.22);
  const u=sky.material.uniforms;u.a.value.copy(K.nt).lerp(K.st,dusk).lerp(K.dt,day);u.b.value.copy(K.nb).lerp(K.db,day).lerp(K.sb,dusk*.9);
  scene.fog.color.copy(u.b.value).convertSRGBToLinear();scene.fog.near=lerp(38,8,nightK);scene.fog.far=lerp(185,85,nightK);
  const el=Math.max(.16,e)*1.05,dir=nightK>.9?new THREE.Vector3(.4,.8,.3):new THREE.Vector3(Math.sin(az)*Math.cos(el),Math.sin(el),.45*Math.cos(el));dir.normalize();
  u.s.value.copy(dir);u.k.value=1-nightK;
  sun.color.set('#fff2d6').lerp(C('#ff9a55'),dusk).lerp(C('#6f8fc0'),nightK).convertSRGBToLinear();sun.intensity=lerp(lerp(.7,1.25,day),.2,nightK);
  hemi.color.set('#cfe2f0').lerp(C('#5a7499'),nightK).convertSRGBToLinear();hemi.groundColor.set('#8d8560').lerp(C('#20262a'),nightK).convertSRGBToLinear();hemi.intensity=lerp(.85,.5,nightK);
  x=Math.round(x);z=Math.round(z);const y=height(x,z);sun.target.position.set(x,y,z);sun.position.set(x+dir.x*80,y+dir.y*80,z+dir.z*80);
}

// ---------- sound ----------
let ac=null,master,vol=+(save('vol')??.6),noiseBuf;
function wake(){try{if(!ac){ac=new AudioContext();master=ac.createGain();master.gain.value=vol;master.connect(ac.destination);noiseBuf=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}if(ac.state==='suspended')ac.resume().catch(()=>{})}catch{}}
function burst(freq,dur,v,type='lowpass',rate=1){if(!ac||ac.state!=='running'||v<.004)return;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),q=ac.createGain(),t=ac.currentTime;s.buffer=noiseBuf;s.playbackRate.value=rate;f.type=type;f.frequency.setValueAtTime(freq*3,t);f.frequency.exponentialRampToValueAtTime(freq*.4,t+dur);q.gain.setValueAtTime(v,t);q.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f).connect(q).connect(master);s.start(t,Math.random()*.5,dur+.05)}
function tone(a,b,dur,v,type='sawtooth',lp=600){if(!ac||ac.state!=='running'||v<.004)return;const o=ac.createOscillator(),f=ac.createBiquadFilter(),q=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.linearRampToValueAtTime(b,t+dur);f.type='lowpass';f.frequency.value=lp;q.gain.setValueAtTime(.001,t);q.gain.linearRampToValueAtTime(v,t+dur*.25);q.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(f).connect(q).connect(master);o.start(t);o.stop(t+dur+.05)}
const far=(x,z)=>1/(1+Math.hypot(x-me.x,z-me.z)*.09);
const gunSound=(w,k)=>{const s=WEP[w].snd;if(s){burst(s[0],s[1]*1.6,s[2]*k);tone(140,45,.12,s[2]*k*.5,'triangle')}else burst(900,.12,.12*k,'bandpass')};

// ---------- state ----------
let mode='menu',playing=false,nolock=false,hadLock=false,name=save('name')||'Survivor';
let g={t:0,k:{}};const zeds=new Map(),mates=new Map();   // mates: the other players
const SPAWN=[[-3,14],[3,-14],[-66,3],[66,-3],[3,76],[-70,-7]];
const me={x:0,y:0,z:0,vy:0,v:0,face:0,yaw:0,pitch:-.05,hp:100,stam:100,st:0,bleed:0,w:0,have:[1,1,0,0],mag:[0,12,0,0],ammo:[0,24,0,0],band:2,cd:0,re:0,heal:0,sh:0,ml:0,swing:0,fl:0,rv:null,rvT:0,rev:0,bag:null,recoil:0,aim:false,hurt:0};
const mine={m:null,ws:null};
function outfit(c){const m=playerModel(c);m.wm=WEP.map((_,i)=>{const w=weaponModel(i);w.visible=false;if(i){w.position.set(-.13,.5,.42);m.up.add(w)}else{w.position.set(0,-.62,.12);w.rotation.x=1.35;m.R.add(w)}return w});scene.add(m.g);return m}
function fresh(near){
  Object.assign(me,{hp:100,stam:100,st:0,bleed:0,w:1,have:[1,1,0,0],mag:[0,12,0,0],ammo:[0,24,0,0],band:2,cd:0,re:0,heal:0,vy:0,rv:null,swing:0});
  let p=SPAWN[Math.random()*SPAWN.length|0];const pal=[...mates.values()].find(m=>m.st===0);
  if(near&&pal)for(let i=0;i<60;i++){const a=rand(0,6.28),d=rand(14,30),x=pal.x+Math.cos(a)*d,z=pal.z+Math.sin(a)*d;if(Math.abs(x)<130&&Math.abs(z)<130&&inFree(x,z)&&![...zeds.values()].some(q=>q.st!==3&&Math.hypot(q.x-x,q.z-z)<12)){p=[x,z];break}}
  me.x=p[0]+rand(-1,1);me.z=p[1]+rand(-1,1);me.y=height(me.x,me.z);me.yaw=me.face=Math.atan2(-me.x,-me.z);me.pitch=-.05;
}

// ---------- zombies (run by the host) ----------
const TYPES=[{hp:70,v:2.5,idle:.7,d:10,r:.42,s:1},{hp:50,v:5.1,idle:1,d:8,r:.4,s:.96},{hp:300,v:2.1,idle:.6,d:28,r:.62,s:1.22}];
let zid=1,spawnT=0,flowT=0;const flows=new Map();
const FW=80;const fq=new Int32Array(FW*FW);
function flow(p){
  const x0=Math.floor(p.x)-FW/2,z0=Math.floor(p.z)-FW/2,d=flows.get(p.id)?.d||new Uint16Array(FW*FW);d.fill(65535);
  let h=0,t=0;const s=FW/2*FW+FW/2;d[s]=0;fq[t++]=s;
  while(h<t){const i=fq[h++],v=d[i]+1,cx=i%FW,cz=i/FW|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const x=cx+a,z=cz+b;if(x<0||z<0||x>=FW||z>=FW)continue;const j=z*FW+x;if(d[j]!==65535||!inFree(x0+x,z0+z))continue;d[j]=v;fq[t++]=j}}
  flows.set(p.id,{x0,z0,d});
}
function route(z,p){                          // next step towards player p, around walls and through doors
  const f=flows.get(p.id),dx=p.x-z.x,dz=p.z-z.z,l=Math.hypot(dx,dz)||1,straight=[dx/l,dz/l];if(!f||l<1.6)return straight;
  let cx=Math.floor(z.x)-f.x0,cz=Math.floor(z.z)-f.z0;const at=(x,y)=>x<0||y<0||x>=FW||y>=FW?65535:f.d[y*FW+x];
  let best=at(cx,cz);
  for(let k=0;k<3;k++){let bx=cx,bz=cz;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){if(!a&&!b)continue;if(a&&b&&(at(cx+a,cz)===65535||at(cx,cz+b)===65535))continue;const v=at(cx+a,cz+b);if(v<best){best=v;bx=cx+a;bz=cz+b}}if(bx===cx&&bz===cz)break;cx=bx;cz=bz}
  if(best===65535)return straight;const ax=f.x0+cx+.5-z.x,az=f.z0+cz+.5-z.z,m=Math.hypot(ax,az);return m<.05?straight:[ax/m,az/m];
}
const everyone=()=>[{id:net.id,x:me.x,y:me.y,z:me.z,st:me.st,sh:me.sh,w:me.w,safe:me.safe},...mates.values()];
function addZed(x,z,t){const T=TYPES[t];zeds.set(zid,{id:zid,t,x,z,y:height(x,z),yaw:rand(0,6.28),hp:T.hp,st:0,k:0,tg:null,at:0,kx:0,kz:0,stg:0,wa:rand(0,6),wt:0,v:0});zid++}
function spawnZeds(n,min,max,pl){for(let i=0;i<n;i++)for(let j=0;j<20;j++){
  const p=pl[Math.random()*pl.length|0],a=rand(0,6.28),d=rand(min,max),x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;
  if(Math.abs(x)>136||Math.abs(z)>136||!inFree(x,z)||pl.some(q=>Math.hypot(q.x-x,q.z-z)<min))continue;
  const q=Math.random(),day=dayOf(g.t);addZed(x,z,q<.04+Math.min(.08,day*.012)?2:q<(nightK>.5?.3:.12)?1:0);break}}
function hitZed(i,d,kx,kz,by){
  const z=zeds.get(i);if(!z||z.st===3)return;z.hp-=d;z.kx+=kx;z.kz+=kz;z.stg=z.t===2?.08:.28;z.tg=by;z.al=8;
  if(z.hp<=0){z.st=3;z.dt=0;g.k[by]=(g.k[by]||0)+1}
}
const heardShots=new Map();
function simZeds(dt){
  const pl=everyone(),up=pl.filter(p=>p.st===0&&!p.safe);
  flowT-=dt;if(flowT<0){flowT=.35;for(const p of up)flow(p);for(const id of flows.keys())if(!up.some(p=>p.id===id))flows.delete(id)}
  for(const p of pl){const o=heardShots.get(p.id);if(o!==undefined&&o!==p.sh&&p.w>0)for(const z of zeds.values())if(z.st===0&&Math.hypot(z.x-p.x,z.z-p.z)<(p.w===1?38:52)){z.tg=p.id;z.al=10}heardShots.set(p.id,p.sh)}
  spawnT-=dt;const alive=[...zeds.values()].filter(z=>z.st!==3).length,want=Math.min(38,Math.round((nightK>.5?13:7)+pl.length*(nightK>.5?6:4)+Math.min(8,dayOf(g.t)*1.5)));
  if(spawnT<0&&alive<want){spawnT=nightK>.5?1:2.2;spawnZeds(1,32,58,pl)}
  for(const z of zeds.values()){
    const T=TYPES[z.t];if(z.st===3){z.dt+=dt;if(z.dt>7)zeds.delete(z.id);continue}
    let near=null,nd=1e9;for(const p of up){const d=Math.hypot(p.x-z.x,p.z-z.z);if(d<nd){nd=d;near=p}}
    if(!pl.some(p=>Math.hypot(p.x-z.x,p.z-z.z)<95)){zeds.delete(z.id);continue}
    let p=up.find(q=>q.id===z.tg);z.al=Math.max(0,(z.al||0)-dt);
    z.lk=(z.lk||rand(0,.5))-dt;
    if(near&&z.lk<0){z.lk=.4;const fwd=Math.cos(Math.atan2(near.x-z.x,near.z-z.z)-z.yaw),see=nd<(fwd>.2?26:9);
      if(see&&(nd<5||ray(z.x,z.y+1.5,z.z,(near.x-z.x)/nd,(near.y-z.y)/nd,(near.z-z.z)/nd,nd,false)>=nd-.1)){if(!p||nd<Math.hypot(p.x-z.x,p.z-z.z)-3)z.tg=near.id;p=up.find(q=>q.id===z.tg);z.al=9}}
    if(!p||(!z.al&&Math.hypot(p.x-z.x,p.z-z.z)>14)){p=null;z.tg=null}
    let mx=0,mz=0,v=0;z.stg=Math.max(0,z.stg-dt);z.at=Math.max(0,z.at-dt);
    if(p){const d=Math.hypot(p.x-z.x,p.z-z.z),reach=1.35*T.s+.1;
      if(z.st===2){if(z.at<=.65&&!z.done){z.done=1;z.k++}if(z.at<=0)z.st=1}
      if(z.st!==2){z.st=1;if(d<reach&&Math.abs(p.y-z.y)<1.6&&!z.stg){z.st=2;z.at=1.15;z.done=0}else if(d>.9)[mx,mz]=route(z,p),v=T.v*(nightK>.5?1.15:1)}
      if(!v)z.yaw=turn(z.yaw,Math.atan2(p.x-z.x,p.z-z.z),dt*6);
    }else{z.st=0;z.wt-=dt;if(z.wt<0){z.wt=rand(2,6);z.wa=Math.random()<.35?null:rand(0,6.28)}if(z.wa!==null){mx=Math.sin(z.wa);mz=Math.cos(z.wa);v=T.idle}}
    if(z.stg)v*=.15;
    if(v)z.yaw=turn(z.yaw,Math.atan2(mx,mz),dt*5);
    for(const o of zeds.values())if(o!==z&&o.st!==3){const dx=z.x-o.x,dz=z.z-o.z,d=dx*dx+dz*dz;if(d<.7&&d>0){const l=Math.sqrt(d);z.x+=dx/l*dt*1.3;z.z+=dz/l*dt*1.3}}
    const ox=z.x,oz=z.z;z.x+=(mx*v+z.kx)*dt;z.z+=(mz*v+z.kz)*dt;const kk=Math.exp(-7*dt);z.kx*=kk;z.kz*=kk;push(z,.32,z.y);z.y=height(z.x,z.z);
    z.v=v?Math.hypot(z.x-ox,z.z-oz)/dt:0;if(z.st===0&&v&&z.v<v*.3)z.wt=0;
  }
}
const turn=(a,b,k)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return a+clamp(d,-k,k)*Math.min(1,Math.abs(d)*3+.05)};

// ---------- network glue ----------
const pack=()=>({n:name,c:net.slot,p:[r1(me.x),r1(me.y),r1(me.z),r1(me.face),r1(me.pitch)],v:r1(me.v),w:me.w,st:me.st,hp:Math.ceil(me.hp),sh:me.sh,ml:me.ml,fl:me.fl,rv:me.rv,re:me.re>0?1:0,bl:Math.ceil(me.bleed),sf:me.safe?1:0});
function takeState(id,s){
  if(!s||!Array.isArray(s.p))return;let m=mates.get(id);if(!m){m={id,x:F(s.p[0]),y:F(s.p[1]),z:F(s.p[2]),face:F(s.p[3]),sh:F(s.sh),ml:F(s.ml),swing:0};mates.set(id,m)}
  m.n=clean(s.n);m.tx=clamp(F(s.p[0]),-160,160);m.ty=clamp(F(s.p[1]),-5,60);m.tz=clamp(F(s.p[2]),-160,160);m.tf=F(s.p[3]);m.pitch=clamp(F(s.p[4]),-1.5,1.5);m.v=F(s.v);m.w=clamp(F(s.w)|0,0,3);m.hp=F(s.hp);m.fl=!!s.fl;m.rv=s.rv||null;m.bl=F(s.bl);m.safe=!!s.sf;
  const c=clamp(F(s.c)|0,0,3);if(c!==m.c){if(m.m)scene.remove(m.m.g);m.c=c;m.m=outfit(c)}
  const st=F(s.st);if(st===1&&m.st===0)log(m.n+' is down');m.st=st;
  if(s.sh!==m.sh){if(F(s.sh)>m.sh)mateShot(m);m.sh=F(s.sh)}if(s.ml!==m.ml){m.swing=1;m.ml=F(s.ml)}m.raw=s;
}
function mateGone(id){const m=mates.get(id);if(!m)return;scene.remove(m.m.g);mates.delete(id);delete g.k[id];log(m.n+' left')}
net.on={join:(id,slot,n)=>log(n+' joined'),leave:mateGone,
  state:(id,s)=>{if(mode!=='menu'&&s){s.c=net.conns.get(id)?.slot;takeState(id,s)}},
  event:(from,e)=>{if(!e||mode==='menu')return;
    if(e.k==='hit'&&net.host)hitZed(e.i,clamp(F(e.d),0,200),clamp(F(e.x),-9,9),clamp(F(e.z),-9,9),from);
    if(e.k==='rev'){if(e.to===net.id)revived();else if(net.host)net.event(e,e.to)}},
  world:m=>{if(mode!=='join'||!m.g||!Array.isArray(m.z))return;g={t:F(m.g.t),k:m.g.k||{}};
    const got=new Set();for(const a of m.z){const id=a[0];got.add(id);let z=zeds.get(id);const x=F(a[2])/10,zz=F(a[3])/10;if(!z){z={id,t:clamp(a[1]|0,0,2),x,z:zz,yaw:F(a[4])/10,k:a[6],y:0,v:0};zeds.set(id,z)}z.tx=x;z.tz=zz;z.tyaw=F(a[4])/10;z.st=a[5];z.k=a[6];z.v=F(a[7])/10}
    for(const id of zeds.keys())if(!got.has(id))zeds.delete(id);
    for(const id in m.p)if(id!==net.id)takeState(id,m.p[id]);for(const id of[...mates.keys()])if(!m.p[id])mateGone(id)},
  lost:()=>{if(mode==='join'){quit();$('msg').textContent='The connection to the host was lost.'}}};
let sendT=0;
function netTick(now){
  if(mode==='menu'||mode==='solo'||now-sendT<62)return;sendT=now;net.check();
  if(net.host){if(!net.conns.size)return;const p={[net.id]:pack()};for(const[id,m]of mates)if(m.raw)p[id]=m.raw;
    net.world({t:'w',g:{t:r1(g.t),k:g.k},p,z:[...zeds.values()].map(z=>[z.id,z.t,Math.round(z.x*10),Math.round(z.z*10),Math.round(z.yaw*10),z.st,z.k,Math.round(z.v*10)])})}
  else net.state(pack());
}

// ---------- loot: every player finds their own ----------
const spots=loot.map(l=>({...l,y:height(l.x,l.z)+.14,it:null,t:0,m:null}));
const TABLE={town:[[{a:1,n:18},4],[{a:2,n:8},2],[{band:1},3],[{w:2},1.3],[{a:3,n:20},.6]],mil:[[{w:3},2],[{a:3,n:45},4],[{a:2,n:10},1.5],[{w:2},1],[{band:1},1]],med:[[{band:2},5],[{a:1,n:18},1]]};
function roll(k){const t=TABLE[k];let q=Math.random()*t.reduce((s,a)=>s+a[1],0);for(const[i,w]of t)if((q-=w)<0)return i;return t[0][0]}
const label=i=>i.bag?'your backpack':i.w?WEP[i.w].n.toLowerCase():i.band?(i.band>1?i.band+' bandages':'bandage'):i.n+' '+WEP[i.a].am+(i.a===2?'':' rounds');
function stock(s,it){if(s.m)scene.remove(s.m);s.it=it;s.m=it?itemModel(it):null;if(s.m){s.m.position.set(s.x,s.y+.08,s.z);if(it.w)s.m.rotation.set(0,s.x,Math.PI/2);else s.m.rotation.y=s.x*3;s.m.scale.setScalar(1.25);scene.add(s.m)}}
function restock(){for(const s of spots)stock(s,Math.random()<.85?roll(s.k):null),s.t=rand(60,160);let i=0;for(const s of spots)if(s.k==='mil'&&i++%4===1)stock(s,{w:3})}
function pick(s){const i=s.it;if(i.bag){for(let k=1;k<4;k++){if(i.have[k])me.have[k]=1;me.ammo[k]+=i.ammo[k]+i.mag[k]}me.band+=i.band;scene.remove(s.m);me.bag=null}
  else{if(i.w){if(me.have[i.w])me.ammo[i.w]+=WEP[i.w].mag;else{me.have[i.w]=1;me.mag[i.w]=WEP[i.w].mag;swap(i.w)}}else if(i.band)me.band+=i.band;else me.ammo[i.a]+=i.n;stock(s,null);s.t=rand(110,200)}
  log('Picked up '+label(i));burst(1500,.08,.15,'bandpass')}

// ---------- input ----------
const keys=new Set();let fire=false,fired=false,sens=+(save('sens')||1);
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'&&e.target.type==='text'){return}
  if(nolock&&e.code==='Escape'&&playing){pause();return}if(!playing)return;if(e.code==='Tab'||e.code==='Space'||e.ctrlKey)e.preventDefault();if(e.repeat)return;keys.add(e.code);
  if(/^Digit[1-4]$/.test(e.code))swap(+e.code[5]-1);if(e.code==='KeyR')reload();if(e.code==='KeyF'&&me.st===0){me.fl^=1;burst(2500,.03,.1,'bandpass')}
  if(e.code==='KeyH'&&me.st===0&&me.band&&me.hp<100&&!me.heal){me.heal=2;me.re=0}
  if(e.code==='KeyE'&&me.st===0&&near.item)pick(near.item)});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();fire=me.aim=false});
addEventListener('mousemove',e=>{if(!playing)return;const k=.0022*sens*(me.aim?.6:1);me.yaw-=clamp(e.movementX,-300,300)*k;me.pitch=clamp(me.pitch-clamp(e.movementY,-300,300)*k,-1.25,1.2)});
addEventListener('mousedown',e=>{if(!playing||e.target.closest?.('.card'))return;wake();if(e.button===0){fire=true;fired=false}if(e.button===2)me.aim=true});
addEventListener('mouseup',e=>{if(e.button===0)fire=false;if(e.button===2)me.aim=false});addEventListener('contextmenu',e=>{if(mode!=='menu')e.preventDefault()});
addEventListener('wheel',e=>{if(!playing)return;let w=me.w;for(let i=0;i<4;i++){w=(w+(e.deltaY>0?1:3))%4;if(me.have[w])break}swap(w)},{passive:true});
function swap(w){if(me.st||!me.have[w]||w===me.w)return;me.w=w;me.re=0;me.cd=.25;burst(1200,.05,.08,'bandpass')}
function reload(){const W=WEP[me.w];if(me.st||W.melee||me.re||me.mag[me.w]>=W.mag||!me.ammo[me.w])return;me.re=W.re;me.heal=0;burst(1800,.06,.15,'bandpass')}

// ---------- attacks ----------
const v3=(x,y,z)=>new THREE.Vector3(x,y,z),fwd=()=>v3(Math.sin(me.yaw)*Math.cos(me.pitch),Math.sin(me.pitch),Math.cos(me.yaw)*Math.cos(me.pitch));
function zedRay(o,d,max){let best=null,bt=max;for(const z of zeds.values()){if(z.st===3)continue;const T=TYPES[z.t],ox=o.x-z.x,oz=o.z-z.z,A=d.x*d.x+d.z*d.z,hy=z.y+1.72*T.s;
  const hx=z.x-o.x,hh=hy-o.y,hz=z.z-o.z,tc=hx*d.x+hh*d.y+hz*d.z,q=hx*hx+hh*hh+hz*hz-tc*tc,r=.21*T.s;if(tc>0&&q<r*r&&tc-r<bt){bt=tc-r;best={z,t:bt,head:true};continue}
  const B=ox*d.x+oz*d.z,Cc=ox*ox+oz*oz-T.r*T.r,D=B*B-A*Cc;if(D<0||A<1e-6)continue;const t=(-B-Math.sqrt(D))/A,y=o.y+d.y*t;if(t>0&&t<bt&&y>z.y&&y<z.y+1.56*T.s){bt=t;best={z,t,head:false}}}return best}
function deal(z,d,dx,dz,head){const e={k:'hit',i:z.id,d:Math.round(d),x:r1(dx),z:r1(dz)};net.host?hitZed(e.i,e.d,e.x,e.z,net.id):net.event(e);markT=.15;markH=head;tone(head?900:500,head?700:350,.05,.12,'square',2000)}
let markT=0,markH=false;
function attack(){
  const W=WEP[me.w];if(me.cd||me.re||me.heal||me.st)return;
  if(W.melee){if(me.stam<8)return;me.cd=W.rate;me.ml++;me.swing=1;me.stam-=8;burst(700,.15,.12,'bandpass');setTimeout(()=>{if(me.st)return;let n=0;const s=Math.sin(me.yaw),c=Math.cos(me.yaw);
      for(const z of[...zeds.values()].filter(z=>z.st!==3).sort((a,b)=>Math.hypot(a.x-me.x,a.z-me.z)-Math.hypot(b.x-me.x,b.z-me.z))){const dx=z.x-me.x,dz=z.z-me.z,d=Math.hypot(dx,dz)||.1;if(d>W.range+TYPES[z.t].r-.4||(dx*s+dz*c)/d<.5||Math.abs(z.y-me.y)>2||n>1)continue;n++;deal(z,n>1?W.d*.6:W.d,s*4,c*4,false);blood(z.x-dx/d*.3,z.y+1.2,z.z-dz/d*.3,9)}if(n)burst(300,.12,.4)},170);return}
  if(!me.mag[me.w]){if(!fired){burst(2600,.03,.15,'bandpass');fired=true}reload();return}
  me.cd=W.rate;me.mag[me.w]--;me.sh++;fired=true;gunSound(me.w,1);
  const f=fwd(),o=cam.position.clone(),skip=camD+.2;o.addScaledVector(f,skip);let t=ray(o.x,o.y,o.z,f.x,f.y,f.z,140);const zh=zedRay(o,f,t);if(zh)t=zh.t;const aim=o.addScaledVector(f,Math.max(t,1.2));
  const src=v3(me.x-Math.cos(me.yaw)*.18,me.y+1.42,me.z+Math.sin(me.yaw)*.18),base=aim.sub(src).normalize(),sp=W.sp*(me.aim?.45:1)*(1+me.v*.25);
  for(let i=0;i<(W.pel||1);i++){const d=base.clone().add(v3(rand(-sp,sp),rand(-sp,sp),rand(-sp,sp))).normalize();let m=ray(src.x,src.y,src.z,d.x,d.y,d.z,140);const h=zedRay(src,d,m);if(h)m=h.t;
    const e=src.clone().addScaledVector(d,m);if(h){deal(h.z,W.d*(h.head?2.6:1)*(W.pel?clamp(1.3-m/22,.25,1):1),d.x*(W.pel?1.5:2),d.z*(W.pel?1.5:2),h.head);blood(e.x,e.y,e.z,W.pel?4:8)}else if(m<139)puff(e.x,e.y,e.z,4);
    if(i<4)tracer(src.clone().addScaledVector(d,.7),e)}
  flash(src.addScaledVector(base,.75));me.pitch=Math.min(1.2,me.pitch+W.kick);me.yaw+=rand(-1,1)*W.kick*.4;me.recoil=1;
}
function mateShot(m){const k=far(m.x,m.z);gunSound(m.w,k);const s=v3(m.x,m.y+1.42,m.z),d=v3(Math.sin(m.tf)*Math.cos(m.pitch),Math.sin(m.pitch),Math.cos(m.tf)*Math.cos(m.pitch)),t=ray(s.x,s.y,s.z,d.x,d.y,d.z,60);const h=zedRay(s,d,t);const e=s.clone().addScaledVector(d,h?h.t:t);tracer(s.clone().addScaledVector(d,.8),e);flash(s.addScaledVector(d,.8));if(h)blood(e.x,e.y,e.z,6)}
// effects: one pool of small cubes, one of tracer lines
const N=260,bits=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial(),N),bp=[];bits.frustumCulled=false;scene.add(bits);let bi=0;const O=new THREE.Object3D();
for(let i=0;i<N;i++){bp.push({l:0});bits.setColorAt(i,C('#fff'));O.scale.setScalar(0);O.updateMatrix();bits.setMatrixAt(i,O.matrix)}
function bit(x,y,z,vx,vy,vz,s,l,c){const i=bi++%N;Object.assign(bp[i],{x,y,z,vx,vy,vz,s,l,L:l});bits.setColorAt(i,c);bits.instanceColor.needsUpdate=true}
const cb=lin('#7d1710'),cp=lin('#a89c84');
const blood=(x,y,z,n)=>{for(let i=0;i<n;i++)bit(x,y,z,rand(-2,2),rand(-.5,2.6),rand(-2,2),rand(.03,.09),rand(.4,.8),cb)},puff=(x,y,z,n)=>{for(let i=0;i<n;i++)bit(x,y,z,rand(-1.2,1.2),rand(.2,2),rand(-1.2,1.2),rand(.02,.06),.4,cp)};
const lines=Array.from({length:12},()=>{const l=new THREE.Mesh(BOX,new THREE.MeshBasicMaterial({color:'#ffe3a0',transparent:true}));l.visible=false;l.t=0;scene.add(l);return l});let li=0;
function tracer(a,b){const l=lines[li++%12];l.position.copy(a).lerp(b,.5);l.lookAt(b);l.scale.set(.015,.015,a.distanceTo(b));l.t=.06;l.visible=true}
const fl=new THREE.PointLight(0xffc060,0,9,1.5),fm=new THREE.Mesh(new THREE.IcosahedronGeometry(.12,0),new THREE.MeshBasicMaterial({color:'#ffd983'}));fm.visible=false;scene.add(fl,fm);let flT=0;
const flash=p=>{fl.position.copy(p);fm.position.copy(p);fm.rotation.z=rand(0,3);flT=.05};
function fx(dt){for(let i=0;i<N;i++){const b=bp[i];if(b.l<=0&&!b.on)continue;b.l-=dt;b.on=b.l>0;b.vy-=9*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;const g0=height(b.x,b.z)+.02;if(b.y<g0){b.y=g0;b.vx=b.vz=0}O.position.set(b.x,b.y,b.z);O.scale.setScalar(b.on?b.s:0);O.updateMatrix();bits.setMatrixAt(i,O.matrix)}bits.instanceMatrix.needsUpdate=true;
  for(const l of lines)if(l.visible&&(l.t-=dt)<0)l.visible=false;flT-=dt;fl.intensity=flT>0?2.2:0;fm.visible=flT>0}

// ---------- my survivor ----------
const near={item:null,mate:null};
function hurt(d){if(me.st||me.safe)return;me.hp-=d;me.hurt=1;me.heal=0;burst(260,.18,.5);tone(190,120,.2,.2);if(me.hp<=0){me.hp=0;me.st=1;me.bleed=mates.size?40:4;me.re=0;me.rv=null;me.fl=0}}
function revived(){if(me.st!==1)return;me.st=0;me.hp=45;me.rev=0;log('You are back on your feet')}
function die(){me.st=2;me.bleed=5;if(me.bag)scene.remove(me.bag.m);const s={x:me.x,z:me.z,y:height(me.x,me.z)+.1,m:null};stock(s,{bag:1,have:[...me.have],mag:[...me.mag],ammo:[...me.ammo],band:me.band});me.bag=s}
function simMe(dt){
  me.cd=Math.max(0,me.cd-dt);me.hurt=Math.max(0,me.hurt-dt*1.6);me.recoil=Math.max(0,me.recoil-dt*8);me.swing=Math.max(0,me.swing-dt*2.6);
  if(me.st){me.v=0;me.rv=null;if(me.st===1&&![...mates.values()].some(m=>m.st===0))me.bleed=Math.min(me.bleed,5);const helped=me.st===1&&[...mates.values()].some(m=>m.rv===net.id);if(!helped)me.bleed-=dt;if(me.st===1&&me.bleed<=0)die();else if(me.st===2&&me.bleed<=0)fresh(true)}
  else{
    const on=k=>playing&&keys.has(k);let f=on('KeyW')+0-on('KeyS')||on('ArrowUp')-on('ArrowDown'),s=on('KeyD')-on('KeyA')||on('ArrowRight')-on('ArrowLeft');
    if(me.rv)f=s=0;const l=Math.hypot(f,s),run=l&&f>=0&&!me.aim&&!me.heal&&(on('ShiftLeft')||on('ShiftRight'))&&me.stam>(me.tired?25:0);me.tired=me.stam<1||(me.tired&&me.stam<25);
    const sp=l?(run?6.6:me.aim||me.heal?2.2:4.1):0;me.stam=clamp(me.stam+(run?-15:l?11:18)*dt,0,100);
    const sy=Math.sin(me.yaw),cy=Math.cos(me.yaw),k=1-Math.exp(-12*dt);me.vx=lerp(me.vx||0,l?(sy*f-cy*s)/l*sp:0,k);me.vz=lerp(me.vz||0,l?(cy*f+sy*s)/l*sp:0,k);
    const gy=height(me.x,me.z);if(on('Space')&&me.y<=gy+.05&&me.stam>8){me.vy=5.4;me.stam-=8}
    me.vy-=15*dt;me.y+=me.vy*dt;me.x+=me.vx*dt;me.z+=me.vz*dt;push(me,.34,me.y);const g2=height(me.x,me.z);if(me.y<g2||(me.vy<0&&me.y<g2+.25&&gy-me.y<.3&&me.vy>-3)){me.y=g2;me.vy=0}
    me.v=Math.hypot(me.vx,me.vz);const act=me.aim||fire||me.swing||me.cd>0;me.face=act?turn(me.face,me.yaw,dt*16):l?turn(me.face,Math.atan2(me.vx,me.vz),dt*11):me.face;
    me.stp=(me.stp||0)+me.v*dt;if(me.stp>2.1){me.stp=0;burst(420,.06,.07)}
    if(me.re&&(me.re-=dt)<=0){me.re=0;const w=me.w,n=Math.min(WEP[w].mag-me.mag[w],me.ammo[w]);me.mag[w]+=n;me.ammo[w]-=n;burst(2200,.05,.2,'bandpass')}
    if(me.heal&&(me.heal-=dt)<=0){me.heal=0;me.band--;me.hp=Math.min(100,me.hp+50)}
    if(playing&&fire&&(WEP[me.w].auto||WEP[me.w].melee||!fired))attack();
    // reviving a friend
    near.mate=[...mates.values()].find(m=>m.st===1&&Math.hypot(m.x-me.x,m.z-me.z)<2.2)||null;
    if(near.mate&&on('KeyE')){if(me.rv!==near.mate.id){me.rv=near.mate.id;me.rvT=0}me.rvT+=dt;if(me.rvT>3){const e={k:'rev',to:me.rv};net.event(e,net.host?me.rv:undefined);me.rv=null;me.rvT=-2;keys.delete('KeyE')}}else me.rv=null;
    near.item=null;let bd=1.9;for(const q of me.bag?[me.bag,...spots]:spots)if(q.it){const d=Math.hypot(q.x-me.x,q.z-me.z);if(d<bd){bd=d;near.item=q}}
  }
  for(const q of spots)if(!q.it&&(q.t-=dt)<0){if(Math.hypot(q.x-me.x,q.z-me.z)>18)stock(q,roll(q.k));else q.t=15}
  for(const z of zeds.values()){if(z.sk===undefined)z.sk=z.k;if(z.k!==z.sk){z.sk=z.k;if(z.st!==3&&!me.st&&Math.hypot(z.x-me.x,z.z-me.z)<1.95*TYPES[z.t].s&&Math.abs(z.y-me.y)<1.5)hurt(TYPES[z.t].d)}
    if(z.st===1&&Math.random()<dt*.16){const a=z.t===2?55:z.t===1?150:90;tone(a*rand(.9,1.2),a*.7,rand(.6,1.1),.3*far(z.x,z.z))}}
}

// ---------- view ----------
let camD=3,fov=65;
const models=new Map();
function dress(m,s,dt){                       // shared pose for all survivors
  const v=s.st?0:s.v;m.g.position.set(s.x,s.y,s.z);m.g.rotation.set(0,s.face,0,'YXZ');pose(m,{v},dt);m.wm.forEach((w,i)=>w.visible=i===s.w&&!s.st);
  if(s.st){m.g.rotation.x=-1.5;m.g.position.y+=.22;m.R.rotation.z=-.9;m.L.rotation.z=.9;m.g.visible=s.st===1;return}m.g.visible=true;
  if(s.rv){m.up.rotation.x=.9;m.R.rotation.x=m.L.rotation.x=-1.2;m.LR.rotation.x=-1.1;m.LL.rotation.x=.9;m.g.position.y-=.32;return}
  if(s.w){m.up.rotation.x=-(s.pitch||0)*.75;m.R.rotation.set(-1.42,.3,0);m.L.rotation.set(-1.38,-.62,0);if(s.w===1)m.L.rotation.set(-1.4,-.75,0)}
  else{const q=1-s.swing;m.R.rotation.x=s.swing?(q<.35?lerp(-.6,-2.8,q/.35):lerp(-2.8,.3,(q-.35)/.65)):m.R.rotation.x-.5;if(s.swing)m.up.rotation.y=lerp(-.5,.5,q)}
}
function view(dt,now){
  if(mine.m){dress(mine.m,me,dt);if(me.w)mine.m.wm[me.w].position.z=.42-me.recoil*.07;if(me.re)mine.m.L.rotation.x=-1-Math.sin(now/110)*.3}
  for(const m of mates.values()){const k=1-Math.exp(-dt*13);m.x=lerp(m.x,m.tx,k);m.y=lerp(m.y,m.ty,k);m.z=lerp(m.z,m.tz,k);m.face=turn(m.face,m.tf,dt*12);m.swing=Math.max(0,m.swing-dt*2.6);dress(m.m,m,dt);
    if(m.fl&&!m.beam){m.beam=new THREE.Mesh(new THREE.ConeGeometry(2.2,9,10,1,true).rotateX(-Math.PI/2).translate(0,0,4.6),new THREE.MeshBasicMaterial({color:'#fff0c0',transparent:true,opacity:.1,depthWrite:false,side:THREE.DoubleSide,fog:false}));m.beam.position.set(0,.45,.3);m.m.up.add(m.beam)}if(m.beam){m.beam.visible=m.fl&&!m.st;if(m.beam.parent!==m.m.up)m.m.up.add(m.beam)}}
  for(const[id,m]of models)if(!zeds.has(id)){m.gone=(m.gone||0)+dt;if(!m.dead||m.gone>1.5){scene.remove(m.g);m.g.traverse(o=>o.geometry?.dispose());models.delete(id)}}
  for(const z of zeds.values()){
    if(!net.host&&z.tx!==undefined){const k=1-Math.exp(-dt*11);z.x=lerp(z.x,z.tx,k);z.z=lerp(z.z,z.tz,k);z.yaw=turn(z.yaw,z.tyaw,dt*9);z.y=height(z.x,z.z)}
    let m=models.get(z.id);if(!m){m=zombieModel(z.t,z.id);scene.add(m.g);models.set(z.id,m)}
    m.g.visible=Math.hypot(z.x-cam.position.x,z.z-cam.position.z)<scene.fog.far;m.g.position.set(z.x,z.y,z.z);m.g.rotation.set(0,z.yaw,0,'YXZ');if(!m.g.visible)continue;
    if(z.st===3){m.dead=(m.dead||0)+dt;const q=smooth(m.dead/.45);m.g.rotation.x=-1.52*q;m.g.position.y+=.14*q-Math.max(0,m.dead-5)*.25;continue}
    pose(m,{v:z.v},dt);const s=Math.sin(now/300+z.id);m.up.rotation.z=s*.07;m.up.rotation.x=.12;m.head.rotation.z=s*.15;
    if(z.st===1){m.R.rotation.x=-1.25+s*.12;m.L.rotation.x=-1.4-s*.12}
    if(z.st===2){m.atk=(m.atk||0)+dt;const q=(m.atk%1.15)/1.15;m.R.rotation.x=m.L.rotation.x=q<.43?lerp(-1.3,-2.7,q/.43):lerp(-2.7,-.5,Math.min(1,(q-.43)/.2));m.up.rotation.x=q<.43?-.15:.35}else m.atk=0;
  }
  // camera over the right shoulder, pulled in by walls
  if(mode==='menu'){const a=now/26000;cam.position.set(Math.sin(a)*34,11,Math.cos(a)*30);cam.lookAt(0,2.5,0);torch.intensity=0;sky.position.copy(cam.position);return}
  const f=fwd(),head=v3(me.x,me.y+(me.st?.7:1.62),me.z),side=me.aim?.5:.55,rx=-Math.cos(me.yaw),rz=Math.sin(me.yaw);
  const sd=Math.max(0,ray(head.x,head.y,head.z,rx,0,rz,side+.25,false)-.25);head.x+=rx*sd;head.z+=rz*sd;
  const wantD=me.aim?1.55:3.1,free=Math.max(.25,ray(head.x,head.y,head.z,-f.x,-f.y,-f.z,wantD+.25)-.25);camD=free<camD?free:lerp(camD,Math.min(free,wantD),1-Math.exp(-dt*9));
  cam.position.copy(head).addScaledVector(f,-camD);cam.position.y=Math.max(cam.position.y,height(cam.position.x,cam.position.z)+.25);cam.rotation.set(me.pitch,me.yaw+Math.PI,0);
  if(camD<.7&&mine.m)mine.m.g.visible=false;
  const nf=me.aim?44:65;if(Math.abs(nf-fov)>.1){fov=lerp(fov,nf,1-Math.exp(-dt*14));cam.fov=fov;cam.updateProjectionMatrix()}
  torch.intensity=me.fl&&!me.st?2.4:0;sky.position.copy(cam.position);
}
// ---------- HUD ----------
const logs=[];function log(s){logs.push([s,performance.now()]);if(logs.length>5)logs.shift()}
$('comp').innerHTML=['N','NE','E','SE','S','SW','W','NW'].map(s=>`<span>${s}</span>`).join('');
$('slots').innerHTML=WEP.map((w,i)=>`<span>${i+1} ${w.n}</span>`).join('');
const tags=new Map();
function tag(id,x,y,z,t,c){let e=tags.get(id);if(!e){e=document.createElement('div');e.className='tag';$('tags').append(e);tags.set(id,e)}e.live=true;const p=v3(x,y,z).project(cam);e.hidden=p.z>1;e.style.left=(p.x*.5+.5)*innerWidth+'px';e.style.top=(-p.y*.5+.5)*innerHeight+'px';e.style.color=c;txt(e,t)}
let teamKey='';
function hud(dt,now){
  if(mode==='menu')return;const h=hourOf(g.t),W=WEP[me.w];
  txt($('clock'),`Day ${dayOf(g.t)}, ${String(Math.floor(h)).padStart(2,'0')}:${String(Math.floor(h%1*6)*10).padStart(2,'0')}`);
  const cw=$('comp').clientWidth;[...$('comp').children].forEach((e,i)=>{let a=(Math.PI-i*Math.PI/4-me.yaw)%(Math.PI*2);if(a>Math.PI)a-=Math.PI*2;if(a<-Math.PI)a+=Math.PI*2;e.style.left=cw/2-a*cw/2.6+'px';e.style.opacity=Math.abs(a)<1.25?1:0});
  $('hp').style.width=me.hp+'%';$('st').style.width=me.stam+'%';txt($('hpn'),Math.ceil(me.hp)+' health, '+me.band+(me.band===1?' bandage':' bandages'));
  $('ammo').innerHTML=W.melee?W.n:`${me.mag[me.w]} <small>/ ${me.ammo[me.w]}</small>`;
  [...$('slots').children].forEach((e,i)=>{e.className=i===me.w?'on':me.have[i]?'':'no'});
  $('hurt').style.opacity=Math.min(1,me.hurt*.8+(me.hp<30&&!me.st?.35+.15*Math.sin(now/250):0));
  markT-=dt;$('mark').style.opacity=markT>0?1:0;$('mark').style.color=markH?'#ff6a4a':'#fff';$('cross').style.opacity=me.st||W.melee?.35:1;
  txt($('room'),mode==='solo'?'':'Room '+net.code);
  const team=[{id:net.id,n:name,hp:me.hp,c:net.slot,st:me.st,safe:me.safe},...mates.values()],key=JSON.stringify(team.map(m=>[m.n,Math.ceil(m.hp),m.c,m.st,m.safe,g.k[m.id]]));
  if(key!==teamKey){teamKey=key;$('team').replaceChildren(...team.map(m=>{const d=document.createElement('div');d.style.setProperty('--c',PCOL[m.c]);d.textContent=`${m.n}: ${m.st===1?'down':m.st===2?'dead':m.safe?'getting ready':(g.k[m.id]||0)+(g.k[m.id]===1?' kill':' kills')}`;const u=document.createElement('u'),i=document.createElement('i');i.style.width=clamp(m.hp,0,100)+'%';u.append(i);d.append(u);return d}))}
  for(const e of tags.values())e.live=false;
  for(const m of mates.values())if(m.st<2){const d=Math.round(Math.hypot(m.x-me.x,m.z-me.z));tag(m.id,m.x,m.y+(m.st?1.1:2.15),m.z,m.n+(m.st?' needs help, '+m.bl+' s':d>12?' '+d+' m':''),m.st?'#ff8b6e':'#fff')}
  if(me.bag)tag('bag',me.bag.x,me.bag.y+.8,me.bag.z,'Your backpack '+Math.round(Math.hypot(me.bag.x-me.x,me.bag.z-me.z))+' m','#ffe08a');
  for(const[k,e]of tags)if(!e.live){e.remove();tags.delete(k)}
  const helper=[...mates.values()].find(m=>m.rv===net.id);
  txt($('tip'),me.st?'':me.rv?'Reviving '+(mates.get(me.rv)?.n||'')+' '+Math.min(100,Math.max(0,Math.round(me.rvT/3*100)))+'%':me.heal?'Bandaging…':me.re?'Reloading…':near.mate?'Hold E to revive '+near.mate.n:near.item?'E: take '+label(near.item.it):me.hp<50&&me.band?'H: use a bandage':W.mag&&!me.mag[me.w]&&!me.ammo[me.w]?'Out of ammo. Press 1 for the axe':'');
  const big=me.st===1?['You are down',helper?helper.n+' is helping you':mates.size?'A friend can revive you. '+Math.ceil(me.bleed)+' s left':'']:me.st===2?['You died','Back in '+Math.ceil(me.bleed)+' s. Your backpack stays where you fell.']:['',''];
  const bk=big.join('|');if($('big').k!==bk){$('big').k=bk;$('big').textContent=big[0];if(big[1]){const s=document.createElement('small');s.textContent=big[1];$('big').append(s)}}
  while(logs[0]&&now-logs[0][1]>5000)logs.shift();const lt=logs.map(l=>l[0]).join('\n');if($('log').k!==lt){$('log').k=lt;$('log').replaceChildren(...logs.map(l=>{const d=document.createElement('div');d.textContent=l[0];return d}))}
}

// ---------- menus ----------
$('name').value=save('name')||'';$('sens').value=sens;$('vol').value=vol;$('low').checked=low;
$('sens').oninput=e=>save('sens',sens=+e.target.value);$('vol').oninput=e=>{save('vol',vol=+e.target.value);if(master)master.gain.value=vol};$('low').onchange=e=>{low=e.target.checked;save('low',low?'1':'0');quality()};
function begin(m){
  mode=m;name=clean($('name').value);save('name',name);g={t:0,k:{}};zeds.clear();mates.clear();heardShots.clear();me.bag=null;if(mine.m)scene.remove(mine.m.g);mine.m=outfit(net.slot);fresh(false);me.safe=true;restock();   // nobody is attacked until they press Play
 
  if(net.host){nightK=0;spawnZeds(9,24,60,everyone())}
  $('menu').hidden=true;$('hud').hidden=false;$('invite').hidden=m==='solo';$('pcode').textContent=net.code;$('ptitle').textContent=m==='host'?'Your room is open':m==='join'?'You are in':'Paused';$('pmsg').textContent='';
}
function quit(){playing=false;if(document.pointerLockElement)document.exitPointerLock();mode='menu';net.close();for(const m of mates.values())scene.remove(m.m.g);mates.clear();zeds.clear();for(const s of spots)stock(s,null);if(me.bag){scene.remove(me.bag.m);me.bag=null}if(mine.m){scene.remove(mine.m.g);mine.m=null}for(const e of tags.values())e.remove();tags.clear();g.t=0;$('menu').hidden=false;$('pause').hidden=true;$('hud').hidden=true}
function pause(){playing=false;keys.clear();fire=me.aim=false;if(mode!=='menu')$('pause').hidden=false}
function play(){wake();$('pmsg').textContent='';const go=()=>{playing=true;$('pause').hidden=true};if(nolock)return go();
  const bad=()=>{if(hadLock)$('pmsg').textContent='Click Play again in a second.';else{nolock=true;go()}};try{const p=$('c').requestPointerLock();if(p?.catch)p.catch(bad)}catch{bad()}}
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement){hadLock=true;playing=true;$('pause').hidden=true}else if(!nolock)pause()});
const busy=b=>{for(const i of['host','solo','join'])$(i).disabled=b};
$('solo').onclick=()=>{begin('solo');$('pause').hidden=false;play()};
$('host').onclick=async()=>{wake();busy(true);$('msg').textContent='Opening a room…';try{await net.hostGame();$('msg').textContent='';begin('host');$('pause').hidden=false}catch(e){net.close();$('msg').textContent=e.message}busy(false)};
$('join').onclick=async()=>{wake();const code=$('code').value.trim().toUpperCase();if(code.length!==5){$('msg').textContent='Type the 5-letter code your friend sees after pressing Host a game.';return}busy(true);$('msg').textContent='Connecting to '+code+'…';try{await net.joinGame(code,clean($('name').value));$('msg').textContent='';begin('join');$('pause').hidden=false}catch(e){$('msg').textContent=e.message}busy(false)};
$('code').onkeydown=e=>{if(e.key==='Enter')$('join').click()};
$('resume').onclick=play;$('leave').onclick=quit;
$('copy').onclick=()=>{const t=location.protocol.startsWith('http')?location.href.split('#')[0]+'#'+net.code:'Grimfield room code: '+net.code;navigator.clipboard?.writeText(t).then(()=>$('pmsg').textContent='Copied: '+t,()=>$('pmsg').textContent=t)};
const fromLink=()=>{const c=location.hash.slice(1).toUpperCase();if(/^[A-Z]{5}$/.test(c)){$('code').value=c;$('msg').textContent='Invited to room '+c+'. Type your name and press Join friends.'}};fromLink();addEventListener('hashchange',fromLink);
addEventListener('beforeunload',()=>net.close());

// ---------- loop. A worker keeps the host's world running while its tab is in the background ----------
let last=performance.now();
function sim(dt){if(playing)me.safe=false;if(mode==='menu'||(mode==='solo'&&!playing))return;g.t+=dt;if(net.host)simZeds(dt);simMe(dt)}
function step(now){const dt=Math.min(.25,Math.max(0,(now-last)/1000));last=now;for(let r=dt;r>0;r-=.034)sim(Math.min(r,.034));netTick(now);return dt}
function frame(now){requestAnimationFrame(frame);try{const dt=step(now);light(mode==='menu'?18.6:hourOf(g.t),mode==='menu'?0:me.x,mode==='menu'?0:me.z);view(dt,now);fx(dt);ren.render(scene,cam);hud(dt,now)}catch(e){console.error(e)}}
try{const w=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),66)'])));w.onmessage=()=>{if(document.hidden)step(performance.now())}}catch{}
window.GF={me,zeds,mates,net,spots,get g(){return g},set play(v){playing=v},keys,info:ren.info,hurt,addZed,swap,view:()=>[mode,playing]};
requestAnimationFrame(frame);
}
