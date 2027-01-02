// ---------- the valley is not kind to other survivors either: the dead come for them, and groups fight each other ----------
// Included after talk.js. Only the host runs this. A quarrel (w.feud, the same object on both groups) starts with words, 'row', and may end in 'fight'.
// A player can calm them down while they shout, or pick a side.
Object.assign(WS,{swarm:['They\'re coming! Backs together!','Zombies! On the road!','Here they come','Watch the trees!','Stay close! Nobody runs!','Aim for the heads!','How many are there?'],swarm1:['Oh no. Oh no no no','Here they come','Ok. Ok. I can do this','Not again'],aid:n=>['A little help here, '+n+'!',n+'! Help us!','Don\'t just stand there, '+n+'!'],clear:['Is that all of them?','Everyone in one piece?','That was too close','Keep moving. The noise will bring more','Reload. Then breathe','Anyone bitten? Show me your arms'],clear1:['Still here. Ha','That was too close','Breathe. Just breathe','That\'s all of them. I think'],
  back:['Fall back! Go, go!','Leave it! Run!','We\'re done here! Run!','Not worth dying for! Move!'],won:['Let them run','And stay away!','Is everyone ok?','That\'s what you get'],open:['Over there! Take them!','Shoot!'],calmd:['...Fine. Not today','Forget it. It\'s not worth it','Just go. All of you'],meet:['Hey over there! Friendly!','Easy. We\'re just passing','Hi! Any news from the road?','Hey! We come in peace, more or less'],meet2:['Same here. Stay safe','Quiet behind us. You?','Hello! Mind the camp on your way','Same to you. Keep your heads down'],avoid:['Keep walking. Don\'t look at them','Not worth it. Move on'],side:['They were on our side! Thank you','I owe you one','Good timing, friend','You didn\'t have to do that. Thank you']});
// what they argue about: line for line, the first group begins
const ROWS=[['That\'s our bag you\'re carrying!','We found it. It\'s ours now','Put it down','Make me'],['You! You were at the farm the night Jonah died','I don\'t know any Jonah','Liar!','Get that gun out of my face'],['This road is ours','Nobody owns a road','We do. Turn around','No. You turn around'],['You took our water last week','You left it behind','We were coming back for it!','Then you should have been faster'],['Stop following us','We were here first','Last chance. Walk','Or what?'],['You told them where we slept!','That was not us','Then who was it?','Does it matter now?'],['That\'s my jacket','It was hanging on a fence','Because I was washing it!','Finders keepers'],['You left my brother behind','He was already gone','He was calling for you!','I\'m not doing this again']],
  TOLLS=[['Bags on the ground. All of you','You have to be joking','Do I look like I\'m joking?','Come and take them'],['Nobody walks here for free','We don\'t have anything','Everybody has something','Not for you']];
const badW=w=>w.mood==='foe'||w.style==='rob',otherW=w=>w.feud&&(w.feud.a===w?w.feud.b:w.feud.a),warW=w=>w.feud?.st==='fight';
const gapW=(A,B)=>{let d=1e9;for(const a of A)for(const b of B)d=Math.min(d,Math.hypot(a.x-b.x,a.z-b.z));return d};
const onceW=(w,o,t=420)=>{(w.cd??=new Map()).set(o.id_,g.t+t);(o.cd??=new Map()).set(w.id_,g.t+t)};
// somebody in the other group, in the shape of a player, so that the bandits' way of fighting works on them too
const asFoe=o=>({id:'w'+o.id,zi:o.id,x:o.x,y:o.y,z:o.z,st:0,car:-1,cr:o.st===2||o.st===5,v:o.v});
// a shot is heard by the dead, and they come to look
function drawDead(z){for(const o of zeds.values())if(o.st<2&&!TYPES[o.t].gun&&!o.sees&&!o.h&&!o.bt&&Math.hypot(o.x-z.x,o.z-z.z)<38)o.bt=z.id}

function startRow(a,b,why){const A=livingW(a),B=livingW(b),F={a,b,st:'row',at:g.t,end:g.t+12.5,na:A.length,nb:B.length,tried:new Set()};onceW(a,b);for(const w of[a,b]){w.feud=F;w.ask=null;w.q=[];w.go='row';for(const z of livingW(w))doW(z,'')}
  why.forEach((s,i)=>soonW(i%2?b:a,.4+i*2.8,(i%2?B:A)[i>1&&(i%2?B:A).length>1?1:0],s,i===2?()=>gestW(A[0],'em_point'):null))}
function startFight(F){if(F.st==='fight')return;F.st='fight';F.at=g.t;F.seen=g.t;for(const[w,o]of[[F.a,F.b],[F.b,F.a]]){w.q=[];w.go='row';const L=livingW(w),O=livingW(o);if(w===F.a)sayW(w,one(L),one(WS.open));
    for(const z of L){const t=O.slice().sort((p,q)=>Math.hypot(p.x-z.x,p.z-z.z)-Math.hypot(q.x-z.x,q.z-z.z))[0];doW(z,'');if(!t||z.al&&up_(z.tg))continue;z.tg='w'+t.id;z.al=16;z.lx=t.x;z.lz=t.z;z.react=.3+Math.random()*.9}}}
const up_=id=>everyone().some(p=>p.id===id);
// it is over. run: the group that gives up
function endFeud(F,run,how){for(const w of[F.a,F.b]){if(w.feud!==F)continue;w.feud=null;const L=livingW(w);w.go='walk';w.who=null;w.path=[];w.rest=0;
    for(const z of L)if(!up_(z.tg)){z.al=0;z.tg=null;z.m='post';z.tm=1;z.lx=undefined;z.sees=false}
    if(!L.length)continue;if(how==='calm'){soonW(w,.6+Math.random()*2,one(L),one(WS.calmd));w.coolTo=Math.max(w.coolTo,g.t+20);continue}
    if(w===run){sayW(w,one(L),L.length<2?'Ok! Ok! I\'m leaving!':one(WS.back));w.flee=g.t+22;w.coolTo=g.t+260}
    else if(how){w.coolTo=g.t+25;soonW(w,1.5,one(L),L.length<2?one(WS.clear1):one(WS.won));patchUp(w,L)}w.scar=g.t}}
const patchUp=(w,L)=>{const h=L.slice().sort((a,b)=>a.hp-b.hp)[0];if(h&&h.hp<75)soonW(w,3.5,h,null,()=>{doW(h,'band');h.hp=Math.min(100,h.hp+35);h.wd=0;h.ld={}})};
function feudTick(F,st){const A=livingW(F.a),B=livingW(F.b),d=A.length&&B.length?gapW(A,B):1e9;
  if(!A.length||!B.length)return endFeud(F,null,A.length+B.length?'won':'');
  if(d>80)return endFeud(F,null,'');
  if(F.st==='row'){for(const[w,L]of[[F.a,A],[F.b,B]])for(const z of L)if(z.hp<(z.h0??=z.hp)-8)return startFight(F);
    if(g.t>F.end){if(F.calm||!badW(F.a)&&!badW(F.b)&&Math.random()<.35)endFeud(F,null,'calm');else startFight(F)}return}
  if(d<45&&[...A,...B].some(z=>z.sees))F.seen=g.t;
  for(const[w,L,n]of[[F.a,A,F.na],[F.b,B,F.nb]]){const hp=L.reduce((s,z)=>s+z.hp,0);if(n>1&&L.length<=n/2&&Math.random()<.35*st*4||hp<38*L.length&&Math.random()<.2*st*4)return endFeud(F,w,'won')}
  if(g.t-F.at>100||g.t-F.seen>22)endFeud(F,null,'won')}
// two groups see each other on the road
function crossW(a,b,A,B){const qa=badW(a),qb=badW(b);onceW(a,b);
  if(qa&&qb&&Math.random()<.5){for(const[w,L]of[[a,A],[b,B]])soonW(w,rand(.4,2.5),one(L),one(WS.avoid));return}
  if(qa||qb){if(!qa)[a,b,A,B]=[b,a,B,A];if(a.mood==='foe'){startRow(a,b,[]);startFight(a.feud)}else startRow(a,b,one(TOLLS));return}
  if(Math.random()<.35)return Math.random()<.5?startRow(a,b,one(ROWS)):startRow(b,a,one(ROWS));
  soonW(a,.5,A[0],one(WS.meet),()=>gestW(A[0],'em_wave'));soonW(b,2.6,B[0],one(WS.meet2),()=>gestW(B[0],'em_wave'));if(B[1])soonW(b,3.2,B[1],null,()=>gestW(B[1],'em_wave'))}

// ---- the dead come for them ----
function swarm(w,L,pl){const A=L[0],n=Math.min(10,1+L.length+gunsW(L)*2+(Math.random()*2|0)+(nightK>.5?1:0));let k=0;const a0=rand(0,6.28);
  for(let j=0;j<70&&k<n;j++){const a=a0+rand(-.9,.9)*(1+j/25),d=rand(24,46),x=A.x+Math.sin(a)*d,z=A.z+Math.cos(a)*d,c=areaOf(x,z);if(Math.abs(x)>LIM-12||Math.abs(z)>LIM-12||!inFree(x,z)||inHome(x,z,1)||inPost(x,z,16)||deepWater(x,z)||areaLeft(c,pl.length)<1||pl.some(p=>{const e=Math.hypot(p.x-x,p.z-z);return e<24||e<60&&inView(p,x,z)})||[...zeds.values()].some(o=>Math.hypot(o.x-x,o.z-z)<1))continue;
    addZed(x,z,pickType(x,z));const q=zeds.get(zid-1);q.hc=c;q.bt=L[k%L.length].id;q.sw=1;k++}
  // those who were there already join in
  for(const o of zeds.values())if(o.st===0&&!TYPES[o.t].gun&&!o.al&&!o.h&&!o.bt&&Math.hypot(o.x-A.x,o.z-A.z)<40){o.bt=one(L).id;o.sw=1;k++}
  if(k)w.sw={at:g.t,n:k,said:0,aid:0};return k}
function swarmTick(w,L,pl){
  if(!w.sw){if(w.zT===undefined)w.zT=g.t+rand(50,260);if(g.t>w.zT&&!w.feud&&!hordeOn.on&&w.go!=='rob'&&w.go!=='guard'&&!L.some(rides)&&!inPost(L[0].x,L[0].z,20)){w.zT=g.t+(swarm(w,L,pl)?rand(260,560):40)}return}
  let left=0,nd=99;for(const o of zeds.values())if(o.st!==3&&!TYPES[o.t].gun)for(const z of L){const d=Math.hypot(o.x-z.x,o.z-z.z);if(d<30||o.sw&&d<60){left++;nd=Math.min(nd,d);break}}
  if(!w.sw.said&&nd<24){w.sw.said=1;sayW(w,one(L),one(L.length<2?WS.swarm1:WS.swarm))}
  if(w.sw.said&&!w.sw.aid&&w.mood!=='foe'&&g.t-w.sw.at>7&&(left>=L.length+1||L.some(z=>z.hp<70))){const p=pl.find(p=>!p.st&&Math.hypot(p.x-L[0].x,p.z-L[0].z)<50);if(p){w.sw.aid=p.id;sayW(w,one(L),one(WS.aid(nameOf(p.id))))}}
  if(!left&&g.t-w.sw.at>6||g.t-w.sw.at>120){if(w.sw.said){soonW(w,1,one(L),one(L.length<2?WS.clear1:WS.clear));patchUp(w,L)}w.sw=null}}

// ---- where nobody is looking: the same things happen, in numbers, and the shots carry over the hills ----
let farT=rand(60,140);
function farFight(w,o){const A=w.mem.filter(m=>!m.dead),far={k:'wfar',x:Math.round(w.x),z:Math.round(w.z),n:4+(Math.random()*9|0),w:TYPES[(A.find(m=>!TYPES[m.t].hand)||A[0]).t].w};
  for(const q of o?[w,o]:[w]){const L=q.mem.filter(m=>!m.dead);for(const m of L)m.hp=Math.max(12,m.hp-rand(0,o?55:35));if(L.length>1&&Math.random()<(o?.3:.05)){const m=L.sort((a,b)=>a.hp-b.hp)[0];m.dead=1;m.z=0}q.scar=g.t}
  if(!WEP[far.w].melee){net.event(far);farShots(far)}}
function farShots(e){const d=Math.hypot(e.x-me.x,e.z-me.z);if(d>650||mode==='menu'||!WEP[e.w])return;const k=Math.min(1,170/(d||1)),x=me.x+(e.x-me.x)*k,z=me.z+(e.z-me.z)*k;let t=0;for(let i=0;i<clamp(e.n|0,0,14);i++){t+=rand(120,i%4===3?1900:480);setTimeout(()=>{if(mode!=='menu')gunSound(e.w,{x,y:20,z})},t)}}
function clashSim(st,pl){
  const on=wander.map(w=>livingW(w));
  for(const w of wander)if(w.feud&&w.feud.a===w)feudTick(w.feud,st);
  wander.forEach((w,i)=>{if(on[i].length)swarmTick(w,on[i],pl);else{w.sw=null;if(w.feud)endFeud(w.feud,null,'');for(const m of w.mem)if(!m.dead)m.hp=Math.min(100,m.hp+st*.25)}});
  for(let i=0;i<wander.length;i++)for(let j=0;j<i;j++){const a=wander[i],b=wander[j];if(a.ev&&!a.ev.over||b.ev&&!b.ev.over||a.feud||b.feud||a.team&&a.team.id===b.team?.id||a.cd?.get(b.id_)>g.t)continue;const A=on[i],B=on[j];
    if(A.length&&B.length){if(a.sw||b.sw||A.some(rides)||B.some(rides)||a.flee>g.t||b.flee>g.t||[a,b].some(w=>w.go==='rob'||w.go==='guard'||w.mood==='foe'&&livingW(w).some(z=>z.al)))continue;const d=gapW(A,B);if(d<34&&(d<8||A.some(p=>B.some(q=>sight(p.x,p.y+1.6,p.z,q.x,q.y+1.4,q.z)))))crossW(a,b,A,B)}
    else if(!A.length&&!B.length&&a.mem.some(m=>!m.dead)&&b.mem.some(m=>!m.dead)&&Math.hypot(a.x-b.x,a.z-b.z)<45){onceW(a,b);if(badW(a)||badW(b)?Math.random()<.75:Math.random()<.15)farFight(a,b)}}
  if((farT-=st)<0){farT=rand(110,240);const L=wander.filter((w,i)=>!on[i].length&&w.mem.some(m=>!m.dead));if(L.length&&!hordeOn.on)farFight(one(L))}}
// a player shoots at the ones a group is fighting
function helpedW(w,id){const o=warW(w)&&otherW(w);if(!o||o.mood==='foe'||!up_(id))return;const F=w.feud;trust(o,id,.5);if(!(F.thank??=new Set()).has(id)){F.thank.add(id);fameAdd(nameOf(id),.4);soonW(o,1.4,one(livingW(o)),one(WS.side))}}
// standing in a quarrel: the two groups face each other. In a fight this is what they do when they have lost sight of everyone
function rowPose(z,w,L,n,dt){const O=livingW(otherW(w)),t=O.slice().sort((p,q)=>Math.hypot(p.x-z.x,p.z-z.z)-Math.hypot(q.x-z.x,q.z-z.z))[0];if(!t){z.st=0;return}
  const a=Math.atan2(t.x-z.x,t.z-z.z),d=Math.hypot(t.x-z.x,t.z-z.z),F=w.feud,s=(n-(L.length-1)/2)*1.7,war=F.st==='fight';z.yaw=turn(z.yaw,a,dt*6);if(war){z.st=4;if(!(z.al>0)){z.al=12;z.tg='w'+t.id;z.lx=t.x;z.lz=t.z}}
  if(d>(war?14:9.5)){z.st=1;walkTo(z,t.x-Math.sin(a)*7+Math.cos(a)*s,t.z-Math.cos(a)*7-Math.sin(a)*s,war?3.2:2.2,dt,a)}
  else if(!war&&n&&Math.hypot(z.x-L[0].x,z.z-L[0].z)<1.5){z.st=1;walkTo(z,z.x+Math.cos(a)*(n%2?2:-2),z.z-Math.sin(a)*(n%2?2:-2),1.5,dt,a)}
  if(!war&&g.t-F.at>6&&!TYPES[z.t].hand)z.st=4}

// ---- what a player can say about it ----
Object.assign(TOPIC,{
  calm:{say:'Calm down, all of you!',ok:c=>c.w.feud?.st==='row',re:/\b(calm down|stop (it|fighting|this)|easy|break it up|slutt|ro dere)\b/i,a:c=>{const F=c.w.feud,o=F&&otherW(c.w);if(!F||F.st!=='row')return'I am calm';if(F.calm)return'Alright, I heard you';if(F.tried.has(c.id))return'Stay out of this, '+c.n;F.tried.add(c.id);
    const v=c.K.v+knowOf(o,c.id).v;if(Math.random()<clamp(.34+v*.07+famous(c.n)*.03,.12,.95)){F.calm=1;F.end=g.t+3.2;trust(c.w,c.id,1);trust(o,c.id,1);fameAdd(c.n,.6);c.then(()=>gestW(c.z,'em_wave'));return'...'+c.n+' is right. This is stupid'}return['Stay out of this','This is not about you','Easy for you to say']}},
  sides:{say:'I\'m with you!',ok:c=>!!c.w.feud&&!c.w.feud.sides?.has(c.id),re:/\b(with you|on your side|i('ll| will) help|back you up|hjelper)\b/i,a:c=>{const F=c.w.feud;if(!F)return'Good to know';(F.sides??=new Set()).add(c.id);trust(c.w,c.id,.6);trust(otherW(c.w),c.id,-1.2);if(F.st==='row'&&Math.random()<.5)F.end=Math.min(F.end,g.t+2);return['Then watch our left','Good. Shoot them, not us','About time somebody was']}},
  fought:{say:'What happened to you?',ok:c=>c.w.scar>0&&g.t-c.w.scar<500,re:/\b(what happened|the shooting|heard shots|the shots)\b/i,a:c=>{const d=c.w.mem.filter(m=>m.dead);return d.length?['We were attacked. '+whoIs(d[d.length-1].k).n+' didn\'t make it','Shooting, then running. We had to leave '+whoIs(d[d.length-1].k).n+' behind']:['Somebody started shooting. We shot back','The dead came out of the trees. All at once','It looked worse than it was. I think']}}});
TYPED.unshift('calm','sides','fought');MENU.unshift('calm','sides','fought');
setTimeout(()=>Object.assign(GF,{startRow,startFight,crossW,swarm,farFight,ROWS,TOLLS}),0);
