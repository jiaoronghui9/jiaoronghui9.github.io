'use strict';
(function () {
  document.documentElement.classList.replace('no-js', 'js');
  var toggle = document.querySelector('.mobile-toggle');
  var links = document.getElementById('navLinks');
  if (!toggle || !links) return;
  function setMenu(open) {
    links.classList.toggle('active', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  toggle.addEventListener('click', function () {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });
  links.addEventListener('click', function (event) {
    if (event.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', function (event) {
    if (!event.target.closest('nav')) setMenu(false);
  });
  var desktop = window.matchMedia('(min-width: 1025px)');
  desktop.addEventListener('change', function () { setMenu(false); });
}());

// Keep the floating shortcut clear of the controls and results below it.
(function () {
  const shortcut = document.querySelector('a.wa-float');
  if (!shortcut || !('IntersectionObserver' in window)) return;
  const controls = document.querySelectorAll(
    'main a:not(.wa-float), main summary, main button, main .rfq, main .tx-box, ' +
    'main .carbon-compare > div, main .buying-grid article, main figcaption'
  );
  let watcher;
  function watchCorner() {
    if (watcher) watcher.disconnect();
    const bounds = shortcut.getBoundingClientRect();
    const top = Math.max(0, Math.floor(bounds.top) - 6);
    const left = Math.max(0, Math.floor(bounds.left) - 6);
    const blocked = new Set();
    watcher = new IntersectionObserver((entries, observer) => {
      if (watcher !== observer) return;
      for (const item of entries) {
        if (item.isIntersecting) blocked.add(item.target);
        else blocked.delete(item.target);
      }
      shortcut.style.visibility = blocked.size ? 'hidden' : '';
    }, {rootMargin: '-' + top + 'px 0px 0px -' + left + 'px'});
    controls.forEach(el => watcher.observe(el));
  }
  watchCorner();
  window.addEventListener('resize', watchCorner);
}());
