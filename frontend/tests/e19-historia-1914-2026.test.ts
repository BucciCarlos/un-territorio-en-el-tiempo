/**
 * E19 · expectativas fechadas de H6 (research/e19/propuestas/1914-2026.json › expectativasPrueba, 37) contra el motor integrado.
 * El portador 1914 sigue DESHABILITADO por decisión del autor (invariante «cortes_habilitados»): Los Andes queda sin geometría validada, con motivo.
 */
import { describe, expect, it } from 'vitest';
import { EST, TIE, en, propuesta, type Cobertura } from './e19-historia-comun';

import { consultaDirecta } from '../src/temporal/consulta';
import { consultarTemporal, prepararDocumentos } from '../src/temporal/estadoAtlas';

const P = propuesta('1914-2026');
const X = P.expectativasPrueba;
// TX se verifica en sus registros documentales, sin exigir geometría al motor.
const FICHAS = require('../public/data/narrative/eventos.json').events;
const LUGARES = require('../public/data/localizaciones/catalogo.json').places;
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
  { i: 20, verifica: () => {
    // F6A unificó la supresión directa; esta omisión técnica ya no corresponde.
    const r = consultarTemporal(consultaDirecta('1982'), null, prepararDocumentos(EST, TIE), 'revision', 'parcial-v1')!;
    expect(r.resultado.consulta.geometria).toBe('suprimida');
    expect(r.resultado.parcial!.grupos.some(g=>g.entidad==='antartida-islas')).toBe(false);
    expect(r.resultado.parcial!.grupos.some(g=>g.entidad==='cordoba')).toBe(true);
    expect(r.control.map((c) => c.control.agente)).toEqual(['Reino Unido', 'Argentina', 'Reino Unido']);
    expect(r.control[1]!.control).toMatchObject({ desde: { tipo: 'dia', valor: '1982-04-02' }, hasta: { tipo: 'dia', valor: '1982-06-14' } });
    expect(r.entidades.find((e) => e.entidad === 'antartida-islas')!.estados.length).toBeGreaterThan(0);
  } },
  { i: 21, noVerificable: 'Fin del control en Georgias del Sur (1982-04-25): ficha 6E sin geometría integrada.' },
  { i: 22, noVerificable: '«Control en disputa» propuesto sin geometría: no se integra un indicador nuevo en esta tanda (DECISIONES §3.6).' },
  { i: 23, verifica: () => { const supr = Object.values<any>(require('../public/data/estados/tiempos.json').entradas).filter((t) => t.geometria === 'suprimida'); expect(supr).toHaveLength(19); } },
  { i: 24, noVerificable: 'Ausencia de 6E:p1983 en el paquete público: la verifican las pruebas de publicación (e19-publico-*, publico-e7p3).' },
  { i: 25, verifica: () => {
    for (const [key, fecha, anterior] of [['6E:p1989', '1989-10-19', '1989-10-18'], ['6E:p1990', '1990-02-15', '1990-02-14']]) {
      const e = FICHAS[key!];
      expect(e.date).toBe(fecha);
      expect(e.kind).toBe('acuerdo_diplomatico');
      expect(e.sources.length).toBeGreaterThan(0);
      expect(e.cobertura).toMatchObject({ clase: 'sin_respaldo', localizaciones: [] });
      const condicion = en(fecha!).condicion('antartida-islas');
      expect(condicion.length).toBeGreaterThan(0);
      expect(condicion).toEqual(en(anterior!).condicion('antartida-islas'));
    }
  } },
  { i: 26, verifica: () => { expect(en('1990-05-12').estadoEntidad('tierra-del-fuego')).toBe('posible'); } },
  { i: 27, verifica: () => { const r = en('1991-05-15'); expect(r.portador).toMatchObject({ corte: 1991, uso: 'observacion_exacta' }); expect(r.grupos).toHaveLength(25); expect(r.condicion('tierra-del-fuego')).toEqual(['provincia']); } },
  { i: 28, verifica: () => { expect(en('1994-08-30').estadoEntidad('ciudad-de-buenos-aires')).toBe('posible'); } },
  { i: 29, verifica: () => { const r = en('1995-01-01'); expect(r.portador).toBeNull(); expect(r.grupos).toEqual([]); expect(r.sedes.size).toBe(0); } },
  { i: 30, verifica: () => { for (const f of ['2001', '2010']) { const r = en(f); expect(r.portador, f).toBeNull(); expect(r.sedes.size).toBe(0); } } },
  { i: 31, verifica: () => { expect(EST.estados.some((s: any) => s.id === 'E-antartida-islas-4')).toBe(false); } },
  { i: 32, verifica: () => {
    const e = FICHAS['6E:p2013'];
    expect(e.date).toBe('2013-03-10 – 2013-03-11');
    expect(e.kind).toBe('hecho_y_posiciones');
    expect(e.sources.map((s: { ref: string }) => s.ref)).toEqual(expect.arrayContaining(['6E:UK-2013', '6E:AR-2013']));
    expect(e.consequence).toMatch(/no cerraron la disputa/);
    expect(e.cobertura).toBeNull();
    expect(en('2013-03-10..2013-03-11').grupos).toEqual([]);
  } },
  { i: 33, verifica: () => {
    const e = FICHAS['6E:p2024'];
    expect(e.date).toBe('2024-09-24');
    expect(e.kind).toBe('acuerdo_diplomatico');
    expect(e.cobertura.localizaciones).toEqual([]);
    expect(e.context).toMatch(/fórmula de soberanía de 1989/);
    const p = LUGARES.find((x: { id: string }) => x.id === 'lugar-ind-inai-resumen');
    expect(p.references).toEqual([]);
    expect(p.indigenous.aggregate.datasetDate).toBe('2024-02-23');
    expect(p.indigenous.protection.policy).toBe('resumen_provincial_sin_centroides');
    expect(p.indigenous.periods[0]).toMatchObject({ start: 2024, end: 2024, scale: 'CE', verified: true });
    expect(p.indigenous.periods[0].meaning).toMatch(/no es la fecha de origen/);
    expect(p.indigenous.periods[0].meaning).toMatch(/ni expresa su situación actual/);
    expect(en('2024-09-24').grupos).toEqual([]);
  } },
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
