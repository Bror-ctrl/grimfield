// ---------- valuables: things that are no use out here except that the trader pays for them ----------
// val: like everything else, what the trader asks for one. They get 40% of it when they sell, and the trader never has them for sale
for(const[k,n,p,max,val]of[['watch','wristwatch','wristwatches',5,50],['ring','gold ring','gold rings',5,75],['necklace','gold necklace','gold necklaces',3,100],['goldbar','gold bar','gold bars',3,300],
  ['phone','mobile phone','mobile phones',4,20],['camera','camera','cameras',1,60],['silver','set of silver cutlery','sets of silver cutlery',2,45],['medal','war medal','war medals',5,40]])
  ITEMS[k]={n,p,max,val,gem:1,t:'Sell it to the trader for '+Math.floor(val*.4)+' coins.'};
for(const[k,L]of Object.entries({wardrobe:[['watch',1,.35],['ring',1,.3],['necklace',1,.18],['medal',1,.12],['camera',1,.12]],cupboard:[['silver',1,.35],['phone',1,.2]],town:[['phone',1,.35],['watch',1,.15],['camera',1,.1]],
  trunk:[['phone',1,.4],['camera',1,.2],['watch',1,.1]],locker:[['watch',1,.25],['phone',1,.3],['medal',1,.2]],mil:[['medal',1,.15]],safe:[['goldbar',1,.5],['necklace',1,1],['ring',2,1],['watch',1,.8],['medal',1,.4],['silver',1,.3]],stash:[['ring',2,.6],['necklace',1,.4],['watch',1,.6],['goldbar',1,.12]],supply:[]}))if(FIND[k])FIND[k].push(...L);
Object.assign(MORE_MODELS,{
  watch:b=>{b.cyl(0,.01,0,.065,.065,.024,'#c3c7c4',14,1,Math.PI/2);b.cyl(0,.01,.014,.052,.052,.004,'#f0ead8',14,1,Math.PI/2);b.box(.012,.022,.018,.005,.034,.002,'#17191b',0,0,-.9);b.box(-.01,.012,.018,.004,.028,.002,'#17191b',0,0,1.5);for(const s of[-1,1])b.box(0,.01+s*.11,0,.05,.09,.012,'#5a3a26');b.cyl(.074,.01,0,.009,.009,.018,'#8b9092',6,1,0,Math.PI/2);return b},
  ring:b=>{for(let i=0;i<14;i++){const a=i/14*6.283;b.box(Math.cos(a)*.055,Math.sin(a)*.055-.01,0,.028,.028,.024,i%2?'#dbb54a':'#c9a13a',0,0,a)}b.box(0,.066,0,.034,.028,.034,'#6fb7c9');return b},
  necklace:b=>{for(let i=0;i<22;i++){const a=i/22*6.283;b.box(Math.cos(a)*.11,Math.sin(a)*.085+.02,0,.026,.022,.016,i%2?'#dbb54a':'#c9a13a',0,0,a)}b.cyl(0,-.09,0,.032,.032,.02,'#dbb54a',10,1,Math.PI/2);b.box(0,-.09,.012,.022,.022,.008,'#a8281f');return b},
  goldbar:b=>{b.box(0,-.01,0,.24,.06,.12,'#c9a13a');b.box(0,.03,0,.2,.025,.09,'#e6c45a');b.box(0,.044,0,.09,.004,.04,'#c9a13a');return b},
  phone:b=>{b.box(0,0,0,.08,.16,.018,'#17191b');b.box(0,.006,.01,.068,.128,.002,'#3a5a70');b.box(0,-.07,.01,.016,.008,.002,'#8b9092');return b},
  camera:b=>{b.box(0,0,0,.19,.11,.07,'#2c3033');b.box(0,.068,0,.07,.03,.06,'#8b9092');b.cyl(0,-.005,.06,.045,.048,.06,'#17191b',14,1,Math.PI/2);b.cyl(0,-.005,.092,.03,.03,.004,'#4d6f86',14,1,Math.PI/2);b.box(.065,.066,0,.03,.018,.03,'#c3c7c4');return b},
  silver:b=>{b.box(0,-.05,0,.2,.04,.13,'#5a3a26');for(const[x,h]of[[-.055,.17],[0,.18],[.055,.16]]){b.box(x,.04,0,.014,h,.008,'#c3c7c4');b.box(x,.04+h/2,0,.034,.05,.008,'#d6dad8')}return b},
  medal:b=>{b.box(0,.06,0,.07,.09,.008,'#8c2f24');b.box(0,.06,.005,.022,.09,.002,'#e4ddc6');b.cyl(0,-.03,0,.048,.048,.014,'#c9a13a',10,1,Math.PI/2);b.cyl(0,-.03,.009,.024,.024,.006,'#e6c45a',5,1,Math.PI/2);return b}});
// the three new hand weapons lie about too
for(const[k,L]of Object.entries({trunk:[['machete',1,.35],['sledge',1,.2]],woodbox:[['sledge',1,.3],['machete',1,.25],['spear',1,.15]],crate:[['machete',1,.25],['sledge',1,.2]],town:[['machete',1,.2],['spear',1,.12]],locker:[['machete',1,.2]],stash:[['machete',1,.5]]}))if(FIND[k])FIND[k].push(...L);
