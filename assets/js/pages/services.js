/* ==========================================================================
   VATZ Global — Services page
   Chapter groups ([data-sv-group]): the chapter nearest mid-screen becomes
   active; the sticky frame crossfades to its photo, caption and tick, and the
   other chapters dim (CSS, desktop only). Without JS / IntersectionObserver the
   frame is hidden and every chapter shows its own photo.
   ========================================================================== */
(function () {
  'use strict';

  var groups = document.querySelectorAll('[data-sv-group]');
  if (!groups.length || !('IntersectionObserver' in window)) return;

  function each(list, fn) { Array.prototype.forEach.call(list, fn); }

  each(groups, function (group) {
    var chapters = group.querySelectorAll('[data-sv-ch]');
    if (!chapters.length) return;
    var sets = [
      group.querySelectorAll('[data-sv-slide]'),
      group.querySelectorAll('[data-sv-cap]'),
      group.querySelectorAll('[data-sv-tick]')
    ];
    var current = 0;

    function setActive(idx) {
      if (idx === current || !chapters[idx]) return;
      chapters[current].classList.remove('is-on');
      chapters[idx].classList.add('is-on');
      each(sets, function (set) {
        if (set[current]) set[current].classList.remove('is-active');
        if (set[idx]) set[idx].classList.add('is-active');
      });
      current = idx;
    }

    // a thin band across the middle of the viewport: whichever chapter crosses it is active
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActive(parseInt(entry.target.getAttribute('data-sv-ch'), 10) || 0);
      });
    }, { rootMargin: '-48% 0px -48% 0px' });

    each(chapters, function (ch) { io.observe(ch); });
    group.classList.add('is-live');
  });
})();
