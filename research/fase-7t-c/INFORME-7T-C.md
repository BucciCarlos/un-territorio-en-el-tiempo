# INFORME 7T-C — Cronología horizontal arrastrable

**Rama:** `integracion-7-i2` · **HEAD de partida:** `5995a2e` (árbol limpio).
**Alcance:** interacción y presentación de la franja inferior. No se tocaron geometrías, censos, capas, acontecimientos, fuentes, fechas, aprobaciones ni validadores. No se implementó el motor territorial.

## 1. Estado inicial

La regla ya era una sola lista (`<nav class="sx-rail">` con un único `radiogroup`) con `overflow-x: auto`: se podía desplazar con el dedo, con la barra y con el teclado, pero **no se podía arrastrar con el mouse**. Los cortes censales y el hilo de Malvinas ya eran tramos internos de esa lista. Esa estructura no se modificó.

## 2. Qué se cambió

| Archivo | Cambio |
|---|---|
| `frontend/src/story/Rail.tsx` | Hook `useDragScroll` (arrastre con el mouse sobre la regla) y constante `DRAG_THRESHOLD = 6` px. Se adjunta al `<nav>` existente. |
| `frontend/src/styles/story.css` | Cursor de agarre, `touch-action: pan-x`, estado `data-dragging`, barra fina y franja con fondo propio. |
| `frontend/tests/fase7tc.test.tsx` | 8 pruebas nuevas. |

## 3. Comportamiento

- **Mouse:** pulsar el botón principal sobre la regla y mover. Hasta 6 px es un clic; pasado el umbral es un arrastre: la regla sigue al puntero (cursor `grabbing`, `data-dragging="true"`), se captura el puntero y se oculta el nombre flotante del hito. Arrastrar hacia la derecha retrocede en el tiempo; hacia la izquierda avanza.
- **Arrastrar ≠ clic:** el `click` que el navegador emite al soltar un arrastre se descarta (fase de captura), incluso si se suelta sobre un hito. El descarte caduca en el mismo ciclo del evento, así que el siguiente clic normal funciona. Un temblor de hasta 6 px se trata como clic.
- **Dedo:** desplazamiento nativo (`touch-action: pan-x`, `overscroll-behavior-x: contain`). No se imita con eventos de puntero, para conservar la inercia del sistema. Un toque breve sobre un hito sigue eligiéndolo.
- **No arrastra el mapa:** la regla es hermana del SVG, no hija. Además el gesto no se propaga (`stopPropagation` en `pointerdown`). Medido: el encuadre no cambia al arrastrar.
- **Teclado y foco (sin cambios):** flechas, Inicio y Fin recorren los hitos; el foco acompaña; `aria-checked` y `aria-current` marcan el hito activo; el nombre se ve al enfocar. El hito activo se centra solo en la regla.
- **Sincronía:** el marcador sigue a la escena y a la URL. «Atrás» del historial y los enlaces directos (`#h=…`, `#p=corte-…`) posicionan la regla y el marcador.
- **Sin otra línea de tiempo:** sigue siendo una lista, un grupo de selección, capítulos I–VI una sola vez, con «Censos» y «Malvinas» como tramos internos.
- **Franja reservada:** la regla tiene fondo propio casi opaco (97 %) y un filo superior; el mapa ya no se transparenta bajo los hitos ni bajo la atribución, y los créditos quedan dentro de la franja. El encuadre de la cámara ya tomaba la parte alta de la regla como borde inferior, y eso no cambió.

## 4. Pruebas

### Navegador (Chrome headless, compilación servida) — 49/49

| Verificación | 1440×900 | 390×844 | 320×640 |
|---|---|---|---|
| La regla desborda (hay qué arrastrar) y la página no | ✓ | ✓ | ✓ |
| Arrastre con mouse desplaza la regla sin cambiar de escena | ✓ | ✓ | ✓ |
| Arrastre de vuelta (ida y vuelta) | ✓ | ✓ | ✓ |
| Soltar un arrastre sobre un hito no lo activa | ✓ | ✓ | ✓ |
| Clic sin arrastre elige el hito, y el siguiente también | ✓ | ✓ | ✓ |
| Arrastrar la regla no mueve el mapa | ✓ | ✓ | ✓ |
| Ningún hito visible invade la franja de créditos | ✓ | ✓ | ✓ |
| Sin scroll horizontal de la página | ✓ | ✓ | ✓ |
| Teclado: → avanza, foco acompaña, URL sincronizada; Fin; Inicio | ✓ | ✓ | ✓ |
| «Atrás» vuelve al hito previo; el marcador activo coincide con la URL y está a la vista | ✓ | ✓ | ✓ |
| Consola sin errores | ✓ | ✓ | ✓ |
| Deslizar con el dedo (CDP táctil) ida y vuelta, sin cambiar de escena | — | ✓ | ✓ |

### Automáticas

- `npx tsc --noEmit`: sin errores.
- Suite completa: **28 archivos, 699 pruebas, todas verdes** (8 nuevas en `fase7tc`; ninguna aserción previa modificada).
- E2E (compilación servida): `cronologia` **41/41**, `fase6qd` **141/141**, `fase7b1` **59/59**, `fase7b2` **65/65**, `fase7a` **46/46**.
- No se ejecutaron todos los E2E del repositorio, ni `e2e:integracion` (requiere un servidor del commit `90e1764` y escribe en `docs/`). `e2e:fase6m` conserva 4 fallos heredados documentados en 7D-M1 (anteriores a esta fase); no se corrió de nuevo.

## 5. Capturas

`research/fase-7t-c/capturas/` (JPEG pequeños): `1440-`, `390-` y `320-regla-tras-arrastrar.jpg`, con la regla ya desplazada por arrastre y los créditos bajo ella.

## 6. Riesgos y pendientes

1. **Inercia con el mouse:** al soltar, la regla se detiene en seco. Para un carrusel completo podría sumarse inercia o ajuste a hitos (*snap*); no se hizo para no ampliar el alcance.
2. **Rueda del mouse:** la rueda vertical no desplaza la regla (sí lo hace la horizontal y el gesto de dos dedos en trackpad). Se podría mapear, con riesgo de capturar el desplazamiento de la página.
3. **Pantallas táctiles con mouse emulado:** el arrastre solo se activa con `pointerType === 'mouse'`. Un lápiz táctil usa el desplazamiento nativo.
4. **Mapa bajo la franja:** el SVG sigue extendiéndose por detrás de la franja (ahora opaca) y el encuadre ya reserva ese borde inferior. Hacer que el mapa termine físicamente en el borde de la regla implicaría cambiar el tamaño del lienzo y recalcular la cámara; queda documentado como cambio de alcance mayor y no se ejecutó. En exploración libre el usuario puede desplazar contenido bajo la franja.
5. **Hito activo parcialmente fuera:** al llegar desde el historial el hito se centra, pero un arrastre posterior puede dejarlo fuera de vista; el marcador y la URL siguen correctos y las flechas lo devuelven.
6. **Barra de desplazamiento:** se hizo fina y tenue; en navegadores con barras superpuestas (móvil, macOS) no se ve y no hace falta.

## 7. Revisión humana

```bash
cd frontend && npm run dev   # http://localhost:5173
```

1. `#h=s10` en 1440×900: mantener pulsado sobre la regla y arrastrar a izquierda y derecha; soltar sobre un hito (no debe cambiar de escena).
2. Hacer clic en un hito sin mover: debe elegirlo. Probar con un temblor leve (menos de 6 px).
3. Arrastrar la regla y comprobar que el mapa no se mueve.
4. Con el teclado: Tab hasta la regla, flechas, Inicio y Fin; «Atrás» del navegador.
5. En 390×844 y 320×640 (modo dispositivo): deslizar con el dedo y tocar un hito; verificar que no hay scroll de la página y que los créditos quedan bajo la regla.

Pruebas automáticas: `npx tsc --noEmit && npx vitest run tests/fase7tc.test.tsx`.
