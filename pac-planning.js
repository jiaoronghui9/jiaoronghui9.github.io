'use strict';
// Buyer-side estimates only. No persistence, requests or analytics calls.
(function () {
  const byId = id => document.getElementById(id);
  const priceBox = byId('pac-price-tool');
  const doseBox = byId('powder-estimate');
  const planner = byId('shipment-tool');
  if (!priceBox || !doseBox || !planner || typeof BigInt !== 'function') return;

  // Six decimal places are kept as integers so an exact full bag never rounds up.
  const scale = BigInt(1000000);
  function decimal(input, integer) {
    const raw = input.value.trim();
    const format = integer ? /^[0-9]{1,4}$/ : /^(?:[0-9]{1,9}(?:[.][0-9]{1,6})?|[.][0-9]{1,6})$/;
    let value = null;
    if (format.test(raw)) {
      const [whole, fraction = ''] = raw.split('.');
      value = BigInt(whole || '0') * (integer ? BigInt(1) : scale) +
        (integer ? BigInt(0) : BigInt(fraction.padEnd(6, '0')));
    }
    const valid = value !== null && value > 0;
    input.setAttribute('aria-invalid', String(raw !== '' && !valid));
    return valid ? value : null;
  }
  const pretty = new Intl.NumberFormat('en-US', {maximumFractionDigits: 0});
  function display(value, unit, places) {
    if (value === null) return '—';
    const factor = BigInt(10) ** BigInt(places);
    const count = (value * factor + unit / BigInt(2)) / unit;
    if (!count) return '<0.' + '0'.repeat(places - 1) + '1';
    const rest = (count % factor).toString().padStart(places, '0').replace(/0+$/, '');
    return pretty.format(count / factor) + (rest ? '.' + rest : '');
  }
  const price = byId('pac-price');
  const unit = byId('pac-unit');
  const weights = {kg: 1, bag: 25, mt: 1000};
  function prices() {
    const amount = decimal(price, false);
    byId('price-error').textContent = price.getAttribute('aria-invalid') === 'true'
      ? 'Enter a positive price with up to 9 digits and 6 decimal places.' : '';
    for (const field of priceBox.querySelectorAll('[data-price]')) {
      const weight = weights[field.dataset.price];
      field.textContent = amount === null ? '—' :
        display(amount * BigInt(weight), scale * BigInt(weights[unit.value]), 9);
    }
  }
  price.addEventListener('input', prices);
  unit.addEventListener('change', prices);
  byId('price-reset').addEventListener('click', () => {
    price.value = '';
    unit.value = 'bag';
    prices();
    price.focus();
  });
  const dose = byId('powder-dose');
  const flow = byId('powder-flow');
  const days = byId('powder-days');
  const use = byId('dose-apply');
  const quantity = planner.querySelector('[data-plan="qty"]');
  const packUnit = planner.querySelector('[data-plan="unit"]');
  const basis = scale * scale * BigInt(1000);
  const bagWeight = BigInt(25) * basis;
  function consumption() {
    const d = decimal(dose, false), f = decimal(flow, false), n = decimal(days, true);
    const daily = d && f ? d * f : null;
    const total = daily && n ? daily * n : null;
    const count = total ? (total + bagWeight - BigInt(1)) / bagWeight : null;
    const limit = count > BigInt(99999999);
    const bad = doseBox.querySelector('[aria-invalid="true"]');
    byId('dose-error').textContent = bad === days ? 'Enter 1 to 9,999 whole operating days without a comma.' :
      bad ? 'Use positive numbers with up to 9 digits and 6 decimal places. Omit commas.' :
      limit ? 'This estimate exceeds the packing calculator limit. Use a shorter planning period.' : '';
    doseBox.querySelector('[data-dose="daily"]').textContent = display(daily, basis, 6);
    doseBox.querySelector('[data-dose="period"]').textContent = display(total, basis, 6);
    doseBox.querySelector('[data-dose="bags"]').textContent = count === null ? '—' : pretty.format(count);
    byId('dose-rounding').textContent = count && total % bagWeight ?
      'Rounded up to whole bags. Packed weight is ' + pretty.format(count * BigInt(25)) + ' kg.' : '';
    use.disabled = !count || limit || !quantity || !packUnit || planner.querySelector('[data-fields]').hidden;
    use.textContent = quantity && quantity.value.trim() ? 'Replace quantity in calculator ↓' : 'Use bags in calculator ↓';
    return count;
  }
  doseBox.addEventListener('input', consumption);
  byId('dose-reset').addEventListener('click', () => {
    dose.value = flow.value = days.value = '';
    consumption();
    dose.focus();
  });
  // Only a deliberate click updates the existing packing calculator. The buyer
  // still reviews the quantity and chooses whether to use it in a quote.
  use.addEventListener('click', () => {
    const count = consumption();
    if (use.disabled) return;
    packUnit.value = 'bags';
    quantity.value = count.toString();
    quantity.dispatchEvent(new Event('input', {bubbles: true}));
    quantity.focus({preventScroll: true});
    planner.scrollIntoView({block: 'start'});
  });
  planner.addEventListener('input', consumption);
  planner.querySelector('[data-plan="clear"]').addEventListener('click', consumption);
  function revealEstimate() {
    if (location.hash === '#pac-consumption') byId('pac-consumption').open = true;
  }
  window.addEventListener('hashchange', revealEstimate);
  document.querySelectorAll('a[href="#pac-consumption"]').forEach(a => a.addEventListener('click', () => {
    byId('pac-consumption').open = true;
  }));
  window.addEventListener('pageshow', () => { prices(); consumption(); });
  prices();
  consumption();
  priceBox.hidden = doseBox.hidden = false;
  revealEstimate();
}());
