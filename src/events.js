// ---------- things that happen out there: a car that broke down, people who need help or say they do, a helicopter that does not make it ----------
// Included after chat.js. The host runs it, one event at a time and minutes apart. The people are one more group in the survivors' list (wander[WN]) with
// w.ev = the event, so talking, threats, robbing, wounds and the network work as for everyone else. w.go is 'ev' while the event decides what they do:
// every step it writes z.e (where to stand, how fast, where to look) and evPose carries it out. E.over: from then on they are ordinary wanderers.
// The cars are three extra drivable ones (q.ev), kept out of sight at the edge of the map until an event needs one. A seat holding '@12' means person 12 sits there.
const SOL=2e5,EVTYPES=['strand','hurt','lead','hunted','camp','pass'];
let ev=null,evT=0,evLast='',evWho=new Map(),heliC=null,heliDay=0,heliSend=0,evHonk=0,evT0=0;
Object.assign(WS,{
  eAfter:['Can we talk after?'],
  eGive:['Here. It\'s not much','Take this. Please','This is for you','We don\'t need it as much as you do','No, take it. I insist'],
  eWorks:['It works! Listen to that!','That did it! Ha!','Oh, you beauty. It works!','She\'s running! I could kiss you!','Yes! Yes! Hear that?'],
  eStop:['Oh, thank you for stopping!','Thank goodness. A person','Hi! Don\'t shoot. I just need help','You stopped. Nobody stops anymore','Oh, thank you. We\'ve been waving at nothing all day'],
  eBleed:['Please! Do you have a bandage? I can\'t stop it','Over here! Help! It won\'t stop bleeding','Help us! There\'s so much blood!','Hurry! I\'m holding it, but I can\'t hold it for long!'],
  eCry:['Hey! Hey, you! Wait!','Please! I need help!','Stop! Please! I saw you, I know you can hear me!'],
  eAsk:['Please, you have to come. My friend is hurt!','My friend is hurt, bad. I can\'t carry them alone. Please!','Someone is bleeding back there. Please, come with me!','There\'s been an accident. My friend can\'t walk. Please come!'],
  eOdd:['They were right here...','Just behind here','Look, over there','Strange. I left them by that tree','Just a little further'],
  ePhew:['Is that all of them? ...I thought that was it','I can\'t... breathe... Thank you','I thought I was dead. I really thought I was dead','My legs are shaking. Look at them'],
  eBite1:['Just me. Why do you ask?','Yes. All alone. Come closer, I don\'t bite','Only me and the crows. Come on, have a look at it'],
  eHurt:['I fell on some glass. It won\'t stop','They got my side. Not a bite. I swear','A dog got me. A normal one, I think','Barbed wire, in the dark. Stupid. So stupid'],
  eThis:['Thank you! This way','Oh, thank you. Follow me','You\'re an angel. Stay close to me'],
  eLater:['Please. Can you just come and help?','Later. Help me first, ok?','Yes, yes. Just come here','Talk later. Please!','Does it matter? Just come over here'],
  eSerious:['You\'re serious? Oh, wow. Give me a minute','That\'s the one! Let me put it in','Yes! Ok, watch the road for me','Where did you even find that? Never mind. Give it here','I won\'t forget this. Two minutes, no more'],
  eSorry:['You didn\'t have to do that. Here','I had you wrong. Take this','That\'s more than we could ask for. Take this, soldier','Good work. Here, you\'ll need it out there'],
  eWake:['No... no, please. Wake up','Stay with me! Please! Stay with me...'],
  eThere:['There! Please. Have you got a bandage?','Here! Quick, a bandage, anything!'],
  eLate:['No... we were too late','Give me a moment. Please'],
  eMove:['Right. Time to move on','Fire\'s dying. Let\'s get going'],
  eLook:['I don\'t know. Just come and look at it with me, will you?'],
  eStay:['Stay as long as you like','Warm your hands. There\'s room'],
  ePot:['Of course. Here, there\'s some left in the pot','Sit, sit. Eat something, you look half dead'],
  eTwice:['We heard you the first time'],
  eWell:['We\'ll live. Lost the bird, lost the radio. Keep your distance'],
  eEasy:['You actually had one. Oh, this is almost too easy'],
  eKeep:['We\'re good now. Keep it'],
  eLeg:['My leg. I think it\'s broken. Or bitten. Just help me up'],
  eLeft:['They left me. Please, come here'],
  eWas:['I was. Then this happened'],
  eRush:['There\'s no time! Just come'],
  eSay:['What? Why would you even say that?'],
  eRob:['Look at me. Do I look like I could rob you?'],
  eMe:['Just me. I know how it looks. I\'d be careful too'],
  eSee:['Just the ones you see. I know how it looks'],
  eArt:['My friend cut an artery on a fence. I tied it off, but it\'s coming through','A deep cut, in the leg. I tied it off, but it\'s coming through'],
  eFar:['Just over there. A minute, no more','Not far. Behind those trees, I\'ll show you'],
  ePump:['There are gas pumps not far from here. I\'ll show you on your map','Try the gas station. I\'ll mark it for you'],
  eGarage:['We passed a garage full of tools. I\'ll show you on your map','Try that garage down the road. I\'ll mark it for you'],
  eAff:['Affirmative. One of us is bleeding, and our kit burned. We need a bandage'],
  eTip:['Oh, and a tip','One more thing, before you go'],
  eWhy:['Tail rotor. One bang, and then we were passengers','Old machine, no spare parts, too many hours. Something had to give','Bird strike, I think. A crow. Two years of this, and it was a crow'],
  ePlan:['Wait for a pickup that isn\'t coming. Then walk','Hold here until we know who\'s out there. After that, north','Count the bullets. Split the water. Move at first light'],
  eUp:['Quiet. Roads full of cars, and nobody in them','You see the smoke first. Then you see what\'s walking around it','The city is the worst. Stay out of the middle of it'],
  eArmy:['I\'m wearing the uniform, and I don\'t know. That should tell you something','There are some of us left. Not enough to come and get you','We were told two weeks. That was a long time ago'],
  eCall:['Hey! Over here! Please, stop!','Hello! Can you help me?','Wait! Don\'t go! We need a hand here','Hey! You there! Please!','Please! Don\'t drive past! We\'re stuck!','Over here! We mean no harm!'],
  eThanks:['You saved us. Really','I didn\'t think anyone would stop. Thank you','There are still good people. I\'ll remember this','Thank you. I mean it','If we ever meet again, the food is on us'],eThanks1:['You saved me. Really','I didn\'t think anyone would stop. Thank you','There are still good people. I\'ll remember this','Thank you. I mean it','If we ever meet again, the food is on me'],
  eSpring:['Now!','Ok, now! Come out!','Sorry about this. Now!','You really stopped. Unbelievable. Now!','That\'s close enough. Now!','You have a kind heart. Shame. Now!'],eNo:['Oh. Ok. I understand','Please... ok. Somebody else will come. Maybe','Right. Nobody ever does','I get it. I wouldn\'t trust me either'],
  eSteal:['Hey! That\'s our car! Stop!','No, no, no! Get out of there!','Get away from the car! Thief!','That\'s all we have! Please!'],eRoll:['Hop in. Let\'s go','Get in, quick','Ok, let\'s move','Everybody in. Seat belts, I\'m serious'],eCome:['This way! Come on','Keep up! It\'s not far','Please, hurry','Over here!','Just a bit further!','Are you still there? Good. This way'],
  eFake:['Help... over here...','Please. Come closer. I can\'t shout','I can\'t feel my leg. Come here, please','Somebody... please. I\'m so cold','You\'re a good person. I can tell. Come closer'],eRun:['HELP! They\'re right behind me!','Help! Somebody! Please!','Oh no. Shoot them! Please!','They won\'t stop! They won\'t stop!','Don\'t just stand there! Shoot!'],
  eFire:['Hey there. Come, sit down. It\'s warm here','Oh! You scared me. Sit, sit','Smoke brings people. Glad it\'s you','Friend or foe? ...You look hungry. Friend, then','Evening. Pull up a log'],eFire2:['Listen to that. Nothing. Lovely','Is it done yet? I\'m starving','We used to do this every summer','Put another log on','Look at all those stars','I had a house with a fireplace once. Didn\'t use it enough','Who\'s got the first watch?','Smell that? That\'s almost coffee','If anything comes, we leave the pot and run. I mean it. Leave the pot'],
  eHalt:['Halt! Military! Stay where you are!','Stop! Not one more step!','Contact! Hands where I can see them!','That\'s far enough! Who are you?','Freeze! Identify yourself!','Weapons down! Do it now!'],eHot:['Contact! Open fire!','They\'re on us! Shoot!','Movement! Fire, fire!','Enemy on the left! Engage!','Light them up!'],
  eRadio:['Mayday, mayday. We are down. Does anybody read?','Any station, this is Hawk two. We are on the ground','Nothing. Just static','Watch the tree line','How long until dark?','They heard that for miles. Stay sharp','Base, this is Hawk two. Please. Anybody','How much water do we have left?','Keep your helmet on. I don\'t care how hot it is','I\'ve got movement. No. Just a deer','Check your corners. Check them again','My mother told me to become a baker'],
  eWalk:['Nobody is coming for us. We walk. Move out','That\'s it. Grab what you can carry. We\'re leaving','Time\'s up. Nobody heard us. On your feet, we\'re moving']});
// what can be wrong with a car. k and n: what it takes, do: the work (caranim.js), at: what they say, look: what you find
const PART={fuel:{k:'fuel',n:1,do:'fuel',s:'a can of fuel',at:['We\'re out of fuel|I\'m out of fuel','The tank is bone dry']},tyre:{k:'tyre',n:1,do:'tyre',s:'a tyre',at:['The tyre blew, and there\'s no spare','We hit something and lost a tyre|I hit something and lost a tyre']},
  bat:{k:'battery',n:1,do:'bat',s:'a battery',at:['It just died. I think it\'s the battery','The battery is gone. Not even a click']},hp:{k:'scrap',n:2,do:'hp',s:'2 pieces of scrap metal',at:['The engine is coughing. I can patch it with some scrap metal','Something broke in the engine. Two bits of metal and I can fix it']}};
const eSay=(w,a)=>plur(a.includes('|')?'['+a+']':a,w.mem.filter(m=>!m.dead).length<2);

// ---- soldiers: a number from SOL up gives a uniform and a rank ----
const whoIs0=whoIs;whoIs=function(k){if(k<SOL)return whoIs0(k);let q=whoMemo.get(k);if(q)return q;const b=whoIs0(k%9e4+1),R=rng(k),L=[...b.lk];L[LI.head]=0;L[LI.extra]=0;L[LI.beard]=Math.min(1,L[LI.beard]);
  whoMemo.set(k,q={n:['Pvt. ','Pvt. ','Cpl. ','Sgt. '][R()*4|0]+b.n,lk:L,wear:{h:'helm2',v:'pla2',b:'fie1',l:'cam1',s:'cob1',g:'glo5'}});return q};
const factsOf0=factsOf;factsOf=function(k){if(k<SOL)return factsOf0(k);let f=factMemo.get(k);if(!f)factMemo.set(k,f={...factsOf0(k%9e4+1),job:one([['in the air, until today','Forty minutes of fuel, they said. They were wrong'],['a gunner','Three years in that seat, and it was the tail rotor that got us'],['a soldier. I still am','Somebody has to be']]),from:'A base up north. What\'s left of it'});return f};

// ---- where things can happen ----
const roomy=(x,z,r)=>Math.abs(x)<LIM-6&&Math.abs(z)<LIM-6&&!deepWater(x,z)&&!hits(x,z,r).length,awayOk=(x,z)=>!inPost(x,z,45)&&!inHome(x,z,50)&&!CAMPS.some(c=>Math.hypot(c.x-x,c.z-z)<85);
const unseen=(pl,x,z,far=190)=>!pl.some(p=>{const d=Math.hypot(p.x-x,p.z-z);return d<14||d<far&&inView(p,x,z)});
const ahead=(p,x,z)=>{const q=evWho.get(p.id);return!q?.d||(x-p.x)*q.d[0]+(z-p.z)*q.d[1]>0||Math.random()<.35};      // rather in front of you than behind you
// a way a car can take along the road points idx: keeps to the right, goes round wrecks, and stops where it can't get through
function carWay(idx){const P=[];for(let i=1;i<idx.length;i++){const a=wayN[idx[i-1]],b=wayN[idx[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/4));for(let k=0;k<n;k++)P.push([lerp(a[0],b[0],k/n),lerp(a[1],b[1],k/n)])}
  const O=[1.8,.9,0,-.9,-1.8,2.7],n=P.length;if(n<3)return[];P.length=Math.min(n,160);const S=P.map((p,i)=>{const a=P[Math.max(0,i-2)],b=P[Math.min(P.length-1,i+2)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l;return O.map(o=>{const x=p[0]-dz*o,z=p[1]+dx*o;return[x,z,roomy(x,z,1.25)?Math.abs(o-1.8)*.25:900]})});
  let C=S[0].map(q=>q[2]);const B=[];for(let i=1;i<S.length;i++){const D=[],F=[];S[i].forEach((q,j)=>{let b=0,bc=1e9;C.forEach((c,k)=>{const e=c+Math.abs(O[k]-O[j])*1.3+(Math.abs(O[k]-O[j])>1?6:0);if(e<bc){bc=e;b=k}});D[j]=bc+q[2];F[j]=b});C=D;B.push(F)}
  let j=C.indexOf(Math.min(...C));const W=[];for(let i=S.length-1;i>=0;i--){W.push(S[i][j]);if(i)j=B[i-1][j]}W.reverse();const cut=W.findIndex(q=>q[2]>=900);return(cut<0?W:W.slice(0,cut)).map(q=>[q[0],q[1]])}
const farNode=(x,z,d)=>{for(let k=0;k<40;k++){const j=Math.random()*wayN.length|0;if(Math.hypot(wayN[j][0]-x,wayN[j][1]-z)>d)return j}return-1};
// a place at the roadside that nobody is looking at, with a free road to drive away on. Tries a few each time
function roadSide(pl,d0=125,d1=270){for(let k=0;k<40;k++){const p=one(pl),i=Math.random()*wayN.length|0,[nx,nz]=wayN[i],d=Math.hypot(nx-p.x,nz-p.z);if(d<d0||d>d1||nearD(pl,nx,nz)<d0||!awayOk(nx,nz)||!ahead(p,nx,nz))continue;
    const j=farNode(nx,nz,350),I=j<0?[]:wayIdx(i,j);if(I.length<12)continue;const W=carWay(I);if(W.length<45)continue;
    const a=wayN[I[0]],b=wayN[I[1]],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,dx=(b[0]-a[0])/l,dz=(b[1]-a[1])/l,r=roadAt(a[0]+dx*3,a[1]+dz*3),o=(r?.hw||3)+.35,x=a[0]+dx*3-dz*o,z=a[1]+dz*3+dx*o;
    if(![-1.5,0,1.5,3].every(t=>roomy(x+dx*t,z+dz*t,1.2))||!roomy(x+dz*1.9,z-dx*1.9,.5)||Math.abs(height(x+dx*2,z+dz*2)-height(x-dx*2,z-dz*2))>.7||Math.abs(height(x-dz,z+dx)-height(x+dz,z-dx))>.5||!unseen(pl,x,z))continue;
    return{x,z,yaw:Math.atan2(dx,dz),nx:-dz,nz:dx,way:W.slice(2)}}return null}
// somewhere to lie low: off to one side, if possible behind something
function hideSpots(x,z,nx,nz,n,d0=12,d1=25){const L=[],y=height(x,z)+1.5,a0=Math.atan2(nx,nz);for(let j=0;j<n;j++){let b=null,bs=1e9;for(let k=0;k<70;k++){const a=a0+rand(-1.25,1.25),d=rand(d0,d1),X=x+Math.sin(a)*d,Z=z+Math.cos(a)*d;if(!roomy(X,Z,.45)||!inFree(X,Z)||onRoad(X,Z)||L.some(q=>Math.hypot(q[0]-X,q[1]-Z)<1.8))continue;
      const s=(sight(x,y,z,X,height(X,Z)+.8,Z)?10:0)+d*.1+L.reduce((v,q)=>v+Math.hypot(q[0]-X,q[1]-Z)*.12,0);if(s<bs){bs=s;b=[X,Z]}}if(b)L.push(b)}return L}
// open ground away from the road: for a camp, a meeting place, a crash
function openGround(x,z,d0,d1,r,ok=()=>true){for(let k=0;k<60;k++){const a=rand(0,6.28),d=rand(d0,d1),X=x+Math.sin(a)*d,Z=z+Math.cos(a)*d,h=height(X,Z);if(!roomy(X,Z,r)||!inFree(X,Z)||roofAt(X,Z,h)||!awayOk(X,Z)||onRoad(X,Z)||plants.trees.some(t=>Math.hypot(t.x-X,t.z-Z)<r+.6)||[0,1,2,3].some(i=>Math.abs(height(X+Math.sin(i*1.57)*r,Z+Math.cos(i*1.57)*r)-h)>.22*r)||!ok(X,Z))continue;return[X,Z]}return null}

// ---- the cars ----
const evCars=()=>cars.filter(c=>c.q.ev),carPt=(c,lx,lz)=>{const s=Math.sin(c.yaw),k=Math.cos(c.yaw);return[c.x+k*lx+s*lz,c.z-s*lx+k*lz]};
function parkCar(c,o){Object.assign(c,{vx:0,vz:0,w:0,sr:0,bat:1,ty:c.K.tyres,tm:(1<<c.K.tyres)-1,fuel:rand(9,20),hp:rand(55,85),died:0,hpWas:0,items:[],on:false,li:0,hb:0,bl:0,hz:0,br:0,rv:0,mv:0,buf:[],play:null,src:'',ex:0,ez:0,ea:0,fix:false,kept:0,usedAt:g.t,pulled:0,...o});c.dm=dentGuess(c.i,c.hp);c.seats.fill(null);for(const id of['car'+c.i,caLid(c)])if(isOpen(id))setOpen(id,false);pose(c,0);carsT=0}
const stowCar=c=>parkCar(c,{x:c.q.x,z:c.q.z,yaw:c.q.ry,bat:0});
// one that is put away, or else one that nobody cares about any more
function takeCar(pl){const L=evCars().filter(c=>!c.seats.some(Boolean)),free=L.filter(stowed),old=c=>nearD(pl,c.x,c.z)>(c.kept?300:200)&&(!c.kept||!c.items.length&&!inHome(c.x,c.z,45)&&g.t-c.usedAt>1440);return one(free.length?free:L.filter(old))}
// host: people who sit in cars, and what happens to the seat when they are gone
const npcId=z=>'@'+z.id;
function boardCar(z,c,n){if(c.seats[n])return;z.ride={c:c.i,n};z.e=null;if(z.gk||z.ju)doW(z,'');c.seats[n]=npcId(z);c.rest=null;carsT=0}
function getOut(z){const r=z.ride,c=r&&cars[r.c];z.ride=null;if(!c)return;if(c.seats[r.n]===npcId(z)){c.seats[r.n]=null;if(!r.n){c.mv=1;c.src='';c.buf=[]}}const p=exitSpot(c,r.n)||[c.x,c.z];z.x=p[0];z.z=p[1];z.y=height(z.x,z.z);carsT=0}
const npcDoes=(z,k,c,j)=>{const e={k:'evact',i:z.id,a:k,c:c.i,j:j|0};net.event(e);npcAct(e)};
function npcAct(e){const z=zeds.get(e.i),c=cars[e.c];if(!z||!c||!Object.hasOwn(CAW,e.a)||CAW[e.a]===Infinity)return;caSound(act(npcId(z),e.a,c.i,{j:clamp(F(e.j)|0,0,5)}))}
// who is at the wheel looks a little ahead and steers for that point. Returns what driveStep wants
function npcDrive(c,dt){const D=c.npc??={i:0,stop:0,back:0,tries:0},W=D.way||[],s=Math.sin(c.yaw),k=Math.cos(c.yaw),vf=c.vx*s+c.vz*k,o={th:0,st:0,hb:false};c.li=nightK>.3?1:0;c.hz=c.br=c.rv=0;if(!W.length||D.i>=W.length||!c.on||D.wait>g.t){c.br=1;o.hb=Math.abs(vf)>1||!W.length;D.done=W.length&&D.i>=W.length;return o}
  const look=5+Math.abs(vf)*.55;while(D.i<W.length&&Math.hypot(W[D.i][0]-c.x,W[D.i][1]-c.z)<look)D.i++;const t=W[Math.min(D.i,W.length-1)],dx=t[0]-c.x,dz=t[1]-c.z,a=wrap(Math.atan2(dx,dz)-c.yaw),L=Math.hypot(dx,dz)||1;
  if(D.back>0){D.back-=dt;o.th=-1;o.st=-Math.sign(a||1)*.8;c.rv=1;return o}
  const sr=Math.atan(2*c.K.wb*Math.sin(clamp(a,-1.4,1.4))/L),mx=lerp(.6,.12,Math.min(1,Math.abs(vf)/20));o.st=clamp(sr/mx,-1,1);
  let bend=Math.abs(a);const u=W[Math.min(D.i+3,W.length-1)];bend=Math.max(bend,Math.abs(wrap(Math.atan2(u[0]-t[0],u[1]-t[1])-c.yaw))*.8);const want=clamp(13-bend*13,3.5,13);
  // somebody in the way
  const block=q=>{const x=q.x-c.x,z=q.z-c.z,f=x*s+z*k,l=Math.abs(x*k-z*s);return f>0&&f<c.K.half+2.5+Math.max(0,vf)*1.15&&l<c.K.W/2+.55};
  if([me,...mates.values()].some(q=>!(q.car>=0)&&q.st<2&&block(q))||[...zeds.values()].some(q=>TYPES[q.t].own&&q.st!==3&&!q.ride&&block(q))||cars.some(q=>q!==c&&block(q)&&!stowed(q))){D.stop+=dt;if(vf>.3)o.th=-1;else o.hb=true;c.br=1;if(D.stop>1&&g.t>evHonk){evHonk=g.t+4;horn(c);net.event({k:'carhorn',c:c.i})}if(D.stop>9){D.stop=4;D.back=1.5}return o}
  D.stop=0;o.th=vf<want-.4?1:vf>want+1.5?-1:0;c.br=o.th<0?1:0;
  if(Math.abs(vf)<.5&&o.th>0){if((D.slow=(D.slow||0)+dt)>2.2){D.slow=0;D.back=1.3+Math.random();D.tries++}}else D.slow=0;return o}

// ---- making an event ----
const gunT=()=>[0,0,0,1,2,7,3][Math.random()*(dayOf(g.t)<2?5:7)|0]+W0,clubT=()=>W0+4+(Math.random()*3|0),person=(x,z,t,o)=>({k:1+(Math.random()*9e4|0),t,hp:100,dead:0,z:0,px:x,pz:z,...o});
function evGroup(E,x,z,mem,o){const k0=1+(Math.random()*8e4|0);mem.forEach((m,j)=>{if(m.k<SOL)m.k=k0+j*7});      // seven apart: never the same name twice
  const w=freshW({x,z,mood:'friend',fake:false,style:'open',need:null,know:{},mem,ev:E,...o});w.go='ev';w.zT=1e9;wander[WN]=w;ev=Object.assign(E,{w,x,z,at:g.t,until:g.t+rand(540,760)});return true}
const gang=(L)=>{let guns=dayOf(g.t)<2?1:2;return L.map(([x,z])=>person(x,z,guns-->0?gunT():clubT(),{hid:1}))};
const EVMAKE={
  strand(pl,trap=Math.random()<.38){const S=roadSide(pl),c=S&&takeCar(pl);if(!c)return false;const part=one(Object.keys(PART)),H=trap?hideSpots(S.x,S.z,S.nx,S.nz,2+(Math.random()<.45)):[];if(trap&&H.length<2)return false;
    parkCar(c,{x:S.x,z:S.z,yaw:S.yaw});if(!trap){if(part==='fuel')c.fuel=0;if(part==='tyre'){const w=one([1,3]);c.tm&=~(1<<w);c.ty--}if(part==='bat')c.bat=0;if(part==='hp')c.hp=rand(1,4);pose(c,0)}c.hz=c.bat;c.npc={i:0,stop:0,back:0,tries:0,way:S.way,wait:1e9};if(part!=='tyre'&&part!=='fuel')setOpen(caLid(c),true);
    const A=carPt(c,c.K.W/2+1,1.1),mem=[person(...A,trap||Math.random()<.5?clubT():gunT())];if(!trap&&Math.random()<.5)mem.push(person(...carPt(c,-c.K.W/2-1.1,-.9),clubT()));if(!trap&&mem[1]&&Math.random()<.25)mem.push(person(...carPt(c,-c.K.W/2-1.6,.5),clubT()));
    return evGroup({k:'strand',trap,part,c:c.i,st:'wait',trig:rand(5,10)},S.x,S.z,[...mem,...gang(H)])},
  hurt(pl,trap=Math.random()<.38){for(let k=0;k<30;k++){const p=one(pl),[nx,nz]=one(wayN),d=Math.hypot(nx-p.x,nz-p.z);if(d<95||d>230||nearD(pl,nx,nz)<90||!awayOk(nx,nz)||!ahead(p,nx,nz))continue;const r=roadAt(nx,nz),o=(r?.hw||3)+.5,s=Math.random()<.5?1:-1,q=[nx-(r?.dz??0)*o*s,nz+(r?.dx??1)*o*s];if(!roomy(...q,1.1)||!unseen(pl,...q))continue;
      const H=trap?hideSpots(q[0],q[1],q[0]-nx,q[1]-nz,2+(Math.random()<.4),9,20):[];if(trap&&H.length<2)continue;const mem=[person(...q,clubT(),{hu:3})];if(!trap&&Math.random()<.4)mem.push(person(q[0]+.9,q[1]+.9,clubT()));return evGroup({k:'hurt',trap,st:'wait'},...q,[...mem,...gang(H)])}return false},
  lead(pl,trap=Math.random()<.45){const p=one(pl.filter(p=>!(p.car>=0)&&!p.st&&!roofAt(p.x,p.z,p.y)&&awayOk(p.x,p.z)));if(!p)return false;const q=openGround(p.x,p.z,35,75,.5,(x,z)=>unseen(pl,x,z));if(!q)return false;const D=openGround(p.x,p.z,65,105,1.2,(x,z)=>unseen(pl,x,z)&&Math.hypot(x-q[0],z-q[1])>35);if(!D)return false;
    const H=trap?hideSpots(D[0],D[1],D[0]-p.x,D[1]-p.z,2+(Math.random()<.5),5,13):[];if(trap&&H.length<2)return false;return evGroup({k:'lead',trap,st:'come',to:p.id,D},...q,[person(...q,clubT()),...trap?gang(H):[person(...D,clubT(),{hu:3})]])},
  hunted(pl){const p=one(pl.filter(p=>!p.st&&!roofAt(p.x,p.z,p.y)&&awayOk(p.x,p.z)));if(!p)return false;const q=openGround(p.x,p.z,48,85,.5,(x,z)=>unseen(pl,x,z));return!!q&&evGroup({k:'hunted',st:'run',to:p.id},...q,[person(...q,Math.random()<.4?gunT():clubT(),{hp:85})])},
  camp(pl){const p=one(pl),q=openGround(p.x,p.z,100,190,2.6,(x,z)=>unseen(pl,x,z)&&!placeAt(x,z,10)&&(roadAt(x,z)?.d??99)<60);if(!q)return false;const n=2+(Math.random()<.4),a0=rand(0,6.28);hostFire(...q);
    return evGroup({k:'camp',st:'sit'},...q,Array.from({length:n},(_,j)=>person(q[0]+Math.sin(a0+j*1.9)*1.65,q[1]+Math.cos(a0+j*1.9)*1.65,j?clubT():gunT())))},
  pass(pl){const p=one(pl),c=takeCar(pl);if(!c||p.car>=0||(roadAt(p.x,p.z)?.d??99)>38)return false;const m=wayNear(p.x,p.z);for(let k=0;k<12;k++){const i=Math.random()*wayN.length|0,[x,z]=wayN[i],d=nearD(pl,x,z);if(d<185||d>255||!awayOk(x,z))continue;const j=farNode(p.x,p.z,300),I=j<0?[]:wayIdx(i,j);if(!I.includes(m))continue;
      const W=carWay(I);if(W.length<70||!W.some(q=>Math.hypot(q[0]-p.x,q[1]-p.z)<45))continue;const a=W[1],b=W[3];if(!unseen(pl,...a))continue;parkCar(c,{x:a[0],z:a[1],yaw:Math.atan2(b[0]-a[0],b[1]-a[1])});c.npc={i:3,stop:0,back:0,tries:0,way:W};
      evGroup({k:'pass',st:'drive',c:c.i},...a,Array.from({length:1+(Math.random()*3|0)},()=>person(...a,clubT())));const w=wander[WN];w.mem.forEach((q,j)=>{const z=wanderIn(w,WN,j,...a);if(z)boardCar(z,c,j)});return true}return false}};
function evDrop(){const w=wander[WN];if(w)for(const m of w.mem){const z=zeds.get(m.z);if(z&&z.st!==3)zeds.delete(z.id)}if(wander.length>WN)wander.length=WN;const c=ev&&cars[ev.c];if(c&&c.q.ev){for(let n=0;n<c.seats.length;n++)if(c.seats[n]?.[0]==='@')c.seats[n]=null;if(!c.kept&&!c.seats.some(Boolean))stowCar(c)}evT=g.t+(!ev||ev.met?rand(1300,2100):rand(420,720));ev=null}      // one that nobody came near does not count
function evReset(){if(wander.length>WN)wander.length=WN;ev=null;evT=0;evLast='';evWho.clear();heliGone();heliDay=0}

// ---- every quarter of a second ----
const simWanderE=simWander;simWander=function(dt,pl,up){simWanderE(dt,pl,up);if(!evT)evT=g.t+rand(540,900);
  for(const p of pl){const q=evWho.get(p.id);if(!q)evWho.set(p.id,{x:p.x,z:p.z,t:g.t});else if(g.t-q.t>12){const dx=p.x-q.x,dz=p.z-q.z,l=Math.hypot(dx,dz);Object.assign(q,{x:p.x,z:p.z,t:g.t,d:l>18?[dx/l,dz/l]:null})}}
  for(const c of evCars()){const id=c.seats.find(s=>s&&s[0]!=='@');if(id){c.kept=1;c.usedAt=g.t}else if(!c.kept&&!stowed(c)&&ev?.c!==c.i&&!c.seats.some(Boolean)&&nearD(pl,c.x,c.z)>200)stowCar(c)}
  heliSim(pl);
  if(ev||g.t<evT||g.t<calmTill-400||hordeOn.on||!pl.some(p=>!p.st&&!p.safe)||wander.length<WN)return;evT=g.t+6;      // no place for it: try again soon
  const night=nightK>.5,W={strand:30,hurt:17,lead:16,hunted:13,camp:night?26:7,pass:night?6:17};delete W[evLast];let r=Math.random()*Object.values(W).reduce((a,b)=>a+b),k='strand';for(const q in W)if((r-=W[q])<0){k=q;break}
  if(EVMAKE[k](pl))evLast=k};
// called for the group from simWander. True: nothing else decides for them now
function evTick(w,st,pl,up,all){const E=w.ev;if(w.mem.every(m=>m.dead)){const c=cars[E.c];if(c?.q.ev&&nearD(pl,c.x,c.z)<60)c.kept=1;if(nearD(pl,w.x,w.z)>60||g.t-(E.end??=g.t)>40)evDrop();return true}
  const L=livingW(w),near=nearD(pl,w.x,w.z);for(const m of w.mem){const z=zeds.get(m.z);if(z&&z.st!==3){m.hp=z.hp;if(!E.over){m.px=z.x;m.pz=z.z}}else m.z=0}
  if(E.over&&!L.length&&!w.team||!L.length&&g.t>E.until&&near>WFAR-15){evDrop();return true}if(E.over)return false;
  if(E.st==='drive')return driveTick(w,E,L,pl);
  if(!E.wait||g.t>E.wait){const j=w.mem.findIndex(m=>!m.dead&&!m.z);if(j>=0){const m=w.mem[j],d=nearD(pl,m.px,m.pz);if(d<WFAR-15&&(d>75||d>12&&unseen(pl,m.px,m.pz,80))){const z=wanderIn(w,WN,j,m.px,m.pz);if(z){if(m.hu){z.hu=3;z.hp=m.hp=Math.min(z.hp,E.trap?90:30);z.bl=g.t+1e6;z.helpT=1e9;z.nd=0}if(m.hid)z.e={x:m.px,z:m.pz,r:.6,st:6,at:[E.x,E.z]}}}}}
  if(near<45){E.met=1;metSome(700)}if(!L.length){if(!E.met&&near>340)evDrop();return true}w.x=L[0].x;w.z=L[0].z;
  if(w.mood==='foe'){if(!E.sprung)E.sprung=1;for(const z of L)z.e=null;if(E.k!=='heli')E.out=1;return false}
  if(w.go!=='ev'){if(w.go!=='walk')return false;      // they guard, rob, talk or have their hands up
    if(E.k==='heli'&&g.t<E.until||E.sprung&&cars[E.c]&&L.some(z=>!z.hu)){w.go='ev';w.q=[];if(E.k!=='heli')toCar(w,E)}else{evOver(w);return false}}
  const danger=L.some(z=>[...zeds.values()].some(o=>o.st!==3&&!TYPES[o.t].gun&&Math.hypot(o.x-z.x,o.z-z.z)<15));pointW(w,L,all,st,danger);
  if(w.point){if(E.trap&&!E.sprung){const p=up.find(p=>p.id===w.point.id);if(p&&Math.random()<st*.8){w.point=null;spring(w,E,p,true)}}return true}
  let p=null,pd=70;for(const q of up){const d=Math.hypot(q.x-L[0].x,q.z-L[0].z),z=w.mem[0].z&&zeds.get(w.mem[0].z),e=z&&z.st!==3?Math.hypot(q.x-z.x,q.z-z.z):d;if(e<pd){pd=e;p=q}}
  TICK[E.k](w,E,L,p,pd,st,pl,danger);return true}
function evOver(w){const E=w.ev;if(E.over)return;E.over=1;for(const m of w.mem)m.px=undefined;for(const z of livingW(w))z.e=null;if(w.go==='ev')w.go='walk';w.path=[];w.coolTo=Math.max(w.coolTo,g.t+90)}
// the trap closes
function spring(w,E,p,foe){if(E.sprung)return;E.sprung=1;E.st='sprung';const L=livingW(w),z=L.find(z=>z.slot===0)||L[0];for(const q of L){q.e=null;if(q.hu===3&&E.trap)upAgain(w,q,100)}if(!z)return;sayW(w,z,one(WS.eSpring));
  if(foe||Math.random()<.22)return anger(w,p.id,'',1.4);w.style='rob';w.go='rob';w.who=p.id;w.robT=36;w.paid=0;w.bluff=w.begged=0;w.talk=g.t;soonW(w,1.8,L.find(q=>q!==z)||z,one(WS.hold))}
// thanks, a gift and maybe a hint
function thank(w,z,id,t=1.2){const c=ctx(w,z,id);if(!c)return;trust(w,id,3);fameAdd(c.n,1.2);w.talk=g.t;const[k,n]=one([['am9',16],['shell',6],['am5',16],['medkit',1],['band',2],['coin',35],['soup',2],['cig',5],['mag1',1]]);soonW(w,t,z,one(c.solo?WS.eThanks1:WS.eThanks),()=>gestW(z,'em_wave'));
  soonW(w,t+2.6,z,one(WS.eGive),()=>{const p=everyone().find(q=>q.id===id);if(p)handOver(z,p,{k,n})});
  if(Math.random()<.6){const q=ctx(w,z,id),a=TOPIC.loot.a(q);soonW(w,t+5.6,z,one(WS.eTip));soonW(w,t+7.4,z,a,()=>q.fns.forEach(f=>f()))}}

// ---- getting into the car and away ----
function toCar(w,E){E.st='board';E.boardT=g.t+70;for(const z of livingW(w))z.e=null}
// close to where they should stand, but something or somebody is in the way: after a few seconds that is close enough
const nearLong=(z,d,r)=>{if(d>r)z.nlT=0;else if(!z.nlT)z.nlT=g.t;return d<=r&&g.t-z.nlT>6};
// until the driver is in, the others wait a few steps out from their doors: there has to be a way round the car
const offDoor=(c,q,k=1.9)=>{const d=Math.hypot(q[0]-c.x,q[1]-c.z)||1;return[q[0]+(q[0]-c.x)/d*k,q[1]+(q[1]-c.z)/d*k]};
function boardTick(w,E,L){const c=cars[E.c],A=L.filter(z=>z.hu!==3);if(!c||!A.length||c.seats.some(s=>s&&s[0]!=='@')||g.t>E.boardT||!ready(c)){for(const z of L)if(z.ride)getOut(z);if(c)c.kept=1;return evOver(w)}
  if(isOpen(caLid(c))){const z=A[0],q=carSpot(c,'shuthood');z.e={x:q.x,z:q.z,v:2.6,r:.5,snap:1,face:q.face};
    // the others go to their doors, so that nobody stands in the way of the one at the hood
    A.forEach((o,s)=>{if(!s||o.ride||!c.K.seats[s])return;const q=exitSpot(c,s);if(!q)return;const[x,z]=offDoor(c,q);o.e={x,z,v:2.4,r:.6}});if(E.shut){if(g.t>E.shut){setOpen(caLid(c),false);z.e=null}}else if(Math.hypot(z.x-q.x,z.z-q.z)<.3||nearLong(z,Math.hypot(z.x-q.x,z.z-q.z),3)){z.nlT=0;npcDoes(z,'shuthood',c);E.shut=g.t+.35}return}
  let n=0;for(const z of A){if(z.ride){n++;continue}const s=A.indexOf(z);if(s>=c.seats.length)continue;if(c.seats[s]){continue}const q=exitSpot(c,s)||[c.x,c.z],d=Math.hypot(z.x-q[0],z.z-q[1]);z.e={x:q[0],z:q[1],v:E.sprung?4.6:2.8,r:.5,snap:1,face:c.yaw+(c.K.seats[s][0]>0?-1.57:1.57)};if(s&&!npcD(c)){const[x,y]=offDoor(c,q);Object.assign(z.e,{x,z:y,snap:0});z.nlT=0;continue}if(d<.35||nearLong(z,d,s?2.2:3.2))boardCar(z,c,s)}
  if(n>=Math.min(A.length,c.seats.length)){if(!E.go)E.go=g.t+1.6;else if(g.t>E.go){E.st='drive';c.npc.wait=0;E.driveAt=g.t}}}
function driveTick(w,E,L,pl){const c=cars[E.c],d=c?nearD(pl,c.x,c.z):1e9,z=c&&zeds.get(+(c.seats[0]||'@0').slice(1)),D=c?.npc;w.x=c?.x??w.x;w.z=c?.z??w.z;
  const coming=E.k==='pass'&&!E.beep&&g.t-E.at<80;if(d>(coming?310:225)||!coming&&d>165&&unseen(pl,c.x,c.z)||!L.length){if(!L.length&&c)c.kept=1;evDrop();return true}
  if(!z||z.st===3||D.tries>5||D.done){for(const q of L)if(q.ride)getOut(q);c.kept=1;evOver(w);if(w.mood==='foe'){for(const q of L)q.al=14}return true}
  if(!E.beep&&d<26){E.beep=1;if(E.k==='pass'||!E.sprung){horn(c);net.event({k:'carhorn',c:c.i})}}return true}

// ---- what each kind does ----
const evStand=(z,x,y,o)=>z.e={x,z:y,r:.6,...o},look1=(z,p)=>()=>{const q=everyone().find(o=>o.id===p.id)||p;return Math.atan2(q.x-z.x,q.z-z.z)},actor=(w,L)=>L.find(z=>z.slot===0);
const TICK={
  strand(w,E,L,p,pd,st,pl){const c=cars[E.c],z=actor(w,L)||L.find(z=>!w.mem[z.slot].hid),T=PART[E.part];if(E.st==='board')return boardTick(w,E,L);
    const thief=c.seats.find(s=>s&&s[0]!=='@');if(thief){c.kept=1;const q=everyone().find(o=>o.id===thief);if(E.trap&&q)return spring(w,E,q,true);if(z)sayW(w,z,one(WS.eSteal));trust(w,thief,-5);fameAdd(nameOf(thief),-1.5);if(L.some(z=>!TYPES[z.t].hand)&&Math.random()<.6)anger(w,thief,'',.4);else evOver(w);return}
    if(!z){if(E.trap&&!E.sprung&&p){spring(w,E,p,true);return}c.kept=1;return evOver(w)}
    if(Math.hypot(c.x-E.x,c.z-E.z)>4){E.x=c.x;E.z=c.z}
    if(E.st==='fix'){const q=carSpot(c,T.do,E.w|0);z.e={x:q.x,z:q.z,v:2.4,r:.5,snap:1,face:q.face};for(const o of L)if(o!==z&&!w.mem[o.slot].hid&&Math.hypot(o.x-q.x,o.z-q.z)<1.7){const f=q.face;if(o.gk)doW(o,'');evStand(o,q.x-Math.sin(f)*2.1+Math.cos(f)*1.2,q.z-Math.cos(f)*2.1-Math.sin(f)*1.2,{v:1.6,face:f})}      // makes room
      if(!E.workT){if(Math.hypot(z.x-q.x,z.z-q.z)<.3||(E.slow+=st)>14){E.workT=g.t+CAW[T.do]*.97;if(E.part==='hp'||E.part==='bat')setOpen(caLid(c),true);npcDoes(z,T.do,c,E.part==='tyre'?E.w:+(E.part==='bat'&&caDead(c)))}return}
      if(g.t<E.workT)return;if(E.part==='fuel')c.fuel=Math.max(c.fuel,CAN_L*.8);if(E.part==='tyre'){c.tm|=1<<E.w;c.ty=[0,1,2,3,4,5].filter(j=>c.tm>>j&1).length}if(E.part==='bat'){c.bat=1;c.pulled=1}if(E.part==='hp')c.hp=Math.max(c.hp,45);carsT=0;bagDirty=true;E.workT=0;E.st='wait'}
    const A=carPt(c,c.K.W/2+1,1.1);
    if(!E.trap&&!lacks(c)&&E.st==='wait'){E.st='thank';E.tT=g.t+10.5;const id=E.by??p?.id;c.hz=0;carsT=0;sayW(w,z,one(WS.eWorks));if(id!==undefined)thank(w,z,id,1.6)}
    if(E.st==='thank'){if(p)evStand(z,...A,{v:1.6,face:look1(z,p)});if(g.t>E.tT){sayW(w,z,one(WS.eRoll));toCar(w,E)}return}
    // the others: one keeps an eye on the road, one sits down for a while
    for(const q of L)if(q!==z&&!w.mem[q.slot].hid){if(!q.e)evStand(q,q.x,q.z,{face:()=>c.yaw+1.57+Math.sin(g.t*.3+q.id)*1.3});if(!q.gk&&g.t>(q.sitT||0)){q.sitT=g.t+rand(40,80);if(pd>20)gestW(q,'em_sit')}}
    if(p&&pd<48&&!(E.callT>g.t)&&sight(z.x,z.y+1.6,z.z,p.x,p.y+eyeH(p),p.z)){E.callT=g.t+(E.told?30:rand(9,14));if(!E.told){gestW(z,'em_wave');if(pd>8)sayW(w,z,one(WS.eCall))}}
    const close=p&&pd<(p.car>=0?12:8.5);if(close&&!E.told){E.told=1;E.hi=g.t;w.talk=g.t;soonW(w,.5,z,one(WS.eStop));soonW(w,3.2,z,eSay(w,one(T.at))+'. Do you have '+T.s+'?',()=>gestW(z,'em_point'))}
    if(p&&pd<(E.told?18:48))evStand(z,...(E.told&&pd>4&&pd<9?[z.x,z.z]:A),{v:1.7,r:E.told?2.2:.6,face:look1(z,p)});else evStand(z,...A,{v:1.5,face:()=>c.yaw-1.57+Math.sin(g.t*.25)*1.2});
    if(E.trap&&E.told&&pd<10&&!(p.car>=0)){if((E.trig-=st)<0)spring(w,E,p)}
    else if(E.told&&pd>40&&g.t-E.hi>20&&!E.bye){E.bye=1;if(!E.trap&&E.near2)soonW(w,.1,z,'Come back if you find '+T.s+'!')}},
  hurt(w,E,L,p,pd,st){const z=actor(w,L);if(!z){for(const q of L)if(!E.trap&&!E.cry){E.cry=1;sayW(w,q,one(WS.eWake))}return E.trap&&p?spring(w,E,p,true):evOver(w)}const o=L.find(q=>q!==z&&!w.mem[q.slot].hid);
    if(z.hu!==3){if(E.trap&&p)return spring(w,E,p);if(p)thank(w,z,p.id,2.5);E.st='up';const id=p?.id;evOver(w);if(id!==undefined){w.go='meet';w.who=id;w.stop=g.t+26;w.talk=g.t}return}
    if(pd<52&&!E.seen){E.seen=g.t;if(!E.trap)z.bl=g.t+200;z.helpT=1e9;E.cT=0}if(E.seen&&pd<45&&g.t>E.cT){E.cT=g.t+rand(9,16);if(o&&Math.random()<.6){sayW(w,o,one(WS.eBleed));gestW(o,'em_wave')}else sayW(w,z,one(E.trap?WS.eFake:WS.help))}
    if(o)evStand(o,z.x+.95,z.z+.5,{face:pd<16?look1(o,p):Math.atan2(z.x-o.x,z.z-o.z),st:pd<16?0:2});if(E.trap&&p&&pd<3.6&&!(p.car>=0)&&(E.trig=(E.trig||0)+st)>1)spring(w,E,p)},
  lead(w,E,L,p0,pd0,st,pl){const z=actor(w,L),p=everyone().find(q=>q.id===E.to);if(!z)return evOver(w);const f=w.mem[1]?.z&&zeds.get(w.mem[1].z),d=p?Math.hypot(p.x-z.x,p.z-z.z):99,T=w.mem[1];
    if(f&&f.st!==3&&!E.trap&&f.hu===3&&!E.there)f.bl=g.t+150;
    if(!p||p.st||d>75)return void((E.lost=(E.lost||0)+st)>6&&evOver(w));E.lost=0;
    if(E.st==='come'){evStand(z,p.x,p.z,{v:4.9,r:5.5,face:look1(z,p)});if(d<30&&!E.cried){E.cried=1;sayW(w,z,one(WS.eCry))}if(d<7.5){E.st='ask';E.askT=g.t+45;w.talk=g.t;soonW(w,.6,z,one(WS.eAsk),()=>gestW(z,'em_point'))}return}
    if(E.st==='ask'){evStand(z,z.x,z.z,{r:3,face:look1(z,p)});if(g.t>E.askT){sayW(w,z,one(WS.eNo));evOver(w)}return}
    const D=Math.hypot(E.D[0]-z.x,E.D[1]-z.z);
    if(E.st==='lead'){if(D<(E.trap?3:2)){E.st='there';E.there=g.t;if(!E.trap&&f){sayW(w,z,one(WS.eThere));gestW(z,'em_point');f.bl=g.t+170}return}if(d>13){evStand(z,z.x,z.z,{r:1,face:look1(z,p)});if(!(E.hT>g.t)){E.hT=g.t+rand(8,12);sayW(w,z,one(WS.eCome));gestW(z,'em_come')}}else if(d<9||z.mv)evStand(z,...E.D,{v:d<5?4:3.1,r:.8});return}
    if(E.trap){evStand(z,z.x,z.z,{r:3,face:look1(z,p)});if(!E.odd){E.odd=1;sayW(w,z,one(WS.eOdd))}if(d<11&&g.t-E.there>2.6||g.t-E.there>25)spring(w,E,p);return}
    if(T.dead){if(!E.cry){E.cry=1;sayW(w,z,one(WS.eLate))}return evOver(w)}evStand(z,E.D[0]+.95,E.D[1]+.5,{st:d>6?2:0,face:f?Math.atan2(f.x-z.x,f.z-z.z):0});if(f&&f.hu!==3){thank(w,z,p.id,2.8);evOver(w);w.go='meet';w.who=p.id;w.stop=g.t+28;w.talk=g.t}},
  hunted(w,E,L,p0,pd0,st,pl){const z=actor(w,L),p=everyone().find(q=>q.id===E.to);if(!z||!p)return evOver(w);const d=Math.hypot(p.x-z.x,p.z-z.z);
    if(!E.zs){let n=0;const a0=Math.atan2(z.x-p.x,z.z-p.z);for(let k=0;k<40&&n<3+(Math.random()<.5);k++){const a=a0+rand(-.8,.8),r=rand(13,20),x=z.x+Math.sin(a)*r,y=z.z+Math.cos(a)*r;if(!inFree(x,y)||deepWater(x,y))continue;addZed(x,y,pickType(x,y));const q=zeds.get(zid-1);q.bt=z.id;q.sw=1;q.hc=areaOf(x,y);n++}E.zs=1}
    const left=[...zeds.values()].filter(o=>o.st!==3&&!TYPES[o.t].gun&&Math.hypot(o.x-z.x,o.z-z.z)<32).length;if(!left){E.calm=(E.calm||0)+st;if(E.calm>2){const k=d<50;if(k){soonW(w,.3,z,one(WS.ePhew));thank(w,z,p.id,3.4)}evOver(w);if(k){w.go='meet';w.who=p.id;w.stop=g.t+30;w.talk=g.t}return}}else E.calm=0;
    if(d<60&&!(E.cT>g.t)&&left){E.cT=g.t+rand(6,10);sayW(w,z,one(WS.eRun))}if(d<11||left&&z.hp<40)E.st='fight';evStand(z,p.x,p.z,{v:5.2,r:6,face:look1(z,p),run:1});if(d>120||g.t-E.at>150)evOver(w)},
  camp(w,E,L,p,pd,st,pl,danger){const f=[...fires.values()].find(f=>Math.hypot(f.x-E.x,f.z-E.z)<1);if(f&&f.t<90)f.t=150;
    if(g.t>E.until&&!(pd<25)||!f){sayW(w,one(L),one(WS.eMove));return evOver(w)}
    for(const z of L){const m=w.mem[z.slot];z.sx??=m.px;z.sz_??=m.pz;evStand(z,z.sx,z.sz_,{face:Math.atan2(E.x-z.x,E.z-z.z)});if(!z.gk&&!(z.ju>performance.now())&&!danger&&Math.hypot(z.x-z.sx,z.z-z.sz_)<.8)gestW(z,'em_sit')}
    if(p&&pd<13&&!E.told&&sight(L[0].x,L[0].y+1,L[0].z,p.x,p.y+1.4,p.z)){E.told=1;w.talk=g.t;sayW(w,L[0],one(WS.eFire))}else if(pd<30&&g.t>(E.cT||0)&&g.t-w.talk>8){E.cT=g.t+rand(14,26);const z=one(L);if(Math.random()<.5&&L.length>1)one(WS.idle).forEach((s,i)=>soonW(w,i*2.4,L[(L.indexOf(z)+i)%L.length],s));else sayW(w,z,one(WS.eFire2))}},
  pass(w){evOver(w)},
  heli(w,E,L,p,pd,st,pl){const H=heliC,A=L.filter(z=>z.hu!==3);if(!H||!A.length)return evOver(w);if(g.t>E.until&&!(pd<30)||g.t>E.until+240){sayW(w,A[0],one(WS.eWalk));return evOver(w)}
    // all round the wreck, looking out
    A.forEach((z,n)=>{const q=w.mem[z.slot];z.sx??=q.px;z.sz_??=q.pz;const a=Math.atan2(z.sx-H.x,z.sz_-H.z);evStand(z,z.sx,z.sz_,{v:2.4,st:n%2?2:0,face:()=>p&&pd<45?look1(z,p)():a+Math.sin(g.t*.4+z.id*2)*.8})});
    const hurt1=L.find(z=>z.hu===3);if(hurt1){hurt1.bl=g.t+200;if(pd<40&&g.t>(E.hT||0)){E.hT=g.t+rand(14,22);sayW(w,hurt1,one(WS.help))}}
    if(pd<60&&g.t>(E.cT||0)){E.cT=g.t+rand(11,20);if(pd>30)sayW(w,one(A),one(WS.eRadio))}
    if(p&&pd<(E.hot?34:27)&&A.some(z=>seeP(z.x,z.y+1.6,z.z,p))){      // any of them: the wreck hides you from the others
      if(E.hot){sayW(w,A[0],one(WS.eHot));return anger(w,p.id,'',.35)}if(w.coolTo>g.t&&pd>14)return;w.go='guard';w.who=p.id;w.talk=g.t;w.near=w.pokes=0;sayW(w,A[0],one(WS.eHalt))}}};

// ---- they do as the event says ----
const calmWE=calmW;calmW=function(z,T,w,dt){const E=w.ev;if(!E||E.over||w.go!=='ev'||w.point||w.feud)return calmWE(z,T,w,dt);if(z.m!=='post'){z.m='post';z.path=null}const e=z.e;z.st=0;if(!e){z.mv=0;return}
  const d=Math.hypot(e.x-z.x,e.z-z.z),r=e.r||.6;if(d>(z.mv?r:r+.45)){if(z.gt>g.t&&!e.run)return;z.mv=1;if(z.gk||z.ju>performance.now())doW(z,'');z.st=1;walkTo(z,e.x,e.z,(e.v||1.8)*(z.hp<35?.8:1),dt);return}
  if(e.snap&&d>.02){const k=Math.min(1,dt*6);z.x=lerp(z.x,e.x,k);z.z=lerp(z.z,e.z,k)}z.mv=0;z.st=e.st||0;const f=e.at?Math.atan2(e.at[0]-z.x,e.at[1]-z.z):typeof e.face==='function'?e.face():e.face;if(f!==undefined)z.yaw=turn(z.yaw,f,dt*5)};
const simPersonE=simPerson;simPerson=function(z,T,dt,up){const E=z.ride?null:wanderOf(z)?.ev;
  if(E&&!E.over&&E.k==='hunted'&&E.st==='run'&&!z.hu&&!z.shot&&wanderOf(z).go==='ev'){const k=Math.exp(-7*dt);z.kx*=k;z.kz*=k;z.stg=Math.max(0,z.stg-dt);z.v=0;if(!isDown(z))calmW(z,T,wanderOf(z),dt);z.y=standAt(z.x,z.z,z.y);return}      // runs, and does not stop to fight
  if(!z.ride)return simPersonE(z,T,dt,up);const c=cars[z.ride.c];if(!c||c.seats[z.ride.n]!==npcId(z)){z.ride=null;return}const p=seatAt(c,z.ride.n);z.x=p.x;z.z=p.z;z.y=p.y-.5;z.yaw=c.yaw;z.v=0;z.st=0;z.kx=z.kz=z.stg=0;z.al=0;z.hu=0;
  if(z.shot){z.shot=0;const w=wanderOf(z);if(w&&w.mood!=='foe'){trust(w,z.tg,-4);w.mood='foe';w.hurt=1}}};
const careWE=careW;careW=function(z,w,L,dt){return w.ev&&!w.ev.over?false:careWE(z,w,L,dt)};
const wanderDiedE=wanderDied;wanderDied=function(z){if(z.ride)getOut(z);wanderDiedE(z)};
const clearHomeE=clearHome;clearHome=function(){clearHomeE();evReset()};

// ---- talking about it ----
const evWord=s=>/\b(crash(ed)?|go down|shot down|styrtet)\b.*\b(why|how|what|hvorfor)\b|\b(why|how|what|hvorfor)\b.*\b(crash(ed)?|go down|shot down|styrtet?)\b/i.test(s)?'why':/\b(what now|your plan|will you do|what are you going to do|planen)\b/i.test(s)?'plan':/\b(from (up )?(there|the air)|valley look|ovenfra)\b/i.test(s)?'up':/\b(army|military|rescue|backup|h[æe]ren|milit[æe]ret)\b/i.test(s)?'army':/\b(what happened|what'?s wrong|problem|hva (skjer|har)|galt)\b/i.test(s)?'what':/\b(where|hvor)\b/i.test(s)?'where':/\b(alone|just you|how many|trap|trust|lying|felle|alene|lyver)\b/i.test(s)?'alone':/\b(sit|sitte)\b/i.test(s)?'sit':/^\W*(no|nope|nei|sorry|can'?t)\b/i.test(s)?'no':/\b(yes|yeah|yep|ok|okay|sure|lead|coming|help you|ja|greit|kommer)\b/i.test(s)?'yes':/\b(hurt|wounded|crash|skadet)\b/i.test(s)?'saw':'';
// what you can ask the soldiers
const HEQ={why:['What made you crash?','eWhy'],plan:['What will you do now?','ePlan'],up:['What does the valley look like from up there?','eUp'],army:['Is the army coming back?','eArmy']};
function evAnswer(c,k){const{w,z,id}=c,E=w.ev,T=PART[E.part],one1=w.mem.filter(m=>!m.dead&&!(m.hid&&!E.sprung)).length<2;w.talk=g.t;
  if(E.k==='strand'){if(k==='what'||k==='yes')return answer(w,z,eSay({mem:one1?[1].map(()=>({dead:0})):w.mem},one(T.at))+'. '+cap1(T.s)+' would do it'),1;
    if(k==='where'){if(E.trap&&Math.random()<.5)return answer(w,z,one(WS.eLook)),1;const L=E.part==='fuel'?GAS.map(p=>({x:p[0],z:p[1],n:'Gas pumps'})):boxes.filter(b=>b.k==='toolchest').map(b=>({x:b.x,z:b.z,n:'Garage with tools'})),b=L.sort((a,b)=>Math.hypot(a.x-z.x,a.z-z.z)-Math.hypot(b.x-z.x,b.z-z.z))[0];if(!b)return 0;E.near2=1;return answer(w,z,one(E.part==='fuel'?WS.ePump:WS.eGarage),()=>markFor(id,b.x,b.z,b.n)),1}
    if(k==='alone'){if(E.trap)E.trig=Math.min(E.trig,3.5);return answer(w,z,E.trap?one(WS.eBite1):one1?one(WS.eMe):one(WS.eSee)),1}
    if(k==='no'){trust(w,id,-.3);answer(w,z,one(WS.eNo));if(E.trap&&Math.random()<.5)E.trig=1.5;return 1}}
  if(E.k==='hurt'){if(k==='what'||k==='saw')return answer(w,z,E.trap?one(WS.eLeg):one(WS.eHurt)),1;if(k==='alone')return answer(w,z,E.trap?one(WS.eLeft):one(WS.eWas)),1;if(k==='no')return answer(w,z,one(WS.eNo)),1}
  if(E.k==='lead'&&E.st!=='come'){if(k==='yes'&&E.st==='ask'){E.st='lead';trust(w,id,.5);return answer(w,z,one(WS.eThis),()=>gestW(z,'em_come')),1}if(k==='no'){answer(w,z,one(WS.eNo),()=>{if(E.st==='ask')evOver(w)});return 1}
    if(k==='what'||k==='saw')return answer(w,z,E.trap?one(WS.eRush):one(WS.eArt)),1;if(k==='where')return answer(w,z,one(WS.eFar)),1;if(k==='alone')return answer(w,z,E.trap?one(WS.eSay):one(WS.eRob)),1}
  if(E.k==='camp'&&k==='sit'){if(E.fed)answer(w,z,one(WS.eStay));else{E.fed=1;trust(w,id,1.5);answer(w,z,one(WS.ePot),()=>handOver(z,c.p,{k:'soup',n:1}))}return 1}
  if(E.k==='heli'&&HEQ[k]){trust(w,id,(w.hq??=new Set()).has(k)?0:.4);w.hq.add(k);return answer(w,z,one(WS[HEQ[k][1]])),1}
  if(E.k==='heli'&&k==='saw'){if(E.saw)return answer(w,z,one(WS.eTwice)),1;E.saw=1;trust(w,id,1.4);const h=c.L.find(q=>q.hu===3);return answer(w,z,h?one(WS.eAff):one(WS.eWell)),1}return 0}
const talkToE=talkTo;talkTo=function(w,z,id,s,key){const E=w.ev;if(!E||E.over||w.mood==='foe'||w.go==='rob'||w.go==='held'||key?.startsWith('th:')||!key&&threatOf(s))return talkToE(w,z,id,s,key);const c=ctx(w,z,id);if(!c)return;
  const k=key?.startsWith('ev:')?key.slice(3):key?'':evWord(s);if(k&&evAnswer(c,k))return;
  if(E.trap&&!E.sprung){w.talk=g.t;return answer(w,z,key==='name'||/\bname|hvem\b/i.test(s)?whoIs(z.k).n+'. '+one(WS.eAfter):one(WS.eLater))}
  const go=w.go;talkToE(w,z,id,s,key);if(go==='ev'&&(w.go==='meet'||w.go==='guard'))w.go='ev'};
const sayingsE=sayings_;sayings_=function(w,z,id){const E=w.ev;if(!E||E.over||w.mood==='foe'||w.go==='rob'||w.go==='held')return sayingsE(w,z,id);const T=PART[E.part],c=ctx(w,z,id);if(!c)return[];const q=(k,s)=>['ev:'+k,s],th=c.p.w?['hands','arms','loot'].map(k=>['th:'+k,DEMAND[k][0]]):[];
  if(E.k==='strand')return E.st==='wait'?[q('what','What happened?'),['need:'+T.k+':'+T.n,'I have '+T.s+' for you'],q('where','Where can I find '+T.s+'?'),q('alone','Are you alone out here?'),q('no','Sorry, I can\'t help you'),['name','Who are you?'],...th]:[['name','Who are you?'],...th];
  if(E.k==='hurt')return[['give:band','Hold still. I have a bandage'],q('what','What happened to you?'),q('alone','Are you alone?'),q('no','I can\'t help you'),...th];
  if(E.k==='lead')return E.st==='ask'?[q('yes','Ok. Lead the way'),q('what','What happened?'),q('where','Where is it?'),q('alone','How do I know this isn\'t a trap?'),q('no','No. I\'m sorry'),...th]:[['give:band','Hold still. I have a bandage'],q('where','How far is it?'),q('no','I changed my mind'),...th];
  if(E.k==='camp')return[q('sit','Mind if I sit with you?'),...sayingsE(w,z,id)];if(E.k==='heli')return[...E.saw?[]:[q('saw','I saw you go down. Is anyone hurt?')],...Object.keys(HEQ).filter(k=>!w.hq?.has(k)).map(k=>q(k,HEQ[k][0])),...sayingsE(w,z,id)];return sayingsE(w,z,id)};
const gotGiftE=gotGift;gotGift=function(id,kind,i){const z=zeds.get(i),w=z&&z.cp>=100&&wanderOf(z),E=w?.ev;if(E&&!E.over&&kind==='need'&&E.k==='strand'&&z.st!==3){const T=PART[E.part],a=actor(w,livingW(w))||z,c=cars[E.c];if(w.mood==='foe'||w.go==='rob')return gotGiftE(id,'ammo',i);w.talk=g.t;
    if(E.trap){const p=everyone().find(q=>q.id===id);answer(w,a,one(WS.eEasy),()=>p&&spring(w,E,p));return}
    if(E.st!=='wait'||!lacks(c)){hostDrop({k:T.k,n:T.n},z.x+.6,z.z+.6,z.y);return answer(w,a,one(WS.eKeep))}
    E.by=id;E.st='fix';E.slow=0;E.workT=0;E.w=[0,1,2,3].find(j=>!(c.tm>>j&1))??0;gestW(a,'pick');return answer(w,a,one(WS.eSerious))}
  if(E&&!E.over&&kind==='band'&&(E.k==='heli')&&aidDown(ctx(w,z,id))){E.hot=0;const p=ctx(w,z,id);trust(w,id,2.5);soonW(w,4.2,livingW(w).find(q=>q.hu!==3)||z,one(WS.eSorry),()=>{const q=livingW(w).find(q=>q.hu!==3);if(q)handOver(q,p.p,{k:'am5',n:30})});return}
  gotGiftE(id,kind,i)};

// ---------- the helicopter that comes down. Everyone gets where and when (heliC) from the host and draws it from the clock ----------
const HFALL=12,HBURN=420,HSTAY=960;let wreckM=null,wreckS=[];
// t0: when the trouble starts, a: the way it was flying
function heliCrash(pl,at){const p=one(pl.filter(p=>!p.safe));if(!p||ev||heliC)return false;const q=at||openGround(p.x,p.z,95,175,5.5,(x,z)=>(roadAt(x,z)?.d??99)>9&&(roadAt(x,z)?.d??99)<90&&!placeAt(x,z,6)&&nearD(pl,x,z)>85);if(!q)return false;
  heliC={x:r1(q[0]),z:r1(q[1]),a:r3(rand(0,6.28)),t:r1(g.t+1),c:0};heliSend=0;const n=2+(Math.random()*4|0),mem=[],dead=n>2&&Math.random()<.6?1:0,hurt=Math.random()<.55?1:0,spots=[-.1,1.35,2.6,-2.2,-1.15].sort(()=>Math.random()-.5);      // clear of the crate, the tail and the one who lies there
  for(let j=0;j<n-dead;j++){const s=j===n-dead-1&&hurt&&n-dead>1,a=heliC.a+(s?.8:spots[j]+rand(-.14,.14)),d=s?4.6:rand(5,6.4),x=q[0]+Math.sin(a)*d,z=q[1]+Math.cos(a)*d;mem.push(person(x,z,W0+(s||Math.random()<.25?0:3),{k:SOL+(Math.random()*9e4|0),hp:rand(60,100),...(s?{hu:3}:{})}))}
  evGroup({k:'heli',st:'out',hot:Math.random()<.35,wait:g.t+HFALL+5,dead},...q,mem,{style:'wary'});ev.until=g.t+HFALL+rand(420,620);return true}
function heliSim(pl){const H=heliC;if(!H){const d=dayOf(g.t);if(!heliDay)heliDay=d;if(d>heliDay){heliDay=d;evT0=d>2&&Math.random()<.055?g.t+rand(40,300):0}if(evT0&&g.t>evT0){if(ev||hordeOn.on||nightK>.6)evT0=g.t+30;else if(heliCrash(pl))evT0=0;else evT0=g.t+5}return}
  const age=g.t-H.t-HFALL;if(age>0&&!H.hit){H.hit=1;noise(H.x,H.z,120,'');for(const z of zeds.values()){const d=Math.hypot(z.x-H.x,z.z-H.z);if(z.st!==3&&d<8)hitZed(z.id,220*(1-d/9),(z.x-H.x)/(d||1)*6,(z.z-H.z)/(d||1)*6,'heli',0,8);else if(z.st===0&&!TYPES[z.t].gun&&d<100)z.inv={x:H.x+rand(-5,5),z:H.z+rand(-5,5),t:80}}}
  if(age>1&&!H.c){const s=Math.sin(H.a),k=Math.cos(H.a);H.c=1;showCrate(oid++,r1(H.x+k*4.2-s*2),r1(H.z-s*4.2-k*2),30);objT=0;if(ev?.dead){const x=H.x-k*3.1+s*1.5,z=H.z+s*3.1+k*1.5;addZed(x,z,W0+3);const q=zeds.get(zid-1);Object.assign(q,{k:SOL+(Math.random()*9e4|0),cp:99,slot:0,hp:0,st:3,dt:0,dx:0,dz:0,hd:0,bd:1,cnt:1})}}
  if(age>HSTAY&&nearD(pl,H.x,H.z)>170&&ev?.k!=='heli'){heliGone();net.event({k:'evh',h:0})}}


function heliGone(){heliC=null;evT0=0;if(wreckM)wreckM.visible=false;for(const o of wreckS)o.off=true;wreckS=[]}
const okHeli=h=>h&&[h.x,h.z,h.a,h.t].every(Number.isFinite)?{x:clamp(h.x,-LIM,LIM),z:clamp(h.z,-LIM,LIM),a:h.a%6.3,t:clamp(h.t,-1e4,1e7),c:h.c?1:0}:null;
function wreckModel(){const g=new THREE.Group(),b=new Build(),c='#3d4335',d='#1d1e1b',e='#2a2d2b';
  b.M=mat4(0,.72,0,1,1,1,0,.1,.42);b.loft([[-2.6,.5,.55,-.2],[-1.6,1.05,1.1,0],[.6,1.1,1.15,0],[1.9,.85,.8,.05],[2.5,.35,.3,.2]],(k,i)=>k>1?d:c,10,mat4(0,0,0,1,1,1,0,Math.PI/2),.7);b.bev(0,.3,1.7,1.5,.7,1,'#14181a',0,.35);for(const s of[-1,1]){b.box(s*1.08,.25,-.2,.05,.8,1.3,'#101314');b.box(s*.98,-.9,.1,.1,.1,3.2,e,0,0,s*.3)}b.box(0,1.25,-.1,.9,.5,1.6,d);b.cyl(0,1.62,-.1,.1,.14,.4,e,8);b.box(0,.1,2.62,.5,.35,.1,d);
  for(const[a,l,t]of[[.5,3.1,.16],[2.2,1.4,-.2],[3.7,2.2,.1]])b.box(Math.sin(a)*l/2,1.84,Math.cos(a)*l/2,.26,.04,l,e,a,t);
  // the tail broke off and lies beside it
  b.M=mat4(-1.5,.36,-4.4,1,1,1,.55,.04,.3);b.cyl(0,0,0,.18,.42,4,c,8,1,-Math.PI/2).extr([[-2.3,-.1],[-2.8,1.3],[-2.2,1.3],[-1.5,-.1]],.12,'#33382d');b.box(.16,.7,-2.4,.04,1.5,.14,e,0,0,.5);b.M=null;
  b.box(3.4,.05,1.5,.26,.04,3,e,.9);b.box(-3.2,.06,2.4,.26,.04,1.6,e,2.1,.05);b.box(2.3,.14,-2.2,.7,.05,.9,c,.5,.2,.1);b.box(-2.6,.1,-.6,.5,.04,.6,'#14181a',1.1,.12);b.box(1.5,.2,3.5,.45,.35,.5,d,.6,.2);b.box(-.8,.12,4.2,.3,.2,.3,e,1.7);
  g.add(mesh(b));const s=new THREE.Mesh(new THREE.CircleGeometry(4.6,20).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({color:lin('#15130f'),transparent:true,opacity:.62,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));s.scale.set(1,1,1.35);g.ground=s;g.add(s);
  g.fire=[];for(const[x,y,z,k]of[[0,1.5,-.5,2.6],[.5,1.3,-1.1,2],[-.6,1.2,.3,1.9],[.3,1,1,1.5],[-1.6,.5,-3.4,1.3]]){const f=new THREE.Mesh(flameG,flameM[g.fire.length%3]);f.position.set(x,y,z);f.k=k;g.add(f);g.fire.push(f)}return g}
wreckM=wreckModel();wreckM.visible=false;scene.add(wreckM);
// where it is, u from 0 (something is wrong) to 1 (the ground)
function heliPath(H,u){const s=Math.sin(H.a),k=Math.cos(H.a),d=250*(1-u)*(1-u*.25),y0=height(H.x,H.z);return{x:H.x-s*d+k*Math.sin(u*7)*16*(1-u),y:y0+1.2+46*(1-Math.pow(u,2.3)),z:H.z-k*d-s*Math.sin(u*7)*16*(1-u),a:H.a+(u>.35?Math.pow((u-.35)/.65,2)*9.42*2/1.5:0),p:.12+u*.25,r:Math.sin(u*19)*.18*u}}
let evPuff=0;const darkPuff=(...a)=>{smokePuff(...a);SMK[(smk-1)%SMK.length].material.color.setScalar(lerp(.13,.04,nightK))};      // burning oil
const _hev=new THREE.Vector3();
function evLook(dt,now){const H=heliC;if(mode==='menu'||!H){wreckM.visible=false;return}const t=g.t-H.t,u=t/HFALL;
  if(u>=0&&u<1){const q=heliPath(H,u);if(!H.said){H.said=1;log('The helicopter is in trouble')}heliM.visible=true;heliM.position.set(q.x,q.y,q.z);heliM.rotation.set(q.p,q.a,q.r,'YXZ');heliM.rot.rotation.y=now/(28+u*50);heliM.tail.rotation.x=u<.35?now/18:now/260;heliSound(q.x,q.y,q.z);
    if((evPuff-=dt)<0){evPuff=.05;_hev.set(q.x-Math.sin(q.a)*2,q.y+1,q.z-Math.cos(q.a)*2);darkPuff(_hev,rand(-.5,.5),rand(.3,1.4),rand(-.5,.5),rand(1.6,3),3.2,.55);if(u>.3)bit(_hev.x,_hev.y,_hev.z,rand(-2,2),rand(-1,2),rand(-2,2),rand(.05,.14),.8,cSpark)}return}
  const age=t-HFALL;if(age<0)return;const y=height(H.x,H.z);
  if(!wreckM.visible||wreckM.h!==H){wreckM.h=H;wreckM.visible=true;wreckM.position.set(H.x,y,H.z);wreckM.rotation.y=H.a;wreckM.ground.position.y=.05;for(const o of wreckS)o.off=true;const s=Math.sin(H.a),k=Math.cos(H.a);wreckS=[[0,1.7,1.15],[0,0,1.3],[0,-1.6,1.15],[-.9,-3.3,.55],[-1.5,-4.4,.5],[-2.1,-5.5,.5]].map(([a,b,r])=>{const o={x:H.x+k*a+s*b,z:H.z-s*a+k*b,r,y0:y-1,y1:y+(r>1?2:.9)};solid(o);return o});
    if(age<4){sfx('boom',H.x,y+1,H.z);setTimeout(()=>mode!=='menu'&&sfx('crash',H.x,y+1,H.z,{e:1}),140);blastFeel(H.x,H.z);flash(v3(H.x,y+2,H.z));for(let i=0;i<70;i++)bit(H.x,y+1,H.z,rand(-11,11),rand(2,14),rand(-11,11),rand(.06,.3),rand(.5,1.4),i%3?cSpark:cDust);puff(H.x,y+.5,H.z,30)}}
  const far=Math.hypot(H.x-cam.position.x,H.z-cam.position.z);wreckM.visible=far<260;const k=clamp((HBURN-age)/60,0,1);wreckM.fire.forEach((f,i)=>{f.visible=k>0;if(k>0){const w=now/1000*(6+i)+i*2;f.scale.set(f.k*1.5*k*(1+.15*Math.sin(w)),f.k*k*(1.2+.3*Math.sin(w*1.3)),f.k*1.5*k*(1+.15*Math.cos(w)));f.rotation.y=w*.4}});
  // the smoke can be seen over the trees
  if(age<HSTAY*.8&&far<330&&(evPuff-=dt)<0){evPuff=k>0?.16:.4;_hev.set(H.x+rand(-.5,.5),y+2,H.z+rand(-.5,.5));darkPuff(_hev,rand(.2,.9),rand(2.6,4.2),rand(-.2,.4),rand(2.2,3.8)*(k>0?1:.6),rand(4.5,6.5),k>0?.5:.25);if(k>0&&far<60)bit(H.x+rand(-.6,.6),y+1.8,H.z+rand(-.6,.6),rand(-.5,.5),rand(2,5),rand(-.5,.5),.03,.9,cSpark)}
  if(k>0&&far<40&&(wreckM.ct=(wreckM.ct||0)-dt)<0){wreckM.ct=rand(.05,.25);sfx('crackle',H.x,y+1,H.z)}
  if(net.host&&mode!=='solo'&&now>heliSend){heliSend=now+4000;net.event({k:'evh',h:{x:H.x,z:H.z,a:H.a,t:H.t,c:H.c}})}
  for(const c of corpses.values())if(c.t>90&&age<HSTAY&&Math.hypot(c.rag.p[0].x-H.x,c.rag.p[0].z-H.z)<12)c.t=90}
const weatherLookE=weatherLook;weatherLook=function(dt,now){weatherLookE(dt,now);if(net.host&&mode!=='solo'&&heliC&&g.t<heliC.t+HFALL&&now>heliSend){heliSend=now+1500;net.event({k:'evh',h:{x:heliC.x,z:heliC.z,a:heliC.a,t:heliC.t,c:heliC.c}})}evLook(dt,now)};
{const ev0=net.on.event;net.on.event=(from,e)=>{if(e?.k==='evact'||e?.k==='evh'){if(net.host||mode==='menu')return;if(e.k==='evact')npcAct(e);else{const h=okHeli(e.h);if(!h)heliGone();else if(!heliC||heliC.t!==h.t)heliGone(),heliC=h}return}ev0(from,e)}}
// a wreck is still there when the world is opened again
const snapshotE=snapshot;snapshot=function(){const o=snapshotE();if(heliC&&g.t>heliC.t+HFALL)o.hw={...heliC,hit:undefined,said:undefined};return o};
const okWorldE=okWorld;okWorld=function(o){const w=okWorldE(o),h=w&&okHeli(o.hw);if(h)w.hw=h;return w};
const loadWorldE=loadWorld;loadWorld=function(id){loadWorldE(id);const h=worlds().find(w=>w.id===wd.id)?.hw;if(h&&g.t-h.t>HFALL+2)heliC={...h,hit:1,c:1,said:1}};
setTimeout(()=>Object.defineProperties(Object.assign(GF,{EVMAKE,evPark:parkCar,wayNearI:wayNear,wayE,worlds,heliSeen:()=>!heliC?"":wreckM.visible?"down":heliM.visible?"air":"",said:sayings,evDrop,evCars,carWay,roadSide,heliCrash,heliPath,npcDrive,takeCar,stowCar,sayOpts:sayOptions,spring,cars,zeds,PART,lacksOf:lacks,evAt:t=>evT=t,heliAtDay:t=>evT0=t}),{ev:{get:()=>ev},heliC:{get:()=>heliC,set:v=>heliC=v}}),0);
