/*
 * Arthemii Ionaere — the opening of the site.
 * When someone opens ionaere.com, the living 3D space (/space/?intro=1, Freestyle starting with Infinity 3) fills the
 * screen, with one see-through button low at the bottom, fading in when the flight has almost reached the window, that lets them in. The home page waits underneath.
 *
 * Loaded in the <head> of the home pages (/, /de/, /es/, /fr/, /it/), so nothing of the page flashes up before it.
 * It is not shown when coming to the home page from another page of the site (logo, language menu), when going back
 * to it, or for links to a section (/#…). Without JavaScript or WebGL there is simply the home page.
 */
(function () {
  'use strict';
  var de = document.documentElement, PAGES = ['de', 'es', 'fr', 'it'];
  var page = (location.pathname.match(/^\/(de|es|fr|it)(\/|$)/) || [])[1] || '';
  var DONE = 'introDone';
  function store(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) {} return null; }
  function picked() { try { return localStorage.getItem('langPicked'); } catch (e) { return null; } }

  function wanted() {
    if (location.hash) return false;
    var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    if (nav && nav.type === 'back_forward') return false;
    try {
      var r = document.referrer && new URL(document.referrer);
      // the only way inside the site that still opens it: ionaere.com/ passing a visitor on to the page in their language
      if (r && r.origin === location.origin && !(r.pathname === '/' && page && !store(DONE))) return false;
    } catch (e) {}
    return true;
  }
  if (!wanted()) return;

  var TEXT = {
    en: 'Enter the Studio', de: 'Studio betreten', es: 'Entrar en el estudio', fr: 'Entrer dans le studio', it: 'Entra nello studio', ru: 'Войти в студию',
    pt: 'Entrar no estúdio', nl: 'Betreed de studio', da: 'Gå ind i studiet', sv: 'Gå in i studion', fi: 'Astu studioon', pl: 'Wejdź do studia',
    ro: 'Intră în studio', tr: 'Stüdyoya gir', ar: 'ادخل إلى الاستوديو', he: 'כניסה לסטודיו', zh: '进入工作室', ja: 'スタジオに入る', ko: '스튜디오 입장'
  };
  function lang() {
    if (page) return page;
    var list = picked() ? [picked()] : (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en']);
    for (var i = 0; i < list.length; i++) {
      var c = String(list[i] || '').toLowerCase().split(/[-_]/)[0];
      if (c === 'iw') c = 'he';
      if (TEXT[c]) return c;
    }
    return 'en';
  }

  var style = document.createElement('style');
  style.textContent =
    'html.has-intro{overflow:hidden!important;background:#000}' +
    // the page underneath stands still, so its opening animation starts when the visitor comes in
    'html.has-intro body *,html.has-intro body *::before,html.has-intro body *::after{animation-play-state:paused!important}' +
    '.site-intro{position:fixed;inset:0;z-index:100000;background:#000;opacity:1;transition:opacity .9s ease}' +
    '.site-intro.is-leaving{opacity:0;pointer-events:none}' +
    '.site-intro iframe{position:absolute;inset:0;width:100%;height:100%;border:0;display:block;background:#000}' +
    '.site-intro__enter{position:absolute;left:50%;bottom:max(3vh,calc(env(safe-area-inset-bottom) + 16px));transform:translateX(-50%);' +
    'margin:0;padding:clamp(14px,2vh,22px) clamp(30px,4.6vw,66px);max-width:calc(100vw - 32px);border:1px solid rgba(255,255,255,.75);border-radius:999px;' +
    'background:rgba(10,8,22,.16);-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px);color:#fff;cursor:pointer;white-space:nowrap;' +
    "font:400 clamp(19px,2.1vw,28px)/1.15 'Cormorant Garamond',Georgia,'Times New Roman',serif;letter-spacing:.04em;" +
    'text-shadow:0 1px 3px rgba(0,0,0,.75),0 0 18px rgba(0,0,0,.55);box-shadow:0 10px 40px rgba(0,0,0,.25);' +
    // first only the space; the button comes in when the flight is almost at the window (see heard)
    'opacity:0;visibility:hidden;transition:background .3s ease,border-color .3s ease,opacity 1.2s ease,visibility 0s}' +
    '.site-intro__enter.is-near{opacity:1;visibility:visible}' +
    '.site-intro__enter:hover{background:rgba(255,255,255,.2);border-color:#fff}' +
    '.site-intro__enter:focus{outline:none}.site-intro__enter:focus-visible{outline:2px solid #fff;outline-offset:4px}';
  document.head.appendChild(style);
  de.classList.add('has-intro');

  // the page's own drawing (moving prism, wordmarks) waits as well, so the space has the computer to itself
  var raf = window.requestAnimationFrame, caf = window.cancelAnimationFrame, held = {}, n = 0, inside = false;
  window.requestAnimationFrame = function (cb) { if (inside) return raf.call(window, cb); held[++n] = cb; return -n; };
  window.cancelAnimationFrame = function (id) { if (id < 0) delete held[-id]; else caf.call(window, id); };
  var stopped = [];
  function hold(e) {
    var v = e.target;
    if (inside || !v || v.tagName !== 'VIDEO' || stopped.indexOf(v) !== -1) return;   // each one once, never a tug-of-war
    stopped.push(v); v.pause();
  }
  document.addEventListener('playing', hold, true);

  var box = document.createElement('div'), frame = null, button = document.createElement('button');
  box.className = 'site-intro';
  box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Ionaere Studio');
  var l = lang();
  button.type = 'button'; button.className = 'site-intro__enter'; button.textContent = TEXT[l];
  button.lang = l; if (l === 'ar' || l === 'he') button.dir = 'rtl';
  // a visitor who once chose German, Spanish, French or Italian is being sent to that page right now: it opens there
  var moving = !page && PAGES.indexOf(picked()) !== -1;
  if (!moving) {
    frame = document.createElement('iframe');
    // the address changes every minute, so a new version of the opening is seen at once and not only when the browser's copy has run out
    frame.src = '/space/?intro=1' + (page ? '&lang=' + page : '') + '&t=' + Math.floor(Date.now() / 60000); frame.title = 'Ionaere Studio'; frame.tabIndex = -1;
    box.appendChild(frame);
    box.appendChild(button);
  }
  de.appendChild(box);
  // meanwhile the page underneath cannot be reached with the keyboard or a screen reader
  function shut() { if (!inside && document.body) document.body.inert = true; }
  document.addEventListener('DOMContentLoaded', shut);
  function key(e) { if (e.key === 'Escape' || (e.key === 'Enter' && e.target !== button)) enter(); }
  document.addEventListener('keydown', key);

  function enter() {
    if (inside) return;
    inside = true;
    store(DONE, '1');
    window.removeEventListener('message', heard);
    document.removeEventListener('keydown', key);
    if (document.body) document.body.inert = false;
    document.removeEventListener('playing', hold, true);
    de.classList.remove('has-intro');
    box.classList.add('is-leaving');
    for (var id in held) raf.call(window, held[id]);
    held = {};
    stopped.forEach(function (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); });
    window.dispatchEvent(new Event('resize'));
    setTimeout(function () { box.remove(); style.remove(); }, 1000);
  }
  function near() { button.classList.add('is-near'); }
  function heard(e) {
    if (e.origin !== location.origin || !frame || e.source !== frame.contentWindow) return;
    if (e.data === 'intro:enter') enter();
    if (e.data === 'intro:near') near();
  }
  setTimeout(near, 20000);   // whatever happens in there: nobody is left without a way in
  window.addEventListener('message', heard);   // Enter pressed inside the space, or the space cannot be shown on this device
  button.addEventListener('click', enter);
})();
