// Everything that can lie in a backpack. max: how many share one space. food/water: what it gives. cook: what it becomes over a fire.
const ITEMS={
  am9:{n:'9 mm round',am:1,max:40},shell:{n:'shotgun shell',am:2,max:16},am5:{n:'5.56 mm round',am:3,max:60},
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
  wood:{n:'piece of wood',p:'pieces of wood',max:6,t:'For campfires, boards and the workbench. Chop trees with the axe for more.'},
  scrap:{n:'piece of scrap metal',p:'pieces of scrap metal',max:10,t:'Used at the workbench in your home.'},
  cloth:{n:'piece of cloth',p:'pieces of cloth',max:10,t:'Used at the workbench in your home.'},
  spikes:{n:'spike barrier',max:2,t:'Zombies that walk into it are slowed and hurt. It wears out.'},
  bag2:{n:'hiking backpack',cap:18},bag3:{n:'army backpack',cap:24},
  pistol:{n:'pistol',w:1},shotgun:{n:'shotgun',w:2},rifle:{n:'rifle',w:3}};
const AMK=['','am9','shell','am5'],WPK=['','pistol','shotgun','rifle'],BAG0=12;
const itemName=(k,n=1)=>n>1?n+' '+(ITEMS[k].p||ITEMS[k].n+'s'):ITEMS[k].n;
const cap1=s=>s[0].toUpperCase()+s.slice(1);
const own=k=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(ITEMS,k);
// anything from a save file or from another player goes through here
function okItem(i){if(!i||!own(i.k))return null;const d=ITEMS[i.k],n=Math.min(d.max||1,Math.floor(+i.n)||0);if(n<1)return null;const o={k:i.k,n};if(d.w)o.mag=Math.max(0,Math.min(WEP[d.w].mag,Math.floor(+i.mag)||0));return o}
const okItems=(a,max)=>(Array.isArray(a)?a:[]).slice(0,max).map(okItem).filter(Boolean);
// [item, how many, how likely]
const FIND={
  town:[['am9',18,4],['shell',8,2],['band',1,2.5],['shotgun',1,1.1],['am5',20,.5],['beans',1,1.6],['water',1,1.6],['crack',1,1],['soda',1,1],['wood',3,.8],['scrap',2,.9],['cloth',2,.9]],
  mil:[['rifle',1,2],['am5',45,4],['shell',10,1.5],['shotgun',1,1],['band',1,1],['bag3',1,.5],['water',1,.6]],
  med:[['band',2,5],['am9',18,1],['water',1,1]],
  fridge:[['water',1,3],['soda',1,2.5],['peach',1,1],['bar',1,1],['soup',1,1],['empty',1,1]],
  cupboard:[['beans',1,3],['soup',1,3],['crack',1,2.2],['peach',1,1.6],['bar',2,1],['empty',1,1],['band',1,.5],['cloth',1,.6],['scrap',1,.6]],
  wardrobe:[['am9',12,1.6],['band',1,1.2],['bag2',1,1.1],['bar',1,1],['shell',4,.8],['empty',1,.6],['cloth',3,2.4]],
  trunk:[['wood',3,2],['water',1,1.4],['am9',12,1],['shell',6,1],['bag2',1,.7],['beans',1,1],['band',1,1],['empty',2,.7],['scrap',4,2.6]],
  shelf:[['beans',2,2],['soup',1,2],['crack',1,2],['bar',2,2],['soda',2,2],['water',1,2],['peach',1,1.3]],
  medbox:[['band',2,5],['water',1,1.5],['bar',1,.6]],
  locker:[['am9',18,2],['shell',8,1.6],['band',1,1.4],['am5',20,.8],['bag2',1,.6],['bag3',1,.25],['scrap',3,1.2]],
  crate:[['am5',30,3],['shell',8,1.4],['band',2,1.2],['beans',2,1.5],['water',1,1.4],['bag3',1,.6],['scrap',4,1.2]]};
// made at the workbench. need: what it costs, n: how many you get
const RECIPES=[{k:'spikes',n:1,need:{wood:3,scrap:1}},{k:'band',n:1,need:{cloth:2}},{k:'am9',n:12,need:{scrap:2}},{k:'shell',n:4,need:{scrap:2}},{k:'am5',n:12,need:{scrap:3}},{k:'bag2',n:1,need:{cloth:5,scrap:1}},{big:1,t:'Bigger storage, 48 spaces',need:{wood:6,scrap:3}}];
const BOXN={fridge:'fridge',cupboard:'kitchen cupboard',wardrobe:'cabinet',trunk:'car trunk',shelf:'shop shelf',medbox:'medicine cabinet',locker:'locker',crate:'supply crate'};
function rollItem(kind,cap=0){const t=FIND[kind].filter(e=>!(ITEMS[e[0]].cap<=cap));let q=Math.random()*t.reduce((s,e)=>s+e[2],0),r=t[0];for(const e of t)if((q-=e[2])<0){r=e;break}
  const d=ITEMS[r[0]],o={k:r[0],n:Math.min(d.max||1,d.am?Math.max(2,Math.round(r[1]*(.6+Math.random()*.7))):r[1])};if(d.w)o.mag=WEP[d.w].mag;return o}
function rollBox(kind,cap){if(Math.random()<.18)return[];const n=1+(Math.random()*(kind==='shelf'||kind==='crate'?3:2.4)|0),L=[];for(let i=0;i<n;i++){const it=rollItem(kind,cap),s=L.find(o=>o.k===it.k&&(ITEMS[o.k].max||1)>=o.n+it.n);if(s)s.n+=it.n;else if(!L.some(o=>o.k===it.k&&ITEMS[o.k].cap))L.push(it)}return L}
