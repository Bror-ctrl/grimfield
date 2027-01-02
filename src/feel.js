// ---------- feel: the world answers what people do, and so does the camera ----------
// Everything here is only drawn. Each PC works it out from things it already knows (what is near whom, what lost strength), so nothing is sent.
let feelT0=Infinity;                         // when this game began: what was already there then just is there
const feelOn=()=>mode!=='menu'&&performance.now()-feelT0>2500;
const people=()=>[me,...mates.values()].filter(p=>!p.st&&!(p.car>=0)),bodyOf=p=>p===me?mine.m:p.m;
function whoBy(x,y,z,r){if(!feelOn())return null;let b=null;for(const p of people()){const d=Math.hypot(p.x-x,p.z-z);if(d<r&&Math.abs(p.y-y)<2.2){r=d;b=p}}return b}
const handAt=(p,S='Rh')=>{const m=bodyOf(p);if(!m)return v3(p.x,p.y+1,p.z);m.g.updateMatrixWorld(true);return m[S].localToWorld(v3(0,-.08,.04))};

// ---- things on the ground go into the hand, and come out of it ----
const flies=[];
function liftOff(o,y){if(!o)return;const p=whoBy(o.position.x,y??o.position.y,o.position.z,3),n=flies.length;if(!p||n>24){scene.remove(o);return}
  flies.push({o,p,t:-.02-Math.min(8,flies.filter(f=>f.p===p&&f.up).length)*.05,T:.5,up:1,a:o.position.clone(),s:o.scale.x})}
function tossIn(o,y0){const p=whoBy(o.position.x,y0,o.position.z,1.75);if(!p)return;flies.push({o,p,t:0,T:.46,a:handAt(p),b:o.position.clone(),q:o.rotation.clone(),s:o.scale.x});o.position.copy(flies[flies.length-1].a)}
// something that was not lying anywhere: a piece of wood off a tree
function flyTo(o,x,y,z,p){o.position.set(x,y,z);scene.add(o);flies.push({o,p,t:0,T:.55,up:1,pop:.5,a:o.position.clone(),s:1.2})}
function simFlies(dt){for(let i=flies.length-1;i>=0;i--){const f=flies[i],o=f.o;f.t+=dt;const k=clamp(f.t/f.T,0,1);
    if(f.up){const q=f.pop?k:ease(.28,.9,k);if(q>0){const h=handAt(f.p);o.position.copy(f.a).lerp(h,q);o.position.y+=Math.sin(q*Math.PI)*(f.pop??.08);if(f.pop)o.rotation.x+=dt*9;o.scale.setScalar(f.s*(1-.65*ease(.7,1,k)))}
      if(k>=1){scene.remove(o);flies.splice(i,1)}continue}
    // thrown down: an arc, a small hop, and still
    const g1=.74,y=f.b.y,c=k<g1?k/g1:1;o.position.lerpVectors(f.a,f.b,Math.min(1,k<g1?c*.9:.9+(k-g1)/(1-g1)*.1));o.position.y=k<g1?lerp(f.a.y,y,c*c)+Math.sin(c*Math.PI)*.12:y+Math.sin((k-g1)/(1-g1)*Math.PI)*.055;
    const r=1-k;o.rotation.set(f.q.x+r*r*5,f.q.y+r*3,f.q.z);if(k>=1){o.position.copy(f.b);o.rotation.copy(f.q);flies.splice(i,1)}}}
const flyStop=o=>{const i=flies.findIndex(f=>f.o===o);if(i>=0){const f=flies[i];if(f.b){o.position.copy(f.b);o.rotation.copy(f.q)}flies.splice(i,1)}};

// ---- what is set up rises, what is taken down is laid flat, and what is hit shakes ----
const moves1=[];                             // {o, t, T, f(k)}: f is given 0..1 and 1 is always how the thing really stands
const moveIt=(o,T,f,end)=>{const m={o,t:0,T,f,end};f(0);moves1.push(m)};
function simMoves1(dt){for(let i=moves1.length-1;i>=0;i--){const m=moves1[i];m.t+=dt;const k=Math.min(1,m.t/m.T);m.f(k);if(k>=1){moves1.splice(i,1);m.end?.()}}}
const settle1=k=>k<.62?smooth(k/.62)*(k/.62):1-Math.sin((k-.62)/.38*Math.PI)*.055*(1-k)*2;         // falls into place and gives a little
const dust=(x,y,z,n,w=.6)=>{for(let i=0;i<n;i++)bit(x+rand(-w,w),y+.05,z+rand(-w,w),rand(-.7,.7),rand(.3,1.3),rand(-.7,.7),rand(.02,.05),rand(.3,.6),cp)};
function raiseBuild(b){const p=whoBy(b.x,b.y,b.z,2.8);if(!p)return;const o=b.m,y=o.position.y;
  if(b.k==='a'){moveIt(o,1.1,k=>{const n=Math.min(3,k*3.6|0),q=clamp(k*3.6-n,0,1);o.position.y=y+.42*(1-(n+(q>.7?smooth((q-.7)/.3):0))/3*(n>=3?0:1))*(n>=3?0:1);o.rotation.z=Math.sin(k*40)*.03*(1-k)});return}
  o.rotation.order='YXZ';const side=b.r?Math.sign(p.x-b.x):Math.sign(p.z-b.z)||1;moveIt(o,.8,k=>{o.rotation.x=-side*1.5*(1-settle1(k))},()=>dust(b.x,b.y,b.z,8,.8));setTimeout(()=>{if(builds.has(b.id))sfx('thud',b.x,b.y+.3,b.z,{v:.4})},480)}
function lowerBuild(b){if(!feelOn()||Math.hypot(b.x-cam.position.x,b.z-cam.position.z)>60){scene.remove(b.m);return}const o=b.m,broke=!(b.hp>0),z=[...zeds.values()].find(q=>q.st===2&&Math.hypot(q.x-b.x,q.z-b.z)<2.2),p=z||whoBy(b.x,b.y,b.z,3);o.rotation.order='YXZ';
  const side=-(b.r?Math.sign((p?.x??b.x+1)-b.x):Math.sign((p?.z??b.z+1)-b.z))||1,y=o.position.y;moveIt(o,broke||z?.95:.6,k=>{o.rotation.x=side*1.5*(k<.6?(k/.6)**2:1);o.position.y=y-(k>.8?(k-.8)*.4:0)},()=>{scene.remove(o);dust(b.x,b.y,b.z,broke?14:5,.9)})}
function shakeIt(o,n=1){if(moves1.some(m=>m.o===o&&!m.jolt))return;const old=moves1.findIndex(m=>m.o===o);if(old>=0){moves1[old].f(1);moves1.splice(old,1)}const x=o.position.x,z=o.position.z,rz=o.rotation.z,rx=o.rotation.x,a=rand(0,6.3);
  moveIt(o,.34,k=>{const w=Math.sin(k*34)*(1-k)**2*n;o.position.x=x+Math.sin(a)*w*.03;o.position.z=z+Math.cos(a)*w*.03;o.rotation.z=rz+w*.035;o.rotation.x=rx+w*.02;if(k>=1){o.position.x=x;o.position.z=z;o.rotation.z=rz;o.rotation.x=rx}});moves1[moves1.length-1].jolt=1}
function setDown(o){const y=o.position.y,p=whoBy(o.position.x,y,o.position.z,2.6);if(!p)return;moveIt(o,.5,k=>{o.position.y=y+.45*(1-settle1(k));o.rotation.z=.22*(1-settle1(k))},()=>dust(o.position.x,y,o.position.z,6))}
// a campfire: the stones and wood are laid, and then it catches
function layFire(f){if(!whoBy(f.x,f.y,f.z,2.8)){f.lit=1;return}f.lit=0;const o=f.m;moveIt(o,1.5,k=>{const a=smooth(clamp(k/.5,0,1));o.scale.set(.55+.45*a,.05+.95*a,.55+.45*a);f.lit=ease(.55,1,k)},()=>{f.lit=1});setTimeout(()=>{if(fires.has(f.id))for(let i=0;i<12;i++)bit(f.x,f.y+.25,f.z,rand(-.7,.7),rand(1,2.6),rand(-.7,.7),.025,.6,cSpark)},850)}

// trees: a blow goes up through the trunk and brings needles down
const treeMove=new Map(),cNeedle=lin('#4f6030'),_tm=new THREE.Matrix4(),_tr=new THREE.Matrix4();
function chopped(t,s){setTimeout(()=>{if(mode!=='menu'&&!s.st)shakeTree(t,s.x,s.z)},440/(WEP[AXE].sw||2.6))}
function shakeTree(t,x,z){if(Math.hypot(t.x-cam.position.x,t.z-cam.position.z)>70)return;const d=Math.hypot(t.x-x,t.z-z)||1,q=treeMove.get(t);treeMove.set(t,{t:0,m:q?.m||t.m.clone(),x:(t.x-x)/d,z:(t.z-z)/d});
  const y=t.m.elements[13];for(let i=0;i<9;i++)bit(t.x+rand(-1.5,1.5),y+rand(2.4,4.5),t.z+rand(-1.5,1.5),rand(-.4,.4),rand(-.3,0),rand(-.4,.4),rand(.02,.045),rand(1,1.9),cNeedle,1.5)}
function simTrees1(dt){for(const[t,q]of treeMove){q.t+=dt;const k=q.t/.8;if(k>=1){t.m.copy(q.m);treeMove.delete(t)}else{const w=Math.sin(q.t*26)*.022*(1-k)**2,e=q.m.elements;_tr.makeRotationAxis(_ax.set(q.z,0,-q.x),w);t.m.copy(_tm.makeTranslation(e[12],e[13],e[14])).multiply(_tr).multiply(_tm.makeTranslation(-e[12],-e[13],-e[14])).multiply(q.m)}treesNew=true}}

// doors, boards and windows of the home shake when they are hit, and when a board goes on
function simOps1(dt){if(!hm.h)return;for(const o of hm.h.ops){if(o.hp1===undefined||o.h1!==feelT0){o.hp1=o.hp;o.h1=feelT0}
    if(o.hp!==o.hp1){if(feelOn())o.jt=.4*(o.hp<o.hp1?1:.5);o.hp1=o.hp}
    if(o.jt>0){o.jt-=dt;const w=o.jt>0?Math.sin(o.jt*70)*o.jt:0,a=o.a;o.jz=w*.12;if(o.k==='d')o.a+=w*.16;drawOp(o);o.a=a}}}

// ---- the pump: its handle goes with the hands, and the water comes ----
const PUMPA=-.5,pumpG=[];
for(const p of pumps)if(p.y!==undefined){const b=new Build();b.box(0,0,-.28,.035,.04,.62,'#3a3c3c').box(0,.005,-.56,.05,.055,.09,'#57301f');const g=new THREE.Group(),h=mesh(b);g.position.set(p.x,p.y+1.25,p.z);g.rotation.order='YXZ';g.rotation.set(PUMPA,p.ry,0);g.add(h);scene.add(g);pumpG.push({p,g,w:0})}
// you walk round to the end of the handle, and both hands take it
let pumpTo=null;
function toPump(p){const q=pumpG.find(q=>q.p===p);pumpTo=null;if(!q)return;
  for(const[lx,lz]of[[0,-.98],[.46,-.5],[-.46,-.5]]){const s=Math.sin(p.ry),c=Math.cos(p.ry),x=p.x+lx*c+lz*s,z=p.z-lx*s+lz*c,o={x,z};push(o,.34,me.y);if(Math.hypot(o.x-x,o.z-z)>.03)continue;
    const a=Math.atan2(me.x-p.x,me.z-p.z),b=Math.atan2(x-p.x,z-p.z),r=Math.hypot(me.x-p.x,me.z-p.z);pumpTo={p,a,d:wrap(b-a),r,R:Math.hypot(x-p.x,z-p.z),f:lx?b+Math.PI+Math.sign(lx)*-.75:b+Math.PI,t:0,T:clamp(Math.max(Math.abs(wrap(b-a))*.9,Math.abs(r-1))/2.6,.15,1)};pumpTo.T*=.62;return}}
function pumpStep(dt,stop){const o=pumpTo;if(!o)return;if(stop||me.st||me.gk!=='pump'||o.t>GEST.pump){pumpTo=null;return}
  const k0=clamp(o.t/o.T,0,1);o.t+=dt;const k=clamp(o.t/o.T,0,1);if(k0<1){const w=o.a+o.d*k,r=lerp(o.r,o.R,k),x=o.p.x+Math.sin(w)*r,z=o.p.z+Math.cos(w)*r;me.v=Math.min(4,Math.hypot(x-me.x,z-me.z)/Math.max(dt,.005));me.face=turn(me.face,k<.7?Math.atan2(x-me.x,z-me.z):o.f,dt*14);me.x=x;me.z=z}else me.face=turn(me.face,o.f,dt*12)}
const pumpOn=p=>pulse(.28,.36,.86,.93,p);           // how much of the stroke the handle does
function pumpHold(m,p,t){let q=null;for(const g of pumpG)if(Math.hypot(g.p.x-m.g.position.x,g.p.z-m.g.position.z)<1.25)q=g;if(!q)return false;
  const k=pulse(.2,.34,.9,1,p),a=Math.sin(t*6.5);m.up.rotation.x+=(.2-a*.1)*k;m.hips.position.y-=.03*k*(1-a);q.w=a*.32*pumpOn(p);q.g.rotation.x=PUMPA+q.w;q.by=performance.now();if(k<.01)return true;m.g.updateMatrixWorld(true);q.g.updateMatrixWorld(true);
  const E=v3(0,.03,-.56).applyMatrix4(q.g.matrixWorld),near=m.up.worldToLocal(E.clone());if(near.length()>.95||near.z<0)return true;
  for(const[S,z]of[['R',-.57],['L',-.46]])withArm(m,S,k,()=>{const h=m.up.worldToLocal(v3(0,.02,z).applyMatrix4(q.g.matrixWorld));grab(m,S,h.x,h.y,h.z)});return true}
function simPumps(dt){for(const q of pumpG){q.g.visible=Math.hypot(q.p.x-cam.position.x,q.p.z-cam.position.z)<90;if(!q.g.visible)continue;let u=null;for(const s of people()){const m=bodyOf(s);if(m?.a?.g==='pump'&&Math.hypot(s.x-q.p.x,s.z-q.p.z)<2.2)u=m}
    const a=u?q.w/.32:0;if(!u||performance.now()-(q.by||0)>300)q.w=lerp(q.w,0,1-Math.exp(-dt*14));q.g.rotation.x=PUMPA+q.w;
    if(u&&a<-.1&&Math.random()<dt*45){const s=Math.sin(q.p.ry),c=Math.cos(q.p.ry);bit(q.p.x+s*.36,q.p.y+.8,q.p.z+c*.36,rand(-.1,.1)+s*.2,-.3,rand(-.1,.1)+c*.2,rand(.02,.04),.35,cWater)}}}

// ---- the storage chest: the lid goes up for whoever looks in it. The radio: the dial turns ----
let chestA=0,genWas=null;
function simHome1(dt){if(!hm.h)return;const C=hm.h.chest,use=j=>p=>(p===me?me.job:p.job)===j;
  const open=C&&people().some(p=>use(12)(p)&&Math.hypot(p.x-C.x,p.z-C.z)<3)||C&&[...zeds.values()].some(z=>z.gk==='pick'&&TYPES[z.t].own&&Math.hypot(z.x-C.x,z.z-C.z)<1.5);chestA=clamp(chestA+(open?dt*2.8:-dt*2.4),0,1);chestM.lid.rotation.x=-lidEase(chestA)*1.15;chestM.tray.visible=chestA>.02;
  const R=hm.h.radio;if(R&&people().some(p=>use(13)(p)&&Math.hypot(p.x-R.x,p.z-R.z)<3)){radioM.dial.rotation.y=Math.sin(performance.now()/420)*1.6;radioM.lit.visible=true}else radioM.lit.visible=false;
  const on=genOn();if(on!==genWas){if(genWas!==null&&feelOn()&&genM.visible){shakeIt(genM,on?2:1);if(on)for(let i=0;i<4;i++)smokePuff(genM.position.clone().add(v3(rand(-.1,.1),.6,rand(-.1,.1))),rand(-.3,.3),rand(.4,.8),rand(-.3,.3),.12,1.4,.35)}genWas=on}}
// a door or lid swings up fast and comes to rest against its stop
const lidEase=a=>a<.78?smooth(a/.78):1-Math.sin((a-.78)/.22*Math.PI)*.045;

// ---- bodies that are searched are turned over a little, and fires take the wood with a shower of sparks ----
let nudgeT=0;
function simTouch(dt){if((nudgeT-=dt)<0){nudgeT=.34;for(const s of people())if(s===me?searching?.rag:s.se&&!s.lock)for(const c of corpses.values()){const p=c.rag.p[1];if(Math.hypot(p.x-s.x,p.z-s.z)<1.5&&c.t<BODY_T){const i=[1,3,9,0][Math.random()*4|0],q=c.rag.p[i];c.rag.kick(q.x,q.y,q.z,{x:rand(-.55,.55),y:rand(.25,.6),z:rand(-.55,.55)});break}}}
  for(const f of fires.values()){if(f.t1!==undefined&&f.t>f.t1+40&&feelOn()){f.flare=1;for(let i=0;i<16;i++)bit(f.x+rand(-.15,.15),f.y+.35,f.z+rand(-.15,.15),rand(-1,1),rand(1.4,3.6),rand(-1,1),.028,rand(.5,1),cSpark)}f.t1=f.t;f.flare=Math.max(0,(f.flare||0)-dt*1.2)}
  for(const[map,key]of[[builds,'hp'],[traps,'hp']])for(const b of map.values()){if(b.h1!==undefined&&b.hp!==b.h1&&feelOn())shakeIt(b.m,b.hp<b.h1?1:.5);b.h1=b.hp}}

// ---------- the camera ----------
// It only moves sideways, up and down, and rolls: the middle of the picture stays where the shot goes.
const CF={on:(save('cam')??(matchMedia('(prefers-reduced-motion: reduce)').matches?'0':'1'))==='1',y:0,vy:0,r:0,vr:0,x:0,vx:0,b:0,vb:0,air:0,fall:0,sh:0,hurt:0,hj:0,hs:0,fov:0};
function camHit(x,y,r,b=0){CF.vx+=x;CF.vy+=y;CF.vr+=r;CF.vb+=b}
const spring1=(p,v,k,c,dt)=>{CF[v]+=(-k*CF[p]-c*CF[v])*dt;CF[p]+=CF[v]*dt};
function camFeel(dt){
  const ground=me.y<=standAt(me.x,me.z,me.y)+.06;if(!ground){CF.air=1;CF.fall=Math.min(CF.fall,me.vy)}else if(CF.air){if(CF.fall<-2&&!me.st)camHit(0,clamp(CF.fall*.16,-1.5,0),0);CF.air=0;CF.fall=0}
  if(me.sh!==CF.sh){if(me.sh>CF.sh)camHit(0,KICK[me.w]*.05,rand(-1,1)*KICK[me.w]*.045,KICK[me.w]*.32);CF.sh=me.sh}
  if((me.hj.pn|0)!==CF.hj){CF.hj=me.hj.pn|0;if(CF.hj){const w=(me.hj.pc/10|0)/64*TAU-me.yaw,p=Math.min(1.5,me.hj.pc%10/4)*(me.car>=0?.5:1);camHit(Math.sin(w)*.95*p,-.5*p,(Math.sin(w)||.2)*.95*p,-Math.cos(w)*.75*p)}}      // knocked the way the shot went
  else if(me.hurt>CF.hurt+.3){let z=null,bd=3;for(const q of zeds.values()){const d=Math.hypot(q.x-me.x,q.z-me.z);if(q.st===2&&d<bd){bd=d;z=q}}const s=z?Math.sign(Math.sin(me.yaw-Math.atan2(z.x-me.x,z.z-me.z)))||1:Math.random()<.5?1:-1;camHit(s*.5,-.35,s*.55,.25)}CF.hurt=me.hurt;
  for(let t=Math.min(dt,.1);t>0;t-=.012){const h=Math.min(t,.012);spring1('y','vy',190,17,h);spring1('x','vx',190,17,h);spring1('r','vr',170,15,h);spring1('b','vb',210,20,h)}
  if(!CF.on||me.st||me.bino||SV.k>.9)return;
  const G=mine.m?.gait,ph=mine.m?.ph||0,air=mine.m?.a?.air||0,k=ease(.4,3.5,me.v)*(1-air)*(me.aim?.4:1),run=G?.run||0,bx=Math.sin(ph)*(.009+run*.016)*k,by=Math.cos(ph*2)*(.011+run*.02)*k;
  const C=Math.cos(me.yaw),S=Math.sin(me.yaw),side=(me.vx||0)*C-(me.vz||0)*S,f=fwd();CF.tilt=lerp(CF.tilt||0,clamp(side*.0024,-.014,.014),1-Math.exp(-dt*7));
  const x=clamp(CF.x,-.09,.09)+bx,y=clamp(CF.y,-.2,.12)+by;cam.position.x-=C*x;cam.position.z+=S*x;cam.position.y=Math.max(cam.position.y+y,height(cam.position.x,cam.position.z)+.2);if(camD>.7)cam.position.addScaledVector(f,-clamp(CF.b,-.05,.07));
  cam.rotation.z+=CF.tilt+clamp(CF.r,-.07,.07)+Math.sin(ph)*.0025*run*k}
const runFov=()=>CF.on&&me.v>5&&!me.aim?5:0;
// a blow that lands stops for a moment in what it hit
function landed1(hard){CF.hs=hard?.085:.06;camHit(rand(-.1,.1),-.16*(hard?2:1),rand(-.16,.16)*(hard?1.8:1))}
function blastFeel(x,z){const d=Math.hypot(x-me.x,z-me.z);if(d<45){const k=(1-d/45)**2;camHit(rand(-1,1)*1.6*k,1.5*k,rand(-1,1)*1.5*k,.8*k)}}
{const l=el('label','','');const i=el('input');i.type='checkbox';i.id='camb';i.checked=CF.on;l.htmlFor='camb';l.append(i,' Camera moves with your steps and hits');$('fpsb').closest('label').after(l);i.onchange=()=>{CF.on=i.checked;save('cam',CF.on?'1':'0')}}

// ---------- signs on the screen ----------
let crossS=-1,ammoN='',bigK='',hpWas=100,fadeWas='';
const lessMove=matchMedia('(prefers-reduced-motion: reduce)'),anim1=(e,K,t)=>{if(!lessMove.matches)e.animate?.(K,{duration:t,easing:'ease-out'})};
const fadeE=el('div');fadeE.id='fade';$('hud').before(fadeE);
{const s=el('i');s.id='hplost';$('hp').before(s)}
function hudFeel(dt){
  const W=WEP[me.w],s=Math.round(W.melee?0:clamp((W.sp||0)*260,0,10)*(me.aim?.4:1)+me.v*1.3+me.recoil*13);if(s!==crossS){crossS=s;$('cross').style.setProperty('--s',s+'px')}
  $('mark').style.transform=markT>0?'scale('+(1+markT*5).toFixed(2)+')':'';
  const a=me.w+':'+me.mag[me.w];if(a!==ammoN){ammoN=a;anim1($('ammo'),[{transform:'scale(1.12)'},{transform:'none'}],130)}
  if($('big').k!==bigK){bigK=$('big').k;if(bigK&&bigK!=='|')anim1($('big'),[{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'none'}],350)}
  if(Math.abs(me.hp-hpWas)>.05){const lost=me.hp<hpWas-3;hpWas=me.hp;$('hplost').style.width=me.hp+'%';if(lost)anim1($('vit'),[{transform:'translateX(5px)'},{transform:'translateX(-4px)'},{transform:'translateX(2px)'},{transform:'none'}],260)}
  const f=me.bed?'sleep':me.st===2?'dead':me.st===1?'down':'';if(f!==fadeWas){fadeWas=f;fadeE.className=f}}
// messages slide in and fade out, instead of all being written again
function drawLog(){const box=$('log'),keep=new Set();for(const l of logs){if(!l[2]){l[2]=el('div','',l[0]);box.append(l[2])}keep.add(l[2])}
  for(const e of[...box.children])if(!keep.has(e)&&!e.classList.contains('out')){e.classList.add('out');setTimeout(()=>e.remove(),220)}}
// things that are new in the backpack pop up once
const ivBorn=new WeakMap();let ivFirst=true;
function ivPop(it,s){const now=performance.now();if(!ivBorn.has(it))ivBorn.set(it,feelOn()&&!ivFirst?now:-1e4);const a=now-ivBorn.get(it);if(a<260){s.classList.add('new');s.style.animationDelay=-a+'ms'}}

// a shake of the head when something can't be done, a tug at what is locked
const mayGest=()=>feelOn()&&!me.st&&!(me.car>=0)&&!me.bed&&!me.use&&!me.heal&&!me.re&&!(mine.m?.a?.g);
const cantDo=/^(No |Backpack is full|Your pockets are full|There is no |Nothing to |You have no |You don't have |You are not |This gun has no|The tank is full|Not |Too )/;
function tug(b){if(mayGest())gesture('rattle');const o=b&&openers.find(q=>q.id===boxId(b));if(o)o.tug=.5}
const tugA=(o,dt)=>{o.tug=Math.max(0,o.tug-dt);return Math.abs(Math.sin(o.tug*26))*.03*Math.min(1,o.tug*4)};

function simFeel(dt){simFlies(dt);simMoves1(dt);simTrees1(dt);simShells(dt);if(mode==='menu')return;simOps1(dt);simPumps(dt);simHome1(dt);simTouch(dt);CF.hs=Math.max(0,CF.hs-dt)}
