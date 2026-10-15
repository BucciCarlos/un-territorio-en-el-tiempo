# Fase 6J — Integración histórica completa y refinamiento visual

> Superada por `FRONTEND-FASE6M.md`. El script de esta fase (`e2e:fase6j`) pasó a ser `e2e:fase6m`, que incluye sus verificaciones (adaptadas a los cambios de 6M).

Estado: **funcional, verificada técnicamente e integrada localmente para que el autor la inspeccione.** Todo el contenido sigue **provisional, en revisión y `publicable=false`**. Esta fase **no es una autorización de publicación** y **no se declara el proyecto listo para el concurso**. Trabajé solo en `frontend/`: no toqué `research/` ni `data/`, no hice commits, push ni despliegue, no cambié ningún `publicable`, no usé imágenes (ni generadas ni de terceros) y no integré la capa de gobernaciones de 1884.

## 1. Comando exacto para abrir la versión actual

```bash
cd /home/bucci/Proyectos/contarcondatos2/frontend
npm run build && node scripts/serve-dist.mjs 4292
# abrir http://localhost:4292/
```

(`npm run dev` también funciona en http://localhost:5173/. Se usa el puerto 4292 porque el 4173 lo ocupa otro proyecto y el 4291 un servidor de desarrollo ajeno a `dist`.) Enlaces de revisión rápida:

| Qué ver | Enlace |
|---|---|
| Portada | `/` |
| Colonización: acontecimientos con cámara (Mendoza) | `/#h=s04&e=6C%3Amendoza-1561` |
| Revolución: acontecimientos condicionados / corroborados, lectura ampliada | `/#h=s06`, `/#h=s07` |
| Símbolos patrios (bandera, himno, escudo) | `/#h=s09` → «Bandera, himno y escudo» |
| Sitio comprobado (Santa Fe la Vieja) | `/#h=s03` |
| Pausa documental sin destino | `/#h=s09`, `/#h=malvinas-05` |
| Malvinas (10 pasos) y vista regional | `/#h=malvinas-01` … `/#h=malvinas-10` |
| Aviso antes de la guerra | `/#h=malvinas-06` |
| Capa «Hitos culturales» | botón «Hitos culturales» (barra superior) o «Mapa y límites» |
| Censos: provincias vs divisiones internas, guiado/libre | `/#p=corte-1895` |

## 2. Qué quedó realmente integrado

**Estructura (6G):** 7 capítulos, 20 escenas maestras y 10 pasos de Malvinas = 30 escenas + portada. Sin cambios de orden ni de textos.

**Acontecimientos (6C–6F), 106 registros en `public/data/narrative/eventos.json`**, repartidos en las escenas según lo que 6G cita:

| Origen | Integrados | Qué son |
|---|---:|---|
| 5D (fichas existentes) | 10 | Pilar, Cuadrilátero, Ley fundamental, San Nicolás, Constitución, Flores, Ley 28, Ley 1532, Ley 14.408, Ordenanza de 1782: con su ficha 5D (fechas con estado, fuentes con localizador) |
| 6C (orígenes y colonias) | 16 | Sancti Spiritu, Buenos Aires 1536, El Barco, Santiago del Estero, Santa Fe, Mendoza, San Juan, Tucumán/Ibatín, Córdoba, Salta, Lerma, Corrientes, Jujuy, virreinato e intendencias, Mayo 1810… |
| 6D (conflictos y territorio) | 21 + 7 episodios | Invasiones británicas, Mayo, éxodo, Tucumán, San Lorenzo, Salta, Congreso e independencia, Andes, Maipú, Pavón, Guerra del Paraguay, capital, límites con Chile… Los **7 episodios de batalla** (Suipacha, Huaqui, etc.) cuelgan de su acontecimiento padre, **sin ubicar** |
| 6E (Malvinas) | **51** (todos) | Los 10 pasos con su contenido completo; 10 eventos que 6G no había asignado se agregaron al paso cuya fecha los contiene (regla por fecha declarada en cada registro) |
| 6F (símbolos y cultura) | 5 + 3 | Bandera 1812 y 1816, himno y sello de 1813, Ley 14.408 / Tierra del Fuego 1957; los 3 mundiales van en la capa cultural |
| Retenidos | 3 | Ley 947, Ley 14.037, Ley 23.775: se nombran, **sin resumen ni ficha**, rotulados «retenido: 5D lo mantiene como condicionado» |

**No se volcó todo el catálogo**: de 6D hay 48 candidatos y se integran los 21 que 6G cita más sus episodios. **No hay duplicados**: un acontecimiento figura una vez por escena y los de 5D no se repiten con su versión 6D/5H (probado). 6D aportó además 12 «lecturas ampliadas» sobre la independencia (opcionales, provisionales, con estado por párrafo; 4 se asignaron por orden temático a s06/s07 porque sus acontecimientos no están en ninguna escena: decisión de integración declarada en el script).

**Símbolos patrios:** 3 símbolos con línea de tiempo tipográfica (bandera: 1816, 1818, 1944, 1985, 2010; himno; escudo/sello), accesibles desde s07–s09 («Bandera, himno y escudo») y presentes en la cronología como acontecimientos fechados (Rosario 1812, sello e himno 1813, consagración 1816). **Sin una sola imagen**: la interfaz explica que ninguna tiene fidelidad, procedencia y derechos comprobados. Los relatos inciertos (Mariquita Sánchez, Banderas de Macha) se muestran como inciertos.

**Hitos culturales:** capa opcional, **desactivada por defecto** (botón en la barra y interruptor en «Mapa y límites», accesible en móvil). Al activarla aparece una fila aparte en la línea de tiempo con 1978, 1986 y 2022; cada uno abre una ficha breve (1978 con el marco de la dictadura; 1986 y 2022 con su marcador y, para 2022, prórroga y penales). **No altera la escena ni el mapa, no entra en las 30 escenas, no tiene localización ni imágenes.**

## 3. Qué se ve ahora (novedades)

- **Acontecimientos en cada escena:** una fila de botones (año + título; punto dorado si tienen destino de cámara; borde punteado si están «condicionados»). Con más de 7 se muestran 6 y «+N más». Al elegir uno: la cámara vuela a su destino 6I (anillo con su clase: «referencia actual», «sitio comprobado»; las regiones sin anillo), y el texto muestra fecha, título, **síntesis breve (≤ 230 caracteres)**, estado y lugar. «Ver ficha completa» abre en el cajón contexto, consecuencia, reservas, fuentes con título/lectura/licencia y estado de revisión.
- **Un acontecimiento sin destino 6I no mueve la cámara y lo dice** («Acto, norma o documento sin localización puntual: pausa documental» / «Localización pendiente de investigación»). No se improvisa ningún lugar.
- **6A ya no define lugares:** se eliminaron `FRAME_SPECS` y el encuadre por coincidencia de nombres; hay una prueba que impide reintroducir coordenadas o nombres en `frames.ts`. 6I es la única fuente de coordenadas.
- **Cajón** con pestañas Escena · Ficha · Símbolos · Lectura · Período · Fuentes · Hitos culturales (si está activa) · Mapa y límites; el estado de revisión, derechos y las 36 decisiones humanas de 6I están accesibles sin saturar la escena pública.
- **Malvinas:** los 10 pasos tienen sus acontecimientos con reservas de 6E (planos «historia / guerra de 1982 / posguerra», cifras y resoluciones con sus cautelas), acceso destacado, aviso antes de 1982 y **malvinas-10 corregido**: vista regional del Atlántico Sur, sin anillo ni puntos en mar abierto; la nota dice que Georgia del Sur y Sandwich del Sur quedan fuera del encuadre porque no hay geometría confiable de esos archipiélagos en el mapa de referencia. Belgrano, Sheffield, Fitzroy y las alturas finales **no tienen punto ni pecio**; no se dibujan tropas ni trayectorias.
- **Móvil:** el texto ocupa como máximo el 42 % de la altura (antes ≈ 55–60 %): síntesis de 3 líneas, acontecimientos en una sola fila deslizable, lugar y distintivos en el cajón, y con un acontecimiento en foco se oculta el año grande para dejar sitio. Medida en navegador real (ver §7).
- **Provincias** (6H, sin cambios): visibles por defecto como referencia, salvo en la primera escena; línea gruesa; subdivisiones censales finas y grises.

## 4. Georef: decisión

**Se conserva la geometría provincial derivada de la base censal de 2010. Georef NO se integró.** Motivos (de 5G, leídos en `provincias-actuales.md`):
1. La provincia 94 de Georef es **técnicamente inválida** («nested shells», 1.497 partes) y hay que repararla; 5G separó **cinco partes** (Isla Grande, Malvinas, Georgias, Sandwich, Antártida) con una **clasificación propia, política y sin revisar**; mostrarlas o apagarlas es una decisión editorial/jurídica que ni 5G, ni 6G, ni 6I resolvieron. La representación de Malvinas, Georgias, Sandwich y Antártida **no está verificada**, que era la condición para usarlo.
2. La sublicencia IGN → Georef (CC BY 4.0) quedó como riesgo residual sin confirmar; la descarga oficial redirige a una IP por HTTP sin cifrar (habría que versionar una copia).
3. Georef es más generalizado que nuestras líneas (3.440 vértices derivados): sin ganancia visual clara.
La solución actual no usa ninguna fuente nueva, está atribuida (CC BY 2.5 AR) y rotulada como «límites de hoy, referencia». Si se quiere Georef, hay que decidir antes cómo mostrar las cinco partes.

## 5. Funcionalidades pendientes

- **Fichas completas** para los 97 acontecimientos de 6C–6F solo existen como registros de investigación; no hay revisión humana de ninguno.
- **Capa de 1884 y Georef**: fuera de producción, pendientes de aprobación específica.
- **Imágenes** (bandera, escudo, mapas, fotos): ninguna; requieren permiso por archivo.
- **Puntos de guerra** (Belgrano, Sheffield, Fitzroy, alturas): sin localización aprobada.
- **Georgia del Sur / Sandwich del Sur**: sin geometría en la capa de referencia; la vista regional las deja fuera.
- **Exploración libre** en la historia: no existe (el recorrido es guiado); en censos sigue como opción secundaria con diferencia funcional.
- Pruebas en dispositivos reales, Safari/Firefox y lector de pantalla.

## 6. Datos provisionales y decisiones humanas necesarias

Todo es provisional: `eventos.json` (106 registros + 3 de capa cultural), `story.json`, `camara.json`, la referencia provincial y las fichas 5D. «Corroborado» o «documentado con reservas» **no es aprobación**: cada registro lleva revisión editorial, histórica y de derechos **pendientes** y publicación **no aprobada** (la interfaz lo dice y los validadores lo exigen).

Decisiones que necesito de ti o de revisores humanos:
1. **Qué acontecimientos entran al lanzamiento** y con qué profundidad (hoy: todos los de 6G + toda Malvinas).
2. **Retenidos (Ley 947, 14.037, 23.775):** mantener su mención como «retenido» o quitarla hasta su verificación.
3. **Las 36 decisiones de 6I** (fechas de Sancti Spiritu, intervalos incoherentes de s04/s09/s17/s20, Ley 1532, Pacto de Flores, Ley 947, lead de s20, redundancia de malvinas-06…) **siguen abiertas; no se resolvieron por suposición.**
4. **Defectos de catálogo de 6C** (10 fuentes con campos desalineados): la interfaz los declara en cada ficha y no los interpreta; requieren corrección en la investigación.
5. **Georef** y el tratamiento de Malvinas/Georgias/Sandwich/Antártida (§4).
6. **Capa cultural:** si se publica, el marco de 1978 y la fuente institucional de memoria que sugiere 6F; y si va como botón o solo desde el cajón.
7. **Derechos:** licencia del proyecto para sus textos, cesión al concurso, y permisos por obra para cualquier imagen futura.
8. **Revisión indígena y de especialistas** de colonización, independencia y Malvinas (ninguna fuente de autoría indígena fue leída).
9. **Sustitución declarada en un dato:** una reserva de 6C nombra la base cartográfica restringida (ANIDA) solo para advertir que no se use su mapa; el validador de contenido publicable prohíbe ese nombre, así que se conservó el sentido como «fuente cartográfica de licencia restringida» (`REDACT` en `build-events.mjs`, solo en la copia publicada). No se tocó `research/` ni se relajó ningún validador.

## 7. Aspectos visuales que necesitan revisión del autor

- **Densidad del texto en escritorio** cuando hay un acontecimiento en foco (chips + síntesis + ficha corta): el área de texto se desplaza internamente si no cabe; evaluar si conviene aligerar.
- **Rótulos de provincia** en vista general: pueden rozarse en el Noroeste.
- **Móvil:** el mapa ahora tiene más espacio, pero en 320×568 sigue siendo pequeño; evaluar el rediseño de la barra superior.
- **Atmósfera por capítulo** y paleta; textos de portada y etiquetas (míos, voseo).
- **Vista regional de malvinas-10:** honesta pero con mucho mar vacío; evaluar si se prefiere otro encuadre o una nota gráfica.
- **Símbolos sin imágenes:** la tipografía sola puede resultar austera; no se agregó ningún recurso gráfico por falta de derechos.
- **Anillo de enfoque:** tamaño fijo en pantalla; confirmar que no se lea como «área».

## 8. Pruebas y resultados

| Verificación | Resultado |
|---|---|
| `npx tsc --noEmit` (estricto) | OK |
| `npx vitest run` | **270 tests en 11 archivos, todos pasan** (31 nuevos en `tests/fase6j.test.tsx`: paquete de acontecimientos y su validador con 9 pruebas negativas, destinos 6I por acontecimiento y datos sin localización, estados condicionados/no aprobados, fuentes desalineadas, símbolos sin imágenes, capa cultural apagada por defecto y su activación, Malvinas, provincias, red, contrato CSS móvil, axe) |
| `npm run verify` (tipos + tests + build + inspector) | OK · inspector superado (31+ archivos autorizados; nada «validado»; eventos sin coordenadas ni imágenes; capa cultural apagada) |
| `narrative:check` · `events:check` · `provincias:check` · `editorial:check` | los cuatro coinciden con sus fuentes |
| `npm run e2e:fase6j` (Chrome real) | **83/83** contra `dist` (puerto 4292); capturas en `docs/capturas-fase6j/`, medición en `docs/medicion-fase6j.json` |
| Regresión censal 4A (`npm run e2e`) | **35/35** |
| Regresión censal 5A (`npm run e2e:fase5a`) | **46/46** |

No se ocultó ni modificó ningún validador: los nuevos se **agregaron** (`validateNarrativeEvents`, controles del inspector y de integridad) y el test de integridad de datos (que prohíbe material restringido en lo publicado) se mantuvo intacto: de ahí la sustitución declarada del §6.9.

## 9. Archivos

**Nuevos:** `scripts/build-events.mjs` (`npm run events[:check]`), `src/domain/narrativeEvents.ts`, `src/story/EventViews.tsx`, `public/data/narrative/eventos.json`, `tests/fase6j.test.tsx`, `scripts/e2e-fase6j.mjs`, `docs/capturas-fase6j/`, `docs/medicion-fase6j*.json`, este informe.
**Reescritos/modificados:** `src/story/{scenes,frames,Hud,Drawer,Rail,Story,StoryMap}`, `src/styles/story.css`, `src/domain/{types,validateNarrative}.ts`, `src/data/loader.ts`, `scripts/inspect-dist.mjs`, manifiestos (`content/manifest.base.json` y `public/data/manifest.json`, mismas entradas), `tests/{fase6a,fase6h,data-integrity,helpers}`, `package.json` (0.7.0-fase6j; script `e2e:fase6j`; se retira `e2e:fase6h`), `README.md`.
**Eliminados:** `scripts/e2e-fase6h.mjs` (reemplazado), y de `frames.ts` todo el encuadre por nombres de 6A.

## 10. Qué podremos evaluar visualmente y qué falta para publicar

**Evaluable ya:** el recorrido completo de 30 escenas con acontecimientos reales de 6C–6F sobre el mapa; la cámara yendo a lugares con su clase de precisión; fichas con contexto, reservas y fuentes; la historia de la bandera, el himno y el escudo en tipografía; Malvinas con 51 acontecimientos y vista regional; la capa cultural opcional; provincias de referencia y censos con jerarquía clara; el móvil con más mapa.

**Falta para una publicación autorizada:** aprobación humana (editorial, histórica con especialistas, indígena, jurídica y de derechos) de cada escena y acontecimiento; resolución de las 36 decisiones de 6I y de los defectos de 6C; decisión sobre Georef y las gobernaciones de 1884; licencia del proyecto y cesión al concurso; permisos por imagen si se quieren usar; pruebas en dispositivos y navegadores reales; y la decisión editorial del autor sobre profundidad y selección final.
