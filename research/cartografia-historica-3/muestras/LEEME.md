# Muestras de la Fase 5G — procedencia

Capturadas el **14/10/2026**. **Nada de esto está integrado** en `data/` ni en `frontend/`. Reproducción: ver `../FASE5G.md` §7.

| Archivo | Qué es | Origen | Licencia | Estado |
|---|---|---|---|---|
| `1884/territorios-1884-candidato.geojson` | 6 gobernaciones de la Ley 1532 (jurisdicción administrativa **nominal**) | OpenHistoricalMap (relaciones 2959416, 2959417, 2959384, 2959522, 2959523, 2960816; versiones y fechas en cada *feature*) + Ley 1532 | CC0 (OHM), con aviso de procedencia incompleta (`../licencias-por-entidad.md` §2) | APTO PARA INTEGRACIÓN PROVISIONAL, a escala nacional |
| `1884/segmentos-1884.geojson` | 450 vías con tipo, verificación y procedencia (para auditar, no para mostrar) | OHM | CC0 | Material de auditoría |
| `1884/validacion-1884.json` | Informe completo: hashes, versiones, validez, solapes, segmentos | Script | — | — |
| `1884/pendientes-1884.json` | Chaco y Formosa, retiradas, con el motivo | Script | — | CANDIDATO PENDIENTE |
| `provincias-actuales/provincias-actuales-candidata.geojson` | Provincias actuales (referencia **contemporánea**), con la 94 en 5 partes | Georef (datos del IGN) | **CC BY 4.0**; atribución «Servicio Georef – argentina.gob.ar/georef»; modificada | APTO PARA INTEGRACIÓN PROVISIONAL, sujeto a decisión sobre territorios reclamados |
| `provincias-actuales/comparacion-provincias.json` | Georef vs Natural Earth, SHA-256 del archivo de origen | Script | — | — |
| `ohm/auditoria-ohm.json` | Auditoría de 30 relaciones de OHM (1776–1880) y pruebas | Script | — | — |
| `ohm/fuentes-por-relacion.csv` | Procedencia declarada de las vías de cada relación | Script | — | — |

**No hay capas históricas anteriores a 1884.** Ninguna relación de OHM de 1776–1880 alcanzó el nivel de «apto provisional» (ver `../ohm-periodos-historicos.md`).

**Importante.** Las geometrías de las Provincias Unidas, la Confederación y el Estado de Buenos Aires de OHM **no se copiaron aquí** a propósito (están rechazadas o pendientes); solo se guardan cifras de auditoría.
