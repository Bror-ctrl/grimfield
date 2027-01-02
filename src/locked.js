// ---------- locked loot: safes in some of the houses, and chained weapon chests where the soldiers were ----------
// Built after everything else, so that they stand clear of it and their box numbers come last. The rules are in locks.js
const lockedAt=[];
// far: the ones beyond the old edge of the map, which come later so that the numbers above stay
function buildLocked({at,tint},far=false){
  const mine=q=>(Math.max(Math.abs(q.x),Math.abs(q.z))>MID)===far;
  const free=(x,z,w,d,y0,y1)=>{for(let i=gi(x-w/2);i<=gi(x+w/2);i++)for(let j=gi(z-d/2);j<=gi(z+d/2);j++)for(const o of grid[j*GN+i])if(!o.off&&o.y0<y1&&o.y1>y0&&(o.r?Math.hypot(Math.max(x-w/2-o.x,0,o.x-x-w/2),Math.max(z-d/2-o.z,0,o.z-z-d/2))<o.r:x-w/2<o.x1&&x+w/2>o.x0&&z-d/2<o.z1&&z+d/2>o.z0))return false;
    return!loot.some(q=>Math.abs(q.x-x)<w/2+.35&&Math.abs(q.z-z)<d/2+.35)};
  const done=(x,z,k,more)=>{Object.assign(boxes[boxes.length-1],more);lockedAt.push([k,x,z])};
  // a fridge door needs room to swing
  const blocks=(x,z)=>boxes.some(q=>q.k==='fridge'&&q.fr&&Math.abs(q.x+Math.sin(q.fr.ry)*.75-x)<.55&&Math.abs(q.z+Math.cos(q.fr.ry)*.75-z)<.55);
  // a safe: against a wall indoors, its door towards the room, clear of doorways
  const safe=(x,z,ry,y)=>{const side=Math.abs(Math.sin(ry))>.5,w=.62,d=.56,h=.8,b=at(x,z);hollow(b,x,y,z,ry,w,d,h,'#474d55');b.M=mat4(x,y,z,1,1,1,ry);b.box(0,h+.012,0,w+.04,.025,d+.04,'#33383f');b.box(0,h+.03,0,.2,.012,.1,'#c9a23c');b.M=null;
    solidBox(x,z,side?d:w,side?w:d,y,y+h);box(x,z,side?d:w,side?w:d,'safe');fitDoors(x,y,z,ry,w,d,h,tint('#474d55',1.15),false)};
  let n=0;
  dwellings.forEach((D,i)=>{if(!mine(D)||D.shop||n>=18||!(D.loot==='mil'||i%4===1))return;const y=.13,doors=D.ops.filter(o=>o.k==='d').map(o=>o.side==='n'?[D.x+o.c,D.z-D.d/2]:o.side==='s'?[D.x+o.c,D.z+D.d/2]:o.side==='w'?[D.x-D.w/2,D.z+o.c]:[D.x+D.w/2,D.z+o.c]).concat((D.doors||[]).map(q=>[q.x,q.z]));   // and the doorways between rooms, where a house has rooms
    for(let s=0;s<4;s++){const side=(s+i)%4,ry=[Math.PI/2,-Math.PI/2,0,Math.PI][side],L=(side<2?D.d:D.w)/2-.6;
      for(const t of[-1,1,-.8,.8,-.6,.6,-.4,.4,-.2,.2,0]){const x=side<2?D.x+(side?1:-1)*(D.w/2-.55):D.x+t*L,z=side<2?D.z+t*L:D.z+(side===3?1:-1)*(D.d/2-.55),fx=x+Math.sin(ry)*.65,fz=z+Math.cos(ry)*.65;
        if(doors.some(([a,c])=>Math.hypot(a-x,c-z)<1.7)||!free(x,z,side<2?.6:.66,side<2?.66:.6,y+.05,y+.9)||!free(fx,fz,.55,.55,y+.05,y+1.5)||blocks(x,z))continue;safe(x,z,ry,y);done(x,z,'safe');n++;return}}
    // no wall of the old house will take it: it stands in a wing instead
    for(const[x0,x1,z0,z1]of D.wings||[])for(let s=0;s<4;s++)for(const t of[.2,.8,.35,.65,.5]){const ry=[Math.PI/2,-Math.PI/2,0,Math.PI][s],
      x=s<2?(s?x1-.55:x0+.55):lerp(x0+.6,x1-.6,t),z=s<2?lerp(z0+.6,z1-.6,t):(s===3?z1-.55:z0+.55),fx=x+Math.sin(ry)*.65,fz=z+Math.cos(ry)*.65;
      if(doors.some(([a,c])=>Math.hypot(a-x,c-z)<1.7)||!free(x,z,s<2?.6:.66,s<2?.66:.6,y+.05,y+.9)||!free(fx,fz,.55,.55,y+.05,y+1.5)||blocks(x,z))continue;safe(x,z,ry,y);done(x,z,'safe');n++;return}});
  // a weapon chest: on open, level ground near an armory locker or a stack of supply crates
  const chest=(x,z,ry,y)=>{const side=Math.abs(Math.sin(ry))>.5,w=.96,d=.56,h=.46,col='#4d5636',b=at(x,z);b.M=mat4(x,y,z,1,1,1,ry);b.box(0,.04,0,w,.08,d,'#3a402a');for(const s of[-1,1]){b.box(0,h/2,s*(d/2-.02),w,h,.04,col);b.box(s*(w/2-.02),h/2,0,.04,h,d-.08,col)}
    for(const s of[-.32,.32])b.box(s,h/2,d/2+.006,.07,h,.012,'#2b2f22');b.box(0,h-.07,d/2+.025,.09,.11,.03,'#c9a23c');b.box(0,h-.005,d/2+.02,.05,.05,.015,'#8b9092');b.box(0,h/2+.02,d/2+.004,.34,.09,.006,'#a8341f');b.M=null;
    solidBox(x,z,side?d:w,side?w:d,y,y+h+.1);box(x,z,side?d:w,side?w:d,'strong');
    done(x,z,'strong',{lid:{y:y+h,ry,w,d,col},rack:[{x,y:y+.09,z,len:w-.16,ax:side?'z':'x'}]})};
  const near=[];let m=0;
  for(const q of boxes.filter(q=>(q.k==='armory'||q.k==='crate')&&!q.boot&&!q.nolid&&q.x<1e3&&mine(q))){if(m>=14)break;if(near.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<30))continue;
    find:for(const r of[1.7,2.4,3.2])for(let i=0;i<8;i++){const a=i*Math.PI/4,x=q.x+Math.sin(a)*r,z=q.z+Math.cos(a)*r,y=height(x,z);
      if(deepWater(x,z)||far&&onRoad(x,z)||Math.abs(height(x+.5,z)-y)>.06||Math.abs(height(x,z+.5)-y)>.06||!free(x,z,1.5,1.5,y+.15,y+1.2)||boxes.some(p=>Math.abs(p.x-x)<p.hw+.8&&Math.abs(p.z-z)<p.hd+.8))continue;
      chest(x,z,Math.round(Math.atan2(x-q.x,z-q.z)/(Math.PI/2))*Math.PI/2,y);near.push(q);m++;break find}}}
