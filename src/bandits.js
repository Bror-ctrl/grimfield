// ---------- bandits: people with guns who hold camps and shoot from behind cover. The host runs them ----------
// They live in the same list as the zombies, so hits, bodies, searching and the network work the same way.
// st: 0 standing, 1 moving, 2 behind cover, 3 dead, 4 up and aiming, 5 reloading
const B0=TYPES.length;   // 6 pistol, 7 submachine gun, 8 rifle, 9 the leader
TYPES.push({hp:75,v:3.4,idle:1,d:9,r:.4,s:1,gun:1,w:1,gap:.45,burst:2,mag:12,dmg:7},{hp:75,v:3.6,idle:1,d:6,r:.4,s:.98,gun:1,w:7,gap:.12,burst:4,mag:30,dmg:4},
  {hp:110,v:3.1,idle:1,d:12,r:.42,s:1.02,gun:1,w:3,gap:.2,burst:3,mag:30,dmg:8},{hp:380,v:2.9,idle:.9,d:16,r:.46,s:1.12,gun:1,w:3,gap:.15,burst:4,mag:30,dmg:9});
const BLOOK=[{skin:'#c08e6b',shirt:'#6b3a32',pants:'#3a3f44',mask:'#5a2420',cap:'#26262a',longs:1,seed:61},{skin:'#8a5a3c',shirt:'#3d3f42',hood:1,pants:'#4a4636',mask:'#26262a',rig:'#3a342a',seed:67,longs:1},
  {skin:'#b98461',shirt:'#57493a',vest:'#3d3a2e',pants:'#33352d',helmet:'#4a4436',mask:'#5a2420',pad:'#332c24',knee:'#2e3030',longs:1,seed:71,pack:'#4a3f2c'},{skin:'#c98f68',shirt:'#2b2826',jacket:'#5a2a22',vest:'#221f1c',pad:'#171514',pants:'#26262a',beard:'#3a2418',hair:'#3a2418',goggles:.2,scarf:'#8f2f24',seed:73,boot:'#181513',big:1.15}];
function banditModel(t,id){const T=TYPES[t],m=human({...BLOOK[t-B0],seed:BLOOK[t-B0].seed+id%3,gear:'#3a342a',size:T.s});m.wm=[];m.back=[];const w=weaponModel(T.w);m.up.add(w);m.wm[T.w]=w;return m}
const enemyModel=z=>TYPES[z.t].gun?banditModel(z.t,z.id):zombieModel(z.t,z.id);
function banditPose(m,z,dt){const T=TYPES[z.t],s=m.s??={x:z.x,y:z.y,z:z.z,face:z.yaw,v:0,w:T.w,st:0,sh:z.sh||0,ml:0,pitch:0,re:0,act:false,cr:0,hp:100,c:0,hv:0,md:0,job:0,car:-1};
  let p=null,bd=60;for(const q of[me,...mates.values()]){const d=Math.hypot(q.x-z.x,q.z-z.z);if(d<bd&&!q.st){bd=d;p=q}}
  Object.assign(s,{x:z.x,y:z.y,z:z.z,face:z.yaw,v:z.v,sh:z.sh||0,re:z.st===5?1:0,act:z.st===4||z.st===2,cr:z.st===2||z.st===5?1:0,pitch:p&&z.st===4?clamp(Math.atan2(p.y-z.y-.2,bd),-.6,.6):0});
  dress(m,s,dt);if(z.hit){m.a.flinch=1;z.hit=0}}

// ---- camps ----
const camps=CAMPS.map(c=>({...c,out:false,dead:[],at:0}));let campT=0;
function resetCamps(){for(const c of camps)Object.assign(c,{out:false,dead:[],at:0})}
const campSpot=c=>{for(let i=0;i<40;i++){const a=rand(0,6.28),d=rand(2,9),x=c.x+Math.cos(a)*d,z=c.z+Math.sin(a)*d;if(inFree(x,z)&&FREE(x,z))return[x,z]}return[c.x,c.z+2]};
function addBandit(ci,slot,t){const c=camps[ci],[x,z]=campSpot(c),id=zid;addZed(x,z,t);const q=zeds.get(id);Object.assign(q,{cp:ci,slot,hx:x,hz:z,mag:TYPES[t].mag,m:'idle',tm:rand(0,3),yaw:Math.atan2(x-c.x,z-c.z)});return q}
function simCamps(dt,pl,up){if((campT-=dt)>0)return;campT=1;
  camps.forEach((c,ci)=>{const d=up.reduce((b,p)=>Math.min(b,Math.hypot(p.x-c.x,p.z-c.z)),1e9),here=[...zeds.values()].filter(z=>z.cp===ci&&z.st!==3);
    if(c.out){if(!here.length){if(c.dead.length>=c.who.length){c.at=g.t+900;c.dead=[];tell('The '+c.n.toLowerCase()+' is cleared')}c.out=false}return}
    if(g.t<c.at||d>92||d<34)return;c.out=true;c.who.forEach((t,s)=>{if(!c.dead.includes(s))addBandit(ci,s,t)})})}
function banditDied(z){const c=camps[z.cp];if(c&&!c.dead.includes(z.slot))c.dead.push(z.slot);const j=hm.job;
  if(j?.k==='final'&&!j.got&&z.t===B0+3){hostDrop({k:'radiopart',n:1},z.x,z.z);Object.assign(j,{got:1,c:oid-1,x:MAST.x,z:MAST.z,p:MASTP,left:FINAL_HOLD});showBeacon();tell('The leader is down. Take the radio part to the mast');homeT=0}}

// ---- thinking ----
const eyeH=p=>p.car>=0?1.1:p.cr?1.0:1.45;
const sight=(x,y,z,px,py,pz)=>{const dx=px-x,dy=py-y,dz=pz-z,d=Math.hypot(dx,dy,dz)||1;return ray(x,y,z,dx/d,dy/d,dz/d,d,false)>=d-.15};
// a spot where something hides me when I duck, and that I can shoot over when I stand up
function coverSpot(z,p){const c=camps[z.cp];let best=null,bs=1e9;for(let i=0;i<36;i++){const a=rand(0,6.28),d=rand(.5,11),x=z.x+Math.cos(a)*d,y=z.z+Math.sin(a)*d;if(!inFree(x,y)||Math.hypot(x-c.x,y-c.z)>24)continue;
    const h=height(x,y),r=Math.hypot(p.x-x,p.z-y);if(r<6||sight(x,h+1.0,y,p.x,p.y+eyeH(p),p.z)||!sight(x,h+1.6,y,p.x,p.y+eyeH(p),p.z))continue;
    const s=d+Math.abs(r-16)*.4+([...zeds.values()].some(q=>q!==z&&q.cp===z.cp&&q.go&&Math.hypot(q.go[0]-x,q.go[1]-y)<1.5)?9:0);if(s<bs){bs=s;best=[x,y]}}return best}
function wander(z,x,y,v,dt){const dx=x-z.x,dz=y-z.z,d=Math.hypot(dx,dz);if(d<.35)return true;const ox=z.x,oz=z.z;let mx=dx/d,mz=dz/d;
  if(z.side>0){z.side-=dt;[mx,mz]=[mx*.3-mz*z.sd,mz*.3+mx*z.sd]}
  z.x+=mx*v*dt;z.z+=mz*v*dt;push(z,.32,z.y);z.v=Math.hypot(z.x-ox,z.z-oz)/dt;z.yaw=turn(z.yaw,Math.atan2(mx,mz),dt*7);
  if(z.v<v*.4){if((z.stuck=(z.stuck||0)+dt)>.35){z.stuck=0;z.side=.7;z.sd=Math.random()<.5?1:-1}}else z.stuck=0;return false}
function simBandit(z,T,dt,up){
  const c=camps[z.cp];if(!c){zeds.delete(z.id);return}
  z.kx*=Math.exp(-7*dt);z.kz*=Math.exp(-7*dt);z.x+=z.kx*dt*.4;z.z+=z.kz*dt*.4;z.stg=Math.max(0,z.stg-dt);z.v=0;z.tm-=dt;z.al=Math.max(0,(z.al||0)-dt);
  const night=nightK>.5;
  if((z.lk=(z.lk||0)-dt)<0){z.lk=.25;let seen=null,bd=1e9;
    for(const p of up){const d=Math.hypot(p.x-z.x,p.z-z.z),range=(z.al?60:night?20:38)*(p.cr?.55:1),front=Math.cos(Math.atan2(p.x-z.x,p.z-z.z)-z.yaw)>(z.al?-1:.1)||d<7;if(d<range&&d<bd&&front&&sight(z.x,z.y+1.6,z.z,p.x,p.y+eyeH(p),p.z)){bd=d;seen=p}}
    z.sees=!!seen;if(seen){if(!z.al){z.react=night?1.3:.9;for(const o of zeds.values())if(o!==z&&o.cp===z.cp&&o.st!==3&&!o.al){o.al=10;o.tg=seen.id;o.lx=seen.x;o.lz=seen.z;o.react=1.2}}z.al=14;z.tg=seen.id;z.lx=seen.x;z.lz=seen.z}}
  const p=up.find(q=>q.id===z.tg);if(p&&z.al&&z.lx===undefined){z.lx=p.x;z.lz=p.z}
  if(!p||!z.al){z.tg=null;z.lx=undefined;z.mag=T.mag;z.go=null;        // nobody about: walk the camp
    if(z.m!=='idle'&&z.m!=='stroll'){z.m='idle';z.tm=1}
    if(z.m==='stroll'){z.st=1;if(wander(z,z.wx,z.wz,T.idle,dt)||z.tm<0){z.m='idle';z.tm=rand(3,8)}}
    else{z.st=0;if(z.tm<0){const[x,y]=campSpot(c);z.wx=x;z.wz=y;z.m='stroll';z.tm=6}}
    z.y=height(z.x,z.z);return}
  const face=()=>z.yaw=turn(z.yaw,Math.atan2((z.sees?p.x:z.lx)-z.x,(z.sees?p.z:z.lz)-z.z),dt*8);
  if(z.react>0){z.react-=dt;face();z.st=4;return}
  if(z.stg>.15){z.st=2;z.y=height(z.x,z.z);return}
  if(z.m==='idle'||z.m==='stroll'){z.go=coverSpot(z,p);z.m='go';z.tm=3.5;z.n=0}
  if(z.m==='go'){z.st=1;if(!z.go||wander(z,z.go[0],z.go[1],T.v,dt)||z.tm<0){z.m='hide';z.tm=rand(.5,1.4)}}
  else if(z.m==='hide'){z.st=2;face();if(z.tm<0){if(z.mag<=0){z.m='load';z.tm=WEP[T.w].re+.4}else{z.m='aim';z.tm=rand(.55,.95)*(night?1.3:1);z.left=T.burst}}}
  else if(z.m==='load'){z.st=5;face();if(z.tm<0){z.mag=T.mag;z.m='hide';z.tm=rand(.3,.8)}}
  else if(z.m==='aim'){z.st=4;face();if(z.tm<0){if(z.sees){z.m='fire';z.tm=0}
      else{z.m='go';z.tm=3;const far=Math.hypot(z.lx-c.x,z.lz-c.z),k=Math.min(1,22/(far||1));z.go=coverSpot(z,p)||[c.x+(z.lx-c.x)*k*.8,c.z+(z.lz-c.z)*k*.8]}}}     // lost sight: move up
  else if(z.m==='fire'){z.st=4;face();if(z.tm<0){z.tm=T.gap;z.mag--;z.left--;banditFire(z,T,p);
      if(z.left<=0||z.mag<=0){z.m='hide';z.tm=rand(1.3,2.8);if(++z.n>=2+(z.id%2)){z.n=0;z.go=coverSpot(z,p);if(z.go){z.m='go';z.tm=3}}}}}
  z.y=height(z.x,z.z);
  for(const o of zeds.values())if(o!==z&&o.st!==3){const dx=z.x-o.x,dz=z.z-o.z,d=dx*dx+dz*dz;if(d<.6&&d>0){const l=Math.sqrt(d);z.x+=dx/l*dt*1.2;z.z+=dz/l*dt*1.2}}
}
// gentle: they miss a lot, more when you are far, crouched or running, and at night
function banditFire(z,T,p){const d=Math.hypot(p.x-z.x,p.z-z.z),clear=sight(z.x,z.y+1.45,z.z,p.x,p.y+eyeH(p)-.25,p.z);
  const speed=p.id===net.id?me.v:p.v||0,odds=clamp(.38-d*.0075,.04,.3)*(p.cr?.7:1)*(speed>5?.55:speed>2?.8:1)*(nightK>.5?.65:1)*(z.t===B0+3?1.15:1);
  const e={k:'bshot',i:z.id,to:p.id,h:clear&&Math.random()<odds?1:0};net.event(e);banditShot(e);
  for(const o of zeds.values())if(o.st===0&&!TYPES[o.t].gun&&Math.hypot(o.x-z.x,o.z-z.z)<35)o.inv={x:z.x,z:z.z,t:25}}
function banditShot(e){const z=zeds.get(e.i);if(!z)return;const T=TYPES[z.t];if(!T?.gun)return;z.sh=(z.sh||0)+1;
  const p=e.to===net.id?me:mates.get(e.to);if(!p)return;const src=v3(z.x,z.y+(z.st===2?1.15:1.42),z.z),to=v3(p.x,p.y+1.15,p.z);if(!e.h)to.x+=rand(-1.1,1.1),to.y+=rand(-.5,.8),to.z+=rand(-1.1,1.1);
  const d=to.clone().sub(src),L=d.length()||1;d.divideScalar(L);const hit=ray(src.x,src.y,src.z,d.x,d.y,d.z,e.h?L:L+14),end=src.clone().addScaledVector(d,hit);
  gunSound(T.w,{x:z.x,y:z.y,z:z.z});tracer(src.clone().addScaledVector(d,.8),end);flash(src.clone().addScaledVector(d,.7));if(!e.h&&hit<L+13)puff(end.x,end.y,end.z,4);
  if(e.h&&e.to===net.id&&!me.st&&!me.safe){const car=cars[me.car];if(car){sfx('bump');if(drives(car))car.hp=Math.max(0,car.hp-T.dmg*.6)}blood(me.x,me.y+1.2,me.z,car?0:5);hurt(T.dmg*(car?.4:1));if(!car&&!me.st&&!me.cut&&Math.random()<.14){me.cut=80;log('You are bleeding. Press H to use a bandage')}}}
function banditLoot(z){const L=[],q=Math.random,T=TYPES[z.t],boss=z.t===B0+3,add=(k,n,p=1)=>{if(q()<p)L.push(ITEMS[k].w?{k,n:1,mag:WEP[ITEMS[k].w].mag}:{k,n})};
  add('coin',boss?90+(q()*50|0):6+(q()*18|0));add(AMK[T.w],T.w===1?6+(q()*8|0):8+(q()*12|0),.85);add('band',1,.35);add(['bar','crack','water','beans'][q()*4|0],1,.4);add(WPK[T.w],1,boss?1:.1);
  if(boss){add('scope',1);add('bag3',1,.6);add('pills',2,.7)}return L}

// ---------- the last job: get the mast broadcasting, so that help can find the valley ----------
const MAST={x:72,z:212},FINAL_HOLD=150,MASTP=JOBP.length+1,STRONGP=JOBP.length;
JOBP.push({n:'the raider stronghold',x:CAMPS[2].x,z:CAMPS[2].z,r:14,fin:1},{n:'the radio mast',x:MAST.x,z:MAST.z,r:8,fin:1});
JOBN.final='The last broadcast';
const FINAL_OFFER=['The last broadcast','Get word out of the valley. The raider leader has the part the mast needs.'];
const finalText=j=>j.got===0?['Take the radio part','The raider leader has it, at their stronghold']:j.got===1?['Take the part to the radio mast',count('radiopart')?'You are carrying it':'Bring the group']:['Hold the mast while the message goes out',j.left>0?'Stay close for '+Math.ceil(j.left)+' more seconds':''];
const finalReady=()=>hm.done>=4&&!hm.won;
const finalOffer=()=>({k:'final',p:STRONGP,x:CAMPS[2].x,z:CAMPS[2].z,left:0,got:0,c:0});
function startFinal(j){const c=camps[2];Object.assign(c,{dead:[],at:0,out:false});for(const z of[...zeds.values()])if(z.cp===2&&z.st!==3)zeds.delete(z.id)}
let waveAt=0;
function simFinal(j,st,pl,up){
  if(j.got===1){const d=[...drops.values()].find(d=>d.it.k==='radiopart');if(d)d.t=0;
    if(up.some(p=>Math.hypot(p.x-j.x,p.z-j.z)<7)){if(d){if((waveAt-=st)<0){waveAt=12;tell('Bring the radio part. It still lies at the stronghold')}}else{j.got=2;tell('The message is going out. Hold the mast');howl();net.event({k:'howl'});homeT=0}}}
  else if(j.got===2){const near=up.filter(p=>Math.hypot(p.x-j.x,p.z-j.z)<14);if(!near.length)return;j.left-=st;homeT=Math.min(homeT,performance.now()+900);
    let a=0;for(const z of zeds.values())if(z.st!==3&&!TYPES[z.t].gun)a++;if(a<14+near.length*5&&Math.random()<.5){const q=zedAt(j.x,j.z,22,34,pl);if(q){q.tg=near[Math.random()*near.length|0].id;q.al=30}}
    if(j.left<=0){hm.won=true;finish();tell('The valley heard you');endT=performance.now()+14000;net.event({k:'won'});net.event({k:'say',s:'Help is on the way'});lose('radiopart',9)}}}
let endT=0;

// ---------- what the host runs and what everyone hears ----------
function simOutposts(dt,pl,up){simCamps(dt,pl,up);simGuard(dt)}
function outEvent(e,from){if(e.k==='deal'){if(Math.hypot(me.x-POST.x,me.z-POST.z)<40)traderDeal();if(net.host)net.relay(from,e);return}
  if(net.host)return;if(e.k==='bshot')banditShot(e);else if(e.k==='guard')guardShot(e.i);else if(e.k==='won'){endT=performance.now()+14000;jobDoneSnd()}else if(e.k==='howl')howl()}
function outLook(dt,now){postLook(dt,now)}
setTimeout(()=>Object.assign(GF,{camps,CAMPS,POST,TYPES,openTrade,buy,sell,worth,payFor,dayStock,addBandit,banditModel,finalOffer,people:()=>({trader,guard})}),0);
