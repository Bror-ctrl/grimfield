// More food and medicine: what they are, where they lie and what they look like. val: what the trader thinks they are worth.
Object.assign(ITEMS,{
  meat:{n:'canned meat',p:'cans of meat',max:3,food:38,cook:'meath',val:9,t:'A heavy meal. Even better heated over a campfire.'},
  meath:{n:'hot meat',p:'hot meat',max:3,food:55,water:3,hot:30,val:11},
  cereal:{n:'box of cereal',p:'boxes of cereal',max:2,food:28,water:-8,val:6},
  juice:{n:'juice carton',max:3,food:8,water:35,val:6},
  energy:{n:'energy drink',max:3,food:2,water:18,stam:1,val:8,t:'Gives you all your stamina back.'},
  pain:{n:'pack of painkillers',p:'packs of painkillers',max:3,heal:20,val:12,t:'Gives back a little health, and lets you walk off a broken leg for a while.'},
  medkit:{n:'first aid kit',max:1,heal:100,stop:1,val:45,t:'Gives back all your health and stops bleeding.'}});
for(const[k,L]of Object.entries({
  shelf:[['meat',1,1.3],['cereal',1,1.3],['soda',1,1.4],['energy',1,.9],['pain',1,.35]],fridge:[['soda',1,1.6],['energy',1,.6],['meat',1,.4]],cupboard:[['cereal',1,1.4],['meat',1,1.2],['pain',1,.35]],
  town:[['meat',1,.6],['energy',1,.4]],mil:[['meat',1,.4],['medkit',1,.25]],med:[['pain',1,1.4],['medkit',1,.5]],medbox:[['pain',1,2],['medkit',1,.5]],wardrobe:[['pain',1,.4]],
  trunk:[['energy',1,.5],['medkit',1,.2]],locker:[['energy',1,.4],['meat',1,.3],['medkit',1,.2]],crate:[['meat',1,.8],['medkit',1,.25]],supply:[['medkit',1,1]]}))FIND[k].push(...L);
// the little cabinet above a bathroom basin
FIND.bathcab=[['band',1,3],['pain',1,1.6],['cloth',1,1]];BOXN.bathcab='bathroom cabinet';
// the wooden crates that stand about the valley
FIND.woodbox=[['wood',3,3],['scrap',2,2],['cloth',2,1.5],['empty',1,1],['beans',1,.8],['meat',1,.6],['cereal',1,.5],['arrow',4,.4],['am9',8,.4],['shell',3,.4],['fuel',1,.25]];BOXN.woodbox='wooden crate';
Object.assign(MORE_MODELS,{
  meat:b=>{tin(b,'#31506a','#d8c9a6','#8c3a2a');return b},meath:b=>{openTin(b,'#d8c9a6','#6a3320',['#8c4426','#a85a30','#5e2a18']);return b},
  cereal:b=>{b.box(0,0,0,.18,.27,.075,'#c9952f');b.box(0,.137,0,.182,.006,.077,'#a87a24');b.box(0,.07,.039,.15,.065,.003,'#a8341f');b.box(0,.07,.042,.11,.018,.002,'#f0e6c8');b.cyl(0,-.05,.039,.062,.062,.006,'#e8e0cc',12,1,Math.PI/2);for(let i=0;i<9;i++){const a=i*2.4,r=.006+i*.005;b.ball(Math.sin(a)*r,-.05+Math.cos(a)*r,.045,.011,i%2?'#b9762c':'#d6a246',.6,1,0,i)}return b},
  juice:b=>{b.box(0,-.02,0,.09,.19,.09,'#e4ddc6');b.box(0,-.03,0,.092,.11,.092,'#d9822c');b.box(0,.096,0,.088,.05,.064,'#e4ddc6');b.box(0,.128,0,.09,.02,.012,'#c9c1a8');b.cyl(.022,.12,.026,.013,.013,.018,'#4f7a3a',8);b.ball(0,-.03,.047,.027,'#f0a93c',1,.4,0,0);return b},
  energy:b=>{b.cyl(0,0,0,.033,.033,.17,'#23262b',14);b.cyl(0,0,0,.034,.034,.05,'#9ac234',14);for(const s of[-1,1])b.cyl(0,s*.09,0,.027,.033,.012,'#c3c7c4',14,1,s<0?Math.PI:0);b.box(0,.01,.034,.012,.085,.003,'#e8f0d0',0,0,.5);b.box(0,.097,.006,.012,.004,.02,'#c3c7c4');return b},
  pain:b=>{b.box(0,0,0,.15,.085,.055,'#dfe3e0');b.box(0,-.022,0,.152,.022,.057,'#2f6f9a');b.box(-.035,.014,.029,.045,.012,.002,'#a8281f');b.box(-.035,.014,.029,.012,.04,.002,'#a8281f');b.box(.03,.016,.029,.055,.01,.002,'#3a4448');return b},
  medkit:b=>{b.bev(0,0,0,.3,.2,.11,'#a8281f');b.box(0,0,0,.304,.012,.114,'#6d1a14');b.box(0,0,.058,.032,.11,.004,'#eceae0');b.box(0,0,.058,.11,.032,.004,'#eceae0');b.box(0,.125,0,.12,.022,.03,'#26282a');for(const s of[-1,1]){b.box(s*.05,.108,0,.02,.03,.03,'#26282a');b.box(s*.11,.012,.058,.025,.045,.006,'#c3c7c4')}return b}});
