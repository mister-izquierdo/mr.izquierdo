/* 404: el cero es una ventana; cada proyecto se abre dentro desde el centro, como en la portada */
(function () {
  'use strict';
  var o = document.getElementById('nfo'), n = 0, t = 0, last = null, off = false;
  var L = window.LANG(); if (L !== 'es') [].forEach.call(document.querySelectorAll('.nf a'), function (a) { a.setAttribute('href', '/' + L + a.getAttribute('href')); });
  var calm = matchMedia('(prefers-reduced-motion:reduce)').matches, ORD = [5, 6, 2, 1, 7, 3, 4, 8, 9];
  function next() {
    var i = new Image(); i.alt = ''; i.decoding = 'async'; i.src = '/assets/inicio/movil-' + ORD[n++ % 9] + '.webp';
    i.decode().catch(function () {}).then(function () {
      if (off) return; if (!i.naturalWidth) { if (n < 9) t = setTimeout(next, 300); return; }
      o.appendChild(i); var old = last; last = i;
      if (!calm && i.animate) i.animate([{ clipPath: 'inset(50% 0)' }, { clipPath: 'inset(0 0)' }], { duration: 800, easing: 'cubic-bezier(.75,0,.25,1)' }).finished.then(function () { old && old.remove(); }, function () {});
      if (!calm) t = setTimeout(next, 1100);
    });
  }
  __cleanup(function () { off = true; clearTimeout(t); });
  next();
})();
