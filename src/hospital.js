// ---------- St. Brigid inside: signs over the doors, curtains round the beds, monitors, trolleys, a theatre, a pharmacy ----------
// The walls, beds and medicine cabinets are in places.js. What is added here is equipment nobody would carry off, except the
// open medicine shelves: those are real search boxes that show what is in them. They are added after every other box.
const hospital={skipped:[],n:0};

function buildHospital({scene,mat,tint}){
  const Q=Math.PI/2,F=.13,b=new BigBuild(),white='#e8e8e0',steel='#a8b0b0',dark='#26292b',green='#7fa09c';
  const bars=[[85,87],[94,96],[114,116],[123,125]].map(([a,e])=>({x:(a+e)/2,z:342.5})).concat([[86,88],[98,100],[110,112],[122,124]].map(([a,e])=>({x:(a+e)/2,z:347.5})),[{x:81.5,z:345},{x:128.5,z:345},{x:105,z:334.5}]);          // doorways
  // something solid, w x d on the floor, h tall. Left out if it would stand in a doorway, in something else, or on loot
  function put(name,x,z,w,d,h,build,ry=0){const r=[x-w/2,x+w/2,z-d/2,z+d/2],hit=o=>o.r?Math.hypot(Math.max(r[0]-o.x,0,o.x-r[1]),Math.max(r[2]-o.z,0,o.z-r[3]))<o.r:r[0]<o.x1-.01&&r[1]>o.x0+.01&&r[2]<o.z1-.01&&r[3]>o.z0+.01;
    const why=bars.some(q=>Math.abs(q.x-x)<1+w/2&&Math.abs(q.z-z)<1.1+d/2)?'door':grid[gi(z)*GN+gi(x)].concat(grid[gi(r[2])*GN+gi(r[0])],grid[gi(r[3])*GN+gi(r[1])]).some(o=>!o.off&&o.y0<2&&o.y1>.3&&hit(o))?'furniture':loot.some(l=>Math.hypot(Math.max(r[0]-l.x,0,l.x-r[1]),Math.max(r[2]-l.z,0,l.z-r[3]))<.45)?'loot':'';
    if(why){hospital.skipped.push([name,x,z,why]);return false}b.M=mat4(x,0,z,1,1,1,ry);build();b.M=null;solidBox(x,z,w,d,0,h);hospital.n++;return true}
  const at=(x,y,z,ry,build)=>{b.M=mat4(x,y,z,1,1,1,ry);build();b.M=null};          // on a wall or overhead: nothing to walk into
  const words=(x,y,z,ry,text,w,h,bg,fg)=>{const m=signText(text,w,h,bg,fg);m.position.set(x,y,z);m.rotation.y=ry;m.cx=x;m.cz=z;plants.rooms.push(m);scene.add(m)};
  // ---------- two more rooms: a washroom off ward D and a staff room off intensive care ----------
  // a wall along z at x, from z0 to z1, with a doorway from a to e
  const partition=(x,a,e)=>{const z0=347.62,z1=355.38,run=(p,q,y0,y1)=>{b.box(x,(y0+Math.min(y1,1.15))/2,(p+q)/2,.16,Math.min(y1,1.15)-y0,q-p,tint(green,1));if(y1>1.15)b.box(x,(Math.max(y0,1.15)+y1)/2,(p+q)/2,.16,y1-Math.max(y0,1.15),q-p,'#c3cdc8')};
    run(z0,a,0,3.4);run(e,z1,0,3.4);b.box(x,2.875,(a+e)/2,.16,1.05,e-a,'#c3cdc8');for(const z of[a,e])b.box(x,1.18,z,.24,2.36,.09,'#d6d3c8');b.box(x,2.4,(a+e)/2,.24,.1,e-a+.18,'#d6d3c8');
    solidBox(x,(z0+a)/2,.16,a-z0,0,3.4);solidBox(x,(e+z1)/2,.16,z1-e,0,3.4);solidBox(x,(a+e)/2,.16,e-a,2.35,3.4);bars.push({x,z:(a+e)/2})};
  partition(90.7,350,352);partition(124.6,350,352);
  words(90.605,2.72,351,-Q,'TOILETS',1.2,.32,'#2f5d6a','#eef0ea');words(124.505,2.72,351,-Q,'STAFF ONLY',1.5,.32,'#2f5d6a','#eef0ea');
  // ---------- signs over the doors, seen from the corridor ----------
  for(const[x,z,t]of[[86,342.62,'WARD A'],[95,342.62,'WARD B'],[115,342.62,'PHARMACY'],[124,342.62,'WARD C'],[87,347.38,'WARD D'],[99,347.38,'THEATRE'],[111,347.38,'STORES'],[123,347.38,'INTENSIVE CARE']])words(x,2.74,z+(z<345?.012:-.012),z<345?0:Math.PI,t,1.9,.34,'#2f5d6a','#eef0ea');
  words(105,2.62,334.64,0,'EXIT',1,.3,'#2f6a3a','#eef0ea');words(81.64,2.74,345,Q,'EXIT',.9,.28,'#2f6a3a','#eef0ea');words(128.36,2.74,345,-Q,'EXIT',.9,.28,'#2f6a3a','#eef0ea');
  // a board hanging over the middle of the hall
  at(105,0,343.6,0,()=>{for(const s of[-1.4,1.4])b.box(s,3.15,0,.03,.5,.03,steel);b.box(0,2.72,0,3.5,.44,.05,'#2f5d6a')});words(105,2.72,343.57,Math.PI,'RECEPTION · ALL WARDS',3.4,.38,'#2f5d6a','#eef0ea');words(105,2.72,343.63,0,'← WARDS A B D   PHARMACY →',3.4,.38,'#2f5d6a','#eef0ea');
  // coloured lines on the floor to follow
  for(const[z,c]of[[344.6,'#3f6a88'],[345,'#a8443a'],[345.4,'#c9a64c']])at(105,F+.014,z,0,()=>b.box(0,0,0,46,.006,.09,c));
  // ---------- things that hang on walls ----------
  const cross=(x,y,z,ry,c,s=1)=>at(x,y,z,ry,()=>{b.box(0,0,.01,.56*s,.56*s,.02,white);b.box(0,0,.025,.4*s,.13*s,.01,c);b.box(0,0,.025,.13*s,.4*s,.01,c)});
  const poster=(x,y,z,ry,kind)=>at(x,y,z,ry,()=>{b.box(0,0,.008,.6,.82,.012,white);b.box(0,.33,.017,.5,.1,.004,['#3f6a88','#a8443a','#57705a'][kind%3]);
    if(kind%3===0){b.ball(0,.14,.02,.07,'#c49a7a',1,.2);b.box(0,-.09,.017,.14,.32,.004,'#c49a7a');for(const s of[-1,1]){b.box(s*.13,-.04,.017,.05,.3,.004,'#c49a7a',0,0,s*.35);b.box(s*.05,-.33,.017,.055,.22,.004,'#c49a7a')}b.box(.02,-.02,.021,.06,.08,.003,'#a8443a')}
    else for(let i=0;i<6;i++){b.box(-.19,.18-i*.1,.017,.06,.06,.004,'#8fa3a5');b.box(.06,.18-i*.1,.017,.36,.025,.004,'#5a5d58')}});
  const clock=(x,y,z,ry)=>at(x,y,z,ry,()=>{b.cyl(0,0,.015,.24,.24,.03,dark,16,1,Q);b.cyl(0,0,.032,.21,.21,.008,white,16,1,Q);b.box(-.04,.04,.04,.13,.018,.004,dark,0,0,-.8);b.box(.02,.07,.043,.014,.15,.004,dark,0,0,-.3)});
  const dispenser=(x,z,ry)=>at(x,1.25,z,ry,()=>{b.box(0,0,.05,.16,.26,.09,white);b.box(0,-.17,.08,.05,.06,.04,dark);b.box(0,.04,.097,.1,.1,.004,'#3f6a88')});
  for(const x of[83.6,92.4,112.4,121])dispenser(x,342.38,Math.PI);for(const x of[84.6,96.8,108.4,120.6])dispenser(x,347.62,0);
  clock(99.62,2.4,338.5,Q);clock(110.38,2.4,338.5,-Q);poster(99.62,1.65,336.4,Q,1);poster(99.62,1.65,340.6,Q,0);poster(110.38,1.65,336.4,-Q,2);poster(110.38,1.65,340.6,-Q,1);
  cross(81.62,2.5,341,Q,'#c5332a');cross(128.38,2.5,341,-Q,'#c5332a');cross(111.5,2.5,342.38,Math.PI,'#3f8a4a',1.2);
  poster(90.38,1.7,338.5,-Q,0);poster(90.62,1.7,338.5,Q,2);poster(119.62,1.7,338.5,Q,1);poster(93.38,1.7,351.5,-Q,2);poster(117.62,1.7,353,Q,0);
  // the pharmacy counter: a sign on the front, a dead till, a hanging sign and posters
  words(114.6,.46,338.49,Math.PI,'PRESCRIPTIONS',2.6,.34,'#e8e8e0','#2f6a3a');at(113.4,.8,339,0,()=>{b.box(0,.07,0,.4,.14,.34,dark);b.box(0,.24,.1,.34,.24,.05,dark);b.box(0,.24,.072,.28,.18,.004,'#121a1d')});
  at(114.6,0,338.8,0,()=>{for(const s of[-.8,.8])b.box(s,3.1,0,.03,.6,.03,steel)});words(114.6,2.66,338.8,Math.PI,'PHARMACY · PLEASE WAIT',2.2,.34,'#2f6a3a','#eef0ea');
  for(const[x,z,ry,k]of[[110.62,336.6,Q,1],[110.62,340.6,Q,2],[119.38,336.6,-Q,0],[119.38,340.6,-Q,1]])poster(x,1.65,z,ry,k);
  // ---------- the beds: curtains between them, a rail of sockets at the head, a monitor on a pole, notes at the foot ----------
  const north=[83,86.2,89.2,92.2,98,121.2,124.2,127.2],south=[83,86,89,119.2,122.2];
  for(const[list,z,s,wall]of[[north,336.2,1,334.62],[south,353.8,-1,355.38]])for(const x of list){
    at(x,1.35,wall,s>0?0:Math.PI,()=>{b.box(0,0,.03,1.2,.16,.05,'#c9ccc4');for(const[i,c]of['#3f8a4a','#e6e1d3','#c5332a'].entries())b.cyl(-.35+i*.14,0,.062,.035,.035,.015,c,8,1,Q);b.box(.32,.02,.062,.14,.09,.012,dark);b.cyl(0,.34,.08,.05,.11,.14,'#e8e4c8',10)});
    at(x,.72,z+s*1.03,s>0?0:Math.PI,()=>{b.box(0,0,0,.24,.3,.02,'#8a6a48');b.box(0,-.02,.012,.2,.24,.004,white);for(let i=0;i<4;i++)b.box(0,.06-i*.05,.015,.15,.008,.002,'#5a5d58');b.box(0,.13,.018,.09,.03,.012,steel)});
    put('monitor',x+.78,z-s*.72,.36,.36,1.5,()=>{b.cyl(0,F+.02,0,.17,.2,.04,dark,10);b.cyl(0,F+.62,0,.02,.02,1.2,steel,6);b.bev(0,F+1.32,0,.34,.26,.16,'#d6d8d0');const f=s>0?.085:-.085;b.box(0,F+1.33,f,.26,.18,.006,'#0f1a18');for(const[X,Y,l,rz]of[[-.09,1.33,.06,0],[-.05,1.355,.06,1.2],[-.02,1.33,.09,-1.25],[.03,1.33,.08,0],[.09,1.33,.05,0]])b.box(X,F+Y,f*1.06,l,.008,.002,'#6fd48a',0,0,rz);b.box(.08,F+1.27,f*1.06,.05,.02,.002,'#d9b23a')})}
  for(const[x,z,s]of[[84.6,334.62,1],[87.7,334.62,1],[122.7,334.62,1],[125.7,334.62,1],[84.5,355.38,-1],[87.5,355.38,-1],[120.7,355.38,-1]]){
    at(x,0,z,0,()=>{b.box(0,2.42,s*1,.04,.04,2,steel);b.box(0,2.9,s*1.98,.03,1,.03,steel)});
    put('curtain',x,z+s*.75,.1,1.4,2.3,()=>{for(let i=0;i<9;i++)b.box((i%2)*.05-.025,1.42,-.62+i*.155,.03,1.9,.17,tint(green,i%2?1.1:.92));for(let i=0;i<5;i++)b.box(0,2.39,-.55+i*.27,.02,.05,.04,steel)})}
  // a visitor's chair and a table on wheels at the foot of some beds
  for(const[x,z,s]of[[83,338.3,1],[89.2,338.3,1],[98,338.3,1],[124.2,338.3,1],[127.2,338.3,1],[86,351.7,-1],[122.2,351.7,-1]]){
    put('over-bed table',x-.22,z,.72,.4,.95,()=>{b.box(0,F+.88,0,.72,.04,.4,'#c9b995');b.box(.3,F+.45,0,.05,.84,.05,steel);b.box(0,F+.04,0,.66,.04,.06,steel);b.box(-.16,F+.906,.03,.22,.006,.28,white);b.cyl(.16,F+.94,-.04,.045,.035,.08,'#c2d6d4',9)});
    put('chair',x+.62,z,.48,.48,.95,()=>{b.box(0,F+.45,0,.44,.06,.44,'#55707f');for(const p of[-1,1])for(const q of[-1,1])b.box(p*.18,F+.22,q*.18,.035,.44,.035,steel);b.box(0,F+.72,s*.2,.44,.42,.05,'#55707f')})}
  // bins and a crash trolley
  for(const[x,z]of[[91.2,341.6],[120.3,341.6],[92.8,348.2],[118.2,348.2]])put('bin',x,z,.46,.46,.75,()=>{b.cyl(0,F+.34,0,.21,.18,.66,'#d9b23a',11);b.cyl(0,F+.7,0,.23,.23,.06,'#b08e2a',11)});
  put('crash trolley',101.2,339.6,.75,.55,1.1,()=>{b.box(0,F+.5,0,.72,.82,.5,'#b8382c');for(let i=0;i<4;i++){b.box(0,F+.22+i*.19,.253,.64,.015,.008,'#5a1a14');b.box(0,F+.3+i*.19,.258,.22,.025,.02,'#d6d8d0')}b.box(.08,F+1.02,0,.34,.22,.3,'#d6d8d0');b.box(.08,F+1.04,.154,.26,.13,.006,'#0f1a18');b.box(.08,F+1.04,.159,.2,.008,.002,'#6fd48a');for(const p of[-1,1])for(const q of[-1,1])b.cyl(p*.3,F+.05,q*.2,.05,.05,.04,dark,8,1,Q)});
  // drip stands
  for(const[x,z]of[[82.2,335.3],[95.6,335.4],[120.4,335.3],[82.2,354.7],[121.5,354.7],[101.2,353.4]])put('drip',x,z,.3,.3,1.8,()=>{b.cyl(0,F+.9,0,.015,.015,1.8,'#9a9d98',6);for(const a of[0,2.1,4.2])b.box(Math.sin(a)*.14,F+.03,Math.cos(a)*.14,.04,.04,.3,'#6a6f70',a);b.box(0,F+1.8,0,.3,.02,.02,'#9a9d98');b.box(.12,F+1.62,0,.14,.26,.04,'#c2d6d4');b.box(.12,F+1.2,0,.008,.6,.008,'#c2d6d4',0,0,.12)});
  // ---------- trolleys left in the corridor ----------
  const gurney=(x,z,body)=>put('gurney',x,z,2,.74,.95,()=>{for(const s of[-1,1])for(const t of[-1,1]){b.box(s*.75,F+.38,t*.26,.04,.66,.04,steel);b.cyl(s*.75,F+.07,t*.26,.07,.07,.05,dark,8,1,Q)}b.box(0,F+.38,0,1.6,.03,.52,steel);b.box(0,F+.72,0,1.9,.07,.66,steel);b.bev(0,F+.8,0,1.86,.12,.62,'#d6d2c2');
    if(body){b.bev(.62,F+.92,0,.28,.2,.28,white);b.bev(.18,F+.92,0,.66,.22,.46,white);b.bev(-.42,F+.9,0,.62,.17,.36,white);b.bev(-.8,F+.94,0,.14,.2,.34,white);b.box(0,F+.84,0,1.88,.08,.68,'#d9d9d0');b.box(.28,F+1.04,.1,.24,.006,.2,'#6a241c',.5)}else{b.bev(.66,F+.9,0,.4,.1,.42,white);b.box(-.25,F+.87,.02,1.1,.04,.66,green,.07);b.box(-.5,F+.6,.35,.5,.5,.02,green,0,.12,.1)}});
  gurney(91,343.1,false);gurney(104,346.9,true);gurney(119,343.1,true);
  // ---------- the operating theatre ----------
  at(99.5,0,352,0,()=>{b.cyl(0,3.15,0,.05,.05,.45,steel,8);b.box(.35,2.92,0,.75,.07,.07,steel);b.cyl(.72,2.78,0,.04,.04,.28,steel,7);b.cyl(.72,2.58,0,.3,.52,.16,'#d6d8d0',14);b.cyl(.72,2.495,0,.46,.46,.012,'#f4f2d8',14);for(let i=0;i<5;i++)b.cyl(.72+Math.cos(i*1.26)*.22,2.485,Math.sin(i*1.26)*.22,.09,.09,.012,'#fffbe0',9);b.cyl(.72,2.485,0,.08,.08,.012,'#fffbe0',9)});
  put('anaesthetic',97.3,352,.7,.6,1.45,()=>{b.box(0,F+.5,0,.64,.8,.5,'#c9ccc4');for(let i=0;i<3;i++)b.box(.325,F+.3+i*.24,0,.012,.18,.42,'#a8b0b0');b.box(0,F+.93,0,.7,.04,.56,steel);b.box(.04,F+1.2,0,.14,.4,.44,'#d6d8d0');b.box(.115,F+1.23,0,.006,.24,.32,'#0f1a18');b.box(.12,F+1.24,0,.002,.012,.26,'#6fd48a');for(const s of[-1,1]){b.cyl(-.22,F+1.14,s*.17,.07,.07,.4,s>0?'#3f8a4a':'#3f6a88',10);b.cyl(-.22,F+1.37,s*.17,.025,.03,.07,steel,7)}b.box(.34,F+.85,.18,.02,.5,.02,dark,0,0,.5);for(const s of[-1,1])for(const t of[-1,1])b.cyl(s*.26,F+.06,t*.2,.06,.06,.05,dark,8,1,Q)});
  put('scrub sink',94,353.6,.6,1.6,1.05,()=>{b.box(-.06,F+.8,0,.48,.2,1.56,steel);b.box(-.02,F+.895,0,.36,.02,1.42,'#5f6a6c');for(const s of[-.38,.38]){b.box(-.24,F+1.02,s,.04,.28,.04,'#d6d8d0');b.box(-.14,F+1.15,s,.22,.035,.035,'#d6d8d0')}for(const s of[-.6,.6])b.box(-.2,F+.35,s,.05,.7,.05,steel)});
  for(const s of[-.38,.38])taps.push({x:94,y:0,z:353.6+s,ry:Q,r:.64,h:F+.907,sp:[F+1.13,-.05],kn:[F+1.179,-.24],br:.14});
  // x-ray pictures on a lit box
  at(93.62,1.75,349.6,Q,()=>{b.box(0,0,.03,1.5,.8,.06,'#c9ccc4');b.box(0,0,.063,1.4,.7,.006,'#dfeef0');for(const s of[-1,1]){b.box(s*.36,0,.068,.56,.62,.002,'#14181a');for(let i=0;i<6;i++)for(const t of[-1,1])b.box(s*.36+t*.11,.19-i*.075,.07,.18,.022,.002,'#a9c2c6',0,0,-t*.22);b.box(s*.36,0,.072,.035,.5,.002,'#c2d6d9')}});
  // ---------- stores ----------
  put('oxygen',106.3,350,.6,1.5,1.4,()=>{for(let i=0;i<5;i++){const z=-.56+i*.28;b.cyl(0,F+.55,z,.11,.11,1.05,i%3?'#3f6a5a':'#3f5266',10);b.ball(0,F+1.08,z,.11,'#c9ccc4',.7);b.cyl(0,F+1.19,z,.028,.035,.1,steel,7)}for(const y of[.35,.85]){b.box(.14,F+y,0,.03,.04,1.46,dark)}for(const z of[-.72,.72])b.box(.14,F+.5,z,.05,1,.05,dark)});
  put('linen cart',108,350.2,1.2,.75,1.05,()=>{for(const s of[-1,1])for(const t of[-1,1]){b.box(s*.52,F+.5,t*.3,.04,.95,.04,steel);b.cyl(s*.52,F+.06,t*.3,.06,.06,.05,dark,8,1,Q)}b.box(0,F+.45,0,1.08,.6,.62,'#57705a');for(let i=0;i<5;i++)b.bev(-.38+i*.19,F+.8+(i%2)*.07,(i%3-1)*.1,.4,.16,.42,i%2?white:green,i*.7)});
  // ---------- intensive care ----------
  put('ventilator',123.7,353.6,.55,.55,1.35,()=>{b.cyl(0,F+.03,0,.24,.28,.06,dark,10);b.cyl(0,F+.5,0,.05,.05,.9,steel,7);b.bev(0,F+1.02,0,.46,.36,.38,'#d6d8d0');b.box(0,F+1.06,-.195,.3,.2,.006,'#0f1a18');b.box(0,F+1.08,-.2,.24,.01,.002,'#6fd48a');for(let i=0;i<3;i++)b.cyl(-.12+i*.12,F+.9,-.2,.03,.03,.02,['#c5332a','#d9b23a',white][i],8,1,Q);b.box(-.34,F+1,0,.28,.035,.035,'#c2d6d4',0,0,.5)});
  // ---------- the washroom: two cubicles and two basins ----------
  for(const z of[352.9,354.5]){put('toilet',92.95,z,.75,.5,.85,()=>{b.bev(.22,F+.62,0,.22,.46,.46,white);b.cyl(-.08,F+.2,0,.17,.12,.4,white,10);b.cyl(-.12,F+.42,0,.22,.2,.07,white,12);b.cyl(-.12,F+.458,0,.15,.15,.006,'#8fa3a5',12);b.box(.22,F+.87,.1,.04,.03,.1,steel)})}
  for(const z of[352.1,353.7,355.2])put('cubicle wall',92.65,z,1.4,.08,1.9,()=>{b.box(0,1.15,0,1.4,1.7,.06,'#57705a');for(const s of[-.6,.6])b.box(s,.2,0,.05,.3,.05,steel)});
  for(const z of[349.4,351.4])put('basin',93.05,z,.55,.6,.95,()=>{b.bev(.02,F+.74,0,.52,.16,.56,white);b.box(-.02,F+.825,0,.34,.012,.42,'#8fa3a5');b.cyl(.08,F+.36,0,.06,.09,.7,white,8);b.box(.18,F+.9,0,.05,.14,.05,'#d6d8d0');b.box(.1,F+.96,0,.16,.035,.035,'#d6d8d0')});
  for(const z of[349.4,351.4])at(93.38,1.55,z,-Q,()=>{b.box(0,0,.008,.5,.66,.016,'#b4bdbb');b.box(0,0,.018,.44,.6,.004,'#8fa8b0');b.box(-.07,.08,.022,.02,.34,.002,'#c9dade',0,0,-.6)});
  // ---------- the staff room: a little kitchen and a table to sit at ----------
  put('kitchen',128.02,353.6,.65,2.6,1.35,()=>{b.box(0,F+.43,0,.62,.86,2.6,'#c9b995');b.box(-.01,F+.88,0,.66,.05,2.64,'#6a6f68');for(let i=-2;i<=2;i++)b.box(-.315,F+.43,i*.52,.012,.8,.015,'#8a7a5a');b.box(-.02,F+.908,.55,.36,.008,.5,'#a8b0b0');b.box(.16,F+1.08,.55,.035,.34,.035,'#d6d8d0');b.box(.06,F+1.24,.55,.22,.035,.035,'#d6d8d0');
    b.box(.06,F+1.06,-.75,.38,.32,.52,'#d6d8d0');b.box(-.135,F+1.06,-.8,.006,.22,.34,'#26292b');for(let i=0;i<3;i++)b.box(-.136,F+1.13-i*.07,-.56,.004,.035,.05,'#26292b')});
  at(128.38,2.05,353.6,-Q,()=>{b.box(0,0,.17,2.6,.62,.34,'#c9b995');for(let i=-2;i<=2;i++)b.box(i*.52,0,.345,.015,.56,.008,'#8a7a5a')});          // closed cupboards on the wall
  put('staff table',126.4,353.4,.95,.95,.8,()=>{b.cyl(0,F+.74,0,.5,.5,.05,'#c9b995',14);b.cyl(0,F+.37,0,.05,.08,.72,steel,8);b.box(-.1,F+.772,.08,.28,.006,.36,white,.4);b.cyl(.2,F+.82,-.12,.045,.035,.09,'#a8443a',9);b.cyl(.06,F+.82,-.24,.045,.035,.09,'#3f6a88',9)});
  for(const[x,z,ry]of[[125.4,353.4,Q],[126.4,354.5,Math.PI],[126.4,352.3,0]])put('staff chair',x,z,.46,.46,.95,()=>{b.box(0,F+.45,0,.42,.05,.42,'#a8443a');for(const s of[-1,1])for(const t of[-1,1])b.box(s*.17,F+.22,t*.17,.035,.44,.035,steel);b.box(0,F+.73,-.19,.42,.42,.04,'#a8443a')},ry);
  clock(124.72,2.4,354,Q);poster(124.72,1.6,348.8,Q,2);
  // ---------- by the entrance ----------
  for(const x of[100.4,109.6])put('plant',x,335.2,.5,.5,1,()=>{b.cyl(0,F+.2,0,.2,.15,.4,'#8a4a34',10);for(let i=0;i<8;i++){const a=i*2.4,l=.3+hash(i,x)*.35;b.box(Math.sin(a)*.08,F+.4+l/2,Math.cos(a)*.08,.02,l,.02,'#6a5a34',0,Math.cos(a)*.4,-Math.sin(a)*.4);b.box(Math.sin(a)*(.08+l*.2),F+.36+l*.9,Math.cos(a)*(.08+l*.2),.11,.012,.06,'#8a7038',a,.5)}});
  at(105,F+.012,335.5,0,()=>{b.box(0,0,0,2.8,.008,1,'#7f8c8e');b.box(0,.006,0,2.4,.004,.7,'#95a2a3')});
  const m=packMesh(b,false);m.cx=105;m.cz=345;plants.rooms.push(m);scene.add(m);
  // ---------- open medicine shelves: real loot, drawn on the boards. Saves remember boxes by number, so these stay last ----------
  const shelf=(x,z,w,ry)=>{const ax=Math.abs(Math.sin(ry))>.5?'z':'x',bx=new Build();bx.M=mat4(x,0,z,1,1,1,ry);bx.box(0,1,.2,w,1.75,.03,'#c9d2d0');for(const s of[-1,1])bx.box(s*(w/2-.02),1,0,.04,1.75,.44,'#b4bdbb');bx.box(0,1.9,0,w+.04,.05,.46,'#b4bdbb');
    for(const y of[.3,.8,1.35])bx.box(0,y,0,w-.06,.04,.42,'#d6dcda');const q=new THREE.Mesh(bx.geo(),mat);q.receiveShadow=true;q.matrixAutoUpdate=false;q.cx=x;q.cz=z;plants.rooms.push(q);scene.add(q);
    const X=ax==='x'?w:.46,Z=ax==='x'?.46:w;solidBox(x,z,X,Z,0,1.9);box(x,z,X,Z,'medbox');boxes[boxes.length-1].rack=[.3,.8,1.35].map(y=>({x,y:y+.022,z,len:w-.14,ax}))};
  shelf(112.3,342.1,1.6,0);shelf(118,342.1,1.6,0);shelf(117.15,352,1.8,Q);
}
