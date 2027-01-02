// ---------- the wardrobe: everything that can be worn, from hats to boots ----------
// The same code builds a piece of clothing on the survivor, in the picture in the backpack and where it lies on the ground,
// so what you find always looks like what you put on. models.js marks each triangle with the slot it belongs to (b.t).
// Slots. Saves and the network use this order: add new ones last.
const WSLOT=['b','h','v','f','e','g','l','s','p'],WNAME={p:'Back',h:'Head',e:'Eyes',f:'Face',b:'Body',v:'Vest',g:'Hands',l:'Legs',s:'Feet'};
const noWear=()=>Object.fromEntries(WSLOT.map(s=>[s,'']));
const wearSum=(w,f)=>{let n=0;if(w)for(const s of WSLOT)if(w[s])n+=ITEMS[w[s]]?.[f]||0;return n};
const CAMO={wood:['#4c5a35','#39452a','#6b5c3a','#2b2f22'],sand:['#b39f76','#9b8459','#c9b88f','#7d6a49'],city:['#8a8d8c','#5f6465','#a9acaa','#3b3f41'],leaf:['#6d5f3c','#4d5a33','#8a7a4e','#3f3a26']};

// ---------- how each kind is built ----------
// a brim all the way round. up: how far it bends up at the sides (>0) or hangs down in front and behind
function brim(b,y,rx,rz,wx,wz,c,up=0,dz=-.005){const n=16,v=[],u=[],P=(i,o,h)=>{const a=i/n*Math.PI*2,s=Math.sin(a),q=Math.cos(a);return[s*(o?wx:rx),y+(o?-.014+up*Math.abs(s)**3:.006)+h,q*(o?wz:rz)+dz]};
  for(let i=0;i<n;i++){const A=P(i,0,0),B=P(i+1,0,0),C_=P(i,1,0),D=P(i+1,1,0),a=P(i,0,-.008),d=P(i+1,0,-.008),e=P(i,1,-.008),f=P(i+1,1,-.008);v.push(...A,...C_,...D,...A,...D,...B,...C_,...e,...f,...C_,...f,...D);u.push(...a,...f,...e,...a,...d,...f)}b.add(tri(v),ID,shade(c,.92));b.add(tri(u),ID,shade(c,.6))}
function headWear(b,o,{hr,shell,front,vary}){const H=o.hc,dk=q=>shade(H,q),crown=(R,c=vary(H,.84,.24))=>{b.j=.03;b.loft(R,c,12,ID,.92);b.j=0};
  const band=(y0,y1,g,c)=>b.loft([[y0,.094+g,.11+g,-.005],[y1,.094+g,.11+g,-.006]],c,12,ID,.92,false);
  const peak=(c,w=.033,len=.088,y=.183)=>{for(let i=0;i<5;i++){const x=(i-2)*w,q=.012*(1-(i-2)**2/4);b.box(x,y+q,.145-(i-2)**2*.005,w+.002,.009,len,shade(c,.9+i%2*.1),0,.18,-(i-2)*.13)}};
  b.t='h';switch(o.hk){
    case'boonie':crown([[.178,.095,.11,-.005],[.23,.094,.108,-.006],[.272,.085,.098,-.008],[.286,.05,.06,-.01],[.289,.01,.012,-.01]]);brim(b,.184,.09,.104,.158,.172,H,-.022);band(.19,.208,.004,dk(.62));break;
    case'cowboy':crown([[.18,.095,.112,-.004],[.25,.09,.108,-.005],[.3,.074,.1,-.006],[.318,.045,.08,-.006],[.308,.014,.05,-.006]]);brim(b,.184,.09,.106,.185,.19,H,.05);band(.19,.212,.005,shade('#2b1f16',1));b.bev(.1,.201,0,.008,.016,.022,'#c2a052');break;
    case'straw':crown([[.18,.094,.11,-.004],[.25,.09,.105,-.006],[.276,.07,.085,-.006],[.28,.01,.012,-.006]],(r,i)=>shade(H,.86+(r+i)%2*.14));brim(b,.184,.09,.105,.175,.19,H,-.012);band(.19,.215,.004,shade('#7a2f28',1));break;
    case'flat':crown([[.178,.096,.112,-.004],[.215,.105,.128,.004],[.262,.095,.118,.002],[.284,.055,.075,-.004],[.288,.01,.012,-.004]]);peak(o.hc,.029,.06,.181);b.ball(0,.289,-.004,.008,dk(.7));break;
    case'police':crown([[.178,.094,.109,-.005],[.214,.097,.113,-.004]],shade('#15181d',1));crown([[.214,.1,.116,-.004],[.254,.13,.146,.004],[.274,.124,.138,-.002],[.288,.06,.07,-.006],[.289,.01,.01,-.006]]);peak('#121416',.032,.07,.178);b.bev(0,.232,.131,.034,.038,.012,'#c9a94a',0,-.3);b.box(0,.197,.112,.13,.008,.008,'#c9a94a');break;
    case'beret':{b.j=.04;b.loft([[.176,.096,.111,-.005],[.198,.097,.113,-.006]],shade('#1d1f1c',1),12,ID,.92,false);b.loft([[.19,.098,.114,-.006,0],[.242,.122,.134,-.006,-.014],[.274,.114,.124,-.01,-.024],[.29,.06,.07,-.012,-.026],[.292,.01,.01,-.012,-.026]],vary(H,.86,.2),12,ID,.95);b.j=0;b.bev(.045,.222,.108,.028,.034,.01,'#c9a94a',.35,-.1);break}
    case'ushanka':{const F=o.fur||'#5a4634',fur=(r,i)=>shade(F,.8+hash(r*3+i,9)*.4);b.j=.09;b.loft([[.168,.1,.114,-.006],[.18,.116,.13,-.006],[.222,.118,.133,-.007],[.238,.1,.116,-.008]],fur,13,ID,.92);b.j=.03;b.loft([[.23,.1,.116,-.008],[.272,.088,.102,-.01],[.292,.05,.06,-.012],[.295,.01,.01,-.012]],vary(H,.84,.2),12,ID,.92);b.j=0;
      b.loft([[.172,.07,.024,.112],[.2,.08,.03,.116],[.25,.07,.024,.108],[.262,.05,.012,.1]],fur,9);for(const s of[-1,1]){b.loft([[.045,.012,.03,.0],[.075,.02,.046,-.004],[.13,.024,.054,-.008],[.18,.022,.056,-.008]],fur,9,mat4(s*.104,0,-.008,1,1,1,0,0,s*.06));b.box(s*.09,.03,.006,.006,.05,.01,'#2b241c',0,0,s*.2)}break}
    case'hard':crown([[.18,.102,.118,-.004],[.23,.1,.116,-.006],[.275,.078,.092,-.008],[.302,.035,.042,-.01],[.305,.01,.01,-.01]],(r,i)=>shade(H,.94+i%2*.08));b.bev(0,.268,-.008,.03,.07,.19,dk(1.05));peak(H,.034,.07,.18);brim(b,.184,.1,.116,.118,.134,H,0);b.box(0,.225,.113,.05,.03,.008,'#e9e6dc',0,-.15);for(const s of[-1,1])b.box(s*.09,.1,.0,.006,.14,.012,'#2b2b28',0,.1,s*-.16);break;
    case'fire':crown([[.18,.104,.122,-.004],[.235,.1,.117,-.006],[.28,.078,.09,-.008],[.305,.03,.036,-.01],[.308,.01,.01,-.01]]);b.bev(0,.28,-.01,.024,.07,.2,dk(.8));for(const a of[-.8,.8])b.bev(Math.sin(a)*.05,.272,-.01+Math.cos(a)*.03,.014,.05,.15,dk(.8),a*.6,0,-a*.5);brim(b,.186,.1,.116,.13,.145,H,0);b.loft([[.168,.1,.06,-.15],[.19,.085,.05,-.12]],dk(.85),10,ID,.9);b.bev(0,.25,.122,.07,.09,.014,'#d8d2c0',0,-.2);b.box(0,.25,.131,.034,.05,.004,'#a8281f',0,-.2);band(.196,.212,.011,'#e3d94a');break;
    case'moto':{b.j=0;b.loft([[-.03,.088,.098,.008],[.0,.108,.128,.008],[.05,.116,.142,.01],[.11,.12,.142,.005],[.118,.12,.14,.004]],(r,i)=>shade(H,.86+hash(r,i)*.14),14,ID,.95,false);b.loft([[.118,.12,.14,.004],[.192,.121,.137,-.001]],(r,i)=>front(i,3)||i>=10&&i<11?null:shade(H,.9),14,ID,.95,false);
      b.loft([[.114,.118,.143,.006],[.155,.119,.146,.006],[.196,.118,.138,.0]],(r,i)=>i<=3||i>=11?shade('#1b2a30',r?1.5:1):null,14,ID,.95,false);b.loft([[.19,.122,.138,-.002],[.24,.114,.13,-.006],[.285,.088,.1,-.01],[.313,.04,.05,-.012],[.318,.01,.01,-.012]],(r,i)=>shade(H,.9+hash(r+4,i)*.14),14,ID,.95);
      b.bev(0,.255,.006,.045,.13,.226,shade(o.hc2||'#e9e6dc',.95));b.bev(0,.045,.148,.06,.03,.02,'#17191b');for(const s of[-1,1])b.cyl(s*.121,.155,.0,.02,.02,.012,'#2a2d2f',10,1,0,Math.PI/2);break}
  }
  // ---- face ----
  const M=o.fc;b.t='f';switch(o.fk){
    case'band':case'wrap':{b.j=.07;shell(.0125,.03,.119,(r,i)=>shade(M,.82+hash(r+i,2)*.3),(r,i)=>i>3&&i<9);b.j=0;b.add(tri([-.071,.119,.093,0,.129,.126,0,.06,.12, 0,.129,.126,.071,.119,.093,0,.06,.12, -.071,.119,.093,0,.06,.12,-.045,.04,.092, 0,.06,.12,.071,.119,.093,.045,.04,.092, -.045,.04,.092,0,.06,.12,0,-.005,.104, 0,.06,.12,.045,.04,.092,0,-.005,.104]),ID,shade(M,1.08));
      if(o.fk==='band')b.bev(0,.07,-.097,.04,.03,.03,M);else shell(.013,.03,.119,(r,i)=>shade(M,.75+hash(r+i,2)*.3),(r,i)=>i<4||i>8);break}
    case'bala':{const c=vary(M,.84,.24);shell(.009,.118,.3,c,(r,i)=>r<6&&front(i,r<5?2:2));break}
    case'surg':b.add(tri([-.066,.116,.094,0,.13,.126,0,.07,.126, 0,.13,.126,.066,.116,.094,0,.07,.126, -.066,.116,.094,0,.07,.126,-.056,.045,.092, 0,.07,.126,.066,.116,.094,.056,.045,.092, -.056,.045,.092,0,.07,.126,0,.012,.104, 0,.07,.126,.056,.045,.092,0,.012,.104]),ID,shade(M,1));for(const s of[-1,1])for(const y of[.112,.06])b.box(s*.077,y+.014,.05,.003,.005,.1,'#e6e6e0',s*-.1,s?.2*(y>.1?-1:1)*-.6:0);break;
    case'resp':b.loft([[.018,.03,.03,.085],[.045,.046,.045,.092],[.09,.04,.045,.092],[.13,.018,.028,.1]],shade(M,1),10);for(const s of[-1,1]){b.cyl(s*.06,.05,.118,.03,.03,.03,'#b9479a',12,1,Math.PI/2-.2,0,s*.65);b.cyl(s*.069,.05,.131,.02,.02,.01,'#dcd6e0',12,1,Math.PI/2-.2,0,s*.65)}b.loft([[.088,.091,.107,-.002],[.1,.091,.107,-.003]],shade('#26282a',1),12,ID,.9,false);break;
    case'gas':shell(.013,-.02,.2,(r,i)=>shade(M,.85+hash(r+i,4)*.2),(r,i)=>i>3&&i<9);b.bev(0,.115,.115,.05,.075,.045,shade(M,.95));for(const s of[-1,1]){b.cyl(s*.039,.15,.108,.032,.036,.022,shade(M,.6),12,1,Math.PI/2,0,s*.22);b.cyl(s*.041,.15,.12,.026,.026,.005,'#6f98a3',12,1,Math.PI/2,0,s*.22)}
      b.cyl(0,.05,.14,.034,.034,.05,'#5d6748',12,1,Math.PI/2+.35);b.cyl(0,.041,.166,.026,.026,.006,'#22261e',12,1,Math.PI/2+.35);b.cyl(-.062,.06,.1,.02,.022,.03,shade(M,.7),10,1,Math.PI/2,0,-.9);for(const y of[.1,.19])b.loft([[y,.092,.109,-.004],[y+.014,.092,.109,-.005]],shade(M,.6),12,ID,.9,false);break;
    case'hockey':shell(.017,.0,.225,(r,i)=>shade(M,.95+hash(r+i,4)*.07),(r,i)=>i>2&&i<10);b.bev(0,.118,.122,.03,.06,.026,M);for(const s of[-1,1]){b.bev(s*.037,.15,.11,.04,.024,.014,'#17191b');b.box(s*.037,.19,.107,.012,.035,.008,'#a8281f',s*.3,0,s*.5);for(let i=0;i<3;i++)b.box(s*(.014+i*.016),.062+i*.012,.113-i*.005,.006,.006,.006,'#17191b',s*.3)}b.loft([[.12,.093,.108,-.003],[.135,.093,.108,-.003]],shade('#17191b',1),12,ID,.9,false);break;
  }
  // ---- eyes ----
  const E=o.ec;b.t='e';switch(o.ek){
    case'sun':for(const s of[-1,1]){b.bev(s*.036,.149,.11,.056,.034,.008,E);b.box(s*.036,.151,.1145,.046,.022,.001,'#2b3b46');b.box(s*.081,.156,.052,.004,.008,.114,E)}b.box(0,.158,.112,.018,.006,.006,E);break;
    case'pilot':for(const s of[-1,1]){b.cyl(s*.037,.146,.112,.025,.025,.004,'#3d5a4a',10,1,Math.PI/2,0,s*.12);b.cyl(s*.037,.146,.1105,.0275,.0275,.003,E,10,1,Math.PI/2,0,s*.12);b.box(s*.081,.158,.052,.003,.005,.114,E)}b.box(0,.161,.112,.03,.004,.004,E);b.box(0,.15,.113,.018,.004,.004,E);break;
    case'specs':for(const s of[-1,1]){for(const[x,y,w,h]of[[0,.018,.05,.006],[0,-.016,.05,.006],[-.024,0,.006,.038],[.024,0,.006,.038]])b.box(s*.035+x,.15+y,.11,w,h,.007,E);b.box(s*.035,.15,.108,.044,.03,.002,o.el||'#9db4bb');b.box(s*.081,.156,.052,.004,.008,.114,E)}b.box(0,.154,.111,.02,.005,.005,E);break;
    case'ski':b.loft([[.14,.097,.113,-.004],[.166,.098,.114,-.005]],E,12,ID,.92,false);b.loft([[.112,.056,.02,.1],[.124,.074,.03,.096],[.17,.074,.03,.096],[.184,.056,.02,.098]],shade(E,1.1),10,ID,.7);b.loft([[.126,.06,.024,.106],[.15,.066,.025,.107],[.169,.06,.024,.106]],shade(o.el,1),10,ID,.7);break;
  }b.t=''}
// what goes on top of a shirt or a jacket, and vests other than the armoured ones
function chestWear(b,o,{tor,over,w,vary}){b.t='b';const J=o.jacket,g=J?.022:.004,ring=(y0,y1,k,c)=>{const R=y=>{let i=0;while(i<tor.length-2&&tor[i+1][0]<y)i++;const p=tor[i],q=tor[i+1],t=(y-p[0])/(q[0]-p[0]);return[y,lerp(p[1],q[1],t)+k,lerp(p[2],q[2],t)+k+.004,lerp(p[3],q[3],t)]};b.loft([R(y0),R(y1)],c,12,ID,.84,false)};
  if(o.band){const[a,c]=o.band;for(const y of[.12,.26]){ring(y-.008,y+.036,g+.003,shade(a,1.1));ring(y+.006,y+.022,g+.006,shade(c,1.25))}}
  if(o.chest)ring(.19,.27,g,shade(o.chest,1));
  if(o.print){b.bev(0,.27,.123*w,.09,.075,.01,o.print,0,-.02);b.box(0,.27,.129*w,.05,.016,.004,shade(o.shirt,.6));b.box(0,.252,.129*w,.066,.01,.004,shade(o.shirt,.6))}
  if(o.stripe)for(let i=0;i<6;i++)ring(.02+i*.066,.045+i*.066,.004,shade(o.stripe,1));
  if(o.knit)for(let i=0;i<4;i++)ring(.3+i*.022,.311+i*.022,.004,shade(i%2?o.shirt:o.knit,i%2?1.15:1));
  if(o.collarc)b.loft([[.44,.094,.084,-.008],[.5,.078,.08,.002],[.515,.07,.072,.004]],shade(o.collarc,.9),10,ID,.92,false);
  if(o.puff){const k=o.vest||o.vk?.021:.03;for(let i=0;i<5;i++){const y=-.05+i*.092;b.loft([0,.25,.75,1].map((t,q)=>{const Y=y+t*.088;let j=0;while(j<tor.length-2&&tor[j+1][0]<Y)j++;const p=tor[j],u=tor[j+1],f=clamp((Y-p[0])/(u[0]-p[0]),0,1),e=q===0||q===3?.018:k;return[Y,lerp(p[1],u[1],f)+e,lerp(p[2],u[2],f)+e+.004,0]}),(r,a)=>shade(J,(r===1?1:.8)+hash(i,a)*.12),12,ID,.84,false)}b.box(0,.19,.146*w,.014,.42,.014,'#26282a',0,-.03);b.loft([[.43,.105,.095,-.008],[.5,.1,.098,-.004],[.53,.088,.088,0]],vary(J,.85,.2),12,ID,.92,false)}
  if(o.rib){b.loft([[-.14,.15*w,.113*w,0],[-.085,.158*w,.12*w,0]],shade(o.rib,1),12,ID,.84,false);b.loft([[.44,.1,.092,-.01],[.5,.083,.082,0]],shade(o.rib,1),11,ID,.92,false)}
  if(o.zip)for(const s of[-1,1]){b.box(s*.05,.2,.138*w,.006,.38,.006,'#b9bdbb',0,-.03,s*.07);b.box(s*.1,.16,.135*w,.05,.006,.006,'#b9bdbb',s*.3,0,s*.5);b.bev(s*.17*w,.432,-.004,.07,.014,.06,shade(J,.7),0,0,s*-.45)}
  if(o.lapel)for(const s of[-1,1])b.add(tri([s*.02,.16,.135,s*.03,.46,.088,s*.095,.4,.118,s*.02,.16,.135,s*.095,.4,.118,s*.075,.33,.137]),ID,shade(J,1.25));
  if(o.badge){b.bev(.058,.33,.143*w,.032,.038,.01,o.badge,.2);b.box(-.058,.325,.146*w,.05,.016,.006,'#e9e6dc',-.3)}
  if(o.cross){b.bev(-.056,.34,.142*w,.046,.046,.008,'#eceae0',-.2);b.box(-.056,.34,.147*w,.034,.01,.006,'#b8281f',-.2);b.box(-.056,.34,.147*w,.01,.034,.006,'#b8281f',-.2);b.bev(0,.28,-.14*w,.12,.12,.01,'#eceae0');b.box(0,.28,-.146*w,.085,.026,.008,'#b8281f');b.box(0,.28,-.146*w,.026,.085,.008,'#b8281f')}
  if(o.backc)b.bev(0,.3,-.137*w,.2,.06,.012,o.backc);
  if(o.ghil)for(let i=0;i<110;i++){const a=hash(i,1)*6.283,y=-.1+hash(i,5)*.56,R=y>.4?.13:.185,l=.07+hash(i,9)*.07;ragStrip(b,Math.sin(a)*R*w,y,Math.cos(a)*(R-.045)*w,a,l,GHIL[i%GHIL.length])}
  b.t='v';const v=o.vc;if(o.vk==='hivis'||o.vk==='hunt'){const H=o.vk==='hunt',V=over(.024,-.06,.412,(r,i)=>shade(v,(H?.82:.95)+hash(r,i)*.14),(r,i)=>i===0||r>4&&(i===3||i===2||i===8||i===9)||r>5&&!(i===1||i===10||i===4||i===7||i===5||i===6));void V;
    for(const s of[-1,1])b.loft([[-.03,.036*w,.105,0],[.004,.04*w,.112,0],[.02,.03*w,.09,0]],shade(v,.85),8,mat4(s*.098*w,.425,-.004,1,1,1,0,0,s*-.42),.6);
    if(H){for(const s of[-1,1])for(const[y,h]of[[.05,.1],[.17,.085],[.29,.07]]){b.bev(s*.092,y,.146*w-(y>.2?.006:0),.08,h,.03,shade(v,.92),s*.3);b.box(s*.094,y+h*.32,.163*w-(y>.2?.006:0),.076,h*.3,.008,shade(v,.7),s*.3)}b.bev(0,.12,-.142*w,.22,.16,.025,shade(v,.85))}
    else{for(const y of[.09,.22])ring(y,y+.04,.029,'#d9dcd6');for(const s of[-1,1])b.box(s*.1*w,.34,.137*w,.032,.18,.006,'#d9dcd6',s*.2,-.1)}}
  if(o.press){b.bev(0,.3,.158*w,.17,.055,.014,'#eceae0');for(let i=0;i<5;i++)b.box((i-2)*.028,.3,.167*w,.014,.03,.004,'#1f3f6b');b.bev(0,.3,-.146*w,.17,.055,.014,'#eceae0')}
  b.t='b'}
const GHIL=['#55602f','#6f6a3a','#3f4a26','#8a7a48','#4d4327'];
// one strip of rag or grass hanging from a ghillie suit
function ragStrip(b,x,y,z,a,l,c){b.add(tri([-.013,0,0,.013,0,0,.004,-l,.022,-.013,0,0,.004,-l,.022,-.01,-l*.8,.016]),mat4(x,y,z,1,1,1,a,0,0),shade(c,.8+hash(x*9,y)*.5))}
function sleeveWear(b,o,{S,s,a,cs}){b.t='b';const J=o.jacket;
  const both=(f)=>{b.on(S);f(0);b.on(S+'e');f(1)};
  if(o.band)both(e=>{const[p,c]=o.band,y=e?-.17:-.16,r=e?.041:.055;b.loft([[y-.02,r*a+.003,r*a+.006,.001],[y+.02,(r+.003)*a+.003,(r+.003)*a+.006,.001]],shade(p,1.1),10,ID,.94,false);b.loft([[y-.007,r*a+.006,r*a+.009,.001],[y+.007,(r+.001)*a+.006,(r+.001)*a+.009,.001]],shade(c,1.25),10,ID,.94,false)});
  if(o.side)both(e=>{for(const q of[-1,1])b.box(s*(e?.046:.06)*a,e?-.12:-.14,q*.011,.008,e?.22:.27,.009,o.side,0,0,s*(e?.05:-.04))});
  if(o.puff)both(e=>{const L=e?[[-.245,-.16,.043],[-.155,-.075,.05],[-.07,.01,.05]]:[[-.285,-.195,.052],[-.19,-.1,.058],[-.095,-.01,.064]];for(const[y0,y1,r]of L)b.loft([[y0,(r-.006)*a,(r-.004)*a,.001],[y0+.022,(r+.007)*a,(r+.01)*a,.001],[y1-.022,(r+.007)*a,(r+.01)*a,.001],[y1,(r-.006)*a,(r-.004)*a,.001]],(q,i)=>shade(J,(q===1?1:.8)+hash(i,y0)*.12),10,ID,.94,false)});
  if(o.rib){b.on(S+'e');b.loft([[-LOA-.006,.036*a,.038*a,0],[-LOA+.03,.043*a,.045*a,0]],shade(o.rib,1),10,ID,.94,false)}
  if(o.badge&&!o.band){b.on(S);b.bev(s*.061*a,-.09,0,.01,.05,.045,o.backc||o.badge)}
  if(o.slv){b.on(S);b.loft([[-.2,.049*a,.052*a,0],[-.1,.058*a,.061*a,.001],[-.03,.0615*a,.069*a,.001]],cs,10,ID,.94,false)}
  if(o.ghil)both(e=>{for(let i=0;i<16;i++){const q=hash(i,e+7)*6.283,r=(e?.046:.06)*a;ragStrip(b,Math.sin(q)*r,(e?-.02:.01)-hash(i,3+e)*.2,Math.cos(q)*r,q,.06+hash(i,2)*.05,GHIL[(i+e)%GHIL.length])}});
  b.on(S+'e')}
const LOWSHOE={sneak:1,dress:1,run:1};
function legWear(b,o,{S,s,a,sn,th}){b.t='l';const line=R=>{b.j=0;b.loft(R.map(r=>[r[0],r[1]*1.04+.002,r[2]*1.04+.002,r[3]]),(r,i)=>i===(s>0?3:8)?shade(o.pside,.9+r%2*.1):null,11,ID,.92,false)},thigh=f=>{b.on(S);f();b.on(S+'k')};
  if(o.pband){const[p,c]=o.pband;for(const y of[-.235,-.18]){b.loft([[y-.016,.06*a,.071*a,-.014],[y+.016,.061*a,.073*a,-.014]],shade(p,1.1),11,ID,.92,false);b.loft([[y-.006,.062*a,.073*a,-.014],[y+.006,.063*a,.075*a,-.014]],shade(c,1.25),11,ID,.92,false)}}
  if(o.pside){thigh(()=>{line(th)});line(sn)}
  if(o.quilt)for(let i=0;i<3;i++){b.loft([[-.3+i*.1,.061*a,.069*a,-.013],[-.285+i*.1,.061*a,.07*a,-.013]],shade(o.pants,.55),11,ID,.92,false)}
  if(o.ghil){thigh(()=>{for(let i=0;i<20;i++){const q=hash(i,4)*6.283;ragStrip(b,Math.sin(q)*.076*a,-.0-hash(i,6)*.36,Math.cos(q)*.084*a,q,.07+hash(i,2)*.05,GHIL[i%GHIL.length])}});for(let i=0;i<20;i++){const q=hash(i,8)*6.283;ragStrip(b,Math.sin(q)*.057*a,-.02-hash(i,1)*.26,Math.cos(q)*.065*a-.01,q,.06+hash(i,2)*.05,GHIL[(i+2)%GHIL.length])}}}
// shoes and boots. bk: the kind, boot: leather, sole, lace: laces and trim
function footWear(b,o,{S,s,vary,sk}){const F=()=>onFoot(b,S),L=()=>b.on(S+'k');const c=o.boot,k=o.bk,bc=vary(c,.88,.2,s),so=o.sole||'#191613',la=o.lace||'#94876a',low=LOWSHOE[k];
  const foot=(w=0)=>{F();b.loft([[-.474,.046+w,.128+w,.046],[-.45,.05+w,.13+w,.045],[-.42,.046+w,.108+w,.034],[-.392,.04+w,.07+w,.01],[-.37,.034+w,.045+w,-.004]],bc,11,ID,.74);L()},sole=(h=.02,w=0,q=1)=>{F();b.loft([[-.492,.052+w,.136+w,.045],[-.492+h,.0525+w,.136+w,.045]],shade(so,q),11,ID,.74);L()};
  const laces=(n,y0,dy,z0)=>{for(let i=0;i<n;i++)b.box(0,y0+i*dy,z0-i*(low?.02:.008)-(i&&!low?.012:0),.044,.006,.008,la,0,-.3-(low?.5:0))};
  if(low){if(o.shorts){b.t='';b.loft([[-.4,.04,.046,-.008],[-.33,.046,.052,-.009]],shade('#dcd9cf',1),10,ID,.92,false);b.t='s'}
    F();b.loft([[-.474,.047,.13,.046],[-.45,.051,.131,.045],[-.425,.047,.108,.034],[-.4,.046,.078,.01],[-.378,.047,.056,-.008]],bc,11,ID,.76);b.loft([[-.392,.049,.06,-.008],[-.372,.05,.06,-.01]],shade(c,.6),10,ID,.9,false);
    if(k==='dress'){sole(.016);F();b.box(0,-.482,-.06,.09,.022,.06,so);b.box(0,-.425,.1,.05,.005,.03,shade(c,1.9),0,.5);laces(3,-.416,.012,.088)}
    else{sole(k==='run'?.036:.03,.003);F();b.bev(0,-.455,.155,.072,.03,.04,la);laces(4,-.43,.012,.108);for(const q of[-1,1]){if(k==='run'){b.box(q*.05,-.43,.04,.006,.012,.09,la,0,.4);b.box(q*.05,-.43,.02,.006,.012,.08,la,0,.6)}else b.box(q*.051,-.436,.03,.006,.012,.1,la,0,.15)}b.box(0,-.4,-.066,.03,.05,.012,la)}return}
  if(k==='welly'){b.loft([[-.44,.05,.062,-.004],[-.37,.055,.064,-.01],[-.28,.066,.074,-.013],[-.18,.073,.087,-.015],[-.15,.075,.089,-.015]],bc,11,ID,.92);foot(.003);sole(.024,.003,1);b.loft([[-.168,.077,.091,-.015],[-.148,.077,.091,-.015]],shade(o.lace||c,o.lace?1.1:.7),11,ID,.92,false);if(o.lace)b.loft([[-.3,.067,.076,-.013],[-.27,.069,.079,-.013]],shade(o.lace,1.1),11,ID,.92,false);F();b.bev(0,-.452,.142,.074,.045,.055,shade(c,.78));return}
  if(k==='cowboy'){b.loft([[-.44,.048,.06,-.006],[-.37,.05,.057,-.01],[-.28,.063,.07,-.013],[-.19,.072,.085,-.015],[-.165,.073,.088,-.015]],bc,11,ID,.92);F();b.loft([[-.474,.044,.136,.05],[-.45,.047,.136,.049],[-.42,.044,.108,.034],[-.392,.04,.07,.01]],bc,11,ID,.85);sole(.014,-.004);F();b.box(0,-.475,-.065,.075,.036,.06,so);L();for(const q of[-1,1]){b.box(q*.066,-.26,-.012,.008,.12,.02,la,0,0,q*-.1);b.box(q*.073,-.165,-.012,.01,.05,.03,shade(c,1.3))}return}
  // laced boots: hiking, work, army, winter
  const top=k==='hike'?-.315:k==='work'?-.3:-.262;b.loft([[-.43,.046,.058,-.006],[-.36,.051,.058,-.01],[top,.059,.065,-.012]],bc,10,ID,.9);foot(k==='winter'?.004:0);
  sole(k==='work'?.034:.026,.002);F();if(k==='work')b.box(0,-.478,-.07,.09,.03,.06,so);if(k!=='work')b.bev(0,-.452,.142,.07,.04,.05,shade(k==='hike'?so:c,.8));L();laces(Math.round((top+.415)/.026),-.408,.026,.078);
  if(k==='winter'){b.j=.1;b.loft([[top-.02,.064,.07,-.012],[top,.076,.083,-.012],[top+.03,.076,.083,-.012],[top+.045,.064,.07,-.012]],(r,i)=>shade('#cfc4ad',.8+hash(r,i)*.3),11,ID,.92);b.j=0}else b.loft([[top-.012,.061,.067,-.012],[top+.01,.063,.069,-.012]],shade(k==='hike'?la:c,.72),10,ID,.9,false);
  if(k==='hike')F();if(k==='hike')for(const q of[-1,1])b.box(q*.05,-.425,.03,.008,.014,.1,la,0,.2)}

// ---------- the same piece on its own ----------
const wearGeo=new Map(),WMID={h:[0,1.72,0],f:[0,1.62,.03],e:[0,1.7,.08]};
// keep only the triangles of one slot, standing upright round its own middle
function partOf(b,t){const p=[],n=[],c=[],H=BPOS[5][0],g=new THREE.BufferGeometry();b.tg.forEach((q,i)=>{if(q!==t)return;for(let j=i*9;j<i*9+9;j++){let x=b.p[j];if(j%3===0){if(t==='g'){const s=Math.sign(b.p[i*9]);x-=s*(Math.abs(H)-.075)}else if(t==='s')x*=.9}p.push(x);n.push(b.n[j]);c.push(b.c[j])}});
  g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeBoundingBox();const m=g.boundingBox.getCenter(new THREE.Vector3());g.translate(-m.x,-m.y,-m.z);g.userData.mid=m.toArray();return g}
// lie: as it lies on the ground. Otherwise upright, for the picture
function wearPart(k,lie){const id=k+(lie?1:0);let g=wearGeo.get(id);if(!g){const t=ITEMS[k].wear;
    g=buildBody({skin:'#b98461',shirt:'#3a3a36',pants:'#33312c',plain:1,tuck:1,seed:11,...wearLook({[t]:k}),...(t==='b'?{tuck:undefined}:{}),only:t});
    if(t==='p')g.rotateY(Math.PI);if(lie){if('blvg'.includes(t)){g.rotateX(-Math.PI/2);g.scale(1,t==='g'?.8:.42,1);if(t==='l')g.scale(1,1,.82)}g.computeBoundingBox();g.translate(0,-g.boundingBox.min.y-.1,0);g.computeVertexNormals()}wearGeo.set(id,g)}
  const m=new THREE.Mesh(g,CMAT);m.castShadow=m.receiveShadow=true;return m}
// on a shelf shirts and trousers lie folded
function foldModel(k){const d=ITEMS[k],L=wearLook({[d.wear]:k}),top=d.wear==='b',c=top?L.jacket||L.shirt||'#55554e':L.pants,b=new Build(),q=(i,s)=>shade(Array.isArray(c)?c[i%c.length]:c,s);
  for(let i=0;i<4;i++)b.bev(0,i*.026,0,.3-i*.006,.03,.25-i*.006,q(i,.86+i*.06));if(Array.isArray(c))for(let i=0;i<9;i++)b.bev((hash(i,2)-.5)*.22,.093,(hash(i,6)-.5)*.17,.07,.008,.05,q(i+1,1),hash(i,4)*3);
  if(top){b.bev(0,.1,-.07,.13,.03,.07,q(0,.8));const t=L.plaid||L.stripe||L.chest||L.band?.[0];if(t)for(const x of[-.08,0,.08])b.box(x,.096,.02,.022,.004,.2,t);else b.box(0,.096,.03,.012,.004,.17,shade('#cbc4b2',1))}else{b.box(0,.096,0,.006,.004,.22,q(0,.6));b.box(0,.095,-.11,.24,.008,.02,'#2b2419')}return mesh(b)}

// ---------- what there is ----------
// warm: degrees, dry: how much rain it keeps off, pk: pockets (spaces), arm: armour, tough: chance to stop a bite from bleeding,
// leg: chance to save a leg from breaking, quiet: softer steps, run: less tiring to run in, hide: harder to spot (below 0: easier), rag: cloth you get from it
const WGROUP={};
// variants: [key, what goes in front of the name, colours that fill {c:…} in the look]
function wear(slot,name,look,stat,places,variants){for(const[k,pre,c={}]of variants){
    ITEMS[k]={n:pre?pre+' '+name:name,wear:slot,val:12,...stat,...(c.stat||{})};WLOOK[k]=Object.fromEntries(Object.entries({...look,...c}).filter(e=>e[0]!=='stat'));
    for(const[g,w]of Object.entries(places))(WGROUP[g]??=[]).push([k,w/variants.length]);if(slot==='h'||slot==='e')ITEMS[k].hold=1}}
const col=f=>(k,pre,c,more)=>[k,pre,{[f]:c,...more}],S_=col('shirt'),J_=col('jacket'),H_=col('hc'),P_=col('pants'),B_=col('boot'),F_=col('fc'),V_=col('vest'),G_=col('glove');
const J2=(k,pre,c,more)=>[k,pre,{jacket:c,shirt:c,...more}];
// ---- head ----
wear('h','cap',{},{rag:1,val:6},{home:5,out:3,work:3,shop:4},[['cap1','black',{cap:'#26282a'}],['cap2','red',{cap:'#8e2f28'}],['cap3','blue',{cap:'#35537a'}],['cap4','tan',{cap:'#a08a5e'}],['cap5','green',{cap:'#4f6038'}]]);
wear('h','camo cap',{},{rag:1,val:8,hide:.03},{mil:3,out:2},[['capw','woodland',{cap:CAMO.wood}],['caps','desert',{cap:CAMO.sand}]]);
wear('h','wool hat',{},{warm:3,dry:.05,rag:1,val:12},{home:5,out:3,shop:3,mil:1},[['hat1','black',{beanie:'#2a2b2c'}],['hat2','grey',{beanie:'#8a8d8c'}],['hat3','green',{beanie:'#4a5a38'}],['hat4','yellow',{beanie:'#b8902f'}]]);
wear('h','boonie hat',{hk:'boonie'},{warm:1,dry:.1,hide:.03,rag:1,val:14},{mil:3,out:4,shop:2},[H_('boon1','olive','#5d6748'),H_('boon2','tan','#a8956c'),H_('boon3','camo',CAMO.wood)]);
wear('h','cowboy hat',{hk:'cowboy'},{warm:1,dry:.15,val:22},{out:2,home:1,shop:3},[H_('cow1','brown','#7a5232'),H_('cow2','black','#2b2827')]);
wear('h','straw hat',{hk:'straw'},{dry:.05,val:8},{out:3,home:1},[H_('straw','','#cdb06a')]);
wear('h','flat cap',{hk:'flat'},{warm:2,rag:1,val:12},{home:3,shop:3},[H_('flat1','grey','#777a78'),H_('flat2','brown','#6d5238')]);
wear('h','fur hat',{hk:'ushanka'},{warm:6,dry:.1,val:35},{mil:1.2,out:1.5,shop:2},[H_('ush1','grey','#6f757a',{fur:'#8d8a82'}),H_('ush2','green','#4f5a3a',{fur:'#4a3a2a'})]);
wear('h','beret',{hk:'beret'},{warm:1,rag:1,val:18},{mil:2.5,shop:1},[H_('ber1','green','#47583a'),H_('ber2','maroon','#6d2a30'),H_('ber3','black','#232426')]);
wear('h','hard hat',{hk:'hard'},{arm:.06,dry:.1,hide:-.03,val:16},{work:6,out:.6},[H_('hard1','yellow','#d9ae2c'),H_('hard2','orange','#cf6a24'),H_('hard3','white','#dedbd0')]);
wear('h','police cap',{hk:'police'},{warm:1,dry:.1,val:20},{pol:5},[H_('polcap','','#27364f')]);
wear('h','motorcycle helmet',{hk:'moto'},{arm:.13,warm:3,dry:.25,val:45},{out:1.6,home:1,work:1,bandit:2},[H_('moto1','black','#26282b',{hc2:'#8f9294'}),H_('moto2','red','#9c2f26'),H_('moto3','white','#d9d8d0',{hc2:'#2f5a8a'})]);
wear('h','firefighter helmet',{hk:'fire'},{arm:.12,warm:2,dry:.3,hide:-.04,val:50},{fire:5},[H_('fireh1','black','#2a2a2a'),H_('fireh2','red','#97281f')]);
wear('h','army helmet',{},{arm:.16,warm:1,dry:.2,val:70},{elite:3,mil:.8},[['helm1','black',{helmet:'#2b2e31'}],['helm2','camo',{helmet:CAMO.wood}],['helm3','desert',{helmet:'#a8926a'}]]);
// ---- face ----
wear('f','bandana',{fk:'band'},{warm:1,rag:1,val:6},{home:3,out:3,bandit:6,shop:2},[F_('band1','red','#97302a'),F_('band2','blue','#33548a'),F_('band3','black','#26272a'),F_('band4','green','#50613a')]);
wear('f','balaclava',{fk:'bala',hair:undefined,nohair:1},{warm:3,rag:1,val:14},{mil:2,bandit:5,out:1,pol:1},[['bala1','black',{mask:'#26262a',fc:'#26262a'}],['bala2','green',{mask:'#4d5a3a',fc:'#4d5a3a'}],['bala3','camo',{mask:CAMO.wood,fc:CAMO.wood}]]);
wear('f','scarf',{scf:1},{warm:3,rag:2,val:10},{home:4,shop:3},[['scarf1','red',{scarf:'#8e3a30'}],['scarf2','grey',{scarf:'#85878a'}],['scarf3','blue',{scarf:'#3b5578'}]]);
wear('f','desert scarf',{scf:1,fk:'wrap'},{warm:2,rag:2,hide:.03,val:16},{mil:2,out:1},[F_('shem1','tan','#b8a070',{scarf:'#b8a070'}),F_('shem2','green','#5a6844',{scarf:'#5a6844'})]);
wear('f','surgical mask',{fk:'surg'},{val:4,rag:1},{med:6,home:.5},[F_('surg','','#8fbcc4')]);
wear('f','dust mask',{fk:'resp'},{val:14},{work:4,fire:1},[F_('resp','','#4a4e50')]);
wear('f','gas mask',{fk:'gas'},{warm:2,dry:.05,arm:.03,val:40},{mil:1.6,elite:2,fire:3},[F_('gasm','','#34373a')]);
wear('f','hockey mask',{fk:'hockey'},{arm:.06,val:25},{home:.7,bandit:2,shop:.6},[F_('hockey','','#e2ddce')]);
// ---- eyes ----
wear('e','sunglasses',{ek:'sun',ec:'#141517'},{val:8},{home:3,out:2,shop:3},[['sung','']]);
wear('e','aviator glasses',{ek:'pilot',ec:'#c2a052'},{val:16},{home:1,out:1,mil:1.5,pol:2,shop:2},[['avia','']]);
wear('e','reading glasses',{ek:'specs',ec:'#3a2a1e'},{val:6},{home:2,med:1},[['specs','']]);
wear('e','safety glasses',{ek:'specs',ec:'#c9922c',el:'#d9d6a0'},{arm:.01,val:6},{work:3,med:1,fire:1},[['safeg','']]);
wear('e','ski goggles',{ek:'ski'},{warm:1,val:18},{out:1,home:1,shop:1.5},[['ski1','orange',{ec:'#26282b',el:'#d9762c'}],['ski2','blue',{ec:'#dedbd2',el:'#3f7fa8'}]]);
wear('e','combat goggles',{ek:'ski',ec:'#3a3f2c',el:'#6f7a6c'},{arm:.02,val:24},{mil:2.5,elite:2,pol:1},[['comg','']]);
// ---- body ----
const TEE={bare:1,plain:1,longs:undefined};
wear('b','T-shirt',TEE,{warm:0,rag:2,val:5},{home:7,shop:4},[S_('tee1','white','#dcd9cf'),S_('tee2','black','#2a2b2d',{print:'#c9c4b4'}),S_('tee3','red','#93312a'),S_('tee4','striped','#d9d5c8',{stripe:'#35537a'}),S_('tee5','green','#55663c')]);
wear('b','shirt',{},{warm:1,pk:1,rag:2,val:10},{home:5,shop:4},[S_('shi1','white','#dad7cc'),S_('shi2','blue','#6f8fae'),S_('shi3','denim','#465c7c')]);
wear('b','checked shirt',{},{warm:2,pk:1,rag:2,val:12},{home:6,out:3,work:2,shop:4},[S_('fla1','red','#93342c',{plaid:'#2b2624'}),S_('fla2','blue','#3f6188',{plaid:'#26303c'}),S_('fla3','green','#52683f',{plaid:'#2a3024'}),S_('fla4','black','#6d6c68',{plaid:'#262626'})]);
wear('b','hoodie',{hood:1,plain:1},{warm:3,pk:2,rag:3,val:18},{home:7,out:2,shop:4,bandit:2},[S_('hoo1','grey','#8b8d8c'),S_('hoo2','black','#2b2c2f'),S_('hoo3','red','#8c332c'),S_('hoo4','blue','#364f74'),S_('hoo5','green','#51623d')]);
wear('b','wool sweater',{plain:1},{warm:4,rag:3,val:18},{home:5,out:1,shop:4},[S_('swe1','cream','#cfc6ac',{knit:'#7a5a40',collarc:'#cfc6ac'}),S_('swe2','green','#4c6044',{knit:'#c9bd98',collarc:'#4c6044'}),S_('swe3','wine','#6f2c34',{knit:'#d0c4a8',collarc:'#6f2c34'})]);
wear('b','denim jacket',{shirt:'#d0ccc0',plain:1},{warm:3,pk:3,tough:.1,rag:3,val:24},{home:3,out:1,shop:3},[J_('den1','blue','#4b688e'),J_('den2','black','#33363b')]);
wear('b','leather jacket',{shirt:'#2b2b2c',plain:1,zip:1},{warm:4,pk:3,dry:.25,tough:.35,arm:.04,val:50},{home:1.2,shop:2,bandit:3,out:.5},[J_('lea1','black','#2b2829'),J_('lea2','brown','#6b432a')]);
wear('b','bomber jacket',{shirt:'#3a3b38',plain:1},{warm:5,pk:3,dry:.2,rag:2,val:32},{home:2,mil:1,shop:3},[J_('bom1','green','#56623f',{rib:'#39422b'}),J_('bom2','black','#2c2e31',{rib:'#1d1e20'})]);
wear('b','down jacket',{puff:1,plain:1},{warm:8,pk:3,dry:.3,rag:2,val:48},{home:1.6,out:1,shop:2.5},[J2('puf1','orange','#c4622a',{stat:{hide:-.04}}),J2('puf2','blue','#35587f'),J2('puf3','black','#2d3033')]);
wear('b','tracksuit top',{plain:1},{warm:2,pk:2,run:.05,rag:2,val:14},{home:4,shop:3},[J2('tra1','blue','#2f4a74',{side:'#e2dfd4'}),J2('tra2','red','#96302a',{side:'#e2dfd4'}),J2('tra3','black','#28292c',{side:'#d9b13a'})]);
wear('b','suit jacket',{shirt:'#d9d6cb',lapel:1,plain:1},{warm:2,pk:3,rag:2,val:22},{home:2.4,shop:4},[J_('sui1','grey','#5d6063',{tie:'#7a2a2a'}),J_('sui2','blue','#2c3850',{tie:'#8a7a3a'}),J_('sui3','brown','#5f4632',{tie:'#3f5a3a'})]);
wear('b','hunting jacket',{plain:1},{warm:6,pk:5,dry:.4,hide:.08,tough:.15,rag:3,val:55},{out:3,shop:1},[J2('hun1','brown','#6b5636',{rib:'#4a3c28'}),J2('hun2','camo',CAMO.leaf)]);
wear('b','field jacket',{plain:1},{warm:5,pk:5,dry:.3,hide:.06,tough:.1,rag:3,val:45},{mil:6,elite:1},[J2('fie1','olive','#5d6748'),J2('fie2','woodland',CAMO.wood,{stat:{hide:.1}}),J2('fie3','desert',CAMO.sand,{stat:{hide:.07}}),J2('fie4','urban',CAMO.city,{stat:{hide:.07}})]);
wear('b','combat shirt',{plain:1,slv:1,collarc:'#4a4a3c'},{warm:2,pk:2,hide:.04,rag:2,val:28},{mil:3,elite:1.5},[S_('com1','tan','#a8956c'),S_('com2','green','#59653f')]);
wear('b','police jacket',{plain:1,badge:'#c9a94a',backc:'#dfe3e0'},{warm:4,pk:4,dry:.4,tough:.1,rag:2,val:38},{pol:7},[J2('pol','','#27364f')]);
wear('b','paramedic jacket',{plain:1,band:['#d9dcd6','#d9dcd6'],cross:1},{warm:5,pk:5,dry:.6,hide:-.08,rag:2,val:38},{med:5},[J2('para1','green','#2f6a4a'),J2('para2','orange','#c9602a')]);
wear('b','scrubs top',{...TEE},{pk:1,rag:2,val:6},{med:7},[S_('scr1','green','#5f9a88'),S_('scr2','blue','#5f86a8')]);
wear('b','firefighter jacket',{plain:1,collarc:'#8a7448'},{warm:7,pk:3,dry:.7,tough:.4,arm:.06,hide:-.08,val:70},{fire:7},[J2('fir1','tan','#a88a54',{band:['#d9d440','#d9dcd6']}),J2('fir2','black','#2f3032',{band:['#d9d440','#d9dcd6']})]);
wear('b','raincoat',{hood:1},{warm:3,dry:.9,pk:2,rag:1,val:28},{home:2,out:2.5,shop:2},[J2('rai1','green','#3f6a4c'),J2('rai2','blue','#35608a')]);
wear('b','army parka',{hood:1,scarf:'#4b5158'},{warm:8,dry:.6,pk:5,rag:3,val:60},{mil:1.5},[J2('parw','snow','#c9ccc8',{stat:{hide:-.03}}),J2('parb','black','#33373b')]);
wear('b','ghillie suit top',{hood:1,plain:1,ghil:1},{warm:4,dry:.2,pk:2,hide:.28,val:120},{elite:.9,out:.12},[J2('ghb','','#55602f')]);
// ---- vests ----
wear('v','plate vest',{pad:undefined},{arm:.3,warm:1,pk:2,val:120},{elite:3,mil:.5},[V_('pla1','black','#2b2e31',{pad:'#232527'}),V_('pla2','camo',CAMO.wood,{pad:'#4b5338'}),V_('pla3','desert','#a8926a',{pad:'#8f7a52'})]);
wear('v','press vest',{press:1},{arm:.22,warm:1,pk:1,hide:-.05,val:80},{elite:.6,pol:.5},[V_('press','','#2f5688')]);
wear('v','chest rig',{},{pk:6,val:45},{mil:3,elite:2,bandit:2},[['rig1','green',{rig:'#56613c'}],['rig2','tan',{rig:'#a08a5c'}],['rig3','black',{rig:'#2c2e30'}]]);
wear('v','hunting vest',{vk:'hunt'},{warm:1,pk:5,hide:.02,rag:1,val:32},{out:3,shop:1},[['hve1','brown',{vc:'#75603c'}],['hve2','green',{vc:'#56633c'}]]);
wear('v','safety vest',{vk:'hivis'},{pk:1,hide:-.12,val:8},{work:6,fire:1,med:1},[['hiv1','yellow',{vc:'#c9d936'}],['hiv2','orange',{vc:'#e06a22'}]]);
// ---- hands ----
wear('g','work gloves',{gcuff:'#a8432f'},{warm:1,tough:.1,val:8},{work:6,out:3,home:1},[G_('glo1','','#c2a06a')]);
wear('g','leather gloves',{},{warm:2,dry:.03,tough:.12,val:16},{home:2,shop:3,bandit:2},[G_('glo2','black','#2a2727'),G_('glo3','brown','#6d4629')]);
wear('g','combat gloves',{},{warm:1,tough:.15,arm:.02,val:24},{mil:4,elite:2,pol:2},[G_('glo4','black','#2b2d2f'),G_('glo5','green','#56613f'),G_('glo6','tan','#a8946a')]);
wear('g','wool gloves',{},{warm:3,rag:1,val:8},{home:4,shop:3,out:1},[G_('glo7','grey','#85878a',{gcuff:'#6a6c6e'}),G_('glo8','red','#8f3830',{gcuff:'#d0c8b4'})]);
wear('g','fingerless gloves',{fless:1},{warm:1,rag:1,val:6},{home:2,bandit:3},[G_('glo9','','#3d3e40')]);
wear('g','medical gloves',{},{dry:.02,val:3},{med:6},[G_('glom','','#6fa3c0')]);
wear('g','firefighter gloves',{gcuff:'#d9d440'},{warm:3,dry:.05,tough:.2,val:22},{fire:5},[G_('glof','','#3a3632')]);
// ---- legs ----
wear('l','jeans',{},{warm:1,pk:2,tough:.05,rag:3,val:12},{home:8,out:1,shop:4,work:1},[P_('jea1','blue','#48648c'),P_('jea2','dark','#2f3d57'),P_('jea3','black','#2b2d31'),P_('jea4','grey','#777c82')]);
wear('l','cargo pants',{cargo:1},{warm:2,pk:4,tough:.05,rag:3,val:22},{home:3,out:4,mil:1,shop:3},[P_('car1','khaki','#a08c62'),P_('car2','olive','#596343'),P_('car3','black','#2d2f31'),P_('car4','grey','#6b6f70')]);
wear('l','camo pants',{cargo:1},{warm:2,pk:5,hide:.08,tough:.08,rag:3,val:32},{mil:7,elite:1},[P_('cam1','woodland',CAMO.wood),P_('cam2','desert',CAMO.sand),P_('cam3','urban',CAMO.city)]);
wear('l','combat pants',{cargo:1},{warm:2,pk:5,tough:.15,leg:.1,hide:.03,rag:2,val:40},{elite:3,mil:1.5,pol:1},[P_('cop1','green','#56613f',{knee:'#2e3030'}),P_('cop2','tan','#a39068',{knee:'#5a4d34'}),P_('cop3','black','#2a2c2f',{knee:'#1c1d1f'})]);
wear('l','tracksuit pants',{sleek:1},{warm:1,pk:2,run:.08,rag:2,val:12},{home:5,shop:3},[P_('trp1','blue','#2f4a74',{pside:'#e2dfd4'}),P_('trp2','red','#96302a',{pside:'#e2dfd4'}),P_('trp3','black','#28292c',{pside:'#d9b13a'})]);
wear('l','suit pants',{sleek:1},{warm:1,pk:2,rag:2,val:14},{home:3,shop:4},[P_('sup1','grey','#5d6063'),P_('sup2','blue','#2c3850'),P_('sup3','brown','#5f4632')]);
wear('l','shorts',{shorts:1},{pk:2,run:.05,rag:1,val:8},{home:4,out:2,shop:3},[P_('sho1','khaki','#a8946a'),P_('sho2','denim','#56719a'),P_('sho3','red','#96382e')]);
wear('l','hiking pants',{cargo:1,sleek:1},{warm:3,pk:4,dry:.15,run:.05,rag:2,val:30},{out:4,shop:2},[P_('hik1','grey','#5d666c',{pside:'#c4622a'}),P_('hik2','green','#55654a')]);
wear('l','hunting pants',{cargo:1,thick:1.03},{warm:4,pk:5,dry:.15,hide:.06,tough:.1,rag:3,val:38},{out:3,shop:1},[P_('hup1','brown','#6b5636'),P_('hup2','camo',CAMO.leaf)]);
wear('l','leather pants',{sleek:1},{warm:2,pk:2,dry:.1,tough:.25,arm:.03,val:38},{bandit:3,shop:1.5,home:.5},[P_('lep','black','#272526')]);
wear('l','padded winter pants',{quilt:1,thick:1.06},{warm:6,pk:3,dry:.15,rag:2,val:40},{out:1.5,mil:1,shop:1.5},[P_('win1','black','#303336'),P_('win2','blue','#354d6b')]);
wear('l','rain pants',{sleek:1,thick:1.03},{warm:1,pk:1,dry:.2,rag:1,val:16},{out:2,home:1,work:1},[P_('rap1','green','#3f6a4c'),P_('rap2','yellow','#c9a236')]);
wear('l','police pants',{sleek:1},{warm:2,pk:4,tough:.05,rag:2,val:22},{pol:7},[P_('pop','','#232f43',{pside:'#56709a'})]);
wear('l','paramedic pants',{pband:['#d9dcd6','#d9dcd6'],cargo:1},{warm:2,pk:5,dry:.1,rag:2,val:24},{med:5},[P_('pap','','#2c4a3c')]);
wear('l','scrubs pants',{sleek:1},{pk:1,rag:2,val:6},{med:7},[P_('scp1','green','#5f9a88'),P_('scp2','blue','#5f86a8')]);
wear('l','firefighter pants',{pband:['#d9d440','#d9dcd6'],thick:1.05},{warm:5,pk:3,dry:.2,tough:.3,arm:.04,val:50},{fire:7},[P_('fip1','tan','#a88a54'),P_('fip2','black','#2f3032')]);
wear('l','ghillie suit pants',{ghil:1},{warm:3,pk:2,hide:.17,val:80},{elite:.8,out:.1},[P_('ghl','','#55602f')]);
// ---- feet ----
wear('s','sneakers',{bk:'sneak',sole:'#e2dfd6'},{quiet:.3,run:.08,val:12},{home:7,shop:4},[B_('sne1','white','#dad7cc',{lace:'#35537a'}),B_('sne2','black','#2a2b2d',{lace:'#dad7cc'}),B_('sne3','red','#98332b',{lace:'#dad7cc'}),B_('sne4','blue','#37588a',{lace:'#dad7cc'})]);
wear('s','running shoes',{bk:'run'},{quiet:.25,run:.18,val:28},{home:2,shop:3},[B_('run1','green','#8fbf3a',{sole:'#e2dfd6',lace:'#26282a'}),B_('run2','orange','#d9622a',{sole:'#26282a',lace:'#e2dfd6'})]);
wear('s','dress shoes',{bk:'dress'},{val:12},{home:3,shop:4},[B_('dre1','black','#232122',{lace:'#111'}),B_('dre2','brown','#5f3b24',{lace:'#2b1c12'})]);
wear('s','hiking boots',{bk:'hike',sole:'#22211e'},{warm:2,dry:.05,leg:.35,run:.08,val:34},{out:5,home:1,shop:2},[B_('hib1','brown','#79552f',{lace:'#a8362a'}),B_('hib2','grey','#6b7073',{lace:'#d9a13a'})]);
wear('s','work boots',{bk:'work',sole:'#cdc6b2'},{warm:2,leg:.3,tough:.05,val:26},{work:7,out:2,home:1,shop:1},[B_('wob1','tan','#b07e42'),B_('wob2','brown','#5a3c26',{sole:'#26221d'})]);
wear('s','combat boots',{bk:'army'},{warm:2,dry:.05,leg:.45,tough:.08,val:42},{mil:7,elite:2,pol:3,bandit:1},[B_('cob1','black','#26262a',{lace:'#111'}),B_('cob2','tan','#a58a5c',{sole:'#4a3e2b',lace:'#7a6540'}),B_('cob3','green','#4f5a3c',{lace:'#2b3020'})]);
wear('s','rubber boots',{bk:'welly'},{warm:1,dry:.12,leg:.15,tough:.08,val:14},{out:5,home:2,work:2},[B_('wel1','green','#3f5a3a'),B_('wel2','black','#28292b'),B_('wel3','yellow','#d0a52e')]);
wear('s','cowboy boots',{bk:'cowboy',sole:'#2b1f16'},{warm:1,leg:.15,tough:.05,val:30},{home:1,out:1,shop:2},[B_('cbo1','brown','#7d4e2b',{lace:'#c9a46a'}),B_('cbo2','black','#2a2626',{lace:'#8a8d8c'})]);
wear('s','winter boots',{bk:'winter',sole:'#2b2723'},{warm:4,dry:.07,leg:.3,val:36},{out:2,home:1,shop:2,mil:1},[B_('wib1','brown','#6b4a30'),B_('wib2','grey','#5a5f63')]);
wear('s','firefighter boots',{bk:'welly',lace:'#d9d440'},{warm:3,dry:.12,leg:.4,tough:.12,val:40},{fire:6},[B_('fib','','#29292b')]);

// ---- the clothes that were there before ----
Object.assign(ITEMS,{
  helmet:{n:'army helmet',wear:'h',arm:.16,warm:1,dry:.2,val:70,t:'Take less damage.'},
  bikeh:{n:'bike helmet',wear:'h',arm:.08,val:20,t:'Takes a little of the damage.'},
  vest:{n:'plate vest',wear:'v',arm:.3,warm:1,val:120,t:'Take much less damage.'},
  stabv:{n:'stab vest',wear:'v',arm:.17,warm:1,val:55,t:'Take less damage.'}});
Object.assign(WLOOK,{helmet:{helmet:'#5a6140'},bikeh:{helmet:'#b8452f'},vest:{vest:'#4b5338',pad:'#3a3f2c',rig:'#33372a'},stabv:{vest:'#262a30'}});
Object.assign(ITEMS.jacket,{pk:3,rag:3});Object.assign(ITEMS.rainc,{pk:2,rag:1,n:'yellow raincoat',hide:-.03});Object.assign(ITEMS.parka,{n:'green army parka',pk:5,rag:3,hide:.04});Object.assign(ITEMS.hat,{n:'red wool hat',rag:1});Object.assign(ITEMS.vest,{pk:2,n:'green plate vest'});Object.assign(ITEMS.helmet,{n:'green army helmet'});
for(const[k,L]of Object.entries({jacket:{home:2,out:1,shop:2},rainc:{home:1,out:1.5,shop:1},parka:{mil:2,elite:1},hat:{home:1.2,out:1,shop:1},helmet:{elite:1,mil:.5},bikeh:{home:2,out:1,shop:1},vest:{elite:1.2,mil:.3},stabv:{pol:3,mil:.4,elite:.4}}))for(const g in L)WGROUP[g].push([k,L[g]]);
Object.assign(WLOOK,{jacket:{jacket:'#6b4430',plain:1},rainc:{jacket:'#b3932c',shirt:'#b3932c',hood:1},parka:{jacket:'#4d573b',shirt:'#4d573b',hood:1,scarf:'#6d6a52'}});

RECIPES.push({k:'band1',n:1,need:{cloth:1}},{k:'glo7',n:1,need:{cloth:2}},{k:'ghb',n:1,need:{cloth:10,wood:1}},{k:'ghl',n:1,need:{cloth:8,wood:1}});
// one line on what it does, for the backpack screen
const wearWords=k=>{const d=ITEMS[k],L=[],p=x=>Math.round(x*100);if(d.warm)L.push('warmth '+d.warm);if(d.pk)L.push(d.pk+(d.pk>1?' pockets':' pocket'));if(d.arm)L.push('armor '+p(d.arm)+'%');if(d.dry>=.5)L.push('keeps rain off');else if(d.dry>=.15)L.push('sheds some rain');if(d.tough>=.1)L.push('helps against bites');if(d.leg>=.25)L.push('protects your legs');if(d.quiet)L.push('quiet steps');if(d.run>=.05)L.push('easy to run in');if(d.hide>=.03)L.push(d.hide>.15?'very hard to see':'harder to see');if(d.hide<=-.03)L.push('easy to see');return L.length?cap1(L.join(', ')):'Just for looks'};
for(const k in ITEMS)if(ITEMS[k].wear){ITEMS[k].t=wearWords(k)+'.';delete MORE_MODELS[k]}

// ---------- where it lies ----------
// An entry that starts with @ is a whole group of clothes: rollItem picks one of them
const WFIND={wardrobe:['home',11],town:['home',3.6],trunk:['out',5],shelf:['home',.8],locker:['work',5],mil:['mil',4],crate:['mil',2.2],supply:['elite',3],woodbox:['work',1],
  footlocker:['mil',4],armory:['mil',2],strong:['elite',2],stash:['bandit',2.5],toolchest:['work',1.5],hidden:['elite',1],medbox:['med',1.2]};
// called at the end of arms.js, when every other file has added its loot: single clothes make way for the groups
function placeClothes(){for(const k in FIND)if(k!=='clothes')FIND[k]=FIND[k].filter(e=>!ITEMS[e[0]]?.wear);for(const[k,[g,w]]of Object.entries(WFIND))FIND[k].push(['@'+g,1,w]);placePacks()}
FIND.clothes=[['@shop',1,12],['@home',1,3],['cloth',3,1]];BOXN.clothes='clothes cabinet';
const wearPick=g=>{const L=WGROUP[g];let q=Math.random()*L.reduce((s,e)=>s+e[1],0);for(const e of L)if((q-=e[1])<0)return e[0];return L[0][0]};
// lockers and cabinets hold the clothes that belong to the place: [x0, x1, z0, z1, group]
const WPLACE=[[-706,-674,592,614,'fire'],[-706,-674,620,642,'pol'],[12,28,-24,-11,'pol'],[32,48,326,341,'pol'],[74,136,310,372,'med'],[238,412,-407,-235,'mil'],[515,545,-135,-70,'mil'],[590,655,-700,-600,'pol'],[-215,-180,-270,-230,'out']];
const WKINDS=['locker','wardrobe','footlocker','armory','medbox'];
function dressBox(b,L){const g=WPLACE.find(q=>b.x>q[0]&&b.x<q[1]&&b.z>q[2]&&b.z<q[3])?.[4];if(!g||!WKINDS.includes(b.k))return L;let n=0;
  for(const it of L)if(ITEMS[it.k].wear){n++;if(Math.random()<.85)it.k=wearPick(g)}if(!n&&b.k!=='armory'&&Math.random()<(b.k==='medbox'?.15:.55))L.push({k:wearPick(g),n:1});return L}
// what the dead have on, by their look (ZLOOK in models.js), and where the clothes come off
const ZWEAR=[['sup2','shi1','dre2','flat2'],['fla1','jea4','wob2'],['tee4','cap2','car1','sne3'],['sui3','sup2','dre1'],['fie1','cam1','cob1','boon1','glo5'],['polcap','pop','pol','cob1'],['hat3','jea1','wob1','shi3'],['scr1','scp1','surg','glom']];
