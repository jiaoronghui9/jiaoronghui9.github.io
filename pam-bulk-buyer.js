'use strict';
// Optional local draft. No form submission, storage or analytics payload.
(function () {
  const panel = document.querySelector('.rfq');
  if (!panel) return;
  const fields = Array.from(panel.querySelectorAll('input'));
  const product = document.querySelector('[data-inquiry-page]').dataset.inquiryProduct;
  const links = Array.from(document.querySelectorAll('a[href^="mailto:sales@taixinchang.com"], a[href^="https://wa.me/8619937378850?"]'))
    .filter(a => !a.dataset.inquiryApplication && (!a.dataset.inquiryProduct || a.dataset.inquiryProduct === product));
  if (!links.length) return;
  const fallback = links.map(a => a.href);
  function refresh() {
    const lines = fields.filter(f => f.value.trim()).map(f => f.dataset.field + ': ' + f.value.trim());
    const intro = 'Hello Taixinchang, I found your website and would like a quote for ' + panel.dataset.label + '.';
    links.forEach(function (a, i) {
      if (!lines.length) { a.href = fallback[i]; return; }
      const url = new URL(fallback[i]);
      const isMail = url.protocol === 'mailto:';
      const body = [intro, ...lines].join(isMail ? '\r\n' : '\n');
      url.searchParams.set(isMail ? 'body' : 'text', body);
      a.href = url.href.replace(/\+/g, '%20');
    });
  }
  panel.addEventListener('input', refresh);
  window.addEventListener('pageshow', refresh);
  panel.hidden = false;
}());

// Webmail fallback. Read the current mailto draft only when the buyer asks.
(function () {
  if (typeof document.createElement('dialog').showModal !== 'function') return;
  const address = 'sales@taixinchang.com';
  function add(parent, tag, text) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    parent.append(el);
    return el;
  }
  function show(link, trigger) {
    const url = new URL(link.href);
    if (url.protocol !== 'mailto:' || url.pathname !== address) return;
    function report(action, field) {
      trigger.dispatchEvent(new CustomEvent('txc:bulk-webmail', {bubbles:true,detail:{action,field}}));
    }
    const panel = document.createElement('dialog');
    panel.className = 'webmail-dialog';
    panel.setAttribute('aria-labelledby', 'webmail-title');
    panel.setAttribute('aria-describedby', 'webmail-help');
    panel.setAttribute('data-clarity-mask', 'true');
    const header = add(panel, 'div');
    add(header, 'h2', 'Use webmail').id = 'webmail-title';
    const close = add(header, 'button', 'Close');
    close.type = 'button';
    close.autofocus = true;
    close.addEventListener('click', () => panel.close());
    add(panel, 'p', 'Copy each field into a new email. Review and send it in your mail service.').id = 'webmail-help';
    const fields = [
      ['To', address, 'address'],
      ['Subject', url.searchParams.get('subject'), 'subject'],
      ['Message', url.searchParams.get('body'), 'message']
    ];
    let action = 0;
    for (const [label, value, name] of fields) {
      if (!value) continue;
      const row = add(panel, 'section');
      const key = 'webmail-' + name;
      add(row, 'label', label).htmlFor = key;
      const button = add(row, 'button', 'Copy ' + name);
      button.type = 'button';
      const input = add(row, 'textarea');
      input.id = key;
      input.value = value;
      input.rows = name === 'message' ? 7 : name === 'subject' ? 2 : 1;
      input.autocomplete = 'off';
      input.spellcheck = false;
      input.readOnly = true;
      button.addEventListener('click', async () => {
        const id = ++action;
        note.textContent = '';
        try {
          await navigator.clipboard.writeText(input.value);
          report('copy_success', name);
          if (id === action && panel.open) note.textContent = label + ' copied. Nothing has been sent.';
        } catch (_) {
          if (id !== action || !panel.open) return;
          input.focus();
          input.select();
          report('copy_fallback', name);
          note.textContent = 'Copy the selected text manually. Nothing has been sent.';
        }
      });
    }
    const note = add(panel, 'p', 'Nothing has been sent.');
    note.setAttribute('role', 'status');
    panel.addEventListener('close', () => {
      panel.remove();
      trigger.focus({preventScroll:true});
    }, {once:true});
    document.body.append(panel);
    panel.showModal();
    report('open', null);
  }
  document.querySelectorAll('main a[href^="mailto:sales@taixinchang.com?"]').forEach(link => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'webmail-open';
    button.textContent = 'Use webmail';
    button.setAttribute('aria-haspopup', 'dialog');
    button.addEventListener('click', () => show(link, button));
    // Keep the first screen intact. Offer a fallback there after a mailto click.
    if (link.closest('.hero, .page-hero')) {
      button.hidden = true;
      link.addEventListener('click', () => { button.hidden = false; });
    }
    link.parentElement.after(button);
  });
}());
