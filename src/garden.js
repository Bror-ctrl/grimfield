// ---------- growing vegetables: dig a bed, sow it, water it, wait, and pull up what has grown ----------
// A bed: {id,x,z,r: how it is turned, c: what grows in it (place in CROPS, -1 nothing), g: 0 to 1 how far it has come, m: 0 to 1 how wet the soil is}.
// Time is the time of the world, so it also grows while everybody sleeps. It only grows while the soil is wet. Rain waters it too. Nothing rots or dies: a ripe bed waits.
// The host keeps the beds. Everybody lets them grow in the same way, and the host's list (with the other objects, every few seconds) puts it right.
const CROPS=[{k:'carrot',n:'carrots',seed:'seedc',sn:1,give:6,T:620},{k:'potato',n:'potatoes',seed:'potato',sn:2,give:8,T:800},{k:'tomato',n:'tomatoes',seed:'seedt',sn:1,give:7,T:840},{k:'cabbage',n:'cabbages',seed:'seedk',sn:1,give:5,T:900}],
  PLOTS=16,DRY_T=420,PLW=.64,PLD=.35,GHOLE=[0,1,2,3,4,5].map(i=>[-.4+(i>>1)*.4,i&1?.14:-.13]);
Object.assign(ITEMS,{
  spade:{n:'spade',max:1,val:14,t:'Dig a bed in the grass and grow vegetables in it.'},
  seedc:{n:'packet of carrot seeds',p:'packets of carrot seeds',max:5,val:4,t:'Sow them in a garden bed. One packet is enough for a bed.'},
  seedt:{n:'packet of tomato seeds',p:'packets of tomato seeds',max:5,val:5,t:'Sow them in a garden bed. One packet is enough for a bed.'},
  seedk:{n:'packet of cabbage seeds',p:'packets of cabbage seeds',max:5,val:5,t:'Sow them in a garden bed. One packet is enough for a bed.'},
  carrot:{n:'carrot',max:6,food:9,water:4,val:2},
  potato:{n:'raw potato',p:'raw potatoes',max:6,food:4,cook:'potatoh',val:2,t:'Bake it over a campfire, or plant two of them in a garden bed.'},
  potatoh:{n:'baked potato',p:'baked potatoes',max:6,food:20,water:1,hot:15,val:5},
  tomato:{n:'tomato',p:'tomatoes',max:6,food:8,water:10,val:3},
  cabbage:{n:'cabbage',max:3,food:15,water:8,val:4},
  vegpot:{n:'pot of raw vegetables',p:'pots of raw vegetables',max:2,food:20,water:8,cook:'vegstew',val:8,t:'Cook it over a campfire.'},
  vegstew:{n:'vegetable stew',p:'pots of vegetable stew',max:2,food:62,water:25,hot:30,val:17,t:'A whole meal from your own garden.'}});
for(const[k,L]of Object.entries({woodbox:[['spade',1,.5]],toolchest:[['spade',1,.7],['seedc',1,.4],['seedt',1,.3]],trunk:[['spade',1,.3],['seedk',1,.2]],crate:[['seedc',1,.35],['seedt',1,.3],['seedk',1,.3],['spade',1,.15]],cupboard:[['seedc',1,.3],['seedt',1,.25],['seedk',1,.2],['potato',2,.5]],undersink:[['potato',2,.35],['seedt',1,.2]],shelf:[['seedc',2,.3],['seedt',2,.25],['seedk',2,.25]],fridge:[['cabbage',1,.25],['carrot',2,.3]]}))if(FIND[k])FIND[k].push(...L);
RECIPES.splice(RECIPES.findIndex(r=>r.big),0,{k:'spade',n:1,need:{wood:2,scrap:2}},{k:'vegpot',n:1,need:{carrot:1,potato:2,cabbage:1}});
const spud=(b,x,y,z,r,c,a)=>b.ball(x,y,z,r,c,.78,1.3,1,a),cabHead=(b,x,y,z,s)=>{b.ball(x,y,z,.085*s,'#9db871',.92);for(let i=0;i<7;i++){const a=i*.9;b.box(x+Math.sin(a)*.07*s,y-.012*s,z+Math.cos(a)*.07*s,.105*s,.12*s,.014*s,i%2?'#5f8a3c':'#73994c',a,-.35)}};
Object.assign(MORE_MODELS,(()=>{const pack=c=>b=>{b.box(0,0,0,.13,.19,.018,'#e6dfc8');b.box(0,.072,0,.131,.045,.019,c);b.box(0,-.02,.0095,.085,.085,.003,c);b.box(0,-.075,.0095,.1,.012,.003,'#6d6a5c');b.box(0,.097,0,.132,.01,.012,'#b9b199');return b};
  const pot=(a,b2,c)=>b=>{b.cyl(0,-.03,0,.12,.11,.13,'#55605f',14);b.cyl(0,.037,0,.127,.127,.014,'#6f7b7a',14);for(const s of[-1,1])b.box(s*.145,.01,0,.05,.02,.06,'#2d3232');b.cyl(0,.044,0,.11,.11,.004,a,14);for(let i=0;i<9;i++){const w=i*2.4,r=.02+(i%4)*.022;b.box(Math.cos(w)*r,.052,Math.sin(w)*r,.034,.02,.03,i%3===0?b2:i%3===1?c:'#d9c27a',w,.2)}return b};
  return{spade:b=>{b.cyl(0,.05,0,.0095,.0105,.36,'#9a7546',8);b.cyl(0,-.1,0,.012,.013,.07,'#4f5658',8);b.box(0,-.185,0,.085,.13,.006,'#6d7678');b.box(0,-.122,.003,.095,.01,.014,'#59615f');b.loft?.([[-.262,.018,.003,0],[-.249,.043,.003,0]],'#7f8889',4,mat4(0,0,0,1,1,1,Math.PI/4),0);for(const s of[-1,1])b.cyl(s*.018,.238,0,.0055,.0065,.036,'#4f5658',6);b.cyl(0,.258,0,.0085,.0085,.056,'#7a5832',8,1,0,Math.PI/2);return b},
    seedc:pack('#d97a2a'),seedt:pack('#c23a2c'),seedk:pack('#6f9a45'),
    carrot:b=>{b.cyl(.0,-.03,0,.008,.032,.19,'#dc7a26',9,1,Math.PI);b.cyl(0,.068,0,.02,.032,.012,'#c9681c',9);for(let i=0;i<6;i++){const a=i*1.05;b.box(Math.sin(a)*.018,.12,Math.cos(a)*.018,.008,.1,.008,'#5c8434',a,.22);b.box(Math.sin(a)*.03,.165,Math.cos(a)*.03,.03,.035,.012,i%2?'#6b9440':'#547a30',a,.3)}return b},
    potato:b=>{spud(b,-.04,-.02,.01,.062,'#a98455',.4);spud(b,.05,-.03,-.02,.052,'#b8935f',1.6);for(let i=0;i<6;i++)b.ball(-.04+Math.sin(i*2)*.05,.005+(i%3)*.012,.01+Math.cos(i*2)*.045,.006,'#6f5433');return b},
    potatoh:b=>{spud(b,-.04,-.02,.01,.062,'#7c5630',.4);spud(b,.05,-.03,-.02,.052,'#8a6236',1.6);b.box(-.04,.027,.01,.07,.008,.02,'#ecd58c',.4);b.box(.05,.01,-.02,.055,.008,.018,'#ecd58c',1.6);return b},
    tomato:b=>{b.ball(0,-.01,0,.072,'#c8321f',.86);b.cyl(0,.055,0,.007,.007,.03,'#4f7a2c',6);for(let i=0;i<5;i++){const a=i*1.257;b.box(Math.sin(a)*.026,.052,Math.cos(a)*.026,.014,.005,.05,'#5d8a34',a,.25)}return b},
    cabbage:b=>{cabHead(b,0,0,0,1.25);return b},vegpot:pot('#8a9a7c','#dc7a26','#9bbb6c'),vegstew:pot('#a4562a','#d9782c','#8fa850')}})());
Object.assign(SFX,{dig:[{ref:2,max:26,len:.6},(q,t)=>{nz(q,t,.26,.2,1900,{to:600,q:1,a:.02});nz(q,t+.05,.2,.16,320,{q:1})}],soil:[{ref:1.5,max:18,len:.6},(q,t)=>{for(let i=0;i<6;i++)nz(q,t+i*.045,.12,.13-.015*i,rand(350,900),{q:1.4})}],pull:[{ref:1.5,max:16,len:.5},(q,t)=>{nz(q,t,.16,.12,1400,{to:2600,q:2,a:.05});nz(q,t+.13,.2,.2,480,{to:260,q:1})}]});
Object.assign(GEST,{dig:7,water9:4.4,harv:7,fill9:3.2});CROPS.forEach((c,i)=>GEST['sow'+i]=6.9);

// ---- where the beds are ----
const plots=new Map();let plotId=1,plotT0=null;
const plotAt=(b,x,z)=>{const c=Math.cos(b.r),s=Math.sin(b.r);return[b.x+x*c+z*s,b.z-x*s+z*c]},inPlot=(b,x,z,m=0)=>{const c=Math.cos(b.r),s=Math.sin(b.r),dx=x-b.x,dz=z-b.z;return Math.abs(dx*c-dz*s)<PLW+m&&Math.abs(dx*s+dz*c)<PLD+m};
grassHole=(x,z)=>{for(const b of plots.values())if(Math.abs(b.x-x)<1.2&&Math.abs(b.z-z)<1.2&&inPlot(b,x,z,.14))return true;return false};
// the grass that stood here is gone. What grows back later keeps clear of it (grassHole in world.js)
function cutGrass(b){const M=new THREE.Matrix4();for(const k of grassLive)for(const m of plants.chunks[k]||[]){const S=m.geometry.boundingSphere;if(!S||Math.hypot(S.center.x-b.x,S.center.z-b.z)>S.radius+2)continue;const a=m.instanceMatrix.array;let n=0;for(let i=0;i<m.full;i++)if(Math.abs(a[i*16+12]-b.x)<1.2&&Math.abs(a[i*16+14]-b.z)<1.2&&inPlot(b,a[i*16+12],a[i*16+14],.14)){m.getMatrixAt(i,M);M.scale(_gv.set(0,0,0));m.setMatrixAt(i,M);n++}if(n)m.instanceMatrix.needsUpdate=true}}
const _gv=new THREE.Vector3(),_gqG9=new THREE.Quaternion(),_gM=new THREE.Matrix4(),_gE=new THREE.Euler();
function plotFree(x,z,r){if(Math.abs(x)>LIM-3||Math.abs(z)>LIM-3||x>503&&x<733&&Math.abs(z)<332||inPost(x,z)||lakeD(x,z)<1.5)return 'You can only dig where grass can grow';const b={x,z,r};let lo=1e9,hi=-1e9;
  for(const i of[-1,0,1])for(const j of[-1,0,1]){const[X,Z]=plotAt(b,i*PLW,j*PLD),h=height(X,Z),q=roadAt(X,Z);lo=Math.min(lo,h);hi=Math.max(hi,h);if(q&&q.d<q.hw+.4||pathD(X,Z)<1.1||bareAt(X,Z)||onLot(X,Z)||Math.abs(floorAt(X,Z)-h)>.06||dwellings.some(D=>Math.abs(D.x-X)<D.w/2+.3&&Math.abs(D.z-Z)<D.d/2+.3))return 'You can only dig where grass can grow';
    const t={x:X,z:Z};push(t,.12,h);if(Math.hypot(t.x-X,t.z-Z)>.01)return 'Something is in the way here'}
  if(hi-lo>.42)return 'It is too steep here';for(const p of plots.values())if(Math.hypot(p.x-x,p.z-z)<1.5&&[-1,0,1].some(i=>[-1,0,1].some(j=>inPlot(p,...plotAt(b,i*PLW,j*PLD),.12)||inPlot(b,...plotAt(p,i*PLW,j*PLD),.12))))return 'There is already a bed here';
  for(const B of builds.values())if(Math.hypot(B.x-x,B.z-z)<1.5)return 'Something is in the way here';return plots.size>=PLOTS?'There is no room for more than '+PLOTS+' beds':''}
function addPlot(id,x,z,r,c=-1,g1=0,m=.35){const b={id,x,z,r,c:CROPS[c]?c:-1,g:clamp(g1,0,1),m:clamp(m,0,1),y:height(x,z)};plots.set(id,b);b.mv=b.m;cutGrass(b);return b}
function dropPlot(b){plotLook(b,false);plots.delete(b.id)}
function clearPlots(){for(const b of[...plots.values()])dropPlot(b);plotT0=null}
function growPlot(b,d,rain){const wet=Math.min(d,b.m*DRY_T+(rain>.05?d:0));if(b.c>=0)b.g=Math.min(1,b.g+wet/CROPS[b.c].T);b.m=clamp(b.m+(rain>.05?rain*d/45:0)-d/DRY_T,0,1)}
function simPlots(dt){if(plotT0===null||g.t<plotT0)plotT0=g.t;const d=Math.min(900,g.t-plotT0);if(d>.5){plotT0=g.t;const rain=rainAt(g.t);for(const b of plots.values())growPlot(b,d,rain)}lookPlots(dt);gardenStep(dt)}
{const was=simFeel;simFeel=function(dt){was(dt);simPlots(dt)}}

// ---- saved and sent ----
const plotsNet=()=>[...plots.values()].map(b=>[b.id,+b.x.toFixed(2),+b.z.toFixed(2),+b.r.toFixed(2),b.c,+b.g.toFixed(3),+b.m.toFixed(2)]),plotsSave=()=>plotsNet().map(a=>a.slice(1));
const okPlots=a=>(Array.isArray(a)?a:[]).slice(0,PLOTS).filter(Array.isArray).map(q=>[clampN(q[0],-LIM,LIM,0),clampN(q[1],-LIM,LIM,0),clampN(q[2],-7,7,0),CROPS[q[3]]?q[3]:-1,clampN(q[4],0,1,0),clampN(q[5],0,1,0)]);
function loadPlots(a){clearPlots();for(const q of a||[])addPlot(plotId++,...q)}
function plotObjs(a){if(!Array.isArray(a))return;const got=new Set();for(const q of a.slice(0,PLOTS)){if(!Array.isArray(q))continue;const id=q[0],[v]=okPlots([q.slice(1)]);got.add(id);const b=plots.get(id);if(!b||b.x!==v[0]||b.z!==v[1]){if(b)dropPlot(b);addPlot(id,...v)}else Object.assign(b,{c:v[3],g:v[4],m:v[5]})}for(const b of[...plots.values()])if(!got.has(b.id))dropPlot(b)}
const askPlot=e=>net.host?hostPlot(e,net.id):net.event(e);
function hostPlot(e,by){const P=by===net.id?me:mates.get(by),back=(k,n)=>{const it=okItem({k,n});if(it)by===net.id?receive(it,true):net.event({k:'got',it},by)};if(!P)return;
  if(e.o==='dig'){const x=F(e.x),z=F(e.z),r=F(e.r);if(Math.hypot(P.x-x,P.z-z)>4||plotFree(x,z,r))return;addPlot(plotId++,x,z,r)}
  else{const b=plots.get(e.i),C=CROPS[e.c];if(e.o==='old')return hostOld(e,by,back);
    const ok=b&&Math.hypot(P.x-b.x,P.z-b.z)<4;
    if(e.o==='sow'){if(!C)return;if(!ok||b.c>=0){back(C.seed,C.sn);return}b.c=e.c;b.g=0}
    else if(e.o==='wat'){if(ok)b.m=1}
    else if(e.o==='harv'){if(!ok||b.c<0||b.g<1)return;const c=CROPS[b.c];back(c.k,c.give);if(c.seed!==c.k&&Math.random()<.8)back(c.seed,1+(Math.random()<.35?1:0));b.c=-1;b.g=0}
    else if(e.o==='fill'){if(ok&&b.c<0)dropPlot(b)}}
  objT=0}
// the old beds behind the houses: something may still be growing in them, once in every world
const oldBeds=lived.filter(l=>l.out==='garden').map(l=>{const x=(l.r[0]+l.r[1])/2,z=(l.r[2]+l.r[3])/2;return{x,z,y:height(x,z),hx:(l.r[1]-l.r[0])/2,hz:(l.r[3]-l.r[2])/2,k:'k'+Math.round(x*4)+'_'+Math.round(z*4)}});
function hostOld(e,by,back){const q=oldBeds.find(q=>q.k===e.b);if(!q||broken.has(q.k))return;broken.add(q.k);reactVer++;net.event({k:'brk',b:q.k});const h=hash(q.x*2.1,q.z*.7),c=CROPS[Math.floor(hash(q.z,q.x)*4)];back(c.k,2+Math.floor(h*3));const s=CROPS[[0,2,3][Math.floor(h*2.99)]];back(s.seed,1)}

// ---- what F does ----
const cropSay=b=>{const C=CROPS[b.c];return cap1(C.n)+', '+(b.g>=1?'ripe':Math.floor(b.g*100)+'% grown')};
let grd=null;                // what I am doing: {op,b,c,t,n}
function plotNear(){near.plot=null;if(me.car>=0||me.st||grd)return;let L=[];
  for(const b of plots.values()){if(Math.abs(b.x-me.x)>2||Math.abs(b.z-me.z)>2||Math.abs(b.y-me.y)>1.2)continue;const c=Math.cos(b.r),s=Math.sin(b.r),dx=me.x-b.x,dz=me.z-b.z,d=Math.hypot(Math.max(0,Math.abs(dx*c-dz*s)-PLW),Math.max(0,Math.abs(dx*s+dz*c)-PLD));if(d>.75)continue;
    const add=(op,c=-1)=>L.push({op,b,c,d});
    if(b.c<0){CROPS.forEach((C,i)=>{if(count(C.seed)>=C.sn)add('sow',i)});if(!L.length)add('none');add('fill')}else if(b.g>=1)add('harv');else add('wat')}
  for(const q of oldBeds){const d=Math.hypot(Math.max(0,Math.abs(q.x-me.x)-q.hx),Math.max(0,Math.abs(q.z-me.z)-q.hz));if(d<.6&&!broken.has(q.k))L.push({op:'old',b:q,c:-1,d})}
  for(const q of L)act1('plot',q.op+q.c+'.'+(q.b.id??q.b.k),q.d,{plot:q},q.b.x,q.b.y+.3,q.b.z);
  if(L.length&&!ACTK.some(k=>k!=='plot'&&near[k]))near.plot=L.sort((a,b)=>a.d-b.d)[0]}
function plotTip(){const{op,b,c}=near.plot,w=count('dirty')||count('water');return op==='sow'?'F: '+(c===1?'plant potatoes':'sow '+CROPS[c].n):op==='none'?'An empty garden bed. You need seeds or potatoes':op==='fill'?'F: fill in the bed':op==='harv'?'F: pull up the '+CROPS[b.c].n:op==='old'?'F: look for vegetables in the old bed':
  cropSay(b)+(b.m>.6?'. The soil is wet':w?(b.m<=.02?'. Dry':'')+'. F: water it':b.m<=.02?'. Dry: it needs a bottle of water':'. The soil is drying')}
function usePlot(){const q=near.plot;if(!q||grd)return;const{op,b,c}=q;if(op==='none')return log('You need seeds or two potatoes to plant here');if(op==='wat'){if(b.m>.6)return log(cropSay(b)+'. The soil is still wet');if(!count('dirty')&&!count('water'))return log('You need a bottle of water. Fill empty bottles at a pump or in the lake')}
  me.re=0;me.w=0;let x,z,f;if(op==='old'){x=clamp(me.x,b.x-b.hx,b.x+b.hx);z=clamp(me.z,b.z-b.hz,b.z+b.hz);f=Math.hypot(x-me.x,z-me.z)>.05?Math.atan2(x-me.x,z-me.z):Math.atan2(b.x-me.x,b.z-me.z);x=me.x;z=me.z}
  else{const s=(me.x-b.x)*Math.sin(b.r)+(me.z-b.z)*Math.cos(b.r)<0?-1:1,D=op==='fill'?.86:op==='wat'?.72:.6;let o=null;for(const e of[s,-s]){const[X,Z]=plotAt(b,0,e*D),t={x:X,z:Z};push(t,.3,b.y);if(Math.hypot(t.x-X,t.z-Z)<.05){o=[X,Z,e];break}}if(!o)return log('There is no room to work here');[x,z]=o;f=b.r+(o[2]>0?Math.PI:0)}
  grd={op,b,c,t:0,ph:0,x0:me.x,z0:me.z,x,z,f,T:clamp(Math.hypot(x-me.x,z-me.z)/1.8,.12,.9)}}
function startDig(){if(grd||me.st||me.car>=0||me.bed||me.use||!count('spade')||tooHigh())return;const r=me.yaw,x=me.x+Math.sin(r)*.86,z=me.z+Math.cos(r)*.86,why=plotFree(x,z,r);if(why)return log(why);me.re=0;me.w=0;grd={op:'dig',b:{x,z,r},c:-1,t:0,ph:0,x0:me.x,z0:me.z,x:me.x,z:me.z,f:r,T:.12}}
const gestOf=q=>({dig:'dig',sow:'sow'+q.c,wat:'water9',harv:'harv',fill:'fill9',old:'harv'})[q.op];
function gardenStep(dt){const q=grd;if(!q)return;q.t+=dt;if(me.st||me.car>=0||Math.hypot(me.vx,me.vz)>.5||me.hurt>.9||fire||me.aim||ui||q.ph&&me.gn!==q.n||q.b.id&&!plots.has(q.b.id)){grd=null;if(q.ph&&me.gn===q.n)gesture('');return}
  me.face=turn(me.face,q.f,dt*13);
  if(!q.ph){const k=clamp(q.t/q.T,0,1),x=lerp(q.x0,q.x,k),z=lerp(q.z0,q.z,k);me.v=Math.min(3,Math.hypot(x-me.x,z-me.z)/Math.max(dt,.005));me.x=x;me.z=z;if(k<1||Math.abs(wrap(me.face-q.f))>.15&&q.t<q.T+.5)return;q.ph=1;q.t=0;gesture(gestOf(q));q.n=me.gn;return}
  if(q.t<GEST[gestOf(q)]-.3)return;grd=null;const b=q.b,e={k:'plot',o:q.op,i:b.id};
  if(q.op==='dig')Object.assign(e,{x:+b.x.toFixed(2),z:+b.z.toFixed(2),r:+wrap(b.r).toFixed(2)});
  if(q.op==='sow'){const C=CROPS[q.c];if(count(C.seed)<C.sn)return;lose(C.seed,C.sn);e.c=q.c;if(!net.host){b.c=q.c;b.g=0}}
  if(q.op==='wat'){const k=count('dirty')?'dirty':'water';if(!count(k))return;lose(k,1);give('empty',1);b.m=b.mv=1}
  if(q.op==='old')e.b=b.k;soil('d',q.op==='wat'?1:6);askPlot(e);bagDirty=true}

// ---- how the beds look ----
const gardM=grainy();gardM.color.setScalar(.56);const soilC=lin('#5a412b'),soilC2=lin('#6f5337');
// the soil follows the ground: two ridges and a furrow. The triangles are in order of x, so a part of it is a part of the bed
function soilGeo(b){const nx=16,nz=8,P=[],C=[],W=new Map(),at=(i,j)=>{const k=i*20+j;if(W.has(k))return W.get(k);const u=i/nx*2-1,v=j/nz*2-1,e=Math.min(1,(1-Math.abs(u))*6)*Math.min(1,(1-Math.abs(v))*3.2),h=hash(i*3.1+b.x,j*5.7+b.z),x=u*(PLW+.03)+(h-.5)*.035,z=v*(PLD+.03)+(hash(j+b.z,i)-.5)*.03,[X,Z]=plotAt(b,x,z),y=height(X,Z)-b.y-.035+e*(.062+.055*Math.cos(v*Math.PI*2.4-Math.PI*0)**2*(Math.abs(v)<.95?1:0)+h*.03);const q=[x,y,z,h];W.set(k,q);return q};
  const tri=(a,c,d)=>{const h=(a[3]+c[3]+d[3])/3,k=.72+h*.5,m=h>.62?soilC2:soilC;for(const q of[a,c,d]){P.push(q[0],q[1],q[2]);C.push(m.r*k,m.g*k,m.b*k)}};
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const a=at(i,j),c=at(i+1,j),d=at(i+1,j+1),f=at(i,j+1);tri(a,f,c);tri(c,f,d)}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('color',new THREE.Float32BufferAttribute(C,3));G.computeVertexNormals();return G}
const leafG9=[
  b=>{for(let i=0;i<9;i++){const a=i*2.4,l=.3+(i%3)*.17,s=Math.sin(a),c=Math.cos(a);b.box(s*.035,.1,c*.035,.01,.2,.01,'#5c8434',a,l);for(let j=0;j<3;j++){const d=.05+j*.03+l*.05,y=.13+j*.045-l*.03;b.box(s*d,y,c*d,.055-j*.008,.008,.05,['#4f7a2e','#5f8c38','#6f9c45'][j],a+(j-1)*.4,l-.5)}}},
  b=>{for(const[x,y,z,s,c]of[[0,.17,0,.12,'#4c7032'],[.09,.12,.03,.085,'#587e3a'],[-.085,.13,.045,.09,'#527836'],[.015,.11,-.09,.08,'#618a40'],[-.03,.24,-.01,.07,'#6a9446']])b.ball(x,y,z,s,c,.8);for(let i=0;i<11;i++){const a=i*2.4,r=.1+(i%3)*.025;b.box(Math.sin(a)*r,.11+(i*5%7)*.022,Math.cos(a)*r,.065,.01,.05,i%2?'#6c9748':'#4a6e30',a,.5)}},
  b=>{for(let i=0;i<13;i++){const a=i*2.4,y=.1+i*.05,r=.07+.035*Math.sin(i*1.7)+(i<9?.02:0);b.box(Math.sin(a)*r*.55,y,Math.cos(a)*r*.55,.009,.009,r*1.1,'#55752f',a,-.3);b.box(Math.sin(a)*r,y+.015,Math.cos(a)*r,.085,.009,.085,i%3?'#557f35':'#67913f',a,.35);b.box(Math.sin(a+.6)*r*1.1,y-.01,Math.cos(a+.6)*r*1.1,.05,.008,.05,'#4a7030',a,.5)}b.cyl(0,.38,0,.009,.013,.76,'#5f7f36',6)},
  b=>{for(let i=0;i<9;i++){const a=i*.698,o=i%2;b.box(Math.sin(a)*(.115+o*.02),.05+o*.02,Math.cos(a)*(.115+o*.02),.13,.014,.15,o?'#5a823c':'#698f48',a,-.42);b.box(Math.sin(a)*(.1+o*.02),.056+o*.02,Math.cos(a)*(.1+o*.02),.016,.016,.13,'#8fae66',a,-.42)}}].map(f=>{const b=new Build();f(b);return b.geo()});
const fruitG9=[
  b=>{b.cyl(0,.02,0,.026,.033,.045,'#dc7a26',9);b.cyl(0,.045,0,.014,.026,.01,'#b9601c',9)},
  b=>{for(let i=0;i<5;i++){const a=i*1.26+.3;b.ball(Math.sin(a)*.075,.27+(i%2)*.025,Math.cos(a)*.075,.018,'#efe9dd',.7);b.ball(Math.sin(a)*.075,.285+(i%2)*.025,Math.cos(a)*.075,.007,'#e0b53c')}spud(b,.1,.015,.07,.034,'#b08a58',.5);spud(b,-.11,.012,-.03,.03,'#a98455',1.9)},
  b=>{for(let i=0;i<8;i++){const a=i*2.4+1,y=.2+i*.062;b.ball(Math.sin(a)*.095,y,Math.cos(a)*.095,.036-(i>5?.008:0),i===7?'#d98a2c':i%3?'#c8321f':'#b52818',.9)}},
  b=>cabHead(b,0,.1,0,1.15)].map(f=>{const b=new Build();f(b);return b.geo()});
const sproutG=(()=>{const b=new Build();b.cyl(0,.025,0,.004,.005,.05,'#8fb35a',5);for(const s of[-1,1])b.box(s*.018,.052,0,.032,.006,.018,'#86b24e',0,0,s*.35);return b.geo()})(),stakeG=(()=>{const b=new Build();b.cyl(0,.4,0,.012,.014,.86,'#a88a5c',6);for(const y of[.32,.6])b.cyl(0,y,0,.02,.02,.012,'#d9d2bc',7);return b.geo()})(),moundG=(()=>{const b=new Build();b.ball(0,0,0,.062,'#5a412b',.42);b.ball(.02,.006,.015,.04,'#6f5337',.5);return b.geo()})();
function plotLook(b,on){if(!on){if(b.o){scene.remove(b.o);b.o.traverse(o=>{if(o===b.soil){o.geometry.dispose();o.material.dispose()}else o.dispose?.()});b.o=null}return}
  if(b.o)return b.o;const o=b.o=new THREE.Group();o.position.set(b.x,b.y,b.z);o.rotation.y=b.r;b.soil=new THREE.Mesh(soilGeo(b),new THREE.MeshLambertMaterial({vertexColors:true}));b.soil.receiveShadow=true;o.add(b.soil);b.pl=null;scene.add(o);return o}
function plantLook(b){if(b.pc===b.c&&b.pl)return b.pl;if(b.pl)for(const k in b.pl){b.o.remove(b.pl[k]);b.pl[k].dispose()}b.pc=b.c;b.pl={};if(b.c<0)return b.pl;const mk=(k,G)=>{const m=b.pl[k]=new THREE.InstancedMesh(G,gardM,6);m.frustumCulled=false;m.castShadow=k!=='mound'&&k!=='sprout';m.receiveShadow=true;b.o.add(m)};mk('mound',moundG);mk('sprout',sproutG);mk('leaf',leafG9[b.c]);mk('fruit',fruitG9[b.c]);if(b.c===2)mk('stake',stakeG);return b.pl}
const holeY=(b,i)=>{b.hy??=GHOLE.map(([x,z])=>{const[X,Z]=plotAt(b,x,z);return height(X,Z)-b.y+.07});return b.hy[i]};
// n: how many are sown so far (while somebody sows), off: how many of them are pulled up (while somebody harvests)
function setPlants(b,n,off,t,d){const P=plantLook(b);for(const k in P)P[k].visible=true;const g1=b.g,wind=d<28?1:0;
  for(let i=0;i<6;i++){const[x,z]=GHOLE[i],h=hash(i+b.x,b.z*3+i),on=(n<0?5-i<-n:i<n)&&(off<0?5-i>=-off:i>=off)?1:0,lag=clamp(g1*1.06-h*.06,0,1),lean=wind?Math.sin(t*1.3+x*3+b.x)*.035+Math.sin(t*2.9+i)*.015:0,put9=(k,s,y=0,sy=s)=>{if(!P[k])return;_gE.set(lean*(k==='stake'||k==='mound'?0:1),h*6.28,lean*(k==='stake'||k==='mound'?0:.6));_gM.compose(_gv.set(x,holeY(b,i)+y,z),_gqG9.setFromEuler(_gE),new THREE.Vector3(s,sy,s));P[k].setMatrixAt(i,_gM)};
    put9('mound',on*(1-.6*ease(.1,.4,lag)));put9('sprout',on*ease(.03,.12,lag)*(1-ease(.24,.36,lag))*(1+h*.4));put9('leaf',on*(lag<.14?0:lerp(.22,1,smooth((lag-.14)/.86))*(.92+h*.16)));put9('fruit',on*ease(.72,1,lag)*(.92+h*.16));put9('stake',on,-.04)}
  for(const k in P)P[k].instanceMatrix.needsUpdate=true}
function lookPlots(dt){const n=performance.now(),c=cam.position;for(const b of plots.values()){const d=Math.hypot(b.x-c.x,b.z-c.z);if(d>95){if(b.o)plotLook(b,false);continue}plotLook(b,true);
    b.mv=lerp(b.mv,n-(b.wby||-1e9)<200?b.wm:b.m,1-Math.exp(-dt*(n-(b.wby||-1e9)<200?9:1.5)));const k=lerp(.74,.3,smooth(b.mv));b.soil.material.color.setRGB(k,k*.985,k*.96);
    const by=n-(b.hby||-1e9)<250,sow=n-(b.sby||-1e9)<250;if(sow&&b.c<0){b.c=b.sc;setPlants(b,b.sn9,0,n/1e3,d);b.c=-1;b.pc=b.sc;continue}
    if(b.c<0){if(b.pl)for(const k in b.pl)b.pl[k].visible=false;continue}
    if(d<28||by||b.g9!==b.g||b.pc!==b.c||b.c9!==b.c){b.g9=b.g;b.c9=b.c;setPlants(b,6,by?b.hn:0,n/1e3,d)}}
  for(const[m,q]of digG)if(n-q.by>250){if(![...plots.values()].some(b=>Math.hypot(b.x-q.x,b.z-q.z)<.3))q.fade=(q.fade||0)+dt;if(q.fade>1||!q.fade){plotLook(q,false);digG.delete(m)}}}
// while somebody digs, the bed grows strip by strip in front of them. It is only drawn: the real one comes when they are done
const digG=new Map();
function digBed(m,k){const Q=m.g.position,f=m.g.rotation.y,x=Q.x+Math.sin(f)*.86,z=Q.z+Math.cos(f)*.86;let q=digG.get(m);if(!q||Math.hypot(q.x-x,q.z-z)>.12){if(q)plotLook(q,false);q={x,z,r:f,y:height(x,z),c:-1};digG.set(m,q);plotLook(q,true);q.k9=-1;q.soil.material.color.setRGB(.6,.59,.57)}q.by=performance.now();q.fade=0;const n=q.soil.geometry.attributes.position.count/16;if(q.k9!==k){q.k9=k;q.soil.geometry.setDrawRange(0,Math.round(k*16)*n);if(k>0&&!q.cut){q.cut=1;cutGrass(q)}}return q}

// ---- how the people look who do it ----
const SPADE=2.15,_gD=new THREE.Vector3(),_gX=new THREE.Vector3(),_gZ=new THREE.Vector3(),cSoil9=lin('#5a412b'),plotBy=m=>{let b=null,d=1.25;const Q=m.g.position;for(const p of plots.values()){const e=Math.hypot(p.x-Q.x,p.z-Q.z);if(e<d){d=e;b=p}}return b};
// the spade with its tip at P, the handle towards H, turned over by a
function spadeAt(m,P,H,a=0){const o=prop(m,'spade9','spade',SPADE),L=.262*SPADE;_gD.copy(H).sub(P).normalize();_gZ.set(0,.2,1);_gX.crossVectors(_gD,_gZ).normalize();_gZ.crossVectors(_gX,_gD);_gM.makeBasis(_gX,_gD,_gZ);o.quaternion.setFromRotationMatrix(_gM);o.rotateY(a);o.position.copy(P).addScaledVector(_gD,L);
  const top=P.clone().addScaledVector(_gD,L+.258*SPADE),mid=P.clone().addScaledVector(_gD,L+.02*SPADE);gripHand(m,'R',top,_gX.clone().applyAxisAngle(_gD,a),PR);gripHand(m,'L',mid,_gD.clone(),PL);return o}
function dirtFly(x,y,z,n,v=.6){if(Math.hypot(x-cam.position.x,z-cam.position.z)>40)return;for(let i=0;i<n;i++)bit(x+rand(-.08,.08),y+rand(0,.05),z+rand(-.08,.08),rand(-v,v),rand(.2,v*1.8),rand(-v,v),rand(.012,.035),rand(.3,.6),cSoil9)}
{const was=gesturePose;gesturePose=function(m,k,p,t,v){const sow=/^sow\d$/.test(k);if(!sow&&k!=='dig'&&k!=='water9'&&k!=='harv'&&k!=='fill9')return was(m,k,p,t,v);
  hideArms(m);holdProp(m,'');const D=GEST[k],T=p*D,on=ease(0,.35,T)*(1-ease(D-.35,D,T)),st=v<.6?1:0,Q=m.g.position,last=m.gdT===undefined||m.gdT>T?-1:m.gdT,at=(q,f)=>{if(T>=q&&last<q)f()},f0=m.g.rotation.y,ahead=(x,d,y)=>{const X=Q.x+Math.sin(f0)*d-Math.cos(f0)*x,Z=Q.z+Math.cos(f0)*d+Math.sin(f0)*x;return[X,(y??height(X,Z)),Z]};m.gdT=T;
  if(k==='dig'||k==='fill9'){const fill=k==='fill9',N=fill?2:4,S=(D-.7)/N,s=clamp((T-.35)/S,0,N-.001),i=Math.floor(s),f=s-i,x=(fill?[-.3,.3]:[.48,.16,-.16,-.48])[i],nx=(fill?[.3,.3]:[.16,-.16,-.48,-.48])[i],go=ease(.86,1,f)*(i<N-1?1:0),X=lerp(x,nx,go),
      push9=pulse(.2,.3,.4,.48,f),inn=ease(.22,.4,f)*(1-ease(.5,.64,f)),lift=pulse(.52,.66,.8,.94,f),over=pulse(.68,.76,.84,.96,f);
    squat(m,(.16+.12*inn+.1*(1-lift))*on*st,0);m.up.rotation.x+=(.42+.16*inn-.2*lift)*on;m.up.rotation.y+=(-X*.55)*on;m.head.rotation.x=.3*on;m.head.rotation.y=-X*.35*on;
    if(st){m.LR.rotation.x-=.75*push9;m.LRk.rotation.x+=(.95-.5*ease(.3,.4,f))*push9}
    const[gx,gy,gz]=ahead(X,.8+.06*lift,undefined),P=handSees(m,gx,gy+.03-.17*inn+.3*lift,gz),H=handSees(m,...(()=>{const[a,b,c]=ahead(X*.45-.1,.2-.1*lift+.1*inn,Q.y+1.12-.1*inn-.12*lift);return[a,b,c]})()),rP=V(-.28,-.75,.35),rH=V(-.2,.35,.25);
    spadeAt(m,rP.lerp(P,on),rH.lerp(H,on),over*2.2*(X>0?-1:1));
    const[dx,dy,dz]=[gx,gy,gz];for(let j=0;j<N;j++){at(.35+(j+.27)*S,()=>{sfx('dig',dx,dy,dz);dirtFly(dx,dy,dz,5,.35)});at(.35+(j+.74)*S,()=>{sfx('soil',dx,dy,dz);dirtFly(dx,dy+.25,dz,14,.7)})}
    if(!fill)digBed(m,clamp((i+ease(.6,.82,f))/N,0,1));else{const b=plotBy(m);if(b?.o)b.o.position.y=b.y-.12*ease(.1,.95,p)}return}
  const b=plotBy(m),sd=b&&(Q.x-b.x)*Math.sin(b.r)+(Q.z-b.z)*Math.cos(b.r)<0?-1:1,hole=i=>{if(!b){const[x,z]=GHOLE[i];return ahead(-x,.5+z*.6)}const j=sd>0?i:5-i,[x,z]=GHOLE[j],[X,Z]=plotAt(b,x,z);return[X,b.y+holeY(b,j),Z]},n=performance.now();
  if(k==='water9'){const u=clamp((T-.7)/(D-1.6),0,1),pr=ease(.45,.75,T)*(1-ease(D-.95,D-.7,T)),sx=Math.cos(u*Math.PI*3)*.44,W=b?plotAt(b,sx*sd,Math.sin(u*19)*.1):ahead(sx,.7).filter((_,i)=>i!==1),gy=b?b.y+.1:height(...W);
    squat(m,.22*on*st,0);m.up.rotation.x+=.5*on;m.up.rotation.y+=sx*.5*on;m.head.rotation.x=.32*on;
    const o=prop(m,'bott9',T<D-.9?'dirty':'empty'),A=handSees(m,W[0],gy+.55,W[1]),G=V(-.2,-.02,.25).lerp(A.add(V(-.02,.02,-.1)),on);o.position.copy(G);o.rotation.set(1.95*pr,0,.25*pr);o.updateMatrix();
    grab(m,'R',G.x,G.y-.03,G.z,V(0,1,0).applyQuaternion(o.quaternion));hand(m,'L',V(.24,-.08,.2));
    if(b&&pr>.3){b.wby=n;b.wm=Math.max(b.mv,lerp(b.m,1,u))}
    if(pr>.6){m.up.updateWorldMatrix(true,false);const q=m.up.localToWorld(V(0,.2,0).applyQuaternion(o.quaternion).add(o.position));wStream('w'+Math.round(Q.x*9)+Math.round(Q.z*9),q.x,q.y,q.z,gy+.02,.011*pr,null);if(Math.hypot(Q.x-cam.position.x,Q.z-cam.position.z)<30)for(let i=0;i<2;i++)bit(q.x+rand(-.04,.04),gy+.03,q.z+rand(-.04,.04),rand(-.5,.5),rand(.2,.8),rand(-.5,.5),rand(.007,.015),.25,cWater)}
    for(let q=.65;q<D-1;q+=.9)at(q,()=>sfx('pour',W[0],gy,W[1],{v:.7}));return}
  // sowing and pulling up: on one knee, from plant to plant
  const old=!b,S=(D-.9)/6,s=clamp((T-.45)/S,0,5.999),i=Math.floor(s),f=s-i,h0=hole(i),h1=hole(Math.min(5,i+1)),mv=ease(.82,1,f),c=sow?+k[3]:b?b.pc??b.c:0,C=CROPS[c]||CROPS[0];
  onKnee(m,on*st,.98);if(st){m.LL.rotation.set(lerp(m.LL.rotation.x,.02,on),0,lerp(m.LL.rotation.z,.06,on));m.LLk.rotation.x=m.LRk.rotation.x}if(!st)m.up.rotation.x+=.4*on;
  const X=h0.map((q,j)=>lerp(q,h1[j],mv));{const q=handSees(m,...X);m.up.rotation.y+=clamp(q.x*.9,-.4,.4)*on;m.head.rotation.y=clamp(q.x*.6,-.35,.35)*on}m.head.rotation.x=.15*on;
  if(sow){const dn=pulse(.28,.42,.56,.74,f),pat=pulse(.5,.56,.6,.68,f)+pulse(.66,.7,.72,.8,f),R0=handSees(m,X[0],X[1]+.17-.15*dn-.02*pat,X[2]),pk=V(.15,.05,.33),R=pk.clone().add(V(-.06,.07,.02)).lerp(R0,ease(.14,.38,f)*(1-ease(.84,.98,f)));
    hand(m,'R',V(-.22,-.05,.15).lerp(R,on));const o=prop(m,'pack9',C.seed,C.k==='potato'?.75:.8);o.position.copy(V(.2,-.05,.2).lerp(pk,on));o.rotation.set(-.5,.2,.35);hand(m,'L',o.position.clone().add(V(.01,-.05,-.02)));
    if(f>.16&&f<.52){m.up.updateMatrixWorld(true);const q=prop(m,'seed8',C.k==='potato'?'potato':'seedg',C.k==='potato'?.45:1);q.position.copy(m.up.worldToLocal(m.Rh.localToWorld(V(0,-.085,.03))))}
    if(b){b.sby=n;b.sc=c;b.sn9=sd*Math.min(6,i+(f>.5?1:0));b.g=0}
    for(let j=0;j<6;j++){at(.45+(j+.42)*S,()=>sfx('soil',X[0],X[1],X[2],{v:.5}));at(.45+(j+.58)*S,()=>{dirtFly(X[0],X[1],X[2],3,.25);if(c===2)sfx('tink',X[0],X[1],X[2],{v:.25})})}return}
  const dn=ease(.05,.3,f)*(1-ease(.36,.62,f)),got=f>.42,tug=pulse(.3,.36,.38,.44,f)*.02*Math.sin(t*40),q=handSees(m,X[0],X[1]+.06+.14*(1-dn)+tug,X[2]),S1=q.x<0?'R':'L',S2=S1==='R'?'L':'R',bag=V(S1==='R'?.1:-.1,-.02,.3),R=q.clone().lerp(bag,ease(.5,.74,f)*(1-ease(.86,1,f)));
  hand(m,S1,V(S1==='R'?-.22:.22,-.05,.15).lerp(R,on));hand(m,S2,V(S2==='R'?-.22:.22,-.05,.15).lerp(V(S2==='R'?-.12:.12,-.1,.32),on));
  if(got&&f<.84&&(!old||i%2===0)){m.up.updateMatrixWorld(true);const o=prop(m,'veg9',old?'carrot':C.k,C.k==='cabbage'?.9:1);o.position.copy(m.up.worldToLocal(m[S1+'h'].localToWorld(V(0,C.k==='carrot'||old?-.13:-.11,.03))));o.rotation.set(C.k==='carrot'||old?-.3:0,i,0)}
  if(b&&b.c>=0){b.hby=n;b.hn=sd*(i+(got?1:0))}
  for(let j=0;j<6;j++){at(.45+(j+.18)*S,()=>sfx('pluck',X[0],X[1],X[2],{v:.5}));at(.45+(j+.42)*S,()=>{sfx('pull',X[0],X[1],X[2]);dirtFly(X[0],X[1]+.05,X[2],10,.5)})}}}
MORE_MODELS.seedg=b=>{for(let i=0;i<4;i++)b.ball((i%2)*.014-.007,0,(i>>1)*.014-.007,.007,'#c9b27a');return b};
function gardenActs(A,k){if(k==='spade')A.append(btn('Dig a garden bed in front of you',()=>{closeBag();startDig()}))}
