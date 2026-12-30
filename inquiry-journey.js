'use strict';

(function () {
  var page = document.querySelector('[data-inquiry-page]');
  if (!page) return;

  var keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
  var storageKey = 'txc-inquiry-journey';
  var sourceAliases = new Map([
    ['fb', 'facebook'], ['facebook', 'facebook'], ['li', 'linkedin'], ['linkedin', 'linkedin'],
    ['google', 'google'], ['bing', 'bing'], ['whatsapp', 'whatsapp'], ['email', 'email'], ['newsletter', 'newsletter']
  ]);
  var allowed = {
    utm_medium: ['social', 'organic_social', 'paid_social', 'organic', 'referral', 'email', 'cpc'],
    utm_campaign: ['pac-quote-202612', 'pac_powder_quote_202612', 'dec2026_product_videos', 'activated_carbon_forms', 'water_treatment_pam', 'water_treatment_chemicals', 'site_inquiry_202612', 'buyer_guides'],
    utm_content: ['product_post', 'company_profile', 'pac_powder_post', 'pellet_crushed', 'honeycomb', 'pam', 'home_quote', 'bulk_pam', 'pellet', 'pac_28', 'granular_carbon']
  };
  var applications = new Set(['wastewater-coagulation', 'sludge-dewatering', 'filter-media-replacement', 'industrial-pac', 'drinking-water', 'distributor']);
  var products = new Set([
    'water-treatment', 'activated-carbon', 'bulk-pam', 'pac-powder', 'cationic-pam', 'crushed-carbon', 'pellet-carbon', 'honeycomb-carbon',
    'anionic-pam', 'nonionic-pam', 'pac-liquid', 'pac', 'pac-pam',
    'pfs', 'pafc', 'sodium-acetate', 'sodium-acetate-trihydrate',
    'briquetted-carbon', 'powdered-carbon', 'coconut-carbon', 'sodium-hypochlorite'
  ]);
  var inquiryGuides = new Set(['pac-dosage', 'pac-pam-selection', 'sodium-acetate-cost', 'slow-tailings-settling-pam', 'wet-filter-press-cake', 'textile-wastewater-color-after-coagulation', 'pam-molecular-weight-charge-density', 'coconut-shell-vs-coal-carbon-water-filters', 'ro-scale-hardness-silica-antiscalant', 'cold-water-pac-flocculation', 'liquid-pac-dose-after-delivery', 'milky-oily-wastewater-after-skimming', 'high-total-phosphorus-low-orthophosphate', 'pafc-floc-size-short-filter-runs', 'coal-washery-pam-after-feed-change', 'pam-price-per-dry-tonne', 'carbon-filter-pressure-drop-after-refill', 'activated-carbon-makeup-after-reactivation', 'voc-spikes-carbon-adsorber-shift-change', 'honeycomb-carbon-high-voc-after-replacement', 'powdered-activated-carbon-earthy-odor', 'ro-pressure-drop-after-polymer-change', 'cooling-tower-deposits-after-blowdown-reduction', 'steel-coupons-copper-alloy-corrosion', 'wastewater-foam-returns-after-defoamer', 'paper-machine-drainage-entrained-air', 'coating-craters-pinholes-after-defoaming', 'high-total-nitrogen-sodium-acetate']);

  function campaignFrom(params) {
    var source = (params.get('utm_source') || '').toLowerCase();
    var tagged = {};
    if (source) tagged.utm_source = sourceAliases.get(source) || 'other';
    keys.filter(function (key) { return key !== 'utm_source'; }).forEach(function (key) {
      var value = params.get(key);
      if (allowed[key].includes(value)) tagged[key] = value;
    });
    return tagged;
  }

  function referrerSource(referrer) {
    if (!referrer) return 'direct';
    var host = referrer.hostname;
    if (/(?:^|\.)google\.(?:com|[a-z]{2}|com\.[a-z]{2}|co\.[a-z]{2})$/.test(host)) return 'google';
    if (/(?:^|\.)bing\.com$/.test(host)) return 'bing';
    if (/(?:^|\.)facebook\.com$/.test(host) || host === 'fb.com') return 'facebook';
    if (/(?:^|\.)linkedin\.com$/.test(host)) return 'linkedin';
    return referrer.origin === location.origin ? 'direct' : 'referral';
  }

  var params = new URLSearchParams(location.search);
  var referrer = null;
  try { if (document.referrer) referrer = new URL(document.referrer); } catch (_) {}
  var campaign = campaignFrom(params);
  var internal = referrer && referrer.origin === location.origin;
  var sourceHint = params.get('inquiry_source');
  var linkedGuide = params.get('inquiry_guide');
  var guide = page.dataset.inquiryGuide || (internal && inquiryGuides.has(linkedGuide) ? linkedGuide : '');
  var knownReferrals = new Set(['google', 'bing', 'facebook', 'linkedin', 'referral']);
  var isTagged = keys.some(function (key) { return params.has(key); });
  try {
    if (!isTagged && internal) {
      var previous = new URLSearchParams(sessionStorage.getItem(storageKey) || '');
      campaign = campaignFrom(previous);
      if (!sourceHint) sourceHint = previous.get('inquiry_source');
    }
  } catch (_) {}
  var source = campaign.utm_source || (internal && knownReferrals.has(sourceHint) ? sourceHint : referrerSource(referrer));
  try {
    var saved = new URLSearchParams(campaign);
    saved.set('inquiry_source', source);
    sessionStorage.setItem(storageKey, saved);
  } catch (_) {
    // The internal links carry these public campaign labels independently of storage.
  }

  var attributedPaths = new Set([
    '/', '/index.html', '/pam-bulk-supplier.html', '/honeycomb-activated-carbon.html',
    '/pellet-activated-carbon.html', '/polyaluminum-chloride-powder.html', '/cationic-polyacrylamide.html',
    '/coal-based-activated-carbon.html', '/anionic-polyacrylamide.html',
    '/nonionic-polyacrylamide.html', '/polyaluminum-chloride-liquid.html',
    '/pac-dosage-calculation.html', '/pac-vs-pam-flocculant-selection.html',
    '/polyferric-sulfate.html', '/poly-aluminum-ferric-chloride.html',
    '/sodium-acetate.html', '/sodium-acetate-trihydrate.html',
    '/sodium-acetate-carbon-source-cost.html', '/sodium-hypochlorite.html',
    '/crushed-coal-activated-carbon.html', '/briquetted-coal-activated-carbon.html',
    '/powdered-coal-activated-carbon.html', '/coconut-shell-activated-carbon.html'
  ]);
  document.querySelectorAll('a[href]').forEach(function (link) {
    if (link.origin !== location.origin || link.getAttribute('href').charAt(0) === '#' ||
        (!link.hasAttribute('data-inquiry-route') && !link.hasAttribute('data-inquiry-guide-link') &&
         !attributedPaths.has(link.pathname))) return;
    var target = new URL(link.href);
    Object.keys(campaign).forEach(function (key) { target.searchParams.set(key, campaign[key]); });
    if (knownReferrals.has(source)) target.searchParams.set('inquiry_source', source);
    if (guide) target.searchParams.set('inquiry_guide', guide);
    link.href = target.href;
  });

  var attributionCampaign = campaign.utm_campaign || (params.has('utm_campaign') ? 'other' : 'none');
  var route = params.get('application');
  var defaultApplication = 'general';
  // Keep historical PAC reports and the cross-site attribution on one campaign list.
  if (page.dataset.inquiryProduct === 'pac-powder' && typeof window.clarity === 'function') {
    try {
      window.clarity('set', 'utm_source', campaign.utm_source || 'untagged');
      window.clarity('set', 'utm_campaign', attributionCampaign);
      window.clarity('set', 'landing_product', 'pac-powder');
      window.clarity('event', 'page_view');
    } catch (_) {}
  }

  if (page.dataset.inquiryPage === 'home') {
    var applicationEvents = {
      'wastewater-coagulation': { product: 'pac-powder', event: 'application_wastewater_coagulation_click' },
      'sludge-dewatering': { product: 'cationic-pam', event: 'application_sludge_dewatering_click' },
      'filter-media-replacement': { product: 'crushed-carbon', event: 'application_filter_media_replacement_click' }
    };

    document.addEventListener('click', function (event) {
      var link = event.target.closest('a[data-inquiry-route]');
      if (!link || typeof window.clarity !== 'function') return;
      var application = link.dataset.inquiryRoute;
      if (!Object.prototype.hasOwnProperty.call(applicationEvents, application)) return;
      var entry = applicationEvents[application];
      try {
        window.clarity('set', 'application_context', [entry.product, application, source].join('|'));
        window.clarity('set', 'application_campaign', attributionCampaign);
        window.clarity('event', entry.event);
      } catch (_) {
        // A tracking failure should not affect the application link.
      }
    }, true);
  }

  document.addEventListener('click', function (event) {
    var link = event.target.closest('a[href^="https://wa.me/8619937378850?"], a[href="mailto:sales@taixinchang.com"], a[data-inquiry-product][href^="mailto:sales@taixinchang.com?"]');
    if (!link || typeof window.clarity !== 'function') return;
    var channel = link.protocol === 'mailto:' ? 'email' : 'wa';
    var product = products.has(link.dataset.inquiryProduct) ? link.dataset.inquiryProduct : page.dataset.inquiryProduct;
    if (page.dataset.inquiryPage === 'carbon-catalog' && !product) return;
    var application = applications.has(link.dataset.inquiryApplication) ? link.dataset.inquiryApplication : applications.has(route) ? route : defaultApplication;
    try {
      window.clarity('set', 'inquiry_context', [channel, product, application, source].join('|'));
      window.clarity('set', 'inquiry_campaign', attributionCampaign);
      window.clarity('set', 'inquiry_content', campaign.utm_content || 'none');
      window.clarity('set', 'inquiry_placement', link.closest('.contact') ? 'contact' :
        link.classList.contains('wa-float') ? 'floating' : link.closest('.hero, .page-hero') ? 'hero' : 'page');
      if (guide) window.clarity('set', 'inquiry_guide', guide);
      window.clarity('event', channel + '_click');
    } catch (_) {
      // A tracking failure should not affect the contact link.
    }
  }, true);
}());
