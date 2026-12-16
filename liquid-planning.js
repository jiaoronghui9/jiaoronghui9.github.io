'use strict';
// Plan a shipment using the buyer's own net quantities. No network or storage.
(function () {
  const section = document.getElementById('liquid-delivery');
  if (!section || typeof BigInt !== 'function') return;
  const ui = section.querySelector('[data-liquid]');
  const byId = id => document.getElementById(id);
  const method = byId('liquid-method');
  const density = byId('liquid-density');
  const groups = Array.from(ui.querySelectorAll('[data-basis]'));
  const apply = byId('liquid-apply');
  const message = byId('liquid-error');
  const draft = document.querySelector('#contact .rfq');
  const qty = draft && draft.querySelector('[data-field="Quantity"]');
  const countFormat = new Intl.NumberFormat('en-US', {maximumFractionDigits: 0});
  const scale = BigInt(1000000);
  const thousand = BigInt(1000);

  // Keep input decimal places exact. Conversions are rounded only for display.
  function number(input, places) {
    const text = input.value.trim();
    const format = places === 0 ? /^[0-9]{1,5}$/ :
      places === 3 ? /^(?:[0-9]{1,7}(?:\.[0-9]{1,3})?|\.[0-9]{1,3})$/ :
        /^(?:[0-9]{1,3}(?:\.[0-9]{1,6})?|\.[0-9]{1,6})$/;
    let value = null;
    if (format.test(text)) {
      const [whole, fraction = ''] = text.split('.');
      const scaled = BigInt(whole || '0') * scale + BigInt(fraction.padEnd(6, '0'));
      if (scaled > 0) value = scaled;
    }
    input.setAttribute('aria-invalid', String(!!text && value === null));
    return value;
  }
  function display(n, d) {
    if (n === null) return '—';
    const v = (n * scale + d / BigInt(2)) / d;
    if (!v) return '<0.000001';
    const fraction = (v % scale).toString().padStart(6, '0').replace(/0+$/, '');
    return countFormat.format(v / scale) + (fraction ? '.' + fraction : '');
  }
  function update() {
    const mode = method.value;
    const daily = mode === 'usage';
    for (const g of groups) g.hidden = g.dataset.basis !== mode;
    const [units, fill] = groups.find(g => !g.hidden).querySelectorAll('input');
    const pieces = number(units, 0);
    const perUnit = number(fill, 3);
    const rho = number(density, 6);
    const bad = [units, fill, density].find(el => el.getAttribute('aria-invalid') === 'true');
    message.textContent = !bad ? '' : bad === units ? 'Use a whole number from 1 to 99999.' :
      bad === fill ? 'Enter a positive amount with up to 7 digits and 3 decimal places. Use a decimal point and no commas.' :
      'Enter a positive density in kg/L with up to 3 digits and 6 decimal places, or leave it blank.';
    const total = !bad && pieces && perUnit ? pieces / scale * perUnit : null;
    const litres = daily ? (total && rho ? display(total, rho) : '—') : display(total, scale);
    const tonnes = daily ? display(total, scale * thousand) :
      total && rho ? display(total * rho, scale * scale * thousand) : '—';
    byId('liquid-litres').textContent = litres;
    byId('liquid-tonnes').textContent = tonnes;
    byId('liquid-hint').textContent = total && !rho ?
      (daily ? 'Add density to see litres.' : 'Add density to see net tonnes.') : '';
    apply.disabled = !total;
    apply.textContent = qty && qty.value.trim() ? 'Replace draft quantity ↓' : 'Use quantity in inquiry ↓';
    if (!total) return '';
    const n = pieces / scale;
    const label = mode === 'ibc' ? 'IBC' : daily ? 'day' : 'tanker load';
    return countFormat.format(n) + ' ' + label + (n === BigInt(1) ? '' : 's') + ' x ' +
      display(perUnit, scale) + (daily ? ' kg/day = ' : ' L = ') +
      display(total, scale) + (daily ? ' kg of solution' : ' L');
  }
  const ready = !!qty && !draft.hidden;
  apply.hidden = !ready;
  if (ready) {
    qty.addEventListener('input', update);
    apply.addEventListener('click', () => {
      const value = update();
      if (!value) return;
      qty.value = value;
      qty.dispatchEvent(new Event('input', {bubbles: true}));
      const target = document.querySelector('#contact h2');
      target.focus({preventScroll:true});
      byId('contact').scrollIntoView({block:'start'});
    });
  }
  byId('liquid-reset').addEventListener('click', () => {
    ui.querySelectorAll('input').forEach(el => { el.value = ''; el.removeAttribute('aria-invalid'); });
    method.value = 'ibc';
    update();
    method.focus();
  });
  function enter() {
    if (location.hash === '#liquid-usage') method.value = 'usage';
    if (location.hash === '#liquid-delivery' && method.value === 'usage') method.value = 'ibc';
    update();
  }
  // A repeated shortcut to the current fragment will not fire hashchange.
  document.querySelectorAll('a[href="#liquid-usage"],a[href="#liquid-delivery"]').forEach(link => {
    link.addEventListener('click', event => {
      if (!event.ctrlKey && !event.metaKey && !event.shiftKey && link.hash === location.hash) enter();
    });
  });
  ui.addEventListener('input', update);
  method.addEventListener('change', update);
  window.addEventListener('hashchange', enter);
  window.addEventListener('pageshow', update);
  enter();
  ui.hidden = false;
  byId('liquid-manual').hidden = true;
}());
