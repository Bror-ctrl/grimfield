// ---------- snow and ice: what the materials, the ground and the lake need to know. The winter itself (when, how cold, what it does) is in winter.js ----------
const SNOW={value:0};                          // 0 no snow on the ground, 1 deep winter. Every material below reads it
const TOPN=1024,TOPH=80;                       // the map from above: TOPN points across 2*TOPH metres
const topT={value:null},topR={value:new THREE.Vector4(0,0,TOPH,0)};      // middle x,z, half the width, and 1 when it has been drawn
// How much snow lies at p on something that faces n. What has something above it (a roof, a porch, a car port) stays bare: uTop is the height of the highest thing at every spot near the camera.
// Grey and flat is asphalt: there the snow is thin and worn through, so a road can still be followed.
const SNOWG=`uniform float uSnow;uniform sampler2D uTop;uniform vec4 uTopR;
float snowOn(vec3 p,vec3 n,float a,float b){if(uSnow<.004)return 0.;float e=smoothstep(.42,.78,n.y);if(e<=0.)return 0.;
  if(uTopR.w>.5){vec2 q=(p.xz-uTopR.xy+(vec2(a,b)-.5)*.34)/(2.*uTopR.z)+.5;if(q.x>.004&&q.x<.996&&q.y>.004&&q.y<.996){float t=texture2D(uTop,vec2(q.x,1.-q.y)).r;if(p.y+40.<t-.8)return 0.;}}
  return e*smoothstep(0.,.3,uSnow*1.32-.02-a*.62-b*.38*step(uSnow,.97));}
vec3 snowCol(float a,float b){return vec3(.70,.755,.83)*(.9+.12*a+.06*b);}
`;
const SNOWMIX=`
if(uSnow>.004){float sA=gF>0.?gB:n3(vWp*vec3(3.,5.,3.)),s1=n3(vWp*vec3(.33,.33,.33)+7.),sn=snowOn(vWp,normalize(vWn),sA*.45+s1*.55,gC);
  if(sn>0.){float grey=1.-smoothstep(.012,.03,max(c0.r,max(c0.g,c0.b))-min(c0.r,min(c0.g,c0.b))),worn=grey*step(.985,normalize(vWn).y)*smoothstep(.34,.62,n3(vec3(vWp.x*.9,3.,vWp.z*.9))*.6+gA*.4)*(1.-smoothstep(.10,.2,c0.g));
    diffuseColor.rgb=mix(diffuseColor.rgb,snowCol(s1,sA)+gC*.03*gF,sn*(1.-.72*worn));}}`;
const snowU=s=>{s.uniforms.uSnow=SNOW;s.uniforms.uTop=topT;s.uniforms.uTopR=topR};

// ---- the ice on the lake ----
// It grows from the shore and melts from the middle. ICE.e: how many metres from the shore it reaches. The outermost ICE.thin metres hold nobody.
const ICE={e:0,thin:1.3,y:.035};
const iceAt=(x,z)=>{if(ICE.e<=ICE.thin||x>-210||z>10)return false;const d=-lakeD(x,z);return d>-.6&&d<ICE.e-ICE.thin};
// over water that is too deep, and not under ice that holds
const lakeIn=()=>Math.max(LAKEIN,ICE.e-ICE.thin);
