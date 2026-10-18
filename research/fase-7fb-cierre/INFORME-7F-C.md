# Fase 7F-C — integración y cierre técnico preliminar

Estado: **WIP detenido por solicitud del autor; cierre técnico todavía incompleto**. Ver [CONTINUIDAD-WIP.md](CONTINUIDAD-WIP.md). Consolidación local para revisión visual humana. **No aprobada para publicar ni cerrada editorialmente.** No se inicia otra fase.

## 1. Base y estrategia de integración

Worktree: `/home/bucci/Proyectos/un-territorio-en-el-tiempo-7fb-cierre`, rama `fase-7fb-cierre`.
Base obligatoria: `4dc915c4d1854394fef2c7b472740dc3c75f37b4`.
Los commits B1 `8a448c0531ef6ac1a8502e9bf3c03b112d3a7fb3` y B2 `38ebec0b89a7f450d31290a7421acc62d295062d` son hermanos directos del WIP, con archivos disjuntos. Se incorporaron mediante cherry-pick, sin conflictos, como `19baea0e3e781aefc239d38992175c763b60d103` y `334f25c3af877cfa6a6737af93bb4553d02bc816`. Los commits originales y sus worktrees no se modificaron.

Se inspeccionaron todas las ramas/worktrees; estaban limpios. Se leyeron B1, B2 y sus seis anexos, contratos de citas y las protecciones 6P/7P-B. El grafo Graphify 0.9.69 existente (`4dc915c`, 1656 nodos, 3803 aristas) se consultó sin regenerarlo y con su bloqueo local de red. Es anterior a B1: los vínculos se confirmaron en `catalog.mjs`, `Bibliography.tsx`, `SourceList.tsx`, `EventViews.tsx` y `publication.mjs`. La consulta general Citation también encuentra el helper E2E: no demuestra por sí sola el flujo React; sus resultados están truncados por presupuesto.

## 2. Correcciones documentales A aplicadas

Se aplican **6 de 8 casos A**, correspondientes a **4 referencias**. I02/M12 e I03/M13 son dos pares identidad/manifestación sobre una misma ficha. No son seis obras nuevas. La evidencia de B2 y sus archivos permanecen intactos. Los metadatos no certifican cada afirmación histórica ni autorizan reproducción.

| Casos | Valor anterior | Valor nuevo y evidencia | Archivo / regresión |
|---|---|---|---|
| I02, M12 | Ficha `6D:mujeres-independencia` ausente, código nulo | *Las mujeres en la Independencia*, 2021-07-09, Argentina.gob.ar. Sin firma personal comprobada; autor vacío. Licencia individual pendiente. B2 E03 y ficha 5F. Código nuevo HIS-118. | CSV 6D; pruebas 7F-B I02/I03 y bloqueos |
| I03, M13 | Ficha `6D:ternavasio-mujeres` ausente, código nulo | *Las princesas de la Independencia*, Marcela Ternavasio, 2019-07-09. B2 E02 y ficha 5F. Declaración general de licencia acotada al texto y revisión pendiente. Código nuevo HIS-119. | CSV 6D; pruebas 7F-B I02/I03 |
| M04 | S11 desalineada y título “Instituciones de gobierno y sociedad en el Río de la Plata colonial” | *Fondos Documentales del Departamento Documentos Escritos. Período Colonial*, AGN, 2011, 1a edición, volumen 1. Coordinación e ISBN en CSV. Permiso parcial con atribución, sin licencia CC ni permiso global sobre imágenes/fondos. B2 E08, créditos PDF5. | CSV 6C S11; prueba M04/M06 |
| M06 | S17 desalineada, título “Historia de Jujuy y fundaciones previas a San Salvador”, autor/edición sin identificar | *Cancionero Popular de Jujuy*, Juan Alfonso Carrizo. Obra 1934; edición digital BVMC 2003 separada. Fragmento y ficha enlazados sin sustituir la URL anterior. Derechos digitales pendientes. B2 E10/E11. | CSV 6C S17; prueba M04/M06 |

Fuentes primarias contrastadas: [Argentina.gob.ar](https://www.argentina.gob.ar/noticias/las-mujeres-en-la-independencia), [CONICET](https://www.conicet.gov.ar/las-princesas-de-la-independencia-2/), [TEFROS](https://www2.hum.unrc.edu.ar/ojs/index.php/tefros/article/view/288), [AGN](https://www.argentina.gob.ar/sites/default/files/librocolonia_1.pdf) y [BVMC](https://www.cervantesvirtual.com/obra/cancionero-popular-de-jujuy--0/). Los textos extraídos y PDFs temporales de B2 permitieron contrastar créditos: AGN SHA-256 `de8a9e6101046bf97ff433fd330b0904d1441cff527f439fc03bca89d0f99697`; Michieli `82e8ec048cc6433ae8d6acca052df0d6357f07c1906de11d69d7ed55260d1f60`. No se agregan PDFs, HTML ni imágenes al repositorio. La reapertura web puede usar caché: no equivale a una nueva certificación de licencia o disponibilidad de descarga.

Los CSV originales siguen siendo los insumos editables. Se añaden columnas opcionales explícitas (6D: autor/fecha; 6C: fecha/edición/ficha/descarga) y el adaptador existente las transporta sin inferencias; no se crea un segundo catálogo editable. Los 20 registros 6C no seleccionados y los 84 registros 6D anteriores conservan cada celda original; solo se anexan columnas vacías. Los otros ocho registros CSV 6C desalineados continúan desalineados. El CSV 6D conserva CRLF; para inspección de whitespace se usa `git -c core.whitespace=cr-at-eol diff --check`.

Se regeneró únicamente `frontend/public/data/narrative/eventos.json` con su generador. Cambian `fuentes` y `sourceCatalogsMalformed`; son idénticos los acontecimientos, textos, fechas, referencias por afirmación, lecturas, escenas, símbolos, hitos y sus estados. `inputsSha256` del generador cubre sus insumos JSON previos y no los CSV; por eso no cambia: la procedencia de estos CSV se registra además en las evidencias de esta fase.

## 3. Casos A no aplicados

**I01, Morales:** la identidad del ensayo y su procedencia están documentadas en B2; su aplicación al catálogo se aplaza. M11 sigue en B: `paragraph:ind-09:ind-09-2` no está íntegramente respaldado por ese ensayo. El contrato existente bloquea ese uso por ficha ausente; restaurarla globalmente eliminaría el problema estructural también de ese párrafo. No se cambia el validador, no se inventa un respaldo y no se altera el texto para forzar la solución. I01 conserva su clasificación documental A, con aplicación técnica pendiente. Morales y sus tres usos continúan bloqueados; también se aplazan los dos usos con respaldo parcial suficiente hasta poder resolver la dependencia compartida de forma explícita.

**M02, Michieli:** identidad, título, autor y manifestación están cotejados. La propuesta inicial incorporó esos metadatos con la licencia declarada CC BY-NC-SA 4.0, pero la batería completa rechazó esa cadena en el catálogo narrativo por la regla de ausencia de material restringido. El inspector de revisión contiene la misma restricción. El tratamiento de referencias NC ya tiene una excepción expresa para el catálogo editorial 5D, pero no para 6C. No se amplía esa excepción ni se disfraza el nombre de la licencia: se retira íntegramente la aplicación de M02, se conserva S06 desalineada y se documenta la incompatibilidad para una decisión editorial posterior. La evidencia A continúa disponible en B2, sin degradar su clasificación.

## 4. Los 14 casos B/C/D

| Caso | Clase | Estado preservado / siguiente evidencia necesaria |
|---|---|---|
| I05 Castiglione | B | Candidato bibliográfico identificado, falta pasaje original para Barco III. |
| I06 Doucet | B | Contribución identificada, falta correspondencia con acto/pasaje de Santiago. |
| I07 Igareta | B | Artículo y capítulo distintos; R2 no decide la obra usada. |
| M01 S04 | B | Manual identificado; subsisten discrepancias de fechas/usos y CSV desalineado. |
| M03 S10 | B | Edición/licencia y correspondencia normativa pendientes. |
| M05 S14 | B | Página institucional sin resolver fecha, licencia y autoridad documental original. |
| M11 Morales | B | Correspondencia parcial; respaldo adicional necesario para ind-09-2. |
| I08 Levillier/Fortuny | C | Selección humana de obras/hipótesis; no se inventa coautoría. |
| M07 S19 | C | Informe interno 5F; requiere fuente histórica pública adecuada. |
| M08 S20 | C | Informe interno 5H; requiere resolver el respaldo de cada afirmación. |
| M09 S21 | C | Informe interno 6B; no se convierte en fuente pública. |
| M10 S22 | C | Informe interno 5G; no acredita por sí solo la fundación del Virreinato. |
| M14 6S:S47 | C | Cuatro usos distintos; no sustituirlos indiscriminadamente por un PDF de 1859. |
| I04 autores-margen-dulce | D | Agrupación nominal sin obras/pasajes verificables. |

Los siete B, seis C y un D conservan sus aliases, códigos previos, referencias y problemas de origen. No se eliminan unidades para pasar las pruebas. El detalle individual de los 22 casos, antes/después, evidencia, archivos y dependencias está en [correcciones-y-dependencias.json](evidencias/correcciones-y-dependencias.json).

## 5. Integridad del catálogo y dependencias

| Medida | B1+B2 | 7F-C |
|---|---:|---:|
| Identidades | 201 | 201 |
| Códigos | 193 | 195 |
| Identidades sin código | 8 | 6 |
| Aliases/manifestaciones | 256 | 256 |
| Manifestaciones ausentes/desalineadas | 14 | 10 |
| Entradas con advertencias estructurales | 27 | 23 |
| Manifestaciones sin autor declarado | 160 | 157 |
| Manifestaciones sin fecha declarada | 251 | 247 |
| Unidades editoriales | 295 | 295 |
| Unidades con problemas detectados | 32 | 30 |
| Aprobaciones reales | 0 | 0 |

246 manifestaciones tienen título/ficha estructuralmente presentes; **eso no significa 246 citas documentalmente completas ni derechos aprobados**. La ausencia de autor/fecha se muestra sin inferirlos. [integridad-documental.json](evidencias/integridad-documental.json) enumera todas las fichas y carencias.

Cambian exactamente los hashes de cuatro unidades: Jujuy 1593, intendencias 1782–1784 y los párrafos ind-08-1/ind-08-2. Los dos acontecimientos siguen bloqueados por S04 o S10; Mendoza y San Juan conservan también el defecto S06. Los dos párrafos dejan de tener ficha ausente pero necesitan sus cuatro alcances humanos y reconocer su estado condicionado. Se preservan ids técnicos incluso en los dos registros cuyo prefijo histórico es `unresolved:`; cambiarlo rompería enlaces guardados. Ningún código existente se renumera.

## 6. Pruebas ejecutadas

Entorno: Node v18.19.1, npm 9.2.0, Chrome 155.0.8059.84, Vitest 2.1.9; dependencias propias instaladas mediante `npm ci --no-audit --no-fund`. No cambia ningún archivo de dependencias.

| Control | Resultado |
|---|---|
| Focalizadas 7F-B iniciales | 35/35; antes de detectar la incompatibilidad global M02 |
| Primera batería completa | 665/666, 276,14 s; único fallo: declaración NC de M02 en control de integridad |
| Segunda batería completa, después de aplazar M02 | 666/666, 24 archivos, 273,34 s |
| Tercera batería completa, con corrección de contexto de navegación | **668/668, 24 archivos, 274,35 s** |
| TypeScript | PASS |
| Comprobador bibliográfico | PASS, cero errores de integridad; carencias documentales conservadas |
| `events:check` | PASS, salida derivada reproducible |
| `editorial:check`, `narrative:check`, `corrections:check`, `resources:check` | PASS |
| `lugares:check`, `provincias:check`, `geobase:check`, `integracion:check` | PASS |
| Build local e inspector de `dist` | PASS, 41 archivos y 4770 unidades censales verificadas |
| `publish:check` real | BLOQUEADO, salida 1 esperada, cero aprobaciones |
| `sync:check` | FAIL heredado: marcador restringido en sources.json de origen y diez categorías censales inesperadas. Mismos mensajes al ejecutar el control de solo lectura en el WIP 4dc915c. No se regenera ni se modifica su validador. |

La segunda batería completa se justifica por el fallo real y la retirada de M02; la tercera, por la corrección mínima del contexto cruzado reproducido en dos pruebas nuevas. No hubo reintentos para ocultar intermitencias. Se pasa de 661 pruebas WIP a 663 B1, 666 con las tres regresiones documentales y 668 al incorporar las dos regresiones de contexto de navegación. Una tercera batería completa verifica ese último cambio de código antes de la entrega. Las pruebas de publicación mantienen positivos sintéticos aislados y negativos sobre datos reales.

| Suite final | Aprobadas |
|---|---:|
| `scripts/e2e-fase7fb.mjs` | 60/60 |
| `scripts/e2e-campeones.mjs` | 35/35 |
| `scripts/e2e-fase7a.mjs` | 46/46 |
| `scripts/e2e-fase7b1.mjs` | 59/59 |
| `scripts/e2e-fase7b2.mjs` | 65/65 |
| `scripts/e2e-cronologia.mjs` | 41/41 |
| `scripts/e2e-fase6qd.mjs` | 141/141 |
| `scripts/e2e-fase6qc.mjs` | 54/54 |
| `scripts/e2e-fase6q.mjs` | 52/52 |
| `scripts/e2e-publicacion.mjs` | 30/30 |

583/583 verificaciones sobre el último bundle. Hubo dos series completas; ambas pasaron. La segunda se justificó por el cambio mínimo del manejador de URL. No se ejecutan más baterías por solicitud del autor.

## 7. Rendimiento

La comparación previa a la última corrección de navegación pasó 18 muestras (tres escenarios, tres rondas por versión, orden alternado). Evidencia: [rendimiento-previo-correccion-navegacion.json](evidencias/rendimiento-previo-correccion-navegacion.json). **No se repitió sobre el último cambio**, a pedido del autor; no se presenta como una medición definitiva del checkpoint. Se conservan los umbrales originales y no se afirma una mejora general. Referencia: B1+B2, commit 334f25c. Servidores temporales cerrados.

## 8. Accesibilidad y contrato visual

Se conserva el contrato visual de B1, con una corrección adicional del contexto de navegación. En PC, hover textual sin control adicional y clic directo del código hacia la referencia exacta. En móvil, primer toque contextual y acción “Ver fuente completa”. B1 incluye cierre accesible, historial y restauración del foco, scroll y resaltado, Tab/Enter/Escape y semántica del tooltip. No se han añadido controles ni alterado la cronología o el mapa.

Al revisar las capturas de consultas consecutivas por fragmento se encontró un defecto heredado de B1: `origin` conservaba el localizador de una cita anterior aunque `hashchange` o `popstate` seleccionaran otra obra. Se reprodujo antes de modificar código mediante dos pruebas negativas (ambas fallan mostrando “artículo 1.º” de una ley bajo otra referencia). La corrección limpia únicamente `origin` al procesar navegación por URL. `open()` continúa conservando el localizador correcto de la cita que se activa normalmente; no se modifican sus datos ni los usos por unidad.

Se agregaron dos regresiones unitarias (`hashchange` y `popstate`) y la consulta en navegador exige ausencia de contexto ajeno al pasar entre fichas. No cambia el gesto de escritorio/móvil, el regreso, las fuentes históricas ni el contrato de aprobación. El cambio está acotado al manejador de URL en `Bibliography.tsx`.

La consulta puntual previa pasó 28/28 en escritorio, 390×844 y 320×640, pero precede a la última corrección de navegación. El script `verificar-fichas.mjs` se amplió para rechazar contexto ajeno y **queda pendiente de ejecución en su versión actual**. Los E2E bibliográficos finales sí pasaron 60/60 y la batería unitaria final incluye las dos regresiones nuevas. La revisión visual humana permanece pendiente.

La inspección automatizada y axe no sustituyen una revisión humana con teclado, lector de pantalla y dispositivo táctil real.

## 9. Pendientes, regresiones y riesgos de integración

Pendientes inmediatos: consulta puntual actualizada y comparación de rendimiento sobre el último cambio. `sync:check` falla de forma heredada, reproducida con los mismos mensajes en 4dc915c. Persisten avisos act(...), CSS NaN y chunk >500 kB ya conocidos. El error histórico Navigating frame was detached no reapareció, pero su causa original sigue sin determinarse. No se inicia otra investigación.

Persisten los casos de la tabla editorial y los bloqueos generales 6P/7P-B. La versión no está autorizada para publicación. La ampliación opcional de columnas CSV exige lectores por encabezado; los consumidores frontend localizados usan ese mecanismo. Scripts externos que supongan 8/12 columnas requieren inspección antes de adoptarlos. Las reconstrucciones históricas de 6L y los anexos B2 no se reescriben como si hubieran sido generados sobre este nuevo catálogo.

El campo `baseCommit` del comprobador bibliográfico es su referencia histórica 7-I1, no el SHA de entrega; los manifiestos de esta fase identifican los archivos realmente probados. El grafo WIP queda desactualizado y no se presenta como índice exacto de este cierre. El incidente histórico `Navigating frame was detached` sigue sin causa definitiva: B1 demostró que una desconexión CDP controlada puede producir la misma traza, pero eso no identifica el detonante histórico.

## 10. Ledger y protección de publicación

`frontend/content/aprobaciones.json` permanece byte a byte igual. SHA-256: `d2d5317ffe9a410b5633a927996c0c5dd33604d5685f50451a4711876ccec591`. Blob Git SHA-1 (WIP y cierre): `c2a3e17ffe6df9dc9c82d946dabe23e8eb9168c9`. Cero aprobaciones; declaración pública vacía. `publish:check` continúa bloqueando (salida 1 esperada). No se cambian validadores 6P/7P-B, sus reconocimientos, dependencias, exclusiones ni los alcances exigidos. Las aprobaciones sintéticas pertenecen exclusivamente a copias temporales de pruebas.

## 11. Iniciar la aplicación local

```sh
cd /home/bucci/Proyectos/un-territorio-en-el-tiempo-7fb-cierre/frontend
npm ci --no-audit --no-fund    # solo si faltan dependencias
npm run dev -- --host 127.0.0.1 --port 5190
```

Abrir `http://127.0.0.1:5190/`. Para inspeccionar el bundle medido:

```sh
npm run build
node scripts/serve-dist.mjs 4190
```

Abrir `http://127.0.0.1:4190/`. Consulta automatizada reproducible de las fichas corregidas (mantener el servidor activo):

```sh
cd /home/bucci/Proyectos/un-territorio-en-el-tiempo-7fb-cierre
BASE_URL=http://127.0.0.1:4190/ node research/fase-7fb-cierre/verificar-fichas.mjs
```

Los informes/capturas de esa consulta quedan por defecto en `/tmp/7fc-e2e/metadatos/`; se admiten `SHOTS_DIR`, `REPORT_JSON` y `CHROME_PATH`.

Son vistas locales de revisión; no usar `build:public` como si existieran aprobaciones.

## 12. Procedimiento de revisión visual humana

1. Escritorio 1440×900, escena `#h=s16` (Ley 14408 de 1955, LEG-001): abrir contexto → Fuentes. Hover sobre LEG-001: solo texto. Clic: entrada exacta con foco/resaltado; comprobar regreso a la misma escena, panel y posición. Repetir con Tab, Enter, Escape y atrás/adelante del navegador.
2. Abrir la biblioteca y buscar HIS-118/HIS-119, HIS-083 e HIS-089. HIS-116 sigue con ficha pendiente por el aplazamiento M02. Ver código — descripción — enlace; distinguir obra y edición, autor no declarado y derechos pendientes. Probar filtros y vaciado de búsqueda. Confirmar que no aparecen aprobaciones.
3. Repetir a 390×844 y 320×640 con emulación táctil: primer toque abre tarjeta, cierre devuelve foco, “Ver fuente completa” localiza y resalta la entrada. Comprobar que el gesto de cierre no activa un control subyacente y que no hay desbordamiento horizontal.
4. Recorrer cronología I–VI, cortes censales y Malvinas internos; revisar mapa azul, capas, leyenda, controles, las tres escenas de Barco, Santiago y lugares indígenas. Activar Campeones y volver a bibliografía sin alterar el estado histórico.
5. Leer tooltip, tarjeta y biblioteca con lector de pantalla real; inspeccionar contraste, foco visible, nombres accesibles, lectura y scroll. Registrar decisiones del autor sin escribir aprobaciones implícitas.

## 13. Próximo hito recomendado

Revisión visual humana de esta rama y resolución explícita de los casos documentales B/C/D, I01/M11 y M02, con evaluación de derechos por uso. Solo después corresponde decidir la aceptación editorial y las aprobaciones por versión. No se recomienda iniciar otra fase ni publicar a partir de este informe.

## 14. Cierre local y trazabilidad

Checkpoint local WIP en fase-7fb-cierre, con autor y committer BucciCarlos <carlosmatiasbucci@gmail.com>, sin coautorías de IA. No se hizo push, merge ni despliegue. Los dos servidores propios de pruebas se cerraron y no hay procesos bloqueados. Las ramas originales y el ledger permanecen intactos. Consultar git log -1 para el SHA del checkpoint y CONTINUIDAD-WIP.md para retomar. La fase no se declara terminada ni aprobada.
