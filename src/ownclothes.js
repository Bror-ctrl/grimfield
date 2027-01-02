// ---------- the clothes you choose in the creator are real things: you start a life in them, and can take them off, drop them or tear them up ----------
// mine: a piece somebody started with. It lies nowhere in the world, does nothing special, and is not left behind when you die: the next life starts with its own.
// Underneath is only underwear, which stays on (lookBody in look.js, nos, nop and nob in buildBody).
const OCOL=['black','grey','white','red','orange','yellow','green','teal','blue','purple','brown','charcoal'],OPANT=['dark grey','dark blue','light blue','grey','olive','khaki','brown','beige'],OBOOT=['black','brown','light brown','tan','grey','red-brown'];
function ownPiece(k,s,n,look,stat={}){ITEMS[k]={n,wear:s,mine:1,val:1,...stat};WLOOK[k]=look;ITEMS[k].t=wearWords(k)+'.'}
const OTOP={warm:1,rag:2},OLEG={warm:1,pk:2,rag:2},OFOOT={warm:1};
CLOTHC.forEach((c,i)=>{const n=OCOL[i];[['T-shirt',{shirt:c,bare:1,plain:1,longs:undefined}],['shirt',{shirt:c}],['flannel shirt',{shirt:c,plaid:i?'#2b2420':'#6f6a60'}],['hooded sweater',{shirt:c,hood:1,plain:1}],['light jacket',{shirt:'#8f8a7a',jacket:c}]].forEach(([t,L],j)=>ownPiece('ob'+j+'_'+i,'b',n+' '+t,L,OTOP));
  ownPiece('oh1_'+i,'h','plain '+n+' cap',{cap:c});ownPiece('oh2_'+i,'h','plain '+n+' beanie',{beanie:c})});
PANTC.forEach((c,i)=>[['jeans',{}],['cargo trousers',{cargo:1}],['trousers with knee pads',{knee:'#2e3030'}]].forEach(([t,L],j)=>ownPiece('ol'+j+'_'+i,'l',OPANT[i]+' '+t,{pants:c,...L},OLEG)));
BOOTC.forEach((c,i)=>ownPiece('os'+i,'s','plain '+OBOOT[i]+' boots',{boot:c},OFOOT));
ownPiece('og1','g','plain leather gloves',{glove:'#7a5a38'});ownPiece('og2','g','plain black gloves',{glove:'#26262a'});
ownPiece('oe1','e','pair of glasses',WLOOK.specs);ownPiece('oe2','e','pair of sunglasses',WLOOK.sung);ownPiece('of5','f','plain red bandana',WLOOK.band1);ownPiece('of6','f','plain black balaclava',WLOOK.bala1);
// survivors from before the creator have no look of numbers, but an outfit that goes with their place in the group
const OLDP={b:['shirt','jacket','hood','plain'],v:['vest','pad','rig'],h:['helmet','cap','beanie'],f:['mask','scarf'],e:['glasses','goggles'],g:['glove'],l:['pants','knee'],s:['boot']};
const OLDN={b:'old shirt',v:'worn-out vest',h:'old hat',f:'old face cloth',e:'old glasses',g:'old gloves',l:'old trousers',s:'old boots'};
const OLDSET=PLOOK.map((P,c)=>{const o=oldLook(c),w={};for(const s in OLDP){const L=Object.fromEntries(OLDP[s].filter(f=>o[f]).map(f=>[f,o[f]]));if(!Object.keys(L).length)continue;if(s==='h'&&o.hair)L.hair=o.hair;w[s]='x'+c+s;ownPiece(w[s],s,s==='b'&&o.jacket?'old jacket':OLDN[s],L,{b:OTOP,l:OLEG,s:OFOOT}[s])}return w});
// what this survivor starts a life in
function ownSet(c,lk){if(!lk)return{...noWear(),...OLDSET[c]||OLDSET[0]};const v=k=>lk[LI[k]],ex=v('extra');
  return{...noWear(),b:'ob'+v('top')+'_'+v('topc'),l:'ol'+v('pants')+'_'+v('pantc'),s:'os'+v('boots'),h:v('head')?'oh'+v('head')+'_'+v('headc'):'',g:v('gloves')?'og'+v('gloves'):'',e:ex===1||ex===2?'oe'+ex:'',f:ex===5||ex===6?'of'+ex:''}}
// a body with only underwear on, for where nothing is worn
function undress(o,w){if(!w?.b)Object.assign(o,{nos:1,shirt:o.skin,plain:1,bare:1,tuck:1,collar:0,longs:undefined});if(!w?.l){Object.assign(o,{nop:1,pants:'#4a4f57',sleek:1,shorts:1});delete o.gear}if(!w?.s)o.nob=1;return o}
function oldBody(c,w){const o=oldLook(c);for(const s in OLDP)for(const f of OLDP[s])delete o[f];return{...undress(o,w),...wearLook(w)}}
