// ---------- dogs: a stray you can find, win over and keep. The host runs them, everyone else only draws where they are ----------
// st (ST below) says what it is doing, and dogmodel.js draws that. A dog has an owner by name (own), so it knows its person again the next day.
// m: 'follow' or 'stay'. tr: how much a stray trusts people, 100 makes it somebody's. hp 0: lying hurt until somebody bandages it. A dog never dies:
// if nobody helps, it gets away by itself and finds its way back later (aw: when).
// Nobody's dog walks around in one place at a time. It can be heard from far off.
const ST={go:0,sit:1,lie:2,sleep:3,sniff:4,growl:5,eat:6,bite:7,leap:8,down:9,pet:10,beg:11,car:12,shake:13,bark:14};
const DOGS=new Map(),DNAMES=['Bella','Rocky','Luna','Tyson','Kaisa','Buster','Nala','Rex','Molly','Balder','Ronja','Ghost','Pepper','Sam','Tinka','Odin'],DVOICE=['','bark','growl','whine','yelp'];
const DOGMAX=4,DOWN_T=180;let dogId=1,strayT=4,dogNet='';
const USEKEY='KeyF';                                          // the key for what is within reach, held down for the bandage
const isMyDog=d=>!!d.own&&d.own===name,dogName=d=>d.own?d.n:'the dog',dogFood=i=>{const d=ITEMS[i.k];return d.food>4&&!d.booze&&!d.v},meatOf=k=>/^(venison|rabbitm|rabbith|fowl|perch|trout|pike)/.test(k);
const newDog=o=>{const d={id:dogId++,k:0,n:'',own:'',tr:0,x:0,y:0,z:0,yaw:0,hp:100,fd:55,m:'follow',st:0,v:0,vn:0,vk:0,fl:0,car:-1,seat:0,look:0,meal:null,mn:0,aw:0,dn:0,h:null,ph:0,...o};DOGS.set(d.id,d);return d};
function dropDog(id){const d=DOGS.get(id);if(!d)return;for(const o of[d.g,d.gm])if(o){scene.remove(o);o.traverse(q=>q.geometry?.dispose())}DOGS.delete(id)}
function clearDogs(){for(const id of[...DOGS.keys()])dropDog(id);strayT=4;dogNet='';nameOff();marks.delete('dog')}
const dogSay=(s,to)=>{if(!to||to===net.id)log(s);if(to!==net.id&&net.host)net.event({k:'say',s},to)};
const voiceD=(d,k)=>{d.vk=k;d.vn=d.vn%999+1};

// ---- saved with the world ----
const packDogsW=()=>[...DOGS.values()].map(d=>({k:d.k,n:d.n,o:d.own,t:Math.round(d.tr),x:r1(d.x),y:r1(d.y),z:r1(d.z),h:Math.round(d.hp),f:Math.round(d.fd),m:d.m==='stay'?1:0,a:Math.round(d.aw),g:d.h?[r1(d.h.x),r1(d.h.z)]:0}));
const okDogsW=L=>(Array.isArray(L)?L:[]).slice(0,DOGMAX+1).map(d=>({k:clampN(d?.k,0,COATS.length-1,0)|0,n:clean(d?.n),o:d?.o?clean(d.o):'',t:clampN(d?.t,0,100,0),x:clampN(d?.x,-LIM,LIM,0),y:clampN(d?.y,-5,60,0),z:clampN(d?.z,-LIM,LIM,0),h:clampN(d?.h,0,100,100),f:clampN(d?.f,0,100,60),m:d?.m?1:0,a:clampN(d?.a,0,1e7,0),g:Array.isArray(d?.g)?[clampN(d.g[0],-LIM,LIM,0),clampN(d.g[1],-LIM,LIM,0)]:0}));
function loadDogs(L){clearDogs();for(const d of okDogsW(L))newDog({k:d.k,n:d.n,own:d.o,tr:d.t,x:d.x,z:d.z,y:standAt(d.x,d.z,d.y),hp:d.h||40,fd:d.f,m:d.m?'stay':'follow',aw:d.a,h:d.g?{x:d.g[0],z:d.g[1]}:null})}

// ---- the stray ----
const dogSpot=(x,z)=>Math.abs(x)<LIM-4&&Math.abs(z)<LIM-4&&wildOk(x,z,.5)&&!deepWater(x,z);
// a place with houses, near enough to be heard by somebody soon
function strayHome(pl){const L=PLACES.filter(p=>p.danger<2&&!/camp|fort|stronghold|Trading|crash|convoy/i.test(p.n)),near=L.map(p=>[p,pl.reduce((b,q)=>Math.min(b,Math.abs(Math.hypot(p.x-q.x,p.z-q.z)-170)),1e9)]).sort((a,b)=>a[1]-b[1]).slice(0,4);
  for(let i=0;i<90&&near.length;i++){const p=near[Math.random()*near.length|0][0],a=rand(0,6.28),d=rand(.3,1)*(p.r||20),x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d,n=nearD(pl,x,z);if(n<70||n>(i<70?225:420)||!dogSpot(x,z)||!dogSpot(x+2,z)||!dogSpot(x,z+2)||woodAt(x,z)>.3||dangerAt(x,z)>1)continue;return{x,z}}return null}
function strayTick(dt,pl){if((strayT-=dt)>0)return;strayT=5;const all=[...DOGS.values()],s=all.find(d=>!d.own);
  if(s){const n=nearD(pl,s.x,s.z);if(n>330&&!s.tr){const h=strayHome(pl);if(h){Object.assign(s,h,{h,y:height(h.x,h.z)})}}return}
  // one dog for each player, at most
  if(all.length>=Math.min(DOGMAX,pl.length))return;const h=strayHome(pl);if(!h)return;const used=new Set(all.map(d=>d.k)),free=[0,1,2,3].filter(k=>!used.has(k)),names=DNAMES.filter(n=>!all.some(d=>d.n===n));
  newDog({k:one(free),n:one(names),...h,y:height(h.x,h.z),yaw:rand(0,6.28),h,fd:25,m:'stay'})}

// ---- getting about ----
// walk towards (x,z) at speed v. Returns the distance that is left
function dogTo(d,x,z,y,v,dt,near=0){const l=Math.hypot(x-d.x,z-d.z);if(l<=near&&Math.abs((y??d.y)-d.y)<(d.sg?.35:1.5)){d.want=0;return l}d.want=v;const dir=climb(d,{x,z,y:y??d.y},dt)||steer(d,x,z,dt);d.dir=Math.atan2(dir[0],dir[1]);return l}
function dogMove(d,dt){const v=d.want||0;d.want=0;d.sp=lerp(d.sp||0,v,1-Math.exp(-dt*(v>(d.sp||0)?5:9)));if(d.sp<.05&&!v){d.sp=0;d.v=0}
  if(v&&d.dir!==undefined){const o=wrap(d.dir-d.yaw);d.yaw=wrap(d.yaw+clamp(o,-dt*(7+d.sp*.5),dt*(7+d.sp*.5)));if(Math.abs(o)>1.1)d.sp*=Math.exp(-dt*8)}
  else if(d.face!==undefined){const o=wrap(d.face-d.yaw);if(Math.abs(o)>.12){d.yaw=wrap(d.yaw+clamp(o,-dt*4,dt*4));d.tn=1}else d.tn=0}
  const ox=d.x,oz=d.z,s=Math.sin(d.yaw),c=Math.cos(d.yaw),p={x:d.x+s*d.sp*dt,z:d.z+c*d.sp*dt};
  // three circles: the chest, the hind part and the head. None of them goes into a wall
  for(const[f,r]of[[.2,.24],[-.28,.2],[.58,.13]]){const q={x:p.x+s*f,z:p.z+c*f},a=q.x,b=q.z;push(q,d.sg?r*.8:r,d.sg&&f>0?Math.max(d.y,standAt(a,b,d.y+f*.9)):d.y);p.x+=q.x-a;p.z+=q.z-b}
  if(deepWater(p.x,p.z)){p.x=ox;p.z=oz}
  d.x=p.x;d.z=p.z;d.y=standAt(d.x,d.z,d.y);const made=Math.hypot(d.x-ox,d.z-oz)/(dt||1);d.v=d.sp?Math.min(d.sp,made+.05):0;
  if(v&&made<v*.25){d.jam=(d.jam||0)+dt;if(d.jam>.6&&!(d.jam%1>.9))d.path=null}else d.jam=Math.max(0,(d.jam||0)-dt*2)}
// nobody walks through a dog, and it does not walk through anybody: it is the dog that steps aside
function dogAside(d,dt,pl,but){for(const o of[...pl.filter(standing),...[...zeds.values()].filter(z=>upright(z)&&z.id!==but),...[...DOGS.values()].filter(q=>q!==d&&!(q.car>=0)&&!q.aw)]){if(Math.abs(o.x-d.x)>1.6||Math.abs(o.z-d.z)>1.6||Math.abs((o.y||0)-d.y)>1.2)continue;
    for(const f of[.25,-.25,.55]){const X=d.x+Math.sin(d.yaw)*f,Z=d.z+Math.cos(d.yaw)*f,dx=X-o.x,dz=Z-o.z,l=Math.hypot(dx,dz)||.01,R=f>.5?.42:.56;if(l<R){const k=Math.min(R-l,dt*3.2);d.x+=dx/l*k;d.z+=dz/l*k}}}
  for(const c of cars){const s=Math.sin(c.yaw),k=Math.cos(c.yaw),dx=d.x-c.x,dz=d.z-c.z,al=dx*s+dz*k,si=dx*k-dz*s,w=c.K.W/2+.35;if(Math.abs(al)>c.K.half+.5||Math.abs(si)>w||Math.abs(c.y-d.y)>1.5)continue;const q=si<0?-1:1,o=Math.min(w-Math.abs(si),dt*9);d.x+=k*q*o;d.z-=s*q*o}}
// put it down near (x,z), somewhere nobody sees it arrive
function dogNear(d,x,z,a,b,pl){for(let i=0;i<50;i++){const w=rand(0,6.28),r=rand(a,b),X=x+Math.cos(w)*r,Z=z+Math.sin(w)*r;if(!dogSpot(X,Z)||pl.some(p=>{const e=Math.hypot(p.x-X,p.z-Z);return e<9||e<60&&Math.cos(Math.atan2(X-p.x,Z-p.z)-(p.tf??p.face??0))>.2&&inView(p,X,Z)}))continue;Object.assign(d,{x:X,z:Z,y:height(X,Z),path:null,sg:null,jam:0,sp:0});return true}return false}

// ---- danger ----
// the Ox is growled at, but no dog is foolish enough to bite him
const biteable=z=>foeOf(z)&&!TYPES[z.t].boss,foeOf=z=>{if(z.st===3||rides(z))return false;const T=TYPES[z.t];if(!T.gun)return true;if(z.hu)return false;return T.own?wanderOf(z)?.mood==='foe':true},afterUs=(z,pl)=>!!z.h||z.sees&&pl.some(p=>p.id===z.tg)||(z.grace>0||TYPES[z.t].gun&&z.al>0&&z.sees!==false)&&pl.some(p=>p.id===z.tg);
// what it can smell or hear, and what has to be fought. L: whoever it is with
function dogSense(d,L,pl){let w=null,wd=34,f=null,fd=1e9;
  for(const z of zeds.values()){if(Math.abs(z.x-d.x)>36||Math.abs(z.z-d.z)>36||!foeOf(z))continue;const r=Math.hypot(z.x-d.x,z.z-d.z),l=Math.hypot(z.x-L.x,z.z-L.z);if(r<wd){wd=r;w=z}
    if((afterUs(z,pl)&&(l<15||r<7)||z.dgT>0&&r<6)&&Math.abs(z.y-d.y)<2.5&&!isDown(z)&&biteable(z)){const k=Math.min(r,l)+(z.t===2?5:0)+(z.dg&&z.dg!==d.id?4:0);if(k<fd){fd=k;f=z}}}
  d.near_=w;const sic=zeds.get(d.sic);if(sic&&biteable(sic)&&Math.hypot(sic.x-L.x,sic.z-L.z)<45)f=sic;else d.sic=0;
  d.foe=d.hp>30&&d.fd>0&&f?f.id:0;
  if(w&&!d.foe&&!d.sic){const seen=d.smelt??=new Map();if(!(seen.get(w.id)>g.t)){const first=!(d.warnT>g.t);for(const z of zeds.values())if(foeOf(z)&&Math.hypot(z.x-w.x,z.z-w.z)<14)seen.set(z.id,g.t+70);d.al=g.t+3.2;d.at=w.id;voiceD(d,2);
      if(first){d.warnT=g.t+14;const s=dogName(d)+(TYPES[w.t].gun?' growls. Somebody is to the ':' growls at something to the ')+wayOf(d,w);for(const p of pl)if(Math.hypot(p.x-d.x,p.z-d.z)<22)dogSay(s,p.id)}}if(seen.size>60)seen.clear()}}
function hurtDog(d,n){if(d.hp<=0)return;d.hp-=n;d.fl=d.fl%99+1;d.calm=g.t+9;if(d.hp<=0){d.hp=0;d.st=ST.down;d.dn=DOWN_T;d.foe=d.sic=0;voiceD(d,4);dogSay(d.n+' is badly hurt! Use a bandage')}else if(Math.random()<.6)voiceD(d,4)}
// ---- my own dog gets hurt by what I do: shots, blows, blasts, flames and my car. Other people's dogs do not, just as people do not ----
const _dr=new THREE.Vector3(),mineHit=d=>isMyDog(d)&&!d.aw&&d.hp>0&&!(d.car>=0)&&!!d.g;
function dogRay(o,f,max){let best=null,bt=max;for(const d of DOGS.values()){if(!mineHit(d)||Math.hypot(d.x-o.x,d.z-o.z)>max+2)continue;d.g.updateMatrixWorld(true);
    for(const[part,y,z,r,head]of[[d.g.body,-.01,.18,.185],[d.g.loin,0,-.15,.15],[d.g.neck,.1,0,.11],[d.g.head,.03,.06,.12,1]]){part.localToWorld(_dr.set(0,y,z));const x=_dr.x-o.x,h=_dr.y-o.y,w=_dr.z-o.z,tc=x*f.x+h*f.y+w*f.z;if(tc>0&&x*x+h*h+w*w-tc*tc<r*r&&tc-r<bt){bt=Math.max(0,tc-r);best={d,t:bt,head:!!head}}}}return best}
function dogHit(d,n,x,z){sfx('flesh',d.x,d.y+.5,d.z);askDog({a:'hit',i:d.id,d:Math.round(n),dx:r1(x),dz:r1(z)})}
function dogSwing(W,s,c){let b=null,bd=W.range+.2;for(const d of DOGS.values()){if(!mineHit(d)||Math.abs(d.y-me.y)>1.4)continue;for(const f of[-.25,.15,.5]){const x=d.x+Math.sin(d.yaw)*f-me.x,z=d.z+Math.cos(d.yaw)*f-me.z,l=Math.hypot(x,z)||.1;if(l<bd&&(x*s+z*c)/l>.72){bd=l;b=d}}}if(!b)return false;dogHit(b,W.d*(1+level(1)*.05),s,c);blood(b.x,b.y+.55,b.z,6);return true}
function dogRam(c,s,k,v,now){for(const d of DOGS.values()){if(!mineHit(d)||(d.ramT||0)>now||Math.abs(d.y-c.y)>1.5)continue;const x=d.x-c.x,z=d.z-c.z,lz=x*s+z*k,lx=x*k-z*s;if(Math.abs(lz)>c.K.half+.3+v*.03||Math.abs(lx)>c.K.W/2+.2||(lz>0)!==(c.vx*s+c.vz*k>0))continue;d.ramT=now+900;dogHit(d,v*7,k*Math.sign(lx),-s*Math.sign(lx));sfx('bump',d.x,d.y+.4,d.z)}}
function dogBurnt(o,R,f){const who=nameOf(o.by);for(const d of DOGS.values()){const r=Math.hypot(d.x-o.x,d.z-o.z);if(d.own!==who||d.aw||d.car>=0||d.hp<=0||r>R||Math.abs(d.y-o.y)>2.5||!open3(o,d.x,d.y+.5,d.z))continue;ownHurt(d,f(r),(d.x-o.x)/(r||1),(d.z-o.z)/(r||1),o.by)}}
// it yelps, lets go of whatever it had, runs off a little and keeps its tail down until it is petted or a while has passed
function ownHurt(d,n,x,z,by){if(d.hp<=0)return;hurtDog(d,n);d.bt=d.lp=0;d.foe=d.sic=0;d.petT=0;d.meal=d.meal&&null;d.happy=0;d.sorry=g.t+25;d.idle=0;if(!d.sg){const q={x:d.x+x*.22,z:d.z+z*.22};push(q,.24,d.y);d.x=q.x;d.z=q.z}
  if(d.hp>0){voiceD(d,4);d.away=g.t+1.5;d.awA=Math.atan2(x,z);if(!(d.sayT>g.t)){d.sayT=g.t+6;dogSay('You hurt '+d.n,by)}}}
// called for the dead and for people with guns, before they do anything else. True while a dog has hold of them
function dogHold(z,T,dt){if(!(z.dgT>0))return false;z.dgT-=dt;const d=DOGS.get(z.dg);if(!d||d.hp<=0||isDown(z)||z.cl||z.hu||z.dgT<=0){z.dgT=0;return false}
  z.stg=Math.max(0,(z.stg||0)-dt);z.at=Math.max(0,(z.at||0)-dt);z.op=null;z.sc=0;z.x+=(z.kx||0)*dt*.5;z.z+=(z.kz||0)*dt*.5;const k=Math.exp(-7*dt);z.kx*=k;z.kz*=k;push(z,.32,z.y);z.y=standAt(z.x,z.z,z.y);z.v=0;z.yaw=turn(z.yaw,Math.atan2(d.x-z.x,d.z-z.z),dt*4);
  // it strikes back at the dog
  if(T.gun)z.st=0;else z.st=z.at>0?2:1;if(!z.at){z.at=1.5;z.done=0}if(z.at<.75&&!z.done){z.done=1;if(Math.hypot(d.x-z.x,d.z-z.z)<1.9&&Math.random()<(d.st===ST.bite?.5:.2))hurtDog(d,T.gun?9:T.d*.75)}
  return true}
function dogFight(d,z,dt){const r=Math.hypot(z.x-d.x,z.z-d.z),a=Math.atan2(z.x-d.x,z.z-d.z);d.look=clamp(wrap(a-d.yaw),-1.1,1.1);d.idle=0;
  if(d.bt>0){                                                     // teeth in: hold on and shake
    d.bt-=dt;d.st=ST.bite;d.yaw=wrap(d.yaw+clamp(wrap(a-d.yaw),-dt*8,dt*8));z.dgT=Math.max(z.dgT,.25);const X=z.x-Math.sin(d.yaw)*.86,Z=z.z-Math.cos(d.yaw)*.86,k=1-Math.exp(-dt*9);d.x=lerp(d.x,X,k);d.z=lerp(d.z,Z,k);d.sp=d.v=0;push(d,.22,d.y);d.y=standAt(d.x,d.z,d.y);
    if(d.bt<=0){d.bk=rand(.5,.9);d.bs=Math.random()<.5?1:-1}return}
  if(d.lp>0){d.lp-=dt;d.st=ST.leap;d.yaw=wrap(d.yaw+clamp(wrap(a-d.yaw),-dt*9,dt*9));const go=Math.min(6.4*dt,Math.max(0,r-.86));d.x+=Math.sin(a)*go;d.z+=Math.cos(a)*go;push(d,.22,d.y);d.y=standAt(d.x,d.z,d.y);d.v=0;
    if(d.lp<=0){if(r<1.5){d.bt=rand(.65,.95);z.dg=d.id;z.dgT=1.5;z.at=Math.max(z.at||0,1.1);z.done=0;const leg=Math.random()<.5;hitZed(z.id,z.t===2?11:TYPES[z.t].gun?15:18,Math.sin(a)*2.2,Math.cos(a)*2.2,'zed',false,4,leg?4+(Math.random()<.5):2+(Math.random()<.5));d.bn=(d.bn||0)%99+1;if(z.st===3)d.bt=.3}else d.bk=.2}return}
  d.st=ST.go;if(d.bk>0){d.bk-=dt;const w=a+Math.PI+d.bs*.9;dogTo(d,z.x+Math.sin(w)*1.9,z.z+Math.cos(w)*1.9,z.y,3.2,dt,.2);d.face=a;dogMove(d,dt);dogAside(d,dt,[],z.id);return}          // let go, and round to the side
  if(r<2.2&&Math.abs(wrap(a-d.yaw))<.6&&Math.abs(z.y-d.y)<.8){d.lp=.36;if(Math.random()<.5)voiceD(d,2);return}
  if(r<9&&!(d.bkT>g.t)){d.bkT=g.t+rand(1.6,3);voiceD(d,1)}
  dogTo(d,z.x,z.z,z.y,8.2,dt,1.2);d.face=a;dogMove(d,dt)}

// ---- a meal on the ground ----
function dogMeal(d,dt,pl){const M=d.meal;if(!M)return false;M.t+=dt;const r=Math.hypot(M.x-d.x,M.z-d.z),p=pl.find(q=>q.id===M.by);if(M.t>70){d.meal=null;return false}
  if(!d.own&&p&&d.st!==ST.eat){const q=Math.hypot(p.x-M.x,p.z-M.z),shy=lerp(3.2,0,clamp(d.tr/60,0,1));if(q<shy&&!p.cr){d.st=ST.go;d.look=clamp(wrap(Math.atan2(p.x-d.x,p.z-d.z)-d.yaw),-1,1);d.face=Math.atan2(p.x-d.x,p.z-d.z);return true}}      // stand back, or crouch
  if(M.t<.55){d.face=Math.atan2(M.x-d.x,M.z-d.z);return true}
  const a=Math.atan2(M.x-d.x,M.z-d.z);if(r>.68){d.st=ST.go;dogTo(d,M.x-Math.sin(a)*.6,M.z-Math.cos(a)*.6,d.y,d.own?3.4:1.3,dt,.12);if(r<.95&&Math.abs(wrap(a-d.yaw))>.3){d.want=0;d.face=a}d.look=0;if(M.t>25)d.meal=null;return true}
  if(Math.abs(wrap(a-d.yaw))>.3&&d.st!==ST.eat){d.face=a;d.st=ST.go;return true}
  d.st=ST.eat;d.face=a;d.look=0;if((M.e=(M.e||0)+dt)>3.2){d.meal=null;d.st=ST.go;d.fd=clamp(d.fd+M.f*1.3+10,0,100);d.hp=Math.min(100,d.hp+6);d.happy=g.t+6;if(!d.own)dogTrust(d,meatOf(M.k)?46:34,M.by)}
  return true}
function dogTrust(d,n,by){if(d.own)return;d.tr=Math.min(100,d.tr+n);d.h={x:d.x,z:d.z};const who=nameOf(by);if(d.tr<100){dogSay(d.tr>=45?'The dog trusts you more now. Go up to it slowly and pet it':'The dog ate it. Give it a little more',by);return}
  if([...DOGS.values()].filter(q=>q.own===who).length)dogSay('You have two dogs now',by);
  d.own=who;d.oid=by;d.m='follow';d.st=ST.go;d.happy=g.t+12;voiceD(d,1);for(const p of everyone())if(p.id!==by)dogSay(who+' has a dog now: '+d.n,p.id);dogSay('The dog is yours now',by);if(by===net.id)askName(d.id);else net.event({k:'dogn',i:d.id},by)}

// ---- what it does, in every step of the world ----
function simDogs(dt){if(!net.host)return;const all=everyone(),pl=all.filter(p=>!p.safe);if(!pl.length)return;strayTick(dt,pl);
  for(const d of[...DOGS.values()]){if(d.own)ownDog(d,dt,pl);else strayDog(d,dt,pl)}}
const leaderOf=(d,pl)=>pl.find(p=>p.id===d.oid&&nameOf(p.id)===d.own)||pl.find(p=>nameOf(p.id)===d.own)||pl.filter(p=>!p.st).sort((a,b)=>Math.hypot(a.x-d.x,a.z-d.z)-Math.hypot(b.x-d.x,b.z-d.z))[0]||pl[0];
function strayDog(d,dt,pl){let p=null,r=1e9;for(const q of pl){const e=Math.hypot(q.x-d.x,q.z-d.z);if(e<r&&!(q.st===2)){r=e;p=q}}if(!p||r>240){d.v=0;return}
  d.fd=Math.max(15,d.fd-dt*.01);d.h??={x:d.x,z:d.z};
  // it can be heard long before it is seen
  if(r>24&&r<235&&!(d.callT>g.t)){d.callT=g.t+rand(16,30);if(nightK<.8){d.st=ST.bark;d.stT=g.t+1.6;d.look=0;voiceD(d,1);d.again=g.t+.55}for(const q of pl){const e=Math.hypot(q.x-d.x,q.z-d.z);if(e<235&&!(d.told?.[q.id]>g.t)){(d.told??={})[q.id]=g.t+120;dogSay('A dog is barking somewhere to the '+wayOf(q,d),q.id)}}}
  if(d.again&&g.t>d.again){d.again=0;voiceD(d,1)}
  const scared=[...zeds.values()].find(z=>foeOf(z)&&Math.hypot(z.x-d.x,z.z-d.z)<9);if(scared){const a=Math.atan2(d.x-scared.x,d.z-scared.z),w=pickWay(d,a,4);d.meal=null;d.st=ST.go;d.mood=-1;if(w!==null)dogTo(d,d.x+Math.sin(w)*4,d.z+Math.cos(w)*4,d.y,6,dt);dogMove(d,dt);d.hp=100;return}
  if(d.petT>0)return petted(d,dt,pl);
  if(dogMeal(d,dt,pl)){d.mood=0;dogMove(d,dt);return}
  const loud=p.car>=0?16:p.v>5?9:p.v>1.2?(p.cr?0:lerp(5.5,1,clamp(d.tr/70,0,1))):p.cr?0:lerp(2.6,0,clamp(d.tr/50,0,1)),a=Math.atan2(p.x-d.x,p.z-d.z);
  if(r<loud||d.flee>g.t){if(r<loud)d.flee=g.t+1.1;const w=pickWay(d,a+Math.PI+((d.id%2)?.3:-.3),3.5);d.mood=-1;d.st=ST.go;if(w!==null&&Math.hypot(d.x-d.h.x,d.z-d.h.z)<45)dogTo(d,d.x+Math.sin(w)*4,d.z+Math.cos(w)*4,d.y,r<loud*.6?5.5:3,dt);d.look=0;dogMove(d,dt);return}
  if(r<20&&Math.abs(p.y-d.y)<4){                                       // it looks at whoever comes, and the more it trusts them the closer it dares to go
    d.mood=d.tr>=45?0:-1;const want=d.tr>=45?1.5:d.tr>0?4:99;d.look=clamp(wrap(a-d.yaw),-1.1,1.1);d.face=a;if(r>want&&r<13&&p.v<1.5){d.st=ST.go;dogTo(d,p.x-Math.sin(a)*want*.9,p.z-Math.cos(a)*want*.9,p.y,1.1,dt,.25)}else if(Math.abs(wrap(a-d.yaw))<.3)d.st=d.tr>=45?ST.beg:d.tr>0?ST.sit:ST.go;
    if(!(d.whT>g.t)){d.whT=g.t+rand(7,13);voiceD(d,3)}dogMove(d,dt);dogAside(d,dt,pl);return}
  // alone: sniffing about near where it lives
  d.mood=0;d.look=0;d.face=undefined;if(!(d.stT>g.t)){const q=Math.random();d.stT=g.t+rand(3,8);d.go=null;if(nightK>.6&&q<.7){d.st=ST.sleep;d.stT=g.t+30}else if(q<.45){const w=rand(0,6.28),e=rand(2,9),x=d.h.x+Math.cos(w)*e,z=d.h.z+Math.sin(w)*e;d.st=ST.go;if(dogSpot(x,z))d.go=[x,z]}else d.st=one([ST.sniff,ST.sniff,ST.sit,ST.lie])}
  if(d.go){d.st=ST.go;if(dogTo(d,d.go[0],d.go[1],undefined,1.15,dt,.5)<.6||d.jam>1.5)d.go=null}dogMove(d,dt)}
function petted(d,dt,pl){d.petT-=dt;const p=pl.find(q=>q.id===d.pb);if(!p||p.v>1.2&&d.petT<2.2){d.petT=0;return}d.meal=d.meal&&null;const f=p.tf??p.face??0,F_=d.pf??=Math.atan2(d.x-p.x,d.z-p.z),X=p.x+Math.sin(F_)*1.02,Z=p.z+Math.cos(F_)*1.02,l=Math.hypot(X-d.x,Z-d.z);d.face=Math.atan2(p.x-d.x,p.z-d.z);d.look=0;
  const k=Math.min(1,dt*6);if(l>.03){const q={x:lerp(d.x,X,k),z:lerp(d.z,Z,k)};push(q,.22,d.y);d.x=q.x;d.z=q.z;d.y=standAt(d.x,d.z,d.y)}d.sp=d.v=0;const o=wrap(d.face-d.yaw);d.yaw=wrap(d.yaw+clamp(o,-dt*7,dt*7));d.st=ST.pet;
  if(d.petT<=0){d.pf=undefined;d.st=ST.go;d.happy=g.t+8;if(d.own)d.hp=Math.min(100,d.hp+2);else dogTrust(d,28,d.pb)}}
function ownDog(d,dt,pl){const L=leaderOf(d,pl),all=everyone();
  if(d.aw){if(g.t<d.aw)return;const at=hm.h&&!inHome(L.x,L.z,40)?hm.h:L;if(!dogNear(d,at.x,at.z,at===L?24:5,at===L?40:16,pl))return;Object.assign(d,{aw:0,hp:45,fd:Math.max(d.fd,20),m:at===L?'follow':'stay',st:ST.sit,dn:0});dogSay(d.n+(at===L?' found the way back to you':' is back. It waits for you at home'));return}
  if(d.hp<=0){d.st=ST.down;d.v=d.sp=0;d.car=-1;d.y=standAt(d.x,d.z,d.y);if((d.dn-=dt)<0){d.aw=g.t+480;d.meal=null;dogSay(d.n+' limped away to rest. It will find you again')}else if(!(d.whT>g.t)){d.whT=g.t+rand(5,9);voiceD(d,3)}return}
  d.fd=Math.max(0,d.fd-dt/26);if(d.fd<22&&!(d.hgT>g.t)){d.hgT=g.t+70;voiceD(d,3);if(!(d.hgS>g.t)){d.hgS=g.t+300;dogSay(d.n+' is hungry',L.id)}}
  if(!(d.calm>g.t)&&d.hp<100&&d.fd>5)d.hp=Math.min(100,d.hp+dt*.3);d.mood=d.sorry>g.t?-1:0;
  if(d.away>g.t&&!(d.car>=0)){const w=pickWay(d,d.awA,4);d.st=ST.go;d.look=0;if(w!==null)dogTo(d,d.x+Math.sin(w)*4,d.z+Math.cos(w)*4,d.y,5.5,dt);dogMove(d,dt);return}
  // ---- cars: it takes a seat nobody else is using, and moves over when somebody wants it
  const C=L.car>=0&&!L.st?cars[L.car]:null;
  if(d.car>=0){const c=cars[d.car],seatOk=n=>n>0&&!c.seats[n]&&!joSits(c.i,n)&&![...DOGS.values()].some(q=>q!==d&&q.car===d.car&&q.seat===n);if(!seatOk(d.seat)){const n=[3,2,1].find(seatOk);if(n)d.seat=n;else return dogOut(d,c)}
    if(C!==c||d.m==='stay'){if(Math.hypot(c.vx,c.vz)<2.5)return dogOut(d,c)}d.st=ST.car;const p=seatAt(c,d.seat);d.x=p.x;d.z=p.z;d.y=p.y-.5;d.yaw=c.yaw;d.v=d.sp=0;d.foe=0;return}
  const r=Math.hypot(L.x-d.x,L.z-d.z);
  if(d.m==='follow'&&C&&!d.foe){const n=[3,2,1].find(n=>!C.seats[n]&&!joSits(C.i,n)&&![...DOGS.values()].some(q=>q!==d&&q.car===C.i&&q.seat===n)),sp=Math.hypot(C.vx,C.vz);
    if(n){const q=exitSpot(C,n)||[C.x,C.z],e=dogTo(d,q[0],q[1],undefined,7.5,dt,.3);if(sp<2.5&&e<1.4||sp<2.5&&d.jam>1&&e<4){d.car=C.i;d.seat=n;d.st=ST.car;d.path=null;d.jam=0;d.want=0;return}d.st=ST.go;dogMove(d,dt);return dogLost(d,L,r,pl)}
    if(!(d.fullT>g.t)){d.fullT=g.t+60;dogSay('There is no free seat for '+d.n,L.id)}}
  if((d.seT=(d.seT||0)-dt)<0){d.seT=.3;dogSense(d,L,pl)}
  if(d.petT>0&&!d.foe)return petted(d,dt,pl);d.petT=0;
  const z=d.foe?zeds.get(d.foe):null;if(z&&z.st!==3&&(d.m!=='stay'||d.sic||Math.hypot(z.x-d.x,z.z-d.z)<11)){if(!inPost(d.x,d.z)){dogFight(d,z,dt);return}}else if(d.foe){d.foe=0;if(d.sic&&(!z||z.st===3))d.sic=0}
  d.bt=d.lp=d.bk=0;if(dogMeal(d,dt,pl)){dogMove(d,dt);return}
  dogAside(d,dt,pl);
  const w=d.al>g.t?zeds.get(d.at):null,lv=L.v||0;
  if(w&&(lv<2.6||d.m==='stay')&&r<9){const a=Math.atan2(w.x-d.x,w.z-d.z);d.st=ST.growl;d.face=a;d.look=clamp(wrap(a-d.yaw),-1,1);d.idle=0;dogMove(d,dt);return}        // it points the way
  const la=Math.atan2(L.x-d.x,L.z-d.z);d.look=w?clamp(wrap(Math.atan2(w.x-d.x,w.z-d.z)-d.yaw),-1.1,1.1):r<7?clamp(wrap(la-d.yaw),-1,1):0;
  if(d.m==='stay'){d.face=undefined;return dogRest(d,dt,1)}
  // beside and a little behind, each dog on its own side
  const mine=[...DOGS.values()].filter(q=>q.own===d.own).indexOf(d),side=mine%2?-1:1,f=L.face??L.tf??0,far=(d.idle||0)>.4?3.1:lv>.5?1.1:2;
  const fl=Math.abs(L.y-d.y)>(d.sg?.35:1.5);if(r>far||fl){const lead=lv>.5?.35:0,X=lv>.5?L.x+Math.cos(f)*side*-1.15-Math.sin(f)*(1-lead):L.x,Z=lv>.5?L.z-Math.sin(f)*side*-1.15-Math.cos(f)*(1-lead):L.z,e=Math.hypot(X-d.x,Z-d.z),v=(r>11?8.4:r>5?Math.max(lv+2,5.2):r>2.6?Math.max(lv+.8,2.8):Math.max(lv,1.4))*(d.hp<35?.72:1);
    if(e>.35||fl){dogTo(d,X,Z,L.y,d.sg?3.4:fl?4:Math.min(v,Math.max(1.2,e*3+lv*.9)),dt,lv>.5?.3:1.35);d.st=ST.go;d.idle=0;d.face=la;dogMove(d,dt);return dogLost(d,L,r,pl)}}
  d.face=(d.idle||0)<1?undefined:d.face;dogRest(d,dt,0);d.lost=0}
// far behind: a car that drove off, or a ladder. It comes back out of sight of everybody
function dogLost(d,L,r,pl){const gone=r>95||d.jam>4&&r>7;d.lost=gone?(d.lost||0)+.034:0;if(d.lost>(r>95?6:9)&&(L.car<0||L.car===undefined||Math.hypot(cars[L.car]?.vx||0,cars[L.car]?.vz||0)<2)&&dogNear(d,L.x,L.z,26,44,pl))d.lost=0;else if(d.jam>2.5){d.st=ST.sit;d.v=0}}
function dogOut(d,c){const p=exitSpot(c,d.seat)||[c.x+2,c.z];Object.assign(d,{car:-1,x:p[0],z:p[1],y:standAt(p[0],p[1],c.y),yaw:c.yaw,st:ST.shake,stT:g.t+1,sp:0,v:0,idle:0,path:null,sg:null})}
// nothing to do: sit, sniff about, lie down and in the end sleep
function dogRest(d,dt,stay){d.idle=(d.idle||0)+dt;const t=d.idle;if(d.st===ST.shake&&d.stT>g.t){dogMove(d,dt);return}
  if(t<1)d.st=ST.go;else if(!(d.stT>g.t)){d.stT=g.t+rand(5,11);const q=Math.random();d.st=t>55&&!(d.near_)?ST.sleep:t>20?(q<.75?ST.lie:ST.sit):q<.2?ST.sniff:q<.28?ST.shake:d.fd<35&&q<.7&&!stay?ST.beg:ST.sit;if(d.st===ST.shake)d.stT=g.t+1;if(d.st===ST.sleep)d.stT=g.t+25}
  if(d.happy>g.t&&d.st===ST.sleep)d.st=ST.sit;dogMove(d,dt)}

// ---- what people ask of it. Everyone asks the host ----
const askDog=e=>net.host?hostDog(e,net.id):net.event({k:'dog',...e});
function hostDog(e,from){const p=everyone().find(q=>q.id===from);if(!p||p.st)return;const who=nameOf(from);
  if(e.a==='call'){const mine=[...DOGS.values()].filter(d=>d.own===who&&!d.aw&&d.hp>0);if(!mine.length)return;let T=null;if(Number.isInteger(e.z)){const z=zeds.get(e.z);if(z&&biteable(z)&&Math.hypot(z.x-p.x,z.z-p.z)<45)T=z}
    if(T){for(const d of mine)if(d.hp>30&&!(d.car>=0)){d.sic=T.id;d.seT=0;d.m='follow';voiceD(d,1)}dogSay(mine.length>1?'Your dogs attack':mine[0].n+' attacks',from);return}
    const here=mine.filter(d=>d.m==='follow'&&(Math.hypot(d.x-p.x,d.z-p.z)<9||d.car>=0)),stay=e.w==='stay'||e.w!=='come'&&here.length===mine.length;
    for(const d of mine){d.m=stay?'stay':'follow';d.sic=0;d.foe=0;d.idle=stay?1.1:0;d.stT=0;d.happy=g.t+2;d.oid=from;if(stay){d.st=ST.sit;d.stT=g.t+8}}dogSay((mine.length>1?'Your dogs ':mine[0].n+' ')+(stay?(mine.length>1?'wait here':'waits here'):(mine.length>1?'come with you':'comes with you')),from);return}
  const d=DOGS.get(e.i);if(!d||d.aw||d.car>=0)return;const r=Math.hypot(d.x-p.x,d.z-p.z);
  if(e.a==='hit'){if(d.own===who)ownHurt(d,clamp(F(e.d),0,200),clamp(F(e.dx),-1,1),clamp(F(e.dz),-1,1),from);return}
  if(e.a==='food'){const it=okItem({k:e.f,n:1});if(!it||!dogFood(it))return;if(r>12||d.meal||d.hp<=0){from===net.id?receive(it,true):net.event({k:'got',it},from);return}
    const a=Math.atan2(d.x-p.x,d.z-p.z),l=d.own?Math.max(.75,Math.min(r-.7,1.3)):clamp(r*.5,1,3),q={x:p.x+Math.sin(a)*l,z:p.z+Math.cos(a)*l};push(q,.2,p.y);d.mn=d.mn%999+1;d.meal={k:it.k,x:q.x,z:q.z,t:0,f:ITEMS[it.k].food,by:from}}
  else if(e.a==='pet'&&r<2.6&&d.hp>0&&!(d.petT>0)&&(d.own||d.tr>=45)){d.petT=2.6;d.sorry=0;d.pb=from;d.pf=undefined}
  else if(e.a==='band'&&r<2.6&&d.hp<100){const was=d.hp<=0;d.hp=Math.min(100,d.hp+50);d.happy=g.t+6;if(was){d.st=ST.shake;d.stT=g.t+1;d.idle=0;d.m='follow';voiceD(d,1)}}
  else if(e.a==='name'&&d.own===who){const n=clean(e.n);if(n&&String(e.n||'').trim())d.n=n}}
// said or typed near it: "sit", "stay", "come", or a new name
function dogHears(id,s){const p=everyone().find(q=>q.id===id);if(!p)return false;const D=[...DOGS.values()].filter(d=>d.own===nameOf(id)&&!d.aw&&Math.hypot(d.x-p.x,d.z-p.z)<35);if(!D.length)return false;s=String(s).toLowerCase();
  const m=/(?:your name is|i(?:'| wi)ll call you|you(?:'| a)re called|du heter|jeg kaller deg)\s+([\p{L}\d' -]{1,14})/iu.exec(s),named=D.some(d=>s.includes(d.n.toLowerCase())),bare=s.split(/\s+/).length<4;
  if(m&&D.length===1&&!hearsW(p)){D[0].n=clean(m[1].trim().replace(/^./,c=>c.toUpperCase()));dogSay('The dog is called '+D[0].n+' now',id);return true}
  const w=/\b(stay|sit|wait|bli|sitt|vent)\b/.test(s)?'stay':/\b(come|follow|here|kom|hit)\b/.test(s)?'come':'';if(!w||!named&&!(bare&&!hearsW(p)&&!banditBy(p)?.hu))return false;hostDog({a:'call',w},id);return true}
const dogChat0=heardChat;heardChat=function(id,s,key){if(key===undefined&&dogHears(id,s))return;return dogChat0(id,s,key)};
const dogVoice0=heardVoice;heardVoice=function(id,s){return dogHears(id,s)||dogVoice0(id,s)};
const event4=net.on.event;
net.on.event=(from,e)=>{if(e?.k==='dog'){if(net.host&&mode!=='menu'&&mates.has(from))hostDog({a:String(e.a),i:F(e.i),f:String(e.f||''),n:String(e.n||''),w:String(e.w||''),z:e.z,d:F(e.d),dx:F(e.dx),dz:F(e.dz)},from);return}if(!net.host&&e?.k==='dogn'){askName(F(e.i));return}event4(from,e)};
// other survivors have not seen one for a long time
Object.assign(WS,{dog:['Is that a dog? A real dog?','You have a dog! Can I say hello to it?','Good dog. Oh, I have missed that','That dog eats better than we do, I bet','Keep that dog close. They hear the dead before we do']});
let dogTalkT=0;
function dogTalk(){if(g.t<dogTalkT)return;dogTalkT=g.t+2;for(const d of DOGS.values())if(d.own&&!d.aw&&d.hp>0)for(const z of zeds.values())if(TYPES[z.t].own&&z.st===0&&!z.hu&&Math.hypot(z.x-d.x,z.z-d.z)<7){const w=wanderOf(z);if(w&&w.mood==='friend'&&!w.dogSaid&&!w.feud&&g.t-w.said>4){w.dogSaid=1;sayW(w,z,one(WS.dog));return}}}

// ---- over the network: a few numbers for each ----
const packDogs=()=>[...DOGS.values()].map(d=>[d.id,d.k,d.st,Math.round(d.x*50),Math.round(d.z*50),Math.round(d.y*20),Math.round(d.yaw*50),Math.round(d.v*10),d.vn,d.vk,Math.ceil(d.hp),Math.round(d.fd),Math.round(d.tr),(d.m==='stay'?1:0)|(d.aw?2:0)|(d.mood<0?4:0)|(d.happy>g.t?8:0),d.n,d.own,d.car,d.seat,Math.round((d.look||0)*20),d.fl,d.mn,d.meal?[d.meal.k,Math.round(d.meal.x*50),Math.round(d.meal.z*50),d.meal.by]:0,d.bn||0]);
function takeDogs(L){if(!Array.isArray(L))return;const got=new Set();for(const r of L.slice(0,DOGMAX+1)){const id=F(r[0])|0;got.add(id);let d=DOGS.get(id);const x=F(r[3])/50,z=F(r[4])/50,f=F(r[13])|0;if(!d){d=newDog({id,x,z,y:F(r[5])/20,yaw:F(r[6])/50,vn:F(r[8]),fl:F(r[19]),mn:F(r[20])});d.bn=F(r[22]);d.seenV=d.vn}
    Object.assign(d,{k:clamp(F(r[1])|0,0,COATS.length-1),st:clamp(F(r[2])|0,0,14),tx:x,tz:z,ty:F(r[5])/20,tyaw:F(r[6])/50,v:F(r[7])/10,vn:F(r[8]),vk:clamp(F(r[9])|0,0,4),hp:F(r[10]),fd:F(r[11]),tr:F(r[12]),m:f&1?'stay':'follow',aw:f&2?1e9:0,mood:f&4?-1:0,happy:f&8?1e9:0,n:clean(r[14]),own:r[15]?clean(r[15]):'',car:clamp(F(r[16])|0,-1,cars.length-1),seat:clamp(F(r[17])|0,0,3),look:F(r[18])/20,fl:F(r[19]),mn:F(r[20]),bn:F(r[22])});
    const M=r[21];d.meal=Array.isArray(M)&&Object.hasOwn(ITEMS,M[0])?{k:M[0],x:F(M[1])/50,z:F(M[2])/50,by:M[3]}:null}
  for(const id of[...DOGS.keys()])if(!got.has(id))dropDog(id)}

// ---- drawing and sound ----
SFX.bark=[{ref:11,max:240,len:.5,echo:.35},(q,t,e)=>{const p=e||1;os(q,t,.34,.15,430*p,{type:'sawtooth',to:210*p,lp:1500});nz(q,t,.4,.13,900*p,{to:420,q:1.2});os(q,t+.01,.2,.1,760*p,{type:'triangle',to:330*p})}];
SFX.growl=[{ref:3,max:26,len:1.5},(q,t,e)=>{const p=e||1;for(let i=0;i<34;i++){const a=Math.sin(i/34*Math.PI),x=t+i*.038+rand(0,.006);os(q,x,.1*a,.05,rand(74,92)*p,{type:'sawtooth',lp:520});nz(q,x,.07*a,.035,330*p,{q:1.4})}}];
SFX.whine=[{ref:3,max:30,len:.8},(q,t,e)=>{const p=e||1;os(q,t,.1,.3,820*p,{to:1180*p,a:.06});os(q,t+.28,.09,.32,1150*p,{to:640*p,a:.03})}];
SFX.yelp=[{ref:5,max:60,len:.5},(q,t,e)=>{const p=e||1;os(q,t,.26,.09,760*p,{type:'triangle',to:1500*p});os(q,t+.08,.24,.16,1480*p,{type:'triangle',to:620*p})}];
SFX.pant=[{ref:1.5,max:9,len:1.2},(q,t)=>{for(let i=0;i<5;i++){nz(q,t+i*.23,.07,.09,1700,{q:.9,a:.02});nz(q,t+.11+i*.23,.045,.08,1100,{q:.9,a:.02})}}];
SFX.whistle=[{ref:6,max:70,len:.8},(q,t)=>{os(q,t,.13,.2,1750,{to:2500,a:.02});os(q,t+.22,.15,.34,2100,{to:3100,a:.02});nz(q,t,.03,.5,2600,{q:3,a:.05})}];
useRec('bark','dog',.95,{pitch:1,tune:.05});
// what it eats lies on the ground until it is gone
function mealView(d,dt){const M=d.meal;if(d.mnS!==d.mn||!M){if(d.gm&&(!M||d.mnS!==d.mn)){for(let i=flies.length-1;i>=0;i--)if(flies[i].o===d.gm)flies.splice(i,1);scene.remove(d.gm);d.gm=null}}
  if(!M)return;if(!d.gm){d.mnS=d.mn;const o=d.gm=itemModel(M.k),y=floorAt(M.x,M.z,d.y+.3)+.07;o.position.set(M.x,y,M.z);o.scale.setScalar(.9);scene.add(o);d.me=0;const p=people().find(p=>(p===me?net.id:p.id)===M.by);if(p){flies.push({o,p,t:0,T:.55,a:handAt(p),b:o.position.clone(),q:o.rotation.clone(),s:.9});o.position.copy(flies[flies.length-1].a)}}
  if(d.st===ST.eat){d.me+=dt;d.gm.scale.setScalar(.9*clamp(1.15-d.me/3.3,.12,1));if((d.chT=(d.chT||0)-dt)<0){d.chT=.5;sfx('eat',d.x,d.y+.2,d.z,{v:.22});puff(M.x,d.y+.08,M.z,2)}}}
const _ds=V(0,0,0);
function dogView(dt){const t=g.t;
  for(const d of DOGS.values()){
    if(!net.host&&d.tx!==undefined&&!(d.car>=0)){const k=1-Math.exp(-dt*12);if(Math.hypot(d.tx-d.x,d.tz-d.z)>6){d.x=d.tx;d.z=d.tz;d.y=d.ty}d.x=lerp(d.x,d.tx,k);d.z=lerp(d.z,d.tz,k);d.yaw=wrap(d.yaw+wrap(d.tyaw-d.yaw)*Math.min(1,dt*11));d.y=lerp(d.y,standAt(d.x,d.z,d.ty),.5)}
    if(d.g&&d.gk!==d.k){scene.remove(d.g);d.g=null}if(!d.g){d.g=dogModel(d.k);d.gk=d.k;d.g.kind=d.k;d.g.seed=d.id*1.7;scene.add(d.g);d.flS=d.fl;d.vnS=d.seenV??d.vn;d.bnS=d.bn;d.vx_=d.x;d.vy_=d.y}
    const m=d.g,r=Math.hypot(d.x-cam.position.x,d.z-cam.position.z);m.visible=!d.aw&&r<Math.min(120,scene.fog.far);mealView(d,dt);
    if(d.vnS!==d.vn){d.vnS=d.vn;if(!d.aw){const p=[.86,.92,1,1.16][d.k];sfx(DVOICE[d.vk]||'bark',d.x,d.y+.6,d.z,{e:p});if(d.vk===1||d.vk===4)m.bt=.26}}
    if(d.bnS!==d.bn){d.bnS=d.bn;sfx('growl',d.x,d.y+.7,d.z,{e:1.25});sfx('flesh',d.x+Math.sin(d.yaw)*.8,d.y+.9,d.z+Math.cos(d.yaw)*.8);blood(d.x+Math.sin(d.yaw)*.75,d.y+.85,d.z+Math.cos(d.yaw)*.75,6)}
    if(d.flS!==d.fl){d.flS=d.fl;m.fl=1;blood(d.x,d.y+.5,d.z,5)}
    if(!m.visible)continue;m.collar.visible=!!d.own;
    // the height is smoothed, so that it goes up steps and kerbs without a jump
    d.sy=d.sy===undefined||Math.abs(d.sy-d.y)>1?d.y:lerp(d.sy,d.y,1-Math.exp(-dt*12));const s=Math.sin(d.yaw),c=Math.cos(d.yaw);let slope=0;
    const C=d.car>=0?cars[d.car]:null;
    if(C){const q=C.K.seats[d.seat];C.g.updateMatrixWorld();m.position.copy(C.g.localToWorld(_ds.set(q[0]*.98,q[1]-.13,q[2]+.03)));m.quaternion.copy(C.g.quaternion);d.sy=m.position.y}
    else{const a=standAt(d.x+s*.26,d.z+c*.26,d.y+.2),b=standAt(d.x-s*.3,d.z-c*.3,d.y+.2);slope=Math.abs(a-b)<.5?clamp((a-b)/.56,-.6,.6):0;d.sl=lerp(d.sl||0,slope,1-Math.exp(-dt*10));const mid=(Math.max(a,d.y-.25)+Math.max(b,d.y-.25))/2;m.position.set(d.x,lerp(d.sy,Math.abs(mid-d.y)<.3?mid:d.sy,.6),d.z);m.rotation.set(0,d.yaw,0);m.inn.rotation.x=d.st===ST.down?0:-Math.atan(d.sl)*.7}
    if(C)m.inn.rotation.x=0;
    // close to somebody it looks up at their face
    let up=0;const who=d.look&&!(d.st===ST.growl)?people().find(p=>Math.hypot(p.x-d.x,p.z-d.z)<3.2):null;if(who){const e=Math.hypot(who.x-d.x,who.z-d.z);up=-clamp(Math.atan2((who===me&&me.cr?1:1.45)-.75,e),0,.75)}
    d.lk=lerp(d.lk||0,d.look||0,1-Math.exp(-dt*7));d.up=lerp(d.up||0,up,1-Math.exp(-dt*5));d.wg=lerp(d.wg||0,d.st===ST.growl||d.foe||d.mood<0?0:d.happy>t?1:who&&d.own?.5:d.st===ST.beg?.7:.12,1-Math.exp(-dt*4));d.hot=clamp((d.hot||0)+(d.v>4?dt*.25:-dt*.05),0,1);
    const v=d.st===ST.go?(d.tn&&d.v<.1?.5:d.v):0;dogPose(m,d.st,v,t,dt,{look:d.lk,lookUp:d.up,wag:d.wg,mood:d.mood,slope:0,limp:d.hp<35&&d.own?1:0,pant:d.hot>.45&&d.st!==ST.growl,tilt:who?Math.sin(t*.37+d.id)>.8?.3:0:0,near:who?1:0});
    if(d.hot>.45&&r<9&&(d.paT=(d.paT||0)-dt)<0){d.paT=1.6;sfx('pant',d.x,d.y+.6,d.z)}
    // paws on the ground
    if(d.v>2&&r<18){const n=Math.floor(m.ph*2);if(n!==d.stp){d.stp=n;sfx('step',d.x,d.y,d.z,{v:.1})}}}
  if(net.host)dogTalk()}
function dogTags(){let mark=null;for(const d of DOGS.values()){if(d.aw||!d.own)continue;const r=Math.round(Math.hypot(d.x-me.x,d.z-me.z)),mine=isMyDog(d);if(mine&&(d.m==='stay'||d.hp<=0||r>40))mark=d;
    if(d.car>=0&&d.car===me.car)continue;if(d.hp<=0)tag('dog'+d.id,d.x,d.y+.75,d.z,d.n+' needs help'+(r>12?' '+r+' m':''),'#ff8b6e');else if(mine?r>14:r>4&&r<14)tag('dog'+d.id,d.x,d.y+1.15,d.z,d.n+(r>14?' '+r+' m':''),d.hp<35?'#ff8b6e':'#e8dcb8')}
  const key=mark?mark.n+Math.round(mark.x/3)+'_'+Math.round(mark.z/3):'';if(key!==dogNet){dogNet=key;if(mark)marks.set('dog',{x:mark.x,z:mark.z,n:mark.n,c:'#e8dcb8'});else marks.delete('dog');mapDraw=0}}

// ---- what I can do with it ----
let bandT=0,banding=null;
const foodForDog=()=>{let b=null,bs=1e9;for(const i of me.items){if(!dogFood(i))continue;const d=ITEMS[i.k],s=(meatOf(i.k)?d.ill?0:25:45)+d.food+(d.val||0);if(s<bs){bs=s;b=i}}return b};
// only when I look at it: it is always at my heels, and must not get in the way of everything else
function dogNearMe(){near.dog=null;if(me.fi||me.car>=0||inFight())return;let b=null,bd=1e9;
  for(const d of DOGS.values()){if(d.aw||d.car>=0||Math.abs(d.y-me.y)>1.6)continue;const dx=d.x-me.x,dz=d.z-me.z,r=Math.hypot(dx,dz),see=(dx*Math.sin(me.yaw)+dz*Math.cos(me.yaw))/(r||1),hurt=d.own&&d.hp<60&&count('band')>0;
    const put=(a,say,w=0)=>{const f={dog:{a,d,say}};act1('dog',a+d.id,r+w,f,d.x,d.y+.6,d.z);if(r+w<bd){bd=r+w;b=f.dog}};
    if(d.own&&d.hp<=0){if(r<2.1)put(hurt?'band':'none',hurt?'Hold F to bandage '+d.n:d.n+' needs a bandage',-3);continue}
    if(r<2.3&&see>.8||r<1.2&&see>.3){if(hurt)put('band','Hold F to bandage '+d.n,-1);if(d.own||d.tr>=45)put('pet','F: pet '+dogName(d),0)}
    if(d.meal)continue;const f=d.own?r<2.3&&see>.8&&d.fd<80?foodForDog():null:r<11&&see>.85?foodForDog():null;if(f)put('food','F: give '+dogName(d)+' '+itemName(f.k,1),d.own?d.fd<35?-.5:.3:d.tr>=45?.6:-.1);else if(!d.own&&r<11&&see>.85&&d.tr<45)put('none','The dog looks hungry. Find it some food',.2)}
  if(b&&!ACTK.some(k=>k!=='dog'&&near[k]))near.dog=b;else if(b?.a==='band'&&b.d.hp<=0){for(const k of ACTK)near[k]=null;near.dog=b}}
function dogTip(){const q=near.dog;return q?banding?'Bandaging '+q.d.n+' '+Math.min(100,Math.round(bandT/2*100))+'%':q.say:''}
// I move in close enough to reach it, and never to where its legs are when it lies down
function kneelBy(d,dt){const low=d.hp<=0,s=Math.sin(d.yaw),c=Math.cos(d.yaw),X=d.x-s*.06,Z=d.z-c*.06,back=Math.atan2(-c,s),x0=me.x,z0=me.z,r0=Math.hypot(me.x-X,me.z-Z);let a=wrap(Math.atan2(me.x-X,me.z-Z)-back);
  const A=low?clamp(a,-.6,.6):a,off=Math.abs(A-a);a+=clamp(A-a,-dt*3,dt*3);const R=off>.5?1.15:low?.56:.66,r=r0+clamp(R-r0,-dt*2.2,dt*2.2);
  me.x=X+Math.sin(a+back)*r;me.z=Z+Math.cos(a+back)*r;push(me,.34,me.y);me.vx=me.vz=0;const v=Math.hypot(me.x-x0,me.z-z0)/Math.max(dt,.001);if(v>.25&&v<6)me.v=v;
  me.face=turn(me.face,Math.atan2(X-me.x,Z-me.z),dt*9);return v<.25||Math.abs(r-R)<.05&&off<.1}
// the key is held: the bandage
function dogHoldKey(dt,on){const q=near.dog;if(q?.a==='band'&&on(USEKEY)){const there=kneelBy(q.d,dt);if(banding!==q.d.id){if(!there)return;banding=q.d.id;bandT=0;gesture('dogband')}if((bandT+=dt)>2){keys.delete(USEKEY);banding=null;if(count('band')){lose('band',1);learn(3,14);askDog({a:'band',i:q.d.id});log('Bandaged '+q.d.n)}}}else{if(banding&&me.gk==='dogband')gesture('');banding=null}}
// the key is pressed. True if it was for the dog
function dogKey(){const q=near.dog;if(!q)return false;const d=q.d;if(q.a==='band'||q.a==='none')return true;me.face=Math.atan2(d.x-me.x,d.z-me.z);
  if(q.a==='pet'){gesture('dogpet');askDog({a:'pet',i:d.id})}
  else if(q.a==='food'){const f=foodForDog();if(!f)return true;lose(f.k,1);gesture('dogfood');askDog({a:'food',i:d.id,f:f.k})}
  return true}
// K: come, wait here, or at whoever I aim at: attack
function dogCall(){const mine=[...DOGS.values()].filter(d=>isMyDog(d)&&!d.aw);if(me.st)return;if(!mine.length){log('You have no dog. Listen for barking');return}let z;if(me.aim){const p=aimPing();if(p.i!==undefined)z=p.i}
  const wait=z===undefined&&mine.every(d=>d.m==='follow'&&d.hp>0&&(d.car>=0||Math.hypot(d.x-me.x,d.z-me.z)<9));if(mayGest())gesture(z!==undefined?'em_point':wait?'dogstay':'whistle');if(z===undefined&&!wait)sfx('whistle');askDog({a:'call',z})}
addEventListener('keydown',e=>{if(e.code!=='KeyK'||e.repeat||!playing||ui||mode==='menu'||me.car>=0||typing(e)||e.ctrlKey||e.metaKey||e.altKey)return;dogCall()});

// ---- its name ----
const nameBox=el('div'),nameIn=el('input');nameBox.id='dogname';nameIn.type='text';nameIn.maxLength=14;nameIn.autocomplete='off';nameIn.spellcheck=false;nameIn.setAttribute('aria-label','Name of your dog');nameBox.hidden=true;
{const s=el('style','','#dogname{position:fixed;left:50%;top:24%;transform:translateX(-50%);width:min(380px,90vw);box-sizing:border-box;background:#141815f2;border-radius:4px;padding:16px 20px;z-index:6}#dogname h3{margin:0 0 8px;font-size:24px}#dogname p{margin:8px 0 0;font-size:16px;color:#cdd4cc}#dogname input{display:block;width:100%;box-sizing:border-box;font-size:20px}');document.head.append(s);
  const p=el('p');p.append(el('kbd','','Enter'),document.createTextNode(' to save. '),el('kbd','','K'),document.createTextNode(' makes it wait or come. Aim at an enemy and press it to attack.'));nameBox.append(el('h3','','What is your dog called?'),nameIn,p);document.body.append(nameBox)}
let nameFor=0;
function askName(id){const d=DOGS.get(id);if(mode==='menu'||ui||!playing){if(d)log('Your dog is called '+d.n);return}nameFor=id;nameIn.value=d?.n||'';nameBox.hidden=false;keys.clear();fire=me.aim=false;nameIn.focus();nameIn.select()}
function nameOff(){nameFor=0;nameBox.hidden=true;nameIn.blur()}
nameIn.addEventListener('keydown',e=>{e.stopPropagation();if(e.code==='Enter'||e.code==='NumpadEnter'){e.preventDefault();const n=nameIn.value.trim();if(n)askDog({a:'name',i:nameFor,n});log((n?clean(n):'It')+' is a good name');nameOff()}else if(e.code==='Escape'||e.code==='Tab'){e.preventDefault();nameOff()}});
nameIn.addEventListener('blur',()=>{nameBox.hidden=true});

// ---- and how I move when I do it ----
Object.assign(GEST,{dogpet:2.6,dogfood:1.1,dogband:2.1,whistle:1.1,dogstay:1.2});
const gesturePose2=gesturePose,_dh=new THREE.Vector3(),_dc=new THREE.Vector3();
// the dog in front of whoever has the body m, and a spot on it as the hands see it: out = how far outside its middle, towards the chest
function dogBy(m){let b=null,bd=2.2;const p=m.g.position;for(const d of DOGS.values())if(d.g?.visible&&!(d.car>=0)){const r=Math.hypot(d.g.position.x-p.x,d.g.position.z-p.z);if(r<bd&&Math.abs(d.g.position.y-p.y)<1){bd=r;b=d.g}}if(b){b.updateMatrixWorld(true);m.g.updateMatrixWorld(true)}return b}
function dogAt(m,part,x,y,z,out){part.localToWorld(_dh.set(x,y,z));if(out){m.up.localToWorld(_dc.set(0,.3,.1)).sub(_dh).normalize();_dh.addScaledVector(_dc,out)}return m.up.worldToLocal(_dh)}
gesturePose=function(m,k,p,t,v){if(!/^(dog|whistle)/.test(k))return gesturePose2(m,k,p,t,v);
  hideArms(m);const w=pulse(0,.16,.84,1,p),h=(S,x,y,z,q=w)=>{const o=S==='R'?-.23:.23;hand(m,S,V(lerp(o,x,q),lerp(-.06,y,q),lerp(.05,z,q)))},still=v<.6?1:0;
  if(k==='dogpet'){const a=Math.sin(t*5.2),b=Math.cos(t*5.2);squat(m,w*still,.42);m.head.rotation.x=.22*w;const D=dogBy(m);
    if(D){let q=dogAt(m,D.head,.02,.1,-.03+a*.05,0);h('R',q.x,q.y,q.z);q=dogAt(m,D.neck,-.13,.1+b*.03,.02,0);h('L',q.x,q.y,q.z)}else{h('R',-.05+a*.025,.13,.5);h('L',.13,.02-a*.02,.5)}m.Rh.rotation.set(-.35*w,0,.15*w)}
  if(k==='dogfood'){const f=ease(.3,.6,p);squat(m,w*still*.55,.3);m.head.rotation.x=.18*w;h('R',-.14,lerp(.26,.1,f),lerp(.14,.56,f));holdProp(m,'')}
  if(k==='dogband'){const a=t*7,D0=dogBy(m)?.s===ST.down;squat(m,w*still*1.4,D0?.95:.6);m.head.rotation.x=.3*w;const D=dogBy(m);
    if(D){let q=dogAt(m,D.body,0,Math.sin(a)*.05,.02+Math.cos(a)*.05,.17);h('R',q.x-.04,q.y,q.z);q=dogAt(m,D.body,0,0,-.12,.15);h('L',q.x+.06,q.y,q.z)}else{h('R',-.05+Math.cos(a)*.07,-.06+Math.sin(a)*.07,.48);h('L',.1,-.08,.48)}holdProp(m,'band',.5)}
  if(k==='whistle'){m.head.rotation.x=-.12*w;h('R',-.03,.5,.2);m.Rh.rotation.set(-1.3*w,1.1,0)}
  if(k==='dogstay'){const f=pulse(.1,.35,.75,1,p);m.head.rotation.x=.12*w;h('R',-.15,.26,.5,f);m.Rh.rotation.set(-1.4*f,0,0)}};
setTimeout(()=>Object.defineProperty(Object.assign(GF,{dogModel,dogPose,DOGS,newDog,dropDog,simDogs,dogView,hostDog,askDog,dogKey,dogCall,dogHears,packDogsW,loadDogs,clearDogs,hurtDog,strayHome,dogSt:ST,askName,dogFood}),'strayT',{get:()=>strayT,set:v=>strayT=v}),0);
