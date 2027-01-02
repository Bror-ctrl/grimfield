// ---------- beer, vodka, cigarettes and amphetamine: what they do, and how taking them looks. The things themselves are in vices.js ----------
// me.bac: how drunk, 0 to 100. me.amp: seconds of boost left. me.come: seconds of crash left. me.calm: steadier hands. me.cig: the cigarette in my mouth. me.tar: how much I smoked lately
const AMP_T=90,COME_T=90,CALM_T=90,CIG_T=55,VSAVE={bac:100,amp:AMP_T*2,come:COME_T,calm:CALM_T,cig:CIG_T,tar:120};
function freshVice(){return{bac:0,amp:0,come:0,calm:0,cig:0,tar:0}}
const viceSave=()=>Object.fromEntries(Object.keys(VSAVE).map(k=>[k,r1(me[k])])),okVice=o=>Object.fromEntries(Object.entries(VSAVE).map(([k,m])=>[k,clampN(o[k],0,m,0)]));
Object.assign(me,freshVice());
for(const[k,L]of Object.entries({footlocker:[['cig',5,1],['vodka',2,.3],['amph',1,.15]],stash:[['vodka',4,1],['cig',10,1],['amph',2,.7],['beer',2,.6]]}))if(FIND[k])FIND[k].push(...L);
SHELF.push(['beer',1],['vodka',4],['cig',5]);
// what the dead and the bandits had in their pockets
function viceLoot(L,bandit){const q=Math.random,add=(k,n,p)=>{if(q()<p)L.push({k,n})};add('cig',1+(q()*5|0),bandit?.35:.07);add('vodka',1+(q()*3|0),bandit?.2:.02);add('beer',1,bandit?.12:.02);add('amph',1,bandit?.12:.01);return L}

const drunkLv=()=>me.bac<12?0:me.bac<40?1:me.bac<70?2:3,DRK=[0,.3,.65,1];
let drk=0;                                     // the same as a smooth number from 0 to 1
function viceUse(k){const d=ITEMS[k];
  if(d.booze){lose(k,1);const was=drunkLv();me.bac=Math.min(100,me.bac+d.booze);me.water=clamp(me.water+(d.water||0),0,100);me.hp=Math.min(100,me.hp+d.ease);me.numb=Math.min(120,Math.max(me.numb,0)+d.numb);if(d.warms)me.warm=Math.min(100,me.warm+d.warms);
    const now=drunkLv();log(me.leg?'The drink takes the pain in your leg away for a while':now>was?['','You feel a little tipsy','You are drunk','You are very drunk'][now]:k==='beer'?'Drank a beer':'Took a swig of vodka');return true}
  if(k==='cig'){lose(k,1);me.cig=CIG_T;me.calm=CALM_T;me.tar=Math.min(120,me.tar+30);log('Your hands are steadier');return true}
  if(k==='amph'){if(me.amp>15){if(me.hp<=25){log('Your heart would not take more');return true}me.hp-=20;me.hurt=.7;log('Too much. Your heart is racing')}else log('You could run forever');lose(k,1);me.amp=Math.min(AMP_T*2,me.amp+AMP_T);me.come=0;me.stam=100;me.tired=false;return true}
  return false}
function viceActs(A,k){const d=ITEMS[k];if(d.act)A.append(btn(d.act,()=>startUse(k),me.use||k==='cig'&&me.cig>5))}
// stamina: only amphetamine helps. The crash afterwards works the other way
const stamCost=()=>(me.amp>0?.3:me.come>0?1.25:1)*(1-Math.min(.3,wearSum(me.wear,'run')))*(1-.035*level(SKI.fit)),stamGain=()=>(me.amp>0?2:me.come>0?.5:1)*(perk(SKI.fit,5)?1.33:1);
const aimWobble=()=>(me.calm>0?.7:1)*(1+drk*1.3)*(me.come>0?1.25:1),swayK=()=>(me.calm>0?.45:1)*(1+drk*5)*(me.come>0?1.5:1);
// walking and driving where I did not quite mean to
const weave=()=>{const t=performance.now()/1000;return drk*drk*(Math.sin(t*1.1)*.5+Math.sin(t*.47+1)*.4)},wheelWeave=()=>{const t=performance.now()/1000;return drk<.2?0:drk*drk*(Math.sin(t*1.5)*.15+Math.sin(t*2.7+2)*.08)},drunkPace=()=>1-.2*drk*drk;
let swY=0,swP=0,pukeT=20,viceCough=6,viceBeat=0;
function viceLive(dt){const t=performance.now()/1000;drk+=(DRK[drunkLv()]-drk)*(1-Math.exp(-dt*.8));if(drk<.01)drk=0;
  if(me.bac>0){const was=drunkLv();me.bac=Math.max(0,me.bac-dt*.2);me.water=Math.max(0,me.water-dt*.03);if(was&&!drunkLv())log('You are sober again')}
  // the view drifts, so aiming takes work
  const y=drk*drk*(Math.sin(t*.83)*.08+Math.sin(t*1.9+1)*.03),p=drk*drk*(Math.sin(t*1.17+2)*.045);if(playing&&!ui){me.yaw+=y-swY;me.pitch=clamp(me.pitch+p-swP,-1.25,1.2)}swY=y;swP=p;
  if(drunkLv()===3){if((pukeT-=dt*(me.bac>90?3:1))<0&&!me.use&&!me.re&&!me.heal&&!(me.car>=0)&&!me.bed&&!me.fi){pukeT=rand(25,45);me.bac=Math.max(0,me.bac-16);me.food=Math.max(0,me.food-8);me.water=Math.max(0,me.water-10);gesture('puke');log('That was too much to drink')}}else pukeT=Math.max(pukeT,rand(8,16));
  if(me.amp>0){me.water=Math.max(0,me.water-dt*.06);if((viceBeat-=dt)<0){viceBeat=.48;sfx('beat',undefined,0,0,{e:.55})}if((me.amp-=dt)<=0){me.amp=0;me.come=COME_T;log('The boost is gone. You are worn out for a while')}}
  else if(me.come>0&&(me.come-=dt)<=0){me.come=0;log('You feel like yourself again')}
  if(me.calm>0)me.calm=Math.max(0,me.calm-dt);if(me.cig>0)me.cig=Math.max(0,me.cig-dt);
  if(me.tar>0){me.tar=Math.max(0,me.tar-dt*.12);if(me.tar>65&&(viceCough-=dt)<0){viceCough=rand(7,15);sfx('cough');if(mayGest())gesture('cough')}}}
const viceConds=()=>[drunkLv()?[['','Tipsy','Drunk','Very drunk'][drunkLv()],drunkLv()<3?'m':'']:0,me.amp>0?['Boosted','m']:me.come>0?['Worn out','']:0,me.calm>0?['Steady hands','m']:0].filter(Boolean);
// for friends: 16 smoking, 32 and 64 how drunk, 128 boosted, 256 worn out. They share a number with the wounds
const viceBits=()=>(me.cig>0?16:0)|drunkLv()<<5|(me.amp>0?128:0)|(me.come>0?256:0);
const viceOf=s=>s===me?viceBits():s.cd|0;
// the picture: it leans and blurs when drunk, is sharp and bright on amphetamine and dull afterwards
let viceF='';
function viceView(){const on=mode!=='menu'&&!me.st,t=performance.now()/1000,c=on?drk:0;if(c)cam.rotateZ(c*c*(Math.sin(t*.7)*.09+Math.sin(t*1.63)*.03));
  const bl=c<.5?0:Math.round((c-.4)*(1.3+Math.sin(t*.9))*4)/4,f=!on?'':[bl?'blur('+bl+'px)':'',me.amp>0?'saturate(1.35) contrast(1.08)':me.come>0?'saturate(.6) brightness(.93)':''].filter(Boolean).join(' ');if(f!==viceF)$('c').style.filter=viceF=f}

// ---------- sounds ----------
Object.assign(SFX,{
  uncap:[{ref:2,max:16,len:.4},(q,t)=>{click(q,t,.25,3600);nz(q,t+.02,.16,.22,5200,{type:'highpass',a:.005});os(q,t+.1,.05,.06,2900)}],
  unscrew:[{ref:1.5,max:10,len:.4},(q,t)=>{for(let i=0;i<4;i++)nz(q,t+i*.07,.1,.04,2600+i*200,{q:3});click(q,t+.3,.14,3000)}],
  gulp:[{ref:1.5,max:12,len:.25},(q,t)=>{os(q,t,.17,.11,230,{to:480,a:.03});nz(q,t,.05,.08,700,{type:'lowpass'})}],
  burp:[{ref:2,max:18,len:.5},(q,t)=>throat(q,t,.2,.38,92,{F1:420,F2:800,rough:.8,rate:26,a:.03,breath:.2})],
  pah:[{ref:2,max:14,len:.5},(q,t)=>nz(q,t,.14,.4,1500,{to:700,q:1.1,a:.03})],
  lighter:[{ref:2,max:16,len:.5},(q,t)=>{crackle(q,t,.3,5,4200,.05);click(q,t+.04,.12,3800);nz(q,t+.06,.05,.4,900,{a:.05})}],
  inhale:[{ref:1.5,max:8,len:.6},(q,t)=>nz(q,t,.07,.5,2400,{to:3600,q:1.3,a:.25})],
  exhale:[{ref:1.5,max:10,len:.9},(q,t)=>nz(q,t,.09,.8,1300,{to:600,q:1,a:.12})],
  sniff:[{ref:2,max:14,len:.5},(q,t)=>{nz(q,t,.24,.32,2300,{to:4200,q:1.6,a:.05});nz(q,t,.1,.3,1100,{q:2,a:.05})}],
  tapbag:[{ref:1.5,max:8,len:.3},(q,t)=>{for(let i=0;i<3;i++)nz(q,t+i*.09,.09,.04,3800,{q:2})}],
  retch:[{ref:3,max:32,len:1.1},(q,t)=>{throat(q,t,.3,.5,150,{F1:640,F2:1150,to:88,rough:.7,a:.05});nz(q,t+.35,.3,.5,800,{to:400,q:.8,a:.08});for(let i=0;i<6;i++)nz(q,t+.55+i*.06,.14,.05,rand(600,1500),{q:2})}]});

// ---------- smoke: a few soft lumps that rise, grow and fade ----------
const smkT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');for(const[a,b,r,o]of[[32,32,30,.55],[22,27,18,.35],[42,26,17,.35],[36,42,18,.35],[24,41,14,.3]]){const q=x.createRadialGradient(a,b,0,a,b,r);q.addColorStop(0,`rgba(255,255,255,${o})`);q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,64,64)}return new THREE.CanvasTexture(c)})();
const SMK=Array.from({length:22},()=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:smkT,transparent:true,opacity:0,depthWrite:false}));m.visible=false;m.l=0;scene.add(m);return m});let smk=0;
bodyShow.push(SMK[0]);
function smokePuff(p,vx,vy,vz,s,l,o=.4){const m=SMK[smk++%SMK.length];m.position.copy(p);m.material.rotation=rand(0,6);m.material.color.setScalar(lerp(.8,.16,nightK));Object.assign(m,{vx,vy,vz,s,l,L:l,o});m.visible=true}
function smokeTick(dt){for(const m of SMK){if(m.l<=0)continue;if((m.l-=dt)<=0){m.visible=false;continue}const k=1-m.l/m.L,d=Math.exp(-dt*1.6);m.vx*=d;m.vz*=d;m.vy+=(.16-m.vy)*(1-d);m.position.x+=(m.vx+.04)*dt;m.position.y+=m.vy*dt;m.position.z+=m.vz*dt;m.scale.setScalar(m.s*(1+k*4));m.material.opacity=m.o*Math.min(1,k*8)*(1-k)}}

// ---------- hands and mouth ----------
Object.assign(PROPS,{
  stick:()=>new Build().cyl(0,.011,0,.0062,.0062,.056,'#efeade',7).cyl(0,-.027,0,.0065,.0065,.022,'#c98f4e',7),
  lighter:()=>new Build().box(0,0,0,.024,.058,.014,'#2f6f9a').box(0,.035,0,.022,.014,.013,'#b9bec0').cyl(.005,.044,0,.006,.006,.01,'#6d7375',8,1,0,Math.PI/2),
  beercap:()=>new Build().cyl(0,0,0,.021,.024,.012,'#c9a23c',10),vodkacap:()=>new Build().cyl(0,0,0,.022,.022,.028,'#a8281f',10),
  pile:()=>new Build().cyl(0,0,0,.002,.016,.014,'#fbfbf8',7)});
const emberOn=new THREE.MeshBasicMaterial({color:'#ff7a2a',toneMapped:false}),emberLow=new THREE.MeshBasicMaterial({color:'#b5401a',toneMapped:false}),flameMat=new THREE.MeshBasicMaterial({color:'#ffc44a',toneMapped:false});
const LIPS=V(.012,.076,.108),_vp=V(0,0,0),_vd=V(0,0,0);
// the cigarette between the lips: part of the head, so it stays there whatever the hands do
function cigShow(m,on,lit=1,hot=0){let c=m.cigM;if(!c){if(!on)return;c=m.cigM=new THREE.Group();const s=new THREE.Mesh(PROPS.stick().geo(),MAT);s.castShadow=false;c.tip=new THREE.Mesh(new THREE.CylinderGeometry(.0058,.0064,.007,7).translate(0,.0425,0),emberLow);c.add(s,c.tip);m.head.add(c)}
  c.visible=!!on;c.tip.visible=!!lit;c.tip.material=hot?emberOn:emberLow;c.position.copy(LIPS).add(_vp.set(.005,-.006,.03));c.quaternion.setFromUnitVectors(UP,_vd.set(.14,-.2,1).normalize())}
const at3=(m,b,x,y,z)=>m[b].localToWorld(V(x,y,z));
const cue=(m,jt,at,n)=>{if(m.vj<at&&jt>=at){const p=m.g.position;m===mine.m?sfx(n):sfx(n,p.x,p.y+1.5,p.z);return true}};
function breatheOut(m,n,o=.5,posed){if(!posed)m.g.updateMatrixWorld(true);const p=at3(m,'head',0,.07,.13),d=at3(m,'head',0,-.02,1).sub(at3(m,'head',0,0,0)).normalize();for(let i=0;i<n;i++)smokePuff(p.clone().addScaledVector(d,i*.05),d.x*rand(.4,.9),d.y*.5+rand(0,.12),d.z*rand(.4,.9),rand(.05,.1),rand(1.3,2.2),o*1.5)}
// every frame for everyone: the cigarette in the mouth and the thin line of smoke from it. This runs before the pose, so it goes by where the head was last frame
function cigTick(m,s,dt){if(m===SV.vm)return;const on=!s.st&&!!(viceOf(s)&16);if(!on&&!m.cigM)return;m.cigD=(m.cigD||0)+dt;const q=m.cigD%8,hot=q>6.1&&q<6.9;cigShow(m,on,1,hot);if(!on){m.cigD=0;return}
  if((m.cigW=(m.cigW||0)-dt)<0&&m.g.visible&&m.g.position.distanceTo(cam.position)<25){m.cigW=.16;smokePuff(m.cigM.localToWorld(V(0,.045,0)),rand(-.02,.02),.3,rand(-.02,.02),.03,1.8,.5)}
  if(q>7.2&&!m.cigO){m.cigO=1;breatheOut(m,5,.5,1)}else if(q<7)m.cigO=0}
// drawing on it now and then, with the left hand, when the hands have nothing else to do
function dragPose(m,s,a){if(!(viceOf(s)&16)||s.act||s.re||s.swing||a.idle<1)return;const q=m.cigD%8;if(q<5.5||q>7.9)return;const k=ease(5.5,6,q)*(1-ease(6.9,7.9,q)),n='L Le Lh'.split(' '),o=n.map(i=>m[i].quaternion.clone());
  grab(m,'L',.05,.55,.205,V(-.5,.8,.2).normalize());n.forEach((i,j)=>m[i].quaternion.copy(_q1.copy(o[j]).slerp(m[i].quaternion,k)));m.head.rotation.x+=-.16*ease(6.9,7.3,q)*(1-ease(7.5,7.9,q))+.06*k}

// taking them. True when k is one of mine and the arms are posed
const TAKE_T={beer:3.2,vodka:3,cig:3.2,amph:3};
function viceAnim(m,k,t,jt){if(!TAKE_T[k])return false;if(!(m.vj<=jt))m.vj=-1;const w=ease(0,.25,jt),sd=-1;m.hips.rotation.y+=.5*sd*w;m.up.rotation.y+=.4*sd*w;
  if(k==='beer'||k==='vodka')bottlePose(m,k,jt,w);else if(k==='cig')lightUp(m,t,jt,w);else sniffPose(m,t,jt,w);m.vj=jt;return true}
function bottlePose(m,k,jt,w){const beer=k==='beer',o=prop(m,'v'+k,k,beer?1:.95),top=beer?.145:.145,down=beer?2.35:1.75,q=ease(.65,1.05,jt)*(1-ease(down,down+.35,jt)),gulp=q>.95?Math.max(0,Math.sin((jt-1.05)*Math.PI*2/.42)):0;
  const d=V(0,1,0).lerp(V(0,-.42-gulp*.08,-1),q).normalize(),c=V(.03,.19,.31).lerp(V(0,.585,.135).addScaledVector(d,-top),q);setAt(o,c.x,c.y,c.z,d);
  m.head.rotation.set(lerp(.22*w,-.34-gulp*.05,q),0,0);m.up.rotation.x-=.1*q;
  if(jt<.62){const a=jt*13,off=ease(.42,.62,jt),p=V(c.x-off*.1,c.y+top+.006+off*.07,c.z);grab(m,'L',c.x+.035,c.y-.05,c.z,d);setAt(prop(m,k+'cap',k+'cap'),p.x,p.y,p.z,V(Math.sin(a)*.08-off*.6,1,0).normalize());grab(m,'R',p.x-.02+Math.cos(a)*.008,p.y+.012,p.z+Math.sin(a)*.008,V(1,0,0))}
  else if(beer||jt<down+.3){const g=c.clone().addScaledVector(d,-.05);grab(m,'R',g.x-.035,g.y,g.z,d);grab(m,'L',g.x+.035,g.y,g.z,d)}
  else{const r=pulse(down+.3,down+.55,2.75,3,jt),f=Math.sin(jt*26)*.1*r;grab(m,'R',c.x-.035,c.y-.05,c.z,d);reach(m,'L',V(lerp(.2,.05+Math.sin(jt*9)*.035,r),lerp(.12,.485,r),lerp(.25,.215,r)),.9,-.6,.1);m.Lh.rotation.set(-.2,-1.2,0);m.head.rotation.set(.12*r,f,.1*r);m.up.rotation.x+=.08*r}   // it burns: a shake of the head, and the mouth wiped with the back of the hand
  cue(m,jt,.4,beer?'uncap':'unscrew');for(let i=0;i<(beer?3:2);i++)cue(m,jt,1.12+i*.42,'gulp');cue(m,jt,beer?2.85:2,beer?'burp':'pah')}
function lightUp(m,t,jt,w){const lips=V(.018,.583,.15),inn=ease(.35,.7,jt),lit=jt>1.45;
  // the pack in the left hand, one cigarette drawn from it up to the lips
  if(jt<.75){const P=V(.09,.24,.3);setAt(prop(m,'vpack','cig',1),P.x,P.y,P.z,V(-.1,1,-.25).normalize());grab(m,'L',P.x+.045,P.y-.02,P.z);const c=V(P.x-.03,P.y+.075,P.z).lerp(lips.clone().add(V(0,0,.03)),inn),d=V(0,1,0).lerp(V(.1,-.1,1),inn).normalize();setAt(prop(m,'vstick','stick'),c.x,c.y,c.z,d);hand(m,'R',V(c.x-.055,c.y-.03,c.z+.045));m.Rh.rotation.set(-.3,1.1,0);m.head.rotation.set(lerp(.3,.05,inn)*w,0,0)}
  else{const up=ease(.8,1.15,jt)*(1-ease(1.95,2.3,jt)),out=ease(2.25,2.55,jt)*(1-ease(2.9,3.15,jt)),held=jt>2.25&&jt<3.15,L=V(-.12,.2,.28).lerp(V(.005,.5,.262),up);
    cigShow(m,!held,lit,lit&&jt<2.1);if(jt<2.3){const o=prop(m,'vlight','lighter');setAt(o,L.x,L.y,L.z,V(.05,1,-.12).normalize());grab(m,'R',L.x-.018,L.y-.022,L.z);
      const f=m.vflame??=(()=>{const f=new THREE.Mesh(new THREE.ConeGeometry(.008,.036,7).translate(0,.018,0),flameMat);m.up.add(f);return f})();m.cp.vflame=f;f.visible=jt>1.25&&jt<1.95;f.position.set(L.x,L.y+.044,L.z-.005);f.scale.set(1+Math.sin(t*31)*.15,1+Math.sin(t*23)*.2,1)}
    else hand(m,'R',V(lerp(-.12,-.2,ease(2.3,2.7,jt)),lerp(.2,.02,ease(2.3,2.7,jt)),.2));
    // the other hand shields the flame, then takes the cigarette away to breathe out
    if(held){const c=lips.clone().add(V(0,0,.03)).lerp(V(.15,.43,.3),out),d=V(.1,-.1,1).lerp(V(-.35,.5,.8),out).normalize(),o=prop(m,'vstick','stick');setAt(o,c.x,c.y,c.z,d);grab(m,'L',c.x+.022,c.y-.028,c.z-.012,V(-.5,.8,.2).normalize())}
    else{reach(m,'L',V(.22,.02,.16).lerp(V(.07,.49,.25),Math.max(up,ease(1.95,2.25,jt)*(1-ease(3.15,3.2,jt)))),.9,-.9,.1);m.Lh.rotation.set(-.4,-1.15,.2)}
    m.head.rotation.set(.16*up-.3*out,.05*up,0);m.up.rotation.x+=.06*up-.06*out}
  cue(m,jt,1.2,'lighter');cue(m,jt,1.55,'inhale');if(cue(m,jt,2.4,'exhale'))breatheOut(m,7,.5)}
function sniffPose(m,t,jt,w){const tap=pulse(.1,.3,.85,1.05,jt),up=ease(1,1.3,jt)*(1-ease(1.85,2.1,jt)),kick=ease(1.8,2,jt)*(1-ease(2.5,3,jt)),sh=Math.sin(jt*34)*.008*tap;
  // the left fist held level, a little pile on the back of it, then the head comes down to it
  const H=V(.07,.27,.31).lerp(V(.01,.515,.235),up);gripHand(m,'L',H.clone().add(V(.01,-.02,0)),V(-.2,.1,1).normalize(),[1,-.8,-.1]);
  if(jt>.45&&jt<1.72){const p=prop(m,'vpile','pile',Math.min(1,(jt-.45)/.4)*(1-ease(1.35,1.7,jt))+.05);setAt(p,H.x+.005,H.y+.035,H.z+.01)}
  const B=V(-.02,.39,.32).lerp(V(-.2,.12,.26),ease(.95,1.25,jt));if(jt<1.9){setAt(prop(m,'vbag','amph',.95),B.x,B.y+sh,B.z,V(.9*tap,1-1.5*tap,0).normalize());grab(m,'R',B.x-.05,B.y+.02+sh,B.z)}
  if(jt>=1.9){const r=pulse(1.9,2.15,2.7,3,jt);reach(m,'R',V(lerp(-.2,-.025+Math.sin(jt*17)*.012,r),lerp(.1,.515,r),lerp(.24,.2,r)),-.9,-.6,0);m.Rh.rotation.set(-.3,1.2,0)}      // rubbing the nose
  m.head.rotation.set(.28*w*(1-up)*(1-kick)+.42*up-.42*kick,Math.sin(jt*30)*.07*kick,0);m.up.rotation.x+=.12*up-.12*kick;
  cue(m,jt,.4,'tapbag');cue(m,jt,1.38,'sniff');cue(m,jt,2.35,'sniff')}

// ---------- how someone under the influence carries themselves ----------
function vicePose(m,s,a,t,v,dt){const q=viceOf(s),T=t+(s.c|0)*3,lv=q>>5&3;a.drk=(a.drk||0)+(DRK[lv]-(a.drk||0))*(1-Math.exp(-dt*1.5));const k=a.drk;
  if(k>.02)drunkPose(m,s,a,T,v,k);
  if(q&128){m.head.rotation.y+=Math.sin(T*5.1)*Math.sin(T*1.3)*.16;m.up.rotation.x+=Math.sin(T*9)*.012;m.up.rotation.z+=Math.sin(T*6.3)*.012;if(v<.1)m.hips.position.y+=Math.abs(Math.sin(T*5))*.01-.01}
  else if(q&256){m.up.rotation.x+=.13;m.head.rotation.x+=.14}}
// drunk: the hips go round in circles, the knees give, the head lolls, the feet cross, and every few seconds a stumble
// that has to be caught with a step and both arms. e is already well over half when merely "drunk"
function drunkPose(m,s,a,T,v,k){
  const e=Math.pow(k,1.15),mv=ease(.1,1,v),still=1-mv,armed=m.wm.some(w=>w.visible),
    sx=Math.sin(T*1.5)*.65+Math.sin(T*.67+1)*.35,sz=Math.cos(T*1.15)*.6+Math.sin(T*.43)*.4,
    t=(T/4.6)%1,trip=k>.5?pulse(0,.07,.16,.42,t):0,side=Math.floor(T/4.6)%2?1:-1;
  // the hips wander and the feet stay where they are
  const dx=(sx*.13+trip*side*.16)*e*(1-mv*.4),dz=(sz*.07+trip*.07)*e*(1-mv*.5);
  m.hips.position.x+=dx;m.hips.position.z+=dz;m.LL.rotation.z-=dx*1.05;m.LR.rotation.z-=dx*1.05;m.LL.rotation.x+=dz*1.05;m.LR.rotation.x+=dz*1.05;
  // knees that will not hold, feet set wide, and steps that cross over
  const kneeL=(.18+.22*Math.max(0,Math.sin(T*.9))+(side>0?trip*.6:0))*e,kneeR=(.18+.22*Math.max(0,Math.sin(T*.9+2.4))+(side<0?trip*.6:0))*e;
  m.LL.rotation.x-=kneeL*.55;m.LLk.rotation.x+=kneeL;m.LR.rotation.x-=kneeR*.55;m.LRk.rotation.x+=kneeR;m.hips.position.y-=(kneeL+kneeR)*.07;
  const cross=Math.sin(m.ph*.5+T*.4)*.22*mv*e;m.LL.rotation.z+=.13*e*still-cross;m.LR.rotation.z-=.13*e*still-cross;
  m.LL.rotation.z+=side>0?trip*.3*e:0;m.LR.rotation.z-=side<0?trip*.3*e:0;m.hips.rotation.y+=Math.sin(T*.8)*.3*e*mv;m.hips.rotation.z+=-sx*.08*e;
  // the chest swings the other way, late, and folds forward in a stumble
  m.up.rotation.z+=(Math.sin(T*1.5-1)*.26+Math.sin(T*.67)*.1-side*trip*.35)*e;m.up.rotation.x+=(.16+Math.sin(T*1.15-.9)*.2+trip*.5)*e;m.up.rotation.y+=Math.sin(T*.6+2)*.24*e;
  // the head is too heavy: it rolls, sinks, and jerks back up
  const nod=Math.pow((T*.23)%1,3);m.head.rotation.x+=(.12+nod*.55+Math.sin(T*.9+2)*.12-trip*.3)*e;m.head.rotation.z+=(Math.sin(T*.8)*.38+Math.sin(T*2.1)*.08)*e;m.head.rotation.y+=Math.sin(T*.55+1)*.35*e;
  // arms hang and swing loose, and fly out when the balance goes
  if(!armed){const out=(.16+trip*1.15)*e;m.R.rotation.z-=out+Math.max(0,sx)*.4*e;m.L.rotation.z+=out+Math.max(0,-sx)*.4*e;m.R.rotation.x+=(Math.sin(T*1.9)*.3-trip*.7)*e;m.L.rotation.x+=(Math.sin(T*1.6+2)*.3-trip*.5)*e;m.Re.rotation.x-=trip*.4*e}}
GEST.puke=2.2;
const PUKE=[lin('#8a8a3c'),lin('#6f6a30'),lin('#a39a55')];
function pukePose(m,p,t){const k=pulse(0,.2,.8,1,p),h=pulse(.25,.32,.5,.6,p)+pulse(.62,.67,.72,.78,p)*.7;m.hips.position.z-=.14*k;m.hips.position.y-=.1*k;m.LR.rotation.x-=.32*k;m.LRk.rotation.x+=.5*k;m.LL.rotation.x-=.32*k;m.LLk.rotation.x+=.5*k;m.up.rotation.x+=(.85+h*.14)*k;m.head.rotation.x=(.12-h*.2)*k;
  const g=(S,sd)=>{const q0=['','e','h'].map(i=>m[S+i].quaternion.clone());reach(m,S,V(sd*.17,-.28,.34),sd*.9,-.2,-.5);['','e','h'].forEach((i,j)=>m[S+i].quaternion.copy(_q1.copy(q0[j]).slerp(m[S+i].quaternion,k)))};g('R',-1);g('L',1);      // hands on the knees
  if(!(m.pk<=p))m.pk=-1;if(m.pk<.24&&p>=.24){const q=m.g.position;m===mine.m?sfx('retch'):sfx('retch',q.x,q.y+1,q.z)}
  if(h>.5&&p-(m.pq||0)>.008||p<(m.pq||0)){m.pq=p;if(h>.5){m.g.updateMatrixWorld(true);const c=at3(m,'head',0,.07,.12),f=m.g.rotation.y;for(let i=0;i<3;i++)bit(c.x,c.y,c.z,Math.sin(f)*rand(.5,1.1)+rand(-.12,.12),rand(-.8,-.1),Math.cos(f)*rand(.5,1.1)+rand(-.12,.12),rand(.02,.045),rand(.9,1.6),PUKE[i])}}m.pk=p}
