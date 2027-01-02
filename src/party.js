// ---------- teaming up with a group: they come along and do things with you. And talking hostile people out of a fight ----------
// Included after clash.js. The host runs it. w.team {id, since}: whose side they are on. w.job {k:'camp'|'scout'}: what they are doing together.
// w.foes: numbers of everyone this group is fighting right now, worked out four times a second (see foeW in wanderers.js).
// What a group is like follows from its first member, so it is the same after a reload: bold ones go for bandits, careful ones keep clear, loners want no company
const natW=w=>['bold','bold','careful','bold','careful','loner'][(w.mem[0].k*7>>1)%6],gunsW=L=>L.filter(z=>!TYPES[z.t].hand).length;
const campLeft=i=>!(g.t<camps[i].at)&&camps[i].dead.length<camps[i].who.length;
const campNear=(x,z)=>{let b=-1,bd=1e9;CAMPS.forEach((c,i)=>{const d=Math.hypot(c.x-x,c.z-z);if(d<bd&&campLeft(i)){bd=d;b=i}});return b};
const teamed=(c)=>c.w.team?.id===c.id,mates0=id=>wander.filter(w=>w.team?.id===id);
function teamUp(c){const w=c.w;w.team={id:c.id,since:g.t};w.go='follow';w.who=c.id;w.ask=null;w.job=null;w.until=1e9;w.chatT=g.t+30;c.L.forEach((z,i)=>{doW(z,'');soonW(w,.5+i*.5,z,null,()=>gestW(z,i?'em_thumb':'em_cheer'))});teamSend()}
function teamEnd(w,cool=200){w.team=null;w.job=null;w.foes=null;if(w.go==='follow'||w.go==='hold')leaveW(w,cool);teamSend()}
const raidOn=w=>w.job?.k==='camp'&&w.job.on;
function raidPlan(c){const w=c.w,i=campNear(c.z.x,c.z.z);if(i<0)return'There are no bandits left around here. We did that';const m=CAMPS[i];w.job={k:'camp',c:i,on:0,at:g.t};c.then(()=>markFor(c.id,m.x,m.z,'Raid: '+m.n));return'The '+m.n.toLowerCase()+', '+Math.max(50,Math.round(Math.hypot(m.x-c.z.x,m.z-c.z.z)/50)*50)+' metres to the '+wayOf(c.z,m)+'. Lead the way, and say when'}
const NOPE={careful:['No. We keep clear of bandits. That\'s why we\'re alive','Bandits? No. Anything else, but not that'],loner:['I don\'t pick fights','Not for me. Not for anyone']};

Object.assign(TOPIC,{
  team:{say:'Want to team up?',ok:c=>calm(c)&&!c.w.team&&!c.w.feud,re:/\b(team ?up|group ?up|stick together|join (me|us|forces)|sl[åa] oss sammen)\b/i,a:c=>{const n=natW(c.w),v=c.K.v;if(c.w.fake){c.w.turn=Math.min(c.w.turn,25);c.then(()=>teamUp(c));return'Sure! The more the better'}
    if(n==='loner'&&v<7.5)return['[We|I] do better alone. Nothing against you','Thanks, but [we|I] don\'t do groups'];if(v<4)return['Maybe when [we|I] know you better','Do something for [us|me] first. Then we\'ll see'];
    c.then(()=>teamUp(c));return n==='bold'?['Yes! Let\'s go and do some good','About time. What\'s the plan?']:['Ok. But we stay away from bandits','Ok. Quiet and careful, alright?']}},
  raid:{say:'Let\'s take out some bandits',ok:c=>teamed(c)&&!c.w.job,re:/\b(raid|attack (the|a|some)|take out|bandit camp)\b/i,a:c=>{const n=natW(c.w);if(!teamed(c))return'With you? [We|I] don\'t know you that well';if(c.w.job)return'One thing at a time';if(n!=='bold'){trust(c.w,c.id,-.2);return NOPE[n]}
    if(c.L.reduce((s,z)=>s+z.hp,0)<50*c.L.length)return'Look at us. We need to patch up first';if(!gunsW(c.L)&&WEP[c.p.w].melee)return'With what? Not one of us has a gun';return raidPlan(c)}},
  attack:{say:'Now! Attack!',ok:c=>teamed(c)&&c.w.job?.k==='camp'&&!c.w.job.on,re:/\b(attack|go go|now|angrip)\b/i,a:c=>{const J=c.w.job;if(!J||J.k!=='camp')return'Attack what?';const m=CAMPS[J.c];if(Math.hypot(m.x-c.z.x,m.z-c.z.z)>85)return'We\'re too far away. Get us closer first';J.on=1;J.t=g.t;c.w.go='follow';return['Go!','Here we go','Cover me!']}},
  scout:{say:'Help me search around here',ok:c=>teamed(c)&&!c.w.job,re:/\b(search (here|around|this)|look around|help me (search|look|find))\b/i,a:c=>{const w=c.w;if(!teamed(c))return'Why would [we|I]?';if((w.looked??=[]).some(a=>g.t-a[2]<600&&Math.hypot(a[0]-c.z.x,a[1]-c.z.z)<45))return'[We\'ve|I\'ve] been through this place already. Let\'s try somewhere else';w.looked.push([c.z.x,c.z.z,g.t]);c.then(()=>{w.go='hold';w.job={k:'scout',x:c.z.x,z:c.z.z,end:g.t+rand(28,40)}});return['Ok. Spread out. Shout if you see something','On it. Give [us|me] a minute']}},
  watch:{say:'Stay here and keep watch',ok:c=>teamed(c)&&c.w.go==='follow'&&!c.w.job,re:/\b(keep watch|stay here|wait here|guard this)\b/i,a:c=>{c.then(()=>{c.w.go='hold'});return['Ok. Nothing gets past [us|me]','Fine. Don\'t be long']}},
  come:{say:'Come with me again',ok:c=>teamed(c)&&c.w.go==='hold',re:/\b(come on|let'?s go|move out)\b/i,a:c=>{c.then(()=>{c.w.go='follow';c.w.job=null;c.w.who=c.id});return['Right behind you','Finally']}},
  drop:{say:'Forget it. Let\'s do something else',ok:c=>teamed(c)&&c.w.job?.k==='camp',re:/\b(forget it|call it off|never ?mind)\b/i,a:c=>{c.w.job=null;c.w.go='follow';return['Fine by [us|me]','Ok. Another day']}},
  part:{say:'This is where we split up. Thank you',ok:c=>teamed(c),re:/\b(split up|part ways|go our own way)\b/i,a:c=>{if(!teamed(c))return'We already have';c.then(()=>{gestW(c.z,'em_wave');teamEnd(c.w);trust(c.w,c.id,.5)});return['It was good to have company. Stay alive','Any time, '+c.n+'. Come and find [us|me]']}},
  // ---- for those who are shooting at you
  peace:{say:'We don\'t have to do this!',ok:()=>false,re:/\b(don'?t have to|let'?s talk|talk about (it|this)|cease|no need)\b/i,a:()=>'We\'re not fighting'}});
MENU.unshift('attack','come','part','raid','scout','watch','drop','team');TYPED.unshift('team','raid','attack','scout','watch','come','drop','part');
{const o=TOPIC.follow.ok,a=TOPIC.follow.a,q=TOPIC.wait.ok;TOPIC.follow.ok=c=>o(c)&&!c.w.team;TOPIC.wait.ok=c=>q(c)&&!c.w.team;TOPIC.follow.a=c=>teamed(c)?(c.then(()=>{c.w.go='follow';c.w.who=c.id}),'Right behind you'):a(c)}
// a bold group may come up with it themselves
QS.raid={ok:c=>natW(c.w)==='bold'&&c.K.v>=3.5&&!c.w.fake&&!c.w.team&&!c.w.feud&&(gunsW(c.L)>0||c.L.length>2)&&campNear(c.z.x,c.z.z)>=0,q:c=>{const m=CAMPS[campNear(c.z.x,c.z.z)];return'There\'s a bandit camp to the '+wayOf(c.z,m)+'. [We\'re|I\'m] tired of hiding from them. Want to help [us|me] clear it?'},
  o:[['I\'m in. Let\'s go',1,'Good. I knew it',c=>{teamUp(c);const s=raidPlan(c);c.fns.forEach(f=>f());return s}],['Maybe later',0,'You know where to find [us|me]'],['That\'s suicide',-.2,'Maybe. Hiding is just slower']]};
QS.join={ok:c=>natW(c.w)==='careful'&&c.K.v>=4.5&&!c.w.fake&&!c.w.team&&!c.w.feud,q:()=>'Want some company for a while? It feels safer with more eyes',o:[['Yes, come along',.6,'Good. Lead on',c=>teamUp(c)],['No, I work alone',-.1,'Ok. Be careful then']]};

// ---- who is fighting whom ----
function foesTick(){
  for(const w of wander)w.foes=new Set(warW(w)?livingW(otherW(w)).map(z=>z.id):[]);
  for(const w of wander){if(!w.team||w.fake)continue;const L=livingW(w);if(!L.length)continue;
    for(const q of zeds.values()){if(!TYPES[q.t].gun||q.st===3||q.hu&&q.cp<100||wanderOf(q)===w&&q.cp>=100||q.cp===undefined)continue;const near=Math.min(...L.map(z=>Math.hypot(z.x-q.x,z.z-q.z)));if(near>70)continue;
      const o=q.cp>=100?wanderOf(q):null;if(o?o.mood==='foe'&&q.al>0&&q.tg===w.team.id&&!(o.hold>g.t):q.al>0&&q.tg===w.team.id||raidOn(w)&&q.cp===w.job.c){w.foes.add(q.id);if(o)for(const z of L)(o.foes??=new Set()).add(z.id)}}}}
const foesW=w=>[...(w.foes||[])].map(i=>zeds.get(i)).filter(z=>z&&z.st!==3).map(asFoe);
// bandits in a camp shoot back at those who come with a player
function banditUp(z,up){let L=up;for(const w of wander)if(w.team&&w.foes?.size&&[...w.foes].some(i=>zeds.get(i)?.cp===z.cp))L=[...L,...livingW(w).map(asFoe)];return L}

// ---- four times a second ----
let teamT=0;
function teamSim(st,pl){foesTick();if((teamT-=st)<0){teamT=3;if(resW||wander.some(w=>w.team))teamSend()}
  for(const w of wander){const T=w.team;if(!T)continue;const L=livingW(w),p=pl.find(p=>p.id===T.id);
    if(w.mood==='foe'||w.mem.every(m=>m.dead)){w.team=w.job=null;teamSend();continue}
    if(!p||p.st===2){if((T.gone=(T.gone||0)+st)>240)teamEnd(w);continue}T.gone=0;
    if(!L.length){       // left behind: they come after you along the roads
      w.rest=0;const d=Math.hypot(p.x-w.x,p.z-w.z);if(w.go==='hold'||w.held){w.held=1;continue}w.go='walk';if(!(w.pathT>g.t)){w.pathT=g.t+8;w.path=d>90?wayTo(w.x,w.z,p.x,p.z):[[p.x,p.z]]}for(let i=0;i<2&&w.path.length&&d>80;i++){const[X,Z]=w.path[0],D=Math.hypot(X-w.x,Z-w.z),s=2.6*st;if(D<=s){w.path.shift();w.x=X;w.z=Z}else{w.x+=(X-w.x)/D*s;w.z+=(Z-w.z)/D*s}}continue}
    if(w.go==='walk'&&!w.feud){w.go=w.held?'hold':'follow';w.held=0;w.who=T.id;w.until=1e9;w.path=[]}
    const A=L[0],J=w.job,fight=L.some(z=>z.al>0),n=w.mem.length;
    // those who keep clear of bandits stop well before a camp
    const ci=campNear(A.x,A.z),cd=ci<0?1e9:Math.hypot(CAMPS[ci].x-A.x,CAMPS[ci].z-A.z);
    if(w.shy!==undefined&&w.shy!==null){const c=CAMPS[w.shy];if(Math.hypot(c.x-p.x,c.z-p.z)>100||!campLeft(w.shy)){w.shy=null;w.go='follow';sayW(w,one(L),'Good. Let\'s go')}}
    else if(natW(w)!=='bold'&&cd<82&&w.go==='follow'&&!fight&&!L.some(rides)){w.shy=ci;w.go='hold';sayW(w,one(L),plur(one(['That\'s a bandit camp. [We\'re|I\'m] not going any closer. [We\'ll|I\'ll] wait here','Stop. Bandits live there. Go if you must, [we|I] stay here']),L.length<2));gestW(A,'em_point')}
    if(J?.k==='camp'){const c=CAMPS[J.c],d=Math.hypot(c.x-A.x,c.z-A.z),B=[...zeds.values()].filter(z=>z.cp===J.c&&z.st!==3&&!z.hu);
      if(!J.on&&d<72&&!J.said){J.said=1;sayW(w,one(L),one(['There it is. Say when','I see them. On your word','Quiet now. Tell us when']));gestW(A,'em_point')}
      if(!J.on&&B.some(z=>z.al>0)&&d<80){J.on=1;J.t=g.t;sayW(w,one(L),one(['They\'ve seen us! Go!','No more hiding! Go!']))}
      // nobody in sight for a while: move up instead of waiting behind cover
      if(J.on)for(const z of L)if(z.sees)z.adv=g.t+6;else if(g.t>(z.adv??=g.t+6)&&z.m!=='heal'){z.adv=g.t+8;z.al=0;z.tg=null;z.m='post';z.go=null}
      if(J.on&&d<110&&!B.length&&(camps[J.c].at>g.t||camps[J.c].dead.length>=camps[J.c].who.length)){w.job=null;trust(w,T.id,2.5);fameAdd(nameOf(T.id),1.2);soonW(w,1.5,one(L),one(['We did it! We actually did it!','That\'s the last of them. Take what you need','One less camp in this valley']));L.forEach((z,i)=>soonW(w,2+i*.5,z,null,()=>gestW(z,'em_cheer')));patchUp(w,L)}
      else if(J.on&&d>140)w.job=null;
      else if(J.on&&n>1&&w.mem.filter(m=>!m.dead).length<=n/3||J.on&&L.reduce((s,z)=>s+z.hp,0)<28*L.length){w.job=null;sayW(w,one(L),'Too many! Pull back!');w.foes.clear();w.pull=g.t+14}}
    if(J?.k==='scout'&&g.t>J.end){w.job=null;w.go='follow';const q=one(L),f=Math.random()<.78;if(f){const it=one([{k:'beans',n:1},{k:'water',n:1},{k:'band',n:1},{k:'am9',n:6},{k:'shell',n:2},{k:'cloth',n:2},{k:'scrap',n:2},{k:'wood',n:2},{k:'coin',n:8},{k:'cig',n:3},{k:'soda',n:1},{k:'pain',n:1}]);sayW(w,q,one(['Look what I found','Hey, over here! Is this any use?','Not much, but it\'s something']));q.give=it}else sayW(w,q,one(['Nothing. Somebody was here before us','Just dust and old bones']))}
    for(const z of L)if(z.give&&Math.hypot(z.x-p.x,z.z-p.z)<4){const it=z.give;z.give=null;handOver(z,p.id===net.id?me:mates.get(p.id)||p,it)}
    if(w.go==='hold'&&!J&&w.shy==null&&g.t>(w.chatT||0)&&Math.hypot(p.x-A.x,p.z-A.z)<30){w.chatT=g.t+rand(40,70);doW(one(L),one(['smoke','drink','eat']))}}}
// standing guard, or going through the place
function holdPose(z,w,L,n,dt,to,face){const J=w.job;
  if(J?.k==='scout'){if(!z.sp||z.spT<g.t){for(let k=0;k<12;k++){const a=rand(0,6.28),d=rand(4,15),x=J.x+Math.sin(a)*d,y=J.z+Math.cos(a)*d;if(inFree(x,y)&&!deepWater(x,y)){z.sp=[x,y];break}}z.spT=g.t+rand(7,11)}if(z.sp&&to(z.sp[0],z.sp[1],2.4,.8)){z.yaw+=Math.sin(g.t*1.4+z.id)*dt*1.2}return}
  z.sp=null;if(n&&Math.hypot(z.x-L[0].x,z.z-L[0].z)<1.6){const a=n*2.1;z.st=1;walkTo(z,z.x+Math.sin(a)*2,z.z+Math.cos(a)*2,1.5,dt);return}z.mv=0;face((z.out??=z.yaw)+Math.sin(g.t*.35+z.id)*.9+n*2)}

// ---- talking people out of it ----
const PEACE={plead:['Don\'t shoot! I give up!',.3],peace:['We don\'t have to do this!',.38],'give:food':['I\'ll give you food. Just let me go',.7],'give:ammo':['Take my ammo, and we\'re done',.8],threat:['Turn around, or you die here',.3],bluff:['My friends are right behind you',.25],why:['What did I ever do to you?',.15]};
const peaceful=s=>/\b(friends?|behind you|not alone)\b/i.test(s)?'bluff':/\b(turn around|or you die|walk away|last warning|kill you)\b/i.test(s)?'threat':/\b(why|what did i)\b/i.test(s)?'why':TOPIC.peace.re.test(s)?'peace':/don'?t shoot|friendly|peace|please|sorry|surrender|give up|stop|ikke skyt|snill/i.test(s)?'plead':null;
// every new thing said may help a little. While they listen they don't shoot, unless somebody shoots at them
function persuade(c,k){const{w,z,id,f}=c,P=PEACE[k];if(!P)return answer(w,z,one(['What?','Is that supposed to help you?']));
  if(w.deaf)return answer(w,z,one(['Enough talking','Too late for talking','Should have thought of that before']));w.tried??=new Set();if(w.tried.has(k)&&!k.startsWith('give'))return answer(w,z,one(['You said that already','Heard you the first time']));w.tried.add(k);
  const near=everyone().filter(p=>p.id!==id&&!p.st&&Math.hypot(p.x-c.p.x,p.z-c.p.z)<45).length+mates0(id).reduce((s,w)=>s+livingW(w).length,0),armed=!WEP[c.p.w].melee;let v=P[1]*rand(.55,1.5);
  if(k==='threat')v=near>=c.L.length||armed&&c.L.length<2?v*2:armed?v*.9:-.25;if(k==='bluff')v*=near?3:1;if(f.t==='warm'||f.t==='nervous')v*=1.35;if(f.t==='grumpy'&&!k.startsWith('give'))v*=.75;v+=famous(c.n)*.04;if(w.hurt)v*=.65;
  w.con=(w.con||0)+v;
  // some are harder to reach than others
  w.stub??=rand(.8,1.75);if(w.con>=w.stub){w.stub=null;w.con=0;w.tried=null;w.hold=0;standDown(w);w.style='wary';w.hurt=0;w.go='guard';w.who=id;w.talk=g.t;w.near=w.pokes=0;w.ang=0;w.ask=null;const K=knowOf(w,id);K.v=clamp(Math.max(K.v,.6),.6,1.6);fameAdd(c.n,.4);
    return answer(w,z,k==='threat'||k==='bluff'?'...Ok. Ok! Guns down, everyone. We don\'t want to die over this':k.startsWith('give')?'...Fine. That\'s worth more than a bullet. Hold fire!':one(['Hold fire! ...Fine. Talk. But keep your hands where I can see them','Stop! Stop shooting. ...You\'re either brave or stupid. Talk']))}
  if(w.tried.size>=5||Math.random()<(v<0?.5:k.startsWith('give')?0:.14)){w.deaf=1;w.hold=0;return answer(w,z,one(['Enough talking!','That\'s it. Get them!']))}
  w.hold=g.t+rand(7,10);answer(w,z,({plead:['Then get on your knees','Everybody gives up when they\'re losing'],peace:['Give me one reason not to','Don\'t we? Look around you'],threat:['Big words','You and who else?'],bluff:['I don\'t see anyone','Nice try. Keep talking'],why:['You\'re here. That\'s enough','Nothing. You just have things']}[k]||['That\'s a start. What else?','Hm. Not enough, but go on'])[Math.random()*2|0])}

// ---- what everyone sees: the names of people who are with a player are green ----
const teamIds=new Map();
function teamSend(){const e={k:'wtm',L:[...wander.filter(w=>w.team),...resW?[resW]:[]].flatMap(w=>livingW(w).map(z=>z.id))};net.event(e);teamTake(e)}
function teamTake(e){teamIds.clear();for(const i of(Array.isArray(e.L)?e.L:[]).slice(0,16))teamIds.set(F(i),performance.now()+12e3)}
setTimeout(()=>Object.assign(GF,{natW,teamUp,persuade,teamSim,campNear,camps,CAMPS,teamIds,PEACE}),0);
