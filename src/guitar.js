// ---------- the guitar: sit down and play. The tunes are in tunes.js, sitting is in emotes.js ----------
// me.gt = [what, when, whom, part]: 0 tuning up, 1 and on a tune from SONGS, 99 playing freely. when: g.t at the start, so everyone hears the same moment.
// whom: the friend I play along with. Everybody's own PC makes the sound of every guitar, from the same list of plucks that moves the hands.
const GFREE=99,GPL=new Map();                 // who plays: {what, start, i, loop...}
let gPick=0,gHeard=0,gCalmed=0;
// ---- a plucked string: a burst of noise that goes round and round and loses its edge (Karplus-Strong)
const plucks=new Map();
function pluckBuf(ctx,n){const key=n+'@'+ctx.sampleRate;let b=plucks.get(key);if(b)return b;const sr=ctx.sampleRate,f=440*2**((n-69)/12),len=sr*(n<52?3:2.4)|0,P=sr/f-.5,N=P|0,fr=P-N,c=(1-fr)/(1+fr),d=new Float32Array(N+1),R=rng(n*77+5);b=ctx.createBuffer(1,len,sr);const o=b.getChannelData(0);
  let lp=0;const br=.34+(n-40)*.006;for(let i=0;i<=N;i++){lp+=(R()*2-1-lp)*br;d[i]=lp}const m=Math.round(N*.19),e=Float32Array.from(d);let av=0;for(let i=0;i<=N;i++){d[i]=e[i]-e[(i+N+1-m)%(N+1)]*.85;av+=d[i]}av/=N+1;for(let i=0;i<=N;i++)d[i]-=av;
  const keep=Math.pow(.001,1/(f*(n<52?4.2:3.2)));let j=0,x1=0,y1=0,was=0,pk=0;for(let i=0;i<len;i++){const v=d[j],s=(v*.56+was*.44)*keep;was=v;const y=c*s+x1-c*y1;x1=s;y1=y;d[j]=y;j=(j+1)%N;o[i]=v;pk=Math.max(pk,Math.abs(v))}
  const tail=sr*.3|0;for(let i=0;i<len;i++)o[i]*=.8/pk*Math.min(1,i/24)*(i>len-tail?(len-i)/tail:1);plucks.set(key,b);return b}
// the wooden box: a few broad resonances, and a little less of the top
function guitarBody(ctx,to){const g=ctx.createGain(),mk=(type,f,q,v)=>{const n=ctx.createBiquadFilter();n.type=type;n.frequency.value=f;if(q)n.Q.value=q;if(v)n.gain.value=v;return n};g.connect(mk('highpass',75,.6)).connect(mk('peaking',108,1.6,5)).connect(mk('peaking',215,1.4,4)).connect(mk('peaking',430,1.2,-2)).connect(mk('highshelf',3200,0,-5)).connect(to);return g}
function pluck(ctx,P,to,t,s,n,v){const o=P.str[s];if(o)o.gain.setTargetAtTime(0,t,.012);const b=ctx.createBufferSource(),g=ctx.createGain();b.buffer=pluckBuf(ctx,n);b.playbackRate.value=1+(Math.random()-.5)*.0016;g.gain.value=v;b.connect(g).connect(to);b.start(t);P.str[s]=g}
// ---- what it looks like. Along z: the neck, y: across the strings, x: out of the top. 0 is the middle of the sound hole
const GNUT=.47,SCALE=.61,fretZ=f=>GNUT-SCALE*(1-2**(-f/12)),STRY=s=>(2.5-s)*.0085;
function guitarBuild(b){const W='#a8642c',T='#d9a55a',DK='#3a2416',out=[[-.27,0],[-.262,.08],[-.235,.132],[-.19,.16],[-.14,.163],[-.09,.143],[-.045,.117],[0,.112],[.05,.122],[.1,.13],[.14,.118],[.165,.085],[.178,.035]],ring=[...out,...out.slice(1).reverse().map(([z,y])=>[z,-y])];
  b.extr(ring,.078,W);b.M=mat4(.0395,0,0);b.extr(ring.map(([z,y])=>[z*.985-.0005,y*.975]),.006,T);b.M=null;
  b.cyl(.0435,0,0,.05,.05,.003,'#6b3e1e',20,1,0,Math.PI/2);b.cyl(.0445,0,0,.041,.041,.003,'#140d08',20,1,0,Math.PI/2);b.extr([[-.1,-.045],[-.09,-.1],[-.03,-.105],[.03,-.075],[.02,-.05],[-.03,-.06]].map(([z,y])=>[z,y]),.0905,DK);
  b.box(.05,0,-.14,.014,.15,.024,DK);b.box(.058,0,-.136,.006,.064,.005,'#e9e2cf');for(let s=0;s<6;s++)b.ball(.058,STRY(s),-.147,.0035,'#e9e2cf',1,1,0);
  b.box(.03,0,.325,.034,.046,.31,W);b.box(.047,0,.27,.008,.05,.42,DK);b.box(.016,0,.19,.05,.05,.04,W);for(let f=1;f<15;f++)b.box(.0517,0,fretZ(f),.0022,.049,.0028,'#c9ccc8');for(const f of[3,5,7,9])b.cyl(.0514,0,(fretZ(f)+fretZ(f-1))/2,.0045,.0045,.002,'#e9e2cf',8,1,0,Math.PI/2);b.box(.052,0,GNUT,.006,.05,.006,'#e9e2cf');
  b.M=mat4(.036,0,GNUT+.075,1,1,1,-.18);b.bev(0,0,0,.02,.068,.15,W);b.box(.011,0,.01,.002,.058,.13,DK);for(const g of[-1,1])for(let i=0;i<3;i++){b.cyl(.014,g*.02,-.045+i*.044,.0045,.0045,.016,'#c9ccc8',8,1,0,Math.PI/2);b.cyl(-.004,g*.042,-.045+i*.044,.003,.003,.022,'#c9ccc8',6);b.box(-.004,g*.056,-.045+i*.044,.008,.014,.016,'#e9e2cf')}b.M=null;
  b.cyl(0,0,-.276,.008,.006,.014,DK,8,1,Math.PI/2);return b}
function guitarModel(){const g=new THREE.Mesh(guitarBuild(new Build()).geo(),CMAT);g.castShadow=true;const L=GNUT+.137;g.str=[0,1,2,3,4,5].map(s=>{const m=new THREE.Mesh(strGeo[s<3?0:1]??=new Build().box(0,0,0,s<3?.0022:.0012,s<3?.0022:.0012,L,s<3?'#b08a4a':'#d9dcda').geo(),CMAT);m.position.set(.058,STRY(s),GNUT-L/2);g.add(m);return m});return g}
const strGeo=[];
ITEMS.guitar={n:'guitar',p:'guitars',max:1,val:45,t:'Sit down and play, best by a campfire. The music steadies your hands, and friends with a guitar can play along. Zombies close by hear it too.'};
MORE_MODELS.guitar=b=>{const q=new THREE.Matrix4();guitarBuild(b);return b};
for(const[k,L]of Object.entries({wardrobe:[['guitar',1,.3]],trunk:[['guitar',1,.22]],town:[['guitar',1,.2]],stash:[['guitar',1,.25]],footlocker:[['guitar',1,.35]]}))if(FIND[k])FIND[k].push(...L);

// ---- who plays what ----
const gtOf=id=>id===net.id?me.gt:mates.get(id)?.gt,canPlay=()=>canEmote()&&!me.rd&&!me.lad&&!me.kd&&!inLake()&&!(me.air>0)&&Math.abs(me.y-standAt(me.x,me.z,me.y))<.2&&!me.rv&&!searching;
function takeGuitar(){if(me.gt||!count('guitar'))return;if(!canPlay()){log('Not here');return}gesture('');me.cr=0;me.aim=fire=false;leaveTable();me.gt=[0,r3(g.t),0,0];sfx('pickup')}
function putGuitar(){if(!me.gt)return;me.gt=null;sfx('drop')}
function playSong(i,whom){const P=whom&&GPL.get(whom);if(P&&P.what>0&&P.what<GFREE){me.gt=[P.what,r3(g.t),whom,1];return}me.gt=[i+1,r3(g.t),0,0]}
// a pluck by hand: c chord, kind 0 down, 1 up, 2 one string
function strumNow(id,c,kind,s){const P=GPL.get(id);if(!P||P.what!==GFREE)return;const C=CHORD[FREEC[c]];P.ch=FREEC[c];const t0=performance.now();let k=0;if(kind===2){if(C[s]>=0)P.q.push({at:t0,s,f:C[s],v:.62,u:s>3})}else for(let j=0;j<6;j++){const q=kind?5-j:j;if(C[q]<0||kind&&q<1)continue;P.q.push({at:t0+k*(kind?11:17),s:q,f:C[q],v:(kind?.3:.42)*(1-k*.05),u:!!kind});k++}}
function freePlay(c,kind){if(c!==undefined){const now=performance.now();kind??=GP.c===c&&now-GP.at<650&&!GP.up?1:0;GP.up=kind===1;GP.at=now;GP.c=c}else c=GP.c;let s=0;if(kind===2){const C=CHORD[FREEC[c]],L=[C.findIndex(f=>f>=0),3,4,5,4,3];s=L[gPick++%L.length]}strumNow(net.id,c,kind,s);if(together())net.event({k:'strum',c,u:kind,s})}
const GP={c:0,at:0,up:false};
function gTick(now,dt){
  for(const id of[net.id,...mates.keys()]){const G=gtOf(id),P0=GPL.get(id);if(!G){if(P0)gHush(id,P0);continue}
    const key=G.join();let P=P0;if(!P||P.key!==key){if(P)fadeStr(P);const lead=G[2]&&GPL.get(G[2]),el=(g.t-G[1])*1000;      // what started just now starts at the beginning, whatever the delay was
      P={key,what:G[0],part:G[3]?1:0,str:P?.str||[],q:[],vis:[],amp:P?.amp||[0,0,0,0,0,0],hit:P?.hit||-9,hu:P?.hu||false,hs:P?.hs||0,pf:P?.pf||0,i:0,loop:0,start:lead&&lead.what===G[0]?lead.start:now-(el>900?el:-350)};
      const S=P.what>0&&P.what<GFREE&&songOf(P.what-1,P.part);if(S){const pos=(now-P.start)/1000;P.loop=Math.max(0,Math.floor(pos/S.len));while(P.i<S.L.length&&S.L[P.i].t+P.loop*S.len<pos)P.i++}GPL.set(id,P)}
    const p=id===net.id?me:mates.get(id),S=P.what>0&&P.what<GFREE&&songOf(P.what-1,P.part);
    const L=ac&&ready4()?loop('gtr'+id,(L,g)=>{L.box=guitarBody(ac,g)}):null;if(L){if(id===net.id)put(L,.85);else put(L,.95,p.x,p.z,5,42)}
    // hand the plucks over to the sound a moment before they are due; the eyes get them when they are
    const sound=(n,t)=>{if(L)pluck(ac,P,L.box,Math.max(ac.currentTime,ac.currentTime+t),n.m?6:n.s,OPENS[n.s]+n.f,n.v)};
    if(S){const pos=(now-P.start)/1000;for(let k=0;k<60;k++){if(P.i>=S.L.length){P.i=0;P.loop++}const n=S.L[P.i],d=n.t+P.loop*S.len-pos;if(d>.16)break;P.i++;if(d<-.3)continue;sound(n,d);P.vis.push({at:now+d*1000,n})}
      const u=((pos%S.len)+S.len)%S.len;let c=S.chords[0][1];for(const[t,q]of S.chords)if(t<=u+.12)c=q;P.ch=c;P.beat=(pos-S.lead)/S.b}
    for(let i=0;i<P.q.length;i++)if(P.q[i].at<=now+20){const n=P.q.splice(i--,1)[0];sound(n,(n.at-now)/1000);P.vis.push({at:n.at,n})}
    for(let i=0;i<P.vis.length;i++)if(P.vis[i].at<=now){const n=P.vis.splice(i--,1)[0].n;P.hit=now;P.hs=n.s;P.hu=n.u;P.amp[n.s]=1;if(n.m)P.pf=n.f}
    for(let s=0;s<6;s++)P.amp[s]*=Math.exp(-dt*3.2)}
  for(const[id,P]of GPL)if(id!==net.id&&!mates.has(id))gHush(id,P);
  if(!me.gt)return gListen(now,dt);
  if(me.st||me.rd||me.v>.6||me.car>=0||me.use||me.heal||me.hurt>.9||me.aim||me.bed||me.lad||me.rv||mode==='menu'||!count('guitar')){putGuitar()}
  gListen(now,dt)}
const fadeStr=P=>{if(ac)for(const g of P.str)g?.gain.setTargetAtTime(0,ac.currentTime,.05);P.str=[]};
function gHush(id,P){fadeStr(P);GPL.delete(id)}
const sounding=(P,now)=>P.what>0&&now-P.hit<2500;
// what the music does: calm hands for those who listen at a fire, a good mood in survivors nearby, and zombies within earshot come to look
let gWorld=0;
function gListen(now,dt){let near=false;
  for(const[id,P]of GPL){const p=id===net.id?me:mates.get(id);if(p&&sounding(P,now)&&Math.hypot(p.x-me.x,p.z-me.z)<9)near=true}
  const fireBy=near&&[...fires.values()].some(f=>f.t>0&&Math.hypot(f.x-me.x,f.z-me.z)<7);
  if(near&&fireBy&&!me.st){gHeard+=dt;if(gHeard>20){if(me.calm<60)me.calm=90;if(now>gCalmed){gCalmed=now+240e3;log('Music by the fire. Your hands are steadier')}}}else if(!near)gHeard=Math.max(0,gHeard-dt*2);
  if(!net.host||(gWorld-=dt)>0)return;gWorld=5;
  for(const[id,P]of GPL){const p=id===net.id?me:mates.get(id);if(!p||p.st||!sounding(P,now))continue;noise(p.x,p.z,15,id);
    for(const z of zeds.values()){if(!TYPES[z.t].own||z.st===3||!kind(z)||z.hu||z.al>0||z.gt>g.t||z.v>.3||Math.hypot(z.x-p.x,z.z-p.z)>13)continue;const w=wanderOf(z);if(!w||w.go==='rob'||w.go==='guard'||w.go==='held'||w.feud)continue;
      if(!z.mus||g.t-z.mus>60){trust(w,id,.25);z.mus=g.t}z.yaw=turn(z.yaw,Math.atan2(p.x-z.x,p.z-z.z),.8);if(Math.random()<.6)gestW(z,Math.random()<.45?'em_sit':Math.random()<.5?'em_clap':'em_dance')}}}

// ---- sitting with it ----
const GNK=V(.935,.3,.19).normalize(),GX=V(0,0,0),GY=V(0,0,0),_gv=V(0,0,0);
GX.set(-.14,.2,1).addScaledVector(GNK,-GNK.dot(V(-.14,.2,1))).normalize();GY.crossVectors(GNK,GX);
function guitarPose(m,s,a,t,dt,P){
  hideArms(m);a.sq=Math.min(1,(a.sq||0)+dt/.75);const q=ease(0,1,a.sq),now=performance.now(),since=Math.max(0,now-(P?.hit??-9e9))/1000,on=P&&P.what>0&&since<2.5,beat=P?.beat??t*1.4;
  seat(m,q,true);m.up.rotation.x+=.06*q+(on?Math.sin(beat*Math.PI)*.022:Math.sin(t*1.4)*.008);m.up.rotation.z+=on?Math.sin(beat*Math.PI/2)*.03:0;m.head.rotation.set(on?.1+Math.max(0,Math.sin(beat*Math.PI))*.07:.3,on?Math.sin(t*.4)*.25:.35,(on?Math.sin(beat*Math.PI/2)*.06:0));
  let G=m.gtr;if(!G){G=m.gtr=guitarModel();m.up.add(G)}G.visible=q>.25;const up=ease(.25,.9,q);
  // the top half of the box lies against the chest, the curve of it on the right thigh
  G.position.set(-.07,lerp(.05,.18,up),lerp(.38,.262,up));G.quaternion.setFromRotationMatrix(_hm4.makeBasis(GX,GY,GNK));G.updateMatrix();
  const arm=ease(.05,.6,q),at=(x,y,z)=>_gv.set(x,y,z).applyMatrix4(G.matrix).clone();
  for(let i=0;i<6;i++){const k=P?P.amp[i]:0;G.str[i].position.y=STRY(i)+Math.sin(now*.09+i*2)*.0032*k;G.str[i].scale.y=1+k*2.2}
  // left hand: fingers round the neck where the chord is, or up where the tune is
  const C=P?.ch&&CHORD[P.ch]||CHORD.Em,fs=C.filter(f=>f>0),base=fs.length?fs.reduce((x,y)=>x+y,0)/fs.length:1.5,fr=P?.what>0&&P.pf>3?P.pf:base;a.fr=lerp(a.fr??base,fr,1-Math.exp(-dt*16));
  const z=(fretZ(a.fr)+fretZ(a.fr-1))/2,trem=on?Math.sin(t*31)*.0015:0,N=V(.24,-.05,.06).lerp(at(.03,-.012,z+trem),arm);gripHand(m,'L',N,_wq.copy(GNK).negate().clone(),[.55,-1,.1]);
  // right hand: over the sound hole. It goes down through the strings and comes back, or only a little for one string
  const k=on?Math.exp(-since*9):0,go=ease(0,.09,since),y=on?lerp((P.hu?-1:1)*.045,(P.hu?1:-1)*.05,go)*(P.what===GFREE||P.part||P.what===5?1:.45)+STRY(P.hs)*.6:.035;a.ry=lerp(a.ry??y,y,1-Math.exp(-dt*(on?34:8)));
  const H=at(.085+.012*(1-k),a.ry,-.035),F=V(0,0,0).addScaledVector(GY,-.75).addScaledVector(GNK,.42).addScaledVector(GX,-.38).normalize();reach(m,'R',V(-.24,-.06,.08).lerp(H.addScaledVector(F,-.085),arm),-1,-.1,-.5);handTo(m,'R',[F.x,F.y,F.z],[-GX.x,-GX.y,-GX.z],up);
  if(!P||!P.what){const w=Math.sin(t*2.3);withArm(m,'L',ease(.4,1,Math.sin(t*.5)),()=>{gripHand(m,'L',at(-.02,-.03,GNUT+.09),_wq.copy(GY).applyAxisAngle(GNK,w*.4).clone(),[.6,-1,.1])})}}
const wildPose0=wildPose;
wildPose=function(m,s,t,a){const dt=Math.min(.05,Math.max(0,(performance.now()-(m.plT??performance.now()))/1000));m.plT=performance.now();const id=s===me?net.id:s.id,G=s===me?me.gt:s.gt;
  if(G){guitarPose(m,s,a,t,dt,GPL.get(id));return'guitar'}if(m.gtr)m.gtr.visible=false;const k=tablePose(m,s,a,t,dt,id);if(k)return k;a.sq=Math.max(0,(a.sq||0)-dt*3);return wildPose0(m,s,t,a)};
const mateBodyG=mateBody;
mateBody=function(m,s){const G=s.gt;m.gt=Array.isArray(G)&&(G[0]>=0&&G[0]<=SONGS.length||G[0]===GFREE)?[F(G[0])|0,F(G[1]),typeof G[2]==='string'?G[2].slice(0,60):0,G[3]?1:0]:null;mateBodyG(m,s)};
const bodyActsG=bodyActs;
bodyActs=function(A,k,it){if(k==='guitar')A.append(btn('Play',()=>{closeBag();takeGuitar()}));if(k==='cards'||k==='dice')A.append(btn('Play',()=>{closeBag();setTable(k)}));bodyActsG(A,k,it)};

// ---- what you can press: a panel at the bottom ----
document.head.append(el('style','',`
#pnl{position:fixed;left:50%;bottom:84px;transform:translateX(-50%);max-width:min(900px,94vw);pointer-events:none;background:#141a16e8;border:1px solid #3c463f;border-radius:6px;padding:10px 14px;font-weight:600;font-size:17px;text-align:center}
#pnl h4{margin:0 0 7px;font-size:20px;font-weight:700}#pnl p{margin:7px 0 0;color:#c4ccc3;font-size:15px}
#pnl .o{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}#pnl .o span{background:#26302a;border-radius:4px;padding:5px 10px;border:2px solid #0000}#pnl .o span.on{border-color:#e8c45a;background:#39452f}#pnl .o span.off{opacity:.45}#pnl kbd{margin-right:5px}`));
const pnl=el('div');pnl.id='pnl';pnl.hidden=true;document.body.append(pnl);let pnlKey='';
function panel(key,make){if(key===pnlKey)return;pnlKey=key;pnl.hidden=!key;pnl.replaceChildren(...(key?make():[]))}
const opt=(k,n,on,off)=>{const e=el('span',on?'on':off?'off':'');if(k)e.append(el('kbd','',k));e.append(document.createTextNode(n));return e};
const alongWith=()=>{let b=null,bd=12;for(const[id,P]of GPL)if(id!==net.id&&P.what>0&&P.what<GFREE){const m=mates.get(id),d=m?Math.hypot(m.x-me.x,m.z-me.z):99;if(d<bd){bd=d;b=id}}return b};
function guitarPanel(){const w=me.gt[0],free=w===GFREE,al=alongWith(),key=['g',w,me.gt[2],free?GP.c:'',al,al&&GPL.get(al).what].join();
  panel(key,()=>{const o=el('div','o');if(free)FREEC.forEach((c,i)=>o.append(opt(i+1,c.replace('m',' minor'),GP.c===i)));else{SONGS.forEach((s,i)=>o.append(opt(i+1,s.n,w===i+1&&!me.gt[2])));if(al)o.append(opt(9,'Play along with '+mates.get(al).n,me.gt[2]===al))}
    return[el('h4','',free?'Play it yourself':w?SONGS[w-1].n:'What do you want to play?'),o,el('p','',free?'1 to 8 strums a chord, left click strums it again, right click picks single strings. R: tunes. F: put the guitar away':'R: play it yourself. F: put the guitar away')]})}
addEventListener('keydown',e=>{if(!me.gt||mode==='menu'||!playing||ui||typing(e)||e.ctrlKey||e.metaKey)return;const c=e.code,d=+/^Digit(\d)$/.exec(c)?.[1];
  if(/^(Key[WASDCQEZXHGTBV]|Space|Arrow\w+)$/.test(c)){if(!e.repeat)putGuitar();if(/^Key[QECVTGB]$/.test(c))e.stopImmediatePropagation();return}
  if(d>=0){e.stopImmediatePropagation();if(e.repeat)return;if(me.gt[0]===GFREE){if(d>=1&&d<=8)freePlay(d-1)}else if(d===9){const a=alongWith();if(a)playSong(0,a)}else if(d>=1&&d<=SONGS.length)playSong(d-1);return}
  if(c==='KeyR'){e.stopImmediatePropagation();if(!e.repeat)me.gt=[me.gt[0]===GFREE?0:GFREE,r3(g.t),0,0]}
  else if(c==='KeyF'){e.stopImmediatePropagation();if(!e.repeat)putGuitar()}},true);
addEventListener('mousedown',e=>{if(!me.gt||!playing||ui||e.target.closest?.('.card')||mapOn||!nolock&&!document.pointerLockElement)return;if(e.button===1)return;e.stopImmediatePropagation();if(me.gt[0]===GFREE)freePlay(undefined,e.button===2?2:(GP.up=!GP.up)?1:0)},true);
addEventListener('wheel',e=>{if(me.gt&&playing&&!ui)e.stopImmediatePropagation()},{capture:true,passive:true});
const eventG=net.on.event;
net.on.event=(from,e)=>{if(e?.k!=='strum')return eventG(from,e);if(mode==='menu')return;const c=F(e.c)|0;if(c>=0&&c<FREEC.length)strumNow(from,c,clamp(F(e.u)|0,0,2),clamp(F(e.s)|0,0,5));if(net.host)net.relay(from,e)};
