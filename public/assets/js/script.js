/* You Got Sauce? — concept site interactions (vanilla, no dependencies) */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------------------------------------------------------------
     1. Open / closed status in Indian Standard Time
        Hours: every day, 11:30 AM – 1:00 AM (next day)
     --------------------------------------------------------------- */
  function istParts() {
    try {
      var fmt = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
      });
      var parts = fmt.formatToParts(new Date());
      var h = 0, m = 0;
      for (var i = 0; i < parts.length; i++) {
        if (parts[i].type === 'hour') h = parseInt(parts[i].value, 10) % 24;
        if (parts[i].type === 'minute') m = parseInt(parts[i].value, 10);
      }
      return { h: h, m: m, minutes: h * 60 + m };
    } catch (err) {
      var d = new Date();
      return { h: d.getHours(), m: d.getMinutes(), minutes: d.getHours() * 60 + d.getMinutes() };
    }
  }

  function updateOpenStatus() {
    var t = istParts();
    var open = t.minutes >= 690 || t.minutes < 60; // 11:30 -> 01:00
    var topText = document.getElementById('status-text');
    var topDot = document.getElementById('status-dot');
    var pill = document.getElementById('open-pill');
    var pillText = document.getElementById('open-pill-text');

    if (topText) topText.textContent = open ? 'Open now · till 1:00 AM' : 'Closed now · opens 11:30 AM';
    if (topDot) topDot.classList.toggle('is-closed', !open);
    if (pill) pill.classList.toggle('is-closed', !open);
    if (pillText) pillText.textContent = open ? 'Open now — closes at 1:00 AM' : 'Closed now — opens at 11:30 AM';
  }
  updateOpenStatus();
  window.setInterval(updateOpenStatus, 60000);

  /* ---------------------------------------------------------------
     2. Mobile navigation
     --------------------------------------------------------------- */
  var navToggle = document.querySelector('[data-nav-toggle]');
  var mobileNav = document.getElementById('mobile-nav');
  var desktopQuery = window.matchMedia('(min-width: 901px)');

  function setMobileNav(open) {
    if (!navToggle || !mobileNav) return;
    mobileNav.hidden = !open;
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('nav-open', open);
    if (open) {
      var first = mobileNav.querySelector('a, button');
      if (first) first.focus();
    }
  }

  if (navToggle && mobileNav) {
    navToggle.addEventListener('click', function () {
      setMobileNav(mobileNav.hidden);
    });

    mobileNav.addEventListener('click', function (e) {
      var link = e.target.closest('a');
      if (link) setMobileNav(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !mobileNav.hidden) {
        setMobileNav(false);
        navToggle.focus();
      }
    });

    document.addEventListener('click', function (e) {
      if (mobileNav.hidden) return;
      if (!e.target.closest('.site-header')) setMobileNav(false);
    });

    var onBreakpoint = function () {
      if (desktopQuery.matches) setMobileNav(false);
    };
    if (desktopQuery.addEventListener) desktopQuery.addEventListener('change', onBreakpoint);
    else if (desktopQuery.addListener) desktopQuery.addListener(onBreakpoint);
  }

  /* ---------------------------------------------------------------
     3. Order sheet (native <dialog>)
     --------------------------------------------------------------- */
  var orderDialog = document.getElementById('order-dialog');
  var openOrderButtons = document.querySelectorAll('[data-open-order]');

  function openOrder() {
    if (!orderDialog || typeof orderDialog.showModal !== 'function') return;
    if (mobileNav && !mobileNav.hidden) setMobileNav(false);
    if (orderDialog.open) return;
    orderDialog.showModal();
  }

  for (var i = 0; i < openOrderButtons.length; i++) {
    openOrderButtons[i].addEventListener('click', openOrder);
  }

  if (orderDialog) {
    orderDialog.addEventListener('click', function (e) {
      if (e.target === orderDialog) orderDialog.close();
    });
    var orderClose = orderDialog.querySelector('[data-order-close]');
    if (orderClose) orderClose.addEventListener('click', function () { orderDialog.close(); });
  }

  /* ---------------------------------------------------------------
     4. Menu category filters
     --------------------------------------------------------------- */
  var filterButtons = document.querySelectorAll('[data-filter]');
  var menuCards = document.querySelectorAll('#menu-grid .menu-card');
  var filterStatus = document.getElementById('filter-status');
  var labels = {
    all: 'Showing all 16 bestsellers',
    fries: 'Showing 3 loaded fries',
    burgers: 'Showing 3 burgers and sandos',
    ramen: 'Showing 3 ramen and noodle bowls',
    bowls: 'Showing 3 bowls and momos',
    sips: 'Showing 4 shakes and sips'
  };

  function applyFilter(filter) {
    var shown = 0;
    for (var i = 0; i < filterButtons.length; i++) {
      filterButtons[i].setAttribute('aria-pressed', filterButtons[i].getAttribute('data-filter') === filter ? 'true' : 'false');
    }
    for (var j = 0; j < menuCards.length; j++) {
      var card = menuCards[j];
      var match = filter === 'all' || card.getAttribute('data-cat') === filter;
      card.hidden = !match;
      if (match) {
        shown++;
        if (!reduceMotion.matches && typeof card.animate === 'function') {
          card.animate(
            [
              { opacity: 0, transform: 'translateY(12px) scale(.98)' },
              { opacity: 1, transform: 'translateY(0) scale(1)' }
            ],
            { duration: 280, delay: Math.min(shown, 9) * 28, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }
          );
        }
      }
    }
    if (filterStatus) {
      filterStatus.textContent = (labels[filter] || 'Showing ' + shown + ' bestsellers') + '.';
    }
  }

  for (var f = 0; f < filterButtons.length; f++) {
    filterButtons[f].addEventListener('click', function () {
      applyFilter(this.getAttribute('data-filter'));
    });
  }

  /* ---------------------------------------------------------------
     5. Scroll spy for the sticky nav
     --------------------------------------------------------------- */
  var navLinks = document.querySelectorAll('.nav__link[data-spy]');
  var spySections = [];

  for (var n = 0; n < navLinks.length; n++) {
    var sec = document.getElementById(navLinks[n].getAttribute('data-spy'));
    if (sec) spySections.push(sec);
  }

  function setCurrent(id) {
    for (var k = 0; k < navLinks.length; k++) {
      if (navLinks[k].getAttribute('data-spy') === id) navLinks[k].setAttribute('aria-current', 'true');
      else navLinks[k].removeAttribute('aria-current');
    }
  }

  if ('IntersectionObserver' in window && spySections.length) {
    var visible = {};
    var spy = new IntersectionObserver(
      function (entries) {
        for (var e = 0; e < entries.length; e++) {
          visible[entries[e].target.id] = entries[e].isIntersecting;
        }
        var active = '';
        for (var s = 0; s < spySections.length; s++) {
          if (visible[spySections[s].id]) active = spySections[s].id;
        }
        setCurrent(active);
      },
      { rootMargin: '-42% 0px -52% 0px', threshold: 0 }
    );
    for (var s2 = 0; s2 < spySections.length; s2++) spy.observe(spySections[s2]);
  }

  /* ---------------------------------------------------------------
     6. Gallery lightbox
     --------------------------------------------------------------- */
  var lightbox = document.getElementById('lightbox');
  var lbImg = document.getElementById('lightbox-img');
  var lbCap = document.getElementById('lightbox-cap');
  var lbCount = document.getElementById('lightbox-count');
  var tiles = document.querySelectorAll('#gallery .tile-btn');
  var photos = [];
  var current = 0;

  for (var t = 0; t < tiles.length; t++) {
    var img = tiles[t].querySelector('img');
    photos.push({
      src: img ? img.getAttribute('src') : '',
      alt: img ? img.getAttribute('alt') : '',
      caption: tiles[t].getAttribute('data-caption') || ''
    });
  }

  function pad(num) {
    return num < 10 ? '0' + num : String(num);
  }

  function showPhoto(index) {
    if (!photos.length) return;
    current = (index + photos.length) % photos.length;
    var p = photos[current];
    lbImg.src = p.src;
    lbImg.alt = p.alt;
    lbCap.textContent = p.caption;
    lbCount.textContent = pad(current + 1) + ' / ' + pad(photos.length);
  }

  if (lightbox && lbImg && typeof lightbox.showModal === 'function') {
    for (var t2 = 0; t2 < tiles.length; t2++) {
      tiles[t2].addEventListener('click', function () {
        var idx = Array.prototype.indexOf.call(tiles, this);
        showPhoto(idx < 0 ? 0 : idx);
        lightbox.showModal();
      });
    }

    var lbClose = lightbox.querySelector('[data-lb-close]');
    var lbPrev = lightbox.querySelector('[data-lb-prev]');
    var lbNext = lightbox.querySelector('[data-lb-next]');

    if (lbClose) lbClose.addEventListener('click', function () { lightbox.close(); });
    if (lbPrev) lbPrev.addEventListener('click', function () { showPhoto(current - 1); });
    if (lbNext) lbNext.addEventListener('click', function () { showPhoto(current + 1); });

    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) lightbox.close();
    });

    lightbox.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); showPhoto(current - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); showPhoto(current + 1); }
    });
  }
})();
