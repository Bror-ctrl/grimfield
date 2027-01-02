// ---------- bus stops at the kerb, and car parks ----------
// Built last of all, after the bonnets: the cars left in the car parks add boxes, and saved worlds count boxes, so theirs must come at the end.
const streets={stops:[],lots:[],cars:0};

// no grass comes up through the asphalt (grassChunk in world.js asks)
const onLot=(x,z)=>streets.lots.some(L=>{const dx=x-L.x,dz=z-L.z,a=dx*L.ux+dz*L.uz,o=dx*L.road[0]+dz*L.road[1]-L.hw;return Math.abs(a)<L.A/2+.3&&o>L.off-.3&&o<L.off+DEEP+.3||Math.abs(a)<3.3&&o>0&&o<=L.off});
const DEEP=11.5;

// how far x,z is from the edge of the nearest paved road
// (the road pieces are sorted into 16 m squares the first time: there are thousands of them, and this is asked very often. Beyond 12 m it says 99)
let kerbCells=null;
const kerbGap=(x,z)=>{if(!kerbCells){kerbCells=new Map();for(const r of ROADS){if(r.dirt)continue;const P=r.pts;for(let i=1;i<P.length;i++){const[ax,az]=P[i-1],[bx,bz]=P[i],m=r.hw+12,g=[ax,az,bx,bz,r.hw];
      for(let I=Math.floor((Math.min(ax,bx)-m)/16);I<=Math.floor((Math.max(ax,bx)+m)/16);I++)for(let J=Math.floor((Math.min(az,bz)-m)/16);J<=Math.floor((Math.max(az,bz)+m)/16);J++){const k=I*4096+J;(kerbCells.get(k)||kerbCells.set(k,[]).get(k)).push(g)}}}}
  let best=99;for(const[ax,az,bx,bz,hw]of kerbCells.get(Math.floor(x/16)*4096+Math.floor(z/16))||[]){const dx=bx-ax,dz=bz-az,t=clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1),0,1),d=Math.hypot(x-ax-dx*t,z-az-dz*t)-hw;if(d<best)best=d}return best};
// the point d metres along a road, and the way it runs there
const along=(P,d)=>{for(let i=1;i<P.length;i++){const[ax,az]=P[i-1],[bx,bz]=P[i],l=Math.hypot(bx-ax,bz-az);if(d<=l||i===P.length-1){const t=clamp(d/(l||1),0,1);return[lerp(ax,bx,t),lerp(az,bz,t),(bx-ax)/(l||1),(bz-az)/(l||1)]}d-=l}};
const lengthOf=P=>P.reduce((s,p,i)=>i?s+Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]):0,0);

// the ground as it is drawn: flat triangles on a 2 m grid (groundTile in valley.js), which can stand a little above height()
const drawnH=(x,z)=>{const i=Math.floor(x/2)*2,j=Math.floor(z/2)*2,u=(x-i)/2,v=(z-j)/2;return u+v<=1?ground(i,j)*(1-u-v)+ground(i+2,j)*u+ground(i,j+2)*v:ground(i+2,j+2)*(u+v-1)+ground(i,j+2)*(1-u)+ground(i+2,j)*(1-v)};

function buildStreets({car,at,tint,scene}){
  const Q=Math.PI/2;
  const blocked=(x,z,r)=>{for(let i=gi(x-r-2);i<=gi(x+r+2);i++)for(let j=gi(z-r-2);j<=gi(z+r+2);j++)for(const c of grid[j*GN+i])if(c.r?Math.hypot(c.x-x,c.z-z)<c.r+r:x>c.x0-r&&x<c.x1+r&&z>c.z0-r&&z<c.z1+r)return true;return false};
  const homeRects=yards.flatMap(Y=>[Y.rect,...Y.pave]),walks=yards.flatMap(Y=>[...Y.walk,...Y.kerb]);
  const inRects=(L,x,z,r)=>{for(const q of L)if(x>q[0]-r&&x<q[1]+r&&z>q[2]-r&&z<q[3]+r)return true;return false};
  const inYard=(x,z,r)=>inRects(homeRects,x,z,r);
  // (floorAt() is too slow to ask at every spot: pavements are looked up by their own rectangles)
  const onWalk=(x,z)=>inRects(walks,x,z,.2);
  // (sorted into 16 m squares the first time: these lists are long. The car parks' own cars come later and need not be in it, they stand 40 m apart)
  const cells=new Map(),near=(L,x,z,m)=>{let G=cells.get(L);if(!G){cells.set(L,G=new Map());for(const q of L){const k=Math.floor(q.x/16)*4096+Math.floor(q.z/16);(G.get(k)||G.set(k,[]).get(k)).push(q)}}
    for(let i=Math.floor((x-m)/16);i<=Math.floor((x+m)/16);i++)for(let j=Math.floor((z-m)/16);j<=Math.floor((z+m)/16);j++)for(const q of G.get(i*4096+j)||[])if(Math.abs(q.x-x)<m&&Math.abs(q.z-z)<m)return true;return false};
  const clear=(x,z,r,m=1)=>!blocked(x,z,r)&&!deepWater(x,z)&&!inYard(x,z,r)&&!near(boxes,x,z,r+m)&&!near(loot,x,z,r+.5)&&!near(carSpots,x,z,r+2.6)&&!near(pumps,x,z,r+1.5)&&!near(lamps,x,z,r+.2)&&lakeD(x,z)>r+1&&!laneAt(x,z,r);
  // something standing on the ground or the pavement at x,z turned ry
  const stand=(x,z,ry,fn,y=floorAt(x,z))=>{const b=at(x,z);b.M=mat4(x,y,z,1,1,1,ry);fn(b,y);b.M=null;return y};
  const post=(x,z,r,h,y=floorAt(x,z))=>solid({x,z,r,y0:y-.5,y1:y+h});

  // ================= bus stops =================
  const shelter=(b,seed)=>{
    for(const s of[-1,1]){for(const t of[-.65,.55])b.box(s*1.45,1.2,t,.09,2.4,.09,'#565d5c');b.box(s*1.45,1.25,-.25,.04,1.5,.7,'#7f969c')}
    b.box(0,2.45,-.05,3.2,.1,1.6,'#3e5a4a');b.box(-.75,1.35,-.68,1.35,1.5,.04,'#7f969c');b.box(.8,1.9,-.68,1.2,.4,.04,'#7f969c');b.box(0,.62,-.68,2.9,.05,.05,'#565d5c');
    b.box(-.1,.48,-.42,2.3,.06,.36,'#8a7050');for(const s of[-1,1])b.box(s*.9,.23,-.42,.06,.46,.3,'#3a3f40');
    b.box(1,1.45,-.65,.55,.7,.02,'#e6e1d0');for(let i=0;i<6;i++)b.box(1,1.7-i*.1,-.637,.42,.022,.004,'#5a5d58');
    for(let i=0;i<9;i++)b.box((hash(i,seed)-.5)*3,.01,(hash(seed,i)-.5)*1.5+.2,.09,.008,.06,'#9fb6bc',i)};
  // one stop on a road, as near as there is room to d metres along it. The shelter stands a short step back from the kerb and faces the road
  function busStop(road,d,name){const L=lengthOf(road.pts);
    for(let k=0;k<60;k++){const D=d+(k%2?1:-1)*(k+1>>1)*2;if(D<8||D>L-8)continue;const[px,pz,ux,uz]=along(road.pts,D);
      for(const s of(hash(px,pz)<.5?[1,-1]:[-1,1]))for(const off of[1.15,1.45]){const nx=uz*s,nz=-ux*s,W=(a,o)=>[px+ux*a+nx*(road.hw+o),pz+uz*a+nz*(road.hw+o)],[x,z]=W(0,off);
        let ok=true;for(const a of[-1.4,-.7,0,.7,1.4])for(const o of[off-.6,off,off+.6]){const[X,Z]=W(a,o);if(!clear(X,Z,.25,.6)||kerbGap(X,Z)<.35)ok=false}
        const[sx,sz]=W(2.3,.4);if(!ok||blocked(sx,sz,.2)||kerbGap(sx,sz)<.2||Math.abs(height(x+ux*1.5,z+uz*1.5)-height(x-ux*1.5,z-uz*1.5))>.25)continue;
        const ry=Math.atan2(-nx,-nz),c=Math.cos(ry),q=Math.sin(ry);knock('u',x,z,()=>{const y=stand(x,z,ry,b=>shelter(b,x));
        for(const[u,v]of[[-1.45,-.65],[-1.45,.55],[1.45,-.65],[1.45,.55]])post(x+u*c+v*q,z-u*q+v*c,.09,2.4,y);
        for(let u=-1.2;u<=1.2;u+=.3)post(x+u*c-.62*q,z-u*q-.62*c,.15,2.1,y)});
        // the sign at the kerb
        knock('s',sx,sz,()=>{stand(sx,sz,ry,b=>{b.cyl(0,1.35,0,.045,.045,2.7,'#8a8f8c',6);b.box(0,2.5,0,.62,.62,.05,'#e0b83a');b.box(0,2.6,.031,.42,.2,.006,'#26282a');for(const e of[-.13,.13])b.cyl(e,2.47,.032,.05,.05,.008,'#26282a',8,1,Q);b.box(0,1.7,.03,.34,.46,.012,'#e6e1d0');for(let i=0;i<5;i++)b.box(0,1.86-i*.08,.038,.26,.016,.004,'#5a5d58')});post(sx,sz,.09,2.8)});
        // where the bus pulls in, painted on the road
        for(let a=-5;a<=5;a+=1.25){const[X,Z]=W(a,-.35),[X1,Z1]=W(a,-1.9);const b=at(X,Z);b.box(X,height(X,Z)+.07,Z,.12,.012,.8,'#c9a94a',Math.atan2(ux,uz));if(Math.abs(a)===5){const mx=(X+X1)/2,mz=(Z+Z1)/2;at(mx,mz).box(mx,height(mx,mz)+.07,mz,.12,.012,1.5,'#c9a94a',Math.atan2(nx,nz))}}
        streets.stops.push({x,z,name,gap:+(off-.75).toFixed(2)});return true}}
    return false}
  // the stop nearest to a spot: on the paved road that passes closest
  const stopNear=(x,z,name)=>{let best=null;for(const road of ROADS){if(road.dirt||road.name==='Runway'||/Runway|Taxiway|Apron/.test(road.n))continue;let d=0;const P=road.pts;
      for(let i=1;i<P.length;i++){const[ax,az]=P[i-1],[bx,bz]=P[i],dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz),t=clamp(((x-ax)*dx+(z-az)*dz)/(l*l||1),0,1),g=Math.hypot(x-ax-dx*t,z-az-dz*t);if(!best||g<best.g)best={g,road,d:d+l*t};d+=l}}
    return best&&busStop(best.road,best.d,name)};
  for(const[x,z,name]of[[-48,0,'Main Street west'],[57,0,'Main Street east'],[0,48,'Mill Street'],[300,301,'Hospital'],[-8,262,'South road'],          // Grimfield
    [-20,-620,'Elmsworth'],[60,-600,'Elmsworth east'],[-619,-190,'Pinewood trailer park'],[-144,562,'Sunset Motel'],[196,560,'Hollis Orchard'],
    [560,-632,'Blackgate Prison'],[500,5,'Harrow Airport'],[-619,530,'Harrow'],[-560,600,'Harrow west'],[-680,600,'Harrow market'],[440,540,'Southeast road']])stopNear(x,z,name);
  for(const name of['Southgate','Route 9 Diner','Trading post']){const p=PLACES.find(q=>q.n===name);if(p)stopNear(p.x,p.z,name)}

  // ================= car parks =================
  // asphalt beside a road with painted bays, a sign, a lamp post and the cars that never left. Only where there is flat, empty ground for all of it
  const tar=tint('#4a4c4f',1),W_BAY=2.8,EDGE=1.4;
  function lot(road,d,n,name){const L=lengthOf(road.pts),A=n*W_BAY+1;
    for(let k=0;k<40;k++){const D=d+(k%2?1:-1)*(k+1>>1)*3;if(D<A/2+4||D>L-A/2-4)continue;const[px,pz,ux,uz]=along(road.pts,D);
      for(const s of(hash(px,pz)<.5?[1,-1]:[-1,1]))for(const off of[EDGE,3,5.5]){const nx=uz*s,nz=-ux*s,W=(a,o)=>[px+ux*a+nx*(road.hw+o),pz+uz*a+nz*(road.hw+o)];
        // a quick look at the corners and the middle first: most places fail there, and looking at every spot is slow
        if([[-A/2,off],[A/2,off],[-A/2,off+DEEP],[A/2,off+DEEP],[0,off+DEEP/2],[0,off+DEEP]].some(([a,o])=>{const[x,z]=W(a,o);return blocked(x,z,.7)||lakeD(x,z)<2}))continue;
        let ok=true,lo=1e9,hi=-1e9;
        for(let a=-A/2;ok&&a<=A/2+.01;a+=A/Math.ceil(A/1.1))for(let o=off;o<=off+DEEP+.01;o+=DEEP/10){const[x,z]=W(a,o),y=height(x,z);lo=Math.min(lo,y);hi=Math.max(hi,y);
          if(!clear(x,z,.7,.8)||kerbGap(x,z)<EDGE-.1||onWalk(x,z)||Math.max(Math.abs(x),Math.abs(z))>HALF-16||DECKS.some(q=>x>q.x0-2&&x<q.x1+2&&z>q.z0-2&&z<q.z1+2)){ok=false;break}}
        if(!ok||hi-lo>.7)continue;
        for(let o=.1;o<off;o+=.6)for(const a of[-3,0,3]){const[x,z]=W(a,o);if(blocked(x,z,.4)||inYard(x,z,.4))ok=false}
        if(!ok||streets.lots.some(q=>Math.hypot(q.x-px,q.z-pz)<40)||streets.stops.some(q=>Math.hypot(q.x-px,q.z-pz)<A/2+5))continue;
        const ground=(a0,a1,o0,o1,y,col)=>{const na=Math.max(1,Math.ceil(a1-a0)),no=Math.max(1,Math.ceil(o1-o0));
          for(let i=0;i<na;i++)for(let j=0;j<no;j++){const P=(u,v)=>{const[x,z]=W(lerp(a0,a1,u/na),lerp(o0,o1,v/no));return[x,drawnH(x,z)+y,z]},p=P(i,j),q=P(i+1,j),r=P(i+1,j+1),t=P(i,j+1),b=at(p[0],p[2]);b.M=null;
            b.add(tri(s>0?[...p,...q,...r,...p,...r,...t]:[...p,...r,...q,...p,...t,...r]),ID,typeof col==='function'?col(i,j):col)}};
        ground(-A/2,A/2,off,off+DEEP,.045,(i,j)=>tint('#4a4c4f',.94+hash(i+px,j)*.12));
        ground(-3,3,-.1,off,.046,tar);
        // kerb stones round the three far sides, painted bays, wheel stops
        const line=(a0,a1,o0,o1)=>ground(a0,a1,o0,o1,.062,'#cfcdc3');
        for(let i=0;i<=n;i++){const a=-A/2+.5+i*W_BAY;line(a-.06,a+.06,off+DEEP-5.4,off+DEEP-.5)}
        line(-A/2+.5,A/2-.5,off+DEEP-.5,off+DEEP-.38);
        const ry=Math.atan2(nx,nz),bay=i=>-A/2+.5+(i+.5)*W_BAY;
        const spot=(a,o,r,fn)=>{const[x,z]=W(a,o);stand(x,z,r,fn)};
        let parked=0;
        for(let i=0;i<n;i++){const a=bay(i),[x,z]=W(a,off+DEEP-3),h=hash(x,z);
          spot(a,off+DEEP-.85,ry,b=>{b.box(0,.09,0,1.6,.14,.22,'#b9b6aa');for(const e of[-.6,.6])b.box(e,.17,0,.24,.02,.23,'#c9a13a')});
          if((h<.5||parked===0&&i===n-2)&&Math.abs(height(x,z)-lo)<.5){const turn=hash(z,x)<.7?0:Math.PI,m=boxes.length;
            car(x,z,ry+turn+(hash(x,3)-.5)*.14,['#8c4436','#5a6f80','#b5b0a0','#55753f','#c9a13a','#6d5a86','#7a7f84','#2f5d8f'][(hash(x,z+9)*8)|0]);
            if(Math.max(Math.abs(x),Math.abs(z))>MID)for(const q of boxes.slice(m))q.far=45;parked++;streets.cars++}
          else if(h>.75)spot(a+.3,off+DEEP-3.2,h*6,b=>{for(let j=0;j<9;j++)b.box((hash(j,x)-.5)*1.4,.065,(hash(z,j)-.5)*2,.1,.006,.08,['#d6d2c4','#b08d5c','#8a2f28','#5a6f80'][j%4],j)})}
        // the sign by the way in, and a lamp post at the back corner
        const in0=[3.5,Math.min(off-.5,1)];
        {const[x,z]=W(...in0),r=Math.atan2(-ux,-uz);knock('s',x,z,()=>{stand(x,z,r,b=>{b.cyl(0,1.2,0,.05,.05,2.4,'#8a8f8c',6);b.box(0,2.35,0,.7,.7,.06,'#2f5d8f');for(const f of[-.034,.034]){b.box(-.1,2.35,f,.09,.46,.006,'#e6e6e0');b.box(.03,2.54,f,.22,.08,.006,'#e6e6e0');b.box(.03,2.34,f,.22,.08,.006,'#e6e6e0');b.box(.13,2.44,f,.08,.2,.006,'#e6e6e0')}});post(x,z,.08,2.7)})}
        {const[x,z]=W(A/2-.25,off+DEEP-.25);if(!blocked(x,z,.2))knock('l',x,z,()=>{stand(x,z,ry,b=>{b.cyl(0,2.4,0,.07,.1,4.8,'#5a6062',7);b.box(0,4.8,-.4,.1,.1,.9,'#5a6062');b.box(0,4.72,-.86,.34,.14,.46,'#3a3f40');b.box(0,4.64,-.86,.26,.02,.36,'#cfd2c8')});post(x,z,.12,4.8)})}
        // a ticket machine and a bin
        {const[x,z]=W(-A/2+.6,off+.6);if(!blocked(x,z,.4))knock('t',x,z,()=>{stand(x,z,ry,b=>{b.box(0,.65,0,.42,1.3,.3,'#3a4a58');b.box(0,1.05,-.16,.26,.2,.012,'#8fa2a8');b.box(0,.78,-.16,.16,.05,.012,'#191a1b');b.box(0,1.36,0,.46,.08,.34,'#c9a13a')});post(x,z,.24,1.4)})}
        {const[x,z]=W(-A/2+1.5,off+.55);if(!blocked(x,z,.4))knock('t',x,z,()=>{stand(x,z,ry,b=>{b.cyl(0,.45,0,.28,.25,.9,'#3f5a4a',10);b.cyl(0,.93,0,.31,.31,.06,'#2f4438',10)});post(x,z,.28,.95)})}
        streets.lots.push({x:px,z:pz,ux,uz,A,off,hw:road.hw,name,at:W(0,off+DEEP/2),road:[nx,nz]});return true}}
    return false}
  const lotNear=(x,z,n,name)=>{let best=null;for(const road of ROADS){if(road.dirt||/Runway|Taxiway|Apron/.test(road.n))continue;let d=0;const P=road.pts;
      for(let i=1;i<P.length;i++){const[ax,az]=P[i-1],[bx,bz]=P[i],dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz),t=clamp(((x-ax)*dx+(z-az)*dz)/(l*l||1),0,1),g=Math.hypot(x-ax-dx*t,z-az-dz*t);if(!best||g<best.g)best={g,road,d:d+l*t};d+=l}}
    // fewer bays if there is no room for them all
    for(let m=n;best&&m>=4;m-=2)if(lot(best.road,best.d,m,name))return true;return false};
  lotNear(165,8,7,'Grimfield');lotNear(270,292,8,'Hospital');lotNear(0,196,6,'Trading post');lotNear(0,270,6,'Southgate');
  for(const[name,n]of[['Elmsworth',8],['Pinewood trailer park',6],['Sunset Motel',7],['Route 9 Diner',7],['Hollis Orchard',6],['Blackgate Prison',6],['Harrow Airport',8],['Harrow',8],['Old barn',5],['Army camp',5]]){const p=PLACES.find(q=>q.n===name);if(p)lotNear(p.x,p.z,n,name)}
  lotNear(-430,150,5,'West road lay-by');lotNear(200,-400,5,'North road lay-by');lotNear(-300,-590,5,'North highway lay-by');lotNear(100,535,6,'Southeast road');
}
