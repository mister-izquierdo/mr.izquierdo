/* PORTADA: "Desliza" (rueda, gesto táctil, flecha abajo o clic) lleva a la pila de proyectos */
(function () {
  'use strict';
  var doc = document, going = false;
  function go() { if (going) return; going = true; (window.__nav || function (u) { location.href = u; })('portfolio.html'); }
  var btn = doc.getElementById('lscroll');
  if (btn) __on(btn, 'click', go);
  __on(window, 'wheel', function (e) { if (e.deltaY > 18) go(); }, { passive: true });
  __on(doc, 'keydown', function (e) { if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !(e.target.closest && e.target.closest('a,button')))) { e.preventDefault(); go(); } });
  var y0 = null;
  __on(window, 'touchstart', function (e) { y0 = e.touches[0].clientY; }, { passive: true });
  __on(window, 'touchmove', function (e) { if (y0 !== null && y0 - e.touches[0].clientY > 38) { y0 = null; go(); } }, { passive: true });
  __on(window, 'touchend', function () { y0 = null; }, { passive: true });
  __cleanup(function () { going = false; });
})();
