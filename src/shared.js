// ---------- shared loot: everything that can be searched has one content, the same for the whole group ----------
// The host keeps it and decides. What one player takes is gone for everyone. Friends ask, and hold a copy of what the host has told them.
// ids: a number is a box, 'c12' a supply crate, 's12' a spot on the floor, 'z12' a body, 'a12' a dead animal, 'p12' a bush or mushroom
const bodyL=new Map(),wantL=new Set(),askedL=new Map(),dirtyL=new Set();let tookAt=0;       // bodyL: what is on the bodies, by zombie number
const LOOTID=/^[czasp]\d{1,9}$/,okLoot=id=>Number.isInteger(id)?id>=0&&id<boxes.length:typeof id==='string'&&LOOTID.test(id),numOf=id=>+String(id).slice(1);
const lootId=t=>t.rag?'z'+t.id:t.si!==undefined?'s'+t.si:t.burrow!==undefined||animals.get(t.id)===t?'a'+t.id:boxId(t);
const boxAt=id=>typeof id==='number'?boxes[id]:id[0]==='c'?crates.get(numOf(id)):null;
const lootList=id=>{const b=boxAt(id),n=numOf(id);return(b?b.items:id[0]==='z'?bodyL.get(n):id[0]==='a'?animals.get(n)?.loot:id[0]==='s'&&spots[n]?.it?[spots[n].it]:null)||null};
const stale=b=>!b.items||!b.at||Date.now()-b.at>REFILL,someNear=(b,r)=>everyone().some(p=>Math.hypot(p.x-b.x,p.z-b.z)<r);
// the smallest backpack in the group: nobody finds one that is no use to anyone
const groupCap=()=>Math.min(packRoom(me.wear),...[...mates.values()].map(m=>packRoom(m.wear)));
// is it known what is in there? If not, ask for it
function lootReady(id){const b=boxAt(id);if(net.host){hostLook(id,net.id);return true}if(b?!stale(b):lootList(id))return true;const n=performance.now();if(!(n-askedL.get(id)<1500)){askedL.set(id,n);wantL.add(id)}return false}
// the host makes sure that there is something to look at
function hostLook(id,by){const b=boxAt(id),n=numOf(id);if(!b&&by===net.id&&lootList(id))return;
  if(b){if(b.items&&b.rack&&stale(b)&&someNear(b,18))b.at=Date.now()-REFILL+6e4;                                 // shelves don't fill up in front of anybody
    if(stale(b)){b.items=dressBox(b,rollBox(b.k,groupCap()));b.at=Date.now()}else if(by===net.id)return}
  else if(id[0]==='z'){if(!bodyL.has(n)&&zeds.get(n)?.st===3)fell(zeds.get(n));if(!bodyL.has(n))bodyL.set(n,[])}
  else if(id[0]==='a'){const a=animals.get(n);if(a)carcassLoot(a,by===net.id?me.have[4]:mates.get(by)?.hv>>4&1,skLv(by,SKI.wild)>=5&&Math.random()<.5)}
  dirtyL.add(id)}
const lootIs=(id,L)=>{const b=boxAt(id),n=numOf(id);if(b)b.items=L;else if(id[0]==='z')bodyL.set(n,L);else if(id[0]==='a'){const a=animals.get(n);if(a){a.loot=L;a.done=!L.length}}else if(id[0]==='s'&&spots[n])stock(spots[n],L[0]||null)};
function keepBody(z){if(net.host&&!bodyL.has(z.id))bodyL.set(z.id,bodyLoot(z));if(bodyL.size>120)bodyL.delete(bodyL.keys().next().value)}
// something changed: redraw if it is on the screen, and close the screen if it is empty now
function lootNews(id){const L=ui?.loot;if(!L||L.id!==id)return;bagDirty=true;if(!lootList(id)?.length){if(performance.now()-tookAt>1500)log('The rest was taken');shutEmpty(id)}}
// what did not fit comes back a moment later, so a friend's screen waits for that
function shutEmpty(id){const go=()=>{if(ui?.loot?.id===id&&!lootList(id)?.length)closeBag()};net.host||performance.now()-tookAt>1500?go():setTimeout(go,350)}
function takeFrom(id,i){const it=lootList(id)?.[i];if(!it)return;tookAt=performance.now();bagDirty=true;if(net.host)return hostLoot(id,i,it.k,net.id);net.event({k:'lt',id,i,it:it.k});return it.n}
function takeEvery(id){const L=lootList(id);if(!L)return;tookAt=performance.now();if(!net.host){for(const it of L)net.event({k:'lt',id,i:0,it:it.k});return}
  for(let i=0;i<(lootList(id)||[]).length;)if(hostLoot(id,i,lootList(id)[i].k,net.id))i++}
// returns how many did not fit (only for the host's own player)
function hostLoot(id,i,k,by){const L=lootList(id);if(!L)return;if(L[i]?.k!==k)i=L.findIndex(q=>q.k===k);const it=L[i];if(!it)return;let left=0;
  if(by===net.id){left=receive(it);if(left){if(left<it.n){it.n=left;dirtyL.add(id)}return left}}else net.event({k:'lg',id,it},by);
  if(id[0]==='s'){stock(spots[numOf(id)],null);spots[numOf(id)].t=rand(200,360)}else{L.splice(i,1);lootIs(id,L)}
  dirtyL.add(id);if(by!==net.id)lootNews(id);return left}
function putInto(id,it){if(net.host)hostBack(id,it,net.id);else net.event({k:'lb',id,it})}
function hostBack(id,it,by){it=okItem(it);if(!it)return;const L=lootList(id),p=by===net.id?me:mates.get(by);
  if(id[0]==='s'){const s=spots[numOf(id)];if(s&&!s.it){stock(s,it);dirtyL.add(id);return}}
  else if(L&&L.length<20){const mx=ITEMS[it.k].max||1,q=!ITEMS[it.k].w&&!ITEMS[it.k].mg&&L.find(o=>o.k===it.k&&o.n+it.n<=mx);if(q)q.n+=it.n;else L.push(it);lootIs(id,L);dirtyL.add(id);lootNews(id);return}
  if(p)hostDrop(it,p.x,p.z)}
// berries and mushrooms
function hostPick(n,by){if(!plantsWild[n]||pickedNow(n))return;picked.set(n,Date.now());plantT=0;dirtyL.add('p'+n);const it={k:plantsWild[n].t==='berry'?'berries':'mush',n:1+(Math.random()<.5?1:0)};by===net.id?receive(it,true):net.event({k:'got',it},by)}
// a lock that gave way stays that way for everyone until the loot comes back
function unlock(b){b.un=Date.now();const id=boxId(b);net.host?dirtyL.add(id):net.event({k:'lu',id})}

// ---- over the network: [id, seconds since it was filled, items, seconds since it was unlocked] ----
const secs=t=>Math.max(0,Math.floor((Date.now()-t)/1000));
function packLoot(id){const b=boxAt(id);if(b)return[id,b.at?secs(b.at):-1,b.items||[],...(b.un?[secs(b.un)]:[])];return[id,id[0]==='p'?secs(picked.get(numOf(id))||0):0,lootList(id)||[]]}
function sendLoot(ids,to){let L=[],n=0;const go=()=>{if(L.length)net.event({k:'lc',L},to);L=[];n=0};for(const id of ids){const a=packLoot(id),s=JSON.stringify(a).length*1.1;if(n+s>9000)go();L.push(a);n+=s}go()}
const allLoot=()=>[...boxes.keys()].filter(i=>!stale(boxes[i])||boxes[i].un).concat([...crates.values()].filter(c=>c.items).map(c=>'c'+c.id),spots.filter(s=>s.it).map(s=>'s'+s.si),[...bodyL.keys()].map(i=>'z'+i),[...animals.values()].filter(a=>a.loot).map(a=>'a'+a.id),[...picked.keys()].filter(pickedNow).map(i=>'p'+i));
function takeLootNews(a){const id=a[0];if(!okLoot(id))return;const b=boxAt(id),n=numOf(id),age=clamp(F(a[1]),-1,1e8),L=okItems(a[2],24);askedL.delete(id);
  if(id[0]==='p'){if(plantsWild[n]){picked.set(n,Date.now()-age*1000);plantT=0}return}
  // things that are still there stay the same objects, so that they keep their places on the shelf
  const old=[...(lootList(id)||[])];for(let i=0;i<L.length;i++){const j=old.findIndex(q=>q.k===L[i].k&&q.n===L[i].n&&q.mag===L[i].mag&&q.m===L[i].m&&q.r===L[i].r);if(j>=0)L[i]=old.splice(j,1)[0]}
  if(b){b.at=age<0?0:Date.now()-age*1000;b.un=a[3]===undefined?0:Date.now()-clamp(F(a[3]),0,1e8)*1000}
  if(id[0]!=='s'||spots[n]?.it!==(L[0]||null))lootIs(id,b&&age<0?null:L);if(id[0]==='z'&&bodyL.size>120)bodyL.delete(bodyL.keys().next().value);lootNews(id)}
function lootTick(){if(net.host){if(!net.conns.size){dirtyL.clear();return}if(dirtyL.size){const L=[...dirtyL];dirtyL.clear();sendLoot(L)}}
  else if(wantL.size){net.event({k:'lq',L:[...wantL].slice(0,200)});wantL.clear()}}
function lootEvent(e,from){
  if(net.host){if(e.k==='la')sendLoot(allLoot(),from);else if(e.k==='lq'&&Array.isArray(e.L)){for(const id of e.L.slice(0,200))if(okLoot(id))hostLook(id,from)}
    else if(e.k==='lp')hostPick(e.i,from);else if(!okLoot(e.id))return;else if(e.k==='lt')hostLoot(e.id,F(e.i)|0,e.it,from);else if(e.k==='lb')hostBack(e.id,e.it,from);else if(e.k==='lu'){const b=boxAt(e.id);if(b){b.un=Date.now();dirtyL.add(e.id)}}}
  else if(e.k==='lc'&&Array.isArray(e.L)){for(const a of e.L)if(Array.isArray(a))takeLootNews(a)}
  else if(e.k==='lg'){const it=okItem(e.it);if(it&&okLoot(e.id)){const left=receive(it);if(left)putInto(e.id,{...it,n:left})}}}
// ---- with the world's save ----
const bxSave=()=>boxes.map((b,i)=>!stale(b)?b.un?[i,b.at,b.items,b.un]:[i,b.at,b.items]:b.un&&Date.now()-b.un<REFILL?[i,0,[],b.un]:0).filter(Boolean);
const okBx=a=>(Array.isArray(a)?a:[]).filter(q=>Array.isArray(q)&&boxes[q[0]]&&Number.isFinite(q[1])).map(q=>[q[0],q[1],okItems(q[2],20),clampN(q[3],0,1e14,0)]);
function bxLoad(L=[]){for(const b of boxes){b.items=null;b.at=0;b.un=0}for(const[i,at,it,un]of L)Object.assign(boxes[i],{at,items:at?it:null,un});bodyL.clear();wantL.clear();askedL.clear();dirtyL.clear()}
