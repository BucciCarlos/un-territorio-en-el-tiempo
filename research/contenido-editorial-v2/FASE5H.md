# Fase 5H — Consolidación editorial histórica 4C.1

14/10/2026. Continuación de la Fase 5C. Escribí **solo** en `research/contenido-editorial-v2/`. Leí (sin modificar) `research/contenido-editorial/`, `research/revision-editorial/`, `frontend/` y `data/`. No modifiqué el frontend, `data/`, la cartografía histórica ni `types.ts`; no incorporé nada de 5F ni 5G; no hice commits, push ni despliegues; no contacté a nadie. **Nada está validado, revisado por especialistas ni publicado.** Espero aprobación para la integración.

## 1. Entregables

| Archivo | Contenido |
|---|---|
| `events.review.json` | 14 acontecimientos candidatos en el contrato v2 (forma de 4C/5D más campos aditivos) |
| `periods.review.json` | 15 períodos con `narrative` (heredada) y `narrativa` en tres secciones |
| `sources.review.json` | 53 fuentes con lectura, autoría, licencia de la obra y usos A–E |
| `excluded.review.json` | Salinas Grandes retenido (registro completo), 15 candidatos excluidos con sus motivos, afirmaciones descartadas (E-01…E-09) |
| `contrato-editorial-v2.md`, `contrato/` | Contrato v2: tipos, esquema, reglas |
| `cambios-desde-4c.md`, `licencias-y-citas.md`, `pendientes-revision.md` | Qué cambió; cómo se tratan fuentes y licencias; qué falta revisar |
| `scripts/`, `trazabilidad/` | Construcción, comprobaciones, pruebas y huellas de las entradas. Todo con `bash scripts/run_all.sh` |

## 2. Informe pedido

**1. Acontecimientos incorporados: 14** (los 10 sólidos de 4C + 4 promovidos como **candidatos provisionales**): Gran Alzamiento Diaguita, Ley 947, Ley 14.037 y Ley 23.775 son los cuatro promovidos; los 10 originales son Ordenanza de 1782, Pilar, Cuadrilátero, Ley fundamental, San Nicolás, Constitución de 1853, Pacto de Flores, Ley 28, Ley 1532 y Ley 14.408. Los 14 quedan `solida` (corroborados documentalmente, con reservas), `validation = pending`, revisión humana y especializada `pendiente`, derechos `pendiente`, `no_publicado`. «Corroborado» **no** es aprobado ni validado.

**2. Permanecen condicionados: 1.** Salinas Grandes (1841): fecha y cifra de un solo grupo de investigación y de un legajo (AGN, Sala X, 26.1.2) sin consultar; retenido en `excluded.review.json`, y su párrafo del período `independencia` se guarda aparte. Además, 15 candidatos siguen excluidos (los de 4C con su motivo, más Ley 215, Napalpí y Lhaka Honhat como candidatos en evaluación). Dentro de los 14 quedan reservas abiertas: 25 incidencias en total (16 abiertas, 2 reales —cierre del alzamiento y día de la Ley 947—, 7 aparentes resueltas).

**3. Correcciones introducidas** (todas de 5C, comprobadas con pruebas negativas):
- *Gran Alzamiento:* inicio 1630; cierre sin fecha única (1637, 1640 o 1643, cada uno con su autor); sesgo colonial y falta de consulta registrados.
- *Ley 947:* «octubre de 1878» (alternativas 4 y 5 conservadas); sin «remover»; sometimiento o desalojo; Ley 215 como antecedente.
- *Ley 14.037:* sanción (20/7/1951), promulgación (8/8/1951) e implementación (asunción 4/6/1953) separadas; los nombres no estaban en la ley (artículo retirado).
- *Ley 23.775:* promulgación parcial; párrafo de límites observado y no vigente; el de 2009 es de la Ley 26.552.
- *Ordenanza:* Ordenanza de 1782 distinta de la Real Orden de 1783.
- *Pacto de Flores:* la discrepancia 10/11 se **conserva**, sin elegir.
- Errata de 4C propias del consolidado: «art. 1» → «artículo 1» (arreglaba el corte de `gp-4` en 5D), incidencias de la Ley 1532, 14.408, San Nicolás y Ley 28 que 4C solo tenía como tareas.

**4. Fuentes y nivel de lectura** (53): por lectura declarada, 29 parcial, 10 texto completo, 6 resumen, 6 solo cita y 2 resumen de herramienta. De las 39 que respaldan algún registro: 24 parcial, 9 texto completo, 4 resumen y 1 solo cita. Autoría: 23 estatales, 24 académicas, 4 institucionales; **ninguna de autoría indígena leída** (dos figuran sin leer). Usos: toda fuente es referencia bibliográfica (A) e información factual (B); la cita breve (C) solo donde se leyó el texto; **nada se reproduce (D) ni se transforma cartografía (E)**. Una licencia NC-ND no bloquea la referencia (Iglesias y Moralejo figura como contexto), pero impide D y E y está documentada. Revisión jurídica: 32 casos (2 de prioridad alta, 21 media, 9 baja) en `licencias-y-citas.md`.

**5. Compatibilidad con la Fase 5D** (sin modificar el frontend):
- `tsc` del frontend compila el contrato; un acontecimiento v2 «sólido» es asignable a `EditorialEvent` (5D) y a `HistoricalEvent` (3A); uno condicionado no lo es.
- Validador real de **3A**: 0 incidencias con los 14 acontecimientos, 15 períodos y 53 fuentes (incluida la obra NC-ND como referencia). Validador real de **5D**: 0 incidencias con los 14 (5D publica hoy 10) y retiene Salinas Grandes si se intenta publicarlo.
- Ranura de 5A: 40 piezas para 15 períodos, colocadas en sus pasos; ninguna nombra el hecho retenido.
- **El constructor de 5D no corre tal cual** sobre este paquete (exige 10 sólidos y 5 condicionados y lee `research/contenido-editorial`). `scripts/simular_constructor_5d.py` lo copia, le aplica los cambios mínimos y lo ejecuta contra este paquete: produce 14 acontecimientos y 7 grandes períodos, el validador real de 5D da 0 incidencias y `gp-4` ya no empieza cortado. Esa simulación **no** toca `frontend/` (se guarda en `trazabilidad/simulacion-5d/`).

**6. Cambios necesarios para la integración** (fase propia, no esta):
1. Constructor de 5D: leer este paquete; conteos 14/1; retenidos desde `excluded.review.json`; asignar los cuatro acontecimientos a `gp-2`, `gp-5`, `gp-6` y `gp-7`; reemplazar la lista de candidatos excluidos fija por la de `excluded.review.json`; **actualizar la prueba que prohíbe mencionar a los condicionados** (ya no aplica a los cuatro promovidos pero sí a Salinas Grandes); redactar el relato de `gp-6` y `gp-7` (hoy «pendiente») desde la `narrativa` de `corte-1960` y `actualidad`.
2. Tipos de 5D (`editorial.ts`): sumar los campos v2 (todos opcionales) y decidir cuáles se muestran (incidencias, lugares nombrados, tres secciones, estado editorial).
3. `manifest.json` y textos de interfaz que hoy dicen «diez acontecimientos» y «condicionados retenidos: 5».
4. Llamar a `validateEditorialV2` además de `validateEditorial`.
5. Decisión de cómo mostrar un hecho con cierre divergente y una fecha en discrepancia (D-02, D-03, D-04 de 5C).
6. Volver a ejecutar `run_all.sh` ante cualquier cambio de 4C, 5C o del frontend (las huellas lo detectan).

**7. Revisiones humanas pendientes** (`pendientes-revision.md`): revisión editorial de los 14 acontecimientos y 15 períodos; revisión histórica especializada por los cuatro roles (colonial y Noroeste; frontera pampeana y patagónica; derecho patrio; territorios nacionales y provincializaciones); **consulta con organizaciones indígenas, no iniciada y sin autorización** (5 de los 14 registros tienen contenido indígena; ninguna fuente leída es indígena); revisión jurídica (licencias, cesión del punto 13, Malvinas y Antártida); autorización de derechos; lectura de lo no leído (Registro Nacional, decreto de la Ley 14.037, página 1202, Ley 26.552, legajo de Salinas Grandes, obras de autoría indígena) y re-verificación de los otros ocho sólidos.

## 3. Verificación (`bash research/contenido-editorial-v2/scripts/run_all.sh`)

| Prueba | Resultado |
|---|---|
| Integridad: ids únicos y estables, referencias, período↔acontecimiento, trazabilidad con 4C (enlaces conservados), esquema, enumeraciones TS↔JSON Schema, huellas de las entradas, sin geometrías ni coordenadas, 117 localizadores verificados en copia local | 61/61 |
| `tsc` del frontend sobre el contrato | OK |
| Reglas v2 (14 acontecimientos, retenido, 15 períodos, 53 fuentes) | 0 incidencias |
| Validadores reales 3A y 5D, ranura 5A | 0 incidencias; 40 piezas |
| **Pruebas negativas** (cada corrección crítica reintroducida: fecha firme de la Ley 947, «remover», cierre único del alzamiento, nombres atribuidos a la ley, límites observados como ley, fecha única de Flores, Salinas entre los hechos, revisión o publicación sin registro, coordenadas y GeoJSON, obra NC-ND como respaldo o reproducida, enlaces de 4C perdidos…) | 56/56 detectadas |
| Simulación del constructor de 5D | 0 incidencias en el validador real de 5D |

**Límites.** Ninguna prueba detecta un dato histórico falso pero bien formado. Los localizadores de los diez originales se conservan literalmente de 4C (comprobado), pero solo los pasajes verificados en 5C se contrastan con una copia local; no se consultó ningún archivo físico, el Registro Nacional, el Boletín Oficial ni el AGN.

## 4. Riesgos

- **Confundir «corroborado» con «aprobado»**: por eso hay cinco estados separados y reglas que impiden declarar una revisión sin registro.
- **Contenido indígena sin voz indígena ni consulta**: sigue siendo el mayor riesgo.
- **Licencias**: el criterio jurídico (D-05 de 5C) sigue abierto; el paquete no reproduce ni transforma nada.
- **Dependencias cruzadas**: 5D lee 4C; 5F y 5G corren en paralelo y no están incorporadas.

## 5. Siguiente etapa (a aprobar)

Integración técnica provisional en una fase propia (puntos de §2.6), sin cambiar el estado de revisión de ningún registro, y en paralelo la revisión humana, la revisión jurídica y —con autorización expresa— la consulta.
