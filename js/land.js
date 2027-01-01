/* PORTADA: apertura con todos los proyectos y "Desliza" (rueda, gesto táctil, flecha abajo o clic), que lleva a la pila de proyectos */
(function () {
  'use strict';
  var doc = document, html = doc.documentElement, going = false, box = doc.getElementById('opn'), skip = null;
  function go() { if (skip) return skip(); if (going) return; going = true; (window.__nav || function (u) { location.href = u; })('portfolio.html'); }
  var btn = doc.getElementById('lscroll');
  if (btn) __on(btn, 'click', go);
  __on(window, 'wheel', function (e) { if (e.deltaY > 18) go(); }, { passive: true });
  __on(doc, 'keydown', function (e) { if (skip && (e.key === 'Escape' || e.key === 'Tab' || e.key === 'Enter')) return skip(); if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !(e.target.closest && e.target.closest('a,button')))) { e.preventDefault(); go(); } });
  var y0 = null;
  __on(window, 'touchstart', function (e) { y0 = e.touches[0].clientY; }, { passive: true });
  __on(window, 'touchmove', function (e) { if (y0 !== null && y0 - e.touches[0].clientY > 38) { y0 = null; go(); } }, { passive: true });
  __on(window, 'touchend', function () { y0 = null; }, { passive: true });
  __cleanup(function () { going = false; });

  /* ---- apertura ----
     Sobre blanco, cada proyecto se abre desde la línea central: su mitad de arriba sube y la de abajo baja, con "Mr." arriba
     y "Portfolio 2027" abajo. La última es negra, con el nombre: entonces Mr., Portfolio y 2027 viajan a su sitio de la cabecera
     y sube el menú. Después el nombre se va hacia abajo, "Desliza" baja y los textos entran desde los lados.
     Un clic, un toque, la rueda o una tecla la saltan. */
  /* las fotos se piden después del primer pintado (o aquí, si aún no) */
  if (window.__introGo) window.__introGo();
  var pics = window.__intro; window.__intro = window.__introGo = null;
  if (!box || !pics || !html.classList.contains('intro')) { html.classList.remove('intro'); return; }
  window.__introOn = true;
  var STEP = 163, OPEN = 950, HOLD = 1650, tm = [], as = [], n = 0, waited = 0, ended = false, placed = false;
  function $(s, r) { return (r || doc).querySelector(s); }
  function later(f, ms) { tm.push(setTimeout(f, ms)); }
  function anim(e, a, b, d, wait, ease) { if (e) as.push(e.animate([a, b], { duration: d, delay: wait, easing: ease, fill: 'both' })); }
  function open(img) {
    var r = [];
    ['t', 'b'].forEach(function (k, i) {
      var h = doc.createElement('div'), d = doc.createElement('div'); h.className = 'oh ' + k; h.appendChild(d); r.push(d);
      if (img) d.appendChild(i ? img.cloneNode() : img); else d.appendChild($('.int', box).cloneNode(true));
      d.appendChild($(i ? '.ib' : '.im', box).cloneNode(true)); box.insertBefore(h, $('.ix', box));
      as.push(d.animate([{ transform: 'translateY(' + (i ? -50 : 50) + '%)' }, { transform: 'none' }], { duration: OPEN, easing: 'cubic-bezier(.75,0,.25,1)', fill: 'backwards' }));
    });
    var H = box.querySelectorAll('.oh'); if (H.length > 16) { H[0].remove(); H[1].remove(); }   /* las ya tapadas sobran */
    return r;
  }
  function next() {
    /* con mala conexión espera un poco a la siguiente; si no llega, la salta y no alarga más la apertura */
    if (n < pics.length && !(pics[n].complete && pics[n].naturalWidth)) {
      if (pics[n].complete || waited >= 900) { n++; return next(); }
      waited += 60; return later(next, 60);
    }
    if (n < pics.length) { var m = pics[n++]; m.alt = ''; open(m); return later(next, STEP); }
    var c = open(null); later(function () { place(c); }, OPEN); later(out, OPEN + HOLD);
  }
  /* Mr., Portfolio y 2027 van del centro a sus esquinas: son los de la cabecera, colocados donde estaban los otros */
  function place(c) {
    if (placed) return; placed = true; var E = 'cubic-bezier(.7,0,.15,1)', go = [];
    if (c) [['.im', '.t-l', c[0]], ['.ib span', '.t-c', c[1]], ['.ib span+span', '.t-r', c[1]]].forEach(function (p) {
      var a = $(p[0], p[2]), b = $(p[1]), A = a.getBoundingClientRect(), B = b.getBoundingClientRect(), k = parseFloat(getComputedStyle(a).fontSize) / parseFloat(getComputedStyle(b).fontSize);
      go.push([b, { transformOrigin: '0 50%', transform: 'translate(' + (A.left - B.left) + 'px,' + (A.top + A.height / 2 - B.top - B.height / 2) + 'px) scale(' + k + ')' }]); a.style.visibility = 'hidden';
    });
    html.classList.add('intro2');
    go.forEach(function (g, i) {
      anim(g[0], g[1], { transformOrigin: '0 50%', transform: 'none' }, 950, 0, E);
      if (i) as.push(g[0].animate([{ opacity: 1 }, { opacity: 0, offset: .28 }, { opacity: 0, offset: .55 }, { opacity: 1 }], 950));   /* al cruzar por delante del nombre no se ven */
    });
    if (!c) anim($('.top'), { opacity: 0 }, { opacity: 1 }, 400, 0, 'ease');
    anim($('#langs'), { opacity: 0 }, { opacity: 1 }, 400, c ? 650 : 0, 'ease'); anim($('.ix', box), { opacity: 1 }, { opacity: 0 }, 400, 0, 'ease');
    anim($('#dock'), { translate: '0 160px' }, { translate: '0 0' }, 900, c ? 200 : 0, 'cubic-bezier(.16,1,.3,1)');
  }
  function out() {
    if (ended) return; ended = true; skip = null; place();
    [].forEach.call(box.querySelectorAll('.oh'), function (h) { h.remove(); }); box.classList.add('free');
    var IN = 'cubic-bezier(.16,1,.3,1)', O = { translate: '0 0' };
    anim($('.opn>.int'), O, { translate: '0 75vh' }, 850, 0, 'cubic-bezier(.7,0,.3,1)');
    anim($('.lscroll'), { translate: '0 -90vh' }, O, 1050, 380, IN); anim($('.lb1'), { translate: '-105vw 0' }, O, 1050, 480, IN); anim($('.lb2'), { translate: '105vw 0' }, O, 1050, 480, IN);
    later(done, 1600);
  }
  function done() { ended = true; skip = null; tm.forEach(clearTimeout); as.forEach(function (a) { a.cancel(); }); as = []; html.classList.remove('intro', 'intro2'); if (box) { box.remove(); box = null; } }
  skip = function () { tm.forEach(clearTimeout); tm = []; out(); };
  __on(box, 'click', function () { skip && skip(); });
  __cleanup(done);
  var began = false, begin = function () { if (began || ended) return; began = true; try { sessionStorage.izq_in = 1; } catch (e) {} next(); };
  pics[0].decode().catch(function () {}).then(begin); later(begin, 2200);
  pics.slice(1).forEach(function (m) { m.decode().catch(function () {}); });
})();
