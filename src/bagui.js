// ---------- the Tab screen: what is near you, yourself, your backpack ----------
// Left: loose things, bodies and containers within reach, or the chest, workbench, radio or trader that was opened. Middle: you. Right: the backpack.
// How loot is kept and shared is in shared.js. This file only asks it (lootReady, lootList, takeFrom, putInto) and never changes a list itself.
const IV_ITEM=2.6,IV_BOX=1.9,IV_BODY=2.4;       // how far the arms reach, in metres
const ivSeen=new Set();                        // bodies and boxes I looked into
let ivJob=null,ivHand=null,ivT=0,ivNear=[],ivKey='',ivDrag=null,ivDown=false,ivDolled='';
const ivThing=()=>ivJob?.b||(ivHand&&performance.now()-ivHand.at<2200?ivHand.b:null);   // what my hands are in, for the pose in anim.js
const ivXZ=b=>b.rag?b.rag.p[0]:b;
const ivFree=(x,z)=>!walled(me.x,me.z,x,z);
const ivBodyD=c=>Math.min(...[0,1,8,14].map(k=>Math.hypot(c.rag.p[k].x-me.x,c.rag.p[k].z-me.z)));
const ivPlain=L=>!!L&&!L.bench&&!L.chest&&!L.radio&&!L.trade;

// everything within reach. Loose things in one list, then each container: open (its contents show), shut (search it) or locked
function ivScan(){const L=ui?.loot,top=ivPlain(L)?L.id??null:null,R=[];if(top!==null)R.push({id:top,n:L.n,b:L.box||null,st:'open',d:-1});
  if(me.car>=0||me.st)return R;
  const G=[];for(const q of[...me.bags,...drops.values(),...spots])if(q.it&&sameLv(q.y)){const d=Math.hypot(q.x-me.x,q.z-me.z);if(d<IV_ITEM&&ivFree(q.x,q.z))G.push([d,q])}
  const C=[];for(const b of[...boxes,...landed()])if(b.k!=='gas'&&Math.abs(b.x-me.x)<8&&Math.abs(b.z-me.z)<8&&sameLv(b.y)){const d=boxDist(b);if(d>IV_BOX||!ivFree(clamp(me.x,b.x-b.hw,b.x+b.hw),clamp(me.z,b.z-b.hd,b.z+b.hd)))continue;
      const id=lootId(b);if(id===top)continue;const lk=lockOf(b),open=!lk&&(isOpen(boxId(b))||b.rack&&!b.fr||ivSeen.has(id));if(!open&&!lk&&boxDone(b))continue;C.push({id,b,n:cap1(boxName(b)),st:lk?'locked':open?'open':'shut',say:lk?.say,d})}
  for(const c of corpses.values())if(!c.done&&c.t>.8&&c.t<BODY_T&&sameLv(c.rag.p[0].y)){const d=ivBodyD(c),id=lootId(c);if(id!==top&&d<IV_BODY&&ivFree(c.rag.p[0].x,c.rag.p[0].z))C.push({id,b:c,n:'Body',st:ivSeen.has(id)?'open':'shut',d})}
  C.sort((a,b)=>a.d-b.d);R.push(...C.slice(0,7));if(G.length)R.splice(top!==null?1:0,0,{id:'ground',n:'On the ground',st:'ground',L:G.sort((a,b)=>a[0]-b[0]).slice(0,24).map(g=>g[1])});return R}
const ivSee=s=>s.st==='open'&&lootReady(s.id)?lootList(s.id)||[]:null;

// ---- search from here: the same time as holding F, and the door or lid opens the same way
function ivSearch(s){if(ivJob||me.st)return;ivJob={id:s.id,b:s.b,t:0,T:s.b.rag?.9:1.1};sfx('search');if(!s.b.rag)setOpen(boxId(s.b),true);bagDirty=true}
function ivTick(dt){if(!ui||ui.book){ivJob=null;return}
  if(ivJob){const J=ivJob;J.t+=dt;const b=$('ivbar');if(b)b.style.width=Math.min(100,J.t/J.T*100)+'%';if(me.hurt>.9||me.st){ivJob=null;bagDirty=true}else if(J.t>=J.T&&lootReady(J.id)){ivSeen.add(J.id);if(ivSeen.size>400)ivSeen.delete(ivSeen.values().next().value);if(J.b.cid!==undefined)ask({k:'opened',id:J.b.cid});ivHand={b:J.b,at:performance.now()};ivJob=null;bagDirty=true}}
  if((ivT-=dt)<0){ivT=.25;ivNear=ivScan();const k=ivNear.map(s=>s.id+s.st+(s.say||'')+(s.L?s.L.map(q=>q.it.k||'bag').join():'')+(s.st==='open'?JSON.stringify(ivSee(s)):'')).join('|');if(k!==ivKey){ivKey=k;bagDirty=true}}
  ivVit()}
function ivTake(s,i){ivHand=s.b?{b:s.b,at:performance.now()}:null;takeFrom(s.id,i);bagDirty=true}
function ivAll(s){if(s.st==='ground'){for(const q of s.L)if(q.it)pick(q)}else{ivHand=s.b?{b:s.b,at:performance.now()}:null;takeEvery(s.id)}bagDirty=true;ivT=0}
// what F does on this screen: empty the nearest open thing, else look into the nearest shut one, else pick up what lies around
function ivNext(){if(ivJob)return null;const top=ivPlain(ui?.loot)&&ivNear[0]?.id===ui.loot.id?ivNear[0]:null,full=s=>ivSee(s)?.length,low=s=>s.n[0].toLowerCase()+s.n.slice(1);
  const o=top&&full(top)?top:ivNear.find(full);if(o)return{s:'Take all from the '+low(o),f:()=>{ivAll(o);if(o===top&&!ivSee(o)?.length)closeBag()}};
  const c=ivNear.find(s=>s.st==='shut');if(c)return{s:'Search the '+low(c),f:()=>ivSearch(c)};
  const g=ivNear.find(s=>s.st==='ground');return g?{s:'Pick up everything',f:()=>ivAll(g)}:null}

// ---- rows and pictures
// a few words on what a thing is good for
function ivNote(it){const d=ITEMS[it.k],p=[];if(d.w){const w=WEP[d.w];return w.melee?'Hand weapon':(it.m&NOMAG?'No magazine':w.mag?(it.mag||0)+' of '+capOf(d.w,it.m||0)+' rounds':'')}
  if(d.mg)return(it.r||0)+' of '+d.mcap+' rounds';if(d.am)return'For the '+WEP[d.am].n.toLowerCase().replace('smg','SMG');if(d.cap)return d.cap+' more spaces';
  if(d.food)p.push((d.food>0?'+':'')+d.food+' food');if(d.water)p.push((d.water>0?'+':'')+d.water+' water');if(d.ill)p.push('makes you ill');if(p.length)return p.join(', ');
  if(d.wear)return d.t.slice(0,-1);return(d.t||'').split(/(?<=[.!?]) /)[0]}
function ivRow(it,f,own,bk){const b=el('button','nr'),t=el('div'),m=el('img');b.type='button';m.alt='';if(own){m.src=icons[bk||'bundle'];t.append('Your old things',el('span','','Everything you had when you fell'))}else{m.src=icons[it.k];t.append(cap1(itemName(it.k,1)),el('span','',ivNote(it)))}b.append(m,t);if(it.n>1)b.append(el('b','','× '+it.n));b.onclick=f;return b}
function ivGrab(e,o){e.ivd=o;return e}
function drawNear(){const box=$('lootg'),y=box.scrollTop;box.className='list';
  const out=ivNear.map((s,k)=>{const d=el('div','ns'),h=el('h3'),L=ivSee(s);h.append(el('span','',s.n));d.append(h);
    if(s.st==='ground')s.L.forEach(q=>d.append(ivGrab(ivRow(q.it,()=>{pick(q);ivT=0},q.it.bag,q.it.bk),{take:()=>{pick(q);ivT=0},img:q.it.bag?q.it.bk||'bundle':q.it.k})));
    else if(s.st==='locked')d.append(el('p','',s.say.replace('Hold F','Close this and hold F')));
    else if(s.st==='shut'){if(ivJob?.id===s.id){const u=el('div','bar'),i=el('i');i.id='ivbar';i.style.width=ivJob.t/ivJob.T*100+'%';u.append(i);d.append(u)}else h.append(btn('Search',()=>ivSearch(s),ivJob))}
    else{d.dataset.drop='box';d.ivs=s;if(!L)d.append(el('p','','Looking…'));else if(!L.length)d.append(el('p','','Empty'));else L.forEach((it,i)=>d.append(ivGrab(ivRow(it,()=>ivTake(s,i)),{take:()=>ivTake(s,i),img:it.k})))}
    if(k&&(s.st==='ground'?s.L.length>1:L?.length>1))h.append(btn('Take all',()=>ivAll(s)));return d});
  if(!out.length)out.push(el('p','hint',me.car>=0?'You can\'t reach anything from inside the car.':'Nothing within reach. Stand close to cupboards, shelves, bodies or things on the ground and they show up here.'));
  box.replaceChildren(...out);box.scrollTop=y;const n=ivNext(),b=$('lall');b.hidden=!n;if(n){b.replaceChildren(n.s,el('kbd','','F'));b.onclick=n.f}}

// ---- you
const IVV=[['heart','hp','#cf4327'],['food','food','#c8954a'],['drop','water','#64a0bd'],['temp','warm','#c98a4b']];
$('bvit').innerHTML=IVV.map(([i,k,c])=>`<div class="vr"><svg class="ic"><use href="#i-${i}"/></svg><div class="bar"><i style="background:${c}"></i></div><b></b></div>`).join('');
[...$('bvit').children].forEach((e,i)=>e.dataset.tip=['Health','Food','Water','Warmth'][i]);
function ivVit(){[...$('bvit').children].forEach((e,i)=>{const v=clamp(me[IVV[i][1]],0,100);e.querySelector('i').style.width=v+'%';txt(e.lastChild,String(Math.ceil(v)))})}
// a picture of the survivor in what they wear. Only drawn again when that changes
function ivDoll(){const key=JSON.stringify([me.lk,me.wear,net.slot,grimePack().map(v=>v/8|0)]);if(key===ivDolled)return;ivDolled=key;const w=300,h=528,cv=$('doll'),x=cv.getContext('2d'),rt=new THREE.WebGLRenderTarget(w,h,{samples:4}),sc=new THREE.Scene(),c=new THREE.PerspectiveCamera(22,w/h,.1,20),px=new Uint8Array(w*h*4),cc=new THREE.Color(),ca=ren.getClearAlpha();
  const m=grimeMat(playerModel(net.slot,me.wear,me.lk));grimeOn(m,me.gr);walk(m,0,.016);m.R.rotation.z-=.06;m.L.rotation.z+=.06;m.g.rotation.y=.32;sc.add(m.g,new THREE.HemisphereLight(0xffffff,0x8a8470,.9));const d=new THREE.DirectionalLight(0xfff0d8,1.3);d.position.set(2,3,4);sc.add(d);c.position.set(0,1.15,5.35);c.lookAt(0,.94,0);
  const auto=ren.shadowMap.autoUpdate,need=ren.shadowMap.needsUpdate;ren.shadowMap.autoUpdate=ren.shadowMap.needsUpdate=false;ren.getClearColor(cc);ren.setRenderTarget(rt);ren.setClearColor(0,0);ren.clear();ren.render(sc,c);ren.readRenderTargetPixels(rt,0,0,w,h,px);ren.setRenderTarget(null);ren.setClearColor(cc,ca);ren.shadowMap.autoUpdate=auto;ren.shadowMap.needsUpdate=need;rt.dispose();m.skin?.skeleton.dispose();
  const im=x.createImageData(w,h),G=new Uint8Array(256).map((_,i)=>255*Math.pow(i/255,1/2.2));for(let j=0;j<h;j++)for(let i=0;i<w;i++){const a=((h-1-j)*w+i)*4,o=(j*w+i)*4;for(let q=0;q<3;q++)im.data[o+q]=G[px[a+q]];im.data[o+3]=px[a+3]}x.putImageData(im,0,0)}
// put a weapon away: into the open chest or container, to the trader, or on the ground
function ivGun(i,to){const q={k:WPK[i],n:1,mag:me.mag[i],m:me.mods[i]};me.have[i]=0;me.mods[i]=0;me.mag[i]=0;if(me.w===i){me.w=0;me.re=0}bagDirty=true;if(to==='chest')ask({k:'put',it:q});else if(to!=='')putInto(to,q);else{gesture('drop');putDown(q)}drawBag()}
function drawYou(){txt($('youn'),name);ivDoll();
  $('worn').replaceChildren(...Object.entries(WNAME).map(([s,n])=>{const k=me.wear[s],d=el('div'),off=()=>{unwear(s);drawBag()};d.append(k?ivGrab(slot({k,n:1},off),{off,img:k}):slot(null),n);d.firstChild.dataset.tip=k?'Take off the '+ITEMS[k].n+' ('+ITEMS[k].t.slice(0,-1).toLowerCase()+')':s==='p'?'No backpack. Look for one in homes, lockers and car trunks':'Nothing on';return d}));
  const L=ui.loot,own=WEP.map((_,i)=>i).filter(i=>i&&me.have[i]);
  $('guns').replaceChildren(...[...own,0].map(i=>{const w=WEP[i],e=el('div','wp'+(me.w===i?' on':'')),b=el('button','nr'),t=el('div'),m=el('img');b.type='button';m.alt='';if(i)m.src=icons[WPK[i]];else m.style.visibility='hidden';
    t.append(w.n,el('span','',me.mods[i]&NOMAG?'No magazine':w.mag?me.mag[i]+' of '+capOf(i,me.mods[i])+' rounds, '+me.ammo[i]+' more':i?(me.w===i?'In your hands':'Click to hold it')+edgeNote(i):me.w?'Click to empty your hands':'Nothing in your hands'));b.append(m,t);b.onclick=()=>{swap(i);drawBag()};e.append(b);if(!i)return e;
    ivGrab(b,{gun:i,img:WPK[i]});e.append(L?.trade?sellGun(i):btn(L?.chest?'Store':'Drop',()=>ivGun(i,L?.chest?'chest':'')));
    const M=el('div','mods');for(const k of[0,1,2,4,5,6,7])if(me.mods[i]>>k&1){const q=btn((ITEMS[MODN[k]].s||MODN[k])+' ×',()=>{if(give(MODN[k],1))return noRoom();me.mods[i]&=~(1<<k);bagDirty=true;gesture('mod');sfx('wrench');drawBag()});q.dataset.tip='Take it off the gun';M.append(q)}if(me.mods[i]&8)M.append(el('span','',ITEMS['mag'+i+'x'].s));if(BLADES.includes(i)&&canWhet()&&edgeOf(me.mods[i])<EDGE_N)M.append(btn('Sharpen',()=>sharpen(i)));if(M.firstChild)e.append(M);return e}));
  drawBody();
  $('skills').replaceChildren(...SKN.map((n,i)=>{const l=level(i),a=l?lvAt(l):0,b=lvAt(l+1),d=el('div'),u=el('u'),q=el('i');d.dataset.tip=['Steadier aim and faster reloading','Harder hits and less tiring','More room for your things','Bandages heal more, and you revive faster'][i];q.style.width=(l>9?100:(me.xp[i]-a)/(b-a)*100)+'%';u.append(q);d.append(el('span','',n+' '+l),u);return d}))}

// ---- the backpack
// Every thing keeps the space it lies in, so there can be empty spaces between them. me.items stays a plain list without holes: where a thing lies is only kept here.
const ivPos=new WeakMap();let ivWant=null;
function ivLay(){const R=Math.max(room(),me.items.length),S=Array(R).fill(null),rest=[];
  for(const i of me.items){const n=ivPos.get(i);if(n<R&&!S[n])S[n]=i;else rest.push(i)}
  for(const i of rest){let n=S.indexOf(null);if(ivWant&&ivWant.k===i.k){if(performance.now()-ivWant.t<2500&&ivWant.n<R&&!S[ivWant.n])n=ivWant.n;ivWant=null}S[n]=i;ivPos.set(i,n)}
  return S}
const ivSave=()=>{ivLay();return me.items.map(i=>({...i,at:ivPos.get(i)}))};   // for the saved survivor
// put a thing in a space: on the same kind they become one stack, on something else the two change places
function ivMove(it,n){const S=ivLay(),o=S[n],from=ivPos.get(it),d=ITEMS[it.k],mx=d.max||1;if(o===it||n>=S.length)return;
  if(o&&o.k===it.k&&!d.mg&&!d.w&&o.n<mx&&it.n<mx){const a=Math.min(it.n,mx-o.n);o.n+=a;it.n-=a;if(!it.n)me.items.splice(me.items.indexOf(it),1);if(sel===it&&!it.n)sel=o}
  else{if(o)ivPos.set(o,from);ivPos.set(it,n)}
  sfx('wear');bagDirty=true}
const ivTop=()=>ivPlain(ui?.loot)&&ui.loot.id!==undefined?{id:ui.loot.id,n:ui.loot.n}:null;
function ivPut(it,id,n=it.n){const i=me.items.indexOf(it);if(i<0)return;const q={...it,n};it.n-=n;if(!it.n)me.items.splice(i,1);sfx('drop');ivHand={b:ivNear.find(s=>s.id===id)?.b||null,at:performance.now()};if(!ivHand.b)ivHand=null;putInto(id,q);bagDirty=true;drawBag()}
function ivDrop(it,n){const i=me.items.indexOf(it);if(i<0)return;gesture('drop');it.n-=n;if(!it.n)me.items.splice(i,1);putDown({...it,n});sfx('drop');bagDirty=true;ivT=0;drawBag()}
// what can be done with a thing. The first one that works is what a right click does
function ivActs(it){const A=el('div','acts'),d=ITEMS[it.k],k=it.k,f=nearFire(),hot=f||stove(),L=ui.loot;
  if(L?.chest){A.append(btn('Store',()=>store1(it,it.n)));if(it.n>1&&!d.sip)A.append(btn('Store one',()=>store1(it,1)))}if(L?.trade)sellActs(A,it);
  if(d.food||d.water)A.append(btn(d.food>(d.water||0)?'Eat':'Drink',()=>startUse(k),me.use));gearActs(A,k,it);
  if(d.mod)for(let w=1;w<NW;w++)if(me.have[w]&&fits(w,d.mod)&&!(me.mods[w]&d.mod))A.append(btn('Fit to the '+WEP[w].n.toLowerCase().replace('smg','SMG'),()=>{lose(k,1);fitPart(w,d.mod);gesture('mod');sfx('wrench');drawBag()}));
  if(d.build)A.append(btn('Set it up in front of you',()=>{closeBag();placeBuild(k)}));if(k==='spikes')A.append(btn('Place in front of you',()=>{closeBag();placeSpikes()}));
  if(k==='band')A.append(btn('Use',()=>{if(canBand()&&!me.heal)me.heal=2,log('Bandaging')},!canBand()));bodyActs(A,k,it);sharpActs(A,k);gardenActs(A,k);
  if(d.cook)A.append(btn(hot?(k==='dirty'?'Boil':'Heat'):k==='dirty'?'Boil (needs a campfire)':'Heat (needs a campfire)',()=>startUse(k,true),!hot||me.use));
  const m=[...A.querySelectorAll('button')].find(b=>!b.disabled);if(m)m.classList.add('main');
  const c=ivTop();if(c)A.append(btn('Put in the '+c.n[0].toLowerCase()+c.n.slice(1),()=>ivPut(it,c.id)));
  A.append(btn(it.n>1&&!d.sip?'Drop one':'Drop',()=>ivDrop(it,d.sip?it.n:1)));if(it.n>1&&!d.sip)A.append(btn('Drop all '+it.n,()=>ivDrop(it,it.n)));return A}
const ivMain=it=>ivActs(it).querySelector('.main')?.click();
function drawPack(){const f=nearFire(),W=count('wood'),box=$('bagg');{const b=$('fillm'),f=me.fill;b.disabled=!f&&!toFill();b.replaceChildren(f?'Stop, '+(f.it.r||0)+' of '+ITEMS[f.it.k].mcap+' in':'Fill magazines',el('kbd','','R'))}txt($('bagn'),me.wear.p?cap1(ITEMS[me.wear.p].n):'Pockets');$('bagc').textContent=me.items.length+' of '+room()+' spaces used';
  box.replaceChildren(...ivLay().map((i,n)=>{const s=slot(i,()=>{sel=i;bagDirty=true;drawBag()},i&&i===sel);s.dataset.drop='slot';s.ivn=n;if(i){ivPop(i,s);ivGrab(s,{it:i,img:i.k});s.oncontextmenu=()=>{sel=i;bagDirty=true;ivMain(i);drawBag()};s.ondblclick=s.oncontextmenu}return s}));ivFirst=false;
  const I=$('info');I.replaceChildren();if(sel){const d=ITEMS[sel.k],p=[];if(d.food)p.push((d.food>0?'+':'')+d.food+' food');if(d.water)p.push((d.water>0?'+':'')+d.water+' water');if(d.ill)p.push('-'+d.ill+' health');
    I.append(el('h3','',cap1(itemName(sel.k,sel.n))),el('p','',[p.join(', ')+(p.length?'.':''),d.t||(d.am?'Ammo for the '+WEP[d.am].n.toLowerCase()+'.':'')].filter(Boolean).join(' ')),ivActs(sel))}
  else I.append(el('h3','',me.items.length?'Pick something to see what it does':'You carry nothing'),el('p','','Friends can pick up what you drop. Hit trees with an axe to get wood.'));
  $('craft').replaceChildren(f?btn('Add wood to the fire',()=>{fuel(nearFire());drawBag()},!W):btn('Build a campfire',()=>{buildFire();drawBag()},W<3),el('span','',f?'The fire burns '+(f.t>90?Math.round(f.t/60)+' more minutes':'a little longer')+'. You have '+W+' wood.':'Needs 3 wood. You have '+W+'.'))}

// S: same things share a space again, and everything lies in order. Magazines keep their own rounds, so they only move
const ivRank=i=>{const d=ITEMS[i.k];return d.mg?0:d.am?1:d.thr?2:i.k==='band'||d.heal||['pills','splint'].includes(i.k)?3:d.food>(d.water||0)?4:d.water?5:d.booze||d.sip?6:d.wear?7:d.mod?8:['wood','scrap','cloth'].includes(i.k)?10:9},ivAt=Object.keys(ITEMS);
function ivTidy(){if(me.st)return;const how=()=>ivLay().map(i=>i?i.k+i.n+'r'+i.r:'').join(),was=how(),out=[];for(const it of[...me.items].sort((a,b)=>b.n-a.n)){const d=ITEMS[it.k],mx=d.max||1;if(!d.mg&&!d.w&&mx>1)for(const o of out)if(o.k===it.k&&o.n<mx&&it.n){const n=Math.min(it.n,mx-o.n);o.n+=n;it.n-=n}if(it.n)out.push(it)}
  out.sort((a,b)=>ivRank(a)-ivRank(b)||ivAt.indexOf(a.k)-ivAt.indexOf(b.k)||(b.r||0)-(a.r||0)||b.n-a.n);const free=me.items.length-out.length;me.items=out;out.forEach((i,n)=>ivPos.set(i,n));if(was===how())return log('Your things are already tidy');gesture('mod');sfx('wear');log(free?'Stacked. '+free+(free>1?' spaces':' space')+' freed':'Sorted');bagDirty=true;drawBag()}
$('tidy').onclick=ivTidy;$('fillm').onclick=()=>{fillAll();drawBag()};

let drawnKey='';
function drawBag(){if(!ui||ui.book||ivDrag||ivDown)return;const key=[!!nearFire(),!!stove(),!!me.use,!!me.heal,count('wood'),me.w,name].join();if(!bagDirty&&key===drawnKey)return;bagDirty=false;drawnKey=key;if(sel&&!me.items.includes(sel))sel=me.items.find(i=>i.k===sel.k)||null;
  ivTipOff();const L=ui.loot;$('lootn').textContent=ivPlain(L)||!L?'Near you':L.n;$('lootg').hidden=$('recs').hidden=true;
  if(L&&!ivPlain(L)){$('lall').hidden=true;$('lootg').className='grid';drawBench(L)}else{$('lootg').hidden=false;ivNear=ivScan();drawNear()}
  drawYou();drawPack()}

// ---- the mouse: drag and drop, and a name next to the pointer
{const B=$('bag');let g=null,ghost=null,over=null,ate=0;
  const un=()=>{over?.classList.remove('over');over=null},end=()=>{un();g?.e.classList.remove('held');ghost?.remove();ghost=g=null;if(ivDrag){ivDrag=null;bagDirty=true}};
  const src=e=>{for(let t=e.target;t&&t!==B;t=t.parentElement)if(t.ivd)return t;return null};
  B.addEventListener('pointerdown',e=>{ivDown=true;const o=e.button===0&&src(e);if(o)g={o:o.ivd,e:o,x:e.clientX,y:e.clientY}});
  addEventListener('pointermove',e=>{if(!g)return;if(!ui||!(e.buttons&1)){ivDown=false;return end()};if(!ivDrag){if(Math.hypot(e.clientX-g.x,e.clientY-g.y)<7)return;ivDrag=g.o;g.e.classList.add('held');ivTipOff();ghost=el('img');ghost.id='ghost';ghost.src=icons[g.o.img];document.body.append(ghost)}
    ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';const t=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('#bag [data-drop]');if(t!==over){un();if(t)(over=t).classList.add('over')}});
  addEventListener('pointerup',()=>{ivDown=false;const o=ivDrag,t=over;end();if(!o||!ui)return;ate=performance.now();if(t)ivLand(o,t);bagDirty=true});
  B.addEventListener('click',e=>{if(performance.now()-ate<80){e.stopPropagation();e.preventDefault()}},true);B.addEventListener('contextmenu',e=>e.preventDefault());
  B.addEventListener('dragstart',e=>e.preventDefault())}
function ivLand(o,t){const k=t.dataset.drop,L=ui.loot,mine=k==='pack'||k==='slot'||k==='you';
  if(k==='slot'&&(o.take||o.off))ivWant={k:o.img,n:t.ivn,t:performance.now()};
  if(o.take){if(mine)o.take()}else if(o.off){if(k!=='you')o.off()}
  else if(o.gun){if(k==='box')ivGun(o.gun,t.ivs.id);else if(k==='near'&&!L?.trade)ivGun(o.gun,L?.chest?'chest':'')}
  else if(o.it&&me.items.includes(o.it)){const it=o.it;if(k==='box')ivPut(it,t.ivs.id);else if(k==='you')ivMain(it);else if(k==='near')L?.chest?store1(it,it.n):L?.trade?ivMain(it):ivDrop(it,it.n);
    else if(k==='slot')ivMove(it,t.ivn)}}
const ivTipE=el('div');ivTipE.id='btip';ivTipE.hidden=true;document.body.append(ivTipE);function ivTipOff(){ivTipE.hidden=true}
$('bag').addEventListener('pointermove',e=>{const t=!ivDrag&&e.target.closest?.('[data-tip]');if(!t)return ivTipOff();txt(ivTipE,t.dataset.tip);ivTipE.hidden=false;ivTipE.style.left=Math.min(e.clientX+16,innerWidth-ivTipE.offsetWidth-6)+'px';ivTipE.style.top=e.clientY+20+'px'});
$('bag').addEventListener('pointerleave',ivTipOff);

// ---- hints under the crosshair: keys look like keys, and a percentage is a bar
function setTip(s,R){const t=$('tip'),rk=R?R.L.join('|')+R.i+R.up+R.down:'';if(t.k===s&&t.rk===rk)return;t.k=s;t.rk=rk;t.className=R?'many':'';const m=/ (\d+)%$/.exec(s),p=m?s.slice(0,m.index):s,out=[];let at=0;
  for(const q of p.matchAll(/(^|[.,] )([A-Z0-9])(?=: )|((?:[Hh]old|[Pp]ress) )([A-Z0-9])\b/g)){out.push(p.slice(at,q.index)+(q[1]||q[3]||''),el('kbd','',q[2]||q[4]));at=q.index+q[0].length+(q[2]?2:0)}
  {const r=p.slice(at);out.push(out.length===2&&!out[0]?cap1(r||' '):r)}if(m){const b=el('div','bar'),i=el('i');i.style.width=m[1]+'%';b.append(i);out.push(b)}
  // more than one thing in reach: a list, with what F does now among the others (choose.js)
  if(!R)return t.replaceChildren(...out);const row=(c,...q)=>{const d=el('div',c);d.append(...q);return d};
  t.replaceChildren(row('more',R.up?'…':'\u00a0'),...R.L.map((n,i)=>i===R.i?row('on',...out):row('',n)),row('more',R.down?'…':'\u00a0'),row('how',el('kbd','','Scroll'),'to choose'))}
// the weapons you carry, as pictures with their key
function drawSlots(){$('slots').replaceChildren(...WEP.map((w,i)=>{const e=el('span');if(i<10)e.append(el('b','',String((i+1)%10)));if(i){const m=el('img');m.alt=w.n;m.src=icons[WPK[i]];e.append(m)}else e.append(w.n);return e}))}
// the Esc menu: controls or settings
for(const[t,o]of[['ptk','pts'],['pts','ptk']])$(t).onclick=()=>{$(t).setAttribute('aria-selected',true);$(o).setAttribute('aria-selected',false);$('pkeys').hidden=t!=='ptk';$('psets').hidden=t==='ptk'};
