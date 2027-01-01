// ---------- what is seen on foot and from a car: the forest floor, the roadsides, street furniture and small stories ----------
// Called at the end of buildGrounds, with its helpers. Nothing here is loot, and no box or car is added. The small things are drawn only
// from near by (plants.clutter this side of MID, the inner mesh of a piece beyond it), so most of them cost nothing at a distance.
const scatter={small:0,big:0,rails:0,signs:0,scenes:0,at:{}};

function buildScatter({inYard,free,block,blocked,roadGap,taken,tint}){
  // Everything here is only written down when the game starts: what it is and where. The shapes are made when somebody comes near (pieces in
  // outland.js) and thrown away again, so the whole countryside costs very little memory.
  const Q=Math.PI/2,TILE=56,tiles=new Map();
  const note=(k,x,z,ry,fn)=>{const i=Math.floor(x/TILE),j=Math.floor(z/TILE),n=i+','+j;let t=tiles.get(n);if(!t)tiles.set(n,t={x:(i+.5)*TILE,z:(j+.5)*TILE,big:[],small:[]});t[k].push([x,height(x,z),z,ry,fn])};
  const play=(b,L)=>{for(const[x,y,z,ry,fn]of L){b.M=mat4(x,y,z,1,1,1,ry);fn(b);b.M=null}};
  const tiny=(x,z,ry,fn)=>{note('small',x,z,ry,fn);scatter.small++};
  const big=(x,z,ry,fn)=>{note('big',x,z,ry,fn);scatter.big++};
  const dry=(x,z)=>!deepWater(x,z)&&lakeD(x,z)>1.5&&Math.max(Math.abs(x),Math.abs(z))<HALF-16;
  // clear ground for something small that nobody bumps into
  const bare=(x,z,r)=>!inYard(x,z,r)&&dry(x,z)&&roadGap(x,z)>r+.4&&!blocked(x,z,r)&&!taken(loot,x,z,r+.4)&&!taken(boxes,x,z,r+.8)&&floorAt(x,z)<height(x,z)+.05;
  const pick=(k,a)=>a[(k*a.length)|0];

  // ================= the forest floor =================
  const bark='#4a3828',cut='#b08a5c';
  const fallen=(x,z,h)=>{if(!free(x,z,1.5,{verge:1.5}))return;const ry=h*6.3,L=2.4+hash(x,z)*1.8,r=.22+hash(z,x)*.1,c=Math.cos(ry),s=Math.sin(ry),e=L/2;
    if(Math.abs(height(x+s*e,z+c*e)-height(x-s*e,z-c*e))>.6)return;
    const y=height(x,z),pitch=Math.atan2(height(x-s*e,z-c*e)-height(x+s*e,z+c*e),L);big(x,z,ry,b=>{b.M=mat4(x,y+r*.8,z,1,1,1,ry,pitch);
    b.cyl(0,0,0,r,r*1.1,L,tint(bark,.85+h*.4),8,1,Q);for(const q of[-1,1])b.cyl(0,0,q*(e+.008),r*.75,r*.75,.014,cut,8,1,Q);
    for(let i=0;i<3;i++){const t=-e+.5+i*(L-1)/2,a=hash(i,x)*2.4+.4;b.box(Math.cos(a)*(r+.07),Math.sin(a)*(r+.07),t,.2,.06,.07,bark,(hash(i,z)-.5),0,a)}
    for(let i=0;i<6;i++)b.ball((hash(i,z)-.5)*r,r*.85,-e+hash(z,i)*L,.07+hash(i,3)*.08,tint('#5c7033',.8+hash(i,4)*.4),.4,1,0,i)});
    for(let t=-e+.2;t<=e-.1;t+=.4)block(x+s*t,z+c*t,r,.6);(scatter.at.log??=[]).push([x,z])};
  const stump=(x,z,h)=>{if(!free(x,z,.45))return;const r=.22+h*.18;big(x,z,h*6,b=>{b.cyl(0,.22,0,r,r*1.25,.46,bark,9);b.cyl(0,.455,0,r*.92,r*.92,.014,cut,9);b.cyl(0,.465,0,r*.4,r*.4,.006,'#8a6a44',9);
    for(let i=0;i<4;i++){const a=i*Q+h;b.box(Math.sin(a)*r*1.25,.05,Math.cos(a)*r*1.25,.12,.1,.4,bark,a)}b.box(0,.6,r*.6,r*1.4,.3,.05,tint(bark,.8),0,.15)});block(x,z,r,.55)};
  const ferns=(x,z,h)=>{if(!bare(x,z,.6))return;tiny(x,z,h*6,b=>{for(let p=0;p<3;p++){const X=(hash(p,x)-.5)*1.3,Z=(hash(z,p)-.5)*1.3,col=tint('#55772e',.75+hash(p,z)*.5);
      for(let i=0;i<7;i++){const a=i*.9+p,l=.34+hash(i,p)*.22;b.box(X+Math.sin(a)*l*.45,.2,Z+Math.cos(a)*l*.45,.13,.012,l,col,a,-.55);b.box(X+Math.sin(a)*l*.95,.23,Z+Math.cos(a)*l*.95,.07,.01,l*.4,col,a,.35)}}})};
  const toadstools=(x,z,h)=>{if(!bare(x,z,.5))return;const red=h<.5;tiny(x,z,h*6,b=>{for(let i=0;i<7;i++){const X=(hash(i,x)-.5)*.8,Z=(hash(z,i)-.5)*.8,s=.5+hash(i,5);b.cyl(X,.07*s,Z,.022*s,.03*s,.14*s,'#e8e2d0',5);b.cyl(X,.15*s,Z,.012,.085*s,.07*s,red?'#b0382c':'#9a7448',7);if(red)for(let j=0;j<3;j++)b.box(X+Math.sin(j*2)*.035*s,.17*s,Z+Math.cos(j*2)*.035*s,.016,.012,.016,'#f0ead8')}})};
  const litterWood=(x,z,h)=>{if(!bare(x,z,.8))return;tiny(x,z,h*6,b=>{for(let i=0;i<9;i++){const a=hash(i,x)*3.1,X=(hash(i,z)-.5)*2,Z=(hash(x,i)-.5)*2,l=.3+hash(z,i)*.7;b.box(X,.03,Z,.035,.035,l,'#54402e',a,.06);if(i%3===0)b.box(X+.1,.03,Z,.025,.025,l*.5,'#54402e',a+.8)}
      for(let i=0;i<14;i++)b.ball((hash(i,7)-.5)*2,.03,(hash(7,i)-.5)*2,.045,'#6e4c2e',1.4,1,0,i);for(let i=0;i<20;i++)b.box((hash(i,9)-.5)*2.4,.012+i*.0004,(hash(9,i)-.5)*2.4,.1,.006,.07,pick(hash(i,z),['#7c6431','#8a5a2c','#6a6a30','#94702c']),i*2)})};
  const stones=(x,z,h)=>{if(!free(x,z,.8,{verge:1}))return;const s=.35+h*.4;big(x,z,h*6,b=>{b.ball(0,s*.25,0,s,tint('#7f827a',.8+hash(x,z)*.35),.7,1,0,.3);b.ball(s*.9,s*.12,s*.4,s*.45,tint('#73766e',.9),.7,1,0,2);b.ball(0,s*.75,0,s*.5,'#5c7033',.35,1,0,3)});block(x,z,s*.8,s*.9+.2)};
  const STEP=13;
  for(let gx=-HALF+20;gx<HALF-20;gx+=STEP)for(let gz=-HALF+20;gz<HALF-20;gz+=STEP){const x=gx+hash(gx,gz)*STEP,z=gz+hash(gz,gx+5)*STEP,h=hash(gx+11,gz+3),k=hash(gx+7,gz+13);
    if(woodAt(x,z)>.45)(k<.1?fallen:k<.2?stump:k<.44?ferns:k<.56?toadstools:k<.72?litterWood:k<.78?stones:()=>{})(x,z,h);
    else if(k<.035)stones(x,z,h);else if(k<.07&&bare(x,z,1))tiny(x,z,h*6,b=>{for(let i=0;i<26;i++){const X=(hash(i,x)-.5)*2.2,Z=(hash(z,i)-.5)*2.2,H=.14+hash(i,3)*.2;b.box(X,H/2,Z,.012,H,.012,'#5f7434');b.box(X,H,Z,.07,.018,.07,pick(h,['#e0c050','#e6e4f0','#b65a5a','#8a7ac0','#e8923a']),i)}})}

  // ================= the roadsides =================
  const plate=(x,z,ry,kind,h)=>{if(!free(x,z,.25,{verge:.5}))return;big(x,z,ry,b=>{b.cyl(0,1.05,0,.04,.04,2.1,'#8d928c',6);
      if(kind==='speed'){b.cyl(0,2.3,.04,.38,.38,.03,'#b8352c',14,1,Q);b.cyl(0,2.3,.062,.29,.29,.014,'#ecebe2',14,1,Q);const n=pick(h,['50','80','30']);for(let i=0;i<2;i++){const X=-.09+i*.18;if(n[i]==='0'){for(const e of[-.045,.045])b.box(X+e,2.3,.075,.028,.2,.006,'#1d1f20');for(const e of[-.09,.09])b.box(X,2.3+e,.075,.09,.028,.006,'#1d1f20')}else{b.box(X,2.39,.075,.11,.028,.006,'#1d1f20');b.box(X,2.3,.075,.11,.028,.006,'#1d1f20');b.box(X,2.21,.075,.11,.028,.006,'#1d1f20');b.box(X-(n[i]==='5'?.045:-.045),2.345,.075,.028,.09,.006,'#1d1f20');b.box(X+.045,2.255,.075,.028,.09,.006,'#1d1f20')}}}
      else if(kind==='bend'){b.box(0,2.3,.04,.62,.62,.03,'#e0a828',0,0,Q/2);const d=h<.5?1:-1;b.box(-.06*d,2.18,.06,.08,.24,.008,'#1d1f20');b.box(.01*d,2.36,.06,.08,.22,.008,'#1d1f20',0,0,-.75*d);b.box(.1*d,2.43,.062,.14,.14,.006,'#1d1f20',0,0,Q/2)}
      else{b.box(0,2.25,.04,.34,.48,.03,'#2f5d46');b.box(0,2.34,.058,.2,.03,.006,'#ecebe2');b.box(0,2.18,.058,.08,.12,.006,'#ecebe2')}
      b.box(0,2.3,.02,.3,.3,.015,'#5a6064')});block(x,z,.12,2.6);scatter.signs++};
  const railSeg=(x,z,ry)=>{if(!free(x,z,.5,{verge:.4,gap:0}))return false;const c=Math.cos(ry),s=Math.sin(ry),y=height(x,z),pitch=Math.atan2(height(x-s*1.5,z-c*1.5)-height(x+s*1.5,z+c*1.5),3);big(x,z,ry,b=>{b.M=mat4(x,y,z,1,1,1,ry,pitch);
    for(const e of[-.75,.75])b.box(0,.38,e,.09,.76,.12,'#6d7270');b.box(0,.62,0,.05,.26,3.04,'#b7bcb8');for(const h of[.55,.69])b.box(.032,h,0,.02,.05,3.04,'#d5d9d4')});
    for(let t=-1.25;t<=1.3;t+=.5)solid({x:x+s*t,z:z+c*t,r:.14,y0:y-.5,y1:y+.8,fence:1});scatter.rails++;return true};
  const rubbish=(x,z,h)=>tiny(x,z,h*6,b=>{for(let i=0;i<5;i++){const X=(hash(i,x)-.5)*1.8,Z=(hash(z,i)-.5)*1.8,k=(hash(i,h)*5)|0;
    if(k===0)b.cyl(X,.035,Z,.033,.033,.12,pick(hash(i,2),['#b8352c','#3f6a88','#c9c6ba']),7,1,Q,0,i);else if(k===1){b.cyl(X,.04,Z,.04,.04,.2,'#4f7a5a',6,1,Q,0,i*2);b.cyl(X+Math.sin(i*2)*.13,.04,Z+Math.cos(i*2)*.13,.015,.015,.07,'#4f7a5a',5,1,Q,0,i*2)}
    else if(k===2)b.box(X,.012,Z,.3,.01,.22,'#d6d2c4',i,.04);else if(k===3)b.bev(X,.07,Z,.24,.14,.18,'#b08d5c',i*1.3);else b.ball(X,.05,Z,.09,'#d9d9d2',.5,1,0,i)}});
  for(const road of ROADS){if(road.own||road.old||road.dirt)continue;const P=road.pts,hw=road.hw,len=[0];for(let i=1;i<P.length;i++)len[i]=len[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);
    const dir=i=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l]},side=(i,o)=>{const[dx,dz]=dir(i);return[P[i][0]+dz*o,P[i][1]-dx*o]};
    let lastRail=-99,lastSign=-40,lastLitter=0,lastMark=60;
    for(let i=4;i<P.length-4;i++){const[ax,az]=dir(i-3),[bx,bz]=dir(i+3),turn=ax*bz-az*bx,d=len[i],along=Math.atan2(...dir(i));
      // a crash barrier round the outside of a bend, or where the ground falls away
      if(d-lastRail>=3){const outer=turn>0?1:-1;let s=Math.abs(turn)>.3?outer:0;if(!s)for(const e of[-1,1]){const[x,z]=side(i,e*(hw+4));if(height(P[i][0],P[i][1])-height(x,z)>1.1)s=e}
        if(s){const[x,z]=side(i,s*(hw+1.05));if(roadGap(x,z)>.5&&railSeg(x,z,along))lastRail=d}}
      if(Math.abs(turn)>.36&&d-lastSign>110){const j=Math.max(0,i-8),[x,z]=side(j,-(hw+1.9));plate(x,z,Math.atan2(...dir(j))+Math.PI,'bend',turn>0?.7:.2);lastSign=d}
      if(d-lastMark>190){const s=hash(d,hw)<.5?1:-1,[x,z]=side(i,s*(hw+2));plate(x,z,along+(s>0?Math.PI:0),hash(i,d)<.6?'speed':'mark',hash(x,z));lastMark=d}
      if(d-lastLitter>23){const s=hash(d,7)<.5?1:-1,[x,z]=side(i,s*(hw+.8+hash(i,3)*1.6));if(bare(x,z,.2))rubbish(x,z,hash(x,z));lastLitter=d}}}

  // ================= the village streets =================
  const seat=(x,z,ry)=>{if(!free(x,z,.9,{verge:.5}))return;big(x,z,ry,b=>{for(const s of[-1,1]){b.box(s*.75,.22,0,.07,.44,.46,'#33393b');b.box(s*.75,.68,-.22,.06,.5,.06,'#33393b',0,-.16)}for(let i=0;i<3;i++)b.box(0,.46,-.14+i*.15,1.7,.04,.12,'#7d5a3c');for(let i=0;i<2;i++)b.box(0,.68+i*.18,-.22-i*.028,1.7,.13,.035,'#7d5a3c',0,-.16)});block(x,z,.55,.9)};
  const bin=(x,z,h)=>{if(!free(x,z,.35,{verge:.5}))return;const over=h<.25;big(x,z,h*6,b=>{if(over){b.cyl(0,.25,0,.24,.21,.7,'#3f5a4a',10,1,Q);for(let i=0;i<8;i++)b.ball((hash(i,x)-.5)*.6,.05,.45+hash(i,z)*.8,.08,pick(hash(i,3),['#d6d2c4','#b08d5c','#8a2f28']),.6,1,0,i)}else{b.cyl(0,.45,0,.26,.23,.9,'#3f5a4a',10);b.cyl(0,.94,0,.28,.28,.07,'#33393b',10)}});block(x,z,.28,.9)};
  const plug=(x,z)=>{if(!free(x,z,.25,{verge:.5}))return;big(x,z,0,b=>{b.cyl(0,.32,0,.13,.15,.64,'#b8352c',9);b.cyl(0,.68,0,.04,.15,.12,'#b8352c',9);b.cyl(0,.44,0,.06,.06,.4,'#a8302a',8,1,0,Q);b.cyl(0,.03,0,.2,.2,.06,'#8a2f28',10)});block(x,z,.17,.72)};
  const news=(x,z,ry,h)=>{if(!free(x,z,.35,{verge:.5}))return;big(x,z,ry,b=>{b.box(0,.62,0,.46,.72,.4,pick(h,['#2f5d8f','#b8352c','#c9a13a']));b.box(0,.74,.205,.34,.34,.012,'#d9d6c8');for(const s of[-1,1])b.box(s*.17,.13,0,.06,.26,.3,'#33393b')});block(x,z,.3,.98)};
  const stop=(x,z,ry,name)=>{if(!free(x,z,1.7,{verge:.7}))return false;const c=Math.cos(ry),s=Math.sin(ry);big(x,z,ry,b=>{for(const e of[-1.4,1.4])for(const f of[-.6,.6])b.box(e,1.2,f,.08,2.4,.08,'#33414a');b.box(0,2.46,0,3.1,.1,1.5,'#33414a');b.box(0,1.35,-.64,2.8,1.7,.03,'#5b7884');b.box(0,.46,-.4,2.2,.06,.4,'#7d5a3c');for(const e of[-.9,.9])b.box(e,.22,-.4,.07,.44,.3,'#33393b');b.cyl(1.9,1.3,.6,.04,.04,2.6,'#8d928c',6);b.box(1.9,2.5,.62,.5,.4,.04,'#2f5d8f');b.box(1.9,2.5,.645,.3,.16,.006,'#ecebe2')});
    for(const e of[-1.4,-.7,0,.7,1.4])block(x+c*e+s*-.6,z-s*e+c*-.6,.22,2.4);scatter.scenes++;return true};
  for(const name of['Millbrook','Elmsworth','Southgate','Route 9 Diner','Pinewood trailer park','Sunset Motel','Trading post']){const p=PLACES.find(q=>q.n===name);if(!p)continue;let n=0,stopped=false;
    for(const road of ROADS){if(road.own||road.dirt||road.old)continue;const P=road.pts;let d=0;for(let i=1;i<P.length;i++){const[ax,az]=P[i-1],[bx,bz]=P[i],l=Math.hypot(bx-ax,bz-az)||1;d+=l;if(d<9||Math.hypot(bx-p.x,bz-p.z)>p.r+15)continue;d=0;
        const s=n%2?1:-1,o=road.hw+1.5,x=bx+(bz-az)/l*s*o,z=bz-(bx-ax)/l*s*o,ry=Math.atan2(-(bz-az)*s,(bx-ax)*s),h=hash(x,z);n++;
        if(!stopped&&n>2&&stop(x-Math.sin(ry)*.8,z-Math.cos(ry)*.8,ry,name)){stopped=true;continue}
        [()=>seat(x,z,ry),()=>bin(x,z,h),()=>plug(x,z),()=>news(x,z,ry,h),()=>bin(x,z,h),()=>rubbish(x,z,h)][n%6]()}}}

  // ================= small stories =================
  // beside a road: spot number i of n along it, o metres from its edge
  const beside=(name,f,o,r,fn)=>{const road=ROADS.find(q=>q.n===name);if(!road)return;const P=road.pts;for(let k=0;k<30;k++){const i=clamp(Math.round(f*P.length)+(k%2?1:-1)*(k+1>>1)*3,1,P.length-2),[ax,az]=P[i-1],[bx,bz]=P[i+1],l=Math.hypot(bx-ax,bz-az)||1;
      for(const s of[1,-1]){const x=P[i][0]+(bz-az)/l*s*(road.hw+o),z=P[i][1]-(bx-ax)/l*s*(road.hw+o);if(free(x,z,r,{verge:Math.max(.3,o-r-.2),slope:1})){fn(x,z,Math.atan2(bx-ax,bz-az),s);scatter.scenes++;return}}}};
  const wheel=(b,x,y,z,ry,rz)=>{for(let i=0;i<14;i++){const a=i/14*6.283;b.box(x+Math.cos(a)*.31*Math.cos(ry),y+Math.sin(a)*.31,z-Math.cos(a)*.31*Math.sin(ry),.15,.035,.035,'#1f2122',ry,0,a+Q)}for(let i=0;i<4;i++)b.box(x,y,z,.6,.008,.008,'#a5a8a8',ry,0,i*Q/2)};
  const bike=(x,z,ry)=>{big(x,z,ry,b=>{const c=pick(hash(x,z),['#a8382a','#2f5d8f','#55753f']);
      // lying on its side
      for(const e of[-.55,.55]){for(let i=0;i<14;i++){const a=i/14*6.283;b.box(e+Math.cos(a)*.31,.035+(e>0&&i%5===0?.02:0),Math.sin(a)*.31,.035,.035,.15,'#1f2122',-a)}for(let i=0;i<4;i++)b.box(e,.035,0,.6,.008,.008,'#a5a8a8',i*Q/2)}
      b.box(0,.06,0,1.1,.035,.04,c);b.box(-.2,.06,.18,.7,.035,.04,c,.55);b.box(.22,.06,.18,.7,.035,.04,c,-.6);b.box(0,.06,.34,.28,.04,.07,'#26282a');b.box(.58,.1,-.28,.04,.035,.44,'#8d928c',.3)});block(x,z,.5,.2)};
  const barrier=(b,x,z,ry=0)=>{b.box(x,.45,z,1.8,.22,.34,'#a5a298',ry);b.box(x,.2,z,1.9,.4,.55,'#a5a298',ry);b.box(x,.7,z,1.75,.3,.22,'#a5a298',ry);for(const e of[-.55,0,.55])b.box(x+e*Math.cos(ry),.7,z-e*Math.sin(ry),.22,.31,.23,'#b8352c',ry)};
  // roadblocks: shoulder and one lane are shut, with room left to creep past
  for(const[name,f]of[['North highway',.45],['Southeast road',.5],['City highway',.62],['Northeast road',.4]]){const road=ROADS.find(q=>q.n===name),P=road.pts,i=Math.round(f*P.length),[ax,az]=P[i-1],[bx,bz]=P[i+1],ry=Math.atan2(bx-ax,bz-az),c=Math.cos(ry),s=Math.sin(ry),
      W=(u,v)=>[P[i][0]+c*u+s*v,P[i][1]-s*u+c*v],ok=(u,v,r)=>{const[x,z]=W(u,v);return!blocked(x,z,r)&&!taken(carSpots,x,z,3.5)&&!taken(loot,x,z,r+.4)};
    for(const u of[road.hw-.6,road.hw-2.6,road.hw+1.4])if(ok(u,0,.9)){const[x,z]=W(u,0);big(x,z,ry,b=>barrier(b,0,0));for(const e of[-.6,0,.6]){const[X,Z]=W(u+e,0);block(X,Z,.34,.9)}}
    for(let k=0;k<5;k++){const[x,z]=W(road.hw-3.6-k*.12,-2-k*2.2);if(ok(road.hw-3.6-k*.12,-2-k*2.2,.2))big(x,z,0,b=>{b.box(0,.02,0,.34,.04,.34,'#26282a');b.cyl(0,.3,0,.03,.14,.54,'#d4682a',8);b.cyl(0,.34,0,.075,.09,.09,'#e6e4da',8)})}
    for(let k=0;k<2;k++){const u=road.hw+2+k*.2,v=-2.4+k*4;if(ok(u,v,.9)){const[x,z]=W(u,v);big(x,z,ry+Q,b=>{for(let r=0;r<3;r++)for(let j=0;j<4-r;j++)b.bev(-.9+j*.55+r*.27,.13+r*.22,0,.52,.22,.34,'#b5a47e',hash(j,r)*.2)});for(const e of[-.6,0,.6]){const[X,Z]=W(u,v+e);block(X,Z,.3,.7)}}}
    const[x,z]=W(road.hw+1.6,-10);plate(x,z,ry+Math.PI,'mark',0);const[X,Z]=W(road.hw-1.5,3);for(let k=0;k<6;k++)rubbish(X+(hash(k,x)-.5)*4,Z+(hash(z,k)-.5)*5,hash(k,X));scatter.scenes++}
  // crashed and dropped bicycles
  [['East road',.3],['West road',.2],['North road',.55],['City highway',.25],['Prison road',.5],['North highway',.8],['Southeast road',.22],['Hospital road',.6]].forEach(([n,f])=>beside(n,f,1.3,.7,(x,z,a)=>{bike(x,z,a+hash(x,z)*2);if(bare(x+1,z+.6,.4))tiny(x+1,z+.6,a,b=>{b.bev(0,.14,0,.34,.26,.24,'#5a4a30',.3);b.box(.5,.012,.2,.22,.01,.16,'#d6d2c4',1)})}));
  // somebody's picnic
  [['West road',.52],['North road',.22],['North highway',.18],['Southeast road',.75],['East road',.14],['City link',.5]].forEach(([n,f])=>beside(n,f,7,1.8,(x,z,a)=>{tiny(x,z,a+.4,b=>{for(let i=0;i<6;i++)for(let j=0;j<6;j++)b.box(-.75+i*.3,.015+((i+j)%2)*.001,-.75+j*.3,.3,.012,.3,(i+j)%2?'#a8382a':'#e6e1d3');
        b.box(.35,.16,.3,.44,.26,.3,'#9a7a4e',.3);b.box(.35,.33,.3,.46,.04,.16,'#7d6240',.3,0,.5);for(const[px,pz]of[[-.35,.2],[.1,-.4],[-.5,-.45]]){b.cyl(px,.03,pz,.13,.13,.012,'#ecebe2',10);b.cyl(px+.2,.08,pz,.035,.03,.11,'#c9d2d0',7)}b.cyl(-.1,.06,.55,.045,.045,.3,'#4f7a5a',7,1,Q,0,1.2);for(let i=0;i<4;i++)b.ball(-.4+hash(i,x)*.5,.06,.5-hash(i,z)*.3,.05,'#a8382a',1,1,0,i)});seat(x+2.2,z+.4,-1.2)}));
  // camps that were left in a hurry
  [['North highway',.62],['North highway',.93],['Northeast road',.75],['Southeast road',.9],['West link',.5],['Prison road',.25],['City highway',.45],['North road',.8],['West road',.75]].forEach(([n,f])=>beside(n,f,12,2.6,(x,z,a)=>{const c=pick(hash(x,z),['#4f6a4a','#7a5a3a','#44607a','#8a4a42','#a07830']);big(x,z,a,b=>{
        b.roof(-1.1,0,0,2.2,1.05,1.9,c);b.box(-1.1,.5,.96,.5,.8,.02,'#1d1f20');for(let i=0;i<8;i++){const q=i/8*6.283;b.ball(1.2+Math.sin(q)*.46,.07,Math.cos(q)*.46,.12,'#77766e',.8,1,0,q)}b.cyl(1.2,.03,0,.4,.4,.05,'#1d1b19',9);for(const q of[.4,2.6,4.4])b.box(1.2+Math.sin(q)*.12,.1,Math.cos(q)*.12,.08,.08,.55,'#2a2019',q);
        b.cyl(1.2,.17,1.15,.17,.19,1.3,'#584433',8,1,Q,0,Q);b.box(.4,.03,-1.5,1.5,.05,.55,'#44574f',.5);b.box(-.1,.09,-1.7,.35,.1,.3,'#c9c3ae',.5);b.cyl(1.9,.07,-.7,.09,.09,.13,'#8d928c',8);b.bev(-2.2,.22,1.2,.4,.42,.3,'#5d4a63',.4)});
      for(const[u,v,r,h]of[[-1.6,0,.8,.8],[-.6,0,.8,.8],[1.2,1.15,.35,.4]]){block(x+Math.cos(a)*u+Math.sin(a)*v,z-Math.sin(a)*u+Math.cos(a)*v,r,h)}rubbish(x+1.8,z+1.6,hash(x,3))}));
  // graves by the road
  [['North highway',.35],['Southeast road',.62],['West road',.9],['Northeast road',.2]].forEach(([n,f])=>beside(n,f,4,1.4,(x,z,a)=>{big(x,z,a,b=>{for(let i=0;i<3;i++){const X=-.9+i*.9;b.box(X,.07,.2,.55,.14,1.3,'#6b5138');b.box(X,.55,-.55,.08,1.05,.06,'#8a7050',0,0,(hash(i,x)-.5)*.16);b.box(X,.82,-.55,.5,.08,.06,'#8a7050')}b.ball(-.9,.2,.5,.08,'#e0c050',.7,1,0,1);b.ball(.9,.2,.3,.08,'#d9d6e8',.7,1,0,2);b.cyl(0,1.12,-.55,.16,.18,.12,'#4d5438',9)});for(const e of[-.9,0,.9])block(x+Math.cos(a)*e,z-Math.sin(a)*e,.3,.4)}));

  for(const t of tiles.values())pieces.push({x:t.x,z:t.z,r:TILE*.72,g:null,rooms:null,fn:()=>{play(part,t.big);play(part.inner,t.small)}});
}
