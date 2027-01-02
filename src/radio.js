// ---------- radio: three stations, in cars and in living rooms ----------
// Included after ears.js. What is said and played: radiodata.js (made by tools/radio.py), the sound itself is in radio/.
// The host is the studio: it decides what each station sends next and tells the others, so everybody hears the same thing at the same
// moment. An item is a list of clips in a row; '_5' is five seconds of nothing. The news only says what is true right now (radioNews).
// RA.on: which radios are on. cars have c.rad. 0 is off, otherwise the number of a station.
const RSTN=[null,{n:'Valley FM',f:'96.2',lo:200,hi:5200},{n:'The Golden Hour',f:'88.4',lo:280,hi:4200},{n:'Valley Watch',f:'162.5',lo:420,hi:3000}];
const RPLACE=['Grimfield','Army camp','Old barn','Ranger cabin','Hollow Lake','Northwood Sawmill','Fort Garrick','St. Brigid Hospital','Southgate','Ashdown Farm','Millbrook','Route 9 Diner','Helicopter crash','Hunters’ camp','Lost convoy','Radio mast','Harrow','Harrow Airport','Elmsworth','Pinewood trailer park','Sunset Motel','Power station','Blackgate Prison','Hollis Orchard','Flight 207','Gravel quarry','Trading post','Scrapper camp','Raider camp','Raider stronghold'];      // in the order of tools/radiolines.py
const RA={on:new Map(),air:[],off:0,last:performance.now(),halt:true,songs:[[],[],[],[]],said:[],turn:[0,0,0,0],noise:0,cap:'',buf:new Map(),glow:new Map(),world:null};
const RSETS=radioSpots.map((s,i)=>({...s,i,k:'r'+i}));
const radioNow=()=>((RA.halt?RA.last:performance.now())-RA.off)/1000,rOk=s=>clamp(F(s)|0,0,3),setOn=s=>broken.has(s.k)?0:RA.on.get(s.i)||0;
const clipLen=id=>id[0]==='_'?clamp(+id.slice(1)||0,0,60):RCLIP[id][0],isSong=id=>/^[sg]_/.test(id),isPlace=id=>/^at\d/.test(id);
// when each clip of an item starts, and how long all of it is
function rItem(L,at){let t=0;const st=L.map((id,i)=>{if(i)t+=isPlace(id)?.08:isSong(id)||isSong(L[i-1])?.9:.38;const a=t;t+=clipLen(id);return a});return{L,st,d:t+.7,t0:radioNow()-at}}

// ---- the studio (host) ----
// one that was not used lately
function rFresh(L){const a=L.filter(x=>!RA.said.includes(x)),x=one(a.length?a:L);RA.said.push(x);if(RA.said.length>11)RA.said.shift();return x}
function rSong(s){const all=Object.keys(RCLIP).filter(k=>k[0]==='sg'[s-1]&&k[1]==='_');if(!RA.songs[s].length)RA.songs[s]=all.map(k=>[Math.random(),k]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);return RA.songs[s].pop()}
function rNear(x,z){let b=0,bd=1e9;for(const p of PLACES){const i=RPLACE.indexOf(p.n),d=Math.hypot(p.x-x,p.z-z)-p.r;if(i>=0&&d<bd){bd=d;b=i}}return'at'+b}
// everything out there that is worth telling, the most important first
function radioFacts(){const L=[],E=ev;
  if(heliC&&g.t>heliC.t+HFALL+2&&g.t<heliC.t+HFALL+600)L.push(['e_heli',rNear(heliC.x,heliC.z),'e_heli2']);
  for(const c of crates.values())if(!opened.has(c.id)&&!(heliC&&Math.hypot(c.x-heliC.x,c.z-heliC.z)<12)){L.push(['e_drop',rNear(c.x,c.z),'e_drop2']);break}
  if(E&&!E.over&&!E.sprung){if(E.k==='strand'&&E.st==='wait')L.push(['e_strand',rNear(E.x,E.z),'e_trap']);if(E.k==='hurt'&&E.st==='wait')L.push(['e_hurt',rNear(E.x,E.z),'e_trap']);if(E.k==='camp'&&E.st==='sit')L.push(['e_camp',rNear(E.x,E.z)])}
  const M=[],W=wander.filter((w,i)=>!w.ev&&!w.team&&w.mem.filter(m=>!m.dead).length>1);if(W.length){const w=one(W);M.push(['e_group',rNear(w.x,w.z)])}
  const A=[...areas.keys()].filter(c=>areaGone(c)>.7&&placeAt(areaX(c),areaZ(c)));if(A.length){const c=one(A);M.push(['e_clear',rNear(areaX(c),areaZ(c))])}
  return[...L,...M.sort(()=>Math.random()-.5)]}
function radioWeather(){const r=rainAt(g.t);return r>.25?'w_rain':fogAt(g.t)>.35?'w_fog':[20,40,60,80].some(d=>rainAt(g.t+d)>.3)?'w_soon':tempAt(g.t)<6?'w_cold':'w_dry'}
const radioPower=()=>{const c=cutAt();return g.t>=c?'p_out':c-g.t<300?'p_soon':'p_on'};
function radioNews(short){const h=hourOf(g.t),F_=radioFacts(),T=['t_army','t_hosp','t_trade','t_sound','t_lure','t_night','t_water',...(knows('kane')?[]:['t_raid'])];
  const L=[h>=5&&h<11?'n_morn':h>=20||h<5?'n_night':'n_open',radioWeather()];if(!short&&Math.random()<.5)L.push(radioPower());
  const N=F_.slice(0,short?1:2);L.push(...(N.length?N.flat():['e_none']));L.push(rFresh(T));if(!short)L.push(rFresh(T),'n_close');return L.filter((x,i)=>L.indexOf(x)===i||isPlace(x))}
function radioTalk(){const h=hourOf(g.t),L=['d_id','d_still','d_drive','d_req','d_loud','d_water','d_socks','d_peach','d_ads','d_id2'];
  if(h>=5&&h<10)L.push('d_morn','d_morn');if(h>=18&&h<22)L.push('d_eve','d_eve');if(h>=22||h<4)L.push('d_night','d_night','d_alone');if(rainAt(g.t)>.3)L.push('d_rain','d_rain');if(tempAt(g.t)<5)L.push('d_cold');return rFresh(L)}
function rNext(s){const n=RA.turn[s]++;
  if(s===1)return n%3===2?['d_news',...radioNews(true),'d_back',rSong(1)]:[radioTalk(),rSong(1)];
  if(s===2)return[rFresh(['o_id','o_self','o_fair','o_apple','o_clock','o_next','o_next','o_empty','o_motel','o_diner']),rSong(2)];
  return n%2?['_6']:radioNews(false)}
function rAir(s,L,at=0){RA.air[s]=rItem(L,at);if(net.host)net.event({k:'rad',s,L,at:Math.round(at*100)/100})}
function radioStudio(){for(let s=1;s<4;s++){const A=RA.air[s],t=radioNow();if(A&&t<A.t0+A.d)continue;const L=rNext(s);rAir(s,L,A?0:Math.random()*Math.min(70,rItem(L,0).d*.6))}      // at the start you come in somewhere in the middle
  if(ev?.k==='pass'&&!ev.rad){ev.rad=1;const c=cars[ev.c];if(c&&Math.random()<.65)carTune(c,1+(Math.random()*2|0),'')}      // some who drive by have music on
  for(const c of cars)if(c.rad&&stowed(c))carTune(c,0,'')}
// the dead like it too. They come to the radio, not to you
function radioLure(){for(const[x,z,r]of[...cars.filter(c=>c.rad&&c.bat).map(c=>[c.x,c.z,14]),...RSETS.filter(setOn).map(s=>[s.x,s.z,18])]){if(inPost(x,z))continue;
  for(const q of zeds.values()){if(q.st===3||q.sees||q.h||TYPES[q.t].gun||q.al>12)continue;const d=Math.hypot(q.x-x,q.z-z);if(d>r||d<1.6)continue;q.tg='';q.al=q.pal=10;q.lx=x+rand(-.8,.8);q.lz=z+rand(-.8,.8);q.srch=0;q.lost=0;q.bt=0}}}

// ---- switching ----
function setTune(s,v){RA.on.set(s.i,v);if(net.host)net.event({k:'rset',i:s.i,s:v});sfx('tuner',s.x,s.y,s.z)}
function carTune(c,v,by){c.rad=v;if(net.host)net.event({k:'carrad',c:c.i,s:v,by});if(by&&caWho(by)&&!acts.get(by))act(by,'tune',c.i);sfx('tuner',c.x,c.y+1,c.z)}
function hostRadio(e,by){const P=by===net.id?me:mates.get(by);if(!P||P.st)return;
  if(e.k==='rset'){const s=RSETS[e.i];if(s&&!broken.has(s.k)&&Math.hypot(P.x-s.x,P.z-s.z)<3)setTune(s,rOk(e.s))}
  else{const c=cars[e.c];if(c&&c.bat&&c.seats.slice(0,2).includes(by))carTune(c,rOk(e.s),by)}}
const askRadio=e=>net.host?hostRadio(e,net.id):net.event(e);
function useRadio(){const s=near.rset;if(!s)return;me.face=Math.atan2(s.x-me.x,s.z-me.z);gesture('tune');askRadio({k:'rset',i:s.i,s:(setOn(s)+1)%4})}
function carRadio(){const c=cars[me.car];if(!c||me.seat>1)return;if(!c.bat)return log('The radio needs a battery in the car');askRadio({k:'carrad',c:c.i,s:((c.rad||0)+1)%4})}
function radioTip(s){const v=setOn(s);return v?'F: '+(v<3?'find the next station':'turn off the radio')+'. Now on '+RSTN[v].f+', '+RSTN[v].n:'F: turn on the radio'}
SFX.tuner=[{ref:3,max:22,len:.4,v:.7},(q,t)=>{click(q,t,.2,1700);click(q,t+.07,.12,2200)}];
{const was=buildNear;buildNear=function(){was();near.rset=null;let b=null,bd=.9;if(me.y-height(me.x,me.z)<1.5)for(const s of RSETS){if(Math.abs(s.x-me.x)>2||Math.abs(s.z-me.z)>2||broken.has(s.k))continue;const d=Math.max(0,Math.hypot(s.x-me.x,s.z-me.z)-.3);if(d<bd&&!walled(me.x,me.z,s.fx,s.fz)){bd=d;b=s}}
  if(!b)return;if(near.item&&!near.mate&&!near.pat&&bd<.75&&Math.hypot(near.item.x-me.x,near.item.z-me.z)>bd+.45)near.item=null;if(near.box&&bd<.75&&boxDist(near.box)>bd+.3)near.box=null;      // the closest thing wins
  act1('rset',b.i,bd,{rset:b},b.x,b.y+.15,b.z);if(!ACTK.some(k=>k!=='rset'&&near[k]))near.rset=b}}
// shot or hit: it goes quiet for good (breakAlong in reactions.js)
function breakRadios(o,d,max,by){for(const s of RSETS){if(broken.has(s.k))continue;const t=(s.x-o.x)*d.x+(s.y-o.y)*d.y+(s.z-o.z)*d.z;if(t>0&&t<max+.5&&Math.hypot(o.x+d.x*t-s.x,o.y+d.y*t-s.y,o.z+d.z*t-s.z)<.2)smash(s.k,by)}}

// ---- network ----
{const was=net.on.event,join=net.on.join;
  net.on.event=(from,e)=>{const k=e?.k;if(mode!=='menu'){if(k==='rset'||k==='carrad'){if(net.host)return hostRadio(e,from);const v=rOk(e.s);if(k==='rset'){const s=RSETS[e.i];if(s)setTune(s,v)}else if(cars[e.c])carTune(cars[e.c],v,typeof e.by==='string'?e.by:'');return}
      if(k==='rad'||k==='radl'){if(net.host)return;if(k==='radl'&&Array.isArray(e.o)){RA.on.clear();for(const a of e.o.slice(0,400))if(Array.isArray(a)&&RSETS[a[0]])RA.on.set(a[0],rOk(a[1]))}
        for(const a of k==='rad'?[e]:Array.isArray(e.a)?e.a.slice(0,3):[]){const s=rOk(a?.s),L=Array.isArray(a?.L)?a.L.slice(0,24).filter(i=>typeof i==='string'&&(/^_\d{1,2}$/.test(i)||Object.hasOwn(RCLIP,i))):[];const at=clamp(F(a.at),0,900),A=RA.air[s];if(s&&L.length&&!(A&&A.L.join()===L.join()&&Math.abs(radioNow()-A.t0-at)<.12))rAir(s,L,at)}return}}
    was(from,e)};
  net.on.join=(id,slot,n)=>{join(id,slot,n);const now=o=>{const t=radioNow();net.event({k:'radl',a:[1,2,3].filter(s=>RA.air[s]).map(s=>({s,L:RA.air[s].L,at:Math.round((t-RA.air[s].t0)*100)/100})),...o},id)};
    now({o:[...RA.on]});setTimeout(()=>{if(net.host&&mates.has(id))now()},3500)}}      // once more when the new one has finished loading, or they would hear everything half a second late

// ---- what comes out of the loudspeaker ----
function rFetch(u){return fetch('radio/'+u+'?'+RADIOV).then(r=>r.ok?r.arrayBuffer():Promise.reject(Error(u)))}
function rBuf(id){let p=RA.buf.get(id);if(p){RA.buf.delete(id);RA.buf.set(id,p);return p}
  const C=RCLIP[id];p=(C.length>3?(RA.say??=rFetch('say.bin').catch(e=>{setTimeout(()=>RA.say=null,2e4);throw e})).then(b=>b.slice(C[2],C[2]+C[3])):rFetch(id+'.mp3')).then(b=>ac.decodeAudioData(b));
  p.catch(()=>setTimeout(()=>{if(RA.buf.get(id)===p)RA.buf.delete(id)},2e4));RA.buf.set(id,p);
  for(const[big,max]of[[true,3],[false,40]]){const K=[...RA.buf.keys()].filter(k=>isSong(k)===big);for(const k of K.slice(0,Math.max(0,K.length-max)))RA.buf.delete(k)}return p}
const rCurve=(()=>{const c=new Float32Array(257);for(let i=0;i<257;i++)c[i]=Math.tanh((i/128-1)*1.6)*.9;return c})();
const rSilent=L=>{for(const q of L.rs)try{q.stop()}catch{}L.rs=[]};
function rPlay(L,A){rSilent(L);L.item=A;if(location.protocol==='file:')return;
  A.L.forEach((id,i)=>{if(id[0]==='_'){const at=A.t0+A.st[i]+clipLen(id)-radioNow();if(at>3)for(let k=0;k<3;k++){const o=ac.createOscillator(),v=gainN(0,L.inp),t=ac.currentTime+at-3+k;o.frequency.value=k<2?880:1175;v.gain.setValueAtTime(.16,t);v.gain.setValueAtTime(0,t+(k<2?.1:.45));o.connect(v);o.start(t);o.stop(t+.5);L.rs.push(o)}return}
    if(radioNow()>A.t0+A.st[i]+clipLen(id)-.1)return;
    rBuf(id).then(b=>{if(L.item!==A||L.dead)return;const at=radioNow()-A.t0-A.st[i];if(at>b.duration-.1)return;const q=ac.createBufferSource();q.buffer=b;q.connect(L.inp);q.start(ac.currentTime+Math.max(0,-at),Math.max(0,at));L.rs.push(q)}).catch(()=>{})})}
function rHear(key,s,x,y,z,o){const S=RSTN[s],L=loop('radio'+key,(L,g)=>{L.rs=[];L.stop.push({stop(){L.dead=1;rSilent(L)}});L.lo=filtN('highpass',300,.5);L.sh=ac.createWaveShaper();L.sh.curve=rCurve;L.hi=filtN('lowpass',4000,.6);L.body=filtN('peaking',1500,.9);L.body.gain.value=4;L.inp=gainN(1,L.lo);L.lo.connect(L.sh).connect(L.hi).connect(L.body).connect(g);
      L.hs=gainN(0,g);L.hb=filtN('bandpass',2100,.5,L.hs);src(L,L.hb,'noise');L.wall=1;L.wt=0;L.tune=0});if(!L)return;
  const now=performance.now();if(L.s!==s){rSilent(L);L.item=null;L.s=s;L.tune=now+650;L.lo.frequency.value=Math.max(S.lo,o.lo||0);L.hi.frequency.value=Math.min(S.hi,o.hi||9999)}
  if(now>L.tune&&RA.air[s]&&L.item!==RA.air[s])rPlay(L,RA.air[s]);
  if(now>L.wt){L.wt=now+300;const dx=x-me.x,dy=y-me.y-1.5,dz=z-me.z,d=Math.hypot(dx,dy,dz);L.wall=o.mine||d<1.5?1:ray(me.x,me.y+1.5,me.z,dx/d,dy/d,dz/d,d-.5,false)<d-.8?.45:1}
  const tuning=now<L.tune,out=L.wall*(o.shut?.55:1);glide(L.inp.gain,tuning?0:1,.05);glide(L.hb.frequency,tuning?900+Math.abs(Math.sin(now/170))*2400:2100,.05);
  glide(L.hs.gain,tuning?.16:.009+rainV*.012+(Math.sin(now/2300+s)*Math.sin(now/710)>.93?.03:0),.05);
  put(L,o.v*out,o.mine?undefined:x,z,o.ref,o.max,out<1?(L.wall<1?900:1700):18000);
  const h=Math.hypot(x-me.x,z-me.z);return o.mine?1:out*clamp(1-(h-3)/9,0,1)}
function radioSounds(){let best=null,bq=.28;
  const L=[...cars.filter(c=>c.rad&&c.bat).map(c=>({d:c.i===me.car?-1:Math.hypot(c.x-me.x,c.z-me.z),c})),...RSETS.filter(setOn).map(s=>({d:Math.hypot(s.x-me.x,s.z-me.z),s}))].filter(a=>a.d<55).sort((a,b)=>a.d-b.d).slice(0,3);
  for(const{c,s}of L){const mine=c&&c.i===me.car,st=c?c.rad:setOn(s),q=c?rHear('c'+c.i,st,c.x,c.y+1,c.z,{mine,v:mine?.5:.75,ref:4,max:55,shut:!mine,lo:160}):rHear('s'+s.i,st,s.x,s.y,s.z,{v:me.car>=0?.4:.8,ref:2.5,max:48,lo:s.t?420:170,hi:s.t?3600:9999});
    if(q>bq){bq=q;best=st}}
  return best}
// the words, and what is playing for the first seconds
const rCap=el('div','');rCap.id='rcap';rCap.hidden=true;rCap.append(el('b',''),el('span',''));document.body.append(rCap);
document.head.append(el('style','','#rcap{position:fixed;left:50%;top:104px;transform:translateX(-50%);max-width:min(600px,50vw);text-align:center;pointer-events:none;background:#121714b8;border-radius:6px;padding:6px 15px 8px;font-size:18px;line-height:1.3;font-weight:600}#rcap b{display:block;font-size:14px;color:#e8b765}'));
function radioWords(s){let t='';const A=s&&RA.air[s];if(A){const at=radioNow()-A.t0;if(s!==RA.capS){RA.capS=s;RA.capT=radioNow()}let i=A.st.findLastIndex(x=>x<=at);if(i>=0&&isPlace(A.L[i]))i--;const id=A.L[i];if(id&&id[0]!=='_'){const C=RCLIP[id],nx=A.L[i+1],pl=nx&&isPlace(nx);
      if(isSong(id))t=at-A.st[i]<5||radioNow()-RA.capT<5?'\u266A '+C[1]:'';else if(at<A.st[i]+C[0]+(pl?.1+RCLIP[nx][0]:0)+.3)t=C[1]+(pl?' '+RCLIP[nx][1]:'')}}
  else RA.capS=0;
  if(!subC.hidden||mapOn||ui||me.st)t='';if(rCap.hidden!==!t)rCap.hidden=!t;if(t){rCap.style.top=oxE.hidden?'104px':'172px';txt(rCap.firstChild,RSTN[s].f+' '+RSTN[s].n);txt(rCap.lastChild,t)}}

// ---- what you see: the dial lights up and the needle stands at the station ----
const rGlowM=new THREE.MeshBasicMaterial({color:lin('#f0b45a')}),rNeedM=new THREE.MeshBasicMaterial({color:lin('#7a1c10')}),rGreenM=new THREE.MeshBasicMaterial({color:lin('#7fe0a0')}),rBoxG=new THREE.BoxGeometry(1,1,1);
const rPart=(g,m,x,y,z,w,h,d)=>{const o=new THREE.Mesh(rBoxG,m);o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o};
function radioLook(){for(const s of RSETS){const v=setOn(s);let g=RA.glow.get(s.i);if(!v){if(g)g.visible=false;continue}
    if(!g){g=new THREE.Group();const[w,h]=s.t?[.13,.05]:[.34,.075];rPart(g,rGlowM,0,0,0,w,h,.004);g.need=rPart(g,rNeedM,0,0,.003,.006,h,.004);g.w=w;g.position.set(s.dx,s.dy,s.dz);g.rotation.y=s.ry;scene.add(g);RA.glow.set(s.i,g)}
    g.visible=Math.hypot(s.x-cam.position.x,s.z-cam.position.z)<60;g.need.position.x=lerp(g.need.position.x,[0,.16,-.3,.36][v]*g.w,.14)}
  for(const c of cars){const R=c.m.dials.radio,v=c.bat?c.rad||0:0;if(R.visible!==!!v)R.visible=!!v;if(v)R.need.position.x=lerp(R.need.position.x,-[0,.16,-.3,.36][v]*.09,.14)}}
// a hand on the dial
GEST.tune=.85;CAD.tune=.6;
{const was=gesturePose;gesturePose=function(m,k,p,t,v){if(k!=='tune')return was(m,k,p,t,v);const w=pulse(0,.3,.7,1,p),e=pulse(.28,.42,.6,.72,p),P=m.g.position;let T=null,d=1.6;for(const s of RSETS){const q=Math.hypot(s.dx-P.x,s.dz-P.z);if(q<d&&Math.abs(s.y-P.y)<1.6){d=q;T=s}}
    const lean=clamp(.34+(d-.4)*.75,.34,.85),kn=clamp(.3+(d-.4)*.1,.3,.4);hideArms(m);m.hips.position.y-=.16*w;for(const S of'RL'){m['L'+S].rotation.x-=(kn+.12)*w;m['L'+S+'k'].rotation.x+=(kn*2+.1)*w}m.up.rotation.x+=lean*w;m.head.rotation.x+=.1*w;
    _rh.set(-.05,0,.43);if(T){const l=Math.hypot(T.fx-T.x,T.fz-T.z),ux=(T.fx-T.x)/l,uz=(T.fz-T.z)/l;m.g.updateMatrixWorld(true);_rh.set(T.dx+ux*.13,T.dy-(T.t?.05:.11),T.dz+uz*.13);m.up.worldToLocal(_rh)}
    hand(m,'R',V(lerp(-.23,_rh.x,w),lerp(-.06,_rh.y,w)+Math.sin(w*Math.PI)*.04,lerp(.05,_rh.z,w)));m.Rh.rotation.set(-.5,0,Math.sin(p*26)*.5*e);hand(m,'L',V(.23,lerp(-.06,-.1,w),lerp(.05,.16,w)))};
 const was1=carAct;carAct=function(m,s,dt){const id=s===me?net.id:s.id,a=acts.get(id);if(a?.k!=='tune')return was1(m,s,dt);m.overCar=!s.st&&!m.rag;const c=cars[a.c];if(!m.overCar||!c||s.car!==a.c)return false;
    sit(m,s,dt);const u=clamp(a.t/a.dur,0,1),p=c.K.seats[s.seat],R=c.m.dials.radio.position,S=p[0]>0?'R':'L',w=pulse(0,.3,.7,1,u),q=m[S].quaternion.clone(),r=m[S+'e'].quaternion.clone();
    m.up.rotation.x+=.16*w;m.g.updateMatrixWorld(true);_rh.set(R.x+(p[0]>0?.055:.0),R.y-.025,R.z-.1);c.m.body.localToWorld(_rh);m.up.worldToLocal(_rh);reach(m,S,_rh,S==='R'?-.75:.75,-.85,-.2);
    const q1=m[S].quaternion.clone(),r1_=m[S+'e'].quaternion.clone();m[S].quaternion.copy(q).slerp(q1,w);m[S+'e'].quaternion.copy(r).slerp(r1_,w);m[S+'h'].rotation.set(-.8*w,0,Math.sin(u*20)*.4*w);if(m.a)poseInto(m,'caract',dt);return true}}
const _rh=new THREE.Vector3();

// ---- all the time ----
const dashR=el('div');dashR.style.cssText='font-size:15px;font-weight:700;text-align:right;margin-top:4px;color:#e8b765';dash.append(dashR);
function radioTick(){const now=performance.now(),halt=mode==='menu'||mode==='solo'&&!playing;if(RA.halt)RA.off+=now-RA.last;RA.halt=halt;RA.last=now;
  if(mode==='menu'){if(RA.world){RA.world=null;RA.air=[];RA.on.clear();RA.said=[];RA.songs=[[],[],[],[]];RA.turn=[0,0,0,0];for(const c of cars)c.rad=0}return}
  RA.world=mode;if(halt)return;if(net.host){radioStudio();if(now>RA.noise){RA.noise=now+2500;radioLure()}}}
setInterval(()=>{try{radioTick()}catch(e){console.error(e)}},200);
function radioFrame(){requestAnimationFrame(radioFrame);try{radioLook();const c=cars[me.car];if(!dash.hidden&&c)txt(dashR,!c.bat?'':c.rad?'\u266A '+RSTN[c.rad].f+' '+RSTN[c.rad].n:me.seat<2?'B: radio':'');
    if(mode==='menu'||mode==='solo'&&!playing){if(!rCap.hidden)rCap.hidden=true;return}radioWords(ready4()?radioSounds():null)}catch(e){console.error(e)}}
requestAnimationFrame(radioFrame);
for(const b of document.querySelectorAll('#pause .keys h4'))if(b.textContent==='Driving')b.insertAdjacentHTML('afterend','<b><kbd>B</kbd></b><span>Car radio: on, next station, off</span>');
Object.assign(window.GF,{RA,rLoop:k=>loops.get('radio'+k),mineA:()=>mine.m.a,RPLACES:PLACES,heliNow:()=>heliC,RSETS,RSTN,RCLIP,radioNow,radioNews,radioFacts,radioWeather,radioPower,rNext,rAir,rItem,rNear,useRadio,carRadio,askRadio,radioTip,setOn,radioLure,radioTick,radioActs:()=>actL});
