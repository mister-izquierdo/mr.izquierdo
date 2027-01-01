/* App común: idioma, cabecera, dock, cursor, footer y navegación sin recarga (la música no se corta) */
(function () {
  'use strict';
  var D = window.D, doc = document, html = doc.documentElement, body = doc.body;
  var LANGS = ['es', 'en', 'fr', 'zh'], lang = 'es', slug, page, cleanups = [];
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  function safeGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function safeSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function sget(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }

  /* utilidades para los scripts de cada página: todo lo registrado aquí se limpia al cambiar de página */
  window.__on = function (t, ev, fn, o) { t.addEventListener(ev, fn, o); cleanups.push(function () { t.removeEventListener(ev, fn, o); }); };
  window.__cleanup = function (fn) { cleanups.push(fn); };
  function runCleanups() { var c = cleanups; cleanups = []; c.forEach(function (f) { try { f(); } catch (e) {} }); }

  /* ---------- idioma ---------- */
  /* cada idioma tiene su propia URL: / (es), /en/, /fr/, /zh/ (así Google indexa los cuatro) */
  function urlLang(u) { var m = new URL(u, location.href).pathname.match(/^\/(en|fr|zh)(?=\/|$)/); return m ? m[1] : null; }
  function langUrl(l, u) {
    var x = new URL(u || location.href, location.href), p = x.pathname.replace(/^\/(en|fr|zh)(?=\/|$)/, ''); if (p.charAt(0) !== '/') p = '/' + p;
    return (l === 'es' ? '' : '/' + l) + p + x.search + x.hash;
  }
  function devLang() {
    var l = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en'];
    for (var i = 0; i < l.length; i++) { var p = String(l[i]).slice(0, 2).toLowerCase(); if (LANGS.indexOf(p) > -1) return p; }
    return 'en';
  }
  var isBot = !!navigator.webdriver || /bot|crawl|spider|slurp|lighthouse|pagespeed|headless|facebookexternalhit|preview/i.test(navigator.userAgent);
  window.T = function (k) { var u = D.UI[k]; return u ? u[lang] : k; };
  window.LANG = function () { return lang; };
  function mark(s) { return s.replace(/\[\[(.*?)\]\]/g, '<mark class="sm">$1</mark>'); }
  function setMeta(d) {
    var m = $('meta[name=description]'); if (m) m.content = d;
    var o = $('meta[property="og:description"]'); if (o) o.content = d;
    var t = $('meta[property="og:title"]'); if (t) t.content = doc.title;
  }
  function put(e, t) { if (e.textContent !== t) e.textContent = t; } /* sin repintar lo que ya está bien */
  function applyLang() {
    html.lang = lang;
    $$('[data-i]').forEach(function (e) { put(e, T(e.dataset.i)); });
    $$('[data-ih]').forEach(function (e) { e.innerHTML = mark(T(e.dataset.ih)); });
    $$('[data-i-aria]').forEach(function (e) { e.setAttribute('aria-label', T(e.dataset.iAria)); });
    var P = slug && D.PROJECTS.filter(function (p) { return p.slug === slug; })[0];
    if (P) {
      $$('[data-f]').forEach(function (e) {
        var f = e.dataset.f;
        put(e, f === 'year' ? P.year : f === 'cat' ? P.cat[lang] : f === 'progs' ? P.progs[lang] : f === 'role' ? P.role[lang] : P.desc[lang]);
      });
    }
    /* el título y la descripción ya vienen en el HTML de cada idioma (data.py) */
    window.dispatchEvent(new Event('langchange'));
  }
  function buildLangs() {
    /* son enlaces reales (los sigue Google); aquí solo se actualizan al navegar sin recarga */
    $$('#langs a[data-l]').forEach(function (a) {
      a.setAttribute('href', langUrl(a.dataset.l));
      if (a.dataset.l === lang) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  if ($('#langs')) $('#langs').addEventListener('click', function (e) {
    var a = e.target.closest('a[data-l]'); if (!a) return;
    safeSet('lang', a.dataset.l); if (a.dataset.l === lang) e.preventDefault();
  });
  /* la raíz (/) es siempre español; quien entra por primera vez desde un dispositivo en otro idioma (o ya eligió otro) pasa a su versión */
  var PL = urlLang(location.href);
  if (!PL) {
    var want = safeGet('lang'); if (LANGS.indexOf(want) < 0) want = isBot ? 'es' : devLang();
    if (want !== 'es') { location.replace(langUrl(want)); return; }
  }
  lang = PL || 'es'; buildLangs();

  /* ---------- dock con indicador orgánico ---------- */
  var dock = $('#dock'), ind = $('#ind'), dockIdx = null;
  function animInd(a, b, ms) {
    var w = ind.offsetWidth, A = a * w, B = b * w, dist = Math.abs(b - a);
    ind.style.setProperty('--i', b);
    ind.animate([
      { transform: 'translate3d(' + A + 'px,0,0) scale(1,1)', offset: 0 },
      { transform: 'translate3d(' + (A + (B - A) * .5) + 'px,0,0) scale(' + (1 + .22 * dist) + ',.86)', offset: .45 },
      { transform: 'translate3d(' + (B + (B - A) * .04) + 'px,0,0) scale(.94,1.08)', offset: .78 },
      { transform: 'translate3d(' + B + 'px,0,0) scale(1,1)', offset: 1 }
    ], { duration: ms, easing: 'cubic-bezier(.4,.1,.2,1)' });
  }
  function setDock(idx, animate) {
    if (!dock) return;
    $$('a', dock).forEach(function (a, i) { if (i === idx) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (dockIdx === null) {
      var from = sget('dockIdx'); dock.style.setProperty('--i', idx);
      if (from !== null && +from !== idx && ind.animate) animInd(+from, idx, 520);
    } else if (dockIdx !== idx) { if (animate && ind.animate) animInd(dockIdx, idx, 420); else dock.style.setProperty('--i', idx); }
    dockIdx = idx; sset('dockIdx', idx);
  }
  if (dock) $$('a', dock).forEach(function (a, i) {
    a.addEventListener('click', function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault();
      if (i === dockIdx && page !== 'project') return;
      if (i !== dockIdx && ind.animate) { animInd(dockIdx, i, 360); dockIdx = i; sset('dockIdx', i); setTimeout(function () { nav(a.href); }, 240); }
      else nav(a.href);
    });
  });

  /* ---------- tipografía cinética ---------- */
  var calm = matchMedia('(prefers-reduced-motion:reduce)').matches || !Element.prototype.animate, EASE = 'cubic-bezier(.22,1,.36,1)';
  function letters(el, txt) {
    var f = doc.createDocumentFragment(), out = [];
    Array.from(txt).forEach(function (ch) { var s = doc.createElement('span'); s.className = 'kl'; s.textContent = ch; f.appendChild(s); out.push(s); });
    el.textContent = ''; el.appendChild(f); return out;
  }
  /* palabra de la cabecera: la vieja sube y sale entera mientras la nueva entra desde abajo, recortadas por la misma ventana */
  var HEAD = { land: 'portfolio', home: 'dock_home2', project: 'dock_home2', about: 'dock_about', service: 's_title', contact: 'dock_contact', reviews: 'r_h', legal: 'lg_h' }, headT = 0;
  function setHead(key, now) {
    var c = $('.t-c'); if (!c || (c.dataset.i === key && !now)) return;
    var old = c.dataset.txt || c.textContent, neu = T(key); c.dataset.i = key; c.dataset.txt = neu; clearTimeout(headT);
    if (now || calm || old === neu) { if (c.textContent !== neu) c.textContent = neu; return; }
    c.textContent = ''; c.setAttribute('aria-label', neu);
    [old, neu].forEach(function (t, i) {
      var w = doc.createElement('span'); w.className = 'kw'; w.textContent = t; w.setAttribute('aria-hidden', 'true'); c.appendChild(w);
      w.animate([{ transform: i ? 'translateY(130%)' : 'none' }, { transform: i ? 'none' : 'translateY(-130%)' }], { duration: 680, delay: 90, easing: 'cubic-bezier(.7,0,.12,1)', fill: 'both' });
    });
    headT = setTimeout(function () { c.textContent = neu; c.removeAttribute('aria-label'); }, 800);
  }
  /* titulares: se escriben de gris a negro al entrar en pantalla. Solo opacidad y sin tapar nunca el texto, para no retrasar la carga */
  function kinetic(load) {
    if (calm || !window.IntersectionObserver) return;
    var els = $$(page === 'land' ? '.lt>span' : '.stt,.sv h3,.info .desc,.dweb,.mt,.lab,.bgrid span').filter(function (e) { return e.offsetParent && !(load && e.getBoundingClientRect().top < innerHeight); });
    var write = function (el) {
      var w = doc.createTreeWalker(el, NodeFilter.SHOW_TEXT), ns = [], n, all = [], keep = [];
      while ((n = w.nextNode())) if (n.data.trim()) ns.push(n);
      ns.forEach(function (t) { var s = doc.createElement('span'); t.parentNode.insertBefore(s, t); keep.push([s, t]); t.remove(); all = all.concat(letters(s, t.data)); });
      var step = Math.min(30, 900 / all.length);
      all.forEach(function (l, i) { l.animate([{ opacity: .16 }, { opacity: 1 }], { duration: 420, delay: i * step, easing: 'ease-out', fill: 'backwards' }); });
      setTimeout(function () { keep.forEach(function (k) { if (k[0].parentNode) k[0].replaceWith(k[1]); }); }, 460 + all.length * step);
    };
    var io = new IntersectionObserver(function (en) { en.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); write(e.target); } }); });
    els.forEach(function (e) { io.observe(e); });
    /* las pastillas del pie solo tiritan mientras se ven */
    var fps = $('.fps'), io2 = fps && new IntersectionObserver(function (en) { fps.classList.toggle('on', en[0].isIntersecting); });
    if (io2) io2.observe(fps);
    cleanups.push(function () { io.disconnect(); io2 && io2.disconnect(); });
  }

  /* ---------- el rosa entra en puntitos, de abajo arriba, y se va de arriba abajo ----------
     Un lienzo diminuto (1 píxel = 1 punto) que el navegador amplía sin suavizar: casi no cuesta nada.
     Lo usan las fichas de proyectos y las reseñas. Devuelve una función: 1 lo llena, 0 lo vacía. */
  window.__px = function (a) {
    var CELL = innerWidth < 761 ? 3 : 4, still = matchMedia('(prefers-reduced-motion:reduce)').matches, cv, cx, im, th, w = 0, h = 0, v = 0, to = 0, raf = 0, t0 = 0;
    function draw() { for (var i = 0, d = im.data; i < th.length; i++) d[i * 4 + 3] = th[i] <= v && v > 0 ? 255 : 0; cx.putImageData(im, 0, 0); }
    function fit() {
      var W = Math.ceil(a.offsetWidth / CELL), H = Math.ceil(a.offsetHeight / CELL); if (!W || !H) return false; if (cv && W === w && H === h) return true;
      w = W; h = H; if (!cv) { cv = doc.createElement('canvas'); cv.className = 'fp-x'; cv.setAttribute('aria-hidden', 'true'); a.insertBefore(cv, a.firstChild); cx = cv.getContext('2d'); }
      cv.width = w; cv.height = h; cv.style.width = w * CELL + 'px'; cv.style.height = h * CELL + 'px'; im = cx.createImageData(w, h); th = new Float32Array(w * h);
      for (var i = 0; i < th.length; i++) { th[i] = (1 - Math.floor(i / w) / h) * .55 + Math.pow(Math.random(), 1.5) * .45; im.data[i * 4] = 255; im.data[i * 4 + 1] = 113; im.data[i * 4 + 2] = 210; }
      draw(); return true;
    }
    function step(now) {
      var dt = Math.min(.05, (now - t0) / 1000); t0 = now; v = to > v ? Math.min(to, v + dt / .46) : Math.max(to, v - dt / .4);
      draw(); raf = v === to ? 0 : requestAnimationFrame(step);
    }
    var ro = window.ResizeObserver && new ResizeObserver(function () { if (v) fit(); }); if (ro) ro.observe(a);
    __cleanup(function () { cancelAnimationFrame(raf); if (ro) ro.disconnect(); });
    return function (n) { n = n ? 1 : 0; if (n === to && cv) return; to = n; if (!n && !cv) return; if (!fit()) return; if (still) { v = to; draw(); } else if (!raf && v !== to) { t0 = performance.now(); raf = requestAnimationFrame(step); } };
  };
  /* el mismo efecto al pasar por encima, tocar o llegar con el teclado */
  window.__pxHover = function (a) {
    var go = __px(a), tp = 0;
    a.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') go(1); else tp = setTimeout(function () { go(1); }, 70); });
    ['pointerleave', 'pointercancel'].forEach(function (ev) { a.addEventListener(ev, function () { clearTimeout(tp); if (!a.classList.contains('go')) go(0); }); });
    a.addEventListener('focus', function () { if (a.matches(':focus-visible')) go(1); }); a.addEventListener('blur', function () { go(0); });
    __cleanup(function () { clearTimeout(tp); });
  };

  /* ---------- por página: footer, dock sobre el footer, banda de cabecera ---------- */
  function initChrome() {
    var foot = $('#foot'), tbg = $('#topbg');
    html.style.setProperty('--ckdy', '0px'); if (dock) { dock.style.setProperty('--dy', '0px'); dock.classList.remove('duck'); }
    if (tbg) tbg.style.opacity = ''; html.style.overscrollBehaviorY = '';
    if (tbg) tbg.classList.remove('blk');
    if (!foot) return;
    var ticking = false, gap = 14, info = $('#info'), serv = page === 'about' && $('#servicios');
    /* en las fichas, la banda negra de la cabecera queda fija hasta que llega el pie; ahí se quita, para no cortar el nombre */
    var filesUp = function () { var up = !!info && info.getBoundingClientRect().bottom <= 1; tbg.classList.toggle('blk', up); return up; };
    var upd = function () {
      ticking = false;
      var ft = foot.getBoundingClientRect().top, bottomRest = innerHeight - (parseFloat(getComputedStyle(dock).bottom) || 18);
      if (serv) setHead(serv.getBoundingClientRect().top < innerHeight * .62 ? 's_title' : 'dock_about');
      var dy = Math.min(0, ft - bottomRest - gap), dt = bottomRest + dy - dock.offsetHeight; dock.style.setProperty('--dy', dy + 'px'); html.style.setProperty('--ckdy', dy + 'px');
      /* la barra se aparta mientras un botón grande o el título del formulario de reseñas pasan por su sitio, para que se lea */
      dock.classList.toggle('duck', !dock.querySelector(':focus-visible') && $$('.rvc,.rfb,.rf>.rvt').some(function (b) { var r = b.getBoundingClientRect(); return r.height && r.bottom > dt - 4 && r.top < bottomRest + dy; }));
      if (tbg) tbg.style.opacity = (page === 'about' || page === 'service' || page === 'reviews' || page === 'legal' ? ft > 70 : page === 'project' ? (filesUp() || scrollY > innerHeight * .45) && ft > 70 : false) ? 1 : 0;
      /* el pie es el final: sin rebote ni arrastre hacia abajo. Arriba se deja, que es el gesto de recargar en el móvil */
      html.style.overscrollBehaviorY = ft < innerHeight ? 'none' : '';
    };
    var req = function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } };
    __on(window, 'scroll', req, { passive: true }); __on(window, 'resize', req); req();
    var fb = $('#fbig');
    var fit = function () {
      var hd = fb.parentNode; hd.style.fontSize = '100px'; fb.style.display = 'inline-block';
      var avail = foot.clientWidth - (parseFloat(getComputedStyle(foot).paddingLeft) * 2);
      var F = 100 * avail / fb.offsetWidth * 1.018; hd.style.fontSize = F + 'px'; fb.style.display = '';
      /* en pantallas bajas el nombre se encoge lo justo para no tocar la cabecera (el punto de la i sobresale .052em) */
      for (var k = 0, G = F, over; k < 4 && innerWidth > 760; k++) {
        over = $('.t-l').getBoundingClientRect().bottom + 18 - (fb.getBoundingClientRect().top - foot.getBoundingClientRect().top - G * .052);
        if (over < 1) break; G = Math.max(F * .3, G - over / 1.072); hd.style.fontSize = G + 'px';
      }
    };
    (doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve()).then(fit); __on(window, 'resize', fit);
  }

  /* ---------- cursor: flecha negra + etiqueta que la sigue ---------- */
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    var c = doc.createElement('div'); c.className = 'cur'; c.setAttribute('aria-hidden', 'true');
    c.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26"><path d="M3 2.5v17l4.6-4.3 3.2 7.2 2.8-1.2-3.1-7h6.3z"/></svg><span class="cl"></span>';
    body.appendChild(c); html.classList.add('has-cur');
    var arrow = c.firstChild, lab = c.lastChild, mx = -99, my = -99, lx = -99, ly = -99, shown = false, running = false, cur = 'you';
    var setLab = function () { if (cur.indexOf('txt:') === 0) { lab.textContent = cur.slice(4); return; } lab.textContent = T(cur === 'click' ? 'click' : cur === 'me' ? 'me' : cur === 'land' ? 'dock_home' : cur === 'proj' ? 'dock_home2' : cur === 'about' ? 'dock_about' : cur === 'contact' ? 'dock_contact' : 'you'); };
    window.addEventListener('langchange', setLab); setLab();
    var loop = function () {
      lx += (mx - lx) * .2; ly += (my - ly) * .2;
      lab.style.transform = 'translate3d(' + (lx + 16) + 'px,' + (ly + 30) + 'px,0)';
      if (Math.abs(mx - lx) + Math.abs(my - ly) > .1) requestAnimationFrame(loop); else running = false;
    };
    addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      arrow.style.transform = 'translate3d(' + (mx - 3) + 'px,' + (my - 2.5) + 'px,0)';
      if (!shown) { shown = true; lx = mx; ly = my; c.classList.add('on'); }
      if (!running) { running = true; requestAnimationFrame(loop); }
    }, { passive: true });
    doc.addEventListener('mouseover', function (e) {
      var t = e.target, ifr = t.closest && t.closest('iframe');
      html.classList.toggle('native', !!ifr); c.classList.toggle('on', shown && !ifr);
      var k = t.closest && t.closest('[data-cur]'), n = 'you';
      if (k && k.dataset.curText) n = 'txt:' + k.dataset.curText;
      else if (k) { var v = k.dataset.cur; n = v === 'me' || v === 'land' || v === 'proj' || v === 'about' || v === 'contact' ? v : 'click'; }
      if (n !== cur) { cur = n; setLab(); }
    });
    doc.addEventListener('mouseleave', function () { c.classList.remove('on'); });
    doc.addEventListener('mouseenter', function () { if (shown) c.classList.add('on'); });
  }

  /* ---------- navegación sin recarga ---------- */
  var navBusy = false;
  history.scrollRestoration = 'manual';
  function internal(a) {
    if (!a || !a.href || a.target || a.hasAttribute('download')) return false;
    var u = new URL(a.href, location.href);
    if (u.origin !== location.origin) return false;
    if (u.pathname === location.pathname && u.hash) return false;
    return /\.html$|\/$/.test(u.pathname);
  }
  /* la dirección va del revés en el HTML para que no la recojan los robots de correo basura */
  function mailOf(a) { return a.dataset.mail.split('').reverse().join(''); }
  function mails() {
    $$('a[data-mail]').forEach(function (a) {
      var m = mailOf(a); a.href = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + m; a.target = '_blank'; a.rel = 'noopener'; if (a.hasAttribute('data-mt')) a.textContent = m;
    });
  }
  /* correo: en ordenador abre Gmail con la dirección puesta; en móvil, la app de correo del teléfono */
  doc.addEventListener('click', function (e) {
    var m = e.target.closest && e.target.closest('a[data-mail]');
    if (!m || !matchMedia('(pointer: coarse)').matches) return;
    e.preventDefault(); location.href = 'mailto:' + mailOf(m);
  });
  doc.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    var a = e.target.closest && e.target.closest('a');
    if (!internal(a) || (dock && dock.contains(a))) return;
    e.preventDefault(); nav(a.href, false, a);
  });
  /* se adelanta la descarga del proyecto en cuanto se apunta a él */
  ['pointerover', 'touchstart'].forEach(function (ev) {
    doc.addEventListener(ev, function (e) { var a = e.target.closest && e.target.closest('a.card,a.fi'); if (a && !(navigator.connection && navigator.connection.saveData)) page$(a.href); }, { passive: true });
  });
  /* ancla (p. ej. sobre-mi.html#servicios): baja a la sección cuando la página nueva ya está montada */
  function toHash(url) {
    var h = new URL(url, location.href).hash; if (!h || h.length < 2) return;
    var go = function () { var el = doc.getElementById(decodeURIComponent(h.slice(1))); if (el) el.scrollIntoView({ block: 'start' }); };
    requestAnimationFrame(function () { go(); (doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve()).then(go); setTimeout(go, 350); });
  }
  var pages = {};
  function page$(url) {
    var k = url.split('#')[0], c = pages[k]; if (c && performance.now() - c.t < 6e4) return c.p;
    var p = fetch(k, { credentials: 'same-origin' }).then(function (r) { if (!r.ok && r.status !== 404) throw 0; return r.text(); }).then(function (txt) {
      var d = new DOMParser().parseFromString(txt, 'text/html'), im = d.querySelector('#track img,.card img'), rl = d.querySelector('.reel');
      if (im) { d._im = new Image(); d._im.src = rl ? rl.dataset.src + '1.webp' : coverOf(im); }
      return d;
    });
    p.catch(function () { delete pages[k]; }); pages[k] = { p: p, t: performance.now() }; return p;
  }
  function coverOf(im) { var s = $$('source', im.parentNode).filter(function (s) { return matchMedia(s.media).matches; })[0]; return s ? s.getAttribute('srcset') : im.getAttribute('src'); }
  function wait(p, ms) { return Promise.race([Promise.resolve(p).catch(function () {}), new Promise(function (r) { setTimeout(r, ms); })]); }
  /* qué transición toca: la miniatura o la ficha crece hasta ser el proyecto; portada y proyectos, en vertical;
     las secciones del dock pasan como paneles, según su orden */
  var ORDER = { land: 0, home: 1, project: 1, about: 2, service: 2, reviews: 2, nf: 0, contact: 3 };
  function kindOf(to, a) {
    if (to === 'project' && a && a.matches('.card,.fi')) return 'open';
    if (to === 'home' && page === 'project') return scrollY < innerHeight * .5 ? 'close' : 'fade';
    if (page === 'land' && to === 'home') return 'up';
    if (page === 'home' && to === 'land') return 'down';
    var d = ORDER[to] - ORDER[page]; return d > 0 ? 'next' : d < 0 ? 'prev' : 'fade';
  }
  function nav(url, noPush, from) {
    if (navBusy) return; navBusy = true;
    if (from && from.matches('.card,.fi')) from.classList.add('go');
    page$(url).then(function (nd) { return wait(nd._im && nd._im.decode && nd._im.decode(), 700).then(function () { return nd; }); }).then(function (nd) {
      if (!nd.body || !nd.body.dataset.page) throw 0;
      /* si la web se ha actualizado mientras estaba abierta, carga la página entera para no mezclar versiones */
      var sig = function (d) { return ['style[data-v]', 'script[src*="/app.js"]', 'script[src*="/data.js"]', 'script[src*="/sound.js"]'].map(function (q) { var e = d.querySelector(q); return e && (e.dataset.v || e.getAttribute('src')); }).join(); };
      if (sig(nd) !== sig(doc)) { if (noPush) location.reload(); else location.href = url; return; }
      nd = nd.cloneNode(true);
      var kind = kindOf(nd.body.dataset.page, from), was = slug, moving = false;
      window.__enter = { kind: kind, slug: was };
      var swap = function () {
        runCleanups(); html.dataset.nav = 1;
        if (!noPush) history.pushState(null, '', url);
        lang = urlLang(url) || 'es'; buildLangs();
        $$('main,aside.side,footer.foot,.pop,script[data-pg]').forEach(function (n) { n.remove(); });
        var after = dock || $('#langs'), frag = [];
        [].slice.call(nd.body.children).forEach(function (n) {
          if (n.matches('main,aside.side,footer.foot')) frag.push(n);
        });
        frag.forEach(function (n) { body.insertBefore(doc.importNode(n, true), $('.cur') || null); });
        /* atributos del body y enlaces relativos del shell (cambia la profundidad de carpeta) */
        body.dataset.page = nd.body.dataset.page; body.dataset.root = nd.body.dataset.root || '';
        if (nd.body.dataset.slug) body.dataset.slug = nd.body.dataset.slug; else delete body.dataset.slug;
        var ha = $('.t-l'), nha = nd.querySelector('.t-l'); if (ha && nha) ha.setAttribute('href', nha.getAttribute('href'));
        $$('a', dock).forEach(function (a, i) { a.setAttribute('href', nd.querySelectorAll('#dock a')[i].getAttribute('href')); });
        ['link[rel=canonical]', 'meta[property="og:url"]', 'meta[property="og:image"]'].forEach(function (s) { var o = $(s), n = nd.querySelector(s); if (o && n) o.setAttribute(o.tagName === 'LINK' ? 'href' : 'content', n.getAttribute(o.tagName === 'LINK' ? 'href' : 'content')); });
        doc.title = nd.title; var d0 = nd.querySelector('meta[name=description]'); if (d0) setMeta(d0.content);
        scrollTo(0, 0); initPage(nd); toHash(url);
        var base = new URL(url, location.href), ready = [];
        [].slice.call(nd.querySelectorAll('script[data-pg]')).forEach(function (s) {
          var n = doc.createElement('script'); n.async = false; n.dataset.pg = s.dataset.pg; n.src = new URL(s.getAttribute('src'), base).href;
          ready.push(new Promise(function (r) { n.onload = n.onerror = r; })); body.appendChild(n);
        });
        navBusy = false;
        /* la foto de la página nueva se toma con sus scripts ya en marcha */
        return moving ? wait(Promise.all(ready), 600).then(function () { name(kind === 'open' ? $('#car') : kind === 'close' ? $('.card[data-s="' + was + '"]') : null); }) : null;
      };
      var named = null, name = function (e) { if (named) named.style.viewTransitionName = ''; named = e; if (e) e.style.viewTransitionName = 'pj'; };
      if (doc.startViewTransition && !calm) {
        moving = true; html.dataset.vt = kind; html.dataset.from = from && from.matches('.fi') ? 'file' : '';
        name(kind === 'open' ? from : kind === 'close' ? $('#car') : null);
        var vt = doc.startViewTransition(swap), end = function () { if (nav.vt === vt) { delete html.dataset.vt; delete html.dataset.from; } name(null); };
        nav.vt = vt; vt.ready.catch(function () {}); vt.finished.then(end, end);
      } else swap();
    }).catch(function () { location.href = url; });
  }
  addEventListener('popstate', function () { navBusy = false; nav(location.href, true); });

  /* cargada la página, las de servicio se maquetan enteras: la altura ya no cambia al bajar */
  var full = function () { setTimeout(function () { html.classList.add('ld'); }, 60); }; if (doc.readyState === 'complete') full(); else addEventListener('load', full);
  var first = true;
  function later() { var me = cleanups; setTimeout(function () { if (cleanups === me) kinetic(true); }, 250); }
  function initPage() {
    page = body.dataset.page; slug = body.dataset.slug;
    var di = page === 'about' || page === 'service' || page === 'reviews' ? 2 : page === 'contact' || page === 'legal' ? 3 : (page === 'home' || page === 'project') ? 1 : 0; setDock(di, true);
    applyLang(); mails(); setHead(HEAD[page] || 'portfolio', first); initChrome();
    /* en la primera carga lo cinético espera a que la página haya terminado, y no toca lo que ya se está leyendo */
    if (!first) kinetic(); else if (doc.readyState === 'complete') later(); else addEventListener('load', later, { once: true });
    first = false;
  }
  doc.addEventListener('mouseover', function () {}, { passive: true });
  window.__nav = function (u) { nav(new URL(u, location.href).href); };
  initPage(); toHash(location.href);
  /* analítica de Cloudflare: sin cookies, solo en la web publicada y cuando ya ha cargado todo */
  if (D.CF && !isBot && /(^|\.)mrizquierdo\.com$/.test(location.hostname)) addEventListener('load', function () {
    var s = doc.createElement('script'); s.type = 'module'; s.src = 'https://static.cloudflareinsights.com/beacon.min.js'; s.dataset.cfBeacon = JSON.stringify({ token: D.CF }); body.appendChild(s);
  });
  /* Clarity (mapas de calor) y Google Analytics: solo tras un «sí». El aviso es una línea que espera la respuesta; ignorarlo cuenta como no.
     Respuesta en localStorage.ck: '1|fecha' (vale un año) o '0|fecha' (seis meses) */
  (function () {
    if (!(D.CL || D.GA) || isBot) return;
    var real = /(^|\.)mrizquierdo\.com$/.test(location.hostname), ck = null, on = false;
    function saved() { var v = (safeGet('ck') || '').split('|'), d = (Date.now() - v[1]) / 864e5; return v[1] && d < (v[0] === '1' ? 365 : 182) ? v[0] : null; }
    function add(u) { var s = doc.createElement('script'); s.async = true; s.src = u; doc.head.appendChild(s); }
    function clarity() {
      if (on || !real) return; on = true;
      if (D.GA) {
        window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
        window.gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
        window.gtag('js', new Date()); window.gtag('config', D.GA, { cookie_expires: 31536000, allow_google_signals: false });
        add('https://www.googletagmanager.com/gtag/js?id=' + D.GA);
        /* quién escribe o llama: es lo que de verdad importa de la web */
        doc.addEventListener('click', function (e) { var l = e.target.closest && e.target.closest('a[href]'), h = l ? l.getAttribute('href') : '', m = /^tel:/.test(h) ? 'telefono' : /^mailto:/.test(h) ? 'correo' : /wa\.me\//.test(h) ? 'whatsapp' : ''; if (m) window.gtag('event', 'contacto', { metodo: m }); });
      }
      if (!D.CL) return;
      window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
      window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
      add('https://www.clarity.ms/tag/' + D.CL);
    }
    function hide() { if (!ck) return; var n = ck; ck = null; n.classList.remove('in'); setTimeout(function () { n.remove(); }, 400); }
    function wipe() { ['_clck', '_clsk', '_ga', '_ga_' + String(D.GA).slice(2)].forEach(function (k) { if (doc.cookie.indexOf(k + '=') < 0) return; doc.cookie = k + '=;path=/;max-age=0'; doc.cookie = k + '=;path=/;domain=.mrizquierdo.com;max-age=0'; }); }
    function answer(v) {
      safeSet('ck', v + '|' + Date.now()); hide(); if (v === '1') { clarity(); return; }
      if (on) { try { if (D.CL) window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' }); } catch (e) {}
        window['ga-disable-' + D.GA] = true; wipe(); location.reload(); }
    }
    function b(k, fn) { var x = doc.createElement('button'); x.type = 'button'; x.textContent = T(k); x.onclick = fn; return x; }
    function show(open) {
      if (ck) return; var q = doc.createElement('span'), p = doc.createElement('div'), r = doc.createElement('div'), i;
      ck = doc.createElement('section'); ck.className = 'ck'; ck.setAttribute('aria-label', 'Cookies');
      q.textContent = T('ck_q'); r.className = 'ckr'; p.className = 'cki'; p.id = 'cki'; p.hidden = !open; p.textContent = T('ck_t') + ' ';
      [[(lang === 'es' ? '/' : '/' + lang + '/') + 'cookies.html', 'lg_cookies'], D.CL && ['https://privacy.microsoft.com/privacystatement', 'ck_m'], D.GA && ['https://policies.google.com/privacy', 'ck_g']].forEach(function (x) {
        if (!x) return; var a = doc.createElement('a'); a.href = x[0]; if (x[0].charAt(0) !== '/') { a.target = '_blank'; a.rel = 'noopener'; } a.textContent = T(x[1]); p.appendChild(a); p.appendChild(doc.createTextNode(' '));
      });
      i = b('ck_i', function () { p.hidden = !p.hidden; i.setAttribute('aria-expanded', !p.hidden); }); i.className = 'ckm'; i.setAttribute('aria-controls', 'cki'); i.setAttribute('aria-expanded', !!open);
      [q, b('ck_y', function () { answer('1'); }), b('ck_n', function () { answer('0'); }), i].forEach(function (n) { r.appendChild(n); });
      ck.appendChild(p); ck.appendChild(r); (dock || body.lastChild).insertAdjacentElement('afterend', ck);
      var n = ck; requestAnimationFrame(function () { requestAnimationFrame(function () { n.classList.add('in'); }); });
      if (open) n.querySelector('.ckr button').focus({ preventScroll: true });
    }
    doc.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-ck]')) show(true); });
    window.addEventListener('langchange', function () { if (ck) { var o = !$('.cki', ck).hidden; ck.remove(); ck = null; show(o); } });
    var v = saved(); if (v !== '1') wipe();   /* por si Google o Microsoft las reescriben al salir de la página */
    if (v === '1') { if (doc.readyState === 'complete') clarity(); else addEventListener('load', clarity); }
    /* se pregunta en cada página hasta que se conteste, con la página ya asentada; si el navegador pide privacidad (GPC), no se pregunta */
    if (v || navigator.globalPrivacyControl) return;
    var ask = function () { setTimeout(show, html.classList.contains('intro') ? 7000 : 1200); };
    if (doc.readyState === 'complete') ask(); else addEventListener('load', ask);
  })();
  /* en la portada, con todo ya cargado, se adelantan las primeras miniaturas de proyectos */
  if (page === 'land' && !isBot && !(navigator.connection && navigator.connection.saveData)) addEventListener('load', function () {
    setTimeout(function () { page$(new URL('portfolio.html', location.href).href).then(function (d) { $$('.card img', d).slice(1, 4).forEach(function (im) { new Image().src = coverOf(im); }); }).catch(function () {}); }, html.classList.contains('intro') ? 5500 : 1200);
  });
})();
