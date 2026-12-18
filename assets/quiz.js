/* Inside MedTech shared knowledge check. Quiz.mount(el, items) where items = [{q, o:[options], a:index, e:'explanation'}].
   Radio buttons inside fieldsets, so it works with keyboard and screen readers. The answer and explanation appear once
   a choice is made. Answers are remembered in this browser (window.IM.store), with a button to clear them. */
const Quiz={mount(el,items){
 const key='quiz'+(el.id?'-'+el.id:''),store=window.IM&&window.IM.store;
 el.innerHTML=items.map((it,i)=>`<fieldset class="qz"><legend><span>${i+1}</span>${it.q}</legend>${it.o.map((o,j)=>`<label><input type="radio" name="q${i}" value="${j}"/><span>${o}</span></label>`).join('')}<p class="qfb" role="status" aria-live="polite"></p></fieldset>`).join('')+
  '<div class="qsum"><p class="qs" role="status" aria-live="polite"></p><button type="button" class="qclear" hidden>Clear my answers</button></div>';
 const res={},picked={},qs=el.querySelector('.qs'),clear=el.querySelector('.qclear');
 const score=()=>{const n=Object.keys(res).length,c=Object.values(res).filter(Boolean).length;qs.textContent=n?(n===items.length?`You answered ${c} of ${items.length} correctly.`:`${n} of ${items.length} answered, ${c} correct so far.`):'';clear.hidden=!n};
 const answer=(i,j)=>{const ok=j===items[i].a,fs=el.querySelectorAll('fieldset')[i];res[i]=ok;picked[i]=j;fs.dataset.r=ok?'y':'n';
  fs.querySelector('.qfb').innerHTML=`<b>${ok?'Correct.':'Not quite.'}</b> ${ok?'':'The best answer is: '+items[i].o[items[i].a]+'. '}${items[i].e}`};
 el.addEventListener('change',e=>{const r=e.target;if(!/^q\d+$/.test(r.name||''))return;answer(+r.name.slice(1),+r.value);if(store)store.set(key,picked);score()});
 clear.onclick=()=>{for(const i in res){delete res[i];delete picked[i]}el.querySelectorAll('input').forEach(r=>r.checked=false);el.querySelectorAll('fieldset').forEach(f=>{delete f.dataset.r;f.querySelector('.qfb').innerHTML=''});if(store)store.del(key);score();el.querySelector('input').focus()};
 const saved=store&&store.get(key);if(saved)for(const [i,j] of Object.entries(saved)){if(items[i]&&items[i].o[j]!=null){const r=el.querySelector(`input[name="q${i}"][value="${j}"]`);if(r){r.checked=true;answer(+i,+j)}}}
 score()}};
