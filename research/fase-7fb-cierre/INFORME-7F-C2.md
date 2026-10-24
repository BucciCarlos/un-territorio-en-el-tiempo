# 7F-C2 — verificación focalizada

Fecha: 2026-10-24. Rama `fase-7fb-cierre`, HEAD inspeccionado `0fd4245eca13029ec55027f89ecda3f1c0117037`; Git inicialmente limpio. Se leyó íntegramente `CONTINUIDAD-WIP.md`; no había commits posteriores. No se repitieron las auditorías B1/B2. El grafo y los temporales anteriores ya no estaban disponibles; no se regeneró Graphify.

**Recomendación: no listo para aceptación visual.** La aplicación está disponible para inspección del autor, pero se confirmó un bloqueo técnico de retorno entre escenas. La fuga de contexto bibliográfico está corregida. No es cierre editorial ni autorización de publicación.

## Resultado y bloqueo técnico C2-01

Las regresiones existentes `hashchange`/`popstate` pasan: otra obra no recibe el localizador «artículo 1.º». La consulta de fichas confirma códigos, títulos, enlaces, foco, resaltado, búsqueda, ausencia de contexto ajeno y axe en 1440×900, 390×844 y 320×640. Ratón, teclado y toque emulado están cubiertos; dispositivo táctil y lector de pantalla reales siguen pendientes.

Se identificó una cobertura insuficiente concreta: cambiar simultáneamente de obra y escena con una cita activa y luego regresar. Se amplió únicamente `verificar-fichas.mjs`. Reproducción:

1. Abrir `#h=s16`, contexto → Fuentes → LEG-001.
2. Con la biblioteca abierta, cambiar el fragmento a `#h=s14&fuente=HIS-118`.
3. La ficha y la escena cambian correctamente, sin localizador ajeno.
4. Cerrar con Escape en escritorio o «Volver al mapa» por toque.
5. **URL resultante `#h=s16`, escena renderizada `s14`**, en las tres resoluciones. En el primer diagnóstico tampoco se resolvió durante una espera de 30 s.

Causa localizada: `Bibliography.tsx`, `close()`, restaura `returnHash` mediante `history.replaceState`; `Story.tsx` actualiza la selección al escuchar `hashchange`/`popstate`. Ese reemplazo no emite esos eventos. El retorno habitual sin cambiar de escena funciona. El foco vuelve al acceso general si la cita original fue desmontada.

Se conserva la regresión fallida como checkpoint recuperable. No se modificó la navegación compartida: su corrección y validación quedan como siguiente tarea acotada antes de aceptar visualmente. La recarga que usa el script después de registrar el fallo solo aísla las comprobaciones siguientes; no convierte el fallo en aprobado. La reapertura posterior recupera el localizador propio.

## Verificaciones ejecutadas ahora

| Control | Resultado |
| --- | --- |
| `npm test -- tests/fase7fb.test.tsx --maxWorkers=1 --minWorkers=1` | 37/37, un archivo, 11,34 s |
| TypeScript `npm run typecheck` | PASS |
| `node scripts/check-bibliography.mjs --report /tmp/7fc2-bibliografia.json` | PASS, cero errores de integridad; 201 identidades, 195 códigos, 256 aliases, 23 fichas con advertencias, 10 manifestaciones ausentes/desalineadas |
| Script puntual existente antes de ampliar cobertura | 28/28 |
| Secciones bibliográficas del E2E existente | 47/48; fallo de espera del foco descrito abajo |
| Repetición exclusiva del recorrido de escritorio afectado | 18/18 tras corregir la espera |
| Script puntual ampliado, resultado final | 34/37; tres fallos C2-01, uno por resolución; cero errores de página |
| Build de revisión actual y base B1+B2 reconstruida | PASS; aviso conocido de chunk >500 kB conservado |
| Sintaxis de ambos scripts y `git diff --check` | PASS |

El E2E leía el foco inmediatamente al desaparecer el diálogo, aunque la aplicación lo restaura en `requestAnimationFrame`. Se añadió una espera por el mismo selector esperado, sin elevar límites ni cambiar aserciones. La repetición incluyó únicamente el prefijo de escritorio hasta el retorno. Las secciones bibliográficas se extrajeron a `/tmp/7fc2-e2e-bibliograficos.mjs` del script existente, retirando el bloque desde `stage='map regressions'` hasta las comprobaciones finales de consola/ledger; se conservaron estas últimas. No se ejecutaron el bloque cartográfico ni la publicación sintética, ni se crearon aprobaciones de prueba.

La ampliación tuvo un primer timeout que reveló C2-01, un diagnóstico de URL/escena y un intento de aislar casos con navegación al mismo hash que no recargó la página. Se corrigió el aislamiento a `reload`; el resultado final conserva los tres fallos. No se repitió ninguna batería general. **668/668 unitarias y 583/583 E2E son resultados históricos del checkpoint**, no resultados ejecutados en C2. El inspector y `sync:check` tampoco se repitieron; subsiste su fallo heredado documentado.

## Rendimiento

Una sola ejecución de `performance-fase7fb.mjs`: **18 muestras, 3/3 escenarios PASS**, tres rondas alternadas por versión, medianas, sin pruebas simultáneas. Base `334f25c` reconstruida con `git archive` en `/tmp/7fc2-baseline`, dependencias compartidas con este worktree; ambos builds con Node 18.19.1 y Chrome 156.0.8078.47, mismo servidor gzip, viewports e interacción y CPU ×4 móvil. Se recompiló por ausencia de la base temporal y para asegurar procedencia del bundle actual. No se elevaron umbrales.

| Escenario | Media base → actual (ms) | p95 base → actual (ms) | Fotogramas >50 ms base → actual | Rango media actual (ms) |
| --- | --- | --- | --- | --- |
| escritorio-lugares | 25.90 → 26.26 | 50.10 → 66.70 | 5.20% → 5.71% | 25.00–26.88 |
| escritorio-barco | 21.97 → 22.04 | 66.70 → 66.70 | 7.83% → 7.37% | 21.94–22.10 |
| movil-lugares-cpu4 | 16.67 → 16.67 | 16.70 → 16.80 | 0.00% → 0.00% | 16.67–16.67 |

La comparación previa al arreglo registraba medias actuales de 25,90 / 21,77 / 16,67 ms y p95 de 50,10 / 66,70 / 16,70 ms. Ahora lugares escritorio tiene p95 mediano 66,70 ms, próximo a su límite comparativo 66,80 ms; las muestras individuales de ambas versiones oscilan entre 50,10 y 66,70 ms. La media de referencia de ese escenario varió entre 23,30 y 26,15 ms. El navegador previo era Chrome 155: las cifras históricas son contexto, no una comparación controlada entre navegadores. La comparación simultánea de versiones sí usa condiciones equivalentes. No se afirma una mejora general ni ausencia absoluta de variación. Este benchmark mide interacción cartográfica, no demuestra por sí mismo la corrección bibliográfica.


## I01 y M02

**I01** es la identidad `6D:morales-afro`: *La Revolución de los esclavos mendocinos*, Gabriel Morales, INCIHUSA-CONICET, 2016-05-27. B2 E01 y la ficha antecedente 5F documentan su recuperación. La identidad es A, pero M11 sigue B: `paragraph:ind-09:ind-09-2` no tiene respaldo íntegro para procedencia africana y condiciones de servicio. Restaurar globalmente la ficha quitaría el bloqueo estructural compartido también a ese uso. Se comprobaron en el inventario actual los tres párrafos bloqueados (`ind-02-2`, `ind-09-1`, `ind-09-2`). Hace falta evidencia adicional para el tercero y decisión editorial por uso; no hay una restauración automática segura bajo el contrato actual.

**M02** es la manifestación `6C:S06`, HIS-116, artículo de Catalina Teresa Michieli, TEFROS 12(2), 2014, pp.25–46. B2 E05/E06 documentan identidad y pasajes de Mendoza/San Juan; la ficha declara CC BY-NC-SA 4.0. El fallo previo está registrado en `evidencias/fallo-inicial-m02.json`: `tests/data-integrity.test.ts:202`, patrón `/anida|nc-nd|by-nc|ipums|departamentos_2022|indec_2022/i`. Se confirmó en el código que `scripts/inspect-dist.mjs:55-64` aplica una protección equivalente: la excepción bibliográfica «solo se cita» existe para `data/editorial/sources.json`, no para `data/narrative/eventos.json`.

La fila S06 continúa desalineada, con título nulo; Mendoza y San Juan conservan los problemas S04/S06 en el inventario actual. No se repitió deliberadamente la modificación rechazada. Ocultar la licencia, trasladar la ficha para aprovechar otra excepción o quitar la protección no sería una solución segura. Su cierre necesita decisión explícita sobre derechos/uso y, si corresponde, un contrato revisado en otra tarea. En esta tarea ambos casos permanecen pendientes. La evidencia documental de B2 se consultó localmente; no se repitió su cotejo externo.

## Revisión visual del autor

URL activa del bundle revisado: **http://127.0.0.1:4190/#h=s16**, respuesta HTTP 200 comprobada. Servidor de esta tarea ligado solo a `127.0.0.1`, con gzip. Para reiniciarlo desde `frontend`: `node scripts/serve-dist.mjs 4190`. El servidor de referencia del benchmark se cierra al finalizar.

1. Escritorio: contexto → Fuentes; hover LEG-001, texto sin acción adicional.
2. Clic directo y Tab/Enter: ficha exacta, resaltado y foco visibles.
3. Ver código, descripción y enlace; buscar HIS-118, HIS-119, HIS-083, HIS-089 y reconocer el pendiente HIS-116.
4. Buscar por autor/título/código, filtrar tipos y limpiar filtros.
5. Regresar con botón, Escape y atrás/adelante; comprobar escena, desplazamiento y foco. Reproducir C2-01 y recargar para recuperar coherencia.
6. Móvil 390×844 y 320×640: primer toque abre tarjeta; «Ver fuente completa» posiciona la ficha; cierre accesible, sin desbordamiento.
7. Revisar nombres accesibles, contraste, orden de Tab y lectura con lector de pantalla real.

No se modificó el diseño. Esta inspección puede realizarse ahora, pero la aceptación técnica visual queda pendiente de C2-01.

## Seguridad y Git

Ledger `frontend/content/aprobaciones.json`: cero aprobaciones, SHA-256 `d2d5317ffe9a410b5633a927996c0c5dd33604d5685f50451a4711876ccec591`, igual al checkpoint. El inventario actual mantiene `publicationOK=false`. No se escribió el ledger ni se cambió ningún contrato editorial. Permanecen I01/M02 y los 14 casos B/C/D.

Cambios limitados a dos scripts de verificación, este informe y su evidencia consolidada. Código de aplicación, catálogos, datos históricos, geometrías y cronología intactos. Commit local con autor y committer `BucciCarlos <carlosmatiasbucci@gmail.com>`, sin coautorías. Sin push, merge, despliegue ni modificaciones de `main` o `integracion-7-i1`. El commit se identifica con `git log -1`; su padre es el HEAD inspeccionado. Estado esperado al terminar: limpio.
