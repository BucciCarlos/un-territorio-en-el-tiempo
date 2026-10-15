# Viabilidad de representación

## Decisión

**Sí puede construirse un atlas con geometrías existentes y reutilizables, si se define como atlas de reconstrucciones censales desde 1869. No está resuelta una secuencia de fronteras políticas auténticas para todo el recorrido histórico.** Para las etapas anteriores y los cambios no representados por censos, la opción más defendible hoy es referencia actual con eventos documentados. Cliopatria queda como material de investigación hasta revisión específica.

Esto cambia el alcance disponible respecto de Fase 2A, sin rehabilitar sus capas ANIDA: licencia abierta y precisión geométrica no convierten un departamento censal en soberanía, ocupación militar, jurisdicción legal o territorio indígena.

## 1. Tres estrategias

| Estrategia | Alcance disponible | Rigor alcanzable y límites | Permisos | Esfuerzo pendiente estimado |
|---|---|---|---|---|
| **A. Polígonos históricos auténticos reutilizables** | No se confirmó una serie de límites políticos contemporáneos a los hechos. Hay vectores de reconstrucción censal y polígonos políticos muy generales en Cliopatria. | Una geometría real en un archivo es verificable; su frontera histórica necesita evidencia independiente. CONICET sirve para cartografía estadística aproximada, no para prometer exactitud fronteriza. | CC BY 2.5 AR para serie censal; CC BY 4.0 para Cliopatria. Ambos bajo permiso declarado del depositante, con incertidumbres de insumos documentadas. | Atlas censal: 2–5 jornadas de integración/revisión de presentación; rendimiento móvil puede exigir otro proceso de generalización. Atlas político completo: sin estimación fiable mientras falten fuentes. |
| **B. Reconstrucciones propias documentadas** | Posible por unidad, corte o segmento con originales reutilizables. Parish permite un ejemplo urbano; no se recuperó base nacional histórica abierta suficiente para todos los cortes. | Georreferenciación con controles, error documentado, fuente por segmento, fecha de vigencia y representación de zonas inciertas. Validación historiográfica independiente. No dibujar cierres de polígonos donde la fuente solo acredita una ciudad o un límite parcial. | Verificar original, escaneo, base geográfica e interpretación. El producto propio no borra obligaciones de los insumos. Ninguna fuente ANIDA restringida como molde. | Piloto acotado: aproximadamente 1–3 semanas por corte con fuentes completas y revisión disponible; un atlas nacional requiere varias iteraciones y especialistas. No es un compromiso de plazo. |
| **C. Mapa actual y eventos puntuales** | Base Natural Earth incluida. Puntos históricos y capas temporales deberán incorporarse a partir de fuentes verificadas; esta fase no produjo un catálogo de eventos. | El fondo se rotula como referencia actual; cada evento diferencia fecha, precisión espacial y qué afirma su fuente. Una fundación, tratado o campaña no llena un polígono de control. | Natural Earth PD; IGN actual con sus condiciones si se prepara. Cada coordenada, texto, imagen o base de eventos necesita derechos y procedencia propios. | Base disponible. Piloto de 10–20 eventos: 3–7 jornadas de curación y revisión, más integración; depende de que las fuentes aporten coordenadas y fechas verificables. |

Estimaciones orientativas para una persona con experiencia GIS y desarrollo web, con acceso a revisión histórica. No incluyen una investigación de archivo abierta ni representan trabajo ya realizado.

## 2. Cobertura y bloqueos

| Período/objeto | Qué está disponible | Qué sigue bloqueado |
|---|---|---|
| Antes de la colonización y siglos XVI–XVIII | Referencia actual para eventos que se documenten | Polígonos de pueblos o control territorial con fuentes abiertas verificadas; no extrapolar desde censos o centroides modernos |
| 1776–1810, incluida la organización de 1782 | Posible representación puntual; plano urbano de Buenos Aires con fecha representada 1767 | Intendencias y virreinato vectoriales con derechos y rigor resueltos; plano urbano no cubre jurisdicciones coloniales |
| 1811–1861 y períodos 1820–25, 1825–52, 1852–61 de Fase 2A | Cliopatria abierto como hipótesis cartográfica agregada; plano urbano de 1825 | Publicación de sus polígonos como fronteras históricas precisas y equivalentes a los mapas de Fase 2A; provincias interiores aún sin serie abierta preparada |
| 1869, 1895, 1914 | Cortes censales preparados, 291/424/454 registros | No describen expansión estatal, territorios controlados ni cambios continuos entre censos |
| 1884–1943 | Cortes censales 1895 y 1914 dentro del período | No equivalen al mapa de provincias/territorios de 1884 ni cubren automáticamente Los Andes, cambios legislativos o toda la vigencia del intervalo |
| 1943–1954 | Corte censal 1947, con `TERR1947` | No se sustituye todo el período por 1947. Agrupar esa columna requeriría validar el objeto y su fecha; no se hizo una capa política derivada |
| 1955–1990 | Cortes censales 1960/1970/1980; variante CF 1960 | Provincialización y límites políticos en una fecha exacta no deducibles de estos cortes; 1991 es otro corte, fuera del período |
| 1991/2001/2010 | Reconstrucciones censales preparadas | Comparabilidad de códigos/áreas con años anteriores sin concordancias documentadas |
| 2022 | SHP INDEC técnicamente presente en el ZIP | Redistribución de ese archivo con una licencia abierta específica no acreditada; no es un undécimo corte publicado en el paquete |
| Actualidad | Referencia regional Natural Earth; IGN Provincia descargada | IGN requiere corregir/documentar un vértice polar y verificar fecha; tampoco es sustituto retroactivo de fronteras |

Los bloqueos de ANIDA permanecen para **todas sus capas derivadas**, no solo para los años anteriores a 1869. Los cortes CONICET resuelven una categoría distinta; no son un reemplazo exacto por fecha de los siete mapas de Fase 2A.

## 3. Calidad histórica y decisiones de presentación

Las notas CONICET explican el método retrospectivo sobre departamentos INDEC 2010, con revisión de cambios significativos. También admiten unidades aproximadas delimitadas para asociar tablas, aun sin una cartografía previa. La v2 corrige 1947 y 1960 y reconoce un polígono aproximado para Zona Nacional Puerto La Plata. No entrega precisión métrica, fuentes por cada borde ni un intervalo de confianza espacial. Los sectores antárticos e islas fueron simplificados **por el autor**; que nuestro pipeline no simplifique no convierte el original en detalle íntegro.

Por tanto, la calidad es adecuada como **soporte aproximado de tabulación censal histórica**, condicionada para análisis de superficies, e insuficiente para presentar como ciertos límites jurisdiccionales de época o control efectivo. No hay una certificación historiográfica independiente de todas las 4.791 entidades en esta fase.

La interfaz deberá mantener visibles:

- Categoría y año censal; carácter aproximado/no oficial; soporte de provincias actuales y límites de comparabilidad.
- Diferencia entre reclamos y administración efectiva en Malvinas, islas y Antártida. Su inclusión en una capa no implica cobertura poblacional efectivamente censada.
- Datos faltantes como desconocidos; no convertir códigos vacíos o falta de geometría en cero habitantes o ausencia de pueblos.
- Advertencias de códigos duplicados y reparaciones. `LINK_` no es identidad estable entre censos.
- Identidad del mapa base actual. Su criterio de facto y escala no se usan como evidencia de fronteras pasadas ni para cerrar huecos históricos.

## 4. Secuencia recomendada

Comenzar con los diez cortes censales, manteniendo una explicación metodológica, y agregar un modo separado de eventos sobre referencia actual. Para comparar cifras de población hará falta curar tablas con sus propios permisos y resolver las uniones ambiguas; esta fase aporta geometrías, no esas cifras.

Abrir después un piloto B de una jurisdicción pequeña, cuando exista una fuente nacional/provincial con reproducción compatible, controles geográficos y revisión especializada. Cliopatria puede servir para comparar propuestas, pero sus nombres y límites deben validarse por intervalo antes de cualquier inclusión pública.

No interpolar fronteras, no calcular crecimiento del control estatal mediante diferencias entre censos y no disolver `PROV_COD` para fabricar provincias históricas. Las comparaciones entre fuentes de categorías diferentes deberán ser explícitamente cualitativas.
