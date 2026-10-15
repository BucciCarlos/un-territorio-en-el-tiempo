# Riesgos y bloqueos para integración/publicación

## Bloqueos obligatorios

| Bloqueo | Evidencia disponible | Estado/acción para destrabar |
|---|---|---|
| Revisión editorial e histórica | Todos los paquetes 6C–6F declaran revisión humana pendiente; 6B conserva `not_approved` y `pending`. | Decisión por escena/evento, con persona revisora, fecha, alcance y evidencia. El estado no cambia por este storyboard. |
| Derechos de publicación | 6C identifica licencias no verificadas; 6D advierte derechos por obra/componentes; 6E no autoriza reproducción; 6F retiene fotos, partituras y facsímiles; 5H clasifica usos A–E y mantiene pendientes. | Revisar texto, citas e imágenes por separado; documentar licencia/permisos y atribución antes de publicar. |
| Consultas y contenido indígena | 5D/5H exige revisión de especialistas y consulta; el alzamiento diaguita conserva rangos de cierre alternativos y no tiene consulta; 6C advierte que no hay mapa de pueblos. | No dibujar áreas cerradas ni narrar experiencias colectivas como homogéneas; definir revisión y consulta apropiadas antes del texto final. |
| Geometrías y localizaciones 6C/6D | Los GeoJSON son vacíos. | No incorporar puntos, rutas o fronteras a partir del nombre de un lugar. Verificar coordenada, precisión, datum, fuente, método y licencia individualmente. |
| Capa 1884 | 5G/6B: seis de nueve, jurisdicción nominal, perímetros en parte apoyados en referencias actuales, procedencia incompleta; Chubut 42°/46° sin resolver. | Mantener desactivada. Resolver Registro Nacional, segmentos, procedencia, escala y leyenda; obtener aprobación humana para mostrarla. |
| Cartografía previa a 1884 | 5G no encontró geometría OHM anterior a 1884 apta; errores de control/reclamo y una derivación con derechos bloqueados. | Excluir del producto. Investigación futura desde documentos y cartografía autorizada; sin reutilizar esas geometrías. |
| Georef actual | CC BY 4.0, atribución y aviso de modificación; 5G separó cinco partes de la feature provincial 94 y registra decisión clasificatoria pendiente. | Si se integra, etiquetar como referencia de hoy, atribuir al Servicio Georef y revisar clasificación/leyenda. |
| Malvinas: capas jurídicas distintas | 6E y 5D distinguen posiciones oficiales y administración efectiva; resolución 2065 no adjudica soberanía. | Revisión jurídica y editorial. Mantener planos separados y sin codificación territorial por banderas/color. No usar la provincia como resolución cartográfica internacional. |
| Recursos de Malvinas y guerra | Geonames/topónimos no equivalen a validación editorial; Belgrano conserva una posición angular no apta como coordenada; las ubicaciones de guerra no forman trayectorias. | Mantener fuera de cámara puntual hasta depurar precisión/licencia; no dibujar navegación, combate ni pecio. |
| Integración 6A real | 6A se desarrolla en paralelo; la interfaz de cámara todavía no fue inspeccionada en esta entrega. | Al estar disponible, inspeccionar contrato y adaptar nombres/callbacks allí; ejecutar los gates del build real antes de aprobar integración. |
| Permisos de publicación del proyecto | 5H informa licencia de las obras del proyecto por definir y 32 revisiones jurídicas abiertas. | Definir licencia, canales y atribuciones compatibles con el concurso; no publicar mientras siga abierto. |

## Contenido respaldado y potencialmente aprobable

“Respaldado” significa que el paquete registra fuentes y alcance suficientes para pasar a revisión; no significa aprobado ni libre de derechos. Prioridad: fuentes normativas/documentales directamente enlazadas y acontecimientos de alcance acotado; escenas 6D/5H que preservan fecha y limitaciones; cronología de símbolos en 6F con indicación de diferencias entre creación, uso y estandarización; escenas Malvinas con citas identificables y planos explícitos. Cualquier texto final debe contrastarse en su fuente y no extrapolar su alcance.

## Contenido condicionado

- Fechas tradicionales y conflictos de secuencia de las fundaciones 6C.
- Virreinato y reformas administrativas que dependen de transcripción/fecha normativa no cotejada en fuente primaria completa.
- Acontecimientos 5H clasificados `solida` pero con revisión y derechos pendientes; candidatos condicionados mantienen exactamente su condición.
- Campañas, rutas, campos de batalla y consecuencias con fuente secundaria o localización no precisa.
- Discrepancias de fechas 10/11 (Pacto de Flores), 4/5 (Ley 947), 15/16 (Ley 14.408) y promulgación parcial de Ley 23.775.
- Los diez pasos Malvinas: fuentes parcialmente leídas, límites de interpretación y derechos aún pendientes.
- Ilustraciones de bandera de 1812, banderas de Macha, música y sello; una fuente factual no concede permiso gráfico.

## Contenido excluido en este ciclo

- Toda imagen generada por IA.
- Polígonos culturales o fronteras precoloniales cerradas.
- Límites históricos, áreas de control o rutas militares deducidos por continuidad o cronología.
- Geometrías OHM pre-1884 rechazadas o con derechos/procedencia defectuosos; capa 1884 y Georef no activadas sin decisión.
- Testimonios, imágenes, mapas, audios, partitura o reproducciones sin licencia o permiso acreditado.
- Cualquier candidato marcado `publicable=false`, condicionado o excluido que no haya superado su proceso original de revisión.
- Capa de mundiales en la línea principal o habilitada por defecto.

## Mejoras opcionales posteriores

- Vistas documentales/facsimilares con permiso y transcripción cotejada.
- Cartografía histórica de intendencias o jurisdicciones reconstruida desde fuente primaria, con incertidumbre por feature y licencia derivativa.
- Testimonios de veteranos, familiares, civiles y comunidades isleñas con consentimiento y contexto adecuado.
- Capa de cambios institucionales por fecha/implementación, una vez que las geometrías y la semántica estén autorizadas.
- Probar animación/cámara en dispositivos reales, además de movimiento reducido, lectores de pantalla y navegación de teclado.
