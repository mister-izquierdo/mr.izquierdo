# -*- coding: utf-8 -*-
# Genera js/media.js (tamaño de cada imagen/vídeo de los carruseles, para que la web reserve el hueco sin esperar a que carguen)
# y assets/og/<proyecto>.jpg (imagen para compartir en redes, 1200x630). Necesita Pillow y ffprobe (ffmpeg).
# Uso:  python herramientas/medios.py   (ejecútalo cuando añadas o cambies imágenes o vídeos de un proyecto; después, build.py)
import os, glob, json, subprocess
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(ROOT, 'assets/proyectos')
M = {}
for d in sorted(glob.glob(P + '/*/')):
    slug = os.path.basename(d.rstrip('/')); M[slug] = {}
    for f in sorted(os.listdir(d)):
        fp = os.path.join(d, f); e = f.lower().rsplit('.', 1)[-1]
        if f.startswith(('rectangulo-', 'fija-', 'r')): continue   # r1.webp, r2.webp... son las piezas de la recopilación
        if e in ('webp', 'jpg', 'jpeg', 'png'):
            M[slug][f] = list(Image.open(fp).size)
        elif e in ('mp4', 'webm'):
            r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', fp], capture_output=True, text=True).stdout.strip().split(',')
            if len(r) == 2: M[slug][f] = [int(r[0]), int(r[1])]
open(os.path.join(ROOT, 'js/media.js'), 'w', encoding='utf-8').write('/* Generado por herramientas/medios.py */\nwindow.MEDIA=' + json.dumps(M, separators=(',', ':')) + ';\n')
os.makedirs(os.path.join(ROOT, 'assets/og'), exist_ok=True)
for slug in M:
    src = None
    for e in ('webp', 'jpg', 'png'):
        c = os.path.join(P, slug, 'rectangulo-horizontal.' + e)
        if os.path.exists(c): src = c; break
    if not src: continue
    im = Image.open(src).convert('RGBA'); W, H = 1200, 630; pad = 50
    k = min((W - 2 * pad) / im.width, (H - 2 * pad) / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    bg = Image.new('RGB', (W, H), (247, 247, 245)); bg.paste(im, ((W - im.width) // 2, (H - im.height) // 2), im)
    bg.save(os.path.join(ROOT, 'assets/og', slug + '.jpg'), quality=82, optimize=True)
print('media.js y og listos:', sum(len(v) for v in M.values()), 'archivos')
