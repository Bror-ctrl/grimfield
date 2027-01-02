// ---------- people who live at your home: they move in, have a job, eat from the chest, sleep on bedrolls and hold the windows when the dead come ----------
// Included after tom.js. The host runs it. They are one more group like those in wanderers.js, but not in the list `wander`: resW, with z.cp RCP and w.go 'home'.
// So talking, wounds, names and the network work as for everyone else, and quarrels, teams and events leave them alone.
// One of them (resW.mem[i]): k, t, hp, dead, z as in wanderers.js, and job ('' they choose, 'guard', 'rest'), ate (day of the last meal), hun (days without food), b (their bedroll [x,z]), out (on their way out for good).
// z.st 7: asleep. What they are doing just now is z.ac. A death is for good, but they always go down first (goesDown in standoff.js).
const RMAX=4,RJOB=['','guard','rest','cook','fix','runf','rung'],RWEP=[1,8,2,3,5,14,10,7];      // RWEP: the weapon of type W0+i
let resNet=0,resAt=-99,resMode='calm',resAlarm=-99,resPostT=0,resNews=new Set();
Object.assign(WS,{
  rYes:['Live with you? ...Yes. Yes, [we\'d|I\'d] like that. Lead the way','A real house, with a door? You don\'t have to ask twice. Show [us|me] the way','Ok. [We\'re|I\'m] tired of sleeping under trees. Let\'s go'],
  rHome:['So this is home. It\'s nice. It has walls','I forgot what a house smells like','Which corner is mine?','It\'s perfect. Don\'t tell me about the roof'],
  rLoner:['Four walls make me nervous. But thank you','That\'s kind. I do better on the move'],rEarly:['That\'s a big step. Let\'s get to know each other first','Maybe one day. [We|I] don\'t know you well enough yet'],
  rGuard:['Ok. I\'ll keep my eyes open','On it. Nothing gets past me','Fine. But somebody bring me coffee'],rRest:['Finally. My feet are killing me','I won\'t say no to that','Ok. Wake me if something happens'],rAuto:['Ok. I\'ll find something useful to do','Leave it to me'],
  rFine:['I\'m good. Really','Nothing. This is more than I had last week','Just keep the door shut, and I\'m happy'],rHun:['I\'m hungry. There\'s nothing to eat in the chest','Is there any food? The chest is empty','My stomach woke me up. We need food in the chest'],rHun2:['If there\'s no food tomorrow, I have to go','I can\'t stay here and starve. Please find something'],
  rDry:['There\'s nothing to drink in the chest','We need clean water in the chest'],rBed:['I have nowhere to sleep. Can you make a bedroll?'],rGo:['I\'m sorry. I can\'t stay where there\'s no food. Take care','I have to find something to eat. Goodbye'],rGoBad:['I thought you were better than this. I\'m leaving','I\'m not staying with somebody who does that'],
  rOut:['Are you serious? You want me to leave?'],rOut2:['Ok. I\'ll get my things. Good luck','Right. I understand. Stay alive'],
  rHorde:['Everybody inside! Shut the doors!','Here we go. Pick a window','Lights low. Stay by the windows','They\'re coming. I can hear them'],rDone:['Is that all of them?','We\'re still here. We did it','Everyone in one piece?'],rHelp:['I\'m down! I need a bandage!','Help! I can\'t get up!','Over here! I\'m bleeding!'],
  rAmmo:['I\'m out of ammo! Is there any in the chest?','Empty! I\'m using the bat!'],rLoad:['Found some ammo. Much better'],rWep:['For me? It\'s beautiful. Here, take my old one','Much better than mine. Thank you. Take this one'],rDead:n=>['No... '+n+'. No','We lost '+n+'. I can\'t believe it'],
  rHey:['Hey','Welcome home','You\'re back. Good','All quiet here'],rAte:['That was good. Thank you','Cold beans again. I love cold beans','My compliments to whoever found this']});

// ---- bedrolls: made at the workbench and laid out like a wall or an alarm ----
Object.assign(ITEMS,{bedroll:{n:'bedroll',max:2,val:10,build:'m',t:'A place to sleep for somebody who lives with you. Lay it out on the floor at home.'}});
RECIPES.splice(-1,0,{k:'bedroll',n:1,need:{cloth:4}});
Object.assign(BUILD,{m:{kit:'bedroll',n:'bedroll',L:1.9,T:.72,h:.9,hp:60,mat:'cloth'}});
MORE_MODELS.bedroll=b=>{b.cyl(0,0,0,.085,.085,.34,'#5d6b4a',12,0,0,Math.PI/2);for(const x of[-.09,.09])b.cyl(x,0,0,.09,.09,.025,'#3b2f22',12,0,0,Math.PI/2);return b};
function bedMesh(){const b=new Build();b.box(0,.03,0,1.86,.05,.68,'#5d6b4a');b.box(0,.058,0,1.8,.012,.6,'#74835c');b.box(-.3,.068,0,1.16,.014,.64,'#7d4f3c');b.box(.26,.078,0,.1,.01,.64,'#a98a6a');b.box(.74,.085,0,.26,.07,.44,'#cfc7b2');const m=mesh(b);m.castShadow=m.receiveShadow=true;return m}
const bedsR=()=>hm.h?[...builds.values()].filter(b=>b.k==='m'&&inHome(b.x,b.z,.2)):[];
const bedYaw=b=>b.r?0:-Math.PI/2;      // the head goes on the pillow

// ---- the list, in the world and in the save ----
const liveR=()=>resW?resW.mem.filter(m=>!m.dead&&!m.out):[],memR=z=>resW?.mem[z.slot],nameR=m=>whoIs(m.k).n,countR=()=>liveR().length;
const newRes=()=>freshW({x:hm.h?.x||0,z:hm.h?.z||0,mood:'friend',fake:false,style:'open',need:null,know:{},mem:[],home:1,go:'home',zT:1e9});
const resW_=()=>{if(!resW){resW=newRes();resW.go='home'}return resW};
const packRes=()=>net.host||mode==='menu'?resW&&countR()?{u:packKnow(resW),q:liveR().map(m=>[m.k,m.t-W0,Math.round(m.hp),RJOB.indexOf(m.job),m.ate,m.hun,m.b?r1(m.b[0]):0,m.b?r1(m.b[1]):0,...packTrip(m)])}:0:resNet;
const okRes=o=>o&&Array.isArray(o.q)&&o.q.length?{u:okKnow(o.u),q:o.q.slice(0,RMAX).filter(Array.isArray).map(m=>[clampN(m[0],1,1e6,1)|0,clampN(m[1],0,8,0)|0,clampN(m[2],1,100,100),clampN(m[3],0,RJOB.length-1,0)|0,clampN(m[4],0,1e5,0)|0,clampN(m[5],0,9,0)|0,clampN(m[6],-LIM,LIM,0),clampN(m[7],-LIM,LIM,0),...okTrip(m)])}:0;
function loadRes(o){resW=null;resNet=0;resMode='calm';resAlarm=-99;resNews.clear();o=okRes(o);if(!o)return;resW_().know=loadKnow(o.u);resW.go='home';resAt=g.t;
  resW.mem=o.q.map(m=>({k:m[0],t:W0+m[1],hp:m[2],dead:0,z:0,job:RJOB[m[3]],ate:m[4],hun:m[5],b:m[6]||m[7]?[m[6],m[7]]:null,...loadTrip(m)}))}

// ---- moving in ----
const eats=i=>{const d=ITEMS[i.k];return d.food>9&&!d.ill&&!d.booze&&!d.raw},drinks=i=>{const d=ITEMS[i.k];return d.water>17&&!d.ill&&!d.booze&&!(d.food>17)};
const inChest=f=>hm.items.reduce((n,i)=>n+(f(i)?i.n:0),0);
function fromChest(k,n){let got=0;for(let i=hm.items.length-1;i>=0&&got<n;i--){const q=hm.items[i];if(q.k!==k)continue;const a=Math.min(n-got,q.n);q.n-=a;got+=a;if(!q.n)hm.items.splice(i,1)}if(got){hm.ver++;homeT=0;bagDirty=true}return got}
TOPIC.live={say:'Come and live with us',ok:c=>!!hm.h&&calm(c)&&!c.w.home&&!c.w.mi&&!(c.w.ev&&!c.w.ev.over),re:/\b(live with|move in|stay with us|our (home|house|base)|my (home|house|base)|bo (hos|hjemme)|flytt\w* inn)\b/i,a:c=>{const w=c.w,n=w.mem.filter(m=>!m.dead).length,room=RMAX-countR(),beds=bedsR().length-countR();
  if(!hm.h)return'Where? You don\'t have a house yet';if(w.fake){w.turn=Math.min(w.turn,25);c.then(()=>teamUp(c));return'A house? With things in it? Sure. Show us'}
  if(c.K.v<6)return WS.rEarly;if(natW(w)==='loner'&&c.K.v<8.5)return WS.rLoner;if(room<n)return room<1?'You have a full house already':'You only have room for '+room+' more. We stay together';
  if(beds<n)return'[We\'d|I\'d] like that. But where would [we|I] sleep? You need '+(n-Math.max(0,beds)===1?'one more bedroll':n-Math.max(0,beds)+' more bedrolls')+' on the floor';
  if(inChest(eats)<n)return'[We\'d|I\'d] like that. But what would [we|I] eat? Put some food in the chest first';
  c.then(()=>{teamUp(c);w.mi=1});return WS.rYes}};
MENU.unshift('live');TYPED.unshift('live');
function moveIn(w,pl){const id=w.team?.id,L=w.mem.filter(m=>!m.dead),R=resW_();if(!hm.h||countR()+L.length>RMAX)return false;let free=bedsR().length-countR();if(free<L.length){if(!w.miT||g.t>w.miT){w.miT=g.t+30;sayW(w,one(livingW(w)),'Where do we sleep? I don\'t see enough bedrolls')}return false}
  for(const m of L){const z=zeds.get(m.z),q={k:m.k,t:m.t===UN?W0+4:m.t,hp:m.hp,dead:0,z:0,job:'',ate:dayOf(g.t),hun:0,b:null};let s=R.mem.findIndex(o=>(o.dead||o.out)&&!o.z);if(s<0)s=R.mem.length;R.mem[s]=q;
    if(z&&z.st!==3){if(z.ju||z.gk)doW(z,'');Object.assign(z,{cp:RCP,slot:s,m:'post',go:null,path:null,al:0,tg:null,ac:null,t:q.t,mag:z.mag||TYPES[q.t].mag});q.z=z.id}m.dead=1;m.z=0;tell(nameR(q)+' lives with you now')}
  for(const[n,k]of Object.entries(w.know||{}))if(!R.know[n]||R.know[n].v<k.v)R.know[n]={v:Math.max(k.v,6),met:k.met,asked:new Set()};
  w.team=null;w.mi=0;w.q=[];w.back=g.t+rand(240,420);teamSend();const z=livingW(R).at(-1);if(z){soonW(R,1.2,z,one(WS.rHome));if(id)z.tk={id,t:g.t+5}}homeT=0;return true}
function goOut(m,line){const z=zeds.get(m.z);m.out=1;if(z&&line)sayW(resW,z,line);if(z){z.ac=null;if(z.ju||z.gk)doW(z,'')}else{m.dead=1;m.z=0}tell(nameR(m)+' has left your home');homeT=0}

// ---- places in the house ----
const sideOf=(o,x,z)=>(x-o.x)*o.nx+(z-o.z)*o.nz,alongOf=(o,x,z)=>Math.abs((x-o.x)*o.ax+(z-o.z)*o.az);
const clearAt=(x,z,r=.4)=>{const q={x,z};push(q,r,0);return Math.hypot(q.x-x,q.z-z)<.02};
// where to stand to look out through o
function postAt(o){if(o.rp)return o.rp;const room=roomOf(o.h);let b=null,bs=1e9;for(const d of[1.05,1.25,1.5,1.8,.8])for(const l of[0,.3,-.3,.6,-.6]){const x=o.x+o.ax*l-o.nx*d,z=o.z+o.az*l-o.nz*d,s=Math.abs(d-1.1)+Math.abs(l)*.7;if(s<bs&&room.has(Math.floor(x)+','+Math.floor(z))&&clearAt(x,z,.34)&&!walled(x,z,o.x-o.nx*.3,o.z-o.nz*.3)){bs=s;b=[x,z]}}return o.rp=b||landing(o,0)}
function roomR(z){const R=[...roomOf(hm.h)],beds=bedsR();for(let i=0;i<40;i++){const[x,y]=one(R).split(',').map(v=>+v+.5);if(!clearAt(x,y,.46)||hm.h.ops.some(o=>o.k==='d'&&Math.hypot(o.x-x,o.z-y)<1.3)||beds.some(b=>Math.hypot(b.x-x,b.z-y)<1)||livingW(resW).some(q=>q!==z&&Math.hypot((q.ac?.x??q.x)-x,(q.ac?.z??q.z)-y)<1.1))continue;return[x,y]}return[z.x,z.z]}
function yardR(near){const h=hm.h,d=h.ops.find(o=>o.k==='d');for(let i=0;i<50;i++){const a=rand(0,6.28),r=near?rand(1.5,4):0,x=near?d.x+d.nx*2.2+Math.sin(a)*r:h.x+Math.sin(a)*(h.w/2+rand(2,4.5)),z=near?d.z+d.nz*2.2+Math.cos(a)*r:h.z+Math.cos(a)*(h.d/2+rand(2,4.5));if(inFree(x,z)&&!inHome(x,z,.8)&&!deepWater(x,z)&&clearAt(x,z))return[x,z]}return[d.x+d.nx*2,d.z+d.nz*2]}
// where somebody can stand and reach q: a chest, a stove. Always a place you can walk to
function reachAt(q){let b=null,bs=1.9;for(const k of roomOf(hm.h)){const[a,c]=k.split(',').map(Number);if(Math.hypot(a+.5-q.x,c+.5-q.z)>2.4)continue;for(const u of[.25,.5,.75])for(const v of[.25,.5,.75]){const x=a+u,z=c+v,d=Math.hypot(x-q.x,z-q.z);if(d<bs&&clearAt(x,z,.34)&&!walled(x,z,q.x,q.z)){bs=d;b=[x,z]}}}return b}
// what a room is called, for shouting
function opName(o){const D=dwellings.find(q=>q.home===o.h),x=o.x-o.nx*.8,z=o.z-o.nz*.8,r=D?.rooms?.find(q=>x>q.r[0]&&x<q.r[1]&&z>q.r[2]&&z<q.r[3])?.k,n={living:'living room',bedroom:'bedroom',bath:'bathroom',kitchen:'kitchen'}[r];return(n?'the '+n+' ':'the ')+(o.k==='d'?'door':'window')}
const deadR=(x,z,r)=>{let b=null;for(const o of zeds.values())if(!TYPES[o.t].gun&&o.st!==3){const d=Math.hypot(o.x-x,o.z-z);if(d<r){r=d;b=o}}return b};

// ---- the household, four times a second ----
function resTick(st,pl){
  for(const w of wander)if(w.mi){const L=livingW(w),h=hm.h;if(!w.team||!h){w.mi=0;continue}if(L.length&&!L.some(rides)&&!L.some(z=>z.al>0||z.hu)&&Math.hypot(L[0].x-h.x,L[0].z-h.z)<Math.max(h.w,h.d)/2+6)moveIn(w,pl)}
  const w=resW;if(!w)return;w.go='home';w.who=null;const h=hm.h,day=dayOf(g.t),hr=hourOf(g.t);
  if(!h){for(const m of liveR())goOut(m,one(WS.rGo));return}
  w.x=h.x;w.z=h.z;
  // who is there
  for(const m of w.mem){const z=zeds.get(m.z);if(z&&z.st!==3){m.hp=z.hp;m.dn=z.hu===3;m.mg=z.mag;if(!z.hu&&!z.al&&z.hp<100)z.hp=Math.min(100,z.hp+st*(z.st===7?.9:.35))}
    else if(m.z){m.z=0;if(m.out)m.dead=1;if(m.tr)m.dn=0;else if(m.dn){m.dn=0;if(liveR().length>1||Math.random()<.5)m.hp=40;else{m.dead=1;tell(nameR(m)+' bled to death')}}}}
  for(let i=0;i<w.mem.length;i++){const m=w.mem[i];if(m.dead||m.out||m.z||m.tr||nearD(pl,h.x,h.z)>WFAR-20)continue;const[x,z]=roomR({x:h.x,z:h.z});
    if(g.t-resAt>4&&pl.some(p=>Math.hypot(p.x-x,p.z-z)<60&&sight(p.x,p.y+1.6,p.z,x,1.3,z)))continue;const id=zid;addZed(x,z,m.t);const q=zeds.get(id);Object.assign(q,{k:m.k,hp:m.hp,cp:RCP,slot:i,mag:m.mg??TYPES[m.t].mag,m:'post',tm:1,healed:0,gv:1});q.y=standAt(x,z,0);m.z=id}
  tripTick(st,pl,day,hr);if(!liveR().length)return;
  // every one of them keeps a bedroll
  const beds=bedsR(),at=(m,b)=>m.b&&Math.hypot(m.b[0]-b.x,m.b[1]-b.z)<.3;for(const m of liveR())if(!beds.some(b=>at(m,b))){const b=beds.find(b=>!liveR().some(o=>at(o,b)));m.b=b?[b.x,b.z]:null}
  // food, once a day
  for(const m of liveR())if(m.ate<(hr>=12?day:day-1)){const was=m.hun;m.ate=hr>=12?day:day-1;if(m.tr)continue;const warm=(w.warm|0)>0,k=warm?'beansh':hm.items.find(i=>hotK.has(i.k)&&cooked.has(i.k))?.k??hm.items.filter(eats).sort((a,b)=>ITEMS[a.k].food-ITEMS[b.k].food)[0]?.k,d=hm.items.filter(drinks).sort((a,b)=>ITEMS[a.k].water-ITEMS[b.k].water)[0]?.k,z=zeds.get(m.z);
      if(warm)w.warm--;else if(k){fromChest(k,1);if(hotK.has(k))w.warm=1}if(d){fromChest(d,1);if(ITEMS[d].left)stow({k:ITEMS[d].left,n:1})}m.hun=k?0:was+1;m.dry=!d;if(z&&k)z.meal=[warm?'':k,d];if(!k){tell(nameR(m)+' is hungry. There is no food in the chest');resNews.add(m.k)}if(m.hun>=3)goOut(m,one(WS.rGo))}
  if(w.day!==day){if(w.day)for(const m of liveR()){const z=zeds.get(m.z);if(z&&!z.hu)z.hp=Math.min(100,z.hp+30);else if(!z)m.hp=Math.min(100,m.hp+40)}w.day=day}
  const L=livingW(w).filter(z=>!memR(z)?.tr),near=pl.filter(p=>!p.st&&Math.hypot(p.x-h.x,p.z-h.z)<26);
  for(const o of h.ops)if(o.k==='d'&&o.open&&o.rs&&g.t-o.rs>.8&&!L.some(z=>Math.hypot(z.x-o.x,z.z-o.z)<1.35)&&doorClear(o)){o.rs=0;doorR(o,false)}
  if(!L.length)return;
  // is there trouble
  let n=0,inn=0;for(const o of zeds.values())if(!TYPES[o.t].gun&&o.st!==3){if(inHome(o.x,o.z))inn++;if((o.st===1||o.st===2||o.st===4||o.h||o.bt)&&inHome(o.x,o.z,13))n++}
  if(hordeOn.on||day===hm.next&&hr>=21.5||inn||n>1)resAlarm=g.t;const was=resMode;resMode=g.t-resAlarm<(was==='alarm'?15:1)?'alarm':'calm';
  if(resMode!==was){resPostT=0;for(const z of L)z.ac=null;w.q=[];const k=resMode==='alarm'?'hT':'dT';if(near.length&&!(w[k]>g.t)){w[k]=g.t+120;const up=L.filter(z=>!z.hu);if(up.length)soonW(w,.4,one(up),one(k==='hT'?WS.rHorde:WS.rDone))}}
  w.foes=new Set();for(const o of wander)if(o.mood==='foe')for(const z of livingW(o))if(L.some(q=>Math.hypot(q.x-z.x,q.z-z.z)<30)){w.foes.add(z.id);for(const q of L)o.foes?.add(q.id)}
  if(resMode==='alarm'&&(resPostT-=st)<0){resPostT=2;const A=L.filter(z=>!z.hu&&!memR(z).out),S=h.ops.map(o=>{let s=o.k==='d'?1.5:0;for(const q of zeds.values())if(!TYPES[q.t].gun&&q.st!==3){const d=Math.hypot(q.x-o.x-o.nx,q.z-o.z-o.nz);if(d<12)s+=d<3?4:1}return{o,s}}).sort((a,b)=>b.s-a.s);
    for(const q of S){if(!A.length)break;const p=postAt(q.o);A.sort((a,b)=>Math.hypot(a.x-p[0],a.z-p[1])-(a.po===q.o?4:0)-Math.hypot(b.x-p[0],b.z-p[1])+(b.po===q.o?4:0));const z=A.shift();z.po=q.o}
    const q=S.find(q=>[...zeds.values()].some(z=>z.op===q.o));if(q&&near.length&&!(w.cryT>g.t)){w.cryT=g.t+rand(14,24);sayW(w,one(L.filter(z=>!z.hu))||null,'They\'re at '+opName(q.o)+'!')}}
  for(const z of L)if(z.hu===3&&!z.told){z.told=1;tell(nameR(memR(z))+' is down. Use a bandage before it is too late')}else if(!z.hu)z.told=0;
  if(resMode==='alarm'||!near.length)return;
  // what they say by themselves
  const up=L.filter(z=>z.st!==7&&!z.hu);if(!up.length)return;
  if(!(w.helloT>g.t)){const p=near.find(p=>inHome(p.x,p.z,2));if(p){const a=up.sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z))[0];if(Math.hypot(a.x-p.x,a.z-p.z)<9){w.helloT=g.t+rand(170,300);sayW(w,a,one(WS.rHey));gestW(a,'em_wave')}}}
  if(!(w.askT>g.t)){const m=liveR().find(m=>m.z&&(m.hun||m.dry||!m.b)&&up.some(z=>z.id===m.z));w.askT=g.t+rand(50,90);if(m)sayW(w,zeds.get(m.z),one(m.hun>1?WS.rHun2:m.hun?WS.rHun:!m.b?WS.rBed:WS.rDry))}
  if(L.some(z=>z.tk))return;const A=up.find(a=>up.some(b=>b!==a&&Math.hypot(a.x-b.x,a.z-b.z)<6));if(A)chatW(w,up.filter(b=>Math.hypot(A.x-b.x,A.z-b.z)<6),near,RCHAT())}
// not what people say to each other on the road
let rChat=null;const RCHAT=()=>rChat??=[...WS.chat,...WS.idle].filter(c=>!/walk|road|which way|how far|trees|boots|behind us|back there|keep moving|stop soon|carry|lead|hill|car,/i.test(c.join(' ')));
const doorClear=o=>![...everyone().filter(p=>p.st<2),...[...zeds.values()].filter(z=>z.st!==3)].some(p=>Math.abs(sideOf(o,p.x,p.z))<.6&&alongOf(o,p.x,p.z)<o.w/2+.3);
function doorR(o,open){setOp(o,o.hp,open);doorSnd(o);hm.ver++;homeT=0;if(open)o.rs=g.t}

// ---- one of them ----
function walkR(z,x,y,v,dt,r=.5){const d=Math.hypot(x-z.x,y-z.z);if(d<r){z.v=0;return true}if(z.ju>performance.now()||z.gk&&z.gk!=='em_wave')doW(z,'');z.st=1;pHome=true;walkTo(z,x,y,v,dt);pHome=false;
  for(const o of hm.h.ops)if(o.k==='d'&&o.hp>0&&!o.open&&alongOf(o,z.x,z.z)<o.w/2+.3){const s=sideOf(o,z.x,z.z);if(Math.abs(s)<1.15&&(Math.sin(z.yaw)*o.nx+Math.cos(z.yaw)*o.nz)*Math.sign(s)<-.4&&!(s<0&&resMode==='alarm'&&!memR(z).out))doorR(o,true)}return false}
const faceR=(z,a,dt)=>{z.yaw=turn(z.yaw,a,dt*6)};
function ammoR(z,T){const m=memR(z);if(T.hand){if(z.t!==m.t&&!TYPES[m.t].hand&&g.t>(z.amT||0)){z.amT=g.t+4;const q=TYPES[m.t],n=fromChest(AMK[q.w],q.mag);if(n){z.t=m.t;z.mag=n;sayW(resW,z,one(WS.rLoad))}}return}
  if(z.m==='load'||z.mag>0&&(z.mag>=T.mag*.4||z.qT>g.t))return;const n=fromChest(AMK[T.w],T.mag-Math.max(0,z.mag));if(n){z.pay=Math.max(0,z.mag)+n;set(z,'load',WEP[T.w].re+.4)}else if(z.mag<=0){z.t=W0+4;z.m='post';z.amT=g.t+6;sayW(resW,z,one(WS.rAmmo))}else z.qT=g.t+10}
// hits what is within reach, also through a window. Goes after one only if both are inside, or both outside
function fightR(z,T,dt){const inn=inHome(z.x,z.z);let t=null,bd=inn?9:resMode==='alarm'?4:10;for(const o of zeds.values()){if(o.st===3||!foeW(z,o)||Math.abs(o.y-z.y)>1.5)continue;const d=Math.hypot(o.x-z.x,o.z-z.z);if(d<bd&&(d<2.1||inHome(o.x,o.z)===inn)&&(d<1.2||sight(z.x,z.y+1.45,z.z,o.x,o.y+1.2,o.z))){bd=d;t=o}}
  z.cdw=(z.cdw||0)-dt;if(!t)return false;if(z.gk||z.ju>performance.now())doW(z,'');const a=Math.atan2(t.x-z.x,t.z-z.z);if(bd<2){z.st=4;z.v=0;faceR(z,a,dt*1.6);if(z.cdw<0&&!z.stg){z.cdw=.85;weEvent({k:'wml',i:z.id,zi:t.id})}return true}walkR(z,t.x,t.z,3.6,dt,.5);return true}
function careR(z,dt){const D=livingW(resW).find(q=>q.hu===3);if(!D||Math.hypot(D.x-z.x,D.z-z.z)>25||deadR(D.x,D.z,5)||livingW(resW).some(q=>q!==z&&!q.hu&&Math.hypot(q.x-D.x,q.z-D.z)<Math.hypot(z.x-D.x,z.z-D.z)))return false;
  if(walkR(z,D.x,D.z,4.2,dt,1.1)){faceR(z,Math.atan2(D.x-z.x,D.z-z.z),dt);z.st=2;if(!D.care){sayW(resW,z,one(WS.keep));doW(z,'band')}D.bl=Math.max(D.bl,g.t+6);if((D.care+=dt)>5){D.care=0;upAgain(resW,D,40)}}return true}
// what to do next when nothing is wrong
const awake=(m,h)=>m.job==='guard'?h<8||h>=14:h>=6&&h<22.5;
function nextR(z,m){const h=hourOf(g.t);if(!awake(m,h)){const b=m.b&&bedsR().find(b=>Math.hypot(b.x-m.b[0],b.z-m.b[1])<.3),p=b?[b.x,b.z]:roomR(z);return{k:'sleep',x:p[0],z:p[1],yaw:b?bedYaw(b):z.yaw,t:1e9}}
  if(z.meal){const c=hm.h.chest,q=z.meal;z.meal=null;const s=c&&reachAt(c);if(s)return{k:'meal',x:s[0],z:s[1],yaw:Math.atan2(c.x-s[0],c.z-s[1]),t:g.t+40,q,n:0}}
  const c=cookNext(z,m)||fixNext(z,m);if(c)return c;
  const job=m.job||(natW({mem:[m]})==='bold'&&!TYPES[m.t].hand&&!liveR().some(o=>o!==m&&o.job==='guard')&&h>7&&h<21?'guard':'rest');
  if(job==='guard'&&Math.random()<(nightK>.5?.3:.85)){const p=yardR(false);return{k:'patrol',x:p[0],z:p[1],t:g.t+40}}
  if(job==='guard'||Math.random()<.25){const o=one(hm.h.ops.filter(o=>o.k==='w'))||hm.h.ops[0],p=postAt(o);return{k:'look',x:p[0],z:p[1],yaw:Math.atan2(o.nx,o.nz),t:g.t+rand(20,40)}}
  if(nightK<.4&&Math.random()<.35){const p=yardR(true);return{k:'yard',x:p[0],z:p[1],t:g.t+rand(25,50)}}
  const p=roomR(z);return{k:'sit',x:p[0],z:p[1],t:g.t+rand(35,80)}}
function calmR(z,T,m,dt){
  if(z.tk){const p=everyone().find(q=>q.id===z.tk.id);if(!p||z.tk.t<g.t||Math.hypot(p.x-z.x,p.z-z.z)>12)z.tk=null;else{if(z.st===7)z.st=0;z.v=0;if(z.st!==7)z.st=0;if(z.gk!=='em_sit')faceR(z,Math.atan2(p.x-z.x,p.z-z.z),dt);return}}
  if(!z.ac||g.t>z.ac.t||z.ac.k!=='sleep'&&!awake(m,hourOf(g.t))||z.ac.k==='sleep'&&awake(m,hourOf(g.t))||z.meal&&z.ac.k!=='sleep'&&z.ac.k!=='meal'){z.ac=nextR(z,m);z.path=null}
  const A=z.ac;if(!A.in){if(A.k!=='sleep'||Math.hypot(A.x-z.x,A.z-z.z)>.6){if(!walkR(z,A.x,A.z,A.k==='patrol'?1.7:1.5,dt,A.k==='sleep'?.6:.5)){if((A.w=(A.w||0)+dt)>30)z.ac=null;return}}A.in=g.t;A.n=0;A.look=z.yaw;if(A.k==='patrol'||A.k==='yard')A.t=g.t+(A.k==='yard'?rand(25,45):rand(5,11))}
  z.v=0;z.st=0;const e=g.t-A.in;
  if(A.k==='sleep'){z.x+=(A.x-z.x)*Math.min(1,dt*5);z.z+=(A.z-z.z)*Math.min(1,dt*5);z.yaw=turn(z.yaw,A.yaw,dt*6);if(e>.5)z.st=7;return}
  if(A.yaw!==undefined&&(A.k!=='meal'||A.n<2))faceR(z,A.yaw+(A.k==='look'?Math.sin(g.t*.4+z.id)*.5:0),dt);
  if(A.k==='meal'){if(!A.n&&e>.4){A.n=1;gestW(z,'pick')}else if(A.n===1&&e>1.8){A.n=2;doW(z,'');const p=roomR(z);z.ac={k:'eat',x:p[0],z:p[1],t:g.t+45,q:A.q}}return}
  if(A.k==='eat'){if(!A.n){A.n=1;gestW(z,'em_sit')}else if(A.n===1&&e>1.5){A.n=2;doW(z,'eat')}else if(A.n===2&&e>8){A.n=3;if(A.q[1])doW(z,'drink')}else if(A.n===3&&e>13){A.n=4;A.t=g.t+12;if(Math.random()<.6)sayW(resW,z,one(WS.rAte))}return}
  if(workR(z,m,A,e,dt))return;
  if(A.k==='sit'){if(!A.n){A.n=1;gestW(z,'em_sit')}return}
  if(A.k==='yard'&&!A.n&&e>1){A.n=1;doW(z,one(['smoke','smoke','map','drink']))}
  if(A.k==='patrol'||A.k==='yard')z.yaw=turn(z.yaw,A.look+Math.sin(g.t*.6+z.id)*1.1,dt*2)}
function simRes(z,T,dt,up){const w=resW,m=memR(z);if(!m||!hm.h||m.z!==z.id){if(rides(z))stepOut(z,cars[z.car],z.seat);zeds.delete(z.id);return}
  if(rides(z))return rideHome(z,m,T,dt);
  if(z.hu)return helpless(z,w,dt,up);
  if(z.shot){z.shot=0;const id=z.tg;z.tg=null;if(up.some(p=>p.id===id)&&g.t-w.angAt>.8){w.angAt=g.t;if(trust(w,id,-2).v<0)allOut(one(WS.rGoBad));else sayW(w,z,one(WS.warn))}}
  const k=Math.exp(-7*dt);z.kx*=k;z.kz*=k;z.x+=z.kx*dt*.4;z.z+=z.kz*dt*.4;z.stg=Math.max(0,z.stg-dt);z.al=0;z.sees=false;z.tm-=dt;z.v=0;const fl=()=>{z.y=standAt(z.x,z.z,z.y)};if(isDown(z)){z.st=0;return fl()}
  if(z.st===7)z.upT=g.t+1.2;if(z.st===7&&resMode==='alarm')z.st=0;if(z.st!==7&&z.upT>g.t){z.st=0;return fl()}
  if(m.out){let p=z.ac;if(!p||p.k!=='out'){let b=null,bd=1e9;for(const q of wayN){const d=Math.hypot(q[0]-z.x,q[1]-z.z);if(d>70&&d<bd){bd=d;b=q}}p=z.ac={k:'out',x:b?.[0]??z.x+80,z:b?.[1]??z.z}}
    if(walkR(z,p.x,p.z,2.3,dt,2)||!up.some(q=>Math.hypot(q.x-z.x,q.z-z.z)<45)){zeds.delete(z.id);m.dead=1;m.z=0}return fl()}
  if(z.st!==7){ammoR(z,TYPES[z.t]);const Q=TYPES[z.t];
    if(Q.hand){if(fightR(z,Q,dt))return fl()}
    else{const load=z.m==='load',near_=deadR(z.x,z.z,1.3);if(shootDead(z,Q,dt,resMode==='alarm'?24:18)){if(z.gk||z.ju>performance.now())doW(z,'');if(load&&z.m!=='load')z.mag=Math.min(Q.mag,z.pay??Q.mag);if(near_&&inHome(near_.x,near_.z)===inHome(z.x,z.z))z.x+=(z.x-near_.x)*dt*1.2,z.z+=(z.z-near_.z)*dt*1.2,push(z,.32,z.y);return fl()}
      if(load){z.st=5;if(z.tm<0){z.mag=Math.min(Q.mag,z.pay??Q.mag);z.m='post';z.tm=1}return fl()}}
    if(careR(z,dt))return fl()}
  if(m.tr)return tripR(z,m,dt,up),fl();
  if(resMode==='alarm'&&z.po&&z.po.h===hm.h){const p=postAt(z.po),o=z.po;if(walkR(z,p[0],p[1],inHome(z.x,z.z)?3:4.6,dt,.45)){faceR(z,Math.atan2(o.nx,o.nz)+Math.sin(g.t*.5+z.id)*.35,dt);z.st=Q_(z)?4:0;if(o.k==='d'&&o.open&&o.hp>0&&doorClear(o)&&!livingW(w).some(q=>!inHome(q.x,q.z)))doorR(o,false)}return fl()}
  calmR(z,T,m,dt);if(z.st!==7)apartR(z,dt);fl()}
const Q_=z=>!TYPES[z.t].hand;
function apartR(z,dt){for(const o of livingW(resW))if(o!==z){const dx=z.x-o.x,dz=z.z-o.z,d=Math.hypot(dx,dz);if(d<.7&&d>.01&&o.st!==7){z.x+=dx/d*dt*.8;z.z+=dz/d*dt*.8;push(z,.32,z.y)}}}
function allOut(line){let i=0;for(const m of liveR()){const z=zeds.get(m.z);goOut(m,i++?null:line)}}

// ---- the same functions as for other groups, but they never turn into enemies ----
{const was=anger;anger=function(w,id,line,t){if(!w.home)return was(w,id,line,t);trust(w,id,-4);allOut(one(WS.rGoBad))}}
{const was=wanderDied;wanderDied=function(z){const w=wanderOf(z);if(!w?.home)return was(z);const m=w.mem[z.slot];if(!m||m.dead)return;m.dead=1;m.z=0;tell(nameR(m)+' is dead');homeT=0;const by=everyone().some(p=>p.id===z.by||p.id===z.tg&&z.shot),L=livingW(w);if(by){fameAdd(nameOf(z.by??z.tg),-3);if(liveR().length)allOut(one(WS.rGoBad))}else if(L.length)soonW(w,1,one(L),one(WS.rDead(nameR(m))))}}
{const was=sawEmote;sawEmote=function(p,id,k){const z=nearW(p,24),w=z&&wanderOf(z);if(!w?.home)return was(p,id,k);if(z.hu||z.st===7||resMode==='alarm')return;z.tk={id,t:g.t+4};soonW(w,.7,z,null,()=>gestW(z,k==='em_sit'?'em_wave':k))}}

// ---- talking with them ----
const RTOPIC=['how','job','from','lost','story','mate','wish','fear','hob','tip','joke','news','loot','horde','well','name','thanks','hi'],
  RSAY={guard:['Can you keep guard?',/\b(guard|watch|patrol|vakt)\b/i],rest:['Take it easy for a while',/\b(rest|relax|easy|sleep|hvil)\b/i],auto:['Do what you think is best',/\b(whatever|think is best|up to you|bestem selv)\b/i],need:['Do you need anything?',/\b(need|trenger|ok\?|everything ok)\b/i],cook:['Can you cook for us?',/\b(cook|kitchen|stove|lag(e)? mat)\b/i],fix:['Can you fix up the house?',/\b(repair|fix|boards?|mend|reparer)\b/i],runf:['Could you go out and look for food?',/\b(look for food|find food|supply run|finn mat)\b/i],rung:['Could you go out and look for ammo and parts?',/\b(ammo and parts|look for (ammo|parts|supplies)|find ammo)\b/i],
    out:['You can\'t live here any more',/\b(move out|leave us|can'?t live here|flytt ut)\b/i],out2:['I mean it. You have to go',/$^/]};
const rsSay=(w,z,s,f)=>answer(w,z,flavour(Array.isArray(s)?one(s):s,factsOf(z.k).t),f);
function resTalk(w,z,id,s,key){const c=ctx(w,z,id),m=memR(z);if(!c||!m||m.out)return;w.talk=g.t;z.tk={id,t:g.t+12};w.q=w.q.filter(q=>q.f);if(z.hu===3)return answer(w,z,one(WS.rHelp));
  const k=key?.startsWith('r:')?key.slice(2):key?'':Object.keys(RSAY).find(k=>RSAY[k][1].test(s));
  if(k&&Object.hasOwn(RSAY,k)){if(k==='need'){const q=z.hp<60?'A bandage would be nice':m.hun?WS.rHun:!m.b?WS.rBed:m.dry?WS.rDry:z.t!==m.t?'Ammo. There\'s none in the chest':WS.rFine;return rsSay(w,z,q)}
    if(k==='out'){m.ask=g.t+40;return rsSay(w,z,WS.rOut)}if(k==='out2'){if(m.ask>g.t)answer(w,z,one(WS.rOut2),()=>goOut(m));return}
    return rsJob(w,z,m,k)}
  const t=key&&RTOPIC.includes(key)?key:!key&&RTOPIC.find(k=>TOPIC[k].re.test(s));if(!t)return rsSay(w,z,['Hm?','Say that again?','Sorry, I was somewhere else']);
  talkTo1(w,z,id,s,t);w.go='home';w.who=null}
function rsJob(w,z,m,k){m.job=k==='auto'?'':k;homeT=0;z.ac=null;let sy={guard:WS.rGuard,rest:WS.rRest,auto:WS.rAuto,cook:cookSay,fix:fixSay,runf:runSay,rung:runSay}[k];if(typeof sy==='function')sy=sy(m);rsSay(w,z,sy,()=>gestW(z,'em_thumb'))}
const talkTo1=talkTo;talkTo=function(w,z,id,s,key){w.home?resTalk(w,z,id,s,key):talkTo1(w,z,id,s,key)};
const jobsR=m=>['guard','cook','fix','runf','rung','rest','auto'].filter(k=>(k==='auto'?'':k)!==m.job);
const sayings1=sayings_;sayings_=function(w,z,id){if(!w.home)return sayings1(w,z,id);const c=ctx(w,z,id),m=memR(z);if(!c||!m||m.out)return[];if(z.hu===3)return[['give:band','Hold still. I have a bandage']];const r=k=>['r:'+k,RSAY[k][0]];
  const wi=RWEP.indexOf(c.p.w);return[...m.ask>g.t?[r('out2')]:[],...jobsR(m).map(r),r('need'),...wi>=0&&RWEP[m.t-W0]!==c.p.w?[['gw:'+c.p.w,'Take my '+WEP[c.p.w].n.toLowerCase()+'. I\'ll take yours']]:[],['give:band','Here, have a bandage'],['give:food','Here, have some food'],...RTOPIC.filter(k=>TOPIC[k].say&&(!TOPIC[k].ok||TOPIC[k].ok(c))&&!(k==='mate'&&c.solo)).map(k=>[k,TOPIC[k].say]),r('out')].slice(0,45)};
// my weapon for theirs
{const was=pickOpt;pickOpt=function(i){const o=opts[optPage*OPTN+i],w=o&&/^gw:(\d+)$/.exec(o[0])?.[1]|0;if(!w)return was(i);if(performance.now()<chatMay||!me.have[w]||!RWEP.includes(w))return;const mag=me.mag[w]|0;for(const q of strip(w,me.mods[w]||0,0))if(stash(q))putDown(q,true);me.have[w]=0;me.mods[w]=0;me.mag[w]=0;if(me.w===w){me.w=0;me.re=0}bagDirty=true;gesture('give');chatSend(o[1],'-');const e={k:'wgun',w,n:mag,i:optI};net.host?resGun(e,net.id):net.event(e);optT=performance.now()+900;opts=[];drawOpts()}}
function resGun(e,id){const z=zeds.get(F(e.i)),i=RWEP.indexOf(F(e.w)),p=everyone().find(q=>q.id===id);if(i<0||!p)return;const back=()=>hostDrop({k:WPK[RWEP[i]],n:1,mag:clamp(F(e.n)|0,0,99)},p.x,p.z,p.y),m=z&&z.cp===RCP&&z.st!==3&&!z.hu&&Math.hypot(z.x-p.x,z.z-p.z)<12&&memR(z);if(!m||m.out)return back();
  const old=TYPES[m.t].w,mag=z.t===m.t?z.mag|0:0;m.t=z.t=W0+i;z.mag=Math.min(TYPES[z.t].mag,clamp(F(e.n)|0,0,99));m.mg=z.mag;z.m='post';z.tk={id,t:g.t+6};trust(resW,id,.5);homeT=0;answer(resW,z,one(WS.rWep),()=>handOver(z,p,{k:WPK[old],n:1,mag:WEP[old].melee?0:mag}))}
{const was=gotGift;gotGift=function(id,kind,i){const z=zeds.get(i);if(!z||z.cp!==RCP)return was(id,kind,i);was(id,kind,i);const m=memR(z);resW.go='home';if(m&&kind==='food'&&m.hun){m.hun=0;homeT=0}}}
{const was=net.on.event;net.on.event=(from,e)=>{if(mode!=='menu'&&net.host&&e?.k==='wgun'){if(mates.has(from))resGun(e,from);return}was(from,e)}}

// ---- somebody lies there bleeding: hold F with a bandage, without having to talk first ----
let aidT=0;const aidBand=()=>me.band>0||count('band')>0;
{const was=buildNear;buildNear=function(){was();near.aid=null;if(me.st||me.car>=0||me.rd)return;let bd=1.9;for(const z of zeds.values())if(z.hu===3&&TYPES[z.t].own&&z.st!==3&&Math.abs(z.y-me.y)<1.5){const d=Math.hypot(z.x-me.x,z.z-me.z);if(d<1.9)act1('aid',z.id,d,{aid:z},z.x,z.y+.5,z.z);if(d<bd){bd=d;near.aid=z}}if(near.aid)for(const k of ACTK)if(k!=='aid'&&k!=='mate')near[k]=null}}
const aidTip=()=>{const n=whoIs(near.aid.k).n;return aidT?'Helping '+n+' '+Math.round(aidT/2*100)+'%':aidBand()?'Hold F to bandage '+n:n+' needs a bandage. You have none'};
function aidHold(dt){const z=near.aid;if(z&&!near.mate&&playing&&keys.has('KeyF')&&aidBand()&&!ui){if(!aidT)gesture('dogband');me.face=Math.atan2(z.x-me.x,z.z-me.z);if((aidT+=dt)>2){aidT=0;keys.delete('KeyF');if(count('band'))lose('band',1);else me.band--;gesture('');net.host?gotGift(net.id,'band',z.id):net.event({k:'wgive',c:'band',i:z.id})}}else{if(aidT&&me.gk==='dogband')gesture('');aidT=0}}

// ---- at home the backpack is off ----
const livesHere=z=>TYPES[z.t].own&&(net.host?liveR().some(m=>m.k===z.k&&!m.tr):!!resNet?.q?.some(m=>m[0]===z.k&&!m[8])),noPack=z=>{if(!hm.h||z.hu===3||z.st===3||!livesHere(z))return z.npk=false;const r=z.npk?14:-.2;return z.npk=inHome(z.x,z.z,r)};

// ---- asleep ----
const ASLEEP={...LIE_BACK,y:.2,up:[0,0,0],head:[-.05,.25,0],R:[-.28,0,-.2],L:[-.12,0,.2],Re:-.9,Le:-.25,LR:[-.04,0,-.07],LL:[-.1,0,.07],LRk:.08,LLk:.16};
// lying down and getting up: by way of one knee and sitting
function sleepPose(m,z,dt){const on=z.st===7;m.zw=clamp((m.zw||0)+(on?dt*.6:-dt*.8),0,1);if(!m.zw)return;const k=m.zw,t=performance.now()/1000+z.id,S={...ASLEEP,up:[Math.sin(t*1.3)*.025,0,0]},b=poseNow(m);
  k<.3?hitMix(m,b,KNEEL_UP,ease(0,.3,k),true):k<.62?hitMix(m,KNEEL_UP,SIT_UP,ease(.3,.62,k),true):hitMix(m,SIT_UP,S,ease(.62,1,k),true);const r=1-Math.min(1,k/.3);m.hips.rotation.y*=r;m.hips.rotation.z*=r;onGround(m)}
setTimeout(()=>{Object.defineProperties(GF,{resW:{get:()=>resW},resMode:{get:()=>resMode}});Object.assign(GF,{moveIn,packRes,okRes,loadRes,countR,bedsR,postAt,opName,resGun,addBuild,builds,RCP,hostBuildT:e=>hostBuild(e,net.id),aidTip,resTick,dwellings,stow,inHome,setHome,hordeOn})},0);
