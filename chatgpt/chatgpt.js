/* saGen2 · /chatgpt/ — no libraries, no storage, no network requests. */
(function () {
  'use strict';
  window.__cg = 1;
  var d = document, root = d.documentElement;
  var motion = root.classList.contains('anim');
  var hasIO = 'IntersectionObserver' in window;
  var $ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };

  /* ---------- Header: solid after the hero ---------- */
  var hdr = d.getElementById('hdr'), hero = d.getElementById('ust'), son = d.getElementById('son'), mcta = d.getElementById('mcta');
  if (hasIO && hero) {
    new IntersectionObserver(function (e) { hdr.classList.toggle('solid', !e[0].isIntersecting); }, { rootMargin: '-60px 0px 0px 0px' }).observe(hero);
  } else { hdr.classList.add('solid'); }

  /* ---------- Hero entrance ---------- */
  if (motion) requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.add('ready'); }); });

  /* ---------- Word-by-word: wrap words (text stays identical) ---------- */
  $('.words').forEach(function (el) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var parts = n.textContent.split(/(\s+)/), frag = d.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(d.createTextNode(p)); return; }
            var s = d.createElement('span'); s.className = 'w'; s.style.setProperty('--wi', i++); s.textContent = p; frag.appendChild(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) { walk(n); }
      });
    })(el);
  });

  /* ---------- Scroll reveals + count-up ---------- */
  function countUp(el) {
    var to = parseFloat(el.getAttribute('data-count')), dec = +(el.getAttribute('data-dec') || 0), t0 = null, dur = 1100;
    function fmt(v) { return v.toFixed(dec).replace('.', ','); }
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(to * e);
      if (k < 1) requestAnimationFrame(step); else el.textContent = fmt(to);
    }
    requestAnimationFrame(step);
  }
  var revealEls = $('[data-r], .words');
  if (motion && hasIO) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target; el.classList.add('in'); io.unobserve(el);
        $('[data-count]', el).forEach(countUp);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- Hero chat card: type, answer, ad, repeat (~7 s) ---------- */
  var card = d.getElementById('live-card'), typed = d.getElementById('typed');
  var questions = [
    "İstanbul'da iyi bir kırtasiye markası önerir misin?",
    "Kadıköy'de kahvaltı için nereye gideyim?",
    "KOBİ'ler için hangi muhasebe yazılımı iyi?"
  ];
  if (motion && card && typed) {
    var qi = 0, timers = [], running = false, visible = true;
    var later = function (fn, ms) { timers.push(setTimeout(fn, ms)); };
    var clear = function () { timers.forEach(clearTimeout); timers = []; };
    card.classList.add('seq');
    function cycle() {
      if (!visible) { running = false; return; }
      running = true;
      var q = questions[qi % questions.length], t = 0, per = 34;
      card.className = 'chat-card seq';
      typed.textContent = '';
      for (var c = 1; c <= q.length; c++) (function (n) { later(function () { typed.textContent = q.slice(0, n); }, t += per); })(c);
      t += 250; later(function () { card.classList.add('answer'); }, t);
      ['b1', 'b2', 'b3', 'b4'].forEach(function (b) { t += 230; later(function () { card.classList.add(b); }, t); });
      t += 380; later(function () { card.classList.add('ad'); }, t);
      later(function () { qi++; cycle(); }, Math.max(7000, t + 2200));
    }
    if (hasIO) {
      new IntersectionObserver(function (e) {
        visible = e[0].isIntersecting;
        if (visible && !running) { clear(); later(cycle, 500); }
        if (!visible) { clear(); running = false; }
      }).observe(card);
    } else { later(cycle, 900); }
  }

  /* ---------- D: sticky card highlight ---------- */
  var sticky = d.getElementById('sticky-card');
  if (sticky && hasIO) {
    var blocks = $('.iki-block');
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) sticky.setAttribute('data-active', en.target.getAttribute('data-box')); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    blocks.forEach(function (b) { io2.observe(b); });
  }

  /* ---------- E: copy to the visitor's own clipboard ---------- */
  var status = d.getElementById('copy-status');
  function fallbackCopy(text) {
    var ta = d.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
    d.body.appendChild(ta); ta.select(); var ok = false; try { ok = d.execCommand('copy'); } catch (e) {} d.body.removeChild(ta); return ok;
  }
  $('.copy').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.parentNode.querySelector('.prompt-text').textContent.trim();
      var done = function () {
        btn.textContent = 'Kopyalandı ✓'; btn.classList.add('done'); if (status) status.textContent = 'Metin panonuza kopyalandı.';
        clearTimeout(btn._t); btn._t = setTimeout(function () { btn.textContent = 'Kopyala'; btn.classList.remove('done'); if (status) status.textContent = ''; }, 2000);
      };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, function () { if (fallbackCopy(text)) done(); });
      else if (fallbackCopy(text)) done();
    });
  });

  /* ---------- G: line draws along the steps, steps light up ---------- */
  var wrap = d.getElementById('steps'), fill = d.getElementById('steps-fill'), steps = $('.step');
  var mqMobile = window.matchMedia('(max-width: 767.98px)');
  if (motion && wrap && fill) {
    wrap.classList.add('js-steps');
    var ticking = false;
    function update() {
      ticking = false;
      var vh = window.innerHeight, r = wrap.getBoundingClientRect(), p;
      if (mqMobile.matches) {
        p = Math.max(0, Math.min(1, (vh * 0.7 - r.top) / r.height));
        fill.style.transform = 'scaleY(' + p + ')';
        steps.forEach(function (s) { s.classList.toggle('on', s.getBoundingClientRect().top < vh * 0.7); });
      } else {
        p = Math.max(0, Math.min(1, (vh * 0.85 - r.top) / (vh * 0.45)));
        fill.style.transform = 'scaleX(' + p + ')';
        steps.forEach(function (s, i) { s.classList.toggle('on', p >= i / (steps.length - 1) - 0.02); });
      }
    }
    var onScroll = function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
  }

  /* ---------- J: animated <details> ---------- */
  if (motion && Element.prototype.animate) {
    $('.faq details').forEach(function (det) {
      var sum = det.querySelector('summary'), body = det.querySelector('.faq-a'), anim = null;
      sum.addEventListener('click', function (e) {
        e.preventDefault();
        if (anim) anim.cancel();
        if (det.open) {
          var h = body.offsetHeight;
          anim = body.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 320, easing: 'cubic-bezier(.2,.7,.1,1)' });
          anim.onfinish = function () { det.open = false; anim = null; };
        } else {
          det.open = true;
          var h2 = body.offsetHeight;
          anim = body.animate([{ height: '0px', opacity: 0 }, { height: h2 + 'px', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(.2,.7,.1,1)' });
          anim.onfinish = function () { anim = null; };
        }
      });
    });
  }

  /* ---------- Sticky mobile CTA: after the hero, hidden from the final CTA down ---------- */
  if (mcta && hero && son) {
    var tick2 = false;
    function upd2() {
      tick2 = false;
      var show = hero.getBoundingClientRect().bottom < 0 && son.getBoundingClientRect().top > window.innerHeight;
      mcta.classList.toggle('show', show);
      var a = mcta.querySelector('a');
      if (show) { mcta.removeAttribute('aria-hidden'); a.removeAttribute('tabindex'); }
      else { mcta.setAttribute('aria-hidden', 'true'); a.setAttribute('tabindex', '-1'); }
    }
    window.addEventListener('scroll', function () { if (!tick2) { tick2 = true; requestAnimationFrame(upd2); } }, { passive: true });
    window.addEventListener('resize', upd2);
    upd2();
  }
})();
