# Fase 7-I1 — Integración controlada y base candidata

16 de octubre de 2026. Rama **`integracion-7-i1`**, worktree `/home/bucci/Proyectos/un-territorio-en-el-tiempo-7-i1`. **Candidata a base común de desarrollo, pendiente de revisión visual del autor.** No implica aprobación histórica, geográfica, editorial o de derechos. La publicación real sigue bloqueada y el ledger continúa vacío.

## 1. Reconocimiento y grafo inicial

Se verificaron el repositorio, remoto `git@github.com:BucciCarlos/un-territorio-en-el-tiempo.git`, las ramas, los commits y sus ancestros. Los cinco worktrees existentes estaban limpios antes de crear el sexto, destinado exclusivamente a esta integración. No se cambió la rama activa de ningún otro worktree.

| Referencia | Commit verificado | Relación comprobada / decisión |
|---|---|---|
| `fase-7a-base` | `6e86070` | Ancestro de `90e1764` |
| `fase-7b-barco` | `166c52f` | Ancestro de `90e1764` |
| `fase-7b2-integracion` | `90e1764` | Punto de partida de la integración |
| `fase-7b-cronologia` | `eed2cbf` | Base común con 7B-2: `166c52f`; integrada por merge |
| `fase-7p-bloqueos` | `48240d2` | Base común con 7B-2: `166c52f`; integrada por merge, incluyendo su antecedente 7P-A `67aa23d` |
| `fase-7b2-datos` | `cf4f36f` | Base común: `6e86070`; no se fusiona: sus 16 archivos ya estaban incorporados, idénticos, en `90e1764` |
| `fase-7c-piloto` | `ccde843` | Base común: `6e86070`; no integrada |

```text
6e86070 (7A) ── 166c52f (7B-1) ── 90e1764 (7B-2)
    │                 ├── eed2cbf (cronología)
    │                 └── 67aa23d (7P-A) ── 48240d2 (7P-B)
    ├── cf4f36f (preparación indígena)
    └── ccde843 (piloto territorial)
```

El [grafo de las referencias iniciales](docs/integracion-7-i1/grafo-referencias-iniciales.txt) conserva también su relación con `main` y 6Q. [trazabilidad.json](docs/integracion-7-i1/trazabilidad.json) registra hashes completos, ancestros comunes, comparación de archivos y el inventario integrado. Los informes anteriores se leyeron como evidencia de cada fase; sus cifras históricas no se impusieron a la integración.

## 2. Estrategia de integración y conflictos

Se eligieron **dos merges locales `--no-ff`**, porque ambas ramas eran hermanas de 7B-2 y convenía conservar su trazabilidad completa. No se hizo cherry-pick duplicado, rebase ni integración a `main`.

1. **`0873fd2`**, merge de cronología sobre `90e1764`. Conflictos en `frontend/README.md` y `package.json`: se conservaron tanto los comandos de pueblos originarios como los de cronología. El CSS se fusionó automáticamente y se verificó después en navegador.
2. **`12c21e5`**, merge de 7P-B sobre el resultado anterior. Conflictos en `docs/revision/index.html` y `unidades.csv`: se resolvieron regenerando los tres archivos de revisión desde el inventario combinado de **295 unidades**. No se eligió una instantánea antigua de esos archivos.
3. La primera ejecución de 6Q-D detectó un choque entre dock y controles en 900×600: el rail había crecido 9 px. Se compensó únicamente el padding superior de la regla en escritorio de hasta 700 px de alto, sin achicar fuentes, botones ni alterar móvil. Se conserva la aserción y su primer resultado en `fase6qd-primer-intento.json`.
4. Commit final local de ajustes mínimos, pruebas y este informe: consultar `git log -1`. Autor y committer de los commits de integración: **BucciCarlos <carlosmatiasbucci@gmail.com>**, sin trailers de coautoría IA.

La fusión automática de `publication.mjs` y las pruebas se revisó por función: se conservaron el contrato v2, los campos y reconocimientos indígenas, la poda de campos internos al componer, los lugares independientes y las protecciones nuevas de 7P-B. No se sustituyó el módulo por la versión de una sola rama.

## 3. Cronología visual elegida

La versión de cronología aportaba la mayor parte del diseño seleccionado: una línea, seis encabezados principales, años visibles y nombres completos. Se conservaron sus interacciones y estilos. Se corrigieron estas diferencias concretas respecto de la decisión del autor:

- Se eliminó la excepción que creaba un segmento independiente «Censos» cuando quedaba lejos de las escenas aprobadas. Incluso una selección pública reducida mantiene censos y Malvinas como hitos internos; si solo hay hilo/censos se utiliza un encabezado neutral «Historia».
- El tramo de Pactos que cae dentro de Estado se rotula **«Pactos»**, sin repetir el numeral IV. Los encabezados principales son **I Antes, II Fundar, III Revolución, IV Pactos, V Estado, VI Estatutos**, una vez cada uno.
- El encabezado de escena y el anuncio accesible ahora cuentan **seis capítulos principales**. Malvinas se identifica como **«Hilo de Malvinas»**, también para lectores de pantalla, en lugar de un séptimo capítulo.
- En selecciones públicas reducidas, el tooltip y el HUD cuentan los capítulos efectivamente incluidos de manera coherente; en la vista completa son seis.
- Se mantiene **«Antes»** para el inicio, sin imponer un año. Los otros hitos con año definido lo muestran, incluidos censos y pasos de Malvinas. Los 64 hitos conservan su orden, fechas, URL y navegación.

Se conservaron mouse, flechas, Home/End, foco, toque, tooltip completo y desplazamiento interno de la regla. No se cambió ninguna afirmación histórica, año ni intervalo por estética. Los siete grupos documentales del paquete de investigación conservan sus IDs; la presentación distingue los seis capítulos y el hilo.

## 4. Funciones preservadas y datos indígenas

| Área | Comprobación integrada |
|---|---|
| Geografía física | Natural Earth de 7A, byte por byte; costa, islas, ríos, lagos y rótulos actuales; un solo SVG y proyección |
| Ciudad del Barco | Cuatro encuadres, referencias urbanas «actual», fichas regionales, vuelo y retorno de cámara; sin solares, rutas o fronteras inventadas |
| Lugares indígenas | 13 unidades nuevas: nueve referencias con punto general, cuatro registros sin punto; selección, ficha, exploración opcional, agrupación, localizar y volver |
| Patrimonio sensible | Arroyo Seco 2 conserva su coordenada retenida; Quilmes antiguo y comunidad actual permanecen sin punto. Llullaillaco/Cueva conservan referencias generales oficiales y cautelas, sin sitios de enterramiento o excavación precisos |
| Quilmes | Dos entidades distintas: asentamiento histórico y comunidad contemporánea; no se reutiliza la ubicación INAI como localización antigua |
| INAI | Corte 2024-02-23: 1.878 registros, 1.020 con decimales utilizables y 858 sin coordenadas; conteos provinciales y fichas, sin importación masiva de puntos ni polígonos comunitarios |
| Censos | Diez cortes, 4.770 entidades, valores/geometrías sin cambios; significado estadístico separado de jurisdicción y control efectivo |
| Malvinas y Campeones | Hilo y diez pasos intactos; Campeones sigue independiente del mapa y de los lugares |

El catálogo servido de **17 lugares / 24 fuentes** es idéntico al de `90e1764`: cuatro lugares del Barco más 13 indígenas. Se verificaron coordenadas, fuentes, escalas temporales, sensibilidad e incertidumbre mediante las pruebas existentes, sin reinterpretar los datos.

Los **16 archivos** de `research/fase-7b2-datos/` ya estaban copiados por Sonnet, todos con blobs idénticos a `cf4f36f`. Incluyen catálogo, fuentes, evidencias, cobertura INAI, exclusiones, scripts, pruebas y la propuesta documental v1. No se volvió a fusionar esa rama, ni se creó otro catálogo servido o validador de lugares. La propuesta v1 permanece como evidencia histórica, **no como entrada del contrato v2**.

## 5. Exclusiones deliberadas

- **7C-P no es ancestro de esta rama y no hay archivos `research/fase-7c-piloto/` en el árbol integrado.** Sus 11 registros y dos reconstrucciones experimentales quedan en su worktree original. Cero trazas de ese piloto se trasladaron al mapa.
- No se incorporaron D-PLACE, centroides lingüísticos como territorios, figuras académicas, mapas restringidos, CSV INAI completo ni puntos comunitarios masivos.
- Se conservaron las seis exclusiones editoriales de 6P y los bloqueos documentales vigentes. No se rescataron archivos retirados por derechos.
- No se implementó 7D, no se inició investigación territorial nueva y no se cambió el sistema de aprobación para conseguir una compilación pública.

## 6. Publicación, fuentes y aprobaciones

Inventario real: **295 unidades, cero aprobadas, seis excluidas y 32 con problemas detectados**.

| Tipo | Unidades |
|---|---:|
| Escenas | 54 |
| Acontecimientos | 144 |
| Episodios hijos | 7 |
| Símbolos | 3 |
| Hitos culturales | 3 |
| Párrafos | 26 |
| Puntos de cámara | 36 |
| Recursos | 2 |
| Lugares | 17 |
| Componentes | 3 |

La diferencia respecto de 7P-B es **+13 `place:lugar-ind-*`**, sin unidades eliminadas ni IDs duplicados. Las 32 unidades con problemas corresponden a los 30 defectos originales aún pendientes tras el localizador del Pilar y los dos componentes antes omitidos por el escáner. Las unidades indígenas conservan sus reconocimientos de bloqueos y protección; no se convierten en aprobadas porque no tengan un error estructural.

`content/aprobaciones.json` conserva exactamente SHA-256 **`d2d5317ffe9a410b5633a927996c0c5dd33604d5685f50451a4711876ccec591`**, declaración vacía y cero aprobaciones. `publish:check` y `build:public` reales terminan con **código 1 esperado**, sin bundle público vigente ni staging.

Se mantienen los controles de dependencias documentales censales, URL/archivos y unidades propietarias, licencias, fuentes faltantes, las seis decisiones globales de 6I en cada escena y sus hashes, exclusiones y segunda evaluación al componer. La inspección pública compara archivos y hashes y detecta datos internos o unidades no aprobadas.

Los positivos unitarios y E2E usan `scripts/testing/publication-fixture.mjs`: **metadatos ficticios en memoria o copias temporales completas**. El módulo compartido evita duplicar la preparación de fixtures. No es un modo de producción ni una excepción al validador. Las aprobaciones ficticias solo se escriben en temporales; el ledger real se compara antes/después. Los GeoJSON censales del fixture permanecen idénticos. Los negativos siguen cargando las referencias internas reales y comprobando su rechazo.

Los derechos por fuente/componente, las atribuciones y las comprobaciones de recursos se conservaron; no se verificó una licencia nueva ni se declaró resuelta una autorización patrimonial por integrar código. La revisión de derechos de UNESCO, bibliografía, agregación de fuentes y publicación granular continúa pendiente según 7P-A/B y 7B-2.

## 7. Pruebas ejecutadas

- **`npm run typecheck`: PASS.**
- **`npm test`: 631/631 pruebas, 23 archivos.** Se conservaron las 538 de la base común, 48 de 7B-2, 13 de cronología y 30 de 7P-B; se agregaron dos sobre selecciones reducidas y coherencia encabezado/anuncio. Las expectativas de cantidad se adaptaron a las 13 unidades nuevas, sin eliminar controles.
- **Preparación indígena:** 34/34 pruebas Python; `validar.py` PASS y `--integration-check` rechaza los 12 candidatos como corresponde.
- **Build de revisión, inspector y generadores:** PASS (`build`, `inspect:dist`, `events:check`, `narrative:check`, `corrections:check`, `editorial:check`, `resources:check`, `provincias:check`, `lugares:check`, `geobase:check`). Las 12 copias verbatim de SYNC, incluidos los diez GeoJSON, conservan sus hashes.
- **E2E vigentes:** **516/516 en nueve baterías** (cronología 41; pueblos originarios 65; Barco 58; geografía 45; 6P 30; Campeones 34; principal/censos 52; 6Q-C 51; 6Q-D 140). Resultados por aserción en `docs/integracion-7-i1/`; [ejecución secuencial](docs/integracion-7-i1/ejecucion-e2e.json).
- **Rendimiento comparado contra `90e1764`:** **3/3 escenarios dentro de los umbrales previos**, 18 muestras y 12 inspecciones de layout sin overflow de página ni choques de dock/controles; metodología y muestras en `rendimiento-comparado.json`.
- **Verificación de integración:** `npm run integracion:check` PASS: ancestros, preparación ya copiada, unidades nuevas, decisiones globales, ledger, hashes y exclusión del piloto.

Los E2E incluyen accesibilidad axe, teclado y foco, escritorio/móvil, censos, Malvinas, Campeones, geografía, Barco, marcadores/fichas indígenas y compilaciones públicas reales sintéticas. Las aserciones de contenido excluido y manipulación del bundle siguen activas. Los tests E2E de publicación se adaptaron a copias temporales para que los positivos no requieran ignorar los defectos reales detectados por 7P-B.

### Incidencias heredadas separadas

- **`sync:check`:** código 1, con diagnósticos **idénticos** a `90e1764`, comprobados con el mismo paquete autorizado de entrada: marcador restringido en `sources.json` y categoría `census_division_reconstruction` en los diez cortes. No se ejecutó `sync` ni se modificó el paquete de datos ni su validador.
- **E2E histórico 6M:** código 1 en `90e1764` y en la integrada: **los mismos cuatro fallos** sobre recorrido de 30 escenas y límites encendidos, seguidos de **la misma interrupción por selector antiguo de Ibatín** (`chip-6C:tucuman-ibatín-1565`). No se completó la batería ni se atribuye un total aprobado inexistente; detalles en `incidencias-heredadas.json`. Se actualizó exclusivamente la expectativa textual «Capítulo 1 de 7» a «de 6», por la decisión visual expresa; el resto de sus aserciones se conserva.
- **`verificar_7a.mjs` de la preparación:** la propuesta v1 es rechazada por el contrato v2. Contrato, propuesta y script son idénticos a `90e1764`; no es un fallo introducido por la integración. No se activa ni adapta silenciosamente el experimento v1. Las pruebas v2 del catálogo servido son las vigentes.
- El diagnóstico de 7P-B conserva su instantánea de 282 unidades como documento histórico. El control actual es `integracion:check`, que calcula el inventario combinado. No se hizo pasar por vigente aquella cantidad antigua.

## 8. Rendimiento

La comparación adicional utiliza una copia temporal de **`90e1764`**, compilada con las mismas dependencias y servida en otro puerto; no modifica el worktree de 7B-2. Prueba escritorio con nueve lugares en exploración, escritorio en Barco III y móvil 390 px con CPU ×4. Son tres repeticiones por versión/escenario, orden alternado y medianas, sin otro E2E simultáneo.

Antes de medir se fijaron umbrales de detección: media hasta +4 ms o +20 % (el mayor); p95 hasta +16,7 ms o +25 %; fracción de fotogramas >50 ms hasta +5 puntos porcentuales. No son una promesa para todo dispositivo: sirven para separar una degradación considerable de la variabilidad del entorno headless. Las baterías previas conservan sus propios umbrales, sin flexibilizarlos.

| Escenario | Media antes → integrada (ms) | p95 antes → integrada (ms) | Fotogramas >50 ms antes → integrada |
|---|---:|---:|---:|
| escritorio-lugares | 17.44 → 17.44 | 16.8 → 16.8 | 0.0 % → 0.0 % |
| escritorio-barco | 21.27 → 21.03 | 66.7 → 66.7 | 7.6 % → 6.4 % |
| movil-lugares-cpu4 | 16.67 → 16.67 | 16.7 → 16.8 | 0.0 % → 0.0 % |

No se observa degradación en estos escenarios dentro de los umbrales declarados. En Barco el p95 de ~66,7 ms ya aparece en la base; no se lo presenta como una fluidez perfecta ni como un problema nuevo. Navegador: `Chrome/155.0.8059.84`.

El build integrado tiene **358 módulos** y conserva los mismos GeoJSON/base física. Son mediciones locales de Chrome headless; no se afirma validación en hardware móvil real, Safari o Firefox.

## 9. Capturas e inspección visual

Se generaron capturas en **`docs/capturas-7-i1/`**, ignoradas por Git conforme a la política existente, y se inspeccionaron imágenes de escritorio y móvil. Los JSON de medición sí se versionan.

- Cronología: [escritorio](docs/capturas-7-i1/cronologia/01-escritorio-1440-regla-s12.png), [390 px](docs/capturas-7-i1/cronologia/06-movil-390-regla-s16.png), [320 px](docs/capturas-7-i1/cronologia/06-movil-320-regla-s16.png), [Malvinas](docs/capturas-7-i1/cronologia/08-movil-390-malvinas-regla.png).
- Indígenas: [exploración](docs/capturas-7-i1/fase7b2/03-explorar-todos.png), [ficha](docs/capturas-7-i1/fase7b2/05-ficha-tilcara.png), [móvil 390](docs/capturas-7-i1/fase7b2/10-movil-390-ficha.png), [móvil 320](docs/capturas-7-i1/fase7b2/10-movil-320-ficha.png), [INAI agregado](docs/capturas-7-i1/fase7b2/08-insignias-inai.png).
- Barco: [I](docs/capturas-7-i1/fase7b1/01-s03-escritorio.png), [II](docs/capturas-7-i1/fase7b1/02-qc-barco-ii-escritorio.png), [III](docs/capturas-7-i1/fase7b1/03-qc-barco-iii-escritorio.png), [Santiago](docs/capturas-7-i1/fase7b1/04-qc-santiago-escritorio.png).
- Capturas completas adicionales, sin recortar la regla: `docs/capturas-7-i1/integracion/` (1440, 900×600, 390 y 320; Estatutos, Barco II, Malvinas).

Se observan seis encabezados principales, años y nombres de los tramos completos, una regla desplazable interna, geografía persistente, fichas y controles funcionales. Los casos medidos verifican posiciones, solapes, foco y errores; las limitaciones móviles heredadas se describen a continuación, sin presentarlas como un rediseño resuelto.

## 10. Pendientes para 7D y 7P

**7D:** el control de Campeones conserva su forma actual, sin desplegable; la atribución extensa del pie se recorta en una línea; y a 320 px el texto y controles dejan una franja de mapa pequeña, especialmente en Barco. Fichas largas requieren desplazamiento interno. La regla tiene su propio scroll horizontal intencional; no se confunde con el desplazamiento de la página. No se reorganizaron estos elementos. En las 12 combinaciones medidas el overflow de página fue cero y el pie tuvo más contenido que ancho, con `overflow-x: hidden`. Las mediciones por escena/anchura acompañan la comparación de rendimiento; no se afirma corregido un problema global por no observarlo en una captura.

En Malvinas a 320×640 el rótulo contextual de Puerto Soledad/Port Louis también roza la cabecera: se comprobó en ambas versiones (intersección vertical de ~6,3 px en `90e1764` y ~7,8 px en la integrada). Es una limitación de la composición móvil que queda visible para 7D, no un caso presentado como libre de solapes; la funcionalidad de cámara y navegación sigue cubierta por las pruebas. Comparación en `limite-movil-comparacion.json` y capturas `320-malvinas-comparacion-*`.

**7P:** corregir las dependencias y licencias del componente censal obligatorio, la nota pública de procedencia de la base, fuentes 6C/6D y de lugares, y revisión humana de las seis decisiones globales. Resolver derechos y sensibilidad por registro antes de cualquier aprobación. Ninguna sesión de revisión visual de esta base sustituye esos controles.

**Autor:** revisar secuencia, legibilidad, cámara, interacción y móvil. Solo después decidir si esta rama se adopta como base estable de desarrollo. No se inició 7D ni 7C.

## 11. Archivos integrados y reproducción

Se integraron los cambios de cronología (`Rail.tsx`, CSS, pruebas y E2E), la base visual 7B-2 completa y los controles/documentación de 7P-B. Los ajustes propios de 7-I1 son la continuidad en selecciones reducidas, encabezado/anuncio de seis capítulos, fixture compartido aislado, adaptación de pruebas, control de integración, medición comparada y este informe. Los informes de revisión se regeneran desde la versión combinada.

El manifiesto de archivos de esta integración está en [archivos-integrados.json](docs/integracion-7-i1/archivos-integrados.json). No se cambió el ledger ni las geometrías censales, Natural Earth o el catálogo de lugares respecto de sus fases de origen.

```sh
cd /home/bucci/Proyectos/un-territorio-en-el-tiempo-7-i1/frontend
git branch --show-current             # integracion-7-i1
npm ci --no-audit --no-fund
npm run typecheck
npm test
npm run build
npm run inspect:dist
node scripts/serve-dist.mjs 4396
# http://localhost:4396/#h=s01
# http://localhost:4396/#h=qc-barco-ii
# http://localhost:4396/#h=qc-santiago
# http://localhost:4396/#p=corte-1895
# http://localhost:4396/#h=malvinas-03
# http://localhost:4396/#h=s16
```

En otra terminal, con el servidor local activo:

```sh
BASE_URL=http://localhost:4396/ npm run e2e:cronologia
BASE_URL=http://localhost:4396/ npm run e2e:fase7b1
BASE_URL=http://localhost:4396/ npm run e2e:fase7b2
npm run integracion:check
npm run review:report
npm run publish:check                  # código 1 esperado
```

Para repetir la comparación, servir también una copia limpia compilada de `90e1764` en 4397 y ejecutar `BASE_URL=http://localhost:4396/ BASELINE_URL=http://localhost:4397/ npm run e2e:integracion`. No apuntar la copia temporal a un worktree de otro agente ni modificarlo para preparar fixtures.

## 12. Conservación y posible archivo de ramas

No se borró ninguna rama ni worktree. Después de la revisión humana y de un resguardo autorizado, **cronología, 7P-B y 7P-A** son candidatas a archivo porque sus commits quedan como ancestros de la integración. 7A, 7B-1 y 7B-2 conviene conservarlos como checkpoints de regresión hasta adoptar la base.

7B-2A no es ancestro, aunque sus 16 archivos están íntegros en 7B-2; conservar la rama por su procedencia documental hasta que se decida su archivo. **7C-P debe conservarse** con su evidencia y bloqueos para la fase territorial posterior. Estas son recomendaciones, no autorizaciones de eliminación.

No hubo push, merge a `main`, rebase de ramas ajenas ni despliegue. La fase termina con una candidata local, sin publicación ni aprobación humana inferida.
