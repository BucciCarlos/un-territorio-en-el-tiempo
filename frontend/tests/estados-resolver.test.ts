import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { dateFromParts, unknownDate } from '../src/temporal/time';
import {
  consultaDeEntrada, cotasATemporalDate, fechaCatACotas, fechaEstadoAConsulta, indexarCatalogo,
  ProxyParcialNoHabilitado, resolverEstado, temporalDateACotas,
} from '../src/temporal/estados';
import type { ConsultaEstado, EstadosDoc, FechaCat, FechaEstado, TiemposDoc } from '../src/temporal/estados';
import { consultaFixture, estadosFixture, tiemposFixture } from './fixtures/estados-fixture';

const ROOT = resolve(__dirname, '..');
const DOC = JSON.parse(readFileSync(resolve(ROOT, 'public/data/estados/estados.json'), 'utf8')) as EstadosDoc;
const CAT = indexarCatalogo(DOC);
const run = (desde: string | null, hasta = desde, extra: Partial<ConsultaEstado> = {}) => resolverEstado(CAT, consultaFixture(desde, hasta, extra));
const entidad = (dia: string, id: string) => run(dia).entidades.find(e => e.entidad === id)!;
const clonar = <T,>(d: T): T => JSON.parse(JSON.stringify(d)) as T;
const freeze = (d: unknown): void => { if (d && typeof d === 'object') { Object.values(d).forEach(freeze); Object.freeze(d); } };
const diaVecino = (s: string, n: number) => { const d = new Date(`${s}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const VENTANAS = [
  ['atribucion-1869', '1862-10-17', '1872-10-10'],
  ['atribucion-1895', '1895-05-10', '1900-01-08'],
  ['atribucion-1947', '1944-06-05', '1947-05-12'],
  ['atribucion-1960', '1960-01-01', '1990-04-25'],
  ['atribucion-1991', '1990-05-15', '1994-08-21'],
] as const;

describe('H0 — ventanas y transiciones del catálogo real', () => {
  it.each([
    ['1869-09-14', 'referencia_condicionada'], ['1869-09-15', 'observacion_exacta'], ['1869-09-17', 'observacion_exacta'], ['1869-09-18', 'referencia_condicionada'],
    ['1895-05-09', null], ['1895-05-10', 'observacion_exacta'], ['1895-05-11', 'referencia_condicionada'],
    ['1947-04-18', 'referencia_condicionada'], ['1947-04-19', 'observacion_exacta'], ['1947-05-12', 'observacion_exacta'], ['1947-05-13', null],
    ['1959-12-31', null], ['1960-01-01', 'referencia_condicionada'], ['1960-12-31', 'referencia_condicionada'], ['1961-01-01', 'referencia_condicionada'],
    ['1991-05-14', 'referencia_condicionada'], ['1991-05-15', 'observacion_exacta'], ['1991-05-16', 'referencia_condicionada'],
  ])('observación frente a referencia condicionada alrededor del corte: %s', (dia, uso) => {
    expect(run(dia).marco.portador?.uso ?? null).toBe(uso);
  });
  it.each(VENTANAS)('%s: inicio, final, días vecinos e intervalo completo', (id, desde, hasta) => {
    for (const d of [desde, diaVecino(desde, 1), diaVecino(hasta, -1), hasta]) expect(run(d).marco.portador?.id, d).toBe(id);
    expect(run(diaVecino(desde, -1)).marco.aplicable).toBe(false);
    expect(run(diaVecino(hasta, 1)).marco.aplicable).toBe(false);
    expect(run(desde, hasta).marco.portador?.id).toBe(id);
  });

  it('verifica las ventanas en todas las particiones documentales y no solo en censos', () => {
    const cortes = new Set([DOC.alcance.desde, diaVecino(DOC.alcance.hasta, 1)]);
    const agregar = (d: string) => { for (const n of [-1, 0, 1]) { const v = diaVecino(d, n); if (v >= DOC.alcance.desde && v <= diaVecino(DOC.alcance.hasta, 1)) cortes.add(v); } };
    for (const c of DOC.cambios) {
      const bounds = fechaCatACotas(c.fecha);
      if (bounds.lo) agregar(bounds.lo); if (bounds.hi) agregar(bounds.hi);
      if ('candidatas' in c.fecha) c.fecha.candidatas?.forEach(agregar);
    }
    for (const s of DOC.estados) for (const g of s.geometria) {
      agregar(g.observadaEn.desde); agregar(g.observadaEn.hasta);
      if (g.usoComoReferencia.ventana.desde) agregar(g.usoComoReferencia.ventana.desde);
      if (g.usoComoReferencia.ventana.hasta) agregar(g.usoComoReferencia.ventana.hasta);
    }
    for (const p of Object.values(DOC.portadores)) { agregar(p.fechaCorte.desde); agregar(p.fechaCorte.hasta); }
    const fechas = [...cortes].sort();
    const ventanas: Array<{ id: string; desde: string; hasta: string }> = [];
    for (let i = 0; i < fechas.length - 1; i++) {
      const desde = fechas[i]!, hasta = diaVecino(fechas[i + 1]!, -1);
      const a = run(desde).marco.portador?.id ?? null, b = run(hasta).marco.portador?.id ?? null;
      expect(b, `${desde}…${hasta}`).toBe(a);
      if (a) {
        expect(run(desde, hasta).marco.portador?.id).toBe(a);
        const ultimo = ventanas[ventanas.length - 1];
        if (ultimo?.id === a && diaVecino(ultimo.hasta, 1) === desde) ultimo.hasta = hasta;
        else ventanas.push({ id: a, desde, hasta });
      }
    }
    expect(ventanas).toEqual(VENTANAS.map(([id, desde, hasta]) => ({ id, desde, hasta })));
  });

  it.each([
    ['1951-07-19', ['territorio_nacional'], ['cierta']],
    ['1951-07-20', ['territorio_nacional', 'provincia'], ['posible', 'posible']],
    ['1951-08-09', ['territorio_nacional', 'provincia'], ['posible', 'posible']],
    ['1951-08-10', ['provincia'], ['cierta']],
  ])('Ley 14.037 el %s', (dia, condiciones, vigencias) => {
    const e = entidad(dia as string, 'chaco');
    expect(e.estados.map(s => s.condicion)).toEqual(condiciones);
    expect(e.estados.map(s => s.vigencia)).toEqual(vigencias);
  });

  it.each([
    ['1872-10-10', 'cierta', ['espacio_nacional_sin_organizar']],
    ['1872-10-11', 'posible', ['espacio_nacional_sin_organizar', 'territorio_nacional']],
    // E19 tanda 2 (cambio de datos documentado): la Ley 576 se acota a 1872-10-11…18 (aprobación del PEN, Wikisource; propuesta H5).
    ['1872-10-17', 'posible', ['espacio_nacional_sin_organizar', 'territorio_nacional']],
    ['1872-10-18', 'cierta', ['territorio_nacional']],
    ['1873-12-30', 'cierta', ['territorio_nacional']],
  ])('Ley 576 el %s', (dia, vigencia, condiciones) => {
    const e = entidad(dia as string, 'chaco'); expect(e.vigencia).toBe(vigencia); expect(e.estados.map(s => s.condicion)).toEqual(condiciones);
  });

  // E19 tanda 2 (cambio de datos documentado): CF-LEY-1532 queda RESUELTO (sanción 1-10, promulgación 16-10-1884, texto del Registro Nacional);
  // la ventana 1–16 de octubre sigue siendo una transición entre sanción y promulgación.
  it('Ley 1532: conserva dos estados posibles entre sanción y promulgación; el conflicto de fecha queda resuelto', () => {
    const r = run('1884-10-05'), e = r.entidades.find(x => x.entidad === 'formosa')!;
    expect(e.estados.map(s => s.vigencia)).toEqual(['posible', 'posible']);
    expect(e.estados[1]!.cambios.desde!.fecha).toMatchObject({ tipo: 'intervalo', desde: '1884-10-01', hasta: '1884-10-16' });
    expect(r.avisos.some((a) => a.codigo === 'conflicto_de_fecha_abierto' && a.nivel === 'impide_dibujo')).toBe(false);
    expect(r.avisos).toContainEqual(expect.objectContaining({ codigo: 'transicion_incierta' }));
    expect(entidad('1884-10-16', 'formosa').vigencia).toBe('cierta');
    expect(entidad('1884-10-17', 'formosa').vigencia).toBe('cierta');
    expect(r.marco.aplicable).toBe(false);
    expect(r.marco.motivoSinDibujo).toBe('estado_posible_no_cierto');
  });

  it('un intervalo narrativo ancho directo no elige candidata; E3 debe rechazarlo antes', () => {
    const r = run('1880-01-01', '1884-12-31');
    expect(r.marco.aplicable).toBe(false); expect(r.avisos.some(a => a.codigo === 'consulta_con_incertidumbre')).toBe(true);
    expect(r.entidades.find(e => e.entidad === 'formosa')!.estados.every(s => s.vigencia === 'posible')).toBe(true);
  });

  it.each(['1955-06-14', '1955-06-15', '1955-06-29', '1955-06-30', '1955-07-01'])('Ley 14.408 sin liberar provisionalidad: %s', dia => {
    const r = run(dia), e = r.entidades.find(x => x.entidad === 'formosa')!;
    expect(e.vigencia).toBe(dia >= '1955-06-15' && dia < '1955-06-30' ? 'posible' : 'cierta');
    expect(r.avisos.some(a => a.nivel === 'info' && a.afecta?.includes('CF-LEY-14408'))).toBe(true);
    expect(e.estados.some(s => s.conflictos.includes('CF-LEY-14408'))).toBe(true);
  });

  it('Los Andes subsiste en la ficha sin geometría y la zona militar conserva su fin incierto', () => {
    const r = run('1914-06-01');
    expect(r.entidades.find(e => e.entidad === 'los-andes')!.estados[0]).toMatchObject({ condicion: 'territorio_nacional', vigencia: 'cierta', geometriaDisponible: false });
    expect(r.marco.motivoSinDibujo).toBe('sin_portador_para_el_estado');
    expect(r.marco.impedimentos).toContainEqual(expect.objectContaining({ entidad: 'los-andes', motivo: 'estado_sin_geometria_en_el_portador' }));
    expect(entidad('1947-05-12', 'zona-militar-comodoro-rivadavia').vigencia).toBe('cierta');
    expect(entidad('1947-05-13', 'zona-militar-comodoro-rivadavia').vigencia).toBe('posible');
    expect(run('1960-01-01').entidades.some(e => e.entidad === 'zona-militar-comodoro-rivadavia')).toBe(false);
  });

  it('Tierra del Fuego 1956–1957 no inventa un tramo cierto cuando las cotas se cruzan', () => {
    for (const dia of ['1956-11-22', '1957-01-01', '1957-02-28', '1957-03-10']) {
      expect(entidad(dia, 'tierra-del-fuego').estados).toContainEqual(expect.objectContaining({ estadoId: 'E-tierra-del-fuego-3b', vigencia: 'posible', motivoPosible: 'sin_tramo_cierto' }));
      expect(run(dia).marco.aplicable).toBe(false);
    }
    expect(entidad('1957-03-19', 'tierra-del-fuego').estados.map(s => s.condicion)).toEqual(['territorio_nacional']);
  });

  it('Capital Federal y art. 129 mantienen la incertidumbre y la organización documentada', () => {
    expect(entidad('1880-09-19', 'ciudad-de-buenos-aires').estados[0]!.condicion).toBe('parte_de_otra_entidad');
    expect(entidad('1880-09-20', 'ciudad-de-buenos-aires').vigencia).toBe('posible');
    expect(entidad('1895-05-10', 'ciudad-de-buenos-aires').estados[0]!.condicion).toBe('capital_federal');
    expect(run('1994-08-21').marco.aplicable).toBe(true);
    for (const dia of ['1994-08-22', '1994-08-23', '1994-08-24', '1994-12-31']) {
      const e = entidad(dia, 'ciudad-de-buenos-aires');
      expect(e.vigencia).toBe('posible'); expect(e.estados.map(s => s.condicion)).toEqual(['capital_federal', 'ciudad_autonoma']);
      expect(e.estados[1]!.organizacion?.estado).toBe('creada_por_ley'); expect(run(dia).marco.aplicable).toBe(false);
    }
  });

  it('exime a contenedores internos y sin atribución, sin dibujarlos como jurisdicciones propias', () => {
    const r = run('1869-09-16'); expect(r.marco.portador?.uso).toBe('observacion_exacta');
    for (const id of ['ciudad-de-buenos-aires', 'puna']) expect(r.entidades.find(e => e.entidad === id)!.dibujo.dibujar).toBe(false);
    expect(r.marco.grupos.some(g => g.entidad === 'ciudad-de-buenos-aires' || g.entidad === 'puna')).toBe(false);
  });
});

describe('H0 — alcance, epílogo y protección pública', () => {
  it.each([
    [null, 'sin_fecha', 'consulta_sin_fecha'],
    ['1861-12-31', 'antes_del_alcance', 'consulta_fuera_del_alcance'],
    ['1995-01-01', 'despues_del_alcance', 'consulta_fuera_del_alcance'],
  ])('%s ⇒ %s', (dia, estado, motivo) => {
    const r = run(dia); expect(r.catalogo).toBe(estado); expect(r.entidades).toEqual([]); expect(r.marco.motivoSinDibujo).toBe(motivo);
  });
  it('recorta rangos al alcance sin extrapolar y conserva el último día abierto de H0', () => {
    const r = run('1994-12-30', '1995-01-02'); expect(r.catalogo).toBe('dentro_del_alcance');
    expect(r.avisos.some(a => a.codigo === 'fuera_del_alcance_del_catalogo')).toBe(true);
    expect(entidad('1994-12-31', 'buenos-aires').vigencia).toBe('cierta');
    expect(run('1861-12-30', '1862-01-02').entidades.length).toBeGreaterThan(0);
  });
  it('epílogo sin fecha territorial ni herencia, antes y después de cualquier consulta', () => {
    const q = consultaFixture(null, null, { modo: 'sin_estado', tipo: 'epilogo', hilo: 'malvinas' });
    const a = resolverEstado(CAT, q); run('1991-05-15'); const b = resolverEstado(CAT, q);
    expect(a).toEqual(b); expect(a).toMatchObject({ catalogo: 'sin_estado_por_entrada', entidades: [], marco: { motivoSinDibujo: 'entrada_editorial', portador: null }, leyenda: { estadoAl: null, geometria: null } });
    expect(a.avisos.some(x => x.codigo === 'entrada_editorial')).toBe(true);
  });
  it.each(['1869-09-16', '1951-08-10', '1982-05-15', '1991-05-15'])('la consulta pública %s no expone catálogo ni geometría', dia => {
    const r = run(dia, dia, { compilacion: 'publica' });
    expect(r.entidades).toEqual([]); expect(r.marco).toMatchObject({ motivoSinDibujo: 'compilacion_publica_sin_aprobacion', portador: null, candidatos: [], grupos: [], impedimentos: [] });
    expect(r.leyenda.geometria).toBeNull(); expect(r.derechos.publicable).toBe(false);
    const text = JSON.stringify(r);
    for (const secret of ['geo/jurisdicciones', 'url_oficial', 'E-chaco', '6E:g0402', 'Constitución de la Nación Argentina']) expect(text).not.toContain(secret);
  });
  it('la retención alcanza todas las normas de los cambios retenidos y no libera acontecimientos', () => {
    const r = run('1991-05-15'), sources = (id: string) => r.entidades.find(e => e.entidad === id)!.estados.flatMap(s => s.fuentes);
    for (const ref of ['ley-23775-1990', 'decreto-905-1990']) expect(sources('tierra-del-fuego')).toContainEqual(expect.objectContaining({ ref, restringida: true, motivoRestriccion: 'retencion-editorial' }));
    expect(sources('chaco')).toContainEqual(expect.objectContaining({ ref: 'ley-14037-1951', restringida: true }));
    expect(sources('buenos-aires').every(s => !s.restringida)).toBe(true);
    expect(r.derechos.restricciones).toEqual(['ret:ley-14037-1951', 'ret:ley-23775-1990']);
    expect(r.entidades.flatMap(e => e.estados.flatMap(s => s.fuentes)).every(s => ['texto', 'ficha', 'ninguna'].includes(s.lecturaOficial))).toBe(true);
    expect(r).not.toHaveProperty('acontecimientos');
  });
  it('proxy parcial sigue deshabilitado, también en ejecución sin tipado', () => {
    const q = consultaFixture('1960-01-01');
    expect(resolverEstado(CAT, q).marco.politica).toBe('marco_completo');
    q.opciones = { proxyParcial: true } as unknown as ConsultaEstado['opciones'];
    expect(() => resolverEstado(CAT, q)).toThrow(ProxyParcialNoHabilitado);
    expect(() => resolverEstado(CAT, q)).toThrow(/proxyParcial/);
  });
});

describe('H0 — control efectivo de Malvinas separado del plano nominal', () => {
  it.each([
    ['1982-04-01', ['Reino Unido'], ['cierta']],
    ['1982-04-02', ['Reino Unido', 'Argentina'], ['posible', 'posible']],
    ['1982-05-15', ['Argentina'], ['cierta']],
    ['1982-06-14', ['Argentina', 'Reino Unido'], ['posible', 'posible']],
    ['1982-06-15', ['Reino Unido'], ['cierta']],
  ])('%s conserva agentes, ámbitos y certezas', (dia, agentes, vigencias) => {
    const r = run(dia as string), e = r.entidades.find(x => x.entidad === 'antartida-islas')!;
    expect(e.planos.jurisdiccionNominal?.condicion).toBe('espacio_atribuido_por_norma'); expect(e.planos.reclamacion).toBe(false);
    const c = e.planos.controlEfectivo; expect(Array.isArray(c)).toBe(true); if (!Array.isArray(c)) throw new Error('Falta control');
    expect(c.map(x => x.agente)).toEqual(agentes); expect(c.map(x => x.vigencia)).toEqual(vigencias);
    if (c.some(x => x.agente === 'Argentina')) expect(c.find(x => x.agente === 'Argentina')!.ambito).toContain('del 3 al 25 de abril');
    expect(r.avisos.some(a => a.codigo === 'control_distinto_de_condicion')).toBe(true);
    expect(r.avisos.some(a => a.codigo === 'ambito_parcial_del_control')).toBe(true);
    expect(r.marco.portador).toMatchObject({ id: 'atribucion-1960', uso: 'referencia_condicionada' });
    expect(r.marco.grupos.find(g => g.grupo === '1960-antartida-islas')!.control).toEqual(c);
    expect(run(dia as string, dia as string, { geometria: 'suprimida' })).toMatchObject({ entidades: r.entidades.map(x => ({ ...x, dibujo: { dibujar: false, motivoSinDibujo: 'suprimida_por_la_entrada' } })), marco: { motivoSinDibujo: 'suprimida_por_la_entrada', grupos: [], portador: null } });
  });
});

describe('H0 — fechas y adaptador de E3', () => {
  it.each([
    [{ tipo: 'dia', valor: '0001-01-01' }, '0001-01-01', '0001-01-01'],
    [{ tipo: 'mes', valor: '2000-02' }, '2000-02-01', '2000-02-29'],
    [{ tipo: 'mes', valor: '1900-02' }, '1900-02-01', '1900-02-28'],
    [{ tipo: 'anio', valor: '1994' }, '1994-01-01', '1994-12-31'],
    [{ tipo: 'intervalo', desde: '1994-12-30', hasta: '1995-01-01' }, '1994-12-30', '1995-01-01'],
    [{ tipo: 'anterior_a', valor: '1862-01-01' }, null, '1862-01-01'],
    [{ tipo: 'posterior_a', valor: '1994-12-31' }, '1994-12-31', null],
    [{ tipo: 'sin_dato' }, null, null],
  ])('convierte %j sin perder cotas desconocidas', (f, lo, hi) => {
    const c = fechaCatACotas({ ...f, certeza: 'media' } as FechaCat); expect(c).toEqual({ lo, hi });
    const t = cotasATemporalDate(c, 'Fecha documentada');
    expect(lo === null || hi === null ? t.precision : temporalDateACotas(t)).toEqual(lo === null || hi === null ? 'unknown' : c);
  });
  it('no convierte fechas a. C. ni desconocidas en un año positivo', () => {
    expect(temporalDateACotas(dateFromParts(-100))).toBeNull(); expect(temporalDateACotas(unknownDate('sin fecha'))).toBeNull();
    expect(cotasATemporalDate({ lo: '0001-01-01', hi: '0001-01-01' }, 'año 1').earliest?.year).toBe(1);
  });
  it.each(['0000-01-01', '2025-02-29', '2000-13-01', '1-01-01'])('rechaza ISO inválida: %s', valor => expect(() => fechaCatACotas({ tipo: 'dia', valor, certeza: 'alta' })).toThrow());
  it('fechas de E3: mes, año e intervalo corto; rechaza una ventana narrativa', () => {
    expect(fechaEstadoAConsulta({ tipo: 'mes', valor: '1960-02', certeza: 'media' })).toMatchObject({ desde: '1960-02-01', hasta: '1960-02-29' });
    expect(fechaEstadoAConsulta({ tipo: 'anio', valor: '1960', certeza: 'media' })).toMatchObject({ desde: '1960-01-01', hasta: '1960-12-31' });
    expect(fechaEstadoAConsulta({ tipo: 'intervalo', desde: '1960-01-01', hasta: '1960-12-31', certeza: 'media', semantica: 'incertidumbre' }).etiqueta).toBe('entre 1960-01-01 y 1960-12-31');
    for (const f of [
      { tipo: 'intervalo', desde: '1880-01-01', hasta: '1884-12-31', certeza: 'media', semantica: 'incertidumbre' },
      { tipo: 'intervalo', desde: '1960-01-01', hasta: '1960-01-02', certeza: 'media' },
    ]) expect(() => fechaEstadoAConsulta(f as FechaEstado)).toThrow();
  });
  it('consulta propia, herencia explícita, epílogo y entrada ausente', () => {
    const t = tiemposFixture();
    const a = consultaDeEntrada('scene:prueba', t, { compilacion: 'revision' });
    expect(a.fecha?.desde).toBe('2000-01-03');
    expect(consultaDeEntrada('event:sin-fecha-propia', t, { compilacion: 'revision', entradaPadre: 'scene:prueba' })).toEqual({ ...a, entradaId: 'event:sin-fecha-propia', tipo: 'acontecimiento' });
    expect(consultaDeEntrada('epilogo:prueba', t, { compilacion: 'publica' })).toMatchObject({ modo: 'sin_estado', fecha: null, geometria: 'suprimida' });
    expect(() => consultaDeEntrada('event:ausente', t, { compilacion: 'revision' })).toThrow(/inexistente/);
    const b = clonar(t); Object.assign(b.entradas['epilogo:prueba']!, { fechaDeEstado: { tipo: 'dia', valor: '2026-01-01', certeza: 'alta' } });
    expect(() => consultaDeEntrada('epilogo:prueba', b, { compilacion: 'revision' })).toThrow(/sin_estado/);
    t.entradas['event:propia'] = { ...t.entradas['scene:prueba']!, modo: 'estado', tipo: 'acontecimiento', hilo: 'principal', fechaDeEstado: { tipo: 'dia', valor: '2000-01-05', certeza: 'alta' }, criterio: 'dia_del_acontecimiento', fechaNarrativa: { display: '2000', precision: 'year' }, geometria: 'suprimida' };
    expect(consultaDeEntrada('event:propia', t, { compilacion: 'revision', entradaPadre: 'scene:prueba' }).fecha?.desde).toBe('2000-01-05');
  });
});

describe('H0 — selección, ausencia de continuidad y pureza', () => {
  it.each([['2000-01-02', 'antiguo', 1], ['2000-01-03', 'antiguo', 2], ['2000-01-04', 'nuevo', 1], ['2000-01-05', 'nuevo', 0]])('elige por distancia real y desempata por corte: %s', (dia, id, distancia) => {
    const c = indexarCatalogo(estadosFixture()), r = resolverEstado(c, consultaFixture(dia as string));
    expect(r.marco.portador?.id).toBe(id); expect(r.marco.candidatos.find(x => x.portador === id)!.distanciaDias).toBe(distancia);
    expect(r.marco.portador?.uso).toBe(distancia === 0 ? 'observacion_exacta' : 'referencia_condicionada');
  });
  it('un rango que solo toca el corte no se rotula como observación exacta', () => {
    const r = resolverEstado(indexarCatalogo(estadosFixture()), consultaFixture('2000-01-04', '2000-01-06'));
    expect(r.marco.portador?.uso).toBe('referencia_condicionada');
  });
  it('la distancia atraviesa febrero bisiesto usando días reales, no la clave de orden temporal', () => {
    const d = estadosFixture();
    for (const [id, dia] of [['antiguo', '2000-02-28'], ['nuevo', '2000-03-02']] as const) {
      d.portadores[id]!.fechaCorte = { desde: dia, hasta: dia, fechaVerificada: true };
      const g = d.estados[0]!.geometria.find(x => x.portador === id)!;
      g.observadaEn = { desde: dia, hasta: dia };
    }
    const cat = indexarCatalogo(d);
    const r = resolverEstado(cat, consultaFixture('2000-02-29'));
    expect(r.marco.candidatos.map(c => c.distanciaDias)).toEqual([1, 2]);
    expect(resolverEstado(cat, consultaFixture('2000-03-01')).marco.portador?.id).toBe('nuevo');
  });
  it('no prolonga una ventana geométrica por la continuidad del estado administrativo', () => {
    const d = estadosFixture();
    d.estados[0]!.geometria.forEach(g => { g.usoComoReferencia.ventana.hasta = '2000-01-10'; });
    const r = resolverEstado(indexarCatalogo(d), consultaFixture('2000-01-11'));
    expect(r.entidades[0]!.vigencia).toBe('cierta'); expect(r.marco.aplicable).toBe(false);
    expect(r.marco.grupos).toEqual([]); expect(r.marco.portador).toBeNull();
  });
  it('no ignora un grupo ajeno a la fecha ni mezcla portadores para completar un marco', () => {
    const d = estadosFixture();
    d.cambios.push({ id: 'futuro', titulo: 'Cambio ficticio futuro', tipo: ['creacion'], fecha: { tipo: 'dia', valor: '2000-07-01', certeza: 'alta' }, fuentes: [], afecta: ['entidad'], geometria: { efecto: 'no_evaluado', continuidad: [] } });
    const s = clonar(d.estados[0]!); s.id = 'futuro'; s.vigencia.desde = { cambio: 'futuro' };
    s.geometria.forEach(g => { g.grupo = `${g.grupo}-futuro`; }); d.estados.push(s);
    const r = resolverEstado(indexarCatalogo(d), consultaFixture('2000-01-03'));
    expect(r.marco.aplicable).toBe(false); expect(r.marco.grupos).toEqual([]);
    expect(r.marco.candidatos.every(c => c.impedimentos.some(i => i.motivo === 'grupo_de_otro_estado'))).toBe(true);
  });
  it('un cambio exacto termina el estado anterior el día previo, sin continuidad geométrica implícita', () => {
    const d = estadosFixture(), old = d.estados[0]!;
    d.cambios.push({ id: 'c', titulo: 'Cambio ficticio', tipo: ['estatus'], fecha: { tipo: 'dia', valor: '2000-02-01', certeza: 'alta' }, fuentes: [], afecta: ['entidad'], geometria: { efecto: 'ninguno_declarado', continuidad: [] } });
    old.vigencia.hasta = { cambio: 'c' };
    d.estados.push({ ...clonar(old), id: 'segundo', vigencia: { ...old.vigencia, desde: { cambio: 'c' }, hasta: { abierto: 'vigente_al_cierre_del_alcance' } }, geometria: [], geometriaDisponible: false });
    const cat = indexarCatalogo(d);
    expect(resolverEstado(cat, consultaFixture('2000-01-31')).entidades[0]!.estados.map(s => s.estadoId)).toEqual(['estado']);
    for (const dia of ['2000-02-01', '2000-02-02']) {
      const r = resolverEstado(cat, consultaFixture(dia)); expect(r.entidades[0]!.estados).toMatchObject([{ estadoId: 'segundo', vigencia: 'cierta' }]); expect(r.marco.aplicable).toBe(false);
    }
  });
  it('fechas de cambio sin cota conocida nunca acreditan continuidad o certeza ilimitada', () => {
    const d = estadosFixture(); d.cambios.push({ id: 'desconocido', titulo: 'Inicio desconocido', tipo: ['creacion'], fecha: { tipo: 'sin_dato', certeza: 'sin_dato' }, fuentes: [], afecta: ['entidad'], geometria: { efecto: 'no_evaluado', continuidad: [] } });
    d.estados[0]!.vigencia.desde = { cambio: 'desconocido' };
    const r = resolverEstado(indexarCatalogo(d), consultaFixture('2000-01-03'));
    expect(r.entidades[0]!.estados[0]).toMatchObject({ vigencia: 'posible', motivoPosible: 'sin_tramo_cierto' }); expect(r.marco.aplicable).toBe(false);
  });
  it('no muta entradas congeladas, no comparte resultados y no conserva una escena anterior', () => {
    const d = clonar(DOC), antes = JSON.stringify(d), q = consultaFixture('1869-09-16'); freeze(d); freeze(q);
    const c = indexarCatalogo(d), a = resolverEstado(c, q), b = resolverEstado(c, q);
    expect(a).toEqual(b); expect(JSON.stringify(d)).toBe(antes);
    a.entidades[0]!.estados[0]!.certeza.existencia = 'sin_dato'; a.marco.grupos.length = 0;
    expect(resolverEstado(c, q)).toEqual(b); expect(Object.isFrozen(c.doc.estados[0])).toBe(true);
    run('1957-03-10'); expect(resolverEstado(c, q)).toEqual(b);
  });
  it('el índice no cambia si después se modifica el documento original', () => {
    const d = estadosFixture(), c = indexarCatalogo(d), q = consultaFixture('2000-01-03'), a = resolverEstado(c, q);
    d.estados[0]!.nombre = 'Modificado'; d.portadores = {}; expect(resolverEstado(c, q)).toEqual(a);
  });
  it('rechaza un índice inventado y un intervalo invertido', () => {
    expect(() => resolverEstado({ doc: DOC }, consultaFixture('1960-01-01'))).toThrow(/indexarCatalogo/);
    expect(() => run('1960-01-02', '1960-01-01')).toThrow(/invertido/);
  });
  it.each(['role', 'norma', 'portador', 'plano', 'duplicado', 'certeza', 'fecha'])('rechaza forma/referencias incompatibles: %s', caso => {
    const d = estadosFixture();
    if (caso === 'role') Object.assign(d, { role: 'otro' });
    if (caso === 'norma') d.estados[0]!.fuentes = [{ ref: 'no-existe', relacion: 'constitutiva' }];
    if (caso === 'portador') d.estados[0]!.geometria[0]!.portador = 'no-existe';
    if (caso === 'plano') { d.estados[0]!.condicion = 'no-existe'; d.vocabulario.condiciones['no-existe'] = { etiqueta: 'X', tiposEntidad: ['jurisdiccion'], categoriaB1: null }; }
    if (caso === 'duplicado') d.estados.push(clonar(d.estados[0]!));
    if (caso === 'certeza') Object.assign(d.estados[0]!.certeza, { existencia: 'inventada' });
    if (caso === 'fecha') d.alcance.hasta = '2000-02-30';
    expect(() => indexarCatalogo(d)).toThrow(/incompatible con H0/);
  });
  it('la leyenda ya redactada contiene fecha, año y naturaleza retrospectiva con la negación obligatoria', () => {
    const r = run('1982-05-15'); expect(r.leyenda.advertencia).toBe(DOC.warning); expect(r.leyenda.estadoAl).toBe('Estado al 1982-05-15');
    expect(r.leyenda.geometria).toContain('1960 (referencia condicionada)'); expect(r.leyenda.geometria).toContain('no es una frontera acreditada de la época');
    expect(run('1869-09-16').leyenda.geometria).toContain('observación en la fecha del censo');
    expect(run('1869-09-15', '1869-09-17').leyenda.estadoAl).toBe('Estado al entre 1869-09-15 y 1869-09-17');
    expect(run('1914-06-01').leyenda.geometria).toBeNull();
  });
});

describe('H1-FIX — planos y compatibilidad permanente E2 + E3 reales', () => {
  const tiempos = JSON.parse(readFileSync(resolve(ROOT, 'public/data/estados/tiempos.json'), 'utf8')) as TiemposDoc;
  const story = JSON.parse(readFileSync(resolve(ROOT, 'public/data/narrative/story.json'), 'utf8')) as { scenes: Array<{ id: string }> };
  const viewer = JSON.parse(readFileSync(resolve(ROOT, 'public/data/census/viewer-metadata.json'), 'utf8')) as { cortes: Array<{ periodId: string }> };
  const eventos = JSON.parse(readFileSync(resolve(ROOT, 'public/data/narrative/eventos.json'), 'utf8')) as {
    events: Record<string, { retained?: boolean; state?: string; summary?: string }>;
    sceneEvents: Record<string, string[]>; cultural: { eventos: Array<{ key: string }> };
  };
  const consulta = (id: string) => consultaDeEntrada(id, tiempos, { compilacion: 'revision' });
  const real = (id: string) => resolverEstado(CAT, consulta(id));
  const sinOrganizar = ['chaco', 'chubut', 'formosa', 'la-pampa', 'misiones', 'patagonia', 'tierra-del-fuego'];
  const corregidos = [
    ['event:6D:6d-invasiones-britanicas-1806', '1806-06-25'],
    ['event:6D:6d-defensa-buenos-aires-1807', '1807-07-05'],
    ['event:6E:g0403-georgias', '1982-04-03'],
    ['event:6E:g0528', '1982-05-28'],
    ['event:6E:g0611', '1982-06-11'],
    ['event:6E:p2013', '2013-03-10'],
  ] as const;

  it('cubre exactamente 54 escenas, 10 censos, 144 acontecimientos, tres culturales y un epílogo', () => {
    const expected = [...story.scenes.map(s => `scene:${s.id}`), ...viewer.cortes.map(c => `census:${c.periodId}`),
      ...Object.keys(eventos.events).map(id => `event:${id}`), ...eventos.cultural.eventos.map(e => `event:${e.key}`), 'epilogo:malvinas-2026'];
    expect([story.scenes.length, viewer.cortes.length, Object.keys(eventos.events).length, eventos.cultural.eventos.length]).toEqual([54, 10, 144, 3]);
    expect(Object.keys(tiempos.entradas).sort()).toEqual(expected.sort());
    expect(expected).toHaveLength(212);
    expect(Object.values(tiempos.entradas).filter(t => t.modo === 'sin_estado')).toHaveLength(8);
  });

  it.each(Object.entries(tiempos.entradas))('consume %s sin cambiar fecha, certeza, derechos o política geométrica', (id, entrada) => {
    const q = consulta(id), r = resolverEstado(CAT, q);
    expect(q).toMatchObject({ entradaId: id, tipo: entrada.tipo, hilo: entrada.hilo, modo: entrada.modo });
    expect(resolverEstado(CAT, q)).toEqual(r);
    expect(r.derechos.publicable).toBe(false);
    expect(r.marco.politica).toBe('marco_completo');
    if (entrada.modo === 'sin_estado') {
      expect(q.fecha).toBeNull();
      expect(r).toMatchObject({ catalogo: 'sin_estado_por_entrada', entidades: [], marco: { grupos: [], portador: null, motivoSinDibujo: 'entrada_editorial' } });
    } else {
      const f = fechaCatACotas(entrada.fechaDeEstado as FechaCat);
      expect(q.fecha).toMatchObject({ desde: f.lo, hasta: f.hi });
      expect(q.geometria).toBe(entrada.geometria);
      if (entrada.geometria === 'suprimida') expect(r.marco).toMatchObject({ aplicable: false, grupos: [], portador: null, motivoSinDibujo: 'suprimida_por_la_entrada' });
      if (r.catalogo === 'antes_del_alcance' || r.catalogo === 'despues_del_alcance') expect(r.entidades).toEqual([]);
      if (r.catalogo === 'dentro_del_alcance' && q.fecha!.desde !== q.fecha!.hasta) expect(r.avisos.some(a => a.codigo === 'consulta_con_incertidumbre')).toBe(true);
    }
    if (!r.marco.aplicable) {
      expect(r.marco.grupos).toEqual([]); expect(r.marco.portador).toBeNull();
      expect(r.entidades.every(e => !e.dibujo.dibujar)).toBe(true);
    }
    for (const e of r.entidades) for (const s of e.estados) expect(s.certeza, `${id}/${s.estadoId}`).toEqual(DOC.estados.find(x => x.id === s.estadoId)!.certeza);
    const publico = resolverEstado(CAT, consultaDeEntrada(id, tiempos, { compilacion: 'publica' }));
    expect(publico).toMatchObject({ entidades: [], marco: { grupos: [], candidatos: [], impedimentos: [], portador: null, motivoSinDibujo: 'compilacion_publica_sin_aprobacion' }, leyenda: { geometria: null }, derechos: { publicable: false } });
  });

  it('las 172 relaciones reales respetan la fecha propia del acontecimiento aunque reciban su escena padre', () => {
    let relaciones = 0;
    for (const [sceneId, keys] of Object.entries(eventos.sceneEvents)) for (const key of keys) {
      const id = `event:${key}`;
      expect(consultaDeEntrada(id, tiempos, { compilacion: 'revision', entradaPadre: `scene:${sceneId}` }), `${id}/${sceneId}`).toEqual(consulta(id));
      relaciones++;
    }
    expect(relaciones).toBe(172);
  });

  it.each([true, false])('separa los siete espacios nacionales de las reclamaciones, plano explícito: %s', explicito => {
    const doc = clonar(DOC);
    if (!explicito) delete doc.vocabulario.condiciones.espacio_nacional_sin_organizar!.plano;
    const r = resolverEstado(indexarCatalogo(doc), consultaFixture('1869-09-16'));
    const nacionales = r.entidades.filter(e => e.estados.some(s => s.condicion === 'espacio_nacional_sin_organizar'));
    expect(nacionales.map(e => e.entidad).sort()).toEqual(sinOrganizar);
    for (const e of nacionales) {
      expect(e.planos).toEqual({ jurisdiccionNominal: null, nacionalSinOrganizacion: true, reclamacion: false, controlEfectivo: 'no_evaluado' });
      expect(e.estados[0]!.plano).toBe('nacional_sin_organizacion');
      expect(e.estados[0]!.fuentes.some(f => f.ref === 'ley-28-1862')).toBe(true);
    }
    expect(r.entidades.find(e => e.entidad === 'antartida-islas')!.planos).toMatchObject({ nacionalSinOrganizacion: false, reclamacion: true });
    expect(r.entidades.find(e => e.entidad === 'buenos-aires')!.planos).toMatchObject({ nacionalSinOrganizacion: false, reclamacion: false });
  });

  it('el nuevo plano no vuelve cierto un estado posible dentro de una transición', () => {
    const r = run('1862-10-13', '1862-10-17');
    for (const id of sinOrganizar) expect(r.entidades.find(e => e.entidad === id)).toMatchObject({ vigencia: 'posible', planos: { nacionalSinOrganizacion: true, reclamacion: false, controlEfectivo: 'no_evaluado' } });
    expect(r.marco).toMatchObject({ aplicable: false, grupos: [], motivoSinDibujo: 'estado_posible_no_cierto' });
  });

  it.each(corregidos)('%s consulta su inicio documentado %s y conserva la duración como metadato', (id, dia) => {
    const t = tiempos.entradas[id]!;
    if (t.modo !== 'estado') throw new Error('Se requiere un acontecimiento con estado');
    expect(t.criterio).toBe('inicio_del_acontecimiento');
    expect(t.duracion?.desde).toBe(dia); expect(t.incertidumbre).toBeUndefined();
    expect(consulta(id).fecha).toEqual({ desde: dia, hasta: dia, etiqueta: dia });
    const sinDuracion = clonar(tiempos), otro = sinDuracion.entradas[id]!;
    if (otro.modo !== 'estado') throw new Error('Se requiere un acontecimiento con estado');
    delete otro.duracion;
    expect(consultaDeEntrada(id, sinDuracion, { compilacion: 'revision' })).toEqual(consulta(id));
    expect(real(id).avisos.some(a => a.codigo === 'consulta_con_incertidumbre')).toBe(false);
  });

  it('malvinas-07 consulta el 3 de abril, sin confundir toda la guerra con una fecha incierta', () => {
    const q = consulta('scene:malvinas-07'), r = resolverEstado(CAT, q);
    expect(q.fecha).toEqual({ desde: '1982-04-03', hasta: '1982-04-03', etiqueta: '1982-04-03' });
    expect(r.marco).toMatchObject({ grupos: [], portador: null, motivoSinDibujo: 'suprimida_por_la_entrada' });
    const e = r.entidades.find(e => e.entidad === 'antartida-islas')!;
    expect(e.planos.controlEfectivo).toMatchObject([{ agente: 'Argentina', tipo: 'administracion_de_facto', vigencia: 'cierta' }]);
    expect(e.planos.controlEfectivo).toHaveLength(1);
    expect(e.planos).toMatchObject({ nacionalSinOrganizacion: false, reclamacion: false });
  });

  it('conserva las nueve incertidumbres justificadas sin que el metadato escoja una candidata', () => {
    const intervalos = Object.entries(tiempos.entradas).filter(([, t]) => t.modo === 'estado' && t.fechaDeEstado.tipo === 'intervalo');
    expect(intervalos).toHaveLength(9);
    for (const [id, t] of intervalos) {
      if (t.modo !== 'estado') throw new Error('Se requiere fecha de estado');
      expect(t.incertidumbre?.causa).toBeTruthy(); expect(t.duracion).toBeUndefined();
      const sinCausa = clonar(tiempos), sin = sinCausa.entradas[id]!;
      if (sin.modo !== 'estado') throw new Error('Se requiere fecha de estado');
      delete sin.incertidumbre;
      expect(consultaDeEntrada(id, sinCausa, { compilacion: 'revision' })).toEqual(consulta(id));
    }
    const r = real('scene:s14');
    expect(r.marco.aplicable).toBe(false);
    expect(r.entidades.find(e => e.entidad === 'formosa')!.estados.map(s => s.vigencia)).toEqual(['posible', 'posible']);
    // E19 tanda 2: CF-LEY-1532 resuelto; la incertidumbre de s14 es la transición sanción → promulgación.
    expect(r.avisos.some(a => a.codigo === 'transicion_incierta' && a.nivel === 'impide_dibujo')).toBe(true);
  });

  it('los 25 cierres derivados incluyen el 31/12/1994 y las consultas no extrapolan al año siguiente', () => {
    const abiertos = DOC.estados.filter(s => 'abierto' in s.vigencia.hasta);
    expect(abiertos).toHaveLength(25);
    const r30 = run('1994-12-30'), r31 = run('1994-12-31');
    for (const s of abiertos) {
      expect(s.vigencia.tramoCierto.hasta).toBe('1994-12-31');
      if (s.vigencia.tramoCierto.desde && s.vigencia.tramoCierto.desde <= '1994-12-31') expect(r31.entidades.flatMap(e => e.estados)).toContainEqual(expect.objectContaining({ estadoId: s.id, vigencia: 'cierta' }));
      for (const g of s.geometria) expect(g.usoComoReferencia.ventana.hasta).toBe('1994-12-31');
    }
    expect(r31.entidades).toEqual(r30.entidades);
    expect(r31.entidades.find(e => e.entidad === 'ciudad-de-buenos-aires')!.vigencia).toBe('posible');
    expect(r31.marco.aplicable).toBe(false);
    expect(run('1995-01-01')).toMatchObject({ catalogo: 'despues_del_alcance', entidades: [], marco: { grupos: [], portador: null, motivoSinDibujo: 'consulta_fuera_del_alcance' } });
  });

  it('mantiene 19 supresiones, tres retenciones de acontecimientos y las restricciones de sus fuentes', () => {
    const suprimidas = Object.keys(tiempos.entradas).filter(id => consulta(id).modo === 'estado' && consulta(id).geometria === 'suprimida');
    expect(suprimidas).toHaveLength(19);
    expect(suprimidas.filter(id => id.startsWith('scene:')).sort()).toEqual(['scene:malvinas-06', 'scene:malvinas-07', 'scene:malvinas-08', 'scene:s20']);
    const retenidos = Object.entries(eventos.events).filter(([, e]) => e.retained || e.state === 'retenido');
    expect(retenidos.map(([key]) => key).sort()).toEqual(['ret:ley-14037-1951', 'ret:ley-23775-1990', 'ret:ley-947-1878']);
    for (const [key, e] of retenidos) {
      expect(tiempos.entradas[`event:${key}`]).toHaveProperty('retenido', true);
      if (e.summary) expect(JSON.stringify(real(`event:${key}`))).not.toContain(e.summary);
    }
    const refs = new Set(DOC.cambios.filter(c => c.restricciones?.length).flatMap(c => c.fuentes.map(f => f.ref)));
    for (const id of ['scene:s16', 'scene:s17', 'census:corte-1991']) for (const e of real(id).entidades) for (const s of e.estados) for (const f of s.fuentes) {
      expect(f.restringida, `${id}/${f.ref}`).toBe(refs.has(f.ref));
      if (f.restringida) expect(f.motivoRestriccion).toBe('retencion-editorial');
    }
  });

  it('los culturales event: y el epílogo siguen sin estado ni herencia', () => {
    for (const c of eventos.cultural.eventos) {
      const id = `event:${c.key}`;
      expect(consulta(id)).toMatchObject({ tipo: 'cultural', hilo: 'cultural', modo: 'sin_estado', fecha: null });
      expect(real(id).entidades).toEqual([]);
    }
    const antes = real('epilogo:malvinas-2026'); real('census:corte-1991');
    expect(real('epilogo:malvinas-2026')).toEqual(antes);
    expect(antes).toMatchObject({ catalogo: 'sin_estado_por_entrada', entidades: [], marco: { grupos: [], portador: null, motivoSinDibujo: 'entrada_editorial' } });
  });
});
