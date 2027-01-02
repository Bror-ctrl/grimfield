// ---------- the map you fill in as you explore, and what makes far places worth the walk ----------
// Other code can put marks on the map: marks.set('job',{x,z,n:'Clear the clinic',c:'#ffd24a'}) and marks.delete('job'). A mark shows even where nobody has been.
const marks=new Map(),MC=20,MN=HALF*2/MC,seen=new Uint8Array(MN*MN),found=new Set();let mapId=null,mapDirty=false,mapOn=false,mapT=0,mapSaveT=10,mapBase=null,mapDraw=0;
FIND.armory=[['rifle',1,1.6],['am5',60,4],['smg',1,1.4],['hunt',1,1],['am7',12,1.6],['shell',12,1.5],['bag3',1,1.2],['silencer',1,1.3],['scope',1,1.3],['light',1,.8],['band',2,.8]];BOXN.armory='weapon locker';
FIND.footlocker=[['band',1,2],['am9',8,1.6],['am5',10,1.4],['bar',1,2],['water',1,1.4],['beans',1,1],['cloth',2,1.6],['energy',1,.8],['pills',1,.4],['light',1,.25],['knife',1,.3]];BOXN.footlocker='foot locker';
FIND.vault=[['coin',40,3],['coin',80,1.2],['am9',12,.8],['band',1,.6],['pills',1,.4],['cloth',1,.4]];BOXN.vault='vault cabinet';
// ZEDS: how crowded the world is, for those who walk around and for what each square holds (areas.js)
const ZEDS=.5;
// friends who split up count as groups, and each group gets its own share of zombies
function wantZeds(pl){const G=[];for(const p of pl)if(!G.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<110))G.push(p);const n=nightK>.5,k=1+(G.length-1)*.5;
  return Math.min((20+6*(G.length-1))*Math.max(1,Math.min(1.6,RULES.zeds())),Math.round(ZEDS*RULES.zeds()*((n?13:7)*k+pl.length*(n?6:4)+G.reduce((s,p)=>s+dangerAt(p.x,p.z)*4,0)+Math.min(8,dayOf(g.t)*1.5))))}
function spawnNear(pl){const load=p=>{let n=0;for(const z of zeds.values())if(z.st!==3&&Math.hypot(z.x-p.x,z.z-p.z)<75)n++;return n/(1+dangerAt(p.x,p.z))},a=pl[Math.random()*pl.length|0],b=pl[Math.random()*pl.length|0];return a===b||load(a)<=load(b)?a:b}
const inLake=()=>me.x<-210&&me.z<10&&lakeD(me.x,me.z)<.8,wade=()=>inLake()?clamp(1.05-(LAKE.y-me.y)*.5,.5,1):1;

const b64=a=>{let s='';for(let i=0;i<a.length;i+=8){let v=0;for(let k=0;k<8;k++)v|=(a[i+k]?1:0)<<k;s+=String.fromCharCode(v)}return btoa(s)};
const readMaps=()=>{try{const o=JSON.parse(save('maps')||'{}');return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}catch{return{}}};
function loadMap(id){const o=Object.prototype.hasOwnProperty.call(readMaps(),id)?readMaps()[id]:null;if(!o||typeof o.b!=='string')return;try{const s=atob(o.b),n=s.length*8>=MN*MN?MN:48,d=(MN-n)/2;for(let i=0;i<n*n;i++)if(s.charCodeAt(i>>3)>>(i&7)&1)seen[((i/n|0)+d)*MN+i%n+d]=1}catch{}for(const n of Array.isArray(o.p)?o.p:[])if(PLACES.some(p=>p.n===n))found.add(n)}
function saveMap(){if(!mapId||!mapDirty)return;mapDirty=false;const o=readMaps(),keep=new Set(worlds().map(w=>w.id));delete o[mapId];for(const k in o)if(!keep.has(k))delete o[k];o[mapId]={b:b64(seen),p:[...found]};save('maps',JSON.stringify(o))}
addEventListener('pagehide',saveMap);
function reveal(x,z,r){const i0=Math.floor((x-r+HALF)/MC),i1=Math.floor((x+r+HALF)/MC),j0=Math.floor((z-r+HALF)/MC),j1=Math.floor((z+r+HALF)/MC);for(let j=Math.max(0,j0);j<=Math.min(MN-1,j1);j++)for(let i=Math.max(0,i0);i<=Math.min(MN-1,i1);i++)if(!seen[j*MN+i]&&Math.hypot((i+.5)*MC-HALF-x,(j+.5)*MC-HALF-z)<r){seen[j*MN+i]=1;mapDirty=true}}
function explore(dt,now){
  if(mode==='menu'){if(mapId!==null){saveMap();mapId=null;seen.fill(0);found.clear();marks.clear()}showMap(false);return}
  if(!playing)showMap(false);
  if((mapT-=dt)<0){mapT=.5;if(mapId!==wd.id){if(mapId){saveMap();seen.fill(0);found.clear()}mapId=wd.id;if(mapId)loadMap(mapId)}
    if(!me.safe&&!arrive){reveal(me.x,me.z,62);const p=placeAt(me.x,me.z,-6);if(p&&!found.has(p.n)){found.add(p.n);mapDirty=true;log(p.n+(p.danger>2?': the best loot, and the most dead':p.danger>1?': good loot, but many dead':''))}}
    for(const m of mates.values())if(!m.safe)reveal(m.x,m.z,62);
    for(const k of[...marks.keys()])if(k==='job'||k.startsWith('drop'))marks.delete(k);
    {const j=hm.job;if(j&&j.k!=='reach'&&!(j.k==='find'&&j.got))marks.set('job',{x:j.x,z:j.z,n:jobText(j)[0]})}for(const c of crates.values())if(!boxDone(c))marks.set('drop'+c.id,{x:c.x,z:c.z,n:'Supply drop',c:'#ffb37a'});
    for(const s of spots)if(s.m)s.m.visible=Math.hypot(s.x-me.x,s.z-me.z)<(s.inn?24:110)&&!(s.inn&&!storeySeen(s.y,cam.position.y))}      // inn: on a floor that is only seen from inside
  if((mapSaveT-=dt)<0){mapSaveT=10;saveMap()}
  if(mapOn&&now>mapDraw){mapDraw=now+120;drawMap()}}

const mapC=el('canvas');mapC.id='map';mapC.hidden=true;mapC.setAttribute('role','img');mapC.setAttribute('aria-label','Map of the valley');
{const s=el('style','','#map{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);width:min(88vh,92vw);height:min(88vh,92vw);border-radius:8px;border:3px solid #1d2420;box-shadow:0 10px 50px #000a;pointer-events:none}');document.head.append(s);document.body.append(mapC)}
function showMap(v){if(mapOn===v)return;mapOn=v;mapC.hidden=!v;mapDraw=0;if(v)burst(2400,.12,.12,'bandpass')}
addEventListener('keydown',e=>{if(e.code!=='KeyM'||e.repeat||!playing||ui||e.target.tagName==='INPUT')return;showMap(!mapOn)});
// the paper underneath: ground colours, water, trees, roads and roofs, drawn once
function paper(){const S=2048,k=S/HALF/2,c=el('canvas'),q=c.getContext('2d'),T=Math.sqrt(groundMat.px.length/4),t=el('canvas'),X=v=>(v+HALF)*k;c.width=c.height=S;t.width=t.height=T;const im=new ImageData(new Uint8ClampedArray(groundMat.px),T,T);t.getContext('2d').putImageData(im,0,0);
  q.imageSmoothingQuality='high';q.drawImage(t,0,0,S,S);q.fillStyle='#d9cfa652';q.fillRect(0,0,S,S);
  q.beginPath();for(let i=0;i<80;i++){const a=i/80*6.2832,r=lakeR(a);q.lineTo(X(LAKE.x+Math.cos(a)*r),X(LAKE.z+Math.sin(a)*r))}q.closePath();q.fillStyle='#4f7f93';q.fill();q.strokeStyle='#335663';q.lineWidth=2.5;q.stroke();
  q.fillStyle='#2f3f228c';for(const t of plants.trees){q.beginPath();q.arc(X(t.x),X(t.z),2.1,0,7);q.fill()}
  q.lineJoin=q.lineCap='round';const way=(w,col,f)=>{q.strokeStyle=col;for(const r of ROADS){if(!f(r))continue;q.lineWidth=w;q.beginPath();for(const p of r.pts)q.lineTo(X(p[0]),X(p[1]));q.stroke()}};way(6,'#6b5138',r=>r.dirt);way(3.4,'#c3a77c',r=>r.dirt);way(13,'#3a3b3a',r=>!r.dirt&&!r.own);way(8.5,'#d8d0b4',r=>!r.dirt&&!r.own);
  for(const[w,col]of[[6,'#3a3b3a'],[3.6,'#d8d0b4']])for(const s of STATIONS){q.lineWidth=w;q.strokeStyle=col;q.beginPath();for(const p of s.way)q.lineTo(X(p[0]),X(p[1]));q.stroke()}
  q.lineCap='butt';for(const[e,col]of[[3,'#3a3b3a'],[0,'#b9b6a4']])for(const r of ROADS)if(r.own){q.lineWidth=r.hw*2*k+e;q.strokeStyle=col;q.beginPath();for(const p of r.pts)q.lineTo(X(p[0]),X(p[1]));q.stroke()}
  q.lineWidth=2;q.strokeStyle='#2c2622';for(const o of[...covers,...cols])if(!o.r&&!o.up&&o.y0>=2.9&&o.x1-o.x0>5&&o.z1-o.z0>5){q.fillStyle=o.x1-o.x0>19||o.z1-o.z0>19?'#8f3a2c':'#a65b45';q.fillRect(X(o.x0),X(o.z0),(o.x1-o.x0)*k,(o.z1-o.z0)*k);q.strokeRect(X(o.x0),X(o.z0),(o.x1-o.x0)*k,(o.z1-o.z0)*k)}
  q.fillStyle='#8a7050';for(const d of DECKS)q.fillRect(X(d.x0),X(d.z0),(d.x1-d.x0)*k,(d.z1-d.z0)*k);
  const R=rng(88),W=(HALF-LIM)*k*1.8;for(let s=0;s<4;s++){q.save();q.translate(S/2,S/2);q.rotate(s*Math.PI/2);q.translate(-S/2,-S/2);q.fillStyle='#6d685c';q.fillRect(0,0,S,W);
    for(let x=-10;x<S;x+=17){const w=16+R()*14,h=W+6+R()*16;q.beginPath();q.moveTo(x,0);q.lineTo(x+w/2,h);q.lineTo(x+w,0);q.fill();q.beginPath();q.moveTo(x+w/2,h);q.lineTo(x+w,0);q.lineTo(x+w*.6,0);q.fillStyle='#4f4b42';q.fill();q.fillStyle='#6d685c'}q.restore()}
  return c}
const mapM=el('canvas');mapM.width=mapM.height=MN;
function drawMap(){mapBase=mapBase||paper();const S=Math.round(Math.min(innerHeight*.88,innerWidth*.92)*Math.min(2,devicePixelRatio||1));if(mapC.width!==S)mapC.width=mapC.height=S;const q=mapC.getContext('2d'),k=S/HALF/2,X=v=>(v+HALF)*k,u=S/760;
  q.imageSmoothingQuality='high';q.drawImage(mapBase,0,0,S,S);const m=mapM.getContext('2d'),im=m.createImageData(MN,MN);for(let i=0;i<seen.length;i++){im.data[i*4]=38;im.data[i*4+1]=43;im.data[i*4+2]=39;im.data[i*4+3]=seen[i]?0:255}m.putImageData(im,0,0);q.drawImage(mapM,0,0,S,S);
  q.textAlign='center';q.textBaseline='middle';q.lineJoin='round';const text=(s,x,y,sz,col='#fff')=>{q.font='700 '+sz*u+'px "Barlow Condensed","Bahnschrift","Arial Narrow",Arial,sans-serif';const w=q.measureText(s).width/2+6*u;x=clamp(x,w,S-w);y=clamp(y,10*u,S-10*u);q.lineWidth=4*u;q.strokeStyle='#141815';q.strokeText(s,x,y);q.fillStyle=col;q.fillText(s,x,y)};
  for(const p of PLACES)if(found.has(p.n))text(p.n,X(p.x),X(p.z)-(p.r>50?0:p.r*k*.5+9*u),p.r>50?17:13,'#f6efd8');
  const dot=(x,z,col,r=5)=>{q.beginPath();q.arc(X(x),X(z),r*u,0,7);q.fillStyle=col;q.fill();q.lineWidth=2*u;q.strokeStyle='#141815';q.stroke()};
  if(hm.h){const x=X(hm.h.x),y=X(hm.h.z),s=8*u;q.beginPath();q.moveTo(x-s,y);q.lineTo(x,y-s);q.lineTo(x+s,y);q.lineTo(x+s*.65,y);q.lineTo(x+s*.65,y+s*.8);q.lineTo(x-s*.65,y+s*.8);q.lineTo(x-s*.65,y);q.closePath();q.fillStyle='#b9d6a4';q.fill();q.lineWidth=2*u;q.strokeStyle='#141815';q.stroke();text('Home',x,y+17*u,14,'#d5ecc4')}
  for(const b of me.bags){dot(b.x,b.z,'#ffe08a');text('Your things',X(b.x),X(b.z)+14*u,14,'#ffe08a')}
  const named=[];for(const c of[...cars].sort((a,b)=>ready(b)-ready(a))){if(c.i===me.car||!seen[(Math.floor((c.z+HALF)/MC))*MN+Math.floor((c.x+HALF)/MC)])continue;dot(c.x,c.z,'#9fd0e6',4);if(!named.some(q=>Math.hypot(q.x-c.x,q.z-c.z)<46)){named.push(c);text(ready(c)?'Car, ready':'Car',X(c.x),X(c.z)+12*u,12,'#cfe8f2')}}      // cars you can repair, once you have been near them
  for(const b of marks.values()){dot(b.x,b.z,b.c||'#ffd24a',6);text(b.n,X(b.x),X(b.z)+15*u,15,b.c||'#ffd24a')}
  drawRings(q,X,k,u,text);
  for(const b of mates.values())if(b.st<2){dot(b.x,b.z,PCOL[b.c]);text(b.n,X(b.x),X(b.z)+14*u,15)}
  q.save();q.translate(X(me.x),X(me.z));q.rotate(Math.PI-me.yaw);q.beginPath();q.moveTo(0,-12*u);q.lineTo(7.5*u,8*u);q.lineTo(0,4*u);q.lineTo(-7.5*u,8*u);q.closePath();q.fillStyle='#fff';q.fill();q.lineWidth=2.5*u;q.strokeStyle='#cf4327';q.stroke();q.restore();
  text('N',S/2,13*u,17);text('100 m',X(-HALF+70),S-26*u,13);q.fillStyle='#fff';q.fillRect(X(-HALF+20),S-15*u,100*k,3*u);text('M: close',S-45*u,S-16*u,14)}
setTimeout(()=>Object.assign(GF,{marks,seen,found,showMap,saveMap,wantZeds,spawnNear}),0);
