# E10 — Validación y cierre técnico

28/10/2026. Rama `integracion-7-i2`, HEAD `59657028ace26ece71d3d12538632074c02a6322`. Cambios locales sin commit ni push. El alcance es el atlas completo y la preparación de decisiones; no se aprobó ni publicó contenido.

## Correcciones realizadas

| Archivo o grupo | Corrección |
|---|---|
| `research/ampliacion-concurso/6C-origenes-colonias/fuentes.csv` | Cuatro filas S19–S22 alineadas, preservando carácter interno y valores reconstruidos a partir de sus propios bytes. |
| `frontend/scripts/build-events.mjs` | Transporta la clasificación `internal_report` al normalizar esas fuentes; retirar una ruta relativa no las convierte en bibliografía pública. |
| `frontend/public/data/narrative/eventos.json` | Regeneración de fichas y lista de filas desalineadas. Acontecimientos y relaciones idénticos. |
| `frontend/public/data/estados/tiempos.json` | Regeneración de la huella del insumo de acontecimientos; fechas y reglas idénticas. |
| `frontend/scripts/lib/review-markers.mjs` y `.d.mts` | Distinción acotada de las condiciones NC de obras citadas en el inspector de revisión, con nuevos negativos. No interviene en la compuerta pública. |
| `frontend/scripts/inspect-dist.mjs` | Ocho archivos territoriales existentes incluidos en la lista de revisión y uso del control bibliográfico acotado. |
| `frontend/tests/{estados-tiempos,data-integrity,fase6j,fase7fb,fuentes-e9d}.test.*` | Expectativas actuales, fuente dañada en memoria para conservar el negativo y peticiones deterministas desde disco. |
| `frontend/scripts/review-report.mjs` | Todos los tipos en resumen, explicación actual de fuentes/territorialidad y cobertura completa; navegación, hashes y tablas legibles en móvil. |
| `frontend/scripts/publication-impedimentos.mjs` | Explica conservación y resolución individual de las retenciones sin proponer vaciar el atlas. |
| `frontend/docs/revision/{index.html,unidades.csv,unidades.json}` y `frontend/PUBLICACION-IMPEDIMENTOS.md` | Regenerados mediante las herramientas existentes sobre el contenido final. |
| `research/e10/` | Documento principal, 16 bloques con contenido completo, inventario/hash/dependencias, 20 aportes y 11 revisiones, procedimiento y evidencia. Ningún importador de aprobaciones. |

Los 14 impedimentos editoriales siguen abiertos: seis acontecimientos por trazabilidad de fuentes, cuatro localizaciones por bibliografía e hipótesis y cuatro componentes por derechos/revisión humana. Se corrigieron defectos objetivos sin convertir su desaparición formal en acreditación histórica. [Detalle por archivo y unidad](SEGUIMIENTO-IMPEDIMENTOS.md).

## Pruebas y controles

- Reproducción inicial de los ocho fallos: tres suites, 90 casos, 82 correctos y ocho fallidos.
- Regresión final: **26 suites, 945/945 pruebas correctas**; incluye las siete focales E8/E9 y censos, las siete compartidas de MIGRACIÓN-05 y las doce de motor/territorio/UX/aislamiento. Los ocho fallos conocidos quedan corregidos y se añade un caso negativo del filtro NC.
- Typecheck: correcto.
- Correctos: `events:check`, `geobase:check`, `sync:check` con baseline 3B, `jurisdicciones:check`, `estados:check`, `estados:tiempos:check`, `provincias:check`, `lugares:check`, `editorial:check`, `narrative:check`, `resources:check`, `corrections:check`.
- `npm run build` e `inspect:dist`: correctos, exclusivamente como vista local de revisión.
- Chrome E8-I: **31/31 comprobaciones correctas**, a 1440 y 390 px, con tres compilaciones públicas sintéticas aisladas e inspector. El registro real permaneció idéntico.
- Informe HTML de lectura: comprobado a 1440 y 390 px, también con todas las fichas desplegadas. Evidencia en `evidencia/revision-html.json`; capturas privadas en `/home/bucci/Proyectos/atlas-privado-migracion-06-20261028/evidencia/e10-informe/`.
- `node research/e10/generar-expediente.mjs --check`: vigente, 303 unidades únicas, 16 bloques; todas las dependencias nombradas existen. Enlaces del expediente comprobados.
- Los originales privados E8-S/E9-D examinados y el preview IGN no aparecen por identidad de bytes en `frontend/public/` ni `frontend/dist/`. Las pruebas del piloto y la ruta pública verifican además la separación de la distribución pública.
- `publish:check`: **código 1 esperado**, 303 unidades, registro vacío y declaración pública vacía. No se eludió.

No se ejecutó toda la suite histórica. Los resultados anteriores no certifican pruebas ajenas a las 26 suites seleccionadas.

Logs y resultados: [evidencia/](evidencia/), especialmente `e10-regresiones-finales.log`, `e10-e8i-resultado.json` y `controles/resultados.json`.

## Estado de publicación

- **303 unidades**: 283 sin impedimento técnico propio, 14 con problemas, seis retenidas; **cero aprobaciones**.
- **Seis componentes**: `component:matriz-estatus` y `component:base-geografica` no tienen impedimento técnico propio; censos, límites actuales, jurisdicciones y estados mantienen derechos/revisiones pendientes.
- Las seis retenciones permanecen. No hubo cambios de licencias, derechos, textos de escenas, imágenes, epílogo, geometrías o fechas históricas.
- Solo cambian dos hashes editoriales, los de `event:6C:virreinato-1776` y `event:6D:h04-mayo`, por metadatos bibliográficos. Ambos siguen bloqueados. [Delta](evidencia/hashes-afectados.json).
- Se conservan 54 escenas, 144 acontecimientos, siete hijos, diez censos, 65 hitos de navegación, cuatro fichas E8-I y epílogo. La unidad de intendencias sin asociación explícita de capítulo queda visible en B16; no se creó una nueva colocación.
- La identidad del ZIP CONICET y su licencia específica no se confunden con aprobación del atlas. Macha conserva sus condiciones CC BY-SA 3.0. El encaje con la cesión y las reglas de IA del concurso requiere la decisión veraz del autor y, si corresponde, aclaración de la organización. No se presumieron conclusiones del informe independiente de Argon.

## Preservación y siguiente paso

Se cotejaron contra HEAD sin cambios: `frontend/content/aprobaciones.json`, `package-lock.json`, `scripts/lib/publication.mjs`, `scripts/lib/publicationDependencies.mjs`, `scripts/publish.mjs`, `scripts/inspect-public.mjs`, escenas, símbolos y epílogo. Registro SHA-256 `d2d5317ffe9a410b5633a927996c0c5dd33604d5685f50451a4711876ccec591`.

Los servidores originales siguen activos, sin reinicio: PID 4028 en 5199, repositorio anterior; PID 33343 en 5206, clon nuevo. Los dos repositorios anteriores del atlas continúan limpios; no se trabajó sobre ellos.

El autor revisa [DECISIONES-FINALES-AUTOR.md](DECISIONES-FINALES-AUTOR.md): 19 decisiones agrupadas. Primero concurso/proceso de autoría, derechos/representación y textos/revisiones; luego fuentes y seis retenciones; después símbolos, epílogo, resto del contenido y declaración pública. Las aprobaciones se prepararán y registrarán solo tras decisiones explícitas sobre contenido y hashes vigentes. Después faltarán compilación pública completa, inspector, QA final y autorización separada de despliegue/envío.

**E10 preparado para decisiones humanas. Publicación del atlas completo: BLOQUEADA.**
