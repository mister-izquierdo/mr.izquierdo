/* HOME: pila de proyectos en bucle, scroll adelante/atrás y cursor fantasma que hace click */
(function () {
  'use strict';
  var doc = document, stack = doc.getElementById('stack'), ghost = doc.getElementById('ghost');
  var cards = [].slice.call(stack.children), N = cards.length;
  var mq = matchMedia('(max-width:760px)'), mobile = mq.matches;
  var H, VW, VH, W0, Wf, FL, gx = 0, gy = 0;
  /* PC (según diseño): escalera hacia la IZQUIERDA; la tarjeta de delante sale hacia la derecha.
     columnas: d, desplazamiento x (en anchos de la tarjeta frontal), escala, centro y (fracción de alto), opacidad */
  var KP = [[-1, .6, 1, .515, 0], [-.45, .25, 1, .515, .35], [0, 0, 1, .515, 1], [1, -.129, .727, .493, 1], [2, -.231, .505, .493, 1], [3, -.285, .33, .493, 1], [4, -.31, .22, .493, 0]];
  /* móvil: la pila sube/baja (columnas: d, top, escala, opacidad) */
  var KM = [[-1, 1.03, 1, 0], [-.45, .75, 1, .35], [0, .335, 1, 1], [1, .255, .84, 1], [2, .19, .68, 1], [3, .14, .52, 1], [4, .11, .39, 0]];
  var K = mobile ? KM : KP, RATIO_H = 2927 / 1811, RATIO_V = 426 / 352;
  var COV = window.COVERS || {}, UA = navigator.userAgent, safari = /^((?!chrome|android|crios|fxios).)*safari/i.test(UA) || /iPad|iPhone|iPod/.test(UA);

  /* portadas: rectangulo-horizontal / rectangulo-vertical (.webp .jpg .png, o vídeo con transparencia si está en COVERS) */
  var EXT = ['webp', 'jpg', 'png'], late = false;
  var lateT = setTimeout(function () { late = true; cards.forEach(function (c) { loadCover(c); }); }, 1600); __cleanup(function () { clearTimeout(lateT); });
  function loadCover(card) {
    var kind = mobile ? 'vertical' : 'horizontal', s = card.dataset.s, base = '/assets/proyectos/' + s + '/rectangulo-' + kind;
    if (!late && cards.indexOf(card) > 5) return; /* las 3 últimas portadas se piden algo después */
    if (card.dataset.kind === kind) return; card.dataset.kind = kind;
    var old = card.querySelector('picture,video,img'), el, vid = COV[s] && COV[s][kind], pim = old.tagName === 'PICTURE' && old.querySelector('img');
    if (pim && !(vid && !safari)) { /* el navegador elige solo la versión de PC o móvil */
      var ok = function () { card.classList.add('has'); };
      if (pim.complete && pim.naturalWidth) ok(); else pim.addEventListener('load', ok, { once: true });
      return;
    }
    card.classList.remove('has');
    if (vid && !safari) {
      el = doc.createElement('video'); el.muted = true; el.loop = true; el.autoplay = true; el.playsInline = true; el.setAttribute('aria-hidden', 'true');
      el.addEventListener('loadeddata', function () { card.classList.add('has'); }); el.src = base.replace(/rectangulo-.*/, '') + vid;
      old.replaceWith(el); var pr = el.play(); pr && pr.catch && pr.catch(function () {}); return;
    }
    el = doc.createElement('img'); el.alt = (pim || old).alt || ''; el.decoding = 'async'; el.draggable = false; var n = 0;
    el.onerror = function () { n++; if (n < EXT.length) el.src = base + '.' + EXT[n]; else { el.removeAttribute('src'); el.onerror = null; } };
    el.onload = function () { card.classList.add('has'); };
    old.replaceWith(el); el.src = base + '.' + EXT[0];
  }
  function size() {
    mobile = mq.matches; K = mobile ? KM : KP; VW = innerWidth; VH = innerHeight;
    if (mobile) {
      W0 = .88 * VW; H = W0 * RATIO_V;
      if (H + K[2][1] * VH > VH - 100) { H = VH - 110 - K[2][1] * VH; W0 = H / RATIO_V; }
      cards.forEach(function (c) { c.style.cssText += ';left:50%;transform-origin:50% 0;width:' + W0 + 'px;height:' + H + 'px;--r:' + (W0 * .06) + 'px'; loadCover(c); });
      gx = VW / 2; gy = K[2][1] * VH + H / 2;
    } else {
      Wf = Math.min(.557 * VW, 1.152 * VH * .98); H = Wf / RATIO_H; FL = .5445 * VW - Wf / 2;
      cards.forEach(function (c) { c.style.cssText += ';left:0;transform-origin:0 50%;width:' + Wf + 'px;height:' + H + 'px;--r:' + (Wf * .032) + 'px'; loadCover(c); });
      gx = FL + Wf / 2; gy = .515 * VH;
    }
    draw(true);
  }
  function interp(d) {
    if (d < K[0][0] || d >= K[K.length - 1][0]) return null;
    for (var i = 1; i < K.length; i++) if (d <= K[i][0]) {
      var a = K[i - 1], b = K[i], t = (d - a[0]) / (b[0] - a[0]); t = t * t * (3 - 2 * t) * .35 + t * .65; var o = [];
      for (var j = 1; j < a.length; j++) o.push(a[j] + (b[j] - a[j]) * t); return o;
    }
  }
  var vis = [], zs = [];
  var EN = window.__enter || {}, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, intro = calm || EN.kind === 'close' ? 0 : performance.now(), rise = EN.kind === 'up';
  function easeO(t) { t = Math.max(0, Math.min(1, t)); return 1 - Math.pow(1 - t, 4); }
  function draw(force) {
    for (var i = 0; i < N; i++) {
      var d = ((i - p + 1) % N + N) % N - 1, v = interp(d), c = cards[i];
      if (!v) { if (vis[i] !== 0 || force) { c.style.visibility = 'hidden'; vis[i] = 0; } continue; }
      if (vis[i] !== 1) { c.style.visibility = 'visible'; vis[i] = 1; }
      /* entrada: todas salen de detrás de la primera y se abren en abanico hasta su sitio */
      if (intro && d > -.5) {
        var q = d < .5 ? 1 : easeO((performance.now() - intro - 260 - d * 85) / 950), f = K[2], g = d < .5 ? easeO((performance.now() - intro) / 900) : 1;
        v = v.map(function (n, j) { return j === v.length - 1 && d < 3.5 ? n : f[j + 1] + (n - f[j + 1]) * q; });
        if (g < 1 && rise) v[1] *= .82 + .18 * g;
      }
      var z = 60 - Math.round(d * 4), op = mobile ? v[2] : v[3];
      if (mobile) c.style.transform = 'translate3d(-50%,' + (v[0] * VH).toFixed(2) + 'px,0) scale(' + v[1].toFixed(4) + ')';
      else c.style.transform = 'translate3d(' + (FL + v[0] * Wf).toFixed(2) + 'px,' + (v[2] * VH - H / 2).toFixed(2) + 'px,0) scale(' + v[1].toFixed(4) + ')';
      c.style.opacity = op >= .999 ? 1 : op.toFixed(3);
      if (zs[i] !== z) { c.style.zIndex = z; zs[i] = z; }
      c.style.pointerEvents = d > -.3 && d < 3.4 ? 'auto' : 'none';
    }
  }

  /* ---- estado de la animación ---- */
  /* al volver de un proyecto, la pila empieza por él */
  var i0 = EN.kind === 'close' ? Math.max(0, cards.findIndex(function (c) { return c.dataset.s === EN.slug; })) : 0;
  var p = i0, target = i0, last = performance.now(), lastInput = last, cy = 0, T = 3.0, clicked = false, realMouse = false, dragging = false;
  var CLICK_AT = 1.55, GHOST_ON = true;
  function bump(n) { target = Math.round(target) + n; }
  function tick(now) {
    var dt = Math.min(.05, (now - last) / 1000); last = now;
    var idle = now - lastInput > 1600 && !dragging;
    if (idle) {
      var prev = cy; cy += dt; if (cy >= T) { cy -= T; clicked = false; }
      if (!clicked && cy >= CLICK_AT) { clicked = true; bump(1); }
    } else cy = 0, clicked = false;
    p += (target - p) * (1 - Math.exp(-dt * 6.2));
    if (Math.abs(target - p) < .0004) p = target;
    draw(); if (intro && now - intro > 1700) intro = 0;
    if (ghost) moveGhost(idle && !realMouse);
    if (target > N * 40) { target -= N * 40; p -= N * 40; }
    raf = requestAnimationFrame(tick);
  }
  /* ---- cursor fantasma ---- */
  var gp = { x: 0, y: 0 }, gOp = 0;
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function moveGhost(on) {
    var tx = gx + (mobile ? 30 : Wf * .08), ty = gy + (mobile ? 40 : H * .12), sx = VW * (mobile ? .82 : .74), sy = VH * (mobile ? .9 : .94), ex = VW * (mobile ? .9 : .8), ey = VH * (mobile ? .8 : .86);
    var x, y;
    if (cy < 1.2) { var e = ease(cy / 1.2); x = sx + (tx - sx) * e; y = sy + (ty - sy) * e; }
    else if (cy < CLICK_AT + .35) { x = tx; y = ty; }
    else { var e2 = ease(Math.min(1, (cy - CLICK_AT - .35) / 1)); x = tx + (ex - tx) * e2; y = ty + (ey - ty) * e2; }
    var press = cy > CLICK_AT - .12 && cy < CLICK_AT + .16;
    var o = on ? (cy < .3 ? cy / .3 : cy > T - .25 ? (T - cy) / .25 : 1) : 0;
    if (o !== gOp) { ghost.style.opacity = o.toFixed(3); gOp = o; }
    ghost.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
    if (press !== ghost._pr) { ghost.classList.toggle('press', press); ghost._pr = press; }
  }

  /* ---- entrada del usuario ---- */
  /* sentido de la navegación manual: 1 = normal, -1 = invertido (cambia solo este número) */
  var DIR = -1, WDIR = 1, wheelT; /* WDIR: rueda y teclas (abajo/derecha = las tarjetas bajan/van a la derecha); DIR: arrastre táctil (sigue al dedo) */
  __on(window, 'wheel', function (e) {
    e.preventDefault(); if (rise && intro) return; /* la inercia del gesto de la portada no mueve la pila */
    lastInput = performance.now();
    var dy = e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY;
    target += WDIR * Math.max(-120, Math.min(120, dy)) * .0021;
    clearTimeout(wheelT); wheelT = setTimeout(function () { target = Math.round(target); lastInput = performance.now(); }, 140);
  }, { passive: false });
  var ty0 = 0, tt0 = 0, tdy = 0, moved = false;
  __on(window, 'touchstart', function (e) { var t = e.touches[0]; ty0 = t.clientY; tt0 = target; dragging = true; moved = false; lastInput = performance.now(); }, { passive: true });
  __on(window, 'touchmove', function (e) {
    var dy = e.touches[0].clientY - ty0; if (Math.abs(dy) > 6) moved = true;
    target = tt0 - DIR * dy / (VH * .22); lastInput = performance.now(); e.preventDefault();
  }, { passive: false });
  __on(window, 'touchend', function () { dragging = false; target = Math.round(target); lastInput = performance.now(); }, { passive: true });
  stack.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } });
  __on(window, 'keydown', function (e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight' || e.key === 'PageDown') { bump(WDIR); lastInput = performance.now(); }
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp') { bump(-WDIR); lastInput = performance.now(); }
  });
  __on(window, 'mousemove', function () { realMouse = true; }, { once: true, passive: true });
  __on(mq, 'change', size);
  __on(window, 'resize', size);
  size();
  var raf = requestAnimationFrame(tick);
  __cleanup(function () { cancelAnimationFrame(raf); clearTimeout(wheelT); });
  __on(doc, 'visibilitychange', function () { if (doc.hidden) cancelAnimationFrame(raf); else { last = performance.now(); raf = requestAnimationFrame(tick); } });
  __on(window, 'pageshow', function (e) { if (e.persisted) { last = performance.now(); } });
})();
