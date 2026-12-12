# -*- coding: utf-8 -*-
# Genera js/data.js y todos los HTML a partir de data.py. Uso:  python herramientas/build.py
import json, os, html, re
from data import *
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def w(p, s):
    p = os.path.join(ROOT, p); os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf-8').write(s)
E = html.escape
def ui(k, l='es'): return UI[k][l]

def join_list(items, l):
    return items
def progs_txt(pr, l):
    out = ''; pend = False; first = True
    for x in pr:
        if x == '@and': pend = True; continue
        name = UI['ia'][l] if x == '@ia' else x
        if first: out = name; first = False
        elif pend:
            a = UI['and'][l]
            if l == 'es' and re.match(r'(?i)[ií]', name): a = 'e'
            sep = '' if l == 'zh' else ' '
            out += sep + a + sep + name if l != 'zh' else '和' + name
            pend = False
        else: out += ('，' if False else ', ') + name
    return out
def role_txt(keys, l):
    names = [ROLE[k][l] for k in keys]
    if l == 'zh': return '、'.join(names[:-1]) + '和' + names[-1] if len(names) > 1 else names[0]
    return ', '.join(names[:-1]) + ' ' + UI['and'][l] + ' ' + names[-1]

# ---- data.js
D = dict(UI={k: v for k, v in UI.items()}, CAT=CAT, PROJECTS=[])
for p in PROJECTS:
    D['PROJECTS'].append(dict(slug=p['slug'], name=p['name'], year=p['year'],
        cat=CAT[p['cat']], desc=p['desc'],
        progs={l: progs_txt(p['progs'], l) for l in L}, role={l: role_txt(p['role'], l) for l in L}))
D['LINKS'] = dict(phone=PHONE, mail=MAIL, insta=INSTA, tiktok=TIKTOK)
w('js/data.js', '/* Generado por herramientas/build.py a partir de data.py. No editar a mano. */\nwindow.D=' + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ';\n')

# ---- piezas comunes
def head(title, desc, path, root='', extra='', og='assets/og-image.jpg'):
    url = SITE + '/' + path
    return f'''<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<meta name="author" content="Alex Izquierdo (Mr. Izquierdo)">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="theme-color" content="#F7F7F5">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Mr. Izquierdo">
<meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}">
<meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}/{og}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{root}favicon.ico" sizes="any"><link rel="icon" href="{root}assets/favicon.svg" type="image/svg+xml"><link rel="icon" href="{root}assets/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="{root}assets/apple-touch-icon.png"><link rel="manifest" href="{root}manifest.webmanifest">
<link rel="preload" href="{root}fonts/inter-regular.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{root}css/style.css">
{extra}</head>'''

def shell(root, idx):
    return f'''<header class="top" id="top"><a class="t-l" href="{root}index.html" data-cur="me" aria-label="Mr. Izquierdo">Mr.</a><span class="t-rr"><span class="t-c" data-i="portfolio">Portfolio</span><span class="t-r">2027</span></span></header>
<div class="topbg" id="topbg"></div>
<div class="langs" id="langs" role="group" aria-label="Idioma"></div>
<nav class="dock" id="dock" aria-label="Principal" data-idx="{idx}"><span class="ind" id="ind"></span>
<a href="{root}index.html" data-cur="proj" data-i-aria="dock_home" aria-label="Inicio"{' aria-current="page"' if idx==0 else ''}><img src="{root}assets/emoji/eyes.png" width="64" height="64" alt="" draggable="false"></a>
<a href="{root}sobre-mi.html" data-cur="about" data-i-aria="dock_about" aria-label="Sobre mí"{' aria-current="page"' if idx==1 else ''}><img src="{root}assets/emoji/hand.png" width="64" height="64" alt="" draggable="false"></a>
<a href="{root}contacto.html" data-cur="contact" data-i-aria="dock_contact" aria-label="Contacto"{' aria-current="page"' if idx==2 else ''}><img src="{root}assets/emoji/phone.png" width="64" height="64" alt="" draggable="false"></a></nav>
'''

def scripts(root, more=()):
    return f'<script src="{root}js/data.js"></script>\n<script src="{root}js/app.js" defer></script>\n<script src="{root}js/sound.js" defer></script>\n' + ''.join(f'<script src="{root}js/{m}.js" data-pg="{m}" defer></script>\n' for m in more)

FOOT = f'''<footer class="foot" id="foot"><div class="fbig" id="fbig" data-cur="me" aria-hidden="true">Izquierdo</div>
<div class="flinks"><a href="https://wa.me/{PHONE[1:]}" target="_blank" rel="noopener">Whatsapp<i>↗</i></a><a href="{INSTA}" target="_blank" rel="noopener">Instagram<i>↗</i></a><a href="{TIKTOK}" target="_blank" rel="noopener">TikTok<i>↗</i></a><a href="mailto:{MAIL}">E-mail<i>↗</i></a></div>
<div class="fcols"><div><h2 data-i="f_h1">{ui('f_h1')}</h2><p data-ih="f_1">{ui('f_1')}</p></div><div><h2 data-i="f_h2">{ui('f_h2')}</h2><p data-ih="f_2">{ui('f_2')}</p></div><div><h2 data-i="f_h3">{ui('f_h3')}</h2><p><a href="mailto:{MAIL}">{MAIL}</a><br><a href="tel:{PHONE}">+34 648 74 97 85</a><br><a href="{INSTA}" target="_blank" rel="noopener">Instagram</a></p></div><div><h2 data-i="f_h4">{ui('f_h4')}</h2><p data-ih="f_4">{ui('f_4')}</p></div></div></footer>
'''

person = {"@type": "Person", "name": "Alex Izquierdo", "alternateName": "Mr. Izquierdo", "jobTitle": "Creative Director & Graphic Designer",
          "url": SITE + "/", "email": MAIL, "telephone": "+34 648 74 97 85", "sameAs": [INSTA, TIKTOK],
          "address": {"@type": "PostalAddress", "addressLocality": "Madrid", "postalCode": "28015", "addressCountry": "ES"},
          "knowsAbout": ["Branding", "Rebranding", "Social media campaigns", "Graphic design", "Web design", "Video editing"]}
def ld(o): return '<script type="application/ld+json">' + json.dumps(o, ensure_ascii=False) + '</script>\n'

# ---- Home
cards = ''
for p in PROJECTS:
    s = p['slug']
    cards += f'<a class="card" href="proyectos/{s}.html" data-cur="click" data-cur-text="{E(p["name"])}" data-s="{s}" aria-label="{E(p["name"])}"><img alt="" decoding="async" draggable="false"></a>\n'
h = head(UI['m_home']['es'], UI['d_home']['es'], '', '', ld({"@context": "https://schema.org", "@graph": [person,
   {"@type": "WebSite", "name": "Mr. Izquierdo", "url": SITE + "/", "inLanguage": ["es", "en", "fr", "zh"]},
   {"@type": "ItemList", "name": "Proyectos", "itemListElement": [{"@type": "ListItem", "position": p['n'], "url": f"{SITE}/proyectos/{p['slug']}.html", "name": p['name']} for p in PROJECTS]}]}))
h += f'''<body data-page="home" data-root="">
{shell('', 0)}<main class="home" id="main"><h1 class="sr" data-i="h1_home">{ui('h1_home')}</h1>
<div class="stack" id="stack">
{cards}</div>
<div class="ghost" id="ghost" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M3 2.5v17l4.6-4.3 3.2 7.2 2.8-1.2-3.1-7h6.3z"/></svg><span data-i="click">Click aquí</span></div></main>
{scripts('', ['slides', 'home'])}</body></html>
'''
w('index.html', h)

# ---- Sobre mí
h = head(UI['m_about']['es'], UI['d_about']['es'], 'sobre-mi.html', '', ld({"@context": "https://schema.org", "@type": "AboutPage", "mainEntity": person}))
def ab(k): return re.sub(r'\[\[(.*?)\]\]', r'<mark class="sm">\1</mark>', ui(k))
h += f'''<body data-page="about" data-root="">
{shell('', 1)}<main class="about" id="main">
<div class="vid" data-cur="me"><video autoplay muted loop playsinline preload="auto" poster="assets/sobre.jpg" aria-hidden="true" tabindex="-1" disablepictureinpicture><source src="assets/sobre.mp4" type="video/mp4"></video></div>
<div class="txt">
<section class="s"><h1 class="sr">Alex Izquierdo (Mr. Izquierdo)</h1><p class="big" data-sel data-ih="ab1">{ab('ab1')}</p></section>
<section class="s"><p class="big" data-sel data-ih="ab2">{ab('ab2')}</p></section>
<section class="s"><p class="big" data-sel data-ih="ab3">{ab('ab3')}</p></section>
<section class="s s4"><nav class="alinks"><a href="contacto.html"><span data-i="a_write">{ui('a_write')}</span><i>↗</i></a><a href="index.html"><span data-i="a_proj">{ui('a_proj')}</span><i>↗</i></a></nav>
<canvas id="ring" role="img" aria-label="Ceuta · BAY · Striped 95 · DEWE · U-tad"></canvas></section>
</div></main>
{FOOT}{scripts('', ['about'])}</body></html>
'''
w('sobre-mi.html', h)

# ---- Contacto
h = head(UI['m_contact']['es'], UI['d_contact']['es'], 'contacto.html', '', ld({"@context": "https://schema.org", "@type": "ContactPage", "mainEntity": person}))
h += f'''<body data-page="contact" data-root="">
{shell('', 2)}<main class="contact" id="main"><h1 class="sr">Contacto · Mr. Izquierdo</h1>
<div class="tel" aria-hidden="true"><video id="telv" autoplay muted loop playsinline preload="auto" disablepictureinpicture tabindex="-1"><source src="assets/tel.webm" type="video/webm"></video></div>
<div class="cb"><p class="lab" data-i="c_call">{ui('c_call')}</p><button class="big" id="phoneBtn" type="button" aria-haspopup="dialog">{PHONE_TXT}</button></div>
<div class="cb"><p class="lab" data-i="c_write">{ui('c_write')}</p><a class="big" href="mailto:{MAIL}">{MAIL}</a></div>
<div class="pop" id="pop" role="dialog" aria-modal="true" hidden><div class="pop-in"><a class="pill" href="https://wa.me/{PHONE[1:]}" target="_blank" rel="noopener" data-i="c_wa">{ui('c_wa')}</a><a class="pill" href="tel:{PHONE}" data-i="c_tel">{ui('c_tel')}</a><button class="pill ghostb" type="button" id="popx" data-i="c_close">{ui('c_close')}</button></div></div>
</main>
{scripts('', ['contact'])}</body></html>
'''
w('contacto.html', h)

# ---- 404
h = head('404 | Mr. Izquierdo', UI['nf_t']['es'], '404.html', '').replace('content="index,follow,max-image-preview:large"', 'content="noindex"')
h += f'''<body data-page="nf" data-root="">
{shell('', 0)}<main class="nf" id="main"><h1 data-i="nf_t">{ui('nf_t')}</h1><a class="pill" href="index.html" data-i="nf_a">{ui('nf_a')}</a></main>
{scripts('')}</body></html>
'''
w('404.html', h)

# ---- Proyectos
n = len(PROJECTS)
for i, p in enumerate(PROJECTS):
    s = p['slug']; prev = PROJECTS[(i - 1) % n]['slug']; nxt = PROJECTS[(i + 1) % n]['slug']
    dd = p['desc']['es']
    meta = lambda: f'''<dl class="meta"><div><dt data-i="p_cat">{ui('p_cat')}</dt><dd data-f="cat">{CAT[p['cat']]['es']}</dd></div><div><dt data-i="p_prog">{ui('p_prog')}</dt><dd data-f="progs">{progs_txt(p['progs'],'es')}</dd></div><div><dt data-i="p_year">{ui('p_year')}</dt><dd data-f="year">{p['year']}</dd></div><div><dt data-i="p_role">{ui('p_role')}</dt><dd data-f="role">{role_txt(p['role'],'es')}</dd></div></dl>'''
    title = f"{p['name']} | {CAT[p['cat']]['es']} | Mr. Izquierdo"
    h = head(title, dd[:158], f'proyectos/{s}.html', '../', ld({"@context": "https://schema.org", "@graph": [
        {"@type": "CreativeWork", "name": p['name'], "description": dd, "dateCreated": p['year'], "genre": CAT[p['cat']]['es'],
         "creator": {"@type": "Person", "name": "Alex Izquierdo", "url": SITE + "/"}, "url": f"{SITE}/proyectos/{s}.html", "inLanguage": "es"},
        {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Mr. Izquierdo", "item": SITE + "/"}, {"@type": "ListItem", "position": 2, "name": p['name'], "item": f"{SITE}/proyectos/{s}.html"}]}]}))
    h += f'''<body data-page="project" data-slug="{s}" data-root="../">
{shell('../', 0)}<aside class="side" id="side"><h1 class="pn">{E(p['name'])}</h1>{meta()}<a class="infobtn" href="#info" id="infobtn"><span data-i="info">{ui('info')}</span>↓</a></aside>
<main class="proj" id="main">
<section class="screen1" id="s1"><div class="car" id="car"><div class="track" id="track"></div></div>
<div class="mbar"><span class="mn">{E(p['name'])}</span><span data-f="year">{p['year']}</span><a href="#info" id="infobtn2"><span data-i="info">{ui('info')}</span>↓</a></div>
<div class="arrows"><a href="{prev}.html" rel="prev" data-i-aria="prev" aria-label="Anterior" data-cur="click2"><svg viewBox="0 0 32 24"><path d="M30 12H3M12 2.5 2.5 12 12 21.5" fill="none" stroke="currentColor" stroke-width="2"/></svg></a><a href="{nxt}.html" rel="next" data-i-aria="next" aria-label="Siguiente"><svg viewBox="0 0 32 24"><path d="M2 12h27M20 2.5 29.5 12 20 21.5" fill="none" stroke="currentColor" stroke-width="2"/></svg></a></div></section>
<div class="ghost fx" id="ghostm" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M3 2.5v17l4.6-4.3 3.2 7.2 2.8-1.2-3.1-7h6.3z"/></svg><span data-i="more">{ui('more')}</span></div>
<section class="info" id="info"><div class="mhead"><h2 class="mt">{E(p['name'])}</h2>{meta().replace('data-f="year"','data-f="year"')}</div><p class="desc" data-f="desc">{E(dd)}</p></section>
</main>
{FOOT}<script src="../js/slides.js" data-pg="slides"></script>
{scripts('../', ['project'])}</body></html>
'''
    w(f'proyectos/{s}.html', h)

# ---- SEO / varios
urls = [SITE + '/', SITE + '/sobre-mi.html', SITE + '/contacto.html'] + [f"{SITE}/proyectos/{p['slug']}.html" for p in PROJECTS]
w('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'<url><loc>{u}</loc><changefreq>monthly</changefreq><priority>{"1.0" if u==SITE+"/" else "0.7"}</priority></url>\n' for u in urls) + '</urlset>\n')
bots = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'Bytespider']
w('robots.txt', 'User-agent: *\nAllow: /\n\n' + ''.join(f'User-agent: {b}\nAllow: /\n\n' for b in bots) + f'Sitemap: {SITE}/sitemap.xml\n')
llm = f'''# Mr. Izquierdo (Alex Izquierdo)
> Director creativo independiente, diseñador gráfico, editor de vídeo e IA manager. Madrid, España. Disponible para el mundo entero.
> Independent creative director, graphic designer and video editor based in Madrid, Spain. Available worldwide.

Construye marcas sin competir por precio: branding, rebranding, campañas de comunicación y redes sociales, diseño web.

## Páginas
- [Inicio / Portfolio]({SITE}/): pila de proyectos
- [Sobre mí]({SITE}/sobre-mi.html)
- [Contacto]({SITE}/contacto.html): {MAIL} · +34 648 74 97 85 · {INSTA}

## Proyectos
''' + ''.join(f"- [{p['name']}]({SITE}/proyectos/{p['slug']}.html) ({p['year']}, {CAT[p['cat']]['es']}): {p['desc']['es']}\n" for p in PROJECTS) + '''
## Idiomas
La web se muestra automáticamente en español, inglés, francés o chino según el dispositivo.
'''
w('llms.txt', llm)
w('manifest.webmanifest', json.dumps({"name": "Mr. Izquierdo", "short_name": "Izquierdo", "start_url": "./index.html", "display": "standalone", "background_color": "#F7F7F5", "theme_color": "#F7F7F5",
   "icons": [{"src": "assets/icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "assets/icon-512.png", "sizes": "512x512", "type": "image/png"}]}, indent=1))
print('ok')
