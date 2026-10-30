/**
 * E19 · expectativas fechadas de H4 (research/e19/propuestas/1810-1861.json › expectativasPrueba, 32) contra el motor integrado.
 */
import { describe, expect, it } from 'vitest';
import { DOC, en, propuesta, TIE, type Cobertura } from './e19-historia-comun';
import { acontecimientosFuturos, inicioDeAcontecimiento } from '../src/story/mapa/contexto';
import { buildScenes } from '../src/story/scenes';
import { loadRealData } from './helpers';

const P = propuesta('1810-1861');
const S = (f: string) => en(f).sedes;
const bt = (ev: string) => (DOC.acontecimientosVisuales ?? []).find((a) => a.evento === ev);
const d = loadRealData();
const escenas = buildScenes(d.editorial!, d.narrative!, d.narrativeGeo, d.narrativeEvents, d.narrativeCorrections, d.resources);
const s07 = escenas.find((s) => s.id === 's07')!;

const COBERTURA: Cobertura[] = [
  { i: 0, verifica: () => { const r = en('1810-01-01'); for (const k of ['6S:E-VRP', '6S:E-I-BA', '6S:E-I-CBA', '6S:E-I-SALTA']) expect(r.sedes.has(k), k).toBe(true); expect(r.sedes.has('6S:E-PLAN-MZA')).toBe(false); expect(r.ciudades.has('sancti-spiritu')).toBe(false); expect(r.ciudad('santa-fe')).toEqual(['Santa Fe:vigente']); } },
  { i: 1, verifica: () => { const r = en('1810'); expect(r.sedes.get('6S:E-VRP')).toEqual(['documentada:transicion']); expect(DOC.organizaciones.find((o) => o.entidad === '6S:E-VRP')!.vigencia.fin).toMatchObject({ tipo: 'desconocido' }); expect(r.grupos).toEqual([]); } },
  { i: 2, verifica: () => { expect(S('1810-05-24').get('6S:E-VRP')).toEqual(['documentada']); } },
  { i: 3, verifica: () => { const r = en('1811'); for (const k of ['6S:E-I-BA', '6S:E-I-CBA', '6S:E-I-SALTA']) expect(r.sedes.has(k)).toBe(true); expect([...r.sedes.keys()].some((k) => /E-CORR|E-SALTA1814|E-CUYO1813/.test(k))).toBe(false); } },
  { i: 4, verifica: () => { const r = en('1812'); for (const c of ['jujuy', 'salta']) expect(r.ciudades.has(c)).toBe(true); expect(r.ciudad('san-miguel-de-tucuman')).toEqual(['San Miguel de Tucumán:vigente']); const fut = acontecimientosFuturos(s07, { desde: '1812-01-01', hasta: '1812-12-31' }, TIE, null); expect(fut.has('6D:h10-san-lorenzo')).toBe(true); expect(fut.has('6D:h11-salta')).toBe(true); expect(bt('6D:h08-tucuman')).toMatchObject({ codigo: 'BT', ancla: 'tucuman', esCampoDeBatalla: false }); } },
  { i: 5, verifica: () => { expect(acontecimientosFuturos(s07, { desde: '1812-09-23', hasta: '1812-09-23' }, TIE, null).has('6D:h08-tucuman')).toBe(true); expect(inicioDeAcontecimiento('6D:h08-tucuman', undefined, TIE)).toBe('1812-09-24'); for (const f of ['1812-09-23', '1812-09-24', '1812-09-25']) expect(en(f).ciudades.has('san-miguel-de-tucuman'), f).toBe(true); } },
  { i: 6, verifica: () => { expect(bt('6D:h10-san-lorenzo')).toMatchObject({ codigo: 'BT', esCampoDeBatalla: false }); expect(bt('6D:h11-salta')!.advertencia).toMatch(/5 km/); expect(S('1813-11-28').has('6S:E-CUYO1813')).toBe(false); expect(S('1813-11-30').has('6S:E-CUYO1813')).toBe(true); expect(S('1813-12-31').has('6S:E-I-CBA')).toBe(true); } },
  { i: 7, verifica: () => { const r = en('1814'); expect(r.sedes.get('6S:E-I-SALTA')).toEqual(['documentada:transicion']); expect(r.ciudades.has('salta')).toBe(true); expect(en('1814-12-31').sedes.get('6S:E-ER')).toEqual(['posible']); } },
  { i: 8, verifica: () => { const r = en('1814-12-31'); for (const k of ['6S:E-ER', '6S:E-CORR', '6S:E-SALTA1814', '6S:E-TUC1814', '6S:E-I-BA']) expect(r.sedes.has(k), k).toBe(true); expect([...r.sedes.keys()].some((k) => /E-SL|E-LR|E-SJ/.test(k))).toBe(false); } },
  { i: 9, verifica: () => { expect(S('1815').has('6S:E-SF')).toBe(true); expect(en('1815').grupos).toEqual([]); } },
  { i: 10, verifica: () => { expect(bt('6D:h16-congreso')).toMatchObject({ codigo: 'IN', ancla: 'casa-tucuman' }); expect(en('1816-07-09').grupos).toEqual([]); } },
  { i: 11, verifica: () => { expect(bt('6D:h19-andes')).toMatchObject({ codigo: 'AC', ancla: 'mendoza' }); expect(bt('6D:h20-maipu')).toMatchObject({ codigo: 'BT', ancla: 'maipu-chile', esCampoDeBatalla: false }); expect(DOC.conexiones.every((c) => c.itinerario === 'desconocido')).toBe(true); } },
  { i: 12, verifica: () => { const s = S('1819-12-31'); for (const k of ['6S:E-CUYO1813', '6S:E-I-CBA', '6S:E-TUC1814', '6S:E-I-BA']) expect(s.has(k), k).toBe(true); for (const k of ['6S:E-SL', '6S:E-SJ', '6S:E-MZA', '6S:E-LR', '6S:E-SDE', '6S:E-CAT', '6S:E-CBA', '6S:E-BA']) expect(s.has(k), k).toBe(false); } },
  { i: 13, verifica: () => { const s = S('1820-01-01'); for (const k of ['6S:E-SL', '6S:E-SJ', '6S:E-LR', '6S:E-SDE']) expect(s.has(k), k).toBe(false); } },
  { i: 14, verifica: () => { expect(S('1820-02-25').has('6S:E-SL')).toBe(false); expect(S('1820-02-27').has('6S:E-SL')).toBe(true); expect(S('1820-03-02').has('6S:E-LR')).toBe(true); expect(S('1820-02-28').has('6S:E-LR')).toBe(false); expect(S('1820-04-28').has('6S:E-SDE')).toBe(true); } },
  { i: 15, verifica: () => { const s = S('1820-12-31'); for (const k of ['6S:E-SL', '6S:E-SJ', '6S:E-MZA', '6S:E-LR', '6S:E-SDE', '6S:E-CBA', '6S:E-BA']) expect(s.has(k), k).toBe(true); for (const k of ['6S:E-CAT', '6S:E-JUJ']) expect(s.has(k), k).toBe(false); } },
  { i: 16, verifica: () => { expect(S('1821-08-24').has('6S:E-CAT')).toBe(false); expect(S('1821-08-26').has('6S:E-CAT')).toBe(true); expect(S('1821-12-31').has('6S:E-TUC')).toBe(true); } },
  { i: 17, verifica: () => { for (const e of ['5D:tratado-cuadrilatero-1822', '5D:ley-fundamental-1825']) expect(bt(e)).toBeUndefined(); } },
  { i: 18, verifica: () => { const r = en('1826..1830'); expect(r.grupos).toEqual([]); expect(r.sedes.has('6S:E-CONF')).toBe(false); } },
  { i: 19, verifica: () => { const r = en('1831'); expect(r.sedes.has('6S:E-CONF')).toBe(false); expect(r.sinUbicar).toContain('Confederación Argentina'); expect(r.grupos).toEqual([]); } },
  { i: 20, noVerificable: 'Los tres planos de Malvinas 1833 son del catálogo de control (fuera del alcance 1862–1994) y de la ficha 6E; el mapa solo pone el acontecimiento sobre Puerto Soledad, sin relleno.' },
  { i: 21, verifica: () => { expect(S('1834-11-17').has('6S:E-JUJ')).toBe(false); expect(S('1834-12-31').has('6S:E-JUJ')).toBe(true); expect(S('1834-12-31').has('6S:E-SALTA1814')).toBe(true); } },
  { i: 22, verifica: () => { const r = en('1835..1851'); expect(r.grupos).toEqual([]); expect(r.sedes.has('6S:E-CONF')).toBe(false); } },
  { i: 23, verifica: () => { const r = en('1852-12-31'); expect(r.sedes.has('6S:E-BA-EST')).toBe(true); expect(r.sinUbicar).toContain('Confederación Argentina'); expect(r.grupos).toEqual([]); } },
  { i: 24, verifica: () => { expect(S('1853-06-01').has('6S:E-CONF')).toBe(false); } },
  { i: 25, verifica: () => { const s = S('1854-06-01'); expect(s.get('6S:E-CONF')).toEqual(['documentada']); expect(s.get('6S:E-ER-FED')).toEqual(['documentada']); expect(s.has('6S:E-BA-EST')).toBe(true); } },
  { i: 26, verifica: () => { const s = S('1855..1857'); expect(s.has('6S:E-CONF')).toBe(true); expect(s.has('6S:E-BA-EST')).toBe(true); expect(s.has('6S:E-ER-FED')).toBe(true); } },
  { i: 27, verifica: () => { expect(S('1858-12-01').has('6S:E-ER-FED')).toBe(false); expect(S('1858-12-01').get('6S:E-CONF')).toEqual(['documentada']); } },
  { i: 28, verifica: () => { expect(en('1859').grupos).toEqual([]); expect(S('1859').has('6S:E-BA-EST')).toBe(true); } },
  { i: 29, verifica: () => { expect(S('1860').get('6S:E-BA-EST')).toEqual(['documentada:transicion']); } },
  { i: 30, verifica: () => { expect(bt('6D:h30-pavon-mitre')).toMatchObject({ codigo: 'BT', ancla: 'rueda', esCampoDeBatalla: false }); expect(bt('6D:h30-pavon-mitre')!.advertencia).toMatch(/Rueda y Godoy/); } },
  // La sede de Paraná termina «en 1861 (incierto)» y la Confederación no tiene fin con día: en el año 1861 la sede está en transición y la entidad
  // conserva su fin DESCONOCIDO (no se cierra con una fecha); el Estado de Buenos Aires ya no es cierto (fase hasta 1860, H4 #29).
  { i: 31, verifica: () => { expect(S('1861').get('6S:E-CONF')).toEqual(['documentada:transicion']); expect(DOC.organizaciones.find((o) => o.entidad === '6S:E-CONF')!.vigencia.fin).toMatchObject({ tipo: 'desconocido' }); expect(S('1861-12-31').has('6S:E-BA-EST')).toBe(false); } },
];

describe('H4 · 1810–1861: expectativas fechadas de la propuesta', () => {
  it('las 32 expectativas están cubiertas una vez cada una', () => {
    expect(P.expectativasPrueba).toHaveLength(32);
    expect(COBERTURA.map((c) => c.i).sort((a, b) => a - b)).toEqual(P.expectativasPrueba.map((_: unknown, i: number) => i));
  });
  for (const c of COBERTURA) {
    const e = P.expectativasPrueba[c.i];
    if ('verifica' in c) it(`#${c.i} ${e.consulta}`, c.verifica);
    else it.skip(`#${c.i} ${e.consulta} — no verificable en el motor: ${c.noVerificable}`, () => undefined);
  }
});
