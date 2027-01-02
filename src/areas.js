// ---------- the dead live somewhere: every 64 m square has its own few, and killing them empties it ----------
// gone: how much of a square has been killed, 0 to 1. at: when the last one fell. Squares fill up again slowly, by game time.
// Hordes, radio jobs and guards at supply drops come on top and do not count. The host runs it; friends keep a copy for their save.
const ASIDE=64,ACELLS=Math.ceil(HALF*2/ASIDE),AREA_QUIET=240,AREA_BACK=720;      // seconds: nobody returns before AREA_QUIET, and a whole square takes AREA_BACK more (a day is 480)
const areas=new Map(),badArea=new Map();let areaKills=0,areaT=0,areaSend=0;
const areaOf=(x,z)=>clamp(Math.floor((z+HALF)/ASIDE),0,ACELLS-1)*ACELLS+clamp(Math.floor((x+HALF)/ASIDE),0,ACELLS-1),areaX=c=>(c%ACELLS+.5)*ASIDE-HALF,areaZ=c=>((c/ACELLS|0)+.5)*ASIDE-HALF;
const areaGone=c=>{const a=areas.get(c);if(!a)return 0;const v=a.gone-Math.max(0,g.t-a.at-AREA_QUIET*(.7+hash(c,7)*.7))/AREA_BACK;if(v<=0){areas.delete(c);return 0}return v};
function areaCap(c,n){const night=nightK>.5;return Math.max(1,Math.round(ZEDS*RULES.zeds()*((night?13:7)+n*(night?6:4)+dangerAt(areaX(c),areaZ(c))*4+Math.min(8,dayOf(g.t)*1.5))/3))}
// how many of a square's own are still out there, not walking around yet
function areaLeft(c,n){let live=0;for(const z of zeds.values())if(z.hc===c&&z.st!==3)live++;return Math.floor(areaCap(c,n)*(1-areaGone(c))+.01)-live}
function areaKill(z){if(z.hc===undefined)return;const v=areaGone(z.hc);areas.set(z.hc,{gone:Math.min(1,v+1/areaCap(z.hc,everyone().length)),at:g.t});areaKills++}
function areasNear(p){const L=[],R=Math.ceil(68/ASIDE);const i=Math.floor((p.x+HALF)/ASIDE),j=Math.floor((p.z+HALF)/ASIDE);for(let b=j-R;b<=j+R;b++)for(let a=i-R;a<=i+R;a++){if(a<0||b<0||a>=ACELLS||b>=ACELLS)continue;const c=b*ACELLS+a;if(Math.hypot(areaX(c)-p.x,areaZ(c)-p.z)<68)L.push(c)}return L}
const inView=(p,x,z)=>{const y=p.y+1.6,d=Math.hypot(x-p.x,z-p.z)||1;return ray(p.x,y,p.z,(x-p.x)/d,(height(x,z)+1.5-y)/d,(z-p.z)/d,d)>=d-.2};
// puts up to n of those who are left around the players, out of sight or far off. Returns the last one, or null when nobody is left
function spawnZeds(n,min,max,pl,open){let last=null;for(let i=0;i<n;i++){const p=spawnNear(pl),L=areasNear(p).filter(c=>!(badArea.get(c)>g.t)&&areaLeft(c,pl.length)>0);if(!L.length)continue;
    const c=L[Math.random()*L.length|0];let ok=false;const s=upSpot(c,pl);if(s){addZed(s[0],s[2],pickType(s[0],s[2]));last=zeds.get(zid-1);last.y=s[1];last.hc=c;continue}
    for(let j=0;j<24;j++){const x=areaX(c)+rand(-.5,.5)*ASIDE,z=areaZ(c)+rand(-.5,.5)*ASIDE,d=Math.hypot(x-p.x,z-p.z);
      if(d>max||Math.abs(x)>LIM-12||Math.abs(z)>LIM-12||!inFree(x,z)||inHome(x,z,1)||inPost(x,z,16)||pl.some(q=>{const e=Math.hypot(q.x-x,q.z-z);return e<min||!open&&e<50&&inView(q,x,z)})||[...zeds.values()].some(o=>Math.hypot(o.x-x,o.z-z)<1))continue;
      addZed(x,z,pickType(x,z));last=zeds.get(zid-1);last.hc=c;ok=true;break}
    if(!ok)badArea.set(c,g.t+6)}
  return last}
// says so once, when a group has really emptied the place
function areaNews(dt,up){if((areaT-=dt)>0)return;areaT=1;if(areaKills<6||hordeOn.on)return;
  for(const p of up)if([...zeds.values()].every(z=>z.st===3||TYPES[z.t].gun||Math.hypot(z.x-p.x,z.z-p.z)>75)&&areasNear(p).every(c=>badArea.get(c)>g.t||areaLeft(c,everyone().length)<1)){areaKills=0;const q=placeAt(p.x,p.z,10);tell((q?q.n:'This area')+' is clear. The dead will only come back slowly',p.id);return}}
const areaPack=()=>[...areas].filter(([c])=>areaGone(c)>0).map(([c,a])=>[c,r1(a.gone),Math.round(a.at)]);
function areaTake(L){areas.clear();badArea.clear();areaKills=0;for(const a of okAreas(L))areas.set(a[0],{gone:a[1],at:a[2]})}
function okAreas(L){return(Array.isArray(L)?L:[]).slice(0,ACELLS*ACELLS).filter(a=>Array.isArray(a)&&Number.isInteger(a[0])&&a[0]>=0&&a[0]<ACELLS*ACELLS).map(a=>[a[0],clampN(a[1],0,1,0),clampN(a[2],0,1e7,0)])}
function areaShare(now){if(now>areaSend){areaSend=now+15000;net.event({k:'area',a:areaPack()})}}
setTimeout(()=>Object.assign(GF,{areas,areaOf,areaLeft,areaCap,areaGone,areasNear,areaPack,spawnZeds}),0);
