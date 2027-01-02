// ---------- what runs on power in the yard: electric fence, gate, floodlight and siren alarm. What they are and how they look. The power itself is in power.js ----------
// They are set up, broken, mended and sent like the walls in building.js. tog: what a tap on F does, when it is as it stands and when it is turned (b.o)
Object.assign(BUILD,{
  e:{kit:'efence',n:'electric fence',L:2,T:.1,h:1.5,hp:220,mat:'scrap',thin:1,pw:1,wire:1},
  g:{kit:'gatekit',n:'gate',L:2,T:.12,h:1.6,hp:320,mat:'scrap',thin:1,wire:1,tog:['open the gate','close the gate']},
  l:{kit:'flood',n:'floodlight',L:.34,T:.34,h:2.3,hp:90,mat:'scrap',dir:1,pw:1,tog:['turn the floodlight off','turn the floodlight on']},
  s:{kit:'siren',n:'siren alarm',L:.34,T:.34,h:2.2,hp:90,mat:'scrap',dir:1,pw:1,tog:['make the alarm silent','make the alarm loud']}});
Object.assign(ITEMS,{
  efence:{n:'electric fence',max:4,val:12,build:'e',t:'Two metres of live wire. It shocks zombies and bandits, and you too if you touch it. Needs power from your home.'},
  gatekit:{n:'fence gate',max:2,val:14,build:'g',t:'A gate for your fence. It carries the power on to the fence on its other side.'},
  flood:{n:'floodlight',max:2,val:20,build:'l',t:'Lights up the yard at night, the way you look when you set it up. Needs power from your home.'},
  siren:{n:'siren alarm',max:2,val:22,build:'s',t:'Warns everyone when a zombie or bandit comes within 16 metres. A loud one is heard by more of them. Needs power from your home.'}});
RECIPES.splice(RECIPES.findIndex(r=>r.k==='alarm')+1,0,{k:'efence',n:1,need:{scrap:4,wood:1}},{k:'gatekit',n:1,need:{scrap:4,wood:2}},{k:'flood',n:1,need:{scrap:5}},{k:'siren',n:1,need:{scrap:5,cloth:1}});
for(const[k,L]of Object.entries({crate:[['efence',1,.25],['flood',1,.2]],mil:[['siren',1,.15],['flood',1,.15]],cargo:[['efence',2,.5],['gatekit',1,.3],['flood',1,.3]],locker:[['siren',1,.12]]}))if(FIND[k])FIND[k].push(...L);
const PWC={wood:'#6a5238',wire:'#b4b9b8',pot:'#c9b24a',grey:'#7d8486',dark:'#2c3032',yel:'#d8b02c'};
const pwBolt=(b,x,y,z,s)=>{const k='#1c1a14';b.box(x,y,z,.3*s,.22*s,.014,PWC.yel);b.box(x+.03*s,y+.046*s,z+.009,.03*s,.095*s,.004,k,0,0,-.5);b.box(x,y+.002*s,z+.009,.085*s,.026*s,.004,k,0,0,.1);b.box(x-.022*s,y-.045*s,z+.009,.026*s,.1*s,.004,k,0,0,-.42)};
const pwHead=(b,x,y,z,s)=>{b.bev(x,y,z,.3*s,.24*s,.14*s,PWC.dark,0,.43);for(const e of[-1,1])b.box(x+e*.16*s,y-.01*s,z-.02*s,.016*s,.2*s,.05*s,PWC.grey,0,.43)};
const pwHorn=(b,x,y,z,s)=>b.cyl(x,y,z+.12*s,.13*s,.04*s,.2*s,'#c9c6ba',10,1,Math.PI/2).cyl(x,y,z+.222*s,.1*s,.1*s,.006,PWC.dark,10,1,Math.PI/2).cyl(x,y,z,.05*s,.05*s,.1*s,PWC.grey,8,1,Math.PI/2);
Object.assign(MORE_MODELS,{
  efence:b=>{for(const s of[-1,1]){b.box(s*.16,0,0,.035,.34,.035,PWC.wood);for(let i=0;i<4;i++)b.cyl(s*.16,-.11+i*.08,.025,.014,.014,.03,PWC.pot,6,1,Math.PI/2)}for(let i=0;i<4;i++)b.box(0,-.11+i*.08,.04,.33,.007,.007,PWC.wire);pwBolt(b,0,.02,.05,.5);return b},
  gatekit:b=>{for(const s of[-1,1])b.box(s*.15,0,0,.03,.32,.03,PWC.wood).box(0,s*.13,0,.3,.025,.025,PWC.grey);b.box(0,0,0,.022,.38,.022,PWC.grey,0,0,.86);for(let i=0;i<4;i++)b.box(-.09+i*.06,0,0,.007,.25,.007,PWC.wire);return b},
  flood:b=>{pwHead(b,0,.06,0,1);b.box(0,-.01,.075,.24,.15,.01,'#e8e2c8',0,.43);b.box(0,-.13,-.02,.04,.2,.04,PWC.grey);b.box(0,-.22,-.02,.2,.03,.14,PWC.grey);return b},
  siren:b=>{b.box(0,-.05,0,.2,.24,.1,PWC.grey);pwHorn(b,0,.03,.07,.8);b.cyl(0,.12,0,.05,.06,.09,'#b8281c',10);return b}});
// ---- as they stand in the yard. Parts that move or glow are children of the mesh: leaf, lens, spin, led ----
const pwGeo={},pwM=c=>new THREE.MeshBasicMaterial({color:lin(c)}),PWMAT={lens0:pwM('#6d6a5c'),lens1:pwM('#fff3cf'),red0:pwM('#5a1410'),red1:pwM('#ff4a30'),led0:pwM('#2a2f2a'),led1:pwM('#59e07a'),led2:pwM('#ffb13c')};
function pwPart(key,f,mat){let q=pwGeo[key];if(!q){const b=new Build();f(b);q=pwGeo[key]=b.geo()}const m=new THREE.Mesh(q,mat||CMAT);m.castShadow=m.receiveShadow=!mat;return m}
const pwKid=(m,n,k)=>{m.add(k);m[n]=k;return k};
const PWMESH={
  e(){const m=pwPart('e',b=>{for(const x of[-.97,0,.97]){b.box(x,.78,0,.065,1.56,.065,PWC.wood);for(let i=0;i<5;i++)b.cyl(x,.24+i*.29,.05,.02,.024,.045,PWC.pot,6,1,Math.PI/2)}for(let i=0;i<5;i++)b.box(0,.24+i*.29,.07,2,.012,.012,PWC.wire);pwBolt(b,.48,1.0,.09,1)});
    pwKid(m,'led',pwPart('eled',b=>b.box(0,1.585,0,.04,.05,.04,'#ffffff'),PWMAT.led0));return m},
  g(){const m=pwPart('g',b=>{for(const s of[-1,1]){b.box(s*.94,1.16,0,.1,2.32,.1,PWC.wood);b.cyl(s*.94,2.36,0,.022,.028,.06,PWC.pot,6)}b.box(0,2.25,0,1.98,.08,.08,PWC.wood);b.box(0,2.39,0,2,.012,.012,PWC.wire)});
    const l=pwPart('gleaf',b=>{for(const y of[.12,1.5])b.box(.87,y,0,1.72,.05,.045,PWC.grey);for(const x of[.03,1.71])b.box(x,.81,0,.05,1.42,.045,PWC.grey);b.box(.87,.81,-.012,.035,2.12,.03,PWC.grey,0,0,.88);for(let i=0;i<6;i++)b.box(.87,.32+i*.2,.012,1.68,.01,.01,PWC.wire);for(let i=0;i<12;i++)b.box(.16+i*.13,.81,.012,.008,1.36,.008,PWC.wire);b.box(1.6,.86,.05,.16,.05,.05,PWC.dark)});
    l.position.x=-.87;pwKid(m,'leaf',l);return m},
  l(){const m=pwPart('l',b=>{b.cyl(0,1.25,0,.04,.05,2.5,PWC.grey,8);for(let i=0;i<4;i++){const a=i*Math.PI/2+.78;b.box(Math.sin(a)*.14,.13,Math.cos(a)*.14,.035,.42,.035,PWC.dark,a,-.85)}b.box(0,2.46,0,.74,.05,.05,PWC.dark);for(const s of[-1,1])pwHead(b,s*.25,2.5,.08,1);b.box(0,1.1,.07,.13,.18,.07,PWC.dark)});
    pwKid(m,'lens',pwPart('llens',b=>{for(const s of[-1,1])b.box(s*.25,2.468,.15,.25,.18,.012,'#ffffff',0,.43)},PWMAT.lens0));return m},
  s(){const m=pwPart('s',b=>{b.cyl(0,1.15,0,.04,.05,2.3,PWC.grey,8);for(let i=0;i<4;i++){const a=i*Math.PI/2+.78;b.box(Math.sin(a)*.14,.13,Math.cos(a)*.14,.035,.42,.035,PWC.dark,a,-.85)}b.box(0,1.6,.08,.24,.32,.12,PWC.grey);b.ball(0,1.52,.145,.05,'#e6e4da',1,1,1);pwHorn(b,0,2.02,.06,1.25);b.cyl(0,2.32,0,.09,.09,.04,PWC.dark,10)});
    pwKid(m,'lens',pwPart('slens',b=>b.cyl(0,2.41,0,.055,.07,.14,'#ffffff',10),PWMAT.red0));
    const sp=pwPart('sspin',b=>b.box(0,0,.05,.1,.1,.012,'#d8dcdc'));sp.position.y=2.41;pwKid(m,'spin',sp);return m}};
Object.assign(SFX,{
  zap:[{ref:6,max:60,echo:.25,len:.5},(q,t)=>{for(let i=0;i<7;i++)nz(q,t+i*.035+Math.random()*.02,.5,.03,rand(2200,5200),{q:1});os(q,t,.22,.3,110,{type:'sawtooth',lp:2400});click(q,t,.4,3200)}],
  fencetick:[{ref:1.6,max:12,len:.08},(q,t)=>{click(q,t,.16,2600);nz(q,t,.06,.02,5200,{q:2})}],
  siren:[{ref:16,max:230,echo:.7,len:1.8},(q,t)=>{os(q,t,.34,.85,520,{to:1080,type:'sawtooth',lp:2600,a:.06});os(q,t+.8,.34,.9,1080,{to:520,type:'sawtooth',lp:2600,a:.06})}],
  pwlever:[{ref:3,max:30,len:.4},(q,t)=>{click(q,t,.5,1300);os(q,t,.3,.09,140,{to:70});click(q,t+.07,.3,2100)}],
  fuseblow:[{ref:9,max:90,echo:.4,len:.7},(q,t)=>{nz(q,t,.9,.09,1500);os(q,t,.5,.16,160,{to:50});for(let i=0;i<5;i++)nz(q,t+.08+i*.06,.25,.03,rand(2500,5000),{q:1})}]});
useRec('pwlever','latch',.6);
