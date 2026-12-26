/*
 * Arthemii Ionaere — newsletter sign-up window ("News & events").
 * Loaded on every page by i18n.js. A small card slides in at the lower left once the
 * visitor has spent 15 seconds on the site (all pages together); a "Newsletter" link in the footer opens it any time.
 *
 * Every address goes into a private Google Sheet through a Google Apps Script web app
 * bound to that sheet. ENDPOINT is the web app's address (ends in /exec).
 *
 * The card shows by itself at most once per visit and four times in all: on the first two
 * visits, on the 13th visit after that and on the 20th after that. Subscribing hides it for good.
 * (A visit is one browser tab, until it is closed.)
 */
(function () {
  'use strict';
  if (window.__newsletter) return;
  window.__newsletter = true;
  // Not on press kits, test pages and in the 3D space
  if (/^\/(space|press|lab|admin)(\/|$)/.test(location.pathname)) return;

  var ENDPOINT = 'https://script.google.com/macros/s/AKfycbxFUYR02HnZDe_4N9f9iT3pA32fqNuQTpd1zT-VfbVqRjQjGPQlYyWu33tNpgeKaIQ-/exec';
  var STAY = 15;                // shows after 15 seconds on the site, counted across pages
  var WAIT = [1, 1, 13, 20];    // each showing by itself: on which visit after the one before
  var KEY = 'ionaere-newsletter';
  var TIME = 'ionaere-newsletter-time';

  var me = document.currentScript && document.currentScript.src || '';
  var BASE = me.replace(/[?#].*$/, '').replace(/[^\/]*$/, '') || '/';
  function t(s) { return window.I18N ? window.I18N.t(s) : s; }
  function read() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  // Kept as "showings/visits since the last one"; the first version kept a time or a number of closings
  function past() {
    var p = read().split('/'), n = +p[0] || 0;
    return p.length > 1 ? { shown: n, visits: +p[1] || 0 } : { shown: n > 1000 ? 1 : Math.min(n, 2), visits: 0 };
  }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  var css = document.createElement('style');
  css.textContent =
    '.nl{position:fixed;left:24px;bottom:24px;z-index:960;width:min(380px,calc(100vw - 32px));max-height:calc(100vh - 48px);overflow-y:auto;background:var(--bg,#fafafa);color:var(--text,#111);' +
    'box-shadow:0 24px 70px rgba(0,0,0,.24);opacity:0;visibility:hidden;transform:translateY(28px);' +
    'transition:opacity .5s ease,transform .7s cubic-bezier(.16,1,.3,1),visibility 0s .7s}' +
    '.nl.is-open{opacity:1;visibility:visible;transform:none;transition:opacity .5s ease,transform .7s cubic-bezier(.16,1,.3,1),visibility 0s}' +
    '.nl__img{display:block;width:100%;height:auto;aspect-ratio:880/462}' +
    '.nl__close{position:absolute;top:10px;right:10px;width:40px;height:40px;padding:0;border:0;border-radius:50%;background:rgba(255,255,255,.88);color:#111;cursor:pointer;display:grid;place-items:center}' +
    '.nl__close:hover{background:#fff}.nl__close svg{width:14px;height:14px}' +
    '.nl__body{padding:22px 24px 20px}' +
    '.nl__title{margin:0 0 8px;font-family:Italiana,"Cormorant Garamond",Georgia,serif;font-weight:400;font-size:1.6rem;line-height:1.15;color:inherit}' +
    '.nl__text{margin:0 0 16px;font-size:.9rem;line-height:1.55}' +
    '.nl__row{display:flex;border:1px solid var(--text,#111)}' +
    '.nl__input{flex:1;min-width:0;padding:12px;border:0;border-radius:0;background:transparent;color:inherit;font:inherit;font-size:16px}' +
    '.nl__btn{flex:none;padding:0 16px;border:0;border-radius:0;background:var(--text,#111);color:var(--bg,#fafafa);font:inherit;font-size:.8125rem;font-weight:500;cursor:pointer}' +
    '.nl__btn:hover{opacity:.85}.nl__btn:disabled{opacity:.5;cursor:default}' +
    '.nl__row:focus-within,.nl__btn:focus-visible,.nl__close:focus-visible{outline:2px solid #2f5bd8;outline-offset:2px}.nl__input:focus{outline:none}' +
    '.nl__note{margin:12px 0 0;font-size:.75rem;line-height:1.5;color:#666}' +
    '.nl__status{margin:10px 0 0;font-size:.875rem;line-height:1.5}.nl__status:empty{display:none}.nl__status.is-error{color:#b3261e}' +
    '.nl.is-done .nl__text,.nl.is-done .nl__row,.nl.is-done .nl__note{display:none}.nl.is-done .nl__status{margin:0;font-size:1rem}' +
    '.nl__hp{position:absolute!important;left:-10000px!important;width:1px;height:1px;overflow:hidden}' +
    'button.footer__link{padding:0;border:0;background:none;font-family:inherit;cursor:pointer}' +
    '@media (max-width:640px){.nl{left:16px;bottom:16px}.nl__img{aspect-ratio:880/360;object-fit:cover}.nl__body{padding:18px 18px 16px}}' +
    '@media (prefers-reduced-motion:reduce){.nl,.nl.is-open{transform:none;transition:none}}' +
    '@media print{.nl{display:none}}';
  document.head.appendChild(css);

  var box = null, form, input, btn, hp, status, back = null, started = 0;

  function say(text, isError) {
    status.textContent = t(text);
    status.classList.toggle('is-error', !!isError);
  }

  function build() {
    box = document.createElement('div');
    box.className = 'nl';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-labelledby', 'nl-title');
    box.innerHTML =
      '<img class="nl__img" src="' + BASE + 'img/opt/newsletter-880.webp" width="880" height="462" alt="">' +
      '<button type="button" class="nl__close"><svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M1 1l12 12M13 1L1 13"/></svg></button>' +
      '<div class="nl__body"><h2 class="nl__title" id="nl-title">News &amp; events</h2>' +
      '<p class="nl__text">New works, exhibitions and events from Ionaere Studio, by email.</p>' +
      '<form novalidate><div class="nl__row"><input class="nl__input" type="email" name="email" autocomplete="email" inputmode="email" maxlength="200" placeholder="Your email" required>' +
      '<button class="nl__btn" type="submit">Subscribe</button></div>' +
      '<input class="nl__hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">' +
      '<p class="nl__note">By subscribing you agree to receive emails from Ionaere Studio. You can unsubscribe at any time.</p>' +
      '</form><p class="nl__status" role="status" aria-live="polite"></p></div>';
    document.body.appendChild(box);
    form = box.querySelector('form');
    input = box.querySelector('.nl__input');
    btn = box.querySelector('.nl__btn');
    hp = box.querySelector('.nl__hp');
    status = box.querySelector('.nl__status');
    box.querySelector('.nl__close').addEventListener('click', close);
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    form.addEventListener('submit', submit);
  }

  function open(byHand) {
    stop();
    // Not again in this visit; a showing by itself counts
    try { sessionStorage.setItem(TIME, 'shown'); } catch (e) {}
    if (!byHand) save(past().shown + 1 + '/0');
    if (!box) build();
    input.setAttribute('aria-label', t('Your email'));
    box.querySelector('.nl__close').setAttribute('aria-label', t('Close'));
    started = Date.now();
    void box.offsetWidth;
    box.classList.add('is-open');
    // Only a visitor who asked for the window gets the cursor in the field
    if (byHand) { back = document.activeElement; input.focus({ preventScroll: true }); }
  }

  function close() {
    box.classList.remove('is-open');
    if (back) { back.focus({ preventScroll: true }); back = null; }
  }

  function submit(e) {
    e.preventDefault();
    if (btn.disabled) return;
    var email = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { say('Please enter a valid email address.', true); input.focus(); return; }
    btn.disabled = true;
    say('Sending…');
    // Plain-text body: Apps Script cannot answer the preflight request a JSON one would trigger
    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        email: email,
        website: hp.value,
        seconds: Math.round((Date.now() - started) / 1000),
        language: (window.I18N && window.I18N.lang) || 'en',
        page: location.pathname
      })
    })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.ok) throw new Error('rejected');
        save('done');
        form.reset();
        box.classList.add('is-done');
        say('Thank you! You are on the list.');
      })
      .catch(function () { say('The subscription could not be sent. Please try again later or write to info@ionaere.com.', true); })
      .then(function () { btn.disabled = false; });
  }

  /* ---------- Showing by itself ---------- */
  var timer = 0;
  function busy() {
    var a = document.activeElement;
    return document.hidden || document.querySelector('.lightbox.is-open, .video-lightbox.is-open, .mobile-nav.is-open, .lang-dd.is-open') ||
      document.fullscreenElement || (a && /^(INPUT|TEXTAREA|SELECT|IFRAME)$/.test(a.tagName));
  }
  // Seconds spent on the site in this visit; time in a hidden tab does not count
  var spent = 0;
  try { spent = +sessionStorage.getItem(TIME) || 0; } catch (e) {}
  function tick() {
    // nor does the opening of the site (home-intro.js): the window never comes up there
    if (document.hidden || document.documentElement.classList.contains('has-intro')) return;
    spent++;
    try { sessionStorage.setItem(TIME, spent); } catch (e) {}
    // On the contact page people are busy writing: the footer link is enough there
    if (spent >= STAY && !/\/contact\/?$/.test(location.pathname) && !busy()) open(false);
  }
  function stop() { clearInterval(timer); }

  function init() {
    var nav = document.querySelector('.footer__nav');
    if (nav) {
      var link = document.createElement('button');
      link.type = 'button';
      link.className = 'footer__link';
      link.textContent = 'Newsletter';
      link.addEventListener('click', function () { open(true); });
      nav.appendChild(link);
    }
    if (read() === 'done') return;
    var visit = null, p = past();
    try { visit = sessionStorage.getItem(TIME); } catch (e) {}
    if (visit === null) {
      p.visits++;
      save(p.shown + '/' + p.visits);
      try { sessionStorage.setItem(TIME, '0'); } catch (e) {}
    }
    if (visit === 'shown' || !(p.visits >= WAIT[p.shown])) return;
    timer = setInterval(tick, 1000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
