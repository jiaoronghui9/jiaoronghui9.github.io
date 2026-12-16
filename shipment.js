'use strict';
(function () {
  const box = document.getElementById('shipment-tool');
  const rfq = document.querySelector('.rfq');
  if (!box || !rfq || rfq.hidden) return;
  const get = key => box.querySelector('[data-plan="' + key + '"]');
  const qty = get('qty'), fee = get('fee'), unit = get('unit'), use = get('apply');
  const draft = rfq.querySelector('[data-field="Quantity"]');
  const spec = rfq.querySelector('[data-field="Requirement"]');
  const port = rfq.querySelector('[data-field="Destination"]');
  const blocks = box.dataset.mode === 'blocks';
  const grade = get('grade');
  // A chosen sample must never silently replace a requirement typed by the buyer.
  const replace = document.createElement('button');
  replace.type = 'button';
  replace.dataset.plan = 'replace';
  replace.textContent = 'Use selected grade instead · update quantity ↓';
  replace.hidden = true;
  replace.style.margin = '8px 0';
  if (grade) use.after(replace);
  const num = new Intl.NumberFormat('en-US', {maximumFractionDigits:3});
  const usd = new Intl.NumberFormat('en-US', {minimumFractionDigits:2, maximumFractionDigits:2});
  function read(el, places) {
    const raw = el.value.trim();
    if (!raw) return null;
    const pattern = places ? new RegExp('^[0-9]{1,8}(?:[.][0-9]{1,' + places + '})?$') : /^[0-9]{1,8}$/;
    if (!pattern.test(raw)) return NaN;
    return Number(raw);
  }
  function show() {
    const isMT = unit.value === 'mt';
    const count = read(qty, isMT ? 3 : 0);
    const freight = read(fee, 2);
    const valid = Number.isFinite(count) && count > 0;
    const priceOK = freight === null || Number.isFinite(freight);
    use.disabled = !valid || !priceOK;
    qty.setAttribute('aria-invalid', String(!valid && count !== null));
    fee.setAttribute('aria-invalid', String(!priceOK));
    const err = get('error');
    err.textContent = !valid && count !== null ?
      (isMT ? 'Enter positive tonnes with up to three decimals, e.g. 2.5. Omit thousands separators.' : 'Enter a positive whole number without separators.') :
      !priceOK ? 'Enter total freight in USD with up to two decimals, without thousands separators.' : '';
    const packs = blocks ? (unit.value === 'cartons' ? count : Math.ceil(count / 18)) :
      (isMT ? Math.ceil(Math.round(count * 1000) / 25) : count);
    const net = blocks ? packs * 18 : packs / 40;
    get('packs').textContent = valid ? num.format(packs) : '—';
    get('net').textContent = valid ? num.format(net) : '—';
    get('rate').textContent = valid && priceOK && freight !== null ? '$' + usd.format(freight / net) : '—';
    const rounded = valid && ((isMT && net !== count) || (unit.value === 'pieces' && net !== count));
    get('notice').textContent = rounded ? 'Rounded up to full ' + (blocks ? 'cartons.' : 'bags.') + ' Your inquiry will show both requested and packed quantities.' : '';
    const conflict = grade && grade.value && spec.value.trim() && spec.value.trim() !== grade.value;
    replace.hidden = !conflict;
    replace.disabled = use.disabled;
    use.textContent = conflict ? 'Keep my requirement · update quantity ↓' :
      grade && grade.value ? (draft.value.trim() ? 'Update grade and quantity ↓' : 'Use this grade and quantity ↓') :
      draft.value.trim() ? 'Update inquiry quantity ↓' : 'Use this quantity in my inquiry ↓';
    return {packs, net, count, rounded};
  }
  function track(key) {
    try { if (typeof window.clarity === 'function') window.clarity('event', key); } catch (_) {}
  }
  function useQuantity(overwrite) {
    const v = show();
    if (use.disabled) return;
    const value = blocks ? v.net + ' pcs (' + v.packs + ' x 18)' : v.net + ' MT (' + v.packs + ' x 25 kg)';
    draft.value = v.rounded ? (blocks ?
      v.count + ' pcs requested (full cartons: ' + v.packs + ' x 18 = ' + v.net + ' pcs)' :
      v.count + ' MT requested (full bags: ' + v.packs + ' x 25 kg = ' + v.net + ' MT)') : value;
    if (grade && grade.value && (!spec.value.trim() || overwrite)) spec.value = grade.value;
    draft.dispatchEvent(new Event('input', {bubbles:true}));
    show();
    track('packing_quantity_applied');
    const target = spec.value.trim() ? port : spec;
    target.focus({preventScroll:true});
    document.getElementById('contact').scrollIntoView({block:'start'});
  }
  box.addEventListener('input', show);
  draft.addEventListener('input', show);
  unit.addEventListener('change', show);
  spec.addEventListener('input', show);
  if (grade) grade.addEventListener('change', show);
  use.addEventListener('click', () => useQuantity(false));
  replace.addEventListener('click', () => useQuantity(true));
  get('clear').addEventListener('click', function () {
    qty.value = ''; fee.value = ''; unit.selectedIndex = 0;
    if (grade) grade.selectedIndex = 0;
    show(); qty.focus();
  });
  document.querySelectorAll('[data-pick-grade]').forEach(function (button) {
    button.hidden = false;
    button.addEventListener('click', function () {
      grade.value = button.dataset.pickGrade;
      show();
      qty.focus({preventScroll:true});
      box.scrollIntoView({block:'start'});
    });
  });
  window.addEventListener('pageshow', show);
  box.querySelector('[data-fields]').hidden = false;
  show();
}());