#!/usr/bin/env python3
"""Genera fuentes-complementarias.md desde fuentes-complementarias.json (para que el inventario y el informe no se contradigan).
Uso (desde la raíz del proyecto): python3 research/revision-editorial/scripts/build_fuentes_md.py"""
import json
from pathlib import Path

BASE = Path(__file__).resolve().parents[1]
inv = json.loads((BASE / 'fuentes-complementarias.json').read_text(encoding='utf-8'))
LECTURA = {'texto_completo': 'texto completo', 'parcial': 'parcial', 'resumen': 'resumen', 'resumen_herramienta': 'resumen de herramienta', 'solo_cita': 'solo cita'}
AUTORIA = {'estado': 'estatal', 'academica': 'académica', 'institucional': 'institucional', 'autoria_indigena': 'autoría indígena',
           'autoria_indigena_mediada': 'indígena mediada', 'mixta': 'mixta'}
TEMAS = [
    ('Noroeste colonial: Gran Alzamiento Diaguita', ['ferrari-boixados-2022', 'giudicelli-2018', 'montes-1998', 'iglesias-moralejo-2022']),
    ('Pampa y norte de la Patagonia: Calfucurá y Salinas Grandes', ['dejong-ratto-2008', 'ratto-2011', 'dejong-2009', 'foerster-vezub-2011', 'dejong-2022', 'vezub-dejong-2019', 'lobos-2015']),
    ('Ley 947 y su antecedente', ['ley-947-1878-rn', 'ley-947-1878', 'ley-215-1867-educar', 'navarro-floria-2002', 'ley-1532-1884']),
    ('Provincialización: Chaco, La Pampa y Río Negro y sur', ['ley-14037-1951', 'leoni-1996', 'zink-2007', 'ruffini-2012', 'hcdn-proyecto-3198-2021', 'hcdn-proyecto-chaco-2026']),
    ('Tierra del Fuego', ['ley-23775-1990-actualizada', 'decreto-905-1990', 'ley-26552-2009', 'legislatura-tdf-2021', 'constitucion-tdf-1991']),
    ('Intendencias y Pacto de Flores', ['comadran-ruiz', 'salinas-de-vico-2006', 'ordenanza-intendentes-1782', 'pacto-flores-1859', 'pacto-flores-1859-educar', 'moreno-2017']),
    ('Chaco colonial y terminología', ['ceriani-lavazza-2013', 'vidal-2015']),
    ('Historia indígena y derechos', ['mariman-et-al-2006', 'sentencia-napalpi-2022', 'corteidh-lhaka-honhat-2020', 'constitucion-1994-art75-inc17', 'ley-24071-1992']),
]
by = {s['id']: s for s in inv}
placed = {i for _, ids in TEMAS for i in ids}
assert placed == set(by), f'faltan o sobran: {placed ^ set(by)}'


def row(s):
    e = s['editorial']
    lic = e['licenciaObra']['name'] + (f" ({e['licenciaObra']['status']})" if e['licenciaObra']['status'] == 'restricted' else '')
    uso = 'sí' if e.get('usadaEnEjemplos') else 'no'
    return f"| `{s['id']}` | {e['cita']} | {s['evidence']} | {LECTURA[e['lectura']]} | {AUTORIA[e['autoria']]} | {lic} | {uso} |"


md = ['# Fuentes complementarias (Fase 5C)', '',
      f'14/10/2026. {len(inv)} fuentes consultadas o localizadas en esta fase (inventario máquina-legible: `fuentes-complementarias.json`, en el formato del contrato v2). '
      'Las copias de trabajo están en `muestras/` y **no se redistribuyen**. «Usada» indica si respalda alguno de los ejemplos de `ejemplos/`.', '',
      '## 1. Cómo se clasificó cada fuente', '',
      '- **Lectura**: *texto completo* (extraído y leído localmente), *parcial* (pasajes concretos de una copia local), *resumen* (solo resumen o metadatos), *resumen de herramienta* (lo devolvió una herramienta que resume; no es texto literal) o *solo cita* (conocida por otra obra, una reseña o un buscador). Una afirmación no puede apoyarse en más lectura de la que la fuente declara (regla `v2-lectura`).',
      '- **Autoría**: quién produjo el documento. Sirve para medir la limitación principal del paquete: **ninguna fuente leída es de autoría indígena** (ver `revision-indigena.md`). Dos fuentes figuran como indígena (`mariman-et-al-2006`) o indígena mediada (`lobos-2015`): ninguna se leyó.',
      '- **Independencia**: dos trabajos del mismo grupo de investigación (`grupoIndependencia`) cuentan como **una** línea. Es la razón por la que Salinas Grandes sigue condicionado.',
      '- **Licencia**: la de la **obra** citada, tal como la declara su origen. Solo se cita y se parafrasea; no se reproduce texto. Una licencia que el validador 3A rechaza (NC-ND) se marca *restricted* (ver §11).', '']
for n, (tema, ids) in enumerate(TEMAS, start=2):
    md += [f'## {n}. {tema}', '',
           '| Id | Cita | Evidencia | Lectura | Autoría | Licencia de la obra | Usada |', '|---|---|---|---|---|---|---|']
    md += [row(by[i]) for i in ids]
    md += ['']
    notes = [f"- **`{i}`**: {by[i]['editorial']['lecturaDetalle']}" for i in ids]
    md += notes + ['']
n_tool = [s['id'] for s in inv if s['editorial']['lectura'] in ('resumen_herramienta', 'resumen', 'solo_cita')]
md += ['## 10. Lo que NO se leyó (lecturas de resumen, de herramienta o por cita)', '',
       'Todo lo siguiente figura en los ejemplos o en los informes como **no leído**; no puede respaldar un hecho como si lo estuviera:', '',
       ', '.join(f'`{i}`' for i in n_tool) + '.', '',
       '## 11. Licencias: lo que hay que decidir', '',
       '1. **Iglesias y Moralejo (2022) es CC BY-NC-ND 4.0** (registro del repositorio de la Universidad Pablo de Olavide). El validador 3A rechaza cualquier fuente con «by-nc-nd» aunque solo se cite (`restricted-source`, comprobado en `scripts/verify_contract.cjs`). Opciones en `decisiones-pendientes.md` D-05. Mientras tanto no respalda ningún hecho.',
       '2. **CC BY-NC-SA 4.0** (De Jong y Ratto 2008; Ferrari Bisceglia y Boixadós 2022; Vezub y de Jong 2019): admite obras derivadas con la misma licencia y sin uso comercial. Aquí solo se cita y parafrasea; si el atlas reprodujera texto, habría que revisar la compatibilidad con la cesión del concurso (punto 13 de las bases) y con el uso no comercial. Requiere criterio jurídico (D-05).',
       '3. **CC BY-SA 4.0** (transcripciones de Wikisource): solo se cita y se parafrasea; no se reproduce la transcripción.',
       '4. Las **normas** (leyes, decretos, tratados) son textos oficiales sin derechos de autor; las transcripciones de educ.ar y de bibliotecas declaran licencias propias que no se revisaron.',
       '5. Sin licencia visible (Giudicelli 2018, Montes 1998, Ratto 2011, Leoni 1996, Ruffini 2012, Comadrán Ruiz y otras): «sin licencia visible» no equivale a «libre»; solo se cita.', '']
(BASE / 'fuentes-complementarias.md').write_text('\n'.join(md) + '\n', encoding='utf-8')
print(f'fuentes-complementarias.md generado ({len(inv)} fuentes)')
