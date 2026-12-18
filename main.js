/*===============================================================
  Phuong Tran — portfolio behaviour
  Vanilla JS, no dependencies. Every block guards its own nodes so
  a missing section never breaks the rest of the page, and the page
  stays fully usable with JavaScript turned off.
================================================================*/
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  /*=============== THEME ===============*/
  var themeToggle = document.getElementById('theme-toggle');

  function labelTheme() {
    if (!themeToggle) return;
    themeToggle.setAttribute('aria-label', root.dataset.theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  }

  if (themeToggle) {
    labelTheme();
    themeToggle.addEventListener('click', function () {
      var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      labelTheme();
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

  document.addEventListener('click', function (e) {
    if (!navList || !navList.classList.contains('is-open')) return;
    if (!e.target.closest('.nav')) setNav(false);
  });

  /*=============== HEADER, SCROLL SPY, PROGRESS, BACK TO TOP ===============*/
  var header = document.getElementById('header');
  var progress = document.getElementById('progress');
  var toTop = document.querySelector('.to-top');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav__link'));

  navLinks.forEach(function (link) {
    link.addEventListener('click', function () { setNav(false); });
  });

  var spyLinks = navLinks.filter(function (link) {
    return (link.getAttribute('href') || '').charAt(0) === '#';
  });
  var sections = spyLinks
    .map(function (link) { return document.querySelector(link.getAttribute('href')); })
    .filter(Boolean);

  var ticking = false;

  function onScroll() {
    var y = window.scrollY;
    var max = document.documentElement.scrollHeight - window.innerHeight;

    if (header) header.classList.toggle('is-scrolled', y > 8);
    if (progress) progress.style.setProperty('--p', max > 0 ? Math.min(1, y / max).toFixed(4) : 0);
    if (toTop) toTop.classList.toggle('is-visible', y > window.innerHeight * 1.2);

    // The section whose top has most recently passed the header line wins.
    var line = y + (header ? header.offsetHeight : 0) + 80;
    var current = null;
    sections.forEach(function (section) {
      if (section.offsetTop <= line) current = section.id;
    });

    spyLinks.forEach(function (link) {
      var on = link.getAttribute('href') === '#' + current;
      link.classList.toggle('is-active', on);
      if (on) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });

    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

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

  /*=============== PROJECT FILTERS ===============*/
  // The toolbar ships hidden, so without JavaScript the list is simply complete.
  var filterBar = document.querySelector('.filters');
  var projItems = Array.prototype.slice.call(document.querySelectorAll('#history .proj'));

  if (filterBar && projItems.length) {
    var chips = Array.prototype.slice.call(filterBar.querySelectorAll('.chip'));
    var counter = document.getElementById('filter-count');
    var toggleAll = document.getElementById('toggle-all');

    function matches(item, filter) {
      return filter === 'all' || (' ' + (item.dataset.cat || '') + ' ').indexOf(' ' + filter + ' ') > -1;
    }

    // Show how many projects sit behind each chip.
    chips.forEach(function (chip) {
      var n = projItems.filter(function (item) { return matches(item, chip.dataset.filter); }).length;
      var badge = document.createElement('span');
      badge.className = 'chip__n';
      badge.textContent = ' ' + n;
      chip.appendChild(badge);
    });

    function visibleItems() {
      return projItems.filter(function (item) { return !item.hidden; });
    }

    function syncToggleLabel() {
      if (!toggleAll) return;
      var items = visibleItems();
      var allOpen = items.length > 0 && items.every(function (item) { return item.open; });
      toggleAll.textContent = allOpen ? 'Close all' : 'Open all';
    }

    function apply(filter) {
      var shown = 0;
      projItems.forEach(function (item) {
        var on = matches(item, filter);
        item.hidden = !on;
        if (on) shown++;
      });
      chips.forEach(function (chip) {
        var on = chip.dataset.filter === filter;
        chip.classList.toggle('is-on', on);
        chip.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      if (counter) {
        counter.textContent = filter === 'all'
          ? projItems.length + ' projects'
          : 'Showing ' + shown + ' of ' + projItems.length;
      }
      syncToggleLabel();
    }

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () { apply(chip.dataset.filter); });
    });

    if (toggleAll) {
      toggleAll.addEventListener('click', function () {
        var items = visibleItems();
        var open = !items.every(function (item) { return item.open; });
        items.forEach(function (item) { item.open = open; });
        syncToggleLabel();
      });
      projItems.forEach(function (item) {
        item.addEventListener('toggle', syncToggleLabel);
      });
    }

    filterBar.hidden = false;
    apply('all');
  }

  /*=============== REVEAL + CHART DRAW-IN ===============*/
  // Without IntersectionObserver (or with reduced motion) everything is
  // simply shown, so nothing can get stuck invisible.
  var revealTargets = document.querySelectorAll('.section__head, .tri__item, .proof, .product, .case, .proj, .xp, .kit, .chart, .about, .contact__inner > *');
  var charts = document.querySelectorAll('.bars');

  if ('IntersectionObserver' in window && !reduced) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add(entry.target.classList.contains('bars') ? 'is-drawn' : 'is-in');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.04 });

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
