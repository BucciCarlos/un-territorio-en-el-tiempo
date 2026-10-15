# Fase 6D — Conflictos, independencia y construcción territorial

**Fecha:** 15/10/2026. **Estado:** paquete de investigación en revisión; cero acontecimientos aprobados para publicación y cero geometrías verificadas. Alcance de escritura: `research/ampliacion-concurso/6D-conflictos-territorio/`.

## Resultado

El paquete reúne **48 fichas cronológicas**, **20 ampliaciones de conflicto/batalla** y **84 referencias** con URL y localizador cuando existe. Los hechos reutilizados mantienen IDs originales 5F/5H; las fichas de batalla conservan IDs `b-*`. Solo se añadieron dos IDs nuevos para la primera invasión/reconquista (1806) y la defensa contra la segunda invasión (1807). Los nuevos registros están `publicable: false`.

`localizaciones.geojson` contiene cero features. Es la decisión respaldada por los insumos: 5F dejó todas las localizaciones como `unlocated` y las fichas de batalla no documentan coordenadas del campo con datum, precisión y procedencia. Un topónimo como “Tucumán” o “San Lorenzo” no fija el punto del combate; centro urbano, monumento, fortín o puerto tampoco son sustitutos automáticos. No se dibujaron rutas ni fronteras.

## Revisión de fases anteriores

| Fase | Reutilización | Corroborado / condicionado | Excluido o retenido | Consecuencia para 6D |
|---|---|---|---|---|
| **5C** `revision-editorial/FASE5C.md` | Verificación y reservas sobre leyes 947, 14.037, 23.775, Ordenanza de Intendentes, Pacto de Flores y Salinas Grandes | Corroboración propuesta acotada para algunos textos; no es aprobación humana. Fechas o alcance con reservas siguen condicionados | Salinas Grandes 1841 retenida; Ley 954, campañas 1879–1884 y otros candidatos del corte 4C excluidos; afirmaciones erróneas sobre 23.775/14.037 y “remover” se descartan | El paquete no promueve ni corrige en silencio. Se usan los límites y fechas cautas de 5C; revisar revisión indígena y derechos |
| **5F** `relato-historico-ampliado/FASE5F.md` | Se reusan 34 IDs de cronología y los 20 IDs de batallas. Se consultan secciones de independencia y fichas de autoridades como referencia | 6 núcleos de hitos con corroboración acotada; 34 condicionados. En batallas: solo Tucumán figura corroborada, dentro del alcance del parte; San Lorenzo, Salta y el resto condicionados. Todos siguen revisión pendiente y sin ubicación | Hitos anteriores a 1806 omitidos del período narrado; `h35-territorios` no se duplica porque es la misma Ley 1532 que `ley-1532-1884` | No copiar “corroborado” como “publicable”. Se mantienen afirmaciones, localizadores, autoridad y reservas canónicas en `canonicalSourceRecord` |
| **5H** `contenido-editorial-v2/FASE5H.md` | Se reusan IDs de tratados/normas posteriores a 1806, incluido Pilar, Cuadrilátero, Ley Fundamental, San Nicolás, Constitución, Flores, leyes 28/947/1532/14.037/14.408/23.775 | 14 registros 5H aparecían como candidatos documentales en 6B; mantienen `en_revision` y gates humanos/jurídicos/cartográficos pendientes | Alzamiento diaguita sigue candidato condicionado con cierres 1637/1640/1643; Ordenanza 1782 queda fuera de la ventana. No se promueven nombres/fechas o límites controvertidos | Los registros se copian con IDs exactos; 5H no equivale a aprobación. Se precisan consecuencias legales y faltantes en `cambios-territoriales.md` |
| **6B** `integracion-historica-concurso/FASE6B.md` | Se lee el snapshot de 14 eventos, el registro de excluidos y la matriz de capas | 14 eventos en revisión humana e histórica; publicación elegible 0 | Salinas permanece excluida/condicionada; OHM pre-1884 no se incluye; 1884 solo para revisión, nominal y aproximada, no lista para activación | Se preserva el estado de revisión. No copiar las capas congeladas ni asociarlas a hechos por coincidencia temporal |

La selección cronológica evita duplicar fichas compuestas de 5F: el combate de Cepeda de 1820 se conserva como `b-cepeda-1820` y el Pacto del Pilar como `pacto-pilar-1820`; Caseros, San Nicolás, Cepeda de 1859 y Flores siguen el mismo patrón. Las fichas compuestas omitidas quedan enumeradas en `eventos.candidatos.json#reusedIds.notRepeated` para trazabilidad.

## Cronología de lectura

Los detalles íntegros, campos y afirmaciones por fuente están en `eventos.candidatos.json`; las fechas mantienen el campo de precisión de la ficha de origen. La secuencia recomendada es:

- **1806–1807.** `6d-invasiones-britanicas-1806`: invasión, ocupación y reconquista; `6d-defensa-buenos-aires-1807`: segundo intento y defensa urbana. La fuente oficial del [Archivo Histórico de Argentina.gob.ar](https://www.argentina.gob.ar/node/469211) documenta actores, ocupación, rendición y crisis del mando; la pieza del [AGN sobre la reconquista](https://www.argentina.gob.ar/noticias/12-de-agosto-de-1806-la-reconquista-de-buenos-aires) ofrece pistas de documentos de época, sin que 6D haya consultado esos originales. La [Defensa de Buenos Aires](https://www.argentina.gob.ar/noticias/5-de-julio-la-defensa-de-buenos-aires) fecha los combates del 5–7 de julio de 1807.
- **1810–1816.** `h03-crisis-imperial`, `h04-mayo`, `h05-primer-norte`, `h06-gobiernos`, `h07-exodo`, `h08-tucuman`, `h09-asamblea`, `h10-san-lorenzo`, `h11-salta`, `h12-reveses`, `h13-montevideo`, `h14-proyectos-federales`, `h15-sipe-sipe`, `h16-congreso`, `h17-independencia`. Las fichas `b-suipacha`, `b-huaqui`, `b-tucuman`, `b-san-lorenzo`, `b-salta`, `b-vilcapugio`, `b-ayohuma`, `b-montevideo` y `b-sipe-sipe` amplían conflictos sin presentarlos como victorias equivalentes. La independencia se sostiene con actas en el alcance descrito en 5F, no como creación cartográfica automática.
- **1816–1824.** `h18-pehuenches`, `h19-andes`, `h20-maipu`, `pacto-pilar-1820`, `b-cepeda-1820`, `h22-autonomias`, `tratado-cuadrilatero-1822`, `h23-america`, `ley-fundamental-1825`, `h24-presidencia-brasil`; se incluye `b-chacabuco`, `b-cancha-rayada`, `b-maipu`, `b-ayacucho`. Las campañas de San Martín cruzan territorios actuales de Argentina, Chile y Perú: la narración mantiene esa escala sudamericana y no las interpreta como anexión argentina.
- **1831–1862.** `h25-pacto-federal`, `h26-malvinas-1833`, `b-caseros`, `acuerdo-san-nicolas-1852`, `constitucion-1853`, `h28-dos-organizaciones`, `b-cepeda-1859`, `pacto-flores-1859`, `b-pavon`, `h30-pavon-mitre`, `h33-capital`, `ley-28-1862`. `h27` y `h29` se omiten como fichas compuestas para evitar repetir el mismo Caseros/acuerdo o Cepeda/Flores. Se explican la coexistencia y los pactos como proceso, no como fronteras inferidas.
- **1867–1884.** `h31-paraguay`, `ley-947-1878`, `h32-conquista`, `h34-chile`, `ley-1532-1884`. `h32` conserva expansión estatal/desposesión como candidato condicionado; no desglosa rutas de campaña. La Ley 947 documenta plan y financiación, no ocupación efectiva. El mapa de 1884 de 6B sigue aproximado y retenido para revisión.
- **Siglo XX y determinaciones posteriores.** `ley-14037-1951`, `ley-14408-1955`, `h36-provincializaciones`, `h37-onu`, `h38-guerra-malvinas`, `h39-democracia-beagle`, `ley-23775-1990`, `h40-tierra-fuego`. Las declaraciones legales se separan de implementación, promulgación parcial y transferencias. La limitación del decreto 905/90 sobre el artículo 1 de Ley 23.775 se conserva.

La lista incorpora autonomías provinciales, Liga Federal, guerra civil, organización constitucional, Caseros, Pavón, Guerra del Paraguay, tratados, expansión estatal, leyes de Territorios Nacionales y provincializaciones. Cada registro arrastra su condición original y debe leerse con sus afirmaciones y reservas.

## Batallas, consecuencias y localización

Las expansiones `b-*` cubren Suipacha, Huaqui, Tucumán, San Lorenzo, Salta, Vilcapugio, Ayohuma, Montevideo, Sipe Sipe, Chacabuco, Cancha Rayada, Maipú, Ayacucho, Cepeda 1820, Caseros, Cepeda 1859, Pavón y tres hechos de 1982 conservados como contexto de Malvinas. Se muestra por separado el resultado documentado y el alcance de la consecuencia; una derrota en una campaña no se convierte en pérdida territorial argentina si el lugar estaba en otro espacio político, ni una victoria en control del Norte permanente.

Para San Lorenzo, Tucumán y Salta, 5F da lugar nombrado y fuentes institucionales, pero no coordenada del campo de batalla. El archivo `localizaciones.geojson` está vacío hasta que se reúna evidencia cartográfica del lugar preciso, con datum, precisión, método y derechos. Ninguna ruta de San Martín ni de los ejércitos se incluye: el relato geográfico de campaña puede decir qué regiones conecta, pero una línea necesita fuentes de itinerario para cada tramo.

## Derechos, documentos y siguientes verificaciones

`fuentes.csv` reúne 78 referencias. Diferencia documento primario, transcripción, fuente institucional, bibliografía académica e informe heredado en el campo de método/lectura. No todos los textos fueron leídos completos y la fuente oficial no se trata automáticamente como bibliografía académica.

Las normas se enlazan en sus fichas. Para cambios legales se priorizan textos de normativa nacional: [Ley 14.037](https://www.argentina.gob.ar/normativa/nacional/ley-14037-233664/texto), [Ley 14.408](https://www.argentina.gob.ar/normativa/nacional/ley-14408-197786/texto), [Ley 947](https://www.argentina.gob.ar/normativa/nacional/ley-947-283649), [Ley 1532](https://www.argentina.gob.ar/normativa/nacional/ley-1532-48923) y [Constitución Nacional](https://www.argentina.gob.ar/normativa/nacional/ley-24430-804/texto). Las discrepancias de fuentes y fechas no se resuelven por autoridad del dominio: se conservan en el informe.

Los principales bloqueos son revisión humana e histórica especializada, cotejo de normas con Registro/Boletín oficial, derechos por obra y componente, y revisión indígena. Para representar una capa hacen falta cartografía histórica con licencia clara, metodología reproducible, fecha y resolución apropiadas y declaración de si se modela jurisdicción nominal u ocupación/control efectivos.

## Guía de presentación del mapa

1. **Zoom de contexto**: Buenos Aires para 1806–1807 y Mayo; norte argentino para Tucumán, Salta y las campañas; escala sudamericana para el cruce andino y Perú; ciudades y sedes documentadas para congresos y pactos.
2. **Marcadores**: solo tras verificar campo o sede precisa. Conservar fecha y precisión; usar símbolos distintos para conflicto, pacto/autoridad y norma. Evitar colocar leyes nacionales en una localidad como si el acto hubiera ocurrido allí.
3. **Rutas**: ninguna por ahora. Dibujar solo cuando cada tramo y sentido estén documentados en órdenes, partes, diarios o estudio cartográfico reutilizable.
4. **Capas**: no cambiar capa territorial en esta fase. La capa de 1884 de 6B no está lista para publicación y las capas censales no equivalen a límites políticos.
5. **Después de cada conflicto**: explicar la consecuencia política documentada, el alcance geográfico real, las pérdidas/desplazamientos y lo que la evidencia no permite concluir; mantener visibles las voces y límites de fuentes.

## Archivos y reproducción

- `eventos.candidatos.json`: cronología, claims heredados, IDs, 20 ampliaciones de batalla y estados.
- `localizaciones.geojson`: colección vacía hasta verificación de coordenadas.
- `fuentes.csv`: catálogo citado con localizadores y grado de lectura.
- `cambios-territoriales.md`, `derechos-y-riesgos.md`: síntesis y restricciones.
- `recursos/manifest.json`: SHA-256 de snapshots de entrada; no acredita licencia.
- `scripts/build_6d.py`: regeneración offline; solo escribe dentro del directorio 6D.
- `scripts/validate_6d.py`: validación de IDs, referencias, estados, GeoJSON y alcance de escritura.

Desde la raíz del repositorio:

```sh
python3 -B research/ampliacion-concurso/6D-conflictos-territorio/scripts/build_6d.py
python3 -B research/ampliacion-concurso/6D-conflictos-territorio/scripts/validate_6d.py
```

No se modificó `frontend/`, `data/` ni investigaciones anteriores. No se realizaron commits, merges, despliegues, solicitudes externas, ni generación de imágenes.
