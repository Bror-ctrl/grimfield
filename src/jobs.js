// ---------- jobs from the radio at home, and supply drops. The host runs them, everyone sees them ----------
const JOBP=[{n:'the clinic',x:20,z:17,r:8},{n:'the grocery shop',x:-26,z:-17,r:8},{n:'the police station',x:20,z:-17,r:8},{n:'the gas station',x:40,z:15,r:9},{n:'the farm',x:-85,z:-66,r:11},{n:'the army camp',x:95,z:-90,r:16},{n:'the forest cabin',x:-85,z:85,r:9},
  {n:'the hospital',x:105,z:345,r:16},{n:'the sawmill',x:-67,z:-346,r:14},{n:'Ashdown Farm',x:-306,z:296,r:18},{n:'Fort Garrick',x:362,z:-296,r:16},{n:'the church in Millbrook',x:310,z:327,r:12},{n:'the diner on Route 9',x:308,z:-9,r:10},{n:'the helicopter crash',x:190,z:-192,r:10},{n:'the cabins by the lake',x:-315,z:-14,r:14}];   // saved jobs remember the number, so add new places last
const JOBN={clear:'Clear',find:'Bring back the case',hold:'Hold the beacon',reach:'Reach the supply drop'};
const jobText=j=>{if(j.k==='final')return finalText(j);const p=JOBP[j.p];return j.k==='clear'?['Clear '+p.n,j.left+' zombies left']:j.k==='find'?['Find the marked case',j.got?'Bring it to the radio at home':'It is somewhere at '+p.n]:j.k==='hold'?['Hold the beacon at '+p.n,j.left>0?'Stay close for '+Math.ceil(j.left)+' more seconds':'']:['Reach the supply drop','Open it before it is gone']};
const offerText=j=>{if(j.k==='final')return FINAL_OFFER;const n=JOBP[j.p].n;return j.k==='clear'?['Clear '+n,'Kill all '+j.left+' zombies there.']:j.k==='find'?['A case at '+n,'Find the marked case and bring it to this radio.']:j.k==='hold'?['A beacon at '+n,'Stay close to it for '+j.left+' seconds. They will hear it.']:['Call a supply drop','A plane drops a crate. Get there before it is gone.']};
const okJob=j=>{if(!j||!own2(JOBN,j.k)||!JOBP[j.p])return null;return{k:j.k,p:j.p|0,x:clamp(F(j.x),-LIM,LIM),z:clamp(F(j.z),-LIM,LIM),left:clamp(F(j.left),0,200),got:clamp(F(j.got)|0,0,2),c:F(j.c)}};
const own2=(o,k)=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(o,k);
function takeJob(e){const was=hm.job;hm.job=okJob(e.j);hm.offers=(Array.isArray(e.of)?e.of:[]).slice(0,3).map(okJob).filter(Boolean);const d=clamp(F(e.jd)|0,0,9999);if(was&&!hm.job&&d>hm.done)jobDoneSnd();hm.done=d;showBeacon()}
const jobDoneSnd=()=>sfx('jobdone');
const beaconM=beaconModel();beaconM.visible=false;scene.add(beaconM);
function showBeacon(){const j=hm.fin||hm.job;beaconM.visible=j?.k==='hold'||(j?.k==='final'&&j.got>0);if(beaconM.visible)beaconM.position.set(j.x,height(j.x,j.z),j.z)}
function openSpot(p,far0=0){for(let i=0;i<200;i++){const a=rand(0,6.28),d=rand(far0,p.r+4+i*.05),x=p.x+Math.cos(a)*d,z=p.z+Math.sin(a)*d;if(inFree(x,z)&&FREE(x,z))return[r1(x),r1(z)]}return[p.x,p.z]}
const DROP_JOB=.15,DROP_P=.2;      // how often the radio offers a supply drop, and how often a plane that could come does
// three different jobs to choose from, new ones after each job
function makeOffers(){const n=everyone().length,ks=['clear','find','hold'].sort(()=>Math.random()-.5),ps=JOBP.map((_,i)=>i).filter(i=>!JOBP[i].fin&&(!hm.h||Math.hypot(JOBP[i].x-hm.h.x,JOBP[i].z-hm.h.z)>22)).sort(()=>Math.random()-.5);
  if(Math.random()<DROP_JOB)ks[Math.random()*3|0]='reach';
  {const H=hm.h||me,d=i=>Math.hypot(JOBP[i].x-H.x,JOBP[i].z-H.z),c=ps.slice().sort((a,b)=>d(a)-d(b)).slice(0,5),a=c[Math.random()*c.length|0];ps.splice(ps.indexOf(a),1);ps.unshift(a)}   // one job is always close to home
  hm.offers=ks.map((k,i)=>{const p=ps[i];return{k,p,x:JOBP[p].x,z:JOBP[p].z,left:k==='clear'?5+n*2+Math.min(5,hm.done):k==='hold'?60:0,got:0,c:0}});if(finalReady())hm.offers[2]=finalOffer()}
function hostJob(e,by){
  if(e.k==='job'){if(!hm.h)return;if(!hm.offers.length)makeOffers();if(e.i>=0&&!hm.job&&hm.offers[e.i]){const j=hm.job={...hm.offers[e.i]},p=JOBP[j.p];
      if(j.k==='hold')[j.x,j.z]=openSpot(p,2);if(j.k==='find'){const L=loot.filter(l=>Math.hypot(l.x-p.x,l.z-p.z)<p.r+4),s=L[Math.random()*L.length|0];[j.x,j.z]=s?[r1(s.x+.12),r1(s.z+.12)]:openSpot(p);hostDrop({k:'case',n:1},j.x,j.z);j.c=oid-1}
      if(j.k==='reach'){const q=callDrop();j.x=q.x;j.z=q.z;j.c=q.id}if(j.k==='final')startFinal(j);showBeacon();tell('New job: '+jobText(j)[0])}}
  else if(e.k==='nojob'){if(!hm.job)return;dropCase();hm.job=null;makeOffers();showBeacon();tell('The job was given up')}
  else if(e.k==='hand'){if(hm.job?.k==='find')finish();else{by===net.id?receive({k:'case',n:1},true):net.event({k:'got',it:{k:'case',n:1}},by)}}
  else if(e.k==='opened'){if(hm.job?.k==='reach'&&hm.job.c===e.id)finish()}
  homeT=0;bagDirty=true}
function dropCase(){for(const d of[...drops.values()])if(d.it.k==='case'){gone(drops,d.id);objT=0}}
const PRIZE=[[{k:'silencer',n:1}],[{k:'scope',n:1}],[{k:'light',n:1}],[{k:'bow',n:1,mag:1},{k:'arrow',n:12}],[{k:'smg',n:1,mag:30},{k:'am9',n:40}],[{k:'hunt',n:1,mag:5},{k:'am7',n:15}],[{k:'bag3',n:1}],[{k:'am5',n:60}],[{k:'shotgun',n:1,mag:6},{k:'shell',n:16}]];
function finish(){const n=everyone().length,W=[...PRIZE[Math.random()*PRIZE.length|0].map(i=>({...i})),{k:'band',n:Math.min(4,1+n)},{k:'scrap',n:3+n},{k:'coin',n:20+Math.min(40,hm.done*5)},{k:['beansh','souph'][Math.random()*2|0],n:3},{k:['am9','shell','am5','am7'][Math.random()*4|0],n:16}];let full=0;
  for(const it of W){const left=hm.h?stow(okItem(it)):it.n;if(left&&hm.h?.radio){full=1;const[x,z]=homeSpot();hostDrop({...it,n:left},x,z)}}
  hm.job=null;hm.done++;makeOffers();dropCase();showBeacon();jobDoneSnd();tell('Job done. The reward is '+(full?'on the floor at home':'in the storage chest'));homeT=0;bagDirty=true}
function jobKill(z){const j=hm.job;if(!j||j.k!=='clear')return;j.left--;homeT=0;if(j.left<=0)finish()}
let jobT=0;
function zedAt(x,z,r0,r1_,pl,tag){for(let i=0;i<24;i++){const a=rand(0,6.28),d=rand(r0,r1_),X=x+Math.cos(a)*d,Z=z+Math.sin(a)*d;if(Math.abs(X)>LIM-8||Math.abs(Z)>LIM-8||!inFree(X,Z)||inHome(X,Z,1)||inPost(X,Z,12)||pl.some(q=>Math.hypot(q.x-X,q.z-Z)<9))continue;addZed(X,Z,pickType());const q=zeds.get(zid-1);if(tag)q.j=1;return q}return null}
function simJobs(dt,pl,up){
  // supply drops also come by themselves, but rarely: about one in two weeks of game time, or two hours of play
  if(!hm.drop)hm.drop=g.t+rand(420,600);if(g.t>hm.drop&&up.length){hm.drop=g.t+rand(620,900);const h=hourOf(g.t);if(h>7&&h<20&&!crates.size&&!hordeOn.on&&Math.random()<DROP_P)callDrop()}
  hostStoryTick(dt,pl,up);
  const j=hm.job;if(!j||(jobT-=dt)>0)return;const st=.5;jobT=st;if(j.k==='final')return simFinal(j,st,pl,up);const near=up.filter(p=>Math.hypot(p.x-j.x,p.z-j.z)<55);
  if(j.k==='clear'&&near.length){let a=0;for(const z of zeds.values())if(z.j&&z.st!==3)a++;const P=JOBP[j.p];for(let i=0;i<3&&a<Math.min(j.left,9);i++)if(zedAt(P.x,P.z,0,P.r+3,pl,1))a++}
  if(j.k==='find'){const d=drops.get(j.c),got=d?0:1;if(d)d.t=0;if(got!==j.got){j.got=got;homeT=0;if(got)tell('The case was picked up. Bring it home')}if(d&&near.length&&!j.gd){j.gd=1;for(let i=0;i<3;i++)zedAt(j.x,j.z,4,13,pl)}}
  if(j.k==='hold'){const c=up.filter(p=>Math.hypot(p.x-j.x,p.z-j.z)<11);if(c.length){j.left-=st;homeT=Math.min(homeT,performance.now()+900);let a=0;for(const z of zeds.values())if(z.st!==3)a++;if(a<9+c.length*3&&Math.random()<.42){const q=zedAt(j.x,j.z,20,32,pl);if(q){q.tg=c[0].id;q.al=25}}if(j.left<=0)finish()}}
  if(j.k==='reach'){const c=crates.get(j.c);if(!c){hm.job=null;makeOffers();homeT=0;tell('The supply drop is gone')}}}

// ---------- supply drops: a plane, a parachute, a crate. Every player finds their own things in it ----------
const crates=new Map(),FALL=22,CRATE_T=540,planeM=planeModel();planeM.visible=false;scene.add(planeM);
function showCrate(id,x,z,age){const m=supplyModel(),y=height(x,z);m.position.set(x,y+70,z);m.rotation.y=x;scene.add(m);const c={id,cid:id,x,z,hw:.65,hd:.65,k:'supply',items:null,at:0,y,age,m,a:hash(x,z)*6.28,sol:null,down:false};crates.set(id,c);if(age<4)log('A plane is dropping supplies')}
function dropCrate(id){const c=crates.get(id);if(!c)return;scene.remove(c.m);if(c.sol)c.sol.off=true;crates.delete(id)}
const landed=()=>[...crates.values()].filter(c=>c.down);
function callDrop(){let x=0,z=0;const from=hm.h||me;for(let i=0;i<300;i++){x=clamp(from.x+rand(-130,130),-LIM+20,LIM-20);z=clamp(from.z+rand(-130,130),-LIM+20,LIM-20);const d=Math.hypot(x-from.x,z-from.z);if(d>45&&d<130&&inFree(x,z)&&FREE(x,z)&&FREE(x+1,z)&&FREE(x-1,z)&&FREE(x,z+1)&&FREE(x,z-1)&&!plants.trees.some(t=>Math.hypot(t.x-x,t.z-z)<3))break}showCrate(oid++,r1(x),r1(z),0);objT=0;return crates.get(oid-1)}
let smokeT=0;const cFlare=C('#a8281c').convertSRGBToLinear();
function simCrates(dt,now){planeM.visible=false;beaconM.lamp.visible=now%900<450;
  for(const c of crates.values()){c.age+=dt;if(c.age>CRATE_T){if(net.host){dropCrate(c.id);objT=0}continue}
    const q=clamp((c.age-7)/(FALL-7),0,1),h=(1-q)*62;c.m.visible=c.age>6.6;c.m.position.y=c.y+h;c.m.rotation.z=Math.sin(now/700)*.07*Math.min(1,h/8);c.m.chute.visible=q<1;
    if(c.age<14){const d=(c.age-6.8)*34,s=Math.sin(c.a),k=Math.cos(c.a);planeM.visible=true;planeM.position.set(c.x+s*d,c.y+72,c.z+k*d);planeM.rotation.set(0,c.a,0);planeSound(planeM.position.x,planeM.position.z)}
    if(q>=1&&!c.down){c.down=true;c.sol={x0:c.x-.62,x1:c.x+.62,z0:c.z-.5,z1:c.z+.5,y0:c.y-1,y1:c.y+.95};solid(c.sol);sfx('thump',c.x,c.y+.5,c.z);puff(c.x,c.y+.3,c.z,16);if(net.host){const pl=everyone();for(const z of zeds.values())if(z.st===0&&Math.hypot(z.x-c.x,z.z-c.z)<75)z.inv={x:c.x+rand(-3,3),z:c.z+rand(-3,3),t:60}}}
    if(c.down&&net.host&&!c.gd&&everyone().some(p=>Math.hypot(p.x-c.x,p.z-c.z)<50)){c.gd=1;const pl=everyone();for(let i=0;i<4;i++)zedAt(c.x,c.z,3,14,pl)}
    const cd=Math.hypot(c.x-cam.position.x,c.z-cam.position.z);if(c.down&&cd>7&&cd<130&&(smokeT-=dt)<0){smokeT=.09;bit(c.x+rand(-.2,.2),c.y+1,c.z+rand(-.2,.2),rand(-.2,.5),rand(3.5,5.5),rand(-.2,.3),rand(.1,.22),rand(1.2,2),cFlare)}}}

// ---------- what the players see ----------
function jobTags(){if(hm.fin){const d=Math.round(Math.hypot(hm.fin.x-me.x,hm.fin.z-me.z));if(d>5)tag('fin',hm.fin.x,height(hm.fin.x,hm.fin.z)+2.8,hm.fin.z,'The mast '+d+' m','#9fd0e6')}const j=hm.job,L=[];if(j){const[a,b]=jobText(j),box=$('jobl'),key=a+b;if(box.k!==key){box.k=key;box.replaceChildren(el('b','',a),el('span','',b))}const d=Math.round(Math.hypot(j.x-me.x,j.z-me.z));if(j.k!=='reach'&&!(j.k==='find'&&j.got)&&d>5)tag('job',j.k==='clear'?JOBP[j.p].x:j.x,j.k==='hold'?2.8:4,j.k==='clear'?JOBP[j.p].z:j.z,'Job '+d+' m','#ffe08a')}else if($('jobl').k){$('jobl').k='';$('jobl').replaceChildren()}
  for(const c of crates.values()){const d=Math.round(Math.hypot(c.x-me.x,c.z-me.z));if(c.age>6&&d>4&&!boxDone(c))tag('drop'+c.id,c.x,c.m.position.y+1.6,c.z,'Supply drop '+d+' m','#ffb37a')}}
function drawRadio(box){const j=hm.job;if(j){const[a,b]=jobText(j),d=el('div','rec'),t=el('div');t.append(el('b','',a),el('span','',b));d.append(t);if(j.k==='find'&&count('case'))d.append(btn('Hand over',()=>{if(!count('case'))return;lose('case',1);gesture('radio');ask({k:'hand'});closeBag()}));d.append(btn('Give up',()=>ask({k:'nojob'})));box.replaceChildren(d,el('p','','One job at a time. Everyone works on the same one.'));return}
  box.replaceChildren(...hm.offers.map((o,i)=>{const[a,b]=offerText(o),d=el('div','rec'),t=el('div');t.append(el('b','',a),el('span','',b));d.append(t,btn('Take',()=>{gesture('radio');ask({k:'job',i});closeBag()}));return d}),el('p','',hm.offers.length?'Jobs done: '+hm.done+'. Rewards land in the storage chest.':'Listening…'))}
