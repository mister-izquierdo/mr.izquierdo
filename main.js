/* IZQUIERDO · animaciones e interacciones (GSAP + ScrollTrigger). Cada bloque va en safe(). */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var safe = function (fn) { try { fn(); } catch (e) { if (window.console) console.error(e); } };
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var motion = hasGsap && !reduce;
  var isDesk = function () { return window.innerWidth >= 900; };
  var vh = function () { return window.innerHeight; };
  if (!motion) document.body.classList.remove('has-motion'); else gsap.registerPlugin(ScrollTrigger);
  var anchors = {};
  safe(function () { $$('[data-year]').forEach(function (e) { e.textContent = new Date().getFullYear(); }); });

  /* Cabecera: las píldoras aparecen al empezar el scroll (arriba están dibujadas en la imagen del hero) */
  var hdr = $('[data-hdr]'), island = $('[data-island]'), menuBtn = $('[data-menu]'), isOpen = false;
  var pillY = 8; // scroll a partir del cual salen las píldoras reales (antes se ven las dibujadas en el hero)
  function hdrState() {
    var y = window.pageYOffset, py = typeof pillY === 'function' ? pillY() : pillY;
    hdr.classList.add('is-on');
    document.body.classList.toggle('is-scrolled', y > 8);
  }
  window.addEventListener('scroll', hdrState, { passive: true }); hdrState();

  /* Píldoras: cada letra rueda con efecto ola al pasar el ratón */
  safe(function () {
    $$('.lbl').forEach(function (l) {
      var t = l.textContent, n = t.length, wrap = document.createElement('span');
      wrap.className = 'rl'; wrap.setAttribute('aria-label', t);
      t.split('').forEach(function (ch, i) {
        var c = document.createElement('span'); c.className = 'rl__c'; c.setAttribute('aria-hidden', 'true');
        c.style.setProperty('--d', Math.abs(i - (n - 1) / 2).toFixed(1));
        c.innerHTML = '<b>' + ch + '</b><b>' + ch + '</b>'; wrap.appendChild(c);
      });
      l.textContent = ''; l.appendChild(wrap);
    });
  });

  /* Menú desplegable */
  function setMenu(o) {
    if (o === isOpen) return; isOpen = o;
    var list = $('.island__list', island); menuBtn.setAttribute('aria-expanded', String(o));
    if (o) {
      island.classList.add('is-open'); hdrState();
      if (hasGsap) gsap.fromTo(list, { scale: .6, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: .6, ease: 'back.out(1.6)' });
    } else if (hasGsap) {
      gsap.to(list, { scale: .7, autoAlpha: 0, duration: .25, onComplete: function () { island.classList.remove('is-open'); hdrState(); } });
    } else { island.classList.remove('is-open'); hdrState(); }
  }
  safe(function () {
    menuBtn.addEventListener('click', function () { setMenu(!isOpen); });
    $$('[data-open-menu]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); setMenu(true); }); });
    document.addEventListener('click', function (e) { if (isOpen && !island.contains(e.target) && !e.target.closest('[data-open-menu]')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  });

  /* Salto suave a una sección */
  function jump(id) {
    var y = anchors[id] ? anchors[id]() : (function () { var e = document.getElementById(id); return e ? e.getBoundingClientRect().top + window.pageYOffset : 0; })();
    if (!hasGsap || reduce) { window.scrollTo(0, y); return; }
    var p = { y: window.pageYOffset };
    gsap.to(p, { y: y, duration: 1.2, ease: 'power3.inOut', overwrite: true, onUpdate: function () { window.scrollTo(0, p.y); } });
  }
  $$('a[href^="#"]').forEach(function (a) {
    var h = a.getAttribute('href');
    if (a.hasAttribute('data-open-menu')) return;
    a.addEventListener('click', function (e) { e.preventDefault(); if (h.length > 1) { setMenu(false); jump(h.slice(1)); } });
  });

  /* Mejores trabajos: pila en abanico con sombra; se abre en galería al pulsar */
  var stack = $('[data-stack]'), cards = stack ? $$('.card', stack) : [];
  safe(function () {
    if (!stack || !hasGsap) return;
    var hint = $('[data-hint]'), gal = $('[data-gal]'), th = $('[data-th]'), title = $('.best__t');
    var CL = [[0, 0, 0], [-40, 6, -3.2], [42, -2, 3], [14, -12, 1.1]];
    var P = function (i, f) { var c = CL[i % 4]; return { x: c[0] * f, y: c[1] * f, rotation: c[2] * f, zIndex: 10 - i }; };
    var PJ = window.PROJECTS || [], thumbs = [], galOpen = false, player = null;
    gsap.set(cards, { xPercent: -50, yPercent: -50 });
    cards.forEach(function (c, i) { gsap.set(c, P(i, 1)); });
    stack.addEventListener('mouseenter', function () { if (!galOpen) cards.forEach(function (c, i) { gsap.to(c, Object.assign({ duration: .95, ease: 'power2.out' }, P(i, 1.22))); }); });
    stack.addEventListener('mouseleave', function () { cards.forEach(function (c, i) { gsap.to(c, Object.assign({ duration: 1, ease: 'power2.out' }, P(i, 1))); }); });
    cards.forEach(function (c, i) { if (PJ[i]) { c.style.backgroundImage = 'url(' + PJ[i].cover + ')'; c.setAttribute('aria-label', 'Abrir ' + PJ[i].name); } });
    PJ.forEach(function (p, i) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', p.name); b.style.backgroundImage = 'url(' + p.cover + ')';
      b.addEventListener('click', function () { pick(i, b); }); th.appendChild(b); thumbs.push(b);
    });
    var cur = -1, busy = false;
    function pick(i, fromEl) {
      var host = $('.gal__main', gal), info = $('[data-info]', gal);
      if (cur >= 0 && (busy || i === cur)) return;
      thumbs.forEach(function (b, j) { b.classList.toggle('on', i === j); });
      info.innerHTML = window.projectInfo(PJ[i]);
      if (info.animate) info.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.16,1,.3,1)' });
      if (cur < 0 || !fromEl) {
        if (player) player.destroy();
        host.innerHTML = '<div class="pl" data-pl></div>'; player = window.mountPlayer($('[data-pl]', host), PJ[i]);
      } else { busy = true; player = window.swapPlayer(host, player, PJ[i], fromEl, function () { busy = false; }); }
      cur = i;
    }
    function openG(i) {
      galOpen = true; pick(i); gal.setAttribute('aria-hidden', 'false');
      gsap.to([stack, hint, title], { autoAlpha: 0, duration: .35 });
      gsap.fromTo(gal, { autoAlpha: 0 }, { autoAlpha: 1, duration: .6, delay: .15 });
    }
    function closeG() {
      galOpen = false; cur = -1; busy = false; gal.setAttribute('aria-hidden', 'true');
      gsap.to(gal, { autoAlpha: 0, duration: .35, onComplete: function () { if (player) { player.destroy(); player = null; } } });
      gsap.to([stack, hint, title], { autoAlpha: 1, duration: .5, delay: .2 });
    }
    cards.forEach(function (c, i) { c.addEventListener('click', function () { openG(i); }); });
    var lock = function (e) { if (galOpen) e.preventDefault(); };
    window.addEventListener('wheel', lock, { passive: false }); window.addEventListener('touchmove', lock, { passive: false });
    $('.gal__x', gal).addEventListener('click', closeG);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && galOpen) closeG(); });
  });

  /* Portada → Enfoque → Sobre mí → puertas → abanico de Mejores trabajos (escena anclada ligada al scroll) */
  safe(function () {
    var intro = $('.intro'); if (!intro || !motion) return;
    var stage = $('[data-stage]'), veil = $('[data-veil]'), bg = $('[data-bg]'), hero = $('[data-hero]'), focus = $('.focus'), text = $('[data-words]');
    var thumb = $('[data-thumb]'), pic = $('[data-pic]'), halves = $$('.pic__h', pic), about = $('[data-about]');
    var title = $('.best__t'), hint = $('[data-hint]'), best = $('.best'), grain = $('[data-grain]'), fire = $('[data-fire]'), F = { p: 0 };
    var words = [];
    Array.prototype.slice.call(text.childNodes).forEach(function (n) {
      if (n.nodeType !== 3) return;
      var f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(function (p) {
        if (!p) return;
        if (/^\s+$/.test(p)) { f.appendChild(document.createTextNode(p)); return; }
        var s = document.createElement('span'); s.className = 'w'; s.textContent = p; f.appendChild(s); words.push(s);
      });
      n.parentNode.replaceChild(f, n);
    });
    function box() { // la miniatura, medida dentro de la escena
      var s = stage.getBoundingClientRect(), r = thumb.getBoundingClientRect(), w = thumb.offsetWidth;
      return 'inset(' + (r.top - s.top) + 'px ' + (s.width - (r.left - s.left) - w) + 'px ' + (s.height - (r.top - s.top) - r.height) + 'px ' + (r.left - s.left) + 'px round 8px)';
    }
    gsap.set(best, { autoAlpha: 0 }); gsap.set(title, { xPercent: -50, yPercent: -50, autoAlpha: 0 }); if (hint) gsap.set(hint, { autoAlpha: 0 });
    var tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: intro, start: 'top top', pin: stage, scrub: .7, anticipatePin: 1, invalidateOnRefresh: true,
        end: function () { return '+=' + Math.round(vh() * (isDesk() ? 7.8 : 6.9)); } }
    });
    // 1) la mancha naranja difuminada y la cortina negra se comen la foto
    function drawFire() { var p = F.p; fire.style.setProperty('--rx', (46 + 284 * p).toFixed(1) + 'vw'); fire.style.setProperty('--ry', (32 + 438 * p).toFixed(1) + 'vh'); fire.style.setProperty('--dy', (3 * (1 - p)).toFixed(2) + 'vh'); }
    drawFire();
    tl.to(F, { p: 1, duration: 1.8, ease: 'power1.in', onUpdate: drawFire }, 0)
      // 2) Enfoque: la frase se ilumina palabra a palabra
      .set(focus, { autoAlpha: 1 }, 1.75)
      .fromTo(text, { autoAlpha: 0, y: 36, filter: 'blur(10px)' }, { autoAlpha: 1, y: 0, filter: 'blur(0px)', duration: .6, ease: 'power2.out' }, 1.75)
      .to(words, { opacity: 1, duration: .2, stagger: { each: 1 / words.length } }, 2.05)
      .addLabel('focus', 3.05)
      .to(thumb, { scaleX: 1, duration: .5, ease: 'expo.out' }, 3.05)
      // 3) la miniatura crece a pantalla completa y abre Sobre mí
      .set(pic, { visibility: 'visible' }, 3.5)
      .fromTo(pic, { clipPath: box }, { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: 1.3, ease: 'power3.inOut', immediateRender: false }, 3.5)
      .to(pic, { '--s': 1, duration: 1, immediateRender: false }, 4)
      .to(focus, { autoAlpha: 0, duration: .4 }, 4.7)
      .addLabel('about', 5.1)
      .fromTo(about, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: .6, ease: 'power2.out', immediateRender: false }, 5)
      // 4) la pantalla se divide en dos y aparece el abanico en el centro
      .to(about, { autoAlpha: 0, y: -20, duration: .4 }, 6.2)
      .to(pic, { '--s': 0, duration: .4 }, 6.2)
      .set(best, { autoAlpha: 1 }, 6.55)
      .set([bg, hero, fire, grain], { autoAlpha: 0 }, 6.6)
      .to(halves[0], { xPercent: -101, duration: 1.2, ease: 'power3.inOut' }, 6.6)
      .to(halves[1], { xPercent: 101, duration: 1.2, ease: 'power3.inOut' }, 6.6);
    // 5) zoom leve hacia el abanico y el título sale de entre las imágenes
    if (stack) tl.fromTo(stack, { scale: .92 }, { scale: 1.04, duration: 1.6, ease: 'none' }, 7.2);
    tl.fromTo(title, { y: 0, autoAlpha: 0 }, { y: function () { return -window.innerWidth * .155; }, autoAlpha: 1, duration: 1.1, ease: 'power3.out', immediateRender: false }, 8.6);
    if (hint) tl.to(hint, { autoAlpha: 1, duration: .4 }, 9.5);
    tl.addLabel('works', 9.7).to({}, { duration: .5 }, 9.7);
    var st = tl.scrollTrigger, at = function (l) { return function () { return st.start + (st.end - st.start) * (tl.labels[l] / tl.duration()); }; };
    anchors.inicio = function () { return 0; }; anchors.enfoque = at('focus'); anchors['sobre-mi'] = at('about'); anchors.trabajos = at('works');
    pillY = function () { return st.start + (st.end - st.start) * (1.6 / tl.duration()); };
  });

  /* Marcas: anillo 3D con los logos curvados siguiendo el cilindro; los de atrás se ven con poca opacidad */
  safe(function () {
    var sec = $('.brands'), ring = $('[data-ring]'); if (!sec || !motion) return;
    var logos = $$('.logo', ring), rot = { y: -50 }, ang = [];
    function build() { // cada logo se corta en tiras y cada tira se coloca sobre el cilindro; el espacio entre logos es igual
      var h = Math.max(34, Math.min(52, window.innerWidth * .036)), N = logos.length, R0 = Math.min(520, window.innerWidth * .4);
      var ws = logos.map(function (l) { return h * parseFloat(l.getAttribute('data-r')); });
      var sum = ws.reduce(function (a, b) { return a + b; }, 0);
      var R = Math.max(R0, (sum + N * 60) / (2 * Math.PI)), gap = (2 * Math.PI * R - sum) / N, s = 0;
      logos.forEach(function (l, i) {
        l.innerHTML = ''; var w = ws[i], K = Math.max(8, Math.round(w / 12)), sw = w / K; ang[i] = (s + w / 2) / R * 180 / Math.PI;
        for (var k = 0; k < K; k++) {
          var d = document.createElement('i'), off = ((k + .5) * sw - w / 2) / R * 180 / Math.PI;
          d.className = 'logo__s';
          d.style.cssText = 'width:' + (sw + .8) + 'px;height:' + h + 'px;margin:' + (-h / 2) + 'px 0 0 ' + (-(sw + .8) / 2) + 'px;background-image:url(' + l.getAttribute('data-src') + ');background-size:' + w + 'px ' + h + 'px;background-position:' + (-k * sw) + 'px 0;transform:rotateY(' + (ang[i] + off) + 'deg) translateZ(' + R + 'px)';
          l.appendChild(d);
        }
        s += w + gap;
      });
    }
    function draw() {
      gsap.set(ring, { rotationY: rot.y });
      logos.forEach(function (l, i) { var d = (Math.cos((rot.y + ang[i]) * Math.PI / 180) + 1) / 2; l.style.setProperty('--depth', (.2 + .8 * Math.pow(d, 1.4)).toFixed(3)); });
    }
    build(); gsap.set(ring, { rotationX: -12 }); gsap.set(logos, { '--fade': 0 }); draw();
    window.addEventListener('resize', function () { build(); draw(); });
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: sec, start: 'top 95%', end: 'top top', scrub: .5, invalidateOnRefresh: true } })
      .to(logos, { '--fade': 1, duration: .3, stagger: .1 }, 0).to(rot, { y: 0, duration: 1.3, onUpdate: draw }, 0);
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: sec, start: 'top top', end: function () { return '+=' + vh() * 2.2; }, pin: true, scrub: .6, anticipatePin: 1, invalidateOnRefresh: true } })
      .to(rot, { y: 420, duration: 3, onUpdate: draw }, 0);
  });

  /* Proceso: título y migas de pan fijos; las fases se desbloquean una a una */
  safe(function () {
    var sec = $('[data-proc]'); if (!sec || !motion || !isDesk()) return;
    var title = $('[data-ptitle]'), fill = $('[data-fill]'), dot = $('[data-dot]'), steps = $$('.step', sec);
    gsap.set(steps, { autoAlpha: 0, y: 26 }); gsap.set(title, { y: function () { return vh() * .17; } });
    var tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: sec, start: 'top top', end: function () { return '+=' + vh() * (steps.length * .75 + .6); }, pin: true, scrub: .6, invalidateOnRefresh: true, anticipatePin: 1 } });
    tl.to(title, { y: 0, duration: .6, ease: 'power2.out' }, 0);
    steps.forEach(function (s, i) {
      var t = .6 + i, tx = function () { return s.offsetLeft + s.offsetWidth; };
      tl.to(s, { autoAlpha: 1, y: 0, duration: .5, ease: 'power2.out' }, t)
        .to(dot, { x: tx, duration: .8 }, t - .1).to(fill, { width: tx, duration: .8 }, t - .1);
    });
    tl.to({}, { duration: .6 }, .6 + steps.length);
  });

  /* Tarifas: TARIFAS se alarga, la imagen cambia y crece, aparece la carpeta y una mancha ovalada deja paso a Contacto */
  safe(function () {
    var sec = $('[data-tar]'); if (!sec || !motion) return;
    var stage = $('.tar__stage', sec), timg = $('[data-timg]'), g2 = $('.g2', timg), g3 = $('.g3', timg), as = $$('.xa b', sec), word = $('.tar__word', sec), panel = $('[data-tpanel]');
    var dome = $('.curtain__d', sec); gsap.set(dome, { xPercent: -50, transformOrigin: '50% 100%' });
    var tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: sec, start: 'top top', end: function () { return '+=' + vh() * 7.5; }, pin: true, scrub: .7, anticipatePin: 1, invalidateOnRefresh: true } });
    tl.to(as, { width: '0.59em', opacity: 1, duration: .2, stagger: .2 }, 0)           // TARIFAS se alarga hasta el final
      .to(timg, { width: '34vw', height: '24vw', duration: .8, ease: 'power2.inOut' }, 2.7) // la imagen espera a que la S llegue
      .to(g2, { opacity: 1, duration: .6 }, 2.8)
      .to(g3, { opacity: 1, duration: .6 }, 4)
      .to(timg, { width: '100vw', height: '100vh', borderRadius: 0, duration: 1.2, ease: 'power3.inOut' }, 4.5)
      .to(word, { opacity: 0, duration: .4 }, 4.8)
      .to(stage, { backgroundColor: '#1A1A1C', duration: 1 }, 4.5)
      .to(timg, { '--sh2': .62, duration: .8 }, 5.5)
      .fromTo(panel, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: .7, ease: 'power2.out', immediateRender: false }, 6)
      .fromTo(dome, { scaleX: 1.2, scaleY: .001 }, { scaleX: 4.2, scaleY: 3.4, duration: 1.6, ease: 'power1.in' }, 7)
      .to(panel, { autoAlpha: 0, duration: .5 }, 7.7)
      .to({}, { duration: .1 }, 8.7);
  });

  /* Tarifas: pestañas de la carpeta */
  safe(function () {
    var tabs = $$('.folder__tab'), fees = $$('.fee');
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () {
        tabs.forEach(function (x, j) { x.classList.toggle('on', i === j); x.setAttribute('aria-selected', String(i === j)); });
        fees.forEach(function (x, j) { x.classList.toggle('on', i === j); });
        if (hasGsap && !reduce) gsap.fromTo(fees[i], { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .5, ease: 'power3.out' });
      });
    });
  });

  /* Formulario: sin servidor propio. Pon la dirección de Formspree o Web3Forms en ENDPOINT; mientras tanto abre tu correo. */
  safe(function () {
    var form = $('[data-form]'); if (!form) return;
    var ENDPOINT = '', EMAIL = 'info.mr.izquierdo@gmail.com', msg = $('.form__msg', form);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(form);
      if (d.get('empresa')) return; // trampa para bots
      if (!form.checkValidity()) { msg.textContent = 'Revisa los campos obligatorios.'; return; }
      if (ENDPOINT) {
        msg.textContent = 'Enviando…';
        fetch(ENDPOINT, { method: 'POST', body: d, headers: { Accept: 'application/json' } })
          .then(function (r) { if (!r.ok) throw 0; form.reset(); msg.textContent = 'Mensaje enviado. Gracias.'; })
          .catch(function () { msg.textContent = 'No se pudo enviar. Escríbeme a ' + EMAIL; });
      } else {
        var body = 'Nombre: ' + d.get('nombre') + '\nCorreo: ' + d.get('correo') + '\nWeb/perfil: ' + (d.get('web') || '-') + '\n\n' + d.get('mensaje');
        window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Contacto desde la web') + '&body=' + encodeURIComponent(body);
        msg.textContent = 'Se abrirá tu aplicación de correo.';
      }
    });
  });

  /* Preguntas: en escritorio la respuesta sale al pasar el ratón (CSS); en táctil se despliega al pulsar */
  safe(function () {
    $$('.qa__i').forEach(function (it) {
      var q = $('.qa__q', it);
      q.addEventListener('click', function () {
        if (window.matchMedia('(hover:hover) and (min-width:900px)').matches) return;
        var on = !it.classList.contains('is-open');
        $$('.qa__i.is-open').forEach(function (x) { x.classList.remove('is-open'); });
        it.classList.toggle('is-open', on); q.setAttribute('aria-expanded', String(on));
      });
    });
  });

  /* Títulos de Contacto y Preguntas: cada línea sube desde una máscara (se crean al final para no alterar los anclajes) */
  safe(function () {
    if (!motion) return;
    $$('[data-t]').forEach(function (el) {
      var m = document.createElement('span'), i = document.createElement('span');
      m.className = 'ln'; i.className = 'i';
      while (el.firstChild) i.appendChild(el.firstChild);
      m.appendChild(i); el.appendChild(m);
      gsap.set(i, { yPercent: 115, skewY: 4, transformOrigin: '0% 100%' });
      var tw = gsap.to(i, { yPercent: 0, skewY: 0, duration: .9, ease: 'power4.out', paused: true });
      ScrollTrigger.create({ trigger: el, start: 'top 88%', onEnter: function () { tw.play(); }, onLeaveBack: function () { tw.pause(0); } });
    });
  });
  if (motion) window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
