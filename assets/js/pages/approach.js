/* ==========================================================================
   VATZ Global — Approach page
   02 How a project runs ([data-ap-run]): the phase crossing mid-screen becomes
   active; the sticky dial lights its arc segments up to that phase, turns the
   lilac hand to it, rolls the centre numeral and swaps the caption. Other
   phases dim (CSS, desktop only). Without JS / IntersectionObserver the dial
   is hidden and the phases read as plain rows.
   ========================================================================== */
(function () {
  'use strict';

  var root = document.querySelector('[data-ap-run]');
  if (!root || !('IntersectionObserver' in window)) return;

  var phases = root.querySelectorAll('[data-ap-phase]');
  var segs = root.querySelectorAll('[data-ap-seg]');
  var caps = root.querySelectorAll('[data-ap-cap]');
  var hand = root.querySelector('[data-ap-hand]');
  var strip = root.querySelector('[data-ap-strip]');
  if (!phases.length) return;

  var current = -1;

  function setActive(idx) {
    if (idx === current || !phases[idx]) return;
    var i;
    for (i = 0; i < phases.length; i++) phases[i].classList.toggle('is-on', i === idx);
    for (i = 0; i < segs.length; i++) segs[i].classList.toggle('is-done', i <= idx);
    for (i = 0; i < caps.length; i++) caps[i].classList.toggle('is-active', i === idx);
    // transform only: the hand sits mid-segment, the strip moves one numeral per phase
    if (hand) hand.style.transform = 'rotate(' + (idx * 90 + 45) + 'deg)';
    if (strip) strip.style.transform = 'translateY(' + (-idx * 25) + '%)';
    current = idx;
  }

  // a thin band across the middle of the viewport: whichever phase crosses it is active
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) setActive(parseInt(entry.target.getAttribute('data-ap-phase'), 10) || 0);
    });
  }, { rootMargin: '-48% 0px -48% 0px' });

  Array.prototype.forEach.call(phases, function (p) { io.observe(p); });
  setActive(0);
  root.classList.add('is-live');
})();
