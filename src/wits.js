// ---------- how other survivors think: they see you first, hide, watch, weigh you up, and then decide ----------
// Included after trips.js. Only the host runs it, and everybody else just sees where people are (z.st 6: crouching and quiet).
// w.W is what a group is up to, with w.go 'wit': {st, who, at, end}. st: 'watch' looks at somebody from cover, 'listen' heard shots, 'hail' walks up to talk,
// 'wait' lets them come closer, 'slip' gets away unseen, 'stalk' follows at a distance, 'ambush' lies in wait. W.trap: one talks while the others hide (z.hid).
// w.war is set while a hostile group really fights. Until then its people hold their fire (simPerson below).
// z.wgo: where one of them should be {x,z,v,st,sneak}. z.eyed: a player is looking that way and could see them.
Object.assign(WS,{
  lower:['Mind putting the gun away? Then we can talk','Talk is easier without that in your hands','I\'ll come closer when that gun is down'],lowered:['Better. Thank you','Ok. Now I can breathe','Good. That helps'],
  alone1:['Just me. You?','Only me out here','Nobody else. Just me'],watching:['There\'s a gun pointed at you right now. Lower yours, and everybody walks away','I\'m not alone. Put it down, slowly','Look behind you. Then put it down'],
  outed:['Ok. Ok! They\'re with me. We had to be sure about you','Come out. They saw you. ...Sorry. You can\'t be too careful','Good eyes. They\'re my friends. We hide when strangers come'],
  rob2:['And don\'t look around. You\'re surrounded','My friends are watching you. So be nice'],robOff:['Ok, ok! Bad idea. We\'re leaving','Easy! We\'re going. Forget you saw us'],robOff1:['Ok, ok! Bad idea. I\'m leaving','Easy! I\'m going. Forget you saw me'],
  look:['Somebody\'s coming!','Heads down. Someone\'s out there','Company. Get down'],newgun:['Look at this. It even works','Finally, something better than what I had','This is mine now']});
const realP=id=>id===net.id?me:mates.get(id),GUNBITS=WEP.reduce((s,q,i)=>s|(i&&!q.melee?1<<i:0),0);
const gunOut=p=>!!p?.w&&!WEP[p.w].melee,gunOn=p=>gunOut(p)||!!((p?.hv|0)&GUNBITS),hasGun=z=>!TYPES[z.t].hand;
const faceP=p=>p.tf??p.face??0,distW=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
// how dangerous a player looks: a gun in the hands counts most, one on the back nearly as much, and so do friends close by
const mightP=p=>(gunOut(p)?3.4:gunOn(p)?2.5:p.w?1.4:.45)*clamp((p.hp??100)/80,.4,1);
function edgeW(w,L,id){const p=realP(id);if(!p)return 0;let a=mightP(p),b=0;for(const o of everyone())if(o.id!==id&&!o.st&&distW(o,p)<40)a+=mightP(realP(o.id)||o);
  for(const t of mates0(id))if(t!==w)for(const z of livingW(t))if(!z.hu&&distW(z,p)<40)a+=hasGun(z)?2:.9;
  for(const z of ableW(L))b+=(z.t===UN?.35:hasGun(z)?2.8:1.1)*clamp(z.hp/80,.3,1.1);return Math.log2(Math.max(b,.2)/a)}
// is this a good moment? Back turned, hands full, hurt, or busy with the dead
function moment(p,z){const r=realP(p.id)||p;let s=0;if(Math.cos(Math.atan2(z.x-p.x,z.z-p.z)-faceP(p))<-.2)s+=.5;if(r.se||r.job||r.re>0||r.re===true||r.mp)s+=.6;if((r.hp??100)<50)s+=.6;if(gunOn(r)&&!gunOut(r))s+=.5;if(gunOut(r)&&r.act)s-=.5;
  for(const o of zeds.values())if(!TYPES[o.t].gun&&(o.st===1||o.st===2)&&distW(o,p)<9){s+=.5;break}return s}
const nerveW=w=>({bold:.15,careful:1,loner:.6}[natW(w)])+Math.min(3,w.scared||0)*.4;
// a place to be that p can't see while you crouch. want(x,z,distance to p): lower is better. must: nothing rather than a place in the open
function hideSpot(z,p,o={}){const cx=o.x??z.x,cz=o.z??z.z,L=livingW(wanderOf(z));let b=null,bs=1e9;
  for(let i=0;i<(o.n||44);i++){const a=rand(0,6.283),d=rand(o.min||0,o.r||14),x=cx+Math.sin(a)*d,y=cz+Math.cos(a)*d,dp=Math.hypot(x-p.x,y-p.z);if(Math.abs(x)>LIM-4||Math.abs(y)>LIM-4||dp<(o.near||7)||!inFree(x,y)||deepWater(x,y)||inHome(x,y)||inPost(x,y,8))continue;
    let s=Math.hypot(x-z.x,y-z.z)*.3+(o.want?o.want(x,y,dp):0);if(s>=bs)continue;if(L.some(q=>q!==z&&q.wgo&&Math.hypot(q.wgo.x-x,q.wgo.z-y)<2))s+=6;if(s>=bs)continue;
    const h=height(x,y);if(sight(p.x,p.y+1.55,p.z,x,h+.75,y)){if(o.must)continue;s+=14}else if(sight(p.x,p.y+1.55,p.z,x,h+1.2,y))s+=7;if(s<bs){bs=s;b={x,z:y}}}
  return b}
const goTo=(z,b,v,st,more)=>{z.wgo=b?{x:b.x,z:b.z,v,st,...more}:{x:z.x,z:z.z,v,st,...more}};
const atGo=z=>!z.wgo||Math.hypot(z.wgo.x-z.x,z.wgo.z-z.z)<1.1;

// ---- seeing and being seen ----
function spotted(w,L,up){let b=null,bd=1e9;const far=nightK>.5?30:58;
  for(const p of up){if(p.car>=0&&p.v>2)continue;for(const z of L){if(z.hu)continue;const d=distW(p,z);if(d>=bd||d>far*(p.cr?.55:1)*seenK(p)||d>10&&Math.cos(Math.atan2(p.x-z.x,p.z-z.z)-z.yaw)<-.1)continue;if(seeP(z.x,z.y+1.6,z.z,p)){bd=d;b=p}}}
  return b&&{p:b,d:bd}}
// who of them a player could see right now, and whether somebody hiding has been found: looked straight at for a moment
function eyesOn(w,L,p,st){const W=w.W,lookAt=z=>Math.cos(Math.atan2(z.x-p.x,z.z-p.z)-faceP(p)),T=W?.trap&&livingW(w).find(z=>!z.hid),tc=T?lookAt(T):-1;let vis=false;      // tc: who looks at the one who talks is not looking at the others
  for(const z of L){const d=distW(p,z),c=lookAt(z),s=d<60&&seeP(z.x,z.y+(z.st===6&&atGo(z)?.85:1.6),z.z,p)>0;if(s||d<60&&z.st===6&&seeP(z.x,z.y+1.6,z.z,p))vis=true;z.eyed=s&&c>.55&&d<24;      // further off they risk it
    z.star=s&&d<30&&c>tc&&c>Math.cos(Math.min(.3,1.1/d+.03))?(z.star||0)+st:Math.max(0,(z.star||0)-st);if(z.star>1.5&&W){W.found=z;z.star=0}}
  if(vis){W.seen=g.t;W.px=p.x;W.pz=p.z}return vis}
const coming=(p,z)=>p.v>1&&Math.cos(Math.atan2(z.x-p.x,z.z-p.z)-faceP(p))>.75;

// ---- changing their minds ----
function endW(w,cool=0){const W=w.W;w.W=null;if(w.go==='wit'){w.go='walk';w.who=null}for(const z of livingW(w)){z.hid=0;z.wgo=null;z.star=0}if(cool)w.coolTo=Math.max(w.coolTo,g.t+cool);return W}
function startW(w,L,st,id,t,more){for(const z of L){if(z.gk||z.ju>performance.now())doW(z,'');z.wgo=null;z.star=0;if(st!=='hail')z.hid=0}w.q=[];w.ask=null;w.go='wit';w.who=id;const was=w.W;w.W={st,who:id,at:g.t,end:g.t+t,seen:g.t,px:was?.px,pz:was?.pz,...more};return w.W}
function warOn(w,id){w.war={id,at:g.t,last:g.t,n0:ableW(livingW(w)).length,chk:g.t+rand(2,4)};w.give=0;endW(w);for(const z of livingW(w))z.layN=0}
// those who were already hostile open the fight
function strikeW(w,L,p){warOn(w,p.id);for(const z of ableW(L)){z.tg=p.id;z.al=14;z.lx=p.x;z.lz=p.z;z.m='post';z.tm=0;z.react=.25+Math.random()*.5}}
{const was=anger;anger=function(w,id,line,t){const m=w.mood;for(const z of livingW(w))z.hid=0;was(w,id,line,t);if(!w.home&&w.mood==='foe'&&m!=='foe')warOn(w,id)}}
// breaks off a fight: away, out of sight, and they won't be back soon
function retreatW(w,L,p,say=true){if(say)sayW(w,one(ableW(L))||L[0],L.length<2?'Not worth it!':one(WS.back));w.war=null;w.hurt=0;w.scared=(w.scared||0)+1;for(const z of L){z.al=0;z.tg=null;z.sees=false;z.m='post';z.go=z.path=null;z.tm=0;z.react=0}startW(w,L,'slip',p.id,40,{run:1,px:p.x,pz:p.z})}

// ---- the choice, after having looked for a while ----
function chooseW(w,L,p,d){const r=realP(p.id)||p,e=edgeW(w,L,p.id),br=nerveW(w),n=natW(w),gun=gunOut(r),any=gunOn(r),q=Math.random(),slip=()=>startW(w,L,'slip',p.id,26,{px:p.x,pz:p.z,run:d<12});
  if(w.mood==='foe'){const arms=L.some(hasGun);if(e+.7<br||any&&!arms&&q<.9||any&&e<.35&&q<.6){w.scared=(w.scared||0)+.3;return slip()}return startW(w,L,d<22||coming(p,L[0])?'ambush':'stalk',p.id,48,{px:p.x,pz:p.z})}
  if(w.style==='rob'&&!w.hit?.has(nameOf(p.id))){if(e<.1||gun&&e<.6)return slip();return hailW(w,L,p,L.length>1&&q<.75)}
  if(w.fake){if(L.length>1&&e>-.9)return hailW(w,L,p,true);if(e>-.6||!gun)return hailW(w,L,p,false);return slip()}
  if(knowOf(w,p.id).v<2){if(gun&&n!=='bold'&&q<.5||e<-1.2&&q<.6)return slip();return startW(w,L,'wait',p.id,28,{px:p.x,pz:p.z,pass:q>.8})}
  if(n==='loner'&&q<.4||gun&&r.act&&q<.5)return slip();return hailW(w,L,p,false)}
// one walks up with empty hands. trap: the others find cover around the place where they will talk
function hailW(w,L,p,trap){const W=startW(w,L,'hail',p.id,30,{px:p.x,pz:p.z});if(!trap)return W;
  const A=L.find(z=>!hasGun(z)&&z.t!==UN)||L[0],aA=Math.atan2(A.x-p.x,A.z-p.z);let n=0;for(const z of L){if(z===A)continue;
    const b=hideSpot(z,p,{x:(A.x+p.x)/2,z:(A.z+p.z)/2,r:24,must:1,near:10,n:70,want:(x,y,dp)=>Math.abs(dp-16)*.8+Math.max(0,1.2-Math.abs(wrap(Math.atan2(x-p.x,y-p.z)-aA)))*5});
    if(b){z.hid=1;goTo(z,b,3,6,{sneak:1});n++}}
  W.trap=n>0;W.ready=g.t+rand(2,4);return W}

// ---- while one talks and the others hide ----
function trapTick(w,L,W,up,st){const H=L.filter(z=>z.hid),p=up.find(q=>q.id===W.who),A=L[0];
  if(!H.length||!p||A?.hid||w.mood==='foe'||!['wit','meet','follow','rob','guard','held'].includes(w.go)){endW(w);return false}
  eyesOn(w,H,p,st);const r=realP(p.id)||p,e=edgeW(w,L,p.id)+.6,br=nerveW(w),out=s=>{W.trap=false;for(const z of H){z.hid=0;z.wgo=null}sayW(w,A,one(s))};
  const open=q=>sight(p.x,p.y+1.55,p.z,q.x,height(q.x,q.z)+.75,q.z);
  for(const z of H){z.frz=z.eyed&&(!atGo(z)||open(z))?(z.frz||0)+st:0;      // caught in the open: still for a moment, then on to cover
    if(z.moveT>g.t||z.eyed&&z.frz<1.2||!atGo(z)&&!open(z.wgo))continue;const dp=distW(z,p);if(dp>27||dp<8||open(z)||!atGo(z)){z.moveT=g.t+rand(2,4);const a=Math.atan2(z.x-p.x,z.z-p.z),b=hideSpot(z,p,{x:p.x+Math.sin(a)*17,z:p.z+Math.cos(a)*17,r:14,must:1,near:9,want:(x,y,d)=>Math.abs(d-15)*.5});if(b)goTo(z,b,dp>27||z.eyed?4.2:2.4,6,{sneak:dp<27})}}
  // found, or the one who talks has a gun in their face
  if(W.found){W.found=null;if(e>br&&(w.fake||w.style==='rob')&&!(gunOut(r)&&r.act)){anger(w,p.id,one(WS.turn),.3);return true}out(WS.outed);w.turn+=40;if(w.go==='rob'){leaveW(w,300);w.flee=g.t+12;endW(w)}return false}
  if(w.point||w.go==='held'||w.hitBy===p.id){W.pt=(W.pt||0)+st;if(W.pt>1.2&&!W.warned){W.warned=1;sayW(w,A,one(WS.watching))}if(W.pt>5){if(e+.4>br){anger(w,p.id,one(WS.turn),.25);return true}out(WS.outed)}}else W.pt=Math.max(0,(W.pt||0)-st);
  if(w.go==='rob'&&!W.told){W.told=1;soonW(w,3.4,A,one(WS.rob2))}
  return w.go==='wit'?hailTick(w,L,W,p,st):false}
// false friends wait for the right moment, and give up if it never comes
function turnNow(w,L,p){const z=L.slice().sort((a,b)=>distW(a,p)-distW(b,p))[0];if(w.turn>-30&&L.some(q=>q.hid&&distW(q,p)>32))return false;if(edgeW(w,L,p.id)+moment(p,z)+(L.some(q=>q.hid)?.5:0)>nerveW(w))return true;
  if(w.turn<-75){const s=L.length<2;soonW(w,.1,L[0],one(s?WS.bye1:WS.bye));leaveW(w,300);endW(w);w.turn=rand(20,50);w.scared=(w.scared||0)+.5}return false}

function hailTick(w,L,W,p,st){const A=L[0],d=distW(A,p),r=realP(p.id)||p;if(g.t>W.end||d>75){endW(w,60);return true}
  if(d<(gunOut(r)?19:15)&&seeP(A.x,A.y+1.6,A.z,p)){const T=W.trap;w.go='walk';w.W=null;meetW(w,L,p);if(T){w.W=W;if(w.go==='meet')soonW(w,2.6,A,one(WS.alone1))}return true}
  // the others stay back until they know more
  if(!(W.trap&&g.t<W.ready))goTo(A,{x:p.x,z:p.z},2.1,0);L.forEach((z,i)=>{if(z===A||z.hid)return;const a=Math.atan2(A.x-p.x,A.z-p.z);goTo(z,{x:A.x+Math.sin(a)*5+Math.cos(a)*(i%2?3:-3),z:A.z+Math.cos(a)*5-Math.sin(a)*(i%2?3:-3)},2.3,0)});return true}

// ---- a group's caution, four times a second. True: nothing else decides for them now ----
function witTick(w,L,pl,up,st,danger){
  if(w.home||w.team||w.feud||w.mi||inEv(w)||L.some(rides)||L.some(z=>z.hu===3)){if(w.W)endW(w);return false}
  const W=w.W;if(w.mood==='foe'&&w.war){warTick(w,L,up,st);return false}
  if(W?.trap)return trapTick(w,L,W,up,st);
  if(w.mood!=='foe'&&(w.point||w.go!=='walk'&&w.go!=='wit')){if(W)endW(w);if(w.go==='meet')meetTick(w,L,up,st);return false}
  if(w.go==='wit'&&!W)w.go='walk';
  w.sneak=!danger&&!W&&!(w.flee>g.t)&&L.some(z=>deadR(z.x,z.z,24));
  if(!W){
    if(danger||w.flee>g.t)return false;const s=g.t<w.coolTo&&w.mood!=='foe'?null:spotted(w,L,up);
    if(!s)return hearW(w,L,pl);const{p,d}=s,K=knowOf(w,p.id),r=realP(p.id)||p;
    if(w.mood==='friend'&&!w.fake&&K.v>=5){if(d<26&&!(g.t<w.coolTo))meetW(w,L,p);return false}
    const t=(w.mood==='foe'||w.fake||w.style==='rob'?rand(4,8):K.v<2?rand(5,10):rand(2.5,5.5))+(gunOut(r)?2:0),N=startW(w,L,'watch',p.id,t,{px:p.x,pz:p.z});
    if(L[1]&&d>20)gestW(L[0],'em_point');for(const z of L)goTo(z,hideSpot(z,p,{r:11}),3.6,6);if(w.seek&&w.rest>g.t&&d<30&&L[1])sayW(w,L[L.length-1],one(WS.look));return!!N}
  if(W.st==='listen'){const s=spotted(w,L,up);if(s){w.W=null;w.go='walk';w.coolTo=Math.min(w.coolTo,g.t);return true}if(g.t>W.end){const go=w.mood==='foe'||w.fake||w.style==='rob'?.7:natW(w)==='bold'?.5:.1,{px,pz}=W;endW(w);w.rest=0;if(Math.random()<go){w.path=wayTo(w.x,w.z,px,pz);w.goal='the shooting'}else{w.coolTo=Math.max(w.coolTo,g.t+30);w.path=[];pickGoal(w,pl)}}return true}
  const p=up.find(q=>q.id===W.who);if(!p){endW(w,20);return true}if(danger&&W.st!=='slip'){W.end+=st;return true}
  const vis=eyesOn(w,L,p,st),d=Math.min(...L.map(z=>distW(z,p))),e=edgeW(w,L,p.id),near=L.slice().sort((a,b)=>distW(a,p)-distW(b,p))[0];
  if(W.st==='hail')return hailTick(w,L,W,p,st);
  if(W.st==='watch'){if(g.t-W.seen>14||d>82){endW(w,20);return true}if(g.t>W.end||d<11||W.found)chooseW(w,L,p,d);return true}
  if(W.st==='wait'){if(d<20&&near&&!near.hu&&seeP(near.x,near.y+1.6,near.z,p)){w.W=null;w.go='walk';for(const z of L)z.wgo=null;meetW(w,L,p);return true}if(g.t>W.end||d>62||W.pass&&!coming(p,L[0])&&g.t-W.at>6)endW(w,130);return true}
  if(W.st==='slip'){if(d>72||g.t>W.end&&!vis){endW(w);w.coolTo=g.t+(w.mood==='foe'?90:200);w.path=[];w.rest=0;pickGoal(w,pl);return true}
    for(const z of L){const run=W.run||z.eyed||d<16;if(z.wgo&&!atGo(z)&&z.wgo.run>=(run?1:0)&&!(g.t>z.wgo.t))continue;const a=Math.atan2(z.x-p.x,z.z-p.z),b=hideSpot(z,p,{x:z.x+Math.sin(a)*13,z:z.z+Math.cos(a)*13,r:10,want:(x,y,dp)=>-dp*.5});goTo(z,b||{x:z.x+Math.sin(a+rand(-.6,.6))*12,z:z.z+Math.cos(a+rand(-.6,.6))*12},run?5.1:2.7,6,{run:run?1:0,sneak:0,t:g.t+5})}return true}
  // ---- those who mean harm
  const br=nerveW(w),good=e+moment(p,near)+(W.st==='ambush'?.5:.3),gunNear=L.some(z=>hasGun(z)&&distW(z,p)<30&&seeP(z.x,z.y+1.5,z.z,p));
  if(W.found){W.found=null;if(e+.3>br||d<6)strikeW(w,L,p);else startW(w,L,'slip',p.id,30,{run:1,px:p.x,pz:p.z});return true}
  if(good>br+.35&&(gunNear&&d<26||d<8)){strikeW(w,L,p);return true}
  if(g.t>W.end||d>95||e<br-1.6){if(e>br+.2&&d<45&&gunNear||e>br+.8&&d<60)strikeW(w,L,p);else startW(w,L,'slip',p.id,26,{px:p.x,pz:p.z});return true}
  if(W.st==='ambush'){if(d>40&&!coming(p,near)){W.st='stalk';return true}for(const z of L)if(!z.wgo||atGo(z)&&!z.eyed&&!(z.moveT>g.t)&&sight(p.x,p.y+1.55,p.z,z.x,z.y+.75,z.z)){z.moveT=g.t+3;goTo(z,hideSpot(z,p,{r:13,near:9,want:(x,y,dp)=>Math.abs(dp-(hasGun(z)?16:10))*.25}),3.4,6,{sneak:d<30})}return true}
  // stalking: behind the player, from cover to cover, closer with every minute
  const want=Math.max(13,30-(g.t-W.at)*.4),f=faceP(p);for(const z of L){if(z.eyed||z.moveT>g.t||!atGo(z)&&d<60&&Math.hypot(W.sx-p.x,W.sz-p.z)<8)continue;const dz=distW(z,p);if(z.wgo&&Math.abs(dz-want)<7&&!sight(p.x,p.y+1.55,p.z,z.x,z.y+.75,z.z))continue;
    z.moveT=g.t+rand(1.5,3);const a=Math.atan2(z.x-p.x,z.z-p.z),b=hideSpot(z,p,{x:p.x+Math.sin(a)*want,z:p.z+Math.cos(a)*want,r:12,near:10,want:(x,y)=>Math.max(0,Math.cos(Math.atan2(x-p.x,y-p.z)-f))*5});goTo(z,b,dz>40?4.4:2.8,6,{sneak:dz<32})}W.sx=p.x;W.sz=p.z;return true}
// shots somewhere: down, and listen
const shotsW=new Map();
function hearW(w,L,pl){let s=null;for(const p of pl){const k=w.id_+p.id,o=shotsW.get(k);shotsW.set(k,p.sh);if(o!==undefined&&o!==p.sh&&distW(p,L[0])<(p.nz>0?Math.max(45,p.nz*2):110))s=p}
  const E=w.ear;w.ear=null;if(!s&&!E||g.t<w.coolTo||w.team||w.hearT>g.t)return false;w.hearT=g.t+45;const x=s?.x??E.x,z=s?.z??E.z;startW(w,L,'listen',null,rand(3,7),{px:x,pz:z});for(const q of L)goTo(q,hideSpot(q,{x,y:height(x,z),z},{r:8}),3.4,6);return true}
// while they talk: a gun in your hands keeps them away
function meetTick(w,L,up,st){const p=up.find(q=>q.id===w.who),r=p&&realP(p.id),K=p&&knowOf(w,p.id);if(!r||K.v>=5||w.ask)return;const out=gunOut(r);
  if(out&&!w.low){if((w.lowT=(w.lowT||0)+st)>4&&g.t-w.talk>2.5){w.low=1;w.lowAt=g.t;sayW(w,L[0],one(WS.lower))}}
  else if(w.low===1&&!out){w.low=2;trust(w,p.id,.7);answer(w,L[0],one(WS.lowered),()=>gestW(L[0],'em_thumb'))}
  else if(w.low===1&&g.t-w.lowAt>16){w.low=2;trust(w,p.id,-.4)}}
{const was=meetW;meetW=function(w,L,q){w.low=0;w.lowT=0;was(w,L,q)}}
const farW=(w,p)=>{const v=knowOf(w,p.id).v;return v>=5?4.5:gunOut(realP(p.id)||p)?11:7};
// robbers who find a gun in their face think again
{const was=guardW;guardW=function(w,L,p,pd,st){if(w.go==='rob'&&p&&w.hitBy===p.id&&!w.W?.trap&&gunOut(realP(p.id)||p)&&edgeW(w,L,p.id)<.5){w.offT=(w.offT||0)+st;if(w.offT>.5){w.offT=0;sayW(w,L[0],one(L.length<2?WS.robOff1:WS.robOff));leaveW(w,400);startW(w,L,'slip',p.id,30,{run:1,px:p.x,pz:p.z});w.scared=(w.scared||0)+1;return}}was(w,L,p,pd,st)}}
// those in hiding don't speak or wave
{const say=sayW;sayW=function(w,z,s){if(z?.hid)z=livingW(w).find(q=>!q.hid)||null;say(w,z,s)};const ges=gestW;gestW=function(z,k){if(!z?.hid)ges(z,k)};const c0=ctx;ctx=function(w,z,id){const c=c0(w,z,id);if(c&&w.W?.trap){c.L=c.L.filter(q=>!q.hid);c.solo=c.L.length<2}return c}}

// ---- in a fight, four times a second: who goes where, and whether it is still worth it ----
function warTick(w,L,up,st){const R=w.war,A=ableW(L);if(A.some(z=>z.al>0))R.last=g.t;else if(g.t-R.last>10){w.war=null;w.coolTo=g.t+20;return}
  const s=A.find(z=>z.sees&&up.some(q=>q.id===z.tg));if(s)R.id=s.tg;const p=up.find(q=>q.id===R.id);if(!p||!A.length)return;const r=realP(p.id)||p,d=Math.min(...A.map(z=>distW(z,p)));
  const G=A.filter(hasGun);G.forEach((z,i)=>{z.role=G.length>1&&i%2?1:0});
  // reloading, patching up or nearly dead: now somebody moves up
  if((r.re>0||r.re===true||r.job===1||(r.hp??100)<35)&&!(R.push>g.t)){R.push=g.t+7;const z=G.slice().sort((a,b)=>distW(a,p)-distW(b,p))[0];if(z&&z.hp>45)z.push=g.t+5;for(const q of A)if(!hasGun(q))q.rush=g.t+4}
  if(g.t<R.chk)return;R.chk=g.t+rand(1.5,3);const e=edgeW(w,A,p.id),lost=R.n0-A.length,hp=A.reduce((s,z)=>s+z.hp,0)/A.length,panic=-e+lost*.5+(hp<50?.6:0)-(natW(w)==='bold'?.5:0)+(w.give?1:0);
  if((lost>0||hp<65||w.give)&&panic>.55&&d>5&&Math.random()<.6)retreatW(w,L,p)}
// with only a bat against a gun: from corner to corner, and a rush when the gun is empty or looks the other way
{const was=meleeW;meleeW=function(z,T,w,dt,up){const p=w.mood==='foe'&&w.war&&!w.feud&&z.al>0?up.find(q=>q.id===z.tg):null,r=p&&!p.zi&&realP(p.id);
  if(r&&gunOut(r)&&!(z.react>0)&&!(z.rush>g.t)&&!deadR(z.x,z.z,3)){const d=distW(p,z);if((z.lk=(z.lk||0)-dt)<0){z.lk=.25;z.sees=d<55&&seeP(z.x,z.y+1.6,z.z,p)>0;if(z.sees){z.al=9;z.lx=p.x;z.lz=p.z}}
    const away=Math.cos(Math.atan2(z.x-p.x,z.z-p.z)-faceP(p))<.3,help=mates_(z).some(q=>q.m==='fire'&&q.sees);if(d<6.5||(away||help||r.re>0||r.re===true)&&d<22){z.rush=g.t+3.5;return was(z,T,w,dt,up)}
    if(!z.lay||g.t>z.layT){z.layN=(z.layN||0)+1;if(z.layN>3)w.give=1;z.layT=g.t+rand(5,8);z.lay=hideSpot(z,{...p,x:z.lx,z:z.lz},{r:13,near:5,want:(x,y,dp)=>dp*.4})}
    if(z.gk||z.ju>performance.now())doW(z,'');if(z.lay){if(Math.hypot(z.lay.x-z.x,z.lay.z-z.z)>.6){z.st=1;walkTo(z,z.lay.x,z.lay.z,T.v,dt)}else{z.st=6;z.yaw=turn(z.yaw,Math.atan2(z.lx-z.x,z.lz-z.z),dt*6)}return true}}
  return was(z,T,w,dt,up)}}

// ---- one of them ----
{const was=simPerson;simPerson=function(z,T,dt,up){const w=wanderOf(z);if(!w||w.home||z.hu||w.mood!=='foe'||w.feud||w.war||w.team||inEv(w)||rides(z)||w.hold>g.t)return was(z,T,dt,up);
  // hostile, but not fighting yet: nobody shoots before it is time
  const W=w.W,p=up.find(q=>q.id===z.tg);if(z.shot&&p){const L=livingW(w);if(W?.st==='slip'&&(!hasGun(z)||distW(z,p)>9)){if(givesUp(z,w))return;z.shot=0;W.run=1}else{strikeW(w,L,p);return was(z,T,dt,up)}}
  else if(w.hurt&&p&&W?.st!=='slip'){strikeW(w,livingW(w),p);return was(z,T,dt,up)}
  if(z.al>0&&z.heard&&!W&&z.lx!==undefined)w.ear={x:z.lx,z:z.lz};z.shot=0;z.al=0;z.tg=null;z.heard=0;was(z,T,dt,[])}}
{const was=calmW;calmW=function(z,T,w,dt){const Q=z.wgo,W=w.W;if(w.home||w.feud||inEv(w)||w.ev&&w.go==='ev')return was(z,T,w,dt);
  if(Q&&W&&(w.go==='wit'||z.hid)&&!(w.point&&!z.hid)){if(z.m!=='post'){z.m='post';z.path=null}const d=Math.hypot(Q.x-z.x,Q.z-z.z),p=everyone().find(q=>q.id===W.who),a=Math.atan2((p?.x??W.px)-z.x,(p?.z??W.pz)-z.z);
    if(d>(z.mv?.55:1)&&!(Q.sneak&&z.eyed&&!(z.hid&&z.frz>1.2))){z.mv=1;if(z.gk||z.ju>performance.now())doW(z,'');z.st=1;walkTo(z,Q.x,Q.z,(z.hid&&z.frz>1.2?Math.max(Q.v,3.6):Q.v)*(z.hp<35?.8:1),dt);if(Q.sneak)z.st=6;return}
    z.mv=0;z.st=Q.sneak&&d>1?6:Q.st;z.yaw=turn(z.yaw,a,dt*5);return}
  // the others keep behind the one who talks until they trust you
  if(w.go==='meet'&&!w.point&&w.who!==null){const L=livingW(w),n=L.indexOf(z),p=n>0&&everyone().find(q=>q.id===w.who);if(p&&knowOf(w,w.who).v<4.5&&!L.some(q=>q.hu===3)){if(!(z.owT>g.t)){z.owT=g.t+3;const A=L[0],a=Math.atan2(A.x-p.x,A.z-p.z)+(n%2?.45:-.45),k=gunOut(realP(p.id)||p)?6.5:3.5;z.ow=null;for(const f of[1,.7,.4]){const x=A.x+Math.sin(a)*k*f,y=A.z+Math.cos(a)*k*f;if(inFree(x,y)&&!deepWater(x,y)){z.ow=[x,y];break}}}
      if(z.ow&&!(z.gt>g.t)){const d=Math.hypot(z.ow[0]-z.x,z.ow[1]-z.z);if(z.m!=='post'){z.m='post';z.path=null}if(d>(z.mv?.6:1.6)){z.mv=1;if(z.gk||z.ju>performance.now())doW(z,'');z.st=1;walkTo(z,z.ow[0],z.ow[1],2,dt);return}z.mv=0;z.st=0;z.yaw=turn(z.yaw,Math.atan2(p.x-z.x,p.z-z.z)+(n===L.length-1&&n>1?Math.sin(g.t*.5)*1.4:0),dt*4);return}}}
  // on the road they stop now and then and look around
  if(w.go==='walk'&&!w.feud&&!w.point&&w.path.length&&!(w.flee>g.t)&&!(w.rest>g.t)){w.lookT??=g.t+rand(12,30);if(g.t>w.lookT){w.lookT=g.t+rand(18,40);w.pause=g.t+rand(1.6,3.2)}if(w.pause>g.t){z.v=0;z.mv=0;z.st=w.sneak?6:0;if(!(z.lkA>g.t)){z.lkA=w.pause;z.lkY=z.yaw+(livingW(w).indexOf(z)?rand(2.2,4.1):rand(-1.6,1.6))}z.yaw=turn(z.yaw,z.lkY,dt*3.5);return}}
  // strangers give you a wide berth
  if(w.go==='walk'&&w.path.length&&!w.point&&!(w.rest>g.t)&&z===livingW(w)[0]){const p=everyone().find(q=>!q.st&&distW(q,z)<9&&knowOf(w,q.id).v<6),[X,Z]=w.path[0];if(p){const a=Math.atan2(X-z.x,Z-z.z),b=wrap(Math.atan2(p.x-z.x,p.z-z.z)-a);if(Math.abs(b)<1.3){const c=a+(b>0?-1:1)*(1.35-Math.abs(b)*.5),x=z.x+Math.sin(c)*3,y=z.z+Math.cos(c)*3;if(inFree(x,y)&&!deepWater(x,y)){if(z.m!=='post')z.m='post';z.mv=1;z.st=1;if(z.gk||z.ju>performance.now())doW(z,'');walkTo(z,x,y,w.flee>g.t?5.2:2.3,dt);return}}}}
  was(z,T,w,dt);if(w.sneak&&w.go==='walk'&&z.st===1&&!(w.rest>g.t))z.st=6}}
// with the dead about they stay quiet: they only shoot at those who have found them, or come too close
const deadRange=z=>{for(const o of zeds.values())if(!TYPES[o.t].gun&&o.st!==3&&(o.bt===z.id||o.sw||o.st===1)&&distW(o,z)<20)return 20;return 7};

// ---- searching places: they open real cupboards, take real things, and what they took is on them when they die ----
const NOLOOT=new Set(['safe','strong','bonnet','hidden','supply']),RANK=[0,3.2,5,6,1,1,0,5,4.5,0,2,0,0,0,1.5];
const wanted=i=>{const d=ITEMS[i.k];return d.w?5:['band','medkit','pills','pain'].includes(i.k)?4:d.food||d.water?3:d.am?2.5:i.k==='coin'||i.k==='cig'?1:0};
// where to stand in front of a box
function boxSpot(b){if(b.wsp!==undefined)return b.wsp;const y=height(b.x,b.z);let best=null,bs=1e9;const see=(x,z,s)=>{if(s<bs&&inFree(x,z)&&clearAt(x,z,.28)){bs=s;best=[x,z]}};
  if(b.fr)for(const d of[.5,.62,.75,.9])for(const l of[0,.2,-.2])see(b.x+Math.sin(b.fr.ry)*(b.fr.d/2+d)+Math.cos(b.fr.ry)*l,b.z+Math.cos(b.fr.ry)*(b.fr.d/2+d)-Math.sin(b.fr.ry)*l,d+Math.abs(l));
  else for(let k=0;k<12;k++){const a=k*.5236;for(const d of[.45,.65]){const x=b.x+Math.sin(a)*(b.hw+d),z=b.z+Math.cos(a)*(b.hd+d);if(sight(x,y+1.45,z,b.x,y+1.45,b.z))see(x,z,d)}}
  return b.wsp=best}
function seekList(w){const S=w.seek;if(S.L)return S.L;let L=[];boxes.forEach((b,i)=>{const d=Math.hypot(b.x-S.x,b.z-S.z);if(d<62&&!NOLOOT.has(b.k)&&!b.up&&!b.inn&&!((b.fr?.y??b.y??0)-height(b.x,b.z)>1.9)&&!isOpen(i)&&!inHome(b.x,b.z,.6)&&!inPost(b.x,b.z,4))L.push({i,b,d})});L.sort((a,b)=>a.d-b.d);const n=L.filter(q=>q.d<30).length;return S.L=L.slice(0,clamp(n,6,26))}
function takeBox(w,z,i){const b=boxes[i];hostLook(i,'@'+z.id);const L=lootList(i);if(!L?.length)return 0;let n=0;w.bag??=[];
  for(const it of L.filter(wanted).sort((a,b)=>wanted(b)-wanted(a)).slice(0,1+(Math.random()<.5))){if(w.bag.length>11)break;L.splice(L.indexOf(it),1);n++;const wi=ITEMS[it.k].w,t=wi?TYPES.findIndex((T,j)=>j>=W0&&j<UN&&T.w===wi):-1;
    if(t>0&&RANK[wi]>RANK[TYPES[z.t].w]){const old=WPK[TYPES[z.t].w];if(old&&z.t!==UN)L.push({k:old,n:1,mag:0});z.t=t;z.mag=TYPES[t].mag;const m=memOf(z);if(m)m.t=t;soonW(w,.8,z,one(WS.newgun))}else w.bag.push({...it,n:it.n})}
  lootIs(i,L);dirtyL.add(i);lootNews(i);return n}
seekP=function(z,w,n,dt,to){const S=w.seek,L=livingW(w),B=seekList(w);
  // one of them keeps a lookout
  if(L.length>1&&n===L.length-1){if(!z.out2||z.out2.S!==S){const a=rand(0,6.28);z.out2={S,x:S.x,z:S.z,a};for(let k=0;k<12;k++){const x=S.x+Math.sin(a+k)*3,y=S.z+Math.cos(a+k)*3;if(inFree(x,y)&&!deepWater(x,y)){z.out2.x=x;z.out2.z=y;break}}}if(to(z.out2.x,z.out2.z,2,.8))z.yaw=turn(z.yaw,z.out2.a+g.t*.25+Math.sin(g.t*.7)*.9,dt*2.5);return}
  let J=z.bx;if(!J||J.S!==S){J=z.bx=null;let bs=1e9;for(const q of B){if(q.by)continue;const s=distW(q.b,z);if(s<bs&&boxSpot(q.b)){bs=s;J=q}}
    if(!J){if(!L.some(q=>q.bx?.S===S))w.rest=Math.min(w.rest,g.t+5);if(to(S.x,S.z,1.8,2.5))z.yaw+=Math.sin(g.t*1.2+z.id)*dt;return}
    J.by=z.id;z.bx=J={S,i:J.i,b:J.b,p:boxSpot(J.b),till:g.t+35,at:0,n:0}}
  if(!J.at){if(g.t>J.till){z.bx=null;return}if(to(J.p[0],J.p[1],2,.45)&&Math.hypot(J.p[0]-z.x,J.p[1]-z.z)<1.7)J.at=g.t;return}
  const e=g.t-J.at;z.mv=0;z.yaw=turn(z.yaw,Math.atan2(J.b.x-z.x,J.b.z-z.z),dt*7);z.st=e>.9&&e<4&&!(J.b.fr?.y+J.b.fr?.h>1.3)?6:0;
  if(!J.n){J.n=1;gestW(z,'door')}else if(J.n===1&&e>.35){J.n=2;hostOpen({id:J.i,v:1})}else if(J.n===2&&e>1.6){J.n=3;gestW(z,'pick')}else if(J.n===3&&e>3){J.n=4;const got=takeBox(w,z,J.i);if(got)gestW(z,'pick')}else if(e>4.4)z.bx=null};
// what they carry goes with their bodies, or on the ground if you rob them
{const was=wanderLoot;wanderLoot=function(z,bag){const L=was(z,bag),w=wanderOf(z);if(w?.bag?.length&&!w.home&&(bag||!z.gv)){const n=Math.ceil(w.bag.length/Math.max(1,w.mem.filter(m=>!m.dead).length+(bag?0:1)));for(const it of w.bag.splice(0,n))L.unshift(it)}return L}}
// most of the time the next stop is somebody's house
{const was=pickGoal,pick=function(w,pl){if(Math.random()<.65){const L=dwellings.filter(D=>!D.empty&&!(hm.h&&D.home===hm.h)&&!inPost(D.x,D.z,10)&&!CAMPS.some(c=>Math.hypot(c.x-D.x,c.z-D.z)<45)&&(d=>d>35&&d<(g.t<w.coolTo?330:190))(Math.hypot(D.x-w.x,D.z-w.z)));if(L.length){const D=one(L),v={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]}[D.face]||[0,1];
      for(const k of[3,4.5,6]){const x=D.x+v[0]*(D.w/2+k),z=D.z+v[1]*(D.d/2+k);if(inFree(x,z)){w.path=wayTo(w.x,w.z,x,z);w.path.push([x,z]);w.goal=placeNear(x,z);return}}}}was(w,pl)};
  // those who want to get away don't take the road past you
  pickGoal=function(w,pl){for(let i=0;i<8;i++){w.path=[];pick(w,pl);if(!(g.t<w.coolTo)||!w.path.length)return;const d=nearD(pl,w.x,w.z);if(d>150||w.path.slice(0,14).every(q=>nearD(pl,q[0],q[1])>Math.min(d*.8,60)))return}}}
setTimeout(()=>Object.assign(GF,{witTick,edgeW,moment,hideSpot,startW,chooseW,hailW,turnNow,get opened(){return opened},strikeW,retreatW,seekList,takeBox,boxSpot,pickGoal:(w,pl)=>pickGoal(w,pl),gunOut,gunOn}),0);
