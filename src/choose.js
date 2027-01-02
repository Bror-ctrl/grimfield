// ---------- several things within reach: scroll to choose what F does ----------
// simMe() (game.js) fills actL with everything in reach and fills `near` with what F would do by itself. choose() then
// leaves only one thing in `near`: what was scrolled to, or else that first guess. The hints and the F key only look at `near`.
// An entry: {k: the field in near, id: stays the same from frame to frame, d: distance, f: what to put in near, at: [x,y,z]}
const ACTK=['wild','mate','haul','aid','boo','jon','pat','sty','item','body','box','bld','use','op','gas','car','wheel','trader','ice','pump','fire','rset','dog'];       // the order the hint looks at them
let actL=[],actId=null,actNow=-1,fightT=-1e9,scrollT=0;
const act1=(k,id,d,f,x,y,z)=>actL.push({k,id:k+id,d,f,at:[x,y,z]});
const actSet=c=>{for(const k of ACTK)near[k]=null;near.oi=near.part=null;Object.assign(near,c.f)};
const doing=()=>!!(me.rv||searching||skinning||styT||patT||banding||claimT||fixT||bHold||gasAct(acts.get(net.id)));      // hands are busy: no scrolling now
const inFight=()=>me.aim||fire||performance.now()-fightT<2500;                         // then the wheel is for weapons
function choose(){if(me.aim||fire||me.swing)fightT=performance.now();actNow=-1;
  if(me.fi||me.bed||ui||rdBusy()){actL=[];actId=null;return}
  const mine=c=>c.f[c.k]===near[c.k]||c.k==='use'&&near.use&&c.f.use.k===near.use.k&&c.f.use.g===near.use.g&&c.f.use.h===near.use.h||c.k==='wild'&&near.wild&&c.f.wild.t===near.wild.t&&c.f.wild.a===near.wild.a&&c.f.wild.i===near.wild.i;
  let first=null;for(const k of ACTK)if(near[k]&&(first=actL.find(c=>c.k===k&&mine(c))))break;
  // the same kind of thing twice on the ground is one line: the nearest. So are the two ways to use a radio
  const seen=new Set();actL.sort((a,b)=>(b===first)-(a===first)||a.d-b.d);actL=actL.filter(c=>{const id=c.same||c.id;return!seen.has(id)&&seen.add(id)}).slice(0,24);
  if(!actL.length){actId=null;return}
  let i=actId===null?-1:actL.findIndex(c=>c.id===actId);if(i<0){actId=null;i=first?0:-1}
  actNow=i;if(i>=0)actSet(actL[i])}
const actList=()=>playing&&!ui&&actL.length>1&&actNow>=0&&(!inFight()||!me.aim&&!fire&&actL.some(c=>c.k==='mate'));      // somebody is down: dragging them away is part of the fight
// true when the wheel was used here
function actScroll(e){if(dialWheel(e))return true;if(!actList())return false;const t=performance.now();if(doing()||!e.deltaY||t-scrollT<60)return true;scrollT=t;actNow=(actNow+(e.deltaY>0?1:actL.length-1))%actL.length;actId=actL[actNow].id;actSet(actL[actNow]);return true}
// what F does, in words
const nearTip=()=>me.lad?ladTip():wildTip()?wildTip():near.mate?'Hold F to revive '+near.mate.n:near.haul?haulTip():near.aid?aidTip():near.boo?booTip():near.jon?joTip():near.pat?bodyTip():storyTip()?storyTip():near.item?'F: take '+label(near.item.it):searching?'Searching '+Math.min(100,Math.round(searchT/searchNeed*100))+'%':near.body?'Hold F to search the body':near.box?(lockOf(near.box)?.say||'Hold F to search the '+boxName(near.box))+(isOpen(boxId(near.box))?'. Q: close it':''):nearB?buildTip():near.use||near.op?homeTip():near.gas?gasOffer(near.gas):near.car?carTip()+(nearOpen()?'. Q: close the '+nearOpen().name:''):near.wheel?wreckTip():near.trader?'F: trade':near.ice?iceTip():near.pump?(count('empty')?'F: fill your empty bottles':near.pump===LAKE?holeNear()?'F: drink from the hole':'F: drink from the lake':'F: drink from the pump'):near.fire?'F: cook at the campfire':near.rset?radioTip(near.rset):near.dog?dogTip():'';
// the lines of the list, in few words. At most five show, and the chosen one stays among them
function actRows(){if(!actList()||doing())return null;const n=actL.length,N=Math.min(5,n),a=clamp(actNow-2,0,n-N),keep=nearB,R=[];
  for(let i=a;i<a+N;i++){actSet(actL[i]);nearB=near.bld;R.push(cap1(nearTip().replace(/^(F: |Hold [FB] to )/,'').split(/\. |, \d of /)[0]))}
  actSet(actL[actNow]);nearB=keep;return{L:R,i:actNow-a,up:a>0,down:a+N<n}}
// a small mark on the thing in the world, so two cupboards can be told apart
function actMark(){if(!actList()||doing()||me.st)return;const c=actL[actNow];tag('act',...c.at,'','');tags.get('act').className='tag act'}
