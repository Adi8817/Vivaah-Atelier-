/* Header state, mobile menu links, current-section highlight */
(function () {
  var header = document.querySelector('[data-header]');
  var menuEl = document.getElementById('mobileMenu');

  function updateHeader() {
    header.classList.toggle('is-solid', window.scrollY > 40);
  }
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  // Mobile menu: close first, then scroll to the section
  document.querySelectorAll('[data-menu-link]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var target = document.querySelector(link.getAttribute('href'));
      if (!target || !window.bootstrap) return;
      e.preventDefault();
      var menu = bootstrap.Offcanvas.getOrCreateInstance(menuEl);
      menuEl.addEventListener('hidden.bs.offcanvas', function onHidden() {
        menuEl.removeEventListener('hidden.bs.offcanvas', onHidden);
        window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 64, behavior: 'smooth' });
      });
      menu.hide();
    });
  });

  // Highlight the nav link for the section in view
  var links = Array.prototype.slice.call(document.querySelectorAll('.header__nav a'));
  if (!('IntersectionObserver' in window)) return;
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var id = '#' + entry.target.id;
      links.forEach(function (a) { a.classList.toggle('is-current', a.getAttribute('href') === id); });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(function (a) {
    var s = document.querySelector(a.getAttribute('href'));
    if (s) spy.observe(s);
  });
})();
