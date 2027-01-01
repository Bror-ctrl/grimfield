// ---------- homes that are not a plain box: wings that make an L or a T, fireplaces with their chimneys, gables and dormers ----------
// A house keeps its four old walls, windows and search boxes, and as many doors, so saved worlds still fit. What is new is built onto it: a wing
// is one more room, behind the house or (where the neighbours are far off) beside a gable end, reached through a doorway in that wall.
// A wing at the back takes the back door with it: the old doorway leads into the wing and the door itself is in the wing's far wall.
// Wings have no search boxes.
// Which house gets which wing is written down in SHAPES (there has to be room for it), so it is the same on every PC.
const SHAPES={'-62,-16':'b','-44,-16':'b','40,-16':'b','60,-16':'b','-62,16':'b','-44,16':'b','-24,16':'+','60,16':'b','-16,44':'-','-16,66':'+b','16,44':'-b','16,66':'b','-16,-46':'+','16,-46':'+b','-16,-68':'b','-85,85':'b','-300,-12':'+','-330,-10':'-','-358,-16':'+b','-300,-168':'+-','-344,-174':'b','-262,-150':'+-','-48,-300':'+','-78,-300':'-','-290,258':'+b','-17,252':'-','-17,274':'b','13,250':'-b','13,272':'+','40,290':'b','62,290':'b','84,290':'+b','282,282':'+-','306,282':'b','330,284':'+','354,282':'-','350,322':'b','368,316':'+b','352,31':'+-','-702,446':'-','-684,446':'b','-666,446':'b','-632,446':'-b','-614,446':'b','-596,446':'b','-578,446':'b','-560,446':'b','-542,446':'+','-702,726':'b','-684,726':'b','-666,726':'b','-648,726':'b','-630,726':'b','-612,726':'b','-594,726':'b','-576,726':'b','-558,726':'b','-540,726':'+b','-506,478':'-','-506,496':'b','-506,542':'-b','-506,560':'+','-506,604':'b','-506,622':'+b','-506,666':'-','-506,684':'b','-62,-630':'-b','-44,-630':'b','-26,-632':'+','52,-620':'b','70,-618':'+b','-62,-590':'-','-44,-590':'b','66,-582':'+','48,-642':'b','168,640':'+'};      // "x,z": where the wings are: '+' and '-' at the gable ends (+a and -a of the house), 'b' at the back
const WINGD=4;                  // how far a wing reaches out
// the four wings a home can have, before the plan is mirrored: by plan (v) and end (u). t: from, to. door: in the old wall
const WINGS=[
  {1:{room:'dining',t:[0,5],door:[1,3],table:[2.2,1.35]},'-1':{room:'study',t:[-5,0],door:[-3,-1]}},
  {1:{room:'sunroom',t:[-2,2],door:[-2,0],win:-3},'-1':{room:'dining',t:[-5,0],door:[-3,-1],win:2,table:[-2.3,-3.2]}}];
const inWing=(h,x,z,m=0)=>!!h.wings&&h.wings.some(w=>x>w[0]-m&&x<w[1]+m&&z>w[2]-m&&z<w[3]+m);
// the wing behind the house, by plan (v). a: from, to, before mirroring. It holds the old back door's place
const BACKS=[{room:'dining',a:[0,5]},{room:'study',a:[-2,3]}];
let laterShapes=[];             // outside work of the houses near the middle, done when everything random has been placed
function homeShape(P,x,z,L,D,v,m){
  const have=SHAPES[x+','+z]||'',wing=[null,null];let back=null;
  if(have.includes('b')){const B=BACKS[v],a=B.a.map(q=>q*m).sort((p,q)=>p-q);back={room:B.room,a,door:P.back[1]}}
  for(const s of[1,-1])if(have.includes(s>0?'+':'-')){const u=s*m,g={...WINGS[v][u],s};wing[s>0?0:1]=g;
    // the middle of the front or back projects no further than one metre past the old wall
    g.t=[Math.max(g.t[0],-D/2-1),Math.min(g.t[1],D/2+1)];if(g.table)P.table=[g.table[0]*m,g.table[1]]}
  // the fireplace is in the living room: on the far wall of a wing there, or on the old gable end
  const u=v?1:-1,s=u*m,g=wing[s>0?0:1],fire={s,t:g?(g.t[0]+g.t[1])/2:v?-.5:-2,a:L/2+(g?WINGD:0)-.24};
  return{wing,back,fire,roof:Math.floor(hash(x*.37,z*.53)*3)}}

function shapeHouse(HS,h){
  const{b:inB,x,z,W,ns,L,D,H,wall,top,trim,rowH,dw,rh,tint,at}=h,l=L/2,d=D/2,home=dw.home;
  // a box from corner to corner of the plan (a along the front, t towards the back). hit: also solid
  const rect=(b,a0,a1,t0,t1,y0,y1,c,hit)=>{const[x0,z0]=W(a0,t0),[x1,z1]=W(a1,t1),X=(x0+x1)/2,Z=(z0+z1)/2,wd=Math.abs(x1-x0),dp=Math.abs(z1-z0);
    if(wd<.002||dp<.002||y1-y0<.002)return;if(c)b.box(X,(y0+y1)/2,Z,wd,y1-y0,dp,c);if(hit)solidBox(X,Z,wd,dp,y0,y1)};
  // a gable roof: its ridge along a (alongA) or along t, len long, span wide each way, rise high, standing on y
  const gable=(b,a,t,y,alongA,len,span,rise,ends)=>{const[X,Z]=W(a,t),rows=Math.max(2,Math.round(Math.hypot(rise,span)/.75)),an=Math.atan2(rise,span),sl=Math.hypot(rise,span)/rows,n=Math.max(1,Math.round(len/2));
    b.M=mat4(X,y,Z,1,1,1,alongA===ns?0:Math.PI/2);
    if(ends)b.roof(0,0,0,len-ends,rise-.12,span*2-.7,tint(wall,.85));
    for(const s of[-1,1]){for(let k=0;k<rows;k++){const q=(k+.5)/rows;for(let j=0;j<n;j++)b.box((j-(n-1)/2)*len/n,rise*(1-q)+.06,s*span*q,len/n+.01,.09,sl*1.16,tint(top,.78+hash(k*3+j,x+s+a)*.36),0,s*(an-.07))}
      for(const e of[-1,1])b.box(e*(len/2),rise/2+.02,s*span/2,.09,.16,Math.hypot(rise,span),trim,0,s*an)}
    b.box(0,rise+.1,0,len,.1,.28,tint(top,.7));b.M=null};
  const dress=b=>{                                            // on the main roof: a gable over the front, or two dormers
    const sp=d+.55,at2=t=>H+rh*(1-Math.abs(t)/sp);
    if(HS.roof===1){const a=HS.fire.s*-(l-2),hw=1.55,rise=rh*.72;rect(b,a-hw+.35,a+hw-.35,-d,-d+.24,H,H+.14,trim);
      gable(b,a,-d/2-.22,H+.06,false,d+.5,hw+.3,rise,.5);for(const[u,v]of[[-.3,.3]])rect(b,a+u,a+v,-d-.2,-d-.17,H+.28,H+.7,'#33444c')}
    else if(HS.roof===2)for(const s of[-1,1]){const a=s*(l-2.6),t=-sp*.55,y=at2(t),c=tint(wall,.9);
      rect(b,a-.55,a+.55,t-.08,t+1.1,y-.35,y+.72,c);rect(b,a-.34,a+.34,t-.1,t-.08,y+.06,y+.6,'#33444c');rect(b,a-.025,a+.025,t-.12,t-.1,y+.06,y+.6,trim);rect(b,a-.42,a+.42,t-.14,t-.06,y-.02,y+.06,trim);
      gable(b,a,t+.55,y+.72,false,1.45,.78,.5,0)}};
  // ---- the fireplace, indoors: on the gable end of the living room ----
  const{s:fs,t:ft,a:fa}=HS.fire,F=.13,stone='#8b8880',brick=k=>tint('#80463a',.8+hash(k,x+z)*.35);
  {const A=(u0,u1,t0,t1,y0,y1,c,hit)=>rect(inB,fs*(fa-u1),fs*(fa-u0),ft+t0,ft+t1,y0,y1,c,hit);          // u: out from the wall into the room
    A(0,.72,-.85,.85,F,F+.07,'#6f6c66');                                              // the hearth
    for(const e of[-1,1])for(let i=0;i<5;i++)A(0,.36,e*.62-.14,e*.62+.14,F+i*.2,F+i*.2+.19,brick(i+e*7));
    A(0,.06,-.5,.5,F,F+1,'#17120f');for(const[u,t0,y]of[[.1,-.34,.07],[.2,-.28,.07],[.15,-.3,.17]])A(u,u+.09,t0,t0+.6,F+y,F+y+.09,'#4a3323');
    A(.28,.34,-.44,.44,F+.07,F+.12,'#2a2b2c');for(let i=0;i<5;i++)A(0,.36,-.76+i*.305,-.76+(i+1)*.3,F+1,F+1.2,brick(i+11));
    A(0,.5,-.9,.9,F+1.2,F+1.29,'#5f422b');                                            // the mantel shelf, bare
    for(let i=0;i<9;i++)A(0,.24,-.52,.52,F+1.29+i*.19,Math.min(H,F+1.29+(i+1)*.19-.012),brick(i+20));
    A(0,.4,-.78,.78,0,F+1.29,null,true)}
  // ---- the wings ----
  dw.wings=[];if(home)home.wings=dw.wings;
  // gable ends that are built against: nothing is hung or painted there
  dw.busy=[HS.fire.s,...HS.wing.filter(Boolean).map(g=>g.s)].map(s=>ns?(s>0?'e':'w'):(s>0?'s':'n'));
  if(HS.back)dw.busy.push({n:'s',s:'n',e:'w',w:'e'}[dw.face]);
  const plaster='#c9c2ac';
  // every wing in its own measure: u out from the old wall, v across. A(u,v) is the same place on the plan
  const wings=[...HS.wing.filter(Boolean).map(g=>({side:true,s:g.s,v:g.t,door:g.door,room:g.room,half:d,A:(u,v)=>[g.s*(l+u),v]})),
    ...(HS.back?[{side:false,s:0,v:HS.back.a,door:[HS.back.door-1,HS.back.door+1],room:HS.back.room,half:l,A:(u,v)=>[v,d+u]}]:[])];
  const span=(g,u0,u1,v0,v1)=>{const[X0,Z0]=W(...g.A(u0,v0)),[X1,Z1]=W(...g.A(u1,v1));return[Math.min(X0,X1),Math.max(X0,X1),Math.min(Z0,Z1),Math.max(Z0,Z1)]};
  for(const g of wings){dw.wings.push(span(g,0,WINGD,g.v[0],g.v[1]));
    const[X,Z]=W(...g.A(-.12,(g.door[0]+g.door[1])/2));dw.doors.push({x:X,z:Z,hor:g.side?!ns:ns,w:g.door[1]-g.door[0],wing:true})}
  // the back door itself moves to the far wall of the wing behind
  if(HS.back&&home){const o=home.ops.filter(q=>q.k==='d').find(q=>{const[X,Z]=W(HS.back.door,d-.12);return Math.hypot((q.hor?q.c:q.f)-X,(q.hor?q.f:q.c)-Z)<.05});
    if(o){const[X,Z]=W(0,d+WINGD-.12);o.f=o.hor?Z:X}}
  const outside=()=>{
    const b=at(x,z);
    for(const g of wings){const{s,v:[t0,t1],door,room,half}=g,tm=(t0+t1)/2,mine=HS.fire.s===s;
      // a box of the wing
      const R=(u0,u1,v0,v1,y0,y1,c,hit)=>{const[a0,t0]=g.A(u0,v0),[a1,t1]=g.A(u1,v1);rect(b,a0,a1,t0,t1,y0,y1,c,hit)};
      R(0,WINGD+.15,t0-.15,t1+.15,-.11,.11,'#7b776d');R(0,WINGD-.05,t0+.05,t1-.05,.05,.13,room==='sunroom'?'#a9937a':'#7d5d3e');
      decks.push(span(g,0,WINGD,t0,t1));
      for(let u=.6;u<WINGD-.2;u+=.8)R(u,u+.03,t0+.24,t1-.24,.131,.134,'#5a4129');
      // a wall from p to q, outside walls: along a (hor: line is t, p and q are u) or along t (line is u). in: which way is indoors
      const run=(hor,line,p,q,inw,win)=>{const piece=(p,q,y0,y1)=>{if(q-p<.01)return;const bar=(y0,y1,c,k,o=0)=>hor?R(p,q,line-k/2+o,line+k/2+o,y0,y1,c):R(line-k/2+o,line+k/2+o,p,q,y0,y1,c);
            for(let r=Math.floor(y0/rowH+.001);r*rowH<y1-.001;r++){const a=Math.max(y0,r*rowH),e=Math.min(y1,(r+1)*rowH),k=(.9+hash(r,x+z)*.16)*(a<.5?.8:1);bar(a,e,tint(wall,k),.22);bar(a,a+.035,tint(wall,k*.62),.27)}
            bar(Math.max(y0,.13),y1,plaster,.02,inw*.135);hor?R(p,q,line-.12,line+.12,y0,y1,null,true):R(line-.12,line+.12,p,q,y0,y1,null,true);if(!still)cols[cols.length-1].wall=1};
          if(!win){piece(p,q,0,H);return}
          if(win==='door'){const m=(door[0]+door[1])/2;piece(p,m-1,0,H);piece(m+1,q,0,H);piece(m-1,m+1,2.3,H);
            for(const v of[m-1,m+1])hor?R(v-.07,v+.07,line-.18,line+.18,0,2.3,trim):R(line-.18,line+.18,v-.07,v+.07,0,2.3,trim);hor?R(m-1.1,m+1.1,line-.18,line+.18,2.3,2.44,trim):R(line-.18,line+.18,m-1.1,m+1.1,2.3,2.44,trim);return}
          const m=(p+q)/2,w0=m-.7,w1=m+.7;piece(p,w0,0,H);piece(w1,q,0,H);piece(w0,w1,0,1);piece(w0,w1,2.15,H);
          const fr=(a0,a1,y0,y1,k)=>hor?R(a0,a1,line-k/2,line+k/2,y0,y1,trim):R(line-k/2,line+k/2,a0,a1,y0,y1,trim);
          fr(w0-.12,w1+.12,.92,1.03,.44);fr(w0-.1,w1+.1,2.12,2.26,.36);for(const v of[w0,w1])fr(v-.07,v+.07,1,2.15,.36);fr(m-.025,m+.025,1,2.15,.07);fr(w0,w1,1.55,1.6,.07)};
      run(false,WINGD-.12,t0,t1,-1,g.side?!mine:'door');run(true,t0+.12,0,WINGD-.24,1,true);run(true,t1-.12,0,WINGD-.24,-1,true);
      // where the wing reaches past the old wall, and the old gable end seen from inside
      if(t0<-half-.01)run(false,-.12,t0+.24,-half,1,false);if(t1>half+.01)run(false,-.12,half,t1-.24,1,false);
      {const p0=Math.max(t0+.24,-half),p1=Math.min(t1-.24,half);for(const[p,q,y]of[[p0,door[0],.13],[door[1],p1,.13],[door[0],door[1],2.4]])if(q-p>.01)R(.002,.022,p,q,y,H,plaster)}
      for(const v of[t0+.08,t1-.08])R(WINGD-.21,WINGD+.05,v-.13,v+.13,0,H,trim);
      R(0,WINGD,t0,t1,H,H+.08,'#b9ae98');
      const rise=1.6;gable(b,...g.A((WINGD+.4)/2,tm),H,g.side,WINGD+.4,(t1-t0)/2+.4,rise,.6);{const r=span(g,0,WINGD,t0,t1);solidBox((r[0]+r[1])/2,(r[2]+r[3])/2,r[1]-r[0],r[3]-r[2],H,H+rise*.6)}
      // ---- what is in it. Nothing here is searched, so nothing lies on anything that looks like loot ----
      const wood='#6d4c30',dk='#4d3a2b';
      const chair=(u,v,du,dv)=>{R(u-.21,u+.21,v-.21,v+.21,F+.44,F+.49,wood);for(const e of[-.18,.18])for(const f of[-.18,.18])R(u+e-.025,u+e+.025,v+f-.025,v+f+.025,F,F+.44,wood);
        R(u-(du?.025:.2)+du*.2,u+(du?.025:.2)+du*.2,v-(dv?.025:.2)+dv*.2,v+(dv?.025:.2)+dv*.2,F+.49,F+.95,wood);R(u-.23,u+.23,v-.23,v+.23,0,F+.5,null,true)};
      const table=(u,v,wu,wv,hh,c)=>{R(u-wu/2,u+wu/2,v-wv/2,v+wv/2,F+hh-.06,F+hh,c);for(const e of[-1,1])for(const f of[-1,1])R(u+e*(wu/2-.1)-.04,u+e*(wu/2-.1)+.04,v+f*(wv/2-.1)-.04,v+f*(wv/2-.1)+.04,F,F+hh-.06,dk);R(u-wu/2,u+wu/2,v-wv/2,v+wv/2,0,F+hh,null,true)};
      const pot=(u,v)=>{R(u-.17,u+.17,v-.17,v+.17,F,F+.34,'#8a4a34',true);for(let i=0;i<6;i++){const X=(hash(i,x)-.5)*.3,Z=(hash(z,i)-.5)*.3,k=.25+hash(i,i)*.35;R(u+X-.06,u+X+.06,v+Z-.06,v+Z+.06,F+.34,F+.34+k,tint('#5c7a3a',.8+hash(i,z)*.4))}};
      const seat=(u,v,wu,wv,back,c)=>{R(u-wu/2,u+wu/2,v-wv/2,v+wv/2,F+.12,F+.4,c);const[du,dv]=back;R(u+(du?du*wu/2-.16*(du>0):-wu/2),u+(du?du*wu/2+.16*(du<0):wu/2),v+(dv?dv*wv/2-.16*(dv>0):-wv/2),v+(dv?dv*wv/2+.16*(dv<0):wv/2),F+.4,F+.9,tint(c,.85));R(u-wu/2,u+wu/2,v-wv/2,v+wv/2,0,F+.5,null,true)};
      const far=WINGD-.24,v0=t0+.24,v1=t1-.24,u=2.1;
      R(u-1.1,u+1.1,tm-1.3,tm+1.3,F+.005,F+.012,['#7a3b32','#3f5560','#6d6038'][Math.floor(hash(x,s)*3)]);          // a rug
      if(room==='dining'){table(u,tm,.95,1.7,.76,'#9a7049');for(const e of[-.45,.45]){chair(u-.75,tm+e,-1,0);chair(u+.75,tm+e,1,0)}
        if(!mine&&g.side){R(far-.46,far,tm-.9,tm+.9,F,F+.9,'#5f422b',true);R(far-.5,far,tm-.94,tm+.94,F+.9,F+.95,dk);for(const e of[-.45,0,.45])R(far-.47,far-.46,tm+e-.012,tm+e+.012,F+.1,F+.8,dk)}}
      else if(room==='study'){table(u+.3,v0+.4,1.5,.7,.76,'#6d5a44');chair(u+.3,v0+1.05,0,1);R(u+.05,u+.55,v0+.28,v0+.6,F+.76,F+.8,'#8b918c');
        seat(1.6,v1-.5,.9,.85,[0,1],'#6b4038');seat(2.75,v1-.5,.9,.85,[0,1],'#6b4038');table(2.2,v1-1.35,.7,.5,.42,'#6b4f33');if(!mine&&g.side)pot(far-.3,tm)}
      else{seat(2.2,v1-.46,1.8,.75,[0,1],'#a58846');table(2.2,v1-1.35,.9,.55,.42,'#9a7049');chair(1.1,v0+.55,0,-1);chair(2.6,v0+.55,0,-1);pot(far-.28,v0+.28);pot(far-.28,v1-.28);pot(.5,v0+.28)}}
    // ---- the chimney, up the outside of the gable end and out above the roof ----
    {const C=(u0,u1,t0,t1,y0,y1,c,hit)=>rect(b,fs*(fa+.24+u0),fs*(fa+.24+u1),ft+t0,ft+t1,y0,y1,c,hit),topY=H+rh+.75,mid=1.9;
      for(let y=0,i=0;y<topY;i++){const hh=Math.min(.3,topY-y),hw=y<mid?.8:y<mid+.6?.8-(y-mid+.3)*.6:.42,u=y<mid?.5:.4;C(-.04,u,-hw,hw,y,y+hh-.012,brick(i));y+=hh}
      C(-.06,.38,-.38,.38,topY-.35,topY,brick(99));C(-.12,.5,-.52,.52,topY,topY+.12,stone);for(const e of[-.2,.2])C(.08,.28,e-.09,e+.09,topY+.12,topY+.42,'#8a4a34');
      C(0,.5,-.8,.8,0,mid,null,true)}
    if(HS.roof)dress(b)};
  if(part||still)outside();else laterShapes.push(outside)}
