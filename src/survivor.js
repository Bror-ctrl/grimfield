// ---------- your own survivor: starting background and the creator screen. How the look is built is in look.js ----------
// ---------- backgrounds: a small head start. Skill points survive death, the extra things come with every new life ----------
// xp: in the order of SKILLS (skills.js). 150 is level 2, 50 is level 1. fast: the skill that is learned a quarter faster
const bgXp=o=>SKN.map((_,i)=>o[i]||0);
const BGS={medic:{n:'Medic',t:'First aid level 2. Starts with 2 extra bandages and antibiotics.',xp:bgXp({[SKI.aid]:150}),fast:SKI.aid,kit:[['band',2],['pills',1]]},
  soldier:{n:'Soldier',t:'Shooting level 2. Starts with binoculars.',xp:bgXp({[SKI.shoot]:150}),fast:SKI.shoot,kit:[['binoc',1]]},
  lumber:{n:'Lumberjack',t:'Melee level 2. Starts with 4 wood, enough for a campfire.',xp:bgXp({[SKI.melee]:150}),fast:SKI.melee,kit:[['wood',4]]},
  hiker:{n:'Hiker',t:'Carrying level 2, Fitness level 1. Starts with extra water and a snack bar.',xp:bgXp({[SKI.carry]:150,[SKI.fit]:50}),fast:SKI.fit,kit:[['water',1],['bar',1]]},
  mechanic:{n:'Mechanic',t:'Repairs level 2. Starts with 5 scrap and a fuel can.',xp:bgXp({[SKI.fix]:150}),fast:SKI.fix,kit:[['scrap',5],['fuel',1]]},
  hunter:{n:'Hunter',t:'Outdoors level 2. Starts with a fishing rod.',xp:bgXp({[SKI.wild]:150}),fast:SKI.wild,kit:[['rod',1]]},
  burglar:{n:'Burglar',t:'Sneaking level 2. Starts with 2 safe keys.',xp:bgXp({[SKI.sneak]:150}),fast:SKI.sneak,kit:[['safekey',2]]}};
const okBg=k=>own2(BGS,k)?k:'';
{let o=null;try{o=JSON.parse(save('look')||'null')}catch{}me.lk=okLook(o?.lk);me.bg=okBg(o?.bg)}
function bgKit(){for(const[k,n]of BGS[me.bg]?.kit||[])give(k,n)}
function bgSkills(){BGS[me.bg]?.xp.forEach((x,i)=>me.xp[i]=Math.max(me.xp[i],x))}
const showLookButton=()=>{$('lookb').textContent=me.lk||hasChar()?'Change your survivor':'Make your survivor'};

// ---------- the creator: a screen on the menu, with the survivor standing in the world ----------
let creator=null;
const CRTABS=['Face','Hair','Clothes','Background'],CRX=-1.5,CRZ=13;
// someone who already has a background keeps it until they start over, so the head starts cannot be collected one by one
const bgLocked=()=>creator?.k==='edit'&&!!(hasChar()&&me.bg);
// o.k: 'edit' the survivor of the chosen world, 'world' makes a new world with a new survivor, 'join' makes a survivor for a friend's world (o.ok gets the name, or null)
function openCreator(o={k:'edit'}){if(mode!=='menu')return;if(creator){if(o.k!=='join')return;closeCreator(false)}const made=o.k!=='edit';creator={...o,lk:!made&&me.lk?[...me.lk]:randomLook(),old:!made&&!me.lk&&hasChar(),bg:made?'':me.bg,tab:'Face',x:CRX,z:CRZ,yaw:0,m:null,key:'',zoom:1};
  if(!made&&!me.lk&&!hasChar()){creator.lk=okLook([]);Object.assign(creator.lk,{[LI.skin]:2,[LI.hair]:4,[LI.hairc]:2,[LI.top]:1,[LI.topc]:6,[LI.pantc]:1,[LI.boots]:1})}
  const w=made?null:menuWorlds().find(w=>w.id===$('world').value&&readSlots()[w.id]?.own),n=clean($('name').value);$('crt').textContent=o.k==='world'?'New world':o.k==='join'?'New survivor':'Your survivor';
  $('crh').hidden=o.k!=='join';$('crh').textContent=o.k==='join'?'You are new in '+o.w+'. Your other survivors stay in their own worlds.':'';
  $('crwl').hidden=!w&&o.k!=='world';$('crw').value=w?worldName(w):o.k==='world'?freeTitle(n):'';$('crnl').hidden=!made;$('crn').value=$('name').value.trim()?n:'';$('crok').textContent=o.k==='world'?'Create world':o.k==='join'?'Join':'Done';
  $('menu').hidden=true;$('creator').hidden=false;drawCreator();dressPreview()}
const freeTitle=n=>{const has=new Set(menuWorlds().map(worldName)),t=n+'’s world';let s=t;for(let i=2;has.has(s);i++)s=t+' '+i;return s};
function closeCreator(keep){if(!creator)return;const{k,id,ok}=creator,lk=creator.old?null:creator.lk,bg=creator.bg,n=clean($('crn').value),ti=titleOf($('crw').value);let show=null;
  if(keep&&k==='edit'){me.lk=lk;if(!bgLocked())me.bg=bg;keepLook();if(readSlots()[sid])setSlot(sid,{lk:me.lk,bg:me.bg});
    if(!$('crwl').hidden&&ti){const L=worlds(),w=L.find(w=>w.id===sid);if(!w||ti!==worldName(w)){if(w){w.ti=ti;putWorlds(L)}setSlot(sid,{ti})}}show=sid}
  else if(keep){if(k==='world'){show=newId();setSlot(show,{lk,bg,n,ti:ti||freeTitle(n),nw:1,own:1})}else setSlot(id,{lk,bg,n})}
  dropPreview();creator=null;$('creator').hidden=true;if(mode==='menu'){$('menu').hidden=false;if(show)showWorlds(show);else showLookButton();if(k==='world'&&keep)$('msg').textContent='Your new world is ready. Press Host a game or Play alone.'}ok?.(keep?n:null)}
function dropPreview(){const m=creator.m;if(!m)return;scene.remove(m.g);m.skin.skeleton.dispose();m.skin.geometry.dispose();bodyCache.delete(creator.key);creator.m=null}
function dressPreview(){const o=creator.old?oldLook(0):lookBody(creator.lk),key=JSON.stringify(o);if(key===creator.key&&creator.m)return;dropPreview();bodyCache.delete(key);
  creator.key=key;const m=creator.m=human(o);m.g.position.set(CRX,floorAt(CRX,CRZ),CRZ);scene.add(m.g)}
function creatorView(dt){const m=creator.m;if(!m)return;walk(m,0,dt);m.R.rotation.z-=.06;m.L.rotation.z+=.06;m.g.rotation.y=creator.yaw;
  const close=creator.tab==='Face'||creator.tab==='Hair';creator.zoom=lerp(creator.zoom,close?0:1,1-Math.exp(-dt*7));
  const k=creator.zoom,gy=m.g.position.y,d=lerp(1.25,3.1,k),y=gy+lerp(1.67,1.15,k),wide=innerWidth>800;
  // the panel is on the left, so look a little to the left of the survivor to stand them in the open half
  const off=wide?Math.min(d*.3,d*.18*innerWidth/innerHeight):0;cam.position.set(CRX-off,y+lerp(.02,.25,k),CRZ+d);cam.lookAt(CRX-off,y-lerp(.02,.1,k),CRZ);
  if(Math.abs(cam.fov-38)>.1){cam.fov=38;cam.updateProjectionMatrix()}torch.intensity=0;sky.position.copy(cam.position)}
function drawCreator(){const C=creator;
  $('crtabs').replaceChildren(...CRTABS.map(t=>{const b=btn(t,()=>{C.tab=t;drawCreator()});b.setAttribute('role','tab');b.setAttribute('aria-selected',t===C.tab);return b}));
  const set=(i,v)=>{C.old=false;C.lk[i]=v;drawCreator();dressPreview()};
  if(C.tab==='Background'){const lock=bgLocked();$('crbody').replaceChildren(...['',...Object.keys(BGS)].map(k=>{const B=BGS[k],b=btn(B?B.n:'No background',()=>{C.bg=k;drawCreator()},lock&&k!==C.bg);b.className='bgo';b.setAttribute('aria-pressed',k===C.bg);b.append(el('span','',B?B.t+' Learns '+SKN[B.fast].toLowerCase()+' faster.':'Two bandages, beans and water.'));return b}),el('p','hint',lock?'Your survivor keeps this background. Start over to pick another.':'You keep your background until you start over.'))}
  else $('crbody').replaceChildren(...LOOKF.map((f,i)=>{if(f[2]!==C.tab||f[0]==='pack'||(f[0]==='headc'&&!C.lk[LI.head]))return null;const d=el('div','opt'),v=C.lk[i],n=f[3].length;d.append(el('span','',f[1]));
    if(f[3][0][0]==='#'){const s=el('div','sw');f[3].forEach((c,k)=>{const b=btn('',()=>set(i,k));b.style.background=c;b.setAttribute('aria-label',f[1]+' '+(k+1));b.setAttribute('aria-pressed',!C.old&&k===v);s.append(b)});d.append(s)}
    else{const a=btn('◀',()=>set(i,(v+n-1)%n)),z=btn('▶',()=>set(i,(v+1)%n));a.setAttribute('aria-label','Previous '+f[1]);z.setAttribute('aria-label','Next '+f[1]);d.append(a,el('b','',C.old?'Old look':f[3][v]),z)}return d}).filter(Boolean));
  $('crold').hidden=C.k!=='edit'?!me.lk:!hasChar();$('crold').textContent=C.k!=='edit'?'Same look':'Old look'}
$('lookb').onclick=()=>{wake();openCreator()};$('crok').onclick=()=>closeCreator(true);$('crno').onclick=()=>closeCreator(false);
$('crrand').onclick=()=>{creator.old=false;creator.lk=randomLook();drawCreator();dressPreview()};$('crold').onclick=()=>{if(creator.k==='edit')creator.old=true;else{creator.old=false;creator.lk=[...me.lk]}drawCreator();dressPreview()};
{let from=null;$('c').addEventListener('pointerdown',e=>{if(creator)from=e.clientX});addEventListener('pointermove',e=>{if(creator&&from!==null){creator.yaw+=(e.clientX-from)*.012;from=e.clientX}});addEventListener('pointerup',()=>from=null)}
