// ---------- recordings: the world around you. CC0 files in sounds/ (see sounds/CREDITS.md) ----------
// They are fetched once, after the first click. Until then, or if a file is missing (a page opened from disk), the sounds
// made in sound.js play instead.
const REC={};                                     // name: [buffers]
const seq=(n,from=1)=>Array.from({length:n},(_,i)=>from+i);
const RECSETS={bird:seq(5).map(i=>'bird-'+i),crow:['crow-1'],owl:seq(3).map(i=>'owl-'+i),wolf:['wolf_howl-1','wolf_howl-2'],dog:['dog-1','dog-4'],
  forest:['forest-1'],wood:['forest-2','forest-3'],wind:['wind-4'],gust:['wind-1','wind-2'],drizzle:['rain-1'],downpour:['rain-2'],thunder:['thunder-1'],
  stream:['water_flow-2'],lap:seq(4).map(i=>'ocean_wave-'+i),fire:['campfire-1'],cricket:['crickets-1','crickets-2'],frog:seq(3).map(i=>'frog-'+i),
  creak:seq(3).map(i=>'creak'+i),metal:seq(3,0).map(i=>'impactMetal_light_00'+i),dooropen:['doorOpen_1','doorOpen_2'],doorshut:['doorClose_1','doorClose_2','doorClose_4'],
  moan:['zombie-1','zombie-2','zombie-3','zombie-4','zombie-5'],
  roar:['roar-1','roar-2','roar-3','roar-4','roar-5'],
  shriek:['scream-1'],
  squish:['squish-1','squish-2','squish-3','squish-4','squish-5'],
  carstart:['car_start-1'],
  carhorn:['car_horn-1'],
  carcrash:['car_crash-1','car_crash-2'],
  skid:['tire_skid-4'],
  latch:['metalLatch'],
  slam:['impactMetal_heavy_000','impactMetal_heavy_001','impactMetal_heavy_002'],
  punch:['impactPunch_heavy_000','impactPunch_heavy_001','impactPunch_heavy_002'],
  soft:['impactSoft_heavy_000','impactSoft_heavy_001','impactSoft_heavy_002'],
  plank:['impactPlank_medium_000','impactPlank_medium_001','impactPlank_medium_002'],
  shot:['gunshot-1','gunshot-2','gunshot-3','gunshot-4'],
  reload:['reload-1','reload-2','reload-3','reload-4'],
    // melee: mixed from several CC0 recordings (the swish is made in code), see sounds/CREDITS.md
  ...Object.fromEntries([['swing',4],['punch',3],['smash',3],['cut',3],['stab',3],['head',3],['flesh',3]].map(([k,n])=>['m'+k,seq(n).map(i=>'melee_'+k+'-'+i)])),
  woodchop:['wood_chop-2','wood_chop-3','wood_chop-4','wood_chop-5'],
  hammer:['hammer-1','hammer-2','hammer-3','hammer-4','hammer-5'],
  eat:['eat-1','eat-2','eat-3','eat-4','eat-5'],
  drink:['drink-2','drink-3','drink-4','drink-5'],
  zip:['zipper-1'],
  cloth:['cloth1','cloth2','cloth3','cloth4'],
  leather:['handleSmallLeather','handleSmallLeather2'],
  heart:['heartbeat-1'],
  arrow:['arrow-1'],
  gen:['generator-2'],
  heli:['helicopter-1','helicopter-3'],
  stepgrass:seq(5,0).map(i=>'footstep_grass_00'+i),stephard:seq(5,0).map(i=>'footstep_concrete_00'+i),stepwood:seq(5,0).map(i=>'footstep_wood_00'+i),stepdirt:seq(5,0).map(i=>'footstep_carpet_00'+i)};
const LOOPED=['forest','wood','wind','drizzle','downpour','stream','fire','cricket','skid','gen','heli'];
const CUT={shot:.6,zip:.55,arrow:.9,carhorn:.6};        // only the start of these is wanted
// cut the silence at both ends, level to the same peak, and for a loop fade the end into the start
function tidy(b,looped,cut){const d=b.getChannelData(0),sr=b.sampleRate;let a=0,z=d.length-1,pk=0;for(const v of d)pk=Math.max(pk,Math.abs(v));if(!pk)return null;
  while(a<z&&Math.abs(d[a])<pk*.01)a++;while(z>a&&Math.abs(d[z])<pk*.01)z--;if(cut)z=Math.min(z,a+(sr*cut|0));const X=looped?Math.min(sr*.6|0,(z-a)/4|0):0,n=z-a+1-X,o=ac.createBuffer(1,n,sr),e=o.getChannelData(0),k=.8/pk;
  for(let i=0;i<n;i++)e[i]=d[a+i]*k;for(let i=0;i<X;i++){const q=i/X*Math.PI/2;e[i]=e[i]*Math.sin(q)+d[a+n+i]*k*Math.cos(q)}if(cut){const F=Math.min(n,sr*.15|0);for(let i=0;i<F;i++)e[n-1-i]*=i/F}return o}
let recAsked=false;
function loadRecs(){if(recAsked||!ready4()||location.protocol==='file:')return;recAsked=true;
  for(const[k,L]of Object.entries(RECSETS))Promise.all(L.map(f=>fetch('sounds/'+f+'.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>ac.decodeAudioData(a)).then(b=>tidy(b,LOOPED.includes(k),CUT[k])).catch(()=>null)))
    .then(a=>{a=a.filter(Boolean);if(a.length)REC[k]=a})}
const pickRec=a=>a[Math.random()*a.length|0];
function playRec(out,t,b,v,rate=1){const s=ac.createBufferSource();s.buffer=b;s.playbackRate.value=rate;s.connect(gainN(v,out));s.start(t)}
// let recording k take the place of the made sound name, at loudness v. tune: how much the pitch may wander.
// mix: also play the made sound at this loudness. rate: play faster or slower. pitch: the number given to sfx is a pitch, not a loudness
function useRec(name,k,v,o={}){const made=SFX[name],opt={...(made?made[0]:{ref:4,max:60}),...o.opt},tune=o.tune??.06;
  SFX[name]=[opt,(q,t,e)=>{const a=REC[k];if(!a)return made?.[1](q,t,e);const n=typeof e==='number'&&!o.flat?e:1;
    playRec(q,t+(o.at||0),pickRec(a),v*(o.pitch?1:n),rand(1-tune,1+tune)*(o.rate||1)*(o.pitch?n:1));if(o.mix)made?.[1](gainN(o.mix,q),t,e)}]}
// a second recording on top
function addRec(name,k,v,o={}){const S=SFX[name],f=S[1];SFX[name]=[S[0],(q,t,e)=>{f(q,t,e);if(REC[k])playRec(q,t+(o.at||0),pickRec(REC[k]),v,rand(.9,1.1)*(o.rate||1))}]}
// zombies: the number is how high this one's voice is
const zed={pitch:1,tune:.14};
useRec('groan','moan',.5,zed);useRec('snarl','moan',.75,{...zed,rate:1.3});useRec('lunge','roar',.55,{...zed,rate:1.35});
useRec('die','moan',.6,{...zed,rate:.8});addRec('die','squish',.35,{at:.3});addRec('die','soft',.4,{at:.6,rate:.8});
useRec('roar','roar',.85,{rate:.72,tune:.08,flat:1});useRec('gurgle','moan',.5,{rate:.75,flat:1,mix:.5});useRec('muffled','moan',.55,{rate:.7,flat:1});
useRec('scream','shriek',.9,{tune:.1,flat:1,mix:.25});
// cars
useRec('starter','carstart',.6,{flat:1,opt:{len:3}});useRec('horn','carhorn',.55,{flat:1,tune:.01});{const f=SFX.horn[1];SFX.horn=[SFX.horn[0],(q,t,big)=>{const a=REC.carhorn;a?playRec(q,t,a[0],.55,big?.72:1):f(q,t,big)}]}
useRec('crash','carcrash',.8,{mix:.45});useRec('bump','soft',.7,{mix:.35});addRec('bump','slam',.18,{rate:.7});
useRec('cardoor','latch',.4,{flat:1});addRec('cardoor','doorshut',.6,{at:.16,rate:.85});
// guns: the recording over the made bang, so each gun keeps its own weight
for(const[n,rate]of[['pistol',1.15],['smg',1.3],['rifle',1],['shotgun',.72],['hunt',.8]])useRec(n,'shot',.55,{mix:.6,rate,tune:.04,flat:1});
useRec('magout','reload',.4,{flat:1});useRec('magin','reload',.5,{at:.05,flat:1,rate:.9});useRec('bow','arrow',.5,{flat:1,mix:.4});
// hits and work
SFX.punch=SFX.smash=SFX.thud;SFX.stab=SFX.cut;        // fists, bat and sledge, spear and screwdriver
useRec('swing','mswing',.4,{pitch:1,tune:.1});
for(const[n,v]of[['punch',.65],['smash',.85],['cut',.7],['stab',.6],['head',.8],['flesh',.6]])useRec(n,'m'+n,v,{flat:1});
useRec('thud','soft',.55,{rate:.8});          // a body or a thing hitting the ground
useRec('chop','woodchop',.65,{flat:1,mix:.3});useRec('hammer','hammer',.5,{flat:1});for(const at of[.19,.38])addRec('hammer','hammer',.45,{at});
addRec('bash','plank',.55,{rate:.8});addRec('broke','plank',.7,{rate:.7});addRec('broke','plank',.5,{at:.12});addRec('land','soft',.25);
// body and backpack
useRec('eat','eat',.5,{flat:1});useRec('drink','drink',.5,{flat:1});useRec('bagopen','zip',.25,{flat:1});useRec('bagshut','zip',.2,{flat:1,rate:1.35});
useRec('wear','cloth',.5,{pitch:0,flat:1});useRec('pickup','leather',.4,{flat:1});addRec('search','cloth',.35,{at:.1});addRec('search','cloth',.3,{at:.6});
useRec('beat','heart',.5,{flat:1});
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
  recLoop('r-cricket','cricket',.09*clamp(night*1.5-.5,0,1)*(rain<.1&&SNOW.value<.2?1:0)*(town?.5:1)*out,undefined,0,0,0,muffle);
  recLoop('r-drizzle','drizzle',Math.min(1,rain*3)*(1-rain*.6)*.5*(inside?.5:1),undefined,0,0,0,inside?700:18000);
  recLoop('r-downpour','downpour',clamp(rain*1.6-.4,0,1)*.45*(inside?.6:1),undefined,0,0,0,inside?650:18000);
  const shore=typeof lakeD==='function'?lakeD(me.x,me.z):99;
  if(shore<45&&ICE.e<8){recLoop('r-water','stream',.1*(1-Math.max(0,shore)/45)*out);if((recT.frog-=dt)<0){recT.frog=rand(2.5,4);const a=rand(0,6.283);
    for(let r=4;r<40;r+=4){const x=me.x+Math.cos(a)*r,z=me.z+Math.sin(a)*r;if(Math.abs(lakeD(x,z))<4){sfx('lap',x,LAKE.y,z,quiet4(inside));if(night>.5&&Math.random()<.5)sfx('frog',x,LAKE.y+.2,z,quiet4(inside));break}}}}
  let fire=null,fd=30;for(const f of fires.values()){const d=Math.hypot(f.x-me.x,f.z-me.z);if(d<fd){fd=d;fire=f}}
  if(fire)recLoop('r-fire','fire',.6*clamp(fire.t/40,.4,1),fire.x,fire.z,3,30);
  const at=(name,lo,hi,h,o)=>{const a=rand(0,6.283),d=rand(lo,hi),x=me.x+Math.cos(a)*d,z=me.z+Math.sin(a)*d;sfx(name,x,height(x,z)+h,z,o)};
  if((recT.gust-=dt)<0){recT.gust=rand(12,30);if(!inside)at('gust',6,14,3,{ref:12,max:60})}
  if((recT.far-=dt)<0){recT.far=rand(45,110);if(rain<.3)night>.5&&at('wolf',120,220,2,quiet4(inside))}
  if((recT.town-=dt)<0){recT.town=rand(6,18);if(town){at(Math.random()<(town.danger>1?.5:.25)?'clank':'creak',9,28,rand(1,5),quiet4(inside))}}}
const quiet4=inside=>inside?{v:.35}:{};
