# -*- coding: utf-8 -*-
# Genera js/data.js y todos los HTML (es en la raíz; en/, fr/ y zh/ en su carpeta) a partir de data.py.
# Uso:  python herramientas/build.py
import json, os, html, re, datetime
from data import *
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
E = html.escape
TODAY = datetime.date.today().isoformat()
CUR = 'es'; BASE = '/'          # idioma y carpeta de la página que se está generando
def base_of(l): return '/' if l == 'es' else f'/{l}/'
def w(p, s):
    p = os.path.join(ROOT, p); os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf-8').write(s)
def out(p): return (CUR + '/' if CUR != 'es' else '') + p
def ui(k): return UI[k][CUR]

def progs_txt(pr, l):
    o = ''; pend = False; first = True
    for x in pr:
        if x == '@and': pend = True; continue
        name = UI['ia'][l] if x == '@ia' else x
        if first: o = name; first = False
        elif pend:
            a = UI['and'][l]
            if l == 'es' and re.match(r'(?i)[ií]', name): a = 'e'
            sep = '' if l == 'zh' else ' '
            o += sep + a + sep + name if l != 'zh' else '和' + name
            pend = False
        else: o += ', ' + name
    return o
def role_txt(keys, l):
    names = [ROLE[k][l] for k in keys]
    if l == 'zh': return '、'.join(names[:-1]) + '和' + names[-1] if len(names) > 1 else names[0]
    return ', '.join(names[:-1]) + ' ' + UI['and'][l] + ' ' + names[-1]

# ---- data.js
D = dict(UI={k: v for k, v in UI.items()}, CAT=CAT, PROJECTS=[])
for p in PROJECTS:
    D['PROJECTS'].append(dict(slug=p['slug'], name=p['name'], year=p['year'], cat=CAT[p['cat']], desc=p['desc'],
        progs={l: progs_txt(p['progs'], l) for l in L}, role={l: role_txt(p['role'], l) for l in L}))
D['LINKS'] = dict(phone=PHONE, mail=MAIL, insta=INSTA, tiktok=TIKTOK)
w('js/data.js', '/* Generado por herramientas/build.py a partir de data.py. No editar a mano. */\nwindow.D=' + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ';\n')

# ---- piezas comunes (usan CUR y BASE globales)
def og_for(path_slug=None):
    if path_slug and os.path.exists(os.path.join(ROOT, 'assets/og', path_slug + '.jpg')): return f'assets/og/{path_slug}.jpg'
    return 'assets/og-image.jpg'
def head(title, desc, path, extra='', og='assets/og-image.jpg', theme='#F7F7F5', noindex=False):
    url = SITE + BASE + path
    alts = '' if noindex else ''.join(f'<link rel="alternate" hreflang="{l}" href="{SITE}{base_of(l)}{path}">\n' for l in L) + f'<link rel="alternate" hreflang="x-default" href="{SITE}/{path}">\n'
    robots = 'noindex' if noindex else 'index,follow,max-image-preview:large'
    loc = {'es': 'es_ES', 'en': 'en_US', 'fr': 'fr_FR', 'zh': 'zh_CN'}[CUR]
    return f'''<!doctype html>
<html lang="{CUR}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<meta name="author" content="Alex Izquierdo (Mr. Izquierdo)">
<meta name="robots" content="{robots}">
<meta name="theme-color" content="{theme}">
<link rel="canonical" href="{url}">
{alts}<meta property="og:type" content="website"><meta property="og:site_name" content="Mr. Izquierdo"><meta property="og:locale" content="{loc}">
<meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}">
<meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}/{og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="{SITE}/{og}">
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" href="/assets/favicon.svg" type="image/svg+xml"><link rel="icon" href="/assets/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest">
<link rel="preload" href="/fonts/inter-regular.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/css/style.css">
{extra}</head>'''

def shell(idx):
    cur = lambda i: ' aria-current="page"' if idx == i else ''
    return f'''<header class="top" id="top"><a class="t-l" href="{BASE}" data-cur="me" aria-label="Mr. Izquierdo">Mr.</a><span class="t-rr"><span class="t-c" data-i="portfolio">{ui('portfolio')}</span><span class="t-r">2027</span></span></header>
<div class="topbg" id="topbg"></div>
<div class="langs" id="langs" role="group" aria-label="Idioma"></div>
<nav class="dock" id="dock" aria-label="Principal" data-idx="{idx}"><span class="ind" id="ind"></span>
<a href="{BASE}" data-cur="land" data-i-aria="dock_home" aria-label="{E(ui('dock_home'))}"{cur(0)}><img src="/assets/emoji/house.png" width="64" height="64" alt="" draggable="false"></a>
<a href="{BASE}portfolio.html" data-cur="proj" data-i-aria="dock_home2" aria-label="{E(ui('dock_home2'))}"{cur(1)}><img src="/assets/emoji/eyes.png" width="64" height="64" alt="" draggable="false"></a>
<a href="{BASE}sobre-mi.html" data-cur="about" data-i-aria="dock_about" aria-label="{E(ui('dock_about'))}"{cur(2)}><img src="/assets/emoji/hand.png" width="64" height="64" alt="" draggable="false"></a>
<a href="{BASE}contacto.html" data-cur="contact" data-i-aria="dock_contact" aria-label="{E(ui('dock_contact'))}"{cur(3)}><img src="/assets/emoji/phone.png" width="64" height="64" alt="" draggable="false"></a></nav>
'''
def scripts(more=()):
    return '<script src="/js/data.js"></script>\n<script src="/js/app.js" defer></script>\n<script src="/js/sound.js" defer></script>\n' + ''.join(f'<script src="/js/{m}.js" data-pg="{m}" defer></script>\n' for m in more)
def foot():
    return f'''<footer class="foot" id="foot"><div class="fbig" id="fbig" data-cur="me" aria-hidden="true">Izquierdo</div>
<div class="flinks"><a href="https://wa.me/{PHONE[1:]}" target="_blank" rel="noopener">Whatsapp<i>↗</i></a><a href="{INSTA}" target="_blank" rel="noopener">Instagram<i>↗</i></a><a href="{TIKTOK}" target="_blank" rel="noopener">TikTok<i>↗</i></a><a href="mailto:{MAIL}">E-mail<i>↗</i></a></div>
<div class="fcols"><div><h2 data-i="f_h1">{ui('f_h1')}</h2><p data-ih="f_1">{ui('f_1')}</p></div><div><h2 data-i="f_h2">{ui('f_h2')}</h2><p data-ih="f_2">{ui('f_2')}</p></div><div><h2 data-i="f_h3">{ui('f_h3')}</h2><p><a href="mailto:{MAIL}">{MAIL}</a><br><a href="tel:{PHONE}">+34 648 74 97 85</a><br><a href="{INSTA}" target="_blank" rel="noopener">Instagram</a></p></div><div><h2 data-i="f_h4">{ui('f_h4')}</h2><p data-ih="f_4">{ui('f_4')}</p></div></div></footer>
'''
def person():
    return {"@type": "Person", "@id": SITE + "/#alex", "name": "Alex Izquierdo", "alternateName": "Mr. Izquierdo", "jobTitle": "Creative Director & Graphic Designer",
          "url": SITE + "/", "email": MAIL, "telephone": "+34 648 74 97 85", "sameAs": [INSTA, TIKTOK],
          "address": {"@type": "PostalAddress", "addressLocality": "Madrid", "postalCode": "28015", "addressCountry": "ES"},
          "knowsAbout": ["Branding", "Rebranding", "Social media campaigns", "Graphic design", "Web design", "Video editing"]}
def business():
    cat = [{"@type": "Offer", "itemOffered": {"@type": "Service", "name": UI['s_' + k][CUR], "description": UI['s_' + k + '_d'][CUR]}} for k, _ in SERVICES]
    return {"@type": "ProfessionalService", "@id": SITE + "/#negocio", "name": "Mr. Izquierdo", "alternateName": "Alex Izquierdo",
            "description": UI['d_home'][CUR], "url": SITE + BASE, "image": SITE + "/assets/og-image.jpg", "logo": SITE + "/assets/icon-512.png",
            "telephone": "+34 648 74 97 85", "email": MAIL, "sameAs": [INSTA, TIKTOK], "founder": {"@id": SITE + "/#alex"},
            "address": {"@type": "PostalAddress", "addressLocality": "Madrid", "postalCode": "28015", "addressCountry": "ES"},
            "areaServed": [{"@type": "City", "name": "Madrid"}, {"@type": "Country", "name": "España"}],
            "knowsLanguage": ["es", "en", "fr", "zh"], "serviceType": [UI['s_' + k][CUR] for k, _ in SERVICES],
            "hasOfferCatalog": {"@type": "OfferCatalog", "name": UI['s_title'][CUR], "itemListElement": cat}}
def ld(o): return '<script type="application/ld+json">' + json.dumps(o, ensure_ascii=False) + '</script>\n'
def ctx(*items): return {"@context": "https://schema.org", "@graph": list(items)}

SERV = ''
def serv_html():
    s = ''
    for k, slug in SERVICES:
        pj = [p for p in PROJECTS if p['slug'] == slug][0]
        s += f'''<article class="sv"><h3 data-i="s_{k}">{ui('s_'+k)}</h3><p class="sd" data-i="s_{k}_d">{ui('s_'+k+'_d')}</p><p class="si"><b data-i="s_inc">{ui('s_inc')}</b><span data-i="s_{k}_i">{ui('s_'+k+'_i')}</span></p><a class="spill" href="{BASE}proyectos/{slug}.html" data-cur="click"><span><span data-i="s_ex">{ui('s_ex')}</span>: {E(pj['name'])}</span><i>↗</i></a></article>\n'''
    return s
def ab(k): return re.sub(r'\[\[(.*?)\]\]', r'<mark class="sm">\1</mark>', ui(k))

def gen_lang(l):
    global CUR, BASE
    CUR = l; BASE = base_of(l)
    # ---- Portada
    h = head(ui('m_home'), ui('d_home'), '', ld(ctx(person(), business(), {"@type": "WebSite", "name": "Mr. Izquierdo", "url": SITE + "/", "inLanguage": L})), theme='#111111')
    h += f'''<body data-page="land" data-root="/">
{shell(0)}<main class="land" id="main"><h1 class="sr" data-i="h1_home">{ui('h1_home')}</h1>
<section class="lb lb1"><a class="lpill" href="{BASE}sobre-mi.html#servicios" data-cur="click"><span data-i="l_btn1">{ui('l_btn1')}</span><i>↗</i></a>
<p class="lt"><span data-i="l_q1">{ui('l_q1')}</span><br><span data-i="l_a1">{ui('l_a1')}</span></p></section>
<button class="lscroll" id="lscroll" type="button" data-cur="click"><span data-i="l_scroll">{ui('l_scroll')}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v17M5 13.5 12 20.5 19 13.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>
<section class="lb lb2"><a class="lpill" href="{BASE}portfolio.html" data-cur="click"><span data-i="a_proj">{ui('a_proj')}</span><i>↗</i></a>
<p class="lt"><span data-i="l_q2">{ui('l_q2')}</span><br><span class="lpc" data-i="l_a2">{ui('l_a2')}</span><span class="lmo" data-i="l_a2m">{ui('l_a2m')}</span></p></section>
</main>
{scripts(['land'])}</body></html>
'''
    w(out('index.html'), h)

    # ---- Proyectos (pila)
    cards = ''
    for p in PROJECTS:
        s = p['slug']
        cards += f'<a class="card" href="{BASE}proyectos/{s}.html" data-cur="click" data-cur-text="{E(p["name"])}" data-s="{s}"><img alt="{E(p["name"])}: {E(CAT[p["cat"]][CUR])}" decoding="async" draggable="false"></a>\n'
    h = head(ui('m_port'), ui('d_port'), 'portfolio.html', ld(ctx(person(), {"@type": "CollectionPage", "name": ui('m_port'), "url": SITE + BASE + "portfolio.html"},
       {"@type": "ItemList", "name": ui('dock_home2'), "itemListElement": [{"@type": "ListItem", "position": p['n'], "url": f"{SITE}{BASE}proyectos/{p['slug']}.html", "name": p['name']} for p in PROJECTS]})))
    h += f'''<body data-page="home" data-root="/">
{shell(1)}<main class="home" id="main"><h1 class="sr" data-i="h1_port">{ui('h1_port')}</h1>
<div class="stack" id="stack">
{cards}</div>
<div class="ghost" id="ghost" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M3 2.5v17l4.6-4.3 3.2 7.2 2.8-1.2-3.1-7h6.3z"/></svg><span data-i="click">{ui('click')}</span></div></main>
{scripts(['slides', 'home'])}</body></html>
'''
    w(out('portfolio.html'), h)

    # ---- Sobre mí
    h = head(ui('m_about'), ui('d_about'), 'sobre-mi.html', ld(ctx(person(), business(), {"@type": "AboutPage", "url": SITE + BASE + "sobre-mi.html", "mainEntity": {"@id": SITE + "/#alex"}})))
    h += f'''<body data-page="about" data-root="/">
{shell(2)}<main class="about" id="main">
<div class="vid" data-cur="me"><video autoplay muted loop playsinline preload="auto" poster="/assets/sobre.jpg" aria-hidden="true" tabindex="-1" disablepictureinpicture><source src="/assets/sobre.mp4" type="video/mp4"></video></div>
<div class="txt">
<section class="s"><h1 class="sr">Alex Izquierdo (Mr. Izquierdo)</h1><p class="big" data-sel data-ih="ab1">{ab('ab1')}</p></section>
<section class="s"><p class="big" data-sel data-ih="ab2">{ab('ab2')}</p></section>
<section class="s"><p class="big" data-sel data-ih="ab3">{ab('ab3')}</p></section>
<section class="s s3b"><h2 class="stt" data-i="s_title">{ui('s_title')}</h2><div class="sgrid" id="servicios" data-hl="s_title">
{serv_html()}</div></section>
<section class="s s4"><nav class="alinks"><a href="{BASE}contacto.html"><span data-i="a_write">{ui('a_write')}</span><i>↗</i></a><a href="{BASE}portfolio.html"><span data-i="a_proj">{ui('a_proj')}</span><i>↗</i></a></nav>
<canvas id="ring" role="img" aria-label="Ceuta · BAY · Striped 95 · DEWE · U-tad"></canvas></section>
</div></main>
{foot()}{scripts(['about'])}</body></html>
'''
    w(out('sobre-mi.html'), h)

    # ---- Contacto
    h = head(ui('m_contact'), ui('d_contact'), 'contacto.html', ld(ctx(person(), {"@type": "ContactPage", "url": SITE + BASE + "contacto.html", "mainEntity": {"@id": SITE + "/#alex"}})))
    h += f'''<body data-page="contact" data-root="/">
{shell(3)}<main class="contact" id="main"><h1 class="sr">{ui('dock_contact')} · Mr. Izquierdo</h1>
<div class="tel" aria-hidden="true"><video id="telv" autoplay muted loop playsinline preload="auto" disablepictureinpicture tabindex="-1"><source src="/assets/tel.webm" type="video/webm"></video></div>
<div class="cb"><p class="lab" data-i="c_call">{ui('c_call')}</p><button class="big" id="phoneBtn" type="button" aria-haspopup="dialog">{PHONE_TXT}</button></div>
<div class="cb"><p class="lab" data-i="c_write">{ui('c_write')}</p><a class="big" href="mailto:{MAIL}">{MAIL}</a></div>
<div class="pop" id="pop" role="dialog" aria-modal="true" hidden><div class="pop-in"><a class="pill" href="https://wa.me/{PHONE[1:]}" target="_blank" rel="noopener" data-i="c_wa">{ui('c_wa')}</a><a class="pill" href="tel:{PHONE}" data-i="c_tel">{ui('c_tel')}</a><button class="pill ghostb" type="button" id="popx" data-i="c_close">{ui('c_close')}</button></div></div>
</main>
{scripts(['contact'])}</body></html>
'''
    w(out('contacto.html'), h)

    # ---- Proyectos
    n = len(PROJECTS)
    for i, p in enumerate(PROJECTS):
        s = p['slug']; prev = PROJECTS[(i - 1) % n]['slug']; nxt = PROJECTS[(i + 1) % n]['slug']
        dd = p['desc'][CUR]; catn = CAT[p['cat']][CUR]
        meta = f'''<dl class="meta"><div><dt data-i="p_cat">{ui('p_cat')}</dt><dd data-f="cat">{catn}</dd></div><div><dt data-i="p_prog">{ui('p_prog')}</dt><dd data-f="progs">{progs_txt(p['progs'], CUR)}</dd></div><div><dt data-i="p_year">{ui('p_year')}</dt><dd data-f="year">{p['year']}</dd></div><div><dt data-i="p_role">{ui('p_role')}</dt><dd data-f="role">{role_txt(p['role'], CUR)}</dd></div></dl>'''
        title = f"{p['name']} | {catn} | Mr. Izquierdo"
        purl = f"{SITE}{BASE}proyectos/{s}.html"
        h = head(title, dd[:158], f'proyectos/{s}.html', ld(ctx(
            {"@type": "CreativeWork", "name": p['name'], "description": dd, "dateCreated": p['year'], "genre": catn, "image": f"{SITE}/{og_for(s)}",
             "creator": {"@id": SITE + "/#alex"}, "url": purl, "inLanguage": CUR},
            {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Mr. Izquierdo", "item": SITE + BASE},
              {"@type": "ListItem", "position": 2, "name": ui('dock_home2'), "item": SITE + BASE + "portfolio.html"},
              {"@type": "ListItem", "position": 3, "name": p['name'], "item": purl}]})), og=og_for(s))
        h += f'''<body data-page="project" data-slug="{s}" data-root="/">
{shell(1)}<aside class="side" id="side"><h1 class="pn">{E(p['name'])}</h1>{meta}<a class="infobtn" href="#info" id="infobtn"><span data-i="info">{ui('info')}</span>↓</a></aside>
<main class="proj" id="main">
<section class="screen1" id="s1"><div class="car" id="car"><div class="track" id="track"></div></div>
<div class="mbar"><span class="mn">{E(p['name'])}</span><span data-f="year">{p['year']}</span><a href="#info" id="infobtn2"><span data-i="info">{ui('info')}</span>↓</a></div>
<div class="arrows"><a href="{BASE}proyectos/{prev}.html" rel="prev" data-i-aria="prev" aria-label="{E(ui('prev'))}" data-cur="click2"><svg viewBox="0 0 32 24"><path d="M30 12H3M12 2.5 2.5 12 12 21.5" fill="none" stroke="currentColor" stroke-width="2"/></svg></a><a href="{BASE}proyectos/{nxt}.html" rel="next" data-i-aria="next" aria-label="{E(ui('next'))}"><svg viewBox="0 0 32 24"><path d="M2 12h27M20 2.5 29.5 12 20 21.5" fill="none" stroke="currentColor" stroke-width="2"/></svg></a></div></section>
<div class="ghost fx" id="ghostm" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M3 2.5v17l4.6-4.3 3.2 7.2 2.8-1.2-3.1-7h6.3z"/></svg><span data-i="more">{ui('more')}</span></div>
<section class="info" id="info"><div class="mhead"><h2 class="mt">{E(p['name'])}</h2>{meta}</div><p class="desc" data-f="desc">{E(dd)}</p></section>
</main>
{foot()}<script src="/js/slides.js" data-pg="slides"></script>
<script src="/js/media.js" data-pg="media"></script>
{scripts(['project'])}</body></html>
'''
        w(out(f'proyectos/{s}.html'), h)

for l in L: gen_lang(l)

# ---- 404 (solo en la raíz; no se indexa)
CUR = 'es'; BASE = '/'
h = head('404 | Mr. Izquierdo', ui('nf_t'), '404.html', noindex=True)
h += f'''<body data-page="nf" data-root="/">
{shell(0)}<main class="nf" id="main"><h1 data-i="nf_t">{ui('nf_t')}</h1><a class="pill" href="/" data-i="nf_a">{ui('nf_a')}</a></main>
{scripts()}</body></html>
'''
w('404.html', h)

# ---- SEO / varios
pages = ['', 'portfolio.html', 'sobre-mi.html', 'contacto.html'] + [f"proyectos/{p['slug']}.html" for p in PROJECTS]
def alts(pg): return ''.join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{SITE}{base_of(l)}{pg}"/>' for l in L) + f'<xhtml:link rel="alternate" hreflang="x-default" href="{SITE}/{pg}"/>'
sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
for l in L:
    for pg in pages:
        pr = '1.0' if pg == '' and l == 'es' else '0.8' if pg in ('', 'portfolio.html', 'sobre-mi.html') else '0.7'
        sm += f'<url><loc>{SITE}{base_of(l)}{pg}</loc><lastmod>{TODAY}</lastmod><changefreq>monthly</changefreq><priority>{pr}</priority>{alts(pg)}</url>\n'
w('sitemap.xml', sm + '</urlset>\n')
bots = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'Bytespider']
w('robots.txt', 'User-agent: *\nAllow: /\n\n' + ''.join(f'User-agent: {b}\nAllow: /\n\n' for b in bots) + f'Sitemap: {SITE}/sitemap.xml\n')
CUR = 'es'
llm = f'''# Mr. Izquierdo (Alex Izquierdo)
> Imagen y comunicación para negocios en Madrid. Director creativo independiente, diseñador gráfico, editor de vídeo e IA manager. Disponible para el mundo entero.
> Image and communication for businesses in Madrid. Independent creative director, graphic designer and video editor. Available worldwide.

Construye marcas sin competir por precio: branding, rebranding, campañas de comunicación, redes sociales y diseño web.

## Páginas
- [Inicio]({SITE}/): qué hago y para quién
- [Proyectos]({SITE}/portfolio.html): pila de proyectos
- [Sobre mí y servicios]({SITE}/sobre-mi.html#servicios): redes sociales, web, branding y campañas
- [Contacto]({SITE}/contacto.html): {MAIL} · +34 648 74 97 85 · {INSTA}

## Servicios
''' + ''.join(f"- {UI['s_'+k]['es']}: {UI['s_'+k+'_d']['es']} Ejemplo: {SITE}/proyectos/{sl}.html\n" for k, sl in SERVICES) + '''
## Proyectos
''' + ''.join(f"- [{p['name']}]({SITE}/proyectos/{p['slug']}.html) ({p['year']}, {CAT[p['cat']]['es']}): {p['desc']['es']}\n" for p in PROJECTS) + f'''
## Idiomas
Español ({SITE}/), inglés ({SITE}/en/), francés ({SITE}/fr/) y chino ({SITE}/zh/).
'''
w('llms.txt', llm)
w('manifest.webmanifest', json.dumps({"name": "Mr. Izquierdo", "short_name": "Izquierdo", "start_url": "/", "display": "standalone", "background_color": "#F7F7F5", "theme_color": "#F7F7F5",
   "icons": [{"src": "/assets/icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "/assets/icon-512.png", "sizes": "512x512", "type": "image/png"}]}, indent=1))
print('ok')
