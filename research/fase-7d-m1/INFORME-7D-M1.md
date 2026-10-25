# INFORME 7D-M1 — Unificación visual del mapa azul y los censos

**Rama:** `integracion-7-i2` · **HEAD de partida:** `34deef2` (árbol limpio).
**Alcance:** solo presentación (color, transparencia, trazo y rótulos). No se tocaron los 19 archivos censales, geometrías, datos estadísticos, cronología, capas indígenas, bibliografía, licencias, `content/aprobaciones.json`, validadores ni la documentación 7P-E/7P-F. No se activó ningún límite provincial por defecto. La publicación sigue bloqueada.

## 1. Estilos anteriores y nuevos

Hasta ahora el corte censal tapaba el mapa azul con una silueta beige casi opaca. Ahora las unidades censales son una capa translúcida del mismo azul que la base física, y debajo se sigue viendo el territorio azul.

| Elemento | Antes | Ahora |
|---|---|---|
| Relleno de unidades (indicador «Divisiones del corte» y «Marco geográfico», continental) | beige `#dbc8a4`, opacidad 0,88 | azul acero `#8fb8cf` (el azul de los ríos del mapa base), opacidad 0,30 |
| Unidades con polígono aproximado según el autor | opacidad 0,62 | opacidad 0,16 (siguen siendo más tenues que el resto) |
| Unidades al pasar el puntero | relleno fijo | opacidad 0,50 y trazo dorado 1,4 (igual que antes) |
| Trazo de las unidades | gris oscuro `rgb(74 84 88 / .5)`, 0,3 px | azul pálido `rgb(190 215 228 / .46)`, 0,3 px |
| Límites actuales (solo si se activan) | dorado continuo 1,9 px, opacidad 0,95 | dorado discontinuo (7 3) 1,9 px, opacidad 0,78 |
| Contorno de referencia del país | crema, 1,6 px | **sin cambios** |
| Rótulos provinciales | 500, crema al 62 %, halo 3 px | 600, crema al 86 %, halo 3,6 px y **sin colisiones** (ver §6) |
| Muestras de la leyenda censal | color pleno | misma tonalidad con opacidad 0,55, para parecerse al mapa |
| Indicadores «Provincia actual», «Advertencias», insular/antártico | colores propios | **colores sin cambios**; ahora translúcidos |

Jerarquía resultante:
1. Contorno exterior (crema continuo, 1,6 px).
2. Límites provinciales actuales (dorado discontinuo, 1,9 px; solo con «Mostrar límites actuales»).
3. Unidades censales (azul pálido, 0,3 px, relleno tenue).
4. Rótulos y marcadores.

## 2. Componentes modificados

| Archivo | Cambio |
|---|---|
| `frontend/src/map/censusStyle.ts` | Constante `CENSUS_BLUE`; «Divisiones del corte» y «Continental o próximo» pasan de beige a azul. Etiquetas y clases iguales. |
| `frontend/src/map/CensusLayer.tsx` | Color del trazo de las unidades (una cadena). Sin cambios en datos, identificadores, `<title>` ni eventos. |
| `frontend/src/styles/story.css` | Opacidades, trazo de límites actuales, rótulos provinciales y muestras de la leyenda. |
| `frontend/src/story/StoryMap.tsx` | `visibleProvLabels()`: descarta rótulos provinciales que pisarían a otro ya colocado. Conserva la regla previa (umbral de tamaño, bordes del encuadre) y usa el tamaño de la provincia como prioridad. |
| `frontend/tests/fase7dm1.test.tsx` | 8 pruebas nuevas. |

`stage.css` (reglas del mapa antiguo, aún cubiertas por `fase6h`) no se modificó.

## 3. Escenas verificadas

Comparación antes/después en 1440×900 y 390×844. Capturas en `research/fase-7d-m1/capturas/` (JPEG de ~784 KB en total, antes a la izquierda y después a la derecha; los PNG de trabajo están fuera del repositorio).

| Escena | Hash | Resultado |
|---|---|---|
| Colonial (`s05`) | `#h=s05` | Idéntica píxel a píxel en ambos tamaños. No usa capa censal. |
| Siglo XIX sin censo (`s10`, 1820–1825) | `#h=s10` | Idéntica salvo el anillo animado (<600 px). |
| Censo 1869 | `#p=corte-1869` | Cambia: capa azul translúcida. |
| Censo 1914 | `#p=corte-1914` | Ídem; también con límites actuales activados. |
| Censo 2010 | `#p=corte-2010` | Ídem. |
| Malvinas 1982 | `#h=malvinas-06` | Idéntica en móvil; en escritorio solo difiere el anillo animado (249 px). |

Se miraron además los indicadores «Provincia actual», «Advertencias» y «Marco geográfico» en el corte 1914 (escritorio y móvil): siguen distinguibles sobre el azul.

## 4. Comparaciones antes/después

Qué muestran:
- **Continuidad:** el paso de `s10` a un corte censal ya no cambia de «mapa». El fondo, los meridianos, los mares y el mar territorial son los mismos, y el país conserva su silueta.
- **Información censal:** las 454 unidades de 1914 (291 en 1869, 527 en 2010) siguen visibles como mosaico fino, con su contorno y el relieve de la base debajo.
- **Rótulos:** con «Mostrar límites actuales» encendido, en 1914 desaparece la colisión «LA PAMPA / BUENOS AIRES» y mejora el contraste del resto.
- **Navegación:** el riel, los botones y el cajón no cambiaron de posición.
- **Sin nuevas superposiciones:** ninguna capa nueva; no hay desborde horizontal en 390 px.

Archivos: `1440-c1869`, `1440-c1914`, `1440-c2010`, `1440-prov-p-corte-1914`, `1440-xix`, `1440-malv`, `390-c1914`, `390-c2010`, `390-prov-p-corte-1914` (sufijo `-antes-despues.jpg`).

## 5. Malvinas

No se cambió nada en las escenas ni en las capas de Malvinas. Ya usan el mismo azul base; el resalte dorado de la isla es el color de **foco** de todo el atlas (no una representación de soberanía) y se dejó tal cual. En el corte censal, el polígono insular recibe el mismo tratamiento azul que el resto y conserva su trazo discontinuo de «otro marco geográfico». No se tocaron textos, avisos de guerra, reservas ni geometrías.

## 6. Etiquetas

- Antes: se mostraban todos los rótulos con tamaño suficiente, aunque se pisaran (en 1914: «LA PAMPA» sobre «BUENOS AIRES»; 12 rótulos).
- Ahora: se ordenan por tamaño en pantalla; una provincia solo muestra su rótulo si no se superpone con uno de una provincia mayor (11 rótulos en 1914). Ancho estimado por carácter, sin medir el DOM, para no introducir un sistema de etiquetado complejo.
- Compromiso: una provincia pequeña cercana a otra mayor pierde el rótulo hasta que se amplía el mapa. Con zoom, el umbral deja volver a verla. Los nombres siguen en el cajón y en el `<title>` de cada unidad.

## 7. Límites actuales y unidades censales

Siguen siendo cosas distintas, ahora también a simple vista:

| | Límites provinciales actuales | Unidades censales |
|---|---|---|
| Trazo | dorado, discontinuo, 1,9 px | azul pálido, continuo, 0,3 px, con relleno tenue |
| Cuándo | solo con «Mostrar límites actuales» (apagado por defecto) | siempre en un corte |
| Leyenda | «Divisiones actuales» / «no son las de la época» | «División estadística reconstruida · no es control ni jurisdicción» |

Nada de esto cambió: la leyenda, el `<title>` («Unidad estadística, no frontera política»), los avisos de reconstrucción y las reservas documentales del cajón. Los límites actuales **no** se encienden por defecto en ningún período. Ni las unidades censales ni los límites actuales se usan como fronteras políticas históricas.

## 8. Pruebas

- `npx tsc --noEmit`: sin errores.
- `npx vitest run` (suite completa): **27 archivos, 691 pruebas, todas verdes** (8 nuevas en `fase7dm1`; 683 previas intactas, ninguna aserción modificada).
- E2E sobre compilación servida (`vite build` + `serve-dist`), sin tocar aserciones:

| Script | Resultado |
|---|---|
| `e2e:fase6qd` (visual 6Q-D, incluye jerarquía de líneas del censo) | **141/141** |
| `e2e:fase7a` (base física, también sin base) | **46/46** |
| `e2e:fase7b2` (lugares y chips) | **65/65** |
| `e2e:cronologia` (línea de tiempo) | **41/41** |
| `e2e:fase7fb` (biblioteca) | **60/60** |
| `e2e:fase6m` | 4 fallos **heredados** (ver abajo) |

- **Fallos heredados de `fase6m`:** el script supone un recorrido de 30 escenas y que el capítulo 6 arranca con límites actuales encendidos. El relato actual tiene más escenas (`qc-*`) y el comportamiento cambió en fases anteriores. Se corrió también contra el árbol sin mis cambios: **los mismos 4 fallos, con el mismo texto**. No se tocó el script.
- Comprobación en navegador (1440 y 390): sin scroll horizontal; el botón «© Créditos» sigue abriendo el cajón y la URL no cambia; biblioteca cubierta por `fase7fb`.
- `e2e-fase7fb` escribe `frontend/docs/medicion-fase7fb.json` (versionado). Se restauró con `git checkout` antes del commit. No se ejecutó `e2e:integracion` (requiere un servidor del commit `90e1764` y escribe en `docs/`).

## 9. Riesgos de regresión

1. **Contraste de los límites actuales sobre el relleno azul:** el trazo dorado pasó del 95 % al 78 % de opacidad. Se ve bien en las capturas; conviene mirarlo en una pantalla de baja calidad.
2. **Rótulos provinciales omitidos:** pueden faltar nombres de provincias chicas a zoom bajo (p. ej. La Pampa en 1914 con los límites activos). Se compensa con el zoom.
3. **Translucidez y lectura de indicadores:** «Provincia actual» usa matices tenues de 28 % de saturación; ahora con 30 % de opacidad quedan más sutiles. Siguen distinguibles, pero la leyenda sigue siendo la referencia.
4. **Anchura de los trazos:** el contorno (1,6) sigue siendo más fino que los límites actuales (1,9) porque `fase6qd` fija esos valores en CSS y no se quiso cambiar la aserción. El contorno se distingue por ser continuo, crema y por su opacidad. Ver pendientes.
5. **Capturas:** los PNG de trabajo no están en Git; solo 9 JPEG comprimidos.

## 10. Pendientes visuales

- Jerarquía de ancho: considerar contorno 2,0 px y límites actuales 1,5 px (hoy 1,6 y 1,9). Exige actualizar las aserciones de `fase6qd` por decisión de diseño, no por regresión.
- Un modo de color de las unidades por provincia (el indicador «Provincia actual») podría limitarse a una paleta azul-verdosa para no sacar al mapa de su gama; hoy conserva matices variados.
- Etiquetas: una colocación más fina (por prioridad editorial, no solo tamaño) y rótulos propios para unidades censales no entran aquí.
- Malvinas: el resalte dorado y el anillo de foco podrían unificarse con un único tratamiento de «foco»; no se tocó por tratarse de una capa sensible.
- Propuesta (no implementada): fusionar el relleno azul de unidades con el relleno de la base física para que las unidades queden «dentro» del territorio y no «encima». Requeriría modificar la composición del SVG.

## 11. Instrucciones para revisión humana

```bash
cd /home/bucci/Proyectos/un-territorio-en-el-tiempo/frontend
npm run dev         # http://localhost:5173
```

1. Recorrer `#h=s05` → `#h=s10` → `#p=corte-1869` → `#p=corte-1914` → `#p=corte-2010`: el fondo debe mantenerse azul y las unidades verse como una capa tenue.
2. En `#p=corte-1914` encender «Mostrar límites actuales»: líneas doradas discontinuas por encima del mosaico, rótulos sin pisarse.
3. Cambiar «Colorear por» a «Provincia actual», «Marco geográfico» y «Advertencias de la unidad» y comparar con la leyenda.
4. `#h=malvinas-06`: sin diferencias respecto de antes.
5. Repetir en 390×844 (DevTools → modo dispositivo): sin scroll horizontal; el botón «© Créditos» abre el cajón.

Pruebas automáticas: `npx tsc --noEmit && npx vitest run tests/fase7dm1.test.tsx`.
