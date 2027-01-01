// ---------- gas stations: an asphalt yard that opens onto the road in two places, and where a car can fill up ----------
// A yard is told in its own measures: u along the road, v in from the road's edge. o: where u=v=0 is. d: which way v goes ('z' or '-x').
// u0,u1,V: how far it reaches. isle: [u0,u1,depth] the kerbed island between the way in and the way out. pi: raised pump islands [u0,u1,v0,v1].
// walk: depth of the pavement it cuts through. way: the line a car drives, in at one end and out at the other. pumps: where the hoses are
const STATIONS=[
  {n:'Grimfield',o:[0,4],d:'z',u0:31,u1:49,V:17,r:1.7,isle:[36.5,43.5,4.7],walk:2.1,pi:[[35,45,9.35,10.65]],step:[33.6,46.4,15.3,16.9],price:['VALLEY FUEL','#b8402a'],grass:'#5d7036',
    pts:[[33.7,1.6],[33.8,5.8],[35.6,9.6],[38.4,11.2],[41.6,11.2],[44.4,9.6],[46.2,5.8],[46.3,1.6]],look:{w:.7,top:.5,H:1.65,c:'#cf4327',ry:0},pumps:[[38,14],[42,14]]},
  {n:'Route 9',o:[0,15],d:'z',u0:297.4,u1:318.1,V:21,r:2.6,isle:[302.8,312.2,5],pi:[[302,314,13.3,14.7]],bays:[300.4,315.2,4],price:['ROUTE 9 FUEL','#3e7a8c'],grass:'#77743c',
    pts:[[300,10.8],[300.1,17],[302,22.4],[305,25.6],[310.4,25.6],[313.4,22.6],[315.1,17.4],[315.3,11.4]],look:{w:.8,top:.55,H:1.7,c:'#3e7a8c',ry:0},pumps:[[305.5,29],[310.5,29]]},
  {n:'Harrow',o:[-530,0],d:'-x',u0:658.8,u1:685,V:24,r:1.7,isle:[665.8,680.3,3.1],walk:3,pi:[[669.3,676.7,9.8,11.2],[669.3,676.7,13.8,15.2]],kw:.2,kh:.14,wy:.12,price:['HARROW FUEL','#55753f'],grass:'#66703c',far:1,
    pts:[[-527,662.2],[-531.4,662.3],[-535.4,666.4],[-536.9,670.5],[-536.9,675.5],[-535.6,679.4],[-531.4,682.6],[-527,682.7]],look:{w:.8,top:.55,H:1.7,c:'#55753f',ry:Math.PI/2},pumps:[[-544.5,670.5],[-544.5,675.5],[-540.5,670.5],[-540.5,675.5]]},
  // a road of its own from the airport's east side, and a yard to turn in
  {n:'Harrow Airport',o:[0,126],d:'z',u0:536,u1:597.2,V:14.5,r:0,lane:[557,4.2,11.2],pi:[[546.2,549.8,11.35,12.65]],far:1,
    pts:[[599,133.6],[580,133.7],[566,133.7],[553,133.8],[541,133.8]],look:{w:.8,top:.55,H:1.7,c:'#a8382a',ry:0},pumps:[[548,138]]}];
// every pump where a car can fill up. look: width, depth and height of the pump, its colour and which way it is turned
const GASP=STATIONS.flatMap(s=>s.pumps.map(([x,z])=>({x,z,...s.look}))).map((p,i)=>({i,...p}));
for(const s of STATIONS){const P=s.pts,q=[];      // rounded: every half metre along a smooth curve through the points
  for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)],n=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])*2);for(let k=0;k<n;k++){const t=k/n;q.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))}}q.push(P[P.length-1]);s.way=q;
  s.uv=s.d==='z'?(x,z)=>[x-s.o[0],z-s.o[1]]:(x,z)=>[z-s.o[1],s.o[0]-x];s.xz=s.d==='z'?(u,v)=>[s.o[0]+u,s.o[1]+v]:(u,v)=>[s.o[0]-v,s.o[1]+u]}
// how far u reaches past the yard's side at v: the corners by the road are rounded outwards
const flare=(s,v)=>s.r&&v<s.r?s.r-Math.sqrt(Math.max(0,s.r*s.r-(s.r-Math.max(0,v))**2)):0;
// the yard at x,z, with m metres to spare on every side. Its islands count too
function laneAt(x,z,m=0){for(const s of STATIONS){const[u,v]=s.uv(x,z);if(v<-.6-m||v>s.V+m||u<s.u0-3-m||u>s.u1+3+m)continue;const f=flare(s,v);if(s.lane&&u>s.lane[0]+m){if(v>s.lane[1]-m&&v<s.lane[2]+m&&u<s.u1+m)return s;continue}if(u>s.u0-f-m&&u<s.u1+f+m)return s}return null}
// its surface over the ground
function laneY(s,x,z){const[u,v]=s.uv(x,z),on=q=>q&&u>q[0]&&u<q[1]&&v>q[2]&&v<q[3];return s.isle&&on([s.isle[0],s.isle[1],.1,s.isle[2]])?.15:s.pi.some(on)?.16:on(s.step)?.14:.07}
// true on the road's edge where a way in or out is: no white line and no kerb there
function mouthAt(x,z){for(const s of STATIONS){if(s.lane){if(Math.abs(x-s.u1)<1.5&&z>s.o[1]+s.lane[1]-2.6&&z<s.o[1]+s.lane[2]+2.6)return true;continue}const[u,v]=s.uv(x,z);if(v>-1.3&&v<.9&&u>s.u0-s.r&&u<s.u1+s.r&&(u<s.isle[0]||u>s.isle[1]))return true}return false}
// true where the yard takes the place of pavement, with the corners that buildStations draws again
const yardCut=(x,z)=>STATIONS.some(s=>{if(!s.walk)return false;const[u,v]=s.uv(x,z);return v>-.1&&v<s.V&&u>s.u0-(v<s.walk?2:0)&&u<s.u1+(v<s.walk?2:0)});

function buildStations({at,tint,scene},far,piece){
  const arc=(u,v,r,a,b,n=7)=>Array.from({length:n+1},(_,i)=>{const t=a+(b-a)*i/n;return[u+Math.cos(t)*r,v+Math.sin(t)*r]}),Q=Math.PI/2;
  const signAt=s=>[s.isle[0]+1.3,s.walk===3?1.9:s.isle[2]-1.2];
  const draw=s=>{
    const mid=s.xz((s.u0+s.u1)/2,s.V/2),b=at(...mid),G=height(...mid),V=(u,v,y)=>{const[x,z]=s.xz(u,v);return[x,G+y,z]};
    // a flat shape at height y
    const plate=(P,y,c)=>{const T=THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(...p)),[]),out=[];for(const t of T){const[p,q,r]=t.map(i=>V(...P[i],y)),up=(q[2]-p[2])*(r[0]-p[0])-(q[0]-p[0])*(r[2]-p[2])>0;out.push(...p,...(up?[...q,...r]:[...r,...q]))}b.add(tri(out),ID,c)};
    const box4=(u0,u1,v0,v1)=>[[u0,v0],[u1,v0],[u1,v1],[u0,v1]];
    // a kerb along a line: w wide to its left, h high. Both ends slope down if `low`
    const kerb=(P,w,h,c,shut,low)=>{const n=P.length,N=P.map((p,i)=>{const a=shut?P[(i+n-1)%n]:P[Math.max(0,i-1)],e=shut?P[(i+1)%n]:P[Math.min(n-1,i+1)],d1=[p[0]-a[0],p[1]-a[1]],d2=[e[0]-p[0],e[1]-p[1]],l1=Math.hypot(...d1),l2=Math.hypot(...d2),A=l1?[-d1[1]/l1,d1[0]/l1]:null,B=l2?[-d2[1]/l2,d2[0]/l2]:null,m=A&&B?[A[0]+B[0],A[1]+B[1]]:A||B,k=A&&B?2/(m[0]*m[0]+m[1]*m[1]):1;return[m[0]*k*w,m[1]*k*w]});
      const face=(p,q,r,t,c)=>{const o=[...p,...q,...r,...p,...r,...t];b.add(tri(o),ID,c);b.add(tri([...p,...r,...q,...p,...t,...r]),ID,c)};
      for(let i=0;i<(shut?n:n-1);i++){const j=(i+1)%n,H=k=>low&&(k===0||k===n-1)?.075:h,I=k=>[P[k][0]+N[k][0],P[k][1]+N[k][1]],cc=tint(c,.93+hash(i*3,P[i][0])*.12);
        face(V(...P[i],H(i)),V(...P[j],H(j)),V(...I(j),H(j)),V(...I(i),H(i)),cc);face(V(...P[i],0),V(...P[j],0),V(...P[j],H(j)),V(...P[i],H(i)),cc);face(V(...I(i),0),V(...I(j),0),V(...I(j),H(j)),V(...I(i),H(i)),cc)}};
    const stone='#aeaba0',kw=s.kw||.18,kh=s.kh||.15,edge=u=>{let v=0;const g=v=>{const[x,z]=s.xz(u,v),q=roadAt(x,z);return Math.min(roadD(x,z)-4,q?q.d-q.hw:99)};if(g(0)>0)while(v>-2&&g(v)>0)v-=.05;else while(v<2&&g(v)<0)v+=.05;return v-.06};
    // ---- asphalt, in squares of slightly different wear
    const tar='#47494c',L=s.lane;
    if(L){const[a,v0,v1]=L,y=u=>s.u1-u;for(let u=s.u0;u<a;u+=3.5)for(let v=0;v<s.V;v+=3.625)plate(box4(u,Math.min(a,u+3.5),v,v+3.625),.07,tint(tar,.95+hash(u,v)*.09));for(let u=a;u<s.u1-3;u+=6)plate(box4(u,Math.min(s.u1-3,u+6),v0,v1),.07,tint(tar,.95+hash(u,3)*.09));
      const e=s.u1,R=2.6;plate([[e-3,v0],...arc(e-R,v0-R,R,Q,0),...[...arc(e-R,v1+R,R,-Q,0)].reverse().map(p=>p),[e-3,v1]].map(p=>[p[0]+(p[0]>e-.05?.15:0),p[1]]),.07,tar);
      for(const v of[v0+.25,v1-.25])plate(box4(a+.3,e-3,v-.06,v+.06),.076,'#cfcdc3');for(let u=a+3;u<e-4;u+=7)plate(box4(u,u+3.4,(v0+v1)/2-.06,(v0+v1)/2+.06),.076,'#c9a94a')}
    else{const rows=[];for(let v=0;v<s.r;v+=s.r/8)rows.push(v);for(let v=s.r;v<s.V-.01;v+=(s.V-s.r)/Math.round((s.V-s.r)/3.6))rows.push(v);rows.push(s.V);
      const nu=Math.round((s.u1-s.u0)/3.6),U=(v,k)=>{const f=flare(s,v);return lerp(s.u0-f,s.u1+f,k/nu)};
      for(let i=0;i<rows.length-1;i++)for(let k=0;k<nu;k++){const a=rows[i],c=rows[i+1],E=i?[a,a]:[edge(U(a,k)),edge(U(a,k+1))];plate([[U(a,k),E[0]],[U(a,k+1),E[1]],[U(c,k+1),c],[U(c,k),c]],.07,tint(tar,.95+hash(Math.max(0,i-7)+s.u0,k)*.09))}}
    // ---- the kerb round the yard. Where it cuts through pavement the corners of that are made here too
    if(!L){const r=s.r,w=s.walk,A=[...arc(s.u0-r,r,r,-Q,0)],B=[...arc(s.u1+r,r,r,Math.PI,Math.PI+Q)];
      if(w){const y=s.wy||.14,c='#8b897f';plate([[s.u0-2,0],...A,[s.u0,w],[s.u0-2,w]],y,c);plate([...B,[s.u1+2,0],[s.u1+2,w],[s.u1,w]],y,c);A.unshift([s.u0-2,0]);B.push([s.u1+2,0])}
      else{A.forEach(p=>p[1]+=edge(p[0])*(1-p[1]/r)+.1*(1-p[1]/r));B.forEach(p=>p[1]+=edge(p[0])*(1-p[1]/r)+.1*(1-p[1]/r))}
      kerb([...A,[s.u0,s.V],[s.u1,s.V],...B],kw,kh,stone,false,!w)}
    else kerb([[L[0],L[2]],[L[0],s.V],[s.u0,s.V],[s.u0,0],[L[0],0],[L[0],L[1]]].map(p=>p).reverse(),-kw,kh,stone);
    // ---- islands: kerbstones round concrete or grass
    const round=(u0,u1,v0,v1,r)=>[...arc(u0+r,v0+r,r,2*Q,3*Q,5),...arc(u1-r,v0+r,r,3*Q,4*Q,5),...arc(u1-r,v1-r,r,0,Q,5),...arc(u0+r,v1-r,r,Q,2*Q,5)];
    for(const[a,c,d,e]of s.pi){const P=round(a,c,d,e,.6);plate(P,.158,'#9d9a8f');kerb(P,.14,.165,stone,true);
      for(const u of[a+.3,c-.3]){const v=(d+e)/2,[x,z]=s.xz(u,v);for(let i=0;i<5;i++)b.cyl(x,G+.25+i*.17,z,.065,.065,.17,i%2?'#26282a':'#d0a52e',9);b.ball(x,G+1.01,z,.066,'#d0a52e')}}
    if(s.isle){const[a,c,e]=s.isle,w=s.walk?s.walk:0,P=round(a,c,w?0:.25+Math.max(edge(a),edge(c)),e,1);
      if(w){plate([...P.filter(p=>p[1]<w),[c,w],[a,w]],s.wy||.14,'#8b897f');for(let u=Math.ceil(a/2)*2+1;u<c-.5;u+=2)plate(box4(u-.015,u+.015,kw,w),(s.wy||.14)+.002,'#6f6d65')}
      const g=w?[[a,w],[c,w],...P.filter(p=>p[1]>w)]:P;plate(g,.11,s.grass);kerb(P,kw,kh,stone,true);if(w)plate(box4(a+kw,c-kw,w-.06,w+.1),kh,stone);
      if(e-w>1){const v0=w+.35,v1=e-.4;for(let i=0;i<90;i++){const u=a+.5+hash(i,s.V)*(c-a-1),v=v0+hash(s.V,i)*(v1-v0),h=.12+hash(i,i)*.2,t=hash(i,7)*6.3,A=V(u-Math.cos(t)*.05,v-Math.sin(t)*.05,.1),B=V(u+Math.cos(t)*.05,v+Math.sin(t)*.05,.1),C=V(u+Math.sin(t)*.1,v+.05,.1+h);b.add(tri([...A,...B,...C,...B,...A,...C]),ID,tint(s.grass,1.05+hash(i,9)*.5))}
      for(let i=0;i<4;i++){const u=lerp(a+1,c-1,[.24,.48,.72,.97][i]),v=(v0+v1)/2+(hash(i,s.V)-.5)*.3,[x,z]=s.xz(u,v);b.ball(x,G+.3,z,.34+hash(i,2)*.1,'#48612f',.8,1,0,i);b.ball(x+.25,G+.25,z+.1,.25,'#56723a',.8,1,0,i+2)}}}
    if(s.step){const[a,c,d,e]=s.step;plate(box4(a,c,d,e),.14,'#96938a');kerb(box4(a,c,d,e),.14,.145,stone,true);for(let u=a+2;u<c-.5;u+=2)plate(box4(u-.012,u+.012,d,e),.1425,'#6f6d65')}
    // ---- paint and wear: arrows in and out, parking bays, oil, patches and cracks
    const paint=(P,c='#cfcdc3',y=.076)=>plate(P,y,c);
    if(!L)for(const f of[.17,.83]){const i=Math.round((s.way.length-1)*f),[p,q]=[s.way[i],s.way[i+2]].map(p=>s.uv(...p)),l=Math.hypot(q[0]-p[0],q[1]-p[1]),d=[(q[0]-p[0])/l,(q[1]-p[1])/l],W=(t,o)=>[p[0]+d[0]*t-d[1]*o,p[1]+d[1]*t+d[0]*o];paint([W(-.9,-.08),W(.3,-.08),W(.3,.08),W(-.9,.08)]);paint([W(.3,-.3),W(1,0),W(.3,.3)])}
    if(s.bays){const[a,c,n]=s.bays;for(let i=0;i<=n;i++){const u=lerp(a,c,i/n);paint(box4(u-.05,u+.05,s.V-4.6,s.V-.3))}}
    for(let i=0;i<14;i++){const u=s.u0+1.5+hash(i,s.V+1)*((L?L[0]:s.u1)-s.u0-3),v=s.V*.28+hash(s.V+1,i)*s.V*.62,h=hash(i,4);if(s.pi.some(q=>u>q[0]-.8&&u<q[1]+.8&&v>q[2]-.8&&v<q[3]+.8)||s.isle&&v<s.isle[2]+1&&u>s.isle[0]-1&&u<s.isle[1]+1||s.step&&v>s.step[2]-1)continue;
      if(i%3===0)paint([...Array(9)].map((_,k)=>{const t=k/9*6.283,r=(.25+h*.4)*(.75+hash(k,i)*.5);return[u+Math.cos(t)*r,v+Math.sin(t)*r]}),'#303234',.0725+i*.0001);
      else if(i%3===1)paint(box4(u,u+.9+h*1.3,v,v+.7+h),h<.5?'#3c3e41':'#515356',.0715+i*.0001);
      else{let p=[u,v],t=h*6;for(let k=0;k<5;k++){const q=[p[0]+Math.cos(t)*.5,p[1]+Math.sin(t)*.5],o=[-Math.sin(t)*.018,Math.cos(t)*.018];if(q[1]<s.V-.5&&q[0]>s.u0+.5&&q[0]<s.u1-.5)paint([[p[0]-o[0],p[1]-o[1]],[q[0]-o[0],q[1]-o[1]],[q[0]+o[0],q[1]+o[1]],[p[0]+o[0],p[1]+o[1]]],'#2c2d2f',.073);p=q;t+=(hash(k,i)-.5)*1.4}}}
    // ---- the price sign on the island, seen from both ways along the road
    if(s.price){const[u,v]=signAt(s),[x,z]=s.xz(u,v),ry=s.d==='z'?0:Q,[t,c]=s.price;b.M=mat4(x,G,z,1,1,1,ry);for(const o of[-.62,.62])b.box(0,1.9,o,.14,3.7,.14,'#6a6f70');b.box(0,3.1,0,.26,2.3,1.5,'#e0dccf');b.box(0,4.28,0,.34,.1,1.6,c);b.box(0,1.93,0,.34,.1,1.6,c);b.M=null;
      const f=document.createElement('canvas');f.width=300;f.height=450;const q=f.getContext('2d');q.fillStyle='#e6e1d3';q.fillRect(0,0,300,450);q.fillStyle=c;q.fillRect(0,0,300,120);q.textAlign='center';q.textBaseline='middle';q.fillStyle='#f0ead8';q.font='700 62px "Barlow Condensed","Bahnschrift","Arial Narrow",Arial,sans-serif';q.fillText(t,150,64,276);
      [['REGULAR','1.89'],['DIESEL','2.04'],['PREMIUM','-.--']].forEach(([n,p],i)=>{const y=180+i*100;q.fillStyle='#2b2e30';q.fillRect(150,y-38,130,76);q.textAlign='left';q.font='700 36px "Barlow Condensed","Bahnschrift","Arial Narrow",Arial,sans-serif';q.fillText(n,16,y+2,126);q.textAlign='center';q.fillStyle='#e2b548';q.font='700 62px "Barlow Condensed","Bahnschrift","Arial Narrow",Arial,sans-serif';q.fillText(p,215,y+4,118)});
      for(let i=0;i<90;i++){q.fillStyle='rgba(50,36,24,'+(.05+hash(i,3)*.16)+')';q.fillRect(hash(i,1)*300,hash(i,2)*450,1+hash(i,4)*6,1+hash(i,5)*5)}
      for(const e of[-1,1]){const m=new THREE.CanvasTexture(f);m.encoding=THREE.sRGBEncoding;m.anisotropy=8;const g=new THREE.Mesh(new THREE.PlaneGeometry(1.4,2.1),new THREE.MeshLambertMaterial({map:m}));g.position.set(x+Math.cos(ry)*.14*e,G+3.1,z-Math.sin(ry)*.14*e);g.rotation.y=ry+e*Q;late(scene,g,x,z,4)}}};
  const firm=s=>{const post=(u,v,w,d,h)=>{const[x,z]=s.xz(u,v);solidBox(x,z,s.d==='z'?w:d,s.d==='z'?d:w,0,h)};for(const[a,c,d,e]of s.pi)for(const u of[a+.3,c-.3])post(u,(d+e)/2,.14,.14,1);if(s.price)post(...signAt(s),.3,1.5,4.3)};
  for(const s of STATIONS)if(!!s.far===far){if(far){const[x,z]=s.xz((s.u0+s.u1)/2,s.V/2);piece(x,z,Math.hypot(s.u1-s.u0,s.V)/2+3,()=>{firm(s);if(still)draw(s)})}else{firm(s);draw(s)}}
  if(!far){const M=new THREE.Matrix4(),p=new THREE.Vector3(),zero=new THREE.Matrix4().makeScale(0,0,0);for(const m of scene.children)if(m.isInstancedMesh&&m.material===plants.mats.leaf)for(let i=0;i<m.count;i++){m.getMatrixAt(i,M);p.setFromMatrixPosition(M);if(laneAt(p.x,p.z,.4))m.setMatrixAt(i,zero)}}}
