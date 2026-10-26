# E7-P2 — Correcciones documentales del componente censal

Implementación iniciada el 25/10/2026 y cerrada el 26/10/2026. Rama
`integracion-7-i2`, HEAD `a73021cbf72a736864a3730223e989e4a760d7b2`.
No hay aprobaciones nuevas ni publicación. E5-A conserva sus módulos.

## Resultado y límites

Se resolvió **C05** de E7-P1 y se completaron los diez resúmenes censales como
**borradores específicos, documentados y pendientes de derechos propios**.
Se corrigió el origen registrado y la atribución de fuentes de los cortes.
Las otras **22 detecciones originales continúan abiertas**. El inventario ahora
informa **32 detecciones**: 22 persistentes y diez licencias propias pendientes
que antes no estaban individualizadas, una por resumen nuevo. No son diez
licencias externas por conseguir ni un permiso que se pueda inferir del dataset.

| Campos con valor literal `pending` en los catálogos del componente | Antes | Después |
|---|---:|---:|
| Resúmenes (`summaryStatus`) | 15 | 5 |
| Derechos/licencias (`license.status`) | 12 | 22 |
| Validación (`validation.status`) | 11 | 11 |
| **Total** | **38** | **38** |

Los diez resúmenes pasaron de null/pending a texto/drafted. Sus derechos propios
quedan pending, sin reutilizar automáticamente la licencia geométrica. Ninguna
validación histórica pasó a validated. Los cinco períodos auxiliares siguen con
resumen ausente, derechos y revisión pendientes. No se omitieron períodos, capas,
fuentes o reservas para reducir artificialmente la compuerta.

## Cambios aplicados y evidencia

- **C05:** `census/SYNC.json.excluded[6]` ahora describe «Investigación cartográfica
  interna (no distribuida)». Conserva el significado de la exclusión. La ruta
  original `research/cartografia-abierta/**` permanece documentada en el generador
  y en el expediente E7-P1; ningún archivo de investigación se incorpora.
- `SYNC.sourcePackage.dir` registra el origen realmente utilizado:
  `../data/derived/fase5b/baseline-3b`, en vez de afirmar incondicionalmente
  `../data`. Los hashes de origen, copias y ZIP se conservan.
- Los cortes toman sus fuentes del paquete censal; ya no heredan los dos informes
  internos de disponibilidad de las plantillas 3A. No se sustituyeron esos informes
  por supuestas fuentes externas: permanecen sin cambios en los cinco períodos
  auxiliares y en su catálogo, con sus bloqueos correspondientes.
- `content/censos-resumenes.base.json` contiene los diez textos, estado drafted,
  derechos pending y evidencia por corte. Cada texto está vinculado al SHA-256 de
  su GeoJSON examinado. El generador rechaza usarlo para otros bytes, aunque el año
  coincida. Así se evita aplicar estos borradores 3B a 5B.1 por accidente.
- La licencia declarada de la cartografía permanece en las capas, la ficha CONICET
  y los metadatos censales. La licencia del período con su nuevo resumen refleja
  los derechos propios pendientes; no es una revocación del permiso del productor.
- El generador no reescribe salidas que ya son idénticas. Los doce archivos copiados
  (diez GeoJSON, viewer-metadata e integrity) conservan sus bytes y hashes.

| Corte | Datos particulares que sustentan el borrador | Evidencia conservada |
|---|---|---|
| 1869 | 291 registros, 20 secciones de Capital Federal, Patagonia resto, identificadores insulares y reserva Martín García | GeoJSON y viewer-metadata; 4B CEN-05/12 |
| 1895 | 424 registros, 29 secciones; Martin Garcia con código 02; San Bernardo?; reserva de forma/adscripción | Atributos reales; 4B CEN-05/14 |
| 1914 | 454 registros, 20 circunscripciones; dos Graneros con IDs distintos; componentes y comparabilidad | Atributos reales y viewer-metadata; 4B CEN-06/12 |
| 1947 | 482 registros, 20 secciones; Montecarlo excluido; versión 2026v2 y hueco Santa Cruz sin significado acreditado | Viewer-metadata; notas del productor; 4B CEN-07/08 |
| 1960 | 508 registros, 21 distritos escolares; archivo principal 2026v2; D.E.21 y Martín García deformados | Atributos, notas del productor; 4B CEN-04/05 |
| 1970 | 508 registros, 21 distritos escolares; base principal; D.E.21 y ausencia de continuidad por conteo | Atributos, registro de procedencia; 4B CEN-04/12 |
| 1980 | 519 registros, 20 distritos escolares; combinación del antiguo DE21 con DE6, distinta del DE21 de 1991 | Atributos; notas 2026v2 del productor |
| 1991 | 524 registros, 21 distritos escolares; DE21 homónimo no demuestra continuidad con 1960/1970 | Atributos; notas 2026v2; reservas de interpretación |
| 2001 | 533 registros, 21 distritos escolares; conteo no equivale a expansión ni identidad estable | Atributos y viewer-metadata; 4B CEN-06/12 |
| 2010 | 527 registros, 15 comunas; soporte retrospectivo del productor; adaptación 3B, no 5B.1 | Atributos; notas del productor; identidad con baseline 3B |

Los textos no incorporan tabulados de población ni nuevos resultados históricos.
Las conclusiones cartográficas de 4B se conservan como evidencia previa aplicable
a los mismos bytes, no como una nueva auditoría geométrica. Las listas de archivos
alternativos excluidos permanecen explícitas en SYNC y en la fuente censal; no se
duplican en los resúmenes destinados a describir los registros incorporados.

## Seguimiento de las 23 detecciones originales

Los IDs son los del expediente E7-P1, no nuevas unidades editoriales. El CSV completo
con mensaje, archivo, campo y decisión está en
`/tmp/r2c-e7-p2/matriz-23-antes-despues.csv`.

| ID | Estado | Qué falta |
|---|---|---|
| C01 | Abierta | Informe Fase1 no sustituye fuente histórica pública; decidir su función y respaldar afirmaciones auxiliares |
| C02 | Abierta | El informe Fase1 no tiene URL pública acreditada; no disfrazar su ruta interna |
| C03 | Abierta | Mismo problema de función del informe Fase2B |
| C04 | Abierta | Falta referencia pública real del informe Fase2B o sustitución documental cotejada |
| C05 | **Resuelta** | Descripción pública fiel de exclusión; detalle interno preservado |
| C06 | Abierta | Cinco licencias propias y seis revisiones de ranuras sin geometría; decisión de conservación/omisión todavía no tomada |
| C07 | Abierta | Derechos del texto de jurisdicciones-administrativas sin ratificación |
| C08 | Abierta | Derechos del texto de control-territorial sin ratificación |
| C09 | Abierta | Derechos del texto de presencia-areas-culturales sin ratificación |
| C10 | Abierta | Derechos del texto de reclamados-disputados sin ratificación |
| C11 | Abierta | Derechos del texto de acontecimientos sin ratificación |
| C12 | Parcial, continúa abierta | Diez borradores completos; cinco auxiliares aún sin resumen/revisión; derechos de los textos sin ratificar |
| C13 | Abierta | Derechos y revisión del período precolonial |
| C14 | Abierta | Derechos y revisión de colonizacion-temprana |
| C15 | Abierta | Derechos y revisión de virreinato |
| C16 | Abierta | Derechos y revisión de independencia |
| C17 | Abierta | Derechos y revisión de actualidad |
| C18 | Abierta | Licencias propias de los dos informes internos |
| C19 | Abierta | Rutas internas de esas dos fichas, todavía usadas por auxiliares |
| C20 | Abierta | Ratificación de derechos del informe Fase1 |
| C21 | Abierta | Ratificación de derechos del informe Fase2B |
| C22 | Abierta | Rechazo bibliográfico público del informe Fase1 |
| C23 | Abierta | Rechazo bibliográfico público del informe Fase2B |

Las diez detecciones nuevas corresponden a `periods.json[4…13].license`.
Reflejan expresamente los derechos de los resúmenes redactados. No son errores
geométricos ni diez unidades editoriales adicionales.

## Archivos propios de E7-P2

1. `content/censos-resumenes.base.json`: borradores, derechos pendientes y evidencia.
2. `scripts/lib/censusSummaries.mjs`: precondiciones puras, sin E/S ni autorizaciones.
3. `scripts/lib/censusSummaries.d.mts`: tipos del módulo nuevo, sin tocar contratos temporales.
4. `scripts/sync-data.mjs`: integración reproducible, procedencia fiel y escritura solo si cambia.
5. `public/data/periods.json`: salida regenerada con los borradores.
6. `public/data/census/SYNC.json`: salida regenerada y hash del nuevo insumo documental.
7. `tests/censos-e7p2.test.ts`: protección de geometría, derechos, integridad y precondiciones.
8. Este documento.

No se cambiaron `content/aprobaciones.json`, validadores/criterios de publicación,
fuentes/catálogos históricos, geometrías, componentes E5-A, Story/StoryMap/Rail/HUD,
leyendas, CSS ni motor temporal. Las diferencias concurrentes de esos archivos
se preservan y se registran por separado, sin atribuir autor por hashes.

## Comprobaciones y resultados

- Línea base focal previa: 368 pruebas correctas y typecheck correcto.
- Resultado final: **377 pruebas correctas** (323 resolutor, 26 integración temporal,
  19 integridad de datos, 9 E7-P2) y **typecheck correcto**.
- **20 pruebas de dependencias censales/publicación correctas**; se seleccionó el
  grupo que no ejecuta un build público. Diez casos de otros grupos quedaron fuera.
- **4 negativos CLI** en carpetas descartables: hash distinto, licencia propia
  ausente, corte duplicado y paquete 5B.1 incompatible. Código1 esperado y ninguna
  salida escrita; se verificó también la causa, no solo el código de salida.
  5B.1 ya es rechazado por las comprobaciones originales de categoría/fuentes;
  el guard de hashes también se prueba directamente sin cambiar esos controles.
- Generador real con origen 3B explícito: **17 archivos comprobados**, código 0.
  Segunda ejecución sin cambios de hash ni mtime en las 17 salidas.
- **12/12 copias** idénticas a línea base y baseline 3B; no se modifican polígonos,
  atributos, recuentos, fechas, certezas o referencias temporales.
- `git diff --check`: correcto en archivos propios.
- `publish:check`: **código 1, bloqueado**, registro vacío y declaración vacía.
  Se mantienen 298 unidades, 0 aprobadas, 6 excluidas y 33 unidades con problemas.
  No hubo build público, commit, push, despliegue ni intervención del servidor 5199.

En corridas intermedias se corrigieron una referencia a alternativas excluidas en
el texto y un error de sintaxis del generador detectado por CLI. Vitest encontró
limitaciones EPERM en subprocesos; las precondiciones se verifican como funciones
puras y la integración CLI se verifica aparte. No se debilitaron pruebas existentes
ni se clasificaron estos fallos nuevos como heredados. La pausa por límite de uso
interrumpió una ejecución; se reanudaron y completaron las comprobaciones.

Comando reproducible desde `frontend/` para conservar 3B:

```sh
ATLAS_DATA_DIR="$PWD/../data/derived/fase5b/baseline-3b" node scripts/sync-data.mjs --check
```

No usar el origen predeterminado `../data` como si fuera 3B: contiene 5B.1 y no se
migró en este encargo. No cambiar geometrías o validadores para hacer pasar ese origen.

## Hash editorial y decisiones humanas restantes

Única unidad cuyo hash cambió:

- `component:censos` antes:
  `49cdc41d52bfc354d83dc37f412bb017216f4f4e58e3a9fdbcb0f47573abac03`
- `component:censos` después:
  `99d6a58411116b567bf81bbe725b8aaf8d0978344f139aec3387684631365c85`

Los otros 297 hashes permanecen iguales. Este hash nuevo no es una aprobación y
caduca si se cambia el contenido/bibliografía que lo define.

El autor debe revisar/ratificar o corregir los diez resúmenes y determinar sus
derechos; resolver titularidad/licencia de los aportes anteriores; decidir qué
auxiliares y ranuras conservar; aportar fuentes públicas cotejadas para las
afirmaciones conservadas; resolver el expediente externo censal y la representación
de D.E.21/Martín García con revisión competente. Una ratificación no adquiere
derechos de terceros ni resuelve por sí sola esos problemas cartográficos.

Solo después del contenido final corresponde congelar hashes y registrar
aprobaciones humanas individuales y declaración pública. E7-P2 no habilita E1–E4
en público ni confirma elegibilidad del concurso. **Se detiene para revisión.**
