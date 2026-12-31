// World: terrain, buildings, trees, colliders, ray casts. The same on every PC (fixed seed).
const HALF=160;
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>v<a?a:v>b?b:v,smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const lin=h=>new THREE.Color(h).convertSRGBToLinear();
const rectD=(x,z,a,b,c,d)=>Math.hypot(Math.max(a-x,0,x-b),Math.max(c-z,0,z-d));
const FLAT=[[-76,76,-28,28],[-26,26,-80,80],[-160,160,-6,6],[-6,6,-160,160],[70,120,-115,-65],[90,100,-66,0],[-122,-68,-100,-52],[-97,-93,-54,0],[-94,-76,76,94]];
function height(x,z){
  let d=1e9;for(const f of FLAT)d=Math.min(d,rectD(x,z,...f));
  const hills=Math.max(0,3+3*Math.sin(x*.045+1)*Math.cos(z*.038)+1.6*Math.sin(x*.09+z*.07)),e=Math.max(0,Math.max(Math.abs(x),Math.abs(z))-142);
  return hills*smooth(d/20)+e*e*.06;
}
// ---- geometry builder: everything is flat-shaded, vertex-coloured triangles ----
class Build{
  constructor(){this.p=[];this.n=[];this.c=[]}
  add(geo,m,col,jit=0){
    const g=geo.index?geo.toNonIndexed():geo.clone();g.applyMatrix4(m);const a=g.attributes.position.array,c=col.isColor?col:lin(col);
    for(let i=0;i<a.length;i+=9){
      const ux=a[i+3]-a[i],uy=a[i+4]-a[i+1],uz=a[i+5]-a[i+2],vx=a[i+6]-a[i],vy=a[i+7]-a[i+1],vz=a[i+8]-a[i+2];
      let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
      const k=1+(jit?(Math.sin(i*12.9+a[i]*7.1+a[i+2]*3.3)*jit):0);
      for(let j=0;j<9;j+=3){this.p.push(a[i+j],a[i+j+1],a[i+j+2]);this.n.push(nx,ny,nz);this.c.push(c.r*k,c.g*k,c.b*k)}
    }return this}
  box(x,y,z,w,h,d,col,ry=0,rx=0,rz=0){return this.add(BOX,mat4(x,y,z,w,h,d,ry,rx,rz),col)}       // x,y,z = centre
  cyl(x,y,z,r1,r2,h,col,n=8,sz=1,rx=0,rz=0,ry=0){return this.add(new THREE.CylinderGeometry(r1,r2,h,n),mat4(x,y,z,1,1,sz,ry,rx,rz),col)}
  ball(x,y,z,r,col,sy=1,sz=1,d=1,ry=0,j=.06){return this.add(new THREE.IcosahedronGeometry(r,d),mat4(x,y,z,1,sy,sz,ry),col,j)}
  roof(x,y,z,w,h,d,col,ry=0){return this.add(PRISM,mat4(x,y,z,w,h,d,ry),col)}                      // ridge along x
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));return g}
}
const BOX=new THREE.BoxGeometry(1,1,1),PRISM=(()=>{const g=new THREE.BufferGeometry(),a=[-.5,0,.5],b=[.5,0,.5],c=[.5,0,-.5],d=[-.5,0,-.5],e=[-.5,1,0],f=[.5,1,0];
  g.setAttribute('position',new THREE.Float32BufferAttribute([a,b,f,a,f,e,c,d,e,c,e,f,d,a,e,b,c,f,a,d,c,a,c,b].flat(),3));return g})();
const _q=new THREE.Quaternion(),_e=new THREE.Euler();
function mat4(x,y,z,w=1,h=1,d=1,ry=0,rx=0,rz=0){return new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),_q.setFromEuler(_e.set(rx,ry,rz,'YXZ')),new THREE.Vector3(w,h,d))}

// ---- colliders ----
const CELL=4,GN=HALF*2/CELL,grid=Array.from({length:GN*GN},()=>[]),cols=[],loot=[];
const gi=v=>clamp(Math.floor((v+HALF)/CELL),0,GN-1);
function solid(o){o.q=0;cols.push(o);const r=o.r||0,a=o.r?o.x-r:o.x0,b=o.r?o.x+r:o.x1,c=o.r?o.z-r:o.z0,d=o.r?o.z+r:o.z1;for(let i=gi(a);i<=gi(b);i++)for(let j=gi(c);j<=gi(d);j++)grid[j*GN+i].push(o)}
const solidBox=(x,z,w,d,y0,y1)=>solid({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,y0,y1});
function push(p,r,foot){                    // slide a circle out of everything it touches
  for(let i=gi(p.x-r);i<=gi(p.x+r);i++)for(let j=gi(p.z-r);j<=gi(p.z+r);j++)for(const o of grid[j*GN+i]){
    if(o.y0>foot+1.6||o.y1<foot+.35)continue;
    if(o.r){const dx=p.x-o.x,dz=p.z-o.z,d=Math.hypot(dx,dz),m=o.r+r;if(d<m&&d>0){p.x=o.x+dx/d*m;p.z=o.z+dz/d*m}continue}
    const cx=clamp(p.x,o.x0,o.x1),cz=clamp(p.z,o.z0,o.z1),dx=p.x-cx,dz=p.z-cz,d=Math.hypot(dx,dz);
    if(d>=r)continue;
    if(d>1e-6){p.x=cx+dx/d*r;p.z=cz+dz/d*r}
    else{const a=p.x-o.x0,b=o.x1-p.x,c=p.z-o.z0,e=o.z1-p.z,m=Math.min(a,b,c,e);if(m===a)p.x=o.x0-r;else if(m===b)p.x=o.x1+r;else if(m===c)p.z=o.z0-r;else p.z=o.z1+r}
  }
  p.x=clamp(p.x,-148,148);p.z=clamp(p.z,-148,148);
}
let stamp=0;
function ray(x,y,z,dx,dy,dz,max,ground=true){   // distance to the first wall, tree or hill
  let best=max;stamp++;
  for(let t=0;t<=best+CELL;t+=CELL*.5){
    const c=gi(z+dz*t)*GN+gi(x+dx*t);
    for(const o of grid[c]){
      if(o.q===stamp)continue;o.q=stamp;let a,b;
      if(o.r){const ox=x-o.x,oz=z-o.z,A=dx*dx+dz*dz,B=ox*dx+oz*dz,C=ox*ox+oz*oz-o.r*o.r,D=B*B-A*C;if(D<0||A<1e-9)continue;const s=Math.sqrt(D);a=(-B-s)/A;b=(-B+s)/A}
      else{a=-1e9;b=1e9;for(const[p,v,l,h]of[[x,dx,o.x0,o.x1],[z,dz,o.z0,o.z1]]){if(Math.abs(v)<1e-9){if(p<l||p>h){b=-1e9}continue}let m=(l-p)/v,n=(h-p)/v;if(m>n)[m,n]=[n,m];a=Math.max(a,m);b=Math.min(b,n)}}
      if(Math.abs(dy)<1e-9){if(y<o.y0||y>o.y1)continue}else{let m=(o.y0-y)/dy,n=(o.y1-y)/dy;if(m>n)[m,n]=[n,m];a=Math.max(a,m);b=Math.min(b,n)}
      if(a<=b&&b>0&&a<best&&a>0)best=a;
    }
  }
  if(ground)for(let t=0;t<best;t+=1)if(y+dy*t<height(x+dx*t,z+dz*t)-.02)return Math.max(0,t-.5);
  return best;
}
const inFree=(x,z)=>!block[(Math.floor(z)+HALF)*HALF*2+Math.floor(x)+HALF];
const block=new Uint8Array(HALF*2*HALF*2);
function bakeBlock(){for(const o of cols){const g=o.r?height(o.x,o.z):0;if(o.y0>g+1.6||o.y1<g+.35)continue;const k=.33,a=o.r?o.x-o.r:o.x0,b=o.r?o.x+o.r:o.x1,c=o.r?o.z-o.r:o.z0,d=o.r?o.z+o.r:o.z1;
  for(let i=Math.floor(a-k);i<=b+k;i++)for(let j=Math.floor(c-k);j<=d+k;j++){const x=i+.5,z=j+.5;if(Math.abs(x)>=HALF||Math.abs(z)>=HALF)continue;
    if(Math.hypot(x-clamp(x,a,b),z-clamp(z,c,d))<k)block[(j+HALF)*HALF*2+i+HALF]=1}}}

// ---- the map ----
function buildWorld(scene,mat){
  const R=rng(7331),CH=80,chunks=new Map(),at=(x,z)=>{const k=Math.floor((x+HALF)/CH)+','+Math.floor((z+HALF)/CH);if(!chunks.has(k))chunks.set(k,new Build());return chunks.get(k)};
  // terrain
  const field=[-120,-100,-98,-70],S=2;
  for(let x=-HALF;x<HALF;x+=S)for(let z=-HALF;z<HALF;z+=S){
    const b=at(x,z),h=[height(x,z),height(x+S,z),height(x+S,z+S),height(x,z+S)],cx=x+1,cz=z+1,n=Math.sin(cx*.11)*Math.cos(cz*.13)+Math.sin(cx*.31+cz*.27)*.5;
    let c=n>.55?'#8a8f4a':n>-.2?'#6f8a43':'#5f7d3e';
    if(cx>field[0]&&cx<field[1]&&cz>field[2]&&cz<field[3])c=Math.floor(cx/2)%2?'#6b4f33':'#7a5b3b';
    if(rectD(cx,cz,72,118,-113,-67)===0)c=n>.2?'#8f8462':'#857a58';
    if((Math.abs(cx-95)<3&&cz<-4&&cz>-68)||(Math.abs(cx+95)<2.5&&cz<-4&&cz>-54))c='#8b7750';
    if(Math.max(Math.abs(cx),Math.abs(cz))>149)c='#7b7f78';
    const col=lin(c).multiplyScalar(.94+R()*.12);
    const tri=(p,q,r)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([...p,...q,...r],3));b.add(g,ID,col)};
    const A=[x,h[0],z],B=[x+S,h[1],z],C=[x+S,h[2],z+S],D=[x,h[3],z+S];tri(A,C,B);tri(A,D,C);
  }
  // roads
  const tar='#4a4c4d';
  for(let v=-150;v<150;v+=10){at(v,0).box(v+5,.01,0,10,.08,8,tar);if(Math.abs(v+5)>6){at(0,v).box(0,.01,v+5,8,.08,10,tar);at(0,v).box(0,.055,v+5,.18,.02,4,'#c9b458');at(v,0).box(v+5,.055,0,4,.02,.18,'#c9b458')}}
  for(const s of[-1,1])for(const[a,b]of[[-74,-6],[6,74]]){at(a+1,s*5).box((a+b)/2,.05,s*5.1,b-a,.14,2,'#a7a598')}
  for(const s of[-1,1]){for(let i=-3;i<=3;i++){for(const[x,z]of[[s*139,i*2.2],[i*2.2,s*139]]){at(x,z).box(x,.5,z,x===s*139?.6:2,1,x===s*139?2:.6,i%2?'#d8d2c2':'#c5532f');solidBox(x,z,x===s*139?.6:2,x===s*139?2:.6,0,1.1)}}}

  // houses. face: side the front door is on. Even sizes keep doors on the path grid.
  function house(x,z,w,d,face,wall,top,o={}){
    const b=at(x,z),H=o.h||3,T=.24,flat=o.flat,ns=face==='n'||face==='s',trim=o.trim||'#ece6d6';
    b.box(x,.06,z,w,.12,d,o.floor||'#8d6b48');
    const side=(s,ops)=>{
      const hor=s==='n'||s==='s',L=hor?w:d,f=hor?(s==='n'?z-d/2+T/2:z+d/2-T/2):(s==='w'?x-w/2+T/2:x+w/2-T/2),c=hor?x:z;
      const piece=(a0,a1,y0,y1,col=wall,t=T)=>{const m=c+(a0+a1)/2,l=a1-a0;if(l<=0)return;hor?b.box(m,(y0+y1)/2,f,l,y1-y0,t,col):b.box(f,(y0+y1)/2,m,t,y1-y0,l,col)};
      const hit=(a0,a1,y0,y1)=>{const m=c+(a0+a1)/2,l=a1-a0;if(l>0)hor?solidBox(m,f,l,T,y0,y1):solidBox(f,m,T,l,y0,y1)};
      let p=-L/2;for(const q of[...ops].sort((a,b)=>a.c-b.c)){const a=q.c-q.w/2,e=q.c+q.w/2;piece(p,a,0,H);hit(p,a,0,H);
        const hi=q.k==='d'?(q.h||2.3):2.15;piece(a,e,hi,H);hit(a,e,hi,H);
        if(q.k==='w'){piece(a,e,0,1);hit(a,e,0,1);piece(a-.08,e+.08,.94,1.04,trim,T+.12);piece(a-.08,e+.08,2.1,2.22,trim,T+.12)}
        for(const v of[a,e])piece(v-.07,v+.07,q.k==='d'?0:1,hi,trim,T+.1);p=e}
      piece(p,L/2,0,H);hit(p,L/2,0,H)};
    const L=ns?w:d,D=ns?d:w,op={n:'s',s:'n',e:'w',w:'e'}[face],q=Math.max(2,Math.round(L/4)+.5|0);
    side(face,[{c:0,w:o.door||2,k:'d',h:o.doorh},...(L>=8&&!o.nowin?[{c:-q-.5,w:o.shop?2.4:1.4,k:'w'},{c:q+.5,w:o.shop?2.4:1.4,k:'w'}]:[])]);
    side(op,o.nowin?[]:[{c:Math.min(2,L/2-2),w:2,k:'d'},{c:-2.2,w:1.4,k:'w'}]);
    for(const s of ns?['e','w']:['n','s'])side(s,o.nowin?[]:[{c:0,w:1.5,k:'w'}]);
    if(flat){b.box(x,H+.15,z,w+.3,.3,d+.3,top);for(const s of[-1,1]){b.box(x,H+.5,z+s*(d/2),w+.3,.5,.3,wall);b.box(x+s*(w/2),H+.5,z,.3,.5,d+.3,wall)}solidBox(x,z,w,d,H,H+.5)
      b.box(x+w*.2,H+.75,z-d*.2,1.4,.9,1.1,'#9aa09b')}
    else{b.box(x,H+.05,z,w,.1,d,'#d8cfba');const rh=o.rh||2.2;b.roof(x,H+.1,z,(ns?w:d)+.9,rh,(ns?d:w)+1.1,top,ns?0:Math.PI/2);solidBox(x,z,w,d,H,H+rh*.6);if(!o.nochim)b.box(x+w*.25,H+rh*.75,z+(ns?-d*.18:d*.25),.7,1.6,.7,'#8a4b38')}
    if(o.empty)return;
    // furniture along the walls, away from the doors
    const f=(dx,dz,fw,fd,h,col,y=0)=>{b.box(x+dx,y+h/2+.1,z+dz,fw,h,fd,col);solidBox(x+dx,z+dz,fw,fd,0,y+h)};
    const cx=w/2-1,cz=d/2-1;
    if(o.shop){for(const s of[-1,1])if(ns){f(s*(w/2-2.4),0,.8,d-4.5,1.5,'#b9b4a4');for(let i=-1;i<=1;i++)b.box(x+s*(w/2-2.4),1.75,z+i*.9,.5,.35,.6,['#c5532f','#3e7a8c','#d3ab3c'][i+1])}}
    else{f(-cx+.1,-cz+.2,1.5,1.2,.5,'#5b7486');b.box(x-cx+.1,.75,z-cz+.2,1.4,.12,1.1,'#d9d4c4');f(cx,cz-.1,1.3,.7,1.9,'#6e4c30');f(cx-.1,-cz+.1,1.2,1.2,.75,'#a77d4d')}
    for(const[a,c]of[[-cx+1.6,cz-.4],[cx-1.6,-cz+1.6],[0,0]].slice(0,o.n||2))loot.push({x:x+a,z:z+c,k:o.loot||'town'});
  }
  const cream='#d9c9a3',blue='#7f9ba6',red='#a65a45',white='#d8d6cc',green='#889b75',slate='#4e5a63',brown='#6a4634',rust='#8b4a36';
  house(-62,-16,10,8,'s',cream,rust);house(-44,-16,10,8,'s',blue,slate);house(-26,-17,12,10,'s',red,'#6d6a63',{flat:1,shop:1,n:3});
  house(20,-17,12,10,'s','#9ea7ab','#5b6268',{flat:1,loot:'mil',floor:'#7d8387',n:3});house(40,-16,10,8,'s',green,brown);house(60,-16,10,8,'s',white,rust);
  house(-62,16,10,8,'n',white,slate);house(-44,16,10,8,'n',green,brown);house(-24,16,10,8,'n',cream,slate);house(60,16,10,8,'n',blue,brown);
  house(20,17,12,10,'n','#dcdcd4','#a24434',{flat:1,loot:'med',floor:'#b9bfbd',n:3});
  house(-16,44,8,10,'e',red,slate);house(-16,66,8,10,'e',cream,brown);house(16,44,8,10,'w',blue,rust);house(16,66,8,10,'w',green,slate);
  house(-16,-46,8,10,'e',white,brown);house(16,-46,8,10,'w',cream,rust);house(-16,-68,8,10,'e',blue,slate);
  house(-85,85,10,8,'s','#7b5636','#4d5a45',{trim:'#5a3d26'});
  // signs
  const sign=(x,z,t,ry=0)=>{const b=at(x,z);b.box(x,3.75,z,4.4,.8,.12,t,ry)};
  sign(-26,-11.7,'#d3ab3c');sign(20,-11.7,'#2f5d8f');{const b=at(20,11.7);b.box(20,3.75,11.7,1.6,1.6,.12,'#f0eee6');b.box(20,3.75,11.62,1.1,.3,.1,'#c5332a');b.box(20,3.75,11.62,.3,1.1,.1,'#c5332a')}
  // gas station
  {const b=at(40,17);b.box(40,.03,15,16,.1,12,'#8f8f88');b.box(40,4.3,14,12,.5,7,'#e6e1d3');b.box(40,4.3,14,12.1,.22,7.1,'#cf4327');solidBox(40,14,12,7,4,4.6);
   for(const x of[35.5,44.5]){b.box(x,2.1,14,.35,4,.35,'#cfcabc');solidBox(x,14,.35,.35,0,4)}for(const x of[38,42]){b.box(x,.85,14,.7,1.6,.5,'#cf4327');b.box(x,1.25,13.72,.5,.4,.06,'#20262a');solidBox(x,14,.7,.5,0,1.7)}loot.push({x:40,z:18,k:'town'})}
  // farm
  house(-85,-66,14,10,'s','#9c3f30','#5b5f63',{h:4,rh:3,door:4,doorh:3.2,nowin:1,empty:1,nochim:1,trim:'#e8e2d2'});loot.push({x:-89,z:-68,k:'mil'},{x:-81,z:-67,k:'town'});
  {const b=at(-74,-76);b.cyl(-73,4,-78,2,2,8,'#b8bcb8',10);b.cyl(-73,8.7,-78,.2,2.1,1.4,'#8d9490',10);solid({x:-73,z:-78,r:2,y0:0,y1:9});
   for(const[x,z]of[[-90,-68],[-88.6,-68.2],[-80,-69]]){b.cyl(x,.6,z,.6,.6,1.2,'#c9a64c',8,1,Math.PI/2);solid({x,z,r:.6,y0:0,y1:1.2})}
   for(let x=-119;x<-100;x+=2)for(let z=-97;z<-71;z+=1.6)if(R()<.7)at(x,z).cyl(x,.5,z,0,.28,1,R()<.5?'#b99b45':'#8f9a3f',4)}
  // army camp
  {const b=at(95,-90),post=(x,z)=>{b.box(x,1.2,z,.14,2.4,.14,'#6d7468')};
   const fence=(a,c,e,f)=>{const n=Math.round(Math.hypot(e-a,f-c)/3),hz=c===f;for(let i=0;i<=n;i++)post(lerp(a,e,i/n),lerp(c,f,i/n));for(const y of[.5,1.2,1.9])b.box((a+e)/2,y,(c+f)/2,hz?Math.abs(e-a):.05,.07,hz?.05:Math.abs(f-c),'#8b9285');solidBox((a+e)/2,(c+f)/2,hz?Math.abs(e-a):.1,hz?.1:Math.abs(f-c),0,1.5)};
   fence(73,-112,117,-112);fence(73,-112,73,-68);fence(117,-112,117,-68);fence(73,-68,90,-68);fence(100,-68,117,-68);
   for(const[x,z]of[[81,-104],[81,-95],[81,-86]]){b.roof(x,0,z,6,3,5.4,'#6b7448');b.box(x+3.01,.9,z,.05,1.8,1.3,'#2c3022');solidBox(x,z,6,4,0,2);loot.push({x:x+4.2,z,k:'mil'})}
   for(const[x,z,c]of[[108,-106,'#7b3f2f'],[108,-102.6,'#44606a']]){b.box(x,1.3,z,8,2.5,2.6,c);for(let i=-3;i<=3;i++)b.box(x+i*1.1,1.3,z+1.33,.12,2.3,.06,'#4a3a34');solidBox(x,z,8,2.6,0,2.6)}
   for(const s of[-1,1]){for(let i=0;i<4;i++)for(let k=0;k<3;k++)b.box(95+s*(3.6+i*.0)+(k%2)*.1,.18+k*.32,-66+i*1,.7,.3,.95,k%2?'#a8986c':'#b8a87a');solidBox(95+s*3.6,-64.5,.8,4,0,1.1)}
   for(const dx of[-1.3,1.3])for(const dz of[-1.3,1.3]){b.box(111+dx,2.5,-76+dz,.2,5,.2,'#6e4c30');solidBox(111+dx,-76+dz,.2,.2,0,5)}b.box(111,5,-76,3.6,.2,3.6,'#84603f');b.roof(111,7.2,-76,4,1,4,'#5b6440');for(const dx of[-1.6,1.6]){b.box(111+dx,5.6,-76,.12,1,3.4,'#84603f');b.box(111,5.6,-76+dx,3.4,1,.12,'#84603f')}for(const dx of[-1.6,1.6])for(const dz of[-1.6,1.6])b.box(111+dx,6.3,-76+dz,.12,2.2,.12,'#6e4c30');
   for(const[x,z]of[[97,-104],[98.2,-104.3],[97.5,-93],[104,-80]]){b.box(x,.5,z,1,1,1,'#66703f',x);b.box(x,.5,z,1.05,.15,1.05,'#454d2b',x);solidBox(x,z,1.1,1.1,0,1)}loot.push({x:97,z:-101,k:'mil'},{x:103,z:-104,k:'mil'},{x:109,z:-79,k:'mil'})}
  // vehicles
  function car(x,z,ry,c,truck){const b=at(x,z),y=height(x,z),m=(dx,dy,dz,w,h,d,col)=>{const s=Math.sin(ry),k=Math.cos(ry);b.box(x+dx*k+dz*s,y+dy,z-dx*s+dz*k,w,h,d,col,ry)};
    const L=truck?5.6:4.2,W=truck?2.2:1.85;m(0,.68,0,W,.6,L,c);
    if(truck){m(0,1.5,L/2-1,W,1.3,1.7,c);m(0,1.65,L/2-.13,W*.86,.6,.06,'#22303a');m(0,1.7,-.9,W,1.5,3.4,'#5f6a3e')}
    else{m(0,1.2,-.25,W*.86,.56,2.1,'#22303a');m(0,1.5,-.25,W*.82,.1,1.9,c);for(const s of[-1,1])m(s*W*.42,1.2,-.25,.08,.56,.12,c)}
    m(0,.55,L/2+.02,W*.96,.24,.12,'#3b3f40');m(0,.55,-L/2-.02,W*.96,.24,.12,'#3b3f40');for(const s of[-1,1]){m(s*W*.36,.78,L/2+.03,.34,.18,.06,'#e9e3c4');m(s*W*.36,.78,-L/2-.03,.34,.16,.06,'#8d231a')}
    for(const s of[-1,1])for(const q of[-1,1]){const dx=s*W*.46,dz=q*L*.31,sn=Math.sin(ry),k=Math.cos(ry);b.cyl(x+dx*k+dz*sn,y+.36,z-dx*sn+dz*k,.36,.36,.26,'#1c1e1f',9,1,0,Math.PI/2,ry)}
    const n=truck?4:3;for(let i=0;i<n;i++){const t=lerp(-L/2+W/2,L/2-W/2,i/(n-1));solid({x:x+Math.sin(ry)*t,z:z+Math.cos(ry)*t,r:W/2,y0:y,y1:y+(truck?2.4:1.5)})}}
  car(-34,2.2,1.4,'#b8432f');car(-12,-2.4,1.75,'#d2cdbd');car(30,1.6,1.2,'#3f6d86');car(33.5,-2.8,2.4,'#c79a35');car(52,2.4,1.57,'#6f7a72');car(2,24,.3,'#e0dccd');car(-2.4,-33,2.9,'#8a3a2c');car(2.2,-58,.1,'#44566b');car(-70,-2,1.2,'#6b7f55');car(90,-78,.25,'#6b7448',1);car(37,10.7,1.57,'#dad6c8');car(-3,96,.5,'#a5792f');car(84,1.8,1.9,'#5d4a63');
  // street things
  for(const[x,z]of[[-50,6.6],[-14,-6.6],[12,6.6],[48,-6.6],[6.6,34],[-6.6,56],[6.6,-34],[-6.6,-58]]){const b=at(x,z),i=Math.abs(z)<7;b.cyl(x,2.6,z,.07,.11,5.2,'#565d5c',6);b.box(i?x:x-Math.sign(x)*.7,5.2,i?z-Math.sign(z)*.7:z,i?.18:1.5,.12,i?1.5:.18,'#565d5c');solid({x,z,r:.14,y0:0,y1:5})}
  for(const[x,z]of[[-34,-9],[-19,-11],[13,-10],[27,10],[-54,10],[52,-10],[-10,38],[10,-52]]){const b=at(x,z);b.box(x,.55,z,1.4,1.1,.9,'#3f5b46');b.box(x,1.14,z,1.5,.12,1,'#2f4535');solidBox(x,z,1.4,.9,0,1.2)}
  // garden fences
  for(const[x,z,s]of[[-53,-16,1],[-35,-16,1],[-53,16,1],[-35,16,1],[50,-16,1]]){const b=at(x,z);for(let i=-3;i<=3;i++)b.box(x,.5,z+i,.08,1,.5,'#d6cfbd');b.box(x,.7,z,.06,.1,7,'#d6cfbd');solidBox(x,z,.12,7,0,1)}
  // trees, bushes, rocks, grass
  const keep=(x,z,m)=>FLAT.some((f,i)=>rectD(x,z,...f)<(i===2||i===3?m+3:m));
  const pine=(x,z,s)=>{const b=at(x,z),y=height(x,z),c=['#3f6440','#4a7047','#35583c'][R()*3|0],a=R()*6;b.cyl(x,y+.8*s,z,.16*s,.26*s,1.8*s,'#5d4330',6);[[1.75,2.2,2.1],[1.4,3.7,2],[.95,5.1,1.9]].forEach(([r,h,l],i)=>b.cyl(x,y+h*s,z,0,r*s,l*s,lin(c).multiplyScalar(1+i*.12),7,1,0,0,a+i));solid({x,z,r:.3*s,y0:y-1,y1:y+5*s})};
  const oak=(x,z,s)=>{const b=at(x,z),y=height(x,z),c=['#7b9440','#93983c','#b5873a','#688742'][R()*4|0];b.cyl(x,y+1.2*s,z,.18*s,.3*s,2.6*s,'#6a4d36',6);b.ball(x,y+3.4*s,z,1.5*s,c,.85,1,1,R()*6);b.ball(x+.9*s,y+2.9*s,z+.4*s,.95*s,c,.85,1,1,R()*6);b.ball(x-.7*s,y+3*s,z-.6*s,1*s,lin(c).multiplyScalar(.88),.85,1,1,R()*6);solid({x,z,r:.34*s,y0:y-1,y1:y+4*s})};
  let n=0;for(let i=0;i<6000&&n<430;i++){const x=(R()-.5)*292,z=(R()-.5)*292,wood=Math.sin(x*.031+2)+Math.cos(z*.034-1)+(z>40?.7:0)+(x<-40?.3:0);if(wood<.55&&R()>.05)continue;if(keep(x,z,5)||cols.some(o=>o.r&&Math.hypot(o.x-x,o.z-z)<2.6))continue;(R()<.72?pine:oak)(x,z,.85+R()*.75);n++}
  for(const[x,z]of[[-53,-25],[-35,-25],[30,-24],[50,24],[-34,25],[-70,12],[70,-10],[-9,56],[26,56],[-26,-57],[8,-78],[12,30]])oak(x,z,.9+R()*.4);
  for(let i=0;i<90;i++){const x=(R()-.5)*290,z=(R()-.5)*290;if(keep(x,z,3))continue;const s=.4+R()*1.1,y=height(x,z);at(x,z).ball(x,y+s*.25,z,s,'#8b8f88',.7,.9,0,R()*6);if(s>.7)solid({x,z,r:s*.8,y0:y-1,y1:y+s*.8})}
  for(let i=0;i<230;i++){const x=(R()-.5)*280,z=(R()-.5)*280;if(Math.abs(x)<7||Math.abs(z)<7||!FREE(x,z))continue;at(x,z).ball(x,height(x,z)+.25,z,.4+R()*.45,R()<.5?'#5d7a3c':'#74873f',.75,1,0,R()*6)}
  for(let i=0;i<5200;i++){const x=(R()-.5)*290,z=(R()-.5)*290;if(Math.abs(x)<6.5||Math.abs(z)<6.5||!FREE(x,z)||rectD(x,z,72,118,-113,-67)===0)continue;const b=at(x,z),y=height(x,z);for(let k=0;k<2;k++)b.cyl(x+R()*.4,y+.16,z+R()*.4,0,.07,.42+R()*.2,R()<.5?'#86994c':'#71893f',3,.4,R()*.5-.25,R()*.5-.25,R()*3)}
  bakeBlock();
  for(const b of chunks.values()){const m=new THREE.Mesh(b.geo(),mat);m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;scene.add(m)}
}
const ID=new THREE.Matrix4();
const FREE=(x,z)=>!cols.some(o=>o.r?Math.hypot(o.x-x,o.z-z)<o.r+.5:x>o.x0-.5&&x<o.x1+.5&&z>o.z0-.5&&z<o.z1+.5);
