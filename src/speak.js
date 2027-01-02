// ---------- survivors say their lines out loud ----------
// Included after chat.js. Everybody plays the same recorded line, picked by its text, so nothing extra goes over the network.
// SPSETS: the folders with recordings. Each has index.json (lines: [[key, how]], voices: {name: {h, n: [size of each line, 0 = not recorded]}}) and one <name>.bin per voice,
// fetched the first time somebody with that voice is near. Made by tools/voices.py. More folders can be pushed here before the first survivor is met.
// A line that changes each time is put together from pieces ("Hollow Lake" + "to the north"). If any piece is missing it is only text, as before. So is everything when the page is opened as a file or a download fails.
const SPSETS=['voice/','voice/talk/'],spSets=new Map(),spNow=new Map();let spOn=save('talk')!=='0';
const SPHOW={talk:{v:.75,ref:5,max:42},firm:{v:.85,ref:6,max:50},shout:{v:1.05,ref:9,max:60}};
const spKey=s=>s.toLowerCase().replace(/[^a-z0-9#]/g,'');
// slim and broad bodies have two voices each, and everyone their own pitch. z: the one who speaks
let voiceOf=(k,z)=>{const R=rng(k*3571+29);return{v:(whoIs(k).lk[LI.body]?'s':'b')+(1+(R()*2|0)),r:.93+R()*.14}};
// who is still there to say something, and who may speak soon
let spHere=z=>zeds.get(z.id)===z&&z.st!==3,spCrowd=()=>[...zeds.values()].filter(z=>TYPES[z.t].own&&z.st!==3&&Math.hypot(z.x-me.x,z.z-me.z)<90);
function spLoad(){if(!location.protocol.startsWith('http'))return;for(const d of SPSETS){const S=spSets.get(d);if(S&&(S.idx||S.ask>performance.now()))continue;const N={d,ask:performance.now()+6e4,idx:null,lines:new Map(),packs:new Map()};spSets.set(d,N);
  fetch(d+'index.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(o=>{if(!o)return;o.lines.forEach((l,i)=>N.lines.set(l[0],i));N.idx=o}).catch(()=>{})}}
function spPack(v){for(const S of spSets.values()){const V=S.idx?.voices[v];if(!V||S.packs.has(v))continue;let o=0;const P={b:null,at:V.n.map(n=>(o+=n)-n),n:V.n};S.packs.set(v,P);
  P.p=fetch(S.d+v+'.bin?'+V.h).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>{P.b=b}).catch(()=>{setTimeout(()=>S.packs.delete(v),6e4)})}}
// one recording for these words in this voice: {P the pack, i its number, how}
function spGet(k,v){for(const S of spSets.values()){const i=S.lines.get(k),P=i===undefined?null:S.packs.get(v);if(P&&P.n[i])return{P,i,how:S.idx.lines[i][1]}}return null}
const spHas=k=>{for(const S of spSets.values())if(S.lines.has(k))return true;return false};
function spFind(s){const S=spSets.get(SPSETS[0]);return S?.lines.get(spKey(s))}
// the recordings that make up a line, or null. Names of players are left out, and so is what nobody says out loud
const SPMUTE=new Set(['','#','haha','lol']);
function spPlan(s,v){let t=s;for(const n of[name,...[...mates.values()].map(m=>m.n)].sort((a,b)=>b.length-a.length))if(n)t=t.replace(new RegExp('(?<![A-Za-z0-9])'+n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![A-Za-z0-9])','g'),'#');
  const A=t.split(/\s+/).map(spKey).filter(Boolean),B=[...A],F=t.split(/\s+/).filter(w=>spKey(w));WNAMES.forEach(n=>F.forEach((w,i)=>{if(w.replace(/[^A-Za-z]/g,'')===n)B[i]='#'}));
  // the fewest pieces that cover it all
  const n=A.length,C=Array(n+1).fill(null);C[n]=[];
  for(let i=n-1;i>=0;i--){if((SPMUTE.has(A[i])||SPMUTE.has(B[i]))&&C[i+1])C[i]=C[i+1];
    for(let j=i+1;j<=n&&j<i+30;j++){if(!C[j]||C[i]&&C[i]!==C[i+1]&&C[i].length<=C[j].length+1)continue;const h=spGet(A.slice(i,j).join(''),v)||spGet(B.slice(i,j).join(''),v);if(h)C[i]=[h,...C[j]]}}
  return C[0]?.length?C[0]:null}
const spMiss=new Map(),spHit=new Map();      // what was only text, for the tests
// z says s. Late is worse than silent, so a line that took long to load is dropped. True when there is something to play
function speak(z,s){if(!spOn||!ready4())return false;spLoad();const V=voiceOf(z.k,z),t0=performance.now();if(!V)return false;spPack(V.v);const L=spPlan(s,V.v);if(!L){if([...spSets.values()].every(S=>S.idx))spMiss.set(s,(spMiss.get(s)||0)+1);return false}spHit.set(s,(spHit.get(s)||0)+1);
  Promise.all(L.map(q=>q.P.p.then(()=>ac.decodeAudioData(q.P.b.slice(q.P.at[q.i],q.P.at[q.i]+q.P.n[q.i]))))).then(D=>{if(performance.now()-t0>900||!spHere(z)||mode==='menu')return;
    hush(z.id);let b=D[0];if(D.length>1){const gap=ac.sampleRate*.05|0;b=ac.createBuffer(1,D.reduce((n,d)=>n+d.length+gap,0),ac.sampleRate);let at=0;for(const d of D){b.copyToChannel(d.getChannelData(0),0,at);at+=d.length+gap}}
    const H=SPHOW[L[0].how]||SPHOW.talk,o=voice(z.x,z.y+1.6,z.z,{...H,len:b.duration,wall:700,echo:H===SPHOW.shout?.12:.04});if(!o)return;
    const q=ac.createBufferSource();q.buffer=b;q.playbackRate.value=V.r;q.connect(o.out);q.start(o.t);const e={z,q,g:o.out,s,at:ac.currentTime};spNow.set(z.id,e);spSaid.push([s.toLowerCase().match(/[a-z']+/g)||[],performance.now()+b.duration*1e3+2000]);q.onended=()=>{if(spNow.get(z.id)===e)spNow.delete(z.id)}}).catch(()=>{});return true}
// the microphone may pick up a survivor from the loudspeakers, also a short shout. True when all the words were just said out loud (ears.js)
const spSaid=[];
function spEcho(s){const now=performance.now(),W=s.toLowerCase().match(/[a-z']+/g)||[];while(spSaid[0]&&spSaid[0][1]<now)spSaid.shift();return W.length>0&&spSaid.some(([b])=>W.every(w=>b.includes(w)))}
// nobody talks over themselves, and nobody finishes a sentence after they die
function hush(id){const e=spNow.get(id);if(!e)return;spNow.delete(id);try{e.g.gain.setTargetAtTime(0,ac.currentTime,.025);e.q.stop(ac.currentTime+.12)}catch{}}
setInterval(()=>{for(const[id,e]of spNow)if(mode==='menu'||!spHere(e.z))hush(id);
  // have the voices ready before they open their mouths
  if(spOn&&ready4()&&mode!=='menu')for(const z of spCrowd()){spLoad();const V=voiceOf(z.k,z);if(V)spPack(V.v)}},500);
$('talk').checked=spOn;$('talk').onchange=e=>{spOn=e.target.checked;save('talk',spOn?'1':'0');if(!spOn)for(const id of[...spNow.keys()])hush(id)};
Object.assign(window.GFS,{spNow,spSets,SPSETS,spFind,spPlan,spMiss,spHit,spHas,voiceOf:(k,z)=>voiceOf(k,z),speak,spEcho});
