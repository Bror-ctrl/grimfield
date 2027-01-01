// ---------- keeping it fast: graphics levels that follow the PC, shadows every other picture, hidden things left alone, frame rate and delay ----------
// LEVELS, best first. px: part of the full picture size, dens: grass, near: metres of detailed trees, det: small details and rooms, sh: shadows
const LEVELS=[{px:1,dens:1,near:46,det:1,sh:1},{px:.85,dens:1,near:46,det:1,sh:1},{px:.8,dens:.6,near:34,det:.75,sh:1},{px:1,dens:.35,near:22,det:.35,sh:0},{px:.75,dens:.3,near:20,det:.35,sh:0},{px:.55,dens:.2,near:16,det:.35,sh:0}];
const PICK={high:0,medium:2,low:3,lowest:5};
// what this player chose. Before there were levels there was one box to tick, kept as "low"
let gfx=save('gfx')||(save('low')==='1'?'low':'auto');if(gfx!=='auto'&&!(gfx in PICK))gfx='auto';
// automatic starts where it ended last time
let lv=gfx==='auto'?clamp(+save('gfauto')||0,0,LEVELS.length-1):PICK[gfx],low=lv>2,pinned=false;
function size(){const d=devicePixelRatio||1;ren.setPixelRatio((low?Math.min(1,d):Math.min(1.5,d))*LEVELS[lv].px);ren.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()}
function quality(){const L=LEVELS[lv];low=lv>2;sun.castShadow=!!L.sh;plants.dens=L.dens;plants.nearD=L.near;plants.detail=L.det;packed.px=[1.2,1.3,1.6,2,2.4,3][lv];size()}
addEventListener('resize',size);

// ---- automatic: a level down when it stutters for a few seconds, and one careful try back up when all is smooth ----
let slow=0,tuned=0,smoothT=0,ceil=0,triedAt=-1e9;
function setLevel(n){lv=clamp(n,0,LEVELS.length-1);slow=0;tuned=0;smoothT=0;save('gfauto',lv);quality()}
function tune(dt){
  if(pinned||gfx!=='auto'||mode==='menu'||document.hidden||dt>.5){tuned=Math.min(tuned,1);return}
  tuned+=dt;if(tuned<2.5)return;                       // after a change everything needs a moment
  slow+=((dt>1/45?1:0)-slow)*Math.min(1,dt*.8);smoothT=slow<.05?smoothT+dt:0;
  if(slow>.6&&lv<LEVELS.length-1){if(performance.now()-triedAt<40000)ceil=lv+1;setLevel(lv+1)}
  else if(smoothT>60&&lv>ceil&&lv!==3){triedAt=performance.now();setLevel(lv-1)}}     // shadows never come back by themselves: that takes a second to prepare

// ---- things that are not drawn don't need to know where they are ----
// the same as three.js does, but it steps over whatever is hidden. What it skipped is marked, so it is right again in the picture where it appears
const plainM=THREE.Object3D.prototype.updateMatrixWorld;
function placeAll(o,force){if(o.matrixAutoUpdate)o.updateMatrix();
  if(o.matrixWorldNeedsUpdate||force){if(o.parent)o.matrixWorld.multiplyMatrices(o.parent.matrixWorld,o.matrix);else o.matrixWorld.copy(o.matrix);o.matrixWorldNeedsUpdate=false;force=true}
  const C=o.children;for(let i=0;i<C.length;i++){const c=C[i];if(!c.visible){if(force)c.matrixWorldNeedsUpdate=true}else if(c.updateMatrixWorld===plainM)placeAll(c,force);else c.updateMatrixWorld(force)}}
scene.updateMatrixWorld=function(force){placeAll(this,force)};

// ---- shadows are drawn for every other picture ----
ren.shadowMap.autoUpdate=false;let shTurn=0;
function shadowTurn(){if(shTurn++%2===0)ren.shadowMap.needsUpdate=true}

// ---- is the graphics card used at all? ----
const gpuName=(()=>{try{const gl=ren.getContext(),x=gl.getExtension('WEBGL_debug_renderer_info'),s=String(gl.getParameter(x?x.UNMASKED_RENDERER_WEBGL:gl.RENDERER));return(/^ANGLE \([^,]*, ?([^,]*)/.exec(s)?.[1]||s).replace(/ Direct3D.*| \(0x.*|\/PCIe.*/,'').trim()}catch{return''}})();
const noGpu=/swiftshader|llvmpipe|softpipe|basic render|software/i.test(gpuName);
$('gpu').hidden=!noGpu;$('card').textContent=gpuName&&!noGpu?'Graphics card in use: '+gpuName+(/intel|uhd|iris|radeon\(tm\) graphics|vega \d+ graphics/i.test(gpuName)?'. If this PC also has a stronger one, pick it for your browser in Windows under Settings, Display, Graphics.':''):'';

// ---- frame rate and delay to the host ----
let fpsOn=save('fps')==='1',fpsN=0,fpsT=0;$('fpsb').checked=fpsOn;$('fps').hidden=!fpsOn;
$('fpsb').onchange=e=>{fpsOn=e.target.checked;save('fps',fpsOn?'1':'0');$('fps').hidden=!fpsOn};
function fpsTick(now){if(!fpsOn)return;fpsN++;if(now-fpsT<500)return;$('fps').textContent=Math.round(fpsN*1000/(now-fpsT))+' frames/s'+(mode==='join'&&net.ping?', '+Math.round(net.ping)+' ms to host':'');fpsN=0;fpsT=now}
$('gfx').value=gfx;
$('gfx').onchange=e=>{gfx=e.target.value;save('gfx',gfx);save('low',gfx==='low'||gfx==='lowest'?'1':'0');ceil=0;if(gfx==='auto')setLevel(0);else{lv=PICK[gfx];quality()}};
quality();
