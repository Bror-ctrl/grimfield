// ---------- weapons pointed at people: hands up, threats, robbing them, and the wounded who give up ----------
// Included after party.js. The host runs it. z.hu is what everyone sees: 1 hands up, 2 on their knees, 3 down with a wound (isDown in hits.js knows it), 0 nothing.
// w.point: somebody aims at a group that has done nothing. w.go 'held': they do as they are told, w.cap says by whom. UN: a person whose weapon is gone.
const UN=W0+8,NERVE={warm:.12,grumpy:-.14,nervous:.25,joker:.02,quiet:.04,'old hand':-.1},ableW=L=>L.filter(z=>z.hu!==3),robbable=w=>w.mood!=='foe'&&w.style!=='rob'&&!w.fake;
Object.assign(WS,{
  eek:{warm:'Whoa! Easy. We can talk about this',grumpy:'Get that thing out of my face',nervous:'Oh no. Oh no. Please don\'t!',joker:'Ha... ha. Not funny. Put it down',quiet:'...Don\'t','old hand':'Think about what you\'re doing'},
  pal:['Hey! It\'s [us|me]! Watch where you point that','Very funny. Put it down','Do I look dead to you? Lower it'],
  last:['Lower it. I won\'t ask again','You put yours down first. Now!','Last chance. Drop it or we shoot'],plead:['What do you want? Just say it!','Please. Nobody has to get hurt','Is it food? Is that what you want?'],
  back0:['This is not worth it. [We\'re|I\'m] leaving','[We\'re|I\'m] leaving. Don\'t follow [us|me]'],phew:['Don\'t ever do that again','Ok. Ok... What was that about?','My heart. Don\'t do that'],offer:['Ok! Take what you want. Just don\'t shoot','We\'ll do what you say. Please'],offer1:['Ok! Take what you want. Just don\'t shoot','I\'ll do what you say. Please'],
  hands:['Ok! Hands are up!','Don\'t shoot! Look, hands up','Alright, alright! Easy'],knees:['Ok... on my knees. See?','Fine. Just stay calm'],armsd:['Putting it down. Slowly. See?','Ok! It\'s on the ground. Don\'t shoot','Fine. Take it'],noarms:['There\'s nothing left to drop','We have no weapons. Look'],
  loot:['That\'s everything. I swear','Take it. I hope you choke on it','Here. That was our food for the week','It\'s yours. Just let us go'],loot1:['That\'s everything. I swear','Take it. I hope you choke on it','Here. That was my food for the week'],noloot:['You already took everything','There is nothing left. Look at me'],
  no:['No. You\'ll have to shoot me','Not a chance','You first','Do you really want to find out?'],nofoe:['Come and take it!','Ha! You drop yours!','In your dreams'],fists:['With what? Your fists?','You don\'t even have a weapon'],bolt:['Run!','Go, go, go!'],
  free:['Thank you. Thank you!','We\'re going. We\'re going!','...I won\'t forget that you let me live'],freed:['We\'ll remember your face','You\'ll get what you deserve one day','Just go. Let\'s go'],grab:['Get the guns! Go!','Now! Pick it up and run!'],turn:['Now!','Wrong move. Get them!'],
  hit:['I\'m hit! I\'m down!','Ahh! My side...','I can\'t get up!'],mercy:['Please... don\'t. I\'m done','Stop. You win. Please','No more... I give up'],yield:['Ok! Ok! I give up!','Don\'t shoot! I\'m done! Look, it\'s on the ground','Stop! I surrender!'],
  help:['Help... somebody','I need a bandage. Please','It won\'t stop bleeding','Don\'t leave me here'],saved:['You... you helped me. Why?','Thank you. I thought that was it','I owe you my life'],keep:['Hold on. I\'ve got you','Stay with me. Press here','Don\'t you dare die on me'],shot:['They gave up! You monster!','They had their hands up!'],dead:['Let us fight! They\'re coming!','Zombies! Please, let us go!'],
  find:['Anything?','Check the back','Found some cans here','Nothing. Somebody was here first','Look under the counter','This one is still good'],nod:['Hey','Morning. Or whatever it is','Don\'t mind us','Still here? Ok','Mind the glass']});
// what a player can demand: [words in the menu, how it is said]
const DEMAND={
  hands:['Hands up!',/\b(hands? (up|in the air)|hands where i|put your hands|don'?t (you )?move|nobody move|freeze|stick ?'?em up|opp med (hendene|henda)|(hendene|henda) opp|ikke r[øo]r (deg|dere))\b/i],
  kneel:['On your knees!',/\b((on|to) your knees|kneel|get (down )?on the ground|get down|lie down|ned p[åa] kne|p[åa] kne|legg (deg|dere) ned)\b/i],
  arms:['Drop your weapons!',/\b(drop|throw (down|away)|put down|lay down|put|hand over|give me|slipp|legg|kast|gi meg)\b.{0,16}\b(guns?|weapons?|rifles?|pistols?|shotguns?|bats?|axes?|kni(fe|ves)|machetes?|v[åa]pen\w*|pistol\w*|gev[æe]r\w*)\b|^\W*(drop (it|them)|slipp (det|den|dem))\b/i],
  loot:['Give me your stuff!',/\b(give|hand|gimme|drop|empty|toss|throw|gi|t[øo]m|lever)\b.{0,18}\b(your|you'?ve got|you have|everything|all (of )?(it|that)|deres|dine|ditt|din|alt)\b|\b(this is a (robbery|stick ?up)|your money or your life|dette er et ran)\b/i]};
const HELD={info:['Tell me what you know',/\b(where|tell me|what do you know|who else|talk|hvor|fortell|snakk)\b/i],free:['You can go. Get out of here',/\b(you can go|go|leave|run|get out|get lost|walk away|free|g[åa]|stikk|l[øo]p|forsvinn)\b/i],sorry:['Relax. I\'m putting it away',/\b(relax|sorry|calm|easy|joking|kidding|won'?t hurt|mistake|unnskyld|beklager|rolig|slapp av)\b/i]};
const threatOf=s=>Object.keys(DEMAND).find(k=>DEMAND[k][1].test(s));

// ---- who is the stronger one here, and how brave are they? About 0.5 when it is even ----
function oddsW(w,L,c){const p=c.p,near=o=>Math.hypot(o.x-p.x,o.z-p.z)<40;let mine=WEP[p.w].melee?p.w?1.4:.4:3.2,th=0;
  for(const o of everyone())if(o.id!==c.id&&!o.st&&near(o))mine+=WEP[o.w].melee?.9:2.8;for(const t of mates0(c.id))if(t!==w)for(const z of livingW(t))if(!z.hu&&near(z))mine+=TYPES[z.t].hand?.9:2;
  if(g.t-(w.ptd?.get(c.id)??-99)<9)mine*=1.5;for(const z of ableW(L))th+=(z.t===UN?.35:TYPES[z.t].hand?1.1:2.6)*(z.hu?.4:1)*clamp(z.hp/80,.3,1.1);
  if(w.mood==='foe'||w.go==='guard'||w.go==='rob')th*=1.35;return Math.log2(mine/Math.max(th,.2))}
const meekW=(w,L,c,z)=>.45+.24*oddsW(w,L,c)+NERVE[factsOf(z.k).t]-(natW(w)==='bold'&&gunsW(L)?.12:0)+(z.hp<50?.2:0)-clamp(famous(c.n),-6,0)*.03;

// ---- a weapon pointed at them ----
function aimedAt(p,L){if(p.st||!p.act||!p.w||p.car>=0)return null;const f=p.tf??p.face,s=Math.sin(f),k=Math.cos(f);let b=null,bd=WEP[p.w].melee?3.2:24;
  for(const z of L){const dx=z.x-p.x,dz=z.z-p.z,d=Math.hypot(dx,dz)||.01,c=(dx*s+dz*k)/d;if(d>=bd||c<=0||c<.985&&Math.sqrt(1-c*c)*d>.7||!sight(p.x,p.y+eyeH(p),p.z,z.x,z.y+(z.hu===3?.4:1.2),z.z))continue;bd=d;b=z}return b}
function pointW(w,L,all,st,danger){w.ptd??=new Map();let hit=null;if(!danger)for(const[id,p]of all){const z=aimedAt(p,L);if(z){w.ptd.set(id,g.t);if(!hit||w.point?.id===id)hit={id,p,z}}}
  w.hitBy=hit?.id??null;let P=w.point;if(w.go==='guard'||w.go==='rob'||w.go==='held'||w.feud||w.mood==='foe'){w.point=null;return}
  if(!P){if(!hit){w.aimT=Math.max(0,(w.aimT||0)-st);return}if((w.aimT=(w.aimT||0)+st)<.7)return;w.aimT=0;const c=ctx(w,hit.z.hu===3?ableW(L)[0]||hit.z:hit.z,hit.id);if(!c)return;
    P=w.point={id:hit.id,t:0,off:0,lvl:0,pal:w.team?.id===hit.id||c.K.v>=6};w.ask=null;trust(w,hit.id,-.5);for(const z of ableW(L)){z.meek=!P.pal&&Math.random()<meekW(w,L,c,z);if(z.ju||z.gk)doW(z,'');if(z.meek)z.hu=1}
    sayW(w,c.z,P.pal?plur(one(WS.pal),L.length<2):WS.eek[c.f.t]);return}
  const p=all.find(a=>a[0]===P.id)?.[1],A=ableW(L),c=p&&A.length&&ctx(w,A[0],P.id),gone=!c||p.st||Math.hypot(p.x-A[0].x,p.z-A[0].z)>34;
  if(hit?.id===P.id){P.t+=st;P.off=0}else P.off+=st;
  if(gone||danger||P.off>2.2){w.point=null;for(const z of A)if(z.hu===1)z.hu=0;if(!gone&&!danger){soonW(w,.3,one(A),one(WS.phew));if(P.lvl)trust(w,P.id,-1);if(c.K.v<0){if(w.team)teamEnd(w,300);else leaveW(w,300)}}return}
  const brave=A.filter(z=>!z.meek&&!TYPES[z.t].hand);
  if(!P.lvl&&P.t>(P.pal?7:3)){P.lvl=1;trust(w,P.id,-1);sayW(w,brave[0]||one(A),one(brave.length?WS.last:WS.plead))}
  else if(P.lvl&&P.t>(P.pal?15:9)){if(w.team)teamEnd(w,300);if(brave.length&&Math.random()<.45){w.point=null;for(const z of A)z.hu=0;sayW(w,brave[0],plur(one(WS.back0),A.length<2));leaveW(w,400);return}if(brave.length)anger(w,P.id,one(WS.angry),.3);else{sayW(w,A[0],one(A.length<2?WS.offer1:WS.offer));yieldTo(w,P.id)}}}
// those who do not put their hands up look back at you, and the brave ones aim too
function pointPose(z,w,dt){const P=w.point,p=P&&everyone().find(q=>q.id===P.id);if(!p)return false;const a=Math.atan2(p.x-z.x,p.z-z.z);z.mv=0;if(Math.hypot(p.x-z.x,p.z-z.z)<4.5){z.st=1;walkTo(z,z.x-Math.sin(a)*3,z.z-Math.cos(a)*3,1.1,dt,a)}else z.yaw=turn(z.yaw,a,dt*6);if(P.lvl&&!z.meek&&!TYPES[z.t].hand)z.st=4;return true}

// ---- giving in ----
function yieldTo(w,id){const was=w.mood==='foe';if(w.feud)endFeud(w.feud,null,'');if(w.team)teamEnd(w,0);if(was)standDown(w);w.fake=false;w.point=w.ask=null;w.hold=0;w.hurt=0;w.ang=0;w.go='held';w.who=id;w.talk=g.t;w.cap={id,idle:0,foe:was,told:0};w.arms??=[];
  for(const z of ableW(livingW(w))){if(z.gk||z.ju)doW(z,'');z.hu||=1}}
function layDown(w,z,far=.9){const T=TYPES[z.t];if(z.t===UN)return;const p=everyone().find(q=>q.id===w.who)||{x:z.x+Math.sin(z.yaw),z:z.z+Math.cos(z.yaw)},d=Math.hypot(p.x-z.x,p.z-z.z)||1,k=WPK[T.w];
  hostDrop({k,n:1,mag:T.hand?0:Math.random()*WEP[T.w].mag*.6|0},z.x+(p.x-z.x)/d*far,z.z+(p.z-z.z)/d*far,z.y);(w.arms??=[]).push({d:oid-1,i:z.slot,t:z.t});z.t=UN;const m=memOf(z);if(m){m.t=UN;m.un=g.t}}
function emptyBag(w,z){if(z.gv)return 0;z.gv=1;const m=memOf(z);if(m)m.gv=g.t+900;let L=wanderLoot(z,1);if(!L.length)L=[{k:'beans',n:1}];const p=everyone().find(q=>q.id===w.who),a=p?Math.atan2(p.x-z.x,p.z-z.z):z.yaw;L.slice(0,4).forEach((it,i)=>{const f=()=>{if(zeds.has(z.id))hostDrop(it,z.x+Math.sin(a+(i-1)*.5)*1.1,z.z+Math.cos(a+(i-1)*.5)*1.1,z.y)};z.hu===3?f():laterB(.62+i*.36,f)});if(z.hu!==3)gestW(z,'pockets');return 1}
// how: 'free' let go, 'soft' it was a mistake, 'slip' nobody is watching them any more, 'dead' zombies
function letGo(w,how){const L=livingW(w),A=ableW(L),C=w.cap||{},p=everyone().find(q=>q.id===C.id),pd=p&&A[0]?Math.hypot(p.x-A[0].x,p.z-A[0].z):99;w.cap=null;w.go='walk';
  if(how==='slip'&&p&&!p.st&&pd<26&&natW(w)==='bold'&&A.some(z=>!TYPES[z.t].hand)&&Math.random()<.4)return anger(w,C.id,one(WS.turn),.3);
  for(const z of A)z.hu=0;let got=0;
  if(how!=='free')for(const a of w.arms||[]){const d=drops.get(a.d),z=A.find(z=>z.slot===a.i)||A.find(z=>z.t===UN);if(!d||!z||z.t!==UN||Math.hypot(d.x-z.x,d.z-z.z)>7||how==='slip'&&p&&Math.hypot(p.x-d.x,p.z-d.z)<5)continue;gone(drops,a.d);objT=0;z.t=a.t;z.mag=TYPES[a.t].mag;const m=memOf(z);if(m)m.t=a.t;gestW(z,'pick');got=1}
  w.arms=[];if(how==='soft'){const K=knowOf(w,C.id);w.go=K.v<2?'guard':'meet';w.who=C.id;w.stop=g.t+20;w.talk=g.t;return}
  w.who=null;w.path=[];w.rest=0;w.coolTo=g.t+(how==='dead'?60:400);if(how!=='dead')w.flee=g.t+(how==='slip'?14:9);if(got&&A[0]&&how==='slip')sayW(w,A[0],one(WS.grab))}
function takenFrom(c){const{w}=c,C=w.cap;if(!C||C.told)return;C.told=1;if(C.foe||!robbable(w))return;trust(w,c.id,-4);fameAdd(c.n,-1.2)}
function heldW(w,L,pl,st,danger){const C=w.cap,A=ableW(L),p=C&&pl.find(q=>q.id===C.id),pd=p&&L[0]?Math.hypot(p.x-L[0].x,p.z-L[0].z):99;
  if(!C)return void(w.go='walk');if(!p||p.st||pd>34)return letGo(w,'slip');
  if(danger&&A.length){sayW(w,A[0],one(WS.dead));return letGo(w,'dead')}
  C.idle=w.hitBy===C.id||g.t-w.talk<5?0:C.idle+st;if(C.idle>(pd<8?45:16))letGo(w,'slip')}

// ---- what is said with a weapon in the hand ----
function doDemand(c,k){const{w,z,L}=c,A=ableW(L);w.talk=g.t;
  if(k==='hands'){for(const q of A)q.hu=1;return answer(w,z,one(WS.hands))}
  if(k==='kneel'){A.forEach((q,i)=>soonW(w,.5+i*.5,q,null,()=>{if(w.go==='held')q.hu=2}));return answer(w,z,one(WS.knees))}
  if(k==='arms'){const B=A.filter(q=>q.t!==UN);if(!B.length)return answer(w,z,one(WS.noarms));takenFrom(c);B.forEach((q,i)=>soonW(w,.9+i*.8,q,i?null:one(WS.armsd),()=>{if(w.go==='held')layDown(w,q)}));return}
  const B=L.filter(q=>!q.gv);if(!B.length)return answer(w,z,one(WS.noloot));takenFrom(c);B.forEach((q,i)=>soonW(w,1+i*.9,q,i?null:one(L.length<2?WS.loot1:WS.loot),()=>{if(w.go==='held')emptyBag(w,q)}))}
function demand(c,k){const{w,z,id,L}=c,held=w.go==='held'&&w.cap?.id===id,armed=c.p.w>0,A=ableW(L),guns=A.some(q=>!TYPES[q.t].hand&&!q.hu);w.talk=g.t;
  if(!A.length)return held||armed?(yieldTo(w,id),k==='loot'?doDemand(c,k):answer(w,z,one(WS.mercy))):answer(w,z,one(WS.help));
  if(!armed&&!held)return answer(w,z,one(WS.fists));if(w.demT>g.t)return;w.demT=g.t+2.5;
  const aim=g.t-(w.ptd?.get(id)??-99)<9;let v=meekW(w,L,c,z)+(held?.45:aim?0:-.3)-(w.no||0)*.14-({arms:.08,loot:.04}[k]||0);
  if(Math.random()<clamp(v,.03,.97)){if(!held)yieldTo(w,id);w.no=0;return doDemand(ctx(w,z,id),k)}
  w.no=(w.no||0)+1;if(held){if(guns||A.some(q=>!TYPES[q.t].hand)&&Math.random()<.25)return anger(w,id,one(WS.turn),.3);return answer(w,z,one(WS.plead))}
  if(w.mood==='foe')return answer(w,z,one(WS.nofoe));if(w.team)teamEnd(w,300);trust(w,id,-2);fameAdd(c.n,-.3);w.point=null;for(const q of A)q.hu=0;
  if(guns&&(w.no>1||w.go==='rob'||Math.random()<.35))return anger(w,id,one(WS.angry),.4);
  if(!guns||Math.random()<.3){sayW(w,z,one(WS.bolt));leaveW(w,400);w.flee=g.t+16;return}
  w.go='guard';w.who=id;w.ask=null;w.near=w.pokes=0;answer(w,z,one(WS.no))}
function threatTalk(w,z,id,s,key){const c=ctx(w,z,id);if(!c)return false;const held=w.go==='held',mine=held&&w.cap?.id===id,k=key?.startsWith('th:')?key.slice(3):key?'':threatOf(s);
  if(k&&Object.hasOwn(DEMAND,k)){if(!key&&!mine&&!c.p.w&&k!=='loot')return false;demand(c,k);return true}
  if(!held){if(z.hu!==3)return false;answer(w,z,one(WS.help));return true}
  w.talk=g.t;const h=k&&Object.hasOwn(HELD,k)?k:key?'':Object.keys(HELD).find(k=>HELD[k][1].test(s));if(!mine||!h){answer(w,z,one(z.hu===3?WS.mercy:WS.plead));return true}
  if(h==='info'){if(w.cap.info){answer(w,z,'That\'s all I know. I swear');return true}w.cap.info=1;const a=TOPIC[Math.random()<.5?'news':'loot'].a(c);answer(w,z,'Ok! Ok. '+(Array.isArray(a)?one(a):a),()=>c.fns.forEach(f=>f()));return true}
  const C=w.cap,K=c.K;if(h==='free'){if(C.foe){K.v=Math.max(K.v,1);fameAdd(c.n,.6)}else if(C.told)K.v=Math.min(K.v,-1);else trust(w,id,-1);answer(w,z,one(C.told&&!C.foe?WS.freed:WS.free),()=>w.go==='held'&&letGo(w,'free'))}
  else{trust(w,id,C.told?0:-1);answer(w,z,one(WS.phew),()=>w.go==='held'&&letGo(w,'soft'))}return true}
const talkTo0=talkTo;talkTo=function(w,z,id,s,key){if(!threatTalk(w,z,id,s,key))talkTo0(w,z,id,s,key)};
const sayings0=sayings_;sayings_=function(w,z,id){const c=ctx(w,z,id);if(!c)return[];const A=ableW(c.L),th=k=>['th:'+k,(DEMAND[k]||HELD[k])[0]],hurt=c.L.some(q=>q.hu===3)?[['give:band','Hold still. I have a bandage']]:[];
  if(w.go==='held'){if(w.cap?.id!==id)return hurt;return[...A.length?[...A.some(q=>q.t!==UN)?[th('arms')]:[],...c.L.some(q=>!q.gv)?[th('loot')]:[],...A.some(q=>q.hu!==2)?[th('kneel')]:[th('hands')]]:c.L.some(q=>!q.gv)?[th('loot')]:[],...w.cap.info?[]:[th('info')],...hurt,...hurt.length?[]:[['give:band','Here. Patch yourself up']],th('free'),th('sorry')]}
  const L=[...hurt,...sayings0(w,z,id)];if(!A.length)return[...hurt,...c.p.w&&c.L.some(q=>!q.gv)?[th('loot')]:[],['why','What happened to you?']];if(!c.p.w)return L;const T=['hands','arms','loot'].map(th);return g.t-(w.ptd?.get(id)??-99)<12?[...T,...L].slice(0,45):[...L.slice(0,42),...T]};
// an enemy group that nobody can lead into a fight any more, or a friendly one: nobody left with a weapon means running
const anger0=anger;anger=function(w,id,line,t){if(w.mood==='foe')return;const A=ableW(livingW(w));w.point=w.cap=null;for(const z of A)z.hu=0;if(w.go==='held')w.go='walk';
  if(A.every(z=>z.t===UN)){trust(w,id,-3);if(A.length)sayW(w,one(A),one(WS.bolt));leaveW(w,400);w.flee=g.t+18;return}anger0(w,id,line,t)};

// ---- wounded ----
// called when a hit would have killed them. Many go down instead, and live if somebody helps in time
function goesDown(z,by,hd,kind){const w=TYPES[z.t].own&&net.host&&wanderOf(z);if(!w||z.hu===3||z.hp<-45||kind===8||kind===9||!w.home&&(hd&&Math.random()<.85||Math.random()<.35))return false;
  z.hp=14;z.hu=3;z.nd=1;z.st=0;z.v=0;z.al=0;z.sees=false;z.care=0;z.by=by;z.bl=g.t+rand(75,115);z.tough=!w.home&&Math.random()<.3?g.t+rand(35,60):0;z.helpT=g.t+rand(7,12);if(!w.home)layDown(w,z,1.2);soonW(w,.7,z,one(w.home?WS.rHelp:WS.hit));return true}
const upAgain=(w,z,hp)=>{z.hu=w.go==='held'?1:0;z.hp=Math.max(z.hp,hp);z.wd=0;z.ld={};z.rd=0;z.m='post';z.tm=1;z.go=z.path=null;z.al=0};
function aidDown(c){const z=c.L.filter(q=>q.hu===3).sort((a,b)=>Math.hypot(a.x-c.p.x,a.z-c.p.z)-Math.hypot(b.x-c.p.x,b.z-c.p.z))[0];if(!z)return false;const{w,id}=c;w.talk=g.t;trust(w,id,3);fameAdd(c.n,.6);z.bl=g.t+60;doW(z,'band');soonW(w,3,z,one(WS.saved),()=>{if(z.hu===3)upAgain(w,z,48)});return true}
// badly hurt, alone or losing: throws it down and gives up
function givesUp(z,w){if(z.hu||z.hp>45)return false;const L=ableW(livingW(w)),lost=1-L.filter(q=>!q.hu).length/w.mem.length;let v=.09+NERVE[factsOf(z.k).t]*.8+lost*.35+(L.length<2?.14:0)+(z.hp<25?.15:0)-(natW(w)==='bold'?.07:0);if(Math.random()>=v)return false;surrender(z,w);return true}
function surrender(z,w){z.hu=2;z.al=0;z.sees=false;layDown(w,z,1);sayW(w,z,one(WS.yield))}
// one who has given up, or lies there. Runs instead of everything else they do
function helpless(z,w,dt,up){z.kx*=Math.exp(-7*dt);z.kz*=Math.exp(-7*dt);z.x+=z.kx*dt*.3;z.z+=z.kz*dt*.3;z.stg=Math.max(0,z.stg-dt);z.v=0;z.al=0;z.sees=false;z.st=0;z.y=standAt(z.x,z.z,z.y);
  if(z.shot){z.shot=0;const id=z.tg,pl=up.some(p=>p.id===id),n=z.nd;z.nd=0;if(w.feud)helpedW(w,id);if(pl&&!(n&&w.mood==='foe')){if(w.mood==='friend'){trust(w,id,-4);fameAdd(nameOf(id),-1.3);anger(w,id,n?undefined:one(WS.shot),.6)}else fameAdd(nameOf(id),-.6)}}
  if(z.hu===3){if(z.tough&&g.t>z.tough&&w.go!=='held'){z.tough=0;return upAgain(w,z,28)}if(g.t>z.helpT){z.helpT=g.t+rand(13,22);sayW(w,z,one(w.go==='held'?WS.mercy:WS.help))}if(g.t>z.bl){z.tg=z.by;z.hp=0;z.st=3;z.dt=0;z.dx=z.dz=0;z.hd=0}return}
  const p=up.find(q=>q.id===(w.point?.id??w.who??z.tg));if(p)z.yaw=turn(z.yaw,Math.atan2(p.x-z.x,p.z-z.z),dt*5)}
// hostile groups, four times a second. True: they are not fighting any more
function beatenW(w,L,all){if(w.feud)return false;const A=ableW(L),able=A.filter(z=>!z.hu),near=all.filter(([,p])=>!p.st&&L.some(z=>Math.hypot(z.x-p.x,z.z-p.z)<55)).sort((a,b)=>Math.hypot(a[1].x-L[0].x,a[1].z-L[0].z)-Math.hypot(b[1].x-L[0].x,b[1].z-L[0].z))[0];
  for(const z of able)if(z.t===UN){z.hu=1;z.al=0}
  if(able.length===1&&w.mem.length>1&&!w.mor&&near&&able[0].al>0&&L.length+w.mem.filter(m=>m.dead).length>1){w.mor=1;if(Math.random()<.3+NERVE[factsOf(able[0].k).t]){surrender(able[0],w);return false}}
  if(L.every(z=>z.hu)){if(near){yieldTo(w,near[0]);sayW(w,A[0]||L[0],one(WS.mercy))}else{standDown(w);w.style='wary';for(const z of A)z.hu=0}return true}
  if(!L.some(z=>z.al>0)&&!near)for(const z of A)z.hu=0;return false}
// the others stop for somebody who is down, and one of them helps
function careW(z,w,L,dt){const D=w.flee>g.t?null:L.find(q=>q.hu===3),busy=w.go==='guard'||w.go==='rob';if(!D||busy&&(L.filter(q=>!q.hu).length<2||z!==L.filter(q=>!q.hu).at(-1)))return false;const me1=busy?z:L.find(q=>!q.hu),d=Math.hypot(D.x-z.x,D.z-z.z),a=Math.atan2(D.x-z.x,D.z-z.z);z.mv=0;
  if(z!==me1||d<1.15){z.yaw=turn(z.yaw,a,dt*5);if(d<1.15&&z===me1){z.st=2;if(!D.care){sayW(w,z,one(WS.keep));doW(z,'band')}if((D.care+=dt)>5){D.care=0;upAgain(w,D,40)}}return true}
  D.bl=Math.max(D.bl,g.t+8);z.st=1;walkTo(z,D.x,D.z,d>6?4.4:2.4,dt);return true}

// ---- going on with their own things: at a place they look through it, instead of only standing about ----
function seekP(z,w,n,dt,to){const S=w.seek;if(!z.sp||z.spT<g.t){z.sp=null;for(let k=0;k<12;k++){const a=rand(0,6.28),d=rand(3,13),x=S.x+Math.sin(a)*d,y=S.z+Math.cos(a)*d;if(inFree(x,y)&&!deepWater(x,y)){z.sp=[x,y];break}}z.spT=g.t+rand(7,12);z.pk=0}
  if(z.sp&&to(z.sp[0],z.sp[1],1.9,.8)){if(!z.pk){z.pk=g.t;gestW(z,'pick')}if(g.t-z.pk<2.6)z.st=2;else z.yaw+=Math.sin(g.t*1.2+z.id)*dt}}

// ---- how it looks, on every machine ----
const UPARMS={R:[-2.75,0,-.42],L:[-2.75,0,.42],Re:-.35,Le:-.35},ONKNEES={...KNEEL_UP,y:.53,hx:.02,up:[0,0,0],head:[.05,0,0],LR:[.02,0,-.09],LL:[.02,0,.09],LRk:1.62,LLk:1.62,...UPARMS},
  WOUNDED={...LIE_BACK,up:[.12,0,0],head:[.35,.15,0],R:[-.35,0,.34],Re:-1.55,L:[-.25,0,.75],Le:-.5,LL:[-.7,0,.16],LLk:1.25};
function handsPose(m,z,dt){const h=z.hu===4?0:z.hu|0;if(h&&m.hu!==h){m.hf=m.hu&&m.hw>.3?poseNow(m):null;m.hu=h;m.hw=m.hf?0:Math.min(m.hw||0,.2)}m.hw=clamp((m.hw||0)+(h?dt*(h===3?2.6:3.4):-dt*3),0,1);if(!m.hw){m.hu=0;return}
  const k=m.hw*m.hw*(3-2*m.hw),t=performance.now()/1000+z.id,base=poseNow(m),q=m.hu===3?{...WOUNDED,up:[.12+Math.sin(t*2.3)*.03,0,0],head:[.35,.15+Math.sin(t*.7)*.3,0]}:m.hu===2?ONKNEES:{...base,...UPARMS};
  if(m.hu<3)m.up.rotation.x+=Math.sin(t*2)*.01;hitMix(m,base,q,k,true);if(m.hu===3){m.hips.rotation.y*=1-k;m.hips.rotation.z*=1-k}
  // what they still carry hangs on the back
  const w=m.wm[m.wt];if(w&&m.wt&&k>.3){if(WEP[m.wt].melee){w.position.set(.2,.22,-.25);w.rotation.set(.08,Math.PI,-.16)}else if(m.wt===1){w.position.set(-.2,-.02,.02);w.rotation.set(-1.45,0,0)}else{w.position.set(-.04,.2,-.33);w.rotation.set(-Math.PI/2,Math.PI/2,-.42,'ZYX')}}
  if(m.hu>1)onGround(m)}
setTimeout(()=>Object.assign(GF,{UN,DEMAND,threatOf,oddsW,meekW,aimedAt,yieldTo,letGo,demand,goesDown,surrender,upAgain,sayings:(w,z,id)=>sayings_(w,z,id)}),0);
