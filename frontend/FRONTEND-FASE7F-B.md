# Fase 7F-B — Biblioteca de fuentes y citas interactivas

## 1. Base y alcance

Implementación en la rama `fase-7f-bibliografia`, worktree independiente
`/home/bucci/Proyectos/un-territorio-en-el-tiempo-7f-bibliografia`, desde
`05bb89162d1a1bee2113232da5332ba3980db958` (`integracion-7-i1`).
Se comprobó la base limpia antes de crear la rama. No se modificaron el worktree
integrado, `main`, los catálogos originales, las geometrías ni el ledger.
No se iniciaron otras fases ni se transfirió contenido a servicios externos.

Se leyó el inventario 7F-A: sus 18 apartados, las 406 fichas y los 989 bloques JSON
del informe completo se procesaron localmente; no se importó ese informe en la
aplicación. Se consultaron el informe G0 y el grafo existente mediante
`explain 'RefSources()'`, `affected 'buildInventory()' --depth 2`, `explain 'SourceList()'`
y las relaciones de `componentDependencies()` y `SourceEntry`. Después se leyó
el código real y los contratos 6P/7P-B. No se regeneró ni modificó el grafo global.

## 2. Arquitectura del catálogo

- `src/bibliography/identities.mjs`: registro explícito de identidad, código y
  aliases técnicos; no contiene una segunda copia de los textos bibliográficos.
- `src/bibliography/catalog.mjs`: resolver puro compartido por navegador,
  inventario 6P, compositor y validador público. Deriva la biblioteca de los
  manifiestos y catálogos que la aplicación ya ha cargado. No hace peticiones HTTP.
- `src/bibliography/catalog.d.mts`: contrato de entradas, manifestaciones y usos.
- `src/bibliography/Bibliography.tsx`: proveedor, cita, vista previa y biblioteca.
- `scripts/check-bibliography.mjs`: inventario reproducible y pendientes humanos.

Cada entrada tiene identidad, código, tipo, manifestaciones y usos. Cada
manifestación conserva su identificador de origen, referencia íntegra, autor,
fecha, URL/DOI, licencia, atribución, adaptaciones, cautelas, estado documental,
edición y otros metadatos disponibles. Cada uso conserva por separado la unidad,
sus páginas/artículos/secciones y la nota de lectura. Un campo ausente sigue
ausente: no se infiere el año de una ley, ni el autor de un dominio o apellido.
Únicamente se transcriben autor y año cuando la cita original tiene la sintaxis
bibliográfica explícita `Apellido, ... (AAAA).`; se declara esa procedencia.

El resolver no cambia los archivos históricos. Los catálogos existentes siguen
siendo la única fuente editable de esos metadatos. La agrupación comparte la obra,
pero no mezcla derechos, ediciones ni localizadores de manifestaciones distintas.

## 3. Identificadores y estabilidad

Los códigos de 7F-A se fijan explícitamente; ordenar, insertar o filtrar entradas
no los renumera. Tipos: `HIS`, `LEG`, `GEO`, `CEN`, `ARQ`, `DAT`, `INT`.
Los identificadores `6P`, de escenas y de recursos mantienen su significado.
Un código bibliográfico no es una aprobación ni un sustituto del ID editorial.

La ley 1532 conserva **LEG-002**, correspondiente al inventario real; el
LEG-001 del ejemplo de la consigna era ilustrativo y pertenece a otra obra.
Los aliases `editorial:*` y su proyección pública `5D:*` resuelven la misma
identidad. Se rechazan colisiones de código, identidad o alias.

Ancla DOM: `fuente-LEG-002`. Enlace navegable:
`#h=s14&fuente=LEG-002` (se mantiene también `#p=...` para censos).
El parámetro `fuente` amplía el hash existente sin sustituir sus rutas históricas.

## 4. Fuentes migradas y duplicados

La vista integrada deriva **201 identidades**, **193 códigos**, **256 aliases**,
**1056 relaciones** (724 usos directos y 332 asociaciones de escena) y **17 entradas con más de una manifestación**.
El registro tiene 271 aliases porque incluye 15 proyecciones públicas `5D:*`
que no están simultáneamente en el catálogo de revisión.

Incluye fuentes generales y censales, catálogo editorial, citas narrativas,
localizaciones del Barco y sitios indígenas, recursos de 6O, cinco recursos
Natural Earth y 36 procedencias de cámara. Estas últimas conservan atribución,
método y precisión por punto; no se copian coordenadas al catálogo bibliográfico.

Las correspondencias compartidas de 7F-A incluyen ley 1532, Constitución de
1853, Acuerdo de San Nicolás, GeoRef, OpenStreetMap y fichas UNESCO. Cada recurso
y su licencia siguen visibles por separado. Las 17 agrupaciones exactas están
en `docs/fase7fb-pendientes.json`, clave `consolidated`. La agrupación técnica no
constituye un cotejo documental nuevo de las correspondencias de 7F-A.

## 5. Referencias pendientes y revisión humana

[Inventario separado](docs/fase7fb-pendientes.json), generado por el comprobador.

No se inventó un código de obra para:

- `6D:morales-afro`, `6D:mujeres-independencia`, `6D:ternavasio-mujeres`.
- `lugares:igareta`, `lugares:doucet`, `lugares:castiglione`,
  `lugares:levillier-fortuny`, `lugares:autores-margen-dulce`.

La interfaz conserva «Referencia pendiente» con acceso a su ficha incompleta.
Hay **27 entradas con advertencias estructurales** y **14 manifestaciones
ausentes/desalineadas**: los diez registros 6C ya inventariados y cuatro fichas
marcadas como ausentes, incluido el problema de enrutamiento `6S:S47`.
En las 256 manifestaciones, **160 no consignan autor separado** y **251 no
consignan fecha documental separada**. La referencia original se conserva aunque
contenga información no normalizada en esos campos; no se presenta como validada.

Se requiere revisión humana para completar esas fichas, confirmar equivalencias,
localizadores, licencias y apoyo de cada afirmación. Los resultados HTTP de 7F-A
solo prueban disponibilidad observada: no prueban respaldo histórico ni derechos.
La metodología interna se identifica expresamente; los informes de agentes no
se convierten en fuentes históricas públicas. No se hizo una revisión jurídica.

## 6. Interacciones de escritorio y móvil

En las escenas se muestran botones como `[HIS-002]`. Hover real de ratón y foco
de teclado muestran una vista previa textual con referencia específica, sin URL
ni segundo botón. Se cierra al retirar el cursor. Es un portal con posición fija:
no modifica el tamaño de la escena. Clic, Enter y Espacio abren la biblioteca.

Un evento táctil abre una tarjeta modal con código, título abreviado, autor,
fecha y referencia específica. «Ver fuente completa» lleva a la misma ficha.
Se puede cerrar fuera, mediante un botón accesible o Escape. Los dispositivos
híbridos distinguen el tipo de puntero real; no se simula hover táctil.

La biblioteca presenta Código–Descripción–Enlace en escritorio y fichas verticales
en móvil. Busca por código, título y autor/institución, sin distinguir acentos,
y filtra por tipo. Una navegación directa restablece búsqueda y filtros antes
de desplazar, enfocar y resaltar la entrada exacta. La manifestación desde la que
se llegó se abre automáticamente y se muestra el localizador de esa cita.

La biblioteca mantiene montados la escena, el SVG y el cajón anteriores.
«Volver al mapa» restaura hash, scroll y foco. Su cabecera permanece visible al
desplazarse. Los diálogos confinan Tab y aíslan la navegación del mapa con `inert`;
las flechas dentro de la biblioteca no cambian de escena. Los controles tienen
un mínimo de 44 px. La tarjeta deja espacio inferior libre y admite scroll propio.

Los enlaces externos aparecen en las fichas, con `noopener noreferrer`. Se
descartan esquemas ejecutables, credenciales y hosts privados. Un archivo relativo
del paquete público solo es enlazable como tal: 7P-B sigue comprobando existencia,
propietario, hash y aprobación; una ruta `research/`, del sistema o con traversal
no pasa a ser una fuente pública. Créditos, condiciones de atribución, nivel de evidencia y advertencias de licencia
se conservan junto al mapa y sus componentes. Los códigos sustituyen la referencia larga; no sustituyen los avisos de derechos.

## 7. Integración con 6P y publicación

Se conservan **295 unidades**, sus dependencias y los seis reconocimientos globales
6I de las escenas. Las asociaciones de escena orientan la consulta; una cita pertenece a la unidad que realmente la muestra. Aprobar una escena no aprueba los acontecimientos asociados ni incorpora sus fuentes excluidas. `buildInventory()` incorpora la ficha/código y los localizadores
utilizados a la huella de cada unidad: cambiar solo la bibliografía invalida una
aprobación anterior de sus usos. No se crean unidades ni aprobaciones nuevas.

El compositor deriva y valida la biblioteca desde los archivos efectivamente
aprobados, nunca desde el catálogo completo de revisión. Conserva además las
fuentes de evidencias históricas anidadas de un acontecimiento aprobado; no copia
las de acontecimientos excluidos. Las referencias inexistentes se detectan en
inventario, composición y validación pública. Las fichas ausentes/desalineadas se pueden consultar con advertencias en revisión y bloquean sus unidades citantes en modo público. Los archivos relativos necesitan un propietario aprobado y deben estar presentes en la composición. Los errores de catálogo no saltan
los controles: se registran como problemas que bloquean las unidades.

Los validadores y el escáner 7P-B conservan sus controles. La biblioteca no
autoriza licencias ni vuelve publicables los datos. El ledger real conserva cero
aprobaciones y declaración vacía. SHA-256 de `content/aprobaciones.json`:
`d2d5317ffe9a410b5633a927996c0c5dd33604d5685f50451a4711876ccec591`.

Los positivos públicos se compilan con Vite y se inspeccionan exclusivamente en
copias temporales, con fuentes/estados/aprobaciones sintéticos. No se modifican
los catálogos o el registro real para lograr esos positivos.

## 8. Pruebas ejecutadas

RESULTADOS_PENDIENTES

Las expectativas anteriores de enlaces externos en escena se adaptaron al nuevo
recorrido código → ficha → enlace; se mantienen las aserciones históricas, de
licencia, foco y exclusión, y se agrega la comprobación del destino exacto.
No se rebajaron umbrales de rendimiento, validadores ni tiempos de prueba.

Incidencias heredadas del informe de integración: `sync:check` rechaza marcadores
y categorías censales del paquete existente; el E2E histórico 6M tiene cuatro
expectativas antiguas y se interrumpe con el selector obsoleto de Ibatín. No se
modificaron esos scripts, sus validadores ni sus datos para encubrirlos. Los tests
unitarios de 6M y las baterías vigentes son comprobaciones distintas.

## 9. Capturas

Capturas locales reproducibles en `docs/capturas-7fb/`:

- `01-hover-desktop.png`, `02-biblioteca-desktop.png` (1440×900).
- `03-preview-390.png`, `04-biblioteca-390.png` (390×844).
- `03-preview-320.png`, `04-biblioteca-320.png` (320×640).

Las capturas se conservan localmente en directorios ignorados, como en las fases
previas; no se incluyen documentos ni capturas de investigación en el bundle.
Las baterías de regresión tienen sus propias capturas en `docs/capturas-7fb-regresiones/`.

## 10. Rendimiento

RENDIMIENTO_PENDIENTE

No se consultan servicios bibliográficos al pasar el cursor ni al abrir una ficha.
El catálogo se resuelve una vez por cambio de datos/manifestación geográfica con
`useMemo`; el grafo G0 no se distribuye ni se carga en el navegador.

## 11. Problemas no resueltos y límites

- Las fuentes incompletas anteriores permanecen pendientes. No se reconstruyeron
  metadatos ni se alteraron afirmaciones para acomodarlas al catálogo.
- La centralización no prueba validez histórica, bibliográfica o legal.
- El grafo G0 corresponde a la base integrada; todavía no incluye este cambio.
  Sus autoaristas y dependencias dinámicas requieren lectura del código real.
- No se efectuó el rediseño móvil general: solo los ajustes necesarios para el
  acceso bibliográfico, tarjetas y cabecera a 320 px.
- La publicación real permanece bloqueada; una compilación sintética positiva
  no constituye autorización para publicar el proyecto.

## 12. Incorporar fuentes y reproducir la inspección

1. Añadir o corregir la referencia en su catálogo original, con evidencia y
   localizador, conservando el ID técnico. No editar metadatos en dos sitios.
2. Comprobar si la obra ya tiene identidad. Añadir el alias pertinente sin mezclar
   ediciones o condiciones de derechos. Si es nueva, reservar explícitamente un
   código libre de su tipo en `identities.mjs`; nunca calcularlo por posición.
3. Mantener la página/sección en cada uso. No sustituir una cita precisa por la
   ficha genérica de la obra. Declarar los campos desconocidos como ausentes.
4. Ejecutar el comprobador, las pruebas y los controles editoriales. Un cambio
   bibliográfico altera las huellas de las unidades que lo utilizan: exige nueva
   revisión humana y, cuando corresponda, aprobación 6P explícita.
5. Actualizar G0 por separado sobre el nuevo commit mediante el procedimiento
   documentado en su README, con las mismas exclusiones locales; no durante una
   edición incompleta. La aplicación no necesita Graphify para ejecutarse.

```sh
cd /home/bucci/Proyectos/un-territorio-en-el-tiempo-7f-bibliografia/frontend
node scripts/check-bibliography.mjs --report docs/fase7fb-pendientes.json
npm run typecheck
npm test -- --maxWorkers=1 --minWorkers=1
npm run build
npm run inspect:dist
npm run publish:check  # debe seguir bloqueando con el ledger real vacío
npm run dev -- --host 127.0.0.1 --port 5174 --strictPort
```

Con el servidor iniciado, en otra terminal:

```sh
BASE_URL=http://127.0.0.1:5174/ npm run e2e:fase7fb
```

Inspección local: `http://127.0.0.1:5174/#h=s14`.
Acceso directo de ejemplo: `http://127.0.0.1:5174/#h=s14&fuente=LEG-002`.
No se hace push, merge ni despliegue.
