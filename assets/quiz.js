/* Inside MedTech shared knowledge check. Quiz.mount(el, items) where items = [{q, o:[options], a:index, e:'explanation'}].
   Radio buttons inside fieldsets, so it works with keyboard and screen readers. The answer and explanation appear once a choice is made. */
const Quiz={mount(el,items,title){
 el.innerHTML=items.map((it,i)=>`<fieldset class="qz"><legend><span>${i+1}</span>${it.q}</legend>${it.o.map((o,j)=>`<label><input type="radio" name="q${i}" value="${j}"/><span>${o}</span></label>`).join('')}<p class="qfb" role="status" aria-live="polite"></p></fieldset>`).join('')+'<p class="qs" role="status" aria-live="polite"></p>';
 const res={};
 el.addEventListener('change',e=>{const r=e.target;if(!/^q\d+$/.test(r.name||''))return;const i=+r.name.slice(1),ok=+r.value===items[i].a,fs=r.closest('fieldset');res[i]=ok;fs.dataset.r=ok?'y':'n';
  fs.querySelector('.qfb').innerHTML=`<b>${ok?'Correct.':'Not quite.'}</b> ${ok?'':'The best answer is: '+items[i].o[items[i].a]+'. '}${items[i].e}`;
  const n=Object.keys(res).length,c=Object.values(res).filter(Boolean).length;el.querySelector('.qs').textContent=n===items.length?`You answered ${c} of ${items.length} correctly.`:`${n} of ${items.length} answered.`})}};
