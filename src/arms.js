// ---------- finding weapons ----------
// Nobody starts with one. Things to hit with are in most homes, sheds and car trunks; guns are rare outside police, army and bandit places.
// Runs after every other file has added its loot. Weapon chests and supply drops keep theirs: they are the reward for the trouble.
const GUNS=['pistol','shotgun','rifle','smg','hunt','lrr'];
for(const[k,f]of Object.entries({town:.22,mil:.45,wardrobe:.5,trunk:.6,locker:.6,armory:.7,safe:1}))for(const e of FIND[k]||[])if(GUNS.includes(e[0]))e[2]*=f;
for(const[k,L]of Object.entries({
  town:[['pistol',1,.2],['mag1',1,.4],['axe',1,.9],['bat',1,.6],['knife',1,.6],['machete',1,.2]],
  mil:[['pistol',1,.5],['mag1',1,.4],['knife',1,1.2],['machete',1,.7],['axe',1,.7]],
  cupboard:[['knife',1,1]],wardrobe:[['pistol',1,.15],['mag1',1,.3],['bat',1,.9]],
  trunk:[['pistol',1,.1],['axe',1,.8],['bat',1,.5]],woodbox:[['axe',1,1.5]],workbench:[['axe',1,.5]],toolchest:[['axe',1,.8]],
  locker:[['pistol',1,.35],['mag1',1,.3],['knife',1,.5],['bat',1,.5],['axe',1,.4]],crate:[['axe',1,.5],['knife',1,.4]],
  footlocker:[['pistol',1,.12],['mag1',1,.3],['mag3',1,.2],['knife',1,.5]],armory:[['pistol',1,.9],['mag1',1,.9],['mag3',1,.9],['mag7',1,.8],['mag3x',1,.2],['mag7x',1,.2]],stash:[['mag1',1,.5],['mag3',1,.3],['mag7',1,.4],['pistol',1,.25],['knife',1,.4]],strong:[['mag3',1,.8],['mag7',1,.6]]}))if(FIND[k])FIND[k].push(...L);
placeClothes();
