// ---------- walkie-talkies: hold U to talk to friends who carry one too, however far away they are ----------
// The voice is the same call as the voice chat (together.js): each friend's sound has a second way in, thin and crackling, that opens while they hold theirs.
// wlk, on me and on friends: 0 has none, 1 carries one, 2 is talking into it.
ITEMS.walkie={n:'walkie-talkie',max:2,val:30,t:'Hold U to talk to friends who carry one too, anywhere in the valley.'};
for(const[k,n,w]of[['mil',2,.45],['locker',2,.5],['armory',2,.5],['footlocker',1,.3],['supply',2,.5],['crate',2,.35],['trunk',2,.5],['town',2,.3],['wardrobe',2,.25],['cupboard',1,.12],['woodbox',1,.15]])FIND[k]?.push(['walkie',n,w]);
SHELF.push(['walkie',1]);
// the front, with the loudspeaker, faces +z; 14 cm tall without the aerial
const walkieShape=b=>{b.bev(0,0,0,.062,.14,.034,'#d3a02c');b.box(0,.03,.0175,.048,.056,.004,'#1d1f1d');for(let i=0;i<4;i++)b.box(0,.012+i*.012,.0198,.036,.004,.002,'#4a504b');
  b.box(0,-.022,.0178,.044,.024,.004,'#9fc08e');for(const x of[-.013,0,.013])b.box(x,-.048,.0178,.009,.009,.005,'#1d1f1d');b.box(-.033,.02,0,.006,.045,.018,'#1d1f1d');
  b.cyl(.019,.078,0,.009,.01,.022,'#151715',8);b.cyl(.019,.13,0,.0055,.007,.1,'#151715',7);b.cyl(-.012,.076,0,.009,.009,.014,'#4a504b',8);b.box(0,.01,-.021,.02,.07,.008,'#151715');return b};
MORE_MODELS.walkie=b=>{const M=b.M;b.M=(M?M.clone():new THREE.Matrix4()).multiply(new THREE.Matrix4().makeScale(1.7,1.7,1.7));walkieShape(b);b.M=M;return b};
Object.assign(SFX,{
  wkon:[{len:.3,v:.8},(q,t)=>{nz(q,t,.3,.03,2600,{q:2});nz(q,t+.03,.12,.14,1800,{q:1.2,a:.01})}],
  wkoff:[{len:.5,v:.8},(q,t)=>{os(q,t,.07,.09,1180);nz(q,t+.08,.2,.16,1700,{q:1,a:.01});nz(q,t+.24,.22,.02,2400,{q:2})}]});

// ----- who talks -----
const WK={held:false,rx:[],now:new Set(),solo:0},LEDC={};
const onAir=m=>m.wlk===2&&me.wlk>0&&me.st<2&&!TG.muted.has(m.n);          // I hear this friend on mine
const others=()=>[...mates.values()].filter(m=>m.wlk>0&&m.st<2);
function radioKey(v){
  if(!v){if(WK.held){WK.held=false;walkieTick()}return}
  if(WK.held||me.st>1||!playing)return;
  if(!count('walkie')){log('You have no walkie-talkie');return}
  if(together()&&!TG.mic){micStart(true);return}
  WK.held=true;walkieTick();if(!together()&&performance.now()>WK.solo){WK.solo=performance.now()+20000;log('Only static. Nobody else is on the air')}}
function walkieTick(){
  const has=mode!=='menu'&&me.st<2&&count('walkie')>0;if(WK.held&&(!has||together()&&!TG.mic))WK.held=false;
  me.wlk=has?WK.held?2:1:0;const tx=me.wlk===2&&together();
  if(WK.was!==WK.held){WK.was=WK.held;if(has)sfx(WK.held?'wkon':'wkoff')}
  if(TG.radio!==tx){TG.radio=tx;apply()}
  const now=new Set;for(const[id,m]of mates)if(onAir(m))now.add(id);
  for(const id of now)if(!WK.now.has(id))sfx('wkon');for(const id of WK.now)if(!now.has(id)&&mates.has(id)&&me.wlk)sfx('wkoff');WK.now=now}
// clear for 600 m, then more and more noise and drop-outs; never gone, the whole valley is in range
const wkFar=m=>clamp((Math.hypot(m.x-me.x,m.z-me.z)-600)/1000,0,1);
function clip_(){if(WK.curve)return WK.curve;const c=new Float32Array(257);for(let i=0;i<257;i++)c[i]=Math.tanh((i/128-1)*3.2)*.8;return WK.curve=c}
function radioVoices(now){
  let hiss=me.wlk===2&&!together()?.05:0;
  if(ac)for(const[id,l]of TG.links){const m=mates.get(id);if(!m||!l.nodes)continue;const on=WK.now.has(id);
    if(!l.rg){if(!on)continue;const hp=filtN('highpass',480),lp=filtN('lowpass',2700,1.1),ws=ac.createWaveShaper();ws.curve=clip_();l.rg=gainN(0,TG.bus);l.nodes[0].connect(hp).connect(ws).connect(lp).connect(l.rg);l.nodes.push(hp,ws,lp,l.rg)}
    const f=on?wkFar(m):0,near=l.level||0,drop=f*clamp(Math.sin(now/130+Math.sin(now/370)*3)*1.4-.3,0,1)*.75;     // standing next to each other the real voice is enough
    l.radio=on?(1-.75*near)*(1-drop):0;l.rg.gain.setTargetAtTime(l.radio*.9,ac.currentTime,on?.03:.015);if(on)hiss=Math.max(hiss,.012+.05*f+drop*.05)}
  if(hiss&&ac){const L=loop('walkie',(L,g)=>{const b=filtN('bandpass',1900,.8,g);src(L,b,'noise')});if(L)put(L,hiss)}}

// ----- what is on the screen -----
{const s=el('style','',`#wkbox{position:fixed;left:18px;bottom:128px;pointer-events:none;font-weight:700;font-size:17px;background:#24401fee;border:2px solid #b9d6a4;border-radius:4px;padding:5px 10px;white-space:nowrap}
#wkbox u{display:block;height:4px;background:#0008;margin-top:3px;text-decoration:none}#wkbox i{display:block;height:100%;background:#fff}`);document.head.append(s)}
const wkBox=el('div'),wkText=el('span'),wkBar=el('u'),wkFill=el('i');wkBox.id='wkbox';wkBox.hidden=true;wkBar.append(wkFill);wkBox.append(wkText,wkBar);document.body.append(wkBox);
const wkTo=()=>{const L=others().map(m=>m.n);return L.length?'\u25CF ON THE RADIO to '+L.join(', '):'\u25CF Nobody else has a walkie-talkie'};
function walkieHud(){
  if(TG.radio&&!micBox.hidden)txt(micText,wkTo());
  const L=[...WK.now].map(id=>mates.get(id)).filter(Boolean);wkBox.hidden=!L.length||mode==='menu';if(wkBox.hidden)return;
  txt(wkText,L.map(m=>m.n).join(', ')+' on the radio');wkBox.style.left=(micBox.hidden?18:micBox.offsetLeft+micBox.offsetWidth+8)+'px';
  let v=0;for(const id of WK.now){const l=TG.links.get(id);if(l?.an)v=Math.max(v,meter(l.an))}wkFill.style.width=Math.min(100,v*500)+'%'}

// ----- on the body: clipped to the belt, lifted to the mouth with the left hand -----
const WKBELT=[.118,-.005,.128],WKUP=V(.1,1,.1).normalize(),_wkq=new THREE.Quaternion();
function walkieMesh(){const g=mesh(walkieShape(new Build()));LEDC.r??=new THREE.MeshBasicMaterial({color:'#ff3a22'});LEDC.g??=new THREE.MeshBasicMaterial({color:'#6dff5a'});
  g.led=new THREE.Mesh(new THREE.BoxGeometry(.012,.01,.012),LEDC.g);g.led.position.set(.002,.072,.006);g.add(g.led);return g}
const handsBusy=(m,s)=>!!(s.st||s.bed||s.rv||s.se||s.re||s.fill||s.lock||m.rag||m.a.g||(s===me?me.job||me.bino||mapOn||me.lad:s.job||s.bino||s.mp||s.ld)||s.rd||m.a.key==='caract');
const dress0=dress;
dress=function(m,s,dt){
  dress0(m,s,dt);const has=s.wlk|0;if(!has&&!m.wkb)return;
  if(!m.wkb){m.wkb=walkieMesh();m.wkb.position.set(...WKBELT);m.wkb.rotation.set(.06,.55,0);m.hips.add(m.wkb);m.wkh=walkieMesh();m.up.add(m.wkh);m.wkt=0}
  const talk=has===2&&!handsBusy(m,s);m.wkt=clamp(m.wkt+(talk?dt:-dt)/.42,0,1);if(s.st)m.wkt=0;
  const w=m.wkt,inHand=w>.4;m.wkb.visible=has>0&&!inHand;m.wkh.visible=has>0&&inHand;
  const rx=has===1&&(s===me?WK.now.size>0:[...mates.values()].some(o=>o!==s&&o.wlk===2)||me.wlk===2&&together());
  for(const g of[m.wkb,m.wkh]){g.led.visible=has===2||rx;g.led.material=has===2?LEDC.r:LEDC.g}
  if(!w||!has)return;
  const u=ease(0,.4,w),v=ease(.4,1,w),q=['L','Le','Lh'].map(n=>m[n].quaternion.clone());
  m.head.rotation.z+=.1*v;m.head.rotation.x+=.05*v;
  const at=V(...WKBELT);at.y-=.03;at.lerp(V(.045,.51,.255),v);at.z+=Math.sin(v*Math.PI)*.1;
  m.wkh.position.copy(at);m.wkh.quaternion.setFromUnitVectors(UP,_y.copy(UP).lerp(WKUP,v).normalize()).multiply(_wkq.setFromAxisAngle(UP,.55+v*(Math.PI-.75)));
  gripHand(m,'L',at.clone().add(V(.035,-.02,.012)),_y.copy(UP).lerp(WKUP,v).normalize().clone(),[1,-.55,-.1]);
  ['L','Le','Lh'].forEach((n,i)=>m[n].quaternion.copy(_bq.copy(q[i]).slerp(m[n].quaternion,u)))};
// what friends are told about it
const mateBody0=mateBody;
mateBody=function(m,s){m.wlk=clamp(F(s.wl)|0,0,2);mateBody0(m,s)};

// ----- keys -----
addEventListener('keydown',e=>{if(e.code!=='KeyU'||e.repeat||mode==='menu'||typing(e)||e.ctrlKey||e.metaKey)return;radioKey(true)},true);
addEventListener('keyup',e=>{if(e.code==='KeyU')radioKey(false)},true);addEventListener('blur',()=>radioKey(false));
function walkieFrame(now){requestAnimationFrame(walkieFrame);try{walkieTick();radioVoices(now);walkieHud()}catch(e){console.error(e)}}
requestAnimationFrame(walkieFrame);
Object.assign(window.GF,{WK,radioKey,wkFar});
