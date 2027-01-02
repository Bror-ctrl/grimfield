// ---------- searching people who gave up, and tying their hands ----------
// Included after yield.js. F at somebody with their hands up or on their knees: search them (their pockets open like a body's), or tie them up with a rope.
// z.tied is the truth on the host; z.hu is what everybody sees: 5 tied up on their knees, 6 being tied (turned round, the hands go behind the back). Nothing else may set a tied person free.
// {k:'tie',i,a}: 'turn' somebody starts, 'tie' done, 'cut' cut loose, 'srch' searched.
Object.assign(ITEMS,{rope:{n:'rope',max:3,val:8,t:'Ties the hands of somebody who has given up. Stand close to them.'}});
RECIPES.splice(-1,0,{k:'rope',n:1,need:{cloth:3}});
for(const[k,w]of[['trunk',.8],['crate',.5],['woodbox',.6],['locker',.35],['town',.22]])FIND[k]?.push(['rope',1,w]);
const ropeLoop=(b,x,y,z,R,r,rx,ry,c,sx=1)=>b.add(new THREE.TorusGeometry(R,r,5,16),mat4(x,y,z,sx,1,1,ry,rx,0),c);
MORE_MODELS.rope=b=>{for(let i=0;i<5;i++)ropeLoop(b,(i%2)*.006,-.045+i*.021,(i%3)*.005,.115-(i%2)*.008,.0125,Math.PI/2,0,i%2?'#b89a68':'#a88a58');b.cyl(.115,0,0,.02,.02,.125,'#8d7146',7);b.cyl(.15,-.055,.05,.011,.011,.1,'#b89a68',6,1,1.3);return b};
let ropeG=null;const ropeMesh=()=>ropeG??=(()=>{const b=new Build();for(const s of[-1,1])for(let i=0;i<3;i++)ropeLoop(b,s*.04,.012-i*.017,0,.044,.0085,Math.PI/2,0,i%2?'#b89a68':'#a88a58');b.box(0,-.004,.004,.05,.05,.03,'#9c7f4e');b.cyl(.012,-.07,.014,.007,.007,.1,'#b89a68',5);b.cyl(-.014,-.06,.014,.007,.007,.08,'#a88a58',5);return mesh(b)})();
Object.assign(GEST,{frisk:600,tying:600});
Object.assign(YS,{tight:['Not so tight!','Ow! My wrists!','Is this really necessary?','You don\'t have to do this'],untie:['Untie me. Please','My hands are going numb','You can\'t just leave me here','Hey! Is anybody there?'],eaten:['Untie me! They\'re coming!','No, no, no! Cut me loose! Please!'],loose:['Thank you. I can feel my fingers again','Finally. Thank you'],first:['With my hands tied? Cut me loose first'],save:['Hold still. I\'ll get you out of this','I\'ve got you. Quiet now'],free:['They\'re gone. And I\'m out of this rope']});
const tieSay=(z,s)=>{const w=z.cp>=100&&wanderOf(z);w?sayW(w,z,s):campB(z)&&sayB(z,s)};

// ---- the host ----
function untie(z,hu){z.tied=0;z.hu=hu;z.lone=0}
function tieEvent(e,by){const z=zeds.get(e.i),p=surP(by);if(!z||z.st===3||!p||distW(z,p)>3.4||!TYPES[z.t].gun)return e.a==='tie'&&ropeBack(by);const w=z.cp>=100?wanderOf(z):null;if(w?.home)return;const give_=z.hu===1||z.hu===2||z.hu===6;
  if(e.a==='turn'){if(z.tied||!give_)return;if(w?.point)yieldTo(w,by);z.hu=6;z.t6=g.t+4;z.tby=by;if(w)w.talk=g.t;else z.idle=z.turned=0;return}
  if(e.a==='tie'){if(z.tied||!give_)return ropeBack(by);z.tied=1;z.hu=5;z.tby=by;z.lone=0;if(w)layDown(w,z,1.1);z.sayT=g.t+rand(20,40);z.bold=false;if(w){w.talk=g.t;if(robbable(w)&&!w.cap?.foe){trust(w,by,-3);fameAdd(nameOf(by),-.8)}}laterB(.5,()=>{if(z.tied&&z.st!==3)tieSay(z,one(YS.tight))});return}
  if(e.a==='cut'){if(!z.tied)return;const held=w?w.go==='held':true;untie(z,held?2:0);ropeBack(by);if(w){w.talk=g.t;trust(w,by,.5)}else z.idle=0;laterB(.4,()=>{if(z.st!==3)tieSay(z,one(YS.loose))});return}
  if(e.a==='srch'&&w&&(give_||z.tied)){const c=ctx(w,z,by);w.talk=g.t;if(c)takenFrom(c)}}
const ropeBack=by=>by===net.id?receive({k:'rope',n:1},true):net.event({k:'got',it:{k:'rope',n:1}},by);
const askTie=e=>{e.k='tie';net.host?tieEvent(e,net.id):net.event(e)};
{const was=net.on.event;net.on.event=(from,e)=>{if(e?.k!=='tie')return was(from,e);if(net.host&&mode!=='menu')tieEvent(e,from)}}
// what is in the pockets of somebody alive: rolled once, and what is left is on the body later
{const was=hostLook;hostLook=function(id,by){if(typeof id==='string'&&id[0]==='z'){const n=numOf(id),z=zeds.get(n);if(z&&z.st!==3&&z.hu&&z.hu!==4&&TYPES[z.t].gun&&!bodyL.has(n)){const L=(z.gv?[]:z.cp>=100?wanderLoot(z,1):banditLoot(z)).filter(it=>it&&okItem(it));z.gv=1;if(z.cp>=100)z.t=UN;const m=z.cp>=100&&memOf(z);if(m)m.gv=g.t+900;bodyL.set(n,L);dirtyL.add(id);return}}was(id,by)}}
// killing them like that is remembered
{const was=hitZed;hitZed=function(i,d,kx,kz,by,...a){const z=zeds.get(i),t=z?.tied&&z.st!==3;was(i,d,kx,kz,by,...a);if(t&&z.st===3&&by!=='zed'&&by!=='bandit'){fameAdd(nameOf(by),-1);if(camps[z.cp])camps[z.cp].cruel=1}}}
// every step for somebody who is tied. They can only wait, call, or work at the knot when nobody is there
function tiedStep(z,w,dt,up){const yaw=z.yaw;if(z.shot&&w)helpless(z,w,dt,up);if(z.shot){z.shot=0;if(up.some(p=>p.id===z.tg)){fameAdd(nameOf(z.tg),-.6);const c=camps[z.cp];if(c)c.cruel=1}}if(z.st===3)return;
  const e=Math.exp(-7*dt);z.kx*=e;z.kz*=e;z.stg=Math.max(0,z.stg-dt);z.v=0;z.al=0;z.sees=false;z.st=0;z.tg=null;z.hu=5;z.yaw=yaw;z.y=standAt(z.x,z.z,z.y);
  if((z.tk=(z.tk||0)-dt)>0)return;z.tk=.5;const near=Math.min(99,...everyone().filter(p=>!p.st).map(p=>distW(p,z)));if(w&&near<12)w.talk=Math.max(w.talk,g.t-3);
  if(deadR(z.x,z.z,11)){if(!(z.cryT>g.t)){z.cryT=g.t+rand(5,9);tieSay(z,one(YS.eaten))}}else if(g.t>z.sayT){z.sayT=g.t+rand(28,55);if(near<16)tieSay(z,one(YS.untie))}
  z.lone=near>22?(z.lone||0)+.5:Math.max(0,(z.lone||0)-.25);if(z.lone>150){tieSay(z,one(YS.free));if(w){untie(z,0);if(livingW(w).every(q=>!q.tied)){w.cap=null;if(w.go==='held')w.go='walk'}}else{untie(z,2);if(!rearm(z))runB(z)}}}
// someone who was with them cuts them loose, when nobody holds them at gunpoint any more
function tieRescue(z,D,X,dt){const d=distW(z,D);z.al=0;z.mv=0;if(d>1.15){z.st=1;z.cutT=0;walkTo(z,D.x,D.z,d>6?4.2:2.4,dt);return true}z.st=0;z.yaw=turn(z.yaw,Math.atan2(D.x-z.x,D.z-z.z),dt*6);if(!z.cutT){z.cutT=0;gestW(z,'tying');tieSay(z,one(YS.save))}if((z.cutT+=dt)>3){z.cutT=0;gestW(z,'');untie(D,X.mem?0:2);if(!X.mem&&!rearm(D))runB(D)}return true}
const beingTied=(z,was,dt)=>{const y=z.yaw,p=surP(z.tby);was();if(z.st===3)return;if(!z.hu||z.hu===4)return;z.hu=6;if(g.t>z.t6||!p){z.hu=2;return}z.yaw=turn(y,Math.atan2(z.x-p.x,z.z-p.z),dt*6)};
{const was=simBandit;simBandit=function(z,T,dt,up){const c=camps[z.cp];if(c&&z.tied&&z.hu!==3)return tiedStep(z,null,dt,up);if(c&&z.hu===6)return beingTied(z,()=>was(z,T,dt,up),dt);
  if(c&&!z.hu&&!z.al&&!z.shot&&!c.sur&&z.t!==BOSS){const D=campsB().find(q=>q.tied&&q.cp===z.cp&&distW(q,z)<32);if(D&&campsB().filter(q=>q.cp===z.cp&&!q.hu).sort((a,b)=>distW(a,D)-distW(b,D))[0]===z&&!up.some(p=>distW(p,D)<9&&seeP(z.x,z.y+1.6,z.z,p)))return void tieRescue(z,D,c,dt)}was(z,T,dt,up)}}
{const was=simPerson;simPerson=function(z,T,dt,up){const w=wanderOf(z);if(w&&!w.home&&z.tied&&z.hu!==3)return tiedStep(z,w,dt,up);if(w&&!w.home&&z.hu===6)return beingTied(z,()=>was(z,T,dt,up),dt);
  if(w&&!w.home&&!z.hu&&!w.sur&&!w.war&&w.go!=='held'&&!w.feud&&!z.shot&&!rides(z)&&!deadR(z.x,z.z,9)){const L=livingW(w),D=L.find(q=>q.tied);if(D&&distW(D,z)<70&&L.filter(q=>!q.hu).sort((a,b)=>distW(a,D)-distW(b,D))[0]===z){tieRescue(z,D,w,dt);z.y=standAt(z.x,z.z,z.y);return}}was(z,T,dt,up)}}
// nobody slips away while they are all tied
{const was=letGo;letGo=function(w,how){const A=ableW(livingW(w)),T=A.filter(z=>z.tied);if(how==='slip'&&T.length&&T.length===A.length){const p=surP(w.cap?.id);if(w.cap&&p&&distW(p,A[0])<90){w.cap.idle=0;return}}was(w,how);for(const z of T){z.hu=5;z.st=0}}}
{const was=giveIn;giveIn=function(z,...a){z.tied=0;was(z,...a)}}
{const was=captiveTalk;captiveTalk=function(p,z,k,s){if(z.tied){const q=k||threatOf(s)||Object.keys(HELD).find(k=>HELD[k][1].test(s));if(['free','hands','kneel'].includes(q)){z.idle=0;return sayB(z,one(YS.first))}}was(p,z,k,s)}}
{const was=sayOptions;sayOptions=function(id){const r=was(id),z=r&&zeds.get(r.i);if(z?.tied&&campB(z))r.L=r.L.filter(o=>!/^bd:(free|hands|kneel)$/.test(o[0]));return r}}

// ---- what I can do with them ----
ACTK.splice(ACTK.indexOf('jon'),0,'capt');let capJ=null;const CAPT={search:2.3,tie:3,cut:1.8},capN=z=>campB2(z)?'the bandit':whoIs(z.k).n;
{const was=buildNear;buildNear=function(){was();near.capt=near.cact=null;if(me.st||me.car>=0||me.rd||me.sur||me.pu||near.mate)return;let b=null,bd=1.75;for(const z of zeds.values()){if(!z.hu||z.hu===3||z.hu===4||z.st===3||z.cp===RCP||Math.abs(z.y-me.y)>1.5)continue;const d=Math.hypot(z.x-me.x,z.z-me.z);if(d<bd&&!walled(me.x,me.z,z.x,z.z)){bd=d;b=z}}
  if(!b)return;const A=b.hu===5?['search','cut']:['search'];if(b.hu!==5&&count('rope'))A.unshift('tie');if(capJ?.z===b&&!A.includes(capJ.k))A.unshift(capJ.k);for(const k of A)act1('capt',b.id+k,bd,{capt:b,cact:k},b.x,b.y+1.1,b.z);near.capt=b;near.cact=A[0]}}
{const was=wildTip;wildTip=function(){const z=near.capt;if(capJ)return{search:'Searching ',tie:'Tying the hands ',cut:'Untying '}[capJ.k]+Math.min(100,Math.round(capJ.t/CAPT[capJ.k]*100))+'%';if(!z||near.mate||near.aid)return was();
  return'Hold F to '+{search:'search ',tie:'tie up ',cut:'cut loose '}[near.cact]+capN(z)}}
{const was=wildKey;wildKey=function(){return was()||!!near.capt}}
const capStop=()=>{if(!capJ)return;capJ=null;me.skin=false;tendOff('frisk','tying')};
{const was=wildHold;wildHold=function(dt,on){was(dt,on);const z=near.capt,k=near.cact;if(!z||!on('KeyF')||ui||me.hurt>.9||fire||me.aim)return capStop();
  if(!capJ||capJ.z!==z||capJ.k!==k){capStop();if(k==='tie'&&!count('rope'))return;capJ={z,k,t:0};gesture(k==='search'?'frisk':'tying');sfx(k==='search'?'search':'wear');stepTo(z.x,z.z,k==='search'?z.hu===1?.66:.74:.8,.5);if(k==='tie')askTie({i:z.id,a:'turn'});if(k==='search')lootReady('z'+z.id)}
  me.skin=true;me.face=turn(me.face,Math.atan2(z.x-me.x,z.z-me.z),dt*10);const J=capJ;J.t+=dt;if(k==='search'&&J.t>.9&&!J.s){J.s=1;sfx('wear')}if(k!=='search'&&J.t>1.4&&!J.s){J.s=1;sfx('wear')}
  if(J.t<CAPT[k]||k==='search'&&!lootReady('z'+z.id))return;keys.delete('KeyF');capStop();
  if(k==='tie'){lose('rope',1);askTie({i:z.id,a:'tie'});log('You tied their hands')}else if(k==='cut')askTie({i:z.id,a:'cut'});
  else{askTie({i:z.id,a:'srch'});const id='z'+z.id,n=cap1(campB2(z)?'bandit':whoIs(z.k).n);if(!lootList(id)?.length)return log('Nothing left in their pockets');openBag({n,id,get items(){return lootList(id)||[]}})}}}

// ---- how it looks ----
const capNear=m=>{const L=[];for(const z of zeds.values())if(z.st!==3&&(z.hu===1||z.hu===2||z.hu>4)){const q=models.get(z.id);if(q&&q!==m)L.push({x:z.x,z:z.z,m:q,low:z.hu!==1})}for(const q of bodies2())if(q!==m&&q.suw>.5)L.push({x:q.g.position.x,z:q.g.position.z,m:q,low:q.suh===2});return nearer(m,L,2)};
{const was=gesturePose;gesturePose=function(m,k,p,t,v){if(k!=='frisk'&&k!=='tying')return was(m,k,p,t,v);hideArms(m);const P=capNear(m),s=p*600,w=k==='tying'?ease(.35,.95,s):ease(0,.45,s),low=P?.low??true;if(v<.6&&low){onKnee(m,w,k==='tying'?.42:.2);if(k==='tying'){m.LL.rotation.z+=.5*w;m.LLk.rotation.z-=.42*w}}else{m.up.rotation.x+=.18*w;m.head.rotation.x+=.14*w}
  const to=(S,x,y,z)=>{const q=P?partSees(m,P.m.up,x,y,z):V(S==='R'?-.1:.1,.1,.45);withArm(m,S,w,()=>hand(m,S,q))};
  if(k==='tying'){const a=t*5,pull=Math.max(0,Math.sin(t*2.4));to('R',.07+Math.cos(a)*.035+.05*pull,-.1+Math.sin(a)*.04,-.33-.05*pull);to('L',-.07-.05*pull,-.1,-.33-.04*pull);m.head.rotation.x+=.18*w;return}
  // pats down one side, then the other, and looks into the pockets
  const f=P?Math.sign(partSees(P.m,m.hips,0,0,0).z)||1:1,c=s%2.4/2.4,y=lerp(.34,-.16,c<.5?c*2:2-c*2),j=Math.sin(s*9)*.018;to('R',-.19*f+j*f,y,.15*f);to('L',.19*f+j*f,lerp(.3,-.16,(c*2+.6)%1),.15*f);m.head.rotation.x+=.16*w;m.head.rotation.y+=Math.sin(s*2.6)*.14*w}}
{const was=handsPose;handsPose=function(m,z,dt){const h=z.hu|0,on=h>4;if(on)was(m,Object.create(z,{hu:{value:2}}),dt);else was(m,z,dt);
  m.tiw=clamp((m.tiw||0)+(on?dt*(h===5?2.2:1.3):-dt*3),0,1);const t=performance.now()/1000+z.id;if(m.cp?.['tierope'])m.cp.tierope.visible=false;
  if(m.tiw>0){const k=m.tiw*m.tiw*(3-2*m.tiw),pull=h===5?Math.pow(Math.max(0,Math.sin(t*.9)),6):0,tw=Math.sin(t*11)*.012*pull;
    // round the sides and down behind the back, not through the body
    for(const[S,x]of[['R',-1],['L',1]]){const A=V(x*.25,-.06,.1),B=V(x*.045+tw,-.13,-.215);withArm(m,S,Math.min(1,k*4),()=>{const q=k<.5?A.clone().lerp(A,1):A.clone().lerp(B,(k-.5)*2);reach(m,S,q,x*.85,.1,-.55);m[S+'h'].rotation.set(.1,x*.9,0)})}
    m.up.rotation.x+=(.07+.06*pull)*k;m.up.rotation.y+=Math.sin(t*5)*.05*pull*k;m.head.rotation.x+=(.16-.3*pull)*k;
    if(h===5||m.tiw>.85){const R=prop(m,'tierope','tierope',1,ropeMesh());R.position.copy(V(0,0,0).applyMatrix4(wristAt(m,'R'))).add(V(0,0,0).applyMatrix4(wristAt(m,'L'))).multiplyScalar(.5);R.rotation.set(.2,0,0)}
    onGround(m)}
  if(h===1||h===2||on){const f=friskBy(m);if(f)shaken(m,f,t,1)}}}
setTimeout(()=>Object.assign(GF,{hitZed,tieEvent,askTie,untie,tiedStep,lootList,bodyL,capNear,get capJ(){return capJ},buildNear:()=>buildNear()}),0);
