# R2-C / E8-S — Primera entrega de símbolos históricos

Fecha: 26/10/2026. Repositorio: `/home/bucci/Proyectos/un-territorio-en-el-tiempo-migracion-04`, rama `integracion-7-i2`, HEAD `a3c365d2b5acec669e5a1c85d4acd335106f1603`.

Estado: catálogo y componente independientes preparados para revisión. La conexión final con la narrativa y la aprobación pública continúan pendientes.

## Recuperación de antecedentes

Se revisó primero el informe completo `B-banderas.md` del Agente B, restaurado en `privado-20261026/informes/codex/atlas-handoff-20261025/`, y la investigación de `research/ampliacion-concurso/6F-simbolos-cultura/`. La curaduría sigue las distinciones de B entre acto, entidad, uso, variante, objeto y archivo gráfico; no parte de una colección nueva sin contexto.

Se comprobaron los contratos existentes: los símbolos del relato conservan `imagenDisponible: false`, la proyección pública no admite esas imágenes y el registro real de aprobaciones está vacío. No se modificó ninguno de esos contratos.

## Selección: ocho fichas, cuatro imágenes

| Ficha | Entidad y período documentado | Recurso incorporado |
|---|---|---|
| Rosario 1812 | Belgrano y fuerzas revolucionarias; acto del 27/02/1812 | Referencia documental; diseño exacto no resuelto |
| Libertad Civil | Cabildo y población de Jujuy; entrega del 25/05/1813 y reconocimiento nacional posterior | Referencia documental; cotejo gráfico pendiente |
| Sello de la Asamblea | Asamblea y Ejecutivo; orden del 12/03/1813 | Referencia documental; falta un facsímil fechado y reutilizable |
| Ejército de los Andes | Ejército; jura del 05/01/1817 | Foto de una réplica, explícitamente identificada |
| Macha, Sucre | Textil atribuido a las campañas de Belgrano; fecha y uso exactos desconocidos | Foto contextual del objeto conservado; comparación opcional |
| Pabellón naval de 1785 | Real Armada; disposición del 28/05/1785 | Reproducción digital moderna documentada |
| Obligado 1845 | Pieza del dispositivo defensivo confederal | Referencia documental; derechos fotográficos individuales pendientes |
| Buenos Aires 1997 | Provincia; elección, ley y ceremonia diferenciadas | Representación digital del diseño de 1997 |

La selección no convierte estos símbolos en banderas territoriales universales. El componente requiere un acontecimiento o documento con fecha específica; las propuestas de escenas no son asociaciones automáticas. El año amplio de la campaña de los Andes no basta: la tarjeta se ofrece como referencia explícita a su jura. La ficha bonaerense utiliza la publicación de la ley como contexto documental y nunca se asigna al Estado de Buenos Aires de 1852–1861.

### Archivos y licencias individuales

| Imagen | Autoría | Licencia elegida |
|---|---|---|
| `andes-replica.webp` | ALE!, fotografía de 2005 de una réplica en la Catedral de Buenos Aires | CC BY 2.5 |
| `macha-sucre.webp` | Nsimean; ficha con carga histórica de Lsimean, fotografía de 2012 | CC BY-SA 3.0 |
| `naval-1785.svg` | Ignaciogavira, HansenBCN y diseños de SanchoPanzaXXI | CC BY-SA 3.0 |
| `buenos-aires-1997.svg` | Gorivero, vector; diseñadores acreditados en la ficha | CC BY 4.0 |

Los enlaces individuales, sus versiones consultadas, el archivo directo, las fuentes institucionales, las condiciones, los hashes y las dimensiones constan en [catalog.json](../../frontend/src/symbols/catalog.json). El expediente detallado está en [FUENTES-Y-DERECHOS.md](FUENTES-Y-DERECHOS.md).

Las dos fotos se redujeron proporcionalmente y convirtieron a WebP, sin recortes, retoque, corrección de color ni IA. Los SVG se conservan byte por byte. Los cuatro recursos suman **356.371 bytes** y se solicitan únicamente al mostrar una ficha de revisión. No se instaló ninguna dependencia ni se modificó el lockfile.

Los originales y las copias de las fichas consultadas, con evidencia de licencia y recetas de transformación, se conservan fuera de Git en:

`/home/bucci/.local/share/un-territorio-en-el-tiempo-migracion-04/e8-s/`

### Exclusiones y reservas

No se incorporaron el SVG de los Andes con fecha/procedencia inconsistentes, el SVG nacional con etiquetas de dominio público inadecuadamente mezcladas ni el de Libertad Civil con fidelidad al patrón sin cerrar. No se descargaron para integrar fotografías de Télam sobre Obligado. Tampoco se asignaron plantillas de Borgoña, variantes artiguistas o santafesinas sin expediente suficiente, banderas prehispánicas no acreditadas ni una bandera exclusiva del Estado de Buenos Aires inventada a partir de la de 1997.

Macha conserva la distinción entre las dos piezas y su incertidumbre. La foto de Sucre tiene reflejos y una lectura parcial del textil; se usa como evidencia contextual y no como patrón para reconstruirlo. La foto de los Andes siempre se rotula como réplica. Las imágenes digitales siempre se identifican como representaciones modernas.

## Implementación y conexión pendiente

Se añadieron únicamente:

- `frontend/src/symbols/`: modelo, catálogo, validador, selector temporal, `HistoricalSymbolCard`, CSS propio, cargador de revisión y cuatro imágenes.
- `frontend/tests/e8s-symbols.test.tsx`.
- `research/e8-s/`: fuentes, este informe y [documentación de integración](INTEGRACION.md).

La tarjeta muestra nombre, entidad, período, contexto, imagen cuando corresponde, naturaleza de la representación, autor, licencia, fuente y reservas. Usa encabezado accesible, textos alternativos descriptivos, dimensiones explícitas, carga diferida, disclosure nativo para procedencia y recuperación si falla una imagen. No crea marcadores ni modifica el mapa.

Los puntos propuestos son las fichas de `6F:bandera-belgrano-rosario-1812`, `6F:sello-asamblea-1813` y una referencia a la jura junto a `6D:h19-andes`; Libertad Civil, Macha y Obligado tienen propuestas documentales en `s07`/`s11`. Naval y Buenos Aires requieren acordar primero un contexto narrativo específico. Se verificó que los identificadores existentes sean reales.

No se editaron `Story`, `StoryMap`, `Rail`, el epílogo, sus estilos compartidos ni los adaptadores temporales. El árbol ya contenía cambios paralelos de Claude; siguen presentes y esta entrega no los revierte ni los incorpora como propios. No hubo commit, push ni despliegue.

La fixture local ignorada puede revisarse en `http://127.0.0.1:5199/e8s-review.local/index.html`. Sirve para evaluar las tarjetas antes de montarlas en los paneles del relato; no es una nueva colección del producto ni una entrada de compilación del atlas. La integración final se realizará después de revisar ambas entregas.

## Validación final

- TypeScript: correcto.
- Pruebas focales: **21/21 casos correctos**.
- Guardas: fecha/entidad equivocadas, fechas desconocidas o solo solapadas, comparación de Macha explícita, derechos pendientes, licencia ajena, crédito/fuente/hash ausentes y material IA rechazados.
- Integridad: hashes y tamaños de los cuatro binarios correctos; archivos SVG sin modificaciones; presupuesto total inferior a 512 KiB.
- Componente: naturaleza y créditos persistentes, fechas ajenas rechazadas, audiencia pública vacía, cambio de ficha sin mostrar la imagen anterior y recuperación ante error.
- Accesibilidad: axe en jsdom; Chrome a **1440 y 390 px**, con comprobaciones WCAG 2 A/AA sin infracciones detectadas, sin desbordamiento horizontal ni errores JavaScript.
- Compilación pública sintética con staging vacío: **cero imágenes y cero cargadores de revisión empaquetados**. No se generó una publicación real.
- Compuerta real: `publish:check` mantiene código **1**, bloqueada y sin aprobaciones.
- Hashes de aprobaciones, contratos de publicación, entradas de aplicación y lockfile: sin cambios frente al inicio de E8-S.
- Servidor 5199: activo con el mismo PID **26097**; no se detuvo ni reinició.

Los logs, resultados JSON, fuentes originales y capturas de escritorio/móvil están en el archivo privado E8-S indicado arriba. No se ejecutó toda la suite histórica ni se atribuye esta validación al trabajo paralelo del epílogo.

## Pendiente de revisión

Revisar curaduría y puntos de conexión con la entrega de Claude; decidir dónde montar cada ficha y completar los expedientes gráficos que siguen pendientes. Cualquier futura publicación requiere revisión editorial y aprobación por recurso, preservando atribuciones y condiciones de las licencias. Esta entrega no altera la compuerta ni esas decisiones.

**E8-S preparado para revisión. Integración narrativa y publicación pendientes.**
