// ---------- hunting: deer and rabbits. The host runs them, everyone else only draws where they are ----------
// kind: 0 deer, 1 stag, 2 rabbit, 3-6 a shot crow, pigeon, goose or hawk (wildlife.js). st: 0 grazing or still, 1 walking, 2 listening, 3 running, 4 dead.
// A dead one stays for a while. It is skinned the way a body is searched.
const animals=new Map(),carcasses=()=>[...animals.values()].filter(a=>a.st===4);
const AN=[{hp:70,walk:1,run:8.6,r:.45},{hp:90,walk:1,run:8.2,r:.5},{hp:4,walk:1.2,run:7.5,r:.18},...Array(4).fill({hp:1,walk:0,run:0,r:.2})];   // the last four are birds, which are only ever dead
const DEAD_T=240,DEER_MAX=7;let anid=1,herdT=2,calmT=0,senseT=0;

// ---- the models ----
function deerModel(stag){
  const g=new THREE.Group(),C=stag?'#7a5a3c':'#93714c',D=stag?'#5d432d':'#75593b',L='#c4ad88',W='#e6dfcc',part=f=>{const b=new Build();f(b);const m=new THREE.Mesh(b.geo(),MAT);m.castShadow=m.receiveShadow=true;return m};
  const body=new THREE.Group();g.add(body);g.body=body;
  body.add(part(b=>{b.bev(0,1,.05,.4,.44,.92,C);b.bev(0,1.03,.36,.43,.47,.38,C);b.bev(0,1.04,-.34,.42,.44,.34,C);b.bev(0,.81,.02,.3,.14,.74,L);b.bev(0,1.06,-.52,.28,.28,.06,W);b.bev(0,1.23,.02,.2,.05,.7,D)}));
  const neck=g.neck=new THREE.Group();neck.position.set(0,1.1,.46);body.add(neck);
  neck.add(part(b=>{b.loft([[-.08,.13,.16,0],[.18,.1,.12,.1],[.42,.075,.09,.24]],C,8)}));
  const head=g.head=new THREE.Group();head.position.set(0,.45,.26);neck.add(head);
  head.add(part(b=>{b.bev(0,.05,.04,.17,.17,.22,C);b.bev(0,.01,.19,.11,.11,.16,C);b.bev(0,-.035,.2,.09,.04,.14,L);b.box(0,.03,.28,.06,.05,.03,'#1c1712');for(const s of[-1,1]){b.box(s*.088,.08,.08,.012,.032,.035,'#120f0c')}
    if(stag)for(const s of[-1,1]){const A='#c9b995';b.box(s*.08,.22,-.02,.035,.22,.035,A,0,0,-s*.35);b.box(s*.15,.36,-.04,.03,.2,.03,A,0,-.35,-s*.55);b.box(s*.17,.33,.05,.025,.15,.025,A,0,.9,-s*.2);b.box(s*.24,.47,-.02,.022,.16,.022,A,0,.25,-s*.1);b.box(s*.19,.48,-.11,.022,.15,.022,A,0,-.8,-s*.5)}}));
  g.ears=[-1,1].map(s=>{const e=part(b=>{b.bev(0,.08,0,.07,.16,.03,D);b.box(0,.08,.017,.04,.11,.004,'#c49a8a')});e.position.set(s*.08,.12,-.02);e.rotation.z=-s*.55;head.add(e);return e});
  g.tail=part(b=>{b.bev(0,-.07,-.02,.1,.18,.07,C);b.bev(0,-.08,-.05,.07,.14,.03,W)});g.tail.position.set(0,1.18,-.53);body.add(g.tail);
  g.legs=[[.14,.36,1],[-.14,.36,1],[.14,-.36,0],[-.14,-.36,0]].map(([x,z,front])=>{const hip=new THREE.Group(),knee=new THREE.Group();hip.position.set(x,.92,z);knee.position.set(0,-.42,0);
    hip.add(part(b=>b.loft([[-.44,.042,.05,0],[-.2,.06,.085,front?0:-.02],[.06,.085,.12,0]],C,7)));knee.add(part(b=>{b.loft([[-.46,.03,.034,.01],[0,.042,.046,0]],D,6);b.box(0,-.475,.02,.075,.07,.1,'#26201a')}));
    hip.add(knee);hip.knee=knee;hip.front=front;body.add(hip);return hip});
  return g}
function rabbitModel(){const g=new THREE.Group(),m=p=>{const b=new Build();p(b);const q=new THREE.Mesh(b.geo(),MAT);q.castShadow=true;return q};
  g.add(m(b=>{b.bev(0,.17,-.02,.2,.2,.32,'#9a8468');b.bev(0,.2,-.09,.22,.2,.18,'#9a8468');b.bev(0,.3,.16,.14,.14,.16,'#a8937a');b.ball(0,.22,-.2,.062,'#e8e4d8');for(const s of[-1,1]){b.box(s*.075,.32,.2,.012,.025,.025,'#15130f');b.bev(s*.075,.04,-.04,.06,.07,.2,'#8a745a');b.bev(s*.05,.05,.13,.05,.1,.07,'#8a745a')}b.box(0,.29,.245,.03,.022,.012,'#6a4a40')}));
  g.inner=new THREE.Group();for(const q of[...g.children])g.inner.add(q);g.add(g.inner);g.ears=[-1,1].map(s=>{const e=m(b=>{b.bev(0,.09,0,.045,.18,.025,'#9a8468');b.box(0,.09,.014,.022,.13,.004,'#c49a8a')});e.position.set(s*.04,.35,.12);e.rotation.z=-s*.14;g.inner.add(e);return e});g.inner.scale.setScalar(1.35);return g}
const animalModel=k=>{if(k>2){const B=birdModel(BKIND[k-3],k===5?1.5:k===6?1.8:1.15);B.dead=true;return B}return k===2?rabbitModel():deerModel(k===1)};
function dropAnimal(id){const a=animals.get(id);if(!a)return;if(a.m){if(a.m.dead)allBirds.splice(allBirds.indexOf(a.m),1);scene.remove(a.m);a.m.traverse(o=>o.geometry?.dispose())}animals.delete(id)}
function clearAnimals(){for(const id of[...animals.keys()])dropAnimal(id);herdT=2;calmT=0;for(const h of burrows)h.gone=undefined}
const newAnimal=(id,k,x,z,yaw)=>{const a={id,k,x,z,y:height(x,z),yaw,st:0,v:0,hp:AN[k].hp,t:rand(1,5),m:null,ph:Math.random()*6,dt:0,flee:0,alert:0,fx:0,fz:0};animals.set(id,a);return a};

// ---- where they may be ----
const wildOk=(x,z,r=.5)=>Math.abs(x)<LIM-3&&Math.abs(z)<LIM-3&&inFree(x,z)&&lakeD(x,z)>.6&&!inHome(x,z,1)&&!inPost(x,z,2)&&(()=>{const p={x,z};push(p,r,height(x,z));return Math.hypot(p.x-x,p.z-z)<.02})();
const deerGround=(x,z)=>Math.abs(x)<LIM-14&&Math.abs(z)<LIM-14&&wildOk(x,z,1)&&lakeD(x,z)>4&&padD(x,z)>14&&dirtAt(x,z)<.45&&!dangerAt(x,z)&&!inPost(x,z,25)&&!(q=>q&&q.d<q.hw+7)(roadAt(x,z));
function spawnDeer(pl){
  const p=pl[Math.random()*pl.length|0];
  for(let i=0;i<30;i++){const a=rand(0,6.283),d=rand(55,105),x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;
    if(!deerGround(x,z)||pl.some(q=>Math.hypot(q.x-x,q.z-z)<50))continue;
    const n=Math.random()<.4?2:1;for(let k=0;k<n;k++){const X=x+k*2.5,Z=z+k*1.5;if(k&&!deerGround(X,Z))break;newAnimal(anid++,Math.random()<(k?.15:.4)?1:0,X,Z,rand(0,6.28))}return true}
  return false}
// rabbits: a handful of burrows out in the open, and only now and then is one at home
const burrows=[],SLOT=90;          // SLOT: seconds of game time (about four and a half game hours) that a burrow is decided for
const burrowsReady=()=>{if(burrows.length)return;const L=[...around.spots].sort((a,b)=>dirtAt(b[0],b[1])-dirtAt(a[0],a[1]));for(let i=0;i<L.length&&burrows.length<180;i+=3)if(Math.max(Math.abs(L[i][0]),Math.abs(L[i][1]))>85)burrows.push({x:L[i][0],z:L[i][1],n:burrows.length})};
const atHome=(n,slot)=>hash(n*13.7+slot*.31,slot*7.1+n)<.09;

// ---- the host thinks for them ----
// something loud: guns, horns, engines
function spook(x,z,r){if(!net.host||r<20)return;for(const a of animals.values())if(a.st!==4&&Math.hypot(a.x-x,a.z-z)<r*(a.k===2?.6:1.2))startle(a,x,z,rand(6,10))}
function startle(a,x,z,t){a.fx=x;a.fz=z;a.flee=Math.max(a.flee,t);if(a.st!==3){a.st=3;a.t=0}}
function hitAnimal(id,d,kx,kz){const a=animals.get(id);if(!a||a.st===4)return;a.hp-=d;startle(a,a.x-kx*4,a.z-kz*4,14);
  if(a.hp<=0){a.st=4;a.v=0;a.dt=0;calmT=a.k===2?calmT:rand(60,110);if(a.k===2&&a.burrow){a.burrow.gone=a.slot}}}
// how close someone can come before this one takes notice
function notice(a,p){return p.car>=0?noticeR(a,p):noticeR(a,p)*quietK(p)}
function noticeR(a,p){const v=p.v||0;let r=p.car>=0?(v>1?50:18):v>5?34:v>1.2?(p.cr?9:23):p.cr?6:14;
  if(a.k===2)return p.car>=0?20:v>5?15:p.cr?6:11;
  const dx=p.x-a.x,dz=p.z-a.z,d=Math.hypot(dx,dz)||1;if((dx*Math.sin(a.yaw)+dz*Math.cos(a.yaw))/d<-.25)r*=.65;return r}          // it sees less behind it
function sense(a,pl){
  let from=null,best=1;for(const p of pl){if(p.st||p.safe)continue;const d=Math.hypot(p.x-a.x,p.z-a.z),r=notice(a,p);if(d/r<best&&(d<8||ray(a.x,a.y+1.3,a.z,(p.x-a.x)/d,(p.y-a.y)/d,(p.z-a.z)/d,d,false)>=d-1.2)){best=d/r;from=p}}
  if(!from)for(const z of zeds.values())if(z.st!==3&&Math.hypot(z.x-a.x,z.z-a.z)<(a.k===2?5:9)){from=z;best=.6;break}
  if(a.st===3){if(from){a.fx=from.x;a.fz=from.z;a.flee=Math.max(a.flee,4)}return}
  if(!from){a.alert=Math.max(0,a.alert-.3);if(a.st===2&&!a.alert){a.st=0;a.t=rand(1,3)}return}
  a.alert+=.25;a.fx=from.x;a.fz=from.z;if(a.k===2||best<.55||a.alert>(best<.8?.6:1.4))startle(a,from.x,from.z,rand(5,8));else{a.st=2;a.v=0}}
const TURNS=[0,.55,-.55,1.15,-1.15,1.9,-1.9,3.14];
// a way out that is not into a wall, the lake or somebody's house
function pickWay(a,want,far){for(const o of TURNS){const w=want+o,s=Math.sin(w),c=Math.cos(w);if([.9,far*.55,far].every(d=>wildOk(a.x+s*d,a.z+c*d,.4)))return w}return null}
function moveAnimal(a,dt){
  const T=AN[a.k];let speed=0;
  if(a.st===3){a.flee-=dt;speed=T.run*(a.hp<T.hp?.72:1);if((a.think=(a.think||0)-dt)<0){a.think=.28;const away=Math.atan2(a.x-a.fx,a.z-a.fz)+(a.k===2?Math.sin(a.ph+=1.7)*.8:0),w=pickWay(a,away,a.k===2?3:5);if(w!==null)a.want=w;else a.want=a.yaw+3.14}
    if(a.flee<=0){a.st=0;a.t=rand(2,5);a.alert=0}}
  else if(a.st===2)a.want=Math.atan2(a.fx-a.x,a.fz-a.z);          // look at whatever it heard
  else{a.t-=dt;if(a.t<0){a.st=a.st===1||Math.random()<.5?0:1;a.t=a.st?rand(1.5,a.k===2?2.5:6):rand(3,9);
        if(a.st){const home=a.burrow&&Math.hypot(a.x-a.burrow.x,a.z-a.burrow.z)>4,w=pickWay(a,home?Math.atan2(a.burrow.x-a.x,a.burrow.z-a.z):a.yaw+rand(-1.6,1.6),3);if(w===null)a.st=0;else a.want=w}}
    if(a.st===1){speed=T.walk;if(!wildOk(a.x+Math.sin(a.yaw)*1.1,a.z+Math.cos(a.yaw)*1.1,.35)){a.st=0;a.t=rand(.5,2)}}}
  if(a.want!==undefined)a.yaw+=clamp(wrap(a.want-a.yaw),-dt*(a.st===3?9:2.4),dt*(a.st===3?9:2.4));
  a.v=a.st===0||a.st===2?0:speed;if(!a.v)return;
  const p={x:a.x+Math.sin(a.yaw)*a.v*dt,z:a.z+Math.cos(a.yaw)*a.v*dt};push(p,T.r,height(p.x,p.z));
  if(a.k<2){const f={x:p.x+Math.sin(a.yaw)*.75,z:p.z+Math.cos(a.yaw)*.75},f0={...f};push(f,.24,height(f.x,f.z));p.x+=f.x-f0.x;p.z+=f.z-f0.z}          // the head does not go through walls
  if(lakeD(p.x,p.z)<.3){a.think=0;return}a.x=p.x;a.z=p.z;a.y=height(a.x,a.z)}
function simAnimals(dt){
  if(!net.host)return;burrowsReady();const pl=everyone(),near=(a,r)=>pl.some(p=>Math.hypot(p.x-a.x,p.z-a.z)<r);
  calmT=Math.max(0,calmT-dt);
  if((herdT-=dt)<0){herdT=6;const live=[...animals.values()].filter(a=>a.k<2&&a.st!==4),groups=[];for(const p of pl)if(!groups.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<150))groups.push(p);
    if(!calmT&&live.length<DEER_MAX&&groups.some(q=>live.filter(a=>Math.hypot(a.x-q.x,a.z-q.z)<150).length<3))spawnDeer(pl)}
  const slot=Math.floor(g.t/SLOT);
  for(const h of burrows){if(h.here||h.gone===slot||!atHome(h.n,slot))continue;if(!near(h,75)||near(h,18))continue;const a=newAnimal(anid++,2,h.x,h.z,hash(h.n,slot)*6);a.burrow=h;a.slot=slot;h.here=a.id}
  for(const h of burrows)if(h.here&&!animals.has(h.here))h.here=0;
  const think=(senseT-=dt)<0;if(think)senseT=.25;
  for(const a of[...animals.values()]){
    if(a.st===4){a.dt+=dt;if(a.dt>DEAD_T)dropAnimal(a.id);continue}
    if(!near(a,175)){dropAnimal(a.id);continue}
    if(a.k===2&&a.slot!==slot&&!near(a,40)){dropAnimal(a.id);continue}
    if(think)sense(a,pl);moveAnimal(a,dt);
    for(const c of cars){const v=Math.hypot(c.vx||0,c.vz||0),s=Math.sin(c.yaw),k=Math.cos(c.yaw),dx=a.x-c.x,dz=a.z-c.z,along=dx*s+dz*k,side=dx*k-dz*s;if(Math.abs(along)>c.K.half+.6||Math.abs(side)>1.5)continue;
      if(v>5){hitAnimal(a.id,200,(c.vx||0)/v,(c.vz||0)/v)}else{const q=side<0?-1:1,o=1.5-Math.abs(side);a.x+=k*q*o;a.z-=s*q*o}}}
}
const packAnimals=()=>[...animals.values()].map(a=>[a.id,a.k,Math.round(a.x*10),Math.round(a.z*10),Math.round(a.yaw*10),a.st,Math.round(a.v*10),...(a.k>2?[a.bid,Math.round(a.sx*10),Math.round(a.sz*10),Math.round(a.alt*10),Math.round(a.dt*10)]:[])]);
function takeAnimals(L){if(!Array.isArray(L))return;const got=new Set();
  for(const r of L.slice(0,80)){const id=r[0],k=clamp(r[1]|0,0,6),x=F(r[2])/10,z=F(r[3])/10,yaw=F(r[4])/10;got.add(id);let a=animals.get(id);if(!a){a=newAnimal(id,k,x,z,yaw);if(r[5]===4)a.dt=9}a.tx=x;a.tz=z;a.tyaw=yaw;a.st=clamp(r[5]|0,0,4);a.v=F(r[6])/10;if(k>2){a.bid=F(r[7]);a.sx=F(r[8])/10;a.sz=F(r[9])/10;a.alt=clamp(F(r[10])/10,0,60);if(a.dt2===undefined)a.dt=F(r[11])/10;a.x=x;a.z=z;a.yaw=yaw}}
  for(const id of[...animals.keys()])if(!got.has(id))dropAnimal(id)}

// ---- hitting them ----
// the parts a bullet can find: [forward, up, radius, head]
const HITS=a=>a.k===2?[[0,.24,.24]]:[[.3,1.02,.34],[-.28,1.02,.32],[0,1,.34],[.6,1.3,.17],...(a.st===3||a.st===2?[[.82,1.72,.17,1]]:[[.92,a.v?1.4:.55,.18,1]])];
function animalRay(o,d,max){let best=null,bt=max;for(const a of animals.values()){if(a.st===4)continue;const s=Math.sin(a.yaw),c=Math.cos(a.yaw);
    for(const[f,h,r,head]of HITS(a)){const x=a.x+s*f-o.x,y=a.y+h-o.y,z=a.z+c*f-o.z,tc=x*d.x+y*d.y+z*d.z,q=x*x+y*y+z*z-tc*tc;if(tc>0&&q<r*r&&tc-r<bt){bt=Math.max(0,tc-r);best={a,t:bt,head:!!head}}}}return best}
function hurtAnimal(a,d,dx,dz){const e={k:'ahit',i:a.id,d:Math.round(d),x:r1(dx),z:r1(dz)};net.host?hitAnimal(a.id,e.d,dx,dz):net.event(e);learn(WEP[me.w].melee?1:0,.6);markT=.15;markH=false;sfx('mark');sfx('flesh',a.x,a.y+1,a.z)}
// a swing of the axe, knife or bat. Returns true if it landed on an animal
function animalSwing(W,s,c){let best=null,bd=W.range+.4;for(const a of animals.values()){if(a.st===4)continue;for(const f of a.k===2?[0]:[-.3,.3,.8]){const dx=a.x+Math.sin(a.yaw)*f-me.x,dz=a.z+Math.cos(a.yaw)*f-me.z,d=Math.hypot(dx,dz)||.1;if(d<bd&&(dx*s+dz*c)/d>.5&&Math.abs(a.y-me.y)<1.6){bd=d;best=a}}}
  if(!best)return false;hurtAnimal(best,W.d*(1+level(1)*.05),s,c);blood(best.x,best.y+(best.k===2?.25:.9),best.z,7);return true}

// ---- skinning: there is one lot of meat on it, for everyone ----
function carcassLoot(a,kn,more){const was=a.loot;cutUp(a,kn);if(!was&&more)a.loot[0].n++;return a.loot}
function cutUp(a,kn){if(!a.loot&&a.k>2){a.loot=[{k:'fowl',n:a.k===5?2:1}];if(a.arrow&&Math.random()<.65)a.loot.push({k:'arrow',n:1})}if(!a.loot){const knife=kn?1:0;a.loot=a.k===2?[{k:'rabbitm',n:1}]:[{k:'venison',n:(a.k===1?3:2)+knife}];if(a.k<2&&Math.random()<.5)a.loot.push({k:'cloth',n:1})}return a.loot}
const carcassDist=a=>{if(a.k>=2)return Math.hypot(a.x-me.x,a.z-me.z);let d=1e9;const s=a.side||1,c=Math.cos(a.yaw),n=Math.sin(a.yaw);for(const o of[0,.75])for(const f of[-.4,.2,.7])d=Math.min(d,Math.hypot(a.x-c*s*o+n*f-me.x,a.z+n*s*o+c*f-me.z));return d};

// ---- drawing ----
function animalView(dt){
  const seen=Math.min(160,scene.fog.far);
  for(const a of animals.values()){
    if(!net.host&&a.tx!==undefined){const k=1-Math.exp(-dt*11);if(Math.hypot(a.tx-a.x,a.tz-a.z)>8){a.x=a.tx;a.z=a.tz}a.x=lerp(a.x,a.tx,k);a.z=lerp(a.z,a.tz,k);a.yaw+=wrap(a.tyaw-a.yaw)*Math.min(1,dt*10);a.y=height(a.x,a.z)}
    if(!a.m){a.m=animalModel(a.k);scene.add(a.m);if(a.st===4)a.fall=1}
    if(a.k>2){deadBird(a,dt);continue}
    const m=a.m,d=Math.hypot(a.x-cam.position.x,a.z-cam.position.z);m.visible=d<(a.k===2?90:seen);if(!m.visible)continue;
    const dead=a.st===4;
    // which side it falls to: the one with more room
    if(dead&&!a.side){const clear=s=>wildOk(a.x-Math.cos(a.yaw)*s*1.1,a.z+Math.sin(a.yaw)*s*1.1,.3);a.side=clear(a.id%2?1:-1)?(a.id%2?1:-1):(a.id%2?-1:1)}
    if(dead&&!a.fallen){a.fall=Math.min(1,(a.fall||0)+dt*2.4);if(a.fall===1){a.fallen=1;if(d<40)sfx('thud',a.x,a.y+.3,a.z)}}
    const F_=dead?smooth(a.fall||0):0,run=a.v>3,moving=a.v>.15;a.ph+=dt*(run?13:moving?5.5:0);
    if(a.k===2){const beat=moving&&!dead?Math.abs(Math.sin(a.ph*.9)):0;m.position.set(a.x,a.y+beat*(run?.22:.08)+F_*.1,a.z);m.rotation.set(beat?-.25*Math.cos(a.ph*1.8):0,a.yaw,F_*1.5*(a.side||1),'YXZ');
      for(const[i,e]of m.ears.entries())e.rotation.x=run||dead?-1.1:Math.sin(g.t*3+a.id+i*2)>.93?-.35:0;continue}
    const bob=run&&!dead?Math.abs(Math.sin(a.ph*.5))*.17:moving?Math.abs(Math.sin(a.ph))*.025:0;
    m.position.set(a.x,a.y+bob+F_*.24,a.z);m.rotation.set(0,a.yaw,F_*1.53*(a.side||1),'YXZ');
    m.body.rotation.x=run&&!dead?Math.sin(a.ph*.5+1)*.1:0;
    m.legs.forEach((leg,i)=>{let x=0,k=0;
      if(dead){x=(leg.front?-.45:.45)+(i%2?.2:-.1);k=.35}
      else if(run){const p=a.ph*.5+(leg.front?0:2.2)+(i%2?.25:0);x=Math.sin(p)*.75;k=Math.max(0,Math.cos(p))*1.1*(leg.front?1:-.7)}
      else if(moving){const p=a.ph+[0,Math.PI,Math.PI*1.5,Math.PI*.5][i];x=Math.sin(p)*.34;k=Math.max(0,-Math.cos(p))*.6*(leg.front?1:-.8)}
      leg.rotation.x=lerp(leg.rotation.x,x,dead?F_:Math.min(1,dt*14));leg.knee.rotation.x=lerp(leg.knee.rotation.x,k,dead?F_:Math.min(1,dt*14))});
    const graze=a.st===0&&Math.sin(g.t*.43+a.id*2.3)>-.35,nk=dead?.5:graze?1.95:a.st===2?-.2:run?.75:.1;
    m.neck.rotation.x=lerp(m.neck.rotation.x,nk,Math.min(1,dt*4));m.head.rotation.x=lerp(m.head.rotation.x,graze?-.75+Math.sin(g.t*9+a.id)*.06:run?-.5:0,Math.min(1,dt*5));
    m.head.rotation.y=graze||dead||run?0:Math.sin(g.t*.7+a.id)*(a.st===2?0:.45);
    for(const[i,e]of m.ears.entries())e.rotation.x=a.st===2?.35:run?-.8:Math.sin(g.t*2.3+a.id*3+i*2)>.94?-.5:0;
    m.tail.rotation.x=run?-2.2:Math.sin(g.t*5+a.id)>.9?-.5:0;
  }
}
