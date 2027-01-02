// ---------- food from the wild: fishing in the lake, berries, mushrooms, and what all of it turns into ----------
Object.assign(ITEMS,{
  venison:{n:'raw venison',p:'pieces of raw venison',max:4,food:12,ill:10,raw:'Raw meat',cook:'venisonh',val:6,t:'Cook it over a campfire. Eating it raw makes you ill.'},
  venisonh:{n:'roast venison',p:'pieces of roast venison',max:4,food:45,water:2,hot:25,val:11,t:'A good, heavy meal.'},
  fowl:{n:'raw bird meat',p:'pieces of raw bird meat',max:4,food:8,ill:9,raw:'Raw meat',cook:'fowlh',val:4,t:'Cook it over a campfire. Eating it raw makes you ill.'},
  fowlh:{n:'roast bird',p:'roast birds',max:4,food:28,water:1,hot:18,val:7,t:'Small, but good and hot.'},
  rabbitm:{n:'raw rabbit',p:'raw rabbits',max:3,food:10,ill:8,raw:'Raw meat',cook:'rabbith',val:8,t:'Cook it over a campfire. Eating it raw makes you ill.'},
  rabbith:{n:'roast rabbit',max:3,food:38,water:2,hot:20,val:14},
  perch:{n:'raw perch',p:'raw perch',max:3,food:8,ill:6,raw:'Raw fish',cook:'perchh',val:5,t:'Cook it over a campfire. Eating it raw makes you ill.'},
  perchh:{n:'fried perch',p:'fried perch',max:3,food:28,water:4,hot:15,val:9},
  trout:{n:'raw trout',p:'raw trout',max:3,food:10,ill:6,raw:'Raw fish',cook:'trouth',val:8,t:'Cook it over a campfire. Eating it raw makes you ill.'},
  trouth:{n:'fried trout',p:'fried trout',max:3,food:36,water:5,hot:18,val:11},
  pike:{n:'raw pike',p:'raw pike',max:2,food:14,ill:7,raw:'Raw fish',cook:'pikeh',val:11,t:'A big one. Cook it over a campfire.'},
  pikeh:{n:'roast pike',p:'roast pike',max:2,food:55,water:6,hot:25,val:18},
  berries:{n:'handful of berries',p:'handfuls of berries',max:6,food:11,water:6,val:2},
  mush:{n:'mushroom',max:6,food:7,cook:'mushh',val:2,t:'Better fried over a campfire.'},
  mushh:{n:'fried mushroom',max:6,food:16,water:2,hot:10,val:4},
  rod:{n:'fishing rod',max:1,val:30,t:'Stand by the lake, look out over the water and press F.'}});
for(const[k,p]of[['trunk',.5],['crate',.5],['woodbox',.35],['wardrobe',.3],['shelf',.25],['footlocker',.2]])FIND[k]?.push(['rod',1,p]);
RECIPES.splice(RECIPES.findIndex(r=>r.big),0,{k:'rod',n:1,need:{wood:3,cloth:1,scrap:1}});
Object.assign(MORE_MODELS,(()=>{
  const steak=(c,f,mark)=>b=>{b.bev(0,0,0,.24,.07,.17,c);b.bev(.02,.012,.02,.18,.062,.11,f);b.cyl(-.13,.0,-.02,.02,.02,.1,'#e4dcc4',8,1,0,Math.PI/2);b.ball(-.185,0,-.02,.028,'#e4dcc4');if(mark)for(let i=-1;i<2;i++)b.box(i*.06,.046,0,.016,.004,.14,'#3a2016',.5);return b};
  const leg=(c,f)=>b=>{b.bev(-.01,0,0,.17,.1,.12,c);b.bev(.08,0,.01,.1,.075,.085,f);b.cyl(.15,0,.01,.016,.016,.11,'#e4dcc4',8,1,0,Math.PI/2);b.ball(.2,0,.01,.025,'#e4dcc4');return b};
  const fish=(c,belly,len,stripe,fried)=>b=>{const L=len;b.bev(0,0,0,L*.55,.085*(L/.3),.045,c);b.bev(L*.33,0,0,L*.2,.065*(L/.3),.04,c);b.bev(-L*.34,0,0,L*.22,.05*(L/.3),.03,c);b.bev(0,-.024*(L/.3),0,L*.56,.04*(L/.3),.047,belly);
    for(const s of[-1,1])b.box(-L*.5,s*.026*(L/.3),0,L*.14,.02,.012,c,0,0,s*.7);b.box(0,.052*(L/.3),0,L*.2,.03,.008,stripe,0,0,.2);
    for(let i=-1;i<3;i++)for(const s of[-1,1])b.box(i*L*.1,.008,s*.0235,.012,.055*(L/.3),.002,stripe,0,0,fried?.6:0);if(!fried)for(const s of[-1,1])b.box(L*.34,.012,s*.022,.018,.018,.006,'#12100c');return b};
  const berry=(x,y,z,r)=>b=>b.ball(x,y,z,r,'#8e1f34');
  const cap=(b,x,z,h,r,c)=>{b.cyl(x,-.07+h/2,z,r*.35,r*.45,h,'#ddd3bc',8);b.loft([[-.07+h-.01,r,r,0],[-.07+h+r*.45,r*.7,r*.7,0],[-.07+h+r*.75,r*.15,r*.15,0]],c,9,mat4(x,0,z),1)};
  return{
    venison:steak('#8c2f28','#a8463a'),venisonh:steak('#6b3a22','#84492a',1),rabbitm:leg('#b0655a','#c07a6c'),fowl:leg('#c98a80','#d9a49a'),fowlh:leg('#a8662a','#c07f34'),rabbith:leg('#8a5026','#a4662e'),
    perch:fish('#6f7a3a','#d8d2b0',.28,'#39401f'),perchh:fish('#a8742e','#d6a552',.28,'#6a4018',1),trout:fish('#5f6f72','#c9c4b4',.34,'#a8564c'),trouth:fish('#b07c34','#dcaa58',.34,'#70461c',1),
    pike:fish('#4d6038','#c4c096',.52,'#9fa858'),pikeh:fish('#956a2a','#cb9a48',.52,'#5e3a16',1),
    berries:b=>{for(let i=0;i<16;i++){const a=i*2.4,r=.018+(i%5)*.012;berry(Math.cos(a)*r,-.04+(i<6?.04:i<12?.015:0),Math.sin(a)*r,.027)(b)}b.box(.03,.04,0,.07,.006,.04,'#4e7a34',.6,0,.3);return b},
    mush:b=>{cap(b,0,0,.1,.07,'#8a5a34');cap(b,.085,.03,.065,.048,'#99683c');return b},
    mushh:b=>{for(let i=0;i<5;i++){const a=i*1.25;b.bev(Math.cos(a)*.06*(i?1:0),-.05+i*.008,Math.sin(a)*.06*(i?1:0),.085,.035,.065,i%2?'#7a4a22':'#a06a30',a)}return b},
    rod:b=>{b.M=mat4(0,-.1,0,1,1,1,0,0,-.85);b.cyl(0,-.18,0,.02,.022,.3,'#6a4a2c',8).cyl(0,.285,0,.006,.014,.63,'#2f3a33',6);b.cyl(-.05,-.06,.0,.035,.035,.03,'#8d9296',10,1,Math.PI/2).cyl(0,.6,0,.014,.014,.006,'#c3c7c4',8,1,0,Math.PI/2);b.M=null;return b}}})());
SFX.splash=[{ref:3,max:40,len:.7},(q,t)=>{nz(q,t,.34,.35,1400,{to:400,q:.7});for(let i=0;i<5;i++)os(q,t+.05+i*.05,.09,.05,rand(300,700),{to:rand(700,1200)})}];
SFX.cast=[{ref:2,max:25,len:.6},(q,t)=>{nz(q,t+.05,.16,.28,900,{to:3600,q:2,a:.1});for(let i=0;i<9;i++)nz(q,t+.22+i*.03,.07,.015,4200,{q:6})}];
SFX.reel=[{ref:2,max:18,len:1.8},(q,t)=>{for(let i=0;i<26;i++){nz(q,t+i*.065,.1,.018,3000+(i%2)*800,{q:5})}}];
SFX.bite=[{ref:2,max:25,len:.4},(q,t)=>{os(q,t,.3,.16,520,{to:180});nz(q,t+.02,.18,.18,900,{q:1})}];
SFX.pluck=[{ref:1.5,max:14,len:.5},(q,t)=>{for(let i=0;i<4;i++)nz(q,t+i*.11,.12,.06,rand(1800,3400),{q:2})}];
SFX.skin=[{ref:1.5,max:14,len:1.6},(q,t)=>{for(let i=0;i<5;i++)nz(q,t+i*.3,.14,.18,rand(700,1500),{q:1.5,to:400})}];

// ---------- things to pick: where they grow is the same on every PC, what has been picked is gone for everyone until it grows back ----------
const PICK_R=1.35,plantsWild=[],picked=new Map();   // plantsWild: {t:'berry'|'mush',x,z,y,r}
{const R=rng(6161),free=(x,z,r)=>{const e=Math.max(Math.abs(x),Math.abs(z));if(e>HALF-18||e>MID-18&&e<MID||!inFree(x,z)||lakeD(x,z)<2||padD(x,z)<6||dirtAt(x,z)>.3)return false;const q=roadAt(x,z);if(q&&q.d<q.hw+3)return false;
    if(dwellings.some(h=>Math.abs(x-h.x)<h.w/2+5&&Math.abs(z-h.z)<h.d/2+5)||inPost(x,z,6)||DECKS.some(d=>x>d.x0-3&&x<d.x1+3&&z>d.z0-3&&z<d.z1+3))return false;const p={x,z};push(p,r,height(x,z));return Math.hypot(p.x-x,p.z-z)<.01};
  for(const[E,most]of[[MID,190],[HALF,270]])for(let i=0,bushes=0;i<(E===MID?9000:20000)&&bushes<most;i++){const x=(R()-.5)*(E*2),z=(R()-.5)*(E*2),w=woodAt(x,z),r=R(),keep=R();if(E===HALF&&Math.max(Math.abs(x),Math.abs(z))<MID)continue;if((w<.08||w>.75)&&keep>.15)continue;if(!free(x,z,.8)||plantsWild.some(p=>Math.hypot(p.x-x,p.z-z)<11))continue;plantsWild.push({t:'berry',x,z,y:height(x,z),r:r*6.28});bushes++}
  for(const[x,z]of around.shrooms)if(free(x,z,.4))plantsWild.push({t:'mush',x,z,y:height(x,z),r:hash(x,z)*6.28})}
const pickedNow=i=>picked.has(i)&&Date.now()-picked.get(i)<REFILL;
const wildMat=grainy();
const bushG=(()=>{const b=new Build();for(const[x,y,z,s,c]of[[0,.36,0,.36,'#3f5c2a'],[.27,.28,.1,.26,'#4c6b30'],[-.25,.3,.12,.27,'#48642c'],[.04,.27,-.28,.25,'#52702f'],[0,.62,.02,.23,'#557634'],[-.08,.22,.3,.2,'#3f5c2a']])b.ball(x,y,z,s,c,.85,1,0,x*9+z);for(let i=0;i<5;i++){const a=i*1.26;b.cyl(Math.cos(a)*.12,.14,Math.sin(a)*.12,.018,.028,.34,'#4d3a2b',5,1,Math.sin(a)*.4,0,-Math.cos(a)*.4)}return b.geo()})();
const berryG=(()=>{const b=new Build();for(let i=0;i<26;i++){const a=i*2.4,h=.18+((i*7)%13)/13*.62,R=h>.55?.22:.43-Math.abs(h-.33)*.2;b.ball(Math.cos(a)*R,h,Math.sin(a)*R,.034,i%4?'#a31f36':'#c23a3a')}return b.geo()})();
const shroomG=[['#8a5a34','#99683c'],['#d99a2b','#e3ac40']].map(([c,d])=>{const b=new Build();for(const[x,z,h,r,k]of[[0,0,.13,.1,c],[.17,.08,.09,.07,d],[-.1,.15,.07,.055,c],[.06,-.15,.06,.05,d]]){b.cyl(x,h/2,z,r*.3,r*.4,h,'#ddd3bc',7);b.loft([[h-.012,r,r,0],[h+r*.4,r*.72,r*.72,0],[h+r*.68,r*.15,r*.15,0]],k,9,mat4(x,0,z),1)}return b.geo()});
const wildInst=(geo,n,sh)=>{const m=new THREE.InstancedMesh(geo,wildMat,n);m.frustumCulled=false;m.count=0;m.castShadow=sh;m.receiveShadow=true;scene.add(m);return m};
const bushI=wildInst(bushG,110,true),berryI=wildInst(berryG,110,false),shroomI=shroomG.map(g=>wildInst(g,90,false));let plantT=0;
const _po=new THREE.Object3D();
// only what is near gets drawn
function drawPlants(){
  const R=low?48:85,at=mode==='menu'?cam.position:me;let nb=0,nr=0;const ns=[0,0];
  for(let i=0;i<plantsWild.length;i++){const p=plantsWild[i];if(Math.abs(p.x-at.x)>R||Math.abs(p.z-at.z)>R)continue;const got=pickedNow(i);
    _po.position.set(p.x,p.y-.03,p.z);_po.rotation.set(0,p.r,0);_po.scale.setScalar(p.t==='berry'?1.25:1.4);_po.updateMatrix();
    if(p.t==='berry'){if(nb<110){bushI.setMatrixAt(nb++,_po.matrix);if(!got)berryI.setMatrixAt(nr++,_po.matrix)}}else{const k=hash(p.z,p.x)<.35?1:0;if(!got&&ns[k]<90)shroomI[k].setMatrixAt(ns[k]++,_po.matrix)}}
  bushI.count=nb;berryI.count=nr;shroomI.forEach((m,k)=>m.count=ns[k]);for(const m of[bushI,berryI,...shroomI])m.instanceMatrix.needsUpdate=true}

// ---------- fishing ----------
// me.fi: {ph,t,x,z}. ph: 1 casting, 2 waiting, 3 something bites, 4 reeling in. x,z: where the float is
const FISH=[['perch',.54],['trout',.34],['pike',.12]];
// where a cast from here would land, or null
function castSpot(){const s=Math.sin(me.yaw),c=Math.cos(me.yaw);if(lakeD(me.x,me.z)>5&&!deckAt(me.x,me.z))return null;
  for(const d of[8,6.5,5,3.8]){const x=me.x+s*d,z=me.z+c*d;if(lakeD(x,z)<-.6&&!deckAt(x,z)&&ray(me.x,me.y+1.5,me.z,s,0,c,d,false)>=d-.1)return{x,z}}return null}
function startFishing(q){if(!q)return;me.fi={ph:1,t:0,x:q.x,z:q.z,w:me.w};me.cr=0;me.re=0;me.heal=0;me.face=Math.atan2(q.x-me.x,q.z-me.z);sfx('cast')}
const stopFishing=msg=>{me.fi=null;if(msg)log(msg)};
const biteWait=()=>rand(5,16)*(nightK>.15&&nightK<.85?.6:1)*(1-.04*level(SKI.wild));          // they bite best at dawn and dusk
// F or the mouse while the line is out
function strike(){const f=me.fi;if(!f)return;
  if(f.ph===3){f.ph=4;f.t=0;sfx('reel');sfx('splash',f.x,LAKE.y,f.z);let q=Math.random();f.k=(FISH.find(([,p])=>(q-=p)<0)||FISH[0])[0]}
  else if(f.ph===2){stopFishing('You pulled the line in')}}
function fishing(dt,on){const f=me.fi;if(!f)return;
  if(me.st||ui||me.w!==f.w||me.car>=0||me.hurt>.8||!count('rod')||['KeyW','KeyA','KeyS','KeyD','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].some(on))return stopFishing();
  me.face=Math.atan2(f.x-me.x,f.z-me.z);f.t+=dt;
  if(f.ph===1&&f.t>1.1){f.ph=2;f.t=0;f.wait=biteWait();sfx('splash',f.x,LAKE.y,f.z,{v:.15})}
  else if(f.ph===2&&f.t>f.wait){f.ph=3;f.t=0;sfx('bite',f.x,LAKE.y,f.z)}
  else if(f.ph===3&&f.t>1.7){f.ph=2;f.t=0;f.wait=biteWait();log('It got away')}
  else if(f.ph===4&&f.t>1.9){me.fi=null;for(let n=extra1()?2:1;n--;){const left=receive({k:f.k,n:1});if(left)putDown({k:f.k,n:1},true)}log('You caught a '+ITEMS[f.k].n.replace('raw ',''));learn(SKI.wild,12)}}

// ---------- what is within reach ----------
let skinT=0,skinning=null;
function wildNear(dt,on){
  fishing(dt,on);near.wild=null;me.skin=false;
  const free=!me.fi&&!near.mate&&!near.pat&&!near.item&&!near.body&&!near.box&&!near.use&&!near.car&&!near.wheel&&!near.trader&&!near.op;
  if(!me.fi){let bd=1.6;for(const a of animals.values())if(a.st===4&&!a.done){const d=carcassDist(a);if(d<1.6)act1('wild','a'+a.id,d,{wild:{t:'carcass',a}},a.x,a.y+.6,a.z);if(d<bd){bd=d;near.wild={t:'carcass',a}}}
    {const was=near.wild;bd=PICK_R;for(let i=0;i<plantsWild.length;i++){const p=plantsWild[i];if(Math.abs(p.x-me.x)>2||Math.abs(p.z-me.z)>2||pickedNow(i))continue;const d=Math.hypot(p.x-me.x,p.z-me.z);if(d<PICK_R)act1('wild',p.t,d,{wild:{t:p.t,i}},p.x,p.y+.5,p.z);if(d<bd){bd=d;near.wild=was||{t:p.t,i}}}}
    if(count('rod')){const q=castSpot();if(q){const w={t:'fish',q};act1('wild','fish',1.45,{wild:w},me.x+Math.sin(me.yaw)*1.5,me.y+.8,me.z+Math.cos(me.yaw)*1.5);if(!near.wild&&!count('empty'))near.wild=w}}if(!free)near.wild=null}
  if(near.wild)near.pump=near.fire=null}
function wildHold(dt,on){const a=near.wild?.t==='carcass'?near.wild.a:null;
  if(a&&on('KeyF')&&!ui){const T=a.k>=2?1:1.7;if(skinning!==a){skinning=a;skinT=0;lootReady('a'+a.id);me.face=Math.atan2(a.x-me.x,a.z-me.z);gesture('skin');sfx('skin')}me.skin=true;me.face=Math.atan2(a.x-me.x,a.z-me.z);
    if((skinT+=dt)>T&&lootReady('a'+a.id)){keys.delete('KeyF');skinning=null;me.skin=false;const id='a'+a.id,L=lootList(id)||[];if(!a.cut){a.cut=1;learn(SKI.wild,a.k<2?16:7)}if(!L.length){a.done=true;log('Nothing left on it')}else openBag({n:['Deer','Stag','Rabbit','Crow','Pigeon','Goose','Hawk'][a.k],id,get items(){return lootList(id)||[]}})}}
  else{if(skinning&&me.gk==='skin')gesture('');skinning=null}}
// E pressed. Returns true if it was for something here
function wildKey(){
  if(me.fi){strike();return true}const w=near.wild;if(!w)return false;
  if(w.t==='fish'){startFishing(w.q);return true}
  if(w.t==='berry'||w.t==='mush'){if(pickedNow(w.i))return true;const k=w.t==='berry'?'berries':'mush',fits=me.items.length<room()||me.items.some(q=>q.k===k&&q.n<ITEMS[k].max);if(!fits){noRoom();return true}
    if(net.host)hostPick(w.i,net.id);else{picked.set(w.i,Date.now());plantT=0;net.event({k:'lp',i:w.i})}const p=plantsWild[w.i];me.face=Math.atan2(p.x-me.x,p.z-me.z);learn(SKI.wild,3);if(extra1())receive({k,n:1},true);gesture(w.t==='berry'?'berry':'pick');sfx('pluck');near.wild=null;return true}
  return w.t==='carcass'}          // held, not pressed
function wildTip(){const f=me.fi;if(f)return f.ph===1?'Casting…':f.ph===2?'Waiting for a bite. F: pull the line in':f.ph===3?'A bite! Press F now':'Reeling it in…';
  if(skinning)return'Skinning '+Math.min(100,Math.round(skinT/(skinning.k>=2?1:1.7)*100))+'%';const w=near.wild;if(!w)return'';
  return w.t==='carcass'?'Hold F to '+(w.a.k>2?'pluck the ':'skin the ')+['deer','stag','rabbit','crow','pigeon','goose','hawk'][w.a.k]:w.t==='berry'?'F: pick berries':w.t==='mush'?'F: pick mushrooms':'F: cast your line'}

// ---------- posing: the rod, picking and skinning ----------
GEST.berry=1.2;GEST.skin=1.8;
const ROD=1.9;
function rodMesh(){const b=new Build();b.cyl(0,-.02,0,.019,.022,.34,'#6a4a2c',8).cyl(0,(ROD-.15)/2+.15,0,.005,.015,ROD-.3,'#2f3a33',6).cyl(0,.06,.04,.036,.036,.028,'#8d9296',10,1,0,Math.PI/2).box(.04,.06,.04,.045,.01,.01,'#26282a');for(let i=1;i<5;i++)b.box(0,.15+i*.4,.016,.012,.008,.02,'#c3c7c4');const m=new THREE.Mesh(b.geo(),MAT);m.castShadow=true;return m}
const _rd=new THREE.Vector3();
// returns the name of the pose if this is one of mine
function wildPose(m,s,t,a){
  if(m.rod)m.rod.visible=false;
  const fi=s.st?null:s===me?me.fi:s.fi;
  if(fi){const ph=s===me?fi.ph:fi[0];if(a.fph!==ph){a.fph=ph;a.ft=0;a.fl=t}a.ft=t-a.fl;hideArms(m);
    if(!m.rod){m.rod=rodMesh();m.up.add(m.rod)}m.rod.visible=true;
    let hx=-.09,hy=.22,hz=.3,dy=.55,dz=.83,reel=0;
    if(ph===1){const back=ease(0,.45,a.ft)*(1-ease(.5,.75,a.ft)),fw=ease(.5,.75,a.ft)*(1-ease(.85,1.1,a.ft));hy+=back*.28;hz-=back*.18;hz+=fw*.14;dy=lerp(lerp(.55,.75,back),.22,fw);dz=lerp(lerp(.83,-.65,back),.97,fw);m.up.rotation.x+=-.18*back+.2*fw;m.up.rotation.y+=-.3*back+.15*fw}
    else if(ph===3){const j=Math.sin(t*28)*.03;hy+=j;dy=.4+j*2;m.head.rotation.x=.12}
    else if(ph===4){const k=ease(0,.25,a.ft);dy=lerp(.55,.9,k);dz=lerp(.83,.45,k);m.up.rotation.x-=.16*k;reel=1}
    else m.head.rotation.x=.06+Math.sin(t*.7)*.03;
    _rd.set(.04,dy,dz).normalize();const G=V(hx,hy,hz);m.rod.position.copy(G);m.rod.quaternion.setFromUnitVectors(UP,_rd);
    gripHand(m,'R',G,_rd,[-1,-.5,-.1]);
    if(reel){const w=t*14;reach(m,'L',V(.02+Math.cos(w)*.035,hy+.06+Math.sin(w)*.05,hz+.06),...PL);m.Lh.rotation.set(-.4,-1.2,0)}else gripHand(m,'L',V(hx+.02-_rd.x*.13,hy-_rd.y*.13,hz-_rd.z*.13),_rd,[1,-.5,-.1]);
    return'fish'}
  a.fph=0;
  if(a.g==='berry'){hideArms(m);const k=pulse(0,.15,.85,1,a.gt/GEST.berry),r=Math.sin(a.gt*9);m.hips.position.y-=.17*k;m.LR.rotation.x-=.5*k;m.LRk.rotation.x+=.75*k;m.LL.rotation.x-=.25*k;m.LLk.rotation.x+=.6*k;m.up.rotation.x+=.42*k;m.head.rotation.x+=.15*k;
    hand(m,'R',V(lerp(-.23,-.1,k),lerp(-.06,.2,k)+Math.max(0,r)*.07,lerp(.05,.42,k)+Math.max(0,r)*.1));hand(m,'L',V(lerp(.23,.1,k),lerp(-.06,.17,k)+Math.max(0,-r)*.07,lerp(.05,.42,k)+Math.max(0,-r)*.1));return'berry'+a.gn}
  if(a.g==='skin'){kneel(m,{},t);m.head.rotation.set(.3,0,0);const q=Math.sin(a.gt*10);hand(m,'R',V(-.06+q*.08,.02+Math.abs(q)*.015,.45+q*.06));hand(m,'L',V(.14,.03,.43));holdProp(m,'knife',1);return'skin'}
  return''}

// ---------- the line and the float, for everyone who is fishing ----------
const lineMat=new THREE.LineBasicMaterial({color:'#dfe4e4',transparent:true,opacity:.75}),floats=new Map(),_tip=new THREE.Vector3();
function floatModel(){const b=new Build();b.ball(0,0,0,.06,'#b8352a').cyl(0,.07,0,.008,.008,.09,'#eceae0',6).ball(0,-.015,0,.058,'#eceae0',.6);return new THREE.Mesh(b.geo(),MAT)}
function dropFloat(id){const o=floats.get(id);if(o){scene.remove(o.f,o.l);o.l.geometry.dispose();floats.delete(id)}}
function drawLines(now){
  const T=now/1000,who=new Map();if(me.fi&&mine.m)who.set('me',{m:mine.m,ph:me.fi.ph,x:me.fi.x,z:me.fi.z});for(const q of mates.values())if(q.fi&&q.m&&!q.st)who.set(q.id,{m:q.m,ph:q.fi[0],x:q.fi[1],z:q.fi[2]});
  for(const id of[...floats.keys()])if(!who.has(id))dropFloat(id);
  for(const[id,w]of who){if(!w.m.rod?.visible)continue;let o=floats.get(id);
    if(!o){const l=new THREE.Line(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(39),3)),lineMat);l.frustumCulled=false;o={f:floatModel(),l,ph:0,t:T};floats.set(id,o);scene.add(o.f,o.l)}
    if(o.ph!==w.ph){o.ph=w.ph;o.t=T}const u=T-o.t;w.m.g.updateMatrixWorld(true);_tip.set(0,ROD-.15,0);w.m.rod.localToWorld(_tip);
    let x=w.x,y=LAKE.y+.02,z=w.z,sag=.5;
    if(w.ph===1){const k=clamp((u-.6)/.5,0,1);x=lerp(_tip.x,w.x,k);z=lerp(_tip.z,w.z,k);y=lerp(_tip.y,y,k)+Math.sin(k*Math.PI)*1.2;sag=0}
    else if(w.ph===2)y+=Math.sin(T*2.2)*.012;
    else if(w.ph===3){y-=.06+Math.abs(Math.sin(u*9))*.07;sag=.15;if(Math.random()<.2)puff(x+rand(-.15,.15),LAKE.y,z+rand(-.15,.15),1)}
    else if(w.ph===4){const k=ease(0,1.8,u);x=lerp(w.x,_tip.x,k*.85);z=lerp(w.z,_tip.z,k*.85);y=LAKE.y+ease(1.4,1.9,u)*(_tip.y-LAKE.y-.5);sag=0;if(u<1.4&&Math.random()<.35)puff(x,LAKE.y,z,2)}
    o.f.position.set(x,y,z);o.f.rotation.z=w.ph===3?Math.sin(u*14)*.4:Math.sin(T*1.7)*.08;
    const p=o.l.geometry.attributes.position;for(let i=0;i<13;i++){const k=i/12;p.setXYZ(i,lerp(_tip.x,x,k),Math.max(LAKE.y+.01,lerp(_tip.y,y+.05,k)-Math.sin(k*Math.PI)*sag),lerp(_tip.z,z,k))}p.needsUpdate=true}}
function wildView(dt,now){if((plantT-=dt)<0){plantT=.5;drawPlants()}animalView(dt);drawLines(now)}
function wildReset(){clearAnimals();picked.clear();plantT=0;skinning=null;me.fi=null;me.skin=false;for(const id of[...floats.keys()])dropFloat(id)}
