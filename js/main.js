/* Grace Ashioma — portfolio interactions */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Year ---------- */
  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();

  /* ---------- Nav: scrolled state, mobile menu, current section ---------- */
  var nav = $('.nav'), toggle = $('#navToggle');
  function onScroll() { nav.classList.toggle('is-scrolled', window.scrollY > 40); }
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  function setMenu(open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  }
  toggle.addEventListener('click', function () { setMenu(!nav.classList.contains('is-open')); });
  $$('#navLinks a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) setMenu(false); });

  var links = $$('#navLinks a[href^="#"]:not(.nav__cta)');
  if ('IntersectionObserver' in window) {
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var key = en.target.dataset.nav || ('#' + en.target.id); links.forEach(function (l) { l.classList.toggle('is-current', l.getAttribute('href') === key); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    links.forEach(function (l) { var t = $(l.getAttribute('href')); if (t) secObs.observe(t); }); $$('[data-nav]').forEach(function (t) { secObs.observe(t); });
  }

  /* ---------- Reveal on scroll ---------- */
  var reveals = $$('.reveal');
  if (!('IntersectionObserver' in window) || reduce) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, sibs = $$('.reveal', el.parentElement).filter(function (s) { return s.parentElement === el.parentElement; });
        var i = Math.max(0, sibs.indexOf(el));
        el.style.transitionDelay = Math.min(i * 90, 450) + 'ms';
        el.classList.add('is-in');
        setTimeout(function () { el.style.transitionDelay = ''; }, 1400);
        obs.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { obs.observe(el); });
  }

  /* ---------- Count-up numbers ---------- */
  function countUp(el) {
    var to = parseFloat(el.dataset.to), pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
    if (reduce) { el.textContent = pre + to + suf; return; }
    var start = null, dur = 1600;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + Math.round(to * e) + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counts = $$('.count');
  if ('IntersectionObserver' in window) {
    var cObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { countUp(en.target); cObs.unobserve(en.target); } });
    }, { threshold: 0.6 });
    counts.forEach(function (c) { c.textContent = (c.dataset.prefix || '') + '0' + (c.dataset.suffix || ''); cObs.observe(c); });
  }

  /* ---------- Horizontal tracks: buttons, drag, progress ---------- */
  function setupTrack(track, progress) {
    if (!track) return;
    var ctrl = $('.carousel-ctrl[data-for="' + track.id + '"]');
    function stepSize() { var f = track.firstElementChild; return f ? f.getBoundingClientRect().width + 28 : 400; }
    if (ctrl) $$('.cbtn[data-dir]', ctrl).forEach(function (b) {
      b.addEventListener('click', function () { track.scrollBy({ left: stepSize() * +b.dataset.dir, behavior: reduce ? 'auto' : 'smooth' }); });
    });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); track.scrollBy({ left: stepSize(), behavior: 'smooth' }); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); track.scrollBy({ left: -stepSize(), behavior: 'smooth' }); }
    });
    function upd() {
      if (!progress) return;
      var max = track.scrollWidth - track.clientWidth;
      var vis = track.clientWidth / track.scrollWidth;
      progress.style.width = Math.max(vis, max > 0 ? vis + (1 - vis) * (track.scrollLeft / max) : 1) * 100 + '%';
    }
    track.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd();

    // Mouse drag (touch uses native scrolling)
    var down = false, sx = 0, sl = 0, moved = false;
    track.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false; sx = e.clientX; sl = track.scrollLeft;
    });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - sx;
      if (Math.abs(dx) > 6) { moved = true; track.classList.add('is-dragging'); }
      if (moved) track.scrollLeft = sl - dx;
    });
    window.addEventListener('pointerup', function () {
      if (!down) return; down = false;
      if (moved) {
        track.classList.remove('is-dragging');
        var w = stepSize(), target = Math.round(track.scrollLeft / w) * w;
        track.scrollTo({ left: target, behavior: 'smooth' });
        // swallow the click that follows a drag
        track.addEventListener('click', function sw(ev) { ev.preventDefault(); ev.stopPropagation(); track.removeEventListener('click', sw, true); }, true);
      }
    });
    return { step: stepSize };
  }
  var caseTrack = $('#caseTrack');
  var caseApi = setupTrack(caseTrack, $('#caseProgress'));

  /* ---------- Case study autoplay ---------- */
  (function autoplay(track, btn) {
    if (!track || !caseApi) return;
    var userPaused = reduce, hover = false, inView = false, holdUntil = 0, DELAY = 4500;
    function label() {
      btn.classList.toggle('is-paused', userPaused);
      btn.setAttribute('aria-pressed', String(userPaused));
      btn.setAttribute('aria-label', userPaused ? 'Play automatic sliding' : 'Pause automatic sliding');
    }
    label();
    btn.addEventListener('click', function () { userPaused = !userPaused; label(); holdUntil = Date.now() + 1500; });
    track.addEventListener('mouseenter', function () { hover = true; });
    track.addEventListener('mouseleave', function () { hover = false; });
    function hold() { holdUntil = Date.now() + 8000; }
    ['touchstart', 'pointerdown', 'wheel', 'keydown'].forEach(function (ev) { track.addEventListener(ev, hold, { passive: true }); });
    $$('.carousel-ctrl[data-for="caseTrack"] .cbtn[data-dir]').forEach(function (b) { b.addEventListener('click', hold); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { inView = en[0].isIntersecting; }, { threshold: 0.35 }).observe(track);
    } else { inView = true; }
    setInterval(function () {
      if (userPaused || hover || !inView || document.hidden || Date.now() < holdUntil) return;
      if (track.contains(document.activeElement)) return;
      if (!$('#lightbox').hidden) return;
      var max = track.scrollWidth - track.clientWidth;
      if (track.scrollLeft >= max - 8) track.scrollTo({ left: 0, behavior: 'smooth' });
      else track.scrollBy({ left: caseApi.step(), behavior: 'smooth' });
    }, DELAY);
  })(caseTrack, $('#casePlay'));
  setupTrack($('#pbTrack'), $('#pbProgress'));

  /* ---------- Gallery filters ---------- */
  var filters = $$('.filter'), items = $$('.g');
  filters.forEach(function (f) {
    f.addEventListener('click', function () {
      var cat = f.dataset.filter;
      filters.forEach(function (x) { var on = x === f; x.classList.toggle('is-active', on); x.setAttribute('aria-pressed', String(on)); });
      items.forEach(function (it) {
        var show = cat === 'all' || it.dataset.cat === cat;
        it.classList.toggle('is-hidden', !show);
        it.toggleAttribute('data-filtered-out', !show);
      });
    });
  });

  /* ---------- Lightbox ---------- */
  var lb = $('#lightbox'), lbImg = $('.lb__img', lb), lbText = $('.lb__text', lb), lbCount = $('.lb__count', lb);
  var group = [], idx = 0, lastFocus = null;
  function groupItems(name) {
    var seen = {};
    return $$('[data-lightbox="' + name + '"]').filter(function (el) {
      if (el.hasAttribute('data-filtered-out') || seen[el.dataset.src]) return false;
      seen[el.dataset.src] = true; return true;
    });
  }
  function show(i) {
    idx = (i + group.length) % group.length;
    var el = group[idx];
    lbImg.src = el.dataset.src;
    lbImg.alt = el.dataset.caption || '';
    lbText.textContent = el.dataset.caption || '';
    lbCount.textContent = group.length > 1 ? (idx + 1) + ' / ' + group.length : '';
  }
  function openLb(name, startEl) {
    group = groupItems(name);
    if (!group.length) return;
    lastFocus = document.activeElement;
    lb.hidden = false; lb.classList.add('is-open');
    lb.classList.toggle('is-single', group.length < 2);
    lb.classList.toggle('is-doc', group[0].hasAttribute('data-doc'));
    lb.scrollTop = 0;
    document.body.style.overflow = 'hidden';
    show(startEl ? Math.max(0, group.findIndex(function (g) { return g.dataset.src === startEl.dataset.src; })) : 0);
    $('.lb__close', lb).focus();
  }
  function closeLb() {
    lb.hidden = true; lb.classList.remove('is-open'); document.body.style.overflow = '';
    lbImg.src = '';
    if (lastFocus) lastFocus.focus();
  }
  document.addEventListener('click', function (e) {
    var opener = e.target.closest('[data-open]');
    if (opener) { openLb(opener.dataset.open); return; }
    var t = e.target.closest('button[data-lightbox]');
    if (t) openLb(t.dataset.lightbox, t);
  });
  $('.lb__close', lb).addEventListener('click', closeLb);
  $('.lb__prev', lb).addEventListener('click', function () { show(idx - 1); });
  $('.lb__next', lb).addEventListener('click', function () { show(idx + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lb__fig')) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowRight') show(idx + 1);
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'Tab') { // keep focus inside the dialog
      var f = $$('button', lb), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  // Touch swipe inside lightbox
  var tx = null;
  lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (tx === null) return;
    var dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
  });

  /* ---------- Tool icons: fall back to monogram if a logo can't load ---------- */
  $$('.tool__ic img').forEach(function (img) {
    function fail() { img.parentElement.classList.add('is-mono'); }
    if (img.complete && img.naturalWidth === 0) fail();
    img.addEventListener('error', fail);
  });

  /* ---------- Subtle hero parallax ---------- */
  var portrait = $('.portrait');
  if (portrait && !reduce && window.matchMedia('(pointer: fine)').matches) {
    var raf = null;
    window.addEventListener('scroll', function () {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = null;
        var s = Math.min(window.scrollY, 800);
        portrait.style.transform = 'translateY(' + (s * 0.08) + 'px)';
      });
    }, { passive: true });
  }

  /* ---------- Pause the SVG plane for reduced motion ---------- */
  var route = $('#routeSvg');
  if (route && reduce && route.pauseAnimations) route.pauseAnimations();
})();
