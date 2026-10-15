# Cambios desde la Fase 4C (4C.1)

14/10/2026. Qué se conservó, qué se corrigió y qué se agregó respecto de `research/contenido-editorial/` (que **no se modificó**: la integración 5D lo lee). El paquete se reconstruye con `scripts/build_v2.py`; las huellas SHA-256 de las entradas están en `trazabilidad/inputs.sha256.json`.

## 1. Resumen

| | 4C | 4C.1 |
|---|---|---|
| Acontecimientos publicables en el prototipo (sólidos) | 10 | 14 candidatos (los 10 + 4 promovidos), todos **en revisión** |
| Condicionados retenidos | 5 | 1 (Salinas Grandes) |
| Períodos | 15 | 15 (ids y orden iguales); 10 con texto histórico, 5 sin él (pendientes) |
| Fuentes | 23 | 53 (las 23 conservan su id; 30 nuevas de 5C) |
| Candidatos excluidos | 12 | 15 (12 con su motivo de 4C, actualizado donde 5C aportó; 3 candidatos nuevos) |
| Enlaces de fuente con localizador conservados | todos | todos, literalmente, o retirados con motivo |
| Estado de validación | `pending` | `pending` (corroboración documental ≠ validación) |

## 2. Acontecimientos

| Id | 4C | 4C.1 | Qué cambia |
|---|---|---|---|
| `alzamiento-diaguita-1630` | condicionado | **candidato provisional** | Respaldo en tres trabajos leídos; inicio 1630 y cierre divergente (1637 / 1640 / 1643) sin fecha única; sesgo de las fuentes coloniales y falta de consulta registrados; consecuencias (desnaturalizaciones) con fuente; Iglesias y Moralejo pasa a referencia de contexto (E-05) |
| `ordenanza-intendentes-1782` | sólido | sólido (reservas) | Se distingue la Ordenanza (28/1/1782) de la Real Orden de 1783 (5/8/1783; vigencia 25/11/1783); la contradicción con las capas «1782» del IGN queda como incidencia aparente y resuelta; consecuencia territorial con fuente (E-08) |
| `pacto-pilar-1820` … `ley-fundamental-1825`, `acuerdo-san-nicolas-1852`, `constitucion-1853`, `ley-28-1862`, `ley-1532-1884`, `ley-14408-1955` | sólido | sólido (reservas) | Contenido de 4C intacto (título, fecha, resumen, texto); se convierten al contrato v2: estados de fecha, lectura y rol por enlace, reservas, incidencias, sensibilidad; incidencias nuevas que 4C ya tenía anotadas como tareas: errata del Chubut en la Ley 1532, fechas de la Ley 14.408, cantidad de artículos de San Nicolás, numeración de la Ley 28; consecuencia con fuente en la Ley 14.408 |
| `pacto-flores-1859` | sólido | sólido (reservas) | **Se conserva la discrepancia 10/11 de noviembre**: antes 4C mostraba el 10 «se cita habitualmente el 11»; ahora la fecha de acto es `1859-11` con las dos alternativas y su fundamento, sin elegir; consecuencia (Pavón) con fuente |
| `ley-947-1878` | condicionado | **candidato provisional** | Fecha «octubre de 1878» (alternativas 4 y 5); sin «remover»; esquema de financiación con tierras (arts. 2 y 5 a 10) y antecedente de 1867 (Ley 215); sin consecuencias porque no hay fuente leída (E-03, E-04, E-09) |
| `ley-14037-1951` | condicionado | **candidato provisional** | Sanción (20/7/1951), promulgación (8/8/1951) e implementación distintas; los nombres no estaban en la ley (artículo retirado); creación legal y asunción efectiva separadas (4/6/1953); consecuencias con fuente (E-06, E-07) |
| `ley-23775-1990` | condicionado | **candidato provisional** | Promulgación parcial; párrafo del artículo 1 observado y no vigente; hitos de implementación; el texto de biblioteca de 4C queda superado (E-01, E-02) |
| `salinas-grandes-1841` | condicionado | **retenido** | Se conserva el registro completo en `excluded.review.json`; evidencia mejorada pero de un solo grupo y legajo sin consultar |

## 3. Fe de erratas de 5C y dónde quedó aplicada

| Código | Corrección | Dónde |
|---|---|---|
| E-01 | El párrafo de límites del artículo 1 de la Ley 23.775 fue observado y no es disposición de la ley | `ley-23775-1990` (explicación, incidencia `ley23775-veto`, consecuencia); regla `v2-5c-ley23775`; período `actualidad` |
| E-02 | Promulgación parcial (10/5/1990), publicación 15/5/1990 | `ley-23775-1990` (`fechas.promulgacion`) |
| E-03 | «remover» no es palabra de la Ley 947 | `ley-947-1878`; período `corte-1895`; regla `v2-descartada` |
| E-04 | El 5 de octubre de 1878 no es sanción firme | `ley-947-1878` (`1878-10`, alternativas 4 y 5) |
| E-05 | Iglesias y Moralejo: licencia NC-ND, año 2022; ya no respalda | `alzamiento-diaguita-1630`; fuentes `iglesias-moralejo-2022` / `iglesias-moralejo-americania` |
| E-06 | Los nombres de las provincias no estaban en la Ley 14.037 | `ley-14037-1951` |
| E-07 | Sanción el 20 de julio (no 19–20, no 21) | `ley-14037-1951` |
| E-08 | «Real Orden» (Comadrán Ruiz) / «Real Cédula» (otras fuentes) del 5/8/1783 | `ordenanza-intendentes-1782`; período `virreinato` |
| E-09 | Ley de 1867: 13 o 23 de agosto | `ley-947-1878` (incidencia `ley947-1867`) |

## 4. Períodos

| Período | Cambio |
|---|---|
| `colonizacion-temprana` | Texto de 5C: Chaco con «familia mataguaya» en lugar de «mataco-mataguayos»; Gran Alzamiento con cierre divergente; límites con la advertencia de Giudicelli sobre fronteras étnicas |
| `virreinato` | Ordenanza de 1782 y Real Orden de 1783 distinguidas; creación del virreinato no tratada como hecho |
| `independencia` | Pacto de Flores con la discrepancia; el párrafo sobre Salinas Grandes **se guarda aparte** (`narrativa.contexto.retenidos`) porque depende de un hecho retenido; se explicita que los textos son de gobiernos y no hablan por los pueblos indígenas; «art. 1» pasa a «artículo 1» (el constructor de 5D cortaba la oración y `gp-4` empezaba «1) y acuerdan…») |
| `corte-1895` | Texto de 5C: Ley 947 con «sometimiento o desalojo», financiación con tierras, Ley 215; voz indígena mediada por secretarios (Vezub y de Jong) |
| `corte-1947`, `corte-1960` | Provincializaciones de 1951 y 1955 con sanción, promulgación e implementación distintas; Tierra del Fuego «figura como territorio hasta 1990; cómo y cuándo se separó no se verificó» |
| `actualidad` | Texto de 5C: Ley 23.775 con promulgación parcial y párrafo observado; criterio sobre Malvinas y la Antártida pendiente |
| `precolonial`, `corte-1869`, `corte-1914` | Texto de 4C intacto (solo se estructura en tres secciones con enlaces) |
| `corte-1970` … `corte-2010` | Sin texto histórico (`textoPendiente: true`): solo qué muestra y qué no permite concluir la capa censal. **No se inventó un relato del siglo XX.** |

Todos los períodos conservan `narrative` (strings de 4C) para el constructor de 5D y agregan `narrativa` (tres secciones con fuentes).

## 5. Fuentes

- Las 23 fuentes de 4C conservan su id; las 10 que 5C había releído (`ordenanza-intendentes-1782`, `pacto-flores-1859`, `ley-947-1878`, `ley-1532-1884`, `ley-14037-1951`, `dejong-ratto-2008`, `dejong-2022`, `ceriani-lavazza-2013`, `navarro-floria-2002`, `ruffini-2012`) toman su lectura y su detalle de 5C.
- **Sustituidas, no borradas**: `ley-23775-1990` (copia de biblioteca) → `ley-23775-1990-actualizada` y `decreto-905-1990`; `iglesias-moralejo-americania` → `iglesias-moralejo-2022`. Cada una declara `sustituidaPor` y el motivo.
- 30 fuentes nuevas de 5C (Ferrari Bisceglia y Boixadós, Giudicelli, Montes, Ratto, Comadrán Ruiz, Leoni de Rosciani, Zink, decreto 905/90, Diario de Sesiones, etc.): 39 de las 53 respaldan algún registro; las otras 14 se consultaron en 5C y quedan con trazabilidad.
- Cada fuente agrega `usos` A–E, `revisionJuridica`, `licenciaObra`, `autoria`, `grupoIndependencia` y `canalDeAcceso` (`no_registrado` cuando 4C no registró cómo se leyó).
- Mapa de estados de fecha de 4C a v2: `verificada` → `verificada_primaria` (texto oficial de argentina.gob.ar o HCDN) o `verificada_transcripcion` (educ.ar, Biblioteca Digital, Wikisource); `verificada_en_transcripcion` → `verificada_transcripcion`; `verificada_en_expediente` → `verificada_institucional`; `verificada_en_titulo`, `verificada_en_resumen_y_texto`, `verificada_en_ruffini` y `parcial` → `verificada_academica`; `verificada_con_diferencia_de_un_dia` → `discrepancia_entre_fuentes` (con sus dos alternativas); `fuente_secundaria` → `solo_secundaria`; `no_verificada` → `no_encontrada`.

## 6. Qué se agregó al contrato

`estadoEditorial`, `consecuencias`, `trazabilidad`, `candidatoProvisional`, `usos` y `revisionJuridica` por fuente, `narrativa.contexto.retenidos`, `eventosRetenidos` y `estadoEditorial` en los períodos, y las reglas `v2-5c-*`, `v2-descartada`, `v2-retenido`, `v2-geometria`, `v2-trazabilidad`, `v2-usos`, `v2-licencia-nd`, `v2-nd-respaldo`, `v2-compat-3a`, `v2-legacy`. Ver `contrato-editorial-v2.md`.

## 7. Qué NO cambió

IDs de acontecimientos, períodos y fuentes de 4C; título, fecha, resumen, períodos, naturaleza e incertidumbre de los 8 acontecimientos no corregidos (se comprueba en `check_integrity.py`); `validation.status = pending`; ausencia de ubicaciones, coordenadas y geometrías; el contenido de 5F y 5G (no se incorporó).
