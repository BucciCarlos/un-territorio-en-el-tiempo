# Fase 6N — Auditoría cartográfica y visual independiente

**Corte: 15 de octubre de 2026. Solo investigación; cero autorizaciones y todo `publicable=false`.**

## Resultado ejecutivo

**No se identificó en el conjunto auditado una nueva capa vectorial de límites políticos históricos que reúna hoy permiso suficientemente claro, respaldo histórico y validación geométrica para publicación inmediata.** Eso no significa que no existan datos: existen vectores oficiales/académicos, reconstrucciones abiertas y mapas de época con permisos aprovechables, pero tienen bloqueos distintos.

| Recurso | Qué existe realmente | Uso defendible y pendiente |
|---|---|---|
| Límites políticos históricos nuevos listos | **0** | No activar mapas rechazados para completar visualmente períodos |
| Cortes censales existentes | **10, 1869–2010** | Reconstrucción estadística CC BY 2.5 AR; secundaria, sin convertirla en soberanía/control |
| Referencias de cámara 6I | **36 puntos candidatos** | Dos identidades de sitios patrimoniales; los demás son referencias actuales/regionales. Revisión y licencias por componente |
| Gobernaciones 1884 | **6 candidatas de 9** en 5G | Fuera de publicación según 6B/6K/6L; no se rehabilitan aquí |
| ANIDA | Vectores ArcGIS disponibles; mapas y fascículo con fuentes identificables | Sin permiso abierto específico comprobado para publicar vectores adaptados; obra editorial NC-ND |
| HGIS de las Indias | Vectores académicos; metadatos actuales recuperados | Tres conjuntos consultados declaran NC-SA; licencia de enciclopedia distinta |
| OHM / Cliopatria | Datos abiertos con condiciones por fuente/elemento | Licencia no corrige defectos argentinos comprobados en 5G |
| Archivos de época | Buenos Aires urbano 1867/CNIG; Parish y Page/LoC | Rásteres, no capas provinciales listas. Permisos, binarios y georreferenciación se distinguen |
| Natural Earth físico | Dominio público declarado; tierra y costa disponibles | Mejor candidato de contexto sudamericano sin países; aún requiere preparación y revisión de archivo |
| Áreas indígenas con núcleo e intensidad ya validados | **0** | Hay evidencia regional y de asentamientos, no una superficie de intensidad lista |

## Qué se revisó y qué no se repitió

Se leyeron los informes 6A/6H/6J, 5E/5G, 6B, 6G y 6I y se utilizaron las reservas consolidadas de 6K/6L. No se reconstruyeron las relaciones OHM ni se volvió a ejecutar la auditoría perimetral de 1884. Las discrepancias de 5E quedan subordinadas a sus correcciones en 5G y a la restricción posterior de 6B.

Se hicieron consultas focalizadas nuevas: configuración del MapJournal aportado, sus series y webmap; metadatos del servicio y de la capa 18; aviso ANIDA y fascículo; tres conjuntos específicos HGIS; declaraciones de OHM/Natural Earth; fichas de archivos y fuentes de presencia indígena. [fuentes.csv](fuentes.csv) distingue lectura parcial, metadatos, antecedente y acceso fallido. Los recursos guardados son **metadatos y avisos, no features ni imágenes ANIDA**. Las consultas públicas no incluyeron contactos ni solicitudes de permisos.

Se vieron cinco capturas existentes de **6J**, identificadas y fijadas por SHA-256 en [evidencia-visual.json](evidencia-visual.json), y se leyó código sin ejecutarlo. Los fragmentos completos consultados se conservaron en `instantanea-codigo.json`. **No se verificó visualmente la implementación final de 6M**: las capturas no prueban su estado, y el código puede cambiar legítimamente mientras Sonnet trabaja. Una recomendación ya resuelta en 6M deberá comprobarse antes de repetirse.

## Hallazgo visual principal

En V1, la escena 1776–1784 está acompañada por una silueta nacional azul, provincias actuales y nombres actuales dominantes. La advertencia existe, pero la composición favorece una lectura anacrónica. V4 mantiene límites contemporáneos como protagonistas alrededor de una fundación cuyo lugar no se verifica. V2 muestra competencia entre controles, chips, ficha y navegación en móvil. V3 resalta Malvinas intensamente sobre el contexto nacional; el significado del foco necesita mantenerse separado del título soberano.

La mejora inmediata más eficaz es **cambiar la jerarquía del mapa**, junto con selección textual: referencia actual opcional y apagada al inicio, capa histórica protagonista cuando exista un corte validado, lugares/documentos como protagonistas cuando falte. No llenar ese vacío con polígonos no revisados. Natural Earth físico ofrece una vía posterior para quitar el contorno nacional como marco obligatorio.

## IGN/ANIDA: respuesta breve

La cadena técnica llega del MapJournal a MapSeries, de allí al webmap `d4f99d2cf482492da17d5746bf966eaa` y a `ANIDA/argymundo_formterrit`. La capa 18 es vectorial y permite consulta; **posibilidad de extraer datos no equivale a permiso de transformación**. El aviso ANIDA y el fascículo declaran NC-ND; el ítem de la app no aporta una licencia alternativa y el metadato del servicio solo acredita IGN. Hay fuentes editoriales previas, sin trazabilidad de construcción por segmento.

El mapa rotulado 1782 incluye categorías asociadas a reformas posteriores; el intervalo no se debe copiar como una fotografía del día de la Ordenanza. Los esquemas 1820–1825 y 1825–1852 condensan situaciones de fechas diferentes. El detalle está en [auditoria-ign-anida.md](auditoria-ign-anida.md). No se digitalizaron límites, no se descargaron features y no se trasladaron términos de Capas SIG a ANIDA.

## Representación indígena

**Puede sostenerse contexto regional documentado**, especialmente infraestructura andina y paisaje de Humahuaca, valles Calchaquíes con cambios/retornos de asentamiento y lugares de misiones guaraníes en tiempo colonial. Pampa/Salinas tiene evidencia de redes del siglo XIX; no se puede trasladar al período precolonial. El Chaco requiere mayor extracción de evidencias y revisión. Estos casos tienen alcances diferentes y no producen seis polígonos étnicos.

El piloto de investigación más concreto para combinar presencia y cambio temporal es **Valles Calchaquíes**, con lugares nombrados y desplazamientos/retornos documentados. No hay aún geocodificación histórica revisada, núcleo cuantificado, banda de incertidumbre o permiso de figuras que habilite una mancha. Pintar un gradiente requiere definir qué mide y qué observaciones lo justifican. Ni un núcleo oscuro ni un borde suave sustituyen evidencia, datación y revisión indígena. Véase [presencia-indigena.md](presencia-indigena.md).

## Lógica temporal recomendada

1. Base física de orientación, sin presentar costa actual como paleogeografía.
2. Capa histórica **fechada y categorizada**, si existe: jurisdicción, reclamo o control documentado. Puede haber superposición o ausencia de geometría.
3. Presencia/asentamientos indígenas con intervalos y fuentes propios, persistentes cuando corresponda; no se borran por el inicio de una jurisdicción colonial.
4. Límites actuales como referencia separada mediante interruptor independiente, inicialmente apagado en historia.
5. Censos como experiencia complementaria. Ningún año censal define el contorno político de esa fecha.
6. Malvinas como hilo con cronología propia y planos de historia, guerra y posguerra, sin codificar soberanía por color.

Separar fecha del documento, vigencia jurídica, evidencia de ocupación y fecha de reconstrucción cartográfica. Si no existe estado espacial validado para un año, mantener el contexto o mostrar documento: no interpolar fronteras. Un desplazamiento de cámara es presentación, no itinerario histórico.

## Qué realizar antes del cierre

**Priorizar N01/N02 en su variante mínima, N03/N04 y la lectura móvil N08**: reducir anacronismo, aclarar qué representa cada capa, filtrar lo no autorizado y corregir la lectura. N06/N07 y las correcciones de 6L pueden reforzar los lugares/documentos sin geometrías nuevas. Revisar N09/N10 según lo ya resuelto en 6M.

No comprometer para el estreno nuevas áreas indígenas, nuevos contornos virreinales o provinciales, digitalización de ANIDA, mapa 1884 o georreferenciación de grandes rásteres. Son trabajos posteriores con sus propios permisos y validación. Los costes de [diez-mejoras-prioritarias.md](diez-mejoras-prioritarias.md) son estimaciones de implementación, no incluyen investigación ni decisiones humanas y no garantizan llegar al cierre.

## Entregables y validación

- [matriz-capas-historicas.csv](matriz-capas-historicas.csv): **20 filas** por período/uso, fuente, estado, permiso, precisión y pendientes.
- [auditoria-ign-anida.md](auditoria-ign-anida.md): cadena de procedencia, metodología y derechos.
- [presencia-indigena.md](presencia-indigena.md): casos documentados, requisitos del gradiente y cambios temporales.
- [diez-mejoras-prioritarias.md](diez-mejoras-prioritarias.md): diez problemas con evidencia, recomendación, riesgo, coste y viabilidad.
- [riesgos-derechos.md](riesgos-derechos.md): permisos y bloqueos por componente.
- [validaciones.md](validaciones.md): reproducción local de controles; no certifica verdad histórica ni derechos.

Ningún archivo de frontend, data o investigación anterior fue modificado. No se ejecutaron builds/tests de otras fases, no hubo commits, despliegues, correos ni solicitudes a terceros. Todo permanece no publicable y pendiente de decisiones humanas.

### Concurrencia constatada al cerrar

El control final detectó que varios archivos de código actuales ya difieren de la instantánea leída, coherentemente con el desarrollo paralelo. Se conserva la evidencia original y se informa la diferencia en `validacion.json`; no se restaura código ni se presenta esta entrega como revisión final de 6M. Las cinco observaciones visuales siguen referidas a las capturas 6J identificadas por hash.

**Resultado mecánico:** 17 controles y 16 pruebas negativas satisfactorios. Comprueban cobertura, integridad y estados; no rehabilitan ninguna geometría ni certifican derechos.
