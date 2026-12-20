"""Genera /voz-caballa/: copia navegable de vozcaballa.com para las conexiones que bloquean su dirección.
Los testimonios NO se guardan aquí: se leen en directo de su base de datos pública.
Uso: python herramientas/copia_voz_caballa.py <carpeta con el código de VOZ-CABALLA y npm ci hecho>
Trabaja sobre una copia temporal: no toca el proyecto original."""
import re, shutil, subprocess, sys, json, tempfile
from pathlib import Path
SRC = Path(sys.argv[1]).resolve(); ROOT = Path(__file__).resolve().parent.parent
B = '/voz-caballa'; LIVE = 'https://vozcaballa.com'
W = Path(tempfile.mkdtemp(dir=SRC.parent, prefix='vc-copia-'))
for d in ('src', 'public'): shutil.copytree(SRC / d, W / d)
for f in ('package.json', 'tsconfig.json'): shutil.copy(SRC / f, W / f)
nm = SRC / 'node_modules'
if sys.platform == 'win32': subprocess.run(['cmd', '/c', 'mklink', '/J', str(W / 'node_modules'), str(nm)], check=True, stdout=subprocess.DEVNULL)
else: (W / 'node_modules').symlink_to(nm)

def patch(f, *reps):
    p = W / 'src' / f; s = p.read_text(encoding='utf-8')
    for a, b in reps:
        assert a in s, (f, a[:70]); s = s.replace(a, b)
    p.write_text(s, encoding='utf-8')

# fuera lo que no pinta nada en una copia: panel, formulario, API, legales, analítica y cookies
P = W / 'src/pages'
original = (P / 'testimonio/[numero].astro').read_text(encoding='utf-8')
for f in ('admin.astro', 'expresate.astro', 'politica-de-cookies.astro', 'politica-de-privacidad.astro', 'sitemap.xml.ts'): (P / f).unlink()
shutil.rmtree(P / 'api'); shutil.rmtree(P / 'testimonio')
for f in (W / 'public').iterdir():
    if f.name not in ('logo.svg', 'favicon.svg', 'logo-blanco.svg', 'ceuta-bandera.png', 'isotipo.svg'): f.unlink()
patch('layouts/Layout.astro', ("import CookieConsent from '../components/CookieConsent.astro';\n", ''), ('    <CookieConsent />\n', ''),
      ("{noindex && <meta name=\"robots\" content=\"noindex\" />}", '<meta name="robots" content="noindex" />'),
      ('href="/favicon.svg"', f'href="{B}/favicon.svg"'), ('    <link rel="icon" href="/favicon.ico" sizes="48x48" />\n', ''), ('    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />\n', ''))
fuera = lambda r: f'href="{LIVE}{r}" target="_blank" rel="noopener"'
patch('components/Footer.astro', ('      <li><a href="#" data-open-cookie-settings>Configurar cookies</a></li>\n', ''),
      ('href="/politica-de-privacidad"', fuera('/politica-de-privacidad')), ('href="/politica-de-cookies"', fuera('/politica-de-cookies')))
patch('components/Header.astro', ('href="/expresate"', fuera('/expresate')), ('href="/testimonios"', f'href="{B}/testimonios.html"'), ('href="/"', f'href="{B}/"'), ('src="/logo.svg"', f'src="{B}/logo.svg"'))
# el formulario solo existe en la web real: aquí el botón de portada lleva a los testimonios
patch('pages/index.astro', ('href="/expresate">Comenzar con respeto', f'href="{B}/testimonios.html">Leer testimonios'))
patch('lib/testimonios.ts', ("return '/testimonio/' + String(n)", f"return '{B}/testimonio.html?n=' + String(n)"))
patch('lib/plantillas.ts', ('url: rutaFicha(t.numero_publico)', f"url: '{LIVE}/testimonio/' + String(t.numero_publico).padStart(3, '0')"))

s = (W / 'src/lib/imagen-historia.ts').read_text(encoding='utf-8')
(W / 'src/lib/imagen-historia.ts').write_text(re.sub(r"(['\"`])/([a-z-]+\.(?:svg|png))", rf'\1{B}/\2', s), encoding='utf-8')
patch('lib/supabase-publico.ts', ('function cliente() {', 'let unico: ReturnType<typeof createClient> | undefined;\nfunction cliente() {'), ('return createClient(', 'return unico ??= createClient('))
# el botón de compartir también lleva data-categoria: sin .chip, pulsarlo filtraba la lista y la vaciaba
patch('scripts/testimonios.ts', (".closest<HTMLAnchorElement>('[data-categoria]')", ".closest<HTMLAnchorElement>('.chip[data-categoria]')"), ("raiz.querySelectorAll<HTMLAnchorElement>('[data-categoria]')", "raiz.querySelectorAll<HTMLAnchorElement>('.chip[data-categoria]')"))

# «Ver más» se quedaba desactivado tras la primera pulsación
patch('scripts/testimonios.ts', ("    boton.href = ", "    boton.removeAttribute('aria-busy');\n    boton.href = "))

# lista de testimonios: el navegador pregunta directamente a la base de datos
s = (P / 'testimonios.astro').read_text(encoding='utf-8')
i, j = s.index('let items:'), s.index('const hayMas =')
s = s[:i] + 'const items: never[] = []; const total = 0; const voces = 0; const fallo = false;\n' + s[j:]
s = s.replace('export const prerender = false;', 'export const prerender = true;').replace("import { buscarTestimonios, contarPublicados } from '../lib/supabase-publico';\n", '')
s = re.sub(r"// La página cambia.*?\n.*?\n(?=---)", '', s)
k, l = s.index('        {\n          !fallo && items.length === 0'), s.index('        <Fragment set:html={listaHtml(items)} />')
s = s[:k] + '        <p class="lista__vacia">Cargando testimonios...</p>\n' + s[l:]
s = s.replace("return '/testimonios'", f"return '{B}/testimonios.html'").replace('action="/testimonios"', f'action="{B}/testimonios.html"')
(P / 'testimonios.astro').write_text(s, encoding='utf-8')
patch('scripts/testimonios.ts', ("const raiz = document", "import { buscarTestimonios } from '../lib/supabase-publico';\nimport { listaHtml } from '../lib/plantillas';\nimport { SITIO } from '../lib/sitio';\n\nconst raiz = document"),
      ("""      const r = await fetch('/api/testimonios?' + consulta({ pagina: String(pagina) }));
      const datos = (await r.json()) as { html?: string; hayMas?: boolean; total?: number; error?: string };
""", """      const r = await buscarTestimonios({ q: campo.value.trim().slice(0, 80), categoria, desde: (pagina - 1) * SITIO.porPagina, limite: SITIO.porPagina });
      const datos = { html: listaHtml(r.items), hayMas: pagina * SITIO.porPagina < r.total, total: r.total };
"""),
      ("      if (!r.ok || datos.html === undefined) throw new Error(datos.error ?? 'Error');\n", ''),
      ("'/testimonios'", f"'{B}/testimonios.html'"), ("'/testimonios?'", f"'{B}/testimonios.html?'"),
      ("  // Búsqueda en vivo", "  campo.value = new URLSearchParams(location.search).get('q') ?? '';\n  void cargar(true);\n\n  // Búsqueda en vivo"))

# ficha individual: misma estructura que la original, pintada en el navegador
cta = original[original.index('      <div class="ficha-cta">'):original.index('  <script>')].replace('href="/expresate"', fuera('/expresate'))
(P / 'testimonio.astro').write_text(f'''---
import Layout from '../layouts/Layout.astro';
import Header from '../components/Header.astro';
import Footer from '../components/Footer.astro';
import PanelCompartir from '../components/PanelCompartir.astro';
---
<Layout title="Testimonio · VOZ CABALLA" canonical="{LIVE}/testimonios">
  <Header current="testimonios" />
  <main class="ficha-pagina">
    <div class="ficha-pagina__columna">
      <a class="ficha-volver" href="{B}/testimonios.html">← Volver a testimonios</a>
      <div data-ficha><p class="lista__vacia">Cargando testimonio...</p></div>
{cta}  <script>
    import '../scripts/visor';
    import '../scripts/ficha';
  </script>
</Layout>
''', encoding='utf-8')
(W / 'src/scripts/ficha.ts').write_text('''import { botonCompartirHtml } from '../lib/plantillas';
import { archivosDelTestimonio, obtenerTestimonio, urlArchivoPublico } from '../lib/supabase-publico';
import { esc, etiquetaCategoria, fechaCorta, numeroTexto, variableColor } from '../lib/testimonios';

const hueco = document.querySelector<HTMLElement>('[data-ficha]')!;
const n = Number.parseInt(new URLSearchParams(location.search).get('n') ?? '', 10);
const vacia = (t: string, p: string) => `<div class="ficha ficha--vacia"><h1 class="ficha__frase">${t}</h1><p class="ficha__texto">${p}</p></div>`;

async function pintar(): Promise<void> {
  const t = n > 0 ? await obtenerTestimonio(n) : null;
  if (!t) { hueco.innerHTML = vacia('Testimonio no encontrado', 'Este testimonio no existe o ya no está disponible.'); return; }
  const adjuntos = (await archivosDelTestimonio(t.id)).map((a) => ({ ...a, url: urlArchivoPublico(a.ruta_publica) }));
  const imagenes = adjuntos.filter((a) => a.tipo_mime.startsWith('image/')).map((a) => a.url).slice(0, 4);
  const num = esc(numeroTexto(t.numero_publico)), revisada = t.estado_documental === 'documentacion_revisada';
  const cabeza = `<h1 class="ficha__frase">${esc(t.frase_destacada)}</h1><p class="ficha__autor">${esc(t.nombre_publico)}</p>`;
  const cuerpo = `<h2 class="sr-only">Testimonio</h2><p class="ficha__texto">${esc(t.testimonio)}</p><h2 class="sr-only">¿Qué consecuencias sigue sufriendo?</h2><p class="ficha__texto">${esc(t.consecuencias)}</p>`;
  const mini = adjuntos.map((a, i) => {
    const u = esc(a.url);
    if (a.tipo_mime.startsWith('image/')) return `<li><button type="button" class="miniatura" data-visor data-tipo="imagen" data-src="${u}" aria-label="Ver imagen ${i + 1} en pantalla completa"><img src="${u}" alt="Archivo adjunto ${i + 1} del testimonio ${num}" loading="lazy" decoding="async" /></button></li>`;
    if (a.tipo_mime.startsWith('video/')) return `<li><button type="button" class="miniatura miniatura--video" data-visor data-tipo="video" data-src="${u}" aria-label="Reproducir vídeo ${i + 1}"><video src="${u}#t=0.1" preload="metadata" muted playsinline tabindex="-1"></video><span class="miniatura__play" aria-hidden="true"></span></button></li>`;
    if (a.tipo_mime === 'application/pdf') return `<li><a class="miniatura miniatura--pdf" href="${u}" target="_blank" rel="noopener noreferrer" aria-label="Abrir documento PDF ${i + 1}"><span>PDF</span></a></li>`;
    return '';
  }).join('');
  hueco.innerHTML = `<article class="ficha"><div class="ficha__cabecera"><p class="ficha__meta">${num} · <time datetime="${esc(t.publicado_en)}">${esc(fechaCorta(t.publicado_en))}</time></p>${botonCompartirHtml(t, imagenes)}</div>
<p class="ficha__etiquetas"><span class="etiqueta etiqueta--cat" style="--cat: var(${esc(variableColor(t.categoria))})">${esc(etiquetaCategoria(t.categoria, t.categoria_otra))}</span>${t.contenido_sensible ? '<span class="etiqueta etiqueta--sensible">Contenido sensible</span>' : ''}</p>
${t.contenido_sensible ? `<details class="ficha__sensible"><summary>Este testimonio contiene contenido sensible. Pulsa para leerlo con precaución.</summary>${cabeza}${cuerpo}</details>` : `${cabeza}<hr class="ficha__linea" />${cuerpo}`}
${mini ? `<hr class="ficha__linea" /><h2 class="ficha__apartado">Archivos</h2><ul class="miniaturas">${mini}</ul>` : ''}
<hr class="ficha__linea" /><p class="ficha__documentacion"><span class="sello ${revisada ? 'sello--revisada">Documentación revisada' : 'sello--sin">Sin documentación aportada'}</span></p>
<p class="ficha__nota">${revisada ? 'El equipo ha comprobado que los documentos aportados parecen coherentes con el relato. No es una verificación judicial de los hechos.' : 'Este testimonio se publica sin documentación aportada. Es el relato de la persona y no una verificación judicial de los hechos.'} VOZ CABALLA no es un canal oficial de denuncias.</p></article>`;
}
pintar().catch(() => { hueco.innerHTML = vacia('No hemos podido cargar este testimonio', 'Inténtalo de nuevo en unos minutos.'); });
''', encoding='utf-8')

v = json.loads(re.sub(r'^\s*//.*$', '', (SRC / 'wrangler.jsonc').read_text(encoding='utf-8'), flags=re.M))['vars']
(W / '.env').write_text(''.join(f'{k}={v[k]}\n' for k in ('PUBLIC_SUPABASE_URL', 'PUBLIC_SUPABASE_KEY')), encoding='utf-8')  # claves públicas: ya van en la web
(W / 'astro.config.mjs').write_text(f"import {{ defineConfig }} from 'astro/config';\nexport default defineConfig({{ site: 'https://mrizquierdo.com', base: '{B}', build: {{ format: 'file' }}, telemetry: false, devToolbar: {{ enabled: false }} }});\n", encoding='utf-8')
subprocess.run(['node', str(nm / 'astro/bin/astro.mjs' if (nm / 'astro/bin/astro.mjs').exists() else nm / 'astro/astro.js'), 'build'], cwd=W, check=True)
out = ROOT / 'voz-caballa'
if out.exists(): shutil.rmtree(out)
shutil.copytree(W / 'dist', out)
print('copia lista:', sum(f.stat().st_size for f in out.rglob('*') if f.is_file()) // 1024, 'KB')
