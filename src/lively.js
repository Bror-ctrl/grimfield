// ---------- what still had no move of its own: pulling levers and ropes, turning a key, looking after somebody, settling in, emptying pockets, ----------
// laying a gun down, and what people and the dead do while nothing happens. Worked out on every PC from the gesture (gs) or the state that is sent anyway.
// The hands go to where the thing really is in the world, and stay on it while it moves.
Object.assign(GEST,{lever:1.5,bellrope:1.35,turnkey:1.1,care:2.6,medic:1.7,cared:3.1,settle:2.3,hand:1.05,pockets:2.4});
const _lyA=new THREE.Vector3(),_lyB=new THREE.Vector3();
// a point in the world, and a point on a part, as the hands of m see them
const handSees=(m,x,y,z)=>{m.g.updateMatrixWorld(true);return m.up.worldToLocal(_lyA.set(x,y,z)).clone()};
const partSees=(m,o,x,y,z)=>{o.updateWorldMatrix(true,false);o.localToWorld(_lyB.set(x,y,z));return handSees(m,_lyB.x,_lyB.y,_lyB.z)};
const nearer=(m,L,r)=>{let b=null;const p=m.g.position;for(const q of L){const d=Math.hypot(q.x-p.x,q.z-p.z);if(d<r){r=d;b=q}}return b};

// ---- a step closer, so that the hand reaches it, without jumping there ----
let stepGoal=null;
function stepTo(x,z,d=.52,t=.45){const r=Math.hypot(me.x-x,me.z-z)||1;stepGoal={X:x,Z:z,x:x+(me.x-x)/r*d,z:z+(me.z-z)/r*d,t}}
function stepOn(dt){const G=stepGoal;if(!G)return;if((G.t-=dt)<0||me.st||me.car>=0||Math.hypot(me.vx,me.vz)>1){stepGoal=null;return}
  me.face=turn(me.face,Math.atan2(G.X-me.x,G.Z-me.z),dt*12);const dx=G.x-me.x,dz=G.z-me.z,d=Math.hypot(dx,dz),s=Math.min(d,dt*2.6);if(d<.01)return;me.x+=dx/d*s;me.z+=dz/d*s;push(me,.34,me.y)}

// ---- levers, the bell rope, the key ----
// each: where it is, the part that moves and where on it the hand goes. pull: how far somebody has it, for what gives way under the hand
const PULLS=[{k:'lever',x:LEVER.x,z:LEVER.z,o:levH,at:[.02,.02,.25],wob:.14,d:.86},{k:'lever',x:cLev.position.x,z:cLev.position.z,o:cLev,at:[0,.45,0],wob:.12,d:.76},
  {k:'bellrope',x:bellG.position.x,z:bellG.position.z,o:bellG,at:[0,-.9,0],wob:-.34,d:.5}];
function usePull(k,act,wait=.34){const P=nearer({g:{position:me}},PULLS.filter(q=>q.k===k),4);if(P)stepTo(P.x,P.z,P.d);gesture(k);setTimeout(act,wait*1e3)}
const bodies2=()=>[mine.m,...[...mates.values()].map(q=>q.m)].filter(m=>m?.a);
function pullsMove(){for(const P of PULLS){let w=0;for(const m of bodies2())if(m.a.g===P.k&&Math.hypot(P.x-m.g.position.x,P.z-m.g.position.z)<2.2){const p=m.a.gt/GEST[P.k];w=Math.max(w,P.k==='bellrope'?pulse(.22,.36,.38,.6,p):pulse(.2,.25,.27,.34,p))}if(w)P.o.rotation.x+=P.wob*w}
  // the key is in the hand until it is in the lock, and turns with it
  let a=0;for(const m of bodies2())if(m.a.g==='turnkey'){const p=m.a.gt/GEST.turnkey;if(p<.33)KEYM.visible=false;a=keyTurn(p)}KEYM.rotation.z=(KEYM.rz0??=KEYM.rotation.z)-a*1.3}
const keyTurn=p=>ease(.38,.54,p)*(1-ease(.6,.72,p));
{const was=viewTom;viewTom=function(dt,now){was(dt,now);pullsMove()}}

// the bed somebody stands at: the spot on it nearest to them, and the way across
function bedBy(m){const p=m.g.position,h=nearer(m,homes.map(h=>({x:h.bed.x,z:h.bed.z,b:h.bed})),2.6);if(!h)return null;const b=h.b,x=clamp(p.x,b.x-b.hw,b.x+b.hw),z=clamp(p.z,b.z-b.hd,b.z+b.hd),d=Math.hypot(b.x-p.x,b.z-p.z)||1;return{x,z,dx:(b.x-p.x)/d,dz:(b.z-p.z)/d}}

// ---- somebody on the ground, or sitting hurt ----
function patientBy(m){const L=[];for(const z of zeds.values())if(z.hu===3&&z.st!==3){const q=models.get(z.id);if(q)L.push({x:z.x,z:z.z,m:q})}const J=hm.jn;if(J&&jModel&&['wait','ready','down'].includes(J.s))L.push({x:J.x,z:J.z,m:jModel.m,sits:J.s!=='down'});return nearer(m,L,2.3)}
const onKnee=(m,w,lean)=>{const b=poseNow(m);hitMix(m,b,{...KNEEL_UP,y:.5,hx:0,up:[lean,0,0],head:[.1,0,0],LR:[.02,0,-.06],LRk:1.56,LL:[-1.6,0,.12],LLk:1.58},w,true);hideArms(m)};
// for what goes on for as long as a key is held
// the place to kneel is beside the chest, on the side I already stand on
function tend(k,x,z){const D=k==='medic'?.8:.66;const P=patientBy({g:{position:me}});if(P){const c=P.m.up;c.updateWorldMatrix(true,false);const e=c.matrixWorld.elements,ry=P.m.g.rotation.y,sx=Math.cos(ry),sz=-Math.sin(ry),X=e[12]+e[4]*.12,Z=e[14]+e[6]*.12,s=(me.x-X)*sx+(me.z-Z)*sz<0?-1:1;stepGoal={X,Z,x:X+sx*s*D,z:Z+sz*s*D,t:.7}}else stepTo(x,z,D);gesture(k)}
const tendOff=(...k)=>{if(k.includes(me.gk))gesture('')};

// the blanket that is shaken out over the bed: a sheet of its own for each who does it
function sheetOf(m){if(!m.sheet){const g=new THREE.PlaneGeometry(.86,.9,1,9),n=g.attributes.position.count;g.setAttribute('color',new THREE.Float32BufferAttribute(Array.from({length:n},(_,i)=>{const c=lin((i>>1)%4===1?'#8f8672':'#6f6a55');return[c.r,c.g,c.b]}).flat(),3));m.sheet=new THREE.Mesh(g,CMAT);m.sheet.castShadow=true;m.sheet.frustumCulled=false;m.up.add(m.sheet);m.cp??={};m.cp.sheet=m.sheet}m.sheet.visible=true;return m.sheet}

const rest0=S=>S==='R'?V(-.23,-.06,.05):V(.23,-.06,.05);
{const was=gesturePose;gesturePose=function(m,k,p,t,v){const still=v<.6?1:0;
  const to=(S,P,w,b=.05)=>{const q=rest0(S).lerp(P,w);q.y+=Math.sin(w*Math.PI)*b;hand(m,S,q)};
  if(k==='lever'||k==='bellrope'||k==='turnkey'){hideArms(m);const P=k==='turnkey'?(Math.hypot(READ.x-m.g.position.x,READ.z-m.g.position.z)<2.4?{x:READ.x,z:READ.z}:null):nearer(m,PULLS.filter(q=>q.k===k),2.2),w=k==='lever'?pulse(0,.22,.68,1,p):pulse(0,.26,.62,1,p);
    if(k==='lever'){const d=pulse(.24,.5,.64,.92,p);m.up.rotation.x+=.1*w+.14*d;m.hips.position.y-=.07*d*still;for(const S of'RL'){m['L'+S].rotation.x-=.2*d*still;m['L'+S+'k'].rotation.x+=.36*d*still}m.up.rotation.y+=.22*w;
      to('R',P?partSees(m,P.o,...P.at):V(-.06,lerp(.3,-.05,ease(.3,.5,p)),.46),w);to('L',V(.2,.02,.2),w);m.head.rotation.x=.1*w;return}
    if(k==='bellrope'){const d=pulse(.22,.42,.46,.72,p);const q=P?partSees(m,P.o,...P.at):V(0,.4,.35);m.up.rotation.x+=.05*w+.22*d;m.hips.position.y-=.1*d*still;for(const S of'RL'){m['L'+S].rotation.x-=.28*d*still;m['L'+S+'k'].rotation.x+=.52*d*still}
      const r=P?partSees(m,P.o,...P.at):q,l=P?partSees(m,P.o,P.at[0],P.at[1]+.17,P.at[2]):V(0,.56,.35);to('R',r,w);to('L',l,w);m.head.rotation.x=-.25*w+.3*d;return}
    const a=keyTurn(p),q=P?handSees(m,READ.x,READ.keyY??1.24,READ.z+.16):V(-.05,.1,.5);m.up.rotation.x+=.1*w;m.head.rotation.x=.16*w;to('R',q,w);m.Rh.rotation.set(-.3*w,0,(-.5+1.5*a)*w);
    if(p>.1&&p<.33){const K=prop(m,'key9','key9',.55,keyG);m.R.updateMatrix();m.Re.updateMatrix();m.Rh.updateMatrix();K.position.set(0,-.1,.03).applyMatrix4(wristAt(m,'R'));K.rotation.set(0,-Math.PI/2,a*1.5-.3)}to('L',V(.2,-.2,.1),w);return}
  if(k==='care'||k==='medic'){hideArms(m);const P=patientBy(m),w=ease(0,.18,p)*(1-ease(.88,1,p));onKnee(m,w*still,P?.sits?.5:.86);
    if(k==='care'){const a=t*6.5,q=P?partSees(m,P.m.up,Math.sin(a)*.05,(P.sits?.08:.12)+Math.cos(a)*.05,.19):V(-.04+Math.cos(a)*.06,-.02+Math.sin(a)*.05,.46),l=P?partSees(m,P.m.up,.02,-.06,.19):V(.12,-.04,.44);to('R',q,w);to('L',l,w);holdProp(m,w>.5?'band':'',.5)}
    else{const g=pulse(.16,.36,.52,.7,p),q=P?partSees(m,P.m.up,-.08,.1,.46):V(-.06,.12,.55);to('R',q,Math.max(g,w*.3));to('L',V(.2,-.1,.3),w);holdProp(m,p<.48?'pills':'',.6)}return}
  if(k==='cared'){hideArms(m);const w=ease(0,.14,p)*(1-ease(.9,1,p)),J=jModel?.m.g.visible&&Math.hypot(jModel.m.g.position.x-m.g.position.x,jModel.m.g.position.z-m.g.position.z)<2.8?jModel.m:null;m.hips.position.y-=.12*w*still;m.up.rotation.x+=.3*w;m.up.rotation.y-=.3*w;for(const S of'RL'){m['L'+S].rotation.x-=.34*w*still;m['L'+S+'k'].rotation.x+=.62*w*still}
    to('L',J?partSees(m,J.up,0,-.02,.6):V(.1,.1,.5),w);m.Lh.rotation.set(.1,-1.5*w,0);to('R',V(-.1,-.12,.26),w);m.head.rotation.set(.3*w,.25*w,0);const wince=pulse(.4,.46,.5,.6,p);m.head.rotation.x-=.35*wince;m.head.rotation.z+=.16*wince;
    wrap_(m,Math.min(6,Math.floor(ease(.2,.85,p)*6.9)));if(p>.86)m.a.wrapT=t;return}
  if(k==='settle'){hideArms(m);const w=ease(0,.14,p)*(1-ease(.9,1,p)),up=pulse(.06,.24,.5,.68,p),low=ease(.5,.7,p),sm=Math.sin((p-.66)*26)*ease(.66,.74,p);m.up.rotation.x+=(-.06*up+.72*low)*w;m.head.rotation.x=.16*w;m.hips.position.z-=.08*low*w*still;for(const S of'RL'){m['L'+S].rotation.x-=.2*low*w*still;m['L'+S+'k'].rotation.x+=.3*low*w*still}
    const sh=Math.sin(t*15)*.07*up,y=lerp(.06,.42,up)+sh-.1*low,z=lerp(.34,.46,Math.max(up,low)),x=lerp(.34,.2,low);{const B=low>0&&bedBy(m),H=B&&handSees(m,B.x+B.dx*.14,m.g.position.y+.7,B.z+B.dz*.14),hy=H?lerp(y,H.y,low):y,hz=H?lerp(z,H.z,low):z;to('R',V(-x+sm*.11,hy,hz),w);to('L',V(x+sm*.11,hy,hz),w)}
    if(p>.05&&p<.9){const s=sheetOf(m),A=s.geometry.attributes.position,fall=ease(.5,.68,p),B=fall>0&&bedBy(m),top=m.g.position.y+.66-.13*ease(.8,.9,p),b0=B&&handSees(m,B.x+B.dx*.06,top,B.z+B.dz*.06),b1=B&&handSees(m,B.x+B.dx*.72,top,B.z+B.dz*.72),s2=ease(.03,.14,p);for(let i=0;i<10;i++){const u=i/9,Y=y-.06+Math.sin(u*5.4-t*13)*.13*u*(1-fall)+Math.sin(u*Math.PI)*.16*(1-fall)*up-u*lerp(.5*(1-up*.8),.34,fall)*(1-fall*.35),Z=z+.03+u*lerp(.34+.42*up,.5,fall);for(const e of[0,1]){const X=(e?1:-1)*.43*s2;B?A.setXYZ(i*2+e,lerp(X,lerp(b0.x,b1.x,u)+X,fall),lerp(Y,lerp(b0.y,b1.y,u),fall),lerp(Z,lerp(b0.z,b1.z,u),fall)):A.setXYZ(i*2+e,X,Y,Z)}}A.needsUpdate=true;s.geometry.computeVertexNormals()}return}
  if(k==='hand'){hideArms(m);const f=pulse(0,.34,.62,1,p);m.up.rotation.x+=.1*f;m.up.rotation.y+=.2*f;m.head.rotation.x=.1*f;to('R',V(-.08,.14,.56),f);m.Rh.rotation.set(-.2*f,0,1.3*f);to('L',V(.2,-.04,.16),f);return}
  if(k==='pockets'){pocketArms(m,p,1);return}
  // the key pad: the finger goes to the pad, not only forward
  if(k==='press'&&still&&READ.x&&Math.hypot(READ.x-m.g.position.x,READ.z-m.g.position.z)<1.5){hideArms(m);const e=pulse(0,.35,.6,1,p);m.up.rotation.x+=.1*e;m.head.rotation.x=.12*e;to('R',handSees(m,READ.x,1.34,READ.z+.15),e);return}
  return was(m,k,p,t,v)}}

// Jonas on the floor: his hand comes out for what somebody holds out to him, and goes to his mouth
function joTakes(m,dt){const A=nearer(m,bodies2().filter(q=>q.a.g==='medic').map(q=>({x:q.g.position.x,z:q.g.position.z,q})),2.4);if(A&&!(m.tkT<2.6))m.tkT=A.q.a.gt;if(!(m.tkT<2.6))return;m.tkT+=dt;
  const t=m.tkT,o=ease(.25,.65,t)*(1-ease(.9,1.35,t)),e=ease(.95,1.4,t)*(1-ease(1.9,2.5,t)),P=V(-.26,-.2,.34).lerp(V(-.08,.1,.42),o).lerp(V(-.03,.53,.2),e);hand(m,'R',P);m.head.rotation.x-=.35*pulse(1.35,1.55,1.75,2.1,t);holdProp(m,t>.8&&t<1.75?'pills':'',.45)}

// ---- captives: the gun goes down before the hands go up, and the pockets are turned out ----
function pocketArms(m,p,w){const one=(S,q)=>{const g=S==='R'?-1:1,i=pulse(0,.3,.42,.62,q),o=pulse(.42,.66,.76,1,q);if(i+o<.01)return 0;const P=V(g*.25,.1,.1).lerp(V(g*.2,-.27,.1),i).lerp(V(g*.12,.02,.52),o);return{P,k:Math.min(1,Math.max(i,o)*1.6)}};
  let any=0;for(const[S,a]of[['R',0],['L',.3]])for(const o of[0,.44]){const q=(p-a*.7-o)/.42;if(q<0||q>1)continue;const r=one(S,q);if(r){withArm(m,S,r.k*w,()=>hand(m,S,r.P));any=Math.max(any,r.k)}}
  m.head.rotation.x+=.24*any*w;m.up.rotation.x+=.07*any*w}
{const was=handsPose;handsPose=function(m,z,dt){const h=z.hu===4?0:z.hu|0;if((h===1||h===2)&&!m.hu&&m.seenZ)m.layT=0;if(h!==1&&h!==2)m.layT=9;m.seenZ=1;was(m,z,dt);
  m.pgn??=(z.gn||0)-(z.gk==='pockets'&&z.gt>g.t?1:0);if(m.pgn!==(z.gn||0)){if(z.gk==='pockets')m.pkT=0;m.pgn=z.gn||0}
  if(!(h===1||h===2)){m.pkT=9;return}
  if(m.layT<.95){m.layT+=dt;const p=m.layT/.95,k=1-ease(.55,1,p),f=ease(.05,.42,p);withArm(m,'R',k,()=>hand(m,'R',V(-.2,-.02,.28).lerp(V(-.1,-.24,.56),f)));m.up.rotation.x+=.34*pulse(.05,.4,.5,.9,p);m.head.rotation.x-=.2*pulse(.05,.4,.5,.9,p)}
  if(m.pkT<GEST.pockets){m.pkT+=dt;pocketArms(m,Math.min(1,m.pkT/GEST.pockets),1)}}}
// bandits are not in the survivors' list, but they can be told to do something too
{const was=wanderEvent;wanderEvent=function(e){const z=e.k==='wem'&&zeds.get(e.i);if(z&&TYPES[z.t].gun&&!TYPES[z.t].own){if(Object.hasOwn(GEST,e.g)){z.gk=e.g;z.gn=(z.gn||0)+1}return}was(e)}}

// ---- more small habits for everybody who stands still. n counts on from the six in tailPose() ----
const HABN=15;
function habit2(m,n,q,k,i,gun,w){const L=f=>withArm(m,'L',Math.min(1,k*1.6),f),R=f=>{if(!gun&&!w)withArm(m,'R',Math.min(1,k*1.6),f)};
  if(n===6){const u=pulse(.2,1,1.7,2.5,q);if(gun||w){m.up.rotation.x-=.16*k;m.head.rotation.x-=.16*k;m.up.rotation.y+=Math.sin(q*3)*.14*k;return}m.up.rotation.x-=.2*u;m.head.rotation.x-=.26*u;m.hips.position.z+=.03*u;L(()=>upTo(m,u,.16,.86,.02,1,.2,-.2));R(()=>{const o=Math.sin(u*Math.PI)*.12;reach(m,'R',V(lerp(-.27,-.16,u),lerp(-.08,.86,u),lerp(.2,.02,u)+o),-1,.2,-.2)})}                // stretches
  else if(n===7){m.up.rotation.x-=.05*k;m.hips.position.x+=.03*k;m.hips.rotation.z-=.05*k;L(()=>reach(m,'L',V(.2,-.19,.04),1,.1,-.5));R(()=>reach(m,'R',V(-.2,-.19,.04),-1,.1,-.5));m.head.rotation.y+=Math.sin(q*1.7)*.3*k}      // hands on the hips
  else if(n===8){if(gun||w){L(()=>reach(m,'L',V(.13,.12+Math.abs(Math.sin(q*6))*.05,.2),.9,-.6,0));m.head.rotation.x+=.24*k;return}const r=Math.sin(q*13)*.035;m.head.rotation.x+=.16*k;L(()=>reach(m,'L',V(.025,.2+r,.33),1,-.7,0));R(()=>reach(m,'R',V(-.025,.2-r,.33),-1,-.7,0))}      // rubs the hands, or feels for what is in the vest
  else if(n===9){const f=pulse(.3,.8,2,2.5,q);m.LL.rotation.x-=.55*f;m.LLk.rotation.x+=.75*f+Math.sin(q*16)*.16*f;m.hips.position.x-=.05*f;m.hips.rotation.z+=.04*f;m.up.rotation.z-=.05*f;m.head.rotation.x+=.3*f}      // shakes something out of a boot
  else if(n===10){const s=Math.sin(q*12);m.head.rotation.y+=.16*s*k;m.head.rotation.x-=.06*k;L(()=>{reach(m,'L',V(.16+s*.11,.58+Math.cos(q*9)*.04,.27),1,-.2,.1);m.Lh.rotation.set(-.3,-1.2+s*.5,0)})}      // a fly
  else if(n===11){const u=pulse(.7,1,1.2,1.5,q);L(()=>reach(m,'L',V(.13,.33+u*.035,.17),1,-.8,0));m.up.rotation.z+=.06*u;m.up.position.y+=.012*u;m.head.rotation.z-=.07*k}      // pulls the strap up on the shoulder
  else if(n===12){const u=pulse(.3,1,1.7,2.4,q);m.head.rotation.x-=.3*u;m.up.rotation.x-=.1*u;L(()=>{upTo(m,k,.05,.52,.24,1,-.3,.1);m.Lh.rotation.set(-.4,-1.2,0)})}      // yawns
  else if(n===13){m.hips.position.x+=Math.sin(q*2.3)*.055*k;m.hips.rotation.z-=Math.sin(q*2.3)*.07*k;m.up.rotation.z+=Math.sin(q*2.3)*.06*k;m.LRk.rotation.x+=Math.max(0,Math.sin(q*2.3))*.22*k;m.LR.rotation.x-=Math.max(0,Math.sin(q*2.3))*.12*k;m.LLk.rotation.x+=Math.max(0,-Math.sin(q*2.3))*.22*k;m.LL.rotation.x-=Math.max(0,-Math.sin(q*2.3))*.12*k}      // from one leg to the other
  else{m.head.rotation.x-=.34*k;m.head.rotation.y+=.35*k*Math.sin(q*.9);L(()=>{upTo(m,k,.1,.68,.24,1,-.1,.1);m.Lh.rotation.set(-1.2*k,-1.3*k,0)})}}      // looks up at the sky, a hand over the eyes

// ---- the dead while they stand about: each has its own times, and never two alike side by side ----
function zedIdle(m,z,t){const T=8+z.id%5,c=t+z.id*3.7,q=c%T,D=4.6;if(q>D)return;const n=hash(Math.floor(c/T)+z.id*13,z.id)*8|0,k=ease(0,.6,q)*(1-ease(D-.7,D,q)),a=(S,x,y,Z,w=k)=>withArm(m,S,w,()=>reach(m,S,V(x,y,Z),...(S==='R'?PR:PL)));
  if(n===0){const s=Math.pow(Math.max(0,Math.sin(q*7)),3);m.head.rotation.x-=(.62+s*.12)*k;m.up.rotation.x-=(.16+s*.05)*k;m.head.rotation.y+=Math.sin(q*1.5)*.75*k}      // it smells something
  else if(n===1){const s=Math.sin(q*11);m.head.rotation.z+=.3*k;m.head.rotation.x+=.1*k;a('R',.08+s*.02,.36+s*.055,.21)}      // claws at its neck
  else if(n===2){const s=Math.pow(Math.sin(q*6.1),15);m.head.rotation.z+=s*.6*k;m.up.rotation.y+=s*.3*k;m.L.rotation.x-=Math.abs(s)*.5*k;m.head.rotation.y-=s*.4*k}      // cramps
  else if(n===3){const d=pulse(0,1.3,3,3.6,q);m.up.rotation.x+=.34*d;m.head.rotation.x+=.3*d+Math.sin(q*3)*.1*d;m.R.rotation.x-=.3*d;m.L.rotation.x-=.34*d;m.R.rotation.z+=Math.sin(q*2.2)*.2*d;m.L.rotation.z+=Math.sin(q*2.2)*.2*d}      // hangs forward, the arms dangling
  else if(n===4){m.head.rotation.x-=(.95+Math.sin(q*9)*.05)*k;m.up.rotation.x-=.3*k;m.R.rotation.z-=.35*k;m.L.rotation.z+=.35*k;m.Re.rotation.x-=.25*k;m.Le.rotation.x-=.25*k}      // stares straight up
  else if(n===5){const s=pulse(.6,1.1,1.3,2.1,q),b=Math.sin(q*1.9)*k;m.hips.position.x+=b*.09;m.hips.rotation.z-=b*.13;m.up.rotation.z+=b*.24;m.LR.rotation.x-=.5*s;m.LRk.rotation.x+=.7*s;m.head.rotation.z-=b*.3}      // nearly falls over its own feet
  else if(n===6){const s=Math.abs(Math.sin(q*6.5));m.head.rotation.x+=(.22+s*.14)*k;m.head.rotation.z+=Math.sin(q*3.3)*.2*k;a('L',.05,.47-s*.03,.24);m.up.rotation.x+=.06*k}      // gnaws at its own hand
  else{const s=ease(.4,.75,q)-ease(1.9,2.3,q)*2+ease(3.3,3.7,q);m.head.rotation.y=lerp(m.head.rotation.y,s*.95,k);m.head.rotation.x-=.16*k;m.up.rotation.y+=s*.22*k;m.up.rotation.z*=1-k}}      // stands quite still and listens

// ---- the trader, when nobody buys ----
function traderIdle(m,t,busy){if(busy)return;const T=11,q=t%T,n=Math.floor(t/T)%4,k=ease(0,.5,q)*(1-ease(5,5.6,q));if(k<.01)return;const H=(S,x,y,z)=>withArm(m,S,k,()=>hand(m,S,V(x,y,z)));
  if(n===0){const s=Math.sin(q*3.4);H('R',-.06+s*.2,-.1,.5+Math.cos(q*3.4)*.05);m.up.rotation.x+=.16*k;m.up.rotation.y+=s*.1*k;m.head.rotation.x+=.14*k}      // wipes the counter
  else if(n===1){H('L',.13,.33,.2);H('R',-.1,.12,.25);m.head.rotation.y+=Math.sin(q*.9)*.4*k;m.up.rotation.x-=.1*k}      // a hand at the chin
  else if(n===2){const f=Math.max(0,Math.sin(q*2.1));H('L',.14,-.06,.42);H('R',lerp(-.02,.12,f),-.03+Math.sin(f*Math.PI)*.08,.44);m.head.rotation.x+=.24*k;m.head.rotation.y*=1-k}      // turns the pages of the book
  else{const u=pulse(.3,1.2,3.5,5,q);m.up.rotation.x-=.16*u;m.head.rotation.x-=.2*u;H('R',-.2,-.18,.02);H('L',.2,-.18,.02)}}      // straightens the back

{const was=simFeel;simFeel=function(dt){was(dt);stepOn(dt)}}
setTimeout(()=>Object.assign(GF,{lively:{PULLS,usePull,stepTo,gestW,habit2,HABN,zedIdle,patientBy}}),0);
