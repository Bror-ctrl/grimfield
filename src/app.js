// ---------- Grimfield as an installed app: the install button, full screen, updates and invite links ----------
// The other half is sw.js and manifest.webmanifest, next to index.html. early.p is set in page.html, because the browser can offer the install before this runs.
const appStart=matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches;
const showInstall=()=>$('app').hidden=appStart||!early.p;
early.on=showInstall;showInstall();
$('app').firstElementChild.onclick=async()=>{const p=early.p;if(!p)return;early.p=null;try{p.prompt();const r=await p.userChoice;if(r.outcome==='accepted')$('msg').textContent='Installed. You find Grimfield on your PC like any other app.'}catch{}showInstall()};
addEventListener('appinstalled',()=>{early.p=null;showInstall()});
// worlds and survivors live in the browser's storage: ask it never to clear them to make room
if(appStart)navigator.storage?.persist?.().catch(()=>{});

// full screen: on by default in the app, off in a browser tab. Esc is kept for the game's own menu there; holding Esc leaves full screen
let full=(save('full')??(appStart?'1':'0'))==='1';$('full').checked=full;
function goFull(){if(!full||document.fullscreenElement||!document.documentElement.requestFullscreen)return;
  document.documentElement.requestFullscreen({navigationUI:'hide'}).then(()=>navigator.keyboard?.lock?.(['Escape'])).catch(()=>{})}
$('full').onchange=e=>{full=e.target.checked;save('full',full?'1':'0');if(full)goFull();else if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})};
addEventListener('keydown',e=>{if(e.code==='Escape'&&!e.repeat&&!ui&&playing&&document.fullscreenElement&&document.pointerLockElement)document.exitPointerLock()});

// updates: every start gets the newest page (sw.js). If a newer one goes online while the menu is open, offer it, since friends need the same version
const pageAge=Date.parse(document.lastModified),online=location.protocol==='https:'||location.hostname==='localhost';let lookAt=0;
async function lookNew(){if(!online||mode!=='menu'||document.hidden||Date.now()-lookAt<60000)return;lookAt=Date.now();
  try{const r=await fetch(location.pathname,{method:'HEAD',cache:'no-cache'}),t=Date.parse(r.headers.get('last-modified'));if(r.ok&&t>pageAge+1000)$('newer').hidden=false}catch{}}
$('renew').onclick=()=>location.reload();
addEventListener('focus',lookNew);addEventListener('visibilitychange',lookNew);setInterval(lookNew,300000);
if(online&&navigator.serviceWorker)navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{});

// an invite link opened while the app is running lands here instead of restarting the game
window.launchQueue?.setConsumer(l=>{const c=(l.targetURL?new URL(l.targetURL).hash:'').slice(1).toUpperCase();if(!/^[A-Z]{5}$/.test(c))return;
  if(mode==='menu'){$('code').value=c;$('msg').textContent='Invited to room '+c+'. Type your name and press Join friends.'}else if(c!==net.code)$('pmsg').textContent='You have an invite to room '+c+'. Leave this game first, then join with that code.',$('code').value=c});
