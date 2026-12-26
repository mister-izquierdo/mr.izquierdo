/* Reseñas de mrizquierdo.com (Cloudflare Worker + D1)
   GET  /resenas  las publicadas · POST /resenas  una nueva · GET /google  las de Google Maps · /panel  moderación */
const enc = new TextEncoder();
const ahora = () => Math.floor(Date.now() / 1000);
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const sha = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
async function firma(clave, s) {
  const k = await crypto.subtle.importKey('raw', enc.encode(clave), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, enc.encode(s)));
}
/* compara sin dar pistas por el tiempo que tarda */
async function igual(a, b) { const [x, y] = await Promise.all([sha(a), sha(b)]); let d = 0; for (let i = 0; i < x.length; i++) d |= x.charCodeAt(i) ^ y.charCodeAt(i); return d === 0; }

const lista = (s) => (s || '').split(',').map((x) => x.trim()).filter(Boolean);
function cors(req, env) {
  const o = req.headers.get('Origin');
  return { Vary: 'Origin', ...(o && lista(env.ORIGENES).includes(o) ? { 'Access-Control-Allow-Origin': o } : {}) };
}
const json = (o, status, h) => new Response(JSON.stringify(o), { status: status || 200, headers: { 'Content-Type': 'application/json; charset=utf-8', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store', ...h } });

/* quita caracteres invisibles y de control, y los espacios de más */
const limpio = (s, saltos) => String(s == null ? '' : s).normalize('NFC').replace(/[\u0000-\u0009\u000B-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g, ' ')
  .replace(saltos ? /[ \t]+/g : /\s+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();

/* señales de spam: la reseña no se pierde, se queda esperando en el panel */
export function sospecha(nombre, proyecto, texto) {
  const t = `${nombre}\n${proyecto}\n${texto}`;
  if (/https?:|www\.|\[url|<\/?[a-z]|\b[\w-]+\.(com|net|org|info|ru|cn|xyz|top|shop|site|online|club|io|co|biz|link|click|es)\b/i.test(t)) return 'enlace';
  if (/[\w.+-]+@[\w-]+\.\w+/.test(t) || /(?:\+?\d[\s().-]?){9,}/.test(t)) return 'contacto';
  if (/\b(casino|viagra|cialis|porn|xxx|crypto|bitcoin|forex|backlinks?|seo services?|payday|loan|betting|apuestas|escort|telegram|onlyfans)\b/i.test(t)) return 'palabras';
  if (/(.)\1{7,}/u.test(t)) return 'repetición';
  const letras = texto.replace(/[^\p{L}]/gu, '');
  if (letras.length > 25 && letras === letras.toUpperCase() && letras !== letras.toLowerCase()) return 'mayúsculas';
  return '';
}

async function huella(req, env, que) { return que + ':' + (await firma(env.SAL, new Date().toISOString().slice(0, 10) + (req.headers.get('CF-Connecting-IP') || ''))).slice(0, 32); }
/* apunta un intento y dice cuántos lleva esa clave en los últimos `seg` segundos */
async function cuenta(env, clave, seg) {
  const t = ahora();
  const r = await env.DB.batch([
    env.DB.prepare('DELETE FROM intentos WHERE momento < ?').bind(t - 86400),
    env.DB.prepare('INSERT INTO intentos (clave, momento) VALUES (?, ?)').bind(clave, t),
    env.DB.prepare('SELECT COUNT(*) n FROM intentos WHERE clave = ? AND momento > ?').bind(clave, t - seg)
  ]);
  return r[2].results[0].n;
}

async function humano(req, env, token) {
  if (!token || typeof token !== 'string' || token.length > 2048) return false;
  const r = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ secret: env.TURNSTILE_SECRET, response: token, remoteip: req.headers.get('CF-Connecting-IP') || undefined }) });
  const d = await r.json();
  return d.success === true && lista(env.HOSTS).includes(d.hostname);
}

async function leer(req, env) {
  const [l, s] = await env.DB.batch([
    env.DB.prepare("SELECT id, creada, nombre, proyecto, estrellas, texto, idioma FROM resenas WHERE estado = 'publicada' ORDER BY creada DESC, id DESC LIMIT 200"),
    env.DB.prepare("SELECT COUNT(*) n, AVG(estrellas) m FROM resenas WHERE estado = 'publicada'")
  ]);
  return json({ total: s.results[0].n, media: s.results[0].m ? Math.round(s.results[0].m * 10) / 10 : 0, resenas: l.results, google: env.PLACE_ID || '' }, 200, cors(req, env));
}

async function escribir(req, env) {
  const h = cors(req, env), no = (e, c) => json({ error: e }, c || 400, h);
  if (!h['Access-Control-Allow-Origin']) return no('origen', 403);
  if (!/^application\/json/.test(req.headers.get('Content-Type') || '')) return no('datos', 415);
  const crudo = await req.text(); if (crudo.length > 9000) return no('datos', 413);
  let d; try { d = JSON.parse(crudo); } catch { return no('datos'); }
  if (!d || typeof d !== 'object') return no('datos');
  if (d.web) return json({ ok: true, estado: 'revision' }, 200, h);        /* casilla trampa: solo la rellenan los robots */
  const nombre = limpio(d.nombre), proyecto = limpio(d.proyecto), texto = limpio(d.texto, true), est = d.estrellas;
  const idioma = ['es', 'en', 'fr', 'zh'].includes(d.idioma) ? d.idioma : 'es';
  if (!Number.isInteger(est) || est < 1 || est > 5) return no('estrellas');
  if (nombre.length < 2 || nombre.length > 60) return no('nombre');
  if (proyecto.length > 60) return no('proyecto');
  if (texto.length < (idioma === 'zh' ? 5 : 15) || texto.length > 1000) return no('texto');
  if (d.acepta !== true) return no('acepta');
  if (await cuenta(env, await huella(req, env, 'pide'), 3600) > 15) return no('limite', 429);
  if (!(await humano(req, env, d.token))) return no('robot', 403);
  if (await env.DB.prepare('SELECT 1 FROM resenas WHERE texto = ?').bind(texto).first()) return no('repetida', 409);
  if (await cuenta(env, await huella(req, env, 'resena'), 86400) > 3) return no('limite', 429);
  /* una avalancha (más de 10 en una hora entre todos) tampoco se publica sola */
  const motivo = sospecha(nombre, proyecto, texto) || (await cuenta(env, 'todas', 3600) > 10 ? 'avalancha' : '') || (env.MODERAR === '1' ? 'visto bueno' : '');
  const estado = motivo ? 'revision' : 'publicada', creada = ahora();
  const r = await env.DB.prepare('INSERT INTO resenas (creada, nombre, proyecto, estrellas, texto, idioma, estado, motivo) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(creada, nombre, proyecto, est, texto, idioma, estado, motivo).run();
  return json({ ok: true, estado, resena: { id: r.meta.last_row_id, creada, nombre, proyecto, estrellas: est, texto, idioma } }, 201, h);
}

/* Google no permite guardar sus reseñas: se piden en directo. Tope diario para no pasar nunca de lo gratuito. */
async function google(req, env) {
  const h = cors(req, env);
  if (!env.GOOGLE_KEY || !env.PLACE_ID) return json({ resenas: [] }, 200, h);
  if (!h['Access-Control-Allow-Origin']) return json({ error: 'origen' }, 403, h);
  if (await cuenta(env, await huella(req, env, 'google'), 3600) > 6 || await cuenta(env, 'google', 86400) > 30) return json({ resenas: [] }, 200, h);
  const l = new URL(req.url).searchParams.get('l'), lang = { es: 'es', en: 'en', fr: 'fr', zh: 'zh-CN' }[l] || 'es';
  const r = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(env.PLACE_ID)}?languageCode=${lang}`, { headers: { 'X-Goog-Api-Key': env.GOOGLE_KEY, 'X-Goog-FieldMask': 'rating,userRatingCount,googleMapsUri,reviews' } });
  if (!r.ok) return json({ resenas: [] }, 200, h);
  const d = await r.json();
  return json({ media: d.rating || 0, total: d.userRatingCount || 0, url: d.googleMapsUri || '', resenas: (d.reviews || []).map((x) => ({
    nombre: (x.authorAttribution || {}).displayName || 'Google', autor: (x.authorAttribution || {}).uri || '', foto: (x.authorAttribution || {}).photoUri || '',
    estrellas: x.rating, texto: (x.text || x.originalText || {}).text || '', hace: x.relativePublishTimeDescription || '', url: x.googleMapsUri || '' })) }, 200, h);
}

/* ---------- panel privado ---------- */
const E = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
function pagina(cuerpo, status, h) {
  return new Response(`<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Reseñas | Mr. Izquierdo</title>
<style>*{box-sizing:border-box;margin:0;font-weight:400}body{font:18px/1.35 Inter,system-ui,sans-serif;letter-spacing:-.03em;background:#F7F7F5;color:#111;padding:22px 2.85vw 80px}h1{font-size:clamp(44px,9vw,130px);line-height:.95;letter-spacing:-.06em;margin:8vh 0 4vh}article{border-top:1px solid #111;padding:18px 0 22px}article p{white-space:pre-wrap;max-width:46em;margin:.5em 0 .9em;overflow-wrap:anywhere}small{opacity:.65;font-size:15px}b{background:#FF71D2;padding:.05em .4em}form{display:inline}button,input{font:inherit;letter-spacing:inherit;border:1px solid #111;border-radius:99em;padding:.4em 1em;background:none;color:#111;cursor:pointer}button:hover{background:#111;color:#F7F7F5}input{cursor:text;width:min(100%,340px)}</style><body>Mr.${cuerpo}</body></html>`,
    { status: status || 200, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'", 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', ...h } });
}
async function dentro(req, env) {
  const m = /(?:^|; )s=(\d+)\.([0-9a-f]{64})/.exec(req.headers.get('Cookie') || '');
  return !!m && +m[1] > ahora() && igual(m[2], await firma(env.ADMIN_KEY + env.SAL, 'panel' + m[1]));
}
async function panel(req, env, url) {
  if (!env.ADMIN_KEY || env.ADMIN_KEY.length < 12) return pagina('<h1>Falta la clave del panel</h1>', 503);
  const post = req.method === 'POST', entra = (aviso, c) => pagina(`<h1>Reseñas</h1><form method="post" action="/panel"><input type="password" name="clave" autocomplete="current-password" aria-label="Clave" autofocus required> <button>Entrar</button></form><p>${aviso || ''}</p>`, c);
  if (post && req.headers.get('Origin') !== url.origin) return pagina('<h1>No</h1>', 403);
  const f = post ? await req.formData() : null;
  if (post && f.has('clave')) {
    if (await cuenta(env, await huella(req, env, 'panel'), 900) > 6 || await cuenta(env, 'panel', 3600) > 60) return entra('Demasiados intentos. Espera un rato.', 429);
    if (!(await igual(String(f.get('clave')), env.ADMIN_KEY))) return entra('Esa no es.', 401);
    const x = ahora() + 43200;
    return new Response(null, { status: 303, headers: { Location: '/panel', 'Set-Cookie': `s=${x}.${await firma(env.ADMIN_KEY + env.SAL, 'panel' + x)}; Path=/panel; Max-Age=43200; HttpOnly; Secure; SameSite=Strict` } });
  }
  if (!(await dentro(req, env))) return entra('', post ? 401 : 200);
  if (post) {
    const id = +f.get('id'), a = f.get('a');
    if (a === 'publicada' || a === 'oculta') await env.DB.prepare("UPDATE resenas SET estado = ?, motivo = '' WHERE id = ?").bind(a, id).run();
    /* borrar del todo solo es posible si antes está oculta */
    if (a === 'borrar') await env.DB.prepare("DELETE FROM resenas WHERE id = ? AND estado = 'oculta'").bind(id).run();
    return new Response(null, { status: 303, headers: { Location: '/panel' } });
  }
  const { results } = await env.DB.prepare("SELECT * FROM resenas ORDER BY estado = 'revision' DESC, creada DESC LIMIT 300").all();
  const bt = (id, a, t) => `<form method="post" action="/panel"><input type="hidden" name="id" value="${id}"><button name="a" value="${a}">${t}</button></form> `;
  return pagina(`<h1>Reseñas</h1>` + (results.map((r) => `<article>${'★'.repeat(r.estrellas)}${'☆'.repeat(5 - r.estrellas)} ${E(r.nombre)}${r.proyecto ? ', ' + E(r.proyecto) : ''} <small>${new Date(r.creada * 1000).toLocaleDateString('es-ES')} · ${r.estado === 'revision' ? `<b>por revisar: ${E(r.motivo)}</b>` : r.estado}</small><p>${E(r.texto)}</p>` +
    (r.estado !== 'publicada' ? bt(r.id, 'publicada', 'Publicar') : '') + (r.estado !== 'oculta' ? bt(r.id, 'oculta', 'Ocultar') : bt(r.id, 'borrar', 'Borrar para siempre')) + '</article>').join('') || '<p>Todavía no hay ninguna.</p>'));
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url), p = url.pathname, m = req.method;
    try {
      if (m === 'OPTIONS') return new Response(null, { status: 204, headers: { ...cors(req, env), 'Access-Control-Allow-Methods': 'GET, POST', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400' } });
      if (!env.SAL || !env.TURNSTILE_SECRET) return json({ error: 'servidor' }, 503, cors(req, env));   /* sin claves, cerrado */
      if (p === '/resenas' && m === 'GET') return await leer(req, env);
      if (p === '/resenas' && m === 'POST') return await escribir(req, env);
      if (p === '/google' && m === 'GET') return await google(req, env);
      if (p === '/panel' && (m === 'GET' || m === 'POST')) return await panel(req, env, url);
      return json({ error: 'no existe' }, 404, cors(req, env));
    } catch (e) { console.error(e && e.stack || e); return json({ error: 'servidor' }, 500, cors(req, env)); }
  }
};
