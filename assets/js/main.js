/**
 * VATZ Global — main.js (GLOBAL: loaded on every page)
 * Only site-wide behaviour lives here: header, menus, current-page marker,
 * scroll reveals, [data-words] highlight, off-screen animation pause,
 * footer year, load sequence.
 * Page-specific code goes in assets/js/pages/<page>.js (loaded with `defer`).
 * Vanilla JS, no dependencies. Loaded in <head> (not deferred) so the
 * `.js` class is set before first paint; all DOM work waits for DOMContentLoaded.
 * CSP-safe: no eval, no inline handlers, no innerHTML with external data.
 */
(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  
  /* ------------------------------------------------------------ Header */
  function initHeader() {
    var header = document.querySelector('[data-header]');
    if (!header) return;

    var lastY = window.scrollY;
    var ticking = false;

    function update() {
      var y = window.scrollY;
      header.classList.toggle('is-scrolled', y > 24);

      var menuOpen = root.classList.contains('menu-is-open');
      if (!menuOpen && y > 400 && y > lastY + 4) {
        header.classList.add('is-hidden');
      } else if (y < lastY - 4 || y <= 400) {
        header.classList.remove('is-hidden');
      }
      lastY = y;
      ticking = false;
    }

    window.addEventListener('scroll', function () {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });

    update();
  }

  /* ------------------------------------------------ Full-screen menu */
  function initMenu() {
    var toggle = document.querySelector('[data-menu-toggle]');
    var menu = document.querySelector('[data-menu]');
    var header = document.querySelector('[data-header]');
    if (!toggle || !menu) return;

    var isOpen = false;
    var focusTimer;
    var pics = menu.querySelectorAll('.menu-media-frame img');
    var caps = menu.querySelectorAll('.menu-cap');
    var rows = menu.querySelectorAll('[data-menu-item]');
    var restIdx = 0;
    var activeIdx = 0;

    // photos load only when needed: on first hover/focus of the button,
    // on open, or once the page has settled
    var picsLoaded = false;
    function loadPics() {
      if (picsLoaded) return;
      picsLoaded = true;
      Array.prototype.forEach.call(pics, function (img) {
        if (img.getAttribute('data-src')) img.src = img.getAttribute('data-src');
      });
    }
    toggle.addEventListener('pointerenter', loadPics);
    toggle.addEventListener('focus', loadPics);
    window.addEventListener('load', function () { setTimeout(loadPics, 2500); });

    function show(idx) {
      if (idx === activeIdx) return;
      if (pics[activeIdx]) pics[activeIdx].classList.remove('is-active');
      if (caps[activeIdx]) caps[activeIdx].classList.remove('is-active');
      activeIdx = idx;
      if (pics[idx]) pics[idx].classList.add('is-active');
      if (caps[idx]) caps[idx].classList.add('is-active');
    }
    Array.prototype.forEach.call(rows, function (row) {
      var idx = parseInt(row.getAttribute('data-menu-item'), 10);
      row.addEventListener('pointerenter', function () { show(idx); });
      row.addEventListener('focus', function () {
        // keyboard focus only: the automatic focus on open keeps the resting photo
        try { if (row.matches(':focus-visible')) show(idx); } catch (err) { show(idx); }
      });
      // the current page becomes the resting photo
      if (row.getAttribute('aria-current') === 'page') restIdx = idx;
    });
    var list = menu.querySelector('.menu-list');
    if (list) list.addEventListener('pointerleave', function () { show(restIdx); });

    function focusables() {
      return [toggle].concat(Array.prototype.slice.call(menu.querySelectorAll('a[href], button')));
    }

    function setOpen(open, returnFocus) {
      if (open === isOpen) return;
      isOpen = open;
      clearTimeout(focusTimer);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      root.classList.toggle('menu-is-open', open);
      if (open) {
        loadPics();
        show(restIdx);
        // the panel opens as a circle from the button
        var r = toggle.getBoundingClientRect();
        menu.style.setProperty('--mx', (r.left + r.width / 2).toFixed(1) + 'px');
        menu.style.setProperty('--my', (r.top + r.height / 2).toFixed(1) + 'px');
        if (header) header.classList.remove('is-hidden');
        menu.removeAttribute('inert');
        // focus the first link once the curtains are in
        var first = menu.querySelector('a[href]');
        focusTimer = setTimeout(function () {
          if (isOpen && first) first.focus({ preventScroll: true });
        }, prefersReducedMotion ? 0 : 450);
      } else {
        menu.setAttribute('inert', '');
        if (returnFocus) toggle.focus();
      }
    }

    toggle.addEventListener('click', function () { setOpen(!isOpen, false); });

    document.addEventListener('keydown', function (e) {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        setOpen(false, true);
      } else if (e.key === 'Tab') {
        // keep focus inside the menu (toggle + menu links)
        var list = focusables();
        var i = list.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); list[list.length - 1].focus(); }
        else if (!e.shiftKey && i === list.length - 1) { e.preventDefault(); list[0].focus(); }
      }
    });

    // same-page anchors: close so the page can scroll to the target
    menu.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a[href]') : null;
      if (a && a.hash && a.pathname === window.location.pathname) setOpen(false, false);
    });

    // returning via the back button (bfcache) should show a closed menu
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) setOpen(false, false);
    });
  }

  /* --------------------------------------------- Current page marker */
  function markCurrentPage() {
    // Compare resolved paths so it works from any folder depth (root, page-templates/, page-templates/services/)
    function norm(p) { return p.replace(/\/$/, '/index.html'); }
    var here = norm(window.location.pathname);
    document.querySelectorAll('.menu-list a[href]').forEach(function (a) {
      if (norm(a.pathname) === here) a.setAttribute('aria-current', 'page');
    });
  }

  /* ------------------------------------------------- Scroll reveals */
  function initReveals() {
    var items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || prefersReducedMotion) {
      items.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    items.forEach(function (el) { io.observe(el); });
  }

  /* -------------------------------- Statement: word-by-word highlight */
  function initWordReveal() {
    var blocks = document.querySelectorAll('[data-words]');
    if (!blocks.length) return;

    // Safe: rebuild from textContent with createElement (no innerHTML).
    // Keep each block's spans and lit count so scrolling only touches words that change.
    var items = Array.prototype.map.call(blocks, function (block) {
      var words = block.textContent.trim().split(/\s+/);
      var spans = [];
      block.textContent = '';
      words.forEach(function (word, i) {
        var span = document.createElement('span');
        span.className = 'w';
        span.textContent = word;
        block.appendChild(span);
        spans.push(span);
        if (i < words.length - 1) block.appendChild(document.createTextNode(' '));
      });
      return { el: block, spans: spans, lit: 0 };
    });

    if (prefersReducedMotion) return;

    var ticking = false;
    function update() {
      var vh = window.innerHeight;
      items.forEach(function (item) {
        var rect = item.el.getBoundingClientRect();
        // progress 0 → 1 as block travels from 85% to 35% of viewport
        var start = vh * 0.85;
        var end = vh * 0.35 - rect.height * 0.5;
        var p = Math.max(0, Math.min(1, (start - rect.top) / (start - end)));
        var lit = Math.round(p * item.spans.length);
        if (lit === item.lit) return;
        var lo = Math.min(lit, item.lit), hi = Math.max(lit, item.lit);
        for (var i = lo; i < hi; i++) item.spans[i].classList.toggle('is-on', i < lit);
        item.lit = lit;
      });
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { window.requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* ------------------------------ Pause looping animations off-screen */
  // Any element with [data-pause-offscreen] gets .is-paused while it is out of
  // view; CSS pauses its (and its children's) infinite animations, so nothing
  // keeps repainting unseen (orbit on About, CTA rings on Home, …).
  function initPauseOffscreen() {
    var els = document.querySelectorAll('[data-pause-offscreen]');
    if (!els.length || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        entry.target.classList.toggle('is-paused', !entry.isIntersecting);
      });
    });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ------------------------------------------- WhatsApp chat bubble */
  // The bubble above the floating WhatsApp button:
  // - auto: pops up on every page load, a few seconds after the page has loaded, and hides
  //   itself after a while; closing it (x, Esc, "Start a chat") stops the auto pop-up for
  //   the rest of the session;
  // - hover / keyboard focus on the button: always shows it, hides shortly after the
  //   pointer leaves both the button and the bubble.
  function initWhatsApp() {
    var tip = document.querySelector('[data-wa-tip]');
    var btn = document.querySelector('.wa-float');
    if (!tip || !btn) return;
    var KEY = 'vatz-wa-dismissed';
    var hideTimer = 0, goneTimer = 0, over = false;

    function dismissed() {
      try { return window.sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; }
    }
    function dismiss() {
      try { window.sessionStorage.setItem(KEY, '1'); } catch (e) { /* storage blocked */ }
      hide();
    }
    function hide() {
      window.clearTimeout(hideTimer);
      tip.classList.remove('is-on');
      window.clearTimeout(goneTimer);
      goneTimer = window.setTimeout(function () { tip.hidden = true; }, 450);
    }
    // ms = auto-hide delay (0 = stay while hovered/focused)
    function show(ms) {
      window.clearTimeout(hideTimer);
      window.clearTimeout(goneTimer);
      if (tip.hidden) {
        tip.hidden = false;
        window.requestAnimationFrame(function () {
          window.requestAnimationFrame(function () { tip.classList.add('is-on'); });
        });
      } else {
        tip.classList.add('is-on');
      }
      if (ms) hideTimer = window.setTimeout(hide, ms);
    }
    function leaveSoon() {
      window.clearTimeout(hideTimer);
      hideTimer = window.setTimeout(function () { if (!over) hide(); }, 350);
    }

    tip.querySelector('[data-wa-close]').addEventListener('click', dismiss);
    tip.querySelector('.wa-tip-go').addEventListener('click', dismiss);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !tip.hidden) dismiss();
    });

    // hover (mouse / pen only: on touch a tap opens WhatsApp) and keyboard focus
    function enter(e) {
      if (e.pointerType === 'touch') return;
      over = true;
      show(0);
    }
    function leave(e) {
      if (e.pointerType === 'touch') return;
      over = false;
      leaveSoon();
    }
    btn.addEventListener('pointerenter', enter);
    btn.addEventListener('pointerleave', leave);
    tip.addEventListener('pointerenter', enter);
    tip.addEventListener('pointerleave', leave);
    btn.addEventListener('focus', function () { show(0); });
    btn.addEventListener('blur', function () { if (!over) leaveSoon(); });

    // auto pop-up on load: wait for html.is-loaded, then a short pause; never while
    // the menu is open, and not again this session once closed
    if (dismissed()) return;
    var waited = 0;
    var poll = window.setInterval(function () {
      if (!root.classList.contains('is-loaded')) return;
      waited += 250;
      if (waited < 3000 || root.classList.contains('menu-is-open')) return;
      window.clearInterval(poll);
      if (!dismissed()) show(over ? 0 : 12000);
    }, 250);
  }

  /* --------------------------------------------------------- Footer */
  function setYear() {
    document.querySelectorAll('[data-year]').forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  /* ----------------------------------------------------------- Init */
  document.addEventListener('DOMContentLoaded', function () {
    initHeader();
    markCurrentPage();
    initMenu();
    initReveals();
    initWordReveal();
    initPauseOffscreen();
    initWhatsApp();
    setYear();

    var ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    // Cap the wait so slow font loading never blocks the intro
    Promise.race([ready, new Promise(function (r) { setTimeout(r, 900); })]).then(function () {
      window.requestAnimationFrame(function () { root.classList.add('is-loaded'); });
    });
  });
})();
