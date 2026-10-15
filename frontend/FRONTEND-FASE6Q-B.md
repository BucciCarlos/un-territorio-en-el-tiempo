# Fase 6Q-B — Un mapa y una cronología

Fecha: 15 de octubre de 2026. **Implementación limitada a 6Q-B. No continuar con 6Q-C ni 6Q-D sin revisión del autor.**

## Base y seguridad de Git

Se trabajó exclusivamente en `/home/bucci/Proyectos/un-territorio-en-el-tiempo`, rama `fase-6q`, desde `7f0a5408723ff1104e27e076e0b87e4db123056d`, inicialmente limpio. `main` conserva `6e0a6b6af736f05aa1979b6d1424b006a5ba727e`. Identidades de autor y committer verificadas: **BucciCarlos <carlosmatiasbucci@gmail.com>**. No se crearon repositorios ni worktrees, no se tocaron los dos repositorios antiguos, no se recuperaron recursos retirados y no se hicieron push, merge ni despliegues.

Se leyó 6Q-A como antecedente; sus referencias antiguas no se usaron como base Git de esta tarea. No se modificaron investigaciones, datos, `.gitignore`, lockfile, aprobaciones ni validadores de publicación. `sync:check` no se intentó corregir ni se ejecutó `sync`.

## Hitos recuperables

| Hito | Estado y evidencia |
|---|---|
| A. Visor compartido | Implementado. Una única superficie `StoryMap`; el grupo censal carece de SVG, zoom o cámara propios. E2E conserva la identidad exacta del nodo al cambiar de experiencia |
| B. Tiempo y navegación | Implementado. El reducer 6Q-A selecciona escena, acontecimiento o censo; 40 estaciones, enlaces, recarga y atrás/adelante |
| C. Censos | Implementado. Diez cortes, 4770 unidades, selección/fichas, filtros, atributos, leyendas, ocultación, fuentes, reservas, carga diferida y reintento |
| D. Estabilización | Cerrado: verificación, E2E, publicación y capturas revisadas; listo para revisión visual del autor |

Antes del commit se deben cerrar las verificaciones indicadas abajo. Si hubiera interrupción antes de él: revisar `git status`, este documento y `/tmp/6qb-*.log`; no reimplementar A–C ni restaurar recursos. El cierre de la sesión comunica el hash local; también se obtiene con `git log -1 --format='%H %s' -- frontend/FRONTEND-FASE6Q-B.md`.

## Arquitectura anterior y nueva

Antes, `Atlas` alternaba entre `Story` y `CensusAtlas`. Cada experiencia montaba su SVG, proyección, `d3-zoom`, cámara y estado temporal. Abrir un censo desmontaba el mapa histórico; volver a historia creaba otro.

Ahora `App → Atlas → Story → StoryMap` es el único camino cartográfico principal. `App` ya no contiene `CensusAtlas` ni un interruptor que elija componentes de mapa. `MapCanvas` y los componentes anteriores se conservan como código reutilizable, pero no se montan, ocultan ni sincronizan con otro mapa en la aplicación. El bundle principal no importa `MapCanvas`.

```text
Story: selección del modelo temporal 6Q-A
  ├─ Rail: escenas históricas + estaciones censales
  ├─ un GeometryStore: contexto + corte seleccionado
  ├─ StoryMap: un SVG, una proyección, un d3-zoom y una cámara
  │    ├─ referencia actual de orientación
  │    ├─ ciudades / foco de acontecimientos históricos
  │    ├─ CensusLayer: sólo grupo SVG del corte elegido
  │    └─ límites actuales independientes, por elección del visitante
  └─ Hud / CensusHud + Drawer / CensusPanel + lectura cultural
```

Se reutilizan cámara y vuelos históricos, proyección D3, preparación/validación GeoJSON, caché y abortos, fuentes, advertencias, ficha y lista de unidades, cajón, tipografía, recursos documentales y lógica de estrellas. No se incorporó otro motor ni dependencia.

Las interfaces de entidades, relaciones, representaciones sin geometría y proveedores de 6Q-A siguen disponibles para 6Q-C. Las futuras representaciones se insertan como grupos y solicitudes de capas del mismo visor; no necesitan otro mapa. **El paquete actual sigue sin proporcionar polígonos políticos históricos verificados para activarlos**: esta fase no los fabrica ni convierte las reconstrucciones censales en tales polígonos.

## Cronología, fechas y enlaces

La regla contiene las **30 escenas existentes y diez estaciones censales**, ordenadas por inicio declarado; la introducción precolonial sin fecha permanece al principio. Se conservan los siete capítulos, acontecimientos, correcciones, fuentes y reservas. Los intervalos pueden superponerse: la escena de símbolos abarca varios actos, no un supuesto cambio instantáneo. El espaciado de la regla **no representa duración ni continuidad cartográfica**.

Los censos son 1869, 1895, 1914, 1947, 1960, 1970, 1980, 1991, 2001 y 2010. No se añadió ningún año censal ni se vinculó un acontecimiento a un censo por coincidencia de fechas. Los censos son diez estaciones entre treinta históricas; no reemplazan el recorrido anterior a 1869.

`temporal/navigation.ts` adapta formatos de fecha declarados en los datos efectivos: año, intervalo anual, extremos diarios explícitos y extremo diario/anual. Conserva la precisión de cada extremo y las reservas textuales. Los formatos desconocidos y las etapas «y después» permanecen desconocidos; no se extrae un año de prosa libre. El panorama de Malvinas conserva la referencia documental de 2009 sin convertirla en vigencia política 1764–2009.

**No hay una tabla de fechas de todas las escenas incorporada al código público.** La cronología se construye sólo desde las escenas recibidas del paquete de datos; en una compilación pública parcial no aparecen fechas ni estaciones de escenas ausentes. Una primera tabla de implementación fue retirada al detectar ese riesgo en la revisión técnica.

La selección principal es `TemporalState.selection`; índice, escena, foco y corte se derivan de ella. Se extendió la entrada de acontecimiento con su escena de contexto. La referencia actual y la lectura cultural utilizan el mismo reducer, con acciones independientes del tiempo principal. El índice cultural nunca sigue automáticamente el año histórico/censal.

- `#h=<escena>` y `#h=<escena>&e=<acontecimiento>` conservan sus destinos; también se resuelven aliases de acontecimientos 5D y Malvinas.
- `#p=corte-<año>` abre una estación del mismo visor.
- Las selecciones explícitas escriben `pushState`; `popstate`/`hashchange` resuelven la misma selección. La carga inicial canonicaliza aliases y cortes desconocidos.
- Cambiar de corte limpia la unidad incompatible y la solicitud de foco; no presume IDs estables entre censos. Volver a historia retira inmediatamente las unidades censales.

Las exclusiones siguen intactas: s13 sólo se puede **inspeccionar como ficha excluida** en revisión, conservando su estado y sin recuperar desarrollo ni acontecimientos. La acción de inspección no aprueba ni publica nada. La compilación pública filtrada no ofrece esa escena. El foco en acontecimientos retenidos no se habilita.

## Cámara, historia, Malvinas y cultura

El mismo SVG y el controlador D3 sobreviven historia → censo → censo → historia. Entrar en un censo conserva la transformación; si había un vuelo histórico en curso, se cancela. Cambiar de corte tampoco aplica un ajuste automático. «Ver todo el corte» y enfocar una unidad son solicitudes explícitas a la cámara común, incluyendo unidades insulares/antárticas.

En lectura guiada, elegir una escena histórica ejecuta su encuadre existente; elegir un acontecimiento conserva su destino 6I y sus límites de precisión. La exploración libre retira la narración y conserva el control manual de cámara. Seleccionar unidades no cambia el año ni activa desplazamientos narrativos automáticos. El visitante puede volver al recorrido guiado mediante el control único del mapa.

Se mantienen capítulos, ciudades, acontecimientos, ampliaciones, recursos documentales, fuentes y movimientos reducidos. No se transforma un punto de cámara contextual en sitio exacto. No se agregaron escenas, rutas ni animaciones de Ciudad del Barco o jurisdicciones de 6R/6S.

Malvinas mantiene su acceso, las diez subescenas, encuadres, advertencia de guerra y salto. Además de su posición en la regla compartida, los pasos ofrecen **anterior/siguiente de Malvinas** como navegación contextual sobre la misma selección, permitiendo recorrer el hilo sin perderlo entre estaciones generales. No es otra cronología ni otro mapa. El resaltado cartográfico no declara soberanía.

Campeones conserva interruptor inicialmente apagado, tres estrellas, lectura progresiva con scroll/rueda/tacto, histéresis, selección manual y estado al cerrar/reabrir. Su lectura sigue independiente de escenas y censos; la regresión integrada comprueba que elegir 1986 en las estrellas no cambia un censo y que recorrer los diez censos no cambia las dos estrellas encendidas.

## Funciones censales conservadas

El paquete disponible **no tiene población, densidad ni superficies validadas para comparación**. No se inventaron series ni indicadores numéricos. Se conservan campos y exploraciones reales y se permite colorear por división, provincia **actual** asignada por la base, marco geográfico y presencia de flags. La leyenda se deriva de las unidades del corte realmente cargado; ninguna coloración significa frontera política histórica.

Se mantienen geometrías y cantidades de los diez cortes, nombres originales, códigos, IDs derivados, provincia actual, marco, flags, TERR1947, reservas, atribuciones y licencias. Hay selección directa, tooltip nativo de la unidad, resaltado de su geometría exacta, ficha, búsqueda sin acentos, filtro provincial y lista accesible. Se declaran unidades excluidas, incluida Montecarlo; no se inventa una para compensar la ausencia.

La referencia actual empieza apagada **también en el capítulo 6** y conserva su elección entre escenas y censos. Encenderla no cambia polígonos estadísticos, ciudades ni prototipos. Ocultar divisiones estadísticas conserva la estación, las fuentes y las otras capas; al salir de un censo no quedan selecciones residuales. La leyenda cambia con lo que se dibuja.

La carga pide el contexto de 1869 y el corte solicitado, sin precargar los diez. `GeometryStore` mantiene caché acotada, abortos, reintento y protección frente a respuestas atrasadas por ID. No se conserva el corte anterior como relleno mientras llega otro ni se interpolan fronteras.

## Accesibilidad y revisión visual

Una regla compartida admite teclado, flechas, Inicio/Fin y foco visible. Las flechas en el SVG siguen moviendo el mapa. Se conservan anuncios de selección, ficha accesible y retorno de foco al cerrar. La lista de unidades permite explorar sin depender de acertar un polígono.

Se revisaron escritorio 1440×900 y móvil 390×844 / 320×640. La regla larga se desplaza horizontalmente dentro de su propio contenedor; el año activo se centra y queda visible. Los controles de lectura/exploración participan en la medición de márgenes del mapa. El botón de datos censales permanece accesible fuera del texto desplazable del HUD.

Incidencias corregidas durante esta fase: semántica de listas/radio de la regla; regiones interiores de desplazamiento sin foco; contraste de textos de la lista; solapamiento del control de exploración; ocultación móvil de ese control por estilos anteriores; recorte de estaciones fuera de pantalla sin desplazamiento propio. Se agregaron comprobaciones de visibilidad y operabilidad, además de axe. Esto resuelve funcionamiento; la reorganización estética general sigue para 6Q-D.

Capturas locales regenerables (ignoradas por `.gitignore`, sin forzar su versionado):

- [Historia 1816](docs/capturas-fase6qb/01-historia-1816.png).
- [Censo 1869](docs/capturas-fase6qb/02-censo-1869.png).
- [Ficha censal](docs/capturas-fase6qb/03-censo-ficha.png).
- [Malvinas](docs/capturas-fase6qb/04-malvinas.png).
- [Censo móvil 320](docs/capturas-fase6qb/05-censo-movil-320.png).
- [Ficha móvil 390](docs/capturas-fase6qb/06-ficha-movil-390.png).

## Pruebas y publicación

| Verificación | Resultado |
|---|---|
| `npm run verify` | **418/418 tests en 16 archivos**, TypeScript, build e inspector OK |
| Modelo temporal 6Q-A + navegación nueva | **55/55** tests (47 + 8) |
| E2E integrado: historia, diez censos, Malvinas, cámara, URL, carrera de red, teclado y móvil | **52/52**, sin fallos |
| E2E Campeones | **34/34**, sin fallos |
| E2E 6P | **30/30**, sin fallos |
| `events:check`, `narrative:check`, `corrections:check`, `provincias:check`, `resources:check` | Coinciden; ningún paquete regenerado |
| `publish:check` con registro real | **Bloqueado, código 1**: cero aprobaciones, faltan componente base, escena y declaración pública |
| Datos / ledger / compositor 6P frente al HEAD inicial | Sin cambios |
| SHA-256 `content/aprobaciones.json` | `d2d5317ffe9a410b5633a927996c0c5dd33604d5685f50451a4711876ccec591` |

Los tests de la interfaz se actualizaron para el nuevo contrato: 40 estaciones en lugar de un visor censal separado, límites optativos también en cap-6 y navegación temporal entre escenas. Los validadores y las comprobaciones de integridad no se relajaron. La prueba pública sigue exigiendo sólo escenas aprobadas y añade los censos del componente aprobado; no interpreta que aprobar un padre apruebe hijos.

El E2E principal (`npm run e2e`, alias `e2e:fase6q`) sustituye el recorrido anterior de dos visores. Los scripts de fases anteriores se conservan como antecedentes; sus aserciones de orden de 30 escenas, visor separado y scroll censal de página no son el contrato actual. Se ejecutan además las regresiones vigentes de Campeones y 6P. La suite unitaria mantiene los controles de fuentes, geometrías, publicación, cámara y contenido.

El E2E 6P compila una versión pública **con aprobaciones sintéticas sólo en una carpeta temporal**, inspecciona archivos y red y prueba fugas/manipulaciones; no modifica el ledger real. Los cambios no alteraron los archivos de contenido ni el inventario/compositor de unidades, por lo que no se han concedido ni trasladado aprobaciones.

Entorno: Node 18.19.1 y dependencias existentes del lockfile; Chrome headless. Los comandos requirieron ejecución fuera del sandbox por su fallo de inicio `bwrap`, sin ampliar el alcance a los repositorios anteriores. Limitaciones: no se probaron Safari, Firefox ni dispositivos físicos. Persisten advertencias de tests React sobre `act` ya conocidas; no hay fallos por ellas. El fallo preexistente de `sync:check` se dejó fuera de alcance.

## Archivos modificados

- `src/App.tsx`: elimina el cambio entre dos visores.
- `src/story/{Story,StoryMap,Rail,Drawer,Hud}.tsx`: propietario persistente, cámara, cronología, paneles y recorrido contextual Malvinas.
- Nuevos `src/map/{CensusLayer.tsx,censusStyle.ts}` y `src/story/CensusView.tsx`: grupo, atributos, leyenda, HUD y ficha censales.
- `src/temporal/{model,state}.ts` y nuevo `navigation.ts`: selección común, contexto del acontecimiento, navegación y fechas declaradas.
- `src/styles/story.css`: adaptaciones funcionales, desplazamiento temporal, contraste y móvil.
- Tests `app`, `campeones`, `fase5a`, `fase6h`, `fase6j`, `fase6m`, `publicacion` y nuevo `temporal-navigation`.
- `scripts/e2e-fase6q.mjs`, ajustes de conteo en `e2e-campeones.mjs` y `e2e-publicacion.mjs`, y comandos en `package.json`.
- Este informe. No se borraron componentes cartográficos anteriores ni se añadieron recursos de terceros.

## Ejecutar y retomar

```sh
cd /home/bucci/Proyectos/un-territorio-en-el-tiempo/frontend
npm run dev -- --host 127.0.0.1
# O revisar exactamente la compilación:
npm run build
node scripts/serve-dist.mjs 4392
# http://localhost:4392/
# http://localhost:4392/#h=s08
# http://localhost:4392/#p=corte-1869
# http://localhost:4392/#h=malvinas-01
```

```sh
npm run verify
npm test -- tests/temporal.test.ts tests/temporal-navigation.test.ts
BASE_URL=http://localhost:4392/ REPORT_JSON=/tmp/6qb-e2e.json SHOTS_DIR=docs/capturas-fase6qb npm run e2e:fase6q
BASE_URL=http://localhost:4392/ npm run e2e:campeones
BASE_URL=http://localhost:4392/ npm run e2e:fase6p
npm run publish:check   # código 1 esperado, hasta aprobación humana
```

Para revisar: comenzar por 1816 → 1869 → 1914 → escena histórica; mover cámara y verificar su conservación; abrir datos, cambiar atributo, buscar y seleccionar una unidad; probar límites actuales; recorrer Malvinas por sus enlaces contextuales; activar Campeones y desplazarse por el panel. Repetir en móvil y con movimiento reducido. El servidor local se mantiene disponible para revisión durante la sesión.

La siguiente sesión debe comprobar rama/HEAD/estado y partir del commit local de esta entrega. **Quedan pendientes la revisión visual del autor, la integración histórica de 6R/6S (6Q-C), la reorganización estética (6Q-D), dispositivos/navegadores adicionales y todas las aprobaciones humanas. No se inició ninguna de esas fases.**
