/**
 * R2-C / E4-D · una capa histórica solo se muestra si hay respaldo documental para la fecha consultada.
 * Reproduce la estructura del piloto 7T real (snapshots de referencia IGN con `referenceOnly`, sin vigencia geométrica, `allowEarlierReference`) con geometrías sintéticas.
 */
import { describe, expect, it } from 'vitest';
import { applicableDrawings, createTerritorialProvider, territorialPlanApplies, type TerritorialPreview } from '../src/temporal/territory';
import { entry, fixture } from './territorial-fixture';
import { parseDate } from '../src/temporal/time';

/** Piloto: referencias de 1782, 1820–1825 y 1852; como en el real, solo documentales y sin intervalo de vigencia. */
function pilot(): TerritorialPreview {
  const base = fixture();
  const proto = base.catalog.layers[0]!, g0 = base.catalog.geometries[0]!;
  const doc = (id: string, label: string, a: string, b: string, year: boolean) => {
    base.catalog.geometries.push({ ...g0, id: 'g-' + id, role: 'contextual-region', quality: 'contextual', validity: null });
    base.catalog.layers.push({ ...proto, id: 'l-' + id, geometryIds: ['g-' + id] });
    base.geometries['g-' + id] = structuredClone(base.geometries.g1782!);
    base.snapshots.push({ id: 's-' + id, seriesId: 'jurisdicciones-nominales-parcial', cartographicDate: { ...parseDate(year ? a.slice(0, 4) : a), label, ...(year ? {} : { precision: 'range' as const, earliest: parseDate(a).earliest, latest: parseDate(b).latest }) },
      layerIds: ['l-' + id], allowEarlierReference: true, referenceOnly: true, limitations: ['Referencia documental; no acredita vigencia'] });
  };
  doc('1852', '1852 · referencia parcial', '1852', '1852', true);
  base.snapshots = base.snapshots.filter((s) => s.id.startsWith('s-')); // solo el piloto
  return base;
}
const modes = (p: ReturnType<typeof createTerritorialProvider>, date: string, census = false) =>
  p.plan({ selection: entry(date, census), revision: 1, buildMode: 'review', enabledLayerIds: [], currentReferenceEnabled: false }).map((x) => x.temporalMode);

describe('aplicabilidad documental de la capa territorial', () => {
  const p = createTerritorialProvider(pilot());
  it('el proveedor sigue planificando la referencia anterior (se conserva para una consulta documental explícita), pero no la declara aplicable', () => {
    expect(modes(p, '1869', true)).toEqual(['earlier-reference']);
    expect(modes(p, '1970')).toEqual(['earlier-reference']);
    expect(territorialPlanApplies({ temporalMode: 'earlier-reference' })).toBe(false);
  });
  it('en el año del propio documento (1852) la referencia sí corresponde y conserva su advertencia de que no acredita vigencia', () => {
    expect(modes(p, '1852')).toEqual(['documentary-reference']);
    const plan = p.plan({ selection: entry('1852'), revision: 1, buildMode: 'review', enabledLayerIds: [], currentReferenceEnabled: false })[0]!;
    expect(plan.warnings.join(' ')).toMatch(/no acredita vigencia jurídica ni control efectivo/);
    expect(territorialPlanApplies(plan)).toBe(true);
  });
  it('1852 → 1869 → 1970 → 1852 y 1970 → 1852: para cada fecha, aplica solo lo que corresponde, sin depender del orden', () => {
    const aplica = (d: string, c = false) => applicableDrawings(p.plan({ selection: entry(d, c), revision: 1, buildMode: 'review', enabledLayerIds: [], currentReferenceEnabled: false }).map((plan) => ({ plan }))).length;
    const dates: Array<[string, boolean, number]> = [['1852', false, 1], ['1869', true, 0], ['1970', false, 0], ['1852', false, 1]];
    for (const [d, c, n] of dates) expect(aplica(d, c), d).toBe(n);
    for (const [d, c, n] of [...dates].reverse()) expect(aplica(d, c), d).toBe(n);
  });
  it('en cada año de 1853 a 1994 ninguna referencia anterior es aplicable', () => {
    for (let y = 1853; y <= 1994; y++) expect(applicableDrawings(p.plan({ selection: entry(String(y)), revision: 1, buildMode: 'review', enabledLayerIds: [], currentReferenceEnabled: false }).map((plan) => ({ plan }))), String(y)).toEqual([]);
  });
  it('una vigencia geométrica documentada sí es aplicable en su período', () => {
    const q = createTerritorialProvider(fixture());
    const plan = q.plan({ selection: entry('1782-02-01'), revision: 1, buildMode: 'review', enabledLayerIds: [], currentReferenceEnabled: false })[0]!;
    expect(plan.temporalMode).toBe('supported');
    expect(territorialPlanApplies(plan)).toBe(true);
  });
});
