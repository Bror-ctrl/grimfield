// ---------- brains: how the dead and the bandits sense, decide and find their way. Only the host runs this ----------
// Nothing here is sent over the network: the others only see where everyone is and what st they are in.

// ---- paths on the 1 m grid, for going to a place (chasing someone in sight still uses the flow field) ----
const PW=72,PN=PW*PW,pCost=new Float32Array(PN),pFrom=new Int32Array(PN),pMark=new Uint32Array(PN),pDone=new Uint32Array(PN),heapI=new Int32Array(PN*8),heapK=new Float32Array(PN*8);
const NEAR8=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.41],[1,-1,1.41],[-1,1,1.41],[-1,-1,1.41]];
let pStamp=0,heapN=0,pBudget=0,pBig=false,pHome=false;      // pBig: a path for somebody too wide for doors
function heapPush(i,k){let c=heapN++;while(c){const p=c-1>>1;if(heapK[p]<=k)break;heapI[c]=heapI[p];heapK[c]=heapK[p];c=p}heapI[c]=i;heapK[c]=k}
function heapPop(){const out=heapI[0],i=heapI[--heapN],k=heapK[heapN];let c=0;for(;;){let d=c*2+1;if(d>=heapN)break;if(d+1<heapN&&heapK[d+1]<heapK[d])d++;if(heapK[d]>=k)break;heapI[c]=heapI[d];heapK[c]=heapK[d];c=d}heapI[c]=i;heapK[c]=k;return out}
const gateAt=(x,z)=>x<-HALF||z<-HALF||x>=HALF||z>=HALF?0:gate[(Math.floor(z)+HALF)*HALF*2+Math.floor(x)+HALF];
function cellCost(x,z){const G=gateAt(x,z);if(G&&pHome)return hm.h?.ops[G-1].k==='d'?2:-1;      // people who live here use the door
  if(G){const c=gateC[G-1];if(c)return 1+c}else if(Math.abs(x)>LIM||Math.abs(z)>LIM||!inFree(x,z))return -1;return pBig&&(G||!inFree(x+.8,z)||!inFree(x-.8,z)||!inFree(x,z+.8)||!inFree(x,z-.8))?-1:1}
function clearWalk(x,z,X,Z){const d=Math.hypot(X-x,Z-z),n=Math.ceil(d/.4),sx=-(Z-z)/(d||1)*.28,sz=(X-x)/(d||1)*.28;
  for(let i=1;i<=n;i++){const a=x+(X-x)*i/n,b=z+(Z-z)*i/n;for(const s of[-1,1]){const u=a+sx*s,v=b+sz*s;if(!inFree(u,v)||gateAt(u,v))return false}}return true}
function findPath(x,z,X,Z){                  // A*. A far goal gives the way to the closest cell inside the window
  const x0=Math.floor(x)-PW/2,z0=Math.floor(z)-PW/2,gx=clamp(Math.floor(X)-x0,0,PW-1),gz=clamp(Math.floor(Z)-z0,0,PW-1),h=(a,b)=>{const u=Math.abs(a-gx),v=Math.abs(b-gz);return u+v-.59*Math.min(u,v)};
  const s=PW/2*PW+PW/2;pStamp++;heapN=0;pMark[s]=pStamp;pCost[s]=0;pFrom[s]=-1;heapPush(s,h(PW/2,PW/2));let best=s,bh=h(PW/2,PW/2),left=1800;
  while(heapN&&left){const i=heapPop();if(pDone[i]===pStamp)continue;pDone[i]=pStamp;left--;const cx=i%PW,cz=i/PW|0,e=h(cx,cz);if(e<bh){bh=e;best=i}if(cx===gx&&cz===gz)break;
    for(const[a,b,w]of NEAR8){const u=cx+a,v=cz+b;if(u<0||v<0||u>=PW||v>=PW)continue;const j=v*PW+u;if(pDone[j]===pStamp)continue;const k=cellCost(x0+u+.5,z0+v+.5);if(k<0)continue;
      if(a&&b&&(cellCost(x0+cx+a+.5,z0+cz+.5)!==1||cellCost(x0+cx+.5,z0+cz+b+.5)!==1))continue;const g2=pCost[i]+w*k;if(pMark[j]===pStamp&&pCost[j]<=g2)continue;pMark[j]=pStamp;pCost[j]=g2;pFrom[j]=i;heapPush(j,g2+h(u,v))}}
  const out=[];for(let i=best;i!==s&&i>=0;i=pFrom[i])out.push([x0+i%PW+.5,z0+(i/PW|0)+.5]);return out.reverse()}
// the direction to walk to get to (X,Z). Paths are remembered and only a few are worked out each tick
function steer(e,X,Z,dt){
  const straight=()=>{const d=Math.hypot(X-e.x,Z-e.z)||1;return[(X-e.x)/d,(Z-e.z)/d]};
  let P=e.path;e.pt=(e.pt||0)-dt;
  if(!P||Math.hypot(P.X-X,P.Z-Z)>1.5||e.pt<0){
    if(clearWalk(e.x,e.z,X,Z)){P=e.path={X,Z,w:[]};e.pt=.5}
    else if(pBudget>0){pBudget--;P=e.path={X,Z,w:findPath(e.x,e.z,X,Z)};e.pt=2+Math.random()}
    else if(!P)return straight()}
  const w=P.w;while(w.length&&(Math.hypot(w[0][0]-e.x,w[0][1]-e.z)<.6||w.length>1&&Math.hypot(w[1][0]-e.x,w[1][1]-e.z)<2.2&&clearWalk(e.x,e.z,w[1][0],w[1][1])))w.shift();
  if(!w.length)return straight();const d=Math.hypot(w[0][0]-e.x,w[0][1]-e.z)||1;return[(w[0][0]-e.x)/d,(w[0][1]-e.z)/d]}

// ---- hearing ----
// something made a noise at (x,z). Whoever is near enough, and is not already looking at someone, goes to see
function noise(x,z,r,by){spook(x,z,r);const who=everyone().find(p=>p.id===by&&Math.hypot(p.x-x,p.z-z)<2),Y=who?who.y:0;for(const q of zeds.values()){if(q.st===3||q.sees||q.h)continue;const d=Math.hypot(q.x-x,q.z-z);
    if(d>=(TYPES[q.t].gun?r*1.3:r)||inPost(x,z))continue;const err=d*.08,X=x+rand(-err,err),Z=z+rand(-err,err);
    if(TYPES[q.t].gun){if(!q.al){q.react=rand(.7,1.3);q.tg=by;q.al=16;q.lx=X;q.lz=Z;q.heard=1}continue}
    if(q.al>20)continue;q.tg=by;q.al=Math.max(q.al||0,10);q.pal=q.al;q.lx=X;q.lz=Z;q.ly=Y;q.srch=0;q.lost=0;q.bt=0}}
// camouflage shortens how far they can see you, bright colours do the opposite. Nobody sees clothes in a car
const seenK=p=>p.car>=0?1:clamp(1-wearSum(p.wear,'hide'),.45,1.3)*(p.pr?.6:1);
let stepT=0;const heardShots=new Map();
function hearing(dt,pl){
  pBudget=4;
  for(const p of pl){const o=heardShots.get(p.id);if(o!==undefined&&o!==p.sh)noise(p.x,p.z,p.nz||38,p.id);heardShots.set(p.id,p.sh)}
  if((stepT-=dt)>0)return;stepT=.5;
  for(const p of pl){if(p.st||p.safe||p.car>=0)continue;const v=p.v||0,r=(v>5?15:v>1.5?(p.cr?2:6):0)*(1-wearSum(p.wear,'quiet'));if(r)noise(p.x,p.z,inHome(p.x,p.z)?r*.5:r,p.id)}}

// ---- the dead ----
const bandits=()=>[...zeds.values()].filter(q=>TYPES[q.t].gun&&q.st!==3&&!rides(q));
// what this one knows. Afterwards z.tg/z.al say who it is after, z.sees if it can see them and z.lx/z.lz where it last knew them to be
function zedThink(z,T,dt,up,near,nd,gunmen){
  let p=up.find(q=>q.id===z.tg);
  if(z.al>(z.pal||0)+.01&&p){z.lx=p.x;z.lz=p.z;z.srch=0;z.lost=0;z.bt=0}   // hit, horn, engine, scream: now it knows where to go
  z.al=Math.max(0,(z.al||0)-dt);z.grace=Math.max(0,(z.grace||0)-dt);
  z.lk=(z.lk??rand(0,.5))-dt;
  if(z.lk<0){z.lk=.35+Math.random()*.1;z.sees=false;
    if(near){const fwd=Math.cos(Math.atan2(near.x-z.x,near.z-z.z)-z.yaw),see=nd<(inHome(near.x,near.z)&&!inHome(z.x,z.z)?6:fwd>.2?26:9)*(near.cr?.5:1)*seenK(near);   // quiet people indoors are hard to notice
      if(see&&(nd<4&&Math.abs(near.y-z.y)<2||Math.abs(near.y-z.y)>2&&sight(z.x,z.y+1.5,z.z,near.x,near.y+1.4,near.z)||Math.abs(near.y-z.y)<=2&&ray(z.x,z.y+1.5,z.z,(near.x-z.x)/nd,(near.y-z.y)/nd,(near.z-z.z)/nd,nd,false)>=nd-(near.car>=0?3.2:.1))){
        const first=!p||!z.grace;if(!p||near===p||nd<Math.hypot(p.x-z.x,p.z-z.z)-3)z.tg=near.id;p=up.find(q=>q.id===z.tg);
        if(p===near){z.sees=true;z.al=Math.max(z.al,9);z.grace=2.5;z.lx=p.x;z.lz=p.z;z.srch=0;z.lost=0;z.bt=0;
          if(first)for(const o of zeds.values())if(o!==z&&o.st===0&&!o.al&&!TYPES[o.t].gun&&Math.hypot(o.x-z.x,o.z-z.z)<10){o.tg=p.id;o.al=o.pal=7;o.lx=p.x;o.lz=p.z;o.srch=0}}}}        // the ones beside it notice too
    if(!z.sees&&!z.al&&gunmen.length){let b=null,bd=nightK>.5?22:18;for(const q of gunmen){const d=Math.hypot(q.x-z.x,q.z-z.z);if(d*(q.st===6?1.7:1)<bd&&!(q.cp===RCP&&(q.hu||d>6&&inHome(q.x,q.z)))&&ray(z.x,z.y+1.5,z.z,(q.x-z.x)/(d||1),0,(q.z-z.z)/(d||1),d,false)>=d-.1){bd=d;b=q}}if(b)z.bt=b.id}}
  if(z.h&&near){z.tg=near.id;p=near;z.grace=1}                           // the horde always knows
  if(z.al>20&&p)z.grace=1;                                              // and so do those sent after someone
  if((z.sees||z.grace)&&p){z.lx=p.x;z.lz=p.z;z.ly=p.y}
  z.pal=z.al;return p}
// where to walk when nobody is in sight: to the last place, search around it, then give up
function zedSeek(z,T,dt){
  if(z.lx===undefined)return null;
  const calm=()=>{z.lx=undefined;z.tg=null;z.al=z.pal=0;z.path=null;z.wt=0;return null};
  if((z.lost=(z.lost||0)+dt)>40)return calm();
  if(!z.srch){if((Math.hypot(z.lx-z.x,z.lz-z.z)>1.6||Math.abs((z.ly??z.y)-z.y)>1.5)&&z.lost<(z.ly>z.y+1.5?34:22))return{x:z.lx,z:z.lz,v:T.v*(z.lost<8?.85:.6)};z.srch=rand(9,16);z.sx=undefined;z.wait=rand(.6,1.4)}
  if((z.srch-=dt)<=0)return calm();
  if(z.wait>0){z.wait-=dt;z.yaw+=Math.sin(z.srch*1.7+z.id)*dt*1.8;return{v:0}}            // stand and look about
  if(z.sx===undefined){for(let i=0;i<12;i++){const a=rand(0,6.28),d=rand(2,7),x=z.lx+Math.cos(a)*d,y=z.lz+Math.sin(a)*d;if(z.y>2&&towerAt(x,y)?loftAt(x,y,z.y,.2)>z.y-.3:inFree(x,y)){z.sx=x;z.sz=y;z.legT=5;break}}if(z.sx===undefined){z.wait=1;return{v:0}}}
  if(Math.hypot(z.sx-z.x,z.sz-z.z)<.9||(z.legT-=dt)<0){z.sx=undefined;z.wait=rand(.5,1.8);return{v:0}}
  return{x:z.sx,z:z.sz,y:z.y,v:Math.max(T.idle,T.v*.4)}}
// someone from a roaming group stands closer than the player it is after: take them instead
function biteNear(z,p){const dp=Math.hypot(p.x-z.x,p.z-z.z);let b=zeds.get(z.bt);if(!b||b.st===3||!TYPES[b.t].own||rides(b))b=null;let bd=b?Math.hypot(b.x-z.x,b.z-z.z):1e9;
  if(bd>5)for(const q of zeds.values())if(TYPES[q.t].own&&q.st!==3&&!rides(q)&&!(q.cp===RCP&&q.hu)){const d=Math.hypot(q.x-z.x,q.z-z.z);if(d<5&&d<bd){bd=d;b=q}}if(!b||bd>dp-.8)return false;z.bt=b.id;return true}
// the dead fall on bandits too
function zedBite(z,T,dt){const b=zeds.get(z.bt);if(!b||b.st===3||!TYPES[b.t].gun||rides(b)||b.cp===RCP&&b.hu){z.bt=0;return null}const d=Math.hypot(b.x-z.x,b.z-z.z);if(d>(z.sw?60:42)){z.bt=z.sw=0;return null}
  if(d<1.4*T.s&&!(b.cp===RCP&&inHome(b.x,b.z)!==inHome(z.x,z.z))){z.yaw=turn(z.yaw,Math.atan2(b.x-z.x,b.z-z.z),dt*8);if(z.st!==2&&!z.at){z.st=2;z.at=1.15;z.done=1;z.op=null;hitZed(b.id,TYPES[b.t].own?17:12,(b.x-z.x)*.4,(b.z-z.z)*.4,'zed')}return{v:0}}
  return{x:b.x,z:b.z,v:T.v*.9}}
// chasers that are close spread out a little, so that a group comes from several sides
function flank(z,p){const d=Math.hypot(p.x-z.x,p.z-z.z);if(d<2.5||d>12)return null;const s=((z.id%5)-2)*.28*Math.min(1,(d-2.5)/3);if(!s)return null;
  const a=Math.atan2(z.x-p.x,z.z-p.z)+s,X=p.x+Math.sin(a)*d*.55,Z=p.z+Math.cos(a)*d*.55;return clearWalk(z.x,z.z,X,Z)&&clearWalk(X,Z,p.x,p.z)?[(X-z.x)/Math.hypot(X-z.x,Z-z.z),(Z-z.z)/Math.hypot(X-z.x,Z-z.z)]:null}

// ---- bandits ----
const eyeH=p=>p.car>=0?1.1:p.pr?.32:p.cr?1.0:1.45;
const sight=(x,y,z,px,py,pz)=>{const dx=px-x,dy=py-y,dz=pz-z,d=Math.hypot(dx,dy,dz)||1;return ray(x,y,z,dx/d,dy/d,dz/d,d,false)>=d-.15};
const mates_=(z)=>[...zeds.values()].filter(q=>q!==z&&q.cp===z.cp&&q.st!==3);
// a spot where something hides me when I duck, and that I can shoot over when I stand up. want says which spots I like
function coverSpot(z,t,want){const c=campOf(z),others=mates_(z);let best=null,bs=1e9;
  for(let i=0;i<40;i++){const a=rand(0,6.28),d=rand(.5,13),x=z.x+Math.cos(a)*d,y=z.z+Math.sin(a)*d;if(!inFree(x,y)||Math.hypot(x-c.x,y-c.z)>30)continue;
    const h=height(x,y),r=Math.hypot(t.x-x,t.z-y);if(r<6)continue;let s=d*.6+(want?want(x,y,r):Math.abs(r-16)*.4);
    if(s>=bs)continue;if(others.some(q=>q.go&&Math.hypot(q.go[0]-x,q.go[1]-y)<2))s+=9;
    if(sight(x,h+1.0,y,t.x,t.y,t.z))continue;if(!sight(x,h+1.6,y,t.x,t.y,t.z))s+=7;if(s<bs){bs=s;best=[x,y]}}
  return best}
function walkTo(z,x,y,v,dt,face){v*=lameK(z);const d=Math.hypot(x-z.x,y-z.z);if(d<.45)return true;const ox=z.x,oz=z.z;let[mx,mz]=steer(z,x,y,dt);
  if(z.side>0){z.side-=dt;[mx,mz]=[mx*.3-mz*z.sd,mz*.3+mx*z.sd]}
  z.x+=mx*v*dt;z.z+=mz*v*dt;push(z,.32,z.y);z.v=Math.hypot(z.x-ox,z.z-oz)/dt;z.yaw=turn(z.yaw,face??Math.atan2(mx,mz),dt*7);
  if(z.v<v*.4){if((z.stuck=(z.stuck||0)+dt)>.35){z.stuck=0;z.side=.6;z.sd=Math.random()<.5?1:-1;z.path=null}}else z.stuck=0;return false}
const set=(z,m,tm)=>{z.m=m;z.tm=tm;z.go=z.m==='go'||z.m==='post'?z.go:null};
function moveTo(z,spot,then,tm=6){if(!spot){z.m=then;z.tm=.6;return false}z.go=spot;z.m='go';z.then=then;z.tm=tm;z.path=null;return true}
// unaware: sentries walk the edge of the camp and stop to look out, the rest move about inside
function calmBandit(z,T,c,dt){
  if(z.m!=='post'&&z.m!=='stroll'){z.m='post';z.tm=rand(.5,2);z.go=null;z.path=null;z.heard=0;z.role=0;z.look=z.yaw}
  if(z.m==='stroll'){z.st=1;if(walkTo(z,z.wx,z.wz,T.idle*1.25,dt)||z.tm<0){z.m='post';z.tm=rand(3,8);z.look=Math.atan2(z.x-c.x,z.z-c.z)}return}
  z.st=0;z.yaw=turn(z.yaw,(z.look??=z.yaw)+Math.sin(z.tm*.9+z.id)*.9,dt*2);
  if(z.tm<0){let x,y;if(z.slot%3!==2){z.beat=((z.beat??z.slot*3)+1)%8;const a=z.beat/8*6.283;x=c.x+Math.sin(a)*13;y=c.z+Math.cos(a)*13;if(!inFree(x,y))[x,y]=campSpot(c)}else[x,y]=campSpot(c);z.wx=x;z.wz=y;z.m='stroll';z.tm=13;z.path=null}}
// bandits do not mind the dead until they come close
function shootDead(z,T,dt,range){let q=null,bd=range;for(const o of zeds.values())if(o.st!==3&&foeW(z,o)){const d=Math.hypot(o.x-z.x,o.z-z.z);if(d<bd&&sight(z.x,z.y+1.45,z.z,o.x,o.y+1.2,o.z)){bd=d;q=o}}
  if(!q)return false;z.yaw=turn(z.yaw,Math.atan2(q.x-z.x,q.z-z.z),dt*9);
  if(z.m==='load'){z.st=5;if(z.tm<0){z.mag=T.mag;z.m='post';z.tm=1}return true}
  z.st=4;if((z.zt=(z.zt||.5)-dt)<0){if(z.mag<=0){set(z,'load',WEP[T.w].re+.4);return true}z.zt=T.gap*3;z.mag--;if(z.cp>=100)drawDead(z);const h=Math.random()<clamp(.8-bd*.04,.25,.75)?1:0,e={k:'bshot',i:z.id,zi:q.id,h};net.event(e);banditShot(e);
    if(h)hitZed(q.id,TYPES[q.t].gun?T.dmg*2:T.dmg*5,(q.x-z.x)/bd,(q.z-z.z)/bd,'bandit',Math.random()<.2,1,[0,0,2,3,4,5][Math.random()*6|0])}
  return true}
function simBandit(z,T,dt,up){
  const c=campOf(z);if(!c){zeds.delete(z.id);return}
  z.kx*=Math.exp(-7*dt);z.kz*=Math.exp(-7*dt);z.x+=z.kx*dt*.4;z.z+=z.kz*dt*.4;z.stg=Math.max(0,z.stg-dt);z.v=0;if(isDown(z)){z.st=0;z.y=height(z.x,z.z);return}z.tm-=dt;z.al=Math.max(0,(z.al||0)-dt);
  const night=nightK>.5,was=z.al;
  // ---- look ----
  if((z.lk=(z.lk||0)-dt)<0){z.lk=.25;let seen=null,bd=1e9;
    for(const p of up){const d=Math.hypot(p.x-z.x,p.z-z.z),range=(z.al?60:night?20:38)*(p.cr?.55:1)*seenK(p),front=Math.cos(Math.atan2(p.x-z.x,p.z-z.z)-z.yaw)>(z.al?-1:.1)||d<7;if(d<range&&d<bd&&front&&seeP(z.x,z.y+1.6,z.z,p)){bd=d;seen=p}}
    z.sees=!!seen;if(seen){if(!z.al)z.react=night?1.1:.7;z.al=14;z.tg=seen.id;z.lx=seen.x;z.lz=seen.z;z.heard=0;c.seen=g.t;
      for(const o of mates_(z))if(!o.sees){if(!o.al){o.react=rand(.9,1.6);o.al=10;o.tg=seen.id}if(o.tg===seen.id){o.al=Math.max(o.al,10);o.lx=seen.x;o.lz=seen.z;o.heard=0}}}}     // a shout: the others learn where
  // ---- being hit ----
  if(z.shot){z.shot=0;const p=up.find(q=>q.id===z.tg);if(p){if(!was||z.lx===undefined||!z.sees){z.lx=p.x+rand(-2,2);z.lz=p.z+rand(-2,2)}z.al=16;z.react=Math.min(z.react||0,.25);
        if(z.m!=='heal'&&z.m!=='back'&&(z.flinch||0)<g.t){z.flinch=g.t+4;moveTo(z,coverSpot(z,{x:z.lx,y:height(z.lx,z.lz)+1.4,z:z.lz}),'hide',3)}
        for(const o of mates_(z))if(!o.al&&Math.hypot(o.x-z.x,o.z-z.z)<30){o.al=14;o.tg=p.id;o.lx=z.lx;o.lz=z.lz;o.react=rand(.6,1.2);o.heard=1}}}
  const p=up.find(q=>q.id===z.tg);
  if(!p||!z.al){z.tg=null;z.lx=undefined;z.sees=false;z.react=0;                    // nobody about
    if(shootDead(z,T,dt,z.cp>=100?z.cp===RCP?20:deadRange(z):14))return void(z.y=height(z.x,z.z));
    if(z.mag<T.mag){if(z.m!=='load')set(z,'load',WEP[T.w].re+.4);z.st=5;if(z.tm<0){z.mag=T.mag;z.m='post';z.tm=1;z.look=z.yaw}}
    else if(z.cp>=100)calmW(z,T,c,dt);else calmBandit(z,T,c,dt);z.y=height(z.x,z.z);return}
  if(z.lx===undefined){z.lx=p.x;z.lz=p.z}
  const t=z.sees?p:{x:z.lx,z:z.lz,y:height(z.lx,z.lz),cr:0},tEye={x:t.x,y:t.y+eyeH(t),z:t.z},toT=()=>Math.atan2(t.x-z.x,t.z-z.z),face=()=>z.yaw=turn(z.yaw,toT(),dt*8);
  if(z.react>0){z.react-=dt;face();z.st=4;return}
  if(z.stg>.15){z.st=2;z.y=height(z.x,z.z);return}
  if(z.cp>=100?shootDead(z,T,dt,z.sees?4:6):!z.sees&&shootDead(z,T,dt,6))return void(z.y=height(z.x,z.z));
  if(z.m==='post'||z.m==='stroll'){z.n=0;z.role=z.t!==B0+3&&z.slot%3===1?1:0;z.side=0;moveTo(z,coverSpot(z,tEye),'hide',3.5)}
  // badly hurt: get out of the line of fire and patch up, once
  if(!z.healed&&z.hp<T.hp*.4&&z.m!=='back'&&z.m!=='heal'){z.healed=1;moveTo(z,coverSpot(z,tEye,(x,y,r)=>-r*.9),'heal',4)}
  // too close for comfort: back off to the next cover. And an empty gun on the other side is the moment to shoot
  if(z.sees&&(z.m==='hide'||z.m==='aim')&&Math.hypot(t.x-z.x,t.z-z.z)<6.5&&!(z.bk>g.t)&&z.t!==B0+3){z.bk=g.t+6;moveTo(z,coverSpot(z,tEye,(x,y,r)=>-r*.6),'hide',3)}
  if(z.sees&&p.re&&z.m==='hide'&&z.mag>0&&z.tm>.15)z.tm=.15;
  if(z.m==='go'){z.st=1;const running=z.then==='hide'||z.then==='heal';if(!z.go||walkTo(z,z.go[0],z.go[1],T.v*(z.then==='search'?.7:1),dt,!running&&z.sees?toT():null)||z.tm<0){z.m=z.then;z.go=null;z.tm=z.m==='heal'?4.5:z.m==='search'?rand(2,4):rand(.5,1.4)}}
  else if(z.m==='heal'){z.st=5;if(z.tm<0){z.hp=Math.min(T.hp,z.hp+T.hp*.45);z.wd=0;z.ld={};set(z,'hide',rand(.5,1.5))}}
  else if(z.m==='search'){z.st=4;z.yaw+=Math.sin(z.tm*2.1+z.id)*dt*2;if(z.tm<0){if(z.mag<T.mag)set(z,'load',WEP[T.w].re+.4);else{const a=rand(0,6.28),x=z.lx+Math.cos(a)*5,y=z.lz+Math.sin(a)*5;
        if(Math.hypot(x-c.x,y-c.z)<30&&inFree(x,y))moveTo(z,[x,y],'search',6);else set(z,'hide',2)}}}
  else if(z.m==='hide'){z.st=2;face();if(z.tm<0){
      const lost=!z.sees&&g.t-(c.seen||0)>3.5,left=mates_(z).length;
      if(z.push>g.t&&z.mag>T.mag*.3){z.push=0;moveTo(z,coverSpot(z,tEye,(x,y,r)=>Math.abs(r-8)*.9),'hide',4)}      // closer, while the player can't shoot back
      else if(z.mag<=0||z.mag<T.mag*.3)set(z,'load',WEP[T.w].re+.4);
      else if(z.role===1&&left&&!(z.flanked>g.t)){z.flanked=g.t+rand(9,15);const base=Math.atan2(c.x-z.lx,c.z-z.lz),sd=z.id%2?1:-1;   // come round the side while the others keep them busy
        moveTo(z,coverSpot(z,tEye,(x,y,r)=>{const a=wrap(Math.atan2(x-z.lx,y-z.lz)-base);return Math.abs(a-sd*1.35)*7+Math.abs(r-13)*.5}),'hide',6)}
      else if(lost&&(z.slot%2===0||!left||g.t-(c.seen||0)>8)&&z.t!==B0+3){const far=Math.hypot(z.lx-c.x,z.lz-c.z),k=Math.min(1,26/(far||1)),x=c.x+(z.lx-c.x)*k,y=c.z+(z.lz-c.z)*k;    // go and look
        moveTo(z,Math.hypot(x-z.x,y-z.z)>8?coverSpot(z,tEye,(a,b)=>Math.hypot(a-x,b-y)*.8)||[x,y]:inFree(x,y)?[x,y]:null,'search',7)}
      else{set(z,'aim',rand(.4,.75)*(night?1.3:1));z.left=T.burst}}}
  else if(z.m==='load'){z.st=5;face();if(z.tm<0){z.mag=T.mag;set(z,'hide',rand(.3,.8))}}
  else if(z.m==='aim'){z.st=4;face();if(z.tm<0){
      const busy=mates_(z).filter(q=>q.m==='fire').length,inWay=mates_(z).some(q=>{const ax=q.x-z.x,az=q.z-z.z,bx=t.x-z.x,bz=t.z-z.z,L=Math.hypot(bx,bz)||1,u=(ax*bx+az*bz)/L;return u>.5&&u<L&&Math.abs(ax*bz-az*bx)/L<.6});
      if(inWay)moveTo(z,coverSpot(z,tEye),'hide',3);                     // a friend is in the way
      else if(busy>=3)set(z,'hide',rand(.4,1));                          // enough guns going already
      else if(z.sees){z.m='fire';z.tm=0}
      else if(z.heard){z.heard=0;set(z,'hide',rand(1,2.5))}
      else if(z.id%2&&g.t-(c.seen||0)<3){z.m='fire';z.tm=0;z.left=2}     // a burst or two at where they ducked
      else set(z,'hide',rand(.6,1.6))}}
  else if(z.m==='fire'){z.st=4;face();if(z.tm<0){z.tm=T.gap;z.mag--;z.left--;banditFire(z,T,p);
      if(z.left<=0||z.mag<=0){set(z,'hide',rand(1.3,2.8));if(++z.n>=2+(z.id%2)){z.n=0;moveTo(z,coverSpot(z,tEye),'hide',3)}}}}
  else set(z,'hide',.5);
  z.y=height(z.x,z.z);
  for(const o of zeds.values())if(o!==z&&o.st!==3){const dx=z.x-o.x,dz=z.z-o.z,d=dx*dx+dz*dz;if(d<.6&&d>0){const l=Math.sqrt(d);z.x+=dx/l*dt*1.2;z.z+=dz/l*dt*1.2}}
}
