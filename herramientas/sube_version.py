#!/usr/bin/env python3
"""Prepara una versión nueva: pone vNNN en version.txt, const VER y los ?vNNN, y recalcula las huellas de la CSP.
Uso: python3 sube_version.py [raíz] [vNNN]   (sin vNNN, suma 1 a la de version.txt)"""
import base64, hashlib, os, re, sys
R = sys.argv[1] if len(sys.argv) > 1 else '.'
p = os.path.join(R, 'index.html'); t = open(p, encoding='utf-8').read()
v0 = open(os.path.join(R, 'version.txt')).read().strip()
v = sys.argv[2] if len(sys.argv) > 2 else f'v{int(v0[1:]) + 1}'
t = re.sub(r'const VER(\s*)=(\s*)"v\d+"', lambda m: f'const VER{m.group(1)}={m.group(2)}"{v}"', t, count=1)
t = re.sub(r'\?v\d+"', f'?{v}"', t)
hs = [base64.b64encode(hashlib.sha256(c.encode('utf-8')).digest()).decode()
      for at, c in re.findall(r'<script(?![^>]*\bsrc=)([^>]*)>(.*?)</script>', t, re.S) if 'application/json' not in at]
t = re.sub(r"script-src (?:'sha256-[A-Za-z0-9+/=]+' )+", 'script-src ' + ''.join(f"'sha256-{h}' " for h in hs), t, count=1)
open(p, 'w', encoding='utf-8').write(t); open(os.path.join(R, 'version.txt'), 'w').write(v + '\n')
print(f'{v0} → {v}; {len(hs)} huellas en la CSP')
