// ---------- handing something straight to a friend ----------
// Included after lively.js. F at a friend opens the backpack to choose what, and every thing in it gets a "Give to ..." button while a friend is within reach.
// {k:'hov',to,it}: the host passes it on, or sends it back when they are gone. What doesn't fit comes back the same way (back:1). me.ho is what the hands show.
// Also here: morePack(), what the four files handover, pushcar, yield and tie send about a survivor.
Object.assign(GEST,{hgive:1.35,htake:1.3});
function morePack(){const p=me.pu;return{ho:me.ho||0,su:me.sur|0,pu:p?[p.c+1,p.e,r1(p.x*10)/10,p.on?1:0,p.st|0]:0}}
{const was=mateBody;mateBody=function(m,s){m.ho=own(s.ho)?s.ho:'';m.sur=clamp(F(s.su)|0,0,2);const p=s.pu,c=Array.isArray(p)&&cars[(p[0]|0)-1];m.pu=c?{c:c.i,e:p[1]<0?-1:1,x:clamp(F(p[2]),-c.K.W/2,c.K.W/2),on:!!p[3],st:clamp(F(p[4])|0,-1,1)}:null;was(m,s)}}
const canGive=m=>m&&!m.st&&!(m.car>=0)&&!m.bed&&!m.safe&&sameLv(m.y)&&Math.hypot(m.x-me.x,m.z-me.z)<2.6&&!walled(me.x,me.z,m.x,m.z);
const giveTo=()=>me.st||me.car>=0?[]:[...mates.values()].filter(canGive).sort((a,b)=>Math.hypot(a.x-me.x,a.z-me.z)-Math.hypot(b.x-me.x,b.z-me.z));
let giveM=null;      // the friend the backpack was opened for
ACTK.push('giv');
{const was=buildNear;buildNear=function(){was();near.giv=null;if(me.st||me.car>=0||me.rd||me.sur||me.pu||!together())return;
  const m=giveTo().find(m=>{const d=Math.hypot(m.x-me.x,m.z-me.z);return d<1.9&&Math.cos(Math.atan2(m.x-me.x,m.z-me.z)-me.yaw)>.7});if(m){act1('giv',m.id,Math.hypot(m.x-me.x,m.z-me.z),{giv:m},m.x,m.y+1.3,m.z);near.giv=m}}}
{const was=wildTip;wildTip=function(){return was()||(near.giv&&!ACTK.some(k=>k!=='giv'&&near[k])?'F: hand something to '+near.giv.n:'')}}
{const was=wildKey;wildKey=function(){if(was())return true;if(!near.giv||ACTK.some(k=>k!=='giv'&&near[k]))return false;const id=near.giv.id;openBag();giveM=id;bagDirty=true;drawBag();log('Choose what to hand to '+mates.get(id).n);return true}}
{const was=closeBag;closeBag=function(...a){giveM=null;was(...a)}}

function giveIt(it,id){const m=mates.get(id);if(!canGive(m))return log('They are too far away');
  closeBag(true);me.ho=it.k;gesture('hgive');stepTo(m.x,m.z,.98,.5);sfx('wear');bagDirty=true;const e={k:'hov',to:id,it};log('You gave '+m.n+' '+itemName(it.k,it.n));net.host?hostHand(e,net.id):net.event(e)}
function givePart(it,n,id){const i=me.items.indexOf(it);if(i<0||!canGive(mates.get(id)))return log('They are too far away');it.n-=n;if(!it.n)me.items.splice(i,1);giveIt({...it,n},id)}
function giveGun(i,id){if(!me.have[i]||!canGive(mates.get(id)))return;const q={k:WPK[i],n:1,mag:me.mag[i],m:me.mods[i]};me.have[i]=0;me.mods[i]=0;me.mag[i]=0;if(me.w===i){me.w=0;me.re=0}giveIt(q,id)}
{const was=ivActs;ivActs=function(it){const A=was(it),d=ITEMS[it.k],one_=!(it.n>1)||d.sip;for(const m of giveTo().reverse()){if(giveM&&m.id!==giveM)continue;const L=[btn(one_?'Give to '+m.n:'Give '+m.n+' one',()=>givePart(it,one_?it.n:1,m.id))];if(!one_)L.push(btn('Give '+m.n+' all '+it.n,()=>givePart(it,it.n,m.id)));
    if(giveM){A.querySelector('.main')?.classList.remove('main');L.at(-1).classList.add('main')}A.prepend(...L)}return A}}
{const was=drawYou;drawYou=function(){was();const L=giveTo().filter(m=>!giveM||m.id===giveM),own_=WEP.map((_,i)=>i).filter(i=>i&&me.have[i]);if(ui?.loot&&!ivPlain(ui.loot))return;own_.forEach((i,n)=>{const e=$('guns').children[n];for(const m of e?L:[])e.append(btn('Give to '+m.n,()=>giveGun(i,m.id)))})}}
// friends come and go while the backpack is open
let giveK='';{const was=ivTick;ivTick=function(dt){was(dt);if(!ui)return;const k=giveTo().map(m=>m.id).join();if(k!==giveK){giveK=k;bagDirty=true}}}

// ---- the host passes it on ----
function hostHand(e,from){const it=okItem(e.it);if(!it)return;const P=id=>id===net.id?me:mates.get(id),a=P(from),b=P(e.to),ok=a&&b&&(e.back||!b.st&&Math.hypot(a.x-b.x,a.z-b.z)<7),to=ok?e.to:from,q={k:'hov',who:ok?from:e.to,it,back:ok&&!e.back?0:1};to===net.id?takeHand(q):net.event(q,to)}
function takeHand(e){const it=okItem(e.it);if(!it)return;const m=mates.get(e.who),n=m?.n||'Your friend';if(e.back){log(n+' has no room for '+itemName(it.k,it.n));receive(it,true);return}
  if(!ui&&!me.st&&!(me.car>=0)&&!me.bed&&!me.sur&&!me.pu&&!me.lad){me.ho=it.k;gesture('htake');if(m&&!(me.v>.5))stepTo(m.x,m.z,.98,.5)}
  log(n+' hands you '+itemName(it.k,it.n));setTimeout(()=>{if(me.st){putDown(it);return}const left=receive(it);if(left){const b={k:'hov',to:e.who,it:{...it,n:left},back:1};net.host?hostHand(b,net.id):net.event(b)}},620)}
{const was=net.on.event;net.on.event=(from,e)=>{if(e?.k!=='hov')return was(from,e);if(mode==='menu')return;net.host?hostHand(e,from):takeHand(e)}}

// ---- both pairs of hands meet halfway, at the height of the chest ----
function mateOfHand(m){const p=m.g.position,f=m.g.rotation.y;let b=null,bd=2.3;for(const q of bodies2()){if(q===m)continue;const d=Math.hypot(q.g.position.x-p.x,q.g.position.z-p.z);if(d<bd&&Math.cos(Math.atan2(q.g.position.x-p.x,q.g.position.z-p.z)-f)>.3){bd=d;b=q}}return b}
const handK=m=>{const s=m===mine.m?me:[...mates.values()].find(q=>q.m===m);return s?.ho||''};
{const was=gesturePose;gesturePose=function(m,k,p,t,v){if(k!=='hgive'&&k!=='htake')return was(m,k,p,t,v);
  hideArms(m);const give_=k==='hgive',q=mateOfHand(m),a=m.g.position,b=q?.g.position,P=b?handSees(m,(a.x+b.x)/2,(a.y+b.y)/2+1.16,(a.z+b.z)/2):V(0,.2,.5),I=handK(m),d=ITEMS[I]||{},big=!!d.w&&!/^(pistol|knife|screwdriver)$/.test(I),B=V(-.2,-.06,.17),
    w=give_?ease(.2,.42,p)*(1-ease(.66,.95,p)):ease(.02,.34,p)*(1-ease(.5,.8,p)),dig=give_?pulse(0,.14,.2,.4,p):pulse(.55,.78,.86,1,p),has=give_?p>.13&&p<.5:p>.53&&p<.88;
  m.up.rotation.x+=.13*w+.05*dig;m.up.rotation.y+=(big?0:.16)*w;m.head.rotation.x=.16*dig-.02*w;m.head.rotation.y-=.1*w;
  const r=rest0('R').lerp(B,Math.max(dig,w)).lerp(P,w);r.y+=Math.sin(w*Math.PI)*.05;r.x-=(give_?.02:-.02)*w;r.z-=.06*w;if(big)r.x-=.13*w;hand(m,'R',r);
  m.Rh.rotation.set(-.25*w,0,(give_?1.25:1.35)*Math.max(w,dig*.5));
  if(big){const l=rest0('L').lerp(V(.2,-.02,.2),Math.max(dig,w)).lerp(V(P.x+.15,P.y,P.z-.05),w);hand(m,'L',l);m.Lh.rotation.set(-.25*w,0,-1.25*w)}else{const n=pulse(.3,.5,.62,.85,p)*.35;hand(m,'L',rest0('L').lerp(V(.16,.08,.3),n))}
  if(!has||!I){holdProp(m,'');return}
  // what is handed over lies across the palms
  const o=prop(m,'hand:'+I,I,d.w?1:d.wear?.7:.55);if(big){m.R.updateMatrix();m.Re.updateMatrix();m.Rh.updateMatrix();o.position.copy(r).add(hand2.set(.13,.05,.05));o.rotation.set(0,Math.PI/2,Math.PI/2)}
  else{o.position.set(0,-.1,.06).applyMatrix4(wristAt(m,'R'));o.position.y+=d.w?.02:.05;o.rotation.set(0,d.w?Math.PI/2:.3,d.w?Math.PI/2:0)}}}
const hand2=new THREE.Vector3();
setTimeout(()=>Object.assign(GF,{giveTo,giveIt,givePart,giveGun,takeHand,hostHand,near,openBag,closeBag,mateOfHand}),0);
