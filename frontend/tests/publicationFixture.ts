import { loadReview, type Review } from '../scripts/lib/publication.mjs';

/** Exclusivamente pruebas: bibliografía/licencias/estados ficticios en memoria. No constituye
 * reparación ni aprobación del paquete real. Conserva los GeoJSON censales byte por byte. */
export function syntheticReview(dataDir: string): Review {
  const review = loadReview(dataDir);
  const clean = (v: any): any => {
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
    if (path === 'sources.json' || path === 'layers.json' || path === 'periods.json' || path.startsWith('census/') || path.startsWith('geo/base/')) {
      if (/\.json$/.test(path)) review.bytes.set(path, Buffer.from(JSON.stringify(clean(review.json(path)))));
    }
  }
  return review;
}
