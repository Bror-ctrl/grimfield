// Characters and weapons, built from code. Models face +z; their right hand is on -x.
const PCOL=['#d8652f','#3f8fc4','#d9b13a','#7fae4b'];
let MAT;
const mesh=(b,sh=true)=>{const m=new THREE.Mesh(b.geo(),MAT);m.castShadow=sh;return m};
function human(o){
  const g=new THREE.Group(),up=new THREE.Group(),sk=o.skin,k=o.big||1;up.position.y=.88;
  const t=new Build();t.cyl(0,.3,0,.27*k,.2*k,.56,o.shirt,8,.62).cyl(0,.0,0,.2*k,.21*k,.14,o.pants,8,.68).cyl(0,.6,0,.09,.25*k,.1,o.shirt,8,.62);
  if(o.vest){t.cyl(0,.33,0,.285*k,.235*k,.42,o.vest,8,.7);for(const x of[-.12,.02,.13])t.box(x,.2,.2,.1,.13,.07,'#3a3f33')}
  if(o.pack){t.box(0,.34,-.27,.36,.46,.2,o.pack).box(0,.26,-.39,.26,.22,.08,'#4b4636').cyl(0,.62,-.27,.08,.08,.4,'#8a7a55',7,1,0,Math.PI/2)}
  if(o.zed)t.box(.09,.3,.165,.16,.2,.03,'#6d1a14').box(-.1,.12,.15,.1,.1,.03,'#6d1a14');
  up.add(mesh(t));
  const hd=new Build();hd.cyl(0,.03,0,.07,.08,.12,sk,7).cyl(0,.2,.01,.135,.115,.28,sk,8,1.05).box(0,.18,.15,.04,.06,.04,sk);
  for(const x of[-.055,.055])hd.box(x,.22,.138,.035,.03,.02,o.zed?'#e9e27a':'#22201c');
  if(o.zed)hd.box(0,.1,.135,.1,.04,.02,'#4b0f0c');
  if(o.hat)hd.cyl(0,.35,0,.11,.15,.09,o.hat,8,1.05).box(0,.315,.17,.2,.025,.16,o.hat);else if(o.hair)hd.cyl(0,.35,-.01,.1,.15,.1,o.hair,8,1.05).box(0,.23,-.13,.22,.24,.05,o.hair);
  const head=mesh(hd);head.position.y=.64;up.add(head);
  const limb=(l,r,c1,c2,end)=>{const b=new Build();b.cyl(0,-l*.25,0,r*1.15,r,l*.52,c1,7).cyl(0,-l*.7,0,r*.98,r*.78,l*.46,c2,7);end(b);return mesh(b)};
  const arm=s=>{const a=limb(.6*(o.big?1.1:1),.075*k,o.shirt,o.sleeve||sk,b=>b.box(0,-.63,.01,.09,.13,.1,o.glove||sk));a.position.set(s*.31*k,.54,0);up.add(a);return a};
  const leg=s=>{const a=limb(.86,.105*k,o.pants,o.pants,b=>b.box(0,-.83,.05,.14,.11,.29,o.boot||'#2e2822'));a.position.set(s*.115*k,.88,0);g.add(a);return a};
  const R=arm(-1),L=arm(1),LR=leg(-1),LL=leg(1);g.add(up);g.scale.setScalar(o.size||1);
  return{g,up,head,R,L,LR,LL,ph:Math.random()*6};
}
const ZLOOK=[{shirt:'#7a6a55',pants:'#46505a',hair:'#3b3128'},{shirt:'#8c4438',pants:'#3f4238',hair:'#5b4a34'},{shirt:'#55707a',pants:'#5a4a3c'},{shirt:'#c9c3ae',pants:'#39424d',hair:'#26221f'}];
function zombieModel(type,id){
  if(type===2)return human({zed:1,skin:'#7f8f6a',shirt:'#5b6148',pants:'#3b3d33',vest:'#454b3a',big:1.45,size:1.22,sleeve:'#7f8f6a'});
  if(type===1)return human({zed:1,skin:'#a3a98a',shirt:'#a3452f',pants:'#2f3338',hair:'#2a2420',size:.96});
  return human({zed:1,skin:id%2?'#8fa07a':'#9aa58c',...ZLOOK[id%4]});
}
const playerModel=c=>human({skin:'#d9a27c',shirt:PCOL[c],sleeve:PCOL[c],pants:'#4a5345',vest:'#4f573f',pack:'#6d6443',glove:'#37352e',hat:c%2?null:'#454d3a',hair:c%2?'#4a3323':null});
const WEP=[
  {n:'Axe',melee:1,d:38,rate:.6,range:2.3},
  {n:'Pistol',d:27,rate:.17,mag:12,re:1.3,am:'9 mm',sp:.012,kick:.012,snd:[900,.13,.5]},
  {n:'Shotgun',d:15,pel:8,rate:.8,mag:6,re:2.2,am:'shells',sp:.055,kick:.045,snd:[500,.3,.9]},
  {n:'Rifle',d:33,rate:.1,auto:1,mag:30,re:2,am:'5.56 mm',sp:.018,kick:.012,snd:[1300,.16,.65]}];
function weaponModel(w){const b=new Build(),M='#2f3336',W='#7a5334';
  if(w===0)b.box(0,0,.0,.05,.75,.05,W).box(0,.33,.08,.045,.17,.2,'#a7adb0').box(0,.33,.18,.03,.22,.04,'#d5d9da');
  if(w===1)b.box(0,.03,.1,.05,.07,.26,M).box(0,-.06,.02,.045,.15,.07,'#1f2224');
  if(w===2)b.cyl(0,.03,.35,.022,.022,.62,M,6,1,Math.PI/2).box(0,.0,.3,.055,.06,.26,W).box(0,.01,.05,.06,.1,.24,M).box(0,-.05,-.18,.05,.13,.28,W,0,-.15);
  if(w===3)b.box(0,.02,.12,.055,.1,.42,M).cyl(0,.03,.5,.016,.016,.4,M,6,1,Math.PI/2).box(0,.02,.38,.05,.07,.2,'#5a5d43').box(0,-.11,.13,.04,.2,.08,'#1f2224',0,.2).box(0,-.02,-.2,.045,.12,.26,'#5a5d43').box(0,.1,.1,.03,.05,.12,'#1f2224');
  return mesh(b)}
function itemModel(k){
  if(k.w)return weaponModel(k.w);const b=new Build();
  if(k.band)b.box(0,0,0,.36,.2,.26,'#e8e4d8').box(0,.105,0,.2,.02,.06,'#c5332a').box(0,.105,0,.06,.02,.2,'#c5332a');
  else if(k.bag)b.ball(0,.05,0,.32,'#6d6443',.8,.8).box(0,.2,.2,.2,.14,.12,'#4b4636');
  else b.box(0,0,0,.34,.2,.22,['','#8a7a3a','#a8402f','#556038'][k.a]).box(0,.1,0,.36,.04,.24,'#2f3330');
  return mesh(b)}
function pose(m,s,dt){                       // s: speed, aim pitch, weapon, state, swing 0..1
  m.ph+=dt*Math.min(12,s.v*2.3+.0);const w=Math.sin(m.ph),a=Math.min(1,s.v/4)*.75;
  m.LR.rotation.x=w*a;m.LL.rotation.x=-w*a;m.g.position.y+=Math.abs(Math.cos(m.ph))*.035*a;
  m.up.rotation.set(0,0,0);m.R.rotation.set(-w*a*.7,0,-.08);m.L.rotation.set(w*a*.7,0,.08);
}
