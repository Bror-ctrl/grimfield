// ---------- the floors above in Harrow's big buildings: six houses of flats, the Grand Hotel, the school and the police station ----------
// bld() in city.js draws each building and its ground floor, and lists it in UPPERS. What is here comes after every other builder, so its boxes get the newest numbers.
// Stairs, plates and floors are made with towerKit() (towers.js). Each floor is its own piece (fl, see nearParts in outland.js): it is drawn only for those on that floor or
// on the stairs beside it. From the street the windows are dark glass. So boxes and loot up here carry inn: nobody has to draw them from outside.
// The windows stand at even steps (len/number); inner walls go on the lines between them.
const UPPERS=[],FLOORH=3.05;
const inGap=(list,c,h=.72)=>list.some(([a,b])=>c+h>a&&c-h<b);
const upYs=(H,fl,roof)=>[.13,...Array.from({length:fl+(roof?1:0)},(_,i)=>H+.43+i*FLOORH)];
// the shell of a house of flats, m: half its width. Stairs at the back of the hall, up to the roof; balconies at the back
// Some flats are nailed shut (Bror's wish), never both on a floor
const flatShut=(no,k,s)=>{const a=hash(no*.37+k*2.9,k*1.3+1);return a<.36&&(a<.18?1:-1)===s};
function flatShell(m,no){const hole=[m-1.4,m+1.4,.62,6];return{kind:'flats',hole,lid:hole,roofy:1,gap:m===11?2.8:2.4,gapS:2.4,cut:(side,k,i,c)=>{const hall=side==='f'&&Math.abs(c-m)<1;if(!hall&&flatShut(no,k,side==='l'?-1:side==='r'?1:c<m?-1:1)||side==='b'&&inGap([[m-1.6,m+1.6]],c))return 0;return side==='b'&&i%2===0?'d':'w'}}}
const SCHOOL={kind:'school',hole:[17.8,20.38,.62,6.6],gapS:2.6,cut:(side,k,i,c)=>side==='b'&&inGap([[17.5,20.6],[34.7,34.86]],c)||k===1&&side==='f'&&c>22.3&&c<34.8||k===2&&(side==='b'&&c<12.4||side==='l'&&c<8.5)?0:'w'};
const POLICE={kind:'police',hole:[6.62,9.38,13.6,19.38],gapS:2.6,cut:(side,k,i,c)=>side==='f'&&inGap([[6.4,9.6]],c)||side==='b'&&c>17.6&&c<25.6||k===2&&(side==='f'&&c>20||side==='r'&&c>11.4)?0:'w'};
// the hotel: seven rooms along the front and six along the back on every floor. About two in five are locked for good
const roomOpen=(k,zone,j)=>!(!zone&&j===4)&&(k===7&&zone?true:hash(k*3.7+j,zone*5.1+2)>.4);
const HOTEL={kind:'hotel',hole:[21.62,25.38,.62,6.7],lid:[21.62,25.38,.62,6.7],roofy:1,gapS:2.1,cut:(side,k,i,c)=>side==='l'||side==='r'?c>6.9&&c<9.1?'w':roomOpen(k,c>8?1:0,side==='r'?6:0)?'w':0:!roomOpen(k,side==='f'?1:0,i>>1)?0:side==='f'&&i%2===0?'d':'w'};

// above the shops: flats, stock rooms and offices. The stairs stand in the back room and run along the back wall. About one floor in five is nailed shut
const shopNail=(no,k,fl)=>fl>1&&hash(no*.71+k*3.3,k*2.3+4)<.2;
const shopShell=(no,shop,fl)=>({kind:'shop',shop,hole:[4.5,9.88,.62,2.92],cut:(side,k,i,c)=>side==='l'||side==='r'||side==='b'&&c>3.5&&c<10.7||shopNail(no,k,fl)&&!(side==='b'&&c<4)?0:'w'});
const BANK={kind:'bank',hole:[.62,3.38,12.6,18.36],cut:(side,k,i,c)=>side==='l'&&c>11.8&&c<18.8||side==='r'&&c<5.5||side==='b'&&c>10.3?0:'w'};
const PRISON={kind:'prison',hole:[61.5,67.5,11.6,14.4],cut:()=>'w'};

function buildUppers(K){
  const k=outKit(K),{P,frame,level,rect,put,wall,ring,lamp,indoors,spot,cab,fridge,counter,locker,med,J,words,tn,pick,h1,F,Q}=k,tk=towerKit(k),{plate,rail,stairwell,shaft,shut,tower,crew,cover}=tk,io={T:.16,trim:'#8a7a62'},PI=Math.PI,H=2.83,ceil=(a,b,c,e,hole,y)=>{ring(a,b,c,e,hole,(p,q,r,s)=>rect(p,q,r,s,y-.005,y+.1,tn('#b4c0f2',1.6)));if(hole){const[p,q,r,s]=hole,t=.012,E=(...o)=>rect(...o,y-.01,y+.1,'#aaa89c');E(p,p+t,r,s);E(q-t,q,r,s);E(p,q,r,r+t);E(p,q,s-t,s)}};
  const wallsC=['#cdc6b4','#b9c0b0','#c9b6a0','#b4bcc0','#cbbf9a','#c0aeb0'],floorsC=['#7d5d3e','#8a7a5c','#6f5a48','#8d8878','#75684f'];
  const mine=(fn,Y)=>{const a=boxes.length,b=loot.length,l=lateBoxes.length;fn();for(const q of lateBoxes.slice(l)){q.inn=1;q.far=26}for(let i=a;i<boxes.length;i++){boxes[i].inn=1;boxes[i].far=26}for(let i=b;i<loot.length;i++)loot[i].inn=1};
  // one floor as a piece of its own
  const storeyPiece=(U,k,Y,fn)=>{const{x,z,w,d,face}=U;mine(()=>pieces.add(x+w/2,z+d/2,Math.hypot(w,d)/2,()=>frame(x,z,w,d,face,(w,d)=>{for(let i=0;i<k*7+1;i++)h1();level(Y,()=>fn(w,d))})));
    Object.assign(pieces[pieces.length-1],{fl:{x0:x,x1:x+w,z0:z,z1:z+d,y:Y}});for(const b of[...boxes,...lateBoxes])if(b.inn&&b.far!==26)b.far=26};
  // the shell: plates, stairs and the roof. Always drawn, the stairs from near by
  const shell=(U,Y,fn)=>{const{x,z,w,d,face}=U;pieces.add(x+w/2,z+d/2,Math.hypot(w,d)/2+3,()=>frame(x,z,w,d,face,fn))};
  // paint and window sills on the inside of an outer wall. side as in cut(), from a to b
  const lining=(U,k,side,a,b,w,d,c)=>{const hor=side==='f'||side==='b',len=hor?w:d,gap=hor?U.gap||2.4:U.gapS||U.gap||2.4,m=Math.max(1,Math.floor((len-.8)/gap)),st=len/m,f=side==='b'?.24:side==='l'?.24:hor?d-.24:w-.24,s=side==='b'||side==='l'?1:-1,T=.02,lo=.95-F+F,
      bar=(p,q,y0,y1,t,c,o=0)=>{p=Math.max(a,p);q=Math.min(b,q);const g0=Math.min(f+s*o,f+s*t),g1=Math.max(f+s*o,f+s*t);hor?rect(p,q,g0,g1,y0,y1,c):rect(g0,g1,p,q,y0,y1,c)},skirt=tn(c,.72);
    const L=[];for(let i=0;i<m;i++){const q=st*(i+.5),kind=U.cut(side,k,i,q);if(kind&&q>a&&q<b)L.push([q,kind==='d'?.56:(U.ww||1.3)/2,kind==='d'])}
    bar(a,b,2.45,H,T,c);let p=a;for(const[q,h,door]of[...L,[b,0]]){bar(p,q-h,F,2.45,T,c);bar(p,q-h,F,F+.1,T+.02,skirt);if(h){if(!door){bar(q-h,q+h,F,.95,T,c);bar(q-h,q+h,F,F+.1,T+.02,skirt);bar(q-h-.08,q+h+.08,.9,.96,.14,'#d6d3c8')}for(const e of[-h,h])bar(q+e-.05,q+e+.05,door?F:.96,2.5,.05,'#d6d3c8');bar(q-h-.05,q+h+.05,2.45,2.54,.05,'#d6d3c8');
        const r=h1();if(U.kind==='prison'){for(const t of[-.2,0,.2])hor?rect(q+t-.014,q+t+.014,f-s*.12-.014,f-s*.12+.014,.95,2.45,'#4a4f50'):rect(f-s*.12-.014,f-s*.12+.014,q+t-.014,q+t+.014,.95,2.45,'#4a4f50')}else if(r<.62){const c0=pick(['#8a4a42','#4f6478','#7a7a52','#b0a488','#6a5470']),cc=U.kind==='school'?'#8a8f78':U.kind==='police'||U.kind==='bank'?'#7d868a':c0;bar(q-h-.3,q+h+.3,2.58,2.62,.12,'#5a4a38',.08);for(const e of r<.5?[-1,1]:[1])for(let i=0;i<3;i++)bar(q+e*(h+.06)+(i-1)*.13-.065,q+e*(h+.06)+(i-1)*.13+.065,door?.2:.72,2.6,.09+(i%2)*.04,tn(cc,i%2?.9:1),.05)}}
      p=q+h}};
  // a small cabinet on a bathroom wall
  const bathcab=(u,v,ry,Y)=>put(u,v,ry,0,0,0,(b,x,z)=>{const a=k.A()+ry,e=Math.abs(Math.sin(a))>.7;hollow(b,x,Y+1.3,z,a,.64,.24,.62,'#dcdcd4');box(x,z,e?.24:.64,e?.64:.24,'bathcab');fitDoors(x,Y+1.3,z,a,.64,.24,.62,'#c9d2d0')});
  const mattress=(u,v,ry,c)=>put(u,v,ry,0,0,0,b=>{b.box(0,.07,0,.9,.14,1.9,'#b7b19d');b.box(0,.16,.22,.92,.06,1.35,c);b.bev(0,.19,-.72,.5,.1,.32,'#dcd6c6')});
  const night=(u,v,ry)=>put(u,v,ry,.42,.38,.5,b=>{const c='#6d4c30';for(const s of[-1,1])b.box(s*.195,.25,0,.03,.5,.38,c);b.box(0,.25,-.18,.36,.5,.02,c);for(const y of[.05,.25,.485])b.box(0,y,0,.42,.03,.38,c);b.box(.03,.3,.02,.2,.05,.14,'#7c2f24',.3);b.cyl(0,.56,0,.05,.07,.12,'#8d7a5a',8);b.cyl(0,.68,0,.08,.13,.15,'#d9cfae',10)});
  const fallen=(u,v,ry)=>put(u,v,ry,0,0,0,b=>{const c='#6d4c30';b.box(0,.22,0,.42,.42,.05,c);b.box(0,.05,-.22,.42,.04,.44,c);for(const s of[-1,1])for(const t of[.06,.38])b.box(s*.17,t,.24,.04,.04,.44,c)});
  const candles=(u,v)=>put(u,v,0,0,0,0,b=>{for(let i=0;i<4;i++){const a=i*1.7;b.cyl(Math.sin(a)*.13,.05+(i%3)*.02,Math.cos(a)*.13,.025,.03,.1+(i%3)*.04,'#e6e0cc',8)}});
  const paint=(u,v)=>put(u,v,.4,0,0,0,b=>{for(const[x,z,c]of[[0,0,'#dcdcd4'],[.34,.1,'#b9c0b0'],[.1,.36,'#dcdcd4']]){b.cyl(x,.15,z,.13,.12,.3,'#9aa0a0',12);b.cyl(x,.305,z,.12,.12,.012,c,12)}b.box(-.5,.02,.1,.9,.015,.7,'#cfc8b4',.3)});

  // a door that somebody shut for good: planks across it, or what stood in the hall
  const nailed=(u,v,ry,j,y)=>{shut(u,v,y,pick(['#5a4a3a','#6a3a30','#3f4f4a']),ry);put(u,v,ry,0,0,0,b=>{const n=2+(hash(j,y)*3|0);for(let t=0;t<n;t++)b.box((hash(t,j)-.5)*.1,.55+t*.42,.11,1.35,.17,.035,tn('#77583a',.8+hash(j,t)*.3),0,0,(hash(t,j+y)-.5)*.35)})};

  // ================= houses of flats =================
  const doFlats=(U,no)=>{const Y=upYs(U.H,U.fl,true),m=(U.face==='n'||U.face==='s'?U.w:U.d)/2,hole=U.hole,top=Y[Y.length-1];let T;
    shell(U,Y,(w,d)=>{T=tower(0,w,-1.3,d,Y);for(let i=1;i<=U.fl;i++)plate(0,w,0,d,hole,'#84806f',Y[i]);plate(.3,w-.3,.3,d-.3,hole,'#6e6d67',top,.15);
      indoors(()=>stairwell(T,...hole,Y,{col:'#98958a',cover:'#98958a',n:['G',...Array.from({length:U.fl},(_,i)=>i+1)]}));
      shaft(m-1.5,m+1.5,.5,6.1,top,2.5,U.col,[[m-.6,m+.6,'d']]);level(top,()=>rect(m-1.8,m+1.8,.2,6.4,F+2.37,F+2.55,U.trim||'#d6d3c8',true));
      cover(0,w,0,d,top-.1);cover(m-1.6,m+1.6,.4,6.2,top+2.5);
      level(top,()=>{const e=no%2?-1:1;J.litter(2,w-2,7,d-1,10);put(m+e*m*.55,9.6,.3,0,0,0,b=>{b.box(0,.05,0,1.8,.1,1.1,'#8a7a5a');b.box(-.5,.13,0,.5,.07,.35,'#4f6478',.4)});for(const s of[0,1])put(m-e*m*.5+s*.75,9.4,PI-.2+s*.3,.5,.5,.5,b=>{b.box(0,.42,0,.5,.04,.48,'#5f7a6a');b.box(0,.7,-.24,.5,.5,.04,'#5f7a6a',0,-.2);for(const s of[-1,1])for(const t of[-1,1])b.box(s*.22,.2,t*.2,.03,.4,.03,'#9aa0a0')});spot(m-e*m*.5+.4,8.2,no%3?'town':'mil')});
      if(!still){crew(T,top,[m+m*.5,8.5]);for(let i=1;i<=U.fl;i++)crew(T,Y[i],[m,10.5])}});
    for(let i=1;i<=U.fl;i++)storeyPiece(U,i,Y[i],(w,d)=>{const y=Y[i],hall='#c3bba8';
      ceil(.3,w-.3,.3,d-.3,hole,H);lamp(m,9.6,H-.08);rect(m-1.4,m+1.4,6,d-.3,F,F+.006,'#9a9484');
      const no2=U.x+U.z,closed=s=>flatShut(no2,i,s);for(const s of[-1,1])wall(false,m+s*1.5,.3,d-.3,H,hall,closed(s)?[]:[[6.44,7.56,'d']],io);for(const s of[-1,1])if(closed(s))nailed(m+s*1.42,7,-s*Q,i+s,y);lining(U,i,'f',m-1.42,m+1.42,w,d,hall);rect(m-1.42,m+1.42,.24,.5,F,H,hall);
      J.litter(m-1.1,m+1.1,6.6,d-.8,7);if(hash(i,no)<.4)J.blood(m,8.6,.6);
      for(const s of[-1,1])if(!closed(s))flat(U,T,i,y,m,s,w,d,hash(no*3.1+i*1.7,s*2.3+no))})};
  // one flat. a runs from the outer wall in to the hall, e from a window wall to the middle. zone 0 is the back (balconies), 1 the front
  const flat=(U,T,i,y,m,s,w,d,R)=>{const X=a=>s>0?w-a:a,L=m-1.5,st=w/Math.max(1,Math.floor((w-.8)/(U.gap||2.4))),no=U.x+U.z,r=j=>hash(R*91+j*3.3,i*1.3+s),col=wallsC[r(1)*6|0],big=L>12,B1=st,
      state=i===U.fl&&r(2)<.4?3:R<.5?0:R<.73?1:R<.88?2:3,                       // 0 left in a hurry, 1 turned over, 2 empty, 3 somebody held out here
      lz=r(3)<.55?0:1,bz=1-lz,open=r(4)<.45,cuts=big?[st*2,st*4]:[st*2];
    const at=(z,a,e)=>[X(a),z?d-e:e],ry=(z,q)=>q==='in'?z?PI:0:q==='ex'?z?0:PI:q==='i'?-s*Q:s*Q,g=(z,fn,a,e,q,...o)=>{const[u,v]=at(z,a,e);return fn(u,v,ry(z,q),...o)},E=5.6;
    const wallA=(z,a0,a1,ops)=>{const p=X(a0),q=X(a1);wall(true,z?d-E:E,Math.min(p,q),Math.max(p,q),H,col,ops.map(([a,b,k])=>{const c=X(a),e=X(b);return[Math.min(c,e),Math.max(c,e),k]}),io)},wallE=(z,a,ops=[])=>wall(false,X(a),z?d-E:.3,z?d-.3:E,H,col,ops,io);
    // floor and paint
    const fc=floorsC[r(5)*5|0],x0=Math.min(X(.3),X(L)),x1=Math.max(X(.3),X(L));rect(x0,x1,.3,d-.3,F,F+.006,fc);for(let v=.9;v<d-.4;v+=.9)rect(x0,x1,v-.01,v+.01,F+.006,F+.009,tn(fc,.7));
    for(const q of['b','f'])lining(U,i,q,x0,x1,w,d,col);lining(U,i,s>0?'r':'l',.3,d-.3,w,d,col);
    // walls: bedrooms, living room, bath. Bedrooms end at cuts
    const rooms=[.3,...cuts,L].slice(0,-1).map((a,j,A)=>[a,[...cuts,L][j],j]),doors=rooms.map(([a,b,j])=>j?[a+.3,a+1.42]:[b-1.42,b-.3]);
    wallA(bz,.3,L,doors.map(q=>[...q,'d']));for(const c of cuts)wallE(bz,c);
    wall(false,X(B1),E,d-E,H,col,[[6.44,7.56,'d']],io);if(open)wallA(lz,.3,B1,[]);else wallA(lz,.3,L,[[L-3.4,L-2,'o',2.35]]);
    lamp(X((B1+L)/2),d/2,H-.08);lamp(X(L*.5),lz?d-3:3,H-.08);for(const[a,b]of rooms)lamp(X((a+b)/2),bz?d-3:3,H-.08);
    rect(Math.min(X(.3),X(B1)),Math.max(X(.3),X(B1)),E+.08,d-E-.08,F+.009,F+.014,'#a9b0ac');
    // the bath
    J.tub(X(1.18),E+.46,0);if(state!==1||r(6)<.6)J.toilet(X(1),d-E-.43,PI);J.basin(X(1.95),d-E-.3,PI);if(state!==2)bathcab(X(1),d-E-.21,PI,y);if(state===1)J.blood(X(1.5),7,.5);
    const bed=(z,a,e,q,wd)=>state===2?0:g(z,J.bed,a,e,q,wd);
    for(const[a,b,j]of rooms){const lo=j?a+.1:.34,hi=b-.1,W=b-a,dbl=j===0?W>4:W>4&&r(10+j)<.5,da=doors[j];
      if(state===2){if(j===0){const[u,v]=at(bz,(a+b)/2+.5,3);paint(u,v)}else if(r(11)<.5)mattress(...at(bz,hi-.7,1.7),ry(bz,'in'),'#55707f');continue}
      if(state===3){for(let q=0;q<2;q++)mattress(...at(bz,hi-.65-q*1.15,1.5),ry(bz,'in'),pick(['#7a4f45','#55707f','#5f6e50']));if(j===1){const[u,v]=at(bz,hi-.75,E-.42);cab(u,v,ry(bz,'ex'),'trunk',1.3,.55,1.9,'#7b4a30')}candles(...at(bz,lo+1.2,2.6));continue}
      if(dbl){bed(bz,hi-.82,1.72,'in',1.5);if(W>4.3)g(bz,night,hi-1.86,.62,'in')}else{bed(bz,hi-.56,1.72,'in',1);if(W>4&&r(12)<.6)bed(bz,lo+.56,1.72,'in',1)}
      const kid=!dbl&&W>4;if(j===0||state===0&&r(13)<.6||big&&j===1&&r(14)<.5)g(bz,cab,j?hi-.72:lo+.9,E-.38,'ex','wardrobe',1.2,.55,1.9,pick(['#7a5a3c','#8a6a48','#5a3d28','#9a8a6a']));
      if(dbl&&W>4){const q=state===1;g(bz,J.desk,lo+.4,3.1,'i',1.2,r(15)<.4);q?fallen(...at(bz,lo+1.5,3.4),r(16)*6):g(bz,J.chair,lo+1.05,3.1,'o')}
      {const[u,v]=at(bz,(lo+hi)/2-(kid?0:.1),3.6);J.rug(u,v,1.7,1.2)}if(state===1){const[u,v]=at(bz,(lo+hi)/2,3.3);J.litter(u-1.2,u+1.2,v-1,v+1,12)}}
    // kitchen along the outer wall, then the table, then the sofa by the hall
    if(state!==2||r(20)<.5)g(lz,fridge,.68,4.98,'i');g(lz,counter,.64,4.02,'i');g(lz,J.stove,.64,3.1,'i');g(lz,J.sink,.64,2.24,'i');
    if(state===0||state===1){const ta=2.95,te=3.7;g(lz,J.table,ta,te,'in',1.3,.8,state?0:2);if(state)fallen(...at(lz,ta+.3,te-1.1),r(21)*6);
      g(lz,J.tv,L-.42,2.9,'o');g(lz,J.sofa,L-3.1,2.9,'i');g(lz,J.low,L-1.95,2.9,'i');{const[u,v]=at(lz,L-2,2.9);J.rug(u,v,1.9,2.4)}{const[u,v]=at(lz,L-.5,1);J.plant(u,v)}
      if(!open&&(big||r(22)<.5))g(lz,cab,L-4.7,E-.38,'ex','cupboard',1.3,.5,1.9,'#6a4c32');
      if(big){g(lz,J.table,L-7.4,3.4,'in',2,.9,4);g(lz,J.desk,L-5.2,.7,'in',1.4,true);if(state===0)g(lz,J.office,L-5.2,1.6,'ex')}
      const[u,v]=at(lz,L*.55,3.2);J.litter(u-3,u+3,v-2,v+2,state?26:9);if(state)J.blood(...at(lz,L-3.4,4.6),.7)}
    if(state===2)paint(...at(lz,L-1.2,1.4));
    if(state===3){for(const[q,h,o]of[[0,.8,.1],[1.1,.7,-.2]]){const[u,v]=[X(L-.55),9.1+q-1.1*0];put(u,lz?v-3.9*0:d-v,o,.9,.8,h+.6,b=>{b.box(0,h/2,0,.9,h,.8,'#8a7a5a');b.box(.05,h+.3,0,.75,.6,.65,'#7d6a4e',.15)})}
      g(lz,J.sofa,L-3.4,2.9,'i');candles(...at(lz,L-2.2,2.9));g(lz,locker,L-5.2,E-.4,open?'ex':'ex');const[u,v]=at(lz,L*.5,2.6);J.litter(u-3,u+3,v-2,v+2,22);J.blood(...at(lz,L-2.6,4.4),.8);
      words(X(L-.1),7+(lz?-1:1)*0+(lz?4.2:-4.2)*0+3.2*(lz?-1:1)*-1*0+(lz?10.6:3.4),F+1.75,s*Q,pick(['STILL ALIVE','GONE TO THE ROOF','NO FOOD LEFT','KNOCK TWICE']),1.9,.36,tn(col,.9),'#7a1e18')}
    // what lies about, and who
    spot(...at(lz,L*.62,4.5),'town');if(state===3){spot(...at(bz,1.6,3.4),'mil');spot(...at(lz,2.7,2.6),'med')}else if(big)spot(...at(bz,L-2.1,3.6),'town');
    if(!still&&state!==3){crew(T,y,at(lz,L*.5,4.7));if(r(30)<.5)crew(T,y,[X((B1+L)/2),d/2])}};

  // ================= the Grand Hotel =================
  const doHotel=U=>{const Y=upYs(U.H,U.fl,true),top=Y[Y.length-1],hole=U.hole,C0=6.857,C1=9.143,st=36/7;let T;
    shell(U,Y,(w,d)=>{T=tower(0,w,0,d+1.3,Y);for(let i=1;i<=7;i++)plate(0,w,0,d,hole,'#7a5f48',Y[i]);plate(.3,w-.3,.3,d-.3,hole,'#6e6d67',top,.15);
      indoors(()=>stairwell(T,...hole,Y,{col:'#a9a293',cover:'#a9a293',n:['G',1,2,3,4,5,6,7]}));
      shaft(21.5,25.5,.5,6.8,top,2.5,U.col,[[22.9,24.1,'d']]);level(top,()=>{rect(21.2,25.8,.2,7.1,F+2.37,F+2.55,'#efe6d0',true);J.litter(2,34,8,15,12);
        words(31,d-.22,F+.62,PI,'SOS',2.6,.7,'#efe6d0','#a8281e');for(const[u,v,r]of[[29,10,.2],[31.5,10.6,-.3]])mattress(u,v,r,'#55707f');candles(30.3,12);spot(30.2,9,'mil');spot(13,11)});
      cover(0,w,0,d,top-.1);cover(21.4,25.6,.4,6.9,top+2.5);
      if(!still){crew(T,top,[16,11]);for(let i=1;i<=7;i++)crew(T,Y[i],[4,8],[14,8],[31,8])}});
    for(let i=1;i<=7;i++)storeyPiece(U,i,Y[i],(w,d)=>{const y=Y[i],iw=['#c9b6a0','#b9c0b0','#c3b48c'][i%3],r=(z,j,q)=>hash(i*5.3+j*2.1+z*17,q*3.7+1),lounge=i===7;
      ceil(.3,w-.3,.3,d-.3,hole,H);rect(.3,w-.3,C0,C1,F,F+.006,'#6a5a48');rect(1,w-1,7.3,8.7,F+.006,F+.012,'#7a2f2a');rect(1,w-1,7.42,8.58,F+.012,F+.015,'#8a3f34');for(const u of[5,14,23.5,31])lamp(u,8,H-.08);
      for(const q of['l','r'])lining(U,i,q,C0,C1,w,d,iw);
      const door=(z,j)=>[j*st+3.3,j*st+4.45,'d'],doors=z=>[0,1,2,3,4,5,6].filter(j=>roomOpen(i,z,j)&&!(!z&&j===4)).map(j=>door(z,j));
      wall(true,C0,.3,w-.3,H,iw,[...doors(0),[22.4,24.6,'o',2.45]],io);wall(true,C1,.3,w-.3,H,iw,lounge?[[3,5,'o',2.45],[17,19,'o',2.45],[31,33,'o',2.45]]:doors(1),io);for(const u of[21.5,25.5])wall(false,u,.3,C0,H,iw,[],io);
      for(const z of[0,1])for(let j=0;j<7;j++){if(!z&&j===4||lounge&&z)continue;const a0=j*st,X=a0+3.87,o=roomOpen(i,z,j);if(!o){shut(X,z?C1-.09:C0+.09,y,'#5a3a2a',z?PI:0);if(r(z,j,0)<.25)nailed(X,z?C1-.1:C0+.1,z?PI:0,j+z*9,y);continue}
        const at=(a,e)=>[a0+a,z?d-e:e],ry=q=>q==='in'?z?PI:0:q==='ex'?z?0:PI:q==='i'?Q:-Q,g=(fn,a,e,q,...m)=>{const[u,v]=at(a,e);return fn(u,v,ry(q),...m)},L=j?.1:.34,R=st-.1-(j===6?.24:0)+(!z&&j===3?0:0),hi=j===5&&!z?.0:0,V=(a,b)=>z?[d-b,d-a]:[a,b],fl=pick(['#7a5a58','#5f6a58','#57606e']),turned=r(z,j,1)<.3;
        rect(Math.max(.3,a0),Math.min(w-.3,a0+st),...V(.3,C0),F,F+.006,fl);lining(U,i,z?'f':'b',Math.max(.3,a0),Math.min(w-.3,a0+st),w,d,iw);if(j===0)lining(U,i,'l',...V(.3,C0),w,d,iw);if(j===6)lining(U,i,'r',...V(.3,C0),w,d,iw);
        // bathroom by the door
        {const[v0,v1]=V(4.65,C0);wall(false,a0+2.4,v0,v1,H,'#c9ccc4',[],io);wall(true,z?d-4.65:4.65,Math.max(.3,a0),a0+2.4,H,'#c9ccc4',[[a0+1.1,a0+2.22,'d']],io);rect(Math.max(.3,a0),a0+2.4,...V(4.7,C0),F+.006,F+.012,'#b4b9b6')}
        g(J.toilet,.68,C0-.46,'ex');g(J.basin,1.65,C0-.31,'ex');if(r(z,j,2)<.55)bathcab(...at(.68,C0-.21),ry('ex'),y);
        const[u,v]=at(3.6,5.6);lamp(u,v,H-.08);{const[u,v]=at(2.6,2.6);lamp(u,v,H-.08)}
        g(J.bed,3.72,1.72,'in',1.6);g(night,2.62,.62,'in');g(J.tv,L+.3,2.9,'i');if(r(z,j,3)<.62)g(cab,R-.32,4.05,'o','wardrobe',1.2,.55,1.9,'#6a4a30');if(turned){fallen(...at(1.7,3.6),j);J.litter(a0+.8,a0+4.4,z?d-4.2:1.2,z?d-1.2:4.2,16);if(r(z,j,4)<.5)J.blood(...at(2.9,3.3),.7)}else{g(J.chair,1.5,3.75,'ex');J.litter(a0+.8,a0+4.4,z?d-4.2:1.2,z?d-1.2:4.2,4)}
        if(r(z,j,5)<.45)spot(...at(2.2,3.3),r(z,j,6)<.2?'med':'town');if(!still&&r(z,j,7)<.5)crew(T,y,at(3.4,4.2))}
      // the walls between rooms, where at least one side is open
      for(const z of[0,1])if(!(lounge&&z))for(let j=1;j<7;j++){if(!z&&j===5)continue;if(roomOpen(i,z,j)||roomOpen(i,z,j-1))wall(false,j*st,z?C1:.3,z?d-.3:C0,H,iw,[],io)}
      J.litter(1,w-1,7.2,8.8,14);J.blood(9+i*2.3,8,.9);
      if(lounge){rect(.3,w-.3,C1,d-.3,F,F+.006,'#6b4a38');lining(U,i,'f',.3,w-.3,w,d,'#8a5a50');for(const q of['l','r'])lining(U,i,q,C1,d-.3,w,d,'#8a5a50');for(const u of[6,12,18,24,30])lamp(u,12.4,H-.08);for(const u of[9,18,27])rect(u-.2,u+.2,12.2,12.6,F,H,'#efe6d0',true);
        J.bar(9.5,C1+1.9,0,5);counter(8,C1+.45,0);counter(9.2,C1+.45,0);fridge(10.3,C1+.5,0);cab(11.4,C1+.45,0,'cupboard',1.2,.55,1.9,'#5a3d28');for(const u of[2.6,7.6])J.table(u,13.3,0,1,.8,2);J.pool(14.6,13.2,0);J.sofa(21,12,Q);J.sofa(24.4,12,-Q);J.low(22.7,12,Q,1.2);J.rug(22.7,12,4,3);J.sofa(29.6,11.1,0,2.4);J.low(29.6,12.4,0,1.2);J.plant(35.1,14.9);J.plant(1,10);
        put(33.4,13.4,-.5,1.5,1.5,1.1,b=>{b.box(0,.85,0,1.5,.3,1.5,'#1c1d1f');for(const[x,z]of[[-.6,.6],[.6,.6],[0,-.6]])b.box(x,.35,z,.09,.7,.09,'#1c1d1f');b.box(0,.84,.85,1.4,.06,.24,'#e6e4da');for(let t=0;t<14;t++)b.box(-.62+t*.095,.88,.8,.045,.03,.14,'#1c1d1f');b.box(-.1,1.42,-.1,1.4,.04,1.3,'#26282a',0,0,.5)});J.litter(1,35,10,15,40);J.blood(18.6,11,1.1);spot(13,10.4);spot(25.4,14.2,'mil');spot(5,10.3,'med');if(!still)crew(T,y,[16.5,11],[27.5,13.8],[5,14.4])}})};

  // ================= the school =================
  const desks=(U,u0,u1,v0,v1,dir)=>{const c=(u0+u1)/2,T=dir>0?PI:0;lamp(c,(v0+v1)/2,H-.08);J.board(c,dir>0?v1-.09:v0+.09,T,3.1,1.05);J.desk(c+2.3,dir>0?v1-1.5:v0+1.5,T+PI,1.3,false);
    for(let a=0;a<3;a++)for(let b=0;b<2;b++){const u=c-2.1+a*2.1,v=dir>0?v0+1.9+b*1.9:v1-1.9-b*1.9;if(h1()<.22){fallen(u,v,h1()*6);continue}put(u,v,T+PI,1.1,.5,.72,b=>{b.box(0,.7,0,1.1,.04,.5,'#b08d5c');for(const s of[-1,1])b.box(s*.5,.35,0,.04,.7,.44,'#6a6f70')});J.chair(u,dir>0?v-.55:v+.55,dir>0?0:PI,'#4f6a86')}J.litter(u0+1,u1-1,v0+1,v1-1,12)};
  const doSchool=U=>{const Y=upYs(U.H,2),hole=U.hole,A=8.571,B=11.429;let T;
    shell(U,Y,(w,d)=>{T=tower(0,w,0,d,Y);for(const i of[1,2])plate(0,w,0,d,hole,'#a8a08c',Y[i]);indoors(()=>stairwell(T,...hole,Y,{col:'#98958a',n:['G',1]}));cover(0,w,0,d,U.H+.3+2*FLOORH)});
    for(const i of[1,2])storeyPiece(U,i,Y[i],(w,d)=>{const y=Y[i],iw='#cdc6b4',o={...io,dado:'#6f8f86'},one=i===1;ceil(.3,w-.3,.3,d-.3,one?hole:null,H);
      const back=[[9.8,11,'d'],[13.4,14.6,'d'],[18,20.2,'o',2.5],[21.4,22.6,'d'],[45,46.2,'d']],front=[[9.8,11,'d'],[13.2,14.4,'d'],[23,24.2,'d'],[45,46.2,'d']];
      wall(true,A,.3,w-.3,H,iw,one?back:back.slice(1),o);wall(true,B,.3,w-.3,H,iw,one?[front[0],front[1],front[3]]:front,o);
      for(const u of[12.42,17.6,20.5,34.78])wall(false,u,.3,A,H,iw,[],io);for(const u of one?[12.42,22.36,34.78]:[12.42,22.36])wall(false,u,B,d-.3,H,iw,[],io);
      for(const q of['b','f'])lining(U,i,q,.3,w-.3,w,d,iw);for(const q of['l','r'])lining(U,i,q,.3,d-.3,w,d,iw);for(const u of[6,16,27,41])lamp(u,10,H-.08);
      for(const[u,v,r]of one?[[30,A+.12,0]]:[[26.5,A+.12,0]]){J.bench(u,v+.3,0,2);J.board(u,v-.03,0,1.8,.9,'#b08d5c','#e6e1d3')}J.litter(1,w-1,8.9,11.1,34);J.blood(one?36:8,10,1.1);
      // toilets
      if(one){for(const t of[1.3,2.6,3.9])J.cubicle(17.1,t,-Q);J.basin(12.75,2,Q);J.basin(12.75,3,Q);J.basin(12.75,4,Q);lamp(15,4.5,H-.08)}else{cab(13,2,Q,'trunk',1.3,.55,1.9,'#6d4a35');cab(13,3.6,Q,'cupboard',1.2,.55,1.9,'#7a5a3c');J.table(16.4,1.4,0,1.4,.8,0);lamp(15,4.5,H-.08);spot(15,5.8)}
      if(one){nailed(23.6,B-.1,PI,4,y);desks(U,.3,12.42,.3,A,1);desks(U,34.78,47.7,.3,A,1);desks(U,.3,12.42,B,19.7,-1);desks(U,34.78,47.7,B,19.7,-1);
        // science
        for(const v of[2.6,5.2])for(const u of[24.6,28.4,32])J.worktop(u,v,0,2.6,.8);J.board(27.6,A-.09,PI,3,1.05);med(21,2.4,Q);cab(21,4.2,Q,'cupboard',1.2,.55,1.9,'#8a8f86');J.sink(34.3,2,-Q);J.sink(34.3,3.4,-Q);lamp(27.6,4.3,H-.08);J.litter(21.4,34,1,8,16);J.blood(30.2,4,.9);spot(26.5,4,'med');
        // the teachers' room
        J.sofa(17,19,PI);J.low(17,17.7,0);J.table(18.8,14.6,0,2,.9,4);fridge(21.9,12.3,-Q);counter(21.9,13.4,-Q);J.sink(21.9,14.5,-Q);locker(12.9,16,Q);J.plant(21.8,19.1);lamp(17.4,15.5,H-.08);J.litter(13,22,12,19,12);spot(15.2,15.8);
        spot(6,4.6);spot(40.8,14.9);if(!still)crew(T,y,[3,10],[30,10],[44,10],[24,7.4],[15,13],[41,17.4])}
      else{nailed(10.4,A+.1,0,6,y);
        // computers
        for(let a=0;a<4;a++)for(const v of[2,4.9]){J.desk(23.6+a*3,v,0,1.5);if(h1()<.8)J.office(23.6+a*3,v+.95,PI)}J.board(28.6,A-.09,PI,3,1.05,'#e6e4da','#2f4f86');cab(34.3,6.6,-Q,'cupboard',1.2,.55,1.9,'#6f7a72',true);lamp(27.6,4.3,H-.08);J.litter(21.4,34,1,8,14);spot(29.6,6.8);
        desks(U,34.78,47.7,.3,A,1);desks(U,.3,12.42,B,19.7,-1);
        // the art room
        for(const u of[15,19])J.table(u,15.5,0,2.2,1.1,4);J.sink(13,13.4,Q);cab(12.9,17.4,Q,'cupboard',1.2,.55,1.9,'#a8782a');paint(20.9,18.6);J.board(17.4,B+.09,0,2.6,1.1,'#dcdcd4','#a8382a');lamp(17.4,15.5,H-.08);J.litter(13,22,12,19,14);spot(17,18);
        // the shelter: people slept here
        for(let a=0;a<6;a++)for(const v of[13,18.3])if(hash(a,v)<.85)mattress(26.2+a*2.9,v,v<15?0:PI,['#7a4f45','#55707f','#5f6e50','#8a7a5a'][(a+v|0)%4]);J.table(30,15.7,0,2.2,.9,2);J.table(38,15.7,0,2.2,.9,2);med(22.8,14.6,Q);locker(22.8,16.4,Q);cab(47.3,14.28,-Q,'trunk',1.4,.55,1.9,'#7b4a30');candles(34,15.7);for(const u of[27,35,43])lamp(u,15.6,H-.08);words(35,B+.1,F+1.9,0,'SAFE ZONE. WASH YOUR HANDS',4,.45,'#cdc6b4','#2f4f6a');J.litter(23,47,12,19,40);J.blood(42,15.6,1.2);J.blood(33,14.8,.8);spot(33.6,17);spot(25,15.6,'med');spot(44.6,14.9,'mil');
        if(!still)crew(T,y,[5,10],[30,10],[40,10],[34.6,15],[41,16.8],[28,16.9],[15,13.4])}})};

  // ================= the police station =================
  const doPolice=U=>{const Y=upYs(U.H,2),hole=U.hole,A=8.571,B=11.429;let T;
    shell(U,Y,(w,d)=>{T=tower(0,w,0,d,Y);for(const i of[1,2])plate(0,w,0,d,hole,'#8f9596',Y[i]);cover(0,w,0,d,U.H+.3+2*FLOORH);
      frame(U.x,U.z,U.w,U.d,'sewn'['nwes'.indexOf(U.face)],()=>indoors(()=>stairwell(T,w-hole[1],w-hole[0],d-hole[3],d-hole[2],Y,{col:'#8d9490',n:['G',1]})))});
    for(const i of[1,2])storeyPiece(U,i,Y[i],(w,d)=>{const y=Y[i],iw='#b4bcc0',one=i===1;ceil(.3,w-.3,.3,d-.3,one?hole:null,H);
      wall(true,A,.3,w-.3,H,iw,[[2.4,3.6,'d'],[12,13.2,'d'],[22,23.2,'d']],io);wall(true,B,.3,w-.3,H,iw,[[2.4,3.6,'d'],[6.7,9.3,'o',2.5],[14,15.2,'d'],...(one?[[24,25.2,'d']]:[])],io);
      for(const u of[7.5,17.5])wall(false,u,.3,A,H,iw,[],io);for(const u of[6.5,9.5,20])wall(false,u,B,d-.3,H,iw,[],io);
      for(const q of['b','f'])lining(U,i,q,.3,w-.3,w,d,iw);for(const q of['l','r'])lining(U,i,q,.3,d-.3,w,d,iw);for(const[u,v]of[[4,10],[15,10],[26,10],[4,4.4],[12.5,4.4],[23.5,4.4],[3.4,15.5],[14.8,15.5],[25,15.5]])lamp(u,v,H-.08);J.litter(1,w-1,8.9,11.1,20);J.blood(one?18:11,10,1);
      const pair=(u,v)=>{J.desk(u,v,0,1.5);J.office(u,v-.9,0)};
      if(one){pair(2.4,2.4);pair(5.2,2.4);pair(2.4,5.4);cab(7.1,5.6,-Q,'cupboard',1.2,.5,1.9,'#6f7a72',true);J.board(4,A-.09,PI,1.2,.9,'#c2b08a','#3a2a1a');spot(4.9,5.6);
        J.board(7.6,4,Q,2.6,1.2,'#e6e4da','#2f4f86');for(const u of[11,12.9,14.8])J.seats(u,4,-Q,5);J.desk(8.9,1.6,0,1.3,false);J.plant(17,1);spot(16.3,6.4);J.litter(8,17,1,8,14);
        for(let a=0;a<4;a++)locker(19+a*1.7,.66,0);cab(29.3,3.2,-Q,'trunk',1.4,.55,1.9,'#5b6268',true);J.table(23.4,4.6,0,2.4,1,0);J.screen(20.2,7,0,3.4);spot(25.8,6,'mil');J.litter(18,29,2,8,16);
        J.table(3.4,15.4,0,1.6,.9,2);J.board(.3+.06,15.6,Q,1.8,.9,'#39505a','#5f747e');spot(5.2,17.8);
        for(const u of[12.4,16.6])for(const v of[14.4,17.6])pair(u,v);cab(10,17.6,Q,'cupboard',1.2,.5,1.9,'#6f7a72',true);J.board(17.6,B+.09,0,2,1.1,'#c2b08a','#a8382a');J.litter(10,19.6,12,19,20);J.blood(14.4,16,.9);spot(18.9,16);
        J.desk(25.4,16,0,2);J.office(25.4,15,0);J.chair(24.8,17.3,PI);J.chair(26.2,17.3,PI);cab(29.3,14,-Q,'vault',1.3,.6,1.6,'#4a4f50');J.sofa(21,17.8,Q);cab(20.5,14.4,Q,'wardrobe',1.2,.55,1.9,'#5a3d28');J.plant(29,19);J.rug(25.4,16.4,4,3);spot(28,17.4,'mil');
        if(!still)crew(T,y,[3,10],[24,10],[9.6,6.6],[18.6,4.6],[11.2,16],[22.8,13.2])}
      else{nailed(24.6,B-.1,PI,3,y);
        put(1.05,3.4,Q,3,.8,.95,b=>{b.box(0,.74,0,3,.04,.72,'#3f4748');b.box(0,.37,-.2,3,.72,.04,'#4f585a');for(let t=0;t<3;t++){b.box(-1+t,1.02,-.15,.7,.46,.05,'#26282a');b.box(-1+t,1.02,-.122,.62,.38,.006,'#131a1d');b.box(-1+t,.77,.14,.42,.02,.14,'#3a3d3e')}});J.office(2.1,2.6,-Q);J.office(2.1,4.3,-Q);J.board(4.2,A-.09,PI,1,.9,'#c2b08a','#3a2a1a');locker(7.1,3.4,-Q);spot(5,5.4,'mil');
        for(const u of[9,11.4,13.8])J.bunk(u,1.4,0);J.bunk(16.8,1.4,0);locker(8,5,Q);J.sofa(16.9,5.4,-Q);med(15.3,A-.36,PI);J.litter(8,17,3,8,12);J.blood(12.5,5,.8);spot(11,5.8,'med');
        J.safe(19,.66,0);locker(20.7,.66,0);cab(22.4,.66,0,'trunk',1.4,.5,1.9,'#4a4f46',true);J.table(24,4.4,0,2.6,1,0);for(let t=0;t<10;t++)put(25.6+t*.36,2.4,0,0,0,0,b=>b.cyl(0,1.4,0,.02,.02,2.6,'#4a4f50',6));if(!still)level(y,()=>k.hit(25.5,29.2,2.35,2.45,F,2.7));spot(27.2,6.6,'mil');spot(20.4,5.4,'mil');J.litter(18,29,3,8,12);
        for(const v of[13.4,14.7,16])J.cubicle(.9,v,Q);J.basin(6.1,15,-Q);J.basin(6.1,16,-Q);
        for(const[u,v]of[[12.6,14.6],[16.8,14.6],[12.6,17.4]])J.table(u,v,0,1.4,.9,4);fridge(19.5,18.9,-Q);counter(19.55,17.9,-Q);J.stove(19.5,17,-Q);J.sink(19.5,16.1,-Q);J.plant(10,19);J.litter(10,19,12,19,18);spot(17,17.8);
        if(!still)crew(T,y,[3,10],[26,10],[10.3,6.8],[22,6.4],[14.6,16.2],[4,13])}})};

  // ================= above the shops =================
  // stairs that run along u: the stairwell is made in a frame turned a quarter. Hole as in the building's own frame, one comes up at its low end
  const turned=(U,w,fn)=>frame(U.x,U.z,U.w,U.d,'senw'[('senw'.indexOf(U.face)+3)%4],()=>{const[a,b,c,d]=U.hole;fn(c,d,w-b,w-a)});
  const pallet=(u,v,r)=>put(u,v,0,1.3,1.1,1,b=>{b.box(0,.08,0,1.3,.14,1.1,'#8d7150');for(let t=0;t<2;t++)b.box(0,.38+t*.42,0,1.15,.4,1,tn('#a8895c',.85+hash(r,t)*.3))});
  const doShop=(U,no)=>{const Y=upYs(U.H,U.fl),hole=U.hole,key=U.x+U.z,A=2.99,S=9.96;let T;
    shell(U,Y,(w,d)=>{T=tower(0,w,0,d,Y);for(let i=1;i<=U.fl;i++)plate(0,w,0,d,hole,'#84806f',Y[i]);cover(0,w,0,d,U.H+.3+U.fl*FLOORH);
      turned(U,w,(a,b,c,e)=>indoors(()=>stairwell(T,a,b,c,e,Y,{col:'#8a7a62',spine:'#b9ae98',n:['G',...Array.from({length:U.fl},(_,i)=>i+1)]})))});
    for(let i=1;i<=U.fl;i++)storeyPiece(U,i,Y[i],(w,d)=>{const y=Y[i],r=j=>hash(key*.53+j*3.7,i*2.9+j),hall='#c3bba8',col=wallsC[r(1)*6|0],n=Math.floor((w-.8)/2.4),st=w/n,nail=shopNail(key,i,U.fl),last=i===U.fl,big=w>15,bx=big?st*5:w-.3,R=bx-(big?.08:0),L=st*3,M=d-4.9,e1=big?st*5:w-.3;
      const use=!last&&['food','tools','med','guns'].includes(U.shop)&&r(2)<.6?'stock':r(2)>.82?'office':'flat',state=r(3)<(last?.35:.12)?3:r(3)<.68?0:1;
      ceil(.3,w-.3,.3,d-.3,last?null:hole,H);lamp(2.3,1.7,H-.08);lining(U,i,'b',.3,4.45,w,d,hall);rect(4.45,S-.06,.24,.26,F,H,hall);lining(U,i,'l',.3,A,w,d,hall);J.litter(.8,4,.8,2.8,6);
      wall(false,S,.3,A,H,hall,[],{T:.12,trim:io.trim});if(!still)crew(T,y,[2.6,1.7]);
      if(nail){wall(true,A,.3,S,H,hall,[],{T:.12,trim:io.trim});nailed(2,A-.08,PI,no+i,y);return}
      wall(true,A,.3,w-.3,H,col,[[1.4,2.56,'d'],[11,12.12,'d'],...(big?[[bx+.5,bx+1.62,'d']]:[])],{T:.14,trim:io.trim});
      const fc=use==='flat'?floorsC[r(5)*5|0]:use==='stock'?'#8d8878':'#77746a';rect(.3,w-.3,A,d-.3,F,F+.006,fc);if(use!=='office')for(let v=A+.9;v<d-.4;v+=.9)rect(.3,w-.3,v-.01,v+.01,F+.006,F+.009,tn(fc,.7));
      lining(U,i,'f',.3,w-.3,w,d,col);for(const q of['l','r'])lining(U,i,q,A,d-.3,w,d,col);
      // the bath, and a closet beside it where there is room
      rect(S,R,.3,A,F,F+.008,'#a9b0ac');lining(U,i,'b',S,R,w,d,'#c9ccc4');if(!big)lining(U,i,'r',.3,A,w,d,'#c9ccc4');lamp(11.4,1.8,H-.08);J.toilet(10.6,.66,0);J.basin(R-.35,2.5,-Q);if(use==='flat')J.tub(R-.44,1.2,Q);if(r(6)<.7)bathcab(S+.19,1.9,Q,y);
      if(big){wall(false,bx,.3,A,H,col,[],io);rect(bx,w-.3,.3,A,F,F+.006,fc);lining(U,i,'b',bx,w-.3,w,d,col);lining(U,i,'r',.3,A,w,d,col);lamp((bx+w)/2,1.8,H-.08);cab(w-.62,1.5,-Q,r(7)<.5?'trunk':'cupboard',1.3,.55,1.9,'#6d4a35');if(r(8)<.5&&w>17)spot(bx+1,1.2)}
      if(use==='flat'){
        wall(false,L,M,d-.3,H,col,[],io);wall(true,M,L,w-.3,H,col,[[L+.3,L+1.42,'d'],...(big?[[e1+.3,e1+1.42,'d']]:[])],io);if(big)wall(false,e1,M,d-.3,H,col,[],io);
        for(const[u,v]of[[L/2,d-3.4],[2.4,A+1.6],[(L+w)/2,(A+M)/2],[(L+e1)/2,d-2.4],...(big?[[(e1+w)/2,d-2.4]]:[])])lamp(u,v,H-.08);
        // the kitchen along the side wall, the table, the sofa before the television
        fridge(w-.68,4.55,-Q);counter(w-.64,5.5,-Q);J.stove(w-.64,6.42,-Q);J.sink(w-.64,7.28,-Q);
        if(state===3){for(let q=0;q<3;q++)mattress(1.5+q*1.3,d-1.6,PI,['#7a4f45','#55707f','#5f6e50'][q]);candles(2.6,d-3.6);locker(.6,A+2.6,Q);J.table(L+2,5.5,0,1.3,.8,2);J.blood(L*.6,6.6,.9);J.litter(.8,L,A+1,d-3,20);spot(L-1.4,d-3.4,'mil');spot(3.4,A+1.4,'med');
          words(.3+.03,d-3.4,F+1.8,Q,pick(['WE WENT TO THE HOTEL','DO NOT OPEN THE SHOP','STILL HERE','GOD HELP US']),2.2,.36,tn(col,.9),'#7a1e18')}
        else{J.tv(.62,d-3.3,Q);J.sofa(3.5,d-3.3,-Q);J.low(2.3,d-3.3,Q);J.rug(2.3,d-3.3,2.4,1.9);J.plant(.7,d-.8);cab(.62,A+2.4,Q,'cupboard',1.3,.5,1.9,'#6a4c32');if(st*3>7.5)J.desk(L-1.6,d-.72,PI,1.3,true);J.table(L+2,5.5,0,1.3,.8,state?0:4);if(state){fallen(L+.9,6.6,r(9)*6);J.blood(L-1,A+2,.8)}J.litter(1,L,A+1,d-2,state?24:8);spot(L-1.2,A+2.6)}
        const bed=(u,wd)=>{J.bed(u,d-1.74,PI,wd)};bed(e1-1,1.5);night(e1-2.06,d-.62,PI);cab(e1-.9,M+.4,0,'wardrobe',1.2,.55,1.9,pick(['#7a5a3c','#8a6a48','#9a8a6a']));J.rug(L+1.5,d-2.4,1.3,1.8);if(state===1)J.litter(L+.5,e1-.6,M+1,d-.8,14);spot(L+1.3,d-1.6,r(10)<.2?'med':'town');
        if(big){const k9=w-.3-e1>3.5;bed(w-.92,1);if(k9){J.desk(e1+.5,d-2.6,Q,1.2,r(11)<.5);J.rug(e1+2.6,d-2.6,1.6,1.2);cab(w-1,M+.4,0,'wardrobe',1.2,.55,1.9,'#8a6a48')}}
        if(!still&&state!==3)crew(T,y,[L-.6,A+1.2],...(r(12)<.5?[[L+2.2,M+1.3]]:[]))}
      if(use==='stock'){for(const u of[w*.28,w*.5,w*.72])for(const v of[A+2.6,d-3])lamp(u,v,H-.08);
        const kd=U.shop==='tools'?'trunk':'shelf';J.shelf(4,d-3.6,Q,3.6,kd);if(U.shop!=='guns')J.shelf(w-4.4,d-3.6,Q,3.6,kd);
        if(U.shop==='med'){med(w-.6,A+2,-Q);med(w-.6,A+3.5,-Q);J.worktop(7,A+2.6,0,2.4,.8)}else if(U.shop==='guns'){locker(w-.6,A+2,-Q);J.safe(w-.6,A+3.8,-Q);J.worktop(7.4,A+2.8,0,2.6,.8);J.worktop(w-3.6,d-2.6,Q,2.6,.8);spot(w-2.4,A+2.6,'mil')}else{cab(w-.62,A+2.4,-Q,'cupboard',1.2,.55,1.9,'#6f6a58',true);J.table(6.6,A+2.6,0,1.6,.9,2)}
        pallet(.3+1.1,d-1.3,no);pallet(w/2,d-1.5,no+1);if(r(13)<.6)pallet(w-1.4,d-1.3,no+2);J.desk(w/2-.2,d-4.6,0,1.3);J.office(w/2-.2,d-5.5,0);J.litter(1,w-1,A+1,d-1,26);spot(w/2+1.6,d-3.2,U.shop==='med'?'med':'town');if(!still)crew(T,y,[w/2,A+1.2],[w-2.4,d-2.2])}
      if(use==='office'){for(const u of[w*.25,w*.5,w*.75])for(const v of[A+2.6,d-3])lamp(u,v,H-.08);wall(false,L,M,d-.3,H,col,[],io);wall(true,M,L,w-.3,H,col,[[L+.5,L+1.62,'d']],io);
        for(const v of[d-1.9,d-4.4])for(const u of[2,4.8]){J.desk(u,v,0,1.5);J.office(u,v-.9,0)}J.board(.27,A+2.4,Q,2,1,'#c2b08a','#3a2a1a');cab(w-.62,A+2,-Q,'cupboard',1.2,.5,1.9,'#6f7a72',true);cab(w-.62,A+3.5,-Q,'cupboard',1.2,.5,1.9,'#6f7a72',true);J.seats(L+2.4,A+.5,0,3);J.plant(L-.5,d-.8);
        J.desk((L+w)/2,d-2.2,0,2);J.office((L+w)/2,d-3.2,0);J.chair((L+w)/2,d-1.2,PI);cab(w-.64,d-1.6,-Q,'vault',1.3,.6,1.6,'#4a4f50');J.rug((L+w)/2,d-2.4,3.4,2.4);J.litter(1,w-1,A+1,d-1,30);spot(L-1.4,A+2.2);spot(L+1.1,d-1.2,'town');if(!still)crew(T,y,[L,A+1.8],[L+1.2,d-3.6])}})};

  // ================= the bank =================
  const doBank=U=>{const Y=upYs(U.H,1),hole=U.hole,y=Y[1],C=7.714,D=10.286,V=11;let T;
    shell(U,Y,(w,d)=>{T=tower(0,w,0,d,Y);plate(0,w,0,d,hole,'#a39c8b',y);cover(0,w,0,d,U.H+.3+FLOORH);indoors(()=>stairwell(T,...hole,Y,{col:'#a9a293',n:['G']}))});
    storeyPiece(U,1,y,(w,d)=>{const iw='#cdc6b4',o={...io,dado:'#7a6a52'},t={T:.12,trim:io.trim};ceil(.3,w-.3,.3,d-.3,null,H);
      wall(true,V,.3,w-.3,H,iw,[[8.3,9.7,'o',2.45]],o);wall(false,C,.3,V,H,iw,[[3,4.12,'d'],[7.4,8.52,'d']],o);wall(false,D,.3,V,H,iw,[[7.4,8.52,'d']],o);wall(true,5.5,.3,C,H,iw,[],io);wall(true,5.5,D,w-.3,H,iw,[],io);wall(false,D,V,d-.3,H,iw,[[13.4,14.6,'d']],o);
      wall(false,3.46,12.46,18.36,H,iw,[],t);wall(true,12.52,.3,3.52,H,iw,[],t);
      for(const q of['b','f'])lining(U,1,q,.3,w-.3,w,d,iw);for(const q of['l','r'])lining(U,1,q,.3,d-.3,w,d,iw);
      for(const[u,v]of[[9,3],[9,8],[4,3],[4,8.2],[14,8.2],[6.8,13.4],[6.8,18.6],[1.9,19.8],[14,13.6],[14,18.6]])lamp(u,v,H-.08);rect(C,D,.3,V,F,F+.008,'#7a5f48');
      // behind a steel door nobody can open: the boxes of those who could pay
      shut(D-.09,3.4,y,'#5a6064',-Q);words(D-.1,2.2,F+1.75,-Q,'DEPOSITS',1,.24,'#3a3f40','#e6e1d3');
      // the archive, the meeting room, the canteen
      for(const v of[1.3,2.7,4.3])cab(.62,v,Q,'cupboard',1.2,.5,1.9,'#6f7a72',true);J.shelf(4,1.3,0,3.6,'shelf');J.table(4.6,4,0,1.6,.8,0);J.litter(1,7.2,.8,5,30);spot(2.4,3.2);
      J.table(4,8.2,0,3.4,1.2,4);for(const u of[2,6])J.office(u,8.2,u<4?Q:-Q);J.board(4,5.6,0,2.6,1.2,'#e6e4da','#2f4f86');J.plant(.8,10.4);J.litter(1,7,6,10.6,10);
      fridge(17.3,6.2,-Q);counter(17.35,7.2,-Q);J.sink(17.35,8.3,-Q);J.table(13.4,8.4,0,1.5,.9,4);J.sofa(13,10.45,PI);J.litter(11,17,6,10,10);spot(11.5,9.7,'town');
      // the clerks
      for(const v of[14,17,20])for(const u of[5.4,8]){J.desk(u,v,0,1.5);if(h1()<.8)J.office(u,v-.9,0);else fallen(u,v-1,h1()*6)}cab(4.6,V+.4,0,'cupboard',1.2,.5,1.9,'#6f7a72',true);J.plant(1,11.8);J.litter(3.8,9.8,12,21,34);J.blood(6.6,15.6,1.1);spot(6.7,18.6);J.sofa(1.9,21.1,PI);
      // the manager
      J.desk(14,16.4,0,2.2);J.office(14,15.3,0);for(const u of[13.3,14.7])J.chair(u,17.7,PI);J.rug(14,17,4.4,3.6);cab(17.3,13,-Q,'vault',1.3,.6,1.6,'#4a4f50');cab(17.3,15,-Q,'wardrobe',1.2,.55,1.9,'#5a3d28');J.sofa(11.1,18.6,Q);J.low(12.3,18.6,Q);J.plant(17.2,21.1);J.board(14,V+.1,0,2,1.1,'#5a4a3a','#c9a13a');J.blood(15.4,18.8,.9);spot(12,20.6,'mil');
      if(!still)crew(T,y,[9,5],[4.4,10],[7,12.4],[11.6,13.6],[12,7])})};

  // ================= the prison =================
  const doPrison=U=>{const Y=upYs(U.H,1),hole=U.hole,y=Y[1],st=70/23,A=5.5,B=20.5,W0=st*5,CW=22;let T;
    shell(U,Y,(w,d)=>{T=tower(0,w,0,d,Y);plate(0,w,0,d,hole,'#8f908b',y);cover(0,w,0,d,U.H+.3+FLOORH);turned(U,w,(a,b,c,e)=>indoors(()=>stairwell(T,a,b,c,e,Y,{col:'#8d9490',spine:'#a8a69a',n:['A']})))});
    storeyPiece(U,1,y,(w,d)=>{const iw='#b4b6ae',steel='#4a4f50',t={T:.12,trim:'#6a6f70'},o={T:.16,trim:'#6a6f70'};ceil(.3,w-.3,.3,d-.3,null,H);
      for(const q of['b','f'])lining(U,1,q,.3,w-.3,w,d,iw);for(const q of['l','r'])lining(U,1,q,.3,d-.3,w,d,iw);for(const v of[11.54,14.46])wall(true,v,61.5,67.62,H,iw,[],t);wall(false,67.56,11.48,14.52,H,iw,[],t);
      // the cells: a bunk, a toilet, a basin, bars in front
      const open=(i,s)=>hash(i*1.9,s*2.7+5)<.62;
      for(const s of[-1,1]){const V=(a,b)=>s<0?[a,b]:[d-b,d-a],f=s<0?A:B,T0=s<0?0:PI,at=e=>s<0?e:d-e;
        for(let i=5;i<=CW;i++)wall(false,i*st,...V(.3,A),H,iw,[],{T:.14,bare:1});
        for(let i=5;i<CW;i++){const u=i*st,o=open(i,s);for(let j=0;j<8;j++){const a=u+.2+j*.38;if(o&&a>u+1.45&&a<u+2.6)continue;put(a,f,0,0,0,0,b=>b.cyl(0,1.4,0,.022,.022,2.8,steel,6))}
          for(const yy of[.3,1.3,2.5])for(const[a,c]of o?[[u+.07,u+1.42],[u+2.62,u+st-.07]]:[[u+.07,u+st-.07]])rect(a,c,f-.03,f+.03,F+yy,F+yy+.06,steel);
          for(const[a,c]of o?[[u,u+1.42],[u+2.62,u+st]]:[[u,u+st]]){k.hit(a,c,f-.06,f+.06,F,2.8);if(!still)Object.assign(cols[cols.length-1],{up:1,thin:1})}
          if(o)put(u+2.62,f-s*.55,0,0,0,0,b=>{for(let j=0;j<4;j++)b.cyl(0,1.4,(j-1.5)*.3,.022,.022,2.7,steel,6);for(const yy of[.1,1.4,2.7])b.box(0,yy,0,.05,.05,1.1,steel)});
          J.bunk(u+.62,at(1.4),T0);J.toilet(u+st-.42,at(.68),T0);J.basin(u+st-.3,at(1.9),-Q);if(hash(i,s+2)<.3)J.litter(u+1.3,u+2.6,...V(1.4,4.8),5);if(hash(i,s+7)<.12)J.blood(u+1.9,at(3.2),.8);if(o&&hash(i*3.1,s+4)<.22)spot(u+1.9,at(3.4),'town')}
        for(let u=20;u<66;u+=9)lamp(u,s<0?7.5:18.5,H-.08);J.litter(16,68,...V(6,9),30)}
      // between the two rows: the sick bay, the library, the laundry
      const m0=st*6,m1=st*10,m2=st*15,m3=st*19,p=9.5,q=16.5;
      wall(true,p,m0,m3,H,iw,[[m0+5,m0+6.2,'d'],[m1+7,m1+8.2,'d'],[m2+5,m2+6.2,'d']],o);wall(true,q,m0,m3,H,iw,[[m0+3,m0+4.2,'d'],[m1+4,m1+5.2,'d'],[m2+7,m2+8.2,'d']],o);for(const u of[m0,m1,m2,m3])wall(false,u,p,q,H,iw,[],o);
      for(const u of[m0+3,m0+9,m1+4,m1+11,m2+3,m2+9,60])lamp(u,13,H-.08);
      for(const u of[m0+8,m0+10])J.bed(u,15.3,PI,.9);J.bed(m0+1,15.3,PI,.9);med(m1-.45,11,-Q);med(m0+2.6,p+.42,0);J.desk(m0+8.6,p+.6,0,1.4);J.office(m0+8.6,p+1.5,PI);J.basin(m0+.35,12.6,Q);J.curtain(m0+6.6,14.6,Q,1.8);J.blood(m0+5,13,1);J.litter(m0+1,m1-1,10,16,12);spot(m0+6,11.8,'med');
      for(const u of[m1+1.1,m1+13.9])J.board(u-.0,p+.1,0,1.4,1,'#5a4a3a','#c9a13a');for(const u of[m1+3.4,m1+11])J.table(u,12.6,0,2.2,1,4);cab(m1+.45,14.4,Q,'cupboard',1.3,.5,1.9,'#7a5a3c');cab(m2-.45,14.4,-Q,'cupboard',1.3,.5,1.9,'#7a5a3c');cab(m2-.45,11.6,-Q,'cupboard',1.3,.5,1.9,'#6a4c32');J.litter(m1+1,m2-1,10,16,26);spot(m1+7.4,13.4);
      for(let a=0;a<4;a++)put(m2+.5,10.6+a*.78,Q,.68,.66,.9,b=>{b.box(0,.45,0,.66,.9,.66,'#dcdcd4');b.cyl(0,.45,.335,.22,.22,.03,'#8d9490',14,1,Q);b.cyl(0,.45,.352,.16,.16,.01,'#22302f',14,1,Q)});J.worktop(m2+4,13.2,0,2.6,.9);J.worktop(m2+8.6,12.4,0,2.6,.9);cab(m3-.45,14.6,-Q,'wardrobe',1.2,.55,1.9,'#8a8f86');J.litter(m2+1,m3-1,10,16,20);spot(m2+6.4,14.6);
      words(40,p-.1,F+1.9,PI,'KEEP RIGHT. NO TALKING.',3.4,.36,'#b4b6ae','#3a3f40');words(40,q+.1,F+1.9,0,'KEEP RIGHT. NO TALKING.',3.4,.36,'#b4b6ae','#3a3f40');
      // the staff's end
      const E=6.5+3.25,G=13,h=st*3;wall(false,W0,.3,d-.3,H,iw,[[10.8,12.2,'o',2.45],[7,8.1,'d'],[17.6,18.7,'d']].slice(0,1),o);wall(true,E,.3,W0,H,iw,[[3,4.2,'d'],[11,12.2,'d']],o);wall(true,G,.3,W0,H,iw,[[4,5.2,'d'],[11,12.2,'d']],o);wall(false,h,.3,E,H,iw,[],o);wall(false,h,G,d-.3,H,iw,[],o);
      for(const[u,v]of[[4.6,4.6],[12,4.6],[4.6,11.4],[11,11.4],[4.6,19],[12,19]])lamp(u,v,H-.08);
      // control: screens and keys. Lockers and showers next door
      put(1.05,4.8,Q,3.6,.8,.95,b=>{b.box(0,.74,0,3.6,.04,.72,'#3f4748');b.box(0,.37,-.2,3.6,.72,.04,'#4f585a');for(let t=0;t<4;t++){b.box(-1.35+t*.9,1.02,-.15,.7,.46,.05,'#26282a');b.box(-1.35+t*.9,1.02,-.122,.62,.38,.006,'#131a1d')}});J.office(2.1,4,-Q);J.office(2.1,5.7,-Q);J.safe(6.6,.66,0);locker(h-.5,3.4,-Q);J.board(6.4,E-.1,PI,1.2,.9,'#c2b08a','#3a2a1a');J.litter(1,8.6,1,9,14);spot(5,3,'mil');
      for(let a=0;a<3;a++)locker(h+1.2+a*1.6,.66,0);J.bench(h+2.8,3,0,2);J.sofa(W0-.6,5.6,-Q);fridge(h+.5,7.6,Q);counter(h+.45,6.5,Q);J.litter(h+.6,W0-.6,1,9,10);J.blood(h+3,5,.9);spot(h+4,4.4,'mil');
      // the governor, and what is written about everyone
      J.desk(4.6,20.4,0,2.2);J.office(4.6,21.5,PI);for(const u of[3.9,5.3])J.chair(u,19,0);J.rug(4.6,20.4,4.6,3.6);J.sofa(.85,16.6,Q);cab(h-.5,20,-Q,'vault',1.3,.6,1.6,'#4a4f50');cab(h-.5,17,-Q,'wardrobe',1.2,.55,1.9,'#5a3d28');J.plant(.8,25);J.plant(8.5,25);J.litter(1,8.6,14,25,12);spot(2.2,23.6,'mil');
      for(const v of[15,16.5,18,19.5])cab(W0-.42,v,-Q,'cupboard',1.2,.5,1.9,'#6f7a72',true);J.shelf(h+2,21.4,Q,3.6,'shelf');J.desk(W0-2.6,24.8,PI,1.4);J.office(W0-2.6,23.9,0);J.litter(h+.6,W0-.8,14,25,40);spot(h+3.6,18.4);
      J.blood(30,7.4,1.3);J.blood(52,18.2,1.2);J.blood(7,11.4,1);
      if(!still)crew(T,y,[20,7.5],[34,7.5],[50,7.5],[24,18.5],[42,18.5],[58,18.5],[10,11.4],[m1+6,14.6],[m0+6,14],[5,7])})};

  const KINDS={flats:doFlats,hotel:doHotel,school:doSchool,police:doPolice,shop:doShop,bank:doBank,prison:doPrison};
  // the first kinds keep the first box numbers
  const late=U=>['shop','bank','prison'].includes(U.kind);UPPERS.sort((a,b)=>late(a)-late(b));
  UPPERS.forEach((U,no)=>KINDS[U.kind]?.(U,no))}
