# E19-I · Tanda 2 (F1/F3 + resto de F4) · informe del integrador técnico

Fecha: 2026-10-30. Base: `601705a` (`e18-estable-20261029`) + tanda 1 (ver `AGENTE-I-TANDA1.md`). Sin commits, push, despliegue, ramas ni worktrees. `content/aprobaciones.json` intacto. Las 6 retenciones siguen retenidas. Los 303 IDs editoriales no cambian. Propuestas, `E19-P-DIAGNOSTICO-PLAN.md`, `E19-VR-MANUAL-VISUAL.md` y `propuestas/FORMATO.md` sin editar. Servidores 5230/5199 sin tocar (instancia propia 4341, cerrada al terminar).

Decisiones sí/no, una por una: **`research/e19/DECISIONES-INTEGRACION.md`**. Formatos nuevos: `CONTRATO-E19.md §9 bis`.

## 1. Integración de H1–H6 (F1/F3)

Dos scripts reproducibles (`--check` en verde) copian lo adoptado con su cita; el generador vuelve a verificar cada cita contra el JSON de la propuesta:

| Script | Destino | Contenido |
|---|---|---|
| `research/e19/evidencia/integrar-aplicabilidad.mjs` | `content/jurisdicciones.base.json › aplicabilidadEspacial` | `declaradas` (122 grupos; tramos H5 1869/1895 y H6 1947/1960/1991, `referencia_condicionada`), `reutilizaciones` (Chaco 1872-10-19…1884-10-15 = 1869-chaco ≙ 1895-chaco, certeza baja), 21 tramos excluidos con motivo (`evidencia/aplicabilidad-exclusiones.json`). |
| `research/e19/evidencia/integrar-territorios.mjs` | `content/territorios-historicos.base.json › e19` | 18 puntos (17 Georef `referencia_contemporanea` + colonia galesa como región), continuidad documentada de 11 ciudades (constatación 2026-10-29), ajustes (Buenos Aires 1536 fin c. 1541; Barco I–III ↔ Santiago identidad debatida), 9 asentamientos nuevos (San Luis, Catamarca, Esteco sin punto, Orán, La Plata, Resistencia, Formosa, Santa Rosa, colonia galesa), organizaciones con `fasesSede` (documentada/posible/proyectada), 21 acontecimientos visuales BT/IN/AC por dato (20 de H4 + Goose Green E19-VR), 5 esquemas de expedición por dato. |

Catálogo (`content/estados.base.json`, a mano y validado): Ley 576 con día (1872-10-11…18); Ley 1532 sanción 1884-10-01 / promulgación 1884-10-16, CF-LEY-1532 resuelto, localizador **sin rutas `research/`** (aviso de publicación a).

Motor (`scripts/lib/{jurisdicciones,estados}.mjs`, `src/temporal/estados/{types,catalogo,resolver}.ts`): tramos declarados sustituyen la regla calculada por grupo (política publicada `cotas-por-cambios-v1+declarada`, fundamento publicado solo como referencia estructurada); reutilización homóloga del mismo portador (sin mosaico). Dominio (`src/domain/territorios.ts`): sedes por fases con vigencia de la organización, cesión por entidad, «sede desconocida» solo mientras la organización es cierta, nada después de 1994-12-31; fechas registradas con su precisión.

Casos pedidos: Santa Fe una identidad, dos sitios (1651–1660 en transición); Ibatín → La Toma 1685 transición anual; Barco → Santiago identidad con ubicaciones sucesivas; escisiones/intendencias → provincias sin extinguir el origen (Salta: transformación); Virreinato desde 1776-08-01, fin desconocido; Tucumán con sedes posibles por fases y sin sede donde se desconoce; Confederación con fases; Jujuy 1834-11-18; H5 (Chaco forma 1895 baja desde 1872-10-19, Patagonia sin forma 1878-10-11…1884-10-15, Capital sin forma hasta 1895-05-10, Salta 1895-05-10, Ley 1532); H6 (1914 **no** habilitado: decisión del autor; zona militar; provincializaciones; TdF; post-1994 `fuera_del_alcance_del_catalogo`). Indígenas: solo referencias, sin áreas. OHM 1884: no integrada (DECISIONES §3.8).

## 2. F4 restante

- Aro de foco: r=16, sin relleno, trazo fino (`StoryMap.tsx`, `mapa-historico.css`): ya no lee como área.
- Móvil 360×640 y 390×844: HUD acotado (42dvh/36dvh), tipografía de cifra menor, sin desborde horizontal en las 84 capturas.
- Densidad de rótulos: presupuesto 12 escritorio / 6 compacto, orden P0 → P1 → P2 (`historicalLayout.ts`); ninguna entidad se borra (los puntos quedan sin rótulo).
- Leyenda contextual: solo clases activas (+ fila «Sede posible», aro punteado).
- Esquemas de dirección (Solís y E19-VR) por dato: `EsquemaDireccion.tsx` lee `territorios.expediciones`; se retiró `clasificacionVisual.ts`.
- Red de Santiago: vínculos solo entre nodos vigentes; La Rioja (Georef) entra desde 1591.
- Encuadre: `scenes.ts › withSettlementFrames` excluye asientos ya terminados antes del año de la escena (traslados de origen y fundaciones abandonadas), conservando el encuadre de conjunto con ≥ 2 ciudades vigentes.

## 3. Matriz anual y diferencias con la tanda 1

`evidencia/matriz-anual.json` (511/511, `--check` ✓): 133 años con atribución, 378 fuera del catálogo, 71 con transiciones internas, 480 con ciudades, 31 sin representación (1516–1526, 1530–1549: igual que en la tanda 1; motivo: ninguna fundación vigente con punto). Copia previa: `matriz-anual-tanda1.json`; diferencias año por año: `diff-matriz-tanda2.json` (`diff-matriz.mjs`).

| Período | Ciudades nuevas / transf. | Sedes nuevas / term. / transf. | Formas nuevas / term. | Por qué |
|---|---|---|---|---|
| 1516–1600 | 17 / 216 | 38 / 0 / 0 | – | Continuidad documentada, La Rioja/San Luis, sedes posibles del Tucumán. |
| 1601–1775 | 443 / 1616 | 176 / 0 / 159 | – | Catamarca, Esteco, fases RP1617 y Tucumán. |
| 1776–1809 | 118 / 340 | 34 / 0 / 93 | – | Virreinato desde 1776-08-01, planes proyectados, intendencias 1783-08-05, Orán. |
| 1810–1861 | 208 / 520 | 182 / 0 / 467 | – | San Luis/La Rioja/Catamarca con punto, Entre Ríos y Confederación por fases. |
| 1862–1913 | 382 / 520 | 34 / 138 / 10 | 234 / 32 | Tramos H5: más formas (las sedes de entidades dibujadas se ceden: «terminadas» = cesión, no fin). Formas que se van: Chubut 1863–1877 (la forma de 191 km² es la colonia, H5 `no_aplicable`), TdF 1881, cinco provincias en 1884 y Salta 1885–1895 (cambio de portador en la promulgación; Salta 1895 desde 1895-05-10). |
| 1914–2026 | 1017 / 1130 | 55 / 3 / 63 | 42 / 5 | Tramos H6 1947/1960/1991; Antártida 1944–1947 y Misiones 1955 por ventanas declaradas; sin sedes después de 1994. |

Totales: ciudades +2185 / ~4342; sedes +519 −141 ~792; formas +276 −37 ~36; 505 años con cambios. Ninguna ciudad «terminada».

## 4. Pruebas

- Nuevas: `tests/e19-historia-{1516-1600,1601-1775,1776-1809,1810-1861,1862-1913,1914-2026}.test.ts` + `e19-historia-comun.ts`: las 187 expectativas fechadas (38/24/24/32/32/37) están indexadas una a una; 172 se verifican contra el motor integrado, 15 `skip` con motivo (fichas sin geometría, paquete público, control 1982).
- Actualizadas con invariante (cambios legítimos de datos): `estados`, `estados-resolver`, `e18-mapa-territorios`, `e19-motor`, `e19-territorios`, `e4-atlas`, `publico-e7p3` (s14 = 1869 con invariante; aviso de publicación b), `e19-visor`, `e18-mapa-ui`, `fase6m`.
- Suite completa (77 archivos, en lotes de 12): todo verde salvo 8 casos ajenos o esperados:
  - `estados-tiempos › narrativa protegida`: **cambia el hash de `src/story/scenes.ts`** (nuevo `e9a478bd1c5d80cf55d22a3f6731c90ff4c5ead827837a2e27852e29551f7f26`; antes `04bee5fff6d2…`). Intencional (`withSettlementFrames`); el principal actualiza la huella. `story.json`, `eventos.json`, `camara.json` sin cambios.
  - 7 casos de inventario 298 → 299 / 6 → 7 componentes (`fase7b1` ×1, `fase7b2`, `fase7fb`, `fase7pb` ×2, `jurisdicciones › compuerta`, `publicacion › inventario`): los produce la unidad nueva `component:territorios-historicos` del especialista de publicación, no esta tanda.
- `npm run typecheck` limpio. `estados:check` ✓ (aviso previo: E-tierra-del-fuego-3b sin tramo cierto), `estados:tiempos:check` ✓, `jurisdicciones:check` ✓, `territorios:check` ✓ (25 asentamientos, 39 organizaciones, 18 vínculos), `sync:check` ✓ (`ATLAS_DATA_DIR=../data/derived/fase5b/baseline-3b`), scripts de integración y matriz `--check` ✓.

## 5. Capturas

`research/e19/evidencia/capturas-tanda2/`: `capturar.mjs` y `e19-informe.json`; 84 PNG = 28 puntos (1516, 1527, 1550–1553, 1573, 1617, 1776, 1783, 1810, 1820, 1834, 1853, 1859, 1862, 1869, 1878, 1880, 1884, 1895, 1914, 1951, 1990, 2001, 2026, batalla de Tucumán 1812, Malvinas 1982) × escritorio 1366×850, 390×844, 360×640. Sin errores de página ni desborde horizontal; aro de foco r=16; sedes posibles punteadas (p. ej. 1884: 10). Comparación E18: `capturar.mjs e18` sobre la copia de `HEAD` servida en 4342 (no 5230, que sirve este árbol).

## 6. Hashes de unidades

Sobre las 303 unidades de E18 solo cambia `component:estados` (`701f46ba9c67…` → `34b98fc79386…`). La unidad 304, `component:territorios-historicos` (del especialista de publicación), cambia de hash con **cada** regeneración de `historicos.json`, incluida esta tanda.

## 7. Para el especialista de publicación

a) Hecho: el localizador de la Ley 1532 ya no cita «copia local research/…»; grep sin rutas `research/` en `public/data/estados/{estados,tiempos}.json` ni en `public/data/territorios/historicos.json` (el fundamento publicado de la aplicabilidad es solo `{propuesta, agente, grupo, tramo}`).
b) Hecho: los dos casos s14 de `publico-e7p3.test.tsx` esperan ahora 1869 con invariante (sin portador 1895 antes de la promulgación). `tests/publicacion.test.tsx:141` lo ajustan ustedes, igual que los 7 casos de inventario de §4.
c) Campos nuevos que la proyección pública debe considerar en `historicos.json`: `organizaciones[].fasesSede[]` (con `estado`), `asentamientos[].identidad`, `acontecimientosVisuales[]`, `expediciones[]` y la procedencia `georef:*` de los puntos (licencia CC BY 4.0, Georef/INDEC: requiere atribución).

## 8. Pendientes

- Autor: habilitar o no el portador 1914 (evidencia nueva de H6); muestra OHM 1884; Capital con forma 1888–1895 (necesita la fecha de la cesión de 1880 en el catálogo).
- Datos: Salta «posible desde 1580» (inicio alternativo), Sancti Spíritu arqueológico, Fuerte del Carmen, Ley 576 contra el Registro Nacional, día de Orán y de San Luis, sedes candidatas que hoy son «posibles».
- Principal: actualizar la huella de `scenes.ts`.
