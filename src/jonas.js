// ---------- Jonas, the medic from the quest. You find him upstairs in Harrow, carry him on your shoulder and drive him to the trading post ----------
// Included after radio.js. hm.jn is him, or null. The host decides, everybody draws him. s, what he is doing:
// wait: sits hurt in the flat. ready: sits, has had his medicine. help: an arm over the shoulders of player `by`. stand: waits on his good leg.
// down: needs to be helped up, he never dies. car: in seat `seat` of car `car`. walk: to his bench at the post. safe: stays there and treats people.
const JST=['wait','ready','help','stand','down','car','walk','safe','guard','home'],JRUN=['help','stand','down','car'];
const JHOME=(()=>{const U=UPPERS[JFLAT.b],x=U.x+JFLAT.v,z=U.z+U.d-JFLAT.u,y=U.H+.43+(JFLAT.i-1)*FLOORH;return{x,z,y,yaw:-Math.PI/2,door:{x:U.x+U.w+2,z:U.z+U.d/2},hall:k=>({x:U.x+9.1+k*.37,z:U.z+U.d/2+(k%2?.5:-.5),y:k<2?.13:U.H+.43})}})();
hm.jn=null;let jModel=null,jSay=null,jHold=0,jCare=0,jCareT=0;const jQ=[];
const joNew=(s,o)=>({s,x:JHOME.x,y:JHOME.y,z:JHOME.z,yaw:JHOME.yaw,v:0,by:'',hp:100,car:-1,seat:0,sa:1.57,hit:0,bark:0,cry:0,jaw:0,...o});
const joSafe=()=>joNew('safe',{x:JPOST.x,z:JPOST.z,y:0,yaw:JPOST.yaw});
const joSits=(i,n)=>hm.jn?.s==='car'&&hm.jn.car===i&&hm.jn.seat===n;
const joBody=()=>{const J=hm.jn;return J&&['wait','ready','stand','walk'].includes(J.s)?[J]:[]};
const joWho=J=>J.by===net.id?me:mates.get(J.by);

// ---- saved with the world ----
const packJn=()=>{const J=hm.jn;return J?[JRUN.includes(J.s)?'stand':J.s==='walk'?'safe':J.s,r1(J.x),r1(J.y),r1(J.z),Math.round(J.hp)]:0};
const okJn=a=>Array.isArray(a)&&JST.includes(a[0])?[a[0],clampN(a[1],-LIM,LIM,0),clampN(a[2],-5,60,0),clampN(a[3],-LIM,LIM,0),clampN(a[4],1,100,100)]:0;
function loadJn(a){hm.jn=null;jQ.length=0;jSay=null;if(!knows('tape2'))return;if(knows('jsafe')||a&&a[0]==='safe'){const w=joWant();hm.jn=w==='home'?joAtHome():w==='guard'?joAtPit():joSafe();return}hm.jn=joNew('wait');if(a&&a[0]==='ready')hm.jn.s='ready';if(a&&a[0]==='stand')Object.assign(hm.jn,{s:'stand',x:a[1],y:standAt(a[1],a[3],a[2]),z:a[3],hp:Math.max(40,a[4])})}

// ---- what he says ----
function joSay(id,t=0,q=false){if(t){jQ.push({id,at:g.t+t});return}if(!q)jQ.length=0;net.event({k:'jsay',id});joHear(id)}
function joHear(id){if(!Object.hasOwn(QREC,id)||!id.startsWith('j_')||!hm.jn)return;jSay={id,t:0}}
function joVoice(dt){const S=jSay,J=hm.jn;if(!S||!J){if(joVoice.sub){joVoice.sub=0;if(!sayNow)subC.hidden=true}return}
  S.t+=dt;const d=Math.hypot(J.x-me.x,J.z-me.z);clipOut('jonas',S.id,S.t,J.s==='safe'||J.s==='home'||J.s==='ready'||J.s==='wait'&&knows('jfound')?.9:1.1,d<1.2?undefined:J.x,J.z,/_h\d$/.test(S.id)?14:4,/_h\d$/.test(S.id)?90:45);
  const show=!sayNow&&d<(/_h\d$/.test(S.id)?60:26)&&S.t<QREC[S.id].d;if(show){joVoice.sub=1;subC.hidden=false;txt(subC.firstChild,knows('jfound')?'Jonas':'Somebody above you');txt(subC.lastChild,QREC[S.id].t[0])}else if(joVoice.sub){joVoice.sub=0;if(!sayNow)subC.hidden=true}
  if(S.t>QREC[S.id].d+.15)jSay=null}

// ---- beside the one who holds him: on the left, and behind when a door is too narrow for two ----
function joBeside(J,P,dt){const f=P.face??P.tf??0;let best=Math.PI,ok=false;for(const a of[1.57,2.05,2.5,2.85]){const R=.44+(a-1.57)*.13,x=P.x+Math.sin(f+a)*R,z=P.z+Math.cos(f+a)*R,q={x,z};push(q,.2,P.y);if(Math.hypot(q.x-x,q.z-z)<.05&&Math.abs(standAt(x,z,P.y)-P.y)<.5){best=a;ok=true;break}}
  J.sa+=clamp(best-J.sa,-dt*4.5,dt*4.5);const R=.44+(J.sa-1.57)*.13;J.x=P.x+Math.sin(f+J.sa)*R;J.z=P.z+Math.cos(f+J.sa)*R;J.y=standAt(J.x,J.z,P.y);if(Math.abs(J.y-P.y)>.6)J.y=P.y;J.yaw=f;J.v=P.v||0}

// ---- the host ----
function joHurt(J,d){J.hp-=d;J.hit=g.t;if(J.hp>0||J.s==='down')return;J.hp=0;J.s='down';J.by='';J.v=0;joSay('j_d1');tell('Jonas is down. Help him up')}
// where he can sit: not at the wheel, not on somebody
const joSeat=c=>[1,2,3].find(n=>n<c.seats.length&&!c.seats[n]&&![...DOGS.values()].some(d=>d.car===c.i&&d.seat===n))??-1;
function joOut(J){const c=cars[J.car],p=c&&exitSpot(c,J.seat)||[J.x+1,J.z];Object.assign(J,{car:-1,x:p[0],z:p[1],y:standAt(p[0],p[1],c?.y??J.y),yaw:c?c.yaw:J.yaw,v:0})}
function joWalk(J){J.s='walk';J.by='';J.wt=0;J.path=null;if(!knows('jsafe')){addStory('jsafe');joSay('j_a1');for(const p of everyone())fameAdd(nameOf(p.id),2)}}
function simJonas(dt){if(!net.host)return;if(!knows('tape2')){hm.jn=null;return}if(!hm.jn)loadJn(0);
  const J=hm.jn,pl=everyone().filter(p=>!p.safe);for(let i=0;i<jQ.length;i++)if(g.t>jQ[i].at){joSay(jQ.splice(i,1)[0].id,0,true);break}
  if(!pl.length)return;const P0=pl.reduce((a,b)=>Math.hypot(b.x-J.x,b.z-J.z)<Math.hypot(a.x-J.x,a.z-J.z)?b:a),n=Math.hypot(P0.x-J.x,P0.z-J.z);
  if(joOk(J.s)||n>260&&J.s!=='help')return;
  if(J.s==='walk'){J.wt+=dt;const X=JPOST.x,Z=JPOST.z-.75,d=Math.hypot(X-J.x,Z-J.z);if(d<.35||J.wt>30){Object.assign(J,joSafe());return}const[mx,mz]=steer(J,X,Z,dt),v=1.35,a=Math.atan2(mx,mz);J.yaw=turn(J.yaw,a,dt*5);J.x+=mx*v*dt;J.z+=mz*v*dt;push(J,.28,J.y);J.y=standAt(J.x,J.z,J.y);J.v=v;return}
  if(J.s==='wait'||J.s==='ready'){
    if(!knows('jfound')){if(n<4.6&&Math.abs(P0.y-J.y)<1.4&&sight(P0.x,P0.y+1.5,P0.z,J.x,J.y+.8,J.z)){addStory('jfound');joSay('j_hey');joSay('j_who',2.9);joSay('j_tess',7.2);joSay('j_need',10.6)}
      else if(n<48&&!(J.cry>g.t)){J.cry=g.t+rand(15,22);J.c1=!J.c1;joSay(J.c1?'j_h1':'j_h2')}}
    return}
  // ---- on the way: the dead have heard it
  joRaid(J,pl,dt);
  if(J.s==='help'){const P=pl.find(p=>p.id===J.by);if(!P||P.st||P.bed){J.s='stand';J.by=''}
    else if(P.car>=0){const c=cars[P.car],k=joSeat(c);if(k<0){J.s='stand';J.by='';tell('There is no free seat for Jonas',P.id)}else{Object.assign(J,{s:'car',car:c.i,seat:k,by:''});J.sayT=g.t+3.5;J.cn=0}}
    else{joBeside(J,P.id===net.id?me:mates.get(P.id)||P,dt);if(inPost(J.x,J.z,-4))return joWalk(J)}}
  if(J.s==='car'){const c=cars[J.car],p=c&&seatAt(c,J.seat),sp=c?Math.hypot(c.vx,c.vz):0;if(!c)return joOut(J),J.s='stand';J.x=p.x;J.y=p.y-.5;J.z=p.z;J.yaw=c.yaw;J.v=0;
    if(c.seats[J.seat]){const k=joSeat(c);if(k>0)J.seat=k;else{joOut(J);J.s='stand';return}}
    if(sp<1.2&&inPost(c.x,c.z,8)){joOut(J);return joWalk(J)}
    if(g.t>J.sayT&&J.cn<3&&sp>4){joSay(['j_v1','j_v3','j_v2'][J.cn++]);J.sayT=g.t+rand(22,34)}}
  // the dead go for him as well
  const Q=J.s==='help'||J.s==='stand';let close=0;if(Q)for(const z of zeds.values()){if(z.st===3||TYPES[z.t].gun||TYPES[z.t].boss)continue;const d=Math.hypot(z.x-J.x,z.z-J.z);if(d>18||Math.abs(z.y-J.y)>1.4)continue;if(d<11)close++;
      if(z.jk===undefined)z.jk=z.k;if(z.k!==z.jk){z.jk=z.k;if(d<1.75*TYPES[z.t].s)joHurt(J,TYPES[z.t].d*.55)}if(J.s==='down')break;
      const r=pl.some(p=>p.id===z.tg&&z.sees&&Math.hypot(p.x-z.x,p.z-z.z)<d-.3);if(r||isDown(z)||z.cl||z.h)continue;
      if(d<1.35&&!z.stg&&!(z.at>0)&&z.st!==2){z.st=2;z.at=1.15;z.done=0;z.op=null;z.car=false;z.yaw=Math.atan2(J.x-z.x,J.z-z.z)}else if(J.s==='stand'&&!z.sees&&!(z.jnT>g.t)){z.jnT=g.t+.6;z.tg='';z.al=Math.max(z.al||0,8);z.pal=z.al;z.lx=J.x;z.lz=J.z;z.ly=J.y;z.srch=0;z.lost=0;z.bt=0}}
  if(J.s==='stand'||J.s==='help'){if(g.t-J.hit>6)J.hp=Math.min(100,J.hp+dt*2);if(g.t>J.bark){J.bark=g.t+rand(13,21);if(jQ.length)return;const L=close?J.s==='help'?['j_f1','j_f2']:['j_s1']:J.s==='help'?['j_c1','j_c2','j_c4',...(J.raid&&g.t-J.raid<90?['j_c3']:[])]:n>14?['j_s2']:[];const k=one(L.filter(x=>x!==J.last));if(k){J.last=k;joSay(k)}}else if(close&&J.s==='help'&&!J.warn){J.warn=1;J.bark=Math.min(J.bark,g.t+.4)}if(!close)J.warn=0}}
// waves: first those who were in the building, then from the streets, until he is out of the town
function joRaid(J,pl,dt){const far=Math.hypot(J.x-JHOME.door.x,J.z-JHOME.door.z);if(!J.raid||far>115)return;const P=pl.reduce((a,b)=>Math.hypot(b.x-J.x,b.z-J.z)<Math.hypot(a.x-J.x,a.z-J.z)?b:a);
  // they keep coming: now and then each of them hears where he is
  if((J.rt=(J.rt||0)-dt)<0){J.rt=1.5;for(const z of zeds.values())if(z.jr&&z.st!==3&&!z.sees&&!z.bt){z.tg=P.id;z.al=12;z.pal=12;z.lx=J.x;z.lz=J.z;z.ly=J.y;z.srch=0;z.lost=0}}
  if(g.t<J.wave)return;let a=0;for(const z of zeds.values())if(z.st!==3&&!TYPES[z.t].gun&&Math.hypot(z.x-J.x,z.z-J.z)<60)a++;const first=!J.waves;J.waves=(J.waves||0)+1;J.wave=g.t+rand(24,32);
  const add=(x,z,y)=>{addZed(x,z,first?[0,0,1][Math.random()*3|0]:pickType(x,z));const q=zeds.get(zid-1);if(!q)return;if(y!==undefined)q.y=y;q.jr=1;q.hc=areaOf(x,z);q.tg=P.id;q.al=q.pal=14;q.lx=J.x;q.lz=J.z;q.ly=J.y};
  if(first){howl();net.event({k:'howl'});for(let k=0;k<2+Math.min(2,pl.length);k++){const h=JHOME.hall(k);add(h.x,h.z,h.y)}}
  for(let i=0,n=0;i<60&&n<2+pl.length&&a+n<11+pl.length*2;i++){const w=rand(0,6.28),r=rand(20,44),D=J.y>2.5?JHOME.door:J,x=D.x+Math.sin(w)*r,z=D.z+Math.cos(w)*r;if(!inFree(x,z)||deepWater(x,z)||roofAt(x,z,height(x,z))||pl.some(p=>Math.hypot(p.x-x,p.z-z)<16||inView(p,x,z)))continue;add(x,z);n++}}

const askJo=e=>net.host?hostJo(e,net.id):net.event({k:'jon',...e});
function hostJo(e,from){const J=hm.jn,P=everyone().find(p=>p.id===from);if(!J||!P||P.st)return;const d=Math.hypot(P.x-J.x,P.z-J.z),busy=[...everyone()].some(p=>p.id===J.by);if(e.a==='let'){if(J.s==='help'&&J.by===from){J.s='stand';J.by='';J.bark=Math.min(J.bark,g.t+4)}return}
  if(d>3.4||Math.abs(P.y-J.y)>1.8)return;
  if(e.a==='med'&&J.s==='wait'&&knows('jfound')){J.s='ready';joSay('j_med');joSay('j_go',4);homeT=0}
  else if(e.a==='take'&&(J.s==='ready'||J.s==='stand'||J.s==='car'&&!(P.car>=0))){if(J.s==='car'){const c=cars[J.car];if(c&&Math.hypot(c.vx,c.vz)>1)return;joOut(J)}if(!J.raid&&Math.hypot(J.x-JHOME.x,J.z-JHOME.z)<4&&J.y>3){J.raid=g.t;J.wave=g.t+1.5;jQ.length=0;J.bark=g.t+9}J.s='help';J.by=from;J.sa=1.57}
  else if(e.a==='up'&&J.s==='down'){J.s='stand';J.hp=50;J.hit=g.t;J.bark=g.t+10;joSay('j_d2')}
  else if(e.a==='care'&&joOk(J.s)&&/^j_p[123]$/.test(e.id))joSay(e.id)}
// a raider who gave up tells where the key is, and hands it over
{const was=tellsB;tellsB=function(z,p){if(z.cp!==RAID||!knows('tape2')||knows('case'))return was(z,p);if(knows('ckey'))return sayB(z,'I gave you the key. The strongbox stands behind the red tent');sayB(z,one(['The grey case? It\'s in the strongbox, behind the red tent. Here, take the key. Just let me go','Ok, ok! The thing with the tree on it. Strongbox, behind the red tent. This is the key']));addStory('ckey')}}

// ---- over the network ----
const packJo=()=>{const J=hm.jn;return J?[JST.indexOf(J.s),Math.round(J.x*50),Math.round(J.y*50),Math.round(J.z*50),Math.round(J.yaw*50),Math.round(J.v*10),J.by,Math.ceil(J.hp),J.car,J.seat]:0};
function takeJo(a){if(!Array.isArray(a)||!JST[a[0]]){hm.jn=null;return}const s=JST[a[0]],x=F(a[1])/50,y=F(a[2])/50,z=F(a[3])/50;const J=hm.jn??=joNew(s,{x,y,z,yaw:F(a[4])/50});Object.assign(J,{s,tx:x,ty:y,tz:z,tyaw:F(a[4])/50,v:F(a[5])/10,by:typeof a[6]==='string'?a[6]:'',hp:F(a[7]),car:clamp(F(a[8])|0,-1,cars.length-1),seat:clamp(F(a[9])|0,0,3)})}
{const was=net.on.event;net.on.event=(from,e)=>{if(mode!=='menu'){if(e?.k==='jon'){if(net.host&&mates.has(from))hostJo({a:String(e.a),id:String(e.id||'')},from);return}if(e?.k==='jsay'){if(!net.host)joHear(String(e.id));return}}was(from,e)}}

// ---- what I can do for him ----
const joMed=()=>['pills','medkit'].find(k=>count(k))||(me.band||count('band')?'band':'');
const joLet=()=>{if(me.rd==='jon')me.rd=0;const J=hm.jn;if(J&&J.by===net.id){if(!net.host){J.by='';J.s='stand';J.hold=performance.now()+400}askJo({a:'let'})}};
function joAct(J){const d=Math.hypot(J.x-me.x,J.z-me.z);if(J.s==='help')return J.by===net.id?'let':'';if(me.car>=0||me.rd||Math.abs(J.y-me.y)>1.6||d>(J.s==='car'?2.3:1.9)||!sight(me.x,me.y+1.5,me.z,J.x,J.y+.8,J.z))return'';if(d>.5&&((J.x-me.x)*Math.sin(me.yaw)+(J.z-me.z)*Math.cos(me.yaw))/d<.3)return'';
  if(J.s==='car'){const c=cars[J.car];return c&&Math.hypot(c.vx,c.vz)<1?'take':''}return{wait:knows('jfound')?'med':'',ready:'take',stand:'take',down:'up',safe:'care',guard:'care',home:'care'}[J.s]||''}
{const was=buildNear;buildNear=function(){was();near.jon=null;const J=hm.jn,a=J&&!me.st?joAct(J):'';
  if(me.rd==='jon'){for(const k of ACTK)if(k!=='car'&&k!=='use')near[k]=null;if(near.use&&!/door/.test(near.use.k))near.use=null;if(!near.use)near.op=null;actL=actL.filter(c=>c.k==='car'&&(!c.f.part||c.f.part==='door')||c.k==='use'&&/door/.test(c.f.use?.k));if(near.car&&near.part&&near.part!=='door')near.part='door'}
  if(!a)return;act1('jon','',Math.hypot(J.x-me.x,J.z-me.z),{jon:{a}},J.x,J.y+(J.s==='stand'||J.s==='help'?1.5:.9),J.z);if(a!=='let'||!near.use&&!near.car){near.jon={a};if(a!=='let'&&J.s!=='car')near.item=near.box=near.body=near.sty=null}}}
function joTip(){const a=near.jon.a;return a==='med'?(joMed()?'F: give Jonas '+{pills:'the antibiotics',medkit:'the first aid kit',band:'a bandage'}[joMed()]:'Jonas needs antibiotics, a first aid kit or a bandage'):a==='take'?(hm.jn.s==='car'?'F: help Jonas out of the car':'F: put his arm over your shoulder'):a==='let'?'F: let go of Jonas':a==='up'?(jHold?'Helping Jonas up '+Math.round(jHold/2.4*100)+'%':'Hold F to help Jonas up'):'F: let Jonas look at you'}
function joKey(){const q=near.jon,J=hm.jn;if(!q||!J)return false;if(q.a!=='let')me.face=Math.atan2(J.x-me.x,J.z-me.z);
  if(q.a==='med'){const k=joMed();if(!k){log('He needs antibiotics, a first aid kit or at least a bandage');return true}if(k==='band'&&!count('band'))me.band--;else lose(k,1);tend(k==='band'?'care':'medic',hm.jn.x,hm.jn.z);learn(3,14);sfx('wear');askJo({a:'med'})}
  else if(q.a==='take'){gesture('hand');askJo({a:'take'})}else if(q.a==='let')joLet();
  else if(q.a==='care'&&!jCare){const hurt_=me.hp<95||me.cut||me.sick;if(hurt_&&jCareT>g.t){log('Jonas has to boil his bandages first. Come back in a while');return true}askJo({a:'care',id:hurt_?'j_p1':'j_p3'});if(hurt_){jCare=3;stepTo(hm.jn.x,hm.jn.z,.86);gesture('cared')}}return true}
function joHold(dt){const q=near.jon;if(q?.a==='up'&&playing&&keys.has('KeyF')){if(!jHold)tend('care',hm.jn.x,hm.jn.z);jHold+=dt;if(jHold>2.4){jHold=0;keys.delete('KeyF');askJo({a:'up'})}}else{if(jHold)tendOff('care');jHold=0}
  if(jCare){const J=hm.jn;if(!J||!joOk(J.s)||Math.hypot(J.x-me.x,J.z-me.z)>2.8||me.st){jCare=0;tendOff('cared');return}if((jCare-=dt)<=0){jCare=0;jCareT=g.t+240;me.hp=Math.min(100,me.hp+55);me.cut=0;if(me.sick)cure('pills');log('Jonas has looked after your wounds');askJo({a:'care',id:'j_p2'})}}}
const joGoal=()=>{const J=hm.jn,w=J&&joWho(J);return!J?'Find Jonas':J.s==='wait'?'Jonas needs medicine: antibiotics, a first aid kit or a bandage':J.s==='ready'?'Help Jonas out of the building. The dead will hear you, so have a car ready':J.s==='down'?'Jonas is down. Help him up':J.s==='car'?'Drive Jonas to the trading post':J.s==='help'?(w===me?'Walk Jonas to a car, and drive him to the trading post':(w?.n||'Your friend')+' has Jonas. Keep the dead away from them'):'Help Jonas on to the trading post'};

// ---- how it looks ----
// the one who holds him: an arm round his back, the other hand on his wrist
function joCarry(m){const J=hm.jn,b=clamp(((J?.sa??1.57)-1.57)/1.2,0,1);hideArms(m);hand(m,'L',V(lerp(.46,.2,b),lerp(.02,.0,b),lerp(-.1,-.34,b)));hand(m,'R',V(lerp(-.2,-.18,b),.34,lerp(.2,.17,b)));m.up.rotation.z+=.05*(1-b);m.up.rotation.x+=.07;return'jon'}
function joModel(){const a=LOOKF.map(()=>0);a[LI.hair]=4;a[LI.hairc]=2;a[LI.beard]=4;a[LI.extra]=1;a[LI.top]=1;a[LI.topc]=5;a[LI.pants]=1;a[LI.pantc]=2;a[LI.skin]=1;const o=lookBody(a,null);delete o.pack;delete o.strap;delete o.gear;o.shirt='#c9cdc4';o.pants='#3c4650';const m=human(o);m.wm=WEP.map(()=>noGun);m.up.add(m.wm[8]=weaponModel(8));m.wm[8].visible=false;m.back=[];
  const A=(par,f)=>{const b=new Build();f(b);const q=new THREE.Mesh(b.geo(),MAT);q.castShadow=true;par.add(q)};
  A(m.L,b=>{b.cyl(0,-.13,0,.072,.07,.1,'#e6e2d6',10);b.box(.071,-.13,0,.01,.07,.022,'#a8281e');b.box(.071,-.13,0,.01,.022,.07,'#a8281e')});A(m.LL,b=>{b.cyl(0,-.2,.012,.1,.093,.16,'#dcd6c6',10);b.box(.01,-.2,.098,.07,.08,.014,'#7a1e18')});scene.add(m.g);return m}
const joFloor=(m,k,t)=>{hideArms(m);m.hips.position.set(0,.13,-.02);m.hips.rotation.set(-.16,0,0);m.up.rotation.set(.12+Math.sin(t*1.5)*.02,0,.02);m.head.rotation.set(.22-k*.3,Math.sin(t*.5)*.12,0);m.LR.rotation.set(-1.95,0,-.1);m.LRk.rotation.set(1.35,0,0);m.LL.rotation.set(-1.45,0,.14);m.LLk.rotation.set(.1,0,0);hand(m,'R',V(-.26,-.2,.34));hand(m,'L',V(.17,-.16,.3))};
const joBench=(m,t,c)=>{hideArms(m);m.hips.position.set(0,.6,-.08);m.hips.rotation.set(0,0,0);m.up.rotation.set(.1+c*.2+Math.sin(t*1.3)*.012,0,0);m.head.rotation.set(.1,Math.sin(t*.37)*.4*(1-c),0);m.LR.rotation.set(-1.45,0,-.1);m.LRk.rotation.set(1.45,0,0);m.LL.rotation.set(-1.3,0,.16);m.LLk.rotation.set(.75,0,0);hand(m,'R',V(lerp(-.2,-.1,c),lerp(-.2,.05,c),lerp(.3,.5,c)+Math.sin(t*6)*.02*c));hand(m,'L',V(lerp(.2,.1,c),lerp(-.2,.02,c),lerp(.3,.48,c)))};
function joView(dt){const J=hm.jn;if(!J||mode==='menu'){if(jModel)jModel.m.g.visible=false;if(!J&&me.rd==='jon')me.rd=0;if(mode==='menu'){jSay=null;jCare=0}joVoice(dt);return}
  // whose hands are full
  if(J.s==='help'&&J.by===net.id&&!me.st&&!me.rd&&!nbOn)me.rd='jon';else if(me.rd==='jon'&&(J.s!=='help'||J.by!==net.id))me.rd=0;
  if(me.rd==='jon'&&(fire||me.aim||me.swing||me.lad||me.kd||me.rv))joLet();joHold(dt);
  if(!net.host){const P=J.s==='help'&&joWho(J);if(P)joBeside(J,P,dt);else if(J.s==='car'){const p=cars[J.car]&&seatAt(cars[J.car],J.seat);if(p){J.x=p.x;J.y=p.y-.5;J.z=p.z;J.yaw=cars[J.car].yaw}}else if(J.tx!==undefined){const k=1-Math.exp(-dt*11);J.x=lerp(J.x,J.tx,k);J.y=lerp(J.y,J.ty,k);J.z=lerp(J.z,J.tz,k);J.yaw=turn(J.yaw,J.tyaw,dt*9)}}
  joVoice(dt);const near_=Math.hypot(J.x-cam.position.x,J.z-cam.position.z)<110;if(!near_){if(jModel)jModel.m.g.visible=false;return}
  if(!jModel)jModel={m:joModel(),s:{id:'jonas',sh:0,ml:0,w:0,md:0,hv:0,re:0,pitch:0,c:5,act:false,cr:0,cd:0,gn:0,gk:''}};const{m,s}=jModel,t=performance.now()/1000,sit_=J.s==='wait'||J.s==='ready',down=J.s==='down';m.g.visible=true;
  Object.assign(s,{x:J.x,y:J.y,z:J.z,tx:J.x,tz:J.z,face:J.yaw,v:sit_||joOk(J.s)||J.s==='stand'?0:J.v,w:J.s==='guard'?8:0,cr:J.s==='guard'?1:0,sh:J.sh||0,act:J.s==='guard'&&performance.now()-(J.at9||-1e9)<4000,hp:J.hp,st:down?1:0,car:J.s==='car'?J.car:-1,seat:J.seat,limp:J.s==='help'||J.s==='stand'||J.s==='walk'?1:0});
  if(J.s==='safe')s.y=J.y=standAt(J.x,J.z,0);
  m.care=lerp(m.care||0,(J.s==='safe'||J.s==='home')&&(jSay?.id==='j_p1'||jCare>0)?1:0,1-Math.exp(-dt*5));const d=Math.hypot(me.x-J.x,me.z-J.z);m.lk=lerp(m.lk||0,d<7?1:0,1-Math.exp(-dt*3));
  onTop(m,()=>{if(m.rag)return;if(sit_){joFloor(m,m.lk,t);joTakes(m,dt)}else if(J.s==='safe'||J.s==='home')joBench(m,t,m.care);
    else if(J.s==='help'){const b=clamp((J.sa-1.57)/1.2,0,1);hideArms(m);hand(m,'R',V(lerp(-.56,-.16,b),lerp(.4,.38,b),lerp(.13,.42,b)));hand(m,'L',V(.19,-.24,.1));m.up.rotation.z-=.09*(1-b);m.up.rotation.x+=.1;m.head.rotation.x+=.08}
    else if(J.s==='stand'){hideArms(m);hand(m,'L',V(.2,-.3,.13));hand(m,'R',V(-.27,-.28,.06));m.up.rotation.x+=.14}
    if(d<7&&J.s!=='help'&&J.s!=='car'&&!m.rag)m.head.rotation.y=clamp(wrap(Math.atan2(me.x-J.x,me.z-J.z)-J.yaw),-.9,.9)*m.lk});
  if(J.s==='safe'||J.s==='home')dressAt(m,s,dt);else dress(m,s,dt);onTop(m);
  if(J.s==='help'&&J.by===net.id&&Math.hypot(J.x-cam.position.x,J.y+1.5-cam.position.y,J.z-cam.position.z)<.8)m.g.visible=false;      // in a narrow place the camera comes too close to him
  if(knows('jfound')&&!(J.s==='help'&&J.by===net.id)&&d<30&&d>1)tag('jonas',J.x,J.y+(down?.7:sit_?1.25:J.s==='safe'||J.s==='home'?1.6:J.s==='guard'?1.5:2.1),J.z,'Jonas',down?'#ff8a6a':'#9fd0e6')}
setTimeout(()=>Object.assign(GF,{jonas:{get J(){return hm.jn},set J(v){hm.jn=v},JHOME,JPOST,joNew,joSay,askJo,hostJo,joKey,joTip,joGoal,loadJn,packJn,joSeat,joBeside,get m(){return jModel?.m},get said(){return jSay},Q:jQ}}),0);
