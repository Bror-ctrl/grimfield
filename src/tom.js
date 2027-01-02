// ---------- mission 7: Tom Hask, who is the first Ox of every world, and the quarry he can be beaten in ----------
// Included after quest2.js. Tom is `beast` (ox.js) at his own lair: isTom(). He never leaves the quarry and does not go away. What he runs into, what falls on
// him and the blasting charges hurt far more than bullets. The crane: Q9.cr {s: 0 hangs, 1 falls, 2 fetches new stones, t}, the bell: Q9.bl. His key lies at hm.kp.
const isTom=B=>!!B&&B.lx===PITC.lair[0]&&B.lz===PITC.lair[1],[DRX,DRZ]=PITC.drop,CRL=Math.hypot(DRX-PITC.crane[0],DRZ-PITC.crane[1]),CRA=Math.atan2(DRX-PITC.crane[0],DRZ-PITC.crane[1]),CRPICK=3.7;
const pitY=(a)=>height(a[0],a[1]),BAGP=[PITC.jonas[0]+.35,PITC.jonas[1]+1.35],onPit=(x,z,r)=>Math.hypot(x-PITC.lair[0],z-PITC.lair[1])<r;
Object.assign(SFX,{
  bigbell:[{ref:9,max:170,len:3.4,echo:.3},(q,t)=>{for(const[f,v,l]of[[196,.5,3.2],[392,.3,2.2],[467,.24,1.8],[588,.18,1.2],[1050,.1,.5]])os(q,t,v,l,f);click(q,t,.4,1900)}],
  cranego:[{ref:6,max:90,len:1.5},(q,t)=>{click(q,t,.6,500);os(q,t,.2,1.3,90,{to:150,type:'sawtooth',lp:600,a:.1});nz(q,t+.05,.2,1.2,700,{q:.8,a:.1})}],
  stones:[{ref:16,max:260,echo:.7,len:2.2,slow:1},(q,t)=>{nz(q,t,1,.7,160,{type:'lowpass',to:50});os(q,t,.9,.5,70,{to:26});crackle(q,t+.02,.6,26,500,1.1);crackle(q,t+.1,.3,20,1500,1.3)}],
  chainsnap:[{ref:8,max:120,len:1.2,echo:.3},(q,t)=>{click(q,t,.9,2400);for(let i=0;i<9;i++)click(q,t+.06+i*.06+Math.random()*.03,.4-i*.03,1500+Math.random()*1800);os(q,t,.4,.5,620,{to:180})}]});

// ---- what moves ----
const stoneG=(b,n,r,sd)=>{for(let i=0;i<n;i++){const a=i*2.4+sd,d=i?r*.58:0;b.ball(Math.sin(a)*d,r*(.62+(i%3)*.42),Math.cos(a)*d,r*(.62+hash(i,sd)*.2),['#8a857a','#7d786d','#8f8a7e'][i%3],.82,1,1,i+sd)}},
  slingG=(b,r)=>{for(let i=0;i<4;i++){const a=i*1.571+.4,A=[Math.sin(a)*r,r*.7,Math.cos(a)*r],L=Math.hypot(r,r*1.9);b.M=new THREE.Matrix4().compose(new THREE.Vector3(A[0]/2,r*1.65,A[2]/2),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(-A[0],r*1.9,-A[2]).normalize()),new THREE.Vector3(1,1,1));b.cyl(0,0,0,.022,.022,L,'#4a4038',5);b.M=null}for(const y of[.45,1])for(let i=0;i<12;i++){const a=i*.5236;b.box(Math.sin(a)*r*.98,y*r,Math.cos(a)*r*.98,r*.54,.05,.05,'#4a4038',a)}};
const crG=new THREE.Group(),crRope=STM(b=>b.cyl(0,.5,0,.03,.03,1,'#26282a',6)),crHook=STM(b=>{b.bev(0,.25,0,.34,.5,.26,'#c9a13a');b.cyl(0,-.05,0,.05,.05,.2,'#33393b',8);b.box(0,-.17,.05,.06,.06,.18,'#33393b')}),crTrol=STM(b=>{b.box(0,0,0,1.1,.16,.7,'#5a6064');for(const s of[-1,1])for(const t of[-1,1])b.cyl(s*.45,-.02,t*.25,.1,.1,.06,'#26282a',9,1,0,Math.PI/2)}),crLoad=STM(b=>{stoneG(b,7,.95,1);slingG(b,1.05)});
crG.add(crRope,crHook,crTrol,crLoad);scene.add(crG);crG.position.set(PITC.crane[0],pitY(PITC.drop),PITC.crane[1]);crG.rotation.y=CRA;
{const x=PITC.crane[0]+Math.sin(CRA)*CRPICK,z=PITC.crane[1]+Math.cos(CRA)*CRPICK,m=STM(b=>{stoneG(b,7,.95,4);slingG(b,1.05)});m.position.set(x,height(x,z)-.1,z);scene.add(m);solid({x,z,r:1.05,y0:height(x,z)-1,y1:height(x,z)+1.7})}
const cLev=mk9(b=>{b.box(0,.2,0,.05,.44,.05,'#8d9490');b.cyl(0,.44,0,.045,.045,.16,'#b8392a',10,1,0,Math.PI/2)},PITC.lever[0]-.05,pitY(PITC.lever)+1.16,PITC.lever[1]),cLamp=lit9(.07,.05,.07,'#2a1512',PITC.lever[0]+.12,pitY(PITC.lever)+1.22,PITC.lever[1]-.08);scene.add(cLamp);
const bellG=mk9(b=>{b.loft([[-.34,.24,.24,0],[-.3,.22,.22,0],[-.05,.15,.15,0],[.08,.12,.12,0],[.13,.03,.03,0]],'#a07a34',14,ID,.8);b.cyl(0,-.33,0,.045,.045,.09,'#3a3f40',8);b.cyl(0,-.62,0,.011,.011,.56,'#c9b98a',5);b.ball(0,-.92,0,.035,'#c9b98a')},PITC.bell[0]+.62,pitY(PITC.bell)+2.46,PITC.bell[1]);
const tBox=mk9(b=>{b.box(.36,.03,0,.74,.06,1.12,'#3a6c9c');b.box(.36,.064,0,.5,.008,.8,'#d9b23a');for(const s of[-1,1])b.box(.36,.07,s*.25,.34,.01,.05,'#26282a',.5)},PITC.box[0]-.37,pitY(PITC.box)+.53,PITC.box[1]),tIn=mk9(b=>{for(let i=0;i<8;i++)b.cyl(-.2+(i%4)*.13,0,-.3+(i>>2)*.56,.05,.05,.42,'#b8392a',8,1,Math.PI/2)},PITC.box[0],pitY(PITC.box)+.535,PITC.box[1]);{const s=signText('BLASTING CHARGES',.62,.1,'#3a6c9c','#f0e6c8');s.rotation.set(-Math.PI/2,0,-Math.PI/2);s.position.set(.64,.065,0);tBox.add(s)}
const joBag=mk9(b=>{b.bev(0,.17,0,.38,.3,.66,'#5a6048');b.box(0,.325,0,.05,.02,.6,'#26282a');for(const s of[-1,1])b.box(0,.33,s*.2,.3,.03,.04,'#3a3f2e');b.box(.195,.18,0,.01,.2,.2,'#e6e2d6');b.box(.202,.18,0,.01,.16,.05,'#a8281e');b.box(.202,.18,0,.01,.05,.16,'#a8281e')},BAGP[0],pitY(BAGP),BAGP[1],.3);
const keyG=mk9(b=>{b.cyl(0,.02,0,.055,.055,.016,'#c9a13a',12);b.box(.1,.02,0,.16,.014,.022,'#c9a13a');for(const u of[.13,.165])b.box(u,.02,.02,.014,.012,.04,'#c9a13a');for(let i=0;i<9;i++)b.cyl(-.07-Math.sin(i*.45)*.13,.014,-.02-i*.032,.02,.02,.008,'#8d9490',7,1,i%2?.5:-.4)},0,0,0);keyG.visible=false;
// where the hook is: how far out on the arm (d), how high the underside of the load (h), and whether stones hang in it
function craneAt(s,t){const U=7.2,l=(a,b,t0,t1)=>lerp(a,b,smooth(clamp((t-t0)/(t1-t0),0,1)));if(s!==2)return{d:CRL,h:U,full:s===0};if(t<9)return{d:l(CRL,CRPICK,1,6),h:l(U,1.9,6,9),full:false};return{d:l(CRPICK,CRL,13,20),h:t<9.6?1.9:l(1.9,U,9.6,13),full:true}}
let dropT=0;const debris=[];

// ---- the charges. They fly like a grenade (throwables.js) ----
function tomBlast(o){const z=oxZ();if(!z||!net.host||z.st===3)return;const d=Math.hypot(z.x-o.x,z.z-o.z);if(d<5.5&&Math.abs(z.y-o.y)<4&&open3(o,z.x,z.y+1.2,z.z)){const B=beast;B.by=o.by;hurtTom(z,B.max*(isTom(B)?B.ph>1?.13:.07:.05)*(1-d/9),o.by);if(z.hp>0&&B.ph<2&&g.t>(z.safe||0)){z.safe=g.t+9;oxAct(z,'reel')}}}
function hurtTom(z,d,by){z.hp-=d;z.hit=1;z.calm=0;z.al=12;beast.hp=Math.max(0,z.hp);if(z.hp<=0&&z.oa.k!=='die'){if(up_(by))g.k[by]=(g.k[by]||0)+1;beast.by=by;oxAct(z,'die')}else if(z.oa.k==='sleep')oxAct(z,'wake')}

// ---- asked for by players, done by the host ----
const tncAt=new Map(),bagAt=new Map();
function hostTom(e,by,P,nr){const to=it=>by===net.id?receive(it,true):net.event({k:'got',it},by);
  if(e.a==='bell'){if(!nr(...PITC.bell)||Q9.bcd>0)return;Q9.bl=9;Q9.bcd=22;net.event({k:'q9x',n:'bell'});fx9('bell');noise(...PITC.bell,60,'')}
  else if(e.a==='crane'){if(!nr(...PITC.lever)||!knows('gpower')||Q9.cr.s)return;Q9.cr.s=1;Q9.cr.t=0;Q9.cr.by=by;net.event({k:'q9x',n:'fall'});fx9('fall')}
  else if(e.a==='box'){if(!nr(...PITC.box)||knows('okill'))return;if(g.t<(tncAt.get(by)||0)){tell('Nothing more you can carry safely. Come back in a moment',by);return}tncAt.set(by,g.t+(beast?.ph>1?22:60));to({k:'tnt',n:2})}
  else if(e.a==='bag'){if(!nr(...BAGP)||hm.jn?.s!=='guard')return;if(g.t<(bagAt.get(by)||0)){tell('Jonas is still packing. Come back in a while',by);return}bagAt.set(by,g.t+110);to({k:'band',n:2});const a=AMK[clamp(F(e.w)|0,0,NW-1)];if(a)to({k:a,n:{am9:36,shell:14,am5:45,am7:12,arrow:8}[a]||10})}
  else if(e.a==='key'){if(hm.kp&&nr(hm.kp[0],hm.kp[1])&&knows('okill')){addStory('tkey');hm.kp=null}}}
function fxTom(n){const y=pitY(PITC.drop);if(n==='bell'){sfx('bigbell',bellG.position.x,bellG.position.y,bellG.position.z);bellG.sw=1}
  else if(n==='fall'){sfx('cranego',...[PITC.lever[0],2,PITC.lever[1]]);if(!net.host){Q9.cr.s=1;Q9.cr.t=0}}
  else if(n==='load'){sfx('stones',DRX,y+.5,DRZ);oxShake(DRX,DRZ,2,55);groundHit(DRX,y+.2,DRZ,40,2);puff(DRX,y+.4,DRZ,24);debrisFall(y);const d=Math.hypot(me.x-DRX,me.z-DRZ);if(d<2.3&&me.y<y+2.5&&!me.safe){hurtBy(80*(1-d/4),{x:DRX,z:DRZ},8);knockMe(me.x-DRX||.1,me.z-DRZ,6)}}
  else if(n==='chain'){const z=oxZ(),x=z?.x??PITC.lair[0],w=z?.z??PITC.lair[1];sfx('chainsnap',x,y+2,w);for(let i=0;i<22;i++)bit(x,y+2.4,w,rand(-5,5),rand(1,6),rand(-5,5),.05,.8,cSpark)}}
// the stones roll away from where they fell, and lie there until the next load is on its way
function debrisFall(y){for(const d of debris)scene.remove(d.m);debris.length=0;for(let i=0;i<9;i++){const a=i*.7+rand(0,.4),r=rand(.28,.5),m=STM(b=>b.ball(0,0,0,r,['#8a857a','#7d786d','#8f8a7e'][i%3],.82,1,1,i));m.position.set(DRX+Math.sin(a)*.5,y+rand(.5,1.6),DRZ+Math.cos(a)*.5);scene.add(m);debris.push({m,r,vx:Math.sin(a)*rand(1.6,4.4),vy:rand(.5,3),vz:Math.cos(a)*rand(1.6,4.4),t:0})}}

// ---- the host ----
let tomK='',tomT=0,tomSaid={};
const tomSay=id=>{if(tomSaid[id])return;tomSaid[id]=1;hm.jn?.s==='guard'?joSay(id):sayAll(id)};
function tomHome(pl){const n=oxMax(pl.length);return{lx:PITC.lair[0],lz:PITC.lair[1],la:1.2,n:'Gravel quarry',x:PITC.lair[0],z:PITC.lair[1],max:n,hp:n,sore:[1,1,1].map(()=>n*OXHOLD),burst:0,ph:0,at:g.t,dead:0,id:0,known:0}}
function simTom(dt,pl){const C=Q9.cr,B=beast;Q9.bl=Math.max(0,Q9.bl-dt);Q9.bcd=Math.max(0,Q9.bcd-dt);
  // the first one in every world is Tom, and he lives here. One that roams already gives way when nobody is near him
  if(!knows('okill')&&!isTom(B)&&(dayOf(g.t)>=OXDAY||knows('dsig'))&&!pl.some(p=>onPit(p.x,p.z,100))&&!(B&&!B.dead&&oxNear(pl,150))){const z=oxZ();if(z)zeds.delete(z.id);beast=tomHome(pl);return}
  joPlace(pl);
  if(C.s){C.t+=dt;if(C.s===1&&C.t>=.95){C.s=2;C.t=0;net.event({k:'q9x',n:'load'});fx9('load');loadHits(C.by)}else if(C.s===2&&C.t>20.5){C.s=0;C.t=0}}
  if(knows('okill')&&!knows('tkey')&&!hm.kp&&!(isTom(B)&&oxZ()))hm.kp=[...PITC.lair];      // the key can never be lost
  if(!isTom(B))return;const z=oxZ();if(!z){tomK='';return}
  if(z.hp<=0||z.oa.k==='die'||B.dead){if(!knows('okill')){hm.kp=[r1(z.x+Math.sin(z.yaw+1.2)*1.9),r1(z.z+Math.cos(z.yaw+1.2)*1.9)];{const q={x:hm.kp[0],z:hm.kp[1]};push(q,.3,height(q.x,q.z));hm.kp=[r1(q.x),r1(q.z)]}addStory('okill');jQ.length=0;if(hm.jn?.s==='guard')joSay('j_o6',2.5);else setTimeout(()=>sayAll('j_o6'),2500)}return}
  const k=z.oa.k,near=pl.filter(p=>!p.st&&onPit(p.x,p.z,48)),awake=k!=='sleep';
  // the bell: he leaves everything and goes to see, unless somebody stands right in front of him
  if(Q9.bl>0&&B.ph<2){if(k==='sleep')oxAct(z,'wake');z.lure=.6;z.inv={x:DRX,z:DRZ,t:3};z.bellT=g.t+1}
  if(k!==tomK){if(k==='daze'&&tomK==='charge')tomSay('j_o3');if(k==='roar'&&B.ph===2&&!tomSaid.ch){tomSaid.ch=1;net.event({k:'q9x',n:'chain'});fx9('chain')}tomK=k}
  if(awake&&near.length){if(!tomSaid.j_o1){tomSay('j_o1');tomT=g.t+7}else if(g.t>tomT){if(!tomSaid.j_o2){tomSay('j_o2');tomT=g.t+8}else if(B.ph===1&&!tomSaid.j_o4){tomSay('j_o4');tomT=g.t+8}else if(B.ph===2&&!tomSaid.j_o5){tomSay('j_o5');tomT=g.t+8}else if(hm.jn?.s==='guard'&&!tomSaid.j_o7&&near.some(p=>(p.id===net.id?me.hp:mates.get(p.id)?.hp??100)<45)){tomSay('j_o7');tomT=g.t+8}}}
  if(!near.length&&!awake)tomSaid={};
  // from two thirds of his strength on he calls the dead. They keep coming, a few at a time
  if(B.ph>0&&awake&&near.length&&(B.wave=(B.wave??6)-dt)<0){B.wave=rand(24,32);raid9(PITC.lair[0],PITC.lair[1],1+near.length,4+near.length*2,pl,30,46)}}
function loadHits(by){for(const z of[...zeds.values()]){if(z.st===3)continue;const d=Math.hypot(z.x-DRX,z.z-DRZ);if(z.t===OX){if(d<3){hurtTom(z,beast.max*.13,by);if(z.hp>0){z.pin=3.4;oxAct(z,'daze')}}}else if(d<2.1)hitZed(z.id,400,(z.x-DRX)*3,(z.z-DRZ)*3,by,0,8)}noise(DRX,DRZ,50,'')}

// ---- Jonas comes too. He changes place while nobody looks ----
const joOk=s=>s==='safe'||s==='guard'||s==='home',JHOME9={x:-591.6,y:.13,z:-702.3,yaw:Math.PI/2};
const joAtPit=()=>joNew('guard',{x:PITC.jonas[0],z:PITC.jonas[1],y:height(PITC.jonas[0],PITC.jonas[1]),yaw:PITC.jonas[2]}),joAtHome=()=>joNew('home',{...JHOME9});
const joWant=()=>knows('nopen')?'home':knows('dsig')?'guard':'safe';
function joPlace(pl){const J=hm.jn,w=joWant();if(!J||!joOk(J.s))return;if(J.s===w)return joGun(J,pl);const N=w==='home'?joAtHome():w==='guard'?joAtPit():joSafe();if(pl.some(p=>Math.hypot(p.x-J.x,p.z-J.z)<55||Math.hypot(p.x-N.x,p.z-N.z)<(w==='home'?16:60)))return;hm.jn=N}
function joGun(J,pl){if(J.s==='home'){if(pl.some(p=>Math.hypot(p.x-J.x,p.z-J.z)<6)){if(!J.hi){J.hi=1;joSay('j_b2');joSay('j_b1',6.5);if(!knows('cure'))joSay('j_b3',11)}}return}
  if(J.s!=='guard')return;if((J.gt=(J.gt??2)-(1/60))>0)return;J.gt=.5;let b=null,bd=34;const T=oxZ();for(const z of zeds.values()){if(z.st===3||kind(z)||z.t===OX)continue;const d=Math.hypot(z.x-J.x,z.z-J.z);if(d<bd&&sight(J.x,J.y+1.1,J.z,z.x,z.y+1.1,z.z)){bd=d;b=z}}
  if(!b&&T&&T.st!==3&&T.oa?.k!=='sleep'&&T.oa?.k!=='die'&&beast.hp>beast.max*.05&&Math.hypot(T.x-J.x,T.z-J.z)<48&&sight(J.x,J.y+1.1,J.z,T.x,T.y+2,T.z))b=T;
  if(!b){J.aim=0;return}J.aim=b.id;J.yaw=turn(J.yaw,Math.atan2(b.x-J.x,b.z-J.z),9);J.gt=2.5;net.event({k:'q9x',n:'jo',x:b.id});joShot(b.id);hitZed(b.id,b.t===OX?60:80,0,0,b.t===OX?'jonas':'guard',0,2)}
function joShot(i){const J=hm.jn,z=zeds.get(i);if(!J||!z)return;J.sh=(J.sh||0)+1;J.at9=performance.now();const a=Math.atan2(z.x-J.x,z.z-J.z);gunSound(8,{x:J.x,y:J.y,z:J.z});tracer(v3(J.x+Math.sin(a)*.8,J.y+1.05,J.z+Math.cos(a)*.8),v3(z.x,z.y+(z.t===OX?2:1.2),z.z));flash(v3(J.x+Math.sin(a)*.9,J.y+1.06,J.z+Math.cos(a)*.9))}
{const was=fx9;fx9=function(n,x){n==='jo'?joShot(x):was(n,x)}}

// ---- every picture ----
function viewTom(dt,now){const near=Math.hypot(DRX-cam.position.x,DRZ-cam.position.z)<170;for(const m of[crG,cLev,bellG,tBox,tIn,cLamp])m.visible=near;
  keyG.visible=!!hm.kp&&knows('okill')&&!knows('tkey');if(keyG.visible){keyG.position.set(hm.kp[0],floorAt(hm.kp[0],hm.kp[1])+.02,hm.kp[1]);keyG.rotation.y=.6;if(Math.random()<dt*2.5)bit(hm.kp[0]+rand(-.1,.1),keyG.position.y+.1,hm.kp[1]+rand(-.1,.1),0,.7,0,.018,.7,cSpark,0)}
  joBag.visible=near&&hm.jn?.s==='guard';if(!near)return;const C=Q9.cr,A=craneAt(C.s,C.t),y=pitY(PITC.drop),top=13.72;
  // a little sway while it travels
  const sw=C.s===2?Math.sin(now/430)*.05:Math.sin(now/1500)*.018;crTrol.position.set(0,top,A.d);crHook.position.set(0,A.h+2.1,A.d+sw*3);crRope.position.set(0,A.h+2.5,A.d+sw*3);crRope.scale.y=top-A.h-2.5;crRope.rotation.x=-sw*.5;
  crLoad.visible=A.full||C.s===1;crLoad.position.set(0,C.s===1?Math.max(.05,A.h-8*C.t*C.t):A.h,C.s===1?CRL:A.d+sw*3);
  cLev.a=clamp((cLev.a||0)+(C.s?dt*2.2:-dt*1.2),0,1);cLev.rotation.x=-.5+cLev.a*1.1;cLamp.material.color.copy(lin(!knows('gpower')?'#2a1512':C.s?'#ffc050':'#4fe070'));
  bellG.sw=Math.max(0,(bellG.sw||0)-dt*.16);bellG.rotation.x=Math.sin(now/240)*.55*bellG.sw**1.5;bellG.rotation.z=Math.cos(now/240)*.05*bellG.sw;if(Q9.bl>0&&(bellG.r=(bellG.r||0)-dt)<0){bellG.r=1.5;if(Q9.bl<7.8)sfx('bigbell',bellG.position.x,bellG.position.y,bellG.position.z);bellG.sw=1}
  tBox.a=lerp(tBox.a||0,near_9(PITC.box,1.9)?1:0,1-Math.exp(-dt*6));tBox.rotation.z=tBox.a*1.75;tIn.visible=!knows('okill');
  for(let i=debris.length;i--;){const d=debris[i],m=d.m;d.t+=dt;if(d.t>19){m.scale.multiplyScalar(Math.exp(-dt*5));if(d.t>20){scene.remove(m);m.geometry.dispose();debris.splice(i,1)}continue}if(d.t>3)continue;d.vy-=14*dt;m.position.x+=d.vx*dt;m.position.y+=d.vy*dt;m.position.z+=d.vz*dt;m.rotation.x+=d.vz*dt/d.r;m.rotation.z-=d.vx*dt/d.r;const f=height(m.position.x,m.position.z)+d.r*.7;if(m.position.y<f){m.position.y=f;d.vy=d.vy<-2?-d.vy*.25:0;d.vx*=Math.exp(-dt*3.4);d.vz*=Math.exp(-dt*3.4)}}}
const near_9=(p,r)=>[me,...mates.values()].some(q=>!q.st&&Math.hypot(q.x-p[0],q.z-p[1])<r);
function nearTom(A){if(!onPit(me.x,me.z,60)&&!hm.kp)return;const L=PITC.lever,B=PITC.bell,K=hm.kp;
  A('crane',L[0],L[1]-.05,1.7,()=>!knows('gpower')?'The crane has no power':Q9.cr.s?'The crane is fetching new stones':'F: drop the stones',()=>usePull('lever',()=>{if(!knows('gpower')){sfx('dry');return log('No power. The line comes from the power station')}if(Q9.cr.s){sfx('dry');return}ask9({a:'crane'})}));
  A('bell',B[0]+.55,B[1],1.6,()=>'F: ring the bell',()=>usePull('bellrope',()=>{if(Q9.bcd>0&&net.host||Q9.bl>0){bellG.sw=Math.max(bellG.sw||0,.3);return log('It is still ringing')}if(beast?.ph>1&&isTom(beast)&&!beast.dead)log('He does not listen to it any more');ask9({a:'bell'})},.5));
  if(!knows('okill'))A('tnt',PITC.box[0]-.4,PITC.box[1],1.7,()=>count('tnt')>1?'Blasting charges. Two are all you can carry':'F: take two blasting charges',()=>{if(count('tnt')>1)return log('Two are all you can carry. G throws, T picks what you throw');gesture('pick');sfx('swap');ask9({a:'box'})});
  if(hm.jn?.s==='guard')A('bag',BAGP[0],BAGP[1],1.5,()=>'F: take bandages and ammunition from Jonas’s bag',()=>{gesture('pick');sfx('swap');ask9({a:'bag',w:me.w})},{y:.4});
  if(K&&knows('okill'))A('key',K[0],K[1],1.8,()=>'F: take the key',()=>{gesture('pick');sfx('swap');ask9({a:'key'})},{y:.2,f:-1})}
setTimeout(()=>Object.assign(GF,{tom:{hitZed,addThrow,addZed,get B(){return beast},set B(v){beast=v},isTom,tomHome,oxZ,oxAct,craneAt,hostTom,simTom,loadHits,joPlace,joAtPit,joAtHome,keyG,crG,get said(){return tomSaid}}}),0);
