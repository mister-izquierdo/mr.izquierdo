/* Banda sonora: cada visita empieza en silencio y no se descarga nada hasta pulsar el botón. Al silenciar se para y se suelta el audio;
   al volver a activarla sigue donde estaba. Bucle con fundido entre repeticiones; continúa entre páginas. */
(function () {
  'use strict';
  var SRC = new URL((document.body.dataset.root || '') + 'assets/audio/soundtrack.mp3', location.href).href, VOL = .2, FADE = 4;
  var els = [], cur = 0, fades = [0, 0], master = 0, target = 1, started = false, crossing = false, last = 0, saveT = 0, muted = true, raf = 0;
  var SS = null; try { SS = sessionStorage; } catch (e) {}
  try { muted = SS.getItem('izq_snd') !== 'on'; } catch (e) {}   /* solo se recuerda dentro de la visita */
  if (muted) target = 0;
  function mk(pre) { var a = new Audio(); a.preload = pre; a.src = SRC; a.volume = 0; return a; }
  function save() { if (SS && els[cur] && els[cur].currentTime) try { SS.setItem('izq_snd_t', String(els[cur].currentTime)); } catch (e) {} }
  /* para del todo: guarda por dónde iba, corta la descarga y libera la memoria */
  function release() {
    save(); cancelAnimationFrame(raf); raf = 0;
    els.forEach(function (a) { a.pause(); a.removeAttribute('src'); a.load(); });
    els = []; started = false; crossing = false; cur = 0; fades = [0, 0]; master = 0;
  }
  function loop(now) {
    var dt = Math.min(.1, (now - last) / 1000 || .016); last = now;
    master += (target - master) * (1 - Math.exp(-dt / (target ? .35 : .09)));   /* silenciar casi inmediato (~.3 s); activar con subida suave */
    var c = els[cur], o = els[1 - cur];
    if (c.duration && isFinite(c.duration)) {
      var left = c.duration - c.currentTime;
      if (!crossing && left <= FADE) { crossing = true; o.currentTime = 0; var p = o.play(); p && p.catch && p.catch(function () {}); }
      if (crossing) {
        var t = Math.max(0, Math.min(1, 1 - left / FADE));
        fades[cur] = Math.cos(t * Math.PI / 2); fades[1 - cur] = Math.sin(t * Math.PI / 2);
        if (left <= .05 || c.ended) { c.pause(); fades[cur] = 0; fades[1 - cur] = 1; cur = 1 - cur; crossing = false; }
      } else if (fades[cur] < 1) fades[cur] = Math.min(1, fades[cur] + dt / 2.5);
    }
    els[0].volume = Math.max(0, Math.min(1, VOL * master * fades[0])); els[1].volume = Math.max(0, Math.min(1, VOL * master * fades[1]));
    if (SS && now - saveT > 600) { saveT = now; try { SS.setItem('izq_snd_t', String(els[cur].currentTime)); } catch (e) {} }
    if (muted && master < .003) { release(); return; }
    raf = requestAnimationFrame(loop);
  }
  function start() {
    if (started) { resume(); return; }
    started = true; els = [mk('auto'), mk('none')];
    var c = els[0], saved = parseFloat(SS && SS.getItem('izq_snd_t')) || 0;
    c.addEventListener('loadedmetadata', function () { if (saved > 0 && saved < c.duration - FADE - 1) c.currentTime = saved; });
    var p = c.play();
    var go = function () { raf = requestAnimationFrame(function (n) { last = n; loop(n); }); };
    if (p && p.then) p.then(function () { if (els[0] === c) go(); }, function () { if (els[0] !== c) return; release(); arm(); }); else go();
  }
  function resume() {
    if (!els.length) return;
    els[cur].play().catch(function () {}); if (crossing) els[1 - cur].play().catch(function () {});
    if (!raf) raf = requestAnimationFrame(function (n) { last = n; loop(n); });
  }
  function arm() {
    var evs = ['pointerdown', 'keydown', 'touchend', 'click', 'wheel'];
    function once() { evs.forEach(function (e) { removeEventListener(e, once, true); }); if (!muted) start(); }
    evs.forEach(function (e) { addEventListener(e, once, true); });
  }
  document.addEventListener('visibilitychange', function () {
    if (!started) return;
    if (document.hidden) { els[0].pause(); els[1].pause(); } else if (!muted) resume();
  });
  addEventListener('pagehide', save);

  /* botón de música en la cabecera (junto a ES / EN) */
  var box = document.getElementById('langs');
  if (box) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'snd'; b.setAttribute('aria-pressed', String(!muted));
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path class="w" d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/><path class="x" d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';
    var lab = function () { b.setAttribute('aria-label', window.T ? T('snd') : 'Música'); }; lab(); addEventListener('langchange', lab);
    b.addEventListener('click', function () {
      muted = !muted; target = muted ? 0 : 1; b.setAttribute('aria-pressed', String(!muted));
      try { SS.setItem('izq_snd', muted ? 'off' : 'on'); } catch (e) {}
      if (!muted) start(); else if (started && !raf) release();
    });
    box.appendChild(b);
  }
  /* si ya la activó en esta visita y la página se recarga, vuelve con el primer gesto (antes los navegadores la bloquean) */
  if (!muted) arm();
  /* start() deja started=false si el navegador bloquea el autoplay: arm() ya se llama dentro */
})();
