// ---------- wrecked cars open too (opening.js moves the lids) ----------
const WRECK=new THREE.Matrix4();
for(let i=0;i<boxes.length;i++){const B=boxes[i],T=B.boot;if(!T)continue;
  const g=new THREE.Group(),hinge=new THREE.Group(),load=new THREE.Group(),b=new Build(),c=T.col,dk=shade(c,.5);
  if(T.truck){b.box(0,.21,0,2.07,.42,.06,'#555d3f');for(const s of[-1,1]){b.box(s*.88,.21,-.04,.09,.44,.02,'#454c32');b.box(s*.95,.38,-.045,.05,.06,.03,'#8d9092')}hinge.position.set(0,1.02,-2.92)}
  else{b.box(0,0,-.23,1.5,.03,.47,c);b.box(0,-.04,-.52,1.5,.11,.04,c,0,.6);b.box(0,.022,-.45,.2,.02,.03,'#7c8081');b.box(0,-.012,-.23,1.3,.012,.36,dk);hinge.position.set(0,.945,-1.6)}
  const m=new THREE.Mesh(b.geo(),MAT);m.castShadow=m.receiveShadow=true;hinge.add(m);g.add(hinge,load);m.frustumCulled=false;(T.glass||[]).forEach((q,j)=>{const gl=new THREE.Mesh(quadGeo([q]),carGlass());gl.renderOrder=2;g.add(gl);wreckGlass.push({k:atKey('g',B.x,B.z)+'.'+j,x:B.x,z:B.z,m:gl})});   // one mesh a pane, so each breaks by itself
  T.M.decompose(g.position,g.quaternion,g.scale);scene.add(g);
  const o={id:i,name:T.truck?'tailgate':'trunk',x:B.x,z:B.z,g,a:0,set(a){hinge.rotation.x=a*(T.truck?-2.5:1.15)}};openers.push(o);
  m.onBeforeRender=()=>{if(!B.items&&o.a>0)boxOpen(B);const key=(B.items||[]).map(it=>it.k).join();if(key===o.key)return;o.key=key;load.clear();
      (B.items||[]).slice(0,12).forEach((it,n)=>{const m=itemModel(it.k),w=ITEMS[it.k]?.w,col=n%4,row=n/4|0;m.scale.setScalar(w?.55:.7);m.position.set((col-1.5)*(T.truck?.3:.28),T.truck?1.12:.72,T.truck?-2.7+row*.28:-1.98+row*.24);
        if(w)m.rotation.set(0,Math.PI/2,Math.PI/2);else m.rotation.y=(n*1.7)%.8-.4;load.add(m)})}}

// drivable cars: their boot is one of the things that stays open until somebody closes it
if(typeof setOpen==='function')for(const c of cars){const at=()=>c.K.half+.3;
  openers.push({id:'car'+c.i,name:c.K.half>2.5?'tailgate':'trunk',get x(){return c.x-Math.sin(c.yaw)*at()},get z(){return c.z-Math.cos(c.yaw)*at()},g:{visible:true},a:0,set(a){c.trunkA=a}})}
