/* Página de proyecto: carrusel continuo (arrastrable) + salto a la info + sidebar */
(function () {
  'use strict';
  var doc = document, slug = document.body.dataset.slug, car = doc.getElementById('car'), track = doc.getElementById('track');
  var list = (window.SLIDES && window.SLIDES[slug]) || [], base = '/assets/proyectos/' + slug + '/';
  var setW = 0, x = 0, vx = 0, drag = false, lastX = 0, lastT = 0, run = false, inView = true, raf = 0, last = 0;
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;

  var MED = (window.MEDIA && window.MEDIA[slug]) || {}, PJ = (window.D && D.PROJECTS.filter(function (p) { return p.slug === slug; })[0]) || null, nImg = 0;
  function altOf(n) { return PJ ? PJ.name + ': ' + PJ.cat[LANG()] + ', ' + T('p_img') + ' ' + n : slug; }
  /* vídeos: solo se reproducen (y descargan) cuando están cerca de la pantalla */
  var vio = new IntersectionObserver(function (en) {
    en.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) { if (v.preload === 'none') v.preload = 'auto'; var p = v.play(); p && p.catch && p.catch(function () {}); } else v.pause();
    });
  }, { rootMargin: '0px 35% 0px 35%' });
  __cleanup(function () { vio.disconnect(); });
  function watch() { [].slice.call(track.querySelectorAll('video')).forEach(function (v) { v.muted = true; vio.observe(v); }); }
  function tile(s) {
    var t = doc.createElement('div'); t.className = 'tile';
    if (!s) return t;
    var dm = MED[s];
    if (/\.(mp4|webm)$/i.test(s)) { var v = doc.createElement('video'); v.src = base + s; v.muted = true; v.defaultMuted = true; v.setAttribute('muted', ''); v.loop = true; v.playsInline = true; v.setAttribute('aria-hidden', 'true'); v.preload = 'none'; t.appendChild(v); if (dm) { v.width = dm[0]; v.height = dm[1]; t.style.aspectRatio = dm[0] + '/' + dm[1]; t.dataset.k = 1; } else t.style.aspectRatio = 'auto'; return t; }
    var i = doc.createElement('img'); i.src = base + s; nImg++; i.alt = altOf(nImg); i.decoding = 'async'; i.draggable = false; i.loading = nImg > 1 ? 'lazy' : 'eager'; t.appendChild(i);
    if (dm) { i.width = dm[0]; i.height = dm[1]; t.style.aspectRatio = dm[0] + '/' + dm[1]; t.dataset.k = 1; } else t.style.aspectRatio = 'auto';
    return t;
  }
  var items = list.length ? list : [0, 0, 0, 0, 0, 0];
  var still = !!track.querySelector('.still'); if (still) car.classList.add('fixed');   /* una sola imagen, sin carrusel */
  function build() {
    if (still) return;
    /* build.py ya deja las imágenes en el HTML; si no coinciden con slides.js (p. ej. falta ejecutar build.py) se crean aquí */
    var pre = [].slice.call(track.querySelectorAll('.tile:not(.reel)')), same = pre.length === items.length && items.every(function (s, i) { return pre[i].dataset.m === s; });
    if (!same) {
      pre.forEach(function (e) { e.remove(); }); var frag = doc.createDocumentFragment();
      items.forEach(function (s) { frag.appendChild(tile(s)); }); track.appendChild(frag);
    }
    measure(function () { clones(); watch(); reels(); });
  }
  function measure(cb) {
    var imgs = [].slice.call(track.querySelectorAll('img')).filter(function (i) { return !i.complete && !i.closest('[data-k]'); });
    var vids = [].slice.call(track.querySelectorAll('video')).filter(function (v) { return v.readyState < 1 && !v.closest('[data-k]'); });
    var done = function () { setW = track.scrollWidth; cb && cb(); };
    if (!imgs.length && !vids.length) return done();
    var n = imgs.length + vids.length, fin = false, one = function () { if (--n === 0 && !fin) { fin = true; done(); } };
    imgs.forEach(function (i) { i.addEventListener('load', one); i.addEventListener('error', one); });
    vids.forEach(function (v) { v.addEventListener('loadedmetadata', one); v.addEventListener('error', one); });
    setTimeout(function () { if (!fin) { fin = true; done(); } }, 4000);
  }
  function clones() {
    [].slice.call(track.querySelectorAll('[data-c]')).forEach(function (e) { e.remove(); });
    var originals = [].slice.call(track.children), need = Math.ceil((car.clientWidth * 2) / Math.max(1, setW)) + 1;
    for (var k = 0; k < need; k++) originals.forEach(function (o) { var c = o.cloneNode(true); c.dataset.c = 1; c.setAttribute('aria-hidden', 'true'); track.appendChild(c); });
  }
  /* ---- recopilación: las piezas del proyecto nacen en el centro, una dentro de otra, hasta llenar el soporte ----
     Vuelta 1 (nombre): de una en una. Vuelta 2 (categoría): encadenadas. Todo es escala, así que lo mueve la tarjeta gráfica.
     El carrusel espera a que se vea la primera vuelta y entonces arranca. */
  var reel0 = track.querySelector('.reel'), hold = !!reel0 && !reduce, go1 = hold ? 0 : 1, rIm = null, rT0 = null, rA = [], rio = null, near = [];
  function reels() {
    if (!reel0) return;
    if (!rIm) {
      rIm = []; for (var i = 1; i <= +reel0.dataset.r; i++) { var m = new Image(); m.decoding = 'async'; m.alt = ''; m.draggable = false; m.src = reel0.dataset.src + i + '.webp'; rIm.push(m); }
      var all = Promise.all(rIm.map(function (m) { return m.decode().catch(function () {}); })), th = setTimeout(function () { hold = false; }, 3500);
      __cleanup(function () { clearTimeout(th); rio && rio.disconnect(); rA.forEach(function (a) { a.cancel(); }); rA = []; });
      all.then(function () {
        if (!track.isConnected) return; rIm = rIm.filter(function (m) { return m.naturalWidth; }); rIm.ok = true; if (!rIm.length) { hold = false; return; }
        clearTimeout(th); th = setTimeout(function () { hold = false; }, 900 + rIm.length * 480); reels();
      });
      return;
    }
    if (!rIm.ok || !rIm.length) return;
    rA.forEach(function (a) { a.cancel(); }); rA = []; rio && rio.disconnect(); near = [];
    var list = [].slice.call(track.querySelectorAll('.reel')).slice(0, setW < car.clientWidth ? 3 : 2);
    if (reduce) return list.forEach(function (r) { fill(r); r.classList.add('quiet'); });
    /* solo trabaja cuando alguna copia está cerca de la pantalla; todas van a la vez para que el bucle no salte */
    rio = new IntersectionObserver(function (en) {
      en.forEach(function (e) { near[list.indexOf(e.target)] = e.isIntersecting; }); var on = near.some(Boolean);
      if (on && !rA.length) list.forEach(play); else if (!on && rA.length) { rA.forEach(function (a) { a.cancel(); }); rA = []; }
    }, { rootMargin: '0px 60% 0px 60%' });
    list.forEach(function (r) { rio.observe(r); });
  }
  function fill(r) {
    if (r.dataset.ok) return; r.dataset.ok = 1; var z = r.querySelector('.rz'), end = r.querySelector('.rc').cloneNode(true); end.classList.add('rz');
    [0, 1].forEach(function (lap) { if (lap && reduce) return; rIm.forEach(function (m) { var c = m.cloneNode(); c.className = 'rz'; r.insertBefore(c, lap ? null : z); }); });
    if (reduce) z.remove(); else r.appendChild(end);
  }
  function play(r) {
    fill(r); if (rT0 === null) rT0 = doc.timeline.currentTime;
    var n = rIm.length, L = r.querySelectorAll('.rz'), a1 = 650, s1 = 480, d1 = 1000, a2 = a1 + n * s1 + d1 + 550, s2 = 330, d2 = 1900, all = a2 + n * s2 + d2 + 500;
    [].forEach.call(L, function (e, i) {
      var two = i > n, k = two ? i - n - 1 : i, a = two ? a2 + k * s2 : a1 + k * s1, d = two ? d2 : d1, S0 = 'scale(0)', S1 = 'scale(1)';
      var an = e.animate([{ transform: S0, offset: 0 }, { transform: S0, offset: a / all, easing: two ? 'cubic-bezier(.45,0,.25,1)' : 'cubic-bezier(.65,0,.15,1)' }, { transform: S1, offset: (a + d) / all }, { transform: S1, offset: 1 }], { duration: all, iterations: Infinity });
      an.startTime = rT0; rA.push(an);
    });
  }
  function set() { track.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)'; }
  function wrap() { if (setW > 0) { x = ((x % setW) - setW) % setW; if (x > 0) x -= setW; } }
  function frame(now) {
    var dt = Math.min(.05, (now - last) / 1000); last = now;
    if (setW > 0) {
      if (!drag) {
        var speed = innerWidth < 761 ? 55 : 80;
        if (!hold) go1 = Math.min(1, go1 + dt / 1.2);
        x += -(reduce ? 0 : speed * go1) * dt + vx * dt; vx *= Math.pow(.03, dt); if (Math.abs(vx) < 1) vx = 0;
        wrap(); set();
      }
    }
    raf = inView && !doc.hidden ? requestAnimationFrame(frame) : 0;
  }
  function start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  var io = new IntersectionObserver(function (en) { inView = en[0].isIntersecting; if (inView) start(); }, { threshold: 0 }); io.observe(car);
  __cleanup(function () { io.disconnect(); cancelAnimationFrame(raf); raf = 0; inView = false; clearTimeout(st); });
  __on(doc, 'visibilitychange', start);

  car.addEventListener('pointerdown', function (e) {
    if (still) return;
    hold = false; drag = true; vx = 0; lastX = e.clientX; lastT = performance.now(); car.classList.add('drag');
    try { car.setPointerCapture(e.pointerId); } catch (_) {}
  });
  car.addEventListener('pointermove', function (e) {
    if (!drag) return; var now = performance.now(), dx = e.clientX - lastX;
    x += dx; wrap(); set();
    var dtm = Math.max(1, now - lastT); vx = vx * .6 + (dx / dtm * 1000) * .4; lastX = e.clientX; lastT = now;
  });
  function up() { if (!drag) return; drag = false; car.classList.remove('drag'); vx = Math.max(-2500, Math.min(2500, vx)); start(); }
  car.addEventListener('pointerup', up); car.addEventListener('pointercancel', up);
  __on(window, 'resize', function () { if (!still) measure(function () { clones(); watch(); reels(); }); });
  build(); start();

  /* ---- scroll: carrusel <-> info ---- */
  var info = doc.getElementById('info'), side = doc.getElementById('side'), busy = false;
  function infoY() { return info.offsetTop; }
  function go(y) { busy = true; scrollTo({ top: y, behavior: 'smooth' }); setTimeout(function () { busy = false; }, 900); }
  [doc.getElementById('infobtn')].forEach(function (b) { b && b.addEventListener('click', function (e) { e.preventDefault(); go(infoY()); }); });
  __on(window, 'wheel', function (e) {
    if (busy) { e.preventDefault(); return; }
    var y = scrollY, iy = infoY();
    if (e.deltaY > 12 && y < iy * .5) { e.preventDefault(); go(iy); }
    else if (e.deltaY < -12 && y > iy * .5 && y <= iy + 8) { e.preventDefault(); go(0); }
  }, { passive: false });
  var st;
  __on(window, 'scroll', function () {
    if (side) side.classList.toggle('off', scrollY > innerHeight * .45);
    clearTimeout(st); st = setTimeout(function () { /* encaja suavemente si se queda a medias */
      if (busy) return; var y = scrollY, iy = infoY();
      if (y > 4 && y < iy - 4) go(y > iy * .4 ? iy : 0);
    }, 110);
  }, { passive: true });
  /* ---- fichas: con ratón, cada una asoma su imagen (se descargan al bajar a la información, no antes) ----
     Va en una capa propia, por encima de la banda negra: en las primeras fichas la miniatura tapa la cabecera. */
  if (matchMedia('(hover:hover) and (pointer:fine)').matches && doc.querySelector('.files .fi')) (function () {
    var lay = doc.createElement('div'), now = null, pics = {}; lay.className = 'ftl'; lay.setAttribute('aria-hidden', 'true'); doc.getElementById('main').appendChild(lay);
    function place() { if (!now) return; var b = now.getBoundingClientRect(), i = pics[now.dataset.s]; i.style.height = b.height * 2.35 + 'px'; i.style.top = b.bottom - b.height * 2.35 + 'px'; }
    function show(s) { if (now && now.dataset.s === s && pics[s].naturalWidth) { place(); pics[s].offsetWidth; pics[s].classList.add('in'); } }
    function get(s, soon) {
      if (pics[s]) return pics[s]; var i = pics[s] = new Image(); i.className = 'ft'; i.alt = ''; i.decoding = 'async'; i.fetchPriority = soon ? 'low' : 'high';
      i.onload = function () { show(s); }; i.src = '/assets/proyectos/' + s + '/rectangulo-vertical.webp'; lay.appendChild(i); return i;
    }
    var fis = [].slice.call(doc.querySelectorAll('.files .fi'));
    fis.forEach(function (a) {
      var s = a.dataset.s;
      a.addEventListener('pointerenter', function () { now = a; get(s); place(); show(s); });
      a.addEventListener('pointerleave', function () { if (now === a) now = null; pics[s] && pics[s].classList.remove('in'); });
    });
    /* al empezar a bajar hacia la información se van trayendo todas, sin prisa, para que al pasar por encima salgan al instante */
    if (!(navigator.connection && navigator.connection.saveData)) {
      var pre = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { pre.disconnect(); fis.forEach(function (a) { get(a.dataset.s, true).decode().catch(function () {}); }); } }, { rootMargin: '0px 0px -40px 0px' });
      pre.observe(doc.getElementById('info')); __cleanup(function () { pre.disconnect(); });
    }
    __on(window, 'scroll', place, { passive: true }); __on(window, 'resize', place);
  })();
  /* ---- fichas: el rosa entra en puntitos, de abajo arriba, y se va de arriba abajo ----
     Un lienzo diminuto por ficha (1 píxel = 1 punto) que el navegador amplía sin suavizar: casi no cuesta nada. */
  var fb = doc.querySelector('.files'), CELL = innerWidth < 761 ? 3 : 4, PINK = [255, 113, 210];
  if (fb && !reduce) {
    fb.classList.add('px');
    [].forEach.call(fb.querySelectorAll('.fi'), function (a) {
      var cv, cx, im, th, w = 0, h = 0, v = 0, to = 0, raf2 = 0, t0 = 0;
      function fit() {
        var W = Math.ceil(a.offsetWidth / CELL), H = Math.ceil(a.offsetHeight / CELL); if (cv && W === w && H === h) return;
        w = W; h = H; if (!cv) { cv = doc.createElement('canvas'); cv.className = 'fp-x'; cv.setAttribute('aria-hidden', 'true'); a.insertBefore(cv, a.firstChild); cx = cv.getContext('2d'); }
        cv.width = w; cv.height = h; cv.style.width = w * CELL + 'px'; cv.style.height = h * CELL + 'px'; im = cx.createImageData(w, h); th = new Float32Array(w * h);
        for (var i = 0; i < th.length; i++) { th[i] = (1 - Math.floor(i / w) / h) * .55 + Math.pow(Math.random(), 1.5) * .45; im.data[i * 4] = PINK[0]; im.data[i * 4 + 1] = PINK[1]; im.data[i * 4 + 2] = PINK[2]; }
      }
      function step(now) {
        var dt = Math.min(.05, (now - t0) / 1000); t0 = now; v = to > v ? Math.min(to, v + dt / .46) : Math.max(to, v - dt / .4);
        for (var i = 0, d = im.data; i < th.length; i++) d[i * 4 + 3] = th[i] <= v && v > 0 ? 255 : 0;
        cx.putImageData(im, 0, 0); raf2 = v === to ? 0 : requestAnimationFrame(step);
      }
      function go2(n) { fit(); to = n; if (!raf2 && v !== to) { t0 = performance.now(); raf2 = requestAnimationFrame(step); } }
      var tp = 0;
      a.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') go2(1); else tp = setTimeout(function () { go2(1); }, 70); });
      ['pointerleave', 'pointercancel'].forEach(function (ev) { a.addEventListener(ev, function () { clearTimeout(tp); if (!a.classList.contains('go')) go2(0); }); });
      a.addEventListener('focus', function () { if (a.matches(':focus-visible')) go2(1); }); a.addEventListener('blur', function () { go2(0); });
      __cleanup(function () { cancelAnimationFrame(raf2); clearTimeout(tp); });
    });
  }

  /* ---- "¿Más proyectos?": cursor fantasma que hace click en el icono de proyectos del dock ---- */
  var gm = doc.getElementById('ghostm'), mr = doc.querySelector('#dock a[data-cur=proj]');
  if (gm && mr && !reduce) {
    var gT = 4.4, gc = 0, gLast = performance.now(), gIn = performance.now() - 1200, gRaf = 0, gPress = false, gO = -1;
    var inp = function () { gIn = performance.now(); };
    ['pointermove', 'pointerdown', 'wheel', 'touchstart', 'keydown'].forEach(function (ev) { __on(window, ev, inp, { passive: true }); });
    var ez = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
    var gTick = function (now) {
      var dt = Math.min(.05, (now - gLast) / 1000); gLast = now;
      var idle = now - gIn > 2200 && scrollY < innerHeight * .5;
      if (idle) gc = (gc + dt) % gT; else gc = 0;
      var r = mr.getBoundingClientRect(), tx = r.left + r.width * .5, ty = r.top + r.height * .5;
      var sx = innerWidth * (innerWidth < 760 ? .62 : .46), sy = innerHeight * .62, x, y, o;
      if (gc < 1.5) { var e = ez(gc / 1.5); x = sx + (tx - sx) * e; y = sy + (ty - sy) * e; }
      else { x = tx; y = ty; }
      o = !idle ? 0 : gc < .3 ? gc / .3 : gc > 2.55 ? Math.max(0, (2.8 - gc) / .25) : gc > 2.8 ? 0 : 1;
      var pr = gc > 1.62 && gc < 1.9;
      if (o !== gO) { gm.style.opacity = o.toFixed(3); gO = o; }
      gm.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      if (pr !== gPress) { gm.classList.toggle('press', pr); mr.classList.toggle('hl', pr); gPress = pr; }
      gRaf = requestAnimationFrame(gTick);
    };
    gRaf = requestAnimationFrame(gTick);
    __cleanup(function () { cancelAnimationFrame(gRaf); mr.classList.remove('hl'); });
  }
})();
