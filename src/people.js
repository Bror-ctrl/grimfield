// ---------- other survivors act like players: they size you up, make contact from afar, warn you off, follow you, panic, and spread out ----------
// Included after wits.js. Only the host runs it. New things a group can be up to (w.W.st): 'tail' follows out of curiosity, 'shoo' tells you to go away.
// W.met: you have looked at each other. W.n: how many times they have thought it over. w.panic: until when they only run. z.ro: where one of them roams.
Object.assign(WS,{
  far:['Hey! Friendly!','Hello! Don\'t shoot!','Hey, you there! Just want to talk!','Friendly! I\'m friendly!'],farGun:['Hey! I see the gun. I don\'t want trouble!','Easy! I have one too. Let\'s just talk!','Hello! Keep it pointed down, ok?'],
  shoo:['Hey! Turn around. Find somewhere else','That\'s far enough! Go back the way you came','We were here first. Keep walking!','Not today. Go away!'],shoo1:['Hey! Turn around. Find somewhere else','That\'s far enough! Go back the way you came','I was here first. Keep walking!','Not today. Go away!'],
  shoo2:['I said go away!','I\'m not asking again!','Last warning. Turn around!'],gone:['Good. Keep going','That\'s it. Nice and easy','Thank you. Stay safe out there'],
  avenge:['You\'ll pay for that!','They got one of us! Get them!','No! Get that one!'],scatter:['Run! RUN!','Split up! Go!','They have a gun! Run!','I\'m not dying for this!'],alone:['No no no...','I\'m out of here!','Leave me alone!'],
  scout:['I\'ll check over there','Go on, I\'ll catch up','Wait, I want to look at something','I\'m going round the back'],clear:['Nothing here','Clear','Empty. Moving on','All quiet over here']});

// ---- what you look like ----
// From further away less can be made out. scary: armour, a covered face, army clothes. rich: a big pack, good clothes, a gun worth having. weak: hurt, limping, bleeding
function looksOf(w,p,d){const r=realP(p.id)||p,c=r.wear||{},k=clamp(1.25-d/60,.3,1),gun=gunSeen(w,r,p.id);
  return{gun,out:gunOut(r),scary:(wearSum(c,'arm')*2.2+(c.f?.25:0)+Math.max(0,wearSum(c,'hide'))*1.5)*k,rich:((ITEMS[c.p]?.cap||0)/14+wearSum(c,'val')/260+(gun?.5:0))*k,
    weak:(((r.hp??100)<50?.6:0)+(r.bl>0||r.bleed>0||(r.cd&1)||r.cut?.4:0)+((r.cd&8)||r.leg>0?.3:0))*k}}
// some would rather take than ask, when it looks easy. It is in their nature, like being bold or careful
const greedy=w=>(w.mem[0].k*13>>2)%4===0;

// ---- the choice. Everything they could do gets a number, and the best ones are the likeliest ----
function chooseW(w,L,p,d){const r=realP(p.id)||p,e=edgeW(w,L,p.id),br=nerveW(w),n=natW(w),X=looksOf(w,p,d),W0_=w.W||{},tries=(W0_.n|0)+1,met=!!W0_.met,arms=L.some(hasGun),over=X.gun&&!arms,K=knowOf(w,p.id),base={px:p.x,pz:p.z,n:tries,met},bold=n==='bold'?1:0,care=n==='careful'?1:0,lone=n==='loner'?1:0;
  const busy=w.seek&&w.rest>g.t?1:0,U={slip:.5+care*.3+lone*.5+(over?1:0)+X.scary*.4-e*.25,tail:met||tries>1||d<16?-9:.55+(d>30?.3:0)+bold*.1,shoo:-9,hail:-9,wait:-9,hit:-9};
  if(w.mood==='foe'){const q=e-br;U.hit=.9+q*1.1+X.rich*.4+X.weak*.6+(X.gun?-.35:.9)-(over?1.5:0);U.slip=.3-q*.9+(over?.9:0)+(X.gun?.3:-.5);U.shoo=arms&&X.gun&&d>14?.35:-9}
  else if(w.style==='rob'&&!w.hit?.has(nameOf(p.id))){U.hail=1.1+e*.7+(X.gun?-.5:.5)+X.rich*.5;U.slip+=X.out?.8:0}
  else if(w.fake){U.hail=1.3+e*.5+X.rich*.3;U.slip+=e<-.6?.5:-.4}
  else if(K.v<2){U.wait=.9+care*.3-(met?.4:0);U.hail=.75+bold*.5-care*.35-lone*.4+X.weak*.5-X.scary*.5+(met?.45:0)+(X.out&&arms?.15:0)-(over?.5:0);U.shoo=.05+busy*.6+X.scary*.5+(X.out?.3:0)+e*.3-X.weak*.5-(over?.6:0);
    if(greedy(w)&&!X.gun&&e>.6&&!(K.met>0)&&!w.team)U.hit=.5+X.rich*.8+Math.min(1.2,e)*.5}
  else{U.hail=1.7-(lone?.9:0)-(X.out&&r.act?.6:0);U.slip-=.4;U.wait=.3}
  if(calmNow()&&w.mood!=='foe'){U.slip+=.6;U.hail-=.5;if(w.style!=='rob')U.hit-=.5}
  let top=-9;for(const k in U)top=Math.max(top,U[k]);let s=0;const C=Object.keys(U).filter(k=>U[k]>top-1.1).map(k=>[k,s+=Math.exp((U[k]-top)*3)]),q=Math.random()*s,k=C.find(c=>q<=c[1])[0];w.why={k,U,X,e,br};
  if(k==='slip'){if(w.mood==='foe')w.scared=(w.scared||0)+.3;return startW(w,L,'slip',p.id,26,{...base,run:d<12||met&&over})}
  if(k==='tail')return startW(w,L,'tail',p.id,rand(16,34),base);
  if(k==='shoo')return shooW(w,L,p,d,base);
  if(k==='wait')return startW(w,L,'wait',p.id,28,{...base,pass:Math.random()<.2});
  if(k==='hit'){if(w.mood==='foe')return startW(w,L,d<22||coming(p,L[0])?'ambush':'stalk',p.id,48,base);w.style='rob';return hailW(w,L,p,L.length>1&&Math.random()<.6)}
  return hailW(w,L,p,L.length>1&&(w.fake?e>-.9:w.style==='rob'&&Math.random()<.75))}
// you have seen them too: no point in sneaking, so they make up their minds sooner
function faceOff(w,L,W,p,st,vis,d){if(W.met)return;const on=vis&&d<48&&L.some(z=>Math.cos(Math.atan2(z.x-p.x,z.z-p.z)-faceP(p))>.93&&seeP(z.x,z.y+(z.st===6?.9:1.6),z.z,p)>0);W.ft=on?(W.ft||0)+st:0;if(W.ft>1.6){W.met=1;W.end=Math.min(W.end,g.t+rand(.3,1.8))}}

// ---- making contact: a shout and a wave from afar, then they wait and see what you do ----
function hailTick(w,L,W,p,st){const A=L[0],d=distW(A,p),r=realP(p.id)||p,out=gunOut(r),see=seeP(A.x,A.y+1.6,A.z,p);if(g.t>W.end||d>75){endW(w,60);return true}W.g0??=out;
  if(!W.ph){if(d<20||w.style==='rob'&&w.mood!=='foe')W.ph=2;else if(d<36&&see){W.ph=1;W.at1=g.t;W.wt=g.t+rand(3,5);W.end+=9;W.gs=r.gn;gestW(A,'em_wave');sayW(w,A,one(out?WS.farGun:WS.far))}}
  if(W.ph===1){const aim=out&&r.act&&Math.cos(Math.atan2(A.x-p.x,A.z-p.z)-faceP(p))>.97,t=g.t-W.at1;W.aim=aim?(W.aim||0)+st:0;
    // a wave, a thumb up or a gun put away is an answer. So is a gun in the face
    if(W.nice&&g.t>W.nice||out!==W.g0&&!out){W.ph=2;if(!W.trap)trust(w,p.id,.5)}
    else if(W.aim>1){if(!W.trap&&!w.fake)trust(w,p.id,-.5);W.trap=false;const e=edgeW(w,L,p.id);if(e>.2&&L.some(hasGun))shooW(w,L,p,d,{px:p.x,pz:p.z,n:9,met:1});else startW(w,L,'slip',p.id,26,{run:1,px:p.x,pz:p.z});return true}
    else if(g.t>W.wt&&!W.nice)W.ph=2;
    if(W.ph===1){goTo(A,null,0,t>1.6&&t<3&&(t/.25|0)%2?6:0);return true}}      // and a little bob up and down: everybody knows what that means
  // you took out a gun while they were on their way
  if(out&&!W.g0&&!W.re&&!W.trap){W.re=W.g0=1;if(Math.random()<.6-(natW(w)==='bold'?.25:0)){W.n=3;W.met=1;chooseW(w,L,p,d);return true}}
  if(d<(out?19:15)&&see){const T=W.trap;w.go='walk';w.W=null;meetW(w,L,p);if(T){w.W=W;if(w.go==='meet')soonW(w,2.6,A,one(WS.alone1))}return true}
  // the others stay back until they know more. If you have a gun, they watch from where they have cover
  if(!(W.trap&&g.t<W.ready))goTo(A,{x:p.x,z:p.z},2.1,0);L.forEach((z,i)=>{if(z===A||z.hid)return;const dz=distW(z,A);if(out&&dz<30&&z.cvr!==undefined)return;if(out&&dz<30){z.cvr=1;goTo(z,hideSpot(z,p,{r:9,near:14}),3,6);return}
    const a=Math.atan2(A.x-p.x,A.z-p.z),s=(i%2?1:-1)*(5+i*1.5);goTo(z,{x:A.x+Math.sin(a)*(7+i*2)+Math.cos(a)*s,z:A.z+Math.cos(a)*(7+i*2)-Math.sin(a)*s},2.3,0)});return true}
{const was=sawEmote;sawEmote=function(p,id,k){for(const w of wander){const W=w.W;if(!W||W.who!==id||w.home||!['hail','shoo','watch','wait'].includes(W.st)||W.nice)continue;const L=livingW(w);if(!L.some(z=>distW(z,p)<46&&seeP(z.x,z.y+1.6,z.z,{...p,id})>0))continue;W.nice=g.t+2.4;W.met=1;if(W.st==='hail'){if(W.ph!==1){W.ph=1;W.at1=g.t-3;W.wt=W.nice}soonW(w,.5,L[0],null,()=>gestW(L[0],k==='em_come'||k==='em_point'?'em_thumb':k))}
    
    if(w.mood!=='foe'){if(W.st==='watch')W.end=Math.min(W.end,g.t+1);if(W.st!=='hail'&&!w.fake)trust(w,id,1.6);if(W.st==='shoo'||W.st==='wait')soonW(w,.8,L[0],null,()=>gestW(L[0],'em_wave'))}return}was(p,id,k)}}

// ---- "go away": weapons up, from where they stand ----
function shooW(w,L,p,d,more){const W=startW(w,L,'shoo',p.id,34,{...more,d0:d,warn:0,wt:g.t+.6});for(const z of L){z.cvr=undefined;goTo(z,hasGun(z)&&d>18?hideSpot(z,p,{r:6,near:12}):null,2.6,4)}return W}
function shooTick(w,L,W,p,st,vis,d,e){const A=L[0],solo=L.length<2;if(d>62||g.t-W.seen>9){endW(w,140);return true}
  for(const z of L)if(z.wgo)z.wgo.st=vis?4:6;
  if(!W.warn&&g.t>W.wt&&vis){W.warn=1;W.wt=g.t+6;W.d0=d;sayW(w,A,one(solo?WS.shoo1:WS.shoo));gestW(A,'em_point')}
  if(W.nice&&w.mood!=='foe'&&!gunOut(realP(p.id)||p)){if(!W.ok){W.ok=g.t+1.5}else if(g.t>W.ok){hailW(w,L,p,false).ph=2;return true}}
  if(d>W.d0+9&&W.warn&&d>26){sayW(w,A,one(WS.gone));if(w.mood!=='foe')trust(w,p.id,.4);endW(w,160);return true}
  if(W.warn&&g.t>W.wt&&(d<W.d0-5||d<12)){W.wt=g.t+4.5;W.d0=Math.min(W.d0,d);if(++W.warn<3)sayW(w,A,one(WS.shoo2));
    else if(w.mood==='foe'&&e>-.4||e>nerveW(w)+.2){if(w.mood==='foe')strikeW(w,L,p);else anger(w,p.id,undefined,.6);return true}
    else{startW(w,L,'slip',p.id,30,{run:1,px:p.x,pz:p.z});return true}}
  // nobody moves: then they are the ones who leave, slowly
  if(g.t>W.end){startW(w,L,'slip',p.id,26,{px:p.x,pz:p.z,met:1});return true}return true}

// ---- curious: after you, at a distance, to see what kind of person you are ----
function tailTick(w,L,W,p,st,vis,d){faceOff(w,L,W,p,st,vis,d);if(d>90||g.t-W.seen>16){endW(w,40);return true}
  if(W.found||W.met||d<13||g.t>W.end){if(W.found)W.met=1;W.found=null;chooseW(w,L,p,d);return true}
  const f=faceP(p);L.forEach((z,i)=>{const want=27+i*5,dz=distW(z,p);if(z.eyed||z.moveT>g.t||z.wgo&&!atGo(z)&&Math.hypot((W.sx??p.x)-p.x,(W.sz??p.z)-p.z)<9||z.wgo&&Math.abs(dz-want)<8)return;z.moveT=g.t+rand(2,5);
    const a=Math.atan2(z.x-p.x,z.z-p.z)+(i%2?.35:-.35)*(i?1:.3);goTo(z,hideSpot(z,p,{x:p.x+Math.sin(a)*want,z:p.z+Math.cos(a)*want,r:13,near:18,want:(x,y)=>Math.max(0,Math.cos(Math.atan2(x-p.x,y-p.z)-f))*3}),dz>45?4.2:2.6,6,{sneak:dz<34})});W.sx=p.x;W.sz=p.z;return true}

// ---- one of them is shot. With a gun against bats and axes nearly everybody runs, each their own way ----
function shockW(w,L,up){if(w.home)return false;let n=0;for(const m of w.mem){const z=zeds.get(m.z);if(m.dead||z&&(z.st===3||z.hu===3))n++}const was=w.fell??n;w.fell=n;if(n<=was)return false;
  let p=null;for(const z of zeds.values())if(wanderOf(z)===w)if(z.st===3||z.hu===3)p=up.find(q=>q.id===(z.by??z.tg))||p;if(!p)return false;const A=ableW(L).filter(z=>!z.hu),r=realP(p.id)||p;if(!A.length||!gunOut(r)&&!gunOn(r)||Math.min(...A.map(z=>distW(z,p)))>90)return false;
  knowOf(w,p.id).gun=1;const arms=A.some(hasGun),e=edgeW(w,A,p.id),run=arms?clamp(.3-e*.3+(was>0?.2:0)-(natW(w)==='bold'?.15:0),.05,.85):.92;
  if(Math.random()>run){if(w.mood==='foe'||w.war)sayW(w,one(A),one(WS.avenge));return false}
  if(w.team||w.feud||A.some(rides))return false;w.panic=g.t+22;w.point=null;if(w.go==='rob'||w.go==='guard'||w.go==='meet'||w.go==='follow')w.go='walk';w.ask=null;sayW(w,one(A),one(A.length<2?WS.alone:WS.scatter));
  A.forEach((z,i)=>{z.hid=0;z.hu=0;z.fan=A.length<2?rand(-.4,.4):(i/(A.length-1)-.5)*2.2+rand(-.2,.2)});if(w.mood!=='foe')trust(w,p.id,-5);retreatW(w,L,p,false);w.W.panic=1;return true}

// ---- on the road: nobody walks in a row. Everyone has their own way, looks at things, falls behind and catches up ----
function roamSpot(z,w,L,n){const A=L[0],q=Math.random(),P=everyone(),free=(x,y)=>inFree(x,y)&&!deepWater(x,y)&&!inHome(x,y)&&!inPost(x,y,6)&&!P.some(p=>!p.st&&Math.hypot(p.x-x,p.z-y)<8&&knowOf(w,p.id).v<6),away=(x,y)=>L.every(o=>o===z||Math.hypot((o.ro?.at?.[0]??o.x)-x,(o.ro?.at?.[1]??o.z)-y)>7);
  // somebody goes to look at a house near the road
  if(q<.3&&!w.sneak&&!L.some(o=>o!==z&&o.ro?.see&&L.length<4)){const D=dwellings.filter(D=>{const d=Math.hypot(D.x-A.x,D.z-A.z);return d>12&&d<48&&!(z.saw??=new Set()).has(D)});if(D.length){const H=one(D);z.saw.add(H);const v={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]}[H.face]||[0,1];
      for(const k of[2.2,3.5,5]){const x=H.x+v[0]*(H.w/2+k),y=H.z+v[1]*(H.d/2+k);if(free(x,y)){if(Math.random()<.4&&w.mood!=='foe')sayW(w,z,one(WS.scout));return{at:[x,y],see:rand(4,9),yaw:Math.atan2(-v[0],-v[1]),t:g.t+40}}}}}
  // now and then two walk side by side for a while
  if(q>.84){const o=one(L.filter(o=>o!==z));return{f:0,s:(n%2?1:-1)*2.2,o:o.id,t:g.t+rand(10,18)}}
  const a=w.path[0]?Math.atan2(w.path[0][0]-A.x,w.path[0][1]-A.z):A.yaw;for(let k=0;k<14;k++){const c=k<9?1:.5,f=rand(-17,13)*c,s=(Math.random()<.75===!!(n%2)?1:-1)*rand(5,17)*c,x=A.x+Math.sin(a)*f+Math.cos(a)*s,y=A.z+Math.cos(a)*f-Math.sin(a)*s;if(free(x,y)&&(k>6||away(x,y)))return{f,s,t:g.t+rand(14,32)}}
  return{f:-5-n*3,s:(n%2?1:-1)*2,t:g.t+8}}
function roamW(z,w,L,n,dt){const A=L[0];let R=z.ro;if(!R||g.t>R.t||R.end)R=z.ro=roamSpot(z,w,L,n);
  const o=R.o&&zeds.get(R.o)||A,dA=distW(z,A);if(dA>50&&R.at){R=z.ro={f:-4,s:n%2?3:-3,t:g.t+9}}
  const a=w.path[0]?Math.atan2(w.path[0][0]-A.x,w.path[0][1]-A.z):A.yaw;let x,y;if(R.at)[x,y]=R.at;else{x=o.x+Math.sin(a)*R.f+Math.cos(a)*R.s;y=o.z+Math.cos(a)*R.f-Math.sin(a)*R.s;
    // a goal that moves along is only looked at again when it has moved a bit, or the way there is blocked now
    if(R.g&&Math.hypot(R.g[0]-x,R.g[1]-y)<3.5)[x,y]=R.g;else if(inFree(x,y)&&!deepWater(x,y))R.g=[x,y];else if(R.g)[x,y]=R.g;else{R.s*=.6;R.f*=.6;return false}}
  const d=Math.hypot(x-z.x,y-z.z);if(d<(z.mv?.7:2.2)){z.mv=0;z.v=0;z.st=w.sneak?6:0;if(R.at){R.see-=dt;z.yaw=turn(z.yaw,R.yaw+Math.sin(g.t*.9+z.id)*.7,dt*3);if(R.see<0){R.end=1;if(Math.random()<.35&&w.mood!=='foe')sayW(w,z,one(WS.clear))}}else z.yaw=turn(z.yaw,a+Math.sin(g.t*.35+z.id*2)*1.3,dt*2.5);return true}
  // stuck behind something: another way
  if((R.ck=(R.ck||0)-dt)<0){R.ck=3;if(R.d1!==undefined&&R.d1-d<.8&&!R.g)R.end=1;else if(R.d1!==undefined&&d>9&&Math.hypot(z.x-R.px,z.z-R.pz)<1)R.end=1;R.d1=d;R.px=z.x;R.pz=z.z}
  z.mv=1;if(z.gk||z.ju>performance.now())doW(z,'');z.st=1;walkTo(z,x,y,d>14||dA>34?4.7:d>6?3.2:2.3,dt);if(w.sneak)z.st=6;return true}
{const was=calmW;calmW=function(z,T,w,dt){if(!w.home&&(z.st===3||zeds.get(w.mem[z.slot]?.z)!==z))return;if(w.go==='walk'&&w.path.length&&!w.home&&!w.team&&!w.feud&&!w.point&&!w.W&&!w.ev&&!z.hid&&!(w.flee>g.t)&&!(w.rest>g.t)&&!(w.pause>g.t)&&!(z.gt>g.t)&&!raidOn(w)){const L=livingW(w),n=L.indexOf(z);if(n>0&&!L.some(q=>q.hu===3)){if(z.m!=='post'){z.m='post';z.path=null}if(roamW(z,w,L,n,dt))return}}
  else if(z.ro&&w.go!=='walk')z.ro=null;was(z,T,w,dt)}}
// ---- and not too often. After you have met somebody the others keep to other parts of the map for a good while ----
let calmTill=0,calmChk=0;const metSome=t=>{calmTill=Math.max(calmTill,g.t+t)},calmNow=()=>g.t<calmTill;
{const was=pickGoal;pickGoal=function(w,pl){const c=w.coolTo;if(calmNow())w.coolTo=Math.max(c,g.t+1);was(w,pl);w.coolTo=c}}
{const was=simWander;simWander=function(dt,pl,up){was(dt,pl,up);if((calmChk-=dt)>0)return;calmChk=1;if(calmTill>g.t+3000)calmTill=0;      // another world, with an earlier clock
  for(const w of wander.slice(0,WN)){if(w.home||w.team)continue;const L=livingW(w);
    if(L.length){if((['meet','guard','rob','follow','held'].includes(w.go)||w.war||['hail','shoo'].includes(w.W?.st))&&L.some(z=>nearD(pl,z.x,z.z)<50))metSome(rand(600,900))}
    // far off, and on the way towards you: they turn round, or stay where they are for now
    else{const d=nearD(pl,w.x,w.z),k=calmNow()?230:150;if(calmNow()&&d<330&&d>WFAR+10&&w.rest>g.t+2){w.rest=g.t;w.goal='';w.path=[]}      // too near for now: on to somewhere else
      if(w.path.length&&d>WFAR+10&&w.path.slice(0,9).some(q=>nearD(pl,q[0],q[1])<k)&&(calmNow()||(w.turnT??=Math.random())<.5)){w.path=[];w.goal='';w.turnT=undefined;w.rest=g.t+rand(25,80)}}}}}
setTimeout(()=>Object.assign(GF,{looksOf,sawEmote:(...a)=>sawEmote(...a),ITEMS,chooseW,shooW,roamSpot,greedy}),0);
