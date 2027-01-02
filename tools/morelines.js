// Lists what camp bandits, their leader, the trader, the guard and the people in world events say, straight from the game's own text, for tools/morevoices.py.
// node tools/morelines.js > /tmp/more.json     [{s: as shown in the game, how: 'talk' | 'firm' | 'shout', v: [voices that say it]}]
const fs=require('fs'),vm=require('vm'),src=n=>fs.readFileSync(__dirname+'/../src/'+n,'utf8');
const cut=(t,a)=>{const i=t.indexOf(a)+a.length-1;if(i<a.length-1)throw'no '+a;let d=0,q='';for(let j=i;j<t.length;j++){const c=t[j];if(q){if(c==='\\')j++;else if(c===q)q='';continue}if(c==="'"||c==='"'||c==='`')q=c;else if(c==='{')d++;else if(c==='}'&&!--d)return vm.runInNewContext('('+t.slice(i,j+1)+')')}throw a};
const SP=vm.runInNewContext(src('speechtext.js')+';SP'),BS=cut(src('captive.js'),'const BS={'),WS=cut(src('events.js'),'Object.assign(WS,{'),PART=cut(src('events.js'),'const PART={');
const RAID=['g1','g2'],EV=['s1','s2','b1','b2'],out=new Map();
const add=(s,how,v)=>{const k=s.toLowerCase().replace(/[^a-z0-9#]/g,''),o=out.get(k);if(!o)out.set(k,{s,how,v:[...v]});else for(const x of v)if(!o.v.includes(x))o.v.push(x)};
const SHOUT={raid:['spot','spot1','hurt','man','load','heal','flank','taunt','taunt1','down','dead'],boss:['spot','order','hurt','man','last','load','lost','down','dead'],trade:[],guard:['fire']},FIRM={raid:['lost','look','calm'],boss:['calm','solo'],trade:['rude','rob'],guard:['rude','rob','night']};
const BHOW={no:'shout',fists:'shout',boss:'shout',cruel:'shout',yes:'shout',yield:'shout',alone:'shout',hit:'shout',hands:'shout',grab:'shout',run:'shout',up:'shout',dead:'shout',call:'shout',coward:'shout',shot:'shout'};
const WHOW={eCall:'shout',eSpring:'shout',eSteal:'shout',eRun:'shout',eHalt:'shout',eHot:'shout',eCry:'shout',eBleed:'shout',eWorks:'shout',eThere:'firm',eAsk:'firm',eCome:'firm',eWalk:'firm',eWake:'firm',eRush:'firm',eAff:'firm'};
for(const[g,V]of[['raid',RAID],['boss',['g3']],['trade',['t1']],['guard',['g4']]])for(const k in SP[g])for(const l of SP[g][k]){const how=SHOUT[g].includes(k)?'shout':FIRM[g].includes(k)?'firm':'talk';Array.isArray(l)?l.forEach((s,i)=>add(s,how,g==='boss'?i%2?['g3']:RAID:V)):add(l,how,V)}
for(const L of SP.post)L.forEach((s,i)=>add(s,'talk',[i%2?'g4':'t1']));
for(const k in BS)for(const s of BS[k])add(s,BHOW[k]||'talk',k==='boss'?['g3']:RAID);
for(const k in WS)for(const s of WS[k])add(s,WHOW[k]||'talk',EV);
// the put-together ones at a broken car (eSay in events.js)
const cap=s=>s[0].toUpperCase()+s.slice(1);for(const T of Object.values(PART)){for(const a of T.at)for(const s of a.split('|')){add(s+'.','talk',EV)}add('Do you have '+T.s+'?','talk',EV);add(cap(T.s)+' would do it','talk',EV);add('Come back if you find '+T.s+'!','talk',EV)}
for(const o of out.values())if(o.s.length>100)throw'too long for the game (100 letters): '+o.s;      // chatText cuts it, and then it has no voice
console.log(JSON.stringify([...out.values()]));
