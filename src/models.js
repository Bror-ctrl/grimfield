// Characters and weapons, built from code. Models face +z; their right hand is on -x.
// Every character is one skinned mesh with 13 rigid bones, so a crowd stays cheap to draw.
const PCOL=['#d8652f','#3f8fc4','#d9b13a','#7fae4b'];
let MAT,CMAT,SMAT;
const mesh=(b,sh=true)=>{const m=new THREE.Mesh(b.geo(),CMAT);m.castShadow=sh;m.receiveShadow=true;return m};
const UPA=.285,LOA=.255,THI=.445;
const BONES=[['hips',-1,0,.95,0],['up',0,0,.03,0],['head',1,0,.51,.01],['R',1,-.2,.43,0],['Re',3,0,-UPA,0],['Rh',4,0,-LOA,0],['L',1,.2,.43,0],['Le',6,0,-UPA,0],['Lh',7,0,-LOA,0],['LR',0,-.1,-.02,0],['LRk',9,0,-THI,0],['LL',0,.1,-.02,0],['LLk',11,0,-THI,0]];
const BPOS=[];BONES.forEach(([,p,x,y,z])=>{const q=p<0?[0,0,0]:BPOS[p];BPOS.push([q[0]+x,q[1]+y,q[2]+z])});
const shade=(c,k)=>lin(c).multiplyScalar(k);
class Body extends Build{constructor(){super();this.sk=[]}on(n){const i=BONES.findIndex(b=>b[0]===n);this.bi=i;this.M=mat4(...BPOS[i]);return this}}

function buildBody(o){
  const b=new Body(),k=o.big||1,sk=o.skin,skD=shade(sk,.72),z=o.zed,sh=o.shirt,shD=shade(sh,.74),pa=o.pants,paD=shade(pa,.75),paL=shade(pa,1.2);
  // ---- head ----
  b.on('head');
  const hr=[[-.012,.036,.046,.03],[.022,.058,.07,.022],[.062,.073,.086,.012],[.105,.08,.093,.004],[.15,.084,.096,0],[.195,.085,.099,-.004],[.24,.073,.09,-.008],[.268,.042,.055,-.012],[.277,.012,.016,-.014]];
  b.loft(hr,(r,i)=>r<2&&(i===0||i===1||i===9)?shade(sk,.86):(i===2||i===8)&&r<4?shade(sk,.84):sk,10,ID,.86);
  b.loft([[-.09,.056,.058,-.005],[.03,.052,.056,-.002]],skD,8);
  b.add(tri([0,.168,.09, -.013,.112,.092, 0,.118,.124,  0,.168,.09, 0,.118,.124, .013,.112,.092,  -.013,.112,.092, .013,.112,.092, 0,.118,.124]),ID,shade(sk,1.06));      // nose
  for(const s of[-1,1]){
    b.box(s*.034,.152,.089,.04,.022,.016,shade(sk,.62));                                   // eye socket
    b.box(s*.034,.15,.0945,.03,.0145,.01,z?'#d9d69a':'#e9e4da');b.box(s*.032,.15,.0985,.012,.0135,.006,z?'#7b1c14':'#2b2119');
    b.box(s*.036,.171,.095,.044,.012,.018,z?shade(sk,.55):o.brow||'#33241a',0,.1,s*(z?.28:.2));   // angry brow
    b.box(s*.086,.142,-.002,.014,.05,.034,shade(sk,.9),s*.25);b.box(s*.058,.1,.07,.03,.018,.03,shade(sk,z?.6:.93),s*.6)}
  if(z){b.box(0,.066,.082,.062,.036,.03,'#2a0b09');for(let i=-2;i<=2;i++){b.box(i*.011,.079,.097,.008,.009,.006,'#d5cda5');b.box(i*.011,.055,.095,.008,.008,.006,'#c9bf92')}
    b.box(.052,.108,.072,.04,.045,.02,'#4d1310',.7);b.box(-.05,.2,.077,.045,.03,.02,'#4d1310',-.6)}
  else b.box(0,.073,.094,.046,.009,.012,'#7f4a3c');
  const shell=(g,y0,y1,col,skip=()=>false,n=10)=>b.loft(hr.map(r=>[r[0]+(r[0]>.2?g*.8:0),r[1]+g,r[2]+g,r[3]]),(r,i)=>hr[r][0]<y0-.001||hr[r+1][0]>y1+.001||skip(r,i)?null:typeof col==='function'?col(r,i):col,n,ID,.86,false);
  const front=(i,w)=>i<=w||i>=10-w;
  if(o.hair){const h=o.hair,c=(r,i)=>shade(h,.8+hash(r*3+i,7)*.5);shell(.012,.06,.3,c,(r,i)=>r<5&&front(i,r<4?3:2));if(o.long)b.loft([[-.02,.075,.03,-.075],[.12,.092,.05,-.05],[.2,.09,.05,-.04]],c,8);if(!z||o.long){b.box(.02,.262,.05,.13,.035,.08,shade(h,1.15),.2,.35);b.box(-.05,.255,.06,.06,.03,.06,shade(h,.95),-.4,.4)}}
  if(o.beard){shell(.014,-.02,.107,(r,i)=>shade(o.beard,.8+hash(r+i*2,3)*.5),(r,i)=>i>3&&i<7);b.loft([[-.045,.022,.022,.05],[0,.05,.052,.036]],shade(o.beard,.9),7);b.box(0,.09,.103,.056,.013,.016,o.beard)}
  if(o.mask){shell(.013,-.02,.107,(r,i)=>shade(o.mask,.85+hash(r,i)*.35));b.add(tri([0,.135,.108,-.034,.09,.1,0,.098,.142, 0,.135,.108,0,.098,.142,.034,.09,.1, -.034,.09,.1,.034,.09,.1,0,.098,.142]),ID,shade(o.mask,1.15));b.loft([[-.09,.07,.072,-.004],[.02,.066,.08,.008]],shade(o.mask,.8),9,ID,.9,false)}
  if(o.helmet){const c=(r,i)=>shade(o.helmet,.84+hash(r*5+i,2)*.32);b.loft([[.172,.108,.122,-.006],[.215,.106,.12,-.008],[.262,.09,.104,-.01],[.3,.058,.068,-.012],[.312,.016,.02,-.012]],c,10,ID,.9);b.loft([[.166,.12,.15,.004],[.182,.112,.13,-.002]],shade(o.helmet,.75),10,ID,.9);b.box(0,.235,.112,.045,.04,.02,shade(o.helmet,.6));for(const s of[-1,1])b.box(s*.096,.09,.01,.008,.17,.016,'#3a3428',0,0,s*-.12)}
  if(o.cap){const c=(r,i)=>shade(o.cap,.85+hash(r*5+i,4)*.3);b.loft([[.182,.097,.11,-.006],[.235,.095,.106,-.008],[.28,.07,.08,-.01],[.292,.02,.02,-.01]],c,10,ID,.9);b.add(tri([-.075,.19,.095,.075,.19,.095,.055,.178,.185,-.075,.19,.095,.055,.178,.185,-.055,.178,.185]),ID,shade(o.cap,.7));b.box(0,.184,.14,.12,.008,.08,shade(o.cap,.75),0,.12)}
  if(o.beanie){b.loft([[.178,.1,.112,-.006],[.212,.102,.114,-.006]],shade(o.beanie,.75),10,ID,.9);b.loft([[.21,.097,.109,-.008],[.265,.084,.094,-.012],[.305,.045,.05,-.016],[.315,.01,.01,-.016]],(r,i)=>shade(o.beanie,.9+i%2*.2),10,ID,.9)}
  if(o.glasses)for(const s of[-1,1]){for(const[x,y,w,h]of[[0,.017,.048,.006],[0,-.015,.048,.006],[-.023,0,.006,.036],[.023,0,.006,.036]])b.box(s*.036+x,.152+y,.106,w,h,.008,'#17181a');b.box(s*.036,.152,.104,.042,.028,.002,'#8fa9b5');b.box(s*.082,.158,.05,.005,.008,.11,'#17181a')}
  if(o.goggles){b.loft([[.128,.1,.112,.0],[.178,.1,.114,0]],(r,i)=>front(i,2)?'#1d2a30':'#4a4234',10,ID,.8,false)}
  // ---- chest ----
  b.on('up');const w=k,tor=[[-.05,.135*w,.092*w,0],[.05,.128*w,.088*w,.002],[.15,.148*w,.1*w,.004],[.27,.176*w,.116*w,.004],[.37,.178*w,.108*w,-.002],[.44,.13*w,.086*w,-.008],[.485,.068*w,.066,-.006]];
  b.loft(tor,(r,i)=>shade(sh,.86+hash(r*7+i,o.seed||1)*.26),10,ID,.78);
  b.loft([[.45,.085,.08,-.004],[.51,.07,.074,.004]],shade(sh,.68),9,ID,.9,false);                                // collar
  if(o.vest){const v=o.vest,g=.022;b.loft(tor.slice(1,6).map(r=>[r[0]+(r[0]>.4?-.01:0),r[1]+g,r[2]+g+.006,r[3]]),(r,i)=>r>2&&(i===2||i===3||i===7||i===8)?null:shade(v,(i===0?.7:.88)+hash(r*3+i,5)*.24),10,ID,.7,false);
    for(const s of[-1,1]){b.loft([[-.03,.05*w,.09,0],[.012,.062*w,.1,0],[.03,.045*w,.08,0]],shade(o.pad||v,1.05),8,mat4(s*.135*w,.43,-.004,1,1,1,0,0,s*-.38),.6);
      for(const[x,y,W,H]of[[.055,.09,.085,.1],[.13,.1,.06,.085],[.085,.26,.095,.085]]){b.box(s*x*w,y,.128*w,W,H,.045,shade(v,.95+y*.4),s*.18);b.box(s*x*w,y+H*.32,.153*w,W*1.05,H*.34,.012,shade(v,.72),s*.18);b.box(s*x*w,y+H*.2,.161*w,.014,.02,.006,'#2a2a24',s*.18)}}
    b.box(0,.2,.137*w,.016,.33,.012,'#25261f')}
  else if(!o.hood){b.box(0,.22,.118*w,.012,.36,.01,shade(sh,.55));for(let i=0;i<4;i++)b.box(0,.09+i*.09,.123*w,.013,.013,.006,'#d9d2bd')}
  if(o.hood)b.loft([[.4,.12,.05,-.09],[.47,.11,.06,-.085],[.55,.07,.04,-.09]],shade(sh,.82),8);
  if(o.strap)for(const s of[-1,1]){b.box(s*.1*w,.3,.137*w,.036,.26,.014,o.strap,0,-.1,s*.1);b.box(s*.098*w,.445,.03,.038,.014,.2,o.strap,0,-.2)}
  if(o.pack){const p=o.pack,pd=shade(p,.75),q=(r,i)=>shade(p,.86+hash(r+i*3,8)*.28);
    b.loft([[.0,.13,.06,-.2],[.03,.158,.085,-.205],[.2,.165,.095,-.21],[.36,.155,.085,-.205],[.42,.12,.06,-.19]],q,10,ID,.5);b.loft([[.36,.16,.092,-.206],[.425,.15,.08,-.2],[.455,.09,.05,-.19]],pd,10,ID,.5);
    b.loft([[.05,.105,.035,-.315],[.08,.115,.045,-.315],[.2,.11,.04,-.312],[.225,.09,.025,-.305]],q,8,ID,.5);b.box(0,.195,-.352,.2,.05,.012,pd);
    for(const s of[-1,1]){b.loft([[.03,.03,.05,-.2,s*.185],[.17,.034,.055,-.2,s*.185],[.19,.025,.04,-.2,s*.185]],pd,7,ID,.6);b.box(s*.07,.26,-.311,.022,.3,.01,'#2f2b20');b.box(s*.07,.3,-.32,.03,.024,.012,'#8d8a78')}
    b.cyl(0,.51,-.19,.062,.062,.36,o.roll||'#8b7a4e',9,1,0,Math.PI/2);for(const x of[-.11,.11])b.cyl(x,.51,-.19,.066,.066,.022,'#2f2b20',9,1,0,Math.PI/2);b.cyl(.187,.25,-.2,.026,.026,.17,'#48687a',8)}
  if(z){b.box(.07,.2,.108*w,.1,.12,.02,'#4d100d',.25);for(let i=0;i<3;i++)b.box(.07,.165+i*.036,.12*w,.085,.012,.012,'#cfc49b',.25,0,.12);b.box(-.09,.33,.1*w,.08,.07,.02,'#4a1411',-.3);b.box(-.02,.05,.092*w,.12,.09,.012,shade('#4a1411',.8))}
  // ---- hips ----
  b.on('hips');b.loft([[-.12,.105*w,.09*w,0],[-.05,.152*w,.108*w,0],[.04,.138*w,.096*w,0]],(r,i)=>shade(pa,.84+hash(r+i,9)*.24),10,ID,.8);
  b.loft([[-.005,.143*w,.103*w,0],[.034,.141*w,.101*w,0]],'#2e261c',10,ID,.8,false);b.box(0,.015,.103*w,.045,.036,.012,'#a59a72');
  if(o.gear){for(const[x,zz,r]of[[.13,.055,.7],[.145,-.03,1.57],[-.1,-.09,2.6],[.06,-.105,3.1]])b.box(x,-.012,zz,.07,.085,.045,shade(o.gear,.8+x),r);b.box(-.155,-.1,.0,.045,.17,.075,'#26241e');b.box(-.165,-.01,.01,.03,.06,.05,'#1b1c1e')}
  if(!o.vest)b.loft([[-.075,.147*w,.11*w,0],[.0,.146*w,.108*w,0]],(r,i)=>i%3?shD:null,10,ID,.8,false);                    // shirt hem
  // ---- arms ----
  for(const[S,s]of[['R',-1],['L',1]]){const bare=o.bare||(z&&s>0),sl=bare?sk:sh,a=k>1?1.35:1;
    b.on(S);b.loft([[.045,.03*a,.04*a,0,s*-.012],[.015,.062*a,.066*a,0],[-.09,.056*a,.06*a,0],[-.2,.047*a,.051*a,0],[-UPA-.012,.043*a,.045*a,0]].reverse(),(r,i)=>shade(o.bare?(r>1?sh:sk):sh,.84+hash(r*3+i,s+4)*.28),8,ID,.9);
    b.on(S+'e');b.loft([[-LOA,.03*a,.032*a,0],[-.14,.041*a,.043*a,.002],[-.03,.047*a,.049*a,0],[.02,.04*a,.042*a,0]],(r,i)=>shade(r===0&&!o.longs?sk:sl,.84+hash(r+i*2,s+8)*.28),8,ID,.9);
    if(!bare)b.loft([[o.longs?-LOA+.01:-.15,.05*a,.052*a,0],[o.longs?-LOA+.045:-.11,.052*a,.054*a,0]],shD,8);
    if(z&&s<0)b.box(.03,-.12,.03,.03,.09,.03,'#4a1310',.6);
    b.on(S+'h');const h=o.glove||sk,hd=shade(h,.76);b.loft([[-.085,.03,.02,.004],[-.045,.041,.024,.002],[.0,.03,.024,0],[.03,.034,.036,0]],(r,i)=>shade(h,.88+hash(r,i)*.2),8,ID,.7);
    for(let i=0;i<4;i++){b.box(-.031+i*.0205,-.1,.012,.0175,.048,.022,i%2?h:hd,0,.35);b.box(-.031+i*.0205,-.132,.03,.0165,.038,.02,hd,0,1)}b.box(s*-.044,-.05,.024,.018,.058,.02,h,0,.5,s*.4)}
  // ---- legs ----
  for(const[S,s]of[['LR',-1],['LL',1]]){const a=k>1?1.25:1.13;
    b.on(S);b.loft([[-THI-.01,.054*a,.058*a,.004],[-.3,.064*a,.07*a,.004],[-.12,.08*a,.088*a,0],[.02,.082*a,.09*a,0]],(r,i)=>shade(pa,.82+hash(r*3+i,s+2)*.3),9,ID,.88);
    if(o.gear){b.loft([[-.27,.076,.083,.004],[-.24,.077,.084,.003]],'#2e2a20',9,ID,.88,false);b.box(s*.082,-.2,.01,.03,.13,.1,paD)}
    b.on(S+'k');b.loft([[-.37,.045*a,.05*a,-.006],[-.2,.057*a,.066*a,-.012],[-.05,.056*a,.06*a,.0],[.025,.05*a,.054*a,.004]],(r,i)=>shade(pa,.82+hash(r+i*3,s+6)*.3),9,ID,.88);
    if(o.knee){b.loft([[-.075,.045,.02,.05],[-.02,.055,.026,.052],[.045,.042,.018,.048]],o.knee,8,ID,.6)}else if(z)b.box(0,-.03,.056,.06,.06,.014,s>0?'#4a1411':skD);
    const bt=o.boot||'#3a2d22';b.loft([[-.42,.05,.062,-.005],[-.3,.058,.064,-.008],[-.27,.062,.068,-.008]],(r,i)=>shade(bt,.85+hash(r,i)*.3),8,ID,.8);b.loft([[-.47,.05,.132,.045],[-.43,.052,.13,.043],[-.4,.045,.085,.02],[-.375,.04,.055,.0]],bt,10,ID,.62);b.loft([[-.49,.054,.14,.045],[-.465,.054,.138,.045]],'#1c1814',10,ID,.62);for(let i=0;i<3;i++)b.box(0,-.4+i*.035,.066-i*.012,.05,.008,.01,'#8d8068')}
  const g=b.geo();g.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.95,0),1.9);return g;
}
const bodyCache=new Map();
function human(o){
  const key=JSON.stringify(o);let geo=bodyCache.get(key);if(!geo)bodyCache.set(key,geo=buildBody(o));
  const bones=BONES.map(([n,,x,y,z])=>{const q=new THREE.Bone();q.name=n;q.position.set(x,y,z);return q}),g=new THREE.Group(),m={g,ph:Math.random()*6,hold:0};
  BONES.forEach(([n,p],i)=>{m[n]=bones[i];if(p>=0)bones[p].add(bones[i])});
  const s=new THREE.SkinnedMesh(geo,SMAT);s.add(bones[0]);s.bind(new THREE.Skeleton(bones));s.castShadow=s.receiveShadow=true;g.add(s);g.scale.setScalar(o.size||1);m.skin=s;return m;
}
const SK=['#8f9c78','#a2a487','#7f8c6c','#a39a80'];
const ZLOOK=[
  {shirt:'#8a8068',pants:'#3f4a56',hair:'#332a22',bare:1},{shirt:'#7c3a30',pants:'#4a4636',hair:'#594632',longs:1},{shirt:'#4e6671',pants:'#57493a',cap:'#5d3a2f',bare:1},{shirt:'#b9b29b',pants:'#2f3947',hair:'#26201c',long:1},
  {shirt:'#5d6748',pants:'#4a5038',vest:'#4b5338',helmet:'#5a6140',longs:1,knee:'#3b3f30'},{shirt:'#35465c',pants:'#262c36',vest:'#23272d',hair:'#2d241d'},{shirt:'#9c7a3c',pants:'#4b3f33',beard:'#4c3b2c',beanie:'#5b3431',longs:1},{shirt:'#7b8d96',pants:'#6c6f72',mask:'#b9c7c9',hair:'#3c2f26',bare:1}];
function zombieModel(type,id){
  if(type===2)return human({zed:1,skin:'#77865f',shirt:'#4d5442',pants:'#33352d',vest:'#343a30',pad:'#2b302a',helmet:id%2?'#3b423a':undefined,big:1.38,size:1.2,bare:1,boot:'#201d1a'});
  if(type===1)return human({zed:1,skin:SK[id%4],shirt:id%2?'#97402b':'#3d5a4c',pants:'#2c3036',hair:'#2a2420',hood:1,longs:1,size:.97});
  return human({zed:1,skin:SK[id%4],...ZLOOK[id%8]});
}
const PLOOK=[
  {skin:'#d6a27d',shirt:'#35332f',vest:'#6c7040',pad:'#c08d3a',helmet:'#b39b6b',mask:'#26262a',glasses:1,pack:'#5c6b34',pants:'#565b56',glove:'#c9ab84',knee:'#2e3030'},
  {skin:'#dcae8b',shirt:'#2f5f83',vest:'#4b4a3c',pad:'#3d4a52',beanie:'#27363f',beard:'#4a3021',hair:'#4a3021',pack:'#7a6a3f',pants:'#4f4a3d',glove:'#3a352c',knee:'#33322c'},
  {skin:'#a8734f',shirt:'#b98a2f',vest:'#4a4f3a',pad:'#5f653f',cap:'#5a4a30',goggles:1,pack:'#6e4b34',pants:'#3b4538',glove:'#2f2b26',knee:'#3a3a30'},
  {skin:'#e0b493',shirt:'#4f7136',vest:'#5e5138',pad:'#7a6a42',hair:'#3a2553',beard:'#33214a',pack:'#4d5b5c',pants:'#38404e',glove:'#d3b08f',knee:'#2c3038'}];
const playerModel=c=>human({...PLOOK[c],gear:'#5a5138',strap:'#3a3527',longs:1,boot:'#4a3625'});

const WEP=[
  {n:'Axe',melee:1,d:38,rate:.6,range:2.3},
  {n:'Pistol',d:27,rate:.17,mag:12,re:1.3,am:'9 mm',sp:.012,kick:.012,snd:[900,.13,.5]},
  {n:'Shotgun',d:15,pel:8,rate:.8,mag:6,re:2.2,am:'shells',sp:.055,kick:.045,snd:[500,.3,.9]},
  {n:'Rifle',d:33,rate:.1,auto:1,mag:30,re:2,am:'5.56 mm',sp:.018,kick:.012,snd:[1300,.16,.65]}];
// grip points (right hand, left hand) in the weapon's own space
const GRIP=[null,[[0,-.06,-.02],[.02,-.075,.0]],[[0,-.05,-.03],[0,-.03,.34]],[[0,-.07,-.05],[0,-.02,.33]]];
const wgeo={};
function weaponGeo(w){const b=new Build(),M='#33373a',M2='#23262a',ML='#6d7376',W='#8a532d',WD='#6b3e22';
  if(w===0){b.loft([[-.36,.018,.026,0],[-.3,.015,.022,0],[.1,.014,.02,0],[.4,.015,.022,0]],W,7).box(0,-.33,0,.034,.09,.05,'#2a2622');b.extr([[-.035,.28],[-.035,.4],[.03,.4],[.09,.415],[.15,.45],[.165,.33],[.15,.215],[.09,.265],[.03,.28]],.034,'#96281f',.026);b.extr([[.135,.44],[.175,.46],[.19,.33],[.175,.205],[.135,.23]],.012,'#c9ced0');b.extr([[-.035,.31],[-.035,.37],[-.13,.345]],.026,'#96281f')}
  if(w===1){b.box(0,.035,.07,.03,.038,.21,M).box(0,.056,.07,.022,.01,.21,ML).box(0,.012,.075,.026,.018,.17,M2).box(0,-.05,-.01,.028,.125,.05,'#2c2723',0,-.2).box(0,-.018,.055,.012,.008,.05,M2).box(0,-.0,.03,.008,.03,.008,M2).cyl(0,.036,.18,.009,.009,.03,'#111',7,1,Math.PI/2).box(0,.066,.155,.006,.012,.01,M2).box(0,.066,-.02,.018,.012,.01,M2)}
  if(w===2){b.cyl(0,.035,.42,.015,.015,.62,M,8,1,Math.PI/2).cyl(0,.002,.36,.014,.014,.48,M2,8,1,Math.PI/2).loft([[.24,.026,.024,0],[.4,.026,.024,0]],W,8,mat4(0,0,0,1,1,1,0,Math.PI/2)).box(0,.015,.05,.04,.075,.22,M).box(.021,.022,.06,.004,.03,.09,ML).extr([[-.06,.045],[-.06,-.03],[-.14,-.075],[-.36,-.12],[-.37,.02],[-.16,.035]],.036,W).box(0,-.05,-.365,.038,.145,.02,'#1d1b19').box(0,-.045,.0,.01,.008,.07,M2);for(let i=0;i<5;i++)b.cyl(.026,.03,-.02-i*.024,.009,.009,.045,'#b2332a',6)}
  if(w===3){b.box(0,.02,.05,.04,.065,.26,M).box(0,.06,.03,.034,.02,.22,M2).extr([[.19,-.005],[.19,.05],[.38,.045],[.38,.0]],.044,W).box(0,.067,.28,.03,.022,.18,WD).cyl(0,.028,.52,.0095,.0095,.32,M2,7,1,Math.PI/2).cyl(0,.028,.69,.014,.014,.05,M2,7,1,Math.PI/2).box(0,.06,.6,.008,.06,.014,M2).box(0,.085,.14,.02,.022,.03,M2)
    .extr([[-.075,-.01],[-.02,-.01],[-.045,-.12],[-.09,-.115]],.03,WD).extr([[.075,-.01],[.135,-.01],[.15,-.09],[.185,-.19],[.13,-.215],[.09,-.1]],.026,'#c2622c').box(0,-.03,.02,.008,.007,.07,M2).extr([[-.08,.045],[-.08,-.01],[-.32,-.085],[-.34,-.08],[-.34,.03]],.034,W).box(0,-.03,-.345,.036,.12,.014,M2).box(.024,.035,.1,.02,.008,.014,ML)}
  return b.geo()}
function weaponModel(w){const m=new THREE.Mesh(wgeo[w]??=weaponGeo(w),CMAT);m.castShadow=true;return m}
function itemModel(k){
  if(k.w)return weaponModel(k.w);const b=new Build();
  if(k.band)b.box(0,0,0,.34,.2,.24,'#d8d2c2').box(0,.03,0,.35,.012,.25,'#b9b3a2').box(0,.105,0,.17,.02,.05,'#b8281f').box(0,.105,0,.05,.02,.17,'#b8281f').box(0,.02,.13,.07,.05,.02,'#8d9092').box(0,.14,0,.12,.03,.03,'#4a4a46');
  else if(k.bag){b.loft([[-.12,.18,.12,0],[-.08,.21,.15,0],[.16,.19,.14,0],[.24,.1,.08,0]],'#5c6b34',10,ID,.6);b.box(0,.02,.16,.24,.16,.06,'#4a562c');b.cyl(0,.28,0,.06,.06,.4,'#8b7a4e',8,1,0,Math.PI/2)}
  else{const c=['','#6d6a36','#8f3527','#4b5636'][k.a];b.box(0,0,0,.32,.18,.2,c).box(0,.095,0,.335,.03,.215,shade(c,.7)).box(0,.02,.105,.12,.05,.01,'#d2c69a').box(0,.13,0,.14,.025,.025,'#2a2b27');for(const s of[-1,1])b.box(s*.12,.05,.107,.03,.07,.012,'#2a2b27')}
  return mesh(b)}

// ---- posing ----
const _a=new THREE.Vector3(),_b=new THREE.Vector3(),_c=new THREE.Vector3(),_d=new THREE.Vector3(),DOWN=new THREE.Vector3(0,-1,0),_q1=new THREE.Quaternion(),_q2=new THREE.Quaternion();
function reach(m,S,target,px,py,pz){                // bend the arm so the wrist lands on target (chest space)
  const s=m[S].position;_a.copy(target).sub(s);let d=_a.length();const mx=UPA+LOA-.004;if(d>mx){_a.multiplyScalar(mx/d);d=mx}d=Math.max(d,.12);
  const c=(UPA*UPA+d*d-LOA*LOA)/(2*UPA*d),A=Math.acos(clamp(c,-1,1));_b.copy(_a).normalize();_c.set(px,py,pz);_c.addScaledVector(_b,-_c.dot(_b)).normalize();
  _d.copy(_b).multiplyScalar(Math.cos(A)*UPA).addScaledVector(_c,Math.sin(A)*UPA);_q1.setFromUnitVectors(DOWN,_c.copy(_d).normalize());m[S].quaternion.copy(_q1);
  _c.copy(_a).sub(_d).normalize();_q2.setFromUnitVectors(DOWN,_c);m[S+'e'].quaternion.copy(_q1.invert()).multiply(_q2)}
function walk(m,v,dt,limp=0){                       // legs, hips and loose arm swing
  const run=clamp((v-4.3)/2,0,1),k=Math.min(1,v/3.4);m.ph+=dt*(v<.1?0:3+v*1.35);const s=Math.sin(m.ph),c=Math.cos(m.ph),A=k*(.5+run*.35);
  m.hips.position.y=.95-k*(.02+run*.03)+Math.abs(c)*k*(.025+run*.03);m.hips.rotation.set(run*.12*k,s*.1*k,0);
  m.LR.rotation.set(-s*A-.04-run*.15*k,0,.015);m.LL.rotation.set(s*A*(1-limp)-.04-run*.15*k,0,-.015);
  const bend=p=>.07+k*(.18+Math.max(0,p)*(.75+run*.75));m.LRk.rotation.set(bend(c),0,0);m.LLk.rotation.set(bend(-c)*(1-limp*.6),0,0);
  m.up.rotation.set(run*.16*k+.02,-s*.14*k,0);m.head.rotation.set(-run*.16*k,s*.08*k,0);
  m.R.rotation.set(s*A*.85,0,-.1);m.L.rotation.set(-s*A*.85,0,.1);m.Re.rotation.set(-.2-k*.35-run*.75,0,0);m.Le.rotation.set(-.2-k*.35-run*.75,0,0);m.Rh.rotation.set(0,0,0);m.Lh.rotation.set(0,0,0)}
