/*
 * Coming from the 3D space with a work that has no page of its own (/drawings/#see=drawing-02): the page opens with exactly
 * this work in its viewer. Closing the viewer leaves you at the place of the work on the page. Loaded by i18n.js, only when needed.
 */
(function () {
  'use strict';
  var m = location.hash.match(/^#see=([^&]+)/);
  if (!m) return;
  var names = decodeURIComponent(m[1]).split(',').filter(function (n) { return n.length > 1; });
  function has(el) {
    var t = '';
    ['src', 'data-src', 'srcset', 'data-srcset', 'poster', 'data-poster', 'data-yt', 'style'].forEach(function (a) { t += ' ' + (el.getAttribute(a) || ''); });
    return names.some(function (n) {
      var i = t.indexOf(n);
      return i > 0 && !/[a-z0-9]/i.test(t.charAt(i + n.length)) && /[\/\s-]/.test(t.charAt(i - 1));
    });
  }
  function find() {
    var all = document.querySelectorAll('main img, main source, main video, main [data-yt], section img, section source, section video, section [data-yt]'), best = null;
    for (var i = 0; i < all.length; i++) {
      if (!has(all[i])) continue;
      var pic = all[i].closest('picture'), el = pic ? pic.querySelector('img') : all[i];
      if (!el || el.closest('.lightbox, .vlightbox, nav, header')) continue;
      if (el.closest('.video-card__embed, .gallery__item, .drawing, .exhibition-block__photo, .side-product, .workspace__photo, .tech-block__photo, .moment')) return el;
      best = best || el;
    }
    return best;
  }
  var open = function () { return document.querySelector('.lightbox.is-open, .vlightbox.is-open'); };
  function go() {
    var el = find();
    history.replaceState(history.state, '', location.pathname + location.search);   // a reload shows the page as usual
    if (!el) return;
    if (el.getClientRects().length) el.scrollIntoView({ block: 'center', behavior: 'instant' });
    (el.closest('.video-card__embed') || el).click();
    // a film with sound may not start by itself on a new page: then without, the controls are there
    setTimeout(function () {
      var v = document.querySelector('.vlightbox.is-open video');
      if (v && v.paused) { v.muted = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    }, 900);
    if (!open() && el.getClientRects().length) setTimeout(function () { el.scrollIntoView({ block: 'center' }); }, 600);
  }
  if (document.readyState === 'complete') setTimeout(go, 60); else window.addEventListener('load', function () { setTimeout(go, 60); });
})();
