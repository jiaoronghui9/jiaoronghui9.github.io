'use strict';

(function () {
  var page = document.querySelector('[data-pac-contact-mode]');
  if (!page) return;
  var sources = ['facebook', 'linkedin', 'google', 'bing', 'whatsapp', 'newsletter', 'email'];
  var campaigns = ['pac-quote-202612', 'pac_powder_quote_202612', 'water_treatment_chemicals', 'dec2026_product_videos'];

  var storageKey = 'txc-inquiry-campaign';
  var sourceAliases = new Map([['fb', 'facebook'], ['facebook', 'facebook'], ['li', 'linkedin'], ['linkedin', 'linkedin']]);

  function readCampaign(params) {
    var source = params.get('utm_source') || '';
    var campaign = params.get('utm_campaign') || '';
    var label = /^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,99}$/;
    if (!label.test(source)) return {};
    return {
      utm_source: sourceAliases.get(source.toLowerCase()) || source,
      utm_campaign: label.test(campaign) ? campaign : ''
    };
  }

  var params = new URLSearchParams(window.location.search);
  var campaign = readCampaign(params);
  try {
    if (params.has('utm_source')) {
      if (campaign.utm_source) sessionStorage.setItem(storageKey, new URLSearchParams(campaign).toString());
      else sessionStorage.removeItem(storageKey);
    } else {
      campaign = readCampaign(new URLSearchParams(sessionStorage.getItem(storageKey) || ''));
    }
  } catch (_) {
    // Direct campaign links also work when browser storage is disabled.
  }

  function trackingValue(value, known, fallback) {
    if (!value) return fallback;
    return known.includes(value) ? value : 'other';
  }

  function clarity() {
    if (typeof window.clarity !== 'function') return;
    try {
      window.clarity.apply(window, arguments);
    } catch (_) {
      // Analytics must not affect the inquiry form.
    }
  }

  clarity('set', 'utm_source', trackingValue(campaign.utm_source, sources, 'untagged'));
  clarity('set', 'utm_campaign', trackingValue(campaign.utm_campaign, campaigns, 'none'));
  clarity('set', 'landing_product', 'pac-powder');
  clarity('event', 'page_view');

  document.querySelectorAll('a[href^="https://wa.me/"]').forEach(function (link) {
    link.addEventListener('click', function () {
      clarity('event', 'wa_click');
    });
  });

}());
