/**
 * E19 · expectativas fechadas de H5 (research/e19/propuestas/1862-1913.json › expectativasDePrueba, 32) contra el motor integrado.
 */
import { describe, expect, it } from 'vitest';
import { DOC, EST, en, propuesta, type Cobertura } from './e19-historia-comun';

const P = propuesta('1862-1913');
const X = P.expectativasDePrueba;
const PROV = ['buenos-aires', 'catamarca', 'cordoba', 'corrientes', 'entre-rios', 'jujuy', 'la-rioja', 'mendoza', 'salta', 'san-juan', 'san-luis', 'santa-fe', 'santiago-del-estero', 'tucuman'];
const TERR = ['formosa', 'misiones', 'la-pampa', 'neuquen', 'rio-negro', 'chubut', 'santa-cruz', 'tierra-del-fuego', 'chaco'];

const COBERTURA: Cobertura[] = [
  { i: 0, verifica: () => { const r = en('1862-06-01'); for (const p of PROV) expect(r.atribucion.has(p), p).toBe(true); for (const t of ['chaco', 'formosa', 'patagonia', 'ciudad-de-buenos-aires']) expect(r.atribucion.has(t), t).toBe(false); } },
  { i: 1, verifica: () => { const r = en('1862-10-14'); expect(r.estadoEntidad('chaco')).toBe('posible'); expect(r.atribucion.has('chaco')).toBe(false); expect(r.atribucion.has('cordoba')).toBe(true); } },
  { i: 2, verifica: () => { const r = en('1865-07-01'); for (const t of ['chaco', 'formosa', 'misiones', 'la-pampa', 'patagonia', 'tierra-del-fuego']) expect(r.atribucion.has(t), t).toBe(true); expect(r.condicion('chaco')).toEqual(['espacio_nacional_sin_organizar']); expect(r.atribucion.has('chubut')).toBe(false); for (const c of ['la-plata', 'resistencia', 'formosa']) expect(r.ciudades.has(c), c).toBe(false); expect(r.ciudad('colonia-galesa-chubut')).toEqual(['Colonia galesa:vigente']); } },
  { i: 3, verifica: () => { const r = en('1869-09-16'); expect(r.grupos).toHaveLength(22); expect(r.grupos).toContain('1869-chubut'); } },
  { i: 4, verifica: () => { const r = en('1872-10-05'); expect(r.condicion('chaco')).toEqual(['espacio_nacional_sin_organizar']); expect(r.grupos).toContain('1869-chaco'); } },
  { i: 5, verifica: () => { const r = en('1872-10-15'); expect(r.estadoEntidad('chaco')).toBe('posible'); expect(r.atribucion.has('chaco')).toBe(false); } },
  { i: 6, verifica: () => { const r = en('1874-01-01'); expect(r.condicion('chaco')).toEqual(['territorio_nacional']); expect(r.grupos).toContain('1869-chaco'); expect(r.atribucion.has('patagonia')).toBe(true); for (const p of PROV) expect(r.atribucion.has(p), p).toBe(true); } },
  { i: 7, verifica: () => { const r = en('1878-10-10'); expect(r.estadoEntidad('patagonia')).toBe('posible'); expect(r.atribucion.has('patagonia')).toBe(false); } },
  { i: 8, verifica: () => { const r = en('1880-01-01'); expect(r.grupos).toHaveLength(20); expect(r.grupos).not.toContain('1869-patagonia'); for (const t of ['ciudad-de-buenos-aires', 'neuquen', 'rio-negro', 'santa-cruz', 'los-andes']) expect(r.atribucion.has(t), t).toBe(false); expect(r.motivo('patagonia')).toBe('estado_sin_geometria'); expect(r.sedes.get('E19:sede-patagonia')).toEqual(['posible']); } },
  { i: 9, verifica: () => { const r = en('1880-09-19'); expect(r.grupos).toContain('1869-buenos-aires'); expect(r.atribucion.has('ciudad-de-buenos-aires')).toBe(false); } },
  { i: 10, verifica: () => { const r = en('1881-01-01'); expect(r.estadoEntidad('ciudad-de-buenos-aires')).toBe('posible'); expect(r.grupos).toContain('1869-buenos-aires'); expect(r.grupos).not.toContain('1895-ciudad-de-buenos-aires'); } },
  { i: 11, verifica: () => { expect(en('1881-07-22').grupos).toContain('1869-tierra-del-fuego'); expect(en('1881-07-23').grupos).toContain('1869-tierra-del-fuego'); } },
  { i: 12, verifica: () => { expect(en('1881-12-19').grupos).toContain('1869-corrientes'); expect(en('1881-12-20').grupos).toContain('1869-corrientes'); const g = EST.estados.find((s: any) => s.id === 'E-corrientes-1').geometria.find((x: any) => x.grupo === '1869-corrientes'); expect(g.aplicabilidad.tramos[0].certezaEspacial).toBe('baja'); } },
  { i: 13, verifica: () => { const r = en('1884-09-30'); for (const t of ['formosa', 'misiones', 'la-pampa', 'tierra-del-fuego']) { expect(r.condicion(t), t).toEqual(['espacio_nacional_sin_organizar']); expect(r.atribucion.has(t), t).toBe(true); } expect(r.atribucion.has('patagonia')).toBe(false); expect(r.condicion('chaco')).toEqual(['territorio_nacional']); } },
  { i: 14, verifica: () => { const r = en('1884-10-08'); for (const t of TERR.filter((x) => x !== 'chaco')) expect(r.estadoEntidad(t), t).toBe('posible'); for (const t of TERR.filter((x) => x !== 'chaco')) expect(r.atribucion.has(t), t).toBe(false); } },
  { i: 15, verifica: () => { const r = en('1884-10-17'); for (const t of TERR) expect(r.atribucion.has(t), t).toBe(true); expect(r.grupos.some((g) => g === '1869-patagonia' || g === '1869-chubut')).toBe(false); expect(en('1884-10-17').sedes.has('E19:sede-chaco')).toBe(false); expect(DOC.organizaciones.find((o) => o.entidad === 'E19:sede-chaco')!.fasesSede!.find((f) => f.punto!.procedencia.id === 'georef:22140060')!.inicio.fecha).toBe('1884-11-25'); } },
  // Desde 1884-10-16 el portador es 1895 y la forma de Buenos Aires que H5 declara hasta 1888-02-10 es la de 1869: sin mosaico, Buenos Aires queda
  // sin forma con motivo «aplicable en otro portador» (y su sede, si corresponde); la Capital sigue sin polígono.
  { i: 16, verifica: () => { const r = en('1887-12-31'); expect(r.atribucion.has('ciudad-de-buenos-aires')).toBe(false); expect(r.portador?.corte).toBe(1895); expect(r.motivo('buenos-aires')).toBe('aplicable_en_otro_portador'); } },
  // H5 espera la Capital con forma 1895 desde 1888-03-01; el catálogo no tiene la fecha de la cesión de 1880 (cota superior 1895-05-10): la Capital sigue
  // «posible» y NO se dibuja; Buenos Aires usa ya la forma 1895 sin la ciudad. Divergencia documentada (DECISIONES §3.3).
  { i: 17, verifica: () => { const r = en('1888-03-01'); expect(r.grupos).toContain('1895-buenos-aires'); expect(r.grupos).not.toContain('1869-buenos-aires'); expect(r.estadoEntidad('ciudad-de-buenos-aires')).toBe('posible'); } },
  { i: 18, verifica: () => { const r = en('1895-05-10'); expect(r.atribucion.has('ciudad-de-buenos-aires')).toBe(true); for (const t of TERR) expect(r.atribucion.has(t), t).toBe(true); expect(r.atribucion.has('puna')).toBe(true); expect(r.atribucion.has('los-andes')).toBe(false); } },
  { i: 19, verifica: () => { const r = en('1899-12-31'); expect(r.atribucion.has('puna')).toBe(true); expect(r.condicion('los-andes')).toEqual([]); } },
  { i: 20, verifica: () => { const r = en('1900-01-12'); expect(r.estadoEntidad('los-andes')).toBe('posible'); expect(r.atribucion.has('los-andes')).toBe(false); } },
  { i: 21, verifica: () => { const r = en('1905-06-01'); for (const t of TERR) expect(r.atribucion.has(t), t).toBe(true); expect(r.atribucion.has('ciudad-de-buenos-aires')).toBe(true); expect(r.atribucion.has('los-andes')).toBe(false); expect(r.motivo('los-andes')).toBe('estado_sin_geometria'); } },
  { i: 22, verifica: () => { const r = en('1913-12-31'); expect(r.portador?.corte).toBe(1895); expect(r.condicion('zona-militar-comodoro-rivadavia')).toEqual([]); } },
  { i: 23, verifica: () => { expect(en('1879-04-07').ciudades.has('formosa')).toBe(false); expect(en('1879-04-08').ciudades.has('formosa')).toBe(true); } },
  { i: 24, verifica: () => { expect(en('1878-02-01').ciudades.has('resistencia')).toBe(false); expect(en('1878-02-02').ciudades.has('resistencia')).toBe(true); expect(en('1884-11-24').sedes.has('E19:sede-chaco')).toBe(false); } },
  { i: 25, verifica: () => { expect(en('1882-11-18').ciudades.has('la-plata')).toBe(false); expect(en('1882-11-19').ciudades.has('la-plata')).toBe(true); expect(DOC.organizaciones.find((o) => o.entidad === '6S:E-BA')!.fasesSede!.find((f) => f.punto!.procedencia.id === 'georef:06441030')!.estado).toBe('posible'); } },
  { i: 26, verifica: () => { const s = en('1883-06-01').sedes.get('6S:E-ER') ?? []; expect(s.every((x) => x.startsWith('posible'))).toBe(true); const f = DOC.organizaciones.find((o) => o.entidad === '6S:E-ER')!.fasesSede!; expect(f.find((x) => x.punto!.procedencia.id === 'georef:30084160')!.inicio).toMatchObject({ anio: 1883, precision: 'anio' }); } },
  { i: 27, verifica: () => { expect(en('1892-04-21').ciudades.has('santa-rosa-de-toay')).toBe(false); expect(en('1892-04-22').ciudades.has('santa-rosa-de-toay')).toBe(true); expect(DOC.organizaciones.find((o) => o.entidad === 'E19:sede-la-pampa')!.fasesSede!.find((f) => f.punto!.procedencia.id === 'georef:42021020')!.inicio.anio).toBe(1900); } },
  { i: 28, noVerificable: 'La sede del gobierno nacional (Ley 19) y el episodio de Belgrano son fichas, no una organización cartográfica integrada; se verifica en #10 que no se dibuja la Capital con forma.' },
  { i: 29, verifica: () => { for (const s of EST.estados) for (const g of s.geometria) { expect(g.fronteraAcreditada).toBe(false); expect(g.naturaleza).toBe('retrospectiva_censal'); } } },
  { i: 30, verifica: () => { for (const f of ['1878-10-11', '1880-01-01', '1884-10-15']) { const r = en(f); expect(r.atribucion.has('patagonia'), f).toBe(false); expect(r.grupos).not.toContain('1869-patagonia'); } expect(en('1880-01-01').motivo('patagonia')).toBe('estado_sin_geometria'); } },
  { i: 31, verifica: () => { const t = JSON.stringify(DOC) + JSON.stringify(EST.estados.map((s: any) => s.geometria)); expect(t).not.toMatch(/h32-conquista|ley-947|scene:s13/); } },
];

describe('H5 · 1862–1913: expectativas fechadas de la propuesta', () => {
  it('las 32 expectativas están cubiertas una vez cada una', () => {
    expect(X).toHaveLength(32);
    expect(COBERTURA.map((c) => c.i).sort((a, b) => a - b)).toEqual(X.map((_: unknown, i: number) => i));
  });
  for (const c of COBERTURA) {
    const e = X[c.i];
    if ('verifica' in c) it(`#${c.i} ${e.consulta ?? e.fecha}`, c.verifica);
    else it.skip(`#${c.i} ${e.consulta ?? e.fecha} — no verificable en el motor: ${c.noVerificable}`, () => undefined);
  }
});
