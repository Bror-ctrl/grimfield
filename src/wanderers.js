// ---------- other survivors: three groups of 1 to 4 who walk the roads of the valley. The host runs them ----------
// They look and move like players and use the same zombie list as bandits, so hits, bodies, searching and the network work the same way.
// z.k is who they are: face, clothes and name all come from that number, so friends need nothing more than the list.
// A group (wander) is only a point on a road until somebody is near; then its people are put into the world.
// mood: 'friend' or 'foe'. fake: acts as a friend until turn runs out, then the group attacks.
const W0=TYPES.length,WN=3,WFAR=130;   // pistol, hunting rifle, shotgun, rifle, bat, axe, machete
for(const[w,d,gap,burst]of[[1,9,.4,3],[8,22,1.6,1],[2,16,1.1,1],[3,8,.2,4],[5,13],[14,15],[10,14]])TYPES.push({hp:100,v:w===5||w===14||w===10?4.9:3.7,idle:1.3,d,r:.4,s:1,gun:1,w,gap:gap||1,burst:burst||1,mag:WEP[w].mag||1,dmg:d,own:1,hand:WEP[w].melee});
const wanderT=z=>!!TYPES[z.t].own,WNAMES=['Mags','Rook','Dani','Kit','Sasha','Robin','Jules','Moss','Tove','Nix','Ash','Bo','Alex','Sam','Wren','Frankie','Charlie','Remy','Sky','Noor','Ike','Billie','Jo','Max','Kim','Lou','Toni','Marlo','Reese','Quinn','Echo','Jonas','Linn','Viggo','Petra','Hale','Mika','Odd','Runa','Teo'];
const whoMemo=new Map();
function whoIs(k){let q=whoMemo.get(k);if(q)return q;const R=rng(k*7919+13),r=n=>R()*n|0,a=LOOKF.map(f=>r(f[3].length));if(R()<.6||a[LI.extra]===6)a[LI.extra]=0;
  if(a[LI.body]){a[LI.beard]=0;a[LI.hair]=2+r(6)}if(a[LI.hairc]===9)a[LI.hairc]=r(9);whoMemo.set(k,q={n:WNAMES[k%WNAMES.length],lk:a});return q}
const noGun=new THREE.Object3D();noGun.visible=false;
function wanderModel(z){const m=playerModel(0,undefined,whoIs(z.k).lk),w=weaponModel(TYPES[z.t].w);m.wm=WEP.map(()=>noGun);m.back=[];m.up.add(w);m.wm[TYPES[z.t].w]=w;return m}
function wanderPose(m,z,dt){const T=TYPES[z.t],now=performance.now(),s=m.s??={st:0,sh:z.sh||0,ml:z.ml||0,re:0,hp:100,hv:0,md:0,car:-1,gn:z.gn||0,c:z.k%7};
  let pt=0;if(z.st===4&&!T.hand){let bd=60;for(const q of[me,...mates.values()]){const dx=q.x-z.x,dz=q.z-z.z,d=Math.hypot(dx,dz)||1;if(d<bd&&!q.st&&(dx*Math.sin(z.yaw)+dz*Math.cos(z.yaw))/d>.95){bd=d;pt=clamp(Math.atan2(q.y-z.y-.2,d),-.6,.6)}}}
  const busy=z.ju>now?z.jb:'';
  Object.assign(s,{x:z.x,y:z.y,z:z.z,face:z.yaw,v:z.v,w:T.w,sh:z.sh||0,ml:z.ml||0,swing:z.sw=Math.max(0,(z.sw||0)-dt*(WEP[T.w].sw||2.6)),re:z.st===5&&!T.hand?1:0,act:z.st===4||z.st===2,cr:z.st===2||z.st===5||noLegs(z)?1:0,pitch:pt,gn:z.gn||0,gk:z.gk||'',
    job:busy==='eat'?2:busy==='drink'?3:busy==='band'?1:0,uk:busy==='eat'?'beans':busy==='drink'?'water':null,mp:busy==='map',cd:busy==='smoke'?16:0});
  dress(m,s,dt);if(z.hit){m.a.flinch=1;z.hit=0}woundPose(m,z,true);hitPose(m,z,true)}

// ---- the way between places: along the roads ----
const wayN=[],wayE=[];                    // points about 12 m apart, and which ones are joined
for(const r of ROADS){if(/Runway|Taxiway|Apron/.test(r.n))continue;let prev=-1,far=99,last=null;r.pts.forEach((p,i)=>{if(last)far+=Math.hypot(p[0]-last[0],p[1]-last[1]);last=p;if(far<12&&i<r.pts.length-1)return;far=0;
    // the two old streets are only given by their ends
    const a=prev<0?null:wayN[prev],n=a?Math.max(1,Math.round(Math.hypot(p[0]-a[0],p[1]-a[1])/14)):1;for(let k=1;k<=n;k++){const q=a?[lerp(a[0],p[0],k/n),lerp(a[1],p[1],k/n),r]:[p[0],p[1],r],j=wayN.push(q)-1;wayE.push([]);if(prev>=0){wayE[prev].push(j);wayE[j].push(prev)}prev=j}})}
for(let i=0;i<wayN.length;i++)for(let j=0;j<i;j++)if(wayN[i][2]!==wayN[j][2]&&Math.hypot(wayN[i][0]-wayN[j][0],wayN[i][1]-wayN[j][1])<11){wayE[i].push(j);wayE[j].push(i)}
const wayNear=(x,z)=>{let b=0,bd=1e9;wayN.forEach((n,i)=>{const d=Math.hypot(n[0]-x,n[1]-z);if(d<bd){bd=d;b=i}});return b};
function wayTo(x,z,X,Z){const a=wayNear(x,z),b=wayNear(X,Z),D=new Float32Array(wayN.length).fill(1e9),F0=new Int32Array(wayN.length).fill(-1),open=new Set([a]);D[a]=0;
  while(open.size){let i=-1;for(const k of open)if(i<0||D[k]<D[i])i=k;open.delete(i);if(i===b)break;for(const j of wayE[i]){const d=D[i]+Math.hypot(wayN[i][0]-wayN[j][0],wayN[i][1]-wayN[j][1]);if(d<D[j]){D[j]=d;F0[j]=i;open.add(j)}}}
  if(D[b]>=1e9)return[];const L=[];for(let i=b;i>=0;i=F0[i])L.push([wayN[i][0],wayN[i][1]]);
  return L.reverse().map(([x,z],i,A)=>{const p=A[Math.max(0,i-1)],q=A[Math.min(A.length-1,i+1)],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1,X=x-(q[1]-p[1])/l*2.4,Z=z+(q[0]-p[0])/l*2.4;return inFree(X,Z)?[X,Z]:[x,z]})}      // they keep to one side

// ---- groups ----
let wander=[],wanT=0;
const goalOk=p=>p.danger<3&&!/camp|stronghold|Trading/i.test(p.n)&&!CAMPS.some(c=>Math.hypot(c.x-p.x,c.z-p.z)<30);
const nearD=(pl,x,z)=>pl.reduce((b,p)=>Math.min(b,Math.hypot(p.x-x,p.z-z)),1e9);
function newWander(i,pl){const day=dayOf(g.t),others=wander.filter((w,j)=>w&&j!==i),foes=others.filter(w=>w.mood==='foe'||w.fake).length,good=others.filter(w=>w.mood==='friend'&&!w.fake).length,q=Math.random();
  const kind=others.length>1&&!good?0:others.length>1&&!foes?1+(q<.5):q<.42?0:q<.72?1:2;              // 0 friendly, 1 friendly until they turn, 2 hostile. Never all three alike
  let at=wayN[0];for(let k=0;k<60;k++){at=wayN[Math.random()*wayN.length|0];if(nearD(pl,at[0],at[1])>(k<40?260:140)&&!others.some(w=>Math.hypot(w.x-at[0],w.z-at[1])<200))break}
  const n=1+(Math.random()*4|0),mem=[],k0=1+(Math.random()*9e4|0),maxGun=kind===2&&day<2||n<2?1:2;let guns=0;
  for(let j=0;j<n;j++){const gun=guns<maxGun&&Math.random()<(j?.35:.6),t=W0+(gun?[0,0,0,1,2,3][Math.random()*(day<2?4:6)|0]:4+(Math.random()*3|0));if(gun)guns++;mem.push({k:k0+j*7,t,hp:100,dead:0,z:0})}
  return wander[i]=freshW({x:at[0],z:at[1],mood:kind===2?'foe':'friend',fake:kind===1,mem})}
const freshW=w=>Object.assign(w,{path:[],rest:0,stop:0,go:'walk',who:null,ang:0,angAt:0,gift:0,talk:0,chatT:0,coolTo:0,said:0,turn:rand(18,70),q:[],back:w.back||0,stuck:0,seen:0});
const resetWander=()=>{wander=[]};
const packWander=()=>wander.map(w=>({m:w.mood==='foe'?1:0,f:w.fake?1:0,x:Math.round(w.x),z:Math.round(w.z),b:Math.round(w.back),q:w.mem.map(m=>[m.k,m.t-W0,Math.round(m.hp),m.dead?1:0])}));
const okWander=L=>(Array.isArray(L)?L:[]).slice(0,WN).map(w=>({m:w?.m?1:0,f:w?.f?1:0,x:clampN(w?.x,-LIM,LIM,0),z:clampN(w?.z,-LIM,LIM,0),b:clampN(w?.b,0,1e7,0),q:(Array.isArray(w?.q)?w.q:[]).slice(0,4).filter(Array.isArray).map(m=>[clampN(m[0],1,1e6,1)|0,clampN(m[1],0,6,0)|0,clampN(m[2],1,100,100),m[3]?1:0])})).filter(w=>w.q.length);
const loadWander=L=>{wander=okWander(L).map(w=>freshW({x:w.x,z:w.z,mood:w.m?'foe':'friend',fake:!!w.f,back:w.b,mem:w.q.map(m=>({k:m[0],t:W0+m[1],hp:m[2],dead:m[3],z:0}))}))};
const wanderOf=z=>wander[z.cp-100],campOf=z=>z.cp>=100?wanderOf(z):camps[z.cp],memOf=z=>wanderOf(z)?.mem[z.slot],livingW=w=>w.mem.map(m=>zeds.get(m.z)).filter(z=>z&&z.st!==3);
function pickGoal(w,pl){const L=PLACES.filter(p=>goalOk(p)&&Math.hypot(p.x-w.x,p.z-w.z)>70);if(!L.length)return;let c=Array.from({length:5},()=>L[Math.random()*L.length|0]);
  const quiet=g.t<w.coolTo||w.mood==='foe'&&g.t<480;      // hostile ones do not come looking on the first day, and nobody comes straight back
  const p=!quiet&&Math.random()<.6?c.sort((a,b)=>nearD(pl,a.x,a.z)-nearD(pl,b.x,b.z))[0]:quiet?c.sort((a,b)=>nearD(pl,b.x,b.z)-nearD(pl,a.x,a.z))[0]:c[0];
  w.path=wayTo(w.x,w.z,p.x,p.z);w.goal=p.n}
function wanderIn(w,i,j,x,z){for(let k=0;k<30;k++){const a=rand(0,6.28),d=.4+k*.3,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;if(!inFree(X,Z)||deepWater(X,Z)||[...zeds.values()].some(o=>Math.hypot(o.x-X,o.z-Z)<.8))continue;
    const m=w.mem[j],id=zid;addZed(X,Z,m.t);const q=zeds.get(id);Object.assign(q,{k:m.k,hp:m.hp,cp:100+i,slot:j,mag:TYPES[m.t].mag,m:'post',tm:1,healed:0});m.z=id;return q}}
// what everyone sees and hears them do
const weEvent=e=>{net.event(e);wanderEvent(e)};
const gestW=(z,k)=>{z.gt=g.t+Math.min(8,GEST[k]||0);weEvent({k:'wem',i:z.id,g:k})},doW=(z,b)=>weEvent({k:'wem',i:z.id,b});
function wanderEvent(e){const z=zeds.get(e.i);if(!z||!TYPES[z.t].own)return;
  if(e.k==='wsay')hearSay('w'+z.id,whoIs(z.k).n,e.s,z);
  else if(e.k==='wem'){if(Object.hasOwn(GEST,e.g)){z.gk=e.g;z.gn=(z.gn||0)+1}else if(['eat','drink','map','smoke','band'].includes(e.b)){z.jb=e.b;z.ju=performance.now()+({eat:5,drink:3,map:6,smoke:20,band:4}[e.b])*1e3}else if(e.b==='')z.ju=0,z.gk='',z.gn=(z.gn||0)+1}
  else if(e.k==='wml'){z.ml=(z.ml||0)+1;z.sw=1;z.ju=0;sfx('swing',z.x,z.y+1.2,z.z);const T=TYPES[z.t];
    setTimeout(()=>{if(z.st===3||!zeds.has(z.id)||isDown(z))return;if(e.zi!==undefined){const q=zeds.get(e.zi);if(q&&q.st!==3&&Math.hypot(q.x-z.x,q.z-z.z)<2.7){blood(q.x,q.y+1.2,q.z,7);sfx('flesh',q.x,q.y+1.2,q.z);if(net.host)hitZed(q.id,TYPES[q.t].gun?T.dmg*1.6:WEP[T.w].d,(q.x-z.x)*2,(q.z-z.z)*2,'bandit',false,hitKind(T.w),0)}return}
      if(e.to===net.id&&!me.st&&!me.safe&&!(me.car>=0)&&Math.hypot(me.x-z.x,me.z-z.z)<2.3&&Math.abs(me.y-z.y)<1.5){blood(me.x,me.y+1.2,me.z,6);sfx('flesh',me.x,me.y+1.2,me.z);hurt(T.dmg);if(!me.st&&!me.cut&&T.w!==5&&Math.random()<.2){me.cut=80;log('You are bleeding. Press H to use a bandage')}}},380)}}
const sayW=(w,z,s)=>{if(z){weEvent({k:'wsay',i:z.id,s});w.said=g.t}},one=L=>L[Math.random()*L.length|0];
// something to say or do in a moment, the way people type: t seconds from now
const soonW=(w,t,z,s,f)=>{if(z)w.q.push({at:g.t+t,i:z.id,s,f})};
const answer=(w,z,s,f)=>soonW(w,1+s.length*.028+Math.random()*.7,z,s,f);

// ---- what they say ----
const WS={
  hi:['hey!','Hi there. Friendly!','oh, living people. Hi!','Hey, don\'t shoot, we\'re friendly','Hello! You alright?','yo, friendly'],hi1:['hey! Friendly here','Hi. Just me, don\'t shoot','oh, a person. Hello!'],
  small:['Quiet today. I don\'t like it','Found a whole can of peaches yesterday. Best day in weeks','My feet are killing me','Did you hear the helicopter the other day?','Search the kitchens, people forget the top cupboards','Keep your shoes dry. Trust me','Stay off the road at night, they hear you coming','That military place is full of soldiers. Dead ones','I miss coffee','You should see the view from the towers','Crouch past them and they barely notice','nice backpack'],
  fish:['So how many are you?','You got a base around here?','Anyone else with you?','That\'s a nice bag you have there','You carrying much?','Is it just you out here?','Got any guns on you?'],
  bye:['We should keep moving. Stay safe!','Right, we\'re off. Good luck out there','Take care. Don\'t get bitten','Ok, got to go. See you around'],bye1:['I should keep moving. Stay safe!','Ok, I\'m off. Good luck'],
  turn:['Nothing personal.','Sorry. We need it more than you do','Now!','ok get them','You really shouldn\'t trust people'],turn1:['Nothing personal.','Sorry. I need it more than you','You really shouldn\'t trust people'],
  foe:['There! Get them!','Wrong road, friend','Your stuff is ours','People! Shoot!','You picked the wrong day'],foe1:['Wrong road, friend','Your stuff is mine now','You picked the wrong day'],
  got:['Got one','lol','Too easy','Should have stayed home'],warn:['Hey! Watch where you hit!','Ow! What was that for?','Stop that! I\'m friendly!'],angry:['That\'s it!','They\'re hostile! Shoot back!','You asked for it'],
  killed:n=>['You killed '+n+'!',n+'! No!','They got '+n+'!'],aim:['Easy. Point that somewhere else','Could you lower that gun?','Hey, guns down please'],
  dead:['Zombie!','Behind you!','I got it','One less'],cheer:['haha nice','Good moves','That made my day'],idle:[['How far is it?','Not far','You said that an hour ago'],['I\'m hungry','You\'re always hungry'],['What day is it?','Does it matter?'],['Did you lock the door?','What door?','Exactly'],['Shh. Did you hear that?','It\'s just the wind'],['If we find a car, I\'m driving','No chance'],['You snore, you know','I do not','You do']]};
const ANS=[     // the first that fits answers. f: what happens as well
  [/\b(kill|die|dead man|rob|hands up|give me your|drop your|idiot|stupid|noob|loser|fuck|shit|bitch|dumb)\b/i,['Careful what you say','Wow. Ok','Let\'s all stay calm','Say that again and we have a problem'],'rude'],
  [/\bfriendly\b.*\?|\bare (you|u) (friend|hostile|bandit)/i,['Yes, friendly. You?','Friendly, promise','As long as you are'],'wave'],
  [/\b(don'?t shoot|friendly|peace|ally|allies|trust|ikke skyt|snill|venn)\b/i,['Good. Us too','Same here. No trouble','Friendly is good'],'nod'],
  [/\b(follow|come with|join|team up|come here|come along|bli med|f[øo]lg|kom)\b/i,['Sure, we can walk with you for a bit','Ok, lead the way','Alright, a little while'],'follow'],
  [/\b(stop|wait|stay|leave|go away|vent|stopp|g[åa] bort)\b/i,['Ok, ok','Fine, we\'ll leave you to it'],'leave'],
  [/\b(food|hungry|eat|beans|mat|sulten)\b/i,null,'food'],[/\b(water|thirsty|drink|vann|t[øo]rst)\b/i,null,'water'],[/\b(bandage|medic|heal|hurt|bleeding|bandasje|hjelp meg)\b/i,null,'band'],[/\b(ammo|bullets?|rounds|mag|magazine|weapon|guns?)\b/i,['We hardly have enough ourselves, sorry','Try the police station. Or the army places, if you dare','Can\'t spare any'],''],
  [/\b(trade|sell|buy|coins?|trader|bytte)\b/i,['There\'s a trading post just south of Grimfield. They take coins','We don\'t trade, but the trading post south of town does'],''],
  [/\b(help|hjelp)\b/i,['What do you need? Food, water, a bandage?','We can walk with you for a while. Just say follow'],''],
  [/\b(bandits?|raiders?|danger|safe|hostile|careful|news|seen|anything)\b/i,null,'news'],
  [/\b(where.*(going|headed|off to)|going where|hvor skal)\b/i,null,'goal'],[/\b(where.*from|live|base|home|hvor)\b/i,['Here and there. We don\'t stay long anywhere','Nowhere with walls, sadly','We had a cabin. Not any more'],''],
  [/\b(who are you|your name|who r u|names?|hvem|heter)\b/i,null,'name'],[/\b(how are you|how'?s it|you ok|you alright|hvordan)\b/i,['Alive, so pretty good','Tired. You?','Better now that I see someone who isn\'t rotting'],''],
  [/\b(how many|are you alone|alone)\b/i,null,'many'],[/\b(thanks?|thx|ty|takk)\b/i,['No problem','Any time','Just pay it forward'],'nod'],[/\b(sorry|unnskyld|beklager|my bad)\b/i,['It\'s ok','Don\'t worry about it'],'calm'],
  [/\b(bye|later|see you|good luck|cya|ha det|hade)\b/i,['Bye! Stay safe','Good luck!','See you'],'bye'],[/\b(dance|party|dans)\b/i,['haha ok','Only because nobody is watching'],'dance'],[/\b(lol|haha|lmao|xd)\b/i,['haha','lol'],''],
  [/\b(hi|hey|hello|yo|sup|hallo|hei|heisann|halla|morning|evening)\b/i,['Hey!','Hi!','Hello there'],'wave'],[/\?/,['No idea, honestly','Good question','Not sure. Why?','Wish I knew'],''],[/./,['Yeah','Mhm','True','If you say so','I hear you'],'']];
const WGIFT={food:['beans','bar','cereal'],water:['water'],band:['band']};
function talkTo(w,z,id,s){                 // somebody near typed something
  const L=livingW(w),solo=L.length<2,p=everyone().find(q=>q.id===id);if(!p)return;
  if(w.mood==='foe'){if(!w.plead&&!w.fake&&!w.hurt&&/don'?t shoot|friendly|peace|please|sorry|surrender|ikke skyt|snill|v[æa]r s[åa] snill/i.test(s)){w.plead=1;if(Math.random()<.4){standDown(w);answer(w,z,'Hold fire! ... Fine. Walk away, and we do too',()=>leaveW(w,300));return}}answer(w,z,one(['Too late for talking','Nope','Should have thought of that before','Nice try']));return}
  if(w.go!=='follow'){w.go='meet';w.who=id;w.stop=g.t+80}w.talk=g.t;w.chatT=g.t+rand(14,24);
  const a=ANS.find(a=>a[0].test(s)),k=a[2];let t=a[1]?one(a[1]):'',f=null;
  if(solo)t=t.replace(/\bUs too\b/,'Me too').replace(/\bwe'll\b/g,'I\'ll').replace(/\b[Ww]e (can|hardly|don't|had|have)\b/g,(m,v)=>'I '+v).replace('ourselves','myself');
  if(k==='rude'){w.ang+=.5;f=()=>{if(w.ang>=2)anger(w,id)}}
  if(k==='nod'||k==='wave')f=()=>gestW(z,k==='nod'?'em_thumb':'em_wave');if(k==='calm')w.ang=0;
  if(k==='follow')f=()=>{w.go='follow';w.who=id;w.until=g.t+240;for(const q of L)doW(q,'')};if(k==='leave')f=()=>leaveW(w,240);if(k==='bye')f=()=>{gestW(z,'em_wave');leaveW(w,200)};if(k==='dance')f=()=>L.forEach((q,i)=>soonW(w,i*.5,q,null,()=>gestW(q,'em_dance')));
  if(WGIFT[k]){const n={food:'food',water:'water',band:'a bandage'}[k];if(w.fake){t='Sure. Come a bit closer and I\'ll give you some';w.turn=Math.min(w.turn,6)}else if(w.gift<2){w.gift++;t=one(['Here, take this','We can spare one. Here','Sure, I have some '+(k==='band'?'bandages':n)+' left. Here']);if(solo)t=t.replace('We can','I can');f=()=>{gestW(z,'give');const d=Math.hypot(p.x-z.x,p.z-z.z)||1;hostDrop({k:one(WGIFT[k]),n:1},z.x+(p.x-z.x)/d*.9,z.z+(p.z-z.z)/d*.9,z.y)}}else t='Sorry, that\'s all we could spare'}
  if(k==='name')t=solo?'I\'m '+whoIs(z.k).n:'I\'m '+whoIs(z.k).n+'. That\'s '+L.filter(q=>q!==z).map(q=>whoIs(q.k).n).join(' and ');
  if(k==='many')t=solo?'Just me':L.length===2?'Just the two of us':'There\'s '+L.length+' of us';
  if(k==='goal')t=w.goal?'Heading for '+w.goal:'Wherever there\'s food';
  if(k==='news'){const o=wander.find(q=>q!==w&&q.mood==='foe'&&q.mem.some(m=>!m.dead)),c=CAMPS.slice().sort((a,b)=>Math.hypot(a.x-z.x,a.z-z.z)-Math.hypot(b.x-z.x,b.z-z.z))[0],q=o&&placeAt(o.x,o.z,60);t=q&&Math.random()<.6?'There\'s a group around '+q.n+' that shoots first. Stay away':'The '+c.n.toLowerCase()+' is to the '+['south','southeast','east','northeast','north','northwest','west','southwest'][Math.round(Math.atan2(c.x-z.x,c.z-z.z)/(Math.PI/4))+8&7]+' of here. Bandits. Keep clear'}
  answer(w,z,t||'Hm?',f)}
function leaveW(w,cool){w.go='walk';w.who=null;w.coolTo=g.t+cool;w.path=[];w.rest=0;for(const z of livingW(w))if(z.gk||z.ju)doW(z,'')}
function standDown(w){w.mood='friend';w.fake=false;for(const z of livingW(w)){z.al=0;z.tg=null;z.m='post';z.tm=1;z.react=0}}
function anger(w,id,line,t=.9){if(w.mood==='foe')return;w.mood='foe';w.go='walk';w.q=[];w.hurt=1;w.seen=g.t;const L=livingW(w),p=everyone().find(q=>q.id===id);if(line!=='')sayW(w,one(L)||null,line||one(WS.angry));
  for(const z of L){doW(z,'');if(p){z.tg=id;z.al=14;z.lx=p.x;z.lz=p.z;z.react=t+Math.random()*.5}}}
// a player who types or makes a gesture near them
const nearW=(p,r)=>{let b=null,bd=r;for(const z of zeds.values())if(z.cp>=100&&z.st!==3){const d=Math.hypot(z.x-p.x,z.z-p.z);if(d<bd){bd=d;b=z}}return b};
function heardChat(id,s){const p=everyone().find(q=>q.id===id);if(!p||p.st===2||p.safe)return;const z=nearW(p,30),w=z&&wanderOf(z);if(w)talkTo(w,z,id,s)}
function sawEmote(p,id,k){const z=nearW(p,24),w=z&&wanderOf(z);if(!w||w.mood==='foe')return;if(w.go!=='follow'){w.go='meet';w.who=id;w.stop=g.t+70}w.talk=g.t;
  if(k==='em_come'){answer(w,z,one(['Ok, coming','Sure, lead the way']),()=>{w.go='follow';w.until=g.t+180});return}
  if(k==='em_point'){answer(w,z,one(['Where?','What is it?','I see it']));return}
  livingW(w).forEach((q,i)=>soonW(w,.7+i*.6+Math.random()*.5,q,null,()=>gestW(q,k==='em_thumb'?'em_thumb':k)));if(k!=='em_wave'&&Math.random()<.5)answer(w,z,one(WS.cheer))}

// ---- a group's mind, four times a second ----
const emoSeen=new Map();
function simWander(dt,pl,up){
  for(const w of wander)for(let i=0;i<w.q.length;i++){const q=w.q[i];if(g.t<q.at)continue;w.q.splice(i--,1);const z=zeds.get(q.i);if(!z||z.st===3)continue;if(q.s)sayW(w,z,q.s);q.f?.()}
  if((wanT-=dt)>0)return;const st=.25-wanT;wanT=.25;
  for(let i=wander.length;i<WN;i++)newWander(i,pl);
  const all=[[net.id,me],...mates];for(const[id,p]of all){const n=p.gn||0,o=emoSeen.get(id);if(o!==undefined&&o!==n&&p.gk?.startsWith('em_')&&!p.st)sawEmote(p,id,p.gk);emoSeen.set(id,n)}
  wander.forEach((w,i)=>{
    if(w.mem.every(m=>m.dead)){if(!w.back)w.back=g.t+rand(700,1100);else if(g.t>w.back)newWander(i,pl);return}
    for(const m of w.mem){const z=zeds.get(m.z);if(z&&z.st!==3){m.hp=z.hp;if(!z.al&&z.hp<100&&!z.hurtT)z.hp=Math.min(100,z.hp+st*.5)}else m.z=0}
    const L=livingW(w),d=nearD(pl,w.x,w.z);
    // ---- put them into the world, one at a time
    const miss=w.mem.findIndex(m=>!m.dead&&!m.z);if(miss>=0&&(L.length?nearD(pl,L[0].x,L[0].z)<WFAR-15:d<WFAR-15)){const x=L[0]?.x??w.x,z=L[0]?.z??w.z,fd=nearD(pl,x,z);if(w.part||fd>75||fd>16&&!pl.some(p=>Math.hypot(p.x-x,p.z-z)<80&&inView(p,x,z))){wanderIn(w,i,miss,x,z);w.part=w.mem.some(m=>!m.dead&&!m.z)}}
    if(!L.length){w.go='walk';w.q=[];if(w.rest>g.t)return;if(!w.path.length){if(w.goal)w.rest=g.t+rand(30,70);w.goal='';pickGoal(w,pl);return}
      const[X,Z]=w.path[0],D=Math.hypot(X-w.x,Z-w.z),s=2.3*st;if(D<=s)w.path.shift(),w.x=X,w.z=Z;else w.x+=(X-w.x)/D*s,w.z+=(Z-w.z)/D*s;return}
    const A=L[0],solo=L.length<2,fight=L.some(z=>z.al>0);
    if(!fight){w.x=A.x;w.z=A.z}
    if(w.mood==='foe'){const s=L.find(z=>z.sees);if(s&&g.t-w.seen>40){const id=s.tg;if(!w.hurt)sayW(w,s,one(solo?WS.foe1:WS.foe));w.seen=g.t}else if(fight)w.seen=Math.max(w.seen,g.t-20);
      for(const[id,p]of all){const k='dn'+id;if(p.st===1&&!w[k]&&L.some(z=>Math.hypot(z.x-p.x,z.z-p.z)<50&&z.tg===id)){w[k]=1;soonW(w,1.2,one(L),one(WS.got));if(L[1])soonW(w,2.4,L[1],null,()=>gestW(L[1],'em_cheer'))}else if(!p.st)w[k]=0}
      if(!fight)w.hurt=0;walkW(w,L,pl);return}
    // ---- friendly, or acting friendly
    if(w.ang&&g.t-w.angAt>60)w.ang=0;
    let q=null,qd=26;for(const p of up)if(!(p.car>=0&&p.v>2)){const e=Math.hypot(p.x-A.x,p.z-A.z);if(e<qd&&(w.go!=='walk'||sight(A.x,A.y+1.6,A.z,p.x,p.y+eyeH(p),p.z))){qd=e;q=p}}
    const danger=L.some(z=>[...zeds.values()].some(o=>o.st!==3&&o.cp!==z.cp&&Math.hypot(o.x-z.x,o.z-z.z)<15));
    for(const[id,p]of all){if(p.st||!p.act||WEP[p.w].melee)continue;const z=L.find(z=>{const a=Math.atan2(z.x-p.x,z.z-p.z);return Math.hypot(z.x-p.x,z.z-p.z)<13&&Math.cos(a-(p.tf??p.face))>.985});if(z&&!danger){w.aimT=(w.aimT||0)+st;if(w.aimT>1.3&&!(w.aimSaid>g.t)){w.aimSaid=g.t+25;w.aimT=0;sayW(w,z,one(WS.aim))}}}
    if(q&&w.go==='walk'&&!danger&&(w.coolTo<g.t||w.who===q.id)){w.go='meet';w.who=q.id;w.talk=g.t;w.stop=g.t+rand(60,90);w.chatT=g.t+rand(9,15);const z=L[Math.random()*L.length|0];soonW(w,.4,z,one(solo?WS.hi1:WS.hi),()=>gestW(z,'em_wave'));L.forEach((o,i)=>o!==z&&Math.random()<.7&&soonW(w,1+i*.6,o,null,()=>gestW(o,'em_wave')))}
    const p=up.find(p=>p.id===w.who),pd=p?Math.hypot(p.x-A.x,p.z-A.z):99;
    if(w.fake&&(w.go==='meet'||w.go==='follow')&&pd<15&&!danger&&(w.turn-=st)<0){const z=one(L);w.fake=false;sayW(w,z,one(solo?WS.turn1:WS.turn));anger(w,w.who,'',1.5);return}
    if(w.go==='meet'){if(w.fake)w.stop=Math.max(w.stop,g.t+5);
      if(pd>34||g.t>w.stop&&g.t-w.talk>20){if(pd<34){const z=one(L);soonW(w,.1,z,one(solo?WS.bye1:WS.bye),()=>gestW(z,'em_wave'))}w.go='walk';w.coolTo=g.t+240;w.who=null;w.path=[]}
      else if(g.t>w.chatT&&!danger&&pd<18){w.chatT=g.t+rand(12,22);const z=one(L),r=Math.random();if(r<.62)sayW(w,z,one(w.fake?Math.random()<.65?WS.fish:WS.small:Math.random()<.12?WS.fish:WS.small));else doW(z,one(['eat','drink','smoke','map']))}}
    else if(w.go==='follow'){if(!p||pd>60||g.t>w.until){if(p&&pd<60)soonW(w,.1,A,one(solo?WS.bye1:WS.bye),()=>gestW(A,'em_wave'));w.go='walk';w.coolTo=g.t+300;w.who=null;w.path=[]}else if(g.t>w.chatT){w.chatT=g.t+rand(30,50);sayW(w,one(L),one(w.fake?WS.fish:WS.small))}}
    else walkW(w,L,pl)})}
// where the group is heading. At a place they rest: sit, eat, look at the map, talk
function walkW(w,L,pl){
  if(w.rest>g.t){if(g.t>(w.restT||0)&&!L.some(z=>z.al)){w.restT=g.t+rand(5,10);const z=one(L),r=Math.random();
      if(r<.3&&L.length>1){const a=one(WS.idle);a.forEach((s,i)=>soonW(w,i*2.4,L[(L.indexOf(z)+i)%L.length],s))}else if(r<.5)gestW(z,'em_sit');else if(r<.56)gestW(z,'em_dance');else doW(z,one(['eat','drink','map','smoke']))}return}
  const A=L[0];if(w.path.length){const[X,Z]=w.path[0];if(Math.hypot(X-A.x,Z-A.z)<2.2){w.path.shift();w.stuck=0}else if(!L.some(z=>z.al)&&A.st<2&&(w.stuck+=.25)>16){w.path.shift();w.stuck=0;A.path=null}
    if(!w.path.length){w.rest=g.t+rand(25,55);w.restT=g.t+2;for(const z of L)z.spot=null}}
  else pickGoal(w,pl)}

// ---- one of them ----
function calmW(z,T,w,dt){
  const L=livingW(w),A=L[0],n=L.indexOf(z),p=w.who!==null&&everyone().find(q=>q.id===w.who),now=performance.now();if(z.m!=='post'){z.m='post';z.path=null}z.st=0;
  const face=a=>z.yaw=turn(z.yaw,a,dt*5),to=(x,y,v,r)=>{const d=Math.hypot(x-z.x,y-z.z);if(d<r){z.mv=0;return true}if(d<r+1.1&&!z.mv)return true;if(z.gt>g.t&&w.go!=='follow')return true;      // finishes the wave first
    z.mv=1;if(z.gk||z.ju>now)doW(z,'');z.st=1;walkTo(z,x,y,v,dt);return false};
  if(w.go==='meet'&&p){const a=Math.atan2(p.x-z.x,p.z-z.z),d=Math.hypot(p.x-z.x,p.z-z.z);const s=(n-(L.length-1)/2)*1.5,b=Math.atan2(w.x-p.x,w.z-p.z);
    if(n&&L.length>1){if(to(A.x+Math.cos(b)*s*(n%2?1:-1)+Math.sin(b)*.6,A.z-Math.sin(b)*s*(n%2?1:-1)+Math.cos(b)*.6,T.idle*1.3,.9))face(a)}else if(d<1.3)face(a);else if(d>9&&d<26&&z.gk!=='em_sit')to(p.x,p.z,T.idle*1.2,7)&&face(a);else face(a);return}
  if(w.go==='follow'&&p){const b=(p.face??p.tf??(p.id===net.id?me.face:mates.get(p.id)?.face)??0)+Math.PI+(n-(L.length-1)/2)*.75,d=Math.hypot(p.x-z.x,p.z-z.z);if(to(p.x+Math.sin(b)*3.2,p.z+Math.cos(b)*3.2,d>14?6.2:d>7?4.8:2.6,1.2))face(z.look=(z.look??z.yaw)+Math.sin(g.t*.6+z.id)*dt*.4);return}
  if(w.rest>g.t){if(!z.spot){z.spot=[z.x,z.z];for(let k=0;k<12;k++){const a=n/L.length*6.28+rand(-.3,.3),x=A.x+Math.sin(a)*1.7,y=A.z+Math.cos(a)*1.7;if(n&&inFree(x,y)){z.spot=[x,y];break}}z.cx=A.x;z.cz=A.z;if(!n)z.spot=[z.x,z.z]}
    if(to(z.spot[0],z.spot[1],T.idle*1.2,.5))face(L.length>1?n?Math.atan2(A.x-z.x,A.z-z.z):Math.atan2(L[1].x-z.x,L[1].z-z.z):z.yaw+Math.sin(g.t*.5)*.3);return}
  if(!w.path.length)return;const[X,Z]=w.path[0];
  if(!n){const slow=L.some(q=>Math.hypot(q.x-z.x,q.z-z.z)>9);to(X,Z,slow?1.2:2.3,.5);return}
  const a=Math.atan2(X-A.x,Z-A.z),o=n%2?-1:1,x=A.x-Math.sin(a)*(1+n*.9)+Math.cos(a)*o*.9,y=A.z-Math.cos(a)*(1+n*.9)-Math.sin(a)*o*.9,d=Math.hypot(x-z.x,y-z.z);to(x,y,d>7?4.8:d>2.5?3.1:2.3,.6)}
// someone with a bat, an axe or a machete: runs up and swings
function meleeW(z,T,w,dt,up){
  let b=null,bd=z.al?45:nightK>.5?16:28,zi=0;if((z.lk=(z.lk||0)-dt)<0){z.lk=.25;z.sees=false;for(const p of up){const d=Math.hypot(p.x-z.x,p.z-z.z);if(d<bd*(z.al?1:seenK(p)*(p.cr?.55:1))&&sight(z.x,z.y+1.6,z.z,p.x,p.y+eyeH(p),p.z)){bd=d;b=p}}
    if(b){if(!z.al)z.react=.8;z.sees=true;z.al=9;z.tg=b.id;z.lx=b.x;z.lz=b.z;for(const o of mates_(z))if(!o.al){o.al=9;o.tg=b.id;o.lx=b.x;o.lz=b.z;o.react=.9}}}
  const p=z.al>0?up.find(q=>q.id===z.tg):null;let t=null;
  if(p){if(z.sees){z.lx=p.x;z.lz=p.z}t=z.sees?p:{x:z.lx??p.x,y:z.y,z:z.lz??p.z,gone:1}}else z.al=0;
  let dd=p?3.5:w.go==='follow'||w.mood==='foe'?10:8;for(const o of zeds.values())if(o.st!==3&&foeW(z,o)&&Math.abs(o.y-z.y)<1.5){const d=Math.hypot(o.x-z.x,o.z-z.z);if(d<dd&&(d<2||sight(z.x,z.y+1.45,z.z,o.x,o.y+1.2,o.z))){dd=d;t=o;zi=o.id}}
  if(!t)return false;if(z.react>0){z.react-=dt;z.st=4;z.yaw=turn(z.yaw,Math.atan2(t.x-z.x,t.z-z.z),dt*8);return true}
  const d=Math.hypot(t.x-z.x,t.z-z.z);z.cdw=(z.cdw||0)-dt;if(z.gk||z.ju>performance.now())doW(z,'');
  if(t.gone&&d<1.5){z.al=Math.min(z.al,2);z.st=4;z.yaw+=Math.sin(g.t*2)*dt*2;return true}
  if(!t.gone&&d<1.75){z.st=4;z.yaw=turn(z.yaw,Math.atan2(t.x-z.x,t.z-z.z),dt*10);if(z.cdw<0&&!z.stg&&!(p&&!zi&&p.car>=0)){z.cdw=zi?.8:1.15+Math.random()*.5;weEvent(zi?{k:'wml',i:z.id,zi}:{k:'wml',i:z.id,to:p.id})}return true}
  z.st=1;walkTo(z,t.x,t.z,z.cdw>.5?T.v*.5:zi&&!p?3.4:T.v*(z.hp<35?.8:1),dt);return true}
// who shoots at whom: the dead always, and bandits and these groups at each other. Friendly groups leave other survivors alone
const foeW=(z,o)=>{if(!TYPES[o.t].gun)return true;if(z.cp===o.cp)return false;const a=z.cp>=100,b=o.cp>=100;if(!a&&!b)return false;if(a&&b)return wanderOf(z)?.mood==='foe'&&!wanderOf(o)?.fake||wanderOf(o)?.mood==='foe'&&!wanderOf(z)?.fake;return true};
function simPerson(z,T,dt,up){const w=wanderOf(z);if(!w){zeds.delete(z.id);return}
  if(z.shot&&w.mood==='friend'){z.shot=0;const id=z.tg;z.tg=null;z.al=0;if(up.some(p=>p.id===id)){if(g.t-w.angAt>.8||z.hp<45){w.ang++;w.angAt=g.t;if(w.ang>=2||z.hp<45)anger(w,id);else sayW(w,z,one(WS.warn))}}}
  const list=w.mood==='foe'?up:[];if(w.mood!=='foe'){z.tg=null;z.al=0}
  if(!T.hand)return simBandit(z,T,dt,list);
  z.kx*=Math.exp(-7*dt);z.kz*=Math.exp(-7*dt);z.x+=z.kx*dt*.4;z.z+=z.kz*dt*.4;z.stg=Math.max(0,z.stg-dt);z.v=0;z.al=Math.max(0,(z.al||0)-dt);z.shot=0;
  if(!isDown(z)&&!meleeW(z,T,w,dt,list))calmW(z,T,w,dt);z.y=standAt(z.x,z.z,z.y)}
function wanderDied(z){const w=wanderOf(z),m=w?.mem[z.slot];if(!m||m.dead)return;m.dead=1;m.z=0;const L=livingW(w),n=whoIs(z.k).n,by=everyone().some(p=>p.id===z.tg);if(!L.length)return;
  if(by&&w.mood==='friend')anger(w,z.tg,one(WS.killed(n)),.5);else soonW(w,.8,one(L),by?one([n+' is down!','They got '+n+'!']):one(['No, '+n+'!',n+'! Damn it']))}
function wanderLoot(z){const L=[],q=Math.random,T=TYPES[z.t],add=(k,n,p=1)=>{if(q()<p)L.push(ITEMS[k].w?{k,n:1,mag:0}:ITEMS[k].mg?{k,n:1,r:q()*ITEMS[k].mcap*.6|0}:{k,n})};
  add(['beans','bar','cereal','soup'][q()*4|0],1,.7);add('water',1,.6);add('band',1,.5);add('coin',3+(q()*12|0),.5);add(WPK[T.w],1,T.hand?.6:.15);if(!T.hand){add(AMK[T.w],T.w===1||T.w===3?5+(q()*9|0):2+(q()*4|0),.8);if(ITEMS['mag'+T.w])add('mag'+T.w,1,.25)}return viceLoot(L,1)}
// their names, like anyone else's
function wanderTags(now){for(const z of zeds.values()){if(!TYPES[z.t].own||z.st===3)continue;const d=Math.hypot(z.x-me.x,z.z-me.z);if(d>30)continue;if(!(z.visT>now)){z.visT=now+300;const c=cam.position;z.vis=sight(c.x,c.y,c.z,z.x,z.y+1.6,z.z)}if(z.vis)tag('w'+z.id,z.x,z.y+(z.gk==='em_sit'&&z.v<.1?1.4:2.15),z.z,whoIs(z.k).n,'#fff')}}
setTimeout(()=>Object.defineProperty(Object.assign(GF,{newWander,whoIs,wanderModel,wayN,wayE,wayTo,talkTo,heardChat,packWander,okWander,loadWander,livingW,anger,W0,gestAs:gestW,doAs:doW,sayAs:(z,s)=>sayW(wanderOf(z),z,s)}),'wander',{get:()=>wander}),0);
