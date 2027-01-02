// ---------- backpacks: nobody starts with one. Worn on the back (slot p), and the room they give is their `pk` ----------
// kind (pk in the look): how it is built. cap: the spaces it adds, also used to keep packs that are no use to anyone out of the loot
const PACKDEF=[
  ['draw','drawstring bag',3,8,[['bagd','blue','#35537a'],['bagd2','red','#8e2f28'],['bagd3','black','#26282a']]],
  ['msgr','messenger bag',5,16,[['bagm','brown','#6b4a2c'],['bagm2','green','#4f5a3a']]],
  ['home','homemade backpack',6,14,[['bagw','','#8f7a52']]],
  ['school','school backpack',8,25,[['bags','blue','#2f5a8a'],['bags2','red','#96342c'],['bags3','purple','#5d4478'],['bags4','black','#2b2d30']]],
  ['hike','hiking backpack',12,45,[['bag2','brown','#7a4a2c'],['bag2b','blue','#35607a'],['bag2c','green','#56642f']]],
  ['hunt','hunting backpack',15,65,[['bagh','','wood']]],
  ['mil','army backpack',18,95,[['bag3','green','#4c5836'],['bag3b','tan','#a08a5e']]],
  ['trek','mountain backpack',24,150,[['bagx','red','#a8382a'],['bagx2','orange','#c8742a']]]];
const PVAR={};                                // the first colour stands for all of them in the lists of what lies where
for(const[kind,n,cap,val,V]of PACKDEF)for(const[k,pre,c]of V){ITEMS[k]={n:pre?pre+' '+n:n,wear:'p',cap,pk:cap,val,t:'Wear it on your back. It gives you '+cap+' more spaces.'};WLOOK[k]={pk:kind,pack:CAMO[c]||c,strap:'#3a3527'};PVAR[k]=V.map(v=>v[0])}
const packRoom=w=>w?.p?ITEMS[w.p].cap:0;
// where they lie: [pack, how likely]
const PFIND={wardrobe:{bags:2,bagd:1.5,bagm:1.3,bag2:.7},town:{bags:.7,bagd:.6,bagm:.4},trunk:{bags:.9,bagm:.6,bag2:.9,bagh:.35,bagw:.3},locker:{bags:1.6,bagm:.4,bag2:.5,bag3:.2},clothes:{bagd:.6,bags:.9,bag2:.7,bagx:.2},
  mil:{bag3:.7},crate:{bag3:.6,bagh:.3},footlocker:{bag3:.5},armory:{bag3:.9},supply:{bag3:.7,bagx:.5},stash:{bagh:.45,bag3:.25},hidden:{bag3:.5,bagx:.4},toolchest:{bagm:.4,bagw:.4}};
function placePacks(){for(const k in PFIND)if(FIND[k])FIND[k]=[...FIND[k].filter(e=>ITEMS[e[0]]?.wear!=='p'),...Object.entries(PFIND[k]).map(([p,w])=>[p,1,w])]}
// what somebody who walks the valley carries, by who they are
const WPACK=['bags','bag2','bagm','bag2b','bagh','bags4','bagw','bag2c','bagd3','bag3','bags2'],packOf=k=>WPACK[Math.floor(hash(k,71)*WPACK.length)%WPACK.length];
// how far back it reaches, and how far out to the sides: weapons hang outside it
const PDEPTH={'':[.15,.1],draw:[.25,.15],msgr:[.16,.11],home:[.32,.2],school:[.315,.17],hike:[.335,.225],hunt:[.33,.215],mil:[.36,.225],trek:[.345,.235]};
function packHang(m,w){const[D,X]=PDEPTH[w?.p?WLOOK[w.p].pk:''];for(const g of m.back)if(g.sp===1)g.position.z=-D;else if(g.sp===2)g.position.z=-D-.055;else{g.position.x=Math.sign(g.position.x)*X;g.position.z=X<.12?-.165:-.24}}

// a strap along points, w wide, lying on whatever is under it
function ribbon(b,P,w,c){const v=[],A=new THREE.Vector3(),B=new THREE.Vector3(),N=new THREE.Vector3(),q=P.map((p,i)=>{const a=P[Math.max(0,i-1)],z=P[Math.min(P.length-1,i+1)];A.set(z[0]-a[0],z[1]-a[1],z[2]-a[2]);N.set(...p[3]);B.crossVectors(A,N).normalize().multiplyScalar(w/2);return[[p[0]-B.x,p[1]-B.y,p[2]-B.z],[p[0]+B.x,p[1]+B.y,p[2]+B.z]]});
  for(let i=0;i<q.length-1;i++){const[a,d]=q[i],[e,f]=q[i+1];v.push(...a,...d,...f,...a,...f,...e,...a,...f,...d,...a,...e,...f)}b.add(tri(v),ID,c)}
function packWear(b,o,{vary,w,tor}){if(!o.pk)return;b.t='p';const k=o.pk,p=o.pack,own=o.only==='p',flat=Array.isArray(p)?p[0]:p,dk=q=>shade(flat,q),q=vary(p,.84,.26),S='#3a3527',M='#8d8a78',pf=o.puff?.012:0,V=o.vest?.03:o.jacket?.012:0,bk='#2f2b20';
  const at=y=>{let i=0;while(i<tor.length-2&&tor[i+1][0]<y)i++;const a=tor[i],c=tor[i+1],t=clamp((y-a[0])/(c[0]-a[0]),0,1);return[lerp(a[1],c[1],t),lerp(a[2],c[2],t),lerp(a[3],c[3],t)]};
  // ---- straps: over both shoulders, or one across the chest. By itself the pack shows its own straps, hanging slack
  const cord=k==='draw'||k==='home',sc=k==='draw'?'#d8d2c2':k==='home'?'#a08a5c':k==='msgr'?dk(.7):S,sw=k==='draw'?.012:cord?.02:k==='msgr'?.036:.032;
  if(k==='msgr'){const P=[];if(own)for(let i=0;i<=10;i++){const a=i/10*Math.PI;P.push([.09+Math.cos(a)*.13,.09+Math.sin(a)*.2,-.17,[0,0,1]])}
    else for(let i=0;i<=22;i++){const u=i/22*Math.PI*2,y=.235+.2*Math.cos(u),x=-.02-.1*Math.cos(u)+(Math.cos(u)<0?.03*Math.cos(u):0),f=Math.sin(u),[rx,rz,dz]=at(y),g=.016+V+pf,X=clamp(x*w*1.1,-rx*.97,rx*.97),s=Math.sqrt(Math.max(0,1-(X/rx)**2)),Z=(rz+g)*Math.max(.25,s)*(f>=0?1:-1)*Math.min(1,Math.abs(f)*2.2)+dz;P.push([X,y+(Math.abs(f)<.3&&Math.cos(u)>0?.016:0),Z,[X/rx*.6,Math.cos(u)>.9?1:.1,f]])}
    ribbon(b,P,sw,sc)}
  else if(own)for(const s of[-1,1])for(let i=0;i<4;i++)b.box(s*(.075+Math.sin(i/3*3.14)*.012),.335-i*.085,-.1+Math.sin(i/3*3.14)*.018,sw,.092,.01,sc,0,[-.25,-.08,.08,.25][i]);
  else for(const s of[-1,1]){const g=.012+V*1.3+pf*1.6,lay=(y,x,f)=>{const[rx,rz,dz]=at(y),X=Math.min(x*w,rx*.96),c=Math.sqrt(1-(X/rx)**2);return[s*(X+(c<.5?g*.8:0)),y,f*(rz*c+g)+dz,[s*X/rx*.8,.05,f*c]]},top=.452+V*.5+pf;
    ribbon(b,[lay(.36,.085,-1),lay(.42,.088,-1),[s*.092*w,top,-.05,[0,1,-.5]],[s*.094*w,top+.004,.01,[0,1,0]],[s*.096*w,top-.006,.06,[0,1,.6]],lay(.41,.098,1),lay(.36,.1,1),lay(.3,.102,1),lay(.25,.107,1),lay(.2,.118,1),lay(.16,.132,1),[s*(at(.13)[0]+g),.13,.01,[s,0,0]],lay(.11,.12,-1)],sw,sc);
    if(!cord){const q=lay(.27,.105,1);b.box(q[0],q[1],q[2]+.003,sw+.008,.024,.01,M,s*.55)}}
  const Z=V?-.014:0,body=(R,c=q,n=12,e=.62)=>b.loft(R.map(r=>[r[0],r[1],r[2],r[3]+Z]),c,n,ID,e),box=(x,y,z,...r)=>b.box(x,y,z+Z,...r),bev=(x,y,z,...r)=>b.bev(x,y,z+Z,...r);
  const side=(c,x,y0,y1)=>{for(const s of[-1,1])b.loft([[y0,.026,.048,-.21+Z,s*(x-.002)],[y0+.05,.036,.058,-.21+Z,s*x],[y1-.025,.034,.054,-.21+Z,s*x],[y1,.02,.034,-.21+Z,s*(x-.004)]],c,9,ID,.7)},
    roll=(y,z,c,L=.19,R=.062)=>{b.loft([[-L,R*.8,R*.8,0],[-L+.015,R,R,0],[L-.015,R,R,0],[L,R*.8,R*.8,0]],vary(c,.82,.26),10,mat4(0,y,z+Z,1,1,1,0,0,Math.PI/2));for(const x of[-.11,.11])b.cyl(x,y,z+Z,R+.005,R+.005,.02,bk,10,1,0,Math.PI/2)};
  b.j=.05;switch(k){
    case'draw':b.j=.1;body([[.02,.09,.022,-.16],[.05,.125,.045,-.172],[.15,.13,.058,-.18],[.26,.115,.05,-.175],[.33,.07,.032,-.16],[.345,.045,.022,-.155],[.37,.072,.036,-.155]]);b.j=0;body([[.33,.05,.03,-.157],[.346,.05,.03,-.156]],sc,10);break;
    case'msgr':{const m=mat4(.085,.0,-.175+Z,1,1,1,-.06,.22,0);b.loft([[-.11,.11,.028,0],[-.09,.125,.042,0],[.06,.125,.042,0],[.085,.115,.03,0]],q,12,m,.45);b.loft([[-.045,.129,.02,-.032],[.05,.13,.028,-.026],[.09,.122,.038,-.002],[.098,.11,.03,.0]],vary(p,.7,.2),12,m,.45);b.j=0;for(const s of[-1,1]){const g=mat4(.085+s*.06,-.015,-.235+Z-s*.013,1,1,1,0,.22,0);b.bev(.085+s*.06,-.03,-.228+Z-s*.013,.022,.075,.008,dk(.55),.22);b.bev(.085+s*.06,-.055,-.233+Z-s*.013,.028,.02,.008,'#b9a468',.22)}break}
    case'home':b.j=.13;body([[.03,.11,.05,-.2],[.06,.14,.075,-.21],[.2,.145,.085,-.215],[.32,.12,.07,-.205],[.37,.06,.035,-.195],[.39,.045,.028,-.195],[.43,.085,.045,-.195]]);b.j=0;body([[.368,.064,.04,-.195],[.392,.06,.038,-.195]],'#a08a5c',10);for(const s of[-1,1])b.cyl(s*.125,.2,-.13+Z,.011,.013,.46,'#7a5a38',7);for(const y of[.06,.33])b.cyl(0,y,-.125+Z,.01,.01,.3,'#8a6a44',7,1,0,Math.PI/2);
      bev(.045,.17,-.297,.085,.08,.008,'#7a4038',0,0,.15);bev(-.06,.25,-.287,.07,.06,.008,'#566070',0,.12,-.2);for(const y of[.1,.3])body([[y-.006,.147,.088,-.213],[y+.006,.147,.088,-.213]],'#a08a5c',12);break;
    case'school':body([[.0,.1,.05,-.19],[.025,.13,.072,-.197],[.2,.138,.078,-.2],[.32,.132,.072,-.197],[.39,.1,.05,-.19],[.41,.045,.022,-.185]]);body([[.03,.085,.025,-.275],[.05,.105,.04,-.275],[.16,.105,.04,-.272],[.19,.08,.02,-.265]],vary(p,.74,.2),11);b.j=0;
      bev(0,.172,-.31,.15,.008,.008,'#c9c5b6');bev(.06,.16,-.316,.008,.028,.006,'#c9c5b6');body([[.305,.136,.077,-.199],[.315,.135,.077,-.199]],'#1d1f22',12);b.loft([[-.03,.008,.008,0],[.03,.008,.008,0]],S,6,mat4(0,.425,-.18+Z,1,1,1,0,0,Math.PI/2));bev(0,.25,-.279,.05,.028,.006,'#e2ddcf',0,.05);for(const s of[-1,1])box(s*.138,.1,-.2,.012,.09,.07,dk(.6));break;
    case'hunt':body([[.0,.12,.06,-.2],[.03,.155,.088,-.208],[.14,.162,.1,-.214],[.3,.155,.095,-.21],[.37,.13,.07,-.2]]);body([[.32,.162,.104,-.21],[.38,.15,.09,-.204],[.415,.09,.05,-.198],[.42,.04,.02,-.196]],vary(p,.66,.2),12);side(vary(p,.76,.2),.172,.03,.19);b.j=0;body([[-.002,.124,.064,-.2],[.03,.159,.092,-.208],[.05,.16,.094,-.209]],'#5a3d26',12);
      for(const s of[-1,1]){box(s*.07,.22,-.317,.024,.24,.01,'#5a3d26',0,.03);bev(s*.07,.27,-.325,.034,.028,.01,'#b9a468')}bev(0,.15,-.326,.1,.1,.03,dk(.8));box(0,.19,-.344,.104,.026,.006,dk(.55));roll(-.045,-.205,'#4b4a34',.15,.045);break;
    case'mil':body([[-.03,.13,.06,-.2],[.0,.165,.1,-.215],[.18,.17,.108,-.22],[.34,.165,.1,-.216],[.42,.14,.075,-.205],[.44,.09,.04,-.2]],q,12,.4);body([[.37,.168,.1,-.215],[.43,.15,.085,-.208],[.46,.1,.055,-.2],[.465,.04,.02,-.2]],vary(p,.72,.2),12,.5);side(vary(p,.8,.2),.18,.0,.26);b.j=0;
      for(const s of[-1,1]){bev(s*.07,.075,-.345,.12,.15,.05,dk(.9));box(s*.07,.13,-.373,.124,.04,.006,dk(.62));box(s*.07,.1,-.376,.02,.05,.006,bk);box(s*.1,.36,-.318,.026,.16,.01,bk,0,.1)}for(let i=0;i<4;i++)box(0,.2+i*.038,-.329+i*.003,.26,.014,.008,dk(.62));box(0,.445,-.17,.07,.012,.012,S);bev(.055,.31,-.335,.05,.034,.006,'#2f3b26');break;
    case'trek':body([[.02,.12,.06,-.2],[.05,.15,.085,-.208],[.2,.155,.095,-.212],[.42,.16,.095,-.212],[.5,.14,.07,-.205]]);body([[.49,.1,.05,-.215],[.505,.155,.09,-.218],[.55,.155,.09,-.22],[.585,.12,.06,-.215],[.592,.05,.02,-.21]],vary('#33363a',.9,.3),12);side(vary('#33363a',.9,.3),.172,.04,.24);b.j=0;roll(-.035,-.215,'#4a6a8a',.17,.06);
      bev(0,.2,-.31,.17,.24,.02,dk(.72));for(const s of[-1,1]){box(s*.095,.28,-.312,.018,.38,.008,bk,0,.0);bev(s*.095,.45,-.316,.028,.022,.01,M)}for(const y of[.14,.24,.34])b.add(tri([-.08,y,-.326+Z,.08,y+.05,-.326+Z,.08,y+.06,-.326+Z,-.08,y,-.326+Z,.08,y+.06,-.326+Z,-.08,y+.01,-.326+Z]),ID,'#d8d2c2');
      b.cyl(.205,.27,-.225+Z,.006,.006,.52,'#b9bdbb',6);b.cyl(.205,.53,-.225+Z,.014,.012,.07,'#1d1f22',7);b.cyl(-.2,.17,-.21+Z,.027,.027,.16,'#48606c',9);b.cyl(-.2,.262,-.21+Z,.016,.016,.03,'#22272a',7);break;
    default:body([[.0,.12,.055,-.2],[.03,.15,.085,-.208],[.13,.162,.1,-.214],[.26,.16,.1,-.214],[.35,.146,.088,-.207],[.4,.11,.06,-.198]]);body([[.33,.158,.105,-.21],[.395,.15,.092,-.204],[.43,.1,.06,-.196],[.44,.04,.03,-.196]],vary(p,.68,.2));body([[.045,.095,.03,-.325],[.07,.112,.046,-.325],[.18,.11,.044,-.322],[.215,.085,.022,-.312]],q,10,.6);side(vary(p,.76,.2),.184,.03,.195);b.j=0;
      box(0,.185,-.368,.19,.05,.01,dk(.76),0,-.06);for(const s of[-1,1]){box(s*.075,.24,-.321,.02,.3,.008,bk,0,.04);box(s*.075,.33,-.328,.032,.022,.012,M);box(s*.075,.2,-.376,.018,.05,.008,bk)}roll(.495,-.2,o.roll||'#857650');b.cyl(.197,.25,-.2+Z,.027,.027,.16,'#48606c',9);b.cyl(.197,.342,-.2+Z,.016,.016,.03,'#22272a',7);bev(-.19,.27,-.2,.04,.07,.06,'#7a5a38')}
  b.j=0;b.t=''}
// what is left where somebody without a backpack fell: their things, tied up in a cloth
MORE_MODELS.bundle=b=>{b.j=.12;b.loft([[-.1,.12,.11,0],[-.07,.19,.17,0],[.02,.2,.18,0],[.09,.13,.12,0],[.12,.05,.05,0],[.14,.04,.04,0],[.18,.09,.08,0]],'#7d6a4a',11);b.j=0;b.cyl(0,.13,0,.052,.052,.022,'#3a3527',9);for(const s of[-1,1])b.bev(s*.09,.17,.0,.1,.02,.06,'#8b7853',0,0,s*.5);return b};
