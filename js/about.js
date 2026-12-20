/* Sobre mí: animación de selección de texto en bucle + anillo de marcas */
(function () {
  'use strict';
  var doc = document, reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* ---- selección de texto (CSS Custom Highlight API) ---- */
  var hasHL = !!(window.CSS && CSS.highlights && window.Highlight);
  var ps = [].slice.call(doc.querySelectorAll('[data-sel]')), active = [];
  function runSel(p) {
    var st = { p: p, t0: 0, on: false, raf: 0, name: 'sel' };
    var T = 6.4;
    function step(now) {
      if (!st.on) return;
      if (!st.t0) st.t0 = now;
      var t = ((now - st.t0) / 1000) % T, m = p.querySelector('mark.sm');
      p.classList.toggle('boxed', t > .5 && t < 5.4);
      if (hasHL && m && m.firstChild) {
        var n = m.firstChild, len = n.length, a = 1.1, b = 3.3, k = t < a ? 0 : t > 5.2 ? 0 : Math.min(1, (t - a) / (b - a));
        var e = k < 1 ? Math.round(len * k) : len;
        CSS.highlights.delete('sel');
        if (e > 0) { var r = new Range(); r.setStart(n, 0); r.setEnd(n, e); CSS.highlights.set('sel', new Highlight(r)); }
      }
      st.raf = requestAnimationFrame(step);
    }
    st.start = function () { if (!st.on) { st.on = true; st.t0 = 0; st.raf = requestAnimationFrame(step); } };
    st.stop = function () { st.on = false; cancelAnimationFrame(st.raf); p.classList.remove('boxed'); if (hasHL) CSS.highlights.delete('sel'); };
    return st;
  }
  if (!reduce) {
    ps.forEach(function (p) { p._st = runSel(p); });
    var pt = 0;
    var pick = function () {
      pt = 0; var best = null, bd = 1e9, vh = innerHeight, mobile = innerWidth < 761, focus = mobile ? vh * .6 : vh * .45;
      ps.forEach(function (p) {
        var r = p.getBoundingClientRect(), top = mobile ? vh * .44 : 70;
        if (r.bottom < top + 20 || r.top > vh - 40) return;
        var d = Math.abs((r.top + r.bottom) / 2 - focus); if (d < bd) { bd = d; best = p; }
      });
      ps.forEach(function (p) { if (p !== best) p._st.stop(); });
      if (best) best._st.start();
    };
    var req = function () { if (!pt) pt = requestAnimationFrame(pick); };
    __on(window, 'scroll', req, { passive: true }); __on(window, 'resize', req); req();
    __cleanup(function () { ps.forEach(function (p) { p._st.stop(); }); cancelAnimationFrame(pt); });
  }

  /* ---- web en vivo (diseño web): si responde, sustituye a la imagen; si está caída o bloqueada, se queda la imagen ---- */
  var lv = doc.querySelector('.vid[data-live]');
  if (lv && window.fetch) fetch(lv.dataset.live, { mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer' }).then(function () {
    if (!lv.isConnected) return;
    var f = doc.createElement('iframe'); f.title = lv.dataset.title; f.referrerPolicy = 'no-referrer';
    f.addEventListener('load', function () { var im = lv.querySelector('img'); if (im) im.remove(); lv.classList.remove('fit'); lv.classList.add('live'); }, { once: true });
    f.src = lv.dataset.live; lv.appendChild(f);
  }).catch(function () {});

  /* ---- anillo de marcas (canvas 2D, cilindro girando) ---- */
  var cv = doc.getElementById('ring'); if (!cv) return;
  var ctx = cv.getContext('2d'), names = ['ceuta', 'bay', 'striped', 'pica2', 'dewe', 'utad'], imgs = [], loaded = 0;
  var bm = [], dead = false, dpr = Math.min(2, devicePixelRatio || 1), CW = 0, CH = 0, layout = null, rot = 0, vis = false, raf = 0, last = 0;
  names.forEach(function (n, i) {
    var im = new Image(); im.onload = function () { if (++loaded === names.length) init(); }; im.onerror = function () { if (++loaded === names.length) init(); };
    im.src = '/assets/logos/' + n + '.svg'; imgs[i] = im;
  });
  __cleanup(function () { dead = true; vis = false; cancelAnimationFrame(raf); });
  function init() {
    if (dead) return;
    imgs = imgs.filter(function (i) { return i.naturalWidth; });
    bm = imgs.map(function (im) { /* rasteriza una vez a alta resolución */
      var ar = im.naturalWidth / im.naturalHeight, h = 160, w = Math.round(h * ar), c = doc.createElement('canvas'); c.width = w; c.height = h;
      c.getContext('2d').drawImage(im, 0, 0, w, h); return { c: c, ar: ar };
    });
    resize(); new IntersectionObserver(function (e) { if (dead) return; vis = e[0].isIntersecting; if (vis) { last = performance.now(); raf = raf || requestAnimationFrame(draw); } }).observe(cv);
    __on(window, 'resize', resize);
  }
  function resize() {
    var r = cv.getBoundingClientRect(); CW = r.width; CH = r.height; if (!CW) return;
    cv.width = Math.round(CW * dpr); cv.height = Math.round(CH * dpr);
    var sumAr = bm.reduce(function (a, b) { return a + b.ar; }, 0), gapK = 1.5;
    var R = CW * .47, circ = 2 * Math.PI * R, H = circ / (sumAr + gapK * bm.length), gap = gapK * H;
    H = Math.min(H, CH * .3); /* altura de logo */
    layout = { R: R, H: H, gap: gap, items: [] };
    var theta = 0; bm.forEach(function (b) { var w = b.ar * H, a0 = theta / R, a1 = (theta + w) / R; layout.items.push({ b: b, a0: a0, a1: a1, w: w }); theta += w + gap; });
    layout.total = theta / R; /* debería ~ 2π */
    var s = 2 * Math.PI / layout.total; layout.items.forEach(function (it) { it.a0 *= s; it.a1 *= s; });
  }
  function draw(now) {
    raf = 0; if (dead || !vis || !layout) return;
    var dt = Math.min(.05, (now - last) / 1000); last = now; if (!reduce) rot += dt * (16 * Math.PI / 180);
    var L = layout, c = ctx; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, CW, CH);
    var cx = CW / 2, cy = CH * .52, tilt = CH * .2;
    c.save(); c.translate(cx, cy); c.rotate(-.075);
    var strips = [];
    L.items.forEach(function (it) {
      var span = it.a1 - it.a0, n = Math.max(6, Math.round(it.w / 3)), bw = it.b.c.width;
      for (var i = 0; i < n; i++) {
        var u0 = i / n, u1 = (i + 1) / n, ph = it.a0 + span * (u0 + u1) / 2 + rot, dep = Math.cos(ph);
        strips.push({ it: it, u0: u0, u1: u1, ph: ph, dep: dep, x0: Math.sin(it.a0 + span * u0 + rot) * L.R, x1: Math.sin(it.a0 + span * u1 + rot) * L.R });
      }
    });
    strips.sort(function (a, b) { return a.dep - b.dep; }); /* las traseras primero */
    for (var i = 0; i < strips.length; i++) {
      var s = strips[i], d = (s.dep + 1) / 2, sc = .62 + .38 * d, h = L.H * sc, y = tilt * s.dep * -1 * -1 + 0;
      var x = Math.min(s.x0, s.x1), w = Math.abs(s.x1 - s.x0) + .6, b = s.it.b.c, sw = b.width * (s.u1 - s.u0);
      c.globalAlpha = .18 + .82 * Math.pow(d, 1.5);
      c.drawImage(b, b.width * s.u0, 0, Math.max(1, sw), b.height, x, y - h / 2 - tilt * .0, w, h);
    }
    c.restore(); c.globalAlpha = 1;
    raf = requestAnimationFrame(draw);
  }
})();
