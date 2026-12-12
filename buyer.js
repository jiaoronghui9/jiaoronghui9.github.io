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
