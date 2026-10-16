# Corrección visual de la cronología inferior (fase 7B)

16 de octubre de 2026. Cambio **solo de presentación** sobre la rama `fase-7b-cronologia` (derivada de `fase-7b-barco`). No se tocó la lógica histórica, el orden de las entradas ni los datos; no hubo push ni merge.

## Qué estaba mal

La regla agrupaba por «tandas» de un mismo capítulo en el orden cronológico unificado, y como los capítulos se solapan en el tiempo salía **I, II, VII, II, III, VII, III, IV, VII, IV, V, IV, V, ◷, V, ◷, VI, VII, ◷…** (24 segmentos). Cada segmento angosto cortaba su nombre («MALVIN…», «REVOLU…»); los pasos de Malvinas ocultaban su año salvo el activo; y en móvil los nombres de los capítulos inactivos desaparecían.

## Qué cambió

- **Una sola línea con seis capítulos, cada uno una vez y en orden:** I Antes · II Fundar · III Revolución · IV Pactos · V Estado · VI Estatutos.
- **Los censos, el hilo de Malvinas y los hitos de un capítulo anterior que caen dentro del tramo de otro** son **tramos rotulados dentro de la misma línea** («◷ CENSOS», «MALVINAS», «IV PACTOS»), con subrayado propio (sólido, discontinuo) y su color; los cortes censales llevan marca circular y los pasos de Malvinas, rombo discontinuo. No se repiten numerales ni se crean segmentos nuevos. Si un tramo cae a más de un siglo del último hito principal (p. ej. una compilación pública con una escena y los diez censos) forma su propio segmento «◷ Censos».
- **Año siempre visible** en los 64 hitos (cuatro dígitos o «Antes»), también en los pasos de Malvinas, en escritorio y móvil. Los años no se solapan.
- **Nombres completos, sin puntos suspensivos:** cada segmento y cada tramo reserva el ancho de su rótulo; en móvil ya no se ocultan los nombres de los capítulos inactivos. No hizo falta abreviar: la regla se desplaza horizontalmente dentro de su contenedor y **el nombre del capítulo en curso acompaña al desplazamiento** (queda fijo a la izquierda mientras su tramo está a la vista).
- **Nombre completo al pasar, enfocar o tocar:** una etiqueta sobre la regla muestra «AAAA · título (posición)» o «Capítulo n de 7: título»; es decorativa (`aria-hidden`), porque cada botón conserva su nombre accesible. Al tocar, el hito se activa y su nombre queda en la regla y en la escena.
- Se redujo el alto del encabezado de capítulo para compensar la fila de rótulos de tramo; la regla mide 121 px en móvil.
- El estilo, los colores por capítulo, el relleno de progreso y la navegación con flechas no cambiaron.

Archivos: `src/story/Rail.tsx`, `src/styles/story.css`, `tests/cronologia.test.tsx` (nuevo), `tests/fase6h.test.tsx` (contrato actualizado a propósito: de 8 segmentos a los seis capítulos), `scripts/e2e-cronologia.mjs` (nuevo), `package.json`, `README.md`.

## Verificación

| Prueba | Resultado |
|---|---|
| Unitarias (`npm run verify`) | **551/551** (538 + 13 nuevas), inspector OK |
| E2E nuevo `e2e:cronologia` (1440, 1100, 768, 390, 320) | **40/40**: capítulos I–VI únicos y en orden, ningún nombre cortado, 64 años legibles y sin solapes, línea continua (0 huecos), nombre completo al pasar/enfocar/tocar, flechas, axe, sin errores |
| E2E previos (`e2e`, 6Q-C, 6Q-D, Campeones, 6P, 7A, 7B-1) | 52 · 51 · 140 · 34 · 30 · 45 · 58, todos OK |
| `content/aprobaciones.json` / `publish:check` | sin cambios (`d2d5317f…`) / bloqueado, como siempre |

Capturas locales (ignoradas por Git): `docs/capturas-cronologia/` — escritorio 1440, 1100 y 768, censos, nombre completo al pasar el cursor, móvil 390 y 320 (VI, censo 1914, Malvinas).

## Revisión local

```sh
cd /home/bucci/Proyectos/un-territorio-en-el-tiempo/frontend
git branch --show-current          # fase-7b-cronologia
npm run dev -- --host 127.0.0.1    # abrir #h=s12, #p=corte-1895, #h=malvinas-03, #h=s16
BASE_URL=http://localhost:4173/ SHOTS_DIR=docs/capturas-cronologia npm run e2e:cronologia
```

## A decidir

1. **Censos dentro de un capítulo.** Un tramo de censos se rotula «Censos» dentro del capítulo en curso (p. ej. los de 1895–1947 quedan bajo «V Estado» aunque ese capítulo cierre en 1881). Es lo que mantiene una sola línea; la alternativa es un segmento propio «◷ Censos» (más cortes visuales, menos continuidad).
2. **«Antes»** (escena inicial) no tiene año: se muestra «Antes». Se puede cambiar a «< 1516».
