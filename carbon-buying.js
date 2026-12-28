'use strict';
(function(){
  const panel=document.querySelector('.tx-decision');
  const draft=document.querySelector('#contact .rfq');
  if(!panel||!draft||draft.hidden)return;
  const group=panel.querySelector('fieldset');
  const boxes=Array.from(group.querySelectorAll('input[type="checkbox"]'));
  const field=draft.querySelector('[data-field="Please check"]');
  const summary=draft.querySelector('.tx-chosen');
  const review=panel.querySelector('.tx-review');
  if(!field||!summary||!boxes.length)return;
  const update=()=>{
    const items=boxes.filter(x=>x.checked).map(x=>x.value);
    field.value=items.join(', ');
    summary.querySelector('span').textContent=field.value;
    summary.hidden=!items.length;
    review.setAttribute('href',items.length?'#carbon-draft':'#contact');
    review.textContent=items.length?'Review inquiry ('+items.length+') ↓':'Add quantity and port ↓';
    field.dispatchEvent(new Event('input',{bubbles:true}));
  };
  group.addEventListener('change',update);
  summary.querySelector('button').addEventListener('click',()=>{
    boxes.forEach(box=>{box.checked=false});
    update();
    draft.querySelector('[data-field="Requirement"]').focus({preventScroll:true});
  });
  panel.querySelector('ul').hidden=true;
  group.hidden=false;
  panel.querySelector('small').hidden=false;
  update();
  window.addEventListener('pageshow',update);
}());

// An independent geometry helper. Only an explicit action changes the existing volume input.
(function(){
  const tool=document.querySelector('.tx-bed');
  const volume=document.querySelector('#carbon-estimate [data-carbon="volume"]');
  if(!tool||!volume||typeof BigInt!=='function')return;
  const dims=Array.from(tool.querySelectorAll('input'));
  const out=tool.querySelector('output'),apply=tool.querySelector('button');
  let used='';
  function render(){
    const values=dims.map((el,i)=>{
      const s=el.value.trim();
      const valid=(i===2?/^[1-9]\d{0,7}$/:/^(?:\d{1,9}(?:\.\d{1,6})?|\.\d{1,6})$/).test(s)&&Number(s)>0;
      el.setAttribute('aria-invalid',String(!!s&&!valid));
      return valid?Number(s):null;
    });
    const [d,h,n]=values;
    const v=d&&h&&n?Math.PI*(d/2)**2*h*n:0;
    const usable=v>=0.000001&&v<1000000000&&Number(v.toFixed(6))<1000000000;
    const value=usable?String(Number(v.toFixed(6))):'';
    apply.disabled=!usable;
    apply.textContent=volume.value.trim()?'Replace bed volume →':'Use this bed volume →';
    const bad=dims.findIndex(x=>x.getAttribute('aria-invalid')==='true');
    out.textContent=bad===2?'Use a positive whole number of filters.':bad>=0?
      'Use metres, a decimal point and up to six decimal places.':
      usable?'Total bed volume ≈ '+value+' m³':v?'Check dimensions and units. This volume is outside the calculator range.':
      'Enter all three values to estimate volume.';
    if(used&&value!==used&&volume.value.trim()===used){
      out.textContent+=' The estimate still uses '+used+' m³. '+(usable?'Replace the volume to update it.':'Check the dimensions before replacing it.');
    }
    return value;
  }
  tool.addEventListener('input',render);
  volume.addEventListener('input',render);
  apply.addEventListener('click',()=>{
    const value=render();
    if(!value)return;
    used=value;
    volume.value=value;
    volume.dispatchEvent(new Event('input',{bubbles:true}));
    volume.focus({preventScroll:true});
    volume.scrollIntoView({block:'center'});
  });
  document.querySelector('[data-carbon="clear"]').addEventListener('click',()=>{
    used='';dims.forEach(el=>{el.value=''});render();
  });
  tool.hidden=false;
  if(location.hash==='#gac-filter-size')tool.open=true;
  render();
  window.addEventListener('pageshow',render);
}());
