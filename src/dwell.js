// ---------- other survivors have a home and a day: they live in a house, sleep at night, cook, keep their things there and come back when they are hurt ----------
// Included after the files about survivors' wits. Only the host decides; everyone else sees people (z.st 7: asleep) and the list of lived-in houses (denSend).
// w.den: the house (a number in dwellings), saved with the group as `e`. w.gh {why}: on their way home. w.at {why,t}: at home now, and w.go is 'den' as long as nothing disturbs them.
// z.ch: what one of them is doing there {k,x,z,yaw,t,in}. Somebody at the door is handed over to the talking, warning and fighting of wits.js and people.js; afterwards they go on, or come home again.
Object.assign(WS,{
  home:['Home. Finally','Shoes off. ...No, shoes on. Always shoes on','Nobody\'s been here. Good','Same four walls. I love these walls'],home1:['Home. Finally','Still standing. Good house','Nobody\'s been here. Good'],
  dusk:['It\'s getting dark. Let\'s go home','We should get back before dark','Home. Before they wake up out here'],dusk1:['It\'s getting dark. I should go home','Time to get indoors'],
  wet:['I\'m soaked. Let\'s get under a roof','Home, before we catch something'],wet1:['I\'m soaked. I need a roof'],hurtH:['We\'re going home. You need to lie down','Home. Now. Before it gets worse'],hurtH1:['I need to get home and lie down'],full:['My bag is full. Let\'s take it home','That\'s enough for today. Home'],full1:['My bag is full. Time to go home'],shots:['Hear that? We\'re going home. Now','Shots. Not our problem. Home'],shots1:['Shots. I\'m going home','Not my fight. Home'],
  wake:['Morning. Anybody die?','I dreamed about bread','Up. Come on, up','Who took my blanket?'],night:['Night. Wake me if it\'s the end of the world','I\'ll take the first watch','Lights out'],
  cook:['It\'s hot. Come and get it','Food! Before it gets cold','Don\'t ask what it is. Eat'],
  ours:['This is our house. Stay out!','Somebody lives here! Find another one!','Not this house. Walk on!'],ours1:['This is my house. Stay out!','Somebody lives here! Find another one!','Not this house. Walk on!'],
  woke:['Who\'s there?!','Wake up! Somebody\'s in the house!','What was that?'],woke1:['Who\'s there?!','What was that?','Don\'t come any closer!'],
  guest:['Come in, come in. Shut the... well. Mind the step','You found us! Sit down','Look who it is. There\'s food, if you\'re hungry'],guest1:['Come in, come in. Mind the step','You found me! Sit down','Look who it is. There\'s food, if you\'re hungry'],
  gone:['Somebody\'s been in our things','Where\'s the food? There was food here!'],gone1:['Somebody\'s been in my things','Where\'s the food? There was food here!'],
  moving:['There\'s nothing left around here. Let\'s find another place','Time to move. New house, new luck'],moving1:['There\'s nothing left around here. I need another place']});
const say1=(w,L,k)=>{const z=one(L.filter(z=>!z.hu&&z.st!==7));if(z)sayW(w,z,one(L.length<2&&WS[k+'1']||WS[k]))};

// ---- the house ----
const denD=w=>w.den>=0?dwellings[w.den]:null,denH=w=>denD(w)?.home,inDen=(h,x,z,m=0)=>Math.abs(x-h.x)<h.w/2+m&&Math.abs(z-h.z)<h.d/2+m||inWing(h,x,z,m);
const frontOf=h=>h.ops.find(o=>o.k==='d'),doorStep=(h,d=2.2)=>{const o=frontOf(h);for(const k of[d,d+.8,d-.7,d+1.8])for(const l of[0,.7,-.7]){const x=o.x+o.nx*k+o.ax*l,z=o.z+o.nz*k+o.az*l;if(inFree(x,z)&&clearAt(x,z,.34))return[x,z]}return[o.x+o.nx*d,o.z+o.nz*d]};
// where they keep their things: a real cupboard, so whoever finds the house finds them
function stashOf(h){if(h.stash!==undefined)return h.stash;let b=-1,bs=1e9;boxes.forEach((q,i)=>{if(!q.fr||NOLOOT.has(q.k)||q.up||q.inn||!inDen(h,q.x,q.z)||(q.fr.y??0)>1.9)return;const s=({cupboard:0,wardrobe:1,fridge:2}[q.k]??4)+Math.hypot(q.x-h.x,q.z-h.z)*.05,p=s<bs&&atBox(h,q);if(p){bs=s;b=i;h.stashP=p}});return h.stash=b}
function atBox(h,b){for(const d of[.56,.65,.75,.9,1.05])for(const l of[0,.2,-.2]){const s=Math.sin(b.fr.ry),c=Math.cos(b.fr.ry),x=b.x+s*(b.fr.d/2+d)+c*l,z=b.z+c*(b.fr.d/2+d)-s*l;if(roomOf(h).has(Math.floor(x)+','+Math.floor(z))&&clearAt(x,z,.34)&&sight(x,1.5,z,b.x,1.5,b.z))return[x,z]}return null}
// room to lie down: [x,z,yaw], as many as there are, never in front of a door
function bedsOf(h){if(h.beds_)return h.beds_;const L=[],RM=dwellings.find(D=>D.home===h)?.rooms||[],free=(x,z)=>roomOf(h).has(Math.floor(x)+','+Math.floor(z))&&clearAt(x,z,.36);
  for(const k of roomOf(h)){const[a,c]=k.split(',').map(Number);for(const[u,v]of[[.5,.5],[0,0],[.5,0],[0,.5]])for(const r of[0,1]){const x=a+u,z=c+v,dx=r?0:1,dz=r?1:0;if(![-.72,-.36,0,.36,.72].every(t=>free(x+dx*t,z+dz*t)))continue;
      if(h.ops.some(o=>o.k==='d'&&Math.hypot(o.x-x,o.z-z)<2.1)||(dwellings.find(D=>D.home===h)?.doors||[]).some(o=>Math.hypot(o.x-x,o.z-z)<1.25))continue;L.push([x,z,r?0:-Math.PI/2,Math.min(...h.ops.filter(o=>o.k==='d').map(o=>Math.hypot(o.x-x,o.z-z)))+({bedroom:5,living:2,bath:-30}[RM.find(q=>x>q.r[0]&&x<q.r[1]&&z>q.r[2]&&z<q.r[3])?.k]||0)])}}
  L.sort((a,b)=>b[3]-a[3]);const R=[];for(const q of L){if(R.every(o=>Math.hypot(o[0]-q[0],o[1]-q[1])>(o[2]===q[2]?1.15:1.5)))R.push(q);if(R.length>3)break}return h.beds_=R}
// a dry, level place for a fire close to the door
function fireSpot(h){if(h.fireAt!==undefined)return h.fireAt;const o=frontOf(h);for(let r=3.4;r<8;r+=.5)for(const l of[1.6,-1.6,2.8,-2.8,4,-4,0]){const x=o.x+o.nx*r+o.ax*l,z=o.z+o.nz*r+o.az*l;if(inFree(x,z)&&clearAt(x,z,1)&&!roofAt(x,z)&&!onRoad(x,z)&&!deepWater(x,z)&&!h.ops.some(q=>q.k==='d'&&alongOf(q,x,z)<1.2&&sideOf(q,x,z)>0&&sideOf(q,x,z)<3.2)&&[0,1,2,3].filter(i=>{const a=i*1.57+.4;return inFree(x+Math.sin(a)*1.25,z+Math.cos(a)*1.25)&&clearAt(x+Math.sin(a)*1.25,z+Math.cos(a)*1.25,.34)}).length>2)return h.fireAt=[x,z]}return h.fireAt=null}
const denFire=h=>{const q=fireSpot(h);return q&&[...fires.values()].find(f=>Math.hypot(f.x-q[0],f.z-q[1])<1.2)};
const denFree=(i,w)=>{const D=dwellings[i],h=D?.home;return!!h&&!D.shop&&!D.loot&&!D.empty&&!D.flat&&h!==hm.h&&!inPost(h.x,h.z,14)&&!CAMPS.some(c=>Math.hypot(c.x-h.x,c.z-h.z)<70)&&!denKeep(h)&&!warNear(h.x,h.z)&&!wander.some(o=>o&&o!==w&&(o.den===i||o.tmp===i))};
// the places camps fight over (war.js)
function warNear(x,z){return[typeof WARP==='undefined'?null:WARP,typeof HAVEN==='undefined'?null:HAVEN].flat().some(p=>p&&Math.hypot(p.x-x,p.z-z)<60)}
// houses the story needs
const QKEEP=[...STASH.map(s=>[s[1],s[2]]),[BUNK.x,BUNK.z],[TRUCK.x,TRUCK.z],[JPOST.x,JPOST.z]],denKeep=h=>QKEEP.some(([x,z])=>Math.hypot(x-h.x,z-h.z)<16);
function pickDen(w,pl,near){let b=-1,bs=1e9;for(let i=0;i<dwellings.length;i++){const D=dwellings[i];if(i===w.den)continue;const d=Math.hypot(D.x-w.x,D.z-w.z);if(near&&d>near||!denFree(i,w))continue;const pd=nearD(pl,D.x,D.z),s=near?d+rand(0,30):Math.abs(d-170)*.5+rand(0,260)+(pd<150?500:0);if(s<bs&&roomOf(D.home).size>12&&stashOf(D.home)>=0&&bedsOf(D.home).length>=Math.min(2,w.mem.filter(m=>!m.dead).length)){bs=s;b=i}}return b}
const livesN=w=>w.mem.filter(m=>!m.dead).length,toDen=(w,x=w.x,z=w.z)=>{const h=denH(w);return h?Math.hypot(h.x-x,h.z-z):1e9};

// ---- why they go home, and why they stay there ----
const busyDen=w=>!!(w.home||w.team||w.feud||w.mi||w.ride||w.drv||w.war||w.W||inEv(w)||w.ev&&w.go==='ev'||!['walk','den'].includes(w.go));
const riseT=w=>7+(w.mem[0].k%7)*.35;      // every group has its own hours
function homeWhy(w,h){const hr=hourOf(g.t),d=w.at?0:toDen(w),walk=d/46,L=w.mem.filter(m=>!m.dead);      // 46 m in an hour: the day is only eight minutes long
  if(hr+walk>19.2||hr<riseT(w))return'dusk';if(L.some(m=>m.hp<(w.at?75:45)))return'hurtH';if(rainAt(g.t)>(w.at?.25:.5))return'wet';if((w.bag?.length||0)>8)return'full';return w.at&&g.t<w.at.t+(w.at.min||0)?'rest':null}
// send a group home. Also for other files: why is a name in WS, or ''
function goHome(w,why=''){const h=denH(w);if(!h||w.gh||w.at||busyDen(w))return false;w.gh={why,t:g.t};w.rest=0;w.seek=null;w.goal='';w.path=homePath(w);const L=livingW(w);if(L.length&&WS[why])say1(w,L,why);return true}
function homePath(w){const h=denH(w),e=doorStep(h),d=Math.hypot(w.x-e[0],w.z-e[1]);if(d<45)return[e];const P=[...wayTo(w.x,w.z,e[0],e[1]),e];      // not back to the road first when it lies behind them
  while(P.length>1&&Math.hypot(P[1][0]-w.x,P[1][1]-w.z)<Math.hypot(P[1][0]-P[0][0],P[1][1]-P[0][1])+9)P.shift();return P}
// on the way home nobody strolls or looks at houses: they walk briskly and stay together
function homeward(z,w,dt){const L=livingW(w),n=L.indexOf(z),A=L[0],[X,Z]=w.path[0];if(z.m!=='post'){z.m='post';z.path=null}z.ro=null;z.v=0;let x=X,y=Z,v=2.5;if(!n){if(L.some(o=>distW(o,A)>18))v=1.3}else{const a=Math.atan2(X-A.x,Z-A.z),b=2+n*1.5,s=(n%2?1:-1)*1.5;x=A.x-Math.sin(a)*b+Math.cos(a)*s;y=A.z-Math.cos(a)*b-Math.sin(a)*s;if(!inFree(x,y)){x=A.x;y=A.z}v=distW(z,A)>9?3.6:2.6}
  const d=Math.hypot(x-z.x,y-z.z);if(n&&d<(z.mv?.6:1.3)){z.mv=0;z.st=0;return}if(z.gk||z.ju>performance.now())doW(z,'');z.mv=1;z.st=1;walkTo(z,x,y,v,dt)}
const denSpot=w=>{const h=denH(w);return h?roomD(w,h,null):null};
// a free place inside to stand or sit
function roomD(w,h,z){const R=[...roomOf(h)],B=bedsOf(h),L=livingW(w);for(let i=0;i<44;i++){const[x,y]=one(R).split(',').map(v=>+v+.5);if(!clearAt(x,y,.44)||h.ops.some(o=>o.k==='d'&&Math.hypot(o.x-x,o.z-y)<1.3)||i<25&&B.slice(0,livesN(w)).some(b=>Math.hypot(b[0]-x,b[1]-y)<1)||L.some(q=>q!==z&&Math.hypot((q.ch?.x??q.x)-x,(q.ch?.z??q.z)-y)<1.1))continue;return[x,y]}return B[0]?[B[0][0],B[0][1]]:[h.x,h.z]}
function enterDen(w){const h=denH(w),L=livingW(w),why=w.gh?.why||'rest';w.gh=null;w.at={why,t:g.t,min:rand(30,60),put:1};w.path=[];w.goal='';w.seek=null;w.rest=1e12;w.restT=1e12;w.go='den';w.stay=1;if(!L.length){const p=roomD(w,h,null);w.x=p[0];w.z=p[1];putStash(w,null)}else{for(const z of L){z.ch=null;z.ro=null}if(hourOf(g.t)>7&&hourOf(g.t)<23)say1(w,L,'home')}denT=0}
function leaveDen(w,walk=true){if(!w.at)return;w.at=null;w.stay=0;denT=0;for(const z of livingW(w)){z.ch=null;if(z.st===7)z.st=0;if(z.gk||z.ju)doW(z,'')}if(!walk)return;w.rest=0;w.restT=0;w.go='walk';w.path=[];w.goal=''}

// ---- what is in the cupboard ----
const foodI=i=>{const d=ITEMS[i.k];return d.food>7&&!d.ill&&!d.booze};
const stashL=w=>{const i=stashOf(denH(w));if(i<0)return null;hostLook(i,'@');return lootList(i)};
const stashSet=(w,L)=>{const i=stashOf(denH(w));lootIs(i,L);dirtyL.add(i);lootNews(i)};
function putStash(w,z){if(!w.at?.put)return;w.at.put=0;const L=stashL(w);if(!L)return;
  if(w.had&&!L.some(foodI)&&w.had>1){w.had=0;const A=livingW(w);if(A.length)soonW(w,1.6,z||A[0],one(A.length<2?WS.gone1:WS.gone))}
  while(w.bag?.length&&L.length<12)L.push(w.bag.shift());w.had=L.filter(foodI).length;stashSet(w,L)}
// one meal for everybody, once a day: from the cupboard, or else the bag
function mealOf(w){const day=dayOf(g.t);if(w.ate===day)return null;w.ate=day;const n=Math.ceil(livesN(w)/2),L=stashL(w)||[];let k=null,got=0;for(const A of[L,w.bag||[]])for(let i=A.length-1;i>=0&&got<n;i--)if(foodI(A[i])){const q=A[i],a=Math.min(n-got,q.n||1);if(!k||ITEMS[q.k].cook)k=q.k;got+=a;if((q.n||1)>a)q.n-=a;else A.splice(i,1)}
  stashSet(w,L);w.had=L.filter(foodI).length;w.hun=got?0:(w.hun||0)+1;
  // hungry people ask for food, and pay for it
  if(w.hun&&!w.need&&w.style!=='rob'){const q=NEEDS.find(q=>q[0]==='beans'||/food|eat/i.test(q[2]));if(q){let p=one(PAYS);for(let i=0;i<9&&p[0]===q[0];i++)p=one(PAYS);w.need={k:q[0],n:q[1],s:q[2],g:p}}}
  return k}

// ---- twice a second for every group, whether anybody sees them or not ----
function denLife(w,pl){if(w.home||!w.mem.length||w.mem.every(m=>m.dead)){if(w.at)leaveDen(w);return}if(w.drv)return;const day=dayOf(g.t),L=livingW(w);
  if(w.den===undefined||w.den>=0&&(denH(w)===hm.h||!denH(w))){if(w.at)leaveDen(w);w.gh=null;w.den=pickDen(w,pl);w.denDay=day+2+(Math.random()*3|0);w.denOld=w.den}
  if(w.den<0){if(!(w.denTry>g.t)){w.denTry=g.t+60;w.den=pickDen(w,pl)}return}
  const h=denH(w);
  if(w.at){if(!L.length){for(const m of w.mem)if(!m.dead)m.hp=Math.min(100,m.hp+.45);w.ht=hourOf(g.t);if(w.ht>19&&w.ht<23)mealOf(w)}
    if(L.length&&toDen(w,L[0].x,L[0].z)>Math.max(h.w,h.d)/2+14){leaveDen(w,false);return}      // chased off, or gone after somebody
    if(w.team||w.mi||w.feud||w.ride||inEv(w)){leaveDen(w,false);return}
    if(busyDen(w))return;
    if(!homeWhy(w,h)){leaveDen(w);if(day>=(w.denDay??=day+2)){const o=w.den,n=pickDen(w,pl);if(n>=0){if(L.length)say1(w,L,'moving');const S=stashL(w);if(S){w.bag=[...(w.bag||[]),...S.splice(0,8)];stashSet(w,S)}w.had=0;w.den=n;w.denDay=day+3+(Math.random()*3|0)}}pickGoal(w,pl)}return}
  if(w.gh){if(busyDen(w)){if(w.team||w.mi||inEv(w)||w.go!=='wit')w.gh=null;return}
    const e=doorStep(h);if(Math.hypot(w.x-e[0],w.z-e[1])<2.6||inDen(h,w.x,w.z))return enterDen(w);if(!w.path.length){if((w.gh.n=(w.gh.n||0)+1)>6){w.den=undefined;w.gh=null;return}w.path=homePath(w)}w.rest=0;w.seek=null;return}
  if(busyDen(w)||w.flee>g.t)return;if(inDen(h,w.x,w.z)&&homeWhy(w,h)){w.gh={why:'rest'};return enterDen(w)}
  const why=homeWhy(w,h);if(!why)return;
  // too far to get there: any house nearby will do for the night
  const d=toDen(w);if(d>260&&!(w.car>=0&&Math.hypot(cars[w.car].x-w.x,cars[w.car].z-w.z)<150)){const n=pickDen(w,pl,170);if(n>=0){w.den=n;w.denDay=day+1}}goHome(w,why)}
let lifeT=0;
{const was=simWander;simWander=function(dt,pl,up){was(dt,pl,up);if((lifeT-=dt)>0)return;lifeT=.5;for(const w of wander.slice(0,WN))if(w)denLife(w,pl)}}
// while at home nobody else picks a goal for them, and by day they stay in their own part of the valley
{const was=pickGoal;pickGoal=function(w,pl){if(w.at){w.path=[];w.goal='';return}if(w.gh){w.path=homePath(w);w.goal='';return}const h=denH(w);if(!h)return was(w,pl);let b=null,bd=1e9;
    for(let i=0;i<5;i++){w.path=[];was(w,pl);const e=w.path.at(-1);if(!e)continue;const d=Math.hypot(e[0]-h.x,e[1]-h.z);if(d<bd){bd=d;b=[w.path,w.goal]}if(d<230)return}if(b)[w.path,w.goal]=b}}
{const was=walkW;walkW=function(w,L,pl){if(w.at)return;was(w,L,pl);if(w.gh&&!w.path.length){w.rest=0;w.seek=null}}}
{const was=wanderIn;wanderIn=function(w,i,j,x,z){if(w.at&&denH(w)){const h=denH(w),hr=hourOf(g.t),B=bedsOf(h),q=(hr>=22||hr<6)&&B[j]||roomD(w,h,null),id=zid;const t=w.mem[j].t;addZed(q[0],q[1],t);const o=zeds.get(id),m=w.mem[j];Object.assign(o,{k:m.k,hp:m.hp,cp:100+i,slot:j,mag:TYPES[t].mag,m:'post',tm:1,healed:0,gv:m.gv>g.t?1:0});o.y=standAt(o.x,o.z,0);m.z=id;return o}return was(w,i,j,x,z)}}

// ---- at home and somebody comes: four times a second ----
const upD=L=>L.filter(z=>z.st!==7&&!z.hu);
function wakeD(w,L,loud){let n=0;for(const z of L)if(z.st===7){z.st=0;z.wkT=g.t+40;z.ch=null;n++}if(n&&loud&&!(w.wokeT>g.t)){w.wokeT=g.t+20;soonW(w,.5,one(L),one(L.length<2?WS.woke1:WS.woke))}return n}
function denTick(w,L,pl,up,st,danger){const h=denH(w),A=w.at;if(!h)return null;if(w.W||w.war||w.point||w.feud||!['walk','den'].includes(w.go))return null;if(L.some(z=>z.hu===3))return null;w.go='den';w.rest=1e12;w.path=[];
  // what wakes them: steps on the floor, a shot, a cupboard, the dead at the wall
  const S=L.filter(z=>z.st===7);if(S.length){let why=0;for(const p of up){if(p.car>=0)continue;const k=w.id_+'s'+p.id,o=shotsD.get(k);shotsD.set(k,p.sh);const d=Math.min(...S.map(z=>distW(z,p)));if(o!==undefined&&o!==p.sh&&d<(p.nz>0?p.nz*1.6:80))why=2;else if(d<(p.v>4.5?10:p.v>1.5&&!p.cr?5.5:p.v>.4?1.3:0))why=Math.max(why,knowOf(w,p.id).v>=5?1:2);else if(d<6&&boxes.some((b,i)=>Math.hypot(b.x-p.x,b.z-p.z)<1.5&&isOpen(i)&&!(A.op??=new Set()).has(i)&&A.op.add(i))&&Math.random()<.4)why=2}
    if(danger&&L.some(z=>{const o=deadR(z.x,z.z,9);return o&&(o.st===1||o.st===2||o.bt||inDen(h,o.x,o.z,.5))}))why=2;if(why)wakeD(w,L,why>1)}
  else for(const p of up)shotsD.set(w.id_+'s'+p.id,p.sh);
  const U=upD(L);if(!U.length)return true;
  let p=null,pd=1e9;for(const q of up){if(q.car>=0&&q.v>2)continue;const d=Math.hypot(Math.max(Math.abs(q.x-h.x)-h.w/2,0),Math.max(Math.abs(q.z-h.z)-h.d/2,0));if(d<pd&&d<30&&U.some(z=>distW(z,q)<4||seeP(z.x,z.y+1.6,z.z,q)>0)){pd=d;p=q}}
  if(!p||danger)return true;const K=knowOf(w,p.id),inn=inDen(h,p.x,p.z),friend=w.mood!=='foe'&&!w.fake&&K.v>=4.5,t=A.seen??=new Map(),s=t.get(p.id)||{};t.set(p.id,s);
  if(!s.at){s.at=g.t;if(!friend&&U.length>1&&pd>8)sayW(w,U.at(-1),one(WS.look))}
  if(friend){if(pd<7&&!(s.next>g.t)){s.next=g.t+rand(150,240);meetW(w,U,p);if(w.go==='meet'){w.q=w.q.filter(q=>!q.s);sayW(w,U[0],one(L.length<2?WS.guest1:WS.guest));gestW(U[0],'em_wave')}}return w.go==='den'}
  // a stranger: watched from the window, and told off at the fence. Inside there is no more talking about it
  if(pd>8||s.next>g.t&&!inn||g.t-s.at<.8)return true;s.next=g.t+(inn?12:40);metSome(300);const e=edgeW(w,U,p.id),arms=U.some(hasGun),hi=()=>soonW(w,.3,U[0],one(L.length<2?WS.ours1:WS.ours),()=>gestW(U[0],'em_point'));for(const z of U)z.ch=null;
  if(w.mood==='foe'){if(e>-.9||inn){strikeW(w,U,p);return null}startW(w,L,'slip',p.id,26,{run:1,px:p.x,pz:p.z});return null}
  if(inn&&K.v<1&&e>-.2&&(s.told||w.style==='rob')){anger(w,p.id,one(WS.angry),.6);return null}
  if(w.fake||w.style==='rob'&&e>-.3&&!w.hit?.has(nameOf(p.id))){hailW(w,U,p,false).ph=2;return null}
  s.told=1;if(arms||e>.3||natW(w)==='bold'){const W=shooW(w,U,p,Math.min(...U.map(z=>distW(z,p))),{px:p.x,pz:p.z,n:9,met:1});W.warn=1;W.wt=g.t+6;hi();return null}
  hailW(w,U,p,false).ph=2;hi();return null}
const shotsD=new Map();
{const was=witTick;witTick=function(w,L,pl,up,st,danger){if(w.at&&!w.home){const r=denTick(w,L,pl,up,st,danger);if(r)return true}else if(w.go==='den')w.go='walk';return was(w,L,pl,up,st,danger)}}

// ---- one of them at home ----
const nightD=h=>h>=22||h<6,guardD=(w,L,z)=>L.length>1&&L[(Math.floor(hourOf(g.t)/2)+w.mem[0].k)%L.length]===z;      // they take turns
function nextCh(z,w,L,h){const hr=hourOf(g.t),A=w.at,n=L.indexOf(z),m=memOf(z),D=one,win=h.ops.filter(o=>o.k==='w');
  const look=()=>{const o=one(win)||h.ops[0],p=postAt(o);return{k:'look',x:p[0],z:p[1],yaw:Math.atan2(o.nx,o.nz),t:g.t+rand(14,30)}};
  if(z.hp<70&&!z.hu&&!(z.bdT>g.t)){z.bdT=g.t+90;const p=roomD(w,h,z);return{k:'band',x:p[0],z:p[1],t:g.t+22}}
  if(!n&&(w.bag?.length||!w.had)&&A.put){const b=boxes[stashOf(h)],p=h.stashP;if(p)return{k:'stash',x:p[0],z:p[1],yaw:Math.atan2(b.x-p[0],b.z-p[1]),t:g.t+30,b:stashOf(h)};A.put=0}
  if(nightD(hr)&&!(z.wkT>g.t)){if(guardD(w,L,z))return look();const b=bedsOf(h)[L.filter(q=>q.ch?.k!=='sleep'||q===z).length>=0?m?w.mem.filter(o=>!o.dead).indexOf(m):n:0];if(b)return{k:'sleep',x:b[0],z:b[1],yaw:b[2],t:1e12}}
  // one lights a fire and cooks, and the others come and sit by it
  const f=denFire(h),q=fireSpot(h),dry=rainAt(g.t)<.1,eatT=hr>17&&hr<22.5||hr>6&&hr<9;
  if(eatT&&dry&&q&&A.fed!==dayOf(g.t)*2+(hr>12)){if(!f&&!L.some(o=>o!==z&&o.ch?.k==='fire')&&!deadR(q[0],q[1],22)){const a=[0,1,2,3].map(i=>i*1.57+.4).find(a=>clearAt(q[0]+Math.sin(a)*1.05,q[1]+Math.cos(a)*1.05,.3))??.4;return{k:'fire',x:q[0]+Math.sin(a)*1.05,z:q[1]+Math.cos(a)*1.05,yaw:a+Math.PI,t:g.t+35,q}}
    if(f&&!L.some(o=>o!==z&&o.ch?.k==='cook')&&!A.pot){const a=seatD(L,z,q,.85);if(a!==null)return{k:'cook',x:q[0]+Math.sin(a)*.85,z:q[1]+Math.cos(a)*.85,yaw:a+Math.PI,t:g.t+40}}}
  if(f&&dry&&hr<22.5){const a=seatD(L,z,q,1.5);if(a!==null)return{k:'warm',x:q[0]+Math.sin(a)*1.5,z:q[1]+Math.cos(a)*1.5,yaw:a+Math.PI,t:g.t+rand(30,60)}}
  const r=Math.random();if(r<.25&&win.length)return look();
  if(r<.42){const o=one(win.filter(o=>fixSpot(o)&&!fixSpot(o)[2]&&!L.some(q=>q.ch?.o===o))),p=o&&fixSpot(o);if(p&&!(w.fixT>g.t)){w.fixT=g.t+120;return{k:'mend',o,x:p[0],z:p[1],yaw:Math.atan2(o.nx,o.nz),t:g.t+28}}}
  if(r<.6&&dry&&nightK<.4){const p=yardD(h);if(p)return{k:'yard',x:p[0],z:p[1],t:g.t+rand(18,35)}}
  const p=roomD(w,h,z);return{k:r<.75?'sort':'sit',x:p[0],z:p[1],t:g.t+rand(20,45)}}
// a side of the fire that nobody has taken
function seatD(L,z,q,r){let b=null,bs=-1;for(let i=0;i<8;i++){const a=i*.785+.4,x=q[0]+Math.sin(a)*r,y=q[1]+Math.cos(a)*r;if(!inFree(x,y)||!clearAt(x,y,.32))continue;let s=9;for(const o of L)if(o!==z)s=Math.min(s,Math.hypot((o.ch?.x??o.x)-x,(o.ch?.z??o.z)-y));if(s>.95&&s>bs){bs=s;b=a}}return b}
function yardD(h){const o=frontOf(h);for(let i=0;i<30;i++){const a=rand(0,6.28),r=rand(1,4.5),x=o.x+o.nx*3+Math.sin(a)*r,z=o.z+o.nz*3+Math.cos(a)*r;if(inFree(x,z)&&!inDen(h,x,z,.7)&&!deepWater(x,z)&&!onRoad(x,z)&&clearAt(x,z))return[x,z]}return null}
function denCalm(z,T,w,dt){const h=denH(w),L=livingW(w),now=performance.now(),hr=hourOf(g.t);if(z.cl||z.sv?.m)return;if(z.m!=='post'){z.m='post';z.path=null}
  let C=z.ch;if(!C||g.t>C.t||C.k==='sleep'&&(!nightD(hr)||C.in&&g.t-C.in>20&&guardD(w,L,z))||C.k!=='sleep'&&nightD(hr)&&!(z.wkT>g.t)&&!['look','stash','band','cook','fire','trap','lock'].includes(C.k)||C.k==='look'&&nightD(hr)&&!guardD(w,L,z)&&!(z.wkT>g.t)){
    if(C?.k==='sleep'&&C.in){z.upT=g.t+1.3;if(!nightD(hr)&&w.wakeDay!==dayOf(g.t)){w.wakeDay=dayOf(g.t);soonW(w,2.5,z,L.length>1?one(WS.wake):null)}}if(z.ju>now||z.gk)doW(z,'');C=z.ch=nextCh(z,w,L,h);z.path=null}
  z.st=0;z.v=0;if(z.upT>g.t)return;
  if(!C.in){const r=C.k==='sleep'?.5:.47,d=Math.hypot(C.x-z.x,C.z-z.z);if(d>r){if(z.gk||z.ju>now)doW(z,'');z.mv=1;z.st=1;walkTo(z,C.x,C.z,d>14?2.6:1.6,dt);if((C.w=(C.w||0)+dt)>28){if(C.k==='sleep'){C.in=g.t;C.x=z.x;C.z=z.z}else z.ch=null}return}C.in=g.t;C.n=0;C.look=z.yaw;z.mv=0}
  const e=g.t-C.in,pull=k=>{z.x+=(C.x-z.x)*Math.min(1,dt*k);z.z+=(C.z-z.z)*Math.min(1,dt*k)};
  if(C.k==='sleep'){pull(5);z.yaw=turn(z.yaw,C.yaw,dt*6);if(e>.5)z.st=7;if(!C.n&&e>.2){C.n=1;if(!w.nightD_||w.nightD_!==dayOf(g.t)){w.nightD_=dayOf(g.t);if(L.length>1)sayW(w,z,one(WS.night))}}return}
  if(C.yaw!==undefined)z.yaw=turn(z.yaw,C.yaw+(C.k==='look'?Math.sin(g.t*.4+z.id)*.5:0),dt*6);else if(C.k==='yard')z.yaw=turn(z.yaw,C.look+Math.sin(g.t*.5+z.id)*1.1,dt*2);
  const end=()=>{z.ch=null};
  if(C.k==='band'){if(!C.n){C.n=1;doW(z,'band')}else if(e>4.2){z.hp=Math.min(100,z.hp+22);end()}}
  else if(C.k==='stash'){pull(3);if(!C.n&&e>.2){C.n=1;gestW(z,'door')}else if(C.n===1&&e>.6){C.n=2;hostOpen({id:C.b,v:1})}else if(C.n===2&&e>1.4){C.n=3;gestW(z,'pick')}else if(C.n===3&&e>2){C.n=4;putStash(w,z)}else if(C.n===4&&e>2.6){C.n=5;gestW(z,'door')}else if(C.n===5&&e>3.1){hostOpen({id:C.b,v:0});w.at.put=0;end()}}
  else if(C.k==='fire'){pull(3);if(!C.n&&e>.3){C.n=1;gestW(z,'fire')}else if(C.n===1&&e>1.6){hostFire(C.q[0],C.q[1]);end()}}
  else if(C.k==='cook'){pull(3);if(!C.n){C.n=1;w.at.pot=1;C.q=mealOf(w);weEvent({k:'wem',i:z.id,b:'cook',u:C.q&&ITEMS[C.q].cook?C.q:'beans',s:0})}else if(e>8.6){w.at.fed=dayOf(g.t)*2+(hr>12);w.at.pot=0;w.at.eat=g.t+60;if(L.length>1)say1(w,[z],'cook');end()}}
  else if(C.k==='warm'||C.k==='sit'){if(!C.n){C.n=1;gestW(z,'em_sit')}else if(C.n===1&&e>3&&(w.at.eat>g.t&&z.atD!==w.at.fed)){z.atD=w.at.fed;C.n=2;C.e=e;doW(z,'eat')}else if(C.n===2&&e>C.e+6){C.n=3;doW(z,'drink')}else if(C.n===1&&C.k==='warm'&&L.length>1&&!(w.hT>g.t)&&e>5){w.hT=g.t+rand(16,30);chatW(w,L,everyone(),WS.idle)}const f=denFire(h);if(C.k==='warm'&&!f)end();else if(f&&f.t<40&&hr<22)f.t=70}
  else if(C.k==='mend'){pull(3);if(!C.n&&e>.3){C.n=1;doW(z,'nail')}if(C.n&&e>(C.h||.9)){C.h=e+1.5;sfx('hammer',C.o.x,1.4,C.o.z);net.event({k:'evsnd',n:'hammer',x:r1(C.o.x),z:r1(C.o.z)})}if(e>11){doW(z,'');end()}}
  else if(C.k==='sort'){if(!C.n){C.n=1;gestW(z,z.id%2?'pockets':'mod')}else if(e>3.2)end()}
  else if(C.k==='yard'){if(!C.n&&e>1){C.n=1;doW(z,one(['smoke','smoke','map','drink']))}}}
{const was=calmW;calmW=function(z,T,w,dt){if(w.at&&w.go==='den'&&!w.home&&!w.feud&&!w.point&&denH(w)&&!livingW(w).some(q=>q.hu===3)){if(z.w0===undefined||z.ro)z.ro=null;return denCalm(z,T,w,dt)}if(z.ch)z.ch=null;if(w.gh&&w.go==='walk'&&w.path.length&&!w.home&&!w.W&&!w.war&&!w.feud&&!w.point&&!w.team&&!(w.flee>g.t)&&!(z.gt>g.t)&&!z.hu&&!z.hid&&!livingW(w).some(q=>q.hu===3)){if(z.cl||z.sv?.m)return;return homeward(z,w,dt)}was(z,T,w,dt)}}
// asleep: nothing is seen or shot at until something wakes them
{const was=simPerson;simPerson=function(z,T,dt,up){const w=wanderOf(z);if(w?.at&&w.go==='den'&&z.ch?.k==='sleep'&&z.ch.in&&!z.shot&&!z.hu&&!(z.wkT>g.t)&&!isDown(z)){const k=Math.exp(-7*dt);z.kx*=k;z.kz*=k;z.al=0;z.sees=false;z.tg=null;z.hp=Math.min(100,z.hp+dt*.9);denCalm(z,T,w,dt);z.y=standAt(z.x,z.z,z.y);return}
  if(z.shot&&w?.at){const L=livingW(w);if(L.some(q=>q.st===7))wakeD(w,L,true)}was(z,T,dt,up)}}
// where you can find them is something they only tell a friend
TOPIC.den={say:'Do you live around here?',ok:c=>calm(c)&&!c.w.home&&!inEv(c.w),re:/\b((where|do) you (live|sleep|stay)|your (house|home|place)|live (around )?here|bor (du|dere))\b/i,a:c=>{const w=c.w,D=denD(w);if(!D||w.fake&&Math.random()<.5)return['Here and there','Wherever there\'s a door'];if(w.at)return'You\'re standing in it. It\'s not much, but the roof holds';
  if(c.K.v<4.5)return['We have a place. That\'s all you get','[We|I] sleep indoors. Ask me again when [we|I] know you'];c.then(()=>{markFor(c.id,D.x,D.z,whoIs(c.z.k).n+'\'s place');trust(w,c.id,.3)});return'[We have|I have] a house near '+placeNear(D.x,D.z)+'. Knock first. I\'ll show you on your map'}};
MENU.push('den');TYPED.unshift('den');

// ---- what everybody sees: the bedding, and a lantern in the houses where people are at home ----
const rolls=new Map();
{const was=wanderPose;wanderPose=function(m,z,dt){was(m,z,dt);let r=m.roll_;const on=m.zw>.02&&![...builds.values()].some(b=>b.k==='m'&&Math.hypot(b.x-z.x,b.z-z.z)<.7);if(!on){if(r){scene.remove(r);rolls.delete(m);m.roll_=null}return}
  if(!r){r=m.roll_=bedMesh();rolls.set(m,r);scene.add(r)}const k=ease(0,.45,m.zw);r.position.set(z.x,floorAt(z.x,z.z)+.005,z.z);r.rotation.y=z.yaw+Math.PI/2;r.scale.set(Math.max(.08,k),1+(1-k)*1.6,1);r.visible=m.g.visible;r.seen=performance.now()}}
let dens=[],denT=0,denNew=[];const denM=new Map(),lampGl=new THREE.MeshBasicMaterial({color:'#ffcf7a'}),glowT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),q=x.createRadialGradient(32,32,2,32,32,32);q.addColorStop(0,'rgba(255,196,110,.85)');q.addColorStop(.35,'rgba(255,170,80,.28)');q.addColorStop(1,'rgba(255,150,60,0)');x.fillStyle=q;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})(),
  glowS=new THREE.SpriteMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}),poolD=new THREE.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2});
function lanternModel(){const g=new THREE.Group(),b=new Build();b.cyl(0,.02,0,.075,.085,.04,'#3b3f3c',10);b.cyl(0,.2,0,.05,.07,.03,'#3b3f3c',10);b.cyl(0,.235,0,.02,.04,.05,'#3b3f3c',8);for(const a of[0,1.57,3.14,4.71])b.box(Math.sin(a)*.06,.11,Math.cos(a)*.06,.009,.16,.009,'#3b3f3c');for(const s of[-1,1])b.box(s*.045,.29,0,.007,.09,.007,'#3b3f3c',0,0,s*-.5);g.add(mesh(b));const f=new THREE.Mesh(new THREE.CylinderGeometry(.035,.045,.13,8),lampGl);f.position.y=.11;g.add(f);
  const s=new THREE.Sprite(glowS);s.position.y=.14;s.scale.setScalar(1.5);g.add(s);const p=new THREE.Mesh(new THREE.PlaneGeometry(4.6,4.6).rotateX(-Math.PI/2),poolD);p.position.y=.012;g.add(p);return g}
// somewhere on the floor in the middle of things, out of the way
function lampSpot(h){if(h.lampAt)return h.lampAt;let b=[h.x,h.z],bs=1e9;for(const k of roomOf(h)){const[a,c]=k.split(',').map(Number),x=a+.5,z=c+.5;if(!clearAt(x,z,.12))continue;const s=Math.hypot(x-h.x,z-h.z)+(clearAt(x,z,.4)?1.6:0)+(h.ops.some(o=>o.k==='d'&&Math.hypot(o.x-x,o.z-z)<1.6)?9:0)+(bedsOf(h).some(q=>Math.hypot(q[0]-x,q[1]-z)<1.15)?6:0);if(s<bs){bs=s;b=[x,z]}}return h.lampAt=b}
const denPack=()=>wander.slice(0,WN).filter(w=>w?.den>=0&&w.mem.some(m=>!m.dead)).map(w=>[w.den,w.at?1:0]);
function denTake(L){if(!Array.isArray(L))return;dens=L.slice(0,8).filter(a=>Array.isArray(a)&&dwellings[a[0]]?.home).map(a=>[a[0]|0,a[1]?1:0])}
function denLook(now){if(mode==='menu')dens=[];else if(net.host&&now>denT){denT=now+4000;dens=denPack();if(net.conns.size)net.event({k:'dens',d:dens})}
  const lit=nightK>.25,want=new Set();for(const[i,a]of dens)if(a&&lit){want.add(i);if(!denM.has(i)){const h=dwellings[i].home,[x,z]=lampSpot(h),m=lanternModel();m.position.set(x,floorAt(x,z),z);scene.add(m);denM.set(i,m)}}
  for(const[i,m]of denM)if(!want.has(i)){scene.remove(m);denM.delete(i)}const k=.9+Math.sin(now*.011)*.05+Math.sin(now*.027)*.05;glowS.opacity=k*.9*nightK;poolD.opacity=k*.55*nightK;
  for(const[m,r]of rolls)if(now-r.seen>400){scene.remove(r);rolls.delete(m);m.roll_=null}}
{const was=weatherLook;weatherLook=function(dt,now){was(dt,now);denLook(now)}}
{const was=net.on.event;net.on.event=(from,e)=>{if(e?.k==='dens'||e?.k==='evsnd'){if(!net.host&&mode!=='menu'){if(e.k==='dens')denTake(e.d);else if(e.n==='hammer')sfx('hammer',F(e.x),1.4,F(e.z))}return}was(from,e)}}

// ---- the save: one more field in each group's row ----
{const was=packWander;packWander=()=>{const L=was();let j=0;for(const w of wander.slice(0,WN)){if(L[j])L[j].e=w.den>=0?w.den:-1;j++}return L}}
{const was=okWander;okWander=L=>(Array.isArray(L)?L:[]).slice(0,WN).flatMap(w=>was([w]).map(o=>({...o,e:Number.isInteger(w?.e)&&dwellings[w.e]?.home?w.e:-1})))}
{const was=loadWander;loadWander=L=>{const R=okWander(L);was(L);wander.forEach((w,i)=>{const e=R[i]?.e;w.den=e>=0?e:undefined})}}
setTimeout(()=>{Object.defineProperty(GF,'dens',{get:()=>dens});Object.assign(GF,{pickDen,goHome,enterDen,leaveDen,denH,bedsOf,fireSpot,stashOf,homeWhy,denLife,nextCh,inDen,lampSpot,denFree,roomOf,clearAt,rainAt,nightD,denFire,denTick,doorStep,stashL:w=>stashL(w),packWander:()=>packWander(),loadWander:L=>loadWander(L),okWander:L=>okWander(L)})},0);
