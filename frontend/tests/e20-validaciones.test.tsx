/** E20: estados de ranuras vacías, permiso del productor y compuertas reales conservadas. */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { isEmptyLayerSlot } from '../scripts/lib/empty-layer-slot.mjs';
import { componentDependencies } from '../scripts/lib/publicationDependencies.mjs';
import { buildInventory, defaultPaths, evaluate, loadReview, REVIEW_MARKERS } from '../scripts/lib/publication.mjs';
import { buildEstadosDoc } from '../scripts/lib/estados.mjs';
import { validateTable } from '../scripts/lib/jurisdicciones.mjs';
import { LayerCard } from '../src/components/LayerCard';
import { validateAtlasData } from '../src/domain/validate';
import { validateEditorial } from '../src/domain/validateEditorial';
import type { HistoricalLayer } from '../src/domain/types';
import { loadRealData } from './helpers';
import { syntheticEvent } from './fixtures/synthetic';

const ROOT = resolve(__dirname, '..');
const json = (path: string) => JSON.parse(readFileSync(resolve(ROOT, path), 'utf8'));
const SLOT_IDS = ['jurisdicciones-administrativas', 'control-territorial', 'presencia-areas-culturales', 'reclamados-disputados', 'acontecimientos', 'referencia-contemporanea'];
const PERIOD_IDS = ['precolonial', 'colonizacion-temprana', 'virreinato', 'independencia', 'actualidad'];
const errors = (data: ReturnType<typeof loadRealData>) => validateAtlasData(data).filter((i) => i.severity === 'error');

/** Paquete mínimo solo en memoria: permite aislar cada control sin limpiar el paquete real. */
function publicProblems(layer: HistoricalLayer, periodStatus?: string) {
  const bytes = new Map([
    ['layers.json', Buffer.from(JSON.stringify([{ ...layer, periodIds: [] }]))],
    ['sources.json', Buffer.from('[]')],
    ['periods.json', Buffer.from(JSON.stringify(periodStatus ? [{ id: 'periodo-prueba', license: layer.license, validation: { status: periodStatus } }] : []))],
  ]);
  return componentDependencies(
    { bytes, json: (path: string) => JSON.parse(bytes.get(path)!.toString()) },
    { id: 'component:censos', componentFiles: [...bytes.keys()] }, [], REVIEW_MARKERS,
  ).problems;
}

afterEach(cleanup);

describe('E20: no aplicable es ausencia de datos, no cartografía validada', () => {
  it.each(SLOT_IDS)('%s conserva la ranura y admite únicamente la exención vacía', (id) => {
    const data = loadRealData();
    const layer = data.layers.find((l) => l.id === id)!;
    expect(layer.validation.status).toBe('not_applicable');
    expect(layer.geometry).toBeNull();
    expect(layer.derivation).toBe('none');
    expect(layer.dataStatus).toBe('no_data');
    expect(isEmptyLayerSlot(layer)).toBe(true);
    expect(errors(data)).toEqual([]);
    expect(publicProblems(layer)).toEqual([]);
  });

  it.each([
    { geometry: { href: 'geo/censos/2010.geojson', kind: 'polygon' as const } },
    { derivation: 'retrospective_reconstruction' as const },
    { dataStatus: 'pending_validation' as const },
    { dataStatus: 'validated' as const },
    { dataStatus: 'blocked_license' as const },
  ])('rechaza la exención si aparece geometría, derivación o datos: %j', (patch) => {
    const data = loadRealData();
    const layer = data.layers.find((l) => l.id === SLOT_IDS[0])!;
    Object.assign(layer, patch);
    expect(isEmptyLayerSlot(layer)).toBe(false);
    expect(errors(data).map((i) => i.code)).toContain('validation-not-applicable');
    expect(publicProblems(layer).join(' ')).toContain('not_applicable');
  });

  it('una forma incompleta no es una ranura vacía válida', () => {
    for (const value of [null, undefined, {}, { derivation: 'none', dataStatus: 'no_data' }]) expect(isEmptyLayerSlot(value)).toBe(false);
  });

  it('un período o acontecimiento no puede eximir su validación usando el estado de una ranura', () => {
    const data = loadRealData();
    data.periods[0]!.validation.status = 'not_applicable';
    data.events = [syntheticEvent({ validation: { status: 'not_applicable' } })];
    const issues = errors(data).filter((i) => i.code === 'validation-not-applicable');
    expect(issues.map((i) => i.where)).toEqual(expect.arrayContaining(['periods/precolonial', 'events/test-event-located']));
    expect(publicProblems(data.layers.find((l) => l.id === SLOT_IDS[0])!, 'not_applicable').join(' ')).toContain('not_applicable');
  });

  it('los contenidos editoriales tampoco pueden usar la exención', () => {
    const ed = loadRealData().editorial!;
    for (const group of [ed.events, ed.periods, ed.threads]) group[0]!.validation.status = 'not_applicable';
    expect(validateEditorial(ed).filter((i) => i.code === 'validation-not-applicable')).toHaveLength(3);
  });

  it.each(SLOT_IDS)('%s se muestra como sin datos, sin sello de validación', (id) => {
    const layer = loadRealData().layers.find((l) => l.id === id)!;
    const { container } = render(<LayerCard layer={layer} visible={false} onToggle={() => {}} sources={[]} candidates={[]} />);
    expect(screen.getByText('No aplicable: sin datos incorporados')).toBeInTheDocument();
    expect(screen.getByText('Sin datos incorporados')).toBeInTheDocument();
    expect(container.querySelector('[data-validation="validated"], [data-status="validated"], .badge--ok')).toBeNull();
  });

  it('los pending genuinos de capas y períodos siguen bloqueando el control público', () => {
    const layer = loadRealData().layers.find((l) => l.id === SLOT_IDS[0])!;
    expect(publicProblems({ ...layer, validation: { status: 'pending' } }).join(' ')).toMatch(/marcador.*pending/);
    expect(publicProblems(layer, 'pending').join(' ')).toMatch(/marcador.*pending/);
    const inventory = buildInventory(loadReview(defaultPaths(ROOT).data));
    // Con virreinato e independencia acreditados ya no queda un «pending» de período que bloquee el componente; sigue sin aprobación por hash.
    expect(inventory.byId.get('component:censos')!.problems.join(' ')).not.toMatch(/pending/);
    expect(evaluate(inventory, { declaracionPublica: '', aprobaciones: [] }).approved.size).toBe(0);
  });

  it('no convierte los diez cortes ni el manifiesto parcial en cartografía completa', () => {
    const data = loadRealData();
    const layers = data.layers.filter((l) => l.category === 'census_division_reconstruction');
    expect(layers).toHaveLength(10);
    for (const layer of layers) {
      expect(layer.validation.status).toBe('in_review');
      expect(layer.dataStatus).toBe('pending_validation');
      expect(layer.derivation).toBe('retrospective_reconstruction');
    }
    for (const id of PERIOD_IDS) {
      const p = data.periods.find((p) => p.id === id)!;
      const documented = ['precolonial', 'colonizacion-temprana', 'virreinato', 'independencia', 'actualidad'].includes(id);
      expect(p.validation.status).toBe(documented ? 'validated' : 'pending');
      expect(p.summaryStatus).toBe(documented ? 'validated' : 'drafted');
      expect(p.validation.reviewedBy).toBe('Autor del atlas');
    }
    expect(data.manifest.completeness).toBe('partial');
    data.manifest.completeness = 'complete';
    expect(errors(data).map((i) => i.code)).toContain('false-completeness');
  });

  it('una capa efectiva validada sigue exigiendo evidencia, licencia y revisión humana', () => {
    const data = loadRealData();
    const layer = data.layers.find((l) => l.category === 'census_division_reconstruction')!;
    layer.dataStatus = 'validated';
    layer.validation = { status: 'validated' };
    layer.sourceIds = [];
    layer.license = { name: 'Permiso pendiente de prueba', status: 'pending' };
    expect(errors(data).map((i) => i.code)).toEqual(expect.arrayContaining([
      'no-source', 'validated-without-evidence', 'validated-without-license', 'census-validated-without-review',
    ]));
  });
});

describe('E20: licencia aceptada con reserva, sin aprobaciones ficticias', () => {
  it('registra la identificación expresamente autorizada y traslada el mismo permiso a los derivados', () => {
    const source = json('content/jurisdicciones.base.json').geometria.fuente;
    expect(source.license.status).toBe('verified');
    expect(source.license.decision).toMatchObject({ por: 'Autor del atlas', fecha: '2026-10-31' });
    expect(source.license.conditions.join(' ')).toMatch(/no se acredita individualmente toda la cadena de derechos/i);
    expect(source.cita).toMatch(/3B.*E11-F/);
    expect(source.cita).toContain('Pablo Ernesto De Grande');
    expect(source.cita).toContain('1869–2010');
    const provincial = json('public/data/geo/referencia/limites-provinciales-actuales.json');
    expect(provincial.license).toEqual(source.license);
    expect(provincial.attribution).toMatch(/No es cartografía oficial IGN actualizada a 2026/);
    expect(loadRealData().sources.find((s) => s.id === 'conicet-deptos-censales')!.license).toEqual(source.license);
    for (const year of [1869, 1895, 1947, 1960, 1991]) expect(json(`public/data/geo/jurisdicciones/${year}.json`).license).toEqual(source.license);
  });

  it('sin decisión del autor la tabla sigue rechazando una licencia verified', () => {
    const table = json('content/jurisdicciones.base.json');
    delete table.geometria.fuente.license.decision;
    expect(validateTable(table).errors.join(' ')).toContain('exige decision');
  });

  it('los portadores retienen el bloqueo humano y recuperan el bloqueo de licencia si esta vuelve a pending', () => {
    const cat = json('content/estados.base.json');
    const jur = json('content/jurisdicciones.base.json');
    const eventos = json('public/data/narrative/eventos.json').events;
    const accepted = buildEstadosDoc(cat, { jur, eventos });
    for (const p of Object.values<any>(accepted.portadores)) {
      expect(p.derechos.publicable).toBe(false);
      expect(p.derechos.bloqueos).toContain('aprobacion-humana-pendiente');
      expect(p.derechos.bloqueos).not.toContain('licencia-insumo-censal-pendiente');
    }
    jur.geometria.fuente.license.status = 'pending';
    const pending = buildEstadosDoc(cat, { jur, eventos });
    for (const p of Object.values<any>(pending.portadores)) expect(p.derechos.bloqueos).toContain('licencia-insumo-censal-pendiente');
    for (const s of pending.estados.filter((s: any) => s.geometriaDisponible)) expect(s.derechos.bloqueos).toContain('licencia-insumo-censal-pendiente');
    const ledger = json('content/aprobaciones.json');
    expect(ledger.aprobaciones).toEqual([]);
  });
});
