/* Enlace gigante a la web de un proyecto (.wl): se mueve como los carruseles de proyectos (js/project.js):
   avanza solo, se arrastra con inercia y se puede pulsar. El cursor de ejemplo está animado en style.css. */
(function () {
  'use strict';
  var doc = document, wl = doc.querySelector('.wl'); if (!wl) return;
  var tr = wl.querySelector('.wlt'), cur = wl.querySelector('.wlc'), first = tr.children[0];
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var W = 0, x = null, vx = 0, down = false, drag = false, block = false, x0 = 0, y0 = 0, lastX = 0, lastT = 0, last = 0, raf = 0, seen = true, on = null;

  function wrap() { x = ((x % W) - W) % W; }
  function set() { tr.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0)'; }
  function build() {
    var w = first.getBoundingClientRect().width, need; if (!w) return;
    x = x === null ? wl.clientWidth * .06 : x / W * w; W = w;   /* al entrar se ve el principio del nombre */
    need = Math.ceil(wl.clientWidth / W) + 1;
    while (tr.children.length < need) {
      var c = first.cloneNode(true), a = c.querySelector('a'); c.setAttribute('aria-hidden', 'true'); a.tabIndex = -1; a.classList.remove('on'); tr.appendChild(c);
    }
    while (tr.children.length > need) tr.lastChild.remove();
    wrap(); set();
  }
  /* cuando el cursor de ejemplo pulsa, se pone negro el botón que tiene debajo */
  function press() {
    var an = cur.getAnimations && cur.getAnimations()[0], p = an ? (an.currentTime % 5600) / 5600 : 0, want = p > .445 && p < .76 && !drag && getComputedStyle(cur).visibility !== 'hidden';
    if (want && !on) {
      var cx = cur.getBoundingClientRect().left, best = 1e9;
      [].forEach.call(tr.querySelectorAll('.wla'), function (a) { var r = a.getBoundingClientRect(), d = Math.max(r.left - cx, cx - r.right, 0); if (d < best) { best = d; on = a; } });
      on && on.classList.add('on');
    } else if (!want && on) { on.classList.remove('on'); on = null; }
  }
  function frame(now) {
    var dt = Math.min(.05, (now - last) / 1000); last = now;
    if (W && !drag) {
      x += -(reduce ? 0 : innerWidth < 761 ? 55 : 80) * dt + vx * dt; vx *= Math.pow(.03, dt); if (Math.abs(vx) < 1) vx = 0;
      wrap(); set();
    }
    press();
    raf = seen && !doc.hidden ? requestAnimationFrame(frame) : 0;
  }
  function start() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  var io = new IntersectionObserver(function (en) { seen = en[0].isIntersecting; if (seen) start(); }); io.observe(wl);
  __cleanup(function () { io.disconnect(); cancelAnimationFrame(raf); raf = 0; seen = false; });
  __on(doc, 'visibilitychange', start);

  /* arrastrar; si apenas se mueve cuenta como pulsación y abre el enlace */
  wl.addEventListener('pointerdown', function (e) { if (e.button) return; down = true; drag = block = false; x0 = lastX = e.clientX; y0 = e.clientY; lastT = performance.now(); });
  wl.addEventListener('pointermove', function (e) {
    if (!down) return;
    if (!drag) {
      if (Math.abs(e.clientX - x0) < 7) return;
      drag = block = true; vx = 0; lastX = e.clientX; wl.classList.add('drag'); try { wl.setPointerCapture(e.pointerId); } catch (_) {}
    }
    var now = performance.now(), dx = e.clientX - lastX; x += dx; wrap(); set();
    vx = vx * .6 + dx / Math.max(1, now - lastT) * 400; lastX = e.clientX; lastT = now;
  });
  function up() { down = false; if (!drag) return; drag = false; wl.classList.remove('drag'); vx = Math.max(-2500, Math.min(2500, vx)); start(); }
  __on(window, 'pointerup', up); __on(window, 'pointercancel', up);
  wl.addEventListener('click', function (e) { if (block && e.detail) { e.preventDefault(); e.stopPropagation(); } block = false; }, true);
  wl.addEventListener('focusin', function () { wl.scrollLeft = 0; });
  __on(window, 'resize', build);
  build(); (doc.fonts && doc.fonts.ready || Promise.resolve()).then(build); start();
})();
