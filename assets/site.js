/* Inside MedTech shared script: navigation, footer, the signal chain, slider accessibility, and saved progress.
   Change the name here (BRAND) and everything that uses data-brand or the header/footer updates.
   Each page sets <body data-page="home|library|lab|eng|about"> so the right menu link is marked current. */
(function(){
const BRAND='Inside MedTech';
/* Visit counter (optional). Leave empty for no counting. */
const GOATCOUNTER='insidemedtech';
const FEEDBACK='https://forms.gle/gzAK84ry24nNGTiN8';

/* The one list of Pulse Oximeter stages. Stage 0 is the device itself; 1 to 5 are the laboratories.
   A laboratory is open only if it has an href. labs.js, the signal chain, and the footer all read this list. */
const ART='engineering-concepts.html#';
const PULSE=[
 {n:'Section 0',t:'The device',s:'Every part, from the LEDs to the display',href:'pulse-oximeter-explorer.html'},
 {n:'Section 1',t:'Light and tissue',title:'Light and Tissue Interaction',s:'Why red and infrared light',href:'lab-light.html',d:'How red and infrared light are absorbed and scattered by tissue and by hemoglobin, and why two wavelengths are used.',rel:[['Light absorption and the Beer–Lambert law',ART+'beer-lambert']]},
 {n:'Section 2',t:'The PPG signal',title:'PPG Signal Explorer',s:'A pulse made of light',href:'ppg-signal-explorer.html',d:'Change the heart rate, pulse amplitude, and baseline of a synthetic PPG signal and see AC, DC, and period respond.',rel:[['Photoplethysmography',ART+'ppg']]},
 {n:'Section 3',t:'Noise',title:'Noise and Signal Quality',s:'What hides the pulse',href:'lab-noise.html',d:'Add electronic noise, baseline drift, movement, and light flicker to a pulse and watch the signal-to-noise ratio fall.',rel:[['Signal processing in biomedical devices',ART+'signal-processing']]},
 {n:'Section 4',t:'Filtering and beats',title:'Filtering and Peak Detection',s:'Clean the signal, count the beats',href:'lab-filter.html',d:'Smooth the noisy signal, find each beat, and estimate the pulse rate, and see what filtering costs.',rel:[['Signal processing in biomedical devices',ART+'signal-processing']]},
 {n:'Section 5',t:'Calibration and SpO\u2082',title:'Calibration and SpO\u2082 Estimation',s:'From a ratio to an estimate',href:'lab-calibration.html',d:'Combine red and infrared signals into a ratio and learn why an empirical calibration is needed to turn it into a saturation estimate.',rel:[['Photoplethysmography',ART+'ppg']]}];
window.IM={analytics:!!GOATCOUNTER,brand:BRAND,feedback:FEEDBACK,pulse:PULSE};
if(GOATCOUNTER){const g=document.createElement('script');g.async=true;g.src='https://gc.zgo.at/count.js';g.dataset.goatcounter='https://'+GOATCOUNTER+'.goatcounter.com/count';document.head.appendChild(g)}

const NAV=[['lab','Pulse oximeter','pulse-oximeter.html'],['library','Catalog','learning-library.html'],['eng','Concepts','engineering-concepts.html'],['about','About','about.html']];
/* The mark: the schematic symbol for a photodiode (light arrows striking a diode), the sensor at the heart of the first module */
const MARK='<svg class="sf-mark" viewBox="0 0 40 40" width="34" height="34" aria-hidden="true" focusable="false"><rect width="40" height="40" fill="#000"/><path d="M24 7v8M24 29v6" stroke="#fff" stroke-width="2.4"/><path d="M16 15h16l-8 13z" fill="#fff"/><path d="M15 28.5h18" stroke="#fff" stroke-width="2.6"/><path d="M5 11l7 6M5 19l7 6" stroke="#C8201E" stroke-width="2.4"/><path d="M13.6 18.4l-4.6-.7 2.2-2.6zM13.6 26.4l-4.6-.7 2.2-2.6z" fill="#C8201E"/></svg>';
const page=document.body.dataset.page||'';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

function header(){const h=document.getElementById('site-header');if(!h)return;
 h.innerHTML=`<div class="wrap nav__bar"><a class="brand" href="index.html" aria-label="${BRAND}, home">${MARK}<strong>${BRAND}</strong><span class="beta">Beta</span></a><button class="nav__toggle" type="button" aria-expanded="false" aria-controls="menu">Menu</button><nav id="menu" aria-label="Main" class="nav__menu">${NAV.map(([k,t,u])=>`<a href="${u}"${k===page?' aria-current="page"':''}>${t}</a>`).join('')}</nav></div>`;
 const b=h.querySelector('.nav__toggle'),m=h.querySelector('#menu');
 const close=()=>{m.classList.remove('open');b.setAttribute('aria-expanded','false')};
 b.onclick=()=>{const o=m.classList.toggle('open');b.setAttribute('aria-expanded',o)};
 m.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&m.classList.contains('open')){close();b.focus()}})}

function footer(){const f=document.getElementById('site-footer');if(!f)return;
 const labs=PULSE.map(p=>`<li><a href="${p.href}">${p.href==='pulse-oximeter-explorer.html'?'0. Device explorer':esc(p.n.replace('Section ','')+'. '+p.title)}</a></li>`).join('');
 f.innerHTML=`<div class="wrap"><div class="sf-grid"><div class="sf-brand"><a class="brand" href="index.html" aria-label="${BRAND}, home">${MARK}<strong>${BRAND}</strong></a><p>Free, hands-on documentation of how medical devices measure the body. Written for learners 15 and up. No accounts, no advertising.</p></div>
 <nav aria-label="${BRAND}"><h2>Site</h2><ul><li><a href="learning-library.html">Catalog of volumes</a></li><li><a href="engineering-concepts.html">Engineering concepts</a></li><li><a href="about.html">About and privacy</a></li><li><a href="${FEEDBACK}" target="_blank" rel="noopener noreferrer">Send feedback<span class="sr"> (opens a Google Form in a new tab)</span></a></li></ul></nav>
 <nav aria-label="Inside a Pulse Oximeter"><h2>Pulse oximeter manual</h2><ul><li><a href="pulse-oximeter.html">Contents</a></li>${labs}</ul></nav></div>
 <div class="sf-disc"><p><strong>Educational use only.</strong> ${BRAND} does not give medical advice. Its simulations use synthetic data and simplified models. They are not medical devices and cannot be used to measure anyone or to make a medical decision.</p></div>
 <div class="sf-bar"><p>\u00a9 ${new Date().getFullYear()} ${BRAND}. Free for learners, schools, and libraries.</p><span class="sf-links"><button type="button" class="sf-top">Back to top</button></span></div></div>`;
 const t=f.querySelector('.sf-top');if(t)t.onclick=()=>{window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
  const b=document.querySelector('#site-header .brand');if(b)b.focus({preventScroll:true})};
 document.querySelectorAll('[data-brand]').forEach(e=>e.textContent=BRAND)}

/* Signal chain: <nav class="chain" data-chain="pulse" [data-here="lab-noise.html"]> becomes the stages of the
   measurement, each a link, with the current one marked. Add class "small" to hide the one-line descriptions. */
function chains(){document.querySelectorAll('nav.chain[data-chain]').forEach(n=>{
 const list=PULSE,here=n.dataset.here||'',hi=list.findIndex(p=>p.href===here);n.style.setProperty('--n',list.length);
 if(!n.hasAttribute('aria-label'))n.setAttribute('aria-label','Stages of the pulse oximeter, from the device to the oxygen estimate');
 n.innerHTML=`<ol>${list.map((p,i)=>{const cls=i===hi?'cur':i<hi?'done':'';const inner=`<span class="n">${esc(p.n)}</span><span class="t">${esc(p.t)}</span><span class="d">${esc(p.s)}</span>`;
  return `<li class="${cls}">${i===hi?`<span class="here" aria-current="step">${inner}</span>`:`<a href="${p.href}">${inner}</a>`}</li>`}).join('')}</ol>`;
 if(hi>1){const cur=n.querySelector('li.cur'),prev=cur&&cur.previousElementSibling;if(prev&&n.scrollWidth>n.clientWidth)n.scrollLeft=prev.offsetLeft+prev.offsetWidth*.45}})}

/* Sliders: screen readers announce a slider's raw number ("660"). This copies the visible reading next to each
   slider ("660 nm") into aria-valuetext, with short units spelled out ("660 nanometers"), and keeps it up to date. */
const UNITS=[[/(\d)\s?%/g,'$1 percent'],[/\s?nm\b/g,' nanometers'],[/\s?µm\b/g,' micrometers'],[/\s?ms\b/g,' milliseconds'],[/\s?bpm\b/gi,' beats per minute'],[/\s?Hz\b/g,' hertz']];
function sliders(){document.querySelectorAll('input[type=range]').forEach(i=>{
 const o=(i.id&&document.querySelector(`output[for="${i.id}"]`))||(i.parentElement&&i.parentElement.querySelector('output'));if(!o||o.dataset.vt)return;o.dataset.vt=1;
 const sync=()=>{const v=o.textContent.trim();if(v)i.setAttribute('aria-valuetext',UNITS.reduce((s,[a,b])=>s.replace(a,b),v));else i.removeAttribute('aria-valuetext')};
 new MutationObserver(sync).observe(o,{childList:true,characterData:true,subtree:true});sync()})}

/* Saved progress: the laboratory controls (sliders in .ctl) are remembered in this browser, so leaving a page
   does not lose your settings. A note offers to start again. Nothing is sent anywhere. */
const store={get(k){try{return JSON.parse(localStorage.getItem('im:'+location.pathname+':'+k))}catch(e){return null}},
 set(k,v){try{localStorage.setItem('im:'+location.pathname+':'+k,JSON.stringify(v))}catch(e){}},
 del(k){try{localStorage.removeItem('im:'+location.pathname+':'+k)}catch(e){}}};
window.IM.store=store;
function saved(){const ctl=document.querySelector('.ctl');if(!ctl)return;
 const ranges=[...ctl.querySelectorAll('input[type=range][id]')];if(!ranges.length)return;
 const s=store.get('ranges');let changed=false;
 if(s)ranges.forEach(r=>{if(s[r.id]!=null&&String(s[r.id])!==r.value){r.value=s[r.id];r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}));changed=true}});
 let t;ctl.addEventListener('input',e=>{if(e.target.type!=='range')return;clearTimeout(t);t=setTimeout(()=>{const o={};ranges.forEach(r=>o[r.id]=r.value);store.set('ranges',o)},250)});
 if(changed){const p=document.createElement('p');p.className='notice';p.setAttribute('role','status');
  p.innerHTML='Your last settings were restored. <button type="button">Start again</button>';
  p.querySelector('button').onclick=()=>{store.del('ranges');location.reload()};
  const h=ctl.querySelector('h3');h?h.after(p):ctl.prepend(p)}}

header();
const ready=()=>{footer();chains();sliders()};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ready);else ready();
/* On phones the chart stays pinned above the controls, but only if it leaves at least half the screen for them */
function pin(){const c=document.querySelector('.chartp');if(!c)return;c.classList.remove('unpin');
 if(innerWidth<=900&&c.getBoundingClientRect().height>innerHeight*.5)c.classList.add('unpin')}
window.addEventListener('load',()=>{sliders();saved();pin()});let rt;window.addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(pin,150)});
})();
