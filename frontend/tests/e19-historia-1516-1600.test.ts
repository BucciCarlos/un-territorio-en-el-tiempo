/**
 * E19 · expectativas fechadas de H1 (research/e19/propuestas/1516-1600.json › expectativasPrueba, 38) contra el motor integrado.
 * Cada fila de la propuesta se cubre por su índice: se verifica, o se declara la parte no verificable en el motor y su motivo.
 */
import { describe, expect, it } from 'vitest';
import { DOC, en, propuesta, type Cobertura } from './e19-historia-comun';

const P = propuesta('1516-1600');
const ids = (fecha: string) => [...en(fecha).ciudades.keys()].sort();
const esquema = (id: string) => (DOC.expediciones ?? []).find((x) => x.id === id);
const sinU = (fecha: string) => en(fecha).sinUbicar;
const CONTINUAS = ['santiago-del-estero', 'mendoza', 'san-juan', 'san-miguel-de-tucuman', 'cordoba', 'santa-fe', 'buenos-aires', 'salta', 'corrientes', 'la-rioja', 'jujuy'];

const COBERTURA: Cobertura[] = [
  { i: 0, verifica: () => { const r = en('1516'); expect([...r.ciudades.keys()]).toEqual([]); expect(r.grupos).toEqual([]); expect(esquema('solis-1516')?.texto).toMatch(/Atlántico → estuario/); } },
  { i: 1, verifica: () => { for (const f of ['1517..1519', '1521..1525']) { const r = en(f); expect([...r.ciudades.keys()], f).toEqual([]); expect(r.sedes.size).toBe(0); expect(r.grupos).toEqual([]); } } },
  { i: 2, verifica: () => { expect(ids('1520')).toEqual([]); expect(esquema('magallanes-1520')?.texto).toMatch(/San Julián/); expect(ids('1521')).toEqual([]); } },
  { i: 3, verifica: () => { expect(ids('1526')).not.toContain('sancti-spiritu'); expect(esquema('caboto-garcia-1526-1530')?.texto).toMatch(/general/); } },
  { i: 4, verifica: () => { const c = en('1527'); expect(c.ciudad('sancti-spiritu')).toEqual(['Sancti Spíritu:vigente']); expect(DOC.asentamientos.find((a) => a.id === 'sancti-spiritu')!.ubicaciones[0]!.punto!.clase).toBe('referencia_contemporanea'); } },
  { i: 5, verifica: () => { expect(en('1528').ciudad('sancti-spiritu')).toEqual(['Sancti Spíritu:vigente']); expect(esquema('cesar-1528')).toBeUndefined(); } },
  { i: 6, verifica: () => { expect(en('1529').ciudad('sancti-spiritu')).toEqual(['Sancti Spíritu:transicion']); } },
  { i: 7, verifica: () => { const r = en('1530..1533'); expect([...r.ciudades.keys()]).toEqual([]); expect(r.sinUbicar.join()).not.toMatch(/Buenos Aires/); } },
  { i: 8, verifica: () => { const r = en('1534'); expect(r.sedes.size).toBe(0); expect(r.grupos).toEqual([]); } },
  { i: 9, verifica: () => { expect(esquema('almagro-1535-1536')?.texto).toMatch(/general/); expect(sinU('1536').join()).toMatch(/Primer asentamiento de Buenos Aires/); expect(ids('1536')).not.toContain('buenos-aires'); } },
  { i: 10, verifica: () => { expect(sinU('1537..1540').join()).toMatch(/Primer asentamiento de Buenos Aires/); expect(ids('1537..1540')).not.toContain('buenos-aires'); } },
  { i: 11, verifica: () => { expect(sinU('1541').join()).toMatch(/Primer asentamiento/); const a = DOC.asentamientos.find((x) => x.id === 'buenos-aires-1536')!; expect(a.vigencia.hasta).toBe(1541); expect((a.vigencia as { finPrecision?: string }).finPrecision).toBe('aprox'); expect(sinU('1542').join()).not.toMatch(/Primer asentamiento/); } },
  { i: 12, verifica: () => { const r = en('1542..1546'); expect([...r.ciudades.keys()]).toEqual([]); expect(r.sedes.has('6S:E-PERU')).toBe(false); expect(esquema('rojas-1543-1546')?.texto).toMatch(/Cuzco/); } },
  { i: 13, verifica: () => { expect(ids('1547..1549')).toEqual([]); } },
  { i: 14, verifica: () => { const r = en('1550'); expect(r.ciudad('santiago-del-estero')).toEqual(['El Barco I:vigente']); expect(DOC.asentamientos.find((a) => a.id === 'barco-i')!.ubicaciones[0]!.punto!.clase).toBe('region_documentada'); } },
  { i: 15, verifica: () => { const r = en('1551'); expect(r.ciudad('santiago-del-estero')).toEqual(['El Barco I:transicion', 'El Barco II:vigente']); expect(r.ciudades.size).toBe(1); expect(r.conexiones).toEqual([]); } },
  { i: 16, verifica: () => { expect(en('1552').ciudad('santiago-del-estero')).toEqual(['El Barco II:transicion', 'El Barco III:vigente']); } },
  { i: 17, verifica: () => { expect(en('1553').ciudad('santiago-del-estero')).toEqual(['El Barco III:transicion', 'Santiago del Estero:vigente']); expect(DOC.asentamientos.find((a) => a.id === 'barco-iii')!.continuidadIdentidad).toBe('debatida'); } },
  { i: 18, verifica: () => { expect(ids('1554..1560')).toEqual(['santiago-del-estero']); } },
  { i: 19, verifica: () => { const x = ids('1561'); expect(x).toContain('mendoza'); expect(x).not.toContain('san-juan'); expect(x).not.toContain('cordoba'); } },
  { i: 20, verifica: () => { expect(ids('1562')).toContain('san-juan'); expect(en('1562').sedes.has('6S:E-TUC-COL')).toBe(false); } },
  { i: 21, verifica: () => { expect(en('1563-09-01').sedes.get('6S:E-TUC-COL')).toEqual(['posible']); expect(en('1563-08-28').sedes.has('6S:E-TUC-COL')).toBe(false); } },
  { i: 22, verifica: () => { expect(ids('1564')).toEqual(['mendoza', 'san-juan', 'santiago-del-estero']); } },
  { i: 23, verifica: () => { expect(en('1565-06-01').ciudad('san-miguel-de-tucuman')).toEqual(['San Miguel (Ibatín):vigente']); } },
  { i: 24, verifica: () => { const x = ids('1572'); expect(x).toEqual(['mendoza', 'san-juan', 'san-miguel-de-tucuman', 'santiago-del-estero']); } },
  { i: 25, verifica: () => { const r = en('1573-12-01'); expect(r.ciudad('cordoba')).toEqual(['Córdoba:vigente']); expect(r.ciudad('santa-fe')).toEqual(['Santa Fe la Vieja:vigente']); expect(en('1573-09-01').ciudad('cordoba')).toEqual(['Córdoba:vigente']); } },
  { i: 26, verifica: () => { const x = ids('1574..1579'); expect(x).not.toContain('buenos-aires'); expect(x).not.toContain('salta'); expect(x).toContain('santa-fe'); } },
  { i: 27, verifica: () => { const r = en('1580-07-01'); expect(r.ciudad('buenos-aires')).toEqual(['Buenos Aires:vigente']); expect(r.sinUbicar.join()).not.toMatch(/Primer asentamiento/); } },
  { i: 28, verifica: () => { const x = ids('1581'); expect(x).toContain('buenos-aires'); expect(x).not.toContain('salta'); } },
  { i: 29, verifica: () => { expect(ids('1582-05-01')).toContain('salta'); expect(en('1582-05-01').conexiones).toContain('red-tucuman-salta'); } },
  { i: 30, verifica: () => { const x = ids('1583..1587'); for (const n of ['corrientes', 'la-rioja', 'jujuy']) expect(x).not.toContain(n); expect(x).toContain('salta'); } },
  { i: 31, verifica: () => { expect(ids('1588-05-01')).toContain('corrientes'); } },
  { i: 32, verifica: () => { const r = en('1591-12-31'); expect(r.ciudad('la-rioja')).toEqual(['La Rioja:vigente']); expect(DOC.asentamientos.find((a) => a.id === 'la-rioja')!.ubicaciones[0]!.punto!.clase).toBe('referencia_contemporanea'); expect(r.conexiones).toContain('red-tucuman-la-rioja'); } },
  { i: 33, verifica: () => { const x = ids('1592'); expect(x).toContain('la-rioja'); expect(x).not.toContain('jujuy'); } },
  { i: 34, verifica: () => { expect(ids('1593')).toContain('jujuy'); expect(ids('1592')).not.toContain('jujuy'); } },
  { i: 35, verifica: () => { const c = en('1594'); expect(c.ciudad('san-luis')).toEqual(['San Luis:vigente']); expect(DOC.asentamientos.find((a) => a.id === 'san-luis')!.ubicaciones[0]!.desde!.valorCitado).toBe('1594'); } },
  { i: 36, verifica: () => { const r = en('1595..1600'); expect([...r.ciudades.keys()].sort()).toEqual([...CONTINUAS, 'san-luis'].sort()); expect(r.ciudad('santa-fe')).toEqual(['Santa Fe la Vieja:vigente']); expect(r.ciudad('san-miguel-de-tucuman')).toEqual(['San Miguel (Ibatín):vigente']); expect(r.sedes.has('6S:E-RP1617')).toBe(false); } },
  { i: 37, verifica: () => { expect(ids('1600')).toEqual(ids('1599')); } },
];

describe('H1 · 1516–1600: expectativas fechadas de la propuesta', () => {
  it('las 38 expectativas están cubiertas una vez cada una', () => {
    expect(P.expectativasPrueba).toHaveLength(38);
    expect(COBERTURA.map((c) => c.i).sort((a, b) => a - b)).toEqual(P.expectativasPrueba.map((_: unknown, i: number) => i));
  });
  for (const c of COBERTURA) {
    const e = P.expectativasPrueba[c.i];
    if ('verifica' in c) it(`#${c.i} ${e.consulta}`, c.verifica);
    else it.skip(`#${c.i} ${e.consulta} — no verificable en el motor: ${c.noVerificable}`, () => undefined);
  }
});
