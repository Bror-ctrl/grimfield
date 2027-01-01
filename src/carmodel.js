// Cars you can repair and drive: the numbers for each kind, the parts to find, and the models. Cars face +z, so +x is the driver's side.
Object.assign(ITEMS,{
  battery:{n:'car battery',p:'car batteries',max:1,t:'Fits any car. Open the bonnet to put it in.'},
  tyre:{n:'car tyre',max:1,t:'Fits any car. Open the bonnet to put it on.'}});
ITEMS.fuel??={n:'fuel can',max:2,t:'15 litres. Pour it into a car from under the bonnet.'};
for(const[k,...L]of[['trunk',['tyre',1,2.2],['battery',1,1.5],['fuel',1,1.8]],['crate',['battery',1,.7],['fuel',1,1.2],['tyre',1,.8]],['locker',['battery',1,.6]],['town',['fuel',1,.4],['tyre',1,.35],['battery',1,.3]],['mil',['fuel',1,.5]]])for(const e of L)if(FIND[k]&&!FIND[k].some(q=>q[0]===e[0]))FIND[k].push(e);
const CAN_L=15;                              // litres in one fuel can
// half: half the length, v/vo: top speed on a road and off it (m/s), a: pull, wz: axles, wb: between the axles, seats: where the hips are, rings: collision circles along the car
const CARK={
  sedan:{n:'car',half:2.2,W:1.82,v:21,vo:12,a:6.5,wz:[1.36,-1.34],wb:2.7,wx:.78,rr:.335,tank:40,tyres:4,cap:16,hgt:1.45,cam:[6,1.75],wheel:[.38,.86,.5],rings:[-1.29,0,1.29],seats:[[.38,.5,.06],[-.38,.5,.06],[.38,.53,-.74],[-.38,.53,-.74]],front:2.2,lx:.64,ly:.67},
  truck:{n:'army truck',half:2.95,W:2.2,v:16,vo:11,a:5,wz:[2,-1.15,-2.15],wb:3.6,wx:.97,rr:.47,tank:70,tyres:6,cap:32,hgt:2.5,cam:[8,2.6],wheel:[.5,1.5,1.98],rings:[-1.85,-.62,.62,1.85],seats:[[.5,1.14,1.5],[-.5,1.14,1.5],[.5,1.36,-.6],[-.5,1.36,-.6]],front:3,lx:.8,ly:1.05}};
// how each car is found: battery, tyres, litres of fuel, engine health. Later ones repeat this list
const CARSTART=[[0,3,0,70],[1,2,4,45],[0,4,9,55],[1,3,0,80]],TRUCKSTART=[0,5,6,60];
const carStart=i=>{const q=carSpots[i];return q.truck?TRUCKSTART:CARSTART[i%CARSTART.length]};
// a car from a save file. What comes out has the same shape as what goes in, because saves are read and written again
function okCar(o,i){const q=carSpots[i];if(!q||!o||typeof o!=='object')return null;const K=CARK[q.truck?'truck':'sedan'],n=(v,a,b,d)=>Number.isFinite(v)?clamp(v,a,b):d,s=carStart(i);
  return{x:n(o.x,-HALF,HALF,q.x),z:n(o.z,-HALF,HALF,q.z),a:n(o.a,-1e4,1e4,q.ry),b:o.b?1:0,y:n(o.y,0,K.tyres,s[1])|0,f:n(o.f,0,K.tank,s[2]),h:n(o.h,0,100,s[3]),it:okItems(o.it,K.cap)}}
const okCars=a=>Array.isArray(a)?a.slice(0,60).map(okCar):[];

const carMats={};
function carGlass(){return carMats.g??=new THREE.MeshLambertMaterial({color:lin('#22323a'),transparent:true,opacity:.42,side:THREE.DoubleSide,depthWrite:false})}
const carGeo={};
function wheelGeo(rr,bare){const b=new Build();if(!bare){b.cyl(0,0,0,rr,rr,.22,'#222425',16,1,0,Math.PI/2);for(let i=0;i<8;i++)b.box(0,Math.sin(i*.785)*rr*.985,Math.cos(i*.785)*rr*.985,.225,.05,.03,'#191a1b',0,-i*.785)}
  for(const s of[-1,1]){b.cyl(s*.1,0,0,rr*.62,rr*.58,.04,'#858988',10,1,0,Math.PI/2);b.cyl(s*.125,0,0,rr*.2,rr*.16,.03,'#4c4f4f',7,1,0,Math.PI/2);for(let i=0;i<5;i++)b.box(s*.122,Math.sin(i*1.257)*rr*.4,Math.cos(i*1.257)*rr*.4,.012,.05,.05,'#3b3e3e',0,-i*1.257)}if(bare)b.cyl(0,0,0,rr*.6,rr*.6,.18,'#5d4436',12,1,0,Math.PI/2);return b.geo()}
function beamCar(b,a0,a1,wd,th,col){const A=new THREE.Vector3(...a0),B=new THREE.Vector3(...a1),D=B.clone().sub(A),L=D.length();b.add(BOX,new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),D.normalize()),new THREE.Vector3(th,L,wd)),col)}
const quadT=(a,b,c,d)=>tri([...a,...b,...c,...a,...c,...d]);
function carSeat(b,x,y,z,w,back=.56){b.bev(x,y-.13,z+.04,w,.13,.5,'#4a4238');b.bev(x,y+back/2-.1,z-.24,w*.95,back,.11,'#544b40',0,-.14);b.bev(x,y+back+.02,z-.31,w*.5,.13,.08,'#4a4238',0,-.14)}
function carModel(q,i){
  const T=q.truck,K=CARK[T?'truck':'sedan'],W=K.W,c=q.c,b=new Build(),g=new THREE.Group(),body=new THREE.Group(),dark='#1a1c1e',dk=shade(c,.5),md=shade(c,.8),H=k=>hash(i*7+k,k*3+1),glass=[];
  const arch=(z,r=.44,y=.36,h=.42)=>Array.from({length:7},(_,k)=>{const t=k/6*Math.PI;return[z+Math.cos(t)*r,y+Math.sin(t)*h]});
  if(!T){
    b.extr([[.8,.34],[.8,.93],[1.7,.84],[2.06,.76],[2.18,.6],[2.16,.34],...arch(1.36)],W,c,W*.9);
    b.extr([[-2.16,.34],[-2.2,.56],[-2.17,.8],[-2.02,.9],[-1.3,.94],[-1.22,.84],[-.86,.5],[-.86,.34],...arch(-1.34)],W,c,W*.9);
    b.extr([[-2.1,.9],[-1.3,.935],[-1.3,.945],[-2.02,.91]],W*.88,c);
    b.box(0,.3,0,W*.84,.1,3.3,dark);b.box(0,.56,.84,W*.78,.5,.06,'#23272a');
    for(const s of[-1,1]){b.extr([[-1.26,.36],[-1.26,.93],[.82,.93],[.82,.36]],.07,c);const n=b.p.length,w=b.p;for(let k=n-36*3;k<n;k+=3)w[k]+=s*lerp(W*.5-.04,W*.45-.03,(w[k+1]-.36)/.57);     // doors
      b.box(s*(W*.45-.1),.62,-.2,.03,.5,2,'#3a342d');b.box(s*W*.49,.37,.01,.05,.09,1.8,dk);b.box(s*W*.476,.72,0,.02,.025,3.5,dk);
      b.box(s*W*.487,.66,-.36,.012,.5,.018,dk);b.box(s*W*.487,.66,.72,.012,.44,.018,dk);b.box(s*W*.485,.8,-.52,.03,.035,.15,'#7c8081');b.box(s*(W*.45+.09),1.0,.66,.17,.11,.08,c);
      b.box(s*K.lx,.67,2.13,.36,.17,.12,dark);b.box(s*K.lx,.67,2.17,.3,.12,.06,'#cfc9ae');b.box(s*W*.36,.74,-2.155,.34,.13,.07,'#4e1712');b.box(s*W*.27,.74,-2.16,.08,.1,.07,'#b3aa8c');b.box(s*.24,.955,.98,.44,.012,.018,dark,0,.1)}
    b.box(0,.67,2.14,.62,.15,.08,dark);for(let k=0;k<3;k++)b.box(0,.62+k*.05,2.185,.58,.014,.02,'#6b6e6e');
    b.bev(0,.45,2.2,W*.99,.18,.16,'#54585a');b.bev(0,.46,-2.21,W*.99,.18,.16,'#54585a');b.box(0,.7,-2.19,.4,.12,.02,'#b9b39c');b.box(.5,.3,-2.14,.06,.06,.24,'#2b2d2e');
    b.box(0,.915,-1.62,W*.72,.012,.02,dk);b.box(0,.86,-2.075,W*.72,.012,.02,dk);b.box(0,.935,.93,W*.76,.012,.02,dk);
    const gw=W*.8,gt=W*.64,X=y=>lerp(gw,gt,(y-.92)/.5)/2,P=(s,p)=>[s*X(p[1]),p[1],p[0]],R0=[-1.56,.92],R1=[-1.03,1.41],F1=[.1,1.42],F0=[.84,.92],rw=gt+.05;
    b.extr([[-1.12,1.385],[-1.02,1.445],[.08,1.462],[.2,1.39]],rw+.05,c,rw-.04);b.box(0,1.375,-.45,rw-.06,.02,1.1,'#8d8674');
    for(const s of[-1,1]){beamCar(b,P(s,R0),P(s,R1),.12,.05,c);beamCar(b,P(s,F0),P(s,F1),.07,.05,c);beamCar(b,P(s,[-.36,.92]),P(s,[-.36,1.42]),.08,.05,c);glass.push([P(s,R0),P(s,R1),P(s,F1),P(s,F0)])}
    glass.push([P(-1,F0),P(1,F0),P(1,F1),P(-1,F1)],[P(-1,R0),P(1,R0),P(1,R1),P(-1,R1)]);
    for(const k of[0,1,2,3]){const s=K.seats[k];carSeat(b,s[0],s[1],s[2],k<2?.52:.66,k<2?.56:.44)}b.bev(0,.84,.7,W*.76,.2,.26,'#2b2d2d');b.box(.38,.93,.62,.3,.07,.12,'#232525');b.box(0,.5,.12,.16,.16,.7,'#2b2d2d');
    for(let k=0;k<7;k++){const s=k%2?1:-1,Z=-1.9+H(k)*3.8,Y=.48+H(k+9)*.26;if(Math.abs(Z-1.36)<.6||Math.abs(Z+1.34)<.6)continue;b.cyl(s*(lerp(W,W*.9,(Y-.34)/.6)/2+.006),Y,Z,.08+H(k+20)*.1,.08+H(k+21)*.1,.008,shade('#5a3524',.8+H(k+30)*.5),6,.55+H(k+31),0,Math.PI/2)}
    // things tied to the roof make a drivable car easy to tell from a wreck
    for(const z of[-.75,-.1])b.box(0,1.49,z,rw*.98,.035,.05,'#2d3032');if(i%2===0){b.bev(.2,1.58,-.5,.5,.17,.62,'#6a5a3c',.1);b.bev(-.28,1.57,-.38,.36,.15,.5,'#4d5b46',-.12);for(const z of[-.6,-.3])b.box(0,1.665,z,rw*.86,.012,.04,'#26241f')}else{b.cyl(0,1.575,-.42,.1,.1,.9,'#58683e',9,1,0,Math.PI/2);b.box(.42,1.57,-.2,.2,.14,.5,'#7a3328')}
  }else{
    b.extr([[-2.9,.55],[-2.9,.8],[1.15,.8],[1.15,.55]],1.2,'#2c2f2c');
    b.extr([[2.3,.6],[2.3,1.6],[2.95,1.45],[3,.6]],W,c,W*.9);b.extr([[1.15,.6],[1.15,1.0],[2.35,1.0],[2.35,.6]],W,c);
    for(const s of[-1,1]){b.box(s*(W/2-.05),1.28,1.74,.08,.6,1.2,c);b.box(s*(W/2-.005),1.3,1.28,.02,.5,.025,dk);b.box(s*(W/2),1.38,1.42,.03,.04,.16,dark);b.bev(s*(W/2+.14),1.75,2.2,.16,.3,.06,dark);b.bev(s*(W/2-.08),.98,2,.3,.1,1.15,md);b.box(s*K.lx,1.05,3,.3,.24,.08,'#d9d3b4');b.box(s*.95,.86,-2.95,.2,.12,.05,'#5a1712')}
    b.box(0,1.68,1.17,W*.96,1.42,.06,c);b.extr([[1.12,2.35],[1.15,2.42],[1.9,2.44],[2.1,2.36]],W*.93,c,W*.86);b.box(0,.72,3.04,W*.98,.3,.14,'#3b3f38');for(let k=0;k<4;k++)b.box(0,1+k*.09,2.99,.9,.03,.05,dark);
    const P=(s,y,z)=>[s*lerp(W*.47,W*.43,(y-1.57)/.8),y,z];
    for(const s of[-1,1]){beamCar(b,P(s,1.57,2.34),P(s,2.38,2.04),.08,.06,c);beamCar(b,P(s,1.57,1.2),P(s,2.38,1.2),.1,.06,c);glass.push([P(s,1.57,1.2),P(s,2.38,1.2),P(s,2.38,2.04),P(s,1.57,2.34)])}glass.push([P(-1,1.57,2.34),P(1,1.57,2.34),P(1,2.38,2.04),P(-1,2.38,2.04)]);
    for(const k of[0,1]){const s=K.seats[k];carSeat(b,s[0],s[1],s[2],.72)}b.bev(0,1.47,2.24,W*.84,.24,.24,'#2b2d2a');
    b.box(0,.95,-.95,W,.16,3.9,'#4d5438');for(const s of[-1,1]){b.box(s*(W/2-.04),1.22,-.95,.06,.42,3.86,'#555d3f');for(let k=0;k<5;k++)b.box(s*(W/2),1.2,-2.7+k*.88,.03,.44,.09,'#454c32')}b.box(0,1.22,.97,W,.42,.06,'#555d3f');b.box(0,1.1,-2.88,W*.96,.2,.06,'#555d3f');
    for(const s of[-1,1])b.bev(s*.66,1.16,-.95,.5,.12,2.6,'#6a5136');
    // canvas: ribs and a cover open at the back
    const rib=[[-W*.51,1.4],[-W*.51,1.95],[-W*.42,2.4],[-W*.2,2.58],[W*.2,2.58],[W*.42,2.4],[W*.51,1.95],[W*.51,1.4]];
    for(let k=0;k<rib.length-1;k++)for(let j=0;j<4;j++){const z0=-2.85+j*.95,z1=z0+.95,A=rib[k],B=rib[k+1];b.add(quadT([A[0],A[1],z0],[B[0],B[1],z0],[B[0],B[1],z1],[A[0],A[1],z1]),ID,shade('#626c43',.84+((j+k)%2)*.1+H(k*4+j)*.08))}
    for(const z of[-2.85,-.95,.95])for(let k=0;k<rib.length-1;k++)beamCar(b,[rib[k][0]*1.005,rib[k][1],z],[rib[k+1][0]*1.005,rib[k+1][1],z],.07,.05,'#4a5234');b.add(quadT([-W*.51,1.4,.95],[-W*.42,2.4,.95],[W*.42,2.4,.95],[W*.51,1.4,.95]),ID,shade('#5d6740',.8));
    b.bev(.2,1.1,-2.5,.5,.3,.4,'#66703f')}
  const main=mesh(b);body.add(main);
  const gl=new THREE.Mesh(quadGeo(glass),carGlass());gl.renderOrder=2;body.add(gl);
  const sb=new Build();sb.add(new THREE.TorusGeometry(T?.22:.17,.018,5,14),ID,'#1d1f20').box(0,0,0,T?.42:.32,.03,.02,'#26292a').box(0,-.08,0,.03,.15,.02,'#26292a').cyl(0,0,.1,.025,.025,.24,'#26292a',6,1,Math.PI/2);const sw=mesh(sb,false);sw.position.set(...K.wheel);sw.rotation.order='YXZ';sw.rotation.x=T?.75:.4;body.add(sw);
  const wheels=[];for(const z of K.wz)for(const s of[1,-1]){const p=new THREE.Group(),spin=new THREE.Group(),key=K.rr;const full=new THREE.Mesh(carGeo['w'+key]??=wheelGeo(key),CMAT),bare=new THREE.Mesh(carGeo['b'+key]??=wheelGeo(key,true),CMAT);full.castShadow=bare.castShadow=true;spin.add(full,bare);p.add(spin);p.position.set(s*K.wx,K.rr,z);g.add(p);wheels.push({p,spin,full,bare,front:z===K.wz[0],s,z})}
  // lit lamps and a soft cone of light, shown when the lights are on
  const lb=new Build();for(const s of[-1,1]){lb.box(s*K.lx,K.ly,K.front+.02,.27,.11,.04,'#fff3cf');lb.box(s*(T?.95:W*.36),T?.86:.74,-K.half-(T?.03:0),.22,.1,.05,'#ff3a22')}
  const lamps=new THREE.Group();lamps.add(new THREE.Mesh(lb.geo(),carMats.l??=new THREE.MeshBasicMaterial({vertexColors:true})));for(const s of[-1,1]){const k=new THREE.Mesh(carGeo.cone??=new THREE.ConeGeometry(2.4,11,10,1,true).rotateX(-Math.PI/2).translate(0,0,5.5),carMats.c??=new THREE.MeshBasicMaterial({color:'#fff0c0',transparent:true,opacity:.07,depthWrite:false,side:THREE.DoubleSide,fog:false}));k.position.set(s*K.lx,K.ly,K.front+.05);k.rotation.x=.05;lamps.add(k)}
  lamps.visible=false;body.add(lamps);g.add(body);g.rotation.order='YXZ';return{g,body,sw,wheels,lamps}}
function quadGeo(Q){const g=tri(Q.flatMap(([a,b,c,d])=>[...a,...b,...c,...a,...c,...d]));g.computeVertexNormals();return g}
// things in the backpack
const CARITEM={
  battery(){const b=new Build();b.bev(0,0,0,.34,.22,.2,'#23282b').box(0,.12,0,.345,.03,.205,'#3b4347').box(0,.0,.103,.2,.1,.008,'#b0532c');for(const s of[-1,1])b.cyl(s*.11,.155,.04,.022,.026,.05,s>0?'#a8322a':'#8d9294',8);b.box(0,.17,-.03,.26,.012,.03,'#14181a');return b},
  tyre(){const b=new Build(),n=16;for(let i=0;i<n;i++){const a=i/n*6.2832;b.box(Math.sin(a)*.215,Math.cos(a)*.215,0,.115,.1,.17,i%2?'#242627':'#2b2d2e',0,0,-a);b.box(Math.sin(a)*.27,Math.cos(a)*.27,0,.05,.02,.18,'#17191a',0,0,-a)}return b},
  fuel(){const b=new Build();b.bev(0,0,0,.3,.36,.16,'#8f2f22');b.box(0,0,.083,.2,.03,.012,'#6e2219',0,0,.9).box(0,0,.084,.2,.03,.012,'#6e2219',0,0,-.9);for(const x of[-.05,.05])b.box(x,.215,0,.02,.06,.03,'#6e2219');b.box(0,.245,0,.14,.02,.035,'#6e2219').cyl(.11,.2,0,.03,.03,.07,'#c9a64c',8,1,0,-.5);return b}};
