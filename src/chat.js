// ---------- text chat: Enter, type, Enter. Friends read it wherever they are; other survivors (wanderers.js) hear it within 30 m and answer ----------
const POSTP={};      // the trader and the guard, filled in speakmore.js
const CHATK=100,chatL=[],sayings=new Map();let chatMay=0,opts=[],optWho='',optI=0,optPage=0,optT=0;const OPTN=8;
{const s=el('style','',`
#chat{position:fixed;left:20px;bottom:172px;width:min(400px,38vw);z-index:4;pointer-events:none;font-size:17px;line-height:1.25;text-shadow:0 1px 3px #000c}
#chat p{margin:3px 0 0;padding:1px 9px;background:#0d0f0e99;border-radius:2px;width:fit-content;max-width:100%;box-sizing:border-box;overflow-wrap:anywhere}#chat b{font-weight:700}
#chatin{display:block;width:100%;box-sizing:border-box;margin-top:6px;font-size:17px;pointer-events:auto}body.bagon #chat{visibility:hidden}
#opts{margin-top:6px;background:#0d0f0ef7;border-radius:3px;padding:7px 9px;pointer-events:auto}#opts h4{margin:0 0 4px;font-size:16px;color:#e8dcb8}#opts button{display:block;width:100%;min-height:0;text-align:left;background:none;border:0;padding:2px 4px;font-size:17px;line-height:1.25;color:#f1eee4;cursor:pointer}#opts button:hover{background:#ffffff1f}#opts kbd{margin-right:7px}
.tag.say{white-space:normal;width:max-content;max-width:250px;background:#0d0f0ecc;border-radius:3px;padding:3px 9px;font-size:16px;line-height:1.2}`);document.head.append(s)}
const chatBox=el('div'),chatIn=el('input'),chatOut=el('div'),optBox=el('div');optBox.id='opts';optBox.hidden=true;chatBox.id='chat';chatIn.id='chatin';chatIn.type='text';chatIn.maxLength=CHATK;chatIn.autocomplete='off';chatIn.spellcheck=false;chatIn.placeholder='Say something';chatIn.setAttribute('aria-label','Chat message');chatIn.hidden=true;chatBox.append(chatOut,optBox,chatIn);document.body.append(chatBox);
const chatText=(s,k=CHATK)=>String(s??'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g,' ').trim().slice(0,k);
function chatLine(n,s,c){const p=el('p'),b=el('b','',n+': ');b.style.color=c;p.append(b,document.createTextNode(s));chatOut.append(p);chatL.push({p,at:performance.now()});while(chatL.length>7)chatL.shift().p.remove()}
// key: who it floats over ('w'+number, a friend's id). Survivors are only heard close by
function hearSay(key,n,s,z){s=chatText(s,z?220:CHATK);      // survivors are not cut off mid-sentence
  if(!s||z&&Math.hypot(z.x-me.x,z.z-me.z)>60)return;sayings.set(key,{s,until:performance.now()+2800+s.length*55});chatLine(n,s,z?'#e8dcb8':PCOL[mates.get(key)?.c??net.slot]);if(z)speak(z,s)}
function chatShow(v){if(v===!chatIn.hidden)return;chatIn.hidden=!v;$('tip').style.visibility=v?'hidden':'';if(v){keys.clear();fire=me.aim=false;chatIn.value='';opts=[];optKey='';optPage=0;optT=0;chatIn.focus()}else chatIn.blur()}
// what can be said to whoever is near. The host knows; it is asked again now and then while the list is open
let optKey='',optAt=0,optOwn=0,optSeen=0,optPrev=[],optCur=[];
const askOpts=()=>{if(net.host)takeOpts(sayOptions(net.id));else net.event({k:'wask'})};
function takeOpts(o){opts=(Array.isArray(o.L)?o.L:[]).slice(0,45).filter(a=>Array.isArray(a)&&typeof a[0]==='string').map(a=>[a[0].slice(0,30),chatText(a[1])]);optWho=clean(o.n);optI=F(o.i);drawOpts()}
function drawOpts(){const n=Math.ceil(opts.length/OPTN);if(optPage>=n)optPage=0;const L=opts.slice(optPage*OPTN,optPage*OPTN+OPTN),key=JSON.stringify([L,optPage,n,optWho]);optBox.hidden=chatIn.hidden||!L.length||!!chatIn.value;if(key===optKey)return;if(optKey&&!optOwn&&optSeen)optAt=performance.now()+450;optPrev=optCur;optCur=L;optOwn=0;optSeen=L.length;optKey=key;
  const row=(k,s,f)=>{const b=el('button');b.type='button';b.append(el('kbd','',k),document.createTextNode(s));b.addEventListener('mousedown',e=>{e.preventDefault();e.stopPropagation();f()});return b};
  optBox.replaceChildren(el('h4','','Talk to '+optWho),...L.map((o,i)=>row(String(i+1),o[1],()=>pickOpt(i))),...(n>1?[row('9','More ('+(optPage+1)+' of '+n+')',()=>{optPage=(optPage+1)%n;optOwn=1;drawOpts()})]:[]))}
const GIVEK={food:i=>ITEMS[i.k].food>4&&!ITEMS[i.k].ill,water:i=>ITEMS[i.k].water>20&&!ITEMS[i.k].ill&&!ITEMS[i.k].booze,band:i=>i.k==='band',ammo:i=>!!ITEMS[i.k].am};
// something from my backpack, for whoever optI is. s: what I say with it
function handGift(a,k,n,s){let it=null,c=1;if(a==='need'){c=clamp(+n|0,1,99);if(Object.hasOwn(ITEMS,k)&&count(k)>=c)it=k}else{const q=me.items.filter(GIVEK[k]||(()=>false)).sort((x,y)=>(ITEMS[x.k].food||0)-(ITEMS[y.k].food||0))[0];if(q){it=q.k;c=k==='ammo'?Math.min(8,count(q.k)):1}}
    if(!it){chatMay=performance.now()+300;log('You don\'t have that');return}lose(it,c);gesture('give');log('Gave away '+itemName(it,c));if(s)chatSend(s,'-');if(net.host)gotGift(net.id,a==='need'?'need':k,optI);else net.event({k:'wgive',c:a==='need'?'need':k,i:optI})}
function pickOpt(i){const o=opts[optPage*OPTN+i],now=performance.now();if(!o||now<chatMay)return;const[a,k,n]=o[0].split(':');
  if(a==='give'||a==='need')handGift(a,k,n,o[1]);
  else chatSend(o[1],o[0]);optT=now+900;opts=[];drawOpts()}
function talkHint(){if(me.st||me.car>=0||!chatIn.hidden)return'';for(const z of zeds.values())if(TYPES[z.t].own&&z.st!==3&&z.vis&&Math.hypot(z.x-me.x,z.z-me.z)<(z.st===4?28:14))return'Enter: talk to '+whoIs(z.k).n+earsHint();return''}
function chatSend(s,q){s=chatText(s);const now=performance.now();if(!s||now<chatMay)return;chatMay=now+500;chatLine(name,s,PCOL[net.slot]);if(q!=='-'&&mayGest())gesture('talk');if(together())net.event(net.host?{k:'chat',s}:{k:'chat',s,q});if(net.host&&q!=='-')heardChat(net.id,s,q)}
chatIn.addEventListener('input',drawOpts);
chatIn.addEventListener('keydown',e=>{e.stopPropagation();const d=/^(?:Digit|Numpad)([1-9])$/.exec(e.code)?.[1];if(d&&!chatIn.value&&opts.length){e.preventDefault();if(!e.repeat){if(d!=='9'&&performance.now()<optAt&&optPrev[d-1]?.[0]!==optCur[d-1]?.[0]);else if(d==='9'){optPage++;optOwn=1;drawOpts()}else pickOpt(d-1)}return}if(e.code==='Enter'||e.code==='NumpadEnter'){e.preventDefault();if(!e.repeat){chatSend(chatIn.value);chatShow(false)}}else if(e.code==='Escape'||e.code==='Tab'){e.preventDefault();chatShow(false)}});
chatIn.addEventListener('blur',()=>{chatIn.hidden=true;optBox.hidden=true});
addEventListener('keydown',e=>{if(e.code!=='Enter'&&e.code!=='NumpadEnter'||e.repeat||!playing||ui||mode==='menu'||typing(e))return;e.preventDefault();chatShow(true)});
const event1=net.on.event;
net.on.event=(from,e)=>{if(e?.k==='chat'){if(mode==='menu'||!mates.has(from))return;const s=chatText(e.s);if(!s)return;hearSay(from,mates.get(from).n,s);if(net.host){net.relay(from,{k:'chat',s});if(e.q!=='-')heardChat(from,s,typeof e.q==='string'?e.q.slice(0,30):undefined)}return}
  if(mode!=='menu'&&net.host&&e?.k==='wask'){net.event({k:'wop',...sayOptions(from)},from);return}if(mode!=='menu'&&net.host&&e?.k==='wgive'){gotGift(from,String(e.c),F(e.i));return}
  if(!net.host&&e?.k==='wop'){takeOpts(e);return}if(!net.host&&e?.k==='wmark'){if(mode!=='menu')wanderMark(e);return}
  if(!net.host&&['wsay','wem','wml'].includes(e?.k)){if(mode!=='menu')wanderEvent(e);return}if(!net.host&&e?.k==='wtm'){teamTake(e);return}if(!net.host&&e?.k==='wfar'){farShots({x:F(e.x),z:F(e.z),n:F(e.n),w:F(e.w)|0});return}event1(from,e)};
function chatTick(now){if(mode==='menu'){if(chatL.length){chatL.length=0;chatOut.replaceChildren();sayings.clear()}chatShow(false);return}if(!playing||ui)chatShow(false);
  const open=!chatIn.hidden;if(open&&now>optT){optT=now+1000;askOpts()}toldTick(now);for(const l of chatL){const a=now-l.at;l.p.style.opacity=open?1:clamp((14000-a)/1500,0,1)}chatOut.hidden=!open&&!chatL.some(l=>now-l.at<14000);chatBox.hidden=!playing;
  for(const[k,q]of sayings){const z=k[0]==='w'?zeds.get(+k.slice(1)):POSTP[k]||null,m=z||mates.get(k);if(now>q.until||!m||m.st===3||z&&!TYPES[z.t].gun){sayings.delete(k);continue}if(z?z.vis===false:Math.hypot(m.x-me.x,m.z-me.z)>45)continue;
    tag('say'+k,m.x,m.y+(z&&z.gk==='em_sit'&&z.v<.1?1.4:2.15)+.12+Math.hypot(m.x-cam.position.x,m.z-cam.position.z)*.035,m.z,q.s,'#fff');tags.get('say'+k).classList.add('say')}}
Object.assign(GF,{chatSend,chatShow,sayings});
