/**
 * R2-B1 · atribución administrativa por corte censal: tabla de equivalencias, script determinista, validadores históricos
 * y geométricos, y comportamiento de la compuerta de publicación con los dos componentes nuevos.
 * Datos REALES; las aprobaciones de los casos de compuerta son SINTÉTICAS y solo en memoria.
 */
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { assignUnits, buildCutDoc, buildMatrixDoc, certezaMaxima, dateRange, stable, validateTable } from '../scripts/lib/jurisdicciones.mjs';
import { buildInventory, compose, defaultPaths, evaluate, loadReview, parseLedger, REQUIRED_SCOPES, type Inventory, type Review } from '../scripts/lib/publication.mjs';
import { syntheticReview } from './publicationFixture';

const ROOT = resolve(__dirname, '..');
const DATA = defaultPaths(ROOT).data;
const read = (p: string) => readFileSync(resolve(ROOT, p));
const readJson = (p: string) => JSON.parse(read(p).toString('utf8'));
const TABLE = readJson('content/jurisdicciones.base.json');
const ENABLED = ['1869', '1895', '1947', '1960', '1991'];
const census = (y: string) => readJson(`public/data/geo/censos/${y}.geojson`);
const featuresOf = (y: string) => census(y).features;
const clone = <T,>(x: T): T => structuredClone(x);
const check = (t: any) => validateTable(t, (y: string) => (existsSync(resolve(ROOT, `public/data/geo/censos/${y}.geojson`)) ? featuresOf(y) : null)).errors;
const cell = (y: string, fila: string) => TABLE.cortes[y].reglas.find((r: any) => r.fila === fila);

describe('tabla de equivalencias', () => {
  it('es válida con las unidades reales: sin unidades sin atribuir, sin reglas muertas, certeza ≤ evidencia', () => {
    expect(check(TABLE)).toEqual([]);
  });
  it('habilita 1869, 1895, 1947, 1960 y 1991; 1914 queda condicionado a Los Andes y no se genera', () => {
    expect(Object.entries(TABLE.cortes).filter(([, s]: any) => s.habilitado).map(([k]) => k).sort()).toEqual(ENABLED);
    expect(TABLE.cortes['1914'].habilitado).toBe(false);
    expect(TABLE.cortes['1914'].motivo).toMatch(/Los Andes/);
    expect(existsSync(resolve(ROOT, 'public/data/geo/jurisdicciones/1914.json'))).toBe(false);
  });
  it('declara que son reconstrucciones retrospectivas, sin fronteras de época acreditadas ni control efectivo', () => {
    expect(TABLE.geometria.fronterasHistoricasAcreditadas).toBe(false);
    expect(TABLE.geometria.controlEfectivo).toBe(false);
    expect(TABLE.leyenda).toMatch(/geometría censal retrospectiva/);
    expect(TABLE.leyenda).toMatch(/No es frontera política de la época ni control efectivo/);
    for (const y of ENABLED) expect(TABLE.cortes[y].geometria).toBe('retrospectiva_censal');
  });
  it('ningún estatus es «alta» sin un documento oficial leído que lo funde; las normas constitutivas son anteriores al censo; ninguna inferencia supera «baja»', () => {
    for (const s of Object.values<any>(TABLE.cortes)) for (const r of s.reglas) {
      const docs = (rel: string[]) => r.normas.filter((x: any) => rel.includes(x.relacion) && (x.para ?? ['existencia', 'condicion']).some((d: string) => ['existencia', 'condicion'].includes(d))).map((x: any) => TABLE.normas[x.ref]);
      if (r.certeza === 'alta' || r.certezaExistencia === 'alta') expect(docs(['constitutiva', 'acredita']).some((n: any) => n.leida === 'texto'), r.id).toBe(true);
      for (const x of r.normas.filter((x: any) => x.relacion === 'constitutiva')) expect(dateRange(TABLE.normas[x.ref].fecha)![1] <= s.censo.desde, `${r.id} ← ${x.ref}`).toBe(true);
      if (['inferencia', 'reclamo'].includes(r.tipoEvidencia)) expect(['baja', 'sin_dato']).toContain(r.certeza);
      if (r.tipoEvidencia === 'inferencia') expect(r.etiqueta, r.id).toBe('Inferencia del proyecto');
      expect(['media', 'baja']).toContain(r.certezaExtension);
    }
  });
  it('toda norma «leída» tiene URL de dominio oficial y fecha de verificación; ninguna cita ANIDA', () => {
    for (const [id, n] of Object.entries<any>(TABLE.normas)) {
      if (n.leida !== 'ninguna') { expect(new URL(n.url_oficial).hostname, id).toMatch(/gob\.ar$/); expect(n.fechaVerificacion, id).toMatch(/^\d{4}-\d{2}-\d{2}$/); }
      expect(JSON.stringify(n), id).not.toMatch(/anida/i);
    }
  });
  it('la licencia del productor fue aceptada por el autor con reserva expresa; el script no la decide', () => {
    expect(TABLE.geometria.fuente.license.status).toBe('verified');
    expect(TABLE.geometria.fuente.license.decision).toMatchObject({ por: 'Autor del atlas', fecha: '2026-10-31' });
    expect(TABLE.geometria.fuente.license.conditions.join(' ')).toMatch(/no se acredita individualmente toda la cadena de derechos/i);
  });
});

describe('correcciones históricas previas', () => {
  it('Buenos Aires 1869: la ciudad forma parte de la provincia; no hay jurisdicción especial antes de la federalización de 1880', () => {
    const ba = cell('1869', 'buenos-aires');
    expect(ba.categoria).toBe('provincia');
    expect(ba.selector.prov_nombre_actual).toEqual(expect.arrayContaining(['Buenos Aires', 'Ciudad Autónoma de Buenos Aires']));
    expect(ba.limitaciones).toContain('ciudad-1869');
    expect(TABLE.limitaciones['ciudad-1869']).toMatch(/1880/);
    expect(ba.normas.find((x: any) => x.ref === 'ley-19-1862').relacion).toBe('marco');
    expect(ba.normas.find((x: any) => x.ref === 'ley-1029-1880').relacion).toBe('posterior');
    expect(TABLE.cortes['1869'].reglas.map((r: any) => r.categoria)).not.toContain('jurisdiccion_especial');
    expect(TABLE.cortes['1869'].reglas.some((r: any) => r.fila === 'ciudad-de-buenos-aires')).toBe(false);
    const doc = readJson('public/data/geo/jurisdicciones/1869.json');
    const g = doc.features.find((f: any) => f.properties.fila === 'buenos-aires').properties;
    const caba = featuresOf('1869').filter((f: any) => f.properties.prov_nombre_actual === 'Ciudad Autónoma de Buenos Aires').length;
    const bsas = featuresOf('1869').filter((f: any) => f.properties.prov_nombre_actual === 'Buenos Aires').length;
    expect(caba).toBeGreaterThan(0);
    expect(g.unidades).toBe(caba + bsas);
    for (const y of ['1895', '1947', '1960', '1991']) {
      const c = cell(y, 'ciudad-de-buenos-aires');
      expect(c.categoria, y).toBe('jurisdiccion_especial');
      expect(c.normas.find((x: any) => x.ref === 'ley-1029-1880').relacion, y).toBe('constitutiva');
    }
  });
  it('1869: lo no organizado es una INFERENCIA etiquetada, de certeza baja, nunca un dato histórico acreditado', () => {
    for (const r of TABLE.cortes['1869'].reglas.filter((r: any) => r.categoria === 'territorio_reclamado')) {
      expect(['inferencia', 'reclamo'], r.id).toContain(r.tipoEvidencia);
      expect(r.certeza, r.id).toBe('baja');
      expect(r.normas.every((x: any) => x.relacion !== 'constitutiva'), r.id).toBe(true);
    }
    expect(TABLE.cortes['1869'].reglas.filter((r: any) => r.tipoEvidencia === 'inferencia').every((r: any) => r.limitaciones.includes('inferencia-1869'))).toBe(true);
  });
  it('Ley 23.775: el artículo 1 fue observado; 1991 no afirma límites ni extensión fijados por esa ley', () => {
    expect(TABLE.limitaciones['ley-23775-art1']).toMatch(/artículo 1/);
    expect(TABLE.limitaciones['ley-23775-art1']).toMatch(/observado/);
    expect(TABLE.limitaciones['ley-23775-art1']).toMatch(/no se promulgó/);
    for (const fila of ['tierra-del-fuego', 'antartida-islas']) expect(cell('1991', fila).limitaciones, fila).toContain('ley-23775-art1');
    expect(cell('1991', 'tierra-del-fuego').categoria).toBe('provincia');
    expect(cell('1991', 'antartida-islas').categoria).toBe('territorio_reclamado');
    expect(cell('1991', 'antartida-islas').certeza).toBe('baja');
    expect(TABLE.normas['decreto-905-1990'].titulo).toMatch(/observa su art\. 1/);
    expect(TABLE.normas['ley-23775-1990'].nota).toMatch(/art\. 1.*observado y no se promulgó/);
  });
  it('1960: Tierra del Fuego es territorio nacional y declara el período 1955-1957 que ningún corte representa', () => {
    expect(cell('1960', 'tierra-del-fuego').categoria).toBe('territorio_nacional');
    expect(cell('1960', 'tierra-del-fuego').limitaciones).toContain('periodo-1955-1957');
    expect(TABLE.limitaciones['periodo-1955-1957']).toMatch(/ningún corte/);
  });
  it('Ley 14.408: se concilian las fechas sin contradecir ninguna fuente', () => {
    const n = TABLE.normas['ley-14408-1955'];
    expect(n.fecha).toBe('1955-06-16');
    expect(n.fechaDetalle).toMatch(/16-06-1955/);
    expect(n.fechaDetalle).toMatch(/15-06-1955/);
    expect(n.fechaDetalle).toMatch(/28-06-1955/);
    expect(n.fechaDetalle).toMatch(/30-06-1955/);
    expect(n.fechaDetalle).toMatch(/Decreto 9947\/55/);
  });
  it('las fechas de censo se marcan como verificadas solo con fuente oficial; 1960 queda sin verificar y se compara con el año completo', () => {
    expect(TABLE.cortes['1960'].censo.verificada).toBe(false);
    expect(TABLE.cortes['1960'].censo.nota).toMatch(/no se verificó/);
    expect(TABLE.cortes['1960'].censo.desde).toBe('1960-01-01');
    for (const y of ['1869', '1895', '1947', '1991']) expect(TABLE.cortes[y].censo.verificada, y).toBe(true);
    expect(TABLE.cortes['1991'].censo.nota).toMatch(/folleto/);
  });
  it('la zona militar de Comodoro Rivadavia se declara con límites y extinción no verificados; certeza media como máximo', () => {
    const z = cell('1947', 'zona-militar-comodoro-rivadavia');
    expect(z.categoria).toBe('jurisdiccion_especial');
    expect(z.certeza).toBe('media');
    expect(z.limitaciones).toContain('zona-militar');
  });
  it('1895: la Puna no se atribuye a una sola jurisdicción', () => {
    const p = cell('1895', 'puna');
    expect(p.categoria).toBe('referencia_estadistica');
    expect(p.certeza).toBe('sin_dato');
    expect(p.limitaciones).toContain('puna-1895');
  });
});

describe('R2-B1.1 · cuatro dimensiones de certeza y condición provincial documentada individualmente', () => {
  const HIST = ['buenos-aires', 'catamarca', 'cordoba', 'corrientes', 'entre-rios', 'jujuy', 'la-rioja', 'mendoza', 'salta', 'san-juan', 'san-luis', 'santa-fe', 'santiago-del-estero', 'tucuman'];
  const ORD = ['sin_dato', 'baja', 'media', 'alta'];
  it('toda regla separa existencia, condición, límites y control; el control efectivo no se representa y la condición nunca es más cierta que la existencia', () => {
    for (const s of Object.values<any>(TABLE.cortes)) for (const r of s.reglas) {
      expect(ORD).toContain(r.certezaExistencia); expect(ORD).toContain(r.certeza); expect(['media', 'baja']).toContain(r.certezaExtension);
      expect(r.controlEfectivo, r.id).toBe('no_representado');
      expect(ORD.indexOf(r.certeza), r.id).toBeLessThanOrEqual(ORD.indexOf(r.certezaExistencia));
    }
    expect(Object.keys(TABLE.dimensiones)).toEqual(['existencia', 'condicion', 'limites', 'control']);
    expect(TABLE.dimensiones.limites).toMatch(/nunca una frontera acreditada de la época/);
  });
  it('las catorce provincias históricas: cada una se documenta con la Constitución de 1853 (art. 34) y, desde 1947, con el volumen del censo; las certezas no se elevaron automáticamente', () => {
    const exp: Record<string, [string, string]> = { '1869': ['media', 'media'], '1895': ['media', 'media'], '1947': ['alta', 'alta'], '1960': ['alta', 'media'], '1991': ['alta', 'alta'] };
    for (const [y, [ex, co]] of Object.entries(exp)) for (const f of HIST) {
      const r = cell(y, f);
      expect(r.categoria, `${f}@${y}`).toBe('provincia');
      expect([r.certezaExistencia, r.certeza], `${f}@${y}`).toEqual([ex, co]);
      const c = r.normas.find((x: any) => x.ref === 'constitucion-1853');
      expect(c.localizador, `${f}@${y}`).toMatch(/Art\. 34/);
      expect(c.para).toEqual(['existencia', 'condicion']);
      if (y === '1947') expect(r.normas.some((x: any) => x.ref === 'censo-1947-resultados-generales' && x.relacion === 'acredita' && x.para.includes('condicion') && x.localizador)).toBe(true);
      if (y === '1991') expect(r.normas.some((x: any) => x.ref === 'censo-1991-localidades' && x.para.includes('condicion') && x.localizador)).toBe(true);
    }
  });
  it('1869 y 1895: sin volumen del censo, lo dicen; 1960: el volumen distingue categorías pero no rotula una por una las provincias históricas', () => {
    for (const f of HIST) {
      expect(cell('1869', f).limitaciones).toEqual(expect.arrayContaining(['constitucion-1853-texto', 'censo-1869-no-abierto']));
      expect(cell('1895', f).limitaciones).toEqual(expect.arrayContaining(['constitucion-1853-texto', 'censo-1895-no-abierto']));
      expect(cell('1960', f).limitaciones).toContain('censo-1960-exclusion');
      expect(cell('1960', f).normas.find((x: any) => x.ref === 'censo-1960-tomo-1').para).toEqual(['existencia']);
    }
    expect(TABLE.limitaciones['censo-1869-no-abierto']).toMatch(/no las nombra/);
  });
  it('1869: la evidencia sobre control (AGN) se cita pero no sube la certeza ni se representa; las áreas siguen siendo inferencia de certeza baja', () => {
    for (const f of ['chaco', 'formosa', 'la-pampa', 'misiones', 'tierra-del-fuego', 'chubut', 'patagonia']) {
      const r = cell('1869', f);
      expect(r.tipoEvidencia).toBe('inferencia');
      expect([r.certezaExistencia, r.certeza]).toEqual(['baja', 'baja']);
      const agn = r.normas.find((x: any) => x.ref === 'agn-censo-1869');
      expect(agn.para).toEqual(['control']);
      expect(r.limitaciones).toContain('agn-1869-control');
      expect(r.controlEfectivo).toBe('no_representado');
    }
    expect(TABLE.limitaciones['agn-1869-control']).toMatch(/el mapa no representa control/);
  });
  it('1960 y 1991: las provincias creadas por ley se fundan en el texto de la ley; el censo de 1991 las encabeza una por una; Tierra del Fuego 1991 conserva la limitación del artículo 1', () => {
    for (const f of ['chaco', 'la-pampa']) expect(cell('1960', f).normas.some((x: any) => x.ref === 'ley-14037-1951' && x.relacion === 'constitutiva')).toBe(true);
    expect(cell('1960', 'misiones').normas.some((x: any) => x.ref === 'ley-14294-1953')).toBe(true);
    for (const f of ['chubut', 'neuquen', 'rio-negro', 'santa-cruz']) expect(cell('1960', f).normas.find((x: any) => x.ref === 'censo-1960-tomo-1').para).toEqual(['existencia', 'condicion']);
    const t = cell('1991', 'tierra-del-fuego');
    expect([t.certezaExistencia, t.certeza, t.certezaExtension]).toEqual(['alta', 'alta', 'baja']);
    expect(t.limitaciones).toContain('ley-23775-art1');
    expect(cell('1960', 'tierra-del-fuego').normas.find((x: any) => x.ref === 'censo-1960-tomo-1').localizador).toMatch(/Contenido|Cuadro/);
  });
  it('1947: la Zona Militar existe en el censo (como «Territorio Nacional de Comodoro Rivadavia») pero su condición queda en certeza media y lo declara', () => {
    const z = cell('1947', 'zona-militar-comodoro-rivadavia');
    expect([z.certezaExistencia, z.certeza]).toEqual(['alta', 'media']);
    expect(z.normas.find((x: any) => x.ref === 'censo-1947-resultados-generales').para).toEqual(['existencia']);
    expect(z.limitaciones).toContain('censo-1947-comodoro');
    expect(TABLE.limitaciones['censo-1947-comodoro']).toMatch(/Territorio Nacional de Comodoro Rivadavia/);
  });
  it('los documentos del censo solo acreditan lo de SU corte y son de dominio oficial; el censo de 1960 conserva su fecha como no verificada en el INDEC', () => {
    for (const [id, n] of Object.entries<any>(TABLE.normas)) if (['censo', 'nota_institucional'].includes(n.tipo)) { expect(n.corte, id).toBeTruthy(); expect(new URL(n.url_oficial).hostname, id).toMatch(/(indec|argentina)\.gob\.ar$/); }
    for (const s of Object.values<any>(TABLE.cortes)) for (const r of s.reglas) for (const x of r.normas.filter((x: any) => x.relacion === 'acredita')) expect(String(TABLE.normas[x.ref].corte)).toBe(r.id.slice(0, 4));
    expect(TABLE.cortes['1960'].censo.verificada).toBe(false);
    expect(TABLE.cortes['1960'].censo.nota).toMatch(/4-11-1960/);
  });
});

describe('validadores: cada falla histórica o de derechos se detecta', () => {
  const mut = (f: (t: any) => void) => { const t = clone(TABLE); f(t); return check(t); };
  const has = (errors: string[], re: RegExp) => expect(errors.join('\n')).toMatch(re);
  it('norma posterior al censo no puede ser constitutiva', () => has(mut((t) => { t.cortes['1869'].reglas.find((r: any) => r.fila === 'chaco').normas.push({ ref: 'ley-576-1872', relacion: 'constitutiva' }); }), /no es anterior al censo/));
  it('norma anterior marcada como posterior', () => has(mut((t) => { t.cortes['1895'].reglas.find((r: any) => r.fila === 'chaco').normas.push({ ref: 'ley-576-1872', relacion: 'posterior' }); }), /figura como posterior/));
  it('«alta» sin texto oficial', () => has(mut((t) => { t.cortes['1895'].reglas.find((r: any) => r.fila === 'chaco').certeza = 'alta'; }), /supera lo que permite la evidencia/));
  it('una inferencia no puede ser media', () => has(mut((t) => { t.cortes['1869'].reglas.find((r: any) => r.fila === 'patagonia').certeza = 'media'; }), /no puede superar certeza «baja»|supera lo que permite/));
  it('una inferencia sin etiqueta pública', () => has(mut((t) => { delete t.cortes['1869'].reglas.find((r: any) => r.fila === 'patagonia').etiqueta; }), /etiqueta pública/));
  it('categoría «jurisdicción especial» en 1869 (federalización de 1880)', () => has(mut((t) => { t.cortes['1869'].reglas.find((r: any) => r.fila === 'chaco').categoria = 'jurisdiccion_especial'; }), /invariante categoria_prohibida/));
  it('celda de la Ciudad de Buenos Aires antes de 1880', () => has(mut((t) => { t.cortes['1869'].reglas.find((r: any) => r.fila === 'buenos-aires').fila = 'ciudad-de-buenos-aires'; }), /fila_sin_celdas_antes_de/));
  it('1991 sin la limitación del artículo 1 de la Ley 23.775', () => has(mut((t) => { t.cortes['1991'].reglas.find((r: any) => r.fila === 'tierra-del-fuego').limitaciones = []; }), /requiere_limitacion/));
  it('1914 habilitado sin validar Los Andes', () => has(mut((t) => { t.cortes['1914'].habilitado = true; }), /cortes_habilitados/));
  it('licencia «verified» sin decisión del autor', () => has(mut((t) => { delete t.geometria.fuente.license.decision; }), /exige decision/));
  it('frontera histórica acreditada o control efectivo', () => { has(mut((t) => { t.geometria.fronterasHistoricasAcreditadas = true; }), /fronterasHistoricasAcreditadas/); has(mut((t) => { t.geometria.controlEfectivo = true; }), /controlEfectivo/); });
  it('norma leída sin URL oficial', () => has(mut((t) => { t.normas['ley-1029-1880'].url_oficial = 'https://example.org/ley'; }), /sin URL de dominio oficial/));
  it('norma que cita ANIDA', () => has(mut((t) => { t.normas['ley-954-1878'].nota = 'Fascículo ANIDA'; }), /ANIDA/));
  it('unidad sin atribuir y regla muerta', () => {
    has(mut((t) => { t.cortes['1895'].reglas = t.cortes['1895'].reglas.filter((r: any) => r.fila !== 'chaco'); }), /sin atribución/);
    has(mut((t) => { t.cortes['1895'].reglas.push({ ...clone(t.cortes['1895'].reglas[0]), id: '1895-x', fila: 'mendoza', nombre: 'X', selector: { unit_ids: ['no-existe'] } }); }), /no coincide con ninguna unidad/);
  });
  it('B1.1: una provincia con certeza media sin evidencia individual, un «acredita» de otro corte o sin localizador, y un control efectivo distinto de «no_representado»', () => {
    has(mut((t) => { const r = t.cortes['1895'].reglas.find((r: any) => r.fila === 'cordoba'); r.normas = []; r.certeza = 'media'; r.certezaExistencia = 'media'; }), /supera lo que permite la evidencia|exige evidencia individual/);
    has(mut((t) => { t.cortes['1895'].reglas.find((r: any) => r.fila === 'cordoba').normas.push({ ref: 'censo-1947-resultados-generales', relacion: 'acredita', para: ['existencia'], localizador: 'x' }); }), /«acredita» exige un documento del censo de 1895/);
    has(mut((t) => { delete t.cortes['1947'].reglas.find((r: any) => r.fila === 'cordoba').normas.find((x: any) => x.relacion === 'acredita').localizador; }), /exige un localizador/);
    has(mut((t) => { t.cortes['1947'].reglas.find((r: any) => r.fila === 'cordoba').controlEfectivo = 'efectivo'; }), /no se representa control efectivo/);
    has(mut((t) => { const r = t.cortes['1869'].reglas.find((r: any) => r.fila === 'cordoba'); r.certeza = 'media'; r.certezaExistencia = 'baja'; }), /no puede ser más cierta que la existencia/);
  });
  it('B1.1: la evidencia sobre control (para: control) no funda la existencia ni la condición', () => {
    const r = cell('1869', 'chaco');
    expect(certezaMaxima(r, TABLE, 'existencia')).toBe('baja');
    expect(certezaMaxima(r, TABLE, 'condicion')).toBe('baja');
  });
  it('el certeza ≤ techo se calcula con la mejor norma constitutiva', () => {
    const r = cell('1895', 'chaco');
    expect(certezaMaxima(r, TABLE)).toBe('media');
    expect(certezaMaxima(cell('1895', 'ciudad-de-buenos-aires'), TABLE)).toBe('alta');
    expect(certezaMaxima(cell('1869', 'patagonia'), TABLE)).toBe('baja');
  });
});

describe('geometría: unión topológica sin vértices nuevos', () => {
  for (const y of ENABLED) {
    it(`${y}: todas las unidades están en un solo grupo, la superficie se conserva y los controles pasan`, () => {
      const features = featuresOf(y);
      const bytes = read(`public/data/geo/censos/${y}.geojson`);
      const { doc, errors, report, assignment } = buildCutDoc(TABLE, y, features, bytes);
      expect(errors).toEqual([]);
      expect(assignment.unassigned).toEqual([]);
      expect(doc.features.reduce((s: number, f: any) => s + f.properties.unidades, 0)).toBe(features.length);
      expect(report.huecosDeLaMalla).toBe(0);
      expect(report.ladosMismoSentidoRepetidos).toBe(0);
      expect(report.diferenciaRelativaMaximaDeSuperficie).toBeLessThan(1e-9);
      expect(doc.controlesGeometricos.verticesNuevos).toBe(0);
      // defectos de la base censal: se declaran, no se ocultan ni se corrigen
      expect(report.crucesDelContorno).toBe(TABLE.cortes[y].defectosFuente.crucesDelContorno);
      expect(report.poligonosAnidadosSinHueco).toBe(TABLE.cortes[y].defectosFuente.poligonosAnidadosSinHueco);
    });
    it(`${y}: cada vértice, de polígonos y de arcos, existe en la base censal; los anillos están cerrados; los arcos unen grupos distintos`, () => {
      const features = featuresOf(y);
      const { doc } = buildCutDoc(TABLE, y, features, read(`public/data/geo/censos/${y}.geojson`));
      const key = (p: number[]) => `${p[0]!.toFixed(5)},${p[1]!.toFixed(5)}`;
      const source = new Set<string>();
      for (const f of features) for (const poly of f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) for (const r of poly) for (const p of r) source.add(key(p));
      const ids = new Set(doc.features.map((f: any) => f.properties.id));
      for (const f of doc.features) for (const poly of f.geometry.coordinates) for (const ring of poly) {
        expect(ring[0]).toEqual(ring[ring.length - 1]);
        expect(ring.length).toBeGreaterThanOrEqual(4);
        for (const p of ring) expect(source.has(key(p))).toBe(true);
      }
      for (const a of doc.arcos) { expect(a.a).not.toBe(a.b); expect(ids.has(a.a) && ids.has(a.b)).toBe(true); for (const p of a.p) expect(source.has(key(p))).toBe(true); }
      expect(doc.arcos.length).toBeGreaterThan(0);
    });
  }
  it('el contorno exterior NO se emite como límite entre jurisdicciones: ningún arco tiene un solo lado', () => {
    for (const y of ENABLED) for (const a of readJson(`public/data/geo/jurisdicciones/${y}.json`).arcos) { expect(a.a).toBeTruthy(); expect(a.b).toBeTruthy(); }
  });
});

describe('script determinista y archivos publicados', () => {
  it('lo publicado coincide byte a byte con lo que se genera (equivale a «npm run jurisdicciones:check»)', () => {
    for (const y of ENABLED) {
      const { doc } = buildCutDoc(TABLE, y, featuresOf(y), read(`public/data/geo/censos/${y}.geojson`));
      expect(read(`public/data/geo/jurisdicciones/${y}.json`).toString('utf8')).toBe(stable(doc));
    }
    expect(read('public/data/jurisdicciones/matriz-estatus.json').toString('utf8')).toBe(stable(buildMatrixDoc(TABLE)));
  });
  it('no hay archivos no previstos y 1914 no se publica', () => {
    expect(readdirSync(resolve(ROOT, 'public/data/geo/jurisdicciones')).sort()).toEqual(ENABLED.map((y) => `${y}.json`));
    expect(readdirSync(resolve(ROOT, 'public/data/jurisdicciones'))).toEqual(['matriz-estatus.json']);
  });
  it('cada corte publicado ata su insumo por SHA-256 y declara la leyenda de limitación, el crédito y el permiso aceptado', () => {
    for (const y of ENABLED) {
      const doc = readJson(`public/data/geo/jurisdicciones/${y}.json`);
      expect(doc.inputSha256).toMatch(/^[0-9a-f]{64}$/);
      expect(doc.warning).toBe(TABLE.leyenda);
      expect(doc.attribution).toMatch(/Rodríguez/);
      expect(doc.attribution).toMatch(/sin geometría nueva/);
      expect(doc.license).toEqual(TABLE.geometria.fuente.license);
      expect(doc.geometria.fronterasHistoricasAcreditadas).toBe(false);
      expect(doc.geometria.controlEfectivo).toBe(false);
      // cada grupo trae su norma, certeza y limitaciones
      for (const f of doc.features) {
        expect(f.properties.certeza).toMatch(/^(alta|media|baja|sin_dato)$/);
        for (const n of f.properties.normas) expect(doc.normas[n.ref]).toBeTruthy();
        for (const l of f.properties.limitaciones) expect(doc.limitaciones[l]).toBeTruthy();
      }
    }
  });
  it('los archivos no filtran contenido interno ni afirman coincidencia con los límites actuales', () => {
    for (const rel of [...ENABLED.map((y) => `public/data/geo/jurisdicciones/${y}.json`), 'public/data/jurisdicciones/matriz-estatus.json']) {
      const txt = read(rel).toString('utf8');
      expect(txt, rel).not.toMatch(/research\/|ampliacion-concurso|6O-fuentes|"motivo"|R2-[A-Z]|anida|ipums/i);
      expect(txt, rel).not.toMatch(/l[ií]mites actuales|coincid\w*\s+con\s+(los\s+)?(l[ií]mites|provincias)/i);
    }
  });
});

describe('matriz de estatus', () => {
  const matrix = readJson('public/data/jurisdicciones/matriz-estatus.json');
  it('tiene una columna por corte habilitado y una celda por regla; sin geometría', () => {
    expect(matrix.cortes.map((c: any) => String(c.corte))).toEqual(ENABLED);
    const total = ENABLED.reduce((s, y) => s + TABLE.cortes[y].reglas.length, 0);
    expect(matrix.filas.reduce((s: number, f: any) => s + Object.keys(f.celdas).length, 0)).toBe(total);
    expect(JSON.stringify(matrix)).not.toMatch(/"coordinates"|"geometry"/);
    expect(matrix.warning).toBe(TABLE.leyenda);
  });
  it('muestra la evolución: Chaco reclamado → territorio → provincia; Tierra del Fuego territorio → provincia', () => {
    const f = (id: string) => matrix.filas.find((x: any) => x.id === id).celdas;
    expect(['1869', '1895', '1947', '1960', '1991'].map((y) => f('chaco')[y].categoria)).toEqual(['territorio_reclamado', 'territorio_nacional', 'territorio_nacional', 'provincia', 'provincia']);
    expect(['1895', '1947', '1960', '1991'].map((y) => f('tierra-del-fuego')[y].categoria)).toEqual(['territorio_nacional', 'territorio_nacional', 'territorio_nacional', 'provincia']);
    expect(f('chaco')['1869'].etiqueta).toBe('Inferencia del proyecto');
    expect(f('ciudad-de-buenos-aires')['1869']).toBeUndefined();
  });
});

describe('compuerta de publicación', () => {
  const review: Review = loadReview(DATA);
  const inv: Inventory = buildInventory(review);
  const ledgerFor = (i: Inventory, ids: string[]) => ({ declaracionPublica: 'PRUEBA SINTÉTICA AISLADA.', aprobaciones: ids.map((id) => { const u = i.byId.get(id)!; return { unidad: id, sha256: u.sha256, aprobadoPor: 'Persona ficticia de prueba', fecha: '2026-10-25', alcance: Object.fromEntries(REQUIRED_SCOPES[u.kind]!.map((s: string) => [s, true])), reconoce: [...u.acks] }; }) });

  it('registra los dos componentes nuevos, no obligatorios, con los archivos que les corresponden', () => {
    const j = inv.byId.get('component:jurisdicciones')!;
    const m = inv.byId.get('component:matriz-estatus')!;
    expect(j.required).toBe(false);
    expect(m.required).toBe(false);
    expect(j.componentFiles).toEqual(ENABLED.map((y) => `geo/jurisdicciones/${y}.json`));
    expect(m.componentFiles).toEqual(['jurisdicciones/matriz-estatus.json']);
    expect(inv.units.filter((u) => u.kind !== 'epilogue' && u.kind !== 'symbolcard' && u.id !== 'component:territorios-historicos' /* E19: unidad nueva enumerada aparte */)).toHaveLength(298);
  });
  it('una licencia pendiente sigue BLOQUEANDO el componente con geometría: la compuerta no se relaja', () => {
    const r = loadReview(DATA);
    const doc = r.json('geo/jurisdicciones/1991.json');
    doc.license.status = 'pending'; // negativo aislado: no cambia la decisión real del autor
    r.bytes.set('geo/jurisdicciones/1991.json', Buffer.from(JSON.stringify(doc)));
    const blocked = buildInventory(r);
    const j = blocked.byId.get('component:jurisdicciones')!;
    expect(j.problems.some((p: string) => /licencia pendiente/.test(p))).toBe(true);
    expect(j.problems.every((p: string) => /"pending"|licencia pendiente/.test(p))).toBe(true);
    const ev = evaluate(blocked, ledgerFor(blocked, ['component:jurisdicciones']));
    expect(ev.approved.has('component:jurisdicciones')).toBe(false);
    expect(ev.rejected.map((r: any) => r.id)).toContain('component:jurisdicciones');
  });
  it('la matriz, sin geometría ni licencia de terceros, no trae problemas propios; aun así nada se aprueba por sí solo', () => {
    expect(inv.byId.get('component:matriz-estatus')!.problems).toEqual([]);
    expect(evaluate(inv, { declaracionPublica: '', aprobaciones: [] }).approved.size).toBe(0);
  });
  it('el hash de cada componente depende de sus bytes: editar un corte invalida su aprobación', () => {
    const a = inv.byId.get('component:jurisdicciones')!.sha256;
    const r2 = loadReview(DATA);
    r2.bytes.set('geo/jurisdicciones/1991.json', Buffer.from(r2.bytes.get('geo/jurisdicciones/1991.json')!.toString('utf8').replace('"corte":1991', '"corte":1992')));
    expect(buildInventory(r2).byId.get('component:jurisdicciones')!.sha256).not.toBe(a);
  });
  it('con aprobaciones sintéticas de otros componentes y una escena, los archivos nuevos NO viajan a la salida pública', () => {
    const r = syntheticReview(DATA);
    const i = buildInventory(r);
    const l = ledgerFor(i, ['component:censos', 'scene:s02']);
    const e = evaluate(i, l);
    expect(e.ok).toBe(true);
    const out = compose(r, i, e, l, { generatedOn: '2026-10-25' });
    expect([...out.files.keys()].some((k: string) => k.startsWith('geo/jurisdicciones/') || k.startsWith('jurisdicciones/'))).toBe(false);
  });
  it('el registro real de aprobaciones no se tocó: vacío y sin aprobaciones', () => {
    const real = parseLedger(read('content/aprobaciones.json').toString('utf8'));
    expect(real.issues).toEqual([]);
    expect(real.ledger.aprobaciones).toEqual([]);
    expect(real.ledger.declaracionPublica).toBe('');
    expect((real.ledger as any).estado).toBe('sin_aprobaciones');
  });
});

describe('asignación de unidades', () => {
  it('la primera regla que coincide gana y las unidades en más de una regla se informan', () => {
    const features = featuresOf('1947');
    const a = assignUnits(features, TABLE.cortes['1947'].reglas);
    expect(a.unassigned).toEqual([]);
    expect(a.count.get('1947-zona-militar')).toBe(12);
    expect([...a.overlapping.values()].every((ids: string[]) => ids.length > 1)).toBe(true);
  });
});
