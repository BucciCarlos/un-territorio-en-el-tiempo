#!/usr/bin/env python3
"""Resume evidencias ya medidas; no regenera geometrías ni autoriza publicación."""
import csv,json
from pathlib import Path
from common import ROOT,DERIVED,CUTS,read_json,write_json
root=Path(ROOT);out=Path(DERIVED)/'fase5b';base=out/'baseline-3b'
rs=[read_json(root/f'derived/validation/layer_{y}.json') for y in CUTS]
i=read_json(root/'integrity.json');ib=read_json(base/'integrity.json')
reg=read_json(out/'regresiones.json');vr=read_json(root/'derived/validation/verification_report.json');repro=read_json(out/'reproducibility.json')
rows=[{'year':r['year'],**u,'delta_km2':u['dif_absoluta_km2'],'abs_area_difference_km2':abs(u['dif_absoluta_km2'])} for r in rs for u in r['unidades']]
oldrows={u['id']:u for y in CUTS for u in read_json(base/f'validation/layer_{y}.json')['unidades']}
previous55=[u for u in rows if abs(oldrows[u['id']]['dif_pct'])>5]
assert len(previous55)==55
cases=[read_json(out/f'caso-{fid}.json') for fid in ['1960-02021','1970-02021','1869-06902','1895-02031','1960-06153']]
with open(out/'metricas-entidades.csv','w') as f:
 fields=['year','id','idx_original','area_original_km2','area_capa_km2','dif_absoluta_km2','delta_km2','abs_area_difference_km2','dif_pct','symmetric_difference_pct','source_coverage','componentes_original','componentes_capa','vertices_original','vertices_capa','boundary_hausdorff_local_m','sampled_boundary_displacement_upper_scale_m']
 writer=csv.DictWriter(f,fieldnames=fields,extrasaction='ignore');writer.writeheader();writer.writerows(rows)
t=i['totales'];b=ib['totales'];v=sum(r['vertices_capa'] for r in rs);vb=sum(read_json(base/f'validation/layer_{y}.json')['vertices_capa'] for y in CUTS)
co=sum(r['componentes_original'] for r in rs);cn=sum(r['componentes_capa'] for r in rs)
summary={'packageVersion':'5B.1','before':{**b,'vertices':vb},'after':{**t,'vertices':v},
 'source_components':co,'final_components':cn,'max_abs_area_change_pct':max(abs(u['dif_pct']) for u in rows),
 'max_symmetric_difference_pct':max(u['symmetric_difference_pct'] for u in rows),
 'max_small_boundary_m':max(u.get('boundary_hausdorff_local_m',0) for u in rows),
 'max_sampled_boundary_m':max(u.get('sampled_boundary_displacement_upper_scale_m',0) for u in rows),
 'former_55_max_abs_area_change_pct':max(abs(u['dif_pct']) for u in previous55),
 'checks':{'verification':vr['ok'],'regressions':reg['ok'],'reproducibility':repro['ok']},
 'publication_approved':False,'human_historical_review_approved':False}
write_json(out/'summary.json',summary)
cuttable='\n'.join(f"| {r['year']} | {r['entidades_original']} → {r['entidades_capa']} | {r['componentes_original']} → {r['componentes_capa']} | {r['bytes_capa']/1e6:.3f} | {next(e['gzip_bytes'] for e in i['files'] if e['path']==str('layers/'+str(r['year'])+'.geojson'))/1e6:.3f} | {r['vertices_capa']:,} | {len(r['overlap_pairs_final'])} |" for r in rs)
casetable='\n'.join(f"| {c['id']} · {c['nombre']} | {c['before']['area_original_km2']:.9f} | {c['before']['area_capa_km2']:.9f} | {c['after']['area_capa_km2']:.9f} | {c['before']['dif_pct']:.5f} % → {c['after']['dif_pct']:.5f} % | {c['before']['vertices_capa']} → {c['after']['vertices_capa']} |" for c in cases)
overlaplines=[]
for r in rs:
 names={f['id']:f['properties']['nombre'] for f in read_json(root/f'layers/{r["year"]}.geojson')['features']}
 for x in next(z for z in reg['summary'] if z['year']==r['year'])['overlaps']:
  overlaplines.append(f"- {r['year']}: `{x['a']}` ({names[x['a']]}) / `{x['b']}` ({names[x['b']]}): **{x['area_m2']:.6f} m²**; fuente {x['source_pair_km2']*1e6:.6f} m²; huella final fuera del conflicto fuente {x['introduced_footprint_km2']*1e6:.6f} m²; bbox `{x['bbox']}`; punto `{x['point']}`. {x['classification']}.")
holes=[(r['year'],h) for r in reg['summary'] for h in r['source_holes_over_0_01km2']]
drifts=[(r['year'],h) for r in reg['summary'] for h in r.get('transformed_source_holes',[])]
drifttext='\n'.join(f"- {y}: pérdida de cobertura fuente en el borde del hueco {h['expanded_into_source_coverage_km2']*1e6:.3f} m²; relleno del vacío fuente {h['filled_source_void_km2']*1e6:.3f} m²; diferencia simétrica {h['symmetric_difference_pct']:.6f} %; Hausdorff local {h['boundary_hausdorff_local_m']:.6f} m." for y,h in drifts)
holetext='\n'.join(f"- {y}: hueco fuente {h['area_km2']:.9f} km², relleno final {h['filled_km2']:.9f} km²; bbox `{h['bbox']}`." for y,h in holes)
failures=[c for c in reg['checks'] if not c['ok']]
report=f'''# Fase 5B — Corrección del paquete censal

Versión **5B.1**, 14/10/2026. **Candidato corregido para integración posterior; publicación condicionada.** No se aprueba revisión histórica humana ni despliegue. Escrituras exclusivamente en `data/`; originales intactos, frontend y research sin sincronizar.

## 1. Causas comprobadas

Se leyeron íntegros dictamen, topología e incidencias de 4B, contrato/validación 3B y sus scripts. La reproducción aislada de 1960 (`scripts/10_trace_cause.py`, [causas](derived/fase5b/causes.json)) confirma que snap mueve **cero vértices** de D.E. 21 (fila 504, `02021`) y Martín García (fila 506, `06153`). Visvalingam a 500 m y exportación a cuatro decimales las deja en triángulos de cuatro posiciones, con pérdidas de 91,2273 % y 49,0819 %. `keep-shapes` evita desaparición, no deformación. La regla restauradora `<50 %` no alcanza a Martín García, que conserva alrededor de 50,92 % de su superficie; D.E.21 tampoco supera el mínimo de 1 km² de restauración.

## 2. Corrección derivada de la fuente

Cada componente original conserva su identificador de entidad y se procesa en la misma red topológica. **Componentes <=25 km²: intervalo 0**, conserva vértices salvo snap/redondeo. Los restantes parten de **200 m**, reducidos por cuatro cuando una entidad incumple controles; tras reiteraciones se fija 0 si hace falta. Los arcos compartidos usan el menor intervalo de sus componentes (implementación mapshaper 0.6.104 examinada). El umbral de 25 km² cubre las unidades deformadas de hasta ~18 km² y protege islas pequeñas en todas las provincias; no es una precisión histórica.

Presupuesto de revisión para este atlas visual: cambio neto de área <=1 %, diferencia simétrica <=2 %, cobertura >=98 % por componente de al menos 1 m², y diagnóstico de desplazamiento muestreado <=500 m para unidades grandes. En unidades <=25 km² se controla Hausdorff GEOS de límites en LAEA local <=2 m, para detectar cambios por importación/snap/grid. Son criterios de conservación respecto de esta fuente, no garantía historiográfica ni topográfica. El diagnóstico muestreado no certifica un máximo continuo de todos los bordes.

Exportación a **seis decimales**, reparación explícita de geometrías inválidas y reagrupación de componentes. Se reparan los tres Piedra Blanca inválidos en entrada, en memoria; no se modifican SHP. No se restauran geometrías simplificadas independientemente ni se recorta contra vecinos. No se introducen fuentes ni vértices históricos manuales. Las intersecciones calculadas por reparación/topología se registran como transformaciones técnicas.

## 3. Antes/después de incidencias prioritarias

| ID y unidad | Fuente km² | 3B km² | 5B km² | Diferencia relativa 3B → 5B | Posiciones 3B → 5B |
|---|---:|---:|---:|---|---:|
{casetable}

Las **55 unidades-corte** con variación >5 % en 3B quedan por debajo de {summary['former_55_max_abs_area_change_pct']:.6f} % en esta versión. En todo el paquete: máximo absoluto de cambio de área **{summary['max_abs_area_change_pct']:.6f} %**, diferencia simétrica **{summary['max_symmetric_difference_pct']:.6f} %**. No se confunden saldos de área con conservación de forma. [CSV por entidad](derived/fase5b/metricas-entidades.csv) (delta con signo, magnitud absoluta en km² y variación relativa; `dif_absoluta_km2` es el delta dimensional con signo de los informes), [comparación visual](derived/fase5b/comparacion-prioritaria.png).

## 4. Diez cortes, componentes y tamaños equivalentes

Solo capas GeoJSON, MB decimales; gzip nivel 9 calculado con `mtime=0` (no hay `.gz` almacenados):

| Corte | Registros fuente → salida | Componentes fuente útil → salida | MB crudo | MB gzip9 | Posiciones | Pares >1 m² |
|---|---:|---:|---:|---:|---:|---:|
{cuttable}

Total **4.770** entidades, como 3B; fuente principal 4.771 menos Montecarlo 1947. Las 20 secciones auxiliares de CF no se incorporan. Montecarlo conserva su registro nominal de exclusión; su geometría casi colineal (~0,14 m²) no se inventa ni se reemplaza con otro año. La excepción es nominal, no una regla para eliminar unidades pequeñas de otras fuentes.

Componentes útiles: **{co:,} → {cn:,}**; 3B tenía 6.232. La cobertura por componente y la localización están en `derived/validation/components_AAAA.json` y en cada informe de capa. Un saldo igual de componentes por sí solo no probaría conservación: se comprueba además cobertura, área y forma. Los componentes de varios años pueden ser el mismo lugar; no se suman como islas históricas distintas.

Tamaño 3B → 5B: **{b['bytes_capas']:,} → {t['bytes_capas']:,} bytes**; gzip9 **{b['gzip_bytes_capas']:,} → {t['gzip_bytes_capas']:,} bytes**. Posiciones **{vb:,} → {v:,}** (fuente retenida 8.762.358). Cambios de factor: crudo {t['bytes_capas']/b['bytes_capas']:.2f}×, gzip {t['gzip_bytes_capas']/b['gzip_bytes_capas']:.2f}×, posiciones {v/vb:.2f}×. Se conserva una reducción del {100*(1-v/8762358):.2f} % de posiciones respecto de la fuente. El aumento es deliberado para preservar unidades/componentes y reducir deformaciones, no un objetivo de tamaño fallido.

Se prevé más transferencia, parseo y trabajo de dibujo. Cargar por corte, comprimir en el servidor y conservar caché por versión/hash. **No se midieron FPS ni latencia de interacción**; no se ejecutó el frontend. La integración debe medirlos con esta versión, sin presentar el tamaño gzip calculado como compresión ya habilitada en producción.

## 5. Topología residual y huecos

Áreas de overlays: GEOS en segmentos rectos lon/lat, solo partes poligonales, densificación a 0,001° y EPSG:6933. Áreas por entidad: WGS84 geodésica orientada por componente. No se mide una cinta plana estrecha con arcos geodésicos sin densificar. Umbral de reporte de solapamientos: **>1 m²**; no se afirma cero matemático ni partición exacta.

Las regresiones reproducen los **1–4 pares por corte de 3B** de la auditoría y recalculan la versión nueva desde los archivos finales. Solapamientos restantes de 5B:

{chr(10).join(overlaplines) if overlaplines else 'No hay pares mayores de 1 m²; esto no certifica ausencia de residuos menores.'}

No se aplican recortes arbitrarios para eliminar estos residuos. Su tamaño/localización se conserva en los informes, con huella heredada y transformación; impacto visual nacional despreciable, incompatibles con afirmar partición exacta para medición.

No se detectan huecos cerrados nuevos >1 m² sin homólogo en la fuente; la deriva de los huecos heredados se informa y controla por separado. El hueco fuente de Santa Cruz que 3B rellenaba casi completo se conserva ahora en gran parte; el pequeño relleno residual es una transformación técnica documentada, sin afirmar que se haya «reparado» históricamente:

{holetext}

La prueba inicial trataba cualquier extensión de un hueco final sobre cobertura fuente como un hueco nuevo. Se conservó esa detección en `derived/fase5b/diagnostico-hueco-inicial.json` y se corrigió la clasificación por correspondencia geométrica, sin alterar datos para pasar el test: huecos homólogos deben cubrirse mutuamente >=98 %, tener diferencia simétrica <=2 % y desplazamiento de límite local <=2 m. Un hueco sin homólogo o fuera del presupuesto falla. La deriva registrada se conserva como **excepción explícita**, no como cero pérdida:

{drifttext}

Las pérdidas/ganancias de cobertura exterior se miden por corte en `derived/fase5b/regresiones-AAAA.json`, separadas de los huecos cerrados y de las diferencias netas de área. Costas generalizadas no equivalen a expansión o desaparición de jurisdicciones.

## 6. Pruebas y reproducibilidad

- Inspección existente de los diez originales (`02_inspect_original.py`), correspondencias (`04_correspondences.py`) y hoja de contacto (`render_contact.py`) regeneradas.
- Verificador reforzado `07_verify.py`: **{vr['pruebas']} comprobaciones**, {len(vr['fallas'])} fallas. Recalcula intersecciones y áreas por entidad desde las capas; comprueba todas las coordenadas y hash/tamaño/gzip de todos los archivos del manifiesto, no solo una muestra ni un informe precomputado con tolerancia de 1 km².
- Regresiones `08_check_all.py`: **{len(reg['checks'])} comprobaciones**, {len(failures)} fallas. Recalculan todas las entidades y componentes desde los originales, detectan las deformaciones antiguas, mantienen IDs/atributos, reproducen pares 3B, miden huecos y cobertura finales. Entorno de contraste: {reg.get('environment',{})}.
- Segunda regeneración aislada de **los diez cortes**, `09_reproducibility.py`: hashes de geometrías, métricas por entidad y topología idénticos: **{repro['ok']}**. Destinos bajo `derived/fase5b/reproduction/`; originales intactos.
- Pruebas de regresión negativas: las geometrías 3B deformadas no cumplen los presupuestos actuales; las correspondientes 5B sí. Las comprobaciones vigentes no aprueban historia ni derechos pendientes.

[Verificador](derived/validation/verification_report.json) · [Regresiones](derived/fase5b/regresiones.json) · [Reproducción](derived/fase5b/reproducibility.json) · [Resumen](derived/fase5b/summary.json). Las pruebas no sustituyen revisión humana del mapa y su interpretación.

Reproducir desde la raíz, con entornos instalados, sin red ni reextracción de originales:

```sh
bash data/scripts/run_all.sh --reproduce
PYTHONDONTWRITEBYTECODE=1 data/.venv/bin/python -B data/scripts/10_trace_cause.py
PYTHONDONTWRITEBYTECODE=1 data/.venv/bin/python -B data/scripts/11_render_comparison.py
PYTHONDONTWRITEBYTECODE=1 data/.venv/bin/python -B data/scripts/12_report_5b.py
```

Las dependencias exactas están en `requirements.txt`/`package-lock.json`; el flujo usa el entorno Python local y mapshaper 0.6.104. El informe usa evidencia ya generada. El respaldo 3B y los hashes iniciales son una línea base histórica; no se sustituyen al regenerar 5B.

## 7. Derechos y atribuciones

Se mantienen los mismos diez originales y 62 archivos seleccionados. No entran archivos separados IPUMS, INDEC 2022 ni geometrías ANIDA. La declaración del productor CC BY 2.5 AR está verificada en el depósito; **no se acredita la cadena completa de derechos previos** ni una licencia autónoma por SHP. Se rectifica la calificación «riesgo bajo» de 3B; procede registrar incertidumbre sin afirmar infracción ni saneamiento. Decisión editorial y revisión histórica humana **pendientes**. Ver [LICENCIAS.md](LICENCIAS.md) y `provenance.json`.

Conservar autoría, colaboración, título, versión, handle, licencia, no oficialidad y todas las transformaciones en pantalla y exportaciones. No sugerir aval institucional. `license.status=verified` no debe convertirse en aprobación general del proyecto ni en estado histórico validado.

## 8. Instrucciones exactas para integración posterior

Esta fase **no ejecuta** los pasos siguientes ni autoriza despliegue:

1. Antes de sincronizar, adaptar `frontend/scripts/sync-data.mjs` en la fase autorizada de integración: hoy exige `administrative_jurisdiction` como categoría de entrada y rechaza la nueva nota de procedencia porque contiene referencias documentales a IPUMS. Debe aceptar `census_division_reconstruction` y distinguir esa reserva textual de la incorporación de archivos/geometrías prohibidos, manteniendo allowlist, hashes y bloqueos de insumos. **No eliminar la reserva de derechos ni volver a una categoría incorrecta para hacer pasar el regex.** El rótulo/transformation de `census/SYNC.json` debe registrar 5B.1 y dejar de afirmar una conversión desde categoría administrativa cuando la entrada ya es censal.
2. Fijar la versión **5B.1** y verificar `integrity.json`: comparar SHA-256/bytes de cada archivo que se vaya a copiar. Revisar el diff contra la copia del frontend; sus activos permanecen en otra versión hasta la integración.
3. Reemplazar exclusivamente los diez `frontend/public/data/geo/censos/AAAA.geojson` por sus correspondientes `data/layers/AAAA.geojson`. No mezclar años de versiones distintas; actualizar la lista de hashes/bytes/conteos del manifiesto que consume el frontend con los registros `kind: layer` de `data/integrity.json`.
4. Fusionar `data/layers.json`, `periods.json` y `sources.json` por sus IDs existentes, preservando otros períodos, capas, fuentes y categorías del frontend. Mantener **`census_division_reconstruction`**, no volver a la categoría administrativa antigua. Evitar duplicar una fuente incorporada como candidata. Mantener `in_review` / `pending_validation`, resúmenes pendientes e incertidumbre alta.
5. Sustituir `frontend/public/data/census/viewer-metadata.json` y `census/integrity.json`, y regenerar `census/SYNC.json` con hashes y versión. No copiar automáticamente `data/provenance.json`: el sincronizador actual lo excluye; conservar su información aplicable mediante la ficha/avisos y la referencia de versión auditada. Conservar nuevas advertencias, atribución y reserva de derechos previos. El rótulo de la flag `geometria_reparada_make_valid` debe admitir reparación en entrada o salida; el texto antiguo «tras simplificar» no describe los tres Piedra Blanca de esta versión.
6. Ajustar comprobaciones de precisión (hasta seis decimales), tamaño, posiciones y hashes a los archivos nuevos. No añadir propiedades/flags ficticias ni cargar las métricas por entidad para dibujar. `schemaVersion` sigue en 1: no hay campos de Feature nuevos. El adaptador de orientación debe conservar la convención d3 y la cobertura polar.
7. Tras adaptar el sincronizador, ejecutar en una fase autorizada `npm --prefix frontend run sync`, `npm --prefix frontend run sync:check` y `npm --prefix frontend run verify`; el contenido editorial tiene su propio proceso y no debe sobrescribirse indiscriminadamente. Estos comandos **no se ejecutaron en 5B**. Realizar además QA nacional y de detalle: D.E.21 1960/1970 y vecinos, Martín García 1869/1895/1960, secciones pequeñas, islas, costas, límites compartidos, selección/hit targets y polo. Medir rendimiento por corte, habilitación de gzip y caché; comprobar avisos en pantalla y exportación. No dar por aprobada esta QA por las pruebas geométricas.
8. Si se incorporan correspondencias, copiar solo `derived/correspondences/*.json` e incluir su aviso geométrico; no inferir cambios jurídicos por nombre/código/área.
9. Resolver la decisión editorial de derechos y completar revisión histórica humana antes de publicar o marcar validado. No publicar `original/`, ZIP, notas/XML, respaldos, experimentos, entornos o todo `data/` indiscriminadamente.

Control de alcance y hashes de build: `derived/fase5b/estado-final.json` y `build-manifest.json`. Se detectó actividad concurrente en frontend (cambios, altas y bajas de archivos), registrada sin atribuir autoría ni revertirla; no se afirma un workspace congelado. Los originales permanecen sin cambios y las escrituras de esta fase se limitaron a data/. El contrato/sincronizador del frontend se leyeron como instantáneas; la integración debe revisarlos en su versión efectiva. No hay commits, push, despliegues ni contacto institucional desde esta fase.
'''
(root/'FASE5B.md').write_text(report)
(root/'VALIDACION.md').write_text(f'''# Validación — Fase 5B

La versión vigente es **5B.1**. No aprueba publicación ni revisión histórica humana. Los detalles, metodología, casos y pendientes están en [FASE5B.md](FASE5B.md).

## Resultado técnico

- Diez cortes y **4.770 entidades**; mismos IDs/atributos históricos de 3B; Montecarlo 1947 nominalmente excluido y documentado.
- **0 geometrías inválidas**; WGS84 longitud/latitud, exteriores horarios, hasta seis decimales en todas las posiciones. El grid no representa exactitud histórica.
- Componentes útiles **{co:,} → {cn:,}**, con cobertura comprobada por componente. No se sustituyen por un saldo nacional.
- Cambio de área máximo por entidad **{summary['max_abs_area_change_pct']:.6f} %**, diferencia simétrica máxima **{summary['max_symmetric_difference_pct']:.6f} %**. Las 55 incidencias >5 % de 3B quedan por debajo de {summary['former_55_max_abs_area_change_pct']:.6f} %.
- Diagnóstico de límites pequeños en LAEA local: máximo {summary['max_small_boundary_m']:.6f} m. Desplazamiento muestreado en grandes: máximo {summary['max_sampled_boundary_m']:.6f} m; no es una cota continua ni precisión de la fuente.
- **No se afirma cero solapamientos.** Pares >1 m² recalculados y localizados en los informes; no hay recortes arbitrarios. Los conflictos residuales se aceptan como excepción visual documentada, no como partición exacta para medición.
- No nuevos huecos cerrados >1 m² sin homólogo en la fuente. La deriva de borde de huecos heredados se clasifica y prueba por separado: cobertura mutua >=98 %, diferencia simétrica <=2 % y Hausdorff local <=2 m; quedan inventariados expansión y relleno, sin declararlos cero ni una reparación histórica. Se documenta Santa Cruz y las pérdidas/ganancias costeras por separado.

| Corte | Registros fuente → salida | Componentes | MB crudo | MB gzip9 | Posiciones | Pares >1 m² |
|---|---:|---:|---:|---:|---:|---:|
{cuttable}

## Comprobaciones ejecutadas

`02_inspect_original.py`, `03_build_layers.py`, `04_correspondences.py`, `05_build_metadata.py`, `06_integrity.py`, `render_contact.py`, `07_verify.py`, `08_check_all.py`, `09_reproducibility.py`, `10_trace_cause.py` y comparación visual focalizada.

**{vr['pruebas']} verificaciones + {len(reg['checks'])} regresiones, {len(vr['fallas'])+len(failures)} fallas.** Segunda generación de diez capas con hashes/métricas/topología idénticos: **{repro['ok']}**. Los originales seleccionados se verifican contra su manifiesto y la línea base; no se reextrajeron. Hash/tamaño/gzip de metadatos, capas y correspondencias se comprueban completos. [Evidencia de regresiones](derived/fase5b/regresiones.json), [reproducción](derived/fase5b/reproducibility.json).

## Límites pendientes

Reconstrucción retrospectiva sobre base moderna, unidades nominales/artificiales, categorías y códigos no equivalentes entre cortes, geometría nominal de Montecarlo inutilizable, cadena de derechos previa parcial, revisión histórica humana, decisiones editoriales, QA de frontend y rendimiento real. El permiso publicado por el productor no aprueba esos aspectos. Mantener `in_review` y `pending_validation`. No presentar estas divisiones como control, frontera de época o expansión.
''')
print(json.dumps(summary,ensure_ascii=False,indent=2))
