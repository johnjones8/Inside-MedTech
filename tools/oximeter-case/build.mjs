/* Builds the detailed molded and machined parts of the representative pulse oximeter model and saves them,
   compressed, to assets/devices/pulse-oximeter-case.js. The browser only loads the finished shapes.

   Each part is a signed distance field (see sdf.mjs): smooth unions and subtractions give the fillets,
   seams and rounded edges of real molded parts. Run:  node tools/oximeter-case/build.mjs  (see README.md).

   Units: millimeters. Axes: x along the device (the finger opening is at -x), y up, z across.
   The two halves part at y = 0 with a 1.8 mm gap; the hinge pin runs along z at x = 26, y = 0. */
import {writeFileSync} from 'node:fs';
import {MeshoptEncoder} from './vendor/meshopt_encoder.module.js';
import {rrect,rbox,cyl,ellipsoid,slab,len2,S,U,I,D,smin,smax,sD,shell,mesh} from './sdf.mjs';

const PART=.9;                                       // each half stops 0.9 mm from the parting plane
const plan=(x,z)=>rrect(x,z,29,16,8);                // outline seen from above: 58 x 32 mm, 8 mm corners
const Htop=(x,z)=>16.4+.7*(1-(z/16)**2)-3.6*S(-9,-29,x)-2.2*S(21,29.5,x);     // domed top, sloping to the front and back
const Hbot=(x,z)=>-19.2-.5*(1-(z/16)**2)+2.6*S(-9,-29,x)+1.6*S(21,29.5,x);
const outerT=(x,y,z)=>smax(smax(plan(x,z),(y-Htop(x,z))*.97,2.2),PART-y,.6);
const outerB=(x,y,z)=>smax(smax(plan(x,z),(Hbot(x,z)-y)*.97,2.2),y+PART,.6);
const WALL=1.5;

/* finger tunnel: an elliptical channel that flares at the entry and ends in a rounded pocket */
function tunnel(x,y,z){const f=1+.22*S(-24,-30.5,x),ry=4.5*f,rz=8*f,xe=9;
  if(x>xe)return ellipsoid(x-xe,y,z,4,4.5,8);return (len2(y/ry,z/rz)-1)*Math.min(ry,rz)}
const pinHole=(x,y,z)=>cyl(x-26,y,z,.95,20);

/* ---------------- top half ---------------- */
const BOSS=[[-22.5,-10.5],[-22.5,10.5],[20.3,-10.5],[20.3,10.5]];
function topHalf(x,y,z){
  const o=outerT(x,y,z);
  if(o>2&&x<21)return o;                                        // far outside and away from the hinge lugs
  let d=shell(o,WALL);
  /* inside: screw bosses for the circuit board, and corner ribs that locate the display */
  let inner=1e9;
  for(const [bx,bz] of BOSS)inner=U(inner,cyl(x-bx,z-bz,y-13.6,2.1,4.4,.3));
  for(const sx of [-1,1])for(const sz of [-1,1]){
    inner=U(inner,rbox(x-(3.5+sx*14.05),y-16,z-sz*6.2,.45,2,1.8,.15),rbox(x-(3.5+sx*12.2),y-16,z-sz*8.05,1.8,2,.45,.15))}
  d=smin(d,I(inner,o+.7),.5);                                    // internal features stay below the outer skin
  for(const [bx,bz] of BOSS)d=D(d,cyl(x-bx,z-bz,y-10.4,.85,1.2));   // screw holes, 2.4 mm deep
  d=sD(d,slab(rrect(x-3.5,z,12,6.6,1.6),y,10.5,30),.4);          // display window
  d=sD(d,slab(rrect(x-3.5,z,13.1,7.7,2.4),y,16.35,30),.3);       // recess for the clear lens
  d=sD(d,cyl(x-19.5,z,y-16,3.15,3),.3);                           // button hole
  d=sD(d,cyl(x-19.5,z,y-17.5,4.0,.95),.25);                       // button counterbore
  d=sD(d,slab(rrect(x+8,z,18,10,2.5),y,-5,3),.5);                 // window for the finger pad
  d=sD(d,tunnel(x,y,z),.8);                                       // finger entry
  /* hinge lugs on the outer sides */
  for(const s of [-1,1]){const lug=smin(cyl(x-26,y,z-s*12.5,2.5,2.5,.4),rbox(x-25.3,y-1.7,z-s*12.5,2.2,1.7,2.5,.4),.6);d=smin(d,lug,.9)}
  d=sD(d,cyl(x-26,y,z,2.6,2.9),.3);                               // clearance for the hinge spring
  d=sD(d,rbox(x-22.5,y-1.5,z-2.5,3.8,.65,.65,.25),.2);             // groove for the spring leg
  return D(d,pinHole(x,y,z))}

/* ---------------- bottom half ---------------- */
const DOOR=(x,z,inset=0)=>rrect(x+1.2,z,22.8-inset,11.6-inset,2.2-inset);
function bottomHalf(x,y,z){
  const o=outerB(x,y,z);
  if(o>2&&x<21)return o;                                        // far outside and away from the hinge lugs
  let d=shell(o,WALL);
  let inner=1e9;
  for(const xr of [-16,-1,14]){let rib=rbox(x-xr,y+18,z,.5,6.8,14,.2);for(const s of [-1,1])rib=D(rib,cyl(y+12.3,z-s*6,x,5.45,30));inner=U(inner,rib)}  // battery cradles
  for(const xp of [-27,24.4])for(const zp of [-11.2,0,11.2])inner=U(inner,rbox(x-xp,y+12.3,z-zp,.5,4.6,.9,.2));  // contact retainers
  d=smin(d,I(inner,o+.7),.5);                                    // internal features stay below the outer skin
  d=sD(d,slab(rrect(x+8,z,18,10,2.5),y,-3,5),.5);
  d=sD(d,slab(DOOR(x,z),y,-40,-14.5),.15);                        // battery cover opening
  d=sD(d,tunnel(x,y,z),.8);
  for(const s of [-1,1]){const lug=smin(cyl(x-26,y,z-s*6.5,2.5,2.9,.4),rbox(x-25.3,y+1.7,z-s*6.5,2.2,1.7,2.9,.4),.6);d=smin(d,lug,.9)}
  d=sD(d,cyl(x-26,y,z,2.6,2.9),.3);
  d=sD(d,rbox(x-22.5,y+1.5,z+2.5,3.8,.65,.65,.25),.2);
  return D(d,pinHole(x,y,z))}

/* battery cover: the same wall as the bottom half, cut 0.25 mm smaller, with grip grooves and an arrow */
function cover(x,y,z){
  const o=outerB(x,y,z);let d=I(shell(o,WALL),slab(DOOR(x,z,.25),y,-40,-14.5));
  if(d>2)return d;
  d=smin(d,I(rbox(x+1.2,y+17.6,z,20,.6,.7,.2),-(o+.2)),.2);       // stiffening rib inside
  for(const gx of [-20.5,-19.3,-18.1,-16.9])d=sD(d,I(rrect(x-gx,z,.22,6.5,.2),-(o+.35)),.1);   // grip grooves
  const head=I(I(-(x-1.0),Math.abs(z)-(x-1.0)*.85),x-3.6);        // triangle pointing to -x
  const icon=U(rrect(x-6.5,z,3.2,.45,.3),head);
  return smin(d,I(icon,o-.25,-(o+1)),.06)}                         // raised 0.25 mm arrow

/* ---------------- silicone finger pads ---------------- */
function pad(x,y,z,dir){const yy=dir*y;                            // dir 1 = top pad, -1 = bottom pad (mirrored)
  let d=smax(rrect(x+8,z,17.7,9.7,2.2),Math.max(.55-yy,yy-(dir>0?7.2:6.6)),.6);
  d=smin(d,slab(rrect(x+8,z,18.8,10.8,3),yy,2.4,3.2),.3);          // flange that holds it in the case
  d=sD(d,tunnel(x,y,z),.7);
  return dir>0?D(d,slab(rrect(x-3,z,1.9,1.4,.5),y,-10,10)):D(d,slab(rrect(x-3,z,2.4,2.4,.6),y,-10,10))}   // light windows

/* ---------------- button (soft rubber, with a raised power symbol) ---------------- */
function button(x,y,z){const X=x-19.5;
  let d=smin(cyl(X,z,y-16.6,2.95,.95,.55),ellipsoid(X,y-17.5,z,2.6,.35,2.6),.3);
  d=smin(d,cyl(X,z,y-15.35,3.9,.3,.2),.2);                       // flange under the case wall
  d=smin(d,cyl(X,z,y-13.4,.9,1.7,.2),.2);                        // plunger down to the switch
  const ring=I(Math.abs(len2(X,z)-1.0)-.15,-I(Math.abs(X)-.55,z+.2)),bar=rrect(X,z+.72,.15,.55,.15);
  return smin(d,I(U(ring,bar),Math.abs(y-17.86)-.1),.03)}

/* ---------------- AAA cell (axis x, positive end at +x): label wrap and metal ends ---------------- */
function cellWrap(x,y,z){const r=len2(y,z);return sD(cyl(y,z,x,5.25,21.55,.55),len2(r-5.4,x-19.6)-.35,.15)}
function cellMetal(x,y,z){return U(cyl(y,z,x+21.6,4.9,.18,.1),smin(cyl(y,z,x-21.6,4.6,.18,.1),cyl(y,z,x-22.2,1.9,.5,.25),.2))}

/* ---------------- pan-head screw (M1.6 style), head up ---------------- */
function screw(x,y,z){const r=len2(x,z);
  let head=smin(cyl(x,z,y-.45,1.5,.45,.4),ellipsoid(x,y-.9,z,1.3,.35,1.3),.25);
  head=D(head,slab(U(rrect(x,z,.85,.17,.05),rrect(x,z,.17,.85,.05)),y,.5,2));   // cross recess
  const t=((y/.35)%1+1)%1,shank=I(r-(.8-.11*Math.abs(t*2-1)),I(-y-4,y));         // threads
  return smin(head,I(shank,y+4-(.8-r)*.9),.1)}

/* ---------------- build, compress, save ---------------- */
const parts={
  shellTop:    [topHalf,   [-31,-4,-17.5, 31.5,19,17.5], .2, {error:.025,maxTris:40000}],
  shellBottom: [bottomHalf,[-31,-21,-17.5,31.5,4,17.5],  .2, {error:.025,maxTris:40000}],
  batteryCover:[cover,     [-24,-21.5,-12.5,22,-14,12.5],.12,{error:.012,maxTris:12000}],
  padTop:      [(x,y,z)=>pad(x,y,z,1), [-28,0,-12,12,8,12],   .15,{error:.015,maxTris:12000}],
  padBottom:   [(x,y,z)=>pad(x,y,z,-1),[-28,-7.5,-12,12,0,12],.15,{error:.015,maxTris:12000}],
  button:      [button,    [15,11,-4.5,24,18.3,4.5],     .05,{error:.008,maxTris:6000}],
  cellWrap:    [cellWrap,  [-22.5,-5.6,-5.6,22.5,5.6,5.6],.12,{error:.01,maxTris:8000}],
  cellMetal:   [cellMetal, [-22.3,-5.2,-5.2,23,5.2,5.2],  .08,{error:.02,maxTris:5000}],
  screw:       [screw,     [-1.7,-4.3,-1.7,1.7,1.4,1.7],  .04,{error:.006,maxTris:2500}]
};
const only=process.argv[2];
await MeshoptEncoder.ready;
const Q=400;   // positions stored in 1/400 mm steps
const out={};let total=0;
for(const [name,[f,b,h,opt]] of Object.entries(parts)){
  if(only&&!only.split(',').includes(name))continue;
  const t0=Date.now(),m=await mesh(f,b,h,{...opt,name});
  const idx=new Uint32Array(m.idx);const [remap,count]=MeshoptEncoder.reorderMesh(idx,true,true);
  const vb=new ArrayBuffer(count*12),dv=new DataView(vb);
  for(let v=0;v<remap.length;v++){const r=remap[v];if(r===0xffffffff)continue;const o=r*12;
    for(let c=0;c<3;c++)dv.setInt16(o+2*c,Math.round(m.pos[3*v+c]*Q),true);
    for(let c=0;c<3;c++)dv.setInt8(o+8+c,Math.round(m.nrm[3*v+c]*127))}
  const ev=MeshoptEncoder.encodeVertexBuffer(new Uint8Array(vb),count,12),ei=MeshoptEncoder.encodeIndexBuffer(new Uint8Array(idx.buffer,idx.byteOffset,idx.byteLength),idx.length,4);
  out[name]={vc:count,ic:idx.length,v:Buffer.from(ev).toString('base64'),i:Buffer.from(ei).toString('base64')};total+=ev.length+ei.length;
  console.log(`   ${name}: ${((ev.length+ei.length)/1024).toFixed(0)} KB, ${((Date.now()-t0)/1000).toFixed(1)} s`);
}
if(only){console.log('test build only, nothing saved');process.exit(0)}
const js=`/* Generated by tools/oximeter-case/build.mjs. Do not edit by hand: change the build script and run it again.
   Detailed parts of the representative pulse oximeter, compressed with meshoptimizer.
   Vertex: 3 x Int16 position (1/${Q} mm), 2 bytes padding, 3 x Int8 normal, 1 byte padding. Indices: Uint32. */
export const Q=${Q};
export const PARTS=${JSON.stringify(out)};\n`;
writeFileSync(new URL('../../assets/devices/pulse-oximeter-case.js',import.meta.url),js);
console.log(`compressed ${(total/1024).toFixed(0)} KB, file ${(js.length/1024).toFixed(0)} KB`);
