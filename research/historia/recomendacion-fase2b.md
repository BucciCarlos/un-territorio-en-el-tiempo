# Recomendación — Fase 2B

14/10/2026. Se apoya en `cronologia-verificada.md`, `fuentes-academicas.md`, `pueblos-indigenas.md`, `../licencias-complementarias/conicet.md` y `../licencias-complementarias/alternativas-cartograficas.md`.

## 1. Qué cambió respecto de las fases anteriores
| Tema | Antes | Ahora |
|---|---|---|
| Licencia de CEUR-CONICET (bloqueo B1 de la Fase 1) | Sin confirmar (repositorio caído) | **Confirmada: CC BY 2.5 AR**, versión 2026 v2, archivo de 148 MB descargado y revisado |
| Nombres en las divisiones censales | Yo había informado «genéricos» | **Error mío:** son reales (solo ~20–29 unidades genéricas, todas de la Capital) |
| Capa 1943–54 del IGN | Anomalía detectada | **Confirmada como errónea** contra Ley 1532, Ley 14.037, 14.294, 14.408 y Ruffini (2012) |
| Glottolog | Licencia sin confirmar | **CC BY 4.0** (README y portal) |
| Datos abiertos para antes de 1869 | Ninguno | Siguen siendo **ninguno** (Cliopatria es una aproximación gruesa) |

## 2. Qué hechos podemos representar ya
Con respaldo en **texto de norma o bibliografía leída** (nivel A/B de la cronología). Cada uno con su fecha, su categoría (jurisdicción, entidad política, control) y sus advertencias:

1. **1782** — La Real Ordenanza de Intendentes (28/01/1782) dividió el virreinato en **ocho intendencias** (jurisdicción colonial, no control; parte del espacio estaba bajo dominio indígena según el IGN).
2. **1822 y 1825** — Tratado del Cuadrilátero (15–25/01/1822) y Ley Fundamental (23/01/1825): textos leídos; las provincias «se regirán interinamente por sus propias instituciones». La lectura de Chiaramonte (no existía «una nación» en 1810) debe figurar como interpretación.
3. **1862** — Ley 28 (13/10/1862, promulgada 17/10/1862): los territorios fuera de las provincias son nacionales; las provincias lo disputaron.
4. **1884** — Ley 1532 (16/10/1884): nueve gobernaciones «para los efectos de la administración»; derecho a ser provincia con 60.000 habitantes. **Es jurisdicción, no ocupación efectiva.**
5. **1900–1943** — Territorio de Los Andes (Ruffini).
6. **1951, 1953, 1955, 1990** — Provincialización: Chaco y La Pampa (Ley 14.037, 1951); Misiones (1953); Formosa, Neuquén, Río Negro, Chubut y Santa Cruz (Ley 14.408, texto leído; BO 30/06/1955); Tierra del Fuego (Ley 23.775, 1990). **Con el golpe del 16/09/1955 y los decretos de 1956–57 las constituciones y los gobiernos efectivos de las nuevas provincias llegaron más tarde** (Ruffini 2012).
7. **1944–1955** — Zona Militar de Comodoro Rivadavia (fuente secundaria; el censo de 1947 la agrupa en el campo `TERR1947`).

Hechos que están en nivel C (fuentes secundarias) no deben publicarse hasta contrastarlos: Pilar (1820), San Nicolás (1852), Flores (1859), Pavón (1861), Banda Oriental, Los Andes (decreto 9375/1943), Ley 14.294.

## 3. Qué territorios podemos representar ya
| Capa | Fuente | Licencia | Qué es | Qué no es |
|---|---|---|---|---|
| **Divisiones departamentales de 1869, 1895, 1914, 1947, 1960, 1970, 1980** (y 1991, 2001, 2010) | CEUR-CONICET (Rodríguez), v2026 v2 | **CC BY 2.5 AR** | Divisiones **estadísticas** reconstruidas hacia atrás sobre el mapa actual, con nombres reales | No es jurisdicción histórica ni control; recortadas al contorno actual; «Patagonia resto» (1869) es una unidad nominal |
| **Contorno y provincias actuales** | IGN Capas SIG | `tyc1` (verificado) | Referencia contemporánea | No es frontera histórica |
| **Geometrías derivadas de leyes** (1884 y 1955) | Ley 1532 y Ley 14.408 | Obra propia, textos sin derechos | Límites jurisdiccionales con cita | Requieren trabajo propio y hay una errata en el Chubut |
| **Población indígena actual** | Censo 2022 (INDEC; CC BY-SA 4.0) y listado INAI | Ver Fase 1 | Continuidad | No son territorios históricos |
| **Contraste de extensión efectiva aproximada 1811–1930** | Cliopatria (CC BY 4.0) | Abierta | Aproximación gruesa | **No validada**; nombres discutibles |

**No se pueden representar con datos abiertos:** el período precolonial y colonial, los pueblos indígenas con territorios, la Confederación y el Estado de Buenos Aires (1852–61) en detalle, el control efectivo entre 1861 y 1911. Solo con texto y hitos.

## 4. Qué requiere licencia o permiso adicional
| Material | Qué falta |
|---|---|
| **Capas ANIDA/IGN** (1782, 1820–25, 1825–52, 1852–61, 1884–1943, 1943–54, 1955–90, dominio indígena) | **Permiso escrito del IGN** para adaptar y redistribuir (CC BY-NC-ND 4.0), más aclaración sobre derechos de terceros (Chiozza; Chiaramonte *et al.*). **Requiere tu autorización para contactarlos.** Aun con permiso, hay que **corregir** 1943–54 y re-rotular períodos |
| **Digitalizaciones de Moussy** (Commons/Rumsey) | Resolver la contradicción «Public domain» vs. CC BY-NC-SA 3.0 de la misma ficha; o encontrar otro escaneo |
| **Biedma (1909)** | Estatus de copyright del original y del escaneo (sin declarar) |
| **BNE (Biblioteca Digital Hispánica)**, **PARES/AGI**, **LoC**, **Gallica** | Leer sus condiciones y localizar el mapa concreto |
| **Archivos IPUMS e INDEC 2022 dentro del paquete CONICET** | No usar, o analizar su licencia aparte |
| **Libros** (Chiaramonte, Nacuzzi, Lucaioli, etc.) | Solo citar y parafrasear con cuidado; no reproducir |

## 5. Qué debe continuar investigándose
1. **Pedido de autorización al IGN** (redactar; enviarlo lo decidís vos).
2. **Corregir el período 1943–54**: reconstruir con las leyes y el censo de 1947 (dos cortes: hasta 1951 y 1955–c.1958) y averiguar cómo se separó Tierra del Fuego tras la Ley 14.408.
3. **Verificar contra textos primarios** las fechas de nivel C (ver `cronologia-verificada.md` §7).
4. **Leer** las obras clave sobre pueblos indígenas (De Jong, Nacuzzi, Mandrini y Ortelli, Lucaioli, Lorandi) y sumar **fuentes de autoría indígena**; decidir con qué proceso de consulta.
5. **Evaluar Cliopatria** con la documentación del dataset y una lectura experta; decidir si sirve como contraste.
6. **Definir el modelo de datos** (contrato común, ver Fase 2A) con las categorías: jurisdicción / entidad política / presencia / influencia / control / reclamo.
7. **Ocupación efectiva 1879–1911** por región (bibliografía).
8. **Leyes 22.963 y 24.943** (representación oficial del territorio) y criterio sobre Malvinas, Antártida y reclamos, con revisión jurídica.
9. Texto de la **Ley 3906**, del decreto 9375/1943, del decreto-ley 13.941/1944, de la Ley 14.294 y de los decretos de 1956–57.

## 6. ¿Cambia el veredicto sobre el concurso?
**Parcialmente.** El bloqueo de licencia (B1 de la Fase 1) **se resolvió** para las divisiones censales de 1869 en adelante: son CC BY, están descargadas y sirven. Pero el **concepto completo del atlas** (1782 a 1861, pueblos indígenas, Confederación) sigue **sin datos abiertos** y las capas del IGN siguen sin permiso.

Esto abre un **recorte posible** (no lo recomiendo por tiempo; la decisión es tuya):
- **Alcance mínimo:** 5 cortes censales (1869, 1895, 1914, 1947, 1960), contorno actual del IGN, comparador entre cortes con cálculos sobre los polígonos (unidades, subdivisión por provincia), fichas por unidad con nombre real, y 4–5 hechos con norma leída (Ley 28, Ley 1532, Ley 14.037, Ley 14.408, Ley 23.775).
- **Rotulado obligatorio:** «divisiones estadísticas reconstruidas sobre el mapa actual; no jurisdicción ni control efectivo»; aviso de no oficialidad del autor; atribución y cambios (CC BY 2.5 AR).
- **Fuera:** período anterior a 1869, pueblos indígenas históricos, Confederación, relato de la campaña.
- **Estimación:** 16–22 horas de trabajo concentrado (pipeline de datos 3–4, app 8–10, textos verificados 3–4, video de 1 minuto, descripción de 200 palabras y formulario 2–3). **La hora de cierre es desconocida.** Hay que declarar en el formulario el uso de IA (generación de código con supervisión).
- **Riesgo:** en «Exploración interactiva» se exige filtrar y analizar; sin 1782–1861 y sin el relato indígena, la propuesta es más modesta y menos original; el rigor depende de explicar que la fuente es una reconstrucción retrospectiva.
- **Conclusión:** técnicamente factible, **muy ajustado en tiempo**, con rigor defendible solo si se comunica con claridad el tipo de dato. No recomiendo intentarlo si implica recortar la verificación; si lo querés intentar, necesito tu autorización explícita para iniciar el frontend.

**Recomendación general:** mantener el **NO-GO** para el concurso con el concepto completo, y tratar este recorte como **opción** si preferís intentar una versión mínima. El atlas continúa como proyecto educativo público.

## 7. Próxima fase sugerida (a aprobar)
**Fase 3A — Base de datos histórica propia (sin frontend).** Sin contactar a nadie:
1. Construir el **modelo de datos** y un **registro de hechos** (CSV/JSON con fecha del acto, fecha de efecto, categoría, fuente, nivel de verificación) con lo que hoy está en nivel A/B.
2. Generar, con scripts reproducibles, las **geometrías simplificadas CONICET** de los 10 cortes y calcular los **cambios entre cortes** (unidades nuevas, subdivididas, desaparecidas), con las salvedades.
3. Derivar **geometrías de la Ley 1532 y de la Ley 14.408** con un método documentado.
4. Borrador del **texto de la solicitud al IGN** (sin enviarlo).
5. **Leer completos** los textos primarios de nivel C.

Y una **decisión tuya** previa: si querés ir por el recorte del concurso (§6) o dejar este proyecto como herramienta educativa a mediano plazo.

No inicié el frontend ni contacté a ninguna institución.
