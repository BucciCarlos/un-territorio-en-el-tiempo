# Contrato de capas históricas y de referencia

14/10/2026. Reglas que debe cumplir **cada** capa geográfica antes de integrarse en «Un territorio en el tiempo». Se aplican con `scripts/validar_contrato.py` (solo biblioteca estándar). Las dos capas candidatas de esta fase lo cumplen (§6). **Es una propuesta: no está integrada en ningún código.**

## 1. Principios (no negociables)
1. **Una capa = una categoría.** Nunca se mezcla jurisdicción, control, reclamo y presencia en la misma capa ni con el mismo estilo.
2. **Ninguna capa muestra más certeza que su fuente.** Cada polígono declara su calidad geométrica, su incertidumbre principal y la escala máxima recomendada.
3. **No se presenta el contorno argentino actual como si existiera en otra época.** El contorno actual solo existe como `referencia_contemporanea`, separada de toda capa histórica.
4. **No se interpola entre fechas.** Una capa vale para el intervalo declarado y para ninguna otra fecha. Si el usuario elige una fecha sin capa, se muestra «sin cartografía suficiente para esta fecha», no el polígono más cercano.
5. **No se infieren fronteras indígenas cerradas.** La presencia o influencia indígena **no** puede ser un polígono cerrado; solo puntos, líneas o relatos con fuente y fecha.
6. **No se transforma cartografía restringida** (ANIDA, Educ.ar, Atlas UNCPBA, HGIS) sin licencia o permiso escrito que lo acredite.
7. **Todo elemento de OHM se trata como dato de tercero** hasta revisar su licencia, fuente, fechas y geometría (`ohm-periodos-historicos.md`).

## 2. Categorías (campo `categoria`; valor único)
| Valor | Qué representa | Requisitos propios | Estilo (recomendación) |
|---|---|---|---|
| `jurisdiccion_administrativa` | Unidad definida por una norma o un acto formal. Campo `alcance` = `nominal` salvo evidencia de aplicación | `base_legal`; campo `control_efectivo` con el texto «NO representado» | Relleno suave con borde sólido |
| `control_efectivo` | Dónde se ejercía el poder de hecho | `evidencia` (fuente y fecha); **no existen datos abiertos aprobados** | Trama de líneas, nunca mismo color que la jurisdicción |
| `territorio_reclamado_o_disputado` | Lo que una parte reclamaba | `reclamantes` (lista); una capa por reclamante o un campo que los separe | Contorno discontinuo sin relleno |
| `presencia_o_influencia_aproximada` | Presencia o influencia de pueblos indígenas u otros grupos | **Solo puntos o líneas**; fuente académica; consulta a comunidades | Marcadores, sin área |
| `reconstruccion_historica` | Reconstrucción propia de un espacio que ninguna norma define | Método descrito, datos de entrada, incertidumbre | Borde difuso |
| `referencia_contemporanea` | Límites actuales para orientar | **Sin fecha histórica**; `fecha_captura` | Línea fina gris, siempre debajo |

## 3. Campos obligatorios
**En toda capa:** `id_capa`, `categoria`, `metodo`, `fuente`, `licencia`, `atribucion`, `calidad_geometrica`, `escala_maxima_recomendada`, `estado_incorporacion`, `aviso`, `fecha_captura`.

**En toda capa histórica** (cualquier categoría salvo `referencia_contemporanea`): además `fecha_inicio_capa`, `fecha_fin_capa` (puede ser `null`, pero debe estar), `precision_temporal`, `incertidumbre_principal`.

**Valores controlados**
- `metodo`: `reconstruccion_desde_texto_legal` · `digitalizacion_de_mapa_de_epoca` · `dato_de_terceros_validado` · `dato_contemporaneo` · `sintesis_bibliografica`.
- `calidad_geometrica`: `verificada_contra_texto` · `mixta_parcialmente_verificada` · `aproximada_cartografia_actual` · `esquematica` · `generalizada_oficial` · `no_verificada`.
- `estado_incorporacion`: `APTO_PARA_INTEGRACION_PROVISIONAL` · `CANDIDATO_PENDIENTE_DE_VALIDACION` · `BLOQUEADO_POR_DERECHOS` · `RECHAZADO_POR_DEFECTOS`.
- `precision_temporal`: texto libre que empiece por `dia`, `mes`, `anio`, `decada` o `desconocida`, seguido de aclaración (p. ej. «día (promulgación; entrada en vigencia por publicación: no determinada)»).
- `escala_maxima_recomendada`: denominador de escala, p. ej. `1:5000000`. El visor debe **impedir hacer zoom** más allá (o avisar).

**Procedencia y derechos (por *feature*)**: `fuente`, `licencia`, `atribucion`; si procede de OHM: `ohm_relation`, `ohm_version`, `ohm_timestamp`; si procede de otra fuente versionada, su equivalente (identificador, versión y hash).

## 4. Reglas por categoría (las que verifica el validador)
- Toda `jurisdiccion_administrativa` lleva `base_legal` y declara `control_efectivo`. Si `alcance` no es `nominal`, requiere `evidencia_efectiva`.
- `control_efectivo` requiere `evidencia`.
- `territorio_reclamado_o_disputado` requiere `reclamantes`.
- `presencia_o_influencia_aproximada` **no puede** tener geometría `Polygon` ni `MultiPolygon`.
- `referencia_contemporanea` **no puede** llevar `fecha_inicio_capa` ni `fecha_fin_capa` con valor.
- Toda capa histórica declara `fecha_fin_capa` (aunque sea `null`).

## 5. Reglas de presentación (para el visor; no las verifica el validador)
1. **Leyenda por categoría**, nunca una sola leyenda «territorio».
2. **Texto fijo** junto al mapa histórico: la frase de `aviso` del *feature* (por ejemplo, «Jurisdicción nominal: no indica ocupación ni control efectivo»).
3. **Separar las partes disputadas** de las referencias contemporáneas (`estatus_territorial`).
4. **Sin superposición opaca** entre categorías.
5. **Sin animación que interpole bordes** entre dos fechas.
6. **Mostrar la fuente y la licencia** de la capa visible, con su atribución obligatoria (Georef) o recomendada (OHM).
7. **No usar el contorno actual como recorte** de ninguna capa histórica.
8. **Estado de incorporación a la vista del equipo**: una capa sin `APTO_PARA_INTEGRACION_PROVISIONAL` no se publica.

## 6. Resultado de aplicar el contrato
| Capa | Archivo | Resultado |
|---|---|---|
| Gobernaciones de 1884 (6) | `muestras/1884/territorios-1884-candidato.geojson` | **Cumple** (6 *features*) |
| Provincias actuales (28 *features*) | `muestras/provincias-actuales/provincias-actuales-candidata.geojson` | **Cumple** (el validador detectó la falta de `id_capa` en una primera versión; corregido) |
| Relaciones de OHM de 1776–1880 | — | **No se generó capa**: ninguna alcanza «apto provisional» |

## 7. Ejemplo mínimo (jurisdicción nominal)
```json
{
  "id_capa": "jurisdiccion-nominal-1884-chubut",
  "nombre": "Gobernación del Chubut",
  "categoria": "jurisdiccion_administrativa",
  "alcance": "nominal",
  "metodo": "reconstruccion_desde_texto_legal",
  "control_efectivo": "NO representado",
  "base_legal": "Ley 1532, art. 1 inc. 4º",
  "fecha_inicio_capa": "1884-10-16",
  "fecha_fin_capa": null,
  "precision_temporal": "dia (promulgacion; entrada en vigencia por publicacion: no determinada)",
  "calidad_geometrica": "mixta_parcialmente_verificada",
  "incertidumbre_principal": "Frontera con Chile = línea actual...",
  "escala_maxima_recomendada": "1:5000000",
  "estado_incorporacion": "APTO_PARA_INTEGRACION_PROVISIONAL"
}
```

## 8. Decisiones pendientes del equipo
1. ¿`fecha_fin_capa` queda `null` («no determinada») o se encadena con el evento siguiente (1944, 1951, 1955) de una cronología verificada?
2. ¿Dónde se muestran las partes `reclamado_*` de la provincia 94 (ver `provincias-actuales.md` §3)?
3. ¿Qué texto exacto lleva el `aviso` en el visor?
4. ¿Se añade un manifiesto `capas.json` con el estado de cada capa para el visor?
