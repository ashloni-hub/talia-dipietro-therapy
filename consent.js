/* Cookie consent banner.
 * Google Analytics and the Google Maps embed load only after the visitor clicks Accept.
 * Nothing is sent to Google before that, and Reject keeps them off.
 * The GA measurement ID comes from data-ga on this script tag.
 * The choice is stored in localStorage. Any element with [data-cookie-settings]
 * (the footer "Cookie Settings" link) reopens the banner.
 * Map iframes use data-consent-src instead of src. A sibling .map-consent
 * placeholder is hidden once the map loads. */
(function () {
  'use strict';

  var me = document.currentScript;
  var GA_ID = (me && me.getAttribute('data-ga')) || '';
  var KEY = 'site-cookie-consent';
  var loaded = false;

  function getChoice() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function setChoice(value) {
    try { localStorage.setItem(KEY, value); } catch (e) {}
  }

  function loadGoogle() {
    if (loaded) return;
    loaded = true;
    if (GA_ID) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('consent', 'default', {
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        analytics_storage: 'granted'
      });
      window.gtag('js', new Date());
      window.gtag('config', GA_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
      document.head.appendChild(s);
    }
    document.querySelectorAll('iframe[data-consent-src]').forEach(function (frame) {
      frame.src = frame.getAttribute('data-consent-src');
      frame.hidden = false;
      var ph = frame.parentNode && frame.parentNode.querySelector('.map-consent');
      if (ph) ph.hidden = true;
    });
  }

  function clearAnalyticsCookies() {
    var host = location.hostname.replace(/^www\./, '');
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (name.indexOf('_ga') === 0) {
        ['', '.' + host, host, location.hostname].forEach(function (domain) {
          document.cookie = name + '=; Max-Age=0; path=/' + (domain ? '; domain=' + domain : '');
        });
      }
    });
  }

  var banner;

  function buildBanner() {
    banner = document.createElement('div');
    banner.className = 'cookie-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-live', 'polite');
    banner.setAttribute('aria-label', 'Cookie choices');
    banner.innerHTML =
      '<p class="cookie-banner__text">We use Google Analytics cookies to understand how visitors use our site, and Google Maps to show our office location. ' +
      'We don’t use advertising cookies. Choose Accept to allow these or Reject to turn them off. ' +
      'You can change your choice any time using the Cookie Settings link at the bottom of the page. ' +
      '<a href="privacy-policy.html">Privacy Policy</a></p>' +
      '<div class="cookie-banner__actions">' +
      '<button type="button" class="cookie-banner__btn" data-consent="denied">Reject</button>' +
      '<button type="button" class="cookie-banner__btn" data-consent="granted">Accept</button>' +
      '</div>';
    banner.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-consent]');
      if (!btn) return;
      var value = btn.getAttribute('data-consent');
      var previous = getChoice();
      setChoice(value);
      hideBanner();
      if (value === 'granted') {
        loadGoogle();
      } else if (previous === 'granted') {
        clearAnalyticsCookies();
        location.reload();
      }
    });
    document.body.appendChild(banner);
  }

  function showBanner() {
    if (!banner) buildBanner();
    banner.hidden = false;
    var first = banner.querySelector('button');
    if (first) first.focus({ preventScroll: true });
  }
  function hideBanner() {
    if (banner) banner.hidden = true;
  }

  function init() {
    var choice = getChoice();
    if (choice === 'granted') {
      loadGoogle();
    } else if (choice !== 'denied') {
      showBanner();
    }
    document.addEventListener('click', function (e) {
      var link = e.target.closest('[data-cookie-settings]');
      if (!link) return;
      e.preventDefault();
      showBanner();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
