#!/usr/bin/env python3
"""Comprueba que una versión está lista para publicarse (no cambia nada):
- version.txt, const VER y todos los ?vNNN de index.html dicen lo mismo;
- la CSP de index.html lleva la huella sha256 de cada <script> en línea (sin src y que no sea JSON);
- las huellas SRI (integrity) de lib/ coinciden con los archivos;
- cada logo citado en index.html existe en logos/.
Uso: python3 comprueba_publicacion.py [raíz del repositorio]   · sale con código 1 si algo falla."""
import base64, hashlib, os, re, sys
R = sys.argv[1] if len(sys.argv) > 1 else '.'
t = open(os.path.join(R, 'index.html'), encoding='utf-8').read()
mal = []
v_txt = open(os.path.join(R, 'version.txt')).read().strip()
m = re.search(r'const VER\s*=\s*"(v\d+)"', t); v_js = m and m.group(1)
qs = set(re.findall(r'\?(v\d+)"', t))
if v_js != v_txt: mal.append(f'version.txt dice {v_txt} y const VER dice {v_js}')
if qs != {v_txt}: mal.append(f'los ?vNNN de index.html son {sorted(qs)} y version.txt dice {v_txt}')
csp = re.search(r'http-equiv="Content-Security-Policy" content="([^"]+)"', t).group(1)
en_csp = set(re.findall(r"'sha256-([A-Za-z0-9+/=]+)'", csp))
necesarias = set()
for at, cuerpo in re.findall(r'<script(?![^>]*\bsrc=)([^>]*)>(.*?)</script>', t, re.S):
    if 'application/json' in at: continue
    necesarias.add(base64.b64encode(hashlib.sha256(cuerpo.encode('utf-8')).digest()).decode())
if necesarias - en_csp: mal.append(f'faltan en la CSP las huellas {sorted(necesarias - en_csp)}')
if en_csp - necesarias: mal.append(f'sobran en la CSP las huellas {sorted(en_csp - necesarias)}')
for src, integ in re.findall(r'<script[^>]*\bsrc="([^"]+)"[^>]*\bintegrity="([^"]+)"', t):
    alg, h = integ.split('-', 1)
    real = base64.b64encode(hashlib.new(alg, open(os.path.join(R, src), 'rb').read()).digest()).decode()
    if real != h: mal.append(f'la huella SRI de {src} no coincide')
for f in sorted(set(re.findall(r'"(logos/[\w.-]+\.webp)"', t))):
    if not os.path.exists(os.path.join(R, f)): mal.append(f'falta {f}')
print('\n'.join(mal) if mal else f'Todo en orden para publicar la {v_txt}.')
sys.exit(1 if mal else 0)
