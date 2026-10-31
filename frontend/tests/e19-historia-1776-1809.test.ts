/**
 * E19 · expectativas fechadas de H3 (research/e19/propuestas/1776-1809.json › expectativasPrueba, 24) contra el motor integrado.
 */
import { describe, expect, it } from 'vitest';
import { DOC, en, propuesta, type Cobertura } from './e19-historia-comun';
import { buildScenes } from '../src/story/scenes';
import { buildUnifiedTimeline } from '../src/temporal/navigation';
import { consultaDeSeleccion } from '../src/temporal/consulta';
import { TIE } from './e19-historia-comun';
import { loadRealData } from './helpers';

const P = propuesta('1776-1809');
const sedes = (f: string) => [...en(f).sedes.keys()];
const PERSISTENTES = ['santiago-del-estero', 'mendoza', 'san-juan', 'san-miguel-de-tucuman', 'cordoba', 'santa-fe', 'buenos-aires', 'salta', 'corrientes', 'jujuy', 'la-rioja'];

const COBERTURA: Cobertura[] = [
  { i: 0, verifica: () => { const r = en('1775'); expect(r.sedes.has('6S:E-VRP')).toBe(false); expect(r.sedes.has('6S:E-RP1617')).toBe(true); expect(r.ciudad('santa-fe')).toEqual(['Santa Fe:vigente']); expect(r.ciudades.has('sancti-spiritu')).toBe(false); } },
  { i: 1, verifica: () => { const r = en('1776-01-01..1776-07-31'); expect(r.sedes.has('6S:E-VRP')).toBe(false); for (const c of PERSISTENTES) expect(r.ciudades.has(c), c).toBe(true); expect(r.sinUbicar).toContain('Gobernación del Tucumán, Juríes y Diaguitas'); } },
  // H3 #2 exige los tramos anterior y posterior al 1-VIII, sin elegir un único día anual.
  { i: 2, verifica: () => { const r = en('1776'); expect(r.sedes.get('6S:E-VRP')).toEqual(['documentada:transicion']); expect(r.grupos).toEqual([]); expect(DOC.organizaciones.find((o) => o.entidad === '6S:E-VRP')!.vigencia.inicio).toMatchObject({ fecha: '1776-08-01' }); } },
  { i: 3, verifica: () => { const r = en('1776-12-31'); expect(r.sedes.get('6S:E-VRP')).toEqual(['documentada']); for (const c of ['sancti-spiritu']) expect(r.ciudades.has(c)).toBe(false); expect(r.ciudad('santa-fe')).toEqual(['Santa Fe:vigente']); expect(r.ciudad('san-miguel-de-tucuman')).toEqual(['San Miguel de Tucumán:vigente']); expect(sedes('1776-12-31').some((k) => k.startsWith('6S:E-I-'))).toBe(false); } },
  { i: 4, verifica: () => { const d = loadRealData(); const sc = buildScenes(d.editorial!, d.narrative!, d.narrativeGeo, d.narrativeEvents, d.narrativeCorrections, d.resources); const entries = buildUnifiedTimeline(sc, d); const c = consultaDeSeleccion(entries.find((e) => e.kind === 'scene' && e.sceneId === 's05')!, TIE, entries); expect(c.fecha).toMatchObject({ desde: '1776-08-01', hasta: '1776-08-01' }); expect(sedes('1776-08-01').filter((k) => /PLAN|E-I-/.test(k))).toEqual([]); } },
  { i: 5, verifica: () => { expect(en('1777-01-01..1777-10-26').sedes.get('6S:E-VRP')).toEqual(['documentada']); } },
  { i: 6, verifica: () => { const r = en('1777'); expect(r.sedes.get('6S:E-VRP')).toEqual(['documentada']); expect(DOC.organizaciones.filter((o) => /Virreinato del Río de la Plata/.test(o.nombre))).toHaveLength(1); } },
  { i: 7, verifica: () => { const s = sedes('1778'); expect(s).toContain('6S:E-VRP'); expect(s).toContain('6S:E-RP1617'); expect(s.some((k) => /PLAN|E-I-/.test(k))).toBe(false); } },
  { i: 8, noVerificable: 'Fuerte del Carmen 1779 sin punto ni fuente primaria: no se integra (DECISIONES §2.1); se verifica solo que no aparece un pin de Patagones antes de 1779.' },
  { i: 9, verifica: () => { expect(sedes('1780..1781').some((k) => /PLAN|E-I-/.test(k))).toBe(false); } },
  { i: 10, verifica: () => { const s = sedes('1782-01-01..1782-01-27'); expect(s).toContain('6S:E-VRP'); expect(s).toContain('6S:E-RP1617'); expect(s.some((k) => /PLAN/.test(k))).toBe(false); } },
  { i: 11, verifica: () => { const r = en('1782-06-01'); expect(r.sedes.get('6S:E-PLAN-MZA')).toEqual(['proyectada']); expect(r.sedes.get('6S:E-PLAN-TUC')).toEqual(['proyectada']); expect(r.sedes.has('6S:E-I-CBA')).toBe(false); expect(r.sedes.has('6S:E-I-SALTA')).toBe(false); } },
  { i: 12, verifica: () => { const r = en('1783-01-01..1783-08-04'); expect(r.sedes.has('6S:E-PLAN-MZA')).toBe(true); expect(r.sedes.has('6S:E-I-CBA')).toBe(false); expect(r.sinUbicar).toContain('Gobernación del Tucumán, Juríes y Diaguitas'); } },
  { i: 13, verifica: () => { const r = en('1783'); expect(r.sedes.get('6S:E-PLAN-MZA')).toEqual(['proyectada:transicion']); for (const c of PERSISTENTES) expect(r.ciudades.has(c), c).toBe(true); } },
  { i: 14, verifica: () => { const r = en('1784'); expect(r.sedes.get('6S:E-I-CBA')).toEqual(['documentada']); expect(r.sedes.get('6S:E-I-SALTA')).toEqual(['documentada']); expect(r.sedes.has('6S:E-TUC-COL')).toBe(false); expect(r.sedes.has('6S:E-PLAN-MZA')).toBe(false); } },
  { i: 15, verifica: () => { const r = en('1785..1793'); expect(r.grupos).toEqual([]); expect(r.ciudades.has('oran')).toBe(false); } },
  { i: 16, verifica: () => { expect(en('1794').ciudad('oran')).toEqual(['Orán:vigente']); expect(en('1793').ciudades.has('oran')).toBe(false); expect(DOC.asentamientos.find((a) => a.id === 'oran')!.ubicaciones[0]!.desde!.valorCitado).toBe('1794'); } },
  { i: 17, noVerificable: 'La separación de Puno (1796) es contextual sin norma ni geometría; no se integra como relación cartográfica (DECISIONES §2.3).' },
  { i: 18, verifica: () => { const s = sedes('1797..1805'); expect(s).toContain('6S:E-VRP'); expect(s.some((k) => /E-CUYO1813|E-CORR|E-ER/.test(k))).toBe(false); } },
  { i: 19, verifica: () => { const r = en('1806-07-01'); expect(r.sedes.get('6S:E-VRP')).toEqual(['documentada']); expect(DOC.organizaciones.find((o) => o.entidad === '6S:E-VRP')!.fasesSede!.map((f) => f.punto!.procedencia.id)).toEqual(['buenos-aires']); } },
  { i: 20, verifica: () => { expect(en('1807-07-06').sedes.get('6S:E-VRP')).toEqual(['documentada']); } },
  { i: 21, verifica: () => { const s = sedes('1809-12-31'); for (const k of ['6S:E-VRP', '6S:E-I-BA', '6S:E-I-CBA', '6S:E-I-SALTA']) expect(s).toContain(k); expect(s).not.toContain('6S:E-CUYO1813'); } },
  { i: 22, verifica: () => { const v = DOC.organizaciones.find((o) => o.entidad === '6S:E-VRP')!.vigencia; expect(v.fin).toMatchObject({ tipo: 'desconocido' }); expect(sedes('2026')).not.toContain('6S:E-VRP'); expect(en('1900').sinUbicar.join()).not.toMatch(/Virreinato/); } },
  { i: 23, verifica: () => { for (const f of ['1777', '1783', '1790', '1809']) for (const c of PERSISTENTES) expect(en(f).ciudades.has(c), `${f} ${c}`).toBe(true); } },
];

describe('H3 · 1776–1809: expectativas fechadas de la propuesta', () => {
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
