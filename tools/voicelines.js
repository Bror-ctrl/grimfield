// Lists what survivors shout and greet with, straight from the game's own text (WS in wanderers.js, talk.js and clash.js), for tools/voices.py.
// node tools/voicelines.js > /tmp/lines.json     [{s: as shown in the game, how: 'talk' | 'firm' | 'shout'}]
const fs=require('fs'),src=n=>fs.readFileSync(__dirname+'/../src/'+n,'utf8');
const cut=(t,a)=>{const i=t.indexOf(a)+a.length-1;let d=0,q='';for(let j=i;j<t.length;j++){const c=t[j];if(q){if(c==='\\')j++;else if(c===q)q='';continue}if(c==="'"||c==='"'||c==='`')q=c;else if(c==='{')d++;else if(c==='}'&&!--d)return eval('('+t.slice(i,j+1)+')')}throw a};
const WS={...cut(src('wanderers.js'),'const WS={'),...cut(src('talk.js'),'Object.assign(WS,{'),...cut(src('clash.js'),'Object.assign(WS,{')};
const HOW={known:'talk',bad:'firm',killed:'shout',hold:'firm',time:'firm',ran:'firm',hi:'talk',hi1:'talk',bye:'talk',bye1:'talk',meet:'talk',meet2:'talk',cheer:'talk',side:'talk',clear:'talk',clear1:'talk',calmd:'talk',eased:'talk',bored:'talk',turn:'firm',turn1:'firm',got:'firm',aim:'firm',poke:'firm',warn:'firm',foe:'shout',foe1:'firm',angry:'shout',dead:'shout',halt:'shout',close:'shout',down:'shout',swarm:'shout',swarm1:'firm',back:'shout',won:'firm',open:'shout',aid:'shout'};
const ONE=[['Ten seconds','firm'],['Enough!','shout'],['Too many! Pull back!','shout'],['They\'ve seen us! Go!','shout'],['No more hiding! Go!','shout'],['That does it','firm'],['Say that again. Slowly','firm']];   // said in the middle of the code
const seen=new Map(ONE.map(([s,how])=>[s,{s,how}]));for(const k in HOW){if(!WS[k])throw 'no '+k;const L=typeof WS[k]==='function'?WS[k]('NAME'):WS[k];for(const s of L)if(!seen.has(s))seen.set(s,{s,how:HOW[k]})}
console.log(JSON.stringify([...seen.values()],null,0));
