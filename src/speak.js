// ---------- survivors say their lines out loud ----------
// Included after chat.js. Everybody plays the same recorded line, picked by its text, so nothing extra goes over the network.
// voice/index.json lists the lines; voice/<name>.bin holds one voice, fetched the first time somebody with it is near. Made by tools/voices.py.
// A line that is not recorded is only text, as before. So is everything when the page is opened as a file or the download fails.
let spIdx=null,spAsk=0,spOn=save('talk')!=='0';const spPacks=new Map(),spNow=new Map(),spLines=new Map();
const SPHOW={talk:{v:.75,ref:5,max:42},firm:{v:.85,ref:6,max:50},shout:{v:1.05,ref:9,max:60}};
const spKey=s=>s.toLowerCase().replace(/[^a-z0-9#]/g,'');
// slim and broad bodies have two voices each, and everyone their own pitch
const voiceOf=k=>{const R=rng(k*3571+29);return{v:(whoIs(k).lk[LI.body]?'s':'b')+(1+(R()*2|0)),r:.93+R()*.14}};
function spFind(s){let i=spLines.get(spKey(s));if(i!==undefined)return i;
  for(const n of[name,...[...mates.values()].map(m=>m.n),...WNAMES])if(n&&s.includes(n)){i=spLines.get(spKey(s.split(n).join('#')));if(i!==undefined)return i}}
function spLoad(){if(spIdx||spAsk>performance.now()||!location.protocol.startsWith('http'))return;spAsk=performance.now()+6e4;
  fetch('voice/index.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(o=>{if(!o)return;o.lines.forEach((l,i)=>spLines.set(l[0],i));spIdx=o}).catch(()=>{})}
function spPack(v){let P=spPacks.get(v);if(P||!spIdx?.voices[v])return P;const V=spIdx.voices[v];let o=0;spPacks.set(v,P={b:null,at:V.n.map(n=>(o+=n)-n),n:V.n});
  P.p=fetch('voice/'+v+'.bin?'+V.h).then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>{P.b=b}).catch(()=>{setTimeout(()=>spPacks.delete(v),6e4)});return P}
// z says s. Late is worse than silent, so a line that took long to load is dropped
function speak(z,s){if(!spOn||!ready4())return;spLoad();if(!spIdx)return;const i=spFind(s);if(i===undefined)return;const V=voiceOf(z.k),P=spPack(V.v),t0=performance.now();if(!P)return;
  P.p.then(()=>P.b&&ac.decodeAudioData(P.b.slice(P.at[i],P.at[i]+P.n[i]))).then(b=>{if(!b||performance.now()-t0>900||z.st===3||zeds.get(z.id)!==z||mode==='menu')return;
    hush(z.id);const H=SPHOW[spIdx.lines[i][1]]||SPHOW.talk,o=voice(z.x,z.y+1.6,z.z,{...H,len:b.duration,wall:700,echo:H===SPHOW.shout?.12:.04});if(!o)return;
    const q=ac.createBufferSource();q.buffer=b;q.playbackRate.value=V.r;q.connect(o.out);q.start(o.t);const e={q,g:o.out,s,at:ac.currentTime};spNow.set(z.id,e);spSaid.push([s.toLowerCase().match(/[a-z']+/g)||[],performance.now()+b.duration*1e3+2000]);q.onended=()=>{if(spNow.get(z.id)===e)spNow.delete(z.id)}}).catch(()=>{})}
// the microphone may pick up a survivor from the loudspeakers, also a short shout. True when all the words were just said out loud (ears.js)
const spSaid=[];
function spEcho(s){const now=performance.now(),W=s.toLowerCase().match(/[a-z']+/g)||[];while(spSaid[0]&&spSaid[0][1]<now)spSaid.shift();return W.length>0&&spSaid.some(([b])=>W.every(w=>b.includes(w)))}
// nobody talks over themselves, and nobody finishes a sentence after they die
function hush(id){const e=spNow.get(id);if(!e)return;spNow.delete(id);try{e.g.gain.setTargetAtTime(0,ac.currentTime,.025);e.q.stop(ac.currentTime+.12)}catch{}}
setInterval(()=>{for(const id of spNow.keys()){const z=zeds.get(id);if(!z||z.st===3||mode==='menu')hush(id)}
  // have the voices ready before they open their mouths
  if(spOn&&ready4()&&mode!=='menu')for(const z of zeds.values())if(TYPES[z.t].own&&z.st!==3&&Math.hypot(z.x-me.x,z.z-me.z)<90){spLoad();if(spIdx)spPack(voiceOf(z.k).v)}},500);
$('talk').checked=spOn;$('talk').onchange=e=>{spOn=e.target.checked;save('talk',spOn?'1':'0');if(!spOn)for(const id of[...spNow.keys()])hush(id)};
Object.assign(window.GFS,{spNow,spPacks,spLines,spFind,voiceOf,speak,spEcho,spIndex:()=>spIdx});
