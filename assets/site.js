/* Inside MedTech shared navigation and footer.
   Change the name here (BRAND) and everything that uses data-brand or the header/footer updates.
   Each page sets <body data-page="home|library|lab|eng"> so the right link is marked as current. */
(function(){
const BRAND='Inside MedTech';
/* Visit counter (optional). Leave empty for no counting. To turn it on, create a free account at goatcounter.com,
   choose a site code (for example 'inside-medtech'), and put that code between the quotes below. */
const GOATCOUNTER='insidemedtech';
window.IM={analytics:!!GOATCOUNTER};
if(GOATCOUNTER){const g=document.createElement('script');g.async=true;g.src='https://gc.zgo.at/count.js';g.dataset.goatcounter='https://'+GOATCOUNTER+'.goatcounter.com/count';document.head.appendChild(g)}
const NAV=[['home','Home','index.html'],['library','Explore','learning-library.html'],['lab','Laboratories','learning-library.html#laboratories'],['eng','Engineering','engineering-concepts.html'],['about','About','about.html']];
const MARK='<svg class="sf-mark" viewBox="0 0 64 64" width="36" height="36" aria-hidden="true" focusable="false"><rect width="64" height="64" rx="12" fill="#0B2A5B"/><path d="M6 38h10l5-12 6 24 6-30 5 18h20" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="58" cy="38" r="3" fill="#E5604F"/></svg>';
const FEEDBACK='https://forms.gle/gzAK84ry24nNGTiN8';
const COLS=[
 ['Explore',[['Home','index.html'],['Learning Library','learning-library.html'],['Laboratories','learning-library.html#laboratories'],['Engineering concepts','engineering-concepts.html'],['About','about.html']]],
 ['Inside a Pulse Oximeter',[['Module overview','pulse-oximeter.html'],['1 Light and Tissue Interaction','lab-light.html'],['2 PPG Signal Explorer','ppg-signal-explorer.html'],['3 Noise and Signal Quality','lab-noise.html'],['4 Filtering and Peak Detection','lab-filter.html'],['5 Calibration and SpO\u2082 Estimation','lab-calibration.html']]],
 ['Engineering concepts',[['Photoplethysmography','engineering-concepts.html#ppg'],['Light absorption and the Beer\u2013Lambert law','engineering-concepts.html#beer-lambert'],['Signal processing in biomedical devices','engineering-concepts.html#signal-processing'],['All concepts','engineering-concepts.html#directory']]]];
const page=document.body.dataset.page||'';
function header(){const h=document.getElementById('site-header');if(!h)return;
 h.innerHTML=`<div class="wrap nav__bar"><a class="brand" href="index.html">${MARK}<strong>${BRAND}</strong><span class="beta">Beta</span></a><button class="nav__toggle" type="button" aria-expanded="false" aria-controls="menu">Menu</button><nav id="menu" aria-label="Main" class="nav__menu">${NAV.map(([k,t,u])=>`<a href="${u}"${k===page?' aria-current="page"':''}>${t}</a>`).join('')}</nav></div>`;
 const b=h.querySelector('.nav__toggle'),m=h.querySelector('#menu');
 const close=()=>{m.classList.remove('open');b.setAttribute('aria-expanded','false')};
 b.onclick=()=>{const o=m.classList.toggle('open');b.setAttribute('aria-expanded',o)};
 m.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&m.classList.contains('open')){close();b.focus()}})}
function footer(){const f=document.getElementById('site-footer');if(!f)return;
 f.innerHTML=`<div class="wrap"><div class="sf-grid"><div class="sf-brand"><a class="brand" href="index.html" aria-label="${BRAND}, home">${MARK}<strong>${BRAND}</strong></a><p class="sf-tag">See the signal. Understand the system.</p><p>A free platform that teaches biomedical engineering through interactive simulations of real medical devices.</p></div>${COLS.map(([h,l])=>`<nav aria-label="${h}"><h2>${h}</h2><ul>${l.map(([t,u])=>`<li><a href="${u}">${t}</a></li>`).join('')}</ul></nav>`).join('')}</div><div class="sf-disc"><p><strong>Educational use only.</strong> ${BRAND} does not provide medical advice. Its simulations use synthetic data and simplified models, and they are not substitutes for clinical devices, clinical measurement, or professional judgment.</p></div><div class="sf-bar"><p>\u00a9 ${new Date().getFullYear()} ${BRAND}. Free for learners, schools, and libraries.</p><span class="sf-links"><a class="sf-fb" href="${FEEDBACK}" target="_blank" rel="noopener noreferrer">Send feedback<span class="sr"> (opens a Google Form in a new tab)</span> \u2197</a><button type="button" class="sf-top">Back to top \u2191</button></span></div></div>`;
 const t=f.querySelector('.sf-top');if(t)t.onclick=()=>{window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
  /* move keyboard focus to the top too, so the next Tab continues from the header instead of the footer */
  const b=document.querySelector('#site-header .brand');if(b)b.focus({preventScroll:true})};
 document.querySelectorAll('[data-brand]').forEach(e=>e.textContent=BRAND)}
/* Sliders: screen readers announce a slider's raw number ("660"). This copies the visible reading next to each
   slider ("660 nm") into aria-valuetext, with short units spelled out ("660 nanometers"), and keeps it up to date. */
const UNITS=[[/(\d)\s?%/g,'$1 percent'],[/\s?nm\b/g,' nanometers'],[/\s?µm\b/g,' micrometers'],[/\s?ms\b/g,' milliseconds'],[/\s?bpm\b/gi,' beats per minute'],[/\s?Hz\b/g,' hertz']];
function sliders(){document.querySelectorAll('input[type=range]').forEach(i=>{
 const o=(i.id&&document.querySelector(`output[for="${i.id}"]`))||(i.parentElement&&i.parentElement.querySelector('output'));if(!o||o.dataset.vt)return;o.dataset.vt=1;
 const sync=()=>{const v=o.textContent.trim();if(v)i.setAttribute('aria-valuetext',UNITS.reduce((s,[a,b])=>s.replace(a,b),v));else i.removeAttribute('aria-valuetext')};
 new MutationObserver(sync).observe(o,{childList:true,characterData:true,subtree:true});sync()})}
header();
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{footer();sliders()});else{footer();sliders()}
window.addEventListener('load',sliders);
})();
