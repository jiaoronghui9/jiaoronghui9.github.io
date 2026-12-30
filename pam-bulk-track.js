'use strict';

(function () {
  var page = document.querySelector('[data-inquiry-page]');
  if (!page) return;

const raw = new URLSearchParams(location.search);
  const marked = input => input.getAll('txc_qa').includes('1') ||
    ['utm_source','utm_medium','utm_campaign','utm_content'].some(k => input.getAll(k).some(v => /^(qa|test|internal|testing)$/i.test(v.trim())));
  let qa = marked(raw);
  try {
    const r = new URL(document.referrer);
    if (r.origin === location.origin && marked(r.searchParams)) qa = true;
  } catch (_) {}
  // Explicit QA mode on this page. Do not load the live tag or open contact apps.
  if (qa) {
    // Also keep the page's existing packing event out of the collector.
    window.clarity = function (verb, key) {
      if (verb === 'event' && key === 'packing_quantity_applied') {
        window.dispatchEvent(new CustomEvent('txc:bulk-qa',{detail:{event:key,tags:{traffic_type:'test',inquiry_product:'bulk-pam'}}}));
      }
    };
    const prevent = event => {
      const a = event.target.closest('a[href]');
      if (!a) return;
      if (a.protocol === 'mailto:' || a.hostname === 'wa.me' ||
        (a.pathname !== location.pathname && !a.getAttribute('href').startsWith('#'))) event.preventDefault();
    };
    document.addEventListener('click', prevent, true);
    document.addEventListener('auxclick', prevent, true);
    document.addEventListener('contextmenu', prevent, true);
  }
  if (!qa) {
'use strict';
// Preserve the existing homepage Clarity project. Local previews never send visits.
(function () {
  if (location.protocol !== 'https:' ||
      !['taixinchang.com', 'www.taixinchang.com'].includes(location.hostname)) return;
  (function (c, l, a, r, i, t, y) {
    c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
    t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
    y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
  }(window, document, 'clarity', 'script', 'yiyclz4nld'));
}());

  }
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
    if (!qa) sessionStorage.setItem(storageKey, saved);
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
    '/powdered-coal-activated-carbon.html', '/coconut-shell-activated-carbon.html',
    '/technical-guides.html',
    '/ro-antiscalant.html',
    '/slow-tailings-settling-pam.html',
    '/wet-filter-press-cake.html',
    '/textile-wastewater-color-after-coagulation.html',
    '/pam-molecular-weight-charge-density.html',
    '/coconut-shell-vs-coal-carbon-water-filters.html',
    '/ro-scale-hardness-silica-antiscalant.html'
  ]);
  if (!qa) document.querySelectorAll('a[href]').forEach(function (link) {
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
// Only public, known page paths may leave this closure. Never keep a URL or a draft.
  const here = '/pam-bulk-supplier.html';
  const cleanPath = path => path === '/index.html' ? '/' : (attributedPaths.has(path) ? path : 'unknown');
  const prior = internal ? cleanPath(referrer.pathname) : 'none';
  const entryKey = 'txc:bulk-pam:entry:v1';
  function landing() {
    const reload = window.performance?.getEntriesByType?.('navigation')?.[0]?.type;
    if (reload === 'reload' || reload === 'back_forward') {
      try {
        const cached = JSON.parse(sessionStorage.getItem(entryKey));
        if (cached && cached.key && cached.key === window.navigation?.currentEntry?.key &&
            ['external','direct','same_tab','referrer_only','unresolved'].includes(cached.basis)) {
          return {path:cleanPath(cached.path), basis:cached.basis};
        }
      } catch (_) {}
    }
    if (!internal) return {path:here, basis:referrer ? 'external' : 'direct'};
    // Walk the contiguous, same-origin portion of this tab, never any cross-site history.
    // A prior off-site hop or an unsupported browser can make the original page unknowable.
    try {
      const nav = window.navigation;
      const current = nav.currentEntry;
      const entries = nav.entries();
      let i = current.index - 1;
      while (i >= 0 && entries[i].sameDocument) i--;
      if (i >= 0 && prior !== 'unknown' && cleanPath(new URL(entries[i].url).pathname) === prior) {
        let first = prior;
        for (; i >= 0; i--) {
          const u = new URL(entries[i].url);
          if (u.origin !== location.origin || cleanPath(u.pathname) === 'unknown') return {path:'unknown',basis:'unresolved'};
          first = cleanPath(u.pathname);
        }
        return {path:first, basis:'same_tab'};
      }
    } catch (_) {}
    // A referrer alone is not proof of the first page in a multi-step visit.
    return {path:'unknown',basis:prior === 'unknown' ? 'unresolved' : 'referrer_only'};
  }
  const first = landing();
  function rememberEntry() {
    try {
      const key = window.navigation?.currentEntry?.key;
      if (key && !qa) sessionStorage.setItem(entryKey, JSON.stringify({key, path:first.path, basis:first.basis}));
    } catch (_) {}
  }
  rememberEntry();
  window.addEventListener('hashchange', rememberEntry);

  function record(kind, field, placement, application) {
    if (typeof window.clarity !== 'function' && !qa) return;
    const channel = kind === 'wa_click' ? 'wa' : kind === 'email_click' ? 'email' : 'webmail';
    const tags = {
      first_landing_page:first.path, landing_basis:first.basis, previous_site_page:prior,
      inquiry_page:here, inquiry_product:'bulk-pam', inquiry_source:source,
      inquiry_medium:campaign.utm_medium || 'none', inquiry_campaign:attributionCampaign,
      inquiry_content:campaign.utm_content || 'none', traffic_type:qa ? 'test' : 'visitor'
    };
    if (kind !== 'bulk_pam_view') {
      tags.inquiry_placement = placement;
      tags.inquiry_context = [channel,'bulk-pam',application,source].join('|');
      if (guide) tags.inquiry_guide = guide;
    }
    if (field) tags.webmail_field = field;
    if (qa) {
      window.dispatchEvent(new CustomEvent('txc:bulk-qa', {detail:{event:kind, tags}}));
      return;
    }
    try {
      for (const key of Object.keys(tags)) window.clarity('set', key, tags[key]);
      window.clarity('event', kind);
    } catch (_) { /* Contact options also work without analytics. */ }
  }
  const where = el => el.closest('.contact') ? 'contact' : el.classList.contains('wa-float') ?
    'floating' : el.closest('.hero, .page-hero') ? 'hero' : 'page';
  const app = applications.has(route) ? route : 'general';
  record('bulk_pam_view', null, null, app);
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href^="https://wa.me/8619937378850?"],a[data-inquiry-product="bulk-pam"][href^="mailto:sales@taixinchang.com?"]');
    if (!link) return;
    record(link.protocol === 'mailto:' ? 'email_click' : 'wa_click', null, where(link), app);
  }, true);
  document.addEventListener('txc:bulk-webmail', event => {
    const {action, field} = event.detail || {};
    if (!event.target.matches('button.webmail-open') || !['open','copy_success','copy_fallback'].includes(action)) return;
    if (action !== 'open' && !['address','subject','message'].includes(field)) return;
    record('webmail_' + action, action === 'open' ? null : field, where(event.target), app);
  });
}());
