/**
 * E19 · expectativas fechadas de H6 (research/e19/propuestas/1914-2026.json › expectativasPrueba, 37) contra el motor integrado.
 * El portador 1914 sigue DESHABILITADO por decisión del autor (invariante «cortes_habilitados»): Los Andes queda sin geometría validada, con motivo.
 */
import { describe, expect, it } from 'vitest';
import { EST, en, propuesta, type Cobertura } from './e19-historia-comun';

const P = propuesta('1914-2026');
const X = P.expectativasPrueba;
const TERR = ['chaco', 'formosa', 'misiones', 'la-pampa', 'neuquen', 'rio-negro', 'chubut', 'santa-cruz', 'tierra-del-fuego'];

const COBERTURA: Cobertura[] = [
  { i: 0, verifica: () => { const r = en('1914-06-01'); expect(r.estadoEntidad('los-andes')).toBe('cierta'); expect(r.motivo('los-andes')).toBe('estado_sin_geometria'); for (const t of TERR) expect(r.condicion(t), t).toEqual(['territorio_nacional']); expect(r.condicion('zona-militar-comodoro-rivadavia')).toEqual([]); expect(r.grupos).not.toContain('1895-puna'); expect(r.portador?.corte).not.toBe(1914); } },
  { i: 1, verifica: () => { const r = en('1930'); expect(r.portador?.corte).toBe(1895); expect(r.ciudades.size).toBeGreaterThan(10); expect(r.motivo('los-andes')).toBe('estado_sin_geometria'); } },
  { i: 2, verifica: () => { const r = en('1943-09-25'); expect(r.estadoEntidad('los-andes')).toBe('posible'); for (const p of ['jujuy', 'salta', 'catamarca']) expect(r.condicion(p), p).toContain('provincia'); } },
  { i: 3, verifica: () => { const r = en('1943-10-15'); expect(r.condicion('los-andes')).toEqual([]); expect(r.condicion('zona-militar-comodoro-rivadavia')).toEqual([]); expect(r.grupos.some((g) => /zona-militar|los-andes/.test(g))).toBe(false); } },
  { i: 4, verifica: () => { expect(en('1944-06-01').estadoEntidad('zona-militar-comodoro-rivadavia')).toBe('posible'); } },
  { i: 5, verifica: () => { const r = en('1944-08-15'); expect(r.estadoEntidad('zona-militar-comodoro-rivadavia')).toBe('cierta'); expect(r.atribucion.has('zona-militar-comodoro-rivadavia')).toBe(false); } },
  { i: 6, verifica: () => { const r = en('1946'); expect(r.grupos).toContain('1947-zona-militar-comodoro-rivadavia'); expect(r.portador).toMatchObject({ corte: 1947, uso: 'referencia_condicionada' }); expect(r.atribucion.has('chubut')).toBe(true); } },
  { i: 7, verifica: () => { const r = en('1947-04-19..1947-05-12'); expect(r.portador).toMatchObject({ corte: 1947, uso: 'observacion_exacta' }); expect(r.grupos).toHaveLength(26); } },
  { i: 8, verifica: () => { const r = en('1950-06-01'); expect(r.estadoEntidad('zona-militar-comodoro-rivadavia')).toBe('posible'); expect(r.atribucion.has('zona-militar-comodoro-rivadavia')).toBe(false); } },
  { i: 9, verifica: () => { const r = en('1951-07-25'); expect(r.estadoEntidad('chaco')).toBe('posible'); expect(r.estadoEntidad('la-pampa')).toBe('posible'); } },
  { i: 10, verifica: () => { const r = en('1952'); expect(r.condicion('chaco')).toEqual(['provincia']); expect(r.condicion('la-pampa')).toEqual(['provincia']); expect(r.condicion('misiones')).toEqual(['territorio_nacional']); expect(r.grupos).not.toContain('1947-chaco'); /* sin forma de territorio «por inercia» */ } },
  { i: 11, verifica: () => { expect(en('1953-12-20').estadoEntidad('misiones')).toBe('posible'); } },
  { i: 12, verifica: () => { const r = en('1954-06-01'); expect(r.condicion('misiones')).toEqual(['provincia']); expect(r.grupos).not.toContain('1947-misiones'); } },
  { i: 13, verifica: () => { const r = en('1955-06-20'); for (const t of ['formosa', 'neuquen', 'rio-negro']) expect(r.estadoEntidad(t), t).toBe('posible'); } },
  { i: 14, verifica: () => { const r = en('1955-07-10'); for (const t of ['formosa', 'neuquen', 'rio-negro']) expect(r.condicion(t), t).toEqual(['provincia']); expect(r.estadoEntidad('zona-militar-comodoro-rivadavia')).toBe('posible'); for (const s of ['E19:sede-formosa', 'E19:sede-neuquen', 'E19:sede-rio-negro', 'E19:sede-chubut', 'E19:sede-santa-cruz']) if (!r.atribucion.has(s.replace('E19:sede-', ''))) expect(r.sedes.get(s), s).toEqual(['documentada']); } },
  { i: 15, verifica: () => { const r = en('1956-01-15'); expect(r.atribucion.has('tierra-del-fuego')).toBe(false); } },
  { i: 16, verifica: () => { const r = en('1957-01-20'); expect(r.atribucion.has('tierra-del-fuego')).toBe(false); expect(r.estadoEntidad('santa-cruz')).toBe('posible'); } },
  { i: 17, verifica: () => { const r = en('1957-03-25'); expect(r.condicion('tierra-del-fuego')).toEqual(['territorio_nacional']); expect(r.condicion('antartida-islas')).toEqual(['espacio_atribuido_por_norma']); } },
  { i: 18, verifica: () => { const r = en('1960'); expect(r.portador?.corte).toBe(1960); expect(r.condicion('zona-militar-comodoro-rivadavia')).toEqual([]); expect(r.grupos).not.toContain('1947-chubut'); } },
  { i: 19, verifica: () => { for (const f of ['1970', '1980']) expect(en(f).portador, f).toMatchObject({ corte: 1960, uso: 'referencia_condicionada' }); } },
  { i: 20, noVerificable: 'Planos de control de 1982 (administración de facto, reclamación, atribución): están en el catálogo como control con fuentes y en las fichas 6E; la consulta directa no reemplaza la supresión de las entradas de la guerra, que se prueba en e4-atlas (malvinas-07).' },
  { i: 21, noVerificable: 'Fin del control en Georgias del Sur (1982-04-25): ficha 6E sin geometría integrada.' },
  { i: 22, noVerificable: '«Control en disputa» propuesto sin geometría: no se integra un indicador nuevo en esta tanda (DECISIONES §3.6).' },
  { i: 23, verifica: () => { const supr = Object.values<any>(require('../public/data/estados/tiempos.json').entradas).filter((t) => t.geometria === 'suprimida'); expect(supr).toHaveLength(19); } },
  { i: 24, noVerificable: 'Ausencia de 6E:p1983 en el paquete público: la verifican las pruebas de publicación (e19-publico-*, publico-e7p3).' },
  { i: 25, noVerificable: 'Acontecimientos diplomáticos TX: fichas sin geometría (sin cambio de estado en el catálogo, comprobado en #26–#27).' },
  { i: 26, verifica: () => { expect(en('1990-05-12').estadoEntidad('tierra-del-fuego')).toBe('posible'); } },
  { i: 27, verifica: () => { const r = en('1991-05-15'); expect(r.portador).toMatchObject({ corte: 1991, uso: 'observacion_exacta' }); expect(r.grupos).toHaveLength(25); expect(r.condicion('tierra-del-fuego')).toEqual(['provincia']); } },
  { i: 28, verifica: () => { expect(en('1994-08-30').estadoEntidad('ciudad-de-buenos-aires')).toBe('posible'); } },
  { i: 29, verifica: () => { const r = en('1995-01-01'); expect(r.portador).toBeNull(); expect(r.grupos).toEqual([]); expect(r.sedes.size).toBe(0); } },
  { i: 30, verifica: () => { for (const f of ['2001', '2010']) { const r = en(f); expect(r.portador, f).toBeNull(); expect(r.sedes.size).toBe(0); } } },
  { i: 31, verifica: () => { expect(EST.estados.some((s: any) => s.id === 'E-antartida-islas-4')).toBe(false); } },
  { i: 32, noVerificable: 'Consulta isleña de 2013: ficha TX sin geometría.' },
  { i: 33, noVerificable: 'Agenda bilateral 2024 y observación INAI fechada: fichas TX y tabla provincial (capa propia), sin territorio.' },
  { i: 34, verifica: () => { const r = en('2026'); expect(r.portador).toBeNull(); expect(r.grupos).toEqual([]); expect(r.sedes.size).toBe(0); expect(r.ciudades.size).toBeGreaterThan(10); } },
  { i: 35, verifica: () => { for (const f of ['1914', '1930', '1946', '1952', '1957', '1975', '1990', '1994']) { const r = en(f); const sinForma = [...new Set(EST.estados.map((s: any) => s.entidad))].filter((e) => r.estadoEntidad(e as string) && !r.atribucion.has(e as string)); for (const e of sinForma) expect(r.motivo(e as string), `${f} ${e}`).toBeTruthy(); } } },
  { i: 36, noVerificable: 'Ausencia de las retenciones en el paquete público, índices, relaciones y red: pruebas de publicación (e19-publico-*); el motor no publica nada.' },
];

describe('H6 · 1914–2026: expectativas fechadas de la propuesta', () => {
  it('las 37 expectativas están cubiertas una vez cada una', () => {
    expect(X).toHaveLength(37);
    expect(COBERTURA.map((c) => c.i).sort((a, b) => a - b)).toEqual(X.map((_: unknown, i: number) => i));
  });
  for (const c of COBERTURA) {
    const e = X[c.i];
    if ('verifica' in c) it(`#${c.i} ${e.consulta}`, c.verifica);
    else it.skip(`#${c.i} ${e.consulta} — no verificable en el motor: ${c.noVerificable}`, () => undefined);
  }
});
