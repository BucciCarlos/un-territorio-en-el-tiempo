# E7-P2B — Cierre documental censal para el atlas completo

26/10/2026. Rama `integracion-7-i2`, HEAD `a73021cbf72a736864a3730223e989e4a760d7b2`.
Alcance: conservar las escenas y los diez censos; no se adopta el recorte A.
Este cierre prepara evidencia y decisiones. No registra aprobaciones ni publica.

## Resultado verificable

| Medida | Antes E7-P2B | Después |
|---|---:|---:|
| Detecciones de `component:censos` | 32 | **22** |
| Campos literales `pending` | 38 | **31** |
| Resúmenes ausentes en la salida | 5 | **0** |
| Resúmenes específicos `drafted` | 10 | **15** |
| Derechos textuales pendientes en la salida | 22 | **20** |
| Revisiones `validation.status=pending` | 11 | **11** |
| Aprobaciones | 0 | **0** |

Se cerraron diez detecciones por su causa bibliográfica, no diez permisos externos.
De los siete campos que dejaron de ser `pending`, cinco son resúmenes ahora redactados;
los otros dos eran licencias de informes internos que ya no se distribuyen ni se citan
como respaldo histórico. Sus derechos no fueron concedidos ni sus archivos eliminados.
Los 31 campos restantes son **20 derechos de textos del proyecto** (15 resúmenes y
cinco definiciones de ranura) y **11 revisiones** (cinco períodos y seis ranuras).
Las 22 detecciones restantes agrupan esas causas: veinte mensajes de licencia y dos
marcadores globales de pendientes. No equivalen a 22 permisos de terceros por conseguir.

El inventario observado mantiene 298 unidades, cero aprobaciones,
6 excluidas y 33 con problemas automáticos.
No se incorporaron ni retiraron unidades editoriales. Las fuentes generales se incluyen
en el contenido del componente, no se convierten en aprobaciones independientes.

## Correcciones y evidencia

1. **Bibliografía:** las dos fichas de disponibilidad Fase1/Fase2B no son fuentes
   históricas ni enlaces públicos. Se sustituyeron sus usos por cuatro referencias
   oficiales efectivamente cotejadas, con una matriz afirmación→fuente→límite.
   Sus fichas originales se preservan en `content/censos-expediente-e7p2b.json` y
   los dos informes continúan intactos en `research/`, con sus hashes registrados.
   No se inventó una URL pública ni se cambió el tipo del informe para sortear la compuerta.
2. **Cinco resúmenes auxiliares:** incorporados en `content/periods.base.json`,
   con estado `drafted`, derechos propios `pending` y revisión `pending`.
   Cada uno tiene contenido específico y límites explícitos; no se rellena una frase común.
3. **Cobertura:** reemplazadas afirmaciones universales y antiguas como «sin vectores
   abiertos» o inexistencia de cartografía rigurosa por la constatación acotada de
   qué geometría está incorporada en estas ranuras. Ausencia de representación no
   equivale a ausencia histórica ni a exclusión del relato.
4. **Cinco ranuras vacías:** la licencia pendiente identifica ahora sus textos del
   proyecto, no un permiso externo por una geometría que no existe en la ranura.
   Se conservan `no_data`, `geometry=null`, categorías y revisiones pendientes.
5. **Procedencia reproducible:** SYNC registra hashes de las tres plantillas y del
   expediente nuevo, además del borrador censal. El generador sigue copiando 3B
   byte a byte y escribe solo cuando cambian bytes. No cambia criterios de aceptación.

### Fuentes públicas y alcance comprobado

| Fuente | Qué respalda | Qué no acredita |
|---|---|---|
| [Constitución, texto oficial de Ley24.430](https://www.argentina.gob.ar/normativa/nacional/ley-24430-804/texto) | Lectura focal arts.1,75.17,121,129: preexistencia reconocida e instituciones | No localiza ámbitos precoloniales ni fija polígonos pasados; no se traslada su fecha de publicación al motor temporal |
| [Museo Casa Rosada: El Fuerte](https://www.argentina.gob.ar/node/479088) | Caso localizado1594, transformaciones y referencia a creación virreinal1776 | No resume por sí solo la colonización de toda la región ni delimita control |
| [Nota institucional25/05/2026](https://www.argentina.gob.ar/node/431366) | Junta en Buenos Aires el25/05/1810 | No prueba extinción simultánea de toda la jurisdicción virreinal |
| [Nota institucional09/07/2020](https://www.argentina.gob.ar/node/204987) | Declaración del09/07/1816 en Tucumán | No respalda el cierre editorial circa1860 ni fronteras estables |

Las tres notas se identifican como evidencia **institucional**, no como textos primarios
de las cédulas o del acta ni como revisión académica integral de cada período.
La Constitución se identifica como norma primaria, con lectura focal declarada.

Los [términos del portal](https://www.argentina.gob.ar/terminos-y-condiciones), apartado
Propiedad intelectual, declaran CC BY4.0 para sus contenidos, salvo indicación contraria.
Se cotejaron esos textos y no se observó excepción en los pasajes usados. Esto respalda
la licencia declarada de estas referencias en el alcance registrado; **no** licencia
automáticamente los nuevos textos del proyecto ni sus imágenes, mapas o adjuntos.
Se conservan atribución, enlace y advertencia de paráfrasis. No se incorporaron recursos gráficos.

La consulta se hizo con la herramienta web, que devuelve representaciones rastreadas.
La descarga HTTP directa falló por DNS en el entorno; no se declara una captura HTTP
original nueva. La respuesta de consulta y ese límite están conservados en
`/tmp/r2c-e7-p2b/evidencia/`. No se interpreta una página consultable como permiso
universal de todos sus recursos.

### Las cinco ausencias concretas

| ID | Síntesis preparada para revisión | Límite conservado |
|---|---|---|
| precolonial | Reconocimiento constitucional y límites de representación de ámbitos previos | No es un mapa histórico; inicio desconocido y referencia de siglo conservados |
| colonizacion-temprana | Ejemplo del Fuerte de Buenos Aires y amplitud editorial de siglosXVI–XVIII | Caso localizado, superposición con virreinato; sin inferir control regional |
| virreinato | Referencias1776 y Junta1810 | 1776–1810 es rótulo editorial, no forma constante ni extinción universal |
| independencia | Hitos1810 y1816 diferenciados | Cierre circa1860 provisional; no fecha de independencia ni transición territorial resuelta |
| actualidad | Instituciones constitucionales y condición de la referencia contemporánea auxiliar | Fuente IGN candidata en estas ranuras; corte2010 no equivale a actualización territorial al presente |

Los quince textos completos, sus fuentes y espacios de revisión están en
`/tmp/r2c-e7-p2b/02-resumenes-revision.md` y `resumenes-15.csv`.
Los diez resúmenes censales **no se reescribieron**: el archivo completo conserva
el SHA-256 inicial `ae558573cd3a36128041ba5363e86b96d62cfc8363cf797c17c2ed05678fa85f`.
Así se mantienen sus particularidades, Montecarlo, D.E.21, Martín García y las
reservas de comparabilidad. Su preparación para revisión definitiva no es una aprobación.

## Derechos y asuntos sustantivos que continúan abiertos

**Aportes del proyecto:** faltan las decisiones sobre contribuciones, atribución y
licencia/autorización de sus veinte textos actualmente pendientes. La intervención
con asistentes debe declararse fielmente; no se presume titularidad ni se inventa
una licencia para completar el validador. Las dos investigaciones internas ya no
son material a distribuir en este componente; sus derechos futuros se mantienen separados.

**Cartografía CONICET:** existe una declaración CC BY2.5AR y una cadena técnica
documentada para los diez archivos principales de2026v2 y la adaptación3B.
El expediente distingue ese permiso de la cadena previa incompleta de insumos.
La consulta rastreada actual vuelve a mostrar una ficha2022/RAR; no confirma ni
refuta la captura HTTP2026v2 preservada el14/10 ni el ZIP fijado por hash.
No hay evidencia nueva que permita afirmar infracción, saneamiento completo o
una obligación universal de pedir otro permiso por todo el paquete.
El autor debe documentar qué evidencia considera suficiente conforme al permiso
publicado y qué aclaraciones adicionales exige su política. Una decisión propia
no concede derechos de terceros conocidos. Véase ficha D22 y
[declaración del repositorio](https://datosdeinvestigacion.conicet.gov.ar/handle/11336/149867?show=full),
[licencia2.5AR](https://creativecommons.org/licenses/by/2.5/ar/legalcode).

**Representación:** las incertidumbres y aproximaciones identificadas se conservan.
No son motivos automáticos de exclusión bajo el alcance elegido. Siguen vigentes
las reservas específicas4B: D.E.21 de1960/1970, Martín García1869/1895/1960,
adscripción1895, componentes, hueco Santa Cruz, solapes residuales y ausencia de
geometría utilizable de Montecarlo1947. No se repitieron mediciones ni se alteraron
polígonos. La revisión debe decidir sobre la presentación real a escala permitida;
un aviso genérico no acredita fidelidad geométrica. Si hace falta un tratamiento
de interfaz, corresponde al propietario de esa integración, fuera de esta tarea.
La fuente censal y su licencia no convierten estas reconstrucciones en fronteras
acreditadas, superficies medibles o control efectivo.

## Paquete de decisiones humanas

Se entregan **25 fichas** en `03-decisiones-autor.md` y `decisiones-autor.csv`:

- D01–D15: revisar individualmente quince síntesis, sus límites, aportes y derechos.
- D16–D21: seis definiciones sin geometría; cinco derechos propios y seis revisiones.
- D22: permiso del productor, procedencia previa y suficiencia documental.
- D23: aceptación concreta de las aproximaciones y restricciones3B a escala real.
- D24: las cuatro fuentes nuevas y sus paráfrasis acotadas.
- D25: cierre formal posterior del componente, por hash vigente y alcances completos.

Hay material ya verificable para revisar: registros censales de estos bytes,
advertencias documentadas, textos normativos focales y notas institucionales para
los hitos citados. Necesitan documentación adicional las exigencias que se elijan
sobre cadena previa/ZIP y cualquier afirmación histórica adicional no cubierta.
Necesitan decisión editorial la periodización, la suficiencia de cada síntesis,
la presentación de aproximaciones y la licencia/atribución de los textos propios.
No se propone omitir censos, borrar incertidumbres ni aprobar lotes sin leerlos.

Secuencia legítima: leer por lotes de contenido, anotar decisión individual,
resolver derechos/limitaciones, aplicar solo esas decisiones en una tarea posterior,
regenerar e inventariar, y recién entonces aprobar el componente sobre sus nuevos
bytes. Los cinco períodos conservan su revisión pendiente; una revisión de una
ranura `no_data` no debe simular una validación histórica de polígonos inexistentes.

## Pruebas, fallos y límites

- Línea base actual: **377 pruebas** de datos/E2/integración correctas y typecheck correcto.
- Después: **377 pruebas correctas**, incluidos323 de E2,26 de integración temporal,
  19 de integridad y9 censales. Las212 entradas temporales reales siguen cubiertas.
- Publicación/dependencias: **21 pruebas correctas**, con10 casos fuera de selección
  (incluido el que ejecuta Vite público). Se añadió un negativo explícito contra
  informe interno con URL pública ficticia; la compuerta sigue rechazándolo.
- Dos fallos intermedios fueron supuestos vencidos de pruebas por nuestra corrección
  bibliográfica: esperar informes internos en datos reales y usar una posición del
  catálogo como cita sintética. Se corrigieron las pruebas con referencias por ID
  y fixtures explícitos; no el validador. No se atribuyen a fallos heredados.
- Se actualizó el negativo del escenario CLI/Vite para introducir explícitamente
  un informe interno sintético, porque la bibliografía real ya no lo tiene.
  Ese escenario completo **no se ejecutó**: produciría un build público, fuera del encargo.
- Generador3B explícito, sintaxis y `--check`: correctos. **17 salidas** idénticas en
  hash y mtime al repetir generación; **12/12 copias** intactas frente al inicio,
  baseline3B y SYNC. Fechas, orden, IDs, asociaciones, categorías y estados de
  validación preservados. Diez GeoJSON y los dos metadatos copiados sin cambios.
- `typecheck`: correcto. `git diff --check`: correcto. No se ejecutó un build público.
- `publish:check`: **código1, bloqueado**. Registro vacío, componente obligatorio sin
  aprobar, sin escena aprobada y sin declaración pública. Además permanecen las
  22 detecciones censales explicadas arriba. No se escribió ninguna aprobación.

Los logs e inventarios están bajo `antes/` y `despues/`. No se afirma cobertura
de toda la suite ni validación visual del futuro artefacto público de E7-P3.

## Archivos propios modificados o creados

1. `content/periods.base.json`: cinco resúmenes, cobertura y fuentes corregidas.
2. `content/sources.base.json`: cuatro fichas públicas sustituyen las dos internas.
3. `content/layers.base.json`: aclara derechos propios de cinco ranuras vacías.
4. `content/censos-expediente-e7p2b.json` (nuevo): evidencia, límites y originales preservados.
5. `scripts/sync-data.mjs`: hashes/documentación de estos aportes, sin alterar controles.
6. `public/data/periods.json` (generado).
7. `public/data/layers.json` (generado).
8. `public/data/sources.json` (generado).
9. `public/data/census/SYNC.json` (generado).
10. `tests/censos-e7p2.test.ts`: expectativa bibliográfica actualizada.
11. `tests/data-integrity.test.ts`: espera borradores documentados en auxiliares, no ausencias.
12. `tests/fase7pb.test.ts`: negativos estables de derechos/fuentes; no cambia compuerta.
13. `FRONTEND-CENSOS-E7-P2B.md` (este informe).

El resto del expediente se guarda fuera del repositorio, en `/tmp/r2c-e7-p2b/`.
No se tocaron por esta tarea Story, StoryMap, Rail, estilos, motor temporal,
catálogos E1/E3, geometrías, aprobaciones o ruta pública. Existen cambios
concurrentes de E7-P3 y el inventario registra también su cambio de hash de
`component:estados`: no es una modificación censal ni se sobrescribe.
La comparación por archivo/autoría acotada está en `preservacion.json`.
No hubo commit, push, despliegue, detención ni reinicio de5199. La consulta de
socket no pudo verificarse dentro del sandbox; no se afirma una prueba HTTP del servidor.

## Hash de cierre y estado de publicación

- `component:censos` inicial: `99d6a58411116b567bf81bbe725b8aaf8d0978344f139aec3387684631365c85`.
- `component:censos` cierre E7-P2B: **`7ebc7821d3aa4afef7db1c42caf8b2e1ec17ed364d4fe839b81af878fdfb1970`**.

`hashes-unidades.json` contiene las 298 versiones calculadas con el código
de publicación presente al consultar, y el inventario detalla los19 archivos del
componente. Son hashes exactos del cierre de esta fase, **no aprobaciones definitivas
de publicación**. Las ratificaciones/correcciones posteriores que cambien datos
obligan a recalcularlos; el trabajo concurrente también puede modificar otras unidades.

**El componente censal obligatorio sigue bloqueado.** El impedimento técnico
restante es la presencia real de veinte derechos y once revisiones pendientes,
además de la aprobación/declaración ausentes. El trabajo humano pendiente está
desglosado por registro. Los derechos de terceros y la idoneidad de casos3B se
tratan con sus fichas específicas; no se dan por resueltos ni por excluidos
automáticamente. El cierre documental no habilita la ruta pública ni decide
elegibilidad del concurso. Se detiene para revisión del autor.
