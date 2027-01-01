// Safes and weapon chests are locked. A safe key (used up) or a crowbar gets you in. The crowbar is slow, loud work.
// A lock stays off while the thing stands open, so friends can help themselves, and for me until its loot comes back.
Object.assign(ITEMS,{
  safekey:{n:'safe key',max:5,val:6,t:'Opens one safe without a sound.'},
  crowbar:{n:'crowbar',max:1,val:25,t:'Forces weapon chests, and safes if you are patient. The noise carries.'}});
Object.assign(BOXN,{safe:'safe',strong:'weapon chest'});
RECIPES.splice(-1,0,{k:'crowbar',n:1,need:{scrap:5}});
FIND.safe=[['coin',40,3],['coin',90,1],['am9',24,1],['am5',30,1],['pistol',1,1],['reddot',1,.5],['laser',1,.4],['medkit',1,.8],['grenade',1,.5],['pain',1,.5]];
FIND.strong=[['rifle',1,1],['smg',1,.8],['hunt',1,.5],['lrr',1,.35],['shotgun',1,.6],['am5',60,2],['am7',14,1.2],['am9',36,1],['vest',1,.6],['helmet',1,.6],['grenade',2,1],['mag3x',1,.4],['scope',1,.6],['silencer',1,.5]];
for(const[k,L]of Object.entries({town:[['screwdriver',1,.3]],cupboard:[['screwdriver',1,.25]],trunk:[['screwdriver',1,.6]],woodbox:[['screwdriver',1,.4]],locker:[['screwdriver',1,.25]]}))if(FIND[k])FIND[k].push(...L);
for(const[k,L]of Object.entries({wardrobe:[['safekey',1,.35]],cupboard:[['safekey',1,.2],['crowbar',1,.1]],town:[['safekey',1,.25],['crowbar',1,.25]],med:[['safekey',1,.15]],locker:[['safekey',1,.3],['crowbar',1,.35]],
  trunk:[['safekey',1,.2],['crowbar',1,.6]],woodbox:[['crowbar',1,.4]],mil:[['safekey',1,.2]]}))if(FIND[k])FIND[k].push(...L);
Object.assign(MORE_MODELS,{
  safekey:b=>{b.cyl(0,.09,0,.06,.06,.022,'#c9a23c',10,1,Math.PI/2);b.cyl(0,.09,0,.025,.025,.026,'#5a4a1e',8,1,Math.PI/2);b.box(0,-.04,0,.026,.16,.018,'#c9a23c');for(const y of[-.11,-.075])b.box(.028,y,0,.036,.018,.018,'#c9a23c');return b},
  crowbar:b=>{b.cyl(0,0,0,.018,.018,.52,'#8c2f24',8);b.box(0,.275,.035,.03,.03,.09,'#8c2f24',0,.25);b.box(0,.262,.08,.026,.055,.024,'#b9bec0',0,.2);b.box(0,-.28,.012,.034,.07,.016,'#b9bec0',0,-.25);return b}});
Object.assign(SFX,{pry:[{ref:7,max:70,echo:.3,len:.7},(q,t)=>{os(q,t,.16,.4,rand(150,230),{to:rand(320,460),type:'sawtooth',lp:1800,a:.08});crackle(q,t+.2,.3,6,1600,.3);click(q,t+.5,.3,900)}]});
// what a screwdriver gets out from under the bonnet of a wreck
BOXN.bonnet='engine bay';FIND.bonnet=[['battery',1,.45],['scrap',2,2],['scrap',3,1]];
Object.assign(SFX,{pick:[{ref:1.5,max:9,len:.5},(q,t)=>{for(let i=0;i<3;i++)click(q,t+i*.13+rand(0,.05),.16,rand(2400,3600))}]});
// what stands between me and what is in this box: null if nothing. t: how long to hold E, 0 if I can't
function lockOf(b){if(b.k!=='safe'&&b.k!=='strong'&&b.k!=='bonnet'||isOpen(boxId(b))||b.un&&Date.now()-b.un<REFILL)return null;const what=BOXN[b.k],sd=me.have[SDRV];
  if(b.k==='bonnet')return sd?{t:5,pick:true,say:'Hold E to take parts out of the engine'}:{t:0,say:'You need a screwdriver to take parts out of this engine'};
  if(b.k==='safe'&&count('safekey'))return{t:1.1,use:'safekey',say:'Hold E to unlock the safe'};
  // with both tools, crouching picks the lock quietly and standing forces it
  if(count('crowbar')&&!(sd&&me.cr))return{t:b.k==='safe'?8:3.5,pry:true,say:'Hold E to force the '+what+'. It is loud'+(sd?'. Crouch to pick it quietly':'')};
  if(sd)return{t:b.k==='safe'?14:8,pick:true,say:'Hold E to pick the lock of the '+what+'. Slow, but quiet'};
  return{t:0,say:'The '+what+' is locked. You need '+(b.k==='safe'?'a safe key, a crowbar or a screwdriver':'a crowbar or a screwdriver')}}
const SDRV=WPK.indexOf('screwdriver');
let pryT=0;
function prying(b,dt){if((pryT-=dt)>0)return;pryT=.8;sfx('pry',b.x,b.y+.5,b.z);net.host?noise(b.x,b.z,28,net.id):net.event({k:'din',x:r1(b.x),z:r1(b.z)})}
// the lock giving way
function lockGives(b){const L=me.lock;sfx('pry',b.x,b.y+.5,b.z);if(L)for(let i=0;i<14;i++)bit(L[0],L[1],L[2],rand(-1.6,1.6),rand(.6,3),rand(-1.6,1.6),rand(.015,.045),rand(.3,.6),lin(i%3?'#9a9ea0':'#c9a23c'))}
let pickT=0;
function picking(b,dt){if((pickT-=dt)>0)return;pickT=.9;sfx('pick',b.x,b.y+.5,b.z)}
function lockEvent(e,from){if(e.k==='din'&&net.host)noise(clamp(F(e.x),-LIM,LIM),clamp(F(e.z),-LIM,LIM),28,from)}
