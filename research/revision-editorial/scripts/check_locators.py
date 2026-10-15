#!/usr/bin/env python3
"""Comprueba que cada pasaje citado en la Fase 5C existe en la copia local y cae en la página impresa que se cita.
Uso (desde la raíz del proyecto): python3 research/revision-editorial/scripts/check_locators.py
Salida 0 = todos los localizadores verificados. Las copias están en research/revision-editorial/muestras/."""
import json, re, subprocess, sys
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
MUESTRAS = BASE / 'muestras'
cfg = json.loads((Path(__file__).with_name('locators.json')).read_text(encoding='utf-8'))
_cache = {}

def pdf_pages(name, mode):
    key = (name, mode)
    if key not in _cache:
        args = ['pdftotext'] + (['-layout'] if mode == 'layout' else []) + [str(MUESTRAS / name), '-']
        out = subprocess.run(args, capture_output=True, text=True, check=True).stdout
        _cache[key] = [re.sub(r'\s+', ' ', p) for p in out.split('\f')]
    return _cache[key]

def txt_flat(name):
    return re.sub(r'\s+', ' ', (MUESTRAS / name).read_text(encoding='utf-8', errors='ignore'))

bad = 0
rows = []
for it in cfg['items']:
    rid, f, rx = it['id'], it['file'], it['regex']
    flatrx = rx.replace('\\n?\\s*', '\\s*')  # el texto se compara con espacios normalizados
    if it.get('txt'):
        ok = re.search(flatrx, txt_flat(f), re.I) is not None
        rows.append((rid, f, 'frase presente' if ok else 'NO ENCONTRADA', ok)); bad += (not ok); continue
    pages = pdf_pages(f, it.get('mode', 'layout'))
    hits = [i + 1 for i, p in enumerate(pages) if re.search(flatrx, p, re.I)]
    if 'expectPdfPage' in it:
        ok = it['expectPdfPage'] in hits
        rows.append((rid, f, f'página PDF {hits} (se espera {it["expectPdfPage"]})', ok))
    else:
        printed = [it['first'] + (h - it['firstPdfPage']) for h in hits]
        ok = it['expect'] in printed
        rows.append((rid, f, f'página impresa {printed} (se espera {it["expect"]})', ok))
    bad += (not ok)
for rid, f, msg, ok in rows:
    print(('OK  ' if ok else 'FALLA'), f'{rid:24} {f[:38]:38} {msg}')
print(f'\n{len(rows) - bad}/{len(rows)} localizadores verificados')
sys.exit(1 if bad else 0)
