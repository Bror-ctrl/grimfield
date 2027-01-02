// ---------- siphoning: a hose into the tank of a wreck, suck until it runs, and let it run into an empty can ----------
// How much is in a wreck follows from where it stands: 0 to 3 cans. What was taken is in `broken` with the missing wheels (wheels.js): v<place>.6 to .8 for each can, .9 once the tank is known to be dry.
// The work is a car action called 'siph'. a.j is 1 when the tank turns out to be dry: then it ends after the sucking.
ITEMS.hose={n:'rubber hose',max:1,val:10,t:'Push it into the tank of a wrecked car and get the fuel out into an empty fuel can.'};
MORE_MODELS.hose=b=>{for(let i=0;i<3;i++)b.add(new THREE.TorusGeometry(.13-i*.012,.017,6,18),mat4(0,-.03+i*.03,0,1,1,1,0,Math.PI/2),shade('#a9ad8e',.9+i*.07));b.cyl(.13,-.03,.07,.017,.017,.14,'#a9ad8e',6,1,Math.PI/2).cyl(.13,-.03,.142,.011,.011,.004,'#2a2b22',6,1,Math.PI/2);for(const a of[.6,2.9])b.box(Math.cos(a)*.12,0,Math.sin(a)*.12,.03,.11,.05,'#3a3c3a',-a);return b};
for(const[k,w]of[['trunk',.7],['toolchest',1.3],['cargo',.5],['undersink',.35],['crate',.25]])FIND[k]?.push(['hose',1,w]);
SFX.suck=[{ref:1.5,max:12,len:.6},(q,t)=>{nz(q,t,.42,.16,700,{to:1900,q:3,a:.12});for(let i=0;i<4;i++)os(q,t+.1+i*.08,.06,.03,rand(240,420),{to:rand(150,260)})}];
SFX.spit=[{ref:1.5,max:14,len:.4},(q,t)=>{nz(q,t,.07,.3,2600,{q:1.2});nz(q,t+.05,.16,.14,1200,{q:.8,to:500})}];
const SIPH_T=11.8,SIPH_DRY=6.6,siphC=lin('#a8661a');
for(const W of wrecks){const big=W.K.half>2.5,s0=hash(W.x*.7,W.z*1.3)<.5?-1:1;let s=s0;
  for(const q of[s0,-s0]){const[x,z]=wheelAt(W,q*((big?1.08:.86)+.6),big?.35:-1.86),t={x,z};push(t,.34,height(x,z));if(Math.hypot(t.x-x,t.z-z)<.1){s=q;W.room=1;break}}
  W.fs=s;W.fill=big?[s*1.08,.86,.35]:[s*.862,.7,-1.86];const h=hash(W.x*1.31+5,W.z*.73);W.tank=big?h<.2?0:h<.6?2:3:h<.35?0:h<.85?1:2}
const siphTook=W=>[6,7,8].filter(n=>broken.has(W.key+'.'+n)).length,siphDry=W=>broken.has(W.key+'.9'),siphLeft=W=>siphDry(W)?0:Math.max(0,W.tank-siphTook(W));
// the flap, and on a truck the tank itself. Made when somebody comes close
function siphMesh(W){if(W.cap)return W.cap;const big=W.K.half>2.5,[x,y,z]=W.fill,s=W.fs,g=new THREE.Group(),b=new Build(),f=new Build(),c=W.gs.length?boxes.find(q=>q.boot?.W===W)?.boot.col||'#7a452b':'#7a452b';
  if(big)b.cyl(s*.88,.72,.35,.24,.24,.7,'#3b3f38',12,1,Math.PI/2).box(s*.88,.84,.12,.5,.03,.05,'#2b2e2a',0,0,0).box(s*.88,.84,.58,.5,.03,.05,'#2b2e2a');
  b.box(x-s*.004,y,z,.02,.19,.19,shade(c,.45),0,0,big?0:s*.15);b.cyl(x+s*.008,y,z,.052,.052,.02,'#1c1e20',10,1,0,Math.PI/2).cyl(x+s*.02,y,z,.03,.03,.006,'#050505',8,1,0,Math.PI/2);
  f.box(0,0,.085,.014,.17,.17,c,0,0,0).box(s*.009,.01,.14,.008,.05,.03,shade(c,.5)).box(s*.008,-.05,.06,.003,.05,.08,'#5a3524');
  const H=new THREE.Group();H.position.set(x+s*.026,y,z-.085);if(!big)H.rotation.z=s*.15;const h=new THREE.Group();h.add(mesh(f));H.add(h);g.add(mesh(b),H);g.flap=h;W.M.decompose(g.position,g.quaternion,g.scale);scene.add(g);W.gs.push(g);W.redo=true;return W.cap=g}
const siphJob=W=>{for(const a of acts.values())if(a.k==='siph'&&a.c===W.i)return a;return null};
const siphOpen=a=>a?pulse(.75,1.1,(a.j?SIPH_DRY:SIPH_T)-1.25,(a.j?SIPH_DRY:SIPH_T)-.9,a.t):0;
function siphLook(){for(const W of wrecks){const d=Math.abs(W.x-cam.position.x)+Math.abs(W.z-cam.position.z);if(d<70)siphMesh(W).visible=true;else if(W.cap)W.cap.visible=false;if(W.cap?.visible){const v=siphOpen(siphJob(W));if(W.cap.v!==v)W.cap.flap.rotation.y=(W.cap.v=v)*W.fs*1.9}}}

// ---- what F does ----
function siphNear(){near.siph=null;if(near.car||me.car>=0)return;for(const W of wrecks){const dx=me.x-W.x,dz=me.z-W.z;if(Math.abs(dx)+Math.abs(dz)>6||Math.abs(me.y-W.y)>1.6||!W.room)continue;const[x,z]=wheelAt(W,W.fill[0],W.fill[2]),d=Math.hypot(me.x-x,me.z-z);if(d>1.25)continue;
    const s=Math.sin(W.yaw),k=Math.cos(W.yaw);if((dx*k-dz*s)*W.fs<W.K.W/2-.1)continue;act1('siph',W.i,d,{siph:W},x,W.y+W.fill[1]+.3,z);
    const own=count('hose')&&count('ecan')&&!siphDry(W),busy=near.item||near.body||near.mate||near.use||near.pat;
    if(own&&!busy){if(near.box&&boxDist(near.box)<d-.35)continue;near.box=null;near.wheel=null;near.siph=W}else if(!busy&&!near.box&&!near.wheel)near.siph=W}}
const siphTip=()=>{const W=near.siph,h=count('hose'),e=count('ecan');return siphDry(W)?'The tank of this wreck is empty':h&&e?'F: siphon fuel out of this wreck':'There may be fuel in this tank. You need '+(h?'an empty fuel can':e?'a rubber hose':'a rubber hose and an empty fuel can')};
function useSiphon(){const W=near.siph;if(carBusy())return;if(siphDry(W)||!count('hose')||!count('ecan'))return log(siphTip());if(siphJob(W))return log('Somebody is already at this tank');carBy(W.i);siphMesh(W);
  const p=carSpot(W,'siph',0),t={x:p.x,z:p.z};push(t,.34,floorAt(p.x,p.z));if(Math.hypot(t.x-p.x,t.z-p.z)>.25||walled(me.x,me.z,p.x,p.z))return log('There is no room to reach the tank');
  const dry=!siphLeft(W);me.w=0;me.re=0;carWork('siph',W,{j:dry?1:0,done:()=>{const e={k:'siph',i:W.i};if(!dry)lose('ecan',1);else log('Nothing but air. This tank is empty');net.host?hostSiph(e,net.id):net.event(e);bagDirty=true}})}
// the host knows what is left. Nobody gets the same can twice
function hostSiph(e,by){const W=wrecks[(e.i|0)-WRECK0],P=by===net.id?me:mates.get(by);if(!W||!P||Math.hypot(P.x-W.x,P.z-W.z)>W.K.half+5)return;const n=siphLeft(W),add=q=>{const b=W.key+'.'+q;if(broken.has(b))return;broken.add(b);reactVer++;net.event({k:'brk',b})},give1=k=>{const it=okItem({k,n:1});by===net.id?receive(it,true):net.event({k:'got',it},by)};
  if(n){add(6+siphTook(W));give1('fuel');tell('The can is full',by)}else if(!siphDry(W))add(9);else{give1('ecan');tell('The tank was already empty',by)}}

// ---- how it looks ----
const siphHM=new THREE.MeshLambertMaterial({color:lin('#b4b795')}),siphFM=new THREE.MeshLambertMaterial({color:siphC,emissive:siphC,emissiveIntensity:.25});
function siphEnd(a){for(const k of['line','fuel9'])if(a[k]){scene.remove(a[k]);a[k].geometry.dispose();a[k]=null}}
const _siv=new THREE.Vector3();
function siphPose(m,s,a,c,dt){const t=a.t,dry=a.j,T=a.dur,F=c.fill,S=c.fs,end=T-1.7,L=(x,y,z)=>new THREE.Vector3(x,y,z).applyMatrix4(c.m.body.matrixWorld);
  const kn=ease(.25,.7,t)*(1-ease(T-.45,T,t)),suck=pulse(3.05,3.3,4.55,4.75,t),pull=suck*Math.max(0,Math.sin((t-3.15)*4.3)),spit=dry?0:pulse(4.85,5.05,5.25,5.6,t),flow=dry?0:ease(5.3,5.6,t)*(1-ease(end-.35,end,t));
  // on one knee beside the tank, leaning to the hole, then back to the can
  m.hips.position.y=lerp(.95,.55,kn);m.LR.rotation.set(-1.45*kn,0,-.12*kn);m.LRk.rotation.x=1.5*kn;m.LL.rotation.set(.12*kn,0,.1*kn);m.LLk.rotation.x=1.5*kn;
  m.up.rotation.set(.12+.3*kn*(1-suck)+.05*pull,0,0);m.head.rotation.set(.3*kn*(1-suck)-.25*pull-.15*suck,0,0);
  if(spit){m.up.rotation.y+=.5*spit*-S;m.head.rotation.y+=.55*spit*-S;m.head.rotation.x+=.35*spit}
  if(flow){m.head.rotation.x+=.1*flow;m.head.rotation.y+=Math.sin(t*.9)*.3*flow}
  m.g.updateMatrixWorld(true);
  const hole=L(F[0]+S*.02,F[1],F[2]),out=L(F[0]+S*.14,F[1]+.015,F[2]),mouth=m.head.localToWorld(V(0,.078,.125));
  // the can stands beside the knee, lower than the tank
  const cs=L(F[0]+S*.36,0,F[2]-.42);cs.y=floorAt(cs.x,cs.z)+.185;const up=m.up.localToWorld(V(.3*S,.0,.3)),can=caThing2(a),lift=Math.max(1-ease(.35,.8,t),ease(T-.75,T-.35,t));can.position.copy(cs).lerp(up,lift);can.rotation.set(0,c.yaw+Math.PI/2*S+Math.PI*.5,0);can.visible=t>.12&&t<T-.15;can.updateMatrixWorld(true);
  const cm=can.localToWorld(V(.11,.235,0)),cup=can.localToWorld(V(.11,.4,0));
  // the free end: from the lap to the mouth, and into the can while it runs
  const inn=ease(1.2,2.8,t)*(1-ease(end,end+.45,t)),lap=m.up.localToWorld(V(-.16,-.2,.36)),E=lap.clone().lerp(mouth,ease(2.75,3.15,t)),toCan=dry?0:ease(4.7,4.85,t)*0+ease(4.75,5.2,t),low=dry?ease(4.7,5,t):0;
  if(toCan){const q=clamp(toCan*1.25,0,1),k=clamp(toCan*5-4,0,1);E.lerp(cup,smooth(q));E.y+=Math.sin(Math.min(1,toCan)*Math.PI)*.08;E.lerp(cm.clone().add(_siv.set(0,-.07,0)),k)}if(low)E.lerp(lap,low);const back=ease(end,end+.45,t);if(back)E.lerp(lap,back);
  const A=hole.clone().lerp(L(F[0]-S*.12,F[1]-.08,F[2]),inn),hose=t>1&&t<T-.7;
  // before it goes in and after it came out, the other end is in the hands too
  const offA=Math.max(1-ease(1.05,1.3,t),ease(end+.35,end+.6,t));if(offA)A.lerp(m.up.localToWorld(V(.14,-.16,.42)),offA);
  if(hose){if(!a.line){a.line=gasHose();a.line.material=siphHM;a.fuel9=gasHose();a.fuel9.material=siphFM;scene.add(a.line,a.fuel9)}
    const o=offA>.02?A.clone().lerp(out,1-offA):out,sag=lerp(.42,.2,inn)*(1-.35*suck),g=floorAt(E.x,E.z)+.03,mid=o.clone().lerp(E,.5),side=L(F[0]+S*.42,0,F[2]-.12),fl=q=>{q.y=Math.max(g,q.y);return q};
    mid.lerp(side.setY(mid.y),.35);mid.y-=sag;const e0=E.clone();if(toCan>.6)e0.y=Math.max(e0.y,cm.y)+.13;else if(suck>.2)e0.add(_siv.set(0,-.11,0)).lerp(o,.12);else e0.y-=.1;
    const P=new THREE.CatmullRomCurve3([A,o,fl(o.clone().lerp(mid,.55).add(_siv.set(0,-sag*.25,0))),fl(mid),fl(e0),E],false,'centripetal').getSpacedPoints(HN-1);gasTube(a.line,P,.0135);a.line.visible=true;
    // the fuel climbs with every pull and falls back a little, and then it runs by itself
    const rise=dry?.16*pull*suck:t<4.75?clamp(ease(3.1,4.75,t)+.06*pull,0,1)*(t>3.1):1,tail=dry?0:ease(end-.5,end,t),i0=Math.floor(tail*(HN-1)),i1=Math.round(rise*(HN-1));a.fuel9.visible=i1-i0>1;
    if(a.fuel9.visible){const Q=gasEven(P.slice(i0,i1+1),HN);gasTube(a.fuel9,Q,.0142+.0012*Math.sin(t*9))}}
  else if(a.line)siphEnd(a);
  // hands: the can down, the flap, feeding the hose hand over hand, one on the hose at the hole and one on the free end
  const H=(S_,p,k,rest)=>hand(m,S_,rest.lerp(caChestAt(m,p),k)),rR=V(-.2,-.2,.34),rL=V(.2,-.2,.34),hL=S>0?'L':'R',hR=S>0?'R':'L',rest=q=>q==='R'?rR.clone():rL.clone();
  const canH=can.localToWorld(V(0,.25,0)),k1=pulse(-.1,.05,.8,1,t)+ease(T-.95,T-.7,t),flap=pulse(.65,.8,1.05,1.2,t)+pulse(T-1.35,T-1.2,T-.95,T-.8,t),fd=pulse(1.1,1.3,2.7,2.9,t)+pulse(end-.1,end+.05,end+.4,end+.55,t),ph=(t*2.1)%1,fp=out.clone().lerp(L(F[0]+S*.3,F[1]-.04,F[2]),t<4?1-ph:ph);
  const near1=clamp(k1+(toCan>.4&&t<end?0:0),0,1);
  // the hand nearest the can carries it and later holds the hose in it
  if(k1>.02)H(hR,canH,clamp(k1,0,1),rest(hR));else if(hose){const q=E.clone();if(toCan>.6)q.y+=.1;H(hR,q.add(_siv.set(0,-.02,0)),1,rest(hR))}else H(hR,canH,0,rest(hR));
  if(flap>.02)H(hL,c.cap?c.cap.flap.localToWorld(V(S*.02,0,.15)):hole,clamp(flap,0,1),rest(hL));else if(fd>.02)H(hL,fp,clamp(fd,0,1),rest(hL));else H(hL,out,hose&&t>2.7&&t<end?1:0,rest(hL));
  // sounds and drops
  const at=(q,f)=>{if(t>=q&&(a.w9??-1)<q)f()};
  for(const q of[3.3,4.05,...(dry?[]:[4.6])])at(q,()=>sfx('suck',s.x,s.y+1,s.z));at(.8,()=>sfx('tink',hole.x,hole.y,hole.z,{v:.5}));at(T-1,()=>sfx('tink',hole.x,hole.y,hole.z,{v:.5}));
  at(5.05,()=>{if(dry)return;sfx('spit',s.x,s.y+1,s.z);const d=new THREE.Vector3(0,0,1).applyQuaternion(m.head.getWorldQuaternion(new THREE.Quaternion()));for(let i=0;i<9;i++)bit(mouth.x,mouth.y,mouth.z,d.x*rand(.9,1.9)+rand(-.2,.2),rand(-.1,.5),d.z*rand(.9,1.9)+rand(-.2,.2),rand(.012,.026),.6,siphC)});
  if(!dry)for(let q=5.5;q<end-.4;q+=.95)at(q,()=>sfx('pour',cs.x,cs.y,cs.z,{v:.45}));if(flow>.5&&Math.random()<dt*5)bit(cm.x+rand(-.02,.02),cm.y,cm.z+rand(-.02,.02),rand(-.1,.1),rand(0,.3),rand(-.1,.1),.012,.35,siphC);a.w9=t}
function caThing2(a){if(!a.prop){a.prop=itemModel('ecan');a.prop.castShadow=true;scene.add(a.prop)}return a.prop}
function siphView(c,at,from){const[x,y,z]=c.fill,S=c.fs;at.set(x+S*.38,y-.12,z-.02);from.set(x+S*.85,y+.5,z-1.85)}
