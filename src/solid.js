// ---------- bodies are solid: players, the dead and bandits cannot walk through each other ----------
// Every step is checked against where the others stand now. A step may never bring two bodies closer than touching.
// If they already overlap (someone stood up, climbed in, or the network was late) they slide apart instead of jumping.
// Each player's own PC stops that player; the host stops the dead and the bandits.
const crawls=o=>o.t!==undefined&&(TYPES[o.t].low||noLegs(o)),bodyR=o=>o.t===undefined?.35:o.t===2?.42:o.t===OX?OXR:.33;
const standing=p=>!p.st&&!p.hid?.ph&&!p.safe&&!p.bed&&!(p.car>=0),upright=z=>z.st!==3&&!z.cl&&!isDown(z)&&!rides(z)&&z.st!==7;      // you can step over anyone lying down
const touchR=(e,o,far)=>Math.abs(e.y-o.y)>1.5||e.y-o.y>.5&&crawls(o)?0:bodyR(e)+bodyR(o)+(far?far(o):0);
function apart(e,ox,oz,list,dt,r,far){     // e has just stepped from (ox,oz). Returns who was in the way
  let hit=null;const near=list.filter(o=>o!==e&&Math.abs(o.x-e.x)<1.6&&Math.abs(o.z-e.z)<1.6);if(!near.length)return null;
  for(let q=0;q<2;q++)for(const o of near){const R=touchR(e,o,far),d=Math.hypot(e.x-o.x,e.z-o.z);if(d>=R)continue;
    const d0=Math.hypot(ox-o.x,oz-o.z),m=Math.min(R,d0+1.5*dt);if(d>=m)continue;hit=o;
    let a=d>.02?Math.atan2(e.x-o.x,e.z-o.z):d0>.02?Math.atan2(ox-o.x,oz-o.z):(e.id||0)*2.4;e.x=o.x+Math.sin(a)*m;e.z=o.z+Math.cos(a)*m}
  if(!hit)return null;push(e,r,e.y);
  for(const o of near)if(Math.hypot(e.x-o.x,e.z-o.z)<Math.min(touchR(e,o),Math.hypot(ox-o.x,oz-o.z))-.004){e.x=ox;e.z=oz;break}      // between a body and a wall: no way through
  return hit}
// my own survivor. Someone standing still is moved along by a friend who walks into them, so nobody can block a door by being away
const TRADER_AT={x:POST.stand.x+.35,y:0,z:POST.stand.z};
function apartMe(ox,oz,dt,idle){TRADER_AT.y=me.y;const o=apart(me,ox,oz,[...[...mates.values()].filter(standing),...[...zeds.values()].filter(upright),...joBody(),TRADER_AT],dt,.34,idle?o=>o.n!==undefined&&o.v>.5?.14:0:null);
  if(!o||o.n!==undefined)return;      // leaning on a friend goes on, so that they give way
  const dx=o.x-me.x,dz=o.z-me.z,d=Math.hypot(dx,dz)||1,v=(me.vx*dx+me.vz*dz)/d;if(v>0){me.vx-=dx/d*v;me.vz-=dz/d*v}}
// host: everyone has said where they want to go this tick (z.x,z.z). Put them back, then let them step one at a time
function settle(dt,pl){const A=[...zeds.values()].filter(upright),all=[...pl.filter(standing),...A];
  for(const z of A){z.px??=z.x;z.pz??=z.z;z.nx=z.x;z.nz=z.z;z.x=z.px;z.z=z.pz}
  for(const z of A){if(z.t===OX){z.x=z.nx;z.z=z.nz;continue}const ox=z.x,oz=z.z;let dx=z.nx-ox,dz=z.nz-oz;const want=Math.hypot(dx,dz);
    if(z.jt>0&&z.st!==2&&want){z.jt-=dt;const s=z.js;[dx,dz]=[-dz*s-dx*.25,dx*s-dz*.25]}      // stuck behind someone: try round the side
    z.x=ox+dx;z.z=oz+dz;if(z.jt>0)push(z,.32,z.y);const o=apart(z,ox,oz,all,dt,.32),made=Math.hypot(z.x-ox,z.z-oz);
    if(o){z.v=Math.min(z.v,made/dt);if(want>.3*dt&&made<want*.35&&(z.jam=(z.jam||0)+dt)>.35){z.jam=0;z.jt=rand(.3,.8);z.js=Math.random()<.5?1:-1}}else z.jam=0;
    z.y=standAt(z.x,z.z,z.y)}}
setTimeout(()=>Object.assign(GF,{apart,settle,bodyR}),0);
