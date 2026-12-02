/* Device file: a representative fingertip pulse oximeter for the Inside MedTech device explorer.
   This is an educational model built from simple shapes, not a copy of any commercial product.
   Sizes are in millimeters and roughly match a typical fingertip unit (about 58 x 32 x 35 mm).

   Axes: x runs along the finger (the finger enters from -x), y is up, z is across the device.
   The hinge is at the back (+x). The top half holds the display, the main circuit board and the LEDs;
   the bottom half holds the photodiode and two AAA batteries.

   Each part has:
     explode: how far it moves (mm) in the fully exploded view
     phase:   'outer' parts (case, hinge) move first, 'inner' parts follow
     ghost:   true for the case, which turns see-through in the internal view
     fade:    true for parts hidden in the exploded view (the flexible cable bends between halves) */
export const device = {
  id:'pulse-oximeter',
  title:'Fingertip pulse oximeter',
  alt:'Interactive 3D model of a representative fingertip pulse oximeter clipped on a finger. Use the parts list to explore each component.',
  zoom:[35,340],
  views:{
    exterior:{pos:[95,62,118],tgt:[0,0,0],explode:0,ghost:0},
    internal:{pos:[70,58,128],tgt:[0,2,0],explode:0,ghost:1},
    exploded:{pos:[175,70,215],tgt:[0,4,0],explode:1,ghost:0}
  },

  build(THREE,k){
    const M={
      shell:k.mat('#EEF2F7',{roughness:.5}), pad:k.mat('#C9D3E0',{roughness:.95}),
      pcb:k.mat('#1C3F66',{roughness:.45}), chip:k.mat('#22272E',{roughness:.35}), cap:k.mat('#B9A585',{roughness:.6}),
      frame:k.mat('#22272E'), metal:k.mat('#A8B3C0',{metalness:.7,roughness:.3}), ceramic:k.mat('#F1EEE8',{roughness:.7}),
      red:k.mat('#D23A2A',{emissive:'#8A1A10',emissiveIntensity:.25,roughness:.25}), ir:k.mat('#3E444E',{roughness:.2}),
      pdArea:k.mat('#4A6A8F',{roughness:.15,metalness:.2}), flex:k.mat('#C98A35',{side:THREE.DoubleSide,roughness:.5}),
      batt:k.mat('#6F8FAF',{roughness:.4}), band:k.mat('#0B2A5B'), skin:k.mat('#E6C3AE',{roughness:.85}), btn:k.mat('#0B2A5B',{roughness:.4})
    };
    const at=(o,x,y,z)=>{o.position.set(x,y,z);return o};
    const grp=(...objs)=>{const g=new THREE.Group();objs.forEach(o=>g.add(o));return g};

    /* display: a texture with example readings */
    const cvs=document.createElement('canvas');cvs.width=512;cvs.height=256;const c=cvs.getContext('2d');
    c.fillStyle='#0A1626';c.fillRect(0,0,512,256);c.fillStyle='#E7EEF7';c.font='600 118px "IBM Plex Mono", monospace';c.fillText('98',40,160);c.fillText('72',290,160);
    c.font='500 30px "IBM Plex Mono", monospace';c.fillStyle='#9FB4CC';c.fillText('%SpO₂',40,212);c.fillText('PR bpm',290,212);
    c.fillStyle='#4F8FE0';for(let i=0;i<7;i++)c.fillRect(470,190-i*22,22,14);
    const tex=new THREE.CanvasTexture(cvs);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
    const screen=new THREE.Mesh(new THREE.PlaneGeometry(24,12),new THREE.MeshBasicMaterial({map:tex}));screen.rotation.x=-Math.PI/2;screen.position.y=.76;
    const display=grp(k.box(28,1.5,15,M.frame),screen);

    /* finger: a stretched capsule along x, tip inside the device */
    const fingerGeo=new THREE.CapsuleGeometry(6.6,58,8,24);fingerGeo.rotateZ(Math.PI/2);
    const finger=new THREE.Mesh(fingerGeo,M.skin);finger.scale.set(1,.86,1.12);

    /* LEDs: a small ceramic package facing down, with a red and an infrared emitter */
    const dome=(m)=>{const g=new THREE.SphereGeometry(.95,18,10,0,Math.PI*2,Math.PI/2,Math.PI/2);return new THREE.Mesh(g,m)};
    /* photodiode: a package facing up with a large light-sensitive area */
    const flexPts=[[5,-5.9,0],[16,-6.4,0],[23.5,-5,0],[25.2,0,0],[23.5,6.4,0],[18,7.2,0]];
    const pin=k.cyl(1.3,29,M.metal);pin.rotation.x=Math.PI/2;
    const spring=k.coil(2.3,6,5,.42,M.metal);
    const batt=z=>grp(at(k.cyl(5.2,40,M.batt),0,0,0),at(k.cyl(5.25,8,M.band),-14,0,0),at(k.cyl(2.2,1.4,M.metal),21,0,0),at(k.cyl(4.8,.8,M.metal),-20.3,0,0));
    const batteries=grp(...[-6.4,6.4].map(z=>{const b=batt();b.children.forEach(m=>m.rotation.z=Math.PI/2);b.position.z=z;return b}));
    const passives=grp(...[[-15,9.1,8],[-13,9.1,8],[-15,9.1,10.5],[0,9.1,-9],[2.4,9.1,-9],[20,9.1,-2],[22,9.1,-2],[-4,9.1,10]].map(([x,y,z],i)=>at(k.box(1.6,.7,.9,i%3?M.cap:M.chip),x,y,z)));

    return {
      shellTop:{obj:at(k.rbox(58,13,32,4.2,M.shell),0,10.5,0),explode:[0,48,0],phase:'outer',ghost:true},
      shellBottom:{obj:at(k.rbox(58,13,32,4.2,M.shell),0,-11.5,0),explode:[0,-40,0],phase:'outer',ghost:true},
      button:{obj:at(k.cyl(3.1,1.6,M.btn),20.5,17.4,-6),explode:[0,56,0],phase:'outer'},
      padTop:{obj:at(k.rbox(34,1.6,20,.7,M.pad),-3,3.5,0),explode:[0,6,0],ghost:.75},
      padBottom:{obj:at(k.rbox(34,1.6,20,.7,M.pad),-3,-4.5,0),explode:[0,-6,0],ghost:.75},
      hinge:{obj:grp(at(pin,27.5,-.5,0),at(k.box(3.4,4.5,4,M.shell),27.5,1.8,12),at(k.box(3.4,4.5,4,M.shell),27.5,1.8,-12),at(k.box(3.4,4.5,5,M.shell),27.5,-2.8,-5.5)),explode:[16,0,0],phase:'outer'},
      spring:{obj:at(spring,27.5,-.5,7),explode:[16,0,0],phase:'outer'},
      display:{obj:at(display,3,16.3,0),explode:[0,30,0]},
      pcb:{obj:grp(at(k.box(50,1.2,28,M.pcb),0,8.2,0),passives),explode:[0,17,0]},
      afe:{obj:at(k.box(5,1,5,M.chip),-8,9.3,-6),explode:[0,17,0]},
      mcu:{obj:at(k.box(7,1.1,7,M.chip),11,9.35,6),explode:[0,17,0]},
      regulator:{obj:at(k.box(3,1,1.7,M.chip),19,9.3,9.5),explode:[0,17,0]},
      emitterPkg:{obj:grp(at(k.box(5,1.1,3.4,M.ceramic),3,4.9,0),at(k.box(.6,3,.6,M.metal),1.2,6.2,1.2),at(k.box(.6,3,.6,M.metal),4.8,6.2,-1.2)),explode:[0,10,0]},
      ledRed:{obj:at(dome(M.red),2.1,4.35,0),explode:[0,10,0],edges:false},
      ledIR:{obj:at(dome(M.ir),3.9,4.35,0),explode:[0,10,0],edges:false},
      detectorPkg:{obj:at(k.box(5.4,1.1,5.4,M.ceramic),3,-5.9,0),explode:[0,-11,0]},
      photodiode:{obj:at(k.box(3.4,.3,3.4,M.pdArea),3,-5.25,0),explode:[0,-11,0]},
      flex:{obj:k.ribbon(flexPts,4.5,M.flex),fade:true,edges:false},
      batteries:{obj:at(batteries,-1,-12.2,0),explode:[0,-24,0]},
      finger:{obj:at(finger,-24,-.5,0),explode:[-6,0,0],edges:false,ghost:.55}
    };
  },

  /* Components students can select. "meshes" lists the drawing parts that belong to each one.
     Stage 3 adds the full explanations; this is the identity layer (name, category, location, one line). */
  components:[
    {id:'shell',name:'Outer casing',cat:'Mechanical',loc:'Outside: the top and bottom halves',meshes:['shellTop','shellBottom'],sum:'Two plastic halves that hold every part in place, protect the electronics, and block room light.'},
    {id:'chamber',name:'Finger chamber pads',cat:'Mechanical',loc:'Inside the jaws, above and below the finger',meshes:['padTop','padBottom'],sum:'Soft pads that hold the fingertip steady between the light source and the detector.'},
    {id:'hinge',name:'Hinge',cat:'Mechanical',loc:'Back end, joining the two halves',meshes:['hinge'],sum:'A pin joint at the back that lets the two halves open to take a finger.'},
    {id:'spring',name:'Spring',cat:'Mechanical',loc:'On the hinge pin',meshes:['spring'],sum:'A coiled metal spring that presses the two halves closed on the finger.'},
    {id:'button',name:'Control button',cat:'User interface',loc:'Top face',meshes:['button'],sum:'A push button that switches the device on.'},
    {id:'display',name:'Display',cat:'User interface',loc:'Top half, under the window',meshes:['display'],sum:'A small screen that shows the oxygen saturation estimate and the pulse rate.'},
    {id:'optics',name:'Optical sensor assembly',cat:'Optical',loc:'Facing each other across the finger',meshes:['emitterPkg','detectorPkg'],sum:'The emitter package above the finger and the detector package below it, lined up so light passes straight through the fingertip.'},
    {id:'ledRed',name:'Red LED',cat:'Optical',loc:'Emitter package, above the finger',meshes:['ledRed'],sum:'A light-emitting diode that shines red light, near 660 nm, into the finger.'},
    {id:'ledIR',name:'Infrared LED',cat:'Optical',loc:'Emitter package, above the finger',meshes:['ledIR'],sum:'A light-emitting diode that shines infrared light, near 940 nm, which the eye cannot see.'},
    {id:'photodiode',name:'Photodetector',cat:'Optical',loc:'Detector package, below the finger',meshes:['photodiode'],sum:'A photodiode that turns the light coming through the finger into a small electric current.'},
    {id:'flex',name:'Flexible cable',cat:'Electronics',loc:'From the bottom half, around the hinge, to the main board',meshes:['flex'],sum:'A thin, bendable strip of wiring that carries the detector signal from the bottom half to the top half.'},
    {id:'pcb',name:'Printed circuit board',cat:'Electronics',loc:'Top half, under the display',meshes:['pcb'],sum:'The main board. Copper tracks connect the chips and small parts mounted on it.'},
    {id:'afe',name:'Analog front end chip',cat:'Electronics',loc:'Main board',meshes:['afe'],sum:'Drives the LEDs, amplifies the detector signal, and converts it to numbers. In some designs these jobs use separate chips.'},
    {id:'mcu',name:'Microcontroller',cat:'Electronics',loc:'Main board',meshes:['mcu'],sum:'A small computer on a chip that runs the device software: timing, signal processing, the SpO₂ estimate, and the display.'},
    {id:'regulator',name:'Power circuitry',cat:'Power',loc:'Main board',meshes:['regulator'],sum:'A voltage regulator that turns the changing battery voltage into a steady supply for the electronics.'},
    {id:'batteries',name:'Batteries',cat:'Power',loc:'Bottom half',meshes:['batteries'],sum:'Two AAA cells that store the energy the device runs on.'},
    {id:'finger',name:'Fingertip',cat:'The body',loc:'In the chamber, between the LEDs and the detector',meshes:['finger'],sum:'Skin, tissue, bone and blood. The light passing through it carries the information the device measures.'}
  ]
};
