/* Inside MedTech shared hemoglobin absorption data and chart.
   HB and HO are ROUNDED APPROXIMATIONS of molar extinction coefficients (L per mole per cm)
   for deoxygenated (Hb) and oxygenated (HbO2) hemoglobin, read from the shape of the tabulated
   spectra at https://omlc.org/spectra/hemoglobin/ (S. Prahl). They are for illustration only.
   eps() interpolates smoothly in log10 space, so charts and calculations use the same numbers. */
const HB=[[600,14700],[620,6500],[640,3750],[660,3230],[680,2150],[700,1800],[720,1450],[740,1150],[760,1550],[780,1200],[800,760],[820,750],[840,700],[860,690],[880,700],[900,720],[940,690],[960,600],[1000,420]];
const HO=[[600,3200],[620,950],[640,440],[660,320],[680,300],[700,290],[720,300],[740,440],[760,590],[780,710],[800,820],[840,1060],[880,1190],[900,1200],[940,1210],[960,1200],[1000,1120]];
function eps(T,l){const n=T.length,L=Math.log10;l=Math.max(T[0][0],Math.min(T[n-1][0],l));let i=0;while(i<n-2&&l>T[i+1][0])i++;
 const p=j=>T[Math.max(0,Math.min(n-1,j))],a=p(i),b=p(i+1),c=p(i-1),d=p(i+2),u=(l-a[0])/(b[0]-a[0]);
 const y0=L(a[1]),y1=L(b[1]),m0=(y1-L(c[1]))/((b[0]-c[0])||1)*(b[0]-a[0])*(i?1:0)||(y1-y0),m1=(L(d[1])-y0)/((d[0]-a[0])||1)*(b[0]-a[0])*(i<n-2?1:0)||(y1-y0);
 const u2=u*u,u3=u2*u;return Math.pow(10,(2*u3-3*u2+1)*y0+(u3-2*u2+u)*m0+(-2*u3+3*u2)*y1+(u3-u2)*m1)}
/* Where the two curves cross (the isosbestic point in this rounded data). */
const ISO=(()=>{let best=780,bd=9;for(let l=770;l<=830;l+=.5){const d=Math.abs(Math.log10(eps(HB,l))-Math.log10(eps(HO,l)));if(d<bd){bd=d;best=l}}return best})();
const fmtE=v=>Math.round(v).toLocaleString('en-US');
/* spectraChart(el, o): o.sat (0..1) draws the mixture curve for that oxygen saturation;
   o.cursor (nm) draws a marker; o.interactive lets the pointer or arrow keys move a crosshair
   and calls o.onCursor(nm). Labels are placed in empty regions of the plot.
   o.plain uses everyday words for the labels ("Blood with oxygen"), and o.detail===false leaves out the
   shaded areas and the chemistry names. Both are off by default, so other pages keep the full chart. */
function spectraChart(el,o={}){const PL=!!o.plain,DT=o.detail!==false,W=Math.max(300,el.clientWidth||700),sm=W<560,H=o.h||(sm?420:460),L=sm?98:92,R=sm?30:30,T=sm?52:58,B=sm?100:106,lo=2,hi=4.3,L10=Math.log10,
 px=x=>L+(x-600)/400*(W-L-R),py=v=>T+(hi-L10(v))/(hi-lo)*(H-T-B),bot=H-B,right=W-R,xs=[];for(let l=600;l<=1000;l+=2)xs.push(l);
 const path=(f,close)=>xs.map((l,i)=>(i?'L':'M')+px(l).toFixed(1)+','+py(f(l)).toFixed(1)).join('')+(close?`L${px(1000)},${bot}L${px(600)},${bot}Z`:'');
 const uid='sp'+Math.random().toString(36).slice(2,7),RED='#C23B2B',BLU='#1C55B0',NAV='#0B2A5B';
 let s=`<defs><pattern id="${uid}ha" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="${BLU}" stroke-opacity=".30" stroke-width="1.4"/></pattern><pattern id="${uid}hb" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="8" stroke="${RED}" stroke-opacity=".30" stroke-width="1.4"/></pattern><pattern id="${uid}hn" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="#7E93AC" stroke-opacity=".7" stroke-width="1.2"/></pattern><style>.spx{font:400 14px var(--mono,ui-monospace,monospace);fill:#3D5472}.spt{font:500 14px var(--mono,ui-monospace,monospace);fill:#3D5472}.spg{font:600 15px var(--sans,system-ui,sans-serif)}.spn{font:600 16px var(--sans,system-ui,sans-serif)}.spa{font:500 14.5px var(--sans,system-ui,sans-serif);fill:#0B2A5B}.sps{font:500 13px var(--mono,ui-monospace,monospace)}.sph{paint-order:stroke;stroke:#fff;stroke-width:5px;stroke-linejoin:round}</style><clipPath id="${uid}c"><rect x="${L}" y="${T}" width="${right-L}" height="${bot-T}"/></clipPath></defs>`;
 /* bands for the two LEDs (about 20 nm wide) */
 s+=`<rect x="${px(650)}" y="${T}" width="${px(670)-px(650)}" height="${bot-T}" fill="${RED}" fill-opacity=".13"/><rect x="${px(930)}" y="${T}" width="${px(950)-px(930)}" height="${bot-T}" fill="${NAV}" fill-opacity=".09"/>`+[650,670].map(x=>`<line x1="${px(x)}" x2="${px(x)}" y1="${T}" y2="${bot}" stroke="${RED}" stroke-opacity=".45" stroke-width="1" stroke-dasharray="3 3"/>`).join('')+[930,950].map(x=>`<line x1="${px(x)}" x2="${px(x)}" y1="${T}" y2="${bot}" stroke="${NAV}" stroke-opacity=".4" stroke-width="1" stroke-dasharray="3 3"/>`).join('');
 for(const v of [100,200,500,1000,2000,5000,10000,20000]){const major=[100,1000,10000].includes(v);s+=`<line x1="${L}" x2="${right}" y1="${py(v)}" y2="${py(v)}" stroke="${major?'#C9D3E0':'#E7ECF3'}" stroke-width="${major?1.2:1}"/>`+(major?`<text class="spx" x="${L-14}" y="${py(v)+5}" text-anchor="end">${v.toLocaleString('en-US')}</text>`:'')}
 for(const d of [100,1000,10000])for(let m=1;m<=9;m++){const v=d*m;if(v>20000)break;s+=`<line x1="${L-(m===1?8:4)}" x2="${L}" y1="${py(v)}" y2="${py(v)}" stroke="#7E9BB5" stroke-width="1.2"/>`}
 for(let x=600;x<=1000;x+=100)s+=`<line x1="${px(x)}" x2="${px(x)}" y1="${T}" y2="${bot}" stroke="#E7ECF3" stroke-width="1"/>`;
 /* spectrum ruler: what the eye can see, and what it cannot */
 const sy=bot+5,sh=18;
 s+=[[600,630,'#C9472F'],[630,700,'#B5301F'],[700,750,'#7A241B']].map(([a,b,c])=>`<rect x="${px(a)}" y="${sy}" width="${px(b)-px(a)}" height="${sh}" fill="${c}"/>`).join('')+`<rect x="${px(750)}" y="${sy}" width="${px(1000)-px(750)}" height="${sh}" fill="#fff"/><rect x="${px(750)}" y="${sy}" width="${px(1000)-px(750)}" height="${sh}" fill="url(#${uid}hn)"/><rect x="${px(600)}" y="${sy}" width="${px(1000)-px(600)}" height="${sh}" fill="none" stroke="#7E9BB5" stroke-width="1.2"/><line x1="${px(750)}" x2="${px(750)}" y1="${sy}" y2="${sy+sh}" stroke="#fff" stroke-width="1.5"/>`
  +`<text class="sps" x="${(px(600)+px(750))/2}" y="${sy+13}" text-anchor="middle" fill="#fff">${sm?'Visible':'Visible red'}</text><text class="sps sph" x="${(px(750)+px(1000))/2}" y="${sy+13}" text-anchor="middle">${sm?'Near-IR':'Near-infrared, invisible'}</text>`;
 for(let x=600;x<=1000;x+=50){const mj=x%100===0;s+=`<line x1="${px(x)}" x2="${px(x)}" y1="${sy+sh}" y2="${sy+sh+(mj?7:4)}" stroke="#7E9BB5" stroke-width="1.2"/>`+(mj?`<text class="spx" x="${px(x)}" y="${sy+sh+26}" text-anchor="middle">${x}</text>`:'')}
 if(DT)s+=`<g clip-path="url(#${uid}c)"><path d="${path(l=>eps(HB,l),1)}" fill="${BLU}" fill-opacity=".05"/><path d="${path(l=>eps(HB,l),1)}" fill="url(#${uid}ha)"/><path d="${path(l=>eps(HO,l),1)}" fill="${RED}" fill-opacity=".05"/><path d="${path(l=>eps(HO,l),1)}" fill="url(#${uid}hb)"/></g>`;
 s+=`<path d="M${L} ${T}V${bot}H${right}" fill="none" stroke="#7E9BB5" stroke-width="1.6"/>`;
 s+=`<g clip-path="url(#${uid}c)"><path d="${path(l=>eps(HB,l))}" fill="none" stroke="${BLU}" stroke-width="3.4" stroke-linejoin="round"/><path d="${path(l=>eps(HO,l))}" fill="none" stroke="${RED}" stroke-width="3.4" stroke-linejoin="round"/>`;
 if(o.sat!=null)s+=`<path d="${path(l=>o.sat*eps(HO,l)+(1-o.sat)*eps(HB,l))}" fill="none" stroke="${NAV}" stroke-width="2.6" stroke-dasharray="9 6"/>`;
 s+=`</g>`;
 /* axis titles */
 s+=`<text class="spt" x="${(L+right)/2}" y="${H-10}" text-anchor="middle">Wavelength (nm)</text><text class="spt" transform="rotate(-90 ${sm?14:18} ${(T+bot)/2})" x="${sm?14:18}" y="${(T+bot)/2}" text-anchor="middle">${PL?(sm?'Blocks light':'Light blocked'+(DT?' (log scale)':'')):(sm?'Absorption (log)':'Absorption strength (log scale)')}</text>`;
 /* LED band tags above the plot */
 s+=`<text class="spg" x="${px(660)}" y="${T-16}" text-anchor="middle" fill="${PL?NAV:RED}">${sm?'660 nm':PL?'Red light, 660 nm':'Red LED, 660 nm'}</text><text class="spg" x="${px(940)}" y="${T-16}" text-anchor="middle" fill="${NAV}">${sm?'940 nm':PL?'Infrared light, 940 nm':'Infrared LED, 940 nm'}</text>`;
 /* markers where each LED band meets each curve */
 for(const [x,c] of [[660,RED],[940,NAV]])for(const [T2,col] of [[HB,BLU],[HO,RED]])s+=`<circle cx="${px(x)}" cy="${py(eps(T2,x))}" r="6.5" fill="#fff" stroke="${col}" stroke-width="3"/>`;
 if(o.cursor!=null){const cx=px(o.cursor);s+=`<line x1="${cx}" x2="${cx}" y1="${T}" y2="${bot}" stroke="${NAV}" stroke-width="1.6" stroke-dasharray="4 4"/>`+[[HB,BLU],[HO,RED]].map(([t,c])=>`<circle cx="${cx}" cy="${py(eps(t,o.cursor))}" r="5" fill="${c}" stroke="#fff" stroke-width="2"/>`).join('')+`<text class="spx" x="${cx}" y="${bot+66}" text-anchor="middle" style="fill:${NAV};font-weight:600">${Math.round(o.cursor)} nm</text>`}
 if(!sm){const bx=px(668),ya=py(eps(HB,668)),yb=py(eps(HO,668)),ym=(ya+yb)/2;s+=`<path d="M${bx} ${ya+8}V${yb-8}M${bx-5} ${ya+14}L${bx} ${ya+7}L${bx+5} ${ya+14}M${bx-5} ${yb-14}L${bx} ${yb-7}L${bx+5} ${yb-14}" fill="none" stroke="${NAV}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><text class="spn sph" x="${bx+9}" y="${ym+6}" fill="${NAV}">about 10×</text>`}
 if(o.interactive)s+=`<g id="${uid}h" pointer-events="none"></g>`;
 /* curve names and the crossing note, placed in empty regions */
 s+=`<text class="spn sph" x="${px(sm?640:680)}" y="${py(9000)+5}" fill="${BLU}">${PL?(sm?'No oxygen':'Blood without oxygen')+(DT&&!sm?' (Hb)':''):(sm?'Hb':'Deoxygenated (Hb)')}</text><text class="spn sph" x="${sm?px(915):px(895)}" y="${py(1190)-22}" text-anchor="middle" fill="${RED}">${PL?(sm?'With oxygen':'Blood with oxygen')+(DT&&!sm?' (HbO₂)':''):(sm?'HbO₂':'Oxygenated (HbO₂)')}</text>`;
 const ix=px(ISO),iy=py(eps(HB,ISO));
 s+=`<circle cx="${ix}" cy="${iy}" r="9" fill="none" stroke="${NAV}" stroke-width="2"/><line x1="${ix}" x2="${ix}" y1="${py(9000)+39}" y2="${iy-10}" stroke="${NAV}" stroke-width="1.4"/><text class="spa sph" x="${ix}" y="${py(9000)+31}" text-anchor="middle">${sm?'Cross ≈ 800 nm':'Curves cross near 800 nm'}</text>`;
 if(o.sat!=null)s+=`<text class="spa sph" x="${px(sm?640:640)}" y="${py(150)}" style="fill:${NAV};font-weight:600">${PL?(sm?'Yours: '+Math.round(o.sat*100)+'%':'Dashed: your blood at '+Math.round(o.sat*100)+'% oxygen'):(sm?'Mix '+Math.round(o.sat*100)+'%':'Dashed: mixture at '+Math.round(o.sat*100)+'% oxygen')}</text>`;
 if(o.interactive)s+=`<rect id="${uid}t" x="${L}" y="${T}" width="${right-L}" height="${bot-T}" fill="transparent" style="cursor:crosshair" tabindex="0" role="slider" aria-label="Wavelength" aria-valuemin="600" aria-valuemax="1000" aria-valuenow="${Math.round(o.cursor||800)}"/>`;
 el.innerHTML=`<svg class="plot" viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="Approximate absorption spectra of oxygenated and deoxygenated hemoglobin from 600 to 1000 nanometers on a log scale. Deoxygenated hemoglobin absorbs about ten times more than oxygenated at 660 nanometers; oxygenated absorbs more near 940. The curves cross near 800 nanometers.">${s}</svg>`;
 if(o.interactive){const svg=el.firstChild,hit=svg.querySelector('#'+uid+'t'),hv=svg.querySelector('#'+uid+'h');
  const show=l=>{l=Math.max(600,Math.min(1000,l));const x=px(l),a=eps(HB,l),b=eps(HO,l);
   hv.innerHTML=`<line x1="${x}" x2="${x}" y1="${T}" y2="${bot}" stroke="${NAV}" stroke-width="1.6" stroke-dasharray="4 4"/><circle cx="${x}" cy="${py(a)}" r="5.5" fill="${BLU}" stroke="#fff" stroke-width="2"/><circle cx="${x}" cy="${py(b)}" r="5.5" fill="${RED}" stroke="#fff" stroke-width="2"/>`;hit.setAttribute('aria-valuenow',Math.round(l));if(o.onCursor)o.onCursor(Math.round(l),a,b)};
  const at=e=>{const r=svg.getBoundingClientRect();show(600+((e.clientX-r.left)/r.width*W-L)/(right-L)*400)};
  hit.addEventListener('pointermove',at);hit.addEventListener('pointerdown',at);
  hit.addEventListener('keydown',e=>{const c=+hit.getAttribute('aria-valuenow'),d={ArrowLeft:-10,ArrowDown:-10,ArrowRight:10,ArrowUp:10,Home:600-c,End:1000-c}[e.key];if(d!=null){e.preventDefault();show(c+d)}});
  hit.addEventListener('focus',()=>show(+hit.getAttribute('aria-valuenow')));}}
