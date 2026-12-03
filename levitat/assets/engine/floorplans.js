/* Levitat — floor-plan tabs (model pages). WAI-ARIA tabs: click, ←/→/↑/↓, Home/End, roving tabindex.
   Markup: [data-fp] > [role=tablist] > [role=tab][aria-controls] + [role=tabpanel][hidden]. Styling lives in each version's CSS. */
(function () {
  'use strict';
  Array.prototype.forEach.call(document.querySelectorAll('[data-fp]'), function (root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[role=tab]'));
    if (tabs.length < 2) return;
    function select(i, focus) {
      tabs.forEach(function (t, j) {
        var on = j === i, p = document.getElementById(t.getAttribute('aria-controls'));
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        if (p) p.hidden = !on;
      });
      if (focus) tabs[i].focus();
      root.setAttribute('data-fp-active', String(i));
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(i, false); });
      t.addEventListener('keydown', function (e) {
        var n = tabs.length, k = e.key, j = -1;
        if (k === 'ArrowRight' || k === 'ArrowDown') j = (i + 1) % n;
        else if (k === 'ArrowLeft' || k === 'ArrowUp') j = (i - 1 + n) % n;
        else if (k === 'Home') j = 0;
        else if (k === 'End') j = n - 1;
        if (j < 0) return;
        e.preventDefault(); select(j, true);
      });
    });
  });
})();
