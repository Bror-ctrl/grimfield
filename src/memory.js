// ---------- other survivors remember: what you did to whom, who told them, and what has happened to themselves since you last met ----------
// Included last of the survivor files, and it only wraps what they do. The host runs it; what people look like goes out as 'wlk'.
// lives: person number (z.k) -> what belongs to that person, whichever group they are in:
//   b when they turned up, xp what they have learned, g {p,h,v} gear they wear, wd a bandage (1 arm, 2 head, 3 leg) since wt, sc a scar, bd a longer beard,
//   fr people they have been with, m {player name: {t, n, r, pb}} their last meeting (when, how many they were, how good their weapon was),
//   h deeds they know of (deed number -> who told them, 0 saw it, -1 people say), gr {n, kd, k, t} a score to settle, ev what has happened to them [time, what, details]
// deeds: what players have done to people. A deed only counts for those who know of it. When enough people know, it becomes part of `fame` (talk.js).
// away: groups that have left the valley for a while. They come back changed.
const DAYT=480,DEEDMAX=24,AWAYMAX=6,lives=new Map();let deeds=[],deedId=1,newsW=[],away=[],memNet=null;
const lifeOf=k=>{let L=lives.get(k);if(!L)lives.set(k,L={k,b:g.t,xp:0,g:{},wd:0,wt:0,sc:0,bd:0,fr:new Set(),m:{},h:new Map(),gr:null,ev:[]});return L};
const aliveM=w=>w.mem.filter(m=>!m.dead),inWorld=w=>w.mem.some(m=>m.z&&zeds.has(m.z)),allW=()=>[...wander.slice(0,WN),...away,...(resW?[resW]:[])];
const daysAgo=t=>{const n=Math.round((g.t-t)/DAYT);return n<1?'earlier today':n<2?'yesterday':n<8?n+' days ago':'a long time ago'},forDays=t=>{const n=Math.round((g.t-t)/DAYT);return n<1?'a few hours':n<2?'a day':n+' days'};
const rankT=t=>RANK[TYPES[t].w]||0,evP=(k,kd,x=0)=>{const L=lifeOf(k);L.ev.push([g.t,kd,x]);if(L.ev.length>5)L.ev.shift()},newsP=(kd,k,x=0,pl='')=>{newsW.push([g.t,kd,k,x,pl]);if(newsW.length>12)newsW.shift()};

// ---- deeds ----
// kind: [how much it weighs, the words: n the player, x the one it was done to ('me' if they say it themselves), my]
const DEED={gift:[.5,(n,x)=>n+' shared food and supplies with '+x],need:[1,(n,x)=>n+' brought '+x+' just what '+(x==='me'?'I':'they')+' needed'],saved:[1.8,(n,x,my)=>n+' saved '+my+' life'],help:[1.5,(n,x)=>n+' stopped to help '+x],fought:[.9,(n,x)=>n+' fought off the dead for '+x],
  raid:[1.6,(n,x)=>n+' took out a bandit camp with '+x],ride:[.8,(n,x)=>n+' gave '+x+' a ride'],spare:[1,(n,x)=>n+' let '+x+' go'],amend:[1.2,(n,x)=>n+' made things right with '+x],
  rob:[-2,(n,x)=>n+' robbed '+x],shot:[-2.2,(n,x)=>n+' shot '+x],kill:[-4,(n,x)=>n+' killed '+x]};
const deedBy=id=>deeds.find(d=>d.i===id),deedText=(d,z,n=d.n)=>{const x=z?.k===d.k?'me':whoIs(d.k).n;return DEED[d.kd][1](n,x,x==='me'?'my':x+'\'s')},youText=(d,z)=>deedText(d,z,'You');
const knowsD=(w,d)=>w.mem.some(m=>!m.dead&&lives.get(m.k)?.h.has(d.i)),knownBy=(w,n)=>deeds.filter(d=>d.n===n&&knowsD(w,d));
const own1=(w,d)=>w.mem.some(m=>m.k===d.k||lives.get(m.k)?.h.get(d.i)===0);      // they were there
function addDeed(kd,n,k,w,x,z){if(!DEED[kd])return null;let d=deeds.find(d=>d.kd===kd&&d.n===n&&d.k===k&&g.t-d.t<DAYT*1.5);const again=!!d;if(d)d.t=g.t;else{deeds.push(d={i:deedId++,n,kd,k,t:g.t,x:Math.round(x),z:Math.round(z),w:DEED[kd][0],o:0});if(deeds.length>DEEDMAX)dropDeed(deeds.shift())}
  for(const o of allW())for(const m of o.mem){if(m.dead)continue;const q=zeds.get(m.z);if(o===w||q&&Math.hypot(q.x-x,q.z-z)<55)lifeOf(m.k).h.set(d.i,0)}
  if(kd==='kill')for(const o of allW())for(const m of o.mem)if(!m.dead&&(o===w||lives.get(m.k)?.h.get(d.i)===0&&lives.get(m.k).fr.has(k)))grudge(m.k,d);
  if(!again&&(kd==='rob'||kd==='shot')&&w&&natW(w)==='bold'&&Math.random()<.65)for(const m of aliveM(w))grudge(m.k,d);return d}
const dropDeed=d=>{for(const L of lives.values())L.h.delete(d.i)},grudge=(k,d)=>{const L=lifeOf(k);if(!L.gr||Math.abs(DEED[L.gr.kd][0])<=Math.abs(d.w))L.gr={n:d.n,kd:d.kd,k:d.k,t:g.t}},forgive=w=>{for(const m of w.mem){const L=lives.get(m.k);if(L)L.gr=null}w.vg=null};
const grudgeOf=(w,n)=>{for(const m of w.mem)if(!m.dead){const G=lives.get(m.k)?.gr;if(G&&G.n===n)return{...G,by:m.k}}return null};
// what somebody does changes `fame` at once. Here it is taken back and turned into a deed, and people hear of it when they hear of it
function deedIn(kd,w,k,run){if(w.camp)return run();      // the people of a camp keep their own count
  const was=new Map(fame),r=run();let D=null;for(const[n,v]of[...fame]){const d=v-(was.get(n)||0);if(Math.abs(d)<.01)continue;const K=typeof kd==='function'?kd(d):kd;if(!K)continue;was.has(n)?fame.set(n,was.get(n)):fame.delete(n);const q=zeds.get(w.mem.find(m=>m.k===k)?.z);D=addDeed(K,n,k,w,q?.x??w.x,q?.z??w.z)}return D||r}
{const a=gotGift;gotGift=function(id,kind,i){const z=zeds.get(i),w=z&&z.cp>=100&&wanderOf(z);if(!w||w.camp||w.mood==='foe'||w.go==='rob')return a(id,kind,i);const n=nameOf(id),t0=w.know?.[n]?.v??0;deedIn(kind==='need'?'need':'gift',w,z.k,()=>a(id,kind,i));
    // those you have wronged come round, if you give enough back
    const K=w.know?.[n];if(!K||K.v<=t0)return;const B=deeds.filter(d=>d.n===n&&d.w<0&&!d.am&&d.kd!=='kill'&&own1(w,d));if(B.length&&K.v>=.5){for(const d of B){d.am=1;d.w*=.4}for(const m of w.mem){const L=lives.get(m.k);if(L?.gr?.n===n&&L.gr.kd!=='kill')L.gr=null}addDeed('amend',n,z.k,w,z.x,z.z);soonW(w,3.2,z,one(MS.amend))}};
  const b=aidDown;aidDown=function(c){const D=c.L.find(q=>q.hu===3);return D?(deedIn('saved',c.w,D.k,()=>b(c)),true):b(c)};
  const t=takenFrom;takenFrom=function(c){deedIn('rob',c.w,c.z.k,()=>t(c))};
  const h=thank;thank=function(w,z,id,s){deedIn('help',w,z?.k??w.mem[0].k,()=>h(w,z,id,s))};
  const f=sawKills;sawKills=function(w,L){deedIn('fought',w,L[0].k,()=>f(w,L))};
  const e=threatTalk;threatTalk=function(w,z,id,s,key){let r;deedIn(d=>d>0?'spare':'',w,z.k,()=>{r=e(w,z,id,s,key)});return r};
  const l=helpless;helpless=function(z,w,dt,up){if(!z.shot)return l(z,w,dt,up);deedIn('shot',w,z.k,()=>l(z,w,dt,up))};
  const s=teamSim;teamSim=function(st,pl){const w=wander.find(w=>w.team&&w.job?.k==='camp');if(!w)return s(st,pl);deedIn('raid',w,w.mem.find(m=>!m.dead)?.k??w.mem[0].k,()=>s(st,pl))};
  const r=rideTick;rideTick=function(w,L,all,st){if(!w.ride)return r(w,L,all,st);deedIn('ride',w,L[0].k,()=>r(w,L,all,st))};
  const an=anger;anger=function(w,id,line,t){const m=w.mood,hurt=w.ang>0&&w.style!=='rob'&&!w.fk;an(w,id,line,t);if(m!=='foe'&&w.mood==='foe'&&hurt)w.mad=nameOf(id)};
  const d=wanderDied;wanderDied=function(z){const w=wanderOf(z),m=w?.mem[z.slot];if(!m||m.dead||w.camp)return d(z);const mad=w.mad,by=everyone().find(p=>p.id===z.tg||p.id===z.by),n=by&&nameOf(by.id),f=w.mood==='friend';
    deedIn('kill',w,z.k,()=>d(z));if(!m.dead)return;if(n&&!f&&mad===n&&!w.home)addDeed('kill',n,z.k,w,z.x,z.z);const pl=placeNear(z.x,z.z),killed=n&&(f||mad===n);
    for(const q of aliveM(w)){lifeOf(q.k).fr.add(z.k);evP(q.k,'lost',[z.k,killed?4:n?1:0])}newsP(killed?'shot':'dead',z.k,0,pl)}}

// ---- what a group that has not met you thinks of you, from what they have heard ----
const heardV=(w,n)=>clamp(knownBy(w,n).reduce((s,d)=>s+(own1(w,d)?0:d.w*.9),0),-5,3);
{const was=knowOf;knowOf=function(w,id){const n=nameOf(id),fresh=!w.know||!Object.hasOwn(w.know,n),K=was(w,id);if(fresh&&!w.home){K.v=clamp(K.v+heardV(w,n),-6,6);K.asked??=new Set()}return K}}
function hears(w,d,src){let nw=false;for(const m of aliveM(w)){const L=lifeOf(m.k);if(!L.h.has(d.i)){L.h.set(d.i,src);nw=true}if(d.kd==='kill'&&!L.gr&&w.mood==='friend'&&(L.fr.has(d.k)||natW(w)==='bold'&&Math.random()<.12))grudge(m.k,d)}
  if(nw&&w.know&&Object.hasOwn(w.know,d.n)){const K=w.know[d.n];K.v=clamp(K.v+d.w*.5,-6,10)}return nw}
// word gets around: quickly where people meet, and slowly over the trading post and the radio
function gossip(st){const G=allW().filter(w=>aliveM(w).length);
  for(const d of deeds){const A=G.filter(w=>knowsD(w,d));if(!A.length)continue;
    for(const w of G){if(A.includes(w))continue;const o=A.slice().sort((a,b)=>Math.hypot(a.x-w.x,a.z-w.z)-Math.hypot(b.x-w.x,b.z-w.z))[0],gone=away.includes(w)||away.includes(o),D=gone?900:Math.hypot(o.x-w.x,o.z-w.z),near=D<80&&!w.feud&&!o.feud,p=near?st/14:st/(450+D);
      if(Math.random()>=p)continue;const s=one(aliveM(o));hears(w,d,s.k);if(!near&&!gone&&!w.home&&!o.home&&typeof wkTell==='function'&&Math.random()<.4)wkTell(o,airTalk(d,s.k))}
    if(!d.o&&(A.length>2||g.t-d.t>DAYT*2)){d.o=1;fameAdd(d.n,d.w)}}}
const airTalk=(d,k)=>[[0,d.w<0?one(['Everyone, listen. ','Watch yourselves out there. ','Bad news. '])+deedText(d)+', near '+placeNear(d.x,d.z):one(['Good news for once. ','You won\'t believe this. '])+deedText(d)],[1,d.w<0?one(['Copy. We\'ll stay away from '+d.n,d.n+'. I\'ll remember that name']):one(['Really? There are still people like that?','Good to know. '+d.n+', right?'])]];

// ---- what they say about it ----
const MS={amend:['You didn\'t have to do that. ...We\'re good now','Ok. That makes up for it. Mostly','I didn\'t think you\'d ever pay that back. Thank you'],
  hi:(n,t)=>['Hey, '+n+'! It\'s been '+t,n+'! '+cap1(t)+'. I wondered if you were still alive','Look who it is. '+cap1(t)+' and you still have all your fingers'],
  good:(n,s)=>['Wait. Are you '+n+'? '+s,'You\'re '+n+', right? '+s+'. Good to finally meet you','Hey! People talk about you, '+n+'. '+s],bad:(n,s)=>['You\'re '+n+'. '+s+'. Stay right there','I know that face. '+s+'. Don\'t come any closer','Don\'t move, '+n+'. We heard. '+s],
  bad1:{rob:['You again. You took everything I had. Stay back!','Not you. I have nothing left for you to take'],shot:['You shot one of us. Did you think we\'d forget?','Stay back! I still have the scar from last time'],kill:['You. After what you did, you come here?','I see that face when I sleep. Stay back!']},
  far:n=>['Hey! Is that '+n+'? We\'ve heard about you!',n+'? Is that you? Don\'t shoot!'],farG:n=>['Hey! You! Stay where you are!',n+'! Don\'t walk away from me!','I know you, '+n+'! We need to talk!'],far1:n=>['Hey, '+n+'! Over here!',n+'! It\'s me!'],run:n=>['It\'s '+n+'! Go!','That\'s '+n+'. We\'re leaving, now','Oh no. Not '+n],run1:n=>['It\'s '+n+'. Time to go','Oh no. Not '+n],
  mate:(o,s)=>['You\'re with '+o+', aren\'t you? '+s,'I know your friend '+o+'. '+s],kept:['I kept something for you. For last time','Here. I said I wouldn\'t forget'],even:n=>['That was for '+n,'Now we\'re even'],evenR:['Now we\'re even','How does it feel?'],later:['Not today. But I won\'t forget this','Keep walking. We\'ll meet again'],strike:{kill:n=>['This is for '+n+'!','You killed '+n+'!'],rob:()=>['Remember me? I want my things back!'],shot:()=>['Remember me? Now it\'s my turn!']}};
const srcText=(w,d)=>{for(const m of aliveM(w)){const s=lives.get(m.k)?.h.get(d.i);if(s>0)return whoIs(s).n}return''};
const toldBy=(w,d,z)=>{const s=srcText(w,d),t=deedText(d,z,'you');return s&&s!==whoIs(d.k).n?s+' told [us|me] '+t:s?whoIs(d.k).n+' told [us|me] about it. '+cap1(t):cap1(t)};
const wName=t=>({1:'pistol',2:'shotgun',3:'rifle',7:'submachine gun',8:'hunting rifle',5:'bat',14:'axe',10:'machete'})[TYPES[t].w]||'bat';
const LOSTW=['The dead got them','Somebody shot them','A fever. It took three days','I don\'t know how. We just found them'],whoJ=k=>whoIs(k).n;
// the most important thing that has happened to one of them since time t. Returns [words, event] or null
function lifeLine(z,t,L=lives.get(z.k),n=''){if(!L)return null;const E=L.ev.filter(e=>e[0]>t),f=k=>E.filter(e=>e[1]===k).at(-1);let e;
  if(e=f('lost')){const[k,how]=e[2];if(how===4)return n&&L.gr?.n===n?null:[whoJ(k)+' is dead. Somebody shot them, '+daysAgo(e[0]),e];return[whoJ(k)+' is dead. '+LOSTW[how]+', '+daysAgo(e[0]),e]}
  if(e=f('gun'))return['I found a '+wName(e[2])+'. '+one(['I feel like a different person','It changes how people talk to you','Took me long enough']),e];if(e=f('join'))return['I\'m with '+whoJ(e[2])+' now. '+one(['It\'s better than being alone','We met on the road. Nobody shot anybody, so we stayed']),e];
  if(e=f('left'))return[whoJ(e[2])+' went another way. We said goodbye properly. That\'s rare these days',e];if(e=f('robbed'))return['Somebody robbed me '+daysAgo(e[0])+'. They took my '+wName(e[2]),e];
  if(e=f('wound'))return[['','Don\'t mind the arm. I was climbing in through a window, and the window won','I got hit on the head '+daysAgo(e[0])+'. The bandage looks worse than it is','My leg is healing. I can walk, I just complain more'][e[2]]||'I got hurt, but I\'m healing',e];
  if(e=f('scar'))return['Yes, it\'s a scar. You should see the window',e];if(e=f('gear'))return['Look, I found a '+ITEMS[e[2]].n+'. '+one(['Only a little blood on it','It even fits']),e];return null}
// the first words when you meet again, or when they only know you from what others say
function greetW(w,L,n,id){const R=L.map(z=>[z,lives.get(z.k)?.m[n]]).filter(a=>a[1]&&g.t-a[1].t>200).sort((a,b)=>b[1].t-a[1].t)[0],D=knownBy(w,n).sort((a,b)=>Math.abs(b.w)-Math.abs(a.w)||b.t-a.t),K=knowOf(w,id);
  if(R){const[z,M]=R,bad=D.find(d=>d.w<0&&!d.am&&own1(w,d));if(bad&&K.v<2)return[z,one(MS.bad1[bad.kd])];if(K.v<2)return null;const l=lifeLine(z,M.t,undefined,n),d=forDays(M.t),q=Math.random();if(l&&(l[1][1]==='lost'||q<.65)){l[1][3]=n;return[z,'Hey, '+n+'. '+l[0]]}
    const g1=D.find(d=>d.w>=.8&&d.k===z.k&&g.t-d.t>DAYT*.4);if(g1&&q<.8)return[z,n+'! I haven\'t forgotten. '+youText(g1,z)];return[z,one(MS.hi(n,d))]}
  const d=D.find(d=>!own1(w,d)&&Math.abs(d.w)>=.5&&(K.v<2?d.w<0:d.w>0));if(!d)return null;return[L[0],one(d.w<0?MS.bad(n,toldBy(w,d,L[0])):MS.good(n,toldBy(w,d,L[0])))]}
{const was=meetW;meetW=function(w,L,q){const n=nameOf(q.id),G=w.vg&&w.vg.n===n?w.vg:null,hi=G?null:greetW(w,L,n,q.id),p0=w.q.length;
    if(G&&G.ask){w.style=w.style==='rob'?'wary':w.style;const K=knowOf(w,q.id);K.v=Math.min(K.v,.2)}was(w,L,q);
    if(G&&G.ask&&w.go==='guard'){w.q=[];const z=L.find(z=>z.k===G.by)||L[0],c=ctx(w,z,q.id);G.ask=0;if(c)soonW(w,.5,z,null,()=>{if(w.go!=='guard'||w.who!==q.id)return;G.at=g.t;askQ(ctx(w,z,q.id)||c,VENGQ[G.kd](G))});return}
    for(const z of L){const M=lifeOf(z.k).m,o=M[n];if(!o||g.t-o.t>200)w.since={n,t:o?.t??-1};M[n]={t:g.t,n:L.length,r:r1(rankT(z.t)),pb:o?.pb||0};const k=Object.keys(M);if(k.length>6)delete M[k[0]]}
    const it=w.q.slice(p0).find(q=>q.s);if(!it||w.go==='rob')return;if(hi){it.s=plur(hi[1],L.length<2);if(w.go==='guard'){const d=knownBy(w,n).filter(d=>d.w<0).sort((a,b)=>a.w-b.w)[0],o=d&&w.q.slice(p0).find(q=>!q.s&&q.f);if(o){o.at+=1.5;o.f=()=>{if(w.go==='guard'&&w.who===q.id&&!w.ask){const c=ctx(w,livingW(w)[0],q.id);if(c)askQ(c,KNOWQ(d,own1(w,d)))}}}}if(!hi[0].hid)it.i=hi[0].id;w.chatT+=3}
    else if(w.go==='meet'||w.go==='guard'){      // they know what your friend did
      for(const o of everyone()){const on=nameOf(o.id);if(o.id===q.id||o.st===2||Math.hypot(o.x-q.x,o.z-q.z)>45)continue;const d=knownBy(w,on).sort((a,b)=>Math.abs(b.w)-Math.abs(a.w))[0];if(!d||Math.abs(d.w)<1)continue;it.s=one(MS.mate(on,cap1(deedText(d,L[0],'they'))));trust(w,q.id,clamp(d.w*.4,-1.2,.8));break}}
    // somebody you once helped has kept something for you
    const z=hi?.[0],M=z&&lives.get(z.k)?.m[n];if(w.go==='meet'&&M&&!M.pb&&!w.fake&&deeds.some(d=>d.n===n&&d.k===z.k&&d.w>=1)&&Math.random()<.6){M.pb=1;const c=ctx(w,z,q.id),[k,a]=one([['band',2],['am9',12],['beans',2],['pills',1],['shell',5],['water',2],['coin',20]]);if(c)soonW(w,5,z,one(MS.kept),()=>handOver(z,c.p,{k,n:a}))}}}

// ---- seeing you from a distance: fear, thanks and old scores ----
// What they ask when they have come to settle a score: [words, trust, answer, what happens]
const calmDown=(c,f,yes,no)=>{const w=c.w,T=c.f.t,v=f+({warm:.2,nervous:.15,grumpy:-.15,'old hand':.05}[T]||0);w.vg=null;w.grimT=g.t+12;if(Math.random()<v){forgive(w);c.K.v=clamp(c.K.v,.3,1.5);leaveW(w,300);return yes}anger(w,c.id,'',1.6);return no},
  QO=[['I\'m sorry. I\'d take it back if I could',.3,'',c=>calmDown(c,.55,'...Sorry doesn\'t bring anything back. But I\'m tired of this. Go. Before I change my mind','Sorry? You\'re sorry?')],['I had no choice',0,'',c=>calmDown(c,.3,'That\'s what we all say. ...Just go','There\'s always a choice')],['You have the wrong person',-.3,'',c=>calmDown(c,.15,'...Maybe. It was dark. Get out of here','I never forget a face')],['Walk away, or you\'re next',-1,'',c=>calmDown(c,edgeW(c.w,c.L,c.id)<-.6?.6:.05,'...You\'re not worth dying for. This isn\'t over','Then let\'s find out')]];
const VENGQ={kill:G=>({q:()=>'You\'re '+G.n+'. You killed '+whoIs(G.k).n+'. Give me one reason not to shoot you',o:QO}),shot:G=>({q:()=>'I know you, '+G.n+'. You shot '+(G.by===G.k?'me':whoIs(G.k).n)+'. Give me one reason to let you walk',o:QO}),rob:G=>({q:()=>'Remember me, '+G.n+'? You took everything [we|I] had. What do you say to that?',o:QO})};
const plainK=w=>!w.home&&!w.team&&!w.fake&&w.mood==='friend'&&w.style!=='rob';
{const was=chooseW;chooseW=function(w,L,p,d){const n=nameOf(p.id);if(w.home||w.team||w.fake&&!grudgeOf(w,n))return was(w,L,p,d);const e=edgeW(w,L,p.id),G=grudgeOf(w,n),bold=natW(w)==='bold';
    if(G&&w.mood==='friend'){const q=e-nerveW(w)+(G.kd==='kill'?.5:0)+(bold?.3:0);if(q>-.5){w.vg={...G,ask:Math.random()<(gunOut(realP(p.id)||p)?.35:.6)?1:0,at:g.t};if(w.vg.ask){w.style=w.style==='rob'?'wary':w.style;w.hl={n,G:1,t:g.t+40};return hailW(w,L,p,false)}w.mood='foe';const r=was(w,L,p,d);if(w.W?.st==='slip'){w.mood='friend';w.vg=null}return r}
      w.why={k:'fear',U:{},e,br:0};return startW(w,L,'slip',p.id,30,{px:p.x,pz:p.z,n:1,run:d<26?1:0})}
    if(plainK(w)){const D=knownBy(w,n),bad=-D.reduce((s,d)=>s+Math.min(0,d.w),0),good=D.reduce((s,d)=>s+Math.max(0,d.w),0),W=w.W||{},base={px:p.x,pz:p.z,n:(W.n|0)+1,met:!!W.met};
      if(bad-good*.5>1.5&&Math.random()<clamp(.3+bad*.08-e*.14-(bold?.2:0),.05,.85)){w.why={k:'fear',U:{},e,br:0};const N=startW(w,L,'slip',p.id,30,{...base,run:d<26||W.met?1:0});if(d<48)sayW(w,one(L),one((L.length<2?MS.run1:MS.run)(n)));w.scared=(w.scared||0)+.3;return N}
      if(good-bad>=1&&knowOf(w,p.id).v>=1&&Math.random()<.6&&!calmNow()){w.why={k:'thanks',U:{},e,br:0};w.hl={n,own:L.some(z=>lives.get(z.k)?.m[n]),t:g.t+40};return hailW(w,L,p,false)}}
    return was(w,L,p,d)};
  const say=sayW;sayW=function(w,z,s){if(w.grimT>g.t)s=s.replace(/ (:\)|haha)$/,'');const h=w.hl;if(h&&(WS.far.includes(s)||WS.farGun.includes(s))){if(h.t>g.t)s=one((h.G?MS.farG:h.own?MS.far1:MS.far)(h.n));w.hl=null}say(w,z,s)};
  const hit=strikeW;strikeW=function(w,L,p){const G=w.vg;hit(w,L,p);if(G&&G.n===nameOf(p.id)&&!G.said){G.said=1;sayW(w,L.find(z=>z.k===G.by)||L[0],one(MS.strike[G.kd](whoIs(G.k).n)))}};
  const pk=pickGoal;pickGoal=function(w,pl){pk(w,pl);if(w.home||w.team||calmNow()||g.t<w.coolTo||w.mood!=='friend'||natW(w)!=='bold'||Math.random()>.2)return;const p=pl.find(p=>!p.st&&grudgeOf(w,nameOf(p.id)));if(p&&!w.rest){const P=wayTo(w.x,w.z,p.x,p.z);if(P.length>3){w.path=P;w.goal='x'}}}}
// while it lasts: no answer, or the score is settled
function scoreTick(w,pl){const G=w.vg;if(!G)return;const p=pl.find(p=>nameOf(p.id)===G.n),L=livingW(w);
  if(p&&p.st>0&&G.said&&L.some(z=>distW(z,p)<60)){forgive(w);standDown(w);w.war=null;w.style='wary';const K=knowOf(w,p.id);K.v=clamp(K.v,-1,1);soonW(w,1.4,L[0],one(G.kd==='kill'?MS.even(whoIs(G.k).n):MS.evenR));leaveW(w,500);return}
  if(w.mood==='foe'){if(!L.length||!w.war&&!w.W&&!L.some(z=>z.al>0)){w.mood='friend';w.style='wary';w.vg=null;w.coolTo=g.t+300}return}
  if(w.go==='guard'){if(!G.ask&&g.t-G.at>27&&!w.ask&&p){w.vg=null;if(edgeW(w,L,p.id)>nerveW(w)-.3)anger(w,p.id,'I thought so',.8);else{sayW(w,L[0],one(MS.later));leaveW(w,300)}}}
  else if(w.go!=='wit'&&g.t-G.at>6)w.vg=null}

// what they ask instead of "who are you", when they know very well who you are
const KNOWQ=(d,mine)=>mine?{q:'What do you want this time?',o:[['I came to say I\'m sorry',1,'...Ok. Say it from over there'],['Nothing. I\'m only passing through',.5,'Then pass. Slowly'],['The same as last time',-3,'I thought so']]}
  :{q:'Is it true, what they say about you?',o:[['It\'s true. I\'m not proud of it',1,'At least you don\'t lie about it'],['I had no choice',.5,'Maybe. I wasn\'t there'],['They got it wrong',.2,'People often do. Not always'],['Want to find out?',-2,'No. I want you to leave']]};

// ---- what you can ask them ----
Object.assign(TOPIC,{
  rep:{say:'What have you heard about me?',ok:calm,re:/\b(heard (of|about) me|know (who i am|me)|my (name|reputation))\b/i,a:c=>{const D=knownBy(c.w,c.n).sort((a,b)=>b.t-a.t);if(!D.length)return['Nothing. Should I have?','Nobody has said your name to [us|me]. That\'s good, mostly'];const d=D[0],o=D.find(q=>q.w*d.w<0);return cap1(own1(c.w,d)?'I was there. '+youText(d,c.z):toldBy(c.w,d,c.z))+(o?'. But '+deedText(o,c.z,'you')+' too. So I don\'t know what to think':d.w>0?'. People like you for that':'. People don\'t forget that')}},
  since:{say:'What has happened since last time?',ok:c=>calm(c)&&!c.w.home&&c.w.since?.n===c.n&&c.w.since.t>=0,re:/\b(since (last time|we met|then)|been up to|what'?s new)\b/i,a:c=>{const t=c.w.since.t;for(const z of[c.z,...c.L]){const l=lifeLine(z,t,undefined,c.n);if(l&&l[1][3]!==c.n){l[1][3]=c.n;return z===c.z?l[0]:whoIs(z.k).n+' can tell you. '+(l[1][1]==='lost'?l[0]:'It\'s been a strange few days')}}return['Nothing much. Walked, ate, slept. That\'s a good week now','Same road, same shoes','Nothing worth telling. That\'s the best kind of news']}}});
MENU.splice(3,0,'since','rep');TYPED.unshift('since','rep');
const gossipLine=c=>{const t=g.t,N=newsW.filter(e=>t-e[0]>150&&t-e[0]<DAYT*6&&!c.w.mem.some(m=>m.k===e[2])&&!c.w.told?.has('n'+e[0])).reverse(),e=N[Math.random()*Math.min(3,N.length)|0],D=deeds.filter(d=>d.n!==c.n&&knowsD(c.w,d)&&!own1(c.w,d));
  if(D.length&&(!e||Math.random()<.4)){const d=one(D);return'There\'s somebody called '+d.n+'. '+deedText(d,c.z,'They')+'. Do you know them?'}if(!e)return'';(c.w.told??=new Set()).add('n'+e[0]);const n=whoIs(e[2]).n,at=e[4]?' near '+e[4]:'';
  return{shot:'Somebody shot '+n+at+'. '+(deeds.some(d=>d.kd==='kill'&&d.k===e[2]&&knowsD(c.w,d))?'We know who, too':'Nobody knows who'),dead:n+' is dead. Somebody found the body'+at,sick:n+' is dead. A fever, they say. What a stupid way to go',join:n+' and '+whoJ(e[3])+' travel together now. Good for them',back:n+' is back in the valley. I thought they were dead'}[e[1]]||''};
{const P=TOPIC.people.a;TOPIC.people.a=c=>(Math.random()<.7||!c.K.asked.has('people'))&&gossipLine(c)||P(c);
  const H=TOPIC.how.a;TOPIC.how.a=c=>{const l=c.w.home?null:lifeLine(c.z,g.t-DAYT*3,undefined,c.n);if(l&&l[1][3]!==c.n){l[1][3]=c.n;return l[0]}return H(c)};
  const M=TOPIC.me.a;TOPIC.me.a=c=>{const D=knownBy(c.w,c.n).filter(d=>own1(c.w,d)).sort((a,b)=>Math.abs(b.w)-Math.abs(a.w))[0];return D?youText(D,c.z)+'. '+(D.w>0?one(['I don\'t forget things like that','That says enough']):one(['I\'m trying to forget it. I can\'t','So what do you think?'])):M(c)};
  const S=TOPIC.sorry,ok=S.ok,a=S.a;S.ok=c=>ok(c)||knownBy(c.w,c.n).some(d=>d.w<0&&!d.am&&own1(c.w,d));S.a=c=>{if(c.w.ang>0||!S.ok(c))return a(c);if(c.K.asked.has('sorry'))return'Words are cheap. Give something back';trust(c.w,c.id,.8);return['Sorry is a start. Giving something back would be better','...Ok. I heard you. It doesn\'t fix it']};
  const G=sayings_;sayings_=function(w,z,id){const L=G(w,z,id);if(w.mood!=='foe'&&w.go!=='rob'&&w.go!=='held'&&!w.ask&&!L.some(a=>a[0]==='sorry')){const c=ctx(w,z,id);if(c&&c.K.v<2&&TOPIC.sorry.ok(c))L.splice(1,0,['sorry','I\'m sorry for what I did'])}return L}}

// ---- what happens to people while nobody is looking ----
const HATS=['bikeh','helmet'],VESTS=['stabv','vest'],skillW=w=>{const A=aliveM(w);return A.reduce((s,m)=>s+skillOf(m.k),0)/Math.max(1,A.length)};
{const was=skillOf;skillOf=function(k){const L=lives.get(k);return L?clamp(was(k)+L.xp,.03,1):was(k)}}      // whoever lives, learns
const leftAlone=w=>!w.home&&!w.team&&!w.ev&&!w.feud&&!w.mi&&!w.stay&&!w.drv&&!w.camp&&!w.vg&&!inWorld(w)&&aliveM(w).length>0;
function wound(m,wd){const L=lifeOf(m.k);L.wd=wd;L.wt=g.t;evP(m.k,'wound',wd)}
function betterGun(m){const r=rankT(m.t===UN?W0+4:m.t),late=dayOf(g.t)>3,C=[];for(let t=W0;t<UN;t++)if(rankT(t)>r&&rankT(t)<=r+3.1&&(late||rankT(t)<5))C.push(t);if(!C.length)return 0;m.t=one(C);evP(m.k,'gun',m.t);return 1}
function betterGear(m){const L=lifeOf(m.k),q=Math.random(),up=(s,A)=>{const i=A.indexOf(L.g[s]);if(i>=A.length-1)return 0;L.g[s]=A[i+1];evP(m.k,'gear',L.g[s]);return 1};if(q<.35)return up('h',HATS);if(q<.65)return up('v',VESTS);
  const c=ITEMS[packOn(m.k)].cap,P=Object.keys(PVAR).filter(k=>ITEMS[k].cap>c&&ITEMS[k].cap<=c+7);if(!P.length)return 0;L.g.p=one(P);evP(m.k,'gear',L.g.p);return 1}
const packOn=k=>lives.get(k)?.g.p||packOf(k);
function dieFar(w,m,how){m.dead=1;m.z=0;for(const q of aliveM(w)){lifeOf(q.k).fr.add(m.k);evP(q.k,'lost',[m.k,how])}newsP(how===2?'sick':'dead',m.k,0,away.includes(w)?'':placeNear(w.x,w.z));w.scar=g.t}
// about once a day for everybody: they they heal, and something may happen
function lifeEvent(w){const A=aliveM(w),sk=skillW(w),late=dayOf(g.t);
  for(const m of A){const L=lifeOf(m.k);L.xp=Math.min(.35,L.xp+.012);if(L.wd&&g.t-L.wt>DAYT*rand(2,3.5)){if(L.wd===2&&!L.sc&&Math.random()<.6){L.sc=1;evP(m.k,'scar')}L.wd=0}if(!L.bd&&g.t-L.b>DAYT*5)L.bd=1;if(L.gr&&g.t-L.gr.t>DAYT*15)L.gr=null;for(const o of A)if(o!==m)L.fr.add(o.k)}
  const r=Math.random(),m=one(A),bad=.2*(1.35-sk);
  if(r<bad){if(Math.random()<.3&&A.length<2||Math.random()<.14){dieFar(w,m,Math.random()<.25?2:A.length<2?0:3);return'dead'}if(Math.random()<.22&&rankT(m.t)>1.6){const t=m.t;m.t=W0+4+(Math.random()*3|0);evP(m.k,'robbed',t);if(w.style==='open')w.style='wary';return'robbed'}m.hp=Math.max(25,m.hp-rand(25,50));wound(m,1+(Math.random()*3|0));return'wound'}
  if(r<bad+.2+sk*.12&&betterGun(m))return'gun';if(r<bad+.5)return betterGear(m)?'gear':'';
  if(r<bad+.68&&w.mood==='friend'&&!w.fake&&w.style!=='rob'){if(A.length>2&&Math.random()<.35)return partW(w);return joinW(w)}return''}
// two that walk alone find each other, or somebody goes their own way
function joinW(w){const A=aliveM(w),i=wander.indexOf(w),o=allW().find(o=>o!==w&&leftAlone(o)&&o.mood==='friend'&&!o.fake&&o.style!=='rob'&&natW(o)!=='loner'&&away.includes(o)===away.includes(w)&&(away.includes(w)||Math.hypot(o.x-w.x,o.z-w.z)<450)&&aliveM(o).length+A.length<=3);if(!o||natW(w)==='loner'||A.length>1)return'';
  o.mem=o.mem.filter((q,j)=>!j||!q.dead);if(o.mem.length>3)return'';const m=A[0],f=aliveM(o)[0];for(const q of aliveM(o)){evP(q.k,'join',m.k);lifeOf(q.k).fr.add(m.k);lifeOf(m.k).fr.add(q.k)}evP(m.k,'join',f.k);o.mem.push({...m,z:0});
  for(const[n,k]of Object.entries(w.know||{})){const q=o.know[n];if(!q)o.know[n]={v:k.v*.8,met:k.met,asked:new Set()};else q.v=(q.v+k.v)/2}newsP('join',m.k,f.k);m.dead=1;if(w.car>=0)w.car=-1;if(i<0)away.splice(away.indexOf(w),1);else w.back=g.t+rand(1100,2000);return'join'}
function partW(w){if(away.length>=AWAYMAX)return'';const A=aliveM(w),m=A.at(-1);if(m===w.mem[0])return'';for(const q of A)if(q!==m)evP(q.k,'left',m.k),evP(m.k,'left',q.k);w.mem.splice(w.mem.indexOf(m),1);
  const know={};for(const[n,k]of Object.entries(w.know||{}))know[n]={v:k.v,met:k.met,asked:new Set()};away.push(freshW({x:w.x,z:w.z,mood:'friend',fake:false,style:w.style,need:null,know,bag:[],mem:[{...m,z:0}],ret:g.t+rand(.7,2.5)*DAYT}));return'left'}
{const was=farFight;farFight=function(w,o){const pre=[w,o].filter(Boolean).map(q=>[q,q.mem.map(m=>[m,m.dead,m.hp])]);was(w,o);for(const[q,M]of pre)for(const[m,d,h]of M){if(m.dead&&!d)dieFar(q,m,o?1:0);else if(!m.dead&&h-m.hp>24&&Math.random()<.35&&!lifeOf(m.k).wd)wound(m,1+(Math.random()*3|0))}}}

// ---- they come and go. Those who know you leave for a while and come back, so you meet the same people again ----
const metYou=w=>aliveM(w).some(m=>Object.keys(lives.get(m.k)?.m||{}).length);
const nameFree=(n,w)=>!allW().some(o=>o&&o.mem.some(m=>(o!==w)&&!m.dead&&whoIs(m.k).n===n))&&!newsW.some(e=>whoIs(e[2]).n===n)&&!deeds.some(d=>whoIs(d.k).n===n);
{const was=newWander;newWander=function(i,pl){let w=was(i,pl);w.mem.forEach((m,j)=>{for(let t=0;t<60&&(!nameFree(whoIs(m.k).n,w)||w.mem.some((q,e)=>e<j&&whoIs(q.k).n===whoIs(m.k).n));t++)m.k=1+(Math.random()*9e4|0)});
    const R=away.filter(a=>g.t>a.ret&&aliveM(a).length).sort((a,b)=>metYou(b)-metYou(a)||a.ret-b.ret);
    if(R.length&&Math.random()<.85){const a=R[0];away.splice(away.indexOf(a),1);Object.assign(a,{x:w.x,z:w.z,path:[],rest:0,goal:'',go:'walk',who:null,W:null,war:null,coolTo:0,back:0,part:false,seek:null,q:[],ret:0});wander[i]=w=a;newsP('back',aliveM(a)[0].k)}
    else for(const d of deeds)if(d.o&&Math.random()<.5)for(const m of w.mem)lifeOf(m.k).h.set(d.i,-1);return w}}
let memA=0,memB=0,lookT=0,memS=0;
function memTick(dt,pl){memA+=dt;if(memA<2)return;const st=memA;memA=0;
  for(const w of allW()){if(w.fake)w.fk=1;scoreTick(w,pl);
    if(['meet','follow','hold','ride','guard'].includes(w.go)&&w.who!==null&&!w.home){const n=nameOf(w.who);for(const z of livingW(w)){const o=lives.get(z.k)?.m[n];if(o){o.t=g.t;o.n=livingW(w).length}}}
    if(w.mad&&w.mood==='foe'&&!inWorld(w)&&!w.war&&g.t-(w.seen||0)>200){w.mood='friend';w.style='wary';w.hurt=0;const K=w.know?.[w.mad];if(K)K.v=Math.min(K.v,-2);w.mad=0}
    if(w.home||!w.mem.some(m=>!m.dead))continue;w.lfT??=g.t+rand(120,420);if(w.lfT>g.t+DAYT*2)w.lfT=g.t+rand(120,420);if(g.t>w.lfT&&leftAlone(w)&&(away.includes(w)||nearD(pl,w.x,w.z)>150)){w.lfT=g.t+rand(330,560);lifeEvent(w)}}
  away=away.filter(w=>aliveM(w).length);
  if((memB+=st)<8)return;gossip(memB);
  for(let i=0;i<WN;i++){const w=wander[i];if(!w||!leftAlone(w)||away.length>=AWAYMAX||nearD(pl,w.x,w.z)<260||w.coolTo<g.t&&metYou(w)&&!w.lv)continue;
    // whoever you have just met goes soon. The others now and then
    if(Math.random()<memB/DAYT*(metYou(w)?.9:.3)){w.lv=0;w.ret=g.t+rand(.8,2.6)*DAYT;if(w.car>=0)w.car=-1;away.push(w);newWander(i,pl).coolTo=g.t+rand(250,420)}}      // whoever takes their place keeps to other parts of the map at first: you don't meet more people because of this
  memB=0;
  if(lives.size>60){const K=new Set(allW().flatMap(w=>w.mem.map(m=>m.k)));for(const k of lives.keys())if(!K.has(k))lives.delete(k)}}
{const was=simWander;simWander=function(dt,pl,up){was(dt,pl,up);memTick(dt,pl);if((lookT-=dt)<0){lookT=3;sendLooks()}if(together()&&(memS-=dt)<0){memS=45;net.event({k:'wmem',lf:packLives(),wr:packFame()});net.event({k:'wmem',pt:packWander()})}}}

// ---- how they look now: bandages, scars, beards, and what they have found to wear ----
const baseWho=new Map(),lookRow=k=>{const L=lives.get(k);return[k,L?.g.h||'',L?.g.v||'',L?.g.p||'',L?.wd|0,L?.sc|0,L?.bd|0]},wornK=(k,s)=>typeof k==='string'&&Object.hasOwn(ITEMS,k)&&ITEMS[k].wear===s?k:'';
function lookTake(a){const k=clampN(a[0],1,1e6,0)|0;if(!k)return;const wd=clampN(a[4],0,3,0)|0,h=wd===2?'':wornK(a[1],'h'),v=wornK(a[2],'v'),p=wornK(a[3],'p'),sc=a[5]?1:0,bd=a[6]?1:0,sig=[h,v,p,wd,sc,bd].join();let q=whoIs(k);if((q.sig??',,,0,0,0')===sig)return;
  if(!baseWho.has(k))baseWho.set(k,q);const B=baseWho.get(k),lk=[...B.lk];if(wd===2)lk[LI.head]=0;if(sc&&!lk[LI.extra])lk[LI.extra]=3;if(bd&&!lk[LI.body]&&lk[LI.beard])lk[LI.beard]=lk[LI.beard]===1?4:5;
  whoMemo.set(k,{...B,lk,sig,wd,wear:{...B.wear,...(h&&{h}),...(v&&{v}),...(p&&{p})}});for(const z of zeds.values())if(TYPES[z.t].own&&z.k===k){const m=models.get(z.id);if(m)m.np='new'}}
function sendLooks(){const R=[];for(const z of zeds.values())if(TYPES[z.t].own&&z.st!==3){const a=lookRow(z.k);lookTake(a);if(whoIs(z.k).sig)R.push(a)}if(R.length&&together())net.event({k:'wlk',L:R})}
{const was=wanderIn;wanderIn=function(w,i,j,x,z){lookTake(lookRow(w.mem[j].k));return was(w,i,j,x,z)};
  const ev=net.on.event;net.on.event=(from,e)=>{if(!net.host&&e?.k==='wlk'){if(mode!=='menu'&&Array.isArray(e.L))for(const a of e.L.slice(0,24))if(Array.isArray(a))lookTake(a);return}
    if(!net.host&&e?.k==='wmem'){memNet={...memNet,...(e.lf?{lf:okLives(e.lf),wr:okFame(e.wr)}:{}),...(e.pt?{pt:okWander(e.pt)}:{})};return}ev(from,e)};
  const mo=wanderModel;wanderModel=function(z){const m=mo(z),wd=whoIs(z.k).wd;if(wd)dressing(m,wd);return m}}
const DRESS=[null,{b:'Le',R:[[-.06,.062],[-.105,.06],[-.15,.056]]},{b:'head'},{b:'LL',R:[[-.2,.098],[-.245,.095],[-.29,.091]]}];let dressG=[];
function dressing(m,wd){const D=DRESS[wd],geo=dressG[wd]??=(()=>{const b=new Build();if(wd===2){b.j=.03;b.loft([[.188,.1,.117,-.005],[.238,.099,.115,-.006]],'#e4dfd0',12,ID,.92,false);b.loft([[.2,.103,.12,-.005],[.222,.103,.12,-.005]],'#cfc8b4',12,ID,.92,false);b.bev(.062,.214,.1,.034,.024,.01,'#8e3a30',.5)}
    else D.R.forEach(([y,r],i)=>b.cyl(0,y,0,r+.008,r+.009,.05,i%2?'#d6d0be':'#ebe7da',10,1,i%2?.08:-.06,i%2?-.05:.06));return b.geo()})(),o=new THREE.Mesh(geo,MAT);o.castShadow=true;m[D.b].add(o);m.drs=o}
// what they wear helps them, and can be taken when they are dead
{const was=hitZed;hitZed=function(i,d,kx,kz,by,hd,kind,part){const z=zeds.get(i),G=z&&TYPES[z.t].own&&lives.get(z.k)?.g;if(G)d*=1-(hd?ITEMS[G.h]?.arm||0:ITEMS[G.v]?.arm||0);return was(i,d,kx,kz,by,hd,kind,part)};
  const loot=wanderLoot;wanderLoot=function(z,bag){const L=loot(z,bag),G=lives.get(z.k)?.g;if(!G||bag)return L;if(G.p)for(const i of L)if(i.k===packOf(z.k))i.k=G.p;for(const s of['h','v'])if(G[s]&&!z.gv&&Math.random()<.6)L.push({k:G[s],n:1});return L}}

// ---- kept with the world ----
// groups that are away are packed the same way as the others, so whatever other files keep about a group comes along. Those functions only look at `wander`, three at a time
const inThrees=(L,f)=>{const keep=wander,R=[];for(let i=0;i<L.length;i+=WN){wander=L.slice(i,i+WN);R.push(...f())}wander=keep;return R};
const packLives=()=>{const G=allW(),r=Math.round;return{d:deeds.map(d=>[d.i,d.n,d.kd,d.k,r(d.t),d.x,d.z,r1(d.w),d.o,d.am|0]),n:newsW.map(e=>[r(e[0]),e[1],e[2],e[3],e[4]]),a:inThrees(away,packWander),r:away.map(w=>r(w.ret||0)),g:wander.slice(0,WN).map(w=>w.mad||0),
  p:[...new Set(G.flatMap(w=>aliveM(w).map(m=>m.k)))].filter(k=>lives.has(k)).slice(0,40).map(k=>{const L=lives.get(k);return[k,r(L.b),Math.round(L.xp*1e3)/1e3,[L.g.h||0,L.g.v||0,L.g.p||0],[L.wd,r(L.wt),L.sc,L.bd],[...L.fr].slice(-8),Object.entries(L.m).map(([n,m])=>[n,r(m.t),m.n,m.r,m.pb]),[...L.h],L.gr?[L.gr.n,L.gr.kd,L.gr.k,r(L.gr.t)]:0,L.ev.map(e=>[r(e[0]),e[1],e[2],...(e[3]?[e[3]]:[])])]})}};
const EVK=['lost','gun','join','left','robbed','wound','scar','gear'];
function okLives(o){if(!o||typeof o!=='object')return 0;const A=(a,n=40)=>(Array.isArray(a)?a:[]).slice(0,n),L=(a,n)=>A(a,n).filter(Array.isArray),K=v=>clampN(v,1,1e6,1)|0,T=v=>clampN(v,-1,1e7,0),kd=(k,D)=>typeof k==='string'&&Object.hasOwn(D,k),ids=new Set(),
  ev=e=>{const x=e[1]==='lost'?L([e[2]]).map(a=>[K(a[0]),clampN(a[1],0,4,3)|0])[0]:e[1]==='gear'?(Object.hasOwn(ITEMS,String(e[2]))&&ITEMS[e[2]].wear?e[2]:null):e[1]==='gun'||e[1]==='robbed'?clampN(e[2],W0,UN,W0+4)|0:e[1]==='wound'?clampN(e[2],1,3,1)|0:e[1]==='scar'?0:K(e[2]);return x==null?null:[T(e[0]),e[1],x,...(e[3]?[clean(e[3])]:[])]};
  const d=L(o.d,DEEDMAX).filter(a=>kd(a[2],DEED)).map(a=>{const i=clampN(a[0],1,1e9,1)|0;ids.add(i);return[i,clean(a[1]),a[2],K(a[3]),T(a[4]),clampN(a[5],-LIM,LIM,0),clampN(a[6],-LIM,LIM,0),clampN(a[7],-5,3,0),a[8]?1:0,a[9]?1:0]});
  const a=[];for(let i=0;i<AWAYMAX;i+=WN)a.push(...okWander(A(o.a,AWAYMAX).slice(i,i+WN)));
  return{d,a,r:A(o.r,AWAYMAX).map(T),g:A(o.g,WN).map(v=>v?clean(v):0),n:L(o.n,12).filter(e=>['shot','dead','sick','join','back'].includes(e[1])).map(e=>[T(e[0]),e[1],K(e[2]),e[3]?K(e[3]):0,chatText(e[4],40)]),
    p:L(o.p).map(p=>{const g=A(p[3],3),q=A(p[4],4);return[K(p[0]),T(p[1]),clampN(p[2],0,.35,0),[wornK(g[0],'h')||0,wornK(g[1],'v')||0,wornK(g[2],'p')||0],[clampN(q[0],0,3,0)|0,T(q[1]),q[2]?1:0,q[3]?1:0],A(p[5],8).map(K),L(p[6],6).map(m=>[clean(m[0]),T(m[1]),clampN(m[2],1,4,1)|0,clampN(m[3],0,9,0),m[4]?1:0]),L(p[7],DEEDMAX).filter(h=>ids.has(h[0])).map(h=>[h[0],clampN(h[1],-1,1e6,-1)|0]),Array.isArray(p[8])&&kd(p[8][1],MS.strike)?[clean(p[8][0]),p[8][1],K(p[8][2]),T(p[8][3])]:0,L(p[9],5).filter(e=>EVK.includes(e[1])).map(ev).filter(Boolean)]})}}
function resetLives(){lives.clear();deeds=[];newsW=[];away=[];deedId=1;memNet=null;memA=memB=0;for(const[k]of baseWho)whoMemo.delete(k);baseWho.clear()}
function loadLives(o){o=okLives(o);if(!o)return;
  deeds=o.d.map(([i,n,kd,k,t,x,z,w,q,am])=>({i,n,kd,k,t,x,z,w,o:q,am}));deedId=1+deeds.reduce((m,d)=>Math.max(m,d.i),0);newsW=o.n;
  for(const[k,b,xp,G,W,fr,m,h,gr,ev]of o.p)lives.set(k,{k,b,xp,g:{...(G[0]&&{h:G[0]}),...(G[1]&&{v:G[1]}),...(G[2]&&{p:G[2]})},wd:W[0],wt:W[1],sc:W[2],bd:W[3],fr:new Set(fr),m:Object.fromEntries(m.map(a=>[a[0],{t:a[1],n:a[2],r:a[3],pb:a[4]}])),h:new Map(h),gr:gr?{n:gr[0],kd:gr[1],k:gr[2],t:gr[3]}:null,ev});
  wander.forEach((w,i)=>{if(o.g[i])w.mad=o.g[i]});const keep=wander;for(let i=0;i<o.a.length;i+=WN){loadWander(o.a.slice(i,i+WN));away.push(...wander)}wander=keep;away.forEach((w,i)=>w.ret=o.r[i]||g.t)}
{const s=snapshot;snapshot=function(){const o=s();return net.host?{...o,lf:packLives()}:{...o,...(memNet||{})}};
  const k=okWorld;okWorld=function(o){const r=k(o);if(r){const l=okLives(o.lf);if(l)r.lf=l}return r};
  const c=clearHome;clearHome=function(){c();resetLives()};
  const l=loadWorld;loadWorld=function(id){l(id);const o=worlds().find(w=>w.id===id);if(o?.lf)loadLives(o.lf)}}
setTimeout(()=>Object.defineProperties(Object.assign(GF,{lives,lifeOf,addDeed,gossip,hears,lifeEvent,joinW,partW,knownBy,grudgeOf,packLives,okLives,loadLives,resetLives,lookTake,greetW,snapshot:()=>snapshot(),okWorld:o=>okWorld(o),memTick,simWander:(...a)=>simWander(...a),newWander:(...a)=>newWander(...a),meetW:(...a)=>meetW(...a),chooseW:(...a)=>chooseW(...a),DEED,lifeLine,wound,betterGear}),{deeds:{get:()=>deeds},away:{get:()=>away,set:v=>away=v},newsW:{get:()=>newsW}}),0);
