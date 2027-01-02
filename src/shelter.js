// ---------- places for missions 5 to 8: the generator at the power station, the platform and dish on the radio mast, the quarry floor, and the rooms of Shelter Nine inside the hill ----------
// Called after buildStory(), so old boxes keep their numbers. What moves (needles, dish, crane, bell, doors, screens) is made in quest2.js and tom.js
const GENR={x:390,z:590.2,px:390,pz:591.28},                                                                                     // the generator, and where its panel is
  TMAST={x:72,z:206,half:1.9,lz:209.35,get y(){return height(72,206)+21},dish:[69.05,206]},                                       // the platform on the mast
  DEEP9={x:-594,z:-726,w:24,d:15,lamps:[]},                                                                                      // the rooms behind the old bunker
  CAB9={x:-525,z:-641,w:6,d:5},CAB9T=[-520.25,-637.4,-1.3],
  PITC={lair:[-556,-655],drop:[-565,-643],crane:[-577,-644],lever:[-572.2,-634.6],bell:[-561.6,-639.4],box:[-526.5,-642.7],jonas:[-529.2,-634.6,-1.9]},
  PILLARS=[[-571,-667.5,1.5,3.9],[-556.5,-679,1.35,3.4],[-543.5,-660,1.4,3.6],[-556,-643.5,1.3,3.3],[-567.5,-653.5,1.35,3.7]];
const inBunk=(x,z,m=0)=>x>DEEP9.x-m&&x<DEEP9.x+DEEP9.w+m&&z>DEEP9.z-m&&z<-699.9+m;
// how high the earth over the shelter lies
function hillTop(x,z){const e=Math.max(-593.7-x,x+570.3,-725.5-z,0),w=wildGround(x,z),d=rectD(x,z,...DUG);return Math.max(w+(d<6.9?.03:-.15),4.12+(vn(x*.5,z*.5)-.5)*.24-e*.92)}
function buildShelter(K){
  const{at,tint}=K,Q=Math.PI/2,k=outKit(K),{rect,put,hit,wall,cab,fridge,counter,locker,med,J,F,indoors,spot,sign}=k,{bld}=outBuildings(K,k,pieces.add),iw='#a9aba2',io={T:.24,trim:'#6a6d68',bare:1},dk='#2b2f30',St='#8d9490',piece=(x,z,r,fn)=>Math.max(Math.abs(x),Math.abs(z))>MID?pieces.add(x,z,r,fn):fn();

  // what grew in the hill where the rooms are now
  dug=true;for(const o of cols)if(!o.wall&&(o.r?o.x>-595&&o.x<-569&&o.z>-727&&o.z<-711.3:o.x0>-595&&o.x1<-569&&o.z0>-727&&o.z1<-711.3)&&o.y0<4)o.off=true;
  for(const s of plants.scatter)for(let i=s.L.length;i--;){const o=s.L[i];if(rectD(o.x,o.z,...DUG)<1&&o.m.elements[13]<4.4)s.L.splice(i,1)}

  // ---- the big generator. Under a steel roof south of the control room ----
  piece(GENR.x,GENR.z,7,()=>{const{x,z}=GENR,b=at(x,z),G='#b8862c',g2='#9a6f22';
    b.box(x,.09,z+.3,7.4,.18,4.2,'#8f8d83');
    b.box(x,.36,z,4.9,.34,1.5,'#3a3f40');b.bev(x-.75,1.12,z,2.5,1.2,1.15,G);for(let i=0;i<6;i++)b.box(x-1.75+i*.4,1.76,z,.2,.12,.8,g2);b.cyl(x+1.3,1.1,z,.56,.56,1.5,'#5f6a66',16,1,0,Q,Q);for(const u of[.72,1.3,1.9])b.cyl(x+u,1.1,z,.6,.6,.07,'#4b5552',16,1,0,Q,Q);
    b.box(x-2.2,1.15,z,.3,1.5,1.4,'#4b5552');for(let i=0;i<9;i++)b.box(x-2.37,.6+i*.14,z,.03,.06,1.2,dk);b.cyl(x-1.4,2.35,z-.35,.09,.09,1.3,'#5a4632',9);b.cyl(x-1.4,3.05,z-.35,.13,.13,.16,'#4a3a2a',9);b.cyl(x-1.4,1.9,z-.35,.15,.15,.2,'#5a4632',9);
    for(let i=0;i<4;i++)b.cyl(x-1.5+i*.5,.86,z+.62,.05,.05,.3,St,7);b.box(x-.75,1.42,z+.6,2.2,.06,.05,g2);
    // the tank with its filler, and the panel people stand at
    b.cyl(x+2.95,.95,z-.1,.48,.48,1.5,'#7c2f24',14,1,Q);b.cyl(x+2.95,1.52,z+.3,.07,.07,.14,'#c9a13a',9);b.box(x+2.95,.35,z-.1,.7,.34,1.3,'#3a3f40');b.cyl(x+2.3,.62,z+.3,.03,.03,.9,St,6,1,0,Q,Q);
    b.box(x,.68,z+.86,1.5,1,.2,'#4b5552');b.box(x,1.42,z+.84,1.66,.66,.2,'#5f6a66');b.box(x,1.42,z+.945,1.58,.58,.01,'#454f4c');
    for(const s of[-1,1])for(const t of[-1.35,1.75]){b.box(x+s*3.4,1.62,z+t,.12,3,.12,'#6a6f70');solidBox(x+s*3.4,z+t,.2,.2,0,3)}b.box(x,3.18,z+.2,7.4,.08,4,'#7b8580',0,.07);for(let i=0;i<12;i++)b.box(x-3.5+i*.636,3.24,z+.2,.05,.05,4,'#69726e',0,.07);
    fixtures.push({x,y:2.95,z:z+1.25,w:1.3,h:.05,d:.2,c:'#d9dbd2'});
    solidBox(x,z,4.9,1.5,0,2);solidBox(x+2.95,z-.1,1,1.5,0,1.5);solidBox(x,z+.84,1.66,.24,0,1.8)});

  // ---- the mast: a ladder up to a platform with a rail, and the arm that carries the dish ----
  {const{x,z,half:h,y:Y,lz}=TMAST,b=at(x,z),y0=height(x,z),c='#8d928c',r='#a84a32';
    b.box(x-(h+.5)/2,Y-.07,z,h-.5,.1,h*2,'#70767a');b.box(x+(h+.5)/2,Y-.07,z,h-.5,.1,h*2,'#70767a');for(const s of[-1,1])b.box(x,Y-.07,z+s*(h+.5)/2,1,.1,h-.5,'#70767a');for(let i=-4;i<=4;i++)for(const s of[-1,1])b.box(x+s*(h+.5)/2,Y-.01,z+i*.42,h-.55,.012,.05,'#565c60');
    for(const s of[-1,1]){b.box(x+s*h,Y-.16,z,.1,.2,h*2+.1,'#5a6064');b.box(x,Y-.16,z+s*h,h*2+.1,.2,.1,'#5a6064');for(const t of[-1,1]){const L=Math.hypot(h-.45,1.7);b.M=mat4(x+s*(h+.45)/2,Y-1,z+t*.4,1,1,1,0,0,s*-Math.atan2(h-.45,1.7));b.box(0,0,0,.07,L,.07,c);b.M=null}}
    if(!still){loft({x0:x-h,x1:x+h,z0:z-h,z1:z+h,y:Y});solidBox(x,z,h*2,h*2,Y-.2,Y-.02);cols[cols.length-1].up=1}
    const rail=(x0,x1,z0,z1)=>{const hz=x1-x0>z1-z0,L=hz?x1-x0:z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2;for(const t of[.1,.55,1.05])b.box(cx,Y+t,cz,hz?L:.05,t===.1?.16:.05,hz?.05:L,t===.1?'#5a6064':r);for(let i=0;i<=Math.round(L/1.2);i++){const u=-L/2+i*L/Math.round(L/1.2);b.box(cx+(hz?u:0),Y+.52,cz+(hz?0:u),.05,1.08,.05,r)}solidBox(cx,cz,hz?L:.08,hz?.08:L,Y-.1,Y+1.15);cols[cols.length-1].up=1;cols[cols.length-1].thin=1};
    rail(x-h,x+h,z-h,z-h);rail(x-h,x-h,z-h,z+h);rail(x+h,x+h,z-h,z+h);rail(x-h,x-.45,z+h,z+h);rail(x+.45,x+h,z+h,z+h);
    ladder(b,x,z+h+.45,Math.PI,y0,Y,[x,z+h-.5],c,{up:1});for(let i=1;i<7;i++)b.box(x,y0+i*3-.1,z+1.2-i*.02,.06,.06,1.4,c);
    // the arm of the dish, and its box of handwheels
    const[dx,dz]=TMAST.dish;b.box((x-h+dx)/2+.1,Y+.5,dz,x-h-dx+.2,.12,.12,'#5a6064');b.box((x-h+dx)/2+.1,Y-.1,dz,x-h-dx+.3,.1,.1,'#5a6064',0,0,-.45);b.cyl(dx,Y+.75,dz,.07,.09,.7,'#5a6064',10);
    b.box(x-h+.16,Y+.85,dz,.2,.5,.6,'#4b5552');b.box(x-h+.27,Y+.85,dz,.02,.42,.52,'#33393b');solidBox(x-h+.16,dz,.24,.6,Y,Y+1.1);cols[cols.length-1].up=1}

  // ---- the quarry: a cabin for the man in charge, rocks that stop anything, a crane, a bell on a post, a blue box ----
  bld(CAB9.x,CAB9.z,CAB9.w,CAB9.d,'w',{col:'#9a7f52',H:2.6,floor:'#7d5d3e',fo:{boards:1},trim:'#5a4632',ops:{f:[[2,3,'d']],l:[[1.5,3.5,'w']],r:[[2,4,'w']]}},(w,d,H)=>{sign(3.9,d+.02,1.95,0,'QUARRY OFFICE',1.7,.3,'#5a4632','#e6dfca');
    indoors(()=>{J.desk(3.9,1.1,0,1.5,false);J.chair(3.9,1.95,Math.PI);locker(1.35,1,0);J.board(1.3,d-.7,Math.PI,1.1,.8,'#c9b98a','#7c2f24');put(4.1,4.9,Q,0,0,0,b=>{b.box(0,1.5,.02,.5,.7,.02,'#d9d2bc')});J.litter(1,4,1,5,8)})});
  for(const[x,z,r,h]of PILLARS)piece(x,z,4,()=>{const b=at(x,z),y=height(x,z);for(const[a,o,Y,s,q,c]of[[0,0,.5,1.12,.9,'#8a857a'],[1.1,.18,1.4,.98,.85,'#7d786d'],[3.6,.2,2.3,.84,.8,'#8f8a7e'],[5.2,.12,3.1,.62,.75,'#857f73']])b.ball(x+Math.sin(a)*o*r,y+Y*h/3.5,z+Math.cos(a)*o*r,r*s,tint(c,.9+hash(x,a)*.2),q,1,1,a+x);for(let i=0;i<14;i++){const a=hash(i,x)*6.28,d=r*(1+hash(z,i)*.9),s=.1+hash(i,r)*.22;b.ball(x+Math.sin(a)*d,y+s*.3,z+Math.cos(a)*d,s,tint('#857f73',.8+hash(i,7)*.4),.7,1,1,i)}solid({x,z,r:r*.96,y0:y-1,y1:y+h})});
  {const[cx,cz]=PITC.crane,[dx,dz]=PITC.drop,a=Math.atan2(dx-cx,dz-cz),L=Math.hypot(dx-cx,dz-cz);
    piece(cx,cz,14,()=>{const b=at(cx,cz),y=height(dx,dz),Y='#c9a13a',H=12;b.M=mat4(cx,y,cz,1,1,1,a);
      b.box(0,.6,0,3,1.6,3,'#8f8d83');b.box(0,1.45,0,2.2,.14,2.2,'#6a6f70');for(const s of[-1,1])for(const t of[-1,1])b.box(s*.55,1.4+H/2,t*.55,.13,H,.13,Y);for(let i=0;i<10;i++)for(const s of[-1,1]){b.box(0,2+i*1.15,s*.55,1.55,.06,.06,Y,0,0,i%2?.8:-.8);b.box(s*.55,2+i*1.15,0,.06,.06,1.55,Y,0,i%2?.8:-.8)}
      b.box(0,H+1.5,0,1.5,.2,1.5,'#6a6f70');b.bev(.95,H+.75,.5,1.1,1.5,1.2,Y);b.box(.95,H+.95,1.11,.9,.8,.02,'#2f4550');b.box(1.51,H+.95,.5,.02,.8,1,'#2f4550');
      for(const s of[-1,1]){b.box(s*.45,H+1.75,L/2+.4,.1,.12,L+3.6,Y)}b.box(0,H+2.75,L/2-.2,.1,.1,L+2,Y);for(let i=0;i<13;i++){const t=-1.2+i*(L+2.6)/12;b.box(0,H+1.75,t,.9,.06,.06,Y);b.box(.22,H+2.25,t+.45,.05,1.15,.05,Y,0,i%2?.7:-.7,.4);b.box(-.22,H+2.25,t+.45,.05,1.15,.05,Y,0,i%2?.7:-.7,-.4)}
      b.box(0,H+1.75,-2.9,1.1,.12,4,Y);b.box(0,H+1.2,-4.1,1.5,1.3,1.2,'#8f8d83');b.box(0,H+3,0,.3,2.6,.3,Y);b.M=null;solidBox(cx,cz,3.1,3.1,y-1,y+1.5);solidBox(cx,cz,1.4,1.4,y+1,y+H)});
    // yellow and black round the place where the load comes down
    piece(dx,dz,4,()=>{const b=at(dx,dz),y=height(dx,dz);for(let i=0;i<28;i++){const t=i/28*6.283;b.box(dx+Math.sin(t)*2.5,y+.02,dz+Math.cos(t)*2.5,.56,.02,.3,i%2?'#c9a13a':'#26282a',t)}for(const t of[.785,-.785])b.box(dx,y+.02,dz,.22,.016,2.6,'#c9a13a',t)})}
  {const[x,z]=PITC.lever;piece(x,z,2,()=>{const b=at(x,z),y=height(x,z);b.box(x,y+.06,z,1.2,.3,1.2,'#8f8d83');b.box(x,y+.65,z,.34,1.1,.3,'#5d686c');b.cyl(x+.13,y+.1,z,.03,.03,.5,'#26282a',6);solidBox(x,z,.44,.4,y-1,y+1.3)})}
  {const[x,z]=PITC.bell;piece(x,z,2,()=>{const b=at(x,z),y=height(x,z);b.box(x,y+1.25,z,.16,2.9,.16,'#6d4c30');b.box(x+.3,y+2.6,z,.8,.12,.12,'#6d4c30');b.box(x+.24,y+2.35,z,.5,.07,.07,'#5a3d28',0,0,.8);for(let i=0;i<5;i++)b.ball(x+Math.sin(i*1.26)*.24,y+.06,z+Math.cos(i*1.26)*.24,.16,'#857f73',.7,1,1,i);solidBox(x,z,.24,.24,y-1,y+2.7)})}
  {const[x,z]=PITC.box;piece(x,z,2,()=>{const b=at(x,z),y=height(x,z);b.box(x,y+.26,z,.72,.52,1.1,'#2f5f8a');for(const t of[-1,1])b.box(x,y+.26,z+t*.5,.75,.54,.06,'#24486a');b.box(x-.365,y+.3,z,.012,.24,.5,'#d9b23a');solidBox(x,z,.76,1.14,y-1,y+.6)})}
  // a low wall of sandbags on the edge, where Jonas lies in wait
  {const[x,z]=PITC.jonas;piece(x-.7,z,3,()=>{for(let r=0;r<2;r++)for(let i=0;i<5-r;i++){const Z=z-1.3+i*.62+r*.31,X=x-.85,b=at(X,Z);b.bev(X,height(X,Z)+.13+r*.23,Z,.4,.25,.64,tint('#8f8258',.9+hash(i,r)*.2),hash(r,i)*.2)}solidBox(x-.85,z,.5,3.2,height(x-.85,z)-1,height(x-.85,z)+.5)})}

  // ---- the rooms in the hill ----
  const H=3.2;
  bld(DEEP9.x,DEEP9.z,DEEP9.w,DEEP9.d,'s',{col:'#8b8d86',H,floor:'#85877f',fo:{tiles:1},bare:1,trim:'#74776f',T:.4,ops:{f:[[11,13,'d']]}},(w,d)=>{
    wall(true,4.5,.5,14.5,H,iw,[[6,8,'d']],io);wall(false,14.5,.5,14.5,H,iw,[[8,10,'d']],io);wall(true,5.5,14.5,23.5,H,iw,[[18,20,'d']],io);
    const tube=(u,v)=>{const[x,z]=k.P(u,v);rect(u-.68,u+.68,v-.12,v+.12,H-.14,H-.05,'#5a5f5e');if(!still)DEEP9.lamps.push([x,H-.165,z])};tube(4,9.6);tube(10,9.6);tube(7,2.4);tube(19,10);tube(19,3);
    const say9=(u,v,ry,t,wd)=>sign(u,v,2.5,ry,t,wd,.26,'#2f5d46','#efece0');say9(7,4.64,0,'STORE',.9);say9(14.36,9,-Q,'WORKSHOP',1.3);say9(19,5.64,0,'AIR AND POWER',1.8);say9(12,14.3,Math.PI,'WAY OUT',1.2);
    indoors(()=>{
      // kitchen and dining room
      fridge(1.15,5.1,0);counter(2.15,5.05,0);J.stove(3.15,5.05,0);J.sink(4.1,5.05,0);counter(5.2,5.05,0);J.table(4.6,8.9,0,2,.95,4);J.sofa(3.3,13.6,Math.PI);J.low(3.3,12.2,0);J.rug(3.3,12.2,2.8,1.8);J.plant(.95,11.2);J.tv(8.1,13.95,Math.PI);J.chair(8.1,12.2,0);cab(13.98,6.4,-Q,'shelf',1.5,.45,1.9,'#6a6f70');cab(10.6,5,0,'cupboard',1.3,.5,1.9,'#8a8f86');J.plant(12.9,5.1);J.board(14.3,11.6,-Q,2,1,'#e6e4da','#2f4f86');
      // the store: everything on shelves
      for(const u of[9.6,11.4])cab(u,.98,0,'shelf',1.5,.5,1.9,'#6a6f70');cab(5,.98,0,'crate',1.3,.7,.9,'#4c6355');cab(13.98,2.6,-Q,'supply',1.3,.5,1.9,'#4c5a52');
      for(const[u,v,n]of[[9.3,3.95,2],[10.3,3.95,3],[13.9,3.9,2]])put(u,v,Math.PI,.9,.6,.42*n,b=>{for(let i=0;i<n;i++){b.box((hash(u,i)-.5)*.05,.21+i*.42,0,.9,.4,.6,i%2?'#4c6355':'#546d5e');b.box(0,.25+i*.42,.302,.26,.12,.006,'#d9d4c2')}});
      // the workshop: bench, tools on the wall, a lathe
      J.bench(18.2,13.95,Math.PI,2.6);put(18.2,14.2,Math.PI,0,0,0,b=>{b.box(0,1.7,0,2.4,.9,.03,'#8a6a48');for(let i=0;i<9;i++)b.box(-1+i*.25,1.72+(hash(i,3)-.5)*.3,.03,.05,.34,.03,i%3?St:'#b8392a',0,0,(hash(i,5)-.5)*.3)});locker(21.3,14,Math.PI);cab(15.05,12.2,Q,'woodbox',1.3,.5,1,'#6a5a3c');
      put(22.9,9.6,-Q,2,.7,1.2,b=>{b.box(0,.4,0,2,.8,.55,'#4f6a5a');b.box(0,.86,0,1.9,.12,.4,'#5f6a66');b.box(-.75,1.05,0,.42,.44,.44,'#4f6a5a');b.cyl(-.48,1.06,0,.13,.13,.12,St,12,1,0,Q,Q);b.cyl(.1,1.06,0,.035,.035,1.1,'#b9bec0',8,1,0,Q,Q);b.box(.7,1.02,0,.24,.3,.26,'#4f6a5a');b.cyl(.2,.9,.3,.08,.08,.04,St,10,1,Q)});J.litter(15,23,6,14,8);
      // air and power: a fan as high as a man, filters, batteries
      put(16.9,1.15,0,2.6,1,2.3,b=>{b.bev(0,1.15,0,2.6,2.2,.95,'#7d8a84');b.cyl(-.55,1.25,.48,.68,.68,.06,'#4b5552',20,1,Q);for(let i=0;i<4;i++)b.cyl(-.55,1.25,.56-i*.012,.16+i*.15,.17+i*.15,.012,i%2?'#4b5552':'#33393b',18,1,Q);for(let i=0;i<5;i++)b.box(.72,.5+i*.32,.485,.8,.2,.02,'#5f6a66');b.cyl(.2,2.55,-.1,.24,.24,.7,St,12)});
      put(20.9,1.05,0,3.4,.7,1.5,b=>{for(const y of[.1,.75])b.box(0,y,0,3.4,.07,.66,'#5a6064');for(const s of[-1,0,1])b.box(s*1.66,.72,0,.07,1.44,.66,'#5a6064');for(let i=0;i<10;i++)for(const y of[.13,.78]){b.box(-1.45+i*.322,y+.22,.02,.27,.4,.5,i%2?'#2c3b46':'#33434f');for(const s of[-1,1])b.cyl(-1.45+i*.322+s*.07,y+.44,.14,.025,.025,.05,s>0?'#b8392a':St,6)}});
      put(23.2,3.6,-Q,1.6,.5,1.9,b=>{b.box(0,.95,0,1.6,1.9,.45,'#5f6a66');b.box(0,1.25,.23,1.3,.9,.01,'#454f4c');for(let i=0;i<4;i++)b.cyl(-.45+i*.3,1.45,.24,.1,.1,.02,'#e6e4da',12,1,Q)});
      for(const v of[4.5,4.8])put(19,v-2,0,0,0,0,b=>b.cyl(0,2.95-(v-4.5)*.5,0,.06,.06,8.6,'#6d7a6a',8,1,0,Q,Q));
      med(15.05,3.4,Q)});
    J.chair(2.35,23.7,Q);spot(12.9,8.4,'town');spot(21.8,7.1,'mil')});

  // ---- the hill over it, with air pipes sticking out and a fence round it ----
  pieces.add(-582,-715,26,()=>{const b=at(-582,-715);if(!still)return;const S=1.2;
    for(let x=-603;x<-561;x+=S)for(let z=-735;z<-699.5;z+=S){const X=x+S,z1=Math.min(z+S,-699.45),p=(a,c)=>[a,hillTop(a,c),c],A=p(x,z),B=p(x,z1),C=p(X,z),D=p(X,z1);if([A,B,C,D].every(q=>q[1]<height(q[0],q[2])+.01))continue;b.add(tri([...A,...B,...C,...B,...D,...C]),ID,tint(hash(x,z)<.3?'#7c7a4a':'#76834a',.86+hash(z,x)*.26))}
    for(let i=0;i<30;i++){const x=-597+hash(i,71)*30,z=-729+hash(i,72)*29,s=.12+hash(i,73)*.2;b.ball(x,hillTop(x,z)+s*.2,z,s,tint('#858880',.8+hash(i,74)*.3),.7,1,1,i)}
    for(const[x,z]of[[-589,-720],[-576,-722],[-578,-707]]){const y=hillTop(x,z);b.cyl(x,y+.5,z,.2,.2,1.4,'#6d7a6a',10);b.cyl(x,y+1.25,z,.42,.3,.22,'#5a6658',12);b.cyl(x,y+1.4,z,.42,.42,.06,'#4b5552',12)}});
  const fen=[[-599.2,-700.5],[-599.2,-731.4],[-564.8,-731.4],[-564.8,-700.5]];
  for(let i=0;i<3;i++){const[x0,z0]=fen[i],[x1,z1]=fen[i+1],L=Math.hypot(x1-x0,z1-z0),n=Math.round(L/2.4);for(let j=0;j<n;j++){const P=t=>[lerp(x0,x1,t/n),lerp(z0,z1,t/n)],[ax,az]=P(j),[bx,bz]=P(j+1),cx=(ax+bx)/2,cz=(az+bz)/2;pieces.add(cx,cz,2,()=>{const ya=hillTop(ax,az),yb=hillTop(bx,bz),l=L/n,hz=Math.abs(bx-ax)>Math.abs(bz-az);if(!still){solidBox(cx,cz,hz?l:.1,hz?.1:l,Math.min(ya,yb)-.5,Math.max(ya,yb)+2);cols[cols.length-1].thin=1;return}
    const b=at(cx,cz);b.cyl(ax,ya+.95,az,.04,.04,2.1,'#6a6f70',6);b.M=mat4(cx,(ya+yb)/2,cz,1,1,1,Math.atan2(bx-ax,bz-az),-Math.atan2(yb-ya,l));for(const y of[.08,1,1.95])b.box(0,y,0,.035,.035,l*1.02,'#7b8185');for(let q=0;q<8;q++)for(const s of[-1,1])b.box(0,1,-l/2+(q+.5)*l/8,.008,2.05,.012,'#9aa0a0',0,s*.3);b.M=null})}}
  // trees whose roots would hang into the rooms
  for(const t of plants.trees)if(t.x>-595.5&&t.x<-568.5&&t.z>-727.5&&t.z<-699&&wildGround(t.x,t.z)<4.6){const o=cols.find(o=>o.r&&o.x===t.x&&o.z===t.z);if(o)o.off=true;t.m.scale(new THREE.Vector3(1e-4,1e-4,1e-4))}
}
if(typeof lofts!=='undefined'){const o={x0:-599,x1:-565,z0:-731,z1:-699.7,hill:1,y:0};loft(o)}
