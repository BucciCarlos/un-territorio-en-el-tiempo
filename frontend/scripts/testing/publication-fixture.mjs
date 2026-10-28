import { cpSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { loadReview } from '../lib/publication.mjs';

/** Exclusivamente pruebas: bibliografía/licencias/estados ficticios en memoria. No constituye
 * reparación ni aprobación del paquete real. Conserva los GeoJSON censales byte por byte. */
export function syntheticReview(dataDir) {
  const review = loadReview(dataDir);
  const clean = (v) => {
    if (Array.isArray(v)) return v.map(clean);
    if (v && typeof v === 'object') {
      const out = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clean(x)]));
      if (out.summary === null && out.summaryStatus === 'draft') out.summary = 'Resumen sintético para pruebas de publicación.';
      if (out.kind === 'internal_report') {
        out.kind = 'bibliographic'; out.title = 'Fuente sintética de prueba';
        out.url = 'https://example.org/synthetic-source';
      }
      if (out.license?.status === 'draft') out.license = { name: 'CC0 1.0 (solo fixture)', status: 'verified' };
      return out;
    }
    if (v === 'pending') return 'draft';
    if (typeof v === 'string') return v.replaceAll('research/', 'synthetic/');
    return v;
  };
  for (const path of review.files) {
    if (path === 'sources.json' || path === 'layers.json' || path === 'periods.json' || path.startsWith('census/') || path.startsWith('geo/base/') || path.startsWith('geo/referencia/')) {
      if (/\.json$/.test(path)) review.bytes.set(path, Buffer.from(JSON.stringify(clean(review.json(path)))));
    }
  }
  return review;
}

/** Copia descartable para los positivos E2E; ningún dato o aprobación del checkout cambia. */
export function publicationSandbox(frontendRoot) {
  const root = mkdtempSync(join(tmpdir(), 'territorio-public-fixture-'));
  process.once('exit', () => rmSync(root, { recursive: true, force: true }));
  for (const name of ['src', 'scripts', 'public', 'content', 'index.html', 'vite.config.ts', 'territorialPreviewPlugin.ts', 'package.json', 'package-lock.json', 'tsconfig.json']) {
    cpSync(join(frontendRoot, name), join(root, name), { recursive: true });
  }
  symlinkSync(join(frontendRoot, 'node_modules'), join(root, 'node_modules'), 'dir');
  const review = syntheticReview(join(root, 'public/data'));
  for (const [path, bytes] of review.bytes) writeFileSync(join(root, 'public/data', path), bytes);
  return root;
}
