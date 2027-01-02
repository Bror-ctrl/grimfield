// ---------- playing together: pings, emotes and voice chat ----------
// Included at the end of game.js (//#include). It changes no other code: it wraps net.on.event and gesturePose, and adds its own screen parts.
const TG={pings:new Map(),links:new Map(),muted:new Set(),mic:null,on:false,held:false,asking:false,wheel:0,silent:null,bus:null,own:null,cur:{x:0,y:0},
  mode:save('voicemode')==='ptt'?'ptt':'open',vol:clamp(+(save('voicevol')??1)||0,0,2),everywhere:save('voiceall')==='1',pingAt:0};
const together=()=>mode!=='menu'&&mode!=='solo';

{const s=el('style','',`
.pg{position:fixed;transform:translate(-50%,-100%);pointer-events:none;text-align:center;font-weight:700;font-size:16px;line-height:1.1;white-space:nowrap;text-shadow:0 1px 3px #000c}
.pg i{display:block;width:14px;height:14px;margin:3px auto 0;transform:rotate(45deg);border:2px solid #141815;background:currentColor}
.talk{position:fixed;transform:translate(-50%,-100%);pointer-events:none;font-size:18px}
#micbox{position:fixed;left:18px;bottom:128px;pointer-events:none;font-weight:700;font-size:17px;background:#000a;border-radius:4px;padding:5px 10px;border:2px solid #0000}
#micbox.live{background:#a3200fee;border-color:#ffd9d0}
#micbox u{display:block;height:4px;background:#0008;margin-top:3px;text-decoration:none}#micbox u i{display:block;height:100%;background:#fff}
#emotes{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);display:flex;flex-wrap:wrap;justify-content:center;gap:6px;width:min(640px,94vw);pointer-events:none;font-weight:700}
#emotes span{background:#1d2420ee;border-radius:4px;padding:6px 12px}
#mapcur{position:fixed;width:18px;height:18px;margin:-9px;border:3px solid #fff;border-radius:50%;box-shadow:0 0 0 2px #000;pointer-events:none;z-index:5}
#vbox{border-top:1px solid #3c463f;margin-top:8px;padding-top:12px}#vbox h3{margin:0 0 8px;font-size:22px}#vbox p{font-size:16px;margin:0 0 10px;color:#cdd4cc}
#vbox .row{align-items:center}#vbox .row span{font-size:17px;font-weight:600}#vbox button{min-height:38px;font-size:16px}`);document.head.append(s)}
const micBox=el('div'),emoteBox=el('div'),mapCur=el('div'),pingBox=el('div');
micBox.id='micbox';emoteBox.id='emotes';mapCur.id='mapcur';micBox.hidden=emoteBox.hidden=mapCur.hidden=true;document.body.append(pingBox,micBox,emoteBox,mapCur);

// ----- pings -----
const PINGC={person:'#e8dcb8',zed:'#ff6a4a',bandit:'#ff6a4a',item:'#ffd24a',box:'#ffd24a',car:'#9fd0e6',friend:'#b9d6a4',here:'#ffffff'},PINGT=15000;
const pingText=p=>p.w==='zed'?'Zombie':p.w==='bandit'?'Bandit':p.w==='person'?'Survivor':p.w==='item'?(Object.hasOwn(ITEMS,p.n)?ITEMS[p.n].n:'Loot'):p.w==='box'?(Object.hasOwn(BOXN,p.n)?p.n==='gas'?'Gas pump':'Search: '+BOXN[p.n]:'Search this'):p.w==='car'?'Car':p.w==='friend'?'Help here':'Here';
SFX.ping=[{len:.3,v:.6},(q,t)=>{os(q,t,.22,.12,880);os(q,t+.09,.22,.18,1320)}];
function showPing(from,e){const mate=mates.get(from),mine=from===net.id,c=mine?net.slot:mate?.c??0,w=Object.hasOwn(PINGC,e.w)?e.w:'here';
  const p={from,x:clamp(F(e.x),-HALF,HALF),y:clamp(F(e.y),-10,80),z:clamp(F(e.z),-HALF,HALF),w,n:String(e.n||''),zed:e.i,who:mine?name:mate?.n||'Friend',c,until:performance.now()+PINGT};
  pingOff(from);p.e=el('div','pg');p.t=el('div');p.d=el('i');p.e.append(p.t,p.d);p.e.style.color=PINGC[w];p.d.style.background=PCOL[c];pingBox.append(p.e);TG.pings.set(from,p);
  marks.set('ping'+from,{x:p.x,z:p.z,n:(mine?'':p.who+': ')+pingText(p),c:PCOL[c]});mapDraw=0;sfx('ping');if(!mine)log(p.who+': '+pingText(p))}
function pingOff(id){const p=TG.pings.get(id);if(!p)return;p.e.remove();TG.pings.delete(id);marks.delete('ping'+id);mapDraw=0}
function sendPing(e){const now=performance.now();if(now<TG.pingAt)return;TG.pingAt=now+600;e.k='ping';if(canEmote())gesture('em_point');showPing(net.id,e);if(together())net.event(e)}
// what the crosshair is on
function aimPing(){
  const o=cam.position,d=cam.getWorldDirection(v3(0,0,0)),wall=ray(o.x,o.y,o.z,d.x,d.y,d.z,250);
  const skip=Math.hypot(me.x-o.x,me.y+1.4-o.y,me.z-o.z);     // nothing between the camera and my own back
  let best=wall+.6,hit=null;
  const see=(x,y,z,r,e)=>{const t=(x-o.x)*d.x+(y-o.y)*d.y+(z-o.z)*d.z;if(t<skip||t>best)return;if(Math.hypot(o.x+d.x*t-x,o.y+d.y*t-y,o.z+d.z*t-z)<r+t*.008){best=t;hit=e}};
  for(const z of zeds.values())if(z.st!==3){const y=Math.max(z.y,floorAt(z.x,z.z));for(const h of[.5,1.1,1.6])see(z.x,y+h,z.z,.45,{w:TYPES[z.t].own?'person':TYPES[z.t].gun?'bandit':'zed',x:z.x,y:y+2,z:z.z,i:z.id})}
  for(const q of drops.values())see(q.x,q.y+.1,q.z,.45,{w:'item',n:q.it.k,x:q.x,y:q.y+.4,z:q.z});
  for(const c of cars)see(c.x,c.y+.9,c.z,1.4,{w:'car',x:c.x,y:c.y+2,z:c.z});
  for(const m of mates.values())if(m.st===1)see(m.x,m.y+.5,m.z,.9,{w:'friend',x:m.x,y:m.y+1.2,z:m.z});
  if(hit)return hit;
  if(wall>=250)return{w:'here',x:o.x+d.x*120,y:o.y+d.y*120,z:o.z+d.z*120};
  const x=o.x+d.x*wall,y=o.y+d.y*wall,z=o.z+d.z*wall;
  let box=null,bd=.7;for(const b of boxes){const q=Math.hypot(Math.max(0,Math.abs(x-b.x)-b.hw),Math.max(0,Math.abs(z-b.z)-b.hd));if(q<bd&&Math.abs(y-(b.up??floorAt(b.x,b.z))-.8)<1.6){bd=q;box=b}}
  return box?{w:'box',n:box.k==='trunk'&&box.rack?'storage':box.k,x:box.x,y:y+.3,z:box.z}:{w:'here',x,y,z}}
function mapPing(cx,cy){const r=mapC.getBoundingClientRect(),x=(cx-r.left)/r.width*HALF*2-HALF,z=(cy-r.top)/r.height*HALF*2-HALF;if(Math.abs(x)>HALF||Math.abs(z)>HALF)return;sendPing({w:'here',x,y:height(x,z)+1,z})}
function drawPings(now){
  for(const[id,p]of TG.pings){
    if(now>p.until||(id!==net.id&&!mates.has(id))){pingOff(id);continue}
    if(p.zed!==undefined){const z=zeds.get(p.zed);if(z&&z.st!==3){p.x=z.x;p.z=z.z;p.y=Math.max(z.y,floorAt(z.x,z.z))+2;const q=marks.get('ping'+id);if(q){q.x=p.x;q.z=p.z}}}
    const a=v3(p.x,p.y,p.z).applyMatrix4(cam.matrixWorldInverse),behind=a.z>0;a.applyMatrix4(cam.projectionMatrix);
    let x=a.x,y=a.y;if(behind){x=-x;y=-y;const k=1/Math.max(.001,Math.max(Math.abs(x),Math.abs(y)));x*=k;y*=k}
    p.e.style.left=clamp((x*.5+.5)*innerWidth,60,innerWidth-60)+'px';p.e.style.top=clamp((-y*.5+.5)*innerHeight,80,innerHeight-110)+'px';p.e.style.opacity=Math.min(1,(p.until-now)/1500);
    txt(p.t,(id===net.id?'':p.who+': ')+pingText(p)+' '+Math.round(Math.hypot(p.x-me.x,p.z-me.z))+' m')}
  pingBox.hidden=!playing||!!ui||mapOn||!$('pause').hidden}

// ----- emotes -----
const EMOTES=[['wave','Wave',2.4],['point','Point',1.8],['come','Come here',2.4],['thumb','Well done',1.8],['cheer','Cheer',2.4],['sit','Sit down',600],['dance','Dance',8]];
for(const[k,,s]of EMOTES)GEST['em_'+k]=s;
const gesturePose0=gesturePose;
gesturePose=function(m,k,p,t,v){
  if(!k.startsWith('em_'))return gesturePose0(m,k,p,t,v);
  if(v>.6){m.a.g='';return}                                     // walking off ends it
  const e=k.slice(3),T=GEST[k],s=p*T,w=ease(0,.3,s)*(1-ease(T-.35,T,s)),h=(S,x,y,z)=>{const o=S==='R'?-.24:.24;hand(m,S,V(lerp(o,x,w),lerp(-.06,y,w),lerp(.05,z,w)))};
  hideArms(m);
  if(e==='wave'){m.head.rotation.z=.08*w;h('R',-.4+Math.sin(t*9)*.11*w,.8,.14)}
  if(e==='point'){m.up.rotation.y-=.14*w;h('R',-.16,.46,.66)}
  if(e==='come'){m.head.rotation.x=.06*w;const a=Math.sin(t*8)*.5+.5;h('R',-.24,.34+a*.28,.52-a*.34)}
  if(e==='thumb'){m.head.rotation.x=Math.sin(s*7)*.12*w;h('R',-.14,.42,.46);m.Rh.rotation.set(-1.5*w,0,0)}
  if(e==='cheer'){const a=Math.abs(Math.sin(t*7));h('R',-.34,.82+a*.14,.08);h('L',.34,.82+a*.14,.08);m.hips.position.y+=a*.05*w;m.head.rotation.x=-.2*w}
  if(e==='sit'){const q=ease(0,.7,s);m.hips.position.y-=.72*q;for(const S of['R','L']){m['L'+S].rotation.x-=1.5*q;m['L'+S].rotation.z+=(S==='R'?-.14:.14)*q;m['L'+S+'k'].rotation.x+=1.05*q}
    m.up.rotation.x-=.06*q;m.head.rotation.y+=Math.sin(t*.5)*.4*q;hand(m,'R',V(-.17,lerp(-.06,.08,q),lerp(.05,.36,q)));hand(m,'L',V(.17,lerp(-.06,.08,q),lerp(.05,.36,q)))}
  if(e==='dance'){const a=Math.sin(t*7),b=Math.abs(Math.sin(t*7));m.hips.position.y-=b*.09*w;m.hips.position.x+=a*.09*w;m.up.rotation.y+=a*.35*w;m.up.rotation.z-=a*.14*w;m.head.rotation.z=a*.15*w;
    m.LR.rotation.x-=b*.3*w;m.LRk.rotation.x+=b*.55*w;m.LL.rotation.x-=b*.3*w;m.LLk.rotation.x+=b*.55*w;h('R',-.3,.4+a*.26,.28);h('L',.3,.4-a*.26,.28)}};
const canEmote=()=>playing&&!ui&&!me.st&&!me.bed&&!(me.car>=0)&&!me.use&&!me.heal&&!me.re;
// nine on a page. Y turns the page, and after the last one it closes the list
let emPage=0;
function wheel(v){TG.wheel=v?performance.now()+6000:0;emoteBox.hidden=!v;if(!v){emPage=0;return}const n=Math.ceil(EMOTES.length/9);
  emoteBox.replaceChildren(...EMOTES.slice(emPage*9,emPage*9+9).map(([,n],i)=>el('span','',(i+1)+'  '+n)),el('span','','Y  '+(emPage<n-1?'More':'Close')))}
const emoting=()=>!!me.gk?.startsWith('em_');
const stopEmote=()=>{if(emoting())gesture('')};

// ----- voice: every player is connected straight to every other one; the host carries no sound -----
const pid=id=>id==='host'?PFX+net.code:id,mateOf=peer=>peer===PFX+net.code?'host':peer;
const silentTrack=()=>{TG.silent??=ac.createMediaStreamDestination().stream;return TG.silent.getAudioTracks()[0]};
const myTrack=()=>TG.mic?.getAudioTracks()[0]||silentTrack();
const sending=()=>!!TG.mic&&(TG.radio||(TG.mode==='ptt'?TG.held:TG.on));
function feedMic(l){const s=l.call?.peerConnection?.getSenders().find(q=>q.track?.kind==='audio'||q===l.sender);if(!s)return;l.sender=s;const t=myTrack();if(s.track!==t)s.replaceTrack(t).catch(()=>{})}
function meter(a){if(!a)return 0;a.getByteTimeDomainData(a.buf);let s=0;for(const v of a.buf)s+=(v-128)*(v-128);return Math.sqrt(s/a.buf.length)/128}
const analyser=src=>{const a=ac.createAnalyser();a.fftSize=512;a.buf=new Uint8Array(512);src.connect(a);return a};
async function micStart(radio){       // radio: turned on by the walkie-talkie (walkie.js), so it is only live while that is held
  if(TG.mic||TG.asking)return;if(!together()){log('Voice chat is for games with friends');return}
  if(!navigator.mediaDevices?.getUserMedia){micSay('This browser cannot use a microphone.');return}
  wake();TG.asking=true;micSay('');
  try{const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
    if(!together()){for(const t of s.getTracks())t.stop();return}
    TG.mic=s;TG.on=!radio;TG.own=analyser(ac.createMediaStreamSource(s));s.getAudioTracks()[0].onended=micStop;
    log(radio?'Microphone ready: hold U to talk on the walkie-talkie':TG.mode==='ptt'?'Microphone ready: hold N to talk':'Microphone on: N mutes it')}
  catch(e){micSay(e?.name==='NotFoundError'?'No microphone found. You can still hear your friends.':'The microphone is not allowed. You can still hear your friends.')}
  finally{TG.asking=false;apply()}}
function micStop(){for(const t of TG.mic?.getTracks()||[])t.stop();TG.mic=null;TG.own=null;TG.on=TG.held=false;apply()}
function apply(){if(TG.mic)TG.mic.getAudioTracks()[0].enabled=sending();for(const l of TG.links.values())feedMic(l);voiceUI()}
function micSay(s){vmsg.textContent=s;if(s)log(s)}
function unlink(id){const l=TG.links.get(id);if(!l)return;TG.links.delete(id);l.tag?.remove();l.audio&&(l.audio.srcObject=null);for(const n of l.nodes||[])n.disconnect();try{l.call?.close()}catch{}}
function hook(id,l,call){
  l.call=call;
  call.on('stream',s=>{if(TG.links.get(id)!==l||l.nodes)return;
    // Chrome only delivers a friend's sound to the audio graph while an audio element is also playing it
    l.audio=new Audio();l.audio.muted=true;l.audio.srcObject=s;l.audio.play().catch(()=>{});
    const src=ac.createMediaStreamSource(s),lp=filtN('lowpass',18000),g=gainN(0),pan=ac.createStereoPanner();src.connect(lp).connect(g).connect(pan).connect(TG.bus);
    l.an=analyser(src);l.lp=lp;l.g=g;l.pan=pan;l.nodes=[src,lp,g,pan,l.an]});
  call.on('close',()=>{if(TG.links.get(id)===l)unlink(id)});call.on('error',()=>{if(TG.links.get(id)===l)unlink(id)})}
let heard=null;
function listen(peer){peer.on('call',call=>{const id=mateOf(call.peer);
  if(peer!==net.peer||!ac||!(net.host?net.conns.has(call.peer):mates.has(id)))return call.close();     // only people in this game
  unlink(id);const l={at:performance.now()};TG.links.set(id,l);hook(id,l,call);call.answer(new MediaStream([myTrack()]));feedMic(l)})}
function voiceTick(){
  if(!together()){if(TG.mic&&mode!=='solo')micStop();for(const id of[...TG.links.keys()])unlink(id);for(const id of[...TG.pings.keys()])if(mode==='menu')pingOff(id);return}
  const peer=net.peer;if(!peer?.id||!ac)return;if(heard!==peer){heard=peer;for(const id of[...TG.links.keys()])unlink(id);listen(peer)}
  if(!TG.bus){TG.bus=gainN(TG.vol,ac.destination)}
  const now=performance.now();
  for(const id of TG.links.keys())if(!mates.has(id))unlink(id);
  for(const id of mates.keys()){const other=pid(id);let l=TG.links.get(id);
    const pc=l?.call?.peerConnection;if(l&&(pc?.connectionState==='failed'||(!l.nodes&&now-l.at>6000))){unlink(id);TG.failed??=new Set();TG.failed.add(id);l=null}
    if(l){if(l.nodes)TG.failed?.delete(id);feedMic(l);continue}
    if(peer.id>other){l={at:now};TG.links.set(id,l);const call=peer.call(other,new MediaStream([myTrack()]));if(call)hook(id,l,call);else TG.links.delete(id)}}
  voiceUI()}
// quieter with distance: all of it within 5 m, nothing past 45 m, muffled through walls
function placePing(now){
  if(!ac)return;
  for(const[id,l]of TG.links){const m=mates.get(id);if(!l.g||!m)continue;
    const dx=m.x-me.x,dz=m.z-me.z,d=Math.hypot(dx,dz),s=Math.sin(me.yaw),c=Math.cos(me.yaw),h=d||1;
    const all=TG.everywhere&&!onAir(m);let v=all?1:Math.pow(clamp(1-(d-5)/40,0,1),1.6),lp=18000,pan=clamp((-dx*c+dz*s)/h*.7*Math.min(1,d/3),-1,1);
    if(!all&&d>3&&v>0){const dy=m.y-me.y,D=Math.hypot(d,dy);if(ray(me.x,me.y+1.5,me.z,dx/D,dy/D,dz/D,D-.6,false)<D-.9){v*=.55;lp=900}}
    if(TG.muted.has(m.n))v=0;l.level=v;
    const t=ac.currentTime;l.g.gain.setTargetAtTime(v,t,.08);l.lp.frequency.setTargetAtTime(lp,t,.08);l.pan.pan.setTargetAtTime(pan,t,.08)}}
function talkers(){
  for(const[id,l]of TG.links){const m=mates.get(id);if(!m)continue;const talking=!!l.an&&meter(l.an)>.025&&l.level>.01;if(talking)l.talkT=performance.now();
    const show=performance.now()-(l.talkT??-1e9)<350&&playing&&!ui&&!mapOn;
    if(!show){if(l.tag)l.tag.hidden=true;continue}
    if(!l.tag){l.tag=el('div','talk','\u{1F50A}');document.body.append(l.tag)}
    const a=v3(m.x,m.y+(m.st?1.4:2.45),m.z).project(cam);l.tag.hidden=a.z>1||Math.abs(a.x)>1||Math.abs(a.y)>1;l.tag.style.left=(a.x*.5+.5)*innerWidth+'px';l.tag.style.top=(-a.y*.5+.5)*innerHeight+'px'}}
const micText=el('span'),micBar=el('u'),micFill=el('i');micBar.append(micFill);micBox.append(micText,micBar);
function micHud(){
  micBox.hidden=!TG.mic||mode==='menu';if(micBox.hidden)return;
  const live=sending();micBox.className=live?'live':'';txt(micText,live?'\u25CF MIC LIVE'+(TG.mode==='open'?' (N: mute)':''):TG.mode==='ptt'?'Hold N to talk':'Mic muted (N)');
  micFill.style.width=live?Math.min(100,meter(TG.own)*500)+'%':'0'}

// ----- the menu -----
const vbox=el('div'),vmsg=el('p'),vmic=btn('',()=>TG.mic?micStop():micStart()),vmode=el('select'),vlist=el('div'),vvol=el('input'),vall=el('input');vbox.id='vbox';vbox.hidden=true;vmsg.setAttribute('role','status');
for(const[v,n]of[['open','Open mic (N mutes)'],['ptt','Push to talk (hold N)']]){const o=el('option','',n);o.value=v;vmode.append(o)}vmode.value=TG.mode;vmode.setAttribute('aria-label','How the microphone works');
vmode.onchange=()=>{TG.mode=vmode.value;TG.held=false;save('voicemode',TG.mode);apply()};
vvol.type='range';vvol.min=0;vvol.max=2;vvol.step=.05;vvol.value=TG.vol;vvol.oninput=()=>{TG.vol=+vvol.value;save('voicevol',TG.vol);if(TG.bus)TG.bus.gain.value=TG.vol};
vall.type='checkbox';vall.checked=TG.everywhere;vall.onchange=()=>{TG.everywhere=vall.checked;save('voiceall',TG.everywhere?'1':'0')};
{const row=el('div','row'),a=el('label','','Voice volume'),b=el('label');a.append(vvol);b.append(vall,document.createTextNode(' Hear friends at any distance'));row.append(vmic,vmode);
  vbox.append(el('h3','','Voice chat'),el('p','','Your microphone is off until you turn it on. Friends get quieter the further away they are. With a walkie-talkie each, hold U to talk at any distance. Headphones stop echo.'),row,vmsg,vlist,a,b);
  $('psets').append(vbox)}
let vkey='';
function voiceUI(){
  vbox.hidden=!together();txt(vmic,TG.mic?'Turn microphone off':'Turn microphone on');
  const key=JSON.stringify([...mates].map(([id,m])=>[id,m.n,TG.muted.has(m.n),!!TG.failed?.has(id)]));if(key===vkey)return;vkey=key;
  vlist.replaceChildren(...[...mates].map(([id,m])=>{const d=el('div','row'),off=TG.muted.has(m.n);d.append(el('span','',m.n+(TG.failed?.has(id)?': no voice connection':'')),
    Object.assign(btn(off?'Unmute':'Mute',()=>{off?TG.muted.delete(m.n):TG.muted.add(m.n);voiceUI()}),{className:'fit'}));return d}))}

// ----- keys -----
const typing=e=>e.target.tagName==='INPUT'&&e.target.type==='text'||e.target.tagName==='SELECT';
addEventListener('keydown',e=>{
  if(mode==='menu'||typing(e)||e.ctrlKey||e.metaKey)return;
  if(e.code==='KeyN'){if(e.repeat)return;if(!TG.mic)micStart();else if(TG.mode==='ptt')TG.held=true;else TG.on=!TG.on;apply();return}
  if(!playing||ui||e.repeat)return;
  if(TG.wheel){const i=/^Digit([1-9])$/.exec(e.code)?.[1]-1;if(i>=0){e.stopImmediatePropagation();const q=EMOTES[emPage*9+i];if(!q)return;if(canEmote())gesture('em_'+q[0]);wheel(false);return}}
  if(e.code==='KeyY'){if(TG.wheel){const last=(emPage+1)*9>=EMOTES.length;emPage++;wheel(!last)}else if(canEmote())wheel(true)}
  else if(e.code==='KeyP'&&me.st<2){if(mapOn)mapPing(TG.cur.x,TG.cur.y);else sendPing(aimPing())}
  else if(/^(Key[WASDCEF]|Space|Digit\d)$/.test(e.code))stopEmote()},true);
addEventListener('keyup',e=>{if(e.code==='KeyN'&&TG.held){TG.held=false;apply()}});
addEventListener('blur',()=>{if(TG.held){TG.held=false;apply()}});
addEventListener('mousedown',e=>{
  if(!playing||ui||e.target.closest?.('.card'))return;
  if(mapOn&&(e.button===0||e.button===1)){e.preventDefault();e.stopImmediatePropagation();wake();if(me.st<2)mapPing(TG.cur.x,TG.cur.y);return}
  if(e.button===1){e.preventDefault();if(me.st<2)sendPing(aimPing())}else stopEmote()},true);
// with the map open the mouse moves a pointer over it instead of turning me
addEventListener('mousemove',e=>{
  if(!mapOn||!playing||ui)return;e.stopImmediatePropagation();const r=mapC.getBoundingClientRect();
  if(document.pointerLockElement){TG.cur.x=clamp(TG.cur.x+e.movementX,r.left,r.right);TG.cur.y=clamp(TG.cur.y+e.movementY,r.top,r.bottom)}else{TG.cur.x=e.clientX;TG.cur.y=e.clientY}},true);

// ----- messages from friends -----
const event0=net.on.event;
net.on.event=(from,e)=>{if(e?.k!=='ping')return event0(from,e);if(mode==='menu')return;showPing(from,e);if(net.host)net.relay(from,e)};

let curShown=false;
function togetherFrame(now){requestAnimationFrame(togetherFrame);try{
  if(mapOn!==curShown){curShown=mapOn;if(mapOn){TG.cur.x=innerWidth/2;TG.cur.y=innerHeight/2}}
  mapCur.hidden=!mapOn;if(mapOn){mapCur.style.left=TG.cur.x+'px';mapCur.style.top=TG.cur.y+'px'}
  if(TG.wheel&&(now>TG.wheel||!canEmote()))wheel(false);
  drawPings(performance.now());placePing(now);talkers();micHud()}catch(e){console.error(e)}}
requestAnimationFrame(togetherFrame);setInterval(()=>{try{voiceTick()}catch(e){console.error(e)}},400);
Object.assign(window.GF,{TG,showPing,aimPing,sendPing,mapPing,micStart,micStop,showMap});
