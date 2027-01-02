// ---------- beyond the second map (MID): the city, the airport and the places around them ----------
// Called from buildWorld after every other place, so saved worlds keep their numbers: new houses, boxes and cars come last here too.
//
// HOW IT STAYS LIGHT. Everything out here is built in pieces (piece()). When the game starts each piece runs once and only says what is solid, where
// loot lies and what can be searched. Its shapes are made when somebody comes near, by running the same function again, and thrown away when everybody
// has gone. So a piece must do the same both times: use hash() or its own rng(), and never change anything outside itself except through the lists in LISTS.
// Inside a piece, indoors(fn) puts things in a mesh that is only drawn from near by.
//
// A place is drawn in a frame: u runs along it, v from back to front, and the front (v = depth) looks the way it faces. Turns are quarter turns only,
// so walls stay on the lines n+.5 and doors run from one whole metre to another, which is what the zombies' paths need.
class Nil extends Build{add(){return this}loft(){return this}extr(){return this}bev(){return this}box(){return this}cyl(){return this}ball(){return this}roof(){return this}}
const NIL=new Nil(),pieces=[],MAKE=VIEW+95,DROP=VIEW+230;
// a notebook that can be used like a Build: it writes down what is drawn, and play() draws it when it is needed. For things whose place is found by trial, so they can't be worked out twice
class Notes extends Nil{constructor(){super();this.L=[];this.M=null}play(b){const was=knocking;for(const[k,M,a,S]of this.L){knocking=S;b.M=M;b[k](...a)}knocking=was;b.M=null}}
for(const k of['add','loft','extr','bev','box','cyl','ball','roof'])Notes.prototype[k]=function(...a){this.L.push([k,this.M,a,knocking]);return this};
function buildOutland(K){
  const{scene,mat,at,tree}=K,LISTS=[boxes,loot,homes,lamps,carSpots,decks,dwellings,pumps,crates0,stacked,panes,fixtures,lateBoxes];
  // r: how far from x,z the piece reaches
  const piece=(x,z,r,fn)=>{const p={x,z,r,fn,g:null,rooms:null,homesBefore:dwellings.length};part=NIL;NIL.late=[];NIL.rooms=null;const n=boxes.length,l=lateBoxes.length;fn();part=null;for(let i=n;i<boxes.length;i++)boxes[i].far=45;for(const q of lateBoxes.slice(l))q.far??=45;pieces.push(p)};
  // while a piece is drawn, dwellings is as long as it was the first time: house() may pick colours by it
  // draft: work out the shapes. make: and put them in the world. Far ahead the two are done in different frames, so neither is felt
  pieces.draft=p=>{const later=p.homesBefore===undefined?[]:dwellings.splice(p.homesBefore),n=LISTS.map(l=>l.length),b=new BigBuild(),m0=plants.trees.length;b.late=[];b.inner=new BigBuild();b.inner.late=b.late;b.glass=new BigBuild();part=b;still=true;try{p.fn()}finally{part=null;still=false;LISTS.forEach((l,i)=>l.length=n[i]);dwellings.push(...later)}
    p.draft=b};
  pieces.make=p=>{if(!p.draft)pieces.draft(p);const b=p.draft;p.draft=null;
    const g=p.g=new THREE.Group();g.matrixAutoUpdate=false;const put=(q,shadow,M)=>{if(!q.p.length)return null;const m=packMesh(q,shadow,M);g.add(m);return m};put(b,!p.fl);p.rooms=put(b.inner,false);p.glass=put(b.glass,false,packed.glass);for(const m of b.late){m.frustumCulled=true;g.add(m)}scene.add(g)};
  pieces.drop=p=>{p.g.traverse(m=>{if(m.knock)m.knock.late.splice(m.knock.late.indexOf(m),1);if(m.geometry)m.geometry.dispose();if(m.material&&m.material!==mat&&m.material!==packed.mat&&m.material!==packed.glass){m.material.map?.dispose();m.material.dispose()}});scene.remove(p.g);p.g=p.rooms=p.glass=null};
  pieces.add=piece;          // for what is laid out later (yards.js)
  const k=outKit(K);
  for(const r of ROADS)if(r.out&&!r.dirt)for(let i=0;i<r.pts.length-1;i+=20){const e=Math.min(i+20,r.pts.length-1),[a,b]=r.pts[i],[c,d]=r.pts[e];piece((a+c)/2,(b+d)/2,Math.hypot(a-c,b-d)/2+5,()=>{if(still)layRoads(at,r,i,e)})}
  buildCity(K,k,piece);buildAirport(K,k,piece);buildFarPlaces(K,k,piece);buildStations(K,true,piece);
  // forest over what is left. The trees already standing are the ones to keep clear of
  const taken=plants.trees.filter(t=>Math.max(Math.abs(t.x),Math.abs(t.z))>MID-12).map(t=>[t.x,t.z]);
  wildPlants({...K,taken},MID-5,HALF,60611,2.5)}
// called a few times a second with the place of the camera: one piece at a time, or all that should be in view after a jump
// fl: one floor of a building, {x0,x1,z0,z1,y}. It can only be seen from inside, so it is made when somebody comes to the floor below and hidden from everywhere else.
// glass: the windows of a building whose floors can be walked, dark from the street. Away when one is inside or on a balcony
const inBox=(f,x,z,m)=>x>f.x0-m&&x<f.x1+m&&z>f.z0-m&&z<f.z1+m,storeySeen=(y,cy)=>cy>y-1.5&&cy<y+4.4;
let drafted=null,partsNext=[],partTurn=0;       // partsNext: what will soon be in view, the nearest first
function nearParts(x,z,y=2){partsNext=[];for(const p of pieces){if(p.fl){const f=p.fl,on=inBox(f,x,z,2.2);if(p.g){if(!inBox(f,x,z,40))pieces.drop(p);else p.g.visible=on&&storeySeen(f.y,y)}else if(on&&y>f.y-3.4&&y<f.y+6){pieces.make(p);p.g.visible=storeySeen(f.y,y)}continue}
    if(p.glass)p.glass.visible=!(y>3.6&&inBox(p.in,x,z,1.9));const d=Math.hypot(p.x-x,p.z-z)-p.r;if(p.g){if(d>DROP){pieces.drop(p);continue}p.g.visible=d<VIEW;if(p.rooms)p.rooms.visible=d<ROOMVIEW-12}else if(d<VIEW-40)pieces.make(p);else if(d<MAKE)partsNext.push([d,p])}
  partsNext.sort((a,b)=>a[0]-b[0])}
// called every frame: every third one does half a piece of what lies ahead. True if it did something, then the rest waits a frame
function partAhead(x,z){if(++partTurn%3)return false;
  if(drafted){const b=drafted;drafted=null;if(b.draft){pieces.make(b);b.g.visible=Math.hypot(b.x-x,b.z-z)-b.r<VIEW;if(b.rooms)b.rooms.visible=false;return true}}
  let b;while((b=partsNext.shift()?.[1])&&b.g);if(!b)return false;pieces.draft(drafted=b);return true}

// ================= the kit: walls, floors, furniture =================
function outKit(K){
  const{at,tint,scene}=K,Q=Math.PI/2,F=.13,dark='#26282a',steel='#8d9490',wood='#6d4c30',TR='#d6d3c8';
  let X0=0,Z0=0,q=0,W=0,D=0,seed=0,n=0,LV=0;      // LV: how high the floor we are furnishing lies (level())
  const tn=(c,k)=>c.isColor?c.clone().multiplyScalar(k):tint(c,k),h1=()=>hash(seed+n++*1.7,seed*.37),pick=a=>a[h1()*a.length|0];
  const P=(u,v)=>q===0?[X0+u,Z0+v]:q===1?[X0+v,Z0-u]:q===2?[X0-u,Z0-v]:[X0-v,Z0+u],A=()=>q*Q;
  // work in a frame of w x d metres whose north-west corner is x0,z0 and whose front looks to face
  const frame=(x0,z0,w,d,face,fn)=>{const o=[X0,Z0,q,W,D,seed,n];q='senw'.indexOf(face);[X0,Z0]=q===0?[x0,z0]:q===1?[x0,z0+d]:q===2?[x0+w,z0+d]:[x0+w,z0];[W,D]=q%2?[d,w]:[w,d];seed=x0*.731+z0*1.193;n=0;try{fn(W,D)}finally{[X0,Z0,q,W,D,seed,n]=o}};
  const indoors=fn=>{const o=part;if(o!==NIL)part=o.inner;try{fn()}finally{part=o}};
  const B=(u,v)=>at(...P(u,v));
  // a box from corner to corner. hit: also solid
  const rect=(u0,u1,v0,v1,y0,y1,c,hit)=>{if(u1-u0<.002||v1-v0<.002||y1-y0<.002)return;const[a,b]=P(u0,v0),[e,f]=P(u1,v1),x=(a+e)/2,z=(b+f)/2,w=Math.abs(e-a),d=Math.abs(f-b);if(c)at(x,z).box(x,LV+(y0+y1)/2,z,w,y1-y0,d,c);if(hit)solidBox(x,z,w,d,LV+y0,LV+y1)};
  const hit=(u0,u1,v0,v1,y0,y1)=>rect(u0,u1,v0,v1,y0,y1,null,true);
  // set something down at u,v turned by ry; fn(b) draws it round 0,0 with the floor at 0. w,d,h: how big it is for whoever bumps into it
  const put=(u,v,ry,w,d,h,fn,y=F)=>{const[x,z]=P(u,v),b=at(x,z),a=A()+ry;y+=LV;b.M=mat4(x,y,z,1,1,1,a);fn(b,x,z);b.M=null;if(h)Math.abs(Math.sin(a))>.7?solidBox(x,z,d,w,y,y+h):solidBox(x,z,w,d,y,y+h)};
  const spot=(u,v,k='town')=>{const[x,z]=P(u,v);loot.push(LV?{x,z,k,y:LV+F}:{x,z,k})};
  // a wall along u (hor) or v at line f. ops: [from, to, kind, top]: d door, o opening, w window, g shop front, b window with boards
  // for the glass upstairs: which way is in (s: along +v or +u of the frame, or back), and where the floor is
  const upIn=(hor,f,s,y)=>{const[a,b]=P(0,0),[c,d]=P(hor?0:s,hor?s:0);return[c-a,d-b,y]};
  function wall(hor,f,a0,a1,H,col,ops=[],o={}){const T=o.T||.24,trim=o.trim||TR,bar=(p,r,y0,y1,c,t=T,s=0)=>hor?rect(p,r,f-t/2+s,f+t/2+s,y0,y1,c):rect(f-t/2+s,f+t/2+s,p,r,y0,y1,c),no=(p,r,y0,y1)=>{if(r-p<.01||y1-y0<.01)return;hor?hit(p,r,f-T/2,f+T/2,y0,y1):hit(f-T/2,f+T/2,p,r,y0,y1);if(still)return;const c=cols[cols.length-1];c.wall=1;if(y0<1&&y1>2)parts.push(LV?[c.x0,c.x1,c.z0,c.z1,LV+F]:[c.x0,c.x1,c.z0,c.z1])};
    const fill=(p,r,y0,y1)=>{if(r-p<.01||y1-y0<.01)return;const s=o.dado?1.1:.55,c=o.dado||tn(col,.8);if(y0<s-.05){bar(p,r,y0,Math.min(s,y1),c);if(y1>s)bar(p,r,s,y1,col)}else bar(p,r,y0,y1,col);no(p,r,y0,y1)};
    const glass=(p,r,y0,y1,old)=>{const[x,z]=P(hor?(p+r)/2:f,hor?f:(p+r)/2);panes.push([x,z,hor===(q%2===0)?1:0,r-p,LV+y0+.02,LV+y1,old?1:0,...(LV?[upIn(hor,f,f<(hor?D:W)/2?1:-1,LV+F)]:[])])};
    const deco=(p,r)=>{if(r-p>1.5&&H>2.8&&!o.bare)dress(hor,f,p,r,T,o.T===.16?0:f<1?1:-1,col)};
    let p=a0;for(const[s,e,k,top]of[...ops].sort((a,b)=>a[0]-b[0])){fill(p,s,0,H);deco(p,s);const win='wgb'.includes(k),hi=top||(k==='g'?2.7:win?2.2:2.35),lo=k==='g'?.5:win?1:0;fill(s,e,hi,H);if(lo)fill(s,e,0,lo);if(win&&LV&&!still){no(s,e,lo,hi);cols[cols.length-1].thin=1}      // nobody falls out of a window; bullets and eyes go through
      for(const v of[s,e])bar(v-.06,v+.06,lo,hi,trim,T+.1);bar(s-.06,e+.06,hi,hi+.1,trim,T+.1);if(lo)bar(s-.08,e+.08,lo-.06,lo+.03,trim,T+.18);
      if(k==='w'){bar((s+e)/2-.025,(s+e)/2+.025,lo,hi,trim,.07);bar(s,e,1.56,1.61,trim,.07);h1();glass(s,e,lo,hi,h1()<.12)}
      if(k==='b')for(let i=0;i<3;i++)bar(s-.12,e+.12,1.1+i*.37,1.29+i*.37,tn('#77583a',.8+h1()*.35),T+.1);
      if(k==='g'){const m=Math.max(1,Math.round((e-s)/1.8));for(let i=1;i<m;i++)bar(s+(e-s)*i/m-.03,s+(e-s)*i/m+.03,lo,hi,trim,.08);for(let i=0;i<m;i++)glass(s+(e-s)*i/m,s+(e-s)*(i+1)/m,lo,hi,h1()<.2)}
      p=e}
    fill(p,a1,0,H);deco(p,a1)}
  // what hangs on a stretch of wall: pictures, notices, a clock, stains. Never behind furniture. side: 1/-1 = the room is on that side only, and the other is the street
  function dress(hor,f,p,r,T,side,col){const L=r-p,want=[];for(const s of side?[side]:[1,-1])for(let a=p+1;a<r-.8;a+=2.6+h1()*2)want.push([s,a,h1(),h1(),h1()]);const out=[];if(side&&L>7)for(let a=p+3;a<r-2.5;a+=4.6)out.push([a,h1(),h1()]);if(!still)return;
    const on=(a,s,y,fn)=>put(hor?a:f+s*T/2,hor?f+s*T/2:a,hor?s>0?0:Math.PI:s*Q,0,0,0,fn,y);
    for(const[a,c,e]of out)on(a,-side,0,b=>{if(c<.5){b.box(0,1.6,.02,1.5,1.3,.05,'#33414a');for(const s of[-1,1])b.box(s*.78,1.6,.04,.1,1.4,.1,TR);b.box(0,.94,.08,1.8,.1,.18,TR);b.box(0,2.27,.04,1.66,.1,.1,TR);if(e<.6)for(let i=0;i<3;i++)b.box(0,1.15+i*.42,.09,1.75,.17,.04,tn('#77583a',.8+hash(i,a)*.3),0,0,(hash(i,a+3)-.5)*.1)}else if(c<.72)for(let i=0;i<4;i++)b.box((i-1.5)*.5+(hash(i,a)-.5)*.1,1.6+(hash(a,i)-.5)*.3,.01,.42,.6,.012,['#c9c3ae','#a8694e','#8fa0a0','#c2a352'][(i+(e*9|0))%4],0,0,(hash(i,e)-.5)*.1);else if(c<.86){b.cyl(0,1.7,.1,.055,.055,3.2,'#6a6f70',7);b.box(0,.3,.1,.16,.2,.16,'#5a6064')}else{b.box(0,2.5,.05,.8,.5,.06,'#5a6064');for(let i=0;i<4;i++)b.box(0,2.34+i*.1,.09,.7,.03,.02,'#3a3f40')}});
    const o=part;part=o.inner;for(const[s,a,c,e,g]of want){const[x,z]=P(hor?a:f+s*.55,hor?f+s*.55:a);if(hits(x,z,.36,LV).length)continue;
      on(a,s,F,b=>{if(c<.3){const w=.5+e*.5,h=.4+g*.3;b.box(0,1.65,.015,w+.08,h+.08,.03,'#4a3525',0,0,(g-.5)*.08);b.box(0,1.65,.033,w,h,.006,['#8fa3a0','#b09a6a','#6f7f8a'][e*3|0]);b.box(0,1.65-h*.25,.038,w,h*.5,.005,['#5f6f48','#7a5a3c','#44574f'][g*3|0]);b.box(w*.15,1.65,.042,w*.2,h*.3,.005,'#c9b995')}
        else if(c<.52)for(let i=0;i<3+(e*3|0);i++)b.box((hash(i,a)-.5)*.9,1.6+(hash(a,i)-.5)*.5,.006,.21,.29,.006,i%3?'#d9d4c2':'#c9a64c',0,0,(hash(i,e)-.5)*.2);
        else if(c<.62){b.cyl(0,2.2,.02,.19,.19,.04,'#33393b',16,1,Q);b.cyl(0,2.2,.042,.165,.165,.006,'#e6e4da',16,1,Q);b.box(0,2.26,.05,.015,.1,.006,dark);b.box(.04,2.2,.05,.08,.015,.006,dark)}
        else if(c<.74){b.box(0,1.15,.01,.09,.13,.02,'#dcdcd4');b.box(0,.3,.01,.14,.09,.02,'#dcdcd4')}
        else if(c<.9)for(let i=0;i<4;i++)b.box((hash(i,a)-.5)*.8,1.9-hash(a,i)*.6,.003,.05+hash(i,e)*.12,.6+hash(e,i)*.8,.003,tn(col,.72));
        else{b.box(0,1.3,.07,.24,.5,.14,'#a8281e');b.box(0,1.62,.07,.08,.14,.08,dark);b.box(0,1.95,.01,.26,.26,.01,'#c5332a')}})}part=o}
  const walls=(w,d,H,col,ops={},o)=>{wall(true,.5,.5,w-.5,H,col,ops.b,o);wall(true,d-.5,.5,w-.5,H,col,ops.f,o);wall(false,.5,.5,d-.5,H,col,ops.l,o);wall(false,w-.5,.5,d-.5,H,col,ops.r,o);for(const u of[.5,w-.5])for(const v of[.5,d-.5])rect(u-.17,u+.17,v-.17,v+.17,0,H,o?.trim||TR)};
  const floor=(u0,u1,v0,v1,c,o={})=>{const[a,b]=P(u0,v0),[e,f]=P(u1,v1);decks.push([Math.min(a,e),Math.max(a,e),Math.min(b,f),Math.max(b,f)]);rect(u0,u1,v0,v1,-.11,.11,'#7b776d');rect(u0+.06,u1-.06,v0+.06,v1-.06,.1,F,c);if(o.tiles)indoors(()=>{for(let i=u0+1.5;i<u1-.5;i+=1.5)rect(i-.012,i+.012,v0+.3,v1-.3,F,F+.003,tn(c,.8));for(let i=v0+1.5;i<v1-.5;i+=1.5)rect(u0+.3,u1-.3,i-.012,i+.012,F,F+.0025,tn(c,.8))});if(o.boards)indoors(()=>{for(let i=v0+.8;i<v1-.3;i+=.8)rect(u0+.3,u1-.3,i-.012,i+.012,F,F+.003,tn(c,.68))})};
  const lamp=(u,v,y)=>{const[x,z]=P(u,v),e=q%2;fixtures.push({x,y:LV+y-.025,z,w:e?.26:1.3,h:.05,d:e?1.3:.26,c:'#d9dbd2'});rect(u-.7,u+.7,v-.18,v+.18,y,y+.05,steel)};
  const ring=(u0,u1,v0,v1,h,fn)=>{if(!h)return fn(u0,u1,v0,v1);const[a,b,c,d]=h;if(c>v0)fn(u0,u1,v0,c);if(d<v1)fn(u0,u1,d,v1);if(a>u0)fn(u0,a,c,d);if(b<u1)fn(b,u1,c,d)};      // a rectangle with a hole
  // the lid over the ground floor, with a parapet when nothing stands on it
  const roof=(w,d,H,col,o={})=>{ring(.2,w-.2,.2,d-.2,o.hole,(a,b,c,e)=>rect(a,b,c,e,H-.05,H,tn('#b4c0f2',1.6)));ring(-.12,w+.12,-.12,d+.12,o.hole,(a,b,c,e)=>rect(a,b,c,e,H,H+.3,col));if(!o.up){const t=o.trim||TR;rect(-.15,w+.15,-.15,.17,H+.3,H+.75,t);rect(-.15,w+.15,d-.17,d+.15,H+.3,H+.75,t);rect(-.15,.17,.17,d-.17,H+.3,H+.75,t);rect(w-.17,w+.15,.17,d-.17,H+.3,H+.75,t);hit(0,w,0,d,H,H+.5)}};
  const aircon=(u,v,y)=>{rect(u-.8,u+.8,v-.6,v+.6,y,y+1,'#8b918c');const[x,z]=P(u,v);at(x,z).cyl(x,y+1.03,z,.42,.42,.08,'#3a3f40',10)};
  // the floors above: a closed block with windows. The way up is blocked inside
  // style: p plaster with sills, b brick with lintels and a cornice, c concrete bands, g glass
  function upper(w,d,H,fl,col,o={}){const S=o.style||'p',h=3.05,T=H+.3+fl*h,trim=o.trim||TR,y0=H+.3,u0=o.in||0;const open=o.open||[];      // open: floors with rooms in them, built in towers.js. hole: where the stairs go up
    if(o.cut);else if(!o.open){rect(u0,w-u0,u0,d-u0,y0,T,col);hit(u0,w-u0,u0,d-u0,H,T)}else for(let k=0;k<fl;k++)if(!open.includes(k+1)){const c0=cols.length;ring(u0,w-u0,u0,d-u0,o.hole,(a,b,c,e)=>rect(a,b,c,e,y0+k*h,y0+k*h+h,col,true));for(let i=c0;i<cols.length;i++)cols[i].up=1}
    const gl=()=>{const r=h1();return r<.62?'#2f3f47':r<.78?'#3d5059':r<.9?'#1b1f22':'#6b5a45'};
    // floors that can be walked (uppers.js). cut(side, floor, window, middle) says what each window is: 'w' one to look out of, 'd' a door to a balcony, nothing: painted on
    const pane=(hor,f,s,c,w,a,b,col,door)=>{const[x,z]=hor?P(c,f+s*.03):P(f+s*.03,c),G=part?.glass;if(!door){const[i,j]=hor?P(c,f-s*.12):P(f-s*.12,c);panes.push([i,j,hor===(q%2===0)?1:0,w,a,b,0,upIn(hor,f,-s,y0+Math.floor((a-y0)/h)*h+F)])}if(!G||!still)return;G.add(shape(THREE.PlaneGeometry,1,1),mat4(x,(a+b)/2,z,w,b-a,1,A()+(hor?s>0?0:Math.PI:s*Q)),col)};
    const upHit=(hor,a,b,f0,f1,ya,yb,o={})=>{if(still||b-a<.01)return;f0>f1&&([f0,f1]=[f1,f0]);hor?hit(a,b,f0,f1,ya,yb):hit(f0,f1,a,b,ya,yb);Object.assign(cols[cols.length-1],{up:1,...o})};
    const balcony=(c,f,s,y)=>{const a=c-1.15,b=c+1.15,e=f+s*1.15,Y=y+F,R=(p,q,v0,v1,ya,yb)=>rect(p,q,Math.min(v0,v1),Math.max(v0,v1),ya,yb,'#5a6064');R(a,b,f+s*1.08,e+s*.02,y+1,y+1.07);for(const u of[a,b-.04]){for(const t of[.4,.72,1])R(u,u+.04,f,e,y+t,y+t+.04);R(u,u+.04,f+s*.55,f+s*.59,y+.14,y+1)}
      if(still)return;const[x0,z0]=P(a,f),[x1,z1]=P(b,e);loft({x0:Math.min(x0,x1),x1:Math.max(x0,x1),z0:Math.min(z0,z1),z1:Math.max(z0,z1),y:Y});upHit(true,a,b,f,e,Y-.15,Y);upHit(true,a,b,f+s*1.09,e,Y,Y+1.05);for(const u of[a,b-.06])upHit(true,u,u+.06,f,e,Y,Y+1.05,{thin:1})};
    const cutWall=(len,f,hor,s,y,holes,bar)=>{const a0=u0,a1=u0+len,In=-.24,g=f-s*.24,Y=y+F,doors=holes.filter(q=>q[2]);holes.sort((a,b)=>a[0]-b[0]);
      bar(a0,a1,y+2.45,y+h,col,In);upHit(hor,a0,a1,f,g,y+2.45,y+h,{wall:1});
      let p=a0;const seg=(a,b)=>{bar(a,b,y,y+.95,col,In);upHit(hor,a,b,f,g,y,y+.95,{wall:1});if(!still&&b-a>.01){const[x0,z0]=hor?P(a,f):P(f,a),[x1,z1]=hor?P(b,g):P(g,b);parts.push([Math.min(x0,x1),Math.max(x0,x1),Math.min(z0,z1),Math.max(z0,z1),Y])}};for(const q of doors){seg(p,q[0]);p=q[1]}seg(p,a1);
      p=a0;for(const q of[...holes,[a1,a1]]){bar(p,q[0],y+.95,y+2.45,col,In);upHit(hor,p,q[0],f,g,y+.95,y+2.45,{wall:1});if(q[1]>q[0]&&!q[2])upHit(hor,q[0],q[1],f,g,y+.95,y+2.45,{thin:1});p=q[1]}};
    const face=(len,f,hor,s)=>{const bar=(a,b,y,y2,c,t)=>hor?rect(a,b,Math.min(f,f+s*t),Math.max(f,f+s*t),y,y2,c):rect(Math.min(f,f+s*t),Math.max(f,f+s*t),a,b,y,y2,c);const gap=S==='g'?len:hor?o.gap||2.4:o.gapS||o.gap||2.4,m=Math.max(1,Math.floor((len-.8)/gap)),st=len/m,ww=o.ww||1.3;
      for(let k=0;k<fl;k++){if(open.includes(k+1))continue;const y=y0+k*h,holes=[];
        if(S==='g'){const c=Math.max(2,Math.round(len/2.2));for(let i=0;i<c;i++)bar(u0+.25+(len-.5)*i/c,u0+.25+(len-.5)*(i+1)/c-.08,y+.75,y+2.75,gl(),.05);bar(u0,u0+len,y+.62,y+.75,trim,.12);continue}
        if(S==='c')bar(u0,u0+len,y-.16,y+.16,tn(trim,.92),.12);
        for(let i=0;i<m;i++){const c=u0+st*(i+.5),r=h1(),kind=o.cut?.(hor?s>0?'f':'b':s>0?'r':'l',k+1,i,c),door=kind==='d',hw=door?.56:ww/2,lo=door?F:.95;if(!kind)bar(c-ww/2,c+ww/2,y+.95,y+2.45,gl(),.04);else{holes.push([c-hw,c+hw,door]);pane(hor,f,s,c,hw*2,y+lo,y+2.45,gl(),door)}
          if(!door)bar(c-.025,c+.025,y+.95,y+2.45,trim,.07);if(door){bar(c-.64,c-.55,y+F,y+2.5,trim,.06);bar(c+.55,c+.64,y+F,y+2.5,trim,.06);bar(c-.64,c+.64,y+2.43,y+2.52,trim,.06)}else bar(c-ww/2-.1,c+ww/2+.1,y+.85,y+.96,trim,.16);if(S==='b')bar(c-ww/2-.14,c+ww/2+.14,y+2.45,y+2.64,trim,.1);
          if(door);else if(r<.05)for(let j=0;j<3;j++)bar(c-ww/2-.1,c+ww/2+.1,y+1.1+j*.42,y+1.3+j*.42,'#77583a',.1);else if(r<.1)bar(c-ww/2+.1,c+.2,y-.6,y+1,pick(['#c9c3ae','#8a6a5a','#7f8f96']),.19);
          if(o.balc&&hor&&s*o.balc>0&&i%2===0){bar(c-1.15,c+1.15,y+.02,y+.14,'#a9a69a',1.15);if(o.cut)balcony(c,f,s,y);else bar(c-1.15,c+1.15,y+1,y+1.06,'#5a6064',1.15);hor&&rect(c-1.15,c+1.15,s>0?f+1.1:f-1.15,s>0?f+1.15:f-1.1,y+.14,y+1,pick(['#6f8a94','#a58a5a','#8a8f86','#7d5a4a']))}}
        if(o.cut)cutWall(len,f,hor,s,y,holes,bar)}
      if(S==='b')bar(u0-.1,u0+len+.1,T-.35,T-.1,trim,.22)};
    face(w-2*u0,d-u0,true,1);face(w-2*u0,u0,true,-1);face(d-2*u0,w-u0,false,1);face(d-2*u0,u0,false,-1);
    const c9=cols.length,rl=o.roofy,ph=rl?1.15:.6;rect(u0-.1,w-u0+.1,u0-.1,u0+.2,T,T+ph,trim,rl);rect(u0-.1,w-u0+.1,d-u0-.2,d-u0+.1,T,T+ph,trim,rl);rect(u0-.1,u0+.2,u0+.2,d-u0-.2,T,T+ph,trim,rl);rect(w-u0-.2,w-u0+.1,u0+.2,d-u0-.2,T,T+ph,trim,rl);ring(u0+.2,w-u0-.2,u0+.2,d-u0-.2,o.lid,(a,b,c,e)=>rect(a,b,c,e,T,T+.06,'#6e6d67'));
    const r=o.top||['ac','hut'];if(r.includes('ac'))for(let i=0;i<Math.max(1,w/9|0);i++){const a=u0+2+h1()*(w-2*u0-4),b=u0+1.5+h1()*(d*.4);if(rl&&a>o.lid[0]-1.9&&a<o.lid[1]+1.9)continue;aircon(a,b,T);if(rl)hit(a-.8,a+.8,b-.6,b+.6,T,T+1)}if(r.includes('hut')){const a=w*.5+(h1()-.5)*w*.3;rect(a-1.6,a+1.6,d*.55,d*.55+2.6,T,T+2.3,tn(col,.9));rect(a-1.75,a+1.75,d*.55-.15,d*.55+2.75,T+2.3,T+2.42,trim)}
    if(r.includes('tank')){const[x,z]=P(w*.25,d*.5),b=at(x,z);for(const s of[-.8,.8])for(const t of[-.8,.8]){b.box(x+s,T+.9,z+t,.14,1.8,.14,'#5f4630');if(rl)solidBox(x+s,z+t,.16,.16,T,T+1.8)}b.cyl(x,T+2.9,z,1.35,1.35,2.2,'#7a5a3e',12);b.cyl(x,T+4.35,z,.1,1.5,.8,'#4a4f50',12)}
    if(r.includes('mast')){const[x,z]=P(w*.7,d*.4),b=at(x,z);b.cyl(x,T+4,z,.05,.09,8,'#9a9d98',6);b.ball(x,T+8.1,z,.14,'#c5332a',1,1,1);for(const y of[3,5])b.box(x,T+y,z,1.4,.05,.05,'#9a9d98',y)}
    if(!still&&rl)for(let i=c9;i<cols.length;i++)cols[i].up=1;return T}
  // words on a board that looks along ry
  const words=(u,v,y,ry,t,w,h,bg,fg)=>{const[x,z]=P(u,v);if(!still)return;const m=signText(t,w,h,bg,fg);m.position.set(x+Math.sin(A()+ry)*.03,y+LV,z+Math.cos(A()+ry)*.03);m.rotation.y=A()+ry;part.late.push(m)};
  const sign=(u,v,y,ry,t,w,h,bg,fg)=>{put(u,v,ry,0,0,0,b=>b.box(0,0,-.06,w+.1,h+.1,.12,tn(bg,.7)),y);words(u,v,y,ry,t,w,h,bg,fg)};

  // ---- furniture. Built facing +v, the back at -depth/2 ----
  const cab=(u,v,ry,k='wardrobe',w=1.2,d=.55,h=1.9,col='#7a5a3c',vents)=>put(u,v,ry,w,d,h,(b,x,z)=>{const a=A()+ry,e=Math.abs(Math.sin(a))>.7;const big=(k==='wardrobe'||k==='locker')&&w>1&&h>1.8;(big?roomyBox:hollow)(b,x,F+LV,z,a,w,d,h,col);box(x,z,e?d:w,e?w:d,k);(big?fitRoomy:fitDoors)(x,F+LV,z,a,w,d,h,tn(col,1.12),vents)});
  const fridge=(u,v,ry)=>cab(u,v,ry,'fridge',.7,.72,1.75,pick(['#cfcbbd','#c9d2d0','#b9bfbd']));
  const counter=(u,v,ry,w=1.14)=>{cab(u,v,ry,'cupboard',w,.62,.86,pick(['#7d5c3c','#8a8f86','#9a8a6a']));put(u,v,ry,0,0,0,b=>b.box(0,.89,0,w+.05,.06,.67,'#a59b86'))};
  const locker=(u,v,ry)=>cab(u,v,ry,'locker',1.42,.5,1.9,pick(['#5c6862','#55636e','#6d6a5a']),true),med=(u,v,ry)=>cab(u,v,ry,'medbox',1.2,.5,1.9,'#c9d2d0',true);
  const J={
    sink:(u,v,ry)=>put(u,v,ry,1,.62,.86,(b,x,z)=>{const M=b.M;hollow(b,x,F+LV,z,A()+ry,1,.62,.86,'#8a8f86');b.M=M;lateBox(x,F+LV,z,A()+ry,1,.62,.84,'#777c74','undersink');b.box(0,.89,0,1.02,.06,.66,'#b7bab3');b.box(0,.925,.03,.56,.012,.4,'#6d7376');b.box(0,1.05,-.22,.035,.26,.035,'#9aa0a0');b.box(0,1.17,-.12,.035,.035,.22,'#9aa0a0');}),
    stove:(u,v,ry)=>put(u,v,ry,.66,.62,.9,(b,x,z)=>{const a=A()+ry;ovenIn(b,.22,.66,.44,.62,'#c9c6ba');b.box(0,.87,0,.66,.05,.62,'#c9c6ba');lateBox(x,F+LV+.22,z,a,.5,.62,.44,'#22282a','oven','oven',{rack:[{x,y:F+LV+.22+.2,z,len:.42,ax:Math.abs(Math.sin(a))>.7?'z':'x'}]});b.box(0,.91,0,.66,.03,.62,'#2c2f30');for(const s of[-1,1])for(const t of[-1,1])b.cyl(s*.16,.93,t*.14,.09,.09,.02,'#4a4f50',10);b.box(0,1.03,-.28,.66,.2,.05,'#c9c6ba')}),
    table:(u,v,ry,w=1.3,d=.8,chairs=2)=>{put(u,v,ry,w,d,.75,b=>{b.box(0,.73,0,w,.05,d,'#8a6a48');for(const s of[-1,1])for(const t of[-1,1])b.box(s*(w/2-.07),.36,t*(d/2-.07),.06,.72,.06,wood)});for(let i=0;i<chairs;i++){const s=i%2?-1:1,a=chairs>2?(i<2?-1:1)*w*.24:0;J.chair(u+(ry?s*(d/2+.28):a),v+(ry?a:s*(d/2+.28)),ry?s>0?-Q:Q:s>0?Math.PI:0)}},
    chair:(u,v,ry,c='#6d4c30')=>put(u,v,ry,.42,.42,.5,b=>{b.box(0,.45,0,.42,.05,.42,c);b.box(0,.74,-.19,.42,.46,.04,c);for(const s of[-1,1])for(const t of[-1,1])b.box(s*.17,.22,t*.17,.04,.44,.04,c)}),
    office:(u,v,ry)=>put(u,v,ry,.5,.5,.5,b=>{b.cyl(0,.25,0,.03,.03,.42,dark,7);for(let i=0;i<5;i++)b.box(Math.sin(i*1.257)*.15,.04,Math.cos(i*1.257)*.15,.05,.05,.3,dark,i*1.257);b.bev(0,.48,0,.48,.09,.46,'#33424c');b.bev(0,.82,-.2,.44,.5,.08,'#33424c',0,-.1)}),
    desk:(u,v,ry,w=1.5,pc=true)=>put(u,v,ry,w,.72,.76,b=>{b.box(0,.74,0,w,.04,.72,'#9a8260');for(const s of[-1,1])b.box(s*(w/2-.03),.36,0,.04,.72,.66,'#7d6a4e');b.box(0,.45,.32,w-.1,.5,.02,'#7d6a4e');if(pc){b.box(.1,1.02,.12,.52,.34,.04,dark);b.box(.1,1.02,.097,.47,.29,.006,'#131a1d');b.box(.1,.8,.14,.06,.12,.05,dark);b.box(.1,.77,.14,.24,.02,.16,dark);b.box(.1,.77,-.14,.42,.02,.14,'#3a3d3e')}b.box(-w*.33,.765,-.05,.21,.01,.29,'#d9d4c2',.2)}),
    bed:(u,v,ry,wd=1)=>put(u,v,ry,wd,2,.6,(b,x,z)=>{const c=pick(['#55707f','#7a4f45','#5f6e50','#8a7a5a','#64556e']);bedRoom(x,F+LV,z,A()+ry,wd,2,.39);for(const s of[-1,1])for(const t of[-1,1])b.box(s*(wd/2-.05),.19,t*.95,.09,.4,.09,wood);b.box(0,.42,0,wd,.06,2,wood);b.box(0,.49,.02,wd-.06,.08,1.92,'#b7b19d');b.box(0,.53,.28,wd+.02,.04,1.38,c);for(let i=0;i<(wd>1.3?2:1);i++)b.bev((wd>1.3?i-.5:0)*.7,.56,-.76,.52,.11,.34,'#dcd6c6',(h1()-.5)*.3);b.box(0,.62,-.98,wd,.75,.06,'#5a3f2a')}),
    sofa:(u,v,ry,w=1.9)=>put(u,v,ry,w,.85,.85,b=>{const c=pick(['#6b4038','#44574f','#5a5346','#3f5266','#735f3a']);b.box(0,.24,0,w,.26,.85,tn(c,.8));b.bev(0,.55,-.3,w,.6,.25,c);for(const s of[-1,1])b.bev(s*(w/2-.1),.45,0,.2,.34,.85,c);for(const s of[-1,1])b.bev(s*(w-.4)/4,.43,.08,(w-.46)/2,.14,.62,tn(c,1.12))}),
    low:(u,v,ry,w=1)=>put(u,v,ry,w,.55,.42,b=>{b.box(0,.39,0,w,.05,.55,'#7a5a3c');for(const s of[-1,1])for(const t of[-1,1])b.box(s*(w/2-.06),.18,t*.21,.05,.37,.05,wood);b.box(-.2,.42,.05,.24,.012,.3,'#a8443a',.3)}),
    tv:(u,v,ry)=>put(u,v,ry,1.1,.48,1,b=>{b.box(0,.22,0,1.1,.4,.44,'#4d3a2b');b.box(0,.75,-.05,.9,.54,.07,dark);b.box(0,.75,-.012,.83,.47,.008,'#131a1d');b.box(0,.46,-.05,.3,.05,.2,dark)}),
    toilet:(u,v,ry)=>put(u,v,ry,.42,.68,.8,b=>{b.loft([[0,.13,.18,0],[.25,.14,.2,.02],[.4,.2,.27,.06]],'#dcdcd4',10);b.cyl(0,.42,.06,.2,.2,.03,'#eceae2',12,1.3);b.box(0,.6,-.25,.4,.4,.18,'#dcdcd4');b.box(0,.815,-.25,.43,.03,.21,'#eceae2')}),
    basin:(u,v,ry)=>put(u,v,ry,.55,.42,.85,b=>{b.box(0,.4,-.06,.14,.8,.16,'#dcdcd4');b.bev(0,.82,0,.56,.16,.42,'#e6e4da');b.box(0,.905,.03,.38,.006,.24,'#b4b9b6');b.box(0,.98,-.15,.03,.14,.03,'#9aa0a0');b.box(0,1.55,-.2,.5,.65,.02,'#8fa3a8')}),
    tub:(u,v,ry)=>put(u,v,ry,1.65,.72,.55,b=>{b.box(0,.06,0,1.65,.12,.72,'#dcdcd4');for(const s of[-1,1]){b.box(0,.3,s*.32,1.65,.5,.08,'#dcdcd4');b.box(s*.785,.3,0,.08,.5,.6,'#dcdcd4')}b.box(0,.14,0,1.5,.03,.56,'#8f9a92');b.cyl(-.72,.68,0,.02,.02,.22,'#9aa0a0',6)}),
    stall:(u,v,ry)=>{J.toilet(u,v-.0,ry);},
    // a toilet between two thin partitions, open at the front. ry as for a toilet
    cubicle:(u,v,ry)=>{J.toilet(u,v,ry);for(const s of[-1,1])put(u+Math.cos(ry)*s*.6+Math.sin(ry)*.3,v-Math.sin(ry)*s*.6+Math.cos(ry)*.3,ry,.06,1.3,1.9,b=>{b.box(0,1.05,0,.05,1.7,1.3,'#8fa0a0');for(const t of[-.6,.6])b.box(0,.1,t,.05,.2,.05,'#5a6064')})},
    urinal:(u,v,ry)=>put(u,v,ry,.45,.3,1.1,b=>{b.bev(0,.78,0,.4,.6,.26,'#dcdcd4');b.box(0,.8,.12,.24,.4,.03,'#b4b9b6');b.box(0,1.2,-.08,.04,.25,.04,'#9aa0a0')}),
    // a board on a wall: v is the wall's inner face, ry the way it looks. c: the face, marks: rows of writing
    board:(u,v,ry,w=2,h=1,c='#2f4a3c',mark='#c9ccc4')=>put(u,v,ry,0,0,0,b=>{b.box(0,1.6,.03,w+.12,h+.12,.04,'#6d4c30');b.box(0,1.6,.056,w,h,.012,c);for(let i=0;i<5;i++)b.box(-w*.35+i*w*.17,1.6+h*.3-(i%3)*h*.24,.066,w*.12,.025,.004,mark,0,0,(hash(i,u+v)-.5)*.2)}),
    // a worktop with a steel top. No doors, so nothing to search
    worktop:(u,v,ry,w=2,d=.7)=>put(u,v,ry,w,d,.9,b=>{b.box(0,.89,0,w,.05,d,'#b7bab3');b.box(0,.3,0,w-.1,.03,d-.1,'#8d9490');for(const s of[-1,1])for(const t of[-1,1])b.box(s*(w/2-.06),.44,t*(d/2-.06),.05,.88,.05,'#8d9490')}),
    // glass on posts over a counter
    screen:(u,v,ry,w=3)=>put(u,v,ry,w,.08,2.1,b=>{for(let i=0;i<=Math.round(w/1.5);i++)b.box(-w/2+i*w/Math.round(w/1.5),1.6,0,.05,1,.06,'#8d9490');b.box(0,2.1,0,w,.05,.07,'#8d9490');for(const s of[-1,1])b.box(s*w*.25,1.75,0,w*.42,.5,.012,'#9fb0b4')}),
    // a rope between two posts, to queue along
    rail:(u,v,ry,w=2)=>put(u,v,ry,w,.12,1,b=>{for(const s of[-1,1]){b.cyl(s*w/2,.5,0,.03,.03,1,'#9aa0a0',8);b.cyl(s*w/2,.02,0,.16,.18,.04,'#5a6064',10)}b.box(0,.92,0,w,.05,.04,'#8a2a2a')}),
    curtain:(u,v,ry,w=1)=>put(u,v,ry,0,0,0,b=>{b.box(0,2.15,0,w,.04,.04,'#8d9490');for(let i=0;i<4;i++)b.box(-w/2+.08+i*.14,1.2,(i%2)*.05,.14,1.85,.03,'#7a3f4a')}),
    bench:(u,v,ry,w=1.8)=>put(u,v,ry,w,.5,.48,b=>{for(let i=0;i<3;i++)b.box(0,.45,-.16+i*.16,w,.05,.13,'#8a7050');for(const s of[-1,1])b.box(s*(w/2-.15),.22,0,.06,.43,.4,'#3a3f40')}),
    seats:(u,v,ry,m=4,c='#3f5266')=>put(u,v,ry,m*.58,.6,.85,b=>{b.box(0,.3,-.05,m*.58,.06,.08,'#5b6064');for(const s of[-1,1])b.box(s*(m*.29-.2),.15,-.05,.06,.3,.45,'#5b6064');for(let i=0;i<m;i++){const x=(i-(m-1)/2)*.58;b.box(x,.42,.02,.52,.06,.5,c);b.box(x,.7,-.24,.52,.5,.06,c,0,-.1)}}),
    till:(u,v,ry,w=2)=>put(u,v,ry,w,.75,1,b=>{b.box(0,.48,0,w,.96,.75,'#8a8f86');b.box(0,.98,0,w+.06,.05,.8,'#b7bab3');b.box(0,.4,.38,w-.2,.3,.01,'#a24434');b.box(w*.28,1.1,-.02,.42,.2,.38,dark);b.box(w*.28,1.27,-.1,.34,.2,.05,dark,0,-.3);b.box(w*.28,1.01,.12,.4,.03,.3,'#3a3d3e')}),
    desk2:(u,v,ry,w=3)=>put(u,v,ry,w,.8,1.1,b=>{b.box(0,.53,0,w,1.06,.7,'#7a5a3c');b.box(0,1.08,0,w+.1,.06,.85,'#a59b86');for(let i=0;i<Math.round(w);i++)b.box(-w/2+.5+i*w/Math.round(w),.55,.355,w/Math.round(w)-.14,.8,.015,'#6a4c32');b.box(-w*.2,1.22,0,.34,.24,.05,dark);b.ball(w*.3,1.14,.1,.05,'#c9a13a')}),
    plant:(u,v)=>put(u,v,0,.44,.44,.9,b=>{b.cyl(0,.2,0,.2,.15,.4,'#8a4a34',10);b.cyl(0,.405,0,.18,.18,.02,'#3b2c20',10);for(let i=0;i<9;i++){const a=i*2.4,l=.35+hash(i,seed)*.35;b.box(Math.sin(a)*.1,.4+l/2,Math.cos(a)*.1,.05,l,.015,i%3?'#6a5f34':'#56683a',a,Math.cos(a)*.4,-Math.sin(a)*.4)}}),
    shelf:(u,v,ry,l=4,k='shelf')=>{put(u,v,ry,l,.8,1.7,(b,x,z)=>{const e=Math.abs(Math.sin(A()+ry))>.7;b.box(0,.85,0,l,1.7,.06,'#8d8a7e');for(const s of[-1,1])b.box(s*(l/2-.02),.85,0,.04,1.7,.76,'#7d7a6e');box(x,z,e?.8:l,e?l:.8,k);const rack=boxes[boxes.length-1].rack=[];for(const y of[.18,.68,1.18]){b.box(0,y,0,l,.045,.8,'#b9b4a4');for(const s of[-1,1]){const[a,c]=[x+Math.sin(A()+ry)*s*.23,z+Math.cos(A()+ry)*s*.23];rack.push({x:a,y:LV+F+y+.024,z:c,len:l-.14,ax:e?'z':'x'})}}})},
    safe:(u,v,ry)=>cab(u,v,ry,'armory',1.42,.5,1.9,'#4a4f46',true),
    bar:(u,v,ry,w=5)=>{put(u,v,ry,w,.7,1.1,b=>{b.box(0,.53,0,w,1.06,.5,'#5a3d28');b.box(0,1.08,.05,w+.1,.06,.75,'#8a6038');b.cyl(0,.2,.36,.025,.025,w-.1,'#b9953f',7,1,0,Q)});for(let i=0;i<Math.floor(w/1.1);i++)put(u+(ry===0?-w/2+.7+i*1.1:0),v,ry,0,0,0,b=>{const t=ry===0?0:-w/2+.7+i*1.1;b.cyl(t,.4,.8,.03,.03,.76,'#8d9490',7);b.cyl(t,.03,.8,.18,.2,.04,'#8d9490',10);b.cyl(t,.8,.8,.18,.18,.08,'#6b2f2a',10)})},
    booth:(u,v,ry)=>{put(u,v,ry,1.5,2.1,.8,b=>{for(const s of[-1,1]){b.box(0,.24,s*.78,1.5,.44,.5,'#7a2f2a');b.box(0,.74,s*1,1.5,.66,.12,'#8a3a34')}b.box(0,.74,0,1.4,.05,.72,'#c9c6ba');b.cyl(0,.37,0,.05,.05,.7,'#8d9490',8)})},
    pool:(u,v,ry)=>put(u,v,ry,2.4,1.35,.85,b=>{b.box(0,.72,0,2.4,.22,1.35,'#5a3a24');b.box(0,.835,0,2.15,.01,1.1,'#2f6a4a');for(const s of[-1,1])for(const t of[-1,1])b.box(s*1,.32,t*.5,.14,.64,.14,'#4a2f1e');for(let i=0;i<6;i++)b.ball((h1()-.5)*1.8,.87,(h1()-.5)*.8,.03,pick(['#c5332a','#d3ab3c','#e6e4da','#2f4f86']),1,1,1);b.cyl(.2,.855,.1,.008,.014,1.3,'#b08a5a',6,1,0,Q)}),
    pew:(u,v,ry,w=3)=>put(u,v,ry,w,.5,.9,b=>{b.box(0,.45,.02,w,.06,.44,'#6b4a30');b.box(0,.72,-.22,w,.5,.06,'#6b4a30');for(const s of[-1,1])b.box(s*(w/2-.05),.35,0,.06,.7,.5,'#5a3d28')}),
    bunk:(u,v,ry)=>put(u,v,ry,.95,2,1.75,(b,x,z)=>{bedRoom(x,F+LV,z,A()+ry,.95,2,.39);for(const s of[-1,1])for(const t of[-1,1])b.box(s*.43,.88,t*.96,.05,1.76,.05,'#5a6064');for(const y of[.42,1.32]){b.box(0,y,0,.9,.05,1.94,'#6a6f70');b.box(0,y+.09,0,.82,.13,1.86,'#9a968a');b.bev(0,y+.19,-.72,.5,.09,.32,'#c9c6b2')}b.box(0,.53,.3,.86,.05,1.2,'#5d6b73')}),
    // the way up, shut with whatever was at hand. w wide, about 2.4 deep, the stairs rise away from the front
    stairs:(u,v,ry,w=2)=>put(u,v,ry,w,2.4,2.4,b=>{for(let i=0;i<9;i++)b.box(0,.09+i*.18,.95-i*.25,w,.18,.26,i%2?'#8d8a7e':'#98958a');for(const s of[-1,1])b.box(s*(w/2-.03),1.35,0,.04,.05,2.5,'#5a6064',0,.63);
      b.box(-.15*w,1.1,.72,.9,.5,.5,'#7a5a3c',.3,.35);b.box(.22*w,1.5,.35,.75,.75,.45,'#6b4f33',-.4,.2,.4);b.box(0,1.85,-.1,w*.8,.05,.7,'#8a6a48',.2,-.5);b.bev(-.2*w,1.95,.1,.8,.3,.5,'#6b4038',.4,.5);for(let i=0;i<3;i++)b.box(0,.75+i*.55,1.06,w+.1,.17,.045,tn('#77583a',.8+i*.15),0,0,(i-1)*.12)}),
    rug:(u,v,w,d)=>{const c=pick(['#7a3f34','#3f5266','#6a6a48','#8a7448']);rect(u-w/2,u+w/2,v-d/2,v+d/2,F,F+.012,c);rect(u-w/2+.14,u+w/2-.14,v-d/2+.14,v+d/2-.14,F+.012,F+.016,tn(c,1.3))},
    litter:(u0,u1,v0,v1,m=14)=>{for(let i=0;i<m;i++)put(u0+h1()*(u1-u0),v0+h1()*(v1-v0),h1()*3,0,0,0,b=>b.box(0,.012,0,.12+h1()*.25,.015,.1+h1()*.25,pick(['#cfc8b4','#8d6b48','#6e685c','#a9a493'])))},
    blood:(u,v,s=.7)=>put(u,v,0,0,0,0,b=>{for(let i=0;i<5;i++)b.cyl((h1()-.5)*s*1.4,.008+i*.0015,(h1()-.5)*s*1.4,s*(.15+h1()*.35),s*(.15+h1()*.35),.006,i%2?'#2a0b0a':'#35100d',7,.7,0,0,h1()*3)}),
    // suitcases people left behind. Shut, flat and too worn to hold anything; whole ones are boxes
    bin:(u,v,ry,y=0)=>put(u,v,ry,1.5,.95,1.15,(b,x,z)=>{const c='#3d5744';for(const s of[-1,1]){b.box(0,.6,s*.445,1.5,.95,.06,c);b.box(s*.72,.6,0,.06,.95,.83,c);for(let i=-2;i<=2;i++)b.box(i*.3,.6,s*.49,.07,.85,.04,'#334a3a')}b.box(0,.17,0,1.38,.08,.83,'#26332b');
      
      // rubbish in one end, and room to sit in the other
      for(let i=0;i<5;i++)b.ball(.44+(hash(i,x)-.5)*.16,.32+(i>2?.17:0)+hash(x,i)*.04,(i%3-1)*.25+(i>2?.12:0),.15+hash(i,3)*.03,['#23272a','#2c3134','#3a4a3e','#6b6a5c'][i%4],.8,1,0,i);for(let i=0;i<3;i++)b.box(.45+(hash(i,z+1)-.5)*.2,.62,(i-1)*.25,.2,.1,.16,['#a08458','#8a2f28','#d6d2c4'][i%3],hash(i,z)*3,.3);for(let i=0;i<5;i++)b.box(-.4+(hash(i,z+7)-.5)*.45,.217,(hash(i,x+4)-.5)*.5,.2,.012,.14,['#a08458','#d6d2c4','#6e685c'][i%3],hash(i,z+2)*3);
      lateBox(x,y+LV,z,A()+ry,1.5,.95,1.1,'#2b3d31','dumpster','bin',{far:170})},y)};
  // everything fn() builds stands on a floor whose top is at y
  const level=(y,fn)=>{const o=LV,n=boxes.length,l=lateBoxes.length,c=cols.length;LV=y-F;try{fn()}finally{if(y>2)for(let i=c;i<cols.length;i++)cols[i].up=1;{for(let i=n;i<boxes.length;i++)boxes[i].up=y;for(const q of lateBoxes.slice(l))q.up=y}LV=o}};
  return{P,A,frame,level,indoors,rect,hit,put,spot,wall,walls,floor,lamp,roof,aircon,upper,words,sign,ring,cab,fridge,counter,locker,med,J,tn,pick,h1,B,F,Q}}
