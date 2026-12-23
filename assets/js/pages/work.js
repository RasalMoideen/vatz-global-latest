/* ==========================================================================
   VATZ Global — Work page
   01 The work: the filter bar ([data-wk-filter]) shows only the tiles whose
   data-wk-cat matches the pressed chip. The bar starts hidden, so without JS
   every tile shows. The count line is announced politely.
   ========================================================================== */
(function () {
  'use strict';

  var bar = document.querySelector('[data-wk-filter]');
  var grid = document.querySelector('[data-wk-grid]');
  if (!bar || !grid) return;

  var btns = bar.querySelectorAll('[data-wk-btn]');
  var tiles = grid.querySelectorAll('[data-wk-cat]');
  var count = bar.querySelector('[data-wk-count]');
  var total = tiles.length;

  function apply(cat) {
    var shown = 0;
    var i;
    for (i = 0; i < btns.length; i++) {
      btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-wk-btn') === cat ? 'true' : 'false');
    }
    for (i = 0; i < tiles.length; i++) {
      var match = cat === 'all' || tiles[i].getAttribute('data-wk-cat') === cat;
      tiles[i].hidden = !match;
      // tiles that match a filter replay a short fade-in (CSS)
      tiles[i].classList.toggle('is-shown', match && cat !== 'all');
      if (match) shown++;
    }
    if (count) count.textContent = 'Showing ' + shown + ' of ' + total;
  }

  Array.prototype.forEach.call(btns, function (btn) {
    btn.addEventListener('click', function () {
      apply(btn.getAttribute('data-wk-btn'));
    });
  });

  bar.hidden = false;
})();
