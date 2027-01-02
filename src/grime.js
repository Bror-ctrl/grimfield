// ---------- dirt, blood and zombie guts on the survivors ----------
// me.gr and a friend's m.gr: {d: dirt, b: blood, g: guts}, each 0 to 100. It goes with the survivor's save and with the state friends get (gm).
// soil(what, n) puts some on, or takes it off with a minus. washOff(k) leaves the share k of everything.
// It is painted on the survivor's own skin and clothes by the material, in the shape they have, so there is nothing that could stick out or lag behind.
const noGrime=()=>({d:0,b:0,g:0}),okGrime=a=>Array.isArray(a)?{d:clampN(a[0],0,100,0),b:clampN(a[1],0,100,0),g:clampN(a[2],0,100,0)}:noGrime();
const grimeSave=()=>[me.gr.d,me.gr.b,me.gr.g].map(r1),grimePack=()=>[me.gr.d,me.gr.b,me.gr.g].map(Math.round);
function soil(k,n){if(me.safe)return;const G=me.gr;G[k]=clamp(G[k]+n,0,100)}
function washOff(k){for(const q in me.gr)me.gr[q]*=k}
const grimy=()=>Math.max(me.gr.d,me.gr.b);
const GRIME_V='\nvarying vec3 gP;',GRIME_F=`
varying vec3 gP;uniform vec3 uGr;
float gh(vec3 p){p=fract(p*vec3(.1031,.11369,.13787));p+=dot(p,p.yzx+19.19);return fract((p.x+p.y)*p.z);}
float gn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(gh(i),gh(i+vec3(1,0,0)),f.x),mix(gh(i+vec3(0,1,0)),gh(i+vec3(1,1,0)),f.x),f.y),mix(mix(gh(i+vec3(0,0,1)),gh(i+vec3(1,0,1)),f.x),mix(gh(i+vec3(0,1,1)),gh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float gWet,gLump;`;
const GRIME_C=`#include <color_fragment>
gWet=0.;gLump=0.;if(uGr.x+uGr.y+uGr.z>.004){float y=gP.y,n1=gn(gP*9.),n2=gn(gP*26.+7.),n3=gn(gP*70.+3.),arm=smoothstep(.17,.22,abs(gP.x));
  float low=1.-smoothstep(.0,.62,y),hand=arm*(1.-smoothstep(.72,1.05,y)),knee=1.-smoothstep(.0,.13,abs(y-.5));
  float w=max(max(low*1.05,hand*.8),max(knee*.75,.3));float d=uGr.x*w*1.5,e=n1*.55+n2*.3+n3*.15;
  float film=clamp(d*.75,0.,.6)*(.55+.45*n1),cake=smoothstep(1.02-d*.75,1.12-d*.75,e+.22);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.062,.043,.026)*(.75+.5*n2),max(film,cake*.9));
  float wb=max(arm*(1.-.45*smoothstep(1.,1.35,y)),smoothstep(-.02,.1,gP.z)*smoothstep(.75,1.15,y)*(1.-.6*smoothstep(1.38,1.5,y)));wb=max(wb,.42*(1.-smoothstep(.9,1.1,y)));
  float b=uGr.y*wb,eb=n1*.4+n2*.38+n3*.22,sp=smoothstep(.98-b*.46,1.01-b*.46,eb+.16);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.0055,.004)*(.6+.8*n2),sp*.93);gWet=sp*.25;
  if(uGr.z>.004){float q=n1*.5+n2*.3+n3*.2,c=smoothstep(.93-uGr.z*.72,.98-uGr.z*.72,q+.1)*(1.-.75*smoothstep(1.56,1.6,y)*(1.-smoothstep(1.68,1.74,y))*smoothstep(.05,.09,gP.z));
    gLump=gn(gP*38.)*.7+n3*.3;vec3 g=mix(vec3(.026,.0045,.004),vec3(.07,.0125,.009),smoothstep(.35,.7,gLump));g=mix(g,vec3(.105,.05,.033),smoothstep(.66,.8,gn(gP*21.+31.))*.85);g=mix(g,vec3(.022,.021,.009),smoothstep(.7,.8,gn(gP*17.+63.))*.8);
    diffuseColor.rgb=mix(diffuseColor.rgb,g,c);gWet=max(gWet,c);gLump*=c;}}`;
const GRIME_N=`#include <normal_fragment_begin>
if(gWet>0.){vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);float h=gLump*.006+gWet*.0015,hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float k=dot(dx,r1);normal=normalize(abs(k)*normal-clamp(sign(k)*(hx*r1+hy*r2),-abs(k)*.9,abs(k)*.9));}`;
const GRIME_S=`#include <lights_fragment_end>
#if NUM_DIR_LIGHTS>0
if(gWet>0.){float s=max(dot(normal,normalize(directionalLights[0].direction+normalize(vViewPosition))),0.);reflectedLight.directDiffuse+=reflectedLight.directDiffuse*gWet*(pow(s,40.)*7.+pow(s,9.)*.7);}
#endif`;
function grimeMat(m){const u={value:new THREE.Vector3()},M=SMAT.clone();M.shadowSide=SMAT.shadowSide;
  M.onBeforeCompile=s=>{s.uniforms.uGr=u;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>'+GRIME_V).replace('#include <begin_vertex>','#include <begin_vertex>\ngP=position;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>'+GRIME_F).replace('#include <color_fragment>',GRIME_C).replace('#include <normal_fragment_begin>',GRIME_N).replace('#include <lights_fragment_end>',GRIME_S)};
  M.customProgramCacheKey=()=>'grime';m.skin.material=M;m.gu=u.value;return m}
function grimeOn(m,G){if(m.gu&&G)m.gu.set(G.d/100,G.b/100,G.g/100)}
// what makes me dirty by itself, and what the rain takes off again
function grimeLive(dt,roof,rain){const G=me.gr,out=!roof&&me.car<0;if(out&&me.v>.3)soil('d',dt*(.025+(me.cr?.12:0)+(me.v>5?.03:0))*(rain>.1?1.6:1));
  if(out&&rain>.1){const k=dt*rain;soil('g',-k*.28);soil('b',-k*.3);soil('d',-k*.12)}
  if(inLake()&&me.v>.3){const k=dt*wadeDeep();soil('d',-k*.8);soil('b',-k*.4);soil('g',-k*.4)}
  const q=me.cut>0?1:0;if(q)soil('b',dt*.35)}
const wadeDeep=()=>clamp(LAKE.y-me.y,0,1);
function grimeConds(){const G=me.gr,L=[];if(G.b>45)L.push([G.b>80?'Covered in blood':'Bloody','m']);if(G.d>45)L.push([G.d>80?'Filthy':'Dirty','m']);return L}
