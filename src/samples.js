// ---------- recordings: the world around you. CC0 files in sounds/ (see sounds/CREDITS.md) ----------
// They are fetched once, after the first click. Until then, or if a file is missing (a page opened from disk), the sounds
// made in sound.js play instead.
const REC={};                                     // name: [buffers]
const seq=(n,from=1)=>Array.from({length:n},(_,i)=>from+i);
const RECSETS={bird:seq(5).map(i=>'bird-'+i),crow:['crow-1'],owl:seq(3).map(i=>'owl-'+i),wolf:['wolf_howl-1','wolf_howl-2'],dog:['dog-1','dog-4'],
  forest:['forest-1'],wood:['forest-2','forest-3'],wind:['wind-4'],gust:['wind-1','wind-2'],drizzle:['rain-1'],downpour:['rain-2'],thunder:['thunder-1'],
  stream:['water_flow-2'],lap:seq(4).map(i=>'ocean_wave-'+i),fire:['campfire-1'],cricket:['crickets-1','crickets-2'],frog:seq(3).map(i=>'frog-'+i),
  creak:seq(3).map(i=>'creak'+i),metal:seq(3,0).map(i=>'impactMetal_light_00'+i),dooropen:['doorOpen_1','doorOpen_2'],doorshut:['doorClose_1','doorClose_2','doorClose_4'],
  stepgrass:seq(5,0).map(i=>'footstep_grass_00'+i),stephard:seq(5,0).map(i=>'footstep_concrete_00'+i),stepwood:seq(5,0).map(i=>'footstep_wood_00'+i),stepdirt:seq(5,0).map(i=>'footstep_carpet_00'+i)};
const LOOPED=['forest','wood','wind','drizzle','downpour','stream','fire','cricket'];
// cut the silence at both ends, level to the same peak, and for a loop fade the end into the start
function tidy(b,looped){const d=b.getChannelData(0),sr=b.sampleRate;let a=0,z=d.length-1,pk=0;for(const v of d)pk=Math.max(pk,Math.abs(v));if(!pk)return null;
  while(a<z&&Math.abs(d[a])<pk*.01)a++;while(z>a&&Math.abs(d[z])<pk*.01)z--;const X=looped?Math.min(sr*.6|0,(z-a)/4|0):0,n=z-a+1-X,o=ac.createBuffer(1,n,sr),e=o.getChannelData(0),k=.8/pk;
  for(let i=0;i<n;i++)e[i]=d[a+i]*k;for(let i=0;i<X;i++){const q=i/X*Math.PI/2;e[i]=e[i]*Math.sin(q)+d[a+n+i]*k*Math.cos(q)}return o}
let recAsked=false;
function loadRecs(){if(recAsked||!ready4()||location.protocol==='file:')return;recAsked=true;
  for(const[k,L]of Object.entries(RECSETS))Promise.all(L.map(f=>fetch('sounds/'+f+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>ac.decodeAudioData(a)).then(b=>tidy(b,LOOPED.includes(k))).catch(()=>null)))
    .then(a=>{a=a.filter(Boolean);if(a.length)REC[k]=a})}
const pickRec=a=>a[Math.random()*a.length|0];
function playRec(out,t,b,v,rate=1){const s=ac.createBufferSource();s.buffer=b;s.playbackRate.value=rate;s.connect(gainN(v,out));s.start(t)}
// let recording k take the place of the made sound name, at loudness v. tune: how much the pitch may wander
function useRec(name,k,v,o={}){const made=SFX[name],opt={...(made?made[0]:{ref:4,max:60}),...o.opt},tune=o.tune??.06;
  SFX[name]=[opt,(q,t,e)=>{const a=REC[k];if(a)playRec(q,t,pickRec(a),v*(typeof e==='number'&&!o.flat?e:1),rand(1-tune,1+tune));else made?.[1](q,t,e)}]}
useRec('bird','bird',.16,{opt:{len:3,ref:12}});useRec('crow','crow',.4,{tune:.12});useRec('owl','owl',.3,{opt:{len:5},flat:1});
useRec('dooropen','dooropen',.5,{flat:1});useRec('doorshut','doorshut',.65,{flat:1});
useRec('stepgrass','stepgrass',.34,{tune:.1});useRec('stepdirt','stepdirt',.42,{tune:.1});useRec('stephard','stephard',.34,{tune:.1});useRec('stepwood','stepwood',.4,{tune:.1});
useRec('wolf','wolf',.45,{opt:{ref:60,max:400,echo:.9,len:5},tune:.08,flat:1});useRec('dog','dog',.3,{opt:{ref:25,max:160,echo:.7,len:1},tune:.15,flat:1});
useRec('frog','frog',.25,{opt:{ref:8,max:45,len:1},tune:.15,flat:1});useRec('creak','creak',.5,{opt:{ref:8,max:45,echo:.3,len:1},tune:.25,flat:1});
useRec('clank','metal',.2,{opt:{ref:10,max:60,echo:.6,len:1},tune:.35,flat:1});useRec('lap','lap',.25,{opt:{ref:8,max:45,len:3},tune:.12,flat:1});
useRec('gust','gust',.3,{opt:{len:6},tune:.2,flat:1});
// a recording that goes round and round
function recLoop(key,k,v,x,z,ref,max,lp){if(!REC[k]||v<.004&&!loops.has(key))return;const L=loop(key,(L,g)=>{const s=ac.createBufferSource();s.buffer=REC[k][Math.random()*REC[k].length|0];s.loop=true;s.connect(g);s.start(0,Math.random()*s.buffer.duration);L.stop.push(s)});if(L)put(L,v*1.5,x,z,ref,max,lp)}
const recT={gust:8,far:40,town:12,frog:3};
// once a frame, from sndTick: what lies around me
function recAmbience(dt){loadRecs();const H=hourOf(g.t),night=nightK,inside=indoors(me.x,me.z)||me.car>=0,rain=rainV,out=inside?.3:1,muffle=inside?800:18000;
  const day=clamp(1-night*1.4,0,1)*(1-clamp(rain*3,0,1)),wd=woodAt(me.x,me.z),town=placeAt(me.x,me.z),wild=town?.25:1;
  recLoop('r-forest','forest',.16*day*(.25+.75*wd)*wild*out,undefined,0,0,0,muffle);recLoop('r-wood','wood',.08*day*wd*out,undefined,0,0,0,muffle);
  recLoop('r-wind','wind',(.14+.08*vn(performance.now()/4100,5)+rain*.1)*(inside?.25:1),undefined,0,0,0,inside?500:18000);
  recLoop('r-cricket','cricket',.09*clamp(night*1.5-.5,0,1)*(rain<.1?1:0)*(town?.5:1)*out,undefined,0,0,0,muffle);
  recLoop('r-drizzle','drizzle',Math.min(1,rain*3)*(1-rain*.6)*.5*(inside?.5:1),undefined,0,0,0,inside?700:18000);
  recLoop('r-downpour','downpour',clamp(rain*1.6-.4,0,1)*.45*(inside?.6:1),undefined,0,0,0,inside?650:18000);
  const shore=typeof lakeD==='function'?lakeD(me.x,me.z):99;
  if(shore<45){recLoop('r-water','stream',.1*(1-Math.max(0,shore)/45)*out);if((recT.frog-=dt)<0){recT.frog=rand(2.5,4);const a=rand(0,6.283);
    for(let r=4;r<40;r+=4){const x=me.x+Math.cos(a)*r,z=me.z+Math.sin(a)*r;if(Math.abs(lakeD(x,z))<4){sfx('lap',x,LAKE.y,z,quiet4(inside));if(night>.5&&Math.random()<.5)sfx('frog',x,LAKE.y+.2,z,quiet4(inside));break}}}}
  let fire=null,fd=30;for(const f of fires.values()){const d=Math.hypot(f.x-me.x,f.z-me.z);if(d<fd){fd=d;fire=f}}
  if(fire)recLoop('r-fire','fire',.6*clamp(fire.t/40,.4,1),fire.x,fire.z,3,30);
  const at=(name,lo,hi,h,o)=>{const a=rand(0,6.283),d=rand(lo,hi),x=me.x+Math.cos(a)*d,z=me.z+Math.sin(a)*d;sfx(name,x,height(x,z)+h,z,o)};
  if((recT.gust-=dt)<0){recT.gust=rand(12,30);if(!inside)at('gust',6,14,3,{ref:12,max:60})}
  if((recT.far-=dt)<0){recT.far=rand(45,110);if(rain<.3)night>.5?at('wolf',120,220,2,quiet4(inside)):Math.random()<.5&&at('dog',60,120,1,quiet4(inside))}
  if((recT.town-=dt)<0){recT.town=rand(6,18);if(town){at(Math.random()<(town.danger>1?.5:.25)?'clank':'creak',9,28,rand(1,5),quiet4(inside))}}}
const quiet4=inside=>inside?{v:.35}:{};
