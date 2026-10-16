# Fase 7B-2A — Informe de preparación indígena

Fecha de revisión: **16 de octubre de 2026**. Resultado: **catálogo candidato preparado y validado; integración bloqueada; nada aprobado ni publicable**. No se ejecuta 7B-2.

## 1. Aislamiento y alcance

- Repositorio comprobado: `git@github.com:BucciCarlos/un-territorio-en-el-tiempo.git`.
- Base local existente: `fase-7a-base`, commit `6e8607094c6300bbd4f05ad6d8d5603e105016e1`.
- Worktree independiente: `/home/bucci/Proyectos/un-territorio-en-el-tiempo-7b2-datos`, rama `fase-7b2-datos`, creada desde esa base.
- Al iniciar, el worktree original estaba limpio en `fase-7b-barco`, también sobre `6e86070`; no se ejecutó cambio de rama ni escritura en él. Sonnet puede seguir trabajando allí.
- Todos los cambios de esta tarea quedan bajo `research/fase-7b2-datos/`. No se modifican React, estilos, mapa, cronología, contrato 7A, aprobaciones ni E2E. No hay push, merge, rebase o despliegue.

## 2. Material de investigación y método

R2 se leyó completo, sus 307 líneas, desde el archivo de Descargas indicado por el usuario. Su SHA-256 y tamaño quedan en `evidencia/manifest.json`; el informe completo no se copia ni se incluye en Git. Se contrastan sus afirmaciones indígenas con fuentes primarias. Sus secciones Barco y Santiago se leyeron para contexto, pero no se auditan ni implementan en esta tarea.

La evidencia numérica mínima se separa de la interpretación: cadena original, conversión decimal [longitud, latitud], resolución escrita, precisión certificada (desconocida), datum (no declarado), naturaleza, fecha de observación, período y cinco estados de revisión. Se verifican representaciones documentales, no posiciones mediante trabajo de campo.

Las tablas UNESCO se consultaron como texto web; su descarga directa devolvió HTTP403. No se inventan hashes de bytes que no se recuperaron. Se consultaron las fichas, tablas y páginas documentales de los expedientes 1459, 936 y 275; no se descargó íntegro el expediente 1459 de 542 MB ni se reutilizaron mapas de los expedientes. El acceso al original completo de Zaburlín se obtuvo por HTTP en SciELO y mediante PDF editorial depositado en Redalyc; se revisó visualmente p.89. Galarza se consultó en depósito universitario y se revisó visualmente la portada p.79. PDFs, HTML y CSV completos permanecen fuera de Git.

## 3. Cantidad y separación de entidades

**12 candidatos**: A = 8 sitios arqueológicos; B = 1 asentamiento histórico indígena; C = 2 misiones coloniales; D = 1 comunidad contemporánea; E = 0 referencias lingüísticas seleccionadas. La categoría es la función principal del registro en esta preparación. No se duplican lugares para simular cobertura.

La Ciudacita y Pucará del Aconquija, y las dos misiones, se separan en registros distintos. R2 combina esos pares bajo PO-03 y PO-06. Su PO-09 se divide entre la comunidad actual y la Antigua Ciudad de Quilmes; no se les atribuye una misma coordenada. Por eso 12 registros no equivalen a los “8 sitios” de la enumeración R2.

| Registro | Categoría | Evidencia espacial conservada | Pendientes principales |
|---|---|---|---|
| Santa Rosa de Tastil | A | Coordenada original y conversión | R2-LIC-UNESCO |
| Tambo de Ranchillos | A | Coordenada original y conversión | R2-LIC-UNESCO, R2-RANCHILLOS-REDONDEO |
| La Ciudacita | A | Coordenada original y conversión | R2-LIC-UNESCO |
| Pucará del Aconquija | A | Coordenada original y conversión | R2-LIC-UNESCO |
| Complejo ceremonial de Llullaillaco | A | Coordenada original y conversión | R2-LIC-UNESCO |
| Cueva de las Manos, Río Pinturas | A | Coordenada original y conversión | R2-LIC-UNESCO, UNESCO-936-DMS, UNESCO-936-CRONOLOGIA |
| San Ignacio Miní | C | Coordenada original y conversión | R2-LIC-UNESCO, R2-MISIONES-ID, R2-MISIONES-COORD |
| Nuestra Señora de Santa Ana | C | Coordenada original y conversión | R2-LIC-UNESCO, R2-MISIONES-ID, R2-MISIONES-COORD |
| Arroyo Seco 2 | A | Pasaje académico comprobado; punto retenido | R2-AS2-ESCALA-TEMPORAL, R2-AS2-DIFUSION |
| Pucará de Tilcara | A | Coordenada original y conversión | R2-TILCARA-PERIODO |
| Comunidad India Quilmes (registro INAI 2024) | D | Coordenada original y conversión | R2-INAI-ARCHIVO, R2-QUILMES-ENTIDADES, R2-QUILMES-PRECISION |
| Antigua Ciudad de Quilmes | B | Descripción regional; sin punto verificado | R2-QUILMES-ENTIDADES, R2-GALARZA-BIBLIOGRAFIA |

## 4. Qué se verificó realmente

| Dimensión | Registros | Alcance |
|---|---:|---|
| Fuente primaria/oficial consultada | 12 | Incluye texto primario Galarza; ninguna aprobación implícita |
| Coordenada original y conversión conservadas | 10 | Comprobación documental y aritmética, no levantamiento de campo |
| Pasaje de coordenada leído pero retenido | 1 | Arroyo Seco 2; no se guarda la cadena exacta en el conjunto |
| Sin punto independiente verificado | 1 | Antigua Ciudad de Quilmes |
| Condición de licencia comprobada de la fuente principal | 3 | INAI, Politis, Zaburlín; NC-SA de Zaburlín no autoriza copiar figuras |
| Período o fecha de observación comprobados con alcance explícito | 6 | Dos misiones, Arroyo Seco 2, Tilcara y los dos registros Quilmes |
| Cuatro controles documentales afirmativos | 2 | Tilcara y comunidad Quilmes; ambos siguen bloqueados |
| Aprobación humana | 0 | Todos candidatos, no aprobados y publicable=false |

**12 registros bloqueados para integración**, cada uno con motivos explícitos. En cinco componentes de Qhapaq Ñan solo se verificó el contexto temporal general de la red; no se finge una cronología individual. En Cueva de las Manos se retiene el período por contradicciones de la fuente. No hay un registro listo para publicar.

## 5. Contraste con R2 y bloqueos

`discrepancias-r2.json` contiene **13 hallazgos**: diferencias comprobadas, anomalías de la fuente y alcances no verificados se distinguen mediante `kind`. Todos enlazan fuentes y registros afectados. Los cambios no se aplican silenciosamente ni desbloquean registros.

- **Misiones:** la tabla actual del expediente 275 muestra IDs 291-002 y 291-003, mientras R2 dice 275-002/003. Además conserva fracciones de segundo que R2 omite. Se mantienen ambas referencias y la cadena actual literal, sin resolver por intuición el identificador UNESCO.
- **INAI:** encabezado, número de líneas y línea del ID90002 difieren de R2; diccionario actual con 26 campos espaciales incluidos. Sin hash de R2 no se presume la causa.
- **Ranchillos:** 43.768 ha de amortiguación en tabla actual frente a 43,77 ha en R2, que lo presenta como literal. Es redondeo, no cambio territorial. Se conservan los dígitos originales. Tastil 15.18 ha y Ranchillos 1459-012 coinciden.
- **Cueva de las Manos:** notación 60 segundos confirmada, con acarreo aritmético explícito; cronologías incompatibles entre idiomas y síntesis; buffer 2331 en metadatos y 2338 en síntesis. No se adjudica identidad Tehuelche/Aonikenk a toda la secuencia prehistórica.
- **Arroyo Seco 2:** R2 mezcla la edad 12170 radiocarbónica con edades calibradas. Se distinguen ambas escalas. La publicación académica y CC BY no resuelven la autorización para un marcador de excavación.
- **Tilcara:** se conservan fases e hipótesis de Zaburlín y evidencia hispano-indígena. 1536 es un corte de una fase en ese trabajo, no una desaparición. Coordenada al minuto y licencia NC-SA comprobadas.
- **Quilmes:** comunidad actual y ciudad antigua separadas. Se rechaza la precisión de 10 m no sustentada por INAI. El DOI de Galarza corresponde a un título y autoría distintos de la referencia de R2; 44 ha y 446/145 recintos están en resultados p.84, no en el resumen. Portada del volumen 2025, aceptación 2024 y año del repositorio 2024 se conservan como metadatos diferentes.
- **UNESCO/licencias:** se comprobó CC BY-SA 3.0 IGO para descripciones, sin demostrar alcance a tablas o mapas. No se da por verificada una licencia de esos componentes.

## 6. Cobertura del INAI

Informe completo y distribución de las 23 denominaciones provinciales presentes en [inai/COBERTURA.md](inai/COBERTURA.md); cifras y encabezado exacto en `inai/cobertura-20240223.json`.

- Corte **2024-02-23**: **1878 registros**, **26 columnas**, **1020 con decimales utilizables**, **858 sin ambos decimales**.
- **0** filas idénticas adicionales; **0** IDs repetidos o vacíos. **4** grupos de coincidencia de nombre normalizado y provincia. **1** punto compartido por **2** registros; **1019** puntos distintos.
- Las **1020** parejas sexagesimales no vacías tienen minutos y segundos cero; se descartan. No se completan nulos ni se deducen polígonos.
- Sin importación masiva, sin CSV completo en Git, sin puntos en el frontend. La cobertura administrativa y la cobertura espacial son variables distintas.

## 7. Fuentes y licencias

El registro completo, localizadores, condiciones por componente, fecha y huellas disponibles están en `fuentes.json` y `evidencia/manifest.json`.

| Fuente principal | Condición verificada | Uso en preparación |
|---|---|---|
| [UNESCO 1459](https://whc.unesco.org/en/list/1459/maps/), [936](https://whc.unesco.org/en/list/936/), [275](https://whc.unesco.org/en/list/275/maps/) | Descripciones CC BY-SA 3.0 IGO; tablas y mapas sin alcance verificado | Hechos mínimos y referencias; mapas fuera |
| [Politis et al. 2016](https://doi.org/10.1371/journal.pone.0162870) | CC BY 4.0 | Cita, escalas temporales; coordenada precisa retenida |
| [Zaburlín 2009](http://www.scielo.org.ar/scielo.php?script=sci_arttext&pid=S1850-373X2009000100007) | CC BY-NC-SA 4.0 en SciELO | Hechos geográficos citados; sin figuras, planos ni croquis |
| [INAI 20240223](https://datos.jus.gob.ar/dataset/listado-de-comunidades-indigenas) | CC BY 4.0 en ficha y API | Auditoría agregada y selección mínima ID90002 |
| [Galarza et al.](https://zaguan.unizar.es/record/153671) | CC BY-NC 4.0 reportada por R2, no verificada en archivo consultado | Texto primario y referencia corregida; sin imágenes ni perímetro |
| [D-PLACE](https://github.com/D-PLACE/dplace-cldf) | CC BY-NC 4.0 en repositorio oficial | Dataset excluido de redistribución |

Se citan hechos mínimos con elaboración propia. La licencia de un artículo no se extiende automáticamente a materiales de terceros, y la condición de dato fáctico no se presenta como permiso general para copiar un archivo.

## 8. Exclusiones y protección

`exclusiones.json` registra 11 exclusiones o retenciones: D-PLACE, uso territorial de Glottolog, columnas sexagesimales, registros INAI nulos, importación masiva, mapas UNESCO, figuras Zaburlín y Galarza, coordenada precisa AS2, El Shincal no verificado y Barco fuera de alcance. Excluir un registro de la selección espacial no niega su existencia. No se restauran archivos históricos excluidos por derechos.

Glottolog admite centros geográficos, históricos, demográficos u otros puntos representativos según su documentación; la caracterización R2 de todos como centroides tipológicos abstractos es demasiado general. En cualquier caso no se usa para territorios étnicos.

Arroyo Seco 2 no lleva punto alternativo, redondeado o desplazado: solo una descripción amplia y un localizador bibliográfico. Llullaillaco se conserva a escala del segmento patrimonial sin lugares de enterramiento ni rutas. Tilcara, Cueva y el patrimonio misional conservan cautelas de sacralidad, conservación y escala. Ningún sitio representa el territorio de un pueblo.

Para comunidades actuales se recomienda inicialmente el resumen provincial, sin centroides artificiales. Una publicación granular necesita revisión de pertinencia, actualización, posibles conflictos territoriales y perspectivas comunitarias. La difusión estatal previa no sustituye esa decisión. No hubo consulta comunitaria ni autorización institucional en esta tarea.

## 9. Integración propuesta para 7B-2

El catálogo de preparación es un **sidecar**: conserva categoría, evidencias, fechas, derechos y bloqueos que el contrato visual 7A no contempla. No se modifica `frontend/src/domain/places.ts`.

`propuesta-7a.json` proyecta los 12 registros a `PlacesPackage` con hipótesis `region_aproximada`, `review=sin_revisar`, sin coordenadas y `sceneIds=[]`. Es un ejemplo documental compatible, **no un catálogo activado ni una incorporación al mapa**. Los puntos originales permanecen en el catálogo de preparación.

Antes de habilitar puntos hay que resolver los bloqueos, asignar escenas y revisar las hipótesis con una persona. El contrato actual exige incertidumbre en metros para `coordenada_propuesta` y revisión humana para `sitio_verificado`: no se inventa un radio a partir de minutos o decimales para satisfacerlo. Mientras no exista una justificación apropiada, conservar la referencia regional. No se genera GeoJSON puntual con datum supuesto.

La publicación sigue sujeta al circuito 6P/7A y a la unidad de aprobación pendiente de lugares. Ningún resultado automático cambia publicable=false.

## 10. Validaciones ejecutadas

- **34 pruebas de datos**, incluidas mutaciones negativas de coordenadas desplazadas, NaN, evidencia ausente, duplicados, fuentes/licencias, fechas y escalas, precisión inventada, sensibilidad, incompletitud, cambio de comunidad a asentamiento antiguo y retirada de bloqueos R2.
- `validar.py`: preparación íntegra de 12 registros; no promueve estados.
- `validar.py --integration-check`: **salida 2 esperada**, integración bloqueada para los 12 candidatos.
- Recalculado del CSV con SHA256 exigido y comparación exacta del JSON de cobertura.
- `verificar_7a.mjs`: contrato **real** `validatePlaces` de la base, 12 lugares válidos, sin puntos ni escenas. TypeScript se lee de la instalación ya existente del worktree original; no se instala ni modifica nada allí. Node utilizado: v18.19.1.
- `git diff --check` y revisión de nombres de archivos antes del commit. No se ejecutan E2E ni build visual porque no cambian interfaz, cargadores o contenidos públicos.

Comandos desde la raíz del worktree:

```sh
python3 -m unittest discover -s research/fase-7b2-datos/tests -v
python3 research/fase-7b2-datos/scripts/validar.py
python3 research/fase-7b2-datos/scripts/validar.py --integration-check
# Debe terminar en 2 mientras haya pendientes.
TERRITORIO_7B2_TYPESCRIPT_ROOT=/home/bucci/Proyectos/un-territorio-en-el-tiempo/frontend node research/fase-7b2-datos/scripts/verificar_7a.mjs
```

## 11. Archivos creados

Todo bajo `research/fase-7b2-datos/`:

- `catalogo-candidato.json`: 12 entidades y sus estados/metadatos.
- `fuentes.json`: bibliografía, derechos y verificación por fuente.
- `evidencia/coordenadas-fuente.json`: selección mínima de 10 observaciones originales.
- `evidencia/manifest.json`: huellas de insumos, sin los archivos completos.
- `discrepancias-r2.json`: 13 hallazgos con bloqueos enlazados.
- `exclusiones.json`: 11 decisiones de exclusión o retención.
- `inai/cobertura-20240223.json` e `inai/COBERTURA.md`: auditoría agregada reproducible.
- `propuesta-7a.json`: proyección documental no activada.
- `scripts/inai.py`, `scripts/validar.py`, `scripts/proponer_7a.py`, `scripts/verificar_7a.mjs`.
- `tests/test_datos.py`, `.gitignore` y este informe.

## 12. Aprobación humana y próximos pasos

1. Revisar los 13 hallazgos y resolver expresamente las diferencias con R2, incluida la identidad de componentes misionales y la versión INAI. No desbloquear en bloque por haber corregido cifras.
2. Determinar condiciones de reutilización de tablas UNESCO y archivo Galarza, manteniendo fuera mapas y figuras restringidos. Una comprobación de derechos puede concluir en uso factual citado, sin atribuir una licencia inexistente.
3. Validar cronologías individuales Qhapaq Ñan y cronología/denominaciones de Cueva de las Manos con revisión especializada.
4. Decidir pertinencia patrimonial y escala por lugar; consultar perspectivas de las comunidades pertinentes para las selecciones concretas. AS2 requiere revisión específica antes de recuperar su coordenada del pasaje académico.
5. Verificar una georreferencia textual independiente para el asentamiento histórico Quilmes si se desea marcador; no tomar la de la comunidad INAI.
6. Con aprobación concreta y revisión de incertidumbre, adaptar solo los registros resueltos al contrato 7A y al sistema de aprobación. Hacer pruebas visuales e integración en **7B-2**, después del cierre de Sonnet; no se ejecutan aquí.

**Cierre de alcance:** se prepara una base trazable para no repetir la búsqueda de las coordenadas comprobadas. Persisten decisiones editoriales, derechos por componente y verificaciones puntuales identificadas; no se presenta como un conjunto autorizado para cartografía pública. Se detiene al finalizar 7B-2A.
