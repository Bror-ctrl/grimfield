// ---------- the edge of the map: a wall of mountain all the way round ----------
// Nobody gets past LIM (push() in world.js). Just outside that line the rock goes straight up, so there is a mountain to walk into and no end of the world to see.
// Called from buildWorld when everything else stands, and uses its own random numbers. No road or water reaches the edge.

// a Lambert rock that keeps its shape further into the haze than the ground does: the feet melt away first, the tops stay
const cliffHz={value:0};                       // 1 in fog and heavy rain, when the mountains go like everything else. Set from game.js
function cliffMat(){const m=grainy(),first=m.onBeforeCompile;
  m.onBeforeCompile=s=>{first(s);s.uniforms.uHz=cliffHz;s.fragmentShader='uniform float uHz;\n'+s.fragmentShader.replace('#include <fog_fragment>',`float fq=(vFogDepth-fogNear)/(fogFar-fogNear),ff=smoothstep(fogNear,fogFar,vFogDepth);
    ff=mix(min(ff,.42+.56*(1.-smoothstep(3.,40.,vWp.y))),ff,uHz);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(fogColor,pow(fogColor*fract(fogFar)*2.,vec3(.4545)),smoothstep(.66,1.,fq)),ff);`)};
  m.customProgramCacheKey=()=>'cliff';return m}

function buildEdge({scene}){
  const R=rng(5151),M=300,N=M*4,PART=16,mat=cliffMat();
  // [metres beyond LIM, metres above the foot, how far a point may stray out and in, up and down]
  const ROWS=[[.5,-1.5,.2,0],[1.3,4,.6,1.5],[3.6,12,1.4,2.5],[8,15,1.6,1.5],[11,27,2,3],[19,33,3,2],[30,52,4,6],[48,60,6,8],[80,25,6,6]];
  const ROCK=['#6c6b64','#74736b','#7c7a72','#77726a'],GREEN=['#4f5a34','#5d6138','#455030'],pick=a=>a[R()*a.length|0];
  // the ring is square like the map, and i runs once round it, so the corners close
  const at=(i,o)=>{const side=i/M|0,t=((i%M)/M*2-1)*(LIM+o),d=LIM+o;return side===0?[t,-d]:side===1?[d,t]:side===2?[-t,d]:[-d,-t]};
  const P=[];for(let i=0;i<N;i++){const tall=.85+1.1*vn(i*.055,3.7)*vn(i*.13,9.1),[fx,fz]=at(i,0),base=height(fx,fz);
    P.push(ROWS.map(([o,y,so,sy],j)=>{const oo=o+(j?(hash(i,j*7)-.4)*so*2:hash(i,1)*so),[x,z]=at(i,Math.max(.4,oo));return[x,j?Math.max(base+y*tall+(hash(j*13,i)-.5)*sy*2,base+j):height(x,z)+y,z]}))}
  const V=new THREE.Vector3(),U=new THREE.Vector3();
  const face=(b,a,c,d,low)=>{U.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]);V.set(d[0]-a[0],d[1]-a[1],d[2]-a[2]);U.cross(V).normalize();const ledge=Math.abs(U.y)>.72&&R()<.8||Math.abs(U.y)>.55&&R()<.25;
    const x=(a[0]+c[0]+d[0])/3,y=(a[1]+c[1]+d[1])/3,z=(a[2]+c[2]+d[2])/3,n=vn((x+z)*.035,y*.09);      // colour in broad patches and bands, not triangle by triangle
    b.add(tri([...a,...c,...d]),ID,lin(ledge?pick(GREEN):low&&n<.3?'#6f6657':ROCK[Math.min(3,n*n*(3-2*n)*4|0)]).multiplyScalar(.95+R()*.1))};
  const pine=(b,x,y,z,s)=>{const c=pick(['#243018','#2d3a1e','#34421f']);b.cyl(x,y+.5*s,z,.12*s,.16*s,s,'#4a372a',5);b.cyl(x,y+2.1*s,z,0,1.5*s,3*s,c,6);b.cyl(x,y+3.7*s,z,0,1.05*s,2.4*s,c,6)};
  const show=(b,x,z)=>{if(!b.p.length)return;const m=new THREE.Mesh(b.geo(),mat);m.receiveShadow=true;m.matrixAutoUpdate=false;m.cx=x;m.cz=z;m.cr=330;plants.far2.push(m);scene.add(m)};     // seen from much further away than other things
  for(let s=0;s<N;s+=PART){const b=new Build();
    for(let i=s;i<s+PART&&i<N;i++){const a=P[i],c=P[(i+1)%N];
      for(let j=0;j<ROWS.length-1;j++){if((i+j)%2){face(b,a[j],c[j],c[j+1],j<2);face(b,a[j],c[j+1],a[j+1],j<2)}else{face(b,a[j],c[j],a[j+1],j<2);face(b,c[j],c[j+1],a[j+1],j<2)}}
      for(const[j,k,many]of[[2,3,.5],[4,5,.75],[1,2,.15]])if(R()<many){const t=R(),u=R(),q=[0,1,2].map(n=>lerp(lerp(a[j][n],c[j][n],t),lerp(a[k][n],c[k][n],t),u));pine(b,q[0],q[1]-.3,q[2],.5+R()*.7)}}
    const[x,z]=at(Math.min(N-1,s+PART/2),0);show(b,x,z)}

  // boulders at the foot, and here and there a whole spur of rock that comes down into the forest, so the edge is not a straight line
  const tree=new Map(plants.trees.map(t=>[Math.round(t.x*8)+','+Math.round(t.z*8),t]));
  const isTree=o=>o.r&&tree.has(Math.round(o.x*8)+','+Math.round(o.z*8));
  const things=[...loot,...boxes,...carSpots,...lamps,...dwellings,...decks].map(q=>Array.isArray(q)?q:[q.x??(q.x0+q.x1)/2,q.z??(q.z0+q.z1)/2]);
  const free=(x,z,r,room)=>{if(padD(x,z)<r+room)return false;const q=nearRoad(x,z,false);if(q&&q.d<q.hw+r+room)return false;
    if(things.some(t=>Math.hypot(t[0]-x,t[1]-z)<r+room+2))return false;
    for(let i=gi(x-r);i<=gi(x+r);i++)for(let j=gi(z-r);j<=gi(z+r);j++)for(const o of grid[j*GN+i])if(!o.off&&!isTree(o)&&(o.r?Math.hypot(o.x-x,o.z-z)<r+o.r:Math.hypot(x-clamp(x,o.x0,o.x1),z-clamp(z,o.z0,o.z1))<r))return false;
    return true};
  const gone=[],clearTrees=(x,z,r)=>{for(let i=gi(x-r-1);i<=gi(x+r+1);i++)for(let j=gi(z-r-1);j<=gi(z+r+1);j++)for(const o of grid[j*GN+i])if(!o.off&&isTree(o)&&Math.hypot(o.x-x,o.z-z)<r+1.4){o.off=true;gone.push(tree.get(Math.round(o.x*8)+','+Math.round(o.z*8)))}};
  const rocks=new Map(),rockAt=(x,z)=>{const k=Math.floor(x/160)+','+Math.floor(z/160);if(!rocks.has(k))rocks.set(k,{b:new Build(),x:(Math.floor(x/160)+.5)*160,z:(Math.floor(z/160)+.5)*160});return rocks.get(k).b};
  const boulder=(x,z,r,tall)=>{const g=new THREE.IcosahedronGeometry(r,r>2.5?1:0),p=g.attributes.position,y=height(x,z),key=x*7.3+z*3.1;
    for(let n=0;n<p.count;n++){const q=.72+hash(Math.round(p.getX(n)*40)+key,Math.round(p.getZ(n)*40)+Math.round(p.getY(n)*40))*.5;p.setXYZ(n,p.getX(n)*q,p.getY(n)*q*tall,p.getZ(n)*q)}
    rockAt(x,z).add(g,mat4(x,y+r*tall*.3,z,1,1,1,key%6.3),lin(pick(ROCK)).multiplyScalar(.9+R()*.2),.09);
    clearTrees(x,z,r);solid({x,z,r:r*.86,y0:y-2,y1:y+Math.max(.9,r*tall)})};
  for(let i=0;i<N;i+=2){const in_=R()*1.4,r=.8+R()*R()*2.2,[x,z]=at(i,-in_+(R()-.5));if(free(x,z,r,1.2))boulder(x,z,r,.6+R()*.4)}
  let last=-20;for(let i=4;i<N-4;i++){if(i-last<6||R()>.22)continue;const deep=8+R()*16,lean=(R()-.5)*.8,big=4+R()*3,parts=[];
    for(let d=1;d<deep;){const k=1-d/deep,r=1.6+big*k*(.8+R()*.35),[x,z]=at(i+Math.round(lean*d/5),-d);parts.push([x+(R()-.5)*2,z+(R()-.5)*2,r,.65+k*.9]);d+=r*.9}
    if(!parts.every(([x,z,r])=>free(x,z,r,2.5)))continue;last=i;
    for(const[x,z,r,tall]of parts){boulder(x,z,r,tall);if(r>3.2&&R()<.7)pine(rockAt(x,z),x+(R()-.5),height(x,z)+r*tall*1.05,z+(R()-.5),.55+R()*.4)}}
  for(const q of rocks.values())show(q.b,q.x,q.z);
  if(gone.length){const G=new Set(gone);plants.trees.splice(0,plants.trees.length,...plants.trees.filter(t=>!G.has(t)))}}
