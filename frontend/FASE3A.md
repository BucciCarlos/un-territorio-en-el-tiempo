# Fase 3A — Arquitectura e interfaz inicial del atlas

14/10/2026. Alcance: solo `frontend/`. No se modificaron los directorios de otros agentes ni el proyecto energético. No hay commits, push ni despliegue.

## Resumen

La aplicación funciona de punta a punta **sin ningún dato histórico**: carga, verifica su paquete de datos, navega entre 10 períodos provisorios, muestra capas y fuentes, y declara en pantalla «Cartografía pendiente de validación». La arquitectura admite incorporar cartografía y acontecimientos validados sin tocar el código (solo datos), y el validador impide publicar registros sin procedencia.

**No es un atlas históricamente completo** y la interfaz lo dice en tres lugares (cabecera, panel del período, manifiesto).

## Qué se entregó

| Entregable | Dónde |
|---|---|
| Aplicación (React + TS + Vite + D3 + SVG) | `src/` |
| Contratos `HistoricalPeriod`, `HistoricalEvent`, `HistoricalLayer`, `HistoricalRegion`, `SourceReference`, `EvidenceLevel` (+ `Uncertainty`, `LicenseInfo`, `Provenance`) | `src/domain/types.ts` |
| Contrato de visualización por categoría y por incertidumbre | `src/domain/visualContract.ts` |
| Verificación de integridad | `src/domain/validate.ts` |
| Datos estáticos con estados explícitos de ausencia | `public/data/` |
| Navegación temporal (teclado + táctil) | `src/components/Timeline.tsx` |
| Mapa D3/SVG con zoom, retícula, capas y marcadores | `src/map/` |
| Panel: período, capas, hechos, fuentes, leyenda | `src/components/Panel.tsx` y afines |
| Estados de ausencia y error | `StatusScreens.tsx`, `map__empty`, `EventList`, errores por capa |
| Tests | `tests/` — **65 tests, 5 archivos** |
| README, este informe, capturas | `README.md`, `FASE3A.md`, `docs/capturas/` |

## Decisiones de diseño

1. **Una capa por categoría histórica.** Jurisdicción, control, presencia cultural, reclamo y acontecimiento son capas distintas, con codificación visual propia (trama + trazo + símbolo, no solo color). No existe un campo «territorio» que las fusione.
2. **Ranuras vacías, no datos de relleno.** `layers.json` define las seis capas (cinco históricas + referencia contemporánea) con `geometry: null`. `events.json`, `regions.json` y `geo/` están vacíos. Cada capa declara qué representa y qué **no** representa (p. ej. la jurisdicción no es control).
3. **Fuentes «incorporadas» vs. «candidatas».** CEUR-CONICET (CC BY 2.5 AR) figura como candidata de la capa de jurisdicción y el IGN Capas SIG como candidata de la referencia contemporánea, tal como las reportó la investigación. No respaldan datos hasta que se incorporen. Un test impide que una fuente sea ambas cosas.
4. **Los textos describen la disponibilidad de datos, no la historia.** El `coverageNote` de cada período se apoya en `research/periodos-candidatos.md` y `research/historia/recomendacion-fase2b.md`. Los resúmenes históricos son `null` («pendiente de redacción y validación»). Los informes internos figuran como fuente con evidencia `unverified` y se rotulan «no son fuentes históricas».
5. **Evidencia con la escala A–D de la investigación.** Solo A (documento primario) y B (académica) permiten marcar un registro como «validado».
6. **Línea de tiempo con espaciado uniforme** y aviso explícito de que no representa duración; bordes discontinuos para fechas aproximadas.
7. **Ubicación de eventos aparte de su fecha y fuente.** Un evento sin ubicación documentada se lista pero no se dibuja. Se distingue fecha del acto y fecha de efecto, como pide la cronología verificada.
8. **Sin contorno actual por defecto.** El mapa muestra una retícula calculada. La capa de referencia contemporánea existe, está apagada y rotulada «no es una frontera histórica», pero **no tiene archivo** (ver pendientes).

## Verificación realizada

| Comprobación | Resultado |
|---|---|
| `tsc --noEmit` (strict, `noUncheckedIndexedAccess`) | Sin errores |
| `vitest run` | **65/65 pasan**, sin advertencias |
| `vite build` | OK. JS 255 kB (85 kB gzip), CSS 13 kB |
| `npm audit --omit=dev` | 0 vulnerabilidades en dependencias de producción |
| Navegador real (Chrome headless + puppeteer-core): escritorio 1440×900, tablet 820×1180, móvil táctil 390×844 y 360×640, modo oscuro, movimiento reducido | Sin errores de consola, sin scroll horizontal, objetivos táctiles ≥ 44 px, la parada seleccionada se centra en la pista móvil, la hoja inferior deja ≥ 270 px de mapa |
| Interacción real: flechas/Fin en la línea de tiempo, hash `#p=`, zoom con botón, desplazamiento con flechas, arrastre con ratón, `0` restablece, toque en «siguiente», abrir/cerrar la hoja | Correcto |
| Recorrido por Tab (14 pasos) | Foco visible (3 px) en cada elemento; la línea de tiempo es una sola parada de tabulación |
| Contraste calculado (WCAG) | Texto ≥ 4,5:1; marcas gráficas esenciales ≥ 3:1 en claro y oscuro. La retícula (decorativa) queda en 2,1:1 |

### Tests destacados
- **Integridad del contrato** (`contract.test.ts`): rechaza registros sin período/fuente/licencia/incertidumbre, «validado» sin evidencia A/B o sin licencia verificada, coordenadas fuera de rango, eventos sin año, fuentes restringidas, atlas «completo» con capas sin validar, mezcla de categorías en una región, referencias rotas e ids duplicados.
- **Ausencia de datos ficticios** (`data-integrity.test.ts`): el paquete publicable tiene 0 eventos, 0 regiones, 0 geometrías, 0 capas validadas, ningún archivo GeoJSON/CSV, ninguna coordenada, ningún dato sintético; ninguna referencia a ANIDA ni CC BY-NC-ND en los archivos de datos; resúmenes vacíos sin fuente validada; manifiesto «architecture_only». Cualquier GeoJSON que se agregue debe estar declarado y pasar el contrato.
- **Interacción** (`app.test.tsx`): línea de tiempo por teclado, cambio de capas disponibles por período, interruptores de capa, procedencia de capa, estados de error (red, JSON inválido, fuente restringida inyectada), hoja móvil, pestañas ARIA.
- **Camino «con datos»** con fixtures sintéticos aislados en `tests/fixtures/` (rectángulo abstracto en el océano, ids `test-*`, marcados `synthetic`): dibujo con trama de categoría, halo de límites aproximados, rótulos de naturaleza, marcadores solo para eventos ubicados, operación por teclado, GeoJSON inválido rechazado.

## Errores encontrados y corregidos durante la verificación

1. **Orientación de polígonos.** d3-geo exige anillos exteriores en sentido horario; GeoJSON (RFC 7946) usa el contrario. Con un polígono válido, el relleno cubría todo el mapa menos su interior. Lo detectó una revisión visual con datos sintéticos, no los tests. Se agregó `src/map/rewind.ts` (normaliza la orientación al dibujar) y `tests/rewind.test.ts`. **Es relevante para los datos reales:** sin esta corrección, cualquier capa del CONICET se habría dibujado invertida.
2. El validador detectó una contradicción entre dos de mis reglas (referencia contemporánea sin geometría) al abrir la app; se corrigió la regla.
3. Una fuente que respalda a la vez el hecho y su ubicación se listaba dos veces.
4. En móvil, la hoja inferior abierta desbordaba y tapaba la línea de tiempo.

## Qué NO se hizo / limitaciones

- **No hay cartografía histórica, acontecimientos, regiones ni textos de resumen.** Es deliberado.
- **La referencia contemporánea no tiene archivo.** Los términos del IGN están verificados por la investigación, pero incorporarla exige descargar, simplificar y registrar la fecha de los datos originales; no se hizo porque no era alcance de esta fase y para no duplicar el trabajo de los otros agentes.
- **Los 10 períodos son provisorios** (derivados de `periodos-candidatos.md` y la Fase 2B). Sus límites, sobre todo «1810–c. 1860», dependen de la periodización que adopte la investigación.
- **Título.** Se mantuvo «cómo se formó la Argentina» como pide la consigna. La propuesta de MVP de la Fase 1 recomendaba no usarlo sin cobertura previa a 1869; hoy no hay cobertura alguna. La cabecera aclara que es un prototipo, pero la decisión del título es del equipo.
- **El encuadre del mapa** (caja −76…−52 °E, −57…−20 °N) enmarca el Cono Sur. No se dibuja, pero es una decisión de cámara que conviene revisar con la cartografía real.
- **Mercator** como proyección provisional; la propuesta de MVP mencionaba evaluar EPSG:5346 u otra conforme local. No se evaluó.
- **No verificado:** lectores de pantalla reales (NVDA, VoiceOver, TalkBack), dispositivos físicos, Firefox y Safari, ni una auditoría WCAG completa. La accesibilidad se probó con roles ARIA en tests, navegación por teclado y Chrome. El script de navegador real no está en el repositorio (usa `puppeteer-core` y Chrome del sistema).
- **Rendimiento con datos reales sin medir.** Los GeoJSON del CONICET simplificados pesan 0,3–0,6 MB por corte; el render es SVG con un `<path>` por feature (~300–500 por corte). Probablemente alcance, pero hay que medirlo con los datos reales.
- **Avisos de `npm audit` en herramientas de desarrollo** (vite/esbuild, vitest/tinypool: 6 avisos, 2 críticos). No afectan el bundle publicable (0 en producción). Corregirlos exige vite 8 / vitest 5, que requieren Node ≥ 20; este entorno tiene Node 18.19.
- **Atribuciones.** El panel muestra la atribución de cada fuente y el mapa la de las capas dibujadas, pero cuando haya datos de CC BY/IGN hay que revisar que la forma de atribución y el aviso de «cambios realizados» cumplan cada licencia.

## Qué falta esperar de los otros agentes

1. Cartografía histórica validada (geometrías, licencias, fecha de los datos).
2. Acontecimientos con fecha, fuente y —si existe— ubicación documentada.
3. Textos de resumen revisados por período.
4. Decisión sobre la periodización definitiva y sobre el título.
5. Criterio jurídico para Malvinas, Antártida y reclamos (Fase 2B, punto 8), que afecta la capa de territorios reclamados.

## Próximos pasos sugeridos

1. Incorporar la referencia contemporánea del IGN (con fecha de datos y atribución) y medir el rendimiento.
2. Con las geometrías del CONICET: capa de jurisdicción rotulada «división estadística reconstruida», más una nota de «jurisdicción nominal» solo donde una fuente académica lo respalde.
3. Fichas por unidad (`HistoricalRegion`) y comparador entre cortes.
4. Prueba con lector de pantalla y con usuarios reales en móvil.
