// ---------- sharpening: a whetstone, and a better edge for a while ----------
// Weapons never break. A knife, machete, axe or spear that has been sharpened does a third more harm for its next EDGE_N hits, and then it is as it always was.
// The hits that are left are kept with what is fitted to the weapon, in the bits from 9 up (edgeOf in items.js), so they follow it into bags, chests and saves, and friends see the bright edge.
ITEMS.whetstone={n:'whetstone',max:1,val:12,t:'Gives a knife, machete, axe or spear a sharper edge. It lasts for about '+EDGE_N+' hits.'};
MORE_MODELS.whetstone=b=>{b.bev(0,-.012,0,.2,.03,.062,'#6f7672');b.bev(0,.014,0,.2,.024,.062,'#a39c8c');b.box(.02,.0268,.004,.12,.002,.034,'#7f8480');return b};
for(const[k,w]of[['toolchest',1.2],['cupboard',.3],['trunk',.35],['crate',.2],['locker',.25],['cargo',.3]])FIND[k]?.push(['whetstone',1,w]);
SFX.whet=[{ref:1.5,max:16,len:.5},(q,t)=>{nz(q,t,.3,.16,3400,{to:6200,q:4,a:.05});os(q,t,.3,.014,2900,{to:3700,type:'sawtooth'})}];
GEST.whet=5.6;
const WH_T=.62,cEdgeBit=lin('#ffd27a'),canWhet=()=>count('whetstone')>0||!!(ui?.loot?.bench&&ui.loot.cid===undefined);
let whet=null;
function sharpen(w){if(whet||me.st||me.car>=0||me.bed||me.use||me.heal||!me.have[w]||!BLADES.includes(w)||!canWhet())return;if(edgeOf(me.mods[w])>=EDGE_N)return log('The '+WEP[w].n.toLowerCase()+' is as sharp as it gets');
  closeBag();swap(w);me.w=w;me.re=0;me.fill=null;gesture('whet');whet={w,t:0,n:me.gn,s:0}}
function whetStep(dt){const q=whet;if(!q)return;const off=me.st||me.car>=0||me.w!==q.w||me.gn!==q.n||me.gk!=='whet'||me.v>.4||me.hurt>.9||fire||me.aim||ui;if(off){whet=null;if(me.gn===q.n)gesture('');return}
  q.t+=dt;if(q.t>=GEST.whet-.35){whet=null;me.mods[q.w]=me.mods[q.w]&511|EDGE_N<<9;bagDirty=true;log('The '+WEP[q.w].n.toLowerCase()+' is sharp. It does a third more harm for '+EDGE_N+' hits');store()}}
{const was=simFeel;simFeel=function(dt){was(dt);whetStep(dt)}}
// what it does
const edgeK=()=>BLADES.includes(me.w)&&edgeOf(me.mods[me.w])?1.33:1;
function edgeUse(){const w=me.w,n=edgeOf(me.mods[w]);if(!n||!BLADES.includes(w))return;me.mods[w]=me.mods[w]&511|n-1<<9;bagDirty=true;if(n===1)log('The edge of your '+WEP[w].n.toLowerCase()+' has worn off')}
const edgeNote=w=>BLADES.includes(w)&&edgeOf(me.mods[w])?', sharp for '+edgeOf(me.mods[w])+(edgeOf(me.mods[w])>1?' more hits':' more hit'):'';
function sharpActs(A,k){if(k==='whetstone')for(const w of BLADES)if(me.have[w])A.append(btn('Sharpen the '+WEP[w].n.toLowerCase(),()=>sharpen(w),edgeOf(me.mods[w])>=EDGE_N))}
function sharpRows(){return BLADES.filter(w=>me.have[w]).map(w=>{const d=el('div','rec'),m=el('img'),t=el('div'),n=edgeOf(me.mods[w]);m.src=icons[WPK[w]];m.alt='';t.append(el('b','','Sharpen the '+WEP[w].n.toLowerCase()),el('span','',n?'Sharp for '+n+' more hits':'A third more harm for '+EDGE_N+' hits'));d.append(m,t,btn('Sharpen',()=>sharpen(w),n>=EDGE_N));return d})}

// ---- how it looks: on one knee, the blade across the thigh, the stone along the edge and back ----
// hold: where the left hand has it, along the handle. tilt: how the edge is turned
const WHET={4:{hold:-.01,at:[.1,.25,.36]},10:{hold:-.01,at:[.2,.25,.34]},14:{hold:.1,at:[.17,.25,.35]},12:{hold:.56,at:[.17,.26,.35]}};
const edgeAt=(w,u)=>{const L=EDGES[w];let n=0;const D=L.slice(1).map((p,i)=>{const d=Math.hypot(p[0]-L[i][0],p[1]-L[i][1]);n+=d;return d});let d=u*n,i=0;while(i<D.length-1&&d>D[i])d-=D[i++];const k=clamp(d/D[i],0,1);return[lerp(L[i][0],L[i+1][0],k),lerp(L[i][1],L[i+1][1],k)]};
const _wX=new THREE.Vector3(),_wM=new THREE.Matrix4(),_wP=new THREE.Vector3();
{const was=gesturePose;gesturePose=function(m,k,p,t,v){if(k!=='whet')return was(m,k,p,t,v);
  const w=BLADES.includes(m.whW)?m.whW:4,W=WHET[w],T=p*GEST.whet,on=ease(0,.45,T)*(1-ease(GEST.whet-.4,GEST.whet,T));onKnee(m,on*(v<.6?1:0),.36);hideArms(m);
  const s0=clamp(T-.6,0,GEST.whet-1.3),n=Math.floor(s0/WH_T),f=s0/WH_T-n,go=f<.62?smooth(f/.62):1-smooth((f-.62)/.38),work=T>.6&&T<GEST.whet-.7,side=n&1?1:-1,sd=side*(1-2*ease(.8,1,f)*(n>=0?1:0)),done=clamp(s0/(GEST.whet-1.3),0,1);
  m.up.rotation.x+=(.03*go)*on;m.head.rotation.x+=.42*on;m.head.rotation.y+=(.12-.2*go)*on;
  // the blade points to the right, the edge up and away
  const D=V(-.95,.05,.2).normalize(),E=V(0,.9,.34+.2*sd);E.addScaledVector(D,-E.dot(D)).normalize();_wX.crossVectors(D,E);_wM.makeBasis(_wX,D,E);
  const o=prop(m,'whet9',WPK[w]);if(!o.own&&o.edge){o.own=1;o.edge.geometry=o.edge.geometry.clone()}
  const G=V(...W.at),from=V(.2,-.06,.2);o.quaternion.setFromRotationMatrix(_wM);o.position.copy(from.lerp(G,on)).addScaledVector(D,-W.hold);
  if(o.edge){const N=o.edge.geometry.index?o.edge.geometry.index.count:o.edge.geometry.attributes.position.count;o.edge.visible=done>.02||m.whE;o.edge.geometry.setDrawRange(0,m.whE?N:Math.round(N*done/18)*18)}
  gripHand(m,'L',V(...W.at).lerp(V(.2,-.06,.2),1-on),D.clone(),PL);
  const[ez,ey]=edgeAt(w,w===12?go:lerp(.02,.98,go)),c=V(side*.012,ey,ez+.006).applyQuaternion(o.quaternion).add(o.position),S=prop(m,'whet8','whetstone',.62),r=V(-.2,-.1,.25),P=r.clone().lerp(c,on);if(f>=.62&&work)P.addScaledVector(E,.03*Math.sin((f-.62)/.38*Math.PI));
  S.position.copy(P);S.quaternion.copy(o.quaternion);S.rotateX(.25);S.rotateZ(Math.PI/2+side*.25);S.translateY(side<0?.018:-.018);
  hand(m,'R',P.clone().add(V(0,.035,-.035)));
  if(work&&m.whN!==n){m.whN=n;const q=m.g.position;sfx('whet',q.x,q.y+.7,q.z,{e:.9+.05*(n%3)})}if(!work)m.whN=-1;
  if(work&&f<.6&&Math.random()<.4){m.up.updateWorldMatrix(true,false);_wP.copy(c);m.up.localToWorld(_wP);bit(_wP.x,_wP.y,_wP.z,rand(-.5,.5),rand(.2,1),rand(-.5,.5),rand(.006,.012),rand(.12,.3),cEdgeBit)}}}
