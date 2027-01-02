// ---------- the army lived here: tents to walk into, and what the soldiers left at Fort Garrick and in the old army camp ----------
// Called from buildWorld after every other box, so saved worlds keep their numbers. New boxes here go last in this file's order too.
// Insides are meshes of their own in plants.rooms, drawn only from near by. Outdoors goes into the world's chunks.
// What can be searched (foot lockers, cabinets) opens. Nothing else here is meant to look like something to pick up.
// Everything that stands on the floor is solid and placed by hand. floorAt() puts people on the plank floors, because the roofs start at 3 m.
const oldTents=[];      // the walls of the closed tents that stood in the old camp. Trees and rocks were laid out around them, so they go first now

function buildBase({scene,mat,at,tint:tint0}){
  const tint=(c,k)=>c.isColor?c.clone().multiplyScalar(k):tint0(c,k);
  const Q=Math.PI/2,OLIVE='#6b7448',wood='#8a7050',steel='#6a6f68',dark='#2c3022',P=.13;
  for(const o of oldTents){for(const c of grid){const k=c.indexOf(o);if(k>=0)c.splice(k,1)}cols.splice(cols.indexOf(o),1)}
  let b,X0=0,Z0=0,A=0,F=0,parts=null;        // where we build: the frame (X0,Z0 turned by A) and the height of its floor
  const world=(x,z)=>[X0+x*Math.cos(A)+z*Math.sin(A),Z0-x*Math.sin(A)+z*Math.cos(A)];
  const side=ry=>Math.abs(Math.sin(A+ry))>.7;
  const wall=(x,z,w,d,y0,y1,ry=0)=>{const[X,Z]=world(x,z);side(ry)?solidBox(X,Z,d,w,y0,y1):solidBox(X,Z,w,d,y0,y1)};
  // set something down at x,z turned by ry, as wide as lx and as deep as lz. fn draws it round 0,0 with the floor at y 0
  function put(x,z,ry,lx,lz,h,fn){const[X,Z]=world(x,z),o=b.M;b.M=mat4(X,F,Z,1,1,1,A+ry);fn(X,Z);b.M=o;if(h)wall(x,z,lx,lz,F,F+h,ry)}
  const frame=(x,z,a,f,fn)=>{[X0,Z0,A,F]=[x,z,a,f];fn()};
  const inside=(x,z,a,f,fn)=>{b=new BigBuild();frame(x,z,a,f,fn);if(!b.p.length)return;const m=packMesh(b,false);m.cx=x;m.cz=z;plants.rooms.push(m);scene.add(m)};
  const outside=(x,z,a,f,fn)=>{b=at(x,z);frame(x,z,a,f,fn);b.M=null};

  // ---- words and maps on boards: a small picture each ----
  function picture(x,y,z,ry,w,h,draw,o={}){const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const q=c.getContext('2d');draw(q,c.width,c.height);
    const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:t,transparent:!!o.clear,depthWrite:!o.clear})),[X,Z]=world(x,z);m.position.set(X,F+y,Z);m.rotation.set(o.flat?-Q:0,A+ry,0,'YXZ');m.receiveShadow=true;late(scene,m,X,Z,2)}
  const FONT='"Barlow Condensed","Bahnschrift","Arial Narrow",Arial,sans-serif';
  const words=(L,bg,fg,o={})=>(q,W,H)=>{if(bg){q.fillStyle=bg;q.fillRect(0,0,W,H)}if(o.edge){q.strokeStyle=fg;q.lineWidth=10;q.strokeRect(14,14,W-28,H-28)}q.fillStyle=fg;q.textBaseline='middle';const n=L.length,lh=(H-(o.edge?56:30))/n,s=Math.min(lh*.8,o.px||200);
    L.forEach((t,i)=>{const big=i===0&&o.head;q.font=(o.hand?'600 ':'700 ')+(big?s*1.05:s*(o.head?.86:1))+'px '+(o.hand?'"Segoe Print","Bradley Hand","Comic Sans MS",cursive':FONT);q.textAlign=o.left&&!big?'left':'center';const x=o.left&&!big?34:W/2,y=(o.edge?28:15)+lh*(i+.5);q.fillText(t,x,y,W-64);if(o.cross?.includes(i)){q.fillRect(x-(o.left?4:W*.4),y-3,Math.min(W-60,q.measureText(t).width+10),6)}})};
  // the real map of the valley, with what the soldiers wrote on it
  const warMap=(q,W,H)=>{q.fillStyle='#cfc8a6';q.fillRect(0,0,W,H);const k=W/960,X=x=>(x+480)*k,Z=z=>(z+480)*k-(W-H)/2;q.strokeStyle='#b3aa84';q.lineWidth=1;for(let i=0;i<=10;i++){q.beginPath();q.moveTo(i*W/10,0);q.lineTo(i*W/10,H);q.moveTo(0,i*W/10);q.lineTo(W,i*W/10);q.stroke()}
    for(let i=0;i<260;i++){q.fillStyle='#8f9a6a66';q.beginPath();q.arc(hash(i,1)*W,hash(i,2)*H,5+hash(i,3)*14,0,7);q.fill()}q.beginPath();for(let i=0;i<40;i++){const a=i/40*6.283,r=lakeR(a);q.lineTo(X(LAKE.x+Math.cos(a)*r),Z(LAKE.z+Math.sin(a)*r))}q.closePath();q.fillStyle='#7fa0aa';q.fill();
    q.lineJoin=q.lineCap='round';for(const r of ROADS){q.strokeStyle=r.dirt?'#8a6a45':'#55504a';q.lineWidth=r.dirt?2:5;q.beginPath();for(const p of r.pts)q.lineTo(X(p[0]),Z(p[1]));q.stroke()}
    const ring=(x,z,r,c)=>{q.strokeStyle=c;q.lineWidth=5;q.beginPath();q.ellipse(X(x),Z(z),r,r*.88,.3,0,6.1);q.stroke()},cross=(x,z)=>{q.strokeStyle='#a3241c';q.lineWidth=6;for(const s of[-1,1]){q.beginPath();q.moveTo(X(x)-13,Z(z)-13*s);q.lineTo(X(x)+13,Z(z)+13*s);q.stroke()}};
    for(const[x,z]of[[0,0],[105,335],[318,304]]){ring(x,z,34,'#a3241c');cross(x,z)}ring(325,-321,30,'#2f4f86');ring(95,-90,20,'#2f4f86');cross(95,-90);q.font='700 22px '+FONT;q.textAlign='center';q.fillStyle='#a3241c';for(const[t,x,z]of[['LOST DAY 3',0,62],['LOST DAY 5',105,400],['NO CONTACT',318,366],['PULLED BACK',95,-140]])q.fillText(t,X(x),Z(z));q.fillStyle='#2f4f86';q.fillText('US',325*k+480*k,Z(-262));
    q.strokeStyle='#2f4f86';q.lineWidth=4;q.setLineDash([12,9]);q.beginPath();q.moveTo(X(110),Z(-110));q.quadraticCurveTo(X(210),Z(-130),X(270),Z(-280));q.stroke();q.setLineDash([])};
  const onWall=(x,y,z,ry,w,h,draw)=>{const[X,Z]=world(x,z),o=b.M;b.M=mat4(X,F+y,Z,1,1,1,A+ry);b.box(0,0,.012,w+.06,h+.06,.024,'#5f4630');b.M=o;picture(x+Math.sin(ry)*.03,y,z+Math.cos(ry)*.03,ry,w,h,draw)};
  const sheet=(x,y,z,ry,w=.21,h=.29,c='#d9d4c2')=>{const[X,Z]=world(x,z),o=b.M;b.M=mat4(X,F+y,Z,1,1,1,A+ry);b.box(0,0,.005,w,h,.006,c);for(let i=0;i<4;i++)b.box(-w*.08,h*.3-i*h*.17,.0095,w*(.62-(i%2)*.14),h*.045,.002,'#77736a');b.M=o};
  // a signboard on two legs
  const signpost=(x,z,ry,w,h,L,bg,fg,o)=>put(x,z,ry,w*.8,.12,1,()=>{for(const s of[-1,1])b.box(s*w*.38,(1.05+h)/2,-.05,.08,1.05+h,.08,'#6e4c30');b.box(0,1.05+h/2,0,w+.06,h+.06,.04,'#55603f');picture(x+Math.sin(ry)*.024,1.05+h/2,z+Math.cos(ry)*.024,ry,w,h,words(L,bg,fg,{edge:1,...o}))});

  // ================= tents =================
  // L along, W across, doors at both ends. ends: 'open' or 'shut' for the -x and +x end. Canvas walls, a plank floor, a metal frame
  function tent(x,z,a,L,W,o={}){const H=2.05,R=3.42,col=o.col||OLIVE,n=Math.max(3,Math.round(L/2.4)),s=L/n,sl=Math.atan2(R-H,W/2),hyp=Math.hypot(R-H,W/2),door=1.15,roofY=v=>R-(R-H)*Math.abs(v)/(W/2);outside(x,z,a,0,()=>{
    const[X,Z]=world(0,0);b.M=mat4(X,0,Z,1,1,1,a);decks.push(side(0)?[X-W/2,X+W/2,Z-L/2,Z+L/2]:[X-L/2,X+L/2,Z-W/2,Z+W/2]);
    for(let i=0;i<Math.round(L/1.2);i++)for(let k=0;k<2;k++){const w=L/Math.round(L/1.2);b.box(-L/2+w*(i+.5),.065,(k-.5)*W/2,w-.015,.13,W/2-.015,tint('#a8814f',.8+hash(i+x,k+z)*.34))}
    for(const t of[-1,1])for(let i=0;i<n;i++){const px=-L/2+s*(i+.5),c=tint(col,.9+hash(i+x,t+z)*.18),win=!o.nowin&&i%2===(t>0?1:0);
      // the long walls. Every other panel has a net window with the flap rolled up
      if(win){b.box(px,.55,t*W/2,s,1.1,.1,c);b.box(px,1.9,t*W/2,s,.32,.1,c);for(const e of[-1,1])b.box(px+e*(s/2-.18),1.42,t*W/2,.36,.66,.04,c);b.cyl(px,1.76,t*(W/2+.07),.06,.06,s-.7,tint(col,.8),7,1,0,Q);for(let k=1;k<7;k++)b.box(px-s/2+.36+k*(s-.72)/7,1.42,t*W/2,.012,.64,.012,'#3a4030');for(let k=1;k<4;k++)b.box(px,1.1+k*.16,t*W/2,s-.72,.012,.012,'#3a4030')}
      else b.box(px,H/2,t*W/2,s,H,.1,c);
      b.box(px,(R+H)/2-.07,t*(W/4+.06),s+.01,.04,hyp+.24,tint(c,1.06),0,t*sl);b.box(px-s/2+(i?0:.02),(R+H)/2-.1,t*(W/4),.05,.04,hyp,'#8b8f88',0,t*sl)}
    b.box(L/2-.02,(R+H)/2-.1,W/4,.05,.04,hyp,'#8b8f88',0,sl);b.box(L/2-.02,(R+H)/2-.1,-W/4,.05,.04,hyp,'#8b8f88',0,-sl);b.cyl(0,R-.13,0,.03,.03,L-.04,'#8b8f88',6,1,0,Q);b.box(0,R-.02,0,L+.06,.05,.3,tint(col,.82));
    for(const t of[-1,1])b.box(0,.23,t*(W/2-.14),L-.1,.22,.2,'#6b5239');
    for(let i=0;i<=n;i++)for(const t of[-1,1])b.cyl(clamp(-L/2+i*s,-L/2+.06,L/2-.06),H/2,t*(W/2-.06),.028,.028,H,'#8b8f88',6);
    // the ends
    (o.ends||['shut','open']).forEach((kind,e)=>{const px=(e?1:-1)*L/2,M=b.M,c=tint(col,.8);b.M=M.clone().multiply(mat4(px,0,0));
      if(kind==='shut')b.extr([[-W/2,0],[W/2,0],[W/2,H],[0,R-.05],[-W/2,H]],.04,c);
      else{for(const t of[-1,1]){const pts=[[t*W/2,0],[t*door,0],[t*door,roofY(door)-.05],[t*W/2,H]];b.extr(t>0?pts.reverse():pts,.04,c);b.cyl(0,1.08,t*(door+.02),.085,.1,2.02,tint(col,.95),8);b.box(0,1.15,t*(door+.02),.2,.05,.2,'#4a4f38')}b.extr([[-door,2.2],[door,2.2],[door,roofY(door)-.05],[0,R-.05],[-door,roofY(door)-.05]],.04,c)}
      b.M=M});
    b.M=null;
    for(const t of[-1,1]){const k=(o.ends||['shut','open']);for(let i=0;i<Math.floor(L/.8);i++)if(hash(i+z,t+x)<.86){const[BX,BZ]=world(-L/2+.45+i*.8,t*(W/2+.2));b.bev(BX,.13,BZ,.74,.27,.34,tint('#9c8d66',.8+hash(i,z)*.3),a+(hash(i,t+x)-.5)*.14)}
      const win=i=>!o.nowin&&i%2===(t>0?1:0);for(let i=0;i<n;i++){const px=-L/2+s*(i+.5);if(win(i)){wall(px,t*W/2,s,.16,0,1.1);wall(px,t*W/2,s,.1,1.75,H)}else wall(px,t*W/2,s,.16,0,H)}wall(0,t*(W/2+.2),L,.34,0,.5);
      wall(0,t*(W/2-.35),L,.9,2.2,2.45);wall(0,t*(W/2-1.1),L,.6,2.62,2.85);
      k.forEach((q,e)=>{const px=(e?1:-1)*L/2;q==='shut'?t>0&&wall(px,0,.16,W,0,H+.4):wall(px,t*(door+W/2)/2,.16,W/2-door,0,H)})}
    wall(0,0,L,W,3,3.38)});
    // a lamp on a cord, and what is inside
    inside(x,z,a,P,()=>{for(const t of[-1,1])put(0,0,0,0,0,0,()=>{for(let i=0;i<n;i++)b.box(-L/2+s*(i+.5),(R+H)/2-.125-P,t*W/4,s-.06,.012,hyp-.1,tint('#b5b08a',.92+hash(i,t+z)*.14),0,t*sl)});for(const px of L>9?[-L/4,L/4]:[0])put(px,0,0,0,0,0,()=>{b.cyl(0,2.94,0,.008,.008,.46,'#222425',5);b.cyl(0,2.66,0,.05,.17,.12,'#4f5a38',10);b.ball(0,2.58,0,.05,'#e0d9bc')});o.fill?.(L,W)})}

  // ================= things soldiers lived with =================
  const BL=['#5a6248','#6d7254','#4f5a44','#665f45'];
  // a camp bed along x, its long back side at -z. how: 0 made, 1 left in a hurry, 2 stripped, with a folded blanket, 3 sleeping bag
  const cot=(x,z,ry,how=0,c=0,white)=>put(x,z,ry,1.95,.78,.5,()=>{for(const t of[-1,1]){b.box(0,.4,t*.35,1.93,.045,.045,'#7a6a4a');for(const e of[-.85,0,.85]){b.box(e,.2,t*.17,.035,.46,.035,'#7a6a4a',0,t*.72)}}b.box(0,.415,0,1.88,.03,.68,white?'#c9ccc0':'#59614b');const k=BL[c%4];
    if(how===0){b.box(.2,.45,0,1.45,.05,.72,white?'#dcdcd2':k);b.box(-.38,.478,0,.26,.012,.72,'#c9c6b2');b.bev(-.74,.48,0,.34,.1,.5,'#c9c6b2')}
    else if(how===1){b.box(.52,.455,.03,.75,.07,.74,k,.07);b.box(.1,.5,-.05,.34,.13,.66,tint(k,1.12),-.2,0,.12);b.box(.62,.3,.385,.5,.34,.02,tint(k,.94));b.bev(-.7,.48,.06,.36,.11,.48,'#c9c6b2',.35)}
    else if(how===2){b.box(-.68,.475,0,.4,.09,.5,k);b.box(-.68,.535,0,.36,.04,.46,tint(k,1.15));b.bev(-.68,.6,0,.34,.08,.46,'#c9c6b2')}
    else{b.bev(.12,.49,0,1.6,.13,.6,k,.03);b.box(.12,.556,.12,1.3,.012,.02,'#2f3327');b.bev(-.8,.49,0,.26,.1,.46,tint(k,1.2))}});
  const boots=(x,z,ry,lie)=>put(x,z,ry,0,0,0,()=>{for(const s of[-1,1]){const M=b.M;b.M=M.clone().multiply(lie&&s>0?mat4(.16,.05,.05,1,1,1,.8,0,Q):mat4(s*.07,0,0,1,1,1,s*.06));b.box(0,.015,.03,.095,.03,.28,'#17181a');b.bev(0,.065,.06,.1,.08,.2,'#2e2620');b.bev(0,.15,-.045,.1,.24,.12,'#2e2620');b.M=M}});
  const foot=(x,z,ry,name)=>put(x,z,ry,.86,.46,.45,(X,Z)=>{const c='#56603c';b.box(0,.19,0,.84,.36,.44,c);for(const s of[-1,1]){b.box(s*.4,.19,0,.05,.37,.455,'#3f472d');b.box(s*.22,.3,.228,.07,.1,.014,'#9a9d8c')}b.box(0,.2,.224,.22,.07,.008,'#c9c6b2');
    const e=side(ry);boxes.push({x:X,z:Z,hw:(e?.46:.86)/2,hd:(e?.86:.46)/2,k:'footlocker',lid:{w:.88,d:.48,y:F+.37,ry:A+ry,col:c}})});
  const cabinet=(x,z,ry,k,col)=>put(x,z,ry,1.42,.5,1.9,(X,Z)=>{const e=side(ry),r=A+ry;hollow(b,X,F,Z,r,1.42,.5,1.9,col);box(X,Z,e?.5:1.42,e?1.42:.5,k);fitDoors(X,F,Z,r,1.42,.5,1.9,tint(col,1.12),true)});
  const stove=(x,z)=>put(x,z,0,.56,.56,1.1,()=>{b.cyl(0,.06,0,.34,.34,.03,'#77766e',12);for(const s of[-1,1])for(const t of[-1,1])b.box(s*.17,.14,t*.17,.03,.2,.03,'#26282a');b.cyl(0,.5,0,.22,.25,.56,'#33373a',12);b.cyl(0,.8,0,.24,.24,.04,'#26282a',12);b.box(0,.46,.235,.2,.18,.03,'#26282a');b.box(.07,.46,.255,.02,.06,.02,'#9a9d98');b.cyl(0,2.1,-.05,.055,.055,2.6,'#4a4f50',8);b.cyl(0,3.42,-.05,.1,.1,.05,'#33373a',8)});
  const tableTop=(lx,lz,c='#7d8264')=>{b.box(0,.735,0,lx,.035,lz,c);for(const s of[-1,1]){b.box(s*(lx/2-.12),.36,lz/2-.06,.03,.72,.03,steel);b.box(s*(lx/2-.12),.36,-lz/2+.06,.03,.72,.03,steel);b.box(s*(lx/2-.12),.2,0,.025,.025,lz-.14,steel)}};
  const table=(x,z,ry,lx,lz,fn)=>put(x,z,ry,lx,lz,.75,()=>{tableTop(lx,lz);fn?.(.754)});
  const chair=(x,z,ry,down,c='#4f5a44')=>put(x,z,ry,.48,.5,down?.5:.9,()=>{if(down)b.M.multiply(mat4(0,.25,0,1,1,1,0,-Q,0)).multiply(mat4(0,-.3,0));for(const s of[-1,1]){b.box(s*.21,.44,0,.03,.9,.03,steel,0,-.42);b.box(s*.21,.24,.02,.03,.62,.03,steel,0,.72)}b.box(0,.46,.03,.42,.025,.4,c);b.box(0,.76,-.18,.42,.2,.025,c,0,-.3)});
  const stool=(x,z)=>put(x,z,0,.36,.36,.48,()=>{for(const s of[-1,1])for(const t of[-1,1])b.box(s*.11,.22,t*.11,.03,.45,.03,'#6e4c30',0,t*.12,-s*.12);b.cyl(0,.455,0,.17,.17,.04,wood,10)});
  const papers=(y,x,z,n=3,s=1)=>{for(let i=0;i<n;i++)b.box(x+(hash(i,x+s)-.5)*.3,y+i*.003,z+(hash(i,z+s)-.5)*.2,.21,.003,.29,i%2?'#d9d4c2':'#c6c1ad',hash(i,s)*2-1)};
  const radio=(y,x,z)=>{b.box(x,y+.16,z,.52,.32,.3,'#4b5636');b.box(x,y+.16,z+.155,.48,.28,.012,'#363d28');for(const[i,k]of[[-.16,.05],[-.06,.05],[.04,.05]])b.cyl(x+i,y+.17+k-.1,z+.17,.03,.03,.025,'#1b1d1a',9,1,Q);b.box(x+.14,y+.2,z+.163,.14,.12,.008,'#c2bc9c');b.box(x+.13,y+.2,z+.169,.004,.09,.004,'#a3241c',0,0,.5);b.box(x-.1,y+.25,z+.163,.2,.04,.006,'#1b1d1a');for(const s of[-1,1])b.box(x+s*.25,y+.16,z+.17,.02,.2,.04,'#9a9d8c');b.cyl(x+.2,y+.85,z-.1,.006,.01,1.1,'#26282a',5);
    // the handset lies off its hook, its cord over the table
    b.box(x+.42,y+.03,z+.12,.2,.045,.05,'#1b1d1a',.5);for(const s of[-1,1])b.cyl(x+.42+s*.08*.88,y+.035,z+.12-s*.08*.48,.034,.034,.05,'#1b1d1a',8);b.box(x+.31,y+.006,z+.15,.16,.01,.01,'#1b1d1a',.3)};
  const cards=(y,x,z)=>{for(let i=0;i<9;i++)b.box(x+(hash(i,3)-.5)*.5,y+.002+i*.0012,z+(hash(i,8)-.5)*.34,.063,.002,.09,i%3?'#e6e2d4':'#8a2f28',hash(i,1)*3)};
  const tin=(y,x,z)=>{b.box(x,y+.008,z,.3,.014,.22,'#9aa09c');b.box(x-.07,y+.017,z,.13,.004,.18,'#737a76');b.box(x+.08,y+.017,z+.05,.1,.004,.08,'#5b4a33');b.box(x+.08,y+.017,z-.05,.1,.004,.07,'#737a76')};
  const crateTable=(x,z,fn)=>put(x,z,.06,.62,.5,.5,()=>{b.box(0,.23,0,.6,.46,.44,'#6b6a45');for(const s of[-1,1]){b.box(s*.24,.23,0,.06,.47,.46,'#55552f');b.box(s*.31,.3,0,.02,.04,.2,'#a58f5c')}fn?.(.462)});
  const pole=(x,z,h,c='#6e4c30')=>put(x,z,0,.14,.14,h,()=>b.box(0,h/2,0,.1,h,.1,c));
  const washing=(x,z,ry,L,n)=>{const c=Math.cos(ry),s=Math.sin(ry);for(const e of[-1,1]){pole(x+e*L/2*c,z-e*L/2*s,2.1);put(x+e*L/2*c,z-e*L/2*s,ry,0,0,0,()=>b.box(0,2.02,0,.08,.08,.5,'#6e4c30'))}
    put(x,z,ry,0,0,0,()=>{b.box(0,2.02,0,L,.012,.012,'#cfcbbd');const wY=b.M?b.M.elements[13]:0,wR=b.M?Math.atan2(b.M.elements[8],b.M.elements[10]):ry;for(let i=0;i<n;i++)inWind(wR,(x,y)=>(wY+2-y)*.22,()=>{const px=-L/2+L*(i+.6)/(n+.2),k=i%3,cl=[OLIVE,'#59614b','#c9c6b2','#7d8264'][(i*3+n)%4];if(k<2&&i%4<3){hung(b,px,1.68,0,.44,.62,.03,cl);for(const e of[-1,1]){b.box(px+e*.28,1.82,0,.15,.34,.026,cl,0,0,e*.42);b.box(px+e*.1,1.86,.018,.1,.09,.006,tint(cl,.8))}}else{b.box(px,1.82,0,.34,.36,.03,cl);for(const e of[-1,1])hung(b,px+e*.09,1.42,0,.15,.56,.028,cl,e*.04)}for(const e of[-1,1])b.box(px+e*.12,2.02,0,.02,.07,.04,'#a58f5c')})});wall(x,z,L-.5,.12,1.1,2.02,ry)};
  // a portable toilet. ajar: the door stands open
  const latrine=(x,z,ry,ajar)=>put(x,z,ry,1.2,1.2,2.3,()=>{const c='#4d6a5a';b.box(0,.06,0,1.2,.12,1.2,'#33383a');b.box(0,1.18,-.57,1.14,2.1,.04,c);for(const s of[-1,1]){b.box(s*.56,1.18,0,.04,2.1,1.14,c);for(let i=0;i<3;i++)b.box(s*.585,1.98,-.2+i*.2,.012,.05,.13,'#22302a')}b.box(0,2.28,0,1.24,.1,1.24,'#c9ccc4');b.cyl(.38,2.5,-.4,.05,.05,.4,'#33383a',8);b.box(0,2.1,.57,1.14,.26,.04,c);
    b.box(0,.38,-.32,1.06,.5,.46,'#9aa09c');b.cyl(0,.64,-.3,.17,.17,.03,'#26282a',12);
    if(ajar){b.box(-.56,1.06,1.08,.04,1.84,1.06,tint(c,1.1));b.box(-.53,1.06,1.5,.03,.1,.05,'#c9ccc4')}else{b.box(0,1.06,.575,1.06,1.84,.04,tint(c,1.1));b.box(.42,1.06,.605,.05,.1,.03,'#c9ccc4');b.box(.42,1.2,.603,.12,.06,.01,'#a3241c')}});
  const mast=(x,z,ry)=>put(x,z,ry,.5,.5,2,()=>{for(let i=0;i<3;i++)b.box(Math.sin(i*2.094)*.3,.3,Math.cos(i*2.094)*.3,.05,.05,.8,steel,i*2.094,-.75);b.cyl(0,2.3,0,.04,.05,4.2,steel,7);b.box(0,4.35,0,1.5,.06,.06,steel);for(const s of[-1,1]){b.box(s*.5,4.5,.08,.42,.3,.16,'#3a3f40',0,.35);b.box(s*.5,4.47,.17,.36,.24,.01,'#d9dccb',0,.35)}});
  const generator=(x,z,ry)=>put(x,z,ry,1.7,.95,1.15,()=>{b.box(0,.12,0,1.7,.1,.9,'#2c3022');b.bev(0,.66,0,1.6,.95,.86,'#5d6640');for(let i=0;i<6;i++)b.box(-.5+i*.1,.75,.434,.05,.5,.012,'#23281c');b.box(.45,.8,.434,.4,.34,.012,'#8b8f88');for(const s of[-.1,.05])b.cyl(.45+s,.84,.445,.045,.045,.02,'#e0dcc8',10,1,Q);b.box(.56,.72,.445,.05,.05,.02,'#a3241c');b.cyl(-.6,1.25,-.2,.045,.045,.3,'#26282a',8);b.box(-.6,1.41,-.17,.09,.03,.12,'#26282a')});
  const drum=(x,z,c='#4f5a38',fire)=>put(x,z,0,.6,.6,.9,()=>{b.cyl(0,.45,0,.3,.3,.9,c,12,1);for(const k of[.02,.3,.6,.88])b.cyl(0,k,0,.315,.315,.035,tint(c,.75),12);if(fire){b.cyl(0,.905,0,.27,.27,.012,'#17130f',12);for(let i=0;i<5;i++)b.box((hash(i,2)-.5)*.3,.94,(hash(i,7)-.5)*.3,.06,.06,.4,'#2b2320',i*1.3,.25);for(let i=0;i<6;i++)b.box(Math.sin(i*1.05)*.3,.25,Math.cos(i*1.05)*.3,.06,.08,.02,'#120f0d',i*1.05)}});
  const barrier=(x,z,ry)=>put(x,z,ry,2.4,.55,.9,()=>{b.extr([[-.28,0],[.28,0],[.26,.18],[.1,.42],[.08,.86],[-.08,.86],[-.1,.42],[-.26,.18]],2.4,'#9a9a90');for(const s of[-1,1])b.box(s*.7,.09,.285,.3,.08,.01,'#55564f');b.box(0,.68,.092,1.4,.1,.006,'#b39a3f',0,-.05)});
  const bagWall=(x,z,ry,n,k=3)=>put(x,z,ry,n*.78,.5,k*.3+.05,()=>{for(let r=0;r<k;r++)for(let i=0;i<n-r%2;i++)b.bev((i-(n-1-r%2)/2)*.78,.16+r*.3,0,.8,.33,.48,tint('#9c8d66',.82+hash(i+x,r+z)*.28))});
  const planksWay=(x0,x1,z0,z1)=>{const ns=z1-z0>x1-x0,L=ns?z1-z0:x1-x0,W=ns?x1-x0:z1-z0,n=Math.round(L/.24);outside((x0+x1)/2,(z0+z1)/2,ns?Q:0,0,()=>{decks.push([x0,x1,z0,z1]);const[X,Z]=world(0,0);b.M=mat4(X,0,Z,1,1,1,A);for(const t of[-1,0,1])b.box(0,.05,t*(W/2-.12),L,.1,.08,'#6b5239');for(let i=0;i<n;i++)b.box(-L/2+(i+.5)*L/n,.115,(hash(i,2)-.5)*.05,.2,.03,W,tint(wood,.8+hash(i,z0)*.35));b.M=null})};
  const flag=(x,z,half)=>put(x,z,0,.5,.5,1.2,()=>{b.cyl(0,.15,0,.55,.65,.3,'#9a9a90',10);b.cyl(0,4.4,0,.04,.06,8.6,'#c9ccc4',8);b.ball(0,8.75,0,.09,'#b39a3f');const y=half?5.6:8.1,[FX,FZ]=world(0,0);inWind(0,(x,y,z)=>(Math.hypot(x-FX,z-FZ)-.06)*.3,()=>{for(let i=0;i<12;i++){const k=i/2-.25,o=Math.sin(k*1.1)*.05;for(const[u,h,c]of[[.305,.39,'#55633f'],[0,.22,'#d9d4c2'],[-.305,.39,'#55633f']])b.box(.13+i*.14,y-k*.035+u,o,.146,h,.02,c,Math.cos(k*1.1)*-.19)}});b.box(.06,3,.03,.012,5.6,.012,'#d9d4c2')});
  const grave=(x,z,ry,n)=>put(x,z,ry,1.5,2,.45,()=>{b.ball(0,.02,.1,.95,'#6b5138',.32,1.05,1,0,.12);b.box(0,.55,-.95,.07,1.1,.05,'#8a7050',0,0,(hash(n,4)-.5)*.16);b.box(0,.78,-.95,.5,.07,.055,'#8a7050',0,0,(hash(n,4)-.5)*.16);b.box(0,.56,-.92,.16,.09,.012,'#9aa09c')});
  const cone=(x,z)=>put(x,z,0,.3,.3,.45,()=>{b.box(0,.02,0,.34,.04,.34,'#2a2b2c');b.cyl(0,.27,0,.035,.13,.5,'#b2532c',8);b.cyl(0,.3,0,.075,.095,.09,'#d6d1c2',8)});
  const stretcher=(x,z,ry,c)=>put(x,z,ry,2,.6,0,()=>{for(const t of[-1,1])b.cyl(0,.12,t*.27,.02,.02,2.2,'#8a7050',6,1,0,Q);b.box(0,.12,0,1.75,.02,.54,'#7d8264');for(const s of[-1,1])b.box(s*.75,.055,0,.03,.11,.5,steel);if(c)b.box(.25,.135,0,.7,.006,.34,'#4a1713',.1)});

  // ================= the kinds of tent =================
  const sleeping=(seed,who)=>(L,W)=>{const w=W/2-.55;
    // two camp beds along each wall, with a foot locker between them, and a stove near the back
    for(const t of[-1,1]){const r=t>0?Math.PI:0;for(const e of[-1,1]){const k=(seed*3+t+e*2+8)%4;cot(e*(L/2-1.15)-(e>0?.02:-.02),t*w,r,k,seed+e+t+4);if(k!==1)boots(e*(L/2-1.15)+.3*e,t*(w-.3),r);else boots(e*(L/2-1.3),t*(w-.75),r+.7,1);
        const c=world(0,0);sheet(e*(L/2-1.5)+.25,1.0,t*(W/2-.03),r,.13,.17,'#b9a884')}foot(-.05,t*(W/2-.45),r)}
    stove(-L/2+.5,0);crateTable(-L/2+1.35,(seed%2?1:-1)*.75,y=>{cards(y,0,0)});
    onWall(-L/2+.05,1.62,-W/4-.2,Q,.62,.5,words(who,'#d9d2bc','#31456a',{hand:1,left:1}))};
  const medical=(L,W)=>{const w=W/2-.55;
    for(const e of[-1,1])cot(e*(L/2-1.2),-w,0,e>0?1:0,1,true);for(const e of[0,1])cot(L/2-1.2-e*2.35+.0,w,Math.PI,e?2:1,2,true);
    for(const[x,z]of[[.05,-w-.1],[L/2-2.4,w+.1]])put(x,z,0,.3,.3,1.9,()=>{b.cyl(0,.03,0,.17,.2,.05,steel,8);b.cyl(0,1,0,.015,.015,1.95,'#b4b8b6',6);b.box(0,1.96,0,.3,.02,.02,'#b4b8b6');b.box(.12,1.78,0,.13,.24,.04,'#a9bcc0');b.box(.12,1.45,0,.01,.45,.01,'#c9d2d0')});
    cabinet(-L/2+.95,w+.13,Math.PI,'medbox','#c9d2d0');
    // a cloth screen, an operating table with its lamp
    put(-.2,w-.1,Q,1.3,.1,1.7,()=>{for(const s of[-1,0,1])b.cyl(s*.62,.85,0,.016,.016,1.7,'#b4b8b6',6);for(const s of[-1,1])b.box(s*.31,1.05,0,.58,1.2,.014,'#b9c2b4')});
    put(-L/2+1.1,-.5,Q,1,.5,.9,()=>{b.box(0,.84,0,.95,.05,.46,'#9aa09c');b.box(0,.874,0,.9,.02,.42,'#dcdcd2');b.box(.1,.887,.02,.36,.006,.2,'#5a1a15',.3);for(const s of[-1,1])for(const t of[-1,1])b.box(s*.42,.42,t*.18,.035,.84,.035,steel)});
    onWall(-L/2+.05,1.6,-W/4-.1,Q,.95,.72,words(['TRIAGE','Day 1     4','Day 2    19','Day 3    61','Day 4   no beds'],'#e4e2d8','#26323a',{hand:1,left:1,head:1}))};
  const signals=(L,W)=>{
    table(-.3,0,0,2,1.15,y=>{b.box(0,y+.004,0,1.52,.006,1.02,'#55603f');for(const[i,k]of[[-.5,.2],[.3,-.3],[.55,.1]]){b.cyl(i,y+.03,k,.012,.02,.05,'#2f4f86',7)}for(const[i,k]of[[0,0],[-.1,.3],[.15,.35]])b.cyl(i,y+.03,k,.012,.02,.05,'#a3241c',7)});picture(-.3,.765,0,0,1.44,.96,warMap,{flat:1});
    table(-.9,-W/2+.5,0,1.9,.7,y=>{radio(y,-.5,-.1);radio(y,.35,-.1);papers(y,.05,.22,3,4)});chair(-1.2,-W/2+1.2,Math.PI);chair(.1,W/2-1.25,2.8,1);
    table(1,W/2-.5,Math.PI,1.7,.7,y=>{b.box(.3,y+.2,-.12,.46,.34,.05,'#26292b');b.box(.3,y+.2,-.09,.4,.28,.008,'#121a1d');b.box(.3,y+.02,-.12,.2,.03,.16,'#26292b');b.box(.3,y+.012,.14,.42,.018,.15,'#8f918a');papers(y,-.4,.05,5,7)});
    cot(-L/2+1.25,W/2-.5,Math.PI,1,3);foot(L/2-.75,-W/2+.45,0);
    onWall(-L/2+.05,1.6,-.2,Q,1.3,.95,words(['LOG','06:10  town does not answer','09:40  hospital gone','13:15  convoy 2 is late','20:05  nobody answers'],'#dcd8c8','#26323a',{hand:1,left:1,head:1,px:60}))};
  const stores=(L,W)=>{for(const t of[-1,1])foot(-L/2+.8,t*(W/2-.45),t>0?Math.PI:0);
    // steel racks, emptied: only the boards and the labels are left
    for(const[x,t]of[[-.5,-1],[1.5,-1],[-.5,1],[1.5,1]])put(x,t*(W/2-.42),t>0?Math.PI:0,1.7,.5,1.9,()=>{for(const s of[-1,1])for(const u of[-1,1])b.box(s*.82,.93,u*.21,.04,1.86,.04,'#5d6640');[.2,.75,1.3,1.84].forEach((y,i)=>{b.box(0,y,0,1.66,.03,.46,'#7d8264');if(i<3)b.box(-.3+i*.25,y,.236,.26,.07,.008,'#d9d4c2')})});
    onWall(-L/2+.05,1.6,0,Q,.95,.72,words(['STORES','Blankets   0','Batteries   0','Filters   0','Sign for what you take'],'#dcd8c8','#26323a',{hand:1,left:1,head:1}));
    put(L/2-.7,-W/2+.5,.1,.9,.6,.5,()=>{for(let i=0;i<3;i++){b.box(.02*i,.1+i*.15,0,.84-.05*i,.14,.54,BL[i],i*.06)}})};
  const mess=(L,W)=>{const bench=z=>{b.box(0,.45,z,2.8,.045,.3,'#8f7a58');for(const s of[-1,1])for(const u of[-1,1])b.box(s*1.15,.22,z+u*.1,.04,.44,.04,steel)};
    for(const t of[-1,1])for(const e of[-1,1]){const x=e*1.75+1.6,z=t*1.95;put(x,z,0,2.8,.75,.76,()=>{b.box(0,.735,0,2.8,.045,.75,'#9c8763');for(const s of[-1,1]){for(const u of[-1,1])b.box(s*1.1,.36,u*.26,.05,.72,.05,steel);b.box(s*1.1,.3,0,.04,.04,.5,steel)}const n=(e+t*2+5)%3;for(let i=0;i<4;i++)if(hash(i+e,t+2)<.6)tin(.758,-1.05+i*.7,(i%2?1:-1)*.2);if(n===1)papers(.758,.35,0,2,3);if(n===2)cards(.758,-.35,0)});
      for(const s of[-1,1]){if(e<0&&t>0&&s<0){put(x+.1,z-.92,.0,2.8,.32,.45,()=>{b.M.multiply(mat4(0,.16,0,1,1,1,0,Q));b.M.multiply(mat4(0,-.3,0));bench(0)});continue}put(x,z+s*.68,0,2.8,.3,.46,()=>bench(0))}}
    // the counter where the food was handed out. The pans are empty
    put(-L/2+1.9,0,Q,3.2,.7,.95,()=>{b.box(0,.44,0,3.2,.86,.6,'#7d8264');b.box(0,.89,.02,3.3,.05,.72,'#9aa09c');for(let i=0;i<4;i++){b.box(-1.2+i*.8,.92,0,.66,.02,.5,'#737a76');b.box(-1.2+i*.8,.925,0,.56,.02,.4,i===2?'#4a3826':'#3a3f40')}for(const s of[-1,1])b.box(s*1.5,1.2,.2,.03,.6,.03,steel);b.box(0,1.48,.2,3.06,.03,.36,'#a9bcc0',0,.2)});
    put(-L/2+.45,-1.9,Q,1.1,.55,1,()=>{b.box(0,.42,0,1.1,.84,.5,'#5d6640');b.cyl(-.25,1,0,.2,.2,.32,'#8b8f88',12);b.cyl(-.25,1.18,0,.21,.21,.03,'#737a76',12);b.cyl(.28,.95,0,.17,.17,.22,'#8b8f88',12);b.box(.28,1.03,.24,.03,.03,.2,'#26282a')});
    onWall(-L/2+.05,1.72,1.9,Q,1.1,.9,words(['TODAY','Beans','Beans and rice','Coffee','Movie night 20:00'],'#2b3430','#dfe3d6',{hand:1,head:1,cross:[2,3,4]}))};

  // ================= Fort Garrick =================
  const S=(x,z,seed,who)=>tent(x,z,0,7.2,5,{ends:x<273?['shut','open']:['open','shut'],fill:sleeping(seed,who)});
  S(267.5,-295,1,['2nd squad','Lights out 22:00','Do not wake Ortiz']);S(267.5,-287.5,2,['Mum, we are safe here.','They feed us well.','Home by spring.']);S(267.5,-280,3,['Guard tonight:','Novak  Reed','Lind   ( gone )']);
  tent(279,-295,Math.PI,7.2,5,{col:'#77805a',fill:medical});tent(279,-287.5,Math.PI,7.2,5,{fill:signals});tent(279,-280,Math.PI,7.2,5,{col:'#646d45',fill:stores});
  tent(292.5,-293,0,12,7,{ends:['shut','open'],col:'#70794f',fill:mess});
  planksWay(272.5,274,-299,-276);planksWay(274,285.6,-277.3,-276);
  outside(273,-287,0,0,()=>{
    // the red cross on the medical tent, both slopes
    for(const t of[-1,1])put(279-273,-295+287+t*1.25,0,0,0,0,()=>{b.M.multiply(mat4(0,2.735+.01,0,1,1,1,0,t*Math.atan2(1.37,2.5)));b.box(0,0,0,1.5,.012,1.5,'#d9d8cf');b.box(0,.008,0,1.1,.012,.34,'#a3241c');b.box(0,.008,0,.34,.012,1.1,'#a3241c')});
    generator(284.55-273,-283+287,Q);mast(284.4-273,-280.6+287,-.8);
    // five who did not make it, under sheets behind the medical tent
    for(let i=0;i<5;i++)put(275.4-273+i*1.25,-299.9+287,0,.6,1.9,.5,()=>{b.bev(0,.12,-.72,.26,.22,.26,'#b9b6a8');b.bev(0,.13,-.1,.54,.24,1.1,'#b9b6a8');b.bev(0,.11,.66,.36,.2,.56,'#b9b6a8');b.box(0,.03,0,.72,.05,1.95,'#a9a698');b.box(.06,.2,.9,.1,.07,.01,'#d9c98a')})});
  outside(292,-284,0,0,()=>{
    // the field kitchen behind the mess tent, tables in the open, a fire drum with a card game
    put(0,-3.2,0,2.4,.8,.95,()=>{b.box(0,.45,0,2.4,.8,.7,'#5d6640');b.box(0,.87,0,2.44,.05,.76,'#33373a');for(const s of[-1,0,1]){b.cyl(s*.75,.9,0,.24,.24,.03,'#17181a',12);b.box(s*.75,.5,.36,.6,.4,.02,'#4b5636');b.box(s*.75,.62,.375,.3,.03,.02,'#9a9d98')}b.cyl(-.75,1.13,0,.25,.25,.44,'#8b8f88',14);b.cyl(.75,1.06,0,.3,.22,.3,'#737a76',14);b.cyl(.75,1.2,0,.27,.27,.02,'#2b2320',14);b.cyl(1.1,1.6,-.3,.05,.05,1.5,'#33373a',8)});
    put(2.9,-3.3,0,1.5,.7,.8,()=>{tableTop(1.5,.7,'#9aa09c');b.box(-.3,.775,0,.5,.03,.34,'#a98a5c')});drum(4.4,-3.4,'#4f5a38');drum(-1.9,-3.5,'#6d4a35');
    for(const[x,z,r]of[[-3.3,1.1,0],[1.2,1.3,0]]){put(x,z,r,1.9,.75,.78,()=>{for(let i=0;i<4;i++)b.box(0,.76,-.28+i*.19,1.9,.045,.17,wood);for(const s of[-1,1])for(const t of[-1,1])b.box(s*.75,.37,t*.26,.07,.8,.07,'#6b5239',0,-t*.35);if(x>0){tin(.785,-.5,.1);cards(.785,.3,0)}});for(const t of[-1,1])put(x,z+t*.7,r,1.9,.26,.46,()=>{b.box(0,.44,0,1.9,.045,.24,wood);for(const s of[-1,1])b.box(s*.75,.21,0,.06,.42,.2,'#6b5239')})}
    drum(5.4,2.6,'#6d4a35',1);for(const a of[.4,1.7,3,4.4])stool(5.4+Math.sin(a)*1.15,2.6+Math.cos(a)*1.15)});
  outside(268,-262,0,0,()=>{
    washing(1.5,-5,0,6,7);washing(1.5,-7.2,0,6,6);
    // wash stand: basins, mirrors, a water trailer
    put(8.4,4.6,Math.PI,3,.6,.85,()=>{b.box(0,.8,0,3,.06,.56,'#9aa09c');for(let i=0;i<4;i++){b.cyl(-1.1+i*.74,.835,.02,.2,.2,.02,'#5d6f74',12);b.cyl(-1.1+i*.74,.95,-.2,.014,.014,.22,'#b4b8b6',6);b.box(-1.1+i*.74,1.05,-.14,.02,.02,.12,'#b4b8b6')}for(const s of[-1,1])for(const t of[-1,1])b.box(s*1.4,.4,t*.22,.06,.8,.06,'#6b5239');for(const s of[-1,1])b.box(s*1.4,1.35,-.26,.05,1.1,.05,'#6b5239');b.box(0,1.86,-.26,2.86,.05,.05,'#6b5239');for(let i=0;i<4;i++){b.box(-1.1+i*.74,1.55,-.26,.36,.46,.02,'#7f969c');b.box(-1.1+i*.74,1.8,-.26,.02,.1,.02,'#26282a')}});
    for(let i=0;i<4;i++){const[x,z]=world(8.4-(-1.1+i*.74),4.6);taps.push({x,y:height(x,z),z,ry:A+Math.PI,r:.6,h:.848,sp:[1.04,-.08],kn:[1.066,-.2],br:.15,w:1})}
    put(12.3,5.4,Q,2.9,1.4,1.7,()=>{b.cyl(.1,1.1,0,.62,.62,2.3,'#5d6640',14,1,0,Q);for(const s of[-.7,.1,.9])b.cyl(s,1.1,0,.64,.64,.06,'#4b5636',14,1,0,Q);b.box(.1,.5,0,2.3,.1,.8,'#33383a');for(const t of[-1,1])b.cyl(.2,.36,t*.62,.36,.36,.2,'#1d1f20',14,1,Q);b.box(-1.25,.5,0,.7,.07,.07,'#33383a');b.cyl(-1.5,.25,0,.03,.03,.5,'#33383a',6);for(let i=0;i<3;i++)b.cyl(1.28,.62,-.25+i*.25,.02,.02,.12,'#b39a3f',6)});
    for(let i=0;i<4;i++)latrine(-4.4+i*1.45,7.4,Math.PI,i===2)});
  // a net over the three trucks
  outside(290,-268,0,0,()=>{const H=3.5,hx=9.3,hz=5;for(const x of[-hx,0,hx])for(const z of[-hz,hz])pole(x,z,H,'#6d7468');for(let i=0;i<26;i++)for(let k=0;k<14;k++){if(hash(i,k+50)<.2)continue;const x=-hx+(i+.5)*hx/13,z=-hz+(k+.5)*hz/7,y=H-.12-.34*Math.sin(Math.abs(x/hx%1)*Math.PI)*Math.cos(z/hz*1.5);b.box(x,0,z,0,0,0,OLIVE);const[X,Z]=world(x,z);b.box(X,y,Z,.5+hash(i,k)*.34,.015,.42+hash(k,i)*.3,tint(['#5b6440','#6f6a45','#7d8264','#4b5636'][(i*7+k*3)%4],.85+hash(k,i+9)*.3),hash(i+k,3)*3,(hash(i,k+1)-.5)*.3,(hash(i,k+2)-.5)*.3)}for(const z of[-hz,hz]){const[X,Z]=world(0,z);b.box(X,H-.06,Z,hx*2,.02,.02,'#3a4030')}});
  outside(304,-283,0,0,()=>{flag(0,0,1);signpost(0,2.2,0,1.9,1,['FORT GARRICK','4th Engineers'],'#4b5636','#e4e0cc')});
  // the gates: checkpoints for the people who came for help
  outside(262,-312,0,0,()=>{barrier(1,-1.1,0);barrier(4,-1.1,0);barrier(7.3,-.9,0);table(6.5,2.4,0,1.8,.7,y=>{papers(y,-.5,0,6,2);papers(y,.3,.05,4,9);b.box(.72,y+.05,-.1,.22,.1,.3,'#4b5636')});chair(6.3,3.25,Math.PI);chair(7.9,3.5,.9,1);signpost(3,2.6,Math.PI,1.9,1.15,['CHECKPOINT','Show your arms','Fever: step left'],'#d9d4c2','#7c2f24');
    for(const x of[9.6,11.6,13.6])cone(x,-1)});
  outside(330,-262,0,0,()=>{signpost(4.5,-6,-Q,2,1.15,['GATE CLOSED','No more room','Go home'],'#7c2f24','#efece0');bagWall(4.6,-9,Q,4);chair(6.2,-9,-Q);barrier(3.2,1.6,Q);barrier(3.2,4.6,Q)});
  // those they could bury
  outside(350,-258,0,0,()=>{for(let i=0;i<9;i++)grave(-7.5+(i%5)*2+(i>4?1:0),i>4?3.4:0,0,i);signpost(-2.5,-2.6,Math.PI,1.7,.75,['They held the gate'],'#55483a','#dcd5bf')});
  // the yard by the barracks: a basketball court on the concrete, weights
  outside(285,-339,0,.06,()=>{for(const[x,z,w,d]of[[0,-6.2,15,.08],[0,6.2,15,.08],[-7.5,0,.08,12.4],[7.5,0,.08,12.4],[0,0,.08,12.4],[5,-1.8,5,.08],[5,1.8,5,.08],[2.5,0,.08,3.6]])put(x,z,0,0,0,0,()=>b.box(0,.003,0,w,.006,d,'#c9c6ba'));put(0,0,0,0,0,0,()=>{for(let i=0;i<24;i++)b.box(Math.sin(i*.262)*1.8,.0035,Math.cos(i*.262)*1.8,.47,.006,.08,'#c9c6ba',i*.262)});
    for(const e of[-1,1])put(e*8.2,0,-e*Q,.5,.5,2,()=>{b.box(0,.1,-.05,.9,.2,.9,'#77766e');b.cyl(0,1.75,0,.07,.08,3.3,steel,8);b.box(0,3.3,.3,.08,.08,.7,steel);b.box(0,3.5,.65,1.7,1.1,.05,'#d9d8cf');for(const s of[-1,1]){b.box(s*.28,3.4,.682,.04,.42,.01,'#a3241c');b.box(0,3.4+s*.2,.682,.6,.04,.01,'#a3241c')}for(let i=0;i<12;i++)b.box(Math.sin(i*.524)*.24,3.05,.93+Math.cos(i*.524)*.24,.135,.03,.03,'#b2532c',i*.524);for(let i=0;i<8;i++)b.box(Math.sin(i*.785)*.2,2.85,.93+Math.cos(i*.785)*.2,.012,.4,.012,'#d9d8cf',0,-Math.cos(i*.785)*.2,Math.sin(i*.785)*.2)});
    put(3.2,4.4,0,.24,.24,0,()=>b.ball(0,.12,0,.12,'#b2622c',1,1,2))});
  outside(289,-346,0,.0,()=>{put(1.2,-2.2,Q,1.3,.5,.5,()=>{b.box(0,.44,0,1.25,.07,.3,'#33383a');for(const s of[-1,1])b.box(s*.45,.2,0,.06,.4,.3,steel)});put(1.2,-3.05,0,1.5,.3,1.1,()=>{for(const s of[-1,1])b.box(s*.5,.5,0,.06,1,.06,steel);b.cyl(0,1.03,0,.018,.018,1.9,'#b4b8b6',7,1,0,Q);for(const s of[-1,1])for(const k of[.72,.8])b.cyl(s*k,1.03,0,.2,.2,.06,'#1d1f20',14,1,0,Q)});put(2.9,-2.4,.2,1.3,.45,0,()=>{b.cyl(0,.2,0,.018,.018,1.5,'#b4b8b6',7,1,0,Q);for(const s of[-1,1])b.cyl(s*.6,.2,0,.2,.2,.07,'#1d1f20',14,1,0,Q)})});
  // the rifle range behind the hangar side: a firing line, three lanes, targets in front of an earth bank
  outside(326,-371,0,0,()=>{bagWall(-4,12,0,3,2);bagWall(0,12,0,3,2);bagWall(4,12,0,3,2);for(const[i,x]of[[0,-4],[1,0],[2,4]]){put(x,-12.2,0,.9,.1,1.7,()=>{for(const s of[-1,1])b.box(s*.32,.5,-.03,.06,1,.06,'#6e4c30');b.box(0,1.15,0,.72,1.1,.03,'#a98a5c');b.box(0,1,.02,.46,.66,.01,'#26282a');b.ball(0,1.47,.02,.15,'#26282a',1.1,.1);b.cyl(0,1,.03,.12,.12,.01,'#d9d8cf',14,1,Q);for(let k=0;k<7+i*3;k++)b.box((hash(k,i)-.5)*.5,.85+hash(i,k)*.6,.037,.022,.022,.006,'#e6e2d4',0,0,k)});
        put(x,12.9,0,0,0,0,()=>{b.box(0,.02,0,1.3,.03,.9,'#59614b');for(let k=0;k<12;k++)b.box(.5+(hash(k,i)-.5)*.9,.045,(hash(i,k)-.5)*.7,.05,.012,.012,'#a58f3c',k)})}
    put(0,-14.2,0,14,1.8,1.7,()=>{for(let i=0;i<7;i++)b.ball(-6+i*2,.1,(hash(i,1)-.5)*.3,1.5,tint('#6f5b3c',.9+hash(i,2)*.2),1.05,.75,1,0,.14)});signpost(6.8,11.6,Math.PI,1.3,.8,['RANGE','Clear your weapon'],'#a3241c','#efece0')});
  // the last flight: a queue that never moved
  for(const[w,d]of[[4.6,9.4],[7.4,7.4],[9.4,4.6]])decks.push([374-w,374+w,-336-d,-336+d]);      // boots stand on the pad, not in it
  outside(362,-332,0,.06,()=>{for(const z of[-6,-3,0,3,6])put(-2,z,Q,2.6,.3,1.1,()=>{b.box(0,1.05,0,2.5,.04,.04,'#b4b8b6');b.box(0,.2,0,2.5,.04,.04,'#b4b8b6');for(let i=0;i<=10;i++)b.box(-1.25+i*.25,.62,0,.022,.86,.022,'#b4b8b6');for(const s of[-1,1])b.box(s*1,.03,0,.05,.05,.5,'#b4b8b6')});
    signpost(-3.9,8.6,-Q,1.9,1.35,['LAST FLIGHTS OUT','1  gone','2  gone','3  did not come'],'#dcd8c8','#26323a',{left:1,head:1});
    for(const[x,z,r]of[[.3,-4.6,0],[1.5,5.2,.0],[-3.7,-3.5,Q],[-3.7,1.2,-Q]])foot(x,z,r);stretcher(.6,1.2,.5,1);stretcher(.9,-1.6,-.2);for(const[x,z]of[[2.2,-10.3],[21.5,-10.5],[2.2,6.6]])cone(x,z)});

  // the barracks: foot lockers, a game on the table, what people stuck on the walls
  [[264,-378,'A'],[290,-378,'B'],[264,-360,'C']].forEach(([x,z,n],k)=>{inside(x+10,z+5,0,P,()=>{for(const i of[1.8,8.2,13.4])foot(i-10,-1.45,0);for(const i of[6.4,11.6,18.2])boots(i-10-.2,-1.55,0,(i*5|0)%2);
      for(const s of[-1,1])chair(s*1.25,1.4,-s*Q,k===1&&s>0);put(0,1.4,0,0,0,0,()=>cards(.37,0,0));
      // the back wall is at -4.38, the front one at 4.38
      onWall(0,1.65,-4.38,0,1.15,.85,words(k===2?['DO NOT SLEEP HERE','Bite: bunks 1 to 6','Lock the door']:['DUTY','Gate   Reed, Novak','Tower   Lind','Kitchen   Ortiz','Latrine   all of you'],k===2?'#d9c98a':'#dcd8c8',k===2?'#7c2f24':'#26323a',{hand:1,left:1,head:1}));
      for(const[i,y]of[[-9.1,1.7],[-4.5,1.6],[-4.1,1.75],[2,1.7],[2.35,1.55],[7.6,1.65]])sheet(i,y,-4.38,0,.15+hash(i,1)*.1,.2,['#b9a884','#8fa0a8','#d9d4c2'][(i*7|0)%3<0?0:(i*7|0)%3]);
      put(8.9,3.9,0,.4,.4,1.2,()=>{b.cyl(0,.16,0,.15,.12,.3,'#5d6f74',10);b.cyl(.03,.72,0,.016,.016,1.2,'#a98a5c',6,1,.05,.08);b.cyl(0,.1,0,.1,.13,.14,'#c9c3ae',8)})});
    outside(x+10,z+10,0,0,()=>{picture(2.2,2.35,-.33,0,1.5,.42,words(['BARRACKS '+n],null,'#e4e0cc'),{clear:1});put(-2.6,.6,0,2,.45,.5,()=>{b.box(0,.44,0,2,.06,.4,wood);for(const s of[-1,1])b.box(s*.8,.21,0,.07,.42,.34,'#6b5239')});put(-4.1,.6,0,.3,.3,.4,()=>{b.cyl(0,.2,0,.16,.14,.4,'#6b6a45',10);b.cyl(0,.4,0,.14,.14,.01,'#3b352a',10)})})});
  // headquarters: an office left in a hurry, an armoury somebody emptied
  inside(362,-296,0,P,()=>{chair(-5,-6.6,0);put(-5,-5,0,0,0,0,()=>{radio(.79,-1,-.2);papers(.79,.7,.1,7,3)});onWall(-4,1.75,-7.38,0,1.7,1.13,warMap);
    for(const x of[-9,-2]){chair(x+(x<-5?1.5:0),x<-5?4.9:3.9,x<-5?-Q:0,x>-5);put(x,5,0,0,0,0,()=>{b.box(-.3,.94,-.1,.46,.34,.05,'#26292b');b.box(-.3,.94,-.13,.4,.28,.008,'#121a1d',0,0,0);b.box(-.3,.77,-.1,.2,.03,.16,'#26292b');b.box(-.3,.76,-.3,.42,.018,.14,'#8f918a',.1);papers(.752,.45,0,5,x)})}
    cot(-10.1,1.4,Q,1,2);onWall(-9,1.7,-2.38,0,1.5,1.05,words(['EVACUATION','Wounded first','Families second','Us last','Then lock the gate'],'#e4e2d8','#26323a',{hand:1,left:1,head:1}));
    // the flag in the corner
    put(2.7,-3.2,0,.34,.34,1.9,()=>{b.cyl(0,.04,0,.16,.18,.08,'#5f4630',10);b.cyl(0,1.15,0,.018,.018,2.2,'#a58f3c',7);b.ball(0,2.28,0,.04,'#b39a3f');for(let i=0;i<4;i++)b.box(.03+i*.035,1.6-i*.07,.02-(i%2)*.04,.05,1+i*.06,.05,i===2?'#d9d4c2':'#55633f')});
    // gun racks along the inner wall, all empty
    put(4,5.2,Q,2.4,.42,1.4,()=>{b.box(0,.05,0,2.4,.1,.4,'#5f4630');b.box(0,.75,-.17,2.4,1.3,.05,'#6e4c30');for(const y of[.35,1.15]){b.box(0,y,0,2.4,.07,.2,'#5f4630');for(let i=0;i<10;i++)b.box(-1.08+i*.24,y+.01,.09,.07,.075,.05,'#2b2320')}});
    onWall(3.64,1.95,5.2,Q,1.3,.4,words(['SIGN OUT EVERY WEAPON'],'#d9d4c2','#7c2f24'))});
  // the hangar: benches, an engine on its stand, a hoist
  inside(362,-371,0,P,()=>{for(const z of[2.5,7])put(-19.3,z,Q,3.4,.8,.92,()=>{b.box(0,.87,0,3.4,.07,.78,'#8d6a45');for(const s of[-1,0,1]){b.box(s*1.55,.42,.28,.08,.84,.08,steel);b.box(s*1.55,.42,-.28,.08,.84,.08,steel)}b.box(0,.25,0,3.2,.04,.6,'#737a76');if(z<5){b.box(-1.1,.98,.2,.16,.16,.3,'#3f5a66');b.box(-1.1,1,.4,.2,.1,.05,'#9a9d98');b.cyl(-1.1,.98,.46,.012,.012,.26,'#9a9d98',6,1,0,Q)}else{b.cyl(.6,1.05,-.05,.13,.13,.3,'#737a76',12,1,0,Q);b.box(.6,.94,-.05,.3,.08,.26,'#33383a')}});
    put(-9.5,9,.0,1.1,1.1,1.3,()=>{for(const s of[-1,1]){b.box(s*.38,.07,0,.08,.1,1.1,'#a3241c');b.cyl(s*.38,.06,.5,.06,.06,.05,'#1d1f20',8,1,0,Q)}b.box(0,.55,-.45,.1,1,.1,'#a3241c');b.bev(0,.88,.05,.5,.5,.72,'#4a4f50');for(const s of[-1,1]){b.box(s*.27,1.02,.05,.1,.16,.66,'#737a76',0,0,s*.3);for(let i=0;i<3;i++)b.cyl(s*.34,.92,-.15+i*.2,.03,.03,.16,'#6d4a35',6,1,0,Q)}b.cyl(0,1.18,.05,.17,.19,.12,'#26282a',12);b.cyl(0,.8,.45,.16,.16,.05,'#26282a',12,1,Q)});
    put(3,10.2,.0,1.5,1.5,1.9,()=>{for(const s of[-1,1]){b.box(s*.6,.1,0,.1,.1,1.5,'#b39a3f');b.box(s*.45,1.2,-.5,.09,2.3,.09,'#b39a3f',0,0,s*.22)}b.box(0,2.3,0,.12,.12,1.5,'#b39a3f',0,-.12);b.box(0,2,.68,.02,.6,.02,'#9a9d98');b.box(0,1.68,.68,.08,.1,.05,'#9a9d98')});
    put(13,13.1,0,2.2,1.2,1.3,()=>{for(const s of[-1,0,1])b.box(s*.9,.06,0,.14,.12,1.2,'#8a7050');b.box(0,.14,0,2.2,.04,1.2,wood);b.box(0,.7,0,2,1.08,1.05,'#5b6440');for(const s of[-.6,.6])b.box(s,.71,0,.07,1.11,1.07,'#a58f5c')})});

  // ================= the old camp by the town =================
  const T=(z,o)=>tent(81,z,0,6.6,5.2,{ends:['shut','open'],...o});
  T(-104,{fill:sleeping(4,['Camp 2','Everybody up 05:30','No fires after dark'])});
  T(-95,{col:'#646d45',fill:(L,W)=>{signals(L,W)}});
  T(-86,{fill:(L,W)=>{for(const t of[-1,1]){put(.2,t*1.35,0,2.6,.7,.76,()=>{b.box(0,.735,0,2.6,.045,.7,'#9c8763');for(const s of[-1,1])for(const u of[-1,1])b.box(s*1,.36,u*.24,.05,.72,.05,steel);tin(.758,-.8,.1);if(t>0)tin(.758,.1,-.15);else cards(.758,.4,0)});put(.2,t*2.02,0,2.6,.28,.46,()=>{b.box(0,.45,0,2.6,.045,.28,'#8f7a58');for(const s of[-1,1])for(const u of[-1,1])b.box(s*1.05,.22,u*.09,.04,.44,.04,steel)})}stove(-L/2+.55,0);foot(-L/2+.8,-W/2+.45,0);
    onWall(-L/2+.05,1.65,1.2,Q,.95,.72,words(['CAMP 2','Move to the fort','on day 4. Take only','what you can carry.'],'#dcd8c8','#26323a',{hand:1,left:1,head:1}))}});
  planksWay(85.2,86.4,-106,-84);
  outside(95,-90,0,0,()=>{for(let i=0;i<2;i++)latrine(-19.5+i*1.45,-20,0,i===1);washing(-6.5,-19,0,6,7);generator(7.2,-15.8,0);mast(5.2,-15.6,.6);flag(-8.5,18.4,0);signpost(-6.3,20,0,1.8,.95,['CAMP 2','Town side'],'#4b5636','#e4e0cc');
    // round the fire
    put(-3,-10.5,0,1.1,1.1,.4,()=>{for(let i=0;i<9;i++)b.ball(Math.sin(i*.7)*.55,.09,Math.cos(i*.7)*.55,.17,'#77766e',.8,1,0,i);b.cyl(0,.05,0,.46,.46,.06,'#1d1b19',9);for(let i=0;i<4;i++)b.box(0,.14,0,.07,.07,.8,'#2b2320',i*.8,.14)});for(const[a,r]of[[0,1.7],[2.1,1.75],[4.2,1.7]])put(-3+Math.sin(a)*r,-10.5+Math.cos(a)*r,0,Math.abs(Math.cos(a))>.7?1.5:.9,Math.abs(Math.cos(a))>.7?.45:1.3,.45,()=>b.cyl(0,.21,0,.2,.22,1.5,'#584433',9,1,Q,0,a+Q));
    for(let i=0;i<3;i++)grave(19.3,-2+i*2.2,-Q,i+20);bagWall(-7,24.3-4,0,3,3);put(17.6,-7.5,Q,2.9,1.4,1.7,()=>{b.cyl(.1,1.1,0,.62,.62,2.3,'#5d6640',14,1,0,Q);for(const s of[-.7,.1,.9])b.cyl(s,1.1,0,.64,.64,.06,'#4b5636',14,1,0,Q);b.box(.1,.5,0,2.3,.1,.8,'#33383a');for(const t of[-1,1])b.cyl(.2,.36,t*.62,.36,.36,.2,'#1d1f20',14,1,Q);b.box(-1.25,.5,0,.7,.07,.07,'#33383a');b.cyl(-1.5,.25,0,.03,.03,.5,'#33383a',6)})});
}
