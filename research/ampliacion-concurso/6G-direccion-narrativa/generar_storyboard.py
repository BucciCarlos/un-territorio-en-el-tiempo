#!/usr/bin/env python3
"""Genera storyboard.md desde cronologia-maestra.json sin editar paquetes de origen."""
import json
from pathlib import Path
HERE = Path(__file__).resolve().parent
m = json.loads((HERE / 'cronologia-maestra.json').read_text(encoding='utf-8'))
chapters = {c['id']: c for c in m['chapters']}
lines = ['# Storyboard 6G', '', 'Storyboard de integración, no de publicación. Las fuentes se citan por paquete e ID; abrir el paquete original para el localizador, lectura efectiva, licencia y cautelas. Todos los estados permanecen pendientes y `not_approved`.', '']
for s in m['scenes']:
    c = chapters[s['chapterId']]
    lines += [f"## {s['id']} · {s['title']}", '', f"- **Capítulo / período:** {c['title']} · `{s['periodId']}` ({c['period']})", f"- **Jerarquía:** {s['tier']}; fecha: {s['date']['display']} (precisión: `{s['date']['precision']}`)", '- **Acontecimientos de origen y fuentes:**']
    for e in s['eventRefs']:
        level = 'central' if e.get('tier') == 'central' else 'secundario'
        lines.append(f"  - **{level}:** `{e['package']}:{e['id']}` — fuentes `{', '.join(e['sourceIds'])}`")
    for d in s.get('documentRefs', []):
        lines.append(f"  - **Ampliación documental:** `{d['package']}:{d['documentId']}` — fuentes `{', '.join(d['sourceIds'])}` ({d['note']})")
    lines.append(f"- **Protagonistas o actores colectivos:** {', '.join(s.get('protagonists', []))}")
    lines += [f"- **Qué debe comprender el visitante:** {s['comprehension']}", f"- **Qué aparece en el mapa / evidencia geográfica:** {s['map']['evidence']} Precisión: {s['map']['precision']}.", f"- **Movimiento de cámara:** {s['map']['camera']}", f"- **Texto principal:** {s['copy']['lead']}", f"- **Ampliación bajo demanda:** {s['copy']['expand']}", f"- **Derechos y restricciones:** {s['rights']}", f"- **Estado editorial y publicación:** {s['review']['editorial']}; historia: {s['review']['historical']}; derechos: {s['review']['rights']}; publicación: {s['review']['publication']}.", '']
lines += ['## Malvinas: diez escenas de 6E preservadas como subescenas', '', 'Las diez escenas siguen el orden original de 6E dentro de tres escenas maestras (`s18`–`s20`). La estructura mantiene el acceso destacado y permite cámara continente–archipiélago; cada paso sigue siendo candidato y hereda las restricciones, fechas, fuente y precisión de `cronologia.candidata.json`. No se mueve la cámara a un punto cuya precisión no esté verificada.', '']
for x in m['malvinasNestedScenes']:
    lines += [f"### {x['id']} — {x['title']} (`{x['sourceScene']}`)", '', f"- **Fecha / precisión:** {x['date']['display']} (`{x['date']['precision']}`).", '- **Acontecimientos y fuentes:**']
    for e in x['eventRefs']:
        lines.append(f"  - `6E:{e['id']}` — fuentes `{', '.join(e['sourceIds'])}`")
    lines += [f"- **Qué debe comprender el visitante:** {x['comprehension']}", f"- **Mapa y evidencia geográfica:** {x['map']['evidence']} Precisión: {x['map']['precision']}", f"- **Movimiento de cámara:** {x['map']['camera']}", f"- **Texto principal:** {x['copy']['lead']}", f"- **Ampliación:** {x['copy']['expand']}", f"- **Actores:** {', '.join(x['protagonists'])}", f"- **Derechos y restricciones:** {x['rights']}", f"- **Estado editorial/publicación:** editorial {x['review']['editorial']}; historia {x['review']['historical']}; geografía {x['review']['geographic']}; derechos {x['review']['rights']}; publicación {x['review']['publication']}.", '']
lines += ['', '## Capas opcionales y recursos', '', '- **Hitos culturales:** apagada por defecto; tres finales mundiales solo por activación voluntaria, sin interrumpir el recorrido territorial.', '- **Símbolos:** bandera, Marcha Patriótica y sello se incorporan en 1812–1813; consagración de la bandera en 1816; el sol y las normas posteriores aparecen como ampliaciones fechadas y diferenciadas.', '- **Recursos visuales:** no se adjunta ni propone imagen generada por IA. No hay fotografía, facsímil, mapa, grabación o partitura aprobados. Una recreación gráfica histórica requiere fuente técnica y permiso por componente.', '']
(HERE / 'storyboard.md').write_text('\n'.join(lines), encoding='utf-8')
print(f"Escrito storyboard.md: {len(m['scenes'])} escenas principales + {len(m['malvinasNestedScenes'])} subescenas Malvinas")
