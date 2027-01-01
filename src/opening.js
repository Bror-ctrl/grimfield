// ---------- containers open while someone searches them: cabinet doors, crate lids ----------
// world.js draws the hollow cabinets and says where their doors go (box.fr). Crates get a lid here
const openers=[],OPEN_FAR=90;
function doorMesh(w,h,col,hinge,vents){const b=new Build(),s=-hinge,x=s*w/2;b.box(x,h/2,0,w-.012,h-.02,.035,col);b.box(s*(w-.07),h*.55,.032,.028,Math.min(.24,h*.3),.026,'#6d716e');
  if(vents)for(let i=0;i<3;i++)b.box(x,h*.82-i*.07,.021,w*.48,.025,.01,'#2c312e');b.box(x,h/2,-.022,w-.09,h-.1,.008,shade(col,.8));const m=new THREE.Mesh(b.geo(),MAT);m.castShadow=m.receiveShadow=true;return m}
function lidParts(w,d,col){const b=new Build();b.box(0,.04,d/2,w,.075,d,col);for(const s of[-1,1]){const e=shade(col,.72);b.box(s*(w/2-.06),.083,d/2,.08,.02,d,e);b.box(0,.083,d/2+s*(d/2-.06),w,.02,.08,e)}
  const t=new Build();t.box(0,.004,0,w-.14,.008,d-.14,'#1c1a15');for(let i=0;i<14;i++)t.box((hash(i,3)-.5)*(w-.3),.012,(hash(i,9)-.5)*(d-.3),.17,.008,.012,'#a8925c',hash(i,5)*3.1);
  const lid=new THREE.Mesh(b.geo(),MAT),tray=new THREE.Mesh(t.geo(),MAT);lid.castShadow=lid.receiveShadow=true;return[lid,tray]}
// a lid on a crate whose top is at y. Returns the opener
function lidOn(parent,y,w,d,col){const[lid,tray]=lidParts(w,d,col),hinge=new THREE.Group();hinge.position.set(0,y,-d/2);hinge.add(lid);tray.position.y=y;tray.visible=false;parent.add(tray,hinge);
  return{a:0,set(a){hinge.rotation.x=-a*1.75;tray.visible=a>.02}}}
for(let i=0;i<boxes.length;i++){const B=boxes[i],f=B.fr;
  if(f){const g=new THREE.Group(),n=f.w>.72?2:1,w=f.w/n,D=[];g.position.set(B.x,f.y,B.z);g.rotation.y=f.ry;
    for(let k=0;k<n;k++){const hinge=k?1:-1,m=doorMesh(w,f.h,f.col,hinge,f.vents);m.position.set(hinge*f.w/2,0,f.d/2+.018);g.add(m);D.push([m,hinge])}
    scene.add(g);openers.push({id:i,x:B.x,z:B.z,g,a:0,set(a){for(const[m,h]of D)m.rotation.y=h*a*1.6}})}
  else if(B.lid){const L=B.lid,g=new THREE.Group();g.position.set(B.x,L.y,B.z);g.rotation.y=L.ry;const o=lidOn(g,0,L.w,L.d,L.col);scene.add(g);openers.push(Object.assign(o,{id:i,x:B.x,z:B.z,g}))}
  else if((B.k==='crate'||B.k==='woodbox')&&B.hw>.4&&!B.nolid){const s=Math.min(1,B.hw*2-.02),g=new THREE.Group();g.position.set(B.x,height(B.x,B.z)+(B.top??s),B.z);g.rotation.y=B.ry??.3;const o=lidOn(g,0,s,s,B.k==='woodbox'?'#8d7150':'#66703f');scene.add(g);openers.push(Object.assign(o,{id:i,x:B.x,z:B.z,g}))}}
// which container somebody has open: a box number, or c and the number of a supply drop
const boxId=b=>!b?-1:b.cid!==undefined?'c'+b.cid:boxes.indexOf(b);
const openNow=new Set();
function simOpen(dt){
  openNow.clear();openNow.add(me.st?-1:me.ob);for(const m of mates.values())if(!m.st)openNow.add(m.ob);
  const move=(o,id)=>{const to=openNow.has(id)?1:0;if(o.a===to)return;o.a=clamp(o.a+(to?dt*3.2:-dt*2.6),0,1);o.set(smooth(o.a))};
  for(const o of openers){o.g.visible=Math.hypot(o.x-cam.position.x,o.z-cam.position.z)<OPEN_FAR;move(o,o.id)}
  for(const c of crates.values())if(c.down){c.lid??=lidOn(c.m,.9,1.2,.9,'#5b6639');move(c.lid,'c'+c.id)}}
