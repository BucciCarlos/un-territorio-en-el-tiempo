# Fase 6B — Preparación de integración histórica y cartográfica

**Fecha:** 15/10/2026. **Estado:** paquete técnico preparado para revisión humana; no integrado ni publicable. El trabajo y todos los archivos nuevos están confinados a `research/integracion-historica-concurso/`. No se modificaron `frontend/`, `data/` ni archivos originales de 5G/5H; no se publicó, desplegó, contactó titulares ni usó GitHub público.

## Resultado ejecutivo

Se preparó un paquete congelado y trazable para que la siguiente fase pueda probar consumo 5D sin migrar aún el producto. Conserva la forma de los 14 objetos 5H ya simulados en el contrato de presentación 5D, añadiendo gates explícitos por fuera del tipo 5D. Ninguno tiene aprobación de publicación. Se conservan los diez registros originales y los cuatro candidatos adicionales con sus reservas y estados originales. Salinas Grandes permanece únicamente en el snapshot de excluidos.

La única secuencia corta recomendada para revisión comprende siete IDs: Ordenanza de Intendentes (1782), Pilar (1820), Cuadrilátero (1822), San Nicolás (1852), Constitución (1853), Ley 28 (1862) y Ley 1532 (1884). Es un orden de lectura propuesto, no una decisión editorial ni un texto narrativo nuevo. Los siete acontecimientos restantes siguen disponibles para revisión completa.

La capa de 1884 se ofrece solo para revisión, a escala nacional, rotulada como jurisdicción administrativa nominal y nunca como control efectivo. Aunque 5G la clasificó apta para integración provisional, persiste procedencia de segmentos no declarada y hay incertidumbre legal/geográfica suficiente para no proponer su activación pública inmediata. Georef se conserva como referencia contemporánea, pendiente de decisión de presentación y atribución final. No se incluye ni recomienda ninguna capa OHM anterior a 1884.

## Inspección y compatibilidad

Se revisaron íntegros `research/cartografia-historica-3/FASE5G.md`, `research/contenido-editorial-v2/FASE5H.md` y el contrato de presentación documentado por `frontend/FASE5D.md`; también `contrato-capas.md`, `contrato-editorial-v2.md`, los resultados de 1884 y Georef, la matriz de licencias/procedencia 5G, `licencias-y-citas.md`, el contrato TypeScript/esquema, validadores y exclusiones. La simulación original de 5H muestra compatibilidad estructural con `EditorialEvent` de 5D; su compilación TypeScript estricta pasó en una copia temporal. Los cambios mínimos pendientes para la fase de integración son:

1. Hacer que un adaptador del frontend lea este paquete y conserve el envoltorio de revisión; extraer `presentationEvent` solo en el límite del validador/presentación.
2. Ampliar el constructor/manifest de 5D para 14 candidatos y un retenido, cargando los retenidos desde `excluded-5h.json`; mantener los 15 candidatos excluidos y la regla especial de Salinas Grandes. No copiar los campos v2 a `editorial.ts` hasta acordar cuáles necesita la UI.
3. Reemplazar pruebas o textos acoplados a diez hitos/cinco condicionados por reglas sobre los estados/gates; no retirar ni debilitar validadores. Incorporar `validateEditorialV2` si se decide consumir los campos enriquecidos.
4. Mantener los hitos como `validation.pending`, `reviewStatus.en_revision`, `cartographicRelation.none`; no crear relaciones evento↔polígono basadas solo en coincidencia temporal.
5. Cargar cada capa desde un manifiesto separado y solo tras decisión humana. Conservar licencias y atribuciones junto a las geometrías; no activar automáticamente `paquete/layers.json`.

El frontend actual trabaja con `EditorialEvent` y el modelo de grandes períodos; las geometrías candidatas usan el contrato GIS independiente de 5G. No existe aún relación documental entre los 14 eventos y las capas candidatas. La capa de 1884 no llena cartografía de otras fechas.

## Estados de acontecimientos

| Estado en este paquete | Cantidad | Tratamiento |
|---|---:|---|
| Candidatos 5H con corroboración documental registrada (`editorial.estado = solida`) | 14 | Disponibles para revisión; los 10 originales y los cuatro adicionales conservan sus reservas |
| Revisión editorial humana pendiente | 14 | Sin registro de decisión |
| Revisión histórica especializada pendiente | 14 | Sin registro de decisión |
| Derechos pendientes | 14 | Sin autorización de reproducción/uso de la obra |
| Aprobados para publicar | **0** | Ninguno |
| Condicionado retenido | 1 | Salinas Grandes (1841), solo en `inputs/excluded-5h.json` |
| Otros candidatos excluidos en 5H | 15 | Se conservan sus motivos en el mismo snapshot |

La clasificación `solida` equivale a corroboración según 5H y no cancela reservas, revisiones ni permisos. Los candidatos adicionales son Gran Alzamiento Diaguita, Ley 947, Ley 14.037 y Ley 23.775. El alzamiento mantiene cierres alternativos 1637/1640/1643 y falta de consulta indígena; Ley 947 conserva alternativas de día 4/5 de octubre; Ley 14.037 separa sanción, promulgación e implementación; Ley 23.775 mantiene observada la disposición de límites. El Pacto de Flores conserva discrepancia 10/11 de noviembre. Otras incidencias constan en los registros 5H originales preservados en la estructura editorial de cada evento y fuentes.

## Selección compacta para decisión autoral

La hoja editable [revision-humana.csv](revision-humana.csv) trae los 14 acontecimientos, prioriza siete para la lectura breve y deja vacías las decisiones humanas. No implica visto bueno alguno.

| Prioridad | ID / acontecimiento | Motivo de orden propuesto | Reserva a leer antes de decidir |
|---:|---|---|---|
| 1 | `ordenanza-intendentes-1782` | Abre la secuencia institucional | No confundir Ordenanza de 1782 con Real Orden de 1783; reserva de interpretación colonial |
| 2 | `pacto-pilar-1820` | Primer hito de la secuencia política posterior a la independencia | Acontecimiento y fuentes permanecen en revisión |
| 3 | `tratado-cuadrilatero-1822` | Continúa la secuencia de acuerdos interprovinciales | Lectura parcial registrada |
| 4 | `acuerdo-san-nicolas-1852` | Acuerdo anterior a la Constitución | Revisar evidencia y alcance de la afirmación |
| 5 | `constitucion-1853` | Hito constitucional del conjunto | Transcripción colaborativa; solo referencia/cita permitida por el registro |
| 6 | `ley-28-1862` | Puente explícito al marco de territorios nacionales | Evitar inferir control efectivo a partir de jurisdicción |
| 7 | `ley-1532-1884` | Conecta contenido con candidata cartográfica de 1884 | Chubut 42°/46° sin resolver; publicación oficial/fin no determinados |

Este orden usa hechos ya registrados. No redacta una interpretación nueva ni agrega causalidad. Los otros hitos no quedan descartados.

## Capas y límites de presentación

| Capa | Features | Estado para esta fase | Uso acotado / reservas |
|---|---:|---|---|
| Gobernaciones de 1884 (La Pampa, Neuquén, Río Negro, Chubut, Santa Cruz, Tierra del Fuego) | 6 | Disponible solo para revisión, provisional; no activar públicamente | Jurisdicciones nominales aproximadas, NO control efectivo; escala nacional (≤1:5.000.000). Solo 6 de 9 gobernaciones. Geometría usa costas, ríos y frontera actuales; verificación perimetral 0–26% y Neuquén 0%. Chubut conserva discrepancia de transcripción 42°/46°; tramo de hielo sin demarcar. No completar faltantes ni fechar fin por inferencia. Cada feature y segmento conserva versión, fuente/licencia y estado de procedencia disponible. |
| Provincias actuales Georef | 28 features (24 jurisdicciones; provincia 94 separada en cinco partes) | Referencia contemporánea, pendiente de decisión; no histórica | CC BY 4.0: atribución «Servicio Georef – argentina.gob.ar/georef» e indicación de modificaciones. Mantener separadas Isla Grande/Tierra del Fuego, Malvinas, Georgias, Sandwich y Antártida; sus notas de estatus/procedencia requieren revisión. Generalizada, no apta para medición. |
| OHM pre-1884 | 0 | No incluida | Candidatas rechazadas, pendientes o bloqueadas por defectos/derechos en 5G no pasan al paquete. |

La incertidumbre de Chubut es una discrepancia entre transcripciones y no una errata probada de la ley. La capa de 1884 no debe ilustrar una historia territorial como si fuera una frontera física o un territorio efectivamente ocupado. Si el diseño inmediato no puede mostrar el aviso permanente, escala y procedencia por segmento, mantenerla en la revisión técnica sin activar.

## Matriz compacta de riesgo, derechos y procedencia

| Riesgo | Estado/evidencia | Decisión o bloqueo previo a publicación |
|---|---|---|
| Corroboración confundida con aprobación | Riesgo alto; 14 eventos en revisión, sin validación humana | Guardar gates separados; aprobación explícita con autor/fecha/registro antes de publicar |
| Agencia indígena narrada sin voces ni consulta | 5H: ninguna fuente indígena leída; consulta no iniciada y sin autorización | No tratar los cuatro candidatos como contenido listo. Revisar lenguaje y consulta autorizada; alzamiento es sensible |
| Geometría 1884 confundida con control | Jurisdicción nominal de la Ley 1532; perímetros en su mayoría aproximados con cartografía actual | No activar hasta aprobar leyenda persistente, límite nacional de escala y procedencia; no asociar a controles ni a eventos sin fuente |
| Segmentos OHM con procedencia incompleta | 450 vías: fuente detallada solo en parte; PGS/Bing y 76 vías sin fuente incluyen incertidumbre; CC0 declarado por OHM no prueba derechos de aportes copiados | Riesgo bajo-medio según 5G; despejar origen/atribución, confirmar PGS y Bing, o mantener revisión solamente |
| Transcripción legal de Chubut | 42° vs 46° en dos transcripciones; no se consultó escaneo del Registro Nacional p. 857 | No resolver por inferencia ni llamar errata; conseguir/consultar escaneo y registrar revisión |
| Georef y partes territoriales | CC BY 4.0; proveedor IGN; reparación/división de geometría y descarte de partes; clasificación de estatus fue realizada en 5G y requiere revisión | Atribuir, declarar cambios, evitar tergiversación; revisar Ley 23.775 vigente, partes 94/Orcadas y decisión de visualización antes de activar |
| Licencias de obras/fuentes editoriales | 53 fichas: usos A/B, C solo según lectura; D reproducción no autorizada; E transformación cartográfica no autorizada. 32 casos jurídicos abiertos | No reproducir contenido, mapas o figuras; NC-ND no da permiso D/E. Completar revisión jurídica, cesión del concurso y derechos antes de publicar |
| Fuentes de OHM anteriores a 1884 | Incluyen defectos históricos demostrados y una derivación de PNG CC BY sin atribución; 72–90% de longitud sin fuente en parte del período | Excluidas; no incorporar ni reconstruir con ellas en esta fase |
| Citas y transcripciones de normas | Fuentes/titulares de transcripciones pueden tener licencias propias | Usar solo referencias y hechos atribuidos existentes; citas breves siguen sujetas a revisión registrada |

No se incorporaron mapas, figuras ni ilustraciones generadas por IA. Tampoco se enviaron solicitudes ni se reutilizaron borradores de permiso.

## Pruebas y reproducibilidad

| Verificación | Resultado observado |
|---|---|
| 5G `scripts/validar_contrato.py` sobre las dos capas congeladas | PASS, 0 errores/avisos en ambas |
| 5H `scripts/run_all.sh` ejecutado en copia completa de fuentes y frontend de solo lectura en `/tmp/fase6b-5h-repro` | PASS: regeneración; 61/61 integridad; tipos; validadores 3A/5D; reglas v2; 56/56 negativas; 40 piezas; simulación 5D con 0 incidencias |
| `python3 -I -m unittest discover -s research/integracion-historica-concurso/tests -v` | PASS, 12 pruebas, incluye rechazo de evento no aprobado, período desconocido, activación histórica inválida, atribución ausente, NC-ND sin usos D/E y GeoJSON histórico inválido contra validador 5G |
| Validación 1884 por reconstrucción de OHM | No repetida: la reproducción requiere respuestas OHM y archivos fuente cartográficos externos fijados en el informe 5G; los hashes/resultados guardados se conservaron y el GeoJSON entregado se validó con el contrato |

La simulación de constructor ejecutada inicialmente desde el origen fue rechazada por revisión automática porque podía reescribir artefactos 5H. Se reprodujo después desde la copia temporal aislada; su resultado fue satisfactorio. El entorno temporal solo tuvo que completarse copiando paquetes ya presentes localmente (`typescript`, `@types/geojson`, esbuild); no se instaló nada.

Comandos del paquete, desde la raíz del proyecto:

```sh
python3 -I research/integracion-historica-concurso/adaptar.py
python3 -I -m unittest discover -s research/integracion-historica-concurso/tests -v
python3 -I research/cartografia-historica-3/scripts/validar_contrato.py \
  research/integracion-historica-concurso/inputs/territorios-1884.geojson \
  research/integracion-historica-concurso/inputs/provincias-georef.geojson
```

La regeneración de 5H desde originales escribe en esa fase. Para repetirla sin alterar la carpeta original, preparar una copia temporal que contenga `research/contenido-editorial-v2`, `research/contenido-editorial`, `research/revision-editorial` y copias de solo lectura de los insumos necesarios de `frontend/src`, `frontend/public/data`, `frontend/scripts/build-editorial.mjs` y dependencias locales `typescript`, `@types/geojson`, `esbuild`/`@esbuild`; después ejecutar `bash research/contenido-editorial-v2/scripts/run_all.sh` desde la raíz temporal. El script produce salidas en la copia 5H, nunca en el proyecto.

## Instrucciones exactas para la fase siguiente

1. Antes de editar, comprobar que no cambió la fuente 5H/5G/5D; contrastar `paquete/manifest.json` y sus SHA-256. Si hubo cambios, regenerar los snapshots y volver a correr pruebas.
2. Trabajar en la fase/directorio que autorice la próxima tarea. Copiar a una rama de trabajo aislada solo los eventos marcados por revisión; no modificar `inputs/` como efecto lateral del build.
3. Obtener decisión humana registrada por separado para cada fila de `revision-humana.csv`: revisión editorial, histórica especializada, autorización cartográfica, revisión de derechos y autorización explícita de publicación. Dejar pendiente cualquier gate sin responsable, fecha y referencia.
4. Integrar primero eventos como candidatos 5D manteniendo `pending`, `en_revision`, `provisional: true` y `cartographicRelation.none`. Cargar los 14 solo si así se decide; la prioridad de siete no autoriza omitir reservas.
5. No integrar Salinas Grandes. Preservar los restantes excluidos y condicionados desde el JSON de exclusiones; no añadirlos a períodos, textos ni búsquedas públicas.
6. Mantener las capas fuera de la carga pública hasta la decisión indicada en la matriz. Si se autoriza Georef, atribuir «Servicio Georef – argentina.gob.ar/georef», indicar reparación/división, conservar las cinco piezas separadas y las notas de estatus.
7. Si se aprueba mostrar 1884, presentarlo solo a escala nacional con rótulo inequívoco «jurisdicciones nominales aproximadas, no control efectivo», procedencia/incertidumbre y fecha de captura. No interpolar años ni corregir/recortar polígonos para completar el área.
8. Validar desde copia temporal: tipos 5D, validador real 5D, validador GIS y negativas para estado, fecha/período, geometría, procedencia, atribución y fuente. Repetir pruebas del proyecto afectadas y comparar hashes/estados antes y después.
9. No desplegar ni publicar automáticamente. El estado final de publicación requiere revisión humana y autorizaciones registradas.

## Archivos del paquete

- `paquete/events-review.json`, `layers.json`, `sources-review.json`, `manifest.json`: salida normalizada y huellas.
- `inputs/`: snapshots exactos de eventos 5D simulados, períodos, fuentes y exclusiones 5H; GeoJSON, segmentos, validaciones y pendientes 5G. Sirven para auditoría, no como lista automática de publicación.
- `adaptar.py`, `tests/test_package.py`: construcción determinista y negativas.
- `revision-humana.csv`: hoja de selección/decisión del autor.
- `CONSUMO.md`: contrato breve de consumo frontend.
- `MATRIZ_RIESGOS.md`: registro de bloqueos y evidencias pendientes en formato operativo.

### Bloqueos concretos

- Ningún acontecimiento tiene aprobación editorial, histórica, de derechos o de publicación.
- Las consultas a comunidades indígenas no se iniciaron y no se deben dar por autorizadas.
- La geometría de Chubut depende de resolver una discrepancia mediante el Registro Nacional; el escaneo no está en los insumos.
- Segmentos de 1884 conservan tramos sin procedencia verificable y geometría aproximada; por eso no se recomienda activar la capa ahora.
- Falta decisión sobre estatus/rotulado de las cinco partes de Georef y revisión legal del tratamiento de Antártida/Islas.
- Licencia de las obras editoriales del propio proyecto y 32 revisiones jurídicas señaladas por 5H siguen abiertas.
