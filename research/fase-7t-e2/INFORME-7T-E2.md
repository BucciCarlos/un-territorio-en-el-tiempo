# Fase 7T-E2 — Auditoría y corrección geográfica del norte argentino

## Resultado y estado inicial

**La anomalía principal era un recorte temporal incorrecto de la referencia contemporánea, agravado por la superposición de un documento de 1852.** Se corrigieron el origen del contorno contemporáneo, la pérdida de líneas de la Puna y el ancla del rótulo Salta. No se reemplazaron las fuentes por polígonos dibujados a ojo ni por las imágenes de referencia.

Se verificaron rama `integracion-7-i2`, HEAD inicial `2ae40f92502540cc72784c60c704143660b67b55` y árbol limpio. Ese commit completa la optimización anterior [7T-E](../fase-7t-e/INFORME-7T-E.md); no aparece en este checkout otra fase separada denominada 7T-E1. Se trabajó sobre ese antecedente integrado.

**El resultado sigue siendo una referencia contemporánea aproximada de base 2010, no una certificación de delimitación oficial vigente.** La coincidencia con IGN es alta pero no exacta. Se conservan pendientes de procedencia/derechos de 3B y de cartografía histórica; no hay aprobaciones.

## 1. Causa comprobada: cuatro capas diferentes

| Capa | Fuente efectiva al iniciar | Hallazgo | Corrección |
|---|---|---|---|
| Contorno llamado «actual» | `geo/censos/1869.geojson`, elegido mediante `REFERENCE_LAYER_ID` en `history/model.ts` y `Story.tsx` | Su extensión carece de sectores occidentales presentes en el archivo 2010. Una geometría censal anterior se reutilizaba como silueta moderna. | Se separó `CURRENT_REFERENCE_LAYER_ID = division-censal-2010` del censo inicial 1869. El contorno contemporáneo usa 2010. |
| Provincias actuales opcionales | `geo/referencia/limites-provinciales-actuales.json`, derivado de `geo/censos/2010.geojson` | `build-provincial-reference.mjs` recortaba deliberadamente sus líneas al contorno 1869, con tolerancia 0,06°. Su comentario mencionaba expresamente los tramos de la Puna descartados. | Se eliminó ese recorte; `clippedTo: null`. Se conservaron todos los lados interprovinciales existentes en 2010. |
| Documento político histórico | Piloto externo IGN, última referencia nominal 1852 | En la consulta 1989 coexistían dos contornos antiguos de Confederación/Buenos Aires con líneas modernas. No eran provincias de 1989. | Las referencias anteriores no se superponen mientras están activos los límites actuales; sus fuentes, fecha y reservas permanecen en la leyenda. Cuando se ven, sus rótulos incluyen «ref. 1852». |
| Base física y vecinos | Natural Earth, `geo/base/base-fisica-sudamerica.json` | Tierra, costas, ríos y lagos. **No hay una capa administrativa de países vecinos** en este fondo, ni límites internacionales oficiales independientes. | Sin cambios. No se confundió una costa o un río con una frontera. |

El recorte ocurría **antes del dibujo**, en el generador de la referencia provincial. No lo provocaban el clipping del SVG ni una proyección de eje intercambiado. El ensayo de ida/vuelta de la proyección cónica del visor sobre los vértices norteños dio un error máximo de **4,27×10⁻¹⁴ grados**. Todas las capas del mapa usan la misma proyección; `territorialDisplay.ts` solo generaliza el overlay histórico, no las líneas provinciales actuales.

## 2. Comparación vectorial del norte

Se cotejaron las nueve provincias pedidas con los polígonos oficiales IGN, sin modificar las geometrías originales. Métricas en **EPSG:6933**, recortando el cotejo internacional a 74°O–52°O y 33°S–20°S. Las áreas son de comparación y las longitudes proyectadas son aproximadas, no medidas de demarcación.

| Provincia | IoU local 2010 / IGN | Fuera del contorno 1869, km² | Residuo frente a contorno 2010, km² |
|---|---:|---:|---:|
| Jujuy | 99.59 % | 10212.60 | 0.0000 |
| Salta | 99.56 % | 24110.54 | 0.0000 |
| Formosa | 99.31 % | 0.81 | 0.0000 |
| Chaco | 99.66 % | 0.00 | 0.0145 |
| Misiones | 98.85 % | 3.69 | 0.0000 |
| Corrientes | 99.30 % | 0.02 | 0.0000 |
| Santiago del Estero | 99.15 % | 0.00 | 0.0000 |
| Catamarca | 98.51 % | 28108.40 | 0.0000 |
| Tucumán | 99.36 % | 0.00 | 0.0000 |

La columna 1869 mide superficie de cada provincia local 2010 que quedaba fuera de la silueta anterior; **no acusa al dataset censal de 1869 de estar equivocado para su propio corte**. El defecto era llamarlo contorno actual y usarlo para recortar otra fecha.

- La pérdida principal suma aproximadamente **62.432 km²** entre Jujuy, Salta y Catamarca, sobre la base local. No se usó esa cifra como una superficie jurídica histórica.
- Se recuperaron aproximadamente **285 km de líneas interprovinciales** dentro de la ventana de cotejo. El número de cadenas sigue siendo 23: cambiaron sus extremos y continuidad, de **3.440 a 3.467 vértices**; no se dibujaron segmentos nuevos por aproximación.
- Las uniones provinciales locales no presentan solapamiento de área apreciable entre las nueve jurisdicciones: residuo numérico cercano a cero. Sus geometrías y los nueve polígonos IGN fueron válidos en el cotejo.
- Los límites locales no son idénticos a IGN: el IoU es **98,50–99,66 %**. Aproximadamente 85 % de la longitud internacional de la ventana y 95 % de la interprovincial oficial están a menos de 1 km de la referencia local, según este método. No se atribuyen sus diferencias restantes a cambios jurídicos sin evidencia.
- Los nueve polígonos IGN se ajustan al País del mismo servicio con un residuo norteño de unos **1,76 km²**; los polígonos locales tienen unos **873 km²** fuera de ese País. Esto desaconseja presentar el proxy local como una delimitación oficial exacta.

[COMPARACION-NORTE.csv](COMPARACION-NORTE.csv) y [COMPARACION-NORTE.json](COMPARACION-NORTE.json) conservan cifras, validez, identificadores provinciales y método. No contienen polígonos oficiales.

## 3. Auditoría de fuentes, edición, CRS y derechos

### Recursos utilizados por la aplicación

| Recurso | Procedencia/edición demostrable | Transformaciones y límites |
|---|---|---|
| `frontend/public/data/geo/censos/2010.geojson` | Rodríguez, CEUR-CONICET; procesamiento local **3B**, 527 unidades, corte 2010. SHA-256 `eb26e004b8c3ab9f77f9c3f72c1ce21482657534312704a2c8f4d25ee6c5d7cf`. Cadena inmediata documentada en 7P-E y `census/SYNC.json`; versión remota exacta no verificada. | Coordenadas geográficas lon/lat, procesamiento web previo. No se modificó un byte. Se usa como proxy contemporáneo, no como polígono de una fecha anterior ni como vector oficial IGN. |
| `geo/referencia/limites-provinciales-actuales.json` | Derivado propio de ese archivo 2010; hash de entrada preservado | Lados compartidos entre provincias distintas; redondeo a cuatro decimales, ahora sin recorte a 1869. Rótulos con ancla interior. Licencia declarada del registro CONICET y cobertura concreta 3B diferenciadas: `license.status: pending`. |
| `geo/censos/1869.geojson` | Mismo paquete 3B; 291 unidades; SHA-256 `0a2ac3caf1cc7cb3d337376d043156ece4aebe4597e6ac86fb60fff380ccd693` | Intacto. Conserva función de censo inicial, referencia individual del marcador de Malvinas y máscara de composición provisional de «Antes»; **ya no define el contorno contemporáneo**. Esos usos auxiliares no son afirmaciones de límites étnicos o soberanía. |
| Piloto IGN histórico | Servicio ANIDA `argymundo_formterrit`, capas 18/15/11; catálogo externo de 7T-B2/B3 | Se mantuvieron datos, hashes, simplificaciones previas y `validity: null`. Reutilización vectorial pendiente; fuente externa al paquete público. |
| Base física | Natural Earth: tierra 5.1.1, islas menores 4.1.0, hidrografía 5.0.0; expediente 7A y `content/base-geografica.fuentes.json` | WGS84, recorte sudamericano y simplificación ya documentados. Dominio público declarado por el proveedor. Intacta y sin divisiones políticas de países vecinos. |

Las incertidumbres 3B se remiten a [7P-E](../fase-7p-e/INFORME-TRAZABILIDAD-CENSAL.md) y [7P-F](../fase-7p-f/INFORME-REGULARIZACION-CENSAL.md). Se retiró de la atribución del derivado la afirmación de una versión remota exacta no acreditada; se conservan autor, enlace persistente, licencia **declarada** y modificaciones. No se obtuvo una autorización de terceros en esta fase.

### Capas oficiales consultadas

El [catálogo Capas SIG](https://www.ign.gob.ar/NuestrasActividades/InformacionGeoespacial/CapasSIG) enlaza expresamente las descargas WFS. Se obtuvieron cuatro respuestas GeoJSON completas, sin truncamiento, con `srsName=EPSG:4326`, esquemas y metadatos disponibles:

| Recurso WFS `ign:` | Registros | Documentación de edición | Derechos documentados |
|---|---:|---|---|
| `provincia` | 24 | [PDF](https://www.ign.gob.ar/capas-sig/metadata/provincia.pdf): creación 26/4/2019, modificación geométrica indicada 21/7/2019, metadato 9/9/2019 | El PDF declara libre uso con cita. |
| `pais` | 1, República Argentina | [PDF](https://www.ign.gob.ar/capas-sig/metadata/pais.pdf): creación 16/4/2019, metadato 9/9/2019. Su conteo genérico de 295 filas no corresponde al WFS actual de una entidad | Libre uso con cita en el PDF; no se tomó ese documento antiguo como prueba de edición exacta del WFS. |
| `linea_de_limite_FA004` | 104 | [PDF](https://www.ign.gob.ar/capas-sig/metadata/linea_de_limite_FA004.pdf): creación/actualización de metadatos 24/10/2021; no fecha individual de todas las geometrías | Libre uso con cita en el PDF. Su campo «tipo de geometría: Punto» no describe las líneas recibidas: otra limitación del metadato. |
| `linea_de_limite_070111` | 164 | El catálogo no ofrece PDF específico; se conservó `DescribeFeatureType`, atributos `fna`, `gna`, `vlj`, `fdc`, `sag` | Enlace de descarga en Capas SIG y condiciones generales; no se inventó una licencia específica o revisión fechada por segmento. |

Las cuatro respuestas identifican CRS **EPSG:4326** y autoridad IGN. La **edición efectiva del servicio no está declarada mediante número de versión o fecha de revisión uniforme**: se identifica esta adquisición del 25/10/2026 mediante URL exacta y SHA-256, no como «versión 2019» de todos los datos. El catálogo describe actualizaciones periódicas; los PDFs no prueban que cada borde descargado sea de su fecha.

Los [términos IGN](https://www.ign.gob.ar/descargas/tyc1.html) permiten reutilización con condiciones: atribuir, conservar metadatos, identificar fecha original en derivados, compartir gratuitamente y no insinuar patrocinio. Esta evidencia corresponde a **Capas SIG enlazadas por el catálogo**, no se traslada a los vectores históricos ANIDA ni resuelve la procedencia de CONICET 3B. **No se incorporó ninguna de estas cuatro geometrías a la aplicación o al build público.**

[ADQUISICION-IGN.json](ADQUISICION-IGN.json) registra las URL WFS completas, PDFs, esquemas, condiciones, tamaños y hashes. Los originales permanecen en la carpeta externa de investigación.

## 4. Correcciones y preservación del funcionamiento

1. **Contorno contemporáneo 2010:** constante separada del censo inicial; este sigue siendo 1869. `Story` solicita la referencia moderna sin alterar la selección censal ni la cronología.
2. **Líneas completas:** generador sin clipping retrospectivo, reproducido con `--check`. Las 23 cadenas son íntegramente derivadas de vértices existentes en 2010.
3. **Rótulo Salta:** el centroide ponderado de una provincia cóncava caía fuera de su superficie, en el entorno de Jujuy. Se eligió un centroide interior de una unidad de Salta cercano al centroide ponderado. No se inventó una localidad ni cambió el nombre. Las nueve anclas norteñas pasan ahora el control interior; antes pasaban ocho.
4. **Fechas sin mezcla:** con límites actuales activados, una referencia `earlier-reference` queda solo en documentación; no se modifica su fecha ni se elimina su fuente. Al desactivar el control vuelve a verse con fecha en el rótulo. Los documentos del año y las geometrías respaldadas no se excluyen por esa regla.
5. **Referencia moderna identificada:** la leyenda declara «referencia aproximada, base 2010»; no afirma que existiera esa división provincial en 1782 o 1989.
6. **Compatibilidad:** 2010 agrupa las islas y contiene el sector antártico. Se preservó el marcador individual de Malvinas con su recurso anterior y se limitó **solo el encuadre inicial** a continente/entorno próximo para no alejarlo hasta el polo. No se recortó ni borró geometría. Las sombras provisionales de «Antes» conservan expresamente su máscara gráfica previa; no se cambió el catálogo indígena.

Los tests detectaron durante la intervención la pérdida inicial del marcador insular y diferencias de mensajes de referencia: se corrigió el comportamiento y se conservaron sus aserciones. También se delimitó el estilo tenue de 7T-E a geometrías contextuales; el contrato de trazo de una geometría verificada sigue vigente. La única actualización de un test anterior cambia la expectativa de la URL de la silueta de 1869 a **2010**, reflejando la corrección solicitada.

## 5. Qué diferencias sí tienen un fundamento histórico

La [ley 3906, sancionada el 9/1/1900](https://www.argentina.gob.ar/normativa/nacional/ley-3906-285053), denomina Territorio de Los Andes al territorio referido a la delimitación de 1899. El [índice oficial del Boletín de 30/9/1943](https://www.boletinoficial.gob.ar/seccion/primera/19430930) identifica el decreto 9375/1943 de división en tres fracciones; la síntesis cartográfica institucional del IGN relaciona el reparto con Jujuy, Salta y Catamarca. No se realizó un nuevo cotejo jurídico integral del decreto ni se le asignaron contornos precisos.

Por tanto, **es coherente que una referencia de 1869 no sea intercambiable con la organización contemporánea de la Puna**. Esto no acredita cada borde de 1869, 1852 o 1884 ni convierte una jurisdicción nominal en control efectivo. El error corregido fue proyectar esa extensión antigua sobre una referencia que se anunciaba actual. Las diferencias menores entre el proxy 2010 y IGN contemporáneo no se clasifican como históricas sin documentos específicos.

**Siguen faltando recursos históricos completos y fechados**, especialmente para 1820 exacto, 1884 y la organización de 1989. El piloto conserva 1782 y referencias parciales anteriores; no se incorporó un nuevo mapa de 1884 ni se extendió jurídicamente la vigencia de 1852.

## 6. Pruebas, capturas y límites del cotejo

- **TypeScript:** correcto.
- **121 tests en ocho suites:** todos correctos (`norte7te2`, 6H, 7A, 7T-B1/B2/B3, 7T-D y Campeones 7T-E). Tras preservar la composición de «Antes», se repitieron 30 tests de sus regresiones directamente afectadas (30/30); al corregir los textos y atribución del panel se repitieron 42 tests (42/42). Se conservaron las protecciones de fuente/época y vértices de origen; no se modificaron validadores para obtener un resultado favorable.
- **20 comprobaciones del navegador:** correctas, escritorio 1440×900 y móvil 390×844, consultas 1782/1820/1852/1884/1989/2026 y un enlace al acontecimiento real del **19/10/1989 sin inspector**. Se revisó la combinación de referencias con y sin límites actuales. Otras tres comprobaciones posteriores confirmaron las sombras provisionales de «Antes», el acontecimiento real de 1989 y la ausencia de errores JavaScript. No hay malla censal general.
- Las consultas con `fechaTerritorial` son del inspector local: no cambian la fecha del relato. La comparación «1989» antes/después usa ese inspector sobre el mismo paso; se añade una captura independiente del acontecimiento real de 1989 para no confundirlos.
- Las suites emiten algunos avisos React `act` en jsdom; no se hizo una refactorización general de tests. No se ejecutó la batería completa de E2E.

Capturas inspeccionadas, todas **fuera de Git**:

```text
/home/bucci/.local/share/un-territorio-en-el-tiempo/7t-e2/visual/
  antes-1852-actual.png       despues-1852-actual.png
  antes-1989-actual.png       despues-1989-actual.png
  antes-2026-actual.png       despues-2026-actual.png
  antes-movil.png            despues-movil.png
  despues-1989-real.png
```

[VALIDACION-NAVEGADOR.json](VALIDACION-NAVEGADOR.json), [PRUEBAS.json](PRUEBAS.json) y [AISLAMIENTO-PUBLICO.json](AISLAMIENTO-PUBLICO.json) conservan resultados y hashes de capturas. El build público técnico con staging vacío no incluye datos IGN ni expone el endpoint de investigación o archivos externos; los HTTP 200 observados son HTML de fallback. No constituye una entrega editorial aprobada. El servidor permanente **5199** no fue detenido ni reiniciado.

### Incertidumbres que no se ocultaron

- Al comparar los contornos extraídos con la unión de sus unidades se detectaron dos anillos con auto-intersección: uno en el contorno antiguo y otro en CABA del contorno 2010. Se repararon **solo copias en memoria para el cálculo**; no datos ni polígonos de la aplicación.
- Queda un residuo de cotejo del contorno 2010 de unos **0,0145 km² en Chaco** respecto de la unión de sus unidades. No es la pérdida extensa de la Puna ni se presentó como resuelto. Cambiar la tolerancia de unión de cinco a ocho decimales produjo el mismo resultado: no se aplicó una falsa solución por redondeo. Corregirlo exige revisar el ensamblaje topológico con las fuentes; no modificar límites por observación de una captura.
- El proxy 2010 y los datos oficiales difieren por generalización y procedencia; no son adecuados para certificar superficies, cursos limítrofes o controversias interprovinciales. Las restricciones/fechas de cada recurso y los problemas de edición de metadatos siguen documentados.

## 7. Estado editorial y siguiente acción

Solo cambia el hash de **`component:limites-actuales`**, de `d498a207d2c3e6030670fd92149ec8be4c5cace37be69faf1f1f244c312151ac` a **`e251cf5ba99c0cfa8f9c7a8b031f5e79f7db21106813a04bb9003fe324f3b4fe`**. Las otras 294 unidades mantienen sus hashes; no se actualizaron manualmente matrices antiguas ni se generaron aprobaciones.

El componente declara ahora expresamente el derecho pendiente sobre la correspondencia del archivo 3B y la versión remota. El validador existente informa dos bloqueos propios —marcador `pending` y licencia pendiente—, además de los **23 problemas censales que permanecen idénticos**. Ledger intacto, **cero aprobaciones**; la publicación sigue bloqueada. Ver [ESTADO-EDITORIAL.json](ESTADO-EDITORIAL.json).

Siguiente acción concreta: revisión humana de esta referencia corregida y de su atribución/procedencia; si se exige fidelidad oficial superior, preparar después una referencia contemporánea IGN coherente, generalizada de forma controlada, con edición identificada y unidades 6P propias. No sustituir todo el atlas ni adoptar la geometría oficial moderna para épocas pasadas.

## 8. Reproducción acotada

Los originales SIG y las copias de análisis están en `/home/bucci/.local/share/un-territorio-en-el-tiempo/7t-e2/`. No se versionan vectores oficiales. Scripts propios:

```sh
python3 -B research/fase-7t-e2/adquirir_ign.py --out /home/bucci/.local/share/un-territorio-en-el-tiempo/7t-e2/ign
node research/fase-7t-e2/exportar_cotejo.mjs --out /home/bucci/.local/share/un-territorio-en-el-tiempo/7t-e2
# Requiere shapely y pyproj en un entorno de análisis, no en el frontend:
PYTHONPATH=/tmp/7te2-libs python3 -B research/fase-7t-e2/comparar_norte.py --out /home/bucci/.local/share/un-territorio-en-el-tiempo/7t-e2
cd frontend
node scripts/build-provincial-reference.mjs --check
PHASE=despues SHOTS_DIR=/tmp/territorio-7te2/visual node scripts/e2e-norte-7te2.mjs
```

El exportador recupera el derivado anterior desde el commit inicial, sin cambiar checkout. La adquisición reutiliza caché; una captura remota nueva requiere otra carpeta y cotejar hashes. En esta sesión se usaron Shapely 2.2.0 y pyproj 3.8.0 instalados en `/tmp`; no se cambiaron dependencias del proyecto.

No se modificaron los diez GeoJSON censales, los recursos IGN históricos, bibliografía, cronología ni ledger. No hubo push, merge, despliegue, worktrees nuevos ni una reconstrucción de otros períodos. La fase termina con su commit local.
