// ---------- more than one floor: what can be stood on above the ground, ladders, and towers with stairs ----------
// height(x,z) is the ground. lofts are the floors above it: flat plates, round plates and sloping stairs. Whoever asks says how high the feet are
// (foot), and gets the highest floor that is not more than half a metre above them. So several floors can lie over each other.
// loft: {x0,x1,z0,z1,y} | {x,z,r,y} | {x0,x1,z0,z1,ax:'x'|'z',y,Y}: y at the low end of ax, Y at the high end.
// ladder: {x,z,a,y0,y1,top:[x,z]}: where the climber hangs, the way they look, from and to, and where they step off.
// tower: {x0,x1,z0,z1,ys,st,spots}: ys every floor, st the stairs between them as {y,Y,n:[4 corners to walk]}, spots where the dead may stand.
// cover: the outline of a tall building and the height of its roof. Indoors is anywhere below that.
const lofts=[],loftGrid=new Map(),ladders=[],towers=[],covers=[];
let feet=()=>0;                // how high I stand (game.js)
const loftKey=(x,z)=>gi(z)*GN+gi(x);
function loft(o){if(still)return;lofts.push(o);const r=o.r||0,a=o.r?o.x-r:o.x0,b=o.r?o.x+r:o.x1,c=o.r?o.z-r:o.z0,d=o.r?o.z+r:o.z1;
  for(let i=gi(a);i<=gi(b);i++)for(let j=gi(c);j<=gi(d);j++){const k=j*GN+i;loftGrid.has(k)?loftGrid.get(k).push(o):loftGrid.set(k,[o])}}
function loftAt(x,z,foot,step=.5){const L=loftGrid.get(loftKey(x,z));if(!L)return -1e9;let y=-1e9;
  for(const o of L){if(o.r?Math.hypot(x-o.x,z-o.z)>o.r:x<o.x0||x>o.x1||z<o.z0||z>o.z1)continue;const h=o.hill?hillTop(x,z):o.ax?o.y+(o.Y-o.y)*(o.ax==='x'?(x-o.x0)/(o.x1-o.x0):(z-o.z0)/(o.z1-o.z0)):o.y;if(h<=foot+step&&h>y)y=h}
  return y}
const standAt=(x,z,foot)=>Math.max(height(x,z),loftAt(x,z,foot));
const upAt=p=>p.y>height(p.x,p.z)+1.2;                                         // above the ground floor
const coverAt=(x,z,y)=>covers.find(c=>x>c.x0&&x<c.x1&&z>c.z0&&z<c.z1&&y<c.y0-1)||null;

// a ladder that is drawn and can be climbed. x,z: where the climber hangs, a: the way they look. The rungs are .42 in front of them
function ladder(b,x,z,a,y0,y1,top,col='#7d8280',o={}){const M=b.M,s=Math.sin(a),c=Math.cos(a),up=o.up??.95,H=y1-y0+up;b.M=mat4(x+s*.42,y0,z+c*.42,1,1,1,a);
  for(const e of[-.24,.24])b.box(e,H/2,0,.055,H,.06,col);for(let y=.3;y<y1-y0+.02;y+=.31)b.box(0,y,0,.48,.045,.045,col);
  for(let y=1.2;y<y1-y0;y+=2.4)for(const e of[-.24,.24])b.box(e,y,.1,.05,.05,.16,col);b.M=M;
  if(!still){ladders.push({x,z,a,y0,y1,top,hatch:o.hatch});return ladders[ladders.length-1]}}
