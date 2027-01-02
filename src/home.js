// ---------- the group's home: one house with doors, boards, storage, a bed and a workbench. The host decides, everyone sees it ----------
const BOARD=60,DOORHP=120,OPMAX=o=>o.k==='d'?DOORHP+3*BOARD:3*BOARD;            // strength of one board, of a bare door, and the most an opening can take
const hm={i:-1,h:null,items:[],cap:24,next:3,left:0,ver:0,job:null,offers:[],done:0,drop:0};                       // i: which house, next: the day of the next horde, left: horde zombies still to beat
let wd={id:'',n:'',ti:'',old:null,df:null},homeT=0,homeAt=0;
const inHome=(x,z,m=0)=>inBunk(x,z,m)||!!hm.h&&(Math.abs(x-hm.h.x)<hm.h.w/2+m&&Math.abs(z-hm.h.z)<hm.h.d/2+m||inWing(hm.h,x,z,m));
const boardsOf=o=>clamp(Math.ceil((o.hp-(o.k==='d'?DOORHP:0))/BOARD),0,3);
let nBoard=0,nLeaf=0;
for(const h of homes){for(const o of h.ops){o.h=h;o.x=o.hor?o.c:o.f;o.z=o.hor?o.f:o.c;o.nx=o.hor?0:o.sg;o.nz=o.hor?o.sg:0;o.ax=o.hor?1:0;o.az=o.hor?0:1;o.bi=nBoard;nBoard+=o.k==='d'?6:3;
    if(o.k==='d'){o.li=nLeaf;nLeaf+=2;o.sol={x0:o.x-(o.hor?o.w/2:.08),x1:o.x+(o.hor?o.w/2:.08),z0:o.z-(o.hor?.08:o.w/2),z1:o.z+(o.hor?.08:o.w/2),y0:0,y1:2.3,off:true};solid(o.sol)}}
  // the chest stands against a wall, away from doors, windows and furniture
  let best=null,bs=1e9;const test={};for(const r of[h,...(h.wings||[]).map(([x0,x1,z0,z1])=>({x:(x0+x1)/2,z:(z0+z1)/2,w:x1-x0,d:z1-z0}))])for(const[nx,nz]of[[0,1],[0,-1],[1,0],[-1,0]])for(let a=-5;a<=5;a+=.5){const hw=nx?r.d/2:r.w/2;if(Math.abs(a)>hw-.9)continue;const x=r.x+(nx?nx*(r.w/2-.56):a),z=r.z+(nz?nz*(r.d/2-.56):a);
    const sx=nx?r.x+nx*(r.w/2-.95):x,sz=nz?r.z+nz*(r.d/2-.95):z;test.x=sx;test.z=sz;push(test,.66,0);if(Math.hypot(test.x-sx,test.z-sz)>.01||walled(x,z,sx,sz))continue;let s=Math.hypot(x-h.bed.x,z-h.bed.z)*.2+(r===h?0:16);
    const dw=dwellings.find(q=>q.home===h);{const r=dw.rooms.find(q=>q.k==='living'||q.k==='waiting')?.r;if(r&&(sx<r[0]||sx>r[1]||sz<r[2]||sz>r[3]))s+=10}for(const o of dw.doors)if(Math.hypot(o.x-x,o.z-z)<o.w/2+1.1)s+=30;for(const o of h.ops){const d=Math.hypot(o.x-x,o.z-z);if(d<o.w/2+(o.k==='d'?1.1:.7))s+=20;if(o.k==='d'&&d<1.8)s+=20}if(s<bs){bs=s;best={x,z,ry:Math.atan2(-nx,-nz),hw:nx?.3:.53,hd:nx?.53:.3}}}
  h.chest=best;if(best){best.sol={x0:best.x-best.hw,x1:best.x+best.hw,z0:best.z-best.hd,z1:best.z+best.hd,y0:0,y1:.75,off:true};solid(best.sol)}}
// where a zombie lands after climbing in through window o: the nearest spot inside that is clear of furniture
function roomOf(h){if(h.room)return h.room;const R=h.room=new Set(),d=h.ops.find(o=>o.k==='d'),Q=[[Math.floor(d.x-d.nx*1.3-d.ax*.5),Math.floor(d.z-d.nz*1.3-d.az*.5)]];while(Q.length){const[x,z]=Q.pop(),k=x+','+z;if(R.has(k)||!inFree(x,z)||(Math.abs(x+.5-h.x)>h.w/2||Math.abs(z+.5-h.z)>h.d/2)&&!inWing(h,x+.5,z+.5))continue;R.add(k);Q.push([x+1,z],[x-1,z],[x,z+1],[x,z-1])}return R}
function landing(o,al){const room=roomOf(o.h);const q={};let b=null,bs=1e9;for(const d of[.62,.9,1.2,1.5,1.8,2.1])for(let l=-1.5;l<=1.5;l+=.25){const x=o.x+o.ax*(al+l)-o.nx*d,z=o.z+o.az*(al+l)-o.nz*d,s=d+Math.abs(l)*.8;if(s>=bs||!room.has(Math.floor(x)+','+Math.floor(z))||(Math.abs(x-o.h.x)>o.h.w/2-.5||Math.abs(z-o.h.z)>o.h.d/2-.5)&&!inWing(o.h,x,z,-.4))continue;q.x=x;q.z=z;push(q,.33,0);if(Math.hypot(q.x-x,q.z-z)<.01){bs=s;b=[x,z]}}return b||[o.h.x,o.h.z]}
// every board and door leaf in town is drawn in two calls
const unitBox=new Build().box(0,0,0,1,1,1,'#ffffff').geo(),hmMat=grainy(),boardI=new THREE.InstancedMesh(unitBox,hmMat,nBoard),leafI=new THREE.InstancedMesh(unitBox,hmMat,nLeaf),_o=new THREE.Object3D();
for(const m of[boardI,leafI]){m.frustumCulled=false;m.castShadow=m.receiveShadow=true;scene.add(m)}_o.rotation.order='YXZ';
for(const h of homes)for(const o of h.ops){for(let k=0;k<(o.k==='d'?6:3);k++)boardI.setColorAt(o.bi+k,shade('#77583a',.78+hash(k+o.x,o.z)*.4));if(o.k==='d')for(const k of[0,1])leafI.setColorAt(o.li+k,h.col.clone().multiplyScalar(1.4))}
const putI=(m,i,x,y,z,w,hh,d,ry,rz)=>{_o.position.set(x,y,z);_o.rotation.set(0,ry,rz);_o.scale.set(w,hh,d);_o.updateMatrix();m.setMatrixAt(i,_o.matrix)},hideI=(m,i)=>{_o.scale.setScalar(0);_o.updateMatrix();m.setMatrixAt(i,_o.matrix)};
function drawOp(o){const mineH=o.h===hm.h,n=boardsOf(o);boardI.instanceMatrix.needsUpdate=true;
  if(o.k==='w'){for(let k=0;k<3;k++)k<n?putI(boardI,o.bi+k,o.x+o.nx*.17,1.2+k*.36,o.z+o.nz*.17,o.w+.35,.17,.045,o.hor?0:Math.PI/2,(hash(k+o.h.x,o.h.z+o.c)-.5)*.24+(o.jz||0)):hideI(boardI,o.bi+k);return}
  leafI.instanceMatrix.needsUpdate=true;const a=o.a,c=Math.cos(a),s=Math.sin(a);
  for(const k of[0,1]){if(o.hp<=0||(k&&!mineH)){hideI(leafI,o.li+k);for(let j=0;j<3;j++)hideI(boardI,o.bi+k*3+j);continue}
    const g=k?-1:1,hg=-g*(o.w/2-.04),dx=o.ax*g*c-o.nx*s,dz=o.az*g*c-o.nz*s,x=o.x+o.ax*hg+dx*.47-o.nx*.03,z=o.z+o.az*hg+dz*.47-o.nz*.03,ry=Math.atan2(-dz,dx),qx=o.nx*c+o.ax*g*s,qz=o.nz*c+o.az*g*s;
    putI(leafI,o.li+k,x,1.17,z,.95,2.2,.07,ry,0);for(let j=0;j<3;j++)j<n?putI(boardI,o.bi+k*3+j,x+qx*.06,.55+j*.62,z+qz*.06,.93,.18,.05,ry,(hash(j,k+o.c)-.5)*.16+(o.jz||0)):hideI(boardI,o.bi+k*3+j)}}
function resetOps(h){for(const o of h.ops){o.hp=o.k==='d'?DOORHP:o.b?180:0;o.open=o.k==='d';o.a=o.ang||0;if(o.sol)o.sol.off=true;drawOp(o)}}
for(const h of homes)resetOps(h);
// walking grid: openings of the home are gates that zombies can go through at a price
const gate=new Uint8Array(HALF*2*HALF*2),gateC=[];
const chestM=chestModel(),toolM=toolModel(),lampM=lampModel(),radioM=radioModel();for(const m of[chestM,toolM,lampM,radioM]){m.visible=false;scene.add(m)}
function setHome(i){if(hm.h){resetOps(hm.h);if(hm.h.chest)hm.h.chest.sol.off=true}gate.fill(0);hm.i=homes[i]?i:-1;const h=hm.h=homes[i]||null;for(const m of[chestM,toolM,lampM,radioM])m.visible=!!h;if(!h)return;
  if(h.chest){h.chest.sol.off=false;chestM.position.set(h.chest.x,.12,h.chest.z);chestM.rotation.y=h.chest.ry}toolM.position.set(h.table.x,.84,h.table.z);lampM.position.set(h.x,2.45,h.z);{const d=h.ops.find(o=>o.k==='d'),x=d.x+d.ax*h.radioAt-d.nx*.2,z=d.z+d.az*h.radioAt-d.nz*.2;h.radio={x:x-d.nx*.1,z:z-d.nz*.1,hw:.1,hd:.1};radioM.position.set(x,1.5,z);radioM.rotation.y=Math.atan2(-d.nx,-d.nz)}
  h.ops.forEach((o,n)=>{for(let a=-3;a<=3;a++){const q=a+.5,x=o.hor?Math.floor(o.c)+q:o.f,z=o.hor?o.f:Math.floor(o.c)+q;if(Math.abs(q+Math.floor(o.c)-o.c)<o.w/2-.1)gate[(Math.floor(z)+HALF)*HALF*2+Math.floor(x)+HALF]=n+1}setOp(o,o.hp,o.open)})}
function setOp(o,hp,open){o.hp=hp;o.open=o.k==='d'&&open&&hp>0;if(o.sol)o.sol.off=o.h!==hm.h||o.open||hp<=0;drawOp(o)}
const shut=o=>o.hp>0&&!o.open;
function gateCosts(){if(!hm.h)return;hm.h.ops.forEach((o,n)=>{let c=0;for(const z of zeds.values())if(z.st!==3&&Math.hypot(z.x-o.x,z.z-o.z)<2.6)c++;gateC[n]=o.open||(o.k==='d'&&o.hp<=0)?0:(shut(o)?8+(o.hp/20|0):paneIn(o)?5:4)+c*3})}
// which opening is zombie z pressing against when it wants to walk towards mx,mz
function barrier(z,mx,mz){if(!inHome(z.x,z.z,1.3))return null;for(const o of hm.h.ops){if(o.k==='d'&&!shut(o))continue;const dx=z.x-o.x,dz=z.z-o.z,n=dx*o.nx+dz*o.nz,a=Math.abs(dx*o.ax+dz*o.az);if(Math.abs(n)<.85&&a<o.w/2+.55&&(mx*o.nx+mz*o.nz)*Math.sign(n)<-.3)return o}return null}
const OPSND=(o,n='bash')=>sfx(n,o.x,1.3,o.z);
function chips(o,n){for(let i=0;i<n;i++)bit(o.x+o.ax*rand(-.6,.6)+o.nx*.2,rand(.9,1.9),o.z+o.az*rand(-.6,.6)+o.nz*.2,rand(-1.6,1.6),rand(0,2),rand(-1.6,1.6),rand(.03,.08),rand(.4,.9),cWood)}
function opHit(o,d){const was=boardsOf(o),w=o.hp>0;setOp(o,Math.max(0,o.hp-d),o.open);OPSND(o,w&&o.hp<=0?'broke':'bash');chips(o,boardsOf(o)<was||(w&&o.hp<=0)?12:3);if(w&&o.hp<=0)log(o.k==='d'?'A door was broken down':'A window is open');homeT=0}

// ---------- what players ask for. The host does it ----------
const ask=e=>{if((e.k==='put'||e.k==='tk')&&ui?.loot?.cid!==undefined)e.c=ui.loot.cid;return net.host?hostHome(e,net.id):net.event(e)};
function hostHome(e,by){if(hostBody(e,by))return;if(e.k==='cont'){hostOpen(e);return}if(e.k==='sty'){hostStory(e);return}const o=hm.h&&hm.h.ops[e.i],back=(k,n)=>{const it=okItem({k,n});if(it)by===net.id?receive(it,true):net.event({k:'got',it},by)};
  if(e.k==='claim'){const h=homes[e.i];if(!h||hm.i===e.i||hordeOn.on)return;if([...zeds.values()].some(z=>z.st!==3&&!kind(z)&&(Math.abs(z.x-h.x)<h.w/2+1&&Math.abs(z.z-h.z)<h.d/2+1||inWing(h,z.x,z.z,1)))){tell('There is a zombie in the house',by);return}setHome(e.i);tell((by===net.id?name:mates.get(by)?.n||'A friend')+' chose a new home')}
  else if(e.k==='door'){if(!o||o.k!=='d'||o.hp<=0)return;if(o.open&&[...everyone().filter(p=>p.st<2),...[...zeds.values()].filter(z=>z.st!==3)].some(p=>Math.abs((p.x-o.x)*o.nx+(p.z-o.z)*o.nz)<.42&&Math.abs((p.x-o.x)*o.ax+(p.z-o.z)*o.az)<o.w/2+.1)){tell('Something is in the doorway',by);return}setOp(o,o.hp,!o.open);doorSnd(o)}
  else if(e.k==='fix'){if(!o||o.hp>OPMAX(o)-5){back('wood',1);return}setOp(o,Math.min(OPMAX(o),o.hp+BOARD),o.hp>0?o.open:false);chips(o,3);OPSND(o,'hammer')}
  else if(e.k==='put'){const it=okItem(e.it);if(!it)return;const H=e.c===undefined?hm.h&&hm:e.c===-9?(homeT=0,hm.bk):cars[e.c];if(!H){by===net.id?receive(it,true):net.event({k:'got',it},by);return}carsT=0;const left=stow(it,H);if(left){const r={...it,n:left};by===net.id?receive(r,true):net.event({k:'got',it:r},by)}}
  else if(e.k==='tk'){const H=e.c===undefined?hm:e.c===-9?(homeT=0,hm.bk):cars[e.c],it=H?.items[e.i];if(!it||it.k!==e.it)return;carsT=0;H.items.splice(e.i,1);by===net.id?receive(it,true):net.event({k:'got',it},by)}
  else if(e.k==='big'){if(hm.cap>24||!hm.h){back('wood',6);back('scrap',3);return}hm.cap=48;tell('The storage chest is bigger now')}
  else if(['job','nojob','hand','opened'].includes(e.k)){hostJob(e,by);return}
  else if(e.k==='trap'){if(traps.size>=20){back('spikes',1);tell('There are already 20 spike barriers',by);return}showTrap(oid++,clamp(F(e.x),-LIM,LIM),clamp(F(e.z),-LIM,LIM),F(e.a),TRAPHP);objT=0;return}
  hm.ver++;homeT=0;bagDirty=true}
function stow(it,H=hm){const d=ITEMS[it.k],mx=d.max||1;let n=it.n;if(!d.w)for(const i of H.items)if(i.k===it.k&&i.n<mx&&n>0){const a=Math.min(n,mx-i.n);i.n+=a;n-=a}while(n>0&&H.items.length<H.cap){const a=Math.min(n,mx);H.items.push({...it,n:a});n-=a}return n}
function tell(s,to){if(!to||to===net.id)log(s);if(to!==net.id)net.event({k:'say',s},to)}
const doorSnd=o=>sfx(o.open?'dooropen':'doorshut',o.x,1.2,o.z);
// the whole home in one message; friends also keep it as their copy of the world
function homeMsg(){return{k:'home',w:wd.id,n:wd.n,ti:wd.ti||undefined,df:wd.df||undefined,i:hm.i,h:hm.h?hm.h.ops.map(o=>Math.round(o.hp)):[],o:hm.h?hm.h.ops.map(o=>o.open?1:0):[],it:hm.items,cap:hm.cap,nx:hm.next,l:hordeOn.on?Math.max(1,hm.left):0,tm:r1(g.t),j:hm.job,of:hm.offers,jd:hm.done,wn:hm.won?1:0,rs:packRes(),g:genPack(),...storyPack()}}
function homeSend(now){if(now<homeT||now<homeAt+220)return;homeT=now+4000;homeAt=now;net.event(homeMsg())}
function takeHome(e,quiet){const i=Number.isInteger(e.i)&&homes[e.i]?e.i:-1;if(i!==hm.i)setHome(i);if(hm.h)hm.h.ops.forEach((o,n)=>{const hp=clamp(F(e.h?.[n]),0,OPMAX(o)),op=!!e.o?.[n]&&hp>0;if(hp===o.hp&&op===o.open)return;const was=o.hp,wo=o.open;setOp(o,hp,op);if(quiet)return;if(hp!==was){OPSND(o,hp<=0?'broke':hp>was?'hammer':'bash');chips(o,hp<=0?12:3);if(hp<=0)log(o.k==='d'?'A door was broken down':'A window is open')}else if(op!==wo)doorSnd(o)});
  hm.cap=e.cap===48?48:24;hm.items=okItems(e.it,hm.cap);hm.next=clamp(F(e.nx)|0,0,1e5);hm.left=clamp(F(e.l)|0,0,999);takeJob(e);hm.won=!!e.wn;resNet=okRes(e.rs);if(hm.won&&count('radiopart'))lose('radiopart',9);hm.gen=okGen(e.g);takeStory(e,quiet);bagDirty=true}
net.home=e=>{const id=String(e.w||'').slice(0,20);if(id&&wd.id!==id){wd={id,n:clean(e.n),ti:titleOf(e.ti),old:null,df:okRules(e.df)};if(wd.df)log('Difficulty here: '+rulesName(wd.df));const o=worlds().find(w=>w.id===id);if(o&&o.t>F(e.tm)+30)keepNewer(o);takeHome(e,true);return}takeHome(e)};

// ---------- spike barriers ----------
const traps=new Map(),TRAPHP=40;
function showTrap(id,x,z,a,hp){const m=spikeModel();m.position.set(x,floorAt(x,z),z);m.rotation.y=a;scene.add(m);traps.set(id,{id,x,z,a,hp,m});setDown(m)}
function placeSpikes(){if(me.st||!count('spikes')||tooHigh())return;const x=me.x+Math.sin(me.face)*1.3,z=me.z+Math.cos(me.face)*1.3,q={x,z};push(q,.45,me.y);if(Math.hypot(q.x-x,q.z-z)>.3||[...traps.values()].some(t=>Math.hypot(t.x-q.x,t.z-q.z)<1)){log('No room for spikes here');return}lose('spikes',1);gesture('spikes');sfx('place');ask({k:'trap',x:r1(q.x),z:r1(q.z),a:r1(me.face)})}
function onSpikes(z,dt){for(const t of traps.values()){const dx=z.x-t.x,dz=z.z-t.z;if(dx*dx+dz*dz>1.1)continue;const s=Math.sin(t.a),c=Math.cos(t.a);if(Math.abs(dx*c-dz*s)>.95||Math.abs(dx*s+dz*c)>.6)continue;
    z.sp=(z.sp||0)-dt;if(z.sp<0){z.sp=.55;sfx('spike',z.x,z.y+.3,z.z);z.hp-=18;z.stg=Math.max(z.stg,.1);t.hp--;if(z.hp<=0){z.st=3;z.dt=0;z.dx=rand(-1,1);z.dz=rand(-1,1);z.hd=0}if(t.hp<=0){gone(traps,t.id);objT=0}}return .35}return 1}

// ---------- hordes: every third night, with a warning in the morning ----------
const hordeOn={on:false,todo:0,t:0,a:0,day:0};
function simHorde(dt,up){const d=dayOf(g.t),h=hourOf(g.t),O=hordeOn;
  if(!O.on){if(d>hm.next)hm.next=d;if(d===hm.next&&h>=22&&up.length){Object.assign(O,{on:true,todo:Math.round(Math.min(26,5+up.length*3+Math.floor(d/3)*2)*RULES.zeds())+countR(),t:0,a:rand(0,6.28),day:d});hm.left=O.todo;homeT=0}return}
  let alive=0;for(const z of zeds.values())if(z.h&&z.st!==3)alive++;const left=O.todo+alive;if(left!==hm.left){hm.left=left;homeT=0}
  if(!left||(h>5.5&&h<20)){O.on=false;hm.left=0;hm.next=O.day+3;for(const z of zeds.values())z.h=0;homeT=0;return}
  if((O.t-=dt)<0&&O.todo>0&&alive<16&&up.length){O.t=rand(.5,1.9);if(Math.random()<.12)O.a=rand(0,6.28);const p=up[Math.random()*up.length|0];for(let j=0;j<30;j++){const a=O.a+rand(-.5,.5)*(1+j*.2),r=rand(30,38),x=p.x+Math.sin(a)*r,z=p.z+Math.cos(a)*r;if(Math.abs(x)>LIM-10||Math.abs(z)>LIM-10||!inFree(x,z)||inHome(x,z,2)||up.some(q=>Math.hypot(q.x-x,q.z-z)<26))continue;addZed(x,z,pickType(x,z));zeds.get(zid-1).h=1;O.todo--;break}}}
const howl=()=>sfx('howl');
let hordeKey='';
function hordeNews(){const d=dayOf(g.t),h=hourOf(g.t),k=hm.left>0?'on':d===hm.next&&h<22?h>=21?'soon':h>=8?'today':'':'';if(k===hordeKey)return;const was=hordeKey;hordeKey=k;if(k==='today')log('A horde is coming tonight at 22:00');if(k==='soon'){howl();log('The horde is close. Get inside and close the doors')}if(k==='on'){howl();log('The horde is here')}if(was==='on')log('You beat the horde. The next one comes on day '+hm.next)}

// ---------- sleeping: when everyone is in bed, the night passes ----------
let sleepT=0;
function goBed(){const h=hourOf(g.t);if(me.bed){me.bed=false;return}if(h<20&&h>5.5){log('You can sleep from 20:00 to 05:30');return}if(!inBunk(me.x,me.z)&&(hm.left||dayOf(g.t)===hm.next&&h>12)){log('Nobody can sleep with a horde coming');return}if(!inBunk(me.x,me.z)&&[...zeds.values()].some(z=>z.st!==3&&!kind(z)&&(z.st===1||z.st===2?Math.hypot(z.x-me.x,z.z-me.z)<25:inHome(z.x,z.z)))){log('Too dangerous. Zombies are near');return}me.bed=true;me.fl=0;me.aim=false}
function simSleep(dt,pl){const a=pl.filter(p=>!p.safe);if(!a.length||a.some(p=>p.st||!p.bed)||hordeOn.on&&!a.every(p=>inBunk(p.x,p.z))){sleepT=0;return}if((sleepT+=dt)<2.5)return;sleepT=0;const h=hourOf(g.t);g.t+=((h>12?24-h:-h)+7)*20;for(const z of zeds.values())if(z.st!==3&&!kind(z))zeds.delete(z.id);net.event({k:'morn'});morning()}
function morning(){if(!me.bed)return;me.bed=false;me.food=Math.max(5,me.food-12*RULES.need());me.water=Math.max(5,me.water-15*RULES.need());me.hp=Math.min(100,me.hp+35);me.stam=100;slept();log('Good morning. You slept until 07:00')}

// ---------- standing at something in the home ----------
let claimT=0,fixT=0;
const distTo=b=>Math.hypot(Math.max(0,Math.abs(me.x-b.x)-b.hw),Math.max(0,Math.abs(me.z-b.z)-b.hd));
function nearHome(){near.use=null;near.op=null;let bd=1.05;const H=hm.h;
  for(const h of homes)if(Math.abs(me.x-h.x)<8&&Math.abs(me.z-h.z)<8){const at=(k,b,lim=1)=>{const d=distTo(b);if(d<bd&&d<lim&&!walled(me.x,me.z,clamp(me.x,b.x-b.hw,b.x+b.hw),clamp(me.z,b.z-b.hd,b.z+b.hd))){bd=d;near.use={k,h,d}}if(d<Math.min(1.05,lim)&&!walled(me.x,me.z,clamp(me.x,b.x-b.hw,b.x+b.hw),clamp(me.z,b.z-b.hd,b.z+b.hd))){act1('use',k+homes.indexOf(h),d,{use:{k,h,d}},b.x,me.y+1,b.z);if(k==='radio')actL[actL.length-1].same='radio'}};
    at('bed',h.bed,.8);if(h!==H)continue;at('bench',h.table,.8);if(h.chest)at('chest',h.chest,.9);if(h.radio)at('radio',h.radio,.95);if(hm.gen&&h.gen)at('gen',h.gen,1);
    let od=1.5;h.ops.forEach((o,i)=>{const n=Math.abs((me.x-o.x)*o.nx+(me.z-o.z)*o.nz),a=Math.max(0,Math.abs((me.x-o.x)*o.ax+(me.z-o.z)*o.az)-o.w/2),d=Math.hypot(n,a);if(d<od){od=d;near.op=o;near.oi=i}const door=o.k==='d'&&o.hp>0;if(d<(door?1.4:1.5)&&(door||o.hp<=OPMAX(o)-5))act1(door?'use':'op','o'+i,d,door?{use:{k:'door',h,d},op:o,oi:i}:{op:o,oi:i},o.x,me.y+1.3,o.z)});
    if(near.op?.k==='d'&&near.op.hp>0&&od<bd+.35){near.use={k:'door',h,d:od};bd=od}}
  nearGarage(bd)}
function useHome(){const u=near.use;if(!u)return;if(u.k==='lad')useLad(u);else if(u.k==='gdoor')useGarage(u.g);else if(u.k==='gen'){gesture('cord');ask({k:'gsw'})}else if(u.k==='door'){gesture('door');ask({k:'door',i:near.oi})}else if(u.k==='bed'){if(u.h===hm.h)goBed()}else if(u.k==='bench')openBag({bench:1,n:'Workbench',items:[]});else if(u.k==='radio'&&!knows('call')){gesture('radio');dialOn()}else if(u.k==='radio'){ask({k:'job',i:-1});openBag({radio:1,n:'Radio',items:[]})}else if(u.k==='chest')openBag({chest:1,n:'Storage',items:[]})}
function simHomeMe(dt,on,op0,oi0){if(me.bed){if(on('KeyW')||on('KeyA')||on('KeyS')||on('KeyD')||on('Space')||me.hurt>.5||!hm.h&&!inBunk(me.x,me.z))me.bed=false;else return}
  const u=near.use;if(u?.k==='bed'&&u.h!==hm.h&&on('KeyF')&&!near.item){if(!claimT){const B=u.h.bed;stepTo(B.x,B.z,Math.hypot(me.x-B.x,me.z-B.z));gesture('settle')}claimT+=dt;if(claimT>(hm.h?3:1.5)){claimT=0;keys.delete('KeyF');if(hm.left)log('Not during a horde');else ask({k:'claim',i:homes.indexOf(u.h)})}}else{if(claimT)tendOff('settle');claimT=0}
  const own=near.op,o=own||(near.use?.k==='gen'||near.bld?null:op0);if(o&&on('KeyB')&&o.hp<=OPMAX(o)-5&&count('wood')&&!me.use&&!me.heal){fixT+=dt;if(fixT>.8){fixT=1e-4;lose('wood',1);ask({k:'fix',i:own?near.oi:oi0})}}else fixT=0}
function homeTip(){const o=near.op,u=near.use,W=count('wood'),b=o?boardsOf(o):0,fix=!o?'':fixT?'Hammering '+Math.round(fixT/.8*100)+'%':o.hp>OPMAX(o)-5?(o.k==='d'?'This door is as strong as it gets':'Fully boarded up'):(W?'Hold B to ':'Find wood to ')+(o.k==='d'&&o.hp<=0?'rebuild the door':o.hp<(o.k==='d'?DOORHP:0)||o.hp%BOARD?'repair it':'nail up a board')+', '+b+' of 3 boards';
  if(claimT)return(hm.h?'Moving home ':'Settling in ')+Math.round(claimT/(hm.h?3:1.5)*100)+'%';
  if(u)return u.k==='lad'?ladTip():u.k==='gdoor'?garageTip(u.g):u.k==='gen'?genTip():u.k==='door'?'F: '+(o.open?'close':'open')+' the door. '+fix:u.k==='bed'?(u.h===hm.h?'F: sleep until morning':hm.h?'Hold F to move your home here':'Hold F to make this house your home'):u.k==='radio'?(!knows('call')?'F: search for the voice on the radio':count('case')?'F: hand over the case':'F: use the radio'):u.k==='bench'?'F: use the workbench':'F: open the storage chest';
  return fix}
function homeSpot(){const h=hm.h,q={};for(let i=0;i<80;i++){const x=h.x+rand(-.5,.5)*(h.w-1.8),z=h.z+rand(-.5,.5)*(h.d-1.8);q.x=x;q.z=z;push(q,.42,0);if(Math.hypot(q.x-x,q.z-z)<.01&&Math.hypot(x-h.bed.x,z-h.bed.z)<3.4&&!walled(x,z,h.bed.x,h.bed.z))return[x,z]}return[h.x,h.z]}
function simDoors(dt){if(hm.h)for(const o of hm.h.ops)if(o.k==='d'){const w=o.open?o.ang+.2:0;if(Math.abs(o.a-w)>.005){o.a+=clamp(w-o.a,-dt*5,dt*5);drawOp(o)}}}

// ---------- saved worlds. Everyone who plays in a world keeps a copy, so any of you can continue it ----------
const newId=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>v.toString(36)).join('').slice(0,12);
function okWorld(o){if(!o||typeof o!=='object'||o.v!==1||!/^[a-z0-9]{3,20}$/.test(o.id))return null;const A=a=>Array.isArray(a)?a:[],h=o.h&&homes[o.h.i]?o.h:null;return{v:1,id:o.id,pt:okWander(o.pt),rs:okRes(o.rs),dg:okDogsW(o.dg),wr:okFame(o.wr),n:clean(o.n),ti:titleOf(o.ti),df:okRules(o.df)||undefined,t:clampN(o.t,0,1e7,0),at:clampN(o.at,0,1e14,0),nx:clampN(o.nx,0,1e5,0)|0,od:(Array.isArray(o.od)?o.od:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<1e5).slice(0,300),
    h:h&&{i:h.i,h:A(h.h).slice(0,12).map(F),o:A(h.o).slice(0,12).map(v=>v?1:0)},jb:okJob(o.jb),jd:clampN(o.jd,0,9999,0)|0,won:o.won?1:0,sy:okStory(o.sy),jn:okJn(o.jn),dt:clampN(o.dt,0,1e7,0),it:okItems(o.it,48),cap:o.cap===48?48:24,gen:Array.isArray(o.gen)?[o.gen[0]?1:0,clampN(o.gen[1],0,TANK,0)]:null,tr:A(o.tr).slice(0,20).filter(Array.isArray).map(a=>a.slice(0,4).map(F)),dr:A(o.dr).slice(0,70).filter(Array.isArray).map(a=>[okItem(a[0]),F(a[1]),F(a[2]),F(a[3])]).filter(a=>a[0]),cr:okCars(o.cr),bk:okBroken(o.bk),zc:okAreas(o.zc),bx:okBx(o.bx),bd:okBuilds(o.bd)}}
function worlds(){try{return(JSON.parse(save('worlds')||'[]')).map(okWorld).filter(Boolean).sort((a,b)=>b.at-a.at)}catch{return[]}}
// too many: copies of friends' worlds go first
function putWorlds(L){L.sort((a,b)=>b.at-a.at);if(L.length>MAXW){const S=readSlots();while(L.length>MAXW){let i=L.length-1;while(i>0&&S[L[i].id]?.own)i--;L.splice(i||L.length-1,1)}}const r=save('worlds',JSON.stringify(L));if(r===null)storeFull();return r}
function snapshot(){return{v:1,id:wd.id,n:wd.n,ti:wd.ti||undefined,df:wd.df||undefined,t:Math.round(g.t),at:Date.now(),nx:hm.next,h:hm.h&&{i:hm.i,h:hm.h.ops.map(o=>Math.round(o.hp)),o:hm.h.ops.map(o=>o.open?1:0)},jb:hm.job,jd:hm.done,won:hm.won?1:0,sy:[...hm.sy],jn:packJn(),dt:Math.round(hm.drop),it:hm.items,cap:hm.cap,gen:genPack(),od:[...opened].filter(Number.isInteger),bx:bxSave(),tr:[...traps.values()].map(t=>[r1(t.x),r1(t.z),r1(t.a),t.hp]),dr:[...drops.values()].map(d=>[d.it,r1(d.x),r1(d.z),r1(d.y)]),cr:carSave(),bk:allBroken(),zc:areaPack(),pt:packWander(),rs:packRes(),dg:packDogsW(),wr:packFame(),bd:buildsSave()}}
function storeWorld(){if(!wd.id||(!net.host&&me.safe))return;putWorlds([snapshot(),...worlds().filter(w=>w.id!==wd.id)])}
function keepNewer(o){const L=worlds().filter(w=>w.id!==o.id),id=newId(),q=readSlots()[o.id];if(q)setSlot(id,q);putWorlds([...L,{...o,id,n:o.n}]);log('Your newer copy of this world was kept as well')}
const opened=new Set();              // containers standing open
function clearHome(){bxLoad();areaTake();opened.clear();reactLoad();resetCars();setHome(-1);clearBuilds();Object.assign(hm,{items:[],cap:24,next:3,left:0,job:null,offers:[],done:0,drop:0,gen:null,won:false});loadStory([]);hm.jn=null;resetCamps();resetWander();loadRes(0);showBeacon();hordeOn.on=false;hordeKey='';me.bed=false;for(const id of[...traps.keys()])gone(traps,id)}
function loadWorld(id){clearHome();const o=worlds().find(w=>w.id===id);wd={id:o?o.id:id||newId(),n:o?o.n:name,ti:o?o.ti:titleOf(id&&readSlots()[id]?.ti),df:rulesOf(id)};if(!id)save('rules','');if(!o)return;bxLoad(o.bx);loadCars(o.cr);reactLoad(o.bk);g.t=o.t;areaTake(o.zc);loadWander(o.pt);loadRes(o.rs);loadDogs(o.dg);loadFame(o.wr);hm.next=Math.max(o.nx,0)||Math.max(3,dayOf(o.t)+2);hm.cap=o.cap;hm.gen=okGen(o.gen);hm.items=o.it.slice(0,o.cap);hm.job=o.jb;hm.done=o.jd;hm.won=!!o.won;loadStory(o.sy);loadJn(o.jn);hm.drop=o.dt;for(const i of o.od)opened.add(i);showBeacon();
  if(o.h){setHome(o.h.i);hm.h.ops.forEach((q,n)=>{setOp(q,clamp(F(o.h.h[n]),0,OPMAX(q)),!!o.h.o[n]);if(q.k==='d')q.a=q.open?q.ang+.2:0;drawOp(q)})}
  for(const t of o.tr)showTrap(oid++,...unwall(t[0],t[1],.3),t[2],clamp(t[3]|0,1,TRAPHP));for(const[it,x,z,y]of o.dr)showDrop(oid++,it,...(loftAt(x,z,y)>1?[x,z]:unwall(x,z,.3)),y);loadBuilds(o.bd)}
const unwall=(x,z,r)=>{const q={x,z};if(dwellings.some(h=>Math.abs(x-h.x)<h.w/2&&Math.abs(z-h.z)<h.d/2||inWing(h,x,z)))push(q,r,height(x,z));return[q.x,q.z]};
const ago=t=>{const m=Math.round((Date.now()-t)/6e4);return m<2?'just now':m<90?m+' min ago':m<2160?Math.round(m/60)+' h ago':Math.round(m/1440)+' days ago'};
function showWorlds(pickId){const L=menuWorlds(),S=$('world');S.replaceChildren(...L.map(w=>{const o=el('option','',worldName(w));o.value=w.id;return o}),(()=>{const o=el('option','','Start a new world');o.value='';return o})());chooseWorld(pickId??(L[0]?.id||''))}
let sureW=0;const worldBtns=()=>{const id=$('world').value;$('wsave').disabled=!worlds().some(w=>w.id===id);$('wdel').disabled=!id;sureW=0;$('wdel').textContent='Delete'};
$('world').onchange=()=>chooseWorld($('world').value);
$('wdel').onclick=()=>{if(!sureW){sureW=1;$('wdel').textContent='Delete world and survivor?';setTimeout(()=>{sureW=0;$('wdel').textContent='Delete'},4000);return}const id=$('world').value,S=readSlots();putWorlds(worlds().filter(w=>w.id!==id));delete S[id];sid='';putSlots(S);showWorlds()};
$('wsave').onclick=()=>{const o=worlds().find(w=>w.id===$('world').value),q=readSlots()[o?.id];if(!o)return;const a=el('a'),u=URL.createObjectURL(new Blob([JSON.stringify({grimfield:1,world:o,char:q?.c||null,look:q?{lk:q.lk,bg:q.bg}:null,name:q?.n})],{type:'application/json'}));a.href=u;a.download='grimfield-'+(worldName(o).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'world')+'-day-'+dayOf(o.t)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),5000)};
$('wload').onclick=()=>$('wfile').click();
$('wfile').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{if(f.size>3e6)throw 0;const j=JSON.parse(await f.text()),o=j.grimfield===1&&okWorld(j.world);if(!o)throw 0;if(ownWorlds()>=MAXW&&!worlds().some(w=>w.id===o.id)){$('msg').textContent='You have '+MAXW+' worlds, and that is the most. Delete one first.';return}
  o.at=Date.now();const was=readSlots()[o.id],c=!was?.c&&charOf(j.char)?' Its survivor was loaded too.':'';setSlot(o.id,{own:1,...(c?{c:j.char,lk:j.look?.lk,bg:j.look?.bg,n:clean(j.name||$('name').value)}:{})});putWorlds([o,...worlds().filter(w=>w.id!==o.id)]);showWorlds(o.id);$('msg').textContent='World loaded.'+c}catch{$('msg').textContent='That file is not a Grimfield save.'}};

// ---------- the right half of the backpack screen for the chest and the workbench ----------
function drawBench(L){if(L.trade)return drawTrade(L);const box=$('recs');box.hidden=!(L.bench||L.radio);$('lootg').hidden=!!(L.bench||L.radio);$('lall').hidden=!!(L.bench||L.chest||L.radio);if(L.radio)drawRadio(box);
  if(L.chest){const H=L.cid===undefined?hm:L.cid===-9?hm.bk:cars[L.cid];$('lootn').textContent=L.n+', '+H.items.length+' of '+H.cap+' spaces used';$('lootg').replaceChildren(...Array.from({length:H.cap},(_,n)=>{const i=H.items[n];const tk=()=>(gesture('chest'),ask({k:'tk',i:n,it:i.k}));return i?ivGrab(slot(i,tk),{take:tk,img:i.k}):slot(i)}))}
  if(L.bench&&L.cid!==undefined)box.replaceChildren(...carRows(L));else if(L.bench)box.replaceChildren(...RECIPES.filter(r=>!r.big||hm.cap<48).map(r=>{const ok=Object.entries(r.need).every(([k,n])=>count(k)>=n),d=el('div','rec'),m=el('img');m.src=icons[r.big?'wood':r.k];m.alt='';const t=el('div');t.append(el('b','',r.big?r.t:cap1(r.n>1?ITEMS[r.k].n+'s, '+r.n:itemName(r.k,1))),el('span','',Object.entries(r.need).map(([k,n])=>count(k)+' of '+n+' '+(({wood:'wood',scrap:'scrap',cloth:'cloth'})[k]||ITEMS[k].n)).join(', ')));d.append(m,t,btn('Make',()=>{if(!Object.entries(r.need).every(([k,n])=>count(k)>=n))return;gesture('craft');for(const k in r.need)lose(k,r.need[k]);sfx('craft');if(r.big)ask({k:'big'});else receive({k:r.k,n:r.n},true);drawBag()},!ok));return d}))}
const store1=(it,n)=>{const i=me.items.indexOf(it);if(i<0)return;it.n-=n;if(!it.n)me.items.splice(i,1);gesture('chest');bagDirty=true;sfx('drop');ask({k:'put',it:{k:it.k,n}});drawBag()};
