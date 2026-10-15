# Contrato de consumo — Fase 6B

Este paquete es una **entrega de revisión**, no una activación del frontend. Toda ruta es relativa a este directorio.

## Eventos

`paquete/events-review.json` contiene 14 objetos envoltorio. `presentationEvent` conserva exactamente el objeto de presentación de la simulación 5D (`EditorialEvent`: campos base de `HistoricalEvent`, `grandPeriodId`, `provisional`, `reviewStatus`, `editorial`, `cartographicRelation`). Los campos hermanos `gates`, `integrationStatus`, `publicationEligible` y `reviewPriority` son metadatos de integración; no son campos del tipo 5D.

El consumidor debe mantener el envoltorio en la herramienta de revisión. Si adapta algo a 5D, puede extraer `presentationEvent` sin mutar estados. Ningún objeto es publicable: todos llevan aprobación de publicación `not_approved`, revisión editorial e histórica `pending`, y `validation.status = pending`. El campo `editorial.estado = solida` expresa la clasificación/corroboración documental de 5H; nunca reemplaza estos gates.

`reviewPriority` ordena una lectura breve de siete hitos en `paquete/manifest.json`. Es una propuesta para revisión humana, no una selección aprobada ni el descarte de los otros siete registros. Ningún texto adicional fue redactado para generar la secuencia.

## Capas

`paquete/layers.json` es un catálogo de revisión. Los GeoJSON conservan los datos de entrada completos en `inputs/territorios-1884.geojson`, `inputs/segmentos-1884.geojson` y `inputs/provincias-georef.geojson`.

- `gobernaciones-nominales-1884`: solo revisión visual nacional. Seis jurisdicciones nominales aproximadas de las nueve enumeradas en la Ley 1532; nunca significan control efectivo. `segmentos-1884.geojson` conserva los tramos clasificados y su fuente por segmento. No cerrar ni extender geometrías incompletas.
- `provincias-actuales-georef`: referencia contemporánea con atribución CC BY 4.0 y aviso de modificación. Nunca asignarla a una fecha histórica. Las partes de la provincia 94 permanecen como features separados y etiquetados en el GeoJSON de entrada.

Estas descripciones no son registros de capa del frontend ni habilitan carga automática. No hay relación hito↔geometría: los catorce eventos declaran `cartographicRelation.status = none`.

## Fuentes y reproducibilidad

`inputs/sources-5h.json` conserva las 53 fichas y usos A–E; `inputs/excluded-5h.json` preserva Salinas Grandes como condicionado y las exclusiones. La atribución y licencia de cada fuente deben viajar con la ficha. No copiar obras, ilustraciones ni cartografía fuente desde sus fichas. NC-ND autoriza aquí referencia bibliográfica/contexto permitido según 5H, no reproducción ni transformación.

Regeneración: `python3 -I adaptar.py`. El script calcula SHA-256 de todos los snapshots de `inputs/` y emite `paquete/manifest.json`. No accede a red ni escribe fuera de `paquete/`. Pruebas: `python3 -I -m unittest discover -s tests -v`.
