/* saGen2 · blog: TOC highlight, copy link, native share, heading anchors.
   No libraries, no tracking, no storage. Everything works without JS except the highlight and copying. */
(function () {
  'use strict';
  var d = document;

  /* ---------- Copy helper ---------- */
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (ok, fail) {
      var t = d.createElement('textarea'); t.value = text; t.setAttribute('readonly', ''); t.style.position = 'absolute'; t.style.left = '-9999px';
      d.body.appendChild(t); t.select();
      try { d.execCommand('copy') ? ok() : fail(); } catch (e) { fail(e); } finally { d.body.removeChild(t); }
    });
  }

  /* ---------- "Bağlantıyı kopyala" ---------- */
  d.querySelectorAll('.sh-copy').forEach(function (b) {
    var label = b.querySelector('span'), orig = label.textContent, timer;
    b.addEventListener('click', function () {
      copy(b.getAttribute('data-url')).then(function () {
        label.textContent = 'Kopyalandı'; b.classList.add('done'); b.setAttribute('aria-label', 'Bağlantı kopyalandı');
        clearTimeout(timer);
        timer = setTimeout(function () { label.textContent = orig; b.classList.remove('done'); b.setAttribute('aria-label', 'Bağlantıyı kopyala'); }, 2000);
      }).catch(function () {});
    });
  });

  /* ---------- Native share sheet where supported ---------- */
  if (navigator.share) {
    d.querySelectorAll('.sh-native').forEach(function (b) {
      b.hidden = false;
      b.addEventListener('click', function () {
        navigator.share({ title: b.getAttribute('data-title'), text: b.getAttribute('data-title'), url: b.getAttribute('data-url') }).catch(function () {});
      });
    });
  }

  /* ---------- "#" next to headings: follow the anchor and copy its URL ---------- */
  d.querySelectorAll('.hlink').forEach(function (a) {
    a.addEventListener('click', function () {
      var url = location.origin + location.pathname + a.getAttribute('href');
      copy(url).then(function () {
        a.classList.add('done'); setTimeout(function () { a.classList.remove('done'); }, 1500);
      }).catch(function () {});
    });
  });

  /* ---------- Sidebar TOC: highlight the section being read ---------- */
  var side = d.querySelector('.toc-side');
  if (!side || !('IntersectionObserver' in window)) return;
  var links = {};
  side.querySelectorAll('a[href^="#"]').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  // Every heading maps to its TOC entry; numbered items (not listed) map to their H2.
  var heads = [], owner = {}, lastH2 = null;
  d.querySelectorAll('article h2[id], article h3[id]').forEach(function (h) {
    if (h.tagName === 'H2') lastH2 = h.id;
    owner[h.id] = links[h.id] ? h.id : lastH2;
    heads.push(h);
  });
  var current = null;
  function setActive(id) {
    if (!id || id === current) return;
    current = id;
    side.querySelectorAll('a.on, a.on-parent').forEach(function (a) { a.classList.remove('on', 'on-parent'); a.removeAttribute('aria-current'); });
    var a = links[owner[id]]; if (!a) return;
    a.classList.add('on'); a.setAttribute('aria-current', 'location');
    var parentLi = a.closest('ol ol') && a.closest('ol ol').parentElement;
    if (parentLi) { var p = parentLi.querySelector(':scope > a'); if (p) p.classList.add('on-parent'); }
  }
  function update() {
    // The active heading is the last one whose top has reached a line just under the fixed header.
    var line = Math.min(160, window.innerHeight * 0.3), pick = heads[0];
    for (var i = 0; i < heads.length; i++) { if (heads[i].getBoundingClientRect().top - line <= 0) pick = heads[i]; else break; }
    setActive(pick && pick.id);
  }
  // IntersectionObserver wakes us when a heading crosses the reading line; a rAF-throttled scroll
  // listener keeps the highlight right during long jumps (TOC clicks, End key).
  var io = new IntersectionObserver(update, { rootMargin: '-120px 0px -60% 0px', threshold: [0, 1] });
  heads.forEach(function (h) { io.observe(h); });
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { ticking = false; update(); });
  }, { passive: true });
  window.addEventListener('hashchange', update);
  update();
})();
