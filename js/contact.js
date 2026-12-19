(function () {
  'use strict';
  var doc = document, btn = doc.getElementById('phoneBtn'), pop = doc.getElementById('pop'), x = doc.getElementById('popx');
  function open() { pop.hidden = false; requestAnimationFrame(function () { pop.classList.add('in'); }); x.focus(); }
  function close() { pop.classList.remove('in'); setTimeout(function () { pop.hidden = true; btn.focus(); }, 250); }
  btn.addEventListener('click', open); x.addEventListener('click', close);
  pop.addEventListener('click', function (e) { if (e.target === pop) close(); });
  __on(doc, 'keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) close(); });
  /* Safari no reproduce WebM con transparencia: usamos WebP animado */
  var ua = navigator.userAgent, safari = /^((?!chrome|android|crios|fxios).)*safari/i.test(ua) || /iPad|iPhone|iPod/.test(ua);
  if (safari) { var v = doc.getElementById('telv'), i = new Image(); i.src = '/assets/tel.webp'; i.alt = ''; v.replaceWith(i); }
})();
