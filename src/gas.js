// ---------- gas pumps: take the nozzle, walk it to the car, squeeze until the tank is full, and hang it back. Empty cans can be filled too ----------
// It is a car action (`acts` in caranim.js) called 'pump' for a car and 'pcan' for a can, so friends see it through the same message.
// a.j is how far it has come: 0 walk to the pump, 1 take the nozzle, 2 walk to the car, 3 fuel runs, 4 walk back, 5 hang it up. a.pi: which pump (GASP). a.sd: 1 or -1, which of its two nozzles
const GAS_L=4,GAS_V=2.5,GAS_IN=.5,GAS_TAKE=.65;      // litres a second, walking speed, seconds to put the nozzle in, seconds to take it
const gasAct=a=>!!a&&(a.k==='pump'||a.k==='pcan');
// a point at (u,v) in a pump's own measures: u out to the side where a nozzle hangs, v to the front
const gasPt=(p,u,v)=>[p.x+Math.cos(p.ry)*u+Math.sin(p.ry)*v,p.z-Math.sin(p.ry)*u+Math.cos(p.ry)*v];
const gasBase=p=>height(p.x,p.z);
const gasDist=(p,x,z)=>{const dx=x-p.x,dz=z-p.z,s=Math.sin(p.ry),c=Math.cos(p.ry);return Math.hypot(Math.max(0,Math.abs(dx*c-dz*s)-p.w/2),Math.max(0,Math.abs(dx*s+dz*c)-p.top/2))};
const gasReach=(p,c)=>Math.hypot(p.x-c.x,p.z-c.z)<c.K.half+3.2,gasFull=c=>c.fuel>c.K.tank-.5;

// ---- the way round a pump and a car, for feet and for the hose ----
const gasRects=(p,c)=>[{x:p.x,z:p.z,a:p.ry,w:p.w/2+.06,d:p.top/2+.06},...(c?[{x:c.x,z:c.z,a:c.yaw,w:c.K.W/2,d:c.K.half}]:[])];
const gasIn=(r,q)=>{const dx=q[0]-r.x,dz=q[1]-r.z,s=Math.sin(r.a),c=Math.cos(r.a);return[dx*c-dz*s,dx*s+dz*c]},gasOut=(r,u,v)=>[r.x+Math.cos(r.a)*u+Math.sin(r.a)*v,r.z-Math.sin(r.a)*u+Math.cos(r.a)*v];
function gasCuts(r,A,B,m){const a=gasIn(r,A),b=gasIn(r,B);let t0=0,t1=1;for(const[i,h]of[[0,r.w+m-.01],[1,r.d+m-.01]]){const d=b[i]-a[i];if(Math.abs(d)<1e-6){if(Math.abs(a[i])>=h)return false;continue}const p=(-h-a[i])/d,q=(h-a[i])/d;t0=Math.max(t0,Math.min(p,q));t1=Math.min(t1,Math.max(p,q))}return t1-t0>1e-4}
// the shortest line from A to B that keeps m metres away from them. An end that is closer than that goes straight out first
function gasPath(A,B,R,m){
  const free=P=>{for(const r of R){const[u,v]=gasIn(r,P),a=r.w+m-Math.abs(u),b=r.d+m-Math.abs(v);if(a>0&&b>0)return a<b?gasOut(r,(r.w+m)*(u<0?-1:1),v):gasOut(r,u,(r.d+m)*(v<0?-1:1))}return P};
  const a=free(A),b=free(B),N=[a,b];for(const r of R)for(const u of[-1,1])for(const v of[-1,1])N.push(gasOut(r,u*(r.w+m),v*(r.d+m)));
  const D=N.map(()=>1e9),from=[],done=[];D[0]=0;for(;;){let i=-1;N.forEach((_,k)=>{if(!done[k]&&D[k]<1e9&&(i<0||D[k]<D[i]))i=k});if(i<0||i===1)break;done[i]=1;N.forEach((q,k)=>{const d=D[i]+Math.hypot(q[0]-N[i][0],q[1]-N[i][1]);if(d<D[k]&&!R.some(r=>gasCuts(r,N[i],q,m))){D[k]=d;from[k]=i}})}
  const P=[];if(D[1]<1e9)for(let i=1;i!==undefined;i=from[i])P.unshift(N[i]);else P.push(a,b);if(a!==A)P.unshift(A);if(b!==B)P.push(B);return P}

// ---- where to stand ----
const gasBusy=(i,sd)=>[...acts.entries()].some(([id,a])=>id!==net.id&&gasAct(a)&&a.pi===i&&a.sd===sd);
const gasRoom=(x,z,r,lim)=>{const t={x,z};push(t,r,floorAt(x,z));return Math.hypot(t.x-x,t.z-z)<lim};
const gasStand=(p,sd)=>gasPt(p,sd*(p.w/2+.6),0);
function gasSide(p){const S=[1,-1].filter(s=>!gasBusy(p.i,s)&&gasRoom(...gasStand(p,s),.34,.15));return S.sort((a,b)=>{const d=s=>{const[x,z]=gasStand(p,s);return Math.hypot(x-me.x,z-me.z)};return d(a)-d(b)})[0]}
// where the can stands while it is filled: beside my feet, on whichever side there is room
function gasCan(p,sd){for(const v of[.5,-.5])if(!hits(...gasPt(p,sd*(p.w/2+.5),v),.17).length)return[...gasPt(p,sd*(p.w/2+.5),v),v];return[...gasPt(p,sd*(p.w/2+.5),.5),.5]}
function gasFill(c){const q=carSpot(c,'pump',0),t={x:q.x,z:q.z};carFree(c.i,()=>push(t,.34,floorAt(q.x,q.z)));return Math.hypot(t.x-q.x,t.z-q.z)<.45?{...q,x:t.x,z:t.z}:null}

// ---- what I can do here ----
function gasCarAt(p){let b=null,bd=1e9;for(const c of cars){if(!gasReach(p,c))continue;const d=Math.hypot(p.x-c.x,p.z-c.z)+(gasFull(c)?50:0);if(d<bd){bd=d;b=c}}return b}
function gasNear(){near.gas=null;const shy=near.mate||near.item||near.body||near.use||near.box||near.pat;let bd=near.car?near.carD:1.3;for(const p of GASP){const d=gasDist(p,me.x,me.z);if(d<1.3)act1('gas',p.i,d,{gas:p},p.x,gasBase(p)+1.3,p.z);if(!shy&&d<bd){bd=d;near.gas=p}}if(near.gas){near.car=near.wheel=near.pump=near.fire=null}}
function gasOffer(p){const c=gasCarAt(p),n=c?'the '+c.K.n:'';
  if(c&&!gasFull(c))return c.seats[0]?'The driver has to get out before you can fill up':'F: fill up '+n+'. '+Math.floor(c.fuel)+' of '+c.K.tank+' litres';
  if(count('ecan'))return'F: fill your empty fuel can';return c?'The tank is full. Empty fuel cans can be filled here too':'Gas pump. Park a car next to it, or bring an empty fuel can'}
function gasBegin(c,p){if(carBusy())return;p??=GASP.filter(p=>gasReach(p,c)).sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z)).find(gasSide);
  const sd=p&&gasSide(p);if(!sd)return log('Both hoses are in use');if(c){if(c.seats[0])return log('The driver has to get out first');if(!gasFill(c))return log('There is no room to reach the filler cap. Move the '+c.K.n+' a little')}
  const a=act(net.id,c?'pump':'pcan',c?c.i:0,{j:0,pt:0,pi:p.i,sd,hp0:me.hp,l:0,sent:0});me.vx=me.vz=0;me.use=null;me.re=0;me.swapMag=null;me.heal=0;gasGo(a,0);return a}
function gasUse(){const p=near.gas,c=gasCarAt(p);if(c&&!gasFull(c))gasBegin(c,p);else if(count('ecan'))gasBegin(null,p);else log(gasOffer(p))}
// true when E was for the pump
function gasKey(){const a=acts.get(net.id);if(!gasAct(a)){if(!near.gas)return false;gasUse();return true}
  if(a.j<2)actEnd(net.id,a);else if(a.j<4){gasSend(a);gasGo(a,a.k==='pcan'?5:4)}return true}
function gasTip(){const a=acts.get(net.id),c=cars[a?.c];
  if(!gasAct(a)){const d=cars[me.car];return d&&me.seat===0&&!gasFull(d)&&Math.hypot(d.vx,d.vz)<1&&atPump(d)?'F: get out, then use the pump to fill up':''}
  return a.j<2?'Taking the nozzle':a.j===2?'Walking to the '+c.K.n+'. F: stop':a.j>3?'Hanging the nozzle back':a.k==='pcan'?'Filling the can: '+Math.floor(a.l)+' of '+CAN_L+' litres. F: stop':'Filling up: '+Math.floor(Math.min(c.K.tank,a.f0+a.l))+' of '+c.K.tank+' litres. F: stop'}

// ---- every step ----
function gasGo(a,j){a.j=j;a.pt=0;a.way=null;if(j===3)gasFlow(a)}
function gasFlow(a){const c=cars[a.c];a.l=0;a.sent=0;a.f0=c.fuel;a.need=a.k==='pcan'?CAN_L:Math.max(0,c.K.tank-c.fuel);a.snd=0}
// a friend's message: same action, a new part of it
function gasTake(a,e){a.pi=clamp(e[4]|0,0,GASP.length-1);a.sd=e[5]<0?-1:1;const j=clamp(e[3]|0,0,5),r=e[6]|0;if(a.pt===undefined||a.j!==j||a.rn!==r){a.rn=r;gasGo(a,j)}}
function gasSend(a){const d=a.l-a.sent;if(a.k!=='pump'||d<.01)return;a.sent=a.l;askCar({k:'carfix',c:a.c,p:'pump',l:Math.round(d*100)/100})}
// walk along a way round the car. True when I am there
function gasWalk(a,to,dt){a.way??=gasPath([me.x,me.z],to,gasRects(GASP[a.pi],a.k==='pump'?cars[a.c]:null),.42);let left=GAS_V*legK()*dt;
  while(a.way.length&&left>0){const q=a.way[0],dx=q[0]-me.x,dz=q[1]-me.z,d=Math.hypot(dx,dz);if(d<=left+.03){left-=d;if(!a.way[1]||d<.02||gasRoom(q[0],q[1],.34,.02)){me.x=q[0];me.z=q[1]}a.way.shift();continue}
    me.x+=dx/d*left;me.z+=dz/d*left;me.face=turn(me.face,Math.atan2(dx,dz),dt*12);left=0}
  push(me,.34,me.y);return!a.way.length}
function gasStep(id,a,c,dt){
  a.pt+=dt;const p=GASP[a.pi];
  if(a.j===3&&a.pt>GAS_IN&&a.l<a.need){a.l=Math.min(a.need,a.l+GAS_L*dt);if((a.snd-=dt)<=0){a.snd=.95;const[x,z]=a.k==='pump'?[c.x,c.z]:[p.x,p.z];sfx('pour',x,gasBase(p)+.8,z,{v:.5});sfx('gaspump',p.x,gasBase(p)+1,p.z)}gasShow(p,a.l);if(a.l>=a.need)sfx('gasclick',p.x,gasBase(p)+1,p.z)}
  if(id!==net.id)return;
  if(a.k==='pump'&&!gasReach(p,c)){actEnd(id,a);return}
  const S=gasStand(p,a.sd),fp=Math.atan2(p.x-S[0],p.z-S[1]);
  if((a.j===0||a.j===2||a.j===4)&&a.pt>12){log('Something is in the way');actEnd(id,a);return}
  if(a.j===0){if(gasWalk(a,S,dt)){gasGo(a,1);sfx('dry',p.x,gasBase(p)+1.2,p.z,{v:.4})}}
  else if(a.j===1){me.face=turn(me.face,fp,dt*12);if(a.pt>GAS_TAKE)gasGo(a,a.k==='pcan'?3:2)}
  else if(a.j===2){const q=gasFill(c);if(!q){log('There is no room to reach the filler cap');gasGo(a,4)}else if(gasWalk(a,[q.x,q.z],dt))gasGo(a,3)}
  else if(a.j===3){let f=fp;if(a.k==='pcan'){const q=gasCan(p,a.sd);f=Math.atan2(q[0]-me.x,q[1]-me.z)}else f=carSpot(c,'pump',0).face;me.face=turn(me.face,f,dt*12);
    if(a.k==='pump'){if(a.l-a.sent>=GAS_L*.5||a.l>=a.need)gasSend(a);if(a.l>=a.need&&a.pt>GAS_IN+a.need/GAS_L+.35){log('The tank is full');gasGo(a,4)}}
    else if(a.l>=a.need&&a.pt>GAS_IN+a.need/GAS_L+.35){if(!count('ecan'))gasGo(a,5);else{lose('ecan',1);receive({k:'fuel',n:1},true);a.rn=(a.rn|0)+1;gasGo(a,count('ecan')?3:5)}}}
  else if(a.j===4){if(a.pt>.3&&gasWalk(a,S,dt))gasGo(a,5)}
  else{me.face=turn(me.face,fp,dt*12);if(a.pt>GAS_TAKE){sfx('dry',p.x,gasBase(p)+1.2,p.z,{v:.4});actEnd(id,a)}}}

// ---- what you see: nozzles that hang on the pumps, the one in the hand with its hose, and the counter ----
const gasNozzle=()=>{const b=new Build();b.box(0,0,0,.06,.1,.13,'#b8281f').box(0,.005,.085,.045,.055,.05,'#8f2018');beamCar(b,[0,0,.1],[0,.006,.2],.032,.032,'#c9ced0');beamCar(b,[0,.006,.19],[0,-.03,.29],.026,.026,'#c9ced0');beamCar(b,[0,-.03,-.05],[0,-.055,-.17],.036,.045,'#17181a');beamCar(b,[0,-.05,.055],[0,-.1,-.01],.012,.02,'#17181a');beamCar(b,[0,-.1,-.01],[0,-.085,-.15],.012,.02,'#17181a');return b};
const gasHoseM=new THREE.MeshLambertMaterial({color:lin('#1b1c1e')}),gasUp=new THREE.Vector3(0,1,0),HN=40,HR=7;
function gasHose(){const g=new THREE.BufferGeometry(),I=[];for(let i=0;i<HN-1;i++)for(let k=0;k<HR;k++){const a=i*HR+k,b=i*HR+(k+1)%HR;I.push(a,b,a+HR,b,b+HR,a+HR)}g.setIndex(I);for(const n of['position','normal'])g.setAttribute(n,new THREE.BufferAttribute(new Float32Array(HN*HR*3),3));const m=new THREE.Mesh(g,gasHoseM);m.frustumCulled=false;m.castShadow=true;return m}
const _ht=new THREE.Vector3(),_hs=new THREE.Vector3(),_hu=new THREE.Vector3();
function gasTube(m,P,r=.019){const p=m.geometry.attributes.position,n=m.geometry.attributes.normal;
  for(let i=0;i<HN;i++){_ht.copy(P[Math.min(HN-1,i+1)]).sub(P[Math.max(0,i-1)]).normalize();_hs.crossVectors(Math.abs(_ht.y)>.97?_hu.set(1,0,0):gasUp,_ht).normalize();_hu.crossVectors(_ht,_hs);
    for(let k=0;k<HR;k++){const a=k/HR*6.2832,c=Math.cos(a),s=Math.sin(a),x=_hs.x*c+_hu.x*s,y=_hs.y*c+_hu.y*s,z=_hs.z*c+_hu.z*s,j=i*HR+k;p.setXYZ(j,P[i].x+x*r,P[i].y+y*r,P[i].z+z*r);n.setXYZ(j,x,y,z)}}p.needsUpdate=n.needsUpdate=true}
// even steps along a line of points
function gasEven(P,n){const D=[0];for(let i=1;i<P.length;i++)D.push(D[i-1]+P[i].distanceTo(P[i-1]));const L=D[D.length-1]||1,out=[];for(let i=0,k=0;i<n;i++){const d=i/(n-1)*L;while(k<P.length-2&&D[k+1]<d)k++;out.push(P[k].clone().lerp(P[k+1],clamp((d-D[k])/((D[k+1]-D[k])||1),0,1)))}return out}
// where the hose leaves the pump, in its own measures
const gasRoot=(p,sd)=>{const[x,z]=gasPt(p,sd*(p.w/2),-.13);return new THREE.Vector3(x,gasBase(p)+.72,z)};
// from the pump down to the ground, along it round the car, and up to the nozzle at B
function gasHoseTo(m,p,sd,B,c){const A=gasRoot(p,sd),W=gasPath([A.x,A.z],[B.x,B.z],gasRects(p,c),.13).map(q=>new THREE.Vector3(q[0],0,q[1])),P=gasEven(W,HN);
  for(let t=0;t<4;t++)for(let i=1;i<HN-1;i++){P[i].x=(P[i-1].x+P[i].x*2+P[i+1].x)/4;P[i].z=(P[i-1].z+P[i].z*2+P[i+1].z)/4}
  let L=0;const D=P.map((q,i)=>L+=i?q.distanceTo(P[i-1]):0),f=Math.min(.95,L*.5),h=t=>t<1?(1-t)*(1-t):0;
  P.forEach((q,i)=>{const y=floorAt(q.x,q.z)+.03;q.y=i===0?A.y:i===HN-1?B.y:Math.max(y,y+(A.y-y)*h(D[i]/f)+(B.y-y)*h((L-D[i])/f))});
  gasTube(m,gasEven(P,HN))}
// the nozzles at rest. One small mesh for each, so that it can be gone while somebody has it
const gasHung=(p,sd)=>{const[x,z]=gasPt(p,sd*(p.w/2+.125),.015);return{at:new THREE.Vector3(x,gasBase(p)+1.3,z),q:new THREE.Quaternion().setFromEuler(new THREE.Euler(1.2,p.ry,0,'YXZ'))}},GAS_TAIL=new THREE.Vector3(0,-.058,-.175);
const gasRest=[];
function gasRestMake(){const geo=gasNozzle().geo();for(const p of GASP)for(const sd of[1,-1]){const g=new THREE.Group(),n=new THREE.Mesh(geo,CMAT),h=gasHose(),H=gasHung(p,sd);n.position.copy(H.at);n.quaternion.copy(H.q);n.castShadow=true;
    const A=gasRoot(p,sd),B=GAS_TAIL.clone().applyQuaternion(H.q).add(H.at),y=gasBase(p),at=(u,Y,v)=>{const[x,z]=gasPt(p,sd*(p.w/2+u),v);return new THREE.Vector3(x,y+Y,z)};
    const C=new THREE.CatmullRomCurve3([A,at(.06,.6,-.14),at(.11,.38,-.1),at(.17,.3,0),at(.21,.46,.03),at(.22,.85,-.02),at(.2,1.2,-.1),B]);gasTube(h,C.getSpacedPoints(HN-1));h.frustumCulled=true;h.geometry.computeBoundingSphere();
    g.add(n,h);g.visible=false;scene.add(g);gasRest.push({p,sd,g})}gasRestMake.geo=geo}
gasRestMake();
const gasHeld=a=>a.j===1?a.pt>.35:a.j===5?a.pt<.3:a.j>1;
function gasLook(){for(const r of gasRest){const near_=Math.hypot(r.p.x-cam.position.x,r.p.z-cam.position.z)<75;r.g.visible=near_&&![...acts.values()].some(a=>gasAct(a)&&GASP[a.pi]===r.p&&a.sd===r.sd&&gasHeld(a))}}
// the counter on the front and back: litres and what it would have cost
function gasShow(p,l){const n=Math.floor(l*10)/10;if(p.shown===n)return;p.shown=n;if(!p.face){const c=document.createElement('canvas');c.width=256;c.height=64;const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;const M=new THREE.MeshLambertMaterial({map:t,emissive:lin('#2a4a34')}),G=new THREE.PlaneGeometry(p.w*.56,.14);p.face={c,t};
    for(const s of[1,-1]){const m=new THREE.Mesh(G,M),[x,z]=gasPt(p,0,s*(p.top/2+.064));m.position.set(x,gasBase(p)+1.38,z);m.rotation.y=p.ry+(s<0?Math.PI:0);scene.add(m)}}
  const q=p.face.c.getContext('2d');q.fillStyle='#1c2a22';q.fillRect(0,0,256,64);q.fillStyle='#a8e092';q.textBaseline='middle';q.font='700 36px ui-monospace,Consolas,monospace';q.textAlign='left';q.fillText(n.toFixed(1)+'L',10,35,104);q.textAlign='right';q.fillText('$'+(n*1.89).toFixed(2),246,35,116);p.face.t.needsUpdate=true}
function gasEnd(a){for(const k of['noz','line','can'])if(a[k]){scene.remove(a[k]);if(k==='line')a[k].geometry.dispose();a[k]=null}}
// the nozzle in my own hand goes when I am hidden, because the camera is pressed up against me
function gasSeen(v){const a=acts.get(net.id);if(a?.noz)a.noz.visible=a.line.visible=v}
const _gp=new THREE.Vector3(),_gq=new THREE.Quaternion(),_gr=new THREE.Quaternion(),gasE=(x,y)=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,0,'YXZ'));
// the person, the nozzle in the right hand and the hose behind it
function gasPose(m,s,a,c,dt){m.g.visible=true;const p=GASP[a.pi],t=a.pt,can=a.k==='pcan',H=gasHung(p,a.sd),held=gasHeld(a);
  if(a.j===0||a.j===2||a.j===4&&t>.3)walk(m,s===me?GAS_V*legK():Math.max(s.v||0,.8),dt);else walk(m,0,dt);
  const reach_=a.j===1?pulse(0,.4,2,3,t/GAS_TAKE*.8):a.j===5?1-ease(.45,.95,t/GAS_TAKE):0,inn=a.j===3?ease(.05,GAS_IN-.05,t):a.j===4?1-ease(0,.3,t):0;
  if(can&&(a.j===3)){squat(m,ease(0,.35,t)*.8,.45);m.head.rotation.x=.3}
  else if(inn){m.up.rotation.x+=inn*.16;m.head.rotation.set(.28*inn,Math.sin(t*1.3)*.22*inn,0)}
  m.g.updateMatrixWorld(true);
  // at my side when I carry it, in the car or the can while it runs, on its hook at the pump
  const at=m.up.localToWorld(_gp.set(-.3,.02,.3)),q=_gq.copy(gasE(.12,s.face));
  if(inn&&!can){const F=c.m.filler,to=c.m.body.localToWorld(_ca.set(F[0]-.235,F[1]+.03,F[2]));c.m.body.getWorldQuaternion(_gr).multiply(gasE(.06,Math.PI/2));at.lerp(to,inn);q.slerp(_gr,inn)}
  else if(a.j===3){const g=gasCan(p,a.sd),y=floorAt(g[0],g[1]);if(!a.can){a.can=itemModel('ecan');a.can.castShadow=true;scene.add(a.can)}const f=p.ry+Math.PI/2*a.sd;a.can.position.set(g[0],y+.185,g[1]);a.can.rotation.y=f;_ca.set(.11,.43,0).applyAxisAngle(gasUp,f);_ca.add(a.can.position);_gr.copy(gasE(1.3,s.face));at.lerp(_ca,inn);q.slerp(_gr,inn)}
  else if(a.can){scene.remove(a.can);a.can=null}
  if(a.j===1||a.j===5){const k=reach_;at.lerp(H.at,k);q.slerp(H.q,k)}
  if(held){if(!a.noz){a.noz=new THREE.Mesh(gasRestMake.geo,CMAT);a.noz.castShadow=true;a.line=gasHose();scene.add(a.noz,a.line)}a.noz.visible=a.line.visible=true;a.noz.position.copy(at);a.noz.quaternion.copy(q);a.noz.updateMatrixWorld(true);gasHoseTo(a.line,p,a.sd,a.noz.localToWorld(_ca.copy(GAS_TAIL)),can?null:c)}
  else if(a.noz)gasEnd(a);
  if(held||reach_){_ca.set(0,-.045,-.06).applyQuaternion(q).add(at);hand(m,'R',caChestAt(m,_ca))}
  if(a.j===3)hand(m,'L',can?V(.17,-.16,.3):V(.2,-.3,.12));gasLook()}
