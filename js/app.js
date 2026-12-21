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
  /* web en vivo: si no responde en 3 s (caída, o dirección bloqueada por la operadora) se usa la copia de esta misma web */
  window.__live = function (url) {
    var copia = { 'https://vozcaballa.com/': '/voz-caballa/' }[url], ac = new AbortController(), t = setTimeout(function () { ac.abort(); }, 3000);
    return fetch(url, { mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer', signal: ac.signal }).then(function () { clearTimeout(t); return url; }, function (e) { clearTimeout(t); if (copia) return copia; throw e; });
  };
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
  function applyLang() {
    html.lang = lang;
    $$('[data-i]').forEach(function (e) { e.textContent = T(e.dataset.i); });
    $$('[data-ih]').forEach(function (e) { e.innerHTML = mark(T(e.dataset.ih)); });
    $$('[data-i-aria]').forEach(function (e) { e.setAttribute('aria-label', T(e.dataset.iAria)); });
    var P = slug && D.PROJECTS.filter(function (p) { return p.slug === slug; })[0];
    if (P) {
      $$('[data-f]').forEach(function (e) {
        var f = e.dataset.f;
        e.textContent = f === 'year' ? P.year : f === 'cat' ? P.cat[lang] : f === 'progs' ? P.progs[lang] : f === 'role' ? P.role[lang] : P.desc[lang];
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

  /* ---------- por página: footer, dock sobre el footer, banda de cabecera ---------- */
  function initChrome() {
    var foot = $('#foot'), tbg = $('#topbg');
    if (dock) dock.style.setProperty('--dy', '0px');
    if (tbg) tbg.style.opacity = '';
    if (!foot) return;
    var ticking = false, gap = 14;
    var upd = function () {
      ticking = false;
      var ft = foot.getBoundingClientRect().top, bottomRest = innerHeight - (parseFloat(getComputedStyle(dock).bottom) || 18);
      dock.style.setProperty('--dy', Math.min(0, ft - bottomRest - gap) + 'px');
      if (tbg) tbg.style.opacity = (page === 'about' || page === 'service' ? ft > 70 : page === 'project' ? (scrollY > innerHeight * .45 && ft > 70) : false) ? 1 : 0;
    };
    var req = function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } };
    __on(window, 'scroll', req, { passive: true }); __on(window, 'resize', req); req();
    var fb = $('#fbig');
    var fit = function () {
      var hd = fb.parentNode; hd.style.fontSize = '100px'; fb.style.display = 'inline-block';
      var avail = foot.clientWidth - (parseFloat(getComputedStyle(foot).paddingLeft) * 2);
      hd.style.fontSize = (100 * avail / fb.offsetWidth * 1.018) + 'px'; fb.style.display = '';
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
  /* correo: en ordenador abre Gmail con la dirección puesta; en móvil, la app de correo del teléfono */
  doc.addEventListener('click', function (e) {
    var m = e.target.closest && e.target.closest('a[data-mail]');
    if (!m || !matchMedia('(pointer: coarse)').matches) return;
    e.preventDefault(); location.href = 'mailto:' + m.getAttribute('data-mail');
  });
  doc.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    var a = e.target.closest && e.target.closest('a');
    if (!internal(a) || (dock && dock.contains(a))) return;
    e.preventDefault(); nav(a.href);
  });
  /* ancla (p. ej. sobre-mi.html#servicios): baja a la sección cuando la página nueva ya está montada */
  /* la cabecera dice "Servicios" al llegar a esa sección y vuelve a "Portfolio" en cuanto se hace scroll */
  function headLabel(key) {
    var c = $('.t-c'); if (!c) return;
    var set = function (k) { c.dataset.i = k; c.textContent = T(k); };
    set(key);
    var armed = false, y0 = 0, done = false;
    var back = function () { if (done) return; done = true; set('portfolio'); off(); };
    var evs = ['wheel', 'touchmove', 'keydown'];
    var onS = function () { if (armed && Math.abs(scrollY - y0) > 4) back(); };
    var off = function () { evs.forEach(function (e) { removeEventListener(e, back); }); removeEventListener('scroll', onS); clearTimeout(t); };
    evs.forEach(function (e) { addEventListener(e, back, { passive: true }); });
    addEventListener('scroll', onS, { passive: true });
    var t = setTimeout(function () { armed = true; y0 = scrollY; }, 900);
    cleanups.push(function () { if (!done) { done = true; set('portfolio'); off(); } });
  }
  function toHash(url) {
    var h = new URL(url, location.href).hash; if (!h || h.length < 2) return;
    var el0 = doc.getElementById(decodeURIComponent(h.slice(1))); if (el0 && el0.dataset.hl) headLabel(el0.dataset.hl);
    var go = function () { var el = doc.getElementById(decodeURIComponent(h.slice(1))); if (el) el.scrollIntoView({ block: 'start' }); };
    requestAnimationFrame(function () { go(); (doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve()).then(go); setTimeout(go, 350); });
  }
  function nav(url, noPush) {
    if (navBusy) return; navBusy = true;
    fetch(url, { credentials: 'same-origin' }).then(function (r) { if (!r.ok && r.status !== 404) throw 0; return r.text(); }).then(function (txt) {
      var nd = new DOMParser().parseFromString(txt, 'text/html');
      if (!nd.body || !nd.body.dataset.page) throw 0;
      /* si la web se ha actualizado mientras estaba abierta, carga la página entera para no mezclar versiones */
      var sig = function (d) { return ['link[rel=stylesheet]', 'script[src*="/app.js"]', 'script[src*="/data.js"]', 'script[src*="/sound.js"]'].map(function (q) { var e = d.querySelector(q); return e && (e.getAttribute('href') || e.getAttribute('src')); }).join(); };
      if (sig(nd) !== sig(doc)) { if (noPush) location.reload(); else location.href = url; return; }
      var swap = function () {
        runCleanups();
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
        var base = new URL(url, location.href);
        [].slice.call(nd.querySelectorAll('script[data-pg]')).forEach(function (s) {
          var n = doc.createElement('script'); n.async = false; n.dataset.pg = s.dataset.pg; n.src = new URL(s.getAttribute('src'), base).href; body.appendChild(n);
        });
        navBusy = false;
      };
      if (doc.startViewTransition && !matchMedia('(prefers-reduced-motion:reduce)').matches) doc.startViewTransition(swap); else swap();
    }).catch(function () { location.href = url; });
  }
  addEventListener('popstate', function () { navBusy = false; nav(location.href, true); });

  function initPage() {
    page = body.dataset.page; slug = body.dataset.slug;
    var di = page === 'about' || page === 'service' ? 2 : page === 'contact' ? 3 : (page === 'home' || page === 'project') ? 1 : 0; setDock(di, true);
    initChrome(); applyLang();
  }
  doc.addEventListener('mouseover', function () {}, { passive: true });
  window.__nav = function (u) { nav(new URL(u, location.href).href); };
  initPage(); toHash(location.href);
})();
