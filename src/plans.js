// ---------- floor plans: every house() is divided into rooms ----------
// A plan is written in the house's own measure: a runs along the front wall (the same way as x or z), t from the middle towards the back.
// Inner walls stand on half metres and doorways run from one whole metre to another, so zombies find their way through them.
// Saved worlds remember boxes by number and a home's doors and windows by number: a plan may move them, never add, drop or reorder them.
const parts=[];                          // inner walls as [x0,x1,z0,z1]: nothing can be searched or picked up through one
function walled(x0,z0,x1,z1){            // is there an inner wall between the two points?
  const xa=Math.min(x0,x1),xb=Math.max(x0,x1),za=Math.min(z0,z1),zb=Math.max(z0,z1);
  const y=feet(),up=y>2&&loftAt(x0,z0,y)>2;              // upstairs only that floor's own walls count (P[4]: its height)
  for(let i=0;i<parts.length;i++){const P=parts[i];if(up?!(Math.abs(P[4]-y)<2):P[4]!==undefined)continue;if(P[0]>xb||P[1]<xa||P[2]>zb||P[3]<za)continue;const[a,b,c,d]=P;let lo=0,hi=1;for(const[p,q,l,h]of[[x0,x1-x0,a,b],[z0,z1-z0,c,d]]){if(Math.abs(q)<1e-9){if(p<l||p>h){lo=2;break}continue}let m=(l-p)/q,n=(h-p)/q;if(m>n)[m,n]=[n,m];lo=Math.max(lo,m);hi=Math.min(hi,n)}if(lo<=hi)return true}
  return false}

// kind: home, shop, diner, med (clinic) or mil (police station). v: which of the home plans. m: 1, or -1 for the mirror image
function floorPlan(kind,L,D,v,m){
  const l=L/2,d=D/2,e=l-.24,f=d-.24,q=Math.max(2,Math.round(L/4)+.5|0);
  // walls: [along a? , line, from, to, doorways [[from,to]]]. rooms: [what, a0,a1,t0,t1]
  let P;
  if(kind==='shop'){const tw=d-2.5,wa=-l+2.5;P={walls:[[true,tw,-l,l,[[0,1]]],[false,wa,tw,d,[[d-2,d-1]]]],
      rooms:[['shop',-e,e,-f,tw-.08],['store',wa+.08,e,tw+.08,f],['bath',-e,wa-.08,tw+.08,f]],
      back:[-2.2,2],side:[0,0],shelves:[[-(l-2.4),-d+2,tw-1.2],[l-2.4,-d+2,tw-1.2]],
      bath:{toilet:[-l+1.5,f,0,-1],sink:[-e,tw+.85,1,0]},
      loot:[[0,0],[-1.5,-1.5],[2.4,tw+1.3]]}}
  else if(kind==='diner'){const tw=d-2.5;P={walls:[[true,tw,-l,l,[[-7,-6],[-1,1],[5,6]]],[false,-5.5,tw,d,[]],[false,3.5,tw,d,[]]],
      rooms:[['diner',-e,e,-f,tw-.08],['bath',-e,-5.58,tw+.08,f],['dkitchen',-5.42,3.42,tw+.08,f],['pantry',3.58,e,tw+.08,f]],
      back:[-2.2,2],side:[0,0],shelves:[[4.05,tw+.5,f-.05],[e-.44,tw+.5,f-.05]],
      stove:[-4.6,f,0,-1],basin:[-3.7,f,0,-1],
      bath:{toilet:[-6.5,f,0,-1],sink:[-e,tw+.85,1,0]},
      loot:[[0,0],[-1.5,-1.5],[5.6,tw+1.4]]}}
  else if(kind!=='home'){P={walls:[[true,.5,-l,l,[[-4,-3],[0,2],[4,5]]],[false,-1.5,.5,d,[]],[false,3.5,.5,d,[]]],
      rooms:[[kind==='med'?'waiting':'office',-e,e,-f,.42],[kind==='med'?'exam':'cells',-e,-1.58,.58,f],['stores',-1.42,3.42,.58,f],['bath',3.58,e,.58,f]],
      back:[-3.6,2],side:[-2,-2],radio:-1.8,
      // the police station has no bed: there is a worn couch in the office, and that is where people sleep
      tall:kind==='med'?[-e,3.3,1,0]:[-1.42,4.1,1,0],low:[3.42,2.2,-1,0],third:kind==='med'?[-1.42,2.9,1,0]:[-1.42,2.4,1,0],bed:kind==='med'?[-2.35,f-.86,0,-1]:[-e,-2,1,0],table:[l-1.3,-f+.62],cell:kind==='mil'?[-e,-1.58,2.5,-3,-2]:null,
      bath:{toilet:[4.6,f,0,-1],sink:[3.58,1.9,1,0]},
      loot:[[-3,-2],[-3.8,1.8],[1,3.2]]}}
  else if(v===0){const wa=-l+2.5;P={walls:[[true,.5,-l,l,[[wa-1.5,wa-.5],[-1,1]]],[false,1.5,-d,.5,[[-1,0]]],[false,wa,.5,d,[]]],
      rooms:[['living',-e,1.42,-f,.42],['bedroom',1.58,e,-f,.42],['bath',-e,wa-.08,.58,f],['kitchen',wa+.08,e,.58,f]],
      back:[-l+1.4,2],side:[-2,2],radio:-1.8,
      tall:[wa+.5,f,0,-1],low:[wa+1.46,f,0,-1],stove:[-.15,f,0,-1],basin:[.55,f,0,-1],table:[l-1.1,1.5],third:[1.58,-2.4,1,0],bed:[e,-.23,-1,0],
      bath:{toilet:[-l+1.8,f,0,-1],sink:[wa-.08,1.9,-1,0],tub:[-e,f-.95,1,0]},
      loot:[[-3,-1.4],[3.5,-2.8]]}}
  else{P={walls:[[false,-1.5,-d,d,[[-2,0]]],[true,.5,-1.5,l,[[0,1],[3,4]]],[false,2.5,.5,d,[]]],
      rooms:[['kitchen',-e,-1.58,-f,f],['living',-1.42,e,-f,.42],['bedroom',-1.42,2.42,.58,f],['bath',2.58,e,.58,f]],
      back:[-3,0],side:[-2,-1],radio:1.8,
      tall:[-e,f-.46,1,0],low:[-e,f-1.43,1,0],stove:[-e,f-2.4,1,0],basin:[-e,f-3.2,1,0],table:[-l+1,-f+.86],third:[-1.42,1.8,1,0],bed:[1.77,f,0,-1],
      bath:{toilet:[3.8,f,0,-1],sink:[2.58,1.9,1,0],tub:[e,f-.95,-1,0]},
      loot:[[2.6,-1.6],[-3.2,.2]]}}
  P.front=[-q-.5,0,q+.5];
  // side: where the window is in the wall at a=+l and at a=-l, along t
  if(m<0){const A=p=>{if(p){p[0]=-p[0];p[2]=-p[2]}};
    for(const w of P.walls){if(w[0]){[w[2],w[3]]=[-w[3],-w[2]];w[4]=w[4].map(([a,b])=>[-b,-a])}else w[1]=-w[1]}
    for(const r of P.rooms)[r[1],r[2]]=[-r[2],-r[1]];
    for(const k of['tall','low','stove','basin','third','bed','table'])A(P[k]);for(const k in P.bath)A(P.bath[k]);
    if(P.cell){const c=P.cell;[c[0],c[1],c[3],c[4]]=[-c[1],-c[0],-c[4],-c[3]]}if(P.shelves)for(const p of P.shelves)p[0]=-p[0];
    for(const p of P.loot)p[0]=-p[0];P.back=P.back.map(a=>-a);P.side=[P.side[1],P.side[0]];if(P.radio)P.radio=-P.radio}
  return P}
