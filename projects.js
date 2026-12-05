/* Proyectos: datos y reproductor automático (se usa en el inicio y en proyectos.html). Para añadir un proyecto, copia un bloque. */
(function () {
  var B = 'assets/proyectos/';
  var img = function (s, d) { return { t: 'img', src: B + s, dur: d || 1500 }; };
  var vid = function (s, o) { o = o || {}; return { t: 'vid', src: B + s, sound: !!o.sound, poster: o.poster ? B + o.poster : '' }; };
  window.PROJECTS = [
    { id: 'chulapo', name: 'El Jardín del Chulapo', cat: ['Campaña'], tags: ['Campaña de marca', 'Dirección creativa'], cover: B + 'chulapo/cover.jpg', mode: 'seq',
      desc: ['Una colaboración con Striped 95 para dar vida a El Jardín del Chulapo, un drop que reinterpreta la esencia castiza desde una mirada contemporánea.', 'Desarrollamos la campaña de RRSS de principio a fin, con vídeo hero y producción fotográfica para web.', 'Una mezcla de identidad, cultura urbana y mucho Madrid.'],
      mine: 'Dirección Creativa y Artística de la campaña y el drop, diseño en conjunto del pañuelo y diseño tipográfico.',
      slides: [vid('chulapo/1.mp4', { sound: true }), vid('chulapo/2.mp4'), vid('chulapo/3.mp4', { sound: true }), vid('chulapo/4.mp4')] },
    { id: 'borras', name: 'Borrás', cat: ['Branding'], tags: ['Re-branding', 'Packaging'], cover: B + 'borras/cover.webp', mode: 'seq',
      desc: ['Una nueva mirada a Café Borrás sin perder aquello que lo hace único. Un rebranding que conecta su esencia con una identidad visual más actual, cuidando cada detalle para construir una marca con personalidad, coherencia y mucho que contar.'], mine: '',
      slides: [img('borras/1.webp'), img('borras/2.webp'), img('borras/3.webp'), vid('borras/4.mp4'), img('borras/5.webp'), img('borras/6.webp')] },
    { id: 'maruja', name: 'Maruja', cat: ['Branding'], tags: ['Re-branding', 'Packaging'], cover: B + 'maruja/cover.webp', mode: 'seq',
      desc: ['Una marca con más de un siglo de historia merece seguir contando historias. Reinterpretamos la identidad de Café Maruja para conectar su legado ceutí con una imagen renovada, manteniendo vivos los códigos que la han acompañado generación tras generación.'], mine: '',
      slides: [img('maruja/1.webp'), img('maruja/2.webp'), img('maruja/3.webp'), img('maruja/4.webp'), img('maruja/5.webp')] },
    { id: 'atraco', name: 'El atraco', cat: ['Campaña', 'RRSS'], tags: ['Campaña de marca', 'Dirección creativa'], cover: B + 'atraco/cover.jpg', mode: 'pair',
      desc: ['Un atraco convertido en campaña para BAY, junto a DEWE en Ceuta.', 'Una producción con Policía Nacional, medios locales, cinco actores, una influencer y el equipo de DEWE.', 'Una acción que llevó la ficción a las calles de Ceuta.'],
      mine: 'Dirección Creativa y Artística de la campaña y diseño gráfico y motion graphics.',
      slides: [vid('atraco/1.mp4', { poster: 'atraco/p1.jpg' }), vid('atraco/2.mp4', { poster: 'atraco/p2.jpg' })] }
  ];
  /* Cambio de proyecto: el grande se encoge y se va, el nuevo crece desde su miniatura */
  window.swapPlayer = function (host, ctl, p, fromEl, done) {
    var old = host.querySelector('.pl'), nb = document.createElement('div'), ease = 'cubic-bezier(.16,1,.3,1)';
    nb.className = 'pl'; host.style.position = 'relative'; host.appendChild(nb);
    nb.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;z-index:2;aspect-ratio:auto';
    var nctl = window.mountPlayer(nb, p);
    var hr = host.getBoundingClientRect(), tr = fromEl.getBoundingClientRect();
    var dx = tr.left + tr.width / 2 - (hr.left + hr.width / 2), dy = tr.top + tr.height / 2 - (hr.top + hr.height / 2), s = tr.width / hr.width;
    old.style.zIndex = 1;
    old.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.84) translateY(18px)', opacity: 0 }], { duration: 650, easing: ease, fill: 'forwards' });
    nb.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + s + ')', opacity: .35, borderRadius: '12px' }, { transform: 'none', opacity: 1, borderRadius: '24px' }], { duration: 800, easing: ease })
      .onfinish = function () { if (ctl) ctl.destroy(); if (old.parentNode) old.parentNode.removeChild(old); nb.style.cssText = ''; if (done) done(); };
    return nctl;
  };
  window.projectInfo = function (p) {
    return '<p class="tags mono">' + p.tags.map(function (t) { return '<span>' + t + '</span>'; }).join('') + '</p><h3>' + p.name + '</h3>' +
      p.desc.map(function (d) { return '<p class="d">' + d + '</p>'; }).join('') + (p.mine ? '<p class="mine"><b class="mono">Mi aportación</b>' + p.mine + '</p>' : '');
  };
  /* Reproductor: pasa solo las imágenes y los clips, en bucle. Los clips con sound:true suenan (el navegador lo permite tras un clic). */
  window.mountPlayer = function (box, p) {
    var timers = [], vids = [], dead = false, cur = -1;
    box.innerHTML = ''; box.className = 'pl' + (p.mode === 'pair' ? ' pl--pair' : '');
    function T(fn, ms) { timers.push(setTimeout(fn, ms)); }
    function play(v, sound) {
      v.muted = !sound; var r = v.play();
      if (r && r.catch) r.catch(function () { v.muted = true; v.play().catch(function () {}); });
    }
    if (p.mode === 'pair') { // dos vídeos verticales con botón de play y sonido real
      p.slides.forEach(function (s) {
        var w = document.createElement('div'), v = document.createElement('video'), b = document.createElement('button');
        w.className = 'pl__v'; v.src = s.src; v.poster = s.poster; v.preload = 'metadata'; v.playsInline = true; v.setAttribute('playsinline', '');
        b.className = 'pl__play'; b.type = 'button'; b.setAttribute('aria-label', 'Reproducir'); b.textContent = '▶';
        w.appendChild(v); w.appendChild(b); box.appendChild(w); vids.push(v);
        w.addEventListener('click', function () {
          if (v.paused) { vids.forEach(function (o) { if (o !== v) { o.pause(); o.parentNode.classList.remove('on'); } }); v.muted = false; v.play().catch(function () {}); w.classList.add('on'); }
          else { v.pause(); w.classList.remove('on'); }
        });
        v.addEventListener('ended', function () { w.classList.remove('on'); });
      });
      return { destroy: end };
    }
    var els = [], dots = document.createElement('div'); dots.className = 'pl__dots';
    p.slides.forEach(function (s, i) {
      var e;
      if (s.t === 'img') { e = document.createElement('img'); e.src = s.src; e.alt = p.name; }
      else { e = document.createElement('video'); e.src = s.src; e.preload = 'auto'; e.playsInline = true; e.setAttribute('playsinline', ''); e.muted = true; vids.push(e);
        e.addEventListener('loadedmetadata', function () { if (e.videoWidth / e.videoHeight < 1.3) e.classList.add('contain'); });
        e.addEventListener('ended', function () { if (cur === i) next(); }); }
      e.className += ' pl__s'; box.appendChild(e); els.push(e); dots.appendChild(document.createElement('i'));
    });
    box.appendChild(dots);
    function next() { show((cur + 1) % p.slides.length); }
    function show(i) {
      if (dead) return; var prev = els[cur]; cur = i;
      els.forEach(function (e, j) { e.classList.toggle('on', j === i); dots.children[j].classList.toggle('on', j === i); if (j !== i && e.tagName === 'VIDEO') e.pause(); });
      var s = p.slides[i], e = els[i];
      if (s.t === 'img') { e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; T(next, s.dur); }
      else { e.currentTime = 0; play(e, s.sound); T(function () { if (cur === i && e.paused && !e.ended) play(e, s.sound); }, 800); }
    }
    function end() { dead = true; timers.forEach(clearTimeout); vids.forEach(function (v) { v.pause(); v.removeAttribute('src'); v.load(); }); box.innerHTML = ''; }
    show(0);
    return { destroy: end };
  };
  function end() {}
})();
