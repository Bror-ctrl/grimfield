// Everything that can lie in a backpack. max: how many share one space. food/water: what it gives. cook: what it becomes over a fire.
const ITEMS={
  am9:{n:'9 mm round',am:1,max:40,t:'Ammo for the pistol and the submachine gun.'},shell:{n:'shotgun shell',am:2,max:16},am5:{n:'5.56 mm round',am:3,max:60},
  am7:{n:'7.62 mm round',am:8,max:20},arrow:{n:'arrow',am:6,max:12,t:'Ammo for the bow. Many can be picked up again.'},
  band:{n:'bandage',max:4,t:'Press H to use one. Heals 50 health.'},
  beans:{n:'canned beans',p:'canned beans',max:3,food:25,cook:'beansh',t:'Twice as filling when heated over a campfire.'},
  beansh:{n:'hot beans',p:'hot beans',max:3,food:50,water:5},
  soup:{n:'canned soup',max:3,food:18,water:10,cook:'souph',t:'Better when heated over a campfire.'},
  souph:{n:'hot soup',max:3,food:38,water:22},
  peach:{n:'canned peaches',p:'canned peaches',max:3,food:20,water:15},
  crack:{n:'crackers',p:'packs of crackers',max:3,food:18,water:-5},
  bar:{n:'chocolate bar',max:4,food:14},
  soda:{n:'can of soda',p:'cans of soda',max:3,food:5,water:28},
  water:{n:'bottle of water',p:'bottles of water',max:2,water:45,left:'empty'},
  dirty:{n:'bottle of dirty water',p:'bottles of dirty water',max:2,water:35,ill:12,left:'empty',cook:'water',t:'Costs you health if you drink it. Boil it over a campfire first.'},
  empty:{n:'empty bottle',max:4,t:'Fill it at a water pump.'},
  wood:{n:'piece of wood',p:'pieces of wood',max:6,t:'For campfires, boards and the workbench. Chop trees with an axe for more.'},
  scrap:{n:'piece of scrap metal',p:'pieces of scrap metal',max:10,t:'Used at the workbench in your home.'},
  cloth:{n:'piece of cloth',p:'pieces of cloth',max:10,t:'Used at the workbench in your home.'},
  spikes:{n:'spike barrier',max:2,t:'Zombies that walk into it are slowed and hurt. It wears out.'},
  pistol:{n:'pistol',w:1},shotgun:{n:'shotgun',w:2},rifle:{n:'rifle',w:3},
  knife:{n:'knife',w:4,t:'From behind, it kills without a sound.'},bat:{n:'baseball bat',w:5},bow:{n:'bow',w:6},smg:{n:'submachine gun',w:7},hunt:{n:'hunting rifle',w:8},
  silencer:{n:'silencer',mod:1,t:'Shots from a gun with a silencer are only heard nearby.'},scope:{n:'scope',mod:2,t:'Click the right mouse button to look through it.'},light:{n:'gun light',mod:4,t:'A stronger flashlight while you hold the gun.'},
  machete:{n:'machete',w:10,val:35,t:'Quick, wide cuts. Easy on the breath.'},sledge:{n:'sledgehammer',w:11,val:50,t:'Slow and heavy. One swing comes down on one zombie, the next sweeps across several.'},
  screwdriver:{n:'screwdriver',w:13,val:8,t:'Picks the locks a crowbar forces, slowly and without a sound, and takes parts out of wrecked cars. A poor weapon.'},
  axe:{n:'axe',w:14,val:25,t:'Hits hard, and chops wood from trees.'},
  spear:{n:'spear',w:12,val:30,t:'Reaches further than anything else you swing. Aim it straight.'},
  case:{n:'marked case',p:'marked cases',t:'Bring it to the radio at home.'}};
const AMK=['','am9','shell','am5','','','arrow','am9','am7','am7','','','','',''],WPK=['','pistol','shotgun','rifle','knife','bat','bow','smg','hunt','lrr','machete','sledge','spear','screwdriver','axe'],BAG0=4,NW=15,AXE=14;
const MODN=['silencer','scope','light','','reddot','grip','laser','comp'],none=()=>Array(NW).fill(0),fits=(w,m)=>!!((WEP[w].fit||0)&m);          // what can be fitted to a gun, as bits. Bit 8 is a bigger magazine
// how many rounds gun w holds with m fitted to it, and the items that m stands for
// A pistol, submachine gun or rifle is found without its magazine, which is a thing to find too. NOMAG is the bit that says so.
// Shotguns, bows and bolt-actions are loaded round by round and need none
const NOMAG=256,MAGW=[1,3,7],EDGE_N=40,BLADES=[4,10,14,12],edgeOf=m=>(m|0)>>9,okMods=(w,m)=>(+m&255)&(WEP[w].fit||0)|(MAGW.includes(w)?+m&NOMAG:0)|(BLADES.includes(w)?Math.max(0,Math.min(EDGE_N,edgeOf(+m)))<<9:0);      // from bit 9 up: how many hits a sharpened blade has left (sharpen.js)
const foundGun=k=>{const w=ITEMS[k].w,o={k,n:1,mag:0};if(MAGW.includes(w))o.m=NOMAG;return o};
// what comes off gun w when it is taken apart: its parts, its magazine with n rounds in it, or the n loose rounds
const strip=(w,m,n)=>{const L=partsOf(w,MAGW.includes(w)?m&~8:m).map(k=>({k,n:1}));if(MAGW.includes(w)){if(!(m&NOMAG))L.push({k:'mag'+w+(m&8?'x':''),n:1,r:n||0})}else if(n&&AMK[w])L.push({k:AMK[w],n});return L};
const capOf=(w,m)=>m&NOMAG?0:(m&8&&ITEMS['mag'+w+'x']?ITEMS['mag'+w+'x'].mcap:WEP[w].mag)||0,partsOf=(w,m)=>MODN.map((k,b)=>m>>b&1?(b===3?'mag'+w+'x':k):null).filter(Boolean);
const itemName=(k,n=1)=>n>1?n+' '+(ITEMS[k].p||ITEMS[k].n+'s'):ITEMS[k].n;
const cap1=s=>s[0].toUpperCase()+s.slice(1);
const own=k=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(ITEMS,k);
// anything from a save file or from another player goes through here
function okItem(i){if(!i||!own(i.k))return null;const d=ITEMS[i.k],n=Math.min(d.max||1,Math.floor(+i.n)||0);if(n<1)return null;const o={k:i.k,n};if(d.w){const m=okMods(d.w,i.m);o.mag=Math.max(0,Math.min(capOf(d.w,m),Math.floor(+i.mag)||0));if(m)o.m=m}if(d.mg)o.r=Math.max(0,Math.min(d.mcap,Math.floor(+i.r)||0));return o}
const okItems=(a,max)=>(Array.isArray(a)?a:[]).slice(0,max).map(okItem).filter(Boolean);
// [item, how many, how likely]
const FIND={
  town:[['am9',18,4],['shell',8,2],['band',1,2.5],['shotgun',1,1.1],['am5',20,.5],['beans',1,1.6],['water',1,1.6],['cereal',1,1],['soda',1,1],['wood',3,.8],['scrap',2,.9],['cloth',2,.9],['knife',1,.5],['bat',1,.5]],
  mil:[['rifle',1,2],['am5',45,4],['shell',10,1.5],['shotgun',1,1],['band',1,1],['bag3',1,.5],['water',1,.6],['smg',1,.9],['silencer',1,.6],['scope',1,.5],['light',1,.5],['am7',8,.7]],
  med:[['band',2,5],['am9',18,1],['water',1,1]],
  fridge:[['water',1,3],['soda',1,2.5],['peach',1,1],['bar',1,1],['soup',1,1],['empty',1,1]],
  cupboard:[['beans',1,3],['soup',1,3],['cereal',1,2.2],['peach',1,1.6],['bar',2,1],['empty',1,1],['band',1,.5],['cloth',1,.6],['scrap',1,.6],['knife',1,.7]],
  wardrobe:[['am9',12,1.6],['band',1,1.2],['bag2',1,1.1],['bar',1,1],['shell',4,.8],['empty',1,.6],['cloth',3,2.4],['bat',1,.5],['bow',1,.35],['am7',5,.4]],
  trunk:[['wood',3,2],['water',1,1.4],['am9',12,1],['shell',6,1],['bag2',1,.7],['beans',1,1],['band',1,1],['empty',2,.7],['scrap',4,2.6],['bat',1,.5],['hunt',1,.25],['am7',6,.6],['arrow',4,.6]],
  shelf:[['beans',2,2],['soup',1,2],['cereal',1,2],['bar',2,2],['soda',2,2],['water',1,2],['peach',1,1.3]],
  medbox:[['band',2,5],['water',1,1.5],['bar',1,.6]],
  locker:[['am9',18,2],['shell',8,1.6],['band',1,1.4],['am5',20,.8],['bag2',1,.6],['bag3',1,.25],['scrap',3,1.2],['smg',1,.4],['hunt',1,.25],['silencer',1,.4],['scope',1,.35],['light',1,.5]],
  crate:[['am5',30,3],['shell',8,1.4],['band',2,1.2],['beans',2,1.5],['water',1,1.4],['bag3',1,.6],['scrap',4,1.2],['am7',10,1],['light',1,.3]],
  supply:[['am5',45,2],['am7',15,2],['shell',12,1.5],['band',3,2],['smg',1,1.2],['hunt',1,1.2],['silencer',1,1.2],['scope',1,1.2],['light',1,.8],['bag3',1,1],['beansh',2,1],['water',2,1.2]]};
// made at the workbench. need: what it costs, n: how many you get
const RECIPES=[{k:'spikes',n:1,need:{wood:3,scrap:1}},{k:'band',n:1,need:{cloth:2}},{k:'am9',n:12,need:{scrap:2}},{k:'shell',n:4,need:{scrap:2}},{k:'am5',n:12,need:{scrap:3}},{k:'am7',n:6,need:{scrap:3}},{k:'arrow',n:4,need:{wood:1,scrap:1}},{k:'screwdriver',n:1,need:{scrap:2,wood:1}},{k:'bow',n:1,need:{wood:4,cloth:2}},{k:'bagw',n:1,need:{cloth:5,wood:2}},{k:'spear',n:1,need:{wood:3,scrap:1}},{k:'machete',n:1,need:{scrap:4,wood:1}},{big:1,t:'Bigger storage, 48 spaces',need:{wood:6,scrap:3}}];
const BOXN={fridge:'fridge',cupboard:'kitchen cupboard',wardrobe:'cabinet',trunk:'car trunk',shelf:'shop shelf',medbox:'medicine cabinet',locker:'locker',crate:'supply crate',supply:'supply drop',storage:'storage'};
// cars have trunks. The same kind of things in a building lie on a shelf or in a cabinet
Object.assign(FIND,{undersink:[['cloth',1,2],['empty',1,2],['scrap',1,1.5],['dirty',1,.8],['knife',1,.15]],oven:[['soup',1,1],['beans',1,1],['meat',1,.5]],
  dumpster:[['empty',1,3],['cloth',1,2.4],['scrap',2,2],['wood',1,1.2],['dirty',1,.6],['bar',1,.3],['bat',1,.1]],cargo:[['wood',3,3],['scrap',3,3],['cloth',2,1.5],['beans',1,1],['water',1,1],['empty',2,1]]});
Object.assign(BOXN,{undersink:'cupboard under the sink',oven:'oven',dumpster:'dumpster',cargo:'shipping container'});
const BARE={undersink:.65,oven:.75,dumpster:.45,shelf:.1};      // how often there is nothing in it
const boxName=b=>b.k==='trunk'&&b.rack?b.fr?'storage cabinet':'storage shelf':BOXN[b.k];
function rollItem(kind,cap=0){const t=FIND[kind].filter(e=>!(ITEMS[e[0]]?.cap<=cap));let q=Math.random()*t.reduce((s,e)=>s+e[2],0),r=t[0];for(const e of t)if((q-=e[2])<0){r=e;break}if(r[0][0]==='@')return{k:wearPick(r[0].slice(1)),n:1};
  if(ITEMS[r[0]].cap){const V=PVAR[r[0]];return{k:V[Math.random()*V.length|0],n:1}}
  const d=ITEMS[r[0]],o={k:r[0],n:Math.min(d.max||1,d.am?Math.max(2,Math.round(r[1]*(.6+Math.random()*.7))):r[1])};if(d.w)Object.assign(o,foundGun(r[0]));if(d.mg)o.r=Math.round(d.mcap*Math.random()*.7);return o}
function rollBox(kind,cap){const rich=kind==='safe'||kind==='strong'||kind==='hidden';if(kind!=='supply'&&!rich&&Math.random()<(BARE[kind]??.18))return[];const n=kind==='supply'?5:rich?3:kind==='shelf'?3+(Math.random()*4|0):kind==='clothes'?2+(Math.random()*4|0):1+(Math.random()*(kind==='crate'?3:2.4)|0),L=[];for(let i=0;i<n;i++){const it=rollItem(kind,cap),s=L.find(o=>o.k===it.k&&(ITEMS[o.k].max||1)>=o.n+it.n);if(s)s.n+=it.n;else if(!(ITEMS[it.k].cap&&L.some(o=>ITEMS[o.k].cap)))L.push(it)}return L}
