# Ajuste UX — «Campeones del mundo» (estrellas progresivas y lectura interactiva)

Estado: **funcional y verificado técnicamente, para inspección del autor.** Todo sigue **provisional, en revisión y `publicable=false`**; no se tocó ningún estado de aprobación. Trabajé solo en `frontend/`: no toqué `research/` ni `data/`, no hice commits, push ni despliegue, no relajé validadores y no usé imágenes (las estrellas son SVG propio; no hay escudo ni logotipo).

## 1. Cómo abrirlo y revisarlo

```bash
cd /home/bucci/Proyectos/contarcondatos2/frontend
npm run build && node scripts/serve-dist.mjs 4292
# abrir http://localhost:4292/#h=s10
```

Pasos: (1) activá la casilla **«Campeones del mundo»** en la barra superior (junto a «Explorar divisiones censales»); (2) aparecen tres estrellas apagadas sobre el mapa, con «0 de 3 títulos»; (3) tocá **«Leer los campeonatos»** y bajá con la rueda (o el dedo) por el panel: 1978 → 1 estrella, 1986 → 2, 2022 → 3; (4) subí y se apagan en orden inverso. También se puede elegir un año en el panel o tocando una estrella. En móvil (390×844) funciona igual, con la etiqueta corta «Campeones».

## 2. Archivos

**Nuevos:** `src/story/champions.ts` (lógica pura de lectura), `src/story/Champions.tsx` (estrellas y panel), `tests/campeones.test.tsx`, `scripts/e2e-campeones.mjs`, `FRONTEND-CAMPEONES.md`, `docs/capturas-campeones/`, `docs/medicion-campeones.json`.
**Modificados:** `src/story/Story.tsx` (estado único, interruptor, franja de estrellas e insets de cámara), `src/story/Drawer.tsx` (pestaña «Campeones»), `src/story/EventViews.tsx` (jerarquía relato → fuentes), `src/story/Rail.tsx` (se quitó la fila cultural), `src/styles/story.css`, `package.json` (0.8.1-campeones; script `e2e:campeones`), `tests/{fase6j,fase6m}.test.tsx`, `scripts/e2e-fase6m.mjs`. Los datos (`eventos.json › cultural`) no cambian; solo la interfaz abandona el nombre «Hitos culturales».

## 3. El interruptor

- Casilla (`<input type="checkbox" role="switch">`) con etiqueta **«Campeones del mundo»** (en móvil, «Campeones»), en la barra superior entre «Malvinas» y «Explorar divisiones censales».
- Menor jerarquía que «Malvinas»: texto de 0,72 rem **sin recuadro ni relleno** (Malvinas es un botón de 46 px con borde); solo una pequeña pista de encendido.
- **Desactivada por defecto.** Teclado (Espacio), foco visible. Activarla no abre nada ni cambia el recorrido; desactivarla oculta estrellas y pestaña. También se puede cambiar desde «Mapa y límites › Capas opcionales».
- Es independiente de «Mostrar límites actuales» y «Pueblos originarios» (hay pruebas de ello). Se retiró la fila de la línea de tiempo.
- En pantallas ≤ 430 px se oculta la etiqueta «En revisión» de la barra para dejar lugar (el estado sigue en la insignia de cada escena).

## 4. Las estrellas

Tres estrellas SVG de igual tamaño, en horizontal, dentro de una franja sobria **fija en la composición** (arriba, centrada en la zona libre del mapa): no son una localización ni se mueven con el zoom (la cámara compone por debajo y no se tapa nada; se verificó que no solapan título, fecha, botones ni leyenda). **Encendida:** relleno dorado con degradado, contorno claro y brillo; pulsación de escala de 0,75 s al encenderse. **Apagada:** solo contorno tenue y relleno oscuro; al retroceder vuelve con transición suave (0,6 s). Cada estrella es un botón con el año debajo (selección manual). Para no depender del color: forma (relleno vs. contorno), el texto **«n de 3 títulos»** (`role="status"`), el año subrayado en la activa y nombres accesibles («Mundial 1978: título alcanzado… Ir a su lectura»; grupo «Campeones del mundo: 2 de 3 títulos»). `prefers-reduced-motion`: sin animaciones ni transiciones y desplazamiento instantáneo.

## 5. Lógica de activación (un solo estado)

- **Estado único:** `championIdx` (−1 antes del primero, 0 = 1978, 1 = 1986, 2 = 2022) en `Story`. Estrellas, cabecera del panel y selección manual lo leen y lo escriben; no hay dos lógicas.
- **Por desplazamiento:** el contenedor desplazable del panel (no la página) emite `scroll` (oyente pasivo, un cálculo por cuadro con `requestAnimationFrame`, más `ResizeObserver`). La función pura `resolveReadingIndex` decide: un campeonato queda «leído» cuando su **encabezado cruza la línea de lectura** (35 % del alto visible del panel, no un píxel); solo uno es el activo; al llegar al final se alcanza el último; sin desplazar no hay ninguno. **Histéresis de 28 px**: para apagar hay que retroceder más que lo que hizo falta para encender, de modo que el temblor mínimo no parpadea. Es determinista y funciona hacia arriba y hacia abajo. (Se usó medición de posiciones en lugar de `IntersectionObserver` porque da un resultado determinista con histéresis; la marca de sección activa se pinta sin cambiar el tamaño del contenido para no realimentar el cálculo.)
- **Manual:** clic en un año del panel o en una estrella → fija `championIdx`, desplaza el panel a su sección (suave; instantáneo con movimiento reducido) y **bloquea el cálculo por desplazamiento** hasta que la persona vuelva a desplazar (rueda, tacto, teclas o barra), así el desplazamiento programático no lo contradice. Con el panel cerrado la elección se conserva; al abrirlo el panel muestra esa sección sin animar.
- **Coherencia:** desactivar/reactivar conserva el estado de lectura. El año y la escena del recorrido territorial no se tocan (se verificó escena, hash, año grande, cámara y 30 marcas de la línea de tiempo).

## 6. Jerarquía de texto y fuentes

Orden en cada campeonato y en la ficha general de acontecimientos: **año y título → relato breve → contexto/lugar → reservas (próximas al relato, no se ocultan) → «Fuentes y notas documentales» al final.** `RefSources` pasó de bloques de varios párrafos a una **lista compacta** (título enlazado, autoría y una línea de localizador/lectura/licencia/cautela), en tipografía de 0,78 rem y `--ink-soft` (contraste ≥ 4,5:1 verificado), agrupada en un único pie por sección junto con derechos y estado de revisión. Los enlaces son descriptivos, se abren en pestaña nueva avisando y se alcanzan con teclado. No se modificó ninguna fuente ni texto original (en 1978 se conserva íntegro el contexto de la dictadura y el terrorismo de Estado).

## 7. Resultados

| Verificación | Resultado |
|---|---|
| `npx tsc --noEmit` | OK |
| `npx vitest run` | **329 tests en 13 archivos, todos pasan** (30 nuevos en `tests/campeones.test.tsx`: lógica pura con histéresis, capa apagada por defecto, activación, 1978/1986/2022, retroceso, selección manual y bloqueo, panel cerrado, teclado, recorrido intacto, jerarquía de fuentes, móvil, movimiento reducido, axe ancho y angosto, contraste) |
| `npm run verify` (tipos + tests + build + inspector) | OK · inspector superado |
| `npm run e2e:campeones` (Chrome real, `dist`) | **34/34**: rueda hacia abajo y arriba (0→1→2→3→0, una por vez), temblor sin parpadeo, selección manual, reactivación, independencia de capas, jerarquía de fuentes, movimiento reducido, móvil con **tacto real** (arrastre del dedo), página sin desplazamiento, axe con contraste |
| `npm run e2e:fase6m` (adaptado a la nueva capa) | **110/110** |
| Regresión censal 4A / 5A | **35/35** (4A) y **46/46** (5A) |

Limitaciones: Chrome headless con puntero emulado; **no** probado en Safari, Firefox, dispositivos táctiles reales ni con lector de pantalla real.

## 8. Decisiones estéticas pendientes de aprobación humana

1. **Posición de las estrellas:** franja arriba y centrada en la zona libre (no sobre el extremo norte del contorno, que cambia con la cámara y la taparía). ¿Se prefiere otra ubicación o sin «cápsula»?
2. **Brillo y pulsación** de la estrella encendida (dorado `#fff0b8→#c9962f`, resplandor y pulso de 0,75 s): ¿suficiente o demasiado?
3. **Línea de lectura al 35 %** del alto del panel y **histéresis de 28 px**: ajustables.
4. **Texto «Leer los campeonatos»**, nombres «Campeones del mundo» / «Campeones» y la pestaña «Campeones».
5. **Fuentes compactas:** ¿se desea además plegarlas (desplegable) en las fichas con muchas?
6. **Contenido de 6F:** el resumen de 1978 incluye una indicación editorial («No convertir el resultado deportivo en justificación…») que viene del paquete 6F y se muestra tal cual; puede requerir reescritura editorial. Revisión editorial, histórica y de derechos de los tres textos: pendientes.
7. **Móvil ≤ 430 px:** se oculta la etiqueta «En revisión» de la barra superior; en 320 px los controles del mapa quedan muy ajustados.
