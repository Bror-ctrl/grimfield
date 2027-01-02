// ---------- washing: blood, dirt and guts come off at a pump, in the lake and at a tap ----------
// `taps` (world.js) holds every sink: {x,y,z: on the floor below its middle, ry, r: how far in front of it I stand, h: the bottom of the bowl, sp: [height, forward] of the spout, kn: [height, forward] of the lever, w: 1 if there is always water}.
// There is a little water left in the pipes of some houses, enough for one wash. At your own home the tap works as long as there is power. A tap that is empty is in `broken` as k<place>.
// The gesture 'wash' looks the same for everybody: each player works out from the place what it is that somebody washes at.
SFX.tap=[{ref:1.4,max:12,len:1},(q,t)=>{nz(q,t,.95,.09,2300,{to:2500,q:.6,a:.12});nz(q,t,.95,.05,700,{q:1,a:.12})}];
SFX.rub=[{ref:1.2,max:9,len:.3},(q,t)=>{nz(q,t,.16,.16,1500,{to:900,q:1.4,a:.03});os(q,t+.05,.05,.03,500,{to:760})}];
SFX.cough=[{ref:1.5,max:14,len:.9},(q,t)=>{for(const d of[0,.16,.25,.46])nz(q,t+d,.09,.26,420,{to:240,q:3});os(q,t+.5,.3,.05,140,{to:90,type:'triangle'})}];
GEST.wash=6.4;GEST.tapdry=1.9;
const TAPC=6,tapCells=new Map(),cMudW=lin('#6a4b31'),cRedW=lin('#7d1f19'),tapKey=q=>'k'+Math.round(q.x*4)+'_'+Math.round(q.z*4);
for(const q of taps){q.k=tapKey(q);const c=Math.floor(q.x/TAPC)+','+Math.floor(q.z/TAPC);(tapCells.get(c)||tapCells.set(c,[]).get(c)).push(q)}
function tapBy(x,y,z,max){let b=null,d0=max;const i=Math.floor(x/TAPC),j=Math.floor(z/TAPC);for(let a=i-1;a<=i+1;a++)for(let c=j-1;c<=j+1;c++)for(const q of tapCells.get(a+','+c)||[]){if(Math.abs(q.y-y)>.8)continue;const d=Math.hypot(q.x+Math.sin(q.ry)*q.r-x,q.z+Math.cos(q.ry)*q.r-z);if(d<d0){d0=d;b=q}}return b}
const tapOut=(q,f)=>[q.x+Math.sin(q.ry)*f,q.z+Math.cos(q.ry)*f],pumpBy=(x,z,d)=>pumps.find(p=>p.y!==undefined&&Math.hypot(p.x-x,p.z-z)<d);
const tapRuns=q=>!!q.w||(inHome(q.x,q.z)?homePower():!broken.has(q.k)&&hash(q.x*1.7,q.z*.9)<.62);
const dirtSum=()=>me.gr.d+me.gr.b+me.gr.g,washWhat=()=>me.gr.g>20?'the guts':me.gr.b>12?me.gr.d>25?'the blood and dirt':'the blood':'the dirt';
function washNear(){near.wash=null;if(dirtSum()<8||me.car>=0||wsh)return;let W=null,d=1.4,at;
  if(near.pump)W={k:near.pump===LAKE?'lake':'pump',p:near.pump};
  else{const q=tapBy(me.x,me.y,me.z,.95);if(!q||walled(me.x,me.z,...tapOut(q,q.r)))return;W={k:'tap',p:q};const[x,z]=tapOut(q,q.sp[1]);at=[x,q.y+q.sp[0],z];d=Math.hypot(x-me.x,z-me.z)}
  at??=near.pump===LAKE?[me.x+Math.sin(me.yaw)*1.2,me.y+.3,me.z+Math.cos(me.yaw)*1.2]:[W.p.x,me.y+.8,W.p.z];act1('wash',W.k,d,{wash:W},...at);
  if(!(near.pump||near.item||near.body||near.mate||near.use||near.pat||near.box||near.car||near.fire))near.wash=W}
const washTip=()=>near.wash.k==='tap'&&broken.has(near.wash.p.k)&&!tapRuns(near.wash.p)?'This tap is empty':'F: wash off '+washWhat();

// ---- what F does. At a pump the water is pumped first, and then I go round to the spout ----
let wsh=null;
function useWash(){const W=near.wash;if(!W||wsh)return;me.re=0;me.w=0;
  if(W.k==='tap'){const q=W.p,[x,z]=tapOut(q,q.r),t={x,z};push(t,.3,q.y);wsh={k:'tap',q,n:0,t:0,ph:0,dry:!tapRuns(q),go:{x0:me.x,z0:me.z,x:t.x,z:t.z,t:0,T:clamp(Math.hypot(t.x-me.x,t.z-me.z)/1.7,.12,.5),f:q.ry+Math.PI}}}
  else if(W.k==='lake'){wsh={k:'lake',n:0,t:0,ph:1};gesture('wash');wsh.n=me.gn}
  else{pump9(W.p);wsh={k:'pump',q:W.p,n:me.gn,t:0,ph:-1}}}
const pump9=p=>{me.face=Math.atan2(p.x-me.x,p.z-me.z);gesture('pump');toPump(p);sfx('water')};
function washStep(dt){const w=wsh;if(!w)return;w.t+=dt;
  if(me.st||me.car>=0||Math.hypot(me.vx,me.vz)>.5||me.hurt>.9||fire||me.aim||ui||w.ph!==0&&me.gn!==w.n){wsh=null;if(w.ph!==0&&me.gn===w.n)gesture('');return}
  if(w.ph===-1){if(w.t<GEST.pump-.15)return;const p=w.q,s0=Math.sin(p.ry),c0=Math.cos(p.ry),sd=Math.sign((me.x-p.x)*c0-(me.z-p.z)*s0)||1;let g=null;
    for(const s of[sd,-sd]){const lx=s*.62,lz=.5,x=p.x+lx*c0+lz*s0,z=p.z-lx*s0+lz*c0,t={x,z};push(t,.34,me.y);if(Math.hypot(t.x-x,t.z-z)<.04||s===-sd&&!g){g={x:t.x,z:t.z,o:p};if(s===sd)break;g=Math.hypot(t.x-x,t.z-z)<.3?g:null;break}}
    if(!g){wsh=null;return}const a=Math.atan2(me.x-p.x,me.z-p.z),b=Math.atan2(g.x-p.x,g.z-p.z);g.a=a;g.d=wrap(b-a);g.r=Math.hypot(me.x-p.x,me.z-p.z);g.R=Math.hypot(g.x-p.x,g.z-p.z);g.t=0;g.T=Math.abs(g.d)*.34+.1;g.f=Math.atan2(p.x+s0*.38-g.x,p.z+c0*.38-g.z);w.go=g;w.ph=0;w.t=0;return}
  if(w.ph===0){const g=w.go;g.t+=dt;const k=clamp(g.t/g.T,0,1);let x,z;if(g.o){const a=g.a+g.d*k,r=lerp(Math.max(g.r,.8),g.R,k);x=g.o.x+Math.sin(a)*r;z=g.o.z+Math.cos(a)*r}else{x=lerp(g.x0,g.x,k);z=lerp(g.z0,g.z,k)}
    me.v=Math.min(3,Math.hypot(x-me.x,z-me.z)/Math.max(dt,.005));me.face=turn(me.face,g.o&&k<.7?Math.atan2(x-me.x,z-me.z):g.f,dt*14);me.x=x;me.z=z;if(k<1)return;
    w.ph=1;w.t=0;gesture(w.dry?'tapdry':'wash');w.n=me.gn;if(w.k==='tap'){const e={k:'tap',b:w.q.k};net.host?hostTap(e):net.event(e);if(w.dry)log('The tap coughs, and nothing comes out')}return}
  if(w.go)me.face=turn(me.face,w.go.f,dt*12);if(w.dry){if(w.t>GEST.tapdry-.1)wsh=null;return}
  // it goes off bit by bit while the hands work, and everything is gone at the end
  const T=GEST.wash;if(w.t>.7&&w.t<T-.9){w.g??={...me.gr};const k=1-smooth(clamp((w.t-.5)/(T-1.4),0,1))*.97;for(const q in me.gr)me.gr[q]=Math.min(me.gr[q],w.g[q]*k)}
  if(w.t>=T-.25){washOff(0);me.wet=Math.min(100,me.wet+6);wsh=null;log('You are clean again');store()}}
{const was=simFeel;simFeel=function(dt){was(dt);washStep(dt);tapLook(dt)}}
// the host keeps which taps are empty
function hostTap(e){const q=taps.find(q=>q.k===e.b);if(!q||q.w||broken.has(q.k)||inHome(q.x,q.z)&&homePower())return;broken.add(q.k);reactVer++;net.event({k:'brk',b:q.k})}

// ---- how it looks ----
// the levers on the taps: real things that turn, made when somebody is near
const tapG=new THREE.CylinderGeometry(.018,.02,.022,8),tapG2=new THREE.BoxGeometry(.022,.012,.085).translate(0,.012,.035),tapM=new THREE.MeshLambertMaterial({color:lin('#a4abab')});let tapT=0;const tapsOn=new Set();
function tapLook(dt){if((tapT-=dt)<0){tapT=.35;const c=cam.position,i=Math.floor(c.x/TAPC),j=Math.floor(c.z/TAPC);for(let a=i-3;a<=i+3;a++)for(let b=j-3;b<=j+3;b++)for(const q of tapCells.get(a+','+b)||[]){if(!q.m){q.m=new THREE.Group();q.m.add(new THREE.Mesh(tapG,tapM),new THREE.Mesh(tapG2,tapM));const[x,z]=tapOut(q,q.kn[1]);q.m.position.set(x,q.y+q.kn[0],z);q.a=0;scene.add(q.m)}q.m.visible=true;tapsOn.add(q)}
    for(const q of tapsOn)if(Math.hypot(q.x-c.x,q.z-c.z)>26){q.m.visible=false;tapsOn.delete(q)}}
  const n=performance.now();for(const q of tapsOn){const on=n-(q.by||-1e9)<150;q.a=clamp(q.a+(on?dt*6:-dt*6),0,1);q.m.rotation.y=q.ry+smooth(q.a)*1.3}
  for(const s of wStreams)if(n-s.by>130)s.m.visible=s.d.visible=false}
// water that runs: a thin column, and the water in the bowl, which takes the colour of what is washed off
const wStreams=[],wsG=new THREE.CylinderGeometry(1,.8,1,7,4,true).translate(0,-.5,0),wsD=new THREE.CircleGeometry(1,18).rotateX(-Math.PI/2);
function wStream(key,x,y0,z,y1,r,bowl,col){const n=performance.now();let s=wStreams.find(s=>s.key===key)||wStreams.find(s=>n-s.by>200);if(!s){s={m:new THREE.Mesh(wsG,new THREE.MeshLambertMaterial({color:lin('#cfe3ea'),emissive:lin('#40545c'),transparent:true,opacity:.62,depthWrite:false})),d:new THREE.Mesh(wsD,new THREE.MeshLambertMaterial({transparent:true,opacity:.7,depthWrite:false}))};scene.add(s.m,s.d);wStreams.push(s)}
  s.key=key;s.by=n;const j=1+.12*Math.sin(n*.031)+.08*Math.sin(n*.053);s.m.visible=r>.002&&y0-y1>.01;s.m.position.set(x,y0,z);s.m.scale.set(r*j,Math.max(.01,y0-y1),r*(2-j));s.m.rotation.y=n*.004;
  s.d.visible=!!bowl&&bowl.k>.02;if(s.d.visible){s.d.position.set(bowl.x,bowl.y,bowl.z);s.d.scale.setScalar(bowl.r*Math.min(1,bowl.k));s.d.material.color.copy(col);s.d.material.opacity=bowl.o*Math.min(1,bowl.k)}}
const _wc=new THREE.Color(),cBowl=lin('#5d7a82'),cBowlR=lin('#5c1512'),cBowlM=lin('#4a3522');
// where the water is for somebody who washes here
function waterOf(m){const P=m.g.position,q=tapBy(P.x,P.y,P.z,.5);if(q){const[x,z]=tapOut(q,q.sp[1]);return{k:'tap',q,x,z,top:q.y+q.sp[0],y:Math.min(q.y+q.h+.1,q.y+q.sp[0]-.07),bowl:{x:tapOut(q,.03)[0],z:tapOut(q,.03)[1],y:q.y+q.h+.008,r:q.br||.17}}}
  const p=pumpBy(P.x,P.z,1.3);if(p){const s=Math.sin(p.ry),c=Math.cos(p.ry),x=p.x+s*.36,z=p.z+c*.36;return{k:'pump',q:p,x,z,top:p.y+.79,y:p.y+.6,bowl:{x:p.x+s*.42,z:p.z+c*.42,y:p.y+.345,r:.17}}}
  const f=m.g.rotation.y,x=P.x+Math.sin(f)*.5,z=P.z+Math.cos(f)*.5,y=Math.max(LAKE.y,P.y-.05);return{k:'lake',x,z,top:y,y:y+.01}}
{const was=gesturePose;gesturePose=function(m,k,p,t,v){if(k!=='wash'&&k!=='tapdry')return was(m,k,p,t,v);hideArms(m);holdProp(m,'');
  const D=GEST[k],T=p*D,on=ease(0,.4,T)*(1-ease(D-.35,D,T)),W=waterOf(m),st=v<.6?1:0,Q=m.g.position,G=m.gu||{x:0,y:0,z:0},sum=G.x+G.y+G.z,last=m.wsN===undefined||m.wsT>T?-1:m.wsT,at=(q,f)=>{if(T>=q&&last<q)f()};m.wsN=1;m.wsT=T;
  const face=k==='wash'?Math.max(pulse(1.75,2.05,2.25,2.5,T),pulse(2.65,2.95,3.15,3.4,T)):0,arms=k==='wash'?pulse(3.4,3.65,4.75,5,T):0,chest=k==='wash'?pulse(4.8,5,5.45,5.7,T):0,low=W.y-Q.y,sq=W.k==='lake'?clamp(1-low/.75,0,1):W.k==='pump'?.32:0;
  if(sq)squat(m,sq*on*st*(1-.45*arms-.45*chest),0);
  m.up.rotation.x+=(W.k==='lake'?.62:W.k==='pump'?.42:.3)*on*(1-.55*arms-.7*chest)+face*(W.k==='tap'?.12:-.1);m.head.rotation.x=(.34+.3*face-.1*chest)*on;
  const w3=handSees(m,W.x,W.y,W.z),rest=S=>V(S==='R'?-.22:.22,-.06,.1),to=(S,q,kk=on)=>hand(m,S,rest(S).lerp(q,kk)),R=w3.clone(),L=w3.clone();
  if(k==='tapdry'){const n=partSees(m,m.up,0,0,0),q=W.q?handSees(m,Q.x+(W.q.x-Q.x)*.72,W.q.y+W.q.kn[0]+.03,Q.z+(W.q.z-Q.z)*.72):n;to('R',q,on);to('L',w3.add(V(.06,.02,-.04)),on);if(W.q&&T>.45&&T<D-.5)W.q.by=performance.now();
    at(.5,()=>{sfx('cough',W.x,W.top,W.z)});for(const a of[.55,.72,1])at(a,()=>bit(W.x,W.top-.02,W.z,rand(-.1,.1),-.4,rand(-.1,.1),.014,.3,cMudW));m.head.rotation.z+=.14*pulse(.9,1.1,1.5,1.8,T);return}
  const run=W.k==='lake'?0:W.k==='tap'?ease(.35,.5,T)*(1-ease(5.55,5.7,T)):lerp(1,.25,T/D)*(1-ease(5.2,5.7,T));
  // hands over each other in the water
  const a=t*9,dip=W.k==='lake'?.05*Math.sin(a*.5):0;R.add(V(-.035+Math.sin(a)*.03,.015+Math.cos(a)*.02+dip,-.02+Math.cos(a)*.03));L.add(V(.035-Math.sin(a)*.03,-.01-Math.cos(a)*.02+dip,-.01-Math.cos(a)*.03));
  if(face){const rub=Math.sin(t*16)*.022,fR=partSees(m,m.head,-.045,.1+rub,.165),fL=partSees(m,m.head,.045,.1-rub,.165);R.lerp(fR,face);L.lerp(fL,face)}
  if(arms){const s=clamp((T-3.5)/1.35,0,1),left=s<.5,u=.5+.5*Math.sin(t*9),O=V(left?.13:-.13,.16,.36),q=V(left?.2:-.2,lerp(.04,.13,u),lerp(.16,.33,u));if(left){L.lerp(O,arms);R.lerp(q.add(V(-.02,.05,0)),arms)}else{R.lerp(O,arms);L.lerp(q.add(V(.02,.05,0)),arms)}}
  if(chest){const u=Math.sin(t*10)*.05;R.lerp(V(-.08+u*.6,.24+u,.2),chest);L.lerp(V(.08+u*.6,.16-u,.2),chest)}
  // the tap is opened with the right hand and closed again
  let tap=0;if(W.k==='tap'){tap=Math.max(pulse(.1,.3,.45,.65,T),pulse(5.45,5.6,5.75,5.95,T));if(run>.05)W.q.by=performance.now();if(tap){const[x,z]=tapOut(W.q,W.q.kn[1]+.06);R.lerp(handSees(m,x,W.q.y+W.q.kn[0]+.02,z),tap)}}
  // and the water is shaken off
  const shake=pulse(D-.85,D-.7,D-.35,D-.15,T);if(shake){R.lerp(V(-.14,.05+Math.sin(t*26)*.035,.34),shake);L.lerp(V(.14,.05-Math.sin(t*26)*.035,.34),shake)}
  to('R',R);to('L',L);m.g.updateMatrixWorld(true);
  const rub=on*(1-face)*(1-arms)*(1-chest)*(1-tap),drip=c=>Math.random()<Math.min(.85,sum*.9)?(Math.random()*sum<G.x?cMudW:cRedW):c,h=m.Rh.getWorldPosition(_lyA),hx=h.x,hy=h.y,hz=h.z;
  if(run>.02){_wc.copy(cBowl).lerp(G.y+G.z>G.x?cBowlR:cBowlM,clamp(sum*1.1,0,.85));wStream(Math.round(W.x*50)+'_'+Math.round(W.z*50),W.x,W.top,W.z,rub>.5?W.y+.05:W.bowl.y,.013*Math.min(1,run*1.4)*(W.k==='pump'?1.5:1),{...W.bowl,k:ease(.5,1.4,T)*(1-ease(5.6,6.2,T)),o:.3+.45*Math.min(1,sum*1.3)},_wc)}
  const near1=Math.hypot(Q.x-cam.position.x,Q.z-cam.position.z)<30;if(!near1)return;
  if(rub>.5&&Math.random()<.75)for(let i=0;i<2;i++)bit(W.x+rand(-.06,.06),W.y+rand(-.02,.03),W.z+rand(-.06,.06),rand(-.45,.45),rand(0,.7),rand(-.45,.45),rand(.008,.02),rand(.2,.4),drip(cWater));
  if((face>.6||arms>.5||chest>.5)&&Math.random()<.55){const o=face>.6?m.head.localToWorld(_lyB.set(rand(-.07,.07),rand(0,.1),.15)):_lyB.set(hx+rand(-.05,.05),hy,hz+rand(-.05,.05));bit(o.x,o.y,o.z,rand(-.2,.2),rand(-.2,.2),rand(-.2,.2),rand(.008,.018),.55,drip(cWater))}
  if(shake>.5)for(let i=0;i<2;i++)bit(hx,hy,hz,Math.sin(m.g.rotation.y)*.8+rand(-.6,.6),rand(0,.8),Math.cos(m.g.rotation.y)*.8+rand(-.6,.6),rand(.006,.013),.35,cWater);
  for(let q=.45;q<5.5;q+=.9)at(q,()=>{if(W.k!=='lake')sfx('tap',W.x,W.y,W.z,{v:.8})});for(const q of[.7,1,1.3,1.6,2.1,2.3,3,3.2,3.6,3.95,4.3,4.65,5,5.3])at(q,()=>sfx('rub',hx,hy,hz));
  if(W.k==='lake')for(const q of[.6,1.5,2.55,3.35])at(q,()=>{sfx('splash',W.x,W.y,W.z,{v:.35});spray(W.x,W.y+.02,W.z,5,cWater,.5,1.1,.03,.5)})}}
