# Fase 2C — Contrato preliminar del paquete geográfico

Versión de contrato: **0.1**. Fecha: 14/10/2026. Especifica el paquete de precisión original `datos/frontend/catalogo-2c.json`; otros experimentos/muestras existentes en el directorio no se mezclan automáticamente con él.

## 1. Entrada disponible para el frontend

- **Catálogo:** [catalogo-2c.json](datos/frontend/catalogo-2c.json).
- **Diez capas:** `datos/frontend/conicet-{1869,1895,1914,1947,1960,1970,1980,1991,2001,2010}.geojson.gz`.
- **Créditos y aviso:** [ATRIBUCION-2c.txt](datos/frontend/ATRIBUCION-2c.txt).
- **Procedencia original:** `datos/originales/Base_deptos_1869-2022.zip`, ficha y licencia en `evidencia/`.
- **Pruebas:** [validación fuente](validacion/conicet-2c.json), [reparaciones](validacion/reparaciones-frontend-2c.json), `validacion/paquete-frontend-2c.json`.
- **Candidato separado:** `datos/candidatos/cliopatria-argentina.geojson`. No forma parte de la allowlist del catálogo principal; requiere revisión histórica.

El frontend puede recibir únicamente catálogo/capas/créditos. No servir el ZIP mixto, las notas con datos de contacto, `.venv`, evidencia HTTP ni los materiales IPUMS/INDEC como si todo compartiera una única licencia. La copia original completa permanece como material de investigación, **no un bundle homogéneo redistribuible bajo CC BY**.

Cada capa es GeoJSON RFC 7946 UTF-8, **longitud/latitud WGS84**, Polygon o MultiPolygon, comprimido con gzip. No contiene miembro `crs`. Gzip es formato de transporte: si el servidor declara `Content-Encoding: gzip`, el navegador descomprime; si entrega el `.gz` como binario, se debe descomprimir explícitamente o preparar archivos planos antes de integrar. No hacer doble descompresión.

## 2. Modelo de catálogo

El catálogo lleva `schema_version`, `status`, `source_id`, `source_sha256`, `source_url`, `license_id`, `license_url`, `attribution`, `notice`, `historical_validation`, `topology_status`, `excluded_files` y `layers`.

Cada capa declara `id`, `path`, `format`, `bytes`, `uncompressed_bytes`, hashes comprimido/descomprimido, `snapshot_year`, `temporal_mode`, `category`, `features`, `individual_valid_geometries`, `repairs`, `status`, `license_id` y `notice_id`.

- `status = preliminary_research_package`: integración/revisión, sin validación historiográfica de cada entidad.
- `temporal_mode = snapshot`: solo corte censal; no usar el año como inicio de vigencia política.
- `category = census_reconstruction`: categoría explícita de este paquete.
- Fuente/versionado: archivo oficial 2026 v2, hash completo fijado. Cambio de ZIP requiere nueva evaluación, IDs y catálogo; no reemplazarlo silenciosamente.

## 3. Entidades e identificadores

Ejemplo estructural; los valores y geometría reales están en los archivos:

```json
{
  "type": "Feature",
  "id": "conicet-2026v2-1869-0000",
  "properties": {
    "id": "conicet-2026v2-1869-0000",
    "name": "SECCION 01",
    "snapshot_year": 1869,
    "temporal_mode": "snapshot",
    "territorial_category": "census_reconstruction",
    "source_id": "conicet-11336-149867-2026v2",
    "source_layer": "Departamentos_1869",
    "source_row": 0,
    "source_code": "02001",
    "province_reference_code": "02",
    "source_attributes": {"PROV_COD": "02", "DEPTO": "SECCION 01", "LINK_": "02001"},
    "code_status": "unique_within_snapshot",
    "historical_accuracy": "approximate; not_quantified",
    "is_official": false,
    "geometry_repaired": false,
    "historical_review_status": "pending",
    "notice_id": "census-reconstruction-notice"
  },
  "geometry": {"type": "Polygon", "coordinates": []}
}
```

El ejemplo omite las coordenadas; **no es una feature válida para cargar**. `source_row` es índice cero del shapefile. `id` es único dentro de la copia fijada, **no un ID histórico persistente entre censos/versiones**. `source_code` puede ser nulo o repetido; `code_status` distingue `missing`, `duplicate_within_snapshot` y `unique_within_snapshot`. Conservar el código como cadena. `province_reference_code` es referencia a provincia actual según el autor; no mostrarlo como adscripción política original.

`source_attributes` conserva todos los campos DBF, incluido `TERR1947` o los adicionales de 1980. No colapsar Montecarlo/San Pedro ni La Plata/Las Conchas por compartir código en 1947. No completar códigos vacíos con valores inventados.

## 4. Tiempo, interpretación e incertidumbre

Selector principal: diez cortes, sin interpolación geométrica. Si la narrativa selecciona 1884, la app podrá indicar «corte censal disponible: 1895», pero no titular ese polígono «frontera de 1884». No prolongar un corte hasta el siguiente como si se acreditara estabilidad de límites.

Aviso obligatorio del paquete:

> Divisiones censales aproximadas reconstruidas retrospectivamente sobre cartografía moderna. No son cartografía oficial, fronteras políticas ni prueba de control efectivo. Los códigos de provincia remiten a provincias actuales.

Mostrarlo en leyenda/contexto del mapa y accesible desde cada ficha. Marcar aproximaciones conocidas y reparaciones. `not_quantified` no puede convertirse en precisión métrica o confianza numérica arbitraria. Un polígono geográficamente válido puede ser una aproximación deliberada, un reclamo o una asignación estadística.

Para ampliaciones, las categorías deberán distinguir **jurisdicción normativa, entidad política, control efectivo, reclamo, presencia, influencia, reconstrucción censal y referencia actual**. Cada registro tendrá categoría demostrada por su fuente; «territorio» sin definición no basta. No mezclar categorías entre datasets para calcular ganancias/pérdidas territoriales.

Para eventos futuros: `event_id`, título propio, fecha del acto y fecha de efecto separadas si difieren, precisión temporal, categoría, fuente/cita, nivel de verificación; geometría Point/LineString o nula, con fuente de coordenadas y precisión. Un acto referido a una región no recibe una ubicación puntual inventada. Para intervalos usar convención explícita; si se adopta `[inicio, fin)`, convertir los extremos inclusivos de Cliopatria de manera registrada.

No se incluye un dataset de eventos ni correspondencias temporales de entidades en esta fase. Los eventos de la Fase 2B son antecedentes de lectura, no archivos preparados conforme a este contrato.

## 5. Transformaciones y controles

Preparación aplicada: lectura UTF-8 estricta, conversión de SHP a GeoJSON, IDs por corte/fila, orientación de anillos y `make_valid` únicamente para tres registros de Piedra Blanca. Coordenadas a precisión original; todos los registros/atributos presentes; sin recorte/simplificación. La bitácora identifica motivo, entidad, corte, operación, tipo resultante y diferencia de área.

Condiciones de aceptación verificables:

1. Hash del ZIP fijado y de todas las salidas coincidente.
2. Diez capas, **4.771 entidades**, igual cantidad que los SHP principales; ningún registro descartado.
3. IDs propios únicos y atributos originales preservados exactamente.
4. Geometrías no vacías, Polygon/MultiPolygon y válidas; coincidencia exacta con el original después de las únicas operaciones registradas.
5. Coordenadas finitas y dentro del rango geográfico; equivalencia WGS84 demostrada en PRJ.
6. Exclusión del material IPUMS, INDEC 2022 y la alternativa de secciones CABA del catálogo principal.
7. Créditos/licencia/avisos transportados con cada distribución.

No se certifica cobertura sin huecos/solapamientos ni precisión historiográfica por registro. Los pequeños solapamientos originales se conservan y están medidos en el informe; no hacer análisis de superficies como si fueran una partición perfecta. La optimización futura deberá preservar bordes compartidos, cuantificar cambios y mantener auditoría. El paquete pesa 111,7 MB gzip total; cargar por corte, no descargar todas las fechas para iniciar la vista.

## 6. Reproducción

Todos los scripts resuelven rutas desde su propia ubicación. Entorno aislado dentro del directorio autorizado; dependencias fijadas en `scripts/requirements.txt`.

```bash
python3 -m venv research/cartografia-abierta/.venv
research/cartografia-abierta/.venv/bin/python -m pip install --no-cache-dir -r research/cartografia-abierta/scripts/requirements.txt
research/cartografia-abierta/.venv/bin/python research/cartografia-abierta/scripts/descargar.py
research/cartografia-abierta/.venv/bin/python research/cartografia-abierta/scripts/inspeccionar_conicet_2c.py
research/cartografia-abierta/.venv/bin/python research/cartografia-abierta/scripts/preparar_frontend_2c.py
research/cartografia-abierta/.venv/bin/python research/cartografia-abierta/scripts/verificar_frontend_2c.py
research/cartografia-abierta/.venv/bin/python research/cartografia-abierta/scripts/descargar_alternativas_2c.py
research/cartografia-abierta/.venv/bin/python research/cartografia-abierta/scripts/preparar_alternativas_2c.py
```

El script de descarga general conserva originales bajo `originales/`; esta ruta de preparación usa `datos/originales/`. Si solo existe la primera copia, copiar **únicamente el ZIP CONICET verificado** a la segunda ruta dentro de este directorio antes de ejecutar los scripts `_2c`. Ambas copias descargadas aquí tienen el mismo SHA-256. No copiar geometrías ANIDA ni sustituir por un espejo anterior de geoAr. Si cambia la descarga, detener la preparación y revisar versión/permisos.

Scripts y datos adicionales producidos en otra sesión concurrente deben validarse con su propio manifiesto; no son parte de esta ruta por tener un nombre parecido. Los informes no afirman permisos sobre otros proyectos ni efectúan publicación.
