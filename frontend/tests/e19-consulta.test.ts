/**
 * E19 · F0 — contrato temporal común: consulta por fecha/año/período, extremos tipados (null ≠ «hasta hoy»), semántica de la constatación,
 * misma fecha para todas las capas y clave temporal completa. Datos reales para las selecciones.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  CODIGOS_VISUALES, consultaDeSeleccion, consultaDirecta, consultaPorAnio, cotasDeAnio, evaluarVigencia, parseConsultaDirecta, RECORRIDO, type Extremo,
} from '../src/temporal/consulta';
import { buildScenes } from '../src/story/scenes';
import { buildUnifiedTimeline } from '../src/temporal/navigation';
import { consultaDeEntrada } from '../src/temporal/estados';
import { loadRealData } from './helpers';

const ROOT = resolve(__dirname, '..');
const TIE = JSON.parse(readFileSync(resolve(ROOT, 'public/data/estados/tiempos.json'), 'utf8'));
const data = loadRealData();
const scenes = buildScenes(data.editorial!, data.narrative!, data.narrativeGeo, data.narrativeEvents, data.narrativeCorrections, data.resources);
const entries = buildUnifiedTimeline(scenes, data);
const sceneEntry = (id: string) => entries.find((e) => e.kind === 'scene' && e.sceneId === id)!;

const doc = (lo: string, hi = lo, segun = 'x'): Extremo => ({ tipo: 'documentado', cotas: { lo, hi, precision: lo === hi ? 'dia' : 'intervalo' }, segun });

describe('consulta directa: año, mes, día y período', () => {
  it('un año es un PERÍODO de 1-I a 31-XII (no un día representativo); mes y día conservan su precisión', () => {
    expect(parseConsultaDirecta('1874')).toEqual({ desde: '1874-01-01', hasta: '1874-12-31', semantica: 'periodo' });
    expect(parseConsultaDirecta('1880-01')).toEqual({ desde: '1880-01-01', hasta: '1880-01-31', semantica: 'periodo' });
    expect(parseConsultaDirecta('1880-02')).toMatchObject({ hasta: '1880-02-29' }); // bisiesto
    expect(parseConsultaDirecta('1880-09-20')).toEqual({ desde: '1880-09-20', hasta: '1880-09-20', semantica: 'dia' });
    expect(parseConsultaDirecta('1651..1660')).toEqual({ desde: '1651-01-01', hasta: '1660-12-31', semantica: 'periodo' });
  });
  it('rechaza texto no estructurado y fechas inválidas (nunca extrae un año de una frase)', () => {
    for (const t of ['hacia 1880', '1880-13', '1880-02-30', '18800', '1874..1870']) expect(() => parseConsultaDirecta(t), t).toThrow();
  });
  it('las 511 consultas anuales 1516–2026 son períodos válidos y distintos', () => {
    const claves = new Set<string>();
    for (let y = RECORRIDO.desde; y <= RECORRIDO.hasta; y++) {
      const c = consultaPorAnio(y);
      expect(c.fecha).toMatchObject({ desde: `${y}-01-01`, hasta: `${y}-12-31`, semantica: 'periodo' });
      claves.add(c.clave);
    }
    expect(claves.size).toBe(511);
  });
});

describe('extremos tipados y vigencia', () => {
  it('fin desconocido (null) NO es «hasta hoy»: después del inicio la vigencia es posible, nunca cierta', () => {
    const v = evaluarVigencia(doc('1573-07-06'), { tipo: 'desconocido', motivo: 'continuidad_sin_clasificar' }, '1900-01-01', '1900-12-31');
    expect(v).toMatchObject({ estado: 'posible', motivo: 'fin_desconocido' });
  });
  it('una constatación documental no es la fecha del cambio: cierta hasta la constatación, posible después', () => {
    const fin: Extremo = { tipo: 'continuidad_documentada', constatacion: { lo: '1895-05-10', hi: '1895-05-10', precision: 'dia' }, segun: 'censo' };
    expect(evaluarVigencia(doc('1820-01-01'), fin, '1890-01-01', '1890-12-31').estado).toBe('cierta');
    expect(evaluarVigencia(doc('1820-01-01'), fin, '1900-01-01', '1900-12-31')).toMatchObject({ estado: 'posible', motivo: 'despues_de_la_constatacion' });
  });
  it('fuera del alcance verificado: nada se afirma después del límite', () => {
    const fin: Extremo = { tipo: 'fuera_del_alcance_verificado', limite: '1994-12-31', segun: 'catálogo' };
    expect(evaluarVigencia(doc('1862-01-01'), fin, '1990-01-01', '1990-12-31').estado).toBe('cierta');
    expect(evaluarVigencia(doc('1862-01-01'), fin, '2026-01-01', '2026-12-31')).toMatchObject({ estado: 'posible', motivo: 'fuera_del_alcance_verificado' });
  });
  it('terminación y transformación con precisión anual: transición dentro del año, fuera después; inicio anual dentro del año = inicio', () => {
    const ini = { tipo: 'documentado', cotas: { lo: '1527-05-01', hi: '1527-05-31', precision: 'mes' }, segun: 'x' } as Extremo;
    const fin = { tipo: 'documentado', cotas: cotasDeAnio(1529), segun: 'x' } as Extremo;
    expect(evaluarVigencia(ini, fin, '1526-01-01', '1526-12-31').estado).toBe('fuera');
    expect(evaluarVigencia(ini, fin, '1527-01-01', '1527-12-31')).toMatchObject({ estado: 'posible', fase: 'inicio' });
    expect(evaluarVigencia(ini, fin, '1528-01-01', '1528-12-31').estado).toBe('cierta');
    expect(evaluarVigencia(ini, fin, '1529-01-01', '1529-12-31')).toMatchObject({ estado: 'posible', fase: 'fin', motivo: 'fin_en_la_consulta' });
    expect(evaluarVigencia(ini, fin, '1530-01-01', '1530-12-31').estado).toBe('fuera');
    const traslado: Extremo = { tipo: 'transformacion', cotas: { lo: '1651-01-01', hi: '1660-12-31', precision: 'intervalo' }, en: 'ubicacion_siguiente', motivo: 'traslado', segun: 'x' };
    expect(evaluarVigencia(doc('1573-11-15'), traslado, '1655-01-01', '1655-12-31')).toMatchObject({ estado: 'posible', fase: 'fin' });
    expect(evaluarVigencia(doc('1573-11-15'), traslado, '1661-01-01', '1661-12-31').estado).toBe('fuera');
  });
  it('sin inicio documentado la vigencia es desconocida (no «desde siempre»)', () => {
    expect(evaluarVigencia({ tipo: 'desconocido', motivo: 'x' }, { tipo: 'desconocido', motivo: 'x' }, '1700-01-01', '1700-12-31').estado).toBe('desconocida');
  });
});

describe('consulta de una selección: la MISMA fecha que el resolutor administrativo; el rango narrativo es solo énfasis', () => {
  it('cada escena con estado usa su fechaDeEstado (no su rango narrativo)', () => {
    let n = 0;
    for (const s of scenes) {
      const id = `scene:${s.id}`;
      const t = TIE.entradas[id];
      if (!t || t.modo !== 'estado') continue;
      const c = consultaDeSeleccion(sceneEntry(s.id), TIE, entries);
      const r = consultaDeEntrada(id, TIE, { compilacion: 'revision' });
      expect(c.fecha && { desde: c.fecha.desde, hasta: c.fecha.hasta }, id).toEqual({ desde: r.fecha!.desde, hasta: r.fecha!.hasta });
      n++;
    }
    expect(n).toBeGreaterThan(45);
    const s05 = consultaDeSeleccion(sceneEntry('s05'), TIE, entries);
    expect(s05.fecha).toMatchObject({ desde: '1776-08-01', hasta: '1776-08-01' });
    expect(s05.enfasis.rangoNarrativo).toEqual({ desde: 1776, hasta: 1784 });
  });
  it('escenas sin estado no tienen fecha consultable y lo dicen; la portada tampoco', () => {
    expect(consultaDeSeleccion(sceneEntry('s01'), TIE, entries)).toMatchObject({ fecha: null, sinFecha: 'prehispanico_sin_politica' });
    expect(consultaDeSeleccion(null, TIE, entries)).toMatchObject({ fecha: null, sinFecha: 'portada' });
  });
  it('sin documento de fechas (público sin ese componente) usa el ancla estructurada de la selección, sin inventar días', () => {
    const c = consultaDeSeleccion(sceneEntry('s05'), null, entries);
    expect(c.origen.tipo).toBe('ancla_de_la_seleccion');
    expect(c.fecha).toMatchObject({ desde: '1776-01-01', hasta: '1776-12-31', semantica: 'incertidumbre' });
  });
  it('una consulta directa reemplaza la fecha y conserva la escena como énfasis; la clave temporal cambia con la fecha', () => {
    const a = consultaDeSeleccion(sceneEntry('s14'), TIE, entries, { fechaDirecta: '1874' });
    const b = consultaDeSeleccion(sceneEntry('s14'), TIE, entries, { fechaDirecta: '1880-01' });
    expect(a.origen.tipo).toBe('consulta_directa');
    expect(a.enfasis.sceneId).toBe('s14');
    expect(a.clave).not.toBe(b.clave);
    expect(consultaDirecta('1874').clave).not.toBe(a.clave); // el énfasis también forma parte de la clave
  });
});

describe('códigos visuales E19-VR', () => {
  it('los 21 códigos declaran capa, afirmación, no-afirmación y requisito; RD/TA/AP/LI quedan sin habilitar (no hay geometría que los respalde)', () => {
    expect(Object.keys(CODIGOS_VISUALES)).toHaveLength(21);
    for (const [k, v] of Object.entries(CODIGOS_VISUALES)) { expect(v.noAfirma, k).toBeTruthy(); expect(v.requiere, k).toBeTruthy(); }
    for (const k of ['RD', 'TA', 'AP', 'LI'] as const) expect(CODIGOS_VISUALES[k].habilitado).toBe('no_habilitado');
    expect(CODIGOS_VISUALES.SE.noAfirma).toMatch(/tamaño fijo/);
  });
});
