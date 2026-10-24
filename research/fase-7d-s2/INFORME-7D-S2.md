# INFORME 7D-S2 — Atribución compacta y recuperación de mapa

**Rama:** `integracion-7-i2` · **Commit de referencia:** `52e5cd9` (7D-S1). Árbol limpio al empezar.
**Alcance:** solo disposición de la atribución, el HUD y el encuadre del anillo de foco. No se tocaron datos, geometrías, capas indígenas, cronología, bibliografía/licencias del catálogo, aprobaciones ni validadores 6P.

## 1. Causa precisa de la pérdida de espacio (medida en 52e5cd9)

En 7D-S1 la atribución pasó de una línea recortada a **todo el texto partido en líneas**, y la línea de tiempo cede esa altura. Mediciones a 390×844 en `s10` (con lugares):

| Componente | Antes de S1 | Con S1 |
|---|---|---|
| Atribución (`.sx-attr`) | 11 px (una línea con elipsis) | **61 px** (5 líneas) |
| Línea de tiempo (rail) | 121 px | **170 px** |
| Inicio del HUD | y = 377 | y = 317 (**−60 px de mapa**) |

El texto de S1 repetía la lista completa: autoría, licencia, descripción de cambios, Natural Earth, Georef, GeoNames, OpenStreetMap y Wikidata. Eso es lo que ocupaba 5 líneas. Además, a 900×600 la fila extra desplazaba el dock hacia los controles: el E2E `fase6qd` fallaba (`dockCtl`).

También se encontró que **los créditos de los lugares (Georef, GeoNames, OpenStreetMap, Wikidata) solo estaban en la línea de pie**: el cajón «Mapa y límites» no los traía. Reducir la línea sin tocar el cajón habría eliminado esos créditos.

## 2. Solución adoptada

1. **Línea breve en una sola línea** (`Story.tsx`), igual en todos los anchos: `Gonzalo M. Rodríguez (CEUR-CONICET) · CC BY 2.5 AR · con cambios`, y en escenas con lugares `· Georef y GeoNames (CC BY 4.0), OpenStreetMap (ODbL)`. Los separadores pasan a CSS para no dejar puntos sueltos. La base física (Natural Earth, dominio público) se nombra en la línea solo en pantallas anchas de ≥ 1200 px.
2. **Botón «© Créditos» de 44×44 px** que reemplaza al enlace de 11 px. Abre el mismo cajón (pestaña «Mapa y límites», o «Censo» en el modo censal) con el mecanismo ya existente. Mantiene `data-testid="attr-more"` y sigue dentro del `<p data-testid="map-attribution">`, como esperan los E2E.
3. **Posición sin costo de altura:** en composición apilada el botón sube a la esquina libre de la franja de la leyenda (`bottom: calc(var(--rail-h) - 8px)`); en pantallas anchas ocupa la esquina inferior derecha. A ≤ 360 px la leyenda cede 52 px de ancho y baja a 0.62 rem para no tocar el botón.
4. **Créditos completos en el cajón** (`Drawer.tsx`): nuevo `notes-places-credits` con Georef y GeoNames (CC BY 4.0), OpenStreetMap (ODbL, © colaboradores de OpenStreetMap) y Wikidata (CC0). Aparece solo si la escena (o alguno de sus acontecimientos) usa puntos de lugar. Es la misma información que antes estaba en la línea de pie, no un catálogo nuevo.
5. **Rótulo del anillo de foco** (`StoryMap.tsx`): en composición apilada se reservan 44 px bajo el punto al calcular el encuadre, para que «Pilar / Referencia actual» deje de pisar el kicker.
6. **Dos ajustes heredados de S1** (descubiertos al correr los E2E):
   - Los chips de evidencia a ≤ 400 px vuelven a 36 px de alto (S1 los dejó en 32 y rompía `fase7b2`).
   - Portada: el botón «Ir directo a Malvinas» baja de 44 a 38 px y el interlineado del texto a 1.3.

## 3. Mapa útil antes / después (px)

Metodología: altura libre entre lo último que se superpone arriba (barra, controles, evidencia, estrellas) y el inicio del HUD. Solo es significativa en composición apilada. Chrome headless sobre el servidor de desarrollo, mismas escenas en los tres estados.

| Viewport / escena | Antes de S1 | S1 (52e5cd9) | **S2** | Recuperado de lo perdido |
|---|---|---|---|---|
| **390×844** `s10` | 277 | 217 | **254** | 37 de 60 (62 %) |
| 390×844 `s06` | 282 | 222 | **259** | 37 de 60 |
| 390×844 `s14` + Campeones | 198 | 168 | **193** | 25 de 30 |
| 390×844 portada | 239 | 205 | **230** | 25 de 34 |
| 390×844 Malvinas 1982 | 239 | 181 | **218** | 37 de 58 |
| **768×1024** `s10` | 439 | 403 | **428** | 25 de 36 (69 %) |
| 768×1024 `s06` | 462 | 426 | **451** | 25 de 36 |
| 768×1024 `s14` + Campeones | 360 | 337 | **349** | 12 de 23 |
| 768×1024 portada | 423 | 402 | **414** | 12 de 21 |
| 768×1024 Malvinas 1982 | 343 | 309 | **334** | 25 de 34 |
| **320×640** `s10` | 120 | 161 | **194** | supera ambos |
| 320×640 `s06` | 120 | 157 | **190** | supera ambos |
| 320×640 `s14` + Campeones | 18 | 83 | **107** | supera ambos |
| 320×640 portada | 120 (botón «Comenzar» oculto) | 52 | **76** | botón visible |
| 320×640 Malvinas 1982 | 120 | 88 | **121** | recuperado |

En 1440×900 y 1280×720 (composición ancha) la atribución vuelve a una línea y el HUD vuelve a sus posiciones previas a S1 (fondo y = 749 y 585). A 900×600 la fila ya no choca con los controles.

**Lo que no se recuperó (honestamente):**
- A 390×844 quedan ~23 px respecto a antes de S1 y a 768×1024 ~11 px. Se explican por: (a) el ajuste de S1 que evita que el HUD pise la leyenda (+9 px, se conserva), y (b) la línea breve de dos líneas en 390 px (+12 px) en escenas con lugares.
- Campeones a 320×640 queda en 107 px: la barra de estrellas mide ~46 px. No se rediseñó (fuera de alcance).
- Portada a 320×640: 76 px. El título, el texto y los dos botones ocupan ~300 px. Se mantiene el botón «Comenzar» a la vista.
- Malvinas 1982 a 320×640: 121 px. El aviso de guerra (~140 px) no se oculta.

## 4. Estado de los créditos completos

| Crédito | En la línea de pie | En el cajón (botón «Créditos») |
|---|---|---|
| Gonzalo M. Rodríguez (CEUR-CONICET), CC BY 2.5 AR | Sí, siempre | Sí (`notes-attribution`): atribución, licencia y descripción de los cambios (simplificación, recorte, fusión; límites derivados de 2010) |
| «Con cambios» | Sí | Sí, descripción completa |
| Natural Earth (dominio público) | Solo en ≥ 1200 px de ancho | Sí (`notes-geobase`: licencia, atribución, fuentes) |
| Georef, GeoNames (CC BY 4.0), OpenStreetMap (ODbL) | Sí, en escenas con lugares | Sí (`notes-places-credits`, nuevo) |
| Wikidata (CC0) | No (no exige atribución) | Sí (`notes-places-credits`) |
| Licencia y fuente de cada referencia de lugar | No | Sí, en «Localización de esta escena» (ya existía) |

**Duda no verificada, documentada:** no se contrastó con un jurista si, para ODbL y CC BY 4.0, un resumen en pantalla más un botón visible a la atribución completa cumple «de manera razonable según el medio». Es práctica habitual en mapas web, pero no se verificó para estas licencias. Por eso se conservaron en la línea breve los nombres y las licencias de las fuentes que sí exigen atribución (CC BY 2.5 AR, CC BY 4.0, ODbL) y solo se sacó lo que es dominio público o CC0. Si el autor quiere una lectura más conservadora, basta restituir el texto largo de cada tramo en `Story.tsx` (es un cambio localizado; el costo de altura de S1 volvería).

## 5. Objetivo táctil medido

Medición en Chrome con `getBoundingClientRect` y `elementFromPoint` sobre siete puntos del círculo, en `s10`, `s06` y portada:

| Viewport | Tamaño | Dentro del viewport | Recibe el toque en todo el círculo | Se solapa con texto de la leyenda | Se solapa con botones de navegación |
|---|---|---|---|---|---|
| 320×640 | 44×44 | Sí | Sí | No | No |
| 390×844 | 44×44 | Sí | Sí | No | No |
| 768×1024 | 44×44 | Sí | Sí | No | No |
| 1280×720 | 44×44 | Sí | Sí | No | No |
| 1440×900 | 44×44 | Sí | Sí | No | No |

En los dos anchos grandes la caja del botón se superpone unos 7 px con la parte inferior de las cajas de las últimas marcas de la línea de tiempo (no con su texto). Es la esquina del extremo derecho, donde la regla se corta contra el borde.

Foco visible con teclado (anillo de 3 px), activación con Enter, cierre y regreso a la misma escena (mismo hash): verificado a 320 y 1440.

## 6. Pruebas ejecutadas

- `npx tsc --noEmit`: sin errores.
- Suite completa `npx vitest run`: **26 archivos, 683 pruebas, todas verdes** (incluye `fase7ds1`, y el nuevo `fase7ds2` con 8 pruebas: línea breve, créditos completos en el cajón, no atribuir lugares donde no se usan, regreso a la escena, y reglas de CSS del botón de 44×44).
- Se actualizó una aserción mía de 7D-S1 (`attr-more` ya no es un enlace con ese texto, sino un botón con `aria-label`). No se modificó ninguna aserción de fases anteriores.
- E2E de fases anteriores, ejecutados sobre una compilación `vite build` servida en un puerto local, sin escribir en el repositorio (ver efectos secundarios abajo):

| E2E | Resultado |
|---|---|
| `e2e-fase6qd` | **141/141** (antes de este trabajo fallaba 1: 900×600, dock vs. controles) |
| `e2e-cronologia` | **41/41** |
| `e2e-fase7b1` | **59/59** |
| `e2e-fase7b2` | **65/65** (antes del ajuste de chips fallaban 2 a 390 y 320 px) |
| `e2e-fase7fb` (biblioteca) | **60/60** |

- **Recorridos visuales** a 320×640, 390×844, 768×1024, 1280×720 y 1440×900 sobre portada, `s01`, `s10`, `s06`, censo 1914, Malvinas 1982, `s14` con Campeones y cajón: sin scroll horizontal en las 40 capturas.
- axe-core en vivo (320 portada, 320 `s10`, 320 censo, 1440 `s10`, 390 `s06`): sin violaciones.
- Biblioteca bibliográfica a 320, 390 y 1440: abre, no desborda, regresa a la misma escena; sin errores de consola.

**Efectos secundarios de los E2E y cómo se evitaron:**
- `e2e-fase6qd`, `cronologia`, `7b1` y `7b2` solo escriben si se define `SHOTS_DIR` o `REPORT_JSON`; no se definieron. `7b1` y `7b2` crean sus aprobaciones sintéticas en un directorio temporal del sistema.
- `e2e-fase7fb` escribe capturas (se redirigió `SHOTS_DIR` al scratchpad, fuera del repo) y **modificó `frontend/docs/medicion-fase7fb.json`** (archivo versionado); se restauró con `git checkout` antes del commit. Comprobó además que `content/aprobaciones.json` quedó byte a byte intacto.
- No se ejecutó `e2e-integracion-7-i1`: exige un servidor de línea base del commit `90e1764` y escribe un JSON de rendimiento dentro de `frontend/docs/`.
- No se repitió la batería completa de ~583 comprobaciones E2E.
- Los E2E contra el servidor de desarrollo de Vite dieron falsos fallos de consola (peticiones abortadas de GeoJSON grandes en `cronologia`); sobre la compilación servida con compresión pasan 41/41.

## 7. Problemas pendientes

1. **Mapa a 390×844:** −23 px respecto a antes de S1 (ver sección 3). Si se quiere recuperarlos: hacer que el HUD no reserve la leyenda medida (+9 px, con riesgo de que el HUD toque la leyenda) o colapsar la leyenda de dos filas a una.
2. **Campeones en 320×640** (107 px), **portada** (76 px) y **Malvinas 1982** (121 px): quedan limitados por componentes que no se rediseñaron (barra de estrellas, bloque de presentación, aviso de guerra).
3. **Natural Earth** no figura en la línea breve por debajo de 1200 px de ancho ni en pantallas apiladas. Está completa en el cajón. Es de dominio público; ver duda legal de la sección 4.
4. **Esquina del extremo derecho** de la regla en pantallas anchas: unos 7 px de la caja de las últimas marcas quedan bajo el botón.
5. **Pantallas apaisadas de teléfono** (por ejemplo 667×375) y alturas apiladas intermedias (360×740, 412×915) no se midieron.
6. **E2E de integración 7-I1** sin ejecutar (ver sección 6).

## 8. Instrucciones para revisión visual

```bash
cd /home/bucci/Proyectos/un-territorio-en-el-tiempo/frontend
npm run dev                          # http://localhost:5173
# o con compilación y compresión:
npx vite build && node scripts/serve-dist.mjs 4173
```

Qué mirar (DevTools → modo dispositivo, o ventana redimensionada):
- `#h=s10` a 390×844 y 320×640: la línea de pie es de una o dos líneas, el botón «© Créditos» está sobre la esquina derecha de la leyenda, el rótulo «Pilar» ya no toca el kicker.
- Pulsar «Créditos» (o Tab hasta él + Enter): se abre «Mapa y límites» con «Cartografía de referencia» y, en escenas con lugares, «Lugares de referencia». Cerrar vuelve a la misma escena.
- `#h=s06` (lugares), `#p=corte-1914` (censo), `#h=malvinas-06` y `#h=s14` con «Campeones del mundo» activado, a 320×640.
- Escritorio 1440×900 y 1280×720: línea de pie de una sola línea y botón en la esquina inferior derecha.

Comparaciones S1 contra S2 en `research/fase-7d-s2/capturas/`: `390-s10`, `390-s06`, `768-s06`, `320-s10`, `320-malv06`, `320-s14champ`, `320-cover`, `1440-s06`, `1280-s10`.

Pruebas: `npx tsc --noEmit && npx vitest run tests/fase7ds2.test.tsx tests/fase7ds1.test.tsx`.
