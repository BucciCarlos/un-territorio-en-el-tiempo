# Fase 5E — Cartografía histórica auténtica y reutilizable

14/10/2026. Primera pasada (~1 h). Escritura solo en `research/cartografia-historica-2/`. **No se integró nada, no se tocó `data/`, `frontend/` ni investigaciones anteriores, no hubo commits ni despliegues, y no se usó ninguna geometría de ANIDA.**

## 1. Conclusión en una página

1. **Los SVG de Commons no sirven como fuente de límites.** Son esquemas de aficionados trazados sobre imágenes de 400×441 px (1816/1821), de 940×1449 px (c. 1783) o compuestos con capas estiradas a mano (1777). No tienen coordenadas. Dos de ellos, del mismo usuario, **tratan de forma incompatible la Patagonia** (uno la pinta como chilena en parte, el otro como «territorio indígena»). Sirven para **cotejar**, no para **integrar**.
2. **La mejor fuente abierta es OpenHistoricalMap (CC0):** tiene polígonos con fechas para casi todos los períodos pedidos, y además **modela los reclamos aparte** (`claimed_by=AR;CL`). Pero es una base viva, con defectos concretos que encontré (ver §3), y varias geometrías declaran como fuente una versión de Wikipedia.
3. **Un período está listo: 1884.** Armé una muestra de las 8 gobernaciones de la Ley 1532 y la **auditó contra los paralelos y meridianos del texto legal**: todas las comprobaciones numéricas pasan. Es **jurisdicción nominal**, no control efectivo.
4. **1951–1955 y 1852–1861 están cerca**; cada uno tiene un pendiente específico (§2).
5. **La mejor cartografía académica está bloqueada:** el Atlas CONICET/UNCPBA (© UNCPBA, sin licencia abierta en el PDF) y HGIS de las Indias (CC BY-NC-SA 4.0, con metadatos contradictorios).
6. **Antes de la colonización y toda la presencia indígena deben seguir siendo narrativos.** No hay datos abiertos con rigor, y la bibliografía describe territorios abiertos y redes, no polígonos.

## 2. Decisión por período

| Período | Decisión |
|---|---|
| 1776–1783 | **CANDIDATO, PENDIENTE DE VALIDACIÓN** |
| 1783–1810 | **CANDIDATO, PENDIENTE DE VALIDACIÓN** |
| 1810–1825 | **CANDIDATO, PENDIENTE DE VALIDACIÓN** (mostrar como esquema, no como límites) |
| 1852–1861 | **CANDIDATO, PENDIENTE DE VALIDACIÓN** (resolver discrepancia de áreas del Estado de Buenos Aires: OHM ~316 000 km² vs. Cliopatria 242 535 km²) |
| 1884 (Ley 1532) | **LISTO PARA INTEGRAR** (8 gobernaciones; falta Misiones y el resto del país) |
| 1951–1955 | **CANDIDATO, PENDIENTE DE VALIDACIÓN** (Chaco con geometría rota; leyes de 1951 y 1953 sin leer; Antártida como reclamo) |
| Antes de 1776 | **SIN CARTOGRAFÍA SUFICIENTE** (HGIS 1701–1775: **BLOQUEADO POR DERECHOS**) |
| Antes de la colonización | **SIN CARTOGRAFÍA SUFICIENTE** |
| Mapas del Atlas CONICET/UNCPBA y de Educ.ar | **BLOQUEADO POR DERECHOS** |
| 1861–1880 | No evaluado (fuera de la prioridad) |

Detalle, condiciones y próximos pasos: `periodos-recuperables.md`.

## 3. Hallazgos que cambian decisiones
1. **Licencia en cadena rota (1816).** El SVG se declara CC BY 2.5, pero su propia ficha dice que deriva de uno CC BY-SA 3.0: hay que tratarlo como BY-SA.
2. **Atribución mal cargada (1777).** El campo «Artista» nombra a Cruz Cano (1775), no a quien dibujó el SVG. Si se derivara, habría que atribuir a los editores del historial.
3. **El Atlas CONICET** muestra «© 2026 – UNCPBA» y ninguna licencia abierta dentro del PDF. El «CC BY 2.5 AR» es un aviso del sitio web de CONICET. **No lo trates como permiso.**
4. **HGIS de las Indias** es la reconstrucción académica de 1701–1808 (con las **tres posiciones** `Esp/Neu/For` para la incertidumbre de los tratados), pero su licencia es NC.
5. **Defectos de OHM verificados:** polígono de Provincias Unidas 1810–1820 con borde rectilíneo anómalo y alcance hasta −7,1°; *Presidente Perón* (1951) con el anillo abierto; polígono de reclamo patagónico reutilizado como «disputa»; la Antártida incluida en la provincia «Patagonia» de 1955.
6. **Errores en las propias fuentes «buenas»:** la Ley 1532 repite «paralelo 42º» donde quería decir 46º; el Atlas fecha Ayacucho en «enero de 1825» (fue el 9/12/1824; de memoria, a verificar). Conviene cotejar siempre.
7. **Cliopatria** rotula «Argentine Confederation» hasta 1929 y no tiene virreinato ni pueblos indígenas del territorio argentino (confirma lo hallado en fases previas).

## 4. La muestra (no integrar)
`muestra/territorios-1884.geojson` — 8 gobernaciones de la Ley 1532 (La Pampa, Neuquén, Río Negro, Chubut, Santa Cruz, Tierra del Fuego, Formosa, Chaco).
- **Fuente de geometría:** OpenHistoricalMap, relaciones 2959416, 2959417, 2959384, 2959522, 2959523, 2960816, 2960403, 2959820; versiones y fechas en cada `Feature` (`ohm_version`, `ohm_timestamp`). Licencia **CC0**. Capturada el 14/10/2026.
- **Base legal:** Ley 1532 (16/10/1884; *Registro Nacional 1882/84*, p. 857), campo `limite_legal`.
- **Simplificación:** 0,01° (~1 km); 53 KB.
- **Validación:** `territorios-1884.validacion.json`. 9 comprobaciones numéricas contra paralelos y meridianos de la ley (La Pampa: 3; Río Negro: 1; Chubut: 2; Santa Cruz: 2; Formosa: 1, aproximada) — **todas pasan**. Los tramos fluviales y de costa **no** se validaron punto a punto. Formosa tuvo un hueco de 2,3 km en OHM que el script cerró y registró.
- **Campos obligatorios de cada polígono:** `categoria=jurisdiccion_nominal`, `control_efectivo` (advertencia), `limite_legal`, `geometria` (advertencia sobre la frontera con Chile actual).
- **Reproducir:** `python3 -I scripts/build_muestra_1884.py muestra` (solo biblioteca estándar; consulta el Overpass de OHM). Como OHM cambia, el resultado puede variar levemente: comparar `ohm_version`.
- **Vista previa:** `muestra/preview-1884.png` (renderizada con PIL, solo para revisión).
- **No incluida a propósito:** Misiones («con sus límites actuales», sin definición legal), las provincias existentes en 1884, cualquier frontera interior.
- Si más adelante se publica con su licencia, citar: «OpenHistoricalMap contributors (CC0)» y la Ley 1532.

## 5. Archivos de esta fase
| Archivo | Contenido |
|---|---|
| `inventario.md` | Fichas de las 8 fuentes obligatorias, HGIS, rásteres de dominio público y mapas aficionados |
| `licencias.md` | Licencia de cada archivo, cadena de derivación, obligaciones CC BY-SA, riesgos |
| `validacion-historica.md` | Respaldo bibliográfico, cuatro categorías, controversias, anacronismos, qué no verifiqué |
| `viabilidad-vectorizacion.md` | Presupuesto de error, método por fuente, reglas contra la falsa precisión |
| `periodos-recuperables.md` | Decisión por período, qué es transformación real y qué debe ser narrativo, próximos pasos |
| `muestra/` | GeoJSON, informe de validación y vista previa del 1884 |
| `scripts/build_muestra_1884.py` | Reproduce y valida la muestra |

## 6. Límites de esta pasada (para no sobreinterpretar)
- No georreferencié ningún SVG ni ráster; las cifras de km/px son estimaciones mías.
- No leí el texto de las leyes 14.037, 14.294, 23.775 ni el decreto 11.429.
- Del Atlas CONICET leí el **texto** (no las figuras). No evalué el volumen *Siglo XX*.
- Descargué el GeoJSON de Cliopatria (172 MB) y el PDF del Atlas (85 MB) **a una carpeta temporal fuera del repositorio**, y solo el zip de tratados de HGIS (0,9 MB).
- No evalué IPUMS, David Rumsey, Library of Congress, BNE, Memoria Chilena ni Allmaps.
- La discrepancia de áreas entre OHM y Cliopatria quedó **sin explicar**.

## 7. Decisiones que necesitan al usuario
1. ¿Se integra la muestra del 1884 como primer corte «real» (con la advertencia de jurisdicción nominal)? 
2. ¿Se envían los pedidos de permiso a UNCPBA/IGEHCS (Atlas) y a HGIS (Stangl)? Un correo cada uno puede desbloquear la mejor cartografía.
3. ¿Qué licencia tendrá el propio proyecto? Condiciona si se puede incorporar material BY-SA (compartir igual) junto a datos propios.
