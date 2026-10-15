# Alternativas cartográficas abiertas e independientes de ANIDA

14/10/2026. Se separan cuatro cosas distintas, porque tienen derechos y rigor distintos:
**(1) mapa original** (obra de época) · **(2) digitalización** (reproducción) · **(3) interpretación** (reconstrucción posterior) · **(4) dataset vectorial** (geometrías).

**Regla del encargo:** no se usan, no se calcan y no se redigitalizan las capas ni los mapas de ANIDA para sortear su licencia (CC BY-NC-ND 4.0). Todo lo de abajo es independiente de ANIDA.
No descargué los archivos grandes salvo lo indicado.

## 1. Datasets vectoriales verificados

| Fuente | Qué es | Licencia (verificada) | Cobertura útil | Calidad / límites | Estado |
|---|---|---|---|---|---|
| **CONICET / CEUR — Base de departamentos 1869–2022** (Rodríguez) https://datosdeinvestigacion.conicet.gov.ar/handle/11336/149867 | **Interpretación + dataset**: reconstrucción retrospectiva «de adelante hacia atrás» de divisiones censales | **CC BY 2.5 AR** (ficha y pie del repositorio) | 1869, 1895, 1914, 1947, 1960, 1970, 1980, 1991, 2001, 2010 | Divisiones estadísticas, no jurisdicciones ni control; recortadas al contorno actual; nombres reales; polígonos «aproximados» declarados. Detalle en `conicet.md` | **Publicable con respaldo documental** (archivos propios del autor) |
| **Cliopatria (Seshat Global History Databank)** https://github.com/Seshat-Global-History-Databank/cliopatria · Zenodo v0.0.1 https://zenodo.org/records/13363121 | **Dataset** global de polígonos de entidades políticas, 3400 a. C.–2024; GeoJSON (archivo `cliopatria_polities_only_v021.geojson`, 173 MB descomprimido; zip de 46 MB) | **CC BY 4.0** (verificado en `LICENSE.md` del repositorio y en los metadatos de Zenodo) | Entidades argentinas: «Río de la Plata» 1811–1833, «Argentine Confederation» 1834–1929, «State of Buenos Aires» 1853–1860, «Argentine Republic» 1930–2024. Sin polígonos de pueblos indígenas ni de la colonia anterior a 1811 con el nombre correspondiente (solo «Spanish Empire» y «Inca Empire» como grandes entidades) | **Muy gruesa y no validada para Argentina.** Ver §2 | **Candidato condicionado**: licencia abierta, calidad por evaluar |
| **IGN — Capas SIG** (contorno y provincias actuales) https://www.ign.gob.ar/NuestrasActividades/InformacionGeoespacial/CapasSIG | Dataset oficial actual | Términos propios `tyc1` (Fase 1, verificado): citar; compartir libre y gratis; modificar sin desnaturalizar | Referencia contemporánea | Alta | **Publicable con condiciones** (ya evaluado) |
| **Natural Earth** | Dataset de referencia mundial | Dominio público (conocimiento general; **no re-verificado hoy**) | Costas y países actuales | Escala pequeña | Alternativa de base; verificar antes de usar |

## 2. Cliopatria: lo que vi en una muestra
Descargué el archivo (173 MB), extraje las entidades argentinas y rendericé varias fechas (`muestras/preview_cliopatria.png`). Después borré el archivo grande.

| Entidad (nombre en el dataset) | Años | Área |
|---|---|---|
| Río de la Plata | 1811–1813 | ~1,68 M km² |
| | 1814 | ~1,22 M |
| | 1815–1819 | ~0,91 M |
| | 1820–1833 | ~1,39–1,41 M |
| Argentine Confederation | 1834–1852 | ~1,41–1,47 M |
| | 1853–1860 | ~1,36 M |
| State of Buenos Aires | 1853–1856 / 1857–1860 | ~0,19 M / ~0,24 M |
| Argentine Confederation | 1861–1867 | ~1,60 M |
| | 1868–1879 | ~1,72 M |
| | 1880–1884 | ~2,00 M |
| | 1885–1929 | ~2,79 M |
| Argentine Republic | 1930–2024 | ~2,79 M |

**Observaciones:**
- Las formas **no incluyen la Patagonia antes de 1880–1885** y crecen en escalones coherentes con la ocupación (1861, 1868, 1880, 1885). Es decir, Cliopatria usa un criterio más cercano a **territorio efectivamente administrado** que a **jurisdicción nominal**, y sirve de **contraste** con el mapa jurisdiccional del IGN. **No verifiqué su criterio exacto** (control, reclamo o ambos): hay que leer su documentación (https://seshat-global-history-databank.readthedocs.io/en/latest/cliopatria.html) y el artículo que la describe.
- Hay **nombres cuestionables**: «Argentine Confederation» se usa para 1834–1929 (la Confederación Argentina como entidad política suele fecharse entre 1831 y 1861; dato de conocimiento general, sin verificar hoy); «Río de la Plata» 1811–1833 no corresponde a un nombre histórico preciso.
- La forma de «Río de la Plata» en 1815–1819 es una masa continental con un apéndice hacia la costa; no puedo juzgar su fiabilidad sin una fuente.
- El nivel de detalle es **cartografía conceptual** (costa actual simplificada), no límites históricos.
- Los pasos temporales son de 1–5 años, y el **tamaño** del dato (173 MB) requiere extracción selectiva.
- Para el atlas: sirve **como segundo punto de vista** (extensión efectiva aproximada), no como base de límites de jurisdicciones. **Requiere validación por una persona experta** antes de mostrarlo.

## 3. Mapas originales y digitalizaciones

| Material | Original (autor, fecha) | Dónde está la digitalización | Licencia / condiciones (lo que vi) | Observación |
|---|---|---|---|---|
| **Atlas de la Confédération Argentine** de V. Martin de Moussy (1869; 2.ª ed. 1873): «Carte de la Confédération Argentine divisée en ses différentes provinces et territoires…» (1867). Muestra «tribus nativas» (descripción del catálogo) | Autor fallecido en 1869: fuera de protección por antigüedad (no verifiqué el régimen) | **Wikimedia Commons** (JPG de 8200×11300 px, procedente del Internet Archive; origen: David Rumsey Map Collection). Ejemplo: https://commons.wikimedia.org/wiki/File:Carte_de_la_Confederation_Argentine_divisee_en_ses_differentes_provinces_et_territoires_et_des_pays_voisins-_Etat_Oriental_(IA_dr_carte-de-la-confederation-argentine-divisee-en-ses-differentes-provinces-et-00514059).jpg | **Contradicción en la propia ficha:** la plantilla de licencia dice **«Public domain»**, pero el campo `permission` copia el texto de Rumsey: «Images may be downloaded and used following Creative Commons CC BY-NC-SA 3.0 license». **Los derechos de esta digitalización no están claros.** | Buena fuente primaria sobre la visión de 1867; las otras láminas también están en Commons. Para publicar, buscar una digitalización con condiciones inequívocas (BnF Gallica, Library of Congress, etc.; no verificadas) |
| **Parish, W.** *Buenos Ayres, and the provinces of the Rio de La Plata* (1.ª ed. 1839, Murray; la 2.ª es de 1852) | Autor 1796–1882 | **Internet Archive**, ejemplar de la Library of Congress (`buenosayresprovi00pari`) | El registro dice: «The Library of Congress is unaware of any copyright restrictions for this item» | Es la 1.ª edición. Los mapas de la edición de 1852 (que cita el IGN/educ.ar) no los localicé |
| **Biedma, J. J.** *Atlas histórico de la República Argentina* (Buenos Aires, 1909; dibujos de C. Beyer) | Fecha de fallecimiento del autor sin verificar | **Internet Archive**, item `juan-jose-biedma-atlas-historico-de-la-republica-argentina-1909` (PDF 77 MB; subido en 2024 por un particular) | **Sin licencia ni estatus de copyright declarados** en el registro; autoría y fecha vacías | Fuente clásica de las intendencias. **No verifiqué si el original está en dominio público ni el origen del escaneo.** No usable hasta confirmarlo |
| **Biblioteca Digital Hispánica (BNE)** — mapas coloniales | Variadas | https://bnedigital.bne.es | Según un catálogo de datos.gob.es, la BNE aplica **CC BY** a las obras digitalizadas de dominio público. **No pude leer el aviso legal vigente** (403) | Fuente prometedora para cartografía colonial; hay que localizar el mapa concreto |
| **PARES / Archivo General de Indias** | Planos coloniales | — | No encontré sus condiciones | Pendiente |
| **Library of Congress, Gallica (BnF)** | — | — | No verificadas en esta sesión | Pendiente |
| **IGN, Atlas de Cartografía Histórica** https://www.ign.gob.ar/cartografia-historica/ | +100 mapas | — | Sin licencia visible (Fase 2A) | No usable |
| **educ.ar, mapas históricos** | 13 mapas | — | **CC BY-NC-SA** | No usable |
| **David Rumsey Map Collection** | Miles de mapas | https://davidrumsey.com (alojado ahora en Stanford) | **CC BY-NC-SA 3.0** (sitio y Stanford); el crédito sugerido es «David Rumsey Map Collection, David Rumsey Map Center, Stanford Libraries» | NC y SA: **no** compatible con el proyecto salvo para consulta |
| **Wikimedia Commons — SVG del Virreinato c. 1783** | Dibujo de aficionados | Commons | CC0 | No es fuente (Fase 1) |

## 4. Derivar geometrías de textos legales (independiente y reproducible)
Hay una alternativa sin dependencia de capas ni de escaneos: **construir la geometría desde el texto de la norma**, que no tiene derechos de autor, y documentar el método.

| Corte | Texto | Qué define | Limitaciones |
|---|---|---|---|
| **1884** | Ley 1532 (leída) | 9 gobernaciones por paralelos y meridianos (La Pampa: paralelo 36º/35º, meridiano 5º de Buenos Aires y 10º; Neuquén y Río Negro por ríos y meridianos; Chubut y Santa Cruz por los paralelos 42º/46º/52º; Tierra del Fuego «según tratado de 1881»; Misiones «con sus límites actuales»; Formosa y Chaco con líneas descritas por ríos y puntos) | Meridianos «de Buenos Aires» (hay que convertirlos); referencias a ríos y fuertes que requieren una base hidrográfica; **errata** en el Chubut; límites «sin perjuicio de la ley general de límites» (provisionales) |
| **1955** | Ley 14.408 (leída) | Paralelos 42º y 46º; «límites de los territorios» de Formosa, Neuquén y Río Negro | Menos detalle que 1884 |
| **1862** | Ley 28 (leída) | Define lo que **no** es provincial, sin límites | No genera geometrías |
| **1782** | Ordenanza de Intendentes (sin leer) | Divide en intendencias; las descripciones geográficas, si existen, hay que leerlas | Probablemente no dan límites precisos |

Es **obra propia** y puede publicarse con la licencia que se elija, pero requiere un modelo geográfico (medidas, datum, hidrografía) y una nota metodológica. Ventaja: es **más honesta** que un polígono sin fuente, porque cada línea tiene una cita.

## 5. Evaluación de caminos
| Camino | Qué da | Riesgo | Esfuerzo |
|---|---|---|---|
| CONICET (1869+) | Divisiones censales 10 cortes, CC BY | Bajo (jurídico); medio (histórico: es retrospectivo) | Bajo |
| Geometrías derivadas de leyes (1884, 1955) | Límites jurisdiccionales con cita | Bajo (jurídico); medio (técnico) | Medio |
| Cliopatria | Contraste «extensión efectiva» 1811–2024, CC BY | Medio (calidad no validada) | Bajo–medio |
| Digitalización propia de un mapa PD (Moussy 1867, Biedma 1909) | Interpretación propia de un original con fecha | **Alto en rigor** (error de georreferenciación, interpretación) y **medio en licencia** (digitalización) | Alto |
| Consumir ANIDA | — | **No permitido** (CC BY-NC-ND) | — |
| Pedir permiso al IGN | Capas ANIDA completas | Depende de la respuesta; requiere tu autorización para contactar | Bajo (redactar) |

## 6. Conclusión
Para **1782 y 1820–1861** **no encontré un dataset vectorial abierto** que reemplace a ANIDA. Lo que existe es:
- Cliopatria (gruesa, no validada; da una versión «efectiva» de 1811 en adelante);
- originales de época (Moussy 1867, Parish, Biedma) con digitalizaciones de condiciones poco claras;
- y los textos legales, que dan geometrías derivables desde 1884.

**El hueco 1782–1861 solo puede cubrirse con hitos y texto, con digitalización propia documentada o con permiso del IGN.** Para 1869 en adelante sí hay datos abiertos (CONICET).
