/* Inside MedTech: the Pulse Oximeter laboratories, for pages that list them.
   The list itself lives in site.js (PULSE), so the signal chain, the footer, and these pages always agree.
   A laboratory is open only if it has an href there. */
const ART='engineering-concepts.html#';
const LABS=window.IM.pulse.slice(1).map(p=>({t:p.title,href:p.href,d:p.d,rel:p.rel}));
const LABS_OPEN=LABS.filter(l=>l.href).length;
