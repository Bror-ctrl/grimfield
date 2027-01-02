// The bigger valley: everything outside the first 320 x 320 m. Loaded right after world.js. The same on every PC (fixed seeds).
//
// HOW OTHER CODE ASKS ABOUT THE MAP
//   HALF                 the map goes from -HALF to HALF in x and z. OLD is the edge of the first map and MID of the second; what lies beyond MID is in outland.js. LIM is how far anyone can walk or drive.
//   height(x,z)          ground height in metres. Every building stands at height 0, and the roads between them go up and down.
//   slopeAt(x,z)         {x,y,z}: unit vector straight out of the ground, to tilt a car with.
//   roadAt(x,z)          null, or the nearest road within about 25 m: {d: metres to its middle, hw: half its width, dirt, dx,dz: direction along it, r: the road}.
//   onRoad(x,z)          0 = off the road, 1 = dirt track, 2 = asphalt.
//   ROADS                every road: {n: name, hw, dirt, pts: [[x,z],...]} with a point every 3 m or so, for the map and for anything that follows a road.
//   deepWater(x,z)       true where the lake is too deep to walk or drive. push() already keeps everyone out of it.
//   hits(x,z,r,foot,top) list of solid things a circle touches, between heights foot and top. Each is {r,x,z} (round) or {x0,x1,z0,z1} (box), with y0,y1, and off when it is open.
//   push(p,r,foot)       slides the circle p out of everything solid, and keeps it on the map.
//   ray(...)             distance to the first wall, tree or hill.
//   PLACES               towns and camps: {n: name, x,z, r: radius, danger: 0-3}. placeAt(x,z) and dangerAt(x,z) look them up.
// far things melt into the haze at the foot of the mountains instead of turning into dark shapes
// the decimals of fogFar say how bright the sky is next to the fog colour (half the factor), because rain and fog change that; weatherLook sets them
THREE.ShaderChunk.fog_fragment=THREE.ShaderChunk.fog_fragment.replace('gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );','gl_FragColor.rgb=mix(mix(gl_FragColor.rgb,fogColor,fogFactor),pow(fogColor*fract(fogFar)*2.,vec3(.4545)),smoothstep(.66,1.,(vFogDepth-fogNear)/(fogFar-fogNear)));');
// lamps and flashes that are off at the moment cost nothing: every point of the picture used to work them all out
THREE.ShaderChunk.lights_fragment_begin=THREE.ShaderChunk.lights_fragment_begin.replace(/(get(?:Point|Spot)LightInfo\( (\w+), geometry, directLight \);)([\s\S]*?)(RE_Direct\( directLight, geometry, material, reflectedLight \);)/g,'if($2.color!=vec3(0.)){$1$3if(directLight.visible)$4}');
const OLD=160,MID=480,LIM=HALF-12;                     // OLD: edge of the first map, which stays as it was
const LAKE={x:-322,z:-96,r:64,y:-.55,deep:1.25};
const lakeR=a=>LAKE.r*(1+.13*Math.sin(a*2+.6)+.07*Math.sin(a*3+2)+.035*Math.sin(a*5));
const lakeD=(x,z)=>{const dx=x-LAKE.x,dz=z-LAKE.z,d=Math.hypot(dx,dz);return d>95?d-85:d-lakeR(Math.atan2(dz,dx))};   // metres from the shore, negative in the water
const deepWater=(x,z)=>lakeD(x,z)<-lakeIn()&&!deckAt(x,z),LAKEIN=6;
// level ground for the new places: [x0,x1,z0,z1]
const PADS=[[-112,-22,-372,-282],[246,404,-396,-246],[-400,-236,-190,26],[-376,-236,236,356],[18,178,246,392],[-30,18,236,330],[276,372,-26,50],[262,376,262,352],[176,204,-206,-178],[-212,-186,-262,-236],[420,446,-76,-44],
  // beyond MID: the city, the airport, Elmsworth, the trailer park, the motel, the power station, the prison, the orchard, flight 207, the quarry and its yard
  [-738,-492,432,738],[498,740,-338,338],[-78,88,-654,-572],[-664,-574,-236,-146],[-196,-92,524,604],[370,472,560,642],[534,708,-706,-558],[146,256,574,684],[290,378,-672,-636],[-606,-512,-708,-612],[-492,-430,-668,-612]];
const DECKS=[];                                // piers: {x0,x1,z0,z1,y} you can stand on above the water
const deckAt=(x,z)=>{for(const d of DECKS)if(x>d.x0&&x<d.x1&&z>d.z0&&z<d.z1)return d;return null};
const ROADS=[
  {n:'Main Street',old:1,hw:4,pts:[[-150,0],[150,0]]},{n:'Mill Street',old:1,hw:4,pts:[[0,-150],[0,150]]},
  {n:'Camp track',old:1,hw:1.6,dirt:1,pts:[[95,-4],[95,-66]]},{n:'Barn track',old:1,hw:1.6,dirt:1,pts:[[-95,-4],[-95,-54]]},
  {n:'East road',hw:4,way:[[150,0],[200,0],[240,4],[285,10],[345,10],[388,-6],[412,-50],[408,-110],[388,-165],[350,-205],[327,-232],[325,-256],[324,-292],[312,-314],[284,-321],[246,-322]]},
  {n:'North road',hw:4,way:[[0,-150],[0,-200],[-8,-250],[-4,-305],[14,-360],[56,-398],[118,-408],[176,-384],[216,-340],[246,-322]]},
  {n:'West road',hw:4,way:[[-150,0],[-200,2],[-250,13],[-330,14],[-388,18],[-424,58],[-432,120],[-414,180],[-376,216],[-310,224],[-236,222],[-170,236],[-100,276],[-50,304],[0,310]]},
  {n:'South road',hw:4,way:[[0,150],[0,200],[0,260],[0,310]]},
  {n:'Hospital road',hw:4,way:[[0,310],[60,310],[130,310],[190,308],[232,296],[276,300],[330,302],[374,296],[412,262],[418,206],[396,150],[362,100],[338,50],[334,10]]},
  {n:'Sawmill track',hw:2,dirt:1,way:[[-5,-300],[-26,-312],[-60,-322],[-96,-326]]},
  {n:'Lake track',hw:1.8,dirt:1,way:[[-262,13],[-250,-22],[-239,-66],[-237,-100],[-243,-134],[-264,-176],[-312,-187],[-364,-185]]},
  {n:'Farm track',hw:2,dirt:1,way:[[-306,224],[-306,262],[-306,300],[-306,338]]},
  {n:'Forest track',hw:1.7,dirt:1,way:[[-243,-134],[-214,-178],[-180,-238],[-164,-290],[-128,-322],[-96,-326]]},
  {n:'Ridge track',hw:1.7,dirt:1,way:[[200,0],[212,-60],[196,-130],[169,-186],[206,-262],[226,-306],[233,-327]]},
  // beyond MID. own: drawn by the place it belongs to
  {n:'City highway',hw:4,out:1,way:[[0,310],[2,352],[-8,410],[-40,470],[-90,508],[-150,516],[-230,520],[-310,540],[-400,572],[-470,585],[-526,586]]},
  {n:'North highway',hw:4,out:1,way:[[118,-408],[126,-450],[104,-510],[70,-556],[36,-594],[-10,-610],[-60,-612],[-120,-610],[-190,-588],[-280,-560],[-370,-556],[-450,-578],[-530,-560],[-592,-506],[-630,-430],[-628,-330],[-614,-260],[-606,-190],[-598,-110],[-610,-30],[-636,60],[-642,160],[-634,262],[-642,350],[-650,420],[-650,462]]},
  {n:'West link',hw:4,out:1,way:[[-388,18],[-440,4],[-510,-30],[-560,-72],[-598,-110]]},
  {n:'City link',hw:4,out:1,way:[[-432,120],[-480,138],[-540,190],[-590,234],[-634,262]]},
  {n:'Airport road',hw:4,out:1,way:[[388,-6],[430,12],[470,6],[506,0]]},
  {n:'Northeast road',hw:4,out:1,way:[[126,-450],[190,-480],[270,-510],[360,-540],[450,-548],[520,-528],[570,-480],[600,-420],[607,-350],[607,-290],[604,-200],[600,-120],[598,-62]]},
  {n:'Prison road',hw:4,out:1,way:[[450,-548],[472,-590],[500,-622],[532,-632],[560,-632]]},
  {n:'Southeast road',hw:4,out:1,way:[[-40,470],[20,500],[100,530],[190,545],[280,548],[372,550],[440,540],[500,502],[548,440],[580,390],[594,330],[600,260],[602,180],[598,62]]},
  {n:'Millbrook link',hw:4,out:1,way:[[412,262],[446,300],[490,366],[548,440]]},
  {n:'Quarry track',hw:2,dirt:1,way:[[-450,-578],[-456,-606],[-470,-630],[-494,-648],[-520,-658],[-556,-660]]},
  {n:'Orchard track',hw:2,dirt:1,way:[[190,545],[192,566],[196,596],[196,660]]},
  {n:'Crash track',hw:1.8,dirt:1,way:[[360,-540],[352,-580],[340,-618],[334,-644]]},
  {n:'Runway',hw:15,own:1,way:[[694,-270],[694,270]]},{n:'Taxiway',hw:8,own:1,way:[[648,-236],[648,236]]},{n:'Taxiway',hw:8,own:1,way:[[648,-236],[694,-236]]},{n:'Taxiway',hw:8,own:1,way:[[648,0],[694,0]]},{n:'Taxiway',hw:8,own:1,way:[[648,236],[694,236]]},{n:'Apron',hw:34,own:1,way:[[606,-62],[606,62]]},
  ...[[-712,'Station Road'],[-650,'High Street'],[-588,'King Street'],[-526,'Foundry Road']].map(([x,n])=>({n,hw:4,own:1,way:[[x,462],[x,710]]})),
  ...[[462,'North Street'],[524,'Market Street'],[586,'Harrow Street'],[648,'Mill Lane'],[710,'South Street']].map(([z,n])=>({n,hw:4,own:1,way:[[-712,z],[-526,z]]}))];
// roads are smooth curves through their points, cut into pieces about 3 m long
const SEG=new Map(),segKey=(i,j)=>i*1000+j,SC=20;
for(const r of ROADS){if(r.way){const P=r.way,o=[];for(let i=0;i<P.length-1;i++){const a=P[i-1]||[2*P[0][0]-P[1][0],2*P[0][1]-P[1][1]],b=P[i],c=P[i+1],d=P[i+2]||[2*c[0]-b[0],2*c[1]-b[1]],n=Math.max(2,Math.round(Math.hypot(c[0]-b[0],c[1]-b[1])/3));
      for(let k=0;k<n;k++){const t=k/n,q=m=>.5*(2*b[m]+(c[m]-a[m])*t+(2*a[m]-5*b[m]+4*c[m]-d[m])*t*t+(3*b[m]-a[m]-3*c[m]+d[m])*t*t*t);o.push([q(0),q(1)])}}o.push(P[P.length-1]);r.pts=o}
  for(let i=0;i<r.pts.length-1;i++){const[ax,az]=r.pts[i],[bx,bz]=r.pts[i+1],l=Math.hypot(bx-ax,bz-az),s={r,i,ax,az,dx:(bx-ax)/l,dz:(bz-az)/l,l},m=22+r.hw;
    for(let u=Math.floor((Math.min(ax,bx)-m+HALF)/SC);u<=(Math.max(ax,bx)+m+HALF)/SC;u++)for(let v=Math.floor((Math.min(az,bz)-m+HALF)/SC);v<=(Math.max(az,bz)+m+HALF)/SC;v++){const k=segKey(u,v);if(!SEG.has(k))SEG.set(k,[]);SEG.get(k).push(s)}}}
function nearRoad(x,z,fresh){                  // fresh: only roads of the bigger map. Measured from the edge, so a wide road wins over a track beside it
  const L=SEG.get(segKey(Math.floor((x+HALF)/SC),Math.floor((z+HALF)/SC)));if(!L)return null;let b=null,bd=26;
  for(const s of L){if(fresh&&s.r.old)continue;const t=clamp((x-s.ax)*s.dx+(z-s.az)*s.dz,0,s.l),d=Math.hypot(x-s.ax-s.dx*t,z-s.az-s.dz*t)-s.r.hw;if(d<bd){bd=d;b=s}}
  return b&&{d:bd+b.r.hw,hw:b.r.hw,dirt:!!b.r.dirt,dx:b.dx,dz:b.dz,r:b.r}}
const roadAt=(x,z)=>nearRoad(x,z,false);
const onRoad=(x,z)=>{const r=nearRoad(x,z,false);return r&&r.d<r.hw+.2&&!r.dirt||laneAt(x,z)?2:r&&r.d<r.hw+.2?1:0};
const slopeAt=(x,z)=>{const a=height(x-.7,z)-height(x+.7,z),b=height(x,z-.7)-height(x,z+.7),l=Math.hypot(a,1.4,b);return{x:a/l,y:1.4/l,z:b/l}};
function hits(x,z,r,foot=height(x,z),top=foot+1.5){const L=[];for(let i=gi(x-r);i<=gi(x+r);i++)for(let j=gi(z-r);j<=gi(z+r);j++)for(const o of grid[j*GN+i]){if(o.off||o.y0>top||o.y1<foot+.35||L.includes(o))continue;if(o.r?Math.hypot(x-o.x,z-o.z)<r+o.r:Math.hypot(x-clamp(x,o.x0,o.x1),z-clamp(z,o.z0,o.z1))<r)L.push(o)}return L}

// ---- shape of the new ground. Called by height() in world.js, which adds the hills ----
const padD=(x,z)=>{let d=1e9;for(const p of PADS){const q=rectD(x,z,p[0],p[1],p[2],p[3]);if(q<d)d=q}return d};
// the quarry: a pit 9 m deep with a way in from the east
const PIT={x:-560,z:-660};
const pitD=(x,z)=>{const dx=x-PIT.x,dz=z-PIT.z,r=Math.hypot(dx,dz);if(r>56)return 0;const a=Math.abs(Math.atan2(dz,dx)),out=39+15*(1-smooth((a-.18)/.3));return 9*(1-smooth((r-(a<.5?10:27))/(out-(a<.5?10:27))))};
function outerGround(x,z,hills,old){           // old: distance to the level ground of the first map
  const m=Math.max(Math.abs(x),Math.abs(z)),pd=padD(x,z),r=nearRoad(x,z,true),rd=r?Math.max(0,r.d-r.hw-1):99,out=smooth((m-OLD)/70);
  const broad=Math.max(0,5.5+6*Math.sin(x*.0115+.6)*Math.cos(z*.0125+1.1)+2.6*Math.sin(x*.021-z*.017))*out*smooth(pd/85);
  let h=broad+hills*(1+.55*out)*smooth(Math.min(old,pd,rd)/20);
  if(x<-210&&x>-440&&z<10&&z>-210){const l=lakeD(x,z);if(l<9)h=l>0?h*smooth(l/9)-.5*(1-l/9):-.5-Math.min(3.2,-l*.19)}
  if(x<-500&&z<-600)h-=pitD(x,z);
  const e=Math.max(0,m-(HALF-18));return h+e*e*.06}
function shore(p){const dx=p.x-LAKE.x,dz=p.z-LAKE.z,d=Math.hypot(dx,dz);if(d>90||!deepWater(p.x,p.z))return;
  for(const k of DECKS){const x=clamp(p.x,k.x0+.05,k.x1-.05),z=clamp(p.z,k.z0+.05,k.z1-.05);if(Math.hypot(x-p.x,z-p.z)<2.5){p.x=x;p.z=z;return}}
  const l=lakeR(Math.atan2(dz,dx))-lakeIn(),k=l/(d||1);p.x=LAKE.x+dx*k;p.z=LAKE.z+dz*k}

// ---- places ----
const PLACES=[{n:'Grimfield',x:0,z:0,r:84,danger:0},{n:'Army camp',x:95,z:-90,r:32,danger:1},{n:'Old barn',x:-85,z:-66,r:26,danger:0},{n:'Ranger cabin',x:-85,z:85,r:16,danger:0}];
const placeAt=(x,z,m=0)=>PLACES.find(p=>Math.hypot(x-p.x,z-p.z)<p.r+m)||null;
const dangerAt=(x,z)=>{let b=0;for(const p of PLACES){const d=Math.hypot(x-p.x,z-p.z);b=Math.max(b,p.danger*(1-smooth((d-p.r)/50)))}return b};
const YARDS=[];                                // bare earth: [x0,x1,z0,z1]
const wildDirt=(x,z)=>{const r=nearRoad(x,z,true);let k=r?1-smooth((r.d-r.hw-.2)/(r.dirt?1.5:2.2)):0;for(const y of YARDS)k=Math.max(k,1-smooth(rectD(x,z,...y)/3));const l=x<-210&&z<10?lakeD(x,z):99;return Math.max(k,1-smooth((l-1)/4))};

// ---- roads as a strip laid over the ground ----
// part: only this road, and only the pieces from one point to another (outland.js draws its roads a bit at a time)
function layRoads(at,only,i0=0,i1=1e9){
  const R=rng(only?only.pts.length*31+i0:4242),put=(b,p,col)=>{const v=[];for(let i=0;i<p.length-1;i++){const[a,c]=p[i],[d,e]=p[i+1];v.push(...a,...c,...e,...a,...e,...d)}b.add(tri(v),ID,col)};
  for(const r of only?[only]:ROADS){if(r.old||r.dirt||r.own||(r.out&&!only))continue;const n=r.pts.length,T=r.pts.map((p,i)=>{const a=r.pts[Math.max(0,i-1)],b=r.pts[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[(b[0]-a[0])/l,(b[1]-a[1])/l]});
    const P=(i,o,y)=>{const x=r.pts[i][0]-T[i][1]*o,z=r.pts[i][1]+T[i][0]*o;return[x,height(x,z)+y,z]},tar=['#45474a','#434548','#474a4c'];
    for(let i=i0;i<Math.min(i1,n-1);i++){const b=at(...r.pts[i]),E=[-4,-2,0,2,4];for(let k=0;k<4;k++)put(b,[[P(i,E[k+1],.055),P(i,E[k],.055)],[P(i+1,E[k+1],.055),P(i+1,E[k],.055)]],tar[i%3]);
      for(const s of[-1,1]){put(b,s>0?[[P(i,4.02,-.25),P(i,4,.055)],[P(i+1,4.02,-.25),P(i+1,4,.055)]]:[[P(i,-4,.055),P(i,-4.02,-.25)],[P(i+1,-4,.055),P(i+1,-4.02,-.25)]],'#3b3d3f');
        if(R()<.86&&!mouthAt(...[(P(i,s*3.65,0)[0]+P(i+1,s*3.65,0)[0])/2,(P(i,s*3.65,0)[2]+P(i+1,s*3.65,0)[2])/2]))put(b,[[P(i,s*3.65+.065,.07),P(i,s*3.65-.065,.07)],[P(i+1,s*3.65+.065,.07),P(i+1,s*3.65-.065,.07)]],'#cfcdc3')}
      if(i%3===0)put(b,[[P(i,.07,.07),P(i,-.07,.07)],[P(i+1,.07,.07),P(i+1,-.07,.07)]],'#c9a94a');
      if(R()<.16){const o=(R()-.5)*5,w=.5+R()*.8;put(b,[[P(i,o+w,.063),P(i,o-w,.063)],[P(i+1,o+w*.8,.063),P(i+1,o-w*.9,.063)]],R()<.5?'#3a3c3f':'#505255')}}
  }}

const WOODS=[[-70,-330,150,.35],[-210,-330,130,.35],[260,-120,110,.25],[-250,140,80,.2],[200,210,110,.2],[330,180,70,.1]];   // thicker forest: x,z, radius, how much
const wildWood=(x,z,m)=>{let k=-.5+smooth((OLD+26-m)/26)*2;for(const w of WOODS)k+=6*w[3]*(1-smooth((Math.hypot(x-w[0],z-w[1])-w[2]*.4)/(w[2]*.6)));return k+(m>HALF-60?(m-HALF+60)*.07:0)};

// ---- ground: one rough colour map for everything, and a sharp one for each 80 m square when somebody comes near ----
const TILE=80,TN=HALF*2/TILE,TPX=256,tiles=[];let tileJob=null,groundMat=null;
function colourMap(w,h,d){const t=new THREE.DataTexture(d,w,h);t.encoding=THREE.sRGBEncoding;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;const m=grainy({map:t,vertexColors:false,side:THREE.FrontSide});m.customProgramCacheKey=()=>'ground';return m}
const _gc=new THREE.Color();
function paintRow(d,o,n,x,z,st){for(let i=0;i<n;i++){groundCol(x+i*st,z,_gc);d[o++]=clamp(_gc.r,0,1)*255;d[o++]=clamp(_gc.g,0,1)*255;d[o++]=clamp(_gc.b,0,1)*255;d[o++]=255}}
function buildGround(scene){
  const T=HALF*2/4,d=new Uint8Array(T*T*4),st=HALF*2/T;for(let j=0;j<T;j++)paintRow(d,j*T*4,T,-HALF+st/2,-HALF+(j+.5)*st,st);groundMat=colourMap(T,T,d);groundMat.px=d;
  const n=TILE/2,ix=[],fine=new Float32Array((n+1)*(n+1)*2);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=j*(n+1)+i;ix.push(q,q+n+1,q+1,q+1,q+n+1,q+n+2)}
  for(let j=0,k=0;j<=n;j++)for(let i=0;i<=n;i++){fine[k++]=(1+i/n*(TPX-2))/TPX;fine[k++]=(1+j/n*(TPX-2))/TPX}groundMat.I=new THREE.Uint16BufferAttribute(ix,1);groundMat.U2=new THREE.BufferAttribute(fine,2);groundMat.scene=scene;
  for(let b=0;b<TN;b++)for(let a=0;a<TN;a++)unmade.push({cx:-HALF+(a+.5)*TILE,cz:-HALF+(b+.5)*TILE});
  nearGround(0,0);while(refineGround(0,0,1e9,40));}
// the ground is cut into squares, and each gets its shape when somebody comes near: the nearest one at a time, or all at once after a jump
const unmade=[];
function nearGround(x,z){const far=VIEW+TILE*.72;for(let k=0;;k++){let b=-1,bd=far+(k?-25:70);unmade.forEach((t,i)=>{const d=Math.hypot(t.cx-x,t.cz-z);if(d<bd){bd=d;b=i}});if(b<0)return;groundTile(unmade.splice(b,1)[0])}}
function groundTile({cx,cz}){const n=TILE/2,H=new Float32Array((n+3)*(n+3)),x0=cx-TILE/2,z0=cz-TILE/2,p=[],u=[],N=[];for(let j=0;j<n+3;j++)for(let i=0;i<n+3;i++)H[j*(n+3)+i]=ground(x0+(i-1)*2,z0+(j-1)*2);
    for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const q=(j+1)*(n+3)+i+1,x=x0+i*2,z=z0+j*2,nx=H[q-1]-H[q+1],nz=H[q-n-3]-H[q+n+3],l=Math.hypot(nx,4,nz);p.push(x,H[q],z);u.push((x+HALF)/HALF/2,(z+HALF)/HALF/2);N.push(nx/l,4/l,nz/l)}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setIndex(groundMat.I);
    const m=new THREE.Mesh(g,groundMat);m.receiveShadow=true;m.matrixAutoUpdate=false;m.cx=cx;m.cz=cz;m.cr=TILE*.72;m.fine=groundMat.U2;tiles.push(m);plants.far2.push(m);groundMat.scene.add(m)}
// paint the nearest rough square, a few rows per frame. Returns false when everything near is sharp
function refineGround(x,z,ms=2.5,reach=135){
  if(!tileJob){let b=null,bd=reach;for(const t of tiles)if(!t.sharp){const d=rectD(x,z,t.cx-40,t.cx+40,t.cz-40,t.cz+40);if(d<bd){bd=d;b=t}}if(!b)return false;tileJob={t:b,j:0,d:new Uint8Array(TPX*TPX*4)}}
  const J=tileJob,st=TILE/(TPX-2),t0=performance.now();do{paintRow(J.d,J.j*TPX*4,TPX,J.t.cx-40-st/2,J.t.cz-40+(J.j-.5)*st,st);J.j++}while(J.j<TPX&&performance.now()-t0<ms);
  if(J.j===TPX){J.t.material=colourMap(TPX,TPX,J.d);J.t.geometry.setAttribute('uv',J.t.fine);J.t.sharp=true;tileJob=null}return true}

// ---- everything that stands on the new ground ----
function buildValley(K){buildPlaces(K);buildLake(K.scene);layRoads(K.at);wildPlants(K,OLD-2,MID,90210,1)}

// the same shape with limits of its own, without a second copy of its points
const shareGeo=g=>{const o=new THREE.BufferGeometry();for(const k in g.attributes)o.setAttribute(k,g.attributes[k]);return o};
// forest, bushes, ferns and rocks in the ring from lo to hi. k: how many, compared with the ring from OLD to MID
function wildPlants({scene,tree,taken,bush,fern,at,tint},lo,hi,seed,k){
  const R=rng(seed),big=()=>(R()-.5)*(hi*2-10),T=new Map(),far=(x,z)=>Math.max(Math.abs(x),Math.abs(z))>lo,key=(x,z)=>Math.floor(x/8)*1000+Math.floor(z/8);
  const clear=(x,z,m)=>{if(Math.max(Math.abs(x),Math.abs(z))>LIM-Math.min(m,2))return false;if(padD(x,z)<m&&!(x<-230&&z<30&&z>-195&&lakeD(x,z)>4&&!DRY(x,z,m+3)))return false;const r=nearRoad(x,z,true);return!(r&&r.d<r.hw+m)};
  const DRY=(x,z,m)=>SPOTS.some(s=>Math.hypot(x-s[0],z-s[1])<s[2]+m);
  const near=(x,z)=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const t of T.get(key(x+i*8,z+j*8))||[])if(Math.hypot(t[0]-x,t[1]-z)<3.3)return true;return false};for(const t of taken){const k=key(...t);T.has(k)?T.get(k).push(t):T.set(k,[t])}
  for(let i=0;i<46000*k;i++){const x=big(),z=big(),q=R(),s=.62+R()*.66;if(!far(x,z)||q>woodAt(x,z)*.8+.02||!clear(x,z,3.5)||near(x,z)||!FREE(x,z))continue;tree(x,z,s);const k=key(x,z);T.has(k)?T.get(k).push([x,z]):T.set(k,[[x,z]])}
  // bushes and ferns, grouped in squares of 120 m so that only the near ones are drawn
  const scatter=(n,geo,test,scale,cols,shadow,view)=>{const G=new Map();for(let i=0;i<n;i++){const x=big(),z=big(),s=scale[0]+R()*scale[1],c=cols[R()*cols.length|0],ry=R()*6.3,sy=.8+R()*.4;if(!far(x,z)||!test(x,z)||!FREE(x,z)||rectD(x,z,...DUG)<.6)continue;const k=Math.floor((x+HALF)/120)+','+Math.floor((z+HALF)/120);if(!G.has(k))G.set(k,[]);G.get(k).push([x,z,s,sy,ry,c])}
    const c=new THREE.Color();for(const[k,a]of G){const m=new THREE.InstancedMesh(shareGeo(geo),plants.mats.leaf,a.length),[i,j]=k.split(',');a.forEach(([x,z,s,sy,ry,col],i)=>{m.setMatrixAt(i,mat4(x,height(x,z)-.04,z,s,s*sy,s,ry));m.setColorAt(i,c.set(col).convertSRGBToLinear().multiplyScalar(1.25))});
      m.cx=(+i+.5)*120-HALF;m.cz=(+j+.5)*120-HALF;m.cr=view-VIEW+86;m.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(m.cx,8,m.cz),95);m.castShadow=shadow;m.receiveShadow=true;plants.far2.push(m);scene.add(m)}};
  scatter(5200*k,bush,(x,z)=>clear(x,z,1)&&dirtAt(x,z)<.5&&vn(x*.05,z*.05)>.42,[.8,.8],['#7f9450','#8f9a55','#6c8547'],true,150);
  scatter(9000*k,fern,(x,z)=>woodAt(x,z)>.5&&clear(x,z,2),[.8,.7],['#87a04c','#76944a'],false,90);
  for(let i=0;i<1100*k;i++){const x=big(),z=big(),s=.3+R()*R()*2,ry=R()*6,k=.85+R()*.25;if(!far(x,z)||!clear(x,z,2)||!FREE(x,z)||lakeD(x,z)<2)continue;const y=height(x,z),g=new THREE.IcosahedronGeometry(s,1),p=g.attributes.position;for(let k=0;k<p.count;k++){const q=.78+hash(Math.round(p.getX(k)*50)+i,Math.round(p.getZ(k)*50)+Math.round(p.getY(k)*50))*.36;p.setXYZ(k,p.getX(k)*q,p.getY(k)*q*.72,p.getZ(k)*q)}at(x,z).add(g,mat4(x,y+s*.22,z,1,1,1,ry),tint('#858880',k),.08);if(s>.6)solid({x,z,r:s*.8,y0:y-1,y1:y+s*.7})}
  for(let i=0;i<520*k;i++){const x=big(),z=big(),a=R()*3,t=R();if(!far(x,z)||woodAt(x,z)<.4||!clear(x,z,4)||!FREE(x,z))continue;const y=height(x,z),b=at(x,z);if(t<.5){b.cyl(x,y+.25,z,.27,.36,.6,'#54402f',9);b.cyl(x,y+.555,z,.25,.26,.03,'#b08a5a',9);solid({x,z,r:.32,y0:y-1,y1:y+.55})}else{b.cyl(x,y+.2,z,.2,.26,3.4,'#584433',8,1,Math.PI/2,0,a);b.cyl(x,y+.2,z,.17,.17,3.44,'#a37f54',8,1,Math.PI/2,0,a)}}
}
const SPOTS=[];                                // kept free of trees around the lake: x,z, radius
