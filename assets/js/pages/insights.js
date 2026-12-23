/* ==========================================================================
   VATZ Global — Insights page
   01 The journal: topic chips and a search field filter the article list
   ([data-ins-grid]). A card shows when it matches the topic AND every search
   word appears in its category, title or excerpt. While anything is filtered
   the list gets .is-filtered (the featured card becomes a normal card); no
   match shows the empty state with a reset button. ?topic=<slug> preselects a
   topic. Changes animate (FLIP: leaving cards fade out, staying cards glide to
   their new place, new ones fade in; instant under reduced motion). The toolbar
   starts hidden, so without JS every card shows.
   ========================================================================== */
(function () {
  'use strict';

  var tools = document.querySelector('[data-ins-tools]');
  var grid = document.querySelector('[data-ins-grid]');
  if (!tools || !grid) return;

  var btns = tools.querySelectorAll('[data-ins-btn]');
  var input = tools.querySelector('[data-ins-q]');
  var count = tools.querySelector('[data-ins-count]');
  var empty = document.querySelector('[data-ins-empty]');
  var reset = document.querySelector('[data-ins-reset]');
  var cards = grid.querySelectorAll('[data-ins-cat]');
  var total = cards.length;
  var state = { cat: 'all', q: '' };

  function norm(s) { return s.toLowerCase().replace(/\s+/g, ' ').trim(); }

  // search text per card, read once
  var texts = Array.prototype.map.call(cards, function (card) {
    var parts = card.querySelectorAll('.hm-in-cat, .hm-in-title, .hm-in-excerpt');
    return norm(Array.prototype.map.call(parts, function (el) { return el.textContent; }).join(' '));
  });

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var OUT_MS = 220;   // leaving cards fade out
  var MOVE_MS = 520;  // staying cards glide, new ones fade in
  var timers = [];
  var styled = [];

  function each(list, fn) { Array.prototype.forEach.call(list, fn); }
  function setStyle(el, t, tr, op, delay) {
    el.style.transition = t; el.style.transform = tr; el.style.opacity = op; el.style.transitionDelay = delay || '';
    if (styled.indexOf(el) === -1) styled.push(el);
  }
  // stop any running animation and drop every inline style it left
  function settle() {
    timers.forEach(clearTimeout);
    timers = [];
    styled.forEach(function (el) { setStyle(el, '', '', '', ''); });
    styled = [];
  }

  function matchesNow() {
    var words = state.q ? state.q.split(' ') : [];
    return Array.prototype.map.call(cards, function (card, i) {
      var match = state.cat === 'all' || card.getAttribute('data-ins-cat') === state.cat;
      for (var j = 0; match && j < words.length; j++) {
        if (texts[i].indexOf(words[j]) === -1) match = false;
      }
      return match;
    });
  }

  function render(matches, filtered) {
    var shown = 0;
    each(cards, function (card, i) { card.hidden = !matches[i]; if (matches[i]) shown++; });
    grid.classList.toggle('is-filtered', filtered);
    if (count) count.textContent = 'Showing ' + shown + ' of ' + total;
    if (empty) empty.hidden = shown > 0;
  }

  function apply(instant) {
    each(btns, function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-ins-btn') === state.cat ? 'true' : 'false');
    });
    var matches = matchesNow();
    var filtered = state.cat !== 'all' || state.q !== '';
    settle();
    if (instant || reduceMotion) { render(matches, filtered); return; }

    // FLIP: 1) note where visible cards are; 2) fade out the ones leaving; 3) apply the
    // new layout; 4) move the staying cards from their old spot to the new one and fade
    // in the new ones. Transform / opacity only. The featured card changes shape when
    // the filtered state flips, so it fades out/in instead of moving.
    var layoutFlip = filtered !== grid.classList.contains('is-filtered');
    var first = [];
    var leaving = [];
    each(cards, function (card, i) {
      card.classList.add('is-in'); // treat every card as revealed (no reveal transform fighting ours)
      first[i] = card.hidden ? null : card.getBoundingClientRect();
      var morph = layoutFlip && card.classList.contains('ins-feature');
      if (first[i] && (!matches[i] || morph)) leaving.push(card);
    });
    leaving.forEach(function (card) {
      setStyle(card, 'opacity ' + OUT_MS + 'ms ease, transform ' + OUT_MS + 'ms ease', 'scale(0.96)', '0');
    });

    timers.push(setTimeout(function () {
      render(matches, filtered);
      var moves = [];
      var n = 0;
      each(cards, function (card, i) {
        if (card.hidden) { if (leaving.indexOf(card) !== -1) setStyle(card, '', '', ''); return; }
        if (first[i] && leaving.indexOf(card) === -1) {
          var last = card.getBoundingClientRect();
          var dx = first[i].left - last.left;
          var dy = first[i].top - last.top;
          if (dx || dy) {
            setStyle(card, 'none', 'translate(' + dx + 'px, ' + dy + 'px)', '');
            moves.push([card, '']);
          }
        } else {
          setStyle(card, 'none', 'translateY(18px) scale(0.97)', '0');
          moves.push([card, (n++ * 50) + 'ms']);
        }
      });
      if (!moves.length) return;
      grid.getBoundingClientRect(); // commit the start positions before animating
      moves.forEach(function (m) {
        setStyle(m[0], 'transform ' + MOVE_MS + 'ms var(--ease), opacity ' + (MOVE_MS - 120) + 'ms ease', '', '', m[1]);
      });
      timers.push(setTimeout(settle, MOVE_MS + n * 50 + 60));
    }, leaving.length ? OUT_MS : 0));
  }

  Array.prototype.forEach.call(btns, function (btn) {
    btn.addEventListener('click', function () {
      state.cat = btn.getAttribute('data-ins-btn');
      apply();
    });
  });

  // search waits for a short pause in typing, so cards don't jump on every key
  var typing = null;
  if (input) {
    input.addEventListener('input', function () {
      clearTimeout(typing);
      typing = setTimeout(function () {
        var q = norm(input.value);
        if (q === state.q) return;
        state.q = q;
        apply();
      }, 180);
    });
  }

  if (reset) {
    reset.addEventListener('click', function () {
      state.cat = 'all';
      state.q = '';
      clearTimeout(typing);
      if (input) input.value = '';
      apply();
      if (btns[0]) btns[0].focus();
    });
  }

  // ?topic=branding preselects a topic (only known topics are accepted)
  var m = /[?&]topic=([a-z-]+)/.exec(window.location.search);
  if (m && tools.querySelector('[data-ins-btn="' + m[1] + '"]')) state.cat = m[1];

  tools.hidden = false;
  apply(true);
})();
