# Fase 2C — Viabilidad de representación

Fecha: 14/10/2026. Hay geometrías reutilizables; el significado y la resolución histórica limitan lo que puede contar el atlas.

## Comparación de estrategias

| Estrategia | Alcance acreditado hoy | Rigor exigible | Permisos | Esfuerzo estimado pendiente |
|---|---|---|---|---|
| **A. Polígonos históricos auténticos/reutilizables** | Ninguna serie nacional de fronteras políticas exactas y contemporáneas de cada corte fue confirmada. Sí hay diez cortes CONICET aproximados y 29 registros Cliopatria | Presentarlos como reconstrucciones de cada productor; la validez geométrica no prueba autenticidad histórica | CC BY 2.5 AR para CONICET; CC BY 4.0 para Cliopatria, con reserva sobre linaje de insumos | CONICET: 2–5 días de integración/optimización y revisión editorial; revisión histórica por entidad no incluida. Cliopatria: revisión experta antes de estimar adopción |
| **B. Reconstrucciones propias** | Posibles estudios de cortes 1884/1955 y zonas locales con originales reutilizables como Buenos Aires 1867; no realizadas aquí | Fuente por línea, vigencia normativa, datum/meridiano histórico, control de georreferenciación, alternativas ante límites vagos, revisión historiográfica | Solo desde insumos con derechos compatibles por archivo; atribuir y conservar obligaciones. Original antiguo ≠ escaneo libre | Piloto local o 1–2 jurisdicciones: 1–3 semanas; serie nacional de varios cortes: meses según documentación y revisión |
| **C. Mapa actual + eventos y capas temporales sin fronteras inventadas** | Referencia Natural Earth validada; IGN actual tras validar un archivo. Eventos de la Fase 2B pueden alimentar otra preparación documentada | Distinguir geografía actual de ubicación del evento; coordenada aproximada y fuente. No sombrear el país actual como territorio histórico | Natural Earth dominio público; IGN términos propios; hechos/textos/imagenes deben conservar su procedencia y permiso individual | 3–7 días para piloto con eventos ya contrastados; digitalizar/coordenar fuentes nuevas añade tiempo |

Las estimaciones son de planificación, no horas medidas ni compromiso de entrega. No incluyen despliegue, frontend completo ni asesoría externa. La Fase 2C preparó datos/evidencia, no construyó la app.

## Qué significan los polígonos disponibles

**CONICET** es una reconstrucción retrospectiva para asociar tabulados censales a espacios aproximados. El autor conserva bordes modernos cuando no documentó una modificación significativa, omite cambios pequeños difíciles de reconstruir y admite polígonos trazados artificialmente para no dejar datos sin cartografía. No debe calificarse como mapa oficial histórico. Tiene nombres utilizables, pero los códigos de provincia siguen provincias actuales.

Ejemplos de límites: «Patagonia resto» en 1869 no es demostración de dominio estatal; las unidades «Fronteras» o «Puerto» son aproximaciones; el polígono de Zona Nacional Puerto La Plata de 1960 carece de documentación precisa de límites según v2. `TERR1947` permite examinar agrupaciones del corte censal; disolverlo no convierte el resultado en un límite jurisdiccional validado para todo 1943–1954.

Las notas incorporan Malvinas para cortes tempranos y sector antártico/islas desde 1947 como decisión del autor. Su presencia no prueba población censada, control efectivo ni una frontera internacional resuelta. Deben distinguirse referencias geográficas, reclamos y administración. No inferir que todo espacio pintado estaba censado ni que lo no pintado estaba deshabitado.

**Cliopatria** aporta polígonos políticos aproximados de escala mundial. El método combina tratados, ocupación y asentamientos; no tiene una variable que certifique control efectivo uniforme. Los nombres e intervalos argentinos requieren contraste. Su geometría válida no lo habilita como verdad historiográfica ni como relleno del vacío anterior a 1869.

## Períodos: disponible frente a bloqueo

| Período / cuestión | Qué puede mostrarse con evidencia de esta fase | Qué permanece pendiente |
|---|---|---|
| Precolonial y territorios indígenas | Referencia física contemporánea y, cuando se prepare con fuentes apropiadas, puntos/redes/rutas con incertidumbre | No se confirmó serie poligonal abierta validada de presencia, influencia o control indígena |
| 1782 y período colonial | Eventos/documentos con fuente; mapas primarios que aún se adquieran | No hay polígonos nacionales de intendencias autenticados y listos. Un imperio mundial no reemplaza intendencias |
| 1820–1825, 1825–1852 | Cliopatria permite investigación aproximada desde 1811; Parish 1839 es fuente primaria pendiente de adquirir | No se confirmó serie de provincias soberanas/fronteras de esos períodos |
| 1852–1861 | Tres registros de State of Buenos Aires para 1853–1860 son candidato abierto | No se validaron polígonos contra fuentes argentinas ni cobertura 1852/1861 con ese nombre |
| 1869, 1895, 1914 | Cortes censales aproximados CC BY | No extenderlos a todos los años vecinos ni convertirlos en control efectivo |
| 1884–1943 y cortes administrativos 1900/1943 | Cortes censales 1895/1914; investigación propia desde actos legales | Falta serie auténtica de gobernaciones, Los Andes y cambios de vigencia. El censo no reemplaza Ley 1532 ni actos posteriores |
| 1943–1954 | Corte 1947 y su `TERR1947` con advertencias | No equivale al intervalo completo: falta distinguir cambios 1944/1951/1953/1955 y fechas de aplicación |
| 1955–1990 | Cortes 1960/1970/1980 | No son fronteras de 1955 ni prueban gobiernos provinciales efectivos desde la sanción de leyes |
| 1991/2001/2010 | Cortes departamentales del productor | Comparabilidad estadística requiere tabla de correspondencia validada, que no vino en este ZIP |
| 2022 | Capa oficial incluida en el original, examinada técnicamente | Excluida de la entrega reutilizable por licencia específica no acreditada; no queda habilitada por estar dentro del ZIP |

Los bloqueos son distintos: **ANIDA tiene un bloqueo de permiso para publicar derivados**; CONICET tiene limitaciones de interpretación/linaje; Cliopatria, revisión histórica pendiente; originales LoC, adquisición pendiente; INDEC 2022, permiso específico pendiente. No atribuir todos los vacíos a falta de licencia.

## Recomendación realizable

Construir un **atlas de cortes censales reconstruidos, 1869–2010**, combinado con estrategia C para contexto temporal. Selector de diez fechas discretas, fichas de unidades con fuente y precisión aproximada, comparación visual sin afirmar continuidad automática. Antes de publicar, revisar casos sensibles/ambiguos y mostrar avisos visibles. No calcular cambios de población/área como si los códigos fueran entidades invariantes.

Para un atlas de **fronteras políticas auténticas o control territorial efectivo desde 1782**, la respuesta sigue siendo **no con lo validado hoy**. B puede ampliar el alcance con trabajo propio legítimo; no se inicia un trazado especulativo ni se presenta a CONICET como sustitución temática de ANIDA.

## Calidad técnica y paquete

El paquete `datos/frontend/catalogo-2c.json` contiene diez GeoJSON gzip, 4.771 registros e IDs únicos por corte/fila. Conserva precisión original y todos los atributos. Repara tres anillos de Piedra Blanca y orienta anillos conforme a GeoJSON; sin simplificación, recorte ni eliminación de entidades. **Las geometrías son individualmente válidas**, pero se conservan pequeños solapamientos originales y no se certifica una partición completa sin huecos.

Tamaño: **111.660.769 bytes comprimidos**, 358.118.466 bytes descomprimidos; cada corte, aproximadamente 7,9–12,3 MB gzip. Es una base de preparación verificable, **no un paquete optimizado para cargar entero en el navegador**. Carga por fecha y optimización posterior con bordes compartidos, medición de diferencias y registro de cambios. No simplificar independientemente los polígonos y declarar que forman una cobertura topológica perfecta.

La interfaz debe gestionar las geometrías que alcanzan el polo: Web Mercator no representa latitud −90. Usar encuadres/insets o proyección apta y explicar cualquier tratamiento; no recortar o eliminar silenciosamente el sector antártico ni convertirlo en control efectivo.
