# INFORME 7D-S1 — Correcciones críticas de interfaz

**Rama:** `integracion-7-i2` · **HEAD de partida:** `665c410` (árbol limpio; los commits posteriores a `59cb943` solo agregan documentación de 7P-C/7P-D).
**Alcance:** solo disposición, accesibilidad y señales de lectura. No se tocaron datos censales, geometrías, fronteras, capas indígenas, biblioteca, cronología y fechas, `content/aprobaciones.json` ni validadores 6P.

## 1. Qué se cambió

| Archivo | Cambio |
|---|---|
| `frontend/src/styles/story.css` | Atribución sin recorte (parte en líneas), enlace con área táctil ampliada, reglas ≤ 400 px, HUD compacto en pantallas bajas, portada compacta, la línea de tiempo cede la altura extra de la atribución. |
| `frontend/src/story/Story.tsx` | Mide la altura de la atribución (`--attr-x`) y la observa con el `ResizeObserver` existente. |
| `frontend/src/story/Hud.tsx` | Botón «Seguir leyendo» (hay más texto debajo) y botón «Leer el resumen / Ocultar el resumen» (`aria-expanded`) para el HUD compacto. |
| `frontend/tests/fase7ds1.test.tsx` | 6 pruebas nuevas (comportamiento del HUD, atribución completa, reglas CSS). |

## 2. Resultado por problema

### 1 · Mapa casi invisible a 320×640
- **Causa observada:** la barra superior, la fila de controles, las fichas de evidencia y un HUD de ~270 px ocupaban casi todo el alto. Quedaban ~120 px de mapa útil.
- **Corrección:**
  - En composición apilada y alto ≤ 700 px el HUD arranca compacto: kicker, fecha, título, avisos de estado y botones de navegación.
  - «Leer el resumen» despliega en el mismo lugar el resumen, los acontecimientos, el lugar y los enlaces de contexto. Nada se elimina: el texto sigue en el DOM y en el cajón «Contexto».
  - Se oculta el número grande cuando la línea de fecha ya trae la fecha completa (por ejemplo «1820–1825; antecedente de 1815»).
  - `--top-h` baja de 54 a 48 px.
  - Chips de evidencia en una fila (sin la etiqueta visual «Evidencia», que queda como texto para lectores de pantalla).
  - La leyenda real medida deja de pisar al HUD.
  - Los botones «Anterior/Siguiente/Datos» del censo van en una fila.
- **Resultado:** ver la tabla de la sección 3. El mapa útil sube en las escenas normales de 320×640 y en Campeones, pero **baja en 390×844 y 768×1024** por el costo de mostrar la atribución completa (ver 3).

### 2 · Encabezados y controles cortados (320 px)
- **Wordmark:** ya no se recorta (antes `top=-7`; ahora `2–46` dentro de la barra de 48 px).
- **«Contexto» y la fila de acciones:** antes llegaba a x=349 con 320 de ancho; ahora los tres botones terminan en x=112/218/294.
- **Barra superior:** botones y wordmark caben sin solaparse. Los chips de evidencia caben en una fila.
- **Censos:** «Anterior / Siguiente / Datos» en una sola fila.

### 3 · Atribuciones inaccesibles
- **Causa observada:** línea única con `white-space: nowrap; overflow: hidden; text-overflow: ellipsis`. El enlace «atribución completa y cambios» quedaba en x≈1258 (fuera de pantalla) en 320, 390 y 768 px, y también a 1440 px en las escenas con lugares de referencia.
- **Corrección:**
  - El texto se parte en líneas y no se recorta. Se conservan todos los créditos: autor, licencia, nota de modificaciones, Natural Earth, Georef, GeoNames, OpenStreetMap, Wikidata.
  - La línea de tiempo cede la altura extra (variable `--attr-x`).
  - El enlace tiene un área táctil ampliada con `::after` (`inset: -9px -8px`, unos 30 px de alto sin mover el texto), foco visible y funciona con Enter.
  - Tipografía 10.2 px (0.64 rem) y 9.6 px (0.6 rem) en pantallas bajas; antes 9.6 px recortado.
- **Verificado en navegador:** el enlace queda dentro del viewport en los cinco tamaños; el área ampliada responde 7 px arriba y 4 px debajo del enlace; Enter abre el cajón; sin scroll horizontal del documento.

### 4 · HUD con contenido oculto sin aviso
- **Corrección:**
  - Botón «↓ Seguir leyendo» pegado al área de texto cuando queda texto debajo. Desplaza y pasa el foco al texto (que ya era desplazable con teclado), y desaparece al llegar al final.
  - En pantallas bajas se suma «Leer el resumen».
- **Verificado:** a 1440×900 en `s10` el botón aparece, desplaza (0→41 px) y no pierde el foco. A 320×640 el despliegue alterna `aria-expanded` y vuelve a compacto al cambiar de escena.

## 3. Medidas antes / después

Mapa útil = altura libre entre lo último que se superpone arriba (barra, controles, evidencia) y el inicio del HUD. Solo es significativa en composición apilada. Medido con Chrome headless sobre el servidor de desarrollo, antes y después.

| Escena | 320×640 antes → después | 390×844 antes → después | 768×1024 antes → después |
|---|---|---|---|
| Portada | 120 → 52 (el botón «Comenzar» antes quedaba oculto bajo el scroll) | 239 → 205 | 423 → 402 |
| `s01` (chips de evidencia) | 71 → 89 | 199 → 171 | 305 → 284 |
| `s10` | 120 → **161** | 277 → 217 | 439 → 403 |
| `s06` (lugares) | 120 → **157** | 282 → 222 | 462 → 426 |
| Censo 1914 | 120 → 124 | 245 → 225 | 407 → 400 |
| Malvinas 1982 | 120 → 88 | 239 → 181 | 343 → 309 |
| `s14` con Campeones | 18 → **83** | 198 → 168 | 360 → 337 |

**Lectura honesta de estos números:**
- En 320×640 las escenas normales ganan 35–40 px y Campeones deja de tapar todo el mapa.
- En 390×844 y 768×1024 el mapa **cede entre 20 y 60 px**. El motivo es la atribución completa: en 390 px ocupa 4 líneas, antes una sola recortada. Fue la decisión explícita de la tarea («no ocultar atribuciones para ahorrar espacio»).
- La portada a 320×640 cede mapa a cambio de que el botón «Comenzar» se vea sin desplazar. Antes quedaba fuera de vista.
- Malvinas 1982 (`malvinas-06`) en 320×640 pierde 32 px: tiene un aviso de guerra de ~140 px que no se oculta.
- Sin dato de mapa en 1440×900 y 1280×720: allí la composición no es apilada. En esos tamaños el cambio visible es la atribución en 2 líneas con enlace a la vista y el botón «Seguir leyendo».

Si se necesita recuperar mapa sin tocar la atribución, ver «Pendiente» más abajo.

## 4. Pruebas ejecutadas

- `npx tsc --noEmit`: sin errores.
- Suite completa `npx vitest run` (antes de los últimos retoques de foco y de enlaces del hilo): **24 archivos, 669 pruebas, todas verdes**.
- Tras esos retoques se repitieron las pruebas afectadas: `fase7ds1`, `fase6j`, `fase6m`, `fase6qd`, `app`, `fase7fb` (biblioteca), `fase6h`, `cronologia`: **8 archivos, 206 pruebas, todas verdes**, incluidas las de axe de las suites existentes.
- Comprobaciones en navegador (Chrome headless, 320×640, 390×844 y 1440×900): enlace de atribución dentro del viewport y activable con teclado; botones de navegación dentro del ancho; wordmark dentro de la barra; «Leer el resumen» y «Seguir leyendo»; biblioteca bibliográfica abre, no desborda, vuelve al mismo hash y no genera errores de consola; sin scroll horizontal de página.
- axe-core en vivo (320 portada, 320 `s10`, 320 censo 1914, 1440 `s10`, 390 `s06`): **sin violaciones**.
- **No se ejecutaron** los scripts `e2e:*` del repositorio. Varios escriben capturas dentro de `frontend/docs/` y miden posiciones con los valores anteriores. Conviene correr `e2e:fase7b1`, `e2e:fase7b2`, `e2e:fase6qd` y `e2e:integracion` antes de integrar, porque algunas aserciones podrían depender de la altura del HUD o de la franja inferior.

## 5. Capturas de comparación

Carpeta `research/fase-7d-s1/capturas/` (antes a la izquierda, después a la derecha):

- `320-s10`, `320-s01`, `320-cover`, `320-c1914`, `320-malv06`, `320-s14champ`
- `390-s10`, `390-cover`
- `768-s06`
- `1440-s10`, `1280-s01` (reducidas a la mitad)

## 6. Problemas pendientes y regresiones conocidas

1. **Costo de la atribución completa en teléfonos.** Ver tabla. Opciones para una fase posterior, a decidir por el autor: texto de atribución compactado con enlace visible y detalle en el cajón, o mover la leyenda dentro del cajón. No se hizo aquí para no ocultar créditos.
2. **Malvinas 1982 a 320×640**: 88 px de mapa por el aviso de guerra. No se ocultó.
3. **Portada a 320×640**: el mapa queda detrás del texto (52 px). La entrada al recorrido es visible; es una elección de prioridad.
4. **Rótulo del anillo de foco** («Pilar / Referencia actual», «Puerto Argentino / Stanley») se superpone con el kicker del HUD cuando el mapa libre es chico. Ya ocurría antes; no se corrigió porque exige cambiar el cálculo de encuadre.
5. **Campeones** sigue siendo una barra de estrellas encima del mapa. Solo se compactó. El control compacto con etiqueta que se expande queda para otra fase, como se pidió.
6. **Fichas de evidencia a 320 px**: sin la etiqueta visual «Evidencia». Sigue disponible para lectores de pantalla.
7. **Área táctil del enlace de atribución** de ~30 px de alto (mínimo AA de 24 px; no llega a los 44 px recomendados) para no invadir las marcas de la línea de tiempo que quedan encima.
8. **Pantallas apaisadas de teléfono** (por ejemplo 667×375): no se midieron. Les aplica la regla de alto ≤ 700 px.
9. **Otras alturas apiladas** (por ejemplo 360×740, 412×915) no se midieron: solo los tamaños pedidos.

## 7. Cómo inspeccionar localmente

```bash
cd /home/bucci/Proyectos/un-territorio-en-el-tiempo/frontend
npm run dev                       # http://localhost:5173
# o con la compilación de revisión:
npm run build && npm run serve:dist   # http://localhost:4173
```

Pruebas sugeridas:
- `#h=s10`, `#h=s01`, `#h=s06`, `#p=corte-1914` y `#h=malvinas-06` a 320×640, 390×844 y 768×1024 (DevTools → modo dispositivo).
- En 320×640: «Leer el resumen», el enlace «atribución completa y cambios» (Tab + Enter) y «Fuentes» (biblioteca) → «Volver al mapa».
- En 1440×900, `#h=s10`: «Seguir leyendo» bajo el texto.
- Activar «Campeones» a 320×640 (barra más baja).

Pruebas automáticas: `npx tsc --noEmit && npx vitest run tests/fase7ds1.test.tsx`.

## 8. Resumen

- Wordmark y botón «Contexto» ya no se cortan a 320 px.
- El enlace de atribución completa está siempre a la vista y es activable; el texto de atribución ya no se recorta.
- El HUD avisa cuando hay más texto («Seguir leyendo») y, en pantallas bajas, arranca compacto con «Leer el resumen».
- En 320×640 las escenas normales ganan 35–40 px de mapa; en 390×844 y 768×1024 el mapa cede 20–60 px por la atribución completa.
- Sin tocar datos, geometrías ni contenido editorial.
