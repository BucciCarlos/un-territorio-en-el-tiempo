# E19-I · F5 · Especialista de publicación — proyección pública de las capas territoriales históricas

Fecha: 2026-10-30. Base `601705a` (`e18-estable-20261029`) con los cambios E19 sin commit (se conservan). Sin commits, push, despliegue, ramas, worktrees ni operaciones destructivas de Git. `content/aprobaciones.json` intacto (cero aprobaciones). Las seis retenciones (`scene:s13`, `event:6D:h32-conquista`, `event:6E:p1983`, `event:ret:ley-947-1878`, `event:ret:ley-14037-1951`, `event:ret:ley-23775-1990`) siguen denegadas. `publish:check`, `scanLeaks`, `evaluate`, `compose` y los inspectores solo **ganaron** comprobaciones. Servidores 5230 y 5199 sin tocar. Instancia propia en 4351 (revisión compilada en el directorio temporal de la sesión), cerrada al terminar. `dist/` y `dist-public/` no se escribieron.

**Aviso:** durante el trabajo, el integrador regeneró `public/data/territorios/historicos.json` con datos de la tanda 2: puntos Georef incrustados, fechas citadas de propuestas `AAAA-AAAA › …`, `fasesSede`, `acontecimientosVisuales` y `expediciones`. Por eso el diseño se hizo **robusto a campos nuevos**. Los hashes de §3 corresponden al árbol del 2026-10-30 y cambian con cada regeneración. La salida vigente de `publish:check` es la referencia.

## 1. Diseño

La capa de revisión (`territorios/historicos.json`) **no se copia nunca**. Se publica una **proyección** en dos pasos, ambos puros y deterministas:

1. **Contenido aprobable** (`universoTerritorios`). Es lo que el autor aprueba, por hash, en `component:territorios-historicos`:
   - **Solo los campos de primer nivel con proyección declarada:** `schemaVersion`, `role`, `label`, `warning`, `traspasoAEstados`, asentamientos, organizaciones, organizaciones sin ubicar, redes, conexiones y secuencias.
   - **Campos que no viajan:**
     - los de revisión: `status`, `publicable`, `publicationApproved`, `generadoDe`, `principios`, `recursosExistentes` y `counts`;
     - cualquier campo nuevo, como `acontecimientosVisuales` o `expediciones`. Estos quedan listados en `sinProyeccion`.
   - **Cambios retenidos del catálogo:** se renombran igual que en la proyección de estados (`C-ret-N`). Por ejemplo, `C-1951-ley-14037` en la sede del Chaco.
   - **Registros excluidos, con su motivo** (`sinVersionAprobable`, en el contenido de la unidad, nunca publicado). Queda fuera todo registro que:
     - depende de una unidad denegada o inexistente;
     - cita una procedencia que **no es una unidad aprobable**: un punto `georef:INDEC` o `geo/jurisdicciones/…`, una fecha `1516-1600 › …` de una propuesta de investigación, un texto libre o un registro sin acontecimiento de origen;
     - nombra una norma retenida.
   - **Texto general con una retención:** si un texto general (por ejemplo, `warning`) nombra una retención, se bloquea todo el componente (fail-closed).
2. **Filtrado por aprobación** (`filtrarTerritorios` / `documentoPublicoTerritorios` en `compose`). Pasan solo los registros cuyas dependencias declaradas están aprobadas:
   - **Asentamiento.** Exige **todas** estas aprobaciones:
     - el acontecimiento de origen;
     - el acontecimiento de cada fecha citada (`segun`), y también la relación citada si comparte id con otro acontecimiento;
     - el dueño de cada punto: `point:<id>` de cámara o `place:<lugar>`;
     - `lugarCatalogo`;
     - las fuentes con clave de acontecimiento.
   - **Organización (con sede o sin ubicar).** Exige **alguno** de los acontecimientos que la nombran (los datos son idénticos en todos: el generador lo exige). Además exige **todas** estas aprobaciones:
     - el punto de la sede y los de sus fases;
     - `component:estados`, si enlaza el catálogo (`catalogo`/`entidadEstados`).

     Su lista `eventos` se filtra para dejar solo los aprobados.
   - **Vínculo.** Exige el acontecimiento citado, la relación y los puntos de sus extremos. Además, **los dos extremos deben estar publicados**. La lista `eventos` se filtra.
   - **Red.** Se publica solo con sus vínculos publicados. Su **ventana se recalcula** con ellos, con la misma regla del generador, y no hereda fechas de vínculos omitidos.
   - **Secuencia.** Conserva solo los miembros con su lugar aprobado y, en ellos, solo las escenas aprobadas.
   - **Lo omitido solo se cuenta**, sin ids: `proyeccionPublica.omitidos`.
   - **Si no queda ningún registro**, no viaja archivo ni declaración.

**Qué se muestra si un acontecimiento citado no está aprobado.** El registro **se omite entero; nunca se trunca**. Truncar el fin de una ubicación la haría persistir, que es justamente el error de Gaboto y Santa Fe la Vieja en 1776. Tampoco se «limpian» los textos que nombran una retención: el registro queda fuera. Lo no publicado corresponde al motivo de ausencia `no_publicado_en_esta_edicion` del contrato. Los totales sin identificar están en `proyeccionPublica.omitidos`.

**Motor compartido.** El visor público usa `capasEnConsulta` sobre los datos distribuidos. Lee el archivo solo si el manifiesto compuesto declara `files.territorios`, lo que ocurre solo si viaja la proyección. Sin el componente, `Story.tsx` no pide nada: en público `TERRITORIOS_FILE` no se usa como respaldo. No hizo falta ningún cambio en el visor ni en `manifest.base.json`: la revisión sigue usando su respaldo y el manifiesto público se compone.

## 2. Cambios por archivo (todos de mi propiedad)

| Archivo | Cambio |
|---|---|
| `scripts/lib/estadosPublico.mjs` | Funciones nuevas: `TERRITORIOS_*`, `rastroEnTextos`, `retencionesDeBytes`, `universoTerritorios`, `filtrarTerritorios`, `documentoPublicoTerritorios` y `verificarTerritorios` (verificación independiente sobre los bytes publicados). La proyección de estados no cambió. |
| `scripts/lib/publicationDependencies.mjs` | `dependenciasTerritoriales`: recorre el registro completo. Considera cualquier objeto con `procedencia`, cualquier `segun`, `origen.evento`, `evento`, la relación, las fuentes con clave de acontecimiento, `lugarCatalogo`, `catalogo`/`entidadEstados` y las listas. Declara `noAprobable` con su motivo. `componentDependencies` no cambió. |
| `scripts/lib/publication.mjs` | - **Unidad nueva** `component:territorios-historicos`, sin archivos verbatim; el archivo de revisión no pertenece a ningún componente.<br>- **`requiredScopesOf`:** `evaluate` usa los alcances propios de la unidad; por defecto, los de su tipo.<br>- **`compose`:** emite la proyección y `manifest.files.territorios`.<br>- **`scanLeaks`:** la capa sin aprobación del componente; bytes distintos de la proyección de lo aprobado; la verificación independiente; la coherencia entre manifiesto y archivo; y `content.files ?? []`. |
| `scripts/inspect-public.mjs` | Bloque 5, solo agregado: bajo `data/territorios/` únicamente la proyección; sin marcas ni rutas de revisión; declarada en el manifiesto si y solo si viaja. |
| `scripts/inspect-dist.mjs` | Solo agregado: la capa de la vista de revisión se declara como revisión (`publicable:false`, sin `proyeccionPublica`) y no trae polígonos ni itinerarios. No lo ejecuté sobre `dist/`. |
| `tests/e19-publico-territorios.test.ts` | Pruebas nuevas: 20. |
| `tests/e19-publico-visor.test.tsx` | Pruebas nuevas: 4. |

`publish.mjs`, `manifest.base.json` y `testing/publication-fixture.mjs` no necesitaron cambios.

## 3. Componente bloqueado: hash, alcances y reconocimientos que faltan

- **Unidad nueva:** `component:territorios-historicos`, de tipo `component`. Es aparte de los **303 IDs originales, cuyos ids y hashes son idénticos**: una prueba lo verifica construyendo el inventario sin el archivo territorial. Total: 304.
- **SHA-256 vigente (2026-10-30):** `bbbe2d40e4e6595be4c1dc5765226c67c9a2108daa36f7ce0ecc390eb95714fa`.
- **Alcances que exige**, los cinco: `editorial`, `historico`, `geografico`, `derechos` y `publicacion`. Además de lo cartográfico, afirma vigencias, sedes y relaciones, y lleva textos propios.
- **Reconocimientos** (`reconoce`), los cuatro:
  - `territorios:puntos-son-referencias-actuales`
  - `territorios:sedes-sin-limites`
  - `territorios:continuidad-sin-clasificar`
  - `territorios:proyeccion-filtrada-por-aprobacion`
- **Problemas del contenido:** ninguno. Está bloqueado **solo** por falta de aprobación del autor.
- **Aprobar el componente no aprueba sus dependencias.** Con el contenido actual, sus 54 dependencias distintas son:
  - acontecimientos 6C/6R/6S/5D/6D;
  - puntos `gaboto`, `santiago`, `mendoza`, `san-juan`, `tucuman`, `cordoba`, `santa-fe`, `buenos-aires`, `salta`, `corrientes` y `jujuy`;
  - lugares `lugar-barco-i`, `lugar-barco-ii`, `lugar-barco-iii` y `lugar-santiago-1553`;
  - `component:estados`, que sigue bloqueado: licencia pendiente del insumo censal y marcador `"pending"`.
- **Contenido aprobable actual:**

  | Tipo de registro | Cantidad |
  |---|---:|
  | Asentamientos | 5 (Sancti Spíritu, Buenos Aires 1536, Barco I/II/III) |
  | Organizaciones con sede | 19 |
  | Organizaciones sin ubicar | 18 |
  | Vínculos | 9 |
  | Secuencias | 1 |

- **Fuera del contenido aprobable: 49 registros, con su motivo:**
  - 20 asentamientos: el fin de continuidad o la fecha se toman de propuestas `1516-1600…1914-2026`, o el punto es Georef;
  - 20 organizaciones: `fasesSede` desde propuestas, o sede Georef;
  - 9 vínculos.
- **Campos sin proyección pública declarada:** `acontecimientosVisuales` y `expediciones`.

## 4. Caso 1776: compilación pública REAL en carpeta temporal

El script `/tmp/claude-1000/-home-bucci-Proyectos-un-territorio-en-el-tiempo-escritorio-05/db6ccbb4-92b1-4ad7-b944-48c5a97d747b/scratchpad/caso1776.mjs` hace, para cada caso:

1. copia el árbol con `publicationSandbox`;
2. escribe un registro **sintético**;
3. ejecuta `publish.mjs build` (vite `--mode public` + `inspect-public`);
4. sirve el resultado y lo abre en Chrome.

El informe y las capturas están en `…/scratchpad/caso1776/`. Las aprobaciones sintéticas fueron: `censos`, s02, s04, s05, los acontecimientos y puntos de Gaboto y Santa Fe, el virreinato, y los puntos de Buenos Aires y Mendoza.

| Caso | Compila e inspección | Capa | s05 (1-VIII-1776) | s05 tras s02 | s02 | Red |
|---|---|---|---|---|---|---|
| A · sin componente | ✓ | no viaja, sin declaración | sin Sancti Spíritu ni Santa Fe la Vieja; ningún rótulo | igual | — | ninguna solicitud `territorios/`; 0 respuestas 404 |
| B · con componente, datos reales | ✓ | viaja | ídem; Santa Fe ausente: su registro no tiene versión aprobable (continuidad desde propuesta) | igual | `sancti-spiritu:0:vigente` | solo `/data/territorios/historicos.json` |
| C · con componente, Santa Fe en forma E18 (fixture en la copia) | ✓ | viaja | **`santa-fe:1:vigente`** (ubicación actual); Santa Fe la Vieja (ubicación 0) y Sancti Spíritu ausentes | igual | `sancti-spiritu:0:vigente` | solo la proyección |

En los tres casos: ningún error de página y registro real intacto. **Confirmo la corrección del integrador en público:** ni Gaboto ni Santa Fe la Vieja aparecen activos en 1776, con o sin capa, ni tras pasar por s02.

Queda algo fuera de mi propiedad, ya señalado: el encuadre `withSettlementFrames` (`story/scenes.ts`) usa la lista acumulada. Solo afecta a la cámara.

## 5. Ensayo sintético y pruebas

- **`scripts/e2e-publicacion.mjs`:** **31/31**, con `BASE_URL=http://localhost:4351/` (revisión compilada con `vite build --outDir <tmp>` y servida con `serve-dist.mjs 4351 <tmp>`).
- **`e19-publico-territorios.test.ts` (20 pruebas):**
  - inventario 303 + 1 con hashes intactos;
  - alcances y reconocimientos;
  - bloqueo con el registro real, con alcances de componente cartográfico, con hash viejo o sin reconocimientos;
  - dependencias declaradas y existentes;
  - lo no aprobable fuera, con motivo;
  - sin marcas de revisión ni retenciones;
  - componente sin dependencias: no publica nada;
  - dependencias sin componente: no publica nada;
  - filtrado exacto, sin ids no aprobados y con `validateTerritorios` limpio;
  - **fail-closed** sin truncar;
  - `component:estados`;
  - ventana de red recalculada y secuencias;
  - aprobación total sintética sin ninguna de las seis retenciones en ningún archivo;
  - registro atado a una retención fuera;
  - `C-ret-N`, registro con norma retenida fuera y texto general que bloquea;
  - **`scanLeaks` detecta:** copia del documento de revisión, registro reintroducido, `"6D:h32-conquista"` inyectado, capa sin aprobación, norma retenida, incoherencias del manifiesto, y las fugas de siempre (`s13`, marcador);
  - `publish check` real con código 1.
- **`e19-publico-visor.test.tsx` (4 pruebas):**
  - sin componente, ninguna solicitud a archivos que no viajan;
  - el caso 1776 con y sin capa, con datos reales y con fixture;
  - s02 muestra Sancti Spíritu.
- **Resultados:** 24/24. Además: `e17-public-texts`, `e17-ui-public`, `e18-publico-sobre` y `e18-publico-textos` pasan. `npm run typecheck` queda limpio en mis archivos; los únicos errores son de pruebas del integrador en curso (`e19-territorios.test.ts`, `e19-motor.test.ts`).
- **Fixtures de prueba:** en memoria o en copias descartables, siempre rotulados. Son la licencia simulada, `research/`→`synthetic/` en estados (como ya hace `publication-fixture`) y la «forma E18» de unos registros. No reparan datos reales.

## 6. `publish:check` real: bloqueo legítimo

Sale con código 1, «BLOQUEADA»: el registro está vacío; faltan `component:censos`, una escena y `declaracionPublica`. Muestra 304 unidades. Hay 4 componentes con problemas: `censos`, `limites-actuales`, `jurisdicciones` y `estados`, por licencias pendientes y marcadores `"pending"`; no son de esta capa. El componente nuevo no tiene problemas, pero no está aprobado.

## 7. Pendientes y pedidos exactos (fuera de mi propiedad)

1. **`tests/publicacion.test.tsx:141`** (prueba existente) espera exactamente 6 componentes. Hay que agregar `'component:territorios-historicos'` a esa lista, en orden alfabético después de `component:matriz-estatus`. Es la consecuencia esperada de enumerar la unidad nueva.
2. **`tests/publico-e7p3.test.tsx`:** dos pruebas de s14 esperan el corte 1895 y reciben 1869. No dependen de esta capa (esos paquetes no aprueban el componente); vienen del motor o los datos de la tanda 2. Las debe revisar el integrador.
3. **`content/estados.base.json` (tanda 2)** introdujo un localizador con «copia local research/revision-editorial/…» (Ley 1532). Es un nuevo impedimento de `component:estados`, por ruta interna, además de la licencia. Hay que citar la fuente pública.
4. **Para que la mayor parte de la capa E19 sea publicable**, la procedencia debe pasar por unidades aprobables:
   - **Puntos Georef:** incorporarlos como puntos de cámara (`narrative/camara.json`, 6I) o lugares del catálogo, en vez de incrustarlos en la capa.
   - **Fechas, continuidades y fases de sede de las propuestas** (`research/e19/propuestas/*`): integrarlas en acontecimientos o lugares con fuentes públicas.
   - **Alternativa, a decidir por el coordinador:** declarar estos datos como contenido propio del componente, con citas públicas verificables en lugar de rutas a propuestas internas.

   Mientras tanto quedan fuera, con motivo; no se publica nada a medias.
5. **`acontecimientosVisuales` y `expediciones`:** no tienen proyección. Para publicarlos hay que:
   - declarar sus dependencias por elemento (`evento`/`eventos`, `ancla`);
   - reemplazar su `segun` de propuestas por citas aprobables;
   - agregarlos a `TERRITORIOS_CAMPOS_PROYECTADOS` con su filtrado.
6. **Observación previa, ajena a esta capa:** con una aprobación sintética total, `jurisdicciones/matriz-estatus.json` (componente verbatim) contiene `ley-14037-1951`. En `narrative/eventos.json`, los acontecimientos aprobables `6E:p2009` y `6E:p1990-provincia` y sus fuentes nombran la «Ley 23.775». Ni `scanLeaks` ni la prueba de E7-P3 lo marcan, porque esa prueba solo usa un subconjunto de escenas. Conviene una decisión editorial sobre el alcance de la retención.
7. **Fuentes `6R:<acontecimiento>` de los asentamientos:** no tienen ficha en `narrative/eventos.json › fuentes`. Viajan como identificadores de procedencia y el visor no los muestra. Si se mostraran, haría falta resolverlas.
