#!/usr/bin/env python3
"""Logos para el correo HTML: genera correo/*.png a partir de logos/*-ancho.webp y del logotipo de la barra del PC.

- correo/<nombre>.png: cada logo ancho de logos/ (bme-vid-ancho.webp → correo/bme-vid.png), pintado como en las
  listas de la web en modo claro:
    · normal: filter: brightness(0) opacity(.82)  → negro con el 82 % de su opacidad (index.html, html.lmono … .lgb img)
    · de dos tonos (algún ticker suyo con «gris» en logos-datos): filter: grayscale(1) brightness(.8)  (… .lgb.gr img)
  Lienzo transparente de 288 × 168 px (96 × 56 a 3x), logo centrado y sin salirse de la caja, conservando la proporción.
- correo/cartera.png: el logotipo «Cartera.» de la barra del PC (crema con el punto menta), a 3x de 76 × 20 px
  (228 × 60), sacado de las dos capas en PNG del CSS de .zf-logo (la palabra y el punto).

Solo reescribe un PNG si cambian sus píxeles, y borra los de logos que ya no existen. Lo ejecuta solo
.github/workflows/logos-correo.yml cada vez que cambia algo en logos/ (o lo que este programa lee de index.html) en main.
Uso: python3 herramientas/logos_correo.py   (desde la raíz del repositorio)
"""
import base64, io, json, os, re, sys
import numpy as np
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOGOS, CORREO = os.path.join(RAIZ, 'logos'), os.path.join(RAIZ, 'correo')
CAJA = (288, 168)        # 96 × 56 px a 3x
OPACIDAD = 0.82          # brightness(0) opacity(.82)
BRILLO_GRIS = 0.8        # grayscale(1) brightness(.8)


def lee_web():
    t = open(os.path.join(RAIZ, 'index.html'), encoding='utf-8').read()
    m_datos = re.search(r'<script type="application/json" id="logos-datos">(.*?)</script>', t, re.S)   # lo que se ajusta a mano de cada logo
    if not m_datos: sys.exit('No encuentro <script id="logos-datos"> en index.html')
    empresas = json.loads(m_datos.group(1))['empresas']
    ancho = {tk: o['ancho'] for tk, o in empresas.items() if o.get('ancho')}                # ticker → logos/xxx-ancho.webp
    gris = {tk for tk, o in empresas.items() if o.get('gris')}                              # logos de dos tonos
    archivos_gris = {os.path.basename(f) for tk, f in ancho.items() if tk in gris}
    capas = []
    for pat in (r'\.zf-logo\{[^}]*?url\(data:image/png;base64,([A-Za-z0-9+/=]+)\) 3x',      # la palabra «Cartera»
                r'\.zf-logo i\{[^}]*?url\(data:image/png;base64,([A-Za-z0-9+/=]+)\) 3x'):   # el punto menta
        m = re.search(pat, t)
        if not m: sys.exit('No encuentro el logotipo de .zf-logo en index.html')
        capas.append(Image.open(io.BytesIO(base64.b64decode(m.group(1)))).convert('RGBA'))
    return archivos_gris, capas


def encaja(im):
    """Reduce el logo (recortado a lo que tiene tinta) para que quepa en la caja y lo centra en un lienzo transparente."""
    im = im.convert('RGBA')
    caja = im.getchannel('A').getbbox()
    if caja: im = im.crop(caja)
    k = min(CAJA[0] / im.width, CAJA[1] / im.height)
    w, h = max(1, min(CAJA[0], round(im.width * k))), max(1, min(CAJA[1], round(im.height * k)))
    im = im.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA')     # premultiplicado: sin halos en los bordes
    lienzo = Image.new('RGBA', CAJA, (0, 0, 0, 0))
    lienzo.paste(im, ((CAJA[0] - w) // 2, (CAJA[1] - h) // 2))
    return lienzo


def pinta(im, gris):
    a = np.asarray(im, dtype=np.float64)
    out = np.zeros_like(a)
    if gris:   # grayscale(1): luminancia con los pesos de CSS; brightness(.8): × 0,8
        y = (0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]) * BRILLO_GRIS
        out[..., 0] = out[..., 1] = out[..., 2] = y
        out[..., 3] = a[..., 3]
    else:      # brightness(0): negro; opacity(.82)
        out[..., 3] = a[..., 3] * OPACIDAD
    return Image.fromarray(np.clip(np.rint(out), 0, 255).astype(np.uint8), 'RGBA')


def guarda(im, ruta):
    """Escribe el PNG solo si no existe o si cambian sus píxeles (así no hay cambios falsos entre versiones de zlib)."""
    if os.path.exists(ruta):
        viejo = Image.open(ruta).convert('RGBA')
        if viejo.size == im.size and np.array_equal(np.asarray(viejo), np.asarray(im)): return False
    im.save(ruta, 'PNG', optimize=True)
    return True


def main():
    os.makedirs(CORREO, exist_ok=True)
    archivos_gris, (palabra, punto) = lee_web()
    hechos, cambios = set(), []
    for f in sorted(os.listdir(LOGOS)):
        if not f.endswith('-ancho.webp'): continue
        nombre = f[:-len('-ancho.webp')] + '.png'
        im = pinta(encaja(Image.open(os.path.join(LOGOS, f))), f in archivos_gris)
        if guarda(im, os.path.join(CORREO, nombre)): cambios.append(nombre)
        hechos.add(nombre)
    marca = Image.alpha_composite(palabra, punto)
    if marca.size != (228, 60): sys.exit(f'El logotipo mide {marca.size}, no 228 × 60')
    if guarda(marca, os.path.join(CORREO, 'cartera.png')): cambios.append('cartera.png')
    hechos.add('cartera.png')
    sobran = [f for f in os.listdir(CORREO) if f.endswith('.png') and f not in hechos]
    for f in sobran: os.remove(os.path.join(CORREO, f))
    print(f'{len(hechos)} PNG en correo/: {len(cambios)} nuevos o cambiados, {len(sobran)} borrados'
          + (f' ({", ".join(cambios[:8])}{"…" if len(cambios) > 8 else ""})' if cambios else ''))


if __name__ == '__main__':
    main()
