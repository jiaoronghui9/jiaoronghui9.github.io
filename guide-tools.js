'use strict';
(function(){
 const q=s=>document.querySelector(s),list=s=>Array.from(document.querySelectorAll(s));
 const search=q('#kc-search');
 if(search){
   const cards=list('[data-kc-match]'),filters=list('[data-kc-filter]'),field=q('#kc-input');
   const normalize=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
   const words=s=>normalize(s).split(' ').filter(t=>t.length>1&&!['what','the','need','do','we','an','is','am','my','to','in','how','for','from','at','why','after','of','and','on','can','there','are','does','which','using','when','get','with','it','has','too'].includes(t));
   let active='all';
   const draw=()=>{
     const tokens=words(field.value);
     let n=0;
     for(const card of cards){
       const text=normalize(card.dataset.kcMatch+' '+card.innerText);
       const match=(active==='all'||active===card.dataset.category)&&(!field.value.trim()||tokens.length>0||normalize(field.value))&&tokens.every(v=>text.includes(v));
       card.hidden=!match;
       if(match)n++;
     }
     q('#kc-total').textContent=n===1?'1 guide':n+' guides';
     q('#kc-empty').hidden=n!==0;
     for(const b of filters)b.setAttribute('aria-pressed',String(active===b.dataset.kcFilter));
     q('#kc-reset').hidden=active==='all'&&!field.value;
   };
   for(const b of filters)b.addEventListener('click',()=>{active=b.dataset.kcFilter;field.value='';draw()});
   field.addEventListener('input',()=>{active='all';draw()});
   function reset(){active='all';field.value='';draw();field.focus({preventScroll:true})}
   q('#kc-reset').addEventListener('click',reset);
   field.addEventListener('keydown',e=>{if(e.key==='Escape'){reset()}else if(e.key==='Enter'){e.preventDefault();q('[data-kc-match]:not([hidden])')?.focus()}});
   search.hidden=false;draw();window.addEventListener('pageshow',draw);
 }
 const matrix=q('#kc-sheet');if(!matrix)return;
 const rows=list('[data-kc-limit]'),status=q('#kc-summary'),baseText=status.textContent;
 const parse=(el,max)=>{
  const s=el.value.trim();
  if(!s){el.removeAttribute('aria-invalid');return null}
  const v=Number(s),ok=/^(?:\d{1,12}(?:\.\d{1,8})?|\.\d{1,8})$/.test(s)&&Number.isFinite(v)&&v<=max;
  el.setAttribute('aria-invalid',String(!ok));return ok?v:NaN;
 };
 const render=()=>{
  let any=false,invalid=false;
  const flags=[[],[]];
  for(const group of rows){
    const vals=Array.from(group.querySelectorAll('input'),e=>parse(e,Number(group.dataset.max)));
    const min=group.dataset.kcLimit==='min',outputs=group.querySelectorAll('output');
    let bad=vals.some(Number.isNaN);invalid||=bad;
    group.querySelector('.kc-error').hidden=!bad;
    any||=vals.some(x=>x!==null);
    for(let i=0;i<2;i++){
       const x=vals[i+1],target=vals[0];
       const pass=x===null||target===null||!Number.isFinite(x)||!Number.isFinite(target)?null:min?x>=target:x<=target;
       flags[i].push(pass);outputs[i].textContent=pass===null?'—':pass?'Meets target':'Outside target';
       outputs[i].className=pass===null?'':pass?'meets':'misses';
    }
  }
  const complete=any&&!invalid&&flags.every(arr=>!arr.includes(null));
  q('#kc-advice').hidden=!complete;
  list('[data-next]').forEach((el,i)=>{el.hidden=!complete||(i<2?flags[1][i]!==false:flags[1].includes(false))});
  const desc=f=>f.includes(false)?'outside at least one limit':f.includes(null)?'missing measurements':'meets both entered limits';
  status.textContent=invalid?'Correct the marked entries to continue.':!any?baseText:'Current run — '+desc(flags[0])+'. Comparison run — '+desc(flags[1])+'.';
 };
 matrix.addEventListener('input',render);
 q('#kc-clear').addEventListener('click',()=>{matrix.querySelectorAll('input').forEach(el=>el.value='');render();matrix.querySelector('input').focus()});
 q('#kc-print').addEventListener('click',()=>window.print());
 q('#kc-buttons').hidden=false;window.addEventListener('pageshow',render);render();
}());
