# E18 · Agente P (producción y experiencia pública)

Alcance respetado: `frontend/src/story/**` (salvo `StoryMap.tsx`, `Story.tsx` y `story/mapa/**`), `src/components/HistoryPanel.tsx`, `src/styles/story.css`, `scripts/check-public-texts.{mjs,d.mts}`, pruebas `tests/e18-publico-*`.
No se tocó `content/aprobaciones.json` (md5 `fd03b872…` antes y después), ni `dist/`, ni `public/data`, ni `src/map|temporal|bibliography|domain`, ni `publication.mjs`, `publish.mjs`, `scanLeaks`, `inspect-*`. Sin commits, stash, ramas ni worktrees. Servidor propio en el 4331 (cerrado al terminar); el 5199 no se tocó.

## 1. Declaración pública «Sobre este atlas»

- Texto exacto, en un único módulo de datos: `frontend/src/story/sobreEsteAtlas.ts` (`SOBRE_ESTE_ATLAS`: título + 6 párrafos; `SOBRE_ESTE_ATLAS_TEXT`).
- Componente: `frontend/src/story/SobreEsteAtlas.tsx` (`SobreEsteAtlasButton`): diálogo modal `role="dialog" aria-modal`, foco atrapado, Escape y clic fuera lo cierran, el resto de la interfaz queda `inert` y el foco vuelve al botón. Se muestra igual en revisión y en pública.
- Accesos (todos en archivos propios; `Story.tsx` no se tocó):
  - Portada: botón «Sobre este atlas» en la fila de accesos fijos (`Cover.tsx`, `data-testid=cover-about`).
  - Cajón de contexto: pie fijo en todas las pestañas, también en los cortes censales (`Drawer.tsx`, `drawer-about`).
  - Epílogo: enlace al final del texto (`EpilogueHud.tsx`, `epilogue-about`).
- **Sugerencia para el agente principal (archivo ajeno):** en la barra superior de `Story.tsx`, junto a `<BibliographyAccess />`, se puede añadir `<SobreEsteAtlasButton className="sx-btn sx-btn--ghost" testid="top-about" />` para tenerlo en todas las escenas; y desde «Fuentes y metodología» (`Bibliography.tsx`) un enlace al mismo componente.
- **`declaracionPublica` NO se escribió** en `content/aprobaciones.json`: ese paso queda para el autor, con este mismo texto. Nota: la compilación pública muestra `manifest.statement` (= `declaracionPublica`) en el cajón → «Mapa y límites» → «Alcance»; cuando el autor la cargue, el texto aparecerá allí además de en «Sobre este atlas». En la previsualización sintética ese lugar muestra «Compilación de PRUEBA…» (es del fixture, no un defecto).
- Prueba: `tests/e18-publico-sobre.test.tsx` (texto literal, diálogo con los 6 párrafos, foco de vuelta, acceso en ambas modalidades).

## 2. Verificación de la experiencia pública

Método (scripts reutilizables en `research/e18/evidencia/`):
- `construir-publica-completa.mjs`: copia aislada (`publicationSandbox`) + registro SINTÉTICO que intenta aprobar las 303 unidades; la compuerta rechazó **10** y aceptó el resto (293 al inicio; 295 al final por cambios de datos de otro agente). Se compiló con `publish.mjs build` real (inspector público superado). Rechazadas: las 6 retenciones, `place:lugar-barco-ii` y `-iii` (fichas de fuente ausentes), `component:jurisdicciones` y `component:estados` (marcadores `pending`). Salida en carpeta temporal; nunca `dist/` ni `dist-public/` del repo.
- `recorrer-publica.mjs`: Chrome headless (`puppeteer-core`, `/usr/bin/google-chrome`), puerto 4331, escritorio 1366×850, móvil 390×844 y 360×640: portada, las 64 estaciones (escenas, cortes censales, epílogo), todos los paneles del HUD, cada acontecimiento y su ficha, todas las pestañas del cajón (con `<details>` abiertos) y la biblioteca de fuentes. 800+ estados por vista, 0 errores de consola.
- Textos extraídos y comparados antes/después de las correcciones.

### 2a. Textos internos de UI encontrados y corregidos (guardas de compilación, no CSS)

Todos con `__BUILD_MODE__`/`isPublicView(review)` (en la compilación pública se eliminan del bundle):

| Texto visible en pública | Origen | Corrección |
|---|---|---|
| «Acontecimientos condicionados (n)» / «Candidatos excluidos» (panel «Qué no se muestra», vacío en pública) | `HistoryPanel.tsx` (pestaña `scope`) | El panel no se renderiza en pública (tampoco podría nombrar contenido retenido) |
| «(declarada en la fuente; correspondencia del paquete 3B y versión remota pendientes)» | `Drawer.tsx` (Cartografía de referencia) | Pública: «(declarada por la fuente)» |
| «estado editorial: aprobada por el autor / en revisión» | `Drawer.tsx` (Localización) | Solo en revisión |
| «…geometría del paquete de datos» | `Drawer.tsx` | Pública: «de los datos cartográficos del proyecto» |
| «Las licencias de los textos del proyecto están por definir…» | `HistoryPanel.tsx` (Fuentes) | Pública: «Las fuentes se citan, no se reproducen. Las condiciones de uso… figuran en «Sobre este atlas»» |
| «Sin fuentes registradas en el paquete» / «…catálogo del paquete» / «campos desalineados en el paquete de origen» | `EventViews.tsx` | Redacción neutra en pública |
| Localizadores con marcas internas («Candidato heredado 6C; no verificado independientemente por 6R», «6C candidato preservado; …», «Ver fuentes y acontecimientos asociados», enumeraciones como `organizacion_institucional_por_corroborar`) | **dato** (`eventos.json` `sources[].locators`), mostrados por `EventViews.tsx` | La UI pública los filtra (`cleanLocators` en `src/story/publicText.ts`); se conservan páginas y segmentos legítimos («Carmignani p. 27») |
| «Lectura: registro 5H leido no nuevo cotejo» | **dato** (`lectura` de fuentes) vía `EventViews.tsx` | `cleanLectura`: se omite si nombra una fase interna |
| «Licencia de publicación del proyecto pendiente.» (nota de «Derechos», 50 acontecimientos) | **dato** (`rights`) vía `EventViews.tsx`/`Drawer.tsx` | `cleanRights` quita solo esa oración (no «Derechos de las obras citadas por verificar», que es reserva sobre terceros) |
| Etiqueta cruda del estado de un episodio («documentado_con_reservas») | `EventViews.tsx` | Rótulo corto; en pública solo si es «condicionado» |

Sin cambios a propósito (reservas legítimas): «Lectura de apoyo… afirmaciones condicionadas que requieren verificación y revisión de especialistas» (Drawer, pestaña Lectura; decisión del agente principal si prefiere suavizarla), «SHA-256 del archivo» del facsímil (procedencia/integridad), «Sin emplazamiento puntual validado», «Referencia pendiente» de la bibliografía.

### 2b. Lo que queda en DATOS (para el agente principal; no se editó)

La UI pública filtra lo marcado «UI», pero los campos siguen en el paquete público. Conteos sobre la previsualización (el control los detecta: 293 hallazgos de datos):

| Archivo · campo | Texto (ejemplo) | n |
|---|---|---|
| `narrative/story.json` · `scenes[].map.evidence` | «Referencia candidata según 6I; no representa límites…» (visible en «Mapa y límites»; la UI de E17 lo recorta como red de seguridad) | 28 |
| `narrative/eventos.json` · `events.<id>.sources[].locators[]` | «Ver fuentes y acontecimientos asociados» (UI lo oculta) | 124 |
| ídem | «Candidato heredado 6C; no verificado independientemente por 6R» / «6C candidato preservado; …» (UI lo oculta) | 41 + 37 |
| `eventos.json` · `events.<id>.rights` | «…Licencia de publicación del proyecto pendiente.» (UI lo oculta; debería reflejar CC BY 4.0) | 50 |
| `eventos.json` · `events.6S:T24.sources[].locators` | «organizacion_institucional_por_corroborar», «no animar fusión territorial» | 2 |
| `eventos.json` · `events.6C:virreinato-1776.reservas[]` | «5G identifica problemas en geometrías abiertas pre-1884; no reutilizar polígonos.» (instrucción al equipo; **visible**) | 1 |
| `eventos.json` · `events.6E:d1971.reservas[]` | «Separar declaración de 1/7 y aprobación de 5/8; no dibujar rutas de vuelos…» (**visible**); `6E:d1973`: «completar antes de publicar» | 2 |
| `eventos.json` · `events.6C:*` `history.expeditions[].origin` | «…campo pendiente de cotejo» (**visible**, `s02`) | 1 |
| `eventos.json` · `fuentes.6S:S63.title` | «…copia GCBA heredada de 5H» (aria de la cita, **visible**) ; `fuentes.6D:web-agn-invasiones.lectura`: «no se consultaron en 6D» | 2 |
| `eventos.json` · `events.5D:pacto-flores-1859.date` (corrección) | «Noviembre de 1859; día en revisión» (**visible**) | 1 |
| `story.json` · `scenes[4].date.display` (s02) | «1527; día no fijado en esta propuesta» (**visible** en HUD y línea de tiempo) | 1 |
| `correcciones.json` `chips.6E:g0403-georgias.date` (malvinas-07) | «3–4 de abril de 1982; precisión pendiente» (**visible**) | 1 |
| `story.json` · `scenes[12].protagonists[0]` (s04) | «Fundadores y cabildos de ciudades nombrados en los registros 6C» (**visible**) | 1 |
| `story.json` · `scenes[s05].comprehension` | «no hay mapa licenciado/validado incorporado aquí» (**visible**) | 1 |
| `eventos.json` · `events.6S:T21…`/`fuentes` con `consultado en E16-D1` (lugar Barco III) | «…(cap. VII, pp. 157–174; consultado en E16-D1)» (**visible**; dato nuevo de E16) | 1 |
| `manifest.json` · `statement` y `geo/referencia/limites-provinciales-actuales.json` · `license.name` | solo en la previsualización: «Compilación de PRUEBA…» y «CC0 1.0 (solo fixture)» (artefactos del fixture; el real los reemplaza `declaracionPublica`) | 2 |
| `manifest.statement` de **revisión** | nombra «Fase 4C/6G/6I» (en pública lo reemplaza la declaración) | — |
| `story.json` de revisión · `scenes[].expand/comprehension` | «Heredar el guion 6E…», «Mostrar intervalos 1806 y 1807…» — **no viajan a pública** (la composición pública no los incluye); siguen en el dato de revisión | 4 |

Advertencias de fuentes redactadas como instrucción («No adoptar como consenso…», «No reutilizar planos/fotos», «No trasladar localizadores del alias 6D:…», `cautela`/`licencia` de `eventos.json` `fuentes`): **no se marcan automáticamente** (son condiciones de uso/advertencias legítimas); conviene una revisión editorial.

### 2c. Fuera de mi ámbito (`src/bibliography/**`), visibles en la biblioteca pública

- «Usos, páginas y dependencias editoriales»: lista `event:6S:T25`, `child:6D:…`, `component:censos` (ids de unidades internas) y «La aprobación pertenece a cada unidad 6P y a sus dependencias…».
- Notas de ficha con códigos: «E9-D: …cotejados», «B2 M04: …», «Cautela: … No adoptar…», «Derechos … por verificar; consultar la ficha 5F/5H original», «Identidad documental pendiente; no se asignó código de obra», «la revisión jurídica y la cesión por componente siguen pendientes», «Estado declarado: verified» / «SHA-256 del ZIP», «Referencia pendiente. … Consultar fuente» (etiqueta de cita sin ficha).
- Los localizadores internos de los datos (arriba) también se muestran allí.

## 3. Retenciones (previsualización sintética)

`verificar-retenciones.mjs`: s13, `6D:h32-conquista`, `6E:p1983`, `ret:ley-947-1878`, `ret:ley-14037-1951`, `ret:ley-23775-1990`: el registro sintético las aprobó y **la compuerta las rechazó las seis** (exclusión vigente); ni sus ids ni sus títulos están en ningún archivo del paquete público (JS, CSS, HTML, JSON); sin `textoRetenido` ni `fichaPropuesta`; `story.json` público sin `s13` (53 escenas), `eventos.json` sin h32/p1983/`ret:*` (139 acontecimientos). Resultado: 21/21 comprobaciones OK. Salida: `research/e18/evidencia/retenciones-publico.txt`.
(Las normas `ley-14037-1951` / `ley-947-1878` que aparecen como `ref` en `jurisdicciones/matriz-estatus.json` son las normas constitutivas de provincias, distintas del acontecimiento retenido; el control no las marca.)

## 4. Móvil (390×844, 360×640 y 740×360 apaisado)

`verificar-movil-publico.mjs` (+ `verificacion-movil-publico.json`): para portada, escena, cajón (todas las pestañas), «Sobre este atlas» abierto desde portada, cajón y epílogo, y epílogo: 0 controles tapados por otro elemento (los del HUD bajo el cajón abierto se cuentan aparte: el cajón los cubre por diseño y trae su propio «Cerrar»). El diálogo cabe en pantalla, su botón «Cerrar» siempre visible (pie fijo), Escape cierra y el foco vuelve al botón que lo abrió. Se corrigieron dos problemas hallados:
- el botón extra empujaba la fila de accesos y el epílogo en 740×360 quedaba bajo la barra superior (preexistente en esa pantalla): botones del epílogo en una fila y texto desplazable en composición «de costado» (`story.css`, bloque E18); el acceso del epílogo va en el texto y no en la fila de botones;
- el botón de la portada vive en la fila fija de accesos (no en el texto desplazable, donde no se veía).
Capturas: `research/e18/evidencia/capturas-publico/` (`desk-*`, `mob-*`, `small-*` del recorrido; `movil-<tamaño>-*` de la verificación).

## 5. Control `scripts/check-public-texts.mjs` (ampliado, no debilitado)

- Interfaz: 8 patrones nuevos («Candidatos excluidos», «paquete 3B», «Sin fuentes registradas en el paquete», …).
- Datos (`DATA_PATTERNS`, `scanData` con ruta del campo): «según 6I», «Heredar el guion…», «Mostrar intervalos…», verbos de instrucción al comienzo («Distinguir/Presentar…»), «Candidato heredado 6C», «registro 5H leido…», «completar antes de publicar», «no animar / no reutilizar polígonos», «día en revisión / precisión pendiente / día no fijado en esta propuesta», «Ver fuentes y acontecimientos asociados», enumeraciones snake_case, licencia del proyecto pendiente, textos de fixture. No marca advertencias legítimas (negativas probadas: «no equivale a ocupación efectiva», «no permite afirmar…», «no debe inferirse…», «precisión: región aproximada», «no reutilizar planos/fotos», «Trasladar el aviso de no oficialidad…», «no interpolar año…», citas «Carmignani pp. 22–27»).
- Retenciones (`RETAINED_PATTERNS`): en JSON es incumplimiento; en código JS solo aviso (p. ej. el validador de `src/domain` contiene la cadena «s13 debe permanecer excluida»).
- `scanDir` devuelve `{ forbidden, warnings, dataIssues, retained }`; CLI sale con 1 si hay cualquiera (`--solo-interfaz` ignora los datos). Sobre la previsualización: interfaz 0, retenidos 0, datos 293 (tabla 2b). No está conectado a `publish:check` (archivo ajeno): conviene hacerlo cuando los datos estén corregidos.
- Pruebas: `tests/e18-publico-textos.test.ts` (positivas y negativas, rutas, `scanDir`, `cleanLocator/cleanRights/cleanLectura`).

## 6. Archivos

Modificados: `frontend/src/story/{Cover,Drawer,EpilogueHud,EventViews}.tsx`, `frontend/src/components/HistoryPanel.tsx`, `frontend/src/styles/story.css` (bloques E18 al final; se reparó sin pérdida una línea E17 que mi edición había alterado), `frontend/scripts/check-public-texts.mjs`, `frontend/scripts/check-public-texts.d.mts`.
Nuevos: `frontend/src/story/{sobreEsteAtlas.ts,SobreEsteAtlas.tsx,publicText.ts}`, `frontend/tests/e18-publico-sobre.test.tsx`, `frontend/tests/e18-publico-textos.test.ts`, `research/e18/AGENTE-P.md`, `research/e18/evidencia/{construir-publica-completa.mjs,recorrer-publica.mjs,verificar-movil-publico.mjs,verificar-retenciones.mjs,verificacion-movil-publico.json,retenciones-publico.txt,capturas-publico/*}`.
Tests existentes editados: ninguno (el cambio de comportamiento público —panel «Qué no se muestra» y localizadores filtrados— no rompió ninguno).

## 7. Pruebas

`npx vitest run … --max-workers=2 --min-workers=1` sobre: `e18-publico-sobre`, `e18-publico-textos`, `e17-ui-review`, `e17-ui-public`, `e17-public-texts` (compila en modo público a carpeta temporal y escanea), `fase6h`, `fase6j`, `fase6m`, `fase6qc`, `fase7a`, `fase7b1`, `fase7fb`, `epilogo-e8e`, `app`, `publicacion`, `atribucion`: **439/440 verdes**. El único fallo, ajeno: `fase6h › un acontecimiento que 5D retiene como condicionado se nombra pero no se presenta como hecho` (dato: `story.json` contiene «Salinas Grandes/Diaguita», cambio de otro agente; ya fallaba por `story.json` sin regenerar). Durante la corrida con carga de Chrome hubo fallos intermitentes en `fase6m/7a/7b1/6j` que no se repitieron al reejecutar solos.
`npm run typecheck`: sin errores en mis archivos; quedan errores ajenos: `tests/e17-b-actores.test.ts` y `tests/e18-historia-actores.test.ts` importan `ACTORES_6S` / `VIGENCIA_AUTORIDADES` que `scripts/lib/history.mjs` (otro agente) ya no exporta.

## 8. Pendiente para el autor / agente principal

1. Cargar `declaracionPublica` en `content/aprobaciones.json` con el texto de «Sobre este atlas».
2. Corregir en sus fuentes los datos de la tabla 2b (en especial los marcados **visible**) y actualizar `rights` («Licencia de publicación del proyecto pendiente» → CC BY 4.0).
3. Corregir `src/bibliography/**` (ids de unidades en «Usos», notas con códigos, «Referencia pendiente»).
4. Añadir el acceso «Sobre este atlas» a la barra superior (`Story.tsx`) y a «Fuentes y metodología».
5. Conectar `check-public-texts.mjs` a la verificación de publicación una vez limpios los datos.
