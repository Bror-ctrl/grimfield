// ---------- driving through things: fences, signs, lamp posts, bins ... fall over, stay down and stay open ----------
// What can fall is listed in knock.js. What has fallen is a short key (D + the thing, which way, how hard) in `downs`. It is saved and sent together
// with broken glass (reactions.js). How something lies is worked out from that key alone, so every PC, and a world loaded later, shows it the same way.
// The PC that drives the car decides what falls. Others see it a moment later, when the car they see gets there.
const DOWN_MAX=3000,KV=[5,9,13.5,19],okDown=k=>typeof k==='string'&&/^D[a-z]-?\d{1,5}_-?\d{1,5}z?:[0-9a-f][0-3]$/.test(k)&&knocks.has(k.slice(1,-3));
const allBroken=()=>[...broken,...downs.values()],kv=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),falling=[],gush=[];
knockSort();
SFX.snap=[{ref:8,max:100,echo:.35,len:.7},(q,t,e=.6)=>{nz(q,t,.7*e+.2,.05,1500,{to:500,q:.6});os(q,t,.5*e+.15,.11,210,{to:70,type:'triangle'});for(let i=0;i<4+e*5;i++){const a=t+.02+Math.random()*.2;nz(q,a,.16+Math.random()*.22,.03,rand(900,2600),{q:2.5})}}];
SFX.planks=[{ref:6,max:60,echo:.25,len:.8},(q,t,e=.6)=>{for(let i=0;i<5+e*4;i++){const a=t+Math.random()*.38,f=rand(190,420);os(q,a,.13+.14*Math.random(),.08,f,{to:f*.7,type:'triangle'});nz(q,a,.1,.025,rand(700,1700),{q:2})}}];
SFX.wirefall=[{ref:8,max:100,echo:.4,len:1.2},(q,t,e=.6)=>{os(q,t,.3,.16,140,{to:60});for(let i=0;i<22;i++){const a=t+Math.random()**1.6*.8;os(q,a,.035+.05*Math.random(),.05+Math.random()*.09,rand(1300,4300),{type:'triangle'})}nz(q,t,.28*e+.1,.5,3000,{to:1500,q:1.1})}];
SFX.clang=[{ref:9,max:120,echo:.5,len:1.2},(q,t,e=.6)=>{os(q,t,.5*e+.2,.18,130,{to:50});for(const[f,d]of[[311,.9],[743,.7],[1187,.5],[1930,.35]])os(q,t,(.06+.06*e)*(f<400?1.5:1),d*rand(.7,1.1),f*rand(.92,1.08),{type:'triangle'});nz(q,t,.45,.06,2100,{q:.7})}];
SFX.thunk=[{ref:5,max:60,echo:.2,len:.4},(q,t,e=.6)=>{os(q,t,.35+.2*e,.13,170,{to:70});nz(q,t,.3,.07,700,{q:.8});os(q,t+rand(.16,.24),.16,.09,150,{to:80})}];
const KSOUND={wood:['snap','planks'],wire:['wirefall','thunk'],metal:['clang','thunk'],soft:['thunk','thunk'],glass:['glass','clang']};
const KBITS={wood:[lin('#a58a62'),.13],wire:[lin('#9aa098'),.04],metal:[lin('#c9c6ba'),.05],soft:[lin('#8d7a5a'),.05],glass:[lin('#d5ecee'),.07]};

// ---- how a thing lies ----
// the corners of every body of it. A body moves as one: each plank by itself, or the whole thing
function bodies(S){const O=S.orig??=new Map(),L=[];for(const[G,R]of S.geos){if(!O.has(G))O.set(G,R.map(([v,w])=>({p:G.attributes.position.array.slice(v*3,w*3),n:G.attributes.normal.array.slice(v*4,w*4)})));
    R.forEach(([v,w],i)=>{const o=O.get(G)[i],q={G,v,p:o.p,n:o.n,o,S};if(S.K.how==='parts'||!L.length)L.push({parts:[q]});else L[0].parts.push(q)})}
  for(const m of S.late){m.at0??=[m.position.clone(),m.quaternion.clone()]}
  return L}
const groundAt=(x,z)=>Math.max(height(x,z),floorAt(x,z));
// is there room for it to fall that way: no wall, tree or rock. Cars, and what may be gone tomorrow, don't count
function roomTo(x,z,dx,dz,len,r){for(let t=.3;t<=len;t+=.3){const X=x+dx*t,Z=z+dz*t,g=height(X,Z);for(let i=gi(X-r);i<=gi(X+r);i++)for(let j=gi(Z-r);j<=gi(Z+r);j++)for(const o of grid[j*GN+i]){if(o.sm||o.built||o.y0>g+1.6||o.y1<g+.35||o.y1-o.y0<.3)continue;
      if((o.r?Math.hypot(X-o.x,Z-o.z)<r+o.r:Math.hypot(X-clamp(X,o.x0,o.x1),Z-clamp(Z,o.z0,o.z1))<r)&&!cars.some(c=>c.sol.includes(o)))return Math.max(0,t-.3)}}return len}
// where each body ends up: turned by q about c, and c moved to e. The lowest corner always rests on the ground
function lay(S){const[a,pw]=S.down,ang=a*Math.PI/8,D=kv(Math.sin(ang),0,Math.cos(ang)),V=KV[pw],how=S.K.how,B=bodies(S);
  B.forEach(b=>{const lo=kv(1e9,1e9,1e9),hi=kv(-1e9,-1e9,-1e9),N=new Map();let cnt=0;
    for(const{p,n}of b.parts)for(let i=0,j=0;i<p.length;i+=3,j+=4){for(const[k,v]of[['x',p[i]],['y',p[i+1]],['z',p[i+2]]]){if(v<lo[k])lo[k]=v;if(v>hi[k])hi[k]=v}
      const k=(n[j]>>4)+','+(n[j+1]>>4)+','+(n[j+2]>>4);if(N.size<40&&!N.has(k))N.set(k,kv(n[j]/127,n[j+1]/127,n[j+2]/127).normalize());cnt++}
    const c=b.c=lo.clone().add(hi).multiplyScalar(.5),H=hi.y-lo.y,h=(i,j=0)=>hash(c.x*3.1+i*7.7,c.z*2.3+c.y*5.9+j);if(how==='fall')c.y=lo.y;b.h=h(1);
    const pts=[],seen=new Set();for(const{p}of b.parts)for(let q=0;q<p.length;q+=3){const k=Math.round(p[q]*50)+','+Math.round(p[q+1]*50)+','+Math.round(p[q+2]*50);if(!seen.has(k)){seen.add(k);pts.push(kv(p[q]-c.x,p[q+1]-c.y,p[q+2]-c.z))}}
    if(pts.length>160){const n=pts.length/160;for(let i=0;i<160;i++)pts[i]=pts[i*n|0];pts.length=160}
    const thick=n=>{let l=1e9,g=-1e9;for(const v of pts){const d=v.dot(n);if(d<l)l=d;if(d>g)g=d}return g-l};
    // the side it comes to lie on: the flat one, and away from the car
    let f=null,best=-1e9;for(const n0 of N.values()){const top=how==='fly'&&n0.y>.9;if(how!=='parts'&&!top&&Math.abs(n0.y)>.3)continue;const n=how==='parts'?n0.clone():top?kv(0,1,0):kv(n0.x,0,n0.z).normalize();
      if(how==='parts'&&n.dot(D)-n.y*.5<0)n.negate();let s=how==='parts'?n.dot(D)*.08-thick(n)*3:(top?.45:n.dot(D))-1.25*thick(n);      // a table ends up on its top, a bin on its side
      if(how==='fall'&&roomTo(c.x,c.z,n.x,n.z,H*.97,.25)<H*.95)s-=1.5;if(how==='fall'&&n.dot(D)<-.4)s-=1.5;if(s>best){best=s;f=n}}
    f??=D.clone();b.f=f;
    // nothing may pass through the car. So a piece is either pushed down and driven over (under), thrown faster than the car comes (ahead), or so high up that it comes down behind (drop)
    b.way=how==='fly'?'ahead':how==='fall'?'fall':c.y-S.y>1.7?'drop':h(2)<.5||H>1.2?'under':'ahead';
    b.T=how==='fall'?.75:b.way==='ahead'?(how==='fly'?.32+.15*h(5)+V*.01:.34+.22*h(5)+V*.012):b.way==='drop'?clamp(11/V,.75,1.3):.5;
    let d=how==='fall'?.12+V*.018:b.way==='ahead'?V*b.T*((how==='fly'?1.35:1.12)+.25*h(8)):b.way==='drop'?.3+h(8):Math.min(H,1)*.5+.1+.7*h(8),side=how==='parts'?(h(3)-.5)*(b.way==='ahead'?.7:1.2):0,dir=how==='fall'?f.clone():kv(Math.sin(ang+side),0,Math.cos(ang+side));
    if(how==='fly')d=Math.max(d,(1.05+Math.max(hi.x-lo.x,hi.z-lo.z,H*.8)/2)/.43);if(how!=='fall')d=Math.min(d,Math.max(0,roomTo(c.x,c.z,dir.x,dir.z,d+.5,.3)-.5));
    const e=b.e=c.clone().addScaledVector(dir,d),mid=how==='fall'?e.clone().addScaledVector(f,H/2):e,gx=(height(mid.x+.6,mid.z)-height(mid.x-.6,mid.z))/1.2,gz=(height(mid.x,mid.z+.6)-height(mid.x,mid.z-.6))/1.2,up=b.up=kv(-gx,1,-gz).normalize();
    const R=new THREE.Quaternion().setFromUnitVectors(f,up.clone().negate()),yaw=new THREE.Quaternion().setFromAxisAngle(up,how==='fall'?(h(4)-.5)*.12:(h(4)-.5)*(how==='fly'?1.6:1.1)),ax=kv(f.z,0,-f.x);if(ax.lengthSq()<.01)ax.set(1,0,0);ax.normalize();
    b.ax=ax;b.pts=pts;
    // a little further or less far over, whichever lies lowest: a signpost rests on its foot and on the edge of the sign
    let low=1e9;const t=kv();for(let i=how==='parts'?0:-5;i<=(how==='parts'?0:5);i++){const q=new THREE.Quaternion().setFromAxisAngle(ax,i*.045).premultiply(yaw.clone()).multiply(R);let m=1e9,s=0;for(const v of pts){const y=t.copy(v).applyQuaternion(q).dot(up);if(y<m)m=y;s+=y}s=s/pts.length-m;if(s<low-1e-4){low=s;b.q=q}}
    b.sit=rest(b,b.q,e.x,e.z);b.g0=groundAt(c.x,c.z);b.g1=groundAt(e.x,e.z);b.gx=gx;b.gz=gz;b.fix=b.sit-skim(b,b.q,1);b.turns=b.way==='ahead'?Math.round(h(6)*V*.085):0;b.hop=b.way==='ahead'?.1+V*(.02+.035*h(7)):0});
  return B}
const _t=kv(),_n=kv();
function rest(b,q,x,z){let y=-1e9;for(const v of b.pts){_t.copy(v).applyQuaternion(q);const g=groundAt(x+_t.x,z+_t.z)-_t.y;if(g>y)y=g}return y+.004}
// the same while it moves, with the ground taken as a slope: looking up the ground under every corner in every frame is slow
function skim(b,q,u){let y=-1e9;for(const v of b.pts){_t.copy(v).applyQuaternion(q);const g=_t.x*b.gx+_t.z*b.gz-_t.y;if(g>y)y=g}return y+lerp(b.g0,b.g1,u)+.004+(b.fix||0)*u}
// what lies on the ground no longer moves in the wind, and does again when it stands
function stillAir(G,v,o,still){if(!G.flaps||!!o.still===still)return;const C=G.attributes.color,c=C.array,n=o.p.length/3;if(still){o.air=[];for(let i=0;i<n;i++){const j=(v+i)*4+3;o.air.push(c[j]);c[j]=C.isFloat16BufferAttribute?15360:1}}else for(let i=0;i<n;i++)c[(v+i)*4+3]=o.air[i];o.still=still;sendPart(G,C,v*4,n*4)}
function place1(b,q,x,y,z){for(const o of b.parts){const A=o.G.attributes,P=A.position,N=A.normal,p=P.array,n=N.array,cnt=o.p.length/3;
    for(let i=0;i<cnt;i++){_t.set(o.p[i*3]-b.c.x,o.p[i*3+1]-b.c.y,o.p[i*3+2]-b.c.z).applyQuaternion(q);const a=(o.v+i)*3,c=(o.v+i)*4;p[a]=_t.x+x;p[a+1]=_t.y+y;p[a+2]=_t.z+z;_n.set(o.n[i*4],o.n[i*4+1],o.n[i*4+2]).applyQuaternion(q);n[c]=Math.round(_n.x);n[c+1]=Math.round(_n.y);n[c+2]=Math.round(_n.z)}
    sendPart(o.G,P,o.v*3,cnt*3);sendPart(o.G,N,o.v*4,cnt*4);stillAir(o.G,o.v,o.o,!!o.S.down);if(!o.G.roomy){o.G.roomy=true;o.G.boundingSphere.radius+=7}}}
// only the corners that moved go to the graphics card
function sendPart(G,A,at,n){const r=A.updateRange;if(r.count===-1){r.offset=at;r.count=n}else{const e=Math.max(r.offset+r.count,at+n);r.offset=Math.min(r.offset,at);r.count=e-r.offset}A.needsUpdate=true}
function placeSigns(S,b,q,x,y,z){for(const m of S.late){const[p,r]=m.at0??=[m.position.clone(),m.quaternion.clone()];m.position.copy(p).sub(b.c).applyQuaternion(q);m.position.x+=x;m.position.y+=y;m.position.z+=z;m.quaternion.copy(q).multiply(r);m.updateMatrix();m.updateMatrixWorld(true)}}
function lieDown(S){const B=lay(S);for(const b of B)place1(b,b.q,b.e.x,b.sit,b.e.z);if(B[0])placeSigns(S,B[0],B[0].q,B[0].e.x,B[0].sit,B[0].e.z);
  else if(S.late.length){const[a]=S.down,A=a*Math.PI/8,q=new THREE.Quaternion().setFromAxisAngle(kv(Math.cos(A),0,-Math.sin(A)),1.55);for(const m of S.late){m.at0??=[m.position.clone(),m.quaternion.clone()];m.quaternion.copy(q).multiply(m.at0[1]);m.position.y=groundAt(S.x,S.z)+.06;m.updateMatrix();m.updateMatrixWorld(true)}}}
function standUp(S){S.down=null;downs.delete(S.k);const i=falling.findIndex(f=>f.S===S);if(i>=0)falling.splice(i,1);for(const o of S.sol)o.off=false;walkable(S,false);if(!S.orig)return;
  const q=new THREE.Quaternion();for(const b of bodies(S)){b.c=kv();place1(b,q,0,0,0)}for(const m of S.late){m.position.copy(m.at0[0]);m.quaternion.copy(m.at0[1]);m.updateMatrix();m.updateMatrixWorld(true)}}

// ---- the moment it falls ----
const qI=new THREE.Quaternion(),_q1=new THREE.Quaternion(),_q2=new THREE.Quaternion(),BOUNCE=.3;
function animate(F,now){const t=(now-F.t0)/1000,V=F.V;if(t<0)return false;if(!F.B){F.B=lay(F.S);landNoise(F,0)}let done=true;
  F.B.forEach((b,i)=>{if(b.done)return;let x,y,z;
    if(F.S.K.how==='fall'){      // the bumper pushes it at knee height: the further the car gets, the flatter it lies
      const a=Math.atan(V*t/.55)/(Math.PI/2),k=clamp(t/b.T,0,1),w=k<1?0:Math.sin(Math.min(1,(t-b.T)/BOUNCE)*Math.PI)*.035,u=lerp(a,1,k*k*(3-2*k))-w;_q1.copy(qI).slerp(b.q,u);x=lerp(b.c.x,b.e.x,u);z=lerp(b.c.z,b.e.z,u);y=skim(b,_q1,u);if(k===1&&!b.hit){b.hit=1;if(!i)landNoise(F,1)}
      if(t>b.T+BOUNCE){b.done=1;_q1.copy(b.q);x=b.e.x;y=b.sit;z=b.e.z}}
    else{const u=clamp(t/b.T,0,1),w=b.way,o=w==='under'?lerp(Math.atan(V*t/.3)/(Math.PI/2),1,u*u*(3-2*u)):w==='drop'?u**3:u;_q1.copy(qI).slerp(b.q,w==='ahead'?Math.min(1,u*1.15):o);if(b.turns&&u<1)_q1.premultiply(_q2.setFromAxisAngle(b.ax,b.turns*6.28319*u));x=lerp(b.c.x,b.e.x,o);z=lerp(b.c.z,b.e.z,o);
      const s=skim(b,_q1,o),q=(t-b.T)/BOUNCE;y=u<1?Math.max(s,lerp(b.c.y,b.sit,w==='ahead'?u*u:o)+b.hop*4*u*(1-u)):s+Math.sin(clamp(q,0,1)*Math.PI)*(b.hop*.14+(w==='drop'?.05:0));
      if(u===1&&!b.hit){b.hit=1;if(!F.land){F.land=1;landNoise(F,1)}const c=KBITS[F.S.K.of];if(b.parts[0].p.length>40&&i<6)bit(x,y+.05,z,rand(-.7,.7),rand(.3,1.1),rand(-.7,.7),.07,.4,cDust)}
      if(q>=1){b.done=1;y=b.sit}}
    place1(b,_q1,x,y,z);if(!i)placeSigns(F.S,b,_q1,x,y,z);if(!b.done)done=false});
  if(done)F.S.B=null;return done}
function landNoise(F,n){const S=F.S,e=clamp(F.V/18,.25,1),d=Math.hypot(S.x-cam.position.x,S.z-cam.position.z);if(d>130)return;const now=performance.now(),s=KSOUND[S.K.of][n],k=s+n;
  if(now-(landNoise[k]||0)>(n?140:70)){landNoise[k]=now;sfx(s,S.x,S.y+.5,S.z,{e})}if(n||d>70)return;
  const[c,l]=KBITS[S.K.of],a=S.down[0]*Math.PI/8,sx=Math.sin(a),sz=Math.cos(a);for(let i=0;i<7;i++)bit(S.x+rand(-.4,.4),S.y+rand(.2,1),S.z+rand(-.4,.4),sx*F.V*rand(.1,.5)+rand(-1.5,1.5),rand(.8,3.4),sz*F.V*rand(.1,.5)+rand(-1.5,1.5),rand(.3,1)*l,rand(.4,.9),c);
  for(let i=0;i<4;i++)bit(S.x+rand(-.5,.5),S.y+.1,S.z+rand(-.5,.5),rand(-1,1)+sx,rand(.4,1.4),rand(-1,1)+sz,rand(.05,.12),.6,cDust);
  if(S.kind==='l')for(let i=0;i<12;i++)bit(S.x,S.y+.3,S.z,rand(-3,3),rand(.5,3),rand(-3,3),.035,.5,cSparkBit)}

// ---- where the dead can walk: bakeBlock() again, for the few metres around it ----
function shuts(o,i,j){const g=o.r?height(o.x,o.z):0;if(o.y0>g+1.6||o.y1<g+.35)return false;const x=i+.5,z=j+.5;return(o.r?Math.hypot(x-clamp(x,o.x-o.r,o.x+o.r),z-clamp(z,o.z-o.r,o.z+o.r)):Math.hypot(x-clamp(x,o.x0,o.x1),z-clamp(z,o.z0,o.z1)))<.33}
function walkable(S,open){for(const o of S.sol){if(!o.baked)continue;const a=o.r?o.x-o.r:o.x0,b=o.r?o.x+o.r:o.x1,c=o.r?o.z-o.r:o.z0,d=o.r?o.z+o.r:o.z1;
  for(let i=Math.floor(a-.33);i<=b+.33;i++)for(let j=Math.floor(c-.33);j<=d+.33;j++){if(Math.abs(i+.5)>=HALF||Math.abs(j+.5)>=HALF||!shuts(o,i,j))continue;const n=(j+HALF)*HALF*2+i+HALF;if(!open){block[n]=1;continue}
    if(i<-220&&j<0&&deepWater(i+.5,j+.5))continue;let shut=false;for(let u=gi(i-.5);u<=gi(i+1.5)&&!shut;u++)for(let v=gi(j-.5);v<=gi(j+1.5)&&!shut;v++)for(const q of grid[v*GN+u])if(q.baked&&!q.sm?.down&&shuts(q,i,j)){shut=true;break}
    if(!shut)block[n]=0}}}

// ---- felling, here and on the other PCs ----
const downKey=(S,ang,v)=>'D'+S.k+':'+(Math.round(ang/(Math.PI/8))+32&15).toString(16)+(v<7?0:v<11?1:v<16?2:3);
function take1(k,wait){const S=knocks.get(k.slice(1,-3));if(!S||S.down)return null;if(downs.size>=DOWN_MAX)standUp(knocks.get(downs.keys().next().value));
  S.down=[parseInt(k.at(-2),16),+k.at(-1)];downs.set(S.k,k);for(const o of S.sol)o.off=true;walkable(S,true);
  if(wait>=0)falling.push({S,V:KV[S.down[1]],t0:performance.now()+wait});else if(S.geos.size||S.late.length)knockDue.add(S);return S}
function gone2(S,wait){if(S.kind==='h')gush.push({x:S.x,y:S.y,z:S.z,t:-wait/1000,n:0})}
// this PC felled them
function knockDown(L,ang,v){const keys=[],all=new Set();for(const S of L){all.add(S);for(const w of S.with)all.add(w)}for(const S of all){if(S.down)continue;const k=downKey(S,ang,v);if(take1(k,0)){keys.push(k);gone2(S,0);if(S.kind==='l')for(const q of streetLamps)if(Math.hypot(q.x-S.x,q.z-S.z)<2.2)smash(q.k,net.id)}}
  if(!keys.length)return;const S=L[0];if(net.host)noise(S.x,S.z,S.K.of==='soft'?10:26,net.id);net.event({k:'dwn',l:keys})}
function knockTake(e,from){if(!Array.isArray(e.l))return;const L=e.l.slice(0,60).filter(okDown),got=[];for(const k of L){const S=take1(k,130);if(S){got.push(k);gone2(S,130)}}
  if(net.host&&got.length){const S=knocks.get(got[0].slice(1,-3));noise(S.x,S.z,S.K.of==='soft'?10:26,from);net.event({k:'dwn',l:got})}}
// a saved world, or the host's list when one joins
function downLoad(L){const want=new Map(L.map(k=>[k.slice(1,-3),k]));for(const[k,v]of[...downs])if(want.get(k)!==v)standUp(knocks.get(k));for(const[k,v]of want)if(!downs.has(k))take1(v,-1)}
{const ev=net.on.event;net.on.event=(from,e)=>{if(e?.k==='dwn'){if(mode!=='menu')knockTake(e,from);return}ev(from,e)}}

// ---- the car ----
const touches=(S,x,z,r)=>S.sol.length?S.sol.some(o=>o.r?Math.hypot(x-o.x,z-o.z)<r+o.r:Math.hypot(x-clamp(x,o.x0,o.x1),z-clamp(z,o.z0,o.z1))<r):Math.hypot(x-S.x,z-S.z)<r+S.soft;
// before the walls push it back: whatever is light enough gives way, and takes some of the speed
function knockCar(c,I,dt){const K=c.K,s=Math.sin(c.yaw),k=Math.cos(c.yaw),truck=K.half>2.5,now=performance.now();let v=Math.hypot(c.vx,c.vz);if(v<.05&&!I.th)return;let L=null;
  for(const S of knocksNear(c.x,c.z,K.half+.5)){if(S.down||Math.abs(S.y-height(c.x,c.z))>2.2||!K.rings.some(t=>touches(S,c.x+s*t,c.z+k*t,K.W/2+.05)))continue;
    const lz=(S.x-c.x)*s+(S.z-c.z)*k,vf=c.vx*s+c.vz*k,min=S.K.min*(truck?.65:1);let hit=v;
    if(v<min){      // leaning on it with the engine: light things give way after a moment
      if(S.K.e>26&&!truck||S.K.e>60||!I.th||I.th*lz<0){continue}if(now-(S.lean||0)>200)S.press=0;S.lean=now;S.press=(S.press||0)+dt;if(S.press<.55)continue;hit=3}
    else if(vf*lz<-K.half*.6*v)continue;      // it is behind us
    const loss=S.K.e*(truck?.33:1),m=v>.1?Math.max(.4,Math.sqrt(Math.max(0,1-loss/(v*v)))):1;c.vx*=m;c.vz*=m;const was=v;v*=m;
    c.hp=Math.max(0,c.hp-S.K.e*(truck?.015:.04));c.dive-=Math.sign(lz)*Math.min(.05,S.K.e*.0012*(truck?.5:1)+.006);if(me.car===c.i)me.jolt=Math.min(1,(me.jolt||0)+S.K.e*.008*(truck?.6:1)*clamp(was/10,.3,1)+.05);
    if(S.K.e>10&&was>5&&now-(c.kd||0)>300){c.kd=now;const lx=(S.x-c.x)*k-(S.z-c.z)*s;ramDent(c,lx,lz,S.K.e>40,was);sfx('bump',S.x,S.y+.6,S.z)}
    // away from the car, and out to the side it was hit on
    const lx=(S.x-c.x)*k-(S.z-c.z)*s,dir=Math.atan2(c.vx||s*(I.th||1),c.vz||k*(I.th||1)),to=S.K.how==='fly'?Math.sign(lx||1)*.5:clamp(lx/(K.W/2),-1,1)*.12;      // what is thrown goes off to the side, clear of the road ahead
    knockDown([S],dir+to*(Math.sign(lz)||1),hit)}}
// a grenade does the same to light things close by
{const boom=explode;explode=o=>{boom(o);if(net.host&&o.y-height(o.x,o.z)<2)for(const S of knocksNear(o.x,o.z,4.5)){const d=Math.hypot(S.x-o.x,S.z-o.z);if(!S.down&&S.K.e<=26&&d<4.2)knockDown([S],Math.atan2(S.x-o.x,S.z-o.z),15-d*2.5)}}}
// fences players put up: the host knows how much they can take
function ramBuilt(c){const v=Math.hypot(c.vx,c.vz);if(v<4||(c.rb||0)>performance.now())return;const s=Math.sin(c.yaw),k=Math.cos(c.yaw);for(const b of builds.values()){if(!BUILD[b.k].thin||!b.sol||b.sol.off||Math.hypot(b.x-c.x,b.z-c.z)>c.K.half+2)continue;
    if(!c.K.rings.some(t=>{const x=c.x+s*t,z=c.z+k*t;return Math.hypot(x-clamp(x,b.sol.x0,b.sol.x1),z-clamp(z,b.sol.z0,b.sol.z1))<c.K.W/2+.08}))continue;
    c.rb=performance.now()+120;const e={k:'ramb',i:b.id,v:r1(v)},m=c.K.half>2.5?.9:.72;if(v>6||c.K.half>2.5){b.sol.off=true;setTimeout(()=>{if(builds.has(b.id))b.sol.off=false},900);c.vx*=m;c.vz*=m;me.jolt=.5;sfx('wirefall',b.x,b.y+.6,b.z)}net.host?hostRam(e):net.event(e);return}}
function hostRam(e){const b=builds.get(e.i);if(b&&BUILD[b.k].thin)buildHit(b,clamp(F(e.v),0,22)>=6?999:40)}
{const ev=net.on.event;net.on.event=(from,e)=>{if(e?.k==='ramb'){const c=cars.find(c=>c.seats[0]===from),b=builds.get(e.i);if(net.host&&c&&b&&Math.hypot(c.x-b.x,c.z-b.z)<14)hostRam(e);return}ev(from,e)}}

// ---- every frame ----
function smashTick(dt){const now=performance.now();if(knockDue.size){for(const S of knockDue){knockDue.delete(S);if(S.down&&!falling.some(f=>f.S===S))lieDown(S);if(performance.now()-now>5)break}}
  for(let i=falling.length;i--;)if(animate(falling[i],now))falling.splice(i,1);
  for(let i=gush.length;i--;){const w=gush[i];w.t+=dt;if(w.t>16){gush.splice(i,1);continue}if(w.t<0||Math.hypot(w.x-cam.position.x,w.z-cam.position.z)>90)continue;const k=Math.min(1,(16-w.t)/4);w.n+=dt*70*k;while(w.n>1){w.n--;bit(w.x,w.y+.1,w.z,rand(-.8,.8),rand(6.5,8.5)*Math.sqrt(k),rand(-.8,.8),rand(.05,.11),1.5,cWater)}if((w.s=(w.s||0)-dt)<0){w.s=.35;sfx('splash',w.x,w.y+.5,w.z,{v:.5})}}
  if(me.jolt>0)me.jolt=Math.max(0,me.jolt-dt*3.2)}
function joltCam(){const j=(me.jolt||0)**1.5;if(j<.005)return;const t=performance.now()/1000;cam.position.y+=Math.sin(t*71)*.05*j;cam.rotation.z+=Math.sin(t*53)*.018*j;cam.rotation.x+=Math.sin(t*67+1)*.014*j}
