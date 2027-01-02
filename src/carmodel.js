// Cars you can repair and drive: the numbers for each kind, the parts to find, and the models. Cars face +z, so +x is the driver's side.
Object.assign(ITEMS,{
  battery:{n:'car battery',p:'car batteries',max:1,t:'Fits any car. Open the bonnet to put it in.'},
  tyre:{n:'car wheel',max:1,t:'Fits any car. Stand where a wheel is missing to put it on.'}});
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
// which wheels are on, one bit each. A save or message without it, or one that disagrees with the count, gets the first ty wheels
function tyreMask(m,ty,n){m=Number.isInteger(m)&&m>=0&&m<1<<n?m:-1;let k=0;for(let j=0;j<n;j++)if(m>>j&1)k++;return m>=0&&k===ty?m:(1<<ty)-1}
// where a car with this much engine left is dented (see dents.js): for cars as they are found, and for saves from before there were dents
function dentGuess(i,hp){let dm=0;for(let n=Math.round((100-hp)/14),k=0;n>0&&k<40;k++){const z=hash(i*3+k,7)*14|0;if((dm>>z*2&3)<2){dm+=1<<z*2;n--}}return dm}
const DMAX=2**30-1;      // the highest number dents can have
// for a day there were six places: front left and right, the sides, back left and right
const dentOld=d=>[0,2,7,11,3,5].reduce((v,z,i)=>v|(d>>i*2&3)<<z*2,0);
function okCar(o,i){const q=carSpots[i];if(!q||!o||typeof o!=='object')return null;const K=CARK[q.truck?'truck':'sedan'],n=(v,a,b,d)=>Number.isFinite(v)?clamp(v,a,b):d,s=carStart(i);
  return{...(o.k?{k:1}:{}),x:n(o.x,-HALF,HALF,q.x),z:n(o.z,-HALF,HALF,q.z),a:n(o.a,-1e4,1e4,q.ry),b:o.b?1:0,y:n(o.y,0,K.tyres,s[1])|0,f:n(o.f,0,K.tank,s[2]),h:n(o.h,0,100,s[3]),it:okItems(o.it,K.cap),m:tyreMask(o.m,n(o.y,0,K.tyres,s[1])|0,K.tyres),dn:Number.isInteger(o.dn)&&o.dn>=0&&o.dn<=DMAX?o.dn:Number.isInteger(o.d)&&o.d>=0&&o.d<4096?dentOld(o.d):dentGuess(i,n(o.h,0,100,s[3]))}}
const okCars=a=>Array.isArray(a)?a.slice(0,60).map(okCar):[];

const carMats={};
function carGlass(){return carMats.g??=new THREE.MeshLambertMaterial({color:lin('#22323a'),transparent:true,opacity:.42,side:THREE.DoubleSide,depthWrite:false})}
const carGeo={};
function wheelGeo(rr){const b=new Build();{b.cyl(0,0,0,rr,rr,.22,'#222425',16,1,0,Math.PI/2);for(let i=0;i<8;i++)b.box(0,Math.sin(i*.785)*rr*.985,Math.cos(i*.785)*rr*.985,.225,.05,.03,'#191a1b',0,-i*.785)}
  for(const s of[-1,1]){b.cyl(s*.1,0,0,rr*.62,rr*.58,.04,'#858988',10,1,0,Math.PI/2);b.cyl(s*.125,0,0,rr*.2,rr*.16,.03,'#4c4f4f',7,1,0,Math.PI/2);for(let i=0;i<5;i++)b.box(s*.122,Math.sin(i*1.257)*rr*.4,Math.cos(i*1.257)*rr*.4,.012,.05,.05,'#3b3e3e',0,-i*1.257)}return b.geo()}
// what is left on the axle without a wheel: brake disc, calliper, hub and five studs
function hubGeo(rr){const b=new Build(),Q=Math.PI/2;b.cyl(0,0,0,rr*.5,rr*.5,.035,'#8b8783',16,1,0,Q);b.cyl(0,0,0,rr*.34,rr*.34,.07,'#6a4a36',12,1,0,Q);b.cyl(0,0,0,rr*.17,rr*.17,.13,'#4c4f4f',8,1,0,Q);b.box(0,rr*.3,-rr*.3,.1,rr*.34,rr*.24,'#4a3a30',0,.78);for(const s of[-1,1])for(let i=0;i<5;i++)b.cyl(s*.05,Math.sin(i*1.257)*rr*.25,Math.cos(i*1.257)*rr*.25,.011,.011,.05,'#b9bdbd',5,1,0,Q);return b.geo()}
function beamCar(b,a0,a1,wd,th,col){const A=new THREE.Vector3(...a0),B=new THREE.Vector3(...a1),D=B.clone().sub(A),L=D.length();b.add(BOX,new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),D.normalize()),new THREE.Vector3(th,L,wd)),col)}
const quadT=(a,b,c,d)=>tri([...a,...b,...c,...a,...c,...d]);
function carSeat(b,x,y,z,w,back=.56){b.bev(x,y-.13,z+.04,w,.13,.5,'#4a4238');b.bev(x,y+back/2-.1,z-.24,w*.95,back,.11,'#544b40',0,-.14);b.bev(x,y+back+.02,z-.31,w*.5,.13,.08,'#4a4238',0,-.14)}
// a part that opens: built in car coordinates, turning about the hinge at [x,y,z]
function hinged(body,at,b,glass){const g=new THREE.Group(),in_=new THREE.Group();g.position.set(...at);in_.position.set(-at[0],-at[1],-at[2]);in_.add(mesh(b));if(glass&&glass.length){const m=new THREE.Mesh(quadGeo(glass),carGlass());m.renderOrder=2;m.quads=glass;in_.add(m)}g.add(in_);body.add(g);return g}
// a side profile of thickness th, leaning in with height like the body: half width x0 at y0 and x1 at y1
function sidePlate(b,pts,s,th,col,x0,x1,y0,y1){const n=b.p.length;b.extr(pts,th,col);const w=b.p;for(let k=n;k<w.length;k+=3)w[k]+=s*(lerp(x0,x1,(w[k+1]-y0)/(y1-y0))-th/2)}
// a sheet along [z,y] points, wd wide: bonnet, boot lid
function sheet(b,pts,wd,col,th=.022){for(let k=0;k<pts.length-1;k++){const[z0,y0]=pts[k],[z1,y1]=pts[k+1];beamCar(b,[0,y0,z0],[0,y1,z1],th,wd,col)}}
// the engine: cast block, red rocker cover with its leads, air filter, manifold, belt and radiator. y is the middle of the block;
// it is .24*h tall above that, k widens it and l lengthens it
function carEngine(b,y,z,k,h=1,l=1){const X=v=>v*k,Y=v=>y+v*h,Z=v=>z+v*l,box=(x,u,v,w,t,d,col,rx=0)=>b.box(X(x),Y(u),Z(v),w*k,t*h,d*l,col,0,rx),
  rod=(a,c,th,col)=>beamCar(b,[X(a[0]),Y(a[1]),Z(a[2])],[X(c[0]),Y(c[1]),Z(c[2])],th,th,col),wheel=(x,u,v,r,col)=>b.cyl(X(x),Y(u),Z(v),r*h,r*h,.035*l,col,12,1,Math.PI/2);
  box(0,-.14,0,.76,.04,.84,'#17191a');for(const s of[-1,1])box(s*.3,-.1,-.02,.07,.07,.5,'#2c3032');
  box(0,-.01,-.04,.42,.25,.54,'#8a9094');for(let i=0;i<3;i++)box(0,-.07+i*.06,-.04,.435,.016,.54,'#5d6367');
  box(0,.135,-.04,.36,.06,.52,'#b9bfc2');box(0,.19,-.04,.24,.07,.48,'#c23a28');for(const s of[-1,1])box(s*.07,.23,-.04,.035,.014,.42,'#e06a4c');
  b.cyl(X(.03),Y(.235),Z(-.2),.04*k,.04*k,.03*h,'#e0b13c',8);for(let i=0;i<4;i++){const v=-.22+i*.12;b.cyl(X(.165),Y(.185),Z(v),.022*k,.022*k,.05*h,'#e8e4d8',6);rod([.165,.2,v],[.25,.17,v+.05],.02,'#16171a');rod([.25,.17,v+.05],[.17,.08,.24],.018,'#16171a')}
  for(let i=0;i<4;i++){const v=-.22+i*.12;rod([-.2,.08,v],[-.29,.05,v],.045,'#8a4a2c');rod([-.29,.05,v],[-.31,-.11,-.08],.045,'#8a4a2c')}
  b.cyl(X(-.27),Y(.17),Z(-.18),.12*k,.12*k,.085*h,'#26292b',14);b.cyl(X(-.27),Y(.22),Z(-.18),.125*k,.125*k,.018*h,'#cdd3d6',14);b.cyl(X(-.27),Y(.235),Z(-.18),.02*k,.02*k,.02*h,'#26292b',6);rod([-.27,.17,-.07],[-.1,.14,.02],.06,'#1c1e20');
  wheel(0,-.03,.255,.085,'#3a3f42');wheel(.17,.09,.25,.055,'#c9cfd0');wheel(-.14,.08,.25,.045,'#c9cfd0');for(const[a,c]of[[[0,-.11],[.22,.09]],[[.17,.145],[-.14,.125]],[[-.18,.07],[-.05,-.1]]])rod([a[0],a[1],.275],[c[0],c[1],.275],.022,'#101112');
  box(0,0,.5,.62,.24,.06,'#33383b');box(0,.14,.5,.64,.05,.08,'#c9cfd0');for(let i=0;i<9;i++)box((i-4)*.062,-.005,.465,.012,.2,.008,'#6d7477');b.cyl(X(.18),Y(.175),Z(.5),.03*k,.03*k,.025*h,'#17191a',8);
  rod([.08,.14,.22],[.2,.13,.47],.06,'#151618');rod([-.12,-.06,.24],[-.24,-.08,.47],.06,'#151618')}
function carModel(q,i){
  const T=q.truck,K=CARK[T?'truck':'sedan'],W=K.W,c=q.c,b=new Build(),g=new THREE.Group(),body=new THREE.Group(),dark='#1a1c1e',dk=shade(c,.5),md=shade(c,.8),trim='#3a342d',H=k=>hash(i*7+k,k*3+1),glass=[],doors=[],bump=[new Build(),new Build()];let hood,lid,filler;
  const arch=(z,r=.44,y=.36,h=.42)=>Array.from({length:7},(_,k)=>{const t=k/6*Math.PI;return[z+Math.cos(t)*r,y+Math.sin(t)*h]});
  const batt=mesh(CARITEM.battery()),engine=new THREE.Vector3();
  if(!T){
    const fx=W*.5,tx=W*.45;
    // front wings, nose and engine bay, open under the bonnet
    for(const s of[-1,1])sidePlate(b,[[.8,.34],[.8,.93],[1.7,.84],[2.06,.76],[2.18,.6],[2.16,.34],...arch(1.36)],s,.14,c,fx,tx,.34,.93);
    b.box(0,.5,2.12,W*.82,.34,.09,c);beamCar(b,[0,.76,2.055],[0,.62,2.165],.04,W*.74,c);carEngine(b,.595,1.4,1);engine.set(0,.83,1.34);batt.position.set(.47,.62,1.9);
    // rear wings, boot tub and shelf behind the back seat
    for(const s of[-1,1])sidePlate(b,[[-2.16,.34],[-2.2,.56],[-2.17,.8],[-2.02,.9],[-1.3,.94],[-1.22,.84],[-.86,.5],[-.86,.34],...arch(-1.34)],s,.14,c,fx,tx,.34,.94);
    b.box(0,.54,-1.68,W*.72,.06,1.02,'#2e2b26');b.box(0,.56,-2.17,W*.84,.46,.06,c);b.box(0,.76,-1.13,W*.78,.38,.06,trim);b.box(0,.915,-1.35,W*.78,.03,.44,'#25241f');b.box(0,.94,-1.55,W*.8,.025,.06,c);
    // floor and what the driver sees
    b.box(0,.3,.0,W*.9,.1,3.3,dark);b.box(0,.365,-.18,W*.86,.03,1.9,'#33302a');b.box(0,.6,.84,W*.86,.58,.06,'#23272a');
    for(const s of[-1,1]){b.box(s*(W*.5-.1),.39,-.02,.1,.07,1.7,dk);b.box(s*.38,.385,.2,.42,.012,.5,'#1e1d1a')}
    for(let k=0;k<3;k++){b.box(.24+k*.11,.45,.76,.06,.09,.03,'#5d6264',0,.5);b.box(.24+k*.11,.43,.72,.075,.05,.02,'#101112',0,.5)}
    b.box(0,.5,.16,.18,.22,.86,'#2b2d2d');b.cyl(0,.68,.34,.016,.016,.16,'#15171a',6,1,-.25);b.bev(0,.77,.32,.06,.06,.06,'#101112');b.box(0,.65,-.02,.05,.04,.26,'#3b3f41',0,-.3);
    b.bev(0,.86,.72,W*.8,.2,.24,'#2b2d2d');b.box(.38,.965,.66,.34,.07,.12,'#232525');for(const x of[.31,.45]){b.cyl(x,.95,.598,.045,.045,.012,'#0d0e0f',12,1,Math.PI/2);b.box(x,.962,.59,.008,.035,.004,'#e8a33c',0,0,x>.4?-.7:.5)}
    b.box(0,.87,.597,.24,.1,.012,'#15171a');b.box(-.05,.88,.59,.09,.028,.006,'#3f5c4a');for(const x of[.03,.09])b.cyl(x,.86,.588,.016,.016,.02,'#8d9092',8,1,Math.PI/2);for(const x of[-.66,-.16,.16,.66])for(let k=0;k<3;k++)b.box(x,.93-k*.022,.598,.11,.008,.008,'#0d0e0f');b.box(-.42,.81,.597,.44,.13,.008,'#242625');b.box(-.42,.85,.59,.08,.018,.012,'#6b6e6e');
    b.box(0,1.34,.08,.22,.07,.02,'#121314');b.box(0,1.34,.068,.2,.055,.004,'#6f8088');b.box(0,1.39,.11,.012,.05,.012,'#121314');for(const s of[-1,1])b.box(s*.36,1.385,.02,.4,.012,.14,'#7d7666');
    b.box(0,.695,2.165,.62,.15,.05,dark);for(let k=0;k<3;k++)b.box(0,.645+k*.05,2.185,.58,.014,.02,'#6b6e6e');
    for(const s of[-1,1]){b.box(s*K.lx,.67,2.13,.36,.17,.12,dark);b.box(s*K.lx,.67,2.17,.3,.12,.06,'#cfc9ae');b.box(s*W*.36,.74,-2.195,.34,.13,.03,'#4e1712');b.box(s*W*.27,.74,-2.205,.08,.1,.03,'#b3aa8c')}
    bump[0].bev(0,.45,2.2,W*.99,.18,.16,'#54585a');bump[1].bev(0,.46,-2.21,W*.99,.18,.16,'#54585a');b.box(0,.7,-2.205,.4,.12,.02,'#b9b39c');b.box(.5,.3,-2.14,.06,.06,.24,'#2b2d2e');
    const gw=W*.8,gt=W*.64,X=y=>lerp(gw,gt,(y-.92)/.5)/2,P=(s,p)=>[s*X(p[1]),p[1],p[0]],R0=[-1.56,.92],R1=[-1.03,1.41],F1=[.1,1.42],F0=[.84,.92],rw=gt+.05;
    b.extr([[-1.12,1.385],[-1.02,1.445],[.08,1.462],[.2,1.39]],rw+.05,c,rw-.04);b.box(0,1.375,-.45,rw-.06,.02,1.1,'#8d8674');
    for(const s of[-1,1]){beamCar(b,P(s,R0),P(s,R1),.12,.05,c);beamCar(b,P(s,F0),P(s,F1),.07,.05,c);beamCar(b,P(s,[-.36,.92]),P(s,[-.36,1.42]),.08,.05,c);glass.push([P(s,R0),P(s,R1),P(s,[-.9,1.41]),P(s,[-1.22,.92])])}
    glass.push([P(-1,F0),P(1,F0),P(1,F1),P(-1,F1)],[P(-1,R0),P(1,R0),P(1,R1),P(-1,R1)]);
    // the four doors, in seat order: each with its window, frame, handle and trim inside
    for(const n of[0,1,2,3]){const s=n%2?-1:1,rear=n>1,d=new Build(),out=y=>lerp(fx-.005,tx+.005,(y-.36)/.57);
      sidePlate(d,rear?[[-.375,.36],[-.86,.36],[-.86,.5],[-1.22,.84],[-1.22,.93],[-.375,.93]]:[[-.35,.36],[-.35,.93],[.795,.93],[.795,.36]],s,.06,c,out(.36),out(.93),.36,.93);
      const Q=rear?[[-1.2,.93],[-.9,1.39],[-.39,1.4],[-.39,.93]]:[[-.33,.93],[-.33,1.4],[.09,1.4],[.79,.93]];for(let k=0;k<3;k++)beamCar(d,P(s*1.004,Q[k]),P(s*1.004,Q[k+1]),.032,.026,dk);beamCar(d,P(s,Q[3]),P(s,Q[0]),.03,.04,dk);
      const z=rear?-.62:.22,zl=rear?.46:1.0;d.box(s*(out(.64)-.075),.64,z,.025,.46,zl,trim);d.box(s*(out(.7)-.11),.68,z-.04,.07,.06,zl*.66,'#242320');d.box(s*(out(.8)-.095),.8,z-zl*.22,.03,.03,.11,'#9a9d9e');d.cyl(s*(out(.52)-.09),.52,z+zl*.2,.085,.085,.015,'#1b1a17',10,1,0,Math.PI/2);
      d.box(s*(out(.8)+.008),.8,rear?-.52:-.22,.03,.035,.15,'#7c8081');d.box(s*(out(.72)+.004),.72,z,.012,.025,zl*.98,dk);if(!rear){d.box(s*(tx+.09),1.0,.66,.17,.11,.08,c);d.box(s*(tx+.09),1.0,.615,.13,.08,.01,'#6f8088');d.box(s*(tx+.01),.97,.68,.06,.03,.04,c)}
      doors.push({g:hinged(body,[s*(W*.48),.6,rear?-.375:.795],d,[[P(s,Q[0]),P(s,Q[1]),P(s,Q[2]),P(s,Q[3])]]),s})}
    // bonnet and boot lid
    const hb=new Build();sheet(hb,[[.86,.937],[1.7,.85],[2.065,.768]],W*.86,c);for(const s of[-1,1])hb.box(s*.24,.958,.98,.44,.012,.018,dark,0,.1);hb.box(0,.85,1.45,W*.6,.012,.7,'#2a2d2e',0,.105);hood=hinged(body,[0,.935,.86],hb);
    const tb=new Build();sheet(tb,[[-1.57,.95],[-2.03,.925],[-2.16,.86]],W*.8,c,.03);beamCar(tb,[0,.86,-2.16],[0,.8,-2.2],.03,W*.8,c);tb.box(0,.94,-2.02,.2,.02,.03,'#7c8081');lid={g:hinged(body,[0,.95,-1.57],tb),ax:1.2};
    for(const k of[0,1,2,3]){const s=K.seats[k];carSeat(b,s[0],s[1],s[2],k<2?.52:.66,k<2?.56:.44)}
    for(let k=0;k<7;k++){const s=k%2?1:-1,Z=-2.1+H(k)*4.2,Y=.48+H(k+9)*.26;if(Math.abs(Z-1.36)<.6||Math.abs(Z+1.34)<.6||Z>-1.25&&Z<.85)continue;b.cyl(s*(lerp(W,W*.9,(Y-.34)/.6)/2+.006),Y,Z,.08+H(k+20)*.1,.08+H(k+21)*.1,.008,shade('#5a3524',.8+H(k+30)*.5),6,.55+H(k+31),0,Math.PI/2)}
    filler=[-(W*.5-.03),.72,-1.86];
    // an empty roof rack tells a drivable car from a wreck
    for(const z of[-.75,-.1])b.box(0,1.49,z,rw*.98,.035,.05,'#2d3032');for(const s of[-1,1])b.box(s*rw*.45,1.51,-.42,.035,.03,.72,'#2d3032');
  }else{
    b.extr([[-2.9,.55],[-2.9,.8],[1.15,.8],[1.15,.55]],1.2,'#2c2f2c');
    for(const s of[-1,1])sidePlate(b,[[2.3,.6],[2.3,1.6],[2.95,1.45],[3,.6]],s,.22,c,W*.5,W*.45,.6,1.6);b.box(0,1.0,2.93,W*.72,.82,.1,c);b.box(0,.66,2.62,W*.72,.1,.66,dark);carEngine(b,1.08,2.5,1.3,1.35,.74);engine.set(0,1.4,2.46);batt.position.set(.55,1.06,2.62);
    b.extr([[1.15,.6],[1.15,1.0],[2.35,1.0],[2.35,.6]],W,c);b.box(0,1.012,1.76,W*.9,.02,1.1,'#2b2a24');
    b.box(0,1.68,1.17,W*.96,1.42,.06,c);b.box(0,1.62,1.21,W*.9,1.2,.02,'#4a5034');b.extr([[1.12,2.35],[1.15,2.42],[1.9,2.44],[2.1,2.36]],W*.93,c,W*.86);b.box(0,.72,3.04,W*.98,.3,.14,'#3b3f38');b.box(0,.84,3.17,W*.7,.08,.18,'#2d3032');for(let k=0;k<4;k++)b.box(0,1+k*.09,2.99,.9,.03,.05,dark);
    for(const s of[-1,1]){b.bev(s*(W/2-.08),.98,2,.3,.1,1.15,md);b.box(s*K.lx,1.05,3,.3,.24,.08,'#d9d3b4');b.box(s*.95,.86,-2.95,.2,.12,.05,'#5a1712')}
    const P=(s,y,z)=>[s*lerp(W*.47,W*.43,(y-1.57)/.8),y,z];
    for(const s of[-1,1]){beamCar(b,P(s,1.57,2.34),P(s,2.38,2.04),.08,.06,c);beamCar(b,P(s,1.57,1.2),P(s,2.38,1.2),.1,.06,c)}glass.push([P(-1,1.57,2.34),P(1,1.57,2.34),P(1,2.38,2.04),P(-1,2.38,2.04)]);
    for(const s of[1,-1]){const d=new Build(),Q=[P(s,1.57,1.27),P(s,2.34,1.27),P(s,2.34,2.01),P(s,1.57,2.3)];
      d.box(s*(W/2-.05),1.28,1.74,.08,.6,1.12,c);d.box(s*(W/2-.105),1.28,1.74,.02,.5,1.0,trim);d.box(s*(W/2-.14),1.33,1.7,.06,.06,.6,'#242320');d.box(s*(W/2-.12),1.46,1.45,.03,.03,.12,'#9a9d9e');d.box(s*(W/2),1.38,1.42,.03,.04,.16,dark);d.box(s*(W/2-.005),1.16,1.74,.02,.03,1.08,dk);d.bev(s*(W/2+.14),1.75,2.2,.16,.3,.06,dark);d.box(s*(W/2+.05),1.75,2.22,.14,.025,.025,dark);
      for(let k=0;k<3;k++)beamCar(d,Q[k],Q[k+1],.05,.035,md);beamCar(d,Q[3],Q[0],.05,.05,md);doors.push({g:hinged(body,[s*(W/2-.03),1.3,2.31],d,[Q]),s})}
    const hb=new Build();sheet(hb,[[2.33,1.615],[2.96,1.47]],W*.86,c,.05);hb.box(0,1.49,2.66,.5,.02,.3,dk,0,.23);hood=hinged(body,[0,1.6,2.33],hb);
    for(const k of[0,1]){const s=K.seats[k];carSeat(b,s[0],s[1],s[2],.72)}b.bev(0,1.47,2.24,W*.84,.24,.24,'#2b2d2a');
    for(const x of[.4,.55,.68]){b.cyl(x,1.55,2.118,.045,.045,.012,'#0d0e0f',10,1,Math.PI/2);for(let k=0;k<7;k++){const a=-2.3+k*.767;b.box(x-Math.sin(a)*.036,1.55+Math.cos(a)*.036,2.11,.004,.01,.003,'#d8d2c2',0,0,a)}}b.box(0,1.46,2.118,.26,.1,.012,'#15171a');b.box(-.52,1.46,2.118,.4,.13,.01,'#3a3d34');
    b.cyl(0,1.2,1.92,.018,.018,.4,'#15171a',6,1,-.3);b.bev(0,1.41,1.86,.07,.07,.07,'#101112');for(let k=0;k<3;k++)b.box(.3+k*.13,1.07,2.24,.07,.1,.03,'#5d6264',0,.5);
    b.box(0,.95,-.95,W,.16,3.9,'#4d5438');for(const s of[-1,1]){b.box(s*(W/2-.04),1.22,-.95,.06,.42,3.86,'#555d3f');for(let k=0;k<5;k++)b.box(s*(W/2),1.2,-2.7+k*.88,.03,.44,.09,'#454c32')}b.box(0,1.22,.97,W,.42,.06,'#555d3f');
    const tb=new Build();tb.box(0,1.23,-2.9,W*.94,.42,.06,'#555d3f');for(const s of[-1,1]){tb.box(s*W*.4,1.23,-2.94,.09,.44,.02,'#454c32');tb.box(s*W*.43,1.4,-2.945,.05,.06,.03,'#8d9092')}lid={g:hinged(body,[0,1.03,-2.9],tb),ax:-2.5};
    for(const s of[-1,1])b.bev(s*.66,1.16,-.95,.5,.12,2.6,'#6a5136');
    // canvas: ribs and a cover open at the back
    const rib=[[-W*.51,1.4],[-W*.51,1.95],[-W*.42,2.4],[-W*.2,2.58],[W*.2,2.58],[W*.42,2.4],[W*.51,1.95],[W*.51,1.4]];
    for(let k=0;k<rib.length-1;k++)for(let j=0;j<4;j++){const z0=-2.85+j*.95,z1=z0+.95,A=rib[k],B=rib[k+1];b.add(quadT([A[0],A[1],z0],[B[0],B[1],z0],[B[0],B[1],z1],[A[0],A[1],z1]),ID,shade('#626c43',.84+((j+k)%2)*.1+H(k*4+j)*.08))}
    for(const z of[-2.85,-.95,.95])for(let k=0;k<rib.length-1;k++)beamCar(b,[rib[k][0]*1.005,rib[k][1],z],[rib[k+1][0]*1.005,rib[k+1][1],z],.07,.05,'#4a5234');b.add(quadT([-W*.51,1.4,.95],[-W*.42,2.4,.95],[W*.42,2.4,.95],[W*.51,1.4,.95]),ID,shade('#5d6740',.8));
    b.cyl(-(W/2-.22),.72,.35,.24,.24,.7,'#3b3f38',12,1,Math.PI/2);filler=[-(W/2-.02),.86,.35]}
  b.cyl(filler[0],filler[1],filler[2],.06,.06,.035,'#1c1e20',10,1,0,Math.PI/2);b.cyl(filler[0]-.012,filler[1],filler[2],.028,.028,.03,'#0a0b0c',8,1,0,Math.PI/2);
  // the flap over the filler, and the battery tray with its two cables. A car found without a battery has a dead one in it
  const fb=new Build();fb.box(filler[0]-.035,filler[1],filler[2],.015,.17,.17,c);fb.box(filler[0]-.044,filler[1],filler[2]-.05,.006,.03,.03,dark);const flap=hinged(body,[filler[0]-.035,filler[1],filler[2]+.085],fb);
  {const p=batt.position;b.box(p.x,p.y-.122,p.z,.42,.024,.28,'#0d0e0f');for(const s of[-1,1])beamCar(b,[p.x+s*.11,p.y+.17,p.z+.04],[p.x+s*.17-.12,p.y+.03,p.z-.2],.028,.028,s>0?'#b8281f':'#101112')}
  const db=new Build();db.bev(0,0,0,.34,.22,.2,'#5a4a38').box(0,.12,0,.345,.03,.205,'#6b5a44').box(.04,.0,.103,.14,.08,.008,'#7a3f22');for(const s of[-1,1])db.cyl(s*.11,.155,.04,.03,.032,.05,'#9db5a4',8);const dead=mesh(db);dead.position.copy(batt.position);body.add(dead);
  // amber lenses for the blinkers, and the truck's reversing lamps
  for(const s of[-1,1]){if(!T){b.box(s*.86,.67,2.14,.08,.09,.08,'#8a5f16');b.box(s*.805,.74,-2.2,.07,.13,.03,'#8a5f16')}else{b.box(s,1.05,2.99,.09,.16,.06,'#8a5f16');b.box(s*.79,.86,-2.95,.09,.1,.05,'#8a5f16');b.box(s*.66,.86,-2.95,.1,.1,.05,'#b3aa8c')}}
  const main=mesh(b),bumps=T?[]:bump.map(q=>mesh(q));body.add(main,batt,...bumps);const cargo=new THREE.Group();body.add(cargo);
  // windscreen, back window and the small ones behind, each by itself so that they break one at a time
  for(const Q of T?[glass]:[[glass[2]],[glass[3]],glass.slice(0,2)]){const gl=new THREE.Mesh(quadGeo(Q),carGlass());gl.renderOrder=2;gl.quads=Q;body.add(gl)}
  const sb=new Build();sb.add(new THREE.TorusGeometry(T?.22:.17,.018,5,14),ID,'#1d1f20').box(0,0,0,T?.42:.32,.03,.02,'#26292a').box(0,-.08,0,.03,.15,.02,'#26292a').cyl(0,0,.1,.025,.025,.24,'#26292a',6,1,Math.PI/2);const sw=mesh(sb,false);sw.position.set(...K.wheel);sw.rotation.order='YXZ';sw.rotation.x=T?.75:.4;body.add(sw);
  const wheels=[];for(const z of K.wz)for(const s of[1,-1]){const p=new THREE.Group(),spin=new THREE.Group(),key=K.rr;const full=new THREE.Mesh(carGeo['w'+key]??=wheelGeo(key),CMAT),bare=new THREE.Mesh(carGeo['b'+key]??=hubGeo(key),CMAT);full.castShadow=bare.castShadow=true;spin.add(full,bare);p.add(spin);p.position.set(s*K.wx,K.rr,z);g.add(p);wheels.push({p,spin,full,bare,front:z===K.wz[0],s,z})}
  // lit lamps and a soft cone of light, shown when the lights are on
  const lamps=new THREE.Group(),lit=new THREE.Group();lamps.add(lit);for(const s of[-1,1])for(const e of[0,1]){const lb=new Build();e?lb.box(s*(T?.95:W*.36),T?.86:.74,-K.half-(T?.03:0),.22,.1,.05,'#c4281a'):lb.box(s*K.lx,K.ly,K.front+.02,.27,.11,.04,'#fff3cf');lit.add(new THREE.Mesh(lb.geo(),carMats.l??=new THREE.MeshBasicMaterial({vertexColors:true})))}      // right front, right back, left front, left back
  for(const s of[-1,1]){const k=new THREE.Mesh(carGeo.cone??=new THREE.ConeGeometry(2.4,11,10,1,true).rotateX(-Math.PI/2).translate(0,0,5.5),carMats.c??=new THREE.MeshBasicMaterial({color:'#fff0c0',transparent:true,opacity:.07,depthWrite:false,side:THREE.DoubleSide,fog:false}));k.position.set(s*K.lx,K.ly,K.front+.05);k.rotation.x=.05;lamps.add(k)}
  lamps.visible=false;body.add(lamps);g.add(body);g.rotation.order='YXZ';const sig=carSignals(K,T,body),dials=carDials(K,T,body);return{g,body,main,bumps,sw,wheels,lamps,sig,dials,doors,hood,lid,batt,engine,dead,flap,cargo,filler}}
// the lamps that come and go while driving. +x is the car's left side
function carSignals(K,T,body){const mat=carMats.l??=new THREE.MeshBasicMaterial({vertexColors:true}),z=-K.half,lamp=f=>{const b=new Build();f(b);const m=new THREE.Mesh(b.geo(),mat);m.visible=false;body.add(m);return m},side=s=>lamp(b=>{if(T){b.box(s,1.05,3.025,.11,.18,.03,'#ffae18');b.box(s*.79,.86,z-.04,.11,.12,.04,'#ffae18')}else{b.box(s*.86,.67,2.18,.1,.11,.03,'#ffae18');b.box(s*.815,.74,z-.028,.09,.14,.03,'#ffae18')}});
  return{left:side(1),right:side(-1),brake:(()=>{const g=new THREE.Group();for(const s of[-1,1])g.add(lamp(b=>b.box(s*(T?.95:K.W*.36),T?.86:.74,z-(T?.06:.03),T?.23:.24,.125,.012,'#ff5a3c')));g.add(lamp(b=>b.box(0,T?1.4:1.01,z+(T?-.03:.645),.3,.035,.02,'#ff4a30')));for(const m of g.children)m.visible=true;g.visible=false;body.add(g);return g})(),      // right, left, and the one in the middle
    rev:lamp(b=>{for(const s of[-1,1])b.box(s*(T?.66:K.W*.27),T?.86:.74,z-(T?.03:.026),.1,.11,.025,'#ffffff')})}}
// a dashboard that works: speed and fuel needles, engine gauge and the little lamps. The driver looks forward along +z
function carDials(K,T,body){const b=new Build(),y=T?1.55:.955,z=T?2.104:.8,X=T?[.55,.68,.4]:[.38,.25,.51],R=T?.045:.052;
  if(!T){b.box(.38,.945,.84,.44,.13,.06,'#181b1d');for(let i=0;i<3;i++)b.cyl(X[i],y,z+.008,i?.04:R,i?.04:R,.012,'#48535a',14,1,Math.PI/2);for(let i=0;i<3;i++){const r=(i?.04:R)*.82;for(let k=0;k<7;k++){const a=-2.3+k*.767;b.box(X[i]-Math.sin(a)*r,y+Math.cos(a)*r,z,.004,.011,.003,'#d8d2c2',0,0,a)}}body.add(mesh(b,false))}
  const mat=c=>new THREE.MeshBasicMaterial({color:c}),needle=(x,l)=>{const g=new THREE.Group(),m=new THREE.Mesh(new THREE.BoxGeometry(.005,l,.003),carMats.n??=mat('#ff7a4a'));m.position.y=l/2-.006;g.add(m);g.position.set(x,y,z-.004);body.add(g);return g},
    tell=(x,ty,c)=>{const m=new THREE.Mesh(carGeo.tell??=new THREE.BoxGeometry(.018,.012,.004),carMats['t'+c]??=mat(c));m.position.set(x,ty,z-.004);m.visible=false;body.add(m);return m},ty=y+(T?.062:-.052);
  const[x0]=X;
  // the radio in the middle of the dashboard: a display and two knobs, and what lights up when it is on (radio.js)
  const rz=T?2.105:.586,ry=T?1.46:.88,radio=new THREE.Group();radio.position.set(0,ry,rz);if(T){const r=new Build();r.box(-.03,ry+.012,rz+.005,.1,.03,.006,'#3f5c4a');for(const x of[.05,.1])r.cyl(x,ry,rz,.016,.016,.02,'#8d9092',8,1,Math.PI/2);body.add(mesh(r,false))}
  {const d=new THREE.Mesh(carGeo.rad??=new THREE.BoxGeometry(.092,.03,.003),carMats.rad??=mat('#7fe0a0'));d.position.set(T?-.03:-.05,T?.012:0,0);radio.add(d);const n=radio.need=new THREE.Mesh(carGeo.radn??=new THREE.BoxGeometry(.004,.026,.003),carMats.radn??=mat('#7a1c10'));n.position.set(0,0,-.003);d.add(n);radio.visible=false;body.add(radio)}
  return{radio,spd:needle(X[0],T?.038:.044),fuel:needle(X[1],T?.036:.032),temp:needle(X[2],T?.036:.032),left:tell(x0+.045,ty,'#38e060'),right:tell(x0-.045,ty,'#38e060'),high:tell(x0+.015,ty,'#3a8cff'),warn:tell(x0-.015,ty,'#ff3a22')}}
function quadGeo(Q){const g=tri(Q.flatMap(([a,b,c,d])=>[...a,...b,...c,...a,...c,...d]));g.computeVertexNormals();return g}
// things in the backpack
const CARITEM={
  battery(){const b=new Build();b.bev(0,0,0,.34,.22,.2,'#23282b').box(0,.12,0,.345,.03,.205,'#3b4347').box(0,.0,.103,.2,.1,.008,'#b0532c');for(const s of[-1,1])b.cyl(s*.11,.155,.04,.022,.026,.05,s>0?'#a8322a':'#8d9294',8);b.box(0,.17,-.03,.26,.012,.03,'#14181a');return b},
  tyre(){const b=new Build(),n=16;for(let i=0;i<n;i++){const a=i/n*6.2832;b.box(Math.sin(a)*.215,Math.cos(a)*.215,0,.115,.1,.17,i%2?'#242627':'#2b2d2e',0,0,-a);b.box(Math.sin(a)*.27,Math.cos(a)*.27,0,.05,.02,.18,'#17191a',0,0,-a)}for(const s of[-1,1]){b.cyl(0,0,s*.06,.175,.165,.03,'#858988',10,1,Math.PI/2);b.cyl(0,0,s*.078,.06,.05,.02,'#4c4f4f',7,1,Math.PI/2);for(let i=0;i<5;i++)b.box(Math.sin(i*1.257)*.115,Math.cos(i*1.257)*.115,s*.077,.035,.035,.01,'#3b3e3e',0,0,-i*1.257)}return b},
  fuel(){const b=new Build();b.bev(0,0,0,.3,.36,.16,'#8f2f22');b.box(0,0,.083,.2,.03,.012,'#6e2219',0,0,.9).box(0,0,.084,.2,.03,.012,'#6e2219',0,0,-.9);for(const x of[-.05,.05])b.box(x,.215,0,.02,.06,.03,'#6e2219');b.box(0,.245,0,.14,.02,.035,'#6e2219').cyl(.11,.2,0,.03,.03,.07,'#c9a64c',8,1,0,-.5);return b},
  // the same can, faded and with its cap off
  ecan(){const b=new Build();b.bev(0,0,0,.3,.36,.16,'#8a5a4a');b.box(0,0,.083,.2,.03,.012,'#6b4438',0,0,.9).box(0,0,.084,.2,.03,.012,'#6b4438',0,0,-.9);for(const x of[-.05,.05])b.box(x,.215,0,.02,.06,.03,'#6b4438');b.box(0,.245,0,.14,.02,.035,'#6b4438').cyl(.11,.195,0,.028,.03,.05,'#3a3c3c',8).cyl(.11,.221,0,.021,.021,.004,'#0c0d0d',8).cyl(.155,.17,.02,.028,.028,.02,'#c9a64c',8,1,0,1.3);return b}};
