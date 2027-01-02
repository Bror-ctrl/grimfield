// ---------- sound: everything is made here from noise and tones, so the game needs no sound files ----------
// sfx(name)            a sound of my own (no direction)
// sfx(name,x,y,z)      a sound out in the world: direction, distance, walls and echo follow from where I am
// Things that can be seen from the game state (footsteps, zombie voices, reloads...) are picked up by sndTick, once a frame.
let ac=null,master,vol=+(save('vol')??.6),noiseBuf,sndOut,echo,voices=[];
function wake(){try{if(!ac){ac=new AudioContext();master=ac.createGain();master.gain.value=vol;
      sndOut=ac.createDynamicsCompressor();sndOut.threshold.value=-14;sndOut.ratio.value=6;sndOut.attack.value=.003;sndOut.release.value=.2;master.connect(sndOut).connect(gainN(.72,ac.destination));
      noiseBuf=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
      echo=ac.createConvolver();const n=ac.sampleRate*1.8|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const e=b.getChannelData(c);let s=0;for(let i=0;i<n;i++){s+=(Math.random()*2-1-s)*.25;e[i]=s*Math.pow(1-i/n,3.5)*(i<ac.sampleRate*.04?0:1)}}echo.buffer=b;const w=ac.createGain();w.gain.value=.5;echo.connect(w).connect(master)}
    if(ac.state==='suspended')ac.resume().catch(()=>{})}catch{}}
const ready4=()=>ac&&ac.state==='running';
const gainN=(v,to)=>{const g=ac.createGain();g.gain.value=v;if(to)g.connect(to);return g},filtN=(type,f,q,to)=>{const n=ac.createBiquadFilter();n.type=type;n.frequency.value=f;if(q)n.Q.value=q;if(to)n.connect(to);return n};
function env(g,t,v,a,dur){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+Math.max(a+.01,dur))}
// filtered noise: clicks, bangs, rustle, splinters
function nz(out,t,v,dur,f,o={}){const s=ac.createBufferSource(),g=ac.createGain(),fl=filtN(o.type||'bandpass',f,o.q??.8);s.buffer=noiseBuf;s.playbackRate.value=o.rate||1;if(o.to){fl.frequency.setValueAtTime(f,t);fl.frequency.exponentialRampToValueAtTime(o.to,t+dur)}env(g,t,v,o.a??.002,dur);s.connect(fl).connect(g).connect(out);s.start(t,Math.random()*1.5,dur+.05)}
// one oscillator that slides from f to o.to
function os(out,t,v,dur,f,o={}){const s=ac.createOscillator(),g=ac.createGain();s.type=o.type||'sine';s.frequency.setValueAtTime(f,t);if(o.to)s.frequency.exponentialRampToValueAtTime(o.to,t+dur);env(g,t,v,o.a??.003,dur);let n=s;if(o.lp)n=n.connect(filtN('lowpass',o.lp));n.connect(g).connect(out);s.start(t);s.stop(t+dur+.05)}
// a throat: a buzzing tone through two mouth resonances. rough makes it gargle
function throat(out,t,v,dur,f,o={}){const s=ac.createOscillator(),g=gainN(0),am=gainN(1),sum=gainN(1);s.type='sawtooth';s.frequency.setValueAtTime(f,t);s.frequency.linearRampToValueAtTime(f*(o.bend??1.15),t+dur*.35);s.frequency.linearRampToValueAtTime(o.to||f*.72,t+dur);
  const n=ac.createBufferSource(),ng=gainN(o.breath??.5);n.buffer=noiseBuf;n.connect(ng);
  for(const[F,k,q]of[[o.F1||560,1,5],[o.F2||1050,.6,7],[o.F3||2500,.18,8]]){const b=filtN('bandpass',F,q),a=gainN(k*3,sum);b.frequency.setValueAtTime(F,t);b.frequency.linearRampToValueAtTime(F*(o.move??.78),t+dur);s.connect(b);ng.connect(b);b.connect(a)}
  const l=ac.createOscillator(),lg=gainN(o.rough??.35);l.type='square';l.frequency.value=o.rate||rand(22,34);l.connect(lg).connect(am.gain);env(g,t,v,o.a??dur*.2,dur);sum.connect(am).connect(g).connect(out);
  s.start(t);l.start(t);n.start(t,Math.random());for(const x of[s,l,n])x.stop(t+dur+.05)}

// ---------- where a sound comes from ----------
const earYaw=()=>me.yaw;
const far=(x,z)=>1/(1+Math.hypot(x-me.x,z-me.z)*.09);
const indoors=(x,z)=>!!roofAt(x,z,Math.hypot(x-me.x,z-me.z)<1?me.y:0);
// an input node for a sound at x,y,z, or null when it is too far away to hear. ref: full strength up to here, max: silent beyond
function voice(x,y,z,o={}){if(!ready4())return null;const t=ac.currentTime,len=o.len||1;voices=voices.filter(e=>e>t);if(voices.length>(x===undefined?64:40))return null;
  const v=o.v??1;if(x===undefined){voices.push(t+len);const g=gainN(v,master);if(o.echo)g.connect(gainN(o.echo,echo));return{out:g,t}}
  const dx=x-me.x,dz=z-me.z,dy=(y??me.y+1)-me.y-1.5,d=Math.hypot(dx,dz,dy),ref=o.ref||4,max=o.max||60;if(d>max)return null;
  const s=Math.sin(earYaw()),c=Math.cos(earYaw()),h=Math.hypot(dx,dz)||1,side=(-dx*c+dz*s)/h,front=(dx*s+dz*c)/h;
  let g=ref/(ref+(d-ref>0?(d-ref)*(o.roll??1):0))*Math.min(1,(max-d)/(max*.25)),lp=19000/(1+d*(o.air??.03));
  if(front<0)lp*=1+front*.55;                                  // behind me: duller
  if(d>3&&d<70&&ray(me.x,me.y+1.5,me.z,dx/d,dy/d,dz/d,d-.6,false)<d-.9){g*=.6;lp=Math.min(lp,o.wall||900)}   // a wall in between
  if(g*v<.004)return null;voices.push(t+len);
  const pan=ac.createStereoPanner();pan.pan.value=clamp(side*.85*Math.min(1,h/2),-1,1);pan.connect(master);
  const f=filtN('lowpass',Math.max(250,lp),0,pan),inp=gainN(g*v,f);
  if(o.echo)inp.connect(gainN(o.echo*Math.min(2,.4+d/40)*(indoors(me.x,me.z)?.4:1),echo));
  return{out:inp,t:t+(o.slow?d/340:0),d}}

// ---------- the sounds ----------
const click=(q,t,v=.3,f=2800)=>{nz(q,t,v,.025,f,{q:3});os(q,t,v*.4,.02,f*.6,{type:'square',lp:3000})};
const crackle=(q,t,v,n,f,len)=>{for(let i=0;i<n;i++)nz(q,t+Math.random()*len,v*rand(.3,1),rand(.008,.03),f*rand(.5,1.6),{q:2})};
const bang=(q,t,v,body,crack,tail)=>{nz(q,t,v,.05,crack,{type:'highpass',q:.5,a:.001});nz(q,t,v*.9,tail,body*6,{type:'lowpass',to:body*.6,a:.001});os(q,t,v*.9,.16,body*.55,{to:body*.14,type:'triangle'})};
// name: [options for voice(), builder(out,t,extra)]
const SFX={
  // guns
  pistol:[{ref:10,max:230,echo:.55,len:.5,slow:1,air:.02},(q,t)=>{bang(q,t,.75,330,2500,.17);click(q,t+.055,.12,3400)}],
  shotgun:[{ref:14,max:270,echo:.8,len:1.1,slow:1,air:.02},(q,t)=>{bang(q,t,1.1,190,1200,.42);nz(q,t,.5,.12,700,{type:'lowpass'});click(q,t+.36,.22,1400);nz(q,t+.38,.15,.08,900);click(q,t+.52,.26,1900)}],
  rifle:[{ref:13,max:270,echo:.65,len:.6,slow:1,air:.018},(q,t)=>{bang(q,t,.85,290,3200,.22);nz(q,t,.3,.07,1600,{q:1.5})}],
  smg:[{ref:9,max:210,echo:.4,len:.35,slow:1,air:.022},(q,t)=>{bang(q,t,.55,390,2900,.1)}],
  hunt:[{ref:18,max:330,echo:1,len:2,slow:1,air:.015},(q,t)=>{bang(q,t,1.15,220,3600,.55);nz(q,t+.01,.35,.5,800,{type:'lowpass',to:200});click(q,t+.55,.22,2000);nz(q,t+.62,.12,.1,1200);click(q,t+.82,.28,1500)}],
  quiet:[{ref:3,max:38,echo:.1,len:.25},(q,t)=>{nz(q,t,.45,.09,1700,{to:500,q:1});os(q,t,.2,.08,170,{to:60});click(q,t+.04,.1,3600)}],
  bow:[{ref:3,max:30,len:.4},(q,t)=>{os(q,t,.35,.16,190,{to:95,type:'triangle'});nz(q,t,.2,.05,2200);nz(q,t+.03,.16,.22,1500,{to:3800,q:2,a:.05})}],
  // handling
  dry:[{len:.1},(q,t)=>click(q,t,.28,2300)],
  magout:[{ref:2,max:18,len:.3},(q,t)=>{click(q,t,.26,2100);nz(q,t+.05,.18,.12,900,{to:500,q:1.5})}],
  magin:[{ref:2,max:18,len:.3},(q,t)=>{nz(q,t,.14,.07,1100);click(q,t+.07,.34,1700);click(q,t+.19,.3,2600)}],
  roundin:[{ref:1.5,max:10,len:.15},(q,t)=>{nz(q,t,.07,.03,1500);click(q,t+.02,.16,2400)}],
  shellin:[{ref:2,max:18,len:.2},(q,t)=>{nz(q,t,.12,.05,800);click(q,t+.05,.25,1500)}],
  nock:[{ref:1.5,max:12,len:.5},(q,t)=>{nz(q,t,.1,.1,1800);os(q,t+.2,.1,.35,90,{to:130,type:'sawtooth',lp:500,a:.15})}],
  swap:[{len:.25},(q,t)=>{nz(q,t,.12,.13,1200,{to:2600,a:.04});click(q,t+.12,.14,2000)}],
  torch:[{len:.1},(q,t)=>click(q,t,.2,3200)],
  // hand weapons and what they hit
  swing:[{ref:2,max:20,len:.35},(q,t,k=1)=>nz(q,t+.06,.22,.2,500*k,{to:1700*k,q:1.8,a:.09})],
  cut:[{ref:3,max:30,len:.3},(q,t)=>{nz(q,t,.5,.13,900,{type:'lowpass',to:250});os(q,t,.4,.1,150,{to:60});nz(q,t,.25,.07,2400,{q:1.5});crackle(q,t+.01,.16,4,900,.08)}],
  thud:[{ref:3,max:30,len:.3},(q,t)=>{os(q,t,.65,.16,130,{to:45});nz(q,t,.45,.1,600,{type:'lowpass'});crackle(q,t,.3,3,1500,.04)}],
  flesh:[{ref:4,max:60,len:.25},(q,t)=>{nz(q,t,.45,.1,1100,{type:'lowpass',to:250});os(q,t,.25,.08,120,{to:55})}],
  head:[{ref:5,max:60,len:.3},(q,t)=>{crackle(q,t,.5,5,1800,.04);nz(q,t,.4,.14,900,{type:'lowpass',to:200});os(q,t,.3,.09,180,{to:60})}],
  mark:[{len:.1},(q,t,head)=>os(q,t,.07,.05,head?1800:1100,{to:head?1400:800})],
  chop:[{ref:4,max:60,echo:.25,len:.4},(q,t)=>{os(q,t,.5,.1,210,{to:90,type:'triangle'});nz(q,t,.45,.07,1400);crackle(q,t+.02,.2,4,2200,.12)}],
  // doors, boards, building
  dooropen:[{ref:3,max:45,len:1},(q,t)=>{click(q,t,.3,1300);os(q,t+.08,.12,.55,rand(180,240),{to:rand(420,520),type:'sawtooth',lp:1500,a:.15});nz(q,t+.08,.08,.55,700,{q:6,to:1300,a:.15})}],
  doorshut:[{ref:3,max:55,len:.8},(q,t)=>{os(q,t,.08,.25,rand(380,460),{to:230,type:'sawtooth',lp:1300,a:.08});os(q,t+.24,.6,.16,110,{to:55});nz(q,t+.24,.4,.12,500,{type:'lowpass'});click(q,t+.25,.3,1500)}],
  bash:[{ref:6,max:80,echo:.3,len:.4},(q,t)=>{os(q,t,.8,.2,120,{to:50});nz(q,t,.55,.14,450,{type:'lowpass'});crackle(q,t,.25,4,1600,.06)}],
  broke:[{ref:8,max:100,echo:.4,len:1},(q,t)=>{os(q,t,.8,.25,110,{to:40});nz(q,t,.5,.3,1200,{to:300});crackle(q,t,.5,22,2000,.45)}],
  hammer:[{ref:5,max:70,echo:.35,len:.7},(q,t)=>{for(let i=0;i<3;i++){const a=t+i*.19;os(q,a,.35,.07,320,{to:180,type:'triangle'});nz(q,a,.35,.04,1900,{q:2});os(q,a,.06,.09,2700)}}],
  craft:[{len:.6},(q,t)=>{for(let i=0;i<3;i++){const a=t+i*.15;nz(q,a,.3,.05,rand(900,2200),{q:2});os(q,a,.15,.06,rand(200,340),{type:'triangle'})}}],
  place:[{len:.5},(q,t)=>{os(q,t,.4,.14,140,{to:60});nz(q,t,.25,.2,700,{type:'lowpass'});crackle(q,t+.03,.2,6,1500,.18)}],
  // things in the hand and the backpack
  bagopen:[{len:.4},(q,t)=>{nz(q,t,.14,.24,700,{to:2600,q:1,a:.08});crackle(q,t+.02,.06,9,3000,.2)}],
  bagshut:[{len:.4},(q,t)=>{nz(q,t,.13,.2,2200,{to:600,q:1,a:.05});crackle(q,t,.06,6,2600,.14);click(q,t+.17,.1,1600)}],
  pickup:[{len:.25},(q,t)=>{nz(q,t,.18,.1,1500,{a:.02});os(q,t+.03,.08,.09,420,{to:640,type:'triangle'})}],
  drop:[{len:.25},(q,t)=>{os(q,t,.25,.09,150,{to:75});nz(q,t,.15,.09,600,{type:'lowpass'})}],
  wear:[{len:.4},(q,t)=>{nz(q,t,.2,.3,900,{to:2000,q:.7,a:.1});crackle(q,t+.05,.05,6,2400,.2)}],
  search:[{len:1},(q,t)=>{for(let i=0;i<4;i++)nz(q,t+i*.21+Math.random()*.08,.11,.13,rand(800,2600),{a:.03});crackle(q,t,.07,8,3200,.85)}],
  eat:[{len:.8},(q,t)=>{for(let i=0;i<3;i++){nz(q,t+i*.2,.2,.08,1300,{a:.01});crackle(q,t+i*.2,.1,4,2200,.09)}}],
  drink:[{len:.8},(q,t)=>{for(let i=0;i<3;i++)os(q,t+i*.21,.16,.11,260,{to:520,a:.03})}],
  water:[{ref:3,max:30,len:.9},(q,t)=>{nz(q,t,.2,.7,900,{to:1800,q:1.2,a:.1});for(let i=0;i<7;i++)os(q,t+i*.09,.07,.07,rand(300,600),{to:rand(600,900)})}],
  bandage:[{ref:2,max:15,len:.8},(q,t)=>{nz(q,t,.17,.35,3500,{to:1400,q:1.5,a:.06});nz(q,t+.4,.12,.2,1200,{a:.06})}],
  cough:[{ref:3,max:35,len:.7},(q,t)=>{for(const a of[0,.26]){nz(q,t+a,.35,.14,800,{to:350,q:1});throat(q,t+a,.2,.14,rand(120,160),{F1:620,rough:.5,a:.01})}}],
  level:[{len:.6},(q,t)=>{os(q,t,.12,.2,523,{type:'triangle'});os(q,t+.11,.12,.35,784,{type:'triangle'})}],
  ui:[{len:.08},(q,t)=>os(q,t,.06,.035,900,{to:700,type:'triangle'})],
  jobdone:[{len:1},(q,t)=>[440,554,659,880].forEach((f,i)=>os(q,t+i*.13,.12,i===3?.6:.28,f,{type:'triangle'}))],
  radio:[{len:.8},(q,t)=>{nz(q,t,.12,.5,1800,{q:1.5,a:.02});os(q,t+.06,.05,.12,1200);os(q,t+.28,.05,.1,900)}],
  // body
  hurt:[{len:.5},(q,t)=>{os(q,t,.5,.14,110,{to:50});nz(q,t,.3,.1,500,{type:'lowpass'});throat(q,t+.02,.28,.28,rand(130,155),{F1:700,F2:1150,rough:.12,breath:.3,a:.02,to:95})}],
  bone:[{len:.5},(q,t)=>{crackle(q,t,.8,6,1600,.05);os(q,t,.4,.2,200,{to:60})}],
  downed:[{len:1.4},(q,t)=>{os(q,t,.5,.3,90,{to:35});throat(q,t,.3,.9,120,{to:70,rough:.15,breath:1,F1:600})}],
  beat:[{len:.6},(q,t,v=1)=>{os(q,t,.35*v,.13,62,{to:38,a:.01});os(q,t+.19,.25*v,.12,52,{to:34,a:.01})}],
  breath:[{len:.8},(q,t,out)=>nz(q,t,.07,out?.55:.4,out?900:1500,{q:1.6,a:.18})],
  jump:[{ref:2,max:18,len:.3},(q,t)=>{nz(q,t,.12,.12,900,{a:.02});os(q,t,.06,.08,140,{to:100})}],
  land:[{ref:3,max:30,len:.3},(q,t,v=1)=>{os(q,t,.35*v,.13,100,{to:45});nz(q,t,.25*v,.12,700,{type:'lowpass'})}],
  // footsteps
  stepgrass:[{ref:3,max:32,len:.2},(q,t,v=1)=>{nz(q,t,.2*v,.09,rand(2600,3800),{q:.7,a:.012});nz(q,t,.24*v,.07,rand(220,320),{type:'lowpass'})}],
  stepdirt:[{ref:3,max:34,len:.2},(q,t,v=1)=>{nz(q,t,.3*v,.07,rand(700,1000),{q:.8});crackle(q,t,.1*v,3,2200,.05)}],
  stephard:[{ref:3,max:40,echo:.08,len:.2},(q,t,v=1)=>{nz(q,t,.26*v,.045,rand(1500,2100),{q:1.2});os(q,t,.2*v,.06,rand(110,140),{to:60})}],
  ladder:[{ref:3,max:35,len:.35},(q,t)=>{os(q,t,.12,.22,rand(330,390),{to:290,type:'triangle'});os(q,t,.06,.16,rand(900,1100),{type:'triangle'});click(q,t,.16,1900)}],
  stepwood:[{ref:3,max:35,len:.25},(q,t,v=1)=>{os(q,t,.33*v,.11,rand(140,180),{to:85,type:'triangle'});nz(q,t,.14*v,.05,rand(800,1100),{q:2});if(Math.random()<.1)os(q,t+.04,.025*v,.18,rand(420,600),{to:rand(300,700),type:'sawtooth',lp:1200,a:.06})}],
  stepwet:[{ref:3,max:34,len:.25},(q,t,v=1)=>{nz(q,t,.2*v,.11,rand(1800,2600),{to:900,q:1.2,a:.008});nz(q,t,.2*v,.07,300,{type:'lowpass'})}],
  shuffle:[{ref:2.5,max:24,len:.3},(q,t,v=1)=>nz(q,t,.17*v,.2,rand(500,900),{to:rand(1000,1700),q:1,a:.08})],
  // zombies. voices are told apart by pitch and mouth shape
  groan:[{ref:5,max:55,echo:.2,len:1.6},(q,t,k=1)=>throat(q,t,.34,rand(.8,1.5),rand(75,105)*k,{F1:rand(420,640),F2:rand(850,1200)})],
  snarl:[{ref:6,max:60,echo:.2,len:.9},(q,t,k=1)=>throat(q,t,.42,rand(.35,.7),rand(150,200)*k,{F1:750,F2:1400,rough:.7,rate:rand(38,55),breath:1,a:.05,bend:1.4})],
  roar:[{ref:9,max:90,echo:.4,len:1.6},(q,t)=>{throat(q,t,.6,1.3,rand(52,66),{F1:330,F2:720,rough:.55,rate:24,a:.18});os(q,t,.25,1,70,{to:45,a:.2})}],
  gurgle:[{ref:4,max:45,len:1.2},(q,t)=>{throat(q,t,.32,rand(.6,1),rand(80,110),{F1:380,F2:800,rough:.9,rate:rand(9,15),breath:.9});for(let i=0;i<6;i++)os(q,t+rand(0,.6),.06,.06,rand(180,320),{to:rand(400,600)})}],
  muffled:[{ref:5,max:55,len:1.4},(q,t)=>throat(q,t,.4,rand(.7,1.2),rand(70,90),{F1:300,F2:560,F3:900,breath:1.2,rough:.25})],
  scream:[{ref:16,max:200,echo:.7,len:2,slow:1,air:.012},(q,t)=>{throat(q,t,.75,1.7,620,{F1:1300,F2:2600,F3:3800,bend:1.9,to:560,rough:.55,rate:41,breath:1.4,move:1.1,a:.12});os(q,t+.05,.12,1.6,1350,{to:900,type:'sawtooth',lp:3500,a:.2})}],
  lunge:[{ref:5,max:45,len:.6},(q,t,k=1)=>throat(q,t,.5,.38,rand(120,160)*k,{F1:800,F2:1300,rough:.5,breath:.9,a:.03,bend:1.35})],
  die:[{ref:5,max:55,echo:.15,len:1.4},(q,t,k=1)=>{throat(q,t,.38,rand(.6,1),rand(100,130)*k,{to:45*k,F1:560,rough:.65,rate:rand(12,20),breath:1,a:.03,move:.55});os(q,t+.55,.4,.18,95,{to:38});nz(q,t+.55,.28,.16,500,{type:'lowpass'})}],
  howl:[{len:5,echo:.9,ref:1},(q,t)=>{for(let i=0;i<4;i++)throat(q,t+i*.6+rand(0,.2),.2,rand(2,2.6),rand(140,230),{F1:rand(450,600),F2:rand(850,1000),bend:1.6,to:110,rough:.15,a:.7,breath:.2})}],
  // cars
  cardoor:[{ref:4,max:50,len:.6},(q,t)=>{click(q,t,.28,1700);os(q,t+.16,.55,.14,105,{to:60});nz(q,t+.16,.3,.1,900,{type:'lowpass'});os(q,t+.17,.06,.18,760,{type:'triangle'})}],
  starter:[{ref:6,max:70,len:1.1},(q,t)=>{for(let i=0;i<5;i++){os(q,t+i*.12,.3,.11,52+i*3,{to:74+i*4,type:'sawtooth',lp:650,a:.04});nz(q,t+i*.12,.1,.09,1300,{q:2})}nz(q,t+.6,.25,.4,300,{type:'lowpass',a:.05})}],
  horn:[{ref:12,max:180,echo:.35,len:.7},(q,t,big)=>{for(const f of big?[185,233]:[370,466])for(const[type,v]of[['square',.17],['sawtooth',.1]])os(q,t,v,.5,f,{type,lp:2000,a:.02})}],
  crash:[{ref:10,max:130,echo:.5,len:1},(q,t,k=1)=>{os(q,t,.8*k,.3,95,{to:35});nz(q,t,.7*k,.22,800,{type:'lowpass',to:150});for(const f of[430,917,1370,2210])os(q,t,.07*k,rand(.2,.5),f*rand(.9,1.1),{type:'square',lp:4000});if(k>.45)crackle(q,t+.03,.35,26,4500,.5)}],
  bump:[{ref:6,max:60,len:.4},(q,t)=>{os(q,t,.7,.22,90,{to:40});nz(q,t,.45,.13,600,{type:'lowpass'});os(q,t,.07,.16,320,{type:'square',lp:900})}],
  pour:[{ref:3,max:25,len:1.2},(q,t)=>{nz(q,t,.18,1,600,{to:1500,q:3,a:.15});for(let i=0;i<8;i++)os(q,t+i*.12,.08,.09,rand(180,300),{to:rand(380,500),a:.03})}],
  gaspump:[{ref:3,max:22,len:1.1},(q,t)=>{os(q,t,.05,1,58,{type:'sawtooth',lp:240,a:.12});for(let i=0;i<9;i++)click(q,t+i*.11,.03,1500)}],
  gasclick:[{ref:3,max:25,len:.3},(q,t)=>{click(q,t,.4,1300);os(q,t,.15,.05,240,{to:120})}],
  wrench:[{ref:4,max:40,len:.6},(q,t)=>{for(let i=0;i<4;i++)click(q,t+i*.09,.18,2400);os(q,t+.4,.08,.2,2100);click(q,t+.4,.3,1500)}],
  // around the world
  crackle:[{ref:3,max:26,len:.1},(q,t)=>nz(q,t,rand(.08,.28),rand(.01,.04),rand(900,3800),{q:1.5})],
  thump:[{ref:8,max:150,echo:.6,len:1,slow:1},(q,t)=>{os(q,t,1,.5,80,{to:30});nz(q,t,.5,.4,400,{type:'lowpass',to:90});crackle(q,t+.05,.25,8,1200,.3)}],
  powerdown:[{len:2.4,echo:.5},(q,t)=>{os(q,t,.35,2,120,{to:30,type:'sawtooth',lp:600});nz(q,t,.3,.25,500,{type:'lowpass'});click(q,t,.4,900)}],
  spike:[{ref:4,max:35,len:.3},(q,t)=>{nz(q,t,.4,.09,700);crackle(q,t,.35,5,1700,.07)}],
  bird:[{ref:14,max:90,echo:.35,len:1},(q,t)=>{const f=rand(2300,4200),n=2+Math.random()*4|0,up=Math.random()<.5;for(let i=0;i<n;i++)os(q,t+i*rand(.09,.15),.09,rand(.05,.11),f*rand(.9,1.1),{to:f*(up?1.35:.72),a:.012})}],
  crow:[{ref:20,max:150,echo:.6,len:1.2},(q,t)=>{for(let i=0;i<2+(Math.random()*2|0);i++)throat(q,t+i*.34,.22,.24,rand(480,560),{F1:1200,F2:1900,rough:.5,rate:60,a:.02,bend:1.05,to:420,breath:.6})}],
  cricket:[{ref:8,max:40,len:1},(q,t)=>{const f=rand(4100,5000);for(let i=0;i<3;i++)for(let j=0;j<4;j++)os(q,t+i*.28+j*.028,.035,.022,f)}],
  owl:[{ref:20,max:120,echo:.8,len:1.8},(q,t)=>{for(const[a,d]of[[0,.25],[.42,.18],[.66,.55]])os(q,t+a,.13,d,rand(380,400),{to:340,a:.06})}],
  drip:[{ref:2,max:12,len:.2},(q,t)=>os(q,t,.08,.05,rand(900,1800),{to:rand(1800,2800)})],
  thunder:[{len:5,echo:.7},(q,t)=>{nz(q,t,rand(.25,.5),rand(3,4.5),rand(220,420),{type:'lowpass',to:60,a:rand(.05,.6),rate:.5});crackle(q,t,.12,10,600,1.2)}]};
function sfx(name,x,y,z,o={}){const S=SFX[name];if(!S)return;const k=voice(x,y,z,o.v===undefined&&o.max===undefined?S[0]:{...S[0],...o});if(k)S[1](k.out,k.t,o.e)}
const later=(s,f)=>setTimeout(f,s*1000);
// a shot: m is the friend who fired, or nothing for my own
function gunSound(w,m,quiet){const W=WEP[w],name=!W.snd?'bow':quiet?'quiet':['','pistol','shotgun','rifle','','','','smg','hunt','hunt'][w]||'pistol';m?sfx(name,m.x,m.y+1.4,m.z):sfx(name)}

// ---------- sounds that go on and on: each has a source, a volume and a place ----------
const loops=new Map();
function loop(key,make){let L=loops.get(key);if(!L){if(!ready4())return null;const pan=ac.createStereoPanner();pan.connect(master);const f=filtN('lowpass',18000,0,pan),g=gainN(0,f);L={g,f,pan,p:{},stop:[]};make(L,g);loops.set(key,L)}L.used=performance.now();return L}
const src=(L,to,type,f)=>{let s;if(type==='noise'){s=ac.createBufferSource();s.buffer=noiseBuf;s.loop=true;s.start(0,Math.random()*2)}else{s=ac.createOscillator();s.type=type;s.frequency.value=f;s.start()}s.connect(to);L.stop.push(s);return s};
const glide=(p,v,k=.1)=>p.setTargetAtTime(v,ac.currentTime,k);
// set a loop's loudness and, if it is somewhere, its direction and distance
function put(L,v,x,z,ref=5,max=80,lp=18000){let g=v,f=lp,pan=0;if(x!==undefined){const dx=x-me.x,dz=z-me.z,h=Math.hypot(dx,dz),s=Math.sin(earYaw()),c=Math.cos(earYaw());g*=ref/(ref+Math.max(0,h-ref))*clamp((max-h)/(max*.25),0,1);pan=h<1.5?0:clamp((-dx*c+dz*s)/h*.8,-1,1);f=Math.min(lp,19000/(1+h*.04)*((dx*s+dz*c)<0&&h>2?.6:1))}
  glide(L.g.gain,g);glide(L.f.frequency,f);glide(L.pan.pan,pan,.05)}
function dropLoops(now){for(const[k,L]of loops)if(now-L.used>300){glide(L.g.gain,0,.08);if(now-L.used>900){for(const s of L.stop)s.stop();L.pan.disconnect();loops.delete(k)}}}

// engines: a loop of single firings, made once, played faster as the revs rise. One slow and one fast take, faded into each other
const engBuf={};
function firings(hz){if(engBuf[hz])return engBuf[hz];const sr=ac.sampleRate,N=sr*2,b=ac.createBuffer(1,N,sr),d=b.getChannelData(0),n=hz*2,len=sr/hz*2.2|0;
  for(let i=0;i<n;i++){const at=i*sr/hz+rand(-.012,.012)*sr/hz|0,a=[1,.8,.92,.72][i%4]*rand(.88,1.1),f=rand(.96,1.04);let low=0;
    for(let j=0;j<len;j++){const t=j/sr,e=Math.exp(-t*hz*2.6);low+=(Math.random()*2-1-low)*.2;d[((at+j)%N+N)%N]+=a*e*(Math.sin(6.283*62*f*t)+.6*Math.sin(6.283*131*f*t)+.3*Math.sin(6.283*347*f*t)+low*1.7*Math.exp(-t*hz*4))}}
  let pk=0;for(const v of d)pk=Math.max(pk,Math.abs(v));for(let i=0;i<N;i++)d[i]=Math.tanh(d[i]/pk*2.2)*.8;return engBuf[hz]=b}
const playLoop=(L,b,to)=>{const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.connect(to);s.start(0,Math.random()*b.duration);L.stop.push(s);return s};
// the two nearest cars that run (cars.js calls this every step)
function engine(dt){if(!ready4())return;const L=cars.filter(c=>c.on).map(c=>[Math.hypot(c.x-me.x,c.z-me.z),c]).filter(a=>a[0]<110).sort((a,b)=>a[0]-b[0]).slice(0,2);
  for(const[,c]of L){const e=loop('eng'+c.i,(e,g)=>{e.lp=filtN('lowpass',900,1,g);e.gl=gainN(1,e.lp);e.gh=gainN(0,e.lp);e.lo=playLoop(e,firings(30),e.gl);e.hi=playLoop(e,firings(80),e.gh);
        e.road=gainN(0,g);const r=filtN('lowpass',900,0,e.road);src(e,r,'noise');e.sq=gainN(0,g);if(REC.skid)playLoop(e,REC.skid[0],e.sq);else src(e,filtN('bandpass',1150,6,e.sq),'noise')});if(!e)continue;
    const v=Math.hypot(c.vx,c.vz),T=c.K.half>2.5,g=v/(T?5:6.5),gear=Math.min(3,g|0),rev=.22+.78*clamp(g-gear,0,1)*(gear?.75:1)+(gear?.18:0),f=(T?22:28)*(1+(rev-.22)*4.2),x=clamp((f-45)/40,0,1);
    glide(e.lo.playbackRate,f/30,.07);glide(e.hi.playbackRate,f/80,.07);glide(e.gl.gain,Math.cos(x*1.571),.07);glide(e.gh.gain,Math.sin(x*1.571),.07);glide(e.lp.frequency,500+rev*2600,.08);
    const road=tyreGrip(c.x,c.z);glide(e.road.gain,Math.min(.5,v*(road?.012:.022)));glide(e.sq.gain,(c.slip||0)>2.2&&v>4&&road?.7:0,.05);
    const mine=c.i===me.car;put(e,mine?.34+rev*.18:.45+rev*.2,mine?undefined:c.x,c.z,7,110)}}

// rain on the ground, or drumming on the roof (body.js calls this every frame)
function rainSound(v,inside){if(v<.02)return;const L=loop('rain',(L,g)=>{L.a=filtN('lowpass',3200,0,g);src(L,L.a,'noise');L.hi=gainN(.35,g);const h=filtN('highpass',4500,0,L.hi);src(L,h,'noise')});if(!L)return;glide(L.a.frequency,inside?550:3200,.3);glide(L.hi.gain,inside?0:.3,.3);put(L,v*(inside?.2:.11)*(REC.drizzle?.35:1))}
function genSound(x,z){if(REC.gen)return recLoop('gen','gen',.35,x,z,4,55);const L=loop('gen',(L,g)=>{const lp=filtN('lowpass',420,2,g);L.am=gainN(.6,lp);src(L,L.am,'sawtooth',56);src(L,L.am,'square',29);const lg=gainN(.5);lg.connect(L.am.gain);src(L,lg,'square',11);const n=gainN(.5,g),b=filtN('bandpass',1500,1.5,n);src(L,b,'noise')});if(L)put(L,.38,x,z,4,55)}
function heliSound(x,y,z){if(REC.heli)return recLoop('heli','heli',.6,x,z,40,340);const L=loop('heli',(L,g)=>{L.am=gainN(.55,g);const lp=filtN('lowpass',240,1,L.am);const n=gainN(2.6,lp);src(L,n,'noise');src(L,lp,'sawtooth',46);const lg=gainN(.5);lg.connect(L.am.gain);src(L,lg,'sawtooth',10.5);const w=gainN(.04,g),b=filtN('bandpass',2600,8,w);src(L,b,'noise')});if(L)put(L,.75,x,z,40,340)}
function planeSound(x,z){const L=loop('plane',(L,g)=>{const lp=filtN('lowpass',340,1,g);L.a=src(L,lp,'sawtooth',63);L.b=src(L,lp,'sawtooth',65.5);const n=gainN(.8,g),b=filtN('lowpass',500,0,n);src(L,b,'noise')});if(!L)return;const d=Math.hypot(x-me.x,z-me.z,72);put(L,.3,x,z,90,700);glide(L.a.frequency,d>220?59:64,.6)}

// ---------- once a frame: what can be told from the state of the game ----------
const sm={steps:new Map(),zed:new WeakMap(),mate:new Map(),car:[],ui:null,re:0,cr:0,vy:0,heal:0,st:0,beat:0,breath:0,out:0,amb:2,bird:3,moan:12,thunder:20};
function surface(x,y,z,w){if(loftAt(x,z,y)>height(x,z)+.5)return'stepwood';if(indoors(x,z)&&y-height(x,z)<1.5)return'stepwood';if(typeof lakeD==='function'&&lakeD(x,z)<1.5&&!iceAt(x,z))return deckAt(x,z)?'stepwood':'stepwet';if(SNOW.value>.35)return iceAt(x,z)&&hash(Math.floor(x/2),Math.floor(z/2))<.5?'stepice':'stepsnow';if(iceAt(x,z))return'stepice';
  const road=typeof onRoad==='function'?onRoad(x,z):roadD(x,z)<4.6?2:pathD(x,z)<1.8?1:0;return w>.35?'stepwet':road===2?'stephard':road===1?'stepdirt':'stepgrass'}
// a step sounds when a foot comes down in the stride that is drawn
function stride(id,x,y,z,v,dt,cr,own){const m=own?mine.m:mates.get(id)?.m,n0=sm.steps.get(id),n1=m?Math.floor(m.ph/Math.PI+.02):0;sm.steps.set(id,n1);if(v<.6||n0===undefined||n0===n1)return;
  const k=v>5?1.25:cr?.3:.75,n=surface(x,y,z,rainV);own?sfx(n,undefined,0,0,{v:.55,e:k}):sfx(n,x,y+.1,z,{e:k*1.2})}
const pitchOf=z=>(z.t===1?1.25:z.t===2?.65:1)*(.88+(z.id%7)*.04);
const zVoice=(z,name)=>sfx(name,z.x,z.y+(TYPES[z.t].low?.4:1.6),z.z,{e:pitchOf(z)});
const idleVoice=z=>z.t===2?'roar':z.t===4?'gurgle':z.t===5?'muffled':z.t===1&&z.st===1?'snarl':'groan';
let groanT=0;
function zombieSounds(dt){groanT-=dt;for(const z of zeds.values()){if(TYPES[z.t].gun||z.t===OX)continue;const d=Math.hypot(z.x-me.x,z.z-me.z);let s=sm.zed.get(z);if(!s){s={st:z.st,next:rand(.5,5),d:1};sm.zed.set(z,s)}
    if(z.st!==s.st){if(z.st===3){zVoice(z,'die');s.next=99}else if(z.st===5)zVoice(z,'scream');else if(z.st===2){if(d<40)zVoice(z,'lunge')}else if(z.st===4)sfx('bash',z.x,z.y+1,z.z);else if(s.st===0&&z.st===1&&d<50&&groanT<0){groanT=.5;zVoice(z,z.t===2?'roar':'snarl')}s.st=z.st}
    if(z.st===3||z.st===5)continue;
    if((s.next-=dt)<0){s.next=z.st===1?rand(2,5.5):rand(5,14);if(d<55&&groanT<0){groanT=.25;zVoice(z,idleVoice(z))}}
    if(d<24&&z.v>.25){s.d+=z.v*dt;if(s.d>(z.v>3.5?1.9:1.15)){s.d=0;z.v>3.5?sfx(surface(z.x,z.y,z.z,0),z.x,z.y+.1,z.z,{e:1.1}):sfx('shuffle',z.x,z.y+.1,z.z,{e:z.t===2?1.8:1})}}}}
function reloadSound(w,s,x,y,z){const at=(n,d)=>later(d,()=>x===undefined?sfx(n):sfx(n,x,y,z));
  if(w===6)at('nock',0);else if(w===2)for(let i=0;i<4;i++)at('shellin',.15+i*(s-.5)/4);else{at('magout',0);at('magin',Math.max(.3,s-.45))}}
function mateSounds(dt){for(const m of mates.values()){if(m.st===2)continue;let s=sm.mate.get(m.id);if(!s){s={re:m.re,ml:m.ml,car:m.car,st:m.st};sm.mate.set(m.id,s)}
    if(m.car<0&&!m.st&&!m.bed)stride(m.id,m.x,m.y,m.z,m.v,dt,m.cr,false);
    if(m.re&&!s.re&&!m.reN)reloadSound(m.w,WEP[m.w].re||1,m.x,m.y+1.2,m.z);
    if(m.reN&&s.rn>m.reN||!m.reN&&s.rn===1)sfx('shellin',m.x,m.y+1.2,m.z);if(m.fill&&s.fn>m.fill.n)sfx('roundin',m.x,m.y+1,m.z);s.rn=m.reN;s.fn=m.fill?.n;
    if(m.ml!==s.ml&&WEP[m.w].melee)swingSnd(m.w,m.x,m.y+1.2,m.z);
    if(m.st===1&&s.st===0)sfx('downed',m.x,m.y+.5,m.z,{ref:5,max:50});
    Object.assign(s,{re:m.re,ml:m.ml,st:m.st})}}
function carSounds(){cars.forEach((c,i)=>{const n=c.seats.filter(Boolean).length,s=sm.car[i]||(sm.car[i]={n,on:c.on});
    if(n!==s.n)sfx('cardoor',c.x,c.y+1,c.z,i===me.car?{v:.8}:{});if(c.on&&!s.on)sfx('starter',c.x,c.y+1,c.z);s.n=n;s.on=c.on})}
function selfSounds(dt){
  if(me.car<0&&!me.st&&!me.bed&&!me.safe){const gy=me.lad?me.y:standAt(me.x,me.z,me.y),air=me.y>gy+.08;if(!air&&!me.lad)stride('me',me.x,me.y,me.z,me.v,dt,me.cr,true);if(me.vy>3&&sm.vy<=3)sfx('jump');if(sm.vy<-3&&me.vy===0)sfx('land',undefined,0,0,{e:Math.min(1.6,-sm.vy/6)});sm.vy=me.vy}
  if(me.re>0&&!(sm.re>0)&&!me.reN)reloadSound(me.w,me.re);sm.re=me.re;
  if(me.heal&&!sm.heal)sfx('bandage');sm.heal=me.heal;
  if(!me.cr!==!sm.cr)sfx('wear',undefined,0,0,{v:.35});sm.cr=me.cr;
  if(me.st===1&&sm.st===0)sfx('downed');sm.st=me.st;
  const open=ui?1:0;if(sm.ui!==null&&open!==sm.ui&&mode!=='menu')sfx(open?ui.loot?.radio?'radio':'bagopen':'bagshut');sm.ui=open;
  if(me.st===0&&me.hp<35&&(sm.beat-=dt)<0){sm.beat=.55+me.hp/60;sfx('beat',undefined,0,0,{e:clamp((40-me.hp)/25,.4,1)})}
  if(me.st===0&&(me.tired||me.stam<18||me.hp<20)&&(sm.breath-=dt)<0){sm.out=!sm.out;sm.breath=sm.out?.75:.55;sfx('breath',undefined,0,0,{e:sm.out})}}
// wind, birds, crickets, owls, water and far-off voices
function ambience(dt,now){const H=hourOf(g.t),night=nightK,inside=indoors(me.x,me.z)||me.car>=0,gust=.6+.4*vn(now/3700,4.2),rain=rainV;
  const W=loop('wind',(L,g)=>{L.a=filtN('lowpass',450,.5,g);src(L,L.a,'noise');L.wh=gainN(0,g);const b=filtN('bandpass',900,9,L.wh);src(L,b,'noise');L.b=b});
  if(W){glide(W.a.frequency,(inside?220:300)+gust*320,.8);glide(W.wh.gain,!inside&&night>.5?Math.max(0,vn(now/5200,9)-.55)*.5:0,1.5);glide(W.b.frequency,700+vn(now/2600,2)*500,1);put(W,((inside?.025:.05)*gust+fogAt(g.t)*.015+rain*.03+stormV*.16)*(REC.wind?.4:1))}
  if(typeof lakeD==='function'){const d=lakeD(me.x,me.z);if(d<40&&ICE.e<8){const L=loop('lake',(L,g)=>{L.a=filtN('bandpass',550,.7,g);src(L,L.a,'noise')});if(L){glide(L.a.frequency,400+vn(now/900,7)*400,.3);put(L,.09*(1-Math.max(0,d)/40)*(.5+vn(now/1300,3))*(REC.lap?.25:1))}}}
  const around=(name,lo,hi,h,o)=>{const a=rand(0,6.283),d=rand(lo,hi),x=me.x+Math.cos(a)*d,z=me.z+Math.sin(a)*d;sfx(name,x,height(x,z)+h,z,o)},quiet=inside?{v:.4}:{};
  if((sm.bird-=dt)<0){const day=H>5&&H<20&&night<.5&&rain<.2&&snowV<.3&&Math.random()>SNOW.value*.7,dawn=H>5&&H<9;sm.bird=day?rand(1,dawn?2.5:7):rand(.7,2.4);
    if(day)Math.random()<.07?around('crow',30,80,10,quiet):around('bird',10,40,rand(3,9),quiet);else if(night>.5&&rain<.1&&SNOW.value<.2)Math.random()<.04?around('owl',30,70,7,quiet):REC.cricket||around('cricket',6,22,.2,quiet)}
  if((sm.moan-=dt)<0){sm.moan=rand(14,34)*(night>.5?.6:1.4);around('groan',35,50,1.5,{v:night>.5?1.5:1,e:rand(.8,1.1),max:90,ref:9})}
  if(rain>.6&&(sm.thunder-=dt)<0){sm.thunder=rand(25,70);sfx('thunder',undefined,0,0,{v:inside?.35:.7});if(REC.thunder)playRec(master,ac.currentTime+.4,REC.thunder[0],inside?.18:.45,rand(.75,1.1))}
  if(inside&&rain>.25&&!me.bed&&Math.random()<dt*2)around('drip',2,6,2,{})}
function sndTick(dt,now){if(!ready4())return;dropLoops(now);
  if(mode==='menu'||(mode==='solo'&&!playing)||!(dt>0)){for(const L of loops.values())L.used=Math.min(L.used,now-400);sm.ui=null;sm.zed=new WeakMap();sm.mate.clear();sm.car=[];sm.st=0;sm.re=0;sm.heal=0;return}
  zombieSounds(dt);mateSounds(dt);carSounds();selfSounds(dt);ambience(dt,now);recAmbience(dt)}
// a small click under every button
addEventListener('click',e=>{if(e.target.closest?.('button')){wake();sfx('ui')}},true);
window.GFS={SFX,sfx,wake,get ac(){return ac},get out(){return sndOut},loops,get voices(){return voices.length}};
// plain noise bursts and beeps without a place, for code that only needs a quick blip
function burst(freq,dur,v,type='lowpass'){if(ready4()&&v>=.004)nz(master,ac.currentTime,v,dur,freq*1.5,{type,to:freq*.5})}
function tone(a,b,dur,v,type='sawtooth',lp=600){if(ready4()&&v>=.004)os(master,ac.currentTime,v,dur,a,{to:b,type,lp,a:dur*.25})}
