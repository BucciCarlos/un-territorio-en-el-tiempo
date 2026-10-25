# INFORME 7T-E — «Campeones del mundo» como capa temática autónoma

**Rama:** `integracion-7-i2` · **HEAD de partida:** `34b9b1a` (árbol limpio).
**Alcance:** presentación e interacción de la capa «Campeones del mundo». No se tocó `content/aprobaciones.json`, ni datos, ni textos de los campeonatos, ni la cronología, ni el mapa principal. Sin push, merge ni despliegue.

## 1. Qué cambió

| Pedido | Resultado |
|---|---|
| 1. Capa autónoma, Argentina completa | Al activarla la cámara pasa a la vista general de todo el territorio y compone entre el texto de la escena, las estrellas (arriba) y el panel (derecha). Se retira del mapa todo lo que cuenta la escena (ciudades y marcadores, ficha de región, lugares indígenas, esquema de manchas, territorio de época, resalte de Malvinas, malla censal). El contorno del país se ve con su trazo normal (no el tenue de los capítulos coloniales). La URL, la escena y la cronología no cambian. Al desactivar vuelve el encuadre de la escena. |
| 2. Estrellas flotantes | Tres estrellas sueltas, **sin cápsula, fondo ni borde**: 54 px en escritorio y 34 px en móvil (antes 26 px y 18 px), con el año debajo, un halo oscuro para leerse sobre el mapa y un leve arco (la de 1986 un poco más alta). Forma vectorial propia: no se usa el escudo de AFA ni imagen alguna. Se encienden y apagan como antes; siguen siendo botones con nombre accesible y el estado «n de 3 títulos» se anuncia con un `role=status` oculto visualmente. |
| 3. Sin «Leer los campeonatos» | El botón se eliminó. Al activar la capa el panel aparece solo y reutiliza el estado de lectura que ya existía. La pestaña «Campeones» del cajón se retiró para no duplicar la lectura; el interruptor queda en «Mapa y límites». |
| 4. Panel compacto | Oscuro, integrado, de 330 px de ancho por hasta 510 px de alto (se limita para no tocar la leyenda); antes un cajón claro de ~350 px de ancho y alto completo. Muestra: título, «n de 3 títulos», años 1978/1986/2022, el texto del campeonato activo y las fuentes y notas plegadas («Fuentes y notas»). La advertencia «fuera de la historia territorial» queda visible, con el contexto y la reserva en un desplegable. |
| 5. Lógica de encendido | Sin cambios: 1978 → 1 estrella, 1986 → 2, 2022 → 3, y al subir se apagan en orden inverso. Clic en estrella o año, teclado y movimiento reducido igual que antes. |

## 2. Composición

- **Escritorio (≥900 px):** el panel flota a la derecha del mapa, sobre el Atlántico, a la izquierda de la columna de controles, y su alto máximo se limita para no tocar la leyenda. Las estrellas se centran entre el texto de la escena y el panel, arriba de Argentina. El texto de la escena (HUD) se conserva a la izquierda, así que se puede seguir navegando.
- **Móvil (<900 px):** el panel ocupa el lugar del texto de la escena (que se retira solo mientras dura la capa), con un máximo de 28 % del alto (36 % si la pantalla mide menos de 700 px). Las estrellas quedan debajo de la fila de controles. La cronología sigue disponible para navegar.

## 3. Medidas en navegador

Chrome headless, 1440×900, 390×844 y 320×640, sobre `#h=s10`, `#h=s01` y `#p=corte-1914`; 15 verificaciones por tamaño o escena:

| Verificación | Resultado |
|---|---|
| Se abre sola: estrellas y panel; sin botón «Leer…» | ✓ |
| Estrellas sin fondo ni cápsula; tamaño ≥ 50 px (escritorio) / ≥ 32 px (móvil) | ✓ (54 y 34 px) |
| Panel a la derecha, ≤ 340×520 px, sin pisar la leyenda (escritorio) | ✓ (330×510 px en 1440; sobre el Atlántico, a la derecha del mapa) |
| Móvil: panel ≤ 30 % del alto, texto de la escena retirado, sin desborde | ✓ |
| Lectura: 1978 → 1, 1986 → 2, 2022 → 3 estrellas | ✓ |
| Hacia arriba: 2 → 1 → 0 | ✓ |
| Clic en la estrella 2022 → tres y panel en su sección; año 1978 → una | ✓ |
| Teclado: Enter en la estrella 1986 → dos | ✓ |
| La URL no cambia | ✓ |
| Al desactivar desaparecen estrellas y panel y vuelve el flujo normal | ✓ |
| Sin scroll horizontal y consola sin errores | ✓ |

Se corrigieron dos problemas detectados en esa revisión: una regla heredada para pantallas bajas achicaba las estrellas a 18 px, y un `<details>` anidado dentro de un `<p>` (aviso de React).

## 4. Pruebas

- `npx tsc --noEmit`: sin errores. `vite build`: correcto.
- Suite completa: **34 archivos, 747 pruebas, todas verdes** (8 nuevas en `fase7te.test.tsx`).
- E2E sobre compilación servida (puerto 4198, ya detenido): `campeones` **35/35** (incluye axe con contraste, móvil táctil y movimiento reducido), `fase6qd` 141/141, `fase7b1` 59/59, `fase7b2` 66/66, `fase7a` 46/46, `cronologia` 41/41.
- No se ejecutó `e2e:fase6m` (4 fallos heredados desde 7D-M1; además usa el botón de lectura retirado) ni `e2e:integracion`.

**Aserciones y scripts actualizados (reflejan el nuevo comportamiento pedido, no esconden regresiones):**

| Archivo | Cambio |
|---|---|
| `tests/campeones.test.tsx` | El panel ya no es el cajón: el contenedor de lectura es `[data-champ-scroller]`; no existe «Leer…»; la cámara pasa a `campeones` con encuadre `overview` y al apagar vuelve a la escena; fuentes dentro de «Fuentes y notas»; tamaños nuevos de estrellas; las manchas se retiran mientras dura la capa. |
| `tests/fase6j.test.tsx`, `tests/publicacion.test.tsx` | Sin clic en «Leer los campeonatos» (el panel se abre solo). |
| `tests/fase7b1.test.tsx`, `tests/fase7b2.test.tsx` | Antes exigían que Campeones no tocara el encuadre ni los lugares; ahora verifican lo contrario mientras está activa y que todo se restituye al apagarla. |
| `scripts/e2e-campeones.mjs` | Selectores del panel nuevo, sin botón, cámara `campeones`, notas plegadas por defecto. |
| `scripts/e2e-fase7b2.mjs` | Mismo cambio de criterio que en `fase7b2.test.tsx`. |

## 5. Decisiones visuales para revisar

1. **Mapa limpio mientras dura la capa:** se retiran ciudades, lugares indígenas, manchas y cartografía de época para que Argentina sea la protagonista. Es lo que implica «no depender de la escena»; si preferís conservar alguna capa, se vuelve a habilitar individualmente.
2. **Texto de la escena en móvil:** se oculta mientras Campeones está activa para dar lugar al panel. La navegación sigue por la cronología; si preferís convivir con el texto, el panel tendría que ser más chico.
3. **Cajón sin pestaña «Campeones»:** la lectura vive solo en el panel. El interruptor sigue en la barra y en «Mapa y límites».
4. **Arco de las estrellas:** la de 1986 va 10 px más alta. Es un detalle fácil de quitar si preferís una fila recta.
5. **Texto:** las fuentes y notas van plegadas por defecto; el contexto y la reserva del paquete cultural (dictadura y terrorismo de Estado en 1978) están en «Contexto y reserva» y dentro del artículo de 1978. No se redujo ni se modificó ningún texto.
6. **Panel en pantallas muy bajas (320×640):** el texto del campeonato se lee desplazando; entra el encabezado, los años y la advertencia.
7. **Avisos de `act()` en las pruebas:** la cámara ahora vuela al activar la capa y React avisa en algunas pruebas; es ruido de consola, sin fallos.

## 6. Archivos

`src/story/Champions.tsx` (estrellas sueltas, panel `ChampionsPanel`, notas plegadas), `src/story/Story.tsx` (modo de la capa, encuadre, medición), `src/story/Drawer.tsx` (sin pestaña ni lectura), `src/styles/story.css`; pruebas `tests/fase7te.test.tsx` (nuevas) y las listadas arriba.

## 7. Capturas

`research/fase-7t-e/capturas/`: `escritorio-antes-despues`, `movil-390-antes-despues`, `escritorio-1440-0-estrellas`, `escritorio-1440-2-estrellas`, `movil-320-3-estrellas`.

## 8. Revisión humana

En `http://127.0.0.1:5199`: abrir `#h=s10`, activar «Campeones del mundo» y comprobar (1) Argentina completa, (2) tres estrellas sin recuadro, (3) panel chico sobre el Atlántico, (4) desplazar el panel y ver encenderse las estrellas, (5) apagar la capa y volver al encuadre de la escena. Repetir en 390×844 y 320×640.
