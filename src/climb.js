// ---------- climbing (inside game.js): me on ladders, hatches, and the dead on the stairs. The floors and ladders themselves are in levels.js ----------
const sameLv=y=>!(Math.abs(y-me.y)>1.7);                                        // things on the floor above or below are out of reach
// ---- me on a ladder. me.lad: {L, t: how far the step on or off at the top has come, in: on my way in, p,q: from, to} ----
function nearLad(){if(me.lad||me.car>=0)return;for(let i=0;i<ladders.length;i++){const L=ladders[i];if(Math.abs(me.x-L.x)>3||Math.abs(me.z-L.z)>3)continue;
    const up=Math.abs(me.y-L.y0)<1,dn=!up&&Math.abs(me.y-L.y1)<.8;if(!up&&!dn)continue;const d=up?Math.hypot(me.x-L.x,me.z-L.z):Math.hypot(me.x-L.top[0],me.z-L.top[1]);if(d>(up?1.15:1.3))continue;
    const use={k:'lad',g:i,d,up};act1('use','lad'+i,d,{use},L.x+Math.sin(L.a)*.42,up?me.y+1.3:L.y1+.6,L.z+Math.cos(L.a)*.42);if(!near.use||d<near.use.d)near.use=use}}
const ladTip=()=>me.lad?'W: up. S: down. Space: let go':'F: climb '+(near.use.up?'up':'down');
function useLad(u){const L=ladders[u.g];if(!L||me.st||me.bed||me.use||me.heal)return;me.cr=0;me.aim=false;me.re=0;me.fill=null;sfx('ladder',L.x,me.y+1,L.z);
  me.lad=u.up?{L,t:0}:{L,t:1e-4,in:true,p:[me.x,me.y,me.z],q:[L.x,L.y1-1.15,L.z]}}
function ladMe(dt,f,fast,drop){const s=me.lad;if(!s)return false;const L=s.L;me.vx=me.vz=me.vy=0;me.v=0;me.aim=false;me.face=turn(me.face,L.a,dt*12);
  if(s.t){s.t=Math.min(1,s.t+dt/.75);const k=smooth(s.t),h=s.in?smooth(clamp(s.t*1.6-.6,0,1)):smooth(clamp(s.t*1.6,0,1)),w=s.in?smooth(clamp(s.t*1.7,0,1)):smooth(clamp(s.t*1.7-.7,0,1));
    me.x=lerp(s.p[0],s.q[0],w);me.z=lerp(s.p[2],s.q[2],w);me.y=lerp(s.p[1],s.q[1],h);me.v=.6;if(k>=1)s.in?s.t=0:me.lad=null;return true}
  const q=1-Math.exp(-dt*12);me.x=lerp(me.x,L.x,q);me.z=lerp(me.z,L.z,q);if(me.y<L.y0)me.y=L.y0;
  const v=f*(fast?2.5:1.6)*legK();me.y+=v*dt;me.v=Math.abs(v);if((s.d=(s.d||0)+Math.abs(v)*dt)>.62){s.d=0;sfx('ladder',L.x,me.y+1,L.z)}
  if(drop){keys.delete('Space');me.lad=null}
  else if(me.y>L.y1-1.1&&v>0)Object.assign(s,{t:1e-4,in:false,p:[me.x,me.y,me.z],q:[L.top[0],L.y1,L.top[1]]});
  else if(me.y<=L.y0&&v<0){me.y=L.y0;me.lad=null}
  return true}
// hand over hand, and the opposite foot
function ladPose(m,s){const p=s.y*Math.PI/.62,k=Math.sin(p);hideArms(m);m.up.rotation.set(.06,0,0);m.head.rotation.x=-.25;
  hand(m,'R',V(-.2,.42+.17*k,.34));hand(m,'L',V(.2,.42-.17*k,.34));
  for(const[L,K,e]of[[m.LR,m.LRk,-1],[m.LL,m.LLk,1]]){const q=.5+.5*e*k;L.rotation.set(-.55-.75*q,0,e*.06);K.rotation.set(.75+.85*q,0,0)}}
// a hatch lifts for whoever is on the ladder under it
function simHatches(dt){for(const L of ladders)if(L.hatch){if(Math.hypot(L.x-me.x,L.z-me.z)>70)continue;const on=(p,lad)=>lad&&Math.hypot(p.x-L.x,p.z-L.z)<1.6&&p.y>L.y1-3;
    const want=on(me,me.lad)||[...mates.values()].some(p=>on(p,p.ld))?1:0,h=L.hatch;if(h.k===want)continue;const was=h.k;h.k=want>was?Math.min(1,was+dt*3):Math.max(0,was-dt*2);if(was===0||h.k===0)sfx('doorshut',L.x,L.y1,L.z);h.g.rotation.z=h.s*smooth(h.k)*1.62}}

// ---- the dead on the stairs (host). They take stairs, never ladders ----
const towerAt=(x,z)=>towers.find(T=>x>T.x0&&x<T.x1&&z>T.z0&&z<T.z1)||null;
const floorOf=(T,y)=>{let k=0;while(k<T.ys.length-1&&T.ys[k+1]<=y+.5)k++;return k};
// half metre squares of a floor: 1 = somebody can stand there
function floorMap(T,k){const M=(T.maps??=[])[k];if(M)return M;const x0=Math.floor(T.x0),z0=Math.floor(T.z0),W=Math.ceil(T.x1-x0)*2,D=Math.ceil(T.z1-z0)*2,m=new Uint8Array(W*D),y=T.ys[k];
  for(let j=0;j<D;j++)for(let i=0;i<W;i++){const x=x0+i/2+.25,z=z0+j/2+.25;if(loftAt(x,z,y,.2)<y-.25)continue;let ok=1;
      for(const[a,b]of[[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]])for(const o of grid[loftKey(x+a,z+b)]){if(o.off||o.y0>y+1.6||o.y1<y+.35)continue;if(o.r?Math.hypot(x-o.x,z-o.z)<o.r+.3:Math.hypot(x-clamp(x,o.x0,o.x1),z-clamp(z,o.z0,o.z1))<.3){ok=0;break}}
      m[j*W+i]=ok}
  return T.maps[k]={W,D,m,x0,z0,at:n=>[x0+n%W/2+.25,z0+(n/W|0)/2+.25]}}
function floorDir(T,k,z,X,Z){const{W,D,m,x0,z0,at}=floorMap(T,k),id=(x,y)=>{let b=-1,bd=1.6;const i=Math.floor((x-x0)*2),j=Math.floor((y-z0)*2);for(let u=-2;u<3;u++)for(let v=-2;v<3;v++){const a=i+u,c=j+v;if(a<0||c<0||a>=W||c>=D||!m[c*W+a])continue;const q=at(c*W+a),d=Math.hypot(q[0]-x,q[1]-y);if(d<bd){bd=d;b=c*W+a}}return b};
  const l=Math.hypot(X-z.x,Z-z.z)||1,direct=[(X-z.x)/l,(Z-z.z)/l];if(l<.9)return direct;const s=id(z.x,z.z),e=id(X,Z);if(s<0||e<0||s===e)return direct;
  const from=new Int32Array(W*D).fill(-1),q=[e];from[e]=e;for(let h=0;h<q.length&&from[s]<0;h++){const c=q[h],i=c%W,j=c/W|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const u=i+a,v=j+b,n=v*W+u;if(u<0||v<0||u>=W||v>=D||!m[n]||from[n]>=0||a&&b&&(!m[j*W+u]||!m[v*W+i]))continue;from[n]=c;q.push(n)}}
  if(from[s]<0)return direct;let n=from[s],p=at(n);if(Math.hypot(p[0]-z.x,p[1]-z.z)<.35)p=at(from[n]);const dx=p[0]-z.x,dz=p[1]-z.z,d=Math.hypot(dx,dz)||1;return[dx/d,dz/d]}
// which way to go for p (x,y,z) when one of us is upstairs. null: both are on the ground, walk as always
function climb(z,p,dt){const A=z.sg?.T||(upAt(z)?towerAt(z.x,z.z):null),B=upAt(p)?towerAt(p.x,p.z):null;if(!A&&!B||!A&&!B.st.length)return null;
  const to=(n)=>{const dx=n[0]-z.x,dz=n[1]-z.z,d=Math.hypot(dx,dz);return d<.3?null:[dx/d,dz/d]};
  if(z.sg){const{T,k}=z.sg,S=T.st[k],goal=B===T?(p.y>=S.Y-.5?1:p.y<=S.y+.5&&p.y<z.y-.4?-1:p.y>z.y?1:-1):-1;      // on a flight: along its corners, up or down
    for(let t=0;t<2;t++){const i=z.sg.i,n=S.n[i],d=to(n);if(d)return d;if(goal>0){if(i>=3){z.sg=null;return climb(z,p,dt)}z.sg.i++}else{if(i<=0){z.sg=null;return climb(z,p,dt)}z.sg.i--}}return to(S.n[z.sg.i])||[0,0]}
  const T=A||B,k=A?floorOf(T,z.y):0,want=B===T?floorOf(T,p.y):0,on=B===T&&p.y>T.ys[want]+.5;
  const take=(f,i)=>{const n=T.st[f].n[i],d=Math.hypot(n[0]-z.x,n[1]-z.z);if(d<.5){z.sg={T,k:f,i};return to(T.st[f].n[i+(i?-1:1)])||[0,0]}return k?floorDir(T,k,z,n[0],n[1]):steer(z,n[0],n[1],dt)};
  if(want>k||want===k&&on)return T.st[k]?take(k,0):[0,0];if(want<k)return take(k-1,3);return k?floorDir(T,k,z,p.x,p.z):null}
// a place upstairs for one of the dead, in this 64 m square and out of everybody's sight
function upSpot(c,pl){const L=towers.filter(T=>T.spots.length&&areaOf((T.x0+T.x1)/2,(T.z0+T.z1)/2)===c);if(!L.length||Math.random()>.45)return null;const T=L[Math.random()*L.length|0];
  if([...zeds.values()].filter(z=>z.st!==3&&upAt(z)&&towerAt(z.x,z.z)===T).length>=4)return null;const s=T.spots[Math.random()*T.spots.length|0];
  return pl.some(q=>Math.hypot(q.x-s[0],q.z-s[2])<7&&Math.abs(q.y-s[1])<5||Math.abs(q.y-s[1])<1.5&&Math.hypot(q.x-s[0],q.z-s[2])<30&&towerAt(q.x,q.z)===T)||[...zeds.values()].some(o=>Math.hypot(o.x-s[0],o.z-s[2])<1&&Math.abs(o.y-s[1])<1)?null:s}
