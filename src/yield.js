// ---------- putting your own hands up: J. C kneels. Bandits and hostile survivors may take your things instead of your life ----------
// Included after pushcar.js. me.sur: 0 no, 1 hands up, 2 on my knees; the same for friends (mates.sur), and suOf(id) for both.
// The host decides. A camp or a group that accepts gets .sur={id,st,t,by}: 'aim' they want you on your knees, 'walk' one comes over, 'take' goes through your things, 'go' you may leave,
// 'away' (groups) they leave. While it is set, surMove() runs its people instead of their own heads. What they took is in .swag and falls out of their bags when one of them dies.
const suOf=id=>(id===net.id?me.sur:mates.get(id)?.sur)|0,busyPace=()=>me.sur===2?0:me.sur?keys.has('ShiftLeft')?.27:.45:1;
me.sur=0;
function surBegin(){if(me.st||me.car>=0||me.lad||me.kd||me.bed||me.fi||rdBusy()||me.rv||carBusy())return;if(me.pu)pushStop();stopEmote();if(me.bino)lookFar(false);me.w&&swap(0);me.use=null;me.heal=0;me.fill=null;me.aim=me.ads=false;me.cr=0;me.cv=null;me.sur=1;sfx('wear')}
const surEnd=()=>{if(me.sur){me.sur=0;me.cr=0;sfx('wear')}};
addEventListener('keydown',e=>{if(e.code!=='KeyJ'||e.repeat||!playing||ui||mode==='menu'||me.car>=0||typing(e)||e.ctrlKey||e.metaKey||e.altKey)return;me.sur?surEnd():surBegin()});
{const was=simMe;simMe=function(dt){if(me.sur){if(me.cr){me.cr=0;me.sur=me.sur===2?1:2;sfx('wear')}if(me.w||fire||me.aim||me.st||me.car>=0||me.re||me.use||me.heal||me.kd||me.lad||me.fi||me.bed||searching||me.rv||me.rd)surEnd()}was(dt);if(me.sur)me.cv=null}}
{const was=shove;shove=function(...a){if(me.sur)surEnd();if(me.pu)pushStop();return was(...a)}}
{const was=wildTip;wildTip=function(){return me.sur&&!ACTK.some(k=>near[k])?(me.sur===2?'On your knees. C: stand up. ':'Hands up. C: kneel. ')+'J: take them down':was()}}

// ---- how it looks. Somebody going through your pockets shakes you about ----
function yieldPose(m,s,dt){const h=s.st||s.car>=0?0:s.sur|0;if(h&&m.suh!==h){m.suf=m.suh&&m.suw>.3?poseNow(m):null;m.suh=h;if(m.suf)m.suw=0}m.suw=clamp((m.suw||0)+(h?dt*3.2:-dt*3.4),0,1);if(!m.suw){m.suh=0;return}
  const k=m.suw*m.suw*(3-2*m.suw),t=performance.now()/1000,now=poseNow(m),base=m.suf||now;hideArms(m);hitMix(m,base,m.suh===2?ONKNEES:{...now,...UPARMS},k,true);if(m.suh===2){m.hips.rotation.y*=1-k;m.hips.rotation.z*=1-k}
  for(const S of'RL')m[S+'h'].quaternion.slerp(_q2.set(0,0,0,1),k);m.up.rotation.x+=Math.sin(t*2)*.012*k;const f=friskBy(m);if(f)shaken(m,f,t,k);if(m.suh===2)onGround(m)}
// who is searching the one with model m, and how long they have been at it
function friskBy(m){const p=m.g.position,hit=(q,g,gt)=>g==='frisk'&&Math.hypot(q.g.position.x-p.x,q.g.position.z-p.z)<1.7&&q!==m;for(const q of bodies2())if(hit(q,q.a.g))return q;for(const z of zeds.values())if(z.gk==='frisk'){const q=models.get(z.id);if(q&&hit(q,z.gk))return q}return null}
function shaken(m,q,t,k){const s=Math.sin(t*5.2);m.up.rotation.y+=s*.1*k;m.up.rotation.z+=Math.cos(t*4.1)*.035*k;m.head.rotation.y-=s*.16*k;m.head.rotation.x-=.1*k;m.hips.position.x+=s*.012*k}

// ---- what they say ----
const YS={knees:['On your knees! Now!','Down! On your knees! Hands where I can see them!','Nobody has to die here. Get on your knees'],again:['I said on your knees!','Down! Last time I ask!'],stay:['Don\'t move. Don\'t even breathe','Cover me. I\'ll see what we\'ve got','Stay just like that'],
  took:['That\'s a nice haul. Now get lost','Pleasure doing business. Now run','We\'ll look after this for you. Go!'],none:['Nothing? You carry nothing? Get out of here','Look at this one. Not worth a bullet. Go!'],keep:['You can keep the food. We\'re not animals'],go:['I said go!','Still here? Go! Before I change my mind'],
  trick:['It\'s a trick!','Bad idea!','Wrong move!'],no:['Too late for that!','We don\'t take prisoners!','Should have thought of that before!'],cruel:['You shot one of ours with their hands up. No!'],ok:['Hey, easy. You can put your hands down','Relax. Nobody here wants to hurt you','Alright, alright. We\'re not like that'],friend:['What are you doing? It\'s us','Ha. Put your hands down, you look silly']};
const surSay=(X,z,s)=>{if(z)X.mem?sayW(X,z,s):sayB(z,s)},surL=X=>X.mem?ableW(livingW(X)).filter(z=>!z.hu):fightersB(camps.indexOf(X)),surX=z=>z.cp>=100?wanderOf(z):camps[z.cp];
const surP=id=>everyone().find(p=>p.id===id);
// ---- will they? ----
function surAsk(X,L,p){const w=X.mem?X:null,f=famous(nameOf(p.id));let v=.84;if(w){v-=natW(w)==='bold'?.12:0;if(w.war&&w.mem.some(m=>m.dead))v-=.3}else{v-=(X.cruel?.6:0)+(L.some(z=>z.t===BOSS)?.1:0)+(X.dead?.length?.12:0)}return Math.random()<clamp(v+Math.min(0,f)*.03,.08,.95)}
function surStart(X,L,p){const near=L.slice().sort((a,b)=>(a.t===BOSS)-(b.t===BOSS)||distW(a,p)-distW(b,p))[0];if(X.mem){X.war=null;endW(X);X.go='walk';X.who=null;X.q=[];X.ask=X.point=null;X.hold=0;X.hurt=0;X.panic=0}
  for(const z of L){z.al=0;z.tg=null;z.sees=false;z.react=0;z.m='post';z.go=z.path=null;z.shot=0;if(z.gk||z.ju>performance.now())(X.mem?doW(z,''):gestW(z,''))}X.sur={id:p.id,st:'aim',t:0,low:0,by:near.id};surSay(X,near,one(suOf(p.id)===2?YS.stay:YS.knees))}
// back to shooting
function surBreak(X,L,p,line){const S=X.sur;X.sur=null;(X.surNo??=new Map()).set(S.id,g.t+45);for(const z of L)if(z.gk)gestW(z,'');if(line&&L[0])surSay(X,L[0],one(line));if(!p||p.st)return;
  if(X.mem){if(X.mood==='foe')strikeW(X,L,p);else anger(X,p.id,'',.3)}else if(L[0]){wakeB(L[0],p);for(const z of L)z.react=Math.min(z.react||.4,.5)}}
const surClock=new Map(),surMet=new Map();let surT=0;
function surTick(st,up){
  for(const p of up){const k=suOf(p.id);surClock.set(p.id,k?(surClock.get(p.id)||0)+st:0);if(!k){surMet.delete(p.id);continue}if(surClock.get(p.id)<.8)continue;
    const met=surMet.get(p.id)||surMet.set(p.id,new Set()).get(p.id),sees=L=>L.some(z=>distW(z,p)<46&&seeP(z.x,z.y+1.6,z.z,p)>0);
    camps.forEach((c,ci)=>{if(!c.out||c.sur||c.surNo?.get(p.id)>g.t)return;const L=fightersB(ci);if(!L.length||!sees(L))return;
      if(surAsk(c,L,p))surStart(c,L,p);else{(c.surNo??=new Map()).set(p.id,g.t+25);surSay(c,L[0],one(c.cruel?YS.cruel:YS.no))}});
    for(const w of wander){if(w.sur||w.home||w.feud||inEv(w)||w.go==='held'||w.surNo?.get(p.id)>g.t)continue;const L=ableW(livingW(w)).filter(z=>!z.hu&&!rides(z));if(!L.length||!sees(L))continue;
      const foe=w.mood==='foe'||w.go==='rob'||w.fake&&!w.team;if(foe){if(surAsk(w,L,p))surStart(w,L,p);else{(w.surNo??=new Map()).set(p.id,g.t+25);surSay(w,L[0],one(YS.no));if(w.mood==='foe'&&!w.war)strikeW(w,L,p)}continue}
      if(met.has(w)||distW(L[0],p)>34)continue;met.add(w);const K=knowOf(w,p.id),pal=w.team?.id===p.id||K.v>=6;
      // those who were on their guard calm down: a hand in the air is as good as a wave
      if(!pal){if(w.go==='guard'||w.W)sawEmote(p,p.id,'em_wave');trust(w,p.id,w.go==='guard'||w.W?.st==='shoo'?1.4:.4)}soonW(w,.9,L[0],one(pal?YS.friend:YS.ok),()=>{if(!pal)gestW(L[0],'em_thumb')})}}
  for(const X of[...camps,...wander])if(X.sur)surStep(X,st)}
function surStep(X,st){const S=X.sur,L=surL(X),p=surP(S.id);if(!L.length){X.sur=null;return}S.t+=st;let z=L.find(q=>q.id===S.by);if(!z){z=L[0];S.by=z.id;if(S.st==='walk'||S.st==='take')S.st='walk'}
  const d=p?distW(z,p):99,next=s=>{S.st=s;S.t=0};if(!p||p.st||p.safe||p.car>=0&&S.st!=='go'&&S.st!=='away'||Math.min(...L.map(q=>distW(q,p)))>70){X.sur=null;if(X.mem&&p?.st)leaveW(X,300);for(const q of L)if(q.gk==='frisk')gestW(q,'');return}
  const hitMe=S.hit===S.id;
  if(S.st==='aim'||S.st==='walk'||S.st==='take'){S.low=suOf(S.id)?0:S.low+st;if(hitMe||p.w||S.low>.7)return surBreak(X,L,p,YS.trick)}
  else if(hitMe||gunOut(realP(p.id)||p)&&aimedAt(p,L))return surBreak(X,L,p,YS.trick);
  if(S.st==='aim'){if(suOf(S.id)===2?S.t>1.3:S.t>10){surSay(X,z,one(YS.stay));next('walk')}else if(S.t>4.5&&!S.again){S.again=1;surSay(X,z,one(YS.again))}}
  else if(S.st==='walk'){if(d<.92){next('take');gestW(z,'frisk')}else if(S.t>26)next('go')}
  else if(S.st==='take'){if(d>2.4)next('walk');else if(S.t>1.9&&!S.asked){S.asked=1;S.id===net.id?surPay(X,surGive()):net.event({k:'surt',c:X.mem?100+wander.indexOf(X):camps.indexOf(X)},S.id)}else if(S.t>3.5){gestW(z,'');const n=S.got||0;surSay(X,z,one(n?YS.took:YS.none));if(n&&S.food)(X.mem?soonW(X,1.8,z,YS.keep[0]):laterB(1.8,()=>sayB(z,YS.keep[0])));next(X.mem?'away':'go')}}
  else if(S.st==='go'){const near=Math.min(...L.map(q=>distW(q,p)));if(S.t>14&&near<14&&!S.said){S.said=1;surSay(X,z,one(YS.go))}if(near>44||S.t>34){X.sur=null;if(S.t>34&&near<30)wakeB(z,p);else (X.surNo??=new Map()).delete(S.id)}}
  else if(S.st==='away'&&(S.t>45||S.t>12&&Math.min(...L.map(q=>distW(q,p)))>58)){X.sur=null;X.coolTo=g.t+300;X.path=[];X.rest=0;X.w_=0;for(const q of L){q.al=0;q.tg=null}}}
// one of them, every step. False: their own head takes over
function surMove(z,X,dt){const S=X.sur,p=surP(S.id);if(z.shot)S.hit=z.tg;if(!p||z.hu||rides(z)||isDown(z)||z.shot||deadR(z.x,z.z,9))return false;const e=Math.exp(-7*dt);z.kx*=e;z.kz*=e;z.x+=z.kx*dt*.4;z.z+=z.kz*dt*.4;z.stg=Math.max(0,z.stg-dt);z.v=0;z.al=0;z.tg=null;z.sees=false;z.st=4;
  const a=Math.atan2(p.x-z.x,p.z-z.z),d=distW(z,p),by=z.id===S.by;
  if(by&&S.st==='walk'&&d>.84){z.st=1;walkTo(z,p.x,p.z,d>6?2.9:Math.min(1.7,(d-.78)*4+.3),dt)}
  else if(by&&S.st==='take'){z.st=0;z.yaw=turn(z.yaw,a,dt*7);z.mv=0}
  else if(by&&S.st==='go'&&d<5){z.st=1;walkTo(z,z.x-Math.sin(a)*3,z.z-Math.cos(a)*3,1.5,dt,a)}
  else if(S.st==='away'){if(!z.sg||Math.hypot(z.sg[0]-z.x,z.sg[1]-z.z)<2.5||g.t>z.sgT){z.sgT=g.t+9;z.sg=null;for(let i=0;i<16;i++){const b=a+Math.PI+rand(-.16,.16)*i,q=rand(16,26),x=z.x+Math.sin(b)*q,y=z.z+Math.cos(b)*q;if(inFree(x,y)&&!deepWater(x,y)){z.sg=[x,y];break}}}z.st=1;if(z.sg)walkTo(z,z.sg[0],z.sg[1],d<12?3.2:4.4,dt);else z.st=0}
  else{z.yaw=turn(z.yaw,a,dt*6);if(S.st==='go'&&S.t>5)z.st=0;
    // not in a heap, and not behind the one who walks up
    if(!by&&d<4){z.st=1;walkTo(z,z.x-Math.sin(a)*3,z.z-Math.cos(a)*3,1.3,dt,a);z.st=4}}
  z.y=standAt(z.x,z.z,z.y);return true}
{const was=simBandit;simBandit=function(z,T,dt,up){const c=camps[z.cp];if(c?.sur&&surMove(z,c,dt))return;was(z,T,dt,c?.sur&&!z.shot?up.filter(p=>p.id!==c.sur.id):up)}}
{const was=simPerson;simPerson=function(z,T,dt,up){const w=wanderOf(z);if(w?.sur&&!z.hu&&surMove(z,w,dt))return;was(z,T,dt,w?.sur&&!z.shot?up.filter(p=>p.id!==w.sur.id):up)}}
{const was=witTick;witTick=function(w,...a){return w.sur?true:was(w,...a)}}
{const was=pointW;pointW=function(w,...a){if(!w.sur)was(w,...a)}}
{const was=simWander;simWander=function(dt,pl,up){was(dt,pl,up);surT+=dt;if(surT>=.25){surTick(surT,up);surT=0}}}

// ---- what they take: guns, ammunition, parts, valuables, medicine, half of the food. One hand weapon, the clothes and the water stay ----
function surGive(){const out=[],own_=WEP.map((_,i)=>i).filter(i=>i&&me.have[i]),melee=own_.filter(i=>WEP[i].melee),keep=melee.includes(AXE)?AXE:melee[0];
  for(const i of own_)if(i!==keep){out.push({k:WPK[i],n:1,mag:me.mag[i],m:me.mods[i]});me.have[i]=0;me.mag[i]=0;me.mods[i]=0}
  let food=0,band=0;me.items=me.items.filter(it=>{const d=ITEMS[it.k];if(it.k==='band'){const n=Math.max(0,it.n-(band?0:1));band=1;if(n){out.push({...it,n});it.n-=n}return it.n>0}
    const take=d.am||d.mg||d.mod||d.thr||d.val>=20&&!d.wear&&!d.water||['coin','medkit','pills','pain','cig','vodka','amph','gold'].includes(it.k)||d.food>0&&food++%2===1;if(take)out.push({...it});return!take});
  bagDirty=true;if(out.length){const n=out.map(i=>itemName(i.k,i.n));log('They took '+(n.length>4?n.slice(0,3).join(', ')+' and '+(n.length-3)+' more things':n.join(', ')))}return out.slice(0,40)}
function surPay(X,L){const S=X?.sur;if(!S||!S.asked||S.got!==undefined)return;L=okItems(L,40);S.got=L.length;S.food=1;(X.swag??=[]).push(...L);if(X.swag.length>60)X.swag.splice(0,X.swag.length-60)}
const swagOf=(z,L)=>{const X=surX(z);if(X?.swag?.length){L=[...X.swag.splice(0),...L]}return L};
{const was=banditLoot;banditLoot=function(z){const L=was(z);return campB(z)?swagOf(z,L):L}}
{const was=wanderLoot;wanderLoot=function(z,b){const L=was(z,b);return wanderOf(z)?.home?L:swagOf(z,L)}}
{const was=net.on.event;net.on.event=(from,e)=>{if(e?.k!=='surt'&&e?.k!=='surg')return was(from,e);if(mode==='menu')return;if(e.k==='surt'){if(!net.host)net.event({k:'surg',c:e.c,L:surGive()})}else if(net.host){const X=e.c>=100?wander[(e.c|0)-100]:camps[e.c|0];if(X?.sur?.id===from)surPay(X,e.L)}}}
setTimeout(()=>Object.assign(GF,{suOf,surBegin,surEnd,surTick,surStart,surGive,camps,YS}),0);
