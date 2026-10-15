# Fase 6H — 6G integrada, destinos de cámara 6I, provincias de referencia y recorrido guiado

Estado: **funcional y verificada técnicamente; todo el contenido sigue PROVISIONAL, EN REVISIÓN y NO APROBADO para publicar.** Trabajé solo en `frontend/`. No toqué `research/` ni `data/`, no cambié ningún `publicable=false`, no hice commits, push ni despliegue. Este repositorio no es git (no hay rama ni commit).

## 1. Resumen ejecutivo

1. **6G integrada.** La historia ahora es la de 6G: **7 capítulos, 20 escenas maestras y 10 pasos de Malvinas = 30 escenas** (más la portada). Cada escena muestra capítulo, posición, fecha (con las reservas de 6G), título, síntesis de 6G y la etiqueta «Propuesta en revisión · no aprobada». Qué comprender, ampliación, hechos citados con sus fuentes por id, derechos y estado de revisión están en el cajón.
2. **6I integrada en la cámara** (27 de 30 escenas con destino; 3 pausas documentales en vista general) **respetando la clase de cada destino**: «referencia actual» ≠ emplazamiento histórico; «región aproximada» ≠ territorio; solo 2 «sitios comprobados» (y aun así son puntos representativos de un edificio o parque actual). Las 36 decisiones humanas, las discrepancias y los defectos de catálogo se **registran a la vista, sin resolverlos**.
3. **Provincias actuales de referencia, bien visibles.** En la historia: línea parchment de 1,25 px con rótulos, leyenda «Límites provinciales de hoy. Solo referencia: no son los límites de la época» y botón para apagarlos. En los censos: línea provincial **gruesa y oscura (1,7 px)** y divisiones internas **finas (0,3 px) y gris claro**.
4. **Guiado vs libre.** Guiado es el modo principal (por defecto, estado dorado «Recorrido guiado · el mapa acompaña lo que leés»). Libre quedó como enlace discreto «Explorar por mi cuenta»; al activarla el estado se apaga, el recorrido se atenúa y el botón principal pasa a ser «Volver al recorrido guiado». La diferencia es funcional y se verifica en navegador real.

## 2. Qué archivos cambió

**Nuevos**
- `scripts/build-narrative.mjs` (+ `npm run narrative[:check]`): lee 6G y 6I en solo lectura y genera `public/data/narrative/{story,camara}.json`; falla si algo figura aprobado/publicable o si hay coordenadas fuera de los puntos 6I.
- `scripts/build-provincial-reference.mjs` (+ `npm run provincias[:check]`): deriva `public/data/geo/referencia/limites-provinciales-actuales.json` de la base censal de 2010 ya incorporada.
- `public/data/narrative/story.json` (89 KB), `camara.json` (64 KB), `public/data/geo/referencia/limites-provinciales-actuales.json` (72 KB).
- `src/domain/narrative.ts`, `narrativeGeo.ts`, `validateNarrative.ts` (validadores de 6G y de 6I); `src/map/provinces.ts` (líneas provinciales a partir de unidades).
- `tests/fase6h.test.tsx`, `scripts/e2e-fase6h.mjs`, `docs/capturas-fase6h/`, `docs/medicion-fase6h*.json`, este informe.

**Reescritos** (`src/story/`): `scenes.ts` (escenas desde 6G + destinos 6I), `Story.tsx`, `Hud.tsx`, `Rail.tsx`, `Drawer.tsx`, `Cover.tsx`, `frames.ts` (encuadres por punto y por conjunto de puntos además de unidades), `StoryMap.tsx` (provincias, rótulos, anillo con clase), `styles/story.css`.

**Modificados**: `App.tsx` (la historia exige paquete editorial y narrativo), `components/ModeBar.tsx` (guiado/libre), `components/Legend.tsx`, `map/MapCanvas.tsx` (línea provincial), `styles/stage.css` (reparé una duplicación de bloques que yo mismo había introducido en una limpieza anterior; el diff contra 5D solo contiene lo intencional), `data/loader.ts`, `domain/types.ts`, `content/manifest.base.json` y `public/data/manifest.json` (mismas dos entradas nuevas; el texto de alcance ahora nombra 6G y 6I), `scripts/inspect-dist.mjs`, `scripts/e2e-fase5a.mjs` (el modo guiado ya no es un segmento), `tests/{data-integrity,helpers,fase6a}`, `package.json` (0.6.0-fase6h), `README.md`. **Eliminado:** `scripts/e2e-fase6a.mjs` (reemplazado por el de 6H); `tests/fase6a.test.tsx` conserva solo las pruebas puras (cámara, encuadres, contorno).

## 3. Cómo integré 6G

`cronologia-maestra.json` + `matriz-consolidacion.csv` → `story.json`. La secuencia de lectura es la de 6G con cada paso de Malvinas tras la escena que lo contiene por fecha; **el paso 1 («Mirar hacia el Atlántico») abre el capítulo 7 antes de s18** (decisión mía, documentada en el script). Los 124 hechos citados llevan título y fecha del paquete de origen; no copié fichas, solo ids de fuente.

- **Línea de tiempo:** 7 capítulos, 30 escenas (los pasos de Malvinas, rombos menores). Cada capítulo tiene su atmósfera de color.
- **Escena:** fecha grande (año o rango), fecha textual de 6G con sus reservas, título, síntesis, lugar (clase), hechos citados, estado.
- **Hitos 5D dentro de las escenas:** los 10 hitos con ficha siguen disponibles; los que tienen lugar documentado (Pilar, San Nicolás, Constitución, Flores) se pueden «encuadrar» con sus botones (anillo «encuadre aproximado»). Los enlaces antiguos (`#h=pacto-pilar-1820`, `#h=gp-3`, `#h=malvinas`) siguen funcionando.
- **Honestidad:** los hechos que 5D retiene como condicionados (Ley 947 en s13, Ley 14.037 en s16, Ley 23.775 en s17) **se nombran pero se marcan «retenido… no se presenta como hecho establecido» y no tienen ficha**; los hechos de 6C–6F sin ficha dicen «ficha todavía no integrada». Esta ampliación sobre 5D (6G sí nombra esos acontecimientos) **requiere tu confirmación**; Salinas Grandes y el alzamiento diaguita no aparecen en ninguna escena.
- **Malvinas:** botón propio en la barra, acceso desde la portada; las posiciones se muestran por separado, sin banderas ni color de soberanía; el paso 6 (1982) **avisa que entra en el tiempo de una guerra y permite saltar** a «Volver a hablar»; los tres planos de 5D se repiten en el cajón.
- **No integrado (pendiente de fase siguiente):** capa «hitos culturales» (opcional, apagada: solo figura como metadato), fichas de acontecimientos 6C/6D/6E, las capas 1884 y Georef-provincias.

## 4. Integración de 6I (destinos de cámara)

`escenas-geograficas.json` + `localizaciones-verificadas.geojson` + `decisiones-humanas.csv` → `camara.json` (36 puntos, 30 escenas, 36 decisiones; todo `publicable=false`).

| Clase del destino (6I) | Escenas | Qué hace la cámara | Qué dice la interfaz |
|---|---:|---|---|
| Emplazamiento comprobado | 2 (s03, s08) | vuela al punto, anillo «sitio comprobado» | «Sitio histórico comprobado (punto representativo de un edificio o parque actual)… no señala el acto exacto» |
| Referencia contextual | 17 | vuela, anillo «referencia actual» | «Referencia actual: X. No es el emplazamiento histórico del hecho» |
| Región aproximada | 8 | encuadre amplio, **sin anillo** (o vista general si es el país entero) | «Región aproximada… Sin límites, ocupación ni posiciones dibujadas» |
| Sin destino (pausa documental) | 3 (s09, malvinas-05, malvinas-09) | **vista general**, sin coordenadas | «Pausa documental: esta escena no tiene un destino geográfico asignado» |

- El zoom de 6I es «propuesta de diseño», no precisión: lo traduje a una ventana de `21°/zoom` (más amplia si 6G dice «mantener» o hay pausa), acotada entre 1,2° y 14°. Es una decisión de presentación, documentada y probada.
- Cuando una escena tiene varios candidatos (p. ej. s04: Córdoba, Mendoza, San Juan, Salta, Corrientes, Jujuy) se ofrecen como botones **uno por vez**, sin líneas que los unan. malvinas-10 usa un **encuadre conjunto** (Malvinas, Georgia, Sandwich) sin dibujar la caja. La cámara respeta movimiento reducido.
- **Ninguna coordenada se escribió a mano**: todas salen de `camara.json` y una prueba comprueba que cada centro de cámara coincide con su punto 6I. No hay marcadores de acontecimiento, rutas ni polígonos (el validador los rechaza).
- **Atribución:** CC BY 4.0 (Georef, GeoNames) y ODbL 1.0 (los dos puntos de OSM) por componente, en el pie del mapa («lugares de referencia: …») y con método, precisión, confianza y error («no certificado por la fuente») en «Mapa y límites».
- **Bloqueos registrados sin resolver** (cajón → «Escena» y «Mapa y límites»): las 36 decisiones pendientes (cada una con su hallazgo y la propuesta de 6I marcada *«no aplicada»*, y «bloquea la publicación»), p. ej. mayo/junio de 1527, intervalos incoherentes en s09/s17/s20/s04, fechas de Ley 1532, Pacto de Flores, Ley 947, y las **10 fichas de fuentes de 6C con campos desalineados** (6C:S04, S06, S10, S11, S14, S17, S19, S20, S21, S22). No corregí textos de 6G ni tocé los paquetes.
- **No resuelto / pendiente de decisión**: Sancti Spiritu usa Gaboto actual (los vértices POSGAR94 de la ley quedan sin transformar, como pide 6I); mi encuadre por coincidencia de nombre de 6A (chips de hitos) convive con los puntos 6I y debería unificarse; South Georgia y Sandwich no tienen geometría en la capa de referencia, por lo que en malvinas-10 el encuadre conjunto muestra mar abierto.

## 5. Provincias de referencia vs divisiones internas

**Fuente:** no se agregó ninguna fuente. Cada unidad de la base censal trae la provincia ACTUAL a la que pertenece; un lado compartido por unidades de provincias distintas es un tramo del límite provincial actual (`src/map/provinces.ts`, la misma función en historia y censos). Georef (5G) **no** se integró: sigue pendiente de decisión y de atribución; esta derivación evita una licencia nueva y usa la base ya incorporada.

- **Historia:** el archivo derivado (3.440 vértices, 23 tramos, rótulos con el nombre actual) se recorta al contorno de referencia, se dibuja sobre el contorno y se puede apagar. Por defecto visible, **salvo en s01** (6G pide «sin contorno político»); la elección de la persona se conserva. Leyenda siempre visible: «Límites provinciales de hoy. Solo referencia: no son los límites de la época». Rótulos de provincia solo dentro de la zona libre y cuando hay espacio. Con zoom a una ciudad las provincias siguen visibles pero finas.
- **Censos:** línea provincial por encima de las unidades, tinta oscura **1,7 px**; divisiones internas **0,3 px, gris claro `#b4b2a8`** (también las «fantasma» del fundido entre cortes; las de polígono aproximado según el autor, 0,7 px). Una nota en el mapa y la leyenda del panel lo explican («Línea gruesa: provincias actuales (referencia). No son las divisiones de la época; las líneas finas grises son las unidades del corte»). Una prueba verifica el contraste de grosor (>4×), el gris y la oscuridad desde el CSS real, y el e2e lo mide en el DOM.
- Riesgo: la provincia «actual» de cada unidad la asigna el autor de la base; en cortes antiguos (territorios nacionales) la línea muestra cómo se agrupan **hoy** esas unidades, no jurisdicciones de entonces. Está dicho en la leyenda.

## 6. Qué hice con «exploración libre»

- **Historia (6A/6H):** no existe el concepto: el recorrido es guiado por definición (se avanza a mano; no hay reproducción automática). El único «libre» es la cámara tras mover el mapa a mano («Volver al encuadre»).
- **Censos:** guiado es el modo principal. Se quitó el interruptor de dos segmentos (que no se distinguía). Ahora: estado dorado pulsante «Recorrido guiado · el mapa acompaña lo que leés» + enlace discreto «Explorar por mi cuenta». En libre: estado punteado y apagado «Exploración libre · el mapa no cambia al desplazarte», el texto del recorrido baja a 50 % de opacidad y aparece el botón dorado «Volver al recorrido guiado». Elegir una unidad pasa a libre automáticamente (como antes). Diferencia funcional verificada: en libre desplazarse no cambia el corte; en guiado sí.
- La exploración libre sigue existiendo internamente; si preferís quitarla del todo, es borrar un enlace.

## 7. Pruebas y resultados

| Verificación | Resultado |
|---|---|
| `npx tsc --noEmit` | OK |
| `npx vitest run` | **246 tests en 10 archivos, todos pasan** (11 puros de 6A —cámara, encuadres, contorno— y 44 nuevos en `tests/fase6h.test.tsx`, que incluyen 6I; el resto son los de 4A/5A/5D) |
| `npm run verify` (tipos + tests + build + inspector) | OK · JS 379 kB (124 gz) · CSS 65 kB (14,5 gz) |
| `narrative:check` · `provincias:check` · `editorial:check` | los tres coinciden con sus fuentes |
| `npm run e2e:fase6h` (Chrome real) | **77/77** |
| Regresión 4A (`npm run e2e`) | 35/35 |
| Regresión 5A (`npm run e2e:fase5a`, modo censal) | 46/46 (se actualizó su ayudante `guide()` al nuevo ModeBar) |

Pruebas nuevas relevantes: estructura 7/20/10 y orden; nada aprobado (y el validador rechaza aprobar/publicar/coordenadas/escenas rotas); coincidencia con 6G/6I (`--check`); hechos retenidos; clase del destino y texto honesto por escena; coordenadas de cámara = puntos 6I (ninguna inventada); validador 6I (publicar, decisión resuelta, punto inexistente, destino sin respaldo con coordenadas, rutas, atribución vacía); provincias (solo entre provincias distintas, vértices de la base, encendido/apagado, s01 sin provincias, rótulos, contrato CSS); navegación (30 escenas, capítulos, teclado, enlaces antiguos); documentos 5D y lugares 6I en la escena; Malvinas (aviso de guerra, vista conjunta, pausas); cajón (decisiones pendientes, atribución por punto, bloqueos 6C); red (solo paquetes publicados + silueta + referencia provincial; nada de `research/`); axe sin violaciones; guiado/libre.

## 8. E2E en navegador real (77/77)

`scripts/e2e-fase6h.mjs`: portada, 30 escenas con botones, vuelo de cámara muestreado por cuadro (≈30 cuadros/s, intervalo máximo ≈ 50–70 ms en Chrome **sin GPU**, con provincias), anillo con «referencia actual», pausa documental, lugares de escena, provincias (trazo, opacidad, rótulos, leyenda, apagado), capítulos y línea de tiempo, Malvinas (aviso de guerra y salto), cajón (foco, pestañas, estado de revisión, «Mapa y límites»), movimiento reducido, responsive 320–1920, texto ampliado, axe con contraste, censos (provincia gruesa/interior fino y gris/guiado vs libre con diferencia funcional). Resultado y capturas: `docs/medicion-fase6h.json`, `docs/capturas-fase6h/`.

## 9. Riesgos y pendientes

- **Decisiones tuyas:** (1) confirmar que 6G nombre Ley 947/14.037/23.775 como «retenidos» aunque 5D los condicione; (2) si las provincias de referencia son por defecto (como ahora) o apagadas; (3) paleta y textos; (4) usar Georef en vez de la derivación de la base 2010; (5) unificar los chips de hitos de 5D con los destinos 6I.
- Las 36 decisiones humanas de 6I, las discrepancias de fechas, los defectos de 6C y la revisión indígena/jurídica/de derechos siguen **abiertos**; nada de esto cambia el estado «en revisión».
- Los destinos 6I son candidatos: en Chrome sin GPU y sin pruebas en dispositivos reales, Safari/Firefox ni lector de pantalla.
- Contenido de 6G con hechos sin ficha (6C–6F) y dos capas sin integrar (1884, hitos culturales).
- `npm run sync:check` sigue fallando por cambios ajenos en `data/` (no sincronicé).
- Mobile: la columna de texto ocupa mucho (el mapa queda en ~25–35 % en 390×844); los botones «Malvinas» y la lista de hechos se ocultan en pantallas angostas (Malvinas está en la línea de tiempo; la lista, en «Contexto»).

## 10. Comandos

```bash
cd /home/bucci/Proyectos/contarcondatos2/frontend
npm run narrative && npm run provincias          # solo si cambian 6G/6I o la base (los archivos ya están generados)
npm run verify                                   # tipos + tests + build + inspector
node scripts/serve-dist.mjs 4291 &               # (el 4173 puede estar ocupado por otro proyecto)
BASE_URL=http://localhost:4291/ SHOTS_DIR=docs/capturas-fase6h REPORT_JSON=docs/medicion-fase6h.json npm run e2e:fase6h   # tarda ~3 min
BASE_URL=http://localhost:4291/ npm run e2e && BASE_URL=http://localhost:4291/ npm run e2e:fase5a
npm run dev                                      # desarrollo
```

Enlaces de revisión: portada `/` · `/#h=s10` (Pilar actual) · `/#h=s03` (sitio comprobado) · `/#h=s04` (lugares uno por vez) · `/#h=s09` (pausa sin destino) · `/#h=malvinas-06` (aviso de guerra) · `/#h=malvinas-10` (vista conjunta) · `/#p=corte-1895` (censos: provincias vs unidades).
