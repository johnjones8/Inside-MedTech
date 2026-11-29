/* Inside MedTech shared synthetic PPG model (educational, not a clinical model).
   PPG(t) = DC + A * f(t), where f is one beat shape repeated every T = 60 / HR seconds.
   f(p) is an asymmetric Gaussian systolic peak plus a smaller dicrotic Gaussian,
   summed over neighboring beats, then normalized to peak-to-peak 1 and zero mean.
   S holds the shape constants (as fractions of one beat): pk peak position, ri rise width,
   fa fall width, dk dicrotic position, dw dicrotic width, dg dicrotic height.
   Every page that draws a PPG pulse uses this file, so all pages show the same signal. */
const S={pk:.2,ri:.05,fa:.11,dk:.5,dw:.075,dg:.3},gs=(x,c,s)=>Math.exp(-(((x-c)/s)**2)/2);
const raw=p=>{let v=0;for(const k of[-1,0,1]){const q=p+k;v+=gs(q,S.pk,q<S.pk?S.ri:S.fa)+S.dg*gs(q,S.dk,S.dw)}return v};
const NM=(()=>{const n=2000,a=Array.from({length:n},(_,i)=>raw(i/n)),lo=Math.min(...a),sp=Math.max(...a)-lo;return{lo,sp,mean:a.reduce((s,x)=>s+(x-lo)/sp,0)/n}})();
const shape=p=>(raw(p-Math.floor(p))-NM.lo)/NM.sp-NM.mean;
function gen(hr,A,DC,dur,fs){const T=60/hr,n=Math.floor(dur*fs)+1,s=[];let sum=0,mn=1e9,mx=-1e9;for(let i=0;i<n;i++){const t=i/fs,ac=A*shape(t/T),v=DC+ac;s.push({t,v,ac});sum+=v;mn=Math.min(mn,v);mx=Math.max(mx,v)}return{s,T,fs,ac:mx-mn,dc:sum/n,mn,mx}}
