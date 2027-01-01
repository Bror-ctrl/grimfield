// Characters and weapons, built from code. Models face +z; their right hand is on -x.
// Every character is one skinned mesh with 13 rigid bones, so a crowd stays cheap to draw.
const PCOL=['#d8652f','#3f8fc4','#d9b13a','#7fae4b'];
let MAT,CMAT,SMAT;
const mesh=(b,sh=true)=>{const m=new THREE.Mesh(b.geo(),CMAT);m.castShadow=sh;m.receiveShadow=true;return m};
const UPA=.285,LOA=.255,THI=.445;
const BONES=[['hips',-1,0,.95,0],['up',0,0,.03,0],['head',1,0,.51,.01],['R',1,-.182,.405,0],['Re',3,0,-UPA,0],['Rh',4,0,-LOA,0],['L',1,.182,.405,0],['Le',6,0,-UPA,0],['Lh',7,0,-LOA,0],['LR',0,-.1,-.02,0],['LRk',9,0,-THI,0],['LL',0,.1,-.02,0],['LLk',11,0,-THI,0]];
const BPOS=[];BONES.forEach(([,p,x,y,z])=>{const q=p<0?[0,0,0]:BPOS[p];BPOS.push([q[0]+x,q[1]+y,q[2]+z])});
const shade=(c,k)=>lin(c).multiplyScalar(k);
class Body extends Build{constructor(){super();this.sk=[]}on(n){const i=BONES.findIndex(b=>b[0]===n);this.bi=i;this.M=mat4(...BPOS[i]);return this}}

function buildBody(o){
  const b=new Body(),k=o.big||1,z=o.zed,sk=o.skin,skD=shade(sk,.74),sh=o.shirt,pa=o.pants,paD=shade(pa,.76),sd=o.seed||1;
  const vary=(c,lo=.88,am=.2,q=0)=>(r,i)=>shade(c,lo+hash(r*7+i+q,sd)*am);
  const cloth=o.plaid?(r,i)=>shade((r+i)%2?sh:o.plaid,.86+hash(r+i*3,sd)*.18):vary(sh,.86,.24);
  // a ragged patch lying on a lofted surface: a = angle round the body, y = height
  const at=(rings,y)=>{let i=0;while(i<rings.length-2&&rings[i+1][0]<y)i++;const p=rings[i],q=rings[i+1],t=clamp((y-p[0])/(q[0]-p[0]),0,1);return[lerp(p[1],q[1],t),lerp(p[2],q[2],t),lerp(p[3],q[3],t),lerp(p[4]||0,q[4]||0,t)]};
  const patch=(rings,a,y,r,col,out=.006,n=8,sq=1.2)=>{const v=[],P=(u,h)=>{const s=at(rings,y+h),A=a+u/Math.max(.05,s[0]),S=Math.sin(A),C=Math.cos(A);return[S*(s[0]+out)+s[3],y+h,C*(s[1]+out)+s[2]]};for(let i=0;i<n;i++){const f=j=>{const q=(j%n)/n*6.283,d=r*(.55+hash(j%n+a*9,y*31)*.75);return P(Math.sin(q)*d,Math.cos(q)*d*sq)};v.push(...P(0,0),...f(i),...f(i+1))}b.add(tri(v),ID,col)};
  const wound=(rings,a,y,r)=>{patch(rings,a,y,r*1.35,'#3a1210',.004,9,1.25);patch(rings,a,y,r*.8,'#6b1f18',.008,7);patch(rings,a+.05,y+r*.1,r*.35,'#8d4336',.011,6);patch(rings,a+.03,y-r*1.7,r*.35,'#3a1210',.004,6,3)};
  // ---- head (a little oversized, as in the reference) ----
  b.on('head');b.M.multiply(mat4(0,0,0,1.09,1.07,1.09));
  const gaunt=z?.93:1,hr=[[-.014,.03,.036,.036],[.012,.05,.058,.026],[.045,.066*gaunt,.078,.016],[.082,.074*gaunt,.089,.007],[.118,.081,.094,.002],[.15,.081,.094,0],[.186,.083,.0985,-.004],[.226,.077,.094,-.007],[.258,.056,.071,-.011],[.275,.02,.026,-.014]];
  b.loft(hr,(r,i)=>shade(sk,(r<2?.84:r===2&&(i<3||i>8)?.93:r===3&&(i===2||i===9)?(z?.72:.9):r>6?1:.96)+hash(r*5+i,sd)*.07),12,ID,.9);
  b.loft([[-.1,.055,.057,-.006],[-.03,.05,.053,-.006],[.03,.052,.056,-.003]],(r,i)=>shade(sk,.72+hash(r,i)*.12),9);
  b.add(tri([0,.163,.092,-.012,.112,.093,0,.121,.121, 0,.163,.092,0,.121,.121,.012,.112,.093]),ID,shade(sk,1.05)).add(tri([-.017,.112,.09,.017,.112,.09,0,.121,.121,-.017,.112,.09,0,.121,.121,-.012,.128,.095,.017,.112,.09,.012,.128,.095,0,.121,.121]),ID,shade(sk,.86));
  for(const s of[-1,1]){
    b.bev(s*.034,.149,.086,.042,.026,.018,shade(sk,z?.42:.66));b.box(s*.034,.148,.0935,.029,.012,.008,z?'#c9c79c':'#d9d3c7');b.box(s*.033,.148,.0975,.0115,.0125,.004,z?'#7b1c14':'#2b2119');
    b.box(s*.034,.1575,.0945,.036,.008,.012,shade(sk,z?.5:.8),0,.2,s*.1);b.box(s*.035,.1405,.094,.032,.005,.008,shade(sk,.78));
    b.bev(s*.036,.1705,.093,.045,.0135,.02,z?shade(sk,.62):o.brow||o.hair||'#33241a',s*.12,.1,s*(z?.3:.16));
    b.bev(s*.0835,.138,-.012,.018,.05,.034,shade(sk,.9),s*.3)}
  if(z){b.bev(0,.063,.081,.058,.04,.022,'#260a08');for(let i=-2;i<=2;i++){b.box(i*.0105,.078,.091+(.004-Math.abs(i)*.002),.0085,.011,.005,'#bdb58c',i*.12);b.box(i*.0105,.05,.09+(.003-Math.abs(i)*.002),.0085,.009,.005,'#aaa27c',i*.12)}
    wound(hr,sd%2?.9:-.9,.105,.024);wound(hr,sd%3?-.7:.6,.2,.02);patch(hr,-.35,.025,.025,'#3a1210',.004)}
  else{b.box(0,.0745,.0945,.046,.0065,.01,shade('#8c5546',.9));b.box(0,.067,.0935,.036,.008,.011,shade(sk,.9));b.bev(0,.022,.083,.036,.026,.014,shade(sk,.98))}
  const shell=(g,y0,y1,col,skip=()=>false)=>{const j=b.j;b.j=.05;b.loft(hr.map(r=>[r[0]+(r[0]>.2?g*.8:0),r[1]+g,r[2]+g,r[3]]),(r,i)=>hr[r][0]<y0-.001||hr[r+1][0]>y1+.001||skip(r,i)?null:typeof col==='function'?col(r,i):col,12,ID,.9,false);b.j=j};
  const front=(i,w)=>i<=w||i>=12-w,covered=o.helmet||o.cap||o.beanie;
  const lock=(x,y,Z,l,w,ry,rx,c)=>b.loft([[0,w,w*.5,0],[l*.5,w*.85,w*.45,.006],[l,.003,.003,.022]],c,5,mat4(x,y,Z,1,1,1,ry,rx,0));        // one clump of hair
  if(o.hair){const h=o.hair,c=(r,i)=>shade(h,.78+hash(r*3+i,7)*.45),top=covered?.19:.3;shell(.01,.045,top,c,(r,i)=>r<7&&front(i,r<6?3:2));
    if(!covered){for(let i=0;i<13;i++){const a=(i-6)*.3,q=hash(i,sd);lock(Math.sin(a)*.062,.236+Math.cos(a*1.2)*.012,.035+Math.cos(a)*.03-(i%2)*.035,.062+q*.03,.019,a*.9+(q-.5)*.5,.75+q*.5,shade(h,.85+q*.5))}for(let i=0;i<9;i++){const a=Math.PI+(i-4)*.33;lock(Math.sin(a)*.085,.17+hash(i,3)*.05,Math.cos(a)*.1-.006,.07,.02,a,2.5,shade(h,.75+hash(i,9)*.4))}}
    if(o.long)b.loft([[-.06,.07,.028,-.07],[.06,.09,.045,-.058],[.18,.09,.05,-.04]],c,9)}
  if(o.beard){const B=o.beard;shell(.013,-.02,.083,(r,i)=>shade(B,.78+hash(r+i*2,3)*.45),(r,i)=>i>4&&i<8);for(let i=0;i<9;i++){const a=(i-4)*.28,q=hash(i,5);lock(Math.sin(a)*.055,.03+Math.abs(a)*.02,.03+Math.cos(a)*.052,.052+q*.022,.017,a,2.75,shade(B,.8+q*.45))}for(const s of[-1,1])b.bev(s*.017,.087,.099,.036,.013,.014,shade(B,.95),s*.3,0,s*-.25)}
  if(o.mask){shell(.011,-.02,.119,vary(o.mask,.84,.3));b.add(tri([0,.132,.106,-.036,.09,.1,0,.1,.138,0,.132,.106,0,.1,.138,.036,.09,.1,-.036,.09,.1,.036,.09,.1,0,.1,.138,-.036,.09,.1,0,.03,.1,.036,.09,.1]),ID,shade(o.mask,1.12));b.j=.1;b.loft([[-.1,.074,.074,-.006],[-.04,.07,.076,.0],[.02,.064,.078,.012]],vary(o.mask,.75,.25),10,ID,.9,false);b.j=0}
  if(o.helmet){const H=o.helmet;b.j=.03;b.loft([[.168,.103,.118,-.007],[.2,.106,.121,-.008],[.24,.099,.113,-.01],[.277,.076,.089,-.012],[.3,.04,.05,-.013],[.306,.008,.01,-.013]],vary(H,.82,.28),12,ID,.92);b.j=0;b.loft([[.158,.112,.136,.0],[.176,.107,.124,-.004]],shade(H,.72),12,ID,.92,false);
    b.bev(0,.232,.108,.046,.044,.02,shade(H,.6),0,-.2);b.bev(0,.262,-.105,.09,.05,.03,shade(H,.7),0,.4);for(const s of[-1,1]){b.box(s*.1,.19,-.01,.014,.022,.1,shade(H,.65));b.box(s*.085,.085,.02,.007,.16,.016,'#3a3428',0,.25,s*-.18)}b.bev(0,-.008,.066,.05,.02,.03,'#3a3428')}
  if(o.cap){const H=o.cap;b.j=.03;b.loft([[.176,.092,.107,-.005],[.215,.092,.106,-.007],[.255,.075,.088,-.01],[.283,.034,.042,-.012],[.288,.006,.006,-.012]],vary(H,.84,.26),12,ID,.92);b.j=0;for(let i=0;i<5;i++){const x=(i-2)*.033,c=.012*(1-(i-2)**2/4);b.box(x,.183+c,.145-(i-2)**2*.005,.035,.009,.088,shade(H,.7+i%2*.08),0,.16,-(i-2)*.13)}b.bev(0,.226,.1,.05,.034,.01,shade(H,1.35),0,-.15)}
  if(o.beanie){const H=o.beanie;b.j=.05;b.loft([[.168,.094,.109,-.005],[.186,.099,.114,-.005],[.212,.097,.112,-.006]],(r,i)=>shade(H,.68+i%2*.12),12,ID,.92,false);b.loft([[.206,.093,.107,-.007],[.25,.081,.093,-.012],[.285,.05,.058,-.018],[.3,.012,.014,-.022]],vary(H,.88,.26),12,ID,.92);b.j=0}
  if(o.glasses)for(const s of[-1,1]){for(const[x,y,w,h]of[[0,.018,.05,.006],[0,-.016,.05,.006],[-.024,0,.006,.038],[.024,0,.006,.038]])b.box(s*.035+x,.15+y,.108,w,h,.007,'#141517');b.box(s*.035,.15,.106,.044,.03,.002,'#7e98a3');b.box(s*.08,.156,.05,.004,.008,.112,'#141517')}
  if(o.goggles){const y=o.goggles;b.loft([[y,.097,.113,-.004],[y+.02,.098,.114,-.005]],'#3a3428',12,ID,.92,false);for(const s of[-1,1]){b.cyl(s*.036,y+.012,.116,.031,.034,.03,'#26282a',9,1,Math.PI/2);b.cyl(s*.036,y+.012,.132,.025,.025,.006,'#8c6a35',9,1,Math.PI/2)}}
  // ---- chest: sloping shoulders that run into the arms ----
  b.on('up');const w=k,tor=[[-.05,.137*w,.097*w,0],[.03,.128*w,.091*w,.003],[.11,.135*w,.097*w,.005],[.2,.155*w,.109*w,.007],[.28,.176*w,.119*w,.006],[.345,.19*w,.115*w,.0],[.395,.192*w,.1*w,-.006],[.432,.148*w,.086*w,-.009],[.472,.07*w,.068,-.008]];
  b.j=.055;b.loft(tor,cloth,12,ID,.84);b.j=0;
  if(o.collar!==0)b.loft([[.445,.088,.078,-.006],[.5,.07,.072,.004]],shade(sh,.72),10,ID,.92,false);
  if(o.hood){b.j=.08;b.loft([[.36,.1,.045,-.105],[.42,.135,.07,-.085],[.49,.12,.066,-.07],[.53,.075,.04,-.075]],vary(sh,.76,.22),10,ID,.85);b.loft([[.43,.115,.09,.005],[.475,.1,.092,.012],[.5,.08,.08,.008]],vary(sh,.8,.2),10,ID,.9,false);b.j=0;for(const s of[-1,1])b.box(s*.03,.38,.113,.007,.12,.007,'#cbc4b2',0,-.12)}
  const over=(g,y0,y1,col,gap,dz=.004)=>{const R=tor.map(r=>[r[0],r[1]+g,r[2]+g+dz,r[3]]);b.j=.05;b.loft(R,(r,i)=>tor[r][0]<y0-.001||tor[r+1][0]>y1+.001||gap(r,i)?null:col(r,i),12,ID,.84,false);b.j=0;return R};
  if(o.jacket){const c=vary(o.jacket,.82,.26);over(.018,-.06,.446,c,(r,i)=>i===0||i===11&&r<8&&0);b.loft([[-.13,.166*w,.124*w,0],[-.04,.158*w,.117*w,0]],(r,i)=>i===0?null:c(r,i),12,ID,.84,false);for(const s of[-1,1]){b.box(s*.047,.2,.131*w,.02,.4,.012,shade(o.jacket,.65),s*.1,-.03);b.add(tri([s*.03,.44,.095,s*.1,.45,.06,s*.055,.33,.132]),ID,shade(o.jacket,1.15));b.bev(s*.1,.07,.118*w,.075,.075,.016,shade(o.jacket,.8),s*.3);b.bev(s*.095,.28,.128*w,.07,.07,.016,shade(o.jacket,.82),s*.25)}b.loft([[.44,.1,.09,-.012],[.51,.092,.09,-.02]],(r,i)=>i<2||i>10?null:shade(o.jacket,.9),12,ID,.92,false)}
  if(o.vest){const v=o.vest,V=over(.023,.02,.412,vary(v,.84,.2),(r,i)=>r>4&&(i===3||i===2||i===8||i===9)||r>5&&!(i===1||i===10||i===4||i===7||i===5||i===6));
    b.bev(0,.225,.137*w,.2*w,.25,.034,shade(v,.95),0,-.03);b.bev(0,.225,-.128*w,.21*w,.27,.03,shade(v,.85));
    for(const s of[-1,1]){b.loft([[-.03,.036*w,.105,0],[.004,.042*w,.112,0],[.02,.032*w,.09,0]],shade(v,.78),8,mat4(s*.098*w,.425,-.004,1,1,1,0,0,s*-.42),.6);
      if(o.pad){b.j=.06;b.loft([[-.055,.05,.082,0],[-.02,.064,.092,0],[.02,.056,.082,0],[.042,.03,.05,0]],vary(o.pad,.86,.26),9,mat4(s*.196*w,.415,-.002,1,1,1,0,0,s*-.62),.7);b.j=0;b.box(s*.226*w,.392,-.002,.012,.02,.15,shade(o.pad,.6),0,0,s*-.55)}
      for(const y of[.13,.06])b.box(s*.158*w,y+.02,.0,.012,.028,.2*w,shade(v,.6))}
    for(const[x,y,W,H,D]of[[-.072,.115,.056,.1,.04],[-.012,.115,.056,.1,.04],[.048,.115,.056,.1,.04],[.112,.1,.062,.09,.05],[-.13,.11,.05,.08,.05],[.06,.262,.085,.066,.026]]){const a=x/(.17*w),Z=.152*w-x*x*1.2;b.bev(x*w,y,Z,W,H,D,shade(v,.92+hash(x,y)*.2),a*.7);b.box(x*w,y+H*.27,Z+D*.44,W*.94,H*.3,.012,shade(v,.7),a*.7);b.box(x*w,y+H*.14,Z+D*.56,.011,.018,.006,'#22221e',a*.7)}
    b.bev(-.07,.27,.158*w,.045,.1,.03,'#23251f');b.cyl(-.055,.345,.155*w,.005,.005,.09,'#17181a',5);b.box(.06,.325,.157*w,.07,.022,.008,'#a59d84')}
  if(o.rig){const v=o.rig;b.loft([[.135,.17*w,.127*w,.005],[.245,.181*w,.134*w,.007]],(r,i)=>i>3&&i<9?null:shade(v,.8+hash(i,2)*.2),12,ID,.84,false);for(let i=-2;i<=2;i++){const x=i*.062;b.bev(x*w,.185,.15*w-x*x*1.6,.055,.12,.042,shade(v,.9+Math.abs(i)*.08),i*.3);b.box(x*w,.225,.171*w-x*x*1.7,.05,.036,.01,shade(v,.66),i*.3)}}
  if(!o.vest&&!o.hood&&!o.jacket&&!o.plain){b.box(0,.2,.121*w,.014,.38,.008,shade(sh,.62),0,-.03);for(let i=0;i<4;i++)b.box(0,.07+i*.09,.127*w-(i===0?.012:0),.012,.012,.005,'#bdb6a2')}
  if(o.tie){b.add(tri([-.014,.44,.092,.014,.44,.092,0,.41,.112,-.014,.415,.108,.014,.415,.108,.022,.13,.124,-.014,.415,.108,.022,.13,.124,-.018,.15,.124,.022,.13,.124,-.018,.15,.124,.004,.1,.118]),ID,o.tie)}
  if(o.braces)for(const s of[-1,1]){b.box(s*.07,.2,.121*w,.026,.42,.008,o.braces,s*.2,-.02);b.box(s*.07,.2,-.114*w,.026,.42,.008,o.braces)}
  if(o.scarf){b.j=.12;b.loft([[.43,.1,.096,.0],[.465,.108,.106,.006],[.505,.084,.09,.01]],vary(o.scarf,.8,.36),11,ID,.92);b.j=0;b.add(tri([-.07,.45,.1,.07,.45,.1,.0,.31,.142]),ID,shade(o.scarf,.95))}
  if(o.strap)for(const s of[-1,1]){b.box(s*.105*w,.32,.131*w,.032,.22,.012,o.strap,s*.2,-.12,s*.06);b.box(s*.1*w,.437,.02,.034,.012,.2,o.strap,0,-.12,s*-.3);b.box(s*.105*w,.25,.143*w,.04,.024,.01,'#8d8a78',s*.2)}
  if(o.pack){const p=o.pack,pd=shade(p,.76),q=vary(p,.84,.26);b.j=.05;
    b.loft([[.0,.12,.055,-.2],[.03,.15,.085,-.208],[.13,.162,.1,-.214],[.26,.16,.1,-.214],[.35,.146,.088,-.207],[.4,.11,.06,-.198]],q,12,ID,.62);b.loft([[.33,.158,.105,-.21],[.395,.15,.092,-.204],[.43,.1,.06,-.196],[.44,.04,.03,-.196]],vary(p,.68,.2),12,ID,.62);
    b.loft([[.045,.095,.03,-.325],[.07,.112,.046,-.325],[.18,.11,.044,-.322],[.215,.085,.022,-.312]],q,10,ID,.6);b.j=0;b.box(0,.185,-.368,.19,.05,.01,pd,0,-.06);
    for(const s of[-1,1]){b.j=.06;b.loft([[.03,.026,.048,-.21,s*.182],[.08,.036,.058,-.21,s*.184],[.17,.034,.054,-.21,s*.184],[.195,.02,.034,-.21,s*.18]],vary(p,.76,.2),9,ID,.7);b.j=0;b.box(s*.075,.24,-.321,.02,.3,.008,'#2f2b20',0,.04);b.box(s*.075,.33,-.328,.032,.022,.012,'#8d8a78');b.box(s*.075,.2,-.376,.018,.05,.008,'#2f2b20')}
    b.j=.04;b.loft([[-.19,.05,.05,0],[-.175,.062,.062,0],[.175,.062,.062,0],[.19,.05,.05,0]],vary(o.roll||'#857650',.82,.26),10,mat4(0,.495,-.2,1,1,1,0,0,Math.PI/2));b.j=0;for(const x of[-.11,.11])b.cyl(x,.495,-.2,.067,.067,.02,'#2f2b20',10,1,0,Math.PI/2);b.cyl(.197,.25,-.2,.027,.027,.16,'#48606c',9);b.cyl(.197,.342,-.2,.016,.016,.03,'#22272a',7);b.bev(-.19,.27,-.2,.04,.07,.06,shade('#7a5a38',1))}
  if(z&&!o.vest){const q=n=>hash(n,sd*7),A=(q(1)-.5)*2.2;wound(tor,A,.13+q(2)*.14,.045);if(sd%2)for(let i=0;i<3;i++)patch(tor,A,.1+q(2)*.14+i*.032,.032,'#a89d78',.012,6,.16);wound(tor,A>0?-.8+q(3)*.4:.4+q(3)*.4,.3+q(4)*.06,.022+q(5)*.02);wound(tor,2.7,.25,.05);patch(tor,(q(6)-.5)*1.5,.03,.05,'#3a1210',.005,9,1.5)}else if(z)patch(tor,.2,.4,.03,'#3a1210',.03);
  // ---- hips ----
  b.on('hips');const hp=[[-.13,.1*w,.088*w,0],[-.08,.142*w,.108*w,-.003],[-.02,.148*w,.108*w,-.002],[.04,.137*w,.098*w,0]];b.j=.05;b.loft(hp,vary(pa,.82,.22),12,ID,.84);b.j=0;
  b.loft([[-.002,.151*w,.113*w,-.001],[.034,.147*w,.11*w,0]],'#2b2419',12,ID,.84,false);b.bev(0,.016,.114*w,.046,.036,.012,'#948a66');
  if(o.gear){for(const[x,Z,q]of[[.13,.07,.8],[.155,-.02,1.57],[-.105,-.095,2.6],[.05,-.12,3.1],[-.075,.105,-.4]]){b.bev(x,-.018,Z,.066,.086,.046,shade(o.gear,.85+Math.abs(x)),q);b.box(x+Math.sin(q)*.022,.006,Z+Math.cos(q)*.022,.06,.026,.008,shade(o.gear,.62),q)}}
  if(!o.vest&&!o.jacket&&!o.tuck){b.j=.09;b.loft([[-.085-(z?.02:0),.153*w,.117*w,-.002],[-.03,.154*w,.115*w,-.001],[.045,.143*w,.103*w,0]],z?(r,i)=>r===0&&hash(i,sd)>.55?null:cloth(r+9,i):(r,i)=>cloth(r+9,i),12,ID,.84,false);b.j=0}
  // ---- arms ----
  for(const[S,s]of[['R',-1],['L',1]]){const bare=o.bare||(z&&s===(sd%2?1:-1)),slv=o.jacket||sh,a=k>1?1.35:1,cs=o.jacket?vary(slv,.82,.26,s):(r,i)=>cloth(r+4,i+s);b.on(S);
    const ua=[[-UPA-.014,.04*a,.042*a,0],[-.2,.047*a,.05*a,0],[-.11,.054*a,.058*a,.001],[-.04,.059*a,.066*a,0,s*-.002],[.0,.052*a,.062*a,0,s*-.009],[.022,.034*a,.044*a,0,s*-.02],[.03,.01,.012,0,s*-.028]];
    b.j=.07;b.loft(ua,bare?(r,i)=>r>1?cs(r,i):shade(sk,.86+hash(r+i,s+4)*.16):cs,10,ID,.94);if(bare)b.loft([[-.225,.057*a,.061*a,0],[-.13,.06*a,.064*a,0]],z?(r,i)=>hash(i,sd+s)>.4?cs(1,i):null:cs,10,ID,.94,false);
    b.on(S+'e');const long=(o.longs||o.jacket)&&!bare,fa=[[-LOA,.028*a,.03*a,0],[-.19,.034*a,.037*a,.002],[-.1,.045*a,.048*a,.003],[-.03,.046*a,.048*a,0],[.024,.038*a,.04*a,0]];
    b.loft(fa,long?(r,i)=>cs(r+6,i):(r,i)=>r>2&&!bare?cs(r,i):shade(sk,.84+hash(r+i*2,s+8)*.16),10,ID,.94);
    if(long)b.loft([[-LOA-.004,.037*a,.039*a,0],[-LOA+.035,.041*a,.043*a,0]],shade(slv,.7),10,ID,.94);else if(!bare)b.loft([[-.075,.055*a,.057*a,.002],[-.045,.06*a,.062*a,.001],[-.012,.054*a,.056*a,0]],shade(slv,.76),10,ID,.94);b.j=0;
    if(z)wound(fa,s*.9,-.12,.026);if(o.watch&&s>0)b.bev(.03,-LOA+.03,0,.014,.03,.034,'#1c1e20');
    // hand: palm, four curled fingers, thumb. Palm looks towards the body when the arm hangs.
    b.on(S+'h');const h=o.glove||sk,hc=q=>shade(h,.84+q*.16);b.loft([[-.082,.034,.017,.002],[-.05,.04,.021,.0],[-.012,.032,.023,0],[.012,.028,.028,0]],(r,i)=>hc(hash(r,i)),9,ID,.75);
    for(let i=0;i<4;i++){const x=(-.0285+i*.019)*s*-1;let y=-.078,Z=.002;[[.036,.3],[.03,1.35],[.022,2.3]].forEach(([l,A],j)=>{l*=[.9,1.05,1,.85][i];const c=Math.cos(A),n=Math.sin(A);b.bev(x,y-c*l/2,Z+n*l/2,.0185,l+.012,.0205-j*.001,hc((i%2)*.6+j*.2),0,-A);y-=c*l;Z+=n*l})}      // fingers half closed, so they can hold things
    b.bev(s*.041,-.036,.014,.021,.044,.024,hc(.9),0,-.5,s*.4);b.bev(s*.043,-.068,.036,.018,.036,.02,hc(.5),0,-.9,s*-.15);if(o.glove)b.loft([[.0,.034,.034,0],[.022,.037,.037,0]],shade(h,.62),9,ID,.9,false)}
  // ---- legs ----
  for(const[S,s]of[['LR',-1],['LL',1]]){const a=k>1?1.22:1.08;b.on(S);
    const th=[[-THI-.012,.054*a,.058*a,.004],[-.38,.057*a,.063*a,.005],[-.28,.066*a,.073*a,.004],[-.15,.077*a,.088*a,.001],[-.05,.083*a,.097*a,-.003],[.03,.07*a,.086*a,-.004]];b.j=.06;b.loft(th,vary(pa,.82,.24,s),11,ID,.92);b.j=0;
    if(o.gear||o.cargo){b.bev(s*.078*a,-.22,.004,.036,.13,.1,paD);b.box(s*.096*a,-.178,.004,.008,.04,.104,shade(pa,.62))}
    if(o.gear&&s<0){b.loft([[-.15,.083*a,.094*a,.001],[-.125,.085*a,.096*a,0]],'#2b271d',11,ID,.92,false);b.bev(-.098*a,-.1,.012,.036,.17,.07,'#25231d');b.bev(-.1*a,.0,.0,.028,.06,.045,'#17181a',0,.3)}
    b.on(S+'k');const sn=[[-.36,.044*a,.049*a,-.008],[-.3,.055*a,.061*a,-.01],[-.24,.052*a,.06*a,-.013],[-.13,.058*a,.07*a,-.014],[-.05,.054*a,.06*a,-.002],[.024,.05*a,.054*a,.004]];b.j=.08;b.loft(sn,z?(r,i)=>r<2&&hash(i+r,sd+s)>.6?shade(sk,.72):vary(pa,.8,.24,s+5)(r,i):vary(pa,.8,.24,s+5),11,ID,.92);b.j=0;
    if(o.knee){b.loft([[-.085,.036,.014,.052],[-.05,.05,.022,.054],[.01,.053,.026,.056],[.045,.036,.014,.05]],vary(o.knee,.85,.3),9,ID,.75);b.loft([[-.075,.059*a,.066*a,-.004],[-.06,.059*a,.066*a,-.004]],'#201e19',11,ID,.92,false)}else if(z&&s>0)wound(sn,.2,-.05,.035);else patch(sn,.1,-.03,.035,paD,.004);
    const bt=o.boot||'#3a2d22',bc=vary(bt,.84,.28,s);b.loft([[-.43,.046,.058,-.006],[-.36,.05,.057,-.01],[-.29,.057,.063,-.012],[-.262,.06,.066,-.012]],bc,10,ID,.9);b.loft([[-.474,.046,.128,.046],[-.45,.05,.13,.045],[-.42,.046,.108,.034],[-.392,.04,.07,.01],[-.37,.034,.045,-.004]],bc,11,ID,.74);b.loft([[-.492,.052,.136,.045],[-.468,.052,.135,.045]],'#191613',11,ID,.74);b.bev(0,-.452,.142,.07,.04,.05,shade(bt,.72));
    for(let i=0;i<4;i++)b.box(0,-.405+i*.032,.072-i*.008-(i?.012:0),.044,.006,.008,'#94876a',0,-.3);b.bev(0,-.268,-.012,.122,.022,.134,shade(bt,.62))}
  const g=b.geo();g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.95,0),1.9);return g;
}
const bodyCache=new Map();
function human(o){
  const key=JSON.stringify(o);let geo=bodyCache.get(key);if(!geo)bodyCache.set(key,geo=buildBody(o));
  const bones=BONES.map(([n,,x,y,z])=>{const q=new THREE.Bone();q.name=n;q.position.set(x,y,z);return q}),g=new THREE.Group(),m={g,ph:Math.random()*6,hold:0};
  BONES.forEach(([n,p],i)=>{m[n]=bones[i];if(p>=0)bones[p].add(bones[i])});
  const s=new THREE.SkinnedMesh(geo,SMAT);s.add(bones[0]);s.bind(new THREE.Skeleton(bones));s.castShadow=s.receiveShadow=true;g.add(s);g.scale.setScalar(o.size||1);m.skin=s;return m;
}
const SK=['#77816a','#858871','#6b745b','#8a826d'];
const ZLOOK=[
  {shirt:'#80765f',pants:'#3f4a56',hair:'#332a22',tie:'#5a2a26',tuck:1},{shirt:'#6f3a32',plaid:'#3f3431',pants:'#4a4636',hair:'#594632',longs:1},{shirt:'#4e6671',pants:'#57493a',cap:'#5d3a2f',hair:'#3a2c20',bare:1,plain:1},{shirt:'#a7a08a',pants:'#2f3947',hair:'#26201c',long:1,jacket:'#4d4335'},
  {shirt:'#5d6748',pants:'#4a5038',vest:'#4b5338',helmet:'#5a6140',longs:1,knee:'#3b3f30',cargo:1},{shirt:'#35465c',pants:'#262c36',vest:'#262a30',hair:'#2d241d',cap:'#262c36',tuck:1},{shirt:'#93794a',pants:'#3d4654',beard:'#4c3b2c',beanie:'#5b3431',longs:1,braces:'#3b2c20',tuck:1},{shirt:'#71868c',pants:'#71868c',mask:'#a9b7b9',hair:'#3c2f26',bare:1,plain:1}];
function zombieModel(type,id){
  if(type===3)return human({zed:1,seed:id%2+1,skin:'#a3a78f',shirt:'#8c8577',pants:'#57524a',hair:'#d0cab5',long:1,bare:1,plain:1,size:1.02});
  if(type===4)return human({zed:1,seed:id%4+1,skin:SK[id%4],shirt:id%2?'#4c5137':'#5b4a36',pants:'#37362c',hair:'#2f271f',plain:1});
  if(type===5)return human({zed:1,seed:id%2+5,skin:SK[id%4],shirt:'#2c3238',pants:'#262a2f',vest:'#1f2428',pad:'#171a1d',helmet:'#22272c',goggles:.15,knee:'#15181a',longs:1,cargo:1,size:1.05});
  if(type===2)return human({zed:1,seed:id%2+1,skin:'#707e5c',shirt:'#4d5442',pants:'#33352d',vest:'#343a30',pad:'#2b302a',helmet:id%2?'#3b423a':undefined,big:1.38,size:1.2,bare:1,boot:'#201d1a',cargo:1});
  if(type===1)return human({zed:1,seed:id%4+1,skin:SK[id%4],shirt:id%2?'#7d4030':'#40584c',pants:'#2c3036',hair:'#2a2420',hood:1,longs:1,size:.97});
  return human({zed:1,seed:id%8+1,skin:SK[id%4],...ZLOOK[id%8]});
}
const PLOOK=[
  {skin:'#c98f68',shirt:'#33322f',vest:'#64693c',pad:'#b08541',helmet:'#a8926a',mask:'#26262a',glasses:1,pack:'#56642f',pants:'#565b56',glove:'#b89a74',knee:'#2e3030',longs:1},
  {skin:'#b98461',shirt:'#a8a18c',jacket:'#41596a',rig:'#5a5238',beanie:'#2a363c',beard:'#4a3021',hair:'#4a3021',scarf:'#6e3a2c',pack:'#756539',pants:'#51493a',glove:'#3a352c'},
  {skin:'#8a5a3c',shirt:'#86673a',hood:1,vest:'#474c38',cap:'#54452d',hair:'#1f1814',goggles:.2,pack:'#64442f',pants:'#3f493b',glove:'#2f2b26',knee:'#34342b',longs:1},
  {skin:'#c08e6b',shirt:'#4a5940',rig:'#4e4632',hair:'#2f2438',beard:'#2b2030',plain:1,pack:'#4d5755',pants:'#3a404b',watch:1}];
const playerModel=(c,w)=>human({...PLOOK[c],...wearLook(w),seed:c+11,gear:'#5a5138',strap:'#3a3527',boot:'#4a3625'});

const WEP=[
  // ns: how far zombies hear it, fit: which parts go on it (1 silencer, 2 scope, 4 light), muz and top: where they sit
  {n:'Axe',melee:1,d:38,rate:.6,range:2.3},
  {n:'Pistol',d:27,rate:.17,mag:12,re:1.3,am:'9 mm',sp:.012,kick:.012,snd:[900,.13,.5],ns:38,fit:5,muz:[.036,.19],top:[.012,.14]},
  {n:'Shotgun',d:15,pel:8,rate:.8,mag:6,re:2.2,am:'shells',sp:.055,kick:.045,snd:[500,.3,.9],ns:55,fit:4,muz:[.035,.73],top:[-.01,.52]},
  {n:'Rifle',d:33,rate:.1,auto:1,mag:30,re:2,am:'5.56 mm',sp:.018,kick:.012,snd:[1300,.16,.65],ns:52,fit:7,muz:[.028,.71],top:[.105,.04]},
  {n:'Knife',melee:1,d:26,rate:.36,range:1.95,stam:4},
  {n:'Bat',melee:1,d:31,rate:.62,range:2.4,kb:9,many:3},
  {n:'Bow',d:64,rate:.3,mag:1,re:.95,am:'arrows',sp:.005,kick:.003,snd:null,ns:5},
  {n:'SMG',d:19,rate:.072,auto:1,mag:30,re:1.7,am:'9 mm',sp:.026,kick:.007,snd:[1100,.11,.45],ns:40,fit:7,muz:[.03,.36],top:[.085,.05]},
  {n:'Hunting rifle',d:96,rate:1.1,mag:5,re:2.5,am:'7.62 mm',sp:.003,kick:.05,snd:[700,.3,1],ns:65,fit:7,muz:[.035,.86],top:[.075,.05]}];
// grip points (right hand, left hand) in the weapon's own space
const GRIP=[null,[[0,-.045,-.012],[.012,-.065,-.005]],[[0,-.03,-.075],[0,-.0,.32]],[[0,-.055,-.05],[0,.02,.3]],null,null,[[0,0,.07],[0,-.01,.4]],[[0,-.06,-.04],[0,-.01,.2]],[[0,-.035,-.09],[0,0,.34]]];
const wgeo={};
function weaponGeo(w){const b=new Build(),M='#33373a',M2='#23262a',ML='#6d7376',W='#8a532d',WD='#6b3e22';
  if(w===0){b.loft([[-.36,.018,.026,0],[-.3,.015,.022,0],[.1,.014,.02,0],[.4,.015,.022,0]],W,7).box(0,-.33,0,.034,.09,.05,'#2a2622');b.extr([[-.035,.28],[-.035,.4],[.03,.4],[.09,.415],[.15,.45],[.165,.33],[.15,.215],[.09,.265],[.03,.28]],.034,'#96281f',.026);b.extr([[.135,.44],[.175,.46],[.19,.33],[.175,.205],[.135,.23]],.012,'#c9ced0');b.extr([[-.035,.31],[-.035,.37],[-.13,.345]],.026,'#96281f')}
  if(w===1){b.box(0,.035,.07,.03,.038,.21,M).box(0,.056,.07,.022,.01,.21,ML).box(0,.012,.075,.026,.018,.17,M2).box(0,-.05,-.01,.028,.125,.05,'#2c2723',0,-.2).box(0,-.018,.055,.012,.008,.05,M2).box(0,-.0,.03,.008,.03,.008,M2).cyl(0,.036,.18,.009,.009,.03,'#111',7,1,Math.PI/2).box(0,.066,.155,.006,.012,.01,M2).box(0,.066,-.02,.018,.012,.01,M2)}
  if(w===2){b.cyl(0,.035,.42,.015,.015,.62,M,8,1,Math.PI/2).cyl(0,.002,.36,.014,.014,.48,M2,8,1,Math.PI/2).loft([[.24,.026,.024,0],[.4,.026,.024,0]],W,8,mat4(0,0,0,1,1,1,0,Math.PI/2)).box(0,.015,.05,.04,.075,.22,M).box(.021,.022,.06,.004,.03,.09,ML).extr([[-.06,.045],[-.06,-.03],[-.14,-.075],[-.36,-.12],[-.37,.02],[-.16,.035]],.036,W).box(0,-.05,-.365,.038,.145,.02,'#1d1b19').box(0,-.045,.0,.01,.008,.07,M2);for(let i=0;i<5;i++)b.cyl(.026,.03,-.02-i*.024,.009,.009,.045,'#b2332a',6)}
  if(w===3){b.box(0,.02,.05,.04,.065,.26,M).box(0,.06,.03,.034,.02,.22,M2).extr([[.19,-.005],[.19,.05],[.38,.045],[.38,.0]],.044,W).box(0,.067,.28,.03,.022,.18,WD).cyl(0,.028,.52,.0095,.0095,.32,M2,7,1,Math.PI/2).cyl(0,.028,.69,.014,.014,.05,M2,7,1,Math.PI/2).box(0,.06,.6,.008,.06,.014,M2).box(0,.085,.14,.02,.022,.03,M2)
    .extr([[-.075,-.01],[-.02,-.01],[-.045,-.12],[-.09,-.115]],.03,WD).extr([[.075,-.01],[.135,-.01],[.15,-.09],[.185,-.19],[.13,-.215],[.09,-.1]],.026,'#c2622c').box(0,-.03,.02,.008,.007,.07,M2).extr([[-.08,.045],[-.08,-.01],[-.32,-.085],[-.34,-.08],[-.34,.03]],.034,W).box(0,-.03,-.345,.036,.12,.014,M2).box(.024,.035,.1,.02,.008,.014,ML)}
  if(w===4){b.loft([[-.07,.014,.02,0],[-.055,.016,.022,0],[.04,.015,.021,0],[.055,.017,.024,0]],'#3b2c20',7).box(0,.062,0,.02,.014,.07,M2);b.extr([[-.018,.07],[-.018,.22],[.0,.27],[.022,.2],[.02,.07]],.006,'#b9c0c2',.004)}
  if(w===5){b.loft([[-.36,.024,.024,0],[-.345,.02,.02,0],[-.1,.017,.017,0],[.1,.022,.022,0],[.3,.033,.033,0],[.46,.035,.035,0],[.49,.022,.022,0]],(r)=>r<2?'#2c2723':'#b08a58',9);for(let i=0;i<4;i++)b.cyl(0,.3+i*.05,0,.036,.036,.006,'#7d5a34',9)}
  if(w===6){const P=[[-.62,.24],[-.5,.34],[-.28,.4],[0,.405],[.28,.4],[.5,.34],[.62,.24]];for(let i=0;i<6;i++){const[a,c]=P[i],[d,e]=P[i+1],l=Math.hypot(d-a,e-c);b.box(0,(a+d)/2,(c+e)/2,.024-Math.abs(i-2.5)*.002,l+.01,.03-Math.abs(i-2.5)*.003,i%2?'#6b4327':'#7a4e2e',0,Math.atan2(e-c,d-a))}b.cyl(0,0,.405,.02,.02,.14,'#2c2723',8);for(const s of[-1,1]){const l=Math.hypot(.62,.16);b.box(0,s*.31,.16,.004,l,.004,'#d9d2bd',0,-s*Math.atan2(-.16,.62))}b.cyl(0,.02,.42,.006,.006,.7,'#a98b5c',5,1,Math.PI/2).cyl(0,.02,.79,.0,.014,.05,'#8d9698',5,1,Math.PI/2);for(let i=0;i<3;i++)b.box(0,.02,.13,.003,.045,.07,'#b8352a',0,0,i*2.09)}
  if(w===7){b.box(0,.03,.05,.04,.06,.3,M).box(0,.066,.05,.026,.014,.26,M2).cyl(0,.03,.27,.016,.016,.15,M2,8,1,Math.PI/2).cyl(0,.03,.35,.009,.009,.05,'#111',7,1,Math.PI/2).box(0,-.06,-.045,.03,.12,.045,'#2c2723',0,-.2).box(0,-.11,.095,.024,.21,.034,M2,0,.08).box(0,-.012,.19,.034,.03,.1,'#3c3f36').box(0,.04,-.19,.012,.012,.22,ML).box(0,-.0,-.19,.012,.012,.22,ML).box(0,.01,-.3,.03,.12,.016,M2).box(0,.085,.16,.006,.02,.012,M2).box(.022,.04,.06,.004,.02,.07,ML)}
  if(w===8){b.extr([[-.1,.03],[-.1,-.02],[-.2,-.07],[-.4,-.12],[-.41,.01],[-.2,.03]],.038,W).extr([[-.12,-.02],[-.12,.03],[.45,.028],[.45,-.004],[.1,-.03]],.04,W).cyl(0,.035,.48,.011,.011,.76,M2,8,1,Math.PI/2).box(0,.035,.0,.032,.04,.24,M).cyl(.035,.04,-.06,.006,.006,.06,ML,6,1,0,Math.PI/2).ball(.066,.035,-.06,.012,ML).box(0,-.045,-.03,.008,.006,.07,M2).box(0,-.052,-.405,.04,.14,.014,'#2a2622').box(0,.055,.82,.006,.018,.01,M2).box(0,-.035,.04,.03,.03,.09,M2)}
  return b.geo()}
function partModel(k){const b=new Build();if(k===0)b.cyl(0,0,.08,.02,.02,.17,'#1d2022',9,1,Math.PI/2).cyl(0,0,.005,.022,.022,.02,'#2c3033',9,1,Math.PI/2);
  if(k===1){b.cyl(0,.02,.02,.018,.018,.2,'#1d2022',9,1,Math.PI/2).cyl(0,.02,.13,.027,.02,.06,'#24282a',9,1,Math.PI/2).cyl(0,.02,-.09,.022,.018,.04,'#24282a',9,1,Math.PI/2).cyl(0,.02,.161,.022,.022,.002,'#4d6f86',9,1,Math.PI/2).cyl(0,.044,.02,.009,.009,.02,'#3a3f42',7);for(const z of[-.03,.07])b.box(0,-.005,z,.022,.03,.016,'#3a3f42')}
  if(k===2)b.cyl(0,-.03,.03,.015,.015,.1,'#26292b',8,1,Math.PI/2).cyl(0,-.03,.085,.02,.016,.025,'#33373a',8,1,Math.PI/2).cyl(0,-.03,.099,.016,.016,.002,'#f2e6bd',8,1,Math.PI/2);return mesh(b)}
function weaponModel(w){const m=new THREE.Mesh(wgeo[w]??=weaponGeo(w),CMAT);m.castShadow=true;return m}
const MORE_MODELS={};                       // item key: function that fills a Build
function itemModel(k){
  if(CARITEM[k])return mesh(CARITEM[k]());if(MORE_MODELS[k])return mesh(MORE_MODELS[k](new Build()));
  const d=ITEMS[k]||{};if(d.w)return weaponModel(d.w);if(d.mod){const g=partModel(MODN.indexOf(k));g.scale.setScalar(1.6);return g}const b=new Build(),can=(x,y,z,c,c2)=>{b.cyl(x,y,z,.055,.055,.16,c,10);b.cyl(x,y,z,.0565,.0565,.075,c2,10);for(const s of[-1,1])b.cyl(x,y+s*.08,z,.058,.058,.012,'#a9adab',10)},
    bottle=(c,w)=>{b.loft([[-.13,.05,.05,0],[-.115,.062,.062,0],[.05,.062,.062,0],[.105,.03,.03,0],[.13,.026,.026,0]],c,9);if(w)b.cyl(0,-.02,0,.064,.064,.08,w,9);b.cyl(0,.142,0,.03,.03,.035,'#34607c',8)};
  if(k==='band')b.box(0,0,0,.34,.2,.24,'#d8d2c2').box(0,.03,0,.35,.012,.25,'#b9b3a2').box(0,.105,0,.17,.02,.05,'#b8281f').box(0,.105,0,.05,.02,.17,'#b8281f').box(0,.02,.13,.07,.05,.02,'#8d9092').box(0,.14,0,.12,.03,.03,'#4a4a46');
  else if(k==='pack'||d.cap){const c=k==='bag3'?'#4c5836':k==='bag2'?'#7a4a2c':'#5c6b34',z=k==='bag3'?1.15:1;b.loft([[-.2*z,.16,.1,0],[-.16*z,.19,.13,0],[.1*z,.18,.13,0],[.2*z,.12,.08,0]],c,10,ID,.6);b.loft([[.1*z,.185,.135,.005],[.19*z,.15,.11,.005],[.22*z,.07,.05,0]],shade(c,.75),10,ID,.6);b.bev(0,-.06,.14,.22,.17,.07,shade(c,1.15));for(const s of[-1,1]){b.bev(s*.19,-.07,0,.07,.17,.13,shade(c,.85));b.box(s*.07,.04,.142,.025,.3,.012,'#2f2b20')}b.cyl(0,.27*z,0,.06,.06,.4,'#8b7a4e',9,1,0,Math.PI/2)}
  else if(k==='arrow'){for(let i=0;i<4;i++){const x=(i-1.5)*.03;b.cyl(x,i%2*.02,0,.006,.006,.62,'#a98b5c',5,1,Math.PI/2).cyl(x,i%2*.02,.33,0,.014,.05,'#8d9698',5,1,Math.PI/2).box(x,i%2*.02,-.27,.003,.045,.08,'#b8352a').box(x,i%2*.02,-.27,.045,.003,.08,'#b8352a')}}
  else if(k==='case')b.box(0,0,0,.44,.3,.14,'#b8862b').box(0,0,0,.45,.03,.15,'#5f4618').box(0,.17,0,.14,.03,.03,'#26282a').box(0,.06,.072,.16,.1,.006,'#e9e2cf').box(0,.06,.077,.1,.03,.004,'#b8281f');
  else if(d.am){const c=['','#6d6a36','#8f3527','#4b5636','','','','','#7a5230'][d.am];b.box(0,0,0,.32,.18,.2,c).box(0,.095,0,.335,.03,.215,shade(c,.7)).box(0,.02,.105,.12,.05,.01,'#d2c69a').box(0,.13,0,.14,.025,.025,'#2a2b27');for(const s of[-1,1])b.box(s*.12,.05,.107,.03,.07,.012,'#2a2b27')}
  else if(k==='beans'||k==='beansh')can(0,0,0,'#7e3b28','#c79a4a');else if(k==='soup'||k==='souph')can(0,0,0,'#8c2a22','#d8d0ba');else if(k==='peach')can(0,0,0,'#c7862f','#5f7a43');
  else if(k==='soda'){b.cyl(0,0,0,.045,.045,.17,'#2f5f7a',10);b.cyl(0,0,0,.0465,.0465,.05,'#d8d0ba',10);b.cyl(0,.09,0,.036,.044,.016,'#b9bdbb',10)}
  else if(k==='crack')b.box(0,0,0,.2,.26,.09,'#a8552c').box(0,.03,.047,.15,.1,.006,'#e0d2a4').box(0,-.07,.047,.15,.03,.006,'#5c2c18');
  else if(k==='bar')b.box(0,0,0,.24,.035,.09,'#5a3220').box(0,0,0,.14,.04,.094,'#b9982f');
  else if(k==='scrap'){b.box(0,0,0,.3,.03,.2,'#7d8486',.3,.1,0).box(.04,.05,-.02,.24,.025,.12,'#8a5a3a',-.5,0,.2).cyl(-.06,.07,.03,.03,.03,.28,'#5d6467',8,1,Math.PI/2,0,.9).cyl(.1,.08,.06,.055,.055,.03,'#9aa0a0',6)}
  else if(k==='cloth'){for(let i=0;i<3;i++)b.bev(0,-.03+i*.055,0,.3-i*.02,.055,.22,['#8a8f86','#a3967a','#6f7f8a'][i],i*.12);b.box(0,.02,0,.04,.19,.24,'#b9b3a2')}
  else if(k==='spikes'){const m=spikeModel();m.scale.setScalar(.45);return m}
  else if(k==='wood')for(const[x,y,q]of[[-.07,0,.05],[.07,.0,-.06],[0,.11,.03]]){b.cyl(x,y,0,.055,.062,.55,'#6a4c33',8,1,Math.PI/2,0,q);b.cyl(x,y,0,.045,.045,.556,'#b58d5c',8,1,Math.PI/2,0,q)}
  else bottle(k==='dirty'?'#7d7446':k==='empty'?'#b7c4c4':'#6fa3b8',k==='empty'?null:'#d9dcd2');
  if(k==='beansh'||k==='souph')for(let i=0;i<3;i++)b.box((i-1)*.035,.15+i%2*.03,0,.012,.09,.012,'#e8e2d4',0,0,.3*(i-1));
  return mesh(b)}
// campfire: stones, logs and flames that flicker
let flameM=null;
function fireModel(){const b=new Build(),g=new THREE.Group();for(let i=0;i<9;i++){const a=i/9*6.283;b.bev(Math.sin(a)*.42,.06,Math.cos(a)*.42,.2,.17,.16,shade('#77756c',.8+hash(i,4)*.35),a)}
  for(let i=0;i<5;i++){const a=i/5*6.283+.3;b.cyl(Math.sin(a)*.15,.15,Math.cos(a)*.15,.045,.055,.5,i%2?'#3b2a1e':'#5a3f29',7,1,1.05,0,a)}b.cyl(0,.03,0,.36,.36,.03,'#1c1a18',10);g.add(mesh(b));
  flameM??=['#e2590f','#f58a12','#ffc62e'].map(c=>new THREE.MeshBasicMaterial({color:new THREE.Color(c).convertSRGBToLinear(),fog:false}));g.fl=flameM.map((m,i)=>{const f=new THREE.Mesh(new THREE.ConeGeometry([.23,.14,.07][i],[.42,.58,.7][i],6).translate(0,[.21,.29,.35][i],0),m);f.position.y=.1;g.add(f);return f});return g}

// ---- posing ----
const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_c=new THREE.Vector3(),_d=new THREE.Vector3(),DOWN=new THREE.Vector3(0,-1,0),_q1=new THREE.Quaternion(),_q2=new THREE.Quaternion();
function reach(m,S,target,px,py,pz){                // bend the arm so the wrist lands on target (chest space)
  const s=m[S].position;_a.copy(target).sub(s);let d=_a.length();const mx=UPA+LOA-.004;if(d>mx){_a.multiplyScalar(mx/d);d=mx}d=Math.max(d,.12);
  const c=(UPA*UPA+d*d-LOA*LOA)/(2*UPA*d),A=Math.acos(clamp(c,-1,1));_b.copy(_a).normalize();_c.set(px,py,pz);_c.addScaledVector(_b,-_c.dot(_b)).normalize();
  _d.copy(_b).multiplyScalar(Math.cos(A)*UPA).addScaledVector(_c,Math.sin(A)*UPA);_q1.setFromUnitVectors(DOWN,_c.copy(_d).normalize());m[S].quaternion.copy(_q1);
  _c.copy(_a).sub(_d).normalize();_q2.setFromUnitVectors(DOWN,_c);m[S+'e'].quaternion.copy(_q1.invert()).multiply(_q2)}
const quat=(x,y,z)=>new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...x),new THREE.Vector3(...y),new THREE.Vector3(...z)));
// how each hand sits on a gun (right: round the grip, left: under the fore-end or round the other hand) and where the palm is
const HOLD={R:quat([0,-1,0],[0,0,-1],[1,0,0]).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0,0,-.25))),L:quat([0,0,1],[.94,-.34,0],[.34,.94,0]),LP:quat([0,1,0],[.3,0,-.954],[-.954,0,-.3])},PALM=new THREE.Vector3(0,-.066,.03);
function grip(m,S,w,pt,q,px,py,pz){             // put the palm on a point of the weapon and close the hand round it
  const Q=_q3.copy(w.quaternion).multiply(q);_gp.fromArray(pt).applyMatrix4(w.matrix).sub(_gf.copy(PALM).applyQuaternion(Q));reach(m,S,_gp,px,py,pz);
  _q1.copy(m[S].quaternion).multiply(m[S+'e'].quaternion).invert();m[S+'h'].quaternion.copy(_q1.multiply(Q))}
const _q3=new THREE.Quaternion(),_gp=new THREE.Vector3(),_gf=new THREE.Vector3();
function walk(m,v,dt,limp=0){                       // legs, hips and loose arm swing
  const run=clamp((v-4.3)/2,0,1),k=Math.min(1,v/3.4);m.ph+=dt*(v<.1?0:3+v*1.35);const s=Math.sin(m.ph),c=Math.cos(m.ph),A=k*(.5+run*.35);
  m.hips.position.y=.95-k*(.02+run*.03)+Math.abs(c)*k*(.025+run*.03);m.hips.rotation.set(run*.12*k,s*.1*k,0);
  m.LR.rotation.set(-s*A-.04-run*.15*k,0,.015);m.LL.rotation.set(s*A*(1-limp)-.04-run*.15*k,0,-.015);
  const bend=p=>.07+k*(.18+Math.max(0,p)*(.75+run*.75));m.LRk.rotation.set(bend(c),0,0);m.LLk.rotation.set(bend(-c)*(1-limp*.6),0,0);
  m.up.rotation.set(run*.16*k+.02,-s*.14*k,0);m.head.rotation.set(-run*.16*k,s*.08*k,0);
  m.R.rotation.set(s*A*.85+.1,0,-.17);m.L.rotation.set(-s*A*.85+.04,0,.15);m.Re.rotation.set(-.36-k*.25-run*.75,0,.1);m.Le.rotation.set(-.28-k*.3-run*.75,0,-.1);if(v<.1){m.hips.rotation.z=.025;m.up.rotation.set(.05,.05,-.045);m.head.rotation.set(-.03,-.08,.02);m.LL.rotation.set(-.12,.2,.07);m.LLk.rotation.x=.16;m.LR.rotation.set(-.02,-.12,-.055);m.LRk.rotation.x=.03}m.Rh.rotation.set(-.12,1.25,.08,'YXZ');m.Lh.rotation.set(-.12,-1.25,-.08,'YXZ')}

// ---- ragdoll: 15 points joined by sticks, which then steer the bones ----
const RP=[['hips',0],['head',0],['head',.21],['R',0],['Re',0],['Rh',-.06],['LR',0],['LRk',0],['LRk',-.43],['L',0],['Le',0],['Lh',-.06],['LL',0],['LLk',0],['LLk',-.43]];
const RR=[.12,.1,.11,.09,.055,.05,.1,.065,.06,.09,.055,.05,.1,.065,.06];
const STICK=[[0,1],[0,3],[0,9],[1,3],[1,9],[3,9],[0,6],[0,12],[6,12],[3,6],[9,12],[3,12],[9,6],[1,6],[1,12],[1,2],[3,4],[4,5],[9,10],[10,11],[6,7],[7,8],[12,13],[13,14]];
const LIMIT=[[2,3,.21],[2,9,.21],[2,0,.62],[3,5,.24],[9,11,.24],[6,8,.42],[12,14,.42],[7,13,.13],[8,14,.14],[4,0,.2],[10,0,.2],[5,0,.17],[11,0,.17]];
const _m=new THREE.Matrix4(),_x=new THREE.Vector3(),_y=new THREE.Vector3(),_z=new THREE.Vector3(),_w=new THREE.Vector3();
const QH=new THREE.Quaternion(),QU=new THREE.Quaternion(),QT=new THREE.Quaternion(),QL=new THREE.Quaternion();
const floorAt=(x,z)=>{const g=height(x,z);for(const o of grid[gi(z)*GN+gi(x)])if(!o.r&&o.y0>=3&&x>o.x0&&x<o.x1&&z>o.z0&&z<o.z1)return g+.13;return g+(roadD(x,z)<4.1||(Math.max(Math.abs(x),Math.abs(z))>OLD-15&&onRoad(x,z)===2)?.05:roadD(x,z)<6.1&&Math.max(Math.abs(x),Math.abs(z))<75?.14:0)};
class Ragdoll{
  constructor(m,vx,vz,head,hit=1){
    this.m=m;m.g.updateMatrixWorld(true);this.s=m.g.scale.x;this.t=0;this.acc=0;this.still=0;this.sleep=false;
    this.p=RP.map(([n,o])=>{const v=new THREE.Vector3(0,o,0).applyMatrix4(m[n].matrixWorld);v.o=v.clone();return v});
    this.len=STICK.map(([a,b])=>this.p[a].distanceTo(this.p[b]));const sp=Math.hypot(vx,vz)||.01,h=1/60,tw=(Math.random()-.5)*2.2,nx=-vz/sp,nz=vx/sp;
    this.p.forEach((p,i)=>{const up=(p.y-this.p[0].y)*1.1,k=i===2&&head?2.1:i===1||i===2?1.25:[3,9].includes(i)?1.15:i===0?.75:[8,14].includes(i)?.1:.6,sd=i>=9?1:i>=3?-1:0;
      p.o.x-=(vx*k+nx*tw*sd*.6+(Math.random()-.5)*.7)*h;p.o.z-=(vz*k+nz*tw*sd*.6+(Math.random()-.5)*.7)*h;p.o.y-=((head?.8:.35)*hit+up*.3+(Math.random()-.5)*.5)*h})}
  kick(x,y,z,f){let b=null,bd=.5;for(const p of this.p){const d=Math.hypot(p.x-x,p.y-y,p.z-z);if(d<bd){bd=d;b=p}}if(b){b.o.x-=f.x/60;b.o.y-=f.y/60;b.o.z-=f.z/60;this.sleep=false;this.still=0;this.t=Math.min(this.t,5)}}
  step(){const P=this.p,q={x:0,z:0};let mv=0;
    for(let i=0;i<15;i++){const p=P[i],o=p.o,vx=(p.x-o.x)*.992,vy=(p.y-o.y)*.996,vz=(p.z-o.z)*.992;o.copy(p);p.x+=clamp(vx,-.3,.3);p.y+=clamp(vy,-.3,.3)-9.8/3600;p.z+=clamp(vz,-.3,.3)}
    for(let it=0;it<9;it++){
      for(let k=0;k<STICK.length;k++){const a=P[STICK[k][0]],b=P[STICK[k][1]],dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,d=Math.hypot(dx,dy,dz)||1e-4,f=(d-this.len[k])/d*.5;a.x+=dx*f;a.y+=dy*f;a.z+=dz*f;b.x-=dx*f;b.y-=dy*f;b.z-=dz*f}
      for(const[i,j,l0]of LIMIT){const a=P[i],b=P[j],l=l0*this.s,dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,d=Math.hypot(dx,dy,dz)||1e-4;if(d<l){const f=(d-l)/d*.35;a.x+=dx*f;a.y+=dy*f;a.z+=dz*f;b.x-=dx*f;b.y-=dy*f;b.z-=dz*f}}
      // knees and elbows only bend the right way
      _x.copy(P[12]).sub(P[6]);_y.copy(P[1]).sub(P[0]);_z.crossVectors(_x,_y).normalize();
      for(const[h,k,f,s]of[[6,7,8,1],[12,13,14,1],[3,4,5,-1],[9,10,11,-1]]){const A=P[h],K=P[k],B=P[f],d=((K.x-(A.x+B.x)/2)*_z.x+(K.y-(A.y+B.y)/2)*_z.y+(K.z-(A.z+B.z)/2)*_z.z)*s;if(d<.015){const c=(.015-d)*.4*s;K.addScaledVector(_z,c);A.addScaledVector(_z,-c*.5);B.addScaledVector(_z,-c*.5)}}
      for(let i=0;i<15;i++){const p=P[i],r=RR[i]*this.s,g=(it===0?p.g=floorAt(p.x,p.z):p.g)+r;if(p.y<g){p.y=g;const fr=.32;p.o.x+=(p.x-p.o.x)*fr;p.o.z+=(p.z-p.o.z)*fr}}}
    for(let i=0;i<15;i++){const p=P[i];q.x=p.x;q.z=p.z;push(q,RR[i],p.y-.5);if(q.x!==p.x||q.z!==p.z){p.x=q.x;p.z=q.z;p.o.x+=(p.x-p.o.x)*.5;p.o.z+=(p.z-p.o.z)*.5}mv=Math.max(mv,Math.abs(p.x-p.o.x)+Math.abs(p.y-p.o.y)+Math.abs(p.z-p.o.z))}
    this.still=mv<.004?this.still+1/60:0;this.t+=1/60;if(this.still>.4||this.t>7)this.sleep=true}
  frame(q,y,x){_y.copy(y).normalize();_x.copy(x).addScaledVector(_y,-x.dot(_y)).normalize();_z.crossVectors(_x,_y);return q.setFromRotationMatrix(_m.makeBasis(_x,_y,_z))}
  update(dt){
    if(this.sleep)return;this.acc=Math.min(this.acc+dt,.12);while(this.acc>=1/60){this.step();this.acc-=1/60}
    const P=this.p,m=this.m,V=(a,b,t)=>t.copy(P[b]).sub(P[a]);m.g.position.set(0,0,0);m.g.rotation.set(0,0,0);
    const x=new THREE.Vector3(),y=new THREE.Vector3(),hx=V(6,12,new THREE.Vector3());_w.copy(P[6]).add(P[12]).multiplyScalar(.5);y.copy(P[1]).sub(_w);this.frame(QH,y,hx);m.hips.position.copy(P[0]).divideScalar(this.s);m.hips.quaternion.copy(QH);
    V(3,9,x);y.copy(P[1]).sub(P[0]);this.frame(QU,y,x);const inv=(b,Q,par)=>b.quaternion.copy(QT.copy(par).invert()).multiply(Q);inv(m.up,QU,QH);
    this.frame(QL,V(1,2,y),x);inv(m.head,QL,QU);
    for(const[A,B,a,k,c,par,h]of[['R','Re',3,4,5,QU,x],['L','Le',9,10,11,QU,x],['LR','LRk',6,7,8,QH,hx],['LL','LLk',12,13,14,QH,hx]]){const q1=new THREE.Quaternion(),q2=new THREE.Quaternion();this.frame(q1,V(k,a,y),h);inv(m[A],q1,par);this.frame(q2,V(c,k,y),h);inv(m[B],q2,q1)}
    m.skin.geometry.boundingSphere;m.skin.frustumCulled=false}
}

// what makes a house a home: storage chest, tools on the table, a lamp, and spikes for outside
function spikeModel(){const b=new Build();for(const s of[-1,1])b.cyl(0,.14,s*.3,.05,.05,1.7,'#5d4630',7,1,0,Math.PI/2);for(let i=0;i<7;i++)for(const s of[-1,1]){const x=(i-3)*.25,l=.62+hash(i,s+9)*.16,t=s*(.62+hash(i,s)*.12);b.cyl(x+s*.05,.16+Math.cos(t)*l*.42,Math.sin(t)*l*.42-s*.02,.0,.045,l,i%2?'#8c6c48':'#75593b',6,1,t,0,0)}b.box(0,.04,0,1.5,.05,.12,'#4d3a28');return mesh(b)}
function chestModel(){const b=new Build(),W='#6f5234',D='#3d4347';b.box(0,.3,0,1.05,.52,.6,W);for(const y of[.14,.31,.48])b.box(0,y,.305,1.03,.012,.01,'#4a3522');b.bev(0,.62,0,1.1,.16,.64,'#7d5e3d');for(const s of[-1,1]){b.box(s*.36,.33,0,.07,.6,.63,D);b.box(s*.36,.66,0,.075,.1,.66,D);b.box(s*.54,.36,0,.03,.05,.2,'#8f8a78')}b.box(0,.53,.325,.12,.15,.03,'#a3925a');b.box(0,.02,0,1,.05,.5,'#4a3522');return mesh(b)}
function toolModel(){const b=new Build(),M='#6d7478';b.box(-.38,.07,-.3,.14,.13,.2,'#44606e').box(-.38,.16,-.3,.22,.07,.24,'#44606e').cyl(-.38,.14,-.08,.015,.015,.26,M,6,1,Math.PI/2);b.cyl(.1,.03,.12,.018,.022,.36,'#8a5b36',7,1,Math.PI/2,0,.9).box(.24,.035,.02,.06,.05,.16,'#4b5155',-.67);b.box(-.05,.02,-.12,.42,.012,.09,M,.3).box(.2,.03,-.2,.13,.05,.045,'#8a5b36',.3);b.box(.36,.06,.32,.2,.12,.16,'#8f3527').box(.36,.13,.32,.12,.02,.03,'#2a2b27');b.box(-.2,.015,.34,.5,.02,.14,'#a57b4c',.1);return mesh(b)}
function lampModel(){const b=new Build(),g=new THREE.Group();b.cyl(0,.3,0,.008,.008,.5,'#26282a',5).cyl(0,.05,0,.07,.13,.06,'#3c4a42',9).cyl(0,-.19,0,.11,.11,.04,'#3c4a42',9);for(let i=0;i<4;i++)b.cyl(Math.sin(i*1.57)*.1,-.07,Math.cos(i*1.57)*.1,.007,.007,.22,'#3c4a42',4);g.add(mesh(b,false));g.glow=new THREE.Mesh(new THREE.CylinderGeometry(.065,.08,.19,9),new THREE.MeshBasicMaterial({color:new THREE.Color('#ffd58a').convertSRGBToLinear()}));g.glow.position.y=-.08;g.add(g.glow);return g}

// radio on the wall, job beacon, supply crate with parachute, and the plane that brings it
function radioModel(){const b=new Build();b.box(0,0,0,.5,.34,.16,'#4b5636').box(0,0,.082,.46,.3,.012,'#39422b').box(-.12,.04,.092,.18,.14,.01,'#1c1f1a');for(let i=0;i<4;i++)b.box(-.12,-.01+i*.032,.098,.16,.008,.006,'#6b7360');b.cyl(.1,.06,.1,.035,.035,.03,'#b9b3a0',10,1,Math.PI/2).cyl(.19,.06,.1,.022,.022,.03,'#b9b3a0',8,1,Math.PI/2).box(.14,-.07,.095,.14,.05,.01,'#c98a2e').cyl(.2,.42,0,.005,.007,.55,'#8d9092',5).box(-.21,-.25,.05,.05,.18,.05,'#22251f').cyl(-.21,-.13,.03,.006,.006,.1,'#22251f',5);return mesh(b)}
function beaconModel(){const b=new Build(),g=new THREE.Group();b.box(0,.25,0,.6,.5,.45,'#4b5636').box(0,.25,.23,.4,.25,.02,'#1c1f1a').cyl(0,1.3,0,.018,.025,1.7,'#7d8486',6);for(const s of[-1,1])b.box(s*.18,1.75,0,.3,.02,.02,'#7d8486').box(s*.24,.02,0,.1,.05,.6,'#2c3022');g.add(mesh(b));g.lamp=new THREE.Mesh(new THREE.IcosahedronGeometry(.07,0),new THREE.MeshBasicMaterial({color:'#ff2a14',fog:false}));g.lamp.position.y=2.18;g.add(g.lamp);return g}
function supplyModel(){const b=new Build(),g=new THREE.Group(),c=new Build();b.box(0,.45,0,1.2,.9,.9,'#5b6639');for(const x of[-.5,0,.5])b.box(x,.45,0,.09,.94,.94,'#3c4427');b.box(0,.45,.46,.34,.3,.02,'#e4ddca').box(0,.45,.473,.22,.07,.01,'#b8281f').box(0,.45,.473,.07,.22,.01,'#b8281f').box(0,.03,0,1.3,.07,1,'#6b5233');g.add(mesh(b));
  c.loft([[3.2,1.9,1.9,0],[3.8,1.75,1.75,0],[4.4,1.2,1.2,0],[4.75,.4,.4,0]],(r,i)=>i%2?'#c9c2ab':'#b5502f',12,ID,1,false);for(const[x,z]of[[1,1],[1,-1],[-1,1],[-1,-1]]){const X=x*.95,Z=z*.95,l=Math.hypot(X*1.35-x*.5,2.3,Z*1.35-z*.4);c.cyl((X*1.35+x*.5)/2,2.05,(Z*1.35+z*.4)/2,.012,.012,l,'#d9d4c4',4,1,Math.atan2(Z*1.35-z*.4,2.3),-Math.atan2(X*1.35-x*.5,2.3))}g.chute=mesh(c);g.add(g.chute);return g}
function planeModel(){const b=new Build();b.loft([[-7,.25,.3,.5],[-4,.7,.8,.2],[2,1,1.05,0],[5,.9,.9,-.1],[6.6,.3,.35,-.2]],(r,i)=>i%3?'#59624c':'#4c5441',10,mat4(0,0,0,1,1,1,0,Math.PI/2));b.box(0,.8,1.2,17,.18,2.1,'#59624c').box(0,.5,-6.3,6,.12,1.2,'#4c5441').box(0,1.5,-6.4,.14,2,1.3,'#59624c');for(const s of[-1,1]){b.cyl(s*3.6,.5,2.2,.42,.36,2,'#3c4434',9,1,Math.PI/2);b.cyl(s*3.6,.5,3.3,1.25,1.25,.03,'#23262a',12,1,Math.PI/2)}const m=mesh(b,false);m.receiveShadow=false;return m}
