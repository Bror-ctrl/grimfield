// ---------- skills: what you do often, you get better at. They belong to this survivor, so to this world, and survive death ----------
// me.xp holds the points, in the order of SKILLS: new ones go last, saves count on the order. Level l needs lvAt(l) points, 10 is the highest.
// Every level helps a little (now), and levels 5 and 10 bring something new (five, ten). Friends and the host know each other's levels from `sk` (bodyPack).
// learn(i,n) gives points, level(i) is mine, skLv(id,i) is anybody's, perk(i,5) says whether I have what that level brings.
const SKI={shoot:0,melee:1,carry:2,aid:3,sneak:4,fix:5,fit:6,wild:7},pct=v=>Math.round(v*100)+'%';
const SKILLS=[
  {n:'Shooting',how:'Grows when you hit what you shoot at.',now:l=>'You spread shots '+pct(l*.045)+' less and reload '+pct(l*.03)+' faster.',five:['Steady feet','walking hardly spoils your aim'],ten:['Sharpshooter','shots to the head do a quarter more damage']},
  {n:'Melee',how:'Grows when you hit and push zombies up close.',now:l=>'You hit '+pct(l*.05)+' harder and tire '+pct(l*.04)+' less.',five:['Heavy hands','whoever you hit is knocked further back'],ten:['Wide swing','every swing can hit one more']},
  {n:'Carrying',how:'Grows when you walk with a full backpack or carry a friend.',now:l=>l>1?'You have '+(l>>1)+' more space'+(l>3?'s':'')+' for your things.':'One more space at every second level.',five:['Strong back','you move faster with a friend on your shoulder'],ten:['Pack mule','two more spaces on top']},
  {n:'First aid',how:'Grows when you bandage yourself and help others.',now:l=>'A bandage heals '+l*4+' more, and you get friends up '+pct(l*.05)+' faster.',five:['Quick hands','you bandage and treat people much faster'],ten:['Life saver','friends you get up have 75 health, not 45']},
  {n:'Sneaking',how:'Grows when you creep past zombies that have not noticed you.',now:l=>'Your steps are heard '+pct(l*.04)+' less far. Crouched, you are seen '+pct(l*.03)+' less far.',five:['Soft steps','you walk a quarter faster while crouched'],ten:['Ghost','the first hit on a zombie that has not noticed you does two and a half times the damage']},
  {n:'Repairs',how:'Grows when you work on cars, board up windows, force locks and make things.',now:l=>'You work on cars, locks and boards '+pct(l*.05)+' faster.',five:['Handy','what you repair gets half as much again'],ten:['Nothing wasted','one time in three you save a piece of material']},
  {n:'Fitness',how:'Grows when you run.',now:l=>'Running tires you '+pct(l*.035)+' less.',five:['Second wind','you get your breath back a third faster'],ten:['Runner','you run a little faster']},
  {n:'Outdoors',how:'Grows when you fish, skin animals, pick berries, chop wood and cook.',now:l=>'Fish bite '+pct(l*.04)+' sooner, and you skin animals '+pct(l*.05)+' faster.',five:['Forager','you often get one more when you pick, fish or skin'],ten:['Iron stomach','raw food and dirty water do you no harm']}];
const SKN=SKILLS.map(s=>s.n),LVMAX=10,XPMAX=3000,lvAt=l=>25*l*(l+1),xpLv=x=>{let l=0;while(l<LVMAX&&x>=lvAt(l+1))l++;return l},level=i=>xpLv(me.xp[i]||0);
const perk=(i,l)=>level(i)>=l,skLv=(id,i)=>id===net.id?level(i):mates.get(id)?.sk?.[i]|0;
const okXp=a=>SKN.map((_,i)=>clampN(a?.[i],0,XPMAX,0)),skPack=()=>SKN.map((_,i)=>level(i).toString(36)).join(''),okSk=s=>typeof s==='string'?SKN.map((_,i)=>clamp(parseInt(s[i],36)||0,0,LVMAX)):null;
const room=()=>me.cap+(level(SKI.carry)>>1)+(perk(SKI.carry,10)?2:0)+wearSum(me.wear,'pk');
// what a background is about is learned a quarter faster
const learnK=i=>BGS[me.bg]?.fast===i?1.25:1;
function learn(i,n){const a=level(i);me.xp[i]=Math.min(XPMAX,(me.xp[i]||0)+n*learnK(i));const b=level(i);if(b<=a)return;const S=SKILLS[i],p=a<5&&b>=5?S.five:a<10&&b>=10?S.ten:null;
  log(S.n+' is now level '+b+(p?'. '+p[0]+': '+p[1]:''));sfx('level');bagDirty=true}
// how far my steps are heard and how far I am seen, for the host's zombies, bandits, survivors and animals. p is one of everyone()
const quietK=p=>1-.04*skLv(p.id,SKI.sneak),dimK=p=>p.cr?1-.03*skLv(p.id,SKI.sneak):1;
const workK=id=>1/(1+.05*skLv(id,SKI.fix)),WORKS=/^(x?bat|x?tyre|hp)$/;         // how long work on a car takes: the same on every PC, so the moves fit
const skillPace=run=>run?(perk(SKI.fit,10)?1.06:1):me.cr&&!me.pr&&!me.aim&&perk(SKI.sneak,5)?1.25:1;
// made or repaired something out of these: sometimes a piece is left over
function saved(keys){if(!perk(SKI.fix,10)||Math.random()>.34)return;const k=keys[Math.random()*keys.length|0];if(!give(k,1))log('You saved '+(k==='wood'||k==='scrap'||k==='cloth'?'some '+k:'a '+ITEMS[k].n))}
const extra1=()=>perk(SKI.wild,5)&&Math.random()<.5;
