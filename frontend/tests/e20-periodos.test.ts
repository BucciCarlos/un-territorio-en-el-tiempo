/** Cierre editorial E20: textos aprobados y evidencia documental, sin aprobaciones por hash. */
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { isPublishableEvidence, validateAtlasData } from '../src/domain/validate';
import { loadRealData } from './helpers';
import type { HistoricalPeriod } from '../src/domain/types';

const ROOT = resolve(__dirname, '..');
const read = (path: string) => readFileSync(resolve(ROOT, path), 'utf8');
const json = (path: string) => JSON.parse(read(path));
const IDS = ['precolonial', 'colonizacion-temprana', 'virreinato', 'independencia', 'actualidad'];
const COMPLETE = ['precolonial', 'actualidad'];
const original = json('content/periods.base.json') as HistoricalPeriod[];
const proposed = read('../research/e20/E20-CARTOGRAFIA-VALIDACIONES.md');

describe('E20: cinco textos aprobados, cierre documental diferenciado', () => {
  it.each(IDS)('%s incorpora exactamente la propuesta aprobada y registra la revisión por rol', (id) => {
    const expected = proposed.match(new RegExp('### `' + id + '`\\n\\n> (.+)'))![1];
    const base = original.find((p) => p.id === id)!;
    const generated = loadRealData().periods.find((p) => p.id === id)!;
    expect(base.summary).toBe(expected);
    expect(generated).toEqual(base);
    expect(base.validation).toMatchObject({ reviewedBy: 'Autor del atlas', reviewedOn: '2026-10-31' });
    expect(base.validation.status).toBe(COMPLETE.includes(id) ? 'validated' : 'pending');
    expect(base.summaryStatus).toBe(COMPLETE.includes(id) ? 'validated' : 'drafted');
  });

  it('solo cierra los dos períodos con evidencia primaria/académica pertinente y licencia verificada', () => {
    const data = loadRealData();
    const completed = data.periods.filter((p) => p.validation.status === 'validated');
    expect(completed.map((p) => p.id)).toEqual(COMPLETE);
    for (const p of completed) {
      expect(p.license.status).toBe('verified');
      const sources = data.sources.filter((s) => p.sourceIds.includes(s.id));
      expect(sources.some(isPublishableEvidence), p.id).toBe(true);
    }
    for (const id of IDS.filter((id) => !COMPLETE.includes(id))) {
      const p = data.periods.find((p) => p.id === id)!;
      const sources = data.sources.filter((s) => p.sourceIds.includes(s.id));
      expect(sources.length).toBeGreaterThan(0);
      expect(sources.every((s) => s.evidence === 'institutional'), id).toBe(true);
      expect(sources.some(isPublishableEvidence), id).toBe(false);
      expect(p.validation.status).toBe('pending');
    }
  });

  it('el contraste 1594/1595 sigue siendo institucional y conserva explícitamente la discrepancia', () => {
    const data = loadRealData();
    const p = data.periods.find((p) => p.id === 'colonizacion-temprana')!;
    expect(p.sourceIds).toEqual(['museo-casa-rosada-fuerte', 'museo-casa-rosada-historia-edilicia']);
    expect(p.summary).toContain('a fines del siglo XVI');
    expect(p.summary).not.toMatch(/1594|1595/);
    expect(p.uncertainty.conflictingSourceIds).toEqual(p.sourceIds);
    const comparison = data.sources.find((s) => s.id === 'museo-casa-rosada-historia-edilicia')!;
    expect(comparison).toMatchObject({ kind: 'institutional', evidence: 'institutional', url: 'https://www.argentina.gob.ar/node/445255' });
    expect(comparison.note).toContain('1595');
    expect(comparison.license.status).toBe('verified');
  });

  it('mantiene fechas y precisión: inicio precolonial desconocido, hitos distintos y c. 1860 aproximado', () => {
    const get = (id: string) => original.find((p) => p.id === id)!;
    expect(get('precolonial').start).toMatchObject({ year: null, precision: 'unknown' });
    expect(get('colonizacion-temprana').start).toMatchObject({ year: 1500, precision: 'century' });
    expect(get('colonizacion-temprana').end).toMatchObject({ year: 1800, precision: 'century' });
    expect(get('virreinato').start).toMatchObject({ year: 1776, precision: 'year' });
    expect(get('virreinato').end).toMatchObject({ year: 1810, precision: 'year' });
    expect(get('independencia').end).toEqual({ year: 1860, precision: 'circa', label: 'c. 1860' });
    expect(get('independencia').summary).toMatch(/1810.*1816.*hitos distintos/);
    expect(get('independencia').summary).toContain('convención editorial aproximada');
  });

  it('actualidad cita la Constitución y la procedencia efectiva de 2010 sin atribuirle oficialidad IGN 2026', () => {
    const p = original.find((p) => p.id === 'actualidad')!;
    expect(p.sourceIds).toEqual(['constitucion-texto-oficial', 'conicet-deptos-censales']);
    expect(p.summary).toContain('2010');
    expect(p.summary).toContain('no es cartografía oficial del IGN actualizada a 2026');
    const data = loadRealData();
    expect(data.sources.find((s) => s.id === 'constitucion-texto-oficial')!.evidence).toBe('primary_document');
    expect(data.sources.find((s) => s.id === 'conicet-deptos-censales')!.evidence).toBe('academic');
    expect(data.layers.find((l) => l.id === 'referencia-contemporanea')!.candidateSourceIds).toContain('ign-capas-sig');
  });

  it('el paquete conserva coherencia, los hashes de fuentes se regeneran y no hay aprobaciones por hash inferidas', () => {
    expect(validateAtlasData(loadRealData()).filter((i) => i.severity === 'error')).toEqual([]);
    const sync = json('public/data/census/SYNC.json');
    for (const [generated, base] of [['periods.json', 'periods.base.json'], ['sources.json', 'sources.base.json']]) {
      expect(sync.mergedFrom[generated!].baseSha256).toBe(createHash('sha256').update(read(`content/${base}`)).digest('hex'));
    }
    expect(json('content/aprobaciones.json').aprobaciones).toEqual([]);
  });
});
