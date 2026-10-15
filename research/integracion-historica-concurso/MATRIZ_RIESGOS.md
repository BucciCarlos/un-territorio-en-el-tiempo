# Matriz operativa de riesgos, derechos y cartografía — Fase 6B

Todos los estados siguientes son pendientes. La matriz resume las fuentes 5G/5H y no equivale a asesoramiento jurídico ni a aprobación editorial.

| ID | Materia | Evidencia conservada | Nivel / estado | Condición de salida | Efecto si no se resuelve |
|---|---|---|---|---|---|
| R-01 | Aprobación de acontecimientos | 14 eventos llevan `validation=pending`, `reviewStatus=en_revision`; hoja `revision-humana.csv` | Bloqueo total de publicación | Revisión editorial e histórica especializada registradas por separado; autorización de derechos y publicación explícita | 0 eventos publicables |
| R-02 | Corroboración vs aprobación | 5H define `solida` como corroboración con reservas; gates 6B independientes | Alto | No mapear el estado documental a aprobado/validado | Mostrar algo no revisado como hecho aprobado |
| R-03 | Agencia y conocimiento indígena | 5H indica cero fuentes de autoría indígena leídas; consulta no iniciada, sin autorización; cinco eventos con contenido indígena | Alto / pendiente | Evaluación editorial especializada y consulta solo si se autoriza expresamente | Perspectiva colonial dominante y posible daño de representación |
| R-04 | Alzamiento Diaguita | Inicio 1630; cierres alternativos 1637/1640/1643; fuentes coloniales y sesgos documentados | Pendiente | Revisar reservas del registro; conservar discrepancia; consulta autorizada | Cronología falsa o atribución de voz indígena no sustentada |
| R-05 | Salinas Grandes | Evento de 1841 y párrafo asociado retenidos; fecha/cifra dependen de un grupo y legajo AGN no consultado | Excluido | No reabrir hasta investigación y revisión propia | Presentación indebida de dato no corroborado |
| R-06 | Derechos editoriales | `sources-5h.json` conserva 53 fuentes, licencia de obra, lectura y usos A–E; 32 revisiones jurídicas abiertas | Pendiente | Dictamen/revisión jurídica; autorización para cada uso; licencia del texto del proyecto definida | Reproducción, transformación o cesión no autorizada |
| R-07 | Obras CC BY-NC-ND / NC-SA | 5H permite referencias y uso factual con atribución; no reproducción D ni transformación E; usos quedan registrados | No autoriza reproducción | Mantener citas/fichas en alcance revisado; no incorporar imágenes o cartografía de esas obras | Infracción de licencia o condiciones concurso |
| R-08 | OHM 1884: procedencia de geometrías | GeoJSON completo de 6 gobernaciones y segmentos. De 450 vías, PGS/Bing aparecen en parte; 13 ríos, 50 fronteras, 2 límites actuales y rectas tienen procedencia incompleta/no demostrada | Provisional; riesgo bajo-medio según 5G | Confirmar origen PGS/Bing y vías sin `source`; conservar `ohm_version`, timestamp y hashes; revisión jurídica | La declaración CC0 de OHM no garantiza derechos de material copiado de terceros |
| R-09 | OHM 1884: representación histórica | 6/9 jurisdicciones nominales; perímetro 0–26% verificado y Neuquén 0%; costa, ríos y límite chileno actuales; sin fecha final determinada | Solo revisión nacional | Decidir uso; leyenda nominal/no control persistente y escala ≤1:5.000.000; no interpolar ni completar | Geometría puede leerse como frontera efectiva de 1884 |
| R-10 | Chubut | Dos transcripciones de Ley 1532 discrepan 42°/46°; el original Registro Nacional p.857 no localizado; feature conserva nota | Bloqueo de resolución | Revisar escaneo primario y registrar decisión; no llamarlo errata mientras falte | Límite sur presentado con certeza artificial |
| R-11 | Chaco/Formosa/Misiones 1884 | Chaco usa 28°00′ vs 28°15′; Formosa no cierra; Misiones sin geometría legal | Fuera de capa | Requieren coordenadas/fuentes y geometrías válidas antes de nuevo paquete | Cierre o extensión artificial de fronteras |
| R-12 | OHM anterior a 1884 | 30 relaciones auditadas; varias mezclan control/reclamo; errores geométricos/históricos demostrados; Liga Federal deriva de PNG CC BY sin atribución; datos sin fuente | Excluido / rechazado / bloqueado según 5G | No recuperar para esta integración; reiniciar investigación con fuentes y derechos | Cartografía históricamente falsa o uso no atribuido |
| R-13 | Georef actual | Snapshot de 28 features y comparación; CC BY 4.0; modificación/reparación de provincia 94; cinco partes conservadas | Referencia contemporánea; pendiente | Atribución «Servicio Georef – argentina.gob.ar/georef»; indicar reparación/división; revisar estatus, Ley 23.775 vigente y notas de Orcadas/Isla de los Estados | Lectura histórica errónea o tergiversación de estatus |
| R-14 | Separación territorial prov. 94 | Isla Grande y Estados; Malvinas; Georgias; Sandwich; Antártida en features separados con etiquetas existentes | Pendiente revisión editorial/legal | Mantener separadas; resolver visualización y lenguaje explícito; no borrar ni homogeneizar | Distorsión o afirmación implícita de soberanía/control |
| R-15 | Licencia/procedencia Georef | CC BY 4.0 publicado por Georef; dudas residuales sobre sublicencia IGN y uso del endpoint de descarga HTTP | Atribución verificada según 5G, revisar residual | Empaquetar snapshot versionado; declarar cambios; no depender en runtime del endpoint HTTP | Cambio/fallo de fuente y atribución incompleta |
| R-16 | Escala y generalización | Georef y geometrías OHM generalizadas, métricas de distancia/área no aptas | Uso restringido | Nacional únicamente; no análisis cuantitativo de polígonos | Precisión visual engañosa |

## Fuentes principales para cerrar los riesgos

- `../cartografia-historica-3/1884-validacion.md` — discrepancias legales, calidad, escala y evidencias faltantes.
- `../cartografia-historica-3/licencias-por-entidad.md` — derechos y procedencia por vía/fuente.
- `../cartografia-historica-3/provincias-actuales.md` — Georef, provincia 94 y atribución.
- `../contenido-editorial-v2/pendientes-revision.md` y `licencias-y-citas.md` — revisión histórica, consulta y 32 casos jurídicos.
- `inputs/` — snapshots exactos de las geometrías y registros referidos.

Ningún riesgo se considera resuelto por completar validaciones técnicas. Las autorizaciones requieren evidencia y responsables humanos explícitos.
