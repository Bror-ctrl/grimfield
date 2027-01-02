// ---------- places for the mystery story: a sealed bunker at the quarry, the hut by the radio mast and twelve hidden boxes ----------
// Called last in buildWorld, so saved worlds keep their box numbers. What moves or lights up (doors, lever, lamps, clues) is made in story.js
const BUNK={x:-594,z:-711,w:24,d:12,door:{x:-582,z:-699.85,w:2},lamps:[]},HUT={x0:74.5,x1:78.5,z0:205.5,z1:209.5,y:HUTY+.05,door:{x:76.5,z:205.5}};
// [id, x, z, turn]: what a note somewhere else tells you about. New ones go last, like every box
const STASH=[['ranger',-81.6,74.9,0],['farm',-342.6,299.4,1.57],['saw',-37.4,-351.8,1.57],['lake',-352,-29.2,.3],['diner',321.3,-11.2,1.57],['motel',-131.4,588.2,0],['air',528,31.4,1.57],['school',-600.4,499.8,1.57],['trailer',-652.4,-197.2,1.57],['orchard',223.4,658.4,.2],['elms',-24.4,-597.9,0],['cinema',-553.3,551.5,1.57]];
function buildStory(K){
  const{at,tint}=K,Q=Math.PI/2,k=outKit(K),{rect,put,hit,wall,cab,locker,med,J,F,indoors,spot,lamp}=k,{bld}=outBuildings(K,k,pieces.add),iw='#a9aba2',io={T:.24,trim:'#6a6d68',bare:1},dk='#2b2f30';
  // ---- the bunker. It looks like a pump house somebody heaped earth over ----
  const H=3.2;
  bld(BUNK.x,BUNK.z,BUNK.w,BUNK.d,'s',{col:'#8b8d86',H,floor:'#85877f',fo:{tiles:1},bare:1,trim:'#74776f',T:.4,ops:{f:[[11,13,'d',2.5]]}},(w,d)=>{
    wall(false,8.5,.5,11.5,H,iw,[[8,10,'d']],io);wall(false,15.5,.5,11.5,H,iw,[[8,10,'d']],io);wall(true,6.5,8.5,15.5,H,iw,[[11,13,'d']],io);wall(true,6.5,15.5,23.5,H,iw,[[19,21,'d']],io);wall(true,2.5,15.5,18.5,H,iw,[[16,17,'d']],io);wall(false,18.5,.5,2.5,H,iw,[],io);
    k.sign(14.7,d+.02,1.95,0,'PUMP HOUSE 3',2.1,.34,'#c9c3ae','#3a3226');k.sign(9.3,d+.02,1.95,0,'NO ENTRY',1.4,.34,'#a8382a','#f0ead8');
    // a yellow and black sill, and pipes that go nowhere
    for(let i=0;i<8;i++)rect(11+i*.25,11.25+i*.25,d-.2,d+.25,F-.02,F+.005,i%2?'#c9a13a':'#26282a');
    for(const u of[16.6,17])put(u,d-.05,0,0,0,0,b=>{b.cyl(0,1.5,.12,.07,.07,3,'#6d7a6a',9);b.cyl(0,.5,.16,.11,.11,.08,'#5a6658',9)});
    const tube=(u,v)=>{const[x,z]=k.P(u,v);rect(u-.68,u+.68,v-.12,v+.12,H-.14,H-.05,'#5a5f5e');if(!still)BUNK.lamps.push([x,H-.165,z])};
    tube(12,9);tube(4.5,3);tube(4.5,8.6);tube(12,3.4);tube(19.5,9);tube(21,3);
    indoors(()=>{
      // the way in
      locker(14.4,7,0);J.bench(9.9,7,0,1.7);J.blood(12.4,9.4,1.1);J.blood(11.6,7.4,.7);J.litter(9,15,7,11,9);
      // the laboratory: a long bench with what they worked with, and the bed they worked at
      J.worktop(3.1,.98,0,4.6,.7);J.sink(6.5,.95,0);med(8.03,3.6,-Q);J.worktop(1,6.2,Q,4.4,.7);J.board(4.2,11.24,Math.PI,2.4,1.1,'#e6e4da','#2f4f86');locker(1.6,11,Math.PI);
      const top=F+.915,glass=(u,v,h,c)=>put(u,v,0,0,0,0,b=>{b.cyl(0,h/2,0,.03,.035,h,c,8);b.cyl(0,h+.02,0,.018,.018,.05,'#dcdcd4',7)},top);
      put(1.5,.95,.2,0,0,0,b=>{b.box(0,.02,0,.17,.04,.22,dk);b.box(0,.17,-.07,.05,.3,.06,'#3d4346');b.cyl(0,.3,.02,.025,.03,.2,'#3d4346',8,1,.5);b.box(0,.12,.03,.13,.015,.13,'#8d9490')},top);
      for(const[u,c]of[[2.3,'#b9c9c4'],[2.42,'#8fb0a0'],[2.56,'#b9c9c4'],[2.7,'#8fb0a0']])glass(u,.85,.13,c);put(3.5,.95,0,0,0,0,b=>{b.box(0,.14,0,.5,.28,.4,'#cfd2cc');b.cyl(0,.29,0,.16,.17,.03,'#9aa0a0',14);b.box(.14,.1,.205,.1,.06,.01,'#2f6a4a')},top);
      put(1,7.5,Q,0,0,0,b=>{b.box(0,.16,0,.44,.32,.06,dk);b.box(0,.17,.033,.39,.27,.006,'#131a1d');b.box(0,.01,.22,.4,.02,.14,'#3a3d3e')},top);
      put(4.9,6.4,Q,.95,2,.8,b=>{b.box(0,.7,0,.8,.1,1.95,'#b7bab3');b.box(0,.77,0,.74,.07,1.85,'#8fa09a');b.cyl(0,.35,0,.07,.1,.7,'#8d9490',8);b.box(0,.04,0,.6,.06,.9,'#5a6064');for(const t of[-.55,.15,.7])b.box(0,.82,t,.82,.03,.07,'#5a4632');b.bev(0,.84,-.78,.4,.08,.26,'#dcd6c6')});
      put(6.2,6.2,0,.5,.4,.9,b=>{for(const y of[.35,.8])b.box(0,y,0,.5,.03,.4,'#b7bab3');for(const s of[-1,1])for(const t of[-1,1])b.box(s*.23,.42,t*.18,.02,.8,.02,'#8d9490');b.box(.05,.825,0,.24,.02,.14,'#8d9490')});put(5.3,7.9,0,.1,.1,1.8,b=>{b.cyl(0,.95,0,.015,.015,1.8,'#9aa0a0',6);b.cyl(0,.03,0,.2,.22,.05,'#5a6064',10);b.box(0,1.83,0,.3,.02,.02,'#9aa0a0');b.bev(.12,1.68,0,.11,.2,.04,'#b9c9c4')});
      J.blood(5.2,7.3,1.2);J.blood(7.2,9,.8);J.litter(1.5,8,2,10.5,16);
      // the store: cases that never went out
      const box4=(u,v,n,ry=0)=>put(u,v,ry,.9,.6,.42*n,b=>{for(let i=0;i<n;i++){b.box((hash(u,i)-.5)*.05,.21+i*.42,0,.9,.4,.6,i%2?'#4c6355':'#546d5e');for(const s of[-1,1])b.box(s*.28,.21+i*.42,.302,.05,.1,.02,'#8d9490');b.box(0,.25+i*.42,.302,.26,.12,.006,'#d9d4c2')}});
      box4(9.3,1,3);box4(10.3,1,2);box4(9.3,5.9,2,Math.PI);box4(14.8,5.9,3,Math.PI);J.worktop(12.4,1,0,2,.7);J.safe(14.5,.97,0);J.litter(9,15,1.5,6,8);
      // the office
      J.desk(21.2,8.5,0,1.7);J.office(21.2,9.5,Math.PI);J.board(23.32,9.2,-Q,2.2,1.1,'#e6e4da','#7c2f24');cab(16.8,7,0,'wardrobe');J.plant(22.9,11);J.chair(18.2,10.9,Math.PI);J.litter(16,23,7,11,16);
      // where they slept
      J.bunk(22.9,1.75,0);J.bunk(21.2,1.75,0);J.table(18,5.4,0,1.3,.8,2);locker(22.6,6.03,Math.PI);J.toilet(17.85,.95,0);J.basin(16.1,.83,0);J.litter(16,23,3,6,10);J.blood(19.9,4,.8)});
    spot(13.2,4.6,'mil');spot(3.2,9.4,'med')});
  // earth over it, held back by two walls beside the door
  pieces.add(-582,-706,22,()=>{const b=at(-582,-705);if(!still){for(const s of[-1,1]){const x=s<0?BUNK.x-1.3:BUNK.x+BUNK.w+1.3;solidBox(x,-705.4,3.6,12.4,-1,2.4);solidBox(s<0?BUNK.x-2:BUNK.x+BUNK.w+2,-699.3,4.4,.5,-1,2)}return}
    const X1=BUNK.x+BUNK.w,top=(x,z)=>{const e=Math.max(BUNK.x+.3-x,x-X1+.3,(BUNK.z+.5-z)*.9,0),y=H+.62+(vn(x*.5,z*.5)-.5)*.34-e*.92;return Math.max(height(x,z)-.12,y)},S=1.2;
    for(let x=BUNK.x-4.8;x<X1+4.7;x+=S)for(let z=-716.4;z<-699.65;z+=S){const z1=Math.min(z+S,-699.45),p=(a,c)=>[a,top(a,c),c],A=p(x,z),B=p(x,z1),C=p(x+S,z),D=p(x+S,z1);b.add(tri([...A,...B,...C,...B,...D,...C]),ID,tint(hash(x,z)<.3?'#7c7a4a':'#76834a',.86+hash(z,x)*.26))}
    for(const s of[-1,1]){b.M=mat4(s<0?BUNK.x+.1:X1-.1,0,-699.3,1,1,1,s*Q);b.extr([[0,-.3],[4.5,-.3],[4.5,.5],[0,H+.72]],.5,'#82847c');b.M=null}
    for(let i=0;i<26;i++){const x=BUNK.x-3+hash(i,71)*(BUNK.w+6),z=-714+hash(i,72)*13.8,s=.12+hash(i,73)*.2;b.ball(x,top(x,z)+s*.2,z,s,tint('#858880',.8+hash(i,74)*.3),.7,1,1,i)}
    // a track that ends at the door, a bin and a light that is off
    b.M=mat4(-577.6,0,-698.2,1,1,1,.3);b.box(0,.42,0,.9,.8,.6,'#4c5a52');b.box(0,.85,0,.94,.07,.64,'#3c4842');b.M=null});
  pieces.add(-577.6,-698.2,2,()=>{if(!still)solidBox(-577.6,-698.2,.95,.75,0,.9)});

  // ---- the hut by the mast ----
  {const{x0,x1,z0,z1,y:Y}=HUT,b=at(76,207),cx=(x0+x1)/2,cz=(z0+z1)/2,T=.16,c='#8f958c',h=2.45;
    for(const o of cols)if(!o.r&&Math.abs(o.x0-74.7)<.01&&Math.abs(o.x1-77.3)<.01&&Math.abs(o.z0-205.9)<.01)o.off=true;
    // the big tree stood with its branches in the hut: four metres further back
    {const t=plants.trees.find(t=>Math.hypot(t.x-76.41,t.z-211.38)<.1),o=t&&cols.find(o=>o.r&&o.x===t.x&&o.z===t.z);if(o){o.off=true;solid({...o,z:o.z+4});t.z+=4;t.m.elements[14]=t.z;t.m.elements[13]=height(t.x,t.z)-.1}}
    const w=(x,z,a,d,ya,yb,col=c)=>{b.box(x,Y+(ya+yb)/2,z,a,yb-ya,d,col);solidBox(x,z,a,d,ya<.1?0:Y+ya,Y+yb);parts.push([x-a/2,x+a/2,z-d/2,z+d/2])};
    b.box(cx,Y-.14,cz,x1-x0+.5,.28,z1-z0+.5,'#7b776d');b.box(cx,Y-.02,cz,x1-x0-.1,.045,z1-z0-.1,'#6f5a42');for(let i=0;i<6;i++)b.box(x0+.5+i*.62,Y+.004,cz,.014,.003,z1-z0-.2,'#4c3c2b');decks.push([x0-.2,x1+.2,z0-.2,z1+.2,.05]);
    w(x0,cz,T,z1-z0+T,-.02,h);w(x1,cz,T,z1-z0+T,-.02,h);w(cx,z1,x1-x0-T,T,-.02,h);w((x0+76)/2,z0,76-x0,T,-.02,h);w((77+x1)/2,z0,x1-77,T,-.02,h);b.box(76.5,Y+(2.1+h)/2,z0,1,h-2.1,T,c);for(const x of[76,77])b.box(x,Y+1.05,z0,.07,2.1,T+.06,'#5a5f58');b.box(76.5,Y+2.12,z0,1.14,.07,T+.06,'#5a5f58');
    b.box(cx,Y+h+.06,cz,x1-x0+.7,.12,z1-z0+.7,'#6a6f68');b.box(cx,Y+h+.14,cz,x1-x0+.5,.05,z1-z0+.5,'#5d625b');solidBox(cx,cz,x1-x0+.4,z1-z0+.4,Y+h,Y+h+.2);
    b.cyl(74.2,Y+1.9,206.4,.03,.03,4,'#8d928c',6);b.box(74.36,Y+3.4,206.4,.3,.05,.05,'#8d928c');for(let i=0;i<8;i++)b.box(73.5-i*.16,Y+2.2+i*.02,206.4-i*.05,.2,.03,.03,dk,0,0,-.1);
    // inside: the desk where she worked, her bed, and what she kept on the wall
    const dx=75.95,dz=z1-T/2-.33;b.box(dx,Y+.76,dz,2.6,.05,.6,'#8a6a48');for(const s of[-1,1])for(const t of[-1,1])b.box(dx+s*1.22,Y+.37,dz+t*.24,.06,.74,.06,'#6d4c30');solidBox(dx,dz,2.6,.6,Y-.5,Y+.79);
    b.box(dx,Y+1.42,z1-T/2-.13,2.3,.04,.24,'#7d5c3c');for(const s of[-1,1])b.box(dx+s*1,Y+1.32,z1-T/2-.1,.04,.18,.18,'#5a4632');b.box(dx-.5,Y+1.6,z1-T/2-.15,.5,.32,.2,'#4b5636');b.box(dx-.5,Y+1.6,z1-T/2-.046,.44,.26,.01,'#39422b');for(let i=0;i<3;i++)b.cyl(dx-.64+i*.14,Y+1.56,z1-T/2-.255,.025,.025,.02,'#c9c3ae',9,1,Q);b.box(dx-.5,Y+1.68,z1-T/2-.256,.3,.05,.01,'#c9b98a');
    for(const[i,a]of[[.3,'#8a4a34'],[.5,'#5d6f74'],[.66,'#8a4a34']])b.cyl(dx+i,Y+1.5,z1-T/2-.14,.05,.05,.11,a,9);
    const bx=x1-T/2-.45,bz=207.35;b.box(bx,Y+.25,bz,.86,.08,2,'#5b6064');for(const s of[-1,1])for(const t of[-1,1])b.box(bx+s*.38,Y+.12,bz+t*.92,.04,.24,.04,'#5b6064');b.box(bx,Y+.36,bz,.8,.14,1.94,'#b7b19d');b.bev(bx,Y+.48,bz-.72,.5,.12,.34,'#dcd6c6',.1);solidBox(bx,bz,.86,2,Y-.5,Y+.6);
    // she lies under her blanket
    b.bev(bx,Y+.56,bz-.72,.2,.2,.24,'#5f6e50');b.bev(bx,Y+.55,bz-.18,.5,.26,.86,'#5f6e50');b.bev(bx,Y+.53,bz+.5,.38,.22,.74,'#5f6e50');b.bev(bx,Y+.58,bz+.84,.3,.22,.16,'#5f6e50');b.box(bx,Y+.45,bz+.1,.82,.04,1.5,'#56643f');b.bev(bx-.05,Y+.55,bz-.86,.16,.1,.12,'#8a8378');
    for(const[z,t]of[[208.35,.06],[208.52,-.1]])b.bev(77.25,Y+.06,z,.11,.11,.27,'#3a2d22',Q+t);
    for(const[z,y,a,e]of[[206.5,1.55,.2,.14],[206.8,1.7,.14,.2],[207.2,1.5,.24,.17],[207.6,1.66,.16,.22]])b.box(x1-T/2-.006,Y+y,z,.008,e,a,['#b9a884','#8fa0a8','#d9d4c2','#c9a64c'][(z*10|0)%4],0,(hash(z,1)-.5)*.2);
    b.box(x0+T/2+.006,Y+1.5,208,.008,.7,1,'#d6d0be');for(let i=0;i<9;i++)b.box(x0+T/2+.012,Y+1.72-(i/3|0)*.2,207.7+i%3*.3,.004,.14,.2,i<8?'#b9b09a':'#a8382a');
    b.cyl(74.95,Y+.16,206.1,.16,.14,.32,'#6b6a45',10);b.cyl(75.35,Y+.13,206,.12,.12,.26,'#8a3a2c',9);solidBox(75.1,206.05,.7,.4,Y-.5,Y+.5)}

  // ---- the hidden boxes ----
  for(const[id,x,z,ry]of STASH){const e=Math.abs(Math.sin(ry))>.7,y=height(x,z),fn=()=>{const b=at(x,z);b.M=mat4(x,y,z,1,1,1,ry);b.box(0,.17,0,.74,.36,.44,'#56603f');for(const s of[-1,1]){b.box(s*.3,.17,0,.05,.37,.46,'#454d33');b.box(s*.385,.22,0,.03,.03,.16,'#2c2f2a')}b.M=null;solidBox(x,z,e?.48:.78,e?.78:.48,y-.3,y+.42);box(x,z,e?.44:.74,e?.74:.44,'hidden');Object.assign(boxes[boxes.length-1],{stash:id,lid:{y:y+.35,ry,w:.76,d:.46,col:'#5d6845'}})};
    Math.max(Math.abs(x),Math.abs(z))>MID?pieces.add(x,z,3,fn):fn()}}
