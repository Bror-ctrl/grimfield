// ---------- down the sights ----------
// A click of the right button puts the eye behind the sights; holding it stays over the shoulder.
// What you see is a second copy of your survivor, arms only, with the camera placed on the gun's own sight line,
// drawn over the world so it never cuts into walls or car bodies.
// SIGHT: [height of the sight line, z of the rear sight, how far the eye is behind it, sideways] in gun space
const SIGHT={1:[.0735,-.028,.46],2:[.091,.12,.42],3:[.104,.14,.4],6:[.115,.42,.56,.038],7:[.103,-.05,.32],8:[.092,-.02,.36],9:[.087,-.06,.52]};
const SV={k:0,vm:null,of:null,re:0,near:0,rmb:0,hid:false,t:0,cam:new THREE.PerspectiveCamera(55,1,.02,8),lit:false};
const driving=()=>me.car>=0&&me.seat===0;
const hasSights=()=>!!SIGHT[me.w];
const sightsOn=()=>!!(me.ads&&me.aim&&hasSights()&&!me.st&&!me.bed&&!me.fi&&!me.heal&&!me.use&&!me.fill&&!ui&&!searching&&!mapOn&&!me.bino&&!myJob()&&!driving());
const sighted=()=>SV.k>.9;                                   // eye fully on the sights: shots leave from it
const sightOpt=()=>me.mods[me.w]&2?'scope':me.mods[me.w]&16?'dot':'iron';
const sightFov=()=>sightOpt()==='scope'?me.w===9?7:me.w===8?11:17:sightOpt()==='dot'?46:50;
const sightSens=()=>sightOpt()==='scope'?me.w===9?.16:.24:.55;
function aimDown(){SV.rmb=performance.now();me.aim=true}                 // right button down
function aimUp(){if(me.ads){me.ads=false;me.aim=false}else if(performance.now()-SV.rmb<260&&hasSights()&&!me.st&&!driving()){me.ads=true;me.aim=true}else me.aim=false}

// only the arms of a survivor: keep the triangles that hang on an arm bone
const ARM=new Set(['R','Re','Rh','L','Le','Lh'].map(n=>BONES.findIndex(b=>b[0]===n)));
function armsOnly(g){const si=g.attributes.skinIndex,keep=[];for(let i=0;i<si.count;i+=3)if(ARM.has(si.getX(i)))keep.push(i,i+1,i+2);
  const q=new THREE.BufferGeometry();for(const n in g.attributes){const a=g.attributes[n],s=a.itemSize,A=new a.array.constructor(keep.length*s);keep.forEach((v,j)=>{for(let c=0;c<s;c++)A[j*s+c]=a.array[v*s+c]});q.setAttribute(n,new THREE.BufferAttribute(A,s,a.normalized))}return q}
function viewModel(){
  if(SV.of===mine.m)return SV.vm;
  if(SV.vm){scene.remove(SV.vm.g);SV.vm.skin.skeleton.dispose();SV.vm.skin.geometry.dispose()}
  const m=outfit(net.slot,me.wear,me.lk);m.skin.geometry=armsOnly(m.skin.geometry);m.skin.frustumCulled=false;m.g.matrixAutoUpdate=false;for(const w of m.back)m.up.remove(w);m.back=[];SV.vm=m;SV.of=mine.m;return m}
// my own body is in the way of my eye, but keeps its shadow
const ghost=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});
function hideSelf(v){if(!mine.m||(!v&&!SV.hid))return;SV.hid=v;mine.m.g.traverse(o=>{if(!o.isMesh)return;if(v){if(o.material!==ghost){o.userData.mat=o.material;o.material=ghost}}else if(o.material===ghost)o.material=o.userData.mat})}

const _sm=new THREE.Matrix4(),_sg=new THREE.Matrix4(),_sq=new THREE.Quaternion(),_sq2=new THREE.Quaternion(),_se=new THREE.Euler(),_sp=new THREE.Vector3(),_so=new THREE.Vector3(1,1,1);
const TURN=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI);   // gun space (+z forward) to camera space
const RELOAD=new THREE.Vector3(-.03,.66,-.12),_sr=new THREE.Matrix4(),_p0=new THREE.Vector3(),_p1=new THREE.Vector3(),_s0=new THREE.Vector3(),_s1=new THREE.Vector3(),_q0=new THREE.Quaternion(),_q1b=new THREE.Quaternion();
// runs after the ordinary camera: moves it to the eye and places gun and arms in front of it
function sightView(dt){
  if(me.ads&&(!me.aim||!hasSights()||me.st||driving())){me.ads=false;me.aim=false}
  if(me.ads&&me.v>.5&&me.car<0&&(keys.has('ShiftLeft')||keys.has('ShiftRight'))){me.ads=false;me.aim=false}   // off to run
  const want=sightsOn();SV.k=clamp(SV.k+(want?dt*4.5:-dt*5.5),0,1);
  if(!SV.k||!mine.m||me.st||!SIGHT[me.w]){SV.k=0;hideSelf(false);if(SV.vm)SV.vm.g.visible=false;if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}$('cross').style.visibility='';return}
  const k=smooth(SV.k),W=me.w;
  // the eye: above the feet on foot, at the survivor's head in a car
  let eyeP;if(me.car>=0){mine.m.g.updateMatrixWorld(true);eyeP=mine.m.head.getWorldPosition(_sp).clone();eyeP.y+=.14}else eyeP=v3(me.x+leanX(me),me.y+(me.crh??1.62)-Math.abs(me.ln||0)*.05,me.z+leanZ(me));
  cam.position.lerp(eyeP,k);cam.rotation.set(me.pitch,me.yaw+Math.PI,-(me.ln||0)*.07*k);
  // breathing and the sway of walking: the whole view moves, so the sights still show where the shot goes
  SV.t+=dt;const T=SV.t,amp=(.0016+Math.min(me.v,2.5)*.0022)*(me.cr?.55:1)*(1-level(0)*.05)*(sightOpt()==='scope'?.6:1)*k*swayK();
  cam.rotation.x+=(Math.sin(T*1.7)+Math.sin(T*(me.v>.5?9:3.1))*.45)*amp;cam.rotation.y+=(Math.sin(T*1.1)+Math.sin(T*(me.v>.5?4.5:2.3))*.4)*amp;
  cam.fov=lerp(fov,sightFov(),k);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  hideSelf(k>.3);if(k>.3&&me.car<0)mine.m.g.visible=true;
  $('cross').style.visibility=k>.4?'hidden':'';

  const m=viewModel();dress(m,me,dt);const w=m.wm[W];
  m.g.matrix.identity();m.g.matrixWorldNeedsUpdate=true;m.g.updateMatrixWorld(true);_sg.copy(w.matrixWorld).invert();
  const a=m.a,opt=sightOpt(),S=SIGHT[W];let y=S[0],rz=S[1],d=S[2],x=S[3]||0;
  if(opt==='dot'){const[dy,dz]=DOTAT[W];y=dy+.032;rz=dz+.0165;d=W===1?.38:.24;x=0}
  if(opt==='scope'){const t=WEP[W].top;y=t[0]+.02;rz=t[1]-.09;d=.14;x=0}
  // a wall in front of the muzzle: the gun comes back and tips up
  const len=W===1?.62:W===7?.85:1.15,f=fwd(),hit=ray(cam.position.x,cam.position.y,cam.position.z,f.x,f.y,f.z,len+.1,false);
  SV.near=lerp(SV.near,me.car<0?clamp((len-hit)/(len*.55),0,1):0,1-Math.exp(-dt*12));
  SV.re=lerp(SV.re,me.re>0?1:0,1-Math.exp(-dt*11));
  const raise=smooth(clamp((SV.k-.3)/.7,0,1)),kick=Math.exp(-a.shot*13)*KICK[W],r=SV.re,n=SV.near,draw=a.draw;
  _sp.set(x,-y,-d+rz);                                      // where the gun's origin goes, as seen by the camera
  _sp.x=lerp(.17,_sp.x,raise);_sp.y=lerp(-.25,_sp.y,raise)-draw*.2-n*.13+kick*.005;_sp.z=lerp(-.38,_sp.z,raise)+kick*.028+n*.07;
  _se.set(kick*.035+n*.85+(1-raise)*.1,-(1-raise)*.12,0,'YXZ');      // camera space: +x tips the muzzle up
  _sq.setFromEuler(_se).multiply(TURN);
  _sm.compose(_sp,_sq,_so).multiply(_sg);
  // reloading: the eye comes off the sights and looks down at the hands, as it sits on the chest
  if(r>.001){_sq2.setFromAxisAngle(_ax.set(1,0,0),.5).multiply(TURN);_sp.copy(RELOAD).applyQuaternion(_sq2).negate();_sr.compose(_sp,_sq2,_so).multiply(_sg.copy(m.up.matrixWorld).invert());
    _sm.decompose(_p0,_q0,_s0);_sr.decompose(_p1,_q1b,_s1);_sm.compose(_p0.lerp(_p1,r),_q0.slerp(_q1b,r),_s0.lerp(_s1,r))}
  _sm.premultiply(cam.matrixWorld);
  m.g.matrix.copy(_sm);m.g.matrixWorldNeedsUpdate=true;
  const glass=opt==='scope'&&raise>.9&&r<.15&&n<.5;$('scope').hidden=!glass;$('scope').classList.remove('bino');
  m.g.visible=!glass&&k>.35;m.g.traverse(o=>o.layers.set(1));
}
// second pass: gun and arms over the finished picture
function sightDraw(){
  const m=SV.vm;if(mode==='menu'){if(SV.k){SV.k=0;me.ads=false;hideSelf(false);$('scope').hidden=true;$('cross').style.visibility='';if(m)m.g.visible=false}return}
  if(!SV.k||!m||!m.g.visible)return;
  if(!SV.lit){SV.lit=true;scene.traverse(o=>{if(o.isLight)o.layers.enable(1)});cam.traverse(o=>{if(o.isLight)o.layers.enable(1)})}
  const c=SV.cam;c.position.copy(cam.position);c.quaternion.copy(cam.quaternion);c.aspect=cam.aspect;c.updateProjectionMatrix();c.layers.set(1);
  const au=ren.autoClear,su=ren.shadowMap.autoUpdate,inf=ren.info.autoReset;ren.autoClear=false;ren.shadowMap.autoUpdate=false;ren.info.autoReset=false;ren.clearDepth();ren.render(scene,c);ren.autoClear=au;ren.shadowMap.autoUpdate=su;ren.info.autoReset=inf;
}
document.querySelector('#pause .keys').innerHTML=document.querySelector('#pause .keys').innerHTML.replace('<b>Right click</b><span>Aim</span>','<b>Right button, hold</b><span>Aim over the shoulder</span><b>Right button, click</b><span>Look down the sights (click again to stop)</span>');
