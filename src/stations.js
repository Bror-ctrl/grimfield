// ---------- gas stations: a paved lane from the road in past the pumps and out again, and where a car can fill up ----------
// pts: the middle of the lane, from road to road. hw: half its width. y: how high it lies (above the pavement it crosses). pumps: where the hoses are
const STATIONS=[
  {n:'Grimfield',hw:2.3,y:.19,pts:[[33.8,1.6],[34,5.6],[35.6,9.2],[38.4,11.2],[41.6,11.2],[44.3,9.3],[46,5.6],[46.4,1.6]],pumps:[[38,14],[42,14]]},
  {n:'Route 9',hw:2.3,y:.12,pts:[[295.4,10.5],[299,17.4],[302,23.2],[305,26],[309.6,26],[312.4,23.6],[313.9,19],[314.6,11.5]],pumps:[[305.5,29],[310.5,29]]},
  {n:'Harrow',hw:2.2,y:.155,far:1,pts:[[-527,657.5],[-530.8,661.7],[-534.6,665.5],[-537,669.5],[-537,676.5],[-535.2,680.4],[-531.4,683.4],[-527,686]],pumps:[[-544.5,670.5],[-544.5,675.5],[-540.5,670.5],[-540.5,675.5]]},
  {n:'Harrow Airport',hw:3.4,y:.12,far:1,turn:[538,557,127.5,137],pts:[[599,133.6],[580,133.6],[566,133.5],[553,134],[543,134]],pumps:[[548,138]]}];
// rounded: every half metre along a smooth curve through the points
for(const s of STATIONS){const P=s.pts,q=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)],n=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])*2);for(let k=0;k<n;k++){const t=k/n;q.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))}}q.push(P[P.length-1]);s.way=q;
  const X=q.map(p=>p[0]).concat(s.turn?s.turn.slice(0,2):[]),Z=q.map(p=>p[1]).concat(s.turn?s.turn.slice(2):[]);s.box=[Math.min(...X)-5,Math.max(...X)+5,Math.min(...Z)-5,Math.max(...Z)+5]}
// the lane at x,z, with m metres to spare on either side
function laneAt(x,z,m=0){for(const s of STATIONS){if(x<s.box[0]||x>s.box[1]||z<s.box[2]||z>s.box[3])continue;if(s.turn&&rectD(x,z,...s.turn)<=m)return s;const r=(s.hw+m)**2;for(const[a,b]of s.way)if((a-x)**2+(b-z)**2<r)return s}return null}
// its surface over the ground. It comes down to the road where the two meet
function laneY(s,x,z){const q=roadAt(x,z),d=Math.min(roadD(x,z)-4,q?q.d-q.hw:99);return lerp(.068,s.y,smooth((d+.1)/.3))}

function buildStations({at,tint,scene},far,piece){
  const draw=s=>{const W=s.way,n=W.length,T=W.map((p,i)=>{const a=W[Math.max(0,i-1)],b=W[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l]}),
      V=(x,z,y=0)=>[x,height(x,z)+laneY(s,x,z)+y,z],P=(i,o,y)=>V(...F(i,o),y),gap=(x,z)=>{const q=roadAt(x,z);return Math.min(roadD(x,z)-4,q?q.d-q.hw:99)},
      F=(i,o)=>{const k=Math.min(n-2,Math.floor(i)),t=i-k,L=(A,j)=>lerp(A[k][j],A[k+1][j],t);return[L(W,0)-L(T,1)*o,L(W,1)+L(T,0)*o]},quad=(b,p,q,r,t,c)=>b.add(tri([...p,...q,...r,...p,...r,...t]),ID,c);
    if(s.turn){const[a,c,e,f]=s.turn,b=at((a+c)/2,(e+f)/2);for(let x=a;x<c;x+=1.9)for(let z=e;z<f;z+=1.9){const X=Math.min(c,x+1.9),Z=Math.min(f,z+1.9);quad(b,V(x,z,-.004),V(x,Z,-.004),V(X,Z,-.004),V(X,z,-.004),tint('#47494c',.95+hash(x,z)*.1))}b.box((a+c)/2,height(a,e)-.05,(e+f)/2,c-a,.3,f-e,'#3b3d3f')}
    for(let i=0;i<n-1;i++){const b=at(...W[i]),c=tint('#47494c',.95+hash(i>>2,s.hw)*.1);const near=gap(...W[i])<3.2,m=near?16:4,S=near?5:1;      // in small pieces by the kerb, where it comes down to the road. What lies on the road itself is left out
      for(let j=0;j<S;j++)for(let k=0;k<m;k++){const u=-s.hw+k*s.hw*2/m,v=u+s.hw*2/m,a=i+j/S,e=i+(j+1)/S;if([[a,u],[a,v],[e,u],[e,v]].every(q=>gap(...F(...q))<-.1))continue;quad(b,P(a,v),P(a,u),P(e,u),P(e,v),c)}
      {for(const e of[-1,1]){if(Math.min(gap(...F(i,e*s.hw)),gap(...F(i+1,e*s.hw)))<.25)continue;const A=P(i,e*s.hw),B=P(i+1,e*s.hw),d=p=>[p[0],p[1]-.3,p[2]];e>0?quad(b,d(A),A,B,d(B),'#3b3d3f'):quad(b,A,d(A),d(B),B,'#3b3d3f');
          if(hash(i,e+3)<.9){const o=e*(s.hw-.16);quad(b,P(i,o+.05,.008),P(i,o-.05,.008),P(i+1,o-.05,.008),P(i+1,o+.05,.008),'#cfcdc3')}}}}
    // arrows: this way in, this way out
    if(!s.turn)for(const f of[.2,.8]){const i=Math.round((n-1)*f),b=at(...W[i]),j=i+2;for(let k=0;k<2;k++)quad(b,P(i+k,.09,.009),P(i+k,-.09,.009),P(i+k+1,-.09,.009),P(i+k+1,.09,.009),'#cfcdc3');const t=P(j+2,0,.009);b.add(tri([...P(j,.36,.009),...P(j,-.36,.009),...t]),ID,'#cfcdc3')}};
  for(const s of STATIONS)if(!!s.far===far){if(far){const b=s.box;piece((b[0]+b[1])/2,(b[2]+b[3])/2,Math.hypot(b[1]-b[0],b[3]-b[2])/2,()=>{if(still)draw(s)})}else draw(s)}
  if(!far){const M=new THREE.Matrix4(),p=new THREE.Vector3(),zero=new THREE.Matrix4().makeScale(0,0,0);for(const m of scene.children)if(m.isInstancedMesh&&m.material===plants.mats.leaf)for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);p.setFromMatrixPosition(M);if(laneAt(p.x,p.z,.6))m.setMatrixAt(i,zero)}}}
