// ---------- the garages: a sectional door that runs up under the roof, and what a garage has in it ----------
// yards.js builds them and says where they are (bays). The door opens and stays open like everything else: id 'g' and its number
BOXN.workbench='workbench';BOXN.toolchest='tool cabinet';
FIND.workbench=[['scrap',3,3],['scrap',2,2],['wood',3,2],['cloth',2,1],['screwdriver',1,1],['crowbar',1,.6],['knife',1,.4],['empty',2,.5]];
FIND.toolchest=[['scrap',4,3],['fuel',1,1.6],['ecan',1,1.2],['battery',1,.8],['tyre',1,.6],['screwdriver',1,.9],['crowbar',1,.8],['sledge',1,.25],['light',1,.3]];
const GDOOR=2.3,GSLAT=GDOOR/5;
for(const[n,G]of bays.entries()){const w=G.W-.3,col=['#a9aca8','#8f9a9c','#b3aa95'][n%3],g=new THREE.Group(),slats=[];g.position.set(G.x,G.y+.14,G.z);g.rotation.y=G.ry;
  for(let i=0;i<5;i++){const b=new Build();b.box(0,0,0,w,GSLAT-.012,.05,col);for(const y of[-.09,.09])b.box(0,y,.029,w-.2,.05,.012,shade(col,.82));
    if(!i)b.box(0,-.1,.055,.3,.04,.03,'#33373a');const m=new THREE.Mesh(b.geo(),MAT);m.castShadow=m.receiveShadow=true;g.add(m);slats.push(m)}
  scene.add(g);
  // a: 0 shut, 1 open. Each slat goes up the frame, round the corner and back under the roof
  const set=a=>{slats.forEach((m,i)=>{const p=GSLAT*(i+.5)+a*(GDOOR-.14),top=GDOOR-.14,flat=p>top;m.position.set(0,flat?top+.04:p,flat?-(p-top):0);m.rotation.x=flat?-Math.PI/2:0});
    G.sol.off=a>.6;for(let i=0;i<4;i++)G.door[i]=a>.6?1e9:G.shut[i]};
  set(0);openers.push({id:'g'+n,name:'garage door',x:G.x,z:G.z,g,far:220,a:0,set,bang:0})}
const bayOf=id=>id[0]==='g'?bays[+id.slice(1)]:null;
// how far p is from the doorway
const fromDoor=(G,p)=>{const c=Math.cos(G.ry),s=Math.sin(G.ry),dx=p.x-G.x,dz=p.z-G.z,u=dx*c-dz*s,v=dx*s+dz*c;return Math.hypot(v,Math.max(0,Math.abs(u)-(G.W-.3)/2))};
// not onto a person, a body still walking or a car
function mayShut(id){const G=typeof id==='string'&&bayOf(id);if(!G)return true;
  return![me,...mates.values()].some(p=>fromDoor(G,p)<.45)&&![...zeds.values()].some(z=>z.st!==3&&fromDoor(G,z)<.5)&&!cars.some(c=>fromDoor(G,c)<c.K.half+.2)}
function nearGarage(bd){for(let i=0;i<bays.length;i++){const G=bays[i];if(Math.abs(me.x-G.x)>4||Math.abs(me.z-G.z)>4)continue;const d=fromDoor(G,me);if(d<1.05)act1('use','g'+i,d,{use:{k:'gdoor',g:i,d}},G.x,me.y+1.3,G.z);if(d<bd){bd=d;near.use={k:'gdoor',g:i,d}}}}
function useGarage(i){const id='g'+i;if(isOpen(id)&&!mayShut(id)){log('Something is in the doorway');return}gesture('door');sfx('cardoor');setOpen(id,!isOpen(id))}
const garageTip=i=>'F: '+(isOpen('g'+i)?'close':'open')+' the garage door';
// the host: the dead that hammer on a shut door long enough throw it up
function simGarages(dt){if(!net.host)return;for(const o of openers){const G=bayOf(String(o.id));if(!G||isOpen(o.id))continue;
    const at=[...zeds.values()].some(z=>z.st!==3&&!TYPES[z.t].gun&&Math.abs(z.x-G.x)<4&&Math.abs(z.z-G.z)<4&&fromDoor(G,z)<.9);
    o.bang=at?o.bang+dt:0;if(o.bang>8){o.bang=0;sfx('bump',G.x,G.y+1,G.z);setOpen(o.id,true)}}}
