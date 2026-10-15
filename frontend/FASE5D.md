# Fase 5D — La historia territorial como protagonista

Estado: **técnicamente completada; todo el contenido histórico es PROVISIONAL y EN REVISIÓN; la dirección artística y la integración editorial siguen pendientes de revisión humana.**
Escribí solo en `frontend/`. No modifiqué `data/`, `research/` ni el proyecto energético. No hice commits, push ni despliegues. **No sincronicé `data/`** (la Fase 5B lo está modificando: hoy `npm run sync:check` falla porque los archivos de `data/layers/*` cambiaron; `public/data` conserva el paquete 3B verificado de las fases anteriores). No interferí con 5C.

## 1. Cambios en la jerarquía narrativa

Antes (5A): la aplicación abría en el corte censal de 1869 y el recorrido empezaba explicando los archivos censales. Ahora:

| | Antes | Ahora |
|---|---|---|
| Primera pantalla | corte censal 1869 | **historia territorial**: título, línea histórica (7 grandes períodos, 10 hitos, hilo Malvinas), contorno de referencia |
| Recorrido | «Cómo leer este mapa» → 10 cortes → períodos sin mapa → revisión | **7 capítulos por gran período** (con sus hitos) → **Islas Malvinas** (hilo pendiente de fuentes) → capítulo final **Divisiones censales** (herramienta complementaria) |
| Línea de tiempo | 10 cortes + períodos generales + «Hoy» | **línea histórica** (grandes períodos e hitos); los cortes censales pasaron a un modo secundario |
| Mapa | unidades censales como contenido principal | silueta del contorno actual como **referencia rotulada**; las unidades censales solo en el modo complementario |

Nada empieza en 1869: la regla abre en «Sociedades indígenas anteriores a la colonización» (etapa I).

## 2. Cómo funciona la línea de tiempo histórica

`src/components/HistoryTimeline.tsx` + `src/history/model.ts`. Es un radiogroup con 18 paradas: **7 grandes períodos** (anillos dorados, numerados I–VII), **10 hitos documentados** (rombos dorados, rotulados con su año) y **1 hilo** («Islas Malvinas», anillo verde discontinuo). El espaciado no representa duración. Se opera con clic, con teclado (← → ↑ ↓ Inicio Fin, o los botones ‹ ›) y con enlaces compartibles `#h=<parada>`.

Los 7 grandes períodos son **agrupaciones narrativas, no afirmaciones de cartografía**:

I Sociedades indígenas anteriores a la colonización · II Colonización y organización política colonial · III Revolución, independencia y nuevas organizaciones · IV Autonomías provinciales y Confederación · V Organización y consolidación del Estado nacional · VI Transformaciones de los territorios nacionales y provincializaciones · VII Organización territorial contemporánea y cuestiones territoriales vigentes.

Cada parada actualiza el panel de detalle (pestañas **Etapa · Hitos · Fuentes · Alcance**), la marca de agua del mapa (año, rótulo o «Malvinas») y la regla.

**Recorrido guiado ↔ exploración libre** (`ModeBar`, `data-guided`):
- *Guiado*: el desplazamiento normal de la página decide la parada y el mapa acompaña (sin scroll-jacking: listener pasivo). Elegir en la regla lleva la página hasta ese paso.
- *Libre*: **el desplazamiento no cambia nada**; la persona manda y no pierde el estado. Se pasa a libre automáticamente al entrar a los censos o al elegir una unidad, y se vuelve al guiado con un botón (que lleva la página al paso de la parada elegida).
- En la composición apilada (móvil) la barra de modo queda fija debajo del mapa.

## 3. Cómo se accede a los censos (contenido secundario)

Botón **«Explorar divisiones censales»** (arriba a la derecha en escritorio; «Censos» en la barra fija móvil) y capítulo final del recorrido. Abre el modo complementario **con todas sus funciones de 4A/5A**: los diez cortes (4.770 unidades), selección, búsqueda, capas, leyenda, fuentes, advertencias, carga diferida y manejo de respuestas tardías. Se entra en exploración libre, se vuelve con «Volver a la historia» y el enlace `#p=corte-…` abre directamente ese modo. En el modo censal la regla muestra solo los diez cortes (los períodos generales viven ahora en la historia).

## 4. Acontecimientos provisionales incorporados (10, «sólidos» en 4C)

Generados por `npm run editorial` desde `research/contenido-editorial/*.review.json` (solo lectura) a `public/data/editorial/`. Todos: `validation.status = pending`, `reviewStatus = en_revision`, **sin ubicación y sin geometría asociada**. «Sólido» significa que el hecho central tiene respaldo documental registrado en 4C, **no** que esté aprobado.

| Año | Hito | Gran período |
|---|---|---|
| 1782 | Real Ordenanza de Intendentes (28/01/1782, con modificaciones de 1783) | II |
| 1820 | Tratado del Pilar (23/02/1820) | III |
| 1822 | Tratado del Cuadrilátero (25/01/1822) | III |
| 1825 | Ley fundamental (23/01/1825) | III |
| 1852 | Acuerdo de San Nicolás (31/05/1852) | IV |
| 1853 | Constitución (01/05/1853) | IV |
| 1859 | Pacto de San José de Flores (10/11/1859; se cita habitualmente el 11) | IV |
| 1862 | Ley 28 (13/10/1862, sanción) | V |
| 1884 | Ley 1532 (16/10/1884) | V |
| 1955 | Ley 14.408 (15/06/1955, sanción) | VI |

Cada hito muestra resumen breve, **fechas con faceta y estado de verificación** (acto, modificación, vigencia, implementación…), **fuentes con localizador y qué respalda cada una**, incertidumbre, «Qué no permite concluir», «Revisión humana pendiente» y la declaración **«Representación cartográfica: ninguna»**. La explicación ampliada queda en un desplegable (texto breve en pantalla, detalle accesible).

**Relato por período:** extractos literales de 4C, registrados con su procedencia, solo donde no mencionan acontecimientos condicionados (I, II, III, IV, V). Los períodos VI y VII quedan con «relato pendiente»: su texto en 4C se apoya en acontecimientos condicionados. No se redactó historia nueva ni se completó la etapa precolonial más allá del borrador de 4C (basado en resúmenes, marcado «en revisión»).

## 5. Acontecimientos que siguen excluidos

**Condicionados (5): retenidos, no se muestran como hechos** (se listan con su motivo en la pestaña «Alcance» y en `excluded.json`): Gran Alzamiento Diaguita (1630–1643), Calfucurá y 37 caciques en Salinas Grandes (junio de 1841), Ley 947 (1878), Ley 14.037 (1951), Ley 23.775 (1990).
**Excluidos por 4C:** creación del Virreinato (1776), Los Andes (1900–1943), Zona Militar de Comodoro Rivadavia, Ley 14.294, Caseros/Cepeda/Pavón, Congreso de Tucumán, relato de las campañas de 1879–1884, Guerras Calchaquíes, incorporación inca del Noroeste, fundaciones de ciudades.
Una prueba verifica que ningún texto mostrado menciona los condicionados (las listas «qué falta» pueden nombrar normas pendientes como pendientes). Consecuencia: **no se cuenta aún la historia indígena de agencia (alzamiento diaguita, Salinas Grandes) ni las provincializaciones de 1951 y 1990**; requieren verificación y consulta a especialistas y organizaciones indígenas (4C, §8).

## 6. Cómo se representa la ausencia de cartografía histórica

- Ninguna etapa de la historia tiene geometrías autorizadas y verificadas. El mapa muestra **solo la silueta del contorno actual**, opaca y apagada (sin divisiones interiores), con un aviso persistente: «**Contorno actual, solo de referencia: no es una frontera de la época. Esta parada no tiene cartografía verificada.**» (con enlace «Por qué»).
- La silueta se dibuja desde la capa censal de 1869 (el contorno es el actual en todos los cortes). Se descarga solo ese archivo al abrir (verificado: 1 petición `.geojson`).
- Cada período y cada hito declara «Sin cartografía verificada / Representación cartográfica: ninguna». No hay marcadores, polígonos ni fronteras de época dibujados; no se interpolan fronteras ni se usan los contornos actuales como si hubieran existido en la época colonial (se rotulan como referencia de hoy).
- Modelo para el futuro (`src/domain/editorial.ts`): `CartographicRelation = none | documented{layerId, featureIds, sourceId, basis}`; el validador exige capa existente, unidades, fuente y fundamento antes de asociar un hito a una geometría. `HistoricalLayer` ya lleva procedencia, fecha, licencia, derivación e incertidumbre (3A) y las categorías (jurisdicción, control, presencia cultural, reclamo, evento) siguen siendo capas distintas.

## 7. Qué cartografía falta (y qué debería entregar un futuro agente GIS)

Cada gran período declara su lista (`periods.json › pending`, visible en «Qué falta para contar y mapear esta etapa»). Prioridad para mostrar cambios territoriales reales:

1. **IV–V (1852–1884, Confederación y territorios nacionales):** límites jurisdiccionales de la Confederación, del Estado de Buenos Aires y de los territorios nacionales sucesivos (leyes de 1862 y 1884), separados de la ocupación efectiva.
2. **II (virreinato, 1782/1783):** intendencias de 1782 y la reconfiguración de 1783 (las capas del IGN «1782» muestran la de 1783 y no admiten obras derivadas), más las zonas bajo autonomía indígena.
3. **VI (provincializaciones del siglo XX):** configuración efectiva de territorios y provincias (la capa censal no los distingue) y la separación de Tierra del Fuego.
4. **VII y Malvinas:** representación oficial del territorio y criterio jurídico sobre islas y Antártida; provincias actuales.
5. **I (sociedades indígenas):** solo con fuentes de autoría indígena/consulta; **no** como «áreas culturales» cerradas.

**Qué debería entregar el agente GIS por capa:** GeoJSON/GPKG **con licencia que admita obras derivadas y atribución** (no ANIDA CC BY-NC-ND sin autorización); `date`/intervalo y su fuente; categoría histórica única (no mezclar jurisdicción, control, presencia indígena, reclamo); método (digitalizado de mapa de época / derivado de texto normativo / reconstrucción) con **incertidumbre por polígono**; un `featureId` estable; **vínculo documentado hito↔geometría** (`CartographicRelation.documented`); fuente provincial actual con licencia verificada para el contorno de referencia; y un informe de validación topológica. Con eso se activa la capa en la etapa correspondiente sin tocar la interfaz.

## 8. Tratamiento de Malvinas

- Hilo propio, **«Islas Malvinas»**, en la regla (parada final), en el recorrido (capítulo dedicado) y en el cajón. En las etiquetas propias de la aplicación se usa «Islas Malvinas»; los nombres de unidades de la base censal se conservan literales (p. ej. «Islas del Atlantico Sur» en 2010).
- **Estado: pendiente de fuentes.** 4C no verificó ningún hecho de Malvinas, así que **no se muestra ninguna fecha ni afirmación histórica**. El hilo prepara visualmente los seis temas pedidos (antecedentes y administración; disputa de soberanía Argentina–Reino Unido; hechos diplomáticos; guerra de 1982; fin de las operaciones; situación contemporánea), cada uno con «qué fuentes se necesitan». Los títulos son temas propuestos; las fechas/hechos se agregarán solo con fuentes verificadas (el validador impide fechar un paso sin fuentes).
- **Tres planos que no se mezclan**, cada uno pendiente: posición argentina, administración efectiva, antecedentes diplomáticos.
- **Lo único que sí dice el paquete de datos:** el autor de la base censal incluye las Islas Malvinas desde 1869 («reclamadas por la Argentina»), y se aclara que es **un criterio del autor, no un reconocimiento internacional ni una conclusión del atlas**.
- Mapa: se destaca la unidad rotulada «Islas Malvinas» en la base de 1869 con la etiqueta «Islas Malvinas» y su procedencia; **ningún hito se asocia a una geometría** (relación no documentada). No se presenta Malvinas como la única cuestión territorial vigente: es un hilo entre otros pendientes (la etapa VII lista también la Antártida y la representación oficial del territorio).
- Pendiente: revisión jurídica y editorial de la formulación (4C, §8) y fuentes verificadas.

## 9. Jerarquía visual provincial

- **Hecho:** en el modo censal las unidades interiores son discretas (trazo de 0,4 px y 50 % de opacidad, antes 0,55 px opaco) para que no compitan con el contorno general; siguen todas seleccionables (hit-test 527/527). Existe el estilo para una capa de referencia (`.shape--ref`, borde claro continuo) y el rol «referencia contemporánea» del contrato.
- **Bloqueado (documentado, no inventado):** **no se dibujan límites provinciales**. El paquete no trae una fuente provincial actual con licencia verificada (`datos.gob.ar` quedó con licencia pendiente en la investigación; el «Hoy» del IGN no tiene archivo), y no se deducen de los códigos `prov_cod` (son de la provincia *actual* y su uso para esto no está validado). La leyenda lo dice («Límites provinciales»). Cuando exista la fuente, bastará agregar una capa `contemporary_reference` rotulada «provincias actuales (referencia)», distinguida de las divisiones del período.

## 10. Resultados de tests y mediciones

| Verificación | Resultado |
|---|---|
| `npm run verify` (TypeScript estricto, tests, build, inspector) | **201 tests en 8 archivos** pasan (los 177 de 4A, 12 de 5A y 12 nuevos de 5D: paquete editorial, validador con 8 pruebas negativas, modelo de la regla, narrativa, modo guiado/libre, hitos, Malvinas, condicionados, censos complementarios) · build OK · `inspect:dist` superado (31 archivos; solo el paquete editorial autorizado; nada «validado»; fuentes NC solo citadas) |
| Regresión 4A en Chrome real (`npm run e2e`) | **35/35** (diez cortes con 4.770 unidades, hit-test 527/527, carrera de red, fallo+reintento, teclado) |
| 5A en modo censal (`npm run e2e:fase5a`) | **46/46** |
| Fase 5D en Chrome real (`npm run e2e:fase5d`) | **45/45**: primera pantalla histórica; 18 pasos del recorrido guiado activan su parada con el escenario fijo; **guiado↔libre**; ficha de hito; Malvinas; entrada/salida de censos y carga de los diez cortes; enlaces `#h=`; teclado; **movimiento reducido**; **responsive 320/390/768/1024/1440** (sin desborde, objetivos táctiles ≥ 44 px); **texto ampliado** (24 y 32 px); **axe-core: 0 violaciones** en 5 estados (escritorio: portada, ficha en cajón, Malvinas; móvil: portada y ficha en hoja) |
| Ausencia de datos inventados | ningún marcador ni coordenada; ningún condicionado en lo mostrado; ningún «validado»; hilo Malvinas sin fechas; `editorial:check` confirma que lo publicado coincide con 4C |

**Rendimiento** (Chrome headless sin GPU, orientativo; 5D vs 5A): JS 327 kB (106,6 gz) vs 300 kB (99 gz); +95 kB de JSON editorial (≈23 kB gz; se descarga al abrir) y 47 kB de fuentes. Carga inicial en escritorio ≈310 ms vs ≈277 ms; cambio de corte 99–148 ms (igual que 5A); memoria tras los diez cortes y GC 29,3 MB (29,1); zoom/arrastre 60 fps con el hilo al 10 %; móvil con CPU ×4 y red lenta ≈3,3 s vs ≈2,9 s, hilo principal 29 % vs 26 %. Sin regresiones graves.

## 11. Capturas (`docs/capturas-fase5d/`)

Escritorio: `01-escritorio-primera-pantalla-historia`, `02-escritorio-hito-1820`, `03-escritorio-ficha-hito`, `04-escritorio-malvinas`, `05-escritorio-divisiones-censales`, `11-tableta-768`. Móvil: `06-movil-primera-pantalla`, `07-movil-recorrido-hito`, `08-movil-ficha-hito`, `09-movil-malvinas`, `10-movil-320`. (Generadas por `npm run e2e:fase5d` en Chrome real.)

## 12. Errores encontrados y pendientes de revisión humana

**Defecto de la Fase 5A corregido:** en la composición apilada (móvil/tableta táctil) el texto del recorrido se desplazaba **por encima** del escenario fijo y tapaba el mapa (las pruebas de 5A solo medían que el escenario estuviera en `top: 0`). Ahora el escenario va por encima y las pruebas de 5A y 5D verifican con `elementFromPoint` que el mapa es lo que se ve arriba.

**Decisiones de producto a confirmar:**
1. Agrupación en 7 grandes períodos y sus rótulos (`spanLabel`); la etapa III («Revolución, independencia») y la IV («Autonomías y Confederación») se separan por los hitos, no por una fecha de corte.
2. El mapa muestra la silueta del contorno actual en todas las etapas históricas (¿conviene también un modo sin silueta?).
3. Recorrido guiado como modo por defecto en la historia; pasar a libre al entrar a censos o elegir una unidad.
4. La regla censal ya no incluye los períodos generales (viven en la historia).
5. Luminosidad y contraste de la silueta (oscura y apagada para no sugerir fronteras); mapa menos «protagonista» que en 5A con unidades en pergamino.

**Pendientes de revisión humana / de otras fases:**
- Revisión por especialistas en historia argentina e historia indígena (4C); lecturas parciales de varias fuentes; cotejo de transcripciones colaborativas; licencias de los textos del proyecto «por definir».
- Resultados de 5C (verificación histórica) y de 5B (correcciones en `data/`): **no sincronizados** todavía; al sincronizar habrá que repetir `sync`, `editorial:check`, tests e inspector.
- Fuentes y revisión jurídica para Malvinas; fuente provincial con licencia verificada; cartografía histórica autorizada (sección 7).
- Pruebas en dispositivos reales, otros navegadores y lector de pantalla (axe automático no sustituye esa prueba); la detección de «escritorio» usa puntero fino.
- **La historia territorial argentina NO está terminada**: los períodos antiguos siguen sin geometrías verificables, 5 de los 15 acontecimientos investigados están retenidos y Malvinas no tiene hechos verificados. La integración editorial definitiva espera 5C y la revisión humana; nada está validado.

## Reproducción

```
npm run editorial            # regenera public/data/editorial desde 4C (solo lectura)   · npm run editorial:check
npm run verify               # tipos + tests + build + inspector
npm run build && npm run serve:dist &
npm run e2e && npm run e2e:fase5a
SHOTS_DIR=docs/capturas-fase5d REPORT_JSON=docs/medicion-fase5d.json npm run e2e:fase5d
```
