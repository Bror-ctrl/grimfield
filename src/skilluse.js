// ---------- skills at work: what is learned from, and what changes by level, where it needs more than a number in the old place (skills.js) ----------
// ---- blows and shots
{const was=deal;deal=function(z,d,dx,dz,head,part){const W=WEP[me.w];
  if(W.melee){const sly=z.st===0&&z.t!==OX&&!z.al;if(sly){learn(SKI.sneak,6);if(me.w!==4&&perk(SKI.sneak,10)){d*=2.5;log('Silent hit')}}if(perk(SKI.melee,5)){dx*=1.5;dz*=1.5}}
  else if(head&&perk(SKI.shoot,10))d*=1.25;was(z,d,dx,dz,head,part)}}
// ---- getting a friend up
let reviveQ=0;
{const was=bodyEvent;bodyEvent=function(e,from){if(e.k==='rev'&&e.to===net.id)reviveQ=e.q?1:0;was(e,from)};const up=revived;revived=function(){const down=me.st===1;up();if(down&&!me.st&&reviveQ)me.hp=Math.max(me.hp,75);reviveQ=0}}
// ---- locks: only the ones opened with a tool, not with a key
let tooled=null;
{const was=unlock;unlock=function(b){was(b);if(tooled===b)learn(SKI.fix,b.k==='safe'?20:12);tooled=null}}
// ---- what goes on all the time
let sneakT=0,climbWas=null;
function skillStep(dt){if(me.st||me.safe)return;const fix=level(SKI.fix)*.05;
  if(fix){if(fixT>1e-3)fixT+=dt*fix;if(bHold)bHold+=dt*fix}
  if(searching&&near.box===searching){const k=lockOf(searching);tooled=k&&(k.pick||k.pry)?searching:null;if(tooled)searchT+=dt*fix}
  if(perk(SKI.aid,5)){if(me.heal>.05)me.heal=Math.max(.01,me.heal-dt*.6);if(patT)patT+=dt*.6}
  if(skinning)skinT+=dt*level(SKI.wild)*.05;
  const foot=!(me.car>=0)&&!me.lad&&!me.bed;
  if(foot&&me.v>5&&!me.kd)learn(SKI.fit,dt*.35);
  if(me.vl&&!climbWas)learn(SKI.fit,1.5);climbWas=me.vl||null;      // over a fence
  if((sneakT-=dt)<0){sneakT=.5;if(foot&&me.cr&&me.v>.8){let d=18;for(const z of zeds.values())if(z.st===0&&!z.al&&!TYPES[z.t].own&&!rides(z)&&!kind(z)&&Math.abs(z.y-me.y)<4)d=Math.min(d,Math.hypot(z.x-me.x,z.z-me.z));if(d<18)learn(SKI.sneak,d<9?1:.5)}}}
{const was=simMe;simMe=function(dt){was(dt);skillStep(dt)}}
// ---- work on cars
function carLearn(p){learn(SKI.fix,{hp:14,bat:6,tyre:8,fuel:3}[p]||0)}

// ---------- the list of skills, in the middle of the Tab screen ----------
let skOpen=false;
function drawSkills(){const bar=i=>{const l=level(i),a=lvAt(l),b=lvAt(l+1),u=el('u'),q=el('i');q.style.width=(l>=LVMAX?100:((me.xp[i]||0)-a)/(b-a)*100)+'%';u.append(q);return u};
  $('youp').classList.toggle('sk',skOpen);$('skb').textContent=skOpen?'Back':'Skills';$('skb').setAttribute('aria-expanded',skOpen);
  $('skills').replaceChildren(...SKILLS.map((S,i)=>{const d=el('button');d.type='button';d.append(el('span','',S.n+' '+level(i)),bar(i));d.dataset.tip=S.how;d.onclick=()=>{skOpen=true;drawSkills();$('skillp').children[i+1]?.scrollIntoView({block:'nearest'})};return d}));
  if(!skOpen)return;const B=BGS[me.bg],y=$('skillp').scrollTop;
  $('skillp').replaceChildren(el('p','','You get better at what you do often, and keep it when you die.'+(B?' You are a '+B.n.toLowerCase()+', so you learn '+SKN[B.fast].toLowerCase()+' faster.':'')),...SKILLS.map((S,i)=>{const l=level(i),d=el('div','sk1'),h=el('h3'),T=(n,p)=>{const e=el('p',l>=n?'got':'');e.append(el('b','','Level '+n+', '+p[0]+': '),p[1]+'.');return e};
    h.append(el('span','',S.n),el('b','',l>=LVMAX?'Level 10, the highest':'Level '+l));d.append(h,bar(i),el('p','',l?S.now(l):S.how));if(l)d.append(el('p','dim',S.how));d.append(T(5,S.five),T(10,S.ten));return d}));$('skillp').scrollTop=y}
$('skb').onclick=()=>{skOpen=!skOpen;drawSkills()};
