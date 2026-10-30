/**
 * E19 · F2 — motor administrativo por entidad (contrato parcial versionado `parcial-v1`) y piloto D 1869–1895.
 * Las expectativas se derivan de E19-P (diagnóstico 1869–1880) y de los datos (cambios del catálogo y líneas compartidas del archivo de atribución),
 * no de la salida del resolutor.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CONDICIONES_PARCIAL_V1, indexarCatalogo, resolverEstado, type ConsultaEstado, type ResultadoEstado } from '../src/temporal/estados';
import { consultarEntrada, consultarTemporal, prepararDocumentos } from '../src/temporal/estadoAtlas';
import { consultaDirecta } from '../src/temporal/consulta';
import { arcosDibujables } from '../src/map/attributionPaths';
import { aplicabilidadDeGrupo } from '../scripts/lib/estados.mjs';

const ROOT = resolve(__dirname, '..');
const json = (p: string) => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8'));
const EST = json('public/data/estados/estados.json');
const TIE = json('public/data/estados/tiempos.json');
const JUR = json('content/jurisdicciones.base.json');
const cat = indexarCatalogo(EST);
const docs = prepararDocumentos(EST, TIE);
const geo = (y: number) => json(`public/data/geo/jurisdicciones/${y}.json`);

const q = (desde: string, hasta = desde, extra: Partial<ConsultaEstado> = {}): ResultadoEstado => resolverEstado(cat, {
  entradaId: 'test', tipo: 'escena', hilo: 'principal', fecha: { desde, hasta, etiqueta: desde }, modo: 'estado', geometria: 'permitida', compilacion: 'revision',
  opciones: { contrato: 'parcial-v1' }, ...extra,
});
const dibujadas = (r: ResultadoEstado) => r.parcial!.grupos.map((g) => g.entidad).sort();
const motivo = (r: ResultadoEstado, ent: string) => r.parcial!.entidades.find((e) => e.entidad === ent);

describe('contrato parcial versionado: explícito, comprobable y sin interruptor permisivo', () => {
  it('proxyParcial:true sigue rechazado; una versión desconocida lanza; sin contrato el resultado legado no cambia', () => {
    expect(() => q('1874-01-01', '1874-12-31', { opciones: { proxyParcial: true } as never })).toThrow(/ProxyParcial|marco completo/);
    expect(() => q('1874-01-01', '1874-12-31', { opciones: { contrato: 'parcial-v2' } as never })).toThrow(/Contrato parcial desconocido/);
    const legado = resolverEstado(cat, { entradaId: 't', tipo: 'escena', hilo: 'principal', fecha: { desde: '1874-01-01', hasta: '1874-12-31', etiqueta: '1874' }, modo: 'estado', geometria: 'permitida', compilacion: 'revision' });
    expect(legado.parcial).toBeUndefined();
    expect(legado.marco).toMatchObject({ politica: 'marco_completo', aplicable: false });
  });
  it('declara sus siete condiciones y todas se aplican', () => {
    const r = q('1874-01-01', '1874-12-31');
    expect(r.parcial!.condiciones).toEqual(CONDICIONES_PARCIAL_V1);
    expect(CONDICIONES_PARCIAL_V1).toHaveLength(7);
  });
  it('compilación pública sin proyección y geometría suprimida: no se calcula ni dibuja nada, con motivo', () => {
    expect(q('1874-01-01', '1874-12-31', { compilacion: 'publica' }).parcial).toMatchObject({ grupos: [], motivoSinDibujo: 'compilacion_publica_sin_aprobacion' });
    expect(q('1982-04-03', '1982-04-03', { geometria: 'suprimida' }).parcial).toMatchObject({ grupos: [], motivoSinDibujo: 'suprimida_por_la_entrada' });
    expect(q('2001-01-01', '2001-12-31').parcial).toMatchObject({ grupos: [], motivoSinDibujo: 'consulta_fuera_del_alcance' });
  });
});

describe('aplicabilidad espacial por grupo: declarada por las propuestas (tanda 2), nunca la ventana del estado', () => {
  const geoDe = (estado: string, portador: string) => EST.estados.find((s: any) => s.id === estado).geometria.find((g: any) => g.portador === portador && !g.reutilizacion);
  it('todo grupo declara aplicabilidad (calculada o declarada); los tramos declarados tienen fundamento y quedan dentro del alcance', () => {
    let n = 0, declarados = 0;
    for (const s of EST.estados) for (const g of s.geometria) {
      n++;
      const a = g.aplicabilidad;
      expect(a.observacion).toEqual(g.observadaEn);
      if (a.declarada) { declarados++; for (const t of a.tramos) { expect(t.desde >= EST.alcance.desde && t.hasta <= EST.alcance.hasta, g.grupo).toBe(true); expect(t.fundamento.propuesta).toMatch(/^(1862-1913|1914-2026)$/); } }
      else if (a.referencia) expect(a.referencia.desde <= a.observacion.desde && a.observacion.hasta <= a.referencia.hasta).toBe(true);
    }
    expect(n).toBe(125); // 124 observaciones + 1 reutilización homóloga (Chaco)
    expect(declarados).toBeGreaterThan(100);
  });
  it('Buenos Aires 1869 (H5): forma 1869 hasta 1888-02-10 con la ciudad dentro; el estado provincial dura hasta 1994 y no la determina', () => {
    const g = geoDe('E-buenos-aires-1', 'atribucion-1869');
    expect(g.usoComoReferencia.ventana).toMatchObject({ desde: '1862-01-01', hasta: '1994-12-31' }); // legado: ventana = tramo del estado
    expect(g.aplicabilidad.tramos.map((t: any) => [t.desde, t.hasta])).toEqual([['1862-01-01', '1880-09-19'], ['1880-09-20', '1888-02-10']]);
  });
  it('Chaco: la forma homóloga 1869-chaco representa al territorio desde 1872-10-19 (certeza baja), sin mezclar portadores', () => {
    const r = EST.estados.find((s: any) => s.id === 'E-chaco-2').geometria.find((g: any) => g.reutilizacion);
    expect(r).toMatchObject({ portador: 'atribucion-1869', grupo: '1869-chaco', reutilizacion: { homologo: '1895-chaco' } });
    expect(r.aplicabilidad.tramos).toEqual([expect.objectContaining({ desde: '1872-10-19', hasta: '1884-10-15', certezaEspacial: 'baja' })]);
  });
  it('1869-chubut (colonia, no jurisdicción) y 1869-patagonia después de 1878 no tienen uso fuera de lo declarado', () => {
    expect(geoDe('E-chubut-1', 'atribucion-1869').aplicabilidad).toMatchObject({ declarada: true, tramos: [] });
    expect(geoDe('E-patagonia-1', 'atribucion-1869').aplicabilidad.tramos.map((t: any) => t.hasta)).toEqual(['1878-10-08']);
  });
  it('sin declaración, la regla calculada sigue disponible (un cambio que declara por norma la continuidad de la vecina no acota)', () => {
    const politica = JUR.aplicabilidadEspacial;
    const cambios = EST.cambios.filter((c: any) => c.id === 'C-1951-ley-14037');
    const a = aplicabilidadDeGrupo({ corte: '1947', regla: 'x', entidad: 'otra', censo: { desde: '1947-04-19', hasta: '1947-05-12' }, cambios, alcance: EST.alcance, politica: { ...politica, declaradas: [] }, vecinas: new Set(['chaco']) });
    expect(a.referencia.hasta).toBe(EST.alcance.hasta);
  });
});

describe('piloto D · 1869–1895 con las aplicabilidades de H5 (expectativas de 1862-1913.json)', () => {
  it('1869 (operativo censal): los 22 grupos como observación exacta', () => {
    const r = q('1869-09-15', '1869-09-17');
    expect(r.parcial!.portador).toMatchObject({ id: 'atribucion-1869', uso: 'observacion_exacta' });
    expect(r.parcial!.grupos).toHaveLength(22);
  });
  it('1874-01-01 (H5 X06): Chaco territorio con forma (homóloga de 1895), Patagonia sin organizar, todas las provincias; nunca pantalla vacía', () => {
    const r = q('1874-01-01');
    expect(r.marco.aplicable).toBe(false);
    const dib = dibujadas(r);
    for (const p of ['buenos-aires', 'catamarca', 'cordoba', 'corrientes', 'entre-rios', 'jujuy', 'la-rioja', 'mendoza', 'salta', 'san-juan', 'san-luis', 'santa-fe', 'santiago-del-estero', 'tucuman', 'chaco', 'patagonia']) expect(dib, p).toContain(p);
    expect(r.parcial!.grupos.find((g) => g.entidad === 'chaco')).toMatchObject({ grupo: '1869-chaco', reutilizacion: { homologo: '1895-chaco' } });
    expect(r.entidades.find((e) => e.entidad === 'chaco')!.estados[0]!.condicion).toBe('territorio_nacional');
  });
  it('1878-10-10 (H5 X07): Patagonia indeterminada entre sanción y promulgación, sin forma', () => {
    const r = q('1878-10-10');
    expect(motivo(r, 'patagonia')).toMatchObject({ motivo: 'estado_posible_no_cierto' });
  });
  it('1880-01-01 (H5 X08): 20 formas; Patagonia sin forma (estado sin geometría); sin Capital Federal ni Neuquén/Río Negro/Santa Cruz', () => {
    const r = q('1880-01-01');
    expect(r.parcial!.grupos).toHaveLength(20);
    expect(motivo(r, 'patagonia')).toMatchObject({ motivo: 'estado_sin_geometria' });
    for (const x of ['ciudad-de-buenos-aires', 'neuquen', 'rio-negro', 'santa-cruz']) expect(dibujadas(r)).not.toContain(x);
    expect(r.parcial!.grupos.every((g) => g.grupo.startsWith('1869-'))).toBe(true); // sin mosaico
  });
  it('1880-09-19 / 1881-01-01 (H5 X09–X10): Buenos Aires con la ciudad; luego la Capital «posible» sin forma', () => {
    expect(dibujadas(q('1880-09-19'))).toContain('buenos-aires');
    const r = q('1881-01-01');
    expect(motivo(r, 'ciudad-de-buenos-aires')).toMatchObject({ motivo: 'estado_posible_no_cierto' });
    expect(r.parcial!.grupos.find((g) => g.entidad === 'buenos-aires')!.grupo).toBe('1869-buenos-aires');
  });
  it('1884-10-08 (H5 X14): transición de la Ley 1532 (sanción sin promulgación): los nueve territorios no se dibujan como gobernaciones', () => {
    const r = q('1884-10-08');
    for (const t of ['formosa', 'misiones', 'la-pampa', 'chubut', 'neuquen', 'rio-negro', 'santa-cruz', 'tierra-del-fuego']) expect(motivo(r, t)?.motivo, t).toBe('estado_posible_no_cierto');
    // El Chaco ya era territorio desde 1872 (su estado no cambia el 1-X): conserva la MISMA forma, como pide H5 («mismas formas»).
    expect(r.parcial!.grupos.find((g) => g.entidad === 'chaco')?.grupo).toBe('1869-chaco');
  });
  it('1884-10-17 (H5 X15): nueve gobernaciones con formas 1895; ningún 1869-patagonia ni 1869-chubut', () => {
    const r = q('1884-10-17');
    expect(r.parcial!.portador?.id).toBe('atribucion-1895');
    expect(dibujadas(r)).toEqual(expect.arrayContaining(['formosa', 'misiones', 'la-pampa', 'chubut', 'neuquen', 'rio-negro', 'santa-cruz', 'tierra-del-fuego', 'chaco']));
    expect(r.parcial!.grupos.some((g) => g.grupo === '1869-patagonia' || g.grupo === '1869-chubut')).toBe(false);
  });
  it('1895-05-10 (H5 X18): observación completa; la Puna como referencia estadística sin atribución', () => {
    const c = q('1895-05-10');
    expect(c.parcial!.grupos).toHaveLength(26);
    expect(dibujadas(c)).toContain('puna');
  });
  it('una entidad incierta o sin geometría no invalida las demás: la misma consulta sin Patagonia da los mismos grupos', () => {
    const base = q('1880-01-01', '1880-01-31');
    const sin = structuredClone(EST);
    sin.estados = sin.estados.filter((s: any) => s.entidad !== 'patagonia');
    const r2 = resolverEstado(indexarCatalogo(sin), { entradaId: 't', tipo: 'escena', hilo: 'principal', fecha: { desde: '1880-01-01', hasta: '1880-01-31', etiqueta: '' }, modo: 'estado', geometria: 'permitida', compilacion: 'revision', opciones: { contrato: 'parcial-v1' } });
    expect(r2.parcial!.grupos.map((g) => g.grupo)).toEqual(base.parcial!.grupos.map((g) => g.grupo));
  });
});

describe('líneas compartidas compatibles con los rellenos', () => {
  it('una línea solo se traza si sus dos lados se dibujan: en 1880 ninguna línea de Patagonia (sin forma)', () => {
    const r = q('1880-01-01');
    const grupos = new Set(r.parcial!.grupos.map((g) => g.grupo));
    const arcos = arcosDibujables(geo(1869).arcos as Array<{ a: string; b: string }>, grupos);
    expect(arcos.length).toBeGreaterThan(0);
    expect(arcos.length).toBeLessThan(geo(1869).arcos.length);
    expect(arcos.some((a) => a.a === '1869-patagonia' || a.b === '1869-patagonia')).toBe(false);
    for (const a of arcos) expect(grupos.has(a.a) && grupos.has(a.b)).toBe(true);
  });
});

describe('consulta temporal común en el adaptador', () => {
  it('una consulta directa de un año resuelve el período completo sin presentarlo como fecha incierta', () => {
    const v = consultarTemporal(consultaDirecta('1874'), null, docs, 'revision')!;
    expect(v.fecha).toMatchObject({ desde: '1874-01-01', hasta: '1874-12-31', incierta: false });
    expect(v.portador?.id).toBe('atribucion-1869');
    expect(v.parcial!.grupos.length).toBeGreaterThan(15);
  });
  it('la política legada por defecto de consultarEntrada no cambia (modo legado reproducible)', () => {
    expect(consultarEntrada('scene:s14', undefined, docs, 'revision')!.portador).toBeNull();
    expect(consultarEntrada('scene:s14', undefined, docs, 'revision')!.parcial).toBeNull();
  });
});
