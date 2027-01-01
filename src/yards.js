// ---------- the ground round every home: a fenced yard, a way to the door, a driveway to the road, and in town a pavement with its kerb ----------
// Worked out once, when everything else stands (so a fence leaves out whatever is already there), and drawn as pieces (outland.js).
// Fences run down the middle of the zombies' one metre squares, so the dead walk round them instead of into them. Every yard has three ways in.
const yards=[];          // one per home, for the tests
function buildYards({at,tint}){
  const OUT={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]},homesD=dwellings.filter(h=>h.home&&!h.shop&&!h.loot&&!h.empty),done=new Set();
  const boxOf=h=>[[h.x-h.w/2,h.x+h.w/2,h.z-h.d/2,h.z+h.d/2],...(h.wings||[])];
  const over=(a,b,m=0)=>a[0]<b[1]+m&&a[1]>b[0]-m&&a[2]<b[3]+m&&a[3]>b[2]-m;
  const onRoadAt=(x,z,m=0)=>{const q=roadAt(x,z);return!!q&&q.d<q.hw+m};
  function solidAt(r){for(let i=gi(r[0]);i<=gi(r[1]);i++)for(let j=gi(r[2]);j<=gi(r[3]);j++)for(const o of grid[j*GN+i]){if(o.off)continue;const q=o.r?[o.x-o.r,o.x+o.r,o.z-o.r,o.z+o.r]:[o.x0,o.x1,o.z0,o.z1];if(over(r,q))return true}return false}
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
    const roadOut=a=>{for(let v=.5;v<=30;v+=.25){const[x,z]=P(a,v);if(onRoadAt(x,z))return v}return 0};
    const front=roadOut(0),[cx,cz]=P(0,3),town=!!front&&homesD.filter(o=>o!==h&&Math.hypot(o.x-h.x,o.z-h.z)<45).length>=2;
    // the driveway: down the side of the house with the most room, the one without a wing first
    const roomR=ra-L/2,roomL=-L/2-la,wing=s=>mine.slice(1).some(q=>s>0?q[1]>L/2+1:q[0]<-L/2-1);
    let ds=0;for(const s of[n%2?1:-1,n%2?-1:1])if(!ds&&!wing(s)&&(s>0?roomR:roomL)>=3.4&&!lived.some(l=>l.out&&over(R(s*(L/2+.4),s*(L/2+3.4),-Math.min(4.5,D-1),7),l.r)))ds=s;
    const da=ds*(L/2+1.9),dr=ds?roadOut(da):0;if(!dr)ds=0;
    // the front fence stands this far out
    const fv=front?Math.max(1.8,Math.min(9,front-(town?2.3:1.2))):6;
    const Y={h,town,front,drive:ds?{a:da,to:dr}:null,rect:R(la,ra,bv,fv),fence:[],lawn:[],walk:[],kerb:[],pave:[],path:[]};
    const[px,pz]=P(0,fv-.5),paved=floorAt(px,pz)-height(px,pz)>.08;
    Y.paved=paved;          // built on tarmac or paving: the yard is laid with grass
    // lawn: four strips round the house, a metre at a time so they follow the ground
    const grass=(u0,u1,v0,v1)=>{for(let u=u0;u<u1-.05;u+=4)for(let v=v0;v<v1-.05;v+=4){const r=R(u,Math.min(u1,u+4),v,Math.min(v1,v+4));if(!laneAt((r[0]+r[1])/2,(r[2]+r[3])/2,1))Y.lawn.push(r)}};
    if(paved){grass(la,ra,0,fv);grass(la,-L/2,-D,0);grass(L/2,ra,-D,0);grass(la,ra,bv,-D)}
    // the way from the pavement to the door, and the driveway
    const strip=(list,u0,u1,v0,v1)=>{for(let v=v0;v<v1-.05;v+=2){const r=R(u0,u1,v,Math.min(v1,v+2)),X=(r[0]+r[1])/2,Z=(r[2]+r[3])/2;if(!onRoadAt(X,Z)&&!laneAt(X,Z,1))list.push(r)}};
    if(front)strip(Y.path,-.65,.65,1.9,town?front-2:front-.1);
    if(ds)strip(Y.pave,da-1.5,da+1.5,-Math.min(4.5,D-1),dr-.05);
    // in town: a pavement along the road and a kerb at its edge, dropped at the driveway
    if(town){const pv=front-2;for(let u=la;u<ra-.05;u+=2){const e=Math.min(ra,u+2),mid=(u+e)/2,[x,z]=P(mid,pv+1),f=roadOut(mid);if(!f||Math.abs(f-front)>.6||laneAt(x,z,1))continue;
        if(floorAt(x,z)-height(x,z)<.03)Y.walk.push(R(u,e,pv,front-.18));
        const k=R(u,e,front-.18,front);if(!ds||Math.abs(mid-da)>2.4)Y.kerb.push(k)}}
    // the fence, one metre at a time, on the middle line of the squares
    const snap=v=>Math.floor(v)+.5,[qx0,qz0]=P(la,bv),[qx1,qz1]=P(ra,fv);
    const x0=snap(Math.min(qx0,qx1)),x1=snap(Math.max(qx0,qx1)),z0=snap(Math.min(qz0,qz1)),z1=snap(Math.max(qz0,qz1));
    const seg=(x,z,alongX)=>{const key=Math.round(x*2)+','+Math.round(z*2)+(alongX?'x':'z');if(done.has(key))return;
      const a=(x-h.x)*A[0]+(z-h.z)*A[1],v=(x-h.x)*F[0]+(z-h.z)*F[1]-D/2;
      if(v>fv-1.2&&(Math.abs(a)<1.5||ds&&Math.abs(a-da)<2.1))return;          // the gate and the driveway
      if(v<bv+1.2&&Math.abs(a)<1.6)return;                                     // a way out at the back
      const r=alongX?[x-.5,x+.5,z-.06,z+.06]:[x-.06,x+.06,z-.5,z+.5];
      if(homesD.some(o=>boxOf(o).some(q=>over(r,q,.9)))||dwellings.some(o=>over(r,boxOf(o)[0],.9)))return;
      if(solidAt([r[0]-.45,r[1]+.45,r[2]-.45,r[3]+.45])||onRoadAt(x,z,1.2)||laneAt(x,z,1)||deepWater(x,z))return;
      if(boxes.some(q=>Math.abs(q.x-x)<q.hw+1.1&&Math.abs(q.z-z)<q.hd+1.1)||loot.some(q=>Math.hypot(q.x-x,q.z-z)<.8)||carSpots.some(q=>Math.hypot(q.x-x,q.z-z)<3))return;
      if(Math.abs(height(x+(alongX?.5:0),z+(alongX?0:.5))-height(x-(alongX?.5:0),z-(alongX?0:.5)))>.3)return;
      done.add(key);Y.fence.push([x,z,alongX])};
    for(let x=x0+.5;x<x1;x++){seg(x,z0,true);seg(x,z1,true)}
    for(let z=z0+.5;z<z1;z++){seg(x0,z,false);seg(x1,z,false)}
    // where people go in and out: no fence of any yard may stand here
    Y.ways=[R(-1.5,1.5,0,fv+3),R(-1.6,1.6,bv-2,bv+1),...(ds?[R(da-1.6,da+1.6,-Math.min(4.5,D-1),Math.max(dr,fv+3))]:[])];
    yards.push(Y)});
  for(const Y of yards){const h=Y.h,front=Y.front,paved=Y.paved;
    Y.fence=Y.fence.filter(([x,z,alongX])=>{const r=alongX?[x-.5,x+.5,z-.06,z+.06]:[x-.06,x+.06,z-.5,z+.5];return!yards.some(q=>q.ways.some(w=>over(r,w)))});
    const col=['#d8d4c6','#8d6a45','#cfcbbd','#6e5a44'][Math.floor(hash(h.x,h.z*1.7)*4)],[X,Z]=[(Y.rect[0]+Y.rect[1])/2,(Y.rect[2]+Y.rect[3])/2];
    pieces.add(X,Z,Math.hypot(Y.rect[1]-Y.rect[0],Y.rect[3]-Y.rect[2])/2+(front||0)/2+3,()=>{
      // a flat slab with its top this far over the ground
      const slab=(r,top,c,walk=true)=>{const x=(r[0]+r[1])/2,z=(r[2]+r[3])/2,y=height(x,z);at(x,z).box(x,y+top-.08,z,r[1]-r[0],.16,r[3]-r[2],c);if(walk)decks.push([r[0],r[1],r[2],r[3],top])};
      for(const r of Y.walk)slab(r,.1,tint('#aeaba0',.92+hash(r[0],r[2])*.14));
      for(const r of Y.pave)slab(r,paved?.136:.035,tint('#5d5e5d',.92+hash(r[0],r[2])*.14));
      for(const r of Y.path)slab(r,paved?.14:.045,tint('#b3ae9f',.92+hash(r[2],r[0])*.14));
      for(const r of Y.lawn)slab(r,.128,tint('#66703c',.93+hash(r[0],r[2])*.12));
      for(const r of Y.kerb)slab(r,.17,'#c6c3b8');
      for(const[x,z,alongX]of Y.fence){const y=height(x,z),b=at(x,z),c=tint(col,.88+hash(x,z)*.2),put=(o,yy,len,hh,wd,cc=c)=>alongX?b.box(x+o,y+yy,z,len,hh,wd,cc):b.box(x,y+yy,z+o,wd,hh,len,cc);
        for(const o of[-.46,.46])put(o,.52,.09,1.04,.09);for(const yy of[.34,.78])put(0,yy,1,.07,.035);for(let i=0;i<4;i++){const o=-.3+i*.2;put(o,.52,.09,.92+(hash(x+i,z)>.93?-.35:0),.02)}
        alongX?solidBox(x,z,1,.1,y,y+1):solidBox(x,z,.1,1,y,y+1)}})}}
