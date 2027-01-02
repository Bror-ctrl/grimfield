// ---------- pushing a car that won't drive: from behind or from the front, alone or together ----------
// Included after handover.js. me.pu={c: the car, e: 1 from behind, -1 from the front, x: how far to the side, on: pushing now, st: leaning to steer}; friends see it through morePack().
// Whoever moves the car anyway (the driver's PC, or the host for an empty one) adds up the hands. Somebody at the wheel can steer and brake; without one you steer a little from behind.
const pushRoad=c=>tyreGrip(c.x,c.z),pushNeed=c=>(c.K.half>2.5?1.6:.7)+(c.K.tyres-c.ty)*.7+(pushRoad(c)?0:.3),pushers=i=>[me,...mates.values()].filter(p=>p.pu?.c===i&&!p.st);
function pushSum(c){let n=0,st=0;for(const p of pushers(c.i))if(p.pu.on){n+=p.pu.e;st+=p.pu.st*p.pu.e}return n?{n:Math.abs(n),dir:Math.sign(n),st:clamp(st,-1,1),r:Math.abs(n)/pushNeed(c)}:null}
function pushSpot(c,e,x){const K=c.K,d=-e*(K.half+(K.half>2.5?.64:.47)),s=Math.sin(c.yaw),k=Math.cos(c.yaw);return{x:c.x+k*x+s*d,z:c.z-s*x+k*d,face:c.yaw+(e>0?0:Math.PI)}}
{const was=driveStep;driveStep=function(c,dt,I){const P=pushSum(c);if(!P||I.hb||I.th||P.r<1)return was(c,dt,I);
  const s=Math.sin(c.yaw),k=Math.cos(c.yaw),vf=c.vx*s+c.vz*k,top=clamp(1.02*Math.sqrt(P.r),.9,2.6),fr=(pushRoad(c)?1:2.4)+(c.seats[0]?1.3:6);let u=vf*P.dir;if(u<top)u=Math.min(top,u+Math.min(1.7,.6*P.r)*dt);if(u>-.3)u=Math.max(u,.12);
  const add=(u+(u<=top+.01?fr*dt:0))*P.dir-vf;c.vx+=add*s;c.vz+=add*k;return was(c,dt,c.seats[0]?I:{...I,st:P.st*.55})}}
{const was=simCars;simCars=function(dt){if(net.host)for(const c of cars)if(!c.seats[0]){const P=pushSum(c);if(P&&P.r>=1&&!c.mv){c.mv=1;c.src='';c.buf=[];c.out=[]}}was(dt);
  // it gives a little under the hands, also when it doesn't move
  for(const c of cars){const P=pushSum(c);if(P)c.dive=lerp(c.dive,-P.dir*(.012+Math.sin(performance.now()/170)*(P.r<1?.011:.004)),1-Math.exp(-dt*8))}}}

// ---- starting and letting go ----
const canPush=c=>!npcD(c)&&!stowed(c)&&Math.hypot(c.vx,c.vz)<2.5;
function pushStart(c,e){if(!canPush(c)||me.sur)return;const s=Math.sin(c.yaw),k=Math.cos(c.yaw),m=c.K.W/2-.34,L=pushers(c.i).filter(p=>p!==me&&p.pu.e===e).map(p=>p.pu.x);let x=clamp((me.x-c.x)*k-(me.z-c.z)*s,-m,m);
  const free=x=>L.every(o=>Math.abs(o-x)>.6);if(!free(x)){const q=[m,-m,0].find(free);if(q===undefined)return log('No room for more hands here');x=q}
  const P=pushSpot(c,e,x),t={x:P.x,z:P.z};push(t,.3,floorAt(P.x,P.z));if(Math.hypot(t.x-P.x,t.z-P.z)>.3)return log('No room to push from here');
  me.pu={c:c.i,e,x,on:false,st:0,t:0,x0:me.x,z0:me.z};me.cr=0;me.fl=me.fl;stopEmote();if(!save('puship')){save('puship','1');log('W: push. A and D: steer. F: let go')}}
const pushStop=()=>{me.pu=null};
{const was=simMe;simMe=function(dt){was(dt);const p=me.pu;if(!p)return;const c=cars[p.c],go=playing&&!ui,key=k=>go&&keys.has(k);
  if(!c||me.st||me.car>=0||ui||me.kd||fire||me.aim||me.hurt>.9||me.lad||me.use||key('KeyS')||key('Space')||npcD(c)||Math.hypot(c.vx,c.vz)>3.4)return pushStop();
  const P=pushSpot(c,p.e,p.x),k=smooth(clamp((p.t+=dt)/.35,0,1));me.x=lerp(p.x0,P.x,k);me.z=lerp(p.z0,P.z,k);me.y=standAt(me.x,me.z,me.y);me.vx=me.vz=me.vy=0;me.face=turn(me.face,P.face,dt*14);if(k>=1)me.face=P.face;me.cv=null;
  p.on=k>=1&&key('KeyW')&&me.stam>(p.tired?22:1);p.tired=me.stam<2||p.tired&&me.stam<22;p.st=(key('KeyA')?1:0)-(key('KeyD')?1:0);const S=pushSum(c),vf=Math.abs(c.vx*Math.sin(c.yaw)+c.vz*Math.cos(c.yaw));me.v=vf;
  if(p.on){me.stam=Math.max(0,me.stam-dt*(S&&S.r<1?21:15.5));learn(2,dt*.6);p.w=S&&S.r<1?(p.w||0)+dt:0;if(p.w>1.6&&!p.said){p.said=1;log(c.K.tyres-c.ty?'It drags on the bare axle. Put the wheels back on, or get more hands':'Too heavy for you alone. Get more hands')}}}}
{const was=wildKey;wildKey=function(){if(me.pu){pushStop();return true}return was()}}
{const was=wildTip;wildTip=function(){const p=me.pu;if(!p)return was();const c=cars[p.c];return p.tired?'Out of breath. F: let go':c&&c.K.tyres-c.ty>1?'W: push. It is missing wheels. F: let go':c?.seats[0]?'W: push. F: let go':'W: push, A and D: steer. F: let go'}}
// one more thing to choose at the bonnet and the trunk. It comes first when somebody sits at the wheel of a car that won't start
{const was=nearCar;nearCar=function(){was();if(me.pu){near.car=null;near.alt=[];return}const c=near.car,ends=c&&[near.part,...near.alt.map(o=>o.part)].find(p=>p==='hood'||p==='trunk');if(!ends||!canPush(c))return;const o={part:ends==='hood'?'pushf':'pushb',w:null,d:near.carD};
  if(c.seats[0]&&!c.on){near.alt=[{part:near.part,w:near.w},...near.alt];near.part=o.part;near.w=null}else near.alt=[...near.alt,o]}}
{const was=carSpotAt;carSpotAt=function(c,part,w){return was(c,part==='pushf'?'hood':part==='pushb'?'trunk':part,w)}}
{const was=carTip;carTip=function(){return near.part==='pushf'||near.part==='pushb'?'F: push the '+near.car.K.n:was()}}
{const was=useCar;useCar=function(){if(near.part==='pushf'||near.part==='pushb'){if(near.car&&!carBusy())pushStart(near.car,near.part==='pushb'?1:-1);return}was()}}

// ---- how it looks: hands on the car, the whole body behind them ----
const pushAt=(c,e)=>c.K.half>2.5?[1.12,c.K.half-.02]:e>0?[.9,c.K.half-.06]:[.8,c.K.half-.06],_pu=new THREE.Vector3();
function pushPose(m,s,c,dt){const p=s.pu,t=performance.now()/1000,k=m.puw,h=pushAt(c,p.e),v=Math.min(1,(s.v||0)/1);m.puo=lerp(m.puo||0,p.on?1:0,1-Math.exp(-dt*8));const o=m.puo*k,still=(1-ease(.1,.5,v))*o,tr=Math.sin(t*23)*.008*still;
  hideArms(m);m.hips.position.y-=(.05+.09*o)*k;m.hips.position.z-=(.02+.1*o)*k;m.up.rotation.x+=(.26+.5*o)*k+tr;m.up.rotation.z+=Math.sin(m.ph||0)*.05*o*v;m.head.rotation.x-=(.16+.28*o)*k-.16*Math.max(0,Math.sin(t*1.7))*still;
  for(const S of'RL'){m['L'+S].rotation.x-=.12*o;m['L'+S+'k'].rotation.x+=.26*o}
  m.LR.rotation.x+=.62*still;m.LRk.rotation.x-=.06*still;m.LL.rotation.x-=.34*still;m.LLk.rotation.x+=.42*still;
  for(const[S,d]of[['R',-.21],['L',.21]]){_pu.set(p.x+d*p.e,h[0],-p.e*h[1]);c.g.updateMatrixWorld(true);c.g.localToWorld(_pu);const q=handSees(m,_pu.x,_pu.y,_pu.z);q.z-=.07;q.y-=.05;withArm(m,S,k,()=>{hand(m,S,q);m[S+'h'].rotation.set(-1.15+.2*o,0,0)})}
  m.overCar=true}
{const was=dress;dress=function(m,s,dt){const mate=s!==me&&mates.get(s.id)===s,c=s.pu&&cars[s.pu.c];if(m===SV.vm||s!==me&&!mate)return was(m,s,dt);
  if(c&&!s.st){if(mate){const P=pushSpot(c,s.pu.e,s.pu.x);s.x=s.tx=P.x;s.z=s.tz=P.z;s.face=s.tf=P.face}m.pus=s.pu;m.puc=c}m.puw=clamp((m.puw||0)+(c&&!s.st?dt*4:-dt*5),0,1);
  onTop(m,()=>{if(m.puw>0&&m.pus&&!s.st&&!(s.car>=0))pushPose(m,{pu:m.pus,v:s.v},m.puc,dt);yieldPose(m,s,dt)});m.over.pl=1;was(m,s,dt);if(m.over?.pl)m.over=null}}
setTimeout(()=>Object.assign(GF,{pushStart,pushStop,pushSum,pushNeed,pushSpot,keys}),0);
