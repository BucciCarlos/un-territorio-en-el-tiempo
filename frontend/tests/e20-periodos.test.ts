/** Cierre editorial E20: textos aprobados y evidencia documental, sin aprobaciones por hash. */
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { isPublishableEvidence, validateAtlasData } from '../src/domain/validate';
import { loadRealData } from './helpers';
import type { HistoricalPeriod } from '../src/domain/types';
import { componentDependencies } from '../scripts/lib/publicationDependencies.mjs';

const ROOT = resolve(__dirname, '..');
const read = (path: string) => readFileSync(resolve(ROOT, path), 'utf8');
const json = (path: string) => JSON.parse(read(path));
const IDS = ['precolonial', 'colonizacion-temprana', 'virreinato', 'independencia', 'actualidad'];
const COMPLETE = ['precolonial', 'colonizacion-temprana', 'virreinato', 'independencia', 'actualidad'];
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

  it('solo cierra los períodos con evidencia primaria/académica pertinente y licencia verificada', () => {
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

  it('el contraste académico de 1594/1595 conserva la discrepancia institucional y la precisión aprobada', () => {
    const data = loadRealData();
    const p = data.periods.find((p) => p.id === 'colonizacion-temprana')!;
    expect(p.sourceIds).toEqual(['museo-casa-rosada-fuerte', 'museo-casa-rosada-historia-edilicia', 'trujillo-habsburgo-2017']);
    expect(p.summary).toContain('a fines del siglo XVI');
    expect(p.summary).not.toMatch(/1594|1595/);
    expect(p.uncertainty.conflictingSourceIds).toEqual(['museo-casa-rosada-fuerte', 'museo-casa-rosada-historia-edilicia']);
    expect(data.sources.find((s) => s.id === 'trujillo-habsburgo-2017')).toMatchObject({ kind: 'bibliographic', evidence: 'academic', license: { status: 'verified' } });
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

  it('permite citar Trujillo sin redistribuirlo, mantiene NC-SA y sigue bloqueando períodos pendientes y datos derivados incompatibles', () => {
    const sources = json('public/data/sources.json');
    const trujillo = sources.find((s: any) => s.id === 'trujillo-habsburgo-2017');
    expect(trujillo.license.name).toContain('CC BY-NC-SA 4.0');
    const catalogs: Record<string, any> = { 'sources.json': sources, 'layers.json': [], 'periods.json': original };
    const review = { json: (p: string) => catalogs[p], bytes: new Map(Object.entries(catalogs).map(([p, v]) => [p, Buffer.from(JSON.stringify(v))])) };
    const unit = { id: 'component:censos', componentFiles: Object.keys(catalogs) };
    const problems = () => componentDependencies(review, unit, [], [/"pending"/]).problems;
    expect(problems().some((p: string) => p.includes('periods.json') && p.includes('marcador'))).toBe(true);
    expect(problems().some((p: string) => p.includes('licencia incompatible'))).toBe(false);
    catalogs['layers.json'] = [{ id: 'no-publicar', sourceIds: [trujillo.id] }];
    expect(problems().some((p: string) => p.includes('licencia incompatible'))).toBe(true);
    // El catálogo del AGN y la síntesis de 1816 conservan su grado D; la copia no cotejada no se incorpora como fuente primaria.
    for (const id of ['agn-catalogo-colonia-2011', 'sigen-independencia-1816']) {
      expect(sources.find((s: any) => s.id === id).evidence).toBe('institutional');
    }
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

describe('E20 · virreinato e independencia con fuentes del sistema actual', () => {
  const data = loadRealData();
  const src = (id: string) => data.sources.find((s) => s.id === id)!;
  it('Levaggi (CC BY 4.0) y Marschoff (NC-SA, solo se cita) respaldan virreinato; Maeder no se registra', () => {
    expect(src('levaggi-alcaldia-hermandad-2009')).toMatchObject({ kind: 'bibliographic', evidence: 'academic', license: { status: 'verified' } });
    expect(src('levaggi-alcaldia-hermandad-2009').license.name).toContain('CC BY 4.0');
    expect(src('marschoff-sociedad-virreinal-2014').license.name).toContain('CC BY-NC-SA 4.0');
    expect(src('marschoff-sociedad-virreinal-2014').license.conditions!.join(' ')).toMatch(/solo se cita/i);
    expect(data.sources.some((s) => /maeder/i.test(s.id + s.author))).toBe(false);
    expect(data.layers.some((l) => l.sourceIds.some((id) => ['levaggi-alcaldia-hermandad-2009', 'marschoff-sociedad-virreinal-2014'].includes(id)))).toBe(false);
  });
  it('1810 y 1816 se registran como documentos primarios solo citados, sin inventar licencia', () => {
    expect(src('bcn-actas-capitulares-1810')).toMatchObject({ evidence: 'primary_document', license: { status: 'none_declared' } });
    expect(src('bcn-actas-capitulares-1810').license.name).toMatch(/Sin licencia declarada/);
    expect(src('agn-traducciones-independencia-1816').evidence).toBe('primary_document');
    expect(src('agn-traducciones-independencia-1816').note).toMatch(/no equivale a haber leído/);
  });
  it('ambos períodos quedan validados y conservan fechas y c. 1860', () => {
    for (const id of ['virreinato', 'independencia']) {
      const p = data.periods.find((x) => x.id === id)!;
      expect(p.validation.status).toBe('validated');
      expect(p.sourceIds.map(src).some(isPublishableEvidence)).toBe(true);
    }
    expect(data.periods.find((x) => x.id === 'independencia')!.end).toEqual({ year: 1860, precision: 'circa', label: 'c. 1860' });
  });
});

describe('E20 · none_declared: referencia externa sin licencia reutilizable', () => {
  const BCN = 'bcn-actas-capitulares-1810';
  const errors = (d: ReturnType<typeof loadRealData>) => validateAtlasData(d).filter((i) => i.severity === 'error');
  const codes = (d: ReturnType<typeof loadRealData>) => errors(d).map((i) => i.code);
  const clone = () => structuredClone(loadRealData());
  const deps = (sources: any[], layers: any[]) => {
    const catalogs: Record<string, any> = { 'sources.json': sources, 'layers.json': layers, 'periods.json': [] };
    const review = { json: (p: string) => catalogs[p], bytes: new Map(Object.entries(catalogs).map(([p, v]) => [p, Buffer.from(JSON.stringify(v))])) };
    return componentDependencies(review, { id: 'component:censos', componentFiles: Object.keys(catalogs) }, [], []).problems as string[];
  };

  it('BCN: documento primario externo, none_declared, citado y enlazado, es admitido', () => {
    const d = loadRealData();
    const bcn = d.sources.find((s) => s.id === BCN)!;
    expect(bcn.evidence).toBe('primary_document');
    expect(bcn.kind).toBe('institutional');
    expect(bcn.license.status).toBe('none_declared');
    expect(bcn.license.url).toContain('digitales.bcn.gob.ar');
    expect(bcn.license.attribution).toContain('Cabildo');
    expect(errors(d)).toEqual([]);
    expect(d.layers.some((l) => l.sourceIds.concat(l.candidateSourceIds ?? []).includes(BCN))).toBe(false);
    expect(d.periods.find((p) => p.id === 'independencia')!.validation.status).toBe('validated');
    expect(deps(json('public/data/sources.json'), []).filter((p) => p.includes(BCN) || p.includes('licencia pendiente'))).toEqual([]);
  });

  it('el mismo documento como insumo o recurso redistribuido (fuente, candidata o geometría) queda bloqueado', () => {
    let d = clone();
    d.layers[0]!.sourceIds.push(BCN);
    expect(codes(d)).toContain('none-declared-used-as-input');
    d = clone();
    d.layers[0]!.candidateSourceIds = [...(d.layers[0]!.candidateSourceIds ?? []), BCN];
    expect(codes(d)).toContain('none-declared-used-as-input');
    d = clone();
    const geo = d.layers.find((l) => l.geometry)!;
    geo.sourceIds.push(BCN);
    expect(codes(d)).toEqual(expect.arrayContaining(['geometry-unverified-license', 'none-declared-used-as-input']));
    const sources = json('public/data/sources.json');
    expect(deps(sources, [{ id: 'l', sourceIds: [BCN] }]).some((p) => p.includes('licencia pendiente'))).toBe(true);
    expect(deps(sources, [{ id: 'l', sourceIds: [], candidateSourceIds: [BCN] }]).some((p) => p.includes('licencia pendiente'))).toBe(true);
  });

  it('none_declared exige referencia: https y condiciones «solo se cita» / «no se incorpora»; no vale para capas, períodos ni registros', () => {
    for (const mut of [(s: any) => { s.url = 'http://x.test/a'; }, (s: any) => { s.license.conditions = ['Se reproduce el facsímil.']; }, (s: any) => { s.license.conditions = ['Solo se cita.']; }]) {
      const d = clone();
      mut(d.sources.find((s) => s.id === BCN));
      expect(codes(d)).toContain('none-declared-not-reference');
      const src = structuredClone(json('public/data/sources.json'));
      mut(src.find((s: any) => s.id === BCN));
      expect(deps(src, []).some((p) => p.includes('licencia pendiente'))).toBe(true);
    }
    const d = clone();
    d.layers[0]!.license = { name: 'Sin licencia declarada', status: 'none_declared' };
    d.periods[0]!.license = { name: 'Sin licencia declarada', status: 'none_declared' };
    expect(codes(d).filter((c) => c === 'none-declared-on-record').length).toBeGreaterThanOrEqual(2);
    const layerLic = [{ id: 'l', sourceIds: [], license: { name: 'Sin licencia declarada', status: 'none_declared', conditions: ['Solo se cita; no se incorpora.'] } }];
    expect(deps([], layerLic).some((p) => p.includes('licencia pendiente'))).toBe(true);
  });

  it('none_declared no equivale a verified y las licencias restrictivas como insumo siguen bloqueadas', () => {
    const d = clone();
    const src = d.sources.find((s) => s.id === BCN)!;
    expect(src.license.status).not.toBe('verified');
    d.periods[0]!.license.status = 'pending';
    const restricted = clone();
    restricted.sources.find((s) => s.id === 'trujillo-habsburgo-2017')!.license.status = 'restricted';
    expect(codes(restricted)).toContain('restricted-source');
    const nd = clone();
    nd.sources.push({ ...nd.sources[0]!, id: 'x-mapa', title: 'Mapa', license: { name: 'CC BY-NC-ND 4.0', status: 'verified', url: 'https://a.test' } });
    nd.layers[0]!.sourceIds.push('x-mapa');
    expect(codes(nd)).toContain('restricted-source');
    const sa = [{ id: 'm', kind: 'cartographic', title: 'M', url: 'https://a.test', license: { name: 'CC BY-NC-SA 4.0', status: 'verified', url: 'https://creativecommons.org/licenses/by-nc-sa/4.0/' } }];
    expect(deps(sa, [{ id: 'l', sourceIds: ['m'] }]).some((p) => p.includes('licencia incompatible'))).toBe(true);
  });
});
