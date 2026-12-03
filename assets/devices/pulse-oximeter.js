/* Device file: a representative fingertip pulse oximeter for the Inside MedTech device explorer.
   An educational model, not a copy of any commercial product. Sizes are in millimeters and roughly match
   a typical fingertip unit (about 60 x 34 x 40 mm with a domed top).

   The molded parts (case halves, finger pads, battery cover) come from tools/oximeter-case/build.mjs,
   saved in pulse-oximeter-case.js. Everything else is built here from simple shapes.

   Axes: x runs along the finger (the finger enters from -x), y is up, z is across. The hinge is at +x.
   Top half: display, main circuit board, LED board. Bottom half: photodetector board, two AAA batteries.

   Each part has:
     explode: how far it moves (mm) in the fully exploded view
     phase:   'outer' parts (case, hinge, button) move first, inner parts follow
     ghost:   how see-through it becomes in the internal view (true = mostly)
     fade:    hidden in the exploded view (cables and wires that bend between the halves) */
import {CASE} from './pulse-oximeter-case.js';

const FY=-.5; /* height of the finger's center line */

export const device = {
  id:'pulse-oximeter',
  title:'Fingertip pulse oximeter',
  alt:'Interactive 3D model of a representative fingertip pulse oximeter clipped on a finger. Use the parts list to explore each component.',
  zoom:[30,480],
  floor:[-30,-100],
  views:{
    exterior:{pos:[-70,58,122],tgt:[-4,0,0],explode:0,ghost:0},
    internal:{pos:[78,66,120],tgt:[0,0,0],explode:0,ghost:1},
    exploded:{pos:[215,95,268],tgt:[0,-2,0],explode:1,ghost:0}
  },

  build(THREE,k){
    const M={
      shell:k.plastic('#E6ECF4',{side:THREE.DoubleSide}), shellB:k.plastic('#D3DCE8',{side:THREE.DoubleSide}), pad:k.mat('#C4CEDB',{roughness:.9}), glass:k.glass(),
      solder:k.mat('#1C3F66',{roughness:.38}), chip:k.mat('#1E232A',{roughness:.32}), pin:k.mat('#C9CED6',{metalness:.9,roughness:.25}),
      gold:k.mat('#D6B25E',{metalness:.9,roughness:.3}), cap:k.mat('#B59E7C',{roughness:.55}), res:k.mat('#20242A',{roughness:.5}),
      steel:k.mat('#B7C0CB',{metalness:.85,roughness:.28}), conn:k.mat('#EDE6D6',{roughness:.6}), ceramic:k.mat('#F2EFE9',{roughness:.6}),
      red:k.mat('#E0402C',{emissive:'#B0200F',emissiveIntensity:.6,roughness:.3}), ir:k.mat('#3B3F48',{emissive:'#2A1E1E',emissiveIntensity:.3,roughness:.3}),
      die:k.mat('#2C4F7C',{metalness:.3,roughness:.2}), frame:k.mat('#151A21',{roughness:.4}), btn:k.plastic('#1C55B0'), rubber:k.mat('#2A2F36',{roughness:.9}),
      skin:k.mat('#E7C2AC',{roughness:.78}), nail:k.mat('#F0D6CC',{roughness:.35}), wireR:k.mat('#C8372A',{roughness:.5}), wireK:k.mat('#1E232A',{roughness:.5})
    };
    const T=THREE, at=(o,x,y,z)=>{o.position.set(x,y,z);return o}, grp=(...o)=>{const g=new T.Group();o.forEach(c=>g.add(c));return g};
    const box=(w,h,d,m,x,y,z)=>at(k.box(w,h,d,m),x,y,z), rb=(w,h,d,r,m,x,y,z)=>at(k.rbox(w,h,d,r,m),x,y,z);
    const cyl=(r,h,m,x,y,z,axis)=>{const c=k.cyl(r,h,m,32);if(axis==='x')c.rotation.z=Math.PI/2;if(axis==='z')c.rotation.x=Math.PI/2;return at(c,x,y,z)};

    /* a chip with pins on four sides (QFN-style pads) and a pin-1 dot */
    function chip(w,d,h,x,z,per){const top=8.6,g=grp(box(w,h,d,M.chip,0,h/2,0),at(k.cyl(.28,.02,M.steel,16),-w/2+.8,h+.01,-d/2+.8));
      for(let i=0;i<per;i++){const t=-w/2+(i+.5)*w/per;g.add(box(.28,.18,.55,M.pin,t,.09,-d/2-.12),box(.28,.18,.55,M.pin,t,.09,d/2+.12));
        const u=-d/2+(i+.5)*d/per;g.add(box(.55,.18,.28,M.pin,-w/2-.12,.09,u),box(.55,.18,.28,M.pin,w/2+.12,.09,u))}
      return at(g,x,top,z)}
    const smd=(x,z,rot,m)=>{const b=box(1.0,.45,.5,m,x,8.6+.225,z);b.rotation.y=rot?Math.PI/2:0;b.add(box(.22,.47,.52,M.steel,-.42,0,0),box(.22,.47,.52,M.steel,.42,0,0));return b};

    /* ---- molded parts from the build script ---- */
    const shellTop=k.packed(CASE.shellTop,M.shell), shellBottom=k.packed(CASE.shellBottom,M.shellB);
    const padTop=k.packed(CASE.padTop,M.pad), padBottom=k.packed(CASE.padBottom,M.pad), cover=k.packed(CASE.batteryCover,M.shellB);
    const lens=box(24.6,.8,13.6,M.glass,1,17,0);   /* clear window over the display */

    /* ---- display: module, screen with example readings, ribbon to the board ---- */
    const scr=k.canvasTex(512,256,(c,w,h)=>{c.fillStyle='#07111D';c.fillRect(0,0,w,h);c.fillStyle='#EAF1F8';c.font='600 118px "IBM Plex Mono",monospace';c.fillText('98',36,150);c.fillText('72',282,150);
      c.font='500 28px "IBM Plex Mono",monospace';c.fillStyle='#8FA9C6';c.fillText('%SpO₂',38,204);c.fillText('PR bpm',284,204);
      c.strokeStyle='#4F8FE0';c.lineWidth=5;c.beginPath();for(let i=0;i<=120;i++){const t=i/120,ph=(t*2.2)%1,yv=ph<.15?Math.sin(ph/.15*Math.PI/2):ph<.5?1-(ph-.15)*2.2:Math.max(0,.23-(ph-.5)*.5);c.lineTo(36+t*440,246-yv*26)}c.stroke();
      c.fillStyle='#4F8FE0';for(let i=0;i<6;i++)c.fillRect(470,170-i*22,24,15)});
    const screen=new T.Mesh(new T.PlaneGeometry(23.6,11.8),new T.MeshBasicMaterial({map:scr,toneMapped:false}));screen.rotation.x=-Math.PI/2;screen.position.y=.81;screen.userData.noEdges=true;
    const display=grp(box(27,1.6,15.6,M.frame,0,0,0),screen);
    const dispFPC=k.ribbon([[14.4,13.5,0],[16.2,13.1,0],[17.2,11.4,0],[16.4,9.7,0]],8,k.mat('#C98A35',{side:T.DoubleSide}));

    /* ---- main circuit board with a drawn top layer (copper tracks, pads, labels) ---- */
    const pcbTex=k.canvasTex(1040,580,(c,w,h)=>{c.fillStyle='#1C3F66';c.fillRect(0,0,w,h);const X=x=>(x+26)/52*w,Z=z=>(z+14.5)/29*h;
      c.strokeStyle='#2C5788';c.lineWidth=5;c.lineCap='round';
      const tr=[[[-6,-6],[2,-6],[2,0],[10,0],[10,5]],[[10,5],[16,5],[16,0]],[[-6,-6],[-14,-6],[-14,6],[-20,6]],[[10,5],[4,9]],[[17,-8],[17,-3],[10,-3],[10,2]],[[17,-8],[22,-8],[22,8]],[[-6,-6],[-6,-12],[8,-12],[8,-4]],[[3,0],[3,-3]],[[16,0],[21.5,0]]];
      tr.forEach(p=>{c.beginPath();p.forEach(([x,z],i)=>i?c.lineTo(X(x),Z(z)):c.moveTo(X(x),Z(z)));c.stroke()});
      c.fillStyle='#D6B25E';[[-22,-11],[-20,-11],[-18,-11],[-22,10],[-20,10],[22.5,11],[22.5,-11]].forEach(([x,z])=>{c.beginPath();c.arc(X(x),Z(z),8,0,7);c.fill()});
      c.fillStyle='#E9EEF4';c.font='500 20px "IBM Plex Mono",monospace';[['U1',8,10.5],['U2',-10,-1.5],['U3',14.5,-10.5],['Y1',1.2,11.8],['J1',13.2,-5],['SW1',19,4.5],['TP',-21,-8.5]].forEach(([t,x,z])=>c.fillText(t,X(x),Z(z)))});
    const pcbBoard=rb(52,1,29,.6,k.mat('#ffffff',{map:pcbTex,roughness:.4}),0,8.1,0);
    const holes=grp(...[[-23.5,-12],[23.5,-12],[-23.5,12],[23.5,12]].map(([x,z])=>cyl(1.1,1.06,M.gold,x,8.1,z)));
    const passives=grp(...[[-1,-9,0,M.cap],[1,-9,0,M.cap],[3,-9,0,M.res],[-12,-3,1,M.cap],[-12,-1,1,M.cap],[-1.5,-2.5,1,M.res],[-1.5,-.5,1,M.cap],[5,2,0,M.cap],[5,4,0,M.res],
      [14.5,9,1,M.cap],[16.5,9,1,M.cap],[6,-6,0,M.res],[6,-4.4,0,M.cap],[-18,3,1,M.cap],[-16,3,1,M.res],[-18,8,0,M.cap],[-13,10,0,M.res],[-11,10,0,M.cap],[-3,11,1,M.cap],[18,-3,0,M.cap],[-8,4,0,M.res],[-8,5.6,0,M.cap]].map(([x,z,r,m])=>smd(x,z,r,m)));
    const xtal=grp(box(3.2,.8,2.5,M.steel,0,.4,0));xtal.position.set(1.5,8.6,10);
    const dispConn=box(2.2,1.2,9.4,M.conn,16,9.2,0);
    const flexConn=box(2.2,1.1,6.4,M.conn,21.6,7.05,0);
    const sw=grp(box(4.6,1.4,4.6,M.steel,0,.7,0),cyl(1.1,.9,M.rubber,0,1.85,0));sw.position.set(21.5,8.6,0);

    /* ---- power circuitry: regulator chip (SOT-23 style with legs), inductor and capacitors ---- */
    const reg=grp(box(2.9,1,1.6,M.chip,0,.65,0));[-0.95,0,.95].forEach(x=>reg.add(box(.38,.25,.9,M.pin,x,.18,-1.05)));[-0.95,.95].forEach(x=>reg.add(box(.38,.25,.9,M.pin,x,.18,1.05)));reg.position.set(16.5,8.6,-8.5);
    const inductor=rb(3.2,1.6,3.2,.35,k.mat('#3A3F47',{roughness:.6}),20.8,9.4,-8.5);
    const regCaps=grp(smd(16.5,-11.6,0,M.cap),smd(20.8,-11.6,0,M.cap),smd(13.6,-8.5,1,M.cap));

    /* ---- LED board under the main board: package with a red and an infrared emitter under a clear lens ---- */
    const ledBoard=grp(rb(7,.8,5,.25,M.solder,3,7.0,0),cyl(.25,.4,M.steel,.6,7.5,1.8),cyl(.25,.4,M.steel,5.4,7.5,-1.8));
    const ledBody=box(3.2,.55,1.7,M.ceramic,3,6.33,0);
    const ledLens=at(new T.Mesh(new T.SphereGeometry(1,24,12,0,Math.PI*2,Math.PI/2,Math.PI/2),M.glass),3,6.06,0);ledLens.scale.set(1.45,.55,.8);
    const ledRed=box(.62,.16,.62,M.red,2.35,5.98,0), ledIR=box(.62,.16,.62,M.ir,3.65,5.98,0);

    /* ---- photodetector board: clear epoxy package with a large light-sensitive die ---- */
    const pdBoard=rb(7,.8,4.4,.25,M.solder,3,-7.9,0);
    const pdPkg=box(3.5,.95,3.5,M.glass,3,-7.02,0), pdDie=box(2.5,.14,2.5,M.die,3,-7.3,0);
    const flexTex=k.canvasTex(512,64,(c,w,h)=>{c.fillStyle='#C98A35';c.fillRect(0,0,w,h);c.strokeStyle='#E8B060';c.lineWidth=3;for(let i=0;i<4;i++){c.beginPath();c.moveTo(0,10+i*14);c.lineTo(w,10+i*14);c.stroke()}});
    const flex=k.ribbon([[6.4,-7.95,0],[13,-8.3,0],[20,-8.4,0],[23.4,-6.8,0],[23.7,0,0],[23.5,5.6,0],[22.4,6.5,0]],4,k.mat('#ffffff',{map:flexTex,side:T.DoubleSide,roughness:.45}));

    /* ---- batteries: two AAA cells in series (one faces each way), contacts and wires to the board ---- */
    /* cylinder texture: across = around the cell, down = along its length */
    const label=k.canvasTex(256,512,(c,w,h)=>{c.fillStyle='#6F8FAF';c.fillRect(0,0,w,h);c.fillStyle='#0B2A5B';c.fillRect(0,0,w,70);c.fillStyle='#EAF1F8';
      c.save();c.translate(150,300);c.rotate(Math.PI/2);c.font='600 44px "IBM Plex Sans",sans-serif';c.fillText('AAA',-60,0);c.font='500 26px "IBM Plex Mono",monospace';c.fillText('1.5 V',-40,40);c.restore()});
    const cell=(z,plusAt)=>{const body=cyl(5.25,44.5,k.mat('#ffffff',{map:label,roughness:.38}),0,0,0,'x');
      const g=grp(body,cyl(1.9,1.0,M.steel,plusAt*22.75,0,0,'x'),cyl(4.6,.3,M.steel,-plusAt*22.4,0,0,'x'));g.position.set(-1,-13.8,z);return g};
    const coilX=(x0,x1,z)=>{const c=k.coil(2.6,Math.abs(x1-x0),4,.3,M.steel);c.rotation.y=Math.PI/2;return at(c,(x0+x1)/2,-13.8,z)};
    const contacts=grp(box(.4,8,8,M.steel,22.6,-13.8,6.4),coilX(21.3,23.2,-6.4),coilX(-25.4,-23.3,6.4),box(.4,8,8,M.steel,-24.7,-13.8,-6.4),box(.4,2.4,15,M.steel,-25.9,-13.8,0));
    const wires=grp(k.wire([[22.8,-12,6.4],[24.6,-10,8],[24.8,-3,8.2],[24.6,4,8.2],[23,7.4,8]],.45,M.wireR),k.wire([[23.2,-12,-6.4],[24.6,-10,-8],[24.8,-3,-8.2],[24.6,4,-8.2],[23,7.4,-8]],.45,M.wireK));

    /* ---- hinge: steel pin through the knuckles, and two torsion springs with legs pressing each half ---- */
    const pin=grp(cyl(1,33,M.steel,0,0,0,'z'),cyl(1.45,.6,M.steel,0,0,16.6,'z'),cyl(1.45,.6,M.steel,0,0,-16.6,'z'));pin.position.set(28.5,FY,0);
    const spring=z=>{const c=k.coil(2.1,4,5,.33,M.steel);return grp(at(c,0,0,0),k.wire([[0,2,z>0?-2:2],[-2.5,3.3,z>0?-2:2],[-5,3.7,z>0?-2:2]],.33,M.steel),k.wire([[0,-2,z>0?2:-2],[-2.5,-3.3,z>0?2:-2],[-5,-3.8,z>0?2:-2]],.33,M.steel))};
    const springs=grp(at(spring(1),28.5,FY,7.4),at(spring(-1),28.5,FY,-7.4));

    /* ---- control button: cap, stem down to the switch on the board ---- */
    const capGeo=new T.SphereGeometry(3.1,32,12,0,Math.PI*2,0,Math.PI/2);capGeo.scale(1,.32,1);
    const button=grp(cyl(3.1,1.4,M.btn,0,0,0),at(new T.Mesh(capGeo,M.btn),0,.7,0),cyl(.9,6.6,M.rubber,0,-4,0));button.position.set(21.5,18.1,0);

    /* ---- the fingertip, with a nail ---- */
    const fg=new T.CapsuleGeometry(7.2,60-14.4,12,40);fg.rotateZ(Math.PI/2);fg.scale(1,5.6/7.2,1);
    const nailG=new T.SphereGeometry(1,32,12,0,Math.PI*2,0,Math.PI/2.6);nailG.scale(5,.9,4.4);
    const finger=grp(at(new T.Mesh(fg,M.skin),-18,FY,0),at(new T.Mesh(nailG,M.nail),5,FY+4.35,0));

    return {
      shellTop:{obj:grp(shellTop,lens),explode:[0,58,0],phase:'outer',ghost:true,edges:false},
      shellBottom:{obj:shellBottom,explode:[0,-56,0],phase:'outer',ghost:true,edges:false},
      batteryCover:{obj:cover,explode:[0,-66,0],phase:'outer',ghost:true,edges:false},
      button:{obj:button,explode:[0,68,0],phase:'outer'},
      padTop:{obj:padTop,explode:[0,10,0],ghost:.7,edges:false},
      padBottom:{obj:padBottom,explode:[0,-10,0],ghost:.7,edges:false},
      hingePin:{obj:pin,explode:[24,0,0],phase:'outer'},
      springs:{obj:springs,explode:[24,0,0],phase:'outer'},
      display:{obj:at(display,1,14.2,0),explode:[0,40,0]},
      dispFPC:{obj:dispFPC,fade:true,edges:false},
      pcb:{obj:grp(pcbBoard,holes,passives,xtal,dispConn,flexConn,sw),explode:[0,26,0]},
      afe:{obj:chip(5,5,.85,-6,-6,6),explode:[0,26,0]},
      mcu:{obj:chip(7,7,.85,10,5,8),explode:[0,26,0]},
      regulator:{obj:grp(reg,inductor,regCaps),explode:[0,26,0]},
      ledBoard:{obj:grp(ledBoard,ledBody,ledLens),explode:[0,16,0]},
      ledRed:{obj:ledRed,explode:[0,16,0],edges:false},
      ledIR:{obj:ledIR,explode:[0,16,0],edges:false},
      pdBoard:{obj:grp(pdBoard,pdPkg),explode:[0,-18,0]},
      photodiode:{obj:pdDie,explode:[0,-18,0],edges:false},
      flex:{obj:flex,fade:true,edges:false},
      batteries:{obj:grp(cell(6.4,1),cell(-6.4,-1)),explode:[0,-34,0]},
      contacts:{obj:contacts,explode:[0,-34,0]},
      wires:{obj:wires,fade:true,edges:false},
      finger:{obj:finger,explode:[-6,0,0],edges:false,ghost:.55}
    };
  },

  /* Components students can select. "meshes" lists the model parts that belong to each one.
     Stage 3 adds the full explanations; this is the identity layer (name, category, location, one line). */
  components:[
    {id:'shell',name:'Outer casing',cat:'Mechanical',loc:'Outside: the top and bottom halves, with the display window and battery cover',meshes:['shellTop','shellBottom','batteryCover'],sum:'Two molded plastic halves that hold every part in place, protect the electronics, and block room light. The bottom half has a removable battery cover.'},
    {id:'chamber',name:'Finger chamber pads',cat:'Mechanical',loc:'Lining the finger channel, above and below the finger',meshes:['padTop','padBottom'],sum:'Soft pads shaped to the finger that hold it steady between the light source and the detector, with a small window for the light in each.'},
    {id:'hinge',name:'Hinge',cat:'Mechanical',loc:'Back end: a steel pin through knuckles on both halves',meshes:['hingePin'],sum:'A pin joint at the back that lets the two halves open to take a finger.'},
    {id:'spring',name:'Springs',cat:'Mechanical',loc:'Wound around the hinge pin',meshes:['springs'],sum:'Two torsion springs whose legs press the halves closed on the finger.'},
    {id:'button',name:'Control button',cat:'User interface',loc:'Top face, with a switch on the main board below it',meshes:['button'],sum:'A push button. Its stem presses a small switch on the main board that turns the device on.'},
    {id:'display',name:'Display',cat:'User interface',loc:'Top half, under the clear window',meshes:['display','dispFPC'],sum:'A small screen that shows the oxygen saturation estimate, the pulse rate, and a pulse wave. A ribbon cable connects it to the main board.'},
    {id:'optics',name:'Optical sensor assembly',cat:'Optical',loc:'Facing each other across the finger',meshes:['ledBoard','pdBoard'],sum:'A small LED board above the finger and a detector board below it, lined up so light passes straight through the fingertip.'},
    {id:'ledRed',name:'Red LED',cat:'Optical',loc:'LED package, above the finger',meshes:['ledRed'],sum:'A light-emitting diode chip that shines red light, near 660 nm, into the finger.'},
    {id:'ledIR',name:'Infrared LED',cat:'Optical',loc:'LED package, above the finger',meshes:['ledIR'],sum:'A light-emitting diode chip that shines infrared light, near 940 nm, which the eye cannot see.'},
    {id:'photodiode',name:'Photodetector',cat:'Optical',loc:'Detector board, below the finger',meshes:['photodiode'],sum:'A photodiode chip in a clear package that turns the light coming through the finger into a small electric current.'},
    {id:'flex',name:'Flexible cable',cat:'Electronics',loc:'From the detector board, across the hinge, to the main board',meshes:['flex'],sum:'A thin, bendable strip with copper tracks that carries the detector signal from the bottom half to the top half.'},
    {id:'pcb',name:'Printed circuit board',cat:'Electronics',loc:'Top half, under the display',meshes:['pcb'],sum:'The main board. Copper tracks connect the chips, small resistors and capacitors, a timing crystal, the connectors, and the button switch.'},
    {id:'afe',name:'Analog front end chip',cat:'Electronics',loc:'Main board',meshes:['afe'],sum:'Drives the LEDs, amplifies the detector signal, and converts it to numbers. In some designs these jobs use separate chips.'},
    {id:'mcu',name:'Microcontroller',cat:'Electronics',loc:'Main board',meshes:['mcu'],sum:'A small computer on a chip that runs the device software: timing, signal processing, the SpO₂ estimate, and the display.'},
    {id:'regulator',name:'Power circuitry',cat:'Power',loc:'Main board, near the back',meshes:['regulator'],sum:'A regulator chip with an inductor and capacitors that turns the changing battery voltage into a steady supply for the electronics.'},
    {id:'batteries',name:'Batteries',cat:'Power',loc:'Bottom half, under the battery cover',meshes:['batteries'],sum:'Two AAA cells in series that store the energy the device runs on.'},
    {id:'contacts',name:'Battery contacts and wires',cat:'Power',loc:'Both ends of the battery compartment, with wires up to the main board',meshes:['contacts','wires'],sum:'Spring and plate contacts that connect the two cells in series, and two wires that carry their power across the hinge to the main board.'},
    {id:'finger',name:'Fingertip',cat:'The body',loc:'In the chamber, between the LEDs and the detector',meshes:['finger'],sum:'Skin, tissue, bone and blood. The light passing through it carries the information the device measures.'}
  ]
};
