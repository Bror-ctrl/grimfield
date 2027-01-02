// ---------- the world as people left it: furniture, rugs, curtains and pictures indoors, washing lines and swings outside ----------
// Nothing here can be picked up or searched, so there is nothing on any shelf and nothing that looks like loot.
// Called last from buildWorld, after every box, so saved worlds keep their numbers. It has no random stream of its own that
// anything else shares: everything comes from hash(), so it is the same on every PC.
// Indoors each house is one mesh of its own, only drawn when someone is near (updatePlants). Outdoors goes into the world's own chunks.
// Anything taller than a rug that stands on the floor is solid, so nobody walks through it.
const radioSpots=[];                 // radios that work (radio.js): x, y, z of the loudspeaker, ry, t: 1 a small one on a table, dx, dy, dz: the dial, fx, fz: just in front
const dwellings=[],lived=[];          // dwellings: every house, filled by house() in world.js. lived: what was put where, for the tests

function buildLived({scene,mat,at,tint,splat}){
  const Q=Math.PI/2,OUT={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]};
  const over=(a,b,m=0)=>a[0]<b[1]+m&&a[1]>b[0]-m&&a[2]<b[3]+m&&a[3]>b[2]-m;          // rectangles [x0,x1,z0,z1]
  const rectOf=o=>o.r?[o.x-o.r,o.x+o.r,o.z-o.r,o.z+o.r]:[o.x0,o.x1,o.z0,o.z1];
  const near=r=>{const L=new Set();for(let i=gi(r[0]-2);i<=gi(r[1]+2);i++)for(let j=gi(r[2]-2);j<=gi(r[3]+2);j++)for(const o of grid[j*GN+i])L.add(o);return[...L]};
  const ptD=(x,z,r)=>{const a=x<r[0]?r[0]-x:x>r[1]?x-r[1]:0,b=z<r[2]?r[2]-z:z>r[3]?z-r[3]:0;return!a?b:!b?a:Math.sqrt(a*a+b*b)};
  // ---- words painted on walls and paper, each a small see-through picture ----
  const paint=(lines,w,h,col,px=96)=>{const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const q=c.getContext('2d');q.font='700 '+px+'px "Barlow Condensed","Bahnschrift","Arial Narrow",Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillStyle=col;
    lines.forEach((t,i)=>{const y=c.height*(i+.5)/lines.length;q.fillText(t,256,y,492);for(let k=0;k<5;k++){const X=80+hash(k,t.length+i)*350;q.fillRect(X,y+px*.25,3+hash(k,3)*3,8+hash(X,i)*34)}});
    const tx=new THREE.CanvasTexture(c);tx.encoding=THREE.sRGBEncoding;tx.anisotropy=4;return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:tx,transparent:true,depthWrite:false}))};

  // ================= indoors =================
  function inside(h,n){
    const{x,z,w,d}=h,b=new BigBuild(),R=rng(9000+n*53),pick=a=>a[R()*a.length|0],T=.265;          // T: clear of the planks and their edges
    const IN=[x-w/2+T,x+w/2-T,z-d/2+T,z+d/2-T],F=.13;
    // the walls of each room, each with its openings: doorways inside, and the doors and windows of the house itself
    const outer=h.ops.map(o=>{const hor=o.side==='n'||o.side==='s';return{x:hor?x+o.c:x+OUT[o.side][0]*(w/2-.12),z:hor?z+OUT[o.side][1]*(d/2-.12):z+o.c,hor,w:o.w,k:o.k}});
    const ops=[...outer,...h.doors.map(o=>({...o,k:'d',inner:true}))];
    const rooms=h.rooms.map(({k,r})=>{const R2=[Math.max(r[0],IN[0]),Math.min(r[1],IN[1]),Math.max(r[2],IN[2]),Math.min(r[3],IN[3])];
      const walls=[[true,R2[2],0,1],[true,R2[3],0,-1],[false,R2[0],1,0],[false,R2[1],-1,0]].map(([hor,f,nx,nz])=>{const a0=R2[hor?0:2],a1=R2[hor?1:3];
        return{hor,f,nx,nz,a0,a1,ops:ops.filter(o=>o.hor===hor&&Math.abs((hor?o.z:o.x)-f)<.32).map(o=>({c:hor?o.x:o.z,w:o.w,k:o.k})).filter(o=>o.c>a0-o.w/2&&o.c<a1+o.w/2)}});
      return{k,r:R2,walls,x:(R2[0]+R2[1])/2,z:(R2[2]+R2[3])/2}});
    const walls=rooms.flatMap(q=>q.walls);
    // a point on wall W: a along it (a world coordinate), out from the wall. And the turn that makes +z of a thing face into the room
    const P=(W,a,out=0)=>W.hor?[a,W.f+W.nz*out]:[W.f+W.nx*out,a],turn=W=>Math.atan2(W.nx,W.nz);
    const span=(W,a,len,dep,o0=0)=>{const[x0,z0]=P(W,a-len/2,o0),[x1,z1]=P(W,a+len/2,o0+dep);return[Math.min(x0,x1),Math.max(x0,x1),Math.min(z0,z1),Math.max(z0,z1)]};
    // what already stands in the house (furniture and fittings, not the walls themselves)
    const things=()=>near(IN).filter(o=>!o.off&&!o.wall&&o.y0<1.6&&o.y1>.15&&over(rectOf(o),[x-w/2,x+w/2,z-d/2,z+d/2],-.05));
    const doorZones=walls.flatMap(W=>W.ops.filter(o=>o.k==='d').map(o=>span(W,o.c,o.w+.3,1)));
    const front=outer.find(o=>o.k==='d'),radio=(()=>{if(h.home?.radioAt===undefined)return[0,0,0,0];const hor=h.face==='n'||h.face==='s',X=front.x+(hor?h.home.radioAt:0),Z=front.z+(hor?0:h.home.radioAt);return[X-.5,X+.5,Z-.5,Z+.5]})();   // where the radio hangs if this is home
    const pts=loot.filter(l=>over([l.x,l.x,l.z,l.z],IN));
    const mine=boxes.filter(q=>over([q.x-q.hw,q.x+q.hw,q.z-q.hd,q.z+q.hd],IN)),ring=mine.map(q=>[q.x-q.hw,q.x+q.hw,q.z-q.hd,q.z+q.hd]);
    // can you still walk from the front door to every room, doorway and box? A grid a fifth of a metre wide, with room for a body
    const G=.2,GX=Math.round(w/G),GZ=Math.round(d/G);
    function reach(extra){const solidsNow=near([x-w/2,x+w/2,z-d/2,z+d/2]).filter(o=>!o.off&&o.y0<1.6&&o.y1>.35).map(rectOf);if(extra)solidsNow.push(extra);
      const ok=new Uint8Array(GX*GZ),at2=(i,j)=>[x-w/2+(i+.5)*G,z-d/2+(j+.5)*G],free=(i,j)=>{const[X,Z]=at2(i,j);return!solidsNow.some(r=>ptD(X,Z,r)<.3)};
      const i0=clamp(Math.floor((front.x-(x-w/2)+(x-front.x)*.25)/G),0,GX-1),j0=clamp(Math.floor((front.z-(z-d/2)+(z-front.z)*.25)/G),0,GZ-1),Q=[[i0,j0]],got=[];ok[j0*GX+i0]=1;
      while(Q.length){const[i,j]=Q.pop();got.push(at2(i,j));for(const[u,v]of[[i+1,j],[i-1,j],[i,j+1],[i,j-1]])if(u>=0&&v>=0&&u<GX&&v<GZ&&!ok[v*GX+u]&&free(u,v)){ok[v*GX+u]=1;Q.push([u,v])}}
      // and the same for the dead, who find their way on a grid a metre wide
      const C=new Set(),Z2=[[Math.floor(front.x+Math.sign(x-front.x)*(front.hor?0:1)-(front.hor?.5:0)),Math.floor(front.z+Math.sign(z-front.z)*(front.hor?1:0)-(front.hor?0:.5))]],cells=[];
      while(Z2.length){const[i,j]=Z2.pop(),k=i+','+j,X=i+.5,Z=j+.5;if(C.has(k)||Math.abs(X-x)>w/2||Math.abs(Z-z)>d/2||solidsNow.some(r=>ptD(X,Z,r)<.33))continue;C.add(k);cells.push([X,Z]);Z2.push([i+1,j],[i-1,j],[i,j+1],[i,j-1])}
      const hit=(r,m)=>got.some(([X,Z])=>ptD(X,Z,r)<m&&!walled(X,Z,clamp(X,r[0],r[1]),clamp(Z,r[2],r[3])));
      return[...[got,cells].flatMap(L=>rooms.map(q=>L.some(([X,Z])=>X>q.r[0]&&X<q.r[1]&&Z>q.r[2]&&Z<q.r[3]))),...ring.map(r=>hit(r,.9)),...ops.filter(o=>o.k==='d').map(o=>hit([o.x,o.x,o.z,o.z],.5)),...h.doors.filter(o=>o.wing).map(o=>cells.some(([X,Z])=>Math.hypot(X-o.x,Z-o.z)<1.3)),...pts.map(l=>hit([l.x,l.x,l.z,l.z],1.5))]}
    const before=reach(),open=r=>reach(r).every((v,i)=>v||!before[i]);
    const rugs=[];
    let room=rooms[0];
    // can something len x dep x tall stand against wall W at a? It must leave doors, loot, every box and the way through free
    function fits(W,a,len,dep,tall){const r=span(W,a,len,dep),q=room.r;
      if(r[0]<q[0]-.01||r[1]>q[1]+.01||r[2]<q[2]-.01||r[3]>q[3]+.01)return null;
      if(doorZones.some(q=>over(r,q)))return null;if(things().some(o=>over(r,rectOf(o),.06)))return null;
      if(boxes.some(q=>q.fr&&Math.abs(q.x-r[0])<4&&Math.abs(q.z-r[2])<4&&over(r,[q.x+Math.sin(q.fr.ry)*.5-.3,q.x+Math.sin(q.fr.ry)*.5+.3,q.z+Math.cos(q.fr.ry)*.5-.3,q.z+Math.cos(q.fr.ry)*.5+.3])))return null;      // a cabinet door has to open

      if(ring.some(q=>over(r,q,.5))||pts.some(l=>ptD(l.x,l.z,r)<.45))return null;
      if(tall>.9&&W.ops.some(o=>o.k==='w'&&Math.abs(o.c-a)<(o.w+len)/2+.1))return null;if(tall>1.2&&over(r,radio))return null;return open(r)?r:null}
    function place(len,dep,tall,build){const spots=[];for(const W of room.walls)for(let a=W.a0+len/2+.03;a<=W.a1-len/2-.02;a+=.2)spots.push([R(),W,a]);
      for(const[,W,a]of spots.sort((p,q)=>p[0]-q[0])){const r=fits(W,a,len,dep,tall);if(!r)continue;const[X,Z]=P(W,a,dep/2);b.M=mat4(X,0,Z,1,1,1,turn(W));build(len,dep);b.M=null;solidBox((r[0]+r[1])/2,(r[2]+r[3])/2,r[1]-r[0],r[3]-r[2],0,tall);lived.push({in:n,r,tall,len,dep,room:room.k});return{W,a,X,Z}}return null}
    // ---- the furniture. Built facing +z, the back at -dep/2 ----
    const cloth=pick(['#6b4038','#44574f','#5a5346','#3f5266','#735f3a','#5b4660']),wood='#5f422b';
    const sofa=(len,sheet)=>place(len,.8,.85,(l,dp)=>{const c=sheet?'#b9b6a8':cloth;b.box(0,F+.24,0,l,.26,dp,tint(c,.8));b.bev(0,F+.5,-dp/2+.13,l,.52,.24,c);for(const s of[-1,1])b.bev(s*(l/2-.09),F+.42,0,.18,.3,dp,c);
      const k=len>1.4?2:1;for(let i=0;i<k;i++)b.bev((i-(k-1)/2)*(l-.4)/k,F+.42,.08,(l-.44)/k,.14,dp-.24,tint(c,1.12));for(const s of[-1,1])for(const t of[-1,1])b.box(s*(l/2-.08),F+.05,t*(dp/2-.08),.07,.1,.07,wood);
      if(sheet){b.box(0,F+.78,-dp/2+.13,l+.04,.03,.3,'#c9c6ba');b.box(.15*l,F+.45,dp/2+.005,.5,.4,.02,'#c2bfb2',0,0,.12)}else if(R()<.6)b.bev(-l/2+.34,F+.58,-.08,.3,.28,.12,'#a58846',.25,-.2)});
    const armchair=()=>sofa(.85);
    const tv=()=>place(1.1,.48,1.02,()=>{b.box(0,F+.23,0,1.1,.4,.44,'#4d3a2b');b.box(0,F+.445,0,1.14,.03,.48,'#6b4f33');b.box(0,F+.22,.223,1,.3,.008,'#2b1f16');b.box(0,F+.22,.226,1,.02,.012,'#6b4f33');b.box(-.2,F+.29,.23,.34,.07,.012,'#3a3c3c');b.box(.24,F+.11,.23,.3,.1,.012,'#8a8778');
      b.box(0,F+.65,-.02,.62,.38,.34,'#2c2f30');b.box(-.05,F+.65,.155,.46,.3,.008,'#162226');b.box(.25,F+.72,.16,.05,.05,.012,'#8d9490');b.box(.25,F+.63,.16,.05,.05,.012,'#8d9490');b.box(-.14,F+.7,.161,.012,.17,.004,'#8fa6ad',0,0,.8);for(const s of[-1,1])b.box(s*.11,F+.98,-.06,.012,.3,.012,'#9aa0a0',0,0,-s*.55)});
    const lamp=()=>place(.42,.42,1.65,()=>{b.cyl(0,F+.02,0,.16,.18,.04,'#3a3c3c',10);b.cyl(0,F+.72,0,.018,.018,1.4,'#6d6a63',6);b.cyl(0,F+1.42,0,.11,.2,.24,pick(['#cbbd96','#a8845a','#8a9c86']),10)});
    const plant=()=>place(.46,.46,.95,()=>{b.cyl(0,F+.17,0,.18,.13,.34,'#8a4a34',10);b.cyl(0,F+.345,0,.17,.17,.02,'#3b2c20',10);for(let i=0;i<7;i++){const a=i*2.4,l=.25+hash(i,n)*.3;b.box(Math.sin(a)*.07,F+.34+l/2,Math.cos(a)*.07,.018,l,.018,'#6a5a34',0,Math.cos(a)*.45,-Math.sin(a)*.45);b.box(Math.sin(a)*(.07+l*.2),F+.3+l*.9,Math.cos(a)*(.07+l*.2),.1,.01,.06,'#8a7038',a,.5)}});
    const kidBed=()=>place(1.75,.8,.75,()=>{b.box(0,F+.22,0,1.75,.16,.8,'#8d6a45');for(const s of[-1,1])b.box(s*.84,F+.36,0,.07,.72,.8,'#8d6a45');b.box(0,F+.36,0,1.6,.14,.72,'#d6d2c2');b.bev(-.55,F+.48,0,.38,.1,.5,'#eceae0');b.box(.2,F+.45,.01,1.15,.06,.76,'#4f7a8c');for(let i=0;i<4;i++)b.box(-.2+i*.27,F+.483,.01,.11,.006,.76,'#c9a94a');
      // a teddy left on the pillow
      b.ball(-.28,F+.53,.1,.09,'#8a6038',1.1);b.ball(-.28,F+.67,.1,.065,'#8a6038');for(const s of[-1,1]){b.ball(-.28,F+.73,.1+s*.05,.028,'#6f4a2a');b.ball(-.2,F+.5,.1+s*.07,.035,'#8a6038')}b.ball(-.22,F+.66,.1,.028,'#b89870')});
    const pram=()=>place(.9,.55,1,()=>{for(const s of[-1,1])for(const t of[-1,1])b.cyl(s*.3,F+.11,t*.22,.11,.11,.04,'#222425',10,1,Q);for(const t of[-1,1])b.box(0,F+.3,t*.2,.66,.03,.03,'#8d9490');b.bev(-.03,F+.52,0,.7,.3,.48,'#3f4d66');b.bev(-.24,F+.74,0,.3,.24,.46,'#33405a',0,0,.3);b.box(.43,F+.7,0,.03,.44,.03,'#8d9490',0,0,-.6);b.box(.54,F+.88,0,.04,.04,.46,'#2c2f30')});
    const mattress=()=>place(1.9,.85,.4,()=>{b.bev(0,F+.08,0,1.88,.16,.82,'#a59c84');b.box(.2,F+.17,.03,1.25,.05,.86,pick(['#5a6248','#6d5040','#44574f']),.05);b.box(.72,F+.2,-.05,.4,.08,.6,'#5a6248',-.3);b.bev(-.72,F+.2,0,.36,.12,.5,'#c9c3ae',.15)});
    const toppled=()=>place(1,.9,.5,()=>{const c='#6d4c30';b.M.multiply(mat4(.05,F+.25,-.05,1,1,1,R()-.5,0,Q));b.box(0,0,0,.44,.05,.42,c);b.box(.02,.25,-.19,.44,.5,.04,c);for(const s of[-1,1])for(const t of[-1,1])b.box(s*.18,-.22,t*.17,.04,.44,.04,c)});
    const suitcase=()=>place(1,.9,.4,()=>{const c=pick(['#6b3f2f','#3f5266','#4d5438']);b.box(0,F+.07,.1,.78,.13,.48,c);b.box(0,F+.14,.1,.7,.012,.4,'#2b2420');b.box(0,F+.19,-.2,.78,.04,.48,c,0,1.25);b.box(-.14,F+.16,.12,.36,.05,.3,'#8fa0a8',.2);b.box(.18,F+.165,.08,.3,.05,.28,'#a8584a',-.3);b.box(.3,F+.14,.34,.16,.03,.44,'#5b6a80',.5,.15);b.box(-.42,F+.02,.34,.34,.02,.24,'#c9c6ba',.9)});
    const toys=()=>place(1.3,.95,.4,()=>{b.box(0,F+.012,0,1.25,.012,.9,'#4a6a80');for(let i=0;i<7;i++){const X=(hash(i,n)-.5)*.9,Z=(hash(n,i)-.5)*.6;b.box(X,F+.06,Z,.09,.09,.09,['#c5332a','#d9a93a','#3f7a4a','#3f5a96'][i%4],hash(i,i+n)*3)}
      // a wooden train
      for(let i=0;i<3;i++){b.box(-.2+i*.2,F+.08,.22,.16,.08,.1,i?'#3f5a96':'#c5332a');for(const s of[-1,1])for(const t of[-1,1])b.cyl(-.2+i*.2+s*.05,F+.045,.22+t*.06,.03,.03,.02,'#2a2b2c',8,1,Q)}b.cyl(-.22,F+.15,.22,.02,.025,.07,'#2a2b2c',8);b.ball(.4,F+.11,-.2,.1,'#c5552f')});
    const cot=()=>place(1.9,.75,.5,()=>{for(const s of[-1,1]){b.box(0,F+.28,s*.33,1.85,.05,.05,'#4b5240');for(const e of[-1,0,1])b.box(e*.85,F+.15,s*.33,.04,.32,.04,'#4b5240')}b.box(0,F+.29,0,1.8,.03,.64,'#59614b');b.box(.25,F+.33,0,1.1,.06,.7,'#6d7254',.04)});
    const piano=()=>place(1.45,.62,1.18,()=>{const c='#2e211a';b.box(0,F+.55,-.12,1.45,1.04,.34,c);b.box(0,F+1.09,-.12,1.5,.05,.38,'#463226');b.box(0,F+.72,.12,1.36,.07,.24,c);b.box(0,F+.765,.14,1.26,.02,.15,'#d9d4c2');for(let i=0;i<20;i++)if(i%7!==2&&i%7!==6)b.box(-.6+i*.062,F+.78,.11,.03,.018,.09,'#17181a');for(const s of[-1,1])b.box(s*.66,F+.34,.18,.08,.68,.1,c);b.box(0,F+.99,.08,.6,.015,.05,'#463226');b.box(-.08,F+.93,.063,.22,.16,.006,'#d9d2bc',0,-.15,.06);b.box(.15,F+.92,.062,.2,.15,.006,'#c9c3ae',0,-.15,-.1)});
    const rocker=()=>place(.8,.9,1.05,()=>{const c='#7a5a3c';for(const s of[-1,1]){for(let i=-2;i<=2;i++)b.box(s*.24,F+.025+i*i*.014,i*.16,.05,.04,.18,c,0,-i*.17);for(const t of[-.17,.2])b.box(s*.23,F+.27,t,.04,.46,.04,c);b.box(s*.23,F+.76,-.27,.045,.6,.045,c,0,-.2);b.box(s*.27,F+.68,.02,.06,.035,.5,c)}b.box(0,F+.48,0,.52,.05,.46,c);for(let i=0;i<3;i++)b.box(0,F+.65+i*.14,-.25-i*.028,.46,.07,.03,c,0,-.2);b.box(.04,F+.52,0,.44,.04,.38,'#8a4a42',.15)});
    const desk=()=>place(1.5,1.25,1.15,()=>{b.box(0,F+.74,-.25,1.4,.05,.7,'#6d5a44');for(const s of[-1,1])for(const t of[-.55,.05])b.box(s*.64,F+.36,t,.05,.72,.05,'#3a3c3c');b.box(-.25,F+1.01,-.42,.48,.34,.05,'#26292b');b.box(-.25,F+1.01,-.392,.42,.28,.006,'#121a1d');b.box(-.25,F+.81,-.42,.06,.1,.05,'#26292b');b.box(-.25,F+.773,-.14,.44,.018,.15,'#8f918a');b.box(.4,F+.81,-.28,.2,.08,.18,'#26292b');b.box(.4,F+.87,-.28,.24,.05,.05,'#26292b',.5);for(let i=0;i<3;i++)b.box(.14+i*.05,F+.772+i*.004,-.04-i*.03,.2,.004,.27,'#d9d4c2',i*.5-.4);
      b.box(.15,F+.46,.34,.46,.06,.44,'#3f5266',.35);b.box(.22,F+.76,.53,.44,.5,.05,'#3f5266',.35);b.cyl(.15,F+.24,.34,.03,.03,.42,'#6a6f70',7);for(let i=0;i<4;i++)b.box(.15,F+.05,.34,.5,.03,.05,'#26292b',i*Q/2)});
    const seats=()=>place(1.9,.6,.9,()=>{b.box(0,F+.34,0,1.85,.05,.05,'#6a6f70');for(const s of[-1,1])b.box(s*.85,F+.17,0,.05,.34,.4,'#6a6f70');for(let i=0;i<3;i++){const X=-.62+i*.62;if(i===2&&n%2){b.box(X,F+.37,0,.06,.03,.06,'#6a6f70');continue}b.box(X,F+.41,.02,.5,.06,.48,'#55707f');b.box(X,F+.68,-.22,.5,.44,.05,'#55707f',0,-.1)}});
    const counter=()=>place(1.9,.7,1.25,()=>{b.box(0,F+.47,0,1.9,.94,.6,'#6b5a46');b.box(0,F+.96,.02,1.98,.05,.68,'#a59b86');for(let i=-2;i<=2;i++)b.box(i*.38,F+.47,.304,.02,.88,.008,'#4d3f30');b.box(-.5,F+1.06,0,.36,.15,.34,'#3a3f40');b.box(-.5,F+1.19,-.08,.3,.12,.1,'#3a3f40',0,-.35);b.box(-.5,F+1.22,-.04,.2,.06,.012,'#1c2a22',0,-.35);for(let i=0;i<9;i++)b.box(-.6+(i%3)*.08,F+1.14,.02+(i/3|0)*.05,.05,.014,.03,'#c9c6ba');b.box(-.5,F+1.01,.24,.34,.02,.2,'#26292b');b.box(.4,F+.99,.1,.3,.006,.22,'#c9c3ae',.4)});
    const baskets=()=>place(.6,.45,.6,()=>{const c=['#a8382a','#3e7a8c'][n%2];for(let i=0;i<4;i++){const y=F+.05+i*.1;b.box(0,y,0,.4,.02,.3,c);for(const s of[-1,1]){b.box(s*.22,y+.09,0,.025,.14,.34,c,0,0,-s*.14);b.box(0,y+.09,s*.17,.46,.14,.025,c,0,s*.14)}}});
    const wetSign=()=>place(.8,.8,.62,()=>{for(const s of[-1,1]){b.box(0,F+.3,s*.09,.32,.62,.02,'#d9b23a',0,-s*.28);b.box(0,F+.36,s*.09+s*.012,.16,.16,.004,'#2a2b2c',0,-s*.28,Q/2)}});
    // something to sit round, set down at a spot of its own rather than against a wall
    const clear=r=>rooms.some(({r:q})=>r[0]>=q[0]&&r[1]<=q[1]&&r[2]>=q[2]&&r[3]<=q[3])&&!doorZones.some(q=>over(r,q))&&!things().some(o=>over(r,rectOf(o),.05))&&!ring.some(q=>over(r,q,.4))&&!pts.some(l=>ptD(l.x,l.z,r)<.45)&&open(r);
    const free1=(X,Z,lx,lz,tall,build,ry=0)=>{const r=[X-lx/2,X+lx/2,Z-lz/2,Z+lz/2];if(!clear(r))return false;b.M=mat4(X,0,Z,1,1,1,ry);build();b.M=null;solidBox(X,Z,lx,lz,0,tall);lived.push({in:n,r,tall});return true};
    const chair=(X,Z,ry)=>free1(X,Z,.46,.46,.95,()=>{const c='#6d4c30';b.box(0,F+.46,0,.42,.05,.42,c);for(const s of[-1,1]){for(const t of[-1,1])b.box(s*.17,F+.23,t*.17,.04,.46,.04,c);b.box(s*.18,F+.71,-.19,.04,.5,.04,c)}for(const y of[.72,.88])b.box(0,F+y,-.19,.4,.08,.03,c)},ry);
    // a low table in front of a sofa
    const coffee=p=>{if(!p)return;const{W,a}=p,[X,Z]=P(W,a,1.5);free1(X,Z,W.hor?.9:.5,W.hor?.5:.9,.45,()=>{b.box(0,F+.38,0,.9,.05,.5,'#6b4f33');for(const s of[-1,1])for(const t of[-1,1])b.box(s*.39,F+.18,t*.19,.05,.36,.05,'#4d3a2b');b.box(-.18,F+.41,.04,.26,.008,.34,'#c9c3ae',.3);b.box(.22,F+.41,-.05,.17,.012,.05,'#26292b',-.6)},turn(W))};
    const dining=()=>{const t=h.home?.table;if(!t)return;let k=0;for(const[dx,dz]of[[0,-.92],[0,.92],[.92,0],[-.92,0]])if(k<2&&chair(t.x+dx,t.z+dz,Math.atan2(-dx,-dz)))k++};
    // shop, diner and police things
    const till=()=>place(1.9,.6,1.25,()=>{b.box(0,F+.47,0,1.9,.94,.5,'#6b5a46');b.box(0,F+.96,.02,1.98,.05,.58,'#a59b86');for(let i=-2;i<=2;i++)b.box(i*.38,F+.47,.254,.02,.88,.008,'#4d3f30');b.box(-.5,F+1.06,0,.36,.15,.34,'#3a3f40');b.box(-.5,F+1.19,-.08,.3,.12,.1,'#3a3f40',0,-.35);b.box(-.5,F+1.22,-.04,.2,.06,.012,'#1c2a22',0,-.35);for(let i=0;i<9;i++)b.box(-.6+(i%3)*.08,F+1.14,.02+(i/3|0)*.05,.05,.014,.03,'#c9c6ba');b.box(.4,F+.99,.1,.3,.006,.22,'#c9c3ae',.4)});
    const bin=()=>place(.5,.5,.8,()=>{b.cyl(0,F+.36,0,.21,.18,.72,'#5b6064',12);b.cyl(0,F+.74,0,.23,.23,.04,'#474d4c',12)});
    const mop=()=>place(.5,.45,.6,()=>{b.cyl(-.04,F+.15,0,.17,.14,.3,'#c2a352',10);b.cyl(-.04,F+.3,0,.16,.16,.012,'#4d6a74',10);b.cyl(.1,F+.7,-.06,.014,.014,1.35,'#8d6a45',6,1,.08,-.16);b.ball(.2,F+.08,0,.08,'#a9a493',.6)});
    const pallets=()=>place(1.1,.8,.5,()=>{for(let k=0;k<3;k++){for(let i=-2;i<=2;i++)b.box(i*.22,F+.03+k*.13,0,.16,.025,.78,tint('#8d7150',.85+hash(i,k)*.3));for(const s of[-1,0,1])b.box(0,F+.09+k*.13,s*.33,1.08,.09,.1,'#6b5239')}});
    const booth=()=>place(1.5,1.05,.9,()=>{for(const s of[-1,1]){b.box(s*.55,F+.22,0,.38,.44,1,'#6d2a24');b.bev(s*.69,F+.66,0,.12,.52,1,'#8a352c')}b.box(0,F+.72,0,.56,.05,.9,'#c9ccc4');b.cyl(0,F+.36,0,.05,.12,.7,'#6a6f70',8);b.box(.06,F+.755,.2,.22,.008,.22,'#e8e4d4',.4);b.cyl(-.1,F+.78,-.2,.04,.032,.06,'#e6e1d0',9)});
    const dcounter=()=>place(2.4,.62,1.15,()=>{b.box(0,F+.5,0,2.4,1,.5,'#3e7a8c');b.box(0,F+1.03,.03,2.48,.06,.6,'#d6d3c8');b.box(0,F+.16,.26,2.4,.05,.02,'#c9ccc4');b.box(-.8,F+1.14,0,.36,.16,.3,'#3a3f40');for(let i=0;i<3;i++)b.cyl(.2+i*.3,F+1.1,.1,.045,.035,.08,'#e6e1d0',9);b.cyl(.85,F+1.17,-.08,.09,.09,.22,'#9fb6bc',10)});
    const desk2=()=>desk(),bench=()=>seats();
    // ---- which kind of home this was ----
    const kind=h.shop?'shop':h.loot==='med'||h.loot==='mil'?'work':['living','family','camp','packing','living','family'][(n*7+3)%6];
    const SETS={
      living:kind==='family'?[()=>coffee(sofa(1.7)),tv,rocker,plant,pram,lamp]:kind==='camp'?[mattress,()=>coffee(sofa(1.5)),toppled,suitcase,rocker,plant]:kind==='packing'?[()=>sofa(1.9,true),suitcase,toppled,piano,lamp,plant]:[()=>coffee(sofa(1.9)),tv,armchair,piano,lamp,plant],
      bedroom:kind==='family'?[kidBed,toys,plant]:kind==='camp'?[mattress,cot,suitcase]:kind==='packing'?[suitcase,suitcase,lamp]:[lamp,plant,armchair],
      kitchen:[bin,kind==='camp'?toppled:null],bath:[bin],
      shop:[till,baskets,wetSign,toppled],store:[pallets,pallets,mop,bin],
      diner:[dcounter,booth,booth,booth,booth,plant],dkitchen:[bin,mop],pantry:[],
      waiting:[seats,seats,desk,plant,toppled],exam:[desk,plant],stores:[pallets,bin],
      office:[desk,desk,seats,plant,toppled],cells:[bin]};
    for(const q of rooms){room=q;for(const fn of SETS[q.k]||[])fn?.()}
    room=rooms[0];dining();
    // ---- rugs lie flat, walked over ----
    const flat=(X,Z,Y,lx,lz,col,ry=0)=>b.box(X,Y,Z,lx,.008,lz,col,ry);
    for(const q of rooms)if(q.k==='living'||q.k==='bedroom'){const main=pick(['#7a3b32','#3f5560','#6d6038','#5a4660']),[x0,x1,z0,z1]=q.r,lx=Math.min(3,(x1-x0)*.6),lz=Math.min(2.4,(z1-z0)*.6),X=q.x,Z=q.z;flat(X,Z,.141,lx,lz,main);flat(X,Z,.146,lx-.3,lz-.3,'#b9a884');flat(X,Z,.151,lx-.46,lz-.46,tint(main,1.15));flat(X,Z,.156,lx*.22,lz*.22,'#8a7a5a',Math.PI/4)}
    // a mat inside each door
    for(const o of outer)if(o.k==='d')flat(o.x+(o.hor?0:Math.sign(x-o.x)*.5),o.z+(o.hor?Math.sign(z-o.z)*.5:0),.15,o.hor?1:.6,o.hor?.6:1,'#5b5436');
    for(const q of rooms)if(q.k==='bath')flat(q.x,q.z,.146,.8,.5,'#7f8c86',.1)
    // ---- things on the walls ----
    // free stretch of wall for something wide hung with its top below 2.6
    const used=[];
    const free=(W,a,wide,y)=>{if(a<W.a0+wide/2+.15||a>W.a1-wide/2-.15)return false;if(W.ops.some(o=>Math.abs(o.c-a)<(o.w+wide)/2+.18))return false;if(used.some(u=>u[0]===W&&Math.abs(u[1]-a)<(u[2]+wide)/2+.12))return false;
      const r=span(W,a,wide,.4);if(near(r).some(o=>!o.off&&o.y1>y-.35&&o.y0<2.3&&!o.wall&&over(rectOf(o),r)))return false;if(y<1.9&&over(r,radio))return false;return true};
    const hang=(wide,y,build,into)=>{const spots=[];for(const W of into||walls)for(let a=W.a0;a<=W.a1;a+=.25)spots.push([R(),W,a]);for(const[,W,a]of spots.sort((p,q)=>p[0]-q[0])){if(!free(W,a,wide,y))continue;used.push([W,a,wide]);const[X,Z]=P(W,a,.012);b.M=mat4(X,y,Z,1,1,1,turn(W));build(W,a,X,Z);b.M=null;return true}return false};
    const picture=()=>{const wd=.38+R()*.34,ht=.3+R()*.28,kind=R()*3|0;hang(wd,1.6+R()*.25,()=>{const tilt=R()<.35?(R()-.5)*.35:0;b.M.multiply(mat4(0,0,0,1,1,1,0,0,tilt));b.box(0,0,.004,wd,ht,.02,wood);b.box(0,0,.016,wd-.07,ht-.07,.006,'#d9d2bc');
      if(kind===0){b.box(0,-ht*.18,.02,wd-.13,ht*.28,.002,'#5d6b44');b.box(0,ht*.12,.02,wd-.13,ht*.3,.002,'#8fa6b4');b.box(wd*.18,ht*.16,.022,.06,.06,.002,'#e0c050')}
      else if(kind===1){const k=2+(R()*2|0);for(let i=0;i<k;i++){const X=(i-(k-1)/2)*wd*.2,s=i===k-1&&k>2?.72:1;b.box(X,-ht*.17,.02,wd*.15,ht*.3*s,.002,['#3f5266','#7a3b32','#44574f','#5b4660'][(i+n)%4]);b.box(X,-ht*.17+ht*.23*s,.022,wd*.085,wd*.095,.002,'#c49a7a')}}
      else{b.box(-wd*.12,0,.02,wd*.3,ht*.45,.002,'#8a4a34');b.box(wd*.15,-ht*.08,.022,wd*.28,ht*.3,.002,'#3f5560')}})};
    const clock=()=>hang(.4,2.25,()=>{b.cyl(0,0,.015,.19,.19,.03,'#3a2f26',16,1,Q);b.cyl(0,0,.031,.16,.16,.008,'#e6e1d0',16,1,Q);b.box(-.03,.03,.04,.1,.016,.004,'#1c1e20',0,0,-.8);b.box(.02,.055,.044,.012,.12,.004,'#1c1e20',0,0,-.3);for(let i=0;i<4;i++)b.box(Math.sin(i*Q)*.13,Math.cos(i*Q)*.13,.037,.016,.016,.004,'#1c1e20')});
    const calendar=()=>hang(.4,1.6,()=>{b.box(0,0,.006,.36,.5,.008,'#e6e1d0');b.box(0,.17,.012,.32,.12,.004,'#a8443a');for(let r=0;r<4;r++)for(let c=0;c<6;c++){const X=-.13+c*.052,Y=.05-r*.07;b.box(X,Y,.012,.032,.044,.002,'#c2bdac');if(r*6+c<15){b.box(X,Y,.015,.046,.008,.002,'#7a2a22',0,0,.7);b.box(X,Y,.016,.046,.008,.002,'#7a2a22',0,0,-.7)}}});
    const drawing=()=>hang(.36,1.35+R()*.2,()=>{b.box(0,0,.006,.34,.26,.006,'#e8e4d4');for(let i=0;i<3;i++){const X=-.09+i*.09,s=i===1?.7:1;b.box(X,-.02,.012,.012,.09*s,.002,'#31456a');b.box(X,.045*s,.012,.04,.04,.002,'#31456a');b.box(X,-.01,.012,.07*s,.01,.002,'#31456a')}b.box(.11,.08,.012,.05,.05,.002,'#d9a93a');b.box(0,-.095,.012,.3,.018,.002,'#5f8a3a');b.box(0,.14,.013,.07,.03,.004,'#b9ae8a')});
    const tally=()=>hang(.7,1.45,()=>{for(let i=0;i<4;i++){const X=-.27+i*.17;for(let k=0;k<(i<3?4:2);k++)b.box(X+k*.026,0,.004,.009,.16,.003,'#2a2522',0,0,(hash(i,k)-.5)*.15);if(i<3)b.box(X+.04,0,.006,.14,.009,.003,'#2a2522',0,0,.55)}});
    const mirror=()=>hang(.5,1.55,()=>{b.box(0,0,.008,.46,.74,.018,'#6b4f33');b.box(0,0,.02,.38,.66,.004,'#7f969c');b.box(-.06,.1,.024,.02,.4,.002,'#b9cbd0',0,0,-.6);b.box(.04,-.08,.024,.008,.3,.002,'#b9cbd0',0,0,-.6)});
    const poster=into=>hang(.6,1.75,()=>{b.box(0,0,.006,.52,.7,.008,pick(['#c9a64c','#a8443a','#3e7a8c','#d9d2c0']));b.box(0,.22,.012,.4,.1,.002,'#2a2b2c');b.box(0,-.05,.012,.3,.24,.002,'#e6e1d3');b.box(0,-.27,.012,.38,.04,.002,'#2a2b2c')},into);
    const towel=into=>hang(.55,1.45,()=>{b.box(0,.22,.04,.55,.025,.025,'#8d9490');b.box(0,0,.045,.4,.44,.025,pick(['#7f9aa0','#b9a884','#a8584a']))},into);
    for(const q of rooms){const at2=q.walls,k=q.k;
      if(k==='living'){clock();picture();picture();if(kind==='family'){drawing();drawing()}else if(kind==='camp'){tally();tally()}else picture()}
      else if(k==='bedroom'){mirror();if(kind==='family')drawing()}
      else if(k==='kitchen'){hang(.4,1.6,()=>{b.box(0,0,.006,.36,.5,.008,'#e6e1d0');b.box(0,.17,.012,.32,.12,.004,'#a8443a');for(let r=0;r<4;r++)for(let c=0;c<6;c++)b.box(-.13+c*.052,.05-r*.07,.012,.032,.044,.002,'#c2bdac')},at2)}
      else if(k==='bath')towel(at2);
      else if(k==='shop'||k==='diner'){poster(at2);poster(at2);poster(at2);clock()}
      else if(k==='waiting'||k==='office'){poster(at2);clock();calendar()}}
    // curtains, drawn back or hanging by one end. The rod sits above the window
    if(kind!=='work'){const cc=pick(['#8a6a52','#5d7070','#8c8058','#704a4a','#c2bca8']);for(const W of walls)for(const o of W.ops)if(o.k==='w'){const[X,Z]=P(W,o.c,.07);b.M=mat4(X,0,Z,1,1,1,turn(W));b.box(0,2.38,0,o.w+.5,.03,.03,'#3a3c3c');
        const fallen=hash(o.c+x,n)<.18;for(const s of[-1,1]){if(fallen&&s>0){b.box(o.w*.28,2.05,.005,o.w*.52,.26,.02,tint(cc,.85),0,0,-.5);continue}const wd=h.shop?.16:.24+hash(s+n,o.c)*.14;for(let i=0;i<4;i++)b.box(s*(o.w/2+.12-wd*(i+.5)/4),1.68,(i%2)*.022,wd/4+.004,1.36,.022,tint(cc,i%2?.86:1));b.box(s*(o.w/2+.12-wd/2),1.3,.035,wd+.02,.05,.02,tint(cc,.6))}b.M=null}}
    // ---- rubbish on the floor: paper, broken glass, a dead leaf. Nothing anyone would pick up ----
    const blocked=(X,Z)=>things().some(o=>ptD(X,Z,rectOf(o))<.1);
    for(let i=0;i<15;i++){const X=lerp(IN[0]+.1,IN[1]-.1,R()),Z=lerp(IN[2]+.1,IN[3]-.1,R()),p=R(),a=R()*3;if(blocked(X,Z))continue;if(p<.4)flat(X,Z,.163,.2,.27,pick(['#a9a391','#8f8a78']),a);else if(p<.7)flat(X,Z,.163,.04+R()*.06,.03+R()*.05,'#9fb6bc',a);else flat(X,Z,.163,.09,.06,pick(['#7c6431','#8a5a2c','#5e5a30']),a)}
    if(kind==='camp'){const W=rooms[0].walls[0];for(let i=0;i<5;i++){const[X,Z]=P(W,(W.a0+W.a1)/2-1+hash(i,n)*2,.15+hash(n,i)*.2);if(blocked(X,Z))continue;b.cyl(X,.17,Z,.03,.032,.04+hash(i,i)*.07,'#d9d2bc',7);b.cyl(X,.138,Z,.06,.065,.008,'#cfc6a8',8)}}
    // ---- a radio that works, in many living rooms. Placed last, so nothing else moved when it was added. Off until somebody turns it on ----
    {const q=rooms.find(q=>['living','diner','waiting','shop'].includes(q.k));if(q&&hash(n,771)<(q.k==='shop'?.35:.85)){room=q;const small=q.k!=='living'||hash(n,772)<.5,c=['#8f2f22','#3e7a8c','#c9b98a','#4d5a3c'][n%4],w1='#6a4226',H=small?.74:.66;
      const table=()=>place(.5,.36,.9,()=>{b.box(0,F+.6,0,.48,.035,.34,'#7a5a3c');b.box(0,F+.22,0,.42,.025,.28,'#6b4f33');for(const s of[-1,1])for(const t of[-1,1])b.box(s*.2,F+.3,t*.13,.035,.6,.035,'#5f422b');b.box(.05,F+.25,0,.22,.04,.17,'#7a3b32',.2);b.box(.03,F+.285,0,.2,.03,.16,'#44574f',-.15);
          b.bev(0,F+.725,0,.34,.2,.12,c);b.box(-.08,F+.72,.0605,.13,.14,.006,'#2a2522');for(let i=0;i<5;i++)b.box(-.08,F+.672+i*.024,.065,.12,.007,.004,'#b9b2a0');b.box(.075,F+.755,.0605,.14,.06,.006,'#4a3a22');for(const s of[.04,.11])b.cyl(s,F+.685,.066,.018,.018,.016,'#d9d2c0',10,1,Q);b.box(0,F+.85,0,.22,.014,.02,'#8d9490');for(const s of[-1,1])b.box(s*.11,F+.835,0,.014,.04,.02,'#8d9490');b.cyl(.14,F+.93,-.03,.004,.005,.3,'#aab0b0',6,1,0,-.25)}),p=small?table():place(.68,.38,.95,()=>{b.box(0,F+.03,0,.6,.06,.28,tint(w1,.6));b.bev(0,F+.46,0,.64,.82,.32,w1);b.box(0,F+.885,0,.68,.03,.36,tint(w1,1.2));b.box(0,F+.3,.162,.5,.42,.008,'#8d7a52');for(let i=-2;i<=2;i++)b.box(i*.095,F+.3,.17,.025,.42,.014,tint(w1,.8));b.box(0,F+.52,.168,.54,.025,.014,tint(w1,1.25));b.box(0,F+.72,.163,.4,.12,.01,'#2b2118');b.box(0,F+.72,.169,.34,.075,.004,'#4a3a22');for(const s of[-.18,0,.18])b.cyl(s,F+.595,.175,.024,.024,.03,'#d2c29a',10,1,Q)});
      if(p){const ry=turn(p.W),s=Math.sin(ry),k=Math.cos(ry),at=(u,v)=>[p.X+k*u+s*v,p.Z-s*u+k*v],[dx,dz]=small?at(.075,.066):at(0,.174),[fx,fz]=at(0,.34);radioSpots.push({x:p.X,z:p.Z,y:F+H,ry,t:small?1:0,dx,dy:F+(small?.755:.72),dz,fx,fz})}}}
    if(!b.p.length)return;const m=packMesh(b,false);m.cx=x;m.cz=z;plants.rooms.push(m);scene.add(m)}
  dwellings.forEach((h,n)=>{if(!h.empty)inside(h,n)});

  // ================= outdoors =================
  const yardKeep=[...dwellings.map(h=>{const v=OUT[h.face];return[h.x-h.w/2-.6+Math.min(0,v[0])*2.4,h.x+h.w/2+.6+Math.max(0,v[0])*2.4,h.z-h.d/2-.6+Math.min(0,v[1])*2.4,h.z+h.d/2+.6+Math.max(0,v[1])*2.4]}),
    ...dwellings.flatMap(h=>(h.wings||[]).map(w=>[w[0]-.6,w[1]+.6,w[2]-.6,w[3]+.6])),
    // beside every home and out to the road in front of that: where a driveway or a garage may go (yards.js)
    ...dwellings.filter(h=>h.home&&!h.shop&&!h.loot&&!h.empty).flatMap(h=>{const v=OUT[h.face],ns=!!v[1],L=ns?h.w:h.d,D=ns?h.d:h.w;
      return[-1,1].map(e=>{const P=(a,o)=>[h.x+(ns?a:v[0]*(D/2+o)),h.z+(ns?v[1]*(D/2+o):a)],[x0,z0]=P(e*(L/2+.3),-8.4),[x1,z1]=P(e*(L/2+4.2),13);return[Math.min(x0,x1),Math.max(x0,x1),Math.min(z0,z1),Math.max(z0,z1)]})}),
    [-46,-3,175,204],[199,231,79,111],[-236,-204,114,146],[104,136,-256,-224],          // the trading post and the bandit camps
    ...dwellings.filter(h=>!h.empty).map(h=>{const back={n:'s',s:'n',e:'w',w:'e'}[h.face],v=OUT[back],c=h.ops.find(o=>o.side===back&&o.k==='d')?.c||0,X=h.x+(v[0]?v[0]*(h.w/2+1.4):c),Z=h.z+(v[1]?v[1]*(h.d/2+1.4):c);return[X-1.4,X+1.4,Z-1.4,Z+1.4]})];
  // is this patch of ground free? Clear of walls, trees, cars, roads, doors and everything that can be searched
  function open(r,gap=.9){const X=(r[0]+r[1])/2,Z=(r[2]+r[3])/2,rad=Math.hypot(r[1]-r[0],r[3]-r[2])/2;
    if(Math.max(Math.abs(X),Math.abs(Z))>HALF-14||deepWater(X,Z)||lakeD(X,Z)<1.5)return false;if(yardKeep.some(q=>over(r,q)))return false;
    if(near(r).some(o=>over(r,rectOf(o),o.y0>2?0:gap)))return false;
    for(let i=0;i<=2;i++)for(let j=0;j<=2;j++){const px=lerp(r[0],r[1],i/2),pz=lerp(r[2],r[3],j/2),q=roadAt(px,pz);if((q&&q.d<q.hw+2)||roadD(px,pz)<6.3||Math.abs(height(px,pz)-height(X,Z))>.14)return false}
    return!(loot.some(l=>ptD(l.x,l.z,r)<1)||boxes.some(q=>ptD(q.x,q.z,r)<1.5)||pumps.some(q=>ptD(q.x,q.z,r)<1.6)||carSpots.some(q=>ptD(q.x,q.z,r)<4))}
  // set something down turned by ry (quarter turns), lx wide and lz deep. solids: [x,z,lx,lz,h] in its own frame
  function set(name,X,Z,ry,lx,lz,build,solids=[],gap){const s=Math.abs(Math.sin(ry))>.5,W=s?lz:lx,D=s?lx:lz,r=[X-W/2,X+W/2,Z-D/2,Z+D/2];if(!open(r,gap))return false;
    const kind={washing:'y',swing:'y',picnic:'n',doghouse:'n',bench:'n',trampoline:'y',barrow:'t',phone:'u',notice:'e',parasol:'y',deckchair:'p'}[name],f=()=>{const b=at(X,Z),y=height(X,Z),c=Math.cos(ry),q=Math.sin(ry);b.M=mat4(X,y,Z,1,1,1,ry);build(b,y);b.M=null;
    for(const[px,pz,w,d,h]of solids)solidBox(X+px*c+pz*q,Z-px*q+pz*c,s?d:w,s?w:d,y,y+h)};
    if(kind)knock(kind,X,Z,f,{n:ry});else f();lived.push({out:name,r});return true}
  const post=(b,x,z,h,col='#6e4c30',t=.09)=>b.box(x,h/2,z,t,h,t,col);
  const YARD={
    washing:(X,Z,ry,n)=>set('washing',X,Z,ry,4.6,1,(b,y0)=>{const far=(x,y)=>(y0+1.99-y)*.24;for(const s of[-1,1]){post(b,s*2.1,0,2.05);b.box(s*2.1,2,0,.07,.07,.7,'#6e4c30')}for(const t of[-.24,.24]){b.box(0,2,t,4.2,.012,.012,'#cfcbbd')}
      for(let i=0;i<5;i++){const x=-1.7+i*.85,k=hash(i,n),t=i%2?.24:-.24;if(k<.18)continue;if(k<.55){inWind(ry,far,()=>hung(b,x,1.5,t,.7,.96,.025,['#d6d2c2','#9fb0b8','#c9bfa0','#a8867a'][(i+n)%4],(k-.4)*.2))}else{const c=['#8a4a42','#4f6478','#c2bca8','#57705a'][(i+n*3)%4];inWind(ry,far,()=>{hung(b,x,1.68,t,.4,.6,.025,c);for(const s of[-1,1])b.box(x+s*.27,1.83,t,.13,.3,.022,c,0,0,s*.5)})}for(const s of[-1,1])b.box(x+s*.14,2,t,.03,.07,.04,'#8d7150')}
      b.box(1.2,.05,.1,.6,.02,.5,'#c2bca8',.6)},[[-2.1,0,.14,.14,2.05],[2.1,0,.14,.14,2.05]],.5),
    swing:(X,Z,ry)=>set('swing',X,Z,ry,3,1.8,(b,y0)=>{for(const s of[-1,1]){for(const t of[-1,1])b.box(s*1.25,1.08,t*.36,.08,2.3,.08,'#7a4a35',0,-t*.31);b.box(s*1.25,.9,0,.06,.06,.6,'#7a4a35')}b.box(0,2.17,0,2.75,.1,.1,'#7a4a35');
      inWind(ry,(x,y)=>(y0+2.15-y)*.15,()=>{for(const t of[-.25,.25])b.box(-.5+t,1.36,0,.018,1.6,.018,'#9a9d98');b.box(-.5,.56,0,.56,.04,.22,'#a8382a');b.box(.35,1.5,0,.018,1.3,.018,'#9a9d98');b.box(.52,.76,0,.46,.04,.22,'#a8382a',0,0,-.95)},true)},[[-1.25,0,.2,1.4,2.2],[1.25,0,.2,1.4,2.2],[-.5,0,.6,.3,.65],[.5,0,.5,.3,1]]),
    sandbox:(X,Z,ry,n)=>set('sandbox',X,Z,ry,1.9,1.9,b=>{for(const s of[-1,1]){b.box(s*.85,.14,0,.14,.28,1.84,'#8d6a45');b.box(0,.14,s*.85,1.56,.28,.14,'#8d6a45')}b.box(0,.07,0,1.6,.14,1.6,'#b8a474');b.ball(.35,.15,-.2,.22,'#b8a474',.5);
      // a toy truck and a pail
      b.box(-.35,.24,.2,.34,.12,.2,'#c9a13a');b.box(-.14,.27,.2,.14,.18,.2,'#c9a13a');for(const s of[-1,1])for(const t of[-.46,-.16])b.cyl(t,.18,.2+s*.11,.06,.06,.04,'#26282a',9,1,Q);b.cyl(.3,.24,.4,.11,.08,.18,'#c5332a',10,1,.35)},[[0,0,1.86,1.86,.4]]),
    picnic:(X,Z,ry,n)=>set('picnic',X,Z,ry,2.2,2,b=>{for(let i=0;i<4;i++)b.box(0,.76,-.3+i*.2,1.8,.05,.18,'#8a7050');for(const s of[-1,1]){for(const t of[-1,1]){b.box(s*.7,.36,t*.3,.08,.86,.08,'#6b5239',0,-t*.45)}b.box(0,.45,s*.74,1.8,.05,.26,'#8a7050');b.box(s*.7,.4,0,.08,.07,1.7,'#6b5239')}
      if(n%2){b.box(.1,.79,0,.9,.012,.82,'#a8443a');b.box(.1,.65,.41,.9,.28,.012,'#a8443a')}b.box(-.4,.795,.1,.34,.012,.24,'#c9c3ae',.5)},[[0,0,1.8,.9,.8],[0,.74,1.8,.28,.48],[0,-.74,1.8,.28,.48]]),
    garden:(X,Z,ry,n)=>set('garden',X,Z,ry,3.2,2.4,b=>{for(const s of[-1,1]){b.box(s*1.5,.1,0,.1,.2,2.2,'#6b5239');b.box(0,.1,s*1.1,2.9,.2,.1,'#6b5239')}b.box(0,.06,0,2.9,.12,2.1,'#4a3826');
      for(let i=0;i<5;i++)for(let k=0;k<3;k++){const x=-1.15+i*.57,z=-.65+k*.65,p=hash(i+n,k);if(p<.3){b.box(x,.28,z,.025,.34,.025,'#8a7038',0,(p-.15)*2,.3);continue}b.box(x,.3,z,.03,.38,.03,'#8d7150');for(let j=0;j<4;j++)b.box(x+(hash(j,i)-.5)*.22,.2+j*.06,z+(hash(j,k)-.5)*.22,.17,.012,.09,j%2?'#7f8a3e':'#9a8a42',j*1.7,.3)}},[[0,0,3,2.2,.4]]),
    doghouse:(X,Z,ry)=>set('doghouse',X,Z,ry,1.4,1.6,b=>{b.box(0,.36,-.1,.86,.72,.96,'#9c6a44');b.roof(0,.72,-.1,1.02,.34,1.12,'#5b3a2c');b.box(0,.3,.386,.36,.5,.02,'#1c1610');b.box(0,.62,.39,.4,.13,.015,'#d6d2c2');
      b.cyl(.48,.05,.55,.14,.17,.09,'#8d9490',12);b.cyl(.48,.098,.55,.11,.11,.006,'#3a3f40',12);for(let i=0;i<5;i++)b.box(-.2-i*.09,.04,.48+i*.05,.09,.02,.02,'#6a6f70',-.5)},[[0,-.1,.9,1,1]]),
    bench:(X,Z,ry,gap)=>set('bench',X,Z,ry,1.9,.75,b=>{for(const s of[-1,1]){b.box(s*.75,.22,0,.08,.44,.5,'#3a3f40');b.box(s*.75,.68,-.27,.07,.56,.07,'#3a3f40',0,-.12)}for(let i=0;i<3;i++)b.box(0,.46,-.15+i*.17,1.75,.05,.14,'#8a7050');for(const y of[.68,.86])b.box(0,y,-.28-(y-.68)*.12,1.75,.12,.04,'#8a7050',0,-.12)},[[0,0,1.75,.6,.95]],gap),
    trampoline:(X,Z,ry)=>set('trampoline',X,Z,ry,2.5,2.5,b=>{b.cyl(0,.78,0,1.1,1.1,.07,'#3f5a96',18);b.cyl(0,.82,0,.9,.9,.012,'#222425',18);for(let i=0;i<6;i++){const a=i*1.047;b.cyl(Math.sin(a)*.98,.38,Math.cos(a)*.98,.035,.035,.76,'#9a9d98',7)}b.box(.3,.832,.2,.3,.008,.2,'#8a5a2c',.7)},[[0,0,2,2,.85]]),
    barrow:(X,Z,ry)=>set('barrow',X,Z,ry,1.9,1,b=>{b.M.multiply(mat4(0,0,0,1,1,1,0,0,0));b.loft([[.3,.32,.24,0],[.62,.5,.36,0]],'#3f6a55',4,mat4(-.05,0,0),.3,false);b.box(-.05,.32,0,.66,.04,.48,'#35584a');b.cyl(.6,.19,0,.19,.19,.09,'#222425',12,1,Q);for(const t of[-.24,.24]){b.box(-.62,.48,t,.72,.045,.045,'#6d4c30',0,0,.16);b.box(-.4,.18,t,.045,.36,.045,'#3a3c3c')}},[[0,0,1.3,.7,.65]]),
  };
  // places to try around a house: behind it and beside it, never in front
  const around=(h,depth,wide,t)=>{const back={n:'s',s:'n',e:'w',w:'e'}[h.face],sides=h.face==='n'||h.face==='s'?['e','w']:['n','s'],out=[];
    for(const dist of[1.2,2.2,3.4,5])for(const s of[back,...sides]){const v=OUT[s],L=v[0]?h.d:h.w;for(const a of[-.3,.3,0,-.55,.55].map(k=>k*L)){const X=h.x+(v[0]?v[0]*(h.w/2+dist+depth/2):a),Z=h.z+(v[1]?v[1]*(h.d/2+dist+depth/2):a);out.push([X,Z,Math.atan2(v[0],v[1])])}}
    const k=(t*7)%out.length;return out.slice(k).concat(out.slice(0,k))};
  const SIZE={washing:[4.6,1],swing:[3,1.8],sandbox:[1.9,1.9],picnic:[2.2,2],garden:[3.2,2.4],doghouse:[1.4,1.6],bench:[1.9,.75],trampoline:[2.5,2.5],barrow:[1.9,1]};
  const SETS=[['washing','garden','bench'],['swing','sandbox','picnic'],['washing','doghouse','barrow'],['garden','picnic','washing'],['trampoline','swing','bench'],['washing','barrow','sandbox']];
  dwellings.forEach((h,n)=>{if(h.empty||h.shop||h.loot==='med'||h.loot==='mil')return;SETS[n%SETS.length].forEach((k,j)=>{const[wd,dp]=SIZE[k];for(const[X,Z,ry]of around(h,dp,wd,n+j*3))if(YARD[k](X,Z,ry,n))break})});

  // ---- on the houses themselves: dishes, drain pipes, flower pots by the door, words in paint ----
  const say=[['GONE NORTH'],['WE WAITED','3 DAYS'],['STAY OUT'],['DON’T OPEN'],['ALL GONE'],['MUM WE ARE AT','THE FARM'],['NO ROOM'],['GOD HELP US']];let said=0;
  dwellings.forEach((h,n)=>{if(h.empty)return;const v=OUT[h.face],ns=!!v[1],L=ns?h.w:h.d,H=h.H,b=at(h.x,h.z),y=height(h.x,h.z);
    const on=(s,a,out)=>{const u=OUT[s];return[h.x+(u[0]?u[0]*(h.w/2+out):a),h.z+(u[1]?u[1]*(h.d/2+out):a),Math.atan2(u[0],u[1])]};
    const sides=h.face==='n'||h.face==='s'?['e','w']:['n','s'];
    // a drain pipe down one back corner
    const back={n:'s',s:'n',e:'w',w:'e'}[h.face];if(!h.busy?.includes(back)){const[X,Z]=on(back,L/2-.35,.09);b.M=null;b.cyl(X,y+H/2,Z,.05,.05,H-.1,'#8b918c',7);b.box(X,y+H-.12,Z,.16,.14,.16,'#8b918c')}
    // a satellite dish on a side wall
    if(!h.flat&&n%3!==1&&!h.busy?.includes(sides[n%2])){const s=sides[n%2],[X,Z,ry]=on(s,(s==='e'||s==='w'?h.d:h.w)*.31,.06);b.M=mat4(X,y+2.5,Z,1,1,1,ry);b.box(0,0,.12,.05,.05,.3,'#6a6f68');b.add(new THREE.CylinderGeometry(.3,.3,.04,14),mat4(0,.08,.28,1,1,1,0,Q-.35),'#c9ccc4');b.box(0,.1,.46,.02,.02,.34,'#6a6f68');b.box(0,.14,.62,.06,.06,.06,'#3a3c3c');b.M=null}
    // flower pots on the porch, one of them knocked over
    if(!h.flat){const[X,Z,ry]=on(h.face,0,.28);b.M=mat4(X,y+.13,Z,1,1,1,ry);for(const s of[-1,1]){const px=s*1.42;if(s>0&&n%2){b.cyl(px,.09,.05,.08,.11,.24,'#8a4a34',9,1,Q,0,.6);for(let i=0;i<6;i++)b.box(px+(hash(i,n)-.5)*.4,.008,.1+hash(n,i)*.25,.07,.012,.06,'#3b2c20',i)}else{b.cyl(px,.12,0,.13,.09,.24,'#8a4a34',9);for(let i=0;i<5;i++)b.box(px+(hash(i,n)-.5)*.12,.32,(hash(n,i)-.5)*.12,.014,.2,.014,'#7c6431',0,(hash(i,2)-.5),(hash(i,3)-.5))}}b.M=null}
    // words painted on a side wall, clear of its windows and doors
    const spotW=(h,s,a,W)=>{const no=h.ops.filter(o=>o.side===s),ok=v=>Math.abs(v)<W/2-1.2&&!no.some(o=>Math.abs(o.c-v)<o.w/2+1.25);for(let d=0;d<W;d+=.1)for(const v of[a+d,a-d])if(ok(v))return v;return a};
    if(!h.flat&&(n*5)%4===1&&said<say.length&&!h.busy?.includes(sides[(n>>1)%2])){const s=sides[(n>>1)%2],W=(s==='e'||s==='w'?h.d:h.w),[X,Z,ry]=on(s,spotW(h,s,(n%2?1:-1)*W*.28,W),.035),t=say[said++],m=paint(t,2.2,.5*t.length,'#6a1a14');m.position.set(X,y+1.75,Z);m.rotation.y=ry;late(scene,m,X,Z,2)}});

  // bushes and ferns were planted before any of this: take out the ones that would poke through it
  {const M=new THREE.Matrix4(),p=new THREE.Vector3(),zero=new THREE.Matrix4().makeScale(0,0,0),taken=lived.filter(l=>l.out).map(l=>l.r);
    for(const m of scene.children)if(m.isInstancedMesh&&m.material===plants.mats.leaf)for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);p.setFromMatrixPosition(M);if(taken.some(r=>ptD(p.x,p.z,r)<.9))m.setMatrixAt(i,zero)}}

  // ================= streets and the other places =================
  const first=(name,list,f)=>{for(const[X,Z,ry]of list)if(f(X,Z,ry))return true;return false};
  const around2=(x,z,ry)=>[[0,0],[1.5,0],[-1.5,0],[0,1.5],[0,-1.5],[3,0],[-3,0],[0,3],[0,-3],[4,4],[-4,4],[4,-4],[-4,-4],[6,0],[-6,0]].map(([a,c])=>[x+a,z+c,ry]);
  // red phone boxes
  const phone=(X,Z,ry)=>set('phone',X,Z,ry,1.1,1.1,b=>{b.box(0,.05,0,1,.1,1,'#6a6f68');for(const s of[-1,1])for(const t of[-1,1])b.box(s*.42,1.2,t*.42,.1,2.3,.1,'#8f2d24');b.box(0,2.42,0,.98,.2,.98,'#8f2d24');b.box(0,2.56,0,.7,.1,.7,'#7a261f');for(const s of[-1,1]){b.box(s*.43,1.5,0,.02,1.5,.74,'#7f969c');b.box(s*.43,.45,0,.05,.6,.74,'#8f2d24')}b.box(0,1.25,-.43,.74,2.1,.04,'#7a261f');
    b.box(0,1.35,-.38,.3,.42,.08,'#2c2f30');b.box(.16,.86,-.34,.012,.62,.012,'#191a1b',0,0,.12);b.box(.2,.55,-.33,.07,.2,.07,'#191a1b',0,0,.5);b.box(0,2.3,.47,.6,.14,.02,'#e6e1d3')},[[0,-.4,.94,.14,2.5],[-.42,0,.14,.94,2.5],[.42,0,.14,.94,2.5]],.4);
  for(const[x,z,ry]of[[-56,8.4,Math.PI],[8.6,-40,-Q],[322,290,0]])first('phone',around2(x,z,ry),phone);
  // benches along the pavements
  for(const[x,z,ry]of[[-30,-8,0],[34,-8,0],[-52,8,Math.PI],[30,8,Math.PI],[8,32,-Q],[-8,-22,Q]])first('bench',around2(x,z,ry),(X,Z,r)=>YARD.bench(X,Z,r,.5));
  // notices: where to go, who is missing. Words people put up when it all began
  const notice=(lines,bg,fg)=>(X,Z,ry)=>{const m=paint(lines,1.3,.9,fg,lines.length>2?70:90);if(!set('notice',X,Z,ry,1.7,.5,b=>{for(const s of[-1,1])post(b,s*.72,0,1.9,'#6e4c30');b.box(0,1.35,0,1.5,1.05,.06,bg);b.box(0,1.94,0,1.66,.08,.18,'#6e4c30');for(let i=0;i<3;i++)b.box(-.55+i*.5,.86,.035,.2,.24,.006,'#c9c3ae',0,0,(i-1)*.3)},[[0,0,1.6,.14,1.9]],.4))return false;
    m.position.set(X+Math.sin(ry)*.045,height(X,Z)+1.38,Z+Math.cos(ry)*.045);m.rotation.y=ry;knock('e',X,Z,()=>late(scene,m,X,Z,2));return true};
  first('notice',around2(-66,-8.4,0),notice(['EVACUATION','BUSES LEAVE 08:00','ONE BAG EACH'],'#d9d2bc','#7a261f'));
  first('notice',around2(8.4,66,-Q),notice(['HAVE YOU SEEN','MY FAMILY?','ASK AT NO. 14'],'#e6e1d0','#2a2b2c'));
  first('notice',around2(-9,268,Q),notice(['HOSPITAL FULL','DO NOT QUEUE'],'#c9a64c','#2a2b2c'));
  first('notice',around2(292,296,0),notice(['TOWN MEETING','AT THE CHURCH','SUNDAY'],'#d9d2bc','#2f4a38'));
  // suitcases that burst open on the road, with clothes all round. Flat enough to walk over
  const dropped=(x,z,k)=>{const q=roadAt(x,z);if(boxes.some(o=>Math.hypot(o.x-x,o.z-z)<1.6)||carSpots.some(o=>Math.hypot(o.x-x,o.z-z)<4)||hits(x,z,1).length)return;const b=at(x,z);b.M=mat4(x,height(x,z)+(roadD(x,z)<5||(q&&q.d<q.hw)?.075:.02),z,1,1,1,hash(x,z)*6);const c=['#6b3f2f','#3f5266','#4d5438'][k%3];
    b.box(0,.025,0,.7,.05,.46,c);b.box(0,.052,0,.62,.008,.38,'#2b2420');b.box(0,.02,-.48,.7,.04,.46,c,0,-.04);for(let i=0;i<7;i++){const a=hash(i,k)*6.283,r=.25+hash(k,i)*.9;b.box(Math.sin(a)*r,.012+i*.003,Math.cos(a)*r,.2+hash(i,i)*.25,.015,.15+hash(i,2)*.18,['#8a4a42','#4f6478','#c2bca8','#57705a','#a58846'][(i+k)%5],a*2)}b.M=null;lived.push({out:'suitcase',r:[x,x,z,z]})};
  [[-64,2.6],[-38,-1.8],[17,2.4],[46,-2.2],[-1.8,37],[2.1,-47],[118,-1.5],[2.6,282],[250,13],[-140,2]].forEach(([x,z],k)=>dropped(x,z,k));
  // loose newspapers blown about the towns
  for(const[cx,cz,rx,rz]of[[-20,0,60,14],[0,40,10,50],[-2,282,16,40],[318,296,40,24]])for(let i=0;i<40;i++){const x=cx+(hash(i,cx)-.5)*rx*2,z=cz+(hash(i,cz+7)-.5)*rz*2,q=roadAt(x,z);if(hits(x,z,.3).length)continue;at(x,z).box(x,height(x,z)+(roadD(x,z)<6.3||(q&&q.d<q.hw+1)?.19:.03),z,.28,.006,.2,i%3?'#c9c3ae':'#b3ad99',hash(i,9)*3,(hash(i,4)-.5)*.1)}
  // St. Brigid: wheelchairs and drip stands
  const wheelchair=(X,Z,ry)=>{const b=at(X,Z);if(hits(X,Z,.75).length||boxes.some(q=>Math.hypot(q.x-X,q.z-Z)<1.4)||loot.some(l=>Math.hypot(l.x-X,l.z-Z)<1))return false;knock('t',X,Z,()=>{b.M=mat4(X,height(X,Z)+.13,Z,1,1,1,ry);for(const s of[-1,1]){b.cyl(s*.31,.3,-.05,.3,.3,.04,'#26282a',14,1,0,Q);b.cyl(s*.335,.3,-.05,.24,.24,.008,'#8d9490',14,1,0,Q);b.cyl(s*.24,.1,.34,.09,.09,.04,'#26282a',9,1,0,Q);b.box(s*.24,.64,-.04,.05,.04,.42,'#3a3f40');b.box(s*.24,.55,.12,.04,.18,.04,'#9a9d98')}b.box(0,.46,0,.46,.05,.44,'#3f5266');b.box(0,.74,-.23,.46,.52,.05,'#3f5266');for(const s of[-1,1])b.box(s*.15,.2,.42,.14,.025,.14,'#8d9490');b.M=null;solid({x:X,z:Z,r:.38,y0:0,y1:1})});lived.push({out:'wheelchair',r:[X-.4,X+.4,Z-.4,Z+.4]});return true};
  for(const[x,z,ry]of[[97.5,339,.7],[112,345,-1.9],[101,331,2.6],[87,345,1.4]])wheelchair(x,z,ry)||wheelchair(x+1.2,z,ry)||wheelchair(x-1.2,z+.6,ry);
  // the diner's tables outside, under faded parasols
  const table=(X,Z,ry,c)=>set('parasol',X,Z,ry,2.4,2.4,b=>{b.cyl(0,.75,0,.55,.55,.05,'#c9ccc4',14);b.cyl(0,.38,0,.04,.06,.74,'#6a6f70',8);b.cyl(0,1.5,0,.025,.025,1.5,'#6a6f70',6);b.cyl(0,2.3,0,.06,1.15,.4,c,8);for(const s of[-1,1]){b.box(s*.85,.46,0,.42,.05,.42,'#a8443a');b.box(s*1.04,.74,0,.05,.5,.42,'#a8443a');for(const t of[-1,1])for(const u of[-1,1])b.box(s*.85+t*.17,.23,u*.17,.035,.46,.035,'#6a6f70')}},[[0,0,1.1,1.1,.8],[-.85,0,.42,.42,.5],[.85,0,.42,.42,.5],[0,0,.12,.12,2.2]],.3);
  for(const[x,z,c]of[[296,8,'#a8584a'],[320,8,'#4f7a8c'],[292,20,'#c2a352']])first('parasol',around2(x,z,0),(X,Z,ry)=>table(X,Z,ry,c));
  // by the lake: deck chairs and bright towels
  const deckchair=(X,Z,ry,c)=>set('deckchair',X,Z,ry,2,1.6,b=>{for(const s of[-1,1]){b.box(s*.28-.3,.3,0,.05,.05,1.15,'#8d7150',0,.35);b.box(s*.28-.3,.25,-.02,.05,.05,.9,'#8d7150',0,-.6)}b.box(-.3,.33,-.06,.52,.025,.95,c,0,.62);for(let i=-1;i<=1;i+=2)b.box(-.3+i*.13,.345,-.06,.08,.02,.96,'#d9d2c0',0,.62);b.box(.6,.012,.1,.75,.015,1.4,['#4f7a8c','#a8584a','#c2a352'][Math.abs(X|0)%3],.15);b.ball(.6,.14,-.9,.14,'#c5552f')},[[-.3,0,.6,1.1,.6]],.5);
  for(const[x,z,ry,c]of[[-296,-27,-Q,'#a8382a'],[-325,-22,-.6,'#3f6a88'],[-292,-152,-Q,'#57705a'],[-353,-160,0,'#a8782a']])first('deckchair',around2(x,z,ry),(X,Z,r)=>deckchair(X,Z,r,c));
  // Ashdown: scarecrows standing over the fields
  for(const[x,z]of[[-357,259],[-257,296],[-257,330]]){if(hits(x,z,.4).length)continue;const b=at(x,z),y=height(x,z);knock('m',x,z,()=>{b.box(x,y+1.15,z,.1,2.3,.1,'#6e4c30');b.box(x,y+1.72,z,1.6,.08,.08,'#6e4c30');b.box(x,y+1.45,z,.6,.7,.24,'#6b4a3a');for(const s of[-1,1]){b.box(x+s*.55,y+1.72,z,.52,.2,.18,'#6b4a3a');for(let i=0;i<4;i++)b.box(x+s*(.84+i*.02),y+1.66+i*.035,z,.16,.014,.014,'#c9a64c',0,0,(i-1.5)*.35*s)}b.ball(x,y+2.06,z,.2,'#c2a66a');b.cyl(x,y+2.22,z,.34,.34,.03,'#54412c',12);b.cyl(x,y+2.34,z,.14,.19,.24,'#54412c',10);for(const s of[-1,1])b.box(x+s*.07,y+2.08,z+.18,.035,.035,.03,'#26221c');solid({x,z,r:.18,y0:y,y1:y+2.3})})}
}
