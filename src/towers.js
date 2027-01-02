// ---------- what is upstairs: the airport's control tower, Meridian House and the town hall in Harrow, and things to find in every watchtower ----------
// The ground floors are in airport.js and city.js. Called after every other builder, so the boxes here get the newest numbers.
// towerKit() is for anything with stairs; watchHouse() is the small wooden or concrete kind with a ladder.
// A new tower: give bld() a hole (and open floors), then call stairwell() and storey() in the same frame with the same hole.
function towerKit(k){const{P,rect,put,level,ring,wall,words,tn,F,Q,indoors}=k;
  const world=(u,v)=>P(u,v),span=(u0,u1,v0,v1)=>{const[a,b]=P(u0,v0),[c,d]=P(u1,v1);return{x0:Math.min(a,c),x1:Math.max(a,c),z0:Math.min(b,d),z1:Math.max(b,d)}};
  // a floor to stand on, with a hole for the stairs. Its top is at F above the level
  const plate=(u0,u1,v0,v1,hole,c,y,t=.25)=>level(y,()=>ring(u0,u1,v0,v1,hole,(a,b,e,f)=>{rect(a,b,e,f,F-t,F,c,true);loft({...span(a,b,e,f),y})}));
  const rail=(u0,u1,v0,v1,y,c='#8d9490')=>{const hor=u1-u0>v1-v0,L=hor?u1-u0:v1-v0,m=Math.max(1,Math.round(L/1.3)),u=(u0+u1)/2,v=(v0+v1)/2;level(y,()=>{
    for(const h of[.52,1])rect(hor?u0:u-.025,hor?u1:u+.025,hor?v-.025:v0,hor?v+.025:v1,F+h-.025,F+h+.025,c);for(let i=0;i<=m;i++){const t=(hor?u0:v0)+L*i/m;rect(hor?t-.025:u-.025,hor?t+.025:u+.025,hor?v-.025:t-.025,hor?v+.025:t+.025,F,F+1,c)}
    if(!still){const s=span(hor?u0:u-.05,hor?u1:u+.05,hor?v-.05:v0,hor?v+.05:v1);solid({...s,y0:y,y1:y+1.05});cols[cols.length-1].thin=1}})};
  // one flight from v=va (height ya) to v=vb (height yb), between u0 and u1
  const flight=(u0,u1,va,vb,ya,yb,c)=>{const n=Math.max(4,Math.round((yb-ya)/.19)),s=(vb-va)/n;level(F,()=>{
      for(let i=0;i<n;i++){const a=va+i*s,b=a+s,t=ya+(i+1)*(yb-ya)/n;rect(u0,u1,Math.min(a,b),Math.max(a,b),t-.34,t,i%2?c:tn(c,.93))}
      if(!still)for(let i=0;i<5;i++){const a=va+(vb-va)*i/5,b=va+(vb-va)*(i+1)/5,t=ya+(yb-ya)*i/5-.06;if(t>.3)solid({...span(u0,u1,Math.min(a,b),Math.max(a,b)),y0:Math.max(ya<1?0:-9,t-.3),y1:t,up:1})}});
    const[xa,za]=P(u0,va),[xb,zb]=P(u0,vb),ax=Math.abs(xb-xa)>Math.abs(zb-za)?'x':'z',lo=ax==='x'?xa<xb:za<zb;loft({...span(u0,u1,Math.min(va,vb),Math.max(va,vb)),ax,y:lo?ya:yb,Y:lo?yb:ya})};
  // stairs that turn halfway, for every step of ys. Inner size u0..u1, v0..v1; one arrives and leaves at v1. cover: part of the top hole is floored over
  // from: which floor of T the first height is. Returns nothing, adds to T.st
  function stairwell(T,u0,u1,v0,v1,ys,o={}){const m=(u0+u1)/2,L=1.3,a=v0+L,b=v1-L,c=o.col||'#98958a',U0=(u0+m-.15)/2,U1=(u1+m+.15)/2,f=v1-.6,w=v0+.65,top=ys[ys.length-1];
    for(let i=0;i<ys.length-1;i++){const y=ys[i],Y=ys[i+1],h=(y+Y)/2;flight(u0,m-.15,b,a,y,h,c);flight(m+.15,u1,a,b,h,Y,c);plate(u0,u1,v0,a,null,c,h,.2);plate(u0,u1,b,v1,null,c,Y,.2);
      level(y,()=>{rect(m-.15,m+.15,a,b,F,F+Y-y,o.spine||'#b9b6aa',true);if(o.n){put(m,b+.012,0,0,0,0,bb=>bb.box(0,1.75,0,.3,.3,.012,'#2c4650'));words(m,b+.02,F+1.75,0,String(o.n[i]),.26,.26,'#2c4650','#e9e6d8')}});
      if(T&&!still)T.st[(o.from||0)+i]={y,Y,n:[P(U0,f),P(U0,w),P(U1,w),P(U1,f)]}}
    const e=o.cover?b-.62*(b-a):b;if(o.cover)plate(u0,m-.15,e,b,null,o.cover,top,.2);rail(u0,m-.15,e-.03,e+.03,top);rail(m-.03,m+.03,a,b,top);if(o.openTop){rail(u0-.03,u0+.03,v0,e,top);rail(u0,u1,v0-.03,v0+.03,top);rail(u1-.03,u1+.03,v0,b,top)}}
  // four walls of a shaft for one storey. f: doors in the front
  const shaft=(u0,u1,v0,v1,y,H,col,f=[],o={})=>level(y,()=>{const O={T:.24,trim:'#6a6d68',bare:1,...o},no=o.skip||'';if(!no.includes('b'))wall(true,v0,u0,u1,H,col,o.b||[],O);wall(true,v1,u0,u1,H,col,f,O);wall(false,u0,v0,v1,H,col,o.l||[],O);if(!no.includes('r'))wall(false,u1,v0,v1,H,col,o.r||[],O)});
  // a closed door nobody has a key for
  const shut=(u,v,y,c='#5a4a3a',ry=0)=>level(y,()=>put(u,v,ry,0,0,0,b=>{b.box(0,1.08,.03,1.06,2.16,.05,'#6a6d68');b.box(0,1.06,.05,.92,2.06,.05,c);b.box(.36,1.02,.09,.05,.14,.04,'#c9ccc4');b.box(0,1.7,.08,.3,.1,.01,'#d9d4c2')}));
  const tower=(u0,u1,v0,v1,ys)=>{const T={...span(u0,u1,v0,v1),ys,st:[],spots:[]};if(!still)towers.push(T);return T};
  const crew=(T,y,...L)=>{for(const[u,v]of L){const[x,z]=P(u,v);T.spots.push([x,y,z])}};
  const cover=(u0,u1,v0,v1,y)=>{if(!still)covers.push({...span(u0,u1,v0,v1),y0:y,y1:y+.3})};
  const ceil=(u0,u1,v0,v1,hole,y)=>ring(u0,u1,v0,v1,hole,(a,b,c,d)=>rect(a,b,c,d,y-.03,y-.005,tn('#b4c0f2',1.6)));
  // one storey: floor, outer walls with windows, a ceiling, a band outside at the height of the floor
  const storey=(y,w,d,i,hole,o)=>{plate(i,w-i,i,d-i,hole,o.floor,y);level(y,()=>{const H=o.H||2.8,O={T:.24,trim:o.trim||'#d6d3c8',bare:o.bare};
      for(const[hor,f,a,b,ops]of[[true,i+.5,i+.5,w-i-.5,o.b],[true,d-i-.5,i+.5,w-i-.5,o.f],[false,i+.5,i+.5,d-i-.5,o.l],[false,w-i-.5,i+.5,d-i-.5,o.r]])wall(hor,f,a,b,H,o.col,ops||[],O);
      ring(i-.06,w-i+.06,i-.06,d-i+.06,[i+.1,w-i-.1,i+.1,d-i-.1],(a,b,c,e)=>rect(a,b,c,e,F-.3,F+.06,o.trim||'#d6d3c8'));indoors(()=>ceil(i+.6,w-i-.6,i+.6,d-i-.6,hole,F+H))})};
  return{ceil,storey,plate,rail,flight,stairwell,shaft,shut,tower,crew,cover,span}}

// the heights of the floors, shared with the ground floors' files
const CTRL=[.13,3.93,6.98,10.03,13.08,16.13,19.3],MERI=[.13,...Array.from({length:14},(_,i)=>4.83+i*3.05)],HALL=[.13,4.83,7.88,10.98,14.03,17.08],MOPEN=[1,2,7,13];

// ---- a small tower with a ladder: posts or a concrete shaft, called from the files those towers are in ----
// a platform at y, half wide, with a railing that leaves room for a ladder on the side a looks away from
function lookout(b,x,z,y,half,a,c,o={}){const s=Math.round(Math.sin(a)),k=Math.round(Math.cos(a)),g=height(x,z);      // (-s,-k): the side the ladder is on
  if(!still){solidBox(x,z,half*2,half*2,y-.2,y);cols[cols.length-1].up=1;decks.push([x-half-.6,x+half+.6,z-half-.6,z+half+.6,0])}loft({x0:x-half,x1:x+half,z0:z-half,z1:z+half,y});
  for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1]]){const lad=dx===-s&&dz===-k,hor=!!dz,put=(p,q)=>{const m=(p+q)/2,L=q-p,X=x+(hor?m:dx*(half-.05)),Z=z+(hor?dz*(half-.05):m);o.rail?.(b,X,Z,hor,L);if(!still){solidBox(X,Z,hor?L:.1,hor?.1:L,y,y+1.05);if(o.bars)cols[cols.length-1].thin=1}};
    if(lad){put(-half,-.42);put(.42,half)}else put(-half,half)}
  ladder(b,x-s*(half+.45),z-k*(half+.45),a,g,y,[x-s*(half-.55),z-k*(half-.55)],c)}

function buildTowers(K){
  const{at,crate}=K,k=outKit(K),{frame,level,rect,put,wall,walls,ring,lamp,indoors,spot,cab,fridge,counter,locker,med,J,words,sign,tn,F,Q}=k,tk=towerKit(k),{storey,plate,rail,stairwell,shaft,shut,tower,crew,cover}=tk,piece=pieces.add,iw='#b9bab0',io={T:.16,trim:'#8a7a62'};
  const radio=(u,v,ry)=>put(u,v,ry,1.5,.8,.95,b=>{b.box(0,.74,0,1.5,.04,.72,'#3f4748');b.box(0,.37,.3,1.5,.72,.04,'#4f585a');for(const s of[-1,1])b.box(s*.73,.37,0,.04,.72,.66,'#4f585a');b.box(0,.86,.2,1.44,.22,.3,'#2c3335',0,-.25);for(let i=0;i<9;i++)b.box(-.62+i*.155,.9,.05,.07,.05,.012,['#c5332a','#d3ab3c','#6f9a6a'][i%3],0,-.25);b.cyl(-.45,.79,-.15,.03,.05,.06,'#1b1f22',8);b.box(-.45,.88,-.15,.02,.16,.02,'#1b1f22',0,.4);b.box(.35,.765,-.18,.3,.01,.22,'#d9d4c2',.3)});
  const scope=(u,v,ry)=>put(u,v,ry,.8,.85,1.1,b=>{b.box(0,.45,0,.78,.9,.78,'#4f585a');b.box(0,.95,-.02,.78,.2,.8,'#3a4345',0,-.2);b.cyl(0,1.06,-.03,.3,.3,.03,'#1f3a2c',20,1,-.2);b.cyl(0,1.08,-.03,.2,.2,.02,'#2b5a3f',20,1,-.2)});

  // ================= the control tower =================
  piece(546,56,14,()=>frame(540,50,12,12,'e',()=>{const hole=[3.62,8.38,3.62,8.38],C='#c9ccc4',Y=CTRL,T=tower(0,12,0,12,Y),sh={trim:'#8fa0a6'};
    const door=[[5,7,'d']],side=[[5,7,'w']];
    shaft(3.5,8.5,3.5,8.5,Y[0],Y[1]-Y[0]-.25,C,door,sh);
    storey(Y[1],12,12,0,hole,{col:C,trim:'#8fa0a6',floor:'#8f918a',f:[[2,4,'w'],[8,10,'w']],b:[[2,4,'w'],[8,10,'w']],l:[[2,4,'w'],[8,10,'w']],r:[[5,7,'w']]});
    shaft(3.5,8.5,3.5,8.5,Y[1],2.8,C,door,sh);
    plate(0,12,0,12,hole,'#6e6d67',Y[2]);for(const[a,b,c,d]of[[0,12,0,.2],[0,12,11.8,12],[0,.2,.2,11.8],[11.8,12,.2,11.8]])level(Y[2],()=>rect(a,b,c,d,F-.25,F+1,'#8fa0a6',true));
    for(const i of[2,3,4])shaft(3.5,8.5,3.5,8.5,Y[i],2.8+(i===4?0:.25),C,i===2?door:[[5,7,'w']],{...sh,l:side,r:side,b:i===3?side:[]});
    for(const i of[3,4])level(Y[i],()=>rect(3.3,8.7,3.3,8.7,F-.2,F-.02,'#8fa0a6'));
    // under the cab: brackets, then the rest room
    level(Y[5],()=>{for(const s of[2.4,6,9.6])for(const[e,g]of[[.5,3.38],[11.5,8.62]]){rect(Math.min(e,g),Math.max(e,g),s-.12,s+.12,F-.75,F-.25,'#8d9490');rect(s-.12,s+.12,Math.min(e,g),Math.max(e,g),F-.75,F-.25,'#8d9490')}});
    storey(Y[5],12,12,.3,hole,{H:2.92,col:'#dcdcd4',trim:'#8fa0a6',floor:'#6f7a72',f:[[3,5,'w'],[7,9,'w']],b:[[3,5,'w'],[7,9,'w']],l:[[3,5,'w']],r:[[7,9,'w']]});
    shaft(3.5,8.5,3.5,8.5,Y[5],2.92,C,door,sh);
    // the cab: glass all round, a door out to the balcony
    plate(0,12,0,12,hole,'#5f6b66',Y[6]);level(Y[6],()=>{const H=2.9,g=[[2,4.8],[7.2,10]];
      for(const[hor,f,gap]of[[true,1.5,0],[true,10.5,1],[false,1.5,0],[false,10.5,0]]){const B=(a,b,y0,y1,c,t,h)=>hor?rect(a,b,f-t/2,f+t/2,y0,y1,c,h):rect(f-t/2,f+t/2,a,b,y0,y1,c,h);
        for(const[a,b]of gap?[[1.5,5],[7,10.5]]:[[1.5,10.5]]){B(a,b,F-.1,F+.8,'#dcdcd4',.24,true);if(!still){B(a,b,F+.8,H-.3,null,.1,true);cols[cols.length-1].thin=1}const m=Math.round((b-a)/1.75);for(let i=0;i<=m;i++)B(a+(b-a)*i/m-.06,a+(b-a)*i/m+.06,F+.8,H-.3,'#dcdcd4',.14);
          for(let i=0;i<m;i++)if(hash(i+f,a+(hor?3:9))<.22)B(a+(b-a)*i/m+.06,a+(b-a)*i/m+.06+.5*(b-a)/m,F+.8,F+1.15,'#3d5059',.02)}
        B(1.38,10.62,H-.3,H,'#dcdcd4',.3)}
      rect(.9,11.1,.9,11.1,H,H+.35,'#dcdcd4',true);rect(1.3,10.7,1.3,10.7,H+.35,H+.45,'#6e6d67');indoors(()=>rect(1.6,10.4,1.6,10.4,H-.03,H-.005,tn('#b4c0f2',1.6)));
      put(6,6,0,0,0,0,b=>{b.cyl(2.4,H+2.9,2.4,.05,.08,5,'#9a9d98',6);b.ball(2.4,H+5.4,2.4,.16,'#c5332a',1,1,1);b.cyl(-1.6,H+1.1,-1,.3,.3,1.4,'#8d9490',8);b.box(-1.6,H+2.1,-1,3,.9,.2,'#a8382a',.6);for(const s of[-1,1])b.cyl(s*3,H+1.3,-3,.03,.03,1.9,'#9a9d98',5)})});
    stairwell(T,...hole,Y,{col:'#98958a',cover:'#5f6b66',openTop:1,n:['G','1','2','3','4','5']});
    for(const[a,b,c,d]of[[.03,11.97,.03,.09],[.03,11.97,11.91,11.97],[.03,.09,.1,11.9],[11.91,11.97,.1,11.9]])rail(a,b,c,d,Y[6]);
    cover(0,12,0,12,Y[2]-.2);cover(3.4,8.6,3.4,8.6,Y[6]);cover(1,11,1,11,Y[6]+3);cover(.5,11.5,.5,11.5,Y[6]-.1);
    // 1: the radar room and the office
    level(Y[1],()=>{indoors(()=>{for(const[u,v]of[[2,6],[10,6],[6,10]])lamp(u,v,F+2.77);scope(1.1,4.6,Q);scope(1.1,6.2,Q);J.office(2.1,4.6,-Q);J.office(2.1,6.2,-Q);J.board(.63,7.8,Q,1.6,1,'#26343a');J.desk(3,11.05,Math.PI,1.6);J.office(3,10.1,0);J.desk(8.9,11.05,Math.PI,1.6);J.office(8.9,10.1,0);
        locker(1.5,.95,0);cab(4.4,.9,0,'cupboard');J.table(8,1.5,0,1.3,.8,2);cab(11.1,3.4,-Q,'cupboard',1.2,.5,1.9,'#6f7a72',true);locker(11.05,9.4,-Q);J.plant(11,11);J.litter(1,3.2,1,11,9);J.litter(8.8,11,1,11,9);J.blood(10,5.4,1)});spot(10,7.4,'mil');spot(2.4,2.4)});crew(T,Y[1],[2,8.6],[10,2.4],[10,8]);
    level(Y[2],()=>{k.aircon(2,2,F);k.aircon(2,9.6,F);J.litter(1,3,1,11,8)});
    level(Y[3],()=>indoors(()=>J.litter(4,8,7.3,8.2,6)));level(Y[4],()=>indoors(()=>{J.blood(5,7.6,.8);J.litter(4,8,7.3,8.2,5)}));
    // 5: where the controllers slept and ate
    level(Y[5],()=>{indoors(()=>{lamp(6,2.1,F+2.89);lamp(6,9.9,F+2.89);J.sofa(1.45,5.9,Q);J.bunk(10.5,2.4,0);J.bunk(10.5,5,0);fridge(1.4,10.65,Math.PI);counter(2.5,10.68,Math.PI);J.table(8.4,10.3,0,1.2,.7,2);locker(3.1,1.25,0);med(4.9,1.2,0);cab(7.2,1.25,0,'wardrobe');J.litter(1.4,10.6,1.3,3.2,12)});spot(6.2,9.3);spot(9.4,7.6,'med')});crew(T,Y[5],[2.3,8.4],[9.6,8.2]);
    // the top: desks that look out over the runway
    level(Y[6],()=>{radio(3,9.9,0);J.office(3,9,0);radio(9,9.9,0);J.office(9,9,0);radio(9.97,5.4,Q);scope(9.98,7.3,Q);radio(2.03,5.2,-Q);locker(5.2,1.95,0);cab(7.2,1.95,0,'armory',1.42,.5,1.9,'#4a4f46',true);J.litter(2,10,9,9.6,7);J.blood(8.8,8.9,.9);spot(6,9.4,'mil');spot(2.6,7.6,'mil');
      rect(.6,1,5.4,6.6,F,F+.42,'#6a5a3c',true)});crew(T,Y[6],[9.2,8.8],[2.7,8.6])}));

  // ================= Meridian House =================
  const M=blds.find(b=>b[3]===26&&b[4]===26&&b[0]==='n');
  if(M){const[,x,z]=M;piece(x+13,z+13,20,()=>frame(x,z,26,26,'n',(w,d)=>{const hole=[14.62,18.38,1.62,7.38],Y=MERI,T=tower(0,26,0,26,Y),con='#a5a69e',g3=a=>[[a+1,a+7,'g',2.5],[a+8,a+15,'g',2.5],[a+16,a+22,'g',2.5]],gl=L=>L.map(q=>[...q,'g',2.5]);      // inner walls end between the windows, so floors with rooms have their own
    shaft(14.5,18.5,1.5,7.5,Y[0],Y[1]-Y[0]-.25,con,[[15,17,'d']]);
    for(let i=1;i<=13;i++){const open=MOPEN.includes(i);if(open)storey(Y[i],w,d,1,hole,{col:'#6f7c84',trim:'#8fa0a6',floor:i===13?'#6b4a38':i===7?'#77736a':'#7d858a',f:i===2?gl([[2,8],[12,16],[17,23]]):i===13?gl([[2,8],[9,12],[13,16],[17,23]]):g3(1),b:gl([[2,8],i===2?[11,13]:[9,13],[20,24]]),l:i===2?gl([[2,7],[9,16],[18,23]]):i===13?gl([[2,8],[9,15],[17,23]]):g3(1),r:g3(1)});
      shaft(14.5,18.5,1.5,7.5,Y[i],3.05-.25,con,open?[[15,17,'d']]:[],{skip:open?'b':''});if(!open)shut(16.5,7.38,Y[i],'#7a3a30',Math.PI)}
    // the roof: a stairhead with a door
    plate(1.2,w-1.2,1.2,d-1.2,hole,'#6e6d67',Y[14],.15);shaft(14.5,18.5,1.5,7.5,Y[14],2.7,con,[[15,17,'d']]);level(Y[14],()=>{rect(14.2,18.8,1.2,7.8,F+2.57,F+2.75,'#8fa0a6',true);for(const[a,b,c,e]of[[1,25,1,1.3],[1,25,24.7,25],[1,1.3,1.3,24.7],[24.7,25,1.3,24.7]])rect(a,b,c,e,F-.1,F+1.05,'#8fa0a6',true)});
    stairwell(T,...hole,Y,{col:'#98958a',n:['G',1,2,3,4,5,6,7,8,9,10,11,12,13],cover:'#98958a'});cover(1,25,1,25,Y[14]-.1);cover(14.4,18.6,1.4,7.6,Y[14]+2.7);
    const lamps=()=>{for(const u of[5,13,21])for(const v of[9,15,21])lamp(u,v,F+2.77);lamp(6,4,F+2.77)};
    const desks=(u,v)=>{J.desk(u,v,0,1.5);J.office(u,v-.85,0);J.desk(u,v+1.5,Math.PI,1.5);J.office(u,v+2.35,Math.PI);put(u,v+.75,0,1.7,.06,1.3,b=>b.box(0,.65,0,1.7,1.3,.05,'#55707f'))};
    // 1: an open office
    level(Y[1],()=>{indoors(()=>{lamps();for(const u of[4.5,8.5,20.5])for(const v of[10.5,15.5,20.5])if(hash(u,v)<.85)desks(u,v);for(const v of[12,18]){J.seats(14,v,Q,4);}cab(2.1,4,Q,'cupboard',1.2,.5,1.9,'#6f7a72',true);cab(2.1,5.5,Q,'cupboard',1.2,.5,1.9,'#6f7a72',true);locker(5,2,0);J.desk2(16.5,10,0,4);J.plant(12.5,8);J.plant(23.6,23.6);J.plant(2.3,23.6);cab(23.9,4,-Q,'wardrobe');J.toilet(21,2,0);J.litter(2,24,8,24,44);J.blood(13,20,1.2)});spot(11,9);spot(22.8,18.2);spot(6.5,18.3)});crew(T,Y[1],[12,15],[18,20],[6.5,7.5],[22.5,9]);
    // 2: canteen and two meeting rooms
    level(Y[2],()=>{wall(false,10.5,1.5,7.5,2.8,iw,[],io);wall(true,7.5,1.5,10.5,2.8,iw,[[5,7,'d']],io);wall(true,17.5,1.5,11.5,2.8,iw,[[5,7,'d']],io);wall(false,11.5,17.5,24.5,2.8,iw,[],io);
      indoors(()=>{lamps();J.table(6,4.3,0,4,1.3,4);J.board(1.63,4.5,Q,2.6,1.2,'#e6e4da','#2f4f86');J.table(6,21,0,5,1.4,4);J.board(1.63,21,Q,2.6,1.2,'#e6e4da','#a8443a');for(const u of[15,19,22.6])for(const v of[11,15,19])J.table(u,v,0,1.3,.9,4);for(let i=0;i<4;i++)counter(14.4+i*1.16,23.9,Math.PI);fridge(13.1,23.9,Math.PI);fridge(20,23.9,Math.PI);J.stove(19.2,23.95,Math.PI);J.worktop(16.4,21.9,0,5);J.plant(2.4,9);J.sofa(3.4,15.8,0);J.low(3.4,14.6,0);J.litter(2,24,8,24,40);J.blood(18,13,1)});spot(8,10.5);spot(3,19);spot(12.9,21.4);spot(9.4,2.8)});crew(T,Y[2],[9,12],[17,13],[6,18.8],[21,21.5]);
    // 7: people lived here for a while, high above the streets
    level(Y[7],()=>{indoors(()=>{lamps();for(const[u,v,q]of[[3,10,0],[5.2,10,0],[7.4,10,0],[3,21,Math.PI]])J.bunk(u,v,q);for(const[u,v,c]of[[10,20,'#7a4f45'],[12,21,'#55707f'],[14.2,20.2,'#5f6e50']])put(u,v,.3,0,0,0,b=>{b.box(0,.06,0,.8,.12,1.9,'#b7b19d');b.box(0,.14,.25,.82,.06,1.3,c);b.bev(0,.17,-.72,.5,.1,.3,'#dcd6c6')});
        for(const[u,v,r]of[[12.6,8.4,.1],[19.6,8.6,-.15]])put(u,v,r,1.6,.8,1.5,b=>{b.box(0,.4,0,1.6,.75,.75,'#8a7a5a');b.box(.1,1.1,0,1.4,.65,.7,'#7d6a4e',.1)});
        J.table(20,18,0,2,.9,4);J.sofa(22.9,14,-Q);J.sofa(20.4,14.1,Q);J.low(21.7,14,Q);med(2.1,5,Q);locker(5,2,0);cab(7.6,2,0,'trunk',1.4,.55,1.9,'#7b4a30');cab(23.9,20,-Q,'cupboard');cab(23.9,10,-Q,'wardrobe');fridge(11,2.05,0);J.stove(12.2,2,0);J.litter(2,24,8,24,60);J.blood(16,12,1.4)});words(20,24.37,F+1.9,Math.PI,'DO NOT GO DOWN',3,.5,'#6f7c84','#d9d2c0');spot(9,13,'med');spot(17.6,19.6);spot(4.4,16.5,'mil');spot(22,22.2)});crew(T,Y[7],[14,14],[9,17]);
    // 13: the top floor, for the few
    level(Y[13],()=>{wall(true,8.5,1.5,13.5,2.8,'#7a5f48',[[6,8,'d']],io);wall(false,13.5,1.5,8.5,2.8,'#7a5f48',[],io);wall(false,12.5,15.5,24.5,2.8,'#7a5f48',[],io);wall(true,15.5,1.5,12.5,2.8,'#7a5f48',[[6,8,'d']],io);
      indoors(()=>{lamps();J.desk(6.5,4,0,2);J.office(6.5,2.9,0);J.chair(5.8,5.2,Math.PI);J.chair(7.2,5.2,Math.PI);cab(2.1,3.4,Q,'vault',1.3,.6,1.6,'#4a4f50');cab(12.9,4,-Q,'wardrobe',1.2,.55,1.9,'#5a3d28');J.rug(6.5,5,5,4);J.plant(12.6,7.6);J.plant(2.3,7.6);
        J.table(7,20,0,6,1.6,0);for(const u of[4.6,6.2,7.8,9.4])for(const s of[-1,1])J.office(u,20+s*1.25,s<0?0:Math.PI);J.board(1.63,20,Q,3,1.3,'#26282a','#8fc0a0');
        J.sofa(16,22.8,Math.PI,2.4);J.sofa(20,22.8,Math.PI,2.4);J.low(18,21,0,1.4);J.rug(18,21.4,6,4);J.bar(20.5,12,Q,4);cab(23.9,12.4,-Q,'cupboard',1.2,.55,1.9,'#5a3d28');fridge(23.85,10.6,-Q);J.desk2(16.5,10.5,0,3.4);J.plant(13.4,23.7);J.litter(2,24,9,24,26);J.blood(8,12,1)});spot(9.6,6.6,'mil');spot(4,17.4);spot(18,19.2);spot(22,8.4,'med')});crew(T,Y[13],[9,11.5],[18,15],[7,6.8]);
    level(Y[14],()=>{for(const[u,v]of[[5,6],[5,9.5],[9.5,6],[20,20]])k.aircon(u,v,F);for(const[u,v,s]of[[22.3,5,3],[8,20,2.6]])put(u,v,0,s,s,1.6,b=>{b.box(0,.7,0,s,1.4,s,'#8b918c');for(let i=0;i<5;i++)b.box(0,.3+i*.22,s/2+.01,s-.3,.06,.02,'#5a6064')});rect(11,15,14,18,F,F+.012,'#d9d2c0');words(13,24.69,F+.6,Math.PI,'ALIVE UP HERE',3,.5,'#8fa0a6','#a8281e');J.litter(3,23,8,23,16);spot(13,13,'mil');spot(21.6,22.6);cab(13.4,3.4,-Q,'locker',1.42,.5,1.9,'#5c6862',true)});crew(T,Y[14],[17,12])}))}

  // ================= the town hall and its clock tower =================
  const N=blds.find(b=>b[3]===32&&b[4]===18&&b[0]==='s');
  if(N){const[,x,z]=N;piece(x+16,z+9,21,()=>frame(x,z,32,18,'s',(w,d)=>{const A=[17.62,21.38,.62,6.38],B=[13.62,18.38,7.62,12.38],Y=HALL,T=tower(0,32,0,18,Y),C='#cbbf9f',tr='#e6dfcb',con='#b9ae92',W=(a,b)=>{const L=[];for(let i=a;i+2<=b;i+=3)L.push([i,i+2,'w']);return L};
    shaft(17.5,21.5,.5,6.5,Y[0],Y[1]-Y[0]-.25,con,[[18,20,'d']],{skip:'br'});
    for(const i of[1,2]){storey(Y[i],w,d,0,A,{col:C,trim:tr,floor:i===1?'#7a5f45':'#8a8272',f:W(2,31).map(q=>q[0]===20?[19.5,21.3,'w']:q),b:[...W(2,17),...W(23,31)],l:W(2,17),r:W(2,17)});shaft(17.5,21.5,.5,6.5,Y[i],2.8,con,[[18,20,'d']],{skip:'b'})}
    stairwell(T,...A,Y.slice(0,3),{col:'#a9a293',n:['G','1']});
    // the clock tower stands on the second floor
    shaft(13.5,18.5,7.5,12.5,Y[2],2.85,con,[[15,17,'d']]);
    plate(.3,w-.3,.3,d-.3,B,'#6e6d67',Y[3],.14);level(Y[3],()=>{for(const[a,b,c,e]of[[0,w,0,.3],[0,w,d-.3,d],[0,.3,.3,d-.3],[w-.3,w,.3,d-.3]])rect(a,b,c,e,F-.3,F+1,tr,true)});
    shaft(13.5,18.5,7.5,12.5,Y[3],3.05,C,[[15,17,'d']],{trim:tr,l:[[9,11,'w']],r:[[9,11,'w']]});
    shaft(13.5,18.5,7.5,12.5,Y[4],3.05,C,[],{trim:tr});level(Y[4],()=>{rect(13.2,18.8,7.2,12.8,F-.15,F+.05,tr);
      put(16,10,0,0,0,0,b=>{const M0=b.M.clone();for(let i=0;i<4;i++){b.M=M0.clone().multiply(mat4(0,0,0,1,1,1,i*Q));b.cyl(0,1.45,2.66,1.3,1.3,.1,'#e9e4d2',20,1,Q);for(let j=0;j<12;j++)b.box(Math.sin(j*.5236)*1.12,1.45+Math.cos(j*.5236)*1.12,2.72,.07,.16,.02,'#26282a',0,0,-j*.5236);b.box(0,1.8,2.73,.09,.85,.03,'#26282a');b.box(.28,1.45,2.73,.6,.09,.03,'#26282a')}b.M=M0})});
    // the belfry: open on all sides
    level(Y[5],()=>{rect(13.1,18.9,7.1,12.9,F-.2,F,tr);for(const u of[13.5,18.5])for(const v of[7.5,12.5])rect(u-.3,u+.3,v-.3,v+.3,F,F+3,C,true);for(const[a,b,c,e]of[[13.8,18.2,7.38,7.62],[13.8,18.2,12.38,12.62],[13.38,13.62,7.8,12.2],[18.38,18.62,7.8,12.2]]){rect(a,b,c,e,F,F+.95,C,true);rect(a,b,c,e,F+.95,F+1.02,tr);rect(a,b,c,e,F+2.5,F+3,C)}
      rect(13,19,7,13,F+3,F+3.3,tr,true);put(16,10,0,0,0,0,b=>{b.add(new THREE.ConeGeometry(4.1,4.2,4),mat4(0,F+5.3,0,1,1,1,Math.PI/4),'#4f6a5f');b.cyl(0,F+8.1,0,.04,.05,2,'#3a3c3c',6);
        b.box(0,2.95,0,4.8,.18,.2,'#5a3d28');b.loft([[1.75,.62,.62,0],[1.9,.5,.5,0],[2.3,.36,.36,0],[2.6,.28,.28,0],[2.72,.1,.1,0]],'#a8843a',14);b.cyl(0,1.72,0,.06,.06,.3,'#3a3c3c',7);b.cyl(0,2.8,0,.05,.05,.25,'#3a3c3c',7)},0)});
    stairwell(T,...B,Y.slice(2),{col:'#8a6a48',spine:'#8d7a5a',from:2,cover:'#8a6a48'});cover(0,w,0,d,Y[3]-.1);cover(13.4,18.6,7.4,12.6,Y[5]);cover(13,19,7,13,Y[5]+3);
    // 1: the council
    level(Y[1],()=>{wall(false,10.5,.5,17.5,2.8,'#c9bfa2',[[8,10,'d']],io);wall(false,21.5,6.5,17.5,2.8,'#c9bfa2',[[8,10,'d']],io);
      indoors(()=>{for(const u of[5.5,16,27])for(const v of[4.5,13])lamp(u,v,F+2.77);J.desk(5,3.6,0,2);J.office(5,2.6,0);J.chair(4.3,4.9,Math.PI);J.chair(5.8,4.9,Math.PI);J.rug(5,5,5,3.6);cab(1.1,6,Q,'wardrobe',1.2,.55,1.9,'#5a3d28');cab(9.9,3.6,-Q,'vault',1.3,.6,1.6,'#4a4f50');J.sofa(3,16.6,Math.PI);J.low(3,15.2,0);J.plant(1.1,16.9);cab(7.4,16.9,Math.PI,'cupboard');
        J.table(27,9,Q,7,1.8,0);for(const v of[6.4,7.9,9.4,10.9])for(const s of[-1,1])J.office(27+s*1.4,v,-s*Q);J.board(31.37,9,-Q,3,1.3,'#2f4a3c');cab(24,1,0,'cupboard',1.5,.55,1.9,'#6f7a72',true);cab(30,1,0,'cupboard',1.5,.55,1.9,'#6f7a72',true);J.plant(31,16.9);J.seats(16,15.6,Math.PI,4,'#6a4450');J.seats(12.6,16.9,Math.PI,4,'#6a4450');J.desk2(14,9,0,3.4);J.litter(1,31,1,17,40);J.blood(16,12,1.2)});spot(7.6,8);spot(25,14.4);spot(13,5.6)});crew(T,Y[1],[6,11],[16,13],[24.4,5],[13,3]);
    // 2: the archive, and the way on up
    level(Y[2],()=>{wall(false,10.5,.5,17.5,2.8,'#c9bfa2',[[13,15,'d']],io);wall(false,21.5,6.5,17.5,2.8,'#c9bfa2',[[13,15,'d']],io);
      indoors(()=>{for(const u of[5.5,27])for(const v of[4.5,13])lamp(u,v,F+2.77);lamp(13,4,F+2.77);lamp(20.5,11,F+2.77);for(const v of[3,6,9]){for(const u of[3,7])put(u,v,0,3,.7,2.1,b=>{b.box(0,1.05,0,3,2.1,.05,'#6f6a5a');for(const y of[.1,.75,1.4,2.05])b.box(0,y,0,3,.04,.7,'#8a8272');for(let i=0;i<16;i++)b.box(-1.38+(i%8)*.39,.33+(i>>3)*.65,(i%2?.16:-.16),.3,.4,.3,tn(['#a8895c','#8a7a5a','#9a948a'][i%3],.85+hash(i,v)*.25))})}
        J.desk(4,13.4,0,1.6);J.office(4,12.5,0);cab(1.1,15.4,Q,'cupboard',1.5,.55,1.9,'#6f7a72',true);locker(9,16.9,Math.PI);J.desk(26,3,0,1.6);J.office(26,2,0);J.desk(29.6,3,0,1.6);J.office(29.6,2,0);J.desk(26,8.5,0,1.6);J.office(26,7.6,0);cab(31,11,-Q,'cupboard');cab(24,16.9,Math.PI,'trunk',1.4,.55,1.9,'#7b4a30');J.plant(31,16.8);J.table(12.6,3,0,1.3,.8,2);J.litter(1,31,1,17,46);J.blood(21,14,1)});spot(9.4,11.4);spot(28,13.6,'med');spot(12.4,7)});crew(T,Y[2],[6,11],[20.6,15],[27,12]);
    level(Y[3],()=>{k.aircon(5,5,F);k.aircon(27,12,F);J.litter(2,12,2,16,10);spot(10,10)});
    level(Y[5],()=>{spot(14.5,11.6,'mil')});crew(T,Y[3],[8,14])}))}

  // ================= watchtowers: what the guards left =================
  const up=(x,z,y,list)=>{if(!still)for(const[dx,dz,q]of list)loot.push({x:x+dx,z:z+dz,k:q,y})};
  for(const[i,t]of WATCH.entries()){const L=()=>{up(t.x,t.z,t.y,t.loot);if(t.cab)frame(t.x-2.5,t.z-2.5,5,5,t.cab>0?'e':'w',()=>level(t.y,()=>{locker(1.4,.6,0);put(3.9,1,0,.36,.36,.45,b=>{b.cyl(0,.42,0,.18,.18,.05,'#6d4c30',10);for(let j=0;j<3;j++)b.cyl(Math.sin(j*2.09)*.11,.2,Math.cos(j*2.09)*.11,.02,.02,.4,'#5a3d28',5)})}));if(t.lock)frame(t.x-t.half,t.z-t.half,t.half*2,t.half*2,'s',()=>level(t.y,()=>{const e=t.half*2;t.lock==='x'?locker(.45+.02,e/2+(i%2?.5:-.5),Q):locker(e-.47,e/2,-Q);if(t.stool)put(e*.62,e*.3,0,.36,.36,.45,b=>{b.cyl(0,.42,0,.18,.18,.05,'#6d4c30',10);for(let j=0;j<3;j++)b.cyl(Math.sin(j*2.09)*.11,.2,Math.cos(j*2.09)*.11,.02,.02,.4,'#5a3d28',5)})}))};
    Math.max(Math.abs(t.x),Math.abs(t.z))>MID?piece(t.x,t.z,4,L):L()}
}
const WATCH=[];       // every small tower: {x,z,y,half,loot:[[dx,dz,kind]],lock: which side a locker stands on}
