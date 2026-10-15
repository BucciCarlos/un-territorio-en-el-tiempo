# Reconstrucciones propias posibles

**Propuestas de trabajo, no geometrías producidas ni aprobadas.** No se ha dibujado ningún segmento en 6O. La fuente factual y el permiso de copiar su mapa se evalúan por separado.

## Orden recomendado y alcance real

| Piloto | Fuentes concretas | Producto defendible | Pendientes bloqueantes | Esfuerzo orientativo |
|---|---|---|---|---|
| R1 documento regional hacia mediados del XIX | O19, lámina PDF491; O04 como contraste de representación | Ráster con ajuste registrado, no frontera efectiva | Datación cartográfica, puntos independientes, pliegues, licencia/atribución de componente elegido y revisión | 1–3 días técnicos + revisión |
| R2 contexto colonial | O01/O02 1775; O03 1806 | Dos documentos fechados, sin interpolar sus bordes | Original de trabajo y estado de edición; retículas/meridianos; comprobación de discrepancias | 2–4 días + revisión |
| R3 presencia agrícola Calchaquí | O08 y bibliografía identificada allí; contraste O09 | Sitios/sectores documentados con fechas y precisión explícita | Ubicación comprobada, mapa por componentes, alcance de inferencias y lectura especializada | 2–5 días de investigación; no estimación de autorización |
| R4 secuencia Barco/Santiago | O11, referencias de Wikipedia seguidas a UNSE; 6I/6L | Lugares regionales separados y texto del proceso | No hay solares ni trazado probado; contraste de documentos y fechas | Investigación adicional; sin plazo fiable |
| R5 jurisdicciones coloniales | O01/O03 como representaciones auxiliares; Real Ordenanza y reformas a localizar por expediente | Relaciones entre cabeceras y jurisdicciones nominales; segmentos solo si están resueltos | Ninguna ordenanza primaria nueva completa recuperada aquí; no usar mapa de 1775 como 1782 | Varias jornadas por corte; no viable prometer serie completa hoy |
| R6 Buenos Aires/Confederación | O19/O04/O07; actos y cartografía de frontera de cada fecha aún por reunir | Separación institucional sin inventar línea de control; segmentos en cortes concretos | Fechas exactas, deslindes interprovinciales, frontera indígena y límites disputados | Semanas posibles; no cerrado en 6O |
| R7 gobernaciones del XIX | [Ficha Ley 1532](https://www.argentina.gob.ar/normativa/nacional/ley-1532-48923); O17 como contraste; evidencia primaria citada en 5G | Reconstrucción nueva de jurisdicción nominal por segmento | Escaneo completo del Registro Nacional; meridianos, hitos y fronteras históricas; Chubut 42/46; vigencia; costa/ríos | No estimable hasta resolver fuentes; mantener 1884 excluido |

Estos costes son órdenes de magnitud para una persona con GIS disponible. No incluyen disponibilidad de especialistas ni decisiones del autor; no garantizan terminar antes del cierre. R1–R3 son pilotos distintos: acabar uno no valida los restantes.

## Protocolo mínimo por segmento o zona

1. **Definir la pregunta y un corte temporal:** documento representado, jurisdicción nominal, pretensión o control observado. No mezclarlos en una misma capa. Registrar `fecha_documento`, `fecha_datos`, `inicio_vigencia`, `fin_vigencia` y precisión temporal; usar valores desconocidos cuando corresponda.
2. **Fijar cada fuente y su copia:** expediente/página/cartela, URL original, fecha de consulta, edición, hash y permiso de cada insumo. Un archivo de Commons que procede de Rumsey/BnF conserva una cadena que debe revisarse; no blanquea derechos.
3. **Transcribir la evidencia del segmento:** norma, descripción de río/meridiano/hito y significado. Si dos fuentes discrepan, conservar ambas interpretaciones; no elegir por apariencia. Identificar el sistema del meridiano histórico antes de transformarlo.
4. **Georreferenciar solo con apoyos pertinentes:** puntos de control distribuidos y estables, CRS justificado, transformación documentada y puntos de comprobación externos al ajuste. Identificar topónimos movidos y cambios de cauce. Publicar residuales y máximo error; no usar RMSE como única medida de verdad.
5. **Separar evidencia de inferencia:** tramo descrito, tramo interpretado, tramo desconocido. Una línea de mapa antiguo puede copiar una reclamación; verificar qué representa antes de digitalizar. Un buffer métrico requiere justificación, no solo estética.
6. **Construir con incertidumbre explícita:** permitir líneas abiertas, alternativas o ausencia de geometría. No cerrar un polígono por obligación del software ni unirlo a la costa/límite actual para completar un contorno.
7. **Validar topología y posición:** CRS, anillos, auto-intersecciones, huecos, solapamientos esperados, aristas compartidas y resultados de reparación. Revisar en proyección apropiada y medir distancias de contraste; preservar el original de cada operación. Registrar versiones y parámetros para reproducirlo.
8. **Comparación histórica independiente:** otro documento o especialista que no dependa del mismo mapa copiado. Dos atlas derivados de Parish no son dos testimonios independientes. La revisión debe comprobar fecha, categoría, escala y segmentos controvertidos.
9. **Revisión humana sobre la versión exacta:** paquete, geometría, leyenda, textos, derechos y hash. Conservar `publicable=false` hasta decisión explícita. La validez geométrica no demuestra corrección histórica.

## Contrato de trazabilidad propuesto

Para cada tramo: `id_segmento`, `id_corte`, `categoria`, `fuente_id`, `pagina_o_expediente`, `pasaje_parafraseado`, `edicion`, `fecha`, `precision_temporal`, `metodo`, `crs_origen`, `transformacion`, `controles`, `error_estimado`, `fuente_contraste`, `alternativas`, `derechos_insumos`, `revision_humana`, `publicable=false`.

Para una zona: agregar `tipo_evidencia`, `observaciones_incluidas`, `cobertura_prospeccion`, `criterio_extension`, `incertidumbre_espacial`, `significado_color`. La exactitud de una capa física actual no puede trasladarse a una frontera histórica.

## Qué sigue excluido

- Reutilización de geometrías 1884 rechazadas/condicionadas en 6B/6K/6L.
- Ajuste de un polígono OHM a un mapa atractivo para hacerlo pasar por reconstrucción independiente.
- Trazado automático de todo el color de un atlas, interpolación de fronteras entre dos años y rutas de expediciones deducidas de caminos de menor costo.
- Capas indígenas nacionales por etnónimo sin fecha, evidencia de extensión y revisión. La presencia colonial formal no elimina presencia indígena.
