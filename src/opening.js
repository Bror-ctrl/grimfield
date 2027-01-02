// ---------- searched containers stay open until somebody closes them with Q: cabinet doors, crate lids ----------
// world.js draws the hollow cabinets and says where their doors go (box.fr). Crates get a lid here
const openers=[],OPEN_FAR=90,OPEN_MAX=300;
// the host keeps what is open (opened, in home.js) and sends it out with the other things on the ground.
// ids: a box number, c and the number of a supply drop, car and the number of a car. Others add their own lids with
// openers.push({id,name,x,z,a:0,set(a)}), where x,z is where you stand and a runs 0..1
const okLid=id=>Number.isInteger(id)?id>=0&&id<boxes.length:/^(c|car|g)\d{1,6}$/.test(id),isOpen=id=>opened.has(id);
function keepLid(id,v){if(!v)opened.delete(id);else{opened.add(id);if(opened.size>OPEN_MAX)opened.delete(opened.values().next().value)}}
function setOpen(id,v){if(!okLid(id)||isOpen(id)===!!v)return;keepLid(id,v);ask({k:'cont',id,v:v?1:0})}
function hostOpen(e){if(okLid(e.id)&&(e.v||mayShut(e.id))){keepLid(e.id,e.v);objT=0}}
// how far something can swing before it meets a wall or the neighbour: pts(angle) gives points along it
function swingMax(full,pts){let best=0;for(let t=.4;;t+=.1){const a=Math.min(t,full);for(const[x,y,z]of pts(a)){const p={x,z};push(p,.004,y-.3);if(Math.hypot(p.x-x,p.z-z)>.002)return best}best=a;if(a===full)return best}}
const along=(len,f)=>{const o=[];for(let s=.15;s<len;s+=.1)o.push(f(s));o.push(f(len));return o};
function doorMesh(w,h,col,hinge,vents){const b=new Build(),s=-hinge,x=s*w/2;b.box(x,h/2,0,w-.012,h-.02,.035,col);b.box(s*(w-.07),h*.55,.032,.028,Math.min(.24,h*.3),.026,'#6d716e');
  if(vents)for(let i=0;i<3;i++)b.box(x,h*.82-i*.07,.021,w*.48,.025,.01,'#2c312e');b.box(x,h/2,-.022,w-.09,h-.1,.008,shade(col,.8));const m=new THREE.Mesh(b.geo(),MAT);m.castShadow=m.receiveShadow=true;return m}
function lidParts(w,d,col){const b=new Build();b.box(0,.04,d/2,w,.075,d,col);for(const s of[-1,1]){const e=shade(col,.72);b.box(s*(w/2-.06),.083,d/2,.08,.02,d,e);b.box(0,.083,d/2+s*(d/2-.06),w,.02,.08,e)}
  const t=new Build();t.box(0,.004,0,w-.14,.008,d-.14,'#1c1a15');for(let i=0;i<14;i++)t.box((hash(i,3)-.5)*(w-.3),.012,(hash(i,9)-.5)*(d-.3),.17,.008,.012,'#a8925c',hash(i,5)*3.1);
  const lid=new THREE.Mesh(b.geo(),MAT),tray=new THREE.Mesh(t.geo(),MAT);lid.castShadow=lid.receiveShadow=true;return[lid,tray]}
// a lid on a crate whose top is at y. Returns the opener
function lidOn(parent,y,w,d,col,max=1.75){const[lid,tray]=lidParts(w,d,col),hinge=new THREE.Group();hinge.position.set(0,y,-d/2);hinge.add(lid);tray.position.y=y;tray.visible=false;parent.add(tray,hinge);
  return{a:0,set(a){hinge.rotation.x=-a*max;tray.visible=a>.02}}}
// what opens in its own way: an oven (the door folds down), a dumpster (two lids) and a shipping container (two tall doors at the end)
const cast=(b,sh)=>{const m=new THREE.Mesh(b.geo(),MAT);m.castShadow=!!sh;m.receiveShadow=true;return m};
const HOW={
  oven(g,f){const b=new Build();b.box(0,f.h/2,0,f.w,f.h-.01,.03,f.col);b.box(0,f.h*.45,.017,f.w*.66,f.h*.46,.006,'#101416');b.box(0,f.h-.05,.045,f.w*.9,.028,.028,'#8d9490');for(const s of[-1,1])b.box(s*f.w*.4,f.h-.05,.025,.02,.02,.04,'#8d9490');
    const m=cast(b);m.position.set(0,0,f.d/2+.016);g.add(m);return a=>{m.rotation.x=a*1.5}},
  bin(g,f){const L=[-1,1].map(s=>{const b=new Build();b.box(0,.04,.5,.74,.06,1.02,f.col);b.box(0,.08,.5,.5,.02,.8,'#33483a');b.box(0,.05,1.02,.3,.04,.04,'#1f2c24');const m=cast(b,1);m.position.set(s*.378,f.h-.02,-.5);g.add(m);return m});return a=>{L[0].rotation.x=-1.5*clamp(a*1.25,0,1);L[1].rotation.x=-1.42*clamp(a*1.25-.25,0,1)}},
  cargo(g,f,sw){const L=[-1,1].map(s=>{const b=new Build(),w=f.w/2;b.box(-s*w/2,f.h/2,0,w-.02,f.h-.02,.05,f.col);for(const t of[.3,.7]){b.cyl(-s*w*t,f.h/2,.05,.022,.022,f.h-.1,'#9a9d98',6);b.box(-s*(w*t-.09),f.h*.42,.06,.2,.035,.03,'#9a9d98')}for(const y of[.2,.5,.8])b.box(-s*.02,f.h*y,.03,.1,.12,.03,'#3a3f40');const m=cast(b);m.position.set(s*w,0,f.d/2+.01);g.add(m);return[m,s,sw(s,w,2)]});return Object.assign(a=>{for(const[m,s,x]of L)m.rotation.y=s*a*x},{max:Math.max(...L.map(q=>q[2]))})}};
for(let i=0;i<boxes.length;i++){const B=boxes[i],f=B.fr;
  if(f){const g=new THREE.Group(),n=f.w>.72?2:1,w=f.w/n,D=[],c=Math.cos(f.ry),k2=Math.sin(f.ry);g.position.set(B.x,f.y,B.z);g.rotation.y=f.ry;
    const swing=(hinge,w,full=1.6)=>swingMax(full,t=>along(w,s=>{const lx=hinge*(f.w/2-s*Math.cos(t)),lz=f.d/2+.018+s*Math.sin(t);return[B.x+lx*c+lz*k2,f.y,B.z-lx*k2+lz*c]}));
    if(f.how){const set=HOW[f.how](g,f,(h,w,full)=>swing(h,w,full));scene.add(g);openers.push({id:i,box:B,name:boxName(B),x:B.x,z:B.z,g,a:0,set,max:set.max});continue}
    const one=n===1&&swing(-1,w)<1.2&&swing(1,w)>swing(-1,w);      // a single door is hung on the side where it opens widest
    for(let k=0;k<n;k++){const hinge=k||one?1:-1,m=doorMesh(w,f.h,f.col,hinge,f.vents);m.position.set(hinge*f.w/2,0,f.d/2+.018);g.add(m);
      D.push([m,hinge,swing(hinge,w)])}
    scene.add(g);openers.push({id:i,box:B,name:boxName(B),x:B.x,z:B.z,g,D,a:0,set(a){for(const[m,h,max]of D)m.rotation.y=h*a*max}})}
  else if(B.lid){const L=B.lid,g=new THREE.Group();g.position.set(B.x,L.y,B.z);g.rotation.y=L.ry;const o=lidOn(g,0,L.w,L.d,L.col);scene.add(g);openers.push(Object.assign(o,{id:i,box:B,name:boxName(B),x:B.x,z:B.z,g}))}
  else if((B.k==='crate'||B.k==='woodbox'||B.k==='stash')&&B.hw>.4&&!B.nolid){const s=B.k==='stash'?1.1:Math.min(1,B.hw*2-.02),g=new THREE.Group(),y=height(B.x,B.z)+(B.top??s),ry=B.ry??.3;g.position.set(B.x,y,B.z);g.rotation.y=ry;
    const max=swingMax(1.75,t=>along(s,d=>{const lz=-s/2+d*Math.cos(t);return[B.x+lz*Math.sin(ry),y,B.z+lz*Math.cos(ry)]}).filter(p=>Math.cos(t)<.1));
    const o=lidOn(g,0,s,s,B.k!=='crate'?'#8d7150':'#66703f',max);scene.add(g);openers.push(Object.assign(o,{id:i,box:B,name:boxName(B),x:B.x,z:B.z,g,max}))}}
const boxId=b=>!b?-1:b.cid!==undefined?'c'+b.cid:boxes.indexOf(b);
// the open thing within reach that Q would close
function nearOpen(){if(near.box&&isOpen(boxId(near.box)))return{id:boxId(near.box),name:boxName(near.box)};let best=null,bd=1.5;if(!opened.size)return null;
  const see=(o,d)=>{if(d<bd){bd=d;best=o}};
  for(const o of openers)if(isOpen(o.id)){const B=o.box||boxes[o.id];if(B){if(Math.abs(o.x-me.x)<5&&Math.abs(o.z-me.z)<5)see(o,boxDist(B))}else see(o,Math.hypot(o.x-me.x,o.z-me.z))}
  for(const b of landed())if(isOpen('c'+b.cid))see({id:'c'+b.cid,name:boxName(b)},boxDist(b));
  return best}
function closeNear(){const o=nearOpen();if(!o)return false;if(!mayShut(o.id)){log('Something is in the doorway');return true}setOpen(o.id,false);gesture('door');sfx('cardoor');return true}
function simOpen(dt){
  const move=(o,id)=>{const on=isOpen(id),to=on?1:hidGap(id)*.27;if(o.a===to)return;o.a=to>o.a?Math.min(to,o.a+dt*2.9):Math.max(to,o.a-dt*2.6);o.set(on?lidEase(o.a):smooth(o.a))};
  const work=new Map();for(const s of[me,...mates.values()])if(s.lock)work.set(s.lock[5],s);   // a lock being worked on gives a little; a bonnet goes right up before the screwdriver goes in
  for(const o of openers){if(o.g)o.g.visible=Math.hypot(o.x-cam.position.x,o.z-cam.position.z)<(o.far||o.box?.far||OPEN_FAR)&&!(o.box?.inn&&!storeySeen(o.box.up,cam.position.y));const s=work.get(o.id);
    if(s&&!isOpen(o.id)){o.a=s.lock[4]===3?Math.min(1,o.a+dt*3.2):lockGive(s.lock[4],s.lock[6],s.pull||0);o.set(smooth(o.a))}else if(o.tug>0&&!isOpen(o.id)){o.set(tugA(o,dt));if(!o.tug)o.set(o.a=0)}else move(o,o.id)}
  for(const c of crates.values())if(c.down){c.lid??=lidOn(c.m,.9,1.2,.9,'#5b6639');move(c.lid,'c'+c.id)}}

if(typeof window!=='undefined')window.noLid=()=>{const h=new Set(openers.map(o=>o.id)),n={};boxes.forEach((b,i)=>{if(!h.has(i))(n[b.k]=n[b.k]||[]).push([i,+b.x.toFixed(1),+b.z.toFixed(1),b.hw,!!b.nolid])});return n};
