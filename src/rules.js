// ---------- how hard a world is ----------
// Chosen when a world is made, and the host can change it on the menu. It belongs to the world (wd.df) and friends get it from the host.
// df: one step, 0 to 3, for each line in RULEK. No df at all is Normal: every number is then the same as before there was a choice.
// Put nothing about difficulty anywhere else: multiply by RULES.zeds(), .hit(), .loot() or .need() where the number is used.
const RULEK=[
  {k:'zeds',n:'Zombies',o:['Few','Normal','Many','Everywhere'],v:[.5,1,1.5,2.2]},          // how many, also in hordes
  {k:'hit',n:'Zombie damage',o:['Weak','Normal','Strong','Deadly'],v:[.6,1,1.5,2]},
  {k:'loot',n:'Loot',o:['Plenty','Normal','Rare','Very rare'],v:[1.5,1,.6,.35]},           // how much is found. Safes, hidden stashes and supply drops stay the same
  {k:'need',n:'Hunger, thirst',o:['Slow','Normal','Fast','Very fast'],v:[.5,1,1.5,2]}];
const RULEP=[['Easy','Few zombies that hit softly, and plenty to find.'],['Normal','The way Grimfield was made.'],['Hard','More zombies that hit harder, and less to find.'],['Brutal','The dead are everywhere and there is almost nothing left.']];
// from a save or a friend. null is Normal
const okRules=a=>Array.isArray(a)&&a.length===RULEK.length&&a.every(v=>Number.isInteger(v)&&v>=0&&v<4)&&a.some(v=>v!==1)?[...a]:null;
const rulesName=a=>{a=okRules(a)||[1,1,1,1];return a.every(v=>v===a[0])?RULEP[a[0]][0]:'Custom'};
const RULES={};RULEK.forEach((r,i)=>RULES[r.k]=()=>r.v[wd.df?.[i]??1]);window.RULES=RULES;
// n things found on average times RULES.loot(): each one may be missing, or there is one more
RULES.some=n=>{const L=RULES.loot();if(L===1)return n;let m=0;for(let i=0;i<n;i++)for(let p=L;p>0;p--)if(Math.random()<p)m++;return m};
// the host picks for a world that has not been saved yet: its slot holds it, or 'rules' when there is no world at all
const rulesOf=id=>okRules(id?(worlds().find(w=>w.id===id)||readSlots()[id])?.df:jsonOf('rules'));
function drawRules(C){const a=C.df||[1,1,1,1],all=rulesName(a),row=el('div','row small'),pick=v=>{C.df=okRules(v);drawCreator()};
  row.append(...RULEP.map((p,i)=>{const b=btn(p[0],()=>pick([i,i,i,i]));b.setAttribute('aria-pressed',all===p[0]);return b}));
  $('crbody').replaceChildren(row,el('p','hint',RULEP.find(p=>p[0]===all)?.[1]||'Your own mix.'),...RULEK.map((r,i)=>{const d=el('div','opt rule'),go=s=>()=>pick(a.map((v,j)=>j===i?v+s:v)),x=btn('◀',go(-1),a[i]<1),y=btn('▶',go(1),a[i]>2);x.setAttribute('aria-label',r.n+': '+(r.o[a[i]-1]||'no lower step'));y.setAttribute('aria-label',r.n+': '+(r.o[a[i]+1]||'no higher step'));d.append(el('span','',r.n),x,el('b','',r.o[a[i]]),y);return d}),
    el('p','hint','It counts for everyone in this world. You can change it here later. What has already been searched stays as it is.'))}
setTimeout(()=>Object.assign(GF,{hurtBy,live,okRules,wantZeds}),0);
