// Lists everything else survivors say (the answers and talk that tools/voicelines.js leaves out), for tools/voices.py. node tools/talklines.js > lines.json
// Whole lines are picked out of the code. Lines that are put together there are listed at the bottom (T), as whole lines or as pieces that speak.js puts together.
const fs=require('fs'),src=n=>fs.readFileSync(__dirname+'/../src/'+n+'.js','utf8');
const FILES=['wanderers','talk','clash','party','standoff','ride'],have=new Set(JSON.parse(fs.readFileSync(__dirname+'/../voice/index.json')).lines.map(l=>l[0]));
function key(s){return s.replace(/NAME/g,'#').toLowerCase().replace(/[^a-z0-9#]/g,'')}
const WN=new Set(src('wanderers').match(/WNAMES=\[(.*?)\]/)[1].match(/[A-Za-z]+/g)),out=new Map(),odd=[];
const SHOUT=/!/,FIRMF={standoff:1,clash:1};
function add(s,how){for(const solo of[0,1]){const t=s.replace(/\[([^|\]]*)\|([^\]]*)\]/g,(m,a,b)=>solo?b:a),k=key(t);if(!k||have.has(k)||out.has(k))continue;out.set(k,{s:t[0].toUpperCase()+t.slice(1),how:how||'talk'})}}
const NOT=/^(ZYX$|#| and $|em_|old hand|Marked on|Raid|Armed group|Bandits$|Water pump|Trading post$|Ride|Survivor|Enter|Gave|You don't have that)/;
for(const f of FILES){const t=src(f).replace(/function sayings_[\s\S]*?\n(?=function )/,'').replace(/^\s*\/\/.*$/gm,'').replace(/;\s*\/\/ .*$/gm,';').replace(/\/(?:\\.|\[[^\]]*\]|[^\/\n\\ ])(?:\\.|\[[^\]]*\]|[^\/\n\\])*\/[gimu]*(?=[.,)\]?]|$)/g,m=>/\\b|\|/.test(m)?'0':m),re=/'((?:\\.|[^'\\\n])*)'/g;let m;
  while(m=re.exec(t)){const s=m[1].replace(/\\'/g,"'"),a=t.slice(Math.max(0,m.index-14),m.index),b=t.slice(re.lastIndex,re.lastIndex+8);
    if(!/[a-z]{2}|^Mm|^\.\.\.$/i.test(s)||NOT.test(s)||/[{}<=;]/.test(s)||!/[ !?.]|^[A-Z]/.test(s))continue;
    if(/say:$|log\($|tell\($|querySelector|textContent/.test(a)||/^,-?\.?\d/.test(b)&&!/^,\d+\)/.test(b))continue;      // the player's words
    if(/\+$/.test(a)||/^\+/.test(b)){odd.push(f+': '+s);continue}
    if(WN.has(s))continue;
    add(s,/!/.test(s)?(f==='standoff'||f==='clash'||/^(Run|Go|Now|Gun|Zombie)/.test(s)?'shout':'firm'):f==='standoff'?'firm':'talk')}}
// ---- put together in the code. Third part: what is really spoken, where a name is left out ----
const T=(s,how,say)=>{add(s,how);if(say!==undefined)for(const q of[0,1]){const f=t=>t.replace(/\[([^|\]]*)\|([^\]]*)\]/g,(m,a,b)=>q?b:a),o=out.get(key(f(s)));if(o)o.say=f(say)}};
const all=fs.readdirSync(__dirname+'/../src').filter(f=>f.endsWith('.js')).map(f=>src(f.slice(0,-3))).join('\n');
const PL=[...new Set([...all.matchAll(/(?:const PLACES=|PLACES\.push\()([\s\S]*?)\);?\n|const CAMPS=(.*)|const PLACES=(.*)/g)].flatMap(m=>[...m[0].matchAll(/\{n:'((?:\\.|[^'])+)',x:/g)].map(q=>q[1].replace(/\\'/g,"'"))))];
const arr=(f,n)=>{const t=src(f),i=t.indexOf(n+'=[');let d=0;for(let j=i+n.length+1;;j++){if(t[j]==='[')d++;else if(t[j]===']'&&!--d)return eval(t.slice(i+n.length+1,j+1))}};
const item=k=>{const m=all.match(new RegExp('\\b'+k+":\\{n:'([^']+)'(?:,p:'([^']+)')?"));return[m[1],m[2]||m[1]+'s']},mm=s=>s.replace('9 mm','nine millimeter').replace('5.56 mm','five five six').replace('7.62 mm','seven six two');
const NEED=arr('talk','NEEDS').map(n=>(n[1]>1?n[1]+' ':'')+n[2]),PAY=arr('talk','PAYS').map(([k,n])=>n>1?n+' '+item(k)[1]:'a '+item(k)[0]),DIR=arr('talk','COMP'),JOB=arr('talk','PAST'),WANT=['food','water','a bandage','ammo','medicine','materials','a smoke'];
for(const s of['Uh...','Hmpf.','Listen.','Like I said.','Ok! Ok.','One thing you should know.','Hey, NAME','Hi again, NAME','And you\'re NAME?','We lost NAME. So, not great','I met NAME on a roof. We were both too stubborn to jump','I\'ll mark it for you','I\'ll mark it','I\'ll mark it on your map','Bandits. I\'ll mark it for you','Boil it first','Then somewhere else. Always somewhere else','The trading post, south of Grimfield','Or with us','You\'re one of the good ones, NAME','Stay alive, NAME. That\'s an order','So where are you from, NAME?','That\'s not what people say about you, NAME','Any time, NAME. Come and find [us|me]','...NAME is right. This is stupid','We were attacked. NAME didn\'t make it','Shooting, then running. We had to leave NAME behind','Lead the way, and say when','[We\'re|I\'m] tired of hiding from them. Want to help [us|me] clear it?','Yes! Could you take [us|me] to','Really? [We\'re|I\'m] heading for','I\'ll find you something from my bag','That was a fence. Was.',
  'They were jumpy','They were very interested in our bags','They were not nice','They were nice. Almost too nice'])T(s);
T('And you\'re NAME?','talk','And you are?');T('We lost NAME. So, not great','talk','We lost someone. So, not great');T('I met NAME on a roof. We were both too stubborn to jump','talk','We met on a roof. We were both too stubborn to jump');T('...NAME is right. This is stupid','talk','That\'s right. This is stupid');T('We were attacked. NAME didn\'t make it','talk','We were attacked. Not all of us made it');T('Shooting, then running. We had to leave NAME behind','talk','Shooting, then running. We had to leave one of us behind');T('Or with us','talk','Or with us:');
T('NAME would give you the last can. I have to stop it happening','talk','That one would give you the last can. I have to stop it happening');T('NAME complains all day and then carries everyone\'s bags','talk','Complains all day, and then carries everyone\'s bags');T('NAME wakes up if a leaf falls. Best guard we\'ve got','talk','Wakes up if a leaf falls. Best guard we\'ve got');T('NAME never shuts up. Some days that\'s what keeps me going','talk','Never shuts up. Some days that\'s what keeps me going');T('NAME said eleven words last week. I counted','talk','Said eleven words last week. I counted');T('NAME has seen worse than this. Won\'t say what','talk','That one has seen worse than this. Won\'t say what');
T('We heard of someone called NAME who shoots people. Funny, same name','talk','We heard of someone who shoots people. Funny, same name as you');T('Some. They talk about a NAME who helps people. Is that you?','talk','Some. They talk about someone who helps people. Is that you?');T('A group with someone called NAME','talk','Another group, not long ago');
T('No, NAME!','shout','No! No!');T('NAME! Damn it','shout','No! Damn it!');T('NAME is down!','shout','One of us is down!');
for(const n of WN){T('I\'m '+n);T('That\'s '+n);T('and '+n)}
for(const[j,l]of JOB)T('I was '+j);
for(const n of NEED){T('[We|I] could use '+n,'talk',mm('[We|I] could use '+n));T('You don\'t have '+n+', do you?','talk',mm('You don\'t have '+n+', do you?'));T(n,'talk',mm(n))}
for(const p of PAY){T('I\'d give you '+p+' for it','talk',mm('I\'d give you '+p+' for it'));T('I\'d give '+p,'talk',mm('I\'d give '+p));T('for '+p,'talk',mm('for '+p))}
for(const d of DIR)for(const s of['There\'s a group to the # that shoots first','There are people to the # I wouldn\'t turn my back on','There\'s a hand pump to the #','There\'s a bandit camp to the #','To the #','To the # somewhere','It\'s to the #','Out in the middle of nothing. Grimfield is to the #'])T(s.replace('#',d));
for(let n=50;n<=900;n+=50)for(const a of['about ',''])T(a+n+' metres');
for(const p of PL){T(p,'talk',p.replace('St.','Saint'));T('This is '+p,'talk','This is '+p.replace('St.','Saint'));T('Heading for '+p,'talk','Heading for '+p.replace('St.','Saint'))}
for(const c of arr('outposts','CAMPS'))T('The '+c.n.toLowerCase());
for(let n=2;n<8;n++)T('Not for '+n+' days, if it keeps to its habit');for(const n of[3,4,5])T('There\'s '+n+' of us');
for(const w of WANT){T('Maybe. What would [we|I] get for '+w+'?');T('Give [us|me] something, and you get '+w)}
for(const s of arr('talk','HOB'))T(s[0].toUpperCase()+s.slice(1)+'. Don\'t laugh');
for(const g of src('talk').match(/const GOODS=\[.*\];/)[0].matchAll(/\/i?,'((?:\\.|[^'])*)','((?:\\.|[^'])*)'/g))for(const s of[g[1],g[2]]){const t=s.replace(/\\'/g,"'");T(t[0].toUpperCase()+t.slice(1))}
const OX=src('ox').match(/return'The Ox\. Sleeps '[^\n]*?one\(\[(.*?)\]\)/)[1];for(const m of OX.matchAll(/'((?:\\.|[^'])*)'/g))T(m[1].replace(/\\'/g,"'"));
for(const d of DIR)T('The Ox. Sleeps '+d+' of here');for(const s of['Not far at all','A long walk','Not any more. Somebody put him down. Respect'])T(s);
for(const m of src('dog').match(/WS,\{dog:\[[^\]]*\]/g))for(const q of m.matchAll(/'((?:\\.|[^'])*)'/g))T(q[1].replace(/\\'/g,"'"));
module.exports={add,out,odd,key,src};
if(require.main===module){if(process.argv[2]==='odd')console.log(odd.join('\n'));else if(process.argv[2]==='list')console.log([...out.values()].map(l=>l.how[0]+' '+l.s+(l.say?'   >> '+l.say:'')).join('\n'));else console.log(JSON.stringify([...out.values()]))}
