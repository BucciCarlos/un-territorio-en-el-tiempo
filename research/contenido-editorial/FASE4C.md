# Fase 4C — Contenido editorial histórico (borrador para revisión humana)

14/10/2026. Escribí **solo** en `research/contenido-editorial/`. Leí `research/`, `data/` y el contrato de `frontend/`. No modifiqué el frontend, las geometrías ni otras investigaciones; no integré nada; no hice commits ni despliegues.

## 1. Qué se entrega
| Archivo | Contenido |
|---|---|
| `events.review.json` | **15 acontecimientos** (1630–1990), con la forma de `HistoricalEvent` del contrato 3A + bloque `editorial` |
| `periods.review.json` | **15 períodos** (los de 3A, con su estructura actual) con resumen, `narrative` (contexto · qué muestra la fuente · qué no permite concluir), fuentes e incertidumbre |
| `sources.review.json` | **23 fuentes** nuevas (`SourceReference`), cada una con qué se leyó realmente |
| `criterios-editoriales.md` | Reglas de redacción, vocabulario, fechas, evidencia, ubicación y **10 cambios de contrato** necesarios |
| `pendientes-historiograficos.md` | Lo que falta por acontecimiento y por período, candidatos excluidos, contenido ausente |
| `scripts/` | Generación (`build_review_package.py`) y verificación con el validador real de 3A (`check_with_3a_validator.cjs`) |
| `muestras/` | Copias de los textos leídos (Pilar, San Nicolás, Flores, Ordenanza, Ley 14.037, artículos) |

Nada está validado: todos los registros tienen `validation.status = "pending"`; los textos de período quedan en `summaryStatus = "drafted"` (o `pending` si no hay texto).

## 2. Evidencia por acontecimiento
| Acontecimiento | Fecha (acto) | Estado | Evidencia / lectura | Incertidumbre | Período |
|---|---|---|---|---|---|
| Gran Alzamiento Diaguita | 1630–1643 | **Condicionado** | académica / solo resumen | media | colonizacion-temprana |
| Real Ordenanza de Intendentes (con modificaciones de 1783) | 28/01/1782 | **Sólido** | primaria / parcial | baja | virreinato |
| Tratado del Pilar | 23/02/1820 | **Sólido** | primaria / **texto completo** | baja | independencia |
| Tratado del Cuadrilátero | 25/01/1822 | **Sólido** | primaria / parcial | baja | independencia |
| Ley fundamental de 1825 | 23/01/1825 | **Sólido** | primaria / **texto completo** | baja | independencia |
| Calfucurá y 37 caciques en Salinas Grandes | junio de 1841 | **Condicionado** | académica / parcial | media | independencia |
| Acuerdo de San Nicolás | 31/05/1852 | **Sólido** | primaria / parcial | baja | independencia |
| Constitución de 1853 (art. 64 incs. 14 y 15) | 01/05/1853 | **Sólido** | primaria / parcial | baja | independencia |
| Pacto de San José de Flores | 10/11/1859 (se cita el 11) | **Sólido** | primaria / parcial | media (fecha) | independencia |
| Ley 28 | 13/10/1862 (promulg. 17/10) | **Sólido** | primaria / **texto completo** | baja | corte-1869 |
| Ley 947 | 05/10/1878 | **Condicionado** | primaria / parcial | media | corte-1895 |
| Ley 1532 | 16/10/1884 | **Sólido** | primaria / parcial (arts. 1–7) | baja | corte-1895, corte-1914 |
| Ley 14.037 (Chaco y La Pampa) | 19–20/07/1951; BO 10/08/1951 | **Condicionado** | primaria (despacho del Senado) + 2 académicas | media | corte-1960 |
| Ley 14.408 | 15/06/1955; BO 30/06/1955 | **Sólido** | primaria / parcial + académica | media | corte-1960 |
| Ley 23.775 (Tierra del Fuego) | 26/04/1990; promulg. 10/05/1990 | **Condicionado** | primaria / parcial | media | actualidad |

**Sólidos (10):** Ordenanza 1782, Pilar, Cuadrilátero, Ley fundamental, San Nicolás, Constitución 1853, Flores, Ley 28, Ley 1532, Ley 14.408.
**Condicionados (5):** alzamiento diaguita, Salinas Grandes, Ley 947, Ley 14.037, Ley 23.775 (motivos en `pendientes-historiograficos.md`).
**Excluidos (no incluidos como acontecimiento):** creación del Virreinato (1776), Los Andes (1900–1943), Zona Militar de Comodoro Rivadavia, Ley 14.294, Caseros/Cepeda/Pavón, Congreso de Tucumán, relato de las campañas de 1879–1884, Guerras Calchaquíes, incorporación inca del Noroeste, fundaciones de ciudades (motivos en `pendientes-historiograficos.md` §3).

«Sólido» significa que el **hecho central** está respaldado por el texto de la norma o por bibliografía con pasaje leído, **no** que el texto esté listo para publicarse.

## 3. Lo que cambió o se aclaró respecto de las fases anteriores
1. **Las ocho intendencias de la Ordenanza no son las que muestran las capas del IGN «1782».** El artículo I (28/01/1782) lista Buenos Aires, Asunción, **San Miguel de Tucumán, Santa Cruz de la Sierra**, La Paz, **Mendoza**, La Plata y Potosí. La Real Cédula del 5/08/1783 (texto leído en la misma transcripción) traslada la de Santa Cruz a **Cochabamba** y divide Tucumán con Cuyo en **Córdoba del Tucumán** y **Salta**. Las capas del IGN muestran la configuración de 1783, no la del artículo I. Corrijo un dato de mi Fase 2B, donde las presenté como coincidentes. El rótulo «1782» es engañoso. **No se corrigió ninguna categoría del IGN**; se documenta.
2. **Pacto de Flores: la fuente da dos fechas.** El colofón dice «diez días del mes de noviembre»; los textos de 1860 hablan del «Convenio del 11 de Noviembre». Se muestra el 10 y se explica; la decisión es editorial.
3. **Ley 947: lo que dice el texto.** El gasto para la línea de fronteras de los ríos Negro y Neuquén se condiciona a remover antes a los «indios bárbaros» de la Pampa; y no es la ley que, según una fuente, creó la Gobernación de la Patagonia (esa sería la 954). Se cita la expresión de época solo entre comillas.
4. **Constitución de 1853.** El art. 64 inc. 14 atribuye al Congreso fijar límites y organizar los territorios nacionales; el inc. 15, «conservar el trato pacífico con los indios» y promover su conversión: muestra cómo el Estado pensaba la relación, no cómo era.
5. **Ley 14.408.** El texto no nombra a Chubut ni a Santa Cruz (las define por paralelos) y asigna Tierra del Fuego y el sector antártico a la provincia austral; la separación posterior hasta 1990 no se verificó.
6. **Ley 14.037:** el texto leído es el despacho del Senado; el texto final sancionado no se leyó.
7. **Presencia indígena sin reducirla al Estado.** Dos acontecimientos de agencia indígena: Gran Alzamiento Diaguita y Salinas Grandes (De Jong y Ratto: coalición de 37 caciques; De Jong: territorios «localizados pero no delimitados»); y un período colonial centrado en el Chaco con «marcada autonomía» indígena. **Pero ninguna fuente del paquete es de autoría indígena.**

## 4. Narrativa por períodos
Cada período tiene tres partes. Resumen del contenido:
| Período | Resumen (borrador) | Observación |
|---|---|---|
| precolonial | Ocupación humana de miles de años; sociedades diversas; sin cartografía abierta | Solo dos resúmenes: contenido mínimo |
| colonizacion-temprana | Jurisdicciones coloniales nominales; Chaco autónomo; alzamiento diaguita | |
| virreinato | Intendencias de 1782 y 1783 como división administrativa, no control | |
| independencia | Pactos entre provincias; San Nicolás; 1853; Flores; Salinas Grandes | Cita a Chiaramonte como interpretación |
| corte-1869 | Ley 28; capa de 1869 con unidades extensas (no territorio controlado) | |
| corte-1895 | Ley 947 y Ley 1532; subdivisión de 1895 como cambio de tabulación | La ocupación del Chaco se extiende hasta 1911 (fuente secundaria académica) |
| corte-1914 | Régimen de la Ley 1532; Los Andes (1900) | |
| corte-1947 | Los Andes disuelto (1943); zona militar | La capa no dice cuáles eran provincias o territorios |
| corte-1960 | Provincializaciones 1951–1957: ley ≠ implementación | |
| corte-1970 … 2010 | **Sin texto histórico** (`summary = null`); solo «qué muestra» y «qué no permite» | Decisión consciente |
| actualidad | Ley 23.775 y proceso posterior | Continuidad indígena: sin datos |

**Para los períodos anteriores a 1869** la sección «qué muestra la fuente cartográfica» dice que **no hay capa publicable** (sin datos abiertos verificados; las capas del IGN no admiten obras derivadas) y que la ausencia de polígonos no significa ausencia de población ni de organización política. **Para 1869–2010** las secciones repiten que son divisiones estadísticas reconstruidas, con contorno y códigos de provincia actuales, sin comparación de superficies: **no se presenta ninguna secuencia de control territorial**. No aparece «territorio vacío».

## 5. Ubicación y geometrías
- **Ningún acontecimiento tiene coordenadas** ni se asocia a una geometría. Todos son `unlocated` con motivo.
- Se registran los **lugares nombrados** por la fuente (Pilar, San Nicolás de los Arroyos, San José de Flores, Santa Fe, Salinas Grandes, Ushuaia) y el requisito para ubicarlos: una fuente de coordenadas con licencia verificada y una precisión declarada.
- Se señala, caso por caso, por qué compartir año con un corte censal no establece relación con las unidades de esa capa.

## 6. Verificaciones realizadas
| Verificación | Resultado |
|---|---|
| **Validador real de la Fase 3A** (`frontend/src/domain/validate.ts`, empaquetado sin tocar el frontend) sobre los datos actuales del frontend + este paquete | **0 incidencias** (15 acontecimientos, 15 períodos, 27 fuentes) |
| Prueba negativa con errores inyectados (categoría, fuente inexistente, fecha nula, marcador restringido, «validado» indebido) | El validador detectó los **cinco** |
| Réplica propia de reglas + reglas editoriales (`build_review_package.py`) | OK: 10–15 eventos; sin ubicaciones inventadas; `sourceIds` = fuentes con localizador; ningún evento «validado»; sin marcadores restringidos; sin «vacío» aplicado a espacios; consistencia período ↔ eventos |
| Fechas | Cada fecha del acto verificada contra el texto (o declarada como transcripción, expediente, título o secundaria); sanción, promulgación, publicación, vigencia e implementación separadas, con estado |

**Límites:** el validador no detecta un dato falso pero bien formado; la lectura de varias fuentes fue parcial (cada una declara cuánto); no se verificó la historia por una persona especialista.

## 7. Cambios de contrato necesarios (resumen; detalle en `criterios-editoriales.md` §10)
Fechas con facetas e intervalos; explicación ampliada, actores y etiquetas; vínculos de fuente con localizador; estado «lugar nombrado sin coordenadas»; profundidad de lectura; nuevos tipos de incertidumbre (lectura limitada, discrepancia de fechas, fuente indirecta); narrativa en tres partes por período; períodos para 1861–1914; grado de evidencia; naturalezas adicionales (acto político indígena, alzamiento). Mientras no se apliquen, el bloque `editorial` es ignorado por el frontend actual.

## 8. Riesgos
- **Pueblos indígenas:** el contenido sobre Salinas Grandes y el alzamiento diaguita no debería publicarse sin consulta a especialistas y a organizaciones indígenas. Las fuentes son estatales o de autoría no indígena.
- **Citas de época** (Ley 947): requieren decisión editorial sobre cómo mostrarlas.
- **Transcripciones colaborativas** (4 normas): hay que cotejarlas con ediciones.
- **Malvinas y Antártida:** requiere revisión jurídica (Ley 23.775).
- **Lectura parcial:** de las 13 normas y documentos, solo tres se leyeron completos (Pilar, Ley fundamental, Ley 28); las otras diez, parcialmente. Varias fuentes académicas se leyeron solo en resumen.

## 9. Próximos pasos (necesitan revisión humana)
1. Revisión por una persona especialista en historia argentina y por especialistas en historia indígena, con consulta a organizaciones.
2. Completar lecturas (ver `pendientes-historiograficos.md` §2) y cotejar transcripciones.
3. Decidir los cambios de contrato y, solo entonces, preparar una rama de integración al frontend.
4. Ampliar con los candidatos excluidos que se logren verificar, y con fuentes de autoría indígena.
5. Corregir (en otra fase, con fuentes) el rótulo «1782» y la capa 1943–1954 del IGN, si algún día se obtiene permiso para usarlas; mientras tanto no se publican.

No inicié la integración y espero la revisión humana.
