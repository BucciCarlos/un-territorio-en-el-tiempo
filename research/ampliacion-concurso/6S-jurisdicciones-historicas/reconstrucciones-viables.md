# Reconstrucciones originales: alcance y método

No se generaron polígonos, líneas ni coordenadas. Las siguientes son **propuestas metodológicas**, no datos geográficos disponibles. La evidencia no permite cerrar una frontera nacional continua. No corresponde crear una carpeta de geometrías candidatas vacías para aparentar ese resultado.

## Pilotos priorizados

| Prioridad | Piloto y fuentes | Resultado legítimo si pasa revisión | Motivos de detención |
|---|---|---|---|
| 1 | ER 1862, G01/S03; contraste de leyes provinciales todavía pendiente | Raster georreferenciado del documento; segmentos departamentales dibujados en él, con incertidumbre. Un polígono sólo si todos sus segmentos cierran con evidencia | Derechos de copia pendientes; curso histórico de ríos, islas, meridiano y fechas de estadísticas/relevamiento no resueltos |
| 2 | Decreto ER/Corrientes 1814, G13/S24–26 | Línea jurídica segmentada por referencias fluviales; no control efectivo. Comparación de lecturas antes de unir | Corrientes, Aguarachay, Curuzú-Cuatiá y Miriñay requieren identificación histórica. Fecha del índice discrepante. La hidrografía moderna no se adopta automáticamente como la de 1814 |
| 3 | BA administrada 1858, G02/S04; Constitución 1854 S41 | Líneas de frontera representadas con trazado/documentación por tramo; comparación de declaración y representación de administración | Frente militar no delimita necesariamente toda administración; tolderías y caminos no demuestran dominio. No inventar el cierre sur/oeste |
| 4 | Arrowsmith 1806, G11/S53, ya auditado en 6O | Raster histórico parcial georreferenciado, etiquetado como representación de su autor | Original institucional bloqueado en 6O; límites por verificar y cobertura incompleta |
| 5 | Cruz Cano 1775, G09/G10 | Raster anterior al virreinato; eventualmente segmentos explícitos documentados con contraste independiente | Escala continental y estados de plancha; dos copias de una obra no validan entre sí la historia |

Córdoba 1866 y catastro BA1864 esperan acceso a copias completas. Oroño1869 sólo admite, si se cierran derechos, una **capa de propuesta** con categorías de su propia leyenda; no una reconstrucción de lo vigente. El esquema pos-Puno no se acepta como base métrica. El Chaco proyectado no habilita geometrías de ocupación ni polígonos por etiquetas de pueblos indígenas.

## Protocolo ejecutable para una futura digitalización

1. **Identificar documento**: ejemplar, plancha/edición, cartela y leyenda completas. Registrar fecha de producción, de información y de representación por separado. Sellos modernos no datan el mapa. Deducir un año por el catálogo no basta para ampliar su vigencia.
2. **Resolver derechos antes de producir derivados destinados a publicación**: matriz de obra/copia/edición y prueba conservada. Una investigación documental no exige aprobar el recurso para el sitio.
3. **Definir el objeto**: A legal, B administración, C reclamo/proyecto, D presencia/control indígena, E referencia actual. Un mismo documento puede contener varios, en features separados. No se permite colorear todos con una sola semántica.
4. **Transcribir cada segmento antes de trazar**: nombre histórico, cláusula o símbolo, página/cuadrícula, extremos descritos, interpretaciones alternativas y fuente independiente. Mantener sin resolver el tramo ambiguo.
5. **Georreferenciar**: identificar retícula y meridiano; declarar CRS de origen conocido o desconocido. Elegir puntos estables visibles y fuentes de referencia con permiso. No cargar longitudes históricas directamente como WGS84. Comparar modelos sencillos; no usar deformaciones complejas sólo para hacer coincidir provincias actuales.
6. **Medir**: separar puntos de ajuste y de comprobación, publicar residuales y error fuera de muestra, distribución espacial, resolución del original, método y software/versiones. No hay RMSE medido en esta fase; no se prescribe un umbral universal ficticio. La aceptación depende de escala de visualización y revisión cartográfica.
7. **Digitalizar**: seguir el trazo documentado, no bordes de manchas ambiguas. Ríos históricos necesitan evaluación de cambios; costas y límites vigentes sólo sirven de referencia rotulada. No copiar geometrías modernas para completar silenciosamente un anillo.
8. **Validar**: topología, cruces, segmentos compartidos, huecos legítimos, escala, fechas y contradicciones entre fuentes. No aplicar `buffer(0)` ni simplificación para ocultar una disputa. Si un anillo no cierra documentalmente, entregar LineString parcial o entidad sin geometría.
9. **Revisión humana**: historia, cartografía y derechos. Publicar el método y las alternativas; no llamar «delimitación oficial» a una reconstrucción aproximada. Conservar siempre `publicable=false` hasta decisión humana explícita.

## Ficha de segmento que deberá acompañar cada geometría

```text
segmento_id; entidad_ids; plano; acontecimiento_id;
fuente_id; ejemplar; pagina_o_cuadricula; clausula_o_simbolo;
fecha_juridica; geometria_desde; geometria_hasta; precision_temporal;
fecha_produccion_mapa; fecha_datos_mapa;
crs_origen; meridiano; crs_salida; controles_archivo; residuales_archivo;
metodo; software_version; trazador; fecha_trazado;
interpretacion; alternativa; incertidumbre_motivo; incertidumbre_metros_si_medida;
derechos_prueba; atribucion; revision_historia; revision_cartografia;
revision_derechos; publicable=false
```

Vacío no significa cero: error desconocido, fecha desconocida y límite ausente deben conservarse como tales. No se asigna licencia, precisión métrica ni geometría de salida hipotética en este paquete.
