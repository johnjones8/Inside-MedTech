/* Inside MedTech shared synthetic noise for the laboratories (educational, not measured data).
   Needs assets/signal.js first (it provides gen() and shape()).
   Four unit-size noise patterns are created once from a fixed random seed, so a slider only
   scales a pattern and the same pattern always returns. That keeps cause and effect easy to see.
   Sampling is 100 Hz for 10 s (1001 samples), like the PPG Signal Explorer.
     white   random electronic noise, Gaussian, spread over all frequencies
     drift   slow baseline wander (0.08 Hz and 0.21 Hz sine waves)
     motion  two bursts of movement at 1.1, 1.9 and 2.7 Hz (inside the pulse's own frequency
             range) with a small slow shift, each shaped by a smooth window
     flicker 120 Hz light flicker (mains-powered lighting on 60 Hz mains) sampled at 100 Hz.
             It is not drawn as 120 Hz: sampling makes it appear at |120 - 100| = 20 Hz (aliasing).
   MAX is the size of each pattern when its slider is at 100 % (relative optical units, where
   the default pulse is 0.5 peak to peak). These sizes are chosen to teach, not measured. */
const Noise=(()=>{
const FS=100,DUR=10,N=DUR*FS+1,MAX={white:.15,drift:.5,motion:1,flicker:.3},BURSTS=[[2.2,3.8],[6.4,8.4]];
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const R=rng(20261129),gauss=()=>{let u=0;while(!u)u=R();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*R())},ph=()=>2*Math.PI*R();
const p1=ph(),p2=ph(),mp=[ph(),ph(),ph()],fp=ph(),unit={white:[],drift:[],motion:[],flicker:[]};
for(let i=0;i<N;i++){const t=i/FS;let m=0;
 for(const [a,b] of BURSTS)if(t>=a&&t<=b){const w=Math.sin(Math.PI*(t-a)/(b-a))**2;m+=w*(.45*Math.sin(2*Math.PI*1.1*t+mp[0])+.32*Math.sin(2*Math.PI*1.9*t+mp[1])+.23*Math.sin(2*Math.PI*2.7*t+mp[2])+.5*Math.sin(Math.PI*(t-a)/(b-a)))}
 unit.white.push(gauss());unit.drift.push(.6*Math.sin(2*Math.PI*.08*t+p1)+.4*Math.sin(2*Math.PI*.21*t+p2));unit.motion.push(m);unit.flicker.push(Math.sin(2*Math.PI*120*t+fp))}
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
/* RMS of the changing part (the mean is removed first): the "size" of a signal or noise. */
const rms=a=>{const m=mean(a);return Math.sqrt(mean(a.map(x=>(x-m)**2)))};
/* clean: result of gen(); lv: {white,drift,motion,flicker} each 0..1; perf: 0.1..1 scales the pulse. */
function compose(clean,lv,perf){const keys=Object.keys(MAX),parts={},sig=clean.s.map(q=>perf*q.ac),noise=new Array(N).fill(0);
 for(const k of keys){parts[k]=unit[k].map(u=>lv[k]*MAX[k]*u);for(let i=0;i<N;i++)noise[i]+=parts[k][i]}
 const dc=clean.dc,v=sig.map((x,i)=>dc+x+noise[i]);
 return{v,sig,noise,parts,rmsSig:rms(sig),rmsNoise:rms(noise),rmsParts:Object.fromEntries(keys.map(k=>[k,rms(parts[k])]))}}
/* SNR in dB from two amplitudes (RMS): 20*log10(signal/noise). Infinity if there is no noise. */
const snr=(s,n)=>n<1e-9?Infinity:20*Math.log10(s/n);
return{FS,DUR,N,MAX,BURSTS,unit,compose,rms,snr}})();
