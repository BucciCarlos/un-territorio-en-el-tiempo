# Evidencia de ejecución — 7P-B

16-10-2026, rama `fase-7p-bloqueos`, base `67aa23d`. Node v18.19.1; npm 9.2.0. Sin aprobaciones reales.

| Comando / comprobación | Resultado observado |
|---|---|
| `npm ci --no-audit --no-fund` | 275 paquetes instalados en el worktree propio; manifiestos sin cambios |
| `npm run typecheck` | Código 0 |
| `npm test` (ejecución final) | Código 0; 21 archivos, **568/568 pruebas**; 68,08 s |
| `tests/fase7pb.test.ts` dentro de la ejecución final | **30/30**; incluye Vite e inspector públicos reales en copia temporal |
| `tests/publicacion.test.tsx` | **51/51**, incluidos subconjuntos sintéticos y rechazos de contenidos no aprobados |
| `npm run build` | Código 0; Vite 5.4.21, 355 módulos, modo revisión |
| `npm run inspect:dist` | Código 0; 41 archivos, 4.770 unidades censales; inspección del bundle de revisión |
| `npm run events:check` | Código 0; 144 acontecimientos, 7 ampliaciones, 3 símbolos y 3 hitos culturales |
| `npm run narrative:check` | Código 0; narrativa y cámara coherentes con sus generadores |
| `npm run corrections:check` | Código 0 |
| `npm run editorial:check` | Código 0 |
| `npm run resources:check` | Código 0 |
| `npm run provincias:check` | Código 0 |
| `npm run lugares:check` | Código 0; 4 lugares, 13 hipótesis, 12 referencias, 13 fuentes |
| `npm run geobase:check` | Código 0; 5 recursos Natural Earth con SHA-256 y versión |
| `npm run publish:check` | Código **1 esperado**; bloqueada |
| `npm run build:public` | Código **1 esperado**; sin dist-public ni staging públicos |
| `node research/fase-7p-bloqueos/scripts/verificar.mjs` | Código 0; cantidades, hash del ledger, decisiones y 12 copias verbatim de SYNC comprobados |
| Comparación JSON con `git show 67aa23d:frontend/public/data/narrative/eventos.json` | Solo difieren el localizador del párrafo del Pilar y el hash del insumo 6D. Texto, fechas y estados idénticos. |
| `git diff --check` | Sin errores |

La prueba pública nueva hace una compilación completa, comprueba que el inspector rechaza la alteración de `sources.json` en el resultado y que `publish check` rechaza las fuentes internas reales aun con hashes y reconocimientos sintéticos recalculados. La copia temporal se elimina y el ledger real se compara byte a byte antes y después.

Durante el desarrollo se detectaron y corrigieron expectativas antiguas de reconocimiento de 6I y positivos que usaban metadatos reales pendientes. Una prueba nueva asumía que ya existía un recurso excluido con archivo; se corrigió para construir una exclusión sintética explícita sobre un recurso presente. La ejecución final completa es la indicada arriba. Persisten avisos de React `act(...)` en pruebas de interfaz existentes, sin fallos; no se modificó la interfaz para silenciarlos.

No se ejecutaron los E2E visuales ni pruebas en navegador/dispositivo físico en esta fase. No se ejecutó sincronización contra originales de redistribución no acreditada. Ningún PASS sustituye aprobación editorial, histórica, geográfica o de derechos.
