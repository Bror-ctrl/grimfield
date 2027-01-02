// ---------- survivors in your car: those you team up with get in when you do, and others can be offered a ride ----------
// Included after standoff.js. Somebody in a seat is '@'+number in c.seats (npcId in events.js); these passengers never take the driver's seat. People in events have z.ride and are moved by events.js. Every machine puts them in place from that (rideSeat);
// z.car and z.seat say where they sit. The host decides who gets in and out. w.go 'ride' with w.ride {id,x,z,n,...}: a group on its way somewhere with a player.
const rides=z=>typeof z.car==='number'&&z.car>=0,isRider=id=>typeof id==='string'&&id[0]==='@',riderOf=id=>isRider(id)?zeds.get(+id.slice(1)):undefined;
const inEv=w=>!!w.ev&&!w.ev.over,seatsFree=c=>c.seats.reduce((n,s,i)=>n+(i&&!s?1:0),0),mayRide=w=>!!w.team&&(w.go==='follow'||w.go==='ride')||w.go==='ride'&&!!w.ride;
// called for every passenger in every step, on every machine
function rideSeat(c,n,id){const z=riderOf(id);if(!z||z.st===3||z.hu===3||!TYPES[z.t].own){if(net.host){if(z)stepOut(z,c,n);else{c.seats[n]=null;if(!n)c.mv=1;carsT=0}}return}
  const p=seatAt(c,n);z.car=c.i;z.seat=n;z.x=z.tx=p.x;z.z=z.tz=p.z;z.y=z.ty=p.y-.5;z.v=0;if(z.st!==4||!net.host&&z.tyaw===undefined)z.yaw=c.yaw}
function stepOut(z,c,n){const p=exitSpot(c,n)||[z.x,z.z];c.seats[n]=null;if(!n)c.mv=1;carsT=0;z.car=-1;z.ride=null;z.x=z.px=z.tx=p[0];z.z=z.pz=z.tz=p[1];z.y=standAt(p[0],p[1],c.y);z.path=null;z.mv=0;z.outT=g.t+1.15;z.rs=null}
function getIn(z,c,n){c.seats[n]='@'+z.id;carsT=0;z.car=c.i;z.seat=n;z.rs=null;z.path=null;z.gk='';z.st=0;if(z.ju)doW(z,'')}
Object.assign(WS,{wait:['Wait for me!','Hey! I\'m not in yet!','Stop the car!'],full:['There\'s no room for me. I\'ll catch up','Full? Fine. I\'ll walk'],shot:['I call the front seat','Finally. My feet are killing me','Does the radio work?','Seat belts, everyone'],
  ride:['I forgot how nice this is','Nice car. Where did you find it?','It\'s strange to sit down and still move','Watch out for the ones on the road','If this thing stops, we run','Is that noise normal?','Somebody left gum under this seat','We used to do this on Sundays'],
  fast:['Slow down! Please!','I survived all this, and now I die in a car?','Easy! There\'s no ambulance any more'],bang:['Watch the road!','Ow! Who taught you to drive?','That was a fence. Was. '],
  there:['This is it. Thank you!','Here is fine. You saved us hours','That\'s the place. Thanks for the ride'],there1:['This is it. Thank you!','Here is fine. You saved me hours','That\'s the place. Thanks for the ride'],lost:['This isn\'t the way, is it?','Where are you taking us?','I think it\'s the other way'],lost1:['This isn\'t the way, is it?','Where are you taking me?','I think it\'s the other way'],off:['Here? Ok. Thanks anyway','Alright. It was good to sit for a while'],walk:['Forget it. We\'ll walk','Never mind. We have legs'],walk1:['Forget it. I\'ll walk','Never mind. I have legs']});

// ---- the group and the car, four times a second ----
function rideTick(w,L,all,st){const go=mayRide(w)&&w.mood!=='foe',id=w.team?w.team.id:w.ride?.id,p=go?all.find(a=>a[0]===id)?.[1]:null,c=p&&p.car>=0&&!p.st?cars[p.car]:null;if(w.go!=='ride')w.ride=null;
  const sp=c?Math.hypot(c.vx,c.vz):0;
  for(const z of L){if(!rides(z)||z.ride)continue;const k=cars[z.car],v=Math.hypot(k.vx,k.vz);if(c===k){z.outAt=0;continue}
    // out again when the one they came with gets out, or when they have a reason to
    z.outAt||=g.t+.4+z.seat*.35;if(g.t>z.outAt&&v<(w.mood==='foe'?7:2)){z.outAt=0;stepOut(z,k,z.seat)}}
  if(!c){for(const z of L)z.rs=null;w.rideFull=0;return rideTrip(w,L,p,null,st)}
  // those outside each get a seat of their own to walk to
  const taken=new Set(L.filter(z=>z.rs&&!rides(z)).map(z=>z.rs[1]));
  for(const z of L){if(rides(z)||z.ride||z.hu||w.feud){z.rs=null;continue}if(z.rs&&(z.rs[0]!==c.i||c.seats[z.rs[1]])){taken.delete(z.rs[1]);z.rs=null}
    if(!z.rs&&Math.hypot(z.x-c.x,z.z-c.z)<45){const n=c.seats.findIndex((s,i)=>i&&!s&&!taken.has(i));if(n>0){taken.add(n);z.rs=[c.i,n];z.rsT=0;if(!(w.shotT>g.t)){w.shotT=g.t+120;if(Math.random()<.6)soonW(w,.6,z,one(WS.shot))}}else if(!w.rideFull){w.rideFull=1;sayW(w,z,one(WS.full))}}
    if(z.rs){z.rsT+=st;const q=exitSpot(c,z.rs[1])||[c.x,c.z],d=Math.hypot(q[0]-z.x,q[1]-z.z);if(sp<1.5&&(d<1||z.rsT>7&&d<4.5)&&!c.seats[z.rs[1]])getIn(z,c,z.rs[1]);else if(sp>3&&d<25&&!(w.waitT>g.t)){w.waitT=g.t+15;sayW(w,z,one(WS.wait))}}}
  const R=L.filter(rides);if(R.length){const t=factsOf(R[0].k).t;
    if(c.hp<(w.carHp??c.hp)-4&&!(w.bangT>g.t)){w.bangT=g.t+12;sayW(w,one(R),one(WS.bang))}w.carHp=c.hp;
    if(sp>(t==='nervous'?14:19.5)&&t!=='joker'&&!(w.fastT>g.t)){w.fastT=g.t+60;sayW(w,R[0],one(WS.fast))}
    if(!w.team&&g.t>w.chatT){w.chatT=g.t+rand(22,40);if(Math.random()<.45&&!w.ask)askSome(w,one(R),id);else sayW(w,one(R),one(WS.ride))}}
  rideTrip(w,L,p,c,st)}
function endRide(w,cool=240){w.ride=null;if(w.go==='ride'){w.go='walk';w.who=null;w.path=[];w.rest=0;w.coolTo=g.t+cool}}
function rideTrip(w,L,p,c,st){const R=w.ride;if(w.go!=='ride'||!R)return;const A=L[0],solo=L.length<2,inside=L.every(rides)&&L.length>0;
  if(!p||p.st||Math.hypot(p.x-A.x,p.z-A.z)>70||g.t>R.end){if(p&&!p.st&&Math.hypot(p.x-A.x,p.z-A.z)<40)sayW(w,A,one(solo?WS.walk1:WS.walk));return endRide(w)}
  const d=Math.hypot(R.x-A.x,R.z-A.z);if(inside)R.in=1;R.best=Math.min(R.best??d,d);
  if(R.in&&d<R.r){if(!c||Math.hypot(c.vx,c.vz)<2){const c2=ctx(w,A,R.id);sayW(w,A,one(solo?WS.there1:WS.there));const fake=w.fake;
      if(fake){w.ride=null;w.go='meet';w.who=R.id;w.stop=g.t+40;w.turn=rand(4,7);return}
      trust(w,R.id,2.5);fameAdd(nameOf(R.id),.6);endRide(w,300);w.goal=R.n;w.rest=g.t+rand(50,90);w.restT=g.t+6;w.seek=null;for(const z of L)z.spot=null;
      // something for the trouble: a thing, or something worth knowing
      if(c2&&Math.random()<.75)soonW(w,3.6,A,'Here. For the trouble',()=>{const q=ctx(w,A,R.id);if(q)handOver(A,q.p,one([{k:'beans',n:2},{k:'am9',n:12},{k:'coin',n:15},{k:'band',n:2},{k:'fuel',n:1},{k:'shell',n:5},{k:'pain',n:1},{k:'scrap',n:3}]))});
      else if(c2){const a=TOPIC.loot.a(c2);soonW(w,3.6,A,'One thing you should know. '+(Array.isArray(a)?one(a):a),()=>c2.fns.forEach(f=>f()))}
      return}
    if(!R.near){R.near=1;sayW(w,A,'It\'s right here. You can stop anywhere')}return}
  if(R.in&&c&&d>R.best+170&&!(R.lostT>g.t)){R.lostT=g.t+50;R.best=d;R.lost=(R.lost||0)+1;trust(w,R.id,-.5);sayW(w,one(L),one(solo?WS.lost1:WS.lost))}
  if(!c&&!inside){R.foot=(R.foot||0)+st;if(R.foot>(R.in?150:70)){sayW(w,A,one(solo?WS.walk1:WS.walk));endRide(w)}}else R.foot=0}

// ---- one of them ----
// true while they are in the car or on their way to it
function riding(z,w,T,dt){if(rides(z)){const c=cars[z.car];z.kx=z.kz=z.stg=0;z.v=0;z.st=0;z.al=0;z.sees=false;z.tg=z.shot?z.tg:null;z.m='post';z.tm=1;
    if(z.shot){z.shot=0;const id=z.tg;z.tg=null;if(w.mood==='friend'&&everyone().some(p=>p.id===id)){trust(w,id,-2.5);if(++w.ang>1||z.hp<45)anger(w,id);else sayW(w,z,one(WS.warn))}}
    z.yaw=turn(z.yaw,c.yaw,dt*4);if(!T.hand&&w.mood!=='foe')carFree(z.car,()=>shootDead(z,T,dt,15));return true}
  return z.outT>g.t?(z.v=0,z.st=0,true):false}
function boardWalk(z,w,dt){if(!z.rs)return false;const c=cars[z.rs[0]],q=exitSpot(c,z.rs[1])||[c.x,c.z],d=Math.hypot(q[0]-z.x,q[1]-z.z);if(z.gk||z.ju)doW(z,'');z.mv=1;z.st=1;walkTo(z,q[0],q[1],d>7?6:3.2,dt);return true}

// ---- talking about it ----
const carFor=p=>{if(p.car>=0)return cars[p.car];let b=null,bd=14;for(const c of cars){const d=Math.hypot(c.x-p.x,c.z-p.z);if(d<bd&&ready(c)&&!npcD(c)){bd=d;b=c}}return b};
function rideYes(c){const{w,z,id}=c,G=PLACES.filter(p=>goalOk(p)&&Math.hypot(p.x-z.x,p.z-z.z)>170),N=G.slice().sort((a,b)=>Math.hypot(a.x-z.x,a.z-z.z)-Math.hypot(b.x-z.x,b.z-z.z)).slice(0,7);if(!N.length)return'We\'re already where we want to be';const t=one(N);
  w.ride={id,x:t.x,z:t.z,n:t.n,r:Math.max(42,(t.r||0)*.9+12),end:g.t+900};w.go='ride';w.who=id;w.ask=null;w.point=null;w.rest=0;w.chatT=g.t+25;if(w.fake)w.turn=1e9;c.then(()=>markFor(id,t.x,t.z,'Ride: '+t.n));
  return one(['Yes! Could you take [us|me] to '+t.n+'? It\'s to the '+wayOf(z,t)+'. I\'ll mark it','Really? [We\'re|I\'m] heading for '+t.n+', to the '+wayOf(z,t)+'. I\'ll mark it on your map'])}
const seatsFor=(c,k)=>{const C=carFor(c.p);return C&&seatsFree(C)>=k};
Object.assign(TOPIC,{
  ride:{say:'Want a ride?',ok:c=>!c.w.team&&!c.w.ride&&!c.w.feud&&!inEv(c.w)&&!!carFor(c.p),re:/\b((want|need|like|give you|offer you|fancy) a (ride|lift)|hop in|jump in|get in( the (car|truck))?|(vil|trenger) (du|dere) .{0,12}(skyss|sitte p[åa])|skyss|hopp inn|sett (deg|dere) inn)\b/i,a:c=>{const C=carFor(c.p),{w,K}=c;
    if(w.team?.id===c.id)return C?'Get in first, and [we\'re|I\'m] right behind you':'In what? Find us a car first';if(!C)return'A ride in what?';if(inEv(w))return'Not now. There\'s something else first';if(w.ride)return'[We|I] already said yes';if(w.team)return'Thanks, but [we\'re|I\'m] with someone';
    if(seatsFree(C)<c.L.length)return'There\'s no room for all of us in that';
    if(w.fake)return rideYes(c);if(K.noRide>g.t)return'Still no. But thanks';
    const v=(K.v<2?.08+K.v*.06:.6+(K.v-2)*.09)+(c.z.hp<60?.2:0)+(nightK>.5?.1:0)-(natW(w)==='loner'?.25:0);if(Math.random()<v)return rideYes(c);K.noRide=g.t+150;
    return K.v<2?['In a car with a stranger? No','So you can drive [us|me] to your friends? No thanks']:['Thanks, but [we|I] like to hear what\'s coming','Not today. Cars draw them in','[We\'re|I\'m] fine on foot. Drive safe']}},
  getoff:{say:'This is where you get off',ok:c=>!!c.w.ride&&c.w.go==='ride',re:/\b(get (out|off)( of (the|my) (car|truck))?|end of the (road|line)|out of (the|my) car|g[åa] ut( av bilen)?|hopp ut)\b/i,a:c=>{if(!c.w.ride)return c.w.team?'When you do':'Out of what?';if(c.w.ride.in)trust(c.w,c.id,-.3);c.then(()=>{if(c.w.fake)c.w.turn=rand(3,6);endRide(c.w)});return WS.off}}});
MENU.unshift('getoff','ride');TYPED.unshift('getoff','ride');
// they may ask for it themselves when they see a car that works
QS.ride={ok:c=>!c.w.team&&!inEv(c.w)&&!c.w.ride&&!c.w.feud&&c.K.v>=2&&natW(c.w)!=='loner'&&seatsFor(c,c.L.length)&&!(c.K.noRide>g.t),q:()=>'Is that car yours? You couldn\'t give [us|me] a ride, could you?',
  o:[['Sure, get in',.5,'Thank you!',c=>{const s=plur(rideYes(c),c.solo);c.fns.forEach(f=>f());return s}],['Sorry, not now',-.1,'Worth a try'],['What\'s in it for me?',0,'My company? ...And something from my bag',c=>{const s=rideYes(c);c.fns.forEach(f=>f());return'I\'ll find you something from my bag. '+plur(s,c.solo)}]]};
setTimeout(()=>Object.assign(GF,{rides,rideYes,getIn,stepOut,carFor}),0);
