# E20 — Cierre de períodos y bloqueo efectivo de publicación

31/10/2026. Base: `71a6c1b`, rama `rescate/e19-interrumpido-20261030`.

## Textos aprobados y estado documental

Se aplicaron **exactamente los cinco textos** de `E20-CARTOGRAFIA-VALIDACIONES.md`, aprobados expresamente por el autor en esta intervención. No se cambiaron fechas, IDs, relaciones temporales ni límites. Se registró la revisión como `Autor del atlas`, `2026-10-31`, sin escribir aprobaciones por hash.

| Período | Estado activo | Evidencia y condición pendiente |
|---|---|---|
| `precolonial` | `validation: validated`, `summaryStatus: validated` | Constitución Nacional, art. 75 inc. 17: fuente primaria A ya registrada. Se conserva el inicio desconocido y la advertencia de que no se delimitan ámbitos indígenas. |
| `colonizacion-temprana` | `pending` / `drafted`; texto aprobado | Dos síntesis del Museo Casa Rosada, ambas institucionales D: «El Fuerte» (1594) e «Historia edilicia» (1595). Se agregó esta última ficha sin elevar su nivel; se usa «a fines del siglo XVI» y se documenta la discrepancia. Falta respaldo primario o académico leído que permita cerrar el estado según el contrato. |
| `virreinato` | `pending` / `drafted`; texto aprobado | Museo Casa Rosada para 1776 y nota institucional para 1810, ambas D. Falta incorporar al catálogo auxiliar evidencia primaria o académica apta para los hitos. La transcripción de la Real Cédula y el estudio de Comadrán Ruiz ya citados en el atlas son candidatos para un cotejo focal; no se da por completada su lectura o autorización por esta aprobación del texto. |
| `independencia` | `pending` / `drafted`; texto aprobado | Notas institucionales D sobre 1810 y 1816. Falta respaldo primario o académico de esos hitos en este catálogo. **«c. 1860» quedó expresamente aprobado como convención editorial aproximada**, sin convertirlo en fecha histórica exacta; no se necesita inventar una fuente para atribuir esa convención a una norma. |
| `actualidad` | `validation: validated`, `summaryStatus: validated` | Constitución Nacional, arts. 1, 121 y 129 (A), y conjunto cartográfico departamental CONICET 11336/149867 (B, clasificación ya existente). Se reemplazó IGN por `conicet-deptos-censales` en las referencias del período. El IGN sigue como candidato de su ranura vacía; no se validan límites oficiales de 2026. |

El criterio no se cambia: `frontend/src/domain/visualContract.ts`, `EVIDENCE_META`, considera A/B publicables y las fuentes institucionales D requieren contraste. La aprobación editorial no convierte una síntesis institucional en documento primario. No se modificaron validadores para dar por cerrados los tres casos. La comprobación focal de referencias ya registradas confirmó que la Real Cédula en Wikisource conserva condiciones por revisar y que las actas capitulares de mayo de 1810 declaran lectura parcial y derechos por verificar; no se trasladaron como evidencia ya cerrada al catálogo auxiliar.

La fuente nueva es [Historia edilicia — Museo Casa Rosada](https://www.argentina.gob.ar/node/445255), apartado «El Fuerte», consultada el 31/10/2026. Se conserva como referencia y paráfrasis, con las condiciones declaradas por Argentina.gob.ar para sus textos y sin reproducir imágenes. Las demás fuentes y sus precauciones proceden del expediente anterior; no se repitió la investigación CEUR-CONICET.

## Comprobación de publicación: una ejecución del control

Comando: `npm run publish:check -- --json`, desde `frontend/`. **Salida 1, `ok: false`**. La orden `check` es de solo lectura. No se ejecutó `build:public`, no se borraron resultados anteriores y no hubo despliegue.

Los cuatro bloqueos globales informados fueron:

1. Registro de aprobaciones vacío.
2. Falta aprobar el componente obligatorio `component:censos`.
3. Falta aprobar al menos una escena con sus alcances y reconocimientos completos.
4. Falta `declaracionPublica` del autor.

La inspección focal de los componentes del mismo contenido explica un impedimento previo a esas aprobaciones: **`component:censos` contiene `periods.json` con `validation.status: pending` en los tres períodos indicados arriba**. Su único problema de contenido es `periods.json: marcador de contenido de revisión /"pending"/`. Una aprobación por hash no puede subsanar ese problema. Los otros seis componentes no presentan problemas automáticos propios en esta evaluación; los derechos CEUR-CONICET aceptados en el bloque anterior no vuelven a figurar como pendientes.

No se detectó un fallo técnico nuevo de ejecución. Esto no acredita universalmente los derechos de todo material de investigación: siguen vigentes las reservas sobre antecedentes de la cartografía y las condiciones de cada unidad.

### Compilación autorizada frente a atlas completo

La proyección existente de `component:territorios-historicos` conserva **81 registros sin versión aprobable**. Entre sus motivos hay fechas citadas desde propuestas internas que no son unidades aprobables: por ejemplo, el fin de ubicación de Santiago del Estero, Mendoza y San Juan remite a «1516-1600». No se editaron esos registros ni se suavizaron las reglas. La compuerta los excluye: es una protección efectiva, pero impide prometer que el build público tendrá toda la cobertura visual de revisión.

La acción mínima para recuperar esos registros será resolver sus procedencias y dependencias con evidencia efectiva, por registro, antes de aprobar sus versiones finales. No basta aprobar el componente padre. Se documenta el bloqueo; no se inicia ese trabajo en esta intervención ni se genera otra matriz de los registros.

Las **seis retenciones** siguen siendo exclusiones legítimas, no errores a corregir. Los prototipos y archivos internos de revisión excluidos por `NEVER_PUBLIC_FILES` tampoco deben promoverse para conseguir un build. El control actual informa seis unidades retenidas y cero aprobadas. No se revisaron de nuevo sus contenidos ni los reconocimientos individuales.

## Camino mínimo, por dependencia

1. **Completar la evidencia de los tres períodos pendientes**: fuentes primarias/académicas pertinentes, lectura documentada, referencias y condiciones de uso; después cerrar legítimamente sus validaciones y regenerar con `sync`. No eliminar períodos ni sustituir `pending` por otro estado para eludir la compuerta.
2. **Resolver la cobertura pública requerida de los 81 registros territoriales sin versión aprobable** si se pretende publicar la experiencia completa. Corregir únicamente las procedencias/dependencias que puedan sustentarse, sin inventar fechas ni derechos; conservar las restricciones legítimas. Es distinto de conseguir una compilación mínima.
3. **Aprobación real por hash del contenido final y sus dependencias**, empezando por `component:censos`, escenas y componentes necesarios para la experiencia. Los alcances incluyen historia, derechos y publicación; el texto de esta instrucción no los autoriza masivamente. Mantener las seis retenciones. Sin esto no hay paquete autorizado, aunque los metadatos sean correctos.
4. **Redactar y aprobar `declaracionPublica`**: alcance real, límites de reconstrucción y reservas. Hoy está vacía.
5. **Ejecutar posteriormente el build público filtrado y su inspección** sobre el conjunto realmente autorizado. Esta intervención solo certifica el bloqueo actual; no afirma que composición, compilación e inspección final hayan pasado.
6. **GitHub / Netlify**, después del cierre anterior: `origin` apunta a GitHub; no se verificaron visibilidad privada, permisos remotos ni configuración del servicio. La configuración necesaria es directorio base `frontend`, comando `npm run build:public` y salida `dist-public` relativa a esa base. El servicio necesita acceso al repositorio privado e instalar las dependencias de compilación. No se sustituye por `presentacion` ni por `npm run build`. El entorno local comprobado usa Node `v18.19.1`; no se afirma haber reproducido el entorno remoto. Sin push ni cambios de configuración en esta tarea.

## Pruebas y archivos

- `npm run typecheck`: correcto.
- `ATLAS_DATA_DIR=../data/derived/fase5b/baseline-3b npm run sync`: regeneró las salidas pertinentes mediante el generador existente; solo cambiaron `periods.json`, `sources.json` y `census/SYNC.json`.
- Pruebas: `npm run test -- tests/e20-periodos.test.ts tests/e20-validaciones.test.tsx tests/data-integrity.test.ts tests/contract.test.ts -t 'E20: cinco textos aprobados|no convierte los diez cortes|los períodos anteriores a 1869|nada se eleva|acepta el paquete real'`: **14 aprobadas**, incluidas **10 nuevas**. Otras 65 quedaron sin ejecutar por el filtro de esta orden; no son omisiones nuevas ni se repitieron las 186 pruebas anteriores.
- `git diff --check`: correcto.

Archivos del bloque:

- Fuentes: `frontend/content/periods.base.json`, `frontend/content/sources.base.json`.
- Generación y trazabilidad: `frontend/scripts/sync-data.mjs`; `frontend/public/data/periods.json`, `frontend/public/data/sources.json`, `frontend/public/data/census/SYNC.json`.
- Pruebas: `frontend/tests/e20-periodos.test.ts`, `frontend/tests/e20-validaciones.test.tsx`, `frontend/tests/data-integrity.test.ts`. Las expectativas anteriores se ajustan únicamente a los dos cierres ahora expresamente autorizados y respaldados.
- Este informe: `research/e20/E20-CIERRE-PERIODOS-PUBLICACION.md`.

No se alteraron cartografías, capas, epílogo, escenas, acontecimientos, retenciones ni aprobaciones por hash; comprobado por las rutas de Git, sin otra lectura de sus contenidos. No se reexaminaron las capturas. Los 2.086 archivos previamente sin seguimiento se conservaron fuera del commit. El commit local registra este bloque y no autoriza publicación.
