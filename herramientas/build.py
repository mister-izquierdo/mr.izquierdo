# -*- coding: utf-8 -*-
# Genera js/data.js y todos los HTML (es en la raíz; en/, fr/ y zh/ en su carpeta) a partir de data.py.
# Uso:  python herramientas/build.py
import json, os, html, re, datetime, hashlib
from data import *
from legal import LEGAL, ORDEN, TITULAR, FECHA, ETIQ
UI.update({'lg_' + k.replace('-', '_'): {l: LEGAL[l][k][0] for l in L} for k in ORDEN})
# el correo abre un mensaje nuevo en Gmail con la dirección ya puesta (en móvil, app.js usa la app de correo)
# Contra el correo basura: la dirección no aparece escrita en ningún HTML; va del revés en data-mail y app.js la recompone.
MAILX = MAIL[::-1]; MAILT = MAIL.replace('@', ' (at) ')
def maila(cls='', txt=None, more=''): return f'<a{cls} href="{BASE}contacto.html" data-mail="{MAILX}"{more}>{txt}</a>' if txt else f'<a{cls} href="{BASE}contacto.html" data-mail="{MAILX}" data-mt{more}>{MAILT}</a>'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
E = html.escape
TODAY = datetime.date.today().isoformat()
CUR = 'es'; BASE = '/'          # idioma y carpeta de la página que se está generando
def base_of(l): return '/' if l == 'es' else f'/{l}/'
def w(p, s):
    p = os.path.join(ROOT, p); os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf-8', newline='\n').write(s)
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
D['LINKS'] = dict(phone=PHONE, insta=INSTA, tiktok=TIKTOK)
D['RV'] = dict(api=RESENAS_API, key=TURNSTILE_KEY, maps=MAPS_RESENA); D['CF'] = ANALITICA; D['CL'] = CLARITY; D['GA'] = GA4
w('js/data.js', '/* Generado por herramientas/build.py a partir de data.py. No editar a mano. */\nwindow.D=' + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ';\n')

# ---- imágenes: se leen de js/slides.js y js/media.js para que también estén en el HTML (buscadores y carga más rápida)
def rd(p): return open(os.path.join(ROOT, p), encoding='utf-8').read()
SLIDES = {}
for _s, _l in re.findall(r"'([\w-]+)':\s*\[(.*?)\]", rd('js/slides.js').split('window.SLIDES', 1)[1].split('window.COVERS', 1)[0], re.S):
    SLIDES[_s] = re.findall(r"'([^']+)'", _l)
MEDIA = json.loads(re.search(r'window\.MEDIA=(.*);', rd('js/media.js')).group(1))
def cover(s, kind):
    for e in ('webp', 'jpg', 'png'):
        if os.path.exists(os.path.join(ROOT, 'assets/proyectos', s, f'rectangulo-{kind}.{e}')): return f'/assets/proyectos/{s}/rectangulo-{kind}.{e}'
    return ''
def alt_of(p, f, n):
    a = ALTS.get(p['slug'], {}).get(f)
    return a[CUR] if a else f"{p['name']}: {CAT[p['cat']][CUR]}, {ui('p_img')} {n}"
def weblink(slug):
    # enlace grande a la web de un proyecto, con un cursor que se acerca y lo pulsa (js/weblink.js y .wl en style.css)
    u = WEB_LINK[slug]; tx = ui('see_web'); dom = re.sub(r'^https?://|/$', '', u)
    return f'''<div class="wl"><div class="wlt"><div class="wlb"><a class="wla" href="{u}" target="_blank" rel="noopener" draggable="false" aria-label="{E(tx)}: {dom}" data-cur="click" data-cur-text="{E(tx)}"><span>{dom}</span>{ARW}</a></div></div><div class="wlc" aria-hidden="true"><b></b><svg viewBox="0 0 24 24"><path d="M3 2.5v17l4.6-4.3 3.2 7.2 2.8-1.2-3.1-7h6.3z"/></svg><span>{E(tx)}</span></div></div>'''
def files(p):
    # fichas con el resto de proyectos, detrás de la información (orden y etiqueta: FILES en data.py)
    by = {q['slug']: q for q in PROJECTS}; o = ''
    for s, k in FILES:
        if s == p['slug']: continue
        q = by[s]
        o += f'<li><a class="fi" href="{BASE}proyectos/{s}.html" data-s="{s}" data-cur="click" data-cur-text="{E(q["name"])}"><span class="fn">{E(q["name"])}</span> <small>({q["year"]})</small><span class="fc" data-i="{k}">{ui(k)}</span></a></li>\n'
    return f'<section class="files" id="files"><h2 class="sr" data-i="more_h">{ui("more_h")}</h2><ul>\n{o}</ul></section>\n'
def desc_link(p):
    # "Ver más? vozcaballa.com" al final de la descripción, en los proyectos que tienen web
    u = WEB_LINK.get(p['slug'])
    return f'<p class="dweb"><span data-i="see_more">{ui("see_more")}</span> <a href="{u}" target="_blank" rel="noopener" data-cur="click">{re.sub(r"^https?://|/$", "", u)}<i>↗</i></a></p>' if u else ''
def tiles(p):
    if p['slug'] in STILL:   # imagen fija: cada pantalla descarga solo la suya
        (a, aw, ah), (m, mw, mh) = STILL[p['slug']]; d = f"/assets/proyectos/{p['slug']}/"
        return f'<picture class="still"><source media="(min-width:761px) and (min-aspect-ratio:4/3)" srcset="{d}{a}" width="{aw}" height="{ah}"><img src="{d}{m}" alt="{E(ALTS[p["slug"]][a][CUR])}" width="{mw}" height="{mh}" fetchpriority="high" decoding="async" draggable="false"></picture>'
    o = ''; n = 0
    if p['slug'] in REEL:   # la carátula ya va en el HTML; las piezas las añade project.js
        k, rw, rh = REEL[p['slug']]
        o = f'<div class="tile reel" data-r="{k}" data-src="/assets/proyectos/{p["slug"]}/r" aria-hidden="true" style="aspect-ratio:{rw}/{rh}"><p class="rc">{E(p["name"])}</p><p class="rc rz" data-f="cat">{E(CAT[p["cat"]][CUR])}</p></div>'
    for f in SLIDES.get(p['slug'], []):
        d = MEDIA.get(p['slug'], {}).get(f); src = f"/assets/proyectos/{p['slug']}/{f}"
        box = f' data-k="1" style="aspect-ratio:{d[0]}/{d[1]}"' if d else ' style="aspect-ratio:auto"'
        wh = f' width="{d[0]}" height="{d[1]}"' if d else ''
        if re.search(r'\.(mp4|webm)$', f, re.I): m = f'<video src="{src}" muted loop playsinline preload="none" aria-hidden="true"{wh}></video>'
        else:
            n += 1; pri = ' fetchpriority="high"' if n == 1 and p['slug'] not in REEL else ''
            m = f'<img src="{src}" alt="{E(alt_of(p, f, n))}" decoding="async" draggable="false" loading="{"lazy" if n > 1 else "eager"}"{pri}{wh}>'
        o += f'<div class="tile" data-m="{E(f)}"{box}>{m}</div>'
    return o

# versión de cada .css/.js según su contenido: si cambia, el navegador descarga el nuevo y nunca mezcla archivos viejos con páginas nuevas
def ver(p): return f"/{p}?v={hashlib.md5(open(os.path.join(ROOT, p), 'rb').read().replace(b'\r\n', b'\n')).hexdigest()[:8]}"

def css():
    """style.css sin comentarios ni saltos, dentro de cada página: se pinta sin esperar a un segundo archivo"""
    s = re.sub(r'/\*.*?\*/', '', open(os.path.join(ROOT, 'css/style.css'), encoding='utf-8').read(), flags=re.S).replace('url(../', 'url(/')
    return ''.join(x.strip() + (' ' if x.rstrip()[-1:] not in '{};,' else '') for x in s.splitlines() if x.strip())
CSS = css(); CSSV = ver('css/style.css').split('=')[1]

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
<style data-v="{CSSV}">{CSS}</style>
{extra}</head>'''

LNAME = {'es': 'ES', 'en': 'EN', 'fr': 'FR', 'zh': '中文'}
def langs(path):
    return ''.join(f'<a href="{base_of(l)}{path}" hreflang="{l}" lang="{l}" data-l="{l}"{" aria-current=" + chr(34) + "true" + chr(34) if l == CUR else ""}>{LNAME[l]}</a>' for l in L)
def shell(idx, path='', lab='portfolio'):
    # lab: palabra de la cabecera en esa página (al navegar, app.js la cambia letra a letra)
    cur = lambda i: ' aria-current="page"' if idx == i else ''
    return f'''<header class="top" id="top"><a class="t-l" href="{BASE}" data-cur="me" aria-label="Mr. Izquierdo">Mr.</a><span class="t-rr"><span class="t-c" data-i="{lab}">{ui(lab)}</span><span class="t-r">2027</span></span></header>
<div class="topbg" id="topbg"></div>
<nav class="langs" id="langs" aria-label="Idioma">{langs(path)}</nav>
<nav class="dock" id="dock" aria-label="Principal" data-idx="{idx}"><span class="ind" id="ind"></span>
<a href="{BASE}" data-cur="land" data-i-aria="dock_home" aria-label="{E(ui('dock_home'))}"{cur(0)}><img src="/assets/emoji/house.webp" width="64" height="64" alt="" loading="lazy" fetchpriority="low" draggable="false"></a>
<a href="{BASE}portfolio.html" data-cur="proj" data-i-aria="dock_home2" aria-label="{E(ui('dock_home2'))}"{cur(1)}><img src="/assets/emoji/eyes.webp" width="64" height="64" alt="" loading="lazy" fetchpriority="low" draggable="false"></a>
<a href="{BASE}sobre-mi.html" data-cur="about" data-i-aria="dock_about" aria-label="{E(ui('dock_about'))}"{cur(2)}><img src="/assets/emoji/hand.webp" width="64" height="64" alt="" loading="lazy" fetchpriority="low" draggable="false"></a>
<a href="{BASE}contacto.html" data-cur="contact" data-i-aria="dock_contact" aria-label="{E(ui('dock_contact'))}"{cur(3)}><img src="/assets/emoji/phone.webp" width="64" height="64" alt="" loading="lazy" fetchpriority="low" draggable="false"></a></nav>
'''
def scripts(more=()):
    return f'<script src="{ver("js/data.js")}" defer></script>\n<script src="{ver("js/app.js")}" defer></script>\n<script src="{ver("js/sound.js")}" defer></script>\n' + ''.join(f'<script src="{ver(f"js/{m}.js")}" data-pg="{m}" defer></script>\n' for m in more)
ARW = '<i aria-hidden="true"><svg viewBox="0 0 10 10"><path d="M.8 9.2 9.2.8M2.4.8h6.8v6.8"/></svg></i>'
STAR = '<svg viewBox="0 0 100 96" aria-hidden="true"><path d="M50 3 61.5 37 97.5 37.5 68.7 59 79.4 93.3 50 72.5 20.6 93.3 31.3 59 2.5 37.5 38.5 37Z"/></svg>'
def RVF(): return f'<br><a href="{BASE}resenas.html" data-i="r_h">{ui("r_h")}</a>' if RESENAS_API else ''
def legal_links(ks, sep): return sep.join(f'<a href="{BASE}{k}.html" data-i="lg_{k.replace("-", "_")}">{ui("lg_" + k.replace("-", "_"))}</a>' for k in ks)
def legal_page(k):
    """Una página legal. Los textos y tus datos están en legal.py"""
    n, title, desc, secs = LEGAL[CUR][k]; et = ETIQ[CUR]; url = f'{SITE}{BASE}{k}.html'; body = ''
    datos = [('nombre', E(TITULAR['nombre'])), ('marca', 'Mr. Izquierdo'), ('nif', E(TITULAR['nif'])), ('direccion', E(TITULAR['direccion']) or ui('f_4').split('<br>')[0]), ('act', et['act_v']), ('correo', maila()), ('tel', f'<a href="tel:{PHONE}">+34 648 74 97 85</a>')]
    def par(x):
        if x == '{titular}': return '<dl>' + ''.join(f'<div><dt>{et[a]}</dt><dd>{v}</dd></div>' for a, v in datos if v) + '</dl>'
        if x == '{boton}': return f'<p><button type="button" class="spill" data-ck data-cur="click"><span>{et["ajustar"]}</span></button></p>'
        x = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', E(x, quote=False))
        x = re.sub(r'\[(.+?)\]\((.+?)\)', lambda m: f'<a href="{m[2]}" target="_blank" rel="noopener">{m[1]}</a>' if m[2].startswith('http') else f'<a href="{BASE}{m[2]}">{m[1]}</a>', x)
        return '<p>' + x.replace('{correo}', maila()) + '</p>'
    for t, ps in secs: body += f'<section class="lgs"><h2>{E(t, quote=False)}</h2><div>{"".join(par(x) for x in ps)}</div></section>\n'
    nav = ''.join(f'<a class="spill" href="{BASE}{q}.html" data-cur="click"{" aria-current=" + chr(34) + "page" + chr(34) if q == k else ""}><span>{LEGAL[CUR][q][0]}</span></a>' for q in ORDEN)
    h = head(title, desc, k + '.html', ld(ctx({"@type": "WebPage", "name": n, "url": url, "inLanguage": CUR, "publisher": {"@id": SITE + "/#negocio"}}, business(), person())))
    h += f'''<body data-page="legal" data-root="/">
{shell(3, k + '.html', 'lg_h')}<main class="lg" id="main"><h1 class="rvt">{n}</h1><nav class="spills" aria-label="{ui('lg_h')}">{nav}</nav>
{body}<p class="lgf">{et['fecha']}: {FECHA[CUR]}. {et['manda']}</p></main>
{foot()}{scripts()}</body></html>
'''
    w(out(k + '.html'), h)
def reviews(h):
    # reseñas detrás de las fichas: las trae js/resenas.js. Cada estrella lleva a escribir una con esa nota ya puesta
    if not RESENAS_API: return ''
    st = ''.join(f'<a href="{BASE}resenas.html?e={i}#escribir" data-cur="click" data-cur-text="{i} {E(ui("r_stars" if i > 1 else "r_star"))}" aria-label="{E(ui("r_cta"))}: {i} {E(ui("r_stars" if i > 1 else "r_star"))}">{STAR}</a>' for i in range(1, 6))
    return f'''<section class="rv" id="resenas"{'' if h == 1 else ' data-max="3"'}><div class="rvh"><h{h} class="rvt" data-i="r_h">{ui('r_h')}</h{h}><p class="rvn" id="rvn"></p></div>
<div class="rvs" id="rvs">{st}</div>
<ul class="rvl" id="rvl"></ul><p class="rve" id="rve" role="status"></p>
<p class="rvb"><a class="fi rvc" href="{BASE}resenas.html#escribir" data-cur="click"><span class="fn" data-i="r_cta">{ui('r_cta')}</span>{ARW}</a></p></section>
'''
def foot():
    # pastillas de servicios sobre el nombre: textos en data.py (fp_*), posición en style.css (.fp-*)
    pills = ''.join(f'<a class="fp fp-{k}" href="{BASE}{SERVICE_PAGE[k]}" data-cur="click"><span data-i="fp_{k}">{ui("fp_" + k)}</span>{ARW}</a>' for k in ('brand', 'rrss', 'camp', 'web'))
    return f'''<footer class="foot" id="foot"><div class="fhead"><div class="fbig" id="fbig" data-cur="me" aria-hidden="true">Izquierdo</div><nav class="fps" data-i-aria="f_h2" aria-label="{E(ui('f_h2'))}">{pills}</nav></div>
<div class="flinks"><a href="https://wa.me/{PHONE[1:]}" target="_blank" rel="noopener">Whatsapp{ARW}</a><a href="{INSTA}" target="_blank" rel="noopener">Instagram{ARW}</a><a href="{TIKTOK}" target="_blank" rel="noopener">TikTok{ARW}</a>{maila(txt="E-mail" + ARW)}</div>
<div class="fcols"><div><h2 data-i="f_h1">{ui('f_h1')}</h2><p data-ih="f_1">{ui('f_1')}</p></div><div><h2 data-i="f_h2">{ui('f_h2')}</h2><p data-ih="f_2">{ui('f_2')}</p></div><div><h2 data-i="f_h3">{ui('f_h3')}</h2><p>{maila()}<br><a href="tel:{PHONE}">+34 648 74 97 85</a><br><a href="{INSTA}" target="_blank" rel="noopener">Instagram</a>{RVF()}{'<br><button type="button" class="ckb" data-ck data-i="ck_f">' + ui('ck_f') + '</button>' if CLARITY or GA4 else ''}</p></div><div><h2 data-i="f_h4">{ui('f_h4')}</h2><p data-ih="f_4">{ui('f_4')}</p><p class="fleg">{legal_links(ORDEN, '<br>')}</p></div></div></footer>
'''
def person():
    return {"@type": "Person", "@id": SITE + "/#alex", "name": "Alex Izquierdo", "alternateName": "Mr. Izquierdo", "jobTitle": JOB[CUR],
          "url": SITE + "/", "telephone": "+34 648 74 97 85", "sameAs": [INSTA, TIKTOK],
          "address": {"@type": "PostalAddress", "addressLocality": "Madrid", "postalCode": "28015", "addressCountry": "ES"},
          "knowsAbout": ["Branding", "Rebranding", "Social media campaigns", "Graphic design", "Web design", "Video editing"]}
def business():
    cat = [{"@type": "Offer", "itemOffered": {"@type": "Service", "name": UI['s_' + k][CUR], "description": UI['s_' + k + '_d'][CUR],
            **({"url": SITE + BASE + SERVICE_PAGE[k]} if k in SERVICE_PAGE else {})}} for k, _ in SERVICES]
    return {"@type": "ProfessionalService", "@id": SITE + "/#negocio", "name": "Mr. Izquierdo", "alternateName": "Alex Izquierdo",
            "description": UI['d_home'][CUR], "url": SITE + BASE, "image": SITE + "/assets/og-image.jpg", "logo": SITE + "/assets/icon-512.png",
            "telephone": "+34 648 74 97 85", "sameAs": [INSTA, TIKTOK, MAPS], "hasMap": MAPS, "founder": {"@id": SITE + "/#alex"},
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
        hh = f'<h3 data-i="s_{k}">{ui("s_"+k)}</h3>'
        if k in SERVICE_PAGE: hh = f'<h3><a href="{BASE}{SERVICE_PAGE[k]}" data-cur="click"><span data-i="s_{k}">{ui("s_"+k)}</span><i>↗</i></a></h3>'
        s += f'''<article class="sv">{hh}<p class="sd" data-i="s_{k}_d">{ui('s_'+k+'_d')}</p><p class="si"><b data-i="s_inc">{ui('s_inc')}</b><span data-i="s_{k}_i">{ui('s_'+k+'_i')}</span></p><a class="spill" href="{BASE}proyectos/{slug}.html" data-cur="click"><span><span data-i="s_ex">{ui('s_ex')}</span>: {E(pj['name'])}</span><i>↗</i></a></article>\n'''
    return s
def mk(s): return re.sub(r'\[\[(.*?)\]\]', r'<mark class="sm">\1</mark>', s)
def ab(k): return mk(ui(k))

def service_page(key):
    """Página de un servicio. Textos en data.py -> SERVICE_DATA (BRAND, WEB, RRSS, CAMP)."""
    S = SERVICE_DATA[key]; pg = SERVICE_PAGE[key]; b = lambda k: S[k][CUR]; by = {p['slug']: p for p in PROJECTS}; url = f'{SITE}{BASE}{pg}'
    if 'link' in S: media = weblink(S['link'])
    elif 'video' in S:   # vídeo de un proyecto; el primer fotograma está en assets/posters/<proyecto>.webp
        vsl, vfn = S['video']; ialt = ''
        media = f'<video autoplay muted loop playsinline preload="auto" poster="/assets/posters/{vsl}.webp" aria-hidden="true" tabindex="-1" disablepictureinpicture><source src="/assets/proyectos/{vsl}/{vfn}" type="video/mp4"></video>'
    else:
        isl, ifn = S['img']; iw, ih = MEDIA.get(isl, {}).get(ifn) or (2200, 1361); ialt = S['alt'][CUR] if 'alt' in S else ALTS[isl][ifn][CUR]
        mv = f'/assets/movil/{isl}-{ifn[:-5]}'   # versión para el móvil (900 px de ancho): assets/movil/<proyecto>-<foto>.avif y .webp
        src = ''.join(f'<source media="(max-width:760px)" type="image/{x}" srcset="{mv}.{x}">' for x in ('avif', 'webp') if os.path.exists(ROOT + mv + '.' + x))
        media = f'<picture>{src}<img src="/assets/proyectos/{isl}/{ifn}" alt="{E(ialt)}" width="{iw}" height="{ih}" fetchpriority="high" decoding="async" draggable="false"></picture>'
    more = ''.join(f'<a class="spill" href="{BASE}{SERVICE_PAGE[k]}" data-cur="click"><span>{E(ui("s_" + k))}</span><i>↗</i></a>' for k, _ in SERVICES if k != key)
    items = ''
    for ti, tx, sl in S['items']:
        ex = f'''<a class="spill" href="{BASE}proyectos/{sl}.html" data-cur="click"><span>{ui('s_ex')}: {E(by[sl]['name'])}</span><i>↗</i></a>''' if sl else ''
        items += f'<article class="sv"><h3>{E(ti[CUR])}</h3><p class="sd">{E(tx[CUR])}</p>{ex}</article>\n'
    pj = ''
    for sl in S['projects']:
        p = by[sl]
        pj += f'''<a href="{BASE}proyectos/{sl}.html" data-cur="click" data-cur-text="{E(p['name'])}"><img src="{cover(sl, 'vertical')}" alt="" loading="lazy" decoding="async" draggable="false"><span>{E(p['name'])}<i>↗</i></span><small>{E(PSEO[sl][0][CUR])}</small></a>\n'''
    fq = ''.join(f'<article class="sv"><h3>{E(q[CUR])}</h3><p class="sd">{E(a[CUR])}</p></article>\n' for q, a in S['faq'])
    h = head(b('m'), b('d'), pg, ld(ctx(person(), business(),
        {"@type": "Service", "@id": url + "#servicio", "name": b('h1'), "serviceType": S['type'], "description": b('d'), "url": url, "provider": {"@id": SITE + "/#negocio"}, "areaServed": {"@type": "City", "name": "Madrid"}},
        {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Mr. Izquierdo", "item": SITE + BASE}, {"@type": "ListItem", "position": 2, "name": ui('s_title'), "item": SITE + BASE + "sobre-mi.html"}, {"@type": "ListItem", "position": 3, "name": ui("s_" + key), "item": url}]})))
    if 'img' in S and 'link' not in S and 'video' not in S and os.path.exists(ROOT + mv + '.avif'): h = h.replace('<link rel="preload"', f'<link rel="preload" as="image" type="image/avif" href="{mv}.avif" media="(max-width:760px)" fetchpriority="high">\n<link rel="preload"', 1)
    h += f'''<body data-page="service" data-root="/">
{shell(2, pg, 's_title')}<main class="about" id="main">
<div class="vid{' ' + S['cls'] if S.get('cls') else ''}">{media}</div>
<div class="txt">
<section class="s"><h1 class="stt">{b('h1')}</h1><p class="big" data-sel>{mk(b('p1'))}</p></section>
<section class="s s3b"><h2 class="stt">{b('inc')}</h2><div class="sgrid">
{items}</div></section>
<section class="s s3b"><h2 class="stt">{b('pj')}</h2><div class="bgrid">
{pj}</div></section>
<section class="s s3b"><h2 class="stt">{b('fq')}</h2><div class="sgrid one">
{fq}</div></section>
<section class="s smore"><h2 class="stt">{ui('s_more')}</h2><p class="spills">{more}</p></section>
<section class="s s4"><nav class="alinks"><a href="{BASE}contacto.html"><span data-i="a_write">{ui('a_write')}</span><i>↗</i></a><a href="{BASE}portfolio.html"><span data-i="a_proj">{ui('a_proj')}</span><i>↗</i></a></nav></section>
</div></main>
{foot()}{scripts(['about'] + (['weblink'] if 'link' in S else []))}</body></html>
'''
    w(out(pg), h)

def gen_lang(l):
    global CUR, BASE
    CUR = l; BASE = base_of(l)
    # ---- Portada
    h = head(ui('m_home'), ui('d_home'), '', ld(ctx(person(), business(), {"@type": "WebSite", "name": "Mr. Izquierdo", "url": SITE + "/", "inLanguage": L})), theme='#111111')
    # apertura: solo al abrir o recargar la web (no al volver a la portada), y nunca para buscadores, ahorro de datos o movimiento reducido
    h = h.replace('</head>', '''<script>(function(d,n){try{var t=(performance.getEntriesByType('navigation')[0]||{}).type,s=sessionStorage;if(n.webdriver||/bot|crawl|spider|slurp|lighthouse|pagespeed|headless|facebookexternalhit|preview/i.test(n.userAgent)||(n.connection&&n.connection.saveData)||matchMedia('(prefers-reduced-motion:reduce)').matches||(s.izq_in&&t!=='reload'))return;d.classList.add('intro');var a=window.__intro=[],g=window.__introGo=function(){if(a.length)return;var p=innerWidth>innerHeight?'pc':'movil';[5,6,2,1,7,3,4,8,9].forEach(function(k,i){var m=new Image();m.decoding='async';m.fetchPriority=i<1?'high':'low';m.src='/assets/inicio/'+p+'-'+k+'.webp';a.push(m)})};requestAnimationFrame(function(){setTimeout(g)});setTimeout(function(){if(!window.__introOn)d.classList.remove('intro')},6000)}catch(e){}})(document.documentElement,navigator)</script></head>''')
    h += f'''<body data-page="land" data-root="/">
{shell(0)}<main class="land" id="main"><h1 class="sr" data-i="h1_home">{ui('h1_home')}</h1>
<section class="lb lb1"><a class="lpill" href="{BASE}sobre-mi.html#servicios" data-cur="click"><span data-i="l_btn1">{ui('l_btn1')}</span><i>↗</i></a>
<p class="lt"><span data-i="l_q1">{ui('l_q1')}</span><br><span data-i="l_a1">{ui('l_a1')}</span></p></section>
<button class="lscroll" id="lscroll" type="button" data-cur="click"><span data-i="l_scroll">{ui('l_scroll')}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v17M5 13.5 12 20.5 19 13.5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>
<section class="lb lb2"><a class="lpill" href="{BASE}portfolio.html" data-cur="click"><span data-i="a_proj">{ui('a_proj')}</span><i>↗</i></a>
<p class="lt"><span data-i="l_q2">{ui('l_q2')}</span><br><span class="lpc" data-i="l_a2">{ui('l_a2')}</span><span class="lmo" data-i="l_a2m">{ui('l_a2m')}</span></p></section>
<div class="opn" id="opn" aria-hidden="true"><p class="im">Mr.</p><p class="ib"><span data-i="portfolio">{ui('portfolio')}</span><span>2027</span></p><p class="int"><span data-i="l_role">{ui('l_role')}</span><br>Alex Izquierdo</p><i class="ist"></i><i class="ix"></i></div>
</main>
{scripts(['land'])}</body></html>
'''
    w(out('index.html'), h)

    # ---- Proyectos (pila)
    cards = ''
    for k, p in enumerate(PROJECTS):
        s = p['slug']; pri = ' fetchpriority="high"' if k == 0 else ' fetchpriority="low"' if k > 5 else ''
        cards += f'<a class="card" href="{BASE}proyectos/{s}.html" data-cur="click" data-cur-text="{E(p["name"])}" data-s="{s}"><picture><source media="(max-width:760px)" srcset="{cover(s, "vertical")}"><img src="{cover(s, "horizontal")}" alt="{E(p["name"])}: {E(PSEO[s][0][CUR])}" decoding="async" draggable="false"{pri}></picture></a>\n'
    h = head(ui('m_port'), ui('d_port'), 'portfolio.html', ld(ctx(person(), {"@type": "CollectionPage", "name": ui('m_port'), "url": SITE + BASE + "portfolio.html"},
       {"@type": "ItemList", "name": ui('dock_home2'), "itemListElement": [{"@type": "ListItem", "position": p['n'], "url": f"{SITE}{BASE}proyectos/{p['slug']}.html", "name": p['name']} for p in PROJECTS]})))
    h += f'''<body data-page="home" data-root="/">
{shell(1, 'portfolio.html', 'dock_home2')}<main class="home" id="main"><h1 class="sr" data-i="h1_port">{ui('h1_port')}</h1>
<div class="stack" id="stack">
{cards}</div>
<div class="ghost" id="ghost" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M3 2.5v17l4.6-4.3 3.2 7.2 2.8-1.2-3.1-7h6.3z"/></svg><span data-i="click">{ui('click')}</span></div></main>
{scripts(['slides', 'home'])}</body></html>
'''
    w(out('portfolio.html'), h)

    # ---- Sobre mí
    h = head(ui('m_about'), ui('d_about'), 'sobre-mi.html', ld(ctx(person(), business(), {"@type": "AboutPage", "url": SITE + BASE + "sobre-mi.html", "mainEntity": {"@id": SITE + "/#alex"}})))
    h += f'''<body data-page="about" data-root="/">
{shell(2, 'sobre-mi.html', 'dock_about')}<main class="about" id="main">
<div class="vid" data-cur="me"><video autoplay muted loop playsinline preload="auto" poster="/assets/sobre.jpg" aria-hidden="true" tabindex="-1" disablepictureinpicture><source src="/assets/sobre.mp4" type="video/mp4"></video></div>
<div class="txt">
<section class="s"><h1 class="sr">Alex Izquierdo (Mr. Izquierdo)</h1><p class="big" data-sel data-ih="ab1">{ab('ab1')}</p></section>
<section class="s"><p class="big" data-sel data-ih="ab2">{ab('ab2')}</p></section>
<section class="s"><p class="big" data-sel data-ih="ab3">{ab('ab3')}</p></section>
<section class="s s3b"><h2 class="stt" data-i="s_title">{ui('s_title')}</h2><div class="sgrid" id="servicios">
{serv_html()}</div></section>
<section class="s s4"><nav class="alinks"><a href="{BASE}contacto.html"><span data-i="a_write">{ui('a_write')}</span><i>↗</i></a><a href="{BASE}portfolio.html"><span data-i="a_proj">{ui('a_proj')}</span><i>↗</i></a></nav>
<canvas id="ring" role="img" aria-label="Ceuta · BAY · Striped 95 · DEWE · U-tad"></canvas></section>
</div></main>
{foot()}{scripts(['about'])}</body></html>
'''
    w(out('sobre-mi.html'), h)

    for k, _ in SERVICES: service_page(k)

    # ---- Contacto
    h = head(ui('m_contact'), ui('d_contact'), 'contacto.html', ld(ctx(person(), {"@type": "ContactPage", "url": SITE + BASE + "contacto.html", "mainEntity": {"@id": SITE + "/#alex"}})))
    h += f'''<body data-page="contact" data-root="/">
{shell(3, 'contacto.html', 'dock_contact')}<main class="contact" id="main"><h1 class="sr">{ui('dock_contact')} · Mr. Izquierdo</h1>
<div class="tel" aria-hidden="true"><video id="telv" autoplay muted loop playsinline preload="auto" disablepictureinpicture tabindex="-1"><source src="/assets/tel.webm" type="video/webm"></video></div>
<div class="cb"><p class="lab" data-i="c_call">{ui('c_call')}</p><button class="big" id="phoneBtn" type="button" aria-haspopup="dialog">{PHONE_TXT}</button></div>
<div class="cb"><p class="lab" data-i="c_write">{ui('c_write')}</p>{maila(' class="big"')}</div>
<div class="pop" id="pop" role="dialog" aria-modal="true" hidden><div class="pop-in"><a class="pill" href="https://wa.me/{PHONE[1:]}" target="_blank" rel="noopener" data-i="c_wa">{ui('c_wa')}</a><a class="pill" href="tel:{PHONE}" data-i="c_tel">{ui('c_tel')}</a><button class="pill ghostb" type="button" id="popx" data-i="c_close">{ui('c_close')}</button></div></div>
<p class="cleg">{legal_links(['aviso-legal', 'privacidad', 'cookies', 'contratacion'], ' ')}</p>
</main>
{scripts(['contact'])}</body></html>
'''
    w(out('contacto.html'), h)

    # ---- Reseñas
    if RESENAS_API:
        h = head(ui('m_rev'), ui('d_rev'), 'resenas.html', ld(ctx(person(), business(), {"@type": "WebPage", "name": ui('m_rev'), "url": SITE + BASE + "resenas.html", "about": {"@id": SITE + "/#negocio"}})))
        rad = ''.join(f'<label data-cur="click" data-cur-text="{i} {E(ui("r_stars" if i > 1 else "r_star"))}"><input class="sr" type="radio" name="e" value="{i}" aria-label="{i} {E(ui("r_stars" if i > 1 else "r_star"))}">{STAR}</label>' for i in range(1, 6))
        h += f'''<body data-page="reviews" data-root="/">
{shell(2, 'resenas.html', 'r_h')}<main class="rvp" id="main">{reviews(1)}
<form class="rf" id="escribir" novalidate><h2 class="rvt" data-i="r_cta">{ui('r_cta')}</h2>
<fieldset class="rvs rfs"><legend class="sr" data-i="r_q">{ui('r_q')}</legend>{rad}</fieldset>
<label class="rfl"><span data-i="r_name">{ui('r_name')}</span><input name="nombre" type="text" maxlength="60" autocomplete="name" required></label>
<label class="rfl"><span data-i="r_proj">{ui('r_proj')}</span><input name="proyecto" type="text" maxlength="60" autocomplete="organization"></label>
<label class="rfl"><span data-i="r_text">{ui('r_text')}</span><textarea name="texto" rows="3" maxlength="1000" required></textarea></label>
<label class="rfw" aria-hidden="true">Web<input name="web" type="text" tabindex="-1" autocomplete="off"></label>
<p class="rfk" id="rfk"><span data-i="r_ok">{ui('r_ok')}</span> <a href="{BASE}privacidad.html" data-i="lg_privacidad">{ui('lg_privacidad')}</a></p>
<div id="rft"></div><p class="rfe" id="rfe" role="alert"></p>
<button class="fi rfb" type="submit" aria-describedby="rfk" data-cur="click"><span class="fn" id="rfb" data-i="r_send">{ui('r_send')}</span>{ARW}</button>
<p class="rfg"><a href="{MAPS_RESENA}" target="_blank" rel="noopener" data-cur="click"><span data-i="r_or">{ui('r_or')}</span>{ARW}</a></p></form></main>
{foot()}{scripts(['resenas'])}</body></html>
'''
        w(out('resenas.html'), h)

    # ---- Proyectos
    for p in PROJECTS:
        s = p['slug']
        dd = p['desc'][CUR]; catn = CAT[p['cat']][CUR]; st, sd = PSEO[s][0][CUR], PSEO[s][1][CUR]
        cat_html = f'<a href="{BASE}{SERVICE_PAGE[CAT_SERVICE[p['cat']]]}" data-f="cat">{catn}</a>' if p['cat'] in CAT_SERVICE else f'<span data-f="cat">{catn}</span>'
        colon = '：' if CUR == 'zh' else ' : ' if CUR == 'fr' else ': '
        meta = f'''<dl class="meta"><div><dt data-i="p_cat">{ui('p_cat')}</dt><dd>{cat_html}</dd></div><div><dt data-i="p_prog">{ui('p_prog')}</dt><dd data-f="progs">{progs_txt(p['progs'], CUR)}</dd></div><div><dt data-i="p_year">{ui('p_year')}</dt><dd data-f="year">{p['year']}</dd></div><div><dt data-i="p_role">{ui('p_role')}</dt><dd data-f="role">{role_txt(p['role'], CUR)}</dd></div></dl>'''
        title = f"{p['name']}{colon}{st} | Mr. Izquierdo"
        purl = f"{SITE}{BASE}proyectos/{s}.html"
        h = head(title, sd, f'proyectos/{s}.html', ld(ctx(
            {"@type": "CreativeWork", "name": p['name'], "description": dd, "dateCreated": p['year'], "genre": catn, "image": f"{SITE}/{og_for(s)}",
             "creator": {"@type": "Person", "@id": SITE + "/#alex", "name": "Alex Izquierdo", "alternateName": "Mr. Izquierdo", "url": SITE + "/"}, "url": purl, "inLanguage": CUR},
            {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Mr. Izquierdo", "item": SITE + BASE},
              {"@type": "ListItem", "position": 2, "name": ui('dock_home2'), "item": SITE + BASE + "portfolio.html"},
              {"@type": "ListItem", "position": 3, "name": p['name'], "item": purl}]})), og=og_for(s))
        h += f'''<body data-page="project" data-slug="{s}" data-root="/">
{shell(1, f'proyectos/{s}.html')}<main class="proj" id="main">
<div class="sheet">
<div class="sidew"><aside class="side" id="side"><h1 class="pn">{E(p['name'])}<span class="sr">{colon}{E(st)}</span></h1>{meta}<a class="infobtn" href="#info" id="infobtn"><span data-i="info">{ui('info')}</span>↓</a></aside></div>
<section class="screen1" id="s1"><div class="car" id="car"><div class="track" id="track">{tiles(p)}</div></div></section>
<div class="ghost fx" id="ghostm" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M3 2.5v17l4.6-4.3 3.2 7.2 2.8-1.2-3.1-7h6.3z"/></svg><span data-i="more">{ui('more')}</span></div>
<section class="info" id="info"><div class="mhead"><h2 class="mt">{E(p['name'])}</h2>{meta}</div><p class="desc" data-f="desc">{E(dd)}</p>{desc_link(p)}</section>
</div>
{files(p)}{reviews(2)}</main>
{foot()}<script src="{ver('js/slides.js')}" data-pg="slides"></script>
<script src="{ver('js/media.js')}" data-pg="media"></script>
{scripts(['project'] + (['resenas'] if RESENAS_API else []))}</body></html>
'''
        w(out(f'proyectos/{s}.html'), h)

    for k in ORDEN: legal_page(k)

for l in L: gen_lang(l)

# ---- 404 (solo en la raíz; no se indexa)
CUR = 'es'; BASE = '/'
h = head('Página no encontrada (404) | Mr. Izquierdo', 'Esta página no existe o ha cambiado de sitio. Vuelve al portfolio de Mr. Izquierdo, director creativo y diseñador gráfico en Madrid.', '404.html', noindex=True)
h += f'''<body data-page="nf" data-root="/">
{shell(0)}<main class="nf" id="main"><h1 class="sr">404</h1><div class="nfn" aria-hidden="true"><span>4</span><a class="nfo" id="nfo" href="/portfolio.html" tabindex="-1" data-cur="proj"></a><span>4</span></div>
<p class="nft"><span data-i="nf_t">{ui('nf_t')}</span> <span data-i="nf_b">{ui('nf_b')}</span></p>
<nav class="nfl"><a class="fi" href="/" data-root="" data-cur="land"><span class="fn" data-i="nf_a">{ui('nf_a')}</span></a><a class="fi" href="/portfolio.html" data-cur="proj"><span class="fn" data-i="dock_home2">{ui('dock_home2')}</span></a><a class="fi" href="/contacto.html" data-cur="contact"><span class="fn" data-i="dock_contact">{ui('dock_contact')}</span></a></nav></main>
{scripts(['nf'])}</body></html>
'''
w('404.html', h)

# ---- SEO / varios
pages = ['', 'portfolio.html', 'sobre-mi.html'] + list(SERVICE_PAGE.values()) + ['contacto.html'] + (['resenas.html'] if RESENAS_API else []) + [f"proyectos/{p['slug']}.html" for p in PROJECTS] + [k + '.html' for k in ORDEN]
def alts(pg): return ''.join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{SITE}{base_of(l)}{pg}"/>' for l in L) + f'<xhtml:link rel="alternate" hreflang="x-default" href="{SITE}/{pg}"/>'
sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
for l in L:
    for pg in pages:
        pr = '1.0' if pg == '' and l == 'es' else '0.8' if pg in ('', 'portfolio.html', 'sobre-mi.html', *SERVICE_PAGE.values()) else '0.2' if pg[:-5] in ORDEN else '0.7'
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
- [Contacto]({SITE}/contacto.html): {MAILT} · +34 648 74 97 85 · {INSTA}

## Servicios
''' + ''.join(f"- {UI['s_'+k]['es']}: {UI['s_'+k+'_d']['es']} Más: {SITE}/{SERVICE_PAGE[k]} Ejemplo: {SITE}/proyectos/{sl}.html\n" for k, sl in SERVICES) + '''
## Proyectos
''' + ''.join(f"- [{p['name']}]({SITE}/proyectos/{p['slug']}.html) ({p['year']}, {CAT[p['cat']]['es']}): {p['desc']['es']}\n" for p in PROJECTS) + f'''
## Idiomas
Español ({SITE}/), inglés ({SITE}/en/), francés ({SITE}/fr/) y chino ({SITE}/zh/).
'''
w('llms.txt', llm)
w('manifest.webmanifest', json.dumps({"name": "Mr. Izquierdo", "short_name": "Izquierdo", "start_url": "/", "display": "standalone", "background_color": "#F7F7F5", "theme_color": "#F7F7F5",
   "icons": [{"src": "/assets/icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "/assets/icon-512.png", "sizes": "512x512", "type": "image/png"}]}, indent=1))
print('ok' if TITULAR['nif'] and TITULAR['direccion'] and len(TITULAR['nombre'].split()) > 2 else 'ok, pero al aviso legal le faltan datos tuyos: nombre completo, NIF o dirección (TITULAR, en herramientas/legal.py)')
