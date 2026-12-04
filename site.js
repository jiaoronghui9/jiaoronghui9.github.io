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

// Keep only the published campaign labels used in inquiry links.
(function () {
  var storageKey = 'txc-inquiry-campaign';
  var allowedValues = {
    utm_medium: ['social', 'organic_social', 'paid_social'],
    utm_campaign: ['dec2026_product_videos', 'activated_carbon_forms', 'water_treatment_pam', 'water_treatment_chemicals'],
    utm_content: ['pellet_crushed', 'honeycomb', 'pam', 'product_post', 'company_profile']
  };
  var platformNames = new Map([
    ['facebook', 'facebook'], ['fb', 'facebook'],
    ['linkedin', 'linkedin'], ['li', 'linkedin']
  ]);
  var current = new URLSearchParams(location.search);

  function approvedCampaign(params) {
    var source = platformNames.get((params.get('utm_source') || '').toLowerCase());
    if (!source) return {};

    var result = { utm_source: source };
    Object.entries(allowedValues).forEach(function (entry) {
      var key = entry[0];
      var value = params.get(key);
      if (entry[1].includes(value)) result[key] = value;
    });
    return result;
  }

  var campaign = approvedCampaign(current);
  // Session storage keeps the same-tab campaign across internal pages.
  try {
    if (current.has('utm_source')) {
      if (campaign.utm_source) {
        sessionStorage.setItem(storageKey, new URLSearchParams(campaign).toString());
      } else {
        sessionStorage.removeItem(storageKey);
      }
    } else {
      campaign = approvedCampaign(new URLSearchParams(sessionStorage.getItem(storageKey) || ''));
    }
  } catch {
    // The landing page and the product quote links also work without storage.
  }

  if (!campaign.utm_source) return;
  document.querySelectorAll('form input[name="source_page"]').forEach(function (sourceField) {
    Object.entries(campaign).forEach(function (entry) {
      var input = document.createElement('input');
      input.type = 'hidden';
      input.name = entry[0];
      input.value = entry[1];
      sourceField.form.append(input);
    });
  });

  document.querySelectorAll('a[data-inquiry-product]').forEach(function (link) {
    var target = new URL(link.href);
    Object.entries(campaign).forEach(function (entry) {
      target.searchParams.set(entry[0], entry[1]);
    });
    link.href = target.href;
  });
}());

(function () {
  var selected = new URLSearchParams(location.search).get('product');
  var form = document.querySelector('.catalog-page #contact form');
  var product = form && form.elements.namedItem('product');
  if (!product || !['pellet-activated-carbon', 'crushed-coal-carbon', 'honeycomb-activated-carbon'].includes(selected)) return;

  product.value = selected;
}());
