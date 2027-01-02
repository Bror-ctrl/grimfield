// ---------- shelves show what is really in them ----------
// A box with a rack (shop shelves, open cabinets) draws its own loot on its boards. What you take is gone from the shelf.
// Loot is shared, so everyone sees the same things. rack: boards as {x,y,z,len,ax}, ax is the way the board runs.
const racks=boxes.filter(b=>b.rack),protos={},where=new WeakMap(),_bb=new THREE.Box3();
// one of a kind, lying or standing on a board that runs along ax. off: how to move it so that it stands on the spot
function proto(k,ax){const id=k+ax;if(!protos[id]){const W=ITEMS[k].wear,m=W==='b'||W==='l'?foldModel(k):W?wearPart(k):itemModel(k),g=new THREE.Group();m.traverse(o=>o.castShadow=false);g.add(m);
    const w=ITEMS[k].w;if(w===6)m.rotation.z=Math.PI/2;else if(w)m.rotation.set(0,Math.PI/2,Math.PI/2);if(ax==='z')g.rotation.y=Math.PI/2;else if(!w)g.rotation.y=Math.PI;     // cabinets face -z
    const o=new THREE.Group();o.add(g);o.updateMatrixWorld(true);_bb.setFromObject(o);g.position.set(-(_bb.min.x+_bb.max.x)/2,-_bb.min.y,-(_bb.min.z+_bb.max.z)/2);
    protos[id]={o,w:ax==='z'?_bb.max.z-_bb.min.z:_bb.max.x-_bb.min.x}}return protos[id]}
const units=it=>{const d=ITEMS[it.k];return d.food||d.water||d.heal||it.k==='band'||it.k==='pills'?Math.min(3,it.n):1};
// find a free stretch of board, w wide. It stays there until taken, so nothing else jumps about
function spotFor(b,w,seed,used){const N=b.rack.length;for(let t=0;t<N*8;t++){const r=(Math.floor(hash(seed,b.x)*N)+t)%N,s=b.rack[r],room=s.len-w;if(room<0&&t<N*7)continue;const at=room>0?(hash(seed+t,b.z)-.5)*room:0;if(t>=N*7||!used.some(u=>u.r===r&&Math.abs(u.at-at)<(u.w+w)/2+.04))return{r,at,w}}}
function fillRack(b){const R=b.shown??=new THREE.Group();if(!R.parent)scene.add(R);R.clear();const used=[],L=b.items||[];for(const it of L){const p=where.get(it);if(p)used.push(p)}
  L.forEach((it,i)=>{const s0=b.rack[0],P=proto(it.k,s0.ax),n=units(it),step=P.w+.025;let p=where.get(it);if(!p){p=spotFor(b,step*n,i*7+it.k.length,used);where.set(it,p);used.push(p)}
    const s=b.rack[p.r];for(let j=0;j<n;j++){const m=P.o.clone(),a=p.at+(j-(n-1)/2)*step;if(s.up&&P.w>s.len){const q=s.up;m.rotation[s.ax==='x'?'z':'x']=Math.PI/2;m.position.set(q.x,q.y+P.w/2,q.z);R.add(m);continue}m.position.set(s.x+(s.ax==='x'?a:0),s.y,s.z+(s.ax==='z'?a:0));R.add(m)}})}
function showShelves(){let fresh=0;for(const b of racks){const d=mode==='menu'?1e9:Math.hypot(me.x-b.x,me.z-b.z);
    if(net.host&&b.at&&d>25&&Date.now()-b.at>REFILL&&!someNear(b,25))b.items=null,b.at=0;
    if(d>45||b.inn&&Math.abs(me.y-b.up)>3.2){if(b.shown)b.shown.visible=false;continue}
    if(stale(b))boxOpen(b);if(!b.items){if(b.shown)b.shown.visible=false;continue}const key=b.items.map(i=>i.k+i.n).join();if(key!==b.key||!b.shown){if(fresh&&d>6)continue;fresh=1;b.key=key;fillRack(b)}b.shown.visible=true}}
