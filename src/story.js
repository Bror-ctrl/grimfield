// ---------- the mystery story: clues, messages on the radio, the notebook (O), the last chapter ----------
// What the group knows is one set of ids, hm.sy: clues found, steps done, endings. The host adds to it, homeMsg() sends it, snapshot() saves it.
// So everybody has everything, also those who join later, and nothing can be lost or sold. storytext.js (included before this) has the words.
BOXN.hidden='hidden box';
FIND.hidden=[['coin',45,2.2],['am9',24,1.4],['shell',12,1.3],['am5',40,1.3],['am7',14,1.1],['band',3,1.6],['pills',2,.8],['silencer',1,.6],['scope',1,.7],['light',1,.6],['bag3',1,.7],['hunt',1,.4],['machete',1,.5],['beansh',2,.6]];
hm.sy=new Set();hm.fin=null;
const CLUE={};for(const[id,ch,kind,x,z,h,ry,n,at,t]of CLUES)CLUE[id]={id,ch,kind,x,z,h,ry,n,at,t};
const STORYID=new Set([...Object.keys(CLUE),'hi','rep',...Object.keys(STEPS),...STASH.map(s=>'x_'+s[0])]);
const okStory=a=>[...new Set(Array.isArray(a)?a.slice(0,120).filter(i=>typeof i==='string'&&STORYID.has(i)):[])];
const knows=id=>hm.sy.has(id),done2=ch=>CLUES.every(c=>c[1]!==ch||knows(c[0])),storyEnd=()=>knows('end1')?'end1':knows('end2')?'end2':'';
// 0 before the radio was heard, then 1 to 4
const chapter=()=>!knows('hi')?0:!done2(1)?1:!done2(2)?2:!done2(3)?3:4;
const LEVER={x:401.28,z:579.9,ry:-Math.PI/2},TAPES=[{id:'end1',x:75.5,n:'HELP US'},{id:'end2',x:76.66,n:'THE TRUTH'}],TAPEZ=HUT.z1-.4,MASTAT={x:MAST.x,z:MAST.z};

// ---- sounds ----
Object.assign(SFX,{
  static:[{len:1.6},(q,t,v=1)=>{nz(q,t,.1*v,1.5,1700,{q:.9,a:.05});crackle(q,t,.13*v,16,2600,1.4);os(q,t+.02,.05*v,.07,1250);for(let i=0;i<5;i++)nz(q,t+.15+i*.24+Math.random()*.06,.07*v,.16,rand(600,1300),{q:5,a:.03})}],
  homestatic:[{ref:3,max:26,len:1.3},(q,t)=>{nz(q,t,.22,1.2,1700,{q:.9,a:.05});crackle(q,t,.3,14,2600,1.1);for(let i=0;i<4;i++)nz(q,t+.2+i*.24,.2,.15,rand(600,1200),{q:6,a:.03})}],
  tapego:[{ref:2,max:14,len:.5},(q,t)=>{click(q,t,.4,1500);click(q,t+.05,.25,900);nz(q,t+.08,.05,.4,3000,{a:.05})}],
  tapetalk:[{ref:3,max:22,len:1.7},(q,t)=>{nz(q,t,.05,1.6,4200,{q:.5,a:.1});for(let i=0;i<7;i++)nz(q,t+.05+i*.2+Math.random()*.06,.13,.14,rand(450,1100),{q:6,a:.03})}],
  page:[{ref:2,max:12,len:.35},(q,t)=>{nz(q,t,.2,.2,1800,{to:4600,q:.8,a:.05});crackle(q,t+.05,.07,7,3800,.18)}],
  pen:[{len:.5},(q,t)=>{for(let i=0;i<4;i++)nz(q,t+i*.1,.07,.07,3600,{to:5200,q:1.5,a:.02})}],
  leverthrow:[{ref:5,max:70,echo:.5,len:2.4},(q,t)=>{nz(q,t,.3,.3,500,{to:1400,q:2,a:.1});os(q,t+.34,.8,.2,120,{to:45});click(q,t+.34,.6,1300);os(q,t+.5,.2,1.8,50,{to:100,type:'sawtooth',lp:420,a:.5})}],
  steeldoor:[{ref:5,max:60,echo:.5,len:2.3},(q,t)=>{os(q,t,.1,.12,1500);os(q,t+.15,.1,.12,1900);os(q,t+.4,.5,.16,90,{to:50});nz(q,t+.45,.25,1.5,240,{q:1.2,to:420,a:.2});os(q,t+.45,.12,1.5,70,{to:92,type:'sawtooth',lp:600,a:.2});os(q,t+1.95,.7,.2,85,{to:38})}],
  denied:[{ref:2,max:12,len:.5},(q,t)=>{os(q,t,.14,.13,320,{type:'square',lp:1400});os(q,t+.18,.14,.2,240,{type:'square',lp:1400})}],
  reel:[{ref:1.2,max:7,len:1.1},(q,t)=>{nz(q,t,.06,1,2400,{q:3,a:.2});click(q,t+.5,.04,2600)}]});

// ---- models ----
const STM=(f)=>{const b=new Build();f(b);const m=new THREE.Mesh(b.geo(),MAT);m.castShadow=m.receiveShadow=true;return m};
const scrawl=(b,w,h,n,y=.003)=>{for(let i=0;i<n;i++)b.box(-w*.06+(hash(i,n)-.5)*.01,y,-h*.38+i*h*.76/n,w*(.62+hash(n,i)*.22),.001,.005,'#4a4a52')};
PROPS.paper=()=>{const b=new Build().box(0,0,0,.21,.002,.29,'#e2dcc8');scrawl(b,.21,.29,13);b.box(.07,.002,.12,.05,.001,.02,'#a8382a');return b};
const bookProp=(cov,spine)=>()=>{const b=new Build();for(const s of[-1,1]){b.box(s*.083,-.006,0,.17,.006,.235,cov);b.box(s*.08,0,0,.155,.01,.22,'#e6dfca');for(let i=0;i<9;i++)b.box(s*.078,.006,-.085+i*.02,.115*(.6+hash(i,s+2)*.4),.001,.003,'#4a4a52')}b.box(0,.001,0,.012,.012,.235,spine);return b};PROPS.nbook=bookProp('#5a2f26','#4a261f');PROPS.lbook=bookProp('#24407a','#1c3260');
function clueModel(c){const g=new THREE.Group(),k=c.kind;g.u={};
  if(k==='note')g.add(STM(b=>{b.box(.012,.003,.01,.21,.004,.29,'#cfc8b2',.14);b.M=mat4(0,.007,0,1,1,1);b.box(0,0,0,.21,.002,.29,'#ebe5d2');scrawl(b,.21,.29,13);b.M=null;b.box(.06,.012,-.12,.022,.006,.05,'#8d9490')}));
  if(k==='log'){g.add(STM(b=>{b.box(0,.008,0,.24,.016,.32,'#3f4a5a');b.box(.004,.026,0,.222,.022,.3,'#e6dfca');b.M=mat4(.004,.0375,0,1,1,1);scrawl(b,.21,.29,12,.001);b.M=null}));const h=g.u.cover=new THREE.Group();h.position.set(-.12,.04,0);h.add(STM(b=>{b.box(.12,.004,0,.24,.008,.32,'#4b586b');b.box(.12,.0085,-.05,.13,.002,.07,'#d9d2bc');b.box(.12,-.0005,0,.215,.001,.29,'#d9d2bc')}));g.add(h)}
  if(k==='tape'){g.add(STM(b=>{b.bev(0,.035,0,.27,.07,.19,'#33383a');b.box(0,.0705,-.025,.2,.003,.1,'#22272a');b.box(0,.0725,-.025,.17,.002,.075,'#8b8f86');b.box(.105,.0725,.055,.03,.004,.03,'#1b1d1e');for(let i=0;i<5;i++)b.box(-.1,.0725,.04+i*.009,.04,.003,.004,'#5a6064');b.box(0,.05,-.105,.2,.018,.02,'#55595a')}));
    g.u.reels=[-1,1].map(s=>{const m=STM(b=>{b.cyl(0,0,0,.026,.026,.004,'#4b3a2c',14);b.cyl(0,.003,0,.011,.011,.004,'#e6e4da',8);for(let i=0;i<3;i++)b.box(Math.sin(i*2.1)*.016,.003,Math.cos(i*2.1)*.016,.004,.003,.014,'#e6e4da',i*2.1)});m.position.set(s*.045,.076,-.025);g.add(m);return m});
    const q=g.u.key=STM(b=>b.box(0,0,0,.032,.014,.02,'#b8392a'));q.position.set(-.02,.078,.06);g.add(q)}
  if(k==='card')g.add(STM(b=>{b.box(0,.003,0,.13,.005,.085,'#eceae2');b.box(-.03,.006,-.01,.03,.001,.035,'#3f8a5a');b.box(.0,.006,.03,.12,.001,.012,'#26282a');b.box(.03,.006,-.012,.045,.001,.006,'#6a6d68')}));
  if(k==='case')g.add(STM(b=>{b.box(0,.05,0,.5,.1,.32,'#2f3a34');b.box(0,.101,0,.46,.004,.28,'#15191a');b.M=mat4(0,.1,-.165,1,1,1,0,-.35);b.box(0,.16,0,.5,.32,.04,'#37453d');b.box(0,.16,.021,.44,.27,.004,'#1b2021');b.box(0,.2,.025,.2,.05,.002,'#d9d2bc');b.M=null;for(let i=0;i<7;i++){const x=-.18+i*.06;b.cyl(x,.106,.02,.021,.021,.006,'#0c0f0f',9);if(i!==4){b.cyl(x,.14,.02,.016,.016,.085,'#4fae62',9);b.cyl(x,.19,.02,.017,.017,.018,'#c9ccc8',9)}}}));
  return g}
for(const c of Object.values(CLUE)){c.m=clueModel(c);c.m.visible=false;c.a=0;scene.add(c.m);c.y=height(c.x,c.z)+(c.h??floorAt(c.x,c.z)-height(c.x,c.z));c.m.position.set(c.x,c.y,c.z);c.m.rotation.y=c.ry}
// the lever at the power station, the steel door, its card reader, the lamps, the door of the hut, the machine that talks
const leverM=new THREE.Group(),leverA=new THREE.Group();leverM.add(STM(b=>{b.box(0,0,0,.62,.8,.16,'#5d686c');b.box(0,0,.083,.54,.72,.008,'#48535a');b.box(0,.05,.09,.06,.42,.01,'#1b1f22');b.box(0,-.3,.09,.44,.07,.006,'#c9a13a');for(const s of[-1,1])b.box(s*.2,.05,.09,.05,.3,.006,'#c9c3ae')}),leverA);
leverA.position.set(0,.05,.1);leverA.add(STM(b=>{b.box(0,.02,.1,.05,.05,.2,'#8d9490');b.cyl(0,.02,.21,.03,.03,.26,'#b8392a',10,1,0,Math.PI/2)}));leverM.position.set(LEVER.x,height(LEVER.x,LEVER.z)+1.4,LEVER.z);leverM.rotation.y=LEVER.ry;scene.add(leverM);
{const s=signText('QUARRY LINE, PUMP HOUSE 3',.5,.07,'#c9a13a','#26201a');s.position.set(0,-.3,.095);leverM.add(s)}
const glowM=(w,h,d,c)=>new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:c})),tint3=(m,c)=>m.material.color.set(c).convertSRGBToLinear();
const leverL=glowM(.05,.05,.02,'#000');leverL.position.set(.2,.29,.09);leverM.add(leverL);
const bunkD=new THREE.Group(),BD=BUNK.door;bunkD.add(STM(b=>{b.box(0,1.26,0,2.14,2.5,.1,'#5f6a66');for(const s of[-1,1]){b.box(0,1.26,s*.055,1.9,2.26,.02,'#6c7873');for(const y of[.35,2.17])b.box(0,y,s*.072,1.8,.12,.02,'#4b5552');for(const x of[-.85,.85])b.box(x,1.26,s*.072,.12,1.8,.02,'#4b5552')}b.cyl(0,1.26,.1,.2,.2,.05,'#4b5552',14,1,Math.PI/2);for(let i=0;i<3;i++)b.box(0,1.26,.13,.36,.035,.03,'#8d9490',0,0,i*Math.PI/3)}));
bunkD.position.set(BD.x,0,BD.z);scene.add(bunkD);BD.sol={x0:BD.x-1.07,x1:BD.x+1.07,z0:BD.z-.09,z1:BD.z+.09,y0:0,y1:2.6};solid(BD.sol);
const readM=new THREE.Group(),READ={x:BD.x+1.45,z:-699.28};readM.add(STM(b=>{b.box(0,0,0,.2,.3,.08,'#33383a');b.box(0,-.05,.042,.13,.02,.006,'#0c0f0f')}));const readL=glowM(.12,.04,.01,'#000');readL.position.set(0,.09,.043);readM.add(readL);readM.position.set(READ.x,1.35,READ.z);scene.add(readM);
const bulbs=BUNK.lamps.map(([x,y,z])=>{const m=glowM(1.24,.04,.1,'#000');m.position.set(x,y,z);scene.add(m);tubes.push({x,y,z,w:1.24,h:.04,d:.1,m,k:tubeKey(x,y,z)});return m});tubes.forEach(t=>tubeBy.set(t.k,t));
const hutD=new THREE.Group();hutD.add(STM(b=>{b.box(.48,1.04,0,.95,2.06,.055,'#4b5240');for(const s of[-1,1])for(const y of[.3,1.04,1.78])b.box(.48,y,s*.032,.87,.1,.012,'#3c4233');for(const s of[-1,1])b.cyl(.85,1,s*.06,.03,.03,.05,'#b9953f',9,1,Math.PI/2)}));hutD.position.set(76.02,HUT.y,HUT.z0);scene.add(hutD);HUT.door.sol={x0:76,x1:77,z0:HUT.z0-.08,z1:HUT.z0+.08,y0:0,y1:HUT.y+2.1};solid(HUT.door.sol);
const noraM=new THREE.Group();noraM.add(STM(b=>{b.box(0,.13,0,.5,.26,.34,'#4b5154');b.box(0,.262,0,.46,.005,.3,'#33383a');b.box(0,.1,-.172,.4,.1,.006,'#22272a');for(let i=0;i<4;i++)b.box(-.15+i*.05,.1,-.177,.035,.03,.012,'#c9c3ae');b.cyl(.14,.1,-.178,.035,.035,.012,'#e6e4da',12,1,Math.PI/2)}));
const noraR=[-1,1].map(s=>{const m=STM(b=>{b.cyl(0,0,0,.085,.085,.008,'#8d9490',16);b.cyl(0,.006,0,.06,.06,.01,'#4b3a2c',16);for(let i=0;i<3;i++)b.box(Math.sin(i*2.094)*.05,.012,Math.cos(i*2.094)*.05,.014,.006,.06,'#d6d8d2',i*2.094)});m.position.set(s*.11,.275,.03);noraM.add(m);return m}),noraL=glowM(.03,.03,.01,'#000');noraL.position.set(.05,.1,-.178);noraM.add(noraL);noraM.position.set(76.08,HUT.y+.785,TAPEZ);scene.add(noraM);
const tapeM=TAPES.map((t,i)=>{const g=new THREE.Group();g.add(STM(b=>{b.box(0,.025,0,.26,.05,.19,i?'#6b3a30':'#3f5a66');b.box(0,.051,0,.2,.003,.12,'#22272a')}));const s=signText(t.n,.22,.05,'#e6e1d3','#26201a');s.rotation.set(-Math.PI/2,0,Math.PI);s.position.set(0,.053,-.068);g.add(s);g.position.set(t.x,HUT.y+.785,TAPEZ-.02);g.rotation.y=(i?-1:1)*.08;scene.add(g);
  const q=g.key=STM(b=>b.box(0,0,0,.05,.016,.03,'#d0a044'));q.position.set(0,.058,.03);g.add(q);return g});
const hutL=glowM(.16,.05,.16,'#000');hutL.position.set(76.5,HUT.y+2.41,207.4);scene.add(hutL);
// how far along each thing is: lever, steel door, hut door, lamps
const mv={lever:0,door:0,hut:0,on:-1};

// ---- what the group knows ----
function canDo(id){if(!STORYID.has(id)||knows(id))return false;const c=CLUE[id],ch=chapter();
  if(c)return c.ch<=ch&&(c.ch!==4||(id==='nora'?knows('hut'):knows('door')));
  if(id==='hi')return!!hm.h;if(id.startsWith('x_'))return true;if(ch<4)return false;
  return id==='power'||(id==='door'&&knows('power'))||(id==='hut'&&knows('kane'))||((id==='end1'||id==='end2')&&knows('hut')&&knows('proof')&&!storyEnd()&&!hm.fin)}
// the host hears {k:'sty',id}
function hostStory(e){const id=String(e.id||'');if(!canDo(id))return;
  if(id==='end1'||id==='end2'){hm.fin={k:'final',got:2,c:id==='end1'?1:2,x:MASTAT.x,z:MASTAT.z,left:FINAL_HOLD};showBeacon();tell('The tape is going out. Hold the mast');howl();net.event({k:'howl'});homeT=0;return}
  const was=chapter();addStory(id);if(id==='door')wakeBunker();if(chapter()===4&&was<4)startFinal()}
function addStory(id){if(knows(id))return;hm.sy.add(id);homeT=0;onStory(id);tellNew()}
// the ones who were locked in
function wakeBunker(){for(const[x,z]of[[-583.5,-702.2],[-580.6,-702.8],[-588.4,-701.4],[-577,-706.3],[-576,-702]]){addZed(x,z,0);const q=zeds.get(zid-1);if(q)q.yaw=0}}
function storyKill(z){if(z.t===B0+3&&chapter()===4&&!knows('kane')&&!storyEnd())addStory('kane')}
function takeStory(e,quiet){const L=okStory(e.sy),f=Array.isArray(e.fn)?{k:'final',got:2,c:F(e.fn[0])===2?2:1,x:MASTAT.x,z:MASTAT.z,left:clamp(F(e.fn[1]),0,FINAL_HOLD)}:null;
  if(!!f!==!!hm.fin||f){hm.fin=f;showBeacon()}const fresh_=L.filter(i=>!hm.sy.has(i));hm.sy=new Set(L);if(quiet)storySeen();else if(fresh_.length){for(const i of fresh_)onStory(i);tellNew()}}
const storyPack=()=>({sy:[...hm.sy],fn:hm.fin?[hm.fin.c,Math.ceil(hm.fin.left)]:0});
function loadStory(L){hm.sy=new Set(okStory(L));hm.fin=null;storySeen()}
// what happens for everybody when something new is known
function onStory(id){const c=CLUE[id];if(c){log((c.ch?'In the notebook: ':'Somebody hid something: ')+c.n);sfx('pen');if(nbOn)drawBook()}
  else if(id==='power'){sfx('leverthrow',LEVER.x,1.4,LEVER.z);log('The line to the quarry has power')}else if(id==='door')sfx('steeldoor',BD.x,1.3,BD.z);
  else if(id==='kane'){sfx('pen');log('Kane is dead. You have the part, and a key to the hut by the mast')}else if(id==='hut')sfx('dooropen',76.5,HUT.y+1,HUT.z0);
  else if(id==='end1'||id==='end2'){endT=performance.now()+14000;endK=id;jobDoneSnd()}else if(id.startsWith('x_'))log('You found what was hidden')}
let endK='';const endWords=()=>ENDT[endK]||['The valley heard you','Help is on the way. Grimfield is yours: play on as long as you like.'];

// ---- voices: messages on the radio and tapes, as text while everything goes on ----
const played=new Set(),say=[];let sayT=0,sayNow=null;
const subC=el('div','');subC.id='sub';subC.hidden=true;subC.append(el('b',''),el('span',''));
function tellNew(){for(const[id,who,t,need]of RMSG)if(!played.has(id)&&need.every(knows)){played.add(id);say.push({who,t,i:0,snd:'static',wait:id==='m1'?.6:3.5})}}
function storySeen(){played.clear();say.length=0;sayNow=null;subC.hidden=true;rdClose(true);for(const[id,,,need]of RMSG)if(need.every(knows))played.add(id);for(const c of Object.values(CLUE))c.a=0;mv.on=-1;mv.lever=knows('power')?1:0;mv.door=knows('door')?1:0;mv.hut=knows('hut')?1:0;if(nbOn)drawBook()}
const lineT=s=>Math.max(2.6,1.1+s.length*.056);
function playTape(c){for(let i=say.length-1;i>=0;i--)if(say[i].c)say.splice(i,1);if(sayNow&&!sayNow.c){sayNow.i=Math.max(0,sayNow.i-1);sayNow.wait=2;say.unshift(sayNow)}sayNow=null;subC.hidden=true;sayT=0;say.unshift({who:c.n,t:c.t,i:0,snd:'tapetalk',c,wait:.7})}
function talk(dt){if(sayNow){const c=sayNow.c;if(c&&Math.hypot(c.x-me.x,c.z-me.z)>14){sayNow=null;subC.hidden=true;return}
    sayNow.s=(sayNow.s||0)-dt;if(sayNow.s<0&&sayT>.5){sayNow.s=1.75;if(sayNow.i)c?sfx(sayNow.snd,c.x,c.y,c.z):sfx(sayNow.snd)}
    if((sayT-=dt)>0)return;if(sayNow.i<sayNow.t.length){const s=sayNow.t[sayNow.i++];subC.hidden=false;txt(subC.firstChild,sayNow.who);txt(subC.lastChild,s);sayT=lineT(s)}else{subC.hidden=true;if(c)sfx('tapego',c.x,c.y,c.z);sayNow=null}return}
  if(!say.length)return;const n=say[0];if(endT>performance.now()||!n.c&&!readC.hidden)return;      // the radio waits until the paper is down
  if((n.wait-=dt)>0)return;say.shift();sayNow=n;sayT=.9;n.s=1.7;n.c?sfx(n.snd,n.c.x,n.c.y,n.c.z):sfx(n.snd)}

// ---- reading. Nothing stops meanwhile, so keep an ear open ----
const readC=el('div','');readC.id='read';readC.hidden=true;let rdT=0;
{const s=el('style','','#read{position:fixed;left:max(20px,7vw);top:50%;transform:translateY(-50%) rotate(-.7deg);width:min(410px,42vw);max-height:84vh;overflow:hidden;background:#e9e2cd;color:#2a2822;padding:24px 28px 18px;border-radius:2px;box-shadow:0 12px 40px #000a;pointer-events:none;font-size:clamp(14px,2.35vh,20px);line-height:1.33}#read h3{margin:0 0 2px;font-size:24px;line-height:1.1}#read small{display:block;color:#6d6655;font-size:15px;margin-bottom:12px}#read p{margin:0 0 10px}#read i{display:block;font-style:normal;color:#6d6655;font-size:15px;margin-top:14px}'
  +'#sub{position:fixed;left:50%;top:104px;transform:translateX(-50%);width:min(640px,50vw);text-align:center;pointer-events:none;background:#121714d9;border-radius:6px;padding:9px 18px 11px;font-size:21px;line-height:1.3;font-weight:600}#sub b{display:block;font-size:15px;color:#9fd0e6}'
  +'#styl{position:absolute;left:18px;top:172px;width:230px;font-size:16px;line-height:1.25}#styl b{display:block;font-size:18px;color:#9fd0e6}#styl i{display:block;font-style:normal;opacity:.75;font-size:14px}'
  +'#nb{left:50%;top:50%;transform:translate(-50%,-50%);width:min(900px,calc(100% - 32px));height:min(620px,calc(100vh - 32px));background:#e9e2cd;color:#2a2822;display:flex;padding:0;overflow:hidden;border:10px solid #4f2c24}#nb nav{width:320px;flex:none;overflow-y:auto;padding:18px 14px;border-right:2px solid #cfc6ab;background:#e2dac2}#nb h2{font-size:25px;margin:0 0 4px}#nb h4{margin:16px 0 4px;font-size:17px;color:#7c2f24}#nb nav p{font-size:16px;margin:0 0 6px;color:#6d6655}#nb nav button{display:block;width:100%;min-height:34px;padding:5px 10px;margin-bottom:3px;text-align:left;font-size:17px;font-weight:600;line-height:1.15;background:#0000;color:#2a2822}#nb nav button:hover{background:#d3c9ac}#nb nav button[aria-pressed=true]{background:#4f2c24;color:#f3f0e6}#nb article{flex:1;overflow-y:auto;padding:26px 32px;font-size:20px;line-height:1.4}#nb article h3{margin:0 110px 2px 0;font-size:29px;line-height:1.1}#nb article small{display:block;color:#6d6655;font-size:16px;margin-bottom:16px}#nb article p{margin:0 0 13px;font-size:20px}#nb .now{background:#d8cfb3;border-radius:4px;padding:9px 12px;font-size:17px;line-height:1.3}#nb .now b{display:block}#nbx{position:absolute;right:12px;top:10px;min-height:34px;font-size:16px;background:#4f2c24;color:#f3f0e6}');
  document.head.append(s);document.body.append(readC,subC)}
function rdOpen(c){me.rd=c.id;rdT=0;if(c.kind==='tape'){playTape(c);return}readC.replaceChildren(el('h3','',c.n),el('small','',c.at),...c.t.map(s=>el('p','',s)),el('i','','E: put it down. O: notebook'));readC.hidden=false}
function rdClose(quiet){if(!me.rd)return;const c=CLUE[me.rd];if(!quiet&&c&&c.kind!=='tape')sfx('page');me.rd=0;readC.hidden=true}

// ---- standing at something from the story ----
let styT=0,leverOn=0,leverT=0;
const styAt=()=>{const ch=chapter(),L=[];for(const c of Object.values(CLUE))if(Math.abs(c.x-me.x)<3&&Math.abs(c.z-me.z)<3&&c.m.visible)L.push({c,x:c.x,z:c.z,r:1.45});
  // looking straight at the radio is enough: in some houses a sofa or the door stands so close that it could not be reached otherwise
  if(hm.h?.radio)L.push({k:ch?'radio':'hi',x:hm.h.radio.x,z:hm.h.radio.z,r:1.7,f:ch?.93:0});
  if(ch===4){if(!knows('power'))L.push({k:'power',x:LEVER.x-.2,z:LEVER.z,r:1.3});if(!knows('door'))L.push({k:'door',x:READ.x,z:READ.z+.1,r:1.7});if(!knows('hut'))L.push({k:'hut',x:76.5,z:HUT.z0,r:1.5})}
  else if(ch){L.push({k:'door',x:READ.x,z:READ.z+.1,r:1.5},{k:'power',x:LEVER.x-.2,z:LEVER.z,r:1.1})}if(ch<4)L.push({k:'hut',x:76.5,z:HUT.z0,r:1.3});
  if(knows('hut')&&!storyEnd()&&!hm.fin)for(const t of TAPES)L.push({k:t.id,x:t.x,z:TAPEZ,r:1.2});return L};
function storyNear(){near.sty=null;if(me.car>=0||ui)return false;let b=null,bs=9;const s=Math.sin(me.yaw),c=Math.cos(me.yaw);
  for(const o of styAt()){const dx=o.x-me.x,dz=o.z-me.z,d=Math.hypot(dx,dz);if(d>o.r||walled(me.x,me.z,o.x,o.z))continue;const f=d<.3?1:(dx*s+dz*c)/d,q=d*.5+(1-f)*4;const on1=styT&&o.k==='power';if(f<(o.f||.25)&&d>.45&&!on1)continue;act1('sty',o.c?o.c.id:o.k,d,{sty:o},o.x,o.c?o.c.y+.25:me.y+1.1,o.z);if(o.k==='radio'||o.k==='hi')actL[actL.length-1].same='radio';if(on1){b=o;break}if(q<bs){bs=q;b=o}}
  near.sty=b;return!!b}
function storyHold(dt,on){const b=near.sty,hold=b&&!b.c&&(b.k==='power'||b.k.startsWith('end'))&&canDo(b.k);
  if(hold&&on('KeyE')){faceTo(b);if(!styT&&b.k==='power')gesture('lever');styT+=dt;if(b.k==='power'){const e=1-Math.exp(-dt*9),X=LEVER.x-.8;me.x+=(X-me.x)*e;me.z+=(LEVER.z-me.z)*e}      // one step to where the hands reach it
    if(styT>1.4){styT=0;if(b.k==='power')leverT=2;keys.delete('KeyE');if(b.k!=='power'){gesture('press');sfx('tapego',b.x,HUT.y+.8,b.z)}askStory(b.k)}}else styT=0;
  leverT=Math.max(0,leverT-dt);leverOn=leverT?1:hold&&b.k==='power'?clamp(styT/1.4,0,1):0}
const askStory=id=>ask({k:'sty',id});
const faceTo=b=>{if(Math.hypot(b.x-me.x,b.z-me.z)>.15)me.face=Math.atan2(b.x-me.x,b.z-me.z)};      // the body turns to what the hands do
function useStory(){const b=near.sty;if(!b)return false;faceTo(b);if(b.c){const c=b.c;if(!knows(c.id))askStory(c.id);
    gesture(c.kind==='tape'?'press':'pick');sfx(c.kind==='tape'?'tapego':'page',c.x,c.y,c.z);if(me.rd===c.id&&c.kind==='tape'){rdClose();say.length=0;sayNow=null;subC.hidden=true}else if(c.kind!=='card')rdOpen(c);else setTimeout(()=>{if(!me.st)rdOpen(c)},450);return true}
  if(b.k==='radio'){near.use={k:'radio',h:hm.h,d:0};useHome()}
  else if(b.k==='hi'){gesture('radio');sfx('radio');askStory('hi')}
  else if(b.k==='door'){if(canDo('door')){gesture('press');sfx('tapego');setTimeout(()=>askStory('door'),500)}else{gesture('press');sfx('denied',READ.x,1.3,READ.z);log(chapter()<4?'It wants a key card':'The card reader has no power. It comes from the power station')}}
  else if(b.k==='hut'){gesture('door');if(canDo('hut')){sfx('tapego',76.5,HUT.y+1,HUT.z0);setTimeout(()=>askStory('hut'),350)}else{sfx('dry');log('Locked. Something inside clicks, over and over')}}
  else if(b.k==='power'&&!canDo('power')){log('The line to the quarry. No reason to touch it yet')}
  else if(b.k.startsWith('end')&&!knows('proof')){log('Not yet. First find out what really happened, in the bunker at the quarry')}return true}
function storyTip(){if(me.rd&&CLUE[me.rd]&&CLUE[me.rd].kind!=='tape')return'\u00a0';const b=near.sty;if(!b)return'';
  if(b.c){const c=b.c,w={note:'E: read the paper',log:'E: read the book',tape:me.rd===c.id?'E: stop the tape':'E: play the tape',card:'E: take the key card',case:'E: look in the case'}[c.kind];return w+(knows(c.id)&&c.kind!=='card'&&me.rd!==c.id?' again':'')}
  if(b.k==='hi')return'E: listen to the voice on the radio';if(b.k==='radio')return count('case')?'E: hand over the case':'E: use the radio';if(b.k==='door')return canDo('door')?'E: hold up the key card':'A steel door with a card reader';if(b.k==='hut')return canDo('hut')?'E: unlock the hut':'E: try the door';
  if(b.k==='power')return canDo('power')?(styT?'Pulling the lever '+Math.round(styT/1.4*100)+'%':'Hold E to pull the lever'):'A lever: quarry line, pump house 3';
  const t=TAPES.find(t=>t.id===b.k);return styT?'Starting the tape '+Math.round(styT/1.4*100)+'%':(t.id==='end1'?'Hold E to call for help. They come, but never hear what Meridian did':'Hold E to tell the truth. Everybody hears it, but the valley stays closed')}

// ---- what to do now ----
const goal=()=>{const ch=chapter();if(storyEnd())return null;if(hm.fin)return['Hold the mast while the tape goes out','Stay close for '+Math.ceil(hm.fin.left)+' more seconds'];
  if(!ch)return hm.h?['A voice on the radio','Listen to the radio at home']:['A voice somewhere','Make a house your home. Its radio still works'];
  if(ch<4){const L=CLUES.filter(c=>c[1]===ch),left=L.filter(c=>!knows(c[0]));return['Chapter '+ch+': '+CHAPN[ch],(L.length-left.length)+' of '+L.length+' clues. Look in '+[...new Set(left.map(c=>SPOTN[c[0]]))].join(', ').replace(/, ([^,]*)$/,' and $1')]}
  const L=[];if(!knows('power'))L.push('Pull the lever for the quarry at the power station');else if(!knows('door'))L.push('Open pump house 3 at the quarry with the key card');else if(!knows('proof'))L.push('Find the papers in the bunker');
  if(!knows('kane'))L.push('Get the missing part from Kane at the raider stronghold');else if(!knows('hut'))L.push('Go up to the hut by the radio mast');else if(knows('proof'))L.push('Choose a tape in the hut by the mast');return['Chapter 4: '+CHAPN[4],L.join('. ')]};
// rings on the map: somewhere in here. Where in the ring differs, so the middle is not the answer
function storyRings(){const R=[],ch=chapter(),ring=(id,x,z,r,n)=>{const a=hash(x,z)*6.28,d=r*.6*hash(z,x);R.push({x:x+Math.cos(a)*d,z:z+Math.sin(a)*d,r,n,c:CLUE[id]&&!CLUE[id].ch?'#d9a8e6':'#9fd0e6'})};
  for(const[id,x,z]of STASH)if(knows('s_'+id)&&!knows('x_'+id))ring('s_'+id,x,z,22,'Something hidden');if(storyEnd())return R;
  if(ch>0&&ch<4)for(const c of CLUES)if(c[1]===ch&&!knows(c[0])&&!(c[0]==='card'&&!knows('order')))ring(c[0],c[3],c[4],32,'Clue');
  if(ch===4){if(!knows('power'))ring('power',LEVER.x,LEVER.z,30,'Lever');else if(!knows('proof'))ring('door',BD.x,BD.z,30,'Pump house 3');if(!knows('kane'))ring('kane',CAMPS[2].x,CAMPS[2].z,26,'Kane');else ring('hut',76.5,208,22,'Nora’s hut')}return R}
function drawRings(q,X,k,u,text){for(const o of storyRings()){q.beginPath();q.arc(X(o.x),X(o.z),Math.max(o.r*k,9*u),0,7);q.fillStyle=o.c+'2e';q.fill();q.lineWidth=5*u;q.strokeStyle='#141815';q.stroke();q.lineWidth=2.6*u;q.strokeStyle=o.c;q.stroke();text(o.n,X(o.x),X(o.z)-Math.max(o.r*k,9*u)-9*u,14,o.c)}}

// ---- the notebook ----
const nbC=el('section','card');nbC.id='nb';nbC.hidden=true;document.body.append(nbC);const styl=el('div');styl.id='styl';$('hud').append(styl);let nbOn=false,nbSel='now';
function drawBook(){const nav=el('nav'),art=el('article'),open=(id,n)=>{const b=btn(n,()=>{nbSel=id;sfx('page');drawBook()});b.setAttribute('aria-pressed',nbSel===id);nav.append(b)},gl=goal(),ch=chapter(),top=nbC.firstChild?.scrollTop||0;
  nav.append(el('h2','','Notebook'));{const d=el('div','now');d.append(el('b','',gl?gl[0]:'The story is told'),el('span','',gl?gl[1]:'But there may still be notes from other people out there'));nav.append(d)}
  const pages={};for(const[id,who,t,need]of RMSG)if(need.every(knows))pages[id]=[who,id[0]==='m'?'On the radio':'An answer',t];
  const ofCh=[['m1'],['m2'],['m3'],['m4','power','door','kane','hut','end1','end2','r1','r2']];
  for(let c=1;c<=Math.min(4,ch);c++){nav.append(el('h4','','Chapter '+c+': '+CHAPN[c]));open(ofCh[c-1][0],'Nora on the radio');
    for(const q of CLUES)if(q[1]===c&&knows(q[0])){pages[q[0]]=[q[7],q[8],q[9]];open(q[0],q[7])}
    for(const id of ofCh[c-1].slice(1)){if(STEPS[id]&&knows(id)){pages[id]=[STEPS[id][0],'What we did',[STEPS[id][1]]];open(id,STEPS[id][0])}else if(pages[id])open(id,pages[id][0])}
    const left=CLUES.filter(q=>q[1]===c&&!knows(q[0])).length;if(left&&c<4)nav.append(el('p','',left+(left===1?' clue':' clues')+' still to find'))}
  const sd=CLUES.filter(q=>!q[1]&&knows(q[0]));nav.append(el('h4','','Other people'));if(!sd.length)nav.append(el('p','','People hid things before they left. Look for notes.'));
  for(const q of sd){const got=knows('x_'+q[0].slice(2));pages[q[0]]=[q[7],q[8]+(got?'. We found it.':'. Not found yet. There is a ring on the map.'),q[9]];open(q[0],q[7]+(got?' ✓':''))}
  if(!pages[nbSel])nbSel=[...hm.sy].reverse().find(i=>pages[i])||Object.keys(pages)[0]||'now';for(const b of nav.querySelectorAll('button'))b.setAttribute('aria-pressed',pages[nbSel]&&b.textContent.replace(' ✓','')===(nbSel[0]==='m'?'Nora on the radio':pages[nbSel][0])&&(nbSel[0]!=='m'||b===nav.querySelectorAll('button')[[...nav.querySelectorAll('button')].indexOf(b)]));
  if(pages[nbSel]){const[n,w,t]=pages[nbSel];art.append(el('h3','',n),el('small','',w),...t.map(s=>el('p','',s)))}else art.append(el('h3','','Nothing yet'),el('p','',hm.h?'The radio at home is making a noise. Go and listen to it.':'Houses still have radios. Hold E at a bed to make a house your home, then listen.'));
  const x=btn('Close (O)',()=>closeBag());x.id='nbx';nbC.replaceChildren(nav,art,x);nav.scrollTop=top}
function openBook(){if(me.st||mode==='menu'||me.car>=0&&me.seat===0)return;rdClose(true);if(mapOn)showMap(false);nbOn=true;me.rd='nb';nbSel=[...hm.sy].pop()||'now';if(nbSel==='hi')nbSel='m1';ui={loot:null,book:1};keys.clear();fire=me.aim=false;searching=null;nbC.hidden=false;sfx('page');drawBook();if(document.pointerLockElement)document.exitPointerLock()}
function shutBook(){if(!nbOn)return;nbOn=false;nbC.hidden=true;if(me.rd==='nb')me.rd=0;sfx('page')}

// ---- how reading looks. Returns a name for blend() ----
GEST.press=.7;GEST.lever=1.5;
function readPose(m,id,t){const kind=id==='nb'?'nb':CLUE[id]?.kind;if(!kind||kind==='tape'||kind==='card')return'';hideArms(m);
  const bk=kind==='nb'?'nbook':kind==='log'?'lbook':'';
  const o=bk?prop(m,bk,bk):prop(m,'paper','paper'),c=V(0,.28+Math.sin(t*1.3)*.004,.38),w=bk?.165:.1;setAt(o,c.x,c.y,c.z,V(0,.72,-.7).normalize());m.head.rotation.set(.32,0,Math.sin(t*.7)*.03);grab(m,'R',-w,c.y-.03,c.z-.03,V(0,.7,.72));grab(m,'L',w,c.y-.03,c.z-.03,V(0,.7,.72));return kind}
function storyGesture(m,k,p){const e=pulse(0,.35,.6,1,p);hideArms(m);
  if(k==='press'){m.up.rotation.x+=.12*e;m.head.rotation.x=.14*e;hand(m,'R',V(lerp(-.23,-.04,e),lerp(-.06,.12,e),lerp(.05,.52,e)));return true}
  if(k==='lever'){const g=ease(0,.2,p)*(1-ease(.88,1,p)),d=ease(.25,.85,p);m.up.rotation.x+=(.05+.28*d)*g;m.head.rotation.x=.1*g;const y=lerp(.52,.1,d);hand(m,'R',V(lerp(-.23,-.09,g),lerp(-.06,y,g),lerp(.05,.46,g)));hand(m,'L',V(lerp(.23,.09,g),lerp(-.06,y,g),lerp(.05,.46,g)));return true}return false}

// ---- every frame: what is where, what moves ----
let stySay=0,homeCr=3,repT=0,finT=0,heardT=null;
function simStory(dt,now){
  if(mode==='menu'){for(const c of Object.values(CLUE))c.m.visible=false;return}
  const ch=chapter(),held=new Set([me.rd,...[...mates.values()].map(m=>m.rd)]);
  for(const c of Object.values(CLUE)){const d=Math.hypot(c.x-cam.position.x,c.z-cam.position.z);let v=d<46&&(!c.ch||c.ch<=ch)&&!(c.kind==='card'&&knows(c.id));if(v&&(c.kind==='note'||c.kind==='log'||c.kind==='photo')&&held.has(c.id))v=false;      // somebody holds it
    c.m.visible=v;if(!v)continue;
    if(c.kind==='tape'){const on=sayNow?.c===c||say[0]?.c===c;if(on)for(const r of c.m.u.reels)r.rotation.y+=dt*3.4;c.m.u.key.position.y=on?.073:.078}}
  // a friend plays a tape close by: everybody who stands there hears it
  {let h=null;for(const m of mates.values())if(m.rd&&CLUE[m.rd]?.kind==='tape'&&Math.hypot(m.x-me.x,m.z-me.z)<12)h=m.rd;if(h!==heardT){heardT=h;if(h&&sayNow?.c?.id!==h)playTape(CLUE[h])}}
  if(me.rd&&me.rd!=='nb'){const c=CLUE[me.rd];rdT+=dt;if(!c||me.st||me.car>=0||me.hurt>.6||fire||me.aim||Math.hypot(c.x-me.x,c.z-me.z)>2.6)rdClose();else if(c.kind==='tape'&&rdT>1.5&&sayNow?.c!==c&&say[0]?.c!==c)me.rd=0}
  if(nbOn&&(me.st||me.hurt>.8))closeBag();
  talk(dt);if(subC.m!==mapOn){subC.m=mapOn;subC.style.width=mapOn?'20vw':''}subC.style.left=mapOn?'88%':readC.hidden?'50%':'72%';
  // doors, lever, lamps
  const go=(k,to,v)=>{if(mv[k]===to)return false;mv[k]+=clamp(to-mv[k],-dt*v,dt*v);return true};
  go('lever',knows('power')?1:leverOn,knows('power')?3:2.2);leverA.rotation.x=lerp(-.85,.85,smooth(mv.lever));go('door',knows('door')?1:0,.62);bunkD.position.x=BD.x-2.06*smooth(mv.door);BD.sol.off=mv.door>.55;
  {const s=BD.sol,x=bunkD.position.x;if(mv.door>=1&&s.x0!==x-1.07&&!BD.in){BD.in=true}}
  go('hut',knows('hut')?1:0,1.5);hutD.rotation.y=-1.75*smooth(mv.hut);HUT.door.sol.off=mv.hut>.3;
  const pw=knows('power'),kd=knows('door'),hu=!storyEnd(),on=(pw?1:0)+(kd?2:0)+(knows('hut')?4:0)+(hu?8:0);if(on!==mv.on){mv.on=on;tint3(leverL,pw?'#5fd06a':'#8a2a20');tint3(readL,kd?'#5fd06a':pw?'#e0a030':'#1a1d1e');for(const b of bulbs)tint3(b,pw?'#f4f6e6':'#3c4040');tint3(noraL,'#e05038');tint3(hutL,'#ffdf9a')}
  if(pw&&bulbs[1]&&Math.hypot(me.x-BD.x,me.z-BD.z)<40)tint3(bulbs[1],Math.sin(now/90)*Math.sin(now/370)>.72?'#6a6c64':'#f4f6e6');     // one of them never was any good
  if(Math.hypot(me.x-76,me.z-207)<30){const r=hm.fin?5:storyEnd()?0:1.5;for(const q of noraR)q.rotation.y+=dt*r;if(r&&(stySay-=dt)<0){stySay=rand(1.2,2.2);sfx('reel',76.1,HUT.y+.9,TAPEZ)}tapeM.forEach((m,i)=>m.key.position.y=(hm.fin?.c===i+1)?.05:.058)}
  // the radio at home calls until somebody listens
  if(!ch&&hm.h?.radio&&(homeCr-=dt)<0){homeCr=rand(5,8);if(Math.hypot(me.x-hm.h.radio.x,me.z-hm.h.radio.z)<24){sfx('homestatic',hm.h.radio.x,1.5,hm.h.radio.z);if(!me.safe&&!homeCr.said&&(styl.said|0)<2){styl.said=(styl.said|0)+1;log('The radio at home is making a noise')}}}
  // looking into a hidden box crosses it off for everybody
  if(ui?.loot?.box?.stash){const id='x_'+ui.loot.box.stash;if(!knows(id)&&!styl[id]){styl[id]=1;askStory(id)}}else for(const[id]of STASH)if(styl['x_'+id]&&!knows('x_'+id))styl['x_'+id]=0;
  // the goal, at the left edge
  {const gl=me.safe||endT>now||!readC.hidden?null:goal(),key=gl?gl.join():'';if(styl.k!==key){styl.k=key;styl.replaceChildren(...(gl?[el('b','',gl[0]),el('span','',gl[1]),el('i','','O: notebook')]:[]))}}
  if(hm.fin&&net.host===false)hm.fin.left=Math.max(0,hm.fin.left-(Math.hypot(me.x-hm.fin.x,me.z-hm.fin.z)<14?dt:0))}
// the host: holding the mast, and the answer that comes some time after
function hostStoryTick(dt,pl,up){if(storyEnd()&&!knows('rep')&&(repT+=dt)>28){repT=0;addStory('rep')}
  if(!hm.fin||(finT-=dt)>0)return;finT=.5;simFinal(hm.fin,.5,pl,up)}
function storyWon(){const id=hm.fin.c===2?'end2':'end1',n=everyone().length;hm.fin=null;hm.won=true;showBeacon();repT=0;
  for(const it of[{k:'coin',n:120},{k:'band',n:4},{k:'am5',n:60},{k:'am9',n:40},{k:'beansh',n:3},{k:'scrap',n:6+n}]){const left=hm.h?stow(okItem(it)):it.n;if(left)hostDrop({...it,n:left},75.6+rand(-.6,.6),207+rand(-.8,.8))}
  addStory(id);tell(hm.h?'A reward is in the storage chest at home':'A reward lies in the hut');callDrop();bagDirty=true}
setTimeout(()=>Object.assign(GF,{story:{CLUE,CLUES,STASH,RMSG,knows,chapter,goal,canDo,hostStory,addStory,storyRings,openBook,drawBook,mv,say,near:styAt,sub:subC,read:readC,get now(){return sayNow},LEVER,BUNK,HUT,TAPES,root:scene}}),0);
