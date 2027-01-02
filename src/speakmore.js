// ---------- camp bandits, the trader and the guard talk ----------
// Included after ears.js. What they say is in speechtext.js, the recordings in voice/more/. The host decides who says what, and everybody hears it.
// Bandits talk among themselves while nobody has seen you, and call out to each other in a fight: only as a voice and a bubble, not in the chat.
// The trader and the guard can be talked to like survivors: Enter, or by voice (heardVoice). They are not in zeds, so they have a list of their own.
SPSETS.push('voice/more/');
Object.assign(POSTP,{'@t0':{id:'@t0',who:'trade',n:'Trader',x:POST.stand.x+.35,y:0,z:POST.stand.z,t:B0,st:0,vis:true},'@t1':{id:'@t1',who:'guard',n:'Guard',x:POST.tower.x,y:POST.tower.y,z:POST.tower.z,t:B0,st:0,vis:true}});
const TRA=POSTP['@t0'],GUA=POSTP['@t1'],durS=s=>.9+s.length*.066;
// ---- whose voice ----
{const v0=voiceOf,h0=spHere,c0=spCrowd;
 voiceOf=(k,z)=>z?.who?{v:z.who==='trade'?'t1':'g4',r:1}:z&&campB2(z)?{v:z.t===BOSS?'g3':z.id%2?'g1':'g2',r:z.t===BOSS?.93:.93+z.id*37%13/100}:v0(k,z);
 spHere=z=>!!z.who||h0(z);
 spCrowd=()=>[...c0(),...[...zeds.values()].filter(z=>campB2(z)&&z.st!==3&&Math.hypot(z.x-me.x,z.z-me.z)<80),...Math.hypot(POST.x-me.x,POST.z-me.z)<60?[TRA,GUA]:[]]}
// a voice and a bubble, without a line in the chat
function hearQuiet(key,s,z){s=chatText(s);if(!s||Math.hypot(z.x-me.x,z.z-me.z)>60)return;sayings.set(key,{s,until:performance.now()+2200+s.length*50});speak(z,s)}
const wanderEventV=wanderEvent;wanderEvent=function(e){if(e.k==='wsay'&&e.q){const z=zeds.get(e.i);if(z)hearQuiet('w'+z.id,e.s,z);return}wanderEventV(e)};
const mutter=(z,s)=>{if(z&&z.st!==3&&zeds.get(z.id)===z)weEvent({k:'wsay',i:z.id,s,q:1})};
// not the same line twice in a row, for each list
const lastS=new Map(),pickS=L=>{let s=one(L);for(let i=0;i<6&&L.length>1&&lastS.get(L)===s;i++)s=one(L);lastS.set(L,s);return s};

// ---- camps: what they shout in a fight ----
const KCOOL={spot:25,spot1:25,noise:12,hurt:7,man:6,load:7,heal:12,flank:12,lost:14,look:12,calm:20,taunt:13,taunt1:13,down:8,dead:16,order:12,last:999};
function yell(z,kind,p=1,gap=2.6){const c=camps[z.cp];if(!c||z.hu||z.st===3||Math.random()>p)return false;const boss=z.t===BOSS,L=(boss?SP.boss:SP.raid)[kind];if(!L)return false;
  const t=(c.yl??={});if(c.yT>g.t||t[kind]>g.t)return false;const s=pickS(L);c.yT=g.t+Math.max(gap,durS(s)*.8);t[kind]=g.t+(KCOOL[kind]||10);mutter(z,s);return true}
const aloneB=z=>fightersB(z.cp).length<2;
const simBanditV=simBandit;simBandit=function(z,T,dt,up){if(!camps[z.cp]||z.hu)return simBanditV(z,T,dt,up);
  const al=z.al>0,m=z.m,then=z.then,fl=z.flanked,shot=z.shot,zt=z.zt;simBanditV(z,T,dt,up);if(z.hu||z.st===3||!zeds.has(z.id))return;const on=z.al>0,boss=z.t===BOSS;
  if(!al&&on){if(z.sees)yell(z,aloneB(z)&&!boss?'spot1':'spot');else if(z.heard)yell(z,'noise',.8)}
  else if(al&&!on)yell(z,'calm',.8);
  if(shot&&z.hp>0)yell(z,'hurt',.55,1.2);
  if(!on){if(z.zt!==zt&&z.zt>dt*2)yell(z,'dead',.5);return}
  if(z.m!==m||z.then!==then&&z.m==='go'){if(z.m==='load')yell(z,'load',aloneB(z)?0:.6);else if(z.m==='heal')yell(z,'heal',aloneB(z)?0:.8);else if(z.m==='go'&&z.then==='search')yell(z,Math.random()<.5?'lost':'look',.7);else if(z.m==='fire')yell(z,boss?'order':aloneB(z)?'taunt1':'taunt',.22)}
  if(z.flanked!==fl)yell(z,'flank',.7)};
const banditDiedV=banditDied;banditDied=function(z){banditDiedV(z);const c=z.cp<100&&camps[z.cp];if(!c||z.hu)return;const F=fightersB(z.cp).filter(q=>q!==z&&Math.hypot(q.x-z.x,q.z-z.z)<32);if(!F.length)return;
  const b=F.find(q=>q.t===BOSS);laterB(.7,()=>{const q=F.length===1&&b?b:one(F);yell(q,F.length===1&&b?'last':'man',.85,1)})};

// ---- camps: what they talk about when it is quiet ----
function campChat(c,ci,pl){const A=campsB().filter(z=>z.cp===ci&&!z.hu);if(!A.length||A.some(z=>z.al>0)||nearD(pl,c.x,c.z)>62){c.chT=Math.max(c.chT||0,g.t+4);return}if(c.chT>g.t)return;
  const still=z=>zeds.get(z.id)===z&&z.st!==3&&!z.hu&&!(z.al>0);let P=null,bd=17;for(const a of A)for(const b of A)if(a!==b&&b.t!==BOSS){const d=Math.hypot(a.x-b.x,a.z-b.z)+(a.id%2===b.id%2?3:0)+Math.random()*4;if(d<bd){bd=d;P=[b,a]}}
  if(!P||Math.random()<.2){const z=one(A);c.chT=g.t+rand(14,26);return mutter(z,pickS((z.t===BOSS?SP.boss:SP.raid).solo))}
  const L=pickS(P[1].t===BOSS?SP.boss.talk:SP.raid.talk);let t=.1,off=false;L.forEach((s,i)=>{const z=P[i%2];laterB(t,()=>{if(off||(off=!P.every(still)))return;{const o=P[1-i%2];if(z.m==='post'&&z.st===0)z.look=Math.atan2(o.x-z.x,o.z-z.z);mutter(z,s)}});t+=durS(s)+.45});c.chT=g.t+t+rand(13,26)}

// ---- captives can be asked more ----
Object.assign(ASKB,{who:'Who are you?',why:'Why do you rob people?',lead:'Tell me about your leader',camps:'How do you keep watch in the camps?'});
Object.assign(REB,{lead:/\b(leader|boss|in charge|sjef\w*|leder\w*)\b/i,who:/\b(who are you|your name|what did you do before|hvem er du|hva heter du)\b/i,why:/\b(why do you|why are you|why would you|hvorfor)\b/i,camps:/\b(keep watch|guards?|vakt\w*)\b/i});
const captiveTalkV=captiveTalk;captiveTalk=function(p,z,k,s){if(z.hu===4)return;const q=k||['lead','who','why','camps'].find(q=>REB[q].test(s));if(!['lead','who','why','camps'].includes(q)||z.hu===3)return captiveTalkV(p,z,k,s);z.idle=0;(z.askd??=new Set()).add(q);sayB(z,pickS(SP.raid[q]))};
const sayOptionsB=sayOptions;sayOptions=function(id){const r=sayOptionsB(id),z=zeds.get(r?.i);if(z&&campB2(z)&&z.hu&&z.hu<3)r.L.push(...['who','why','lead','camps'].filter(k=>!z.askd?.has(k)).map(k=>['bd:'+k,ASKB[k]]));return r};

// ---------- the trading post ----------
// what can be said to them: [words in the menu, what a typed or spoken line must hold]
const POSTQ={hi:['Hello!',/\b(hi|hey|hello|yo|hallo|hei|heisann|morning|evening)\b/i],how:['How are you?',/\b(how are you|how'?s it|you ok|hvordan g[åa]r)\b/i],news:['Any news?',/\b(news|heard anything|going on|nytt|nyheter)\b/i],camps:['Any bandits around here?',/\b(bandits?|raiders?|camps?|danger|banditter)\b/i],
  rare:['Got anything special today?',/\b(special|rare|new things|anything new|what do you (have|sell)|spesielt)\b/i],cheap:['Can you do a better price?',/\b(cheap\w*|price|discount|expensive|bargain|billig\w*|pris\w*|dyrt?)\b/i],coins:['How do I get coins?',/\b(coins?|money|cash|penger|mynter)\b/i],tip:['Any advice?',/\b(tips?|advice|teach|r[åa]d)\b/i],
  guard:['Who is that up in the tower?',/\b(guard|tower|vakt\w*|t[åa]rn\w*)\b/i],trader:['What is the trader like?',/\b(trader|shop|selger\w*|butikk\w*)\b/i],job:['What did you do before all this?',/\b(before (all )?this|your job|for a living|used to|jobb\w*)\b/i],war:['What do you miss the most?',/\b(miss|savner)\b/i],dead:['Do zombies ever get in here?',/\b(zombies?|dead|zombier)\b/i],
  joke:['Know any jokes?',/\b(jokes?|funny|vits)\b/i],come:['Want to come with us?',/\b(come with|join|follow|bli med)\b/i],who:['Who are you?',/\b(who are you|your name|hvem er du|heter)\b/i],thanks:['Thanks',/\b(thanks?|thank you|thx|takk)\b/i],bye:['See you',/\b(bye|goodbye|see you|later|ha det|hadet)\b/i]};
const ORDER=['who','how','camps','rare','cheap','coins','tip','job','war','joke','come','trader','guard','dead','news','thanks','bye','hi'];
let pq=[],ptT=0,ptIdle=0,ptSaid=-99,ptFire=0;const seenP=new Map();
const postHear=(w,s)=>{const z=POSTP[w];if(z&&typeof s==='string'){if(Math.hypot(me.x-z.x,me.z-z.z)<16)hearSay(w,z.n,s,z);else hearQuiet(w,s,z)}};
const postSay=(z,s)=>{ptSaid=g.t;net.event({k:'psay',w:z.id,s});postHear(z.id,s)},laterP=(t,z,s)=>pq.push({at:g.t+t,z,s});
const postBusy=()=>pq.some(q=>!q.small)||g.t-ptSaid<2.5,noSmall=()=>pq=pq.filter(q=>!q.small);      // a customer goes before small talk
// the one this player would be talking to, if any
function postBy(p){if(Math.hypot(p.x-POST.x,p.z-POST.z)>POST.r+6)return null;const a=Math.hypot(p.x-TRA.x,p.z-TRA.z),b=Math.hypot(p.x-GUA.x,p.z-GUA.z);return a<8&&a<b+4?TRA:b<13?GUA:a<8?TRA:null}
// a survivor or a bandit who stands closer is meant instead
const postFor=p=>{const z=postBy(p);if(!z)return null;const d=Math.hypot(z.x-p.x,z.z-p.z),o=hearsW(p),b=banditBy(p,14);return o&&Math.hypot(o.x-p.x,o.z-p.z)<d||b&&Math.hypot(b.x-p.x,b.z-p.z)<d?null:z};
const postTopic=(z,s)=>threatOf(s)?'rob':VRUDE.test(s)?'rude':ORDER.find(k=>SP[z.who][k]&&POSTQ[k][1].test(s))||'any';
function postTalk(p,z,s,key){const k=key?.startsWith('pt:')?key.slice(3):postTopic(z,s),L=Object.hasOwn(SP[z.who],k)&&Array.isArray(SP[z.who][k])&&(k in POSTQ||['rob','rude','any'].includes(k))?SP[z.who][k]:SP[z.who].any,a=pickS(L);pq=pq.filter(q=>!q.small);laterP(.45+a.length*.012,z,a);
  const K=seenP.get(p.id);if(K){(K.asked??=new Set()).add(z.who+k);if(k==='bye')K.bye=g.t}
  if(k==='camps'&&z===TRA){const c=CAMPS.slice().sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];markFor(p.id,c.x,c.z,c.n)}}
const sayOptionsP=sayOptions;sayOptions=function(id){const p=everyone().find(q=>q.id===id),z=p&&!p.st&&postFor(p);if(!z)return sayOptionsP(id);const A=seenP.get(id)?.asked,L=Object.keys(POSTQ).filter(k=>SP[z.who][k]);
  return{i:0,n:'the '+z.n.toLowerCase(),L:[...L.filter(k=>!A?.has(z.who+k)),...L.filter(k=>A?.has(z.who+k))].map(k=>['pt:'+k,POSTQ[k][0]])}};
const heardChatP=heardChat;heardChat=function(id,s,key){const p=everyone().find(q=>q.id===id),z=p&&p.st!==2&&!p.safe&&(!key||key.startsWith('pt:'))&&postFor(p);if(z)return postTalk(p,z,s,key);if(!key?.startsWith('pt:'))heardChatP(id,s,key)};
const heardVoiceP=heardVoice;heardVoice=function(id,s){const t=chatText(s),p=everyone().find(q=>q.id===id),z=p&&!p.st&&!p.safe&&postFor(p);if(!z||!t||performance.now()-(voiceAt.get(id)??-9e3)<500)return heardVoiceP(id,s);
  const f=id===net.id?me.face:p.tf??p.face??0,d=Math.hypot(z.x-p.x,z.z-p.z),looks=d<2.6||Math.cos(Math.atan2(z.x-p.x,z.z-p.z)-f)>.5,k=postTopic(z,t),friends=everyone().some(q=>q.id!==id&&!q.st&&Math.hypot(q.x-p.x,q.z-p.z)<14);
  if(!looks||k==='any'&&friends)return heardVoiceP(id,s);voiceAt.set(id,performance.now());postTalk(p,z,t);return true};

// what the trader says about a deal. d: look, buy, gun, food, med, wear, sell, sellgun
function postDid(d){if(!net.host)return net.event({k:'pdid',d});if(!Object.hasOwn(SP.trade,d)||pq.some(q=>!q.small)||g.t-ptSaid<(d==='look'?3:5)||Math.random()<.3)return;pq=[];laterP(.5,TRA,pickS(SP.trade[['gun','food','med','wear'].includes(d)&&Math.random()<.35?'buy':d]))}
const dealKind=k=>{const i=ITEMS[k];return i.w?'gun':i.wear?'wear':i.food||i.water?'food':/^(band|pills|splint|medkit|pain)$/.test(k)?'med':'buy'};
const guardShotV=guardShot;guardShot=function(i){guardShotV(i);if(net.host&&g.t-ptSaid>9&&Math.random()<.5&&pq.length<1)laterP(1,GUA,pickS(SP.guard.shot))};
// four times a second on the host: who comes, who goes, and the small talk in between
function simPost(up){for(let i=0;i<pq.length;i++)if(g.t>=pq[i].at){const q=pq.splice(i--,1)[0];postSay(q.z,q.s)}
  let near=0;for(const p of up){const d=Math.hypot(p.x-TRA.x,p.z-TRA.z),b=Math.hypot(p.x-GUA.x,p.z-GUA.z),in_=inPost(p.x,p.z,3);let K=seenP.get(p.id);if(!K)seenP.set(p.id,K={n:0,g:0,tr:-999,gu:-999,sh:p.sh,at:0});
    if(Math.hypot(p.x-POST.x,p.z-POST.z)<30)near++;const night=nightK>.5;
    if(in_&&!(p.car>=0)){if(g.t-K.gu>150&&!postBusy()){const s=pickS(SP.guard[night&&Math.random()<.5?'night':K.g?'again':'hi']);K.g++;noSmall();laterP(.3,GUA,s)}K.gu=g.t;
      if(p.sh!==K.sh&&K.sh!==undefined&&g.t>ptFire&&![...zeds.values()].some(z=>z.st!==3&&!TYPES[z.t].gun&&inPost(z.x,z.z,20))){ptFire=g.t+20;pq=[];laterP(.5,GUA,pickS(SP.guard.fire))}
      const a=aimedAt(p,[TRA,GUA]);if(a&&g.t>(K.aim||0)){if(K.aimS&&g.t-K.aimS<1.5){K.aim=g.t+14;pq=[];laterP(.1,a,pickS(SP[a.who].rob))}else K.aimS??=g.t}else if(!a)K.aimS=null}
    K.sh=p.sh;
    if(d<5.5){if(g.t-K.tr>90&&!postBusy()){const hp=p.hp??(p.id===net.id?me.hp:100),s=pickS(SP.trade[hp<45?'hurt':night&&Math.random()<.5?'night':K.n?'again':'hi']);K.n++;K.at=g.t;noSmall();laterP(.3,TRA,s);K.tr=g.t}else if(g.t-K.tr<=90)K.tr=g.t;if(d<4)K.stay=(K.stay||0)+.25}
    else if(d>7.5&&K.stay>6&&d<14){K.stay=0;if(!(g.t-K.bye<20)&&!pq.some(q=>!q.small)){noSmall();laterP(.6,TRA,pickS(SP.trade.bye))}}else if(d>20)K.stay=0}
  if(!near){ptIdle=g.t+rand(12,25);noSmall();return}if(g.t<ptIdle||pq.length||postBusy())return;ptIdle=g.t+rand(35,70);
  const r=Math.random();if(r<.5){const L=pickS(SP.post);let t=.1;L.forEach((s,i)=>{pq.push({at:g.t+t,z:i%2?GUA:TRA,s,small:1});t+=durS(s)+.5});ptIdle+=t}else laterP(.1,r<.78?TRA:GUA,pickS((r<.78?SP.trade:SP.guard).solo))}
let moreT=0;const simCampsV=simCamps;simCamps=function(dt,pl,up){simCampsV(dt,pl,up);if((moreT-=dt)>0)return;moreT=.25;const L=pl.filter(p=>!p.safe);camps.forEach((c,ci)=>{if(c.out)campChat(c,ci,L);
    // somebody they shot is down
    for(const p of pl){const k='dn'+p.id;if(p.st===1&&!c[k]&&c.out){c[k]=1;const z=campsB().find(z=>z.cp===ci&&!z.hu&&z.tg===p.id);if(z)laterB(1,()=>yell(z,'down',.9,1))}else if(!p.st)c[k]=0}});simPost(L.filter(p=>!p.st))};
const resetCampsV=resetCamps;resetCamps=function(){resetCampsV();for(const c of camps){c.chT=c.yT=0;c.yl={};for(const k in c)if(k.startsWith('dn'))delete c[k]}pq=[];seenP.clear();ptSaid=-99;ptIdle=ptFire=0;bQ.length=0};
const event3=net.on.event;net.on.event=(from,e)=>{if(e?.k==='psay'){if(!net.host&&mode!=='menu'&&Object.hasOwn(POSTP,e.w))postHear(e.w,e.s);return}
  if(e?.k==='pdid'){if(net.host&&mode!=='menu'&&typeof e.d==='string')postDid(e.d);return}event3(from,e)};

// ---- on every machine: what the hint says, and when the microphone listens ----
const folkNear0=folkNear;folkNear=r=>{let b=folkNear0(r),bd=b?Math.hypot(b.x-me.x,b.z-me.z):r;if(mode==='menu')return b;for(const z of[...[...zeds.values()].filter(z=>campB2(z)&&z.st!==3&&z.hu!==4),TRA,GUA]){const d=Math.hypot(z.x-me.x,z.z-me.z);if(d<Math.min(bd,z.who?13:z.hu?14:26)){bd=d;b=z}}return b};
const talkHintV=talkHint;talkHint=function(){const h=talkHintV();if(h)return/^Enter: (talk to the bandit|tell them)/.test(h)?h+earsHint():h;if(me.st||me.car>=0||!chatIn.hidden)return'';const z=postBy(me);return z?'Enter: talk to the '+z.n.toLowerCase()+earsHint():''};
setTimeout(()=>Object.assign(GF,{heardVoice,heardChat,sayOptions}),0);
Object.assign(window.GFS,{sayings,SP,POSTP,postBy,postTopic,seenP,postQ:()=>pq,yell,campChat,hearQuiet,durS});
