// ---------- cars that show what they have been through: dents, bare metal, loose bumpers, cracked glass, bullet holes, smoke and fire ----------
// c.dm holds fourteen places with two bits each, 0 (whole) to 3 (wrecked): front left, middle, right; back left, middle, right; then four along the left side,
// front to back, and four along the right. Above them two bits say where the windscreen is cracked (right, middle, left). +x is left.
// The PC that keeps the car's condition (driver, or host without a driver) changes it, and it travels and is saved with the rest of the car.
// Windows and headlights are in `broken` (reactions.js). Everything you see is worked out from those numbers, so all PCs show the same car.
const dentAt=(c,z)=>c.dm>>z*2&3,withDent=(dm,z,v)=>dm&~(3<<z*2)|v<<z*2,crackAt=c=>c.dm>>28&3;
const lampGone=(c,s)=>broken.has('f'+c.i+'.'+s),carGlassGone=c=>{for(let j=0;j<12;j++)if(broken.has('c'+c.i+'.'+j))return true;return lampGone(c,0)||lampGone(c,1)};
const carWorn=c=>c.dm>0||carGlassGone(c);
const ownsCar=c=>drives(c)||net.host&&(!c.seats[0]||npcD(c));
// the middle of each place, and which way it faces
const dentSides=K=>K.half>2.5?[2.5,1.6,-.4,-2]:[1.5,.25,-.75,-1.7],spotCache=new Map();
function dentSpots(c){const K=c.K,w=K.W/2,x=w*.7;if(!spotCache.has(K))spotCache.set(K,[...[x,0,-x].map(v=>[v,K.half,0,1]),...[x,0,-x].map(v=>[v,-K.half,0,-1]),...[1,-1].flatMap(s=>dentSides(K).map(z=>[s*w,z,s,0]))]);return spotCache.get(K)}
// the one place a blow at [lx,lz] on the car lands on. dir: which way the thing it hit lies, if that is known
function dentZone(c,lx,lz,dir){let b=0,bd=1e9;dentSpots(c).forEach(([x,z,nx,nz],i)=>{const d=Math.hypot(x-lx,z-lz)+(dir?(1-(nx*dir[0]+nz*dir[1]))*.8:0);if(d<bd){bd=d;b=i}});return b}
// a crash can reach several places: those near the contact, facing it, that really have something solid in front of them. A pole dents one, a wall the whole front
function crashZones(c,lx,lz,dir){const s=Math.sin(c.yaw),k=Math.cos(c.yaw),q={},L=[];carFree(c.i,()=>dentSpots(c).forEach(([x,z,nx,nz],i)=>{if(Math.hypot(x-lx,z-lz)>.95||nx*dir[0]+nz*dir[1]<.5)return;const u=x+nx*.05,v=z+nz*.05,X=q.x=c.x+k*u+s*v,Z=q.z=c.z-s*u+k*v;push(q,.24,floorAt(X,Z));if(Math.hypot(q.x-X,q.z-Z)>.01)L.push(i)}));return L.length?L:[dentZone(c,lx,lz,dir)]}
// harder blows go straight to a deeper dent, lighter ones add up to `cap` at most
function dent(c,Z,want,cap){if(!ownsCar(c))return;let dm=c.dm;for(const z of Z){const v=dentAt(c,z);dm=withDent(dm,z,Math.max(v,want>v?want:Math.min(cap,v+1)))}putDm(c,dm)}
function putDm(c,dm){if(dm===c.dm)return;c.dm=dm;if(!drives(c))carsT=Math.min(carsT,performance.now()+300)}
// the windows: doors in seat order, then the windscreen, and for a car the back window and the two small ones behind
const breakPane=(c,j)=>smash('c'+c.i+'.'+j,net.id),lampOf=(c,z)=>{if((z===0||z===2)&&dentAt(c,z)>1)smash('f'+c.i+'.'+(z?0:1),net.id)};
function sidePane(c,lx,lz){const r=lx>0?0:1;return c.K.half>2.5?(lz>1.1?r:-1):Math.abs(lz)>1.25?-1:lz>-.35?r:r+2}
// something lands on the windscreen: it cracks there, and breaks the second time
function hitScreen(c,lx){const j=c.m.doors.length;if(broken.has('c'+c.i+'.'+j))return;if(crackAt(c)){putDm(c,c.dm&~(3<<28));breakPane(c,j)}else putDm(c,c.dm|(lx<-.25?1:lx>.25?3:2)<<28)}
const blow=v=>v<6?[1,1]:v<11?[2,3]:[3,3];
function crashDent(c,v,at){const[lx,lz,...dir]=at,Z=crashZones(c,lx,lz,dir);dent(c,Z,...blow(v));
  for(const z of Z){lampOf(c,z);if(z>5&&v>7){const j=sidePane(c,lx,lz);if(j>=0)breakPane(c,j)}}
  // what was hit, if that was a parked car, is dented too
  const s=Math.sin(c.yaw),k=Math.cos(c.yaw),x=c.x+k*lx+s*lz,z=c.z-s*lx+k*lz;
  for(const o of cars){if(o===c||o.seats[0]||Math.hypot(o.x-x,o.z-z)>o.K.half+.6)continue;const q=carNear(o,x,z);if(Math.hypot(q.x-x,q.z-z)<.6)askCar({k:'cardent',c:o.i,x:r1(q.lx),z:r1(q.lz),v:r1(Math.min(v,20))})}}
function hostDent(c,e,P){if(c.seats[0]||Math.hypot(P.x-c.x,P.z-c.z)>12)return;const v=clamp(F(e.v),0,20);if(v<3.5)return;const Z=dentZone(c,clamp(F(e.x),-c.K.W/2,c.K.W/2),clamp(F(e.z),-c.K.half,c.K.half));dent(c,[Z],...blow(v));lampOf(c,Z);c.hp=Math.max(0,c.hp-(v-3)*1.2);carsT=0}
// the dead: fists leave shallow dents and sooner or later the window or lamp in front of them, a brute goes all the way
function beatDent(c,lx,lz,e){if(Math.random()>.28+.5*e)return;const z=dentZone(c,lx,lz),had=dentAt(c,z);dent(c,[z],1,e>.9?3:2);
  if(had&&Math.random()<.35+.4*e){if(z>5){const j=sidePane(c,lx,lz);if(j>=0)breakPane(c,j)}else lampOf(c,z)}}
function ramDent(c,lx,lz,big,v){const z=dentZone(c,clamp(lx,-.8,.8),Math.sign(lz)*c.K.half);if(Math.random()<(big?.9:.2+v*.012)){dent(c,[z],1,big?3:2);lampOf(c,z)}
  if(lz>0&&v>11&&Math.random()<(big?.6:.14))hitScreen(c,lx)}      // thrown over the bonnet
// each repair of the engine beats out the worst dents as well. At 100% the windows, lamps and bumpers are new
function mendDents(c){const top=Math.ceil((100-c.hp)/25);for(let z=0;z<14;z++)c.dm=withDent(c.dm,z,Math.min(top,dentAt(c,z)));if(c.hp<100)return;c.dm=0;
  if(carGlassGone(c)){for(const k of[...broken])if(k.startsWith('c'+c.i+'.')||k.startsWith('f'+c.i+'.'))broken.delete(k);reactVer++;net.event({k:'brkl',l:allBroken()})}}
const DENT_TELL='Repairs take out dents too. At 100% it gets new windows and lamps';

// ---------- the shape ----------
const DENTD={front:[0,.055,.14,.25],side:[0,.03,.065,.1],back:[0,.04,.09,.15]},st01=(a,b,v)=>smooth(clamp((v-a)/(b-a),0,1));
// how far a point of the body has moved, and how badly the metal is scraped there. Parts that touch move together, because it only depends on the place
function dentField(c){const K=c.K,T=K.half>2.5,W=K.W/2,h=K.half,L=Array.from({length:14},(_,z)=>dentAt(c,z)),tf=T?.62:1,q=c.i*1.7,belt=T?1.5:.93,z0=h-.52;
  const f=L.slice(0,3).map(v=>DENTD.front[v]*tf),s=L.slice(6).map(v=>DENTD.side[v]),b=L.slice(3,6).map(v=>DENTD.back[v]*(T?.7:1));
  const zs=dentSides(K),Lg=s.slice(0,4),Rg=s.slice(4),anyF=f.some(Boolean),anyB=b.some(Boolean),anyS=[Lg.some(Boolean),Rg.some(Boolean)];
  // a side dent is deepest in the middle of its place and gone before it reaches the middle of the next. Over a wheel only the metal above it gives way
  const along=(S,z)=>{let v=0;for(let i=0;i<4;i++)if(S[i]){const g=z>zs[i]?(i?zs[i-1]-zs[i]:.9):i<3?zs[i]-zs[i+1]:.9;v=Math.max(v,S[i]*st01(Math.min(1.1,g),.25*Math.min(1.1,g),Math.abs(z-zs[i])))}return v};
  const clearW=(y,z)=>{let v=1;for(const w of K.wz)v=Math.min(v,Math.max(st01(K.rr+.08,K.rr+.26,Math.abs(z-w)),st01(K.rr*2+.02,K.rr*2+.12,y)));return v};
  return(x,y,z,o)=>{const l=st01(.1,.5,x),r=st01(.1,.5,-x),F=anyF?f[0]*l+f[2]*r+f[1]*(1-l-r):0,B=anyB?b[0]*l+b[2]*r+b[1]*(1-l-r):0,n=Math.sin(x*6.1+q)*Math.sin(y*8.3+q*2)+Math.sin(z*7.7+x*4.2+q*3)*.8,n2=Math.sin(x*15.3+z*11+q)*Math.sin(y*17+z*13.1);let dx=0,dy=0,dz=0,w=0;
    if(F&&z>h-1.5){const a=st01(z0,h-.05,z);dz-=F*a*(1+.22*n);dx-=Math.sign(x)*Math.abs(x)/W*F*a*.35;dy-=F*a*.12*n;
      // the bonnet folds up in the middle
      const len=.45+.85*Math.min(1,F/.25/tf),u=clamp((z-(h-.04-len))/len,0,1),up=st01(T?1.42:.78,T?1.5:.86,y)*(1-Math.min(1,Math.abs(x/W))**4);dy+=F*Math.sin(u*Math.PI)**2*(.62+.3*n+.16*n2)*up;w=Math.max(w,F/.25/tf*Math.max(a,up*Math.sin(u*Math.PI)*.8))}
    if(B&&z<-h+1&&y<belt+.1){const a=st01(-h+.62,-h+.05,z);dz+=B*a*(1+.2*n);dy+=B*a*.25*n;dx-=Math.sign(x)*B*a*.25;w=Math.max(w,a*B/.15)}
    const S=anyS[x>0?0:1]&&Math.abs(x)>W*.7&&y<belt?along(x>0?Lg:Rg,z):0;if(S){const a=st01(W*.72,W*.9,Math.abs(x))*st01(belt,belt-.24,y)*st01(.3,.5,y)*clearW(y,z);dx-=Math.sign(x)*S*a*(.75+.4*n+.14*n2);dy+=S*a*.18*n2;w=Math.max(w,a*S/.1)}
    o[0]=dx;o[1]=dy;o[2]=dz;o[3]=w;return o}}
const _df=[0,0,0,0];
// the triangles of a part, the big ones cut up where the metal bends. Two neighbours cut a shared edge at the same place
const _ff=[0,0,0,0];
function*fineGeo(g,D){const P=g.attributes.position.array,N=g.attributes.normal?.array,C=g.attributes.color.array,p=[],n=[],col=[],M=.25*.25,bends=(x,y,z)=>{D(x,y,z,_ff);return Math.abs(_ff[0])+Math.abs(_ff[1])+Math.abs(_ff[2])>.006};
  const cut=(a,i,k)=>{const d=(u,v)=>(a[u]-a[v])**2+(a[u+1]-a[v+1])**2+(a[u+2]-a[v+2])**2,A=d(0,3),B=d(3,6),E=d(6,0),m=Math.max(A,B,E);
    let on=m>=M&&k<13;if(on&&m<.6){const w=(u,v,t)=>bends(a[0]*u+a[3]*v+a[6]*t,a[1]*u+a[4]*v+a[7]*t,a[2]*u+a[5]*v+a[8]*t);on=w(1,0,0)||w(0,1,0)||w(0,0,1)||w(.5,.5,0)||w(0,.5,.5)||w(.5,0,.5)}
    if(!on){for(let t=0;t<9;t++){p.push(a[t]);n.push(N?N[i+t]:0);col.push(C[i+t])}return}
    const r=m===A?a:m===B?[a[3],a[4],a[5],a[6],a[7],a[8],a[0],a[1],a[2]]:[a[6],a[7],a[8],a[0],a[1],a[2],a[3],a[4],a[5]],q=[(r[0]+r[3])/2,(r[1]+r[4])/2,(r[2]+r[5])/2];
    cut([r[0],r[1],r[2],...q,r[6],r[7],r[8]],i,k+1);cut([...q,r[3],r[4],r[5],r[6],r[7],r[8]],i,k+1)};
  for(let i=0;i<P.length;i+=9){if(i%360===351)yield;cut(Array.from(P.subarray(i,i+9)),i,0)}
  return{p,n,c:col}}
const METAL=lin('#77746e'),RUST=lin('#54341f'),SOOT=lin('#0e0d0c'),DARK=lin('#161513');
function*bendMesh(c,m,D,burnt){const g0=m.whole??=m.geometry;const was=m.geometry,put=g=>{if(was!==g0)was.dispose();m.geometry=g};if(!c.dm&&!burnt&&!lampGone(c,0)&&!lampGone(c,1)){put(g0);return}
  const f=yield*fineGeo(g0,D),p=new Float32Array(f.p),n=new Float32Array(f.n),k=new Float32Array(f.c),K=c.K,T=K.half>2.5,W=K.W/2,lamp=m.material!==CMAT,mir=T?W+.04:W*.9+.035,my=T?1.5:.94;
  for(let i=0;i<p.length;i+=9){if(i%900===891)yield;let w=0,moved=false;const x=(f.p[i]+f.p[i+3]+f.p[i+6])/3,y=(f.p[i+1]+f.p[i+4]+f.p[i+7])/3,z=(f.p[i+2]+f.p[i+5]+f.p[i+8])/3,side=x>0?7:11;
    // a mirror on a badly hit side is torn off
    if(m.door&&Math.abs(x)>mir&&y>my&&z>.4&&dentAt(c,side)>1){for(let j=0;j<9;j+=3){p[i+j]=Math.sign(x)*(mir-.03);p[i+j+1]=y;p[i+j+2]=z}continue}
    for(let j=0;j<9;j+=3){const o=D(f.p[i+j],f.p[i+j+1],f.p[i+j+2],_df);if(o[0]||o[1]||o[2]){p[i+j]+=o[0];p[i+j+1]+=o[1];p[i+j+2]+=o[2];moved=true}w+=o[3]/3}
    if(moved){const ux=p[i+3]-p[i],uy=p[i+4]-p[i+1],uz=p[i+5]-p[i+2],vx=p[i+6]-p[i],vy=p[i+7]-p[i+1],vz=p[i+8]-p[i+2];let a=uy*vz-uz*vy,b=uz*vx-ux*vz,d=ux*vy-uy*vx;const l=Math.hypot(a,b,d);if(l>1e-9){a/=l;b/=l;d/=l;for(let j=0;j<9;j+=3){n[i+j]=a;n[i+j+1]=b;n[i+j+2]=d}}}
    if(lamp)continue;
    const mix_=(C,u)=>{for(let j=0;j<9;j+=3){k[i+j]=lerp(k[i+j],C.r,u);k[i+j+1]=lerp(k[i+j+1],C.g,u);k[i+j+2]=lerp(k[i+j+2],C.b,u)}};
    if(w>.12){const h=hash(Math.round(x*40)+c.i*13,Math.round(z*40)+Math.round(y*40)*31),near1=.5+.5*Math.sin(x*9+z*6.3+c.i)*Math.sin(y*12+z*8.1);      // scrapes lie together in patches
      if(h<w*.75*near1)mix_(h<w*.3*near1?RUST:METAL,.3+.4*hash(i,c.i));else mix_(DARK,w*.3*hash(c.i,i))}
    // dead lamps: the glass is gone and the hole is dark
    const ax=Math.abs(x),s=x>0?1:0;if(z>K.front-.2&&Math.abs(ax-K.lx)<.19&&Math.abs(y-K.ly)<.13&&lampGone(c,s))mix_(DARK,.92);
    if(z<-h0(K)&&dentAt(c,x>0?3:5)>1&&ax>W*.5&&Math.abs(y-(T?.86:.74))<.08)mix_(DARK,.8);
    if(burnt){const u=st01(K.half-1.6,K.half-1,z)*st01(T?1.2:.62,T?1.5:.84,y);if(u>0)mix_(SOOT,u*(.55+.4*hash(i+5,c.i)))}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(n,3));g.setAttribute('color',new THREE.BufferAttribute(k,3));put(g)}
const h0=K=>K.half-.06;
// every part that sits on the body in the car's own coordinates
function bendParts(c){if(c.bend)return c.bend;const L=[],m=c.m,door=new Set(m.doors.map(d=>d.g)),walk=(o,d)=>{if(o===m.sw||o===m.batt||o===m.dead||o===m.cargo||o===c.holes)return;if(o.isMesh&&o.geometry.attributes.color&&(o.material===CMAT||o.material===carMats.l)){o.door=d;L.push(o)}for(const q of o.children)walk(q,d||door.has(q))};
  for(const o of[m.main,...m.doors.map(d=>d.g),m.hood,m.lid.g,m.flap,...m.bumps,m.lamps,...Object.values(m.sig)])walk(o,door.has(o));return c.bend=L}
const shapeKey=c=>c.dm*8+(c.hp<=5?1:0)+(lampGone(c,0)?2:0)+(lampGone(c,1)?4:0);
// Working it out takes long enough to be felt, so it is done a little at a time: every car that has changed waits in bending, and the nearest goes first
const bending=new Map();
function carShape(c){bending.delete(c);if(c.shape===undefined&&!shapeKey(c))c.shape=0;if(c.shape!==shapeKey(c))for(const _ of shapeSteps(c));}      // all at once
function shapeSoon(c){if(c.shape===undefined&&!shapeKey(c))c.shape=0;if(c.shape!==shapeKey(c)&&!bending.has(c))bending.set(c,shapeSteps(c))}
function bendSome(ms){if(!bending.size)return;const t0=performance.now();do{let b=null,bd=1e9;for(const c of bending.keys()){const d=(c.x-cam.position.x)**2+(c.z-cam.position.z)**2;if(d<bd){bd=d;b=c}}if(bd>4e4){bending.clear();return}
    const q=bending.get(b);let r;do r=q.next();while(!r.done&&performance.now()-t0<ms);if(r.done)bending.delete(b)}while(bending.size&&performance.now()-t0<ms)}
function*shapeSteps(c){const key=shapeKey(c);
  const D=dentField(c),m=c.m,T=c.K.half>2.5,h=c.K.half;for(const o of bendParts(c)){yield*bendMesh(c,o,D,key&1);yield}
  // things that keep their shape but give way
  const at=(o,dz)=>{const q=o.home??=o.position.clone(),d=D(q.x,q.y,q.z+dz,_df);o.position.set(q.x+d[0],q.y+d[1]*.3,q.z+d[2])};at(m.batt,T?.1:.12);at(m.dead,T?.1:.12);
  const back=Math.max(...[3,4,5].map(z=>DENTD.back[dentAt(c,z)]))*(T?.7:1),k=back/(h-1.2);m.cargo.scale.z=1-k;m.cargo.position.z=-1.2*k;m.hoodCut=D(0,T?1.47:.77,h-.14,_df)[2];
  // a bumper hangs from its good end, and is gone when both ends are
  m.bumps.forEach((b,i)=>{const l=dentAt(c,i?3:0),r=dentAt(c,i?5:2);b.visible=!(l>2&&r>2);const s=l>2?1:r>2?-1:0,y=.45,x=-s*.8;b.rotation.z=-s*.15;b.position.set(x-(x*Math.cos(b.rotation.z)-y*Math.sin(b.rotation.z)),y-(x*Math.sin(b.rotation.z)+y*Math.cos(b.rotation.z)),s?(i?-.05:.05):0)});
  m.sig.brake.children[1].visible=dentAt(c,3)<2;m.sig.brake.children[0].visible=dentAt(c,5)<2;
  if(c.holes)for(const q of c.holes.values())q.fit(D);glassLook(c);c.shape=key}
// ---------- glass ----------
const inQuad=(Q,u,v)=>{const[a,b,d,e]=Q,X=i=>lerp(lerp(a[i],b[i],u),lerp(e[i],d[i],u),v);return[X(0),X(1),X(2)]};
function starGeo(Q,cx){const p=[],cy=.5,A=[];for(let i=0;i<11;i++){const a=i*.571+hash(i,3)*.35,R=.22+hash(i,5)*.34;A.push([a,R]);let u=cx,v=cy;for(let k=1;k<=3;k++){const t=a+(hash(i,k)-.5)*.3,U=clamp(u+Math.cos(t)*R/3*.8,.01,.99),V_=clamp(v+Math.sin(t)*R/3*1.5,.01,.99);strip(u,v,U,V_);u=U;v=V_}}
  function strip(u0,v0,u1,v1){const l=Math.hypot(u1-u0,(v1-v0)*.5)||1,ox=-(v1-v0)*.5/l*.0032,oy=(u1-u0)/l*.0065,a=inQuad(Q,u0-ox,v0-oy),b=inQuad(Q,u1-ox,v1-oy),d=inQuad(Q,u1+ox,v1+oy),e=inQuad(Q,u0+ox,v0+oy);p.push(...a,...b,...d,...a,...d,...e)}
  for(const r of[.045,.1,.17])for(let i=0;i<11;i++){const[a]=A[i],[b]=A[(i+1)%11],P=t=>[cx+Math.cos(t)*r*.8,clamp(cy+Math.sin(t)*r*1.5,.01,.99)];if(hash(i,r*99)<.75)strip(...P(a),...P(b))}
  const g=tri(p);g.computeVertexNormals();return g}
const jagGeo=Qs=>{const p=[];for(const Q of Qs)for(const[x,y]of jag)p.push(...inQuad(Q,x+.5,y+.5));const g=tri(p);g.computeVertexNormals();return g};
function glassLook(c){const G=carGlassOf(c);G.forEach((m,j)=>{const out=broken.has('c'+c.i+'.'+j);m.visible=!out;if(out&&!m.jag){m.jag=new THREE.Mesh(jagGeo(m.quads),jagM);m.jag.renderOrder=2;m.parent.add(m.jag)}if(m.jag)m.jag.visible=out;
    if(j===c.m.doors.length){const cr=out?0:crackAt(c);if(cr&&m.starAt!==cr){m.starAt=cr;const G2=starGeo(m.quads[0],[0,.24,.5,.76][cr]);if(m.star){m.star.geometry.dispose();m.star.geometry=G2}else m.star=new THREE.Mesh(G2,jagM);m.star.position.set(0,.005,.009);m.star.renderOrder=3;m.parent.add(m.star)}if(m.star)m.star.visible=cr>0}})}
// ---------- bullet holes: each PC's own, like the marks on walls ----------
const HOLES=14,_hr=new THREE.Raycaster(),_hv=new THREE.Vector3(),_hinv=new THREE.Matrix4(),_hz=new THREE.Vector3(0,0,1);
// one small mesh for each part that was hit, so the holes in a door swing with it
function holeMesh(par){const n=14*3*HOLES,g=new THREE.BufferGeometry();for(const k of['position','normal','color'])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(n*3),3));const m=new THREE.Mesh(g,CMAT),L=[];m.frustumCulled=false;par.add(m);let k=0;
  const draw=(i,D)=>{const q=L[i],o=D(q.p.x,q.p.y,q.p.z,_df),P=g.attributes.position,N=g.attributes.normal,C=g.attributes.color;let v=i*42;for(let t=0;t<14;t++){const dark=t>6,r=dark?.02:.042,a=(t%7)*.898,z=dark?.0075:.005;for(const[x,y]of[[0,0],[Math.cos(a)*r,Math.sin(a)*r],[Math.cos(a+.898)*r,Math.sin(a+.898)*r]]){_hv.set(x,y,z).applyQuaternion(q.q);P.setXYZ(v,q.p.x+o[0]+_hv.x,q.p.y+o[1]+_hv.y,q.p.z+o[2]+_hv.z);N.setXYZ(v,q.n.x,q.n.y,q.n.z);const c=dark?SOOT:METAL;C.setXYZ(v,c.r,c.g,c.b);v++}}P.needsUpdate=N.needsUpdate=C.needsUpdate=true};
  return{m,put(p,nn,D){const i=k++%HOLES;L[i]={p,n:nn,q:new THREE.Quaternion().setFromUnitVectors(_hz,nn)};draw(i,D)},fit(D){L.forEach((_,i)=>draw(i,D))},clear(){L.length=0;k=0;g.attributes.position.array.fill(0);g.attributes.position.needsUpdate=true}}}
function carHole(c,src,d,m){if(!c.g.visible)return;c.g.updateMatrixWorld(true);_hr.set(src,d);_hr.near=Math.max(0,m-2.5);_hr.far=m+2.5;
  const h=_hr.intersectObjects(bendParts(c).filter(o=>o.material===CMAT&&o.visible),false)[0];if(!h)return;
  const n=h.face.normal.clone();if(n.dot(_hv.copy(d).transformDirection(_hinv.copy(h.object.matrixWorld).invert()))>0)n.negate();
  const D=dentField(c),p=h.object.worldToLocal(h.point.clone()),o=D(p.x,p.y,p.z,_df);p.x-=o[0];p.y-=o[1];p.z-=o[2];   // kept as on a whole car, so that it follows the metal when it bends
  const par=h.object.parent,H=(c.holes??=new Map()).get(par)||holeMesh(par);c.holes.set(par,H);H.put(p,n,D);c.holeN=(c.holeN||0)+1}
function noHoles(c){if(c.holes)for(const q of c.holes.values())q.clear();if(c.holeN)c.holeN=0}
// ---------- smoke and fire from under the bonnet ----------
const cSteam=C('#c3c6c6'),cSoot=lin('#3b3a38'),cEmber=C('#ffb040');
function carFlame(c){const g=new THREE.Group(),e=c.m.engine;g.add(...[['#e2590f',.2,.5],['#f58a12',.13,.36],['#ffc62e',.07,.22]].map(([k,r,l],i)=>{const f=new THREE.Mesh(new THREE.ConeGeometry(r,l,5).translate(0,l/2,0),carMats['f'+i]??=new THREE.MeshBasicMaterial({color:lin(k),fog:false}));return f}));g.scale.setScalar(1.35);g.position.set(0,e.y+.06,e.z+.12);c.m.body.add(g);return g}
function carFumes(c,dt){const hp=c.hp,now=performance.now();
  // an engine that has just died burns for a while and smokes longer
  if(c.hpWas>5&&hp<=5)c.died=now;if(hp>5)c.died=0;c.hpWas=hp;const t=c.died?(now-c.died)/1000:1e9,d=Math.hypot(c.x-cam.position.x,c.z-cam.position.z),fire=t<26&&d<150;
  if(fire&&!c.flame)c.flame=carFlame(c);if(c.flame){c.flame.visible=fire;if(fire){const k=Math.min(1,t/1.5)*clamp((26-t)/6,0,1);c.flame.children.forEach((f,i)=>{const s=now/1000*(9+i*3)+i*2;f.scale.set(k*(1+.14*Math.sin(s*1.3)),k*(1+.3*Math.sin(s)),k*(1+.14*Math.cos(s)));f.rotation.y=s*.2;f.position.set(Math.sin(s*.7)*.05,0,(i-1)*.07)})}}
  if(d>110)return;const hot=c.on?(hp<30?2:hp<50?1:0):0,lvl=t<26?4:t<80?3:hot;if(!lvl)return;const rate=[0,5,10,10,20][lvl];if(Math.random()>dt*rate)return;
  const s=Math.sin(c.yaw),k=Math.cos(c.yaw),a=rand(-.35,.35),b=c.m.engine.z+rand(-.2,.35),y=c.y+c.m.engine.y+.15;
  bit(c.x+k*a+s*b,y,c.z-s*a+k*b,rand(-.15,.15)+c.vx*.25,rand(.8,1.5),rand(-.15,.15)+c.vz*.25,rand(.06,.13)*(lvl>2?1.35:1),rand(1.2,2.2),lvl===1?cSteam:lvl===2?cSmoke:cSoot,-.25);
  if(fire&&Math.random()<.5)bit(c.x+k*a+s*b,y,c.z-s*a+k*b,rand(-.5,.5),rand(1,2.2),rand(-.5,.5),.025,.7,cEmber,0)}
// the driver sees as much of the road as there are lamps left
const carBeam=()=>{const c=me.seat===0&&cars[me.car];return c?[.12,.62,1][2-lampGone(c,0)-lampGone(c,1)]:1};
function carWear(c,dt){shapeSoon(c);carFumes(c,dt);if(c.holeN&&c.hp>=100&&c.wasWorn&&!carWorn(c))noHoles(c);c.wasWorn=c.hp<100||carWorn(c)}
