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
    if (s.iframe) { t.className = 'tile fr'; var f = doc.createElement('iframe'); __live(s.iframe).catch(function () { return s.iframe; }).then(function (u) { f.src = u; }); f.title = slug; f.referrerPolicy = 'no-referrer'; t.appendChild(f); return t; }
    var dm = MED[s];
    if (/\.(mp4|webm)$/i.test(s)) { var v = doc.createElement('video'); v.src = base + s; v.muted = true; v.defaultMuted = true; v.setAttribute('muted', ''); v.loop = true; v.playsInline = true; v.setAttribute('aria-hidden', 'true'); v.preload = 'none'; t.appendChild(v); if (dm) { v.width = dm[0]; v.height = dm[1]; t.style.aspectRatio = dm[0] + '/' + dm[1]; t.dataset.k = 1; } else t.style.aspectRatio = 'auto'; return t; }
    var i = doc.createElement('img'); i.src = base + s; nImg++; i.alt = altOf(nImg); i.decoding = 'async'; i.draggable = false; i.loading = nImg > 3 ? 'lazy' : 'eager'; t.appendChild(i);
    if (dm) { i.width = dm[0]; i.height = dm[1]; t.style.aspectRatio = dm[0] + '/' + dm[1]; t.dataset.k = 1; } else t.style.aspectRatio = 'auto';
    return t;
  }
  var items = list.length ? list : [0, 0, 0, 0, 0, 0];
  var full = items.length === 1 && items[0] && items[0].iframe; if (full) car.classList.add('full');
  function build() {
    /* build.py ya deja las imágenes en el HTML; si no coinciden con slides.js (p. ej. falta ejecutar build.py) se crean aquí */
    var pre = [].slice.call(track.children), same = pre.length === items.length && items.every(function (s, i) { return pre[i].dataset.m === s; });
    if (!same) {
      track.innerHTML = ''; var frag = doc.createDocumentFragment();
      items.forEach(function (s) { frag.appendChild(tile(s)); }); track.appendChild(frag);
    }
    measure(function () { clones(); watch(); });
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
    /* un único iframe: no se duplica (si es el único elemento, se mueve solo si hay más de uno) */
    if (items.length === 1 && items[0] && items[0].iframe) { setW = 0; return; }
    for (var k = 0; k < need; k++) originals.forEach(function (o) { var c = o.cloneNode(true); c.dataset.c = 1; c.setAttribute('aria-hidden', 'true'); if (c.querySelector('iframe')) c.querySelector('iframe').remove(); track.appendChild(c); });
  }
  function set() { track.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)'; }
  function wrap() { if (setW > 0) { x = ((x % setW) - setW) % setW; if (x > 0) x -= setW; } }
  function frame(now) {
    var dt = Math.min(.05, (now - last) / 1000); last = now;
    if (setW > 0) {
      if (!drag) {
        var speed = innerWidth < 761 ? 55 : 80;
        x += -(reduce ? 0 : speed) * dt + vx * dt; vx *= Math.pow(.03, dt); if (Math.abs(vx) < 1) vx = 0;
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
    if (full) return;
    if (e.target.closest('iframe') && e.pointerType === 'mouse' && false) return;
    drag = true; vx = 0; lastX = e.clientX; lastT = performance.now(); car.classList.add('drag');
    try { car.setPointerCapture(e.pointerId); } catch (_) {}
  });
  car.addEventListener('pointermove', function (e) {
    if (!drag) return; var now = performance.now(), dx = e.clientX - lastX;
    x += dx; wrap(); set();
    var dtm = Math.max(1, now - lastT); vx = vx * .6 + (dx / dtm * 1000) * .4; lastX = e.clientX; lastT = now;
  });
  function up() { if (!drag) return; drag = false; car.classList.remove('drag'); vx = Math.max(-2500, Math.min(2500, vx)); start(); }
  car.addEventListener('pointerup', up); car.addEventListener('pointercancel', up);
  __on(window, 'resize', function () { measure(function () { clones(); watch(); }); });
  build(); start();

  /* ---- scroll: carrusel <-> info ---- */
  var info = doc.getElementById('info'), side = doc.getElementById('side'), busy = false;
  function infoY() { return info.offsetTop; }
  function go(y) { busy = true; scrollTo({ top: y, behavior: 'smooth' }); setTimeout(function () { busy = false; }, 900); }
  [doc.getElementById('infobtn'), doc.getElementById('infobtn2')].forEach(function (b) { b && b.addEventListener('click', function (e) { e.preventDefault(); go(infoY()); }); });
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
  __on(doc, 'keydown', function (e) {
    if (e.key === 'ArrowLeft') { var a = doc.querySelector('.arrows a[rel=prev]'); a && a.click(); }
    if (e.key === 'ArrowRight') { var b = doc.querySelector('.arrows a[rel=next]'); b && b.click(); }
  });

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
