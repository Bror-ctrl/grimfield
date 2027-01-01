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
  else if((B.k==='crate'||B.k==='woodbox')&&B.hw>.4&&!B.nolid){const s=Math.min(1,B.hw*2-.02),g=new THREE.Group();g.position.set(B.x,height(B.x,B.z)+(B.top??s),B.z);g.rotation.y=B.ry??.3;const o=lidOn(g,0,s,s,B.k==='woodbox'?'#8d7150':'#66703f');scene.add(g);openers.push(Object.assign(o,{id:i,x:B.x,z:B.z,g}))}}
// wrecked cars: the boot lid, or the tailgate of a truck. What lies behind it is your own loot
const WRECK=new THREE.Matrix4();
for(let i=0;i<boxes.length;i++){const B=boxes[i],T=B.boot;if(!T)continue;
  const g=new THREE.Group(),hinge=new THREE.Group(),load=new THREE.Group(),b=new Build(),c=T.col,dk=shade(c,.5);
  if(T.truck){b.box(0,.21,0,2.07,.42,.06,'#555d3f');for(const s of[-1,1]){b.box(s*.88,.21,-.04,.09,.44,.02,'#454c32');b.box(s*.95,.38,-.045,.05,.06,.03,'#8d9092')}hinge.position.set(0,1.02,-2.92)}
  else{b.box(0,0,-.23,1.5,.03,.47,c);b.box(0,-.04,-.52,1.5,.11,.04,c,0,.6);b.box(0,.022,-.45,.2,.02,.03,'#7c8081');b.box(0,-.012,-.23,1.3,.012,.36,dk);hinge.position.set(0,.945,-1.6)}
  const m=new THREE.Mesh(b.geo(),MAT);m.castShadow=m.receiveShadow=true;hinge.add(m);g.add(hinge,load);if(T.glass?.length){const gl=new THREE.Mesh(quadGeo(T.glass),carGlass());gl.renderOrder=2;g.add(gl)}T.M.decompose(g.position,g.quaternion,g.scale);scene.add(g);
  openers.push({id:i,x:B.x,z:B.z,g,a:0,set(a){hinge.rotation.x=a*(T.truck?-2.5:1.15)},
    show(){if(!B.items&&this.a>0)boxOpen(B);const key=(B.items||[]).map(it=>it.k).join();if(key===this.key)return;this.key=key;load.clear();
      (B.items||[]).slice(0,12).forEach((it,n)=>{const m=itemModel(it.k),w=ITEMS[it.k]?.w,col=n%4,row=n/4|0;m.scale.setScalar(w?.55:.7);m.position.set((col-1.5)*(T.truck?.3:.28),T.truck?1.12:.72,T.truck?-2.7+row*.28:-1.98+row*.24);
        if(w)m.rotation.set(0,Math.PI/2,Math.PI/2);else m.rotation.y=(n*1.7)%.8-.4;load.add(m)})}})}

// which container somebody has open: a box number, or c and the number of a supply drop
const boxId=b=>!b?-1:b.cid!==undefined?'c'+b.cid:boxes.indexOf(b);
const openNow=new Set();
function simOpen(dt){
  openNow.clear();openNow.add(me.st?-1:me.ob);for(const m of mates.values())if(!m.st)openNow.add(m.ob);
  const move=(o,id)=>{const to=openNow.has(id)?1:0;if(o.a===to)return;o.a=clamp(o.a+(to?dt*3.2:-dt*2.6),0,1);o.set(smooth(o.a))};
  for(const o of openers){o.g.visible=Math.hypot(o.x-cam.position.x,o.z-cam.position.z)<OPEN_FAR;move(o,o.id);o.show?.()}
  for(const c of crates.values())if(c.down){c.lid??=lidOn(c.m,.9,1.2,.9,'#5b6639');move(c.lid,'c'+c.id)}}
