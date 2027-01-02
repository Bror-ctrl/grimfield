// ---------- playing cards and dice: a cloth on the ground with four places round it. The rules are in tablerules.js ----------
// The host has the tables (TBS) and the only full copy of every game. Everybody else gets a view (TVS) after each move, with their own hand and nobody else's.
// Events: {k:'tbl', a:'new'|'join'|'leave'|'act'} to the host, {k:'tbl', a:'st'|'gone'} from it. Places: 0 is the one who put the cloth down, 1 sits opposite.
// Survivors who like you can sit down too: their id is '@' and their number, as in the cars.
const TBS=new Map(),TVS=new Map(),TSEAT=.86,TANG=[0,Math.PI,Math.PI/2,-Math.PI/2],TTURN=45;let tbN=1,tbT=0,tbSel=0,tbUp=0,tbAsk=-1e9,tbLast='';
ITEMS.cards={n:'deck of cards',p:'decks of cards',max:1,val:12,t:'Sit down for Crazy eights or Twenty-one with your friends. Survivors who like you can join in.'};
ITEMS.dice={n:'cup of dice',p:'cups of dice',max:1,val:12,t:"Sit down for Liar's dice or Farkle with your friends. Survivors who like you can join in."};
for(const[k,L]of Object.entries({cupboard:[['cards',1,.22],['dice',1,.18]],wardrobe:[['cards',1,.3],['dice',1,.2]],locker:[['cards',1,.3],['dice',1,.25]],trunk:[['cards',1,.25],['dice',1,.25]],town:[['cards',1,.3],['dice',1,.3]],stash:[['cards',1,.3],['dice',1,.3]],footlocker:[['cards',1,.6],['dice',1,.5]]}))if(FIND[k])FIND[k].push(...L);
useRec('cardput','cardput',.8,{tune:.08,opt:{ref:2.5,max:22,len:.6}});useRec('carddraw','carddraw',.8,{tune:.08,opt:{ref:2.5,max:22,len:.6}});useRec('shuffle','shuffle',.7,{tune:.03,opt:{ref:2.5,max:25,len:3}});useRec('shake','shake',.7,{tune:.06,opt:{ref:3,max:28,len:1.4}});useRec('throw','throw',.85,{tune:.08,opt:{ref:3,max:28,len:.7}});
RECSETS.cardput=seq(4).map(i=>'card-place-'+i);RECSETS.carddraw=[1,2,3,5].map(i=>'card-slide-'+i);RECSETS.shuffle=['card-shuffle'];RECSETS.shake=['dice-shake-1','dice-shake-2'];RECSETS.throw=seq(3).map(i=>'dice-throw-'+i);
SFX.cupput=[{ref:3,max:25,len:.2},(q,t)=>{nz(q,t,.5,.05,420,{q:1.2,a:.001});nz(q,t,.25,.03,1900,{q:1})}];

// ---- what it looks like ----
// every card face, and the back, on one picture
const CDW=.082,CDH=.115;let cdPic=null,cdMat=null,cdUrl='';
function suitPath(c,s,x,y,r){c.beginPath();if(s===1||s===0){const f=s?1:-1;c.moveTo(x,y+f*r);c.bezierCurveTo(x-r*1.5,y-f*r*.1,x-r*.9,y-f*r*1.25,x,y-f*r*.45);c.bezierCurveTo(x+r*.9,y-f*r*1.25,x+r*1.5,y-f*r*.1,x,y+f*r)}
  if(s===2){c.moveTo(x,y-r*1.1);c.lineTo(x+r*.8,y);c.lineTo(x,y+r*1.1);c.lineTo(x-r*.8,y);c.closePath()}if(s===3)for(const[a,b]of[[0,-.5],[-.5,.22],[.5,.22]]){c.moveTo(x+a*r+r*.48,y+b*r);c.arc(x+a*r,y+b*r,r*.48,0,7)}
  if(s===0||s===3){c.moveTo(x-r*.1,y);c.lineTo(x-r*.42,y+r*1.05);c.lineTo(x+r*.42,y+r*1.05);c.lineTo(x+r*.1,y)}c.fill()}
function cardPic(){if(cdPic)return cdPic;const W=100,H=140,c=document.createElement('canvas');c.width=W*13;c.height=H*5;const x=c.getContext('2d'),base=(i,j)=>{x.fillStyle='#8f8a7c';x.fillRect(i*W,j*H,W,H);x.fillStyle='#f3eedf';x.fillRect(i*W+2,j*H+2,W-4,H-4)};
  for(let s=0;s<4;s++)for(let r=0;r<13;r++){base(r,s);const X=r*W,Y=s*H;x.fillStyle=s===1||s===2?'#b3231c':'#1c1d1f';x.font='800 34px Georgia,serif';x.textAlign='center';x.textBaseline='middle';
    for(let k=0;k<2;k++){x.save();x.translate(X+W/2,Y+H/2);if(k)x.rotate(Math.PI);x.fillText(RANKN[r],-30,-48);suitPath(x,s,-30,-20,10);x.restore()}
    if(r>9){x.strokeStyle=x.fillStyle;x.lineWidth=2;x.strokeRect(X+32,Y+24,W-64,H-48);x.font='800 38px Georgia,serif';x.fillText(RANKN[r],X+W/2,Y+H/2-16);suitPath(x,s,X+W/2,Y+H/2+20,12)}else suitPath(x,s,X+W/2,Y+H/2,r?20:28)}
  base(0,4);x.fillStyle='#7c2a26';x.fillRect(9,4*H+9,W-18,H-18);x.strokeStyle='#d9b98a';x.lineWidth=2;x.strokeRect(14,4*H+14,W-28,H-28);x.save();x.beginPath();x.rect(15,4*H+15,W-30,H-30);x.clip();x.lineWidth=1.6;for(let i=-12;i<20;i++){x.beginPath();x.moveTo(i*14,4*H);x.lineTo(i*14+H,5*H);x.moveTo(i*14+H,4*H);x.lineTo(i*14,5*H);x.stroke()}x.restore();return cdPic=c}
function cardMat(){if(cdMat)return cdMat;const t=new THREE.CanvasTexture(cardPic());t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return cdMat=new THREE.MeshLambertMaterial({map:t})}
const cdGeo=new Map();
// a card lies flat with its face up, the top of it towards -z. c -1: nobody here knows it, so both sides are the back
function cardGeo(c){let G=cdGeo.get(c);if(G)return G;const w=CDW/2,h=CDH/2,uv=(i,j)=>[i/13,1-(j+1)/5,(i+1)/13,1-j/5],F=c<0?uv(0,4):uv(rankOf(c),suitOf(c)),B=uv(0,4),T=.0006;G=new THREE.BufferGeometry();
  const P=[-w,T,h,w,T,h,w,T,-h,-w,T,h,w,T,-h,-w,T,-h,w,-T,h,-w,-T,h,-w,-T,-h,w,-T,h,-w,-T,-h,w,-T,-h],U=q=>[q[0],q[1],q[2],q[1],q[2],q[3],q[0],q[1],q[2],q[3],q[0],q[3]];
  G.setAttribute('position',new THREE.Float32BufferAttribute(P,3));G.setAttribute('uv',new THREE.Float32BufferAttribute([...U(F),...U(B)],2));G.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>i%3===1?(i<18?1:-1):0),3));cdGeo.set(c,G);return G}
const cardMesh=c=>{const m=new THREE.Mesh(cardGeo(c),cardMat());m.receiveShadow=true;return m};
const DIE=.042,DIEQ=[0,[0,0,0],[-Math.PI/2,0,0],[0,0,Math.PI/2],[0,0,-Math.PI/2],[Math.PI/2,0,0],[Math.PI,0,0]].map(r=>r&&new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)));
let dieG=null,cupG=null,deckG=null,clothG=null;
function dieBuild(b,x=0,y=0,z=0){const h=DIE/2,p=DIE*.25,P={1:[[0,0]],2:[[-p,-p],[p,p]],3:[[-p,-p],[0,0],[p,p]],4:[[-p,-p],[p,p],[-p,p],[p,-p]],5:[[-p,-p],[p,p],[-p,p],[p,-p],[0,0]],6:[[-p,-p],[p,p],[-p,p],[p,-p],[-p,0],[p,0]]},s=DIE*.19,d=.0012;b.box(x,y,z,DIE,DIE,DIE,'#efe8d6');
  for(const f in P)for(const[u,v]of P[f]){const c=f==='1'?'#b3231c':'#1b1b1d';if(f==='1'||f==='6')b.box(x+u,y+(f==='1'?h:-h),z+v,s,d,s,c);if(f==='2'||f==='5')b.box(x+u,y+v,z+(f==='2'?h:-h),s,s,d,c);if(f==='3'||f==='4')b.box(x+(f==='3'?h:-h),y+u,z+v,d,s,s,c)}return b}
// the cup stands upside down, with its rim at 0
function cupBuild(b,up){const L='#6e4528',D='#4c2e1b',n=12,ring=(y,r)=>Array.from({length:n},(_,i)=>{const a=i/n*Math.PI*2;return[Math.sin(a)*r,y,Math.cos(a)*r]}),A=ring(0,.056),B=ring(.1,.045),C=ring(0,.05),E=ring(.094,.04),o=[],q=[];for(let i=0;i<n;i++){const j=(i+1)%n;o.push(...A[i],...A[j],...B[j],...A[i],...B[j],...B[i],0,.1,0,...B[i],...B[j]);q.push(...C[j],...C[i],...E[i],...C[j],...E[i],...E[j],0,.094,0,...E[j],...E[i],...A[j],...A[i],...C[i],...A[j],...C[i],...C[j])}
  const M=up?mat4(0,.1,0,1,1,1,0,Math.PI):ID;b.add(tri(o),M,L);b.add(tri(q),M,D);for(const y of[.014,.086])b.cyl(0,up?.1-y:y,0,up?.0545-y*.1:.0555-y*.1,up?.0555-y*.1:.0555-y*.1,.006,D,n);return b}
MORE_MODELS.cards=b=>b.box(0,.011,0,CDW+.008,.022,CDH+.008,'#7c2a26').box(0,.011,0,CDW+.0095,.01,CDH+.0095,'#d9b98a');
MORE_MODELS.dice=b=>{cupBuild(b,true);dieBuild(b,.085,DIE/2,.01);dieBuild(b,.07,DIE/2,-.05);dieBuild(b,-.01,.095,.01);dieBuild(b,.012,.085,-.02);return b};
// on the ground and in the lists: the ace lies on top of its box, and a guitar lies on its back
{const was=itemModel;itemModel=function(k){const m=was(k);if(k==='cards'){const c=cardMesh(0);c.position.y=.0235;m.add(c)}if(k==='guitar'){m.rotation.z=Math.PI/2;m.position.y=.04;const o=new THREE.Group();o.add(m);return o}return m}}
function clothModel(){clothG??=(()=>{const b=new Build(),R=.46;b.box(0,.004,0,R*2,.008,R*2,'#5b2f2c');b.box(0,.0085,0,R*1.84,.002,R*1.84,'#7d4a3c');b.box(0,.0098,0,R*1.7,.002,R*1.7,'#4c5a46');for(const s of[-1,1])for(let i=0;i<15;i++)b.box((i-7)*R*.132,.003,s*(R+.014),.012,.005,.03,'#c9b489',(i%3-1)*.25);return b.geo()})();const m=new THREE.Mesh(clothG,CMAT);m.receiveShadow=true;return m}

// ---- the host ----
const tbAt=(T,i,r=TSEAT)=>{const a=T.r+TANG[i];return[T.x+Math.sin(a)*r,T.z+Math.cos(a)*r]},tbFace=(T,i)=>T.r+TANG[i]+Math.PI,tbMe=()=>{for(const V of TVS.values()){const i=V.seats.indexOf(net.id);if(i>=0)return[V,i]}return null};
const tbOf=id=>{for(const T of TBS.values()){const i=T.seats.indexOf(id);if(i>=0)return[T,i]}return null},tbFree=T=>[0,1,2,3].filter(i=>T.ok[i]&&!T.seats[i]),tbZed=id=>id?.[0]==='@'?zeds.get(+id.slice(1)):null,tbName=id=>{const z=tbZed(id);return z?whoIs(z.k).n:nameOf(id)};
// a flat, free piece of ground in front of p. Gives the places that can be used
function tbSpot(p){const Y=standAt(p.x,p.z,p.y),free=(x,z,r)=>!hits(x,z,r,Y,Y+1.2).length&&Math.abs(standAt(x,z,Y)-Y)<.17&&!walled(p.x,p.z,x,z)&&![...TBS.values()].some(T=>Math.hypot(T.x-x,T.z-z)<1.5&&Math.abs(T.y-Y)<1);let best=null;
  for(let k=0;k<12;k++){const a=p.f+(k%2?1:-1)*Math.ceil(k/2)*.52,T={x:p.x+Math.sin(a)*TSEAT,z:p.z+Math.cos(a)*TSEAT,r:a+Math.PI,y:0};if(!free(T.x,T.z,.34))continue;T.y=standAt(T.x,T.z,Y);T.ok=[0,1,2,3].map(i=>{const[x,z]=tbAt(T,i);return i<1||free(x,z,.24)});const n=T.ok.filter(Boolean).length;if(!best||n>best.n)best={...T,n};if(n>3)break}return best}
function tbHost(e,from){const p=from===net.id?me:mates.get(from);if(!p||p.st||p.car>=0)return;
  if(e.a==='new'){if(tbOf(from)||!TGAMES[e.t])return;const S=tbSpot({x:p.x,z:p.z,y:p.y,f:from===net.id?me.yaw:p.face??p.tf??0});if(!S){tbTell(from,"There isn't enough room here");return}const T={id:tbN++,...S,kind:e.t,own:from,seats:[from,null,null,null],nm:[tbName(from),'','',''],wins:[0,0,0,0],G:null,last:null,ln:0,at:g.t,born:g.t,sat:[g.t,0,0,0]};TBS.set(T.id,T);tbSend(T);return}
  const T=TBS.get(e.id);if(!T)return;
  if(e.a==='join'){if(tbOf(from)||Math.hypot(p.x-T.x,p.z-T.z)>4)return;const L=tbFree(T);if(!L.length){tbTell(from,'There is no room for more');return}const i=L.sort((a,b)=>{const A=tbAt(T,a),B=tbAt(T,b);return Math.hypot(A[0]-p.x,A[1]-p.z)-Math.hypot(B[0]-p.x,B[1]-p.z)})[0];tbSit(T,i,from);return}
  const i=T.seats.indexOf(from);if(i<0)return;if(e.a==='leave')return tbUpFrom(T,i);if(e.a==='act')tbAct(T,i,String(e.o))}
const tbTell=(id,s)=>id===net.id?log(s):net.event({k:'tbl',a:'say',s},id);
function tbSit(T,i,id){T.seats[i]=id;T.nm[i]=tbName(id);T.wins[i]=0;T.sat[i]=g.t;tbSend(T)}
function tbUpFrom(T,i){const id=T.seats[i];T.seats[i]=null;T.nm[i]='';if(T.G)dropOut(T.G,i);const z=tbZed(id);if(z){z.gk='';z.path=null}T.at=g.t;
  if(id===T.own){const q=T.seats.findIndex((s,j)=>s&&s[0]!=='@');TBS.delete(T.id);for(const s of T.seats)if(s?.[0]==='@'){const z=tbZed(s);if(z)z.path=null}net.event({k:'tbl',a:'gone',id:T.id});TVS.delete(T.id);return}tbSend(T);tbOver(T)}
const tbPlaying=T=>T.G&&!T.G.over;
// what the one who owns the deck can choose between games
function tbLobby(T){if(tbPlaying(T))return[];const n=T.seats.filter((s,i)=>s&&tbHere(T,i)).length,L=[...TGAMES[T.kind]];if(T.G)L.sort((a,b)=>(b[0]===T.G.kind)-(a[0]===T.G.kind));const O=L.map(([k,w,min])=>['g:'+k,(T.G?.kind===k?'Again: ':'')+w+(n<min?' (needs two)':n<2?k==='21'?' against the deck':' alone':''),n<min]);
  if(tbFree(T).length)for(const z of tbFolk(T).slice(0,3))O.push(['ask:'+z.id,'Ask '+whoIs(z.k).n+' to play']);return O}
const tbWilling=z=>{const w=TYPES[z.t].own&&z.cp>=100&&wanderOf(z);return!!w&&z.st!==3&&z.st!==7&&!z.hu&&!z.hid&&!rides(z)&&!(z.al>0)&&w.mood==='friend'&&!w.feud&&!['guard','rob','held','row'].includes(w.go)};
const tbFolk=T=>[...zeds.values()].filter(z=>tbWilling(z)&&!tbOf('@'+z.id)&&Math.hypot(z.x-T.x,z.z-T.z)<16&&Math.abs(z.y-T.y)<1.5).sort((a,b)=>Math.hypot(a.x-T.x,a.z-T.z)-Math.hypot(b.x-T.x,b.z-T.z));
const tbHere=(T,i)=>{const id=T.seats[i],z=tbZed(id),p=z||(id===net.id?me:mates.get(id));if(!p)return false;const[x,Z]=tbAt(T,i);return Math.hypot(p.x-x,p.z-Z)<.5};
const TBSAY={yes:['Sure, deal me in','Ha, it\'s been months. Yes!','Ok, but no cheating','Why not. Move over'],no:['Not now, sorry','No thanks. I like to keep my eyes open'],win:['Ha! That\'s mine','Too easy','And that is how it\'s done','I used to play this with my brother'],lose:['You were lucky','Well played','One more. Come on','How did you do that?'],liar:['You\'re lying!','No way. Show me','I don\'t believe you'],bye:['That was fun. Thanks','I should get back to it. Good game']};
function tbBot(T,z,L,p=1){const w=wanderOf(z);if(w&&Math.random()<p)sayW(w,z,one(TBSAY[L]))}
function tbAct(T,i,o){
  if(!tbPlaying(T)){if(T.seats[i]!==T.own)return;const[a,b]=o.split(':');
    if(a==='ask'){const z=zeds.get(+b),q=tbFree(T);if(!z||!q.length||!tbFolk(T).includes(z))return;const w=wanderOf(z),K=knowOf(w,T.own);if(z.noTb>g.t||!w.home&&K.v<1.5&&Math.random()<.6){z.noTb=g.t+90;tbBot(T,z,'no');return}tbBot(T,z,'yes');z.ac=null;if(w.go==='meet')w.stop=Math.max(w.stop||0,g.t+120);tbSit(T,q[0],'@'+z.id);return}
    if(a!=='g'||!tbLobby(T).some(q=>q[0]===o&&!q[2]))return;const S=SEATO.filter(j=>T.seats[j]&&tbHere(T,j)),won=T.G?.kind===b&&T.G.over?.[0];T.G=newGameOf(b,S,S.includes(won)?won:S[Math.random()*S.length|0]);T.cnt=0;tbDid(T,i,b==='eights'||b==='21'?'deal':b==='liar'?'cups':'roll');tbSend(T);tbOver(T);return}
  const G=T.G,t=G.turn;if(t!==i||!actOn(G,i,o))return;
  const a=o[0]==='b'&&o!=='bank'?'bid':o[0]==='c'?'play':o[0]==='s'&&G.kind==='eights'?'suit':o[0]==='k'?'keep':o;tbDid(T,i,a==='next'?'roll':a);if(a==='next')T.last.s=G.turn;
  const z=tbZed(T.seats[i]);if(z&&a==='liar')tbBot(T,z,'liar',.8);tbSend(T);tbOver(T)}
const tbDid=(T,s,a)=>{T.last={s,a,n:++T.ln};T.at=g.t;T.think=0};
function tbOver(T){const G=T.G;if(!G?.over||G.told)return;G.told=1;T.at=g.t;for(const i of G.over)T.wins[i]++;const ids=T.seats.map((s,i)=>s&&G.in.includes(i)?s:null);
  ids.forEach((s,i)=>{const z=tbZed(s);if(z)tbBot(T,z,G.over.includes(i)?'win':'lose',.6)});
  for(const s of ids){const z=tbZed(s),w=z&&wanderOf(z);if(w&&!(z.tbTr>g.t)){z.tbTr=g.t+60;for(const q of ids)if(q&&q[0]!=='@')trust(w,q,.4)}}tbSend(T)}
// what player id may see of it
function tbView(T,id){const G=T.G,i=T.seats.indexOf(id),V={id:T.id,x:r3(T.x),y:r3(T.y),z:r3(T.z),r:r3(T.r),ok:T.ok.map(Number),kind:T.kind,own:T.own,seats:T.seats,nm:T.nm,wins:T.wins,last:T.last,left:Math.max(0,Math.round(T.at+TTURN-g.t)),o:i<0?[]:tbPlaying(T)?optsOf(G,i):id===T.own?tbLobby(T):[]};
  if(G){const q=V.g={kind:G.kind,in:G.in,turn:G.turn,over:G.over,say:G.say,rn:G.rn};if(G.kind==='eights')Object.assign(q,{cnt:G.hand.map(h=>h.length),top:G.pile[G.pile.length-1],un:G.pile[G.pile.length-2]??-1,np:G.pile.length,nd:G.deck.length,suit:G.suit,pick:G.pick||0,from:G.from,h:i<0||!G.in.includes(i)?[]:[...G.hand[i]].sort((a,b)=>a-b)});
    if(G.kind==='21')Object.assign(q,{hand:G.hand,house:G.house,done:G.done,nd:G.deck.length});
    if(G.kind==='liar')Object.assign(q,{left:G.left,bid:G.bid,show:G.show,dice:G.dice.map((d,j)=>j===i||G.show?d:null)});
    if(G.kind==='farkle')Object.assign(q,{dice:G.dice,kept:G.kept,pot:G.pot,score:G.score,bust:G.bust?1:0})}
  return V}
function tbSend(T,to){if(!TBS.has(T.id))return;for(const id of to?[to]:[net.id,...mates.keys()]){const V=JSON.parse(JSON.stringify(tbView(T,id)));if(id===net.id)tbTake(V);else net.event({k:'tbl',a:'st',v:V},id)}}
function tbSim(dt){if((tbT-=dt)>0)return;const st=.2-tbT;tbT=.2;
  for(const T of[...TBS.values()]){
    for(let i=0;i<4&&TBS.has(T.id);i++){const id=T.seats[i];if(!id)continue;const z=tbZed(id),late=g.t-T.sat[i]>(z?25:4);
      if(id[0]==='@'){if(!z||!tbWilling(z)||late&&!tbHere(T,i))tbUpFrom(T,i);else if(!tbPlaying(T)&&g.t-T.at>100){tbBot(T,z,'bye');tbUpFrom(T,i)}continue}
      const p=id===net.id?me:mates.get(id);if(!p||p.st||p.car>=0||late&&!tbHere(T,i))tbUpFrom(T,i)}
    if(!TBS.has(T.id))continue;const G=T.G;
    if(!tbPlaying(T)){const k=JSON.stringify(tbLobby(T));if(k!==T.lk){T.lk=k;tbSend(T)}continue}T.lk='';
    const e=g.t-T.at;if(G.show){if(e>5.5){liarNext(G);tbDid(T,G.turn,'cups');tbSend(T);tbOver(T)}continue}
    const id=T.seats[G.turn],bot=id?.[0]==='@';T.think||=rand(1.3,2.9)+(T.last?.a==='roll'||T.last?.a==='cups'||T.last?.a==='deal'?1.6:0);
    if(bot?e>T.think:e>TTURN||G.bust&&e>6){const o=botOf(G,G.turn);if(o)tbAct(T,G.turn,o)}}}
// a survivor who plays walks to the place and stays there. True: nothing else decides for them now
function tbHolds(z,w,T,dt){const S=tbOf('@'+z.id);if(!S)return false;const[Q,i]=S;if(z.shot||z.hu||w.mood==='foe'||!tbWilling(z)){tbUpFrom(Q,i);return false}
  for(const o of zeds.values())if(o.st!==3&&!o.hu&&Math.hypot(o.x-z.x,o.z-z.z)<11&&(TYPES[o.t].own?wanderOf(o)?.mood==='foe':!o.cp||o.sees)){tbUpFrom(Q,i);return false}
  if(w.go==='meet')w.stop=Math.max(w.stop||0,g.t+60);const[x,Z]=tbAt(Q,i),d=Math.hypot(x-z.x,Z-z.z);z.stg=0;z.al=0;if(z.gk||z.ju>performance.now())doW(z,'');
  if(d>.5&&!z.tbIn){z.st=1;pHome=!!w.home;walkTo(z,x,Z,1.7,dt);pHome=false;z.y=standAt(z.x,z.z,z.y);return true}
  z.v=0;z.st=0;const k=Math.min(1,dt*6);z.x+=(x-z.x)*k;z.z+=(Z-z.z)*k;z.y=standAt(z.x,z.z,z.y);z.yaw=turn(z.yaw,tbFace(Q,i),dt*6);return true}
{const was=simPerson;simPerson=function(z,T,dt,up){const w=wanderOf(z);if(w&&tbHolds(z,w,T,dt))return;was(z,T,dt,up)}}

// ---- everybody: what arrives ----
const tbInt=(v,a,b)=>clamp(F(v)|0,a,b),tbList=(L,n,f)=>Array.from({length:n},(_,i)=>f(Array.isArray(L)?L[i]:undefined)),tbCards=L=>(Array.isArray(L)?L:[]).slice(0,52).map(c=>tbInt(c,0,51)),tbDice=L=>(Array.isArray(L)?L:[]).slice(0,6).map(d=>tbInt(d,1,6));
function tbOk(v){if(!v||typeof v!=='object'||!TGAMES[v.kind])return null;const s=q=>typeof q==='string'?q.slice(0,80):'',V={id:tbInt(v.id,1,1e9),x:clamp(F(v.x),-HALF,HALF),y:clamp(F(v.y),-9,90),z:clamp(F(v.z),-HALF,HALF),r:F(v.r),ok:tbList(v.ok,4,q=>!!q),kind:v.kind,own:s(v.own),seats:tbList(v.seats,4,q=>s(q)||null),nm:tbList(v.nm,4,s),wins:tbList(v.wins,4,q=>tbInt(q,0,999)),last:v.last?{s:tbInt(v.last.s,0,3),a:s(v.last.a),n:tbInt(v.last.n,0,1e9)}:null,left:tbInt(v.left,0,99),
    o:(Array.isArray(v.o)?v.o:[]).slice(0,60).filter(Array.isArray).map(q=>[s(q[0]),s(q[1]),!!q[2],q[3]==null?undefined:tbInt(q[3],0,51)])};
  const a=v.g;if(a){const k=a.kind;if(!TRULES[k])return null;const G=V.g={kind:k,in:(Array.isArray(a.in)?a.in:[]).slice(0,4).map(q=>tbInt(q,0,3)),turn:tbInt(a.turn,0,3),over:Array.isArray(a.over)?a.over.slice(0,4).map(q=>tbInt(q,0,3)):null,say:s(a.say),rn:tbInt(a.rn,0,1e6)};
    if(k==='eights')Object.assign(G,{cnt:tbList(a.cnt,4,q=>tbInt(q,0,52)),top:tbInt(a.top,0,51),un:tbInt(a.un,-1,51),np:tbInt(a.np,1,52),nd:tbInt(a.nd,0,52),suit:tbInt(a.suit,0,3),pick:!!a.pick,from:tbInt(a.from,-1,3),h:tbCards(a.h)});
    if(k==='21')Object.assign(G,{hand:tbList(a.hand,4,tbCards),house:a.house?tbCards(a.house):null,done:tbList(a.done,4,q=>!!q),nd:tbInt(a.nd,0,52)});
    if(k==='liar')Object.assign(G,{left:tbList(a.left,4,q=>tbInt(q,0,5)),bid:Array.isArray(a.bid)?[tbInt(a.bid[0],1,20),tbInt(a.bid[1],1,6),tbInt(a.bid[2],0,3)]:null,show:Array.isArray(a.show)?[tbInt(a.show[0],0,3),tbInt(a.show[1],0,20)]:null,dice:tbList(a.dice,4,q=>q?tbDice(q):null)});
    if(k==='farkle')Object.assign(G,{dice:tbList(a.dice,6,q=>tbInt(q,1,6)),kept:tbList(a.kept,6,q=>q?1:0),pot:tbInt(a.pot,0,1e5),score:tbList(a.score,4,q=>tbInt(q,0,1e5)),bust:!!a.bust})}return V}
function tbTake(v){const V=tbOk(v);if(!V)return;const o=TVS.get(V.id);V.at=performance.now();if(!o||o.last?.n!==V.last?.n)V.lt=performance.now();else V.lt=o.lt;TVS.set(V.id,V);
  const mine=V.seats.indexOf(net.id);if(mine>=0){if(me.gt)putGuitar();if(!o||o.seats.indexOf(net.id)<0){gesture('');me.cr=0;me.aim=fire=false;me.pitch=-1.06;me.yaw=tbFace(V,mine);tbSel=0}const key=V.o.map(q=>q[0]).join();if(key!==tbLast){tbLast=key;tbUp=0;tbSel=Math.max(0,V.o.findIndex(q=>!q[2]))}
    if(V.g?.turn===mine&&!V.g.over&&V.last&&o?.g?.turn!==mine&&V.g.in.length>1)sfx('yourgo')}
  if(V.last&&o&&o.last?.n!==V.last.n||V.last&&!o)tbSound(V)}
function tbSound(V){const a=V.last.a,s=(n,d=0)=>setTimeout(()=>sfx(n,V.x,V.y+.1,V.z),d);if(a==='deal'){s('shuffle');s('carddraw',1500)}else if(a==='play')s('cardput',380);else if(a==='draw'||a==='hit')s('carddraw',330);else if(a==='roll'){s('shake');s('throw',950)}else if(a==='cups'){s('shake');s('cupput',1100)}else if(a==='liar')s('cupput',500);else if(a==='stand'||a==='pass')s('cupput',350)}
SFX.yourgo=[{ref:3,max:10,len:.2},(q,t)=>{nz(q,t,.16,.05,1500,{q:9,a:.002});nz(q,t+.09,.16,.07,2000,{q:9,a:.002})}];
{const was=net.on.event;net.on.event=(from,e)=>{if(e?.k!=='tbl')return was(from,e);if(mode==='menu')return;if(net.host){if(mates.has(from))tbHost({a:e.a,t:e.t,id:F(e.id),o:typeof e.o==='string'?e.o.slice(0,20):''},from);return}
  if(e.a==='st')tbTake(e.v);else if(e.a==='gone')TVS.delete(F(e.id));else if(e.a==='say'&&typeof e.s==='string')log(e.s.slice(0,80))}
 const join=net.on.join;net.on.join=(id,slot,n)=>{join(id,slot,n);for(const T of TBS.values())tbSend(T,id)}}
const tbDo=e=>{e.k='tbl';if(net.host||mode==='solo')tbHost(e,net.id);else net.event(e)};

// ---- my own side ----
const atTable=()=>!!tbMe(),seated=()=>!!me.gt||atTable();
function setTable(k){if(atTable()||!count(k))return;if(!canPlay()){log('Not here');return}if(me.gt)putGuitar();tbAsk=performance.now();tbDo({a:'new',t:k})}
function leaveTable(){const S=tbMe();if(!S)return;const[V,i]=S;V.seats[i]=null;me.pitch=-.15;tbDo({a:'leave',id:V.id})}
const tblTip=()=>{const V=near.tbl,n=V.nm.filter((q,i)=>q&&V.seats[i]);return'F: sit down and play '+(V.kind==='dice'?'dice':'cards')+(n.length?' with '+(n.length>1?n.slice(0,-1).join(', ')+' and ':'')+n[n.length-1]:'')};
ACTK.push('tbl');
{const was=dogNearMe;dogNearMe=function(){was();near.tbl=null;if(me.car>=0||me.fi||seated())return;let bd=2.1;for(const V of TVS.values()){const d=Math.hypot(V.x-me.x,V.z-me.z);if(d<bd&&Math.abs(V.y-me.y)<1&&V.seats.some((s,i)=>!s&&V.ok[i])&&!walled(me.x,me.z,V.x,V.z)){bd=d;near.tbl=V}}
  if(near.tbl){const V=near.tbl;act1('tbl',V.id,bd,{tbl:V},V.x,V.y+.3,V.z);if(ACTK.some(k=>k!=='tbl'&&near[k]))near.tbl=null}}}
function tbMine(dt){const S=tbMe();if(!S)return;const[V,i]=S;
  if(me.st||me.rd||me.car>=0||me.use||me.heal||me.hurt>.9||me.aim||me.bed||me.lad||me.rv||mode==='menu'||me.v>1.2||V.own===net.id&&!count(V.kind)){leaveTable();return}
  const[x,z]=tbAt(V,i),k=1-Math.exp(-dt*7);me.x+=(x-me.x)*k;me.z+=(z-me.z)*k;me.face=turn(me.face,tbFace(V,i),dt*9)}
// the chosen thing to do. Liar's dice: the right mouse button raises the number
const tbRaise=(V,q)=>{if(V.g?.kind!=='liar'||q[0][0]!=='b')return q;const[n,f]=q[0].slice(1).split('.').map(Number),all=V.g.left.reduce((a,b)=>a+b,0),m=n+tbUp;return['b'+m+'.'+f,diceN(m,f),q[2]||m>all]};
function tbPick(i){const S=tbMe();if(!S)return;const[V]=S,q=V.o[i]&&tbRaise(V,V.o[i]);if(!q)return;tbSel=i;if(q[2]){sfx('dry');return}if(performance.now()-tbAsk<250)return;tbAsk=performance.now();tbDo({a:'act',id:V.id,o:q[0]})}
function tbScroll(d){const S=tbMe();if(!S)return;const L=S[0].o;if(L.length<2)return;for(let k=0;k<L.length;k++){tbSel=(tbSel+d+L.length)%L.length;if(!L[tbSel][2])break}}
document.head.append(el('style','',`#pnl.low{bottom:12px;padding:8px 12px}#pnl .o .cd,#pnl .cd{display:inline-block;box-sizing:content-box;width:50px;height:70px;padding:0;border-radius:4px;background-color:#f3eedf;background-size:650px 350px;border:2px solid #0000;position:relative;vertical-align:bottom}#pnl .o .cd.on{border-color:#e8c45a;background-color:#f3eedf;background-size:650px 350px;transform:translateY(-7px)}#pnl .o .cd.off{opacity:1;filter:brightness(.5)}#pnl .cd kbd{position:absolute;left:50%;bottom:-3px;transform:translate(-50%,0);margin:0;font-size:12px}
#pnl .who{display:flex;flex-wrap:wrap;gap:4px 16px;justify-content:center;margin:0 0 8px;font-size:16px;color:#c4ccc3}#pnl .who b{color:#fff;border-bottom:3px solid #e8c45a}#pnl .who i{font-style:normal;color:#e8c45a}#pnl .mid{display:flex;gap:8px;justify-content:center;align-items:center;margin-bottom:8px}#pnl .di{display:inline-grid;grid-template:repeat(3,8px)/repeat(3,8px);background:#efe8d6;border-radius:5px;padding:5px}#pnl .di s{width:7px;height:7px;border-radius:50%;background:#1b1b1d;visibility:hidden}#pnl .di s.y{visibility:visible}#pnl .di.k{opacity:.45}`));
const cardEl=(c,cls='')=>{cdUrl||=cardPic().toDataURL();const e=el('span','cd '+cls);e.style.backgroundImage='url('+cdUrl+')';e.style.backgroundPosition=c<0?'0 -280px':-rankOf(c)*50+'px '+-suitOf(c)*70+'px';e.title=c<0?'':cardName(c);return e};
const PIPS=[0,[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]],dieEl=(d,off)=>{const e=el('span','di'+(off?' k':''));e.setAttribute('role','img');e.setAttribute('aria-label',String(d));for(let i=0;i<9;i++)e.append(el('s',PIPS[d].includes(i)?'y':''));return e};
function tbPanel(){const S=tbMe();if(!S)return;const[V,i]=S,G=V.g,now=performance.now(),left=Math.max(0,V.left-Math.floor((now-V.at)/1000)),myT=G&&!G.over&&G.turn===i,late=G&&!G.over&&left<16&&G.in.length>1?left:'',hold=V.last&&(V.last.a==='roll'||V.last.a==='cups')&&now-V.lt<1500;
  panel(['t',V.id,V.at,tbSel,tbUp,late,hold].join(),()=>{const R=[],nm=j=>j===i?'You':V.nm[j],has=j=>j===i?'You have':V.nm[j]+' has';
    const title=G?TGAMES[V.kind].find(q=>q[0]===G.kind)[1]:V.kind==='dice'?'Dice':'Cards';
    const st=!G?(V.own===net.id?'What shall we play?':'Waiting for '+V.nm[V.seats.indexOf(V.own)]+' to choose a game'):G.over?(G.say?G.say+'. ':'')+(G.over.length===1&&!(G.kind==='21'&&G.over[0]===i&&G.house)?(G.over[0]===i?'You win!':V.nm[G.over[0]]+' wins!'):G.over.length>1&&G.kind!=='21'?'Nobody wins':''):!G.in.includes(i)?'You join when this one is over':G.show?G.say+'. '+nm(G.show[0])+(G.show[0]===i?' lose':' loses')+' a die':G.pick&&myT?'Which suit now?':hold?'':myT?'Your turn':V.nm[G.turn]+' is thinking';
    R.push(el('h4','',title+(st?': '+st:'')+(late!==''?' ('+late+')':'')));
    const W=el('div','who');SEATO.forEach(j=>{if(!V.seats[j])return;const e=el('span');e.append(el(G&&!G.over&&G.turn===j?'b':'span','',nm(j)));let s='';if(G?.in.includes(j)){if(G.kind==='eights')s=G.cnt[j]+(G.cnt[j]===1?' card':' cards');if(G.kind==='21')s=(v=>v>21?v+', over':G.done[j]?v+', stays':v)(sum21(G.hand[j]));if(G.kind==='liar')s=G.left[j]===1?'1 die':G.left[j]+' dice';if(G.kind==='farkle')s=G.score[j]+' points'}if(s!=='')e.append(' '+s);if(V.wins[j])e.append(' ',el('i','','★'+V.wins[j]));W.append(e)});if(W.children.length>1||G&&G.kind!=='eights')R.push(W);
    const M=el('div','mid');if(G?.kind==='eights'){M.append(cardEl(G.top));if(rankOf(G.top)===7&&!G.pick)M.append('The suit is '+SUITN[G.suit])}
    if(G?.kind==='21'){if(G.house){M.append('The deck: ');for(const c of G.house)M.append(cardEl(c));M.append(String(sum21(G.house)))}if(G.in.includes(i)){if(G.house)M.append(el('span','','\u2003'));M.append('You: ');for(const c of G.hand[i])M.append(cardEl(c))}}
    if(G?.kind==='liar'&&!hold){if(G.dice[i]?.length){M.append('Your dice: ');for(const d of G.dice[i])M.append(dieEl(d))}if(G.bid)M.append('\u2003'+(G.bid[2]===i?'You said ':V.nm[G.bid[2]]+' said ')+diceN(G.bid[0],G.bid[1]))}
    if(G?.kind==='farkle'&&!hold){G.dice.forEach((d,k)=>M.append(dieEl(d,G.kept[k])));M.append('\u2003'+(G.bust?'Nothing to keep!':G.pot+' in this turn'))}if(M.childNodes.length)R.push(M);
    if(V.o.length&&!(hold&&G&&!G.over)){const o=el('div','o');V.o.forEach((q0,k)=>{const q=tbRaise(V,q0);if(q[3]!==undefined){const c=cardEl(q[3],(k===tbSel?'on ':'')+(q[2]?'off':''));if(k<9)c.append(el('kbd','',k+1));o.append(c)}else o.append(opt(k<9?k+1:'',q[1],k===tbSel,q[2]))});R.push(o)}
    else if(G?.kind==='eights'&&!G.over&&G.h.length){const o=el('div','o');for(const c of G.h)o.append(cardEl(c));R.push(o)}
    const q=V.o[tbSel];R.push(el('p','',(!G||G.over?q?.[0].startsWith('g:')?TRULES[q[0].slice(2)]+'. ':'':'')+(V.o.length?(V.o.length>1?'Scroll or press a number to choose, click to confirm. ':'Click to go on. ')+(myT&&G.kind==='liar'?'Right click says one more. ':''):'')+'F: get up'));return R})}
addEventListener('keydown',e=>{if(mode==='menu'||!playing||ui||typing(e)||e.ctrlKey||e.metaKey)return;const c=e.code;if(!atTable()){if(c==='KeyF'&&!e.repeat&&near.tbl&&!me.st){e.stopImmediatePropagation();if(!canPlay()){log('Not here');return}tbDo({a:'join',id:near.tbl.id})}return}
  const d=+/^(?:Digit|Numpad)(\d)$/.exec(c)?.[1];if(/^(Key[WASDCQEZXHGTBVR]|Space|Arrow\w+)$/.test(c)){if(/^Arrow(Left|Right)$/.test(c)){e.stopImmediatePropagation();tbScroll(c==='ArrowLeft'?-1:1);return}if(!e.repeat)leaveTable();if(/^Key[QECVTGBR]$/.test(c))e.stopImmediatePropagation();return}
  if(d>=0){e.stopImmediatePropagation();if(!e.repeat&&d)tbPick(d-1)}else if(c==='Enter'||c==='NumpadEnter'){if(tbMe()[0].o.length){e.stopImmediatePropagation();if(!e.repeat)tbPick(tbSel)}}else if(c==='KeyF'){e.stopImmediatePropagation();if(!e.repeat)leaveTable()}},true);
addEventListener('mousedown',e=>{if(!atTable()||!playing||ui||e.target.closest?.('.card')||mapOn||!nolock&&!document.pointerLockElement)return;if(e.button===1)return;e.stopImmediatePropagation();if(e.button===2){const[V]=tbMe();if(V.g?.kind==='liar'&&V.o.length){const all=V.g.left.reduce((a,b)=>a+b,0),q=V.o[tbSel];tbUp++;if(q?.[0][0]!=='b'||tbRaise(V,q)[2])tbUp=0;if(q?.[0][0]!=='b')tbSel=Math.max(0,V.o.findIndex(o=>!o[2]))}}else tbPick(tbSel)},true);
addEventListener('wheel',e=>{if(atTable()&&playing&&!ui){e.stopImmediatePropagation();if(e.deltaY)tbScroll(e.deltaY>0?1:-1)}},{capture:true,passive:true});

// ---- what lies on the cloth ----
// Things move from where they were to where they belong. put(key, kind, place, turn, where a new one comes from)
const tbG=new Map(),_tq=new THREE.Quaternion(),_te=new THREE.Euler(),_tbv=V(0,0,0),YUP=V(0,1,0);
const tbSeatP=(i,r,y,side=0)=>{const a=TANG[i];return V(Math.sin(a)*r+Math.cos(a)*side,y,Math.cos(a)*r-Math.sin(a)*side)},tbRy=(a,x=0)=>new THREE.Quaternion().setFromAxisAngle(YUP,a).multiply(_tq.setFromAxisAngle(V(0,0,1),x));
function tbLook(dt){const now=performance.now();
  for(const[id,o]of tbG)if(!TVS.has(id)){scene.remove(o.g);tbG.delete(id)}
  for(const V of TVS.values()){let o=tbG.get(V.id);const far=Math.hypot(V.x-cam.position.x,V.z-cam.position.z)>60;
    if(!o){if(far)continue;const g=new THREE.Group();g.position.set(V.x,V.y+.004,V.z);const h=(x,z)=>standAt(V.x+x,V.z+z,V.y),n=V3n(h(-.4,0)-h(.4,0),.8,h(0,-.4)-h(0,.4));g.quaternion.setFromUnitVectors(YUP,n).multiply(new THREE.Quaternion().setFromAxisAngle(YUP,V.r));g.add(clothModel());scene.add(g);o={g,it:new Map(),n:-1,born:now};tbG.set(V.id,o)}
    o.g.visible=!far;if(far)continue;const sc=ease(0,350,now-o.born);o.g.children[0].scale.set(1,1,Math.max(.08,sc));
    if(o.at!==V.at){const fresh=o.ln!==(V.last?.n??0);o.ln=V.last?.n??0;o.at=V.at;tbLay(V,o,now,fresh)}
    for(const[k,c]of o.it){const t=(now-c.t0)/1000;if(t<0){c.m.visible=!!c.old;continue}c.m.visible=true;const q=clamp(t/c.len,0,1);if(c.tum){c.m.position.lerpVectors(c.p0,c.p,1-(1-q)**2);c.m.position.y+=Math.abs(Math.cos(q*q*7.9))*(1-q)*.07;_tq.setFromAxisAngle(c.ax,(1-q)**2*c.tum);c.m.quaternion.copy(_tq).multiply(c.q)}
      else{const s=smooth(q);c.m.position.lerpVectors(c.p0,c.p,s);c.m.position.y+=Math.sin(s*Math.PI)*c.arc;c.m.quaternion.copy(c.q0).slerp(c.q,s)}
      if(q>=1&&c.gone){o.g.remove(c.m);o.it.delete(k)}}}}
const V3n=(x,y,z)=>V(x,y,z).normalize();
function tbLay(V,o,now,fresh){const used=new Set(),G=V.g,L=fresh?V.last:null,dealt=L?.a==='deal';
  const put=(k,make,p,q,w={})=>{used.add(k);let c=o.it.get(k);if(c&&c.gone){o.g.remove(c.m);o.it.delete(k);c=null}if(!c){const m=make();o.g.add(m);c={m,p0:(w.from||p).clone(),q0:(w.fq||q).clone(),p:p.clone(),q:q.clone(),t0:now+(w.wait||0)*1000,len:w.from?w.len||.45:.01,arc:w.arc??.07};o.it.set(k,c);m.position.copy(c.p0);m.quaternion.copy(c.q0);m.visible=!w.from}
    else if(w.tum||c.p.distanceTo(p)>.002||Math.abs(c.q.dot(q))<.9999||w.again){c.p0=(w.from||c.m.position).clone();c.q0=(w.fq||c.m.quaternion).clone();c.p=p.clone();c.q=q.clone();c.t0=now+(w.wait||0)*1000;c.len=w.len||.45;c.arc=w.arc??.05;c.old=!w.hide;c.tum=0}if(w.tum){c.tum=w.tum;c.ax=w.ax}return c};
  const hide=(k,to,len=.4)=>{const c=o.it.get(k);if(c&&!c.gone){c.p0=c.m.position.clone();c.q0=c.m.quaternion.clone();c.p=to.clone();c.q=c.q0.clone();c.t0=now;c.len=len;c.arc=.05;c.gone=c.old=true;c.tum=0}used.add(k)};
  const flat=tbRy(0),down=tbRy(0,Math.PI),Y=.0115;
  if(V.kind==='cards'){const deck=V3(-.085,Y,0),n=G?G.nd:52;put('deck',()=>{const g=new THREE.Group(),b=new THREE.Mesh(deckGeo(),CMAT),c=cardMesh(-1);g.add(b,c);g.b=b;g.c=c;return g},deck,tbRy(.06));const D=o.it.get('deck').m,h=Math.max(.0008,n*.00045);D.b.scale.y=h;D.c.position.y=h+.0006;D.c.visible=D.b.visible=n>0;
    const top=deck.clone().setY(Y+h+.002);
    if(G?.kind==='eights'){const P=V3(.055,Y,0);if(o.game!==V.g.kind||dealt)for(const k of[...o.it.keys()])if(k[0]==='c')hide(k,top);
      // the pile: the last three cards keep lying as they fell
      const key='c'+G.top+'.'+G.np;o.pile=(dealt||!o.pile?[]:o.pile).filter(k=>k!==key).slice(-3);o.pile.push(key);o.pile.forEach((k,i)=>{const c=+k.slice(1).split('.')[0],a=(hash(c*3.1,7)-.5)*.9,from=L?.a==='play'?tbSeatP(L.s,.5,.3):top;put(k,()=>cardMesh(c),P.clone().setY(Y+.0008+Math.min(40,G.np)*.0004+i*.0013),tbRy(a),{from:k===key?from:undefined,fq:L?.a==='play'?tbRy(a+1,.4):tbRy(0,Math.PI),wait:dealt?1.7:L?.a==='play'?.22:0,arc:.05})});
      if(L?.a==='draw'||dealt)for(const s of dealt?G.in:[L.s])for(let i=0;i<(dealt?4:1);i++){const k='d'+V.last.n+'.'+s+'.'+i,c=put(k,()=>cardMesh(-1),tbSeatP(s,.56,.3),tbRy(TANG[s],.3),{from:top,fq:flat,wait:dealt?1.2+i*.16+s*.04:.25,len:.4});c.gone=true}}
    if(G?.kind==='21'){if(dealt||o.game!==G.kind){for(const k of[...o.it.keys()])if(k[0]==='c')hide(k,top)}let w=0;const lay=(H,s)=>H.forEach((c,i)=>{const r=s<0?0:.3,x=s<0?.03+i*.042:(i-(H.length-1)/2)*Math.min(.05,.3/H.length),p=s<0?V3(x,Y+.001+i*.0014,0):tbSeatP(s,r,Y+.001+i*.0014,x),k='c'+c,is=o.it.has(k)&&!o.it.get(k).gone;put(k,()=>cardMesh(c),p,tbRy(s<0?0:TANG[s]),is?{}:{from:top,fq:down,wait:dealt?1.2+w++*.16:.25,arc:.06})});for(const s of G.in)lay(G.hand[s],s);if(G.house)lay(G.house,-1)}
    if(!G)o.pile=null}
  else{const cup=()=>{const g=new THREE.Mesh(cupG??=cupBuild(new Build()).geo(),CMAT);g.castShadow=true;g.scale.setScalar(1.15);return g},die=()=>{const m=new THREE.Mesh(dieG??=dieBuild(new Build()).geo(),CMAT);m.castShadow=true;return m},h=DIE/2+Y;
    if(!G||G.kind==='farkle'){const s=G?G.turn:0,home=tbSeatP(s,.3,Y,.2);for(const k of[...o.it.keys()])if(k[0]==='q'||k[0]==='l')hide(k,o.it.get(k).p,.05);const roll=L?.a==='roll';put('cup',cup,home,tbRy(0),roll?{from:tbSeatP(s,.34,.13),wait:1.05,len:.35,arc:.02,hide:true,again:true}:{});
      const D=G?G.dice:[1,2,3,4,5,6],K=G?G.kept:[0,0,0,0,0,0];let nk=0;D.forEach((d,i)=>{const R=hash(i*5.3+(G?.rn||0)*1.7,d),q=new THREE.Quaternion().setFromAxisAngle(YUP,(R-.5)*2.6).multiply(DIEQ[d]),S=hash(i*2.1+(G?.rn||0)*3.3,4);
        if(K[i])return put('f'+i,die,tbSeatP(s,.3,h,-.24+nk++*.056),new THREE.Quaternion().setFromAxisAngle(YUP,TANG[s]).multiply(DIEQ[d]),{});
        const a=i/6*6.28+S,r=i?.1+S*.06:.015,p=V3(Math.sin(a)*r,h,Math.cos(a)*r);o.dp??={};if(roll||!o.dp[i])o.dp[i]=[p,q];const w=roll&&o.born<now-500?{from:tbSeatP(s,.34,.12),wait:.98+i*.02,len:.62+S*.25,tum:9+S*9,ax:V3n(Math.cos(a)+.2,.3,S-.5),hide:true}:{};put('f'+i,die,...o.dp[i],w)})}
    else{for(const k of[...o.it.keys()])if(k==='cup'||k[0]==='f')hide(k,o.it.get(k).p,.05);const roll=L?.a==='cups';
      for(const s of G.in){if(!G.left[s])continue;const c=tbSeatP(s,.265,Y),lift=!!G.show;if(roll)put('q'+s,cup,c,tbRy(0),{from:tbSeatP(s,.4,.2),fq:tbRy(TANG[s],.9),wait:.78,len:.32,arc:.04,again:true,hide:true});else put('q'+s,cup,lift?tbSeatP(s,.265,Y+.05,.15):c,lift?tbRy(TANG[s],-1.57):tbRy(0),{wait:lift?.5:0,len:.4});
        const D=G.dice[s];for(let i=0;i<5;i++){const k='l'+s+'.'+i;if(i>=G.left[s]||!D){if(o.it.has(k))hide(k,o.it.get(k).p,.01);continue}if(!G.show){if(o.it.has(k))hide(k,o.it.get(k).p,.01);continue}const a=i*1.257+s,q=new THREE.Quaternion().setFromAxisAngle(YUP,a*1.7).multiply(DIEQ[D[i]]);put(k,die,tbSeatP(s,.265,h).add(V3(Math.sin(a)*.046,0,Math.cos(a)*.046)),q,{})}}}}
  o.game=G?.kind;for(const[k,c]of o.it)if(!used.has(k)&&!c.gone){if(k[0]==='c'){hide(k,V3(.055,Y,0),.1)}else{o.g.remove(c.m);o.it.delete(k)}}}
const V3=(x,y,z)=>V(x,y,z),deckGeo=()=>deckG??=new Build().box(0,.5,0,CDW,1,CDH,'#e6e0cf').geo();

// ---- sitting at it ----
// what somebody does with the right hand after a move: seconds since it, where on the cloth
// a point on the cloth, seen from the chest of the one in place i
const tbChest=(m,i,p)=>{m.hips.updateMatrix();m.up.updateMatrix();return p.clone().sub(tbSeatP(i,TSEAT,0)).applyAxisAngle(YUP,-TANG[i]-Math.PI).applyMatrix4(_hm4.multiplyMatrices(m.hips.matrix,m.up.matrix).invert())};
function tablePose(m,s,a,t,dt,id){let T=null,i=-1;for(const v of TVS.values()){i=v.seats.indexOf(id);if(i>=0){T=v;break}}
  if(T){const[x,z]=tbAt(T,i);if(Math.hypot(s.x-x,s.z-z)>.5||s.v>1)T=null}if(!T){if(m.tbF)m.tbF.visible=false;if(m.tbC)m.tbC.visible=false;return null}
  const now=performance.now(),G=T.g,L=T.last,e=L?(now-T.lt)/1000:99,mine=L&&L.s===i,A=mine?L.a:L?.a==='cups'&&G?.in.includes(i)?'cups':'',q0=a.sq||0;hideArms(m);a.sq=Math.min(1,q0+dt/.75);const q=ease(0,1,a.sq);seat(m,q,true);m.up.rotation.x+=.06*q+Math.sin(t*1.3+i)*.007;
  const playing=G&&!G.over&&G.in.includes(i),won=G?.over?.includes(i)&&G.over.length===1,sad=G?.over&&G.in.includes(i)&&!won;
  // eyes: on whoever's turn it is, on my own cards, or on the cloth
  const look=playing&&G.turn!==i&&Math.sin(t*.6+i*2)>-.2?wrap(TANG[G.turn]-TANG[i]):0,other=look?wrap(Math.atan2(Math.sin(TANG[G.turn])-Math.sin(TANG[i]),Math.cos(TANG[G.turn])-Math.cos(TANG[i]))-TANG[i]-Math.PI):0;a.tl=lerp(a.tl||0,other,1-Math.exp(-dt*5));m.head.rotation.set((look?.12:.38)*q,a.tl*.8*q,0);
  // how far the right hand is on its way, and to what
  let k=0,P=null,cup=false,tilt=0;const top=V3(-.085,.04,0);
  if(A==='play'){k=pulse(0,.3,.42,.85,e);P=V3(.055,.05,0)}else if(A==='draw'||A==='hit'){k=pulse(0,.28,.34,.8,e);P=top}
  else if(A==='deal'){k=pulse(0,.3,2,2.5,e);P=top.add(V3(Math.sin(e*19)*.025,.02+Math.abs(Math.sin(e*19))*.03,0))}
  else if(A==='keep'){k=pulse(0,.28,.4,.85,e);P=tbSeatP(i,.22,.05,-.12)}else if(A==='stand'||A==='pass'||A==='bank'||A==='bid'||A==='suit'){k=pulse(0,.25,.5,.85,e);P=tbSeatP(i,.34,.05+Math.abs(Math.cos(e*13))*.05,-.06)}
  else if(A==='liar'&&G?.bid){k=pulse(0,.25,1.2,1.7,e);P=tbSeatP(G.bid[2],.55,.5)}
  else if(A==='roll'&&G?.kind==='farkle'){k=pulse(0,.2,1.15,1.5,e);cup=e>.08&&e<1.05;tilt=ease(.85,1.02,e);P=tbSeatP(i,.34-.04*tilt,.17-.03*tilt+(1-tilt)*Math.sin(e*40)*.022,-.04+(1-tilt)*Math.cos(e*33)*.02)}
  else if(A==='cups'){k=pulse(0,.2,1.15,1.55,e);cup=e>.08&&e<.8;tilt=ease(.68,.85,e);P=tbSeatP(i,.36-.05*tilt,.2-.08*tilt+(1-tilt)*Math.sin(e*40+i)*.022,(1-tilt)*Math.cos(e*33)*.02)}
  m.up.rotation.x+=k*(A==='liar'?.12:A==='roll'||A==='cups'||A==='stand'||A==='bid'?.26:.4);if(sad){m.up.rotation.x+=.12*q;m.head.rotation.x+=.1;m.head.rotation.y+=Math.sin(t*3)*.16*pulse(.2,.5,2,2.4,e)}
  const rest=(S,g)=>{const K=kneeAt(m,S);return V(.24*g,-.06,.05).lerp(V(g*(Math.abs(K.x)-.07),K.y+.085,K.z-.05),q)},fan=G?.kind==='eights'&&(playing||G.over)?(T.seats[i]===net.id?G.h.length:G.cnt[i]):0;
  // both hands
  let R=rest('R',-1);const joy=won?pulse(.2,.5,2.2,2.7,e):0;if(joy)R.lerp(V(-.3,.72+Math.sin(t*14)*.03,.12),joy);
  if(P){const w=tbChest(m,i,P);if(A!=='liar')w.y+=.045;w.addScaledVector(_tbv.copy(w).sub(m.R.position).normalize(),-.085);R.lerp(w,k);R.y+=Math.sin(k*Math.PI)*.03}
  reach(m,'R',R,-.9,-.55,-.25);const dn=V(0,-1,0).applyQuaternion(_tq.copy(m.hips.quaternion).multiply(m.up.quaternion).invert());if(k>.02||joy<.02)handTo(m,'R',P&&A==='liar'?[R.x*.5+.1,.05,1]:[.12,-.35,.9],cup&&!tilt?[1,0,.1]:[dn.x,dn.y,dn.z],q*(joy?1-joy:1));
  // the cards in the left hand
  if(fan>0){const F=m.tbF??=(()=>{const g=new THREE.Group();m.up.add(g);return g})(),hold=ease(.5,1,q)*(dealtNow(T,e)?0:1),H=T.seats[i]===net.id&&G.h.length===fan?G.h:null,key=H?H.join():'n'+fan;if(F.key!==key){F.key=key;F.clear();const n=fan,st=Math.min(.16,1.5/n);for(let j=0;j<n;j++){const c=cardMesh(H?H[j]:-1),b=(j-(n-1)/2)*st;c.rotation.order='ZYX';c.position.set(Math.sin(b)*CDH*.75,Math.cos(b)*CDH*.75,-j*.0011);c.rotation.set(Math.PI/2,0,0);c.quaternion.premultiply(_tq.setFromAxisAngle(V3(0,0,1),-b));F.add(c)}}
    const at=V(.07,.1,.285);F.visible=hold>.3;F.position.copy(at).add(V(0,-.03*(1-hold),0));F.rotation.set(.32,Math.PI+.12,0);const N=rest('L',1).lerp(V(.085,.055,.245),hold);reach(m,'L',N,.8,-.8,-.2);handTo(m,'L',[-.25,.75,.5],[-.75,.1,-.5],hold)}
  else{if(m.tbF)m.tbF.visible=false;let N=rest('L',1);if(joy)N.lerp(V(.3,.72+Math.sin(t*14+1)*.03,.12),joy);reach(m,'L',N,.9,-.55,-.25);handTo(m,'L',[-.12,-.35,.9],[dn.x,dn.y,dn.z],q*(1-joy))}
  // the cup in the right hand
  if(cup||m.tbC){const C=m.tbC??=(()=>{const c=new THREE.Mesh(cupG??=cupBuild(new Build()).geo(),CMAT);c.castShadow=true;c.scale.setScalar(1.15);m.up.add(c);return c})();C.visible=cup;if(cup){m.R.updateMatrix();m.Re.updateMatrix();m.Rh.updateMatrix();C.position.set(0,-.085,.062).applyMatrix4(m.Rh.matrix).applyMatrix4(m.Re.matrix).applyMatrix4(m.R.matrix);const up0=V(0,1,0).applyQuaternion(_tq),side=V(0,.1,1).normalize();C.quaternion.setFromUnitVectors(YUP,up0.negate().lerp(side.negate(),tilt*.75).normalize());C.position.addScaledVector(V(0,1,0).applyQuaternion(C.quaternion),-.05)}}
  return'table'}
const dealtNow=(T,e)=>T.last?.a==='deal'&&e<1.5;

function playTick(dt){if(mode==='menu'){TBS.clear();TVS.clear()}else if(net.host||mode==='solo')tbSim(dt);tbMine(dt);tbLook(dt);gTick(performance.now(),dt);if(me.gt)guitarPanel();else if(atTable()&&playing&&!ui){pnl.classList.add('low');tbPanel();return}else panel('');pnl.classList.remove('low')}
Object.assign(window.GF,{SONGS,songOf,pluck,guitarBody,OPENS,FREEC,CHORD,GPL,strumNow,takeGuitar,playSong,loops,TBS,TVS,tbG,setTable,leaveTable,tbDo,tbOk,cardPic,EVG:0});
