// ---------- birds: crows and pigeons on the ground that take off, and flocks, geese and a hawk overhead ----------
// Only for looking at: nothing here can be hit, and it changes nothing in the game. Deer and rabbits are in hunt.js
const birdMat=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
// colours: back and belly, head, beak, legs, the small feathers on the wing and the long ones, the tail and its end, rump
const BIRDS={
  crow:  {back:'#262c3a',belly:'#181b21',head:'#1b1e27',neck:'#20242f',beak:'#3d3d40',leg:'#34302c',cov:'#2a3040',fly:'#111318',tail:'#14161c',end:'#0e0f13',rump:'#1f232d',eye:'#5d646f',fingers:4,span:1},
  pigeon:{back:'#6b7483',belly:'#858b95',head:'#525d70',neck:'#4d7265',beak:'#3a3736',leg:'#c0635a',cov:'#8792a2',fly:'#474d59',tail:'#6d7684',end:'#2b2f38',rump:'#c9cdd4',eye:'#e0812f',bar:'#2c3038',fingers:0,span:.92},
  goose: {back:'#6f604b',belly:'#d5cdbb',head:'#19191c',neck:'#19191c',beak:'#222224',leg:'#2a2a2c',cov:'#7a6a52',fly:'#3a3229',tail:'#17171a',end:'#101012',rump:'#e8e4d8',eye:'#1c1c1c',cheek:'#ece8de',fingers:3,span:1.3},
  hawk:  {back:'#6b4a2e',belly:'#d2b183',head:'#5f4029',neck:'#6b4a2e',beak:'#e0aa3c',leg:'#d9a93a',cov:'#8a6039',fly:'#36261b',tail:'#a8603a',end:'#3a2418',rump:'#c9a676',eye:'#e8b428',bar:'#3a2a1e',fingers:5,span:1.35},
};
// a wing is flat: x out from the body, z forward. side -1 builds the left one, turned the other way round so that the light falls on it the same
function wingGeo(c,hand,side){const b=new Build(),P=(x,z,y=0)=>[x*side*c.span,y,z],T=(col,a,d,e)=>b.add(tri(side>0?[...a,...d,...e]:[...a,...e,...d]),ID,col),
    Q=(col,a,d,e,f)=>{T(col,a,d,e);T(col,a,e,f)};
  if(!hand){
    // inner half: a thick front edge, a band of small feathers, then the long ones with a ragged hind edge
    const F=[P(0,.085),P(.1,.115,.018),P(.2,.12,.022),P(.3,.095,.01)],M=[P(0,-.035,.012),P(.1,-.03,.03),P(.2,-.025,.03),P(.3,-.025,.012)];
    for(let i=0;i<3;i++)Q(c.cov,F[i],F[i+1],M[i+1],M[i]);
    for(let i=0;i<6;i++){const a=i*.05,e=a+.05,y=(x)=>.022-Math.abs(x-.15)*.08,z=-.155-(i%2)*.012;Q(i%2?c.fly:c.cov,P(a,-.032,y(a)),P(e,-.032,y(e)),P(e,z+.016,0),P(a,z+.016,0));T(c.fly,P(a,z+.016),P(e,z+.016),P((a+e)/2,z-.02))}
    if(c.bar)for(const z of[-.06,-.11])Q(c.bar,P(.02,z,.028),P(.26,z+.01,.032),P(.26,z-.012,.03),P(.02,z-.024,.026));
  }else{
    // outer half: tapers to the tip, where the big birds spread their feathers like fingers
    const n=c.fingers;Q(c.cov,P(0,.095,.012),P(.14,.085,.012),P(.14,-.02,.014),P(0,-.025,.014));
    Q(c.fly,P(0,-.025,.012),P(.14,-.02,.012),P(.14,-.12),P(0,-.145));T(c.fly,P(0,-.145),P(.14,-.12),P(.07,-.16));
    if(n){Q(c.fly,P(.14,.085,.012),P(.22,.07,.008),P(.22,-.1),P(.14,-.12));
      for(let i=0;i<n;i++){const k=i/(n-1),z=lerp(.062,-.085,k),l=.4-Math.abs(k-.3)*.14,zt=z-.015-k*.07;
        Q(c.fly,P(.2,z+.014,.004),P(l,zt+.006,.01+(1-k)*.02),P(l+.012,zt-.006,.01+(1-k)*.02),P(.2,z-.017,.004))}}
    else{Q(c.cov,P(.14,.085,.012),P(.27,.04,.006),P(.25,-.04,.006),P(.14,-.02,.012));Q(c.fly,P(.14,-.02,.01),P(.25,-.04,.004),P(.3,-.095),P(.14,-.12));Q(c.fly,P(.27,.04,.006),P(.38,-.05),P(.3,-.095),P(.25,-.04,.004))}
  }
  return b.geo()}
function birdGeo(kind){const c=BIRDS[kind],G={},R=Math.PI/2,make=fn=>{const b=new Build();fn(b);return b.geo()};
  // the body hangs round the hips (0,0,0): a teardrop, dark above and paler below, with the tail fanned behind it
  G.body=make(b=>{const rings=[[-.17,.022,.02,-.012],[-.1,.062,.055,-.006],[-.01,.082,.08,.004],[.08,.078,.078,-.004],[.15,.05,.052,-.026],[.19,.028,.03,-.038]];
    b.loft(rings,(k,i)=>{const s=(i+8)%8;return s===0||s===7||s===1?c.belly:s===3||s===4?(k===0?c.rump:c.back):k>2?c.neck:c.back},8,mat4(0,0,0,1,1,1,0,R),.9);
    const n=5;for(let i=0;i<n;i++){const a=(i-(n-1)/2)*.17,l=kind==='hawk'?.2:kind==='goose'?.13:.19,x=Math.sin(a),z=-Math.cos(a),y=.012-i*.0015,px=Math.cos(a)*.024,pz=Math.sin(a)*.024,at=d=>[x*d,y,-.14+z*d],w=(d,s,W)=>[x*d+px*s*W,y,-.14+z*d+pz*s*W];
      const strip=(d0,d1,w0,w1,col)=>b.add(tri([...w(d0,-1,w0),...w(d0,1,w0),...w(d1,1,w1),...w(d0,-1,w0),...w(d1,1,w1),...w(d1,-1,w1)]),ID,col);
      strip(0,l*.72,.8,1.15,i%2?c.tail:c.back);strip(l*.72,l,1.15,.75,c.end);if(c.bar&&kind==='hawk')for(const d of[.35,.55])strip(l*d,l*(d+.07),1.16,1.16,c.bar)}});
  // the head turns and dips by itself. Its middle is at 0,0,0
  G.head=make(b=>{const long=kind==='goose';
    if(long)b.loft([[-.02,.028,.03,0],[.1,.021,.023,0],[.2,.02,.022,0]],c.neck,6,mat4(0,-.01,-.02,1,1,1,0,R-.25),.9);
    const y=long?.045:0,z=long?.19:0;
    b.ball(0,y,z,.047,c.head,.92,1.12,1,0,.04);
    const L=kind==='crow'?.075:kind==='hawk'?.045:long?.07:.045,r=kind==='crow'?.022:long?.02:.016;
    b.cyl(0,y-.006,z+.045+L/2,.002,r,L,c.beak,5,1,R);
    if(kind==='hawk')b.cyl(0,y-.022,z+.083,.001,.009,.03,'#33261c',4,1,Math.PI*.9);
    if(kind==='pigeon')b.ball(0,y+.008,z+.052,.012,'#e6e4df',.8,1.1,0);
    for(const s of[-1,1]){b.ball(s*.04,y+.01,z+.022,.0075,c.eye,1,1,0,0,0);b.ball(s*.046,y+.01,z+.025,.0045,'#08080a',1,1,0,0,0);
      if(c.cheek)b.ball(s*.033,y-.012,z-.004,.024,c.cheek,1,1.1,1,0,0)}});
  // wings laid along the sides, crossed over the tail
  G.fold=make(b=>{for(const s of[-1,1]){b.loft([[-.25,.002,.004,0],[-.14,.012,.022,0],[-.02,.022,.048,0],[.08,.02,.046,-.006],[.125,.008,.02,-.012]],(k)=>k<1?c.fly:c.cov,6,mat4(s*.074,.022,0,1,1,1,-s*.17,R),.9);
    if(c.bar)for(const z of[-.04,-.09])b.box(s*(.092+z*.16),.022,z,.008,.062,.016,c.bar,-s*.17,.3)}});
  // a leg hangs from its hip joint, with three toes in front and one behind, its foot .1 below
  G.leg=make(b=>{b.ball(0,-.012,0,.02,c.belly,1.3,1,0);b.cyl(0,-.055,0,.007,.006,.08,c.leg,5);
    for(const a of[-.5,0,.5])b.box(Math.sin(a)*.022,-.096,Math.cos(a)*.022,.007,.007,.046,c.leg,a);b.box(0,-.096,-.018,.007,.007,.034,c.leg)});
  G.armR=wingGeo(c,false,1);G.armL=wingGeo(c,false,-1);G.handR=wingGeo(c,true,1);G.handL=wingGeo(c,true,-1);
  return G}
const allBirds=[],HIP=.14;   // how high the body rides on its legs
function birdModel(kind,s){const B=new THREE.Group(),O=(p,x=0,y=0,z=0)=>{const o=new THREE.Object3D();o.position.set(x,y,z);p.add(o);return o},c=BIRDS[kind];
  B.kind=kind;B.rotation.order='YXZ';B.scale.setScalar(s);
  B.torso=O(B,0,HIP,0);B.body=O(B.torso);B.head=O(B.torso,0,.055,.19);B.fold=O(B.torso);
  B.legR=O(B,.035,.1,.01);B.legL=O(B,-.035,.1,.01);
  B.armR=O(B.torso,.06,.035,.05);B.armL=O(B.torso,-.06,.035,.05);B.handR=O(B.armR,.3*c.span,0,0);B.handL=O(B.armL,-.3*c.span,0,0);
  allBirds.push(B);return B}
// a: the wing at the shoulder, up is more. b: the outer half beyond the wrist. back: how far the tips are swept back
const flap=(B,a,b=0,back=0)=>{B.armR.rotation.set(0,back*.35,a);B.armL.rotation.set(0,-back*.35,-a);B.handR.rotation.set(0,back,b);B.handL.rotation.set(0,-back,-b)};
// in the air: wings out and feet tucked away. ph: where in the beat, amp: how hard (0 glides)
function wingBeat(B,ph,amp){B.flying=true;const up=Math.cos(ph);
  flap(B,.1+Math.sin(ph)*.75*amp,.04+Math.sin(ph-1)*.6*amp,.05+Math.max(0,up)*.55*amp);
  B.torso.position.y=HIP-Math.sin(ph)*.022*amp;B.torso.rotation.x=0;B.head.rotation.set(Math.sin(ph)*.05*amp,0,0);B.legR.rotation.x=B.legL.rotation.x=1.35}

// ---- overhead: four flocks that wheel about wherever you are. Each circles a point, and moves on to another once you have left it behind ----
// R: how wide the circle, h: how high, v: metres a second, beat: wing beats (radians a second)
const flocks=[{kind:'crow',n:7,R:18,h:17,v:5,beat:11,s:1.35},{kind:'goose',n:9,R:55,h:32,v:-9,beat:7.5,s:1.6,vee:1},{kind:'pigeon',n:10,R:13,h:13,v:7,beat:15,s:1.1},{kind:'hawk',n:1,R:26,h:36,v:-5.5,beat:6,s:1.9}]
  .map((F,n)=>Object.assign(F,{num:n,x:1e9,z:1e9,birds:Array.from({length:F.n},(_,i)=>birdModel(F.kind,F.s*(.93+hash(n,i)*.14)))}));
function moveFlock(F){const a=Math.random()*6.283,d=25+Math.random()*55+F.num*12;F.x=me.x+Math.cos(a)*d;F.z=me.z+Math.sin(a)*d;F.y=Math.max(0,height(F.x,F.z))}

// ---- on the ground: crows out of town and along the roads, pigeons in the streets ----
const CROWS=[[-30,2.5],[32,-2],[60,7],[-66,-8],[0,30],[2,-45],[95,-40],[-150,1],[-250,12],[0,200],[150,308],[318,300],[322,8],[-318,-60],[-306,262],[200,2],[-6,-300],[-96,-322],[412,-50],[-410,30]],
  PIGEONS=new Set([0,1,4,5,10,11]),
  crows=CROWS.flatMap(([x,z],g)=>Array.from({length:3},(_,i)=>{const pigeon=PIGEONS.has(g),B=birdModel(pigeon?'pigeon':'crow',(pigeon?.92:1.08)*(.92+hash(i,g)*.16));
    return{B,x:x+(hash(g,i)-.5)*3.5,z:z+(hash(i,g)-.5)*3.5,y:null,t:0,a:0,up:false,down:-9}}));

// ---- all birds of one kind are drawn together, one call for each part ----
const PARTS=['body','head','fold','leg','armR','armL','handR','handL'];
const birdDraw=Object.fromEntries(Object.keys(BIRDS).map(kind=>{const G=birdGeo(kind),max=allBirds.filter(B=>B.kind===kind).length,M={};
  for(const k of PARTS){const m=M[k]=new THREE.InstancedMesh(G[k],birdMat,max*(k==='leg'?2:1));m.frustumCulled=false;m.count=0;scene.add(m)}return[kind,M]}));
function drawBirds(){for(const M of Object.values(birdDraw))for(const k of PARTS)M[k].count=0;
  const put=(m,o)=>m.setMatrixAt(m.count++,o.matrixWorld);
  for(const B of allBirds){if(!B.visible)continue;B.updateMatrixWorld(true);const M=birdDraw[B.kind];put(M.body,B.body);put(M.head,B.head);
    if(B.flying){put(M.armR,B.armR);put(M.armL,B.armL);put(M.handR,B.handR);put(M.handL,B.handL)}else{put(M.fold,B.fold);put(M.leg,B.legR);put(M.leg,B.legL)}
    if(B.flying&&B.kind==='hawk'){put(M.leg,B.legR);put(M.leg,B.legL)}}
  for(const M of Object.values(birdDraw))for(const k of PARTS){const m=M[k];m.visible=m.count>0;m.instanceMatrix.needsUpdate=true}}

function fly(t){const day=nightK<.6;
  for(const F of flocks){if(Math.hypot(F.x-me.x,F.z-me.z)>170)moveFlock(F);const s=Math.sign(F.v),w=F.v/F.R;F.birds.forEach((B,i)=>{B.visible=day;if(!day)return;
    // geese fly in a V behind their leader, the others in a loose bunch that keeps changing places
    const rank=(i+1)>>1,side=i%2?1:-1,trail=F.vee?rank*2.1:i*(F.kind==='crow'?2.3:.75)+Math.sin(t*.5+i*2)*.8,out=F.vee?side*rank*1.5:(i%3-1)*1.7+Math.sin(t*.4+i*5)*.9;
    const a=t*w-trail*s/F.R,R=F.R+(F.n>1?out:0);
    B.position.set(F.x+Math.cos(a)*R,F.y+F.h+(F.vee?Math.sin(t*.5+rank*.7)*.3:(i%4)*.8+Math.sin(t*.7+i)*.9),F.z+Math.sin(a)*R);
    // nose along the circle, and leaning into the turn
    B.rotation.set(0,s>0?-a:Math.PI-a,s*(F.kind==='hawk'?.3:F.vee?.08:.25));
    // a bout of beating, then a glide. The hawk hardly beats at all
    const glide=F.kind==='hawk'?Math.sin(t*.35)<.85:F.vee?false:Math.sin(t*(F.kind==='pigeon'?1.1:.6)+i*(F.kind==='pigeon'?.3:1.9))<-.25;
    B.amp=lerp(B.amp??1,glide?0:1,.06);wingBeat(B,t*F.beat+i*(F.vee?.55:1.7),B.amp*(F.vee?.7:1))})}
  const people=[me,...mates.values()];
  for(const[i,c]of crows.entries()){const B=c.B,d=Math.hypot(c.x-me.x,c.z-me.z);if(d>90){B.visible=false;if(c.up&&t>c.t+20)c.up=false;continue}
    c.y??=Math.max(floorAt(c.x,c.z),height(c.x,c.z)+(onRoad(c.x,c.z)||roadD(c.x,c.z)<6?.07:0));
    if(!c.up){const p=people.find(p=>Math.hypot(p.x-c.x,p.z-c.z)<9);if(p&&day){c.up=true;c.t=t+hash(i,2)*.25;c.a=Math.atan2(c.x-p.x,c.z-p.z)+(hash(i,1)-.5);if(d<30&&i%3===0&&B.kind==='crow')sfx('crow',c.x,1,c.z)}}
    if(c.up){const u=Math.max(0,t-c.t);B.visible=day&&u<9;if(u>45&&!people.some(p=>Math.hypot(p.x-c.x,p.z-c.z)<35)){c.up=false;c.down=t}
      if(!c.up||!B.visible)continue;
      // a spring off the legs, hard beats to climb, then away and gone
      const run=u*(3+Math.min(u,2)*1.6),rise=u*4.2-u*u*.22;B.position.set(c.x+Math.sin(c.a)*run,c.y+rise,c.z+Math.cos(c.a)*run);B.rotation.set(-Math.max(.08,.7-u*.35),c.a+Math.sin(u*.8+i)*.25,0);
      wingBeat(B,u*(B.kind==='pigeon'?21:17)+i,Math.max(.6,1.25-u*.15));if(u<.25)B.legR.rotation.x=B.legL.rotation.x=u*5;continue}
    B.visible=day;if(!day)continue;
    // coming back: glide in from where they left for, and brake with the wings before touching down
    const back=t-c.down;if(back<3){const k=1-back/3,a=c.a+2;B.position.set(c.x+Math.sin(a)*k*22,c.y+k*k*9+k*.6,c.z+Math.cos(a)*k*22);B.rotation.set(k<.25?-.6:.12,a+Math.PI,0);wingBeat(B,back*16+i,k<.35?1.2:0);if(k<.35)B.legR.rotation.x=B.legL.rotation.x=0;continue}
    // on the ground: walk a few steps with a nodding head, stop, peck, look about, hop now and then
    const clock=t*.55+i*2.3,part=clock%4,walk=part<1.4,peck=part>2&&part<3,turn=Math.floor(clock/4),
      along=(turn+Math.min(1,part/1.4))%2,way=along<1?along:2-along,head=hash(i,8)*6.283,step=walk?Math.sin(t*11+i):0,hop=!walk&&!peck&&Math.sin(t*1.7+i*3)>.93?Math.abs(Math.sin(t*13))*.07:0,
      face=head+(turn%2?Math.PI:0)+(walk?0:Math.sin(turn*3+i)*.9);
    B.flying=false;B.position.set(c.x+Math.sin(head)*(way-.5)*.8,c.y+hop,c.z+Math.cos(head)*(way-.5)*.8);B.rotation.set(0,face,0);
    const dip=peck?Math.max(0,Math.sin((part-2)*Math.PI*4)):0;
    B.torso.position.y=HIP+(walk?Math.abs(step)*.008:0);B.torso.rotation.x=-.2+dip*.75+(peck?.15:0);
    B.head.position.set(0,.055+.02*(1-dip)-dip*.04,.185+(walk?Math.sin(t*22+i*2)*.014:0));B.head.rotation.set(.2+dip*.3,!walk&&!peck?Math.sin(Math.floor(t*1.6+i)*7.3)*.9:0,0);
    B.legR.rotation.x=step*.55;B.legL.rotation.x=-step*.55;flap(B,0)}
  // heads of birds in the air sit where the neck ends
  for(const B of allBirds)if(B.flying)B.head.position.set(0,.02,.2);
  drawBirds()}
