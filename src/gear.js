// Magazines, attachments, armour and binoculars, and the long-range rifle.
// A magazine is a thing of its own: mg is the gun it fits, mcap how many rounds it holds, and each one carries its own rounds in r.
Object.assign(ITEMS,{
  lrr:{n:'long-range rifle',w:9,val:260,t:'Military bolt-action. Very hard hitting. Fit a scope to it.'},
  mag1:{n:'pistol magazine',mg:1,mcap:12,val:8},mag1x:{n:'extended pistol magazine',mg:1,mcap:24,big:1,val:25,s:'24 rounds'},
  mag3:{n:'rifle magazine',mg:3,mcap:30,val:14},mag3x:{n:'rifle drum',mg:3,mcap:60,big:1,val:55,s:'drum'},
  mag7:{n:'SMG magazine',mg:7,mcap:30,val:12},mag7x:{n:'SMG drum',mg:7,mcap:50,big:1,val:45,s:'drum'},
  mag8:{n:'hunting rifle magazine',mg:8,mcap:5,val:10},mag8x:{n:'10 round hunting magazine',mg:8,mcap:10,big:1,val:30,s:'10 rounds'},
  mag9:{n:'long-range magazine',mg:9,mcap:7,val:16},mag9x:{n:'extended long-range magazine',mg:9,mcap:12,big:1,val:40,s:'12 rounds'},
  reddot:{n:'red dot sight',mod:16,val:50,s:'red dot',t:'Steadier aim without zooming in far. Takes the place of a scope.'},
  grip:{n:'foregrip',mod:32,val:30,t:'Less kick and a steadier gun.'},
  laser:{n:'laser sight',mod:64,val:40,s:'laser',t:'Much tighter shots from the hip.'},
  comp:{n:'compensator',mod:128,val:35,t:'Less kick, but no quieter. Takes the place of a silencer.'},
  helmet:{n:'army helmet',wear:'h',arm:.16,warm:1,dry:.2,val:70,t:'Take less damage.'},
  bikeh:{n:'bike helmet',wear:'h',arm:.08,val:20,t:'Takes a little of the damage.'},
  vest:{n:'plate vest',wear:'v',arm:.3,warm:1,val:120,t:'Take much less damage.'},
  stabv:{n:'stab vest',wear:'v',arm:.17,warm:1,val:55,t:'Take less damage.'},
  binoc:{n:'pair of binoculars',p:'pairs of binoculars',val:35,t:'Press V to look through them.'}});
for(const k in ITEMS){const d=ITEMS[k];if(d.mg)d.t='Holds '+d.mcap+' rounds. Fill it from your loose ammo. R swaps to it when you reload.'}
Object.assign(WLOOK,{helmet:{helmet:'#5a6140'},bikeh:{helmet:'#b8452f'},vest:{vest:'#4b5338',pad:'#3a3f2c',rig:'#33372a'},stabv:{vest:'#262a30'}});
// what fits on which gun: 1 silencer, 2 scope, 4 light, 8 bigger magazine, 16 red dot, 32 foregrip, 64 laser, 128 compensator
for(const[w,m]of[[1,1|4|8|16|64|128],[2,4|16|32|64],[3,255],[7,255],[8,1|2|4|8|32],[9,1|2|4|8|32]])WEP[w].fit=m;
const CLASH=[[2,16],[1,128]];
const spreadK=(m,aim)=>(aim?m&2?.25:m&16?.3:.45:m&64?.55:1)*(m&32?.88:1),kickK=m=>(m&32?.7:1)*(m&128?.7:1);
const armor=()=>Math.min(.45,(ITEMS[me.wear?.h]?.arm||0)+(ITEMS[me.wear?.v]?.arm||0));
// ---------- magazines ----------
// the spare to swap to when you press R: the fullest one, unless filling the magazine in the gun is clearly better
function spareMag(w){let b=null;for(const i of me.items){const d=ITEMS[i.k];if(d.mg===w&&((i.r||0)>me.mag[w]||me.mods[w]&NOMAG)&&(!b||(i.r||0)>(b.r||0)))b=i}return b&&(me.mods[w]&NOMAG||!me.ammo[w]||b.r*2>=ITEMS[b.k].mcap)?b:null}
// the new one goes into the gun, and the one that was there goes into the backpack with what is left in it
function swapMag(it){const d=ITEMS[it.k],w=d.mg,i=me.items.indexOf(it);if(i<0)return;if(me.mods[w]&NOMAG)me.items.splice(i,1);else me.items[i]={k:'mag'+w+(me.mods[w]&8?'x':''),n:1,r:me.mag[w]};me.mag[w]=it.r||0;me.mods[w]=(d.big?me.mods[w]|8:me.mods[w]&~8)&~NOMAG;bagDirty=true}
// ---------- rounds go in one at a time ----------
// the shotgun and the bolt-action rifles have no quick way: unless a spare magazine is swapped in, each round takes this long
const ONEBY={2:.6,8:.75,9:.75},FILL=.35;
const roomIn=w=>Math.min(capOf(w,me.mods[w])-me.mag[w],me.ammo[w]);
function nextRound(){const w=me.w,s=ONEBY[w]*(1-level(0)*.03);me.reN=Math.max(0,roomIn(w));if(!me.reN){me.re=0;return}me.reK=ONEBY[w]/WEP[w].re;me.re=s}
function oneIn(w){if(roomIn(w)>0){me.mag[w]++;me.ammo[w]--;sfx('shellin')}nextRound()}
// filling a spare magazine from loose rounds. Moving, shooting, changing weapon or getting hurt stops it, and what is in stays in
function loadMag(it){const d=ITEMS[it.k],n=Math.min(d.mcap-(it.r||0),me.ammo[d.mg]);if(n<=0)return;me.re=me.reN=0;me.heal=0;me.fill={it,w:d.mg,n,t:FILL};bagDirty=true}
// every magazine you carry, one after the other, until they are full or the loose rounds are gone. First those for the gun in your hands, then for guns you own, the fullest first
const FILLALL=.2,toFill=()=>me.items.filter(i=>{const d=ITEMS[i.k];return d.mg&&(i.r||0)<d.mcap&&me.ammo[d.mg]>0}).sort((a,b)=>{const s=i=>{const w=ITEMS[i.k].mg;return w===me.w?2:me.have[w]?1:0};return s(b)-s(a)||(b.r||0)-(a.r||0)})[0];
function fillAll(){if(me.fill){me.fill=null;bagDirty=true;return}if(me.st||me.car>=0||me.bed||me.use)return;const it=toFill();if(!it){const M=me.items.filter(i=>ITEMS[i.k].mg);return log(!M.length?'You have no spare magazines':M.every(i=>i.r>=ITEMS[i.k].mcap)?'Your magazines are full':'No loose rounds that fit your magazines')}loadMag(it);me.fill.all=0;me.fill.t=FILLALL}
function simFill(dt,moving,running){if(running&&me.reN)me.re=me.reN=0;const f=me.fill;if(!f)return;const d=ITEMS[f.it.k];
  if(moving||me.st||me.car>=0||me.bed||me.re||me.heal||me.use||!me.items.includes(f.it)||!me.ammo[f.w]){me.fill=null;bagDirty=true;return}
  if((f.t-=dt)>0)return;f.t+=f.all===undefined?FILL:FILLALL;f.it.r=(f.it.r||0)+1;me.ammo[f.w]--;bagDirty=true;sfx('roundin');f.n=Math.min(d.mcap-f.it.r,me.ammo[f.w]);if(f.n<=0){me.fill=null;sfx('magin');if(f.all!==undefined){const it=toFill(),k=f.all+1;if(it){loadMag(it);me.fill.all=k;me.fill.t=FILLALL+.35}else log(me.items.every(i=>!ITEMS[i.k].mg||i.r>=ITEMS[i.k].mcap)?'All magazines are full':'No more loose rounds that fit')}}}
function gearActs(A,k,it){const d=ITEMS[k];if(d.mg){const on=me.fill?.it===it;A.append(btn(on?'Stop':'Load',()=>{if(on)me.fill=null;else loadMag(it);bagDirty=true;drawBag()},!on&&((it.r||0)>=d.mcap||!me.ammo[d.mg])));if(me.have[d.mg])A.append(btn('Put in the gun',()=>{me.re=me.reN=0;me.fill=null;swapMag(it);gesture('mod');sfx('wrench');drawBag()}))}
  if(d.thr)A.append(btn('Ready to throw',()=>{thk=k;closeBag();log(cap1(itemName(k))+' ready. Press G to throw')}));
  if(k==='binoc')A.append(btn('Look',()=>{closeBag();lookFar(true)}))}
function magNote(w){const f=me.fill;if(f)return' · filling '+(f.it.r||0)+'/'+ITEMS[f.it.k].mcap;const n=me.items.filter(i=>ITEMS[i.k].mg===w&&i.r).length;return n?' · '+n+(n>1?' mags':' mag'):''}
// fit a part that was just taken from the backpack. What it clashes with comes off first
function fitPart(w,m){for(const[a,b]of CLASH){const o=m===a?b:m===b?a:0;if(o&&me.mods[w]&o){me.mods[w]&=~o;const k=MODN[Math.log2(o)];if(give(k,1))putDown({k,n:1},true)}}me.mods[w]|=m}
function lookFar(v){v=!!v&&me.car<0&&!me.st&&!ui&&count('binoc')>0;if(v===!!me.bino)return;me.bino=v;sfx('wear',undefined,0,0,{v:.5})}
{const s=document.createElement('style');s.textContent='#scope.bino{background:radial-gradient(ellipse 96vh 46vh at center,#0000 97%,#000 100%)}';document.head.append(s)}
// ---------- the parts on the guns ----------
const GRIPAT={2:[-.03,.33],3:[-.035,.28],7:[-.02,.17],8:[-.05,.3],9:[-.05,.34]},DOTAT={1:[.072,.0],2:[.062,.04],3:[.1,.06],7:[.085,.04]},
  BIGMAG={1:b=>{b.box(0,-.15,-.047,.026,.065,.04,'#3d4245',0,.17);b.box(0,-.188,-.054,.034,.016,.056,'#212427',0,.17)},
    3:b=>{b.cyl(0,-.2,.16,.085,.085,.07,'#2b2f31',14,1,0,Math.PI/2);for(const s of[-1,1])b.cyl(s*.037,-.2,.16,.035,.035,.006,'#7b8185',10,1,0,Math.PI/2)},
    7:b=>{b.cyl(0,-.235,.105,.07,.07,.064,'#2b2f31',14,1,0,Math.PI/2);for(const s of[-1,1])b.cyl(s*.034,-.235,.105,.028,.028,.006,'#7b8185',10,1,0,Math.PI/2)},
    8:b=>{b.box(0,-.085,.045,.03,.07,.078,'#3d4245');b.box(0,-.122,.045,.035,.012,.086,'#212427')},
    9:b=>{b.box(0,-.14,.056,.032,.065,.088,'#212427',0,.06);b.box(0,-.178,.058,.038,.014,.098,'#3d4245',0,.06)}};
function gearPart(k,i){const b=new Build(),[my,mz]=WEP[i].muz;
  if(k===3){BIGMAG[i](b);return mesh(b)}
  if(k<3){const q=partModel(k),t=WEP[i].top;q.position.set(0,k===1?t[0]:k===2?my-.02:my,k===1?t[1]:k===2?mz-.16:mz);return q}
  if(k===4){const[y,z]=DOTAT[i];b.box(0,y+.008,z,.026,.012,.06,'#212427');for(const s of[-1,1])b.box(s*.016,y+.032,z+.018,.005,.04,.012,'#212427');b.box(0,y+.053,z+.018,.037,.005,.012,'#212427');}
  if(k===5){const[y,z]=GRIPAT[i];b.box(0,y-.006,z,.028,.014,.05,'#212427');b.cyl(0,y-.05,z,.016,.02,.085,'#26292b',8);b.cyl(0,y-.095,z,.022,.022,.012,'#212427',8)}
  if(k===6){const g=GRIPAT[i],y=g?my-.014:-.008,z=g?g[1]+.07:.13,x=g?.033:0;b.box(x,y,z,.022,.024,.06,'#2c3033');b.box(x,y,z+.032,.01,.01,.004,'#ff3322')}
  if(k===7){b.cyl(0,my,mz+.028,.022,.022,.062,'#4b5054',8,1,Math.PI/2);for(const z of[.012,.03,.048])b.box(0,my+.02,mz+z,.028,.008,.008,'#0c0d0e')}
  const g=mesh(b);
  if(k===4){const[y,z]=DOTAT[i],pane=(w,h,o,c,dz)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:o,side:THREE.DoubleSide,depthWrite:false}));q.position.set(0,y+.032,z+dz);g.add(q)};
    pane(.027,.036,.14,'#9fd0e8',.018);pane(.0045,.0045,1,'#ff2a1a',.0165)}
  return g}
const partC={};
function addParts(w,i){w.at=[0,1,2,3,4,5,6,7].map(k=>{if(!fits(i,1<<k))return null;const q=(partC[i+'.'+k]??=gearPart(k,i)).clone();q.visible=false;(k===3&&w.parts.mag||w).add(q);return q})}
// ---------- where they are found ----------
const mags=(n,big,...w)=>w.flatMap(i=>[['mag'+i,1,n],['mag'+i+'x',1,big]]);
for(const[k,L]of Object.entries({
  town:[['mag1',1,.5],['mag8',1,.15],['bikeh',1,.15]],mil:[...mags(.5,.09,1,3,7),...mags(.15,.05,9),['lrr',1,.1],['reddot',1,.3],['grip',1,.3],['laser',1,.25],['comp',1,.25],['helmet',1,.35],['vest',1,.2],['stabv',1,.2],['binoc',1,.3]],
  locker:[...mags(.5,.12,1,3,7),['mag8',1,.25],['reddot',1,.3],['grip',1,.3],['laser',1,.3],['comp',1,.3],['helmet',1,.3],['stabv',1,.35],['binoc',1,.3]],
  armory:[...mags(.5,.3,1,3,7,8,9),['lrr',1,.45],['scope',1,.6],['reddot',1,.6],['grip',1,.5],['laser',1,.4],['comp',1,.4],['vest',1,.6],['helmet',1,.6],['binoc',1,.3]],
  supply:[...mags(.35,.35,1,3,7,9),['lrr',1,.5],['scope',1,.5],['reddot',1,.5],['grip',1,.4],['laser',1,.4],['comp',1,.4],['vest',1,.7],['helmet',1,.6]],
  crate:[...mags(.4,.1,3,7),['mag8',1,.25],['grip',1,.25],['comp',1,.2],['helmet',1,.25],['stabv',1,.25]],
  trunk:[['mag1',1,.4],['mag8',1,.25],['bikeh',1,.4],['binoc',1,.35],['laser',1,.15]],wardrobe:[['mag1',1,.3],['bikeh',1,.35],['binoc',1,.3],['stabv',1,.12]],
  cupboard:[['mag1',1,.2],['binoc',1,.1]],woodbox:[['mag8',1,.25],['binoc',1,.15],['mag1',1,.25]]}))if(FIND[k])FIND[k].push(...L);
// ---------- what they look like lying about ----------
// a magazine in five short lengths, so a curved one really curves; ribs on the sides, a base plate, the feed lips and the top round
const magBox=(w,h,d,c,curve=0)=>b=>{const N=5,seg=h/N,zAt=t=>curve*h*(.5*(t*t)-.08),a=t=>Math.atan(curve*t),dk=shade(c,.62),hi=shade(c,1.25);
    for(let i=0;i<N;i++){const t=(i+.5)/N*2-1,y=t*h/2,z=zAt(t),A=a(t);b.box(0,y,z,w,seg*1.08,d,c,0,A);for(const s of[-1,1]){b.box(s*(w/2+.002),y,z-d*.22,.004,seg*.9,d*.12,hi,0,A);b.box(s*(w/2+.002),y,z+d*.2,.004,seg*.9,d*.12,dk,0,A)}b.box(0,y,z+d/2+.002,w*.35,seg*.9,.004,dk,0,A)}
    b.bev(0,-h/2-.012,zAt(-1),w*1.35,.024,d*1.2,'#1f2224',0,a(-1));b.box(0,-h/2-.027,zAt(-1),w*.7,.006,d*.6,'#34383b',0,a(-1));
    const T=a(1),zt=zAt(1),y=h/2;for(const s of[-1,1])b.box(s*w*.32,y+.01,zt,w*.24,.022,d*.86,dk,0,T);b.cyl(0,y+.019,zt-d*.06,w*.22,w*.22,d*.52,'#c79a3f',8,1,Math.PI/2+T).cyl(0,y+.019,zt+d*.3,w*.06,w*.21,d*.22,'#a8653a',8,1,Math.PI/2+T);return b},
  drum=r=>b=>{b.cyl(0,0,0,r,r,.07,'#2b2f31',16,1,0,Math.PI/2);for(const s of[-1,1]){b.cyl(s*.037,0,0,r*.78,r*.78,.006,'#4b5054',16,1,0,Math.PI/2);b.cyl(s*.041,0,0,r*.25,r*.25,.006,'#a9adab',10,1,0,Math.PI/2)}b.box(0,r+.03,0,.032,.08,.05,'#34383b');b.box(0,r+.08,0,.018,.022,.034,'#c79a3f');return b},
  helm=(c,d)=>b=>{b.loft([[-.05,.15,.17,0],[-.02,.152,.172,0],[.05,.14,.155,0],[.105,.1,.11,0],[.135,.04,.045,0]],c,12,ID,.9);b.loft([[-.065,.158,.18,0],[-.045,.156,.178,0]],d,12,ID,.9,false);return b},
  vestM=(c,d)=>b=>{b.bev(0,-.03,0,.3,.26,.11,c);for(const s of[-1,1]){b.box(s*.09,.13,0,.07,.11,.09,c);b.box(s*.09,.186,0,.075,.012,.095,d)}for(let i=0;i<3;i++)b.bev((i-1)*.085,-.08,.068,.07,.09,.035,d);b.box(0,.03,.06,.18,.08,.012,d);return b};
Object.assign(MORE_MODELS,{
  mag1:magBox(.032,.14,.055,'#3d4245',.08),mag1x:magBox(.032,.24,.055,'#3d4245',.08),mag3:magBox(.032,.2,.085,'#b55a26',.22),mag3x:drum(.11),
  mag7:magBox(.028,.22,.045,'#3d4245',.08),mag7x:drum(.095),mag8:magBox(.036,.07,.1,'#5d6467'),mag8x:magBox(.036,.13,.1,'#5d6467'),
  mag9:magBox(.04,.11,.12,'#474a34'),mag9x:magBox(.04,.17,.12,'#474a34'),
  reddot:b=>{b.box(0,-.03,0,.06,.025,.12,'#212427');for(const s of[-1,1])b.box(s*.036,.02,.03,.012,.08,.026,'#34383b');b.box(0,.064,.03,.084,.012,.026,'#34383b');b.box(0,.02,.03,.062,.07,.004,'#6f95a8');b.box(0,.02,.026,.012,.012,.002,'#ff3322');return b},
  grip:b=>{b.box(0,.07,0,.06,.03,.1,'#212427');b.cyl(0,-.01,0,.03,.037,.14,'#2c3033',10);b.cyl(0,-.085,0,.042,.042,.022,'#212427',10);for(let i=0;i<3;i++)b.cyl(0,-.045+i*.035,0,.036,.036,.008,'#17191b',10);return b},
  laser:b=>{b.box(0,0,0,.065,.07,.17,'#2c3033');b.box(0,-.045,0,.045,.025,.1,'#212427');b.cyl(0,.008,.088,.016,.016,.012,'#ff3322',8,1,Math.PI/2);b.box(0,.042,-.03,.03,.014,.035,'#a8281f');return b},
  comp:b=>{b.cyl(0,0,0,.045,.045,.16,'#4b5054',10,1,Math.PI/2);for(const z of[-.02,.015,.05])b.box(0,.04,z,.06,.018,.018,'#0c0d0e');b.cyl(0,0,.082,.018,.018,.004,'#0c0d0e',8,1,Math.PI/2);return b},
  helmet:helm('#5a6140','#474d33'),bikeh:b=>{helm('#b8452f','#26282a')(b);for(const x of[-.06,0,.06])b.box(x,.112,0,.022,.02,.15,'#26282a');return b},
  vest:vestM('#4b5338','#3a3f2c'),stabv:vestM('#2c3036','#1f2226'),
  binoc:b=>{for(const s of[-1,1]){b.cyl(s*.06,0,.02,.042,.048,.14,'#26292b',10,1,Math.PI/2);b.cyl(s*.06,0,-.075,.03,.036,.06,'#34383b',10,1,Math.PI/2);b.cyl(s*.06,0,.092,.041,.041,.004,'#4d6f86',10,1,Math.PI/2)}b.box(0,0,0,.05,.025,.07,'#212427');b.cyl(0,.028,-.01,.016,.016,.03,'#7b8185',8);return b}});
