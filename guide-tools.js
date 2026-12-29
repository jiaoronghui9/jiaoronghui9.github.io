'use strict';
(function(){
 const q=s=>document.querySelector(s),list=s=>Array.from(document.querySelectorAll(s));
 const search=q('#kc-search');
 if(search){
   const cards=list('[data-kc-match]'),filters=list('[data-kc-filter]'),field=q('#kc-input');
   const {tokens:words,index}=(function prepareIndex(cards) {
  const skip=new Set(('a an the i am is are was were be been being do does did we us my our your you how why what which when where can could should would with without so too there if this that their these those it for in into on to of at and or by from between after per as than not still have has had get need using use used please help me find want about plant problem problems troubleshooting keeps keep').split(' '));
  const groups=[
    'dose dosing dosages dosage dosed','calculate calculation calculations calculating calculator estimate estimating',
    'liter litre litres liters','kg kilograms kilogram kgs','tonne tonnes ton tons','bag bags','day days daily',
    'remove removes removing removed removal removals','color colour colors colours colored coloured discoloration discolouration decolourisation decolorisation decolorization decolourization',
    'dye dyes dyeing dyed','test testing tests','coagulant coagulants','settle settles settling settled','slow slowly slower slowed',
    'grade grades','polymer polymers','flocculant flocculants','select choose choice choosing selecting selection',
    'fail fails failed failing failure','cake cakes','sticky sticks sticking stuck','wet wetter','dewater dewatering','filter filters filtration','press pressing',
    'drop dropping dropped drops decline declines declining decrease decreasing decreased fall falls falling fell reduce reduced reducing reduction lose losing loses lost loss lower low',
    'antiscalant antiscalants','membrane membranes','scale scaling scales','normalized normalised','deposit deposits',
    'replace replaced replacing replacement change changes changed changing refill refilling','odor odour','compare comparing comparison compared vs versus',
    'cost costs price prices','different difference differences','last lasts lasting','stay stays remain remains remaining persists persist persistent','leave leaves leaving left','sheet sheets','cloudy cloudiness turbid turbidity'
  ];
  const aliases=new Map();
  for(const group of groups){
    const words=group.split(' ');
    for(const w of words)aliases.set(w,words[0]);
  }
  function tokens(text){
    const clean=text.toLowerCase()
      .replace(/\b(?:r[. /-]+o|reverse[ -]+osmosis)\b/g,'ro')
      .replace(/\banti[ -]+scalants?\b/g,'antiscalant')
      .replace(/\bpoly[ -]?alumini?um[ -]+chloride\b/g,'pac')
      .replace(/\bpoly[ -]?acrylamide\b/g,'pam')
      .replace(/\b(?:breaks?|breaking|broke|broken)[ -]+through\b/g,'breakthrough')
      .replace(/\b(?:doesn|isn|don|aren|didn|can|won)['’]t\b/g,' ')
      .replace(/\bcannot\b/g,' ')
      .replace(/\bwaste[ -]+water\b/g,'wastewater');
    return (clean.match(/[a-z0-9]+/g)||[]).filter(t=>t.length>1&&!skip.has(t)).map(t=>aliases.get(t)||t);
  }
  const index=new Map(cards.map(card=>[card,new Set(tokens(card.dataset.kcMatch+' '+card.textContent))]));
  return {tokens,index};
})(cards);
   function hints(tokens){
 if(tokens.includes('belt')&&(tokens.includes('press')||tokens.includes('cake')||tokens.includes('dewater')))return 'belt';
 if(tokens.some(t=>['naocl','hypochlorite','bleach'].includes(t))||tokens.includes('chlorine')&&tokens.some(t=>['available','drop','loss','arrival','hypo','delivery','strength','storage','transport','concentration'].includes(t)))return 'chlorine';
 if(tokens.includes('pam')&&tokens.some(w=>/^dissol|^lump|^clump|^mixing|^prepar/.test(w)))return 'prep';
 if(tokens.includes('phosphorus')||tokens.includes('phosphate'))return 'phosphorus';
 if(tokens.includes('pafc'))return 'pafc';
 if(tokens.includes('pfs'))return 'pfs';
 return '';
}
   let active='all';
   const draw=()=>{
     const tokens=words(field.value);
     let n=0;
     for(const card of cards){
       const match=(active==='all'||active===card.dataset.category)&&
         (!field.value.trim()||(tokens.length>0&&tokens.every(v=>index.get(card).has(v))));
       card.hidden=!match;
       if(match)n++;
     }
     q('#kc-total').textContent=n===1?'1 guide':n+' guides';
     q('#kc-empty').hidden=n!==0;
     const hint=n===0?hints(tokens):'';
     const extra=q('#kc-related');
     if(extra){
       extra.hidden=!hint;
       q('#kc-fallback-title').textContent=hint?'Start with this check':'No matching guide';
       q('#kc-retry').hidden=!!hint;
       if(hint)q('#kc-total').textContent='Related information';
       for(const div of extra.querySelectorAll('[data-hint]'))div.hidden=div.dataset.hint!==hint;
     }
     for(const b of filters)b.setAttribute('aria-pressed',String(active===b.dataset.kcFilter));
     q('#kc-reset').hidden=active==='all'&&!field.value;
   };
   for(const b of filters)b.addEventListener('click',()=>{active=b.dataset.kcFilter;field.value='';draw()});
   field.addEventListener('input',()=>{active='all';draw()});
   function reset(){active='all';field.value='';draw();field.focus({preventScroll:true})}
   q('#kc-reset').addEventListener('click',reset);
   field.addEventListener('keydown',e=>{if(e.key==='Escape'){reset()}else if(e.key==='Enter'){e.preventDefault();(q('[data-kc-match]:not([hidden])')||q('#kc-related:not([hidden]) [data-hint]:not([hidden]) a')||q('#kc-reset'))?.focus()}});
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
