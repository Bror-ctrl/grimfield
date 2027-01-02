// ---------- the dog's body and how it moves. What dogs do is in dog.js ----------
// The paws are solved like the feet of survivors: a paw on the ground stays where it was put down while the body passes over it.
// A pose is a list of numbers (DP). When the dog begins something else, what is left of the old pose dies away over a moment, so nothing snaps.
// Coats: c back and sides, s saddle, b belly and legs, f face, m muzzle. ear 0 upright, 1 hanging, 2 tipped. tail 0 hanging, 1 curled, 2 thick and short haired
const COATS=[
  {c:'#a87443',s:'#2a2521',b:'#b98a58',f:'#a87443',m:'#332b26',leg:'#b3814e',ear:0,tail:0,k:1.06},
  {c:'#5d636a',s:'#44494f',b:'#dedcd3',f:'#dedcd3',m:'#e6e3da',leg:'#dedcd3',ear:0,tail:1,k:1.02,eye:'#7fb0cf'},
  {c:'#c9a566',s:'#bd9755',b:'#d9bc86',f:'#c9a566',m:'#d3b47c',leg:'#cfae72',ear:1,tail:2,k:1.02},
  {c:'#6b4630',s:'#57382a',b:'#e3ddd0',f:'#6b4630',m:'#e3ddd0',leg:'#e3ddd0',ear:2,tail:0,k:.9}];
const DOGH=.5,LEGF=[.213,.192],LEGH=[.2,.205],METAT=.17,PASTERN=.055;      // pivot of the body over the ground, the two bones of a front and a hind leg, heel to paw
function dogModel(kind){
  const K=COATS[kind]||COATS[0],g=new THREE.Group(),part=(f,to)=>{const b=new Build();f(b);const m=new THREE.Mesh(b.geo(),MAT);m.castShadow=m.receiveShadow=true;to.add(m);return m},grp=(to,x,y,z)=>{const o=new THREE.Group();o.position.set(x,y,z);to.add(o);return o};
  // rings along the spine: [z, half width, half height, how much lower]
  const coat=(k,i)=>i<2||i>9?K.b:i<4||i>7?K.c:K.s,tube=(b,R,col,n=12)=>b.loft(R.map(([z,w,h,d])=>[z,w,h,d]),col,n,mat4(0,0,0,1,1,1,0,Math.PI/2),.9);
  const inn=grp(g,0,0,0);inn.scale.setScalar(K.k);g.inn=inn;
  const body=g.body=grp(inn,0,DOGH,0),loin=g.loin=grp(body,0,0,-.02);
  part(b=>{tube(b,[[-.1,.118,.13,.006],[.04,.138,.158,.02],[.17,.147,.178,.03],[.28,.13,.16,.014],[.35,.09,.115,-.02],[.39,.045,.055,-.04]],coat);b.bev(0,-.06,.32,.15,.16,.11,K.b)},body);
  part(b=>{tube(b,[[.09,.122,.134,.006],[-.04,.117,.126,-.006],[-.17,.126,.134,-.01],[-.28,.11,.122,-.006],[-.345,.065,.078,-.014]],coat)},loin);
  g.hack=part(b=>{for(let i=0;i<9;i++)b.cyl(0,.165-i*.004,.27-i*.05,0,.022,.07,i%2?K.s:shade(K.s,.8),4,1,-.55)},body);g.hack.position.y=-.03;       // the hair on its back, up when it growls
  const neck=g.neck=grp(body,0,.04,.29);part(b=>{b.loft([[-.07,.085,.095,.012],[-.02,.108,.122,.004],[.07,.098,.113,0],[.18,.08,.094,.004],[.235,.06,.07,.01]],(k,i)=>i<2||i>7?(kind===0?K.c:K.b):i<4||i>5?K.c:K.s,10)},neck);
  g.collar=part(b=>{b.loft([[.095,.098,.112,0],[.132,.093,.107,0]],'#a3271d',12);b.cyl(0,.1,.117,.017,.017,.008,'#d8b452',8,1,Math.PI/2)},neck);g.collar.visible=false;
  const head=g.head=grp(neck,0,.2,0);head.scale.setScalar(1.17);
  part(b=>{b.loft([[-.07,.06,.058,0],[-.02,.078,.07,0],[.06,.074,.066,-.002],[.11,.05,.045,.006]],(k,i)=>i<2||i>9?K.m:i>3&&i<8?(kind===1?K.s:K.c):K.f,12,mat4(0,.04,.02,1,1,1,0,Math.PI/2));
    b.loft([[.1,.052,.045,.012],[.155,.043,.037,.018],[.2,.037,.031,.021]],(k,i)=>K.m,8,mat4(0,.04,.02,1,1,1,0,Math.PI/2),.7);
    b.bev(0,.036,.225,.038,.028,.024,'#15120f');for(const s of[-1,1]){b.box(s*.0185,-.008,.202,.006,.014,.01,'#efe9da');for(let i=0;i<3;i++)b.box(s*.03,-.004,.135+i*.022,.004,.008,.012,'#efe9da')}},head);
  const jaw=g.jaw=grp(head,0,.0,.1);part(b=>{b.loft([[-.01,.041,.016,0],[.055,.035,.014,0],[.103,.028,.011,0]],shade(K.m,.86),8,mat4(0,-.006,.0,1,1,1,0,Math.PI/2),.7);b.box(0,.008,.045,.042,.004,.085,'#8f3a3a');for(const s of[-1,1])b.box(s*.019,.012,.092,.005,.014,.007,'#efe9da')},jaw);
  g.tongue=part(b=>{b.bev(0,-.022,.0,.03,.06,.009,'#c9666a')},jaw);g.tongue.position.set(0,.012,.1);
  g.eyes=[-1,1].map(s=>{const e=grp(head,s*.049,.068,.098);part(b=>{b.ball(0,0,0,.0155,'#17110c');b.ball(s*.002,.001,.0055,.0105,K.eye||'#4a2c14');b.box(s*.001,.005,.0155,.004,.004,.002,'#ffffff')},e);return e});
  g.ears=[-1,1].map(s=>{const e=grp(head,s*.052,.098,-.005);part(b=>{if(K.ear===1){b.bev(s*.016,-.042,.006,.024,.115,.078,shade(K.c,.8),0,0,s*.12)}
      else{b.loft([[-.02,.037,.027,0],[.04,.031,.02,0],[.095,.007,.006,0]],K.s===K.c?K.s:kind===1?K.s:shade(K.s,kind?1:1.15),6);b.loft([[-.005,.022,.004,.024],[.035,.017,.004,.018],[.066,.004,.003,.01]],'#b98b7c',4);if(K.ear===2)b.bev(0,.078,.03,.045,.014,.06,K.s,0,.45)}},e);return e});
  const tail=g.tail=grp(loin,0,.07,-.32),t2=g.tail2=grp(tail,0,-.15,0),W=K.tail===2?.7:1;
  part(b=>b.loft([[-.17,.045*W,.047*W,0],[-.06,.044*W,.046*W,0],[.02,.028,.03,0]],K.s,7),tail);part(b=>b.loft([[-.2,.007,.008,0],[-.13,.036*W,.038*W,0],[.01,.045*W,.047*W,0]],(k)=>k<1&&kind!==2?(kind===0?shade(K.s,.8):K.b):K.s,7),t2);
  // legs: [hip, knee, heel, paw]
  const leg=(to,x,y,z,front)=>{const L=front?LEGF:LEGH,a=grp(to,x,y,z),b_=grp(a,0,-L[0],0),c=grp(b_,0,-L[1],0),p=grp(c,0,front?-PASTERN:-METAT,0);for(const o of[a])o.rotation.order='ZYX';
    part(b=>b.loft(front?[[-L[0]-.01,.033,.038,0],[-.1,.046,.058,0],[.03,.06,.088,0],[.1,.034,.056,0]]:[[-L[0]-.01,.04,.047,.004],[-.1,.062,.092,-.004],[.02,.062,.104,-.012],[.1,.036,.07,0]],front?K.leg:(k)=>k?K.c:K.leg,8),a);
    part(b=>b.loft(front?[[-L[1]-.005,.027,.03,0],[-.08,.03,.034,0],[.015,.034,.04,0]]:[[-L[1]-.006,.023,.03,-.004],[-.09,.033,.042,0],[.012,.041,.049,0]],K.leg,7),b_);
    part(b=>b.loft([[front?-PASTERN:-METAT,.026,.029,.004],[0,.026,.03,0],[.016,.02,.023,0]],K.leg,7),c);
    part(b=>{b.bev(0,.014,.024,.07,.042,.095,K.leg);for(const s of[-1,0,1])b.box(s*.018,.004,.067,.006,.009,.016,'#231d18')},p);
    return{a,b:b_,c,p,front,L,x,y,z}};
  g.legs=[leg(body,.092,-.03,.235,1),leg(body,-.092,-.03,.235,1),leg(loin,.085,-.02,-.235,0),leg(loin,-.085,-.02,-.235,0)];
  g.ph=0;return g}

// the numbers of a pose. Paws are seen from the ground under the dog: x, y, z and how far the toes point down
const DK=['y','z','pt','rl','tw','lo','nk','ny','hp','hy','hr','jaw','er','es','ta','ty','t2','hk','lid','tg'],DPN=DK.length,DI=Object.fromEntries(DK.map((k,i)=>[k,i])),DL=DPN+16;
const PAW0=[[.09,0,.245,0],[-.09,0,.245,0],[.085,0,-.31,0],[-.085,0,-.31,0]];
const newDP=()=>{const p=new Float32Array(DL);for(let i=0;i<4;i++)p.set(PAW0[i],DPN+i*4);return p};
const _dm=new THREE.Matrix4(),_dm2=new THREE.Matrix4(),_dp=V(0,0,0);
// bend one leg so that the paw stands at (x,y,z) under the dog
function dogLeg(m,L,x,y,z,tilt){const B=L.front?m.body:m.loin;if(L.front)_dm.copy(m.body.matrix);else _dm.multiplyMatrices(m.body.matrix,m.loin.matrix);_dm.invert();
  // the joint above the paw: straight up over it in front, leaning back to the heel behind
  const lean=L.front?.14+tilt*.9:.3+tilt,len=L.front?PASTERN:METAT;_dp.set(x,y+.02+Math.cos(lean)*len,z-Math.sin(lean)*len).applyMatrix4(_dm);_dp.x-=L.x;_dp.y-=L.y;_dp.z-=L.z;
  const roll=clamp(Math.atan2(_dp.x,-_dp.y),-.7,.7),ty=-Math.hypot(_dp.x,_dp.y)*(_dp.y>.02?-1:1),tz=_dp.z,[A,C]=L.L,d=clamp(Math.hypot(ty,tz),Math.abs(A-C)+.045,(A+C)*.998),f=Math.atan2(-tz,-ty),s=L.front?1:-1;
  const a=f+s*Math.acos(clamp((A*A+d*d-C*C)/(2*A*d),-1,1)),b=f-s*Math.acos(clamp((C*C+d*d-A*A)/(2*C*d),-1,1));
  L.a.rotation.set(a,0,roll);L.b.rotation.x=b-a;const pitch=m.body.rotation.x+(L.front?0:m.loin.rotation.x);
  const c=clamp(lean-pitch-b,L.front?-1.2:-2.4,L.front?1.5:.3);L.c.rotation.x=c;L.p.rotation.x=clamp(tilt*1.2-pitch-b-c,-1.1,1.4)}
const dogGait=v=>v<1.6?0:v<4.6?ease(1.3,2,v):1+ease(4.4,5.2,v);      // 0 walk, 1 trot, 2 gallop
// s: what it does (see ST in dog.js), v: speed, t: seconds, q: seconds since it began, u: {look, lookUp, limp, wag, mood, slope, side}
function dogPose(m,s,v,t,dt,u){
  const p=m.np??=newDP(),S=(k,x)=>{p[DI[k]]=x},paw=(i,x,y,z,a=0)=>{const o=DPN+i*4;p[o]=x;p[o+1]=y;p[o+2]=z;p[o+3]=a},q=m.q=m.s===s?(m.q||0)+dt:0;
  for(let i=0;i<DPN;i++)p[i]=0;for(let i=0;i<4;i++)p.set(PAW0[i],DPN+i*4);p[DI.lid]=1;
  const br=Math.sin(t*2.1+m.seed),wag=u.wag||0,wf=7+wag*5,blink=Math.sin(t*.9+m.seed*3)>.985?.1:1;S('lid',blink);S('ta',.5);S('t2',-.2);S('ty',Math.sin(t*wf)*wag*.75);
  const look=clamp(u.look||0,-1.15,1.15),lu=u.lookUp||0;
  if(s===0){const G=dogGait(v),go=m.go=lerp(m.go||0,v>.08?1:0,1-Math.exp(-dt*10)),W=[Math.max(0,1-G),G<1?G:2-G,Math.max(0,G-1)],mix=(a,b,c)=>a*W[0]+b*W[1]+c*W[2];
    const D=mix(.64,.46,.3),st=.46+.27*Math.max(v,.35),A=Math.min(.34,st*D/2)*go;m.ph+=dt*v/st/(COATS[m.kind].k);const P=m.ph;
    for(let i=0;i<4;i++){const L=i%2===0,front=i<2,o=mix(front?(L?.25:.75):(L?0:.5),front===L?0:.5,front?(L?.5:.62):(L?0:.12)),c=((P+o)%1+1)%1,lame=u.limp===i+1;let z,y=0,a=0;
      if(c<D){const k=c/D;z=A*(1-2*k);a=ease(.6,1,k)*.55*go}else{const k=(c-D)/(1-D),n=smooth(k);z=-A+2*A*n;y=Math.sin(Math.PI*Math.pow(k,.85))*mix(.055,.1,front?.15:.2)*go;a=lerp(.9,-.15,k)*go*Math.sin(Math.PI*Math.min(1,k*1.3+.25))}
      if(lame){y+=.07*go;z*=.5;a+=.3*go}
      const B=PAW0[i];paw(i,B[0]*mix(.8,.72,.7)+(1-go)*B[0]*.1,y,B[2]-(front?.03:.0)*go+z,a)}
    const g2=Math.sin(P*TAU),c2=Math.cos(P*TAU);
    S('y',(mix(.006*Math.sin(P*TAU*2),.018*Math.abs(Math.sin(P*TAU)),.05*Math.sin(P*TAU+.6))-mix(0,.005,.03))*go+br*.003*(1-go)-(u.limp?Math.abs(g2)*.02*go:0));S('pt',(W[2]*.16*Math.sin(P*TAU+2)+W[1]*.01*g2)*go);S('lo',W[2]*-.3*Math.sin(P*TAU+.2)*go);S('tw',W[0]*.05*g2*go);S('rl',W[0]*.03*c2*go);
    S('nk',mix(.0,.1,.5)*go+(u.limp?.1*Math.abs(g2)*go:0)-W[2]*.1*Math.sin(P*TAU+2));S('hp',mix(0,-.06,-.32)*go+lu*(1-go*.5)+mix(.03*Math.sin(P*TAU*2),0,0)*go);S('hy',look*.65);S('ny',look*.35);S('hr',go<.3?(u.tilt||0):0);
    S('ta',mix(.55,1.15,1.35)*go+(.45+wag*.7)*(1-go));S('t2',mix(.1,.2,.1)*go+.1*(1-go)+wag*.25);S('er',mix(0,-.15,-.7)*go);if(v>2||u.pant){S('jaw',.3+.05*Math.sin(t*22));S('tg',1);S('y',p[DI.y]+.004*Math.sin(t*22)*(1-go))}
    if(u.mood<0){S('ta',-.25);S('t2',.15);S('nk',p[DI.nk]+.35);S('er',-.8);S('y',p[DI.y]-.03)}}
  else if(s===1||s===11){S('y',-.155);S('z',-.02);S('pt',-.72+br*.008);S('nk',.5+br*.01);S('hp',.02+lu);S('hy',look*.7);S('ny',look*.3);S('hr',u.tilt||0);S('lo',-.12);S('ta',1.25);S('t2',.45);paw(0,.075,0,.205);paw(1,-.075,0,.205);paw(2,.13,0,-.06,-.02);paw(3,-.13,0,-.06,-.02);if(u.pant){S('jaw',.3+.05*Math.sin(t*22));S('tg',1)}
    if(s===11){const k=pulse(.2,.45,1.6,1.9,t%4.2);paw(0,.06,.22*k+Math.sin(t*9)*.03*k,.205+.16*k,.7*k);S('hr',.18*k);S('es',-.2)}}         // it lifts a paw and asks
  else if(s===2){S('y',-.345);S('nk',.12+br*.01);S('hp',-.1+lu);S('hy',look*.7);S('ny',look*.3);S('lo',.06);S('ta',.95);S('t2',.25);paw(0,.085,-.012,.53,-.12);paw(1,-.085,-.012,.53,-.12);paw(2,.145,-.012,-.17,-.05);paw(3,-.145,-.012,-.17,-.05);if(u.pant){S('jaw',.28+.05*Math.sin(t*22));S('tg',1)}}
  else if(s===3){const b=Math.sin(t*1.25+m.seed);S('y',-.352+b*.004);S('rl',.1);S('nk',.98+b*.012);S('hp',-.62);S('hy',.25);S('hr',.12);S('lo',.1);S('ta',1.0);S('ty',.7);S('t2',.3);S('lid',.08);S('es',-.25);S('er',Math.sin(t*.7+m.seed)>.96?.35:-.1);paw(0,.1,-.012,.5,-.12);paw(1,-.06,-.012,.47,-.12);paw(2,.15,-.012,-.08,-.05);paw(3,-.14,-.012,-.1,-.05)}
  else if(s===4||s===6){const k=ease(0,.35,q),n=Math.sin(t*9),e=s===6;S('y',-.05*k);S('pt',.24*k);S('nk',1.28*k+(e?Math.abs(Math.sin(t*7))*.06:n*.02));S('hp',(-.5+(e?Math.sin(t*7)*.12:n*.05))*k);S('hy',(e?Math.sin(t*3.1)*.15:Math.sin(t*1.7)*.45)*k);S('jaw',e?.12+.2*Math.max(0,Math.sin(t*14)):0);S('ta',e?.9+wag*.3:.9);S('t2',.25);S('er',.1);paw(0,.1,0,.32);paw(1,-.1,0,.25)}
  else if(s===5){S('y',-.045);S('pt',.05);S('nk',.52);S('hp',-.42+Math.sin(t*31)*.008);S('hy',look*.6);S('ny',look*.4);S('jaw',.16+Math.sin(t*31)*.02);S('er',-.55);S('es',.15);S('ta',1.75);S('t2',.35);S('ty',Math.sin(t*17)*.05);S('hk',1);paw(0,.1,0,.33);paw(1,-.1,0,.22);paw(2,.1,0,-.36);paw(3,-.1,0,-.26)}
  else if(s===7){const k=ease(0,.12,q),sh=Math.sin(t*21)*k;S('y',.0);S('pt',-.34*k);S('z',-.03+Math.sin(t*10.5)*.02);S('nk',.25);S('hp',-.05);S('hy',sh*.42);S('ny',sh*.22);S('hr',-sh*.3);S('tw',sh*.07);S('jaw',.16);S('er',-.9);S('hk',1);S('ta',1.5);S('t2',.25);S('lo',.2);paw(0,.12,.1,.36,.3);paw(1,-.12,.07,.33,.3);paw(2,.11,0,-.3);paw(3,-.11,0,-.24)}
  else if(s===8){const k=clamp(q/.36,0,1),h=Math.sin(k*Math.PI);S('y',.24*h+.02);S('pt',lerp(-.5,.1,k));S('lo',lerp(.35,-.1,k));S('nk',.35);S('hp',-.25);S('jaw',.6);S('er',-.9);S('ta',1.5);S('hk',1);paw(0,.09,.3*h+.12,.52,.8);paw(1,-.09,.28*h+.12,.48,.8);paw(2,.09,.2*h,-.5,1);paw(3,-.09,.2*h,-.46,1)}
  else if(s===9){const b=Math.sin(t*2.6);S('y',-.375+b*.005);S('rl',1.42);S('nk',.35+Math.max(0,Math.sin(t*.8))*-.12);S('hp',-.1);S('hy',.1);S('jaw',.14+b*.03);S('lid',.5);S('ta',.55);S('er',-.5);S('ty',Math.sin(t*6)*.12*(u.near||0));paw(0,.4,.12,.34,.3);paw(1,.38,.03,.22,.4);paw(2,.39,.13,-.38,.3);paw(3,.41,.03,-.27,.4)}
  else if(s===10){const w=Math.sin(t*13);S('y',-.02);S('tw',w*.07);S('lo',0);S('nk',-.12);S('hp',-.28+Math.sin(t*2.3)*.05);S('hy',Math.sin(t*2.3)*.14);S('hr',.16*Math.sin(t*1.9));S('lid',.35);S('er',-.55);S('es',-.25);S('ta',1.5);S('ty',w*1);S('t2',.3);S('jaw',.22);S('tg',1)}
  else if(s===12){S('y',-.155);S('pt',-.66+br*.01);S('nk',.46);S('hp',.02+lu);S('hy',look*.7+Math.sin(t*.5+m.seed)*.3);S('ny',look*.3);S('lo',-.12);S('ta',1.3);S('ty',Math.sin(t*wf)*.35);S('t2',.4);paw(0,.07,0,.17);paw(1,-.07,0,.17);paw(2,.11,0,-.05);paw(3,-.11,0,-.05);if(u.pant){S('jaw',.3+.05*Math.sin(t*22));S('tg',1)}}
  else if(s===13){const k=pulse(0,.15,.75,1,q/1),w=Math.sin(t*38)*k;S('rl',w*.32);S('tw',w*.05);S('hr',-w*.5);S('nk',.35*k);S('hp',-.1);S('es',Math.abs(w)*.9);S('ty',w*.6);S('lid',.3);S('ta',.8);for(let i=0;i<4;i++){const B=PAW0[i];paw(i,B[0]*1.3,0,B[2])}}
  else if(s===14){const k=pulse(0,.1,.16,.34,(t+m.seed)%.55);S('y',.01*k);S('z',-.03*k);S('pt',-.06*k);S('nk',-.1-.14*k);S('hp',.02-.24*k);S('hy',look*.6);S('ny',look*.4);S('jaw',.08+.6*k);S('er',.1);S('ta',1.5);S('ty',Math.sin(t*9)*.15);S('hk',.6);paw(0,.1,0,.3);paw(1,-.1,0,.27)}
  // a bark or a yelp on top of whatever it does
  if(m.bt>0){m.bt-=dt;const k=Math.sin(clamp(m.bt/.26,0,1)*Math.PI);p[DI.jaw]=Math.max(p[DI.jaw],.62*k);p[DI.hp]-=.2*k;p[DI.nk]-=.1*k;p[DI.er]-=.2*k}
  if(m.fl>0){m.fl-=dt*3.5;const k=Math.sin(clamp(m.fl,0,1)*Math.PI);p[DI.y]-=.07*k;p[DI.rl]+=.2*k;p[DI.nk]+=.3*k;p[DI.er]-=.8*k}
  // what is left of the pose before
  const o=m.op??=new Float32Array(DL),c=m.cp??=p.slice();if(m.s!==s){for(let i=0;i<DL;i++)o[i]=c[i]-p[i];m.ft=0;m.s=s}m.ft=(m.ft??9)+dt;const rate=s===7||s===8?24:s===9?9:12,k=m.ft<1?fade(rate,m.ft):0;for(let i=0;i<DL;i++)c[i]=p[i]+o[i]*k;
  const C=n=>c[DI[n]];m.body.position.set(0,DOGH+C('y'),C('z'));m.body.rotation.set(C('pt'),C('tw'),C('rl'));m.loin.rotation.set(C('lo'),-C('tw')*1.6,0);
  m.neck.rotation.set(.62+C('nk'),C('ny'),0,'YXZ');m.head.rotation.set(-.62+C('hp'),C('hy'),C('hr'),'YXZ');m.jaw.rotation.x=C('jaw');m.tongue.visible=C('tg')>.5;m.tongue.rotation.x=-.25;
  m.ears.forEach((e,i)=>{const x=i?1:-1;e.rotation.set(C('er')*.9,0,-x*(.12+C('es')-Math.min(0,C('er'))*.35))});for(const e of m.eyes)e.scale.y=C('lid');
  m.tail.rotation.set(C('ta'),0,0);m.tail.rotation.order='YXZ';m.tail.rotation.y=C('ty')*.6;m.tail2.rotation.set(C('t2')+(COATS[m.kind].tail===1&&s!==3&&s!==9?1.25:0),0,C('ty')*.5);if(COATS[m.kind].tail===1&&s!==3&&s!==9&&!(u.mood<0))m.tail.rotation.x+=.9;
  m.hack.position.y=-.045+.05*C('hk');m.hack.visible=C('hk')>.05;
  m.body.updateMatrix();m.loin.updateMatrix();const h=u.slope||0;      // the ground under the paws
  for(let i=0;i<4;i++){const j=DPN+i*4;dogLeg(m,m.legs[i],c[j],c[j+1]+(s===9?0:h*c[j+2]),c[j+2],c[j+3])}}
