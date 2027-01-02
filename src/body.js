// ---------- body and weather: cold, rain, wounds, sickness, the power cut, the generator and the helicopter ----------
const BITE_KILLS=false;            // true: an infected bite can't be cured and kills in the end
const freshMe=()=>({warm:90,wet:0,sick:0,sickB:0,cut:0,leg:0,spl:0,numb:0,gsw:0,gside:1,froze:0,dl:'',...freshVice(),wear:noWear()});
Object.assign(me,freshMe());hm.gen=null;

// Weather follows from the clock and the world's id, so every PC sees the same without sending anything
let seedK='',seedV=0;
const wseed=()=>{if(seedK!==wd.id){seedK=wd.id;seedV=7;for(const c of wd.id)seedV=(seedV*31+c.charCodeAt(0))%9973}return seedV};
const wetAt=t=>smooth((vn(t/170+wseed()*.37,3.3)-.66)*6)*smooth((t-150)/60),rainAt=t=>wetAt(t)*(1-snowy(t));      // what comes down in winter is snow: snowAt() in winter.js
function fogAt(t){const h=hourOf(t),d=dayOf(t);return d>1&&hash(d,wseed()%97)<.45?smooth((h-3.5)/2)*(1-smooth((h-8)/2.5)):0}
function tempAt(t){const h=hourOf(t),e=h>5&&h<21?Math.sin((h-5)/16*Math.PI):-.2;return 4+11*smooth(e/.35)-wetAt(t)*4-Math.min(4,(dayOf(t)-1)*.3)*(1-chillAt(t)*.6)-chillAt(t)*13}
const roofAt=(x,z,y=0)=>{const c=coverAt(x,z,y);if(c)return c;const lo=y>2?y+1.2:3;for(const o of grid[gi(z)*GN+gi(x)])if(!o.r&&!o.off&&o.y0>=lo&&x>o.x0&&x<o.x1&&z>o.z0&&z<o.z1)return o;return null};
const fireRate=f=>1+(roofAt(f.x,f.z)?0:rainAt(g.t)*1.5+snowAt(g.t)*.4);

// ---------- the power cut ----------
const cutAt=()=>((3+wseed()%2)*24+13)*20;                     // day 4 or 5, at 21:00
const gridOn=()=>g.t<cutAt(),genOn=()=>!!(hm.h&&hm.gen&&hm.gen.on&&hm.gen.f>0),homePower=()=>!!hm.h&&(gridOn()||genOn());
const stove=()=>inBunk(me.x,me.z)?knows('gpower'):homePower()&&inHome(me.x,me.z);
const okGen=a=>Array.isArray(a)?{on:a[0]?1:0,f:clamp(F(a[1]),0,TANK)}:null,genPack=()=>hm.gen&&[hm.gen.on,Math.round(hm.gen.f)];
function genSpot(h){                          // outside against a wall, away from doors, windows and the front
  if(h.gen!==undefined)return h.gen;let best=null,bs=1e9;const out={n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]},q={};
  for(const s in out){const[nx,nz]=out[s],L=nx?h.d:h.w;for(let a=-L/2+.7;a<=L/2-.7;a+=.25){const x=h.x+(nx?nx*(h.w/2+.62):a),z=h.z+(nz?nz*(h.d/2+.62):a);if(h.ops.some(o=>Math.hypot(o.x-x,o.z-z)<o.w/2+.95))continue;
    let ok=true;for(const d of[-.3,0,.3]){q.x=x+(nz?d:0);q.z=z+(nx?d:0);const X=q.x,Z=q.z;push(q,.34,height(x,z));if(Math.hypot(q.x-X,q.z-Z)>.02)ok=false}q.x=x+nx*.9;q.z=z+nz*.9;const X=q.x,Z=q.z;push(q,.34,height(x,z));if(!ok||Math.hypot(q.x-X,q.z-Z)>.02)continue;
    const c=(s===h.face?10:0)+Math.abs(a)*.1;if(c<bs){bs=c;best={x,z,ry:nx?Math.PI/2:0,hw:nx?.3:.47,hd:nx?.47:.3}}}}
  if(best){const y=height(best.x,best.z);best.sol={x0:best.x-best.hw,x1:best.x+best.hw,z0:best.z-best.hd,z1:best.z+best.hd,y0:y-1,y1:y+.75,off:true};solid(best.sol)}return h.gen=best}
const genM=genModel();genM.visible=false;scene.add(genM);let genH=null;
function syncGen(){const h=hm.gen&&hm.h||null;if(h===genH)return;if(genH?.gen)genH.gen.sol.off=true;genH=h;const s=h&&genSpot(h);genM.visible=!!s;if(s){s.sol.off=false;genM.position.set(s.x,height(s.x,s.z)+.02,s.z);genM.rotation.y=s.ry}}
function hostBody(e,by){const back=k=>{const it=okItem({k,n:1});by===net.id?receive(it,true):net.event({k:'got',it},by)},G=hm.gen;
  if(e.k==='gen'){if(!hm.h||G||!genSpot(hm.h)){back('gen');tell(!hm.h?'You need a home first':G?'Your home already has a generator':'No room for a generator here',by)}else{hm.gen={on:0,f:CAN/2};tell('The generator is set up outside your home')}}
  else if(e.k==='gsw'){if(!G)return true;if(!G.on&&G.f<=0){tell('The generator is out of fuel',by);return true}G.on^=1}
  else if(e.k==='gfu'){if(!G||G.f>TANK-CAN/4){back('fuel');tell('The tank is full',by);return true}G.f=Math.min(TANK,G.f+CAN);back('ecan')}
  else return false;homeT=0;return true}
let powT=0,powAt=0,powW='',gridWas=null,heliWas=false,callT=0;
function simPower(dt){                        // only the host: fuel, and zombies that follow the noise
  if(powW!==wd.id){powW=wd.id;powAt=g.t}const el=Math.max(0,g.t-powAt);powAt=g.t;
  if(genOn()){hm.gen.f-=el;if(hm.gen.f<=0){hm.gen.f=0;hm.gen.on=0;homeT=0;tell('The generator ran out of fuel')}}
  if((powT-=dt)>0)return;powT=3;const s=genOn()&&genSpot(hm.h);if(s)for(const z of zeds.values())if(z.st===0&&!z.tg){const d=Math.hypot(s.x-z.x,s.z-z.z);if(d<60&&d>5&&Math.random()<.6){z.wa=Math.atan2(s.x-z.x,s.z-z.z);z.wt=rand(3,5)}}
  const H=heliAt(g.t);if(!H)return;const out=everyone().filter(p=>p.st===0&&!p.safe&&!roofAt(p.x,p.z,p.y)&&Math.hypot(p.x-H.x,p.z-H.z)<75);if(!out.length)return;
  for(const z of zeds.values())if(z.st===0&&!z.tg)for(const p of out)if(Math.hypot(p.x-z.x,p.z-z.z)<60){z.tg=p.id;z.al=12;break}
  if(!hordeOn.on&&[...zeds.values()].filter(z=>z.st!==3&&!TYPES[z.t].gun).length<18){const z=spawnZeds(1,34,64,out);if(z){z.tg=out[0].id;z.al=14}}}

// ---------- the helicopter: rarely, about one day in sixteen, around noon, across the middle of the group's world ----------
const HELI_T=60;
function heliAt(t){const d=dayOf(t),s=wseed();if(d<2||hash(d*3.1,s%89)>.06)return null;const h0=10+hash(d,s%53)*5,u=(hourOf(t)-h0)*20/HELI_T;if(u<0||u>1)return null;
  const q=(u-.5)*2,r=270*(.4*q+.6*q*q*q),a=hash(d,s%31)*6.283,o=(hash(d,s%17)-.5)*36,c=hm.h||{x:0,z:0};return{x:c.x+Math.sin(a)*r+Math.cos(a)*o,z:c.z+Math.cos(a)*r-Math.sin(a)*o,a,y:40}}
const heliM=heliModel();heliM.visible=false;scene.add(heliM);

// ---------- what happens to my body ----------
const canBand=()=>me.hp<100||me.cut>0||me.gsw>15,bodyOk=()=>!me.cut&&me.warm>=30&&me.sick<45,lame=()=>(me.leg>0||me.gsw>0)&&!(me.numb>0),legK=()=>lame()?(me.leg>0?me.spl?.85:.5:.55):1;
// a limp is not a steady slow walk: I all but stop while the weight is on the bad leg
const limpStep=()=>lame()&&mine.m?1.3-.7*limpOn(mine.m.ph,me.limp||1):1,limpDip=()=>lame()&&mine.m&&me.v>.2?limpOn(mine.m.ph,me.limp||1)*.09:0;
function shotLeg(){if(me.st||me.safe)return;if(!(me.gsw>0))me.gside=Math.random()<.5?1:-1;me.gsw=150;log('You are shot in the leg. A bandage helps');sfx('bone')}
function catchSick(bite,s){if(!me.sick)log(s);me.sick=Math.max(me.sick,35);if(bite)me.sickB=1}
function breakLeg(){if(me.leg||me.st||me.safe)return;me.leg=480;me.spl=0;log('Your leg is broken. A splint helps');sfx('bone')}
function bitten(T){if(me.st||me.safe||me.hp<=0)return;const big=T.d>=20;if(big&&Math.random()<.3*(1-Math.min(.6,wearSum(me.wear,'leg'))))breakLeg();if(!me.cut&&Math.random()<(big?.35:.24)*(1-Math.min(.7,wearSum(me.wear,'tough')))){me.cut=80;log('You are bleeding. Press H to use a bandage')}}
function cure(w){if(w==='band'){me.cut=0;if(me.gsw>15)me.gsw=15;me.hp=Math.min(100,me.hp+(weak()?30:50)+level(3)*4)}else if(w==='splint'){if(me.leg){me.spl=1;me.leg=Math.min(me.leg,90);log('The splint holds. You can run again in a while')}}else if(w==='pills'){if(BITE_KILLS&&me.sickB)log('The pills do not help against the bite');else{if(me.sick)log('You feel better');me.sick=me.sickB=0}}}
function bodyUse(k){const d=ITEMS[k];if(viceUse(k))return true;if(k==='pills'||k==='splint'){lose(k,1);cure(k);return true}
  if(k==='pain'){me.numb=120;if(me.leg)log('The painkillers take the limp away for a while')}
  if(d.heal){lose(k,1);me.hp=Math.min(100,me.hp+d.heal);if(d.stop){me.cut=0;learn(3,12)}log('Used '+(d.max>1?'a ':'the ')+d.n);return true}
  if(d.hot)me.warm=Math.min(100,me.warm+d.hot);if(d.ill&&Math.random()<.35)catchSick(0,'Your stomach hurts. You are getting sick');return false}
// clothes have pockets, which add spaces to the backpack. Taking them off needs room for what was in them
const pockets=w=>wearSum(w,'pk');
function pocketRoom(w,n){const o=n-(room()-pockets(me.wear)+pockets(w));if(o<=0)return true;log((w.p===me.wear.p?'Its pockets are full':'Your backpack is full')+'. Put down '+o+(o>1?' things':' thing')+' first');return false}
function wearIt(it){const d=ITEMS[it.k],i=me.items.indexOf(it);if(!d?.wear||i<0||me.st)return;const s=d.wear,old=me.wear[s],w={...me.wear,[s]:it.k};if(!pocketRoom(w,me.items.length-1))return;
  me.items.splice(i,1);me.wear=w;wearGesture(s);if(old&&give(old,1))putDown({k:old,n:1},true);sfx('wear');log('You put on the '+d.n);bagDirty=true;redress()}
function unwear(s){const k=me.wear[s];if(!k||me.st)return;const w={...me.wear,[s]:''};if(!pocketRoom(w,me.items.length))return;me.wear=w;wearGesture(s);sfx('wear');if(give(k,1)){putDown({k,n:1},true);log('You put the '+ITEMS[k].n+' on the ground')}bagDirty=true;redress()}
const wearGesture=s=>gesture({h:'wearh',f:'wearh',e:'wearh',g:'wearg',l:'wearl',s:'wears'}[s]||'wear');
function tearUp(it){const i=me.items.indexOf(it),n=ITEMS[it.k].rag;if(i<0||!n||me.st)return;me.items.splice(i,1);gesture('craft');sfx('wear');const left=give('cloth',n);if(left)putDown({k:'cloth',n:left},true);log('You tore up the '+ITEMS[it.k].n);bagDirty=true;drawBag()}
function redress(){if(!mine.m)return;scene.remove(mine.m.g);mine.m.skin.skeleton.dispose();mine.m=outfit(net.slot,me.wear,me.lk)}
const worn=()=>WSLOT.map(s=>me.wear[s]).filter(k=>k&&!ITEMS[k].mine).map(k=>({k,n:1}));
function freshBody(){Object.assign(me,freshMe());dressOwn();redress()}
// put on the clothes of my look. dl says which look they were for: it differs in a new life, after a change in the creator, and in saves from before clothes were things
function dressOwn(){const k=me.lk?String(me.lk):'old';if(me.dl===k)return;const S=ownSet(net.slot,me.lk),w={...me.wear};for(const s of WSLOT)if(s!=='p'&&(!w[s]||ITEMS[w[s]].mine))w[s]=S[s];me.wear=w;me.dl=k}
const bodySave=()=>({warm:r1(me.warm),wet:r1(me.wet),sick:r1(me.sick),sickB:me.sickB,cut:r1(me.cut),leg:r1(me.leg),spl:me.spl,gsw:r1(me.gsw||0),gside:me.gside||1,numb:r1(me.numb),...viceSave(),dl:me.dl,...me.wear});
const okWear=(k,s)=>own(k)&&ITEMS[k].wear===s?k:'',okWears=f=>Object.fromEntries(WSLOT.map((s,i)=>[s,okWear(f(s,i),s)]));
function okBody(o){o=o&&typeof o==='object'?o:{};return{...freshMe(),warm:clampN(o.warm,20,100,90),wet:clampN(o.wet,0,100,0),sick:clampN(o.sick,0,100,0),sickB:o.sickB?1:0,cut:clampN(o.cut,0,80,0),leg:clampN(o.leg,0,480,0),spl:o.spl?1:0,numb:clampN(o.numb,0,120,0),...okVice(o),dl:typeof o.dl==='string'?o.dl.slice(0,99):'',wear:okWears(s=>o[s])}}
function slept(){me.cut=0;me.leg=me.leg?Math.max(0,me.leg-240):0;me.gsw=0;me.warm=Math.max(me.warm,70);me.wet=0;me.froze=0;me.numb=0;Object.assign(me,freshVice());if(!(BITE_KILLS&&me.sickB))me.sick=Math.max(0,me.sick-50);if(!me.sick)me.sickB=0}
let feel=0,coughT=9,dripT=0;
function warmK(){                              // degrees that my body feels
  const fire=[...fires.values()].reduce((b,f)=>Math.max(b,1-Math.hypot(f.x-me.x,f.z-me.z)/6),0),roof=me.car>=0||!!roofAt(me.x,me.z,me.y),c=wearSum(me.wear,'warm');
  return{fire,roof,t:tempAt(g.t)-3+c+(roof?5+5*chillAt(g.t):0)+(fire>0?8+fire*14:0)+(stove()?12:0)+(me.bed?8:0)+(me.v>5?2:0)-me.wet*.08}}
function bodyLive(dt){viceLive(dt);const W=warmK(),rain=rainAt(g.t),dry=Math.min(.95,wearSum(me.wear,'dry'));
  me.wet=clamp(me.wet+dt*(!W.roof&&rain>.05?rain*1.1*(1-dry)-.05:!W.roof&&snowAt(g.t)>.1?snowAt(g.t)*.35*(1-dry)-.05:-.2)-dt*(W.fire>0?2.5:W.roof?.5:0),0,100);
  const d=W.t-9;me.warm=clamp(me.warm+dt*(d>0?Math.min(4,.3+d*.12):lerp(d*.06,-.34*(1-Math.exp(d*.075)),Math.min(1,chillAt(g.t)*2))),0,100);
  const q=me.warm<=0?3:me.warm<12?2:me.warm<30?1:0;if(q>feel)log(['','You are cold. Find a fire, a roof or warmer clothes','You are freezing','You are freezing badly'][q]);feel=q;
  if(q===3){me.froze+=dt;if(me.froze>60&&!me.sick)catchSick(0,'You caught a fever from the cold');if(me.froze>150){me.hp-=dt*.28;if(me.hp<=0)return drop()}}else me.froze=Math.max(0,me.froze-dt*4);
  if(me.cut>0){me.cut-=dt;me.hp-=dt*.35;if((dripT-=dt)<0){dripT=.7;blood(me.x,me.y+.8,me.z,2)}if(me.hp<=0){me.cut=0;return drop()}if(me.cut<=0){me.cut=0;if(Math.random()<.35)catchSick(1,'The wound is infected. Look for antibiotics');else log('The bleeding stopped')}}
  if(me.leg>0&&(me.leg-=dt)<=0){me.leg=me.spl=0;log('Your leg has healed')}
  if(me.gsw>0&&(me.gsw-=dt)<=0){me.gsw=0;if(!me.leg)log('Your leg holds your weight again')}
  if(me.numb>0&&(me.numb-=dt)<=0){me.numb=0;if(me.leg)log('Your leg hurts again')}
  if(me.sick>0){const doom=BITE_KILLS&&me.sickB,rest=!doom&&me.warm>50&&me.food>35&&me.water>35,was=me.sick;me.sick=clamp(me.sick+dt*(rest?-.14:.1),0,100);if(was<70&&me.sick>=70)log('You are very sick');
    if(me.sick<=0){me.sick=me.sickB=0;log('You feel healthy again')}else if(me.sick>70&&(doom||me.hp>30)){me.hp-=dt*.15;if(me.hp<=0)return drop()}
    if((coughT-=dt)<0){coughT=rand(12,26);sfx('cough');if(mayGest())gesture('cough')}}
  me.limp=lame()?me.leg>0?1:me.gside||1:0}

// ---------- treating a friend ----------
const needs=m=>m.cd&1&&me.band?'band':m.cd&2&&count('splint')?'splint':m.cd&4&&count('pills')?'pills':m.hp<70&&me.band?'band':'';
let patT=0;
let patOld;
function patNear(){const s=Math.sin(me.face),c=Math.cos(me.face);near.pat=null;
  for(const m of mates.values())if(m.st===0&&!m.safe){const dx=m.x-me.x,dz=m.z-me.z,d=Math.hypot(dx,dz);if(d>=1.7||!needs(m))continue;act1('pat',m.id,d,{pat:m},m.x,m.y+1.3,m.z);if(!near.mate&&!near.pat&&(patT>0||(dx*s+dz*c)/(d||1)>.5)){near.pat=m;near.item=near.body=near.box=near.use=near.op=near.pump=near.fire=null}}}
function patHold(dt,on){const old=patOld;patOld=near.pat?.id;
  if(near.pat&&near.pat.id===(old??near.pat.id)&&on('KeyF')){if((patT+=dt)>1.8){const w=needs(near.pat),e={k:'cure',to:near.pat.id,w};lose(w,1);net.event(e,net.host?e.to:undefined);log('You treated '+near.pat.n);learn(3,15);near.pat.cd&=w==='band'?~1:w==='splint'?~2:~4;patT=0;keys.delete('KeyF')}}else patT=0}
function bodyEvent(e,from){if(e.k!=='cure'||!['band','splint','pills'].includes(e.w))return;if(e.to===net.id){if(me.st===0){cure(e.w);log((mates.get(from)?.n||'A friend')+' treated you')}}else if(net.host)net.event(e,e.to)}
const bodyPack=()=>({cd:(me.warm<30?1024:0)|(me.cut?1:0)|(me.leg&&!me.spl?2:0)|(me.sick?4:0)|(lame()?8|(me.limp<0?512:0):0)|viceBits(),wr:WSLOT.map(s=>me.wear[s]),wl:me.wlk|0});
function mateBody(m,s){m.cd=F(s.cd)|0;m.limp=m.cd&8?m.cd&512?-1:1:0;const w=okWears((_,i)=>s.wr?.[i]),k=WSLOT.map(s=>w[s]).join();m.wear=w;if(k===(m.m.wk||WSLOT.map(()=>'').join()))return;scene.remove(m.m.g);m.m.skin.skeleton.dispose();m.m=outfit(m.c,w,m.lk);m.m.wk=k}
const genHours=()=>{const h=hm.gen.f/20;return h<1?'almost no fuel':Math.round(h)+' h of fuel'};
const bodyTip=()=>{const w=needs(near.pat);return patT?'Treating '+near.pat.n+' '+Math.round(patT/1.8*100)+'%':'Hold F to '+{band:'bandage ',splint:'put a splint on ',pills:'give antibiotics to '}[w]+near.pat.n};
const selfTip=()=>me.cut&&me.band?'H: bandage the wound':me.leg&&!me.spl&&count('splint')?'Your leg is broken. Use a splint':'';
const genTip=()=>(hm.gen.on?'F: stop the generator, ':'F: start the generator, ')+genHours()+(count('fuel')&&hm.gen.f<=TANK-CAN/4?'. B: pour in a fuel can':'');
const pourFuel=()=>{if(near.use?.k==='gen'&&count('fuel')){lose('fuel',1);gesture('pour');ask({k:'gfu'});sfx('pour')}};

// ---------- HUD and backpack screen ----------
{const w=el('div');w.id='wx';$('horde').after(w);const c=el('div');c.id='cond';$('vit').prepend(c)}
function conds(){const L=[];if(me.cut)L.push(['Bleeding','']);if(me.gsw>0&&!me.leg)L.push(['Shot in the leg'+(me.numb>0?', numbed':''),me.numb>0?'m':'']);if(me.leg)L.push([(me.spl?'Leg in a splint':'Broken leg')+(me.numb>0?', numbed':''),me.spl||me.numb>0?'m':'']);if(me.sick)L.push([me.sick>70?'Very sick':'Sick','']);if(me.wet>35)L.push([me.wet>75?'Soaked':'Wet','m']);return L.concat(viceConds())}
let condK='';
function bodyHud(){const r=rainAt(g.t),f=fogAt(g.t),sn=snowAt(g.t);txt($('wx'),Math.round(tempAt(g.t))+' °C'+(stormAt(g.t)>.4?', snowstorm':sn>.6?', heavy snow':sn>.1?', snow':r>.6?', heavy rain':r>.1?', rain':f>.35?', fog':''));txt($('wrn'),String(Math.ceil(me.warm)));$('wr').style.width=me.warm+'%';$('wrn').style.color=me.warm<30?'#9fd0ea':'';
  const C=me.st?[]:conds(),k=JSON.stringify(C);if(k!==condK){condK=k;bagDirty=true;$('cond').replaceChildren(...C.map(([s,c])=>el('span',c,s)))}}
function drawBody(){const L=[],row=(s,b,bad)=>{const e=el('div',(b?'':'fix')+(bad?' bad':''),s);if(b)e.append(b);L.push(e)};
  if(me.cut)row('Bleeding',me.band?btn('Bandage',()=>{if(!me.heal)me.heal=2},me.heal):null,1);
  if(me.leg&&!me.spl){const c=count('splint'),m=count('wood')>1&&count('cloth');row(me.numb>0?'Broken leg, numbed for now':'Broken leg, no running',c?btn('Use splint',()=>startUse('splint'),me.use):m?btn('Make a splint (2 wood, 1 cloth)',()=>{lose('wood',2);lose('cloth',1);receive({k:'splint',n:1},true);drawBag()}):null,1)}
  if(me.sick)row(count('pills')?'Sick':'Sick. Rest warm and fed, or find antibiotics',count('pills')?btn('Take antibiotics',()=>startUse('pills'),me.use):null,1);
  $('bodyp').replaceChildren(...L)}
function bodyActs(A,k,it){viceActs(A,k);if(ITEMS[k].wear){A.append(btn(me.wear[ITEMS[k].wear]?'Wear instead':'Wear',()=>{wearIt(it);drawBag()}));if(ITEMS[k].rag)A.append(btn('Tear into '+itemName('cloth',ITEMS[k].rag),()=>tearUp(it)))}if(ITEMS[k].heal)A.append(btn(ITEMS[k].stop?'Use':'Take',()=>startUse(k),me.use||(me.hp>=100&&!(ITEMS[k].stop&&me.cut)&&!(k==='pain'&&me.leg&&!(me.numb>10)))));if(k==='pills')A.append(btn('Take',()=>startUse(k),me.use||!me.sick));if(k==='splint')A.append(btn('Use',()=>startUse(k),me.use||!me.leg||me.spl));
  if(k==='gen'){const ok=hm.h&&!hm.gen&&inHome(me.x,me.z,6);A.append(btn(!hm.h?'Needs a home':hm.gen?'Your home has one already':ok?'Set it up here':'Set it up (go to your home)',()=>{lose('gen',1);ask({k:'gen'});drawBag()},!ok))}}

// ---------- what you see and hear of it ----------
const rainU={uC:{value:new THREE.Vector3()},uS:{value:new THREE.Vector3()},R:{value:new THREE.Vector4(1,0,1,0)},H:{value:0},T:{value:0},A:{value:0},L:{value:1}};
const rainM=(()=>{const n=1500,p=[],c=[];for(let i=0;i<n;i++){const a=[Math.random(),Math.random(),Math.random()];for(let k=0;k<3;k++){p.push(...a);c.push(k)}}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setAttribute('c',new THREE.Float32BufferAttribute(c,1));
  const m=new THREE.Mesh(q,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,fog:false,uniforms:rainU,
    vertexShader:`attribute float c;uniform vec3 uC,uS;uniform vec4 R;uniform float T,H;varying float f;void main(){vec3 B=vec3(28.,16.,28.),p=position*B;p.y-=T*(14.+position.x*5.);p.x+=T*1.5;p=mod(p-uC,B)-B*.5+uC;f=c<.5?0.:1.;float w=.006+.0016*distance(p,uC);
      if(p.x>R.x&&p.x<R.y&&p.z>R.z&&p.z<R.w&&p.y<H){gl_Position=vec4(2.,2.,2.,1.);return;}p+=c<.5?vec3(-.055,.62,0.):uS*(c<1.5?w:-w);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader:'uniform float A,L;varying float f;void main(){gl_FragColor=vec4(vec3(.72,.78,.85)*L,A*(.25+.75*f));}'}));m.frustumCulled=false;m.visible=false;m.renderOrder=20;scene.add(m);return m})();
// street lamps and lit windows while the grid is up
const rgba=(geo,f)=>{const P=geo.attributes.position,a=[];for(let i=0;i<P.count;i++)a.push(1,1,1,f(P.getX(i),P.getY(i),P.getZ(i)));geo.setAttribute('color',new THREE.Float32BufferAttribute(a,4));return geo};
const warmC=C('#ffc878').convertSRGBToLinear(),glow=(geo,n,o={})=>{const m=new THREE.InstancedMesh(geo,new THREE.MeshBasicMaterial({color:warmC,transparent:true,vertexColors:true,depthWrite:false,...o}),Math.max(1,n));m.frustumCulled=false;m.visible=false;scene.add(m);return m};
const wins=homes.flatMap(h=>h.ops.filter(o=>o.k==='w')),lampI=[glow(rgba(new THREE.BoxGeometry(.24,.05,.24),()=>1),lamps.length),glow(rgba(new THREE.ConeGeometry(2.7,5,14,1,true).translate(0,2.55,0),(x,y)=>y>4?.16:0),lamps.length,{side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false}),glow(rgba(new THREE.CircleGeometry(5,24).rotateX(-Math.PI/2),(x,y,z)=>.42*Math.max(0,1-Math.hypot(x,z)/5)),lamps.length,{blending:THREE.AdditiveBlending,fog:false})],winI=glow(rgba(new THREE.PlaneGeometry(1,1.15),()=>.8),wins.length);
lamps.forEach(([x,z],i)=>{const y=height(x,z);putI(lampI[0],i,x,y+5.06,z,1,1,1,0,0);putI(lampI[1],i,x,y,z,1,1,1,0,0);putI(lampI[2],i,x,y+.17,z,1,1,1,0,0)});
let winK='';
function townLights(){const grid1=gridOn(),on=mode!=='menu'&&nightK>.2;for(const m of lampI){m.visible=on&&grid1;m.material.opacity=Math.min(1,nightK*1.2)}winI.visible=on&&(grid1||genOn());winI.material.opacity=Math.min(1,nightK*1.1);
  const k=hm.i+','+grid1+','+homePower()+','+reactVer;if(k===winK)return;winK=k;streetLamps.forEach((L,i)=>{const s=broken.has(L.k)?0:1;putI(lampI[0],i,L.x,L.y,L.z,s,s,s,0,0);putI(lampI[1],i,L.x,L.y-5.06,L.z,s,s,s,0,0);putI(lampI[2],i,L.x,L.y-4.89,L.z,s,s,s,0,0)});for(const m of lampI)m.instanceMatrix.needsUpdate=true;wins.forEach((o,i)=>{const lit=(o.h===hm.h?homePower()&&!lampOut():grid1&&hash(o.h.x,o.h.z)>.45)&&!(paneAt(o)&&broken.has(paneAt(o).k));lit?putI(winI,i,o.x+o.nx*.03,1.575,o.z+o.nz*.03,o.w,1,1,o.hor?(o.nz>0?0:Math.PI):o.nx*Math.PI/2,0):hideI(winI,i)});winI.instanceMatrix.needsUpdate=true}
const bodyShow=[rainM,...lampI,winI,genM,heliM];
let seenT=0,rainV=0,fogV=0;const greyA=C('#7d868c'),greyB=C('#a3a9ab'),_gc=new THREE.Color();
// runs every frame, right after light()
function weatherLook(dt,now){const play=mode!=='menu',k0=1-Math.exp(-dt*1.2),day=1-nightK;if(play&&!creator)winterSky(day);const k=Math.abs(g.t-seenT)>10?1:k0;seenT=g.t;rainV=play?lerp(rainV,rainAt(g.t),k):0;fogV=play?lerp(fogV,Math.max(fogAt(g.t),stormAt(g.t)*.93),k):0;const r=Math.max(rainV,play?snowV*.75:0),cover=Math.min(1,r*1.5),u=skyU;
  if(r>.01||fogV>.01){const w=Math.max(cover*.9,fogV*.92);_gc.copy(greyA).multiplyScalar(lerp(.1,.72,day));u.a.value.lerp(_gc,w);_gc.copy(greyB).multiplyScalar(lerp(.12,.8,day));u.b.value.lerp(_gc,w);scene.fog.color.copy(u.b.value).convertSRGBToLinear().multiplyScalar(lerp(.8,lerp(lerp(.62,1.5,cover),1.9,fogV),day));
    sun.intensity*=1-.72*Math.max(cover,fogV*.6);hemi.intensity*=1-.12*cover;scene.fog.near=lerp(lerp(scene.fog.near,10,cover),3,fogV);scene.fog.far=lerp(lerp(scene.fog.far,Math.min(scene.fog.far,120),cover),48,fogV)}scene.fog.far=Math.floor(scene.fog.far)+.715*lerp(1,.62/lerp(lerp(.62,1.5,cover),1.9,fogV),day);u.w.value=Math.max(cover*.92,fogV*.95);u.hz.value=Math.max(cover*.8,fogV);
  const roof=play&&inBunk(me.x,me.z)&&me.y<2?{x0:DEEP9.x,x1:DEEP9.x+DEEP9.w,z0:DEEP9.z,z1:-699.9,y1:6}:play&&(roofAt(cam.position.x,cam.position.z,cam.position.y-1)||roofAt(me.x,me.z,me.y));rainM.visible=rainV>.03;if(rainM.visible){rainU.uC.value.copy(cam.position);rainU.uS.value.set(1,0,0).applyQuaternion(cam.quaternion);rainU.T.value=now/1000%3600;rainU.A.value=.34*Math.min(1,rainV*1.3);rainU.L.value=lerp(.3,.95,day);roof?(rainU.R.value.set(roof.x0-.3,roof.x1+.3,roof.z0-.3,roof.z1+.3),rainU.H.value=roof.y1+2):rainU.R.value.set(1,0,1,0)}
  rainSound(rainV,!!roof&&!!roofAt(me.x,me.z,me.y));townLights();
  if(!play){heliM.visible=false;genM.visible=false;genH=null;gridWas=null;heliWas=false;return}syncGen();
  const on=gridOn();if(gridWas!==null&&gridWas!==on&&!on){log('The power is out. A generator can light your home');sfx('powerdown')}gridWas=on;
  const G=genOn()&&genSpot(hm.h);if(G)genSound(G.x,G.z);if(genM.visible)genM.position.y=height(genM.position.x,genM.position.z)+.02+(G?Math.sin(now/14)*.004:0);
  const H=heliAt(g.t);heliM.visible=!!H;if(H){if(!heliWas)log('A helicopter is coming. Its noise wakes zombies, so get inside');heliM.position.set(H.x,H.y,H.z);heliM.rotation.set(.1,H.a,Math.sin(now/1700)*.04,'YXZ');heliM.rot.rotation.y=now/28;heliM.tail.rotation.x=now/18;heliSound(H.x,H.y,H.z)}heliWas=!!H}
const body={rainAt,fogAt,tempAt,cutAt,heliAt,warmK,bitten,breakLeg,catchSick,cure,wearIt,bodyLive,genSpot,gridOn,homePower,roofAt,needs,simPower,okBody,wseed,drop};
