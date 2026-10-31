/**
 * E19 · expectativas fechadas de H2 (research/e19/propuestas/1601-1775.json › expectativasPrueba, 24) contra el motor integrado.
 */
import { describe, expect, it } from 'vitest';
import { DOC, en, propuesta, type Cobertura } from './e19-historia-comun';

const P = propuesta('1601-1775');
const ids = (fecha: string) => [...en(fecha).ciudades.keys()].sort();
const H1 = ['santiago-del-estero', 'mendoza', 'san-juan', 'san-miguel-de-tucuman', 'cordoba', 'santa-fe', 'buenos-aires', 'salta', 'corrientes', 'la-rioja', 'jujuy'];

const COBERTURA: Cobertura[] = [
  { i: 0, verifica: () => { const r = en('1601-01-01'); for (const c of H1) expect(r.ciudades.has(c), c).toBe(true); for (const c of ['sancti-spiritu', 'catamarca']) expect(r.ciudades.has(c)).toBe(false); expect(r.ciudad('santiago-del-estero')).toEqual(['Santiago del Estero:vigente']); expect(r.sedes.has('6S:E-RP1617')).toBe(false); expect(r.sedes.has('6S:E-I-BA')).toBe(false); } },
  // H2 #1 exige transición desde el 16-XII dentro del año completo; no vigencia uniforme.
  { i: 1, verifica: () => { const r = en('1617'); for (const c of ['buenos-aires', 'santa-fe', 'corrientes']) expect(r.ciudades.has(c), c).toBe(true); expect(r.sedes.get('6S:E-RP1617')).toEqual(['documentada:transicion']); expect(en('1617-12-15').sedes.has('6S:E-RP1617')).toBe(false); } },
  { i: 2, verifica: () => { const r = en('1618..1650'); expect(r.ciudad('santa-fe')).toEqual(['Santa Fe la Vieja:vigente']); expect(r.sedes.get('6S:E-RP1617')).toEqual(['documentada']); expect(r.ciudad('san-miguel-de-tucuman')).toEqual(['San Miguel (Ibatín):vigente']); expect(r.sedes.get('6S:E-TUC-COL')).toEqual(['posible']); } },
  { i: 3, verifica: () => { expect(en('1650-12-31').ciudad('santa-fe')).toEqual(['Santa Fe la Vieja:vigente']); } },
  { i: 4, verifica: () => { const r = en('1651'); expect(r.ciudad('santa-fe')).toEqual(['Santa Fe la Vieja:transicion', 'Santa Fe:vigente']); expect(r.ciudades.size).toBe(ids('1650').length); } },
  { i: 5, verifica: () => { expect(en('1655').ciudad('santa-fe')).toEqual(['Santa Fe la Vieja:transicion', 'Santa Fe:vigente']); expect(DOC.conexiones.find((c) => c.id === 'traslado-santa-fe')!.itinerario).toBe('desconocido'); } },
  { i: 6, verifica: () => { expect(en('1660').ciudad('santa-fe')).toEqual(['Santa Fe la Vieja:transicion', 'Santa Fe:vigente']); } },
  { i: 7, verifica: () => { expect(en('1661').ciudad('santa-fe')).toEqual(['Santa Fe:vigente']); } },
  { i: 8, noVerificable: 'Audiencia de Buenos Aires (AUD-BA-1661) quedó «propuesto_no_integrado» y no se integra (DECISIONES §2.2): sin ficha ni sede en el mapa.' },
  { i: 9, noVerificable: 'Ídem: la Audiencia de Buenos Aires 1663–1672 no se integra; solo se verifica que no aparece un polígono jurisdiccional (ninguna atribución antes de 1862).' },
  { i: 10, verifica: () => { expect(en('1673').grupos).toEqual([]); expect(en('1673').sedes.has('AUD-BA-1661')).toBe(false); } },
  { i: 11, verifica: () => { const r = en('1666..1667'); expect(r.grupos).toEqual([]); expect(DOC.asentamientos.some((a) => a.id === 'reduccion-quilmes')).toBe(false); } },
  { i: 12, verifica: () => { expect(ids('1682')).not.toContain('catamarca'); } },
  { i: 13, verifica: () => { expect(en('1683').ciudad('catamarca')).toEqual(['Catamarca:vigente']); expect(DOC.asentamientos.find((a) => a.id === 'catamarca')!.ubicaciones[0]!.punto!.procedencia.id).toBe('georef:10049030'); } },
  { i: 14, verifica: () => { expect(en('1684').ciudad('san-miguel-de-tucuman')).toEqual(['San Miguel (Ibatín):vigente']); } },
  { i: 15, verifica: () => { expect(en('1685').ciudad('san-miguel-de-tucuman')).toEqual(['San Miguel (Ibatín):transicion', 'San Miguel de Tucumán:vigente']); } },
  { i: 16, verifica: () => { expect(en('1686').ciudad('san-miguel-de-tucuman')).toEqual(['San Miguel de Tucumán:vigente']); } },
  { i: 17, verifica: () => { expect(en('1691').sinUbicar).toContain('Esteco'); expect(en('1693').sinUbicar).not.toContain('Esteco'); expect(DOC.asentamientos.find((a) => a.id === 'esteco')!.ubicaciones).toEqual([]); } },
  { i: 18, verifica: () => { expect(en('1700').sedes.get('6S:E-TUC-COL')!.every((x) => x.startsWith('posible'))).toBe(true); } },
  { i: 19, noVerificable: 'Montevideo (Wikidata, fuera del país actual) no se integra (DECISIONES §2.1); no aparece como ciudad en ninguna fecha.' },
  { i: 20, verifica: () => { const r = en('1750'); expect(r.sedes.has('6S:E-RP1617')).toBe(true); expect(r.sedes.has('6S:E-TUC-COL')).toBe(true); expect(r.sedes.has('6S:E-VRP')).toBe(false); expect(r.ciudades.has('catamarca')).toBe(true); expect([...r.sedes.keys()].some((k) => k.startsWith('6S:E-I-'))).toBe(false); } },
  { i: 21, verifica: () => { const r = en('1767'); expect(r.grupos).toEqual([]); expect(r.sedes.size).toBeGreaterThan(0); /* San Ignacio Miní y Santa Ana siguen en su capa propia (catálogo indígena), sin áreas */ } },
  { i: 22, verifica: () => { const r = en('1775-12-31'); expect(r.sedes.has('6S:E-RP1617')).toBe(true); expect(r.sedes.get('6S:E-TUC-COL')).toEqual(['posible']); expect(r.sedes.has('6S:E-VRP')).toBe(false); expect(en('1776-01-01').sedes.has('6S:E-TUC-COL')).toBe(false); /* H3: sede desconocida 1776–1783: no se extiende */ } },
  { i: 23, verifica: () => { const r = en('1776-01-01'); expect(r.ciudad('santa-fe')).toEqual(['Santa Fe:vigente']); expect(r.ciudades.has('sancti-spiritu')).toBe(false); } },
];

describe('H2 · 1601–1775: expectativas fechadas de la propuesta', () => {
  it('las 24 expectativas están cubiertas una vez cada una', () => {
    expect(P.expectativasPrueba).toHaveLength(24);
    expect(COBERTURA.map((c) => c.i).sort((a, b) => a - b)).toEqual(P.expectativasPrueba.map((_: unknown, i: number) => i));
  });
  for (const c of COBERTURA) {
    const e = P.expectativasPrueba[c.i];
    if ('verifica' in c) it(`#${c.i} ${e.consulta}`, c.verifica);
    else it.skip(`#${c.i} ${e.consulta} — no verificable en el motor: ${c.noVerificable}`, () => undefined);
  }
});
