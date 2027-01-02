// ---------- things a car can knock down: what they are made of in the world ----------
// Everything that is built inside knock(kind,x,z,fn) falls as one thing. fn only draws and adds solids as always, so the world is the same with or
// without this. packGeo() says where its corners ended up, and smash.js moves those corners when it falls: nothing is added to draw.
// A piece (outland.js) runs its function again each time it is made, and then finds the thing it already knows, standing or fallen.
// Each length of fence has a post at both ends, on the same spot as its neighbour's, so that one is left standing when the other falls.
// e: how much speed it takes (speed squared, a truck loses a third of it), min: the slowest speed that fells it, how: parts (every plank by itself), fall (tips over whole) or fly (thrown)
// of: what it sounds and splinters like
const KNOCK={
  f:{n:'picket fence',e:4,min:2.2,how:'parts',of:'wood'},r:{n:'rail fence',e:7,min:2.8,how:'parts',of:'wood'},b:{n:'board fence',e:12,min:3.5,how:'parts',of:'wood'},
  c:{n:'chain-link fence',e:20,min:4,how:'fall',of:'wire'},z:{n:'barbed wire fence',e:34,min:5.5,how:'fall',of:'wire'},g:{n:'crash barrier',e:80,min:11,how:'fall',of:'metal'},
  l:{n:'lamp post',e:50,min:7.5,how:'fall',of:'metal'},s:{n:'sign',e:7,min:2.8,how:'fall',of:'metal'},e:{n:'board',e:12,min:3.5,how:'fall',of:'wood'},m:{n:'post',e:3,min:2,how:'fall',of:'wood'},
  n:{n:'bench',e:12,min:3.5,how:'fly',of:'wood'},t:{n:'bin',e:4,min:2,how:'fly',of:'metal'},p:{n:'cone',e:.4,min:.8,how:'fly',of:'soft'},h:{n:'hydrant',e:24,min:5.5,how:'fly',of:'metal'},
  o:{n:'toilet',e:26,min:5,how:'fall',of:'soft'},u:{n:'shelter',e:45,min:8,how:'parts',of:'glass'},y:{n:'frame',e:9,min:3,how:'fly',of:'metal'},w:{n:'window bars',e:3,min:2,how:'parts',of:'wood'}};
const knocks=new Map(),knockGrid=new Map(),KCELL=16,knockDue=new Set(),downs=new Map();      // downs: what lies on the ground, key -> which way and how hard (smash.js)
const kcell=v=>Math.floor(v/KCELL);
// o.tag: tells two things on the same spot apart. o.soft: how far it reaches when nothing about it is solid
function knock(kind,x,z,fn,o={}){const k=kind+Math.round(x*10)+'_'+Math.round(z*10)+(o.tag||''),was=knocking;let S=knocks.get(k);
  if(!S){S={k,kind,x,z,K:KNOCK[kind],sol:[],geos:new Map(),late:[],with:[],down:null,soft:o.soft||0};knocks.set(k,S)}
  const n=cols.length;knocking=S;try{fn()}finally{knocking=was}
  for(let i=n;i<cols.length;i++)if(!cols[i].sm){cols[i].sm=S;S.sol.push(cols[i])}}
function knockGeo(G,marks){for(const m of marks){if(m.w===undefined||m.w===m.v)continue;const L=m.S.geos.get(G);if(L)L.push([m.v,m.w]);else m.S.geos.set(G,[[m.v,m.w]]);if(m.S.down)knockDue.add(m.S);if(m.S.of)m.S.of.redo=true}
  const all=new Set(marks.map(m=>m.S));G.addEventListener('dispose',()=>{for(const S of all){S.geos.delete(G);S.orig?.delete(G)}})}
function knockSign(m){if(knocking){m.knock=knocking;knocking.late.push(m);if(knocking.down)knockDue.add(knocking)}}
// every thing by where it stands, for what drives by. Once, when the whole world is built
function knockSort(){for(const S of knocks.values()){S.y=height(S.x,S.z);if(!S.sol.length&&!S.soft)continue;let a=S.x-S.soft,b=S.x+S.soft,c=S.z-S.soft,d=S.z+S.soft;
  for(const o of S.sol){a=Math.min(a,o.r?o.x-o.r:o.x0);b=Math.max(b,o.r?o.x+o.r:o.x1);c=Math.min(c,o.r?o.z-o.r:o.z0);d=Math.max(d,o.r?o.z+o.r:o.z1)}
  for(let i=kcell(a);i<=kcell(b);i++)for(let j=kcell(c);j<=kcell(d);j++){const k=i+','+j,L=knockGrid.get(k);L?L.push(S):knockGrid.set(k,[S])}}}
function knocksNear(x,z,r){const L=[];for(let i=kcell(x-r);i<=kcell(x+r);i++)for(let j=kcell(z-r);j<=kcell(z+r);j++)for(const S of knockGrid.get(i+','+j)||[])if(!L.includes(S))L.push(S);return L}
// wrecks: the corners of the body and of every wheel, so that a wheel can come off and the car sink down there (wheels.js). Nothing knocks these down
const wreckSets=new Map();
function wreckSet(x,z,truck,flat){const k=Math.round(x*10)+'_'+Math.round(z*10);let W=wreckSets.get(k);if(W)return W;W={x,z,truck:!!truck,gs:[],redo:false};const S=()=>({of:W,join:true,geos:new Map()});W.body=S();
  W.wheels=[-1,1].flatMap(s=>(truck?[2,-1.15,-2.15]:[1.36,-1.34]).map(q=>({S:S(),s,z:q,low:flat&&s<0&&!truck})));wreckSets.set(k,W);return W}
