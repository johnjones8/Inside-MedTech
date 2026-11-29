/* Inside MedTech shared figures. Needs assets/signal.js first (shape()).
   anat(el) draws the annotated two-beat PPG waveform into the element el, sized to its width.
   Used by the Learning Library and the PPG Signal Explorer. */
function anat(el){const W=Math.max(300,el.clientWidth||700),sm=W<560,H=sm?290:350,L=24,R=sm?58:120,T=40,B=64,px=t=>L+t/2.15*(W-L-R),py=v=>T+(.82-v)/1.27*(H-T-B),bot=H-B+22;
 const vs=Array.from({length:200},(_,i)=>shape(i/200)),vx=Math.max(...vs),vn=Math.min(...vs);
 const d=Array.from({length:431},(_,i)=>{const t=i/200;return(i?'L':'M')+px(t).toFixed(1)+','+py(shape(t)).toFixed(1)}).join('');
 const dot=(ph,dx,dy,a,l)=>`<circle cx="${px(1+ph)}" cy="${py(shape(ph))}" r="5.5" fill="var(--cob)" stroke="#fff" stroke-width="2.5"/><text class="ann halo" x="${px(1+ph)+dx}" y="${py(shape(ph))+dy}" text-anchor="${a}">${l}</text>`,x=W-R+16;
 /* DC label sits in the clear space above the baseline after the second beat, joined to the dashed line by a short leader */
 const dcx=px(1.96),dcy=py(.5),dtx=sm?dcx:W-R-4;
 let s=`<line class="gl2" x1="${L}" x2="${W-R}" y1="${py(0)}" y2="${py(0)}" stroke-dasharray="7 6" style="stroke:var(--atl)"/><line x1="${dcx}" x2="${dcx}" y1="${dcy+8}" y2="${py(0)-3}" stroke="var(--atl)" stroke-width="1.4"/><text class="ann halo" x="${dtx}" y="${dcy}" text-anchor="${sm?'middle':'end'}">${sm?'DC':'DC: the average level'}</text><path class="sig" d="${d}"/>`;
 s+=dot(.11,-12,6,'end',sm?'Rise':'Systolic rise')+dot(.2,0,-14,'middle',sm?'Peak':'Systolic peak')+dot(.37,18,-22,'start',sm?'Decline':'Diastolic decline')+(sm?'':dot(.53,20,-12,'start','Dicrotic wave'));
 s+=`<path d="M${x} ${py(vx)}h8V${py(vn)}h-8" fill="none" stroke="var(--cob)" stroke-width="2.5"/><text class="ann" x="${x+16}" y="${(py(vx)+py(vn))/2-4}" style="fill:var(--cob);font-weight:600">AC</text>`+(sm?'':`<text class="ann" x="${x+16}" y="${(py(vx)+py(vn))/2+18}" style="fill:var(--cob)">pulse height</text>`);
 s+=`<path d="M${px(1)} ${bot-7}V${bot+7}M${px(2)} ${bot-7}V${bot+7}M${px(1)} ${bot}H${px(2)}" stroke="var(--atl)" stroke-width="1.8" fill="none"/><text class="ann" x="${(px(1)+px(2))/2}" y="${bot+28}" text-anchor="middle">${sm?'One heartbeat (T)':'One heartbeat, T = 60 ÷ heart rate'}</text>`;
 el.innerHTML=`<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="Annotated PPG waveform: the baseline is the DC level; each beat has a systolic rise, a peak, a diastolic decline and a small dicrotic wave; AC is the pulse height.">${s}</svg>`}
