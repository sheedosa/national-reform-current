/* National Reform Movement — site behaviour
   Smooth scrolling (Lenis, MIT), scroll-linked motion and reveals.
   Everything animates transform/opacity only, and is skipped for
   visitors who ask for reduced motion. */
(function () {
  'use strict';
  window.__nrm = true; // tells the page the script loaded; otherwise content is shown without motion

  var root = document.documentElement;
  var header = document.querySelector('.site-header');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var HEADER_OFFSET = 84;

  /* ---- Smooth scrolling ---- */
  var lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.1, wheelMultiplier: 1, anchors: false, autoRaf: true });
  }
  function scrollToEl(el) {
    if (lenis) lenis.scrollTo(el, { offset: -HEADER_OFFSET, duration: 1.2 });
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }

  /* ---- Language switch: short fade, then go to the other page ---- */
  var sw = document.querySelector('a.lang');
  if (sw && !reduce) {
    sw.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      document.body.classList.add('lang-fade');
      var href = sw.href + location.hash;
      setTimeout(function () { location.href = href; }, 180);
    });
  }
  window.addEventListener('pageshow', function () { document.body.classList.remove('lang-fade'); });

  /* ---- Mobile menu ---- */
  var menuBtn = document.querySelector('.menu-btn');
  // while the menu is open, keep keyboard and screen-reader focus inside it
  function setInert(on) {
    ['main', 'footer'].forEach(function (sel) { var el = document.querySelector(sel); if (el) el.inert = on; });
  }
  function closeMenu() {
    if (!root.classList.contains('menu-open')) return;
    root.classList.remove('menu-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    setInert(false);
    if (lenis) lenis.start();
  }
  menuBtn.addEventListener('click', function () {
    var open = root.classList.toggle('menu-open');
    menuBtn.setAttribute('aria-expanded', String(open));
    setInert(open);
    if (lenis) { if (open) lenis.stop(); else lenis.start(); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* ---- In-page links: close the menu, then glide to the section ---- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    var id = a.getAttribute('href').slice(1);
    var el = id ? document.getElementById(id) : null;
    if (!el) return;
    e.preventDefault();
    closeMenu();
    scrollToEl(el);
    history.replaceState(null, '', '#' + id);
  });
  if (location.hash && lenis) {
    var start = document.getElementById(location.hash.slice(1));
    if (start) window.addEventListener('load', function () { lenis.scrollTo(start, { offset: -HEADER_OFFSET, immediate: true }); });
  }

  /* ---- Stagger children inside revealed blocks ---- */
  document.querySelectorAll('.principles > li, .vision > li, .exp > li, .press > a, .trio > article, .tags > li').forEach(function (el) {
    var i = Array.prototype.indexOf.call(el.parentNode.children, el);
    el.classList.add('stg');
    el.style.setProperty('--i', String(Math.min(i, 8)));
    if (!el.closest('.reveal')) el.parentNode.classList.add('reveal');
  });
  document.querySelectorAll('.head h2, .contact h2').forEach(function (h) { h.classList.add('wipe'); });

  /* ---- Pull quote: split into words that brighten as you scroll ---- */
  var pull = document.querySelector('.pull');
  var words = [];
  if (pull && !reduce) {
    var text = pull.textContent.trim().split(/\s+/);
    pull.textContent = '';
    text.forEach(function (w, i) {
      var s = document.createElement('span');
      s.className = 'w';
      s.textContent = w;
      pull.appendChild(s);
      if (i < text.length - 1) pull.appendChild(document.createTextNode(' '));
      words.push(s);
    });
  }

  /* ---- Reveal on scroll + active nav link ---- */
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal, .wipe').forEach(function (el) { el.classList.add('in'); });
  }
  if ('IntersectionObserver' in window) {
    var links = {};
    document.querySelectorAll('.nav a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var a = links[en.target.id];
        if (a && en.isIntersecting) {
          Object.keys(links).forEach(function (k) { links[k].classList.remove('active'); links[k].removeAttribute('aria-current'); });
          a.classList.add('active');
          a.setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* ---- Scroll-linked motion ---- */
  var thread = document.querySelector('.thread i');
  var heroCopy = document.querySelector('.hero-copy');
  var weave = document.querySelector('.weave');
  var hexes = Array.prototype.slice.call(document.querySelectorAll('.hex'));
  var steps = document.querySelector('.steps');
  var stepItems = steps ? Array.prototype.slice.call(steps.children) : [];
  var portraitImg = document.querySelector('.portrait img');
  var vh = window.innerHeight, max = 1, lastY = 0, ticking = false;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function measure() { vh = window.innerHeight; max = Math.max(1, root.scrollHeight - vh); }
  // 0 when the element's top reaches `from` (fraction of viewport), 1 when it reaches `to`
  function progress(rect, from, to) { return clamp((vh * from - rect.top) / (vh * (from - to)), 0, 1); }

  function frame() {
    ticking = false;
    var y = window.scrollY;

    // read layout first
    var hexRects = hexes.map(function (h) { return h.parentNode.getBoundingClientRect(); });
    var stepsRect = steps ? steps.getBoundingClientRect() : null;
    var pullRect = words.length ? pull.getBoundingClientRect() : null;
    var portRect = portraitImg ? portraitImg.closest('.portrait').getBoundingClientRect() : null;

    // then write
    thread.style.transform = 'scaleY(' + clamp(y / max, 0, 1).toFixed(4) + ')';
    header.classList.toggle('scrolled', y > 24);
    header.classList.toggle('hide', y > lastY && y > 320 && !root.classList.contains('menu-open'));
    lastY = y;

    if (reduce) return;

    if (heroCopy && y < vh * 1.2) {
      heroCopy.style.transform = 'translate3d(0,' + (y * 0.22).toFixed(1) + 'px,0)';
      heroCopy.style.opacity = clamp(1 - y / (vh * 0.75), 0, 1).toFixed(3);
      if (weave) weave.style.transform = 'translate3d(0,' + (y * 0.1).toFixed(1) + 'px,0) scale(' + (1 - clamp(y / vh, 0, 1) * 0.06).toFixed(4) + ')';
    }

    hexes.forEach(function (h, i) {
      var r = hexRects[i];
      if (r.bottom < -200 || r.top > vh + 200) return;
      h.style.setProperty('--py', (-r.top * 0.18).toFixed(1) + 'px');
    });

    if (stepsRect) {
      var p = progress(stepsRect, 0.9, 0.45);
      steps.style.setProperty('--p', p.toFixed(3));
      stepItems.forEach(function (li, i) { li.classList.toggle('on', p >= i / stepItems.length + 0.04 || p === 1); });
    }

    if (pullRect) {
      var q = progress(pullRect, 0.85, 0.3) * (words.length + 2);
      words.forEach(function (w, i) { w.style.setProperty('--o', clamp(q - i, 0.22, 1).toFixed(2)); });
    }

  }
  function request() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }

  if (lenis) lenis.on('scroll', request);
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', function () { measure(); request(); }, { passive: true });
  if ('ResizeObserver' in window) new ResizeObserver(function () { measure(); }).observe(document.body);
  window.addEventListener('load', function () { measure(); request(); });
  requestAnimationFrame(function () { measure(); frame(); });

  if (reduce || !steps) stepItems.forEach(function (li) { li.classList.add('on'); });

  /* ---- Message form: checks the fields, sends in the background, reports the result ---- */
  var form = document.getElementById('msg');
  if (form && !form.hidden) {
    var statusEl = document.getElementById('msg-status');
    var submitBtn = form.querySelector('button[type="submit"]');
    var msg = function (key) { var el = form.querySelector('[data-msg="' + key + '"]'); return el ? el.textContent.trim() : ''; };
    var setStatus = function (key, cls) { statusEl.textContent = msg(key); statusEl.className = 'form-status ' + (cls || ''); };
    var fields = ['name', 'email', 'message'].map(function (n) { return form.elements[n]; });
    var check = function (el) {
      var bad = !el.value.trim() || !el.checkValidity();
      var err = document.getElementById('e-' + el.name);
      err.hidden = !bad;
      el.setAttribute('aria-invalid', String(bad));
      var ids = (el.getAttribute('aria-describedby') || '').split(' ').filter(function (i) { return i && i !== err.id; });
      if (bad) ids.push(err.id);
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' ')); else el.removeAttribute('aria-describedby');
      return !bad;
    };
    form.noValidate = true;
    fields.forEach(function (el) { el.addEventListener('blur', function () { if (el.getAttribute('aria-invalid') === 'true') check(el); }); });
    form.addEventListener('submit', function (e) {
      var firstBad = null;
      fields.forEach(function (el) { if (!check(el) && !firstBad) firstBad = el; });
      if (firstBad) { e.preventDefault(); firstBad.focus(); return; }
      var endpoint = form.getAttribute('data-ajax');
      if (!endpoint || !window.fetch) return; // fall back to a normal form post
      e.preventDefault();
      if (form.elements._honey.value) { setStatus('ok', 'ok'); return; }
      var data = {};
      Array.prototype.forEach.call(form.elements, function (el) { if (el.name && el.name !== '_next') data[el.name] = el.value; });
      submitBtn.disabled = true;
      setStatus('sending');
      fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json().then(function (j) { return r.ok && String(j.success) === 'true'; }); })
        .then(function (ok) { if (!ok) throw new Error('rejected'); form.reset(); setStatus('ok', 'ok'); statusEl.focus(); })
        .catch(function () { setStatus('fail', 'bad'); statusEl.focus(); })
        .then(function () { submitBtn.disabled = false; });
    });
    if (/[?&]sent=1/.test(location.search)) setStatus('ok', 'ok');
  }

  /* ---- Start the hero sequence once fonts are in ---- */
  function ready() { requestAnimationFrame(function () { root.classList.add('ready'); }); }
  if (document.fonts && document.fonts.ready) {
    var done = false;
    var go = function () { if (!done) { done = true; ready(); } };
    document.fonts.ready.then(go);
    setTimeout(go, 900);
  } else { ready(); }
})();
