// World: terrain, buildings, trees, colliders, ray casts. The same on every PC (fixed seed).
const HALF=760;                              // half the width of the map. The first was 160, the second 480 (MID). Ground, roads and places outside the first are in valley.js, outside the second in outland.js
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>v<a?a:v>b?b:v,smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const lin=h=>{const c=new THREE.Color(h),g=c.r*.3+c.g*.59+c.b*.11,k=.3;c.setRGB(lerp(c.r,g*1.02,k),lerp(c.g,g,k),lerp(c.b,g*.95,k));return c.convertSRGBToLinear()};   // slightly muted, like faded paint
const rectD=(x,z,a,b,c,d)=>Math.hypot(Math.max(a-x,0,x-b),Math.max(c-z,0,z-d));
const FLAT=[[-76,76,-28,28],[-26,26,-80,80],[-160,160,-6,6],[-6,6,-160,160],[70,120,-115,-65],[90,100,-66,0],[-122,-68,-100,-52],[-97,-93,-54,0],[-94,-76,76,94]];
function height(x,z){const d=x<-210&&z<10?deckAt(x,z):null;return d?d.y:ground(x,z)}
const HUTY=5.75;      // level ground under the hut by the radio mast (storyplaces.js)
const DUG=[-594,-570,-726,-699];let dug=false;      // Shelter Nine goes into the hill here: level ground for its rooms, once everything else is planted. The hill over it is drawn in shelter.js
function ground(x,z){return x>72&&x<82&&z>203&&z<212?lerp(HUTY,wildGround(x,z),smooth(rectD(x,z,73,80,204,211))):dug&&x>-599&&x<-565&&z>-731&&z<-698?wildGround(x,z)*smooth((rectD(x,z,...DUG)-2.9)/1.7):wildGround(x,z)}
function wildGround(x,z){
  let d=1e9;for(const f of FLAT)d=Math.min(d,rectD(x,z,...f));
  const hills=Math.max(0,3+3*Math.sin(x*.045+1)*Math.cos(z*.038)+1.6*Math.sin(x*.09+z*.07));
  return Math.max(Math.abs(x),Math.abs(z))<OLD-25?hills*smooth(d/20):outerGround(x,z,hills,d);
}
const ID=new THREE.Matrix4(),tri=v=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));return g};
// ---- geometry builder: everything is flat-shaded, vertex-coloured triangles ----
// the corners of a shape, three for every triangle. Remembered for shapes that are used again
const _t=new Float64Array(9),flatPts=g=>{if(!g.index)return g.attributes.position.array;if(g.flat)return g.flat;const p=g.attributes.position.array,I=g.index.array,o=new Float32Array(I.length*3);for(let i=0;i<I.length;i++){const a=I[i]*3;o[i*3]=p[a];o[i*3+1]=p[a+1];o[i*3+2]=p[a+2]}return g.flat=o};
// round shapes of the same size are made once
const shapeOf=new Map(),shape=(C,...a)=>{const k=C.name+a.join();let g=shapeOf.get(k);if(!g){if(shapeOf.size>3000)shapeOf.clear();shapeOf.set(k,g=new C(...a))}return g};
let knocking=null;      // what is being built right now that a car can knock down (knock.js)
// what hangs and is moved by the wind: flags, washing, swings. fn draws it. far(x,y,z): how many metres it can move at that spot (under one), dir: which way
// (an angle), hang: it swings like a pendulum. Each corner keeps this next to its colour, and the graphics card does the moving (grainy())
let flapping=null;
function inWind(dir,far,fn,hang){const was=flapping;flapping={n:((Math.round(dir/(Math.PI/8))%8)+8)%8,far,hang};try{fn()}finally{flapping=was}}
// a cloth on a line, in a few strips so that it can bend
function hung(b,x,y,z,w,h,d,col,rz=0,n=3){for(let i=0;i<n;i++){const o=h*(.5-(i+.5)/n);b.box(x-Math.sin(rz)*o,y+Math.cos(rz)*o,z,w,h/n+.004,d,col,0,0,rz)}}
class Build{
  constructor(){this.p=[];this.n=[];this.c=[];this.M=null;this.sk=null;this.bi=0}
  add(geo,m,col,jit=0){
    // every shape in the world goes through here, also while somebody is driving past, so it works on plain numbers and makes no copies
    const S=flatPts(geo),c=col.isColor?col:lin(col),e=m.elements,E=this.M&&this.M.elements,f=Math.fround,P=this.p,N=this.n,K=this.c,sk=this.sk,kn=this.big&&knocking,fl=this.big&&flapping,t0=this.big&&P.length;
    for(let i=0;i<S.length;i+=9){
      for(let j=0;j<9;j+=3){const X=S[i+j],Y=S[i+j+1],Z=S[i+j+2];let w=1/(e[3]*X+e[7]*Y+e[11]*Z+e[15]),x=f((e[0]*X+e[4]*Y+e[8]*Z+e[12])*w),y=f((e[1]*X+e[5]*Y+e[9]*Z+e[13])*w),z=f((e[2]*X+e[6]*Y+e[10]*Z+e[14])*w);
        if(E){w=1/(E[3]*x+E[7]*y+E[11]*z+E[15]);const u=f((E[0]*x+E[4]*y+E[8]*z+E[12])*w),v=f((E[1]*x+E[5]*y+E[9]*z+E[13])*w);z=f((E[2]*x+E[6]*y+E[10]*z+E[14])*w);x=u;y=v}_t[j]=x;_t[j+1]=y;_t[j+2]=z}
      const ux=_t[3]-_t[0],uy=_t[4]-_t[1],uz=_t[5]-_t[2],vx=_t[6]-_t[0],vy=_t[7]-_t[1],vz=_t[8]-_t[2];
      let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
      const k=1+(jit?(Math.sin(i*12.9+_t[0]*7.1+_t[2]*3.3)*jit):0),r=c.r*k,g=c.g*k,b=c.b*k;
      if(this.big){this.big.tri(nx,ny,nz,r,g,b);continue}
      P.push(_t[0],_t[1],_t[2],_t[3],_t[4],_t[5],_t[6],_t[7],_t[8]);N.push(nx,ny,nz,nx,ny,nz,nx,ny,nz);K.push(r,g,b,r,g,b,r,g,b);if(sk)for(let j=0;j<3;j++)sk.push(this.bi,0,0,0);
    }if(fl)(P.flaps??=[]).push({f:fl,a:t0,b:P.length});if(kn){const L=P.marks??=[],l=L[L.length-1];if(kn.join&&l&&l.S===kn&&l.b===t0)l.b=P.length;else L.push({S:kn,a:t0,b:P.length})}return this}
  // loft: stacked rings [y, half width, half depth, z shift]; col can be a function(ring, side) and return null to leave a gap. Side 0 faces +z.
  loft(rings,col,n=10,m=ID,e=.8,cap=true){
    const J=this.j||0,P=(r,i)=>{if(J){const q=1+(hash(r[0]*91+r[1]*37,((i%n)+n)%n+(r[4]||0)*50)-.5)*J;r=[r[0],r[1]*q,r[2]*q,r[3],r[4]]}const a=(i+.5)/n*Math.PI*2,s=Math.sin(a),c=Math.cos(a);return[Math.sign(s)*Math.abs(s)**e*r[1]+(r[4]||0),r[0],Math.cos(a)>=0?Math.abs(c)**e*r[2]+r[3]:-(Math.abs(c)**e)*r[2]+r[3]]};
    const by=new Map(),put=(c,...v)=>{if(c===null)return;if(!by.has(c))by.set(c,[]);by.get(c).push(...v.flat())},f=typeof col==='function'?col:()=>col;
    for(let k=0;k<rings.length-1;k++)for(let i=0;i<n;i++){const a=P(rings[k],i-1),b=P(rings[k],i),c=P(rings[k+1],i),d=P(rings[k+1],i-1);put(f(k,i),a,b,c,a,c,d)}
    if(cap)for(const[k,t]of[[0,0],[rings.length-1,1]])for(let i=1;i<n-1;i++){const a=P(rings[k],0),b=P(rings[k],i),c=P(rings[k],i+1);put(f(Math.min(k,rings.length-2),i),...(t?[a,b,c]:[a,c,b]))}
    for(const[c,v]of by)this.add(tri(v),m,c);return this}
  extr(pts,w,col,top=w){                       // side outline [z,y] stretched across x; top: width at the highest point
    const y0=Math.min(...pts.map(p=>p[1])),y1=Math.max(...pts.map(p=>p[1])),X=y=>lerp(w,top,(y-y0)/(y1-y0||1))/2,v=[],V=pts.map(p=>new THREE.Vector2(p[0],p[1]));
    pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length],a=X(p[1]),b=X(q[1]);v.push(a,p[1],p[0],-a,p[1],p[0],-b,q[1],q[0],a,p[1],p[0],-b,q[1],q[0],b,q[1],q[0])});
    for(const t of THREE.ShapeUtils.triangulateShape(V,[]))for(const s of[1,-1])for(const k of t)v.push(s*X(pts[k][1]),pts[k][1],pts[k][0]);
    return this.add(tri(v),ID,col)}
  bev(x,y,z,w,h,d,col,ry=0,rx=0,rz=0){          // box with soft, faceted edges
    return this.loft([[-h/2,w*.41,d*.38,0],[-h*.34,w/2,d/2,0],[h*.34,w/2,d/2,0],[h/2,w*.41,d*.38,0]],col,8,mat4(x,y,z,1,1,1,ry,rx,rz),.42)}
  box(x,y,z,w,h,d,col,ry=0,rx=0,rz=0){return this.add(BOX,mat4(x,y,z,w,h,d,ry,rx,rz),col)}       // x,y,z = centre
  cyl(x,y,z,r1,r2,h,col,n=8,sz=1,rx=0,rz=0,ry=0){return this.add(shape(THREE.CylinderGeometry,r1,r2,h,n),mat4(x,y,z,1,1,sz,ry,rx,rz),col)}
  ball(x,y,z,r,col,sy=1,sz=1,d=1,ry=0,j=.06){return this.add(shape(THREE.IcosahedronGeometry,r,d),mat4(x,y,z,1,sy,sz,ry),col,j)}
  roof(x,y,z,w,h,d,col,ry=0){return this.add(PRISM,mat4(x,y,z,w,h,d,ry),col)}                      // ridge along x
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));if(this.sk){g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(this.sk,4));const w=new Float32Array(this.sk.length);for(let i=0;i<w.length;i+=4)w[i]=1;g.setAttribute('skinWeight',new THREE.BufferAttribute(w,4))}return g}
}
// ---- the big pieces of the world: kept as plain numbers while they are built, and packed tight for the graphics card ----
// Corners that two triangles share are stored once, and the triangles lie in order of size, so that the small ones can be left out where they would be smaller than a dot
class Tris{constructor(){this.a=new Float32Array(15*64);this.length=0}      // for every triangle: 9 numbers for the corners, 3 for the way it faces, 3 for the colour
  tri(x,y,z,r,g,b){let o=this.length*15;if(o===this.a.length){const n=new Float32Array(o*2);n.set(this.a);this.a=n}const a=this.a;for(let i=0;i<9;i++)a[o++]=_t[i];a[o++]=x;a[o++]=y;a[o++]=z;a[o++]=r;a[o++]=g;a[o]=b;this.length++}}
class BigBuild extends Build{constructor(){super();this.big=this.p=new Tris()}}
const SIZES=[.6,.42,.3,.21,.15,.1,.07,.04,0],packed={half:true,mat:null,glass:null,px:1.2,all:[]};
function packGeo(T){const N=T.length,a=T.a,P=new Float32Array(N*9),M=new Int8Array(N*12),C=packed.half?new Uint16Array(N*12):new Float32Array(N*12),I=new Uint32Array(N*3),B=new Uint8Array(N),count=new Array(SIZES.length).fill(0);
  const marks=T.marks||[],flaps=T.flaps||[];let mi=0,v=0,fi=0;const old=[0,0,0],now=[0,0,0],H=THREE.DataUtils.toHalfFloat,one=packed.half?H(1):1;let cr=-1,cg=-1,cb=-1,hr=0,hg=0,hb=0;
  for(let t=0;t<N;t++){let cut=false;if(mi<marks.length){if(t===marks[mi].b){marks[mi++].w=v;cut=true}if(mi<marks.length&&t===marks[mi].a){marks[mi].v=v;cut=true}}      // what can be knocked down shares no corners with anything else
    while(fi<flaps.length&&t>=flaps[fi].b){fi++;cut=true}const fl=fi<flaps.length&&t>=flaps[fi].a?flaps[fi].f:null;if(fl&&t===flaps[fi].a)cut=true;
    const o=t*15,nx=a[o+9],ny=a[o+10],nz=a[o+11],r=a[o+12],g=a[o+13],b=a[o+14];
    if(r!==cr||g!==cg||b!==cb){cr=r;cg=g;cb=b;hr=packed.half?H(r):r;hg=packed.half?H(g):g;hb=packed.half?H(b):b}
    const q=o-15,same=t&&!cut&&a[q+9]===nx&&a[q+10]===ny&&a[q+11]===nz&&a[q+12]===r&&a[q+13]===g&&a[q+14]===b;
    for(let k=0;k<3;k++){const x=a[o+k*3],y=a[o+k*3+1],z=a[o+k*3+2];let id=-1;if(same)for(let j=0;j<3;j++)if(a[q+j*3]===x&&a[q+j*3+1]===y&&a[q+j*3+2]===z){id=old[j];break}
      if(id<0){id=v++;P[id*3]=x;P[id*3+1]=y;P[id*3+2]=z;const m=id*4;M[m]=Math.round(nx*127);M[m+1]=Math.round(ny*127);M[m+2]=Math.round(nz*127);C[m]=hr;C[m+1]=hg;C[m+2]=hb;C[m+3]=one;if(fl){const q=1+fl.n+clamp(fl.far(x,y,z),0,.97),s=fl.hang?-q:q;C[m+3]=packed.half?H(s):s}}now[k]=id;I[t*3+k]=id}
    old[0]=now[0];old[1]=now[1];old[2]=now[2];
    const ux=a[o+3]-a[o],uy=a[o+4]-a[o+1],uz=a[o+5]-a[o+2],vx=a[o+6]-a[o],vy=a[o+7]-a[o+1],vz=a[o+8]-a[o+2],s=Math.sqrt(Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx));let k=0;while(s<SIZES[k])k++;B[t]=k;count[k]++}
  if(mi<marks.length)marks[mi].w=v;
  const at=[],ends=[];let e=0;for(const n of count){at.push(e);e+=n;ends.push(e*3)}
  const X=v<65536?new Uint16Array(N*3):new Uint32Array(N*3);for(let t=0;t<N;t++){const o=at[B[t]]++*3;X[o]=I[t*3];X[o+1]=I[t*3+1];X[o+2]=I[t*3+2]}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P.slice(0,v*3),3));G.setAttribute('normal',new THREE.BufferAttribute(M.slice(0,v*4),4,true));
  G.setAttribute('color',packed.half?new THREE.Float16BufferAttribute(C.slice(0,v*4),4):new THREE.BufferAttribute(C.slice(0,v*4),4));G.setIndex(new THREE.BufferAttribute(X,1));G.ends=ends;G.computeBoundingSphere();if(flaps.length){G.flaps=true;G.boundingSphere.radius+=1}if(marks.length)knockGeo(G,marks);return G}
// a mesh that never moves. shadow: throws shadows
function packMesh(b,shadow,mat=packed.mat){const g=packGeo(b.p),m=new THREE.Mesh(g,mat),S=g.boundingSphere,all=g.index.count,shade=g.ends[4];
  m.castShadow=!!shadow;m.receiveShadow=true;m.matrixAutoUpdate=false;if(g.flaps&&shadow)m.customDepthMaterial=flapDepth();
  // shadows are drawn before the picture and need no details, so between pictures only the larger part is switched on
  const rest=()=>{g.drawRange.count=shadow?shade:all};rest();
  m.onBeforeRender=(ren,scene,cam)=>{const d=S.center.distanceTo(cam.position)-S.radius;let n=all;
    if(d>12){const cut=d*packed.px*2*Math.tan(cam.fov*.00872665)/ren.domElement.height;let k=SIZES.length-1;while(k>0&&SIZES[k-1]<cut)k--;n=g.ends[k]}g.drawRange.count=n};
  m.onAfterRender=rest;return m}
const BOX=new THREE.BoxGeometry(1,1,1),PRISM=(()=>{const g=new THREE.BufferGeometry(),a=[-.5,0,.5],b=[.5,0,.5],c=[.5,0,-.5],d=[-.5,0,-.5],e=[-.5,1,0],f=[.5,1,0];
  g.setAttribute('position',new THREE.Float32BufferAttribute([a,b,f,a,f,e,c,d,e,c,e,f,d,a,e,b,c,f,a,d,c,a,c,b].flat(),3));return g})();
const _q=new THREE.Quaternion(),_e=new THREE.Euler();
function mat4(x,y,z,w=1,h=1,d=1,ry=0,rx=0,rz=0){return new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz,'YXZ')),new THREE.Vector3(w,h,d))}

//#include plans.js

// ---- colliders ----
const CELL=4,GN=HALF*2/CELL,grid=Array.from({length:GN*GN},()=>[]),cols=[],loot=[],boxes=[],pumps=[],homes=[],lamps=[],carSpots=[],decks=[],panes=[],fixtures=[],lateBoxes=[];   // lateBoxes: sinks, ovens, bins and containers that can be searched. They are noted while the world is built and become boxes last of all
   // fixtures: the bright part of a light that can be shot out (reactions.js draws it): {x,y,z,w,h,d,ry,rx,c, o: round}   // panes: every window that has glass: x,z,along x,width,from,to, 1 if it was broken long ago, and upstairs which way is in   // homes: houses the group can take over, with every door and window in h.ops
const box=(x,z,w,d,k)=>boxes.push({x,z,hw:w/2,hd:d/2,k});            // furniture and cars that can be searched
function hollow(b,x,y,z,ry,w,d,h,col,vents){
  b.M=mat4(x,y,z,1,1,1,ry);const T=.045,c=lin(col),dk=c.clone().multiplyScalar(.5);b.box(0,h/2,-d/2+T/2,w,h,T,c);b.box(0,h/2,-d/2+T+.004,w-2*T,h-2*T,.008,dk);for(const s of[-1,1])b.box(s*(w/2-T/2),h/2,0,T,h,d,c);b.box(0,h-T/2,0,w,T,d,c);b.box(0,T/2,0,w,T,d,c);
  const n=h>1.5?3:2,at=Array.from({length:n},(_,i)=>i?i*h/n:T);for(let i=1;i<n;i++)b.box(0,at[i]-.012,-.02,w-2*T,.024,d-.08,dk);b.M=null}
const fitDoors=(x,y,z,ry,w,d,h,col,vents)=>{const T=.045,n=h>1.5?3:2,ax=Math.abs(Math.sin(ry))>.5?'z':'x';Object.assign(boxes[boxes.length-1],{fr:{ry,w,d,h,y,col,vents},rack:Array.from({length:n},(_,i)=>({x,y:y+(i?i*h/n:T),z,len:w-2*T-.06,ax}))})};
// the same, for what becomes a box last of all: k is what it is, how says how it opens (opening.js)
const lateBox=(x,y,z,ry,w,d,h,col,k,how,more)=>{const e=Math.abs(Math.sin(ry))>.7,ax=e?'z':'x';lateBoxes.push({x,z,hw:(e?d:w)/2,hd:(e?w:d)/2,k,fr:{ry,w,d,h,y,col,how},...more,...(how?{}:{rack:[.045,h/2].map(t=>({x,y:y+t,z,len:w-.15,ax}))})})};
const OVEN='#3a3f40';
// an oven you can look into: y is where its opening starts, h how high it is. The door is hung in opening.js
function ovenIn(b,y,w,h,d,c){const i='#1b1d1e',bot=y,top=y+h;b.box(0,bot/2+.03,0,w,bot-.06,d,c);b.box(0,top+.11,0,w,.22,d,c);for(const s of[-1,1])b.box(s*(w/2-.05),y+h/2,0,.1,h,d,c);b.box(0,y+h/2,-d/2+.04,w-.2,h,.08,i);for(const s of[-1,1])b.box(s*(w/2-.104),y+h/2,.02,.008,h,d-.1,i);b.box(0,bot+.004,.02,w-.2,.008,d-.1,i);b.box(0,top-.004,.02,w-.2,.008,d-.1,i);b.box(0,y+h*.42,.02,w-.21,.012,d-.14,'#8d9490')}
// ---- places to hide in (hide.js). A wardrobe or locker for that: shelves down one side, and room for somebody to stand on the other.
// Under the lowest shelf is where the backpack goes. roomOf gives the measures: sh: the shelves, cx and w: the free side
const closetRoom=w=>{const sh=w<1.15?.36:.4;return{sh,sx:-w/2+.045+sh/2,cx:(.045+sh+.02-.045)/2,w:w-.09-sh-.02}},SHELFY=[.36,.575,.785];
const roomyBox=(b,x,y,z,ry,w,d,h,col)=>{b.M=mat4(x,y,z,1,1,1,ry);const T=.045,c=lin(col),dk=c.clone().multiplyScalar(.5),R=closetRoom(w);b.box(0,h/2,-d/2+T/2,w,h,T,c);b.box(0,h/2,-d/2+T+.004,w-2*T,h-2*T,.008,dk);for(const s of[-1,1])b.box(s*(w/2-T/2),h/2,0,T,h,d,c);b.box(0,h-T/2,0,w,T,d,c);b.box(0,T/2,0,w,T,d,c);
  b.box(R.sx+R.sh/2+.01,h/2,-.015,.02,h-2*T,d-.07,dk);for(const k of SHELFY)b.box(R.sx,h*k-.012,-.02,R.sh,.024,d-.08,dk);b.cyl(R.cx,h-.075,-d/2+.085,.012,.012,R.w,'#8d9490',6,1,0,Math.PI/2);b.M=null};
const fitRoomy=(x,y,z,ry,w,d,h,col,vents)=>{const R=closetRoom(w),c=Math.cos(ry),s=Math.sin(ry),ax=Math.abs(s)>.5?'z':'x',at=(u,v)=>[x+u*c+v*s,z-u*s+v*c],[X,Z]=at(R.sx,-.01),[U,V]=at(R.cx+R.w/2-.07,-d/2+.13);
  Object.assign(boxes[boxes.length-1],{roomy:1,fr:{ry,w,d,h,y,col,vents},rack:SHELFY.map(k=>({x:X,y:y+h*k,z:Z,len:R.sh-.04,ax,up:{x:U,y:y+.045,z:V}}))})};
// beds with room under them: the middle, the floor, which way they lie (the pillow is at -z), and how big they are
const hideBeds=[],bedRoom=(x,y,z,ry,w,d,h)=>{if(!still)hideBeds.push({x,y,z,ry,w,d,h})};
const gi=v=>clamp(Math.floor((v+HALF)/CELL),0,GN-1);
let part=null,still=false;                  // outland.js: part = where shapes go now (instead of the world's own squares), still = drawing only, nothing solid is added
function solid(o){if(still)return;o.q=0;cols.push(o);const r=o.r||0,a=o.r?o.x-r:o.x0,b=o.r?o.x+r:o.x1,c=o.r?o.z-r:o.z0,d=o.r?o.z+r:o.z1;for(let i=gi(a);i<=gi(b);i++)for(let j=gi(c);j<=gi(d);j++)grid[j*GN+i].push(o)}
const solidBox=(x,z,w,d,y0,y1)=>solid({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,y0,y1});
function push(p,r,foot){                    // slide a circle out of everything it touches
  for(let q=0;q<2;q++)for(let i=gi(p.x-r);i<=gi(p.x+r);i++)for(let j=gi(p.z-r);j<=gi(p.z+r);j++)for(const o of grid[j*GN+i]){
    if(o.off||o.y0>foot+1.6||o.y1<foot+.35)continue;if(q&&(o.r||o.y1-o.y0<2))continue;      // walls go again last, so furniture can't shove anyone into one
    if(o.r){const dx=p.x-o.x,dz=p.z-o.z,d=Math.hypot(dx,dz),m=o.r+r;if(d<m&&d>0){p.x=o.x+dx/d*m;p.z=o.z+dz/d*m}continue}
    const cx=clamp(p.x,o.x0,o.x1),cz=clamp(p.z,o.z0,o.z1),dx=p.x-cx,dz=p.z-cz,d=Math.hypot(dx,dz);
    if(d>=r)continue;
    if(d>1e-6){p.x=cx+dx/d*r;p.z=cz+dz/d*r}
    else{const a=o.sx0?1e9:p.x-o.x0,b=o.sx1?1e9:o.x1-p.x,c=o.sz0?1e9:p.z-o.z0,e=o.sz1?1e9:o.z1-p.z,m=Math.min(a,b,c,e);if(m===a)p.x=o.x0-r;else if(m===b)p.x=o.x1+r;else if(m===c)p.z=o.z0-r;else p.z=o.z1+r}
  }
  p.x=clamp(p.x,-LIM,LIM);p.z=clamp(p.z,-LIM,LIM);if(p.x<-220&&p.z<0)shore(p);
}
// furniture standing a little way off a wall left a slot nobody fits in, and walking into it put them half inside both
function closePockets(){const no=new Map(cols.map((o,i)=>[o,i])),wallsBy=f=>{const L=new Set();for(let i=gi(f.x0-.7);i<=gi(f.x1+.7);i++)for(let j=gi(f.z0-.7);j<=gi(f.z1+.7);j++)for(const o of grid[j*GN+i])if(!o.r&&o.y1-o.y0>=2&&o.y0<1)L.add(o);return[...L].sort((a,b)=>no.get(a)-no.get(b))};      // only the walls next to it
  for(const f of cols){if(f.r||f.y1-f.y0>=2||f.y0>.5)continue;
    for(const[lo,hi,a0,a1]of[['x0','x1','z0','z1'],['z0','z1','x0','x1']])for(const w of wallsBy(f)){if(w.y0>f.y1||w[a1]<=f[a0]||w[a0]>=f[a1])continue;
      const l=f[lo]-w[hi],h=w[lo]-f[hi];if(l>-.01&&l<.68){f[lo]=Math.min(f[lo],w[hi]);f['s'+lo]=1}if(h>-.01&&h<.68){f[hi]=Math.max(f[hi],w[lo]);f['s'+hi]=1}}}      // s…: that side is against a wall, never push out through it
  for(const o of cols)if(!o.r)for(let i=gi(o.x0);i<=gi(o.x1);i++)for(let j=gi(o.z0);j<=gi(o.z1);j++)if(!grid[j*GN+i].includes(o))grid[j*GN+i].push(o)}      // wider now, maybe into a new cell
let stamp=0;
function ray(x,y,z,dx,dy,dz,max,ground=true){   // distance to the first wall, tree or hill
  let best=max;stamp++;
  for(let t=0;t<=best+CELL;t+=CELL*.5){
    const c=gi(z+dz*t)*GN+gi(x+dx*t);
    for(const o of grid[c]){
      if(o.off||o.thin||o.q===stamp)continue;o.q=stamp;let a,b;
      if(o.r){const ox=x-o.x,oz=z-o.z,A=dx*dx+dz*dz,B=ox*dx+oz*dz,C=ox*ox+oz*oz-o.r*o.r,D=B*B-A*C;if(D<0||A<1e-9)continue;const s=Math.sqrt(D);a=(-B-s)/A;b=(-B+s)/A}
      else{a=-1e9;b=1e9;for(const[p,v,l,h]of[[x,dx,o.x0,o.x1],[z,dz,o.z0,o.z1]]){if(Math.abs(v)<1e-9){if(p<l||p>h){b=-1e9}continue}let m=(l-p)/v,n=(h-p)/v;if(m>n)[m,n]=[n,m];a=Math.max(a,m);b=Math.min(b,n)}}
      if(Math.abs(dy)<1e-9){if(y<o.y0||y>o.y1)continue}else{let m=(o.y0-y)/dy,n=(o.y1-y)/dy;if(m>n)[m,n]=[n,m];a=Math.max(a,m);b=Math.min(b,n)}
      if(a<=b&&b>0&&a<best&&a>0)best=a;
    }
  }
  for(const[p,v]of[[x,dx],[z,dz]]){if(!v)continue;const t=((v>0?LIM+.6:-LIM-.6)-p)/v;if(t>0&&t<best&&y+dy*t<30)best=t}     // the mountain wall
  if(ground)for(let t=0;t<best;t+=1)if(y+dy*t<height(x+dx*t,z+dz*t)-.02)return Math.max(0,t-.5);
  return best;
}
const inFree=(x,z)=>!block[(Math.floor(z)+HALF)*HALF*2+Math.floor(x)+HALF];
const block=new Uint8Array(HALF*2*HALF*2);
function bakeBlock(){for(let i=-420;i<-220;i++)for(let j=-190;j<0;j++)if(deepWater(i+.5,j+.5))block[(j+HALF)*HALF*2+i+HALF]=1;
  for(const o of cols){if(o.off)continue;o.baked=true;const g=o.r?height(o.x,o.z):0;if(o.y0>g+1.6||o.y1<g+.35)continue;const k=.33,a=o.r?o.x-o.r:o.x0,b=o.r?o.x+o.r:o.x1,c=o.r?o.z-o.r:o.z0,d=o.r?o.z+o.r:o.z1;
  for(let i=Math.floor(a-k);i<=b+k;i++)for(let j=Math.floor(c-k);j<=d+k;j++){const x=i+.5,z=j+.5;if(Math.abs(x)>=HALF||Math.abs(z)>=HALF)continue;
    if(Math.hypot(x-clamp(x,a,b),z-clamp(z,c,d))<k)block[(j+HALF)*HALF*2+i+HALF]=1}}}

// ---- noise ----
const hash=(x,z)=>{const s=Math.sin(x*127.1+z*311.7)*43758.5453;return s-Math.floor(s)};
const vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),a=smooth(x-i),b=smooth(z-j);return lerp(lerp(hash(i,j),hash(i+1,j),a),lerp(hash(i,j+1),hash(i+1,j+1),a),b)};
const fbm=(x,z)=>vn(x,z)*.55+vn(x*2.1+7,z*2.1+3)*.28+vn(x*4.3+1,z*4.3+9)*.17;
const roadD=(x,z)=>Math.min(Math.abs(x)>OLD?99:Math.abs(z),Math.abs(z)>OLD?99:Math.abs(x)),inCamp=(x,z)=>rectD(x,z,72,118,-113,-67),inField=(x,z)=>rectD(x,z,-120,-98,-100,-70);
const pathD=(x,z)=>Math.min(z<-4&&z>-68?Math.abs(x-95):99,z<-4&&z>-54?Math.abs(x+95):99,Math.hypot(x+85,z-79)-2);
const woodAt=(x,z)=>{const m=Math.max(Math.abs(x),Math.abs(z));return smooth((fbm(x*.022+4,z*.022+8)-.4)*6+(m<OLD?(m>118?(m-118)*.07:0):wildWood(x,z,m)))};
const dirtAt=(x,z)=>Math.max(smooth((fbm(x*.07+30,z*.07)-.6)*11),1-smooth((roadD(x,z)-4.2)/2.2),1-smooth((pathD(x,z)-1.6)/1.5),1-smooth(inCamp(x,z)/3),1-smooth(inField(x,z)/2),Math.max(Math.abs(x),Math.abs(z))>OLD-30?wildDirt(x,z):0);
const PAL=Object.fromEntries(Object.entries({g1:'#4f5a2f',g2:'#6b7039',g3:'#8b864e',wood:'#45472a',dirt:'#6b5138',dirt2:'#806a4b',rock:'#6f716b',soil:'#4f3826',mown:'#646d39'}).map(([k,v])=>[k,new THREE.Color(v)]));
function groundCol(x,z,c){                     // sRGB colour of the ground
  const n=fbm(x*.05,z*.05),f=vn(x*.9,z*.9),e=Math.max(Math.abs(x),Math.abs(z))-HALF+20;
  c.copy(PAL.g1).lerp(PAL.g2,smooth((n-.3)*2.6)).lerp(PAL.g3,smooth((fbm(x*.11+9,z*.11)-.5)*4)*.6).lerp(PAL.wood,woodAt(x,z)*.7);
  c.lerp(f>.5?PAL.dirt2:PAL.dirt,dirtAt(x,z)*(.82+f*.18)*(1-smooth(e/6)*(roadD(x,z)>5?1:0)));if(inField(x,z)===0)c.lerp(PAL.soil,.5+.4*Math.sin(z*3.9));
  if(x>499&&x<737&&z>-336&&z<336){const k=smooth(Math.min(x-499,737-x,336-Math.abs(z))/4);c.lerp(PAL.mown,k*.9);c.multiplyScalar(1+(Math.floor(x/6)%2?.035:-.035)*k)}     // the airfield, cut in stripes
  if(e>3)c.lerp(PAL.wood,smooth(e/8)*.7).lerp(PAL.rock,smooth((e-9)/8)*.35*smooth((n-.35)*4));return c.multiplyScalar(.86+f*.16+hash(Math.floor(x*3),Math.floor(z*3))*.07)}

// ---- materials with world-space grain, wind and soft foliage light ----
const wind={value:0},eye={value:new THREE.Vector3()};
const grassPush=Array.from({length:12},()=>new THREE.Vector4());   // x, z, how far: who is pushing the grass aside
const NOISE='float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}';
// how far a corner with the number A beside its colour is moved by the wind: 1 is not at all, see inWind()
const FLAP='uniform float uT;vec3 flapAt(vec3 p,float A){if(A>.999&&A<1.001)return vec3(0.);float a=abs(A)-1.,n=floor(a),w=a-n,g=n*.392699,q;if(A>0.)q=sin(uT*3.1-(p.x+p.z)*1.7+p.y*.8)*.62+sin(uT*5.3-(p.x-p.z)*2.3+p.y*1.9)*.24+.3*sin(uT*.43+p.x*.02);else q=sin(uT*1.9+p.x*.12+p.z*.09)*(.65+.35*sin(uT*.31+p.z*.05));return vec3(sin(g),0.,cos(g))*q*w;}\n';
let flapDep=null;
function flapDepth(){if(!flapDep){flapDep=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});flapDep.onBeforeCompile=s=>{s.uniforms.uT=wind;s.vertexShader='attribute vec4 color;'+FLAP+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed+=flapAt(position,color.a);')};flapDep.customProgramCacheKey=()=>'flapdepth'}return flapDep}
function grainy(o={},flaps){const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,...o});m.shadowSide=THREE.DoubleSide;
  if(flaps)m.customProgramCacheKey=()=>'grainflap';
  m.onBeforeCompile=s=>{s.uniforms.uEye=eye;if(flaps)s.uniforms.uT=wind;s.vertexShader='varying vec3 vWp;\n'+(flaps?FLAP:'')+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;'+(flaps?'\n#ifdef USE_COLOR_ALPHA\ntransformed+=flapAt(position,color.a);\n#endif':''));
    s.fragmentShader='varying vec3 vWp;uniform vec3 uEye;\n'+NOISE+'\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat gA=n3(vWp*.8),gB=0.,gC=0.,gF=1.-smoothstep(10.,45.,length(vWp-uEye));if(gF>0.){gB=n3(vWp*vec3(5.,9.,5.));gC=h3(floor(vWp*34.));}diffuseColor.rgb*=.8+.24*gA+(.16*gB+.1*gC)*gF;')};return m}
function foliage(kind){const m=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});m.shadowSide=THREE.DoubleSide;
  m.onBeforeCompile=s=>{s.uniforms.uT=wind;s.uniforms.uEye=eye;s.uniforms.uP={value:grassPush};s.vertexShader='uniform float uT;uniform vec3 uEye;uniform vec4 uP[12];varying float vD;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vec4 wo=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);`+(kind==='grass'?`float dd=distance(wo.xz,uEye.xz);transformed*=1.-smoothstep(40.,58.,dd);
    float ww=transformed.y*transformed.y*.35;transformed.x+=sin(uT*1.7+wo.x*.35+wo.z*.2)*ww+sin(uT*4.1+wo.x*2.)*ww*.25;transformed.z+=cos(uT*1.3+wo.z*.3)*ww*.7;
    if(dd<28.){vec3 c0=instanceMatrix[0].xyz,c2=instanceMatrix[2].xyz;float up=clamp(position.y*1.7,0.,1.);for(int i=0;i<12;i++){vec4 P=uP[i];vec2 v=wo.xz-P.xy;float l=length(v);if(l<P.z){float k=1.-l/P.z;k=sqrt(k);vec3 o=vec3(v.x,0.,v.y)/max(l,.05)*k*up*.8;transformed.x+=dot(o,c0)/dot(c0,c0);transformed.z+=dot(o,c2)/dot(c2,c2);transformed.y*=1.-k*.72*up;}}}`
    :`float ww=transformed.y*.0035;transformed.x+=sin(uT*.9+wo.x*.2+transformed.y*.4)*ww*4.;transformed.z+=cos(uT*.7+wo.z*.2)*ww*3.;`)+'\nvD=distance((modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz,uEye);');
    s.fragmentShader='varying float vD;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+(kind==='grass'?'':'if(vD<3.&&fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))>(vD-2.2)/.8)discard;')).replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;')};
  m.customProgramCacheKey=()=>'fol-'+kind;return m}

// ---- plants ----
class Leaf{constructor(){this.p=[];this.n=[];this.c=[]}
  t(a,b,c,ca,cb,cc,n){this.p.push(...a,...b,...c);for(let i=0;i<3;i++)this.n.push(...n);for(const k of[ca,cb,cc])this.c.push(k.r,k.g,k.b)}
  geo(){return Build.prototype.geo.call(this)}}
const mul=(c,k)=>lin(c).multiplyScalar(k);
// rough: for the trees furthest away. cut: the same tree as the fine one, branch for branch, with each branch in fewer pieces, for a little way off and for the shadows
function pineGeo(seed,fine,rough,cut){
  const R=rng(seed),L=new Leaf(),H=12+R()*4,B=new Build();B.loft([[-.4,.34,.34,0],[.5,.24,.24,0],[H*.5,.14,.14,0],[H*.97,.02,.02,0]],'#4a372a',fine?7:rough?3:4,ID,1,false);
  if(fine)for(let i=0;i<7;i++){const a=R()*6.3,y=1+R()*2.2;B.box(Math.sin(a)*.4,y,Math.cos(a)*.4,.03,.03,.7,'#4a3a2c',a,.25)}
  const rows=fine?30:rough?9:17,dark=lin('#18210f'),mid=lin('#33411f'),tip=lin('#69723a');
  for(let k=0;k<rows;k++){const t=k/(rows-1),y=lerp(1.5,H-.25,t**.92),rad=(3.15*(1-t)**.82+.2)*(.8+R()*.35),n=Math.max(rough?3:4,Math.round((fine?9:rough?6:7)-t*(rough?3:4))),off=R()*6;
    for(let i=0;i<n;i++){const a=off+i/n*6.283+(R()-.5)*.4,l=rad*(.72+R()*.4),sx=Math.sin(a),sz=Math.cos(a),drop=(.3+.22*(1-t))*(rough?1.25:1),wd=l*(fine?.27:rough?.66:.46)*(rough?1.15:1),nn=[sx*.6,.72,sz*.6],q=.8+R()*.4,C=(c)=>c.clone().multiplyScalar(q),cd=C(dark),cm=C(mid),ct=C(tip);
      const S=u=>{const d=u*l;return[sx*d,y+.18*u*l*.35-u*u*l*drop,sz*d]},seg=fine?5:1;
      for(let g=0;g<seg;g++){const u=g/seg,w=wd*(1-u*.7)*(g?.8+R()*.4:.7);if(cut&&g%cut)continue;const v=Math.min(1,(g+(cut||1))/seg),p=S(u),r=S(v),o=S(Math.min(1,v*.92+.04));for(const s of[-1,1]){const e=[o[0]+sz*w*s,o[1]-w*.38,o[2]-sx*w*s];L.t(p,r,e,u<.3?cd:cm,cm,ct,nn)}}
      if(fine){const p=S(.75),e=S(1.12);L.t([p[0]+sz*.1,p[1],p[2]-sx*.1],[p[0]-sz*.1,p[1],p[2]+sx*.1],e,cm,cm,ct,nn)}}}
  const g=B.geo();L.p.push(...g.attributes.position.array);L.n.push(...g.attributes.normal.array);L.c.push(...g.attributes.color.array);return L.geo()}
// thin: one triangle for each blade, for grass further away
function tuft(R,n,hgt,w,spread,lean,c0,c1,thin){const L=new Leaf();for(let i=0;i<n;i++){const a=R()*6.283,d=Math.sqrt(R())*spread,x=Math.sin(a)*d,z=Math.cos(a)*d,h=hgt*(.55+R()*.6),b=a+(R()-.5)*1.4,l=h*lean*(.4+R()),dx=Math.sin(b),dz=Math.cos(b),f=R()*3.1,px=Math.cos(f)*w,pz=Math.sin(f)*w,k=.72+R()*.5,A=mul(c0,k*.8),M=mul(c0,k).lerp(mul(c1,k),.55),T=mul(c1,k*1.08),n0=[dx*.25,.94,dz*.25],m=[x+dx*l*.35,h*.55,z+dz*l*.35];
    if(thin){L.t([x-px*1.5,-.05,z-pz*1.5],[x+px*1.5,-.05,z+pz*1.5],[x+dx*l,h,z+dz*l],A,A,T,n0);continue}
    L.t([x-px,-.05,z-pz],[x+px,-.05,z+pz],[m[0]+px*.8,m[1],m[2]+pz*.8],A,A,M,n0);L.t([x-px,-.05,z-pz],[m[0]+px*.8,m[1],m[2]+pz*.8],[m[0]-px*.8,m[1],m[2]-pz*.8],A,M,M,n0);L.t([m[0]-px*.8,m[1],m[2]-pz*.8],[m[0]+px*.8,m[1],m[2]+pz*.8],[x+dx*l,h,z+dz*l],M,M,T,n0)}return L.geo()}
function flowerGeo(R){const L=new Leaf(),st=lin('#5f7434'),w=lin('#ffffff'),y=lin('#ffd75a');for(let i=0;i<6;i++){const x=(R()-.5)*.5,z=(R()-.5)*.5,h=.3+R()*.3,up=[0,1,0];L.t([x-.012,0,z],[x+.012,0,z],[x,h,z],st,st,st,up);L.t([x,.05,z],[x+.1,h*.5,z+.03],[x+.02,.12,z],st,st,st,up);const r=.055+R()*.03;for(let k=0;k<6;k++){const a=k/6*6.283,b=a+.9;L.t([x,h,z],[x+Math.sin(a)*r,h+.025,z+Math.cos(a)*r],[x+Math.sin(b)*r,h+.025,z+Math.cos(b)*r],w,w,w,up)}}return L.geo()}
const plants={mats:{},near:[],mid:[],shade:[],scatter:[],far:[],dist:[],trees:[],chunks:[],dens:1};
const GC=20;
function*grassChunk(ix,iz,R){                  // one 20 m square of grass, flowers. Made a little at a time: it stops at every yield
  const x0=-HALF+ix*GC,z0=-HALF+iz*GC,pts=[],fl=[],c=new THREE.Color();
  for(let i=0;i<1250;i++){if(i%25===24)yield;const x=x0+R()*GC,z=z0+R()*GC,m=Math.max(Math.abs(x),Math.abs(z));if(m>HALF-11||x>503&&x<733&&Math.abs(z)<332||(x<-220&&lakeD(x,z)<1))continue;const d=dirtAt(x,z),w=woodAt(x,z),town=rectD(x,z,-76,76,-28,28)===0||rectD(x,z,-26,26,-80,80)===0,cl=smooth((fbm(x*.16+5,z*.16)-.33)*4);
    if(R()>(1-d*1.35)*(town?.5:.35+cl*.8)*(1-w*.45)||!FREE(x,z)||bareAt(x,z)||onLot(x,z)||floorAt(x,z)-height(x,z)>.06)continue;(cl>.45&&!town&&R()<.02?fl:pts).push([x,z,(town?.4:.5+cl*.42)*(.75+R()*.5)])}
  const mk=function*(a,geo,mat,col){if(!a.length)return null;const m=new THREE.InstancedMesh(geo,mat,a.length),t=new THREE.Matrix4();for(let i=0;i<a.length;i++){if(i%40===39)yield;const[x,z,s]=a[i];t.compose(new THREE.Vector3(x,height(x,z),z),_q.setFromEuler(_e.set(0,R()*6.3,0)),new THREE.Vector3(s*1.1,s,s*1.1));m.setMatrixAt(i,t);m.setColorAt(i,col(x,z))}m.frustumCulled=true;m.receiveShadow=true;m.full=a.length;
    const S=new THREE.Sphere(new THREE.Vector3(x0+GC/2,height(x0+GC/2,z0+GC/2),z0+GC/2),GC*.8),own=q=>{q.boundingSphere=null;const g=q.clone();g.boundingSphere=S;return g};m.geometry=own(geo);if(geo===plants.grass)m.two=[m.geometry,own(plants.thin)];return m};
  const F=['#7f8be0','#e58ab8','#f0c53c','#d8472f','#efe9dd'],ff=F[hash(ix,iz)*5|0];
  return[yield*mk(pts,plants.grass,plants.mats.grass,(x,z)=>{const n=fbm(x*.09+3,z*.09);return c.set('#8f9560').lerp(PAL.g3,smooth((n-.35)*3)).lerp(new THREE.Color('#5d7436'),woodAt(x,z)*.7).convertSRGBToLinear().multiplyScalar(1.5)}),yield*mk(fl,plants.flower,plants.mats.grass,()=>c.set(R()<.7?ff:F[R()*5|0]).convertSRGBToLinear())].filter(Boolean)}
let grassT=0,treeT=0,grassJob=null,grassWant=[];const grassLive=new Set();    // the squares that exist now
const showGrass=(c,d)=>{for(const m of c){m.visible=true;if(m.two)m.geometry=m.two[d<30?0:1];m.count=Math.ceil(m.full*plants.dens*(d<26?1:d<42?.55:.3))}};
// new grass, the nearest first, for at most ms milliseconds of this frame
function growGrass(scene,ms){const t0=performance.now();for(;;){if(!grassJob){const w=grassWant.shift();if(!w)return false;if(plants.chunks[w[3]])continue;grassJob={w,g:grassChunk(w[1],w[2],rng(w[3]*77+5))}}
  for(;;){const r=grassJob.g.next();if(r.done){const[d,,,k]=grassJob.w;grassJob=null;plants.chunks[k]=r.value;grassLive.add(k);showGrass(r.value,d);for(const m of r.value)scene.add(m);break}if(performance.now()-t0>ms)return true}
  if(performance.now()-t0>ms)return true}}
// ---- trees: only those in front of the camera are drawn, and the far ones with fewer triangles ----
const treeList=[],_fr=new THREE.Frustum(),_pm=new THREE.Matrix4(),_sp=new THREE.Sphere(),cullAt={q:new THREE.Quaternion(),p:new THREE.Vector3(),fov:0,far:0};let treesNew=false;
function cullTrees(cam,fog){const C=cullAt;
  // the margin below is wide enough that small moves need no new list
  if(!treesNew&&Math.abs(C.q.dot(cam.quaternion))>.9994&&C.p.distanceToSquared(cam.position)<2&&Math.abs(C.fov-cam.fov)<2&&Math.abs(C.far-fog)<5)return;
  treesNew=false;C.q.copy(cam.quaternion);C.p.copy(cam.position);C.fov=cam.fov;C.far=fog;
  cam.updateWorldMatrix(true,false);_pm.copy(cam.matrixWorld).invert();_fr.setFromProjectionMatrix(_pm.premultiply(cam.projectionMatrix));
  const nn=[0,0,0],nm=[0,0,0],ns=[0,0,0],M2=(plants.nearD*.55)**2,shade=(v,m)=>{if(ns[v]<NEARN)plants.shade[v].setMatrixAt(ns[v]++,m)},nf=[0,0,0],nl=[0,0,0],x=cam.position.x,z=cam.position.z,N2=plants.nearD**2,L2=Math.min(125,fog*.65)**2;
  for(const t of treeList){const v=t.v,dx=t.x-x,dz=t.z-z,d=dx*dx+dz*dz,near=d<N2;_sp.center.set(t.x,t.m.elements[13]+7,t.z);_sp.radius=9.5+Math.sqrt(d)*.1;
    if(!_fr.intersectsSphere(_sp)){if(near)shade(v,t.m);continue}
    if(near){shade(v,t.m);if(d<M2){if(nn[v]<NEARN)plants.near[v].setMatrixAt(nn[v]++,t.m)}else if(nm[v]<NEARN)plants.mid[v].setMatrixAt(nm[v]++,t.m)}else if(d<L2){if(nf[v]<FARN)plants.far[v].setMatrixAt(nf[v]++,t.m)}else if(nl[v]<FARN)plants.dist[v].setMatrixAt(nl[v]++,t.m)}
  // what throws the shadows is a simpler copy of the near trees, also of those behind the camera
  for(let v=0;v<3;v++)for(const[q,n]of[[plants.near[v],nn[v]],[plants.mid[v],nm[v]],[plants.shade[v],ns[v]],[plants.far[v],nf[v]],[plants.dist[v],nl[v]]]){q.count=q.all=n;q.instanceMatrix.updateRange.count=n*16;q.instanceMatrix.needsUpdate=true}
  // bushes and ferns: the same
  for(const s of plants.scatter){let n=0,k=0;for(const o of s.L){const dx=o.x-x,dz=o.z-z,d=dx*dx+dz*dz;if(d>VIEW*VIEW)continue;if(s.shade&&d<3600)s.shade.setMatrixAt(k++,o.m);_sp.center.set(o.x,o.m.elements[13]+.5,o.z);_sp.radius=2+Math.sqrt(d)*.1;if(_fr.intersectsSphere(_sp)){s.m.setMatrixAt(n,o.m);s.m.setColorAt(n++,o.c)}}
    s.m.count=n;s.m.instanceMatrix.updateRange.count=n*16;s.m.instanceColor.updateRange.count=n*3;s.m.instanceMatrix.needsUpdate=s.m.instanceColor.needsUpdate=true;if(s.shade){s.shade.count=s.shade.all=k;s.shade.instanceMatrix.needsUpdate=true}}
}
// a mesh that is only there for the shadows: the picture itself leaves it out
function shadeOnly(m){m.castShadow=true;m.receiveShadow=false;m.frustumCulled=false;m.count=m.all=0;m.onBeforeRender=()=>{m.count=0};m.onAfterRender=()=>{m.count=m.all};return m}
let camY=2;      // how high the camera is (game.js)
function updatePlants(scene,x,z,dt){
  wind.value+=dt;grassT-=dt;treeT-=dt;
  if(grassT<0){grassT=.1;const todo=[];const N=HALF*2/GC;const gx=Math.floor((x+HALF)/GC),gz=Math.floor((z+HALF)/GC);for(let i=Math.max(0,gx-6);i<=Math.min(N-1,gx+6);i++)for(let j=Math.max(0,gz-6);j<=Math.min(N-1,gz+6);j++){const k=j*N+i,cx=-HALF+(i+.5)*GC,cz=-HALF+(j+.5)*GC,d=Math.hypot(cx-x,cz-z);let c=plants.chunks[k];
    if(d>72||!plants.dens){continue}if(!c){todo.push([d,i,j,k]);continue}
    showGrass(c,d)}
    // squares left behind, also after a jump to somewhere else
    for(const k of grassLive){const d=Math.hypot(-HALF+(k%N+.5)*GC-x,-HALF+(Math.floor(k/N)+.5)*GC-z);if(d>72||!plants.dens){const far=d>104;for(const m of plants.chunks[k]){m.visible=false;if(far){scene.remove(m);for(const g of m.two||[m.geometry])g.dispose();m.dispose()}}if(far){plants.chunks[k]=null;grassLive.delete(k)}}}
    grassWant=todo.filter(t=>t[3]!==grassJob?.w[3]).sort((a,b)=>a[0]-b[0]);if(!plants.warm){growGrass(scene,1e9);plants.warm=true}}
  // one kind of work per frame, so that it never adds up to a visible stop
  if(!partAhead(x,z)&&!growGrass(scene,grassWant.length>12?4:2))refineGround(x,z,1.2);
  if(treeT<0){treeT=.3;treeList.length=0;for(const t of plants.trees){const dx=t.x-x,dz=t.z-z,d=dx*dx+dz*dz;if(d<VIEW*VIEW)treeList.push(t)}treesNew=true;
    nearGround(x,z);nearParts(x,z,camY);
    for(const m of plants.far2)m.visible=Math.hypot(m.cx-x,m.cz-z)<m.cr+VIEW;
    for(const m of plants.rooms)m.visible=Math.hypot(m.cx-x,m.cz-z)<ROOMVIEW*(.5+plants.detail*.5);
    for(const m of plants.clutter)m.visible=Math.hypot(m.cx-x,m.cz-z)<CLUTTERVIEW*plants.detail+42}
}
const NEARN=260,FARN=1500,VIEW=262;plants.far2=[];plants.rooms=[];plants.clutter=[];plants.detail=1;     // rooms: the insides of houses, only drawn from near by      // VIEW: nothing is drawn beyond the fog. far2: pieces of the world that are hidden when far away
plants.nearD=46;
const ROOMVIEW=60,CLUTTERVIEW=80;

// ---- the map ----
const crates0=[],stacked=[];
function buildWorld(scene,mat){
  const R=rng(7331),CH=80,chunks=new Map(),at=(x,z)=>{if(part){part.M=null;return part}const k=Math.floor((x+HALF)/CH)+','+Math.floor((z+HALF)/CH);if(!chunks.has(k))chunks.set(k,new BigBuild());const b=chunks.get(k);b.M=null;return b};
  const tint=(c,k)=>lin(c).multiplyScalar(k);
  buildGround(scene);
  // roads: worn asphalt, white edge lines, cracks, patches
  const tar='#45474a',flatB=(x,z,y,w,d,c,ry=0)=>at(x,z).box(x,y,z,w,.012,d,c,ry);
  for(let v=-150;v<150;v+=10){at(v,0).box(v+5,.01,0,10,.08,8,tar);if(Math.abs(v+5)>6)at(0,v).box(0,.01,v+5,8,.08,10,tar);
    for(let s=0;s<10;s+=2){const m=v+s+1;if(Math.abs(m)<5)continue;for(const q of[-1,1]){if(R()<.88){const l=1.7+R()*.35;if(!mouthAt(m,q*3.65))flatB(m,q*3.65,.062,l,.13,'#cfcdc3')}if(R()<.88)flatB(q*3.65,m,.062,.13,1.7+R()*.35,'#cfcdc3')}}
    if(Math.abs(v+5)>6){flatB(v+5,0,.062,3.6,.14,'#c9a94a');flatB(0,v+5,.062,.14,3.6,'#c9a94a')}}
  at(0,0).box(0,.012,0,12.6,.084,12.6,tar);at(0,0).box(0,.012,0,8,.084,20,tar);
  for(let i=0;i<150;i++){const t=(R()-.5)*296,o=(R()-.5)*6.6,h=R()<.5,x=h?t:o,z=h?o:t,a=R()*3;if(R()<.3)flatB(x,z,.056,.8+R()*2,.6+R()*1.6,R()<.5?'#3a3c3f':'#505255',a);else{let px=x,pz=z,an=a;for(let k=0;k<4;k++){const l=.3+R()*.7;px+=Math.sin(an)*l/2;pz+=Math.cos(an)*l/2;flatB(px,pz,.058,.035,l,'#2b2c2e',an);px+=Math.sin(an)*l/2;pz+=Math.cos(an)*l/2;an+=(R()-.5)*1.3}}}
  for(const s of[-1,1])for(const[a,b]of[[-74,-6],[6,74]])for(let x=a+1;x<b;x+=2){if(yardCut(x+.97,s*5)){R();R();continue}at(x,s*5).box(x+.97,.06+R()*.02,s*5.1,1.95,.16,2,tint('#97958a',.9+R()*.18));at(x,s*5).box(x+.97,.05,s*4.02,1.95,.2,.18,'#aeaba0')}
  const splat=(x,z,s)=>{const y=height(x,z);for(let i=0;i<6;i++){const a=R()*6.3,d=R()*s;at(x,z).cyl(x+Math.sin(a)*d,y+.068+i*.002,z+Math.cos(a)*d,s*(.15+R()*.4),s*(.15+R()*.4),.006,i%2?'#2a0b0a':'#35100d',7,.6+R()*.5,0,0,R()*3)}};
  for(const[x,z,s]of[[-30,1.2,1],[-27,.6,.5],[-24.6,.2,.4],[-22.6,.3,.35],[31,-.4,.9],[1.5,20,.8],[1,17,.4],[-1.6,-29,.9],[88,-73,1],[-60,-9,.7],[18,-10.4,.8],[50,1,.6]])splat(x,z,s);
  for(const s of[-1,1]){for(let i=-3;i<=3;i++){if(Math.abs(i)<2)continue;for(const[x,z]of[[s*139,i*2.2],[i*2.2,s*139]]){const h=x===s*139;at(x,z).M=mat4(x,0,z,1,1,1,h?Math.PI/2:0);const b=chunks.get(Math.floor((x+HALF)/CH)+','+Math.floor((z+HALF)/CH));b.extr([[-.38,0],[-.38,.22],[-.14,.42],[-.1,1],[.1,1],[.14,.42],[.38,.22],[.38,0]],2.1,tint(i%2?'#a9a498':'#98948a',.95));b.box(0,.8,0,1.2,.16,.24,'#b8532f');b.M=null;solidBox(x,z,h?.6:2,h?2:.6,0,1.1)}}}

  // houses. face: side the front door is on. Even sizes keep doors on the path grid.
  const cabs=[];                  // bathroom cabinets, made into boxes when all the others have their numbers
  // inside a barn (14 x 10 along its front): stalls, troughs, tools, a barrow, feed sacks. Nothing to search; the doorway stays clear
  function barn(b,x,z,ns,bs,farm){
    const W=(a,t)=>ns?[x+a,z+bs*t]:[x+bs*t,z+a],wood='#6e4c30',straw='#c9a64c';
    const at2=(a,t,la,lt,y0,y1,col,solid_)=>{const[X,Z]=W(a,t),wx=ns?la:lt,wz=ns?lt:la;b.box(X,(y0+y1)/2,Z,wx,y1-y0,wz,col);if(solid_)solidBox(X,Z,wx,wz,0,y1)};
    // stalls along one end, each open towards the middle, with straw and a trough. The farm's round hay bales lie in the rest of its end
    for(const t of farm?[-2.4,0]:[-2.4,0,2.4,4.6]){for(const y of[.55,.95,1.3])at2(-5.75,t,1.9,.08,y,y+.14,tint(wood,.85+hash(t,y)*.3));at2(-4.85,t,.14,.14,0,1.5,wood);const[X,Z]=W(-5.75,t);solidBox(X,Z,ns?1.9:.14,ns?.14:1.9,0,1.44)}
    for(const t of farm?[-3.5,-1.2]:[-1.2,1.2,3.5]){for(let i=0;i<14;i++)at2(-5.9+hash(i,t)*1.2,t-.8+hash(t,i)*1.6,.35,.05,.135+i*.001,.15+i*.001,tint(straw,.75+hash(i,i)*.4));at2(-6.45,t,.45,1.3,.35,.6,'#5a4129',true);at2(-6.45,t,.33,1.18,.6,.605,'#8f7f45')}
    // pitchforks and a shovel hung on the back wall
    at2(-2.6,4.68,1.4,.05,1.75,1.83,wood);
    for(const[a,head]of[[-3,'fork'],[-2.6,'shovel'],[-2.2,'fork']]){at2(a,4.64,.05,.04,.5,1.9,'#8d6a45');if(head==='fork'){at2(a,4.64,.26,.03,.48,.52,'#5b6064');for(const u of[-.12,0,.12])at2(a+u,4.64,.025,.025,.2,.5,'#5b6064')}else at2(a,4.64,.24,.03,.22,.52,'#5b6064')}
    // a wheelbarrow, and sacks of feed
    {const[X,Z]=W(2.4,3.6);b.M=mat4(X,0,Z,1,1,1,ns?.25:Math.PI/2+.25);b.box(0,.5,0,.95,.3,.62,'#4d6a74');b.box(0,.655,0,.85,.012,.52,'#2f3f45');b.cyl(.55,.28,0,.19,.19,.1,'#26282a',12,1,Math.PI/2);for(const e of[-1,1]){b.box(-.2,.42,e*.24,1.5,.045,.045,wood,0,0,.06);b.box(-.35,.2,e*.24,.05,.4,.05,wood)}b.M=null;solidBox(X,Z,ns?1.3:.7,ns?.7:1.3,0,.7)}
    for(const[a,t,y]of[[3.6,4.35,0],[4.3,4.35,0],[3.95,4.35,.34]]){const[X,Z]=W(a,t);b.bev(X,.3+y,Z,ns?.66:.52,.34,ns?.52:.66,tint('#b0a07c',.85+hash(a,y)*.25))}
    {const[X,Z]=W(3.95,4.35);solidBox(X,Z,ns?1.4:.55,ns?.55:1.4,0,.85)}
  }
  function house(x,z,w,d,face,wall,top,o={}){
    const b=at(x,z),H=o.h||3,T=.24,flat=o.flat,ns=face==='n'||face==='s',trim=o.trim||'#ddd6c4',rowH=flat?.6:.27;
    b.box(x,.0,z,w+.3,.22,d+.3,'#7b776d');b.box(x,.09,z,w-.1,.08,d-.1,o.floor||'#7d5d3e');
    if(!o.floor)for(let i=-w/2+.6;i<w/2-.2;i+=.8)b.box(x+i,.132,z,.03,.01,d-.4,'#5a4129');
    const out={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]};
    const home=o.shop||o.empty?null:{x,z,w,d,face,ops:[],col:tint(flat?'#54646b':'#6b3f2c',1)};if(home)homes.push(home);
    const dw={x,z,w,d,H,face,home,ops:[],shop:!!o.shop,flat:!!flat,loot:o.loot,empty:!!o.empty};dwellings.push(dw);
    const side=(s,ops)=>{
      const hor=s==='n'||s==='s',L=hor?w:d,sg=out[s][hor?1:0],f=hor?(s==='n'?z-d/2+T/2:z+d/2-T/2):(s==='w'?x-w/2+T/2:x+w/2-T/2),c=hor?x:z;
      const bar=(a0,a1,y0,y1,col,t=T,df=0)=>{const m=c+(a0+a1)/2,l=a1-a0;if(l<=0)return;hor?b.box(m,(y0+y1)/2,f+df,l,y1-y0,t,col):b.box(f+df,(y0+y1)/2,m,t,y1-y0,l,col)};
      const piece=(a0,a1,y0,y1)=>{if(a1-a0<=0)return;for(let r=Math.floor(y0/rowH+.001);r*rowH<y1-.001;r++){const a=Math.max(y0,r*rowH),e=Math.min(y1,(r+1)*rowH),k=(.9+hash(r,x+z)*.16)*(a<.5?.8:1);bar(a0,a1,a,e,tint(wall,k),T-(flat?0:.02));if(!flat)bar(a0,a1,a,a+.035,tint(wall,k*.62),T+.03)}};
      const hit=(a0,a1,y0,y1)=>{const m=c+(a0+a1)/2,l=a1-a0;if(l>0){hor?solidBox(m,f,l,T,y0,y1):solidBox(f,m,T,l,y0,y1);if(!still)cols[cols.length-1].wall=1}};
      for(const q of ops)if(q.k!=='o')dw.ops.push({side:s,c:q.c,w:q.w,k:q.k});
      let p=-L/2;for(const q of[...ops].sort((a,b)=>a.c-b.c)){const a=q.c-q.w/2,e=q.c+q.w/2;piece(p,a,0,H);hit(p,a,0,H);
        const hi=q.k==='d'?(q.h||2.3):2.15;piece(a,e,hi,H);hit(a,e,hi,H);
        if(q.k==='w'){piece(a,e,0,1);hit(a,e,0,1);bar(a-.12,e+.12,.92,1.03,trim,T+.2);bar(a-.1,e+.1,2.12,2.26,trim,T+.12);const mode=hash(q.c+x,z+L);
          if(home)q.op={k:'w',hor,c:c+q.c,f,sg,w:q.w,b:mode<.45};if(home||mode>=.45)panes.push(hor?[c+q.c,f,1,q.w,1.03,2.12]:[f,c+q.c,0,q.w,1.03,2.12]);if(mode<.45){if(!home)for(let k=0;k<3;k++){const y=1.2+k*.36,m=c+(a+e)/2,l=e-a+.35,rz=(hash(k+x,z+q.c)-.5)*.24;hor?b.box(m,y,f+sg*.17,l,.17,.04,tint('#77583a',.8+k*.15),0,0,rz):b.box(f+sg*.17,y,m,.04,.17,l,tint('#77583a',.8+k*.15),0,rz,0)}}
          else{bar((a+e)/2-.025,(a+e)/2+.025,1,2.15,trim,.07);bar(a,e,1.55,1.6,trim,.07)}if(home&&mode<.45){bar((a+e)/2-.025,(a+e)/2+.025,1,2.15,trim,.07);bar(a,e,1.55,1.6,trim,.07)}}
        for(const v of[a,e])bar(v-.07,v+.07,q.k==='d'?0:1,hi,trim,T+.12);
        if(q.k==='o')bar(a-.1,e+.1,hi,hi+.14,trim,T+.12);else if(q.k==='d'){bar(a-.1,e+.1,hi,hi+.14,trim,T+.12);if(home)q.op={k:'d',hor,c:c+q.c,f,sg,w:q.w,ang:1.15+hash(x,q.c)*.4};else if(q.w<=2&&!o.nowin){const ang=1.15+hash(x,q.c)*.4,hx=c+a+.1,ln=q.w*.48,cc=tint(flat?'#54646b':'#6b3f2c',1);const dx=Math.cos(ang)*ln/2,dz=-sg*Math.sin(ang)*ln/2;hor?b.box(hx+dx,1.17,f+dz-sg*.1,ln,2.2,.07,cc,Math.atan2(-dz,dx)):b.box(f+dz-sg*.1,1.17,hx+dx,ln,2.2,.07,cc,Math.atan2(-dx,dz))}}
        p=e}
      piece(p,L/2,0,H);hit(p,L/2,0,H);if(home)for(const q of ops)if(q.op)home.ops.push(q.op)};          // in the order given: saves count them
    const L=ns?w:d,D=ns?d:w,op={n:'s',s:'n',e:'w',w:'e'}[face];
    // the plan. A (a,t) of the plan in the world, and a direction
    const kind=o.empty?null:o.diner?'diner':o.shop?'shop':o.loot==='med'||o.loot==='mil'?o.loot:'home',bs=face==='s'||face==='e'?-1:1,no=dwellings.length-1,
      P=kind&&floorPlan(kind,L,D,no%3===2||no%7===1?1:0,no%2?-1:1),
      W=(a,t)=>ns?[x+a,z+bs*t]:[x+bs*t,z+a],V=(a,t)=>ns?[a,bs*t]:[bs*t,a];
    const HS=kind==='home'?homeShape(P,x,z,L,D,no%3===2||no%7===1?1:0,no%2?-1:1):null;
    side(face,[...(L>=8&&!o.nowin?[{c:P?P.front[0]:-3.5,w:o.shop?2.4:1.4,k:'w'}]:[]),{c:0,w:o.door||2,k:'d',h:o.doorh},...(L>=8&&!o.nowin?[{c:P?P.front[2]:3.5,w:o.shop?2.4:1.4,k:'w'}]:[])]);
    side(op,o.nowin?[]:[{c:P.back[0],w:1.4,k:'w'},{c:P.back[1],w:2,k:'d'}]);
    for(const s of ns?['e','w']:['n','s']){const i=s==='e'||s==='s'?0:1,g=HS?.wing[i];          // i: 0 the wall at a=+L/2, 1 the other
      side(s,o.nowin?[]:[{c:P?bs*(g?.win??P.side[i]):0,w:1.5,k:'w'},...(g?[{c:bs*(g.door[0]+g.door[1])/2,w:g.door[1]-g.door[0],k:'o'}]:[])])}
    for(const s of[-1,1])for(const t of[-1,1])b.box(x+s*(w/2-.08),H/2,z+t*(d/2-.08),.26,H,.26,flat?tint(wall,.75):trim);
    if(flat){b.box(x,H+.15,z,w+.3,.3,d+.3,tint(top,.8));for(const s of[-1,1]){b.box(x,H+.55,z+s*(d/2),w+.3,.5,.3,wall);b.box(x+s*(w/2),H+.55,z,.3,.5,d+.3,wall);b.box(x,H+.83,z+s*(d/2),w+.45,.08,.42,trim);b.box(x+s*(w/2),H+.83,z,.42,.08,d+.45,trim)}solidBox(x,z,w,d,H,H+.5);
      b.box(x+w*.2,H+.74,z-d*.2,1.4,.9,1.1,'#8b918c');b.cyl(x+w*.2,H+1.22,z-d*.2,.4,.4,.08,'#3a3f40',9);b.cyl(x-w*.3,H+.8,z+d*.2,.12,.12,1,'#777c78',7);
      const v=out[face],fx=x+v[0]*(w/2+.75),fz=z+v[1]*(d/2+.75);for(let i=0;i<7;i++){const t=(i-3)*1.05;ns?b.box(fx+t,2.62,fz,1.05,.06,1.5,i%2?'#d9d2c0':top,0,v[1]*.22):b.box(fx,2.62,fz+t,1.5,.06,1.05,i%2?'#d9d2c0':top)}}
    else{const rh=o.rh||2.4,l=(ns?w:d)+1,sp=(ns?d:w)/2+.55,n=6,an=Math.atan2(rh,sp),sl=Math.hypot(rh,sp)/n;b.box(x,H+.04,z,w,.08,d,'#b9ae98');b.M=mat4(x,H,z,1,1,1,ns?0:Math.PI/2);
      b.roof(0,0,0,(ns?w:d)-.1,rh-.2,(ns?d:w),tint(wall,.85));for(const s of[-1,1]){for(let k=0;k<n;k++){const t=(k+.5)/n;for(let j=0;j<4;j++)b.box((j-1.5)*l/4,rh*(1-t)+.06,s*sp*t,l/4+.01,.09,sl*1.16,tint(top,.78+hash(k*3+j,x+s)*.36),0,s*(an-.07))}b.box(0,.02,s*(sp+.06),l,.13,.1,'#8f8b80');for(const e of[-1,1])b.box(e*(l/2),rh/2+.02,s*sp/2,.1,.2,Math.hypot(rh,sp),trim,0,s*an)}
      b.box(0,rh+.12,0,l,.1,.34,tint(top,.7));b.M=null;solidBox(x,z,w,d,H,H+rh*.6);
      if(!o.nochim&&!HS){const cx=x+w*.25,cz=z+(ns?-d*.18:d*.25);for(let i=0;i<7;i++)b.box(cx,H+.4+i*.36,cz,.72+(i>5?.14:0),.35,.72+(i>5?.14:0),tint('#80463a',.8+hash(i,x)*.35))}
      if(!o.empty){const v=out[face],px=x+v[0]*(w/2+.9),pz=z+v[1]*(d/2+.9);b.M=mat4(px,0,pz,1,1,1,ns?0:Math.PI/2);const g=ns?v[1]:v[0];b.box(0,.05,0,3.8,.16,1.9,'#8a6a48');decks.push(ns?[px-1.9,px+1.9,pz-.95,pz+.95]:[px-.95,px+.95,pz-1.9,pz+1.9]);for(let i=-4;i<=4;i++)b.box(i*.42,.135,0,.02,.012,1.9,'#5b432c');b.box(0,.0,g*1.15,1.8,.1,.5,'#8d897e');for(const e of[-1,1]){b.box(e*1.75,1.25,g*.8,.13,2.5,.13,trim);b.box(e*1.75,.8,-g*.05,.06,.07,1.6,trim);for(let i=0;i<5;i++)b.box(e*1.75,.45,-g*.75+g*i*.33,.05,.7,.05,trim)}b.box(0,2.62,g*.05,4.1,.1,2.2,tint(top,.95),0,g*.2);b.M=null;for(const e of[-1,1])solid({x:px+(ns?e*1.75:v[0]*.8),z:pz+(ns?v[1]*.8:e*1.75),r:.1,y0:0,y1:2.5})}}
    if(o.empty){barn(b,x,z,ns,bs,x===-85);return}
    const med=o.loot==='med',mil=o.loot==='mil',IW=.16,plaster=med?'#ced6d2':mil?'#a9ad9a':['#cfc6ae','#c3c9bd','#d3c3ac','#c6c6c2'][no%4];
    dw.plan=P&&{v:no%3===2||no%7===1?1:0,m:no%2?-1:1};
    // floors of the wet rooms and kitchens are tiled
    dw.rooms=P.rooms.map(([k,a0,a1,t0,t1])=>{const[X0,Z0]=W(a0,t0),[X1,Z1]=W(a1,t1),r=[Math.min(X0,X1),Math.max(X0,X1),Math.min(Z0,Z1),Math.max(Z0,Z1)];
      if(k==='bath'||k==='kitchen'){const cw=.55,nx=Math.round((r[1]-r[0])/cw),nz=Math.round((r[3]-r[2])/cw),sx=(r[1]-r[0])/nx,sz=(r[3]-r[2])/nz,A=k==='bath'?'#b7c3c2':'#b9ac8e',B=k==='bath'?'#8fa2a4':'#8a7258';for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)b.box(r[0]+(i+.5)*sx,.133,r[2]+(j+.5)*sz,sx,.008,sz,tint((i+j)%2?B:A,.94+hash(i,j+no)*.1))}
      return{k,r}});
    // inner walls, with their doorways
    dw.doors=[];
    for(const[along,line,from,to,doors]of P.walls){
      const hor=along===ns,seg=(a0,a1,y0,y1,col,t=IW)=>{if(a1-a0<.01)return;const m=(a0+a1)/2,[X,Z]=along?W(m,line):W(line,m);b.box(X,(y0+y1)/2,Z,hor?a1-a0:t,y1-y0,hor?t:a1-a0,col)},
        hit=(a0,a1,y0,y1)=>{if(a1-a0<.01)return;const m=(a0+a1)/2,[X,Z]=along?W(m,line):W(line,m),wd=hor?a1-a0:IW,dp=hor?IW:a1-a0;solidBox(X,Z,wd,dp,y0,y1);if(!still)cols[cols.length-1].wall=1;if(y0<1&&!still)parts.push([X-wd/2,X+wd/2,Z-dp/2,Z+dp/2])},
        lim=along?L/2-.24:D/2-.24,piece=(a0,a1,y0,y1)=>{seg(a0,a1,y0,y1,tint(plaster,.93+hash(a0+line,no)*.1));if(y0<.5)seg(a0,a1,.13,.27,'#6d5a44',IW+.03);hit(a0,a1,y0,y1)};
      let p=Math.max(from,-lim);const end=Math.min(to,lim);
      for(const[a0,a1]of[...doors].sort((u,v)=>u[0]-v[0])){piece(p,a0,0,H);seg(a0,a1,2.3,H,tint(plaster,.95));hit(a0,a1,2.3,H);
        for(const v of[a0,a1])seg(v-.05,v+.05,.13,2.3,trim,IW+.07);seg(a0-.05,a1+.05,2.3,2.38,trim,IW+.07);
        const[X,Z]=along?W((a0+a1)/2,line):W(line,(a0+a1)/2);dw.doors.push({x:X,z:Z,hor,w:a1-a0});p=a1}
      piece(p,end,0,H)}
    if(HS)shapeHouse(HS,{b,x,z,W,V,ns,bs,L,D,H,wall,top,trim,rowH,dw,rh:o.rh||2.4,tint,at});
    // a thing of the plan: where it is and which way it faces (towards the room). back: how far its middle is from the wall
    const spot=(p,back)=>{const[a,t,fa,ft]=p,[X,Z]=W(a+fa*back,t+ft*back),[dx,dz]=V(fa,ft);return{x:X,z:Z,ry:Math.atan2(dx,dz),e:Math.abs(dx)>.5}};
    const block=(q,wd,dp,y1,y0=0)=>solidBox(q.x,q.z,q.e?dp:wd,q.e?wd:dp,y0,y1);
    const set=(q,fn)=>{b.M=mat4(q.x,0,q.z,1,1,1,q.ry);fn();b.M=null};
    if(P.bath){const B=P.bath,white='#d8dcd6';
      {const q=spot(B.toilet,.34);set(q,()=>{b.box(0,.32,.05,.3,.36,.34,white);b.cyl(0,.52,.08,.22,.17,.1,white,12,1.15);b.cyl(0,.578,.08,.15,.15,.012,'#5d6f70',12,1.15);b.box(0,.72,-.23,.46,.4,.18,white);b.box(0,.94,-.23,.5,.04,.22,'#c3c8c2');b.box(.16,.9,-.13,.08,.03,.03,'#8d9490')});block(q,.52,.66,1)}
      {const q=spot(B.sink,.23);set(q,()=>{b.cyl(0,.5,-.04,.07,.11,.74,white,10);b.box(0,.9,0,.62,.14,.46,white);b.box(0,.974,.03,.46,.012,.3,'#7f969c');b.box(0,1.04,-.17,.04,.13,.04,'#8d9490');b.box(0,1.09,-.12,.035,.035,.12,'#8d9490')});block(q,.62,.46,1)
        const c=spot(B.sink,.12);hollow(b,c.x,1.3,c.z,c.ry,.64,.24,.62,'#c9d2d0');if(!still)cabs.push(c)}
      if(B.tub){const q=spot(B.tub,.4);set(q,()=>{b.box(0,.2,0,1.9,.14,.78,white);for(const s of[-1,1]){b.box(0,.43,s*.35,1.9,.4,.09,white);b.box(s*.91,.43,0,.09,.4,.78,white)}b.box(0,.285,0,1.72,.03,.6,'#9fb0ae');b.box(-.86,.72,0,.04,.2,.04,'#8d9490');b.box(-.78,.8,0,.18,.04,.04,'#8d9490')});block(q,1.9,.8,.65)}}
    if(o.shop){for(const[sx,t0,t1]of P.shelves)if(ns){const l=t1-t0,sz=z+bs*(t0+t1)/2;solidBox(x+sx,sz,.8,l,0,1.7);b.box(x+sx,.95,sz,.08,1.7,l,'#8d8a7e');box(x+sx,sz,.8,l,'shelf');const rack=boxes[boxes.length-1].rack=[];for(const y of[.25,.8,1.35]){b.box(x+sx,y,sz,.8,.05,l,'#b9b4a4');for(const e of[-1,1])rack.push({x:x+sx+e*.23,y:y+.025,z:sz,len:l-.1,ax:'z'});for(let i=0;i<9;i++)if(R()<.6){R();R();R()}}}}
    else{
      // the bed, head against the wall
      if(mil){const q=spot(P.bed,.45);home.bed={x:q.x,z:q.z,hw:q.e?.45:.9,hd:q.e?.9:.45};set(q,()=>{const C='#4b4438';b.box(0,.33,0,1.8,.24,.84,'#3a342b');b.bev(0,.66,-.3,1.8,.5,.24,C);for(const u of[-1,1]){b.bev(u*.82,.54,0,.18,.34,.86,C);b.box(u*.8,.17,.3,.08,.1,.08,'#26282a')}for(const u of[-1,1])b.bev(u*.36,.51,.08,.7,.14,.62,'#575043');b.bev(-.52,.66,.02,.36,.14,.4,'#8a8c7a',.2)});block(q,1.8,.86,.7)}
      else{const q=spot(P.bed,.85),fr=med?'#9aa0a0':'#6d513a';home.bed={x:q.x,z:q.z,hw:q.e?.85:.65,hd:q.e?.65:.85};set(q,()=>{if(med)for(const u of[-.58,.58])for(const v of[-.78,.78])b.box(u,.25,v,.06,.26,.06,fr);if(!med)for(const u of[-.59,.59])for(const v of[-.79,.79])b.box(u,.29,v,.09,.39,.09,fr);b.box(0,med?.485:.505,0,1.3,.05,1.7,fr);b.box(0,.575,0,1.2,.09,1.6,med?'#dcdcd2':'#b7b19d');b.box(0,.63,.22,1.24,.06,1.12,med?'#7f9aa0':'#55707f');b.box(0,.66,-.55,.7,.1,.35,med?'#eceae0':'#dcd6c6');b.box(0,.6,-.82,1.34,.6,.06,med?fr:'#5f422b')});block(q,1.3,1.7,.65);bedRoom(q.x,.1,q.z,q.ry,1.3,1.7,.38)}
      const[tx,tz]=W(...P.table);home.table={x:tx,z:tz,hw:.6,hd:.6};home.radioAt=P.radio;
      {const fc=med?'#c9d2d0':mil?'#5c6862':'#cfcbbd',F=spot(P.tall,.36),K=spot(P.low,.37);
        hollow(b,F.x,.1,F.z,F.ry,.7,.72,1.75,fc);block(F,.7,.72,1.75);box(F.x,F.z,F.e?.72:.7,F.e?.7:.72,med?'medbox':mil?'locker':'fridge');fitDoors(F.x,.1,F.z,F.ry,.7,.72,1.75,fc);
        hollow(b,K.x,.1,K.z,K.ry,1.14,.74,.86,med||mil?'#8a918d':'#7d5c3c');block(K,1.14,.74,.86);set(K,()=>b.box(0,.99,0,1.2,.06,.8,med||mil?'#b7bab3':'#a59b86'));box(K.x,K.z,K.e?.74:1.14,K.e?1.14:.74,med?'medbox':mil?'locker':'cupboard');fitDoors(K.x,.1,K.z,K.ry,1.14,.74,.86,med||mil?'#a0a6a1':'#91704b')}
      {const q=spot(P.third,.3),c=Math.cos(q.ry),sn=Math.sin(q.ry),at2=(u,v)=>[q.x+c*u+sn*v,q.z-sn*u+c*v],C='#5f422b';
        box(q.x,q.z,q.e?.6:1.3,q.e?1.3:.6,med?'medbox':mil?'locker':'wardrobe');if(!med){roomyBox(b,q.x,.1,q.z,q.ry,1.3,.6,1.9,mil?'#5c6862':C);fitRoomy(q.x,.1,q.z,q.ry,1.3,.6,1.9,mil?'#67736c':'#7a5a3c',mil)}const rack=med?boxes[boxes.length-1].rack=[]:0;block(q,1.3,.6,1.9);
        if(med)set(q,()=>{b.box(0,1.05,-.275,1.3,1.9,.05,'#4a3322');for(const e of[-1,1])b.box(e*.625,1.05,0,.05,1.9,.6,C);b.box(0,1.975,0,1.34,.05,.62,C);for(const y of[.14,.5,1,1.5])b.box(0,y,0,1.2,.05,.56,'#7a5a3c')});
        if(med)for(const y of[.14,.5,1,1.5]){const[X,Z]=at2(0,.02);rack.push({x:X,y:y+.025,z:Z,len:1.18,ax:q.e?'z':'x'})}}
      // the table: the group's workbench stands on it
      b.box(tx,.8,tz,1.2,.08,1.2,'#9a7049');for(const a of[-1,1])for(const c of[-1,1])b.box(tx+a*.5,.43,tz+c*.5,.07,.7,.07,'#6d4c30');solidBox(tx,tz,1.2,1.2,0,.74);
    }
    {if(P.stove){const q=spot(P.stove,.33);set(q,()=>{ovenIn(b,.27,.62,.42,.62,'#cfcbbd');b.box(0,.94,0,.62,.06,.62,'#cfcbbd');lateBox(q.x,.27,q.z,q.ry,.46,.62,.42,OVEN,'oven','oven',{rack:[{x:q.x,y:.27+.19,z:q.z,len:.38,ax:q.e?'z':'x'}]});b.box(0,.985,0,.66,.03,.66,'#2c2f30');for(const u of[-.16,.16])for(const v of[-.15,.16])b.cyl(u,1.008,v,.1,.1,.016,'#151718',12);for(let i=0;i<4;i++)b.box(-.21+i*.14,.89,.322,.06,.06,.022,'#4b5052');b.box(0,1.14,-.29,.66,.28,.05,'#c3bfb2')});block(q,.66,.66,1.02)}
      if(P.basin){const q=spot(P.basin,.33);set(q,()=>{for(const u of[-.29,.29])for(const v of[-.27,.27])b.box(u,.53,v,.05,.8,.05,'#6d6a63');b.box(0,.93,0,.68,.1,.64,'#b9bcb4');b.box(0,.984,.04,.46,.01,.4,'#6f7c7e');b.box(0,1.05,-.24,.04,.16,.04,'#8d9490');b.box(0,1.12,-.16,.035,.035,.18,'#8d9490');b.box(.2,1.0,.1,.14,.012,.14,'#d9d2bc');b.cyl(.2,1.04,.1,.05,.04,.07,'#7a4a34',9)});block(q,.68,.64,1)}}
    // the police station's holding cell: bars across the room, the door left open, a steel bench inside
    if(P.cell){const[a0,a1,t,d0,d1]=P.cell,bar=(u0,u1)=>{if(u1-u0<.05)return;const[X,Z]=W((u0+u1)/2,t),len=u1-u0,box2=(y,h)=>b.box(X,y,Z,ns?len:.05,h,ns?.05:len,'#4b5052');box2(.2,.05);box2(2.28,.08);for(let u=u0+.06;u<u1;u+=.14){const[px,pz]=W(u,t);b.box(px,1.22,pz,.03,2.14,.03,'#6a7072')}solidBox(X,Z,ns?len:.08,ns?.08:len,0,2.3)};
      bar(a0,d0);bar(d1,a1);const q=spot([d0-a0>a1-d1?(a0+d0)/2:(a1+d1)/2,3.76+(D/2-5),0,-1],.24);set(q,()=>{b.box(0,.45,0,1.2,.07,.44,'#8b918c');for(const u of[-.5,.5])b.box(u,.28,-.04,.08,.3,.32,'#565d5c')});block(q,1.2,.46,.5)}
    for(let i=0;i<6;i++)b.box(x+(R()-.5)*(w-2),.15,z+(R()-.5)*(d-2),.2+R()*.3,.02,.15+R()*.3,['#cfc8b4','#8d6b48','#6e685c'][R()*3|0],R()*3);
    for(const[a,t]of P.loot.slice(0,o.n||2)){const[X,Z]=W(a,t);loot.push({x:X,z:Z,k:o.loot||'town'})}
  }
  const cream='#c9b995',blue='#71868f',red='#8a5646',white='#c9c6ba',green='#7a8868',slate='#495158',brown='#59402f',rust='#74443a';
  house(-62,-16,10,8,'s',cream,rust);house(-44,-16,10,8,'s',blue,slate);house(-26,-17,12,10,'s',red,'#6d6a63',{flat:1,shop:1,n:3});
  house(20,-17,12,10,'s','#9ea7ab','#5b6268',{flat:1,loot:'mil',floor:'#7d8387',n:3});house(40,-16,10,8,'s',green,brown);house(60,-16,10,8,'s',white,rust);
  house(-62,16,10,8,'n',white,slate);house(-44,16,10,8,'n',green,brown);house(-24,16,10,8,'n',cream,slate);house(60,16,10,8,'n',blue,brown);
  house(20,17,12,10,'n','#dcdcd4','#a24434',{flat:1,loot:'med',floor:'#b9bfbd',n:3});
  house(-16,44,8,10,'e',red,slate);house(-16,66,8,10,'e',cream,brown);house(16,44,8,10,'w',blue,rust);house(16,66,8,10,'w',green,slate);
  house(-16,-46,8,10,'e',white,brown);house(16,-46,8,10,'w',cream,rust);house(-16,-68,8,10,'e',blue,slate);
  house(-85,85,10,8,'s','#7b5636','#4d5a45',{trim:'#5a3d26'});
  // signs
  const sign=(x,z,t,ry=0)=>{const b=at(x,z);b.box(x,3.75,z,4.4,.8,.12,t,ry)};
  sign(-26,-11.7,'#d3ab3c');sign(20,-11.7,'#2f5d8f');{const b=at(20,11.7);b.box(20,3.75,11.7,1.6,1.6,.12,'#f0eee6');b.box(20,3.75,11.62,1.1,.3,.1,'#c5332a');b.box(20,3.75,11.62,.3,1.1,.1,'#c5332a')}
  // gas station
  {decks.push([32,48,9,21,.08]);const b=at(40,17);b.box(40,4.3,14,12,.5,7,'#e6e1d3');b.box(40,4.3,14,12.1,.22,7.1,'#cf4327');solidBox(40,14,12,7,4,4.6);
   for(const x of[35.5,44.5]){b.box(x,2.1,14,.35,4,.35,'#cfcabc');solidBox(x,14,.35,.35,0,4)}for(const x of[38,42]){solidBox(x,14,.7,.5,0,1.7)}loot.push({x:40,z:18,k:'town'})}
  // farm
  house(-85,-66,14,10,'s','#9c3f30','#5b5f63',{h:4,rh:3,door:4,doorh:3.2,nowin:1,empty:1,nochim:1,trim:'#e8e2d2'});loot.push({x:-89,z:-68,k:'mil'},{x:-81,z:-67,k:'town'});
  {const b=at(-74,-76);b.cyl(-73,4,-78,2,2,8,'#b8bcb8',10);b.cyl(-73,8.7,-78,.2,2.1,1.4,'#8d9490',10);solid({x:-73,z:-78,r:2,y0:0,y1:9});
   for(const[x,z]of[[-90,-68],[-88.6,-68.2],[-80,-69]]){b.cyl(x,.6,z,.6,.6,1.2,'#c9a64c',8,1,Math.PI/2);solid({x,z,r:.6,y0:0,y1:1.2})}
   for(let x=-119;x<-100;x+=2)for(let z=-97;z<-71;z+=1.6)if(R()<.7)sheaf(at(x,z),x,z,R()<.5?'#b99b45':'#8f9a3f')}
  // army camp
  {const b=at(95,-90),post=(x,z)=>{b.box(x,1.2,z,.14,2.4,.14,'#6d7468')};
   const fence=(a,c,e,f)=>{const n=Math.round(Math.hypot(e-a,f-c)/3),hz=c===f;for(let i=0;i<n;i++){const x=lerp(a,e,(i+.5)/n),z=lerp(c,f,(i+.5)/n),l=Math.hypot(e-a,f-c)/n;knock('c',x,z,()=>{post(lerp(a,e,i/n),lerp(c,f,i/n));post(lerp(a,e,(i+1)/n),lerp(c,f,(i+1)/n));for(const y of[.5,1.2,1.9])b.box(x,y,z,hz?l:.05,.07,hz?.05:l,'#8b9285');solidBox(x,z,hz?l:.1,hz?.1:l,0,1.5)},{n:hz?0:Math.PI/2})}};
   fence(73,-112,117,-112);fence(73,-112,73,-68);fence(117,-112,117,-68);fence(73,-68,90,-68);fence(100,-68,117,-68);
   for(const[x,z]of[[81,-104],[81,-95],[81,-86]]){solidBox(x,z,6,4,0,2);oldTents.push(cols[cols.length-1]);loot.push({x:x+1.6,z:z+.2,k:'mil'})}
   for(const[x,z,c]of[[108,-106,'#7b3f2f'],[108,-102.6,'#44606a']]){b.box(x,1.3,z,8,2.5,2.6,c);for(let i=-3;i<=3;i++)b.box(x+i*1.1,1.3,z+1.33,.12,2.3,.06,'#4a3a34');solidBox(x,z,8,2.6,0,2.6)}
   for(const s of[-1,1]){for(let i=0;i<4;i++)for(let k=0;k<3;k++)b.box(95+s*(3.6+i*.0)+(k%2)*.1,.18+k*.32,-66+i*1,.7,.3,.95,k%2?'#a8986c':'#b8a87a');solidBox(95+s*3.6,-64.5,.8,4,0,1.1)}
   for(const dx of[-1.3,1.3])for(const dz of[-1.3,1.3]){b.box(111+dx,2.5,-76+dz,.2,5,.2,'#6e4c30');solidBox(111+dx,-76+dz,.2,.2,0,5)}b.box(111,5,-76,3.6,.2,3.6,'#84603f');b.roof(111,7.2,-76,4,1,4,'#5b6440');for(const dx of[-1.6,1.6]){b.box(111+dx,5.6,-76,.12,1,3.4,'#84603f');b.box(111,5.6,-76+dx,3.4,1,.12,'#84603f')}for(const dx of[-1.6,1.6])for(const dz of[-1.6,1.6])b.box(111+dx,6.3,-76+dz,.12,2.2,.12,'#6e4c30');
   for(const[x,z]of[[97,-104],[98.2,-104.3],[97.5,-93],[104,-80]]){b.box(x,.5,z,1,1,1,'#66703f',x);b.box(x,.5,z,1.05,.15,1.05,'#454d2b',x);solidBox(x,z,1.1,1.1,0,1);box(x,z,1.1,1.1,'crate');boxes[boxes.length-1].ry=x}loot.push({x:97,z:-101,k:'mil'},{x:103,z:-104,k:'mil'},{x:109,z:-79,k:'mil'})}
  // vehicles: built facing +z, then turned into place
  // ride: a car that can be repaired and driven. It is built in carmodel.js; here it only keeps its place, so that everything placed at random after it stays where it was
  function car(x,z,ry,c,truck,ride,lift=0){const b=ride?new Build():at(x,z),y=height(x,z)+lift,L=truck?5.8:4.4,W=truck?2.2:1.82,tz=truck?-3:-2.35;box(x+Math.sin(ry)*tz,z+Math.cos(ry)*tz,.5,.5,truck?'crate':'trunk');if(ride){boxes[boxes.length-1].x=1e4;carSpots.push({x,z,ry,c,truck:!!truck})}const flat=hash(x,z)>.5;b.M=mat4(x,y,z,1,1,1,ry,0,flat?.035:0);if(!ride)boxes[boxes.length-1].boot={M:b.M.clone(),col:c,truck:!!truck,up:!truck&&hash(x*3,z)<.3};const WR=ride?null:wreckSet(x,z,truck,flat),inKnock=knocking;if(WR){WR.M??=b.M.clone();boxes[boxes.length-1].boot.W=WR;knocking=WR.body}let wn=0;      // opening.js gives a wreck its boot lid or tailgate
    const rust=(X,Y,Z,w,h,d)=>b.box(X,Y,Z,w,h,d,tint('#7a452b',.7+R()*.5)),dark='#1a1c1e';
    if(truck){b.extr([[-2.9,.55],[-2.9,.8],[1.1,.8],[1.1,.55]],1.2,'#2c2f2c');b.extr([[1.15,.55],[1.15,1.0],[2.35,1.0],[2.35,.55]],W,c);for(const s of[-1,1]){const M=b.M;b.M=M.clone().multiply(mat4(s*(W/2-.11),.55,0,1,1,1,0,0,s*.11)).multiply(mat4(0,-.55,0));b.extr([[2.3,.55],[2.3,1.6],[2.95,1.45],[3,.55]],.22,c);b.M=M}b.box(0,1,2.93,W*.72,.82,.1,c);b.box(0,.66,2.62,W*.72,.1,.66,dark);carEngine(b,1.08,2.5,1.3,1.35,.74);for(const s of[-1,1]){b.box(s*.74,1.29,2.7,.24,.42,.34,'#2f3233');b.box(s*.74,1.485,2.7,.2,.02,.28,'#4c5052')}b.box(0,1.68,1.17,W*.94,1.42,.06,c);b.extr([[1.12,2.35],[1.15,2.42],[1.9,2.44],[2.1,2.36]],W*.93,c,W*.86);
      b.box(0,1.012,1.76,W*.9,.02,1.1,'#2b2a24');b.box(0,1.62,1.21,W*.88,1.2,.02,'#4a5034');b.bev(0,1.47,2.24,W*.82,.24,.24,'#2b2d2a');b.add(new THREE.TorusGeometry(.2,.022,5,12),mat4(.5,1.52,1.98,1,1,1,0,.75),'#17191a');
      for(const s of[-1,1]){b.box(s*(W/2-.05),1.28,1.74,.08,.6,1.16,c);b.box(s*(W/2),1.38,1.42,.03,.04,.16,'#1a1c1e');for(const[p,q]of[[[1.57,2.34],[2.38,2.04]],[[1.57,1.2],[2.38,1.2]]]){const A=new THREE.Vector3(s*W*.47,p[0],p[1]),B=new THREE.Vector3(s*W*.43,q[0],q[1]),D=B.clone().sub(A),L=D.length();b.add(BOX,new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),D.normalize()),new THREE.Vector3(.07,L,.08)),c)}
        b.bev(s*.5,1.08,1.6,.6,.14,.5,'#463f35');b.bev(s*.5,1.45,1.34,.58,.62,.12,'#514940',0,-.14)}
      {const G=boxes[boxes.length-1].boot;if(G){G.glass=[];if(hash(x,z+3)>.4)G.glass.push([[-W*.47,1.57,2.34],[W*.47,1.57,2.34],[W*.43,2.38,2.04],[-W*.43,2.38,2.04]])}}
      b.box(0,.95,-.95,W,.16,3.9,'#4d5438');for(let i=ride?0:1;i<5;i++)b.loft([[.95,W*.52,.1,0],[1.7,W*.52,.1,0],[2.4,W*.44,.1,0],[2.62,W*.25,.1,0]],tint('#626c43',.85+i%2*.12),8,mat4(0,0,-2.7+i*.85),.6);b.extr([[-1.95,1],[-1.95,2.5],[.95,2.5],[.95,1]],W*1.02,'#5d6740',W*.62);for(const s of[-1,1])b.box(s*(W/2-.04),1.2,-2.42,.06,.36,.95,'#555d3f');b.box(0,.72,3.02,W*.96,.3,.14,'#3b3f38');for(const s of[-1,1])b.box(s*.8,1.05,3,.3,.24,.08,'#d9d3b4')}
    else{const arch=(z,a0,a1)=>Array.from({length:7},(_,i)=>{const t=lerp(a0,a1,i/6);return[z+Math.cos(t)*.44,.36+Math.sin(t)*.42]}),dk=tint(c,.5),md=tint(c,.8),seed=hash(x*3,z),gone=seed>.72;
      for(const s of[-1,1]){const M=b.M;b.M=M.clone().multiply(mat4(s*(W/2-.07),.34,0,1,1,1,0,0,s*.15)).multiply(mat4(0,-.34,0));b.extr([[.8,.34],[.8,.93],[1.7,.84],[2.06,.76],[2.18,.6],[2.16,.34],...arch(1.36,0,Math.PI)],.14,c);b.M=M}      // front wings with real wheel arches; the cabin behind is hollow
      b.box(0,.5,2.12,W*.82,.34,.09,c);beamCar(b,[0,.76,2.055],[0,.62,2.165],.04,W*.74,c);carEngine(b,.595,1.4,1);for(const s of[-1,1]){b.box(s*.5,.73,1.43,.24,.18,.34,'#2f3233');b.box(s*.5,.83,1.43,.2,.02,.28,'#4c5052')}
      for(const s of[-1,1]){const M=b.M;b.M=M.clone().multiply(mat4(s*(W/2-.035),.34,0,1,1,1,0,0,s*.15)).multiply(mat4(0,-.34,0));b.extr([[-.86,.36],[-.86,.5],[-1.22,.84],[-1.22,.935],[.82,.935],[.82,.36]],.07,c);b.M=M;b.box(s*(W*.45-.1),.62,-.2,.03,.46,1.9,'#332e27')}
      b.box(0,.33,-.15,W*.9,.08,2,'#25231f');b.box(0,.62,.82,W*.86,.56,.06,'#1f2224');b.bev(0,.85,.7,W*.78,.18,.24,'#282a2a');b.box(0,.915,-1.39,W*.76,.03,.4,'#25241f');b.box(0,.5,.18,.17,.2,.8,'#2b2d2d');
      b.add(new THREE.TorusGeometry(.16,.018,5,12),mat4(.38,.9,.52,1,1,1,0,.4),'#17191a');b.box(.38,.86,.6,.03,.03,.16,'#17191a',0,.4);
      for(const[X,Z,Y,wd,hb]of[[.38,.06,.5,.5,.54],[-.38,.06,.5,.5,.54],[0,-.76,.53,1.3,.42]]){b.bev(X,Y-.12,Z+.03,wd,.13,.46,'#463f35');b.bev(X,Y+hb/2-.1,Z-.23,wd*.95,hb,.11,'#514940',0,-.14);if(wd<1)b.bev(X,Y+hb+.02,Z-.3,wd*.5,.12,.08,'#463f35',0,-.14)}
      for(const s of[-1,1]){const M=b.M;b.M=M.clone().multiply(mat4(s*(W/2-.07),.34,0,1,1,1,0,0,s*.15)).multiply(mat4(0,-.34,0));b.extr([[-2.16,.34],[-2.2,.56],[-2.17,.8],[-2.02,.9],[-1.3,.94],[-1.22,.84],[-.86,.5],[-.86,.34],...arch(-1.34,0,Math.PI)],.14,c);b.M=M}
      b.box(0,.54,-1.68,W*.72,.06,1.02,'#2e2b26');b.box(0,.57,-2.17,W*.84,.46,.06,c);b.box(0,.74,-1.14,W*.76,.36,.06,'#3a342d');
      b.box(0,.5,1.22,W*.8,.3,.76,dark);for(const s of[-1,1]){b.box(s*W*.49,.37,.01,.05,.09,1.8,dk);b.box(s*W*.476,.72,0,.02,.025,3.5,dk)}
      // cabin: glass block, roof, pillars all follow the same outline
      const R0=[-1.62,.92],R1=[-1.04,1.4],F1=[.1,1.42],F0=[.86,.92],gw=W*.8,gt=W*.64;
      b.box(0,1.375,-.45,gt-.02,.02,1.1,'#6f695b');
      const roofW=gt+.05;b.extr([[-1.12,1.385],[-1.02,1.445],[.08,1.462],[.2,1.39]],roofW+.05,c,roofW-.04);
      const beam=(p,q,wd,col)=>{for(const s of[-1,1]){const X=y=>s*lerp(gw,gt,(y-.92)/.5)/2,A=new THREE.Vector3(X(p[1]),p[1],p[0]),B=new THREE.Vector3(X(q[1]),q[1],q[0]),D=B.clone().sub(A),L=D.length(),m=new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),D.normalize()),new THREE.Vector3(.05,L,wd));b.add(BOX,m,col)}};
      beam([-1.56,.92],[-1.03,1.41],.16,c);beam([.84,.92],[.1,1.42],.08,c);beam([-.36,.92],[-.36,1.42],.09,c);
      {const X=y=>lerp(gw,gt,(y-.92)/.5)/2,P=(s,p)=>[s*X(p[1]),p[1],p[0]],G=boxes[boxes.length-1].boot;      // the panes that are still whole
        if(G){G.glass=[];if(!gone)G.glass.push([P(-1,F0),P(1,F0),P(1,F1),P(-1,F1)]);if(hash(x,z+7)>.6)G.glass.push([P(-1,R0),P(1,R0),P(1,R1),P(-1,R1)]);for(const s of[-1,1]){if(hash(x+s,z)>.55)G.glass.push([P(s,[-.36,.92]),P(s,[-.36,1.41]),P(s,F1),P(s,F0)]);if(hash(x,z+s)>.65)G.glass.push([P(s,[-1.22,.92]),P(s,[-.95,1.39]),P(s,[-.36,1.41]),P(s,[-.36,.92])])}}}
      if(gone){b.box(0,1.16,.52,.5,.02,.03,'#93a9b0',.3,.5,.2)}else for(let i=0;i<4;i++){const q=(i-1.5)*.5;b.box(.25+Math.sin(q)*.14,1.19+Math.cos(q)*.09,.49,.008,.26,.008,'#a9bcc2',0,-.97,q*1.6)}
      for(const s of[-1,1]){b.box(s*W*.487,.66,-.36,.012,.5,.018,dk);b.box(s*W*.487,.66,.72,.012,.44,.018,dk);b.box(s*W*.485,.8,-.52,.03,.035,.15,'#7c8081');b.box(s*(W*.45+.09),1.0,.66,.17,.11,.08,c);
        b.box(s*W*.35,.67,2.13,.36,.17,.12,dark);b.box(s*W*.35,.67,2.17,.3,.12,.06,seed>.3||s>0?'#cfc9ae':'#3a3c3c');b.box(s*W*.36,.74,-2.155,.34,.13,.07,'#4e1712');b.box(s*W*.27,.74,-2.16,.08,.1,.07,'#b3aa8c')}
      b.box(0,.67,2.14,.62,.15,.08,dark);for(let i=0;i<3;i++)b.box(0,.62+i*.05,2.185,.58,.014,.02,'#6b6e6e');
      b.bev(0,.45,2.2,W*.99,.18,.16,'#54585a');b.bev(0,.46,-2.21,W*.99,.18,.16,'#54585a');b.box(0,.7,-2.19,.4,.12,.02,'#b9b39c');b.box(.5,.3,-2.14,.06,.06,.24,'#2b2d2e');
      for(let i=0;i<8;i++){const s=i%2?1:-1,Z=-1.9+hash(i,x+z)*3.8,Y=.48+hash(i+9,x-z)*.26;if(Math.abs(Z-1.36)<.6||Math.abs(Z+1.34)<.6)continue;b.cyl(s*(lerp(W,W*.9,(Y-.34)/.6)/2+.004),Y,Z,.1+hash(i,z)*.12,.1+hash(i,z)*.12,.008,tint('#5a3524',.8+hash(i,3)*.5),6,.55+hash(i,5),0,Math.PI/2)}
      if(seed<.3){b.M.multiply(mat4(0,.96,.9,1,1,1,0,-1.0));b.box(0,.02,.58,W*.78,.035,1.14,c);b.box(0,-.01,.58,W*.6,.03,.9,md);b.M=mat4(x,y,z,1,1,1,ry,0,flat?.035:0)}}   // bonnet up, hinged at the windscreen
    for(const s of[-1,1])for(const q of truck?[2,-1.15,-2.15]:[1.36,-1.34]){const rr=truck?.47:.335,low=flat&&s<0&&!truck,X=s*(W*.5-.13);if(WR)knocking=WR.body;if(truck)b.cyl(X-s*.1,rr+.06,q,rr*1.22,rr*1.22,.16,dark,12,1,0,Math.PI/2);if(WR)knocking=WR.wheels[wn++].S;
      b.cyl(X,rr-(low?.03:0),q,rr,rr,.22,'#222425',14,1,0,Math.PI/2);b.cyl(X+s*.1,rr-(low?.03:0),q,rr*.62,rr*.58,.04,'#777b7a',9,1,0,Math.PI/2);b.cyl(X+s*.125,rr-(low?.03:0),q,rr*.2,rr*.16,.03,'#4c4f4f',7,1,0,Math.PI/2);if(low)b.bev(X,.045,q,.27,.09,.42,'#1b1c1d')}knocking=inKnock;
    for(let i=0;i<9;i++)b.box((R()-.5)*3.4,.075,(R()-.5)*5,.05+R()*.08,.02,.05+R()*.08,'#a9bdc2',R()*3);b.M=null;
    const n=truck?4:3;for(let i=0;i<n;i++){const t=lerp(-L/2+W/2,L/2-W/2,i/(n-1));solid({x:x+Math.sin(ry)*t,z:z+Math.cos(ry)*t,r:W/2,y0:y,y1:y+(truck?2.4:1.45),off:!!ride})}}
  car(-34,2.2,1.4,'#8c4436',0,1);car(-12,-2.4,1.75,'#b9b4a4');car(30,1.6,1.2,'#48646f');car(33.5,-2.8,2.4,'#a58846');car(52,2.4,1.57,'#6f7a72');car(2,24,.3,'#c4bfae');car(-2.4,-33,2.9,'#7a3f34');car(2.2,-58,.1,'#44566b');car(-70,-2,1.2,'#6b7f55',0,1);car(90,-78,.25,'#6b7448',1,1);car(50,14,.06,'#b5b0a0',0,1);car(-3,96,.5,'#8c6f42',0,1);car(84,1.8,1.9,'#5d4a63');
  // power line along the main road, lamps, guard rails
  const poles=[];for(let x=-140;x<=140;x+=28){if(Math.abs(x)<8)continue;const z=8.6,b=at(x,z),y=height(x,z);b.cyl(x,y+4,z,.11,.17,8.4,'#584331',7);b.box(x,y+7.5,z,.12,.14,2.2,'#4d3a2b');for(const s of[-.95,0,.95])b.cyl(x,y+7.66,z+s,.05,.06,.18,'#a9b0a8',6);if(Math.round(x/28)%3===0)b.cyl(x+.28,y+6.6,z,.22,.22,.75,'#6f7674',8);solid({x,z,r:.2,y0:y,y1:y+8,pole:1});poles.push([x,y+7.7,z])}
  for(let i=0;i<poles.length-1;i++)for(const s of[-.95,0,.95]){const[a,b0]=[poles[i],poles[i+1]];for(let k=0;k<5;k++){const u=k/5,v=(k+1)/5,Y=t=>lerp(a[1],b0[1],t)-3.2*t*(1-t),x0=lerp(a[0],b0[0],u),x1=lerp(a[0],b0[0],v);at((x0+x1)/2,a[2]).box((x0+x1)/2,(Y(u)+Y(v))/2,a[2]+s,Math.hypot(x1-x0,Y(v)-Y(u)),.022,.022,'#1d1f20',0,0,Math.atan2(Y(v)-Y(u),x1-x0))}}
  for(const[x,z]of[[-50,-6.6],[-14,-6.6],[48,-6.6],[6.6,34],[-6.6,56],[6.6,-34],[-6.6,-58]].map(q=>moved(...q)))knock('l',x,z,()=>{const b=at(x,z),i=Math.abs(z)<7;b.cyl(x,2.6,z,.06,.1,5.2,'#565d5c',8);b.cyl(x,.2,z,.16,.19,.4,'#474d4c',8);b.box(i?x:x-Math.sign(x)*.7,5.2,i?z-Math.sign(z)*.7:z,i?.1:1.5,.08,i?1.5:.1,'#565d5c');b.box(i?x:x-Math.sign(x)*1.4,5.14,i?z-Math.sign(z)*1.4:z,.3,.12,.3,'#c9c6b4');lamps.push([i?x:x-Math.sign(x)*1.4,i?z-Math.sign(z)*1.4:z]);solid({x,z,r:.14,y0:0,y1:5,pole:1})});
  const rail=(x0,z0,x1,z1)=>{const l=Math.hypot(x1-x0,z1-z0),h=z0===z1,b=at((x0+x1)/2,(z0+z1)/2),n=Math.round(l/2);for(let i=0;i<n;i++){const w=l/n,x=lerp(x0,x1,(i+.5)/n),z=lerp(z0,z1,(i+.5)/n);knock('g',x,z,()=>{for(const e of[0,1])b.box(lerp(x0,x1,(i+e)/n),.3,lerp(z0,z1,(i+e)/n),.12,.75,.12,'#6f7370');for(const y of[.5,.64])b.box(x,y,z,h?w:.07,.1,h?.07:w,y>.6?'#b3b6b0':'#9a9d98');solidBox(x,z,h?w:.15,h?.15:w,0,.8)},{n:h?0:Math.PI/2})}};
  rail(-132,5.3,-108,5.3);rail(-90,-5.3,-78,-5.3);rail(102,5.3,130,5.3);rail(5.3,88,5.3,112);rail(-5.3,-120,-5.3,-92);
  for(const[x,z]of[[-34,-9],[-19,-11],[13,-10],[27,10],[-54,10],[52,-10],[-10,38],[10,-52]]){const b=at(x,z);b.box(x,.6,z,1.5,.95,.95,'#3d5744');for(let i=-2;i<=2;i++)b.box(x+i*.3,.6,z,.07,.85,1.02,'#334a3a');b.box(x-.38,1.16,z,.74,.08,1.02,'#2b3d31',0,0,.12);b.box(x+.38,1.13,z,.74,.08,1.02,'#2b3d31');for(const s of[-1,1])b.box(x+s*.55,.09,z,.16,.16,.8,'#191b1c');for(let i=0;i<4;i++)b.ball(x+(R()-.5)*2.4,.2,z+(R()-.5)*1.8,.22+R()*.12,['#23272a','#2f3437','#4b4636'][R()*3|0],.8,1,0,R()*6);solidBox(x,z,1.4,.9,0,1.2)}
  // picket fences stood here between the houses; yards.js fences every plot now. The dice they threw are still thrown, so nothing after them moves
  for(let n=0;n<5;n++)for(let i=-3.4;i<=3.4;i+=.34)if(R()<.88)R();
  // street clutter: signs, mailboxes, barrels, tyres, crates, a roadblock
  const post=(x,z,ry,h)=>{const b=at(x,z);b.M=mat4(x,height(x,z),z,1,1,1,ry,0,(hash(x,z)-.5)*.16);b.cyl(0,h/2,0,.03,.035,h,'#7d8280',6);solid({x,z,r:.07,y0:0,y1:h});return b};
  for(const[x,z,ry]of[[6.6,6.7,Math.PI],[-6.6,-6.7,0],[6.7,-6.6,Math.PI/2],[-6.7,6.6,-Math.PI/2]])knock('s',x,z,()=>{const b=post(x,z,ry,2.5);b.cyl(0,2.3,.045,.36,.36,.03,'#8f2d24',8,1,Math.PI/2,0,0);b.box(0,2.3,.066,.42,.09,.01,'#ded9ca');b.M=null});
  for(const[x,z,ry,c]of[[-100,5.9,-Math.PI/2,'#b39a3f'],[104,-5.9,Math.PI/2,'#b39a3f'],[5.9,104,Math.PI,'#4a6a4f'],[-5.9,-104,0,'#4a6a4f']])knock('s',x,z,()=>{const b=post(x,z,ry,2.6);if(c==='#b39a3f'){b.box(0,2.2,.045,.6,.6,.025,c,0,0,Math.PI/4);b.box(0,2.2,.062,.07,.34,.01,'#26282a')}else{b.box(0,2.25,.045,1.5,.6,.03,c);b.box(-.1,2.36,.064,1,.09,.01,'#d9d6c8');b.box(-.25,2.16,.064,.7,.09,.01,'#d9d6c8')}b.M=null});
  for(const[x,z]of[[-59,-7],[-41,-7],[43,-7],[63,-7],[-59,7],[-41,7],[-21,7],[63,7]])knock('m',x,z,()=>{const b=post(x,z,z<0?0:Math.PI,1);b.bev(0,1.12,.05,.2,.26,.46,'#5d6a70');b.box(.115,1.2,-.05,.015,.16,.05,'#8f2d24');b.M=null});
  const barrel=(x,z,c,down)=>{const b=at(x,z),y=height(x,z);b.M=mat4(x,y+(down?.3:0),z,1,1,1,x*3,down?Math.PI/2:0);b.cyl(0,down?0:.45,0,.3,.3,.9,c,12);for(const k of[.02,.3,.6,.88])b.cyl(0,(down?-.45:0)+k,0,.315,.315,.035,tint(c,.75),12);b.M=null;solid({x,z,r:.32,y0:y,y1:y+.9})},
   tyres=(x,z,n)=>{for(let i=0;i<n;i++){const b=at(x,z);b.cyl(x+(hash(i,x)-.5)*.12,.12+i*.21,z+(hash(i,z)-.5)*.12,.36,.36,.2,'#212324',12);b.cyl(x,.125+i*.21,z,.2,.2,.205,'#0f1011',10)}solid({x,z,r:.38,y0:0,y1:n*.21})},
   crate=(x,z,s,y=0,ry=.3)=>{const b=at(x,z);b.M=mat4(x,y+s/2,z,1,1,1,ry);b.box(0,0,0,s*.94,s*.94,s*.94,'#755a3b');for(const a of[-1,1])for(const c of[-1,1]){b.box(a*s*.47,0,c*s*.47,s*.1,s,s*.1,'#8d7150');b.box(0,a*s*.47,c*s*.47,s,s*.1,s*.1,'#8d7150');b.box(a*s*.47,c*s*.47,0,s*.1,s*.1,s,'#8d7150')}b.M=null;if(!y){solidBox(x,z,s*1.05,s*1.05,0,s);crates0.push([x,z,s,ry])}else stacked.push([x,z])};
  barrel(32.6,17.4,'#8a3a2c');barrel(32.7,16.6,'#3f5a66');for(const[x,z]of[[33.2,9.3],[33.9,9.9]])solid({x,z,r:.32,y0:0,y1:.9,off:true});barrel(34.9,20.6,'#7a7d3a',1);tyres(46.8,19.6,4);tyres(46,20.4,2);tyres(47.6,18.8,1);barrel(104.6,-83,'#4f5a38');barrel(105.4,-83.4,'#4f5a38');barrel(86,-72.6,'#4f5a38');barrel(-79,-59,'#6d4a35');tyres(-77.5,-58.6,3);
  crate(-18.6,-25,1);crate(-17.5,-25.3,.8,0,.1);crate(-18.3,-25.1,.7,1,.7);crate(100.5,-96,1);crate(101.7,-96.2,1,0,.05);crate(-91,-59.5,1);crate(26.8,24.4,.9);
  // roadblock on the eastern road, pushed aside so that a car fits through on the south side. The old places stay reserved (off), or everything random after this would move
  const aside=[[72,-2.6],[72.6,-.9],[75.4,5.3]];for(const[x0,z0]of[[72,-2.6],[72.6,.4],[70.4,2.8]])solid({x0:x0-.35,x1:x0+.35,z0:z0-.95,z1:z0+.95,y0:0,y1:1,off:true});
  for(const[x,z,ry]of[[...aside[0],.2],[...aside[1],-.15],[...aside[2],1.3]]){const b=at(x,z);b.M=mat4(x,.04,z,1,1,1,ry+Math.PI/2);for(const s of[-.8,.8]){b.box(s,.45,.18,.07,1,.07,'#8d8a7e',0,.35);b.box(s,.45,-.18,.07,1,.07,'#8d8a7e',0,-.35)}for(const y of[.55,.85])for(let i=0;i<6;i++)b.box(-.83+i*.333,y,0,.333,.17,.05,i%2?'#a34a2c':'#d3cdbd');b.M=null}
  for(let i=0;i<9;i++){const x=66+hash(i,4)*9,z=(hash(i,8)-.5)*7,b=at(x,z),dn=hash(i,2)>.6;knock('p',x,z,()=>{b.M=mat4(x,.05+(dn?.13:0),z,1,1,1,i,dn?1.45:0);b.box(0,.02,0,.34,.04,.34,'#2a2b2c');b.cyl(0,.27,0,.035,.13,.5,'#b2532c',8);b.cyl(0,.3,0,.075,.095,.09,'#d6d1c2',8);b.M=null},{soft:.2})}
  for(let k=0;k<3;k++)for(let i=0;i<5-k;i++)for(const s of[-1,1])at(66,s*5.5).bev(66+(i-2+k/2)*.78,.2+k*.3,s*5.4,.8,.32,.46,tint('#9c8d66',.85+hash(i,k)*.25));for(const s of[-1,1])solidBox(66,s*5.4,4,.5,0,1);
  // litter and leaves
  for(let i=0;i<420;i++){const h=R()<.5,t=(R()-.5)*150,o=(R()-.5)*13,x=h?t:o,z=h?o:t,p=R();if(!FREE(x,z))continue;const y=Math.abs(o)<4.05?.063:h&&Math.abs(o)<6.1&&Math.abs(t)>6&&Math.abs(t)<74?.16:.022;if(p<.55)at(x,z).box(x,y,z,.05+R()*.07,.008,.04+R()*.06,['#7c6431','#8a5a2c','#5e5a30'][i%3],R()*3,R()*.3);else if(p<.85)at(x,z).box(x,y+.004,z,.21,.006,.28,['#bdb7a6','#a9a493'][i%2],R()*3,.04);else at(x,z).cyl(x,y+.035,z,.033,.033,.12,['#8a3a2c','#7d8486','#4b6349'][i%3],7,1,Math.PI/2,0,R()*3)}
  // water pumps
  for(const[x,z,ry]of[[9.6,-10.2,2.4],[-74,-61.5,1],[9.4,55,-1.57],[91,-90,.4],[-52,24,3]]){const b=at(x,z),y=height(x,z);b.M=mat4(x,y,z,1,1,1,ry);b.box(0,.04,.12,1.1,.16,1.3,'#8b887c');b.cyl(0,.6,0,.1,.13,1.05,'#7a3328',9);b.cyl(0,1.16,0,.14,.11,.12,'#5f271f',9);b.cyl(0,1.27,0,.05,.09,.14,'#5f271f',8);b.box(0,.93,.2,.07,.07,.32,'#7a3328');b.box(0,.86,.35,.06,.14,.06,'#7a3328');b.cyl(0,.22,.42,.2,.16,.24,'#8d9294',10);b.cyl(0,.32,.42,.17,.17,.02,'#4d6a74',10);b.M=null;solid({x,z,r:.3,y0:y-1,y1:y+1.3});pumps.push({x,z,y,ry})}
  // trees
  const keep=(x,z,m)=>FLAT.some((f,i)=>rectD(x,z,...f)<(i===2||i===3?m+3:m)),taken=[];
  const tree=(x,z,s)=>{const y=height(x,z);plants.trees.push({x,z,v:R()*3|0,m:mat4(x,y-.1,z,s*(.9+R()*.25),s,s*(.9+R()*.25),R()*6.3)});taken.push([x,z]);solid({x,z,r:.3*s,y0:y-1,y1:y+7*s})};
  for(let i=0;i<9000&&plants.trees.length<1050;i++){const x=(R()-.5)*316,z=(R()-.5)*316,w=woodAt(x,z);if(R()>w*.9+.035||keep(x,z,5)||pathD(x,z)<5||taken.some(t=>Math.hypot(t[0]-x,t[1]-z)<3.1))continue;tree(x,z,.62+R()*.62)}
  for(const[x,z]of[[-53,-26],[-35,-26],[30,-25],[50,25],[-34,26],[-70,12],[-9.5,56],[27,56],[-27,-57],[9,-79],[12,29],[-70,-11],[70,11]])tree(x,z,.6+R()*.25);
  const put=(n,geo,test,scale,cols,shadow)=>{const a=[];for(let i=0;i<n*6&&a.length<n;i++){const x=(R()-.5)*296,z=(R()-.5)*296;if(test(x,z)&&FREE(x,z)&&roadD(x,z)>5.5)a.push([x,z])}const m=new THREE.InstancedMesh(geo,plants.mats.leaf,a.length);const L=a.map(([x,z],i)=>{const s=scale[0]+R()*scale[1],o={x,z,m:mat4(x,height(x,z)-.04,z,s,s*(.8+R()*.4),s,R()*6.3),c:new THREE.Color(cols[R()*cols.length|0]).convertSRGBToLinear().multiplyScalar(1.25)};m.setColorAt(i,o.c);return o});m.frustumCulled=false;m.receiveShadow=true;scene.add(m);const h=shadow?shadeOnly(new THREE.InstancedMesh(geo,plants.mats.leaf,a.length)):null;if(h)scene.add(h);plants.scatter.push({m,shade:h,L})};
  plants.mats={grass:foliage('grass'),leaf:foliage('leaf'),pine:foliage('pine')};const G=rng(99);plants.grass=tuft(G,11,.72,.032,.3,.55,'#5b6233','#c9c58c');plants.flower=flowerGeo(G);plants.thin=tuft(rng(99),11,.72,.032,.3,.55,'#5b6233','#c9c58c',true);
  const bush=tuft(G,46,.95,.085,.42,.75,'#3f4f26','#90a052'),fern=tuft(G,16,.62,.075,.1,1.25,'#3a5226','#8aa04c');
  put(210,bush,(x,z)=>!keep(x,z,1)&&dirtAt(x,z)<.5,[.8,.8],['#7f9450','#8f9a55','#6c8547'],true);put(520,fern,(x,z)=>woodAt(x,z)>.5&&!keep(x,z,2),[.8,.7],['#87a04c','#76944a'],false);
  for(let i=0;i<150;i++){const x=(R()-.5)*304,z=(R()-.5)*304;if(keep(x,z,3)||!FREE(x,z))continue;const s=.3+R()*R()*1.7,y=height(x,z),g=new THREE.IcosahedronGeometry(s,1),p=g.attributes.position;for(let k=0;k<p.count;k++){const q=.78+hash(Math.round(p.getX(k)*50)+i,Math.round(p.getZ(k)*50)+Math.round(p.getY(k)*50))*.36;p.setXYZ(k,p.getX(k)*q,p.getY(k)*q*.72,p.getZ(k)*q)}at(x,z).add(g,mat4(x,y+s*.22,z,1,1,1,R()*6),tint('#858880',.85+R()*.25),.08);if(s>.6)solid({x,z,r:s*.8,y0:y-1,y1:y+s*.7})}
  for(let i=0;i<60;i++){const x=(R()-.5)*280,z=(R()-.5)*280;if(woodAt(x,z)<.4||keep(x,z,4)||!FREE(x,z))continue;const y=height(x,z),b=at(x,z);if(R()<.5){b.cyl(x,y+.25,z,.27,.36,.6,'#54402f',9);b.cyl(x,y+.555,z,.25,.26,.03,'#b08a5a',9);solid({x,z,r:.32,y0:y-1,y1:y+.55})}else{const a=R()*3;b.cyl(x,y+.2,z,.2,.26,3.4,'#584433',8,1,Math.PI/2,0,a);b.cyl(x,y+.2,z,.17,.17,3.44,'#a37f54',8,1,Math.PI/2,0,a)}}
  aside.forEach(([x,z],i)=>i<2?solidBox(x,z,.7,1.9,0,1):solidBox(x,z,1.9,.9,0,1));
  for(const x of[38,42])box(x,14,.7,.5,'gas');      // after all other boxes: saves remember boxes by their number
  // bushes, ferns, rocks, logs, stumps are done; now the rest of the valley
  const K={scene,mat,at,house,car,tree,tint,sign,post,barrel,tyres,crate,rail,splat,taken,bush,fern};buildValley(K);
  // the crates that had nothing in them come last, after every other box, so saved worlds keep their numbers
  // the crates got their numbers before the outposts existed, so they go in front of everything built there
  const late=boxes.splice(crates0.cut[0]),lids=L=>{for(const[x,z,s,ry]of L)if(!boxes.some(q=>Math.abs(q.x-x)<.7&&Math.abs(q.z-z)<.7)){box(x,z,s*1.05,s*1.05,'woodbox');boxes[boxes.length-1].ry=ry}};
  lids(crates0.slice(0,crates0.cut[1]));boxes.push(...late);lids(crates0.slice(crates0.cut[1]));
  for(const q of boxes)if(stacked.some(([x,z])=>Math.abs(q.x-x)<.9&&Math.abs(q.z-z)<.9)){q.nolid=true;q.x=1e4}      // a crate with another on top can't be opened, so it isn't searched either
  buildBase({scene,mat,at,tint});                 // the fort and the army camp. Its boxes come after all others
  // the gas station's shop, behind the pumps. Built this late so nothing else in the world moves; its boxes are moved to the very end below
  const first=boxes.length;house(40,25,12,8,'n','#d8d2c2','#6d6a63',{flat:1,shop:1,n:3});const station=boxes.slice(first);sign(40,20.7,'#cf4327');
  const far0=boxes.length,cab0=cabs.length;buildOutland(K);const far1=boxes.length;                                // the city, the airport and everything else beyond 480 m. Also after all others
  for(const f of laterShapes)f();laterShapes=[];
  buildLived({scene,mat,at,tint,splat});          // furniture, washing lines and other things people left behind
  buildStations({at,tint,scene},false);                          // lanes in to the gas pumps
  buildAround({scene,mat,at,tint});buildAround({scene,mat,at,tint},true);                // roadsides, woods, meadows and the lake shore
  buildHospital({scene,mat,tint});                  // last: it adds search boxes, and saves remember those by number
  buildYards({at,tint});                          // fences, driveways and pavements round the homes, once everything else stands
  buildGrounds({scene,mat,at,tint});                // paths, fences and detail everywhere else. After the yards, which it keeps out of
  // saved worlds count boxes, so the order is: everything this side of MID, its bathroom cabinets, its safes and chests, the gas station's shop.
  // Then the same again for what lies beyond MID. New boxes go after all of these
  {const far=boxes.splice(far0,far1-far0),cab=c=>{box(c.x,c.z,c.e?.24:.64,c.e?.64:.24,'bathcab');fitDoors(c.x,1.3,c.z,c.ry,.64,.24,.62,'#c9d2d0')};
    cabs.slice(0,cab0).forEach(cab);buildLocked({at,tint});for(const q of station)boxes.push(...boxes.splice(boxes.indexOf(q),1));
    boxes.push(...far);cabs.slice(cab0).forEach(c=>{cab(c);boxes[boxes.length-1].far=45});const n=boxes.length;buildLocked({at,tint},true);for(const q of boxes.slice(n))q.far=45}
  // under the bonnet of every wreck, for whoever has a screwdriver. bay: for a lid that lifts
  const bonnets=list=>{for(const q of list.filter(q=>q.boot)){const G=q.boot,e=G.M.elements,L=Math.hypot(e[8],e[10]),t=G.truck?2.7:1.75;box(e[12]+e[8]/L*t,e[14]+e[10]/L*t,.5,.5,'bonnet');Object.assign(boxes[boxes.length-1],{bay:{W:G.W,M:G.M,col:G.col,truck:G.truck,up:G.up},far:q.far})}};bonnets([...boxes]);
  {const n=boxes.length;buildGarages({at,tint,car});bonnets(boxes.slice(n))}     // what is in the garages (yards.js): the newest boxes, so last
  {const n=boxes.length;buildStreets({car,at,tint,scene});bonnets(boxes.slice(n))}   // bus stops and car parks; their cars come after every other box
  buildStory(K);                                  // the sealed bunker, the hut by the mast and the hidden boxes. Their boxes come after every other box
  buildTowers(K);                                 // what is upstairs in the towers: newest boxes, so after all others
  buildUppers(K);                                 // the floors above in the flats, the hotel, the school and the police station: newer still
  // three more cars for events.js, kept behind the edge of the map until something happens. Newest of all cars, so last in the list; they have no box
  for(const[i,c]of['#7a8f9a','#8c5a3a','#5f6f52'].entries())carSpots.push({x:HALF-4,z:-60+i*9,ry:0,c,truck:false,ev:1});
  boxes.push(...lateBoxes);                       // sinks, ovens, bins and containers
  {const n=lateBoxes.length;buildShelter(K);boxes.push(...lateBoxes.slice(n))}      // missions 5 to 8 (shelter.js): newest of all
  for(const q of loot)push(q,.3,q.y??height(q.x,q.z));      // floor finds never lie inside furniture
  buildEdge({scene});                             // the mountains round the edge. After everything that could be in their way
  closePockets();
  bakeBlock();
  for(const[k,b]of chunks){if(!b.p.length)continue;const m=packMesh(b,true);b.big=b.p=null;const[i,j]=k.split(',');m.cx=(+i+.5)*CH-HALF;m.cz=(+j+.5)*CH-HALF;m.cr=CH*.72;plants.far2.push(m);scene.add(m)}
  chunks.clear();      // outland.js keeps at(), and with it everything in here
  for(let v=0;v<3;v++){for(const[k,f,cut]of[['near',true],['mid',true,2],['shade',true,2],['far',false],['dist',false]]){const m=new THREE.InstancedMesh(k==='shade'?plants.mid[v].geometry:pineGeo(41+v*13,f,k==='dist',cut),plants.mats.pine,f?NEARN:FARN);m.count=0;m.frustumCulled=false;m.receiveShadow=true;if(k==='shade')shadeOnly(m);plants[k].push(m);scene.add(m)}}
}
const FREE=(x,z)=>{for(let i=gi(x-.5);i<=gi(x+.5);i++)for(let j=gi(z-.5);j<=gi(z+.5);j++)for(const o of grid[j*GN+i])if(o.r?Math.hypot(o.x-x,o.z-z)<o.r+.5:x>o.x0-.5&&x<o.x1+.5&&z>o.z0-.5&&z<o.z1+.5)return false;return true};
