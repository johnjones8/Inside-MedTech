/* Inside MedTech device explorer: a general 3D viewer for one device.
   It knows nothing about pulse oximeters. A device file (assets/devices/*.js) supplies:
     build(THREE, kit) -> { meshName: {obj, explode:[x,y,z], phase:'outer'|'inner', fade:true?} }
     components: [{id, name, cat, loc, sum, meshes:[meshName,...]}]
     views: { exterior:{...}, internal:{...}, exploded:{...} } camera presets
   The page supplies the HTML elements. Units in the scene are millimeters.

   What the viewer does:
   - drag to rotate, scroll or pinch to zoom, right-drag or two-finger drag to pan (OrbitControls)
   - click or tap a part to select it (a drag does not count as a click)
   - highlight, isolate, exploded view (0 = assembled, 1 = fully apart), ghosted case for the internal view
   - draws only when something changes, to save battery
   - keyboard: arrows rotate, + and - zoom, Escape clears the selection */
import * as THREE from 'three';
import {OrbitControls} from './vendor/three/OrbitControls.js';
import {RoundedBoxGeometry} from './vendor/three/RoundedBoxGeometry.js';
import {RoomEnvironment} from './vendor/three/RoomEnvironment.js';

const HL = new THREE.Color('#1C55B0');
const ease = t => t<.5 ? 2*t*t : 1-Math.pow(-2*t+2,2)/2;
const smooth = (a,b,t) => {const k=Math.min(1,Math.max(0,(t-a)/(b-a)));return k*k*(3-2*k)};

/* small helpers a device file can use to build its parts */
const kit = {
  rbox:(w,h,d,r,mat)=>new THREE.Mesh(new RoundedBoxGeometry(w,h,d,3,r),mat),
  box:(w,h,d,mat)=>new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat),
  cyl:(r,h,mat,seg=24)=>new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,seg),mat),
  mat:(color,o={})=>new THREE.MeshStandardMaterial({color,roughness:.55,metalness:0,...o}),
  /* plastic with a light clear coat, like a molded case */
  plastic:(color,o={})=>new THREE.MeshPhysicalMaterial({color,roughness:.42,clearcoat:.35,clearcoatRoughness:.4,...o}),
  /* clear glass or epoxy: see-through, and clicks pass through it to the part behind */
  glass:(color='#E8F1FA',o={})=>{const m=new THREE.MeshPhysicalMaterial({color,roughness:.06,metalness:0,transparent:true,opacity:.32,clearcoat:1,depthWrite:false,...o});m.userData.through=true;return m},
  /* a texture drawn with a 2D canvas: draw(ctx,w,h) */
  canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t},
  /* a round wire along points */
  wire(points,r,mat){return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),48,r,8,false),mat)},
  /* unpack a shape saved by a build script (positions in 1/100 mm, Int8 normals, indices) */
  packed(d,mat){const bin=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer;
    const p=new Int16Array(bin(d.p)),n=new Int8Array(bin(d.n)),idx=d.w===2?new Uint16Array(bin(d.i)):new Uint32Array(bin(d.i));
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(Float32Array.from(p,v=>v/100),3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(Float32Array.from(n,v=>v/127),3));g.setIndex(new THREE.BufferAttribute(idx,1));return new THREE.Mesh(g,mat)},
  /* a flat ribbon (like a flexible cable) following a curve, w wide across z */
  ribbon(points,w,mat){const c=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),n=60,pos=[],idx=[];
    for(let i=0;i<=n;i++){const p=c.getPoint(i/n);pos.push(p.x,p.y,-w/2,p.x,p.y,w/2);if(i<n){const a=2*i;idx.push(a,a+1,a+2,a+1,a+3,a+2)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
    return new THREE.Mesh(g,mat)},
  /* a coil spring: helix around the z axis */
  coil(r,len,turns,wire,mat){const pts=[];for(let i=0;i<=turns*24;i++){const a=i/24*Math.PI*2;pts.push(new THREE.Vector3(r*Math.cos(a),r*Math.sin(a),-len/2+len*i/(turns*24)))}
    return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),turns*24,wire,8,false),mat)},
  THREE
};

export function webglOK(){try{const c=document.createElement('canvas');return !!(window.WebGLRenderingContext&&(c.getContext('webgl2')||c.getContext('webgl')))}catch(e){return false}}

export function mountExplorer(el, device, ui={}){
  const W=()=>el.clientWidth, H=()=>el.clientHeight;
  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));renderer.setSize(W(),H());renderer.setClearColor('#F7F9FC');
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  const cv=renderer.domElement;cv.tabIndex=0;cv.setAttribute('role','img');cv.setAttribute('aria-label',device.alt||device.title);el.appendChild(cv);
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(32,W()/H(),1,2000);
  /* soft studio lighting: an environment for reflections, a key light that casts soft shadows, and a fill */
  const pmrem=new THREE.PMREMGenerator(renderer);scene.environment=pmrem.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.55;
  scene.add(new THREE.HemisphereLight('#ffffff','#C9D3E0',.45));
  const key=new THREE.DirectionalLight('#ffffff',1.5);key.position.set(50,140,70);key.castShadow=true;key.shadow.mapSize.set(1024,1024);
  Object.assign(key.shadow.camera,{left:-120,right:120,top:120,bottom:-120,near:10,far:400});key.shadow.radius=6;key.shadow.bias=-.0004;key.shadow.normalBias=.6;scene.add(key);
  const fill=new THREE.DirectionalLight('#ffffff',.35);fill.position.set(-80,30,-60);scene.add(fill);
  /* floor: a faint grid like a CAD viewport, and a soft shadow. It drops as the device is pulled apart. */
  const [floorA,floorB]=device.floor||[-40,-100];
  const floor=new THREE.Group(),grid=new THREE.GridHelper(400,40,'#D5DEE9','#E7ECF3');
  const shadow=new THREE.Mesh(new THREE.PlaneGeometry(600,600),new THREE.ShadowMaterial({opacity:.13}));shadow.rotation.x=-Math.PI/2;shadow.receiveShadow=true;
  floor.add(grid,shadow);floor.position.y=floorA;scene.add(floor);

  /* build the device and remember each part's resting position and look */
  const parts=device.build(THREE,kit), meshes={}, root=new THREE.Group();scene.add(root);
  for(const [name,p] of Object.entries(parts)){const o=p.obj;o.name=name;o.userData.part=name;
    o.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.userData.part=name;m.castShadow=!m.material.userData.through;m.userData.base={color:m.material.color.clone(),opacity:m.material.opacity??1,transparent:m.material.transparent};
      if(p.edges!==false&&!m.material.userData.through&&!m.userData.noEdges){const e=new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry,32),new THREE.LineBasicMaterial({color:'#0B2A5B',transparent:true,opacity:.28}));e.userData.edge=true;m.add(e)}}});
    o.traverse(m=>{if(m.isMesh&&!m.userData.edge&&!m.userData.overlay&&!m.userData.xray){const x=new THREE.Mesh(m.geometry,new THREE.MeshBasicMaterial({color:'#1C55B0',transparent:true,opacity:.5,depthTest:false,depthWrite:false}));x.renderOrder=10;x.visible=false;x.userData.overlay=true;m.add(x);m.userData.xray=x}});
    o.userData.home=o.position.clone();meshes[name]=p;root.add(o)}
  /* exploded-view guide lines: a faint dashed line from each part's original center to where it has moved */
  const guideMat=new THREE.LineDashedMaterial({color:'#6F8FAF',dashSize:1.6,gapSize:1.4,transparent:true,opacity:0});
  for(const [name,p] of Object.entries(meshes)){if(!p.explode||p.fade||Math.hypot(...p.explode)<4)continue;
    const c=new THREE.Box3().setFromObject(p.obj).getCenter(new THREE.Vector3());p.homeCenter=c.clone();
    const g=new THREE.BufferGeometry().setFromPoints([c,c.clone()]);p.guide=new THREE.Line(g,guideMat);p.guide.renderOrder=-1;scene.add(p.guide)}
  const comp=id=>device.components.find(c=>c.id===id);
  const compOf=part=>device.components.find(c=>c.meshes.includes(part));

  const controls=new OrbitControls(camera,cv);controls.enableDamping=true;controls.dampingFactor=.12;
  controls.minDistance=device.zoom?.[0]??40;controls.maxDistance=device.zoom?.[1]??320;controls.screenSpacePanning=true;

  const st={explode:0,ghost:0,sel:null,iso:false};let raf=0,anim=null;
  function apply(){
    for(const [name,p] of Object.entries(meshes)){const o=p.obj,[a,b]=p.phase==='outer'?[0,.6]:[.3,1],k=smooth(a,b,st.explode);
      const off=new THREE.Vector3(...(p.explode||[0,0,0])).multiplyScalar(k);o.position.copy(o.userData.home).add(off);
      if(p.guide){const a=p.guide.geometry.attributes.position;a.setXYZ(1,p.homeCenter.x+off.x,p.homeCenter.y+off.y,p.homeCenter.z+off.z);a.needsUpdate=true;p.guide.computeLineDistances();p.guide.visible=k>.02&&!st.iso}
      const gAmt=p.ghost===true?.88:(p.ghost||0), fadeOut=p.fade?1-smooth(0,.35,st.explode):1, ghost=1-gAmt*st.ghost;
      const selPart=st.sel&&comp(st.sel).meshes.includes(name), dim=st.iso&&st.sel&&!selPart?0:1;
      o.traverse(m=>{if(m.isMesh&&!m.userData.overlay){const b=m.userData.base,op=b.opacity*fadeOut*ghost*dim;m.material.opacity=op;const tr=b.transparent||op<.999;if(m.material.transparent!==tr){m.material.transparent=tr;m.material.needsUpdate=true}m.material.depthWrite=op>.5&&!m.material.userData.through;m.castShadow=op>.5&&!m.material.userData.through;
          if(m.material.emissive){if(!m.userData.base.em){m.userData.base.em=m.material.emissive.clone();m.userData.base.ei=m.material.emissiveIntensity}
          const glow=selPart&&!st.iso;m.material.emissive.copy(glow?HL:m.userData.base.em);m.material.emissiveIntensity=glow?.45:m.userData.base.ei}m.visible=op>.01}
        if(m.userData.edge){m.material.opacity=.28*Math.min(1,fadeOut*(p.ghost?1:1)*dim*(p.ghost?1-.3*st.ghost:1));m.material.color.set(selPart?'#1C55B0':'#0B2A5B')}
        /* see-through highlight: the selected part shows in cobalt even behind other parts */
        if(m.userData.xray)m.userData.xray.visible=!!selPart&&!st.iso&&fadeOut>.3})}
    guideMat.opacity=.75*smooth(.05,.4,st.explode);floor.position.y=floorA+(floorB-floorA)*smooth(0,1,st.explode);
    tag()}
  /* the name tag that follows the selected part */
  function tag(){if(!ui.tag)return;const hide=()=>{ui.tag.hidden=true;if(ui.ring)ui.ring.hidden=true};if(!st.sel)return hide();
    const box=new THREE.Box3();comp(st.sel).meshes.forEach(n=>{if(meshes[n].obj.visible!==false)box.expandByObject(meshes[n].obj)});if(box.isEmpty())return hide();
    /* project the 8 corners of the part's box to find where it is on screen */
    let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,behind=false;
    for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){const v=new THREE.Vector3(x,y,z).project(camera);if(v.z>1)behind=true;
      const sx=(v.x+1)/2*W(),sy=(1-v.y)/2*H();x0=Math.min(x0,sx);x1=Math.max(x1,sx);y0=Math.min(y0,sy);y1=Math.max(y1,sy)}
    if(behind)return hide();const cx=(x0+x1)/2,cy=(y0+y1)/2,r=Math.max(16,Math.min(60,Math.max(x1-x0,y1-y0)/2+8));
    ui.tag.hidden=false;ui.tag.style.left=cx+'px';ui.tag.style.top=(cy-r)+'px';
    if(ui.ring){ui.ring.hidden=false;ui.ring.style.left=cx+'px';ui.ring.style.top=cy+'px';ui.ring.style.width=ui.ring.style.height=2*r+'px'}}
  function frame(now){raf=0;let more=controls.update();
    if(anim){const k=Math.min(1,(now-anim.t0)/anim.dur),e=ease(k);anim.step(e);if(k<1)more=true;else anim=null}
    apply();renderer.render(scene,camera);if(more)draw()}
  function draw(){if(!raf)raf=requestAnimationFrame(frame)}
  const reduce=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
  /* animate to a camera position, explode amount and ghosting together */
  function go(to,dur=700){const from={pos:camera.position.clone(),tgt:controls.target.clone(),explode:st.explode,ghost:st.ghost};
    const pos=to.pos?new THREE.Vector3(...to.pos):from.pos, tgt=to.tgt?new THREE.Vector3(...to.tgt):from.tgt, ex=to.explode??from.explode, gh=to.ghost??from.ghost;
    const step=e=>{camera.position.lerpVectors(from.pos,pos,e);controls.target.lerpVectors(from.tgt,tgt,e);st.explode=from.explode+(ex-from.explode)*e;st.ghost=from.ghost+(gh-from.ghost)*e;ui.onExplode&&ui.onExplode(st.explode)};
    if(reduce()){step(1);anim=null;draw();return}anim={t0:performance.now(),dur,step};draw()}
  function fitTo(box,dur){const c=box.getCenter(new THREE.Vector3()),s=box.getSize(new THREE.Vector3()).length();
    const dir=camera.position.clone().sub(controls.target).normalize();const dist=Math.max(controls.minDistance,s/(2*Math.tan(camera.fov*Math.PI/360))*1.25);
    go({pos:c.clone().add(dir.multiplyScalar(dist)).toArray(),tgt:c.toArray()},dur)}

  /* selection by click or tap: ignore drags */
  const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();let down=null;
  cv.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});
  cv.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return;down=null;
    const r=cv.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ndc,camera);
    const hit=ray.intersectObjects(root.children,true).find(h=>h.object.isMesh&&!h.object.userData.overlay&&!h.object.material.userData.through&&h.object.visible&&h.object.material.opacity>.3);
    const c=hit&&compOf(hit.object.userData.part);select(c?c.id:null,'model')});
  cv.addEventListener('pointermove',e=>{if(e.buttons)return;const r=cv.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(ndc,camera);
    const hit=ray.intersectObjects(root.children,true).find(h=>h.object.isMesh&&!h.object.userData.overlay&&!h.object.material.userData.through&&h.object.visible&&h.object.material.opacity>.3);cv.style.cursor=hit?'pointer':'grab'});
  /* keyboard */
  const sph=new THREE.Spherical();
  function orbit(dt,dp){const off=camera.position.clone().sub(controls.target);sph.setFromVector3(off);sph.theta+=dt;sph.phi=Math.min(Math.PI-.05,Math.max(.05,sph.phi+dp));off.setFromSpherical(sph);camera.position.copy(controls.target).add(off);draw()}
  function zoom(f){const off=camera.position.clone().sub(controls.target);const d=Math.min(controls.maxDistance,Math.max(controls.minDistance,off.length()*f));camera.position.copy(controls.target).add(off.setLength(d));draw()}
  cv.addEventListener('keydown',e=>{const m={ArrowLeft:()=>orbit(-.15,0),ArrowRight:()=>orbit(.15,0),ArrowUp:()=>orbit(0,-.12),ArrowDown:()=>orbit(0,.12),'+':()=>zoom(.85),'=':()=>zoom(.85),'-':()=>zoom(1.18),Escape:()=>select(null)}[e.key];if(m){e.preventDefault();m()}});

  function select(id,from){st.sel=id;if(!id)st.iso=false;ui.onSelect&&ui.onSelect(id,from,st.iso);draw()}
  function isolate(on){if(!st.sel)return;st.iso=on;if(on){const box=new THREE.Box3();comp(st.sel).meshes.forEach(n=>box.expandByObject(meshes[n].obj,true));const c=box.getCenter(new THREE.Vector3());box.union(new THREE.Box3().setFromCenterAndSize(c,new THREE.Vector3(8,8,8)));fitTo(box)}else view(ui.currentView?.()||'exterior');ui.onSelect&&ui.onSelect(st.sel,'iso',st.iso);draw()}
  function setExplodeFromUser(x){if(st.iso){st.iso=false;ui.onSelect&&ui.onSelect(st.sel,'view',false)}st.explode=x;draw()}
  /* presets are designed for a wide viewport; on a narrow one, step back so the sides are not cut off */
  const fitPos=v=>{const k=Math.max(1,1.05/(W()/H()));const t=new THREE.Vector3(...v.tgt);return new THREE.Vector3(...v.pos).sub(t).multiplyScalar(k).add(t).toArray()};
  function view(name){const v=device.views[name];if(st.iso){st.iso=false;ui.onSelect&&ui.onSelect(st.sel,'view',false)}go({pos:fitPos(v),tgt:v.tgt,explode:v.explode,ghost:v.ghost})}
  function setExplode(x){st.explode=x;draw()}
  function reset(){st.sel=null;st.iso=false;ui.onSelect&&ui.onSelect(null,'reset',false);view('exterior')}
  const ro=new ResizeObserver(()=>{renderer.setSize(W(),H());camera.aspect=W()/H();camera.updateProjectionMatrix();draw()});ro.observe(el);
  controls.addEventListener('change',draw);
  const v0=device.views.exterior;camera.position.set(...fitPos(v0));controls.target.set(...v0.tgt);st.ghost=v0.ghost||0;
  draw();
  return {select,isolate,view,setExplode:setExplodeFromUser,reset,get state(){return st}};
}
