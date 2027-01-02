// ---------- lying down and crawling ----------
// Z lies down and stands up again, C and Space get up too. me.pr is 1 while I lie (and me.cr with it, so everything that is kind to somebody who crouches is too).
// How far down the body has come is worked out on every PC: a.pr runs from 0 (standing) to 1 (flat), and only `pr` is sent.
// Lying, the body is long: PBODY is where it is solid, in metres ahead of me. It turns and moves only where all of that fits.
// Every pose the arms have standing works lying down too: what the hands do is moved, as a whole, to the shoulders where they are now.
const PBODY=[[.5,.19],[.2,.25],[-.15,.2],[-.55,.17],[-.95,.14]],PGUN=[1,.05],PDOWN=1.05,PUP=.95,PTALL=.46;
const proneK=()=>mine.m?.a?.pr||0,proneMoving=()=>{const k=proneK();return me.pr?k<.97:k>.02};
const proneGun=()=>me.pr&&!WEP[me.w].melee&&(me.aim||me.re>0||me.v<.05);
// slides (x,z) until a body lying along face fits there. Returns [x,z] or null
function proneFit(x,z,y,face,gun,tries=5){const s=Math.sin(face),c=Math.cos(face),L=gun?[...PBODY,PGUN]:PBODY,q={x:0,z:0};
  for(let n=0;n<tries;n++){let mx=0,mz=0,most=0;for(const[d,r]of L){const X=x+s*d,Z=z+c*d;for(let i=gi(X-r);i<=gi(X+r);i++)for(let j=gi(Z-r);j<=gi(Z+r);j++)for(const o of grid[j*GN+i]){if(o.off||o.y0>y+PTALL||o.y1<y+.16||!vltHit(o,X,Z,r))continue;
        let dx,dz,g;if(o.r){dx=X-o.x;dz=Z-o.z;const l=Math.hypot(dx,dz)||1;g=o.r+r-l;dx/=l;dz/=l}
        else{const cx=clamp(X,o.x0,o.x1),cz=clamp(Z,o.z0,o.z1),l=Math.hypot(X-cx,Z-cz);if(l>1e-6){dx=(X-cx)/l;dz=(Z-cz)/l;g=r-l}else{const a=X-o.x0,b=o.x1-X,e=Z-o.z0,f=o.z1-Z,m=Math.min(a,b,e,f);dx=m===a?-1:m===b?1:0;dz=m===e?-1:m===f?1:0;g=m+r}}
        if(g>most){most=g;mx=dx*g;mz=dz*g}}}
    if(most<.012)return[x,z];x+=mx*1.02;z+=mz*1.02}
  return null}
// the floor under the head and the feet must be about as high as under me, or I would hang over an edge
const proneFlat=(x,z,y,face)=>[.55,-.95].every(d=>Math.abs(standAt(x+Math.sin(face)*d,z+Math.cos(face)*d,y+.1)-y)<.5);
const proneFree=()=>!me.st&&!me.safe&&me.car<0&&!me.lad&&!me.vl&&!me.sw&&!me.bo&&!me.kd&&!me.bed&&!me.fi&&!me.rv&&!me.skin&&me.rd!=='jon'&&!rdBusy()&&me.y<standAt(me.x,me.z,me.y)+.1;
const roomUp=()=>!vltIn(me.x,me.z,.3,me.y+.5,me.y+1.5);
function lieDown1(){if(!proneFree()||!mine.m)return;if(inLake()&&LAKE.y-me.y>.15){log('The water is too deep to lie down');return}
  const d=[0,.35,-.35,.7,-.7,1.2,-1.2,Math.PI];for(const e of d){const f=me.yaw+e,q=proneFit(me.x,me.z,me.y,f,false,8);if(!q||Math.hypot(q[0]-me.x,q[1]-me.z)>.95||!proneFlat(q[0],q[1],me.y,f)||walled(me.x,me.z,q[0],q[1]))continue;
    leaveCover();me.pr=1;me.cr=1;me.aim=me.ads=false;me.prT={x:q[0],z:q[1],f:wrap(f)};me.vx=me.vz=0;sfx('wear');return}
  log('There is no room to lie down here')}
function getUp(stand){if(!me.pr)return true;if(!roomUp()){log('There is no room to get up here');return false}me.pr=0;me.cr=stand?0:1;me.aim=me.ads=false;me.prT=null;sfx('wear');return true}
// Z
const proneKey=()=>{if(me.st||me.bed||proneMoving())return;me.pr?getUp(true):lieDown1()};
// what ends it at once: a car, a ladder, being knocked over
function proneEnd(){if(!me.pr)return;if(me.st||me.car>=0||me.lad||me.kd||me.bed||me.fi||me.vl||me.rd==='jon'){me.pr=0;me.prT=null;if(me.st||me.kd)me.cr=0}}
// each tick instead of walking. f,s: the keys. True while I lie or am on my way down or up
function proneMe(dt,f,s,fast){proneEnd();const k=proneK();if(!me.pr&&k<.02)return false;
  const y0=me.y,gy=standAt(me.x,me.z,me.y);me.vy=Math.min(0,me.vy)-15*dt;me.y=Math.max(gy,me.y+me.vy*dt);if(me.y<=gy){me.y=gy;me.vy=0}if(y0-gy>.6&&me.pr){me.pr=0;me.prT=null}
  if(proneMoving()||!me.pr){me.v=0;me.vx=me.vz=0;me.pv=null;const q=me.prT;if(q){const e=1-Math.exp(-dt*6);me.x=lerp(me.x,q.x,e);me.z=lerp(me.z,q.z,e);me.face=turn(me.face,q.f,dt*5)}return true}
  me.prT=null;const l=Math.hypot(f,s),busy=me.re>0||me.heal||me.use||me.fill,sp=!l?0:me.aim?.42:busy?.3:(fast&&me.stam>4?1.55:.95)*(lame()?.7:1),sy=Math.sin(me.yaw),cy=Math.cos(me.yaw),e=1-Math.exp(-dt*9);if(fast&&sp>1)me.stam=Math.max(0,me.stam-dt*20);
  const pv=me.pv??=[0,0];      // the walking speed has been worked out already, and this is another one
  me.vx=lerp(pv[0],l?(sy*f-cy*s)/l*sp:0,e);me.vz=lerp(pv[1],l?(cy*f+sy*s)/l*sp:0,e);
  // the body follows the eyes when it crawls or aims. Lying still I can look around
  const off=wrap(me.yaw-me.face),act=me.aim||fire||l,rate=act&&Math.abs(off)>(me.aim&&!l?.12:.02)?clamp(off*5,-1.9,1.9):Math.abs(off)>1.9?clamp(off-Math.sign(off)*1.9,-1,1)*3:0,g=proneGun();
  const at=(x,z,a)=>{const q=proneFit(x,z,me.y,a,g);if(!q||Math.hypot(q[0]-me.x,q[1]-me.z)>.05+dt*2.4||!proneFlat(q[0],q[1],me.y,a))return false;me.x=q[0];me.z=q[1];me.face=a;return true};
  const ox=me.x,oz=me.z,nx=ox+me.vx*dt,nz=oz+me.vz*dt,nf=wrap(me.face+rate*dt);me.prs=rate;
  if(!(at(nx,nz,nf)||at(nx,nz,me.face)||at(ox,oz,nf))){me.vx=me.vz=0;me.prs=0}
  me.x=clamp(me.x,-LIM,LIM);me.z=clamp(me.z,-LIM,LIM);apartMe(ox,oz,dt,!l);me.y=Math.max(me.y,standAt(me.x,me.z,me.y+.1));
  me.v=Math.min(Math.hypot(me.x-ox,me.z-oz)/dt,Math.hypot(me.vx,me.vz));if(me.v<.03)me.v=0;pv[0]=me.vx;pv[1]=me.vz;
  me.crT=(me.crT||0)+me.v*dt;if(me.crT>.55){me.crT=0;sfx('wear',undefined,0,0,{v:.22})}
  return true}

// ---- the body ----
const _lieM=new THREE.Matrix4(),_lieN=new THREE.Matrix4(),_lieV=new THREE.Vector3(),_lieQ=new THREE.Quaternion(),_lieW=new THREE.Quaternion(),_lieX=new THREE.Vector3(1,0,0),_lieY=new THREE.Vector3(0,1,0),_lieZ=new THREE.Vector3(0,0,1),_lieS=new THREE.Vector3();
// each tick from dress(): how far down, how far the crawl has come, and how the ground slopes under the whole body
function proneTick(m,s,a,dt){m.sx=s;if(s.st||s.car>=0||s.bed||s.vl||s.kd){a.pr=0;return}
  a.pr=clamp((a.pr||0)+(s.pr?dt/PDOWN:-dt/PUP),0,1);if(!a.pr){a.pg=0;return}
  const g=m.g,sn=Math.sin(s.face),cs=Math.cos(s.face),v=s.v||0,r=dt?wrap(s.face-(a.pf0??s.face))/dt:0;a.pf0=s.face;
  const back=Math.cos(a.rel||0)<-.3?-1:1,pace=v>.06?v:Math.min(.8,Math.abs(r)*.45);a.pc=(a.pc||0)+pace*back*dt/.92*TAU;a.pgo=lerp(a.pgo||0,pace>.06?1:0,1-Math.exp(-dt*8));
  const F=d=>floorAt(s.x+sn*d,s.z+cs*d,s.y+.15),h=F(.5),b=F(-.95),t=Math.atan2(h-b,1.45);a.psl=lerp(a.psl??t,t,1-Math.exp(-dt*10));const y=Math.max(b+(h-b)*.95/1.45,g.position.y-.12);a.psy=lerp(a.psy??y,y,1-Math.exp(-dt*12));
  const w=ease(.3,1,a.pr);g.position.y=lerp(g.position.y,a.psy,w);g.rotation.set(-a.psl*w,s.face,0,'YXZ')}
// a pose as numbers: hips height and way back, pitch of hips, chest and head, feet [x,y,z,tip], hands on the ground [x,z]
const PSQ={y:.5,z:-.14,p:.62,u:.62,h:-.75,R:[-.13,.165,-.1,.75],L:[.13,.066,.08,0]},PST={y:.44,z:-.1,p:1.15,u:.2,h:-.85,R:[-.13,.17,-.72,1.1],L:[.14,.165,.02,.7]},PPL={y:.3,z:-.12,p:1.36,u:-.12,h:-.85,R:[-.12,.13,-.96,1.15],L:[.12,.15,-.8,1.1]},PFL={y:.145,z:-.13,p:1.5,u:-.42,h:-.95,R:[-.13,.075,-1,1.35],L:[.13,.075,-1,1.35]};
const pMix=(A,B,k)=>{const o={};for(const n in A)o[n]=Array.isArray(A[n])?A[n].map((v,i)=>lerp(v,B[n][i],k)):lerp(A[n],B[n],k);return o};
// where an ankle (or a knee) is, seen from between the feet
const _la=new THREE.Vector3(),_lb=new THREE.Vector3(),_lc=new THREE.Vector3(),_lieR=new THREE.Quaternion();
const legAt=(m,S,o,knee)=>{const L=m['L'+S];o.set(0,knee?0:-ANK,0);if(!knee)o.applyQuaternion(m['L'+S+'k'].quaternion);o.y-=THI;return o.applyQuaternion(L.quaternion).add(L.position).applyQuaternion(m.hips.quaternion).add(m.hips.position)};
// a knee that would go into the ground swings out to the side instead, and the foot stays where it is
function kneeUp(m,S,e,lo,out){const L=m['L'+S],h=_la.copy(L.position).applyQuaternion(m.hips.quaternion).add(m.hips.position),k=legAt(m,S,_lb,true);const u=legAt(m,S,_lc).sub(h).normalize();k.sub(h);const t=k.dot(u),c=h.y+u.y*t;k.addScaledVector(u,-t);
  k.applyAxisAngle(u,out*-e);const wy=u.z*k.x-u.x*k.z,g=wy>=0?1:-1,A=Math.hypot(k.y,wy),th=A<1e-4||c+k.y>=lo?0:Math.max(0,Math.atan2(wy*g,k.y)-Math.acos(clamp((lo-c)/A,-1,1)));
  _lieR.copy(m.hips.quaternion).invert();L.quaternion.premultiply(m.hips.quaternion).premultiply(_lieQ.setFromAxisAngle(u,th*g-out*e)).premultiply(_lieR)}
// laid over the finished pose, from blend()
function proneOver(m,dt){const a=m.a,s=m.sx,q=a.pr;if(!q||!s||m===SV.vm&&!s.pr)return false;
  const N=BN,base=m.pbq??=N.map(()=>new THREE.Quaternion());N.forEach((n,i)=>base[i].copy(m[n].quaternion));const by=m.hips.position.clone(),F0R=legAt(m,'R',V(0,0,0)),F0L=legAt(m,'L',V(0,0,0)),T0=[m.ft?.[0]?.f||0,m.ft?.[1]?.f||0];
  // what the hands and what they hold do now, as seen from the chest
  m.up.updateMatrix();const WR=wristAt(m,'R'),WL=wristAt(m,'L'),T=q<1?q:1,flat=ease(.86,1,T),go=(a.pgo||0)*flat,gun=m.wm.find(w=>w?.visible&&w.parent===m.up),melee=WEP[s.w].melee,props=m.up.children.filter(o=>!o.isBone&&o.visible&&!m.back.includes(o)&&!(o.isSkinnedMesh));
  const job=props.some(o=>o!==gun)||(s===me?me.heal||me.use||me.se:s.job||s.se)||a.g,hold=gun&&!melee&&(s.act||s.re||go<.35),hands=T>=1&&(hold||job);
  if(!hands||T<1)for(const w of m.wm)if(w)w.visible=false;
  // the body
  const P=T<.34?PSQ:T<.58?pMix(PSQ,PST,ease(.34,.58,T)):T<.8?pMix(PST,PPL,ease(.56,.8,T)):pMix(PPL,PFL,ease(.78,1,T)),w=ease(0,.3,T);
  const c=Math.sin(a.pc||0),c2=Math.cos((a.pc||0)*2),low=go*(hands?0:1);
  m.hips.position.set(c*.025*go,P.y+.01*c2*go,P.z);m.hips.rotation.set(P.p,0,0);m.up.rotation.set(P.u+.16*low,0,0);const aim=hands&&hold?-(s.pitch||0)*.3:0;
  _lieQ.setFromAxisAngle(_lieY,c*.16*go);m.hips.quaternion.premultiply(_lieQ);_lieQ.setFromAxisAngle(_lieZ,c*.13*go);m.hips.quaternion.premultiply(_lieQ);
  if(w<1){_lieQ.copy(base[0]);m.hips.quaternion.copy(_lieQ.slerp(m.hips.quaternion,w));m.hips.position.lerp(by,1-w)}
  m.head.rotation.set(P.h-.1*low-(s.pitch||0)*.35*flat,0,0);
  // lying still the head looks where I look
  if(flat&&!go){const d=clamp(wrap((s===me?me.yaw:s.yaw??s.face)-s.face),-1,1)*flat;_lieQ.setFromAxisAngle(_lieY,0);m.head.rotation.z=-d*.75;m.head.rotation.x+=Math.abs(d)*.12}
  for(const[S,i,e]of[['R',0,-1],['L',1,1]]){const f=P[S],o=(m.ft??=[{},{}])[i],L=m['L'+S],K=m['L'+S+'k'];o.f=lerp(T0[i],f[3],w);o.a=e*.12*flat;{const b=i?F0L:F0R;legTo(m,S,lerp(b.x,f[0],w),lerp(b.y,f[1],w)+Math.sin(w*Math.PI)*.015,lerp(b.z,f[2],w));if(T<1)kneeUp(m,S,e,.085*w,.95*ease(.36,.56,T)*(1-ease(.8,1,T)))}
    if(flat){      // out to the side and up with the knee, along the ground, then it pushes back
      const u=go*Math.pow(.5+.5*Math.sin((a.pc||0)*-e+.5),1.3),ab=.1+.95*u,fl=.06+1.55*u;_lieQ.setFromAxisAngle(_lieZ,e*ab).multiply(_lieW.setFromAxisAngle(_lieY,e*1.5*ease(.02,.3,u)));_lieQ.premultiply(_lieW.setFromAxisAngle(_lieX,-.012));
      L.quaternion.slerp(_lieQ,flat);K.quaternion.slerp(_lieQ.setFromAxisAngle(_lieX,fl),flat)}}
  m.toe=lerp(.45,1.1,flat);
  // the arms
  if(w<1)N.forEach((n,i)=>{if(n!=='hips'&&n[0]!=='L'||n[1]==='h'||n[1]==='e'||n==='L')m[n].quaternion.copy(_lieQ.copy(base[i]).slerp(m[n].quaternion,w))});
  m.hips.updateMatrix();m.up.updateMatrix();_lieM.multiplyMatrices(m.hips.matrix,m.up.matrix);_lieN.copy(_lieM).invert();      // chest to body, and back
  const wrist=(S,x,y,z,rx=-1.45,ry=0)=>{const e=S==='R'?-1:1;reach(m,S,_lieV.set(x,y,z).applyMatrix4(_lieN),e*1,.1,-.9);palm(S,_lieW.setFromEuler(_oe.set(rx,e*-ry,0,'YXZ')).multiply(_lieR.setFromAxisAngle(_lieY,Math.PI)))};
  const palm=(S,Q)=>{m[S+'h'].quaternion.copy(_lieQ.copy(m.hips.quaternion).multiply(m.up.quaternion).multiply(m[S].quaternion).multiply(m[S+'e'].quaternion).invert().multiply(Q))};
  if(hands){
    // the same as standing, but from where the shoulders are. Nothing goes into the ground
    _lieS.set(0,.405,0).applyMatrix4(_lieM);const V0=_lieV.set(0,_lieS.y-.405+(gun&&!job?.0:.02),_lieS.z+(job?.09:.02)).clone();let lo=1e9;
    for(const M of[WR,WL])lo=Math.min(lo,M.elements[13]+V0.y-.035);for(const o of props)lo=Math.min(lo,o.position.y+V0.y-(o===gun?.13:.07));V0.y+=clamp(.035-lo,0,.2);
    const F0=new THREE.Matrix4().makeTranslation(V0.x,V0.y,V0.z),X=new THREE.Matrix4().multiplyMatrices(_lieN,F0);
    for(const o of props){o.updateMatrix();_lieM.multiplyMatrices(X,o.matrix).decompose(o.position,o.quaternion,_lieS)}
    for(const[S,M,e]of[['R',WR,-1],['L',WL,1]]){_lieM.multiplyMatrices(F0,M);_lieM.decompose(_lieV,_lieW,_lieS);const y=Math.max(_lieV.y,.045),Q=_lieW.clone();reach(m,S,_lieV.setY(y).applyMatrix4(_lieN),e*.9,.25,-.75);palm(S,Q)}}
  else if(T<1){const k=ease(.12,.34,T);if(k>0)for(const[S,e]of[['R',-1],['L',1]])withArm(m,S,k,()=>wrist(S,e*lerp(.25,.3,flat),.088,lerp(.4,.56,T)))}
  else for(const[S,e]of[['R',-1],['L',1]]){      // one hand reaches out while the other pulls
    const p=(((a.pc||0)/TAU+(e<0?.25:.75))%1+1)%1,st=p<.55,u=st?p/.55:(p-.55)/.45,z=st?lerp(.74,.27,u):lerp(.27,.74,smooth(u)),y=.088+(st?0:Math.sin(u*Math.PI)*.07);
    wrist(S,e*lerp(.22,lerp(.3,.2,smooth((z-.27)/.47)),go),lerp(.088,y,go),lerp(.5,z,go),-1.5,.25)}
  return true}
setTimeout(()=>Object.assign(GF,{proneKey,proneMe,proneFit,proneOver,getUp,lieDown1}),0);
