// ---------- the trading post: a trader who buys and sells, and a guard who keeps the dead out ----------
// Trading happens on your own PC: your coins and things are your own, so nothing has to be agreed with the host.
const VAL={am9:1,shell:3,am5:2,am7:4,arrow:2,band:12,beans:6,beansh:8,soup:6,souph:8,peach:6,crack:5,bar:4,soda:4,water:6,dirty:1,empty:1,wood:2,scrap:3,cloth:2,spikes:18,
  pistol:40,shotgun:90,rifle:150,knife:15,screwdriver:8,bat:12,bow:35,smg:110,hunt:130,silencer:60,scope:55,light:30,jacket:30,rainc:28,parka:60,hat:12,pills:35,splint:14,fuel:25,ecan:6,gen:90};
const worth=k=>ITEMS[k].val??VAL[k]??(ITEMS[k].w?60:15);                      // one of them, when buying
const payFor=(k,n)=>worth(k)?Math.max(n>1||worth(k)>1?1:0,Math.floor(worth(k)*n*.4)):0;   // what the trader pays
const SHELF=[['band',1],['splint',1],['pills',1],['water',1],['beans',1],['am9',12],['shell',4],['am5',10],['am7',5],['arrow',4],['cereal',1],['meat',1],['medkit',1],['mag1',1],['mag3',1],['mag7',1]];
// a few rarer things, different every day. Anything new in ITEMS turns up here by itself
function dayStock(){const R=rng(dayOf(g.t)*7919+wseed()),always=new Set([...SHELF.map(s=>s[0]),'meath']),pool=Object.keys(ITEMS).filter(k=>!always.has(k)&&worth(k)>=12&&k!=='case'&&!ITEMS[k].gem&&(!ITEMS[k].wear||PVAR[k]?.[0]===k));
  const out=[];while(out.length<5&&pool.length)out.push([pool.splice(R()*pool.length|0,1)[0],1]);return out}
// and six pieces of clothing
function dayClothes(){const R=rng(dayOf(g.t)*6271+wseed()),L=[];for(let i=0;L.length<6&&i<60;i++){const G=WGROUP[['shop','out','mil','shop','work','home'][i%6]],k=G[R()*G.length|0][0];if(!L.some(e=>e[0]===k||ITEMS[e[0]].wear===ITEMS[k].wear))L.push([k,1])}return L}
SFX.coins=[{ref:2,max:20,len:.5},(q,t)=>{for(let i=0;i<5;i++){const a=t+i*.045+Math.random()*.02;os(q,a,.07,.09,rand(2600,4200),{type:'triangle'});nz(q,a,.08,.02,5000,{q:4})}}];
const pay=n=>{lose('coin',n)};
function deal_(){sfx('coins');traderDeal();net.event({k:'deal'});bagDirty=true;drawBag()}
function buy(k,n){const price=worth(k)*n,d=ITEMS[k];if(count('coin')<price)return;
  if(d.w){if(me.have[d.w])return;pay(price);receive(foundGun(k),true);log('Bought a '+d.n)}
  else if(d.cap){if(d.cap<=packRoom(me.wear))return;pay(price);receive({k,n:1},true)}
  else{pay(price);const left=give(k,n);if(left){give('coin',worth(k)*left);if(left===n){noRoom();return drawBag()}}log('Bought '+itemName(k,n-left))}
  gesture('give');postDid(dealKind(k));deal_()}
function sell(it,n){const price=payFor(it.k,n);if(!price||!me.items.includes(it))return;it.n-=n;if(!it.n)me.items.splice(me.items.indexOf(it),1);const left=give('coin',price);if(left)putDown({k:'coin',n:left},true);log('Sold for '+itemName('coin',price));gesture('give');postDid('sell');deal_()}
function sellActs(A,it){if(it.k==='coin')return;const one=payFor(it.k,1),all=payFor(it.k,it.n);if(!all){A.append(el('span','','The trader will not buy this'));return}
  if(one&&it.n>1&&!ITEMS[it.k].sip)A.append(btn('Sell one, '+one,()=>sell(it,1)));A.append(btn((it.n>1?'Sell all '+it.n+', ':'Sell, ')+all,()=>sell(it,it.n)))}
function sellGun(w){const k=WPK[w],price=payFor(k,1),b=btn('Sell, '+price,()=>{if(!me.have[w])return;for(const q of strip(w,me.mods[w],me.mag[w]))if(stash(q))putDown(q,true);
    me.have[w]=0;me.mods[w]=0;me.mag[w]=0;if(me.w===w){me.w=0;me.re=0}const l=give('coin',price);if(l)putDown({k:'coin',n:l},true);log('Sold the '+WEP[w].n.toLowerCase()+' for '+itemName('coin',price));postDid('sellgun');deal_()});return b}
function openTrade(){postDid('look');openBag({trade:1,n:'Trader',items:[]})}
function drawTrade(){const box=$('recs');box.hidden=false;$('lootg').hidden=true;$('lall').hidden=true;$('lootn').textContent='Trader';const coins=count('coin');
  const row=([k,n])=>{const d=ITEMS[k],price=worth(k)*n,have=d.w&&me.have[d.w]||d.cap&&d.cap<=packRoom(me.wear),e=el('div','rec'),m=el('img');m.src=icons[k];m.alt='';const t=el('div');
    t.append(el('b','',cap1(itemName(k,n))),el('span','',price+(price===1?' coin':' coins')+(d.cap?', '+d.cap+' spaces':'')+(have?d.cap?', yours is as big':', you have one':'')));e.append(m,t,btn('Buy',()=>buy(k,n),have||coins<price));return e};
  box.replaceChildren(el('p','','You have '+(coins?itemName('coin',coins):'no coins')+'. Pick one of your things to sell it.'),...dayStock().map(row),el('p','','Clothes today'),...dayClothes().map(row),el('p','','Always in stock'),...SHELF.filter(s=>ITEMS[s[0]]).map(row))}

// ---------- the two people at the post ----------
function traderModel(){return human({skin:'#b98461',shirt:'#6f5a3a',jacket:'#5a4a36',pants:'#43413a',hair:'#8d8a80',beard:'#8d8a80',beanie:'#3f4a36',glasses:1,seed:41,boot:'#3a2d22'})}
let trader=null,guard=null,dealT=0,waveT=0,wasNear=false,guardT=0;
const traderDeal=()=>{dealT=1.1};
function traderNear(){near.trader=Math.hypot(me.x-POST.counter.x,me.z-POST.counter.z)<2.5&&me.x>POST.counter.x}
function traderPose(m,dt,now){const t=now/1000,S=POST.stand;walk(m,0,dt);m.g.position.set(S.x+.35,0,S.z);
  let p=null,bd=9;for(const q of[me,...mates.values()]){const d=Math.hypot(q.x-S.x,q.z-S.z);if(d<bd&&!q.st){bd=d;p=q}}
  const yaw=p?Math.atan2(p.x-S.x,p.z-S.z):Math.PI/2+Math.sin(t*.23)*.5;m.g.rotation.y=turn(m.g.rotation.y,clamp(yaw,.5,2.6),dt*2.5);
  m.head.rotation.y=clamp(wrap(yaw-m.g.rotation.y),-.9,.9);m.head.rotation.x=p?.08:.22;m.up.rotation.x=.14+Math.sin(t*1.3)*.012;
  m.R.rotation.set(-.55,0,-.12);m.L.rotation.set(-.55,0,.12);m.Re.rotation.set(-.95,0,.3);m.Le.rotation.set(-.95,0,-.3);          // hands on the counter
  const here=!!p&&bd<5.5;if(here&&!wasNear){waveT=1.5}wasNear=!!p&&bd<7;
  if(!p){const k=Math.max(0,Math.sin(t*.4));m.R.rotation.x-=k*.15;m.Re.rotation.x-=k*.5*Math.abs(Math.sin(t*3));m.head.rotation.x+=k*.15}          // counting coins
  traderIdle(m,t,!!p&&bd<3.2||waveT>0||dealT>0);
  if(waveT>0){waveT-=dt;const k=pulse(0,.2,.8,1,1-waveT/1.5);m.R.rotation.set(lerp(-.55,-.35,k),0,lerp(-.12,-2.35,k));m.Re.rotation.set(lerp(-.95,-.5,k),0,lerp(.3,Math.sin(t*11)*.5,k))}
  if(dealT>0){dealT-=dt;const k=Math.sin(clamp(1-dealT/1.1,0,1)*Math.PI);m.R.rotation.x=lerp(-.55,-1.35,k);m.Re.rotation.x=lerp(-.95,-.25,k);m.up.rotation.x+=.18*k;m.head.rotation.x+=.22*k*Math.sin(t*9)*.5+.12*k}}
function guardShot(i){if(!guard)return;const z=zeds.get(i);if(!z)return;const T=POST.tower;guard.s.sh++;guard.aim=z;guard.hold=2;
  const src=v3(T.x,T.y+1.45,T.z),to=v3(z.x,z.y+1.4,z.z),d=to.clone().sub(src).normalize();gunSound(8,{x:T.x,y:T.y,z:T.z});tracer(src.clone().addScaledVector(d,.8),to);flash(src.addScaledVector(d,.8));blood(to.x,to.y,to.z,8)}
function guardPose(dt){const T=POST.tower;if(!guard){const m=traderLike();guard={m,s:{x:T.x,y:T.y,z:T.z,face:0,v:0,w:8,st:0,sh:0,ml:0,pitch:0,re:0,act:false,cr:0,hp:100,c:0,hv:0,md:0,job:0,car:-1},aim:null,hold:0}}
  const s=guard.s;guard.hold=Math.max(0,guard.hold-dt);let z=guard.aim;if(!z||z.st===3&&guard.hold<1.2||!zeds.has(z.id)){z=null;for(const q of zeds.values())if(q.st!==3&&!TYPES[q.t].gun&&inPost(q.x,q.z,14)){z=q;break}guard.aim=z}
  if(z){const dx=z.x-T.x,dz=z.z-T.z;s.face=turn(s.face,Math.atan2(dx,dz),dt*6);s.pitch=Math.atan2(z.y+1.4-T.y-1.45,Math.hypot(dx,dz))}else{s.face=turn(s.face,.4+Math.sin(performance.now()/5200)*2.4,dt*1.2);s.pitch=0}
  s.act=!!z||guard.hold>0;dressAt(guard.m,s,dt)}
const traderLike=()=>{const m=human({skin:'#8a5a3c',shirt:'#4d5442',vest:'#3f4a36',pants:'#33352d',cap:'#2f3a2a',hair:'#1f1814',longs:1,seed:57,boot:'#201d1a'});m.wm=[];m.back=[];const w=weaponModel(8);m.up.add(w);m.wm[8]=w;scene.add(m.g);return m};
// dress() treats anyone off the ground as jumping, and the guard stands on a tower: pose on the ground, then lift
function dressAt(m,s,dt){const y=s.y;s.y=height(s.x,s.z);dress(m,s,dt);s.y=y;m.g.position.y=y}
// host: the guard shoots any of the dead that come close
function simGuard(dt){if((guardT-=dt)>0)return;guardT=1.4;let b=null,bd=POST.r+6;for(const z of zeds.values())if(z.st!==3&&!TYPES[z.t].gun){const d=Math.hypot(z.x-POST.x,z.z-POST.z);if(d<bd){bd=d;b=z}}
  if(!b)return;net.event({k:'guard',i:b.id});guardShot(b.id);hitZed(b.id,999,(b.x-POST.tower.x)*.2,(b.z-POST.tower.z)*.2,'guard',true)}
function postLook(dt,now){const seen=mode!=='menu'&&Math.hypot(me.x-POST.x,me.z-POST.z)<120;if(!trader){if(!seen)return;trader=traderModel();scene.add(trader.g);trader.g.rotation.y=Math.PI/2}
  trader.g.visible=seen;if(guard)guard.m.g.visible=seen;if(!seen)return;traderPose(trader,dt,now);guardPose(dt)}
