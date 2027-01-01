/* Reseñas: las trae del servidor, las pinta y envía las nuevas. Todo el texto de clientes entra como texto, nunca como HTML */
(function () {
  'use strict';
  var doc = document, R = (window.D && D.RV) || {}, sec = doc.getElementById('resenas'), form = doc.getElementById('escribir'); if (!sec || !R.api) return;
  var ul = doc.getElementById('rvl'), num = doc.getElementById('rvn'), msg = doc.getElementById('rve'), top = doc.getElementById('rvs'), max = +sec.dataset.max || 0, dead = false, data = null, place = '';
  __cleanup(function () { dead = true; });
  function moved() { window.dispatchEvent(new Event('scroll')); }   /* la página ha crecido: el menú se recoloca */
  function el(t, c, x) { var e = doc.createElement(t); if (c) e.className = c; if (x) e.textContent = x; return e; }
  function web(u) { return /^https:\/\//.test(u || '') ? u : ''; }
  function nota(n) { return n.toLocaleString(LANG(), { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
  /* fila de estrellas. La media se ve en negro; lo que se señala o se elige, en rosa y por puntitos (__px, en app.js) */
  function stars(box, get, pick) {
    var p = [].filter.call(box.children, function (e) { return e.querySelector('svg'); }), px = p.map(function (e) {
      var s = e.querySelector('svg'), c = s.firstElementChild.cloneNode(), i = el('i', 'rvx'); c.setAttribute('class', 'f'); s.appendChild(c); i.setAttribute('aria-hidden', 'true'); e.insertBefore(i, s); return __px(i);
    }), tp = 0;
    function paint(v, hot) { p.forEach(function (e, i) { e.style.setProperty('--f', hot ? 0 : Math.max(0, Math.min(1, v - i))); px[i](hot && v > i); }); }
    p.forEach(function (e, i) {
      e.addEventListener('pointerenter', function (ev) { clearTimeout(tp); if (ev.pointerType === 'mouse') paint(i + 1, true); else if (!pick) tp = setTimeout(function () { paint(i + 1, true); }, 70); });
      e.addEventListener('focusin', function () { if (e.matches('a:focus-visible')) paint(i + 1, true); });
    });
    var back = function () { clearTimeout(tp); paint(get(), !!pick); }; ['pointerleave', 'pointercancel', 'focusout'].forEach(function (ev) { box.addEventListener(ev, back); }); __cleanup(function () { clearTimeout(tp); });
    back(); return back;
  }
  sec.classList.add('px'); if (form) form.classList.add('px'); [].forEach.call(doc.querySelectorAll('.rvc,.rfb'), __pxHover);
  var repaint = stars(top, function () { return data && data.total ? data.media : 0; });
  function item(r, g) {
    var li = el('li', 'rvi'), who = el('p', 'rvw'), st = el('span', 'rvk', '★★★★★'.slice(0, r.estrellas)); st.setAttribute('role', 'img'); st.setAttribute('aria-label', r.estrellas + ' ' + T(r.estrellas > 1 ? 'r_stars' : 'r_star'));
    if (r.estrellas < 5) st.appendChild(el('i', '', '★★★★★'.slice(r.estrellas)));
    var q = el('blockquote', 'rvq' + (r.texto.length > 180 ? ' l' : ''), r.texto); if (r.idioma) q.lang = r.idioma;
    var au = g && web(r.autor) ? el('a', '', r.nombre) : el('span', '', r.nombre); if (au.href !== undefined) { au.href = r.autor; au.target = '_blank'; au.rel = 'noopener nofollow'; }
    who.appendChild(au); if (r.proyecto) who.appendChild(el('span', '', ', ' + r.proyecto));
    who.appendChild(el('small', '', g ? 'Google · ' + r.hace : new Date(r.creada * 1000).toLocaleDateString(LANG() === 'zh' ? 'zh-CN' : LANG(), { month: 'long', year: 'numeric' })));
    if (g && web(r.url)) { var v = el('a', 'rvg', T('r_gsee')); v.href = r.url; v.target = '_blank'; v.rel = 'noopener nofollow'; who.appendChild(v); }
    li.appendChild(st); li.appendChild(q); li.appendChild(who); return li;
  }
  function draw() {
    num.textContent = data.total ? nota(data.media) + ' / ' + data.total + ' ' + T(data.total > 1 ? 'r_many' : 'r_one') : '';
    msg.textContent = data.total ? '' : T('r_none'); ul.textContent = '';
    (max ? data.resenas.slice(0, max) : data.resenas).forEach(function (r) { ul.appendChild(item(r)); });
    repaint(); moved();
  }
  function get(u) { return fetch(R.api + u, { credentials: 'omit' }).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
  function load() {
    get('/resenas').then(function (d) {
      if (dead) return; data = d; place = d.google; draw();
      if (max && d.total > max) { var a = el('a', 'rva', T('r_all') + ' (' + d.total + ')'); a.href = doc.querySelector('.rvc').href.split('#')[0]; a.dataset.cur = 'click'; ul.after(a); }
      /* las de Google van aparte y sin mezclar, como piden sus normas */
      if (place && !max) return get('/google?l=' + LANG()).then(function (g) {
        if (dead || !g.resenas.length) return; var h = el('p', 'rvgh', 'Google Maps: ' + nota(g.media) + ' / ' + g.total + ' ' + T(g.total > 1 ? 'r_many' : 'r_one')), l = el('ul', 'rvl');
        g.resenas.forEach(function (r) { l.appendChild(item(r, true)); }); ul.after(h, l); moved();
      }).catch(function () {});
    }).catch(function () { if (!dead && !data) { msg.textContent = T('r_off'); moved(); } });
  }
  if (max && window.IntersectionObserver) { var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); load(); } }, { rootMargin: '900px' }); io.observe(sec); __cleanup(function () { io.disconnect(); }); } else load();

  /* ---- escribir ---- */
  if (!form) return;
  var F = form.elements, err = doc.getElementById('rfe'), lab = doc.getElementById('rfb'), busy = false, wid = null, tk = '', wait = [];
  function val() { var c = form.querySelector('[name=e]:checked'); return c ? +c.value : 0; }
  var q = +new URLSearchParams(location.search).get('e'); if (q >= 1 && q <= 5) form.querySelector('[name=e][value="' + Math.round(q) + '"]').checked = true;
  var rp = stars(form.querySelector('.rfs'), val, true); form.addEventListener('change', rp);
  [].forEach.call(form.querySelectorAll('.rfl'), function (l) { var go = __px(l); l.addEventListener('focusin', function () { go(1); }); l.addEventListener('focusout', function () { go(0); }); });
  var ta = F.texto; function grow() { ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 2 + 'px'; } ta.addEventListener('input', grow);
  /* el antispam se descarga solo cuando alguien va a escribir de verdad */
  function guard() {
    if (guard.on) return; guard.on = true;
    var go = function () {
      if (dead || !window.turnstile) return;
      wid = turnstile.render('#rft', { sitekey: R.key, appearance: 'interaction-only', language: LANG() === 'zh' ? 'zh-cn' : LANG(), theme: 'light',
        callback: function (t) { tk = t; wait.splice(0).forEach(function (f) { f(t); }); }, 'expired-callback': function () { tk = ''; }, 'error-callback': function () { tk = ''; wait.splice(0).forEach(function (f) { f(''); }); return true; } });
    };
    if (window.turnstile) return go();
    var s = doc.createElement('script'); s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'; s.async = true; s.onload = go; s.onerror = function () { guard.on = false; wait.splice(0).forEach(function (f) { f(''); }); }; doc.head.appendChild(s);
  }
  form.addEventListener('focusin', guard); form.addEventListener('pointerdown', guard);
  __cleanup(function () { if (wid !== null && window.turnstile) turnstile.remove(wid); });
  function token() { guard(); return tk ? Promise.resolve(tk) : new Promise(function (r) { wait.push(r); setTimeout(function () { r(''); }, 25000); }); }
  function fail(k, f) { err.textContent = T('e_' + k) === 'e_' + k ? T('e_x') : T('e_' + k); if (f) { f.setAttribute('aria-invalid', 'true'); f.setAttribute('aria-describedby', 'rfe'); f.focus(); } }
  form.addEventListener('input', function (e) { var x = form.querySelector('[aria-invalid]'); if (x && x.name === e.target.name) { x.removeAttribute('aria-invalid'); err.textContent = ''; } });
  form.addEventListener('submit', function (e) {
    e.preventDefault(); if (busy) return; err.textContent = '';
    var d = { estrellas: val(), nombre: F.nombre.value.trim(), proyecto: F.proyecto.value.trim(), texto: ta.value.trim(), acepta: true, web: F.web.value, idioma: LANG() };
    if (!d.estrellas) return fail('estrellas', form.querySelector('[name=e]')); if (d.nombre.length < 2) return fail('nombre', F.nombre);
    if (d.texto.length < (d.idioma === 'zh' ? 5 : 15)) return fail('texto', ta);
    busy = true; lab.textContent = T('r_wait'); form.classList.add('busy');
    token().then(function (t) {
      if (!t) throw 'robot'; d.token = t;
      return fetch(R.api + '/resenas', { method: 'POST', credentials: 'omit', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }).then(function (r) { return r.json(); });
    }).then(function (r) { if (r.error) throw r.error; if (!dead) done(r, d); }).catch(function (x) {
      if (dead) return; busy = false; form.classList.remove('busy'); lab.textContent = T('r_send'); fail(typeof x === 'string' ? x : 'x');
      tk = ''; if (wid !== null) turnstile.reset(wid);
    });
  });
  function done(r, d) {
    var ok = el('div', 'rf rfd'), h = el('p', 'rvt', T(r.estado === 'publicada' ? 'r_done' : 'r_rev')); h.tabIndex = -1; ok.id = 'escribir'; ok.appendChild(h);
    if (r.estado === 'publicada') {
      if (data) { data.media = Math.round((data.media * data.total + d.estrellas) / ++data.total * 10) / 10; data.resenas.unshift(r.resena); draw(); }
      ok.appendChild(el('ul', 'rvl')).appendChild(item(r.resena));
    }
    if (R.maps) {
      var b = el('a', 'pill', T('r_goo')); b.href = R.maps; b.target = '_blank'; b.rel = 'noopener'; b.dataset.cur = 'click';
      b.addEventListener('click', function () { navigator.clipboard && navigator.clipboard.writeText(d.texto).catch(function () {}); }); ok.appendChild(b);
    }
    form.replaceWith(ok); moved(); h.focus({ preventScroll: true }); ok.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
})();
