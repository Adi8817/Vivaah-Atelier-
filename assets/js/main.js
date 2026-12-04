/* Reveal, services prefill, portfolio filter + lightbox, destinations, testimonials, enquiry form */
(function () {
  document.documentElement.classList.add('js');

  // Reveal on scroll
  var reveals = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  var form = document.querySelector('[data-form]');

  // Service rows and destination links pre-fill the form
  document.querySelectorAll('[data-service]').forEach(function (link) {
    link.addEventListener('click', function () {
      var box = form.querySelector('input[name="services"][value="' + link.dataset.service + '"]');
      if (box) box.checked = true;
    });
  });
  document.querySelectorAll('[data-destination]').forEach(function (link) {
    link.addEventListener('click', function () {
      form.elements.destination.value = link.dataset.destination;
      clearError(form.elements.destination);
    });
  });
  document.querySelectorAll('[data-focus-form]').forEach(function (link) {
    link.addEventListener('click', function () {
      setTimeout(function () { form.elements.name.focus({ preventScroll: true }); }, 700);
    });
  });

  // Services: hover / click / focus selects the featured image
  var svcItems = document.querySelectorAll('[data-svc-index]');
  var svcImgs = document.querySelectorAll('.svc-feature__img');
  var svcTitles = document.querySelectorAll('.svc-feature__title');
  var svcCurrent = document.querySelector('[data-svc-current]');
  function selectService(i) {
    [svcItems, svcImgs, svcTitles].forEach(function (set) {
      set.forEach(function (el, k) { el.classList.toggle('is-active', k === i); });
    });
    if (svcCurrent) svcCurrent.textContent = String(i + 1).padStart(2, '0');
  }
  svcItems.forEach(function (item) {
    var i = Number(item.dataset.svcIndex);
    item.addEventListener('mouseenter', function () { selectService(i); });
    item.addEventListener('focus', function () { selectService(i); });
    item.addEventListener('click', function () { selectService(i); });
    item.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target === item) item.querySelector('.svc-item__link').click();
    });
  });

  // Portfolio filter
  var tiles = Array.prototype.slice.call(document.querySelectorAll('[data-gallery] .tile'));
  var filters = document.querySelectorAll('[data-filter]');
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var cat = btn.dataset.filter;
      filters.forEach(function (b) {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      tiles.forEach(function (t) { t.classList.toggle('is-hidden', cat !== 'all' && t.dataset.cat !== cat); });
      var grid = document.querySelector('[data-gallery]');
      grid.classList.toggle('is-filtered', cat !== 'all');
      var countEl = document.querySelector('[data-gallery-count]');
      if (countEl) countEl.textContent = tiles.filter(function (t) { return !t.classList.contains('is-hidden'); }).length;
    });
  });

  // Lightbox (cycles through visible tiles)
  var lb = document.querySelector('[data-lightbox]');
  var lbImg = lb.querySelector('[data-lb-img]');
  var lbCap = lb.querySelector('[data-lb-caption]');
  var lbIndex = 0, lastFocus = null;
  function visibleTiles() { return tiles.filter(function (t) { return !t.classList.contains('is-hidden'); }); }
  function showLb(i) {
    var list = visibleTiles();
    lbIndex = (i + list.length) % list.length;
    var img = list[lbIndex].querySelector('img');
    lbImg.src = img.src; lbImg.alt = img.alt;
    lbCap.textContent = list[lbIndex].querySelector('figcaption').lastChild.textContent.trim();
  }
  function openLb(tile) {
    lastFocus = document.activeElement;
    showLb(visibleTiles().indexOf(tile));
    lb.hidden = false; document.body.style.overflow = 'hidden';
    lb.querySelector('[data-lb-close]').focus();
  }
  function closeLb() {
    lb.hidden = true; document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  }
  tiles.forEach(function (t) { t.querySelector('.tile__btn').addEventListener('click', function () { openLb(t); }); });
  lb.querySelector('[data-lb-close]').addEventListener('click', closeLb);
  lb.querySelector('[data-lb-prev]').addEventListener('click', function () { showLb(lbIndex - 1); });
  lb.querySelector('[data-lb-next]').addEventListener('click', function () { showLb(lbIndex + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowRight') showLb(lbIndex + 1);
    if (e.key === 'ArrowLeft') showLb(lbIndex - 1);
  });

  // Destinations scroller
  var track = document.querySelector('[data-dest-track]');
  function step() { var card = track.querySelector('.dest'); return card ? card.offsetWidth + 28 : 320; }
  document.querySelector('[data-dest-prev]').addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
  document.querySelector('[data-dest-next]').addEventListener('click', function () { track.scrollBy({ left: step(), behavior: 'smooth' }); });

  // Testimonials
  var quotes = document.querySelectorAll('.testi__quote');
  var photos = document.querySelectorAll('.testi__photo');
  var dots = document.querySelectorAll('[data-testi-dot]');
  var tIndex = 0, tTimer;
  function showQuote(i) {
    tIndex = (i + quotes.length) % quotes.length;
    [quotes, photos, dots].forEach(function (set) {
      set.forEach(function (el, k) { el.classList.toggle('is-active', k === tIndex); });
    });
  }
  function autoQuote() { clearInterval(tTimer); tTimer = setInterval(function () { showQuote(tIndex + 1); }, 7000); }
  dots.forEach(function (d, k) { d.addEventListener('click', function () { showQuote(k); autoQuote(); }); });
  if (quotes.length) autoQuote();

  // Enquiry form
  var success = document.querySelector('[data-form-success]');
  var dateInput = form.elements.date;
  dateInput.min = new Date().toISOString().slice(0, 10);

  function setError(input, msg) {
    var field = input.closest('.field');
    field.classList.add('is-invalid');
    input.setAttribute('aria-invalid', 'true');
    field.querySelector('.field__error').textContent = msg;
  }
  function clearError(input) {
    var field = input.closest('.field');
    if (!field) return;
    field.classList.remove('is-invalid');
    input.removeAttribute('aria-invalid');
    var err = field.querySelector('.field__error');
    if (err) err.textContent = '';
  }
  form.addEventListener('input', function (e) { clearError(e.target); });
  form.addEventListener('change', function (e) { clearError(e.target); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements, first = null;
    function check(input, ok, msg) { if (!ok) { setError(input, msg); first = first || input; } }
    check(f.name, f.name.value.trim().length >= 2, 'Please enter your full name.');
    check(f.email, /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.value.trim()), 'Please enter a valid email address.');
    check(f.phone, f.phone.value.replace(/\D/g, '').length >= 7, 'Please enter a valid phone number.');
    check(f.date, !!f.date.value && f.date.value >= dateInput.min, f.date.value ? 'The date should be in the future.' : 'Please choose a wedding date.');
    check(f.destination, !!f.destination.value, 'Please choose a destination.');
    check(f.guests, !!f.guests.value, 'Please choose a guest count.');
    if (first) { first.focus(); return; }

    success.querySelector('[data-first-name]').textContent = f.name.value.trim().split(' ')[0];
    form.hidden = true;
    success.hidden = false;
  });

  document.querySelector('[data-form-reset]').addEventListener('click', function () {
    form.reset();
    success.hidden = true;
    form.hidden = false;
    form.elements.name.focus();
  });
})();

// Testimonials slider: native scroll-snap + arrows, dots and gentle autoplay
(function () {
  var root = document.querySelector('[data-voices]');
  if (!root) return;
  var track = root.querySelector('[data-voices-track]');
  var cards = track.children;
  var prev = root.querySelector('[data-voices-prev]');
  var next = root.querySelector('[data-voices-next]');
  var dotsWrap = root.querySelector('[data-voices-dots]');
  var timer;

  function step() { return cards[0].getBoundingClientRect().width + parseFloat(getComputedStyle(track).columnGap || 0); }
  function pages() { return Math.max(1, Math.round((track.scrollWidth - track.clientWidth) / step()) + 1); }
  function current() { return Math.round(track.scrollLeft / step()); }
  function go(i) { track.scrollTo({ left: Math.max(0, Math.min(i, pages() - 1)) * step() }); }

  function buildDots() {
    dotsWrap.innerHTML = '';
    for (var i = 0; i < pages(); i++) {
      var d = document.createElement('button');
      d.type = 'button'; d.className = 'voices__dot'; d.setAttribute('aria-label', 'Go to testimonial ' + (i + 1));
      d.addEventListener('click', (function (k) { return function () { go(k); restart(); }; })(i));
      dotsWrap.appendChild(d);
    }
    update();
  }
  function update() {
    var i = current(), n = pages();
    Array.prototype.forEach.call(dotsWrap.children, function (d, k) { d.classList.toggle('is-active', k === i); });
    prev.disabled = i <= 0; next.disabled = i >= n - 1;
  }
  function restart() {
    clearInterval(timer);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    timer = setInterval(function () { var i = current(); go(i >= pages() - 1 ? 0 : i + 1); }, 6000);
  }

  prev.addEventListener('click', function () { go(current() - 1); restart(); });
  next.addEventListener('click', function () { go(current() + 1); restart(); });
  track.addEventListener('scroll', function () { window.requestAnimationFrame(update); }, { passive: true });
  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(current() + 1); restart(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(current() - 1); restart(); }
  });
  root.addEventListener('mouseenter', function () { clearInterval(timer); });
  root.addEventListener('mouseleave', restart);
  root.addEventListener('focusin', function () { clearInterval(timer); });
  window.addEventListener('resize', buildDots);
  buildDots();
  restart();
})();





/* Prototype 02 · Enquiry section (refined): UI state only.
   Validation and submit stay in assets/js/main.js. */
(function () {
  'use strict';
  var root = document.querySelector('.enquiry--refined');
  if (!root) return;

  root.querySelectorAll('select').forEach(function (sel) {
    function sync() { sel.classList.toggle('is-filled', !!sel.value); }
    sel.addEventListener('change', sync); sync();
  });

  /* Tick on completed contact fields */
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  root.querySelectorAll('#f-name, #f-email, #f-phone').forEach(function (el) {
    function ok() { var v = el.value.trim(); return el.type === 'email' ? emailRe.test(v) : el.type === 'tel' ? v.replace(/\D/g, '').length >= 7 : v.length > 1; }
    function sync() { el.closest('.field').classList.toggle('is-done', ok()); }
    el.addEventListener('input', sync); el.addEventListener('blur', sync);
  });
  var again0 = root.querySelector('[data-form-reset]');
  if (again0) again0.addEventListener('click', function () { root.querySelectorAll('.field.is-done').forEach(function (f) { f.classList.remove('is-done'); }); });

  var ms = root.querySelector('[data-enq4-ms]');
  if (ms) {
    var value = ms.querySelector('[data-enq4-ms-value]');
    var count = ms.querySelector('[data-enq2-count]');
    var boxes = ms.querySelectorAll('input[type="checkbox"]');
    function update() {
      var picked = [];
      boxes.forEach(function (b) { if (b.checked) picked.push(b.closest('label').querySelector('.enq4-ms__text').textContent); });
      value.textContent = picked.length ? picked.join(', ') : 'Select services';
      ms.classList.toggle('has-value', picked.length > 0);
      count.textContent = picked.length; count.hidden = picked.length === 0;
    }
    boxes.forEach(function (b) { b.addEventListener('change', update); });
    ms.querySelector('[data-enq4-ms-clear]').addEventListener('click', function () { boxes.forEach(function (b) { b.checked = false; }); update(); });
    ms.querySelector('[data-enq4-ms-done]').addEventListener('click', function () { ms.open = false; ms.querySelector('summary').focus(); });
    document.addEventListener('click', function (e) { if (ms.open && !ms.contains(e.target)) ms.open = false; });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ms.open) { ms.open = false; ms.querySelector('summary').focus(); } });
    var form = root.querySelector('[data-form]');
    if (form) form.addEventListener('reset', function () { setTimeout(update, 0); });
    var again = root.querySelector('[data-form-reset]');
    if (again) again.addEventListener('click', function () { setTimeout(function () { update(); root.querySelectorAll('select').forEach(function (s) { s.classList.remove('is-filled'); }); }, 0); });
    update();
  }
})();
