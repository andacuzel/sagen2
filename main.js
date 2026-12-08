/* saGen2 — interactions and motion. All text is already in the HTML; this file only
   changes opacity / transform / clip (and the one live timer sentence in section 9). */
(function () {
  'use strict';
  var d = document;
  var root = d.documentElement;
  var EN = (root.getAttribute('lang') || '').slice(0, 2) === 'en';
  var hasIO = 'IntersectionObserver' in window;

  /* ---------- Header: transparent over hero, solid after ---------- */
  var hdr = d.getElementById('hdr');
  var hero = d.querySelector('.hero');
  if (hdr && hero && hasIO) {
    new IntersectionObserver(function (entries) {
      hdr.classList.toggle('solid', !entries[0].isIntersecting);
    }, { rootMargin: '-72px 0px 0px 0px' }).observe(hero);
  } else if (hdr) {
    hdr.classList.add('solid');
  }

  /* ---------- Theme toggle: A (default) <-> D (?tema=elektrik) ---------- */
  var temaBtn = d.getElementById('tema-btn');
  var themeMeta = d.querySelector('meta[name="theme-color"]');
  function isElektrik() { return root.getAttribute('data-tema') === 'elektrik'; }
  function syncTema() {
    var on = isElektrik();
    temaBtn.setAttribute('aria-pressed', String(on));
    temaBtn.title = EN ? (on ? 'Switch to classic theme' : 'Switch to electric theme')
                       : (on ? 'Klasik temaya geç' : 'Elektrik temaya geç');
    if (themeMeta) themeMeta.setAttribute('content', on ? '#5B2EFF' : '#2440FF');
  }
  if (temaBtn) {
    temaBtn.hidden = false;
    syncTema();
    temaBtn.addEventListener('click', function () {
      if (isElektrik()) root.removeAttribute('data-tema');
      else root.setAttribute('data-tema', 'elektrik');
      syncTema();
      try {
        var u = new URL(location.href);
        if (isElektrik()) u.searchParams.set('tema', 'elektrik'); else u.searchParams.delete('tema');
        history.replaceState(history.state, '', u.toString());
      } catch (e) { /* URL API missing: the colours still switch */ }
    });
  }

  /* ---------- Mobile menu ---------- */
  var btn = d.getElementById('menu-btn');
  var ov = d.getElementById('menu');
  var closeBtn = d.getElementById('menu-close');
  function setMenu(open, returnFocus) {
    ov.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    root.classList.toggle('menu-open', open);
    if (open) closeBtn.focus();
    else if (returnFocus) btn.focus();
  }
  if (btn && ov && closeBtn) {
    btn.addEventListener('click', function () { setMenu(true); });
    closeBtn.addEventListener('click', function () { setMenu(false, true); });
    ov.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false, false);
    });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !ov.hidden) setMenu(false, true);
    });
    window.addEventListener('resize', function () {
      if (!ov.hidden && window.innerWidth >= 900) setMenu(false, false);
    });
  }

  /* ---------- Citehound form: open getcitehound.com/?scan=<domain> ---------- */
  var form = d.getElementById('olc');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = (form.elements.scan.value || '').trim().toLowerCase()
        .replace(/^[a-z]+:\/\//, '').replace(/^www\./, '').split(/[\/?#\s]/)[0];
      var url = 'https://getcitehound.com/' + (v ? '?scan=' + encodeURIComponent(v) : '');
      window.open(url, '_blank', 'noopener');
    });
  }

  /* ---------- Section 9: real time on page ---------- */
  var sure = d.getElementById('sure');
  var okud = d.querySelector('.okudunuz');
  function fmt(total) {
    var m = Math.floor(total / 60), s = total % 60;
    if (EN) {
      var sec = function (n) { return n + (n === 1 ? ' second' : ' seconds'); };
      if (m < 1) return sec(total);
      return m + (m === 1 ? ' minute' : ' minutes') + (s ? ' ' + sec(s) : '');
    }
    if (m < 1) return total + ' saniye';
    return m + ' dakika' + (s ? ' ' + s + ' saniye' : '');
  }
  if (sure && okud && hasIO) {
    new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) {
        sure.textContent = fmt(Math.max(1, Math.round(performance.now() / 1000)));
      }
    }, { threshold: 0.35 }).observe(okud);
  }

  /* ---------- Motion (GSAP + ScrollTrigger) ---------- */
  function initMotion() {
    var gsap = window.gsap, ST = window.ScrollTrigger;
    if (!gsap || !ST) return;
    gsap.registerPlugin(ST);
    var $ = function (sel, ctx) { return Array.prototype.slice.call((ctx || d).querySelectorAll(sel)); };
    var mm = gsap.matchMedia();

    mm.add({
      desk: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
      mob: '(max-width: 767.98px) and (prefers-reduced-motion: no-preference)'
    }, function (ctx) {
      var desk = ctx.conditions.desk;

      /* Strike and rewrite (sections 1, 6, 10) */
      $('[data-strike]').forEach(function (sec) {
        var sw = $('.cliche .sw', sec);
        var words = $('.rw .w', sec);
        gsap.set(sw, { '--s': 0 });
        gsap.set(words, { y: 30, opacity: 0 });
        var per = 0.9 / Math.max(1, sw.length);
        var tl = gsap.timeline({
          delay: sec.classList.contains('hero') ? 0.25 : 0,
          scrollTrigger: { trigger: sec, start: 'top 72%', toggleActions: 'play none none none' }
        });
        tl.to(sw, { '--s': 1, duration: per, ease: 'none', stagger: per })
          .to(words, { y: 0, opacity: 1, duration: 0.7, ease: 'power3.out', stagger: 0.06 }, '+=0.12');
        if (sec.classList.contains('hero')) {
          // The hero hook stays static: the hero is fully in view on load, so it is already "70% scrolled".
          tl.from($('.lead, .btns', sec), { y: 20, opacity: 0, duration: 0.6, ease: 'power2.out', stagger: 0.1 }, '-=0.35');
        }
      });

      /* Hook lines in non-pinned sections */
      $('.s:not(.pinsec):not(.hero)').forEach(function (sec) {
        var hook = sec.querySelector('.hook');
        if (!hook) return;
        gsap.from(hook, {
          y: 14, opacity: 0, duration: 0.7, ease: 'power2.out',
          scrollTrigger: { trigger: sec, start: '70% bottom', toggleActions: 'play none none reverse' }
        });
      });

      /* 2. Manifesto: three lines one after another */
      gsap.from($('.m3 li'), {
        y: 30, opacity: 0, duration: 0.6, ease: 'power3.out', stagger: 0.22,
        scrollTrigger: { trigger: '.m3', start: 'top 85%', toggleActions: 'play none none none' }
      });
      gsap.from($('.manifesto .big-line'), {
        y: 30, opacity: 0, duration: 0.8, ease: 'power3.out', stagger: 0.18,
        scrollTrigger: { trigger: '.manifesto', start: 'top 70%', toggleActions: 'play none none none' }
      });

      /* 3. n ve 2 */
      var chat = $('.chat li');
      var nL = d.querySelector('.n2-n'), tL = d.querySelector('.n2-t');
      var hook3 = d.querySelector('.nve2 .hook');
      if (desk) {
        gsap.set(chat, { y: 30, opacity: 0 });
        gsap.set(hook3, { opacity: 0, y: 12 });
        var tl3 = gsap.timeline({
          scrollTrigger: { trigger: '.nve2', start: 'top top', end: '+=200%', pin: true, scrub: 0.6 }
        });
        chat.forEach(function (li) {
          var isN = li.classList.contains('c-n');
          tl3.to(li, { y: 0, opacity: 1, duration: 1, ease: 'power2.out' })
             .to(isN ? nL : tL, { opacity: 1, duration: 0.5 }, '<')
             .to(isN ? tL : nL, { opacity: 0.25, duration: 0.5 }, '<')
             .to({}, { duration: 0.4 });
        });
        tl3.to(hook3, { opacity: 1, y: 0, duration: 0.8 });
      } else {
        chat.forEach(function (li) {
          gsap.from(li, {
            y: 30, opacity: 0, duration: 0.6, ease: 'power3.out',
            scrollTrigger: { trigger: li, start: 'top 90%', toggleActions: 'play none none none' }
          });
        });
        gsap.from(hook3, { y: 14, opacity: 0, duration: 0.7, scrollTrigger: { trigger: hook3, start: 'top 92%' } });
      }

      /* 4. Her yerde: outline words fill one by one */
      var words4 = $('.yerler li');
      var dogru = d.querySelector('.dogru');
      var hook4 = d.querySelector('.heryerde .hook');
      var empty = 'rgba(18,18,18,0)', solid = '#121212';
      if (desk) {
        gsap.set(words4, { color: empty });
        gsap.set([dogru, hook4], { opacity: 0, y: 20 });
        var tl4 = gsap.timeline({
          scrollTrigger: { trigger: '.heryerde', start: 'top top', end: '+=160%', pin: true, scrub: 0.6 }
        });
        words4.forEach(function (w) { tl4.to(w, { color: solid, duration: 1, ease: 'none' }); });
        tl4.to(dogru, { opacity: 1, y: 0, duration: 1 }).to(hook4, { opacity: 1, y: 0, duration: 0.8 }, '+=0.2');
      } else {
        words4.forEach(function (w) {
          gsap.fromTo(w, { color: empty }, {
            color: solid, duration: 0.6, ease: 'power1.out',
            scrollTrigger: { trigger: w, start: 'top 80%', toggleActions: 'play none none none' }
          });
        });
        gsap.from(dogru, { y: 20, opacity: 0, duration: 0.7, scrollTrigger: { trigger: dogru, start: 'top 88%' } });
        gsap.from(hook4, { y: 14, opacity: 0, duration: 0.7, scrollTrigger: { trigger: hook4, start: 'top 92%' } });
      }

      /* 6. Service rows */
      $('.svc li').forEach(function (li) {
        gsap.from(li, {
          y: 30, opacity: 0, duration: 0.7, ease: 'power3.out',
          scrollTrigger: { trigger: li, start: 'top 88%', toggleActions: 'play none none none' }
        });
      });

      /* 7. Steps, one by one */
      gsap.from($('.steps li'), {
        y: 40, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.15,
        scrollTrigger: { trigger: '.steps', start: 'top 80%', toggleActions: 'play none none none' }
      });

      /* Section headlines that aren't strike sections */
      $('.citehound h2, .surec h2, .hakkimizda h2, .okudunuz h2, .okudunuz .time').forEach(function (h) {
        gsap.from(h, {
          y: 40, opacity: 0, duration: 0.8, ease: 'power3.out',
          scrollTrigger: { trigger: h, start: 'top 85%', toggleActions: 'play none none none' }
        });
      });
    });

    if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { ST.refresh(); });
    window.addEventListener('load', function () { ST.refresh(); });
  }

  initMotion();
})();
