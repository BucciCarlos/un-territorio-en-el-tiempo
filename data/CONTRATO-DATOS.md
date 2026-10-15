# Contrato de datos — candidato Fase 5B

`schemaVersion: 1`; versión de paquete **5B.1**. Las propiedades y el vocabulario de flags se conservan. Se actualizan la precisión geométrica y la categoría censal, compatibles con los contratos actuales leídos en `frontend/src/domain/types.ts` y `census.ts`. No se modificó el frontend.

## Geometrías y propiedades

`layers/{año}.geojson`: diez FeatureCollection WGS84, longitud/latitud, sin miembro `crs`, con **4.770 entidades** en total. Solo Polygon/MultiPolygon válidos y no vacíos. Exteriores horarios y huecos antihorarios, convención d3/shapefile; no orientación canónica RFC 7946. Hasta **seis decimales** (~0,11 m de grid en latitud), que no representan exactitud de la fuente ni histórica. Las reparaciones pueden crear intersecciones calculadas; no se dibujan vértices históricos manualmente.

Se conservan `Feature.id = properties.id`, `anio`, `nombre`, `prov_cod`, `prov_nombre_actual`, `link_original`, `tipo_unidad`, `marco`, `flags` y, solo en 1947, `terr1947`. No se agregan superficies, control, ocupación o cambio a las propiedades del visor. Los valores y el orden de los registros se contrastan con 3B; las flags de reparación se recalculan para esta versión.

- `id`: año + LINK_ si es no vacío y único; si falta o se repite, año + provincia + nombre sin acentos y sufijo para unicidad. **No es estable entre cortes.** Se conservan los IDs 3B.
- `nombre`, `link_original`, `prov_cod`, `terr1947`: campos de la fuente, sin corregir significado histórico. Los códigos provinciales siguen convenciones actuales del autor; `99` no es una provincia. Martín García 1895 lleva `02` en la fuente: su etiqueta moderna no acredita adscripción geográfica ni histórica.
- `prov_nombre_actual`: tabla moderna por código, null para `99`; no provincia de época.
- `tipo_unidad`: clasificación por patrón del nombre en Capital Federal; null en el resto, sin inferencias.
- `marco`: `continental_o_proximo` o `insular_o_antartico`, regla por nombre para decisiones de encuadre.
- `flags`: `id_derivado`, `nombre_incierto_segun_autor`, `poligono_aproximado_segun_autor`, `geometria_reparada_make_valid`. Esta última comprende reparación aplicada en entrada o salida; su fase y motivo están en el ledger, no solo «tras simplificar».

Montecarlo 1947, fila original 478, código 54422, queda excluido geométricamente por su polígono casi colineal (~0,14 m²). El registro nominal sigue accesible en `viewer-metadata.json` y en las incidencias. No se generaliza un umbral para eliminar otras unidades legítimamente pequeñas ni se inventa un polígono.

## Metadatos para integrar posteriormente

- `layers.json`: una capa `division-censal-AAAA` por corte, `category: census_division_reconstruction`, `dataStatus: pending_validation`, `validation.status: in_review`, `derivation: retrospective_reconstruction`. `geometry.href: geo/censos/AAAA.geojson`.
- `periods.json`: diez `corte-AAAA`, `kind: snapshot`, categoría censal, `summary: null` / `summaryStatus: pending`, fuentes y capas relacionadas. Fusionar por ID con la versión del frontend; no borrar otros períodos/categorías.
- `sources.json`: entrada `conicet-deptos-censales`, autoría, versión, URL, licencia y reserva sobre derechos previos. `license.status: verified` describe la declaración del productor, **no** una cadena de permisos completa ni autorización editorial de publicación.
- `viewer-metadata.json`: catálogo de advertencias y rótulos por corte, entidades, bytes, fuente/licencia, exclusiones, reparaciones y resumen de componentes. Conservar todas las advertencias, incluida `PROCEDENCIA_PREVIA_PARCIAL`.
- `provenance.json`: paquete 5B.1, herramientas, parámetros, cadena técnica, derechos previos/decisión editorial/revisión humana pendientes. No es un relato histórico.
- `integrity.json`: SHA-256, bytes, gzip nivel 9 calculado (`mtime=0`), entidades, componentes y posiciones. No hay archivos gzip servidos por esta fase. Distinguir totales de capas de metadatos y correspondencias.

Las métricas detalladas, excepciones, componentes, solapamientos y reparaciones viven en `derived/validation/` y `derived/fase5b/`; no se agregan al contrato de Feature ni deben cargarse para dibujar cada corte.

## Representación y restricciones

Dibujar como **divisiones estadísticas reconstruidas retrospectivamente**, sin equivalencia a jurisdicción formal, control efectivo, fronteras de época, territorios indígenas, expansión o provincias históricas exactas. Las unidades y categorías cambian entre censos; no inferir continuidad por nombre/código ni comparar áreas históricas con estos derivados.

La política protege componentes <=25 km² y refina otros de forma adaptativa. No certifica una partición exacta: los solapamientos y cambios de cobertura se documentan. No usar la capa web para mediciones o análisis topológico. El grid de exportación no agrega precisión histórica.

Mantener orientación, encuadre por `marco`, tratamiento explícito del polo y de islas del Atlántico Sur. Las aristas rectas en lon/lat pueden curvarse en d3; la integración deberá revisar detalle, hit targets, islas, costas y vista nacional con los datos corregidos. No se ejecutó QA de frontend en esta fase.

## Correspondencias y versionado

`derived/correspondences/` conserva relaciones geométricas calculadas sobre los originales, con proyección y umbrales declarados. No son decretos ni cambios jurídicos. Se regeneran y verifican por IDs/cobertura/aviso, sin atribuirles validación historiográfica.

Cambiar campos o flags requiere una versión de esquema y ajuste de validadores/consumidores. La versión 5B.1 mantiene esos campos; la integración debe actualizar hashes, expectativas de precisión, categoría y textos técnicos de la versión anterior. Instrucciones exactas y lista de archivos en `FASE5B.md`. **No sincronizar ni publicar automáticamente.**
