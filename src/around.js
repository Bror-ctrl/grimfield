// ---------- the country between the places: roadsides, woods, meadows, the lake shore and things to steer by ----------
// Like lived.js: nothing here is loot or can be searched, no box is added, and it all comes from its own seed, so it is the same on every PC.
// Solid and larger things go into the world's chunks. The small ones nobody bumps into go into meshes of their own, drawn only from near by
// and from nearer still with "Faster graphics" (plants.detail).
const around={solid:0,small:0,spots:[],shrooms:[]};          // what was placed, for the tests. spots: open meadow, where wildlife.js may put things

// far: the same again for everything beyond MID, with its own seed so that nothing inside moves
function buildAround({scene,mat,at,tint},far=false){
  const EDGE=far?HALF:MID,R=rng(far?7117:4242),pick=a=>a[R()*a.length|0],Q=Math.PI/2,CELL2=60,cells=new Map(),nowhere=new Notes();
  const TILE=70,tiles=new Map(),note=(x,z,k)=>{if(rectD(x,z,...DUG)<1.5&&z<-700.4){nowhere.M=null;return nowhere}const i=Math.floor(x/TILE),j=Math.floor(z/TILE),n=i+','+j;let t=tiles.get(n);if(!t)tiles.set(n,t={x:(i+.5)*TILE,z:(j+.5)*TILE,big:new Notes(),small:new Notes()});t[k].M=null;return t[k]};
  if(far)at=(x,z)=>note(x,z,'big');
  const small=(x,z)=>{if(far){around.small++;return note(x,z,'small')}const i=Math.floor(x/CELL2),j=Math.floor(z/CELL2),k=i+','+j;let c=cells.get(k);if(!c){cells.set(k,c=new BigBuild());c.cx=(i+.5)*CELL2;c.cz=(j+.5)*CELL2}c.M=null;around.small++;return c};
  const keep=[...dwellings.map(h=>[h.x-h.w/2-6,h.x+h.w/2+6,h.z-h.d/2-6,h.z+h.d/2+6]),[-52,2,168,210],[195,235,75,115],[-240,-200,110,150],[100,140,-260,-220],   // houses, and the trading post and bandit camps
    [68,122,-118,-62],[-124,-68,-104,-48],[-96,-74,74,96],[250,400,-394,-248],[-112,-22,-372,-286],[76,142,308,366],[300,345,310,346],[-376,-236,236,356],[176,206,-208,-176],[420,446,-76,-44],...PADS.filter(p=>p[4]??true).map(p=>p.slice(0,4)).filter(p=>far&&Math.max(Math.abs(p[0]),Math.abs(p[1]),Math.abs(p[2]),Math.abs(p[3]))>MID)];
  const roadGap=(x,z)=>{const q=roadAt(x,z);return Math.min(q?q.d-q.hw:99,roadD(x,z)-6)};          // metres clear of the nearest road and pavement
  // room for something r wide? No wall, tree, car, search box, loot, pier or road in the way, and ground that is not too steep
  function free(x,z,r,o={}){if(Math.max(Math.abs(x),Math.abs(z))>EDGE-16)return false;if(!o.wet&&(deepWater(x,z)||lakeD(x,z)<r+1))return false;
    if(roadGap(x,z)<r+(o.verge??1.5)||laneAt(x,z,r+.3))return false;if(keep.some(q=>x>q[0]-r&&x<q[1]+r&&z>q[2]-r&&z<q[3]+r))return false;
    const y=height(x,z);for(const[a,b]of[[r,0],[-r,0],[0,r],[0,-r]])if(Math.abs(height(x+a,z+b)-y)>.12+r*(o.slope??.22))return false;
    for(let i=gi(x-r-2);i<=gi(x+r+2);i++)for(let j=gi(z-r-2);j<=gi(z+r+2);j++)for(const c of grid[j*GN+i])if(c.r?Math.hypot(c.x-x,c.z-z)<c.r+r+.5:x>c.x0-r-.5&&x<c.x1+r+.5&&z>c.z0-r-.5&&z<c.z1+r+.5)return false;
    const far=(L,m)=>!L.some(q=>Math.abs(q.x-x)<m+r&&Math.abs(q.z-z)<m+r);return far(loot,2)&&far(boxes,2.5)&&far(pumps,2)&&far(carSpots,5)&&!DECKS.some(d=>x>d.x0-r-2&&x<d.x1+r+2&&z>d.z0-r-2&&z<d.z1+r+2)}
  // b for a solid thing at x,z, turned ry; y is the ground
  const big=(x,z,ry=0)=>{const b=at(x,z);b.M=mat4(x,height(x,z),z,1,1,1,ry);around.solid++;return b},tiny=(x,z,ry=0)=>{const b=small(x,z);b.M=mat4(x,height(x,z),z,1,1,1,ry);return b};
  const block=(x,z,r,h)=>solid({x,z,r,y0:height(x,z)-.5,y1:height(x,z)+h});
  const rockG=[0,1,2].map(s=>{const g=new THREE.IcosahedronGeometry(1,0),p=g.attributes.position;for(let k=0;k<p.count;k++){const q=.75+hash(Math.round(p.getX(k)*40)+s*9,Math.round(p.getZ(k)*40)+Math.round(p.getY(k)*40))*.45;p.setXYZ(k,p.getX(k)*q,p.getY(k)*q*.68,p.getZ(k)*q)}return g});
  const rock=(b,x,y,z,s,c='#858880')=>b.add(rockG[(x*7+z*3|0)&1?1:R()*3|0],mat4(x,y+s*.2,z,s,s,s,R()*6),tint(c,.82+R()*.3),.08);
  const word=(lines,w,h,bg,fg)=>{const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const q=c.getContext('2d');q.fillStyle=bg;q.fillRect(0,0,512,c.height);q.fillStyle=fg;q.textAlign='center';q.textBaseline='middle';
    lines.forEach((t,i)=>{q.font='700 '+Math.round(c.height/(lines.length+.6)*(i?.7:.95))+'px "Barlow Condensed","Bahnschrift","Arial Narrow",Arial,sans-serif';q.fillText(t,256,c.height*(i+.7)/(lines.length+.4),480)});for(let i=0;i<220;i++){q.fillStyle='rgba(60,44,30,'+(.05+hash(i,w)*.2)+')';q.fillRect(hash(i,1)*512,hash(i,2)*c.height,2+hash(i,3)*9,2+hash(i,4)*5)}
    const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshLambertMaterial({map:t}))};

  // ================= things you can steer by =================
  // pick the first clear spot near where it was meant to stand
  const near=(x,z,r,o)=>{for(let i=0;i<60;i++){const a=i*2.4,d=i*.8,X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;if(free(X,Z,r,o))return[X,Z]}return null};
  const land=(x,z,r,f,o)=>{const s=near(x,z,r,o);if(s){f(...s);keep.push([s[0]-r,s[0]+r,s[1]-r,s[1]+r])}};
  // wind pumps
  for(const[x,z]of[[-210,60],[150,160],[-140,-170],[255,-90],[-250,180],[60,-260]])land(x,z,2.6,(X,Z)=>{const b=big(X,Z,hash(X,Z)*6),H=9;for(const s of[-1,1])for(const t of[-1,1])b.box(s*.75,H/2,t*.75,.12,H+.2,.12,'#7d8280',0,-t*.085,s*.085);for(let y=1.6;y<H;y+=2.2){const w=1.5-y*.14;for(const s of[-1,1]){b.box(0,y,s*w*.5+s*.02,w+.15,.06,.06,'#6d7270');b.box(s*w*.5+s*.02,y,0,.06,.06,w+.15,'#6d7270')}}
    b.box(0,H+.25,0,.35,.35,.8,'#6a6f68');for(let i=0;i<14;i++){const a=i/14*6.283;if(i===3)continue;b.box(Math.cos(a)*.95,H+.25+Math.sin(a)*.95,.52,1.25,.3,.03,'#c3c6bd',0,0,a)}b.cyl(0,H+.25,.52,.18,.18,.14,'#5a5f5c',8,1,Q);b.box(0,H+.3,-1.15,.04,.8,1.1,'#a8443a');b.box(0,H+.25,-.55,.05,.05,.6,'#5a5f5c');
    b.cyl(1.5,.4,0,.8,.8,.8,'#8d8a7e',10);b.cyl(1.5,.805,0,.7,.7,.02,'#3f5a66',10);b.M=null;solid({x:X,z:Z,r:1.1,y0:height(X,Z)-1,y1:height(X,Z)+H});const c=Math.cos(hash(X,Z)*6),s=Math.sin(hash(X,Z)*6);block(X+1.5*c,Z-1.5*s,.8,.85)});
  if(!far){
  // water towers over the towns
  for(const[x,z,t]of[[-46,48,'GRIMFIELD'],[250,296,'MILLBROOK'],[-48,262,'SOUTHGATE']])land(x,z,3,(X,Z)=>{const b=big(X,Z);for(const s of[-1,1])for(const u of[-1,1]){b.box(s*1.7,4.5,u*1.7,.22,9.2,.22,'#6a6f70',0,-u*.045,s*.045)}for(const y of[2.5,5.5])for(const s of[-1,1]){b.box(0,y,s*1.72,3.5,.08,.08,'#6a6f70',0,0,.45*s);b.box(s*1.72,y,0,.08,.08,3.5,'#6a6f70',0,.45*s)}
    b.box(0,9.1,0,7,.25,7,'#5f6668');for(const s of[-1,1])for(const u of[-1,1])b.box(s*2.5,8.35,u*2.5,.12,1.9,.12,'#6a6f70',0,-u*.9,s*.9);b.cyl(0,11,0,2.3,2.3,3.6,'#a9b4b4',14);b.cyl(0,13.4,0,.25,2.45,1.3,'#7c8c90',14);b.cyl(0,9.9,0,2.34,2.34,.14,'#7c4a3a',14);b.cyl(0,12.2,0,2.34,2.34,.14,'#7c4a3a',14);b.M=null;{const Y=height(X,Z)+9.225;if(!still)solid({x:X,z:Z,r:2.3,y0:Y,y1:Y+4,up:1});lookout(b,X,Z,Y,3.5,-Q,'#7d8280',{rail:(b,x,z,hor,L)=>{for(const h of[.5,1])b.box(x,Y+h,z,hor?L:.05,.05,hor?.05:L,'#7d8280');const n=Math.round(L/1.4);for(let i=0;i<=n;i++){const q=-L/2+L*i/n;b.box(x+(hor?q:0),Y+.5,z+(hor?0:q),.05,1,.05,'#7d8280')}},bars:1});WATCH.push({x:X,z:Z,y:Y,half:3.5,loot:[[2.9,2.9,'town'],[-2.9,-2.9,'mil']]})}for(const s of[-1,1])for(const u of[-1,1])solidBox(X+s*1.7,Z+u*1.7,.4,.4,height(X,Z)-1,height(X,Z)+9);
    for(const s of[1,-1]){const m=word([t],3.4,.8,'#a9b4b4','#2f3a3c');m.position.set(X,height(X,Z)+11,Z+s*2.36);if(s<0)m.rotation.y=Math.PI;late(scene,m,X,Z,4)}});
  // lone chimneys and burnt timbers: what is left of cabins
  for(const[x,z]of[[-110,40],[120,-150],[-180,90],[230,60],[-60,-210],[80,270],[-280,140],[300,-60],[160,40],[-120,-270],[390,230],[-400,-230]])land(x,z,4,(X,Z)=>{const ry=hash(Z,X)*6,b=big(X,Z,ry),c=Math.cos(ry),s=Math.sin(ry),put=(px,pz,w,d,h)=>solidBox(X+px*c+pz*s,Z-px*s+pz*c,w,d,height(X,Z)-1,height(X,Z)+h);
    b.box(0,.06,0,6,.14,5,'#5f5b52');for(let i=0;i<11;i++)b.box(-2.2+i*.42,1.2+i*0,-2.2,.01,.01,.01,'#2a2420');for(let y=0;y<14;y++)b.box(-2.3,.2+y*.34,0,.9+(y<4?.3:0),.33,1+(y<4?.4:0),tint('#80463a',.7+hash(y,X)*.4));b.box(-1.86,.5,0,.06,.8,.7,'#141210');put(-2.3,0,1.2,1.2,4.8);
    for(const[px,pz,h]of[[2.8,2.3,2.2],[2.8,-2.3,1.1],[-2.8,2.3,1.6]]){b.box(px,h/2,pz,.22,h,.22,'#231d18');put(px,pz,.3,.3,h)}b.box(.6,.24,1.1,4.2,.16,.2,'#2a2019',.4);b.box(1,.22,-.9,3.4,.16,.2,'#231d18',-.7);b.box(.2,.17,.2,.2,.1,3.6,'#2f241c',.3);for(let i=0;i<14;i++)b.box((hash(i,X)-.5)*5,.16,(hash(i,Z)-.5)*4,.2+hash(i,i)*.4,.08,.16,i%3?'#3a322b':'#80463a',i)},{slope:.08});
  // hunting stands at the edge of the woods
  for(const[x,z]of[[-200,-200],[140,-300],[-300,-260],[200,130],[-150,130],[260,-150],[-90,190],[420,170],[-420,-60],[40,420]])land(x,z,2.2,(X,Z)=>{const ry=hash(X,Z)*6,b=big(X,Z,ry),g=height(X,Z),Y=g+3.15,si=Math.sin(ry),co=Math.cos(ry),W=(u,v)=>[X+u*co+v*si,Z-u*si+v*co];
    for(const s of[-1,1])for(const t of[-1,1]){b.box(s*1,1.55,t*1,.14,3.3,.14,'#5f4630',0,-t*.09,s*.09);const[x,z]=W(s*1.05,t*1.05);solid({x,z,r:.12,y0:g-1,y1:g+2.9})}b.box(0,3.09,0,2.1,.12,2.1,'#7a5a3c');for(const s of[-1,1]){b.box(s*1.01,3.65,0,.06,.95,2.1,'#6e4c30');b.box(s*.73,3.65,1.01,.6,.95,.06,'#6e4c30')}b.box(0,3.65,-1.01,2.1,.95,.06,'#6e4c30');
    b.roof(0,5.25,0,2.6,.6,2.6,'#4a5236');for(const s of[-1,1])for(const t of[-1,1])b.box(s*.98,4.65,t*.98,.07,1.2,.07,'#5f4630');b.M=null;
    loft({x:X,z:Z,r:1.05,y:Y});solid({x:X,z:Z,r:1,y0:Y-.15,y1:Y,up:1});for(let i=0;i<24;i++){const a=i/24*6.283,k=Math.max(Math.abs(Math.sin(a)),Math.abs(Math.cos(a))),u=Math.sin(a)/k*1.01,v=Math.cos(a)/k*1.01;if(v>.9&&Math.abs(u)<.45)continue;const[x,z]=W(u,v);solid({x,z,r:.14,y0:Y,y1:Y+.95,up:1})}
    const l=W(0,1.48),t=W(0,.35);ladder(b,...l,ry+Math.PI,height(...l),Y,t,'#8d7150',{up:.9});if(hash(Z,X)<.6)WATCH.push({x:X,z:Z,y:Y,half:1,loot:[[.1,-.3,'town']]})});
  // power lines marching over the hills
  for(const line of[[[-440,120],[-300,170],[-190,120],[-120,190]],[[450,120],[330,120],[250,180],[150,200]],[[140,-440],[150,-330],[110,-250]]]){let prev=null;for(let i=0;i<line.length-1;i++){const[a,c]=line[i],[e,f]=line[i+1],n=Math.round(Math.hypot(e-a,f-c)/44),ry=Math.atan2(e-a,f-c);
      for(let k=0;k<n;k++){const X=lerp(a,e,k/n),Z=lerp(c,f,k/n);if(!free(X,Z,1.6,{slope:.5})){prev=null;continue}const b=big(X,Z,ry),y=height(X,Z);for(const s of[-1,1])for(const t of[-1,1])b.box(s*.55,5.5,t*.55,.1,11.2,.1,'#8b918c',0,-t*.045,s*.045);for(let h=2;h<11;h+=2.2){const w=1.15-h*.085;for(const s of[-1,1]){b.box(0,h,s*w*.5,w+.2,.05,.05,'#7d8280',0,0,.6);b.box(s*w*.5,h,0,.05,.05,w+.2,'#7d8280',0,.6)}}b.box(0,11.1,0,3.6,.12,.14,'#8b918c');for(const s of[-1.7,0,1.7])b.cyl(s,11.28,0,.05,.07,.25,'#c9ccc4',6);b.M=null;solidBox(X,Z,1.2,1.2,y-1,y+11);
        const top=[X,y+11.4,Z];if(prev&&Math.hypot(prev[0]-X,prev[2]-Z)<60)for(const s of[-1.7,1.7]){const ox=Math.cos(ry)*s,oz=-Math.sin(ry)*s,P=t=>[lerp(prev[0],top[0],t)+ox,lerp(prev[1],top[1],t)-4.5*t*(1-t),lerp(prev[2],top[2],t)+oz];
          for(let j=0;j<6;j++){const p=P(j/6),q=P((j+1)/6),dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2],l=Math.hypot(dx,dy,dz),w=at((p[0]+q[0])/2,(p[2]+q[2])/2);w.box((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2,.025,.025,l,'#1d1f20',Math.atan2(dx,dz),-Math.asin(dy/l))}}
        prev=top}}}

  }
  // ================= along the roads =================
  let boards=0;const BOARDS=[['EDEN FOODS','FRESH EVERY DAY','#c9a64c','#3b2a18'],['VISIT HOLLOW LAKE','CABINS TO LET','#3f6a88','#eef0ea'],['STAY HOME','STAY SAFE','#d9d2bc','#7a261f'],['DUNN MOTORS','WE BUY ANY CAR','#a8443a','#eef0ea'],['GRIMFIELD FAIR','SATURDAY 12 JUNE','#57705a','#efece0'],['ARE YOU READY?','HE IS COMING','#26292b','#e6e1d3']];
  for(const road of ROADS){if(road.old||road.own||!!road.out!==far)continue;const P=road.pts,paved=!road.dirt,hw=road.hw;let d=0,nPost=9,nPole=20,nThing=30+R()*30,nBoard=90+R()*120,prevPole=null;
    for(let i=0;i<P.length-1;i++){const[ax,az]=P[i],[bx,bz]=P[i+1],l=Math.hypot(bx-ax,bz-az);if(!l)continue;const dx=(bx-ax)/l,dz=(bz-az)/l,along=Math.atan2(dx,dz);
      // a point s metres to the side of the road, t metres into this piece
      const side=(t,s)=>[ax+dx*t+dz*s,az+dz*t-dx*s];
      for(;d+l>nPost;nPost+=paved?16:40){const t=nPost-d,s=(Math.round(nPost/16)%2?1:-1)*(hw+1.3),[X,Z]=side(t,s);if(!free(X,Z,.15,{verge:.8,slope:1}))continue;knock(paved?'s':'m',X,Z,()=>{const b=big(X,Z,along);
        if(paved){const lean=hash(X,Z)<.12?.35:0;b.box(0,.45,0,.1,.95,.12,'#d9d6c8',0,0,lean);b.box(-lean*.7,.75,.065,.06,.14,.01,'#c5522a',0,0,lean)}else{b.box(0,.55,0,.14,1.15,.14,'#6b5239');b.box(0,1.14,0,.16,.05,.16,'#54412c')}block(X,Z,.09,.9)})}
      if(paved)for(;d+l>nPole;nPole+=32){const[X,Z]=side(nPole-d,hw+4.2);if(!free(X,Z,.4,{verge:3,slope:.8})){prevPole=null;continue}const y=height(X,Z),b=big(X,Z,along);b.cyl(0,3.9,0,.11,.17,8.2,'#584331',6);b.box(0,7.4,0,2,.12,.14,'#4d3a2b');for(const s of[-.85,0,.85])b.cyl(s,7.56,0,.05,.06,.16,'#a9b0a8',5);b.M=null;block(X,Z,.2,8);
        const top=[X,y+7.6,Z];if(prevPole&&Math.hypot(prevPole[0]-X,prevPole[2]-Z)<40)for(const s of[-.85,.85]){const ox=dz*s,oz=-dx*s,Pn=u=>[lerp(prevPole[0],X,u)+ox,lerp(prevPole[1],top[1],u)-2.6*u*(1-u),lerp(prevPole[2],Z,u)+oz];
          for(let j=0;j<4;j++){const p=Pn(j/4),q=Pn((j+1)/4),ex=q[0]-p[0],ey=q[1]-p[1],ez=q[2]-p[2],L=Math.hypot(ex,ey,ez),w=at((p[0]+q[0])/2,(p[2]+q[2])/2);w.M=null;w.box((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2,.022,.022,L,'#1d1f20',Math.atan2(ex,ez),-Math.asin(ey/L))}}
        prevPole=top}
      for(;d+l>nThing;nThing+=34+R()*46){const t=nThing-d,s=R()<.5?1:-1,kind=R()*7|0,[X,Z]=side(t,s*(hw+2.6)),[ox,oz]=side(t,s*R()*hw*.6),y=height(ox,oz);
        if(kind===0){const b=small(ox,oz);for(const e of[-.75,.75]){let px=ox+dz*e,pz=oz-dx*e,a=along;for(let k=0;k<6;k++){a+=(hash(k,ox)-.5)*.22;const nx=px+Math.sin(a)*1.3,nz=pz+Math.cos(a)*1.3;b.box((px+nx)/2,height((px+nx)/2,(pz+nz)/2)+.075,(pz+nz)/2,.2,.006,1.34,'#1b1c1d',a);px=nx;pz=nz}}}
        else if(kind===1){if(!free(X,Z,1,{verge:.8}))continue;const b=tiny(X,Z,R()*6);for(let k=0;k<4;k++){const a=k*1.7;b.box(Math.sin(a)*.4,.09+k*.02,Math.cos(a)*.4,.07,.07,1.1+R(),'#4d3a2b',a,.08)}b.box(.2,.14,.1,.3,.02,.2,'#5e5a30',1)}
        else if(kind===2){const b=small(ox,oz),yy=y+.08;b.cyl(ox,yy+.09,oz,.34,.34,.18,'#222425',12,1,0,.04);b.cyl(ox,yy+.095,oz,.18,.18,.19,'#0f1011',9);for(let k=0;k<12;k++)b.box(ox+(hash(k,ox)-.5)*3,yy+.01,oz+(hash(k,oz)-.5)*3,.08+hash(k,k)*.14,.015,.07,k%3?'#a9bdc2':'#2a2b2c',k)}
        else if(kind===3){if(!free(X,Z,.8,{verge:.8}))continue;const b=big(X,Z,along+(s>0?-Q:Q));b.box(0,.55,0,.1,1.15,.06,'#e6e1d3');b.box(0,.85,0,.62,.1,.07,'#e6e1d3');for(let k=0;k<9;k++){const a=k*.7;b.box(Math.cos(a)*.28,.07,.22+Math.sin(a)*.18,.08,.09,.08,['#c9a13a','#a8382a','#d9d6e0','#7a5a9a'][k%4],a)}b.box(.28,.16,.12,.07,.22,.07,'#d9d2bc');b.box(-.3,.05,.15,.3,.02,.22,'#c9c3ae',.4);b.M=null;block(X,Z,.18,1.1)}
        else if(kind===4){if(!free(X,Z,.9,{verge:.8}))continue;const b=big(X,Z,R()*6);knock('t',X,Z,()=>{b.box(0,.42,0,.62,.04,.9,'#8d9490',0,0,1.5);for(const e of[-.3,.3])for(let k=0;k<4;k++){b.box(.14+k*.16,.42+e*0,e*1.5,.015,.015,.015,'#8d9490')}for(let k=0;k<6;k++)b.box(.25,.2+k*.09,0,.5,.014,.86,'#8d9490');for(const e of[-.42,.42]){b.box(.25,.42,e,.52,.5,.014,'#7d8486');b.cyl(.55,.14,e,.09,.09,.05,'#222425',8,1,0,Q)}b.box(-.07,.9,0,.04,.04,.9,'#a8382a');b.M=null;block(X,Z,.4,.75)})}
        else if(kind===5){if(!free(X,Z,1.4,{verge:1}))continue;const b=big(X,Z,along+R()*.4-.2),c=pick(['#6b4038','#44574f','#5a5346']);b.bev(0,.3,0,.85,.34,1.9,c);b.bev(-.34,.66,0,.24,.6,1.9,c);for(const e of[-1,1])b.bev(0,.5,e*.86,.85,.3,.2,c);b.bev(.08,.52,.4,.55,.14,.7,tint(c,1.15));b.box(.5,.08,-.5,.5,.14,.7,tint(c,1.1),.5,0,.2);b.M=null;solidBox(X,Z,1.2,1.9,height(X,Z)-.5,height(X,Z)+.9)}
        else{if(!free(X,Z,.8,{verge:.8}))continue;const b=big(X,Z,along+Math.PI+(R()-.5)*.6);knock('s',X,Z,()=>{for(const e of[-.5,.5])b.box(e,.55,0,.07,1.1,.07,'#7d8280',0,(R()-.5)*.25);b.box(0,1.1,.04,1.25,.75,.03,pick(['#d9b23a','#2f5d46','#d9d6c8']),0,0,(R()-.5)*.18);b.box(0,1.2,.06,.8,.09,.01,'#26282a');b.box(0,.98,.06,.6,.09,.01,'#26282a');for(let k=0;k<3;k++)b.cyl(-.3+k*.3+R()*.1,.95+R()*.3,.062,.028,.028,.01,'#0f1011',6,1,Q);b.M=null;solidBox(X,Z,1,.4,height(X,Z)-.5,height(X,Z)+1.4)})}}
      for(;d+l>nBoard;nBoard+=170+R()*140){if(!paved||boards>=9)break;const s=R()<.5?1:-1,[X,Z]=side(nBoard-d,s*(hw+7.5));if(!free(X,Z,3,{verge:3,slope:.25}))continue;const[t1,t2,bg,fg]=BOARDS[boards++%BOARDS.length],ry=along+(s>0?Math.PI+.5:-.5),b=big(X,Z,ry),y=height(X,Z);
        for(const e of[-2,2]){b.box(e,1.8,-.14,.2,3.8,.2,'#55483a');b.box(e,1.6,-.7,.1,3,.1,'#55483a',0,.4)}b.box(0,4.2,-.06,6.2,2.5,.1,'#6a6f68');b.box(0,2.86,.2,6,.06,.5,'#55483a');for(let k=0;k<4;k++)b.box(-2.4+k*1.6,5.6,.25,.3,.08,.2,'#3a3c3c');b.M=null;const c=Math.cos(ry),q=Math.sin(ry);for(const e of[-2,2])block(X+e*c,Z-e*q,.25,5);
        const m=word([t1,t2],6,2.3,bg,fg);m.position.set(X+q*.02,y+4.2,Z+c*.02);m.rotation.y=ry;late(scene,m,X,Z,6)}
      d+=l}
    // wooden fence runs beside the tracks and some stretches of road
    for(let k=12;k<P.length-14;k+=30+(R()*30|0)){const s=R()<.5?1:-1;let last=null;for(let j=k;j<k+12;j+=1){const[ax,az]=P[j],[bx,bz]=P[j+1],l=Math.hypot(bx-ax,bz-az)||1,X=ax+(bz-az)/l*s*(hw+6),Z=az-(bx-ax)/l*s*(hw+6);
        if(!free(X,Z,.25,{verge:3,slope:1})){last=null;continue}let me_;knock('r',X,Z,()=>{me_=knocking;const b=big(X,Z);b.box(0,.55,0,.16,1.2,.16,'#6b5239');b.M=null;block(X,Z,.1,1.1)});
        if(last){const[px,pz]=last,ex=X-px,ez=Z-pz,L=Math.hypot(ex,ez),y0=height(px,pz),y1=height(X,Z);if(L<5&&free((px+X)/2,(pz+Z)/2,.2,{verge:2,slope:1}))knock('r',(px+X)/2,(pz+Z)/2,()=>{me_.with.push(knocking);last[2].with.push(knocking);for(const h of[.45,.85]){if(hash(px+h,pz)<.12)continue;const w=at((px+X)/2,(pz+Z)/2);w.M=null;w.box((px+X)/2,(y0+y1)/2+h,(pz+Z)/2,.06,.12,Math.hypot(L,y1-y0),'#8a7050',Math.atan2(ex,ez),-Math.atan2(y1-y0,L))}
            for(let q=1;q<4;q++){const mx=px+ex*q/4,mz=pz+ez*q/4;solid({x:mx,z:mz,r:.12,y0:lerp(y0,y1,q/4)-.5,y1:lerp(y0,y1,q/4)+1})}})}last=[X,Z,me_]}}
  }

  // ================= woods and open ground, everywhere else =================
  const snag=(x,z)=>{const b=big(x,z,R()*6),h=2.5+R()*3.5;b.cyl(0,h/2-.1,0,.09,.2,h,'#6f675a',6);for(let i=0;i<4;i++){const y=h*(.45+i*.15),a=i*2.3,l=.6+R()*.9;b.box(Math.sin(a)*l*.4,y+l*.25,Math.cos(a)*l*.4,.07,l,.07,'#6f675a',a,.8)}b.M=null;block(x,z,.2,h)};
  const logpile=(x,z)=>{const ry=R()*6,b=big(x,z,ry);for(let k=0;k<2;k++)for(let i=0;i<3-k;i++){b.cyl((i-(2-k)/2)*.34,.18+k*.3,0,.17,.17,2,tint('#584433',.85+R()*.3),8,1,Q);for(const s of[-1,1])b.cyl((i-(2-k)/2)*.34,.18+k*.3,s*1.005,.13,.13,.02,'#b08a5a',8,1,Q)}b.cyl(1.2,.25,.3,.24,.27,.5,'#54402f',9);b.cyl(1.2,.505,.3,.22,.23,.02,'#b08a5a',9);b.M=null;const c=Math.cos(ry),s=Math.sin(ry);for(const t of[-.6,0,.6])block(x+s*t,z+c*t,.55,.7);block(x+1.2*c+.3*s,z-1.2*s+.3*c,.28,.55)};
  // mushrooms can be picked, so forage.js draws them. The same numbers are drawn from R as before, so nothing else moves
  const mushrooms=(x,z)=>{R();for(let i=0;i<6;i++){R();R();R();R()}around.shrooms.push([x,z])};
  const branches=(x,z)=>{const b=tiny(x,z,R()*6);for(let i=0;i<5;i++){const a=R()*3,X=(R()-.5)*1.6,Z=(R()-.5)*1.6;b.box(X,.05,Z,.05,.05,.5+R()*.9,'#4d3a2b',a);b.box(X+Math.sin(a+.8)*.15,.05,Z+Math.cos(a+.8)*.15,.035,.035,.35,'#54412c',a+.8)}for(let i=0;i<6;i++)b.box((R()-.5)*2,.025,(R()-.5)*2,.08,.01,.06,pick(['#7c6431','#8a5a2c','#5e5a30']),R()*3)};
  const bones=(x,z)=>{const b=tiny(x,z,R()*6),c='#d9d2bc';b.box(0,.09,0,.06,.06,1,c);for(let i=0;i<6;i++)for(const s of[-1,1])b.box(s*.15,.09,-.25+i*.11,.3,.025,.025,c,0,0,-s*.45);b.bev(0,.11,.66,.18,.15,.28,c);for(const s of[-1,1]){b.box(s*.12,.24,.62,.025,.28,.025,'#a89878',0,0,-s*.6);b.box(s*.24,.33,.62,.025,.16,.025,'#a89878',0,0,s*.2)}b.box(.35,.03,-.4,.5,.04,.05,c,.7);b.box(-.4,.03,.2,.45,.04,.05,c,-.4)};
  const rocks=(x,z)=>{const s=.55+R()*.7,b=big(x,z);b.M=null;const y=height(x,z);rock(b,x,y,z,s);block(x,z,s*.8,s*.7);for(let i=0;i<4;i++){const a=R()*6.3,d=s+.2+R()*.7,X=x+Math.sin(a)*d,Z=z+Math.cos(a)*d;rock(small(X,Z),X,height(X,Z),Z,.1+R()*.22)}};
  const flowers=(x,z)=>{const c=pick(['#e0c050','#d9d6e8','#b65a5a','#8a7ac0','#e8a24a']),b=tiny(x,z);for(let i=0;i<22;i++){const a=R()*6.3,d=Math.sqrt(R())*1.4,X=Math.sin(a)*d,Z=Math.cos(a)*d,h=.18+R()*.22,y=height(x+X,z+Z)-height(x,z);b.box(X,y+h/2,Z,.012,h,.012,'#5f7434');b.box(X,y+h,Z,.08,.02,.08,c,a);b.box(X,y+h+.015,Z,.03,.012,.03,'#e8c040')}};
  const bale=(x,z)=>{const ry=R()*6,b=big(x,z,ry);b.cyl(0,.66,0,.7,.7,1.2,'#c2a352',11,1,0,Q);for(const s of[-1,1]){b.cyl(s*.61,.66,0,.5,.5,.02,'#b09244',10,1,0,Q);b.cyl(s*.62,.66,0,.24,.24,.02,'#c9ac5c',8,1,0,Q)}b.M=null;block(x,z,.72,1.35)};
  const trough=(x,z)=>{const ry=R()*6,b=big(x,z,ry);for(const s of[-1,1]){b.box(s*.3,.34,0,.06,.36,1.8,'#7d6a4f');b.box(0,.34,s*.9,.66,.36,.06,'#7d6a4f');for(const t of[-1,1])b.box(s*.27,.1,t*.75,.1,.24,.1,'#54412c')}b.box(0,.18,0,.6,.05,1.8,'#6b5239');b.box(0,.36,0,.54,.015,1.72,'#3f5a66');b.M=null;const c=Math.cos(ry),s=Math.sin(ry);for(const t of[-.55,0,.55])block(x+s*t,z+c*t,.36,.52)};
  const plough=(x,z)=>{const b=big(x,z,R()*6),c='#7a452b';b.box(0,.45,0,.09,.09,1.9,c,0,.08);for(let i=0;i<3;i++){b.box(.16,.24,-.55+i*.5,.05,.42,.06,c,0,0,.7);b.box(.34,.08,-.55+i*.5,.2,.14,.34,'#6a4434',.5,0,.4)}for(const s of[-1,1])b.cyl(s*.36,.28,.8,.28,.28,.07,'#3a2c24',10,1,0,Q);b.box(0,.3,.8,.76,.06,.06,c);b.M=null;block(x,z,.6,.7)};
  const wall=(x,z)=>{const ry=R()*6,b=big(x,z,ry),c=Math.cos(ry),s=Math.sin(ry),y=height(x,z);for(let i=0;i<9;i++){const t=(i-4)*.52,X=x+s*t,Z=z+c*t,yy=height(X,Z);if(hash(i,x)<.15)continue;const w=at(X,Z);w.M=null;rock(w,X,yy,Z,.34,'#8b8a82');if(hash(i,z)<.7)rock(w,X+.04,yy+.3,Z,.25,'#7c7d77');block(X,Z,.3,.7)}b.M=null};
  const camp=(x,z)=>{const ry=R()*6,b=big(x,z,ry),col=pick(['#4f6a4a','#7a5a3a','#44607a','#8a4a42']);b.roof(-1.6,0,0,2.4,.7,2,col);b.box(-1.2,.55,.6,1.4,.03,.7,tint(col,.8),.5,.3,.2);b.box(.2,.6,-1,.05,1.3,.05,'#9a9d98',0,0,.5);
    for(let i=0;i<8;i++){const a=i/8*6.283;b.ball(1.3+Math.sin(a)*.5,.08,Math.cos(a)*.5,.14,'#77766e',.8,1,0,a)}b.cyl(1.3,.03,0,.42,.42,.05,'#1d1b19',9);for(const a of[.4,2.6,4.4])b.box(1.3+Math.sin(a)*.12,.1,Math.cos(a)*.12,.08,.08,.6,'#2a2019',a);b.cyl(1.4,.2,1.3,.2,.22,1.5,'#584433',8,1,Q,0,1.4);b.box(2.4,.03,-.7,.6,.06,1.5,'#44574f',.5);b.box(2.25,.09,-1.2,.35,.1,.3,'#c9c3ae',.5);b.M=null;
    const c=Math.cos(ry),s=Math.sin(ry),put=(px,pz,r,h)=>block(x+px*c+pz*s,z-px*s+pz*c,r,h);put(-2.1,0,.8,.65);put(-1.1,0,.8,.65);put(1.4,1.3,.3,.4);put(1.9,1.3,.3,.4);put(.9,1.3,.3,.4)};
  // kind, how much room it needs
  const WOODS=[[snag,.5],[logpile,1.5],[mushrooms,.6],[mushrooms,.6],[branches,1.1],[branches,1.1],[bones,.9],[rocks,1.4],[camp,3]],
    OPEN=[[rocks,1.4],[rocks,1.4],[flowers,1.5],[flowers,1.5],[flowers,1.5],[bale,.9],[snag,.5],[wall,2.5],[trough,1],[plough,1],[branches,1.1],[bones,.9]];
  const STEP=21;
  for(let gx=-EDGE+24;gx<EDGE-24;gx+=STEP)for(let gz=-EDGE+24;gz<EDGE-24;gz+=STEP){if(far&&Math.max(Math.abs(gx+STEP/2),Math.abs(gz+STEP/2))<MID-18)continue;
    for(let t=0;t<2;t++){const x=gx+R()*STEP,z=gz+R()*STEP,w=woodAt(x,z),list=w>.45?WOODS:OPEN,[f,r]=pick(list);if(R()<.22)continue;if(!free(x,z,r,{slope:.25}))continue;
      if(f===camp&&R()<.5)continue;f(x,z);if(w<.15&&around.spots.length<(far?800:400)&&hash(gx,gz)<.35&&t===0)around.spots.push([x,z])}}

  // ================= the lake =================
  if(!far){
  for(let i=0;i<520;i++){const a=i/520*6.283+R()*.01,r=lakeR(a)+(R()-.62)*4,x=LAKE.x+Math.cos(a)*r,z=LAKE.z+Math.sin(a)*r;if(DECKS.some(d=>x>d.x0-2.5&&x<d.x1+2.5&&z>d.z0-2.5&&z<d.z1+2.5)||vn(i*.07,3)<.42||hits(x,z,.6).length)continue;
    const b=small(x,z),y=Math.min(height(x,z),LAKE.y);for(let k=0;k<9;k++){const X=x+(R()-.5)*.9,Z=z+(R()-.5)*.9,h=.7+R()*.8;b.box(X,y+h/2,Z,.025,h,.025,tint('#8f9a4a',.8+R()*.4),0,(R()-.5)*.2,(R()-.5)*.2);if(k<3)b.cyl(X,y+h,Z,.028,.028,.18,'#5b3a24',5)}}
  for(let i=0;i<260;i++){const a=R()*6.283,r=lakeR(a)-1.5-R()*6,x=LAKE.x+Math.cos(a)*r,z=LAKE.z+Math.sin(a)*r;if(vn(i*.09,9)<.5||DECKS.some(d=>x>d.x0-2&&x<d.x1+2&&z>d.z0-2&&z<d.z1+2))continue;const b=small(x,z),s=.18+R()*.2;b.cyl(x,LAKE.y+.012+R()*.004,z,s,s,.008,tint('#4f7a3a',.8+R()*.4),8);if(R()<.12){b.cyl(x,LAKE.y+.05,z,.09,.03,.07,'#eceae0',6);b.cyl(x,LAKE.y+.095,z,.03,.03,.02,'#e0c050',5)}}
  for(let i=0;i<22;i++){const a=R()*6.283,r=lakeR(a)+1.5+R()*2.5,x=LAKE.x+Math.cos(a)*r,z=LAKE.z+Math.sin(a)*r;if(!free(x,z,.9,{wet:1,slope:.4}))continue;const b=big(x,z,R()*6);b.cyl(0,.14,0,.13,.18,2+R(),'#9a9284',7,1,Q,0,0);b.box(.25,.25,.4,.08,.08,.8,'#9a9284',.7,-.3);b.M=null;block(x,z,.4,.4)}
  for(const[a,d]of[[.4,9],[2.2,14],[4.1,8],[5.3,12]]){const r=lakeR(a)-d,x=LAKE.x+Math.cos(a)*r,z=LAKE.z+Math.sin(a)*r,b=at(x,z);b.M=null;b.cyl(x,LAKE.y+.12,z,.22,.26,.3,'#c5522a',9);b.cyl(x,LAKE.y+.34,z,.16,.22,.14,'#e6e1d3',9);b.box(x,LAKE.y+.65,z,.03,.5,.03,'#3a3c3c')}
  // a rowing boat that went down at its mooring
  {const a=5.9,r=lakeR(a)-3.5,x=LAKE.x+Math.cos(a)*r,z=LAKE.z+Math.sin(a)*r,b=at(x,z);b.M=mat4(x,LAKE.y-.28,z,1,1,1,1.1,-.22,.14);b.loft([[0,.34,1.35,0],[.22,.6,1.75,0],[.5,.74,2,0]],'#6d5a48',10,ID,.9);b.loft([[.505,.62,1.84,0],[.51,.58,1.78,0]],'#2a3a3c',10,ID,.9);for(const t of[-.8,.1,.95])b.box(0,.53,t,1.2,.05,.24,'#8a7050');b.M=null}

  }
  // bushes and ferns that would poke through something solid placed here
  {const M=new THREE.Matrix4(),p=new THREE.Vector3(),zero=new THREE.Matrix4().makeScale(0,0,0);
    for(const m of scene.children)if(m.isInstancedMesh&&m.material===plants.mats.leaf)for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);p.setFromMatrixPosition(M);
      if(cols.length&&grid[gi(p.z)*GN+gi(p.x)].some(c=>c.r?c.r>.5&&Math.hypot(c.x-p.x,c.z-p.z)<c.r+.5:p.x>c.x0-.5&&p.x<c.x1+.5&&p.z>c.z0-.5&&p.z<c.z1+.5))m.setMatrixAt(i,zero)}}
  for(const t of tiles.values())pieces.push({x:t.x,z:t.z,r:TILE*.72,g:null,rooms:null,fn:()=>{t.big.play(part);t.small.play(part.inner)}});
  for(const c of cells.values()){if(!c.p.length)continue;const m=packMesh(c,false);m.cx=c.cx;m.cz=c.cz;plants.clutter.push(m);scene.add(m)}
}
