# Un territorio en el tiempo: cómo se formó la Argentina

Atlas histórico interactivo que busca representar la formación del territorio argentino, desde las sociedades indígenas anteriores a la colonización hasta la actualidad. Un mapa cambia al recorrer una línea de tiempo, con un panel de contexto, capas separadas según su naturaleza histórica y la procedencia consultable de cada dato.

> **Estado: en desarrollo.** El contenido está en revisión histórica humana y **no está aprobado para publicación**. No es un atlas históricamente completo. La demostración pública está pendiente: todavía no hay un sitio publicado.

## Objetivos

- **Educativo:** ayudar a comprender cómo se consolidó el territorio argentino, sus jurisdicciones y sus cambios a lo largo del tiempo, distinguiendo siempre qué está documentado y qué es una reconstrucción.
- **Visualización histórica:** mostrar la evolución territorial en un mapa que se recorre como una historia, sin presentar reconstrucciones como si fueran fronteras de su época.

## Qué funciona hoy

Funciones implementadas en `main`, todas con contenido provisional y en revisión:

- **Recorrido de historia territorial:** portada, 7 capítulos con 20 escenas principales y 10 escenas anidadas (entre ellas, el recorrido sobre Malvinas), sobre un mapa a pantalla completa, con modo guiado y modo libre.
- **Divisiones censales 1869–2010:** diez cortes del territorio como modo complementario. Son reconstrucciones retrospectivas, no fronteras de la época.
- **Límites provinciales actuales** como referencia para la historia y los censos, marcados como aproximados.
- **Acontecimientos documentados**, con fecha, fuente y grado de certeza. Un acontecimiento sin ubicación documentada no se dibuja.
- **Contenido cultural opcional:** tres campeonatos mundiales de fútbol, presentados como contenido complementario.
- **Recursos documentales:** un facsímil de época de 1855 consultable en la vista de revisión, y una ficha de evidencia de un asentamiento agrícola sin ubicación en el mapa.
- **Procedencia y fuentes** consultables desde la interfaz.
- **Separación entre revisión y publicación:** la vista local muestra todo el contenido rotulado como provisional; la compilación pública solo puede incluir lo que el autor apruebe unidad por unidad.

## En desarrollo y pendiente

- **Visor único (mapa temporal unificado):** un mapa que integre historia, censos, jurisdicciones y acontecimientos en una sola vista. Los contratos de datos están en la rama experimental `fase-6q`, todavía sin integrar a la interfaz de `main`.
- **Compilación pública:** el build público está bloqueado a propósito. Se habilitará solo con aprobaciones del autor, registradas en `frontend/content/aprobaciones.json`.
- **Demostración pública:** pendiente de aprobación del contenido. No hay un sitio publicado.
- **Presencia indígena:** existe solo como prototipo visual interno, apagado por defecto y excluido de cualquier compilación pública. No es evidencia histórica ni representa territorios indígenas.

## Limitaciones y verificaciones pendientes

- Los cortes censales son **reconstrucciones retrospectivas**, simplificadas para la web. No prueban control efectivo del territorio ni representan fronteras de la época.
- En los cortes de 1960 y 1970 el visor **no dibuja la forma de D.E. 21** (la simplificación web la había deformado gravemente y no se pudo corregir sin solapar a sus vecinos); sigue consultable como registro. La isla Martín García se dibuja con una geometría corregida localmente (1869, 1895 y 1960). Detalle en `research/e11/INFORME-E11-F.md`.
- Antes de 1869 no hay cartografía en el visor: esos períodos se muestran como narrativos, con la leyenda «Cartografía pendiente de validación».
- Las fundaciones coloniales de Ciudad del Barco y Santiago del Estero se documentan en la investigación del repositorio (`research/`). Ciudad del Barco todavía no figura en los datos que carga el visor.
- La **cadena completa de derechos** de los cortes censales no está acreditada. La licencia del productor (CC BY 2.5 AR) no prueba por sí sola la autorización de cada insumo previo. El detalle está en `data/LICENCIAS.md`.
- Los textos, los hechos y las atribuciones requieren revisión histórica humana antes de cualquier publicación.
- La aprobación de publicación del contenido sigue pendiente. Este repositorio no implica autorización de publicación.

## Fuentes y procedencia

- **Cortes censales 1869–2010:** base cartográfica de departamentos del CEUR-CONICET (Rodríguez, G. M., 2022; v. 2026v2), handle `11336/149867`, licencia CC BY 2.5 AR. Las transformaciones aplicadas están documentadas en `data/derived/fase5b/baseline-3b/LICENCIAS.md`.
- **Límites provinciales actuales:** derivados de la base censal de 2010, sin geometría nueva.
- **Investigación de fuentes** (`research/`): incluye fuentes de licencia abierta verificadas y fuentes con permisos restringidos o no acreditados, documentadas caso por caso en `research/cartografia-abierta/licencias-verificadas.md` y en las auditorías de cada carpeta.

Cada registro conserva fuente, licencia, incertidumbre y estado de validación.

## Materiales excluidos del repositorio

Por condiciones de redistribución no acreditadas, este repositorio **no contiene**:

- reproducciones de páginas web de terceros (portales de ANIDA, INDEC, IPUMS y GADM);
- configuraciones y metadatos de servicios de ANIDA y su texto;
- tablas de atributos derivadas de IPUMS (1970 y 1980) y del INDEC 2022.

Conservan los registros de auditoría y las referencias a sus fuentes. La aplicación se compila y se prueba sin estos materiales. Para recuperarlos con fines de investigación, obténganse desde su fuente original y verifíquese su SHA-256 con la documentación de procedencia de cada carpeta.

## Tecnologías

React 18 · TypeScript · Vite · D3 (`d3-geo`, `d3-selection`, `d3-zoom`) · SVG · JSON y GeoJSON estáticos. Tipografía Cormorant Garamond (SIL OFL 1.1, autoalojada). Pruebas con Vitest, Testing Library y axe-core; pruebas de navegador con puppeteer-core.

## Instalación y ejecución

Requiere Node.js 18 o superior.

```bash
cd frontend
npm ci
npm run dev        # servidor de desarrollo
npm test           # pruebas unitarias
npm run typecheck  # TypeScript
npm run build      # genera la vista local de revisión en dist/
```

La lista completa de comandos (sincronización de datos, verificación del build, pruebas de navegador y del mecanismo de publicación) está en [`frontend/README.md`](frontend/README.md).

## Estructura del repositorio

```
frontend/   aplicación web (Vite, React, TypeScript y D3)
data/       datos fuente, scripts de procesamiento y manifiestos de procedencia
research/   investigaciones y fuentes documentales, organizadas por línea de trabajo
```

## Ramas

- `main`: versión estable en desarrollo.
- `fase-6q`: rama experimental del mapa temporal unificado. No está fusionada con `main`.

## Licencia

Pendiente de definir para el código propio. Los datos de terceros conservan sus licencias de origen, indicadas en `data/LICENCIAS.md` y en los archivos de atribución de cada conjunto.
