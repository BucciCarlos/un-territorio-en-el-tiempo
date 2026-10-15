# Prioridades y contrato de consumo para el futuro visor 6Q

No se modificó el visor ni se da por existente un contrato técnico 6Q inspeccionado. Esta propuesta es independiente de su implementación. Los CSV son candidatos de investigación; **no deben conectarse como contenido aprobado de producción**.

## Integración posible y secuencia

| Orden | Ventanas de la matriz | Integrable tras revisión narrativa | Geometría real validada disponible |
|---|---|---|---|
| P0 | Todas | Aviso provisional, fechas de precisión variable, distinción A/B/C/D/E, fuentes bajo demanda | Ninguna en 6S |
| P1 | M03, M05–M08 | Tucumán/Charcas, cambio virreinal, plan1782 frente a revisión1783, separaciones1813–1814; diagrama de dependencias y documentos | Ninguna; G13 habilita investigar segmentos, no renderizarlos ya |
| P1 | M10–M11 | Separaciones provinciales, fechas convencionales y adhesiones diferenciadas | Ninguna; no sumar polígonos actuales |
| P1 | M13 | BA/Confederación: reclamo1854, facsímiles1855/58, federalización y pacto | Facsímiles candidatos heredados, no superficies verificadas; AGN pendiente de derechos |
| P2 | M14 | Piloto ER1862; separar provincia de distrito capital | G01 sólo documento adquirido; reconstrucción/validación y derechos pendientes |
| P2 | M04, M07 | Cruz Cano1775 y Arrowsmith1806 como documentos de autor y fecha propios | No hay raster rectificado validado en este paquete |
| P2 | M15 | Ley215 y proyectoOroño: «mandato» y «propuesta» respectivamente | Ninguna división nacional1869; Oroño no es capa vigente |
| P3 | M01–M02, M09, M12 | Contexto, fundaciones, presencias y procesos | Sólo lugares cuya evidencia individual se haya aprobado en paquetes anteriores; aquí no se incorporan puntos nuevos |

No se propone una cámara a coordenadas supuestas. Un mapa sin geometría histórica debe admitir encuadre regional, documento sin rectificar o relación entre sedes, con precisión expresada. Si se usan provincias actuales, llevarlas en una capa E independiente y rotulada **«límites actuales de referencia»**. Nunca utilizarlas como relleno histórico.

## Lectura de los archivos

| Archivo | Clave y uso |
|---|---|
| entidades-historicas.csv | `id`; nombre, tipo inicial, autoridad, sede, fuente, fechas y relaciones anteriores/sucesoras. Una entidad puede continuar mientras cambia su dependencia |
| cronologia-jurisdicciones.csv | `id`; fecha jurídica/histórica y precisión, entidades afectadas, fuentes y naturaleza del cambio. No contiene coordenadas |
| transformaciones-territoriales.csv | `id`, `acontecimiento_id`; origen/destino y continuidad. `operacion_geometrica=ninguna`: no convertir automáticamente separación en resta o pacto en unión |
| candidatos-geometria.csv | `id`; clase A/B/C/D, copia documental, derechos, período representado y bloqueo. No hay archivos geométricos aprobados |
| matriz-temporal-capas.csv | `id`; ventanas narrativas M01–M15, entidades **seleccionadas**, eventos y recursos pertinentes. No son estados cartográficos exhaustivos |
| fuentes-y-documentos.csv | `id`; URL, localizador, nivel de lectura, evidencia, derechos y observaciones. Heredar una ficha no equivale a nuevo cotejo |

Separador de listas `|`; campo vacío = desconocido/no establecido. `false` es el literal que deberá convertirse en booleano, nunca evaluarse como cadena verdadera en JavaScript. No añadir sufijos de día a años o meses para crear una precisión que no existe.

### Fechas y continuidad

- `fecha_creacion` corresponde al acto o proceso identificado; el campo `revision` advierte si es fase analítica, conmemoración o fecha condicionada.
- `fecha_transformacion_o_fin` cierra una **etapa**, no necesariamente una identidad histórica. El vacío no demuestra que la entidad siga vigente hasta hoy. El corte1869 tampoco es fecha de extinción.
- `fecha_juridica_o_historica` no cambia por georreferenciar un documento. `fecha_geometria_desde/hasta` y `geometria_desde/hasta` permanecen vacías porque no hay períodos geométricos validados.
- `periodo_representado` es una declaración del documento, no un intervalo autorizado para persistir la capa. Producción de un mapa, fecha del dato y vigencia jurídica deben conservarse separadas.
- Las ventanas son inclusivas por año como **selección de contenido**, no intervalos legales exactos. Un cambio conocido sólo por año es incierto dentro de ese año; el consumidor deberá decirlo.
- E-BA-EST y E-ER-FED son estados institucionales; sus relaciones de vuelta a la entidad provincial no son errores de ciclo territorial. E-PERU no se extingue en1776. No interpretar todos los orígenes/sucesores como un árbol de partición espacial.

### Vista de consulta reproducible

```sh
python3 research/ampliacion-concurso/6S-jurisdicciones-historicas/consultar_fecha.py 1814-10-08
python3 research/ampliacion-concurso/6S-jurisdicciones-historicas/consultar_fecha.py 1869-09-15
```

Devuelve ventanas de contexto, acontecimientos hasta la fecha consultada, entidades involucradas, fechas de creación/transformación, relaciones, fuentes y bloqueos. Una fecha anual/mensual genera un intervalo de posibilidades, no una comparación falsa al primero de enero. La respuesta identifica lo **no resuelto**; no anuncia que la lista sea el conjunto completo de entidades activas. Para un selector nacional exhaustivo faltan series de vigencia que este paquete declara pendientes.

## Condiciones para un futuro adaptador de cámara

```json
{
  "sceneId": "M14",
  "reviewStatus": "pendiente_humana",
  "publicable": false,
  "entityIds": ["E-ER"],
  "candidateIds": ["G01"],
  "historicalGeometry": null,
  "cameraTarget": null,
  "fallback": "documento_sin_rectificar_pendiente_derechos",
  "currentReferenceBoundaries": {"plane": "E", "label": "límites actuales de referencia"}
}
```

Es un esquema, no una escena aprobada ni permiso de renderizado del PDF. El adaptador debe aceptar `null` sin fabricar polígonos ni geocodificar nombres de ciudades como puntos exactos. Nunca mantener el polígono de la escena anterior para disimular falta de evidencia.

## Revisión humana indispensable

| Prioridad | Decisión concreta | Evidencia para revisar | Bloqueo que levanta |
|---|---|---|---|
| P0 | Confirmar que el modo investigación mantiene `publicable=false` y los cinco planos separados | CSV, esquema y validación | Presentación honesta; no habilita geometrías |
| P0 | Determinar permiso de copia/derivado de G01/G02 y demás AGN | PDF, términos S02, autoría/edición; sin contacto externo en esta fase | Derechos para trabajar un derivado publicable |
| P0 | Aprobar protocolo y alcance de piloto ER1862, y luego sus resultados medidos | S03; ficha de segmento de reconstrucciones-viables.md | Representación departamental con fecha propia |
| P0 | Cotejar 1814 y resolver 10/18, topónimos y cursos | S24–26, original AGC XIII 10-1742 doc.166 por recuperar | Reconstrucción parcial G13 |
| P1 | Cotejar autonomías y sus reconocimientos | S27–40; actas por adquirir; S59/S60 como apoyo de las repúblicas | Activación de fechas precisas, sin inferir fronteras |
| P1 | Resolver Tarija, Santa María, Misiones y distrito Paraná | Normas y documentos faltantes | Evitar inclusiones territoriales engañosas |
| P1 | Aprobar uso documental y atribución de G08–G12 | Declaraciones por ejemplar y evidencias6O | Facsímiles, no deslindes |
| P1 | Distinguir Oroño1869 y ejecución de Ley215 | S05/S44–46 | Relato de planes sin simular ocupación |

Obligatorio antes de integrar geometría: copia legalmente utilizable, período, segmentos documentados, validación cartográfica e histórica y decisión humana. Opcional para una primera revisión narrativa: zoom a facsímiles autorizados, alternancia de documentos y refinamientos de cámara. No es opcional marcar lo que se desconoce.
