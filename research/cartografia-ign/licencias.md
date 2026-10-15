# Licencias — ANIDA y CEUR-CONICET

Estado al 14/10/2026. **No es asesoramiento jurídico.** No contacté a ningún organismo.
Regla aplicada: no transferir la licencia de otro producto del IGN (Georef, Capas SIG) a ANIDA.

## 1. ANIDA y el servicio `argymundo_formterrit`

### Evidencia encontrada
| Fuente | Qué dice | Alcance |
|---|---|---|
| Pie del sitio ANIDA https://anida.ign.gob.ar (componente `/components/footer.html`) | «Esta obra está bajo una licencia de Creative Commons **Reconocimiento-NoComercial-SinObraDerivada 4.0 Internacional**» (CC BY-NC-ND 4.0). © IGN 2025. ISSN 2684-0391 | Toda la obra ANIDA (atlas, mapas, textos) |
| Fascículo «Formación del territorio» (PDF) https://static.ign.gob.ar/anida/fasciculos/fasc_ayem_formacion_territorio.pdf | «Esta obra está bajo una Licencia Creative Commons Atribución – No Comercial – Sin Obra Derivada 4.0 Internacional.» «Reproduce parcialmente el contenido del Atlas Nacional Interactivo de Argentina.» Cita: Almirón, A. y López Calvo, M. (2020). *Argentina y el mundo: Formación del territorio.* ANIDA, IGN | La publicación a la que pertenecen las capas |
| Metadatos del servicio REST (`/MapServer/info/metadata`) | `idCredit`: IGN. `useLimit`: vacío | El servicio **no declara licencia propia** |
| Campo `copyrightText` del servicio | «IGN» | Atribución, no licencia |
| Términos generales del IGN https://www.ign.gob.ar/descargas/tyc1.html | Citar la fuente; no sugerir patrocinio; conservar metadatos; compartir los datos **de manera libre y gratuita**; permiten copiar, modificar, adaptar y combinar «siempre que su utilización no desnaturalice el sentido». Uso comercial solo en obras derivadas | Dicen aplicarse a la «información descargada del **sitio web** del IGN». **No dicen que cubran los geoservicios de `ide.ign.gob.ar`** |
| Visor y catálogo (`anida.ign.gob.ar/mapas_tematicos.html`, `assets/data/maps.json`) | Permiten «buscar, visualizar y descargar los mapas» como JPG de 300 ppp. El catálogo no trae licencia por mapa | Las descargas ofrecidas son imágenes, no el vector |

### Las seis preguntas del encargo
| Pregunta | Respuesta | Respaldo |
|---|---|---|
| 1. Consulta y descarga | **Técnicamente posible** (probado). Jurídicamente, la consulta de un servicio público abierto no está prohibida expresamente, pero **el servicio no declara condiciones** | Metadatos vacíos |
| 2. Reutilización | **No autorizada con claridad.** El único texto que cubre ANIDA es CC BY-NC-ND: no comercial | Pie y fascículo |
| 3. Transformación de las geometrías | **Contradice «SinObraDerivada».** Simplificar, recortar, recolorear sobre un mapa propio o unir capas es adaptación | Pie y fascículo. Los términos generales del IGN permiten modificar, pero no está dicho que apliquen a este servicio |
| 4. Redistribución pública | **No autorizada con claridad.** Publicar GeoJSON derivados copia y redistribuye | Ídem |
| 5. Uso en una app interactiva | **Condicionado.** Una app educativa gratuita cumple lo «no comercial». Lo que no cumple es el «sin obra derivada» si procesa y recompone las geometrías | Ídem |
| 6. Atribución | Obligatoria. Fórmula sugerida por el propio fascículo: Almirón, A. y López Calvo, M. (2020). *Argentina y el mundo: Formación del territorio.* ANIDA, IGN | Fascículo |

### Problema adicional: las fuentes de los mapas son de terceros
El fascículo (sección «Bibliografía y fuentes de datos» y la leyenda de cada mapa) indica que las capas se **basan en publicaciones comerciales**:
Leyendas «Fuente:» de cada mapa del fascículo (verificadas en el PDF):
- Distribución de los pueblos indígenas (siglos XVI–XVII aprox.): Chiozza y Figueira (1982), *Atlas Total de la República Argentina*, CEAL.
- Virreinato del Río de la Plata (1782): Chiozza (1977), *El país de los argentinos*, CEAL, y Chiaramonte *et al.* (2006), *Historia argentina y latinoamericana I: 1780-1930*, Tinta Fresca. (El mapa de posesiones españolas de fines del siglo XVIII cita solo a Chiaramonte *et al.*)
- Provincias Unidas 1820–1825, 1825–1852, Confederación y Estado de Buenos Aires 1852–1861, República Argentina 1884–1943, 1943–1954 y 1955–1990: Chiozza (1977).
- Mapa de colonias agrícolas: Zusman y Minvielle (2005).

Es decir: el IGN **redibujó** a partir de mapas de otros autores. Si esos autores conservan derechos sobre su interpretación cartográfica, el IGN puede no poder sublicenciar libremente. Es una duda que solo el IGN puede resolver, y no encontré documento que la aclare.

### Compatibilidad con las bases del concurso
- Las bases exigen **datos abiertos** (punto 6 y 10). CC BY-NC-ND **no es una licencia abierta** (no permite derivados ni uso comercial).
- El punto 13 hace ceder al organizador el derecho de «transformar» la obra. Un participante no puede ceder lo que no tiene: sobre una obra derivada de material ND, no puede otorgar derechos de transformación.
- Declarar «no vulnerar derechos de terceros» (Anexo C) sería arriesgado.

### Clasificación (ANIDA)
| Categoría | Qué entra |
|---|---|
| **Publicable con respaldo documental** | Nada de ANIDA, hoy. Solo citar y enlazar al atlas y a la publicación |
| **Publicable condicionado** | Las capas 1, 3, 5, 10, 11, 13, 15, 18 **si el IGN autoriza por escrito** su adaptación y redistribución con atribución. También la alternativa de **consumir el servicio en vivo** desde el navegador, sin copiar geometrías (ver más abajo). Ambas necesitan confirmación |
| **Solo para investigación** | Mis muestras en `muestras/` (consulta con fines de evaluación) |
| **No publicable** | Las imágenes JPG del atlas (sin licencia de reutilización más allá de CC BY-NC-ND) y las capas 19 y 20 |

#### La alternativa «servicio en vivo»
Probé que el servicio acepta consultas desde otros orígenes y que puede generalizar la geometría en el servidor (`maxAllowableOffset`). Una app podría pedirle al IGN las geometrías en tiempo real, sin alojar copias. **No resuelve el problema jurídico**: sigue sin haber licencia para el servicio, la app seguiría presentando una versión recoloreada, y el servicio podría cambiar o desaparecer. Además la app dependería de la disponibilidad del IGN y tardaría 3–5 s por capa. Solo la contemplaría con autorización.

## 2. CEUR-CONICET — base de departamentos 1869–1980
Repositorio indicado: https://datosdeinvestigacion.conicet.gov.ar/handle/11336/149867?show=full

| Verificación | Resultado |
|---|---|
| Acceso a la ficha | **HTTP 503** («El servicio no está disponible») en varios intentos (curl y WebFetch, y también el endpoint OAI/REST) |
| Licencia «CC BY 2.5 Argentina» | **No pude confirmarla.** No hay copia en caché ni búsqueda que la muestre. Queda como dato aportado por vos, no verificado |
| Autoría | Gonzalo M. Rodríguez (CEUR-CONICET), «Nuevas bases cartográficas de los censos de Argentina. Radios censales de 1991, 2001 y 2010, y departamentos de 1869 a 1980», versión 2021. Poblaciones la usa (Rodríguez y De Grande) |
| Archivos originales | No pude listarlos |
| Cobertura | Departamentos de 1869 a 1980 (según Poblaciones) y radios de 1991–2010. geoAr ofrece 10 cortes: 1869, 1895, 1914, 1947, 1960, 1970, 1980, 1991, 2001, 2010 |
| Correspondencia con la muestra de Fase 1 | Confirmada indirectamente: el código fuente de `get_censo()` de geoAr cita este mismo proyecto y la misma URL del repositorio. Las muestras (1869, 1895, 1914) tienen la estructura esperada. No pude cotejar contra los originales |
| Registro hermano en Poblaciones | CC BY 4.0 (provincias 1991, mismos autores). No es el mismo conjunto |
| Condiciones de atribución | Si la licencia es CC BY 2.5 AR: reconocimiento, se permite modificar y redistribuir, incluido el uso comercial. Esto **sería** compatible con las bases, pero no lo doy por válido hasta verlo |

**Clasificación:** *Publicable condicionado*. Falta confirmar la licencia en la ficha cuando el repositorio vuelva a estar disponible. Si se confirma, esta es la única fuente compatible con «datos abiertos» y con ceder transformación.
Recordatorio: las geometrías son divisiones censales, no control efectivo.

## 3. Resumen
| Fuente | Estado |
|---|---|
| IGN ANIDA (capas REST) | **No publicable hoy.** CC BY-NC-ND en la obra; sin licencia propia del servicio; fuentes de terceros |
| CEUR-CONICET | **Condicionado** a ver la ficha |
| IGN Capas SIG (contorno actual) | Publicable con las condiciones de `tyc1` (Fase 1, verificado) |
| Georef | No se usó y no se hereda su licencia |

## 4. Próximo paso exacto para destrabar la licencia (requiere tu autorización)
Escribir al IGN (anida@ign.gob.ar, contacto que aparece en el pie del sitio) pidiendo autorización escrita para adaptar y redistribuir las capas de `argymundo_formterrit` en una app educativa gratuita, con atribución, indicando qué capas y qué transformaciones (simplificación, recorte, recoloreado), y preguntando si los términos de `tyc1` se aplican a los geoservicios y si existen restricciones de terceros sobre las fuentes (Chiozza; Chiaramonte et al.). No lo hice porque no estaba autorizado.
