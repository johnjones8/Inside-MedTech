/* Builds the molded parts of the representative pulse oximeter model (the two case halves, the finger pads
   and the battery cover) by carving simple shapes out of each other (CSG), then saves them in a compact form
   to assets/devices/pulse-oximeter-case.js. The browser only loads the finished shapes.

   Run (see README.md in this folder for setup):  node tools/oximeter-case/build.mjs
   All sizes are millimeters. Axes: x along the finger (finger enters from -x), y up, z across. Hinge at +x. */
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {Brush,Evaluator,SUBTRACTION,ADDITION} from 'three-bvh-csg';
import {writeFileSync} from 'node:fs';

const ev=new Evaluator();ev.attributes=['position','normal'];ev.useGroups=false;
const strip=g=>{g=g.toNonIndexed?g.index?g.toNonIndexed():g:g;for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);return g};
const brush=(g,x=0,y=0,z=0)=>{const b=new Brush(strip(g));b.position.set(x,y,z);b.updateMatrixWorld();return b};
const sub=(a,b)=>ev.evaluate(a,b,SUBTRACTION), add=(a,b)=>ev.evaluate(a,b,ADDITION);
const rbox=(w,h,d,r,seg=5)=>new RoundedBoxGeometry(w,h,d,seg,r);
const smooth=(a,b,t)=>{const k=Math.min(1,Math.max(0,(t-a)/(b-a)));return k*k*(3-2*k)};
/* domed face: pushes vertices near the top (or bottom) face outward, most at the center */
function dome(g,cy,dir,from,amount){const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i)+cy,z=p.getZ(i);
  const w=dir>0?smooth(from,from+4,y):smooth(from,from-4,y);const f=(1-.85*(x/30)**2)*(1-.75*(z/17)**2);p.setY(i,p.getY(i)+dir*amount*w*Math.max(0,f))}
  g.computeVertexNormals();return g}
/* wedge: lowers the outer face toward the front (finger opening), so each half slopes down to the finger */
function wedge(g,cy,dir,drop){const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i)+cy;
  const w=dir>0?smooth(cy-2,cy+8,y):smooth(cy+2,cy-8,y);p.setY(i,p.getY(i)-dir*drop*w*smooth(-6,-30,x))}
  g.computeVertexNormals();return g}
/* finger channel: an elliptical capsule along x, rounded at the tip */
function capsule(rz,ry,x0,x1,seg=40){const g=new THREE.CapsuleGeometry(rz,(x1-x0)-2*rz,12,seg);g.rotateZ(Math.PI/2);g.scale(1,ry/rz,1);return {g,cx:(x0+x1)/2}}
const FY=-.5;                                        /* finger axis height */
const chan=capsule(7.6,5.8,-48,12.5), fing=capsule(7.2,5.6,-48,12);

/* ---------- top half: y 3..18, domed top, 2 mm walls ---------- */
let top=brush(wedge(dome(rbox(60,15,34,5,7),10.5,1,14,1.6),10.5,1,3.2),0,10.5,0);
top=sub(top,brush(wedge(rbox(56,11,30,3),10.5,1,3.2),0,10.5,0));        // hollow inside, sloped like the outside
top=sub(top,brush(new THREE.BoxGeometry(25,8,14),1,18.5,0));            // display window
top=sub(top,brush(new THREE.CylinderGeometry(3.4,3.4,10,40),21.5,18,0));// button hole
top=sub(top,brush(chan.g,chan.cx,FY,0));                                 // finger channel
top=sub(top,brush(new THREE.BoxGeometry(41,3.4,21.4),-9,4,0));          // opening for the pad
for(const z of [-13,13]){                                                // hinge knuckles and their arms
  top=add(top,brush(new THREE.CylinderGeometry(3.2,3.2,6,40).rotateX(Math.PI/2),28.5,FY,z));
  top=add(top,brush(new THREE.BoxGeometry(4.6,4.2,6),28.2,2.2,z))}
top=sub(top,brush(new THREE.CylinderGeometry(1.15,1.15,40,24).rotateX(Math.PI/2),28.5,FY,0)); // pin hole

/* ---------- bottom half: y -21.5..-4, battery compartment and cover opening ---------- */
let bot=brush(wedge(dome(rbox(60,17.5,34,5,7),-12.75,-1,-18,1.0),-12.75,-1,2.5),0,-12.75,0);
bot=sub(bot,brush(wedge(rbox(56,13.5,30,3),-12.75,-1,2.5),0,-12.75,0));
bot=sub(bot,brush(new THREE.BoxGeometry(44,6,24),-1,-22,0));            // battery cover opening
bot=sub(bot,brush(chan.g,chan.cx,FY,0));
bot=sub(bot,brush(new THREE.BoxGeometry(41,3.4,21.4),-9,-5,0));
bot=add(bot,brush(new THREE.CylinderGeometry(3.2,3.2,9.4,40).rotateX(Math.PI/2),28.5,FY,0));
bot=add(bot,brush(new THREE.BoxGeometry(4.6,4.2,9.4),28.2,-3.2,0));
bot=sub(bot,brush(new THREE.CylinderGeometry(1.15,1.15,40,24).rotateX(Math.PI/2),28.5,FY,0));

/* ---------- silicone finger pads: blocks with the finger shape and a light window cut out ---------- */
let padT=brush(rbox(40,4,21,.8,3),-9,4.6,0);
padT=sub(padT,brush(fing.g,fing.cx,FY,0));
padT=sub(padT,brush(new THREE.CylinderGeometry(2.0,2.0,10,28),3,5,0));  // window for the LEDs
let padB=brush(rbox(40,4,21,.8,3),-9,-5.6,0);
padB=sub(padB,brush(fing.g,fing.cx,FY,0));
padB=sub(padB,brush(new THREE.CylinderGeometry(2.6,2.6,10,28),3,-6,0)); // window for the photodetector

/* ---------- battery cover with grip ridges ---------- */
let door=brush(rbox(43.4,2,23.4,.8,3),-1,-20.6,0);
for(const x of [-16,-13.5,-11])door=sub(door,brush(new THREE.BoxGeometry(.9,1,18),x,-21.6,0));

/* save: positions in 1/100 mm (Int16), normals scaled to Int8, indexed */
function pack(mesh){let g=mesh.geometry.clone();g.applyMatrix4(mesh.matrixWorld);g=mergeVertices(g,1e-3);
  const P=g.attributes.position,N=g.attributes.normal,n=P.count,pi=new Int16Array(n*3),ni=new Int8Array(n*3);
  for(let i=0;i<n;i++){pi[3*i]=Math.round(P.getX(i)*100);pi[3*i+1]=Math.round(P.getY(i)*100);pi[3*i+2]=Math.round(P.getZ(i)*100);
    const v=new THREE.Vector3(N.getX(i),N.getY(i),N.getZ(i)).normalize();ni[3*i]=Math.round(v.x*127);ni[3*i+1]=Math.round(v.y*127);ni[3*i+2]=Math.round(v.z*127)}
  const idx=g.index.array,ii=n<65536?Uint16Array.from(idx):Uint32Array.from(idx);
  const b64=a=>Buffer.from(a.buffer).toString('base64');
  console.log(mesh.name, 'vertices',n,'triangles',idx.length/3);
  return {p:b64(pi),n:b64(ni),i:b64(ii),w:ii.BYTES_PER_ELEMENT}}
const out={};for(const [k,m] of Object.entries({shellTop:top,shellBottom:bot,padTop:padT,padBottom:padB,batteryCover:door})){m.name=k;m.updateMatrixWorld();out[k]=pack(m)}
const js=`/* Generated by tools/oximeter-case/build.mjs. Do not edit by hand: change the build script and run it again.
   Molded parts of the representative pulse oximeter: positions in 1/100 mm (Int16), normals (Int8), triangle indices. */
export const CASE=${JSON.stringify(out)};\n`;
writeFileSync(new URL('../../assets/devices/pulse-oximeter-case.js',import.meta.url),js);
console.log('wrote',(js.length/1024).toFixed(0),'KB');
