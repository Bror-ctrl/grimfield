// ---------- other survivors survive: some are good at it and some are not. They fight, run, climb fences, lose the dead, patch up and help each other ----------
// Included after people.js. Only the host decides; what has to be seen everywhere goes out as gestures and 'wem' events (vl: over a fence, ts: a thrown bottle).
// skillOf(k) 0..1 belongs to the person, like the face. z.sv is what one of them is up to with the dead: {m: '' fight flee hide loot lure, ...}.
// z.cl is set while they are on their way over something, so bodies let them be. z.va is how that looks (also on the other PCs).
Object.assign(WS,{
  sv_run1:['Too many! Go!','Run! Don\'t look back!','We can\'t win this. Move!','Leave it! Run!'],sv_runS:['Nope. Nope nope nope','Too many. Time to go','Not today!'],sv_fence:['Over the fence!','They can\'t climb. Over here!','Fence! Go, go!'],
  sv_lost:['I think we lost them','Shh. They\'re walking past','Stay down. Wait for it','Ok. ...Ok. They\'re gone'],sv_lostS:['Did I lose them?','Quiet now. Quiet...','Ok. Breathe'],sv_reload:['Reloading!','I\'m empty! Cover me!','Changing mags!'],
  sv_aid:['Hold on, I\'m coming!','Get off them!','Behind you!','I\'ve got your back!'],sv_ta:['Thanks. I owe you one','That was close. Thank you','Good timing'],sv_lure:['Watch this. They follow the noise','Shh. I\'ll send them over there'],sv_trip:['Ah! My ankle!','No no no, get up!'],sv_hurt:['Hold up. I need to wrap this','Give me a minute, I\'m bleeding'],sv_wind:['Wait... I can\'t... breathe','Give me a second...']});
Object.assign(GEST,{pant:3.4,shove:.55,toss:.75,body:1.9});

// ---- who is good at this ----
const skillMemo=new Map();
function skillOf(k){let s=skillMemo.get(k);if(s===undefined){const R=rng(k*3571+29),q=R(),t=factsOf(k).t;s=q<.3?.05+R()*.2:q<.75?.35+R()*.25:.75+R()*.25;s=clamp(s+({'old hand':.22,nervous:-.12,quiet:.06}[t]||0),.03,1);skillMemo.set(k,s)}return s}
const skl=z=>skillOf(z.k);
// how sure of themselves they are, which is not the same as being good: 0.6 runs from everything, 1.5 takes on too much
const nerveZ=z=>z.nv??=(r=>clamp(lerp(.5+r*1.5,.9+r*.25,skl(z)),.5,1.9))(rng(z.k*911+3)());

// ---- the dead around one of them: what they have noticed, and how bad it is ----
const deadW=[.9,1.5,3.2,1,.5,1.7],walkV=o=>TYPES[o.t].v*.9*lameK(o);
function deadSeen(z,S){const s=skl(z),far=(15+15*s)*(nightK>.5?.65:1),L=[];
  for(const o of zeds.values()){if(o.st===3||TYPES[o.t].gun||o.lure>0&&Math.hypot(o.x-z.x,o.z-z.z)>5)continue;const d=Math.hypot(o.x-z.x,o.z-z.z);if(d>34||Math.abs(o.y-z.y)>2)continue;
    const mine=o.bt===z.id,q=o.bt&&zeds.get(o.bt),ours=mine||q&&q.cp===z.cp;let know=S.kn.get(o.id)>g.t-4;
    if(!know&&(d<5||mine&&d<far*1.2||d<far&&(s>.55||Math.cos(Math.atan2(o.x-z.x,o.z-z.z)-z.yaw)>-.1))&&sight(z.x,z.y+1.5,z.z,o.x,o.y+1.3,o.z))know=true;if(know){if(d<5||mine||S.kn.get(o.id)===undefined||sight(z.x,z.y+1.5,z.z,o.x,o.y+1.3,o.z))S.kn.set(o.id,g.t);L.push({o,d,mine,ours,up:ours||o.sees||o.st===1||o.st===2||!!o.sw})}}
  if(S.kn.size>60)S.kn.clear();return L.sort((a,b)=>a.d-b.d)}
const powerZ=z=>{const T=TYPES[z.t],s=skl(z);return(z.t===UN?.35:T.hand?[0,0,0,0,0,1.7,0,0,0,0,2,0,0,0,2.2][T.w]||1.6:[0,2.8,4.6,2.9,0,0,0,4.6][T.w]||3)*(.55+.95*s)*clamp(z.hp/85,.25,1.05)*(lameK(z)<1?.5:1)*(z.stm<2?.7:1)};
function riskZ(z,w,L){let a=0,near=0;for(const{o,d,mine,up}of L){if(!up){a+=d<7?.25:0;continue}const k=clamp(1.25-d/26,.15,1)*(mine?1:.55)*(deadW[o.t]??1);a+=k;if(d<4.5)near++}
  let p=powerZ(z);for(const q of livingW(w))if(q!==z&&!q.hu&&Math.hypot(q.x-z.x,q.z-z.z)<13)p+=powerZ(q)*.6;if(w.team&&everyone().some(p=>!p.st&&Math.hypot(p.x-z.x,p.z-z.z)<16))p+=2.5;
  return(a+Math.max(0,near-1)*.9)/(p*nerveZ(z))}

// ---- fences: what is in the way between here and there, and where to go over it ----
const FENCES={f:1,r:1,b:1,c:1,g:1},isFence=o=>o.sm?!!FENCES[o.sm.kind]&&!o.sm.down:!!(o.built&&o.thin);
// how high it really is: what is drawn can be higher than what is solid. Wire that nobody has drawn yet counts as too high
function topOf(S){if(S.top!==undefined)return S.top;let t=-1e9;for(const[G,R]of S.geos)for(const[v,w]of R){const A=G.attributes.position;for(let i=v;i<w;i++)t=Math.max(t,A.getY(i))}return t>-1e8?S.top=t:S.kind==='c'&&!S.sol[0].r?1e9:0}
function fenceOn(x,z,X,Z,far=18){const D=Math.hypot(X-x,Z-z),n=Math.ceil(Math.min(D,far)/.2),dx=(X-x)/(D||1),dz=(Z-z)/(D||1);let hit=null;
  for(let i=0;i<=n&&!hit;i++){const a=x+dx*i*.2,b=z+dz*i*.2,y=height(a,b);for(const o of grid[gi(b)*GN+gi(a)]){if(o.off||o.y0>y+1.6||o.y1<y+.35)continue;if(o.r?Math.hypot(a-o.x,b-o.z)<o.r+.16:a>o.x0-.16&&a<o.x1+.16&&b>o.z0-.16&&b<o.z1+.16){if(!isFence(o))return null;hit=o;break}}}
  if(!hit)return null;const S=hit.sm,A=(S?S.sol:[hit]).filter(o=>!o.off);let cx,cz,ux,uz,half;
  if(hit.r){let b=0,p=hit,q=hit;for(const i of A)for(const j of A){const d=Math.hypot(i.x-j.x,i.z-j.z);if(d>b){b=d;p=i;q=j}}if(b<.3)return null;cx=(p.x+q.x)/2;cz=(p.z+q.z)/2;ux=(q.x-p.x)/b;uz=(q.z-p.z)/b;half=b/2+.2}
  else{const w=hit.x1-hit.x0,d=hit.z1-hit.z0;if(Math.min(w,d)>.45||Math.max(w,d)<.9)return null;cx=(hit.x0+hit.x1)/2;cz=(hit.z0+hit.z1)/2;ux=w>d?1:0;uz=w>d?0:1;half=Math.max(w,d)/2}
  let nx=uz,nz=-ux,v=nx*dx+nz*dz;if(v<0){nx=-nx;nz=-nz;v=-v}if(v<.25)return null;
  const t=((cx-x)*nx+(cz-z)*nz)/v,l=clamp((x+dx*t-cx)*ux+(z+dz*t-cz)*uz,-Math.max(0,half-.45),Math.max(0,half-.45)),fx=cx+ux*l,fz=cz+uz*l,y=height(fx,fz),H=Math.max(...A.map(o=>o.y1),S?topOf(S):0)-y;if(H>2.35)return null;
  const a=[fx-nx*.95,fz-nz*.95],b=[fx+nx*.85,fz+nz*.85],c=[fx+nx*1.7,fz+nz*1.7];if(!clearAt(a[0],a[1],.3)||!clearAt(b[0],b[1],.32)||!inFree(c[0],c[1])||deepWater(c[0],c[1])||Math.abs(height(a[0],a[1])-height(b[0],b[1]))>.6)return null;
  return{fx,fz,nx,nz,H,a,b,c,d:Math.hypot(a[0]-x,a[1]-z)}}
// seconds over: a low one is a hop, a high one is pulling yourself up. Those who are not good at it are slow, and slip
const hopOver=H=>H<=1.3,vaultT=(H,s,w)=>hopOver(H)?lerp(1.05,.72,s):lerp(2.3,1.35,s)*(H>1.8?1.1:1);
function vaultOn(z,F,w){const s=skl(z),slip=!hopOver(F.H)&&!z.slip&&Math.random()<.32-.4*s;z.slip=slip?1:0;if(z.gk||z.ju>performance.now())doW(z,'');const yaw=Math.atan2(F.nx,F.nz),d=vaultT(F.H,s),r=v=>Math.round(v*100)/100;
  z.cl={v:1,t:0,d:slip?d*.75:d,F,x:z.x,z:z.z};z.path=null;weEvent({k:'wem',i:z.id,vl:[r(F.fx),r(F.fz),r(yaw),r(F.H),r(z.cl.d),slip?1:0]});
  if(!hopOver(F.H)&&w&&g.t>(w.fnT||0)&&z.sv?.m==='flee'&&livingW(w).length>1){w.fnT=g.t+40;sayW(w,z,one(WS.sv_fence))}}
// how far along (metres through the fence, minus is before it) and how high the body is at p 0..1
function vaultAt(H,p,slip){if(hopOver(H))return[lerp(-.95,.85,p),Math.max(0,H-.5)*ease(.02,.3,p)*(1-ease(.68,.97,p))];
  if(slip){const u=pulse(.2,.55,.7,.95,p);return[lerp(-.95,-.5,ease(0,.16,p))-.3*ease(.72,1,p),(H-1.12)*u]}
  const pull=ease(.17,.46,p),top=ease(.44,.6,p),dn=ease(.78,.985,p);return[-.95+.45*ease(0,.14,p)+.98*ease(.58,.8,p)+.37*ease(.8,1,p),lerp((H-1.1)*pull,H-.5,top)*(1-dn)]}
function vaultStep(z,dt){const C=z.cl,F=C.F;C.t+=dt/C.d;const p=Math.min(1,C.t),[a]=vaultAt(F.H,p,z.slip),k=ease(0,.15,p);z.x=lerp(C.x,F.fx,k)+(F.nx*a)*k+(1-k)*F.nx*.0;z.z=lerp(C.z,F.fz,k)+F.nz*a*k;z.yaw=turn(z.yaw,Math.atan2(F.nx,F.nz),dt*10);z.st=1;z.v=0;z.kx=z.kz=0;if(z.va){z.va.t=p}
  if(p>=1){z.cl=null;z.px=z.x;z.pz=z.z;z.fw=null;z.fwT=z.slip?0:g.t+(z.sv?.m==='flee'?1.2:14);if(!z.slip)z.climbs=(z.climbs||0)+1;sfx('land',z.x,z.y,z.z)}z.y=standAt(z.x,z.z,z.y)}
// over it, when the way round is a good deal longer
function fenceWay(z,x,y,v,dt){const run=z.sv?.m==='flee';if(z.fwT>g.t||isDown(z)||(z.wd||0)&12)return false;let F=z.fw;
  if(F&&(g.t>F.till||Math.hypot(F.X-x,F.Z-y)>(run?6:2.5))){z.fw=F=null;z.fwT=g.t+(run?.4:2)}
  if(!F){z.fwT=g.t+(run?.35:1.1)+Math.random()*.3;const D=Math.hypot(x-z.x,y-z.z);if(D<2.2||clearWalk(z.x,z.z,x,y))return false;const q=fenceOn(z.x,z.z,x,y);if(!q)return false;const s=skl(z);if(!run&&!hopOver(q.H)&&s<.3)return false;
    const P=z.path;if(!(P&&P.w.length&&Math.hypot(P.X-x,P.Z-y)<2)&&pBudget<=0)return false;const W=P?.w.length&&Math.hypot(P.X-x,P.Z-y)<2?P.w:(pBudget--,findPath(z.x,z.z,x,y));let len=0,a=z.x,b=z.z;for(const[c,d]of W){len+=Math.hypot(c-a,d-b);a=c;b=d}len+=Math.hypot(x-a,y-b)*3;
    if(len<D+(hopOver(q.H)?run?1:7:run?3:16))return false;F=z.fw={...q,X:x,Z:y,till:g.t+q.d/Math.max(1.5,v)+3}}
  const d=Math.hypot(F.a[0]-z.x,F.a[1]-z.z),along=Math.abs((z.x-F.fx)*F.nz-(z.z-F.fz)*F.nx),thr=(F.fx-z.x)*F.nx+(F.fz-z.z)*F.nz;
  if(d<.4||along<.5&&thr>.45&&thr<1.05){vaultOn(z,F,wanderOf(z));return true}
  const a=Math.atan2(F.a[0]-z.x,F.a[1]-z.z);z.x+=Math.sin(a)*v*lameK(z)*dt;z.z+=Math.cos(a)*v*lameK(z)*dt;const ox=z.x,oz=z.z;push(z,.3,z.y);z.v=v;z.yaw=turn(z.yaw,a,dt*8);if(Math.hypot(z.x-ox,z.z-oz)>v*dt*.6&&(F.jam=(F.jam||0)+dt)>.6){z.fw=null;z.fwT=g.t+4}return true}

// every step they take: over fences, and a bow around the dead who have not noticed them
{const was=walkTo;walkTo=function(z,x,y,v,dt,face){if(!TYPES[z.t].own||z.cp===RCP||z.ride||z.e)return was(z,x,y,v,dt,face);if(z.cl)return false;
  if(face===undefined&&Math.hypot(x-z.x,y-z.z)>.45){if(fenceWay(z,x,y,v,dt))return false;
    const B=z.sv?.by;if(B&&z.sv.m!=='flee'&&z.sv.m!=='stab'){const s=skl(z),a=Math.atan2(x-z.x,y-z.z);let t=0;for(const o of B){const d=Math.hypot(o.x-z.x,o.z-z.z),R=5+7*s;if(o.st===3||d>R+2||d<.5)continue;const b=wrap(Math.atan2(o.x-z.x,o.z-z.z)-a);if(Math.abs(b)<1.25&&Math.hypot(x-z.x,y-z.z)>d*.7)t+=(b>0?-1:1)*(1.3-Math.abs(b))*clamp(1.3-d/R,0,1)*1.3}
      t=clamp(t,-1.35,1.35);if(Math.abs(t)>.08){const X=z.x+Math.sin(a+t)*2.6,Y=z.z+Math.cos(a+t)*2.6;if(inFree(X,Y)&&!deepWater(X,Y)&&clearWalk(z.x,z.z,X,Y)){was(z,X,Y,v,dt);return false}}}}
  return was(z,x,y,v,dt,face)}}

// ---- the dead lose sight of them. They know where they saw you last, go there, search, and give up ----
{const was=zedBite;zedBite=function(z,T,dt){const b=zeds.get(z.bt);if(!b||!TYPES[b.t].own||b.cp===RCP||b.st===3||rides(b))return was(z,T,dt);const d=Math.hypot(b.x-z.x,b.z-z.z);if(z.bid!==b.id){z.bid=b.id;z.bs=g.t;z.bk=0}
  if((z.bk=(z.bk||0)-dt)<0){z.bk=.3+Math.random()*.1;if(d<(b.st===6?10:z.sw?50:34)&&sight(z.x,z.y+1.5,z.z,b.x,b.y+(b.st===6||b.st===5||b.st===2?.85:1.45),b.z)||d<2.2){z.bs=g.t;z.bq=[b.x,b.z,b.y]}}
  if(g.t-z.bs>(z.sw?4:2.5)&&d>3){z.lx=z.bq?.[0]??b.x;z.lz=z.bq?.[1]??b.z;z.ly=z.bq?.[2]??b.y;z.lost=z.srch=0;z.bt=z.sw=0;z.bid=0;return zedSeek(z,T,dt)}
  if(d<1.4*T.s&&(b.cl&&(b.va?.t>.3)||d>.75&&ray(z.x,z.y+1.05,z.z,(b.x-z.x)/d,0,(b.z-z.z)/d,d,false)<d-.05))return{x:b.x,z:b.z,v:T.v*.9};      // not through a wall, and not somebody on top of a fence
  const h=b.hp,R=was(z,T,dt);if(b.hp<h)b.bit=g.t;return R}}

// ---- where to run: away from all of them, out of sight, over something they can't climb, and not apart from the others ----
function fleeSpot(z,w,L,far){const s=skl(z),D=L.filter(q=>q.up||q.d<8),A=livingW(w).filter(q=>q!==z&&!q.hu),n=D[0]?.o;let b=null,bs=1e9;const a0=rand(0,6.283),P=w.team&&everyone().find(p=>p.id===w.team.id&&!p.st);
  for(let i=0;i<22;i++){const a=a0+i*.571,d=far*rand(.65,1.1),x=z.x+Math.sin(a)*d,y=z.z+Math.cos(a)*d;if(Math.abs(x)>LIM-5||Math.abs(y)>LIM-5||!inFree(x,y)||deepWater(x,y)||inHome(x,y)||inPost(x,y,5))continue;
    let c=rand(0,2.5-2*s);for(const{o,d:e,mine}of D){const ox=o.x-z.x,oz=o.z-z.z,t=clamp((ox*Math.sin(a)+oz*Math.cos(a)),0,d),m=Math.hypot(ox-Math.sin(a)*t,oz-Math.cos(a)*t);c+=Math.max(0,4.5-m)*(e<6?2.2:1.3)+Math.max(0,16-Math.hypot(o.x-x,o.z-y))*.22*(mine?1:.7)}
    if(c>=bs)continue;const F=clearWalk(z.x,z.z,x,y)?null:fenceOn(z.x,z.z,x,y,far);if(F){if((z.wd||0)&12)c+=5;else c-=(hopOver(F.H)?1.5:3*s+.5)-(F.d/3.2>((D[0]?.d||9)/2.4)?6:0)}else if(!clearWalk(z.x,z.z,x,y))c+=3.5;
    if(n&&s>.3&&!sight(n.x,n.y+1.5,n.z,x,height(x,y)+1.2,y))c-=1+1.8*s;
    if(A.length)c+=Math.max(0,Math.min(...A.map(q=>Math.hypot((q.sv?.fx??q.x)-x,(q.sv?.fz??q.z)-y)))-12)*.12;if(P)c+=Math.max(0,Math.hypot(P.x-x,P.z-y)-14)*.25;
    if(c<bs){bs=c;b=[x,y]}}
  return b}
const runV=z=>(4.95+.75*skl(z))*(z.hp<30?.9:1),loadOf=z=>WEP[TYPES[z.t].w].re+.3+.5*(1-skl(z));
// the one to deal with: the nearest, or the one that has hold of somebody else
function pickDead(z,w,L){let b=null,bs=1e9;const s=skl(z);for(const q of L){if(!q.up)continue;let c=q.d-(q.mine?2:0);if(!q.mine&&q.o.bt&&s>.25){const f=zeds.get(q.o.bt);if(f&&f.cp===z.cp&&Math.hypot(f.x-q.o.x,f.z-q.o.z)<3)c-=f.hp<60?7:3.5}if(q.o.t===3)c-=3*s;if(c<bs){bs=c;b=q}}return b}
function shootZ(z,T,w,q,dt){const o=q.o,s=skl(z),d=q.d,a=Math.atan2(o.x-z.x,o.z-z.z);z.yaw=turn(z.yaw,a,dt*(6+6*s));z.st=4;if(Math.abs(wrap(a-z.yaw))>.35)return;
  if((z.zt=(z.zt??.4)-dt)<0){z.zt=Math.max(.16,T.gap*lerp(3.4,1.9,s))*(d<4?.8:1);z.mag--;z.cd_=0;drawDead(z);const h=Math.random()<clamp(.5+.5*s-d*lerp(.05,.018,s)-(z.hp<40?.1:0)-((z.wd||0)&3?.2:0),.12,.96)?1:0,hd=h&&Math.random()<.08+.35*s,e={k:'bshot',i:z.id,zi:o.id,h};net.event(e);banditShot(e);if(h)hitZed(o.id,T.dmg*5*(hd?1.7:1),(o.x-z.x)/(d||1),(o.z-z.z)/(d||1),'bandit',hd,1,hd?1:[0,0,2,3,4,5][Math.random()*6|0])}}
const backOff=(z,L,v,dt,a)=>{let x=0,y=0;for(const q of L)if(q.up&&q.d<9){x-=(q.o.x-z.x)/q.d/q.d;y-=(q.o.z-z.z)/q.d/q.d}const l=Math.hypot(x,y)||1;let b=Math.atan2(x/l,y/l);for(const k of[0,.6,-.6,1.2,-1.2]){const X=z.x+Math.sin(b+k)*1.6,Z=z.z+Math.cos(b+k)*1.6;if(inFree(X,Z)&&clearWalk(z.x,z.z,X,Z)){walkTo(z,z.x+Math.sin(b+k)*3,z.z+Math.cos(b+k)*3,v,dt,a);return true}}return false};
const calls=(w,z,A,every,S)=>{if(g.t>(w.cal??=new Map()).get(S)||!w.cal.has(S)){w.cal.set(S,g.t+every);sayW(w,z,one(A))}};

// ---- with a gun: keep them at a distance. With something to swing: step in, hit, step out ----
function fightZ(z,T,w,S,L,dt){const s=skl(z),q=S.q=pickDead(z,w,L),n=L.find(q=>q.up);if(!q)return false;const d=q.d=Math.hypot(q.o.x-z.x,q.o.z-z.z),a=Math.atan2(q.o.x-z.x,q.o.z-z.z),nd=n?Math.hypot(n.o.x-z.x,n.o.z-z.z):99;if(z.ju>performance.now()||z.gk&&z.gk!=='shove'&&z.gt>g.t+.1)doW(z,'');
  const f=q.o.bt&&q.o.bt!==z.id&&zeds.get(q.o.bt);if(f&&f.cp===z.cp&&!S.aid&&Math.hypot(f.x-q.o.x,f.z-q.o.z)<2.5&&f.hp<75){S.aid=f.id;calls(w,z,WS.sv_aid,25,'aid')}
  if(!T.hand){
    if(nd<1.55&&!(S.shT>g.t)&&s>.15){S.shT=g.t+lerp(4.5,2.2,s);gestW(z,'shove');z.yaw=Math.atan2(n.o.x-z.x,n.o.z-z.z);if(n.o.t!==2){n.o.kx+=Math.sin(z.yaw)*5;n.o.kz+=Math.cos(z.yaw)*5;n.o.stg=.9;n.o.at=Math.max(n.o.at,.5)}sfx('swing',z.x,z.y+1.1,z.z)}
    if(z.mag<=0||S.load){if(!S.load){if(nd<5+4*s&&nd>1.6&&S.bk<2.5){S.bk+=dt;z.st=1;if(backOff(z,L,3.4,dt))return true}S.load=loadOf(z);if(livingW(w).length>1&&s>.3)calls(w,z,WS.sv_reload,18,'re')}z.st=5;z.yaw=turn(z.yaw,a,dt*5);if((S.load-=dt)<=0){S.load=0;S.bk=0;z.mag=T.mag}return true}
    const far=lerp(13,24,s)*(nightK>.5?.7:1);if(d>far){z.st=4;z.yaw=turn(z.yaw,a,dt*6);return true}
    const see=sight(z.x,z.y+1.45,z.z,q.o.x,q.o.y+1.2,q.o.z);if(!see){if(nd<6){z.st=4;backOff(z,L,2.2,dt,a)}else{z.st=4;z.yaw=turn(z.yaw,a,dt*5)}return true}
    shootZ(z,T,w,q,dt);if(nd<2.5+4*s)backOff(z,L,1.5+1.2*s,dt,a);z.st=4;return true}
  // bare hands or a bat
  z.cdw=(z.cdw||0)-dt;if(z.gk==='shove')z.gk='';const two=L.filter(q=>q.up&&q.d<3.6).length>1,give=z.cdw>.32&&(s>.4||z.hp<50&&s>.15);z.yaw=turn(z.yaw,a,dt*10);
  if(d<1.95+.35*s&&z.cdw<0){z.st=4;if(Math.abs(wrap(a-z.yaw))<.6&&!z.stg){z.cdw=lerp(1.15,.78,s);weEvent({k:'wml',i:z.id,zi:q.o.id})}return true}
  if(give&&nd<2.6){z.st=4;if(backOff(z,L,1.9+1.5*s,dt,a))return true}
  if(d>1.9){z.st=two?4:1;if(s>.55&&d<4&&q.mine&&z.cdw<.1){z.st=4;if(two)backOff(z,L,1.4,dt,a);return true}      // lets it come, and is ready for it
    walkTo(z,q.o.x,q.o.z,z.cdw>.4?1.6:3.5,dt);return true}
  z.st=4;return true}

// ---- running for it ----
function fleeZ(z,T,w,S,L,dt){const s=skl(z),n=L.find(q=>q.up),nd=n?Math.hypot(n.o.x-z.x,n.o.z-z.z):99;if(z.gk||z.ju>performance.now())doW(z,'');S.load=0;
  // with its hands on you and nowhere to go: hit back
  if(nd<1.5&&S.stuck>.5&&!isDown(z))return fightZ(z,T,w,S,L,dt);
  if(S.fx===undefined||Math.hypot(S.fx-z.x,S.fz-z.z)<1.6||g.t>S.fT){const b=fleeSpot(z,w,L,nd<5?15:20);if(b){[S.fx,S.fz]=b;S.fT=g.t+rand(2.5,4.5)}else if(S.fx===undefined)return fightZ(z,T,w,S,L,dt);else S.fT=g.t+1}
  const tired=z.stm<=0;if(tired)S.tired=1;else if(z.stm>2.5)S.tired=0;let v=S.tired?3.5+.3*s:nd>13&&s>.5?4:runV(z);if(v>4.2)z.stm-=dt;z.st=1;
  // those who are bad at it look back, and fall
  if(s<.4&&nd<12&&v>4.2&&!z.cl&&(S.tr=(S.tr??rand(2,5))-dt)<0){S.tr=rand(2.5,6);if(Math.random()<.5-1.1*s){z.rn=(z.rn||0)%999+1;z.rk=6;z.rp=0;z.rd=2;z.r0=performance.now();z.falls=(z.falls||0)+1;calls(w,z,WS.sv_trip,20,'trip');return true}}
  const ox=z.x,oz=z.z;walkTo(z,S.fx,S.fz,v,dt);if(!z.cl){const m=Math.hypot(z.x-ox,z.z-oz);S.stuck=m<v*dt*.35?(S.stuck||0)+dt:0;if(S.stuck>.9){S.fx=undefined;S.stuck=.55}}return true}

// ---- out of sight: down, quiet, get your breath back, wrap the wound, fill the gun ----
function hideZ(z,T,w,S,L,dt,now){const s=skl(z),n=L[0];if(!S.hp_){const p=n?{x:n.o.x,y:n.o.y,z:n.o.z}:{x:S.px??z.x-5,y:z.y,z:S.pz??z.z-5},b=s>.2?hideSpot(z,p,{r:7+5*s,near:n?Math.min(8,n.d*.7):2,n:26}):null;S.hp_=b&&Math.hypot(b.x-z.x,b.z-z.z)>.8?[b.x,b.z]:[z.x,z.z];S.hT=g.t+12}
  if(Math.hypot(S.hp_[0]-z.x,S.hp_[1]-z.z)>.7&&g.t<S.hT&&!S.sat){z.st=1;walkTo(z,S.hp_[0],S.hp_[1],n&&n.d<14?2.6:3.2,dt);if(n&&n.d<14)z.st=6;return true}
  if(!S.sat){S.sat=g.t;S.job='';S.end=g.t+rand(3,5)+4*s+(L.length?3:0);if(Math.random()<.5&&g.t>(w.loT||0)){w.loT=g.t+45;soonW(w,1.2,z,one(livingW(w).length>1?WS.sv_lost:WS.sv_lostS))}}
  z.v=0;z.st=6;if(n)z.yaw=turn(z.yaw,Math.atan2(n.o.x-z.x,n.o.z-z.z)+Math.sin(g.t*.8+z.id)*.35,dt*3);else z.yaw=turn(z.yaw,(S.lk??=z.yaw)+Math.sin(g.t*.7+z.id)*1.1,dt*2);
  if(S.job==='band'){if(g.t>S.jT){S.job='';z.hp=Math.min(100,z.hp+30+15*s);z.wd=0;z.ld={};S.end=Math.max(S.end,g.t+2)}return true}
  if(S.job==='load'){z.st=5;if(g.t>S.jT){S.job='';z.mag=T.mag}return true}
  if(z.hp<78&&bandsOf(z)>0&&now.d>7){const m=memOf(z);if(m)m.bn--;S.job='band';S.jT=g.t+4.1;doW(z,'band');if(z.hp<50)calls(w,z,WS.sv_hurt,60,'hurt');return true}
  if(!T.hand&&z.mag<T.mag*.7){S.job='load';S.jT=g.t+loadOf(z);return true}
  if(z.stm<3&&!S.pa&&now.d>10){S.pa=1;gestW(z,'pant');S.end=Math.max(S.end,g.t+3.6);if(livingW(w).length>1)calls(w,z,WS.sv_wind,80,'wind')}if(z.gk==='pant'&&z.gt>g.t){z.st=0;return true}
  return g.t<S.end}
// how many bandages somebody carries: one who is good at this has more, and finds new ones
const bandsOf=z=>{const m=memOf(z);if(!m)return 0;if(m.bn===undefined)m.bn=Math.round(.6+2.6*skl(z)+Math.random()*.6);return m.bn};

// ---- something to throw: the dead go to the noise ----
function lureZ(z,w,S,L){const s=skl(z);if(s<.5||S.lu>g.t||(z.cans??=1+(Math.random()*2|0))<1)return false;S.lu=g.t+14;const D=L.filter(q=>q.d<26&&!q.o.sees);if(D.length<2||D[0].d<4.5)return false;
  let cx=0,cz=0;for(const q of D){cx+=q.o.x/D.length;cz+=q.o.z/D.length}const a=Math.atan2(cx-z.x,cz-z.z)+(Math.random()<.5?1:-1)*rand(.7,1.2),r=rand(15,20),x=z.x+Math.sin(a)*r,y=z.z+Math.cos(a)*r;if(!inFree(x,y)||!sight(z.x,z.y+1.8,z.z,x,height(x,y)+1.5,y))return false;
  z.cans--;z.yaw=a;gestW(z,'toss');weEvent({k:'wem',i:z.id,ts:[Math.round(x*10)/10,Math.round(y*10)/10]});calls(w,z,WS.sv_lure,50,'lure');S.tos=g.t+.7;S.at=g.t+1.35;S.lx=x;S.lz=y;return true}
function lureLand(S){for(const o of zeds.values())if(o.st!==3&&!TYPES[o.t].gun&&!o.sees&&!o.h&&o.t!==OX&&Math.hypot(o.x-S.lx,o.z-S.lz)<30){o.lure=rand(5,8);o.inv={x:S.lx+rand(-2,2),z:S.lz+rand(-2,2),t:12};o.bt=o.sw=0}S.at=0}

// ---- what to do about the dead. True: this is what they do now ----
function surviveZ(z,T,w,dt,up){const S=z.sv??={m:'',kn:new Map(),L:[],t:0,bk:0,rk:0};z.stm=Math.min(z.stm??5+11*skl(z),5+11*skl(z));if(S.m!=='flee')z.stm=Math.min(5+11*skl(z),z.stm+dt*.7);if(S.at&&g.t>S.at)lureLand(S);
  const s=skl(z);if((S.t-=dt)<0){S.t=.2+Math.random()*.08;S.L=deadSeen(z,S);S.by=S.L.filter(q=>!q.up).map(q=>q.o);const r=riskZ(z,w,S.L);S.rk=S.L.length?lerp(S.rk,r,.6):0;S.L.length&&S.L[0].up&&(S.px=S.L[0].o.x,S.pz=S.L[0].o.z)}
  const L=S.L.filter(q=>q.o.st!==3&&zeds.has(q.o.id)),on=L.filter(q=>q.up);for(const q of L)q.d=Math.hypot(q.o.x-z.x,q.o.z-z.z);L.sort((a,b)=>a.d-b.d);on.sort((a,b)=>a.d-b.d);const n=on[0],mine=on.some(q=>q.mine),now={d:L[0]?.d??99};
  const human=z.al>0&&up.some(p=>p.id===z.tg);if(human&&!(n&&n.d<3.5)){S.m='';return false}      // people with guns first
  if(S.tos>g.t){z.v=0;z.st=0;return true}
  const go=m=>{if(S.m!==m){S.m=m;S.fx=S.fz=undefined;S.stuck=0;S.hp_=null;S.sat=0;S.job='';S.pa=0;S.load=0;S.aid=0;S.mt=g.t;if(m==='flee')z.path=null}};
  // ---- the choice
  if(n&&(mine||n.d<(w.go==='follow'||w.mood==='foe'?12:9)||on.some(q=>q.ours&&q.d<16))){const limit=(S.m==='flee'?.62:1)*(human?1.8:1),low=z.hp<(20+20*s)&&bandsOf(z)>=0&&n.d<16,slow=S.slow??=rand(.3,1.6)*(1.25-s);
    if(S.m!=='fight'&&S.m!=='flee'&&S.al===undefined){S.al=g.t+slow*.6}if(g.t<S.al&&n.d>2.5){z.yaw=turn(z.yaw,Math.atan2(n.o.x-z.x,n.o.z-z.z),dt*6);z.v=0;z.st=4;return true}      // it takes them a moment
    const bad=S.rk>limit||low&&S.rk>.35||z.t===UN&&n.d<12;
    if(bad&&S.m!=='flee'){if((S.bad=(S.bad||0)+dt)>slow*.5){if(s>.5&&S.m!=='flee'&&lureZ(z,w,S,L))return true;go('flee');S.bad=0;calls(w,z,livingW(w).length>1?WS.sv_run1:WS.sv_runS,30,'run')}}else S.bad=0;
    if(S.m==='flee'&&!bad&&g.t-S.mt>1.2&&S.rk<.5)go('fight');if(S.m!=='flee')go('fight');
    return S.m==='flee'?fleeZ(z,T,w,S,L,dt):fightZ(z,T,w,S,L,dt)}
  S.al=undefined;
  if(S.m==='flee'){if(on.some(q=>q.mine&&q.d<30)||g.t-S.mt<1.5)return fleeZ(z,T,w,S,L,dt);go('hide');return hideZ(z,T,w,S,L,dt,now)}
  if(S.m==='fight'){      // it is over
    if(S.aid){const f=zeds.get(S.aid);if(f&&f.st!==3&&!f.hu&&w.mood!=='foe')soonW(w,1.3,f,one(WS.sv_ta))}
    const b=s>.3&&!L.length&&Math.random()<.45?[...corpses.values()].find(c=>{const p=c.rag?.p?.[0];return p&&!c.seen_&&Math.hypot(p.x-z.x,p.z-z.z)<7}):null;go(z.hp<78&&bandsOf(z)>0||!T.hand&&z.mag<T.mag*.5?'hide':b?'loot':'');if(b){b.seen_=1;S.cx=b.rag.p[0].x;S.cz=b.rag.p[0].z;S.lT=0}}
  if(S.m==='loot'){if(L.length&&now.d<12||g.t-S.mt>9){go('');return false}if(!S.lT){const d=Math.hypot(S.cx-z.x,S.cz-z.z);if(d>.85){z.st=1;walkTo(z,S.cx,S.cz,1.9,dt);return true}S.lT=g.t+GEST.body;gestW(z,'body')}z.v=0;z.st=0;z.yaw=turn(z.yaw,Math.atan2(S.cx-z.x,S.cz-z.z),dt*6);if(g.t<S.lT)return true;if(Math.random()<.25){const m=memOf(z);bandsOf(z);if(m)m.bn++}go('');return false}
  if(S.m==='hide'){if(hideZ(z,T,w,S,L,dt,now))return true;go('');S.rest=g.t+15;
    // whoever leads finds another way than back through them
    if(z===livingW(w)[0]&&w.path.length&&s>.3&&w.go==='walk'&&!w.goal?.fix){const P=w.path.slice(0,5);if(P.some(q=>[...zeds.values()].some(o=>!TYPES[o.t].gun&&o.st!==3&&Math.hypot(o.x-q[0],o.z-q[1])<14))){w.path=[];w.rest=0;w.goal=''}}}
  // hurt, and nobody about: look after it now, not when it is too late
  if(!human&&z.hp<55+15*s&&bandsOf(z)>0&&!L.some(q=>q.d<12)&&(w.go==='walk'||w.go==='follow')&&!(w.flee>g.t)&&!w.W&&!(S.rest>g.t)){go('hide');S.px=z.x-4;S.pz=z.z;return true}
  // one of them on its own, looking the other way: from behind, quietly
  if(S.m==='stab'||s>.55&&T.hand&&z.t!==UN&&w.go==='walk'&&!w.W&&!(w.flee>g.t)&&L.length===1&&!L[0].up&&L[0].d<11&&L[0].o.t<4&&L[0].o.t!==2&&!(S.stT>g.t)&&Math.cos(Math.atan2(z.x-L[0].o.x,z.z-L[0].o.z)-L[0].o.yaw)<.2){if(S.m!=='stab'){S.stT=g.t+25;if(Math.random()<.5)return false;go('stab')}const q=L[0];if(!q||g.t-S.mt>10){go('');return false}
    if(q.d<1.7){weEvent({k:'wml',i:z.id,zi:q.o.id});setTimeout(()=>{if(zeds.has(q.o.id)&&q.o.st!==3)hitZed(q.o.id,55,Math.sin(z.yaw)*2,Math.cos(z.yaw)*2,'bandit',true,hitKind(T.w),1)},400);go('');z.cdw=.8;return true}walkTo(z,q.o.x,q.o.z,1.9,dt);z.st=6;return true}
  return false}
{const was=simPerson;simPerson=function(z,T,dt,up){const w=wanderOf(z);if(!w||w.home||z.st===3)return was(z,T,dt,up);
  if(z.cl?.v){z.al=Math.max(0,(z.al||0)-dt);if(z.hu||rides(z))z.cl=null;else return vaultStep(z,dt)}
  if(w.sur||z.hu||rides(z)||z.ride||inEv(w)||w.go==='ev'||w.go==='held'||z.e||isDown(z)||w.feud||raidOn(w)&&!deadR(z.x,z.z,5))return was(z,T,dt,up);
  if(z.shot&&up.some(p=>p.id===z.tg))return was(z,T,dt,up);      // somebody shot at them: that comes first
  const L=livingW(w);if(L.some(q=>q.hu===3)&&!deadR(z.x,z.z,7))return was(z,T,dt,up);
  z.tm-=dt;const kx=Math.exp(-7*dt);z.stg=Math.max(0,z.stg-dt);if(!surviveZ(z,T,w,dt,up)){z.tm+=dt;z.stg+=0;return was(z,T,dt,up)}
  z.al=Math.max(0,(z.al||0)-dt);z.kx*=kx;z.kz*=kx;if(!z.cl){z.x+=z.kx*dt*.4;z.z+=z.kz*dt*.4;if(z.m!=='post'){z.m='post';z.go=null}z.wm_=0;z.y=standAt(z.x,z.z,z.y)}if(z.st!==1&&z.st!==4&&z.st!==6||!z.v)z.v=z.v||0}}
// a gun that is only for the dead is used by the new rules
{const was=shootDead;shootDead=function(z,T,dt,range){return TYPES[z.t].own&&z.cp!==RCP&&z.sv&&!z.sv.L.some(q=>q.up&&q.d<range)?false:was(z,T,dt,range)}}
// and against people the good ones hit a little more, the others less
// those who know what they are doing also live longer where nobody is looking
{const was=farFight;farFight=function(w,o){const pre=[w,o].filter(Boolean).map(q=>q.mem.map(m=>[m,m.dead]));was(w,o);for(const L of pre)for(const[m,d]of L)if(m.dead&&!d){const s=skillOf(m.k),weak=L.filter(q=>!q[0].dead).map(q=>q[0]).sort((a,b)=>skillOf(a.k)-skillOf(b.k))[0];if(Math.random()<s*.8){m.dead=0;m.hp=25;if(weak&&skillOf(weak.k)<.3&&Math.random()<.4){weak.dead=1;weak.z=0}}}}}

// ---- how it looks ----
const TUCKB={y:.95,hz:0,hx:.12,up:[.12,0,0],head:[-.1,0,0],R:[-.3,0,-.9],L:[-.5,0,.3],Re:-.7,Le:-.2,LR:[-1.75,0,-.08],LL:[-1.35,0,.06],LRk:2.15,LLk:2.2},HANGB={y:.95,hz:0,hx:0,up:[-.05,0,0],head:[-.3,0,0],R:[-2.7,0,-.1],L:[-2.7,0,.1],Re:-.3,Le:-.3,LR:[-.1,0,-.05],LL:[-.1,0,.05],LRk:.35,LLk:.35},
  ATOP={y:.95,hz:0,hx:.5,up:[.45,0,0],head:[-.6,0,0],R:[-.9,0,-.2],L:[-.9,0,.2],Re:-.3,Le:-.3,LR:[-2.25,0,-.16],LL:[-2.2,0,.16],LRk:2.3,LLk:2.35},DROPB={y:.95,hz:0,hx:.05,up:[.1,0,0],head:[.15,0,0],R:[-.5,0,-.7],L:[-.5,0,.7],Re:-.6,Le:-.6,LR:[-.4,0,-.08],LL:[-.2,0,.08],LRk:.55,LLk:.4};
const mixP=(A,B,k)=>{const q={};for(const n in A)q[n]=Array.isArray(A[n])?A[n].map((v,i)=>lerp(v,B[n][i],k)):lerp(A[n],B[n],k);return q};
function vaultPose(m,z){const V=z.va;if(!V||V.t>=1)return;const{H,t:p,yaw}=V,base=poseNow(m),low=hopOver(H),top=(s,out=0)=>handSees(m,V.x+Math.cos(yaw)*s-Math.sin(yaw)*out,V.y+H+.05,V.z-Math.sin(yaw)*s-Math.cos(yaw)*out);
  const w0=m.wm[m.wt];if(w0&&m.wt){if(WEP[m.wt].melee){w0.position.set(.2,.22,-.25);w0.rotation.set(.08,Math.PI,-.16)}else if(m.wt===1){w0.position.set(-.2,-.02,.02);w0.rotation.set(-1.45,0,0)}else{w0.position.set(-.04,.2,-.33);w0.rotation.set(-Math.PI/2,Math.PI/2,-.42,'ZYX')}}
  if(low){      // one hand on the rail, and both legs swing over beside it
    const k=ease(.06,.3,p)*(1-ease(.66,.96,p)),roll=-1.02*k;hitMix(m,base,TUCKB,k,true);m.hips.rotation.z=m.hips.rotation.z*(1-k)+roll;m.up.rotation.z-=roll*.45;m.head.rotation.z-=roll*.5;m.LR.rotation.z-=.2*k;
    const h=ease(.04,.2,p)*(1-ease(.56,.74,p));if(h>0)withArm(m,'L',h,()=>{hand(m,'L',top(.42));m.Lh.rotation.set(-.9,0,0)});return}
  const up=ease(0,.15,p);
  if(V.slip){const u=pulse(.18,.5,.7,.93,p);hitMix(m,base,HANGB,up*(1-ease(.88,1,p)),true);const q=Math.sin(p*38)*.3*u;m.LR.rotation.x-=q;m.LL.rotation.x+=q;const h=up*(1-ease(.66,.74,p));if(h>0)for(const S of'RL')withArm(m,S,h,()=>hand(m,S,top(S==='R'?-.2:.2)));return}
  // both hands on top, pull up with the feet against it, over in a crouch, and down on the other side
  const a=ease(.44,.6,p),b=ease(.78,.93,p),c=ease(.93,1,p),u=pulse(.17,.25,.42,.5,p),q=Math.sin(p*34)*.22*u;hitMix(m,base,mixP(mixP(HANGB,ATOP,a),DROPB,b),up*(1-c),true);m.LR.rotation.x-=q+.15*u;m.LL.rotation.x+=q-.15*u;
  const h=up*(1-ease(.74,.84,p));if(h>0)for(const S of'RL')withArm(m,S,h,()=>{hand(m,S,top(S==='R'?-.24:.24));m[S+'h'].rotation.set(-.8*a,0,0)})}
// z goes along and up with it on every PC by itself: the network is too slow for a jump
{const was=wanderPose;wanderPose=function(m,z,dt){const V=z.va;if(!V)return was(m,z,dt);if(!net.host||!z.cl)V.t+=dt/V.d;if(V.t>=1||performance.now()-V.at>V.d*1000+2500){z.va=null;return was(m,z,dt)}
  const[a,h]=vaultAt(V.H,V.t,V.slip),x=z.x,y=z.y,Z=z.z,w=z.yaw,k=net.host&&z.cl?0:ease(0,.15,V.t)*(1-ease(.9,1,V.t));z.x=lerp(x,V.x+Math.sin(V.yaw)*a,k);z.z=lerp(Z,V.z+Math.cos(V.yaw)*a,k);z.y=Math.max(y,floorAt(z.x,z.z))+h;if(k)z.yaw=V.yaw;was(m,z,dt);z.x=x;z.y=y;z.z=Z;z.yaw=w}}
{const was=handsPose;handsPose=function(m,z,dt){was(m,z,dt);if(z.va&&!z.hu)vaultPose(m,z)}}
// a bottle on its way
const tossed=[];
function tossTick(dt){for(let i=tossed.length-1;i>=0;i--){const o=tossed[i];o.t+=dt;if(o.t<0){o.m.visible=false;continue}const p=Math.min(1,o.t/.95);o.m.visible=true;o.m.position.set(lerp(o.x,o.X,p),lerp(o.y,o.Y,p)+Math.sin(p*Math.PI)*3.2,lerp(o.z,o.Z,p));o.m.rotation.x+=dt*11;o.m.rotation.z+=dt*5;if(p>=1){scene.remove(o.m);tossed.splice(i,1);sfx('glass',o.X,o.Y+.1,o.Z);for(let k=0;k<7;k++)bit(o.X,o.Y+.1,o.Z,rand(-2,2),rand(1,3),rand(-2,2),rand(.02,.05),rand(.3,.6),cShard)}}}
const cShard=lin('#a9c4b4');
{const was=wanderEvent;wanderEvent=function(e){if(e.k==='wem'&&Array.isArray(e.vl)&&e.vl.length===6){const z=zeds.get(e.i);if(!z||!TYPES[z.t].own)return;const[x,Z,yaw,H,d,s]=e.vl.map(F);z.ju=0;z.va={x:clamp(x,-HALF,HALF),z:clamp(Z,-HALF,HALF),y:height(x,Z),yaw,H:clamp(H,.3,2.4),d:clamp(d,.4,4),slip:!!s,t:0,at:performance.now()};setTimeout(()=>{if(zeds.has(e.i))sfx(H>1.9?'ladder':'stepwood',x,height(x,Z)+H,Z)},H>1.3?330:180);return}
  if(e.k==='wem'&&Array.isArray(e.ts)){const z=zeds.get(e.i);if(!z||tossed.length>12)return;const X=clamp(F(e.ts[0]),-HALF,HALF),Z=clamp(F(e.ts[1]),-HALF,HALF),m=itemModel('empty');scene.add(m);m.visible=false;tossed.push({m,t:-.3,x:z.x,y:z.y+1.75,z:z.z,X,Y:height(X,Z),Z});return}
  was(e)}}
{const was=gesturePose;gesturePose=function(m,k,p,t,v){const still=v<.6?1:0;
  if(k==='pant'){const w=ease(0,.16,p)*(1-ease(.84,1,p)),b=Math.sin(t*7.5)*.5+.5;hideArms(m);m.hips.position.y-=.1*w*still;m.hips.position.z-=.1*w*still;for(const S of'RL'){m['L'+S].rotation.x-=.42*w*still;m['L'+S+'k'].rotation.x+=.5*w*still}m.up.rotation.x+=(.82+.06*b)*w;m.head.rotation.x+=(-.35-.1*b)*w;
    m.g.updateMatrixWorld(true);for(const S of'RL'){const K=m['L'+S+'k'],q=K.localToWorld(_vq.set(S==='R'?-.02:.02,.09,.11));m.up.worldToLocal(q);const o=rest0(S);hand(m,S,o.lerp(q,w))}return}
  if(k==='shove'){const f=pulse(0,.32,.5,1,p);hideArms(m);m.up.rotation.x+=.22*f;m.hips.position.z+=.07*f*still;for(const S of'RL'){const x=S==='R'?-.13:.13;hand(m,S,rest0(S).lerp(V(x,.3,.2+.34*f),ease(0,.16,p)*(1-ease(.72,1,p))));m[S+'h'].rotation.set(-1.1*f,0,0)}m.LL.rotation.x-=.3*f*still;m.LLk.rotation.x+=.3*f*still;return}
  if(k==='toss'){m.thr='empty';was(m,'throw',p,t,v);return}
  if(k==='body'){const w=ease(0,.2,p)*(1-ease(.82,1,p));hideArms(m);onKnee(m,w*still,.8);const a=Math.sin(t*6)*.05;hand(m,'R',rest0('R').lerp(V(-.1+a,-.16,.46),w));hand(m,'L',rest0('L').lerp(V(.12-a,-.18+a*.5,.42),w));m.head.rotation.x=.3*w;return}
  was(m,k,p,t,v)}}
const _vq=new THREE.Vector3();
{const was=simThrows;simThrows=function(dt){was(dt);tossTick(dt)}}
setTimeout(()=>Object.assign(GF,{THREE,models,knocks,wanderPose:(...a)=>wanderPose(...a),skillOf,fenceOn,vaultOn,vaultAt,surviveZ,riskZ,powerZ,fleeSpot,lureZ,deadSeen,zedBite:(...a)=>zedBite(...a),doW:(...a)=>doW(...a),gestW:(...a)=>gestW(...a)}),0);
