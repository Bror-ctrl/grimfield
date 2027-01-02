// ---------- text chat: Enter, type, Enter. Friends read it wherever they are; other survivors (wanderers.js) hear it within 30 m and answer ----------
const CHATK=100,chatL=[],sayings=new Map();let chatMay=0;
{const s=el('style','',`
#chat{position:fixed;left:20px;bottom:172px;width:min(400px,38vw);z-index:4;pointer-events:none;font-size:17px;line-height:1.25;text-shadow:0 1px 3px #000c}
#chat p{margin:3px 0 0;padding:1px 9px;background:#0d0f0e99;border-radius:2px;width:fit-content;max-width:100%;box-sizing:border-box;overflow-wrap:anywhere}#chat b{font-weight:700}
#chatin{display:block;width:100%;box-sizing:border-box;margin-top:6px;font-size:17px;pointer-events:auto}body.bagon #chat{visibility:hidden}
.tag.say{white-space:normal;width:max-content;max-width:250px;background:#0d0f0ecc;border-radius:3px;padding:3px 9px;font-size:16px;line-height:1.2}`);document.head.append(s)}
const chatBox=el('div'),chatIn=el('input'),chatOut=el('div');chatBox.id='chat';chatIn.id='chatin';chatIn.type='text';chatIn.maxLength=CHATK;chatIn.autocomplete='off';chatIn.spellcheck=false;chatIn.placeholder='Say something';chatIn.setAttribute('aria-label','Chat message');chatIn.hidden=true;chatBox.append(chatOut,chatIn);document.body.append(chatBox);
const chatText=s=>String(s??'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g,' ').trim().slice(0,CHATK);
function chatLine(n,s,c){const p=el('p'),b=el('b','',n+': ');b.style.color=c;p.append(b,document.createTextNode(s));chatOut.append(p);chatL.push({p,at:performance.now()});while(chatL.length>7)chatL.shift().p.remove()}
// key: who it floats over ('w'+number, a friend's id). Survivors are only heard close by
function hearSay(key,n,s,z){s=chatText(s);if(!s||z&&Math.hypot(z.x-me.x,z.z-me.z)>60)return;sayings.set(key,{s,until:performance.now()+2800+s.length*55});chatLine(n,s,z?'#e8dcb8':PCOL[mates.get(key)?.c??net.slot])}
function chatShow(v){if(v===!chatIn.hidden)return;chatIn.hidden=!v;if(v){keys.clear();fire=me.aim=false;chatIn.value='';chatIn.focus()}else chatIn.blur()}
function chatSend(s){s=chatText(s);const now=performance.now();if(!s||now<chatMay)return;chatMay=now+500;chatLine(name,s,PCOL[net.slot]);if(mayGest())gesture('talk');if(together())net.event({k:'chat',s});if(net.host)heardChat(net.id,s)}
chatIn.addEventListener('keydown',e=>{e.stopPropagation();if(e.code==='Enter'||e.code==='NumpadEnter'){e.preventDefault();if(!e.repeat){chatSend(chatIn.value);chatShow(false)}}else if(e.code==='Escape'||e.code==='Tab'){e.preventDefault();chatShow(false)}});
chatIn.addEventListener('blur',()=>{chatIn.hidden=true});
addEventListener('keydown',e=>{if(e.code!=='Enter'&&e.code!=='NumpadEnter'||e.repeat||!playing||ui||mode==='menu'||typing(e))return;e.preventDefault();chatShow(true)});
const event1=net.on.event;
net.on.event=(from,e)=>{if(e?.k==='chat'){if(mode==='menu'||!mates.has(from))return;const s=chatText(e.s);if(!s)return;hearSay(from,mates.get(from).n,s);if(net.host){net.relay(from,{k:'chat',s});heardChat(from,s)}return}
  if(!net.host&&['wsay','wem','wml'].includes(e?.k)){if(mode!=='menu')wanderEvent(e);return}event1(from,e)};
function chatTick(now){if(mode==='menu'){if(chatL.length){chatL.length=0;chatOut.replaceChildren();sayings.clear()}chatShow(false);return}if(!playing||ui)chatShow(false);
  const open=!chatIn.hidden;for(const l of chatL){const a=now-l.at;l.p.style.opacity=open?1:clamp((14000-a)/1500,0,1)}chatOut.hidden=!open&&!chatL.some(l=>now-l.at<14000);chatBox.hidden=!playing;
  for(const[k,q]of sayings){const z=k[0]==='w'?zeds.get(+k.slice(1)):null,m=z||mates.get(k);if(now>q.until||!m||m.st===3||z&&!TYPES[z.t].own){sayings.delete(k);continue}if(z?z.vis===false:Math.hypot(m.x-me.x,m.z-me.z)>45)continue;
    tag('say'+k,m.x,m.y+(z&&z.gk==='em_sit'&&z.v<.1?1.4:2.15)+.12+Math.hypot(m.x-cam.position.x,m.z-cam.position.z)*.035,m.z,q.s,'#fff');tags.get('say'+k).classList.add('say')}}
Object.assign(GF,{chatSend,chatShow,sayings});
