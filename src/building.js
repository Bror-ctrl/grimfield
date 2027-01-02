// ---------- base building: wall panels, wire fences and trip alarms. Set up from the backpack. The host keeps them, everyone sees them ----------
const builds=new Map(),BMAX=90,BUILD={w:{kit:'wallkit',n:'wall',L:2,T:.16,h:2.2,hp:400,mat:'wood'},f:{kit:'fencekit',n:'fence',L:2,T:.1,h:1.35,hp:180,mat:'scrap',thin:1},a:{kit:'alarm',n:'alarm',L:.3,T:.3,h:1,hp:40,mat:'scrap'}};
let bVer=0,bid=1,nearB=null,bHold=0,bKey='',bAt=0,alarmSaid=0;
Object.assign(ITEMS,{
  wallkit:{n:'wall panel',max:4,val:8,build:'w',t:'A wooden wall two metres wide. Stops zombies and bullets until they break it down.'},
  fencekit:{n:'fence section',max:4,val:7,build:'f',t:'Two metres of wire fence. You can see and shoot through it.'},
  alarm:{n:'trip alarm',max:3,val:14,build:'a',t:'Rings when a zombie or bandit comes close, and wakes you.'}});
RECIPES.splice(-1,0,{k:'wallkit',n:1,need:{wood:4,scrap:1}},{k:'fencekit',n:1,need:{scrap:3,wood:1}},{k:'alarm',n:1,need:{scrap:3,cloth:1}});
for(const[k,L]of Object.entries({crate:[['fencekit',1,.25],['alarm',1,.15]],mil:[['alarm',1,.2]],trunk:[['alarm',1,.2]],woodbox:[['wallkit',1,.3]]}))if(FIND[k])FIND[k].push(...L);
Object.assign(MORE_MODELS,{
  wallkit:b=>{for(let i=0;i<4;i++)b.box(-.12+i*.08,0,0,.07,.28,.035,i%2?'#8d7150':'#7d6244');for(const y of[-.08,.08])b.box(0,y,.024,.34,.04,.014,'#55402c');return b},
  fencekit:b=>{for(const s of[-1,1])b.box(s*.15,0,0,.03,.3,.03,'#6d7468');for(let i=0;i<5;i++)b.box(0,-.1+i*.05,0,.3,.008,.008,'#a9adab');for(let i=0;i<4;i++)b.box(-.09+i*.06,0,0,.008,.24,.008,'#a9adab');return b},
  alarm:b=>{b.box(0,0,0,.035,.3,.035,'#55402c');b.cyl(0,.14,.04,.025,.065,.08,'#b8382a',10);b.cyl(0,.19,.04,.012,.012,.025,'#c3c7c4',8);b.box(0,.02,.03,.09,.07,.03,'#8a8f90');return b}});
Object.assign(SFX,{alarm:[{ref:10,max:110,echo:.5,len:1.1},(q,t)=>{for(let i=0;i<6;i++)os(q,t+i*.16,.3,.14,i%2?1050:1400,{type:'square',lp:3500})}]});
function buildMesh(k){if(k==='m')return bedMesh();if(PWMESH[k])return PWMESH[k]();const b=new Build(),B=BUILD[k];
  if(k==='w'){for(let i=0;i<8;i++){const x=-.875+i*.25,s=.92+((i*37)%5)*.035;b.box(x,B.h/2,0,.235,B.h,.07,i%3===1?'#9c7a55':'#b08e64');b.box(x,B.h*s-.02,0,.23,.06,.072,'#b08e64')}for(const y of[.45,1.65])b.box(0,y,.06,1.96,.13,.05,'#6d5238');for(const x of[-.95,.95])b.box(x,B.h/2,-.06,.09,B.h,.06,'#4a3626');b.box(0,1.05,.065,2.2,.1,.04,'#6d5238',0,0,.55)}
  else if(k==='f'){for(const x of[-.97,0,.97])b.cyl(x,B.h/2,0,.035,.035,B.h,'#6d7468',6);for(let i=0;i<6;i++)b.box(0,.15+i*.23,0,1.96,.014,.014,'#a9adab');for(let i=0;i<15;i++)b.box(-.875+i*.125,B.h/2,0,.01,B.h-.12,.01,'#8b9092')}
  else{b.cyl(0,.5,0,.03,.04,1,'#55402c',7);b.cyl(0,1.04,0,.05,.13,.14,'#b8382a',12);b.cyl(0,1.13,0,.025,.025,.05,'#c3c7c4',8);b.box(0,.8,.05,.15,.12,.06,'#8a8f90');b.box(0,.8,.083,.03,.03,.01,'#c8402c')}
  const m=mesh(b);m.castShadow=m.receiveShadow=true;return m}
const foot=(k,x,z,r)=>{const B=BUILD[k],w=r&1?B.T:B.L,d=r&1?B.L:B.T;return{x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2}};
// o: 1 when it is switched off, silent, or (a gate) open
const turns=(k,r)=>BUILD[k].dir?r&3:r&1;
function addBuild(id,k,x,z,r,hp,o=0){const B=BUILD[k];if(!B||builds.size>=BMAX)return;r=turns(k,r);const f=foot(k,x,z,r),y=Math.min(height(f.x0,f.z0),height(f.x1,f.z1)),m=buildMesh(k);m.position.set(x,k==='m'?floorAt(x,z):y,z);m.rotation.y=r*Math.PI/2;scene.add(m);
  const b={id,k,x,z,r,y,hp:clamp(hp,1,B.hp),m,bd:1,ring:0,sol:null,o:o?1:0};if(k!=='a'&&k!=='m'){b.sol={...f,y0:y,y1:y+B.h,thin:!!B.thin,built:1};solid(b.sol)}builds.set(id,b);bVer++;setBuild(b,b.o,true);raiseBuild(b);return b}
function gone1(id){const b=builds.get(id);if(!b)return;lowerBuild(b);if(b.sol){for(const c of grid){const i=c.indexOf(b.sol);if(i>=0)c.splice(i,1)}const i=cols.indexOf(b.sol);if(i>=0)cols.splice(i,1)}marks.delete('alarm'+id);builds.delete(id);bVer++}
function setBuild(b,o,quiet){o=o?1:0;if(b.o===o&&!quiet)return;b.o=o;if(b.k==='g'){b.sol.off=!!o;if(quiet)b.a=o}if(!quiet)sfx(b.k==='g'?o?'dooropen':'doorshut':'gasclick',b.x,b.y+1.1,b.z)}
function clearBuilds(){for(const id of[...builds.keys()])gone1(id);nearB=null}
// is there room for one here. Nothing may stand in a doorway
function roomFor(k,x,z,r){const f=foot(k,x,z,r),B=BUILD[k];if(Math.abs(x)>LIM-2||Math.abs(z)>LIM-2||!inFree(x,z)||inPost(x,z)||Math.abs(height(f.x0,f.z0)-height(f.x1,f.z1))>.45)return false;
  const over=(o,m)=>Math.min(f.x1,o.x1)-Math.max(f.x0,o.x0)>m&&Math.min(f.z1,o.z1)-Math.max(f.z0,o.z0)>m,y=height(x,z);
  for(let i=gi(f.x0);i<=gi(f.x1);i++)for(let j=gi(f.z0);j<=gi(f.z1);j++)for(const o of grid[j*GN+i])if(!o.off&&!o.built&&o.y0<y+B.h-.1&&o.y1>y+.3&&(o.r?Math.hypot(Math.max(f.x0-o.x,0,o.x-f.x1),Math.max(f.z0-o.z,0,o.z-f.z1))<o.r:over(o,.03)))return false;
  for(const b of builds.values())if(over(foot(b.k,b.x,b.z,b.r),.2)||b.x===x&&b.z===z)return false;
  const near=(p,m)=>Math.hypot(Math.max(f.x0-p.x,0,p.x-f.x1),Math.max(f.z0-p.z,0,p.z-f.z1))<m;
  if(k==='a')return true;if(k==='m'&&!inHome(x,z))return false;
  for(const D of dwellings){if(Math.abs(D.x-x)>D.w||Math.abs(D.z-z)>D.d+3)continue;for(const o of D.ops)if(o.k==='d'&&near({x:o.side==='w'?D.x-D.w/2:o.side==='e'?D.x+D.w/2:D.x+o.c,z:o.side==='n'?D.z-D.d/2:o.side==='s'?D.z+D.d/2:D.z+o.c},1.2))return false;for(const o of D.doors||[])if(near(o,.9))return false}
  return!everyone().some(p=>p.st<2&&near(p,.45))&&![...zeds.values()].some(z=>z.st!==3&&near(z,.4))}
function placeBuild(kit){const k=ITEMS[kit]?.build;if(!k||me.st||me.car>=0||!count(kit)||tooHigh())return;const q=Math.round(me.yaw/(Math.PI/2)),r=q&1,x=Math.round((me.x+Math.sin(q*Math.PI/2)*1.4)*2)/2,z=Math.round((me.z+Math.cos(q*Math.PI/2)*1.4)*2)/2;
  if(builds.size>=BMAX){log('There is no room for more than '+BMAX+' of these');return}if(!roomFor(k,x,z,r)){log(k==='m'&&!inHome(x,z)?'A bedroll has to lie inside your home':'No room for it here');return}lose(kit,1);gesture('build');sfx('place');askBuild({k:'bput',t:k,x,z,r:q&3})}
const askBuild=e=>net.host?hostBuild(e,net.id):net.event(e);
function hostBuild(e,by){const back=(k,n)=>{const it=okItem({k,n});if(it)by===net.id?receive(it,true):net.event({k:'got',it},by)};
  if(e.k==='bput'){const B=BUILD[e.t],x=F(e.x),z=F(e.z);if(!B)return;if(!roomFor(e.t,x,z,e.r&1)){back(B.kit,1);tell('No room for it here',by);return}addBuild(bid++,e.t,x,z,e.r&3,B.hp)}
  else{const b=builds.get(e.id),B=b&&BUILD[b.k];if(e.k==='btog'){if(!B?.tog)return;
      if(b.k==='g'&&b.o&&[...everyone().filter(p=>p.st<2),...[...zeds.values()].filter(z=>z.st!==3)].some(p=>Math.abs(b.r?p.x-b.x:p.z-b.z)<.42&&Math.abs(b.r?p.z-b.z:p.x-b.x)<1.15)){tell('Something is in the gateway',by);return}
      setBuild(b,!b.o)}
    else if(e.k==='bfix'){if(!b||b.hp>=B.hp){if(B)back(B.mat,1);return}b.hp=Math.min(B.hp,b.hp+B.hp*.35);chips({x:b.x,z:b.z,ax:b.r?0:1,az:b.r?1:0,nx:0,nz:0},3);sfx('hammer',b.x,b.y+1,b.z)}
    else if(e.k==='btake'){if(!b)return;back(b.hp>B.hp*.85?B.kit:B.mat,1);gone1(b.id)}}
  objT=0;homeT=0}
function buildEvent(e,from){if(net.host&&(e.k==='bput'||e.k==='bfix'||e.k==='btake'||e.k==='btog'))hostBuild(e,from)}
// ---------- zombies come up against them ----------
function blocking(z,mx,mz){const x=z.x+mx*.5,y=z.z+mz*.5;for(const b of builds.values()){const s=b.sol;if(s&&!s.off&&x>s.x0-.25&&x<s.x1+.25&&y>s.z0-.25&&y<s.z1+.25&&Math.abs(z.y-b.y)<1.5)return b}return null}
function buildHit(b,d){if(!builds.has(b.id))return;b.hp-=d;sfx('bash',b.x,b.y+1,b.z);if(b.hp<=0){sfx('broke',b.x,b.y+1,b.z);puff(b.x,b.y+.8,b.z,14);tell('A '+BUILD[b.k].n+' was broken down');gone1(b.id)}objT=0}
// ---------- the network and saved worlds ----------
const buildsNet=()=>[...builds.values()].map(b=>[b.id,b.k,r1(b.x),r1(b.z),b.r,Math.round(b.hp),b.o]);
function buildObjs(e){if(!Array.isArray(e.b))return;const got=new Set();for(const a of e.b.slice(0,BMAX)){const id=a[0];got.add(id);const b=builds.get(id);if(b){b.hp=F(a[5]);setBuild(b,a[6])}else addBuild(id,a[1],F(a[2]),F(a[3]),a[4]|0,F(a[5]),a[6])}for(const id of[...builds.keys()])if(!got.has(id))gone1(id)}
const buildsSave=()=>[...builds.values()].map(b=>[b.k,r1(b.x),r1(b.z),b.r,Math.round(b.hp),b.o]);
const okBuilds=a=>(Array.isArray(a)?a:[]).slice(0,BMAX).filter(q=>Array.isArray(q)&&BUILD[q[0]]).map(q=>[q[0],clamp(F(q[1]),-LIM,LIM),clamp(F(q[2]),-LIM,LIM),turns(q[0],q[3]),F(q[4]),q[5]?1:0]);
function loadBuilds(a){for(const q of a||[])addBuild(bid++,...q)}
// ---------- each frame: alarms ring, and what I can do with the one I stand at ----------
function simBuilds(dt){for(const b of builds.values()){if(b.k!=='a')continue;b.ring-=dt;if(![...zeds.values()].some(z=>z.st!==3&&!kind(z)&&Math.abs(z.x-b.x)<5&&Math.abs(z.z-b.z)<5)){if(b.ring<-3)marks.delete('alarm'+b.id);continue}
    if(b.ring>0)continue;b.ring=1.6;sfx('alarm',b.x,b.y+1,b.z);marks.set('alarm'+b.id,{x:b.x,z:b.z,n:'Alarm',c:'#ffd24a'});if(me.bed){me.bed=false;log('The alarm woke you')}else if(g.t-alarmSaid>20||g.t<alarmSaid){alarmSaid=g.t;log('An alarm is ringing')}}
  nearB=null;if(me.st||me.car>=0||me.bed||ui){bHold=0;bKey='';return}nearB=near.bld&&builds.has(near.bld.id)?near.bld:null;
  const B=nearB&&BUILD[nearB.k],key=!nearB?'':keys.has('KeyF')?'F':keys.has('KeyB')&&nearB.hp<B.hp&&count(B.mat)?'B':'';if(!key||key!==bKey||bAt!==nearB.id){if(!key&&bKey==='F'&&B?.tog&&bHold<.4&&bAt===nearB.id){gesture(nearB.k==='g'?'door':'press');askBuild({k:'btog',id:nearB.id})}bKey=key;bAt=nearB?.id;bHold=0;return}
  if((bHold+=dt)<(key==='F'?1.5:.8))return;bHold=0;if(key==='F'){keys.delete('KeyF');gesture('unbuild');askBuild({k:'btake',id:nearB.id})}else{lose(B.mat,1);gesture('build');askBuild({k:'bfix',id:nearB.id})}}
// F and B are for this one when nothing else is near, or when it was chosen
function buildNear(){near.bld=null;let bd=1.1,b0=null;for(const b of builds.values()){const s=b.sol||foot(b.k,b.x,b.z,b.r),d=Math.hypot(Math.max(s.x0-me.x,0,me.x-s.x1),Math.max(s.z0-me.z,0,me.z-s.z1));if(d<1.1)act1('bld',b.id,d,{bld:b},b.x,b.y+.9,b.z);if(d<bd){bd=d;b0=b}}
  if(!ACTK.some(k=>near[k]))near.bld=b0}
function buildTip(){const b=nearB,B=BUILD[b.k];if(bHold&&!(B.tog&&bKey==='F'&&bHold<.4))return(bKey==='F'?'Taking it down ':'Repairing ')+Math.round(bHold/(bKey==='F'?1.5:.8)*100)+'%';
  return(B.tog?'F: '+B.tog[b.o]+'. Hold F to take it down':'Hold F to take the '+B.n+' down')+pwSay(b)+(b.hp<B.hp*.99?'. '+(count(B.mat)?'Hold B to repair it':'It is damaged')+' ('+Math.round(b.hp/B.hp*100)+'%)':'')}
