// Clothes, cures and fuel: what they are, where they lie and what they look like.
const CAN=240,TANK=720;            // seconds of power in one fuel can, and in a full generator
Object.assign(ITEMS,{
  jacket:{n:'warm jacket',wear:'b',warm:6,dry:.3,t:'Wear it against cold nights. It soaks through in heavy rain.'},
  rainc:{n:'raincoat',wear:'b',warm:3,dry:.9,t:'Wear it to stay dry in the rain.'},
  parka:{n:'army parka',wear:'b',warm:8,dry:.6,t:'The warmest thing you can wear, and good against rain.'},
  hat:{n:'wool hat',wear:'h',warm:3,dry:.05,t:'Wear it against the cold.'},
  pills:{n:'pack of antibiotics',p:'packs of antibiotics',max:3,v:'Taking antibiotics…',t:'Cures sickness and infected wounds.'},
  splint:{n:'splint',max:2,v:'Putting on a splint…',t:'For a broken leg. Made from wood and cloth.'},
  fuel:{n:'fuel can',max:2,t:'15 litres, for a car or the generator. Fill empty cans at a gas station.'},
  ecan:{n:'empty fuel can',max:2,t:'Fill it at a gas station pump.'},
  gen:{n:'generator',t:'Set it up at your home. It gives light, heat and a working stove after the power cut, but zombies hear it.'}});
ITEMS.beansh.hot=30;ITEMS.souph.hot=30;
for(const[k,L]of Object.entries({town:[['hat',1,.4],['jacket',1,.3],['fuel',1,.3]],mil:[['parka',1,.5],['fuel',1,.4]],med:[['pills',1,2],['splint',1,1.2]],wardrobe:[['jacket',1,1.2],['rainc',1,1],['hat',1,1.2]],trunk:[['fuel',1,1.8],['rainc',1,.6],['splint',1,.3]],
  shelf:[['hat',1,.4],['rainc',1,.4]],medbox:[['pills',1,2.2],['splint',1,1.4]],locker:[['parka',1,.6],['pills',1,.4],['hat',1,.4]],supply:[['pills',1,1],['parka',1,.6]],crate:[['fuel',1,1.2],['parka',1,.4],['pills',1,.5]]}))FIND[k].push(...L);
FIND.gas=[['fuel',1,1]];BOXN.gas='gas pump';      // no longer searched: F pumps gas there. The boxes stay, because saved worlds count them
for(const[k,w]of[['trunk',.9],['crate',.5],['town',.3]])FIND[k].push(['ecan',1,w]);
RECIPES.push({k:'splint',n:1,need:{wood:2,cloth:1}},{k:'hat',n:1,need:{cloth:3}},{k:'jacket',n:1,need:{cloth:8}},{k:'gen',n:1,need:{scrap:10,wood:2}});
// how worn clothes change the survivor
const WLOOK={hat:{beanie:'#7c3129'}};       // filled in wardrobe.js
const own0=(...L)=>Object.fromEntries(L.map(k=>[k,undefined]));       // putting something on takes away what the survivor has there by themselves
const WOFF={b:{...own0('vest','pad','rig','jacket','hood','bare','plaid','plain','tie','scarf','tuck'),longs:1},h:own0('helmet','cap','beanie','hair'),v:own0('vest','pad','rig'),f:own0('mask','scarf'),e:own0('glasses','goggles','ek'),g:own0('glove'),l:own0('knee','cargo','pants'),s:own0('boot')};
function wearLook(w){const o={};if(w)for(const s of['b','v','h','f','e','g','l','s','p'])if(w[s]){const keep=s==='f'&&!WLOOK[w.f].scarf&&w.b&&o.scarf;Object.assign(o,WOFF[s],WLOOK[w[s]]);if(keep)o.scarf=keep}
  if(w?.l)o.nopk=1;if(o.hk==='moto'){o.fk=o.ek=o.mask=o.glasses=o.goggles=undefined;if(!o.hood)o.scarf=undefined;o.fk='none'}   // a full helmet hides the face
  return o}
function genBuild(b){const M='#3b4043',R='#9a3a26';for(const s of[-1,1]){for(const y of[.06,.62])b.box(0,y,s*.27,.9,.045,.045,M);for(const x of[-.43,.43])b.box(x,.34,s*.27,.045,.6,.045,M)}for(const x of[-.43,.43])for(const y of[.06,.62])b.box(x,y,0,.045,.045,.55,M);
  b.bev(-.16,.29,0,.42,.36,.4,'#5d6467');for(let i=0;i<5;i++)b.box(-.16,.16+i*.065,.205,.34,.02,.02,'#2b2f31');b.cyl(.2,.28,0,.16,.16,.32,'#777d7e',10,1,0,Math.PI/2).cyl(.38,.28,0,.11,.11,.06,'#2b2f31',10,1,0,Math.PI/2);b.bev(0,.6,0,.74,.17,.46,R);b.cyl(-.2,.7,0,.05,.05,.05,'#22272a',8);b.box(.24,.46,.25,.24,.14,.04,'#c9c3ae');for(const x of[.19,.29])b.cyl(x,.46,.28,.03,.03,.02,'#22272a',7,1,Math.PI/2);b.cyl(-.42,.42,-.14,.035,.035,.3,'#4a3329',7);return b}
Object.assign(MORE_MODELS,(()=>{return{
  pills:b=>b.cyl(0,0,0,.06,.06,.16,'#b8622a',10).cyl(0,0,0,.0615,.0615,.08,'#e6e1d2',10).cyl(0,.1,0,.064,.064,.045,'#e9e6dc',10).box(0,.0,.0615,.05,.014,.004,'#a8281f'),
  splint:b=>{for(const s of[-1,1])b.box(s*.06,0,0,.045,.03,.5,'#9a7347');for(const z of[-.16,0,.16])b.bev(0,0,z,.19,.055,.05,'#cfc8b4');return b},
  fuel:b=>{b.bev(0,0,0,.3,.36,.15,'#96331f');for(const s of[-1,1])b.box(0,0,s*.077,.2,.03,.008,'#6d2415',0,0,.9*s).box(0,0,s*.077,.2,.03,.008,'#6d2415',0,0,-.9*s);b.box(-.03,.21,0,.17,.025,.03,'#6d2415');for(const x of[-.1,.04])b.box(x,.19,0,.025,.05,.03,'#6d2415');return b.cyl(.11,.2,0,.03,.035,.07,'#26282a',8)},
  gen:b=>{b.M=mat4(0,-.15,0,.5,.5,.5);genBuild(b);b.M=null;return b}}})());
function genModel(){return mesh(genBuild(new Build()))}
function heliModel(){const g=new THREE.Group(),b=new Build(),c='#4a523c',G='#1c262c';b.loft([[-2.6,.5,.55,-.2],[-1.6,1.05,1.1,0],[.6,1.1,1.15,0],[1.9,.85,.85,.1],[2.7,.3,.3,.35]],c,10,mat4(0,0,0,1,1,1,0,Math.PI/2),.7);b.bev(0,.35,1.75,1.5,.75,1.1,G,0,.35);for(const s of[-1,1]){b.box(s*1.08,.25,-.2,.05,.8,1.3,G);b.box(s*.95,-1.65,.1,.1,.1,3.6,'#2a2d2b');for(const z of[-.9,1])b.box(s*.85,-1.3,z,.07,.75,.07,'#2a2d2b',0,0,s*.25)}
  b.cyl(0,.25,-4.6,.16,.42,4.6,c,8,1,-Math.PI/2).extr([[-6.9,.2],[-7.4,1.7],[-6.8,1.7],[-6.1,.2]],.12,shade(c,.8)).box(0,1.25,-.1,.9,.5,1.6,shade(c,.85)).cyl(0,1.65,-.1,.1,.14,.5,'#2a2d2b',8);g.add(mesh(b));
  const r=new Build();for(let i=0;i<4;i++){const a=i*Math.PI/2;r.box(Math.sin(a)*2.6,0,Math.cos(a)*2.6,.26,.04,5.2,'#26282a',a)}g.rot=mesh(r);g.rot.position.set(0,1.92,-.1);g.add(g.rot);const t=new Build();t.box(0,0,0,.04,1.7,.14,'#26282a').box(0,0,0,.04,.14,1.7,'#26282a');g.tail=mesh(t);g.tail.position.set(.16,.9,-7);g.add(g.tail);return g}
