// Update 7, the part that stands in the world: the trading post and the three bandit camps. The same on every PC.
// Coins and the radio part are ordinary things: they lie in a backpack, can be dropped for a friend and are saved with it.
const POST={x:-30,z:190,r:22,counter:{x:-37.2,z:190},stand:{x:-38.7,z:190},tower:{x:-21.5,z:182.5,y:3.1}};
const CAMPS=[{n:'Scrapper camp',x:215,z:95,who:[6,6,7],danger:1},{n:'Raider camp',x:-220,z:130,who:[6,7,7,8],danger:2},{n:'Raider stronghold',x:120,z:-240,who:[6,7,7,8,8,9],danger:2}];
const inPost=(x,z,m=0)=>Math.hypot(x-POST.x,z-POST.z)<POST.r+m;
PLACES.push({n:'Trading post',x:POST.x,z:POST.z,r:24,danger:0},...CAMPS.map(c=>({n:c.n,x:c.x,z:c.z,r:22,danger:c.danger})));
PADS.push([-48,-12,170,210],...CAMPS.map(c=>[c.x-18,c.x+18,c.z-18,c.z+18]));
YARDS.push([-42,-18,180,200],[-18,-5,187,193],...CAMPS.map(c=>[c.x-9,c.x+9,c.z-9,c.z+9]));

Object.assign(ITEMS,{
  coin:{n:'coin',max:999,val:1,t:'Money for the trading post. Drop some for a friend to share.'},
  radiopart:{n:'radio part',max:1,val:0,t:'The part the radio mast is missing.'}});
FIND.stash=[['coin',18,3],['coin',35,1.5],['am9',24,2],['am5',30,2],['shell',10,1.5],['am7',8,1],['band',2,2],['beans',2,1],['water',1,1],['pills',1,.6],['scrap',4,1],['silencer',1,.3],['scope',1,.3],['bag3',1,.25]];BOXN.stash='bandit stash';
MORE_MODELS.coin=b=>{for(const[x,z,n]of[[-.07,0,5],[.06,.03,3],[.02,-.08,2]])for(let i=0;i<n;i++)b.cyl(x+(i%2)*.004,-.07+i*.022,z,.052,.052,.018,i%2?'#c9a13a':'#dbb54a',12);b.cyl(.11,-.06,-.04,.052,.052,.014,'#dbb54a',12,1,0,1.35);return b};
MORE_MODELS.radiopart=b=>{b.bev(0,0,0,.34,.14,.22,'#3f4a36');b.box(0,.074,0,.28,.012,.16,'#1f5c3a');for(let i=0;i<4;i++)b.cyl(-.1+i*.065,.1,.02,.016,.016,.06,i%2?'#b8a13a':'#a8382a',8);b.box(.05,.09,-.05,.1,.03,.05,'#1c1e20');b.cyl(.14,.17,-.07,.006,.006,.2,'#aeb4b6',6);return b};

// called last from buildPlaces: saves remember searchable boxes by number, so new ones go after all the old ones
function buildOutposts({scene,at,tint,barrel,tyres,crate,splat}){
  crates0.cut=[boxes.length,crates0.length];
  const R=rng(7707);
  const S=(x,z,w,h,d,col,y=0)=>{at(x,z).box(x,y+h/2,z,w,h,d,col);if(y<1.6)solidBox(x,z,w,d,y,y+h)};
  const bags=(x,z,hor,n=4)=>{for(let k=0;k<4;k++)for(let i=0;i<n-(k%2);i++){const o=(i-(n-1-(k%2))/2)*.78;at(x,z).bev(x+(hor?o:0),.15+k*.27,z+(hor?0:o),.8,.3,.48,tint('#7f7351',.82+hash(i+x,k+z)*.28),hor?0:Math.PI/2)}solidBox(x,z,hor?n*.78:.5,hor?.5:n*.78,0,1.08)};
  const board=(x,y,z,ry,text,w,h,bg,fg)=>{const m=signText(text,w,h,bg,fg);m.position.set(x,y,z);m.rotation.y=ry;late(scene,m,x,z,4)};
  // ---------- trading post: a yard walled with sheet metal, one gate to the road, a stall and a watch tower ----------
  {const{x,z}=POST,sheet=(x0,z0,x1,z1)=>{const hor=z0===z1,L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/1.2));for(let i=0;i<n;i++){const X=lerp(x0,x1,(i+.5)/n),Z=lerp(z0,z1,(i+.5)/n),H=2.15+hash(X,Z)*.3,c=['#6d7468','#7a4a35','#55707f','#8a8f86'][hash(Z,X)*4|0];
        at(X,Z).box(X,H/2,Z,hor?L/n+.02:.08,H,hor?.08:L/n+.02,tint(c,.85+hash(X+1,Z)*.25));for(let k=0;k<3;k++){const o=(k-1)*L/n/3;at(X,Z).box(X+(hor?o:0),H/2,Z+(hor?0:o),hor?.07:.12,H-.05,hor?.12:.07,tint(c,.72))}}
      solidBox((x0+x1)/2,(z0+z1)/2,hor?L:.14,hor?.14:L,0,2.2)};
    sheet(-42,180,-18,180);sheet(-42,200,-18,200);sheet(-42,180,-42,200);sheet(-18,180,-18,187);sheet(-18,193,-18,200);
    for(const Z of[187,193]){S(-18,Z,.24,3.4,.24,'#6e4c30')}at(-18,190).box(-18,3.4,190,.14,.5,6.2,'#5f422b');board(-17.9,3.4,190,Math.PI/2,'TRADING POST',4.6,.46,'#3a2d22','#e8dfc4');board(-18.1,3.4,190,-Math.PI/2,'TRADING POST',4.6,.46,'#3a2d22','#e8dfc4');
    // the stall: a lean-to with a counter. Nothing lies on show that cannot be picked up
    for(const[X,Z]of[[-41.4,186.8],[-41.4,193.2],[-36.6,186.8],[-36.6,193.2]])S(X,Z,.16,2.7,.16,'#6e4c30');{const b=at(-39,190);b.box(-39,2.86,190,5.6,.08,7.2,'#5b6440',0,0,-.09);for(let i=0;i<7;i++)b.box(-36.3,2.5,187+i,.05,.28,.98,i%2?'#d9d2c0':'#a24434')}
    for(const Z of[187.4,192.6])S(-37.4,Z,1,1.05,.14,'#6d4c30');S(-37.2,190,.7,1,4.4,'#7d5c3c');at(-37.2,190).box(-37.2,1.04,190,.9,.08,4.7,'#a59b86');{const b=at(-37.2,191.5);b.box(-37.25,1.2,191.5,.34,.22,.46,'#3f5a46');b.box(-37.25,1.32,191.5,.36,.04,.48,'#2c3a30');b.box(-37.07,1.2,191.5,.02,.06,.1,'#c9a13a')}
    for(const[X,Z,s]of[[-40.8,187.8,1],[-40.7,192.4,.9],[-40.8,188.9,.8]]){crate(X,Z,s);}
    S(-30,198.6,2.4,.5,.5,'#6d4c30');S(-33.6,198.6,2.4,.5,.5,'#6d4c30');barrel(-19.4,198.6,'#3f5a66');barrel(-20.2,198.8,'#8a3a2c');tyres(-40.5,198.2,4);crate(-28,181.3,1);crate(-26.9,181.4,.8);
    // watch tower
    {const{x:X,z:Z,y:Y}=POST.tower,b=at(X,Z);for(const s of[-1,1])for(const t of[-1,1]){b.box(X+s*.9,Y/2,Z+t*.9,.18,Y,.18,'#6e4c30');solidBox(X+s*.9,Z+t*.9,.2,.2,0,Y)}for(const s of[-1,1]){b.box(X,1.4,Z+s*.9,2.2,.09,.07,'#6e4c30',0,0,s*.85);b.box(X+s*.9,1.4,Z,.07,.09,2.2,'#6e4c30',0,s*.85)}
      b.box(X,Y-.07,Z,2.4,.14,2.4,'#84603f');for(const s of[-1.15,1.15]){b.box(X+s,Y+.95,Z,.07,.09,2.4,'#6e4c30');b.box(X,Y+.95,Z+s,2.4,.09,.07,'#6e4c30');for(const t of[-1.15,1.15])b.box(X+s,Y+1.2,Z+t,.1,2.4,.1,'#6e4c30')}b.roof(X,Y+2.4,Z,2.8,.8,2.8,'#5b6440');for(const o of[-.22,.22])b.box(X+o,Y/2,Z+1.28,.05,Y,.05,'#8d7150');for(let k=1;k<10;k++)b.box(X,k*.31,Z+1.28,.46,.045,.045,'#8d7150')}
    // sign by the road
    for(const Z of[178.6,201.4]){const b=at(-6,Z);b.cyl(-6,1.2,Z,.06,.06,2.4,'#7d8280',7);solid({x:-6,z:Z,r:.1,y0:0,y1:2.4});board(-6,2.35,Z+(Z<190?-.07:.07),Z<190?Math.PI:0,'TRADER',1.7,.5,'#2f5d46','#efece0');b.box(-6,2.35,Z,1.74,.54,.08,'#4a4f4a')}}
  // ---------- bandit camps: tents, a dead fire, sandbags to shoot from behind and a stash ----------
  CAMPS.forEach((c,n)=>{const{x,z}=c,y=0;
    const tent=(X,Z,hor,col)=>{const b=at(X,Z);b.M=mat4(X,y,Z,1,1,1,hor?0:Math.PI/2);b.roof(0,0,0,3.6,1.9,2.8,col);b.box(1.81,.55,0,.03,1.1,.8,'#2c3022');b.M=null;solidBox(X,Z,hor?3.4:1.8,hor?1.8:3.4,0,1.3)};
    tent(x-5,z-3,false,'#7a3f34');tent(x+1,z-6,true,'#5b6440');if(n)tent(x+5.5,z+2,false,'#4a4f52');
    {const b=at(x,z);for(let i=0;i<9;i++){const a=i/9*6.283;b.ball(x+Math.sin(a)*.55,.08,z+Math.cos(a)*.55,.16,'#77766e',.8,1,0,a)}b.cyl(x,.03,z,.46,.46,.05,'#1d1b19',9);for(const a of[.4,2.5,4.6])b.cyl(x+Math.sin(a)*.14,.12,z+Math.cos(a)*.14,.05,.06,.6,'#2a2019',7,1,1.25,0,a);
      for(const a of[1.2,4.4])b.cyl(x+Math.sin(a)*1.6,.2,z+Math.cos(a)*1.6,.2,.22,1.5,'#584433',8,1,Math.PI/2,0,a+Math.PI/2)}
    for(const[dx,dz,h,m]of[[0,11,true,5],[-11,1,false,4],[11,-2,false,4],[-6,-11,true,4],[6,-10.5,true,3],[-7,7,true,3],[7,7,true,3]])bags(x+dx,z+dz,h,m);
    for(const[dx,dz,s]of[[-2,4.5,1],[3.5,-2.5,1],[-8,-5,.9]])crate(x+dx,z+dz,s);barrel(x+4,z+5,'#4f5a38');barrel(x+4.8,z+4.6,'#8a3a2c');tyres(x-9,z+9,3);splat(x+2,z+3,.9);
    // a pole with a red rag, so a camp can be seen from far off
    {const b=at(x+1.6,z-2);b.cyl(x+1.6,2.6,z-2,.05,.08,5.2,'#6d4c30',7);b.box(x+2.15,4.85,z-2,1.1,.6,.03,'#8f2f24');b.box(x+2.75,4.75,z-2,.25,.3,.03,'#7a281f');solid({x:x+1.6,z:z-2,r:.12,y0:0,y1:5})}
    crate(x-2.5,z-5,1.1);box(x-2.5,z-5,1.25,1.25,'stash');if(n===2){crate(x+3,z-6.5,1.1);box(x+3,z-6.5,1.25,1.25,'stash')}});
}
