/**
 * E17-B · Respaldo bibliográfico de los símbolos: además de las fuentes de `hitos[].fuentes`, cuentan las de
 * `representaciones[].fuente` (p. ej. 6F:S02 en la bandera). Sin `fuente` no hay respaldo inventado; una referencia
 * inexistente se sigue informando como problema. Datos reales; nada se aprueba ni se escribe.
 */
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildInventory, defaultPaths, type Review } from '../scripts/lib/publication.mjs';
import { buildBibliography, citationUses, symbolSourceRefs } from '../src/bibliography/catalog.mjs';
import { syntheticReview as loadReview } from './publicationFixture';

const paths = defaultPaths(resolve(__dirname, '..'));
const review: Review = loadReview(paths.data);
const inv = buildInventory(review);
const symbolIds = inv.units.filter((u) => u.kind === 'symbol').map((u) => u.id);
const bandera = () => review.events.simbolos.find((s: { id: string }) => s.id === 'bandera-nacional');

describe('E17-B · fuentes de símbolos', () => {
  it('symbolSourceRefs reúne hitos y representaciones, sin duplicados y sin inventar respaldo', () => {
    const refs = symbolSourceRefs(bandera());
    expect(refs).toContain('6F:S03');
    expect(refs).toContain('6F:S02');
    expect(new Set(refs).size).toBe(refs.length);
    // Macha no declara fuente: nada que agregar.
    const macha = bandera().representaciones.find((r: { id: string }) => r.id === 'banderas-macha');
    expect(macha.fuente ?? null).toBeNull();
    expect(refs).not.toContain(null);
    expect(symbolSourceRefs({ hitos: [{ fuentes: ['a'] }], representaciones: [{ fuente: null }, {}] })).toEqual(['a']);
    expect(symbolSourceRefs({})).toEqual([]);
  });

  it('la unidad symbol:bandera-nacional incluye 6F:S02 con su ficha y no tiene problemas', () => {
    const u = inv.byId.get('symbol:bandera-nacional')!;
    const s02 = u.content.sources.find((s: { ref: string }) => s.ref === '6F:S02');
    expect(s02?.ficha?.title).toMatch(/Día de la Bandera/);
    expect(u.problems).toEqual([]);
    // Cada fuente de los hitos sigue presente.
    for (const h of bandera().hitos) for (const f of h.fuentes) expect(u.content.sources.map((s: { ref: string }) => s.ref)).toContain(f);
  });

  it('una referencia de representación a una ficha inexistente se informa como problema', () => {
    const r = loadReview(paths.data);
    r.events.simbolos.find((s: { id: string }) => s.id === 'bandera-nacional').representaciones[0].fuente = '6F:S99';
    const u = buildInventory(r).byId.get('symbol:bandera-nacional')!;
    expect(u.problems.join(' ')).toMatch(/fuente sin ficha en el catálogo: 6F:S99/);
  });

  it('una representación sin fuente no recibe respaldo ni genera problema', () => {
    const r = loadReview(paths.data);
    const b = r.events.simbolos.find((s: { id: string }) => s.id === 'bandera-nacional');
    b.representaciones[0].fuente = null;
    const u = buildInventory(r).byId.get('symbol:bandera-nacional')!;
    expect(u.content.sources.map((s: { ref: string }) => s.ref)).not.toContain('6F:S02');
    expect(u.problems).toEqual([]);
  });

  it('efecto en el hash: cambia solo el símbolo cuya representación cambia de fuente; los demás quedan idénticos', () => {
    const r = loadReview(paths.data);
    r.events.simbolos.find((s: { id: string }) => s.id === 'bandera-nacional').representaciones[0].fuente = '6F:S03';
    const m = buildInventory(r);
    expect(m.byId.get('symbol:bandera-nacional')!.sha256).not.toBe(inv.byId.get('symbol:bandera-nacional')!.sha256);
    for (const id of symbolIds.filter((x) => x !== 'symbol:bandera-nacional')) expect(m.byId.get(id)!.sha256, id).toBe(inv.byId.get(id)!.sha256);
  });

  it('la fuente de la representación se cuenta para todos los símbolos, no solo la bandera', () => {
    const r = loadReview(paths.data);
    const himno = r.events.simbolos.find((s: { id: string }) => s.id === 'himno-nacional');
    himno.representaciones = [{ id: 'x', fecha: '1813', estado: 'prueba', descripcion: null, fuente: '6F:S06', imagenDisponible: false }];
    const before = inv.byId.get('symbol:himno-nacional')!;
    const after = buildInventory(r).byId.get('symbol:himno-nacional')!;
    expect(after.sha256).not.toBe(before.sha256);
    expect(after.content.sources.map((s: { ref: string }) => s.ref)).toContain('6F:S06');
  });

  it('citationUses (recorrido bibliográfico) incluye 6F:S02 para symbol:bandera-nacional y la inexistente aparece como referencia rota', () => {
    const uses = citationUses({ narrativeEvents: review.events });
    expect(uses.filter((u: { unit: string }) => u.unit === 'symbol:bandera-nacional').map((u: { alias: string }) => u.alias)).toContain('6F:S02');
    const bad = structuredClone(review.events);
    bad.simbolos.find((s: { id: string }) => s.id === 'bandera-nacional').representaciones[0].fuente = '6F:S99';
    const usesBad = citationUses({ narrativeEvents: bad });
    expect(usesBad.some((u: { alias: string; unit: string }) => u.alias === '6F:S99' && u.unit === 'symbol:bandera-nacional')).toBe(true);
    const bib = buildBibliography({ narrativeEvents: { fuentes: {}, events: {}, sceneEvents: {}, simbolos: bad.simbolos.slice(0, 1) } } as never);
    const all = JSON.stringify(bib);
    expect(all).toMatch(/Referencia inexistente: 6F:S99/);
  });
});
