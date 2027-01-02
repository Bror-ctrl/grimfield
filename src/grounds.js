// ---------- the ground between a door and the road: paths, drives, fences, gateways and what stands in the yards of the bigger places ----------
// Nothing here is loot and no box or car is added, so saved worlds are not touched. Everything that stands up looks for room first, so it
// keeps out of walls, roads and things that can be searched even when a building near it is redrawn.
const grounds={paths:0,solid:0,items:0,signs:0,stall:null,heaps:0};           // what was placed, for the tests

// a burnt patch with a ragged edge
function scorch(b,x,y,z,r,seed=0){
  const ring=(k,yy,col,n,s)=>{const v=[],P=i=>{const a=i/n*6.283,d=r*k*(.6+hash(i%n+s,seed+x)*.8);return[x+Math.sin(a)*d,yy,z+Math.cos(a)*d]};for(let i=0;i<n;i++)v.push(x,yy,z,...P(i),...P(i+1));b.add(tri(v),ID,col)};
  ring(1.35,y,'#4a3a28',19,1);ring(.9,y+.004,'#2b251d',17,7);ring(.4,y+.008,'#1f1c18',11,13);
  for(let i=0;i<10;i++){const a=hash(i,seed)*6.283,d=r*(1+hash(seed,i)*.9);b.box(x+Math.sin(a)*d,y+.008,z+Math.cos(a)*d,.08+hash(i,3)*.18,.008,.06+hash(i,4)*.12,'#2b251d',a*3)}}

function buildGrounds({scene,mat,at,tint}){
  const Q=Math.PI/2,TILE=70,tiles=new Map();
  // far from town things are drawn only when somebody comes near, like everything else out there
  const B=(x,z)=>{if(Math.max(Math.abs(x),Math.abs(z))<=MID){const b=at(x,z);b.M=null;return b}
    const i=Math.floor(x/TILE),j=Math.floor(z/TILE),k=i+','+j;let t=tiles.get(k);if(!t)tiles.set(k,t={x:(i+.5)*TILE,z:(j+.5)*TILE,n:new Notes()});t.n.M=null;return t.n};
  const roadGap=(x,z)=>{const q=roadAt(x,z);return Math.min(q?q.d-q.hw:99,roadD(x,z)-6)};
  const blocked=(x,z,r,skip)=>{for(let i=gi(x-r-2);i<=gi(x+r+2);i++)for(let j=gi(z-r-2);j<=gi(z+r+2);j++)for(const c of grid[j*GN+i])if(!(skip&&c.fence)&&(c.r?Math.hypot(c.x-x,c.z-z)<c.r+r:x>c.x0-r&&x<c.x1+r&&z>c.z0-r&&z<c.z1+r))return true;return false};
  // the homes' own ground (yards.js): nothing of ours stands in a yard or a driveway
  const inYard=(x,z,r)=>yards.some(Y=>[Y.rect,...Y.pave].some(q=>x>q[0]-r&&x<q[1]+r&&z>q[2]-r&&z<q[3]+r));
  const taken=(L,x,z,m)=>L.some(q=>Math.abs(q.x-x)<m&&Math.abs(q.z-z)<m);
  // room for something r wide: no wall, tree, road, water, or anything to search or pick up
  const free=(x,z,r,o={})=>!inYard(x,z,r)&&Math.max(Math.abs(x),Math.abs(z))<HALF-14&&!deepWater(x,z)&&lakeD(x,z)>r+1&&roadGap(x,z)>r+(o.verge??.6)&&!laneAt(x,z,r+.3)&&!blocked(x,z,r+(o.gap??.3))&&
    !taken(boxes,x,z,r+1.3)&&!taken(loot,x,z,r+.8)&&!taken(pumps,x,z,r+1.5)&&!taken(carSpots,x,z,r+3)&&!taken(lamps,x,z,r+.3)&&!DECKS.some(d=>x>d.x0-r-1&&x<d.x1+r+1&&z>d.z0-r-1&&z<d.z1+r+1);
  const block=(x,z,r,h)=>{solid({x,z,r,y0:height(x,z)-.5,y1:height(x,z)+h});grounds.solid++};
  const boxSolid=(x,z,w,d,h)=>{solidBox(x,z,w,d,height(x,z)-.5,height(x,z)+h);grounds.solid++};
  // something that stands at x,z turned ry: fn(b) draws it round 0,0 with the ground at 0
  const draw=(x,z,ry,fn)=>{const b=B(x,z);b.M=mat4(x,height(x,z),z,1,1,1,ry);fn(b);b.M=null;grounds.items++};
  const put=(x,z,r,ry,h,fn,o)=>{if(!free(x,z,r,o))return false;const f=()=>{draw(x,z,ry,fn);if(h)block(x,z,r,h)};o?.k?knock(o.k,x,z,f,h?{}:{soft:r}):f();return true};

  // ---------- paths: a ribbon that lies on the ground ----------
  function path(pts,w,col,o={}){let s=0;
    for(let i=0;i<pts.length-1;i++){const[ax,az]=pts[i],[bx,bz]=pts[i+1],l=Math.hypot(bx-ax,bz-az),n=Math.max(1,Math.round(l/(o.flat?6:1.1))),px=-(bz-az)/l,pz=(bx-ax)/l;
      for(let k=0;k<n;k++,s++){const q=t=>{const x=lerp(ax,bx,t/n),z=lerp(az,bz,t/n),wob=o.wob??.16,e=(side,j)=>{const W=w/2*(1+(hash(s+j,side*3+i)-.5)*wob*2),X=x+px*W*side,Z=z+pz*W*side;return[X,height(X,Z)+(o.y??.05),Z]};return[e(-1,t-k),e(1,t-k)]};
        const[a,d]=q(k),[e,f]=q(k+1),mx=lerp(ax,bx,(k+.5)/n),mz=lerp(az,bz,(k+.5)/n);if(!o.flat&&(roadGap(mx,mz)<.1||floorAt(mx,mz)>height(mx,mz)+.1))continue;   // flat: paving on level ground, laid under whatever stands there
        B(mx,mz).add(tri([...a,...d,...f,...a,...f,...e]),ID,tint(col,.93+hash(s,i)*.14));grounds.paths++}}}
  const GRAVEL='#8a7c62',DIRT='#76603f',CONCRETE='#9b9890';

  // ---------- fences: posts and rails, left open wherever something is in the way ----------
  // room for one panel of fence: it may run close past a parked car or a lamp, so that it stays one fence and not a row of stumps
  const clear=(x,z)=>!inYard(x,z,.2)&&!deepWater(x,z)&&roadGap(x,z)>.6&&!laneAt(x,z,.4)&&!blocked(x,z,.3,true)&&!taken(boxes,x,z,1.2)&&!taken(loot,x,z,.7)&&!taken(pumps,x,z,1.5)&&!taken(carSpots,x,z,2.2);
  function fence(x0,z0,x1,z1,kind='rail',gaps=[]){const L=Math.hypot(x1-x0,z1-z0),step=kind==='board'?1.2:2.4,n=Math.max(1,Math.round(L/step)),l=L/n,ry=Math.atan2(x1-x0,z1-z0),wire=kind==='chain'||kind==='razor',H={chain:2.1,razor:3.5,picket:.95,board:1.55,rail:1.1}[kind];
    for(let i=0;i<n;i++){const t=(i+.5)/n,x=lerp(x0,x1,t),z=lerp(z0,z1,t);if(gaps.some(([gx,gz,r])=>Math.hypot(x-gx,z-gz)<r+l/2))continue;
      if(![-.4,0,.4].every(e=>clear(x+Math.sin(ry)*l*e,z+Math.cos(ry)*l*e)))continue;
      knock({chain:'c',razor:'z',picket:'f',board:'b',rail:'r'}[kind],x,z,()=>{const y=height(x,z),pitch=Math.atan2(height(x-Math.sin(ry)*l/2,z-Math.cos(ry)*l/2)-height(x+Math.sin(ry)*l/2,z+Math.cos(ry)*l/2),l),b=B(x,z);b.M=mat4(x,y,z,1,1,1,ry,pitch);
      const fallen=kind==='rail'&&hash(x,z)<.06;
      for(const s of[-1,1])if(wire)b.cyl(0,H/2,s*(l/2-.04),.04,.04,H,'#6d7270',6);else b.box(0,H/2,s*(l/2-.05),.1,H+.08,.1,kind==='picket'?'#d6d2c4':'#5c432f');
      if(wire){for(const h of[.12,H/2,H-.04])b.box(0,h,0,.025,.025,l,'#7d8280');const q=kind==='razor'?.3:.22;for(let k=1;k<l/q;k++)b.box(0,H/2,-l/2+k*q,.012,H-.14,.012,'#8d928c');
        if(kind==='razor'){for(const h of[.9,2.4])b.box(0,h,0,.02,.02,l,'#7d8280');for(let k=0;k<l/.3;k++){const Z=-l/2+k*.3+.15;for(let m=0;m<6;m++){const a=m/6*6.283;b.box(Math.sin(a)*.24,H+.24+Math.cos(a)*.24,Z+m*.045,.27,.018,.018,m%2?'#c2c7c4':'#969c9a',0,0,-a)}}}}
      else if(kind==='picket'){for(const h of[.28,.68])b.box(0,h,0,.035,.07,l,'#d6d2c4');for(let k=1;k<l/.2;k++)if(hash(k,x)>.05)b.box(.03,.45,-l/2+k*.2,.025,.86,.09,tint('#d6d2c4',.88+hash(k,z)*.2))}
      else if(kind==='board'){for(const h of[.3,1.25])b.box(-.04,h,0,.05,.09,l,'#5c432f');for(let k=0;k<6;k++){const Z=-l/2+(k+.5)*l/6,h=H-.06+(hash(k,x+z)-.5)*.08;if(hash(z,k+x)>.03)b.box(.01,h/2+.03,Z,.03,h,l/6-.015,tint('#8a6a4a',.8+hash(k,x*3+z)*.35))}b.box(0,H+.04,0,.09,.05,l,'#5c432f')}
      else{for(const h of[.5,.95])b.box(0,fallen&&h>.9?.6:h,0,.05,.11,l+.06,tint('#7d5f42',.85+hash(h,x+z)*.3),0,fallen&&h>.9?.28:0)}
      b.M=null;const m=Math.ceil(l/.5);for(let k=0;k<m;k++){const e=(k+.5)/m-.5;solid({x:x+Math.sin(ry)*l*e,z:z+Math.cos(ry)*l*e,r:.14,y0:y-.5,y1:y+H,fence:1})}grounds.solid++},{n:ry+Q,tag:Math.abs(Math.sin(ry))>.7?'':'z'})}}
  const ring=(x0,x1,z0,z1,kind,gaps)=>{fence(x0,z0,x1,z0,kind,gaps);fence(x1,z0,x1,z1,kind,gaps);fence(x1,z1,x0,z1,kind,gaps);fence(x0,z1,x0,z0,kind,gaps)};

  // ---------- small things ----------
  const mailbox=(x,z,ry)=>put(x,z,.16,ry,1.1,b=>{b.box(0,.5,0,.09,1,.09,'#6e4c30');b.box(0,1.08,.04,.22,.18,.42,pick(x,z,['#33414a','#7a2f2a','#c9c6ba','#44574f']));b.cyl(0,1.17,.04,.11,.11,.42,'#5a6064',8,1,Q);b.box(.13,1.2,-.06,.02,.14,.05,'#c5332a')},{k:'m'});
  const pick=(x,z,a)=>a[hash(x,z)*a.length|0];
  const bench=(x,z,ry)=>put(x,z,.55,ry,.9,b=>{for(const s of[-1,1]){b.box(s*.75,.22,0,.07,.44,.46,'#33393b');b.box(s*.75,.68,-.22,.06,.5,.06,'#33393b',0,-.16)}for(let i=0;i<3;i++)b.box(0,.46,-.14+i*.15,1.7,.04,.12,'#8a6a48');for(let i=0;i<2;i++)b.box(0,.68+i*.18,-.22-i*.028,1.7,.13,.035,'#8a6a48',0,-.16)},{k:'n'});
  const planter=(x,z,ry=0)=>put(x,z,.45,ry,.6,b=>{b.box(0,.24,0,.9,.48,.5,'#a5a298');b.box(0,.49,0,.78,.02,.38,'#3a2c20');for(let i=0;i<9;i++)b.ball(-.32+i*.08,.6+hash(i,x)*.1,(hash(x,i)-.5)*.24,.09+hash(i,z)*.07,tint('#6b7a38',.75+hash(i,2)*.5),.9,1,0,i)});
  const lounger=(x,z,ry)=>put(x,z,.75,ry,.5,b=>{const c=pick(x,z,['#3f6a88','#c9c6ba','#a8563a']);b.box(0,.3,.15,.6,.07,1.25,c);b.box(0,.52,-.68,.6,.07,.65,c,0,.75);for(const s of[-1,1])for(const t of[-.6,.65])b.box(s*.26,.14,t,.05,.28,.05,'#d6d3c8')},{k:'p'});
  const umbrella=(x,z)=>put(x,z,.2,0,2.4,b=>{b.cyl(0,1.15,0,.025,.025,2.3,'#d6d3c8',8);b.cyl(0,.05,0,.28,.3,.1,'#5a6064',10);b.cyl(0,2.22,0,.05,1.2,.35,pick(x,z,['#a8382a','#3f6a88','#c9a13a']),8)},{k:'p'});
  const cone=(x,z,down)=>put(x,z,.18,0,0,b=>{if(down){b.cyl(0,.14,0,.03,.15,.55,'#d4682a',8,1,Q,0,1.1)}else{b.box(0,.02,0,.34,.04,.34,'#26282a');b.cyl(0,.3,0,.03,.14,.54,'#d4682a',8);b.cyl(0,.34,0,.075,.09,.09,'#e6e4da',8)}},{k:'p'});
  const suitcase=(b,x,y,z,k,ry=0)=>{b.bev(x,y,z,.6,.24,.42,['#6b3f2f','#3f5266','#4d5438','#7a2f2a','#26282a','#a58a4a'][k%6],ry);b.box(x,y+.15,z,.18,.03,.05,'#1d1f20',ry)};
  const cart=(x,z,ry)=>put(x,z,.95,ry,1.1,b=>{b.box(0,.42,0,1.1,.06,1.9,'#5a6064');for(const s of[-1,1])for(const t of[-1,1]){b.cyl(s*.58,.2,t*.7,.2,.2,.12,'#1f2122',10,1,0,Q);b.box(s*.5,.75,t*.9,.04,.65,.04,'#8d9490')}for(const s of[-1,1])b.box(s*.5,1.07,0,.04,.04,1.84,'#8d9490');b.box(0,.42,1.25,.06,.05,.7,'#33393b');for(let i=0;i<7;i++)suitcase(b,-.22+(i%2)*.46,.58+(i>4?.25:0),-.6+(i%3)*.58,i+(x|0),(hash(i,x)-.5)*.5)});
  const apples=(x,z,ry)=>put(x,z,.5,ry,.5,b=>{for(const s of[-1,1]){b.box(s*.36,.2,0,.04,.36,.5,'#9a7a4e');b.box(0,.2,s*.25,.76,.36,.04,'#9a7a4e')}for(let i=0;i<16;i++)b.ball(-.27+(i%4)*.18+hash(i,x)*.04,.34+hash(x,i)*.05,-.16+(i>>2)*.11,.075,i%5?'#a8382a':'#b89a3a',1,1,0,i)},{k:'n'});
  const gas=(x,z)=>put(x,z,.22,0,.9,b=>{for(const s of[-1,1]){b.cyl(s*.14,.34,0,.13,.13,.66,s>0?'#9a9d98':'#a8482a',10);b.cyl(s*.14,.72,0,.05,.05,.08,'#33393b',8)}});
  const reel=(x,z,ry)=>put(x,z,.8,ry,1.4,b=>{for(const s of[-1,1])b.cyl(s*.42,.72,0,.72,.72,.09,'#8a7050',16,1,0,Q);b.cyl(0,.72,0,.34,.34,.76,'#6e5a40',12,1,0,Q);b.cyl(0,.72,0,.44,.44,.5,'#26282a',14,1,0,Q)});
  const pipes=(x,z,ry)=>put(x,z,1.6,ry,1,b=>{for(let r=0;r<3;r++)for(let i=0;i<4-r;i++){const X=-.75+i*.5+r*.25;b.cyl(X,.24+r*.42,0,.23,.23,2.9,'#7d8a84',10,1,Q);b.cyl(X,.24+r*.42,1.455,.15,.15,.02,'#26282a',10,1,Q)}for(const s of[-1,1])b.box(s*1.05,.15,0,.1,.3,.5,'#6e4c30')});
  const loo=(x,z,ry)=>{if(!free(x,z,.8))return;knock('o',x,z,()=>{draw(x,z,ry,b=>{b.box(0,1.15,0,1.1,2.2,1.1,'#3f6a88');b.box(0,2.31,0,1.22,.12,1.22,'#d6d3c8');b.box(.02,1.05,.56,.82,1.9,.04,'#356079');b.box(.3,1.1,.59,.06,.14,.03,'#d6d3c8');b.box(0,1.9,.59,.4,.12,.01,'#e6e4da')});boxSolid(x,z,1.15,1.15,2.3)})};
  const tank=(x,z,ry)=>{if(!free(x,z,1.5))return;draw(x,z,ry,b=>{b.cyl(0,1.15,0,.8,.8,2.6,'#a5a298',14,1,Q);for(const s of[-1,1]){b.box(0,.22,s*.8,1.4,.44,.22,'#5a6064');b.cyl(0,1.15,s*1.31,.72,.72,.04,'#8d8b80',14,1,Q)}b.cyl(.2,2,.3,.1,.1,.14,'#a8382a',8);b.box(.81,1.15,0,.02,.4,.9,'#c9a13a')});block(x,z,1.3,2)};
  const hoop=(x,z,ry)=>put(x,z,.18,ry,3,b=>{b.cyl(0,1.55,0,.06,.08,3.1,'#5a6064',8);b.box(0,3.1,.3,1.1,.75,.05,'#d6d3c8');b.box(0,3,.335,.42,.32,.01,'#c5522a');for(let i=0;i<10;i++){const a=i/10*6.283;b.box(Math.sin(a)*.22,2.86,.56+Math.cos(a)*.22,.14,.025,.025,'#c5522a',a+Q);b.box(Math.sin(a)*.17,2.68,.56+Math.cos(a)*.17,.008,.36,.008,'#cfcbbd')}},{k:'s'});
  const weights=(x,z,ry)=>{if(!free(x,z,1.1))return;draw(x,z,ry,b=>{b.box(0,.46,.2,.34,.08,1.3,'#26282a');for(const t of[-.35,.75])b.box(0,.21,t,.4,.42,.07,'#5a6064');for(const s of[-1,1]){b.box(s*.42,.6,-.35,.07,1.2,.07,'#8d9490')}b.cyl(0,1.12,-.35,.022,.022,1.9,'#a5a8a8',7,1,0,Q);for(const s of[-1,1])for(let i=0;i<2;i++)b.cyl(s*(.7+i*.09),1.12,-.35,.25-i*.06,.25-i*.06,.08,'#26282a',14,1,0,Q);for(let i=0;i<3;i++)b.cyl(.9,.06+i*.08,.3,.24-i*.04,.24-i*.04,.07,'#1f2122',14)});boxSolid(x,z,1.2,1.2,.8)};
  const pallets=(x,z,ry)=>put(x,z,.75,ry,.6,b=>{for(let k=0;k<3+(hash(x,z)*2|0);k++){for(let i=0;i<5;i++)b.box(-.44+i*.22,.14+k*.16,0,.17,.03,1.1,tint('#9a7a4e',.85+hash(i,k)*.3));for(const t of[-.48,0,.48])b.box(0,.07+k*.16,t,1.05,.1,.1,'#7d6240')}},{k:'n'});

  // a painted board on two posts, facing the way ry turns +z
  function board(x,z,ry,lines,bg,fg,w=2.8,h=1.1,o={}){let X=x,Z=z,i=0;for(;i<40&&!free(X,Z,w/2,{verge:1.2,gap:1.6});i++){const a=i*2.4,d=i*.35;X=x+Math.sin(a)*d;Z=z+Math.cos(a)*d}if(i>=40)return;
    const y=height(X,Z),cv=document.createElement('canvas');cv.width=512;cv.height=Math.round(512*h/w);const g=cv.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,512,cv.height);g.strokeStyle=fg;g.lineWidth=6;g.strokeRect(12,12,488,cv.height-24);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';
    lines.forEach((t,i)=>{g.font='700 '+Math.round(cv.height/(lines.length+.6)*(i?.65:.95))+'px "Barlow Condensed","Bahnschrift","Arial Narrow",Arial,sans-serif';g.fillText(t,256,cv.height*(i+.7)/(lines.length+.4),470)});
    const tx=new THREE.CanvasTexture(cv);tx.encoding=THREE.sRGBEncoding;tx.anisotropy=8;const M=new THREE.MeshLambertMaterial({map:tx}),G=new THREE.PlaneGeometry(w,h),top=o.top??1.9,s=Math.sin(ry),c=Math.cos(ry);
    knock('e',X,Z,()=>{draw(X,Z,ry,b=>{for(const e of[-1,1])b.box(e*(w/2-.15),(top+h/2)/2,-.07,.12,top+h/2,.12,'#5a4433');b.box(0,top,-.03,w+.1,h+.1,.05,'#5a4433')});
    for(const e of[1,-1]){const m=new THREE.Mesh(G,M),k=e>0?.005:-.105;m.position.set(X+s*k,y+top,Z+c*k);m.rotation.y=e>0?ry:ry+Math.PI;late(scene,m,X,Z,w)}
    for(const e of[-1,1])block(X+c*e*(w/2-.15)-s*.07,Z-s*e*(w/2-.15)-c*.07,.12,2.4)},{n:ry});grounds.signs++}

  // Houses and their yards (fences, drives, paths to the door) are not done here.

  // ================= the ways in to places that have no street =================
  path([[-94.5,-53],[-92,-60],[-87,-61]],2.2,DIRT);                                        // the old barn
  path([[-85,-4],[-84,14],[-88,34],[-86,56],[-85,74]],1.1,DIRT,{wob:.35});                  // the ranger's footpath
  fence(-124,-104,-96,-104,'rail');fence(-124,-104,-124,-66,'rail');fence(-124,-66,-96,-66,'rail',[[-110,-66,2]]);
  path([[-180,-238],[-189,-244],[-197,-248]],1,DIRT,{wob:.4});                              // the hunters' camp
  // Ashdown: tracks to the barns, and fields with fences round them
  for(const[x,z]of[[-322,296],[-290,306],[-306,340]])path([[-306,z-6],[x,z]],2.4,DIRT,{wob:.2});
  // the wheat is x -373..-340, z 242..276 and the maize x -274..-240, z 242..350 (places.js): the fences go round the outside of each
  ring(-375.5,-338,239,278.5,'rail',[[-338,260,2.5]]);ring(-276.5,-237.5,239.5,352.5,'rail',[[-276.5,296,3],[-276.5,340,2.5]]);
  for(let i=0;i<7;i++){const x=-330+hash(i,61)*9,z=312+hash(i,62)*16;put(x,z,.75,hash(i,3)*6,1.35,b=>{b.cyl(0,.66,0,.7,.7,1.2,'#c2a352',11,1,0,Q);for(const s of[-1,1])b.cyl(s*.61,.66,0,.45,.45,.02,'#b09244',10,1,0,Q)})}
  // the orchard: a drive, a fence, apples by the trees and a stall by the road
  path([[196,640],[186,640],[175,640]],2.2,DIRT);path([[196,606],[208,606],[219,606]],2.4,DIRT);
  ring(207,255,626.5,675,'rail',[[207,640,3],[207,660,2]]);
  for(let i=0;i<14;i++)apples(214.6+(i%7)*5.2+hash(i,5)*1.2,636+(i>>2)*9.4,hash(i,6)*6);
  {let x=186,z=571,i=0;for(;i<60&&!free(x,z,2.8,{verge:1});i++){x=186+Math.sin(i*2.4)*i*.25;z=571+Math.cos(i*2.4)*i*.25}if(i<60){draw(x,z,Q,b=>{b.box(0,.9,0,2.6,.08,.9,'#8a7050');for(const s of[-1,1]){for(const t of[-.35,.35])b.box(s*1.2,1.2,t,.09,2.4,.09,'#6e5138')}b.box(0,2.45,0,2.9,.08,1.35,'#a8382a',0,.16);for(let i=0;i<24;i++)b.ball(-1+(i%8)*.28,1+(i>>3)*.0,-.22+(i>>3)*.22,.09,i%4?'#a8382a':'#b89a3a',1,1,0,i)});boxSolid(x,z,1,2.7,1);grounds.stall=[x,z];apples(x,z+2.4,.4);apples(x+.2,z-2.4,1.2)}}
  board(189.5,560,0,['HOLLIS ORCHARD','APPLES \u00b7 PICK YOUR OWN'],'#e6dcc4','#7a2f2a',3,1.1);

  // ================= town signs =================
  board(156,8,-Q,['GRIMFIELD','POP. 340'],'#2f5d46','#efece0');board(-156,-8,Q,['GRIMFIELD','POP. 340'],'#2f5d46','#efece0');
  board(266,303,-Q,['MILLBROOK','SLOW DOWN'],'#2f5d46','#efece0');board(8,238,0,['SOUTHGATE'],'#2f5d46','#efece0',2.6,.7);
  board(-298,232,0,['ASHDOWN FARM','EGGS \u00b7 MILK \u00b7 HAY'],'#6b4f33','#f0e6c8');board(-486,594,Q,['WELCOME TO HARROW','POP. 61,000'],'#2f4f6a','#f0f2ee',3.6,1.4);
  board(-22,-296,0,['NORTHWOOD SAWMILL'],'#6b4f33','#f0e6c8',3,.7);board(-442,-672,Q,['DANGER','BLASTING IN PROGRESS'],'#c9a13a','#26201a',2.4,1);

  // ================= the motel =================
  for(let x=-176;x<-116;x+=7)planter(x,574.4+(x<-157||x>-122?-2.4:0));
  for(let i=0;i<10;i++)put(-177.6,557.8+i*3.6,.5,Q,0,b=>b.box(0,.07,0,1.9,.14,.22,'#b9b5a6'),{gap:.05});          // wheel stops at the bays
  path([[-167,583],[-165,590],[-160,596.6]],1.4,CONCRETE,{wob:0});path([[-167,574],[-167,583]],1.4,CONCRETE,{wob:0,y:.08});
  path([[-168,600.5],[-149,600.5]],9.4,'#b9b5a6',{wob:0,y:.012});
  for(const[x,z,ry]of[[-163,606,Math.PI],[-159.5,606,Math.PI],[-154,605.8,Math.PI-.5],[-163,595.2,0],[-155,595,.2]])lounger(x,z,ry);umbrella(-161.2,606.4);umbrella(-152,595);
  ring(-169,-147.5,593,608.5,'chain',[[-160,593,2.5],[-147.5,601,2]]);
  put(-179.6,556,.55,Q,1.9,b=>{b.box(0,.95,0,.9,1.9,.7,'#a8382a');b.box(-.12,1.15,.36,.55,1.2,.02,'#22303a');for(let i=0;i<12;i++)b.cyl(-.3+(i%3)*.18,.75+(i>>2)*.3,.38,.045,.045,.16,['#c9a13a','#3f6a88','#d6d3c8'][i%3],7);b.box(.3,1.2,.36,.16,.4,.02,'#1d1f20')},{gap:.05});
  put(-179.6,591,.55,Q,1.1,b=>{b.box(0,.55,0,1,1.1,.7,'#d6d3c8');b.box(0,1.12,0,1.04,.06,.74,'#8d9490');b.box(0,.7,.36,.7,.1,.02,'#3f6a88')},{gap:.05});
  put(-170,586,.7,.5,1.2,b=>{b.box(0,.18,0,.7,.05,1.2,'#a5823a');for(const s of[-1,1]){for(const t of[-1,1])b.cyl(s*.3,.07,t*.5,.07,.07,.06,'#1f2122',8,1,0,Q);b.box(0,.95,s*.56,.04,1.55,.04,'#c9a13a')}b.cyl(0,1.72,0,.025,.025,1.15,'#c9a13a',7,1,Q);for(let i=0;i<4;i++)suitcase(b,0,.33+i*.24,-.1+(i%2)*.2,i+2,(i-2)*.12)});
  for(let i=0;i<6;i++)put(-145+hash(i,71)*22,590+hash(i,72)*7,.5,hash(i,73)*6,0,b=>suitcase(b,0,.12,0,i));
  for(const[x,z]of[[-121,585],[-121,579.5]]){put(x,z,1.1,0,.8,b=>{b.box(0,.74,0,1.5,.06,.8,'#8a6a48');for(const s of[-1,1]){b.box(0,.45,s*.68,1.5,.05,.28,'#8a6a48');b.box(s*.6,.36,0,.07,.72,.9,'#6e5138',0,0,s*.22)}})}

  // ================= the trailer park: every home has its own bit of ground =================
  for(const[x,z,s]of[[-645,-222,1],[-645,-205,1],[-645,-188,1],[-645,-171,1],[-588,-222,-1],[-588,-205,-1],[-588,-171,-1]]){const dz=z+5.5;
    path([[x+s*1.1,dz],[x+s*5,dz],[s>0?-622:-602,dz+1.5]],1.2,GRAVEL,{wob:.3});mailbox(x+s*8.6,dz-.6,s>0?Q:-Q);
    gas(s>0?x-5.6:x+5.6,z+2.5);planter(x+s*1.4,dz-2.8,Q);
    put(x+s*3,z+9.8,.4,s*Q+hash(x,z)-.5,.9,b=>{b.box(0,.42,0,.5,.04,.48,pick(x,z,['#3f6a88','#55753f','#a8563a']));b.box(0,.7,-.24,.5,.5,.03,'#c9c6ba',0,-.22);for(const e of[-.23,.23])b.box(e,.3,0,.03,.6,.46,'#9aa0a0')},{k:'p'});
    if(hash(z,x)<.6)for(let k=0;k<2;k++)put(x+s*(4+k*.9),z+1+k*.7,.15,s*Q+k,0,b=>{for(const e of[-.06,.06])b.box(e,.2,0,.015,.4,.015,'#c9a13a');b.ball(0,.46,0,.14,'#d6788a',.8,1,0,1);b.box(0,.62,.1,.04,.32,.04,'#d6788a',0,.5);b.ball(0,.78,.2,.065,'#d6788a',1,1,0,2)})}

  {const gate=(x,z,dir)=>{for(const e of[-3.4,3.4])put(x,z+e,.16,0,2,b=>{b.box(0,1,0,.22,2,.22,'#4a3626');b.box(0,2.06,0,.3,.1,.3,'#33261b')},{k:'m'});
      // one leaf of the gate, left standing open
      knock('b',x+dir*1.5,z-3.4,()=>{draw(x+dir*1.5,z-3.4,0,b=>{for(const h of[.35,1.15])b.box(0,h,0,2.8,.1,.05,'#5c432f');b.box(0,.75,0,3,.08,.04,'#5c432f',0,0,.28);for(let i=0;i<12;i++)b.box(-1.32+i*.24,.78,.03,.2,1.4,.03,tint('#8a6a4a',.8+hash(i,z)*.35))});boxSolid(x+dir*1.5,z-3.4,3,.14,1.5)})};
    // west of the road
    fence(-655,-229,-616,-229,'board');fence(-655,-229,-655,-150,'board');fence(-655,-150,-616,-150,'board',[[-626,-150,2]]);fence(-616,-229,-616,-150,'board',[[-616,-196,3.6]]);gate(-616,-196,-1);
    for(const z of[-207.5,-190.5,-173.5])fence(-655,z,-640,z,'board');
    // east of it
    fence(-599.5,-229,-576,-229,'board');fence(-576,-229,-576,-162,'board');fence(-599.5,-162,-576,-162,'board',[[-590,-162,2]]);fence(-599.5,-229,-599.5,-162,'board',[[-599.5,-187,3.6]]);gate(-599.5,-187,1);
    for(const z of[-207.5,-189.5,-173.5])fence(-591,z,-576,z,'board')}
  board(-616.5,-203,Math.PI/2,['PINEWOOD PARK','RESIDENTS ONLY'],'#6b4f33','#f0e6c8',2.2,.8,{top:2});

  // ================= the power station =================
  path([[420,551],[420,566],[420,573]],4.4,GRAVEL,{wob:.06});path([[420,573],[406,584],[402,586]],3,GRAVEL,{wob:.1});
  reel(411,628,.4);reel(413.5,630.5,2);reel(461,630,1.2);pipes(460,579,Q);pallets(399,604,.2);pallets(400,612,1.1);pallets(465-3,612,0);tank(380,610,0);loo(382,624,Q);
  for(const[x,z]of[[417,568],[423,568],[408,575],[450,634]])cone(x,z,hash(x,z)<.4);
  board(428,560,Math.PI,['KESTREL GRID','HARROW SUBSTATION 2'],'#d9d6c8','#33414a',3,1);

  // ================= the quarry =================
  path([[-556,-660],[-545,-662],[-528,-652],[-505,-648],[-484,-646],[-466,-642],[-456,-640]],3.6,'#746d5e',{wob:.15,y:.06});
  loo(-437,-628,-Q);tank(-438,-655,0);pipes(-447,-668,.3);pallets(-440,-622,.5);pallets(-442,-646,1.3);reel(-455,-622,1);for(const[x,z]of[[-452,-606],[-458,-610],[-466,-622],[-512,-650]])cone(x,z,hash(x,z)<.35);

  // big heaps of crushed stone, as high as a house, and loose stones round their feet
  {const haul=[[-556,-660],[-545,-662],[-528,-652],[-505,-648],[-484,-646],[-466,-642],[-456,-640],[-450,-606]],off=(x,z,r)=>haul.every(([a,b],i)=>{if(!i)return true;const[c,d]=haul[i-1],ex=a-c,ez=b-d,t=clamp(((x-c)*ex+(z-d)*ez)/(ex*ex+ez*ez),0,1);return Math.hypot(x-c-ex*t,z-d-ez*t)>r+2.5});
    const heap=(x,z,r,H,col,seed)=>{const n=22,rings=[[1,-.35],[.8,H*.22],[.55,H*.55],[.3,H*.8],[.07,H]],y=height(x,z),P=(k,i)=>{const a=(i%n)/n*6.283,q=rings[k][0]*r*(1+(hash(i%n+seed,k)-.5)*(k?.28:.18)),X=x+Math.sin(a)*q,Z=z+Math.cos(a)*q;return[X,(k?y+rings[k][1]*(1+(hash(k,i%n+seed)-.5)*.12):height(X,Z)-.3),Z]};
      for(let i=0;i<n;i++){const v=[];for(let k=0;k<rings.length-1;k++){const a=P(k,i),b=P(k,i+1),c=P(k+1,i),d=P(k+1,i+1);v.push(...a,...b,...d,...a,...d,...c)}v.push(...P(4,i),...P(4,i+1),x,y+H+.1,z);B(x,z).add(tri(v),ID,tint(col,.86+hash(i,seed)*.24))}
      for(let i=0;i<r*9;i++){const a=hash(i,seed)*6.283,q=r*(.75+hash(seed,i)*.5),X=x+Math.sin(a)*q,Z=z+Math.cos(a)*q,s=.08+hash(i,i+seed)*.22;B(x,z).box(X,height(X,Z)+s*.35+Math.max(0,r*.9-q)*H/r*.5,Z,s,s*.7,s,tint(col,.8+hash(i,7)*.4),a*3,hash(i,5))}
      block(x,z,r*.78,H*.45);block(x,z,r*.4,H*.9);grounds.heaps++};
    // where each is wanted, how wide, how high, and its stone
    [[-505,-622,8,6,'#8d8a80'],[-521,-610,6,4.4,'#9a927c'],[-487,-606,7,5.2,'#7e7d78'],[-472,-626,5,3.6,'#a39a80'],[-508,-672,7.5,5.5,'#8d8a80'],[-486,-676,6,4,'#9a927c'],[-527,-690,8.5,6.5,'#7e7d78'],[-578,-682,7,5,'#a39a80'],[-589,-630,6.5,4.6,'#8d8a80'],[-545,-622,9,6.8,'#87847a'],[-563,-610,5.5,3.8,'#9a927c'],[-430,-662,5.5,4,'#8d8a80']].forEach(([x0,z0,r,H,col],n)=>{
      for(let i=0;i<90;i++){const x=x0+Math.sin(i*2.4)*i*.35,z=z0+Math.cos(i*2.4)*i*.35;if(off(x,z,r*.9)&&free(x,z,r*.9,{verge:1.5,gap:.6})){heap(x,z,r,H,col,n*37+3);break}}})}

  // ================= Blackgate Prison: paths, a yard with lines on it, weights and beds of beans =================
  path([[549,-632],[580,-632],[607,-640],[607,-665]],3.4,CONCRETE,{wob:0});path([[607,-640],[634,-622],[651,-610]],2.6,CONCRETE,{wob:0});path([[580,-632],[577,-601]],2.2,CONCRETE,{wob:0});
  // grey paving instead of bare earth, and lines painted where men were counted
  for(let z=-694;z<-570;z+=6)path([[550,z+3],[698,z+3]],6,'#6f6e69',{wob:0,y:.016,flat:1});
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){const x=601+i*4.4,z=-660+j*3.6;for(const[a,c]of[[[x,z],[x+2,z]],[[x,z+2],[x+2,z+2]],[[x,z],[x,z+2]],[[x+2,z],[x+2,z+2]]])path([a,c],.12,'#c9a13a',{wob:0,y:.05})}
  path([[555,-627],[604,-636]],.18,'#c9a13a',{wob:0,y:.05});path([[555,-637],[604,-645]],.18,'#c9a13a',{wob:0,y:.05});
  // a second fence inside the wall, topped with razor wire, with the strip between them where nobody was allowed
  fence(554,-691,694,-691,'razor');fence(694,-691,694,-572,'razor');fence(694,-572,554,-572,'razor');fence(554,-572,554,-626,'razor');fence(554,-638,554,-691,'razor');
  // the exercise yard, caged in, with its gate left open
  fence(590,-606,590,-573,'razor',[[590,-590,2]]);fence(590,-606,594,-606,'razor');fence(646,-606,674,-606,'razor',[[660,-606,2]]);fence(674,-606,674,-573,'razor');
  // single cages by the cell block, for the men who could not be let out together
  for(let i=0;i<3;i++){const x=564+i*7;ring(x,x+6,-668,-659,'razor',[[x+3,-659,1]])}
  // floodlight masts
  for(const[x,z]of[[562,-652],[640,-654],[684,-634],[604,-602],[660,-602]])put(x,z,.35,0,11,b=>{b.cyl(0,5.5,0,.12,.22,11,'#5a6064',8);b.box(0,11,0,2.2,.12,.14,'#5a6064');for(let i=0;i<4;i++){b.box(-.9+i*.6,10.75,0,.4,.34,.3,'#33393b',0,.5);b.box(-.9+i*.6,10.68,.16,.32,.26,.02,'#0c0d0e',0,.5);fixtures.push({x:x-.9+i*.6,y:height(x,z)+10.68,z:z+.18,w:.32,h:.26,d:.02,rx:.5,c:'#e8e6d4'})}b.box(0,.15,0,.7,.3,.7,'#8f8d83')});
  // the bus that brought them in
  {const x=572,z=-616;if(free(x,z,2.2,{verge:.3})){draw(x,z,Q,b=>{b.bev(0,1.55,0,2.5,2,8.4,'#c9c6ba');b.box(0,1.2,0,2.53,.3,8.43,'#2f4a6a');for(let i=0;i<7;i++){b.box(0,2.05,-2.9+i*.95,2.53,.6,.72,'#22303a');for(const e of[-1,1])for(const h of[1.9,2.15])b.box(e*1.28,h,-2.9+i*.95,.02,.035,.74,'#8d928c')}b.box(0,1.95,4.22,2.2,.9,.03,'#22303a');for(const e of[-1,1])for(const t of[-2.8,2.8]){b.cyl(e*1.15,.5,t,.5,.5,.34,'#1f2122',12,1,0,Q);b.cyl(e*1.33,.5,t,.22,.22,.02,'#8d9490',10,1,0,Q)}b.box(0,.72,4.25,2.4,.24,.1,'#33393b');for(const e of[-.8,.8])b.box(e,1.05,4.23,.3,.2,.04,'#e8e6d4')});boxSolid(x,z,8.5,2.6,2.6)}}
  // benches to sit and watch from, and the warnings on the wire
  for(let k=0;k<2;k++){const x=652+k*9,z=-576;put(x,z,2,0,1.2,b=>{for(let i=0;i<3;i++){b.box(0,.42+i*.34,-i*.5,3.8,.07,.34,'#a5a8a8');for(const e of[-1.7,0,1.7])b.box(e,(.42+i*.34)/2,-i*.5,.07,.42+i*.34,.07,'#5a6064')}})}
  for(const[x,z,ry]of[[556.5,-660,Q],[620,-574.5,Math.PI],[691.5,-650,-Q],[588,-598,-Q]])board(x,z,ry,['STOP','NO PRISONERS BEYOND THIS FENCE'],'#d9d6c8','#a8281e',2,.8,{top:1.5});
  // rows of steel benches bolted down in the yard
  for(const[x,z,ry]of[[600,-598,0],[600,-593,0],[600,-588,0],[606,-594,0],[606,-589,0],[650,-598,0],[650,-592,0],[666,-598,Q],[666,-590,Q]])put(x,z,1,ry,.8,b=>{for(const t of[-.17,0,.17])b.box(0,.46,t,2,.05,.14,'#a5a8a8');for(const e of[-.8,.8]){b.box(e,.23,0,.08,.46,.08,'#5a6064');b.box(e,.02,0,.22,.04,.46,'#5a6064')}});
  for(const[x,z,ry]of[[600,-655,Q],[614,-655,-Q],[560,-616,0],[640,-602,0]])bench(x,z,ry);
  pallets(694,-610,0);pallets(694,-606,.4);pipes(694,-598,0);reel(690,-590,.7);
  // outside the gate: where visitors left the car, and the booth that turned them round
  for(let i=0;i<8;i++){const x=522+i*3,z=-652;path([[x,z-5],[x,z]],.12,'#cfcdc3',{wob:0,y:.05})}path([[522,-654.5],[543,-654.5]],10,'#55585a',{wob:0,y:.02});
  {const x=542,z=-622.5;if(free(x,z,1.3,{verge:.3})){draw(x,z,-Q,b=>{b.box(0,.55,0,1.8,1.1,1.8,'#8f8d83');for(const s of[-1,1])for(const t of[-1,1])b.box(s*.85,1.6,t*.85,.09,1.1,.09,'#5a6064');b.box(0,1.65,.88,1.6,.9,.03,'#2c4650');b.box(0,2.25,0,2.2,.16,2.2,'#5a6064')});boxSolid(x,z,1.8,1.8,2.2)}}
  for(const[x,z]of[[541,-627],[538,-627.4],[535,-637],[532,-636.6]])cone(x,z,hash(x,z)<.4);

  // ================= the airport =================
  fence(506,-336,736,-336,'chain');fence(506,336,736,336,'chain');fence(736,-336,736,336,'chain');fence(500,-336,500,-70,'chain');fence(500,70,500,336,'chain');
  for(let z=-264;z<=264;z+=24)for(const x of[676.6,711.4])put(x,z,.12,0,0,b=>{b.cyl(0,.14,0,.04,.05,.28,'#5a6064',7);b.ball(0,.34,0,.09,'#d9e4c8',1,1,0,1)});
  {let n=0;for(const[x,z,ry]of[[622,-50,.2],[630,-46,.35],[620,50,3],[628,46,2.8],[590,-52,1.6],[588,52,1.5]])if(cart(x,z,ry))n++;for(const[x,z]of[[616,-36],[636,-20],[640,24],[618,34],[596,-40],[634,58],[612,-56]])cone(x,z,hash(x,z)<.35)}
  for(const[x,z,ry]of[[612,-22,Q],[612,28,Q+.2]])if(free(x,z,1.5)){draw(x,z,ry,b=>{for(let i=0;i<10;i++)b.box(0,.3+i*.27,1.2-i*.27,1.2,.06,.34,'#a5a8a8');for(const s of[-1,1]){b.box(s*.66,1.7,-.05,.05,.08,3.9,'#c9a13a',0,.79);b.box(s*.55,.4,-.9,.1,.8,.1,'#5a6064');for(const t of[-1.3,1.3])b.cyl(s*.6,.2,t,.2,.2,.14,'#1f2122',10,1,0,Q)}b.box(0,.35,0,1.2,.12,2.9,'#3f6a88')});block(x,z,1.3,1.6)}
  tank(660,-40,0);tank(660,-46,0);tank(660,40,0);
  {const x=672,z=-296;if(free(x,z,.3)){draw(x,z,.6,b=>{b.cyl(0,2.6,0,.05,.09,5.2,'#d6d3c8',8);for(let i=0;i<5;i++)b.cyl(.25+i*.36,5.05-i*.07,0,.26-i*.035,.3-i*.035,.36,i%2?'#e6e4da':'#d4682a',10,1,0,Q-.18)});block(x,z,.2,5)}}
  board(496,16,-Q,['HARROW AIRPORT','DEPARTURES \u00b7 ARRIVALS'],'#3f6a88','#f0f2ee',3.6,1.3);

  buildScatter({inYard,free,block,boxSolid,draw,put,path,fence,board,blocked,roadGap,taken,tint,mat,scene});          // details.js
  for(const t of tiles.values())pieces.push({x:t.x,z:t.z,r:TILE*.72,g:null,rooms:null,fn:()=>t.n.play(part)});
}
