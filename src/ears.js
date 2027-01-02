// ---------- survivors hear what you say: the browser turns the microphone into words, and they answer as if it had been typed ----------
// Included after chat.js. The words are made on the speaker's own PC or by the maker of the browser, never by this game. Only the words go to the host ({k:'heard'}).
// It is off until the player says yes, and it only listens while the microphone is live and a survivor is near.
const SRec=window.SpeechRecognition||window.webkitSpeechRecognition,TRACKS=!!window.SpeechRecognition||/Chrom(e|ium)\/(13[5-9]|1[4-9]\d|[2-9]\d\d)/.test(navigator.userAgent)&&!/Mobile|Android/.test(navigator.userAgent);
const EARS={on:save('ears')==='local'||save('ears')==='cloud'?save('ears'):save('ears')==='no'?'no':'',lang:save('earlang')==='nb-NO'?'nb-NO':'en-US',can:'',rec:null,at:0,errs:0,ask:false,cap:'',capT:0,told:[],busy:false,plain:!TRACKS,bad:''};
const MAKER=/Edg\//.test(navigator.userAgent)?'Microsoft':/Chrom(e|ium)\//.test(navigator.userAgent)?'Google':/Safari\//.test(navigator.userAgent)?'Apple':'its maker';
let folkNear=r=>{let b=null,bd=r;if(mode!=='menu')for(const z of zeds.values())if(TYPES[z.t].own&&z.st!==3){const d=Math.hypot(z.x-me.x,z.z-me.z);if(d<bd){bd=d;b=z}}return b};

// ---- can this browser do it here, without sending the sound anywhere? 'local' yes, 'get' after a download, 'cloud' no ----
// Only asked when it is needed. Some browsers have the question but crash on it: a mark left from last time means never ask again
async function earsCan(){if(!SRec)return EARS.can='';const l=EARS.lang;let r='cloud';try{if(SRec.available&&save('earprobe')!=='1'){save('earprobe','1');const a=await SRec.available({langs:[l],processLocally:true});r=a==='available'?'local':a==='downloadable'||a==='downloading'?'get':'cloud';save('earprobe','0')}}catch{save('earprobe','0')}if(l!==EARS.lang)return;EARS.can=r;
  // a yes to 'on my own PC' is not a yes to sending the sound away
  if(EARS.on==='cloud'&&r==='local'){EARS.on='local';save('ears','local')}else if(EARS.on==='local'&&r!=='local'){EARS.on='';save('ears','')}earsUI()}
const earsWhere=()=>!EARS.can?(EARS.on==='local'?'This happens on your own PC. Nobody gets the sound.':'Your browser may send what you say to '+MAKER+', who turns it into words.'):EARS.can==='local'?'This happens on your own PC. Nobody gets the sound.':EARS.can==='get'?'This happens on your own PC, after one download. Nobody gets the sound.':'Your browser sends what you say to '+MAKER+', who turns it into words.';
async function earsOn(){EARS.ask=false;earBox.hidden=true;EARS.errs=0;EARS.bad='';if(!EARS.can)await earsCan();
  if(EARS.can==='get'){EARS.busy=true;earsUI();log('Downloading the language, this happens once');let ok=false;try{ok=await SRec.install({langs:[EARS.lang],processLocally:true})}catch{}EARS.busy=false;if(!ok){EARS.can='cloud';EARS.on='';save('ears','');log('The download failed. Press N near a survivor to choose again');earsUI();return}EARS.can='local'}
  EARS.on=EARS.can==='local'?'local':'cloud';save('ears',EARS.on);log('Survivors can hear you now');earsUI();if(!TG.mic)micStart()}
function earsOff(){EARS.ask=false;earBox.hidden=true;EARS.on='no';save('ears','no');earsStop(true);if(mode==='solo')micStop();earsUI()}
async function earsAsk(){if(EARS.ask)return;if(!EARS.can)await earsCan();if(EARS.ask||EARS.on||!playing)return;EARS.ask=true;earBox.replaceChildren(el('h3','','Let survivors understand your voice?'),el('p','',earsWhere()+' It only listens while your microphone is live and a survivor is near.'),el('p','','1  Yes        2  No'));earBox.hidden=false}

// ---- listening ----
function earsStop(now){const r=EARS.rec;if(!r)return;EARS.rec=null;EARS.at=performance.now()+300;if(now)r.dead=true;try{now?r.abort():r.stop()}catch{}}
function earsStart(){const r=new SRec();r.lang=EARS.lang;r.continuous=true;r.interimResults=true;r.maxAlternatives=4;if(EARS.on==='local')r.processLocally=true;
  r.onresult=e=>{if(r.dead||mode==='menu')return;EARS.errs=0;let cap='';for(let i=e.resultIndex;i<e.results.length;i++){const q=e.results[i];if(!q.isFinal){cap+=q[0].transcript;continue}const L=[];for(let j=0;j<q.length;j++)L.push(q[j].transcript);earsSaid(L)}EARS.cap=chatText(cap);EARS.capT=performance.now()+2500};
  r.onerror=e=>{const k=e.error;if(r.dead||k==='no-speech'||k==='aborted')return;EARS.errs++;
    if(k==='audio-capture'&&!EARS.plain){EARS.plain=true;return}
    if(k==='not-allowed'||k==='service-not-allowed'||k==='language-not-supported'||EARS.errs>3){EARS.bad=k==='not-allowed'?'The microphone is not allowed.':k==='language-not-supported'?'This browser does not know this language.':'This browser could not turn speech into words. Chrome usually can.';log(EARS.bad);earsUI()}};
  r.onend=()=>{if(EARS.rec===r)EARS.rec=null;EARS.at=performance.now()+(EARS.errs?1500*EARS.errs:150)};
  EARS.rec=r;r.tr=EARS.plain?null:TG.mic.getAudioTracks()[0];
  // the track of the voice chat: the same microphone, silent whenever I am muted, and without the echo of the game
  try{r.tr?r.start(r.tr):r.start()}catch(e){EARS.rec=null;EARS.errs++;EARS.at=performance.now()+800;if(r.tr)EARS.plain=true}}
function earsTick(){
  const near=folkNear(EARS.rec?48:42),ok=(EARS.on==='local'||EARS.on==='cloud')&&!EARS.bad&&!EARS.busy&&TG.mic&&near&&playing&&me.st<2&&!me.safe;
  // push to talk: with the voice chat's own track it may run ahead, in silence, so that the first word is not lost
  const want=ok&&(sending()||TG.mode==='ptt'&&!EARS.plain&&folkNear(14));
  if(want&&!EARS.rec&&performance.now()>EARS.at)earsStart();else if(!want&&EARS.rec)earsStop(false);
  else if(EARS.rec?.tr&&EARS.rec.tr!==TG.mic?.getAudioTracks()[0])earsStop(true);
  if(EARS.ask&&(!playing||mode==='menu')){EARS.ask=false;earBox.hidden=true}
  if(TG.mic&&mode==='solo'&&EARS.on==='no')micStop();
  earCap.hidden=!(EARS.cap&&performance.now()<EARS.capT&&playing);if(!earCap.hidden)txt(earCap,'\u201C'+EARS.cap+'\u2026\u201D')}
// their own voices may come back through the loudspeakers
const wordsOf=s=>s.toLowerCase().replace(/[^\p{L}\d ]/gu,'').split(/\s+/).filter(Boolean);
function isEcho(s){const a=wordsOf(s),now=performance.now();EARS.told=EARS.told.filter(t=>now-t[1]<9000);if(a.length&&spEcho(s))return true;return a.length>2&&EARS.told.some(([b])=>a.filter(x=>b.includes(x)).length>=a.length*.75)}
const hearSay0=hearSay;hearSay=function(key,n,s,z){if(z)EARS.told.push([wordsOf(String(s)),performance.now()]);return hearSay0(key,n,s,z)};
let saidAt=0;
function earsSaid(L){L=L.map(s=>chatText(s)).filter(Boolean);const now=performance.now();if(!L.length||now-saidAt<250||isEcho(L[0]))return;if(!folkNear(48))return;saidAt=now;
  // of the things the browser thinks I said, the first one that means something to them
  const s=L.find(t=>!['any','ask'].includes(topicOf(t)))||L[0];EARS.cap='';chatLine(name+' (voice)',s,PCOL[net.slot]);if(mayGest())gesture('talk');
  const g=giftSaid(s),z=g&&folkNear(8);if(g&&z&&!z.who&&(TYPES[z.t].own||z.hu)){optI=z.id;handGift('give',g,0,null);return}
  net.host?heardVoice(net.id,s):net.event({k:'heard',s})}

// ---- what they make of it. The host runs this ----
// people swear and talk about killing zombies all the time; only what is said to somebody's face counts
const VRUDE=/\b(f+uck (you|off)|kill you|shoot you|(you|you'?re|you are) (an? |so )?(\w+ )?(idiot|stupid|dumb|loser|bitch)|shut up|out of my way|hold kjeft)\b/i,VSWEAR=/\b(fuck\w*|shit\w*|damn\w*|bitch|kill\w*|die|dead man|rob|stupid|idiot|dumb|noob|loser)\b/gi;
// Norwegian, for those who talk to them in it. They answer in English
const NORSK={team:/sl[åa] (oss|meg) sammen|bli med (oss|meg)|holde? sammen|samarbeide/i,raid:/angripe? (bandit|leir)|ta (ut )?(noen |de )?bandit/i,attack:/\b(n[åa]! ?angrip|angrip|k[øo]r p[åa])/i,scout:/(let|lete|s[øo]k|s[øo]ke) (rundt|her|etter)|hjelp meg (å|og|a) lete/i,watch:/(hold|st[åa]) vakt|bli her|vent her/i,come:/kom igjen|bli med (igjen|videre)/i,part:/skille? lag|g[åa] hver v[åa]r/i,calm:/ro (dere|deg) ned|slutt (å|og) kran|ta det (med ro|rolig)/i,sides:/p[åa] (din|deres) side|jeg hjelper/i,
  friendly:/ikke skyt|ikke farlig|jeg er snill|vil ikke ha br[åa]k|kommer i fred/i,gun:/har ikke v[åa]pen|ubev[æe]pnet|legger (ned|bort)/i,need:/trenger (du|dere)/i,med:/medisin|antibiotika|smertestill/i,parts:/\b(tre|planker|stoff|metall|skrap)\b/i,smoke:/sigarett|r[øo]yk/i,name:/hvem er (du|dere)|hva heter/i,how:/hvordan g[åa]r|g[åa]r det bra/i,job:/hva (jobbet|gjorde|drev) (du|dere)/i,from:/hvor .*fra/i,lost:/mistet|familie/i,story:/hvordan (har|overlev)/i,mate:/de andre|vennene dine/i,wish:/savner/i,fear:/redd for/i,tip:/\br[åa]d\b|tips/i,joke:/vits/i,food:/\bmat\b|sulten/i,water:/\bvann\b|t[øo]rst/i,band:/bandasje/i,ammo:/ammunisjon|ammo|\bkuler\b|\bskudd\b/i,news:/banditt|farlig|fare|trygt/i,loot:/hvor (kan|finner).*(finne|utstyr|v[åa]pen|ting)|bra steder/i,well:/fylle .*(flask|vann)|brønn|pumpe/i,lostme:/hvor er (vi|jeg)/i,goal:/hvor skal (du|dere)/i,horde:/horde/i,trade:/bytte|handle|selge|kj[øo]pe/i,many:/hvor mange|er du alene/i,follow:/f[øo]lg(e)? (med|etter)?|kom (hit|med)/i,wait:/\bvent\b|\bstopp\b/i,dance:/\bdans/i,thanks:/\btakk\b/i,sorry:/beklager|unnskyld/i,bye:/ha det|hade( bra)?|vi sees|snakkes/i,why:/hvorfor/i,hi:/\b(hei|hallo|heisann|god (dag|morgen|kveld))\b/i};
const NORDER=['friendly','gun','sorry','calm','sides','need','scout','raid','attack','team','watch','part','well','food','water','band','ammo','med','lostme','goal','from','name','how','job','lost','mate','follow'];
const norskKey=s=>NORDER.find(k=>NORSK[k]?.test(s))||Object.keys(NORSK).find(k=>NORSK[k].test(s));
const cleanSaid=s=>VRUDE.test(s)?s:s.replace(VSWEAR,' ').replace(/\s+/g,' ').trim();
const topicOf=s=>{if(threatOf(s))return'threat';if(VRUDE.test(s))return'rude';const t=cleanSaid(s);if(!t)return'any';const k=TYPED.find(k=>k!=='rude'&&TOPIC[k].re.test(t))||'any';return k==='any'||k==='ask'||k==='hi'?norskKey(t)||k:k};
function giftSaid(s){if(!/^(well |ok(ay)? |hey |ja |ok )*(here\b|take (this|some|my|the|a)\b|have (some|a|this)\b|you can have\b|her\b|ta (dette|litt|denne|en|et|min)\b|v[æe]rs[åa]god)/i.test(s)||/\?|\b(where|here we|from here|around here|out here)\b/i.test(s))return'';
  return/\b(food|beans|eat|mat)\b/i.test(s)?'food':/\b(water|drink|vann)\b/i.test(s)?'water':/\b(bandages?|bandasje\w*)\b/i.test(s)?'band':/\b(ammo|bullets|ammunition|ammunisjon|kuler)\b/i.test(s)?'ammo':''}
const voiceAt=new Map();
function heardVoice(id,s){s=chatText(s);const p=everyone().find(q=>q.id===id);if(!s||!p||p.st===2||p.safe||performance.now()-(voiceAt.get(id)??-9e3)<500)return false;
  let z=null,named=false;const low=wordsOf(s);for(const o of zeds.values())if(o.cp>=100&&o.st!==3&&Math.hypot(o.x-p.x,o.z-p.z)<30&&low.includes(whoIs(o.k).n.toLowerCase())&&!(['will','max','ash','may','odd','sky','moss','jo','bo'].includes(whoIs(o.k).n.toLowerCase())&&Math.hypot(o.x-p.x,o.z-p.z)>15)){z=o;named=true;break}
  z??=nearW(p,16)||(q=>q&&wanderOf(q)?.mood==='foe'?q:null)(nearW(p,48))||(q=>q&&['guard','rob'].includes(wanderOf(q)?.go)?q:null)(nearW(p,30));const w=z&&wanderOf(z);if(!w)return false;
  // is it meant for them? They are looked at, already talking, pointing a gun, or called by name. Otherwise it is friends talking to each other
  const d=Math.hypot(z.x-p.x,z.z-p.z),f=id===net.id?me.face:p.tf??p.face??0,looks=d<3||Math.cos(Math.atan2(z.x-p.x,z.z-p.z)-f)>.4,asked=w.ask?.id===id&&w.ask.until>g.t,key=topicOf(s),friends=everyone().some(q=>q.id!==id&&!q.st&&Math.hypot(q.x-p.x,q.z-p.z)<14);
  if(!named&&!asked&&w.mood!=='foe'&&!['guard','rob','held'].includes(w.go)&&!w.point&&!looks&&!(w.who===id&&g.t-w.talk<20))return false;
  if((key==='any'||key==='ask')&&friends&&!named&&!asked&&w.mood!=='foe')return false;
  voiceAt.set(id,performance.now());const t=cleanSaid(s);
  // in Norwegian the words say nothing to talkTo, so it gets the topic instead. Enemies and robbers have their own ways of listening
  const nk=key!=='rude'&&key!=='threat'&&w.go!=='held'&&!asked&&w.mood!=='foe'&&w.go!=='rob'&&!TYPED.some(k=>!['any','ask','hi','rude'].includes(k)&&TOPIC[k].re.test(t))?norskKey(t):undefined;
  talkTo(w,z,id,t||s,nk&&Object.hasOwn(TOPIC,nk)?nk:undefined);return true}
const event2=net.on.event;
net.on.event=(from,e)=>{if(e?.k!=='heard')return event2(from,e);if(mode!=='menu'&&net.host&&mates.has(from))heardVoice(from,e.s)};

// ---- the microphone: N near a survivor asks first. It works alone too ----
const micStart0=micStart;
micStart=async function(...a){
  if(mode!=='solo')return micStart0(...a);if(TG.mic||TG.asking)return;
  if(EARS.on!=='local'&&EARS.on!=='cloud'){if(EARS.on==='no')log('Survivors do not hear you. Turn it on under Settings');else if(!SRec||!folkNear(20))log(SRec?'Press N near a survivor to talk to them':'This browser cannot turn speech into words. Chrome can');return}
  if(!navigator.mediaDevices?.getUserMedia){micSay('This browser cannot use a microphone.');return}
  wake();TG.asking=true;
  try{const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});if(mode!=='solo'){for(const t of s.getTracks())t.stop();return}
    TG.mic=s;TG.on=true;TG.own=analyser(ac.createMediaStreamSource(s));s.getAudioTracks()[0].onended=micStop;log(TG.mode==='ptt'?'Microphone ready: hold N to talk to survivors':'Microphone on: survivors near you can hear it. N mutes it')}
  catch(e){micSay(e?.name==='NotFoundError'?'No microphone found.':'The microphone is not allowed.')}finally{TG.asking=false;apply()}};
addEventListener('keydown',e=>{if(mode==='menu'||typing(e)||e.ctrlKey||e.metaKey||e.repeat||!playing||ui)return;
  if(EARS.ask&&/^(Digit|Numpad)[12]$/.test(e.code)){e.preventDefault();e.stopImmediatePropagation();e.code.endsWith('1')?earsOn():earsOff();return}
  if(e.code==='KeyN'&&SRec&&!EARS.on&&!EARS.busy&&folkNear(20)){earsAsk();if(mode==='solo')e.stopImmediatePropagation()}},true);
const earsHint=()=>!SRec||EARS.bad||EARS.on==='no'||EARS.ask?'':TG.mic?(EARS.on&&TG.mode==='ptt'?', or hold N and speak':EARS.on?', or just speak':', N: speak'):', N: speak';

// ---- screen and settings ----
{const s=el('style','',`#earask{position:fixed;left:50%;top:22%;transform:translateX(-50%);width:min(460px,90vw);background:#141815f2;border-radius:4px;padding:14px 20px;pointer-events:none;z-index:6}#earask h3{margin:0 0 6px;font-size:22px}#earask p{margin:0 0 8px;font-size:17px;color:#cdd4cc}#earask p:last-child{margin:0;font-weight:700;color:#fff;white-space:pre}
#earcap{position:fixed;left:18px;bottom:172px;max-width:min(420px,60vw);background:#000a;border-radius:3px;padding:4px 10px;font-size:16px;color:#e8dcb8;pointer-events:none}
#ebox{border-top:1px solid #3c463f;margin-top:8px;padding-top:12px}#ebox h3{margin:0 0 8px;font-size:22px}#ebox p{font-size:16px;margin:0 0 10px;color:#cdd4cc}`);document.head.append(s)}
const earBox=el('div'),earCap=el('div'),ebox=el('div'),eon=el('input'),elang=el('select'),enote=el('p');earBox.id='earask';earCap.id='earcap';ebox.id='ebox';earBox.hidden=earCap.hidden=true;earBox.setAttribute('role','alertdialog');enote.setAttribute('role','status');document.body.append(earBox,earCap);
eon.type='checkbox';eon.onchange=()=>eon.checked?earsOn():earsOff();
for(const[v,n]of[['en-US','I speak English'],['nb-NO','I speak Norwegian']]){const o=el('option','',n);o.value=v;elang.append(o)}elang.value=EARS.lang;elang.setAttribute('aria-label','The language you speak');
elang.onchange=()=>{EARS.lang=elang.value;save('earlang',EARS.lang);earsStop(true);EARS.bad='';EARS.errs=0;EARS.can='';
  const was=EARS.on;earsCan().then(()=>{if(was==='local'&&!EARS.on)log('Survivors stopped listening: this language works in another way. Read the note and turn it on again')})};
{const b=el('label');b.append(eon,document.createTextNode(' Survivors understand what I say'));const r=el('div','row');r.append(b,elang);ebox.append(el('h3','','Talking to survivors'),r,enote);$('psets').append(ebox)}
function earsUI(){eon.checked=EARS.on==='local'||EARS.on==='cloud';eon.disabled=elang.disabled=!SRec||EARS.busy;txt(enote,!SRec?'This browser cannot turn speech into words. Chrome can. You can still type.':EARS.busy?'Downloading the language...':(EARS.bad?EARS.bad+' ':'')+earsWhere()+' It only listens while your microphone is live and a survivor is near. They answer in English.')}
$('pts').addEventListener('click',()=>{if(!EARS.can)earsCan()});earsUI();setInterval(()=>{try{earsTick()}catch(e){console.error(e)}},200);
Object.assign(GF,{EARS,earsSaid,heardVoice,topicOf,giftSaid,earsAsk,norskKey});
