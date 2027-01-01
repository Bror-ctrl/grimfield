// ---------- your own survivor: starting background and the creator screen. How the look is built is in look.js ----------
// ---------- backgrounds: a small head start. Skill points survive death, the extra things come with every new life ----------
// xp: Shooting, Melee, Carrying, First aid. 150 is level 2, 50 is level 1
const BGS={medic:{n:'Medic',t:'First aid level 2. Starts with 2 extra bandages and antibiotics.',xp:[0,0,0,150],kit:[['band',2],['pills',1]]},
  soldier:{n:'Soldier',t:'Shooting level 2. Starts with 24 extra pistol rounds.',xp:[150,0,0,0],kit:[['am9',24]]},
  lumber:{n:'Lumberjack',t:'Melee level 2. Starts with 4 wood, enough for a campfire.',xp:[0,150,0,0],kit:[['wood',4]]},
  hiker:{n:'Hiker',t:'Carrying level 2. Starts with extra water and a snack bar.',xp:[0,0,150,0],kit:[['water',1],['bar',1]]},
  mechanic:{n:'Mechanic',t:'Melee and Carrying level 1. Starts with 5 scrap and a fuel can.',xp:[0,50,50,0],kit:[['scrap',5],['fuel',1]]}};
const okBg=k=>own2(BGS,k)?k:'';
function loadLook(o){me.lk=okLook(o?.lk);me.bg=okBg(o?.bg);save('look',JSON.stringify({lk:me.lk,bg:me.bg}))}
{let o=null;try{o=JSON.parse(save('look')||'null')}catch{}me.lk=okLook(o?.lk);me.bg=okBg(o?.bg)}
function bgKit(){for(const[k,n]of BGS[me.bg]?.kit||[])give(k,n)}
function bgSkills(){BGS[me.bg]?.xp.forEach((x,i)=>me.xp[i]=Math.max(me.xp[i],x))}
const showLookButton=()=>{$('lookb').textContent=me.lk||save('char')?'Change your survivor':'Make your survivor'};

// ---------- the creator: a screen on the menu, with the survivor standing in the world ----------
let creator=null;
const CRTABS=['Face','Hair','Clothes','Background'],CRX=-1.5,CRZ=13;
// someone who already has a background keeps it until they start over, so the head starts cannot be collected one by one
const bgLocked=()=>!!(save('char')&&me.bg);
function openCreator(){if(mode!=='menu'||creator)return;creator={lk:me.lk?[...me.lk]:randomLook(),old:!me.lk&&!!save('char'),bg:me.bg,tab:'Face',x:CRX,z:CRZ,yaw:0,m:null,key:'',zoom:1};
  if(!me.lk&&!save('char')){creator.lk=okLook([]);Object.assign(creator.lk,{[LI.skin]:2,[LI.hair]:4,[LI.hairc]:2,[LI.top]:1,[LI.topc]:6,[LI.pantc]:1,[LI.boots]:1})}
  $('menu').hidden=true;$('creator').hidden=false;drawCreator();dressPreview()}
function closeCreator(keep){if(!creator)return;if(keep){me.lk=creator.old?null:creator.lk;if(!bgLocked())me.bg=creator.bg;save('look',JSON.stringify({lk:me.lk,bg:me.bg}))}
  dropPreview();creator=null;$('creator').hidden=true;if(mode==='menu'){$('menu').hidden=false;showLookButton()}}
function dropPreview(){const m=creator.m;if(!m)return;scene.remove(m.g);m.skin.skeleton.dispose();m.skin.geometry.dispose();bodyCache.delete(creator.key);creator.m=null}
function dressPreview(){const o=creator.old?{...PLOOK[0],seed:11,gear:'#5a5138',strap:'#3a3527',boot:'#4a3625'}:lookBody(creator.lk),key=JSON.stringify(o);if(key===creator.key&&creator.m)return;dropPreview();bodyCache.delete(key);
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
  if(C.tab==='Background'){const lock=bgLocked();$('crbody').replaceChildren(...['',...Object.keys(BGS)].map(k=>{const B=BGS[k],b=btn(B?B.n:'No background',()=>{C.bg=k;drawCreator()},lock&&k!==C.bg);b.className='bgo';b.setAttribute('aria-pressed',k===C.bg);b.append(el('span','',B?B.t:'The same start as before.'));return b}),el('p','hint',lock?'Your survivor keeps this background. Start over to pick another.':'You keep your background until you start over.'))}
  else $('crbody').replaceChildren(...LOOKF.map((f,i)=>{if(f[2]!==C.tab||(f[0]==='headc'&&!C.lk[LI.head]))return null;const d=el('div','opt'),v=C.lk[i],n=f[3].length;d.append(el('span','',f[1]));
    if(f[3][0][0]==='#'){const s=el('div','sw');f[3].forEach((c,k)=>{const b=btn('',()=>set(i,k));b.style.background=c;b.setAttribute('aria-label',f[1]+' '+(k+1));b.setAttribute('aria-pressed',!C.old&&k===v);s.append(b)});d.append(s)}
    else{const a=btn('◀',()=>set(i,(v+n-1)%n)),z=btn('▶',()=>set(i,(v+1)%n));a.setAttribute('aria-label','Previous '+f[1]);z.setAttribute('aria-label','Next '+f[1]);d.append(a,el('b','',C.old?'Old look':f[3][v]),z)}return d}).filter(Boolean));
  $('crold').hidden=!save('char')}
$('lookb').onclick=()=>{wake();openCreator()};$('crok').onclick=()=>closeCreator(true);$('crno').onclick=()=>closeCreator(false);
$('crrand').onclick=()=>{creator.old=false;creator.lk=randomLook();drawCreator();dressPreview()};$('crold').onclick=()=>{creator.old=true;drawCreator();dressPreview()};
{let from=null;$('c').addEventListener('pointerdown',e=>{if(creator)from=e.clientX});addEventListener('pointermove',e=>{if(creator&&from!==null){creator.yaw+=(e.clientX-from)*.012;from=e.clientX}});addEventListener('pointerup',()=>from=null)}
