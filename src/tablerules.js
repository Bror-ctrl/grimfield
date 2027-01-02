// ---------- the rules of the card and dice games. Nothing here knows about the world, so it can be tested by itself ----------
// A card is 0 to 51: suit c/13 (spades, hearts, diamonds, clubs) and rank c%13 (0 is the ace). G is a game: the host alone has it.
// optsOf(G,s): what seat s can do now, as [key, words, cannot, card]. actOn(G,s,key) does it. botOf(G,s) picks one of them for a survivor, or for somebody who fell asleep.
const SUITN=['spades','hearts','diamonds','clubs'],RANKN=['A','2','3','4','5','6','7','8','9','10','J','Q','K'],suitOf=c=>c/13|0,rankOf=c=>c%13;
const RANKW=['ace','2','3','4','5','6','7','8','9','10','jack','queen','king'],cardName=c=>RANKW[rankOf(c)]+' of '+SUITN[suitOf(c)];
const FACEN=['','ones','twos','threes','fours','fives','sixes'],diceN=(n,f)=>n+' '+(n===1?FACEN[f].replace('xes','x').replace(/s$/,''):FACEN[f]);
const TGAMES={cards:[['eights','Crazy eights',2],['21','Twenty-one',1]],dice:[['liar',"Liar's dice",2],['farkle','Farkle',1]]};      // key, name, fewest players
const TRULES={eights:'Play a card of the same suit or number. An eight goes on anything and changes the suit. First with no cards wins',21:'Get as close to 21 as you can without going over',
  liar:'Everyone hides five dice. Say how many of one number there are under all the cups together, or call the last one a liar. The loser of a round loses a die',farkle:'Keep dice that score and roll the rest, or bank your points. A roll with nothing to keep loses them. First to 2500 wins'};
const FGOAL=2500,rollDie=()=>1+(Math.random()*6|0);
function shuffled(a){for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
const sum21=h=>{let s=0,a=0;for(const c of h){const r=rankOf(c);s+=r>9?10:r+1;if(!r)a++}return a&&s<12?s+10:s};
// seats: which of the four places take part. first: who begins
function newGameOf(kind,seats,first){const G={kind,in:[...seats],turn:seats.includes(first)?first:seats[0],over:null,say:'',n:0,rn:0};
  if(kind==='eights'||kind==='21'){G.deck=shuffled(Array.from({length:52},(_,i)=>i));G.hand=[[],[],[],[]];G.pile=[]}
  if(kind==='eights'){for(const s of G.in)G.hand[s]=G.deck.splice(0,G.in.length>2?5:7);let i=G.deck.findIndex(c=>rankOf(c)!==7);G.pile.push(G.deck.splice(i,1)[0]);G.suit=suitOf(G.pile[0]);G.drew=0;G.from=-1}
  if(kind==='21'){for(const s of G.in)G.hand[s]=G.deck.splice(0,2);G.house=G.in.length<2?[G.deck.pop()]:null;G.done=[0,0,0,0];for(const s of G.in)if(sum21(G.hand[s])===21)G.done[s]=1;if(G.done[G.turn])next21(G)}
  if(kind==='liar'){G.left=[0,0,0,0];for(const s of G.in)G.left[s]=5;liarRoll(G)}
  if(kind==='farkle'){G.score=[0,0,0,0];G.turns=[0,0,0,0];farkleTurn(G)}return G}
const nextIn=(G,s,ok=()=>true)=>{for(let k=1;k<=4;k++){const q=SEATO[(SEATO.indexOf(s)+k)%4];if(G.in.includes(q)&&ok(q))return q}return s};
const SEATO=[0,2,1,3];                                 // round the mat: 0 and 1 sit opposite each other
// ---- twenty-one
function next21(G){const q=nextIn(G,G.turn,s=>!G.done[s]);if(!G.done[q]){G.turn=q;return}
  if(G.house){const a=sum21(G.hand[G.in[0]]);if(a<=21)while(sum21(G.house)<17)G.house.push(G.deck.pop());const h=sum21(G.house);G.over=a<=21&&(h>21||a>h)?[G.in[0]]:[];G.say=a>21?'Over 21. The deck wins':h>21?'The deck went over with '+h:a>h?a+' beats '+h:a===h?'Both have '+a+'. Nobody wins':h+' beats '+a;return}
  const S=G.in.map(s=>sum21(G.hand[s])),b=Math.max(0,...S.filter(v=>v<=21));G.over=b?G.in.filter((s,i)=>S[i]===b):[];G.say=b?(G.over.length>1?'A tie with '+b:b+' wins'):'Everyone went over'}
// ---- crazy eights
const fits8=(G,c)=>rankOf(c)===7||suitOf(c)===G.suit||rankOf(c)===rankOf(G.pile[G.pile.length-1]);
function draw8(G){if(!G.deck.length){const top=G.pile.pop();G.deck=shuffled(G.pile);G.pile=[top]}return G.deck.pop()}
function pass8(G){G.drew=0;G.pick=0;G.turn=nextIn(G,G.turn)}
// ---- liar's dice
function liarRoll(G){G.dice=G.left.map(n=>Array.from({length:n},rollDie).sort());G.bid=null;G.show=null;G.rn++}
const liarAll=G=>G.left.reduce((a,b)=>a+b,0);
const raises=(G,n,f)=>n>=1&&f>=1&&f<=6&&n<=liarAll(G)&&(!G.bid||n>G.bid[0]||n===G.bid[0]&&f>G.bid[1]);
// ---- farkle
function farkleTurn(G){G.pot=0;G.kept=[0,0,0,0,0,0];G.turns[G.turn]++;G.dice=[1,2,3,4,5,6];farkleRoll(G)}
function farkleRoll(G){if(G.kept.every(k=>k))G.kept=[0,0,0,0,0,0];G.dice=G.dice.map((d,i)=>G.kept[i]?d:rollDie());G.fresh=0;G.rn++;G.bust=!scores(G).length}
// what can be kept: [points, which dice, words]
function scores(G){const F=[];for(let i=0;i<6;i++)if(!G.kept[i])F.push(i);const by=f=>F.filter(i=>G.dice[i]===f),L=[];if(F.length===6&&[1,2,3,4,5,6].every(f=>by(f).length))L.push([1500,F,'straight']);
  for(let f=1;f<7;f++){const q=by(f),base=f===1?1000:f*100;if(q.length>2)L.push([base*2**(q.length-3),q,diceN(q.length,f)])}
  for(const f of[1,5]){const q=by(f);if(q.length&&q.length<3)for(let n=q.length;n>0;n--)L.push([(f===1?100:50)*n,q.slice(0,n),diceN(n,f)])}return L}

function optsOf(G,s){if(G.over||G.turn!==s)return[];
  if(G.kind==='21')return[['hit','Take a card'],['stand','Stop at '+sum21(G.hand[s])]];
  if(G.kind==='eights'){if(G.pick)return SUITN.map((n,i)=>['s'+i,cap0(n)]);const H=G.hand[s],can=H.some(c=>fits8(G,c)),L=H.map(c=>['c'+c,cardName(c),!fits8(G,c),c]);L.push(G.drew>2&&!can?['pass','Pass']:['draw',G.drew?'Draw again':'Draw a card',G.drew>2||can]);return L}
  if(G.kind==='liar'){if(G.show)return[];const L=[];for(let f=1;f<7;f++){let n=G.bid?G.bid[0]+(f>G.bid[1]?0:1):1;L.push(['b'+n+'.'+f,diceN(n,f),!raises(G,n,f)])}if(G.bid)L.push(['liar','Liar!']);return L}
  if(G.bust)return[['next','Nothing to keep. Pass the dice on']];const L=scores(G).map(([p,q,w])=>['k'+q.join(''),'Keep '+w+' ('+p+')']);
  if(G.fresh){const n=G.kept.filter(k=>!k).length||6;L.push(['roll',n===6?'Roll all six again':n===1?'Roll the last die':'Roll the other '+n]);L.push(['bank','Bank '+G.pot])}return L}
const cap0=s=>s[0].toUpperCase()+s.slice(1);
function actOn(G,s,key){const bid=G.kind==='liar'&&/^b(\d+)\.([1-6])$/.exec(key);if(G.over||G.turn!==s)return false;
  if(bid){const n=+bid[1],f=+bid[2];if(G.show||!raises(G,n,f))return false;G.bid=[n,f,s];G.n++;G.turn=nextIn(G,s,q=>G.left[q]>0);return true}
  const o=optsOf(G,s).find(o=>o[0]===key);if(!o||o[2])return false;G.n++;G.say='';
  if(G.kind==='21'){if(key==='hit'){G.hand[s].push(G.deck.pop());if(sum21(G.hand[s])<21)return true}G.done[s]=1;next21(G);return true}
  if(G.kind==='eights'){if(key==='draw'){const c=draw8(G);if(c===undefined){pass8(G);return true}G.hand[s].push(c);G.drew++;return true}if(key==='pass'){pass8(G);return true}
    if(G.pick){G.suit=+key[1];pass8(G);return true}
    const c=+key.slice(1);G.hand[s].splice(G.hand[s].indexOf(c),1);G.pile.push(c);G.suit=suitOf(c);G.from=s;if(!G.hand[s].length){G.over=[s];return true}if(rankOf(c)===7){G.pick=1;return true}pass8(G);return true}
  if(G.kind==='liar'){const[n,f,by]=G.bid,have=G.dice.flat().filter(d=>d===f).length,lost=have>=n?s:by;G.show=[lost,have];G.say='There '+(have===1?'is ':'are ')+(have?diceN(have,f):'no '+FACEN[f]);return true}
  if(key==='next'){G.turn=nextIn(G,s);farkleTurn(G);return true}if(key==='roll'){farkleRoll(G);return true}
  if(key==='bank'){G.score[s]+=G.pot;if(G.score[s]>=FGOAL){G.over=[s];G.say=G.in.length<2?'You did it in '+G.turns[s]+' turns':G.score[s]+' points';return true}G.turn=nextIn(G,s);farkleTurn(G);return true}
  const q=scores(G).find(([,q])=>'k'+q.join('')===key);for(const i of q[1])G.kept[i]=1;G.pot+=q[0];G.fresh=1;return true}
// after the cups have been lifted for a while
function liarNext(G){const[lost]=G.show;G.left[lost]--;const L=G.in.filter(s=>G.left[s]>0);if(L.length<2){G.over=L;G.say='';G.show=null;return}G.turn=G.left[lost]?lost:nextIn(G,lost,q=>G.left[q]>0);liarRoll(G);G.n++;G.say=''}
// somebody gets up in the middle of it
function dropOut(G,s){if(!G.in.includes(s)||G.over)return;const mine=G.turn===s,nx=nextIn(G,s,q=>!(G.kind==='liar')||G.left[q]>0);if(G.kind==='liar'&&G.show){G.show=null;G.turn=nx}G.in=G.in.filter(q=>q!==s);if(G.kind==='liar')G.left[s]=0;if(G.hand)G.hand[s]=[];
  const least=G.kind==='eights'||G.kind==='liar'?2:1;if(G.in.length<least){G.over=[...G.in];G.say='';return}
  if(G.kind==='21'){G.done[s]=1;if(mine)next21(G)}else if(G.kind==='eights'){if(mine){G.pick=G.drew=0;G.turn=nx}}else if(G.kind==='liar'){G.turn=nx;liarRoll(G)}else if(mine){G.turn=nx;farkleTurn(G)}G.n++}
function botOf(G,s){const O=optsOf(G,s).filter(o=>!o[2]);if(!O.length)return null;
  if(G.kind==='21')return sum21(G.hand[s])<16?'hit':'stand';
  if(G.kind==='eights'){const H=G.hand[s],cnt=q=>H.filter(c=>suitOf(c)===q&&rankOf(c)!==7).length;if(G.pick)return's'+[0,1,2,3].sort((a,b)=>cnt(b)-cnt(a))[0];const P=O.filter(o=>o[3]!==undefined).sort((a,b)=>(rankOf(a[3])===7)-(rankOf(b[3])===7)||cnt(suitOf(b[3]))-cnt(suitOf(a[3])));return(P[0]||O[0])[0]}
  if(G.kind==='liar'){const own=f=>G.dice[s].filter(d=>d===f).length,rest=liarAll(G)-G.left[s],guess=f=>own(f)+rest/6+Math.random()*.9;
    if(G.bid&&G.bid[0]>guess(G.bid[1])+.45)return'liar';const L=O.filter(o=>o[0][0]==='b').map(o=>{const[n,f]=o[0].slice(1).split('.').map(Number);return[o[0],guess(f)-n+Math.random()*.5]}).sort((a,b)=>b[1]-a[1]);return!L.length||G.bid&&L[0][1]<-.9?'liar':L[0][0]}
  const k=O.filter(o=>o[0][0]==='k');if(k.length)return k[0][0];const left=G.kept.filter(q=>!q).length;if(O.some(o=>o[0]==='next'))return'next';return G.score[s]+G.pot>=FGOAL||G.pot>=(left>3?500:left>2?300:left>0?200:800)?'bank':'roll'}
