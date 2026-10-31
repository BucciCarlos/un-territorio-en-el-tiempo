# E20 — Períodos y recuperación focalizada de 30 registros

Fecha: 2026-10-31. Base: `47e1f280aa8600214e928b89c7860d38ae10b208`, rama `rescate/e19-interrumpido-20261030`.

## Resultado

**30/30 registros territoriales recuperados como aprobables, no aprobados.** La exclusión pasa de 81 a 51 registros: 20 asentamientos, 22 organizaciones y 9 conexiones. La red derivada omitida no constituye un registro adicional de esos 51. No se modifican geometrías, coordenadas, fechas, advertencias, estilos, los otros 51 registros ni los textos aprobados de los períodos.

| Período | Estado final | Evidencia y condición pendiente |
|---|---|---|
| colonizacion-temprana | validated / validated | Trujillo (2017), académico B, sección «Un fuerte para Buenos Aires», p. 7 del artículo (PDF p. 8): obras entre 1594 y 1595. Se conserva «a fines del siglo XVI», la discrepancia institucional y los rangos editoriales existentes. |
| virreinato | pending / drafted | AGN (2011), catálogo colonial, pp. 31–32: descripción del bando con la Real Cédula, Bandos Libro 4, ff. 1–3, Sala IX 642 (IX 8-10-4). Se inspeccionó el facsímil parcial de p. 31, sin cotejar suficientemente el pasaje dispositivo del manuscrito. Se registra como institucional D, no como lectura primaria. Falta lectura suficiente o transcripción cotejada del pasaje pertinente de 1776; no se exige investigar todo el fondo. |
| independencia | pending / drafted | Se leyó la reproducción textual de 1810 en SEDICI. Para 1816 se pudo leer el registro AR-CHI-CHI01-dh-UD-5, que describe una **copia manuscrita entregada a Serapian Arteaga**, no el original del acta. La imagen enlazada devuelve 403: no se declara leído su texto. El catálogo permanece D. Falta evidencia primaria/académica cotejada de 1816 y una incorporación compatible de la referencia documental de 1810. «c. 1860» sigue siendo la convención editorial ya aprobada. |

Fuentes consultadas exclusivamente para este encargo:

- Trujillo, Oscar José (2017), *Los Habsburgo en el Río de la Plata*, Anuario del Instituto de Historia Argentina, 17(2), e047, DOI 10.24215/2314257Xe047. https://www.memoria.fahce.unlp.edu.ar/art_revistas/pr.8319/pr.8319.pdf. La obra declara **CC BY-NC-SA 4.0**, conservada literalmente en su ficha: solo cita y contraste factual, sin redistribuir PDF, imágenes o transcripciones ni usarla como insumo de una capa.
- AGN, *Fondos Documentales del Departamento Documentos Escritos. Período Colonial* (2011), coordinación Juan Pablo Zabala. https://www.argentina.gob.ar/sites/default/files/librocolonia_1.pdf. La página legal permite reproducción parcial con mención de fuente; aquí solo se cita y parafrasea. El catálogo no se convierte en transcripción íntegra de la cédula.
- Actas del 25 de mayo e instalación de la Junta: https://sedici.unlp.edu.ar/handle/10915/21485, edición 2010, Anales de la Facultad de Ciencias Jurídicas y Sociales, reproducción tomada de *Los Días de Mayo. 1810*, Guillermo Kraft, 1897; PDF pp. 124–126: https://sedici.unlp.edu.ar/bitstream/handle/10915/21485/Documento_completo.pdf?isAllowed=y&sequence=1. Se consultó el texto, **no el original manuscrito**. La ficha declara CC BY-NC-ND 2.5 Argentina para la edición. Se registra aquí esta evidencia, sin introducir el PDF ni reasignar su licencia: el contrato global actual rechaza la marca NC-ND incluso en `sources.json`. Esa limitación técnica no significa que una cita bibliográfica sea ilícita. No se cambia el validador ni se disimula la restricción para cerrar el período.
- Patrimonio Argentino / Casa Histórica de la Independencia: https://patrimonioargentino.cultura.gob.ar/index.php/Detail/collections/1345. La página devolvió 403 mediante el lector web, pero se obtuvo HTTP 200 mediante consulta directa al mismo enlace; el registro se leyó. Su imagen continuó devolviendo 403. Se documenta como descripción institucional D candidata en este informe, sin incorporarla al catálogo auxiliar como fuente primaria. No se encontró en el registro una declaración propia de licencia que permita extenderle la de otro portal estatal; no se inventa esa licencia ni se añade un nuevo insumo pendiente al componente censal. No se incorpora fotografía, manuscrito ni reproducción de sus metadatos.

`SourceKind` incorpora el tipo bibliográfico que **ya reconocía** `componentDependencies` para distinguir citas de insumos derivados. No se cambió ninguna regla ejecutable de publicación. Una prueba demuestra que la misma fuente NC-SA vuelve a bloquearse si una capa la declara como insumo. Las fuentes institucionales siguen siendo D; ningún `pending` se transforma por conveniencia.

## Recuperación territorial

- **21 visuales:** cada símbolo cita la cobertura/localización efectiva del acontecimiento; T31 cita la sede de su entidad. El generador comprueba fecha, ancla, fuentes o ficha editorial 5D existente, y separa el respaldo histórico de la selección editorial del símbolo. Se conservan todas las advertencias de precisión y `esCampoDeBatalla:false`.
- **5 expediciones:** se copian origen, región, período, fuentes y limitaciones de `history.expeditions`; se exige `route:none`. Se explicita una decisión esquemática sin convertir esas regiones en un itinerario. Caboto/García conserva la dependencia de ambos acontecimientos.
- **2 organizaciones:** Córdoba y Salta cotejan sede e inicio/fin contra sus entidades en `event:6S:T10`. No se alteran vigencias, coordenadas ni reservas sobre instalación efectiva.
- **2 conexiones:** se recuperan por el mecanismo existente, al quedar sus extremos aprobables. Las relaciones R11/R13 y los acontecimientos T13/T15 permanecen intactos. Una prueba retira T10 y verifica que esas conexiones vuelven a excluirse: no se habilitan vínculos globalmente.
- Ningún ID del bloque de 30 quedó sin recuperar. El resto de 51 permanece fuera de alcance. Cero aprobaciones por hash nuevas; no se altera `declaracionPublica` ni las seis retenciones.

### IDs recuperados

Visuales: `visual:6D:h04-mayo`, `visual:6F:bandera-belgrano-rosario-1812`, `visual:6D:h07-exodo`, `visual:6D:h08-tucuman`, `visual:6D:h10-san-lorenzo`, `visual:6D:h11-salta`, `visual:6D:h12-reveses`, `visual:6D:h16-congreso`, `visual:6D:h17-independencia`, `visual:6D:h19-andes`, `visual:6D:h20-maipu`, `visual:5D:pacto-pilar-1820`, `visual:6D:h22-autonomias`, `visual:6D:h25-pacto-federal`, `visual:5D:acuerdo-san-nicolas-1852`, `visual:6D:h28-dos-organizaciones`, `visual:5D:constitucion-1853`, `visual:6S:T31`, `visual:5D:pacto-flores-1859`, `visual:6D:h30-pavon-mitre`, `visual:6E:g0528`.

Expediciones: `expedicion:solis-1516`, `expedicion:magallanes-1520`, `expedicion:caboto-garcia-1526-1530`, `expedicion:almagro-1535-1536`, `expedicion:rojas-1543-1546`.

Organizaciones: `organizacion:6S:E-I-CBA`, `organizacion:6S:E-I-SALTA`.

Conexiones: `conexion:separacion-cuyo-1813`, `conexion:division-tucuman-1814`.

## Validación focalizada

- `npm run typecheck` desde `frontend`: correcto. Los primeros intentos señalaron declaraciones `.d.mts` incompletas y un fixture de prueba mal tipado; corregidos sin modificar reglas de ejecución. Un intento desde la raíz no encontró `package.json`; la ejecución válida se realizó en `frontend`.
- `npm run test -- tests/e20-territorios-30.test.ts tests/e20-periodos.test.ts tests/e19-f6b-publicacion.test.ts tests/e18-mapa-territorios.test.ts`: **46 aprobadas**, cero fallos.
- `npm run test -- tests/e20-validaciones.test.tsx tests/data-integrity.test.ts tests/contract.test.ts -t 'no convierte los diez cortes|los períodos anteriores a 1869|nada se eleva|acepta el paquete real'`: **4 aprobadas**; 65 no ejecutadas por filtro, no omisiones nuevas.
- Caso añadido después, `npm run test -- tests/e20-periodos.test.ts -t 'permite citar Trujillo'`: **1 aprobada**; 10 ya cubiertas no ejecutadas por filtro. Tras conservar la ficha de 1816 como candidata solo en el informe, se ejecutó nuevamente el archivo de períodos: **11 aprobadas**. **Total: 51 casos distintos aprobados**. Sin suite completa ni repetición de las 186 pruebas anteriores.
- Regeneración limitada a `node frontend/scripts/build-territorios-historicos.mjs` y `ATLAS_DATA_DIR=../data/derived/fase5b/baseline-3b npm run sync` desde `frontend`. Sync conserva archivos idénticos; solo cambian los catálogos afectados y sus hashes de seguimiento.
- Comprobación de proyección territorial en memoria: componente sin problemas técnicos, 51 registros excluidos. La prueba focal también verifica dependencia por acontecimiento/punto, ausencia de autorizaciones reales y retirada de conexiones sin extremos autorizados. No se ejecutó `publish:check`, build ni despliegue.
- Una regresión de hash semántico respecto de `47e1f28` comprueba que, retirando únicamente la procedencia adaptada de los 28 registros y la lista de insumos del generador, el documento es idéntico: `44504da0ab91b9892ac0ff39a2fe2f97cecb41866bf867866b018b70e676f1cc`. Las conexiones no necesitaron modificación.
- `git diff --check`: correcto. No se cambiaron catálogos editoriales originales, aprobaciones, retenciones ni archivos cartográficos. No se eliminaron ni incorporaron masivamente capturas o archivos previos sin seguimiento.

## Archivos modificados

- `frontend/content/periods.base.json`
- `frontend/content/sources.base.json`
- `frontend/content/territorios-historicos.base.json`
- `frontend/public/data/census/SYNC.json`
- `frontend/public/data/periods.json`
- `frontend/public/data/sources.json`
- `frontend/public/data/territorios/historicos.json`
- `frontend/scripts/build-territorios-historicos.d.mts`
- `frontend/scripts/build-territorios-historicos.mjs`
- `frontend/scripts/lib/estadosPublico.d.mts`
- `frontend/src/domain/types.ts`
- `frontend/tests/data-integrity.test.ts`
- `frontend/tests/e20-periodos.test.ts`
- `frontend/tests/e20-validaciones.test.tsx`
- `frontend/tests/e20-territorios-30.test.ts`
- Este informe: `research/e20/E20-PERIODOS-TERRITORIOS-30.md`.

## Hashes de fuentes y generados afectados

| Archivo | SHA-256 |
|---|---|
| `frontend/content/periods.base.json` | `1068ed35ce3488bf10c4dd18d3861b74d7efead3e07364dfc2c5d5662405eb61` |
| `frontend/content/sources.base.json` | `39bf5e4ebfc18a46aa5fcfd03e5f714eb29c6b9621b4a929f697953ebca0fa2d` |
| `frontend/content/territorios-historicos.base.json` | `6dfefd6c5efd19da43a1749f7c23e8136e1a05ed55326dd485417d9155baf21e` |
| `frontend/public/data/territorios/historicos.json` | `c0789caaef3f945d039b664524b17b61beb5081e29dbe6f230feec56206879ab` |

## Próximo bloqueo de mayor impacto

Completar el respaldo documental compatible de **virreinato e independencia**: ambos siguen bloqueando el componente censal obligatorio. No basta una aprobación por hash para subsanar ese estado. Después deberán tramitarse las aprobaciones expresas de contenido y `declaracionPublica`, que este encargo no autoriza. Los otros 51 registros requieren intervenciones separadas; no se promete que una compilación pública mínima equivalga al atlas completo. Esta intervención queda en un commit local específico; no constituye autorización de publicación.
