#!/usr/bin/env python3
"""Genera licencias-y-citas.md y pendientes-revision.md desde los JSON del paquete (para que los informes no contradigan a los datos).
Uso (desde la raíz del proyecto): python3 research/contenido-editorial-v2/scripts/build_docs.py"""
import json
from pathlib import Path

OUT = Path(__file__).resolve().parents[1]
jl = lambda n: json.loads((OUT / n).read_text(encoding='utf-8'))  # noqa: E731
EV, PE, SO, EX = jl('events.review.json'), jl('periods.review.json'), jl('sources.review.json'), jl('excluded.review.json')
LEC = {'texto_completo': 'texto completo', 'parcial': 'parcial', 'resumen': 'resumen', 'resumen_herramienta': 'resumen de herramienta', 'solo_cita': 'solo cita'}
USO = {'si': 'sí', 'no': 'no', 'no_aplica': 'n/a', 'pendiente_revision_juridica': 'jurídico'}
used = {i for e in EV for i in e['sourceIds']} | {i for p in PE for i in p['sourceIds']}

# ═════════ licencias-y-citas.md ═════════
rev = [s for s in SO if s['editorial']['revisionJuridica']['necesaria']]
def prio(s):
    m = s['editorial']['revisionJuridica']['motivo']
    return 0 if 'prioridad alta' in m else 1 if 'prioridad media' in m else 2
rev.sort(key=lambda s: (prio(s), s['id']))
md = ['# Licencias y citas (Fase 5H)', '',
      'Cómo trata el paquete 4C.1 las fuentes, para que **una licencia no bloquee por reflejo una referencia bibliográfica** ni se tome como permiso para reproducir textos o transformar cartografía. '
      'Nada de lo que sigue es asesoramiento jurídico: los casos dudosos están listados en §4 para revisión jurídica.', '',
      '## 1. Los cinco usos (A–E)', '',
      '| Uso | Qué es | Qué exige | Estado en el paquete |', '|---|---|---|---|',
      '| **A** Referencia bibliográfica | Citar la obra (autoría, título, publicación, localizador) | Nada: referirse a una obra no la reproduce | Todas las fuentes (`usos.referenciaBibliografica = sí`) |',
      '| **B** Información factual | Usar hechos y datos (fechas, cifras, cronologías), que no están protegidos, con atribución | Atribución; no copiar la expresión ni la selección de la obra | Todas |',
      '| **C** Cita textual breve | Frase corta entre comillas «…» con atribución y localizador | Brevedad, comillas y fuente; para obras sin licencia o restrictivas, confirmar | Solo donde se leyó el texto (`texto completo` o `parcial`) |',
      '| **D** Reproducción de contenido protegido | Texto extenso, capítulos, tablas, figuras | Licencia que lo permita y que sea compatible con el uso del atlas | **Ninguna fuente**: nada se reproduce (`no`) |',
      '| **E** Transformación y redistribución de mapas o imágenes | Recortar, redibujar, georreferenciar o redistribuir cartografía o imágenes | Licencia que permita obras derivadas y redistribución, y fuente con procedencia | **Ninguna**: el paquete no contiene mapas ni imágenes (`n/a`) |', '',
      '## 2. Reglas', '',
      '1. **Una licencia NC-ND de la publicación original no impide A ni B**: se puede citar la obra y usar sus datos factuales con atribución. **Sí impide D y E**: no se reproduce el texto ni se transforma su cartografía o sus figuras. La regla `v2-licencia-nd` exige documentar esos casos para revisión jurídica y `v2-nd-respaldo` impide usar una obra ND como respaldo principal de un hecho (solo contexto o contraste).',
      '2. **Una licencia NC-SA o CC BY-SA tampoco autoriza reproducir** por el hecho de estar declarada: aquí solo se cita y se parafrasea. Si el atlas reprodujera texto habría que revisar «no comercial» y «compartir igual» frente a la cesión del punto 13 de las bases del concurso (uso, reproducción y transformación sin límite).',
      '3. **«Sin licencia visible» no equivale a «libre»**: solo uso A, B y C; D queda en `no` (regla `v2-usos`).',
      '4. **Textos de normas** (leyes, decretos, tratados): son textos oficiales; las transcripciones de educ.ar, de bibliotecas y de Wikisource tienen licencias propias que no se revisaron: solo se parafrasean y se citan.',
      '5. **Cartografía:** no se usan ni se transforman capas del IGN ni imágenes de ninguna fuente; `autorizacionCartografica = sin_cartografia` en los 14 acontecimientos. Las copias de trabajo de la Fase 5C no se redistribuyen.',
      '6. **Dónde va la licencia en los datos:** `license` (3A) describe el uso que el atlas hace de la fuente; la licencia de la **obra** va en `editorial.licenciaObra`. Esa separación **no es un atajo para esquivar el validador 3A**: es la que corresponde a una referencia bibliográfica, y está protegida por reglas (`v2-usos`, `v2-licencia-nd`, `v2-nd-respaldo`, `v2-compat-3a`). El validador 3A rechazaría una fuente que pusiera «CC BY-NC-ND» como licencia de uso (se comprueba en `scripts/run_tests.cjs`); no rechaza una referencia declarada como tal.', '',
      '## 3. Estado por fuente', '',
      '| Id | Lectura | Licencia de la obra | A | B | C | D | E | Usada |', '|---|---|---|---|---|---|---|---|---|']
for s in SO:
    e = s['editorial']; u = e['usos']
    md.append(f"| `{s['id']}` | {LEC[e['lectura']]} | {e['licenciaObra']['name'][:70]} | {USO[u['referenciaBibliografica']]} | {USO[u['informacionFactual']]} | {USO[u['citaTextualBreve']]} | {USO[u['reproduccionTextoProtegido']]} | {USO[u['transformacionRedistribucionCartografia']]} | {'sí' if s['id'] in used else 'no'} |")
md += ['', f'## 4. Casos que necesitan revisión jurídica ({len(rev)} fuentes)', '', 'Ordenados por prioridad. Ninguno bloquea la corroboración documental; todos bloquean la **autorización de derechos** (`autorizacionDerechos = pendiente`).', '',
       '| Prioridad | Id | Licencia de la obra | Motivo |', '|---|---|---|---|']
for s in rev:
    m = s['editorial']['revisionJuridica']['motivo']
    p = 'alta' if 'prioridad alta' in m else 'media' if 'prioridad media' in m else 'baja'
    md.append(f"| {p} | `{s['id']}` | {s['editorial']['licenciaObra']['name'][:60]} | {m} |")
md += ['', '## 5. Lo que no se hizo', '',
       '- No se consultó a ningún titular de derechos ni a ninguna institución; no se solicitó permiso a nadie (IGN incluido).',
       '- No se revisó el texto de ninguna licencia más allá de lo declarado en la ficha o el pie de cada obra.',
       '- No se resolvió el alcance de la cesión del punto 13 de las bases para contenido que provenga de comunidades (decisión D-13 de 5C).']
(OUT / 'licencias-y-citas.md').write_text('\n'.join(md) + '\n', encoding='utf-8')

# ═════════ pendientes-revision.md ═════════
pm = ['# Pendientes de revisión (Fase 5H)', '',
      'Todo lo que falta antes de que algo de este paquete pueda llamarse revisado, autorizado o publicado. **Superar las pruebas automáticas no es ninguna de esas cosas.**', '',
      '## 1. Los cinco estados que no deben confundirse', '',
      '| Estado | Quién lo da | Situación hoy (14 acontecimientos y 15 períodos) |', '|---|---|---|',
      '| Corroboración documental | Lectura de fuentes (5C/5H) | 14 acontecimientos «corroborados» con reservas; Salinas Grandes «condicionado» y retenido |',
      '| Revisión editorial humana | Una persona de la edición | **Pendiente en todos** |',
      '| Revisión histórica especializada | Especialistas del período | **Pendiente en todos** |',
      '| Autorización cartográfica / de derechos | Criterio jurídico; titulares de derechos; comunidades | Sin cartografía; derechos **pendientes** |',
      '| Publicación | Decisión del equipo tras lo anterior | **No publicado** (ningún registro) |', '',
      '## 2. Revisión histórica especializada (roles, no nombres)', '',
      '| Rol | Revisa | Registros |', '|---|---|---|',
      '| Historia colonial y del Noroeste | Gran Alzamiento Diaguita; Ordenanza de Intendentes; períodos precolonial, colonial y virreinato | `alzamiento-diaguita-1630`, `ordenanza-intendentes-1782` |',
      '| Frontera pampeana y patagónica del siglo XIX | Ley 947; Ley 1532; Salinas Grandes (retenido); expansión estatal | `ley-947-1878`, `ley-1532-1884`, `ley-28-1862` |',
      '| Derecho patrio y organización nacional | Pactos, Acuerdo de San Nicolás, Constitución de 1853, Pacto de Flores | 7 acontecimientos de 1820–1859 |',
      '| Territorios nacionales y provincializaciones del siglo XX | Leyes 14.037, 14.408 y 23.775 | `ley-14037-1951`, `ley-14408-1955`, `ley-23775-1990` |',
      '| Historia indígena y organizaciones indígenas (consulta) | Todo contenido con `sensibilidad.contenidoIndigena` | ver §4 |',
      '| Revisión jurídica | Licencias, cesión, Malvinas y Antártida | ver `licencias-y-citas.md` §4 y D-11 |', '',
      '## 3. Por acontecimiento: incidencias abiertas y verificaciones pendientes', '']
for e in EV:
    ed = e['editorial']
    inc = [i for i in ed['incidencias'] if i['estado'] != 'aparente_resuelta']
    pm += [f"### `{e['id']}` — {e['title']}", '',
           f"Corroboración: **{ed['corroboracion']['grado']}**. Reservas: {len(ed['corroboracion']['reservas'])}. Incidencias abiertas o reales: {len(inc)}.", '']
    for i in inc:
        pm.append(f"- **{i['estado']}** · {i['tipo']} · {i['resumen']}" + (f" ({i['decision']})" if i.get('decision') else ''))
    for r in ed['revisionHumana']:
        pm.append(f'- Verificar: {r}')
    pm.append('')
sal = EX['conditioned'][0]
pm += ['## 4. Contenido indígena: consulta y fuentes de autoría indígena', '',
       'Registros con `sensibilidad.contenidoIndigena = true`: ' + ', '.join(f"`{e['id']}`" for e in EV if e['editorial']['sensibilidad']['contenidoIndigena']) + '. '
       'En todos, `consulta = no_iniciada` y ninguna fuente de las leídas es de autoría indígena (incidencia `falta_de_fuente`). **No se contactó a ninguna organización ni se afirma que haya habido consulta.** Se necesita autorización expresa para definir el proceso (D-13 de 5C).', '',
       '## 5. Acontecimiento retenido', '', f"**{sal['title']}** — {sal['motivo']}", '', 'Falta: ' + '; '.join(sal['faltante']) + '.', '',
       '## 6. Períodos', '',
       '| Período | Texto | Pendiente |', '|---|---|---|']
for p in PE:
    t = 'sin texto histórico (pendiente)' if p['estadoEditorial']['textoPendiente'] else 'borrador'
    extra = 'revisión humana e histórica; ' + ('relato retenido por un hecho condicionado; ' if p['eventosRetenidos'] else '')
    pm.append(f"| `{p['id']}` | {t} | {extra}fuentes por región y consulta |")
pm += ['', '**No se inventó un relato para completar el siglo XX:** los cortes 1970, 1980, 1991, 2001 y 2010 no tienen texto histórico; solo explican qué muestra y qué no permite concluir la capa censal. El contenido de 5F y 5G no se incorporó.', '',
       '## 7. Integración técnica (fuera de esta fase)', '',
       '- Adaptar el constructor de 5D (`frontend/scripts/build-editorial.mjs`) a este paquete: ver `FASE5H.md` §5 y `scripts/simular_constructor_5d.py`.',
       '- Ampliar los tipos de 5D (`editorial.ts`) con los campos v2 (todos opcionales) y decidir qué se muestra de ellos.',
       '- Re-ejecutar `scripts/run_all.sh` tras cualquier cambio de 4C, 5C o del frontend (las huellas de las entradas lo detectan).']
(OUT / 'pendientes-revision.md').write_text('\n'.join(pm) + '\n', encoding='utf-8')
print(f'licencias-y-citas.md ({len(rev)} casos jurídicos) y pendientes-revision.md generados')
