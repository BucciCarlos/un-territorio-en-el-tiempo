/**
 * E19-F5 · Proyección pública de las capas territoriales históricas (E18/E19): componente aprobable `component:territorios-historicos`, dependencias
 * declaradas POR REGISTRO, filtrado por aprobación (un registro con una dependencia sin aprobar se omite entero, nunca se trunca), retenciones
 * ausentes y detección de fugas. Todo con registros SINTÉTICOS en memoria: `content/aprobaciones.json` no se toca y la publicación real sigue bloqueada.
 */
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildInventory, compose, defaultPaths, evaluate, loadReview, REQUIRED_SCOPES, scanLeaks, type Inventory, type Review } from '../scripts/lib/publication.mjs';
import { validateTerritorios } from '../src/domain/territorios';
import { syntheticReview } from './publicationFixture';

const ROOT = resolve(__dirname, '..');
const paths = defaultPaths(ROOT);
const COMP = 'component:territorios-historicos';
const FILE = 'territorios/historicos.json';
const RETENCIONES = ['scene:s13', 'event:6D:h32-conquista', 'event:6E:p1983', 'event:ret:ley-947-1878', 'event:ret:ley-14037-1951', 'event:ret:ley-23775-1990'];
const scopesOf = (u: any): string[] => u.requiredScopes ?? REQUIRED_SCOPES[u.kind as keyof typeof REQUIRED_SCOPES]!;
const entry = (inv: Inventory, id: string) => { const u = inv.byId.get(id)!; return { unidad: id, sha256: u.sha256, aprobadoPor: 'Persona de prueba', fecha: '2026-10-29', alcance: Object.fromEntries(scopesOf(u).map((s) => [s, true])), reconoce: [...u.acks] }; };
const ledgerOf = (inv: Inventory, ids: string[]) => ({ declaracionPublica: 'Compilación de prueba (fixtures sintéticas).', aprobaciones: ids.map((id) => entry(inv, id)) });
const BASE = ['component:censos', 'scene:s02', 'scene:s05'];
const GABOTO = ['event:6C:sancti-spiritu-1527', 'point:gaboto'];
const SANTA_FE = ['event:6C:santa-fe-1573', 'event:6R:santa-fe-old-to-current', 'point:santa-fe', 'point:santa-fe-vieja'];

/**
 * Fixture SOLO de prueba (en memoria): devuelve a la forma E18 —citas exclusivamente a acontecimientos del inventario— los registros que la tanda 2
 * de E19 enriqueció con datos de propuestas de investigación (fin tipado de continuidad, fases de sede). Así el filtrado se prueba con
 * dependencias conocidas, sin depender de propuestas en curso. Los datos reales siguen probados tal cual en «contenido aprobable».
 */
const ASENT_E18 = ['santa-fe', 'cordoba', 'santiago-del-estero', 'salta', 'buenos-aires'];
const ORGS_E18 = ['6S:E-VRP', '6S:E-RP1617', '6S:E-BA', '6S:E-TUC-COL'];
const formaE18 = (r: Review) => editarRevision(r, (d) => {
  for (const a of d.asentamientos.filter((x: any) => ASENT_E18.includes(x.id))) for (const u of a.ubicaciones) delete u.fin;
  for (const o of d.organizaciones.filter((x: any) => ORGS_E18.includes(x.entidad))) { delete o.fasesSede; if (o.vigencia.regla === 'por_fases_de_sede') o.vigencia.regla = 'solo_con_referencia'; }
});
function compilar(ids: string[], prep?: (r: Review) => void) {
  const review = syntheticReview(paths.data);
  formaE18(review);
  prep?.(review);
  const inv = buildInventory(review);
  const ledger = ledgerOf(inv, ids);
  const ev = evaluate(inv, ledger);
  expect(ev.ok, ev.blockers.join(' | ')).toBe(true);
  const out = compose(review, inv, ev, ledger, { generatedOn: '2026-10-29' });
  const terr = out.files.get(FILE);
  return { review, inv, ev, ledger, out, doc: terr ? JSON.parse(terr.toString('utf8')) : null };
}
const editarRevision = (review: Review, fn: (d: any) => void) => {
  const d = JSON.parse(review.bytes.get(FILE)!.toString('utf8'));
  fn(d);
  review.bytes.set(FILE, Buffer.from(JSON.stringify(d, null, 2) + '\n'));
};

describe('inventario: un componente nuevo, enumerado aparte; los 303 originales no cambian', () => {
  const review = loadReview(paths.data);
  const inv = buildInventory(review);
  it('agrega exactamente una unidad (component:territorios-historicos) y deja intactos los ids y hashes de las 303 originales', () => {
    expect(inv.units).toHaveLength(304);
    const sin = loadReview(paths.data);
    sin.files = sin.files.filter((f) => f !== FILE); sin.bytes.delete(FILE);
    const antes = buildInventory(sin);
    expect(antes.units).toHaveLength(303);
    expect(antes.byId.has(COMP)).toBe(false);
    for (const u of antes.units) expect(inv.byId.get(u.id)?.sha256, u.id).toBe(u.sha256);
    expect(inv.units.filter((u) => !antes.byId.has(u.id)).map((u) => u.id)).toEqual([COMP]);
  });
  it('el componente exige los cinco alcances (editorial, histórico, geográfico, derechos, publicación) y cuatro reconocimientos; su archivo de revisión no es un archivo del componente', () => {
    const u = inv.byId.get(COMP)!;
    expect(u.kind).toBe('component');
    expect(scopesOf(u)).toEqual(['editorial', 'historico', 'geografico', 'derechos', 'publicacion']);
    expect(u.acks).toEqual(['territorios:puntos-son-referencias-actuales', 'territorios:sedes-sin-limites', 'territorios:continuidad-sin-clasificar', 'territorios:proyeccion-filtrada-por-aprobacion']);
    expect(u.componentFiles).toEqual([]);
    expect(u.problems).toEqual([]);
    expect(u.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(buildInventory(loadReview(paths.data)).byId.get(COMP)!.sha256).toBe(u.sha256); // determinista
  });
  it('BLOQUEADO sin aprobación del autor: con el registro real no se aprueba; con alcances de componente cartográfico, hash viejo o sin reconocimientos se rechaza', () => {
    const real = JSON.parse(readFileSync(paths.ledger, 'utf8'));
    expect(real.aprobaciones).toEqual([]);
    const ev0 = evaluate(inv, real);
    expect(ev0.ok).toBe(false);
    expect(ev0.approved.has(COMP)).toBe(false);
    const base = entry(inv, COMP);
    const casos: Array<[any, RegExp]> = [
      [{ ...base, alcance: Object.fromEntries(REQUIRED_SCOPES.component!.map((s) => [s, true])) }, /alcance incompleto: falta editorial, historico/],
      [{ ...base, sha256: '0'.repeat(64) }, /no es la actual/],
      [{ ...base, reconoce: [] }, /falta reconocer expresamente: territorios:/],
    ];
    for (const [a, re] of casos) {
      const ev = evaluate(inv, { declaracionPublica: 'x', aprobaciones: [a] });
      expect(ev.approved.has(COMP)).toBe(false);
      expect(ev.rejected.find((r) => r.id === COMP)?.reason).toMatch(re);
    }
  });
  it('cada registro del contenido aprobable declara sus dependencias, todas existen en el inventario y ninguna procedencia queda sin unidad aprobable', () => {
    const u = inv.byId.get(COMP)!;
    const { proyeccion: p, dependencias: d } = u.content;
    const claves = [
      ...p.asentamientos.map((a: any) => `asentamiento:${a.id}`), ...p.organizaciones.map((o: any) => `organizacion:${o.entidad}`),
      ...p.organizacionesSinUbicar.map((o: any) => `sinUbicar:${o.entidad}`), ...p.conexiones.map((c: any) => `conexion:${c.id}`),
      ...p.secuencias.flatMap((s: any) => s.miembros.map((m: any) => `secuencia:${s.id}:${m.lugar}`)),
    ];
    expect(Object.keys(d).sort()).toEqual(claves.sort());
    for (const k of claves) {
      const r = d[k];
      expect(r.todas.length + r.alguna.length, k).toBeGreaterThan(0);
      expect(r.noAprobable, k).toEqual([]);
      for (const id of [...r.todas, ...r.alguna, ...r.referencias]) expect(inv.byId.has(id), `${k} → ${id}`).toBe(true);
    }
    expect(d['asentamiento:sancti-spiritu'].todas).toEqual(['event:6C:sancti-spiritu-1527', 'point:gaboto']);
    expect(d['organizacion:6S:E-SF'].todas).toContain('component:estados');
    expect(d['organizacion:6S:E-SF'].requiereAlguna).toBe(true);
  });
  it('lo que no pasa por una unidad aprobable (punto Georef incrustado, fecha de una propuesta de investigación, campo nuevo sin proyección) queda FUERA del contenido aprobable, con su motivo', () => {
    const u = inv.byId.get(COMP)!;
    const fuera = u.content.sinVersionAprobable.registros as Array<{ registro: string; motivos: string[] }>;
    const txt = JSON.stringify(u.content.proyeccion);
    for (const f of fuera) { expect(f.motivos.length, f.registro).toBeGreaterThan(0); }
    expect(txt).not.toMatch(/georef:INDEC|propuesta_e19|"fasesSede"/);
    const raw = JSON.parse(review.bytes.get(FILE)!.toString());
    const conGeoref = raw.asentamientos.filter((a: any) => JSON.stringify(a).includes('georef:INDEC')).map((a: any) => `asentamiento:${a.id}`);
    for (const k of conGeoref) expect(fuera.map((f) => f.registro), k).toContain(k);
    for (const k of Object.keys(raw)) if (!['schemaVersion', 'role', 'label', 'warning', 'traspasoAEstados', 'asentamientos', 'organizaciones', 'organizacionesSinUbicar', 'redes', 'conexiones', 'secuencias', 'acontecimientosVisuales', 'expediciones', 'status', 'publicable', 'publicationApproved', 'generadoDe', 'principios', 'recursosExistentes', 'counts'].includes(k)) expect(u.content.sinProyeccion, k).toContain(k);
    if (fuera.length) expect(u.warnings.join(' ')).toMatch(/sin versión aprobable, FUERA del contenido aprobable/);
  });
  it('el contenido aprobable no conserva marcas ni rutas de revisión, ni rastro de las seis retenciones', () => {
    const txt = JSON.stringify(inv.byId.get(COMP)!.content.proyeccion);
    expect(txt).not.toMatch(/"(status|publicable|publicationApproved|generadoDe|principios|recursosExistentes)"\s*:/);
    expect(txt).not.toMatch(/content\/|scripts\/|research\/|"pending"/);
    expect(txt).not.toMatch(/ret:ley-|ley-14037|ley-23775|ley-947|14\.037|23\.775|h32-conquista|6E:p1983|"s13"/i);
  });
});

describe('proyección: filtra por aprobación, registro por registro', () => {
  it('aprobar el componente sin sus dependencias no publica nada: ni archivo ni declaración en el manifiesto', () => {
    const { out, ev, inv, review } = compilar([...BASE, COMP]);
    expect(ev.approved.has(COMP)).toBe(true);
    expect([...out.files.keys()].some((f) => f.startsWith('territorios/'))).toBe(false);
    expect(JSON.parse(out.files.get('manifest.json')!.toString()).files.territorios).toBeUndefined();
    expect(out.componentsIncluded).not.toContain(COMP);
    expect(scanLeaks(out.files, inv, ev, review)).toEqual([]);
  });
  it('sin el componente aprobado, aunque sus dependencias lo estén, no viaja nada de la capa', () => {
    const { out } = compilar([...BASE, ...GABOTO, ...SANTA_FE]);
    expect(out.files.has(FILE)).toBe(false);
    expect(JSON.parse(out.files.get('manifest.json')!.toString()).files.territorios).toBeUndefined();
  });
  it('con dependencias aprobadas viaja SOLO lo que depende de ellas; el documento cumple el contrato del visor y no nombra nada no aprobado', () => {
    const { out, doc, inv, ev, review } = compilar([...BASE, COMP, ...GABOTO, ...SANTA_FE, 'event:6C:virreinato-1776', 'point:buenos-aires', 'point:mendoza']);
    expect(JSON.parse(out.files.get('manifest.json')!.toString()).files.territorios).toBe(FILE);
    expect(validateTerritorios(doc)).toEqual([]);
    expect(doc.asentamientos.map((a: any) => a.id).sort()).toEqual(['sancti-spiritu', 'santa-fe']);
    // Virreinato y Cuyo (bajo Chile) tienen un acontecimiento aprobado que las nombra y su sede aprobada; las demás, no.
    expect(doc.organizaciones.map((o: any) => o.entidad).sort()).toEqual(['6S:E-CUYO-COL', '6S:E-VRP']);
    expect(doc.organizaciones.find((o: any) => o.entidad === '6S:E-VRP').eventos).toEqual(['6C:virreinato-1776']); // las demás referencias (no aprobadas) se quitan
    expect(doc.conexiones.map((c: any) => c.id).sort()).toEqual(['dependencia-cuyo-1776', 'traslado-santa-fe']);
    expect(doc.redes).toEqual([]); expect(doc.secuencias).toEqual([]);
    expect(doc.proyeccionPublica.omitidos.asentamientos).toBeGreaterThan(0);
    expect(doc).not.toHaveProperty('publicable'); expect(doc).not.toHaveProperty('generadoDe'); expect(doc).not.toHaveProperty('principios');
    const txt = out.files.get(FILE)!.toString();
    const aprobados = new Set(ev.approved.keys());
    for (const u of inv.units) if (u.kind === 'event' && !aprobados.has(u.id)) expect(txt.includes(`"${u.id.slice(6)}"`), u.id).toBe(false);
    for (const id of ['cordoba', 'salta', 'jujuy', 'barco-i', 'lugar-barco-i', 'qc-santiago', 's03']) expect(txt.includes(`"${id}"`), id).toBe(false);
    expect(scanLeaks(out.files, inv, ev, review)).toEqual([]);
  });
  it('FAIL-CLOSED: si una fecha citada de una ubicación depende de un acontecimiento no aprobado, el asentamiento se omite ENTERO (no se trunca su fin: así no persiste)', () => {
    const prep = (r: Review) => editarRevision(r, (d) => { d.asentamientos.find((a: any) => a.id === 'sancti-spiritu').ubicaciones[0].hasta.segun = '6C:buenos-aires-1536 › start'; });
    const { doc, inv } = compilar([...BASE, COMP, ...GABOTO, ...SANTA_FE], prep);
    expect(inv.byId.get(COMP)!.content.dependencias['asentamiento:sancti-spiritu'].todas).toContain('event:6C:buenos-aires-1536');
    expect(doc.asentamientos.map((a: any) => a.id)).toEqual(['santa-fe']);
    const con = compilar([...BASE, COMP, ...GABOTO, ...SANTA_FE, 'event:6C:buenos-aires-1536'], prep).doc;
    expect(con.asentamientos.map((a: any) => a.id).sort()).toEqual(['buenos-aires-1536', 'sancti-spiritu', 'santa-fe']);
    expect(con.asentamientos.find((a: any) => a.id === 'sancti-spiritu').ubicaciones[0].hasta).not.toBeNull();
  });
  it('las organizaciones enlazadas al catálogo de estados dependen de component:estados: sin él no viajan; con él (licencia simulada en memoria) sí', () => {
    const ids = [...BASE, COMP, ...SANTA_FE, 'event:6S:T16', 'point:buenos-aires'];
    const sin = compilar(ids).doc;
    expect(sin.organizaciones.map((o: any) => o.entidad)).not.toContain('6S:E-SF');
    // Solo en memoria (como publication-fixture): licencia del insumo censal resuelta y la «copia local research/…» de un localizador sustituida.
    // No es una reparación del catálogo real: component:estados sigue bloqueado con los archivos reales (ver AGENTE-F5).
    const resolver = (r: Review) => { for (const f of r.files.filter((x) => /^(estados\/estados\.json|geo\/jurisdicciones\/)/.test(x))) r.bytes.set(f, Buffer.from(r.bytes.get(f)!.toString('utf8').replace(/"status"\s*:\s*"pending"/g, '"status":"verified"').replaceAll('research/', 'synthetic/'))); };
    const con = compilar([...ids, 'component:estados'], resolver).doc;
    const sf = con.organizaciones.find((o: any) => o.entidad === '6S:E-SF');
    expect(sf?.catalogo?.alcance).toEqual({ desde: '1862-01-01', hasta: '1994-12-31' });
    expect(validateTerritorios(con)).toEqual([]);
  });
  it('una red se publica solo con sus vínculos aprobados y su ventana se recalcula con ellos; una secuencia, solo con sus lugares y escenas aprobados', () => {
    const { doc } = compilar([...BASE, COMP, 'event:6C:santiago-del-estero-1553', 'point:santiago', 'event:6C:cordoba-1573', 'point:cordoba', 'event:6C:salta-1582', 'point:salta', 'place:lugar-santiago-1553', 'scene:qc-santiago']);
    expect(doc.conexiones.filter((c: any) => c.red === 'red-tucuman').map((c: any) => c.id).sort()).toEqual(['red-tucuman-cordoba', 'red-tucuman-salta']);
    expect(doc.redes.find((r: any) => r.id === 'red-tucuman').ventana).toMatchObject({ desde: 1573, hasta: 1582 }); // la ventana de revisión es 1565–1593
    expect(doc.secuencias).toEqual([{ id: 'barco-santiago', miembros: [{ orden: 4, lugar: 'lugar-santiago-1553', escenas: ['qc-santiago'] }], escenas: ['qc-santiago'] }]);
    expect(validateTerritorios(doc)).toEqual([]);
  });
});

describe('retenciones: ausentes del paquete, de sus índices y relaciones', () => {
  it('con TODO lo aprobable aprobado (sintético), la capa no contiene ninguna de las seis retenciones y ningún archivo del paquete lleva sus claves', () => {
    const review = syntheticReview(paths.data);
    const inv = buildInventory(review);
    const ids = inv.units.filter((u) => !u.denied && !u.problems.length).map((u) => u.id);
    for (const r of RETENCIONES) expect(inv.byId.get(r)!.denied, r).toBeTruthy();
    const ledger = ledgerOf(inv, ids);
    const ev = evaluate(inv, ledger);
    expect(ev.ok, ev.blockers.join(' | ')).toBe(true);
    const out = compose(review, inv, ev, ledger, { generatedOn: '2026-10-29' });
    expect(scanLeaks(out.files, inv, ev, review)).toEqual([]);
    const txt = out.files.get(FILE)!.toString();
    expect(txt).not.toMatch(/ret:ley-|ley-14037|ley-23775|ley-947|14\.037|23\.775|h32-conquista|6E:p1983|"s13"/i);
    for (const [f, b] of out.files) if (/\.json$/.test(f) && !f.startsWith('geo/')) expect(b.toString(), f).not.toMatch(/"(6D:h32-conquista|6E:p1983|ret:ley-947-1878|ret:ley-14037-1951|ret:ley-23775-1990|s13)"/);
    expect(validateTerritorios(JSON.parse(txt))).toEqual([]);
  });
  it('un registro atado a una unidad retenida queda FUERA del contenido aprobable; una referencia retenida en una lista se quita', () => {
    const review = syntheticReview(paths.data);
    editarRevision(review, (d) => {
      d.asentamientos.push({ ...d.asentamientos.find((a: any) => a.id === 'sancti-spiritu'), id: 'prueba-retenida', origen: { evento: '6D:h32-conquista', tipo: 'x', fecha: null } });
      d.organizaciones.find((o: any) => o.entidad === '6S:E-VRP').eventos.push('6E:p1983');
      d.secuencias[0].miembros[0].escenas.push('s13');
    });
    const u = buildInventory(review).byId.get(COMP)!;
    const txt = JSON.stringify(u.content.proyeccion);
    expect(txt).not.toMatch(/prueba-retenida|h32-conquista|6E:p1983|"s13"/);
    expect(u.content.sinVersionAprobable.registros.find((r: any) => r.registro === 'asentamiento:prueba-retenida').motivos.join(' ')).toMatch(/event:6D:h32-conquista/);
    expect(u.warnings.join(' ')).toMatch(/prueba-retenida/);
  });
  it('un cambio retenido del catálogo de estados se renombra igual que en su proyección pública (C-ret-N); un registro que nombra una norma retenida queda fuera y un texto general que la nombra bloquea el componente', () => {
    const review = syntheticReview(paths.data);
    const e = JSON.parse((review as unknown as { sourceBytes: Map<string, Buffer> }).sourceBytes.get('estados/estados.json')!.toString());
    const retenido = e.cambios.find((c: any) => c.restricciones?.length).id;
    editarRevision(review, (d) => { d.organizaciones.find((o: any) => o.catalogo).catalogo.cambios.push({ cambio: retenido, lo: null, hi: null }); });
    const u = buildInventory(review).byId.get(COMP)!;
    expect(JSON.stringify(u.content.proyeccion)).not.toContain(`"${retenido}"`);
    expect(JSON.stringify(u.content.proyeccion)).toMatch(/"C-ret-\d+"/);
    editarRevision(review, (d) => { d.asentamientos.find((a: any) => a.id === 'sancti-spiritu').advertencia += ' Véase la Ley 23.775.'; });
    const v = buildInventory(review).byId.get(COMP)!;
    expect(v.problems).toEqual([]);
    expect(v.content.proyeccion.asentamientos.map((a: any) => a.id)).not.toContain('sancti-spiritu');
    expect(v.content.sinVersionAprobable.registros.find((r: any) => r.registro === 'asentamiento:sancti-spiritu').motivos.join(' ')).toMatch(/retenido/);
    editarRevision(review, (d) => { d.warning += ' Ley 23.775.'; });
    const w = buildInventory(review).byId.get(COMP)!;
    expect(w.problems.join(' ')).toMatch(/proyección pública no disponible: .*retenido/);
    expect(w.content.proyeccion).toBeNull();
  });
});

describe('scanLeaks y la compuerta siguen detectando fugas en la capa', () => {
  const base = () => compilar([...BASE, COMP, ...GABOTO, ...SANTA_FE, 'event:6C:virreinato-1776', 'point:buenos-aires', 'point:mendoza']);
  it('copiar el documento de revisión en lugar de la proyección', () => {
    const { out, inv, ev, review } = base();
    const m = new Map(out.files); m.set(FILE, review.bytes.get(FILE)!);
    const leaks = scanLeaks(m, inv, ev, review).join(' | ');
    expect(leaks).toMatch(/no es una proyección pública/);
    expect(leaks).toMatch(/hash distinto/);
    expect(leaks).toMatch(/publicable/);
  });
  it('reintroducir un registro omitido, o una referencia a un acontecimiento no aprobado o retenido', () => {
    const { out, inv, ev, review } = base();
    const d = JSON.parse(out.files.get(FILE)!.toString());
    const cordoba = inv.byId.get(COMP)!.content.proyeccion.asentamientos.find((a: any) => a.id === 'cordoba');
    const m = new Map(out.files); m.set(FILE, Buffer.from(JSON.stringify({ ...d, asentamientos: [...d.asentamientos, cordoba] }, null, 2) + '\n'));
    expect(scanLeaks(m, inv, ev, review).join(' | ')).toMatch(/asentamiento:cordoba viaja con dependencias no aprobadas \(event:6C:cordoba-1573, point:cordoba\)/);
    d.organizaciones[0].eventos.push('6D:h32-conquista');
    m.set(FILE, Buffer.from(JSON.stringify(d, null, 2) + '\n'));
    const leaks = scanLeaks(m, inv, ev, review).join(' | ');
    expect(leaks).toMatch(/event:6D:h32-conquista/);
    expect(leaks).toMatch(/aparece «"6D:h32-conquista"» de la unidad no aprobada event:6D:h32-conquista/);
  });
  it('la capa sin aprobación del componente, una norma retenida en un texto y un manifiesto incoherente', () => {
    const { out, inv, ev, review } = base();
    const sinComp = { ...ev, approved: new Map([...ev.approved].filter(([id]) => id !== COMP)) };
    expect(scanLeaks(out.files, inv, sinComp, review).join(' ')).toMatch(/viajan sin la aprobación de component:territorios-historicos/);
    const d = JSON.parse(out.files.get(FILE)!.toString());
    d.asentamientos[0].advertencia += ' Ley 14.037.';
    const m = new Map(out.files); m.set(FILE, Buffer.from(JSON.stringify(d, null, 2) + '\n'));
    expect(scanLeaks(m, inv, ev, review).join(' ')).toMatch(/rastro de una norma o hecho retenido/);
    const sinArchivo = new Map(out.files); sinArchivo.delete(FILE);
    expect(scanLeaks(sinArchivo, inv, ev, review).join(' ')).toMatch(/declara una capa territorial que no viaja/);
    const man = JSON.parse(out.files.get('manifest.json')!.toString()); delete man.files.territorios;
    const sinDecl = new Map(out.files); sinDecl.set('manifest.json', Buffer.from(JSON.stringify(man)));
    expect(scanLeaks(sinDecl, inv, ev, review).join(' ')).toMatch(/viaja sin declararse/);
  });
  it('las demás fugas de siempre se siguen detectando en el mismo paquete (escena no aprobada, marcador de revisión)', () => {
    const { out, inv, ev, review } = base();
    const m = new Map(out.files);
    m.set('narrative/story.json', Buffer.from(out.files.get('narrative/story.json')!.toString().replace('"sequence": [', '"sequence": [\n    "s13",')));
    m.set('extra.json', Buffer.from('{"publicable": false}'));
    const leaks = scanLeaks(m, inv, ev, review).join(' | ');
    expect(leaks).toMatch(/scene:s13/);
    expect(leaks).toMatch(/marcador de contenido de revisión/);
  });
});

describe('compuerta real', () => {
  it('«publish check» con el registro real sigue BLOQUEADO (código 1) y no aprueba el componente nuevo', () => {
    const before = readFileSync(paths.ledger, 'utf8');
    const r = spawnSync(process.execPath, ['scripts/publish.mjs', 'check', '--json'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 });
    expect(r.status).toBe(1);
    expect(r.stdout).toMatch(/BLOQUEADA/);
    expect(r.stdout).toMatch(/304 unidades aprobables/);
    const json = JSON.parse(r.stdout.slice(r.stdout.indexOf('\n{')));
    expect(json.ok).toBe(false);
    expect(json.approved).toEqual([]);
    expect(readFileSync(paths.ledger, 'utf8')).toBe(before);
  });
});
