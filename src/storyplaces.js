// ---------- places for the quest: Shelter Nine at the quarry, the hut by the radio mast, the truck in the forest, the flat in Harrow and twelve hidden boxes ----------
// Called last in buildWorld, so saved worlds keep their box numbers. What moves or lights up (doors, lever, lamps, clues) is made in story.js
const BUNK={x:-594,z:-711,w:24,d:12,door:{x:-582,z:-699.85,w:2},lamps:[]},HUT={x0:74.5,x1:78.5,z0:205.5,z1:209.5,y:HUTY+.05,door:{x:76.5,z:205.5}};
// [id, x, z, turn]: what a note somewhere else tells you about. New ones go last, like every box
// the flat where Jonas waits: building, floor, where he sits and which way he looks, the sheet outside, and where he stands at the trading post
const JFLAT={b:4,i:2,u:18,v:13.45,sheet:[-656.92,7.55,603]},JPOST={x:-33.6,z:198.45,yaw:Math.PI},SBOX=[-223.6,120.4,.35];
const TRUCK={x:-330.9,z:574,a:3.93};      // the tree it hit, and which way it came from
const STASH=[['ranger',-81.6,74.9,0],['farm',-342.6,299.4,1.57],['saw',-37.4,-351.8,1.57],['lake',-352,-29.2,.3],['diner',321.3,-11.2,1.57],['motel',-131.4,588.2,0],['air',528,31.4,1.57],['school',-600.4,499.8,1.57],['trailer',-652.4,-197.2,1.57],['orchard',223.4,658.4,.2],['elms',-24.4,-597.9,0],['cinema',-553.3,551.5,1.57]];
function buildStory(K){
  const{at,tint}=K,Q=Math.PI/2,k=outKit(K),{rect,put,hit,wall,cab,locker,med,J,F,indoors,spot,lamp}=k,{bld}=outBuildings(K,k,pieces.add),iw='#a9aba2',io={T:.24,trim:'#6a6d68',bare:1},dk='#2b2f30';
  // ---- the bunker. It looks like a concrete box somebody heaped earth over ----
  const H=3.2;
  bld(BUNK.x,BUNK.z,BUNK.w,BUNK.d,'s',{col:'#8b8d86',H,floor:'#85877f',fo:{tiles:1},bare:1,trim:'#74776f',T:.4,ops:{f:[[11,13,'d',2.5]]}},(w,d)=>{
    wall(false,8.5,.5,11.5,H,iw,[[8,10,'d']],io);wall(false,15.5,.5,11.5,H,iw,[[8,10,'d']],io);wall(true,6.5,8.5,15.5,H,iw,[[11,13,'d']],io);wall(true,6.5,15.5,23.5,H,iw,[[19,21,'d']],io);wall(true,2.5,15.5,18.5,H,iw,[[16,17,'d']],io);wall(false,18.5,.5,2.5,H,iw,[],io);
    k.sign(14.7,d+.02,1.95,0,'SHELTER 9',2.1,.34,'#c9c3ae','#2f5d46');k.sign(9.3,d+.02,1.95,0,'HALDEN INSTITUTE',1.7,.3,'#2f5d46','#efece0');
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
    b.bev(bx,Y+.47,bz+.55,.78,.1,.8,'#5f6e50',.12);b.bev(bx+.06,Y+.54,bz+.72,.6,.09,.4,'#56643f',.3);
    for(const[z,t]of[[208.35,.06],[208.52,-.1]])b.bev(77.25,Y+.06,z,.11,.11,.27,'#3a2d22',Q+t);
    for(const[z,y,a,e]of[[206.5,1.55,.2,.14],[206.8,1.7,.14,.2],[207.2,1.5,.24,.17],[207.6,1.66,.16,.22]])b.box(x1-T/2-.006,Y+y,z,.008,e,a,['#b9a884','#8fa0a8','#d9d4c2','#c9a64c'][(z*10|0)%4],0,(hash(z,1)-.5)*.2);
    b.box(x0+T/2+.006,Y+1.5,208,.008,.7,1,'#d6d0be');for(let i=0;i<9;i++)b.box(x0+T/2+.012,Y+1.72-(i/3|0)*.2,207.7+i%3*.3,.004,.14,.2,i<8?'#b9b09a':'#a8382a');
    b.cyl(74.95,Y+.16,206.1,.16,.14,.32,'#6b6a45',10);b.cyl(75.35,Y+.13,206,.12,.12,.26,'#8a3a2c',9);solidBox(75.1,206.05,.7,.4,Y-.5,Y+.5)}

  // ---- the crew's truck: it came off the road at night and a tree stopped it ----
  {const{x:tx,z:tz,a}=TRUCK,s=Math.sin(a),c=Math.cos(a),W=(lx,lz)=>[tx+c*lx+s*lz,tz-s*lx+c*lz],L0=.42,[cx,cz]=W(0,3.1),gy=(lx,lz)=>height(...W(lx,lz)),y0=(gy(0,1)+gy(0,5.2))/2,tl=Math.atan2(gy(0,5.2)-gy(0,1.2),4),rl=Math.atan2(gy(-1,3)-gy(1,3),2);
    // in its own frame: 0,0,0 is the ground under its nose, +z runs back along the truck
    pieces.add(cx,cz,7,()=>{const b=at(cx,cz),P='#dfe2dc',G='#2f6a4a',K='#23272a',R='#5a3a28';if(!still)for(const z of[1,2.2,3.4,4.6,5.6])for(const q of[-.55,.55]){const[X,Z]=W(q,z+L0);solid({x:X,z:Z,r:.56,y0:y0-1,y1:y0+(z<1.5?1.25:2.5)})}
      b.M=mat4(tx,y0,tz,1,1,1,a).multiply(mat4(0,.02,L0,1,1,1,0,-tl+.02,rl+.03));
      b.box(0,.5,3,1.8,.16,5.6,K);                                                                                                       // frame
      b.bev(0,.86,.62,1.86,.62,1.16,P,0,.1);b.box(0,1.2,.5,1.5,.05,.9,tint(P,.82),.06,-.42,.07);b.box(.1,1.36,.16,1.2,.05,.34,tint(P,.75),.1,-1.05,.1);      // the nose, pushed in, and the bonnet folded up
      b.box(-.5,.72,.02,.7,.34,.16,K,.3);b.box(.55,.7,.0,.66,.3,.16,K,-.24);b.box(0,.42,-.02,1.9,.2,.14,'#6a6f70',.07,0,.06);for(const q of[-.72,.74])b.box(q,.84,.03,.24,.18,.06,'#3a3f40',q*.3);
      b.box(0,1,1.72,2,.95,1.2,P);b.box(0,1.86,1.78,1.9,.8,1.06,K);for(const q of[-1,1]){b.box(q*.95,1.86,1.24,.07,.84,.07,P,0,-.24);b.box(q*.95,1.86,2.28,.08,.84,.1,P);b.box(q*1.005,1.08,1.72,.012,.8,1,tint(P,.9));b.box(q*1.02,1.16,2.08,.03,.04,.16,K)}b.box(0,2.28,1.78,1.98,.08,1.14,P);
      b.box(0,1.88,1.2,1.72,.72,.02,'#4b5658',0,-.24);for(const[x,y,r]of[[.3,1.9,.5],[.26,1.94,-.6],[.34,1.86,1.3],[.2,1.9,2.2]])b.box(x,y,1.185,.9,.008,.006,'#c9d2d2',0,-.24,r);      // the broken windscreen
      b.box(0,1.52,4.15,2.14,1.96,3.5,P);b.box(0,2.52,4.15,2.18,.06,3.54,tint(P,.86));for(const q of[-1,1]){b.box(q*1.075,1.08,4.15,.012,.26,3.5,G);b.box(q*1.078,1.9,4.1,.012,.1,.1,G);b.box(q*1.078,1.84,4.1,.012,.32,.05,G);for(let i=0;i<3;i++)b.box(q*1.078,1.84+i*.13,4.1,.012,.1,.52-i*.15,G);b.box(q*1.078,1.6,4.1,.012,.05,.34,G)}
      b.box(0,1.5,5.915,.03,1.86,.02,K);for(const q of[-1,1]){b.box(q*.3,1.4,5.92,.05,.3,.03,'#8d9490');b.box(q*.9,.68,5.92,.2,.12,.03,'#8a2a22');b.box(q*.62,.62,5.9,.3,.1,.04,K)}b.box(0,.42,5.96,2,.12,.12,'#6a6f70');
      b.cyl(.72,3.1,2.5,.012,.02,1.1,K,6);b.box(.72,2.6,2.5,.1,.08,.1,K);b.cyl(.72,3.66,2.5,.03,.03,.05,'#d6703a',8);                                // the beacon's aerial
      for(const[x,z,r]of[[-.9,.9,.4],[.9,.92,.12],[-.94,4.9,0],[.94,4.9,0]]){b.cyl(x,.42,z,.42,.42,.26,'#1b1d1e',14,1,0,Math.PI/2,r);b.cyl(x+Math.sign(x)*.02,.42,z,.2,.2,.26,'#7d8486',10,1,0,Math.PI/2,r)}b.box(-.9,.24,.9,.3,.3,.6,'#1b1d1e',.4);
      for(const[x,y,z,w,h,r]of[[1.01,1.3,2.5,.5,.3,.3],[-1.081,.8,3.2,.9,.2,.05],[1.081,.86,5,.7,.18,-.06]])b.box(x,y,z,.012,h,w,R,0,r);b.M=null;
      // what it tore up on the way: two tracks, glass and bits of it
      for(const q of[-.9,.9])for(let i=0;i<17;i++){const z=6.2+i*.62,o=Math.sin(i*.27)*.35,[X,Z]=W(q+o,z),[X1,Z1]=W(q+o,z+.5);b.M=mat4(X,height(X,Z)+.018,Z,1,1,1,a,Math.atan2(height(X,Z)-height(X1,Z1),.5));b.box(0,0,0,.3-i*.005,.012,.66,tint('#4a3d2a',.85+hash(i,q)*.3));b.M=null}
      for(let i=0;i<26;i++){const[X,Z]=W((hash(i,5)-.5)*3.4,-.6+hash(i,6)*2.6);b.box(X,height(X,Z)+.02,Z,.03+hash(i,7)*.07,.012,.03+hash(i,8)*.05,i%3?'#b9c9c9':i%2?P:K,hash(i,9)*6)}
      // blood and bandage: somebody walked from here towards Harrow
      for(let i=0;i<13;i++){const d=2.2+i*1.25,w=-1.66+Math.sin(i*1.7)*.09,X=tx+Math.sin(w)*d-1.2,Z=tz+Math.cos(w)*d+2.6;if(i%3===1){b.M=mat4(X,height(X,Z)+.03,Z,1,1,1,i);b.box(0,0,0,.34,.02,.07,'#d9d2c0');b.box(.1,.004,.03,.12,.02,.06,'#8a2a22',.6);b.M=null}else b.cyl(X,height(X,Z)+.012,Z,.07+hash(i,3)*.07,.07+hash(i,3)*.07,.01,'#4a0f0b',8)}})}
  // ---- a sheet with a red cross, out of a window on the third floor in Harrow ----
  {const[x,y,z]=JFLAT.sheet;pieces.add(x,z,3,()=>{const b=at(x,z);for(let i=0;i<7;i++)for(let j=0;j<8;j++){const o=Math.sin(i*1.5+j*.3)*.035*(1+j*.12),Z=z+(i-3)*.23,Y=y-.14-j*.25,cr=Math.abs(i-3)<.6&&j>1&&j<7||Math.abs(i-3)<2.1&&j===4;b.box(x+.06+o,Y,Z,.02,.255,.235,cr?'#a8281e':j===7&&i%2?'#d5d0c2':'#e6e2d6')}b.box(x-.03,y,z,.24,.05,1.64,'#e6e2d6')})}
  // ---- the radio at the trading post, on a small table between the benches ----
  {const x=-31.8,z=198.7,b=at(x,z);b.box(x,.7,z,.86,.05,.56,'#8a6a48');for(const s of[-1,1])for(const q of[-1,1])b.box(x+s*.38,.34,z+q*.23,.05,.68,.05,'#6d4c30');solidBox(x,z,.86,.56,0,1.1);b.box(x-.1,.9,z+.04,.48,.34,.28,'#4b5636');b.box(x-.1,.9,z-.105,.44,.3,.012,'#363d28');for(const q of[-.14,-.06,.02])b.cyl(x-.1+q,.84,z-.12,.022,.022,.02,'#c9c3ae',9,1,Math.PI/2);b.box(x-.02,.98,z-.114,.16,.07,.006,'#c9b98a');b.cyl(x-.3,1.5,z+.1,.007,.007,.9,'#1b1d1a',5);b.box(x+.26,.74,z-.06,.07,.05,.13,'#1b1d1a',.3)}
  // ---- the strongbox at the raiders' camp. What is in it: story.js ----
  {const[x,z,r]=SBOX;solidBox(x,z,Math.abs(Math.sin(r))>.7?.5:.8,Math.abs(Math.sin(r))>.7?.8:.5,0,.6)}

  // ---- the hidden boxes ----
  for(const[id,x,z,ry]of STASH){const e=Math.abs(Math.sin(ry))>.7,y=height(x,z),fn=()=>{const b=at(x,z);b.M=mat4(x,y,z,1,1,1,ry);b.box(0,.17,0,.74,.36,.44,'#56603f');for(const s of[-1,1]){b.box(s*.3,.17,0,.05,.37,.46,'#454d33');b.box(s*.385,.22,0,.03,.03,.16,'#2c2f2a')}b.M=null;solidBox(x,z,e?.48:.78,e?.78:.48,y-.3,y+.42);box(x,z,e?.44:.74,e?.74:.44,'hidden');Object.assign(boxes[boxes.length-1],{stash:id,lid:{y:y+.35,ry,w:.76,d:.46,col:'#5d6845'}})};
    Math.max(Math.abs(x),Math.abs(z))>MID?pieces.add(x,z,3,fn):fn()}}
