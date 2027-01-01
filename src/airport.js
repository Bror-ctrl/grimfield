// ---------- Harrow Airport, in the east: a runway you can race on, a terminal, hangars, a tower, and the people who never got away ----------
PLACES.push({n:'Harrow Airport',x:610,z:0,r:150,danger:2});
// a closed fence of wire, cheap to draw: posts, rails and a few wires. Built in frames of 60 m
function wireFence(K,piece,a,c,e,f,H=2.4,wire=true){const{at}=K,hz=c===f,L=Math.hypot(e-a,f-c),m=Math.max(1,Math.round(L/54));for(let j=0;j<m;j++){const x0=lerp(a,e,j/m),z0=lerp(c,f,j/m),x1=lerp(a,e,(j+1)/m),z1=lerp(c,f,(j+1)/m),l=L/m;piece((x0+x1)/2,(z0+z1)/2,l/2,()=>{const n=Math.round(l/3);for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n),z=lerp(z0,z1,i/n);at(x,z).box(x,H/2,z,.08,H,.08,'#6d7468')}
    const b=at(x0,z0),X=(x0+x1)/2,Z=(z0+z1)/2;for(const y of[.06,H-.04])b.box(X,y,Z,hz?l:.05,.05,hz?.05:l,'#7d847a');for(let y=.3;y<H-.1;y+=.3)b.box(X,y,Z,hz?l:.018,.018,hz?.018:l,'#8b9285');for(let i=0;i<l;i+=.5){const x=lerp(x0,x1,i/l),z=lerp(z0,z1,i/l);b.box(x,H/2,z,.016,H,.016,'#8b9285')}
    if(wire)for(const s of[-.14,0,.14])b.box(X+(hz?0:s),H+.2-Math.abs(s),Z+(hz?s:0),hz?l:.025,.025,hz?.025:l,'#787f76');solidBox(X,Z,hz?l:.12,hz?.12:l,0,H)})}}
function buildAirport(K,k,piece){
  const{at,car,crate,barrel,tyres,splat,container,bags,pump,tint}=K,{P,frame,indoors,rect,hit,put,spot,wall,lamp,sign,cab,fridge,counter,locker,med,J,tn,h1,Q}=k,{bld,wc}=outBuildings(K,k,piece),iw='#cfd0c8',io={T:.16,trim:'#8fa0a6'};
  const slab=(x0,x1,z0,z1,y,c)=>frame(0,0,1,1,'s',()=>rect(x0,x1,z0,z1,-.1,y,c)),box2=(x,z,s,kind='woodbox',ry=.3)=>{crate(x,z,s,0,ry);box(x,z,s*1.05,s*1.05,kind);boxes[boxes.length-1].ry=ry};
  const tar='#4b4d50',con='#7d7c75';
  // ---------- runway, taxiways, apron ----------
  // Layers: paving to .05, paint at .062, rubber and oil just over the paint. Any closer together and they flicker from a distance.
  const WHT='#d6d4ca',Y='#d2a93a',PY=.062;
  const flat=(x,z,w,d,c,y=PY,ry=0)=>at(x,z).box(x,y-.03,z,w,.06,d,c,ry),tile=(x0,x1,z0,z1,y,c)=>slab(x0,x1,z0,z1,y,c);
  const line=(x0,z0,x1,z1,w,c,y=PY)=>{const L=Math.hypot(x1-x0,z1-z0);flat((x0+x1)/2,(z0+z1)/2,w,L,c,y,Math.atan2(x1-x0,z1-z0))};
  const arc=(cx,cz,r,a0,a1,w,c)=>{for(let i=0;i<10;i++){const a=lerp(a0,a1,i/10),b=lerp(a0,a1,(i+1)/10);line(cx+Math.sin(a)*r,cz+Math.cos(a)*r,cx+Math.sin(b)*r,cz+Math.cos(b)*r,w,c)}};
  // paving that fills the inside corner where two strips meet: sx,sz point from the corner into the grass
  const fillet=(x,z,sx,sz,r,c)=>{const v=[],q=i=>{const a=i/8*Q;return[x+sx*r*(1-Math.sin(a)),.048,z+sz*r*(1-Math.cos(a))]};for(let i=0;i<8;i++){const a=q(i),b=q(i+1),o=[x,.048,z];sx*sz>0?v.push(...o,...a,...b):v.push(...o,...b,...a)}at(x,z).add(tri(v),ID,c)};
  const paint=(x,z,w,d,text,ry,col)=>{if(!still)return;const c=document.createElement('canvas');c.width=256;c.height=256;const q=c.getContext('2d');q.fillStyle=col;q.font='700 '+(text.length>2?150:230)+'px "Barlow Condensed","Arial Narrow",Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(text,128,138);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshLambertMaterial({map:t,transparent:true,depthWrite:false}));m.position.set(x,PY+.006,z);m.rotation.set(-Q,0,ry,'YXZ');m.receiveShadow=true;part.late.push(m)};
  const lamp3=(x,z,c)=>{const b=at(x,z);b.cyl(x,.1,z,.05,.07,.2,'#c9a13a',8);b.cyl(x,.24,z,.09,.11,.09,c,8)};
  // the runway, 30 m wide with gravelly shoulders
  for(let z=-270;z<270;z+=45)piece(694,z+22.5,30,()=>{
    for(let i=0;i<2;i++)for(let j=0;j<3;j++)tile(679+i*15,694+i*15,z+j*15,z+(j+1)*15,.05,tint(tar,.95+hash(z+i,j)*.07));
    for(const s of[-1,1]){tile(694+s*15,694+s*18,z,z+45,.046,'#6a675f');flat(694+s*14,z+22.5,.5,45,WHT);flat(694+s*7.5,z+22.5,.1,45,'#37383b',.056);for(const t of[7.5,30])lamp3(694+s*16.5,z+t,'#e8e6da')}
    for(let t=4;t<45;t+=22.5){const a=z+t;if(Math.abs(a+6.5)<232)flat(694,a+6.5,.7,13,WHT)}
    // a crack or a patch of newer tar here and there
    for(let i=0;i<3;i++){const x=694+(hash(i,z)-.5)*24,a=z+hash(z,i)*40;if(i){let px=x,pz=a;for(let k=0;k<5;k++){const nx=px+(hash(k,a+i)-.5)*2.4,nz=pz+.8+hash(a,k);line(px,pz,nx,nz,.06,'#2c2d30',.057);px=nx;pz=nz}}else flat(x,a+2,2+hash(a,1)*3,3+hash(1,a)*4,'#47494c',.054)}});
  // each end: threshold bars, number, touchdown zone and aiming point, rubber from a thousand landings, lights, and a blast pad
  for(const[e,num,ry]of[[-1,'18',Math.PI],[1,'36',0]]){const at0=d=>e*(270-d);     // d: metres in from the end
    piece(694,at0(16),18,()=>{for(let i=-6;i<=6;i++)if(i)flat(694+i*1.95,at0(9),1.1,11,WHT);flat(694,at0(1),28,.6,WHT);paint(694,at0(24),9,11,num,ry,WHT);
      for(let i=-7;i<=7;i++)lamp3(694+i*2,e*270.8,'#3f9a62')});
    for(const[d,n]of[[45,3],[72,0],[102,2],[128,2],[154,1]])piece(694,at0(d+8),18,()=>{for(const s of[-1,1]){if(!n)flat(694+s*7,at0(d+12),4.2,26,WHT);else for(let i=0;i<n;i++)flat(694+s*(5+i*1.7),at0(d+6),1,13,WHT)}});
    for(let k=0;k<4;k++)piece(694,at0(52+k*28),18,()=>{for(let i=0;i<130;i++){const h=m=>hash(i*3.1+m,k*17+e*5+m),d=38+k*28+h(1)*28,s=i%2?1:-1,x=694+s*(3.1+(h(2)-.5)*3.6*(.4+h(3))),l=3+h(4)*h(4)*18*(1-k*.18);if(h(5)<1-k*.2)flat(x,at0(d),.05+h(6)*h(6)*.2,l,['#36373a','#3f4043','#46474a'][h(7)*3|0],PY+.002+h(8)*.002)}});
    piece(694,at0(-16),24,()=>{tile(679,709,Math.min(e*270,e*302),Math.max(e*270,e*302),.044,'#55554f');for(let t=0;t<3;t++){const z=e*(273+t*9);for(const s of[-1,1])line(694,z,694+s*12.5,z+e*8,.7,Y,PY-.004)}for(const s of[-1,1])for(let i=0;i<3;i++)lamp3(694+s*(8+i*2.6),e*268.6,'#b03a30')});
    // the four lamps that tell a pilot the slope, and the board saying how far is left
    piece(672,at0(64),5,()=>{for(let i=0;i<4;i++){const x=674.6-i*1.5,z=at0(64),b=at(x,z);b.box(x,.16,z,.08,.32,.08,'#8d9490');b.box(x,.4,z,.8,.22,.5,'#d8d6cc');b.box(x,.4,z+e*.26,.6,.12,.03,i<2?'#c5453a':'#f4f2e8');solidBox(x,z,.8,.5,0,.52)}});}
  // yellow boards beside the runway
  const board=(x,z,text,ry=0)=>piece(x,z,3,()=>{const b=at(x,z);for(const s of[-1,1])b.box(x+s*.6,.25,z,.07,.5,.07,'#8d9490');b.box(x,.72,z,1.7,.62,.12,'#26282a');solidBox(x,z,1.7,.2,0,1.05);if(still){sign(x,z+.07,.72,0,text,1.56,.5,'#d9b13c','#1c1d1e');sign(x,z-.07,.72,Math.PI,text,1.56,.5,'#d9b13c','#1c1d1e')}});
  for(const z of[-236,0,236]){board(673.5,z-11,'A  18-36');board(673.5,z+11,'A  18-36')}
  for(const[z,t]of[[-150,'7'],[-60,'5'],[60,'3'],[150,'1']])board(713,z,t);
  // the taxiway and the three ways across to the runway
  for(let z=-236;z<236;z+=47.2)piece(648,z+23.6,26,()=>{for(let i=0;i<3;i++)tile(640,656,z+i*15.733,z+(i+1)*15.733,.05,tint(tar,.95+hash(z,i)*.07));flat(648,z+23.6,.25,47.2,Y);
    for(const x of[640.5,640.95,655.05,655.5])if(!(x<641&&z>-75&&z<40))flat(x,z+23.6,.16,47.2,Y);for(const x of[639.4,656.6])for(const t of[12,36])if(!(x<641&&Math.abs(z+t)<64))lamp3(x,z+t,'#3a62b0')});
  for(const z of[-236,0,236])piece(667,z,28,()=>{tile(655,680,z-8,z+8,.049,tar);flat(665,z,34,.25,Y,PY+.001);
    for(const s of[-1,1]){if(z*s<=0){fillet(656,z+s*8,1,s,9,tar);fillet(679,z+s*8,-1,s,9,tar)}if(z*s<=0)arc(682,z+s*12,12,s>0?Math.PI:0,Q,.25,Y)}
    if(z){const s=-Math.sign(z);fillet(640,z,-1,s,0,tar)}
    for(const[x,dash]of[[668.6,0],[669.3,0],[670.2,1],[670.9,1]])for(let t=-7.5;t<7.5;t+=dash?2:15)flat(x,z+t+(dash?.6:7.5),.22,dash?1.2:15,Y)});
  // the apron: big concrete slabs, the lines the planes were walked in on, and what dripped out of them since
  for(let z=-62;z<62;z+=31)piece(606,z+15.5,42,()=>{for(let i=0;i<8;i++)for(let j=0;j<4;j++)tile(572+i*8.5,572+(i+1)*8.5,z+j*7.75,z+(j+1)*7.75,.05,tint(con,.9+hash(z+j,i)*.09));
    for(let i=1;i<8;i++)flat(572+i*8.5,z+15.5,.07,31,'#55554f',.056);for(let j=0;j<4;j++)flat(606,z+j*7.75,68,.07,'#55554f',.056);
    // the service road along the terminal side
    for(const x of[573.4,578.6])flat(x,z+15.5,.18,31,WHT);for(let t=2;t<31;t+=6)flat(576,z+t,.16,2.6,WHT)});
  for(const[z,z1,no]of[[-46,-46,'1'],[-20,-20,'2'],[32,27.4,'3'],[54,54,'4']])piece(612,(z+z1)/2,40,()=>{
    line(636,z,610,z,.28,Y);line(610,z,584,z1,.28,Y);arc(636,z+(z<0?12:-12),12,z<0?Math.PI:0,z<0?Q:Q,.28,Y);flat(584,z1,.35,5,Y);paint(581.5,z1,2.6,3.4,no,Q,Y);
    for(let i=0;i<14;i++){const x=589+hash(i,z)*20,a=z+(hash(z,i)-.5)*9,r=.25+hash(i,i+z)*hash(i,z)*1.3;at(x,a).cyl(x,PY-.028+i*.0003,a,r,r*.8,.06,i%3?'#55534c':'#3f3d38',7)}});
  for(const z of[-62,62])piece(606,z,40,()=>{flat(606,z-Math.sign(z)*.5,68,.35,'#b03a30')});
  // ---------- the terminal: hall, check-in, security, café, gate lounge, lost luggage ----------
  bld(530,-34,26,68,'e',{col:'#c6c9c4',H:5.2,fl:0,floor:'#b3b6b2',fo:{tiles:1},trim:'#3f6a88',ops:{f:[[3,11,'g',3.4],[13,16,'d',2.6],[18,29,'g',3.4],[32,36,'o',2.8],[39,50,'g',3.4],[52,55,'d',2.6],[57,65,'g',3.4]],b:[[4,12,'g',3.4],[20,26,'g',3.4],[30,38,'o',3],[42,48,'g',3.4],[56,64,'g',3.4]],l:[[8,11,'w']],r:[[16,18,'d']]}},(w,d,H)=>{   // back = the street, front = the planes. u runs from south to north
    wall(true,12.5,.5,w-.5,H,iw,[[6,8,'d'],[18,20,'d'],[31,37,'o',3],[48,50,'d'],[60,62,'d']],io);wall(false,13.5,.5,12.5,H,iw,[[8,10,'d']],io);wall(false,54.5,.5,12.5,H,iw,[[8,10,'d']],io);wall(false,26.5,.5,8,H,iw,[],io);wall(false,42.5,.5,8,H,iw,[],io);for(const v of[.5,4.5])wc(H,50.5,54.5,v,v+4,{l:v+1.5,f:null});
    sign(34,-.06,4.2,Math.PI,'HARROW AIRPORT',14,1.1,'#3f6a88','#f0f2ee');sign(34,d+.06,4.1,0,'WELCOME TO HARROW',9,.8,'#3f6a88','#f0f2ee');
    // canopy over the doors on the street side
    rect(26,42,-4,-.1,3.3,3.6,'#dcdcd4',true);for(const u of[26.5,34,41.5])rect(u-.15,u+.15,-3.8,-3.5,0,3.3,'#8d9490',true);
    indoors(()=>{for(let u=6;u<w;u+=11)for(const v of[6,19])lamp(u,v,H-.05);
      // check-in, with belts
      for(let i=0;i<5;i++){const u=15.4+i*2.2;J.till(u,3.6,0,1.7);put(u,1.6,0,1.1,1.4,.4,b=>{b.box(0,.2,0,1.1,.4,1.4,'#3a3f40');b.box(0,.41,0,.9,.02,1.36,'#26282a')})}sign(20,.68,3.3,0,'CHECK-IN',5,.6,'#26343a','#f2c84a');for(let i=0;i<4;i++)for(let j=0;j<3;j++)put(15+i*3,6.4+j*1.1,0,0,0,0,b=>{b.cyl(0,.48,0,.025,.025,.95,'#8d9490',7);b.cyl(0,.02,0,.16,.18,.04,'#3a3f40',10);b.box(1.5,.9,0,3,.05,.01,'#2f4f86')});
      // departures board
      put(34,12.3,Math.PI,0,0,0,b=>{b.box(0,3.9,0,7,1.5,.12,'#1c2022');for(let i=0;i<6;i++){b.box(-1.9,4.45-i*.22,.065,2.6,.1,.01,'#d3b24a');b.box(.9,4.45-i*.22,.065,1.1,.1,.01,'#d3b24a');b.box(2.6,4.45-i*.22,.065,1.2,.1,.01,'#c5453a')}});
      // security: scanners between the hall and the lounge
      for(const u of[31.6,36.4])put(u,14.6,0,1.1,2.6,1.5,b=>{b.box(0,.45,0,1,.9,2.6,'#5a6064');b.box(0,1.15,0,1.1,.7,1.1,'#8d9490');for(const s of[-1,1])b.box(0,1.05,s*.56,.8,.45,.02,'#26282a')});put(34,14.6,0,0,0,0,b=>{for(const s of[-1,1])b.box(s*.55,1.1,0,.12,2.2,.5,'#c9ccc4');b.box(0,2.25,0,1.22,.14,.5,'#c9ccc4')});hit(33.36,33.52,14.35,14.85,0,2.2);hit(34.48,34.64,14.35,14.85,0,2.2);
      // the lounge: rows of seats, bags left behind, a café
      for(const u of[20,24,44,48,52])for(const v of[17,19.4])J.seats(u,v,v<18?0:Math.PI,5,'#3f5266');J.bar(8,16.4,0,6);fridge(3.4,13.2,0);counter(4.6,13.1,0);counter(5.9+3.2,13.1,0);J.sink(10.4,13.1,0);J.booth(3,23,0);J.booth(7,23,0);J.booth(11,23,0);sign(8,12.72,3.3,0,'RUNWAY CAFÉ',4,.55,'#8a3a34','#f2e6cf');
      // the shop
      for(let i=0;i<3;i++)J.shelf(59+i*2.8,18,Q,5);J.till(57,15,Q,2);sign(61,12.72,3.3,0,'DUTY FREE',4,.55,'#64556e','#f0ead8');
      // lost luggage: a belt that stopped with the cases on it
      put(6.8,6,0,9,1.6,.55,b=>{b.box(0,.27,0,9,.5,1.6,'#5a6064');b.box(0,.53,0,8.8,.03,1.4,'#26282a')});for(let i=0;i<7;i++)put(3+i*1.25,6+(h1()-.5)*.4,h1()*.6-.3,0,0,0,b=>{const c=['#6b3f2f','#3f5266','#4d5438','#7a2f2a','#26282a'][i%5];b.bev(0,.76,0,.75,.44,.28,c);b.box(0,1,0,.2,.04,.05,'#26282a');for(const s of[-1,1])b.box(s*.22,.76,.142,.03,.36,.01,tn(c,.6))});for(let i=0;i<3;i++)cab(2+i*2.2,1,0,'wardrobe',1.5,.6,1.9,'#6a6f70',true);
      // offices, the airport police
      J.desk(58,2.4,0,1.6);J.office(58,3.4,Math.PI);J.desk(62,2.4,0,1.6);J.office(62,3.4,Math.PI);locker(66.8,3,-Q);locker(66.8,5,-Q);J.safe(66.6,7.4,-Q);med(55.2,4,Q);J.table(61,9.4,0,2.4,1,4);for(const v of[0,4]){for(const t of[1.25,2.55,3.85])J.cubicle(53.9,v+t,-Q);J.basin(51.9,v+.95,0)}
      for(const u of[28,31,37,40])J.plant(u,1.2);J.desk2(34.4,9.6,0,3);J.litter(1,67,1,11,60);J.litter(1,67,13,25,70);J.blood(34,7,1.2);J.blood(35,11.6,.8);J.blood(47,21.4,1)});
    for(const[u,v,q]of[[22.5,10],[30,5],[38.5,4],[46,4],[50,10],[10.5,9.6],[4,3.6],[60,6,'mil'],[64.5,10,'mil'],[6,20.6],[14,18],[26,22.4],[41,22],[50,23],[60.4,22.6],[65,15.4]])spot(u,v,q)});
  // the street side: a loop, parking, buses that came too late
  piece(514,0,46,()=>{slab(501,529.5,-40,40,.05,tar);decks.push([501,529.5,-40,40]);slab(523.5,529.8,-36,36,.13,'#a5a298');for(let i=-10;i<=10;i++)slab(502,507,i*3.5-.06,i*3.5+.06,.056,'#cfcdc3');
    for(const[x,z,a,c]of[[504.6,-29.8,Q,'#8c4436'],[504.5,-19.2,-Q,'#48646f'],[504.6,-12.2,Q,'#b9b4a4'],[504.4,8.8,Q,'#6f7a72'],[504.6,15.8,-Q,'#a58846'],[504.5,29.7,Q,'#5d4a63'],[519.5,-14,.1,'#c9a13a'],[519.8,-7.5,-.1,'#c9a13a'],[518.5,20,.5,'#7a3f34']])car(x,z,a,c);for(const[x,z]of[[526,-20],[526,18],[514,-35]])splat(x,z,1);spot(526,-12);spot(512,22);bags(516,6,true,6);bags(512,-3,false,5);box2(517.4,8,1,'crate')});
  piece(504.5,22.7,4,()=>car(504.5,22.7,Q,'#3f5266',0,1));piece(519,32,5,()=>car(519,32,.1,'#6b7448',1,1));
  for(const[x,z]of[[509,-24],[509,24],[522.6,-30],[522.6,30],[566,-50],[566,50],[640,-62],[640,62]])piece(x,z,4,()=>{const b=at(x,z);b.cyl(x,4,z,.08,.13,8,'#6a6f70',8);b.box(x,8,z,1.6,.12,.3,'#565d5c');b.box(x,5.14,z,.3,.12,.3,'#c9c6b4');lamps.push([x,z]);solid({x,z,r:.16,y0:0,y1:8})});
  // ---------- aeroplanes ----------
  const plane=(x,z,ry,L,c,c2)=>piece(x,z,L*.62,()=>{const b=at(x,z),y=L*.085,r=L*.058;b.M=mat4(x,.05,z,1,1,1,ry);const O=(k,i)=>i>=4&&i<=7?'#b9bdbb':c,M=b.M;
    b.M=M.clone().multiply(mat4(0,y+r,0,1,1,1,0,Q));b.loft([[-L*.5,r*.2,r*.2,r*.35],[-L*.36,r*.62,r*.66,r*.2],[-L*.22,r,r,0],[L*.3,r,r,0],[L*.4,r*.86,r*.84,.05*r],[L*.47,r*.5,r*.46,.18*r],[L*.5,r*.12,r*.12,.26*r]],c,14,ID,1);b.M=M;
    for(const s of[-1,1]){b.extr([[L*.09,0],[L*.09,r*.16],[-L*.07,r*.16],[-L*.07,0]],.01,c);const W=L*.46,pts=(t)=>[L*.1-t*L*.2,-L*.06-t*L*.13];const v=[],A=(t,e,h)=>[s*(r*.7+t*W),y+r*.5+t*L*.03+h,pts(t)[e]];const q=(a,b,c,d)=>v.push(...a,...b,...c,...a,...c,...d);q(A(0,0,.14),A(1,0,.05),A(1,1,.05),A(0,1,.14));q(A(0,1,-.1),A(1,1,0),A(1,0,0),A(0,0,-.1));q(A(0,0,-.1),A(1,0,0),A(1,0,.05),A(0,0,.14));q(A(0,1,.14),A(1,1,.05),A(1,1,0),A(0,1,-.1));q(A(1,0,0),A(1,1,0),A(1,1,.05),A(1,0,.05));b.add(tri(v),ID,'#b9bdbb');
      const w2=[],T=(t,e,h)=>[s*(r*.3+t*L*.17),y+r*1.35+t*.3+h,-L*.4-e*L*.07-t*L*.05],q2=(a,b,c,d)=>w2.push(...a,...b,...c,...a,...c,...d);q2(T(0,0,.08),T(1,0,.04),T(1,1,.04),T(0,1,.08));q2(T(0,1,-.05),T(1,1,0),T(1,0,0),T(0,0,-.05));q2(T(0,0,-.05),T(1,0,0),T(1,0,.04),T(0,0,.08));b.add(tri(w2),ID,'#b9bdbb');
      // engine
      const ex=s*(r+L*.13),ez=L*.0;b.cyl(ex,y+r*.18,ez,r*.42,r*.34,L*.1,'#8d9490',14,1,Q);b.cyl(ex,y+r*.18,ez+L*.051,r*.33,r*.33,.02,'#26282a',14,1,Q);b.cyl(ex,y+r*.18,ez+L*.055,r*.1,r*.02,.12,'#8d9490',8,1,Q);b.box(ex,y+r*.55,ez-L*.01,.1,r*.35,L*.06,'#8d9490');
      // windows, doors, stripe
      b.box(s*r*.985,y+r*1.02,L*.02,.05,r*.16,L*.66,c2);for(let i=0;i<Math.round(L*.62);i++){const zz=-L*.28+i*.95;if(zz>L*.33)break;b.box(s*r*.985,y+r*1.32,zz,.06,.34,.3,'#26333a')}
      for(const zz of[L*.335,-L*.3]){b.box(s*r*.94,y+r*1.05,zz,.12,1.7,.9,s<0&&zz>0?'#1c1f20':tn(c,.86))}
      b.box(s*r*.6,y*.5,-L*.05,.12,y,.12,'#6a6f70');for(const t of[-.4,.4])b.cyl(s*r*.6,.42,-L*.05+t,.42,.42,.34,'#222425',12,1,0,Q)}
    b.extr([[-L*.36,y+r*1.9],[-L*.47,y+r*1.9+L*.15],[-L*.52,y+r*1.9+L*.15],[-L*.5,y+r*1.5],[-L*.4,y+r*1.5]].reverse(),.18,c2);b.box(0,y*.5,L*.37,.1,y,.1,'#6a6f70');for(const t of[-.16,.16])b.cyl(t,.34,L*.37,.34,.34,.18,'#222425',12,1,0,Q);
    b.M=M.clone().multiply(mat4(0,y+r*1.42,L*.44,1,1,1,0,.55));b.box(0,0,0,r*.9,.02,r*.5,'#1f2b31');b.M=null;
    const sn=Math.sin(ry),cs=Math.cos(ry);for(const t of[-.36,-.24,-.12,0,.12,.24,.36])solid({x:x+sn*L*t,z:z+cs*L*t,r:r*.9,y0:Math.max(0,y-.1),y1:y+r*2});for(const s of[-1,1]){const u=s*r*.6,w=-L*.05;solid({x:x+u*cs+w*sn,z:z-u*sn+w*cs,r:.55,y0:0,y1:y});for(const d of[-.03,.03]){const u=s*(r+L*.13),w=L*d;solid({x:x+u*cs+w*sn,z:z-u*sn+w*cs,r:r*.45,y0:y-.6,y1:y+1})}}solid({x:x+sn*L*.37,z:z+cs*L*.37,r:.35,y0:0,y1:y})});
  plane(600,-20,-Q,34,'#dcdcd4','#3f6a88');plane(602,32,-Q-.25,30,'#dcd6c6','#a8382a');plane(688,168,.5,30,'#d6d8d4','#55753f');
  // stairs up to the open door, and the luggage that was being loaded
  piece(588,-30,10,()=>{const b=at(588,-28);b.M=mat4(588.6,.05,-25.6,1,1,1,0);for(let i=0;i<11;i++)b.box(0,.14+i*.25,-3.4+i*.26,1.3,.06,.3,'#8d9490');for(const s of[-1,1]){b.box(s*.66,1.95,-2,.05,.06,3.7,'#c9a13a',0,-.76);b.box(s*.66,1.35,-2,.08,.14,3.9,'#c9a13a',0,-.76)}b.M=null;solidBox(588.6,-27.4,1.4,3.2,0,2.6);
    car(612,-34,.3,'#c9ccc4',0);for(let i=0;i<2;i++){const x=606+i*3.2,z=-36.5,q=at(x,z);q.box(x,.45,z,2.6,.12,1.5,'#5a6064');for(const s of[-1,1])for(const t of[-.6,.6])q.cyl(x+s*.9,.22,z+t,.2,.2,.14,'#222425',10,1,Q);for(let j=0;j<4;j++)q.bev(x-.9+j*.6,.74,z+(hash(j,i)-.5)*.5,.5,.42,.7,['#6b3f2f','#3f5266','#4d5438','#7a2f2a'][j],hash(i,j)*.4);solidBox(x,z,2.6,1.5,0,1)}spot(604,-39);spot(592,-33);splat(590,-31,1);splat(598,-38,.8)});
  // small planes by the hangars
  const small=(x,z,ry,c,tip)=>piece(x,z,8,()=>{const b=at(x,z);b.M=mat4(x,.05,z,1,1,1,ry,0,tip||0);const M=b.M;b.M=M.clone().multiply(mat4(0,1.15,0,1,1,1,0,Q));b.loft([[-3.6,.1,.12,-.1],[-1.6,.34,.4,0],[-.3,.55,.62,0],[1.3,.52,.5,.1],[2.1,.36,.36,.12]],c,10,ID,.8);b.M=M;b.loft([[1.6,.5,.95,0],[2.05,.42,.6,-.1]],'#26333a',8,ID,.6);b.box(0,2.12,.25,10.4,.14,1.5,c);b.box(0,2.13,.99,10.4,.1,.06,'#dcd6c6');for(const s of[-1,1]){b.box(s*1.25,1.55,.4,.06,1.35,.1,'#dcd6c6',0,0,-s*.85);b.box(s*.8,.45,.6,.07,.8,.07,'#8d9490',0,0,s*.5);b.cyl(s*1,.24,.6,.24,.24,.14,'#222425',10,1,0,Q)}b.box(0,1.35,-3.3,3.2,.07,.8,c);b.box(0,1.95,-3.4,.08,1.2,.9,'#dcd6c6',0,-.25);b.cyl(0,1.03,2.2,.14,.05,.25,'#8d9490',8,1,Q);b.box(0,1.03,2.28,.14,1.9,.05,'#26282a',0,0,.5);b.cyl(0,.2,1.7,.2,.2,.12,'#222425',10,1,0,Q);b.M=null;for(const t of[-3,-1.6,-.2,1.3])solid({x:x+Math.sin(ry)*t,z:z+Math.cos(ry)*t,r:t<-1?.35:.62,y0:0,y1:2.1})});
  small(588,-84,2.3,'#a8382a');small(618,-96,1.1,'#c9a13a',.09);small(586,-138,1.57,'#3f6a88');
  // ---------- two hangars ----------
  for(const[x,z,n,c]of[[528,-112,'HANGAR 1','#7f8a8c'],[528,-160,'HANGAR 2','#8a8670']])bld(x,z,36,38,'e',{col:c,H:7.6,floor:'#8f908b',trim:'#5a6064',bare:1,ops:{f:[[6,32,'o',6.2]],b:[[17,19,'d']],l:[[16,18,'d']],r:[]}},(w,d,H)=>{sign(19,d+.06,6.95,0,n,7,.9,'#3a3f40','#dcd6c6');for(const s of[-1,1]){rect(s<0?1:32,s<0?6.4:37.2,d+.02,d+.2,.1,6.3,tn(c,.8));for(let i=0;i<4;i++)rect((s<0?1.6:32.4)+i*1.3,(s<0?1.7:32.5)+i*1.3,d+.2,d+.26,.1,6.3,tn(c,.6))}for(let v=5;v<d;v+=6.5){rect(.5,w-.5,v-.15,v+.15,H-.7,H-.06,'#5a6064');for(const u of[.75,w-.75])rect(u-.15,u+.15,v-.15,v+.15,.1,H,'#5a6064')}
    indoors(()=>{for(const u of[9,19,29])for(const v of[9,24])lamp(u,v,H-.7);locker(4,1,0);locker(5.7,1,0);J.shelf(11,1.2,0,5,'trunk');J.shelf(24,1.2,0,5,'trunk');cab(36.8,6,-Q,'trunk',1.4,.55,1.9,'#8a3a2c',true);cab(36.8,8,-Q,'trunk',1.4,.55,1.9,'#8a3a2c',true);J.desk(33.6,1.4,0,1.8,n==='HANGAR 1');J.office(33.6,2.4,Math.PI);J.sofa(36.9,13,-Q);J.table(34.6,13,Q,1.2,.8,2);
      // an engine on a stand, scaffolding
      put(9,12,0,2.4,3,1.9,b=>{for(const s of[-1,1])for(const t of[-1,1])b.box(s*.9,.4,t*1,.1,.8,.1,'#c9a13a');b.box(0,.8,0,2,.1,2.3,'#c9a13a');b.cyl(0,1.5,0,.72,.6,2.5,'#8d9490',14,1,Q);b.cyl(0,1.5,1.26,.6,.6,.04,'#26282a',14,1,Q);for(let i=0;i<8;i++)b.cyl(Math.sin(i*.785)*.73,1.5+Math.cos(i*.785)*.73,.2,.03,.03,1.7,'#6b4a35',5,1,Q)});
      put(27,20,0,3,1.6,3,b=>{for(const s of[-1,1])for(const t of[-1,1])b.cyl(s*1.4,1.5,t*.7,.04,.04,3,'#c9a13a',7);for(const y of[1.5,2.7])b.box(0,y,0,3,.07,1.5,'#8a7050');for(const t of[-1,1])b.box(0,1.5,t*.7,.05,3.6,.05,'#c9a13a',0,0,.8)});J.litter(1,w-1,1,d-1,26);J.blood(18,20,1.3)});
    for(const[u,v,q]of[[6,3],[17,7,'mil'],[30,5],[9,16],[34,20,'mil'],[20,27]])spot(u,v,q)});
  small(546,-96,1.5,'#6f8a94');small(545,-138,1.2,'#dcd6c6',-.08);
  piece(560,-124,12,()=>{box2(566.5,-122,1,'crate');box2(566.4,-123.6,.9);barrel(566.6,-126,'#4f5a38');barrel(567.4,-126.4,'#8a3a2c');tyres(566.3,-119.5,5)});
  // ---------- the tower. The door is open; the stairs are not ----------
  bld(540,50,12,12,'e',{col:'#c9ccc4',H:3.6,floor:'#a9aaa2',fo:{tiles:1},trim:'#8fa0a6',ops:{f:[[5,7,'d'],[9,10.5,'w']],b:[[5,7,'w']],l:[[5,7,'w']],r:[]},fl:1,style:'p',top:[]},(w,d,H)=>{const T=6.9;put(6,6,0,0,0,0,b=>{b.box(0,T+6,0,5,12,5,'#c9ccc4');for(let i=0;i<4;i++)b.box(0,T+2+i*2.8,2.52,.8,1.2,.05,'#2f3f47');b.box(0,T+12.1,0,8.4,.4,8.4,'#8d9490');b.box(0,T+12.8,0,7.2,1,7.2,'#dcdcd4');b.box(0,T+14.2,0,7.5,1.9,7.5,'#2c4650');for(const s of[-3.7,-1.25,1.25,3.7])for(const t of[-3.76,3.76]){b.box(s,T+14.2,t,.16,1.9,.1,'#dcdcd4');b.box(t,T+14.2,s,.1,1.9,.16,'#dcdcd4')}b.box(0,T+15.3,0,8.6,.35,8.6,'#dcdcd4');for(const s of[-1,1])for(const t of[-1,1])b.box(s*4.1,T+12.9,t*4.1,.06,1.2,.06,'#8d9490');for(const s of[-1,1]){b.box(s*4.1,T+13.4,0,.05,.05,8.2,'#8d9490');b.box(0,T+13.4,s*4.1,8.2,.05,.05,'#8d9490')}b.cyl(1,T+18,1,.05,.08,5,'#9a9d98',6);b.ball(1,T+20.5,1,.16,'#c5332a',1,1,1);b.cyl(-1.6,T+16.3,-1,.3,.3,1.4,'#8d9490',8);b.box(-1.6,T+17.3,-1,3,.9,.2,'#a8382a',.6)},0);hit(3.4,8.6,3.4,8.6,T,T+12);hit(2,10,2,10,T+12,T+15.5);
    indoors(()=>{lamp(6,6,H-.05);J.stairs(2.6,2.3,0,2.4);J.desk(8,1.3,0,2);J.office(8,2.3,Math.PI);J.desk(10.9,6,-Q,1.8);J.office(9.9,6,Q);locker(5.6,.95,0);J.table(3.6,8.6,0,1.3,.9,2);med(1,6.5,Q);J.litter(1,11,1,11,14)});spot(8,4.4,'mil');spot(4,6.6,'mil')});
  // ---------- freight hall, fire crew, fuel ----------
  bld(530,84,26,40,'e',{col:'#9aa09a',H:5.6,floor:'#8f908b',trim:'#5a6064',ops:{f:[[3,8,'o',4],[12,17,'o',4],[21,26,'o',4],[31,33,'d']],b:[[5,7,'d'],[30,34,'o',3.4]],l:[[12,15,'w']],r:[[12,15,'w']]}},(w,d,H)=>{sign(20,d+.06,4.85,0,'AIR FREIGHT',7,.8,'#3a3f40','#dcd6c6');wall(false,28.5,.5,d-.5,H,iw,[[16,18,'d']],io);indoors(()=>{for(const u of[7,20,34])for(const v of[7,19])lamp(u,v,H-.05);for(let i=0;i<3;i++)J.shelf(5+i*8,6,0,6,'trunk');for(let i=0;i<8;i++){const u=3+(i%4)*6.4,v=12+(i>>2)*5;if(i%3===2)continue;put(u,v,0,1.5,1.3,1.2,b=>{b.box(0,.08,0,1.5,.14,1.3,'#8d7150');b.box(0,.65,0,1.35,1,1.15,tn('#a8895c',.8+hash(i,3)*.3));for(const s of[-.4,.4])b.box(s,.65,0,.05,1.02,1.17,'#c9a13a')})}for(let i=0;i<4;i++)locker(30.4+i*1.7,1,0);J.bunk(38,6,0);J.bunk(36,6,0);J.table(33,11,0,2,.9,4);fridge(39,10,-Q);counter(39,11.5,-Q);J.sofa(31,22,Q);J.litter(1,39,1,25,30)});for(const[u,v,q]of[[9,9],[17,15,'mil'],[25,20],[36,14],[32,18,'mil'],[4,20]])spot(u,v,q)});
  piece(535,146,22,()=>{for(let i=0;i<3;i++){const x=522+i*11,z=148,b=at(x,z);b.cyl(x,3.2,z,4.2,4.2,6.4,'#c9ccc4',20);b.cyl(x,6.5,z,.3,4.3,.7,'#b3b6b0',20);for(const y of[2.1,4.3])b.cyl(x,y,z,4.24,4.24,.1,'#a8382a',20);b.box(x,3.3,z-4.3,.5,6.6,.1,'#6a6f70');solid({x,z,r:4.2,y0:0,y1:7})}slab(515,551,142,154.5,.1,'#7f7f78');barrel(516.5,141,'#8a3a2c');barrel(517.3,141.3,'#8a3a2c');barrel(528,140.8,'#c9a13a');});
  piece(546,140,12,()=>{const x=548,z=138,b=at(x,z);b.box(x,.95,z,.9,1.7,.7,'#a8382a');b.box(x,1.9,z,1,.2,.8,'#e6e1d3');b.box(x,1.3,z+.36,.5,.4,.03,'#20262a');solidBox(x,z,.9,.7,0,2);box(x,z,.9,.7,'gas');spot(545,139)});
  // a last flight: a helicopter and soldiers' tents would be too much; what is left is a line of people's things on the runway side
  piece(652,70,16,()=>{for(let i=0;i<18;i++){const x=646+hash(i,1)*16,z=62+hash(i,2)*18,b=at(x,z),c=['#6b3f2f','#3f5266','#4d5438','#7a2f2a','#26282a'][i%5];b.M=mat4(x,.05,z,1,1,1,hash(i,3)*6);if(i%3)b.bev(0,.17,0,.72,.34,.5,c);else{b.box(0,.03,0,.72,.06,.5,c);b.box(0,.03,-.52,.72,.06,.5,c);for(let j=0;j<6;j++)b.box((hash(j,i)-.5)*1.5,.012+j*.002,(hash(i,j)-.5)*1.5,.3,.014,.24,['#8a4a42','#4f6478','#c2bca8','#57705a'][j%4],j)}b.M=null}splat(652,70,1.4);splat(656,66,1);spot(650,74,'med')});
  // ---------- the people who hold the far end now ----------
  CAMPS.push({n:'Airfield gang',x:556,z:200,who:[6,7,7,8,9],danger:2});
  piece(556,200,26,()=>{container(542,190,false,'#7b3f2f');container(542,197.2,false,'#44606a');container(546,212,true,'#5d6a4a');container(570,206,false,'#8a6a3a');for(const[x,z,h,n]of[[562,189,true,6],[568,193,false,5],[552,207,true,5],[563,213,true,6]])bags(x,z,h,n);bags(550,188,true,4);
    box2(546,202,1.1,'stash',.1);box2(567,202,1,'crate',.4);box2(545,206,1,'crate',.2);barrel(549,200,'#4f5a38');barrel(560,207,'#8a3a2c');tyres(564,210,4);car(556,182.5,1.5,'#6b7448',1,1);spot(556,203,'mil');spot(565,198,'mil');spot(548,196,'mil');
    const x=556,z=197,b=at(x,z);for(let i=0;i<9;i++){const a=i/9*6.283;b.ball(x+Math.sin(a)*.6,.1,z+Math.cos(a)*.6,.18,'#77766e',.8,1,0,a)}b.cyl(x,.04,z,.5,.5,.05,'#1d1b19',9);for(const a of[0,2.1,4.2])b.cyl(x+Math.sin(a)*1.7,.2,z+Math.cos(a)*1.7,.2,.22,1.6,'#584433',8,1,Q,0,a+Q);splat(560,193,1)});
  // ---------- the fence round it all, with gates on the roads ----------
  const W=(a,c,e,f)=>wireFence(K,piece,a,c,e,f);W(499,-337,600,-337);W(614,-337,738,-337);W(499,337,586,337);W(601,337,738,337);W(738,-337,738,337);W(499,-337,499,-44);W(499,44,499,337);
  for(const[x,z,ry]of[[607,-337,0],[593.4,337,0]])piece(x,z,12,()=>{for(const s of[-1,1]){const X=x+s*7.2;at(X,z).box(X,1.5,z,.35,3,.35,'#a5a298');solidBox(X,z,.35,.35,0,3)}at(x,z).box(x-3.4,.95,z,7,.1,.1,'#c5332a',0,0,-.32);bags(x-10,z+Math.sign(z)*3,true,5);spot(x+9,z-Math.sign(z)*3,'mil');splat(x+2,z,1)});
  for(const[x,z]of[[561,70],[560,-70]])piece(x,z,3,()=>pump(x,z,hash(x,z)*6))}
