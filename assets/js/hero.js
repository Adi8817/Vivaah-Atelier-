/* Hero: cross-fading background images with progress tabs */
(function () {
  var hero = document.querySelector('[data-hero]');
  if (!hero) return;
  var imgs = hero.querySelectorAll('.hero__img');
  var tabs = hero.querySelectorAll('[data-hero-tab]');
  var current = 0;

  function goTo(i) {
    current = (i + imgs.length) % imgs.length;
    imgs.forEach(function (img, k) { img.classList.toggle('is-active', k === current); });
    tabs.forEach(function (tab, k) {
      var on = k === current;
      tab.classList.remove('is-active');
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      if (on) { void tab.offsetWidth; tab.classList.add('is-active'); }
    });
  }

  // The active tab's progress bar drives autoplay
  tabs.forEach(function (tab, k) {
    tab.addEventListener('click', function () { goTo(k); });
    tab.querySelector('.hero__bar').addEventListener('animationend', function () {
      if (k === current) goTo(current + 1);
    });
  });

  hero.addEventListener('mouseenter', function () {
    if (window.matchMedia('(hover: hover)').matches) hero.classList.add('is-paused');
  });
  hero.addEventListener('mouseleave', function () { hero.classList.remove('is-paused'); });
  document.addEventListener('visibilitychange', function () {
    hero.classList.toggle('is-paused', document.hidden);
  });
})();
