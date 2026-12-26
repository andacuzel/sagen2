/* saGen2 · /chatgpt/ — no libraries, no storage, no network requests. */
(function () {
  'use strict';
  window.__cg = 1;
  var d = document, root = d.documentElement;
  var motion = root.classList.contains('anim');
  var hasIO = 'IntersectionObserver' in window;
  var $ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };

  /* UI strings: the Turkish page (lang="tr") and the en-GB page (/en/chatgpt/) share this file */
  var EN = (root.lang || '').toLowerCase().indexOf('en') === 0;
  var L = EN ? {
    q: ["Can you recommend a good stationery brand in London?", "Where should I go for breakfast in Shoreditch?", "Which accounting software is best for a small business?"],
    qa: [
      ["A6 is pocket-sized, about 10.5 × 14.8 cm, so it slips easily into a bag. A5 is twice the size and much easier for taking notes at a desk. I'd go for A6 for quick daily notes and A5 for meetings and lectures.", 'Source: Product information'],
      ["Orders are dispatched within 1–2 working days. UK delivery usually takes 2–4 working days.", 'Source: Delivery policy'],
      ["You can return unused items within 14 days of delivery. Personalised items can't be returned.", 'Source: Returns policy'],
      ["For a small gift, an A6 notebook set works well. For something a bit more special, try the desk calendar and notebook pair. You'll find them all on our website.", 'Source: FAQs'],
      ["I can't track orders here. Pop your order number into the tracking page on our website, or drop us an email.", 'Rule: No access to order details']
    ],
    note: "The assistant can't see your orders. Orders, returns and delivery tracking stay in your own channels.",
    go: 'See the products on the website →',
    toast: 'In the real assistant, this button takes the customer to your website. The sale happens on your site.',
    typing: 'typing', copied: 'Copied ✓', copiedSr: 'Copied to your clipboard.', copy: 'Copy'
  } : {
    q: ["İstanbul'da iyi bir kırtasiye markası önerir misin?", "Kadıköy'de kahvaltı için nereye gideyim?", "KOBİ'ler için hangi muhasebe yazılımı iyi?"],
    qa: [
      ["A6 cep boyu, yaklaşık 10,5 × 14,8 cm; çantada kolayca taşınır. A5 bunun iki katı büyüklükte ve masa başında not almak için daha rahat. Günlük kısa notlar için A6'yı, toplantı ve ders için A5'i öneririm.", 'Kaynak: Ürün bilgileri'],
      ["Siparişler 1–2 iş günü içinde kargoya verilir. Türkiye geneline teslimat genellikle 2–4 iş günü sürer.", 'Kaynak: Kargo politikası'],
      ["Kullanılmamış ürünleri teslimden sonraki 14 gün içinde iade edebilirsiniz. Kişiye özel baskılı ürünlerde iade yapılamıyor.", 'Kaynak: İade politikası'],
      ["Küçük bir hediye için A6 defter seti, daha özel bir şey için masa takvimi ve defter ikilisi güzel olur. Hepsini sitemizde görebilirsiniz.", 'Kaynak: Sık sorulan sorular'],
      ["Sipariş takibini buradan yapamıyorum. Sipariş numaranızla sitemizdeki takip sayfasına bakabilir ya da bize e-postayla ulaşabilirsiniz.", 'Kural: Sipariş bilgisine erişim yok']
    ],
    note: "Asistan sipariş bilgilerinize erişmez. Sipariş, iade ve kargo takibi sizin kanallarınızda kalır.",
    go: 'Ürünleri sitede gör →',
    toast: 'Gerçek asistanda bu düğme müşteriyi sizin sitenize götürür. Satış sizin sitenizde gerçekleşir.',
    typing: 'yazıyor', copied: 'Kopyalandı ✓', copiedSr: 'Metin panonuza kopyalandı.', copy: 'Kopyala'
  };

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
  var questions = L.q;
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


  /* ---------- B2: profile card fixes itself; ad demo loop ---------- */
  var prof = d.getElementById('prof-demo');
  if (prof && motion && hasIO) {
    prof.classList.add('js');
    var prow = $('li', prof);
    var ioP = new IntersectionObserver(function (e) {
      if (!e[0].isIntersecting) return; ioP.disconnect();
      setTimeout(function () { prof.classList.add('checked'); }, 350);
      prow.forEach(function (r, i) { setTimeout(function () { r.classList.add('show'); }, 650 + i * 220); });
      prow.forEach(function (r, i) { setTimeout(function () { r.classList.add('fixed'); }, 2100 + i * 350); });
    }, { threshold: 0.35 });
    ioP.observe(prof);
  }
  var adc = d.getElementById('ad-demo');
  if (adc && motion && hasIO) {
    adc.classList.add('js');
    var adT = [], adVis = false;
    var adRun = function () {
      adT.forEach(clearTimeout); adT = [];
      if (!adVis) return;
      adc.classList.remove('st-ans', 'st-ad', 'st-cur', 'st-click');
      [['st-ans', 450], ['st-ad', 1300], ['st-cur', 2100], ['st-click', 3100]].forEach(function (s) { adT.push(setTimeout(function () { adc.classList.add(s[0]); }, s[1])); });
      adT.push(setTimeout(adRun, 6000));
    };
    new IntersectionObserver(function (e) { var v = e[0].isIntersecting; if (v !== adVis) { adVis = v; adRun(); } }, { threshold: 0.3 }).observe(adc);
  }

  /* ---------- Package links: flash the card that was jumped to ---------- */
  $('a[href^="#paket-"]').forEach(function (a) {
    a.addEventListener('click', function () {
      var card = d.getElementById(a.getAttribute('href').slice(1)); if (!card) return;
      if (!card.classList.contains('in')) { card.style.transition = 'none'; card.classList.add('in'); void card.offsetWidth; card.style.transition = ''; }
      setTimeout(function () {
        card.classList.remove('flash'); void card.offsetWidth; card.classList.add('flash');
        clearTimeout(card._f); card._f = setTimeout(function () { card.classList.remove('flash'); }, 1800);
      }, motion ? 650 : 0);
    });
  });

  /* ---------- D: sticky card highlight ---------- */
  var sticky = d.getElementById('sticky-card');
  if (sticky && hasIO) {
    var blocks = $('.iki-block');
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) sticky.setAttribute('data-active', en.target.getAttribute('data-box')); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    blocks.forEach(function (b) { io2.observe(b); });
  }


  /* ---------- D2: scripted assistant demo (no input, nothing leaves the page) ---------- */
  var log = d.getElementById('demo-log');
  if (log) {
    var QA = [
      { a: L.qa[0][0], b: L.qa[0][1], s: 3 },
      { a: L.qa[1][0], b: L.qa[1][1], s: 2 },
      { a: L.qa[2][0], b: L.qa[2][1], s: 2 },
      { a: L.qa[3][0], b: L.qa[3][1], s: 1, go: true },
      { a: L.qa[4][0], b: L.qa[4][1], s: 4, rule: true, note: L.note }
    ];
    var chips = $('.chip'), resetBtn = d.getElementById('demo-reset'), toast = d.getElementById('demo-toast'), done = d.getElementById('prep-done');
    var prepItems = $('.prep-list li'), queue = Promise.resolve(), gen = 0, toastT;
    var el = function (tag, cls, text) { var e = d.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
    var scrollDown = function () { log.scrollTop = log.scrollHeight; };
    var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    function check(n) {
      var li = prepItems[n - 1]; if (!li) return;
      if (!li.classList.contains('on')) {
        li.classList.add('on');
        if (motion) { li.classList.add('pulse'); setTimeout(function () { li.classList.remove('pulse'); }, 800); }
      }
      if (prepItems.every(function (x) { return x.classList.contains('on'); })) done.hidden = false;
    }
    function ask(i) {
      var my = gen, qa = QA[i];
      return queue = queue.then(function () {
        if (my !== gen) return;
        var u = el('div', 'msg msg-user'); u.appendChild(el('p', null, chips[i].textContent)); log.appendChild(u); scrollDown();
        var bot = el('div', 'msg msg-bot'), p = el('p');
        var finish = function () {
          var badge = el('span', 'src' + (qa.rule ? ' src-rule' : ''), qa.b); bot.appendChild(badge);
          if (qa.go) {
            var go = el('button', 'go', L.go); go.type = 'button';
            go.addEventListener('click', function () {
              toast.textContent = L.toast;
              toast.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { toast.classList.remove('show'); }, 4000);
            });
            bot.insertBefore(go, badge);
          }
          if (qa.note) bot.appendChild(el('p', 'annot', qa.note));
          check(qa.s); scrollDown();
        };
        if (!motion) { p.textContent = qa.a; bot.appendChild(p); log.appendChild(bot); finish(); return; }
        var typing = el('div', 'typing'); typing.setAttribute('aria-label', L.typing); typing.innerHTML = '<i></i><i></i><i></i>';
        log.appendChild(typing); scrollDown();
        return wait(800).then(function () {
          if (my !== gen) return;
          typing.remove(); bot.appendChild(p); log.appendChild(bot);
          bot.setAttribute('aria-hidden', 'true'); // announce once, when complete
          var words = qa.a.split(' '), k = 0;
          return new Promise(function (res) {
            (function next() {
              if (my !== gen) return res();
              p.textContent = words.slice(0, ++k).join(' '); scrollDown();
              if (k < words.length) setTimeout(next, 45); else { bot.removeAttribute('aria-hidden'); finish(); res(); }
            })();
          });
        });
      });
    }
    chips.forEach(function (c, i) {
      c.addEventListener('click', function () { c.classList.add('used'); resetBtn.hidden = false; ask(i); });
    });
    resetBtn.addEventListener('click', function () {
      gen++; queue = Promise.resolve();
      $('.msg, .typing', log).forEach(function (m) { if (!m.hasAttribute('data-greet')) m.remove(); });
      chips.forEach(function (c) { c.classList.remove('used'); });
      prepItems.forEach(function (li) { li.classList.remove('on', 'pulse'); });
      done.hidden = true; toast.classList.remove('show'); resetBtn.hidden = true; log.scrollTop = 0; chips[0].focus();
    });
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
        btn.textContent = L.copied; btn.classList.add('done'); if (status) status.textContent = L.copiedSr;
        clearTimeout(btn._t); btn._t = setTimeout(function () { btn.textContent = L.copy; btn.classList.remove('done'); if (status) status.textContent = ''; }, 2000);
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
  /* Mobile menu (same behaviour as main.js; only the Turkish page has one) */
  var mBtn = d.getElementById('menu-btn'), menu = d.getElementById('menu'), mClose = d.getElementById('menu-close');
  if (mBtn && menu && mClose) {
    var setMenu = function (open, back) {
      menu.hidden = !open;
      mBtn.setAttribute('aria-expanded', String(open));
      root.classList.toggle('menu-open', open);
      if (open) mClose.focus(); else if (back) mBtn.focus();
    };
    mBtn.addEventListener('click', function () { setMenu(true); });
    mClose.addEventListener('click', function () { setMenu(false, true); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !menu.hidden) setMenu(false, true); });
    window.addEventListener('resize', function () { if (!menu.hidden && window.innerWidth >= 900) setMenu(false); });
  }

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
