// ---------- every world has its own survivor ----------
// gf-chars holds them by world: {c: the survivor's save, lk and bg: look and background, n: the survivor's name, own: hosted here, nw: made on the menu, ti: that world's name, at}.
// A friend who joins gets a survivor in that world too, found again by the world's id. '' is a survivor from before, who has no world yet: the first world takes them in.
// gf-char and gf-look are still written (the survivor played last), so an older version of the game can read them.
const MAXW=12,SLOTID=/^[a-z0-9]{3,20}$/;let sid='';
const jsonOf=k=>{try{const o=JSON.parse(save(k)||'null');return o&&typeof o==='object'?o:null}catch{return null}};
const titleOf=s=>String(s||'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g,'').trim().slice(0,24);
const worldName=w=>w.ti||w.n+'’s world';
function readSlots(){if(save('chars')!==null){const o=jsonOf('chars'),S={};for(const k in o)if((!k||SLOTID.test(k))&&o[k]&&typeof o[k]==='object')S[k]=o[k];return S}
  // from when one survivor went to every world: each world keeps its own copy of them
  const c=jsonOf('char'),l=jsonOf('look'),L=worlds(),S={};if(!c&&!L.length)return S;const o={lk:l?.lk,bg:l?.bg,n:save('name')||'',at:Date.now()};if(c)o.c=c;
  for(const w of L)S[w.id]={...o,own:1,at:w.at};if(c&&!L.length)S['']=o;else if(c&&SLOTID.test(c.wd)&&!S[c.wd])S[c.wd]={...o};putSlots(S);return S}
// survivors whose world is no longer on this PC (a friend's) are kept for when you join it again, the newest 30
function putSlots(S){const has=new Set(worlds().map(w=>w.id)),loose=Object.keys(S).filter(k=>k&&k!==sid&&!has.has(k)&&!S[k].nw).sort((a,b)=>F(S[b].at)-F(S[a].at));for(const k of loose.slice(30))delete S[k];return save('chars',JSON.stringify(S))}
function setSlot(id,o){const S=readSlots();S[id]={...S[id],...o,at:Date.now()};return putSlots(S)}
const hasChar=()=>!!readSlots()[sid]?.c;
// the look and the name that belong to world id. A world nobody was in yet starts with the look made last
function takeSlot(id){const q=readSlots()[sid=id],l=q||jsonOf('look');me.lk=okLook(l?.lk);me.bg=okBg(l?.bg);return q}
// starting or joining a world
function enterSlot(id,own){const S=readSlots();if(!S[id]){S[id]=S['']||{lk:me.lk,bg:me.bg};delete S[''];putSlots(S)}takeSlot(id);setSlot(id,own?{n:name,own:1}:{n:name});keepLook()}
function keepLook(){save('look',JSON.stringify({lk:me.lk,bg:me.bg}))}
// worlds made on the menu that nobody has played yet
const newWorlds=()=>{const S=readSlots(),has=new Set(worlds().map(w=>w.id));return Object.keys(S).filter(k=>S[k].nw&&!has.has(k)).map(k=>({id:k,at:F(S[k].at),n:clean(S[k].n),ti:titleOf(S[k].ti),df:okRules(S[k].df),nw:1}))};
const ownWorlds=()=>{const S=readSlots();return worlds().filter(w=>S[w.id]?.own).length+newWorlds().length};
let fullAt=0;function storeFull(){if(performance.now()-fullAt<12e4&&fullAt)return;fullAt=performance.now();log('This browser has no room to save. Delete a world you do not need')}

// ---------- the list of worlds on the menu. The select #world behind it holds the choice ----------
const menuWorlds=()=>[...newWorlds(),...worlds()].sort((a,b)=>b.at-a.at);
function drawWorlds(){const L=menuWorlds(),S=readSlots(),now=$('world').value;$('worldl').hidden=!L.length;
  $('worlds').replaceChildren(...L.map(w=>{const q=S[w.id],c=charOf(q?.c),b=el('button','wc'),bg=BGS[okBg(q?.bg)]?.n.toLowerCase();b.type='button';b.setAttribute('role','radio');b.setAttribute('aria-checked',w.id===now);b.tabIndex=w.id===now?0:-1;b.dataset.w=w.id;
    b.append(el('b','',worldName(w)),el('i','',(w.nw?'New':'Day '+dayOf(w.t))+(w.df?', '+rulesName(w.df).toLowerCase():'')),el('span','',(q?clean(q.n):'No survivor yet')+(bg?', '+bg:'')+(c?.dead?', died':'')),el('i','',w.nw?'':ago(w.at)));b.onclick=()=>chooseWorld(w.id);return b}));
  $('worlds').querySelector('[aria-checked=true]')?.scrollIntoView({block:'nearest'})}
function chooseWorld(id){$('world').value=id;typed=false;worldBtns();const q=takeSlot(id);if(q?.n)$('name').value=clean(q.n);showSaved();drawWorlds()}
$('worlds').onkeydown=e=>{const d=e.key==='ArrowDown'||e.key==='ArrowRight'?1:e.key==='ArrowUp'||e.key==='ArrowLeft'?-1:0;if(!d)return;e.preventDefault();const L=[...$('worlds').children],i=L.findIndex(b=>b.dataset.w===$('world').value);chooseWorld(L[(i+d+L.length)%L.length].dataset.w);$('worlds').querySelector('[aria-checked=true]').focus()};
$('wnew').onclick=()=>{wake();if(ownWorlds()>=MAXW){$('msg').textContent='You have '+MAXW+' worlds, and that is the most. Delete one first.';return}$('msg').textContent='';openCreator({k:'world'})};
let typed=false;$('name').oninput=()=>typed=true;      // a name typed by hand wins over the saved one
// joining: a world you have been in gives you that survivor back. In a new one you make a new survivor first, unless you never had any. Gives the name to join with, or null
function slotFor(w){const S=readSlots(),id=SLOTID.test(w.id)?w.id:'';if(S[id]&&id){return Promise.resolve(clean(!typed&&S[id].n||$('name').value))}
  if(!Object.keys(S).some(k=>k))return Promise.resolve(clean($('name').value));
  return new Promise(ok=>openCreator({k:'join',id,w:worldName({n:clean(w.n),ti:titleOf(w.ti)}),ok}))}
