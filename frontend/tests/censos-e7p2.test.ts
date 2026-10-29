import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildInventory, defaultPaths, evaluate, loadReview, parseLedger } from '../scripts/lib/publication.mjs';
import { indexCensusSummaries } from '../scripts/lib/censusSummaries.mjs';

const ROOT = resolve(__dirname, '..');
const BASE = resolve(ROOT, '../data/derived/fase5b/baseline-3b');
const json = (path: string) => JSON.parse(readFileSync(path, 'utf8'));
const sha = (path: string) => createHash('sha256').update(readFileSync(path)).digest('hex');
const drafts = () => json(join(ROOT, 'content/censos-resumenes.base.json'));
const YEARS = [1869, 1895, 1914, 1947, 1960, 1970, 1980, 1991, 2001, 2010];
const geometryHashes = (source = BASE) => new Map(YEARS.map(y => [y, sha(join(source, `layers/${y}.geojson`))]));

describe('E7-P2 · resúmenes documentados sin autorización inferida', () => {
  it('conserva diez cortes, fechas, certeza y validación; incorpora borradores con derechos pendientes', () => {
    const source = json(join(BASE, 'periods.json'));
    const periods = json(join(ROOT, 'public/data/periods.json'));
    expect(drafts().cortes).toHaveLength(10);
    for (const draft of drafts().cortes) {
      const before = source.find((x: any) => x.id === draft.periodId);
      const after = periods.find((x: any) => x.id === draft.periodId);
      for (const field of ['start', 'end', 'uncertainty', 'validation']) expect(after[field]).toEqual(before[field]);
      expect(after.summary).toBe(draft.summary);
      expect(after.summaryStatus).toBe('drafted');
      // E17: el autor concedió CC BY 4.0 a los textos propios; la licencia geométrica (CC BY 2.5 AR) no se traslada al texto.
      expect(after.license).toMatchObject({ status: 'verified', name: expect.stringMatching(/^CC BY 4\.0/) });
      expect(after.sourceIds).toEqual(before.sourceIds);
      expect(draft.evidence.length).toBeGreaterThan(1);
      for (const evidence of draft.evidence) expect(existsSync(resolve(ROOT, '..', evidence.archivo))).toBe(true);
    }
  });

  it('mantiene casos diferenciados y reservas: no reemplaza ausencias por un texto común', () => {
    const get = (year: number) => drafts().cortes.find((x: any) => x.year === year).summary;
    expect(new Set(drafts().cortes.map((x: any) => x.summary)).size).toBe(10);
    expect(get(1869)).toMatch(/Patagonia resto/);
    expect(get(1895)).toMatch(/San Bernardo\?/);
    expect(get(1914)).toMatch(/Graneros/);
    expect(get(1947)).toMatch(/Montecarlo/);
    expect(get(1960)).toMatch(/D\.E\.21 y Martín García/);
    expect(get(1970)).toMatch(/D\.E\.21/);
    expect(get(1980)).toMatch(/20 divisiones escolares/);
    expect(get(1991)).toMatch(/no es el distrito homónimo/);
    expect(get(2001)).toMatch(/533 unidades/);
    expect(get(2010)).toMatch(/15 comunas/);
  });

  it('no altera las doce copias3B ni traslada la licencia geométrica a los textos', () => {
    const sync = json(join(ROOT, 'public/data/census/SYNC.json'));
    expect(sync.copiedVerbatim).toHaveLength(12);
    for (const file of sync.copiedVerbatim) {
      expect(sha(join(ROOT, 'public/data', file.published))).toBe(sha(join(BASE, file.source)));
      expect(sha(join(ROOT, 'public/data', file.published))).toBe(file.sha256);
    }
    const layers = json(join(ROOT, 'public/data/layers.json'));
    for (const draft of drafts().cortes) {
      expect(layers.find((x: any) => x.id === `division-censal-${draft.year}`).license.status).toBe('verified');
      expect(draft.license.name).toMatch(/^CC BY 4\.0/); expect(draft.license.name).not.toMatch(/2\.5/);
    }
  });

  it('la compuerta real sigue rechazando el componente; no hubo aprobaciones', () => {
    const paths = defaultPaths(ROOT);
    const inventory = buildInventory(loadReview(paths.data));
    const ledger = parseLedger(readFileSync(paths.ledger, 'utf8')).ledger;
    expect(ledger.aprobaciones).toEqual([]);
    expect(evaluate(inventory, ledger).ok).toBe(false);
    const problems = inventory.byId.get('component:censos')!.problems.join('\n');
    expect(problems).not.toMatch(/census\/SYNC.json: marcador/);
    // E17: resueltas las licencias de los textos propios, siguen bloqueando las once revisiones `validation: pending` (marcadores).
    expect(problems).toMatch(/licencia pendiente o incompleta|marcador de contenido de revisión/);
    expect(problems).not.toMatch(/informe-fase1-periodos|informe-fase2b-recomendacion/);
  });

  it('la precondición rechaza un resumen vinculado a otros bytes', () => {
    const document = drafts();
    document.cortes[0].geometrySha256 = '0'.repeat(64);
    expect(() => indexCensusSummaries(document, YEARS, geometryHashes())).toThrow(/no corresponde a la geometría examinada/);
  });

  it('la precondición rechaza licencia propia ausente o cortes repetidos', () => {
    for (const mutate of [
      (d: any) => { delete d.cortes[0].license; },
      (d: any) => { d.cortes[1] = d.cortes[0]; },
    ]) {
      const document = drafts();
      mutate(document);
      expect(() => indexCensusSummaries(document, YEARS, geometryHashes())).toThrow(/licencia propia ausente o incompleta|inesperado o repetido/);
    }
  });

  it('impide aplicar borradores3B al paquete5B.1 por coincidencia de año', () => {
    expect(() => indexCensusSummaries(drafts(), YEARS, geometryHashes(resolve(ROOT, '../data')))).toThrow(/no corresponde a la geometría examinada/);
  });

  it('rechaza esquema inválido y resumen vacío; no modifica el documento examinado', () => {
    expect(() => indexCensusSummaries({ schemaVersion: 1, cortes: {} }, YEARS, geometryHashes())).toThrow(/esquema inválido/);
    const empty = drafts();
    empty.cortes[0].summary = ' ';
    expect(() => indexCensusSummaries(empty, YEARS, geometryHashes())).toThrow(/borrador no vacío/);
    const original = drafts();
    const before = JSON.stringify(original);
    indexCensusSummaries(original, YEARS, geometryHashes());
    expect(JSON.stringify(original)).toBe(before);
  });

  it('el registro vincula los borradores exactos y describe la misma exclusión y el origen real', () => {
    const data = join(ROOT, 'public/data');
    const sync = json(join(data, 'census/SYNC.json'));
    expect(sync.excluded).toContain('Investigación cartográfica interna (no distribuida)');
    expect(resolve(ROOT, sync.sourcePackage.dir)).toBe(BASE);
    expect(sync.mergedFrom['periods.json'].summaries.sha256).toBe(sha(join(ROOT, 'content/censos-resumenes.base.json')));
    expect(sync.transformations.join(' ')).toMatch(/derechos propios pendientes/);
  });
});
