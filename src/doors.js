// ---------- the doors of houses: shut, locked, kicked in, forced, broken down ----------
// Every home's front and back door is one of home.ops. The one you live in works as before (home.js); all the others have a state here, o.ds:
// 0 shut, 1 shut and locked, 2 open, 3 open with a broken lock (can't be shut), 4 broken down. The host decides, everybody sees it, and it is saved.
// For others: doorsOf(home), doorSt(o), doorSet(o, state, by), doorMend(o), doorOn.push((o, how, by) => ...), and o.keep = person => may they open it
const DRS=[],DHP=60,doorOn=[],doorMov=new Set(),KICKN=.9;let doorNear=[],doorNT=0,doorWT=0,forceT=0,forceD=null;
const doorsOf=h=>h?h.ops.filter(o=>o.k==='d'):[],doorSt=o=>o.h===hm.h?o.hp<=0?4:o.open?2:0:o.ds;
for(const h of homes){const[f,...L]=doorsOf(h),a=hash(h.x*1.31+3,h.z*.77),b=hash(h.z*1.7,h.x*.91+5);for(const o of[f,...L])if(o){o.td=DRS.push(o);o.d0=o===f?a<.25?1:a<.42?0:2:a<.42?b<.14?1:b<.5?0:2:b<.25?0:2;o.ds=2}}
// a leaf that would stand in something when open is not opened that far
{const hits=o=>[1,-1].some(g=>{const a=o.ang+.2,c=Math.cos(a),s=Math.sin(a),hg=-g*(o.w/2-.04),dx=o.ax*g*c-o.nx*s,dz=o.az*g*c-o.nz*s;return[.35,.6,.9].some(t=>{const x=o.x+o.ax*hg+dx*t,z=o.z+o.az*hg+dz*t,q={x,z};push(q,.02,.3);return Math.hypot(q.x-x,q.z-z)>.01})});
  for(const o of DRS)for(let i=0;i<7&&hits(o);i++){o.ang-=.1;o.a=o.ang}}
// where somebody is from a door: n out of the house, a along it
const doorRel=(o,x,z)=>({n:(x-o.x)*o.nx+(z-o.z)*o.nz,a:(x-o.x)*o.ax+(z-o.z)*o.az}),doorShut=o=>o.h===hm.h?shut(o):o.ds<2;
function doorPut(o,s,now){o.ds=s;if(o.h===hm.h)return;o.bz=s===3?.035:0;const open=s===2||s===3;setOp(o,s===4?0:DHP,open);if(now){o.a=open?o.ang+.2:0;o.burst=0;drawOp(o)}else doorMov.add(o);doorNT=0}
function doorReset(str){doorMov.clear();for(const o of DRS){o.kn=0;o.keep=null;const c=str?+str[o.td-1]:NaN;doorPut(o,c>=0&&c<5?c:o.d0,true)}}
const doorSync=s=>{for(let i=0;i<s.length;i++){const o=DRS[i],c=+s[i];if(o.h!==hm.h&&o.ds!==c)doorPut(o,c,true)}};      // comes with the list of things on the ground, so whoever joins late is right too
const doorPack=()=>DRS.map(o=>o.h===hm.h?2:o.ds).join(''),okDoors=s=>typeof s==='string'&&s.length===DRS.length&&/^[0-4]+$/.test(s)?s:'';
// a house that stops being the home keeps its doors, standing open. One that becomes it has whole ones
{const was=setHome;setHome=function(i){const old=hm.h,h=homes[i];if(h&&h!==old)for(const o of doorsOf(h)){o.bz=0;o.burst=0;o.hp=o.ds===4?0:DOORHP}was(i);if(old&&old!==hm.h)for(const o of doorsOf(old))doorPut(o,2,true)}}
// ---- what happened to one, on every PC
function doorSee(e){const o=DRS[e.i];if(!o)return;const h=e.h,x=o.x,z=o.z;
  if(e.s!==undefined&&o.h!==hm.h)doorPut(o,clamp(F(e.s)|0,0,4));
  if(h==='open'||h==='shut')doorSnd(o);else if(h==='try'){sfx('dry',x,1.1,z);o.jt=.16;doorMov.add(o)}
  else if(h==='kick'||h==='bash'){OPSND(o,h==='kick'?'thunk':'bash');o.jt=h==='kick'?.42:.25;doorMov.add(o);chips(o,h==='kick'?6:3)}
  else if(h==='down'){OPSND(o,'broke');chips(o,14)}
  else if(h==='pry'){doorSnd(o);sfx('snap',x,1.1,z)}
  else if(h==='burst'){o.burst=1;o.av=15;doorMov.add(o);sfx('snap',x,1.1,z,{e:1});OPSND(o,'broke');chips(o,9);
    for(let i=0;i<10;i++)bit(x+o.nx*.06,1.05+rand(-.08,.08),z+o.nz*.06,-o.nx*rand(.5,3)+rand(-1,1),rand(.3,2.4),-o.nz*rand(.5,3)+rand(-1,1),rand(.015,.045),rand(.4,.8),i%3?cWood:lin('#9a9ea0'));
    for(const s of[-1,1])puff(x+o.ax*s*.6,.25,z+o.az*s*.6,3);
    if(!me.st&&!me.safe&&me.car<0){const r=doorRel(o,me.x,me.z);if(r.n<.1&&r.n>-1.15&&Math.abs(r.a)<o.w/2+.1&&Math.abs(me.y)<1.5){me.vx-=o.nx*5;me.vz-=o.nz*5;hurtBy(5,{x:o.x+o.nx,z:o.z+o.nz},5)}}}}
const doorTell=(o,h,by,s)=>{const e={k:'drs',i:o.td-1,h};if(s!==undefined)e.s=s;net.event(e);doorSee(e);for(const f of doorOn)f(o,h,by)};
function doorSet(o,s,by){if(!net.host||!o||o.h===hm.h||o.ds===s)return o?.ds===s;if(s<2){if(o.ds>2)return false;if(o.ds===2&&doorBlocked(o))return false}o.kn=0;doorTell(o,s<2?o.ds<2?'try':'shut':s===4?'down':'open',by,s);return true}
function doorMend(o){if(net.host&&o&&o.h!==hm.h&&o.ds>2){o.ds=2;doorTell(o,'open',0,2)}}
const doorBlocked=o=>[...everyone().filter(p=>p.st<2),...[...zeds.values()].filter(z=>z.st!==3)].some(p=>{const r=doorRel(o,p.x,p.z);return Math.abs(r.n)<.42&&Math.abs(r.a)<o.w/2+.1&&Math.abs(p.y||0)<2});
// ---- what the host does when a door is asked for
function hostDoor(e,from){const o=DRS[e.i],P=from===undefined?null:everyone().find(p=>p.id===from);if(!net.host||!o)return;if(P&&(P.st||Math.hypot(P.x-o.x,P.z-o.z)>3.4))return;const in_=P&&doorRel(o,P.x,P.z).n<0;
  if(e.a==='kick'){doorKicked(o,from,e.r?1:0);return}if(o.h===hm.h)return;
  if(e.a==='pry'){if(o.ds===1){o.kn=0;doorTell(o,'pry',from,e.q?2:3)}return}
  if(o.ds===0||o.ds===1&&in_)doorSet(o,2,from);else if(o.ds===1){doorTell(o,'try',from);tell('It is locked',from)}else if(o.ds===2&&!doorSet(o,0,from))tell('Something is in the doorway',from)}
// a locked one takes one to three kicks, one that is only shut flies open at once
function doorKicked(o,by,run){if(!doorShut(o))return;noise(o.x,o.z,27,by);const own_=o.h===hm.h,lock=own_?boardsOf(o)>0:o.ds===1;o.kn=(o.kn||0)+1+(run?1:0);
  if(own_&&lock||lock&&o.kn<1+(hash(o.x,o.z*3)*3|0)){doorTell(o,'kick',by);return}
  o.kn=0;if(own_){setOp(o,o.hp,true);hm.ver++;homeT=0}doorTell(o,'burst',by,own_?undefined:lock?3:2);
  // whoever stands behind it gets it in the face
  const a=Math.atan2(-o.nx,-o.nz);for(const z of zeds.values()){if(z.st===3||rides(z)||z.t===OX||isDown(z)||Math.abs(z.y)>1.5)continue;const r=doorRel(o,z.x,z.z);if(r.n<.15&&r.n>-1.35&&Math.abs(r.a)<o.w/2+.15)shoved(z,a,1,1,by,1.1)}}
// the dead hammer on it until it gives way
{const was=opHit;opHit=function(o,d){if(!o.td||o.h===hm.h)return was(o,d);if(!doorShut(o))return;o.hp-=d;if(o.hp>0)doorTell(o,'bash',0);else doorTell(o,'down',0,4)}}
{const was=barrier;barrier=function(z,mx,mz){for(const o of doorNear){if(!doorShut(o)||o.h===hm.h)continue;const r=doorRel(o,z.x,z.z);if(Math.abs(r.n)<.85&&Math.abs(r.a)<o.w/2+.55&&z.y<1.5&&(mx*o.nx+mz*o.nz)*Math.sign(r.n)<-.3)return o}return hm.h?was(z,mx,mz):null}}
// living people open doors by themselves, and kick in the locked ones
function doorFolk(dt){if((doorWT-=dt)>0)return;doorWT=.15;for(const z of zeds.values()){if(!TYPES[z.t].gun||z.st===3||rides(z)||isDown(z)||z.hu||z.y>1.5||z.dkT>g.t)continue;
    for(const o of doorNear){if(!doorShut(o)||o.h===hm.h)continue;const r=doorRel(o,z.x,z.z);if(Math.abs(r.n)>1||Math.abs(r.a)>o.w/2+.1||(Math.sin(z.yaw)*o.nx+Math.cos(z.yaw)*o.nz)*Math.sign(r.n)>-.45)continue;
      const k=o.keep?o.keep(z):null;if(k===false)continue;const own_=TYPES[z.t].own;z.dkT=g.t+1.3;
      if(o.ds===1&&r.n>0&&!k&&own_){gestW(z,'kickz');setTimeout(()=>{if(z.st!==3&&zeds.has(z.id)&&!isDown(z))doorKicked(o,z.id,0)},SHV.kickz.hit*1000)}else{if(own_)gestW(z,'door');doorSet(o,2,z.id)}break}}}
// ---- moving leaves
const handM=new THREE.InstancedMesh(unitBox,hmMat,nLeaf);handM.frustumCulled=false;handM.castShadow=true;{const c=lin('#8b8d8a');for(let i=0;i<nLeaf;i++)handM.setColorAt(i,c)}scene.add(handM);
{const was=drawOp;drawOp=function(o){was(o);if(o.k!=='d')return;handM.instanceMatrix.needsUpdate=true;const c=Math.cos(o.a),s=Math.sin(o.a);
  for(const k of[0,1]){if(o.hp<=0||o.ds===3&&o.h!==hm.h&&!k){hideI(handM,o.li+k);continue}const g=k?-1:1,hg=-g*(o.w/2-.04),dx=o.ax*g*c-o.nx*s,dz=o.az*g*c-o.nz*s,x=o.x+o.ax*hg+dx*.86-o.nx*.03,z=o.z+o.az*hg+dz*.86-o.nz*.03;putI(handM,o.li+k,x,1.06-(k?0:o.bz||0),z,.05,.17,.15,Math.atan2(-dz,dx),0)}}}
for(const o of DRS)drawOp(o);
simDoors=function(dt){if(hm.h)for(const o of hm.h.ops)if(o.k==='d'&&Math.abs(o.a-(o.open?o.ang+.2:0))>.005)doorMov.add(o);
  for(const o of doorMov){const w=o.open?o.ang+.2:0;
    if(o.burst){const top=o.ang+.3;o.a+=o.av*dt;o.av*=Math.exp(-1.1*dt);if(o.a>top){o.a=top;if(o.av>3)OPSND(o,'thud');o.av*=-.17}if(o.a<.5&&o.av<0)o.av*=-1;if(Math.abs(o.av)<.7)o.burst=0}
    else o.a+=clamp(w-o.a,-dt*5,dt*5);
    o.jt=Math.max(0,(o.jt||0)-dt);const a=o.a;if(o.jt>0&&!o.open)o.a=Math.abs(Math.sin(o.jt*34))*.13*o.jt;drawOp(o);o.a=a;if(!o.burst&&!o.jt&&Math.abs(w-a)<.005){o.a=w;doorMov.delete(o)}}
  if(net.host&&mode!=='menu'){if((doorNT-=dt)<0){doorNT=.5;const pl=everyone();doorNear=DRS.filter(o=>doorShut(o)&&pl.some(p=>Math.abs(p.x-o.x)<100&&Math.abs(p.z-o.z)<100))}doorFolk(dt)}};
// ---- my side: F opens, shuts and tries it, held with a crowbar or a screwdriver it forces it, V kicks it
const doorTool=()=>count('crowbar')&&!(me.have[SDRV]&&me.cr)?{t:2.8,pry:1}:me.have[SDRV]?{t:6,pick:1}:null,atDoor_=()=>near.use?.k==='tdoor'?DRS[near.use.g]:null;
const doorLocked=o=>o.ds===1&&doorRel(o,me.x,me.z).n>0;
{const was=nearHome;nearHome=function(){was();if(me.y>1.5)return;for(const o of DRS){if(Math.abs(o.x-me.x)>3||Math.abs(o.z-me.z)>3||o.h===hm.h||o.ds>2)continue;const r=doorRel(o,me.x,me.z),d=Math.hypot(r.n,Math.max(0,Math.abs(r.a)-o.w/2));if(d>(o.ds<2?1.4:.95)||o.ds===2&&Math.abs(r.n)<.3)continue;
    const use={k:'tdoor',g:o.td-1,d};act1('use','t'+o.td,d,{use},o.x,me.y+1.3,o.z);if(!near.use||d<near.use.d+.35)near.use=use}}}
{const was=useHome;useHome=function(){const o=atDoor_();if(!o)return was();if(doorLocked(o)&&doorTool())return;gesture('door');const e={k:'dor',i:o.td-1,a:'use'};net.host?hostDoor(e,net.id):net.event(e)}}
{const was=homeTip;homeTip=function(){const o=atDoor_();if(!o)return was();if(forceT)return(forceD.pry?'Forcing the door ':'Picking the lock ')+Math.round(forceT/forceD.t*100)+'%';if(o.ds===2)return'F: close the door';if(!doorLocked(o))return o.ds?'F: unlock the door':'F: open the door'+(doorRel(o,me.x,me.z).n>0?'. V: kick it in':'');
  const T=doorTool();return T?(T.pry?'Hold F to force the door. It is loud':'Hold F to pick the lock')+'. V: kick it in':'The door is locked. V: kick it in'}}
{const was=simHomeMe;simHomeMe=function(dt,on,a,b){was(dt,on,a,b);const o=atDoor_(),T=o&&doorLocked(o)&&!me.cv&&!me.st?doorTool():null;if(!T||!on('KeyF')){forceT=0;forceD=null;return}
  forceD={...T,o};forceT+=dt;const B={x:o.x,y:.6,z:o.z};me.face=Math.atan2(-o.nx,-o.nz);me.cr=T.pick?me.cr:0;T.pry?prying(B,dt):picking(B,dt);if(forceT<T.t)return;forceT=0;forceD=null;keys.delete('KeyF');lockGives(B);const e={k:'dor',i:o.td-1,a:'pry',q:T.pick?1:0};net.host?hostDoor(e,net.id):net.event(e)}}
{const was=lockPoint;lockPoint=function(b){const q=forceD;if(!q)return was(b);const o=q.o;return[o.x+o.nx*.05+o.ax*(q.pry?0:.12),1.05,o.z+o.nz*.05+o.az*(q.pry?0:.12),Math.atan2(o.nx,o.nz),q.pry?0:2,-1,clamp(forceT/q.t,0,1)].map(v=>Math.round(v*100)/100)}}
// the shut door I would kick: from outside, square to it
function doorAim(){if(me.y>1.5)return null;let b=null,bd=1.75;for(const o of DRS){if(Math.abs(o.x-me.x)>3||Math.abs(o.z-me.z)>3||!doorShut(o))continue;const r=doorRel(o,me.x,me.z);if(r.n>.1&&r.n<bd&&Math.abs(r.a)<o.w/2-.05&&-(Math.sin(me.yaw)*o.nx+Math.cos(me.yaw)*o.nz)>.72){bd=r.n;b=o}}return b}
function doorKick(){const o=doorAim();if(!o||!canShove())return!!o;return shove(o),true}
function doorHit(o,run){const e={k:'dor',i:o.td-1,a:'kick',r:run?1:0};if(!doorShut(o))return;camHit(0,.02,.01);sfx('thud',o.x,1,o.z);net.host?hostDoor(e,net.id):net.event(e)}
{const ev=net.on.event;net.on.event=(from,e)=>{if(e?.k==='dor'){if(mode!=='menu'&&net.host&&mates.has(from))hostDoor(e,from);return}if(e?.k==='drs'){if(!net.host&&mode!=='menu')doorSee(e);return}if(e?.k==='objs'&&!net.host&&mode!=='menu')doorSync(okDoors(e.dd));ev(from,e)}}
setTimeout(()=>Object.assign(GF,{doors:{DRS,doorsOf,doorSt,doorSet,doorMend,doorOn,hostDoor,doorPack,doorReset}}),0);
