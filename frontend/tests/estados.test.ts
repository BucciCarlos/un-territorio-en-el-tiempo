/**
 * R2-C / E1 · catálogo de estados históricos: contrato de datos, validadores históricos y de derechos, compatibilidad con B1/B2 y compuerta.
 * Datos REALES; las mutaciones de los casos negativos se hacen sobre copias en memoria.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { adyacenciasDe, buildEstadosDoc, dayBefore, fechaBounds, PLANOS, stable, tramoDeEstado, validateEstados } from '../scripts/lib/estados.mjs';
import { buildInventory, defaultPaths, evaluate, loadReview, parseLedger, REQUIRED_SCOPES } from '../scripts/lib/publication.mjs';

const ROOT = resolve(__dirname, '..');
const read = (p: string) => readFileSync(resolve(ROOT, p), 'utf8');
const CAT = JSON.parse(read('content/estados.base.json'));
const JUR = JSON.parse(read('content/jurisdicciones.base.json'));
const EVENTOS = JSON.parse(read('public/data/narrative/eventos.json')).events;
// E19: el generador recibe además la vecindad de grupos de cada portador (líneas compartidas del archivo de atribución), como build-estados.mjs.
const CTX = { jur: JUR, eventos: EVENTOS, adyacencias: adyacenciasDe(JUR, (c: string) => JSON.parse(read(`public/data/geo/jurisdicciones/${c}.json`))) };
const clone = <T,>(x: T): T => structuredClone(x);
const run = (cat: any = CAT, ctx: any = CTX) => validateEstados(cat, ctx);
const errs = (cat: any, ctx: any = CTX) => run(cat, ctx).errors.join('\n');
const mut = (f: (c: any) => void) => { const c = clone(CAT); f(c); return errs(c); };
const state = (c: any, id: string) => c.estados.find((s: any) => s.id === id);
const change = (c: any, id: string) => c.cambios.find((x: any) => x.id === id);
const enabled = Object.entries<any>(JUR.cortes).filter(([, s]) => s.habilitado);
const DOC = JSON.parse(read('public/data/estados/estados.json'));
const estadoDe = (ent: string) => DOC.estados.filter((s: any) => s.entidad === ent);

describe('catálogo real', () => {
  it('es válido: sin intervalos incompatibles, cambios sin respaldo, fuentes insuficientes, fechas contradictorias ni anacronismos', () => {
    expect(run().errors).toEqual([]);
  });
  it('lo publicado coincide byte a byte con lo que se genera (equivale a «npm run estados:check»)', () => {
    expect(read('public/data/estados/estados.json')).toBe(stable(buildEstadosDoc(CAT, CTX)));
  });
  it('cubre 1862–1994 con las entidades de la tabla de atribuciones y las de investigación 6S; toda fila de la tabla encaja en un estado', () => {
    expect(CAT.alcance).toMatchObject({ desde: '1862-01-01', hasta: '1994-12-31' });
    const { info } = run();
    const reglas = enabled.reduce((n, [, s]) => n + s.reglas.length, 0);
    expect(info.observaciones).toHaveLength(reglas - CAT.reglasSinEstado.length);
    for (const [, s] of enabled) for (const r of s.reglas) if (!CAT.reglasSinEstado.includes(r.fila)) expect(CAT.entidades[r.fila], r.fila).toBeTruthy();
    expect(DOC.counts).toMatchObject({ entidades: Object.keys(CAT.entidades).length, estados: CAT.estados.length, cambios: CAT.cambios.length });
  });
  it('separa existencia, condición, límites, vigencia, fuentes, geometría, derechos y control en cada estado', () => {
    for (const s of DOC.estados) {
      expect(['alta', 'media', 'baja', 'sin_dato']).toContain(s.certeza.existencia);
      expect(['alta', 'media', 'baja', 'sin_dato']).toContain(s.certeza.condicion);
      expect(['media', 'baja', 'sin_dato']).toContain(s.certeza.limites);
      expect(s.vigencia.desde).toBeTruthy(); expect(s.vigencia.hasta).toBeTruthy(); expect(s.vigencia.tramoCierto).toBeTruthy();
      expect(Array.isArray(s.fuentes)).toBe(true);
      expect(typeof s.geometriaDisponible).toBe('boolean');
      expect(s.control === undefined).toBe(false);
      expect(s.derechos.publicable).toBe(false);
      expect(s.derechos.bloqueos).toContain('aprobacion-humana-pendiente');
      expect(s.derechos.bloqueos).not.toContain('licencia-insumo-censal-pendiente'); // E20: permiso del productor aceptado expresamente
    }
  });
  it('las geometrías enlazadas son observaciones retrospectivas con referencia condicionada: nunca fronteras acreditadas', () => {
    let n = 0;
    for (const s of DOC.estados) for (const g of s.geometria) {
      n++;
      expect(g.uso).toBe('observacion');
      expect(g.fronteraAcreditada).toBe(false);
      expect(g.naturaleza).toBe('retrospectiva_censal');
      expect(g.usoComoReferencia.condicionada).toBe(true);
      expect(g.usoComoReferencia.requiere).toMatch(/resolutor/);
      expect(g.limitaciones.length >= 0).toBe(true);
      expect(DOC.portadores[g.portador]).toBeTruthy();
      expect(s.limitaciones).toContain('geometria-retrospectiva');
    }
    expect(n).toBeGreaterThan(100);
    for (const p of Object.values<any>(DOC.portadores)) {
      expect(p.fronterasHistoricasAcreditadas).toBe(false);
      expect(p.controlEfectivo).toBe(false);
      expect(p.license).toEqual(JUR.geometria.fuente.license);
      expect(p.derechos.publicable).toBe(false);
      expect(p.derechos.bloqueos).toContain('aprobacion-humana-pendiente');
    }
    expect(DOC.portadores['atribucion-1914']).toBeUndefined();
  });
});

describe('fechas: exactas, aproximadas e intervalos documentados', () => {
  it('fechaBounds conserva la incertidumbre: día, mes, año, intervalo y cotas abiertas', () => {
    expect(fechaBounds({ tipo: 'dia', valor: '1872-10-11' })).toEqual({ lo: '1872-10-11', hi: '1872-10-11' });
    expect(fechaBounds({ tipo: 'mes', valor: '1955-02' })).toEqual({ lo: '1955-02-01', hi: '1955-02-28' });
    expect(fechaBounds({ tipo: 'anio', valor: '1860' })).toEqual({ lo: '1860-01-01', hi: '1860-12-31' });
    expect(fechaBounds({ tipo: 'intervalo', desde: '1955-06-15', hasta: '1955-06-30' })).toEqual({ lo: '1955-06-15', hi: '1955-06-30' });
    expect(fechaBounds({ tipo: 'anterior_a', valor: '1960-01-01' })).toEqual({ lo: null, hi: '1960-01-01' });
    expect(fechaBounds({ tipo: 'sin_dato' })).toEqual({ lo: null, hi: null });
    expect(fechaBounds({ tipo: 'dia', valor: '1955-02-30' }).error).toBeTruthy();
    expect(fechaBounds({ tipo: 'intervalo', desde: '1955-06-30', hasta: '1955-06-15' }).error).toBeTruthy();
    expect(dayBefore('1872-10-11')).toBe('1872-10-10');
  });
  it('ningún cambio con conflicto de fecha abierto usa un día artificial: todos son intervalos con candidatas', () => {
    const abiertos = CAT.conflictos.filter((c: any) => c.tema === 'fecha' && c.resolucion === 'abierta');
    // E19 tanda 2: CF-LEY-1532 se resolvió con el texto del Registro Nacional (sanción/promulgación); quedan cuatro abiertos.
    expect(abiertos.length).toBeGreaterThanOrEqual(4);
    expect(abiertos.map((c: any) => c.id)).toEqual(expect.arrayContaining(['CF-ZONA-FIN', 'CF-DL-21178', 'CF-CN-1994']));
    expect(CAT.conflictos.find((c: any) => c.id === 'CF-LEY-1532').resolucion).toBe('resuelta');
    for (const cf of abiertos) for (const id of cf.afecta.cambios) {
      const c = change(CAT, id);
      expect(c.fecha.tipo, id).toBe('intervalo');
      expect(c.fecha.candidatas.length, id).toBeGreaterThanOrEqual(2);
    }
  });
  it('contradicciones de R2-C conservadas, no corregidas en silencio: Ley 1532, Ley 14.408, Decreto 9375, Zona Militar, Ley 954, Ley 1149, Decreto 15.035, capitalización de 1880', () => {
    const ids = CAT.conflictos.map((c: any) => c.id);
    for (const id of ['CF-LEY-1532', 'CF-LEY-14408', 'CF-DECRETO-9375', 'CF-ZONA-FIN', 'CF-LEY-954', 'CF-LEY-1149', 'CF-DL-15035', 'CF-CABA-1880', 'CF-PROV-1955', 'CF-LEY-1265', 'CF-INTENDENCIAS-1782', 'CF-DL-21178', 'CF-CN-1994']) expect(ids).toContain(id);
    expect(change(CAT, 'C-1884-ley-1532').fecha).toMatchObject({ tipo: 'intervalo', desde: '1884-10-01', hasta: '1884-10-16' });
    expect(change(CAT, 'C-1955-ley-14408').fecha).toMatchObject({ desde: '1955-06-15', hasta: '1955-06-30', candidatas: ['1955-06-15', '1955-06-16'] });
    expect(change(CAT, 'C-1955-ley-14408').legal).toEqual({ sancion: '1955-06-16', promulgacion: '1955-06-28', publicacion: '1955-06-30' });
    // las discrepancias que el texto oficial resolvió quedan como «resueltas», con su justificación: la fecha del decreto y la de su publicación no se contradicen
    for (const id of ['CF-DECRETO-9375', 'CF-LEY-954', 'CF-LEY-1149']) { const cf = CAT.conflictos.find((c: any) => c.id === id); expect(cf.resolucion, id).toBe('resuelta'); expect(cf.justificacion.length, id).toBeGreaterThan(20); }
    expect(change(CAT, 'C-1943-decreto-9375').fecha).toMatchObject({ tipo: 'intervalo', desde: '1943-09-21', hasta: '1943-09-30', certeza: 'alta' });
    expect(change(CAT, 'C-1943-decreto-9375').legal).toEqual({ publicacion: '1943-09-30' });
    expect(change(CAT, 'C-1956-dl-21178').fecha.candidatas).toEqual(['1957-01-01', '1957-03-01']);
    expect(change(CAT, 'C-1994-art-129').fecha.candidatas).toEqual(['1994-08-22', '1994-08-23', '1994-08-24', '1995-01-10']);
    expect(change(CAT, 'C-1955-zona-fin').fecha.candidatas).toEqual(['1955-06-28', '1955-07-20', '1955-07-28']);
    // los conflictos fuera del alcance poblado no afectan a ningún estado ni cambio
    const interm = CAT.conflictos.find((c: any) => c.id === 'CF-INTENDENCIAS-1782');
    expect(interm.alcanceCatalogo).toBe('fuera_de_E1');
    expect(interm.afecta).toEqual({ cambios: [], estados: [] });
    // las escenas del atlas no se modificaron: siguen rotulando 15-06 / 16-10 (la corrección no se aplica aquí)
    expect(EVENTOS['5D:ley-14408-1955'].date).toMatch(/15 de junio de 1955/);
    expect(EVENTOS['5D:ley-1532-1884'].date).toMatch(/16 de octubre de 1884/);
  });
  it('la Zona Militar: extinción en intervalo acotado por atestaciones (censos de 1947 y 1960), sin norma, certeza baja y tres fechas candidatas', () => {
    const c = change(CAT, 'C-1955-zona-fin');
    expect(c.fecha).toMatchObject({ tipo: 'intervalo', desde: '1947-05-13', hasta: '1960-01-01', certeza: 'baja' });
    expect(c.sinNorma.motivo).toMatch(/ninguna norma oficial leída/);
    expect(c.fuentes).toEqual([]);
    const z = state(CAT, 'E-zona-militar-comodoro-rivadavia-1');
    expect(z.certeza).toMatchObject({ existencia: 'alta', condicion: 'media' });
    expect(z.limitaciones).toEqual(expect.arrayContaining(['zona-sin-fin-documentado', 'censo-1947-comodoro']));
  });
});

describe('condición administrativa ≠ continuidad geométrica', () => {
  it('Chaco: territorio → provincia por la Ley 14.037; la norma declara los límites del territorio (continuidad por norma) sin implicar ningún cambio de geometría', () => {
    expect(estadoDe('chaco').map((s: any) => s.condicion)).toEqual(['espacio_nacional_sin_organizar', 'territorio_nacional', 'provincia']);
    const c = change(CAT, 'C-1951-ley-14037');
    expect(c.tipo).toEqual(['estatus']);
    expect(c.geometria.efecto).toBe('ninguno_declarado');
    expect(c.geometria.continuidad.find((k: any) => k.entidad === 'chaco')).toMatchObject({ valor: 'declarada_por_norma', localizador: expect.stringMatching(/art\. 2/) });
    expect(c.restricciones).toEqual(['ret:ley-14037-1951']);
  });
  it('un cambio de estatus sin norma de límites NO declara continuidad geométrica: Misiones 1953, Formosa/Neuquén/Río Negro (art. 1.a) sí; Chubut y Santa Cruz cambian de extensión', () => {
    expect(change(CAT, 'C-1953-ley-14294').geometria.continuidad[0]).toMatchObject({ entidad: 'misiones', valor: 'no_acreditada' });
    const k = Object.fromEntries(change(CAT, 'C-1955-ley-14408').geometria.continuidad.map((x: any) => [x.entidad, x.valor]));
    expect(k).toMatchObject({ formosa: 'declarada_por_norma', neuquen: 'declarada_por_norma', 'rio-negro': 'declarada_por_norma', chubut: 'no_acreditada', 'santa-cruz': 'no_acreditada', 'tierra-del-fuego': 'ninguna' });
    expect(change(CAT, 'C-1955-ley-14408').tipo).toEqual(expect.arrayContaining(['estatus', 'extension']));
  });
  it('Tierra del Fuego: seis estados; entre 1955 y 1956 forma parte de la provincia del art. 1.c, un breve tramo posterior no tiene condición comprobada y la ley 23.775 crea la provincia sin delimitación', () => {
    const t = estadoDe('tierra-del-fuego');
    expect(t.map((s: any) => s.condicion)).toEqual(['espacio_nacional_sin_organizar', 'territorio_nacional', 'parte_de_otra_entidad', 'sin_atribucion', 'territorio_nacional', 'provincia']);
    expect(t[2].dentroDe).toBe('santa-cruz');
    expect(t[2].limitaciones).toEqual(expect.arrayContaining(['periodo-1955-1957', 'creada-por-ley-no-aplicada']));
    expect(t[3].certeza).toMatchObject({ existencia: 'sin_dato', condicion: 'sin_dato' });
    expect(t[3].limitaciones).toContain('tdf-1957-intervalo');
    expect(t[3].vigencia.tramoCierto.desde > t[3].vigencia.tramoCierto.hasta).toBe(true); // sin tramo cierto: E2 nunca debe dibujarlo
    expect(t[5].certeza).toMatchObject({ existencia: 'alta', condicion: 'alta', limites: 'baja' });
    expect(t[5].limitaciones).toContain('ley-23775-art1');
    expect(change(CAT, 'C-1990-ley-23775').fuentes.map((f: any) => f.ref)).toEqual(['ley-23775-1990', 'decreto-905-1990']);
    expect(change(CAT, 'C-1990-ley-23775').restricciones).toEqual(['ret:ley-23775-1990']);
  });
  it('Santa Cruz y la provincia del inciso c: «Patagonia» (Decreto 11.429/1955) hasta el Decreto-ley 21.178/1956, que fija los paralelos 46° y 52° y la denomina Santa Cruz', () => {
    const sc = estadoDe('santa-cruz');
    expect(sc.map((s: any) => s.condicion)).toEqual(['territorio_nacional', 'provincia', 'provincia']);
    expect(sc[1].nombre).toMatch(/Patagonia/);
    expect(sc[2].nombre).toBe('Provincia de Santa Cruz');
    const c = change(CAT, 'C-1956-dl-21178');
    expect(c.tipo).toEqual(['estatus', 'extension', 'nominal']);
    expect(c.geometria.efecto).toBe('extension_declarada');
    expect(change(CAT, 'C-1955-decreto-11429').tipo).toEqual(['nominal']);
    expect(CAT.conflictos.find((x: any) => x.id === 'CF-PROV-1955').resolucion).toBe('adoptada_provisional');
  });
  it('la Zona Militar: ampliada por el Decreto-ley 27.773/1944 (texto leído); el Decreto 11.429/1955 no la disuelve', () => {
    const c = change(CAT, 'C-1944-dl-27773');
    expect(c.tipo).toEqual(['extension']);
    expect(c.geometria.efecto).toBe('extension_declarada');
    expect(c.fecha).toMatchObject({ desde: '1944-10-10', hasta: '1944-10-17', certeza: 'alta' });
    expect(change(CAT, 'C-1944-zona-militar').fecha).toMatchObject({ desde: '1944-05-31', hasta: '1944-06-05' });
    const zv = CAT.conflictos.find((x: any) => x.id === 'CF-ZONA-FIN').versiones.map((v: any) => v.fuente).join(' ');
    expect(zv).toMatch(/NO menciona ni disuelve la zona/);
    expect(JUR.normas['decreto-11429-1955'].nota).toMatch(/No menciona ni disuelve la Zona Militar/);
  });
  it('las provincias creadas por ley conservan la incertidumbre de su instalación', () => {
    for (const e of ['chaco', 'la-pampa', 'misiones', 'formosa', 'neuquen', 'rio-negro', 'chubut', 'santa-cruz', 'tierra-del-fuego']) {
      const p = estadoDe(e).find((s: any) => s.condicion === 'provincia');
      expect(p.organizacion, e).toMatchObject({ estado: 'creada_por_ley', certeza: 'baja' });
      expect(p.limitaciones, e).toContain('instalacion-sin-datos');
    }
  });
  it('la Capital: dentro de la provincia hasta la capitalización; sin jurisdicción especial antes de 1880; su vigencia queda condicionada a la cesión', () => {
    const c = estadoDe('ciudad-de-buenos-aires');
    expect(c.map((s: any) => s.condicion)).toEqual(['parte_de_otra_entidad', 'capital_federal', 'ciudad_autonoma']);
    expect(change(CAT, 'C-1994-art-129').conflicto).toBe('CF-CN-1994');
    expect(c[2].organizacion.certeza).toBe('baja');
    expect(c[0].dentroDe).toBe('buenos-aires');
    expect(CAT.vocabulario.condiciones.capital_federal.noAntes.fecha).toBe('1880-09-20');
    const cambio = change(CAT, 'C-1880-ley-1029');
    expect(cambio.conflicto).toBe('CF-CABA-1880');
    expect(cambio.fecha.nota).toMatch(/cesión/);
    expect(cambio.tipo).toEqual(['estatus', 'extension']);
  });
  it('Los Andes: existe sin geometría disponible (1914 está condicionado) y su disolución consta en el texto del Boletín Oficial: decreto del 21-09-1943, publicado el 30-09-1943', () => {
    const l = estadoDe('los-andes');
    expect(l).toHaveLength(1);
    expect(l[0].geometriaDisponible).toBe(false);
    expect(l[0].certeza.condicion).toBe('media');
    expect(change(CAT, 'C-1943-decreto-9375').fecha.certeza).toBe('alta');
    expect(change(CAT, 'C-1943-decreto-9375').afecta).toEqual(['los-andes', 'salta', 'jujuy', 'catamarca']);
  });
  it('Malvinas y el sector antártico: reclamo sin fundamento normativo en el alcance, certeza baja; el control efectivo es evidencia aparte, con la guerra de 1982 como episodio acotado', () => {
    const a = estadoDe('antartida-islas');
    expect(a.map((s: any) => s.condicion)).toEqual(['espacio_reclamado', 'espacio_atribuido_por_norma', 'espacio_reclamado']);
    expect(a[0].sinFundamento.tipo).toBe('reclamo');
    expect(a[0].certeza).toMatchObject({ existencia: 'baja', condicion: 'baja' });
    expect(a[2].sinFundamento.motivo).toMatch(/artículo 1.*observado/);
    const guerra = a[1].control.find((k: any) => k.agente === 'Argentina');
    expect(guerra).toMatchObject({ tipo: 'administracion_de_facto', desde: { valor: '1982-04-02' }, hasta: { valor: '1982-06-14' } });
    expect(guerra.fuentes.map((f: any) => f.evento)).toEqual(['6E:g0402', '6E:g0614']);
    for (const k of a.flatMap((s: any) => s.control)) for (const f of k.fuentes) expect(EVENTOS[f.evento], f.evento).toBeTruthy();
    // el resto de los estados no afirma control efectivo alguno
    for (const s of DOC.estados.filter((x: any) => x.entidad !== 'antartida-islas')) expect(s.control).toEqual({ estado: 'no_evaluado' });
  });
});

describe('ventanas de uso de las geometrías retrospectivas (por estado)', () => {
  const tramo = (id: string) => DOC.estados.find((s: any) => s.id === id).vigencia.tramoCierto;
  it('cada ventana sale de las cotas de los cambios: el estado anterior termina el día previo a la primera fecha posible y el siguiente empieza en la última', () => {
    expect(tramo('E-chaco-1')).toMatchObject({ desde: '1862-10-17', hasta: '1872-10-10' });
    expect(tramo('E-chaco-2')).toMatchObject({ desde: '1872-10-18', hasta: '1951-07-19' }); // E19 tanda 2: Ley 576 aprobada el 18-X-1872 (H5)
    expect(tramo('E-formosa-2')).toMatchObject({ desde: '1884-10-16', hasta: '1955-06-14' });
    expect(tramo('E-tierra-del-fuego-4')).toMatchObject({ desde: '1957-03-19', hasta: '1990-04-25' });
    expect(tramo('E-puna-1').hasta).toBe('1900-01-08');
  });
  it('la observación debe caer con certeza dentro del estado: ninguna regla de la tabla queda en un tramo dudoso', () => {
    // E19 tanda 2: una reutilización homóloga declarada (forma 1869-chaco para E-chaco-2) NO es una observación de ese estado: se excluye.
    for (const s of DOC.estados) for (const g of s.geometria.filter((x: any) => !x.reutilizacion)) {
      expect(g.observadaEn.desde >= (s.vigencia.tramoCierto.desde ?? '0000'), s.id).toBe(true);
      expect(g.observadaEn.hasta <= (s.vigencia.tramoCierto.hasta ?? '9999'), s.id).toBe(true);
    }
  });
  it('la incertidumbre se propaga: la Capital y la Zona Militar acotan las ventanas globales más que la investigación previa', () => {
    expect(tramo('E-ciudad-de-buenos-aires-2').desde).toBe('1895-05-10');
    expect(tramo('E-zona-militar-comodoro-rivadavia-1')).toMatchObject({ desde: '1944-06-05', hasta: '1947-05-12' });
  });
});

describe('validadores: cada falla histórica, de fuentes o de derechos se detecta', () => {
  const has = (m: string, re: RegExp) => expect(m).toMatch(re);
  it('intervalos incompatibles', () => has(mut((c) => { change(c, 'C-1951-ley-14037').fecha = { tipo: 'intervalo', desde: '1951-08-10', hasta: '1951-07-20', certeza: 'alta' }; }), /intervalo inválido/));
  it('estado cuyo inicio es posterior a su fin', () => has(mut((c) => { change(c, 'C-1884-ley-1532').fecha = { tipo: 'dia', valor: '1990-01-01', certeza: 'alta' }; change(c, 'C-1884-ley-1532').legal = {}; }), /intervalos incompatibles|fuera de los límites|anacrónico/));
  it('cambio de estatus sin respaldo', () => has(mut((c) => { change(c, 'C-1957-dl-2191').fuentes = []; }), /sin norma constitutiva ni «sinNorma»|cambio de estatus sin respaldo/));
  it('cambio sin norma que pretende exactitud', () => has(mut((c) => { change(c, 'C-1955-zona-fin').fecha = { tipo: 'dia', valor: '1955-07-20', certeza: 'baja' }; delete change(c, 'C-1955-zona-fin').conflicto; }), /solo admite una fecha en intervalo/));
  it('fuentes ausentes o insuficientes', () => {
    has(mut((c) => { state(c, 'E-chaco-2').fuentes = []; }), /fuentes ausentes o insuficientes/);
    has(mut((c) => { state(c, 'E-formosa-2').certeza = { existencia: 'alta', condicion: 'alta', limites: 'media' }; }), /supera lo que permiten las fuentes|exige un documento con texto oficial leído/);
    has(mut((c) => { state(c, 'E-antartida-islas-1').certeza = { existencia: 'media', condicion: 'media', limites: 'baja' }; }), /sin fundamento.*no puede superar certeza «baja»/);
    has(mut((c) => { state(c, 'E-chaco-1').sinFundamento = { tipo: 'reclamo', motivo: 'x' }; }), /declara «sinFundamento» pero tiene fuentes/);
  });
  it('un estado no puede ser más cierto que su observación más débil ni que su existencia', () => {
    has(mut((c) => { state(c, 'E-cordoba-1').certeza = { existencia: 'alta', condicion: 'alta', limites: 'media' }; }), /supera la de su observación|supera lo que permiten|exige un documento/);
    has(mut((c) => { state(c, 'E-cordoba-1').certeza = { existencia: 'baja', condicion: 'media', limites: 'baja' }; }), /no puede ser más cierta que la existencia/);
    has(mut((c) => { state(c, 'E-chaco-1').certeza.limites = 'media'; }), /supera la de la reconstrucción observada/);
  });
  it('fechas legales contradictorias', () => {
    has(mut((c) => { change(c, 'C-1955-ley-14408').legal = { sancion: '1955-06-30', promulgacion: '1955-06-28', publicacion: '1955-06-30' }; }), /fechas legales contradictorias/);
    has(mut((c) => { change(c, 'C-1955-ley-14408').legal.sancion = '1955-06-17'; }), /contradice la fecha de la norma/);
  });
  it('conflicto de fecha abierto: no se admite un día artificial ni la ausencia de candidatas', () => {
    has(mut((c) => { change(c, 'C-1956-dl-21178').fecha = { tipo: 'dia', valor: '1957-01-01', certeza: 'media' }; }), /conflicto de fecha abierto/); // E19: CF-LEY-1532 ya no está abierto
    has(mut((c) => { delete change(c, 'C-1956-dl-21178').fecha.candidatas; }), /sin candidatas/);
    has(mut((c) => { change(c, 'C-1956-dl-21178').fecha.candidatas = ['1950-01-01', '1957-03-01']; }), /cae fuera de los límites/);
    has(mut((c) => { change(c, 'C-1994-art-129').fecha = { tipo: 'dia', valor: '1994-08-22', certeza: 'media' }; }), /conflicto de fecha abierto/);
  });
  it('uso anacrónico de entidades y condiciones', () => {
    has(mut((c) => { change(c, 'C-1880-ley-1029').fecha = { tipo: 'intervalo', desde: '1870-01-01', hasta: '1870-12-31', certeza: 'media' }; change(c, 'C-1880-ley-1029').legal = {}; }), /uso anacrónico/);
    has(mut((c) => { change(c, 'C-1900-ley-3906').fecha = { tipo: 'intervalo', desde: '1890-01-01', hasta: '1890-12-31', certeza: 'media' }; change(c, 'C-1900-ley-3906').legal = {}; }), /uso anacrónico|fuera de los límites/);
    has(mut((c) => { state(c, 'E-chaco-1').vigencia.desde = { abierto: 'anterior_al_alcance' }; }), /uso anacrónico: comienza antes del alcance/);
    has(mut((c) => { state(c, 'E-chaco-2').nombre = 'Provincia del Chaco'; }), /anacrónico para la condición/);
    has(mut((c) => { state(c, 'E-chaco-3').nombre = 'Territorio Nacional del Chaco'; }), /no corresponde a la condición/);
    has(mut((c) => { state(c, 'E-ciudad-de-buenos-aires-2').nombre = 'Ciudad Autónoma de Buenos Aires'; }), /no corresponde a la condición/);
  });
  it('confusión de geometrías censales con fronteras históricas', () => {
    has(mut((c) => { state(c, 'E-chaco-3').geometriaPropia = { tipo: 'frontera_acreditada' }; }), /geometría propia acreditada como frontera/);
    const j = clone(JUR); j.geometria.fronterasHistoricasAcreditadas = true;
    has(errs(CAT, { jur: j, eventos: EVENTOS }), /fronterasHistoricasAcreditadas/);
    has(mut((c) => { state(c, 'E-chaco-3').certeza.limites = 'alta'; }), /nunca superan certeza «media»/);
  });
  it('referencias no autorizadas para publicación', () => {
    has(mut((c) => { state(c, 'E-chaco-3').derechos = { publicable: true }; }), /derechos\.publicable debe ser false/);
    has(mut((c) => { c.conflictos[0].versiones[0].fuente = 'Fascículo ANIDA'; }), /material no publicable/);
  });
  it('un cambio de condición no implica un cambio de geometría, ni se asume continuidad', () => {
    has(mut((c) => { change(c, 'C-1951-ley-14037').geometria.continuidad = []; }), /debe declarar expresamente si hay continuidad geométrica/);
    has(mut((c) => { change(c, 'C-1951-ley-14037').geometria.continuidad[0].localizador = ''; }), /exige el localizador del artículo/);
    has(mut((c) => { change(c, 'C-1951-ley-14037').geometria.efecto = 'extension_declarada'; }), /sin cambio de «extension»/);
    has(mut((c) => { change(c, 'C-1900-ley-3906').tipo = ['creacion', 'extincion', 'extension']; change(c, 'C-1900-ley-3906').geometria.efecto = 'ninguno_declarado'; }), /un cambio de extensión no puede declarar «ninguno_declarado»/);
    has(mut((c) => { change(c, 'C-1957-dl-2191').fuentes[0].localizador = ''; }), /extensión declarada exige una norma con localizador/);
    has(mut((c) => { change(c, 'C-1951-ley-14037').tipo = ['nominal']; }), /cambia de condición|no declara «estatus»/);
    has(mut((c) => { change(c, 'C-1881-ley-1149').tipo = ['estatus']; }), /declara «estatus» sin que cambie la condición|conserva la condición/);
  });
  it('estado que contradice la tabla de atribuciones', () => {
    has(mut((c) => { state(c, 'E-chaco-2').condicion = 'provincia'; state(c, 'E-chaco-2').nombre = 'Provincia del Chaco'; }), /no corresponde a «territorio_nacional»|cambio .* conserva la condición|no declara/);
    has(mut((c) => { state(c, 'E-cordoba-1').vigencia.hasta = { cambio: 'C-1951-ley-14037' }; }), /debe caer con certeza en exactamente un estado|extinci/);
  });
  it('encadenamiento por entidad: hueco no declarado, creación sin respaldo y cambio inexistente', () => {
    has(mut((c) => { state(c, 'E-chaco-3').vigencia.desde = { cambio: 'C-1953-ley-14294' }; }), /no comparten el cambio de frontera|no declaran un hueco|debe caer/);
    has(mut((c) => { change(c, 'C-1884-ley-1532').tipo = ['estatus', 'extension']; }), /no declara «creacion»|no declara «extincion»/);
    has(mut((c) => { state(c, 'E-chaco-2').vigencia.hasta = { cambio: 'C-no-existe' }; }), /cambio inexistente/);
  });
  it('fuentes de control inexistentes y retenciones', () => {
    has(mut((c) => { state(c, 'E-antartida-islas-2').control[1].fuentes = [{ evento: '6E:no-existe' }]; }), /no existe/);
    has(mut((c) => { change(c, 'C-1951-ley-14037').restricciones = ['5D:ley-28-1862']; }), /no figura como retenido/);
  });
  it('relación con continuidad geométrica sin localizador', () => {
    has(mut((c) => { c.relaciones[0].continuidadGeometrica = 'declarada_por_norma'; }), /exige localizador/);
  });
});

describe('el esquema admite todo el período del atlas sin motores paralelos (fixture sintética, no es contenido)', () => {
  const cat = () => {
    const c: any = { schemaVersion: 1, titulo: 'fixture', alcance: { desde: '1500-01-01', hasta: '2026-12-31' }, vocabulario: clone(CAT.vocabulario), entidades: {}, cambios: [], estados: [], conflictos: [], relaciones: [] };
    c.entidades = {
      'region-pampeana': { tipo: 'region_presencia', nombre: 'Región de presencia documentada' },
      'ciudad-del-barco': { tipo: 'lugar', nombre: 'Ciudad del Barco (asentamiento)' },
      'gob-tucuman': { tipo: 'jurisdiccion', nombre: 'Gobernación del Tucumán' },
      'campeones': { tipo: 'capa_tematica', nombre: 'Campeones del mundo' },
    };
    const base = { limitaciones: [], control: { estado: 'no_evaluado' }, derechos: { publicable: false } };
    c.cambios = [{ id: 'C-1563', titulo: 'Creación de la gobernación', tipo: ['creacion'], fecha: { tipo: 'anio', valor: '1563', certeza: 'baja' }, fuentes: [], sinNorma: { motivo: 'sin documento leído' }, afecta: ['gob-tucuman'], geometria: { efecto: 'no_evaluado', continuidad: [] } }];
    c.cambios[0].fecha = { tipo: 'intervalo', desde: '1563-01-01', hasta: '1563-12-31', certeza: 'baja' };
    c.estados = [
      { ...base, id: 'E-1', entidad: 'region-pampeana', nombre: 'Sin organización estatal (prehispánico)', condicion: 'sin_organizacion_estatal', vigencia: { desde: { abierto: 'anterior_al_alcance' }, hasta: { abierto: 'vigente_al_cierre_del_alcance' } }, certeza: { existencia: 'baja', condicion: 'baja', limites: 'sin_dato' }, fuentes: [], sinFundamento: { tipo: 'inferencia', motivo: 'sin fuentes locales georreferenciadas' } },
      { ...base, id: 'E-2', entidad: 'ciudad-del-barco', nombre: 'Asentamiento documentado', condicion: 'asentamiento', vigencia: { desde: { abierto: 'anterior_al_alcance' }, hasta: { abierto: 'vigente_al_cierre_del_alcance' } }, certeza: { existencia: 'baja', condicion: 'baja', limites: 'sin_dato' }, fuentes: [], sinFundamento: { tipo: 'inferencia', motivo: 'sitio sin ubicar' } },
      { ...base, id: 'E-3', entidad: 'gob-tucuman', nombre: 'Gobernación del Tucumán', condicion: 'gobernacion', vigencia: { desde: { cambio: 'C-1563' }, hasta: { abierto: 'vigente_al_cierre_del_alcance' } }, certeza: { existencia: 'baja', condicion: 'baja', limites: 'sin_dato' }, fuentes: [], sinFundamento: { tipo: 'inferencia', motivo: 'cédula no leída' } },
      { ...base, id: 'E-4', entidad: 'campeones', nombre: 'Capa temática', condicion: 'tematica', vigencia: { desde: { abierto: 'anterior_al_alcance' }, hasta: { abierto: 'vigente_al_cierre_del_alcance' } }, certeza: { existencia: 'baja', condicion: 'baja', limites: 'sin_dato' }, fuentes: [], sinFundamento: { tipo: 'inferencia', motivo: 'no es una jurisdicción' } },
    ];
    return c;
  };
  const ctx = { jur: { normas: {}, limitaciones: {}, cortes: {}, geometria: { fronterasHistoricasAcreditadas: false } }, eventos: null };
  it('estados sin geometría, lugares, regiones de presencia y capas temáticas conviven con las jurisdicciones en un solo catálogo', () => {
    expect(validateEstados(cat(), ctx).errors).toEqual([]);
  });
  it('pero una condición solo se admite en el tipo de entidad que le corresponde', () => {
    const c = cat(); c.estados[1].condicion = 'provincia';
    expect(validateEstados(c, ctx).errors.join('\n')).toMatch(/no corresponde a una entidad de tipo lugar/);
  });
});

describe('compatibilidad con B1/B2 y compuerta de publicación', () => {
  const paths = defaultPaths(ROOT);
  it('no modifica la tabla de atribuciones ni sus salidas: las verificaciones de B1 siguen coincidiendo', () => {
    for (const [corte] of enabled) expect(JSON.parse(read(`public/data/geo/jurisdicciones/${corte}.json`)).corte).toBe(Number(corte));
    expect(DOC.portadores['atribucion-1947'].archivo).toBe('geo/jurisdicciones/1947.json');
    expect(JUR.geometria.fuente.license.status).toBe('verified');
  });
  it('las normas son las de la tabla de atribuciones (fuente única, sin segundo catálogo)', () => {
    for (const [k, n] of Object.entries<any>(DOC.normas)) expect(n.titulo, k).toBe(JUR.normas[k].titulo);
    expect(Object.keys(CAT)).not.toContain('normas');
  });
  it('una licencia pendiente sigue bloqueando el componente de estados incluso con una aprobación sintética', () => {
    const review = loadReview(paths.data);
    const doc = review.json('estados/estados.json');
    for (const p of Object.values<any>(doc.portadores)) p.license.status = 'pending';
    review.bytes.set('estados/estados.json', Buffer.from(JSON.stringify(doc)));
    const inv = buildInventory(review);
    const u = inv.byId.get('component:estados')!;
    expect(u.required).toBe(false);
    expect(u.componentFiles).toEqual(['estados/estados.json', 'estados/tiempos.json']);
    expect(u.problems.some((p: string) => /licencia pendiente/.test(p))).toBe(true);
    // El negativo modifica solo la proyección en memoria. La licencia pendiente no se oculta.
    expect(u.problems.some((p: string) => /"publicable"/.test(p))).toBe(false);
    expect(u.problems.filter((p: string) => !/licencia pendiente|"pending"/.test(p))).toEqual([]);
    const ledger = { declaracionPublica: 'PRUEBA SINTÉTICA.', aprobaciones: [{ unidad: 'component:estados', sha256: u.sha256, aprobadoPor: 'Persona ficticia', fecha: '2026-10-25', alcance: Object.fromEntries(REQUIRED_SCOPES[u.kind]!.map((s: string) => [s, true])), reconoce: [...u.acks] }] };
    const ev = evaluate(inv, ledger);
    expect(ev.approved.has('component:estados')).toBe(false);
    expect(ev.rejected.map((r: any) => r.id)).toContain('component:estados');
  });
  it('el registro real de aprobaciones no se tocó', () => {
    const real = parseLedger(read('content/aprobaciones.json'));
    expect(real.ledger.aprobaciones).toEqual([]);
    expect(real.ledger.declaracionPublica).toBe('');
  });
  it('el archivo publicable no filtra material restringido ni contenido interno', () => {
    const txt = read('public/data/estados/estados.json');
    expect(txt).not.toMatch(/anida|nc-nd|by-nc|ipums|research\/|ampliacion-concurso|R2-[A-Z]/i);
  });
});

describe('H1-FIX · planos de la condición y cierre del alcance', () => {
  const SIETE = ['E-chaco-1', 'E-formosa-1', 'E-misiones-1', 'E-la-pampa-1', 'E-tierra-del-fuego-1', 'E-chubut-1', 'E-patagonia-1'];
  it('el vocabulario separa jurisdicción nominal, espacio nacional sin organización, reclamación y organización interna; el control no es un plano', () => {
    expect(PLANOS).toEqual(['jurisdiccion_nominal', 'nacional_sin_organizacion', 'reclamacion', 'organizacion_interna', 'sin_atribucion']);
    const v = CAT.vocabulario.condiciones;
    expect(v.espacio_nacional_sin_organizar.plano).toBe('nacional_sin_organizacion');
    expect(v.espacio_reclamado.plano).toBe('reclamacion');
    expect(v.territorio_nacional.plano).toBe('jurisdiccion_nominal');
    expect(v.espacio_nacional_sin_organizar.categoriaB1).toBe('territorio_reclamado'); // la tabla B1 no se reinterpreta ni se usa para inferir el plano
    expect(PLANOS).not.toContain('control_efectivo');
  });
  it('los siete casos de 1862–1884/1878/1872 siguen siendo los mismos estados (fuente Ley 28, certeza, control no evaluado) con el plano nuevo', () => {
    const doc = JSON.parse(read('public/data/estados/estados.json'));
    const sin = CAT.estados.filter((s: any) => s.condicion === 'espacio_nacional_sin_organizar');
    expect(sin.map((s: any) => s.id).sort()).toEqual([...SIETE].sort());
    for (const s of sin) {
      expect(s.fuentes.map((f: any) => f.ref), s.id).toContain('ley-28-1862');
      expect(s.control, s.id).toEqual({ estado: 'no_evaluado' });
      expect(doc.vocabulario.condiciones[s.condicion].plano).toBe('nacional_sin_organizacion');
    }
    const rec = CAT.estados.filter((s: any) => s.condicion === 'espacio_reclamado').map((s: any) => s.entidad);
    expect(new Set(rec)).toEqual(new Set(['antartida-islas']));
  });
  it('un espacio nacional sin organizar no puede volver a clasificarse como reclamación, ni «reclamacion» aplicarse a otra condición', () => {
    expect(mut((c) => { c.vocabulario.condiciones.espacio_nacional_sin_organizar.plano = 'reclamacion'; })).toMatch(/nacional_sin_organizacion/);
    expect(mut((c) => { c.vocabulario.condiciones.territorio_nacional.plano = 'reclamacion'; })).toMatch(/espacio_reclamado/);
  });
  it('los estados abiertos al cierre valen hasta el 31-12-1994 inclusive (no hasta el 30) y nada vale el 01-01-1995', () => {
    const doc = JSON.parse(read('public/data/estados/estados.json'));
    const abiertos = doc.estados.filter((s: any) => s.vigencia.hasta.abierto === 'vigente_al_cierre_del_alcance');
    expect(abiertos).toHaveLength(25);
    const cubre = (s: any, dia: string) => (s.vigencia.tramoCierto.desde === null || dia >= s.vigencia.tramoCierto.desde) && dia <= s.vigencia.tramoCierto.hasta;
    // única excepción documentada: la Ciudad Autónoma (Constitución, art. 129) puede empezar hasta el 10-01-1995, después del cierre: su tramo cierto queda vacío (no se amplía el alcance)
    const sinTramo = abiertos.filter((s: any) => s.vigencia.tramoCierto.desde > s.vigencia.tramoCierto.hasta).map((s: any) => s.id);
    expect(sinTramo).toEqual(['E-ciudad-de-buenos-aires-3']);
    for (const s of abiertos.filter((x: any) => !sinTramo.includes(x.id))) {
      expect(cubre(s, '1994-12-30'), s.id).toBe(true);
      expect(cubre(s, '1994-12-31'), s.id).toBe(true);
      expect(cubre(s, '1995-01-01'), s.id).toBe(false);
    }
    for (const s of abiertos) for (const g of s.geometria ?? []) if (g.usoComoReferencia?.ventana) expect(g.usoComoReferencia.ventana.hasta, s.id).toBe('1994-12-31');
    expect(JSON.stringify(doc)).not.toMatch(/"hasta":"1994-12-30"/);
  });
  it('cerrar con un cambio SÍ termina el día anterior (la corrección es solo del cierre del alcance); el alcance no se amplió', () => {
    const al = { desde: '1862-01-01', hasta: '1994-12-31' };
    const cambios = new Map([['C-x', { fecha: { tipo: 'dia', valor: '1994-12-31', certeza: 'alta' } }]]);
    const cerrado = tramoDeEstado({ vigencia: { desde: { abierto: 'anterior_al_alcance' }, hasta: { cambio: 'C-x' } } }, cambios, al);
    expect(cerrado.ciertoHasta).toBe('1994-12-30');
    const abierto = tramoDeEstado({ vigencia: { desde: { abierto: 'anterior_al_alcance' }, hasta: { abierto: 'vigente_al_cierre_del_alcance' } } }, cambios, al);
    expect(abierto.ciertoHasta).toBe('1994-12-31');
    expect(CAT.alcance).toMatchObject(al);
    expect(CAT.estados).toHaveLength(53);
    expect(CAT.cambios).toHaveLength(19);
  });
});
