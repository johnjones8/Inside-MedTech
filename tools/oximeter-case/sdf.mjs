/* Tools for modeling solid parts as signed distance fields (SDF) and turning them into triangle meshes.
   An SDF is a function f(x,y,z): negative inside the part, positive outside, zero on the surface.
   Shapes are combined with min/max (union/subtraction), and "smooth" versions of these give real fillets,
   the rounded inside and outside corners every molded part has.

   mesh(f, bounds, h) samples f on a grid of spacing h (mm), extracts the surface (surface nets),
   snaps each vertex exactly onto the surface, simplifies the mesh while keeping it within a set error,
   and computes smooth normals from the SDF itself. */
import {MeshoptSimplifier} from './vendor/meshopt_simplifier.module.js';

/* ---------- shapes ---------- */
export const len2=(x,y)=>Math.sqrt(x*x+y*y), len3=(x,y,z)=>Math.sqrt(x*x+y*y+z*z);
export const clamp=(v,a,b)=>v<a?a:v>b?b:v;
export const S=(a,b,t)=>{const k=clamp((t-a)/(b-a),0,1);return k*k*(3-2*k)};      // smoothstep
/* 2D rounded rectangle centered at 0 with half sizes hx,hy and corner radius r */
export function rrect(x,y,hx,hy,r){const qx=Math.abs(x)-hx+r,qy=Math.abs(y)-hy+r;return len2(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)-r}
/* 3D rounded box */
export function rbox(x,y,z,hx,hy,hz,r){const qx=Math.abs(x)-hx+r,qy=Math.abs(y)-hy+r,qz=Math.abs(z)-hz+r;return len3(Math.max(qx,0),Math.max(qy,0),Math.max(qz,0))+Math.min(Math.max(qx,qy,qz),0)-r}
/* cylinder along an axis: radial distance r, half length hl, with edge rounding e */
export function cyl(a,b,c,r,hl,e=0){const dx=len2(a,b)-r+e,dy=Math.abs(c)-hl+e;return Math.min(Math.max(dx,dy),0)+len2(Math.max(dx,0),Math.max(dy,0))-e}
export function circle(x,y,r){return len2(x,y)-r}
/* approximate ellipsoid */
export function ellipsoid(x,y,z,a,b,c){const k0=len3(x/a,y/b,z/c),k1=len3(x/(a*a),y/(b*b),z/(c*c));return k1>1e-9?k0*(k0-1)/k1:-Math.min(a,b,c)}
/* extrude a 2D distance (in the xz plane) between y0 and y1 */
export function slab(d2,y,y0,y1){const dy=Math.max(y0-y,y-y1);return Math.min(Math.max(d2,dy),0)+len2(Math.max(d2,0),Math.max(dy,0))}

/* ---------- combining ---------- */
export const U=Math.min, I=Math.max, D=(a,b)=>Math.max(a,-b);
export function smin(a,b,k){const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25}
export function smax(a,b,k){return -smin(-a,-b,k)}
export const sD=(a,b,k)=>smax(a,-b,k);     // smooth subtraction (rounded edge where b cuts a)
export const shell=(d,t)=>Math.max(d,-(d+t)); // hollow: keep a wall of thickness t inside the surface

/* ---------- meshing ---------- */
export async function mesh(f,[x0,y0,z0,x1,y1,z1],h,{error=.02,maxTris=1e9,name='part'}={}){
  const nx=Math.ceil((x1-x0)/h)+1,ny=Math.ceil((y1-y0)/h)+1,nz=Math.ceil((z1-z0)/h)+1,N=nx*ny*nz;
  const val=new Float32Array(N),id=(i,j,k)=>i+nx*(j+ny*k);
  /* sample on a coarse grid first and skip fine samples far from the surface (same sign, safe distance) */
  const C=4,cx=Math.ceil((nx-1)/C)+1,cy=Math.ceil((ny-1)/C)+1,cz=Math.ceil((nz-1)/C)+1,cv=new Float32Array(cx*cy*cz);
  for(let k=0;k<cz;k++)for(let j=0;j<cy;j++)for(let i=0;i<cx;i++)cv[i+cx*(j+cy*k)]=f(x0+i*C*h,y0+j*C*h,z0+k*C*h);
  const reach=C*h*1.8;let evals=0;
  for(let K=0;K<cz-1;K++)for(let J=0;J<cy-1;J++)for(let Ii=0;Ii<cx-1;Ii++){
    let near=false,sgn=0,mn=1e9;for(let c=0;c<8;c++){const v=cv[(Ii+(c&1))+cx*((J+(c>>1&1))+cy*(K+(c>>2&1)))];if(Math.abs(v)<reach)near=true;mn=Math.min(mn,Math.abs(v));sgn+=v<0?1:0}
    if(sgn>0&&sgn<8)near=true;
    for(let k=K*C;k<=Math.min(nz-1,(K+1)*C);k++)for(let j=J*C;j<=Math.min(ny-1,(J+1)*C);j++)for(let i=Ii*C;i<=Math.min(nx-1,(Ii+1)*C);i++){
      if(near){val[id(i,j,k)]=f(x0+i*h,y0+j*h,z0+k*h);evals++}else val[id(i,j,k)]=sgn===8?-mn:mn}}
  /* surface nets: one vertex per cell the surface crosses, one quad per grid edge it crosses */
  const cell=new Int32Array((nx-1)*(ny-1)*(nz-1)).fill(-1),cid=(i,j,k)=>i+(nx-1)*(j+(ny-1)*k);
  const P=[];const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  const cv8=new Float64Array(8);
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
    let m=0;for(let c=0;c<8;c++){const v=val[id(i+(c&1),j+(c>>1&1),k+(c>>2&1))];cv8[c]=v;if(v<0)m|=1<<c}
    if(m===0||m===255)continue;let sx=0,sy=0,sz=0,n=0;
    for(const [a,b] of E){const va=cv8[a],vb=cv8[b];if((va<0)===(vb<0))continue;const t=va/(va-vb);
      sx+=(a&1)+t*((b&1)-(a&1));sy+=(a>>1&1)+t*((b>>1&1)-(a>>1&1));sz+=(a>>2&1)+t*((b>>2&1)-(a>>2&1));n++}
    cell[cid(i,j,k)]=P.length/3;P.push(x0+(i+sx/n)*h,y0+(j+sy/n)*h,z0+(k+sz/n)*h)}
  const T=[];const quad=(a,b,c,d,flip)=>{if(a<0||b<0||c<0||d<0)return;if(flip)T.push(a,c,b,a,d,c);else T.push(a,b,c,a,c,d)};
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const v0=val[id(i,j,k)]<0;
    if(j>0&&k>0&&(val[id(i+1,j,k)]<0)!==v0)quad(cell[cid(i,j-1,k-1)],cell[cid(i,j,k-1)],cell[cid(i,j,k)],cell[cid(i,j-1,k)],!v0);
    if(i>0&&k>0&&(val[id(i,j+1,k)]<0)!==v0)quad(cell[cid(i-1,j,k-1)],cell[cid(i-1,j,k)],cell[cid(i,j,k)],cell[cid(i,j,k-1)],!v0);
    if(i>0&&j>0&&(val[id(i,j,k+1)]<0)!==v0)quad(cell[cid(i-1,j-1,k)],cell[cid(i,j-1,k)],cell[cid(i,j,k)],cell[cid(i-1,j,k)],!v0)}
  /* snap vertices onto the true surface (a few Newton steps along the SDF gradient) */
  const g=[0,0,0],e=h*.05;
  const grad=(x,y,z)=>{g[0]=f(x+e,y,z)-f(x-e,y,z);g[1]=f(x,y+e,z)-f(x,y-e,z);g[2]=f(x,y,z+e)-f(x,y,z-e);const l=len3(g[0],g[1],g[2])||1;g[0]/=l;g[1]/=l;g[2]/=l;return g};
  for(let v=0;v<P.length;v+=3)for(let it=0;it<3;it++){const d=f(P[v],P[v+1],P[v+2]);if(Math.abs(d)<1e-4)break;grad(P[v],P[v+1],P[v+2]);
    const s=clamp(d,-h,h);P[v]-=g[0]*s;P[v+1]-=g[1]*s;P[v+2]-=g[2]*s}
  /* simplify, keeping the surface within "error" mm of the detailed one */
  /* surface directions (normals) of the detailed mesh, so simplification keeps curved areas evenly shaded */
  await MeshoptSimplifier.ready;MeshoptSimplifier.useExperimentalFeatures=true;
  const pos=new Float32Array(P),attr=new Float32Array(P.length);
  for(let v=0;v<P.length;v+=3){grad(P[v],P[v+1],P[v+2]);attr[v]=g[0];attr[v+1]=g[1];attr[v+2]=g[2]}
  let idx=new Uint32Array(T);
  const target=Math.min(maxTris*3,idx.length);
  const [si,err]=MeshoptSimplifier.simplifyWithAttributes(idx,pos,3,attr,3,[.4,.4,.4],null,target,error,['ErrorAbsolute']);
  const [remap,count]=MeshoptSimplifier.compactMesh(si);   // drops unused vertices; si is remapped in place
  const pos2=new Float32Array(count*3);for(let v=0;v<remap.length;v++)if(remap[v]!==0xffffffff){const r=remap[v];pos2[3*r]=pos[3*v];pos2[3*r+1]=pos[3*v+1];pos2[3*r+2]=pos[3*v+2]}
  /* smooth normals straight from the SDF */
  const nrm=new Float32Array(count*3);for(let v=0;v<count;v++){grad(pos2[3*v],pos2[3*v+1],pos2[3*v+2]);nrm[3*v]=g[0];nrm[3*v+1]=g[1];nrm[3*v+2]=g[2]}
  console.log(`${name}: grid ${nx}x${ny}x${nz}, ${(evals/1e6).toFixed(1)}M samples, ${T.length/3} -> ${si.length/3} triangles (error ${err.toFixed(3)} mm), ${count} vertices`);
  return {pos:pos2,nrm,idx:si};
}
