# Fase 6P — Recursos históricos verificables y preparación segura para publicación

Estado: **la vista local de revisión está completa y verificada; la compilación pública está BLOQUEADA a propósito** porque el autor no aprobó todavía ninguna unidad. **Esta fase no autoriza desplegar ni publicar y no declara el proyecto apto para el concurso.** Trabajé solo en `frontend/`: no toqué `research/` ni `data/` (6O se lee en solo lectura), no hice commits, push ni despliegues, no cambié ningún `publicable` ni estado de aprobación, no relajé ningún validador (se **agregaron** otros) y no usé imágenes generadas ni de terceros sin derechos verificados.

## 1. Recursos de 6O: aprovechados y descartados

Leí íntegros los 19 candidatos de 6O (informe, capas, riesgos y derechos, presencia indígena, prioridades, reconstrucciones, CSV, evidencias).

| Recurso | Clase 6O | Qué hice | Por qué |
|---|---|---|---|
| **O04 Colton 1855** | A (solo como facsímil) | **Incorporado** a la vista de revisión como **documento de época consultable**: el archivo ORIGINAL (3.865.168 bytes, 3276×4000) copiado byte a byte tras verificar su SHA-256 contra el manifiesto de 6O y su SHA-1 contra la API de Commons. Visor con zoom (×1 a ×3,6) y desplazamiento con teclado, atribución y derechos. Se enlaza a s11 («Una Confederación y Buenos Aires separado»). | 6O lo deja apto *como documento*, **no** como geometría: la interfaz dice antes de mostrarlo que sus colores, nombres y líneas son la representación de su autor, que no es prueba única del Estado de Buenos Aires ni de la Confederación, que sus rótulos sobre pueblos indígenas son lenguaje de la época, y que es posterior al intervalo de la escena (1855 vs. 1831–1853). **No se georreferencia, no se superpone al mapa y no se convierten sus líneas en geometrías** (el catálogo y el validador rechazan coordenadas y geometrías). |
| **O08 Aguadita** | B | **Incorporado solo como ficha de evidencia SIN ubicación en el mapa** (s01). | El artículo (CC BY 4.0) describe un asentamiento agrícola de ~15 ha en el tramo inferior del río Luracatao (valle Calchaquí central, Salta), pero **no entrega coordenadas, polígono ni precisión geodésica** y 6O no encontró GIS. Comprobé el texto: no trae coordenadas. Ubicarlo exigiría inventar una. La ficha dice qué sostiene (instalación agrícola, ocupación Tardía 900–1450) y qué no (identidad étnica, autonomía, control del valle, región indígena); **no se amplía a una región** y no se reproducen figuras (Google Earth y fig. 3 sin inventario de componentes). |
| O01/O02 Cruz Cano 1775, O03 Arrowsmith 1806 | B | **No incorporados** | Requieren georreferenciación/trabajo cartográfico y revisión; 6O no los deja listos. |
| O19 Parish 1852, O05, O07, O09, O10, O11, O16, O17, O18 | **C** | **Descartados** | El permiso para el uso previsto no quedó cerrado (derechos de la copia, NC-SA, fichas sin procedencia reconstruible): **no son material cartográfico publicable** (validador, inspector y catálogo lo impiden). |
| O06, O12, O13, O14, O15 | **D** | **Descartados** | Identificación, fuente, precisión o mezcla temporal insuficientes. |

Resultado de 6O que se respeta: **0 geometrías políticas nuevas listas y 0 áreas indígenas nuevas listas**. No se dibuja ninguna frontera de época.

## 2. Representaciones indígenas sin respaldo

Las manchas de 6M se **reclasificaron como prototipo interno de diseño** (`areas-originarias.json`: `role: prototipo_interno_de_diseno`, `publicacion: excluida_de_toda_compilacion_publica`):

- **Solo existen en la vista local de revisión**, **apagadas por defecto** y **únicamente en s01** (control rotulado «Prototipo: manchas de pueblos», con leyenda «Prototipo interno de diseño… no son evidencia»).
- **Excluidas de toda compilación pública**, aunque alguien intentara aprobarlas: el archivo está en la lista `NEVER_PUBLIC_FILES` del control de publicación, el validador de la compilación rechaza su presencia, y el código que las dibuja o las nombra queda tras la guarda de compilación `__BUILD_MODE__` (se verificó que el JS público no contiene «areas-originarias», «Prototipo interno» ni «manchas de pueblos»).
- **La presencia colonial no es prueba de desaparición**: se eliminó el régimen de 6M que ocultaba o atenuaba zonas donde había ciudades. Ahora **ninguna escena retira ni atenúa una zona**, y el validador (`area-disappearance`) rechaza cualquier régimen que lo haga. Desde s02 el prototipo no se ofrece y las ciudades fundadas se muestran sin ocultar nada.

## 3. Control efectivo de publicación

### 3.1 Dos compilaciones distintas

| | **Vista local de revisión** | **Compilación pública** |
|---|---|---|
| Comando | `npm run build` | `npm run build:public` |
| Contenido | Todo `public/data`, provisional y rotulado («Vista local de revisión · contenido provisional», insignias «no aprobada», estados, decisiones pendientes) | **Solo** las unidades aprobadas por el autor, sin rótulos ni controles de revisión |
| Manifiesto | `build: review` | `build: public` + registro de publicación |
| Salida / inspector | `dist/` · `npm run inspect:dist` | `dist-public/` · `npm run inspect:public` (corre solo) |

### 3.2 Unidades y registro de aprobaciones

El contenido se divide en **215 unidades** aprobables, independientes (6L: *aprobar al padre no aprueba a los hijos*): 30 escenas · 106 acontecimientos · 7 episodios hijos · 3 símbolos · 3 campeonatos · 26 párrafos de lectura · 36 puntos de cámara · 2 recursos · 2 componentes cartográficos (`component:censos` —10 cortes + metadatos— y `component:limites-actuales`). Cada unidad tiene el **SHA-256 de su contenido efectivo** (texto de 6G con las correcciones de 6L ya aplicadas, fuentes resueltas, destino de cámara).

El autor aprueba escribiendo en **`content/aprobaciones.json`** (hoy vacío; ninguna herramienta lo escribe ni lo completa):

```json
{
  "declaracionPublica": "Texto de alcance que acompaña a la compilación.",
  "aprobaciones": [
    { "unidad": "component:censos", "sha256": "<hash>", "alcance": { "geografico": true, "derechos": true, "publicacion": true }, "aprobadoPor": "Nombre", "fecha": "2026-10-20" },
    { "unidad": "scene:s02", "sha256": "<hash>", "alcance": { "editorial": true, "historico": true, "derechos": true, "publicacion": true }, "aprobadoPor": "Nombre", "fecha": "2026-10-20", "reconoce": ["6I:REV-s02"] }
  ]
}
```

Una aprobación **vale solo si**: la unidad existe; su `sha256` es el del contenido **actual** (si el texto cambia, la aprobación caduca); trae **todos los alcances** que exige ese tipo (editorial, histórico, derechos, geográfico, publicación); trae `aprobadoPor` y `fecha`; y **reconoce expresamente** lo que la unidad requiere (`reconoce`: las decisiones de 6I que bloquean la escena, `6L:pendiente` en los borradores B, `estado:condicionado`). Una unidad con un problema en su contenido no se puede aprobar hasta resolverlo (p. ej. ficha de fuente desalineada o ruta interna del repositorio citada como fuente).

### 3.3 Exclusiones que ningún registro puede levantar

La escena **s13** (6L, grupo C: sin sustitución redactada), los acontecimientos **retenidos** (`ret:*`), los chips del **grupo C** de 6L (`6D:h32-conquista`, `6E:p1983`, `ret:ley-947-1878`), los **recursos C/D** y el **prototipo de manchas**. Intentar aprobarlos rechaza la aprobación («exclusión vigente») y bloquea la compilación.

### 3.4 Qué hace `build:public`

1. Evalúa el registro. **Si falta algo, se bloquea**, imprime qué falta, **borra cualquier resultado previo** (para que un bundle viejo no pase por vigente) y sale con código 1. Cualquier aprobación rechazada también bloquea: no se compila «lo que sí está bien» en silencio.
2. Si está todo, **compone en una carpeta nueva solo lo aprobado** (no copia `public/` ni oculta nada): escenas con su texto efectivo, acontecimientos con su relato y fuentes (los 5D se publican como acontecimientos comunes, sin la maquinaria de revisión de 5D), solo los puntos de cámara aprobados (una escena cuyo punto no está aprobado queda en vista general), recursos y componentes aprobados, y un `publicacion.json` con qué se aprobó (ids y hashes, sin nombres de personas). Los hijos, ficha de recursos y referencias a escenas no aprobadas se filtran.
3. **Detector de fugas**: ningún id, título ni referencia de una unidad no aprobada, ningún marcador de revisión (`publicable:false`, `not_approved`, `pending`, rutas de `research/`…), ningún archivo prohibido, ningún punto de cámara no aprobado. Si encuentra algo, no genera nada.
4. Corre `vite build --mode public` con **esa carpeta como única `public`** (si se intenta `vite build --mode public` a mano, **falla a propósito**: de lo contrario copiaría el contenido de revisión).
5. **Inspector público** (`inspect-public.mjs`): reconstruye desde las aprobaciones lo que debería haberse publicado y lo compara **byte a byte** con `dist-public/data`; rechaza cualquier archivo no aprobado, un hash distinto, un registro que ya no respalda lo publicado y rastros del prototipo en el código.

Además, **la aplicación se defiende sola**: al cargar un paquete `build: public`, un validador propio exige que toda escena, acontecimiento y recurso traiga su registro de aprobación y rechaza prototipos, correcciones de revisión, retenidos, decisiones pendientes, capas culturales encendidas e imágenes sin derechos; ante cualquier resto de revisión, no muestra el atlas.

### 3.5 Interfaz en modo público

Sin «en revisión», sin insignias de estado, sin estados de revisión, sin «Qué falta», sin decisiones 6I, sin menciones de fases internas, sin prototipo; sin la pestaña «Período» (los períodos 5D no viajan); el interruptor de límites actuales solo aparece (y solo se descarga su archivo) si el autor aprobó ese componente; «Campeones del mundo» sigue apagado por defecto. La nota de derechos de 6G (una observación interna) no se publica.

## 4. Bloqueos que impiden hoy generar una versión pública

`npm run publish:check` (y `build:public`) dicen:

1. **El registro de aprobaciones está vacío**: el autor no aprobó ninguna unidad.
2. **Falta aprobar `component:censos`** (el contorno y los cortes censales; sin él el mapa no puede dibujarse).
3. **Falta aprobar al menos una escena**, con sus alcances completos y sus reconocimientos (por ejemplo las 36 decisiones de 6I, todas bloqueantes, que hay que reconocer escena por escena).
4. **Falta la `declaracionPublica`** del autor.

Y problemas de contenido que impiden aprobar unidades concretas: **13 acontecimientos y 6 párrafos de lectura** con fichas de fuentes de 6C desalineadas (S04, S06, S10, S11, S14, S17, S19–S22; entre ellos Sancti Spíritu y Buenos Aires 1536) o con una «copia local» del repositorio como fuente; 4 escenas pendientes de 6L (s01, s05, s15, s18) que exigen reconocer el borrador; s13 y 5 acontecimientos sin versión aprobable.

## 5. Revisión humana

`npm run review:report` genera **`docs/revision/`**:
- `index.html`: informe navegable con las **30 escenas** (texto efectivo y qué cambió 6L, antes y después), los **106 acontecimientos** y episodios hijos (estado, localización, fuentes, problemas), las **110 fuentes y sus alcances** (lectura real, licencia, cautela, usos), las **36 localizaciones y su precisión** (clase, método, error, atribución) y las **36 decisiones 6I**, los **recursos cartográficos y sus derechos** (más los 19 candidatos de 6O con la decisión tomada), los componentes, y las **exclusiones y pendientes**, con la guía de cómo aprobar.
- `unidades.csv` / `unidades.json`: la planilla de las 215 unidades con su hash, su estado técnico y **las columnas de decisión vacías**.

«Aprobable» significa solo que técnicamente no tiene un impedimento: **no convierte ninguna decisión técnica en una aprobación histórica, editorial ni jurídica**.

## 6. Pruebas

| Verificación | Resultado |
|---|---|
| `npx tsc --noEmit` (estricto) | OK |
| `npx vitest run` | **379 tests en 14 archivos, todos pasan** (50 nuevos en `tests/publicacion.test.tsx`) |
| `npm run verify` (tipos + tests + build + inspector de la vista de revisión) | OK |
| `corrections:check` · `events:check` · `narrative:check` · `provincias:check` · `editorial:check` · `resources:check` | coinciden con sus fuentes |
| `npm run publish:check` / `npm run build:public` con el registro real | **BLOQUEADOS** (código 1), sin dejar ningún resultado |
| `npm run e2e:fase6p` (Chrome real, **compilación pública real** con aprobaciones sintéticas) | **30/30** |
| `npm run e2e:fase6m` (adaptado al prototipo) | **110/110** |
| `npm run e2e:campeones` | **34/34** |
| Regresión censal 4A / 5A | **35/35** / **46/46** |

**Pruebas negativas de distribución** (las que importan): con el registro real, la compilación se bloquea y no deja nada; cada regla de rechazo de aprobaciones (hash viejo, alcance incompleto, sin firmante, repetida, inexistente, exclusiones vigentes, hijos sin padre, falta de reconocimiento, problemas de fuente); **40 subconjuntos aleatorios** de unidades aprobadas generan paquetes **sin ninguna fuga**; el detector atrapa lo que una composición defectuosa dejaría pasar (escena no aprobada «oculta», acontecimiento no aprobado, prototipo, correcciones, marcadores de revisión, recurso sin aprobar, punto de cámara no aprobado, decisiones 6I); la aplicación rechaza un paquete público con restos de revisión; y en el E2E real el inspector público rechaza un bundle con el prototipo colado, con una escena no aprobada añadida y con un registro que dejó de respaldar lo publicado. Verificado en el bundle real: ningún título ni marcador de lo no aprobado en datos, JS, CSS ni HTML; la red del navegador pidió solo archivos aprobados.

Las aprobaciones de esas pruebas son **sintéticas** (en memoria o en una carpeta temporal): `content/aprobaciones.json` no se tocó (se verifica en cada corrida). Limitaciones: Chrome headless, sin Safari/Firefox ni dispositivos reales.

## 7. Comandos de revisión local

```bash
cd /home/bucci/Proyectos/contarcondatos2/frontend
npm run build && node scripts/serve-dist.mjs 4292      # vista local de revisión → http://localhost:4292/
npm run review:report                                   # informe de revisión humana → abrir docs/revision/index.html
npm run publish:check                                   # qué está aprobado y qué falta (código 1 = bloqueada)
npm run build:public                                    # compilación pública: solo con aprobaciones; hoy se bloquea
npm run e2e:fase6p                                      # (con la vista de revisión servida) pruebas de la separación
```

Qué mirar primero en la vista de revisión: `/#h=s11` → «Documentos y evidencias» (Colton 1855: acercar, desplazar con flechas, leer el aviso y los derechos); `/#h=s01` → «Documentos y evidencias» (Aguadita sin ubicación) y el interruptor «Prototipo: manchas de pueblos» (apagado, rotulado como prototipo); `/#h=s04` (ciudades sin manchas); y `docs/revision/index.html`.

## 8. Decisiones que debe tomar el autor

1. **Qué aprueba y con qué alcance**: el contenido de cada unidad (escenas y sus textos 6L, acontecimientos, puntos, recursos, componentes) en `content/aprobaciones.json`, más la `declaracionPublica`. Sin esto no hay compilación pública. Conviene empezar por una selección pequeña (6O: «una selección pequeña de facsímiles y lugares aprobados»).
2. **Colton 1855**: ¿se aprueba como documento de época consultable (con el texto explicativo y los derechos tal como están)? ¿Se mantiene en s11 aunque sea posterior a su intervalo? Requiere revisión jurídica del archivo individual (dominio público declarado ≠ licencia concedida).
3. **Aguadita**: ¿se publica solo como ficha sin ubicación o se espera a obtener coordenadas/polígono de los autores o de una fuente que los entregue? ¿Se usa en la narración de s01?
4. **Prototipo de manchas**: confirmar que se conserva solo como prototipo interno (ya excluido de lo público) o retirarlo del todo de la vista de revisión.
5. **Fuentes de 6C desalineadas** y la «copia local» citada como fuente: reconstruir/citar fuentes públicas para poder aprobar esos 13 acontecimientos y 6 párrafos.
6. **Reconocer las 36 decisiones de 6I** (escena por escena) y las 4 escenas pendientes de 6L, o dejarlas fuera.
7. **Componentes y derechos**: aprobar `component:censos` y `component:limites-actuales` y revisar atribuciones (CC BY 2.5 AR, Georef/GeoNames CC BY 4.0, OSM ODbL) y la cesión con las bases del concurso sobre la versión final exacta.
8. **Fronteras de época** (sigue abierto desde 6M): sin una fuente de geometría respaldada y autorizada no se dibuja ninguna.

## 9. Archivos

**Nuevos:** `scripts/lib/publication.mjs` (+ `.d.mts`), `scripts/publish.mjs`, `scripts/inspect-public.mjs`, `scripts/review-report.mjs`, `scripts/build-resources.mjs`, `scripts/e2e-publicacion.mjs`, `content/aprobaciones.json`, `public/data/recursos/{catalogo.json,colton-1855.jpg}`, `src/domain/{resources,validateResources,validatePublic}.ts`, `src/story/{Resources.tsx,buildMode.ts}`, `src/build.d.ts`, `tests/publicacion.test.tsx`, `docs/revision/`, `docs/capturas-fase6p/`, `docs/medicion-fase6p.json`, `FRONTEND-FASE6P.md`.

**Modificados:** `vite.config.ts` (modo público con compuerta), `package.json` (0.9.0-fase6p y scripts), `README.md`, `FRONTEND-FASE6M.md` (nota), `content/manifest.base.json` y `public/data/manifest.json` (`build`, recursos, límites actuales, texto de alcance), `public/data/narrative/areas-originarias.json` (prototipo), `scripts/{inspect-dist,serve-dist}.mjs`, `scripts/e2e-fase6m.mjs`, `src/data/loader.ts`, `src/App.tsx`, `src/domain/{types,narrative,narrativeAreas,narrativeEvents,narrativeGeo,validateNarrative}.ts`, `src/story/{Story,StoryMap,Hud,Drawer,EventViews,Champions,Cover,scenes}.ts(x)`, `src/styles/story.css`, `tests/{data-integrity,fase6m,campeones,helpers}`.

## 10. Qué falta para una publicación autorizada

Todo lo de 6J/6M (aprobaciones editorial/histórica/indígena/jurídica/de derechos, las 36 decisiones de 6I, defectos de 6C, Georef y 1884, cesión, pruebas en dispositivos y navegadores reales) más lo anterior: **aprobar unidades en el registro del autor**. Hasta entonces **la compilación pública no se genera y el proyecto no está listo para el concurso**.
