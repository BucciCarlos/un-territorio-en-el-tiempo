# E20 · Recuperación postpublicación, etapa 1

Fecha: 2026-10-31. Rama: `e20-recuperacion`, creada desde `5ea5de0f8b60fc011df4e97e372ac18231752d80`.

## Resultado y protección de producción

Se prepararon versiones públicas acotadas de los cuatro asentamientos solicitados, las ocho organizaciones indicadas y sus dependencias. **No se registraron aprobaciones nuevas ni se publicó la ampliación.** La rama de producción `rescate/e19-interrumpido-20261030` permanece en `5ea5de0`. No hubo push, fusión ni despliegue.

El registro real `frontend/content/aprobaciones.json`, su declaración pública y las seis retenciones se conservan. No se modificaron ANTES, censos, comparación de límites, cronología, Malvinas, epílogo, estilos ni cámaras. Los 2.086 archivos sin seguimiento preexistentes no se incorporan al commit.

## Cambios de contenido y procedencia

### Barco, Santiago e Ibatín

- `lugar-barco-i`, `lugar-barco-iii` y `lugar-santiago-1553`: selección explícita de las hipótesis regionales documentadas, la declaración de emplazamiento desconocido y referencias contemporáneas ya existentes. Se conservan íntegramente las hipótesis disputadas en revisión; no se trasladan a la propuesta pública. Los campos pendientes y sus reconocimientos no se convierten en verificaciones realizadas.
- `lugar-ibatin`: referencia propia del asiento de San Miguel de Tucumán entre 1565 y 1685. Copia exactamente la referencia arqueológica actual previamente registrada dentro de Barco I, con su contraste Wikidata/OSM y sus licencias. Reutiliza `6R:R5` (Turismo Tucumán) y `6R:R6` (estudio arqueológico). No identifica Ibatín con Barco I ni establece el punto exacto de un acto fundacional.
- La ubicación inicial de San Miguel y su vínculo de traslado pasan a depender de `lugar-ibatin/ref-ibatin`, manteniendo las coordenadas preexistentes. Los demás vínculos Barco I → II → III → Santiago y la red urbana conservan sus datos, naturaleza esquemática y limitaciones; pueden proyectarse cuando sus lugares estén aprobados.

La selección de hipótesis forma parte del hash de cada versión propuesta. El mecanismo rechaza referencias inexistentes, hipótesis puntuales o disputadas y su uso sobre lugares indígenas. No es una excepción a las aprobaciones, derechos o dependencias existentes.

### Ocho organizaciones y Cuyo

| Organización | Respaldo existente utilizado | Alcance conservado |
|---|---|---|
| `6S:E-RP1617` | `6S:T07`, campos de la entidad | Sede en Buenos Aires; 1617–1782 con precisión anual |
| `6S:E-VRP` | `6C:virreinato-1776`; `6D:h04-mayo` | Creación de 1776 y cese de la fase de sede en 1810; no frontera ni desaparición automática de toda organización |
| `6S:E-PLAN-MZA` | `5D:ordenanza-intendentes-1782`; `6S:T10` | Sede proyectada, no instalación consumada |
| `6S:E-PLAN-TUC` | Ídem | Sede proyectada, no instalación consumada |
| `6S:E-SL` | `6S:T18`, entidad y fuente `6S:S29` | Localidad actual de San Luis como referencia de sede |
| `6S:E-LR` | `6S:T21`, entidad; lugar La Rioja existente | Referencia de sede, sin extensión territorial inferida |
| `6S:E-CAT` | `6S:T25`, entidad y fuente `6S:S39` | Localidad actual de Catamarca como referencia de sede |
| `6S:E-ER-FED` | `6S:T30`, entidad y fuente `6S:S42` | Referencia de sede Paraná, dentro del alcance documental del registro |

Se incorporan tres fichas de referencia de sede (`lugar-sede-san-luis`, `lugar-sede-catamarca`, `lugar-sede-parana`) que reutilizan las coordenadas Georef ya registradas en E19, sin crear geometrías. Las lecturas parciales de las fuentes siguen declaradas como tales; citar una fuente no concede permiso para reproducirla.

El generador comprueba la concordancia de entidad, sede y extremos citados, incluidas su fecha y precisión. El extremo de alcance debe coincidir con el cierre real del catálogo de estados; no significa extinción histórica. Se admite la variante nominal ya documentada «San Miguel del Tucumán» / «San Miguel de Tucumán», sin aproximar coordenadas.

**Corrección de precisión explícita:** RP1617 utilizaba días concretos procedentes de una propuesta. Los campos del acontecimiento registrado solo acreditan los años 1617 y 1782. Se conserva esa precisión anual en lugar de presentar los días como documentalmente comprobados. Las otras fechas se mantienen con las citas efectivamente registradas. Esta versión requiere revisión del autor.

`dependencia-cuyo-1776` queda técnicamente preparada al normalizar el Virreinato. El filtrado sigue exigiendo ambos extremos y todas las dependencias aprobadas; las pruebas verifican su exclusión si falta el acontecimiento del Virreinato.

## Comparación reproducible

Referencia anterior: datos del `dist-public` conservado de la versión presentada. Columna preparada: composición exclusivamente en memoria con autorizaciones sintéticas de prueba; **no es un build autorizado ni lo que actualmente sirve Netlify**.

| Colección pública | Presentada | Preparada, si se autorizan las versiones exactas | Diferencia |
|---|---:|---:|---:|
| Fichas de lugares | 2 | 9 | +7 |
| Asentamientos | 12 | 16 | +4 |
| Organizaciones con sede | 17 | 25 | +8 |
| Organizaciones sin ubicación | 18 | 18 | 0 |
| Conexiones | 8 | 18 | +10 |
| Redes urbanas | 0 | 1 | +1 |
| Acontecimientos visuales | 21 | 21 | 0 |
| Expediciones | 5 | 5 | 0 |

No se retira ningún ID de estas colecciones. Asentamientos preparados: `barco-i`, `barco-iii`, `santiago-del-estero`, `san-miguel-de-tucuman`.

Conexiones adicionales preparadas: `barco-i-ii`, `barco-ii-iii`, `barco-iii-santiago`, `traslado-san-miguel`, `dependencia-cuyo-1776`, `red-tucuman-ibatin`, `red-tucuman-cordoba`, `red-tucuman-salta`, `red-tucuman-la-rioja`, `red-tucuman-jujuy`. Red: `red-tucuman`.

Los registros estructuralmente sin versión aprobable del componente territorial pasan de 32 a 23: nueve asentamientos y catorce organizaciones que quedan fuera de esta etapa. Los cuatro asentamientos ahora preparados tenían además dependencias de lugares no aprobados: no deben confundirse ambas causas de exclusión.

## Validación focalizada

- `npm run typecheck`: correcto.
- `npm run test -- tests/e20-recuperacion-etapa1.test.ts`: 7 aprobadas. Comprueba selección acotada, conservación de coordenadas e hipótesis editoriales, procedencias, precisión y límites de alcance, cantidades de la proyección, retenciones, ausencia de filtraciones y dependencias negativas.
- `npm run test -- tests/e19-f6b-publicacion.test.ts`: 7 aprobadas. Conserva controles de acontecimientos, anclas, expediciones, fuentes internas, retenciones y rechazo de hashes desactualizados.
- `node scripts/build-places.mjs --check`: correcto, 22 lugares de revisión; no equivale a 22 lugares autorizados.
- `node scripts/build-territorios-historicos.mjs --check`: correcto, datos generados concordantes.
- `node scripts/publish.mjs check`: ejecutado una vez, salida 1. Único bloqueo declarado: aprobación del componente territorial con hash anterior. No es un fallo técnico ocultado ni una autorización para actualizar el registro.
- `git diff --check`: correcto.

Total de casos focalizados distintos: **14 aprobados, cero fallos**. No se ejecutaron suites generales, inspecciones visuales masivas ni nuevas investigaciones históricas. No se invocó `build:public`: sin nueva aprobación legítima, su ejecución no produciría la ampliación autorizada y eliminaría el resultado local anterior.

## Decisiones pendientes y Deploy Preview

Se entrega `frontend/docs/revision/recuperacion-etapa1-propuesta.json` con **ocho decisiones sin firmar**, hashes exactos, alcances en `false`, reconocimientos exigidos separados de los aceptados y dependencias:

1. Nueva versión de `component:territorios-historicos`, SHA-256 `379d50bf3708c14dca7ac485720e6481d483dbe2daa59b38785977126dc8f438`. La aprobación anterior no cubre estos cambios.
2. Versiones acotadas de Barco I, Barco III y Santiago.
3. Nueva ficha independiente de Ibatín.
4. Tres referencias de sedes actuales: San Luis, Catamarca y Paraná.

El autor debe decidir expresamente los alcances y reservas indicados en esa propuesta, incluyendo la selección regional y la precisión anual de RP1617. No se da por realizada investigación pendiente ni se conceden permisos de terceros. Las ocho organizaciones son registros del componente territorial, no ocho aprobaciones autónomas añadidas al registro.

**La rama queda preparada para revisión, pero aún no para una Deploy Preview pública ampliada.** Tras las decisiones del autor: registrar solo las aprobaciones efectivamente otorgadas, comprobar hashes, ejecutar `publish.mjs check`, generar `build:public` y revisar la ampliación en una preview de esta rama, sin fusionar ni desplegar producción. Las fichas indígenas pendientes y los otros 23 registros no se habilitan con esta propuesta.

## Archivos de esta intervención

- Fuentes: `frontend/content/localizaciones.base.json`, `frontend/content/territorios-historicos.base.json`.
- Generados: `frontend/public/data/localizaciones/catalogo.json`, `frontend/public/data/territorios/historicos.json`.
- Generador: `frontend/scripts/build-territorios-historicos.mjs`.
- Proyección y contrato de módulo: `frontend/scripts/lib/publication.mjs`, `frontend/scripts/lib/publicPlaceProjection.mjs`, `frontend/scripts/lib/publicPlaceProjection.d.mts`.
- Pruebas: `frontend/tests/e20-recuperacion-etapa1.test.ts`.
- Propuesta sin aprobar: `frontend/docs/revision/recuperacion-etapa1-propuesta.json`.
- Este informe.
