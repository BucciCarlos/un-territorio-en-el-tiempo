# E17 — Matriz de archivos y propiedad de escritura

Regla: un único responsable de escritura por archivo. Sin worktrees ni cambios de rama (protegen los cambios sin commit de E15-I).

| Ámbito | Responsable | Archivos con escritura exclusiva |
|---|---|---|
| Interfaz y producción (E16-V P1/P2, s13, textos internos) | Subagente A (Sonnet) | `frontend/src/**` salvo `src/bibliography/**` y `src/domain/places.ts`; `frontend/src/styles/**`; tests nuevos `tests/e17-ui-*`, `tests/e17-public-texts*`; tests de UI existentes solo si cambia el comportamiento a propósito; script nuevo `scripts/check-public-texts.mjs`; capturas en `research/e17/evidencia/capturas-ui/`; `research/e17/AGENTE-A.md` |
| Generadores y controles (actores, bandera, ANIDA) | Subagente B (Sonnet) | `scripts/lib/history.mjs`; `scripts/lib/publication.mjs` (solo sección de símbolos de `buildInventory`); `src/bibliography/catalog.mjs` (solo `citationUses` de símbolos); `scripts/inspect-dist.mjs`; `scripts/sync-data.mjs` (términos restringidos); `scripts/lib/{estados,estadosTiempos,jurisdicciones}.mjs` (detección ANIDA); nuevo `scripts/lib/restricted-terms.mjs`; tests `data-integrity`, `fase7b2`, `estados-tiempos` (huella), `tests/e17-*` propios; derivados `public/data/narrative/eventos.json`, `public/data/estados/tiempos.json`; `research/e17/AGENTE-B.md` |
| Derechos y catálogos | Agente principal (secuencial, después de B) | `content/{periods,layers,censos-resumenes,jurisdicciones}.base.json`; `scripts/build-provincial-reference.mjs` (línea de licencia); derivados de `sync`, `provincias`, `jurisdicciones`, `estados`; `research/e13/evidencia/derechos-pendientes.json` (diagnóstico regenerado); `research/e17/aplicar-derechos.mjs` |
| Contenido histórico autorizado y verificable | Agente principal (secuencial) | `research/ampliacion-concurso/6G-direccion-narrativa/{cronologia-maestra.json,matriz-consolidacion.csv}` (p1983 ↔ s20); `frontend/content/localizaciones.base.json` (retirar el rodeo de E15-I a «humanidades» si B corrige ANIDA) |
| Integración y verificación | Agente principal | `frontend/docs/revision/**`, `research/e10/**` (regenerados), `frontend/PUBLICACION-IMPEDIMENTOS.md`, `research/e17/**` |
| QA cruzada | Agente principal (READ-ONLY sobre diffs de A y B) | — |

Prohibido para todos: `frontend/content/aprobaciones.json`, `research/e9-d/**`, `scanLeaks`, `compose`, `evaluate`, `publish:check`, las seis retenciones, el servidor del puerto 5199.
