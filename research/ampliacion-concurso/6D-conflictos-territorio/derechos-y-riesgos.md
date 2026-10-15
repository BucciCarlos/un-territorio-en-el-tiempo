# Derechos, revisión y riesgos — Fase 6D

## Estado de publicación

Todos los registros tienen `publicable: false`; el paquete general conserva `provisional: true`, `reviewStatus: en_revision` y `publicationEligible: false`. La corroboración textual que figure en un registro 5F/5H no equivale a revisión especializada, aprobación humana, licencia de reutilización o aptitud cartográfica. No se modificaron los estados de las fuentes originales.

## Derechos por componente

- `fuentes.csv` guarda URL, localizador, grado y método real de lectura, fase de procedencia y nota de derechos. En las obras 5F/5H se heredan las reservas existentes; no se da por obtenida una licencia porque la fuente esté en un sitio estatal o universitario.
- Se usan paráfrasis de investigación y referencias a documentos. No se reproducen mapas, imágenes, láminas, ilustraciones, transcripciones extensas ni figuras.
- El acceso público a una ley o documento no implica licencia libre de su edición, escaneo, transcripción, imagen o aparato crítico. Revisar derechos por componente antes de redistribuirlos.
- La Ley 947 incluye términos de época sobre pueblos indígenas; una cita puntual requeriría contexto, necesidad editorial y revisión de derechos y lenguaje.
- 5C mantiene abierto el análisis jurídico de licencias NC-ND y las condiciones del concurso. No usar una obra NC-ND como autorización para transformar geometrías o reproducir material.
- La licencia CC BY 4.0 de Georef corresponde al recurso identificado por 6B y exige atribución/cambios; el dataset no se incorpora aquí. La licencia CC0 declarada por OHM no subsana procedencia o derechos de fuentes incorporadas, y sus geometrías pre-1884 están rechazadas en 5G.

## Riesgos históricos y cartográficos

| Riesgo | Evidencia / estado | Mitigación aplicada | Pendiente |
|---|---|---|---|
| Confundir ley con control territorial | Leyes 28, 947 y 1532 describen jurisdicción o administración; 5F/6B separa nominal y efectivo | Sin polígonos ni inferencias de control | Contrastar normas en edición oficial y estudios de implementación local |
| Límites reconstruidos por ilustración | No existe metodología/licencia validada para esas ilustraciones | No se derivó geometría | Buscar cartografía explícita de fuente, escala, fecha, licencia y método comprobables |
| Puntos de batalla no verificados | 5F marca las localizaciones como `unlocated`; no ofrece coordenada con datum/precisión | `localizaciones.geojson` FeatureCollection vacío | Geolocalizar campo de combate, no monumento/centro urbano, con fuente y precisión declaradas |
| Campañas convertidas en rutas | Las fuentes revisadas no establecen recorridos completos | No hay `LineString` ni itinerarios | Documentación día/lugar por fuente, trayecto y margen de incertidumbre antes de dibujar |
| Interpretar guerras como fronteras | Las batallas y pactos no fijan automáticamente una línea territorial | No hay polígonos asociados | Explicar consecuencia política específica sin cambio de capa salvo cartografía validada |
| Perspectiva estatal única | 5C/5F/5H no registran consulta con pueblos indígenas; el caso Calfucurá sigue retenido | No se celebran campañas; se explica la limitación de fuentes | Revisión indígena especializada y consulta autorizada; verificar archivos y autorías indígenas |
| Simplificar fechas legales | Ley 947 tiene día 4/5; Ley 1532 presenta referencias 1/16; Ley 14.408 15/16; Ley 23.775 observó límites | Se usan mes o fecha en la forma explícitamente declarada | Cotejar Boletín/Registro Nacional y actos de promulgación |
| Duplicar acontecimientos compuestos | 5F agrupa batalla y pacto en algunos hitos | Se usan los IDs originales específicos 5H y las fichas `b-*` bajo referencia | Revisión editorial final del ensamblaje y orden cronológico |
| Derechos y procedencia incompletos | Fuentes con `pendiente`, `informe_previo`, `extracto_buscador` y derechos por verificar | CSV conserva grado/método, manifiesto solo fija hashes de inputs | No redistribuir texto o imagen sin revisión legal y autorización correspondiente |

## Cartografía abierta y recursos

No se descargó recurso cartográfico en 6D porque las alternativas locales tienen licencias y límites distintos y ninguna respalda directamente las fronteras de cada acontecimiento. `recursos/manifest.json` contiene hashes SHA-256 de los snapshots de entrada para reproducir el paquete; no certifica titularidad ni licencia. La cartografía histórica del AGN es una pista de búsqueda, no una licencia ni una capa validada. Los registros de 5G y 6B conservan decisiones previas y no se reinterpretan como aprobación para esta fase.
