// Ejecuta el validador REAL de la Fase 3A (frontend/src/domain/validate.ts) sobre los datos actuales del frontend
// fusionados con el paquete editorial. No modifica el frontend: empaqueta el validador con el esbuild del propio
// frontend y escribe el bundle en scripts/.build/ (dentro de research/contenido-editorial/).
// Uso (desde la raíz del proyecto): node research/contenido-editorial/scripts/check_with_3a_validator.cjs
const path = require('path');
const fs = require('fs');
const root = process.cwd();
const out = path.join(root, 'research/contenido-editorial/scripts/.build');
fs.mkdirSync(out, { recursive: true });
const esbuild = require(path.join(root, 'frontend/node_modules/esbuild'));
esbuild.buildSync({ entryPoints: [path.join(root, 'frontend/src/domain/validate.ts')], bundle: true, platform: 'node', format: 'cjs', outfile: path.join(out, 'validate.cjs') });
const { validateAtlasData } = require(path.join(out, 'validate.cjs'));
const rd = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const F = 'frontend/public/data/', R = 'research/contenido-editorial/';
const data = {
  manifest: rd(F + 'manifest.json'), periods: rd(R + 'periods.review.json'), layers: rd(F + 'layers.json'),
  events: rd(R + 'events.review.json'), regions: rd(F + 'regions.json'),
  sources: [...rd(F + 'sources.json'), ...rd(R + 'sources.review.json')],
};
const issues = validateAtlasData(data);
console.log(`validador 3A: ${issues.length} incidencias (${data.events.length} acontecimientos, ${data.periods.length} períodos, ${data.sources.length} fuentes)`);
for (const i of issues) console.log(`${i.severity.toUpperCase()} ${i.code} @ ${i.where}: ${i.message}`);
process.exit(issues.some((i) => i.severity === 'error') ? 1 : 0);
