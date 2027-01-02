// ---------- the quest "Shelter Nine": clues, the radio dial, the signal finder, the strongbox, spoken tapes and calls, the notebook (O) ----------
// What the group knows is one set of ids, hm.sy. The host adds to it, homeMsg() sends it, snapshot() saves it. So everybody has everything,
// also those who join later, and nothing can be lost or sold. Words: storytext.js. Voices: questdata.js and quest/say.bin. Jonas: jonas.js.
BOXN.hidden='hidden box';
FIND.hidden=[['coin',45,2.2],['am9',24,1.4],['shell',12,1.3],['am5',40,1.3],['am7',14,1.1],['band',3,1.6],['pills',2,.8],['silencer',1,.6],['scope',1,.7],['light',1,.6],['bag3',1,.7],['hunt',1,.4],['machete',1,.5],['beansh',2,.6]];
hm.sy=new Set();
const CLUE={};for(const[id,ch,kind,x,z,h,ry,n,at,t]of CLUES)CLUE[id]={id,ch,kind,x,z,h,ry,n,at,t:t||QREC[id]?.t||STEPS[id]?.[2],rec:!!QREC[id]};
const STORYID=new Set([...Object.keys(CLUE),'call',...Object.keys(STEPS),...STASH.map(s=>'x_'+s[0])]),RDID=new Set([...STORYID,'sw','sf','jon','nb']);      // RDID: what somebody can have in their hands
const okStory=a=>[...new Set(Array.isArray(a)?a.slice(0,120).filter(i=>typeof i==='string'&&STORYID.has(i)):[])];
const knows=id=>hm.sy.has(id),linesN=()=>TOWERS3.filter(t=>knows(t.id)).length;
// which mission: 0 nobody has a home yet, 1 to 4, 5 after the case
const chapter=()=>!knows('call')?hm.h?1:0:knows('jsafe')?knows('case')?!knows('gpower')?5:!knows('dsig')?6:!knows('tkey')?7:knows('cure')?9:8:4:knows('tape2')?3:knows('tape1')&&knows('finder')?2:1;
// reading, or holding something that needs both hands: F and the wheel do nothing else then
const rdBusy=()=>!!me.rd&&!handsFull()&&CLUE[me.rd]?.kind!=='tape';
// second half of the quest: only the host adds these, each after the one named here (quest2.js, tom.js)
const PRE9={gcall:'case',gfuel:'gcall',gwarm:'gfuel',gpower:'gwarm',dsig:'gpower',okill:'call',tkey:'okill',nopen:'tkey',cure:'nopen',m1:'cure',m2:'cure',m3:'cure',m4:'cure',m5:'cure',m6:'cure'};
const LEVER={x:401.28,z:579.9,ry:-Math.PI/2};

// ---- sounds ----
Object.assign(SFX,{
  static:[{len:1.6},(q,t,v=1)=>{nz(q,t,.1*v,1.5,1700,{q:.9,a:.05});crackle(q,t,.13*v,16,2600,1.4);os(q,t+.02,.05*v,.07,1250);for(let i=0;i<5;i++)nz(q,t+.15+i*.24+Math.random()*.06,.07*v,.16,rand(600,1300),{q:5,a:.03})}],
  homestatic:[{ref:3,max:26,len:1.3},(q,t)=>{nz(q,t,.22,1.2,1700,{q:.9,a:.05});crackle(q,t,.3,14,2600,1.1);for(let i=0;i<4;i++)nz(q,t+.2+i*.24,.2,.15,rand(600,1200),{q:6,a:.03})}],
  tapego:[{ref:2,max:14,len:.5},(q,t)=>{click(q,t,.4,1500);click(q,t+.05,.25,900);nz(q,t+.08,.05,.4,3000,{a:.05})}],
  sonar:[{len:.4},(q,t,k=1)=>{os(q,t,.05+.3*k,.16,760+240*k);nz(q,t,.05*(1-k),.14,2200,{q:1})}],
  tapetalk:[{ref:3,max:22,len:1.7},(q,t)=>{nz(q,t,.05,1.6,4200,{q:.5,a:.1});for(let i=0;i<7;i++)nz(q,t+.05+i*.2+Math.random()*.06,.13,.14,rand(450,1100),{q:6,a:.03})}],
  page:[{ref:2,max:12,len:.35},(q,t)=>{nz(q,t,.2,.2,1800,{to:4600,q:.8,a:.05});crackle(q,t+.05,.07,7,3800,.18)}],
  pen:[{len:.5},(q,t)=>{for(let i=0;i<4;i++)nz(q,t+i*.1,.07,.07,3600,{to:5200,q:1.5,a:.02})}],
  steellid:[{ref:3,max:30,len:.9},(q,t)=>{click(q,t,.4,1200);os(q,t+.08,.1,.5,210,{to:330,type:'sawtooth',lp:1300,a:.15});os(q,t+.6,.5,.16,130,{to:60});nz(q,t+.6,.3,.1,900)}],
  denied:[{ref:2,max:12,len:.5},(q,t)=>{os(q,t,.14,.13,320,{type:'square',lp:1400});os(q,t+.18,.14,.2,240,{type:'square',lp:1400})}]});

// ---- models ----
const STM=(f)=>{const b=new Build();f(b);const m=new THREE.Mesh(b.geo(),MAT);m.castShadow=m.receiveShadow=true;return m};
const scrawl=(b,w,h,n,y=.003)=>{for(let i=0;i<n;i++)b.box(-w*.06+(hash(i,n)-.5)*.01,y,-h*.38+i*h*.76/n,w*(.62+hash(n,i)*.22),.001,.005,'#4a4a52')};
PROPS.paper=()=>{const b=new Build().box(0,0,0,.21,.002,.29,'#e2dcc8');scrawl(b,.21,.29,13);b.box(.07,.002,.12,.05,.001,.02,'#a8382a');return b};
const bookProp=(cov,spine)=>()=>{const b=new Build();for(const s of[-1,1]){b.box(s*.083,-.006,0,.17,.006,.235,cov);b.box(s*.08,0,0,.155,.01,.22,'#e6dfca');for(let i=0;i<9;i++)b.box(s*.078,.006,-.085+i*.02,.115*(.6+hash(i,s+2)*.4),.001,.003,'#4a4a52')}b.box(0,.001,0,.012,.012,.235,spine);return b};PROPS.nbook=bookProp('#5a2f26','#4a261f');PROPS.lbook=bookProp('#24407a','#1c3260');
// the signal finder: an antenna with five rods on a pistol grip, and a box with a lamp
PROPS.finder=()=>{const b=new Build();b.box(0,0,.16,.018,.018,.66,'#b9bec0');for(let i=0;i<5;i++)b.box(0,0,-.1+i*.14,.46-i*.055,.01,.01,'#c9cfd0');b.box(0,-.075,-.1,.03,.13,.045,'#22272a',0,-.2);b.box(0,-.02,-.02,.07,.06,.12,'#c9a13a');b.box(0,.013,-.03,.04,.006,.06,'#1b2022');b.cyl(.02,.014,.02,.007,.007,.01,'#e05038',6);return b};
function clueModel(c){const g=new THREE.Group(),k=c.kind;g.u={};
  if(k==='note')g.add(STM(b=>{b.box(.012,.003,.01,.21,.004,.29,'#cfc8b2',.14);b.M=mat4(0,.007,0,1,1,1);b.box(0,0,0,.21,.002,.29,'#ebe5d2');scrawl(b,.21,.29,13);b.M=null;b.box(.06,.012,-.12,.022,.006,.05,'#8d9490')}));
  if(k==='log'){g.add(STM(b=>{b.box(0,.008,0,.24,.016,.32,'#3f4a5a');b.box(.004,.026,0,.222,.022,.3,'#e6dfca');b.M=mat4(.004,.0375,0,1,1,1);scrawl(b,.21,.29,12,.001);b.M=null}));const h=g.u.cover=new THREE.Group();h.position.set(-.12,.04,0);h.add(STM(b=>{b.box(.12,.004,0,.24,.008,.32,'#4b586b');b.box(.12,.0085,-.05,.13,.002,.07,'#d9d2bc');b.box(.12,-.0005,0,.215,.001,.29,'#d9d2bc')}));g.add(h)}
  if(k==='tape'){g.add(STM(b=>{b.bev(0,.035,0,.27,.07,.19,'#33383a');b.box(0,.0705,-.025,.2,.003,.1,'#22272a');b.box(0,.0725,-.025,.17,.002,.075,'#8b8f86');b.box(.105,.0725,.055,.03,.004,.03,'#1b1d1e');for(let i=0;i<5;i++)b.box(-.1,.0725,.04+i*.009,.04,.003,.004,'#5a6064');b.box(0,.05,-.105,.2,.018,.02,'#55595a')}));
    g.u.reels=[-1,1].map(s=>{const m=STM(b=>{b.cyl(0,0,0,.026,.026,.004,'#4b3a2c',14);b.cyl(0,.003,0,.011,.011,.004,'#e6e4da',8);for(let i=0;i<3;i++)b.box(Math.sin(i*2.1)*.016,.003,Math.cos(i*2.1)*.016,.004,.003,.014,'#e6e4da',i*2.1)});m.position.set(s*.045,.076,-.025);g.add(m);return m});
    const q=g.u.key=STM(b=>b.box(0,0,0,.032,.014,.02,'#b8392a'));q.position.set(-.02,.078,.06);g.add(q)}
  if(k==='finder'){const m=STM(b=>{});m.geometry=PROPS.finder().geo();m.position.y=.14;m.rotation.z=.06;g.add(m)}
  return g}
for(const c of Object.values(CLUE)){c.m=clueModel(c);c.m.visible=false;c.a=0;scene.add(c.m);c.y=height(c.x,c.z)+(c.h??floorAt(c.x,c.z)-height(c.x,c.z));c.m.position.set(c.x,c.y,c.z);c.m.rotation.y=c.ry}
// the lever at the power station, the steel door of the shelter with its key pad and its light, the hut by the mast
const leverM=new THREE.Group();leverM.add(STM(b=>{b.box(0,0,0,.62,.8,.16,'#5d686c');b.box(0,0,.083,.54,.72,.008,'#48535a');b.box(0,.05,.09,.06,.42,.01,'#1b1f22');b.box(0,-.3,.09,.44,.07,.006,'#c9a13a');for(const s of[-1,1])b.box(s*.2,.05,.09,.05,.3,.006,'#c9c3ae');}));const levH=new THREE.Group();levH.position.set(0,.05,.1);levH.rotation.x=-.85;levH.add(STM(b=>{b.box(0,.02,.1,.05,.05,.2,'#8d9490');b.cyl(0,.02,.21,.03,.03,.26,'#b8392a',10,1,0,Math.PI/2)}));leverM.add(levH);leverM.position.set(LEVER.x,height(LEVER.x,LEVER.z)+1.4,LEVER.z);leverM.rotation.y=LEVER.ry;scene.add(leverM);
{const s=signText('QUARRY LINE',.5,.07,'#c9a13a','#26201a');s.position.set(0,-.3,.095);leverM.add(s)}
const glowM=(w,h,d,c)=>new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:lin(c)}));
const levL=glowM(.05,.05,.02,'#8a2a20');levL.position.set(.2,.29,.09);leverM.add(levL);
const bunkD=new THREE.Group(),BD=BUNK.door;bunkD.add(STM(b=>{b.box(0,1.26,0,2.14,2.5,.1,'#5f6a66');for(const s of[-1,1]){b.box(0,1.26,s*.055,1.9,2.26,.02,'#6c7873');for(const y of[.35,2.17])b.box(0,y,s*.072,1.8,.12,.02,'#4b5552');for(const x of[-.85,.85])b.box(x,1.26,s*.072,.12,1.8,.02,'#4b5552')}b.cyl(0,1.26,.1,.2,.2,.05,'#4b5552',14,1,Math.PI/2);for(let i=0;i<3;i++)b.box(0,1.26,.13,.36,.035,.03,'#8d9490',0,0,i*Math.PI/3)}));
bunkD.position.set(BD.x,0,BD.z);scene.add(bunkD);BD.sol={x0:BD.x-1.07,x1:BD.x+1.07,z0:BD.z-.09,z1:BD.z+.09,y0:0,y1:2.6};solid(BD.sol);
const readM=new THREE.Group(),READ={x:BD.x+1.45,z:-699.28};readM.add(STM(b=>{b.box(0,0,0,.2,.3,.08,'#33383a');for(let i=0;i<9;i++)b.box((i%3-1)*.045,.0-(i/3|0)*.045,.043,.032,.032,.008,'#8d9490');b.cyl(0,-.135,.042,.018,.018,.008,'#15191a',8,1,Math.PI/2)}));readM.position.set(READ.x,1.35,READ.z);scene.add(readM);
{const l=glowM(.12,.035,.01,'#2a1512');l.position.set(0,.1,.043);readM.add(l)}
const doorL=new THREE.Group();doorL.add(STM(b=>{b.box(0,0,0,.34,.1,.16,'#4b5552')}));{const l=glowM(.26,.05,.1,'#ffe2a0');l.position.set(0,-.05,.02);doorL.add(l)}doorL.position.set(BD.x,2.86,-699.22);scene.add(doorL);
for(const[x,y,z]of BUNK.lamps){const m=glowM(1.24,.04,.1,'#3c4040');m.position.set(x,y,z);scene.add(m);tubes.push({x,y,z,w:1.24,h:.04,d:.1,m,k:tubeKey(x,y,z)})}tubes.forEach(t=>tubeBy.set(t.k,t));
const hutD=new THREE.Group();hutD.add(STM(b=>{b.box(.48,1.04,0,.95,2.06,.055,'#4b5240');for(const s of[-1,1])for(const y of[.3,1.04,1.78])b.box(.48,y,s*.032,.87,.1,.012,'#3c4233');for(const s of[-1,1])b.cyl(.85,1,s*.06,.03,.03,.05,'#b9953f',9,1,Math.PI/2)}));hutD.position.set(76.02,HUT.y,HUT.z0);hutD.rotation.y=-1.75;scene.add(hutD);      // it stands open

// ---- the strongbox at the raiders' camp, and what lies in it ----
const[SX,SZ,SR]=SBOX,sboxM=new THREE.Group(),sboxL=new THREE.Group(),caseM=new THREE.Group();let sboxA=0;
sboxM.add(STM(b=>{const c='#4a5548',d='#2b302c';b.box(0,.03,0,.76,.06,.46,d);for(const s of[-1,1]){b.box(s*.37,.22,0,.03,.34,.46,c);b.box(0,.22,s*.215,.72,.34,.03,c);b.box(s*.37,.22,.22,.06,.36,.05,d);b.box(s*.37,.22,-.22,.06,.36,.05,d);b.box(s*.4,.26,0,.02,.03,.16,'#8d9490')}b.box(0,.3,.236,.13,.12,.015,'#8d9490');b.cyl(0,.3,.245,.014,.014,.01,'#15191a',8,1,Math.PI/2)}),sboxL);
sboxL.position.set(0,.4,-.225);sboxL.add(STM(b=>{b.box(0,.03,.225,.78,.06,.48,'#525e50');b.box(0,.064,.225,.66,.01,.36,'#4a5548');b.box(0,-.02,.455,.12,.1,.02,'#8d9490')}));
{const s=signText('OURS. HANDS OFF',.44,.09,'#525e50','#d9d2bc');s.rotation.x=-Math.PI/2;s.position.set(0,.071,.24);sboxL.add(s)}
caseM.add(STM(b=>{b.bev(0,.07,0,.52,.13,.34,'#9aa3a5');b.box(0,.07,0,.53,.012,.35,'#5d6668');b.box(0,.07,.18,.14,.03,.03,'#33383a');for(const s of[-1,1])b.box(s*.17,.075,.176,.05,.05,.012,'#c9cfd0');for(let i=0;i<3;i++)b.box(0,.137,.0-.03*i+.03,.13-i*.036,.003,.026,'#2f6a4a');b.box(0,.137,.07,.018,.003,.05,'#2f6a4a')}));caseM.position.y=.06;sboxM.add(caseM);
sboxM.position.set(SX,height(SX,SZ),SZ);sboxM.rotation.y=SR;scene.add(sboxM);

// ---- what the group knows ----
function canDo(id){if(!STORYID.has(id)||knows(id))return false;if(id==='call')return!!hm.h;if(id[1]==='_')return true;if(!knows('call'))return false;if(PRE9[id])return knows(PRE9[id]);
  if(/^b\d$/.test(id))return knows('finder');if(id==='jfound')return knows('tape2');if(id==='jsafe')return knows('jfound');if(id==='ckey')return knows('tape2')&&!knows('case');if(id==='case')return knows('tape2');return true}
// the host hears {k:'sty',id}. What Jonas does is never asked for like this, the host sees it happen (jonas.js)
function hostStory(e){const id=String(e.id||'');if(id[0]!=='j'&&!PRE9[id]&&canDo(id))addStory(id)}
function addStory(id){if(!canDo(id))return;hm.sy.add(id);homeT=0;if(id==='jsafe'&&!knows('case'))fillRaiders();onStory(id);tellNew()}
// mission 4 needs somebody in the camp, also when it was emptied yesterday
const RAID=1;
function fillRaiders(){const c=camps[RAID];if(c.dead.length<2)return;if(everyone().some(p=>Math.hypot(p.x-c.x,p.z-c.z)<120)){c.dead=[];c.at=g.t+240;return}Object.assign(c,{dead:[],at:0,out:false});for(const z of[...zeds.values()])if(z.cp===RAID&&z.st!==3)zeds.delete(z.id)}
// one of them has the key. It is found on the last one, or on the first who was nobody's idea of a leader
function storyKill(z){if(z.cp!==RAID||!knows('tape2')||knows('ckey')||knows('case'))return;const c=camps[RAID];if(z.slot===c.who.length-1||c.dead.length>=c.who.length)addStory('ckey')}
function takeStory(e,quiet){const L=okStory(e.sy),fresh_=L.filter(i=>!hm.sy.has(i));hm.sy=new Set(L);if(quiet)storySeen();else if(fresh_.length){for(const i of fresh_)onStory(i);tellNew()}}
const storyPack=()=>({sy:[...hm.sy]});
function loadStory(L){hm.sy=new Set(okStory(L));storySeen()}
// what happens for everybody when something new is known
function onStory(id){const c=CLUE[id];if(endK){endK='';endT=0}if(c){log(id==='finder'?'You have the signal finder. Take it up a tower':(c.ch?'In the notebook: ':'Somebody hid something: ')+c.n);sfx('pen')}
  else if(PRE9[id])new9(id);
  else if(id[0]==='b'){sfx('pen');const n=linesN();log(n===1?'The line is on the map. A second one will cross it':n===2?'Two lines cross on the map. The truck is there somewhere':'Three lines on the map. Now it is almost exact')}
  else if(id==='ckey'){sfx('pen');log('You have the key to the strongbox')}else if(id==='case'){sfx('steellid',SX,1,SZ);log('You have Tess’s case')}
  else if(id==='jsafe'){endK=id;endT=performance.now()+7000;jobDoneSnd()}else if(id[1]==='_')log('You found what was hidden');if(nbOn)drawBook();mapDraw=0}
let endK='';const endWords=()=>END9[endK]||(endK==='jsafe'?['Jonas is safe','He stays at the trading post. Go to him when you are hurt.']:['The valley heard you','Help is on the way. Grimfield is yours: play on as long as you like.']);

// ---- voices. Calls come out of everybody's radio, tapes out of the recorder. The words stand on the screen, also when the sound can't be loaded ----
// sayNow = {id, r: QREC[id], c: the recorder or null, t: seconds into it, src}. What is next waits in `say`
const CALLS=[['call',()=>knows('call')],['j1',()=>knows('jsafe')&&!knows('case')],['j2',()=>knows('jsafe')&&knows('case')],
  ['j3',()=>knows('gcall')],['j4',()=>knows('gpower')],['h2',()=>knows('dsig')],['j5',()=>knows('dsig'),()=>knows('okill')],['j6',()=>knows('tkey')&&knows('dsig')],...['cure','m1','m2','m3','m4','m5','m6'].map(m=>[m,()=>knows(m)])];
const played=new Set(),say=[],QVO={b:null,p:null,buf:new Map(),t:0};let sayNow=null;
function recLoad(){if(QVO.b||QVO.p||QVO.t>performance.now()||!location.protocol.startsWith('http'))return QVO.p;return QVO.p=fetch('quest/say.bin?'+QUESTV).then(r=>r.ok?r.arrayBuffer():Promise.reject(Error('say.bin'))).then(b=>{QVO.b=b}).catch(()=>{QVO.p=null;QVO.t=performance.now()+2e4})}
function recBuf(id){if(!ready4())return null;const q=QVO.buf.get(id);if(q)return q.b||null;if(!QVO.b){recLoad();return null}const o={b:null},[at,n]=QREC[id].b;QVO.buf.set(id,o);ac.decodeAudioData(QVO.b.slice(at,at+n)).then(b=>{o.b=b}).catch(()=>{});return null}
const recOk=()=>!!QVO.b||!location.protocol.startsWith('http')||QVO.t>performance.now();
const subC=el('div','');subC.id='sub';subC.hidden=true;subC.append(el('b',''),el('span',''));
function tellNew(){for(const[id,ok,skip]of CALLS)if(!played.has(id)&&ok()){played.add(id);if(!skip?.()&&QREC[id])say.push({id,r:QREC[id],c:null,wait:id==='call'||id==='cure'?.5:id==='h2'?3:6})}}
function storySeen(){played.clear();say.length=0;sayStop();rdClose(true);for(const[id,ok]of CALLS)if(ok()||id==='j1'&&knows('case'))played.add(id);sboxA=knows('case')?1:0;if(nbOn)drawBook()}
function sayStop(){if(sayNow?.L)sayNow.L.cut=1;sayNow=null;subC.hidden=true}
function playTape(c){for(let i=say.length-1;i>=0;i--)if(say[i].c)say.splice(i,1);if(sayNow&&!sayNow.c)say.unshift({...sayNow,L:null,wait:1.5,t:Math.max(0,sayNow.t-2)});sayStop();say.unshift({id:c.id,r:QREC[c.id],c,wait:.3,t:0})}
function playAgain(id){const c=CLUE[id];for(let i=say.length-1;i>=0;i--)if(say[i].id===id)say.splice(i,1);sayStop();say.unshift({id,r:QREC[id]||{who:c.n,t:c.t,s:c.t.map((_,i)=>i*4),d:c.t.length*4},c:null,wait:.1,t:0})}
// a clip that is played from `t` on, loud or quiet as the place asks for. The loop (sound.js) keeps direction and distance right
function clipOut(key,id,t,v,x,z,ref,max){const b=recBuf(id);if(!b||t>b.duration-.05)return null;const L=loop('say'+key,(L,g)=>{L.stop.push({stop(){try{L.q?.stop()}catch{}}})});if(!L)return null;
  if(L.id!==id||L.cut||Math.abs(ac.currentTime-L.t0-t)>.35){try{L.q?.stop()}catch{}L.cut=0;L.id=id;L.q=ac.createBufferSource();L.q.buffer=b;L.q.connect(L.g);L.q.start(0,t);L.t0=ac.currentTime-t;L.g.gain.value=v}
  put(L,v,x,z,ref,max);return L}
function talk(dt){if(sayNow){const S=sayNow,c=S.c;if(c&&Math.hypot(c.x-me.x,c.z-me.z)>15){sayStop();return}
    S.t+=dt;if(S.r.b){const L=clipOut('q',S.id,S.t,c?1.1:.85,c?c.x:undefined,c?.z,3,26);if(L)S.L=L}
    else if((S.nz=(S.nz||0)-dt)<0){S.nz=1.75;c?sfx('tapetalk',c.x,c.y,c.z):0}
    const i=S.r.s.findLastIndex(x=>x<=S.t+.05);if(i!==S.i&&i>=0){S.i=i;subC.hidden=false;txt(subC.firstChild,S.r.who);txt(subC.lastChild,S.r.t[i])}
    if(S.t>S.r.d+(S.i<0?0:.3)){if(c)sfx('tapego',c.x,c.y,c.z);sayStop()}return}
  if(!say.length)return;const n=say[0];if(!n.c&&(!readC.hidden||dial))return;      // a call waits until the paper is down
  if((n.wait-=dt)>0||n.wait>-3&&n.r.b&&!recBuf(n.id)&&!(recOk()&&!QVO.b))return;say.shift();sayNow=n;n.t||=0;n.i=-1;if(!n.c&&!n.r.b)sfx('static')}

// ---- reading. Nothing stops meanwhile, so keep an ear open ----
const readC=el('div','');readC.id='read';readC.hidden=true;let rdT=0;
{const s=el('style','','#read{position:fixed;left:max(20px,7vw);top:50%;transform:translateY(-50%) rotate(-.7deg);width:min(410px,42vw);max-height:84vh;overflow:hidden;background:#e9e2cd;color:#2a2822;padding:24px 28px 18px;border-radius:2px;box-shadow:0 12px 40px #000a;pointer-events:none;font-size:clamp(14px,2.35vh,20px);line-height:1.33}#read h3{margin:0 0 2px;font-size:24px;line-height:1.1}#read small{display:block;color:#6d6655;font-size:15px;margin-bottom:12px}#read p{margin:0 0 10px}#read i{display:block;font-style:normal;color:#6d6655;font-size:15px;margin-top:14px}'
  +'#sub{position:fixed;left:50%;top:104px;transform:translateX(-50%);width:min(640px,50vw);text-align:center;pointer-events:none;background:#121714d9;border-radius:6px;padding:9px 18px 11px;font-size:21px;line-height:1.3;font-weight:600}#sub b{display:block;font-size:15px;color:#9fd0e6}'
  +'#dial,#finder{position:fixed;left:50%;bottom:120px;transform:translateX(-50%);width:min(620px,70vw);background:#1b201df0;border:2px solid #4a4f3f;border-radius:6px;padding:12px 22px 10px;pointer-events:none;font-weight:600}#dial b,#finder b{font-size:15px;color:#e8b765}#dial p,#finder p{margin:8px 0 0;font-size:17px;text-align:center}#dial .sc{position:relative;height:52px;margin:8px 8px 10px;background:#e9dcb0;border-radius:3px;box-shadow:inset 0 0 18px #a8742a88}#dial .sc i{position:absolute;top:0;width:2px;height:12px;margin-left:-1px;background:#3a2f1c;font-style:normal;color:#3a2f1c;font-size:15px}#dial .sc i.b{height:20px;text-indent:-10px;line-height:60px}#dial .sc u{position:absolute;top:0;bottom:0;width:3px;margin-left:-1px;background:#c23a28}.sig{position:relative;height:12px;background:#0d100f;border-radius:3px;overflow:hidden}.sig i{display:block;height:100%;width:0;background:#e8b765}#finder{width:min(420px,60vw)}#finder .sig{height:22px;margin-top:6px}#finder .sig i{background:linear-gradient(90deg,#5d6f4a,#c9a13a 60%,#e05038)}#finder .sig u{position:absolute;top:0;bottom:0;width:3px;background:#fff}#finder.on b{color:#ff6a4a}'
  +'#styl{position:absolute;left:18px;top:172px;width:230px;font-size:16px;line-height:1.25}#styl b{display:block;font-size:18px;color:#9fd0e6}#styl i{display:block;font-style:normal;opacity:.75;font-size:14px}'
  +'#nb{left:50%;top:50%;transform:translate(-50%,-50%);width:min(900px,calc(100% - 32px));height:min(620px,calc(100vh - 32px));background:#e9e2cd;color:#2a2822;display:flex;padding:0;overflow:hidden;border:10px solid #4f2c24}#nb nav{width:320px;flex:none;overflow-y:auto;padding:18px 14px;border-right:2px solid #cfc6ab;background:#e2dac2}#nb h2{font-size:25px;margin:0 0 4px}#nb h4{margin:16px 0 4px;font-size:17px;color:#7c2f24}#nb nav p{font-size:16px;margin:0 0 6px;color:#6d6655}#nb nav button{display:block;width:100%;min-height:34px;padding:5px 10px;margin-bottom:3px;text-align:left;font-size:17px;font-weight:600;line-height:1.15;background:#0000;color:#2a2822}#nb nav button:hover{background:#d3c9ac}#nb nav button[aria-pressed=true]{background:#4f2c24;color:#f3f0e6}#nb article{flex:1;overflow-y:auto;padding:26px 32px;font-size:20px;line-height:1.4}#nb article h3{margin:0 110px 2px 0;font-size:29px;line-height:1.1}#nb article small{display:block;color:#6d6655;font-size:16px;margin-bottom:16px}#nb article p{margin:0 0 13px;font-size:20px}#nb .again{min-height:38px;padding:4px 16px;font-size:17px;background:#4f2c24;color:#f3f0e6;margin-top:6px}#nb .now{background:#d8cfb3;border-radius:4px;padding:9px 12px;font-size:17px;line-height:1.3}#nb .now b{display:block}#nbx{position:absolute;right:12px;top:10px;min-height:34px;font-size:16px;background:#4f2c24;color:#f3f0e6}');
  document.head.append(s);document.body.append(readC,subC)}
function rdOpen(c){me.rd=c.id;rdT=0;if(c.kind==='tape'){playTape(c);return}readC.replaceChildren(el('h3','',c.n),el('small','',c.at),...c.t.map(s=>el('p','',s)),el('i','','F: put it down. O: notebook'));readC.hidden=false}
function rdClose(quiet){if(!me.rd)return;const c=CLUE[me.rd];if(me.rd==='jon'&&!quiet)return joLet();if(me.rd==='haul'&&!quiet)return haulDown();if(!quiet&&c&&c.kind!=='tape')sfx('page');if(!quiet&&me.rd==='sf')sfx('swap');me.rd=0;readC.hidden=true;if(dial)dialOff()}

// ---- the dial: somewhere on shortwave there is a voice. The needle has to stay on it for three seconds while it drifts ----
const DLO=5.8,DHI=7.4,dialC=el('div','');dialC.id='dial';dialC.hidden=true;{const sc=el('div','sc');for(let f=58;f<=74;f++){const t=el('i',f%2?'':'b',f%2||f===58||f===74?'':(f/10).toFixed(1));t.style.left=(f-58)/16*100+'%';sc.append(t)}const n=el('u','');sc.append(n);const sig=el('div','sig');sig.append(el('i',''));dialC.append(el('b','','Shortwave'),sc,sig,el('p','',''));Object.assign(dialC,{n,sig:sig.firstChild,p:dialC.lastChild});document.body.append(dialC)}
let dial=null;
const dialAt=()=>{let h=7;for(const c of String(wd.id))h=(h*31+c.charCodeAt(0))%9973;const f=6.05+h/9973*1.1,up=f>6.6?-1:1;return{f,morse:f+up*.37,tune:f+up*.68}},dialNear=(f,q)=>Math.exp(-(((f-q)/.03)**2));
function dialOn(){const r=hm.h?.radio;if(!r||dial)return;dial={f:6.6+(Math.random()<.5?-.62:.62),ok:0,t:0,v:0,...(()=>{const a=dialAt();return{at:a}})()};me.rd='sw';sfx('radio');recLoad();dialC.hidden=false;txt(dialC.p,'Turn with the mouse wheel or A and D, slowly with Shift. Q: step back')}
function dialOff(){dial=null;dialC.hidden=true;if(me.rd==='sw')me.rd=0}
function dialWheel(e){if(pan9Wheel(e))return true;if(!dial)return false;if(e.deltaY&&!dial.done)dial.f=clamp(dial.f+(e.deltaY>0?-1:1)*(keys.has('ShiftLeft')?.002:.008),DLO,DHI);return true}
function dialTick(dt,now){if(!dial)return;const D=dial,r=hm.h?.radio;if(!r||me.st||me.hurt>.6||ui||me.car>=0||Math.hypot(r.x-me.x,r.z-me.z)>2.6||knows('call')&&!D.done)return rdClose();D.t+=dt;faceTo(r);
  const dir=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);D.v=dir&&playing?Math.min(D.v+dt*.25,.24):.03;if(dir&&playing&&!D.done)D.f=clamp(D.f+dir*dt*(keys.has('ShiftLeft')||keys.has('ShiftRight')?.025:D.v),DLO,DHI);
  const real=D.at.f+Math.sin(D.t*.9)*.011*Math.min(1,D.ok),s=D.done?1:dialNear(D.f,real),m=dialNear(D.f,D.at.morse),q=dialNear(D.f,D.at.tune);
  if(!D.done){D.ok=clamp(D.ok+(s>.62?dt:-dt*1.4),0,3);if(D.ok>=3){D.done=1;D.end=1.1;txt(dialC.p,'There it is');askStory('call')}else txt(dialC.p,s>.62?'Hold it there. '+(3-D.ok).toFixed(1):s>.12?'Something is there. A little more':m>.3?'Morse. Somebody left a machine on':q>.3?'Only a whistle':'Turn with the mouse wheel or A and D, slowly with Shift. Q: step back')}
  else if((D.end-=dt)<0)return dialOff();
  D.n=lerp(D.n??D.f,D.f,1-Math.exp(-dt*14));dialC.n.style.left=(D.n-DLO)/(DHI-DLO)*100+'%';dialC.sig.style.width=Math.round(clamp(Math.max(s,m*.5,q*.45)*.94+.03+Math.random()*.03,0,1)*100)+'%';dialC.sig.style.background=D.ok>.01?'#8fd08a':'#e8b765';
  const L=loop('dial',(L,g)=>{L.ns=gainN(.1,g);L.bp=filtN('bandpass',1800,.6,L.ns);src(L,L.bp,'noise');L.wg=gainN(0,g);L.w=src(L,L.wg,'sine',800);L.mg=gainN(0,g);src(L,L.mg,'sine',710)});
  if(L){put(L,.8,undefined);glide(L.ns.gain,.16*(1-s*.86)*(1-m*.4),.05);glide(L.bp.frequency,1500+Math.sin(D.f*90)*700+Math.sin(now/300)*150,.06);const o=Math.abs(D.f-real),hum=Math.exp(-((o/.1)**2))*(1-s);glide(L.w.frequency,120+Math.min(o,Math.abs(D.f-D.at.tune)+.004)*16000,.03);glide(L.wg.gain,.05*Math.max(hum,q),.04);
    const mo='-.-. --.-  -.-. --.-  ... --- ...   ',u=Math.floor(D.t*9)%(mo.length*3),c=mo[u/3|0];glide(L.mg.gain,m*.13*(c==='-'&&u%3<2||c==='.'&&u%3<1?1:0),.004)}
  // the voice itself is in there, from the middle of her message
  if(!D.done){const d=QREC.call.d-4,C=clipOut('dial','call',3+(D.t+5)%d,Math.max(0,s*1.05-.08)*.8);if(!C&&s>.2&&(D.nz=(D.nz||0)-dt)<0){D.nz=1.1;sfx('static')}}}

// ---- the signal finder. Strong in the direction of the truck, a little to the sides and behind, and never quite steady ----
const finC=el('div','');finC.id='finder';finC.hidden=true;{const b=el('div','sig');b.append(el('i',''),el('u',''));finC.append(el('b','','Signal'),b,el('p','',''));Object.assign(finC,{bar:b.firstChild,pk:b.lastChild,p:finC.lastChild});document.body.append(finC)}
let fin=null;
const towerAt3=()=>TOWERS3.find(t=>Math.hypot(t.x-me.x,t.z-me.z)<5&&me.y>t.y-1.2),truckA=t=>Math.atan2(TRUCK.x-t.x,TRUCK.z-t.z);
const finS=(a,t)=>{const l=x=>Math.exp(-((wrap(a-x)/.3)**2)),w=Math.exp(-((wrap(a)/.85)**2));return clamp(w*.3+l(0)*.66+l(1.5)*.2+l(-1.25)*.26+l(3.1)*.3+(Math.sin(t*5.1)*Math.sin(t*3.3)*.05),.02,1)};
function finOn(T){if(fin)return;fin={T,t:0,h:0,pk:0,b:.3};me.rd='sf';sfx('swap');finC.hidden=false}
function finOff(){fin=null;finC.hidden=true;if(me.rd==='sf')me.rd=0}
function finTick(dt){if(me.rd!=='sf'){if(fin)finOff();return}const F_=fin;if(!F_||me.st||me.hurt>.6||ui||me.aim||fire||me.lad||!towerAt3()||knows(F_.T.id)&&!F_.done)return rdClose();F_.t+=dt;me.face=turn(me.face,me.yaw,dt*9);
  const a=wrap(me.yaw-truckA(F_.T)),s=finS(a,F_.t);F_.s=lerp(F_.s??0,s,1-Math.exp(-dt*10));F_.pk=Math.max(F_.pk-dt*.012,F_.s);finC.bar.style.width=Math.round(F_.s*100)+'%';finC.pk.style.left=Math.round(F_.pk*100)+'%';
  if((F_.b-=dt)<0){F_.b=1.05-F_.s*.45;sfx('sonar',undefined,undefined,undefined,F_.s);finC.classList.add('on');setTimeout(()=>finC.classList.remove('on'),110)}
  const on=playing&&keys.has('KeyF');if(on&&!F_.up){if(Math.abs(a)<.14){F_.h+=dt;if(F_.h>1.2&&!F_.done){F_.done=1;askStory(F_.T.id);gesture('press');setTimeout(()=>{if(fin===F_)finOff()},700)}}else if((F_.bad=(F_.bad||0)+dt)>.5){F_.bad=0;F_.up=1;log(F_.s<.45?'The beacon is not over there':'Close. Turn until it is as strong as it gets')}}else if(!on){F_.h=F_.bad=0;F_.up=0}
  txt(finC.p,F_.done?'The line is on the map':F_.h?'Drawing the line '+Math.round(F_.h/1.2*100)+'%':'Turn around slowly. Hold F where it is strongest. Q: put it away')}

// ---- standing at something from the story ----
let styT=0;
const SBF=[SX+Math.sin(SR)*.3,SZ+Math.cos(SR)*.3];
// what opens the strongbox: null if nothing. how: as in lockPose
function boxTool(){const sd=me.have[SDRV];if(knows('ckey'))return{t:1.4,how:1,say:'Hold F to unlock the strongbox'};if(count('crowbar')&&!(sd&&me.cr))return{t:5,how:0,say:'Hold F to force the strongbox. It is loud'+(sd?'. Crouch to pick it quietly':'')};if(sd)return{t:10,how:2,say:'Hold F to pick the lock. Slow, but quiet'};return null}
const boxPoint=()=>{const T=boxTool();if(!T)return null;const c=Math.cos(SR),s=Math.sin(SR),u=T.how===0?.14:0,f=T.how===0?.25:.27;return[SX+u*c+f*s,sboxM.position.y+(T.how===0?.37:.3),SZ-u*s+f*c,SR,T.how,-1,clamp(styT/T.t,0,1)].map(v=>Math.round(v*100)/100)};
const styAt=()=>{const L=[];for(const c of Object.values(CLUE))if(Math.abs(c.x-me.x)<3&&Math.abs(c.z-me.z)<3&&Math.abs(c.y-me.y)<2&&c.m.visible)L.push({c,x:c.x,z:c.z,r:1.45});
  // looking straight at the radio is enough: in some houses a sofa or the door stands so close that it could not be reached otherwise
  if(hm.h?.radio)L.push({k:knows('call')?'radio':'tune',x:hm.h.radio.x,z:hm.h.radio.z,r:1.7,f:knows('call')?.93:0});
  if(!knows('nopen')&&knows('call'))L.push({k:'pad',x:READ.x,z:READ.z+.1,r:1.5});near9(L);L.push({k:'lever',x:LEVER.x-.2,z:LEVER.z,r:1.1});if(!knows('case'))L.push({k:'case',x:SBF[0],z:SBF[1],r:1.5});
  if(knows('finder')){const t=towerAt3();if(t&&!knows(t.id))L.push({k:'sf',t,x:me.x+Math.sin(me.yaw)*.9,z:me.z+Math.cos(me.yaw)*.9,r:2})}return L};
function storyNear(){near.sty=null;if(me.car>=0||ui||me.lad)return false;let b=null,bs=9;const s=Math.sin(me.yaw),c=Math.cos(me.yaw);
  for(const o of styAt()){const dx=o.x-me.x,dz=o.z-me.z,d=Math.hypot(dx,dz);if(d>o.r||walled(me.x,me.z,o.x,o.z))continue;const f=d<.3?1:(dx*s+dz*c)/d,q=o.k==='sf'?5:d*.5+(1-f)*4,on1=styT&&o.k==='case';if(f<(o.f||.25)&&d>.45&&!on1)continue;act1('sty',o.c?o.c.id:o.q?'q9'+o.q:o.k,d,{sty:o},o.x,o.c?o.c.y+.25:me.y+(o.y??(o.k==='case'?.5:1.1)),o.z);if(o.k==='radio'||o.k==='tune')actL[actL.length-1].same='radio';if(on1){b=o;break}if(q<bs){bs=q;b=o}}
  near.sty=b;return!!b}
function storyHold(dt,on){const b=near.sty,T=b?.k==='case'?boxTool():null;if(T&&on('KeyF')&&canDo('case')){const e=1-Math.exp(-dt*9),X=SX+Math.sin(SR)*.72,Z=SZ+Math.cos(SR)*.72;faceTo(b);me.x+=(X-me.x)*e;me.z+=(Z-me.z)*e;styT+=dt;const q={x:SX,y:me.y,z:SZ};if(T.how===0)prying(q,dt);if(T.how===2)picking(q,dt);if(styT>T.t){styT=0;keys.delete('KeyF');askStory('case')}}else styT=0}
const askStory=id=>ask({k:'sty',id});
const faceTo=b=>{if(Math.hypot(b.x-me.x,b.z-me.z)>.15)me.face=Math.atan2(b.x-me.x,b.z-me.z)};      // the body turns to what the hands do
function useStory(){const b=near.sty;if(!b)return false;if(b.k!=='sf')faceTo(b);if(b.c){const c=b.c;if(!knows(c.id))askStory(c.id);
    gesture(c.kind==='tape'?'press':'pick');sfx(c.kind==='tape'?'tapego':c.kind==='finder'?'swap':'page',c.x,c.y,c.z);if(me.rd===c.id&&c.kind==='tape'){rdClose();say.length=0;sayStop()}else if(c.kind!=='finder')rdOpen(c);return true}
  if(b.k==='radio'){near.use={k:'radio',h:hm.h,d:0};useHome()}
  else if(b.k==='tune'){gesture('radio');dialOn()}else if(b.k==='sf')finOn(b.t);
  else if(b.k==='q9')b.use();else if(b.k==='pad')doorUse()
  else if(b.k==='lever')levUse9();
  else if(b.k==='case'&&!boxTool()){gesture('press');sfx('dry');log('Locked. You need the key, a screwdriver or a crowbar')}return true}
function storyTip(){if(rdBusy())return'\u00a0';const b=near.sty;if(!b)return'';
  if(b.c){const c=b.c,w={note:'F: read the paper',log:'F: read the book',tape:me.rd===c.id?'F: stop the tape':'F: play the tape',finder:'F: take the signal finder'}[c.kind];return w+(knows(c.id)&&me.rd!==c.id?' again':'')}
  if(b.k==='q9')return b.tip();if(b.k==='tune')return'F: search for the voice on the radio';if(b.k==='radio')return'F: use the radio';if(b.k==='sf')return'F: hold up the signal finder';if(b.k==='pad')return knows('tkey')&&knows('gpower')&&knows('case')?'F: turn the key':'F: try the key pad';if(b.k==='lever')return knows('gpower')?'QUARRY LINE: on':'F: pull the lever QUARRY LINE';
  const T=boxTool();return!canDo('case')||!T?'F: try the strongbox':styT?(T.how===1?'Unlocking ':T.how===2?'Picking the lock ':'Forcing the lid ')+Math.round(styT/T.t*100)+'%':T.say}

// ---- what to do now ----
const goal=()=>{const ch=chapter(),T=s=>['Mission '+ch+': '+MISN[ch],s];
  if(!ch)return['A voice somewhere','Make a house your home. Its radio still works'];
  if(ch===1)return T(!knows('call')?'There is a voice in the radio at home. Find it':!knows('tape1')?'Go to the police station in Grimfield. Tess called from there':'Take the signal finder that lies beside the tape');
  if(ch===2){const n=linesN(),L=TOWERS3.filter(t=>!knows(t.id)).map(t=>t.n);return T(!n?'Take the signal finder up a tower: in Grimfield, at Hollow Lake or in Southgate. Friends can take one each':n===1?'Get a second line, from '+L.join(' or '):n===2?'The lines cross in the forest in the south. Search there, or get the third line from '+L[0]:'Find the truck in the forest, where the lines cross')}
  if(ch===3)return T(!knows('jfound')?'Find Jonas in the flats in Harrow. Look for a white sheet with a red cross in a window':joGoal());
  if(ch===4)return T(!knows('ckey')?'Get Tess’s case out of the strongbox in the raiders’ camp. Fight, pick the lock in the dark, or make one of them talk':'You have the key. Open the strongbox in the raiders’ camp');
  return ch===9?['Shelter Nine',goal9(ch)]:T(goal9(ch))};
// rings on the map: somewhere in here. Where in the ring differs, so the middle is not the answer
function storyRings(){const R=[],ch=chapter(),ring=(x,z,r,n,c='#9fd0e6',off=.6)=>{const a=hash(x,z)*6.28,d=r*off*hash(z,x);R.push({x:x+Math.cos(a)*d,z:z+Math.sin(a)*d,r,n,c})};
  for(const[id,x,z]of STASH)if(knows('s_'+id)&&!knows('x_'+id))ring(x,z,22,'Something hidden','#d9a8e6');if(!knows('call'))return R;
  ring(BD.x,BD.z,20,'Shelter Nine','#8fd0a0',0);if(ch===1)ring(21,-17,16,'Police station','#9fd0e6',0);
  if(ch===2){for(const t of TOWERS3)if(!knows(t.id))ring(t.x,t.z,9,'Tower','#9fd0e6',0);const n=linesN();if(n>1)ring(TRUCK.x,TRUCK.z,n===2?55:20,'The truck')}
  if(ch===3){if(!knows('jfound'))ring(-650,600,60,'Jonas, somewhere in the flats','#9fd0e6',.3);else{const j=hm.jn;if(j)ring(j.x,j.z,8,'Jonas','#9fd0e6',0);ring(POST.x,POST.z,20,'Trading post','#9fd0e6',0)}}
  if(ch===4)knows('ckey')?ring(SX,SZ,7,'Strongbox','#9fd0e6',0):ring(CAMPS[RAID].x,CAMPS[RAID].z,24,'Tess’s case','#9fd0e6',.2);rings9(ring,ch);return R}
function drawRings(q,X,k,u,text){if(!knows('tape2'))for(const[i,t]of TOWERS3.entries())if(knows(t.id)){const a=truckA(t)+(hash(i,5)-.5)*.03,l=900;q.setLineDash([10*u,6*u]);for(const[w,c]of[[5,'#141815'],[2.6,'#9fd0e6']]){q.beginPath();q.moveTo(X(t.x),X(t.z));q.lineTo(X(t.x+Math.sin(a)*l),X(t.z+Math.cos(a)*l));q.lineWidth=w*u;q.strokeStyle=c;q.stroke()}q.setLineDash([])}
  for(const o of storyRings()){q.beginPath();q.arc(X(o.x),X(o.z),Math.max(o.r*k,9*u),0,7);q.fillStyle=o.c+'2e';q.fill();q.lineWidth=5*u;q.strokeStyle='#141815';q.stroke();q.lineWidth=2.6*u;q.strokeStyle=o.c;q.stroke();text(o.n,X(o.x),X(o.z)-Math.max(o.r*k,9*u)-9*u,14,o.c)}}

// ---- the notebook ----
const nbC=el('section','card');nbC.id='nb';nbC.hidden=true;document.body.append(nbC);const styl=el('div');styl.id='styl';$('hud').append(styl);let nbOn=false,nbSel='now';
function drawBook(){const nav=el('nav'),art=el('article'),gl=goal(),ch=chapter(),top=nbC.firstChild?.scrollTop||0,P=new Map(),head=s=>nav.append(el('h4','',s));
  const row=(id,n,at,t,rec)=>{P.set(id,[n,at,t,rec]);const b=btn(n+(rec?' \u25B8':''),()=>{nbSel=id;sfx('page');drawBook()});b.dataset.id=id;nav.append(b)};
  nav.append(el('h2','','Notebook'));{const d=el('div','now');d.append(el('b','',gl[0]),el('span','',gl[1]));nav.append(d)}
  const M=[[1,['call','tape1','finder']],[2,['b1','b2','b3','tape2']],[3,['jfound','jsafe']],[4,['j1','ckey','case','j2']],[5,['j3','gpower']],[6,['j4','dsig','h2']],[7,['j5','tape3','okill','tkey']],[8,['j6','nopen','cure','m1','m2','m3','m4','m5','m6']]];
  for(const[m,L]of M){const got=L.filter(id=>{const c=CALLS.find(c=>c[0]===id);return c?QREC[id]&&c[1]()||id==='j1'&&knows('case'):knows(id)});if(!got.length)continue;head('Mission '+m+': '+MISN[m]);for(const id of got)QREC[id]?.n?row(id,QREC[id].n,QREC[id].at,QREC[id].t,1):row(id,STEPS[id][1],'What we know',STEPS[id][2])}
  const sd=CLUES.filter(q=>!q[1]&&knows(q[0]));head('Other people');if(!sd.length)nav.append(el('p','','People hid things before they left. Look for notes.'));
  for(const q of sd){const got=knows('x_'+q[0].slice(2));row(q[0],q[7]+(got?' \u2713':''),q[8]+(got?'. We found it.':'. Not found yet. There is a ring on the map.'),q[9])}
  if(!P.has(nbSel))nbSel=[...hm.sy].reverse().find(i=>P.has(i))||'now';for(const b of nav.querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.id===nbSel);
  const p=P.get(nbSel);if(p){art.append(el('h3','',p[0]),el('small','',p[1]),...p[2].map(s=>el('p','',s)));if(p[3]){const on=sayNow?.id===nbSel,b=btn(on?'Stop':'Listen again',()=>{on?sayStop():playAgain(nbSel);setTimeout(drawBook,on?0:400)});b.className='again';art.append(b)}}
  else art.append(el('h3','','Nothing yet'),el('p','',hm.h?'The radio at home is making a noise. Go and listen to it.':'Houses still have radios. Hold F at a bed to make a house your home, then listen.'));
  const x=btn('Close (O)',()=>closeBag());x.id='nbx';nbC.replaceChildren(nav,art,x);nav.scrollTop=top}
function openBook(){if(me.st||mode==='menu'||me.car>=0&&me.seat===0)return;rdClose(true);if(mapOn)showMap(false);nbOn=true;me.rd='nb';nbSel=[...hm.sy].pop()||'now';ui={loot:null,book:1};keys.clear();fire=me.aim=false;searching=null;nbC.hidden=false;sfx('page');drawBook();if(document.pointerLockElement)document.exitPointerLock()}
function shutBook(){if(!nbOn)return;nbOn=false;nbC.hidden=true;if(me.rd==='nb')me.rd=0;sfx('page')}

// ---- how reading looks. Returns a name for blend() ----
GEST.press=.7;
function readPose(m,id,t){if(id==='sf'){hideArms(m);const o=prop(m,'finder','finder'),sw=Math.sin(t*1.1)*.03;o.position.set(-.06+sw,.36+Math.sin(t*1.7)*.008,.42);const G=m.g.position,y=m.g.rotation.y,w=ray(G.x,G.y+1.35,G.z,Math.sin(y),0,Math.cos(y),1.15,false)<1.12?1:0;m.fw=lerp(m.fw??w,w,.12);o.rotation.set(-.04-m.fw*1.35,sw*1.6,.05);o.position.z-=m.fw*.08;m.head.rotation.set(-.02,sw,0);m.up.rotation.x-=.05;grab(m,'R',-.07+sw,.285,.32,V(0,.95,-.2).normalize());grab(m,'L',.04+sw,.33,.44,V(-.9,.3,0).normalize());return'sf'}if(id==='jon')return joCarry(m);if(PAN9.has(id))return pose9(m,id,t);if(id==='sw')return'';const kind=id==='nb'?'nb':CLUE[id]?.kind;if(!kind||kind==='tape'||kind==='card')return'';hideArms(m);
  const bk=kind==='nb'?'nbook':kind==='log'?'lbook':'';
  const o=bk?prop(m,bk,bk):prop(m,'paper','paper'),c=V(0,.28+Math.sin(t*1.3)*.004,.38),w=bk?.165:.1;setAt(o,c.x,c.y,c.z,V(0,.72,-.7).normalize());m.head.rotation.set(.32,0,Math.sin(t*.7)*.03);grab(m,'R',-w,c.y-.03,c.z-.03,V(0,.7,.72));grab(m,'L',w,c.y-.03,c.z-.03,V(0,.7,.72));return kind}
function storyGesture(m,k,p){const e=pulse(0,.35,.6,1,p);hideArms(m);
  if(k==='press'){m.up.rotation.x+=.12*e;m.head.rotation.x=.14*e;hand(m,'R',V(lerp(-.23,-.04,e),lerp(-.06,.12,e),lerp(.05,.52,e)));return true}return false}

// ---- every frame: what is where, what moves ----
let homeCr=3,heardT=null,sitM=null;
// Tess sits against the back wheel of the truck
function tessModel(){const o={skin:'#b9a894',shirt:'#39463f',pants:'#3a3c36',hair:'#5a3322',hairc:'#5a3322',hs:5,fem:1,longs:1,seed:23,boot:'#2b2622',jacket:'#2f5d46'},m=human(o);m.wm=[];m.back=[];walk(m,0,0);hideArms(m);m.hips.position.set(0,.16,0);m.hips.rotation.set(-.12,0,0);m.up.rotation.set(.1,.05,.06);m.head.rotation.set(.5,.15,.2);
  m.LR.rotation.set(-1.42,0,-.12);m.LRk.rotation.set(.06,0,0);m.LL.rotation.set(-1.5,0,.3);m.LLk.rotation.set(.3,0,0);hand(m,'R',V(-.3,-.33,.12));hand(m,'L',V(.12,-.2,.26));const b=new Build();b.box(.0,-.2,.07,.19,.05,.2,'#d9d2c0');b.box(0,-.27,.07,.185,.07,.19,'#6a1f18');const w=new THREE.Mesh(b.geo(),MAT);m.LL.add(w);return m}
function simStory(dt,now){if(!sitM){sitM=tessModel();scene.add(sitM.g);const a=TRUCK.a,s=Math.sin(a),c=Math.cos(a),x=TRUCK.x+c*1.5+s*3.9,z=TRUCK.z-s*1.5+c*3.9;sitM.x=x;sitM.z=z;sitM.g.position.set(x,height(x,z),z);sitM.g.rotation.y=a+Math.PI/2}
  sitM.g.visible=mode!=='menu'&&Math.hypot(sitM.x-cam.position.x,sitM.z-cam.position.z)<90;
  if(mode==='menu'){for(const c of Object.values(CLUE))c.m.visible=false;if(dial)dialOff();if(fin)finOff();return}
  const held=new Set([me.rd,...[...mates.values()].map(m=>m.rd)]);
  for(const c of Object.values(CLUE)){const d=Math.hypot(c.x-cam.position.x,c.z-cam.position.z);let v=d<46&&(!c.ch||knows('call'))&&!(c.kind==='finder'&&knows(c.id));if(v&&(c.kind==='note'||c.kind==='log')&&held.has(c.id))v=false;      // somebody holds it
    c.m.visible=v;if(!v)continue;if(c.kind==='log')c.m.u.cover.rotation.z=held.has(c.id)?2.6:0;
    if(c.kind==='tape'){const on=sayNow?.c===c||say[0]?.c===c;if(on)for(const r of c.m.u.reels)r.rotation.y+=dt*3.4;c.m.u.key.position.y=on?.073:.078}}
  // a friend plays a tape close by: everybody who stands there hears it
  {let h=null;for(const m of mates.values())if(m.rd&&CLUE[m.rd]?.kind==='tape'&&Math.hypot(m.x-me.x,m.z-me.z)<12)h=m.rd;if(h!==heardT){heardT=h;if(h&&sayNow?.c?.id!==h)playTape(CLUE[h])}}
  if(CLUE[me.rd]){const c=CLUE[me.rd];rdT+=dt;if(me.st||me.car>=0||me.hurt>.6||fire||me.aim||Math.hypot(c.x-me.x,c.z-me.z)>2.6)rdClose();else if(c.kind==='tape'&&rdT>1.5&&sayNow?.c!==c&&say[0]?.c!==c)me.rd=0}
  if(nbOn&&(me.st||me.hurt>.8))closeBag();
  // the voices are fetched before they are needed
  if(!QVO.b&&(hm.h?.radio&&Math.hypot(me.x-hm.h.radio.x,me.z-hm.h.radio.z)<12||knows('call')))recLoad();
  for(const id of['tape1','tape2','tape3'])if(Math.hypot(CLUE[id].x-me.x,CLUE[id].z-me.z)<14)recBuf(id);
  dialTick(dt,now);finTick(dt);talk(dt);if(subC.m!==mapOn){subC.m=mapOn;subC.style.width=mapOn?'20vw':''}subC.style.left=mapOn?'88%':readC.hidden?'50%':'72%';
  {const T=styT&&near.sty?.k==='case'?boxTool():null,to=knows('case')?1:T?lockGive(T.how,styT/T.t,mine.m?.a?.lk===0?me.pull||0:0):0;sboxA=knows('case')?Math.min(1,sboxA+dt*1.6):to;const e=smooth(sboxA);sboxL.rotation.x=-e*1.95;caseM.visible=!knows('case')}
  // the radio at home calls until somebody listens
  if(!knows('call')&&!dial&&hm.h?.radio&&(homeCr-=dt)<0){homeCr=rand(5,8);if(Math.hypot(me.x-hm.h.radio.x,me.z-hm.h.radio.z)<24){sfx('homestatic',hm.h.radio.x,1.5,hm.h.radio.z);if(!me.safe&&(styl.said|0)<2){styl.said=(styl.said|0)+1;log('There is a voice in the radio at home')}}}
  // looking into a hidden box crosses it off for everybody
  if(ui?.loot?.box?.stash){const id='x_'+ui.loot.box.stash;if(!knows(id)&&!styl[id]){styl[id]=1;askStory(id)}}else for(const[id]of STASH)if(styl['x_'+id]&&!knows('x_'+id))styl['x_'+id]=0;
  // the goal, at the left edge
  {const gl=me.safe||endT>now||!readC.hidden?null:goal(),key=gl?gl.join():'';if(styl.k!==key){styl.k=key;styl.replaceChildren(...(gl?[el('b','',gl[0]),el('span','',gl[1]),el('i','','O: notebook')]:[]))}}}
setTimeout(()=>Object.assign(GF,{story:{SDRV,snapshot,okWorld,loadWorld,CLUE,CLUES,STASH,TOWERS3,TRUCK,CALLS,QREC,QVO,knows,chapter,goal,canDo,hostStory,addStory,loadStory,storyRings,openBook,drawBook,boxTool,say,near:styAt,sub:subC,read:readC,SBOX,dialAt,dialOn,finOn,finS,truckA,sbox:sboxM,sitM:()=>sitM,get dial(){return dial},get fin(){return fin},get now(){return sayNow},LEVER,BUNK,HUT,BD,READ,root:scene}}),0);
