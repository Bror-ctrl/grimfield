// ---------- people who live at your home, part 2: cooking, mending the house, going out for supplies, and being rescued ----------
// Included after residents.js, which calls cookNext, fixNext and workR (what to do next, and doing it), tripTick (four times a second), tripR and rideHome (one person on the road).
// A trip is m.tr {k,t,x,z,want,o}: k 'go' on the way out, 'away' not in the world, 'back' on the way home, 'lost' lies wounded at x,z and waits for help until t. o: how it will go (0 well, 1 comes back hurt, 2 lost), known from the start.
// The map mark for somebody lost is made on every machine from the saved list (resMarks).
const TRK=['','go','away','back','lost'];
Object.assign(WS,{
  rCook:['I used to cook for twelve. This is easy','Ok. But nobody complains about the salt','Finally, a kitchen. Leave it to me'],rCookNo:['I can cook, but the stove has no power. A campfire outside works too','Happy to. But I need a stove with power, or a campfire close to the house'],rCookEmpty:['Ok. Put something in the chest, and I\'ll cook it'],
  rFix:['Ok. Is there wood in the chest? Then I\'ll get started','Good idea. I don\'t like the look of that window','I\'m good with a hammer. Mostly'],rFixNo:['Sure. But there\'s no wood in the chest'],rFixOk:['It looks solid to me. I\'ll mend it when something breaks'],rFixDone:['There. That should hold','Done. Let them try now'],
  rRun:['I\'ll be back before dark','Ok, I\'m off. Keep the door shut','See you tonight. Don\'t eat everything while I\'m gone'],rRunYes:['Ok. I\'ll pack my bag','Sure. I need some air anyway','I know a few places. Give me a minute'],rRunLate:['It\'s too late today. I\'ll leave in the morning'],rRunHorde:['The dead come tonight. I\'ll go tomorrow instead'],rRunHurt:['I need to heal first. Then I\'ll go'],
  rBack:['I\'m home! Look what I found','Back in one piece. I put it in the chest','That was a long walk. But look at this'],rBackHurt:['It went wrong. They got me in the arm, but I got away','I had to drop half of it and run'],rBackNone:['I found nothing. I\'m sorry'],
  rLost:['Over here! I can\'t walk!','You came! I thought nobody would','Please, help me! There are more of them around'],rSaved:['I thought that was it for me. Thank you. Let\'s go home','You came all this way for me. I won\'t forget it'],rRideIn:['Is that seat free? Thank you','A car. I could cry']});

// ---- cooking ----
const hotK=new Set(Object.values(ITEMS).map(d=>d.cook).filter(k=>k&&ITEMS[k]?.food>=30)),cooked=new Set();
// where to cook: the stove if there is power, otherwise a campfire close to the house
function stoveAt(){const h=hm.h;if(homePower())for(const b of boxes)if(b.k==='oven'&&b.fr&&inHome(b.x,b.z)&&(b.y||0)<2){const s=Math.sin(b.fr.ry),c=Math.cos(b.fr.ry);for(const d of[.7,.78,.9])for(const l of[0,.15,-.15]){const x=b.x+s*d+c*l,z=b.z+c*d-s*l;if(clearAt(x,z,.3)&&roomOf(h).has(Math.floor(x)+','+Math.floor(z)))return{x,z,yaw:b.fr.ry+Math.PI,s:1}}}
  for(const f of fires.values())if(Math.hypot(f.x-h.x,f.z-h.z)<Math.max(h.w,h.d)/2+9)for(let i=0;i<8;i++){const a=i*.785,x=f.x+Math.sin(a)*.85,z=f.z+Math.cos(a)*.85;if(inFree(x,z)&&clearAt(x,z))return{x,z,yaw:a+Math.PI,s:0}}return null}
const hotN=()=>inChest(i=>hotK.has(i.k));
// what to cook: raw things always, cans only until there is a warm meal for everybody
function toCook(all){const has=f=>hm.items.find(i=>ITEMS[i.k].cook&&f(ITEMS[i.k],i.k)),room=i=>i&&(i.n===1||hm.items.length<hm.cap||hm.items.some(q=>q.k===ITEMS[i.k].cook&&q.n<(ITEMS[q.k].max||1)))?i.k:null;
  return room(has((d,k)=>d.ill||d.raw||k==='dirty'))||(all&&hotN()<Math.ceil(countR()/2)+everyone().length?room(has(()=>1)):null)}
function cookNext(z,m){if(m.job&&m.job!=='cook'||resMode!=='calm'||livingW(resW).some(q=>q!==z&&/^c(get|ook)$/.test(q.ac?.k)))return null;const k=toCook(m.job==='cook');if(!k)return null;const s=stoveAt(),c=hm.h.chest,p=s&&c&&reachAt(c);return p?{k:'cget',x:p[0],z:p[1],yaw:Math.atan2(c.x-p[0],c.z-p[1]),t:g.t+40,q:k,s}:null}
const cookSay=()=>!stoveAt()?WS.rCookNo:toCook(true)?WS.rCook:WS.rCookEmpty;

// ---- mending ----
const fixSpot=o=>{if(o.fx!==undefined)return o.fx;const room=roomOf(o.h);for(const d of[.6,.68,.78,.9,1.05,1.25])for(const l of[0,.2,-.2,.4,-.4,.6,-.6]){const x=o.x+o.ax*l-o.nx*d,z=o.z+o.az*l-o.nz*d;if(room.has(Math.floor(x)+','+Math.floor(z))&&clearAt(x,z,.3)&&!walled(x,z,o.x-o.nx*.3,o.z-o.nz*.3))return o.fx=[x,z]}
  // something stands in the way inside: from the outside then
  for(const d of[.65,.8,1,1.2])for(const l of[0,.2,-.2,.4,-.4,.6,-.6]){const x=o.x+o.ax*l+o.nx*d,z=o.z+o.az*l+o.nz*d;if(inFree(x,z)&&!inHome(x,z)&&clearAt(x,z,.3)&&!walled(x,z,o.x+o.nx*.3,o.z+o.nz*.3))return o.fx=[x,z,1]}return o.fx=null};
const woodN=()=>inChest(i=>i.k==='wood');
// told to mend: until everything is as strong as it gets. By themselves: only what is broken
function fixNext(z,m){if(m.job&&m.job!=='fix'||resMode!=='calm'||hourOf(g.t)>21||!woodN())return null;const all=m.job==='fix',busy=livingW(resW).filter(q=>q!==z).map(q=>q.ac?.o);
  const o=hm.h.ops.filter(o=>!busy.includes(o)&&fixSpot(o)&&(all?o.hp<=OPMAX(o)-5:o.hp<(o.k==='d'?DOORHP-20:1))).sort((a,b)=>a.hp-(a.k==='d'?60:0)-b.hp+(b.k==='d'?60:0))[0];if(!o)return null;const p=o.fx;return{k:'fix',o,x:p[0],z:p[1],yaw:p[2]?Math.atan2(-o.nx,-o.nz):Math.atan2(o.nx,o.nz),t:g.t+45,all}}
const fixSay=()=>hm.h.ops.every(o=>o.hp>OPMAX(o)-5)?WS.rFixOk:woodN()?WS.rFix:WS.rFixNo;

// at the chest, the stove or the window. True: busy with one of these
function workR(z,m,A,e,dt){if(!['cget','cook','fix'].includes(A.k))return false;const to=(A.k==='cget'?.05:1)*dt*4;z.x+=(A.x-z.x)*Math.min(1,to);z.z+=(A.z-z.z)*Math.min(1,to);
  if(A.k==='cget'){if(!A.n&&e>.3){A.n=1;gestW(z,'pick')}else if(A.n&&e>1.2){if(fromChest(A.q,1)){m.ck=A.q;z.ac={k:'cook',x:A.s.x,z:A.s.z,yaw:A.s.yaw,t:g.t+45,q:A.q,s:A.s.s}}else z.ac=null}return true}
  if(A.k==='cook'){if(!A.n&&e>.5){A.n=1;weEvent({k:'wem',i:z.id,b:'cook',u:A.q,s:A.s});sfx('water',z.x,z.y+1,z.z)}else if(A.n===1&&e>8.5){A.n=2;doW(z,'');const to=ITEMS[A.q].cook;m.ck=null;keepR(to,z);cooked.add(to);hm.ver++;homeT=0;z.ac=null}return true}
  const o=A.o;if(!A.n&&e>.4){A.n=1;A.w1=e+1.5;if(o.open&&doorClear(o))doorR(o,false);doW(z,'nail')}
  if(A.n&&e>A.w1){A.w1=e+1.5;if(o.hp>OPMAX(o)-5||!A.all&&o.hp>=(o.k==='d'?DOORHP:BOARD)||!fromChest('wood',1)){doW(z,'');z.ac=null;if(Math.random()<.35)sayW(resW,z,one(WS.rFixDone));return true}
    setOp(o,Math.min(OPMAX(o),o.hp+BOARD),o.hp>0?o.open:false);chips(o,3);OPSND(o,'hammer');hm.ver++;homeT=0;A.t=g.t+20}return true}
// into the chest, or on the floor if it is full
function keepR(k,z,n=1){const left=stow({k,n});hm.ver++;homeT=0;if(left>0){const c=hm.h.chest||z;hostDrop({k,n:left},(z||c).x,(z||c).z,0)}}

// ---- supply runs ----
const packTrip=m=>m.tr?[Math.max(1,TRK.indexOf(m.tr.k)),Math.round(m.tr.t),Math.round(m.tr.x),Math.round(m.tr.z),m.tr.want==='rung'?1:0,m.tr.o|0]:[];
const okTrip=m=>m.length>8&&m[8]?[clampN(m[8],1,4,1)|0,clampN(m[9],0,1e7,0),clampN(m[10],-LIM,LIM,0),clampN(m[11],-LIM,LIM,0),m[12]?1:0,clampN(m[13],0,2,0)|0]:[];
const loadTrip=m=>m[8]?{tr:{k:m[8]===1?'away':TRK[m[8]],t:m[9],x:m[10],z:m[11],want:m[12]?'rung':'runf',o:m[13]}}:{};
const placeNear=(x,z)=>PLACES.reduce((b,p)=>Math.hypot(p.x-x,p.z-z)<Math.hypot(b.x-x,b.z-z)?p:b).n;
const isRun=m=>m.job==='runf'||m.job==='rung';
function runNo(m){const h=hourOf(g.t),z=zeds.get(m.z);if((z?.hp??m.hp)<55)return WS.rRunHurt;if(dayOf(g.t)===hm.next&&h>10&&h<22||hordeOn.on)return WS.rRunHorde;if(h<7||h>13)return WS.rRunLate;return null}
const runSay=m=>runNo(m)||WS.rRunYes;
// food or things for the workbench and the guns. Weapons they leave alone
const FOUND={runf:[['beans',1,3],['soup',1,2.5],['cereal',1,2],['bar',2,2],['water',1,3],['peach',1,1.5],['soda',1,1]],rung:[['am9',12,3],['shell',5,2],['am5',12,1.2],['am7',5,.8],['scrap',3,3],['cloth',3,3],['wood',3,2],['band',1,1.5]]};
function foundR(want){const t=FOUND[want];let q=Math.random()*t.reduce((s,e)=>s+e[2],0);for(const e of t)if((q-=e[2])<0)return e;return t[0]}
function runStart(m,z,day){const h=hm.h,T=natW({mem:[m]}),L=PLACES.filter(p=>goalOk(p)&&Math.hypot(p.x-h.x,p.z-h.z)>110),N=L.sort((a,b)=>Math.hypot(a.x-h.x,a.z-h.z)-Math.hypot(b.x-h.x,b.z-h.z)).slice(0,7),p=one(N);if(!p)return;
  const bad=(T==='careful'?.07:T==='bold'?.15:.11)+(TYPES[m.t].hand?.05:0),q=Math.random(),n=wayN[wayNear(p.x,p.z)];
  m.rd=day;m.tr={k:'go',t:g.t+rand(90,140),x:n[0],z:n[1],want:m.job,o:q<bad*.5?2:q<bad?1:0};if(z){z.ac=null;z.tp=null;z.goT=g.t+2.6;if(z.ju||z.gk)doW(z,'');gestW(z,'wear');soonW(resW,1.3,z,one(WS.rRun),()=>gestW(z,'em_wave'))}
  tell(nameR(m)+' is going to '+p.n+' to look for '+(m.job==='runf'?'food':'ammo and parts'));homeT=0}
function homeR(m,z){const tr=m.tr;m.tr=null;homeT=0;let n=tr.none?0:tr.o===1?1:natW({mem:[m]})==='careful'?4:3,got=[];while(n-->0){const[k,c]=foundR(tr.want);keepR(k,null,c);got.push(itemName(k,c))}
  if(tr.o===1&&!tr.hit){if(z)z.hp=Math.min(z.hp,45);else m.hp=Math.min(m.hp,45)}
  if(!tr.none)tell(nameR(m)+' is back'+(tr.o===1?', and hurt':'')+(got.length?' with '+[...new Set(got)].join(', '):''));if(z){z.ac=null;z.tp=null;sayW(resW,z,one(tr.none?WS.rHome.slice(3):tr.o===1?WS.rBackHurt:WS.rBack))}}
// a free place to put somebody, a little off the road
function offRoad(x,z){for(let i=0;i<60;i++){const a=rand(0,6.28),r=rand(3,4+i*.25),X=x+Math.sin(a)*r,Z=z+Math.cos(a)*r;if(inFree(X,Z)&&!deepWater(X,Z)&&clearAt(X,Z,.5))return[X,Z]}return[x,z]}
function comeIn(m,x,z,o){const id=zid;addZed(x,z,m.t);const q=zeds.get(id);Object.assign(q,{k:m.k,hp:m.hp,cp:RCP,slot:resW.mem.indexOf(m),mag:m.mg??TYPES[m.t].mag,m:'post',tm:1,healed:0,gv:1,...o});m.z=id;return q}
function tripTick(st,pl,day,hr){const h=hm.h;
  for(const m of resW.mem){if(m.ck&&!(m.z&&zeds.get(m.z)?.ac?.k==='cook')){if(!m.dead)keepR(m.ck,null);m.ck=null}}
  for(const m of liveR()){let z=zeds.get(m.z);if(z?.st===3)z=null;const tr=m.tr;
    if(!tr){if(isRun(m)&&m.rd!==day&&resMode==='calm'&&(!z||!z.hu&&!z.tk&&!z.meal&&z.st!==7)&&!runNo(m)&&!resNo(m))runStart(m,z,day);continue}
    const near=nearD(pl,z?z.x:tr.x,z?z.z:tr.z);
    if(tr.k==='go'){if(!z||Math.hypot(z.x-h.x,z.z-h.z)>60&&unseen(pl,z.x,z.z,110)||near>WFAR-12){if(z){zeds.delete(z.id);m.hp=z.hp;m.mg=z.mag;m.z=0}tr.k='away';homeT=0}}
    else if(tr.k==='away'){if(g.t>tr.t){if(tr.o===2){tr.k='lost';tr.t=g.t+760;tr.seen=0;tell(nameR(m)+' did not come back from the supply run. Look on the map, near '+placeNear(tr.x,tr.z));sfx('ping')}else tr.k='back',tr.t=0;homeT=0}}
    else if(tr.k==='back'){if(!z){if(!tr.t)tr.t=g.t+(tr.none?clamp(Math.hypot(tr.x-h.x,tr.z-h.z)/4,10,120):0);
        if(g.t>=tr.t){if(nearD(pl,h.x,h.z)>WFAR-15)homeR(m,null);else{const L=wayN.filter(n=>{const d=Math.hypot(n[0]-h.x,n[1]-h.z);return d>38&&d<100&&nearD(pl,n[0],n[1])>22&&unseen(pl,n[0],n[1],110)}).sort((a,b)=>Math.hypot(a[0]-h.x,a[1]-h.z)-Math.hypot(b[0]-h.x,b[1]-h.z)),n=L[0];if(n||g.t>tr.t+40){const[x,y]=n?offRoad(n[0],n[1]):roomR({x:h.x,z:h.z});comeIn(m,x,y,{hp:tr.o===1?Math.min(m.hp,45):m.hp});tr.hit=1}}}}}
    else if(tr.k==='lost'){
      if(z&&!z.hu){tr.k='back';tr.none=1;tr.t=0;m.hp=z.hp;z.tp=null;soonW(resW,1.5,z,one(WS.rSaved));for(const p of pl)if(Math.hypot(p.x-z.x,p.z-z.z)<8)trust(resW,p.id??net.id,2);homeT=0}
      else if(z){if(near<26&&!tr.seen){tr.seen=1;z.bl=g.t+170;z.helpT=g.t+14;sayW(resW,z,one(WS.rLost))}}
      else if(g.t>tr.t&&near>WFAR-20){m.dead=1;m.tr=null;tell(nameR(m)+' never came back');homeT=0;const L=livingW(resW);if(L.length)soonW(resW,1,one(L),one(WS.rDead(nameR(m))))}
      else if(near<WFAR-20){const[x,y]=offRoad(tr.x,tr.z);comeIn(m,x,y,{hp:20,hu:3,bl:g.t+1e6,helpT:1e9,care:0});if(!tr.mob){tr.mob=1;for(let i=0,n=3+Math.min(3,day>>1);i<n;i++){const[a,b]=offRoad(x+rand(-7,7),y+rand(-7,7));if(Math.hypot(a-x,b-y)>4)addZed(a,b,0)}}}}}}
// at least one stays at home if there are several
const resNo=m=>{const L=liveR();return L.length>1&&L.filter(o=>o!==m&&!o.tr).length<1};

// on the road: out, or home again
function tripR(z,m,dt,up){const tr=m.tr,h=hm.h,out=tr.k==='go';if(z.goT>g.t){z.v=0;z.st=0;return}
  if(!out){const c=pickCar(z,up);if(c){const n=c.seats.findIndex((s,i)=>i&&!s),q=exitSpot(c,n)||[c.x,c.z],d=Math.hypot(q[0]-z.x,q[1]-z.z);if(d<1.1||(z.inT=(z.inT||0)+dt)>7&&d<4.5){z.inT=0;getIn(z,c,n);z.tp=null;sayW(resW,z,one(WS.rRideIn))}else{if(z.gk||z.ju)doW(z,'');z.st=1;walkTo(z,q[0],q[1],3.4,dt)}return}}
  if(!out&&inHome(z.x,z.z,4)){const s=h.chest&&reachAt(h.chest);if(!s)return homeR(m,z);if(walkR(z,s[0],s[1],1.9,dt,.5)){faceR(z,Math.atan2(h.chest.x-z.x,h.chest.z-z.z),dt);z.st=0;if(!z.pu){z.pu=g.t;gestW(z,'pick')}else if(g.t-z.pu>1){z.pu=0;homeR(m,z)}}return}
  if(!z.tp){const d=h.ops.find(o=>o.k==='d'),e=[d.x+d.nx*2.2,d.z+d.nz*2.2],to=out?[tr.x,tr.z]:e;z.tp=Math.hypot(z.x-to[0],z.z-to[1])<16?[to]:[...wayTo(z.x,z.z,to[0],to[1]),to];
    if(out&&inHome(z.x,z.z,1))z.tp.unshift(e);z.tpT=g.t+30}
  const p=z.tp[0];if(!p){z.tp=null;return}if(walkR(z,p[0],p[1],out?2.3:2.6,dt,z.tp.length>1?2.2:.9)||g.t>z.tpT){z.tp.shift();z.tpT=g.t+30}}
// a friend's car close by, standing still, with room
function pickCar(z,up){if(Math.hypot(z.x-hm.h.x,z.z-hm.h.z)<70)return null;for(const p of up)if(p.car>=0){const c=cars[p.car];if(c&&Math.hypot(c.x-z.x,c.z-z.z)<16&&Math.hypot(c.vx,c.vz)<1.5&&c.seats.some((s,i)=>i&&!s))return c}return null}
function rideHome(z,m,T,dt){riding(z,resW,T,dt);const c=cars[z.car],h=hm.h,v=Math.hypot(c.vx,c.vz),alone=!c.seats.some(s=>s&&s[0]!=='@');if(v<2&&(alone||!m.tr||Math.hypot(c.x-h.x,c.z-h.z)<Math.max(h.w,h.d)/2+22)){z.rdT=(z.rdT||0)+dt;if(z.rdT>.9){z.rdT=0;z.tp=null;stepOut(z,c,z.seat)}}else z.rdT=0}

// the map shows where somebody waits for help
let resMarkT=0;function resMarks(now){if(now<resMarkT)return;resMarkT=now+900;const want=new Map();if(hm.h)for(const m of net.host?liveR().filter(m=>m.tr).map(m=>[m.k,0,0,0,0,0,0,0,...packTrip(m)]):resNet?.q||[])if(m[8]===4)want.set('res'+m[0],[whoIs(m[0]).n+' needs help',m[10],m[11]]);
  for(const k of[...marks.keys()])if(/^res\d/.test(k)&&!want.has(k)){marks.delete(k);mapDraw=0}for(const[k,[n,x,z]]of want)if(!marks.has(k)){marks.set(k,{x,z,n,c:'#ff8a5a'});mapDraw=0}}

// ---- standing at the stove with a pan: the food is turned, and steam rises from it ----
const STEAM=new THREE.Color('#d8dcda'),_stm=new THREE.Vector3();
function stovePose(m,s,t){m.up.rotation.x+=.1;m.head.rotation.x=.32;const ph=(t%2.1)/2.1,toss=pulse(0,.1,.12,.28,ph),j=Math.sin(t*9)*.004;
  // the pan rests on the plate: as high over the floor as the stove, whatever the body does
  m.g.updateMatrixWorld(true);_stm.set(s.x+Math.sin(s.face)*.62,s.y+1.045+toss*.05+j,s.z+Math.cos(s.face)*.62);const P=m.up.worldToLocal(_stm.clone());P.x=.03;
  setAt(prop(m,'pan','pan'),P.x,P.y,P.z,V(0,1,-toss*.4).normalize());gripHand(m,'R',V(P.x-.01,P.y+.004-toss*.03,P.z-.2),V(.05,toss*.3,1).normalize(),PR);
  const air=ph<.3?Math.sin(ph/.3*Math.PI):0,f=prop(m,'cooked_'+m.uk,m.uk,1),q=f.geometry??f.children[0]?.geometry;
  if(q){if(!q.boundingBox)q.computeBoundingBox();const b=q.boundingBox,k=.13/Math.max(b.max.x-b.min.x,b.max.y-b.min.y,b.max.z-b.min.z,.01);f.scale.setScalar(k);f.rotation.set(0,0,ph<.3?ph/.3*Math.PI*2:0);f.position.copy(b.getCenter(V(0,0,0)).multiplyScalar(-k).applyEuler(f.rotation)).add(V(P.x,P.y+.045+air*.1,P.z))}
  hand(m,'L',V(.2,-.02,.2));if(!(m.stT>t)){m.stT=t+.16;bit(_stm.x+rand(-.06,.06),_stm.y+.08,_stm.z+rand(-.06,.06),rand(-.08,.08),rand(.35,.6),rand(-.08,.08),rand(.015,.035),rand(.7,1.2),STEAM,-.15)}}
setTimeout(()=>Object.assign(GF,{stoveAt,toCook,fixSpot,runStart,runNo,homeR,tripTick,packTrip,resMarks,hostFire,fires,rides,marks,liveR,homePower}),0);
