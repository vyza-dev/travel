/* ─────────────────────────────────────────────────────────────
   Marketing consent gate for Pinterest Tag + Google Tag Manager
   Pinterest Tag ID: 2613906329582
   GTM Container ID: GTM-KBRJ4CN3

   Behavior:
   - First visit → show consent banner
   - Accept → load Pinterest Tag + GTM + fire pageview + attach
     outbound-click listener (Fora / Amazon / Viator / GYG)
   - Decline → no Pinterest or GTM calls, remembered in localStorage
   - Return visits → banner hidden; load (or skip) tags based on
     stored consent

   Loaded by: all site pages via <script src="/scripts/pinterest-tag.js" defer>
   ───────────────────────────────────────────────────────────── */

(function() {
  'use strict';

  var TAG_ID = '2613906329582';
  var GTM_ID = 'GTM-KBRJ4CN3';
  var CONSENT_KEY = 'marketing_consent';

  /* ── Brand-aligned consent banner CSS (paper + ink + terracotta) ── */
  var css =
    '.av-consent-banner{position:fixed;bottom:24px;left:50%;transform:translateX(-50%);' +
    'max-width:560px;width:calc(100% - 40px);background:#F2EBD9;color:#2C1A0E;' +
    'padding:20px 24px;border-radius:8px;box-shadow:0 10px 40px rgba(44,26,14,0.25);' +
    'border:1px solid rgba(44,26,14,0.15);z-index:9999;font-family:\'Lora\',serif;' +
    'font-size:14px;line-height:1.55;}' +
    '.av-consent-banner.av-hidden{display:none;}' +
    '.av-consent-banner-text{margin-bottom:14px;}' +
    '.av-consent-banner-actions{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;}' +
    '.av-consent-btn{font-family:\'Caveat\',cursive;font-weight:700;font-size:17px;' +
    'padding:8px 20px;border-radius:4px;cursor:pointer;border:none;' +
    'transition:transform 0.15s,background 0.15s,color 0.15s,border-color 0.15s;' +
    'letter-spacing:0.3px;}' +
    '.av-consent-btn-accept{background:#C4623A;color:#fff;}' +
    '.av-consent-btn-accept:hover{background:#A84C28;transform:translateY(-1px);}' +
    '.av-consent-btn-decline{background:transparent;color:rgba(44,26,14,0.65);' +
    'border:1px solid rgba(44,26,14,0.25);}' +
    '.av-consent-btn-decline:hover{color:#2C1A0E;border-color:rgba(44,26,14,0.5);}' +
    '@media (max-width:480px){' +
      '.av-consent-banner{bottom:16px;width:calc(100% - 32px);padding:16px 20px;}' +
      '.av-consent-banner-actions{justify-content:stretch;}' +
      '.av-consent-btn{flex:1;}' +
    '}';

  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  /* ── Pinterest Tag loader (standard pattern from Pinterest docs) ── */
  function loadPinterestTag() {
    if (window.pintrk) return; /* already loaded */

    !function(e){if(!window.pintrk){window.pintrk=function(){
      window.pintrk.queue.push(Array.prototype.slice.call(arguments))};var
      n=window.pintrk;n.queue=[],n.version="3.0";var
      t=document.createElement("script");t.async=!0,t.src=e;var
      r=document.getElementsByTagName("script")[0];
      r.parentNode.insertBefore(t,r)}}("https://s.pinimg.com/ct/core.js");

    window.pintrk('load', TAG_ID);
    window.pintrk('page');
  }

  /* ── Google Tag Manager loader (standard async install) ──
     Initializes dataLayer + gtag helper, then async-loads GTM.
     Any gtag(...) or dataLayer.push(...) calls elsewhere on the page
     will queue until GTM is ready, then fire. */
  function loadGTM() {
    if (window._gtmLoaded) return;
    window._gtmLoaded = true;

    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function(){ window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    /* NOTE: gtag('config', ...) is for Google tags (G- / AW- / UA-),
       NOT for GTM container IDs. GTM container loads via the gtm.js
       script URL below — that's how it registers itself. If you add
       a G- or AW- tag inside GTM later, GTM handles its config. */

    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM_ID;
    document.head.appendChild(s);
  }

  /* ── Outbound click tracking — delegated on document so it
     catches links added dynamically too. Only fires if the tag
     is loaded (which only happens after consent). ── */
  function trackOutboundClick(e) {
    var a = e.target.closest ? e.target.closest('a') : null;
    if (!a || !a.href || !window.pintrk) return;

    var url = a.href.toLowerCase();
    var path = window.location.pathname;

    if (url.indexOf('foratravel.com') !== -1) {
      window.pintrk('track', 'lead', { lead_type: 'fora', page_path: path });
    } else if (url.indexOf('amazon.com') !== -1 || url.indexOf('amzn.to') !== -1) {
      window.pintrk('track', 'custom', { link_type: 'amazon', page_path: path });
    } else if (url.indexOf('viator.com') !== -1) {
      window.pintrk('track', 'custom', { link_type: 'viator', page_path: path });
    } else if (url.indexOf('getyourguide.com') !== -1 || url.indexOf('gyg.me') !== -1) {
      window.pintrk('track', 'custom', { link_type: 'gyg', page_path: path });
    }
  }

  function setupClickTracking() {
    document.addEventListener('click', trackOutboundClick, { capture: true });
  }

  /* ── Consent banner (first visit only) ── */
  function showBanner() {
    var banner = document.createElement('div');
    banner.className = 'av-consent-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-label', 'Cookie consent');
    banner.innerHTML =
      '<div class="av-consent-banner-text">' +
        'I use cookies to measure which stories send readers to my partners. ' +
        'Accepting lets Pinterest track your visit so I can see what&rsquo;s working. ' +
        'Declining keeps the site working exactly the same &mdash; just without the tracking.' +
      '</div>' +
      '<div class="av-consent-banner-actions">' +
        '<button type="button" class="av-consent-btn av-consent-btn-decline">Decline</button>' +
        '<button type="button" class="av-consent-btn av-consent-btn-accept">Accept</button>' +
      '</div>';
    document.body.appendChild(banner);

    banner.querySelector('.av-consent-btn-accept').addEventListener('click', function() {
      try { localStorage.setItem(CONSENT_KEY, 'accepted'); } catch(e) {}
      banner.classList.add('av-hidden');
      loadPinterestTag();
      loadGTM();
    });

    banner.querySelector('.av-consent-btn-decline').addEventListener('click', function() {
      try { localStorage.setItem(CONSENT_KEY, 'declined'); } catch(e) {}
      banner.classList.add('av-hidden');
    });
  }

  /* ── Init ── */
  function init() {
    /* Click listener is always attached but only emits events when
       window.pintrk exists (i.e., after an accepted consent). */
    setupClickTracking();

    var consent = null;
    try { consent = localStorage.getItem(CONSENT_KEY); } catch(e) {}

    if (consent === 'accepted') {
      loadPinterestTag();
      loadGTM();
    } else if (consent !== 'declined') {
      showBanner();
    }
    /* if declined: nothing fires — no Pinterest or GTM call ever made */
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
