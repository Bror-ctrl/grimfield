// Network: the host's browser runs the world; friends connect straight to it with a room code (WebRTC through PeerJS).
const PROTO=55,PFX='grimfield-'+PROTO+'-';
// What is said about somebody sixteen times a second is mostly the same as before (name, clothes, face), so only what changed is sent. A message can get
// lost: what changed is repeated for KEEP ms, and all of it is sent now and then. '~' marks a message that only holds changes
const KEEP=600,WHOLE=1400;
class Thin{constructor(){this.k=new Map();this.full=0;this.at=0}
  pack(o,now){if(!this.at){this.at=now}let whole=now-this.at<KEEP||now<this.full;if(!whole&&now-(this.last||0)>WHOLE)whole=true;const out={'~':1};let n=0;
    for(const k in o){const j=JSON.stringify(o[k]);if(j===undefined)continue;n++;let q=this.k.get(k);if(!q)this.k.set(k,q={j:null,t:0});if(q.j!==j){q.j=j;q.t=now}if(now-q.t<KEEP)out[k]=o[k]}
    if(n!==this.k.size){for(const k of[...this.k.keys()])if(o[k]===undefined)this.k.delete(k);this.full=now+KEEP;whole=true}      // something is no longer there
    if(whole){this.last=now;return o}return out}
  // put the changes into what was known. null: nothing was known yet
  static join(was,s){if(!s||!s['~'])return s;if(!was)return null;const o={...was,...s};delete o['~'];return o}}
const net={peer:null,host:true,code:'',id:'host',slot:0,conns:new Map(),up:null,last:0,on:{},
  opts(){return{debug:0,...(window.GF_PEER||{})}},
  makeCode(){const a='ABCDEFGHJKMNPQRSTUVWXYZ';return Array.from(crypto.getRandomValues(new Uint8Array(5)),v=>a[v%a.length]).join('')},
  hostGame(){return new Promise((ok,no)=>{let tries=0;const go=()=>{const code=net.makeCode(),p=net.peer=new Peer(PFX+code,net.opts());
      const t=setTimeout(()=>no(new Error('The connection service did not answer. Check the internet connection and try again.')),15000);
      p.on('open',()=>{clearTimeout(t);net.host=true;net.code=code;ok(code)});
      p.on('connection',c=>net.accept(c));
      p.on('disconnected',()=>{if(net.peer===p&&!p.destroyed)setTimeout(()=>{try{p.disconnected&&!p.destroyed&&p.reconnect()}catch{}},2000)});
      p.on('error',e=>{if(e.type==='unavailable-id'&&tries++<4){clearTimeout(t);p.destroy();go()}else if(!net.code){clearTimeout(t);no(new Error('Could not open a room ('+e.type+').'))}})};go()})},
  // where everybody is goes over a second channel that never waits for a lost packet: the next one is newer anyway. What must arrive (hits, loot) stays on the first
  fast(c,got){try{const d=c.peerConnection.createDataChannel('fast',{negotiated:true,id:77,ordered:false,maxRetransmits:0});c.fast=d;c.seq=0;let seen=-1;d.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}if(!m||typeof m!=='object')return;if(m.q!==undefined){if(!(m.q>seen))return;seen=m.q}got(m)}}catch{}},
  quick(c,m){const d=c.fast;if(d&&d.readyState==='open'){if(d.bufferedAmount<30000)try{d.send(JSON.stringify({...m,q:c.seq++}))}catch{}}else if(net.room(c))c.send(m)},
  accept(c){
    c.on('open',()=>net.fast(c,m=>{const q=net.conns.get(c.peer);if(!q||q.c!==c)return;q.at=performance.now();if(m.t==='s')net.on.state?.(c.peer,m.s);else if(m.t==='p'&&c.fast.readyState==='open')c.fast.send(JSON.stringify({t:'p',n:m.n}))}));
    c.on('data',m=>{if(!m||typeof m!=='object')return;let q=net.conns.get(c.peer);
      if(m.t==='hi'||m.t==='who'){if(q&&q.c===c)return;if(m.v!==PROTO){c.send({t:'no',why:'Your game version is different from the host. Reload the page.'});return}
        const used=[0,...[...net.conns.values()].map(x=>x.slot)],slot=[1,2,3].find(i=>!used.includes(i));if(!slot){c.send({t:'no',why:'That game is full (4 players).'});return}
        if(m.t==='who'){c.send({t:'here',...net.on.here?.()});return}
        q={c,slot,at:performance.now()};net.conns.set(c.peer,q);c.send({t:'ok',slot,id:c.peer});net.on.join?.(c.peer,slot,clean(m.n));return}
      if(!q||q.c!==c)return;q.at=performance.now();
      if(m.t==='s')net.on.state?.(c.peer,m.s);else if(m.t==='e')net.on.event?.(c.peer,m.e);else if(m.t==='bye')net.drop(c.peer)});
    c.on('close',()=>{if(net.conns.get(c.peer)?.c===c)net.drop(c.peer)});c.on('error',()=>{})},
  drop(id){const q=net.conns.get(id);if(!q)return;net.conns.delete(id);net.on.leave?.(id);setTimeout(()=>q.c.close(),200)},
  // pick(world) says which name to join with, or null to stay out. It may take a while: a new world asks for a new survivor first
  wid:'',joinGame(code,pick){return new Promise((ok,no)=>{const p=net.peer=new Peer(undefined,net.opts());let done=false;
      const fail=s=>{if(done)return;done=true;clearTimeout(t);try{p.destroy()}catch{}net.peer=null;no(new Error(s))};let name='',t=setTimeout(()=>fail('Could not connect to the host. One of your networks may block direct connections.'),20000);
      p.on('error',e=>fail(e.type==='peer-unavailable'?'No game found with the code '+code+'.':'Could not connect ('+e.type+').'));
      p.on('open',()=>{const c=p.connect(PFX+code,{serialization:'json',reliable:true});
        c.on('open',()=>{net.fast(c,m=>{if(net.up!==c)return;net.last=performance.now();if(m.t==='w')net.on.world?.(m);else if(m.t==='p')net.ping=net.ping?net.ping*.7+(net.last-m.n)*.3:net.last-m.n});c.send({t:'who',v:PROTO})});
        c.on('data',m=>{net.last=performance.now();if(m.t==='ok'){done=true;clearTimeout(t);net.host=false;net.up=c;net.id=m.id;net.slot=m.slot;net.code=code;ok(name)}
          else if(m.t==='here'){if(done||name)return;name=' ';clearTimeout(t);net.wid=/^[a-z0-9]{3,20}$/.test(m.id)?m.id:'';Promise.resolve(pick(m)).then(n=>{if(done)return;if(!n){done=true;try{p.destroy()}catch{}net.peer=null;ok('');return}name=n;t=setTimeout(()=>fail('The host did not answer.'),20000);c.send({t:'hi',v:PROTO,n})})}
          else if(m.t==='no')fail(m.why);else if(m.t==='w')net.on.world?.(m);else if(m.t==='e')net.on.event?.(m.from,m.e)});
        c.on('close',()=>{if(done&&net.up===c)net.on.lost?.();else fail('The host closed the game.')})})})},
  room(c){return c.open&&(c.dataChannel?.bufferedAmount||0)<30000},
  world(m){for(const[id,q]of net.conns){const{[id]:_,...p}=m.p;net.quick(q.c,{...m,p})}},      // nobody needs to hear about themselves
  pingAt:0,ping:0,state(s){const c=net.up;if(!c)return;net.quick(c,{t:'s',s});const n=performance.now();if(n-net.pingAt>1000&&c.fast?.readyState==='open'){net.pingAt=n;c.fast.send(JSON.stringify({t:'p',n}))}},
  event(e,to){if(net.host){for(const[id,q]of net.conns)if(!to||to===id)if(q.c.open)q.c.send({t:'e',from:net.id,e})}else if(net.up?.open)net.up.send({t:'e',e})},
  relay(from,e){for(const[id,q]of net.conns)if(id!==from&&q.c.open)q.c.send({t:'e',from,e})},
  check(){const n=performance.now();if(net.host){for(const[id,q]of net.conns)if(n-q.at>12000)net.drop(id)}else if(net.up&&n-net.last>12000)net.on.lost?.()},
  close(){try{net.up?.send({t:'bye'})}catch{}const p=net.peer;net.peer=null;net.up=null;net.conns.clear();net.host=true;net.code='';net.id='host';net.slot=0;net.ping=0;if(p)setTimeout(()=>p.destroy(),150)}
};
const clean=s=>String(s||'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g,'').trim().slice(0,14)||'Survivor';
