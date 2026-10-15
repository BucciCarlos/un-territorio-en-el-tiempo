# Fase 3B — Antecedente de procesamiento (rectificado por 4B y sustituido por 5B)

**No es el estado vigente ni una aprobación de publicación.** Las cifras de esta página describen la versión 3B archivada en `derived/fase5b/baseline-3b/`. El paquete actual y sus condiciones están en [FASE5B.md](FASE5B.md). La auditoría encontró deformaciones locales, solapamientos omitidos y una cadena de derechos parcialmente documentada; 5B corrige el procesamiento y conserva los pendientes editoriales/humanos.

14/10/2026. Alcance cumplido: datos web reutilizables, documentados y verificados. **No se tocó `frontend/`, `research/` ni ningún otro directorio; no se hizo commit, push ni despliegue.**

## 1. Resultado
**Los diez cortes de CONICET están procesados, validados y listos para integrar.** Estado rectificado: **publicación condicionada** a resolver los hallazgos 4B y la revisión histórica humana; la declaración CC BY del productor no acredita toda la cadena previa.

| Corte | Geometrías (orig → capa) | Componentes | Tamaño | gzip | Incidencias principales | Estado de publicación |
|---|---|---|---|---|---|---|
| **1869** | 291 → 291 | 424 → 357 | 683 KB | 171 KB | Autointersección en el original (Piedra Blanca, resuelta); `LINK_` vacío (Malvinas, id derivado); «Fronteras» aproximada según el autor; 1 reparación | Listo · pendiente revisión histórica |
| **1895** | 424 → 424 | 556 → 489 | 839 KB | 203 KB | Autointersección original (Piedra Blanca); `LINK_` vacío (Malvinas); «San Bernardo?»; 1 reparación | Listo · pendiente revisión histórica |
| **1914** | 454 → 454 | 588 → 520 | 869 KB | 210 KB | Autointersección original (Piedra Blanca); 1 reparación | Listo · pendiente revisión histórica |
| **1947** (v. 2026v2) | 483 → **482** | 731 → 663 | 1087 KB | 274 KB | **Unidad «Montecarlo» degenerada excluida**; `LINK_` repetido (La Plata/Las Conchas); 1 reparación | Listo · pendiente revisión histórica |
| **1960** (v. 2026v2) | 508 → 508 | 755 → 688 | 1104 KB | 279 KB | «Zona Nacional Puerto La Plata» aproximada; 3 eventos de reparación | Listo · pendiente revisión histórica |
| **1970** | 508 → 508 | 756 → 689 | 1105 KB | 278 KB | 3 eventos de reparación | Listo · pendiente revisión histórica |
| **1980** | 519 → 519 | 767 → 699 | 1113 KB | 280 KB | 3 eventos de reparación | Listo · pendiente revisión histórica |
| **1991** | 524 → 524 | 771 → 704 | 1117 KB | 282 KB | 3 eventos de reparación | Listo · pendiente revisión histórica |
| **2001** | 533 → 533 | 781 → 714 | 1124 KB | 283 KB | 3 eventos de reparación | Listo · pendiente revisión histórica |
| **2010** | 527 → 527 | 776 → 709 | 1122 KB | 283 KB | 3 eventos de reparación | Listo · pendiente revisión histórica |
| **Total** | **4.770 unidades** | | **10,4 MB** | **2,6 MB** | | |

Todas: WGS84 sin reproyección; geometrías válidas; **1–4 pares con solapamiento >1 m² por corte según 4B**; Δ área total < 0,004 %; 4 decimales; anillos exteriores horarios.
Todas las reparaciones fueron explícitas (`make_valid`), con motivo y área antes/después registrados; las «reparaciones» se cuentan por evento (en 1960–2010 la unidad «Libertad» del Chaco se repara dos veces).

## 2. Qué se hizo
1. Descarga del paquete oficial con **verificación de SHA-256**; extracción **solo** de los diez cortes autorizados (IPUMS, INDEC 2022 y secciones de Capital Federal **no se extrajeron**).
2. Inspección de cada shapefile: CRS (idéntico, WGS84), codificación (UTF-8), campos, geometrías, validez, identificadores, nombres.
3. Simplificación **topológica** (mapshaper, 500 m), con restauración documentada de islas ≥ 1 km².
4. Validación, reparación registrada, orientación y escritura.
5. Metadatos compatibles con el contrato de Fase 3A (`periods.json`, `layers.json`, `sources.json`) más `viewer-metadata.json`, `provenance.json`, `integrity.json`.
6. Correspondencias **geométricas** entre cortes consecutivos, con aviso.
7. 500 verificaciones automáticas, incluida una prueba negativa.

## 3. Hallazgos que conviene conocer
- **Un hallazgo corrige mi Fase 1:** los nombres de las unidades **no** son genéricos; solo lo son las de Capital Federal.
- Una unidad de 1947 (Montecarlo, Misiones) viene con geometría degenerada: se excluyó y se registró (**no se inventó geometría**).
- Sin `snap`, la simplificación de 1869 generaba 17 solapes entre unidades vecinas; la afirmación original de cero con `snap` era incorrecta: 4B midió 1–4 pares >1 m² por corte en la salida 3B. Los JSON de 3B ya reconocían un par >0,01 km² desde 1960; los resúmenes lo omitieron.
- Se perdieron ≈ 67 islotes menores de 1 km² (≈ 18 km² en total por corte). Las unidades pequeñas de Capital Federal pueden variar > 5 % en superficie; **la capa no sirve para medir**.
- Correspondencias: los cambios más visibles son de **cómo se tabula** el espacio (p. ej. «Patagonia resto» + «Colonia Chubut» → 19 unidades en 1895), no necesariamente de jurisdicción ni de control. Los nombres iguales no implican la misma entidad.

## 4. Datos listos para integrar con la Fase 3A
Entregables compatibles con el contrato de `frontend/src/domain/types.ts` (leído; no modificado):

| Archivo | Para qué | Compatibilidad con 3A |
|---|---|---|
| `data/layers/{1869…2010}.geojson` (10) | Geometrías | Copiar a `frontend/public/data/geo/censos/`. `properties.id` único; sin sintéticos; sin marcadores ANIDA |
| `data/layers.json` | `HistoricalLayer[]` (`division-censal-{año}`) | Fusionar con `frontend/public/data/layers.json`. `dataStatus: pending_validation`; `geometry.href: geo/censos/{año}.geojson` |
| `data/periods.json` | `HistoricalPeriod[]` (`corte-{año}`) | Fusionar por `id`. Existen `corte-1869…1960` en 3A; **faltan `corte-1970`, `-1980`, `-1991`, `-2001`, `-2010`** |
| `data/sources.json` | `SourceReference[]` | Mismo `id` que 3A usa como candidata: `conicet-deptos-censales`. Pasa a ser fuente **incorporada**; hay que quitarla de `candidateSourceIds` (3A tiene un test que impide ser ambas cosas) |
| `data/viewer-metadata.json` | Catálogo de advertencias y rótulos por corte | Opcional; se puede leer directamente |
| `data/integrity.json` | Hashes, tamaños, conteos | Para tests de integridad |
| `data/derived/correspondences/*.json` | Subdivisiones/fusiones | Opcional, con su aviso |

**Decisiones que quedan para 3A (no se tomaron por ellos):**
1. 3A tiene **una geometría por capa** y una capa por categoría; estos cortes aportan **una geometría por corte**. Se entregan diez capas (`division-censal-{año}`); 3A decide si reemplazan a la ranura `jurisdicciones-administrativas` o conviven con ella.
2. 3A actualmente **impide** geometrías en su paquete publicable (su test `data-integrity.test.ts` espera 0 geometrías y 0 capas validadas): hay que actualizar ese test al integrar.
3. Categoría: `administrative_jurisdiction` es la única compatible, pero estas divisiones **no son jurisdicción formal**. Rotular con el texto de `viewer-metadata.json` o proponer una categoría propia (p. ej. `statistical_division`).
4. Estado: se entregan `in_review` / `pending_validation`. Pasar a `validated` exige revisión histórica humana (3A lo prevé).
5. Dibujo: decidir el encuadre (el Sector Antártico llega al polo) y el tratamiento de las unidades `marco: insular_o_antartico`.
6. Medir rendimiento con datos reales (≈ 300–530 `<path>` y ≈ 50.000 vértices por corte).

## 5. Qué no está listo / no se hizo
- **Capa INDEC 2022** y **archivos IPUMS**: no incorporados; investigación específica pendiente (`LICENCIAS.md`).
- **Revisión histórica humana** de rótulos y advertencias.
- **Comparaciones de superficie entre cortes**: no se hacen ni se validaron (el contorno es constante por construcción).
- **Cortes anteriores a 1869** y capas ANIDA: fuera de este paquete (licencia).
- No se ejecutó el frontend con estos datos; no hay prueba de integración.
- Pruebas en este paquete: `07_verify.py` (500 comprobaciones). No hay pruebas de las correspondencias más allá de su consistencia (cobertura, ids, aviso).

## 6. Árbol de `data/`
```
data/
├─ layers/ 1869…2010.geojson          ← publicable
├─ periods.json layers.json sources.json viewer-metadata.json provenance.json integrity.json   ← publicable
├─ derived/ correspondences/ validation/ inspection/   ← evidencia
├─ original/ conicet/ + MANIFEST.json    ← originales sin modificar (136 MB, no se publica)
├─ scripts/ 01…07, common.py, geomio.py, provincias.py, render_contact.py, run_all.sh
├─ README.md CONTRATO-DATOS.md LICENCIAS.md VALIDACION.md FASE3B.md
└─ requirements.txt package.json  (entorno local: .venv/, node_modules/)
```
Entorno local (venv Python y mapshaper) en `data/.venv` y `data/node_modules`; nada se instaló globalmente.

## 7. Próximos pasos sugeridos
1. **Integración 3A ↔ 3B** (fase de frontend, con autorización): copiar capas, fusionar JSON, ajustar el test de «0 geometrías», rotular con las advertencias.
2. **Revisión histórica humana** de los diez cortes y paso a `validated`.
3. **Investigar INDEC 2022** (licencia específica) y decidir si 2022 entra como corte actual o se usa el contorno del IGN.
4. Derivar geometrías **de las leyes** (Ley 1532 de 1884; Ley 14.408 de 1955) para complementar los cortes censales con límites jurisdiccionales con cita (ver `research/licencias-complementarias/alternativas-cartograficas.md`).
