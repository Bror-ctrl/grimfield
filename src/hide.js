// ---------- hiding: in wardrobes and lockers, under beds and in dumpsters ----------
// A place is measured from its middle on the floor: u to the side, v out of its front. me.hid (and hid of a friend) says who is in which:
// {id: the place, o: which way in, ph: 1 getting in, 2 inside, 3 coming out, t: how far along, pk: peeking, K: a backpack or long gun to put down first}
// The whole way in is worked out from t (hidAt), so every PC shows the same. Coming out is the same way back
const HIDES=new Map(),HBED=10000,HIN=.9,
  hidPt=(H,u,v)=>{const c=Math.cos(H.ry),s=Math.sin(H.ry);return[H.x+u*c+v*s,H.z-u*s+v*c]},hidUV=(H,x,z)=>{const c=Math.cos(H.ry),s=Math.sin(H.ry),a=x-H.x,b=z-H.z;return[a*c-b*s,a*s+b*c]};
boxes.forEach((b,i)=>{const f=b.fr;if(!f)return;const k=b.roomy?'closet':b.k==='dumpster'?'bin':0;if(k)HIDES.set(i,{id:i,k,b,x:b.x,z:b.z,y:f.y,ry:f.ry,w:f.w,d:f.d,h:f.h,cx:k==='closet'?closetRoom(f.w).cx:0,rw:k==='closet'?closetRoom(f.w).w:0,slats:!!f.vents})});
hideBeds.forEach((q,i)=>HIDES.set(HBED+i,{id:HBED+i,k:'bed',...q}));
const hidName=H=>H.k==='bed'?'under the bed':'in the '+boxName(H.b),hidOpen=H=>H.k!=='bed'&&isOpen(H.id);
// ---- the ways in: for a wardrobe or a dumpster one, for a bed from both sides with the head at either end
function hidFree(H,u,v,r=.27){const[x,z]=hidPt(H,u,v),p={x,z};push(p,r,standAt(x,z,H.y));for(const b of boxes)if(b!==H.b&&Math.abs(b.x-x)<2&&Math.abs(b.z-z)<2&&Math.abs((b.up??0)-H.y)<1.5&&Math.hypot(Math.max(0,Math.abs(x-b.x)-b.hw),Math.max(0,Math.abs(z-b.z)-b.hd))<r+.06)return false;return Math.hypot(p.x-x,p.z-z)<.012&&Math.abs(standAt(x,z,H.y)-H.y)<.35}
function hidWays(H){if(H.ways)return H.ways;const W=H.ways=[];
  if(H.k==='closet'){for(const v of[.8,.7,.6])if(hidFree(H,H.cx,H.d/2+v,.34)){W.push({u:H.cx,v:H.d/2+v});break}}
  else if(H.k==='bin'){for(const u of[-.3,0,-.5,.3])if(hidFree(H,u,H.d/2+.42,.34)){W.push({u,v:H.d/2+.42});break}}
  else for(const s of[1,-1]){const u=s*(H.w/2+.37);for(const dir of[-1,1])for(const at of[0,.25,-.25,.5,-.5]){const v=at;if(hidFree(H,u,v,.34)&&[-.75,-.4,0,.4,.6].every(q=>hidFree(H,u,v+q*dir,.24))){W.push({u,v,s,dir});break}}}
  return W}
// where whoever looks for somebody in there goes to stand, and where the way in starts
function hidFront(H,o=0){const w=hidWays(H)[o]||hidWays(H)[0];if(!w){const[x,z]=hidPt(H,H.k==='bed'?H.w/2+.4:H.cx||0,H.k==='bed'?0:H.d/2+.5);return{x,z,y:H.y}}const[x,z]=hidPt(H,w.u,H.k==='closet'?H.d/2+.6:w.v);return{x,z,y:H.y}}
// is this one out of sight? A wardrobe with its doors open hides nobody
const hidOK=p=>{const h=p?.hid;if(!h||h.ph!==2)return false;const H=HIDES.get(h.id);return!!H&&!hidOpen(H)};

// ---- the poses ----
const HP=(b,o)=>({...b,...o}),H_ST={y:.95,hz:0,hx:0,up:[.03,0,0],head:[0,0,0],R:[.05,0,-.14],L:[.05,0,.14],Re:-.2,Le:-.2,LR:[0,0,-.02],LL:[0,0,.02],LRk:0,LLk:0},
  H_IN=HP(H_ST,{y:.925,hx:.02,up:[.06,0,0],head:[.04,0,0],R:[.16,0,.06],L:[.16,0,-.06],Re:-1.95,Le:-1.95,LR:[-.22,0,-.03],LL:[-.2,0,.03],LRk:.42,LLk:.38}),
  H_PULL=HP(H_IN,{R:[-1.15,0,-.1],L:[-1.15,0,.1],Re:-.35,Le:-.35,up:[.14,0,0]}),H_SHUT=HP(H_IN,{R:[-.75,0,-.1],L:[-.75,0,.1],Re:-.75,Le:-.75}),
  H_BOW=HP(H_ST,{y:.66,hz:-.12,hx:.35,up:[.55,0,0],head:[-.35,0,0],R:[-1.1,0,-.05],L:[-1.1,0,.05],Re:-.3,Le:-.3,LR:[-1.55,0,-.16],LL:[-1.2,0,.12],LRk:1.75,LLk:1.5}),
  H_LIE=HP(LIE_FRONT,{y:.145,hx:1.53,up:[-.03,0,0],head:[-.06,0,0],R:[.1,0,-.06],L:[.1,0,.06],Re:-.12,Le:-.12,LR:[.02,.85,-.08],LL:[.02,-.85,.08],LRk:.11,LLk:.11}),
  H_CR=HP(H_LIE,{head:[-.25,0,0],R:[-2.65,0,-.25],L:[-2.65,0,.25],Re:-.65,Le:-.65}),
  H_RIM=HP(H_ST,{y:.9,hx:.12,up:[.35,0,0],head:[-.25,0,0],R:[-.95,0,-.18],L:[-.95,0,.18],Re:-.45,Le:-.45,LR:[-.35,0,-.05],LL:[-.35,0,.05],LRk:.5,LLk:.5}),
  H_UP=HP(H_ST,{y:1.5,hx:.45,up:[.25,0,0],head:[-.4,0,0],R:[-.15,0,-.35],L:[-.15,0,.35],Re:-.15,Le:-.15,LR:[-1.75,0,-.12],LL:[-1.5,0,.12],LRk:2.1,LLk:2}),
  H_SIT={y:.27,hz:.16,hx:-.62,up:[.1,0,0],head:[.5,0,0],R:[-.2,0,-.02],L:[-.2,0,.02],Re:-1.2,Le:-1.2,LR:[-1.5,0,-.07],LL:[-1.5,0,.07],LRk:2.45,LLk:2.45},
  H_LID=HP(H_SIT,{R:[-1.5,0,-.1],L:[-1.5,0,.1],Re:-.9,Le:-.9});
// lying with the knees out to the sides, for a short bed
const H_FR=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,-Math.PI/2,-.78,'ZYX')),H_FL=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,Math.PI/2,.78,'ZYX'));
// legs: false keeps what walk() made of them
function hidMix(m,A,B,w,legs=true){if(legs)return hitMix(m,A,B,w,true);for(const n of['up','head','R','L'])m[n].rotation.set(lerp(A[n][0],B[n][0],w),lerp(A[n][1],B[n][1],w),lerp(A[n][2],B[n][2],w));m.Re.rotation.x=lerp(A.Re,B.Re,w);m.Le.rotation.x=lerp(A.Le,B.Le,w)}
// how long the parts take. K: seconds for putting the backpack and the long guns down
const hidPlan=(H,K)=>{const k=K?HIN:0;return H.k==='closet'?{a:.4,b:.4+k,c:1.6+k,D:2.1+k}:H.k==='bin'?{a:.45,b:.45+k,c:1.75+k,D:2.35+k}:{a:.45,b:.45+k,c:1.15+k,D:2.35+k}};
// where the body is at t: x, z, which way it faces, and how far along each part is
function hidAt(H,o,t,K){const P=hidPlan(H,K),w=hidWays(H)[o]||hidWays(H)[0]||{u:H.cx||0,v:H.d/2+.7,s:1,dir:1},e=(a,b)=>smooth(clamp((t-a)/(b-a),0,1));let u,v,f;
  if(H.k==='closet'){const s=K?e(P.a-.2,P.a+.15):0,i=e(P.b,P.c);u=lerp(w.u,H.cx,i);v=lerp(lerp(w.v,H.d/2+.56,s),H.d>.52?-.03:-.045,i);f=H.ry+Math.PI*(1-e(P.b-.1,P.b+.62))}
  else if(H.k==='bin'){const i=e(P.b+.35,P.b+.95),j=e(P.b+.9,P.c);u=lerp(lerp(w.u,-.28,i),-.43,j);v=lerp(w.v,0,i);f=H.ry+Math.PI-Math.PI/2*e(P.b+.3,P.b+.95)}
  else{const i=clamp((t-P.c+.05)/(P.D-P.c+.05),0,1),q=i+Math.sin(i*Math.PI*6)/(Math.PI*6)*.7,un=w.s*(H.w/2-(H.d>1.9?.285:.5)),hv=(H.d>1.9?.09:0)*w.dir;u=lerp(w.u,un,q);v=lerp(w.v,hv,smooth(i));f=H.ry+(w.dir<0?Math.PI:0)}
  const[x,z]=hidPt(H,u,v);return{x,z,y:H.y,f,u,v,P,w,e}}
// what is taken off first: [where it ends up, how it lies there]
function hidSpots(H,w,pack){const R=(x,y,z,o='XYZ')=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z,o)),h=Math.PI/2;
  if(H.k==='closet'){const{sx,sh}=closetRoom(H.w);return{p:[sx,.05,-.02,R(0,0,0)],wide:sh-.03,g:i=>[H.cx-H.rw/2+.05+i*.06,.05,-H.d/2+.16,'y']}}
  if(H.k==='bin')return{p:[.4,.66,.02,R(-h,0,0)],g:i=>[0,i<2?.66:.42,(i%2?1:-1)*(H.d/2-.09),'x']};
  const f=w.dir*(H.d/2);return{p:[-w.s*(H.w/2-.235),.01,f*.66,R(-h,0,0)],g:i=>[-w.s*(H.w/2-.14),.01+i*.1,-f*(pack?.33:.15),'z']}}
const _hdA=new THREE.Matrix4(),_hdP=new THREE.Vector3(),_hdQ=new THREE.Quaternion(),_hdS=new THREE.Vector3();
// the things themselves: taken from the back, and put back there at the end
function hidKit(m,s,H,w){if(m.kit)return m.kit;const g=new THREE.Group(),L=[],p=s.wear?.p,S=hidSpots(H,w,!!p);scene.add(g);
  const full=m.skin.geometry;if(p){const o=playerModel(s===me?net.slot:s.c,{...s.wear,p:undefined},s.lk).skin;m.skin.geometry=o.geometry;o.skeleton.dispose();const q=wearPart(p),M=q.geometry.userData.mid||[0,1.3,-.25],bb=q.geometry.boundingBox;g.add(q);
      const[u,y,v,r]=S.p,lie=H.k!=='closet';L.push({o:q,b0:new THREE.Matrix4().compose(new THREE.Vector3(M[0],M[1]-.98,M[2]),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,Math.PI,0)),new THREE.Vector3(1,1,1)),u,v,y:y-(lie?bb.min.z:bb.min.y),r,pack:1})}
  const used={};let n=0;for(const b of[...(m.back||[]).filter(b=>b.i===s.w),...(m.back||[]).filter(b=>b.i!==s.w)]){if(!(s.hv>>b.i&1)||b.sp&&used[b.sp])continue;used[b.sp]=1;const q=weaponModel(b.i);g.add(q);const[u,y,v,ax]=S.g(n++),bb=new THREE.Box3().setFromObject(q),tall=bb.max.y-bb.min.y>bb.max.z-bb.min.z,Z=Math.PI/2,r=new THREE.Quaternion().setFromEuler(new THREE.Euler(...(ax==='y'?tall?[0,0,0]:[-Z,0,0]:ax==='z'?tall?[Z,0,0]:[0,0,Z]:tall?[0,0,Z]:[0,Z,0])));b.rp&&(b.position.copy(b.rp),b.quaternion.copy(b.rq));
    L.push({o:q,b0:new THREE.Matrix4().compose(b.position.clone(),b.quaternion.clone(),new THREE.Vector3(1,1,1)),u,v,y,r,gun:1})}
  for(const q of L){q.q1=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,H.ry,0)).multiply(q.r);const c=q.o,[x,z]=hidPt(H,q.u,q.v);q.p1=new THREE.Vector3(x,H.y+q.y,z);
    if(q.pack&&S.wide){const b=c.geometry.boundingBox;q.sc=Math.min(1,S.wide/(b.max.x-b.min.x))}if(H.k==='bed'){const[X,Z]=hidPt(H,w.s*(H.w/2+.14),q.v);q.pm=new THREE.Vector3(X,H.y+.06,Z)}
    if(q.gun){const b=new THREE.Box3().setFromObject(c).applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(q.r)),mx=(b.min.x+b.max.x)/2,mz=(b.min.z+b.max.z)/2,[X,Z]=hidPt(H,q.u-mx,q.v-mz);q.p1.set(X,H.y+q.y-b.min.y,Z)}}
  return m.kit={g,L,full}}
function hidKitOff(m){const k=m.kit;if(!k)return;scene.remove(k.g);m.skin.geometry=k.full;m.kit=null}
const hidLoad=s=>s.wear?.p||(s.hv??0)&((1<<2)|(1<<3)|(1<<5)|(1<<6)|(1<<7)|(1<<8)|(1<<9)|(1<<10)|(1<<11)|(1<<12)|(1<<AXE))?1:0;
// called from dress(): true while somebody is hiding, or on the way in or out
function hidePose(m,s,dt){const h=s.hid,H=h&&HIDES.get(h.id);if(!H){if(m.kit)hidKitOff(m);return false}
  const q=hidAt(H,h.o,h.t,h.K),{P,e,w}=q,t=h.t,a=m.a,T=performance.now()/1000;a.air=a.land=0;m.g.visible=true;m.g.position.set(q.x,H.y+(H.k==='closet'?.047*ease(H.d/2+.3,H.d/2,q.v):0),q.z);m.g.rotation.set(0,q.f,0,'YXZ');m.hips.rotation.y*=.5;
  for(const g of m.wm)g.visible=false;for(const g of m.back)g.visible=false;m.hold=0;m.Rh.rotation.set(-.12,1.25,.08,'YXZ');m.Lh.rotation.set(-.12,-1.25,-.08,'YXZ');
  const br=Math.sin(T*1.5+(s.c|0))*.012;
  if(H.k==='closet'){
    if(t<P.a+.01&&!h.K||t<P.a-.15)hidMix(m,H_ST,H_PULL,Math.sin(clamp(t/.4,0,1)*Math.PI)*.9,false);
    else if(t<P.b){const k=Math.sin(smooth(clamp((t-P.a+.15)/(P.b-P.a+.15),0,1))*Math.PI),b=poseNow(m);hidMix(m,b,H_BOW,Math.min(1,k*1.25))}
    else if(t<P.c){const k=e(P.b,P.c),b=poseNow(m);if(t>P.c-.35){const f=e(P.c-.35,P.c);hitMix(m,b,H_IN,f,true)}else hidMix(m,H_ST,H_IN,k,false)}
    else{const k=clamp((t-P.c)/(P.D-P.c),0,1);hidMix(m,H_IN,H_SHUT,Math.sin(clamp(k*1.9,0,1)*Math.PI));if(h.pk){m.up.rotation.x+=.05*h.pk;m.R.rotation.x-=.45*h.pk;m.Re.rotation.x+=.5*h.pk;m.head.rotation.x-=.04*h.pk}}
    if(t>=P.D-.01){m.head.rotation.y=Math.sin(T*.5+(s.c|0))*.22}
  }else if(H.k==='bin'){const S=H_SIT;
    if(t<P.a)hidMix(m,H_ST,HP(H_PULL,{R:[-1.5,0,-.1],L:[-1.5,0,.1]}),Math.sin(clamp(t/P.a,0,1)*Math.PI),false);
    else if(t<P.b){const k=Math.sin(smooth((t-P.a)/(P.b-P.a))*Math.PI);hidMix(m,H_ST,HP(H_RIM,{up:[.5,0,0]}),k)}
    else{const r=t-P.b;if(r<.3)hidMix(m,H_ST,H_RIM,smooth(r/.3));else if(r<.65)hidMix(m,H_RIM,H_UP,smooth((r-.3)/.35));else if(r<.85)hidMix(m,H_UP,H_UP,1);else if(t<P.c)hidMix(m,H_UP,S,smooth((t-P.b-.85)/(P.c-P.b-.85)));
      else hidMix(m,S,H_LID,Math.sin(clamp((t-P.c)/(P.D-P.c),0,1)*Math.PI)*.9+.0);if(h.pk){const k=h.pk*.8;m.R.rotation.x=lerp(m.R.rotation.x,-1.5,k);m.Re.rotation.x=lerp(m.Re.rotation.x,-.9,k)}}
    if(t>=P.D-.01)m.head.rotation.y=Math.sin(T*.5)*.25
  }else{const bent=H.d<1.9,k0=e(0,P.a);
    if(t<P.a)hidMix(m,H_ST,KNEEL_UP,k0);
    else if(t<P.b){hidMix(m,KNEEL_UP,KNEEL_UP,1);m.up.rotation.x+=.25*Math.sin((t-P.a)/(P.b-P.a)*Math.PI)}
    else if(t<P.b+.35)hidMix(m,KNEEL_UP,PUSH_UP,smooth((t-P.b)/.35));
    else if(t<P.c)hidMix(m,PUSH_UP,H_CR,smooth((t-P.b-.35)/(P.c-P.b-.35)));
    else{const i=clamp((t-P.c)/(P.D-P.c),0,1),c=Math.sin(i*Math.PI*6)*(1-i*i)*Math.min(1,i*6);hidMix(m,H_CR,H_LIE,ease(.5,1,i));if(bent){const f=ease(.2,.6,i),f2=ease(.5,1,i);for(const[S,g]of[['LR',1],['LL',-1]]){m[S].quaternion.slerp(g>0?H_FR:H_FL,f);m[S+'k'].rotation.x=lerp(.11,1.5,f2)}}m.LR.rotation.z-=.16*Math.max(0,c);m.LL.rotation.z+=.16*Math.max(0,-c);m.R.rotation.z-=.22*Math.max(0,c);m.L.rotation.z+=.22*Math.max(0,-c);m.hips.rotation.z=c*.05;
      if(t>=P.D-.01)m.head.rotation.y=-w.s*w.dir*(.3+.1*Math.sin(T*.6))}}
  m.up.rotation.x+=br;
  // backpack and long guns: from the back to their place
  if(h.K){const K=hidKit(m,s,H,w);m.g.updateMatrixWorld(true);K.L.forEach((o,i)=>{const Q=P.b-P.a+.1,a0=P.a-.1+(o.pack?K.L.length>1?.4*Q:0:(i-(K.L[0].pack?1:0))*.05),k=clamp((t-a0)/(o.pack?P.b-.03-a0:K.L[0].pack?.5*Q:Q-.1),0,1),f=smooth(k);_hdA.multiplyMatrices(m.up.matrixWorld,o.b0);_hdA.decompose(_hdP,_hdQ,_hdS);
      if(k>0){const c=Math.sin(f*Math.PI);const y0=_hdP.y;if(o.pm){const g=smooth(clamp(k/.6,0,1));_hdP.lerp(o.pm,g).lerp(o.p1,smooth(clamp((k-.55)/.45,0,1)))}else _hdP.lerp(o.p1,f);o.o.scale.set(lerp(1,o.sc||1,f),1,1);if(H.k==='bin')_hdP.y=lerp(y0,o.p1.y,smooth(k*k*k));_hdQ.slerp(o.q1,o.pm?smooth(clamp(k/.55,0,1)):f);_hdP.y+=c*(H.k==='bed'?0:H.k==='bin'?.42:.1);const sd=(i%2?1:-1)*c*(o.pm?0:.34);_hdP.x+=Math.cos(q.f)*sd;_hdP.z-=Math.sin(q.f)*sd}
      o.o.position.copy(_hdP);o.o.quaternion.copy(_hdQ);
      if(k>.12&&k<.9&&(o.pack||i===(K.L[0].pack?1:0))){m.up.worldToLocal(_hdP);const g=Math.min(1,(k-.12)*6,(.9-k)*6),r=m.R.quaternion.clone(),re=m.Re.quaternion.clone(),l=m.L.quaternion.clone(),le=m.Le.quaternion.clone();
        const w=o.pack?.15:.02;hand(m,'R',V(_hdP.x-w,_hdP.y+.04,_hdP.z));hand(m,'L',V(_hdP.x+w,_hdP.y+(o.pack?.04:.16),_hdP.z));for(const[n,z]of[['R',r],['Re',re],['L',l],['Le',le]])m[n].quaternion.copy(z.slerp(m[n].quaternion,g))}})}
  blend(m,'hide'+H.k,dt);return true}

// ---- my own way in and out ----
let hidFade=0;
function hideGo(H){const o=hidPick(H);if(o<0){log('There is no room to get in');return}if(hidTaken(H)){log('Somebody is in there already');return}
  me.cv=null;me.ln=0;me.cr=0;me.aim=me.bino=false;me.fl=0;me.re=me.reN=0;me.fill=null;me.heal=0;fire=false;closeBag();
  const w=hidWays(H)[o],[x,z]=hidPt(H,w.u,w.v);me.hid={id:H.id,o,ph:0,t:0,pk:0,K:hidLoad({wear:me.wear,hv:me.have.reduce((s,h,i)=>s|(h?1<<i:0),0)}),x,z,w:0}}
// the nearest way in that nobody is standing in
function hidPick(H){let b=-1,bd=1e9;hidWays(H).forEach((w,i)=>{const[x,z]=hidPt(H,w.u,w.v),d=Math.hypot(x-me.x,z-me.z)+(w.dir===1?.15:0);if(d<bd&&d<2.1&&(d<.3||!walled(me.x,me.z,x,z))){bd=d;b=i}});return b}
const hidTaken=H=>[...mates.values()].some(m=>m.hid?.id===H.id);
function hidLeave(fast){const h=me.hid;if(!h||h.ph===3)return;if(h.ph===0){me.hid=null;return}const H=HIDES.get(h.id);if(h.ph===2){h.t=hidPlan(H,h.K).D;hidFade=1}h.ph=3;h.fast=fast?1:0;h.pk=0;h.rmb=0;closeBag();if(H.k!=='bed'){setOpen(H.id,true);if(!fast)sfx('cardoor')}}
// where I am for the saved game: outside
const hidPos=()=>{const h=me.hid,H=h?.ph&&HIDES.get(h.id);if(!H)return me;const f=hidAt(H,h.o,0,h.K);return{x:f.x,y:H.y,z:f.z}};
// it ends at once: I am down, or the world changes
function hidOff(){const h=me.hid;if(!h)return;me.hid=null;const H=HIDES.get(h.id);if(H&&h.ph){const w=hidWays(H)[h.o]||hidWays(H)[0];if(w)[me.x,me.z]=hidPt(H,w.u,w.v);me.y=H.y;me.vx=me.vz=me.vy=0}}
function hideMe(dt){const h=me.hid;if(!h)return false;const H=HIDES.get(h.id);if(!H){me.hid=null;return false}me.vx=me.vz=me.vy=0;
  const S=hidAt(H,h.o,0,h.K);
  if(h.ph===0){const dx=S.x-me.x,dz=S.z-me.z,d=Math.hypot(dx,dz),v=Math.min(d/dt,2.6);h.w+=dt;if(h.w>1.6){me.hid=null;return false}me.face=turn(me.face,d>.25?Math.atan2(dx,dz):S.f,dt*9);me.v=d>.02?v:0;if(d>.02){me.x+=dx/d*v*dt;me.z+=dz/d*v*dt}me.y=standAt(me.x,me.z,me.y);
    if(d<=.02&&Math.abs(wrap(me.face-S.f))<.12){if(hidTaken(H)){me.hid=null;return false}h.ph=1;h.t=0;me.face=S.f;if(H.k==='bed')sfx('wear');else{setOpen(H.id,true);sfx('cardoor')}}return true}
  const P=S.P,t0=h.t;if(h.ph===1){h.t=Math.min(P.D,h.t+dt);if(h.K&&t0<P.b-.2&&h.t>=P.b-.2)sfx('wear');if(H.k!=='bed'&&t0<P.c&&h.t>=P.c){setOpen(H.id,false);sfx('doorshut')}if(H.k==='bed'&&t0<P.c&&h.t>=P.c)sfx('search');if(h.t>P.D-.16)hidFade=Math.min(1,hidFade+dt*7);if(h.t>=P.D){h.ph=2;h.at=g.t;hidFade=1;[me.yaw,me.pitch]=[hidYaw(H,h),0];if(!save('hidtip')){save('hidtip','1');log('Hold the right mouse button to peek. F or W to come out')}}}
  else if(h.ph===2){const to=h.rmb&&!ui?1:0;h.pk=clamp(h.pk+(to?dt*3.2:-dt*4),0,1);const y=hidYaw(H,h),L=H.k==='bed'?1.3:1.05;me.yaw=y+clamp(wrap(me.yaw-y),-L,L);me.pitch=clamp(me.pitch,H.k==='bed'?-.25:-.7,H.k==='bed'?.3:.6);}
  else{const wait=H.k!=='bed'&&h.t>P.c-.01&&!(hidA(H)>.55);h.t-=dt*(wait?.2:h.fast?1.9:1.25);if(h.t<=0){h.t=0;const A=hidAt(H,h.o,0,h.K);me.x=A.x;me.z=A.z;me.face=A.f;me.y=standAt(me.x,me.z,H.y);me.v=0;me.hid=null;return true}}
  const A=hidAt(H,h.o,h.t,h.K),d=Math.hypot(A.x-me.x,A.z-me.z);me.v=h.ph===2?0:lerp(me.v,Math.min(4,d/Math.max(dt,.004)),.5);me.x=A.x;me.z=A.z;me.y=H.y;me.face=A.f;return true}
const hidA=H=>openers.find(o=>o.id===H.id)?.a??1;
const hidYaw=(H,h)=>{const w=hidWays(H)[h.o];return H.k==='bed'&&w?H.ry+w.s*Math.PI/2:H.ry};
// a friend: the same, from what they sent
function hidTake(m,s){const q=s.hd,H=Array.isArray(q)&&HIDES.get(F(q[0]));if(!H){m.hid=null;return}const ph=clamp(F(q[2])|0,1,3),K=F(q[4])?1:0,o=clamp(F(q[1])|0,0,3),P=hidPlan(H,K);let h=m.hid;
  if(!h||h.id!==H.id||h.ph!==ph)m.hid=h={id:H.id,ph,t:ph===1?h?.id===H.id?h.t:0:P.D,pk:h?.pk||0};Object.assign(h,{o,K,pt:clamp(F(q[3]),0,1),fast:F(q[5])?1:0,end:F(q[6])});}
function hidMate(m,dt){const h=m.hid,H=h&&HIDES.get(h.id);if(!H)return;const P=hidPlan(H,h.K);
  if(h.ph===1)h.t=Math.min(P.D,h.t+dt);else if(h.ph===3)h.t=Math.max(0,h.t-dt*(h.t>P.c-.01&&H.k!=='bed'&&!(hidA(H)>.55)?.2:h.fast?1.9:1.25));else h.t=Math.min(P.D,h.t+dt*2);h.pk=lerp(h.pk,h.pt||0,1-Math.exp(-dt*9));
  const A=hidAt(H,h.o,h.t,h.K),d=Math.hypot(A.x-m.x,A.z-m.z);m.v=h.ph===2?0:lerp(m.v||0,Math.min(4,d/Math.max(dt,.004)),.5);m.x=A.x;m.z=A.z;m.y=H.y;m.face=A.f}
const hidPack=()=>{const h=me.hid;return h&&h.ph?[h.id,h.o,h.ph,r1(h.pk),h.K,h.fast?1:0]:0};
// how far the doors or the lid give way for somebody who peeks out
const hidGap=id=>{let k=0;for(const s of[me,...mates.values()])if(s.hid?.id===id&&s.hid.ph===2)k=Math.max(k,s.hid.pk);return k};

// ---- what is near, the keys and the words ----
const hidChased=()=>{for(const z of zeds.values())if(z.st===1&&!(TYPES[z.t].own)&&Math.abs(z.x-me.x)<16&&Math.abs(z.z-me.z)<16)return true;return false};
function hideNear(){near.hide=null;if(me.fi||me.rd||me.st||me.safe)return;let b=null,bd=1.05;
  for(const H of HIDES.values()){if(Math.abs(H.x-me.x)>3||Math.abs(H.z-me.z)>3||Math.abs(H.y-me.y)>.6)continue;const[u,v]=hidUV(H,me.x,me.z),d=Math.hypot(Math.max(0,Math.abs(u)-H.w/2),Math.max(0,Math.abs(v)-H.d/2));
    if(d>=bd||H.k!=='bed'&&v<H.d/2||H.b&&lockOf(H.b)||hidTaken(H)||hidPick(H)<0)continue;bd=d;b=H}
  if(!b)return;act1('hide',b.id,bd+.35,{hide:b},b.x,b.y+(b.k==='bed'?.3:b.h*.75),b.z);
  if(hidChased()&&!near.mate&&!inFight()){for(const k of ACTK)near[k]=null;near.op=null;near.hide=b}else if(!ACTK.some(k=>k!=='hide'&&near[k])&&!near.op)near.hide=b}
function hidNear(){for(const k of ACTK)near[k]=null;near.op=near.oi=near.part=null;actL=[];actNow=-1;searching=null;me.rv=null}
const hideTip=()=>'F: hide '+hidName(near.hide),hidTip=()=>{const h=me.hid,H=HIDES.get(h.id);return h.ph!==2?'':hidOpen(H)?'You can be seen. Q: close the '+boxName(H.b)+', F: come out':h.pk>.5?'Peeking. F: come out':'Hidden. Hold the right mouse button to peek, F: come out'};
function hideKey(e){const h=me.hid;if(!h||me.st)return false;const c=e.code;if(h.ph===0&&/^(Key[WASD]|Space)$/.test(c)){me.hid=null;return false}
  if(h.ph===2){if(['KeyF','Space','KeyW','ArrowUp'].includes(c)){hidLeave();return true}if(c==='KeyQ'){const H=HIDES.get(h.id);if(hidOpen(H)){setOpen(H.id,false);sfx('doorshut')}return true}if(['KeyH','KeyZ','KeyX','Tab','KeyI','KeyO','KeyM'].includes(c))return false}
  return true}
const hidMouse=(b,down)=>{const h=me.hid;if(!h)return false;if(b===2)h.rmb=down?1:0;return true};

// ---- what I see from in there ----
const hidEl=document.createElement('div');hidEl.id='hide';hidEl.hidden=true;hidEl.innerHTML='<i></i><i></i><i></i><i></i><b></b>';document.getElementById('vig').before(hidEl);
{const s=document.createElement('style');s.textContent='#hide{position:fixed;inset:0;pointer-events:none;overflow:hidden}#hide i{position:absolute;background:linear-gradient(90deg,#15120d,#1d1811 60%,#0b0906)}#hide b{position:absolute;inset:0;background:#050505;opacity:0}#hide.m i{background:linear-gradient(#171b1a,#22282700 0),linear-gradient(90deg,#141817,#1f2523 50%,#101312)}';document.head.append(s)}
let hidLook='';
function hidView(dt){const h=me.hid,H=h&&HIDES.get(h.id),inn=!!H&&h.ph===2&&!me.st;if(!(h&&h.ph===1))hidFade=Math.max(0,hidFade-dt*4);
  if(inn){const k=h.pk,w=hidWays(H)[h.o],ui_=hidOpen(H);let u,v,y;
    if(H.k==='closet'){u=.02;v=H.d/2+(ui_?-.02:.16);y=H.y+1.56}else if(H.k==='bin'){u=-.35;v=H.d/2+.1;y=H.y+H.h+.02+k*.05}else{u=w.s*(H.w/2-.5+k*.36);v=w.dir*.7;y=H.y+.2}
    const[x,z]=hidPt(H,u,v);cam.position.set(x,y+Math.sin(performance.now()/900)*.004,z);cam.rotation.set(me.pitch,me.yaw+Math.PI,0);if(mine.m)mine.m.g.visible=false;if(mine.m?.kit)mine.m.kit.g.visible=H.k==='bed';camD=.3}
  else if(mine.m?.kit)mine.m.kit.g.visible=true;
  const key=inn?[H.k,H.slats,hidOpen(H),h.pk.toFixed(2)].join():'',b=hidEl.lastChild;if(key!==hidLook){hidLook=key;const I=[...hidEl.children].slice(0,4),set=(i,l,t,w,hh)=>{I[i].style.cssText=w>0&&hh>0?`left:${l}%;top:${t}%;width:${w}%;height:${hh}%`:'display:none'};hidEl.className=inn&&(H.slats||H.k==='bin')?'m':'';
    for(let i=0;i<4;i++)set(i,0,0,0,0);
    if(inn&&!hidOpen(H)){const k=smooth(h.pk);if(H.k==='closet'&&H.slats){const g=5+k*9,y0=34-k*6;set(0,-1,-1,102,y0+1);set(1,-1,y0+g,102,7-k*3);set(2,-1,y0+2*g+7-k*3,102,100)}
      else if(H.k==='closet'){const g=7+k*30;set(0,-1,-1,51-g/2,102);set(1,50+g/2,-1,51,102)}
      else if(H.k==='bin'){const g=13+k*30;set(0,-1,-1,102,45-g/2);set(1,-1,44+g/2,102,70)}}}
  const o=inn||hidFade>.01;if(hidEl.hidden===o)hidEl.hidden=!o;b.style.opacity=hidFade}

// ---- who looks for them (host) ----
// hidSeen: for everybody who is hiding, which zombies and people know where they went
const hidSeen=new Map(),hidN=new Map(),hidPeekT=new Map();
const hidKnows=(p,z)=>!!hidSeen.get(p.id)?.has(z.id)||!!z.h&&!TYPES[z.t].gun;
function hidTick(dt,pl){
  for(const id of hidSeen.keys())if(!pl.some(p=>p.id===id&&p.hid))hidSeen.delete(id),hidN.delete(id);
  for(const p of pl){const h=p.hid;if(!h||!h.ph)continue;let S=hidSeen.get(p.id);if(!S)hidSeen.set(p.id,S=new Set());if(hidOK(p)){
      // a door that moves can be noticed
      if(h.pk>.4&&!(hidPeekT.get(p.id)>g.t)){hidPeekT.set(p.id,g.t+.6);const H=HIDES.get(h.id);for(const z of zeds.values()){if(z.st===3||S.has(z.id)||TYPES[z.t].boss)continue;const d=Math.hypot(z.x-H.x,z.z-H.z),T=TYPES[z.t];if(d>(T.gun?11:5.5)||Math.cos(Math.atan2(H.x-z.x,H.z-z.z)-z.yaw)<.5||Math.random()>.16)continue;const f=hidFront(H,h.o);if(sight(z.x,z.y+1.5,z.z,f.x,H.y+1,f.z)&&(!T.own||wanderOf(z)?.mood==='foe')){S.add(z.id);z.tg=p.id;z.al=Math.max(z.al||0,10);z.lx=f.x;z.lz=f.z;z.ly=H.y;z.lost=0;z.srch=0}}}
      continue}
    for(const z of zeds.values())if(z.st!==3&&z.tg===p.id&&(z.sees||z.grace>1.2))S.add(z.id)}}
// where a zombie that knows goes: to the front, and then it beats on the doors or drags them out
function hidSeek(z,T,dt,pl){if(z.cl||z.lure>0)return null;let p=null,bd=1e9;for(const q of pl)if(hidOK(q)&&q.st===0){const H=HIDES.get(q.hid.id),f=hidFront(H,q.hid.o),d=Math.hypot(f.x-z.x,f.z-z.z);let k=hidKnows(q,z);
      if(!k&&z.srch>0&&d<1.9&&Math.abs(z.y-H.y)<1&&z.hch!==z.lx+H.id){z.hch=z.lx+H.id;if(Math.random()<.12){hidSeen.get(q.id)?.add(z.id);k=true}}
      if(k&&d<bd&&d<70){bd=d;p=q}}
  if(!p)return null;const H=HIDES.get(p.hid.id),f=hidFront(H,p.hid.o),[u,v]=hidUV(H,z.x,z.z),d=Math.hypot(Math.max(0,Math.abs(u)-H.w/2),Math.max(0,Math.abs(v)-H.d/2));z.lx=f.x;z.lz=f.z;z.ly=H.y;z.lost=0;z.srch=0;z.grace=Math.max(z.grace||0,.3);z.tg=p.id;
  if(Math.abs(z.y-H.y)<1&&!z.stg&&d<(bd<.5?1.1:.72)&&(H.k==='bed'||v>0)&&!walledOff(z,f.x,f.z,0)){if(z.st!==2){z.st=2;z.at=1.15;z.done=0;z.op={hid:p.id};z.yaw=turn(z.yaw,Math.atan2(H.x-z.x,H.z-z.z),.8)}return{x:z.x,z:z.z,v:0}}
  return{x:f.x,z:f.z,y:H.y,v:T.v*.9,r:bd>7?{id:p.id,x:f.x,z:f.z}:null}}
const hidBash=(z,o)=>{const p=everyone().find(q=>q.id===o.hid);if(!p||!hidOK(p))return;const H=HIDES.get(p.hid.id);hidShake({k:'hbash',id:H.id});net.event({k:'hbash',id:H.id});
  const n=(hidN.get(p.id)||0)+(z.t===2?3:1);hidN.set(p.id,n);if(n>=(H.k==='bed'?2:H.k==='bin'?6:5))hidFound(p,z,TYPES[z.t].d*.5)};
function hidShake(e){const H=HIDES.get(e.id);if(!H)return;const o=H.b&&openers.find(q=>q.id===H.id);if(o&&!isOpen(H.id))o.tug=.5;sfx(H.k==='bed'?'search':'bash',H.x,H.y+1,H.z);if(me.hid?.id===H.id){me.hurt=Math.max(me.hurt,.25);camHit(.3,.2,.2)}}
// it is over: the doors are torn open and whoever is in there is out
function hidFound(p,z,d){const H=HIDES.get(p.hid.id);if(!H)return;if(H.b)hostOpen({id:H.id,v:1});hidSeen.get(p.id)?.add(z.id);hidN.set(p.id,0);z.tg=p.id;z.al=Math.max(z.al||0,10);z.lx=p.x;z.lz=p.z;const e={k:'hout',d:Math.round(d||0),g:TYPES[z.t].gun?1:0};if(p.id===net.id)hidOut(e);else{const m=mates.get(p.id);if(m?.hid)m.hid.ph=3;net.event(e,p.id)}}
function hidOut(e){if(!me.hid||me.hid.ph!==2)return;const H=HIDES.get(me.hid.id);log(e.g?'They found you':H.k==='bed'?'It drags you out':'It tore the '+(H.k==='bin'?'lid':'doors')+' open');hidLeave(true);sfx('cardoor');const d=clamp(F(e.d),0,40);if(d)hurt(d)}
// people: whoever saw it walks up and opens it. Whoever only lost sight of you looks into a place or two nearby
function hidMan(z,T,dt,up){if(z.hu||isDown(z)||z.st===3||z.ride||z.cl)return false;if(T.own){const w=wanderOf(z);if(!w||w.home||w.mood!=='foe'||!w.war||w.hold>g.t)return false}
  const p=up.find(q=>q.id===z.tg);if(!p||!p.hid||p.st||!(z.al>0)||z.react>0||z.shot){z.hq=null;return false}
  if(!hidOK(p)&&!(z.hq?.p===p.id&&z.hq.at>0&&p.hid.ph===2)||z.sees&&hidOK(p)&&!hidKnows(p,z)){if(!p.hid.ph||p.hid.ph===1)z.hq=null;return false}
  let q=z.hq;if(!q||q.p!==p.id){if(z.lx===undefined)return false;const k=hidKnows(p,z);let L=[];
    if(k)L=[p.hid.id];else{const n=[...zeds.values()].filter(o=>o!==z&&o.cp===z.cp&&o.hq?.L.length).length;if(n<2&&Math.random()<.6){const N=[];for(const H of HIDES.values()){const d=Math.hypot(H.x-z.lx,H.z-z.lz);if(d<9&&Math.abs(H.y-z.y)<1.2&&hidWays(H).length&&!(H.b&&lockOf(H.b)))N.push([d+rand(0,12),H.id])}L=N.sort((a,b)=>a[0]-b[0]).slice(0,2).map(a=>a[1])}}
    q=z.hq={p:p.id,L,k,w:k?rand(.3,1):rand(1.5,4),t:0,at:0};if(k&&T.own)sayW(wanderOf(z),z,one(['I saw you go in there!','Come out of there!','I know where you are!','Got you. Out, now!']))}
  if(hidKnows(p,z)&&!q.k){q.k=1;q.L=[p.hid.id];q.t=q.at=0}
  if(!q.L.length)return false;if(q.w>0){q.w-=dt;if(!q.k)return false}
  const H=HIDES.get(q.L[0]),f=hidFront(H,H.id===p.hid.id?p.hid.o:0),d=Math.hypot(f.x-z.x,f.z-z.z);z.al=Math.max(z.al,5);z.sees=false;z.path??=null;z.kx*=Math.exp(-7*dt);z.kz*=Math.exp(-7*dt);z.stg=Math.max(0,z.stg-dt);z.v=0;q.t+=dt;
  if(q.t>16){q.L.shift();q.t=q.at=0}
  else if(d>.85){z.st=1;walkTo(z,f.x,f.z,T.v*(q.k?.75:.5),dt)}
  else{z.yaw=turn(z.yaw,Math.atan2(H.x-z.x,H.z-z.z),dt*8);z.st=H.k==='bed'?2:4;const t0=q.at;q.at+=dt;const T1=q.k?1.1:.7;
    if(t0<T1&&q.at>=T1){if(H.b)hostOpen({id:H.id,v:1});const e={k:'hlook',id:H.id};hidLookAt(e);net.event(e)}
    if(q.at>T1+.45){const who=up.find(o=>o.hid?.ph===2&&o.hid.id===H.id);if(who){q.L=[];hidFound(who,z,0);z.sees=true;z.react=.35;z.hq=null}else if(q.at>T1+1.1){q.L.shift();q.t=q.at=0}}}
  z.y=standAt(z.x,z.z,z.y);return true}
// a cough gives you away
const hidCough=()=>{if(me.hid)net.host?noise(me.x,me.z,7,net.id):net.event({k:'hcough'})};
const hidLookAt=e=>{const H=HIDES.get(e.id);if(H)sfx(H.k==='bed'?'search':'cardoor',H.x,H.y+.8,H.z)};
{const was=net.on.event;net.on.event=(from,e)=>{if(e&&mode!=='menu'&&!net.host){if(e.k==='hout')hidOut(e);else if(e.k==='hbash')hidShake(e);else if(e.k==='hlook')hidLookAt(e)}else if(e&&e.k==='hcough'&&net.host&&mode!=='menu'){const m=mates.get(from);if(m?.hid)noise(m.x,m.z,7,from)}return was(from,e)}}
setTimeout(()=>Object.assign(GF,{hide:{HIDES,hidWays,hidAt,hidPlan,hidFront,hideGo,hidLeave,hidOK,hidSeen,hidFound,hidPt}}),0);
