// Things you throw: grenade, petrol bomb, noise lure and flare. G throws, T picks the next kind.
// Everyone flies the same throw from the same start. The host decides what it does to zombies, and each player what it does to themselves.
const THR=['grenade','molotov','lure','flare','tnt'],thrown=[];
Object.assign(ITEMS,{
  grenade:{n:'grenade',thr:1,max:3,val:45,t:'Press G to throw it. It goes off after three seconds, so mind where you stand. The bang draws zombies.'},
  molotov:{n:'petrol bomb',thr:1,max:3,val:20,t:'Press G to throw it. Breaks where it lands and burns there for a while.'},
  lure:{n:'noise lure',thr:1,max:3,val:18,t:'Press G to throw it. Zombies go to the beeping and leave you alone.'},
  tnt:{n:'blasting charge',thr:1,max:2,val:30,t:'Press G to throw it. It goes off after four seconds, harder than a grenade. From the blue box in the quarry.'},
  flare:{n:'flare',thr:1,max:3,val:12,t:'Press G to throw it. A red light for a minute, marked on the map for everyone.'}});
RECIPES.splice(-1,0,{k:'molotov',n:3,need:{empty:3,cloth:3,fuel:1}},{k:'lure',n:1,need:{scrap:3}});
for(const[k,L]of Object.entries({mil:[['grenade',1,.35],['flare',1,.35]],locker:[['grenade',1,.2],['flare',1,.4],['lure',1,.2]],armory:[['grenade',2,.8]],supply:[['grenade',2,.6],['flare',1,.4]],
  crate:[['grenade',1,.15],['flare',1,.3],['molotov',1,.25]],trunk:[['flare',1,.9],['molotov',1,.25]],town:[['flare',1,.3],['lure',1,.3]],woodbox:[['lure',1,.25],['molotov',1,.2]],cupboard:[['lure',1,.15]]}))if(FIND[k])FIND[k].push(...L);
Object.assign(MORE_MODELS,{
  tnt:b=>{for(const[x,z]of[[-.036,0],[.036,0],[0,.06]])b.cyl(x,0,z,.034,.034,.24,'#b8392a',9);for(const y of[-.06,.07])b.cyl(0,y,.022,.082,.082,.022,'#26282a',12);b.cyl(0,.15,.02,.006,.006,.08,'#d8d0bc',5);b.cyl(.012,.2,.02,.006,.006,.04,'#d8d0bc',5,1,.5);return b},
  grenade:b=>{b.loft([[-.07,.05,.05,0],[-.045,.09,.09,0],[.02,.095,.095,0],[.055,.06,.06,0]],'#4b5630',10,ID,.9);for(const y of[-.025,.012])b.cyl(0,y,0,.048,.048,.007,'#2f3620',10);b.cyl(0,.07,0,.022,.025,.035,'#8b9092',8);b.box(.028,.05,0,.014,.09,.018,'#8b9092',0,0);b.cyl(-.03,.088,0,.018,.018,.006,'#c79a3f',8,1,Math.PI/2);return b},
  molotov:b=>{b.cyl(0,-.03,0,.048,.048,.15,'#4f6b3a',10);b.cyl(0,-.045,0,.05,.05,.07,'#b8862c',10);b.cyl(0,.065,0,.018,.04,.04,'#4f6b3a',10);b.cyl(0,.105,0,.018,.018,.05,'#4f6b3a',8);b.box(0,.145,0,.034,.04,.03,'#d8d0bc');b.box(.014,.18,0,.022,.05,.018,'#c9bfa6');return b},
  lure:b=>{b.box(0,0,0,.12,.08,.07,'#8a8f90');b.box(0,0,.037,.09,.055,.004,'#2c3033');for(let i=0;i<3;i++)b.box(0,-.016+i*.016,.041,.07,.005,.002,'#7b8185');b.box(.035,.052,0,.022,.022,.022,'#c8402c');for(const s of[-1,1])b.cyl(s*.066,.005,0,.026,.026,.016,'#c79a3f',10,1,0,Math.PI/2);return b},
  flare:b=>{b.cyl(0,0,0,.022,.022,.2,'#b8382a',10);b.cyl(0,.115,0,.025,.025,.035,'#d8d0bc',10);b.cyl(0,-.11,0,.026,.026,.025,'#212427',10);return b}});
Object.assign(SFX,{
  boom:[{ref:24,max:420,echo:1,len:2.5,slow:1,air:.012},(q,t)=>{bang(q,t,1.4,120,700,1);nz(q,t,.8,1.4,300,{type:'lowpass',to:60});crackle(q,t+.08,.25,14,1400,.7)}],
  glass:[{ref:6,max:80,len:.9,echo:.2},(q,t)=>{crackle(q,t,.55,10,4200,.12);nz(q,t+.05,.7,.7,500,{type:'lowpass',to:1800,a:.1})}],
  beep:[{ref:9,max:75,len:.3},(q,t)=>{os(q,t,.35,.09,1900,{type:'square',lp:4000});os(q,t+.14,.35,.09,2300,{type:'square',lp:4000})}],
  hiss:[{ref:4,max:45,len:1.6},(q,t)=>nz(q,t,.16,1.5,5200,{q:.7,a:.2})],
  burn:[{ref:4,max:50,len:.8},(q,t)=>{nz(q,t,.3,.7,500,{type:'lowpass',a:.1});crackle(q,t,.25,7,2200,.6)}]});
const throwGlow=new THREE.PointLight(0xff5030,0,16,1.5);scene.add(throwGlow);   // one light for flares and fires: the number of lights never changes
const flameG=new THREE.ConeGeometry(.16,.6,5),flameM=['#d8420a','#f58a00','#a81e04'].map(c=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.92,depthWrite:false,fog:false})),
  sparkM=new THREE.MeshBasicMaterial({color:'#ff2a12',fog:false}),sparkG=new THREE.IcosahedronGeometry(.13,0);
const cf=lin('#ff8a24'),cr=lin('#ff3b22'),cs=lin('#8b877e');
let thk='grenade',thrWait=null,thrId=0;
const thrPick=()=>count(thk)?thk:THR.find(k=>count(k));
function nextThrow(){const have=THR.filter(k=>count(k));if(!have.length){log('Nothing to throw');return}thk=have[(have.indexOf(thrPick())+1)%have.length];log(cap1(itemName(thk))+' ready');sfx('swap');if(mayGest())gesture('show')}
function startThrow(){const k=thrPick();if(!k){log('Nothing to throw');return}if(me.st||me.car>=0||me.bed||me.use||me.heal||me.cd||thrWait)return;thk=k;me.cd=.8;me.re=0;thrWait={k,t:.28};gesture('throw');sfx('swing')}
function release(){const k=thrWait.k;thrWait=null;if(me.st||me.car>=0||!count(k))return;lose(k,1);const a=Math.min(1.2,me.pitch+.16),c=Math.cos(a),e={k:'thr',t:k,p:[me.x,me.y+1.55,me.z],v:[Math.sin(me.yaw)*c*14,Math.sin(a)*14,Math.cos(me.yaw)*c*14]};addThrow(e,net.id);net.event(e)}
function addThrow(e,by){if(!THR.includes(e.t)||!Array.isArray(e.p)||!Array.isArray(e.v)||thrown.length>40)return;
  const p=e.p.map((v,i)=>clamp(F(v),i===1?-50:-LIM,i===1?200:LIM)),v=e.v.map(v=>clamp(F(v),-20,20)),m=itemModel(e.t);m.position.set(...p);if(e.t==='flare'){const f=new THREE.Mesh(sparkG,sparkM);f.position.y=.14;m.add(f)}scene.add(m);
  thrown.push({id:thrId++,k:e.t,by,x:p[0],y:p[1],z:p[2],vx:v[0],vy:v[1],vz:v[2],m,t:0,acc:0,next:0,lit:0,rest:false})}
function thrEvent(e,from){if(e.k!=='thr')return;addThrow(e,from);if(net.host)net.relay(from,e)}
function endThrow(o){scene.remove(o.m);if(o.k==='flare')marks.delete('flare'+o.id)}
function clearThrows(){for(const o of thrown)endThrow(o);thrown.length=0;thrWait=null;throwGlow.intensity=0}
// can a blast or flames get from o to this height above x,z without a wall in the way
function open3(o,x,y,z){const dx=x-o.x,dy=y-(o.y+.35),dz=z-o.z,d=Math.hypot(dx,dy,dz);return d<.6||ray(o.x,o.y+.35,o.z,dx/d,dy/d,dz/d,d,false)>=d-.35}
function explode(o){sfx('boom',o.x,o.y+.3,o.z);blastFeel(o.x,o.z);flash(v3(o.x,o.y+.6,o.z));fl.intensity=0;
  for(let i=0;i<40;i++)bit(o.x,o.y+.2,o.z,rand(-6,6),rand(1,8),rand(-6,6),rand(.05,.16),rand(.3,.7),i%3?cf:cs);puff(o.x,o.y+.2,o.z,25);
  if(net.host){for(const[i,z]of zeds){const dx=z.x-o.x,dz=z.z-o.z,d=Math.hypot(dx,dz);if(z.st!==3&&d<7&&!(z.t===OX&&o.k==='tnt')&&Math.abs(z.y-o.y)<3&&open3(o,z.x,z.y+1,z.z))hitZed(i,(o.k==='tnt'?330:220)*(1-d/8),dx/(d||1)*9*(1-d/8),dz/(d||1)*9*(1-d/8),o.by,0,8)}dogBurnt(o,7,d=>220*(1-d/8));noise(o.x,o.z,70,o.by)}
  const d=Math.hypot(me.x-o.x,me.z-o.z);if(o.by===net.id&&d<6&&me.car<0&&Math.abs(me.y-o.y)<3&&open3(o,me.x,me.y+1,me.z))hurtBy(75*(1-d/7),o,8)}
function ignite(o){o.burn=9;o.m.visible=false;const low=floorAt(o.x,o.z,o.y),high=o.y-low>1.5;if(!high)o.y=low;sfx('glass',o.x,o.y+.3,o.z);const g=new THREE.Group();
  for(let i=0;i<26;i++){const a=rand(0,6.28),r=Math.sqrt(Math.random())*2.6,x=Math.sin(a)*r,z=Math.cos(a)*r,f=new THREE.Mesh(flameG,flameM[i%3]);if(!open3(o,o.x+x,o.y+.35,o.z+z))continue;f.position.set(x,(high?0:floorAt(o.x+x,o.z+z,o.y)-o.y)+.25,z);f.userData.s=rand(.6,1.4);g.add(f)}
  g.position.set(o.x,o.y,o.z);scene.remove(o.m);o.m=g;scene.add(g);if(net.host)noise(o.x,o.z,22,o.by)}
// one small step of the flight. Returns true when it has hit something hard
function fly1(o,s){o.vy-=13*s;const dx=o.vx*s,dy=o.vy*s,dz=o.vz*s,L=Math.hypot(dx,dy,dz);let hit=false;
  if(L>1e-4&&ray(o.x,o.y,o.z,dx/L,dy/L,dz/L,L+.1,false)<L+.09){hit=true;const h=Math.hypot(dx,dz);
    if(h<1e-4||ray(o.x,o.y,o.z,dx/h,0,dz/h,h+.1,false)>=h+.09){if(o.vy>-2&&o.vy<0){o.vy=0;o.rest=true}else{o.vy*=-.3;o.vx*=.55;o.vz*=.55}}else{o.vx*=-.3;o.vz*=-.3;o.vy*=.6}}   // a floor or roof, or else a wall
  else{o.x+=dx;o.y+=dy;o.z+=dz}
  const g0=floorAt(o.x,o.z,o.y)+.06;if(o.y<=g0){o.y=g0;hit=true;if(o.vy<-2){o.vy*=-.3;o.vx*=.55;o.vz*=.55}else{o.vy=0;o.vx*=Math.pow(.04,s);o.vz*=Math.pow(.04,s);if(Math.hypot(o.vx,o.vz)<.4)o.rest=true}}
  return hit}
function simThrows(dt){if(thrWait&&(thrWait.t-=dt)<=0)release();let lx=null,li=0;
  for(let n=thrown.length-1;n>=0;n--){const o=thrown[n];o.t+=dt;let hit=false;
    if(o.burn===undefined&&!o.rest)for(o.acc+=dt;o.acc>=1/60;o.acc-=1/60){if(fly1(o,1/60))hit=true;if(o.k==='molotov'&&o.t>.1&&[...zeds.values()].some(z=>z.st!==3&&Math.hypot(z.x-o.x,z.z-o.z)<.45&&o.y>z.y&&o.y<z.y+1.8))hit=true;if(o.rest||(hit&&o.k==='molotov'))break}
    if(o.burn===undefined){o.m.position.set(o.x,o.y,o.z);if(!o.rest){o.m.rotation.x+=dt*9;o.m.rotation.z+=dt*4}else o.m.rotation.set(0,o.m.rotation.y,Math.PI/2);if(hit&&o.k!=='molotov'&&Math.hypot(o.vx,o.vy,o.vz)>2)sfx('thud',o.x,o.y,o.z,{v:.35})}
    if(o.k==='grenade'||o.k==='tnt'){if(o.k==='tnt'&&Math.random()<dt*30)bit(o.x,o.y+.2,o.z,rand(-.5,.5),rand(1,3),rand(-.5,.5),.02,.3,cSpark);if(o.t>=(o.k==='tnt'?4:3)){explode(o);if(o.k==='tnt')tomBlast(o);endThrow(o);thrown.splice(n,1)}continue}
    if(o.k==='molotov'){if(o.burn===undefined){bit(o.x,o.y+.17,o.z,0,.4,0,.06,.15,cf);if(hit||o.t>6)ignite(o);continue}
      o.burn-=dt;for(const f of o.m.children){const s=f.userData.s*(.75+Math.random()*.5)*Math.min(1,o.burn/2);f.scale.set(s,s,s)}if(Math.random()<dt*14)bit(o.x+rand(-2,2),o.y+.6,o.z+rand(-2,2),rand(-.2,.2),rand(8,9.5),rand(-.2,.2),rand(.03,.07),.8,cf);
      if((o.next-=dt)<=0){o.next=.5;sfx('burn',o.x,o.y+.3,o.z);
        if(net.host)for(const[i,z]of zeds)if(z.st!==3&&Math.hypot(z.x-o.x,z.z-o.z)<2.9&&Math.abs(z.y-o.y)<1.6&&open3(o,z.x,z.y+.5,z.z)){z.hp-=14;z.tg=o.by;z.al=8;if(z.hp<=0)hitZed(i,0,0,0,o.by,0)}
        if(net.host)dogBurnt(o,2.9,()=>14);
        if(o.by===net.id&&me.car<0&&Math.hypot(me.x-o.x,me.z-o.z)<2.7&&Math.abs(me.y-o.y)<1.6&&open3(o,me.x,me.y+.5,me.z))hurt(4)}
      lx=o;li=2.2*Math.min(1,o.burn/2);if(o.burn<=0){endThrow(o);thrown.splice(n,1)}continue}
    if(o.k==='lure'){if((o.next-=dt)<=0){o.next=.8;sfx('beep',o.x,o.y+.1,o.z)}
      if(net.host&&o.t>.6)for(const z of zeds.values()){if(z.st===3||TYPES[z.t].gun||Math.hypot(z.x-o.x,z.z-o.z)>32)continue;if(everyone().some(p=>Math.hypot(p.x-z.x,p.z-z.z)<3))continue;z.lure=.5;z.inv={x:o.x,z:o.z,t:3}}
      if(o.t>=15){endThrow(o);thrown.splice(n,1)}continue}
    if(o.k==='flare'){if((o.next-=dt)<=0){o.next=1.5;sfx('hiss',o.x,o.y+.1,o.z)}if(!o.lit&&(o.rest||o.t>3)){o.lit=1;marks.set('flare'+o.id,{x:o.x,z:o.z,n:'Flare',c:'#ff5030'})}
      for(let i=0;i<2;i++)bit(o.x,o.y+.15,o.z,rand(-1,1),rand(8.5,11),rand(-1,1),rand(.05,.11),rand(.2,.6),cr);o.m.children[o.m.children.length-1].scale.setScalar(.7+Math.random()*.8);if(Math.random()<dt*8)bit(o.x,o.y+.3,o.z,rand(-.3,.3),9.4,rand(-.3,.3),rand(.1,.2),1.6,cs);
      lx=o;li=2.6*Math.min(1,(60-o.t)/5)*(.85+Math.random()*.3);if(o.t>=60){endThrow(o);thrown.splice(n,1)}continue}}
  if(lx){throwGlow.position.set(lx.x,lx.y+.5,lx.z);throwGlow.color.set(lx.k==='flare'?0xff4020:0xff8a30);throwGlow.intensity=li}else throwGlow.intensity=0}
// what is ready to throw, under the weapons
const thrEl=document.createElement('div');thrEl.id='thr';$('gun').append(thrEl);
{const s=document.createElement('style');s.textContent='#thr{text-align:right;font-size:13px;opacity:.85;margin-top:4px}';document.head.append(s)}
function thrHud(){const k=thrPick(),s=k?'G  '+cap1(itemName(k))+' × '+count(k)+(THR.filter(k=>count(k)).length>1?'  ·  T next':''):'';if(thrEl.textContent!==s)thrEl.textContent=s}
