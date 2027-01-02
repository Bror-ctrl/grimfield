// ---------- the quest, second half: the generator (mission 5), the dish (6) and Shelter Nine (8). Tom Hask at the quarry (7) is in tom.js ----------
// Included after jonas.js. What is known stands in hm.sy like the rest of the quest (story.js). What moves is in Q9: the host decides, packQ9() sends it
// along with every picture of the world. Places: shelter.js. A player asks with ask9(). Panels (needles, dish, meter, key pad, computer) are `pan9`.
const Q9={gen:{on:0,p:0,n:[0,0,0],v:[.5,.5,.5],d:[0,0,0],hot:0,dt:0,wave:0,said:0},dish:{a:0,e:0},cr:{s:0,t:0},bl:0,bcd:0,o:0,i:0,hiss:0,oa:0,ia:0,shut:0,wait:0},G9=Q9.gen;
for(const id in PRE9)STORYID.add(id);
hm.bk={items:[],cap:60};hm.md=0;hm.kp=null;
const by9=(x,z,r,y)=>Math.hypot(me.x-x,me.z-z)<r&&(y===undefined||Math.abs(me.y-y)<1.6);
const ask9=e=>net.host?hostQ(e,net.id):net.event({k:'q9',...e});
Object.assign(SFX,{
  crank:[{ref:4,max:60,len:1.6},(q,t)=>{for(let i=0;i<7;i++){os(q,t+i*.19,.34,.14,62+i*4,{type:'sawtooth',lp:520});nz(q,t+i*.19,.18,.09,420)}}],
  cough:[{ref:5,max:80,len:1.8},(q,t)=>{for(const u of[0,.22,.5,.95]){os(q,t+u,.42,.2,70-u*20,{to:30,type:'sawtooth',lp:600});nz(q,t+u,.3,.18,300,{type:'lowpass'})}}],
  valve:[{ref:2,max:14,len:.25},(q,t)=>{nz(q,t,.07,.16,2600,{to:1700,q:5,a:.03});click(q,t+.12,.12,1500)}],
  bigswitch:[{ref:4,max:70,len:1.4,echo:.2},(q,t)=>{click(q,t,.7,500);os(q,t,.6,.3,90,{to:45});nz(q,t+.02,.4,.2,900);os(q,t+.35,.14,1,50,{type:'sawtooth',lp:300,a:.3});crackle(q,t+.1,.25,20,3600,.4)}],
  bigdoor:[{ref:4,max:60,len:2},(q,t)=>{nz(q,t,.16,1.7,300,{to:180,q:1.5,a:.15});os(q,t,.16,1.6,48,{type:'sawtooth',lp:240,a:.2});os(q,t+1.6,.7,.3,70,{to:34});click(q,t+1.6,.5,420)}],
  liftdoor:[{ref:3,max:30,len:1.2},(q,t)=>{os(q,t,.12,1,120,{to:210,type:'sawtooth',lp:700,a:.08});nz(q,t,.1,1,1400,{q:1,a:.1});click(q,t+1,.35,700)}],
  airlock:[{ref:4,max:40,len:3.2},(q,t)=>{nz(q,t,.34,2.7,5200,{q:.6,a:.12});nz(q,t,.2,2.6,900,{to:2400,q:.8,a:.3});os(q,t+2.8,.16,.14,880);os(q,t+2.97,.16,.24,1320)}],
  alarmb:[{ref:6,max:60,len:.6},(q,t)=>{os(q,t,.16,.24,620,{type:'square',lp:1500});os(q,t+.28,.16,.24,470,{type:'square',lp:1500})}],
  key9:[{ref:2,max:12,len:.15},(q,t,f=1)=>os(q,t,.12,.08,980*(+f||1),{type:'square',lp:2600})],
  turnkey:[{ref:2,max:16,len:.8},(q,t)=>{click(q,t,.2,2400);for(let i=0;i<3;i++)click(q,t+.2+i*.09,.16,1700+i*200);os(q,t+.55,.5,.16,140,{to:70});click(q,t+.55,.5,600)}],
  typed:[{ref:1.5,max:9,len:.1},(q,t)=>{click(q,t,.16,1900+Math.random()*700);click(q,t+.03,.07,1200)}],
  ready9:[{ref:2,max:20,len:1},(q,t)=>{os(q,t,.1,.14,660);os(q,t+.16,.1,.14,880);os(q,t+.32,.12,.4,1320)}],
  spark9:[{ref:3,max:30,len:.4},(q,t)=>{crackle(q,t,.5,40,4200,.25);nz(q,t,.2,.2,2600)}]});

// ---- words everybody hears, out of the radio on their belt ----
const WHO9={j:'Jonas, on the radio',v:'Shelter Nine'};
function sayQ(id){if(!Object.hasOwn(QREC,id)||mode==='menu')return;say.push({id,r:{...QREC[id],who:QREC[id].who||WHO9[id[0]]||'Jonas'},c:null,wait:.15})}
const sayAll=id=>{net.event({k:'q9s',id});sayQ(id)};

// ---- what moves or lights up ----
const lit9=(w,h,d,c,x,y,z,par)=>{const m=glowM(w,h,d,c);m.position.set(x,y,z);par?.add(m);return m},mk9=(f,x,y,z,ry,par=scene)=>{const g=new THREE.Group();if(f)g.add(STM(f));g.position.set(x,y,z);g.rotation.y=ry||0;par.add(g);return g};
// the panel on the generator: three needles, three valves, three lamps
const gpan=mk9(b=>{for(const s of[-1,0,1]){b.cyl(s*.5,.12,.002,.2,.2,.02,'#22272a',20,1,Math.PI/2);b.cyl(s*.5,.12,.014,.18,.18,.006,'#e6e0cc',20,1,Math.PI/2);for(let i=0;i<9;i++){const a=(i-4)*.32;b.box(s*.5+Math.sin(a)*.145,.12+Math.cos(a)*.145,.019,.014,.045,.002,Math.abs(i-4)<2?'#3f8a4a':'#a8382a',0,0,-a)}}},GENR.x,1.42,GENR.z+.95,0);
const gNeed=[-1,0,1].map(s=>{const g=mk9(b=>{b.box(0,.06,0,.012,.15,.004,'#1b1d1e');b.cyl(0,0,0,.02,.02,.008,'#1b1d1e',8,1,Math.PI/2)},s*.5,.12,.024,0,gpan);return g}),
  gValve=[-1,0,1].map(s=>mk9(b=>{b.cyl(0,0,-.03,.02,.02,.09,'#8d9490',7,1,Math.PI/2);for(let i=0;i<10;i++){const a=i*.628;b.box(Math.sin(a)*.085,Math.cos(a)*.085,.02,.058,.024,.024,'#b8392a',0,0,-a)}for(let i=0;i<3;i++)b.box(0,0,.02,.16,.018,.018,'#b8392a',0,0,i*1.047)},s*.5,-.38,.05,0,gpan)),
  gLamp=[-1,0,1].map(s=>lit9(.05,.03,.02,'#3a1512',s*.5,-.13,.02,gpan));
for(const[i,t]of['FUEL','WATER','LOAD'].entries()){const s=signText(t,.3,.07,'#454f4c','#e6dfca');s.position.set((i-1)*.5,-.21,.018);gpan.add(s)}
// the dish: it turns on its foot, and tips
const dishG=mk9(b=>{b.box(0,-.05,0,.24,.16,.24,'#5a6064')},TMAST.dish[0],0,TMAST.dish[1],-Math.PI/2),dishT=mk9(b=>{b.cyl(0,0,.16,.09,.09,.3,'#5a6064',9,1,Math.PI/2);const n=18,P=(r,i)=>{const a=i/n*6.283;return[Math.sin(a)*r,Math.cos(a)*r,.3+r*r*.34]};for(let i=0;i<n;i++)for(const[r0,r1]of[[.02,.4],[.4,.8],[.8,1.12]]){const A=P(r0,i),B=P(r0,i+1),C=P(r1,i),D=P(r1,i+1);b.add(tri([...A,...B,...D,...A,...D,...C]),ID,'#dcdcd4');b.add(tri([...A,...D,...B,...A,...C,...D]),ID,'#a9aca6')}
    for(let i=0;i<3;i++){const a=i*2.094,s=[Math.sin(a)*.95,Math.cos(a)*.95,.62],e=[0,0,1.25],L=Math.hypot(s[0],s[1],e[2]-s[2]);b.M=new THREE.Matrix4().compose(new THREE.Vector3(s[0]/2,s[1]/2,(s[2]+e[2])/2),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(-s[0],-s[1],e[2]-s[2]).normalize()),new THREE.Vector3(1,1,1));b.cyl(0,0,0,.016,.016,L,'#8d9490',6);b.M=null}b.cyl(0,0,1.28,.07,.1,.2,'#33393b',10,1,Math.PI/2)},0,.22,0,0,dishG);
const dWheel=[-1,1].map(s=>mk9(b=>{for(let i=0;i<12;i++){const a=i*.5236;b.box(0,Math.cos(a)*.13,Math.sin(a)*.13,.024,.024,.074,'#c9a13a',0,a)}for(let i=0;i<2;i++)b.box(0,0,0,.02,i?.25:.02,i?.02:.25,'#8d9490');b.cyl(.03,0,.13,.014,.014,.09,'#26282a',6,1,0,Math.PI/2)},TMAST.x-TMAST.half+.34,0,TMAST.z+s*.17,0)),dLamp=[0,1,2].map(i=>lit9(.02,.05,.07,'#2a2018',TMAST.x-TMAST.half+.285,0,TMAST.z+(i-1)*.14));dLamp.forEach(m=>scene.add(m));
const mastDown=()=>{const y=TMAST.y;dishG.position.y=y+1.1;dWheel.forEach(w=>{w.position.y=y+.78});dLamp.forEach(l=>{l.position.y=y+1.02})};mastDown();
// the meter in the hut
const METER={x:76.85,z:HUT.z1-.42},metM=mk9(b=>{b.bev(0,.13,0,.36,.26,.2,'#3d4a3a');b.box(0,.16,.102,.28,.14,.006,'#e6e0cc');b.box(0,.05,.104,.3,.03,.006,'#2b302c');for(let i=0;i<8;i++)b.box(-.11+i*.031,.205,.107,.005,.022,.002,i>5?'#3f8a4a':'#33393b')},METER.x,HUT.y+.79,METER.z,Math.PI),metN=mk9(b=>{b.box(0,.05,0,.006,.1,.003,'#a8382a')},0,.1,.11,0,metM);
// the doors inside: two halves that slide up into the wall, one after the other. [x, z, along x?]
const LOCKD=[[-585.5,-702,0],[-578.5,-702,0],[-582,-704.5,1]].map(([x,z,hor])=>{const g=new THREE.Group(),half=()=>STM(b=>{b.box(0,0,0,2.06,1.18,.07,'#6c7873');for(const s of[-1,1]){b.box(0,0,s*.04,1.8,.9,.012,'#5f6a66');b.box(0,-.5,s*.042,2.02,.1,.012,'#c9a13a');for(let i=0;i<8;i++)b.box(-.88+i*.25,-.5,s*.0425,.1,.1,.012,'#26282a',0,0,.5)}});const a=half(),c=half();c.position.z=.02;g.add(a,c);g.position.set(x,.13,z);g.rotation.y=hor?0:Math.PI/2;scene.add(g);const s={x0:x-(hor?1.03:.08),x1:x+(hor?1.03:.08),z0:z-(hor?.08:1.03),z1:z+(hor?.08:1.03),y0:0,y1:2.5};solid(s);const l=[-1,1].map(q=>lit9(.3,.07,.03,'#5a1a14',0,2.5,q*.17,g));return{g,a,c,s,l,x,z}});
const BOPEN={x0:BD.x-1.25,x1:BD.x-1.03,z0:BD.z,z1:BD.z+2.1,y0:0,y1:2.6,off:true};solid(BOPEN);      // where the big door stands when it is open
const KEYM=mk9(b=>{b.cyl(0,0,.05,.012,.012,.1,'#b9953f',7,1,Math.PI/2);b.cyl(0,0,.12,.035,.035,.014,'#b9953f',10,1,Math.PI/2);b.box(0,-.07,.11,.02,.08,.01,'#8d9490')},READ.x,1.29,READ.z+.04,0);KEYM.visible=false;
const padL=readM.children[1],INB={x:BD.x+1.5,z:-700.66},inbM=mk9(b=>{b.box(0,0,0,.2,.3,.07,'#33383a');b.cyl(0,-.03,-.04,.055,.055,.03,'#3f8a4a',12,1,Math.PI/2)},INB.x,1.35,INB.z,0);
const B9L=lit9(.5,.12,.1,'#3a1512',BD.x,2.78,-700.72);scene.add(B9L);{const s=lit9(.24,.05,.06,'#3a1512',BD.x,2.62,-699.3);scene.add(s);B9L.out=s}
// lamps in the rooms behind, like those in the front
for(const[x,y,z]of DEEP9.lamps){const m=glowM(1.24,.04,.1,'#3c4040');m.position.set(x,y,z);scene.add(m);const t={x,y,z,w:1.24,h:.04,d:.1,m,k:tubeKey(x,y,z)};tubes.push(t);tubeBy.set(t.k,t)}
const TUBE9=tubes.filter(t=>t.m&&inBunk(t.x,t.z));
// the cabinet for everything we own, the computer's screen, and the board over it
const STO9={x:-591.7,z:-725.06},stoM=mk9(b=>{const c='#4c6355';b.box(0,.95,-.27,1.7,1.9,.03,c);for(const s of[-1,1])b.box(s*.85,.95,0,.03,1.9,.56,c);for(const y of[.06,.5,.95,1.4,1.88])b.box(0,y,0,1.68,.035,.54,y>1.8?c:'#5f766a');for(let i=0;i<11;i++){const y=[.09,.53,.98,1.43][i%4],x=-.62+(i%3)*.6+hash(i,2)*.08;b.box(x,y+.13,-.04,.28+hash(i,4)*.16,.22+hash(i,5)*.06,.34,['#8a6a48','#546d5e','#7c5a3c','#5d686c'][i%4])}},STO9.x,.13,STO9.z,0),stoD=[-1,1].map(s=>mk9(b=>{b.box(s*-.42,0,0,.83,1.84,.025,'#546d5e');for(const y of[-.7,.7])b.box(s*-.42,y,.016,.7,.05,.006,'#4c6355');b.box(s*-.76,0,.03,.03,.2,.03,'#c9cfd0')},s*.85,.96,.29,0,stoM));
solid({x0:STO9.x-.87,x1:STO9.x+.87,z0:STO9.z-.3,z1:STO9.z+.32,y0:0,y1:2});{const s=signText('SHELTER STORE',.7,.1,'#546d5e','#efece0');s.position.set(-.42,.5,.02);stoD[1].add(s)}
const cv9=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return{c,q:c.getContext('2d'),t}},PCT=cv9(256,160),BOT=cv9(512,220);
const PC9={x:-572.9,z:-702.5,sx:-572.8,sz:-701.62},pcM=new THREE.Mesh(new THREE.PlaneGeometry(.47,.29),new THREE.MeshBasicMaterial({map:PCT.t}));pcM.position.set(PC9.x,1.15,-702.59);scene.add(pcM);
const boM=new THREE.Mesh(new THREE.PlaneGeometry(2.5,1.08),new THREE.MeshBasicMaterial({map:BOT.t}));boM.position.set(-572.8,2.15,-704.34);scene.add(boM);scene.add(mk9(b=>b.box(0,0,-.03,2.62,1.2,.05,'#33393b'),-572.8,2.15,-704.345));
const SHELT=[['1',60,60,0],['2',120,118,1],['3',176,52,0],['4',214,150,1],['5',262,84,0],['6',300,160,0],['7',338,66,1],['8',376,128,0],['9',420,70,2],['10',456,150,0],['11',92,172,0],['12',170,178,0]];
let scr9='';
function drawPC(){const on=knows('gpower'),s=on?pan9?.k==='pc'?'use'+pan9.st+(pan9.n||0):pcBusy()?'busy':knows('cure')?'done':'idle':'off';if(s===scr9)return;scr9=s;const q=PCT.q;q.fillStyle=on?'#0b2016':'#0c0f10';q.fillRect(0,0,256,160);if(on){q.fillStyle='#7fe0a0';q.font='700 20px monospace';q.fillText('SHELTER 9',14,30);q.font='16px monospace';const T=knows('cure')?['12 SHELTERS','4 ANSWER','THE CURE IS','ON ITS WAY']:s.startsWith('use1')?['PASSWORD:','*'.repeat(pan9.n||0)]:['HALDEN INSTITUTE','LOCKED'];T.forEach((t,i)=>q.fillText(t,14,62+i*23))}PCT.t.needsUpdate=true;
  const b=BOT.q,c=knows('cure');b.fillStyle=on?'#10201c':'#121617';b.fillRect(0,0,512,220);b.strokeStyle=on?'#2f5d46':'#23292a';b.lineWidth=2;for(let i=0;i<9;i++){b.beginPath();for(let x=0;x<=512;x+=16)b.lineTo(x,20+i*26+Math.sin(x*.016+i*1.3)*12);b.stroke()}
  b.textAlign='center';b.font='700 15px sans-serif';for(const[n,x,y,k]of SHELT){const L=on&&(k===2||c&&k);b.fillStyle=L?k===2?'#ffd777':'#7fe0a0':'#3b4744';b.beginPath();b.arc(x,y,L?9:6,0,7);b.fill();b.fillStyle=L?'#efece0':'#5a6a64';b.fillText(n,x,y+27)}BOT.t.needsUpdate=true}
const pcBusy=()=>[...mates.values()].some(m=>m.rd==='pc');

// ---- panels ----
let pan9=null;const PAN9=new Set(['gen','dish','meter','pad9','pc']);for(const k of PAN9)RDID.add(k);
const p9C=el('div','');p9C.id='p9';p9C.hidden=true;document.body.append(p9C);
document.head.append(el('style','','#p9{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);background:#1b201df2;border:2px solid #4a4f3f;border-radius:6px;padding:12px 20px 10px;pointer-events:none;font-weight:600;min-width:min(420px,80vw);text-align:center}@media(max-width:1100px){#p9:not(.pc){bottom:112px!important}}#p9 b{font-size:15px;color:#e8b765}#p9 p{margin:8px 0 0;font-size:17px}#p9 .g3{display:flex;gap:22px;justify-content:center;margin-top:6px}#p9 .g3>div{width:128px;padding:6px 4px 8px;border-radius:5px;border:2px solid #0000}#p9 .g3>div.on{border-color:#e8b765;background:#2b302a}#p9 .fc{position:relative;width:110px;height:58px;margin:0 auto;overflow:hidden}#p9 .fc:before{content:"";position:absolute;left:0;top:0;width:110px;height:110px;border-radius:50%;background:conic-gradient(from -90deg,#a8382a 0 42deg,#c9a13a 42deg 62deg,#4f9a58 62deg 118deg,#c9a13a 118deg 138deg,#a8382a 138deg 180deg,#0000 180deg);-webkit-mask:radial-gradient(circle,#0000 38px,#000 39px);mask:radial-gradient(circle,#0000 38px,#000 39px)}#p9 .fc i{position:absolute;left:53px;bottom:2px;width:4px;height:46px;background:#f3f0e6;border-radius:2px;transform-origin:50% 100%}#p9 .vb{height:7px;margin:7px 8px 0;background:#0d100f;border-radius:3px}#p9 .vb i{display:block;height:100%;background:#9fd0e6;border-radius:3px}#p9 .pg{height:10px;background:#0d100f;border-radius:3px;margin-top:10px;overflow:hidden}#p9 .pg i{display:block;height:100%;background:#8fd08a}'
  +'#p9 .sig{height:22px;margin-top:8px}#p9 .sig i{background:linear-gradient(90deg,#5d6f4a,#c9a13a 60%,#8fd08a)}#p9 .sig u{position:absolute;top:0;bottom:0;width:3px;background:#fff}#p9 .l3{display:flex;gap:18px;justify-content:center;margin-top:10px}#p9 .l3 i{width:26px;height:26px;border-radius:50%;background:#2a2018}#p9 .kp{display:grid;grid-template-columns:repeat(3,46px);gap:6px;justify-content:center;margin-top:8px}#p9 .kp i{font-style:normal;height:38px;line-height:38px;border-radius:4px;background:#3a4140;font-size:20px}#p9 .kp i.on{background:#e8b765;color:#1b201d}#p9 .rd{font:700 34px/1.1 monospace;letter-spacing:12px;background:#0b2016;color:#7fe0a0;border-radius:4px;padding:6px 0 6px 12px;margin-top:8px;min-height:38px}'
  +'#p9.pc{bottom:auto;top:50%;transform:translate(-50%,-50%);width:min(760px,86vw);background:#07150ef5;border:12px solid #cfcbbd;border-radius:16px;color:#7fe0a0;font:600 20px/1.45 monospace;text-align:left;padding:22px 28px;min-height:min(360px,60vh)}#p9.pc b{color:#b6f5cb;font-size:22px}#p9.pc p{font-size:20px}#p9.pc .bd{display:grid;grid-template-columns:1fr 1fr;gap:2px 30px;margin-top:12px;font-size:18px}#p9.pc .bd .k{color:#ffd777}#p9.pc .bd .x{opacity:.42}#p9.pc .lo{top:0}'));
function panOn(k,o){if(pan9||me.st)return;rdClose(true);pan9={k,t:0,...o};me.rd=k;p9C.className=k==='pc'?'pc':'';p9C.replaceChildren();p9C.hidden=false;pan9.key=0}
function panOff(){if(!pan9)return;const k=pan9.k;pan9=null;p9C.hidden=true;if(me.rd===k)me.rd=0;scr9=''}
// keys a panel uses for itself, before the game sees them
addEventListener('keydown',e=>{if(!pan9||!playing||ui||e.repeat&&pan9.k!=='pc')return;const P=pan9;let hit=false;
  if(P.k==='pad9'){const n=/^(Digit|Numpad)(\d)$/.exec(e.code);if(n){padKey(n[2]);hit=true}else if(e.code==='Backspace'){P.s='';hit=true}}
  else if(P.k==='pc'&&P.st===1&&/^(Key|Digit|Space|Quote|Numpad\d)/.test(e.code)){pcKey();hit=true}
  else if(P.k==='gen'&&/^(Digit|Numpad)[123]$/.test(e.code)){P.i=+e.code.slice(-1)-1;hit=true}
  else if(P.k==='gen'&&(e.code==='KeyA'||e.code==='KeyD'||e.code==='ArrowLeft'||e.code==='ArrowRight')){P.i=clamp(P.i+(e.code==='KeyA'||e.code==='ArrowLeft'?-1:1),0,2);hit=true}
  if(hit){e.stopImmediatePropagation();e.preventDefault()}},true);
function pan9Wheel(e){if(pan9?.k!=='gen')return!!pan9;const P=pan9;P.w=clamp((P.w||0)+(e.deltaY>0?-1:1),-4,4);return true}
const hold9=(a,b)=>playing&&(keys.has(a)||keys.has(b))?1:0;
function pan9Tick(dt){const P=pan9;if(!P)return;if(me.rd!==P.k||me.st||me.hurt>.6||ui||me.aim||fire||me.car>=0||me.lad||me.kd)return panOff();P.t+=dt;({gen:genTick,dish:dishTick,meter:metTick,pad9:padTick,pc:pcTick})[P.k](P,dt)}

// ================= mission 5: light in the valley =================
const genIs=()=>knows('gwarm')||G9.on,green9=i=>Math.abs(G9.n[i]-.5)<.155;
function genDraw(P){if(!p9C.g3){}if(!P.el){P.el=['Fuel','Water','Load'].map(n=>{const d=el('div',''),f=el('div','fc'),v=el('div','vb');f.append(el('i',''));v.append(el('i',''));d.append(el('b','',n),f,v);return d});const g=el('div','g3'),pg=el('div','pg');g.append(...P.el);pg.append(el('i',''));P.pg=pg.firstChild;P.p=el('p','','');p9C.append(g,pg,P.p)}
  P.el.forEach((d,i)=>{d.className=i===P.i?'on':'';d.children[1].firstChild.style.transform=`rotate(${(G9.n[i]-.5)*172}deg)`;d.children[2].firstChild.style.width=Math.round(P.v[i]*100)+'%'});P.pg.style.width=Math.round(G9.p*100)+'%'}
function genTick(P,dt){if(!by9(GENR.px,GENR.pz+.3,1.7)||knows('gwarm')&&P.t>1.5)return panOff();faceTo({x:GENR.px,z:GENR.z});if(!G9.on&&!knows('gwarm'))return panOff();
  P.v??=[...G9.v];let d=(hold9('KeyW','ArrowUp')-hold9('KeyS','ArrowDown'))*dt*.34;if(P.w){d+=Math.sign(P.w)*.035;P.w-=Math.sign(P.w)}
  if(d){P.v[P.i]=clamp(P.v[P.i]+d,0,1);P.mv=.15;if((P.snd=(P.snd||0)-dt)<0){P.snd=.22;sfx('valve',GENR.x,1.1,GENR.z+1)}}P.mv=Math.max(0,(P.mv||0)-dt);if((P.send=(P.send||0)-dt)<0&&P.v.some((v,i)=>Math.abs(v-G9.v[i])>.004)){P.send=.12;ask9({a:'v',v:P.v.map(r2)})}
  P.v.forEach((v,i)=>{if(i!==P.i||!P.mv&&P.t>.5)P.v[i]=lerp(v,G9.v[i],P.mv?0:.1)});genDraw(P);const bad=[0,1,2].filter(i=>!green9(i));txt(P.p,knows('gwarm')?'It runs by itself now':bad.length?'W and S or the wheel: open and close. A and D: choose. Bring '+['fuel','water','load'].filter((_,i)=>bad.includes(i)).join(' and ')+' back to green':'All green. '+Math.round(G9.p*100)+'% warm. Q: step away')}
const r2=v=>Math.round(v*100)/100;
function genUse(){if(knows('gwarm')){log('It runs by itself. Leave it alone, it likes that');return}if(!knows('gcall')&&!knows('gfuel')){log('It is as big as a truck. Who knows what it is for');return}if(!knows('gfuel')){if(!count('fuel')){log('The tank is empty. It takes two cans of fuel');return}lose('fuel',1);gesture('pour');sfx('pour');ask9({a:'fuel'});return}
  if(!G9.on){gesture('cord');sfx('crank',GENR.x,1,GENR.z);setTimeout(()=>ask9({a:'start'}),900);return}me.x+=(GENR.px-me.x)*.6;panOn('gen',{i:1})}
const genWords=()=>knows('gwarm')?'F: look at the generator':!knows('gcall')&&!knows('case')?'A big generator. The tank is empty':!knows('gfuel')?(count('fuel')?'F: pour in a can of fuel. ':'Find fuel for the generator. ')+(Q9.cans||0)+' of 2 cans':!G9.on?'F: start the generator. It is loud':'F: take over the three needles';
function raid9(x,z,n,cap,pl,r0=26,r1=44){let a=0,k=0;for(const q of zeds.values())if(q.st!==3&&!TYPES[q.t].gun&&Math.hypot(q.x-x,q.z-z)<62)a++;for(let i=0;i<70&&k<n&&a+k<cap;i++){const w=rand(0,6.28),r=rand(r0,r1),X=x+Math.sin(w)*r,Z=z+Math.cos(w)*r;if(!inFree(X,Z)||deepWater(X,Z)||roofAt(X,Z,height(X,Z))||inHome(X,Z,1)||inBunk(X,Z,1)||pl.some(p=>Math.hypot(p.x-X,p.z-Z)<17||inView(p,X,Z)))continue;addZed(X,Z,pickType(X,Z));const q=zeds.get(zid-1);if(!q)continue;k++;q.hc=areaOf(X,Z);q.tg='';q.al=q.pal=24;q.lx=x+rand(-2,2);q.lz=z+rand(1,4);q.ly=0;q.srch=0;q.lost=0}return k}
function simGen(dt,pl){if(knows('gwarm')){G9.on=1;for(let i=0;i<3;i++)G9.n[i]=lerp(G9.n[i],.5,dt);return}if(!G9.on){for(let i=0;i<3;i++)G9.n[i]=Math.max(0,G9.n[i]-dt*.25);return}
  const close=pl.filter(p=>Math.hypot(p.x-GENR.x,p.z-GENR.z)<70);if(!close.length){G9.on=0;return}
  if((G9.dt-=dt)<0){G9.dt=rand(5,8)*(close.length>1?.8:1.15);const i=Math.random()*3|0;G9.d[i]=(G9.d[i]>0?-1:1)*rand(.14,.32)}
  let g=0;for(let i=0;i<3;i++){const t=clamp(G9.v[i]+G9.d[i],0,1);G9.n[i]=clamp(G9.n[i]+clamp(t-G9.n[i],-.13*dt,.13*dt)+Math.sin(g_t9()*7+i*2)*.0009,0,1);if(green9(i))g++}
  G9.p=Math.min(1,G9.p+dt*(g===3?1/75:g===2?1/260:0));G9.hot=g===0&&G9.p>.02?G9.hot+dt:Math.max(0,G9.hot-dt*.7);
  if(G9.hot>14){G9.on=0;G9.hot=0;G9.p=Math.floor(G9.p*4)/4;net.event({k:'q9x',n:'cough'});fx9('cough');tell('The generator stopped. Start it again');return}
  if(G9.p>.06&&!G9.said){G9.said=1;sayAll('j_g1')}if(G9.p>.5&&G9.said<2){G9.said=2;sayAll('j_g2')}
  if((G9.nz=(G9.nz||0)-dt)<0){G9.nz=3;noise(GENR.x,GENR.z,85,'')}
  if((G9.wave-=dt)<0){G9.wave=rand(19,25);raid9(GENR.x,GENR.z,2+close.length,6+close.length*3,pl)}
  if(G9.p>=1){addStory('gwarm');sayAll('j_g3')}}
const g_t9=()=>g.t;
function levUse9(){if(knows('gpower')){log('The line to the quarry is on');return}usePull('lever',()=>{if(!knows('gwarm')){sfx('dry');log('Nothing happens. The generator has to run first');return}ask9({a:'lever'})})}

// ================= mission 6: the dish =================
const dishGoal=()=>{let h=11;for(const c of String(wd.id))h=(h*33+c.charCodeAt(0))%9973;const a=.35+h/9973*.62;return{a:h%2?a:-a,e:.22+(h%97)/97*.5}},dishS=(a,e)=>{const q=dishGoal(),k=(d,w)=>Math.exp(-((d/w)**2)),s=k(a-q.a,.2)*k(e-q.e,.13),far=k(a-q.a,.95)*k(e-q.e,.6)*.34,f=k(a+q.a*.8,.13)*k(e-.1,.2)*.45;return clamp(Math.max(s,far,f),.015,1)};
const pals9=()=>[...mates.values()].some(m=>m.st===0);
function dishTick(P,dt){if(!by9(TMAST.x,TMAST.z,2.6,TMAST.y))return panOff();const D=Q9.dish;me.face=turn(me.face,-Math.PI/2,dt*9);P.a??=D.a;P.e??=D.e;
  const s0=dishS(P.a,P.e),k=.42*(1-s0*.62),ta=(hold9('KeyD','ArrowRight')-hold9('KeyA','ArrowLeft'))*dt*k,te=(hold9('KeyW','ArrowUp')-hold9('KeyS','ArrowDown'))*dt*k*.7;if(!P.done){P.a=clamp(P.a+ta,-1.15,1.15);P.e=clamp(P.e+te,0,.95);P.mv=ta||te?1:0;if(P.mv&&(P.snd=(P.snd||0)-dt)<0){P.snd=.3;sfx('valve',me.x,me.y+1,me.z)}
    if((P.wind=(P.wind??6)-dt)<0){P.wind=rand(5,8);P.g=.7;P.ga=rand(-.11,.11);P.ge=rand(-.06,.06);if(P.ok>.3)log('The wind takes the dish')}if(P.g>0){P.g-=dt;P.a=clamp(P.a+P.ga*dt,-1.15,1.15);P.e=clamp(P.e+P.ge*dt,0,.95)}}
  const s=dishS(P.a,P.e);if((P.send=(P.send||0)-dt)<0&&(Math.abs(P.a-D.a)>.002||Math.abs(P.e-D.e)>.002)){P.send=.1;ask9({a:'dish',q:[P.a,P.e].map(v=>Math.round(v*1000)/1000)})}
  P.ok=P.done?3:clamp((P.ok||0)+(s>.88?dt:-dt*1.5),0,3);if(P.ok>=3&&!P.done){P.done=1;P.end=1.6;ask9({a:'dsig'})}if(P.done&&(P.end-=dt)<0)return panOff();
  const solo=!pals9();if(P.solo!==solo){P.solo=solo;const r=el('div',solo?'sig':'l3');if(solo)r.append(el('i',''),el('u',''));else r.append(el('i',''),el('i',''),el('i',''));P.r=r;P.p=el('p','','');p9C.replaceChildren(el('b','',solo?'Signal':'Three lamps. The good meter is in the hut'),r,P.p);P.pk=0}
  if(solo){P.pk=Math.max((P.pk||0)-dt*.01,s);P.r.firstChild.style.width=Math.round(clamp(s+Math.sin(P.t*9)*.008,0,1)*100)+'%';P.r.lastChild.style.left=Math.round(P.pk*100)+'%'}else[...P.r.children].forEach((e,i)=>{e.style.background=s>[.12,.4,.88][i]?['#c9502f','#e8b765','#8fd08a'][i]:'#2a2018'});
  txt(P.p,P.done?'The dish is locked. Somebody is there':P.ok>.05?'Hold it there. '+(3-P.ok).toFixed(1):'A and D: turn. W and S: tip. Q: let go')}
function metTick(P,dt){if(!by9(METER.x,METER.z-.5,1.9))return panOff();faceTo(METER);const D=Q9.dish,s=dishS(D.a,D.e);if(!P.b){const r=el('div','sig');r.append(el('i',''),el('u',''));P.b=r;P.p=el('p','','');P.big=el('div','rd');P.big.style.letterSpacing='2px';p9C.replaceChildren(el('b','','Signal from the dish'),r,P.big,P.p);P.pk=0;P.o=s}
  P.s=lerp(P.s??s,s,1-Math.exp(-dt*8));P.pk=Math.max(P.pk-dt*.01,P.s);P.b.firstChild.style.width=Math.round(P.s*100)+'%';P.b.lastChild.style.left=Math.round(P.pk*100)+'%';txt(P.big,Math.round(P.s*100)+'%');P.dr=lerp(P.dr||0,(s-(P.o??s))/Math.max(dt,.001),1-Math.exp(-dt*3));P.o=s;
  const up=[...mates.values()].some(m=>m.rd==='dish');txt(P.p,knows('dsig')?'Locked on the Institute':!up?'Somebody has to turn the dish, at the top of the mast':P.dr>.012?'Better. Tell them to go on':P.dr<-.012?'Worse. Tell them to go back':s>.88?'There! Tell them to hold it':'Tell them to turn it slowly')}

// ================= mission 8: Shelter Nine =================
const CODE9='4179',PASS9='JONASCANTDRIVE';
function padKey(n){const P=pan9;if(P.ok)return;P.s=(P.s||'')+n;P.hit=n;P.ht=.18;sfx('key9',READ.x,1.3,READ.z,1+(+n)*.03);if(P.s.length<4)return;if(P.s===CODE9){P.ok=1;P.end=.9;setTimeout(()=>sfx('ready9',READ.x,1.3,READ.z),150)}else{P.bad=.8;setTimeout(()=>sfx('denied',READ.x,1.3,READ.z),120)}}
function padTick(P,dt){if(!by9(READ.x,READ.z+.7,1.6))return panOff();faceTo(READ);if(!P.rd){P.rd=el('div','rd');P.kp=el('div','kp');for(const c of'123456789*0#')P.kp.append(el('i','',c));P.p=el('p','','The code stands in the notebook: Tess’s case. Number keys. Q: step back');p9C.replaceChildren(el('b','','Shelter 9'),P.rd,P.kp,P.p);P.s||=''}
  P.ht=Math.max(0,(P.ht||0)-dt);for(const e of P.kp.children)e.className=P.ht&&e.textContent===P.hit?'on':'';if(P.bad>0&&(P.bad-=dt)<=0)P.s='';txt(P.rd,P.bad>0?'WRONG':P.ok?'OPEN':P.s.padEnd(4,'_'));if(P.ok&&(P.end-=dt)<0){ask9({a:'code'});panOff()}}
function doorUse(in_){if(!knows('nopen')){if(in_)return;gesture(knows('gpower')&&knows('case')&&knows('tkey')?'turnkey':'press');if(!knows('gpower')){sfx('denied',READ.x,1.3,READ.z);log(knows('case')?'The key pad is dark. The shelter needs power first':'A key pad without light, and a door that is locked');return}if(!knows('case')){sfx('denied',READ.x,1.3,READ.z);log('It wants a code of four numbers');return}if(!knows('tkey')){sfx('denied',READ.x,1.3,READ.z);log('The key hole is empty. Without the key it does nothing');return}sfx('turnkey',READ.x,1.3,READ.z);panOn('pad9',{});return}
  gesture('press');sfx('key9',me.x,me.y+1.2,me.z);ask9({a:'door'})}
const in9=p=>p.x>-585.3&&p.x<-578.7&&p.z>-704.3&&p.z<-700.1,sill9=p=>Math.abs(p.x-BD.x)<1.25&&p.z>-701.2&&p.z<-698.4;
// one door at a time. o: the big one, i: the three inside. Each is asked for (1) or shut (0) and its leaf follows (oa, ia)
function simLock(dt,all){if(!knows('nopen')){Q9.o=Q9.i=0;return}const L=Q9,busy=all.some(sill9);
  if(L.want==='o'){if(L.i)L.i=0;else if(L.ia<.02){L.o=1;L.want='';L.shut=6}}
  else if(L.o&&L.oa>.98){L.shut=busy?Math.max(L.shut,1.6):L.shut-dt;if(L.shut<0){L.o=0;L.hiss=3.4;L.hs=0}}
  else if(!L.o&&L.oa<.02){if(L.hiss>0){if(!L.hs){L.hs=1;net.event({k:'q9x',n:'hiss'});fx9('hiss')}L.hiss-=dt}else L.i=1}}
// nothing dead gets over the sill. A current runs through it
function sill(dt){if(!knows('nopen'))return;for(const z of zeds.values()){if(z.st===3||kind(z))continue;if(inBunk(z.x,z.z,.1)&&Math.abs(z.y)<3){z.x=clamp(z.x,BD.x-.7,BD.x+.7);z.z=-698.5;z.y=height(z.x,z.z)}else if(Q9.oa>.05&&Math.abs(z.x-BD.x)<1.2&&z.z<-698.9&&z.z>-700.2){z.z=-698.6;if(!(z.z9>g.t)){z.z9=g.t+1;z.stg=Math.max(z.stg||0,.7);net.event({k:'q9x',n:'spark',x:r1(z.x)});fx9('spark',z.x)}}}}
function bedUse9(){if(me.bed){me.bed=false;return}goBed()}
const bed9=c=>[[-572.8,.86],[-571.1,.86],[-572.8,1.76],[-571.1,1.76]][c&3];
// the bed somebody sleeps in: one of the four here, or the one at home
function bedOf(s){if(inBunk(s.x,s.z)){const[x,y]=bed9(s.c??net.slot);return{x,y,z:-709.25,hd:1.2}}return hm.h?.bed}
// ---- the computer ----
function pcUse(){if(!knows('gpower'))return;if(pcBusy()){log('Somebody is sitting there');return}panOn('pc',{st:knows('cure')?3:0,n:0})}
function pcKey(){const P=pan9;if(P.n>=PASS9.length)return;P.n++;sfx('typed',me.x,1,me.z);P.pr=1;if(P.n===PASS9.length){P.st=2;P.w=0;setTimeout(()=>sfx('ready9',me.x,1,me.z),300)}}
function pcTick(P,dt){if(!by9(PC9.sx,PC9.sz,2.2))return panOff();me.x=PC9.sx;me.z=PC9.sz;me.vx=me.vz=0;me.face=Math.PI;P.pr=Math.max(0,(P.pr||0)-dt*6);const key=P.st+'.'+P.n+'.'+(P.w|0)+'.'+knows('cure');
  if(P.st===0&&P.t>1.4){P.st=1;sfx('key9',me.x,1,me.z);ask9({a:'pw'})}if(P.st===2&&(P.w=(P.w||0)+dt)>6.5&&!P.sent){P.sent=1;ask9({a:'cure'})}if(P.st===2&&knows('cure')&&P.w>9)P.st=3;
  if(key===P.was)return;P.was=key;const L=[];const line=(s,c='p')=>L.push(el(c,'',s));
  if(P.st===0){line('HALDEN INSTITUTE. SHELTER 9','b');line('Starting…')}
  else if(P.st===1){line('HALDEN INSTITUTE. SHELTER 9','b');line('Nobody has signed in here before. Hello.');line('User: TESS ARDEN');line('Password: '+PASS9.slice(0,P.n)+'_');if(!P.n)line('(Jonas is reading it out. Just type)')}
  else if(P.st===2){line('WELCOME, TESS','b');line('Calling all shelters'+'.'.repeat(1+(P.w|0)%3));const d=el('div','bd');SHELT.forEach(([n,,,k],i)=>{if(P.w*2.4>i)d.append(el('div',k===2?'k':k?'':'x','Shelter '+n+': '+(k===2?'this is you':k?'somebody answers':'dark')))});L.push(d);if(P.w>5.4)line('One recording is waiting for you.')}
  else{line('SHELTER 9','b');line('Somebody answers in shelters 2, 4 and 7.');line('The Institute: the cure works. It is on its way to you.');line(MSG9.filter(knows).length?'Messages so far: '+MSG9.filter(knows).length+'. They are in the notebook.':'New messages will come over your radio.');line('Q: get up')}
  p9C.replaceChildren(...L)}
const MSG9=['m1','m2','m3','m4','m5','m6'];

// ---- asked for by players, done by the host ----
function hostQ(e,by){const P=everyone().find(p=>p.id===by),nr=(x,z,r=4)=>P&&!P.st&&Math.hypot(P.x-x,P.z-z)<r;if(!P)return;
  if(e.a==='fuel'){if(!nr(GENR.x,GENR.z,6)||!canDo('gfuel')){by===net.id?receive({k:'fuel',n:1},true):net.event({k:'got',it:{k:'fuel',n:1}},by);return}Q9.cans=(Q9.cans||0)+1;if(Q9.cans>=2)addStory('gfuel');else tell('One can is in. It takes one more');by===net.id?receive({k:'ecan',n:1},true):net.event({k:'got',it:{k:'ecan',n:1}},by)}
  else if(e.a==='start'){if(nr(GENR.x,GENR.z,6)&&knows('gfuel')&&!G9.on){Object.assign(G9,{on:1,hot:0,dt:3,wave:5,v:[.5,.5,.5],d:[0,0,0]});net.event({k:'q9x',n:'start'});fx9('start')}}
  else if(e.a==='v'){if(nr(GENR.x,GENR.z,6)&&Array.isArray(e.v)&&e.v.length===3)G9.v=e.v.map(v=>clamp(F(v),0,1))}
  else if(e.a==='lever'){if(nr(LEVER.x,LEVER.z)&&knows('gwarm'))addStory('gpower')}
  else if(e.a==='dish'){if(nr(TMAST.x,TMAST.z,5)&&!knows('dsig')&&Array.isArray(e.q)){Q9.dish.a=clamp(F(e.q[0]),-1.2,1.2);Q9.dish.e=clamp(F(e.q[1]),0,1)}}
  else if(e.a==='dsig'){if(nr(TMAST.x,TMAST.z,5)&&knows('gpower'))addStory('dsig')}
  else if(e.a==='code'){if(nr(READ.x,READ.z)&&['gpower','case','tkey'].every(knows)){addStory('nopen');Q9.want='o'}}
  else if(e.a==='door'){if(knows('nopen')&&P&&Math.hypot(P.x-BD.x,P.z-BD.z)<9){if(Q9.o)Q9.shut=Math.min(Q9.shut,.4);else Q9.want='o'}}
  else if(e.a==='pw'){if(!knows('cure')&&!(Q9.pw>g.t)){Q9.pw=g.t+40;sayAll('j_pw')}}
  else if(e.a==='cure'){if(nr(PC9.sx,PC9.sz)&&knows('nopen'))addStory('cure')}
  else if(typeof hostTom==='function')hostTom(e,by,P,nr)}
function fx9(n,x){if(n==='cough')sfx('cough',GENR.x,1,GENR.z);else if(n==='start'){sfx('crank',GENR.x,1,GENR.z);for(let i=0;i<10;i++)smokePuff(v3(GENR.x-1.4,3.2,GENR.z-.35),rand(-.4,.4),rand(1,2),rand(-.4,.4),rand(.6,1.2),1.6,.5)}
  else if(n==='hiss'){sfx('airlock',BD.x,1.6,-702);if(in9(me))sayQ9('v_in');Q9.fog=2.6}else if(n==='spark'){sfx('spark9',x,.2,-699.2);for(let i=0;i<9;i++)bit(x+rand(-.5,.5),.15,-699.3,rand(-1.5,1.5),rand(1,4),rand(-.3,1.5),.025,.35,cSpark)}else if(typeof fxTom==='function')fxTom(n,x)}
const said9=new Map();function sayQ9(id){if(said9.get(id)>performance.now())return;said9.set(id,performance.now()+24e4);sayQ(id)}
{const was=net.on.event;net.on.event=(from,e)=>{if(mode!=='menu'&&typeof e?.k==='string'&&e.k.startsWith('q9')){if(e.k==='q9'){if(net.host&&mates.has(from))hostQ(e,from)}else if(!net.host){if(e.k==='q9s')sayQ(String(e.id));else if(e.k==='q9x')fx9(String(e.n),F(e.x))}return}was(from,e)}}

// ---- the same for everyone ----
const packQ9=()=>{const p=v=>Math.round(v*100);return[G9.on,p(G9.p),...G9.n.map(p),...G9.v.map(p),Q9.cans||0,Math.round(Q9.dish.a*1000),Math.round(Q9.dish.e*1000),Q9.o,Q9.i,Q9.hiss>0?1:0,Q9.cr.s,p(Q9.cr.t),p(Math.max(0,Q9.bl)),hm.kp?Math.round(hm.kp[0]*10):0,hm.kp?Math.round(hm.kp[1]*10):0]};
function takeQ9(a){if(!Array.isArray(a)||a.length<19||!a.every(Number.isFinite))return;const q=i=>a[i]/100;G9.on=a[0];G9.p=q(1);for(let i=0;i<3;i++){G9.nn??=[0,0,0];G9.nn[i]=q(2+i);G9.v[i]=q(5+i)}Q9.cans=a[8];Q9.dish.a=a[9]/1000;Q9.dish.e=a[10]/1000;Q9.o=a[11];Q9.i=a[12];Q9.hiss=a[13];if(Q9.cr.s!==a[14]||Math.abs(Q9.cr.t-q(15))>.3){Q9.cr.s=a[14]|0;Q9.cr.t=q(15)}Q9.bl=q(16);hm.kp=a[17]||a[18]?[a[17]/10,a[18]/10]:null}
{const w0=net.on.world;net.on.world=m=>{w0(m);if(mode==='join'&&m?.g)takeQ9(m.q9)};
const s0=snapshot;snapshot=function(){const o=s0();o.s9=hm.bk.items;o.md=Math.round(hm.md);o.cn=Q9.cans||0;if(hm.kp)o.kp=hm.kp.map(r1);return o};
const k0=okWorld;okWorld=function(o){const w=k0(o);if(w){w.s9=okItems(o.s9,hm.bk.cap);w.md=clampN(o.md,0,1e7,0);w.cn=clampN(o.cn,0,1,0);if(Array.isArray(o.kp)&&o.kp.length===2&&o.kp.every(Number.isFinite))w.kp=o.kp.map(v=>clamp(v,-LIM,LIM))}return w};
const c0=clearHome;clearHome=function(){c0();reset9()};
const l0=loadWorld;loadWorld=function(id){l0(id);const w=worlds().find(w=>w.id===wd.id);if(!w)return;hm.bk.items=(w.s9||[]).slice(0,hm.bk.cap);hm.md=w.md||0;Q9.cans=w.cn||0;hm.kp=w.kp||null;if(knows('nopen')){Q9.i=Q9.ia=1}};
const h0=homeMsg;homeMsg=function(){return{...h0(),s9:hm.bk.items}};const t0=takeHome;takeHome=function(e,q){t0(e,q);hm.bk.items=okItems(e.s9,hm.bk.cap)}}
function reset9(){Object.assign(G9,{on:0,p:0,n:[0,0,0],v:[.5,.5,.5],d:[0,0,0],hot:0,dt:0,wave:0,said:0});Object.assign(Q9,{cans:0,dish:{a:0,e:0},cr:{s:0,t:0},bl:0,bcd:0,o:0,i:0,hiss:0,oa:0,ia:0,shut:0,want:'',call:0,fog:0});hm.bk.items=[];hm.md=0;hm.kp=null;panOff();said9.clear()}

// ---- the host, every step ----
function simQuest2(dt){if(!net.host)return;const all=everyone(),pl=all.filter(p=>!p.safe);if(!pl.length)return;
  if(knows('case')&&!knows('gcall')){Q9.call=(Q9.call||0)+dt;if(Q9.call>40)addStory('gcall')}
  simGen(dt,pl);{const near=pl.some(p=>Math.hypot(p.x-BD.x,p.z-BD.z)<90);if(near){const J=hm.jn;simLock(dt,J?[...all,J]:all);sill(dt)}else if(knows('nopen')){Q9.o=0;Q9.oa=0;Q9.i=Q9.ia=1;Q9.hiss=0;Q9.want=''}}
  // the dish makes the dead curious too
  if(knows('gpower')&&!knows('dsig')&&!Q9.dr&&pl.some(p=>p.rd==='dish'||p.id===net.id&&me.rd==='dish')){Q9.dr=1;raid9(TMAST.x+4,TMAST.z,2+pl.length,7+pl.length*2,pl,24,40)}if(knows('dsig'))Q9.dr=0;
  // every few days somebody calls
  if(knows('cure')){const n=MSG9.findIndex(m=>!knows(m));if(!hm.md)hm.md=g.t+420;if(n>=0&&g.t>hm.md&&hourOf(g.t)>8&&hourOf(g.t)<21){hm.md=g.t+rand(760,1100);addStory(MSG9[n])}}
  if(typeof simTom==='function')simTom(dt,pl)}

// ---- every picture ----
let gClock=0;
function viewQuest2(dt,now){if(mode==='menu'){panOff();return}const cx=cam.position.x,cz=cam.position.z,nr=(x,z,r)=>Math.hypot(x-cx,z-cz)<r,on=genIs(),pw=knows('gpower');
  if(!net.host&&G9.nn)for(let i=0;i<3;i++)G9.n[i]=lerp(G9.n[i],G9.nn[i],1-Math.exp(-dt*7));if(!net.host&&Q9.cr.s)Q9.cr.t+=dt;
  if(nr(GENR.x,GENR.z,60)){gpan.visible=true;const sh=on?Math.sin(now/21)*.006:0;gpan.position.y=1.42+sh*.3;gNeed.forEach((m,i)=>{m.rotation.z=-(G9.n[i]-.5)*2.7+sh*3});gValve.forEach((m,i)=>{const v=pan9?.k==='gen'&&pan9.v?pan9.v[i]:G9.v[i];m.vv=lerp(m.vv??v,v,1-Math.exp(-dt*12));m.rotation.z=-m.vv*9});gLamp.forEach((m,i)=>m.material.color.copy(lin(!on?'#3a1512':green9(i)?'#4fe070':Math.sin(now/120)>0?'#ff4030':'#5a1a14')));if(on&&Math.random()<dt*5)smokePuff(v3(GENR.x-1.4,3.2,GENR.z-.35),rand(-.15,.15),rand(.8,1.4),rand(-.15,.15),rand(.35,.7),1.8,.28)}else gpan.visible=false;
  if(on&&Math.hypot(GENR.x-me.x,GENR.z-me.z)<130){const L=loop('biggen',(L,g)=>{const lp=filtN('lowpass',520,2,g);L.am=gainN(.6,lp);src(L,L.am,'sawtooth',41);src(L,L.am,'square',20.5);const q=gainN(.55);q.connect(L.am.gain);src(L,q,'square',10.2);const n=gainN(.14,lp);src(L,n,'noise')});if(L)put(L,.75,GENR.x,GENR.z,7,125)}
  // the lever by the switchboard goes down for good
  leverA=clamp(leverA+(pw?dt*2.2:-dt*3),0,1);levH.rotation.x=-.85+leverA*1.7;levL.material.color.copy(lin(pw?'#4fe070':knows('gwarm')?Math.sin(now/200)>0?'#e8b765':'#5a4420':'#8a2a20'));
  {const near=nr(TMAST.x,TMAST.z,130),p=pan9?.k==='dish'&&pan9.a!==undefined?pan9:Q9.dish;dishG.visible=near;if(near){const gl=dishGoal(),a=knows('dsig')?gl.a:p.a,e=knows('dsig')?gl.e:p.e,k=1-Math.exp(-dt*8);dishG.aa=lerp(dishG.aa??a,a,k);dishG.ee=lerp(dishG.ee??e,e,k);dishG.rotation.y=-Math.PI/2-dishG.aa;dishT.rotation.x=-dishG.ee;dWheel[1].rotation.x=dishG.aa*9;dWheel[0].rotation.x=dishG.ee*14;const s=pw?knows('dsig')?1:dishS(dishG.aa,dishG.ee):0;dLamp.forEach((m,i)=>m.material.color.copy(lin(s>[.12,.4,.88][i]?['#ff6a3a','#ffc050','#5fe080'][i]:'#2a2018')));metN.rotation.z=1.05-clamp(s+Math.sin(now/130)*.012,0,1)*2.1}}
  // the shelter
  const b=nr(-582,-712,75),K=knows('nopen');for(const m of[pcM,boM,stoM,KEYM,inbM])m.visible=b;KEYM.visible=b&&(K||pan9?.k==='pad9');const ks=clamp(dt,0,.05);Q9.oa=clamp(Q9.oa+(Q9.o?ks/1.7:-ks/1.7),0,1);Q9.ia=clamp(Q9.ia+(Q9.i?ks/1.05:-ks/1.05),0,1);
  if(Q9.o!==Q9.os){if(Q9.os!==undefined&&b)sfx('bigdoor',BD.x,1.4,BD.z);Q9.os=Q9.o}if(Q9.i!==Q9.is){if(Q9.is!==undefined&&b){sfx('liftdoor',BD.x,1.4,-703);if(Q9.i&&in9(me)){const first=!said9.has('v_ok');sayQ9('v_ok');if(first&&!styl.b9){styl.b9=1;}}}Q9.is=Q9.i}
  const oe=smooth(Q9.oa),A=oe*1.75;bunkD.rotation.y=-A;bunkD.position.set(BD.x-1.07+Math.cos(A)*1.07,0,BD.z+Math.sin(A)*1.07);BD.sol.off=Q9.oa>.55;BOPEN.off=Q9.oa<.9;
  for(const d of LOCKD){const u=smooth(Q9.ia);d.a.position.y=1.78+Math.min(u*2.34,1.16);d.c.position.y=.6+u*2.34;d.s.off=Q9.ia>.6;d.g.visible=b;for(const l of d.l)l.material.color.copy(lin(!pw?'#2a1512':Q9.ia>.5?'#4fe070':'#ff4030'))}
  const wait=Q9.hiss>0||Q9.o;B9L.material.color.copy(lin(!pw?'#2a1512':wait?Math.sin(now/150)>0?'#ff4030':'#5a1a14':'#4fe070'));B9L.out.material.color.copy(lin(!pw?'#2a1512':K?Q9.o?'#4fe070':'#ffc050':'#ff4030'));B9L.visible=B9L.out.visible=b;padL.material.color.copy(lin(!pw?'#2a1512':K?'#4fe070':'#ff5040'));
  for(const t of TUBE9)if(t.lk!==pw){t.lk=pw;t.m.material.color.copy(lin(pw?'#eef4ff':'#3c4040'))}
  if(Q9.fog>0){Q9.fog-=dt;if(b&&Math.random()<dt*34)smokePuff(v3(rand(-585,-579),rand(.3,2.6),rand(-704,-700.6)),rand(-.3,.3),rand(.1,.5),rand(-.3,.3),rand(.6,1.2),.9,.34)}
  if(pw&&inBunk(me.x,me.z)){const L=loop('air9',(L,g)=>{const n=filtN('lowpass',420,.6,g);src(L,n,'noise');const h=gainN(.18,g);src(L,h,'sine',58)});if(L)put(L,.07,-577,-725,8,60)}
  {const use=b&&[me,...mates.values()].some(p=>p===me?ui?.loot?.cid===-9:p.job===12&&Math.hypot(p.x-STO9.x,p.z-STO9.z)<2.4);stoM.a=clamp((stoM.a||0)+(use?dt*3:-dt*2.6),0,1);const e=smooth(stoM.a)*1.9;stoD[0].rotation.y=-e;stoD[1].rotation.y=e}
  if(ui?.loot?.cid===-9&&!by9(STO9.x,STO9.z+.9,2.6))closeBag();
  if(b)drawPC();pan9Tick(dt);if(typeof viewTom==='function')viewTom(dt,now)}
let leverA=0;
// where I am when the shelter is lit: the one light that fires and lamps share (simFires)
function light9(now){if(!knows('gpower')||!inBunk(me.x,me.z))return false;let b=null,bd=99;for(const t of TUBE9){const d=Math.hypot(t.x-me.x,t.z-me.z)+(walled(me.x,me.z,t.x,t.z)?9:0);if(d<bd&&!broken.has(t.k)){bd=d;b=t}}if(!b)return false;const p=fireL.position,k=Math.hypot(p.x-b.x,p.z-b.z)>14?1:.12;p.set(lerp(p.x,b.x,k),2.75,lerp(p.z,b.z,k));fireL.distance=15;fireL.intensity=1.5;fireL.color.set(0xe4ecff);return true}

// ---- what I can do here ----
function near9(L){const A=(q,x,z,r,tip,use,o)=>L.push({k:'q9',q,x,z,r,tip,use,...o});
  if(Math.abs(me.y-.2)<1.5&&by9(GENR.px,GENR.pz,3)){A('gen',GENR.px,GENR.z+.9,1.7,genWords,genUse)}
  if(by9(TMAST.x,TMAST.z,4,TMAST.y)&&!knows('dsig'))A('dish',TMAST.x-TMAST.half+.3,TMAST.z,1.6,()=>knows('gpower')?'F: turn the dish':'The dish. It has no power yet',()=>knows('gpower')?panOn('dish',{}):log('No power. Nothing at the other end would hear it'));
  if(by9(METER.x,METER.z,3))A('meter',METER.x,METER.z,1.5,()=>'F: read the signal meter',()=>{if(!knows('gpower'))return log('The needle lies still. There is no power');panOn('meter',{})});
  if(knows('nopen')&&by9(BD.x,BD.z,5)){const T=()=>Q9.o?'F: shut the big door':Q9.hiss>0?'The air lock is working':'F: open the big door';me.z<-700.2?A('inb',INB.x,INB.z,1.8,T,()=>doorUse(1)):A('outb',READ.x,READ.z+.1,1.6,T,()=>doorUse())}
  if(inBunk(me.x,me.z)){for(const c of[0,1])A('bed'+c,bed9(c)[0],-709.1,1.5,()=>'F: sleep until morning',bedUse9,{f:-.5});A('sto',STO9.x,STO9.z+.3,1.5,()=>'F: open the shelter store',()=>openBag({chest:1,cid:-9,n:'Shelter store',items:[]}));A('wb',-575.8,-712.3,1.6,()=>'F: use the workbench',()=>openBag({bench:1,n:'Workbench',items:[]}));if(knows('gpower'))A('pc',PC9.x,PC9.z,1.9,()=>'F: '+(knows('cure')?'sit down at the computer':'turn on the computer'),pcUse)}
  if(typeof nearTom==='function')nearTom(A)}

// ---- how it looks when somebody works a panel ----
function pose9(m,id,t){const mine_=m===mine.m,P=mine_?pan9:null;hideArms(m);
  if(id==='gen'){const i=P?P.i:1,x=-(i-1)*.5,w=P?.mv?Math.sin(t*9)*.05:0;hand(m,'R',V(clamp(x-.07,-.5,.3),-.08+w,.47));hand(m,'L',V(clamp(x+.07,-.3,.5),-.08-w,.47));m.up.rotation.x+=.1;m.up.rotation.y+=-x*.3;m.head.rotation.x=.02}
  else if(id==='dish'){const w=(mine_?P?.mv:1)?t*5:0;hand(m,'R',V(-.17+.0,-.02+Math.cos(w)*.1,.48+Math.sin(w)*.05));hand(m,'L',V(.17,-.02-Math.sin(w)*.1,.48+Math.cos(w)*.05));m.up.rotation.x+=.1;m.head.rotation.x=-.14}
  else if(id==='meter'){hand(m,'R',V(-.13,-.1,.46));hand(m,'L',V(.16,-.12,.42));m.up.rotation.x+=.14;m.head.rotation.x=.22}
  else if(id==='pad9'){const e=P?Math.min(1,(P.ht||0)*9):0;hand(m,'R',V(-.05,.14,.46+e*.06));hand(m,'L',V(.19,-.24,.1));m.head.rotation.x=.08}
  else if(id==='pc'){m.g.position.set(PC9.sx,floorAt(PC9.sx,PC9.sz),-701.5);m.hips.position.set(0,.6,-.02);m.hips.rotation.set(0,0,0);m.up.rotation.set(.1,0,0);m.head.rotation.set(.08,0,0);m.LR.rotation.set(-1.45,0,-.1);m.LRk.rotation.set(1.4,0,0);m.LL.rotation.set(-1.4,0,.12);m.LLk.rotation.set(1.3,0,0);const q=Math.sin(t*13)*(P?P.pr||0:.5)*.025;hand(m,'R',V(-.11,.03+q,.44));hand(m,'L',V(.11,.03-q,.44))}
  return id}

// ---- the goal, and what happens when something new is known ----
function goal9(ch){if(ch===5)return!knows('gcall')?'You have the code for the door. Jonas is finding out how to get power to the shelter, and will call you':!knows('gfuel')?'Bring two cans of fuel to the generator at the power station in the south east. '+(Q9.cans||0)+' of 2':!knows('gwarm')?(G9.on?'Keep the three needles green, and the dead away. '+Math.round(G9.p*100)+'%':'Start the generator at the power station. It is loud, so be ready'):'Pull the lever QUARRY LINE inside the power station';
  if(ch===6)return'Turn the dish on the radio mast south of Grimfield. '+(pals9()?'One climbs up, one reads the meter in the hut below':'Climb the ladder. There is a small meter at the top');
  if(ch===7)return!knows('tape3')&&!knows('okill')?'Go to the cabin by the quarry. Tom Hask left a tape there':!knows('okill')?'Tom Hask is in the quarry. He has the key. Make him run into rocks, use the bell and the crane, and finish him with the charges':'Take the key from Tom';
  if(ch===8)return!knows('nopen')?'Open Shelter Nine. Turn the key and type the code from Tess’s case':'Go to the radio room in the shelter, and turn on the computer';
  const n=MSG9.filter(knows).length;return'The cure is on its way. '+(n<6?'Hold on. Somebody will call now and then':'Hold on, and keep the light on')}
function rings9(ring,ch){if(ch===5&&knows('gcall'))ring(GENR.x,GENR.z,16,'Generator','#9fd0e6',0);if(ch===6)ring(TMAST.x,TMAST.z,12,'The dish','#9fd0e6',0);if(ch===7){knows('tape3')?ring(-560,-658,30,'Tom Hask','#ff8a6a',0):ring(CAB9.x+3,CAB9.z+2.5,9,'The cabin','#9fd0e6',0)}}
function new9(id){if(id==='gfuel'){sfx('pen');log('The tank is full. Now it can start')}else if(id==='gwarm'){jobDoneSnd();log('The generator runs by itself. Now pull the lever inside')}else if(id==='gpower'){sfx('bigswitch',LEVER.x,1.4,LEVER.z);endK=id;endT=performance.now()+6000;jobDoneSnd()}
  else if(id==='dsig'){endK=id;endT=performance.now()+6000;jobDoneSnd()}else if(id==='okill'){log('Tom is down. The key hangs on his chain')}else if(id==='tkey'){sfx('turnkey');endK=id;endT=performance.now()+6000;jobDoneSnd()}
  else if(id==='nopen'){endK=id;endT=performance.now()+7000;jobDoneSnd()}else if(id==='cure'){scr9='';say.length=0;sayStop();      // nobody waits for an old call now
    sfx('ready9')}}
const END9={gpower:['There is light in the valley','The power goes to Shelter Nine, and to the crane in the quarry.'],dsig:['The Institute can hear you','The dish is locked on. Listen to your radio.'],tkey:['You have the key','Rest in peace, Tom Hask. Shelter Nine is right up there.'],nopen:['Shelter Nine is open','The dead can not get in. Sleep, cook, build and store your things here.'],cure:['The cure is on its way','You opened the shelter and the Institute knows you are here. Play on as long as you like.']};
// the last words come when the recording is over
let cureT=0;
setTimeout(()=>Object.assign(GF,{q9:{Q9,G9,hm,ask9,hostQ,simQuest2,genUse,levUse9,panOn,panOff,dishGoal,dishS,packQ9,takeQ9,padKey,pcKey,LOCKD,TMAST,GENR,METER,PITC,DEEP9,STO9,PC9,BED:bed9,sayQ,raid9,hillTop,inBunk,get pan(){return pan9}}}),0);
