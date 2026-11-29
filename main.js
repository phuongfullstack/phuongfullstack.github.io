/*===============================================================
  Phuong Tran — portfolio behaviour
  Vanilla JS, no dependencies. Every block guards its own nodes so
  a missing section never breaks the rest of the page.
================================================================*/
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  /*=============== THEME ===============*/
  var themeToggle = document.getElementById('theme-toggle');

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (e) {}
    });
  }

  /*=============== MOBILE NAV ===============*/
  var navList = document.getElementById('nav-list');
  var navToggle = document.getElementById('nav-toggle');

  function setNav(open) {
    if (!navList || !navToggle) return;
    navList.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }

  if (navToggle) {
    navToggle.addEventListener('click', function () {
      setNav(navToggle.getAttribute('aria-expanded') !== 'true');
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setNav(false);
  });

  /*=============== HEADER STATE + SCROLL SPY ===============*/
  var header = document.getElementById('header');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav__link'));

  navLinks.forEach(function (link) {
    link.addEventListener('click', function () { setNav(false); });
  });

  var sections = navLinks
    .map(function (link) { return document.querySelector(link.getAttribute('href')); })
    .filter(Boolean);

  var ticking = false;

  function onScroll() {
    var y = window.scrollY;
    if (header) header.classList.toggle('is-scrolled', y > 8);

    // The section whose top has most recently passed the header line wins.
    var line = y + (header ? header.offsetHeight : 0) + 80;
    var current = null;
    sections.forEach(function (section) {
      if (section.offsetTop <= line) current = section.id;
    });

    navLinks.forEach(function (link) {
      link.classList.toggle('is-active', link.getAttribute('href') === '#' + current);
    });

    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });

  onScroll();

  /*=============== COPY EMAIL ===============*/
  document.querySelectorAll('.copy').forEach(function (button) {
    button.addEventListener('click', function () {
      var value = button.dataset.copy || '';
      if (!navigator.clipboard || !navigator.clipboard.writeText) return;
      navigator.clipboard.writeText(value).then(function () {
        button.classList.add('is-done');
        button.setAttribute('aria-label', 'Email address copied');
        setTimeout(function () {
          button.classList.remove('is-done');
          button.setAttribute('aria-label', 'Copy email address');
        }, 1600);
      }, function () {});
    });
  });

  /*=============== REVEAL + CHART DRAW-IN ===============*/
  // Without IntersectionObserver (or with reduced motion) everything is
  // simply shown, so nothing can get stuck invisible.
  var revealTargets = document.querySelectorAll('.section__head, .case, .proj, .xp, .skill-list, .chart, .about, .contact .container > *');
  var charts = document.querySelectorAll('.bars');

  if ('IntersectionObserver' in window && !reduced) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add(entry.target.classList.contains('bars') ? 'is-drawn' : 'is-in');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

    revealTargets.forEach(function (el) {
      el.classList.add('reveal');
      observer.observe(el);
    });
    charts.forEach(function (c) { observer.observe(c); });
  } else {
    charts.forEach(function (c) { c.classList.add('is-drawn'); });
  }

  /*=============== FOOTER YEAR ===============*/
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
})();
