// ---------- your own survivor: how a chosen face, hair and clothes are built. The creator screen is in survivor.js ----------
// A look is a short list of numbers, so it is cheap to send to friends. No look (null) means the old look that goes with your player colour.
const SKINS=['#efc6a4','#dfae86','#c98f68','#b47a52','#8f5c3c','#6d442c','#4e3022'],HAIRC=['#16130f','#33241a','#5a3a22','#8a5a30','#b98b4e','#ddc07a','#9c3f22','#8d8b86','#d8d5cc','#3d3f8c'],
  EYEC=['#2b2119','#4a2f1a','#2f5d8a','#3f6b45','#6d7478'],CLOTHC=['#33322f','#8d8a80','#d6d0bf','#7a2f28','#b4562a','#a8893a','#4f6038','#2f5a55','#35537a','#4a3a5c','#86673a','#1d1f24'],
  PANTC=['#2c3036','#3d4a63','#6a7894','#565b56','#4d5236','#7a6a4a','#51402f','#8b8478'],BOOTC=['#1f1b17','#4a3625','#6b4a2c','#8a7a5c','#4a4d52','#5a2f24'],PACKC=['#56642f','#756539','#64442f','#4d5755','#7a2f28','#2f3947','#1f2224','#a8926a'];
// 'pack' is no longer a choice, but keeps its place because the order counts.
// [key, name, tab, choices] — the order is the order of the numbers in a look: add new ones last
const LOOKF=[['body','Build','Face',['Broad','Slim']],['skin','Skin','Face',SKINS],['face','Face','Face',['Oval','Square','Narrow','Round']],['eyes','Eyes','Face',EYEC],
  ['extra','Detail','Face',['None','Glasses','Sunglasses','Scar','Freckles','Bandana','Balaclava']],
  ['hair','Style','Hair',['Bald','Buzz cut','Short','Swept back','Messy','Long','Ponytail','Bun','Mohawk']],['hairc','Colour','Hair',HAIRC],['beard','Beard','Hair',['None','Stubble','Moustache','Goatee','Short beard','Full beard']],
  ['head','Hat','Clothes',['None','Cap','Beanie']],['headc','Hat colour','Clothes',CLOTHC],['top','Top','Clothes',['T-shirt','Shirt','Flannel','Hoodie','Field jacket']],['topc','Colour','Clothes',CLOTHC],
  ['pants','Trousers','Clothes',['Jeans','Cargo','With knee pads']],['pantc','Colour','Clothes',PANTC],['boots','Boots','Clothes',BOOTC],['gloves','Gloves','Clothes',['None','Leather','Black']],['pack','Backpack','Clothes',PACKC]];
const LI=Object.fromEntries(LOOKF.map((f,i)=>[f[0],i]));
const okLook=a=>Array.isArray(a)?LOOKF.map((f,i)=>clamp(Number(a[i])|0,0,f[3].length-1)):null;
function randomLook(){const r=n=>Math.random()*n|0,a=LOOKF.map(f=>r(f[3].length));a[LI.extra]=Math.random()<.6?0:a[LI.extra];if(a[LI.body]){a[LI.beard]=0;a[LI.hair]=[2,3,4,5,6,7][r(6)]}if(a[LI.hairc]===9&&Math.random()<.8)a[LI.hairc]=r(9);return a}
// a look, and what is worn on top of it, as the options the body is built from
// bare: a player, whose own clothes are things they wear. Otherwise the clothes of the look are simply on
function lookBody(a,w,bare){const v=k=>a[LI[k]],c=(k,L)=>L[v(k)],top=v('top'),ex=v('extra'),tc=c('topc',CLOTHC),hc=c('hairc',HAIRC);
  const o={skin:c('skin',SKINS),fem:v('body'),face:v('face'),eye:c('eyes',EYEC),hs:v('hair'),hairc:hc,brow:'#'+new THREE.Color(hc).multiplyScalar(v('hairc')===8?.55:.75).getHexString(),bs:v('beard'),ex,
    shirt:top===4?'#8f8a7a':tc,pants:c('pantc',PANTC),boot:c('boots',BOOTC),gear:'#5a5138',seed:11};
  if(top===0){o.bare=1;o.plain=1}else o.longs=1;if(top===2)o.plaid=v('topc')===0?'#6f6a60':'#2b2420';if(top===3){o.hood=1;o.plain=1}if(top===4)o.jacket=tc;
  if(v('pants')===1)o.cargo=1;if(v('pants')===2)o.knee='#2e3030';if(v('gloves'))o.glove=v('gloves')===1?'#7a5a38':'#26262a';
  if(v('head')===1)o.cap=c('headc',CLOTHC);if(v('head')===2)o.beanie=c('headc',CLOTHC);
  if(ex===1)o.glasses=1;if(ex===6)o.mask='#26262a';
  if(bare){for(const f of['cap','beanie','plaid','hood','jacket','cargo','knee','glove','glasses','mask'])delete o[f];if([1,2,5,6].includes(ex))o.ex=0;undress(o,w)}
  if(w?.h){delete o.cap;delete o.beanie}
  if(w?.e&&(ex===1||ex===2)){delete o.glasses;o.ex=0}
  if(w?.f){delete o.mask;if(ex>4)o.ex=0}
  const W=wearLook(w);delete W.hair;return{...o,...W}}              // your own hair stays under a hat or helmet
// hair, beard and face details, built on the head. Used by buildBody for survivors that were made in the creator
function creatorHead(b,o,{hr,shell,front,lock,covered,sk,sd}){
  const h=o.hairc,s=o.hs,B=o.hairc,tone=(c,q)=>(r,i)=>shade(c,.8+hash(r*3+i,q)*.4),mix=k=>'#'+new THREE.Color(sk).lerp(new THREE.Color(h),k).getHexString(),cap=(g,y0,c,low=3)=>shell(g,y0,covered?.19:.3,c,(r,i)=>r<7&&front(i,r<6?low:low-1));
  if(!o.mask){
    if(s===1||s===8)cap(.0025,.09,tone(mix(s===8?.35:.75),5));
    else if(s)cap(s===3?.008:.01,.045,tone(h,7));
    if(!covered){
      if(s===2)for(let i=0;i<9;i++){const a=(i-4)*.36,q=hash(i,sd);lock(Math.sin(a)*.05,.258,.028+Math.cos(a)*.028,.034+q*.012,.019,a,1.25+q*.2,shade(h,.85+q*.4))}
      if(s===3){for(let i=0;i<9;i++){const x=(i-4)*.019,q=hash(i,sd);lock(x,.243+(1-Math.abs(x)*9)*.018,.07-Math.abs(x)*.25,.1+q*.02,.018,x*2.5,-1.38,shade(h,.85+q*.4))}}
      if(s===4||s===5){for(let i=0;i<13;i++){const a=(i-6)*.3,q=hash(i,sd);if(s===5&&Math.abs(a)<.25)continue;lock(Math.sin(a)*.062,.236+Math.cos(a*1.2)*.012,.035+Math.cos(a)*.03-(i%2)*.035,.062+q*.03,.019,a*.9+(q-.5)*.5,(s===5?1.9:.75)+q*.5,shade(h,.85+q*.5))}}
      if(s===8)for(let i=0;i<9;i++){const t=i/8,A=lerp(.75,-2,t);lock(0,.165+Math.cos(A)*.1,Math.sin(A)*.095-.006,.075-Math.abs(t-.3)*.035,.014,0,A,shade(h,.9+hash(i,4)*.35))}}
    if(s===4)for(let i=0;i<9;i++){const a=Math.PI+(i-4)*.33;lock(Math.sin(a)*.085,.17+hash(i,3)*.05,Math.cos(a)*.1-.006,.07,.02,a,2.5,shade(h,.75+hash(i,9)*.4))}
    if(s===5){b.loft([[-.1,.08,.03,-.072],[.02,.1,.048,-.066],[.11,.095,.055,-.055],[.19,.082,.05,-.045]],tone(h,3),11);for(const q of[-1,1]){b.loft([[-.07,.012,.016,.012],[.03,.02,.028,.002],[.13,.019,.036,-.012],[.2,.012,.03,-.01]],tone(h,q+4),7,mat4(q*.086,0,-.012),.8)}}
    if(s===6){b.cyl(0,.15,-.112,.028,.028,.026,'#2a2623',8,1,1.15);b.loft([[-.07,.006,.006,-.135],[-.02,.028,.022,-.148],[.06,.04,.032,-.15],[.13,.03,.027,-.13],[.155,.02,.02,-.108]],tone(h,9),9)}
    if(s===7){b.ball(0,covered?.085:.2,covered?-.105:-.108,.048,h,.92,.95);b.cyl(0,covered?.09:.197,covered?-.085:-.09,.036,.036,.016,'#2a2623',9,1,1.2)}}
  const muzzle=()=>{for(const q of[-1,1])b.bev(q*.017,.087,.099,.036,.013,.014,shade(B,.95),q*.3,0,q*-.25)},chin=(g,y1,c,wide)=>shell(g,-.02,y1,c,(r,i)=>i>wide&&i<12-wide);
  if(!o.mask&&o.ex!==5&&!o.fk){
    if(o.bs===1)shell(.0018,-.02,.083,tone(mix(.5),8),(r,i)=>i>4&&i<8);
    if(o.bs===2){muzzle();for(const q of[-1,1])b.bev(q*.034,.074,.093,.013,.03,.012,shade(B,.9),q*.4,0,q*.2)}
    if(o.bs===3){muzzle();b.bev(0,.04,.09,.046,.036,.02,shade(B,.95));b.bev(0,.014,.08,.038,.028,.028,shade(B,.85));for(const q of[-1,1])b.box(q*.03,.066,.092,.008,.04,.008,shade(B,.9),0,0,q*.15)}
    if(o.bs===4){chin(.007,.083,tone(B,6),4);muzzle()}
    if(o.bs===5){shell(.013,-.02,.083,tone(B,3),(r,i)=>i>4&&i<8);for(let i=0;i<9;i++){const a=(i-4)*.28,q=hash(i,5);lock(Math.sin(a)*.055,.03+Math.abs(a)*.02,.03+Math.cos(a)*.052,.052+q*.022,.017,a,2.75,shade(B,.8+q*.45))}muzzle()}}
  if(o.ex===2){for(const q of[-1,1]){b.bev(q*.036,.149,.108,.056,.034,.008,'#101113');b.box(q*.036,.151,.1125,.046,.022,.001,'#2b3b46');b.box(q*.08,.156,.05,.004,.008,.112,'#141517')}b.box(0,.158,.11,.018,.006,.006,'#141517')}
  if(o.ex===3){b.box(.047,.193,.088,.005,.035,.004,'#b06a5e',.3,0,-.35);b.box(.05,.118,.083,.005,.038,.004,'#b06a5e',.45,0,-.35)}
  if(o.ex===4)for(let i=0;i<14;i++){const q=i%2?1:-1,x=q*(.018+hash(i,2)*.04);b.box(x,.11+hash(i,7)*.022,.0955-Math.abs(x)*.18,.0045,.0045,.003,shade(sk,.62),x*5)}
  if(o.ex===5){const c='#8e3028';b.j=.07;shell(.012,.03,.119,tone(c,2),(r,i)=>i>3&&i<9);b.j=0;b.add(tri([-.07,.119,.092,0,.128,.124,0,.06,.118, 0,.128,.124,.07,.119,.092,0,.06,.118, -.07,.119,.092,0,.06,.118,-.045,.04,.09, 0,.06,.118,.07,.119,.092,.045,.04,.09, -.045,.04,.09,0,.06,.118,0,-.005,.1, 0,.06,.118,.045,.04,.09,0,-.005,.1]),ID,shade(c,1.08));b.bev(0,.07,-.095,.04,.03,.03,c)}}

