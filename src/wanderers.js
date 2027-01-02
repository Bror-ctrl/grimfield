// ---------- other survivors: three groups of 1 to 4 who walk the roads of the valley. The host runs them ----------
// They look and move like players and use the same zombie list as bandits, so hits, bodies, searching and the network work the same way.
// z.k is who they are: face, clothes and name all come from that number, so friends need nothing more than the list.
// A group (wander) is only a point on a road until somebody is near; then its people are put into the world.
// style: 'open' greets you, 'wary' keeps its distance until it trusts you, 'rob' wants your things first (talk.js).
// mood: 'friend' or 'foe'. fake: acts as a friend until turn runs out, then the group attacks.
const W0=TYPES.length,WN=3,WFAR=130;   // pistol, hunting rifle, shotgun, rifle, bat, axe, machete, submachine gun
for(const[w,d,gap,burst]of[[1,9,.4,3],[8,22,1.6,1],[2,16,1.1,1],[3,8,.2,4],[5,13],[14,15],[10,14],[7,5,.13,5]])TYPES.push({hp:100,v:w===5||w===14||w===10?4.9:3.7,idle:1.3,d,r:.4,s:1,gun:1,w,gap:gap||1,burst:burst||1,mag:WEP[w].mag||1,dmg:d,own:1,hand:WEP[w].melee});
TYPES.push({hp:100,v:4.4,idle:1.3,d:5,r:.4,s:1,gun:1,w:0,gap:1,burst:1,mag:1,dmg:5,own:1,hand:1});   // UN in standoff.js: nothing in their hands
// other people who mean no harm. A friend's PC does not know what they think, only whether they aim
const kind=z=>!!TYPES[z.t].own&&(net.host?wanderOf(z)?.mood!=='foe':z.st!==4);
const wanderT=z=>!!TYPES[z.t].own,WNAMES=['Mags','Rook','Dani','Kit','Sasha','Robin','Jules','Moss','Tove','Nix','Ash','Bo','Alex','Sam','Wren','Frankie','Charlie','Remy','Sky','Noor','Ike','Billie','Jo','Max','Kim','Lou','Toni','Marlo','Reese','Quinn','Echo','Jonas','Linn','Viggo','Petra','Hale','Mika','Odd','Runa','Teo'];
const whoMemo=new Map();
function whoIs(k){let q=whoMemo.get(k);if(q)return q;const R=rng(k*7919+13),r=n=>R()*n|0,a=LOOKF.map(f=>r(f[3].length));if(R()<.6||a[LI.extra]===6)a[LI.extra]=0;
  if(a[LI.body]){a[LI.beard]=0;a[LI.hair]=2+r(6)}if(a[LI.hairc]===9)a[LI.hairc]=r(9);whoMemo.set(k,q={n:WNAMES[k%WNAMES.length],lk:a,wear:{p:packOf(k)}});return q}
const noGun=new THREE.Object3D();noGun.visible=false;noGun.parts={};
function wanderModel(z){const np=noPack(z),o=np&&lookBody(whoIs(z.k).lk,null);if(o)delete o.gear;const m=human(o||lookBody(whoIs(z.k).lk,whoIs(z.k).wear)),w=weaponModel(TYPES[z.t].w);m.wm=WEP.map(()=>noGun);m.back=[];m.up.add(w);m.wm[TYPES[z.t].w]=w;m.wt=TYPES[z.t].w;m.np=np;return m}
function wanderPose(m,z,dt){const T=TYPES[z.t];if(m.wt!==T.w){m.up.remove(m.wm[m.wt]);m.wm[m.wt]=noGun;m.up.add(m.wm[T.w]=weaponModel(T.w));m.wt=T.w}const now=performance.now(),s=m.s??={id:'@'+z.id,st:0,sh:z.sh||0,ml:z.ml||0,re:0,hp:100,hv:0,md:0,car:-1,gn:z.gn||0,c:z.k%7};
  let pt=0;if(z.st===4&&!T.hand){let bd=60;for(const q of[me,...mates.values()]){const dx=q.x-z.x,dz=q.z-z.z,d=Math.hypot(dx,dz)||1;if(d<bd&&!q.st&&(dx*Math.sin(z.yaw)+dz*Math.cos(z.yaw))/d>.95){bd=d;pt=clamp(Math.atan2(q.y-z.y-.2,d),-.6,.6)}}}
  const busy=z.ju>now?z.jb:'';
  Object.assign(s,{x:z.x,y:z.y,z:z.z,face:z.yaw,v:z.v,w:T.w,sh:z.sh||0,ml:z.ml||0,swing:z.sw=Math.max(0,(z.sw||0)-dt*(WEP[T.w].sw||2.6)),re:z.st===5&&!T.hand?1:0,car:z.car??-1,seat:z.seat||0,tx:z.x,tz:z.z,act:z.st===4||z.st===2,cr:z.st===2||z.st===5||z.st===6||noLegs(z)?1:0,pitch:pt,gn:z.gn||0,gk:z.gk||'',
    job:busy==='eat'?2:busy==='drink'?3:busy==='band'?1:busy==='cook'?4:busy==='nail'?5:0,stv:busy==='cook'&&z.jst,uk:busy==='eat'?'beans':busy==='drink'?'water':busy==='cook'?z.juk:null,mp:busy==='map',cd:busy==='smoke'?16:0});
  const sits=rides(z);if(sits&&z.st!==4)s.w=0;onTop(m,()=>{if(sits||m.overCar)return;if(z.hu!==3)woundPose(m,z,true);hitPose(m,z,true);handsPose(m,z,dt);sleepPose(m,z,dt)});if(!isDown(z)&&!sits)punchSeen(m,z,1);dress(m,s,dt);onTop(m);if(sits&&z.st!==4||m.zw>.15)m.wm[T.w].visible=false;z.hit=0}

// ---- the way between places: along the roads ----
const wayN=[],wayE=[];                    // points about 12 m apart, and which ones are joined
for(const r of ROADS){if(/Runway|Taxiway|Apron/.test(r.n))continue;let prev=-1,far=99,last=null;r.pts.forEach((p,i)=>{if(last)far+=Math.hypot(p[0]-last[0],p[1]-last[1]);last=p;if(far<12&&i<r.pts.length-1)return;far=0;
    // the two old streets are only given by their ends
    const a=prev<0?null:wayN[prev],n=a?Math.max(1,Math.round(Math.hypot(p[0]-a[0],p[1]-a[1])/14)):1;for(let k=1;k<=n;k++){const q=a?[lerp(a[0],p[0],k/n),lerp(a[1],p[1],k/n),r]:[p[0],p[1],r],j=wayN.push(q)-1;wayE.push([]);if(prev>=0){wayE[prev].push(j);wayE[j].push(prev)}prev=j}})}
for(let i=0;i<wayN.length;i++)for(let j=0;j<i;j++)if(wayN[i][2]!==wayN[j][2]&&Math.hypot(wayN[i][0]-wayN[j][0],wayN[i][1]-wayN[j][1])<11){wayE[i].push(j);wayE[j].push(i)}
const wayNear=(x,z)=>{let b=0,bd=1e9;wayN.forEach((n,i)=>{const d=Math.hypot(n[0]-x,n[1]-z);if(d<bd){bd=d;b=i}});return b};
function wayIdx(a,b){const D=new Float32Array(wayN.length).fill(1e9),F0=new Int32Array(wayN.length).fill(-1),open=new Set([a]);D[a]=0;
  while(open.size){let i=-1;for(const k of open)if(i<0||D[k]<D[i])i=k;open.delete(i);if(i===b)break;for(const j of wayE[i]){const d=D[i]+Math.hypot(wayN[i][0]-wayN[j][0],wayN[i][1]-wayN[j][1]);if(d<D[j]){D[j]=d;F0[j]=i;open.add(j)}}}
  if(D[b]>=1e9)return[];const L=[];for(let i=b;i>=0;i=F0[i])L.push(i);return L.reverse()}
function wayTo(x,z,X,Z){
  return wayIdx(wayNear(x,z),wayNear(X,Z)).map(i=>[wayN[i][0],wayN[i][1]]).map(([x,z],i,A)=>{const p=A[Math.max(0,i-1)],q=A[Math.min(A.length-1,i+1)],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,X=x-(q[1]-p[1])/l*2.4,Z=z+(q[0]-p[0])/l*2.4;return inFree(X,Z)?[X,Z]:[x,z]})}      // they keep to one side

// ---- groups ----
let wander=[],wanT=0,resW=null;const RCP=100+WN+1;      // resW: those who live at your home (residents.js)
const goalOk=p=>p.danger<3&&!/camp|stronghold|Trading/i.test(p.n)&&!CAMPS.some(c=>Math.hypot(c.x-p.x,c.z-p.z)<30);
const nearD=(pl,x,z)=>pl.reduce((b,p)=>Math.min(b,Math.hypot(p.x-x,p.z-z)),1e9);
function newWander(i,pl){const day=dayOf(g.t),others=wander.filter((w,j)=>w&&j!==i),good=others.filter(w=>w.mood==='friend'&&!w.fake&&w.style!=='rob').length,q=Math.random();
  // three groups are never all good or all bad
  const kind=others.length>1&&!good?(q<.5?'open':'wary'):others.length>1&&good>1?(q<.38?'fake':q<.66?'rob':'foe'):q<.3?'open':q<.58?'wary':q<.74?'fake':q<.86?'rob':'foe';
  let at=wayN[0];for(let k=0;k<60;k++){at=wayN[Math.random()*wayN.length|0];if(nearD(pl,at[0],at[1])>(k<40?420:200)&&!others.some(w=>Math.hypot(w.x-at[0],w.z-at[1])<200))break}
  const bad=kind==='foe'||kind==='rob',n=(r=>r<.46?1:r<.75?2:r<.92?3:4)(Math.random()),mem=[]      /* most walk alone, and four together is rare */,k0=1+(Math.random()*9e4|0),maxGun=bad&&day<2?1:n<2?1:kind==='open'?2:3,p={open:.45,wary:.65,fake:.5,rob:.65,foe:.6}[kind];let guns=0;
  for(let j=0;j<n;j++){const gun=guns<maxGun&&(Math.random()<p||!guns&&kind!=='open'&&j===n-1),t=W0+(gun?[0,0,0,1,2,7,3][Math.random()*(day<2?5:7)|0]:4+(Math.random()*3|0));if(gun)guns++;mem.push({k:k0+j*7,t,hp:100,dead:0,z:0})}
  return wander[i]=freshW({x:at[0],z:at[1],mood:kind==='foe'?'foe':'friend',fake:kind==='fake',style:kind==='wary'||kind==='rob'?kind:'open',need:Math.random()<.6?newNeed():null,know:{},mem})}
let wanId=1;
const freshW=w=>Object.assign(w,{id_:wanId++,path:[],rest:0,stop:0,go:'walk',who:null,ang:0,angAt:0,gift:0,talk:0,chatT:0,coolTo:0,said:0,turn:rand(18,70),q:[],back:w.back||0,stuck:0,seen:0});
const resetWander=()=>{wander=[];fame.clear();killSeen.clear()};
const packWander=()=>wander.slice(0,WN).map(w=>({v:2,g:(w.bag||[]).slice(0,12),m:w.mood==='foe'?1:0,f:w.fake?1:0,y:['open','wary','rob'].indexOf(w.style),d:w.need?[w.need.k,w.need.g[0]]:0,u:packKnow(w),x:Math.round(w.x),z:Math.round(w.z),b:Math.round(w.back),q:w.mem.map(m=>[m.k,m.t-W0,Math.round(m.hp),m.dead?1:0])}));
const okWander=L=>(Array.isArray(L)?L:[]).slice(0,WN).filter(w=>w?.v===2||w?.u?.length).map(w=>({v:2,g:okItems(w?.g,12),m:w?.m?1:0,f:w?.f?1:0,y:clampN(w?.y,0,2,0)|0,d:(n=>n?[n.k,n.g[0]]:0)(okNeed(w?.d)),u:okKnow(w?.u),x:clampN(w?.x,-LIM,LIM,0),z:clampN(w?.z,-LIM,LIM,0),b:clampN(w?.b,0,1e7,0),q:(Array.isArray(w?.q)?w.q:[]).slice(0,4).filter(Array.isArray).map(m=>[clampN(m[0],1,1e6,1)|0,clampN(m[1],0,8,0)|0,clampN(m[2],1,100,100),m[3]?1:0])})).filter(w=>w.q.length);
const loadWander=L=>{wander=okWander(L).map(w=>freshW({bag:w.g,x:w.x,z:w.z,mood:w.m?'foe':'friend',fake:!!w.f,style:['open','wary','rob'][w.y],need:okNeed(w.d),know:loadKnow(w.u),back:w.b,mem:w.q.map(m=>({k:m[0],t:W0+m[1],hp:m[2],dead:m[3],z:0}))}))};
const wanderOf=z=>z.cp===RCP?resW:wander[z.cp-100],campOf=z=>z.cp>=100?wanderOf(z):camps[z.cp],memOf=z=>wanderOf(z)?.mem[z.slot],livingW=w=>w.mem.map(m=>zeds.get(m.z)).filter(z=>z&&z.st!==3).sort((a,b)=>(a.hu===3)*2-rides(a)-(b.hu===3)*2+rides(b)+(a.hid?1:0)-(b.hid?1:0));
const goal_=(t,L)=>L.reduce((b,p)=>Math.hypot(p.x-t.x,p.z-t.z)<Math.hypot(b.x-t.x,b.z-t.z)?p:b);
function pickGoal(w,pl){const L=PLACES.filter(p=>goalOk(p)&&Math.hypot(p.x-w.x,p.z-w.z)>70);if(!L.length)return;let c=Array.from({length:5},()=>L[Math.random()*L.length|0]);
  const quiet=g.t<w.coolTo||w.mood==='foe'&&g.t<480;      // hostile ones do not come looking on the first day, and nobody comes straight back
  // now and then the way goes past another group
  const o=wander.filter(o=>o&&o!==w&&o.mem.some(m=>!m.dead)&&!(w.cd?.get(o.id_)>g.t));if(o.length&&!(g.t<w.coolTo)&&Math.random()<.35){const t=one(o),q=goal_(t,L);w.path=wayTo(w.x,w.z,t.x,t.z);if(w.path.length>2){w.goal=q.n;return}}
  const p=!quiet&&Math.random()<.12?c.sort((a,b)=>nearD(pl,a.x,a.z)-nearD(pl,b.x,b.z))[0]:quiet?c.sort((a,b)=>nearD(pl,b.x,b.z)-nearD(pl,a.x,a.z))[0]:c[0];
  w.path=wayTo(w.x,w.z,p.x,p.z);w.goal=p.n}
function wanderIn(w,i,j,x,z){for(let k=0;k<30;k++){const a=rand(0,6.28),d=.4+k*.3,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;if(!inFree(X,Z)||deepWater(X,Z)||[...zeds.values()].some(o=>Math.hypot(o.x-X,o.z-Z)<.8))continue;
    const m=w.mem[j],id=zid;addZed(X,Z,m.t);const q=zeds.get(id);Object.assign(q,{k:m.k,hp:m.hp,cp:100+i,slot:j,mag:TYPES[m.t].mag,m:'post',tm:1,healed:0,gv:m.gv>g.t?1:0});m.z=id;return q}}
// what everyone sees and hears them do
const weEvent=e=>{net.event(e);wanderEvent(e)};
let gestW=(z,k)=>{z.gt=g.t+Math.min(8,GEST[k]||0);weEvent({k:'wem',i:z.id,g:k})},doW=(z,b)=>weEvent({k:'wem',i:z.id,b});
function wanderEvent(e){const z=zeds.get(e.i);if(!z||!TYPES[z.t].own)return;
  if(e.k==='wsay')hearSay('w'+z.id,whoIs(z.k).n,e.s,z);
  else if(e.k==='wem'){if(Object.hasOwn(GEST,e.g)){z.gk=e.g;z.gn=(z.gn||0)+1}else if(['eat','drink','map','smoke','band','cook','nail'].includes(e.b)){z.jb=e.b;z.juk=own(e.u)?e.u:'beans';z.jst=!!e.s;z.ju=performance.now()+({eat:5,drink:3,map:6,smoke:20,band:4,cook:9,nail:30}[e.b])*1e3}else if(e.b==='')z.ju=0,z.gk='',z.gn=(z.gn||0)+1}
  else if(e.k==='wml'){z.ml=(z.ml||0)+1;z.sw=1;z.ju=0;sfx('swing',z.x,z.y+1.2,z.z);const T=TYPES[z.t];
    setTimeout(()=>{if(z.st===3||!zeds.has(z.id)||isDown(z))return;if(e.zi!==undefined){const q=zeds.get(e.zi);if(q&&q.st!==3&&Math.hypot(q.x-z.x,q.z-z.z)<2.7){blood(q.x,q.y+1.2,q.z,7);sfx('flesh',q.x,q.y+1.2,q.z);if(net.host)hitZed(q.id,TYPES[q.t].gun?T.dmg*1.6:WEP[T.w].d,(q.x-z.x)*2,(q.z-z.z)*2,'bandit',false,hitKind(T.w),0)}return}
      if(e.to===net.id&&!me.st&&!me.safe&&!(me.car>=0)&&Math.hypot(me.x-z.x,me.z-z.z)<2.3&&Math.abs(me.y-z.y)<1.5&&!blocked(T.dmg,z,hitKind(T.w))){blood(me.x,me.y+1.2,me.z,6);sfx('flesh',me.x,me.y+1.2,me.z);hurtBy(T.dmg,z,hitKind(T.w));if(!me.st&&!me.cut&&T.w!==5&&Math.random()<.2){me.cut=80;log('You are bleeding. Press H to use a bandage')}}},380)}}
let sayW=(w,z,s)=>{if(z){weEvent({k:'wsay',i:z.id,s});w.said=g.t}},one=L=>L[Math.random()*L.length|0];
// something to say or do in a moment, the way people type: t seconds from now
const soonW=(w,t,z,s,f)=>{if(z)w.q.push({at:g.t+t,i:z.id,s,f})};
const answer=(w,z,s,f)=>soonW(w,1+s.length*.028+Math.random()*.7,z,s,f);

// ---- what they say ----
const WS={
  hi:['hey!','Hi there. Friendly!','oh, living people. Hi!','Hey, don\'t shoot, we\'re friendly','Hello! You alright?','yo, friendly','Look at that, a living person. Hi!','Hey there! You look like you could use some company','Morning! Or whatever it is'],hi1:['hey! Friendly here','Hi. Just me, don\'t shoot','oh, a person. Hello!','Hey. It\'s good to see a face that isn\'t grey','Hi! Sorry, I\'m not used to people'],
  small:['Quiet today. I don\'t like it','Found a whole can of peaches yesterday. Best day in weeks','My feet are killing me','Did you hear the helicopter the other day?','Search the kitchens, people forget the top cupboards','Keep your shoes dry. Trust me','Stay off the road at night, they hear you coming','That military place is full of soldiers. Dead ones','I miss coffee','You should see the view from the towers','Crouch past them and they barely notice','nice backpack','I had eggs once this month. Real eggs. I nearly cried','You get used to the smell. That\'s the worst part','Somebody painted a smile on a door back there. I didn\'t like it','If you find batteries, keep them. Everybody wants batteries','I used to hate Mondays. Now I don\'t know when they are','The crows always know first. Watch the crows','My watch stopped weeks ago. I still look at it','Do you ever just stop and listen to how quiet it is?','I slept in a bathtub last night. Best sleep in days','It smells like rain','I found a letter yesterday. I didn\'t read it. Felt wrong','You walk quieter than most people','Three pairs of socks. That\'s my secret','I keep thinking I hear a train'],
  fish:['So how many are you?','You got a base around here?','Anyone else with you?','That\'s a nice bag you have there','You carrying much?','Is it just you out here?','Got any guns on you?','Where did you sleep last night?','You must have a good place to keep all that','Is that thing loaded?'],
  bye:['We should keep moving. Stay safe!','Right, we\'re off. Good luck out there','Take care. Don\'t get bitten','Ok, got to go. See you around','Time to go. Watch the corners','We\'ve stood here long enough. Good luck','Look after yourself out there'],bye1:['I should keep moving. Stay safe!','Ok, I\'m off. Good luck','Time to go. Watch the corners','Look after yourself out there'],
  turn:['Nothing personal.','Sorry. We need it more than you do','Now!','ok get them','You really shouldn\'t trust people','You were nice. That\'s the sad part'],turn1:['Nothing personal.','Sorry. I need it more than you','You really shouldn\'t trust people','You were nice. That\'s the sad part'],
  foe:['There! Get them!','Wrong road, friend','Your stuff is ours','People! Shoot!','You picked the wrong day','That\'s far enough! It all ends here!','Look what we found! Get them!'],foe1:['Wrong road, friend','Your stuff is mine now','You picked the wrong day','You should have gone the other way'],
  got:['Got one','lol','Too easy','Should have stayed home','Stay down','Check the bag'],warn:['Hey! Watch where you hit!','Ow! What was that for?','Stop that! I\'m friendly!','Hey! Are you blind?','What is wrong with you?'],angry:['That\'s it!','They\'re hostile! Shoot back!','You asked for it','I trusted you!','Big mistake!'],
  killed:n=>['You killed '+n+'!',n+'! No!','They got '+n+'!'],aim:['Easy. Point that somewhere else','Could you lower that gun?','Hey, guns down please','Finger off the trigger, please'],
  dead:['Zombie!','Behind you!','I got it','One less','On your left!','There\'s one!','That one\'s mine'],cheer:['haha nice','Good moves','That made my day','I haven\'t laughed in weeks','Look at you!'],idle:[['How far is it?','Not far','You said that an hour ago'],['I\'m hungry','You\'re always hungry'],['What day is it?','Does it matter?'],['Did you lock the door?','What door?','Exactly'],['Shh. Did you hear that?','It\'s just the wind'],['If we find a car, I\'m driving','No chance'],['You snore, you know','I do not','You do'],['Did you eat my crackers?','What crackers?','The ones on your jacket'],['I spy something grey','A zombie','...Yes'],['Your turn to carry the water','I carried it yesterday','You carried it for ten minutes'],['Do you think it\'s like this everywhere?','I try not to think about it'],['I had a dream about pizza','Don\'t','With extra cheese','Please don\'t'],['Where are we sleeping tonight?','Somewhere with a door','You always want a door'],['My knee hurts','Your knee always hurts'],['Is that smoke over there?','Just mist','It had better be']]};
function leaveW(w,cool){w.go='walk';w.who=null;w.coolTo=g.t+cool;w.path=[];w.rest=0;for(const z of livingW(w))if(z.gk||z.ju)doW(z,'')}
function standDown(w){w.mood='friend';w.fake=false;for(const z of livingW(w)){z.al=0;z.tg=null;z.m='post';z.tm=1;z.react=0}}
function anger(w,id,line,t=.9){if(w.mood==='foe')return;w.mood='foe';w.go='walk';w.q=[];w.hurt=1;w.seen=g.t;const L=livingW(w),p=everyone().find(q=>q.id===id);if(line!=='')sayW(w,one(L)||null,line||one(WS.angry));
  for(const z of L){doW(z,'');if(p){z.tg=id;z.al=14;z.lx=p.x;z.lz=p.z;z.react=t+Math.random()*.5}}}
// a player who types or makes a gesture near them
const nearW=(p,r)=>{let b=null,bd=r;for(const z of zeds.values())if(z.cp>=100&&z.st!==3&&z.st!==6&&wanderOf(z)){const d=Math.hypot(z.x-p.x,z.z-p.z);if(d<bd){bd=d;b=z}}return b};
// those who shoot at you hear you from further off
const hearsW=p=>nearW(p,30)||(z=>z&&wanderOf(z)?.mood==='foe'?z:null)(nearW(p,48));
function heardChat(id,s,key){const p=everyone().find(q=>q.id===id);if(!p||p.st===2||p.safe)return;const z=hearsW(p),w=z&&wanderOf(z);if(w)talkTo(w,z,id,s,key)}
function sawEmote(p,id,k){const z=nearW(p,34),w=z&&wanderOf(z);if(!w||w.mood==='foe'||w.go==='rob'||w.go==='held')return;
  if(w.go==='guard'){w.talk=g.t;const c=ctx(w,z,id);if(c)gain(c,k,k==='em_wave'||k==='em_sit'?.9:.4);answer(w,z,k==='em_dance'?'...Are you dancing? At gunpoint?':one(['I see you waving. Keep your hands where they are','Ok. Ok. Hi']));return}
  trust(w,id,.15);if(w.go!=='follow'&&w.go!=='ride'){w.go='meet';w.who=id;w.stop=g.t+70}w.talk=g.t;
  if(k==='em_come'){answer(w,z,one(['Ok, coming','Sure, lead the way']),()=>{w.go='follow';w.until=g.t+180});return}
  if(k==='em_point'){answer(w,z,one(['Where?','What is it?','I see it']));return}
  livingW(w).forEach((q,i)=>soonW(w,.7+i*.6+Math.random()*.5,q,null,()=>gestW(q,k==='em_thumb'?'em_thumb':k)));if(k!=='em_wave'&&Math.random()<.5)answer(w,z,one(WS.cheer))}

// ---- a group's mind, four times a second ----
const emoSeen=new Map();
function simWander(dt,pl,up){
  for(const w of resW?[...wander,resW]:wander)for(let i=0;i<w.q.length;i++){const q=w.q[i];if(g.t<q.at)continue;if(q.c&&(w.go!==q.c||w.ask||livingW(w).some(z=>z.al>0))){w.q.splice(i--,1);continue}w.q.splice(i--,1);const z=zeds.get(q.i);if(!z||z.st===3)continue;if(q.s)sayW(w,z,q.s);q.f?.()}
  if((wanT-=dt)>0)return;const st=.25-wanT;wanT=.25;
  for(let i=wander.length;i<WN;i++)newWander(i,pl);
  const all=[[net.id,me],...mates];for(const[id,p]of all){const n=p.gn||0,o=emoSeen.get(id);if(o!==undefined&&o!==n&&p.gk?.startsWith('em_')&&!p.st)sawEmote(p,id,p.gk);emoSeen.set(id,n)}
  clashSim(st,pl);teamSim(st,pl);resTick(st,pl);
  wander.forEach((w,i)=>{if(w.ev&&evTick(w,st,pl,up,all))return;
    if(w.mem.every(m=>m.dead)){if(!w.back)w.back=g.t+rand(1500,2600);else if(g.t>w.back)newWander(i,pl);return}
    for(const m of w.mem){const z=zeds.get(m.z);if(z&&z.st!==3){m.hp=z.hp;if(!z.al&&z.hp<100&&!z.hurtT&&z.hu!==3)z.hp=Math.min(100,z.hp+st*.5)}else m.z=0}
    const L=livingW(w),d=nearD(pl,w.x,w.z);
    // ---- put them into the world, one at a time
    const miss=w.mem.findIndex(m=>!m.dead&&!m.z);if(miss>=0&&(L.length?nearD(pl,L[0].x,L[0].z)<WFAR-15:d<WFAR-15)){const x=L[0]?.x??w.x,z=L[0]?.z??w.z,fd=nearD(pl,x,z);if(w.part||fd>75||fd>16&&!pl.some(p=>Math.hypot(p.x-x,p.z-z)<80&&inView(p,x,z))){wanderIn(w,i,miss,x,z);w.part=w.mem.some(m=>!m.dead&&!m.z)}}
    if(!L.length)for(const m of w.mem)if(m.t===UN&&!m.dead&&g.t-(m.un??=g.t)>600)m.t=W0+4+(Math.random()*3|0);      // somebody always finds a bat
    if(!L.length&&w.team)return;if(!L.length){w.go='walk';w.q=[];w.W=w.war=null;if(w.rest>g.t)return;if(!w.path.length){if(w.goal){w.rest=g.t+rand(100,260);w.seek={x:w.x,z:w.z}}w.goal='';pickGoal(w,pl);return}
      const[X,Z]=w.path[0],D=Math.hypot(X-w.x,Z-w.z),s=2.3*st;if(D<=s)w.path.shift(),w.x=X,w.z=Z;else w.x+=(X-w.x)/D*s,w.z+=(Z-w.z)/D*s;return}
    const A=L[0],solo=L.length<2,fight=L.some(z=>z.al>0);
    if(!fight){w.x=A.x;w.z=A.z}
    const danger=L.some(z=>[...zeds.values()].some(o=>o.st!==3&&o.cp!==z.cp&&!o.hu&&Math.hypot(o.x-z.x,o.z-z.z)<15));rideTick(w,L,all,st);if(!L.some(rides))pointW(w,L,all,st,danger);
    if(shockW(w,L,up))return;if(w.mood==='foe'&&!(w.panic>g.t)&&beatenW(w,L,all))return;
    if(witTick(w,L,pl,up,st,danger))return;
    if(w.mood==='foe'){const s=L.find(z=>z.sees);if(s&&g.t-w.seen>40){const id=s.tg;if(!w.hurt)sayW(w,s,one(solo?WS.foe1:WS.foe));w.seen=g.t}else if(fight)w.seen=Math.max(w.seen,g.t-20);
      for(const[id,p]of all){const k='dn'+id;if(p.st===1&&!w[k]&&L.some(z=>Math.hypot(z.x-p.x,z.z-p.z)<50&&z.tg===id)){w[k]=1;soonW(w,1.2,one(L),one(WS.got));if(L[1])soonW(w,2.4,L[1],null,()=>gestW(L[1],'em_cheer'))}else if(!p.st)w[k]=0}
      if(!fight)w.hurt=0;if(!w.feud)walkW(w,L,pl);return}
    // ---- friendly, or acting friendly
    if(w.ang&&g.t-w.angAt>60)w.ang=0;
    let q=null,qd=26;for(const p of up)if(!(p.car>=0&&p.v>2)){const e=Math.hypot(p.x-A.x,p.z-A.z);if(e<qd&&(w.go!=='walk'||seeP(A.x,A.y+1.6,A.z,p))){qd=e;q=p}}
    if(w.feud){w.who=null;return}
    if(w.go==='held'){heldW(w,L,pl,st,danger);return}if(w.point||L.some(z=>z.hu===3)&&!(w.flee>g.t)&&w.go!=='guard'&&w.go!=='rob')return;      // nobody walks on or chats while one of them is bleeding

    if(w.ask&&g.t>w.ask.until)w.ask=null;
    sawKills(w,L);
    const p=up.find(p=>p.id===w.who),pd=p?Math.hypot(p.x-A.x,p.z-A.z):99;
    if(w.fake&&(w.go==='meet'||w.go==='follow')&&pd<15&&!danger&&(w.turn-=st)<0&&turnNow(w,L,p)){const z=one(L);w.fake=false;sayW(w,z,one(solo?WS.turn1:WS.turn));anger(w,w.who,'',1.5);return}
    if(w.go==='guard'||w.go==='rob'){guardW(w,L,p,pd,st);return}
    if(w.go==='meet'){if(w.fake)w.stop=Math.max(w.stop,g.t+5);      // a real group soon goes on with its own things
      if(pd>34||g.t>w.stop&&g.t-w.talk>11){if(pd<34){const z=one(L);soonW(w,.1,z,one(solo?WS.bye1:WS.bye),()=>gestW(z,'em_wave'))}w.go='walk';w.coolTo=g.t+240;w.who=null;w.nodT=g.t+30}
      else if(g.t>w.chatT&&!danger&&!w.sw&&pd<18){w.chatT=g.t+rand(12,22);const z=one(L),r=Math.random();if(r<.45&&!w.ask)askSome(w,z,w.who);else if(r<.72)sayW(w,z,one(w.fake&&r<.6?WS.fish:WS.small));else doW(z,one(['eat','drink','smoke','map']))}}
    else if(w.go==='ride'){if(!w.ride)endRide(w)}
    else if(w.go==='hold'){if(!w.team)w.go='walk'}
    else if(w.go==='follow'&&w.team){if(p&&!danger&&!fight&&!w.sw&&!raidOn(w)&&g.t>w.chatT-18&&g.t>(w.talk||0)+20)chatW(w,L,pl);if(p&&g.t>w.chatT&&!danger&&!fight&&!w.sw&&!raidOn(w)&&pd<20){w.chatT=g.t+rand(25,45);if(Math.random()<.35&&!w.ask&&!w.job)askSome(w,one(L),w.who);else sayW(w,one(L),one(w.fake?WS.fish:WS.small))}}
    else if(w.go==='follow'){if(!p||pd>60||g.t>w.until){if(p&&pd<60)soonW(w,.1,A,one(solo?WS.bye1:WS.bye),()=>gestW(A,'em_wave'));w.go='walk';w.coolTo=g.t+300;w.who=null;w.path=[]}else if(g.t>w.chatT){w.chatT=g.t+rand(30,50);sayW(w,one(L),one(w.fake?WS.fish:WS.small))}}
    else{if(g.t>(w.nodT||0)&&!danger){const q=pl.find(p=>!p.st&&L.some(z=>Math.hypot(p.x-z.x,p.z-z.z)<6));if(q){w.nodT=g.t+rand(35,70);const z=L.slice().sort((a,b)=>Math.hypot(a.x-q.x,a.z-q.z)-Math.hypot(b.x-q.x,b.z-q.z))[0];sayW(w,z,one(WS.nod))}}walkW(w,L,pl)}})}
// they talk among themselves as they go. The next line waits until the last one has been said
Object.assign(WS,{chat:[['I miss real bread','Warm, with butter','Stop it. I\'m walking here'],['My boots are letting water in','Both of them?','Just the ones I\'m wearing'],['Which way are we going?','Forward','That\'s not a direction','It is today'],['Do you remember phones?','I remember mine ringing at dinner','I\'d answer it now'],['You\'re quiet today','Just tired','We\'ll stop soon'],['How much water have we got?','Enough for today','And tomorrow?','Ask me tomorrow'],['I could sleep for a week','You can have one night','Half a night','Done'],['What\'s the first thing you\'d do if this ended?','A bath','For how long?','Until somebody drags me out'],['Did you see that house back there?','The one with the swing?','Yeah. I didn\'t like how it was moving'],['I used to jog, you know','You?','Twice. I used to jog twice'],['If I get bitten, you can have my boots','I don\'t want your boots','You say that now'],['Tell me something good','We found water','Something better','We found it twice'],['Stop humming','I wasn\'t humming','You were. The same four notes'],['What was your job again?','I\'ve told you','Tell me again. It passes the time','No'],['It\'s getting colder','We need a roof before dark','And a fire','One thing at a time'],['My back is killing me','Swap bags?','Yours is heavier','That\'s why I asked'],['Do you still count the days?','I stopped at a hundred','Why a hundred?','Seemed rude to keep going'],['I saw a fox this morning','Did you try to eat it?','I said good morning','That\'s new'],['We should find a car','With fuel?','Now you\'re just being greedy'],['When we get somewhere safe, I\'m planting tomatoes','You killed a cactus once','That was a different world'],['Is it Sunday?','Could be','It feels like a Sunday','They all do'],['Keep your eyes on the trees','I am','The other trees too'],['I can\'t stop thinking about soup','What kind?','Any kind. I\'m not proud'],['Remember the man with the bicycle?','The one who wouldn\'t stop talking?','I hope he\'s alright','Me too. Quietly, somewhere else'],['You walk too fast','You walk too slow','Let\'s both be annoyed and keep moving'],['What do you think is over those mountains?','More of this','Or people with coffee','I\'m going with the coffee'],['How are the feet?','Don\'t ask','That good?'],['I had the dream again','The exam one?','Worse. Everything was normal','That one hurts'],['If we find chocolate, we share it','Of course','You answered too fast'],['Did you check that ammo?','Twice','Check it a third time','You check it'],['Somebody should write all this down','Who would read it?','Somebody who missed it','Lucky them']]});
function chatW(w,L,pl,all=[...WS.chat,...WS.idle]){
  if(g.t<(w.banT||0))return;if(L.length<2||L.some(z=>z.al>0||z.hu)||w.q.length||!pl.some(p=>Math.hypot(p.x-L[0].x,p.z-L[0].z)<60)){w.banT=g.t+3;return}
  w.told??=new Set();const N=all.filter(c=>!w.told.has(c[0])),c=one(N.length?N:all),k=Math.random()*L.length|0;w.told.add(c[0]);let t=.2;
  c.forEach((s,i)=>{soonW(w,t,L[(k+i)%L.length],s);w.q[w.q.length-1].c=w.go;t+=1.1+s.length*.065});w.banT=g.t+t+rand(12,28)}
// where the group is heading. At a place they rest: sit, eat, look at the map, talk
function walkW(w,L,pl){
  if(w.rest>g.t){if(g.t>(w.restT||0)&&!L.some(z=>z.al)){w.restT=g.t+rand(5,10);const z=one(L),r=Math.random();if(w.seek){if(r<.4)sayW(w,z,one(WS.find));return}
      if(r<.3&&L.length>1){const a=one(WS.idle);a.forEach((s,i)=>soonW(w,i*2.4,L[(L.indexOf(z)+i)%L.length],s))}else if(r<.5)gestW(z,'em_sit');else if(r<.56)gestW(z,'em_dance');else doW(z,one(['eat','drink','map','smoke']))}return}
  if(w.path.length&&w.mood!=='foe')chatW(w,L,pl);
  const A=L[0];if(w.path.length){const[X,Z]=w.path[0];if(Math.hypot(X-A.x,Z-A.z)<2.2){w.path.shift();w.stuck=0}else if(!L.some(z=>z.al)&&A.st<2&&(w.stuck+=.25)>16){w.path.shift();w.stuck=0;A.path=null}
    if(!w.path.length){w.rest=g.t+rand(70,130);w.restT=g.t+2;w.seek=Math.random()<.85?{x:A.x,z:A.z}:null;for(const z of L)z.spot=z.sp=null}}
  else pickGoal(w,pl)}

// ---- one of them ----
function calmW(z,T,w,dt){
  const L=livingW(w),A=L[0],n=L.indexOf(z),p=w.who!==null&&everyone().find(q=>q.id===w.who),now=performance.now();if(z.m!=='post'){z.m='post';z.path=null}z.st=0;
  if(w.feud){rowPose(z,w,L,n,dt);return}if(careW(z,w,L,dt)||pointPose(z,w,dt))return;
  if(raidOn(w)&&!(w.pull>g.t)){let b=null,bd=90;for(const o of zeds.values())if(o.cp===w.job.c&&o.st!==3){const d=Math.hypot(o.x-z.x,o.z-z.z);if(d<bd){bd=d;b=o}}if(b){z.st=1;walkTo(z,b.x,b.z,bd>30?4.4:2.6,dt);return}}
  const face=a=>z.yaw=turn(z.yaw,a,dt*5),to=(x,y,v,r)=>{const d=Math.hypot(x-z.x,y-z.z);if(d<r){z.mv=0;return true}if(d<r+1.1&&!z.mv)return true;if(z.gt>g.t&&w.go!=='follow'&&w.go!=='ride')return true;      // finishes the wave first
    z.mv=1;if(z.gk||z.ju>now)doW(z,'');z.st=1;walkTo(z,x,y,v,dt);return false};
  if((w.go==='guard'||w.go==='rob')&&p){const a=Math.atan2(p.x-z.x,p.z-z.z),d=Math.hypot(p.x-z.x,p.z-z.z),rob=w.go==='rob',s=(n-(L.length-1)/2)*4.5;face(a);z.mv=0;
    if(!rob&&d<8){z.st=1;walkTo(z,z.x-Math.sin(a)*3,z.z-Math.cos(a)*3,1.9,dt,a)}      // backs away, still looking at you
    else if(rob&&d>7.5||!rob&&d>17){const x=p.x-Math.sin(a)*6+Math.cos(a)*s,y=p.z-Math.cos(a)*6-Math.sin(a)*s;z.st=1;walkTo(z,x,y,rob?2.6:1.4,dt,a)}
    else if(n&&Math.hypot(z.x-A.x,z.z-A.z)<1.7){z.st=1;walkTo(z,z.x+Math.cos(a)*(n%2?2:-2),z.z-Math.sin(a)*(n%2?2:-2),1.5,dt,a)}
    if(rob||knowOf(w,w.who).v<1.2)z.st=4;return}
  if(w.go==='meet'&&p){const a=Math.atan2(p.x-z.x,p.z-z.z),d=Math.hypot(p.x-z.x,p.z-z.z);const s=(n-(L.length-1)/2)*2.8,b=Math.atan2(w.x-p.x,w.z-p.z);
    if(n&&L.length>1){if(to(A.x+Math.cos(b)*s*(n%2?1:-1)+Math.sin(b)*.6,A.z-Math.sin(b)*s*(n%2?1:-1)+Math.cos(b)*.6,T.idle*1.3,.9))face(a)}else if(d<1.3)face(a);else if(d>farW(w,p)+2&&d<36&&z.gk!=='em_sit')to(p.x,p.z,T.idle*1.2,farW(w,p))&&face(a);      // never closer than they dare
    else if(d<farW(w,p)-4.5&&d<5){z.st=1;walkTo(z,z.x-Math.sin(a)*3,z.z-Math.cos(a)*3,1.3,dt,a)}else face(a);return}
  if(w.go==='hold'){holdPose(z,w,L,n,dt,to,face);return}
  if(boardWalk(z,w,dt))return;
  if((w.go==='follow'||w.go==='ride')&&p){z.out=undefined;const b=(p.face??p.tf??(p.id===net.id?me.face:mates.get(p.id)?.face)??0)+Math.PI+(n-(L.length-1)/2)*.75,d=Math.hypot(p.x-z.x,p.z-z.z);if(to(p.x+Math.sin(b)*3.2,p.z+Math.cos(b)*3.2,d>14?6.2:d>7?4.8:2.6,1.2))face(z.look=(z.look??z.yaw)+Math.sin(g.t*.6+z.id)*dt*.4);return}
  if(w.rest>g.t&&w.seek){seekP(z,w,n,dt,to);return}
  if(w.rest>g.t){if(!z.spot){z.spot=[z.x,z.z];for(let k=0;k<12;k++){const a=n/L.length*6.28+rand(-.3,.3),R=rand(1.8,5.5),x=A.x+Math.sin(a)*R,y=A.z+Math.cos(a)*R;if(n&&inFree(x,y)){z.spot=[x,y];break}}z.cx=A.x;z.cz=A.z;if(!n)z.spot=[z.x,z.z]}
    if(to(z.spot[0],z.spot[1],T.idle*1.2,.5))face(L.length>1?n?Math.atan2(A.x-z.x,A.z-z.z):Math.atan2(L[1].x-z.x,L[1].z-z.z):z.yaw+Math.sin(g.t*.5)*.3);return}
  if(!w.path.length)return;const[X,Z]=w.path[0];
  if(!n){const slow=L.some(q=>Math.hypot(q.x-z.x,q.z-z.z)>32);to(X,Z,w.flee>g.t?5.2:slow?1.2:2.3,.5);return}
  const a=Math.atan2(X-A.x,Z-A.z),o=n%2?-1:1,x=A.x-Math.sin(a)*(1+n*.9)+Math.cos(a)*o*.9,y=A.z-Math.cos(a)*(1+n*.9)-Math.sin(a)*o*.9,d=Math.hypot(x-z.x,y-z.z);to(x,y,d>7?4.8:d>2.5?3.1:2.3,.6)}
// someone with a bat, an axe or a machete: runs up and swings
function meleeW(z,T,w,dt,up){
  let b=null,bd=z.al?45:nightK>.5?16:28,zi=0;if((z.lk=(z.lk||0)-dt)<0){z.lk=.25;z.sees=false;for(const p of up){const d=Math.hypot(p.x-z.x,p.z-z.z);if(d<bd*(z.al?1:seenK(p)*(p.cr?.55:1))&&seeP(z.x,z.y+1.6,z.z,p)){bd=d;b=p}}
    if(b){if(!z.al)z.react=.8;z.sees=true;z.al=9;z.tg=b.id;z.lx=b.x;z.lz=b.z;for(const o of mates_(z))if(!o.al){o.al=9;o.tg=b.id;o.lx=b.x;o.lz=b.z;o.react=.9}}}
  const p=z.al>0?up.find(q=>q.id===z.tg):null;let t=null;
  if(p){if(z.sees){z.lx=p.x;z.lz=p.z}t=z.sees?p:{x:z.lx??p.x,y:z.y,z:z.lz??p.z,gone:1}}else z.al=0;
  let dd=p?3.5:w.go==='follow'||w.mood==='foe'?10:8;for(const o of zeds.values())if(o.st!==3&&foeW(z,o)&&Math.abs(o.y-z.y)<1.5){const d=Math.hypot(o.x-z.x,o.z-z.z);if(d<dd&&(d<2||sight(z.x,z.y+1.45,z.z,o.x,o.y+1.2,o.z))){dd=d;t=o;zi=o.id}}
  if(p?.zi&&t===p)zi=p.zi;
  if(!t)return false;if(z.react>0){z.react-=dt;z.st=4;z.yaw=turn(z.yaw,Math.atan2(t.x-z.x,t.z-z.z),dt*8);return true}
  const d=Math.hypot(t.x-z.x,t.z-z.z);z.cdw=(z.cdw||0)-dt;if(z.gk||z.ju>performance.now())doW(z,'');
  if(t.gone&&d<1.5){z.al=Math.min(z.al,2);z.st=4;z.yaw+=Math.sin(g.t*2)*dt*2;return true}
  if(!t.gone&&d<1.75){z.st=4;z.yaw=turn(z.yaw,Math.atan2(t.x-z.x,t.z-z.z),dt*10);if(z.cdw<0&&!z.stg&&!(p&&!zi&&p.car>=0)){z.cdw=zi?.8:1.15+Math.random()*.5;weEvent(zi?{k:'wml',i:z.id,zi}:{k:'wml',i:z.id,to:p.id})}return true}
  z.st=1;walkTo(z,t.x,t.z,z.cdw>.5?T.v*.5:zi&&!p?3.4:T.v*(z.hp<35?.8:1),dt);return true}
// who shoots at whom: the dead always, and bandits and these groups at each other. Friendly groups leave other survivors alone
const foeW=(z,o)=>{if(!TYPES[o.t].gun)return true;if(o.hu&&o.cp<100)return false;if(z.cp===o.cp)return false;const a=z.cp>=100,b=o.cp>=100;if(!a&&!b)return false;if(a&&b)return!!wanderOf(z)?.foes?.has(o.id);return true};
function simPerson(z,T,dt,up){const w=wanderOf(z);if(!w){zeds.delete(z.id);return}if(w.home)return simRes(z,T,dt,up);
  if(riding(z,w,T,dt))return;if(z.hu)return helpless(z,w,dt,up);if(z.shot&&w.mood==='foe'&&!w.feud&&up.some(p=>p.id===z.tg)&&givesUp(z,w))return;
  if(z.shot)helpedW(w,z.tg);
  if(z.shot&&w.mood==='friend'){z.shot=0;const id=z.tg;z.tg=null;z.al=0;if(up.some(p=>p.id===id)){if(g.t-w.angAt>.8||z.hp<45){w.ang++;w.angAt=g.t;trust(w,id,-2.5);if(w.go==='guard'||w.go==='rob')w.ang=2;if(w.ang>=2||z.hp<45)anger(w,id);else sayW(w,z,one(WS.warn))}}}
  if(w.mood==='foe'&&w.hold>g.t){if(z.shot){w.hold=0;w.deaf=1}else{const p=up.find(p=>p.id===z.tg)||up[0];z.stg=Math.max(0,z.stg-dt);z.v=0;z.st=4;if(p)z.yaw=turn(z.yaw,Math.atan2(p.x-z.x,p.z-z.z),dt*6);z.al=Math.max(z.al||0,6);return}}
  const foes=w.pull>g.t?[]:foesW(w),list=w.mood==='foe'?[...up,...foes]:foes;if(w.mood!=='foe'&&!foes.length){z.tg=null;z.al=0}
  if(!T.hand)return simBandit(z,T,dt,list);
  z.kx*=Math.exp(-7*dt);z.kz*=Math.exp(-7*dt);z.x+=z.kx*dt*.4;z.z+=z.kz*dt*.4;z.stg=Math.max(0,z.stg-dt);z.v=0;z.al=Math.max(0,(z.al||0)-dt);z.shot=0;
  if(!isDown(z)&&!meleeW(z,T,w,dt,list))calmW(z,T,w,dt);z.y=standAt(z.x,z.z,z.y)}
function wanderDied(z){const w=wanderOf(z),m=w?.mem[z.slot];if(!m||m.dead)return;m.dead=1;m.z=0;const L=livingW(w),n=whoIs(z.k).n,by=everyone().some(p=>p.id===z.tg);if(!L.length){if(by&&w.mood==='friend')fameAdd(nameOf(z.tg),-3);return}
  if(by&&w.mood==='friend')fameAdd(nameOf(z.tg),-3);if(by&&w.mood==='friend')anger(w,z.tg,one(WS.killed(n)),.5);else soonW(w,.8,one(L),by?one([n+' is down!','They got '+n+'!']):one(['No, '+n+'!',n+'! Damn it']))}
function wanderLoot(z,bag){if(z.gv&&!bag)return z.t===UN?[]:[{k:WPK[TYPES[z.t].w],n:1,mag:0}];const L=[],q=Math.random,T=TYPES[z.t],add=(k,n,p=1)=>{if(q()<p)L.push(ITEMS[k].w?{k,n:1,mag:0}:ITEMS[k].mg?{k,n:1,r:q()*ITEMS[k].mcap*.6|0}:{k,n})};
  add(['beans','bar','cereal','soup'][q()*4|0],1,.7);add('water',1,.6);add('band',1,.5);add('coin',3+(q()*12|0),.5);if(!bag&&T.w)add(WPK[T.w],1,T.hand?.6:.15);if(!T.hand){add(AMK[T.w],T.w===1||T.w===3?5+(q()*9|0):2+(q()*4|0),.8);if(ITEMS['mag'+T.w])add('mag'+T.w,1,.25)}if(!bag)add(packOf(z.k),1,.5);return viceLoot(L,1)}
// their names, like anyone else's
function wanderTags(now){for(const z of zeds.values()){if(!TYPES[z.t].own||z.st===3)continue;const d=Math.hypot(z.x-me.x,z.z-me.z);if(d>30)continue;if(z.car>=0||z.st===6&&d>7){z.vis=false;continue}if(!(z.visT>now)){z.visT=now+300;const c=cam.position;z.vis=sight(c.x,c.y,c.z,z.x,z.y+1.6,z.z)}if(z.vis)tag('w'+z.id,z.x,z.y+(z.hu===3||z.st===7?.85:z.hu===2||z.gk==='em_sit'&&z.v<.1?1.55:z.hu===1?2.35:2.15),z.z,whoIs(z.k).n+(z.hu===3?' (down)':''),teamIds.get(z.id)>now?'#a9e07a':'#fff')}}
setTimeout(()=>Object.defineProperty(Object.assign(GF,{newWander,whoIs,wanderModel,wayN,wayE,wayTo,talkTo,heardChat,packWander,okWander,loadWander,livingW,anger,W0,gestAs:gestW,doAs:doW,sayAs:(z,s)=>sayW(wanderOf(z),z,s)}),'wander',{get:()=>wander}),0);
