// ---------- the ground round every home: a fenced yard, a way to the door, a driveway to the road, and in town a pavement with its kerb ----------
// Worked out once, when everything else stands (so a fence leaves out whatever is already there), and drawn as pieces (outland.js).
// Fences run down the middle of the zombies' one metre squares, so the dead walk round them instead of into them. Every yard has three ways in.
// lamp posts that stood where a driveway goes: where each stands now
const MOVED={'48,-6.6':[49.6,-6.6],'-608,457.3':[-609.6,457.3],'-570,714.7':[-571.6,714.7],'-521.3,486':[-521.3,488],'-521.3,548':[-521.3,546.4],'-521.3,672':[-521.3,671],'-50,-617':[-48.4,-617]};
// where no grass grows: driveways, paths and garage floors, by 20 m squares, with a blade's length to spare
const bare=new Map(),bareKey=(x,z)=>Math.floor(x/20)+','+Math.floor(z/20);
function noGrass([x0,x1,z0,z1]){const r=[x0-.35,x1+.35,z0-.35,z1+.35];for(let i=Math.floor(r[0]/20);i<=Math.floor(r[1]/20);i++)for(let j=Math.floor(r[2]/20);j<=Math.floor(r[3]/20);j++){const k=i+','+j;(bare.get(k)||bare.set(k,[]).get(k)).push(r)}}
const bareAt=(x,z)=>!!bare.get(bareKey(x,z))?.some(r=>x>r[0]&&x<r[1]&&z>r[2]&&z<r[3]);
const moved=(x,z)=>MOVED[+x.toFixed(1)+','+ +z.toFixed(1)]||[x,z];
const yards=[],garages=[],bays=[],inDrive=[],draft=[];   // one yard per home, and where the garages stand (for the tests too)
function buildYards({at,tint}){
  const OUT={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]},homesD=dwellings.filter(h=>h.home&&!h.shop&&!h.loot&&!h.empty),done=new Set();
  const boxOf=h=>[[h.x-h.w/2,h.x+h.w/2,h.z-h.d/2,h.z+h.d/2],...(h.wings||[])];
  const over=(a,b,m=0)=>a[0]<b[1]+m&&a[1]>b[0]-m&&a[2]<b[3]+m&&a[3]>b[2]-m;
  const onRoadAt=(x,z,m=0)=>{const q=roadAt(x,z);return!!q&&q.d<q.hw+m};
  function solidAt(r,poles=true){for(let i=gi(r[0]);i<=gi(r[1]);i++)for(let j=gi(r[2]);j<=gi(r[3]);j++)for(const o of grid[j*GN+i]){if(o.off||!poles&&o.pole)continue;const q=o.r?[o.x-o.r,o.x+o.r,o.z-o.r,o.z+o.r]:[o.x0,o.x1,o.z0,o.z1];if(over(r,q))return true}return false}
  homesD.forEach((h,n)=>{
    const F=OUT[h.face],ns=!!F[1],L=ns?h.w:h.d,D=ns?h.d:h.w,A=ns?[1,0]:[0,1];
    // a along the front, v out from the front wall (behind the house it is negative)
    const P=(a,v)=>[h.x+A[0]*a+F[0]*(D/2+v),h.z+A[1]*a+F[1]*(D/2+v)];
    const R=(a0,a1,v0,v1)=>{const[x0,z0]=P(a0,v0),[x1,z1]=P(a1,v1);return[Math.min(x0,x1),Math.max(x0,x1),Math.min(z0,z1),Math.max(z0,z1)]};
    const own=boxOf(h),local=r=>{const u=[(r[0]-h.x)*A[0]+(r[2]-h.z)*A[1],(r[1]-h.x)*A[0]+(r[3]-h.z)*A[1]],w=[(r[0]-h.x)*F[0]+(r[2]-h.z)*F[1]-D/2,(r[1]-h.x)*F[0]+(r[3]-h.z)*F[1]-D/2];
      return[Math.min(...u),Math.max(...u),Math.min(...w),Math.max(...w)]};
    const mine=own.map(local),a0=Math.min(...mine.map(q=>q[0])),a1=Math.max(...mine.map(q=>q[1])),vb=Math.min(...mine.map(q=>q[2]));
    // how far the yard reaches: half way to the neighbour, and no more than a few metres
    let left=5,right=5,back=7;
    for(const o of homesD.concat(dwellings.filter(q=>!homesD.includes(q)))){if(o===h)continue;for(const q of boxOf(o).map(local)){
      if(q[3]>vb&&q[2]<1){if(q[0]>=a1)right=Math.min(right,(q[0]-a1)/2);if(q[1]<=a0)left=Math.min(left,(a0-q[1])/2)}
      if(q[1]>a0&&q[0]<a1&&q[3]<=vb)back=Math.min(back,(vb-q[3])/2)}}
    const la=a0-Math.max(.5,left),ra=a1+Math.max(.5,right),bv=vb-Math.max(.5,back);
    // the road in front
    const roadOut=a=>{for(let v=.5;v<=45;v+=.25){const[x,z]=P(a,v);if(onRoadAt(x,z))return v}return 0};
    const front=roadOut(0),[cx,cz]=P(0,3),town=!!front&&homesD.filter(o=>o!==h&&Math.hypot(o.x-h.x,o.z-h.z)<45).length>=2;
    // the driveway: down one side of the house, clear of lamp posts, poles and whatever stands there. The side without a wing first
    const wing=s=>mine.slice(1).some(q=>s>0?q[1]>L/2+1:q[0]<-L/2-1);
    let ds=0,da=0,dr=0;
    for(const s of[n%2?1:-1,n%2?-1:1].sort((p,q)=>wing(p)-wing(q))){const edge=s>0?a1:-a0,room=(s>0?ra:-la)-edge;
      for(const off of[0,.6,1.2]){if(ds||room<3.4+off)continue;const a=s*(edge+1.9+off),to=roadOut(a);if(!to)continue;
        const r=R(a-1.6,a+1.6,-Math.min(4.5,D-1),to);
        if(!solidAt([r[0]+.05,r[1]-.05,r[2]+.05,r[3]-.05],false)&&!lived.some(l=>l.out&&over(r,l.r))){ds=s;da=a;dr=to}}}
    if(ds){const r=R(da-1.7,da+1.7,-Math.min(4.5,D-1),dr+.6);for(const o of cols)if(o.pole&&o.x>r[0]&&o.x<r[1]&&o.z>r[2]&&o.z<r[3])inDrive.push([+o.x.toFixed(2),+o.z.toFixed(2),r.map(v=>+v.toFixed(2)),ns?'x':'z'])}
    // most have a garage at the end of it, if there is ground for one. Some of those have a wreck left in them, and need more ground
    let garage=null;
    if(ds&&hash(h.x*1.3,h.z*.7)<.85)for(const[W,L,wreck]of[...(hash(h.x*.9,h.z*2.3)<.65?[[3.8,6.2,true]]:[]),[3.4,5.2,false]]){
      const ga=da+ds*(W-3.4)/2,g=R(ga-W/2,ga+W/2,-3-L,-3),m=[g[0]-.3,g[1]+.3,g[2]-.3,g[3]+.3],X=(g[0]+g[1])/2,Z=(g[2]+g[3])/2,y=height(X,Z);
      let ok=Math.abs(ga)+W/2<=(ds>0?ra:-la)+.1&&!solidAt(m)&&!lived.some(l=>l.out&&over(m,l.r))&&!dwellings.some(o=>boxOf(o).some(q=>over(g,q,o===h?.1:.8)))&&!garages.some(q=>over(g,q,.5))&&
        !boxes.some(q=>over(m,[q.x-q.hw,q.x+q.hw,q.z-q.hd,q.z+q.hd]))&&!loot.some(q=>over(m,[q.x,q.x,q.z,q.z]))&&!carSpots.some(q=>Math.hypot(q.x-X,q.z-Z)<4.5);
      for(let i=0;i<=4&&ok;i++)for(let j=0;j<=4;j++){const x=lerp(m[0],m[1],i/4),z=lerp(m[2],m[3],j/4);if(onRoadAt(x,z,1.5)||laneAt(x,z,1)||deepWater(x,z)||Math.abs(height(x,z)-y)>.08){ok=false;break}}
      if(ok){garage={X,Z,W,L,wreck};garages.push(g);noGrass(g);bays.push({X,Z,y,W,L,wreck,F});break}}
    const deep=garage?Math.min(bv,-3.8-garage.L):bv;
    // the front fence stands this far out
    const fv=front?Math.max(1.8,Math.min(9,front-(town?2.3:1.2))):6;
    // what the side fences must go round: the house with room to walk past it, the driveway and the garage
    const core=[R(a0-1.1,a1+1.1,vb-.8,Math.min(1.8,fv))];if(ds)core.push(R(da-2.1,da+2.1,-Math.min(4.5,D-1),fv));
    if(garage){const ga=da+ds*(garage.W-3.4)/2;core.push(R(ga-garage.W/2-.5,ga+garage.W/2+.5,-3.8-garage.L,-3))}
    const rect=[...R(la,ra,deep,fv)];for(const q of core){rect[0]=Math.min(rect[0],q[0]);rect[1]=Math.max(rect[1],q[1]);rect[2]=Math.min(rect[2],q[2]);rect[3]=Math.max(rect[3],q[3])}
    const hull=[Math.min(...core.map(q=>q[0])),Math.max(...core.map(q=>q[1])),Math.min(...core.map(q=>q[2])),Math.max(...core.map(q=>q[3]))];
    draft.push({h,town,front,drive:ds?{a:da,to:dr}:null,rect,core:hull,garage,face:h.face,shared:[],fence:[],lawn:[],walk:[],kerb:[],pave:[],path:[],P,R,local,L,D,ds,da,dr})});
  const cell=(x,z,alongX)=>alongX?[x-.5,x+.5,z-.06,z+.06]:[x-.06,x+.06,z-.5,z+.5],key=(x,z,alongX)=>Math.round(x*2)+','+Math.round(z*2)+(alongX?'x':'z');
  const open=r=>yards.some(q=>q.ways.some(w=>over(r,w)));
  function blocked(x,z,alongX){const r=cell(x,z,alongX);
    return dwellings.some(o=>boxOf(o).some(q=>over(r,q,.5)))||garages.some(q=>over(r,q,.15))||solidAt([r[0]-.08,r[1]+.08,r[2]-.08,r[3]+.08])||onRoadAt(x,z,1.2)||!!laneAt(x,z,1)||deepWater(x,z)||
      boxes.some(q=>Math.abs(q.x-x)<q.hw+.7&&Math.abs(q.z-z)<q.hd+.7)||loot.some(q=>Math.hypot(q.x-x,q.z-z)<.6)||carSpots.some(q=>Math.hypot(q.x-x,q.z-z)<2.5)||
      Math.abs(height(x+(alongX?.5:0),z+(alongX?0:.5))-height(x-(alongX?.5:0),z-(alongX?0:.5)))>.3}
  // ---- neighbours share one fence between them, never two side by side ----
  const FRONT={n:2,s:3,e:1,w:0};
  for(let pass=0;pass<2;pass++)for(let i=0;i<draft.length;i++)for(let j=0;j<i;j++){const P=draft[i],Q=draft[j],A=P.rect,B=Q.rect;
    const sep=k=>Math.max(Q.core[k]-P.core[k+1],P.core[k]-Q.core[k+1]),k=sep(0)>sep(2)?0:2,o=2-k;
    if(Math.min(A[o+1],B[o+1])-Math.max(A[o],B[o])<2)continue;
    const[lo,hi]=A[k]+A[k+1]<B[k]+B[k+1]?[P,Q]:[Q,P],gap=hi.rect[k]-lo.rect[k+1];if(gap>3.5)continue;
    const c0=lo.core[k+1],c1=hi.core[k];let m=c0<=c1?clamp((lo.rect[k+1]+hi.rect[k])/2,c0,c1):(c0+c1)/2;
    // of the places it could stand, the one with the least in the way
    {const u0=Math.floor(Math.max(A[o],B[o]))+.5,u1=Math.min(A[o+1],B[o+1]),base=Math.floor(m)+.5;let bc=1e9;
      for(const t of[0,1,-1,2,-2]){const v=base+t;if(t&&(v<Math.min(c0,c1)-.5||v>Math.max(c0,c1)+.5))continue;let c=Math.abs(t)*.4;for(let u=u0+1;u<u1;u++)if(blocked(k?u:v,k?v:u,!!k))c++;if(c<bc){bc=c;m=v}}}
    lo.rect[k+1]=m;hi.rect[k]=m;lo.shared[k+1]=hi.shared[k]=true;
    // side by side on one street: their front fences stand in one line
    const f=FRONT[P.face];if(P.face===Q.face&&f>>1!==k>>1&&Math.abs(A[f]-B[f])<4){const v=f&1?Math.min(A[f],B[f]):Math.max(A[f],B[f]);A[f]=B[f]=v;P.fvAt=Q.fvAt=v}}
  for(const Y of draft){const{h,town,front,P,R,local,L,D,ds,da,dr,garage}=Y,n=0;
    const[la,ra,deep,fv]=local(Y.rect),roadOut=a=>{for(let v=.5;v<=45;v+=.25){const[x,z]=P(a,v);if(onRoadAt(x,z))return v}return 0};
    const[px,pz]=P(0,fv-.5),paved=floorAt(px,pz)-height(px,pz)>.08;
    Y.paved=paved;          // built on tarmac or paving: the yard is laid with grass
    // lawn: four strips round the house, a metre at a time so they follow the ground
    const grass=(u0,u1,v0,v1)=>{for(let u=u0;u<u1-.05;u+=4)for(let v=v0;v<v1-.05;v+=4){const r=R(u,Math.min(u1,u+4),v,Math.min(v1,v+4));if(!laneAt((r[0]+r[1])/2,(r[2]+r[3])/2,1))Y.lawn.push(r)}};
    if(paved){grass(la,ra,0,fv);grass(la,-L/2,-D,0);grass(L/2,ra,-D,0);grass(la,ra,deep,-D)}
    // the way from the pavement to the door, and the driveway
    const strip=(list,u0,u1,v0,v1)=>{for(let v=v0;v<v1-.05;v+=2){const r=R(u0,u1,v,Math.min(v1,v+2)),X=(r[0]+r[1])/2,Z=(r[2]+r[3])/2;if(!onRoadAt(X,Z)&&!laneAt(X,Z,1))list.push(r)}};
    if(front)strip(Y.path,-.65,.65,1.9,town?front-2:front-.1);
    if(ds)strip(Y.pave,da-1.5,da+1.5,garage?-3:-Math.min(4.5,D-1),dr-.05);
    // where people go in and out: the path and the driveway. The fence is whole everywhere else
    Y.ways=[R(-1.1,1.1,0,Math.max(fv,front||0)+3),...(ds?[R(da-1.55,da+1.55,-Math.min(4.5,D-1),Math.max(dr,fv+3))]:[])];
    Y.corner=[[Y.rect[0],Y.rect[2]],[Y.rect[1],Y.rect[3]]];
    for(const r of[...Y.pave,...Y.path])noGrass(r);
    yards.push(Y)}
  // ---- in town: one pavement along the road and a kerb at its edge, unbroken from plot to plot and dropped at the driveways
  {const runs=[];
    for(const Y of yards){if(!Y.town)continue;const ns=Y.face==='n'||Y.face==='s',F=OUT[Y.face],[x,z]=Y.P(0,Y.front),line=ns?z:x,r=Y.rect,u0=ns?r[0]:r[2],u1=ns?r[1]:r[3];
      runs.push({Y,ns,F,line,u0,u1,key:Y.face+Math.round(line)})}
    runs.sort((p,q)=>p.key<q.key?-1:p.key>q.key?1:p.u0-q.u0);
    const dropped=(x,z)=>yards.some(q=>q.ds&&q.ways.slice(1).some(w=>over([x-1,x+1,z-1,z+1],w)));
    runs.forEach((q,i)=>{const next=runs[i+1],end=next&&next.key===q.key&&next.u0-q.u1<20?Math.max(q.u1,next.u0):q.u1,{Y,ns,F,line}=q,out=ns?F[1]:F[0];
      // a strip from d0 to d1 short of the road's edge
      const band=(u,e,d0,d1)=>{const a=line-out*d0,b=line-out*d1;return ns?[u,e,Math.min(a,b),Math.max(a,b)]:[Math.min(a,b),Math.max(a,b),u,e]};
      for(let u=q.u0;u<end-.05;u+=2){const e=Math.min(end,u+2),w=band(u,e,2,.18),k=band(u,e,.18,0),mid=band(u,e,-.4,-.6),x=(w[0]+w[1])/2,z=(w[2]+w[3])/2,X=(mid[0]+mid[1])/2,Z=(mid[2]+mid[3])/2;
        if(!onRoadAt(X,Z,.2)||onRoadAt(x,z,-.2)||laneAt(x,z,1)||dwellings.some(o=>boxOf(o).some(b=>over(w,b,.1))))continue;
        if(floorAt(x,z)-height(x,z)<.03)Y.walk.push(w);if(!dropped((k[0]+k[1])/2,(k[2]+k[3])/2))Y.kerb.push(k)}
      Y.reach=Math.max(Y.reach||0,end-q.u0)})}
  // ---- the fences: four lines round each yard, each moved a step or two where that leaves fewer holes. Only the ways in are open ----
  for(const Y of yards){
    const snap=v=>Math.floor(v)+.5,[p,q]=Y.corner,lo=[snap(Math.min(p[0],q[0])),snap(Math.min(p[1],q[1]))],hi=[snap(Math.max(p[0],q[0])),snap(Math.max(p[1],q[1]))],F=OUT[Y.face];
    // a line is fixed at 'at' (z if it runs along x) and runs from a to b
    const cells=(alongX,at,a,b)=>{const L=[];for(let u=a+.5;u<b;u++){const x=alongX?u:at,z=alongX?at:u;if(!open(cell(x,z,alongX)))L.push([x,z,alongX])}return L};
    const best=(alongX,at,out,a,b,shared)=>{const front=(alongX?F[1]:F[0])===out;let bk=0,bc=1e9;
      for(const k of shared?[0]:front?[0,-1,-2]:[0,1,-1,2,-2]){const v=at+k*out;let c=Math.abs(k)*.4;if(!front)c+=(b-a-cells(alongX,v,a,b).length)*.9;
        for(const[x,z]of cells(alongX,v,a,b)){if(done.has(key(x,z,alongX)))continue;if(blocked(x,z,alongX))c+=1;else if(done.has(key(x+(alongX?0:1),z+(alongX?1:0),alongX))||done.has(key(x-(alongX?0:1),z-(alongX?1:0),alongX)))c+=.7}
        if(c<bc){bc=c;bk=k}}
      return at+bk*out};
    const S=Y.shared,x0=best(false,lo[0],-1,lo[1],hi[1],S[0]),x1=best(false,hi[0],1,lo[1],hi[1],S[1]),z0=best(true,lo[1],-1,x0,x1,S[2]),z1=best(true,hi[1],1,x0,x1,S[3]);
    for(const[x,z,alongX]of[...cells(true,z0,x0,x1),...cells(true,z1,x0,x1),...cells(false,x0,z0,z1),...cells(false,x1,z0,z1)]){
      const k=key(x,z,alongX);if(done.has(k)||blocked(x,z,alongX))continue;done.add(k);Y.fence.push([x,z,alongX])}}
  for(const Y of yards){const h=Y.h,front=Y.front,paved=Y.paved;
    const col=['#d8d4c6','#8d6a45','#cfcbbd','#6e5a44'][Math.floor(hash(h.x,h.z*1.7)*4)],[X,Z]=[(Y.rect[0]+Y.rect[1])/2,(Y.rect[2]+Y.rect[3])/2];
    pieces.add(X,Z,Math.hypot(Y.rect[1]-Y.rect[0],Y.rect[3]-Y.rect[2])/2+(front||0)/2+3+(Y.reach||0)/2,()=>{
      // a flat slab with its top this far over the ground
      const slab=(r,top,c,walk=true)=>{const x=(r[0]+r[1])/2,z=(r[2]+r[3])/2,y=height(x,z);at(x,z).box(x,y+top-.08,z,r[1]-r[0],.16,r[3]-r[2],c);if(walk)decks.push([r[0],r[1],r[2],r[3],top])};
      for(const r of Y.walk)slab(r,.1,tint('#aeaba0',.92+hash(r[0],r[2])*.14));
      for(const r of Y.pave)slab(r,paved?.136:.035,tint('#5d5e5d',.92+hash(r[0],r[2])*.14));
      for(const r of Y.path)slab(r,paved?.14:.045,tint('#b3ae9f',.92+hash(r[2],r[0])*.14));
      for(const r of Y.lawn)slab(r,.128,tint('#66703c',.93+hash(r[0],r[2])*.12));
      for(const r of Y.kerb)slab(r,.17,'#c6c3b8');
      if(Y.garage){const{X,Z,W,L}=Y.garage,F=OUT[Y.face],y=height(X,Z),b=at(X,Z),wall=['#c9c6ba','#8a5646','#71868f','#a58a6a'][Math.floor(hash(h.x*.3,h.z)*4)];
        // drawn in its own measure: u across, v towards the road
        const box=(u,v,y0,y1,wu,wv,c,hit)=>{const cx=X+(F[1]?u:v*F[0]),cz=Z+(F[1]?v*F[1]:u),wx=F[1]?wu:wv,wz=F[1]?wv:wu;if(c)b.box(cx,y+(y0+y1)/2,cz,wx,y1-y0,wz,c);if(hit)solidBox(cx,cz,wx,wz,y+y0,y+y1)};
        {const wx=F[1]?W:L,wz=F[1]?L:W;decks.push([X-wx/2,X+wx/2,Z-wz/2,Z+wz/2,.14])}box(0,0,-.1,.14,W,L,'#8a887f');
        for(const e of[-1,1]){box(e*(W/2-.07),0,0,2.5,.14,L,null,true);for(let i=0;i<9;i++)box(e*(W/2-.07),0,i*.278,(i+1)*.278-.012,.14,L,tint(wall,.9+hash(i,e+X)*.15));box(e*(W/2-.13),L/2-.07,0,2.5,.28,.16,'#ddd6c4')}
        box(0,-L/2+.07,0,2.5,W-.28,.14,null,true);for(let i=0;i<9;i++)box(0,-L/2+.07,i*.278,(i+1)*.278-.012,W-.28,.14,tint(wall,.9+hash(i,Z)*.15));
        box(0,L/2-.07,2.3,2.5,W,.16,'#ddd6c4');          // the door itself moves: garagedoors.js
        box(0,0,2.5,2.62,W+.1,L+.1,'#b9ae98');b.M=mat4(X,y+2.62,Z,1,1,1,F[1]?Math.PI/2:0);b.roof(0,0,0,L+.4,.9,W+.45,tint(['#495158','#74443a','#59402f'][Math.floor(hash(h.x,h.z*.3)*3)],1));b.M=null;solidBox(X,Z,F[1]?W:L,F[1]?L:W,y+2.5,y+3.1);
        const bu=1.05-W/2;box(bu,-L/2+.39,.86,.92,1.8,.5,'#6d5a44');for(const u of[-.82,.82])box(bu+u,-L/2+.39,0,.86,.08,.44,'#4d3a2b');box(bu,-L/2+.39,0,.92,1.8,.5,null,true);          // the workbench
        box(.3,.4,.14,.145,1.1,1.6,'#4a4a47')}
      for(const[x,z,alongX]of Y.fence)knock('f',x,z,()=>{const y=height(x,z),b=at(x,z),c=tint(col,.88+hash(x,z)*.2),put=(o,yy,len,hh,wd,cc=c)=>alongX?b.box(x+o,y+yy,z,len,hh,wd,cc):b.box(x,y+yy,z+o,wd,hh,len,cc);
        for(const o of[-.46,.46])put(o,.52,.09,1.04,.09);for(const yy of[.34,.78])put(0,yy,1,.07,.035);for(let i=0;i<4;i++){const o=-.3+i*.2;put(o,.52,.09,.92+(hash(x+i,z)>.93?-.35:0),.02)}
        alongX?solidBox(x,z,1,.1,y,y+1):solidBox(x,z,.1,1,y,y+1)},{tag:alongX?'':'z'})})}}

// ---- what is inside them. Built after every other box, so that the numbers saved worlds know stay as they are ----
function buildGarages({at,tint,car}){
  for(const[n,G]of bays.entries()){const{X,Z,y,W,L,F}=G,ns=!!F[1],ry=Math.atan2(F[0],F[1]),P=(u,v)=>[X+(ns?u:v*F[0]),Z+(ns?v*F[1]:u)],size=(wu,wv)=>ns?[wu,wv]:[wv,wu];
    // loot shows lying on the bench
    {const[x,z]=P(1.05-W/2,-L/2+.39);box(x,z,...size(1.8,.5),'workbench');Object.assign(boxes[boxes.length-1],{nolid:true,rack:[{x,y:y+.925,z,len:1.6,ax:ns?'x':'z'}]})}
    // a tool cabinet in the other corner
    {const[x,z]=P(W/2-.62,-L/2+.41),col=['#8c2f24','#3f5566','#55603f'][n%3],b=at(x,z);hollow(b,x,y+.14,z,ry,.9,.5,1.75,col);solidBox(x,z,...size(.9,.5),y+.14,y+1.89);box(x,z,...size(.9,.5),'toolchest');fitDoors(x,y+.14,z,ry,.9,.5,1.75,tint(col,1.1))}
    if(G.wreck){const[x,z]=P(0,L/2-2.55);car(x,z,ry+Math.PI,['#8c4436','#48646f','#a58846','#6f7a72','#c4bfae'][Math.floor(hash(X,Z)*5)],0,0,.14)}
    // nothing is searched through a wall
    const wall=(u,v,wu,wv)=>{const[x,z]=P(u,v),[wx,wz]=size(wu,wv),r=[x-wx/2,x+wx/2,z-wz/2,z+wz/2];parts.push(r);return r};
    for(const e of[-1,1])wall(e*(W/2-.07),0,.14,L);wall(0,-L/2+.07,W,.14);
    // the door: shut to begin with. The dead's map of the ground is made without it, so they come up to it and hammer
    G.door=wall(0,L/2-.17,W-.28,.1);G.shut=[...G.door];[G.x,G.z]=P(0,L/2-.17);
    const[x0,x1,z0,z1]=G.door;solid(G.sol={x0,x1,z0,z1,y0:y,y1:y+2.3,off:true});G.ry=ry}}
