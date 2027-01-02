// ---------- bandits in the camps who give up: threats, the wounded, and what you do with a captive ----------
// Included after ride.js. The host runs it. z.hu as in standoff.js: 1 hands up, 2 on their knees, 3 down with a wound, and 4: no weapon, running away. With any of them the weapon is gone.
// It lies on the ground as a real thing (z.gd), and whoever is not watched goes for it. A captive counts as beaten for the camp (c.dead). The leader never gives up.
const campB=z=>TYPES[z.t].gun&&!TYPES[z.t].own&&z.cp>=0&&z.cp<100,BOSS=B0+3,campsB=()=>[...zeds.values()].filter(z=>campB(z)&&z.st!==3),fightersB=ci=>campsB().filter(z=>z.cp===ci&&!z.hu),nameB=z=>z.t===BOSS?'Raider leader':'Bandit';
const BS={no:['Ha! Come and take it!','In your dreams','You drop yours!','Do you know whose camp this is?','Make me!','You first!','Is that supposed to scare me?'],fists:['With what? Your fists?','Look at this one. Not even a gun!','Go home and find a gun first!'],boss:['I don\'t kneel for anyone','My people die on their feet. So do I','I built this place. You\'ll have to bury me in it'],cruel:['You shoot people who give up. I\'d rather die standing','They shoot prisoners! Keep fighting!'],
  quiet:['Ok... Ok. Don\'t shoot. Nobody has to hear this','Easy! Hands are up. I won\'t shout','Alright. Nice and quiet. See? Nobody needs to get hurt'],yes:['Alright! It\'s on the ground. Don\'t shoot','Ok, ok! You win','I\'m not dying for this camp','Fine! Fine! I\'m putting it down!','They don\'t feed me well enough for this'],yield:['Ok! Ok! I give up!','Don\'t shoot! I\'m done! Look, it\'s on the ground','Stop! I surrender!','Enough! Please! I\'ve had enough!'],alone:['They\'re all dead... I\'m done. Don\'t shoot!','Enough! There\'s only me left. I give up!','Everyone\'s gone. What\'s the point? I give up!'],
  hit:['I\'m hit! I\'m down!','Ahh! My leg...','I can\'t get up!','Oh no. Oh no, that\'s a lot of blood!'],help:['Help... somebody','It won\'t stop bleeding','Water... please','Please... I don\'t want to die here','Somebody... anybody'],mercy:['Please... don\'t. I\'m done','I won\'t try anything','What are you going to do with me?','I have a family. I had a family','Just tell me what you want'],knees:['Ok... on my knees. See?','Fine. Just stay calm','Alright, alright. I\'m down'],hands:['They\'re up! They\'re up!'],none:['It\'s on the ground already. Look','I have nothing left to drop'],
  loot:['That\'s everything. I swear','Take it. It was somebody else\'s anyway','There. It\'s all yours','You\'re robbing a robber. Funny, isn\'t it?'],noloot:['You already took everything'],grab:['Your mistake!','Should have taken the gun!','You turned your back. Big mistake!'],run:['I\'m out of here!','Go, go, go!','Don\'t shoot! I\'m leaving!'],up:['I\'m not done yet!','You should have finished me!'],dead:['They\'re coming! Let me go!'],free:['You\'re letting me go? ...Thank you','I\'m gone. You won\'t see me again','Really? I... thank you. I won\'t forget this'],
  saved:['You... you helped me. Why?','The others would have let me bleed out','I shot at you, and you patch me up. I don\'t understand you'],call:['It\'s over! Put them down! They\'ll let us live!','Stop shooting! It\'s not worth it!','Do as I say! They let me live! Put your guns down!'],coward:['Coward!','Shut up and die, then!','Traitor!','We\'ll remember this!'],info0:['That\'s all I know. I swear','I\'ve told you everything'],shot:['They shot him! He had given up!','That one had their hands up! Monsters!']};
const bQ=[];const sayB=(z,s)=>{if(z&&z.st!==3)weEvent({k:'wsay',i:z.id,s})},laterB=(t,f)=>bQ.push({at:g.t+t,f});
const wanderEvent0=wanderEvent;wanderEvent=function(e){const z=zeds.get(e.i);if(z&&campB2(z)){if(e.k==='wsay')hearSay('w'+z.id,nameB(z),e.s,z);return}wanderEvent0(e)};
const campB2=z=>TYPES[z.t].gun&&!TYPES[z.t].own;      // on a friend's machine z.cp is not known

// ---- giving up, and going on after all ----
function giveIn(z,hu,by){const c=camps[z.cp],T=TYPES[z.t],s=Math.sin(z.yaw),k=Math.cos(z.yaw);hostDrop({k:WPK[T.w],n:1,mag:Math.random()*WEP[T.w].mag*.4|0},z.x+s*1.1,z.z+k*1.1,z.y);z.gd=oid-1;
  Object.assign(z,{hu,by,al:0,sees:false,m:'post',go:null,path:null,st:0,idle:0,turned:0,bold:Math.random()<.35,cap:by});if(c&&!c.dead.includes(z.slot))c.dead.push(z.slot)}
const gunOf=z=>{const d=drops.get(z.gd);return d&&Math.hypot(d.x-z.x,d.z-z.z)<7?d:null};
function rearm(z,line){const d=gunOf(z),c=camps[z.cp];if(!d)return false;gone(drops,z.gd);objT=0;if(c&&!z.fr)c.dead=c.dead.filter(s=>s!==z.slot);const p=everyone().find(q=>q.id===z.cap);Object.assign(z,{hu:0,gd:0,nd:0,mag:TYPES[z.t].mag/2|0,al:p?16:0,tg:p?p.id:null,lx:p?.x,lz:p?.z,react:.55,healed:1,wd:0,ld:{},rd:0,shot:0,hp:Math.max(z.hp,26)});if(line)sayB(z,one(line));return true}
function runB(z,line){if(z.hu===4)return;z.hu=4;z.runT=g.t+40;z.rx=null;z.path=null;if(line)sayB(z,one(line))}
// called when a hit would have killed: some go down with a wound instead
const goesDown0=goesDown;goesDown=function(z,by,hd,kind){if(!campB(z))return goesDown0(z,by,hd,kind);
  if(!net.host||z.hu||z.t===BOSS||by==='zed'||z.hp<-45||kind===8||kind===9||hd&&Math.random()<.9||Math.random()<.74)return false;
  z.hp=14;z.nd=1;giveIn(z,3,by);z.bl=g.t+rand(75,115);z.tough=Math.random()<.35?g.t+rand(18,40):0;z.helpT=g.t+rand(7,12);laterB(.7,()=>sayB(z,one(BS.hit)));return true};
// how much fight is left in them: 0 none lost, towards 1 the last one
const lostB=c=>1-fightersB(camps.indexOf(c)).length/c.who.length,spirit=(z,c)=>(z.t===BOSS?9:z.t===B0+2?.05:0)+(c.cruel?.3:0)+(c.danger-1)*.03;
function yieldsB(z,up){if(z.t===BOSS||z.hp>TYPES[z.t].hp*.4||z.yT>g.t||!up.some(p=>p.id===z.tg))return false;z.yT=g.t+1.2;const c=camps[z.cp],n=fightersB(z.cp).length;if(Math.random()>=.05+lostB(c)*.32+(n<2?.14:0)+(z.hp<TYPES[z.t].hp*.2?.08:0)-spirit(z,c))return false;const by=z.tg;z.shot=0;giveIn(z,2,by);sayB(z,one(BS.yield));return true}

// ---- a captive, every step ----
function captiveB(z,T,dt,up){const e=Math.exp(-7*dt);z.kx*=e;z.kz*=e;z.x+=z.kx*dt*.3;z.z+=z.kz*dt*.3;z.stg=Math.max(0,z.stg-dt);z.v=0;z.al=0;z.sees=false;z.st=0;z.y=height(z.x,z.z);const c=camps[z.cp];
  if(z.shot){z.shot=0;const n=z.nd;z.nd=0;if(!n&&up.some(p=>p.id===z.tg)){fameAdd(nameOf(z.tg),-.6);if(c&&!c.cruel){c.cruel=1;const F=fightersB(z.cp);if(F.length)laterB(.8,()=>sayB(F[0],one(BS.shot)))}}}
  if(z.hu===4){let n=null,nd=1e9;for(const p of everyone()){const d=Math.hypot(p.x-z.x,p.z-z.z);if(d<nd){nd=d;n=p}}if(nd>85||g.t>z.runT&&unseen(everyone(),z.x,z.z,85))return void zeds.delete(z.id);
    if(isDown(z))return;if(!z.rx||Math.hypot(z.rx[0]-z.x,z.rx[1]-z.z)<3){const a=n?Math.atan2(z.x-n.x,z.z-n.z):rand(0,6.28);for(let i=0;i<14;i++){const b=a+rand(-.2,.2)*i,d=rand(25,34),x=z.x+Math.sin(b)*d,y=z.z+Math.cos(b)*d;if(inFree(x,y)&&!deepWater(x,y)){z.rx=[x,y];break}}}
    z.st=1;if(z.rx)walkTo(z,z.rx[0],z.rx[1],T.v*1.35,dt);z.y=height(z.x,z.z);return}
  // who watches them, and do they look this way?
  let w=null,wd=26;for(const p of up){const d=Math.hypot(p.x-z.x,p.z-z.z);if(d<wd){wd=d;w=p}}
  if(z.hu===3){if(g.t>z.helpT){z.helpT=g.t+rand(14,24);sayB(z,one(BS.help))}if(z.tough&&g.t>z.tough){z.tough=0;if(wd>3.5&&rearm(z,BS.up))return}if(g.t>z.bl){z.tg=z.by;z.hp=0;z.st=3;z.dt=0;z.dx=z.dz=0;z.hd=0}return}
  if(isDown(z))return;if(w)z.yaw=turn(z.yaw,Math.atan2(w.x-z.x,w.z-z.z),dt*5);
  if((z.lk=(z.lk||0)-dt)>0)return;z.lk=.5;
  if([...zeds.values()].some(o=>o.st!==3&&!TYPES[o.t].gun&&Math.hypot(o.x-z.x,o.z-z.z)<6)){if(!rearm(z,BS.dead))runB(z,BS.dead);return}
  const sees=w&&sight(w.x,w.y+eyeH(w),w.z,z.x,z.y+1.2,z.z),f=w?w.tf??w.face:0,back=sees&&wd>2&&Math.cos(Math.atan2(z.x-w.x,z.z-w.z)-f)<-.15;
  z.turned=back?z.turned+.5:0;z.idle=sees?0:z.idle+.5;
  if(z.turned>4&&z.bold&&gunOf(z))return void rearm(z,BS.grab);      // you turned your back on them, with the gun still there
  if(z.idle>14){if(w&&Math.random()<.5&&rearm(z,BS.grab))return;runB(z)}}
const simBandit0=simBandit;simBandit=function(z,T,dt,up){if(!camps[z.cp])return simBandit0(z,T,dt,up);if(z.hu)return captiveB(z,T,dt,up);if(z.shot&&yieldsB(z,up))return;simBandit0(z,T,dt,up)};

// ---- four times a second: who points a weapon at whom, and the last one of a camp ----
let capT=0;const simCamps0=simCamps;simCamps=function(dt,pl,up){simCamps0(dt,pl,up);for(let i=bQ.length-1;i>=0;i--)if(g.t>=bQ[i].at){const f=bQ[i].f;bQ.splice(i,1);f()}
  if((capT-=dt)>0)return;capT=.25;const B=campsB();if(!B.length)return;for(const p of up){const z=aimedAt(p,B.filter(z=>!z.hu));if(z)(z.ptd??=new Map()).set(p.id,g.t)}
  camps.forEach((c,ci)=>{const F=B.filter(z=>z.cp===ci&&!z.hu);if(!c.out){c.mor=0;return}if(c.mor||F.length!==1||c.dead.length<c.who.length-1||!(F[0].al>0)||F[0].t===BOSS)return;c.mor=g.t+rand(1.5,4);const z=F[0];
    laterB(c.mor-g.t,()=>{if(z.st===3||z.hu||!zeds.has(z.id)||Math.random()>=.22-spirit(z,c))return;giveIn(z,2,z.tg);sayB(z,one(BS.alone))})})};

// ---- what you say to them ----
function powerB(p){let m=WEP[p.w].melee?p.w?1.4:.4:3.2;for(const o of everyone())if(o.id!==p.id&&!o.st&&Math.hypot(o.x-p.x,o.z-p.z)<40)m+=WEP[o.w].melee?.9:2.8;for(const w of mates0(p.id))for(const z of livingW(w))if(!z.hu&&Math.hypot(z.x-p.x,z.z-p.z)<40)m+=TYPES[z.t].hand?.9:2;return m}
function oddsB(p,z){const c=camps[z.cp],F=fightersB(z.cp).filter(q=>Math.hypot(q.x-z.x,q.z-z.z)<35),th=F.reduce((s,q)=>s+(q.t===BOSS?6:2.6)*clamp(q.hp/TYPES[q.t].hp,.3,1),0),aim=g.t-(z.ptd?.get(p.id)??-99)<9,d=Math.hypot(p.x-z.x,p.z-z.z);
  return .1+.18*Math.log2(powerB(p)*(aim?1.5:1)/Math.max(th,.5))+lostB(c)*.3+(z.hp<TYPES[z.t].hp*.5?.18:0)+(!z.al&&d<9?.42:0)-(aim?0:.25)-(c.no||0)*.12-spirit(z,c)}
// they know where you are now
function wakeB(z,p){for(const q of fightersB(z.cp))if(q===z||Math.hypot(q.x-z.x,q.z-z.z)<30){if(!q.al)q.react=q===z?.45:rand(.7,1.3);q.al=16;q.tg=p.id;q.lx=p.x;q.lz=p.z;q.heard=0}}
function orderB(p,z,k){const c=camps[z.cp];if(c.demT>g.t)return;c.demT=g.t+2.5;if(!p.w){sayB(z,one(BS.fists));return wakeB(z,p)}
  const calm=!z.al,ok=Math.random()<clamp(oddsB(p,z),0,.85);if(!ok){c.no=(c.no||0)+1;sayB(z,one(z.t===BOSS?BS.boss:c.cruel?BS.cruel:BS.no));return wakeB(z,p)}
  giveIn(z,k==='kneel'?2:1,p.id);sayB(z,one(calm?BS.quiet:BS.yes));if(!calm)c.no=0;
  // one who gives in takes others along, when they are losing
  if(!calm)for(const q of fightersB(z.cp))if(Math.hypot(q.x-z.x,q.z-z.z)<14&&Math.random()<oddsB(p,q)+.1)laterB(rand(.5,1.6),()=>{if(q.st!==3&&!q.hu){giveIn(q,2,p.id);sayB(q,one(BS.yes))}});
  if(k==='loot')laterB(1.6,()=>pocketsB(z))}
function pocketsB(z){if(z.st===3||!z.hu||z.hu===4)return;if(z.gv)return sayB(z,one(BS.noloot));const L=banditLoot(z);z.gv=1;if(z.hu!==3)gestW(z,'pockets');L.slice(0,5).forEach((it,i)=>{const f=()=>{if(zeds.has(z.id))hostDrop(it,z.x+Math.sin(z.yaw+(i-2)*.5)*1.2,z.z+Math.cos(z.yaw+(i-2)*.5)*1.2,z.y)};z.hu===3?f():laterB(.62+i*.36,f)});sayB(z,one(BS.loot))}
const banditLoot0=banditLoot;banditLoot=function(z){if(!campB2(z)||!z.hu&&!z.gv)return banditLoot0(z);return z.gv?[]:banditLoot0(z).filter(it=>!ITEMS[it.k].w)};      // the weapon is on the ground already
// what they know: something they hid, which really lies there, or how many hold another camp
function tellsB(z,p){const c=camps[z.cp];if(z.told)return sayB(z,one(BS.info0));z.told=1;
  if(!(c.hid>g.t)&&Math.random()<.6)for(let i=0;i<40;i++){const a=rand(0,6.28),d=rand(28,55),x=c.x+Math.sin(a)*d,y=c.z+Math.cos(a)*d;if(!inFree(x,y)||deepWater(x,y))continue;c.hid=g.t+1500;
    for(const[j,it]of[{k:'coin',n:12+(Math.random()*20|0)},{k:one(['am9','shell','am5']),n:8+(Math.random()*8|0)},{k:one(['beans','band','pain','fuel']),n:1}].entries())hostDrop(it,x+Math.sin(j*2.1)*.45,y+Math.cos(j*2.1)*.45,height(x,y));
    markFor(p.id,x,y,'Hidden by bandits');return sayB(z,one(SP.raid.mark))}
  const o=camps.filter(q=>q!==c&&!(g.t<q.at)&&q.dead.length<q.who.length),q=o.length&&one(o);if(!q)return sayB(z,one(SP.raid.none));const n=q.who.length-q.dead.length;markFor(p.id,q.x,q.z,q.n);sayB(z,SP.raid['c'+camps.indexOf(q)][n>1?0:1])}
function callB(z,p){const c=camps[z.cp],F=fightersB(z.cp);if(z.called||!F.length)return sayB(z,one(BS.mercy));z.called=1;sayB(z,one(BS.call));let n=0;
  for(const q of F)if(Math.random()<.1+lostB(c)*.5-spirit(q,c)){n++;laterB(rand(1.5,4),()=>{if(q.st!==3&&!q.hu){giveIn(q,2,p.id);sayB(q,one(BS.yes))}})}if(!n)laterB(2,()=>{const q=F.find(q=>q.st!==3&&!q.hu);if(q)sayB(q,one(q.t===BOSS?BS.boss:BS.coward))})}
const ASKB={loot:'Empty your pockets',info:'Tell me what you know',call:'Tell the others to stop shooting',kneel:'On your knees!',hands:'Get up. Keep your hands up',free:'You can go. Get out of here'};
const REB={call:/\b(tell|call|order|say to)\b.{0,20}\b(others?|friends?|them|rest|men|people|guys)\b|\bsi til de andre\b/i,loot:/\b(pockets?|lommene?)\b/i,hands:/\b(get|stand) up\b|\breis deg\b/i};
function captiveTalk(p,z,k,s){if(z.hu===4)return;z.idle=0;if(!k)k=Object.keys(REB).find(k=>REB[k].test(s))||threatOf(s)||Object.keys(HELD).find(k=>HELD[k][1].test(s));
  if(k==='arms')return sayB(z,one(BS.none));if(k==='loot')return pocketsB(z);if(k==='info')return tellsB(z,p);if(k==='call')return callB(z,p);if(k==='free'){if(z.hu===3)return sayB(z,one(BS.help));if(!z.freed){z.freed=1;fameAdd(nameOf(p.id),.4)}return runB(z,BS.free)}
  if((k==='kneel'||k==='hands')&&z.hu!==3){z.hu=k==='kneel'?2:1;return sayB(z,one(k==='kneel'?BS.knees:BS.hands))}sayB(z,one(z.hu===3?BS.help:BS.mercy))}
// a captive close by, one that is aimed at, or just the nearest who can hear it
function banditBy(p,far=30){let b=null,bs=1e9;for(const z of campsB()){if(z.hu===4)continue;const d=Math.hypot(z.x-p.x,z.z-p.z);if(d>far||z.hu&&d>12)continue;const s=d-(g.t-(z.ptd?.get(p.id)??-99)<6?40:0)+(z.hu?0:6);if(s<bs){bs=s;b=z}}return b}
// true: it was said to a bandit
function toBandit(id,s,key){const p=everyone().find(q=>q.id===id);if(!p||p.st===2||p.safe)return false;const b=banditBy(p);if(!b)return false;if(key?.startsWith('bd:')){const k=key.slice(3);b.hu?Object.hasOwn(ASKB,k)&&captiveTalk(p,b,k,''):Object.hasOwn(DEMAND,k)&&orderB(p,b,k);return true}
  if(key)return false;const z=hearsW(p);if(z&&Math.hypot(z.x-p.x,z.z-p.z)<Math.hypot(b.x-p.x,b.z-p.z)&&!(g.t-(b.ptd?.get(id)??-99)<6))return false;
  if(b.hu){captiveTalk(p,b,'',s);return true}const k=threatOf(s)||(/\b(surrender|give up|gi opp|overgi)\b/i.test(s)?'arms':'');if(!k||!p.w&&k==='loot')return false;orderB(p,b,k);return true}
const heardChat0=heardChat;heardChat=function(id,s,key){if(!toBandit(id,s,key)&&!key?.startsWith('bd:'))heardChat0(id,s,key)};
const heardVoice0=heardVoice;heardVoice=function(id,s){const t=chatText(s),p=everyone().find(q=>q.id===id),b=p&&banditBy(p);
  if(b&&t&&performance.now()-(voiceAt.get(id)??-9e3)>500){const f=id===net.id?me.face:p.tf??p.face??0,looks=Math.cos(Math.atan2(b.x-p.x,b.z-p.z)-f)>.3;if((looks||Math.hypot(b.x-p.x,b.z-p.z)<3)&&(threatOf(t)||!b.hu||[REB,HELD].some(R=>Object.values(R).some(r=>(r[1]||r).test(t))))&&toBandit(id,t)){voiceAt.set(id,performance.now());return true}}return heardVoice0(id,s)};
const sayOptions0=sayOptions;sayOptions=function(id){const p=everyone().find(q=>q.id===id),b=p&&!p.st&&banditBy(p),aim=b&&g.t-(b.ptd?.get(id)??-99)<9,z=b&&hearsW(p);if(!b||!b.hu&&(!aim||!p.w)||z&&!aim&&Math.hypot(z.x-p.x,z.z-p.z)<Math.hypot(b.x-p.x,b.z-p.z))return sayOptions0(id);
  const q=k=>['bd:'+k,ASKB[k]];return{i:b.id,n:nameB(b),L:!b.hu?['hands','arms','kneel'].map(k=>['bd:'+k,DEMAND[k][0]]):[...b.gv?[]:[q('loot')],...b.told?[]:[q('info')],...b.called||!fightersB(b.cp).length?[]:[q('call')],...b.hu===3||b.hp<TYPES[b.t].hp*.6?[['give:band','Hold still. I have a bandage']]:[],...b.hu===3?[]:[q(b.hu===1?'kneel':'hands'),q('free')]]}};
const gotGift0=gotGift;gotGift=function(id,kind,i){const z=zeds.get(i);if(!z||!campB(z))return gotGift0(id,kind,i);const p=everyone().find(q=>q.id===id);if(kind!=='band'||!z.hu||z.hu===4||z.st===3||!p||Math.hypot(p.x-z.x,p.z-z.z)>14)return;
  fameAdd(nameOf(id),.5);z.idle=0;z.bold=false;z.tough=0;z.bl=g.t+60;laterB(2.5,()=>{if(z.st===3)return;z.hp=Math.max(z.hp,TYPES[z.t].hp*.6);z.wd=0;z.ld={};z.rd=0;if(z.hu===3)z.hu=2;sayB(z,one(BS.saved))})};

// ---- on every machine ----
let capTip='',capTipT=0;const talkHint0=talkHint;talkHint=function(){const h=talkHint0();if(h||me.st||me.car>=0||!chatIn.hidden)return h;const now=performance.now();if(now<capTipT)return capTip;capTipT=now+200;capTip='';const B=[...zeds.values()].filter(z=>campB2(z)&&z.st!==3&&z.hu!==4&&Math.hypot(z.x-me.x,z.z-me.z)<24);if(!B.length)return'';
  if(B.some(z=>z.hu&&Math.hypot(z.x-me.x,z.z-me.z)<6))capTip='Enter: talk to the bandit';else if(me.w&&aimedAt(me,B.filter(z=>!z.hu)))capTip='Enter: tell them to give up';return capTip};
setTimeout(()=>Object.assign(GF,{giveIn,rearm,runB,oddsB,orderB,captiveTalk,banditBy,campsB,fightersB,BS}),0);
