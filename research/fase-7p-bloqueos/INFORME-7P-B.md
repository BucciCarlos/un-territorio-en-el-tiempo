# Fase 7P-B — Corrección de bloqueos editoriales

Fecha: 16 de octubre de 2026. **Preparación editorial: ninguna aprobación ni autorización de publicación.**

Se corrigieron las vías por las que una aprobación podía omitir dependencias censales o decisiones globales de 6I. De los 31 defectos documentales identificados por 7P-A, se corrigió uno con evidencia pública suficiente y continúan pendientes 30. Los controles ampliados identifican además dos componentes con problemas antes omitidos: ahora hay **32 unidades con problemas, 282 unidades totales, cero aprobadas y seis excluidas**. Este aumento refleja detección adicional, no incorporación de contenido defectuoso.

La compilación pública real sigue bloqueada. El ledger conserva SHA-256 `d2d5317ffe9a410b5633a927996c0c5dd33604d5685f50451a4711876ccec591`, su lista de aprobaciones vacía y su declaración pública vacía. No se modificaron estados editoriales.

## 1. Aislamiento y evidencia de partida

- Repositorio: `/home/bucci/Proyectos/un-territorio-en-el-tiempo`.
- Remoto comprobado: `git@github.com:BucciCarlos/un-territorio-en-el-tiempo.git`.
- Worktree propio: `/home/bucci/Proyectos/un-territorio-en-el-tiempo-7p-bloqueos`.
- Rama nueva: `fase-7p-bloqueos`, creada desde `67aa23de36b90897b4267529957468fd1c0d54bd`, commit de `fase-7p-auditoria`.
- El worktree original estaba en `fase-7b2-integracion`, con trabajo concurrente sin confirmar. Se lo inspeccionó mediante Git; no se cambió su rama ni se escribieron sus archivos. Tampoco se reutilizaron los worktrees de investigación.
- Se leyeron íntegramente [7P-A](../fase-7p-auditoria/INFORME-7P-A.md), [6P](../../frontend/FRONTEND-FASE6P.md), [6I](../ampliacion-concurso/6I-georreferenciacion/INFORME-6I.md), su contrato de consumo y el código efectivo de inventario, evaluación, composición, escaneo e inspección pública.

La instantánea de 7P-A se conserva sin reescritura. No se recuperaron descargas excluidas ni archivos antiguos de derechos restringidos. No hubo push, merge, rebase ni despliegue.

## 2. Causas y correcciones estructurales

| Causa comprobada | Corrección aplicada | Protección y alcance |
|---|---|---|
| `component:censos` solo inventariaba nombres y hashes. El detector excluía todos los `componentFiles` del análisis textual. Un hash acreditaba identidad, pero no resolvía las fuentes incluidas. | Nuevo `publicationDependencies.mjs`, invocado al construir el inventario y al escanear componentes. | Resuelve `sourceIds`, `layerIds`, `periodIds`, `geometry.href` y URL locales de fichas; valida catálogos, JSON, identificadores, títulos, URL, licencias y marcadores de revisión. Examina también propiedades de Features. |
| Una dependencia local existente podía pertenecer a otro componente o recurso sin requerir su aprobación. | La dependencia se vincula a su unidad propietaria mediante `deps`; si no tiene propietaria o archivo, queda como problema. | `evaluate` exige la aprobación independiente de la propietaria, con hash vigente, alcances y sin exclusión. Referencias del mismo componente quedan cubiertas por su aprobación integral. No se crean unidades por cada ficha. |
| Los seis registros `escena=global` no llegaban a ninguna escena aprobable. | Sus seis reconocimientos se incorporan a cada escena existente y sus registros completos al contenido que determina el hash. | Falta de reconocimiento, ausencia o duplicación de alguna de las seis decisiones bloquea la escena. Cambiar el texto de una decisión invalida el hash anterior. |
| `compose` confiaba en la evaluación recibida. | Recalcula inventario y evaluación, exige resultado vigente y coincidencia con los argumentos. | Un `ok=true` aislado, una evaluación vieja o un inventario alterado no permite componer. |
| El escáner no verificaba componentes copiados, ni incluía GeoJSON en su lectura. | Verifica todos los componentes presentes: propietaria aprobada, archivo esperado, hash exacto, dependencias y marcadores; incorpora JSON/GeoJSON. | El inspector conserva además su comparación completa contra los archivos esperados. Los tokens narrativos se buscan en archivos generados; los componentes se comprueban por estructura y hash, evitando buscar títulos en millones de vértices. |
| En lugares, reemplazar R2 podía ocultar otras fichas incompletas sin enlace público. | Se informa también cada fuente utilizada sin documento público o ficha bibliográfica enlazada. | Las cuatro unidades siguen bloqueadas. Añadir una URL sintácticamente válida no acredita respaldo de la hipótesis ni lectura del documento: continúa la revisión humana. |

Los nombres de archivos originales en `census/integrity.json` y `SYNC.json` son procedencia, no rutas que el navegador deba descargar. No se exige reintroducir esos originales en Git. Las referencias efectivas de los metadatos publicados sí se resuelven.

Las licencias estructuradas deben tener nombre y estado `verified`. Las restricciones NC/ND se rechazan para datos derivados y sus fuentes cartográficas. Una obra meramente citada no se trata como si su texto, mapa o figura se redistribuyera: el control no declara prohibida la cita de hechos de una obra NC. Tampoco autoriza copiarla. Otras condiciones, atribuciones, compatibilidades de agregación y exigencias del concurso requieren revisión de derechos sobre el uso concreto.

No se alteraron las reglas previas de 6P, sus alcances, exclusiones ni requisitos mínimos. Se amplió su cobertura; no se aplicó una excepción al contenido real para que pasara.

## 3. Las seis decisiones globales de 6I

**No necesitan seis unidades nuevas.** Son condiciones transversales de revisión, no seis recursos publicables independientes. La propietaria del reconocimiento es cada `scene:<id>` seleccionada, con los alcances editoriales, históricos, de derechos y publicación ya exigidos por 6P. Los componentes, puntos, acontecimientos y recursos conservan sus propias aprobaciones independientes. Como una compilación válida requiere al menos una escena, ninguna compilación puede omitir estos reconocimientos globales.

Reconocer una decisión pendiente es el mecanismo existente de 6P; **no equivale a declarar resuelto su hallazgo**. Las seis continúan en estado pendiente. Cuando una decisión requiere reparar una fuente o acreditar una licencia, el reconocimiento no elimina el problema de contenido ni sustituye esa evidencia.

| Decisión | Recurso o comportamiento gobernado | Evidencia necesaria / unidad existente adicional | Verificación al publicar |
|---|---|---|---|
| `REV-csv6c` | Diez fichas 6C desalineadas y acontecimientos que las utilizan | Recuperar campos y edición originales; cotejar afirmaciones. Cada `event:*` conserva su revisión histórica y de derechos. | Reconocimiento global en escena; los acontecimientos afectados son rechazados por `sourceProblems` mientras subsista `malformed`. Si se omiten, no viajan. |
| `REV-licencias` | Derechos por componente de puntos Georef/GeoNames/OSM y agregación | Atribuciones y enlaces por proveedor; análisis de ODbL/CC BY y del uso/cesión del concurso. Aprobaciones de `point:*` y `component:*` por sus derechos concretos. | Reconocimiento global y hash de escena; alcances y hashes independientes de puntos/componentes; licencias estructuradas y dependencias censales controladas. El software no certifica compatibilidad jurídica integral. |
| `REV-gates` | Distinción entre PASS técnico y aprobación, adaptación de 6I | Revisión de precisión, clase, reservas, fuente y uso del punto. No basta transportar dos números al mapa. | Reconocimiento global; ledger individual obligatorio; rechazo de unidades excluidas, problemas y dependencias no aprobadas; segunda evaluación al componer e inspección posterior. |
| `REV-cartografia` | Revisión jurídica/cartográfica del producto concreto y capas territoriales | Revisión humana del producto integrado, leyendas, atribuciones, soberanía y escala. Cada escena, punto y componente involucrado tiene su aprobación. | Reconocimiento global y versión exacta de escena, más alcances geográficos/de derechos de componentes y puntos. No se declara realizada esa revisión. |
| `REV-fuentes6d` | Fuentes heredadas de 6D, lectura y localizadores | Documentos originales y pasajes verificables; cada acontecimiento o párrafo responde por sus propias fuentes. | Reconocimiento global; fichas faltantes/rutas internas bloquean unidades. La corrección del Pilar no resuelve las restantes fuentes heredadas. |
| `REV-sinfuentecoordenada` | Diferencia entre pausa documental y localización geográfica pendiente | Revisión del propósito de cada escena, necesidad geográfica, cámara y reservas. No exige inventar marcadores para escenas normativas o diplomáticas. | Reconocimiento global y hash del contenido de escena; los puntos requieren aprobación separada. No se añade una coordenada ni se convierte la falta de punto en aprobación. |

No se duplican los 282 recursos. El reconocimiento puede prepararse en una sesión de revisión agrupada, conservando una decisión explícita para cada unidad y versión. Ni las pruebas ni la regeneración del informe completan esos campos humanos.

## 4. Los 31 defectos originales

La tabla individual de las **31 unidades**, con causa, resultado y acción humana, está en [DEFECTOS-31.md](DEFECTOS-31.md). La evidencia mecanizable incluye mensajes anteriores/actuales y hashes en [estado-editorial.json](evidencias/estado-editorial.json).

| Grupo de 7P-A | Unidades | Causa principal | Corregidas aquí | Pendientes / clasificación adicional |
|---|---:|---|---:|---|
| Diez fichas 6C desalineadas, usadas por acontecimientos | 17 | Procedencia incompleta | 0 | 17; recuperar originales y revisión humana. Opcionales excluibles de la entrega. |
| `6S:S47`, ficha heredada sin documento verificable | 4 | Procedencia incompleta y fuente no verificable | 0 | 4; incluye Pacto de Flores, dos organizaciones, Constitución de Buenos Aires y reforma/reincorporación. No se sustituyen todas por un documento de 1859: son afirmaciones distintas y hay referencias también en `history`. |
| Tres fichas 6D ausentes, en lecturas ampliadas | 5 | Procedencia incompleta | 0 | 5; mujeres y población afrodescendiente. No se reconstruyen títulos/autorías por intuición. Opcionales. |
| `paragraph:ind-12:ind-12-1` | 1 | Localizador interno aunque ya había fuente pública | 1 | Sin defecto técnico detectado después del cotejo; aprobación editorial, histórica, derechos y publicación aún pendientes. |
| Cuatro lugares de Barco/Santiago | 4 | Fuente no verificable, bibliografía y derechos pendientes | 0 | 4; R2 no es fuente pública suficiente. Las demás fichas sin enlace también se detectan. Opcionales. |
| **Total original** | **31** | | **1** | **30 defectos originales pendientes** |

### Corrección demostrable: Pilar

Se cotejaron el artículo 1, pp.1–2, y el artículo 6, p.3 del [PDF público del Ministerio de Educación del GCBA](https://biblioteca-digital.bue.edu.ar/descargar/7d33e1-pacto-del-pilar-1820.pdf). El primero sitúa la reunión propuesta de representantes; el segundo remite al congreso las dudas sobre deslindes. Permiten reemplazar el localizador de la copia interna para el párrafo existente.

Consulta HTTP del 16-10-2026: **105.954 bytes**, SHA-256 `70585d8563881b9b7ab229ad0e9cf0d6a2931d85453b1320cda803a4a7f85f79`. El PDF se consultó temporalmente, no se incorpora a Git ni se reproduce una figura o escaneo. Este cotejo no atribuye una licencia abierta al archivo moderno.

Se cambió solo el localizador del párrafo en el insumo de 6D y se regeneró `narrative/eventos.json`: cambian ese localizador y el hash del insumo 6D. Se comprobó por comparación estructural con `67aa23d` que texto, fechas, valores, estados, acontecimientos y cronología permanecen iguales. Los otros localizadores del paquete de investigación no se sustituyeron en bloque; requieren el cotejo de su afirmación correspondiente. El hash histórico de una investigación anterior no se presenta como una certificación de esta revisión documental nueva.

### Hallazgos ahora cubiertos, fuera de los 31

| Unidad | Bloqueo detectado al retirar la excepción | Acción necesaria |
|---|---|---|
| `component:censos` — obligatorio | Dos informes internos como fuentes; licencias pendientes en metadatos de períodos y capas; marcadores `pending`; referencia interna dentro de SYNC. | Preparar metadatos públicos con fuentes concretas para cada afirmación, licencia del texto propio y procedencia pública. Decidir si las plantillas opcionales sin contenido deben quedar fuera del paquete, sin modificar valores censales ni geometrías. No sustituir ambos informes por CONICET como aval universal de todas las épocas. Revisar y aprobar la versión final del componente. |
| `component:base-geografica` — opcional | Una nota de procedencia/licencia contiene una ruta interna de investigación. | Preparar una nota pública verificable y regenerar por su generador en otra tarea documental, o excluir el componente de la entrega pública. La detección de la ruta no impugna por sí misma la declaración de dominio público de Natural Earth. |

Los mensajes exactos de cada archivo están en la evidencia JSON. Son **32 unidades con problemas actuales = 30 originales pendientes + 2 componentes antes omitidos**. Ningún cambio de licencia, texto histórico o eliminación de metadatos reales se hizo para reducir artificialmente el número.

## 5. Pruebas y reproducibilidad

Entorno local: Node `v18.19.1`, npm `9.2.0`; dependencias instaladas con `npm ci` en este worktree. No se comparte la instalación mutable de Sonnet. No se modificaron `package.json` ni el lockfile.

| Verificación | Resultado |
|---|---|
| `npm run typecheck` | PASS, TypeScript estricto |
| `npm test` | PASS: **568/568 pruebas en 21 archivos**, incluidas **30 específicas de 7P-B**; desglose en `evidencias/PRUEBAS.md` |
| Pruebas específicas `tests/fase7pb.test.ts` | Referencias válidas/ausentes, rutas inválidas, IDs repetidos, JSON inválido, licencia faltante/NC/ND, citas sin reproducción, propietaria ausente, aprobación independiente/vencida/exclusión, referencias en propiedades GeoJSON, seis decisiones globales, hash y Pilar |
| Compilación pública sintética real | Vite + inspector públicos en copia temporal; PASS. Alterar fuentes en `dist-public` provoca rechazo; restaurar las fuentes internas reales, incluso recalculando aprobaciones ficticias, bloquea `check`. Copia eliminada al finalizar. |
| `npm run build` y `npm run inspect:dist` | PASS, compilación de **revisión local**, no pública |
| `events:check`, `narrative:check`, `corrections:check`, `editorial:check`, `resources:check`, `provincias:check`, `lugares:check`, `geobase:check` | PASS; archivos generados coherentes con sus insumos |
| `publish:check` y `publish build`, ledger real | Código 1 esperado; bloqueo, sin bundle público ni staging vigente |
| `node research/fase-7p-bloqueos/scripts/verificar.mjs` | PASS; 282/0/6, 31 originales, 1 corregido, 30 pendientes, 32 con problemas actuales; hash del ledger y las 12 copias verbatim de SYNC comprobados, incluidos diez GeoJSON censales |
| `git diff --check`, comparación estructural del cambio narrativo y revisión de rutas modificadas | PASS |

Los positivos antiguos se adaptaron a **metadatos sintéticos explícitos en memoria** mediante `tests/publicationFixture.ts`. Los positivos ya no pretenden que el paquete real defectuoso sea publicable. El fixture no cambia los GeoJSON censales y nunca escribe el ledger real; los negativos de 7P-B cargan el material real por separado. Las pruebas mantienen las exclusiones y el rechazo de fuentes de 6C/6D.

No se modificaron ni ejecutaron las pruebas visuales E2E de Sonnet. Los harness E2E antiguos que intenten construir un positivo con metadatos reales y aprobaciones ficticias necesitarán usar una copia temporal con metadatos ficticios completos; con las referencias internas reales el resultado correcto ahora es el bloqueo. La prueba nueva de compilación pública recorre Vite e inspector reales sin depender de aquellos harness. No se afirma una nueva revisión visual humana, una ejecución en dispositivos físicos ni una auditoría jurídica automática.

Reproducir desde la raíz del worktree:

```sh
node research/fase-7p-bloqueos/scripts/verificar.mjs
cd frontend
npm ci --no-audit --no-fund
npm run typecheck
npm test
npm run events:check
npm run review:report
npm run publish:check
```

El último comando debe terminar con código 1 mientras falten aprobaciones. Para regenerar únicamente los anexos diagnósticos de esta fase: `node research/fase-7p-bloqueos/scripts/verificar.mjs --write`. El script fija cantidades de esta base como comprobación de la fotografía 7P-B; no es una nueva regla que limite el número futuro de unidades.

## 6. Archivos y diferencias respecto de 7P-A

- `frontend/scripts/lib/publicationDependencies.mjs`: análisis de dependencias de componentes.
- `frontend/scripts/lib/publication.mjs`: integración de controles, reconocimientos globales, nueva comprobación de composición y escaneo ampliado.
- `frontend/tests/fase7pb.test.ts`: pruebas específicas, incluida compilación pública real aislada.
- `frontend/tests/publicationFixture.ts`: metadatos ficticios solo para pruebas positivas.
- `frontend/tests/publicacion.test.tsx`, `fase6qc.test.tsx`, `fase7a.test.tsx`, `fase7b1.test.tsx`: adaptación de positivos a ese fixture y del reconocimiento global; se preservan las pruebas de comportamiento existentes.
- `research/ampliacion-concurso/6D-conflictos-territorio/eventos.candidatos.json` y `frontend/public/data/narrative/eventos.json`: corrección documental del localizador del Pilar y regeneración.
- `frontend/docs/revision/{index.html,unidades.csv,unidades.json}`: informe de revisión regenerado con problemas, reconocimientos y hashes actuales, sin decisiones del autor.
- Este informe, `DEFECTOS-31.md`, `scripts/verificar.mjs` y evidencias de diagnóstico/pruebas.

Se conservan las 282 unidades y las seis exclusiones. Cambian los hashes de las escenas porque incorporan las decisiones globales, y el del párrafo del Pilar por su localizador. Una aprobación anterior de esas versiones no podría reutilizarse. Hoy no hay ninguna en el ledger. Las geometrías CEUR, valores censales y todos los componentes visuales permanecen intactos.

## 7. Acciones humanas y orden de cierre

1. **Paquete censal obligatorio:** preparar los metadatos públicos y resolver los defectos detectados; revisar procedencia, significado estadístico, atribuciones y licencia de textos propios antes de decidir su aprobación. Es el bloqueo documental prioritario: omitir todos los acontecimientos opcionales no lo soluciona.
2. **Revisión transversal 6I y selección de escenas:** revisar juntas las seis decisiones, geografía, precisión y alcance de la representación. Registrar después aprobaciones individuales con cada hash actual y reconocimientos explícitos. No confundir esta sesión con la aprobación automática de puntos, acontecimientos o componentes.
3. **Fuentes elegidas para la entrega:** recuperar originales 6C, `6S:S47` y las tres fichas 6D solo para unidades que se decida incluir; confrontar cada afirmación. Las demás pueden quedar fuera sin alterar ni borrar su investigación. Revisar también el párrafo del Pilar ya corregido antes de aprobarlo.
4. **Barco/Santiago y base física:** completar fuentes por hipótesis, pasajes y derechos; revisar la nota pública de procedencia de la base. Un agente documental puede preparar evidencia, pero no emitir la aprobación humana.
5. **Cierre de publicación:** declaración pública del autor, aprobación del producto concreto y de cada recurso incluido, ejecución de los controles y revisión del concurso según 7P-A. No se fabricó una declaración de intervención humana, aceptación de derechos ni aprobación cartográfica.

## 8. Integración sin interferir con 7B-2

Este trabajo termina en un commit local de `fase-7p-bloqueos`. No se integra durante el trabajo concurrente de Sonnet.

Cuando 7B-2 esté cerrado y se autorice integrar, hacerlo desde un worktree propio sobre la rama destino, revisando el commit de 7P-B. **No copiar directorios completos ni reemplazar `publication.mjs` por una versión anterior**: hay cambios concurrentes en el sistema de publicación y en pruebas de integración. Resolver por función, preservando las unidades y restricciones nuevas de 7B-2 junto con estos controles.

Orden recomendado:

1. Incorporar el helper de dependencias y sus llamadas en inventario/escáner; conservar la nueva evaluación al componer.
2. Incorporar decisiones globales y sus hashes en todas las escenas existentes y futuras. Preservar los controles propios de los recursos nuevos.
3. Conservar el control de fuentes incompletas de lugares sin sustituir ni aprobar en bloque las fuentes de R2.
4. Integrar el localizador del Pilar en el insumo de investigación, regenerar eventos con el generador combinado y comprobar que el resto del contenido no varíe.
5. Incorporar los fixtures y pruebas con las unidades nuevas; regenerar `docs/revision` desde la rama integrada. Recontar el inventario; las cantidades de esta auditoría corresponden a `67aa23d`, no se imponen a la integración posterior.
6. Ejecutar tipos, regresiones, coherencia de generadores, compilación pública sintética aislada y comprobaciones reales de bloqueo. Revisar manualmente los conflictos; no tocar el ledger para resolverlos.

**7P-B no habilita publicación ni despliegue.** Su resultado es una compuerta más completa y evidencia preparada para decisiones humanas posteriores.
