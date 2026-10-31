/**
 * Fase 6P — control efectivo de publicación: separación entre la vista local de revisión y la compilación pública.
 * Lo central son las pruebas NEGATIVAS: nada no aprobado puede viajar dentro del bundle público (ni oculto), ninguna aprobación se infiere,
 * y sin contenido autorizado suficiente la compilación se bloquea explicando qué falta. Datos REALES; las aprobaciones de los casos
 * positivos son SINTÉTICAS (solo en memoria o en una carpeta temporal): nunca se escribe el registro real del autor.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { loadAtlasData } from '../src/data/loader';
import { validatePublicBundle } from '../src/domain/validatePublic';
import {
  MIN_REQUIREMENTS, NEVER_PUBLIC_FILES, REQUIRED_SCOPES, buildInventory, compose, defaultPaths, evaluate, hashOf, parseLedger, scanLeaks,
  type Evaluation, type Inventory, type Ledger, type Review,
} from '../scripts/lib/publication.mjs';
import { memoryFetch } from './helpers';
import { syntheticReview as loadReview } from './publicationFixture';

const ROOT = resolve(__dirname, '..');
const paths = defaultPaths(ROOT);
// Positivos aislados con metadatos ficticios; los negativos reales están en fase7pb.test.ts.
const review: Review = loadReview(paths.data);
const inv: Inventory = buildInventory(review);
const BASE = 'http://test.local/data/';
const clone = <T,>(x: T): T => structuredClone(x);

/** Aprobación SINTÉTICA de prueba de una unidad, sobre su versión exacta y con los alcances y reconocimientos que pide. */
function approve(i: Inventory, id: string, extra: Record<string, unknown> = {}) {
  const u = i.byId.get(id)!;
  return {
    unidad: id,
    sha256: u.sha256,
    alcance: Object.fromEntries(REQUIRED_SCOPES[u.kind]!.map((s) => [s, true])),
    aprobadoPor: 'Persona de prueba',
    fecha: '2026-10-20',
    reconoce: [...u.acks],
    version: 'prueba',
    ...extra,
  };
}
const ledgerOf = (ids: string[], extra: Partial<Ledger> = {}, i: Inventory = inv): Ledger => ({ declaracionPublica: 'Compilación de prueba con unidades aprobadas.', aprobaciones: ids.map((id) => approve(i, id)), ...extra });

/** Conjunto sintético: base cartográfica, dos escenas con su recurso, sus acontecimientos 5D, un punto, símbolo y campeones. */
const SAMPLE = [
  'component:censos', 'component:limites-actuales',
  'scene:s02', 'scene:s11',
  'event:5D:acuerdo-san-nicolas-1852', 'event:5D:constitucion-1853',
  'point:gaboto',
  'resource:colton-1855',
  'cultural:6F:mundial-futbol-argentina-1978', 'cultural:6F:mundial-futbol-mexico-1986', 'cultural:6F:mundial-futbol-qatar-2022',
  'symbol:bandera-nacional',
];

function build(ledger: Ledger) {
  const ev = evaluate(inv, ledger);
  const out = ev.ok ? compose(review, inv, ev, ledger, { generatedOn: '2026-10-20' }) : null;
  return { ev, out };
}
const text = (files: Map<string, Buffer>, rel: string) => files.get(rel)!.toString('utf8');
const json = (files: Map<string, Buffer>, rel: string) => JSON.parse(text(files, rel));

/* ───────────────────────── El registro real: sin aprobaciones, bloqueado ───────────────────────── */

describe('registro real de aprobaciones del autor: vacío → la compilación pública se BLOQUEA', () => {
  const real = parseLedger(readFileSync(paths.ledger, 'utf8'));

  it('el registro real existe, está vacío y no trae declaración pública; ninguna herramienta lo completó', () => {
    expect(real.issues).toEqual([]);
    expect(real.ledger.aprobaciones).toEqual([]);
    expect(real.ledger.declaracionPublica).toBe('');
    expect((real.ledger as any).estado).toBe('sin_aprobaciones');
  });

  it('evaluarlo bloquea y explica QUÉ falta: aprobaciones, base cartográfica, al menos una escena y la declaración del autor', () => {
    const ev = evaluate(inv, real.ledger);
    expect(ev.ok).toBe(false);
    expect(ev.approved.size).toBe(0);
    const msg = ev.blockers.join('\n');
    expect(msg).toMatch(/no aprobó ninguna unidad/);
    expect(msg).toMatch(/component:censos/);
    expect(msg).toMatch(/al menos una escena/);
    expect(msg).toMatch(/declaracionPublica/);
    for (const m of MIN_REQUIREMENTS) expect(msg).toContain(m.id);
  });

  it('«publish check» sale con código 1 e imprime el bloqueo; «publish build» no escribe NADA y borra cualquier resultado previo', () => {
    const r = spawnSync(process.execPath, ['scripts/publish.mjs', 'check'], { cwd: ROOT, encoding: 'utf8' });
    expect(r.status).toBe(1);
    expect(r.stdout).toMatch(/BLOQUEADA/);
    expect(r.stdout).toMatch(/nunca aprueba por su cuenta/i);
    const tmp = mkdtempSync(join(tmpdir(), 'pub-'));
    const out = join(tmp, 'out');
    const staging = join(tmp, 'staging');
    mkdirSync(out, { recursive: true });
    mkdirSync(staging, { recursive: true });
    writeFileSync(join(out, 'index.html'), 'resultado viejo');
    writeFileSync(join(staging, 'x.json'), '{}');
    const b = spawnSync(process.execPath, ['scripts/publish.mjs', 'build', '--out', out, '--staging', staging], { cwd: ROOT, encoding: 'utf8' });
    expect(b.status).toBe(1);
    expect(b.stderr).toMatch(/NO se genera la compilación pública/);
    expect(existsSync(out)).toBe(false); // un bundle viejo no puede pasar por vigente
    expect(existsSync(staging)).toBe(false);
    rmSync(tmp, { recursive: true, force: true });
  });

  it('el registro real no cambió tras correr las herramientas (nadie aprueba por inferencia)', () => {
    expect(JSON.parse(readFileSync(paths.ledger, 'utf8')).aprobaciones).toEqual([]);
  });

  it('«vite build --mode public» a mano falla a propósito: no copia public/ (el contenido de revisión) como si fuera público', () => {
    const r = spawnSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--mode', 'public', '--outDir', join(tmpdir(), 'no-debe-existir-pub')], { cwd: ROOT, encoding: 'utf8', env: { ...process.env, PUBLIC_STAGING: '' } });
    expect(r.status).not.toBe(0);
    expect(`${r.stdout}${r.stderr}`).toMatch(/npm run build:public/);
    expect(existsSync(join(tmpdir(), 'no-debe-existir-pub'))).toBe(false);
  }, 30000);

  it('la vista de revisión se declara como tal (build=review) y no trae registro de publicación', () => {
    expect(review.manifest.build).toBe('review');
    expect(review.manifest.publication).toBeUndefined();
  });
});

/* ───────────────────────── Inventario ───────────────────────── */

describe('inventario de unidades aprobables (con el hash de su contenido efectivo)', () => {
  it('54 escenas, 144 acontecimientos y sus hijos, símbolos, campeones, párrafos, 36 puntos, 2 recursos y 6 componentes', () => {
    const n = (k: string) => inv.units.filter((u) => u.kind === k).length;
    expect(n('scene')).toBe(54);
    expect(n('event')).toBe(144);
    expect(n('child')).toBe(7);
    expect(n('symbol')).toBe(3);
    expect(n('cultural')).toBe(3);
    expect(n('paragraph')).toBe(26);
    expect(n('point')).toBe(36);
    expect(n('resource')).toBe(2);
    expect(inv.units.filter((u) => u.kind === 'component').map((u) => u.id).sort()).toEqual([
      'component:base-geografica', 'component:censos', 'component:estados', 'component:jurisdicciones', 'component:limites-actuales', 'component:matriz-estatus', 'component:territorios-historicos' /* E19 */,
    ]);
    expect(new Set(inv.units.map((u) => u.id)).size).toBe(inv.units.length);
  });

  it('el hash es determinista y sensible: un cambio mínimo de texto invalida la aprobación de esa versión', () => {
    const again = buildInventory(loadReview(paths.data));
    expect(again.units.map((u) => u.sha256)).toEqual(inv.units.map((u) => u.sha256));
    const mutated = loadReview(paths.data);
    mutated.corrections.scenes.s02.propuesto.lead += ' ';
    const m = buildInventory(mutated);
    expect(m.byId.get('scene:s02')!.sha256).not.toBe(inv.byId.get('scene:s02')!.sha256);
    expect(m.byId.get('scene:s03')!.sha256).toBe(inv.byId.get('scene:s03')!.sha256);
    expect(hashOf({ b: 1, a: 2 })).toBe(hashOf({ a: 2, b: 1 }));
  });

  it('el contenido efectivo de una escena es el texto de 6G con las correcciones de 6L ya aplicadas', () => {
    const c = inv.byId.get('scene:s04')!.content;
    expect(c.text.date.display).toBe('1561–1562');
    expect(c.text.lead).toBe(review.corrections.scenes.s04.propuesto.lead);
    expect(inv.byId.get('scene:s05')!.content.correccion6L).toMatchObject({ grupo: 'B' });
  });

  it('exclusiones sin remedio: s13 (6L, grupo C), los retenidos y los chips del grupo C; nada de ello es aprobable', () => {
    const denied = inv.units.filter((u) => u.denied).map((u) => u.id).sort();
    expect(denied).toEqual(expect.arrayContaining(['scene:s13', 'event:ret:ley-947-1878', 'event:ret:ley-14037-1951', 'event:ret:ley-23775-1990', 'event:6E:p1983', 'event:6D:h32-conquista']));
    expect(inv.byId.get('scene:s13')!.denied).toMatch(/grupo C/);
    expect(inv.byId.get('scene:s13')!.content.text).toBeNull();
  });

  it('un acontecimiento con una ficha de fuente ausente o desalineada no es aprobable hasta que se resuelva', () => {
    // E15-I resolvió las fuentes ausentes (6S:S47 y los informes internos): ningún acontecimiento real queda con problemas de ficha.
    expect(inv.units.filter((x) => x.kind === 'event' && x.problems.length)).toHaveLength(0);
    // El defecto se reintroduce de forma sintética: una ficha ausente sigue bloqueando la aprobación de su unidad.
    const synth = loadReview(paths.data);
    synth.events.events['5D:pacto-flores-1859'].sources.push({ ref: '6S:S47', locators: [], lectura: null });
    const invS = buildInventory(synth);
    const u = invS.byId.get('event:5D:pacto-flores-1859')!;
    expect(u.problems.join(' ')).toMatch(/sin ficha en el catálogo: 6S:S47/);
    const ev = evaluate(invS, ledgerOf(['component:censos', 'scene:s02', 'event:5D:pacto-flores-1859'], {}, invS));
    expect(ev.approved.has('event:5D:pacto-flores-1859')).toBe(false);
    expect(ev.rejected.find((r) => r.id === 'event:5D:pacto-flores-1859')!.reason).toMatch(/problema pendiente.*sin ficha en el catálogo/);
  });

  it('las 36 decisiones de 6I que bloquean la publicación obligan a un reconocimiento expreso al aprobar la escena', () => {
    const u = inv.byId.get('scene:s02')!;
    expect(u.acks).toContain('6I:REV-s02');
    const l = ledgerOf(['component:censos', 'scene:s02']);
    delete (l.aprobaciones[1] as any).reconoce;
    const ev = evaluate(inv, l);
    expect(ev.rejected.find((r) => r.id === 'scene:s02')!.reason).toMatch(/falta reconocer expresamente:.*6I:REV-s02/);
    expect(inv.byId.get('scene:s05')!.acks).toContain('6L:pendiente'); // un borrador pendiente exige reconocerlo
  });
});

/* ───────────────────────── Evaluación de aprobaciones ───────────────────────── */

describe('evaluación: una unidad entra solo con su aprobación válida, sobre su versión exacta y con alcances completos', () => {
  it('el conjunto sintético válido compila', () => {
    const { ev } = build(ledgerOf(SAMPLE));
    expect(ev.blockers).toEqual([]);
    expect(ev.ok).toBe(true);
    expect(ev.approved.size).toBe(SAMPLE.length);
  });

  const base = () => ledgerOf(SAMPLE);
  const reason = (l: Ledger, id: string) => evaluate(inv, l).rejected.find((r) => r.id === id)?.reason ?? '';

  it('rechaza: hash desactualizado, alcance incompleto, sin firmante o fecha, repetida, inexistente y exclusiones vigentes', () => {
    let l = base();
    (l.aprobaciones.find((a) => a.unidad === 'scene:s02') as any).sha256 = 'a'.repeat(64);
    expect(reason(l, 'scene:s02')).toMatch(/no es la actual.*el contenido cambió/);
    l = base();
    delete (l.aprobaciones.find((a) => a.unidad === 'scene:s02') as any).alcance.historico;
    expect(reason(l, 'scene:s02')).toMatch(/alcance incompleto: falta historico/);
    l = base();
    (l.aprobaciones.find((a) => a.unidad === 'point:gaboto') as any).alcance.geografico = false;
    expect(reason(l, 'point:gaboto')).toMatch(/falta geografico/);
    l = base();
    (l.aprobaciones.find((a) => a.unidad === 'scene:s02') as any).aprobadoPor = '';
    expect(reason(l, 'scene:s02')).toMatch(/aprobadoPor/);
    l = base();
    (l.aprobaciones.find((a) => a.unidad === 'scene:s02') as any).fecha = 'ayer';
    expect(reason(l, 'scene:s02')).toMatch(/fecha/);
    l = base();
    l.aprobaciones.push(clone(l.aprobaciones.find((a) => a.unidad === 'scene:s02')));
    expect(evaluate(inv, l).rejected.some((r) => r.reason === 'aprobación repetida')).toBe(true);
    l = base();
    l.aprobaciones.push({ unidad: 'scene:s99', sha256: 'x', alcance: {}, aprobadoPor: 'p', fecha: '2026-10-20' });
    expect(evaluate(inv, l).unknown.map((u) => u.id)).toEqual(['scene:s99']);
    for (const id of ['scene:s13', 'event:ret:ley-947-1878', 'event:6E:p1983', 'event:6D:h32-conquista']) {
      const l2 = ledgerOf(['component:censos', 'scene:s02', id]);
      expect(reason(l2, id), id).toMatch(/exclusión vigente/);
      expect(evaluate(inv, l2).approved.has(id)).toBe(false);
    }
  });

  it('cualquier aprobación rechazada BLOQUEA la compilación: no se compila «lo que sí está bien» en silencio', () => {
    const l = base();
    (l.aprobaciones.find((a) => a.unidad === 'scene:s11') as any).sha256 = 'b'.repeat(64);
    const ev = evaluate(inv, l);
    expect(ev.ok).toBe(false);
    expect(ev.blockers.join('\n')).toMatch(/Aprobación rechazada — scene:s11/);
  });

  it('mínimo para compilar: base cartográfica, al menos una escena y declaración pública del autor', () => {
    expect(evaluate(inv, ledgerOf(SAMPLE.filter((x) => x !== 'component:censos'))).blockers.join('\n')).toMatch(/Falta: Aprobar el componente cartográfico base/);
    expect(evaluate(inv, ledgerOf(SAMPLE.filter((x) => !x.startsWith('scene:')))).blockers.join('\n')).toMatch(/al menos una escena/);
    expect(evaluate(inv, ledgerOf(SAMPLE, { declaracionPublica: '  ' })).blockers.join('\n')).toMatch(/declaracionPublica/);
  });

  it('aprobar al padre no aprueba a los hijos, y un hijo o un paso subordinado sin su padre aprobado queda sin efecto', () => {
    const child = inv.units.find((u) => u.kind === 'child')!;
    const parent = child.deps[0]!;
    let ev = evaluate(inv, ledgerOf(['component:censos', 'scene:s02', child.id]));
    expect(ev.dropped.map((d) => d.id)).toContain(child.id);
    expect(ev.blockers.join('\n')).toMatch(new RegExp(`Aprobación sin efecto — ${child.id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
    // el padre aprobado no arrastra a sus hijos
    const parentApprovable = inv.byId.get(parent)!;
    if (!parentApprovable.denied && parentApprovable.problems.length === 0) {
      ev = evaluate(inv, ledgerOf(['component:censos', 'scene:s02', parent]));
      expect([...ev.approved.keys()].some((k) => k.startsWith('child:'))).toBe(false);
    }
    const nested = inv.units.find((u) => u.kind === 'scene' && u.deps.length)!;
    ev = evaluate(inv, ledgerOf(['component:censos', nested.id]));
    expect(ev.dropped.map((d) => d.id)).toContain(nested.id);
  });

  it('H-1: un acontecimiento 6C que lleva el registro de relación de un acontecimiento 6R depende explícitamente de él; sin su aprobación no entra ni se publica su id', () => {
    const pairs: [string, string][] = [['event:6C:santa-fe-1573', 'event:6R:santa-fe-old-to-current'], ['event:6C:tucuman-ibatín-1565', 'event:6R:ibatín-to-la-toma-1685']];
    for (const [host, twin] of pairs) {
      expect(inv.byId.get(host)!.deps).toEqual([twin]);
      expect(inv.byId.get(twin)!.deps).toEqual([]);
      const alone = evaluate(inv, ledgerOf(['component:censos', 'scene:s02', host]));
      expect(alone.ok).toBe(false);
      expect(alone.approved.has(host)).toBe(false);
      expect(alone.dropped.find((d) => d.id === host)!.reason).toContain(twin);
      // aprobar solo al gemelo no arrastra al anfitrión (nadie se aprueba por inferencia)
      expect(evaluate(inv, ledgerOf(['component:censos', 'scene:s02', twin])).approved.has(host)).toBe(false);
      // ambos aprobados: la relación histórica se conserva y no hay fugas
      const both = build(ledgerOf(['component:censos', 'scene:s02', host, twin]));
      expect(both.ev.ok, both.ev.blockers.join('|')).toBe(true);
      const events = json(both.out!.files, 'narrative/eventos.json');
      expect(events.events[host.slice(6)].history.relations[0].id).toBe(twin.slice(6));
      expect(scanLeaks(both.out!.files, inv, both.ev, review)).toEqual([]);
      // el detector sigue atrapando la fuga si el gemelo no estuviera aprobado y el bundle lo nombrara igualmente
      const sinGemelo = { ...both.ev, approved: new Map([...both.ev.approved].filter(([k]) => k !== twin)) };
      const lo = host.startsWith('event:6C:santa') ? 'santa-fe-old-to-current' : 'ibatín-to-la-toma-1685';
      expect(scanLeaks(both.out!.files, inv, sinGemelo as any, review).join('\n')).toContain(lo);
    }
  });

  it('«corroborado», «candidato» o una propuesta A de 6L NO son aprobaciones: sin registro, nada entra', () => {
    const ev = evaluate(inv, ledgerOf([], {}));
    expect(ev.approved.size).toBe(0);
    expect(inv.units.some((u) => u.kind === 'event' && u.sha256 && !ev.approved.has(u.id))).toBe(true);
  });
});

/* ───────────────────────── Composición: solo lo aprobado ───────────────────────── */

describe('composición del paquete público: contiene EXCLUSIVAMENTE lo aprobado', () => {
  const { out, ev } = build(ledgerOf(SAMPLE));
  const files = out!.files;

  it('archivos: base cartográfica aprobada, paquetes filtrados, registro de publicación y manifiesto público; nada más', () => {
    expect(ev.ok).toBe(true);
    const names = [...files.keys()];
    for (const rel of NEVER_PUBLIC_FILES) expect(names).not.toContain(rel);
    expect(names).toEqual(expect.arrayContaining(['manifest.json', 'publicacion.json', 'narrative/story.json', 'narrative/eventos.json', 'narrative/camara.json', 'recursos/catalogo.json', 'recursos/colton-1855.jpg', 'geo/referencia/limites-provinciales-actuales.json', 'periods.json', 'layers.json']));
    expect(names.some((n) => /areas-originarias|correcciones|README\.json|\.md$|\.csv$/.test(n) && n !== 'geo/README.md')).toBe(false);
    const m = json(files, 'manifest.json');
    expect(m.build).toBe('public');
    expect(m.statement).toBe('Compilación de prueba con unidades aprobadas.');
    expect(m.publication).toMatchObject({ units: SAMPLE.length, record: 'publicacion.json' });
    expect(m.files.narrativeAreas).toBeUndefined();
    expect(m.files.narrativeCorrections).toBeUndefined();
  });

  it('story.json: solo las dos escenas aprobadas, con su texto corregido y todos los alcances aprobados; capítulos y secuencia coherentes', () => {
    const s = json(files, 'narrative/story.json');
    expect(s.scenes.map((x: any) => x.id)).toEqual(['s02', 's11']);
    expect(s.sequence).toEqual(['s02', 's11']);
    expect(s.chapters.map((c: any) => c.id)).toEqual(['cap-2', 'cap-4']);
    expect(s.chapters.map((c: any) => c.order)).toEqual([1, 2]);
    expect(s.chapters.map((c: any) => c.toneOrder)).toEqual([2, 4]); // la atmósfera visual conserva el capítulo original
    expect(s.counts).toMatchObject({ chapters: 2, masterScenes: 2, nestedScenes: 0 });
    expect(s.scenes[0].title).toBe(review.corrections.scenes.s02.propuesto.title);
    expect(s.scenes[0].lead).toBe(review.corrections.scenes.s02.propuesto.lead);
    for (const sc of s.scenes) {
      expect(sc.review).toEqual({ editorial: 'approved', historical: 'approved', rights: 'approved', publication: 'approved' });
      expect(sc.approval.sha256).toBe(inv.byId.get(`scene:${sc.id}`)!.sha256);
    }
    expect(s.publicationApproved).toBe(true);
  });

  it('eventos.json: solo los aprobados, con su escena aprobada; los de escenas o unidades no aprobadas NO existen', () => {
    const e = json(files, 'narrative/eventos.json');
    expect(Object.keys(e.events).sort()).toEqual(['5D:acuerdo-san-nicolas-1852', '5D:constitucion-1853']);
    expect(e.sceneEvents).toEqual({ s11: ['5D:acuerdo-san-nicolas-1852', '5D:constitucion-1853'] });
    expect(e.simbolos.map((x: any) => x.id)).toEqual(['bandera-nacional']);
    expect(e.cultural.eventos).toHaveLength(3);
    expect(e.cultural.defaultEnabled).toBe(false);
    expect(e.cultural.label).toBe('Campeones del mundo');
    expect(e.lecturas).toEqual([]); // ningún párrafo aprobado
    expect(Object.keys(e.fuentes).length).toBeGreaterThan(0);
    for (const k of Object.keys(e.events)) expect(e.events[k].review.publication).toBe('approved');
    // el relato 5D se publica como acontecimiento común, sin la maquinaria de revisión de 5D
    const nic = e.events['5D:acuerdo-san-nicolas-1852'];
    expect(nic.editorialId).toBeUndefined();
    expect(nic.summary).toMatch(/\S/);
    expect(nic.sources.length).toBeGreaterThan(0);
  });

  it('camara.json: solo el punto aprobado; la escena sin punto aprobado queda sin destino (vista general) y no hay decisiones de revisión', () => {
    const g = json(files, 'narrative/camara.json');
    expect(Object.keys(g.points)).toEqual(['gaboto']);
    expect(Object.keys(g.scenes)).toEqual(['s02']); // s11 apunta a Santa Fe, sin aprobar
    expect(g.decisiones).toEqual([]);
    expect(g.scenes.s02.candidatos).toEqual(['gaboto']);
    expect(text(files, 'narrative/camara.json')).not.toMatch(/instruccion|eventosSinCoordenada/);
  });

  it('recursos: solo el aprobado, con su archivo idéntico al original; la ficha de Aguadita (sin aprobar) no existe', () => {
    const r = json(files, 'recursos/catalogo.json');
    expect(r.recursos.map((x: any) => x.id)).toEqual(['colton-1855']);
    expect(r.recursos[0].escenas).toEqual(['s11']);
    expect(r.recursos[0].review.publication).toBe('approved');
    expect(r.recursos[0].origen6O).toBeUndefined();
    expect(files.get('recursos/colton-1855.jpg')!.equals(review.bytes.get('recursos/colton-1855.jpg')!)).toBe(true);
    expect(text(files, 'recursos/catalogo.json')).not.toMatch(/aguadita|Aguadita/);
  });

  it('el paquete editorial 5D no viaja (la maquinaria de revisión de 5D no es contenido aprobado)', () => {
    for (const rel of ['editorial/events.json', 'editorial/sources.json', 'editorial/periods.json', 'editorial/threads.json']) expect(json(files, rel)).toEqual([]);
    expect(json(files, 'editorial/excluded.json').conditioned).toEqual([]);
  });

  it('registro de publicación: qué se aprobó, con su hash, sin nombres de personas', () => {
    const r = json(files, 'publicacion.json');
    expect(r.units.map((u: any) => u.id).sort()).toEqual([...SAMPLE].sort());
    expect(r.units.every((u: any) => /^[0-9a-f]{64}$/.test(u.sha256))).toBe(true);
    expect(JSON.stringify(r)).not.toMatch(/Persona de prueba|aprobadoPor/);
  });

  it('el análisis de fugas no encuentra nada: ni ids ni títulos de unidades no aprobadas, ni marcadores de revisión', () => {
    expect(scanLeaks(files, inv, ev, review)).toEqual([]);
    for (const rel of ['narrative/story.json', 'narrative/eventos.json', 'narrative/camara.json', 'recursos/catalogo.json', 'manifest.json']) {
      expect(text(files, rel)).not.toMatch(/"publicable"\s*:\s*false|not_approved|"pending"|propuesta_en_revision|areas-originarias|prototipo_interno|research\//);
    }
  });

  it('sin aprobar el componente de límites actuales no viaja su archivo ni se declara en el manifiesto; sin recursos aprobados no hay carpeta de recursos', () => {
    const { out: o2 } = build(ledgerOf(SAMPLE.filter((x) => x !== 'component:limites-actuales' && !x.startsWith('resource:'))));
    expect([...o2!.files.keys()].some((k) => k.startsWith('geo/referencia/') || k.startsWith('recursos/'))).toBe(false);
    expect(json(o2!.files, 'manifest.json').files.provincialReference).toBeUndefined();
    expect(json(o2!.files, 'manifest.json').files.resources).toBeUndefined();
  });

  it('un recurso aprobado cuya escena no está aprobada no nombra esa escena (no se filtra su id)', () => {
    const { out: o2, ev: e2 } = build(ledgerOf(['component:censos', 'scene:s02', 'resource:colton-1855']));
    expect(e2.ok).toBe(true);
    expect(json(o2!.files, 'recursos/catalogo.json').recursos[0].escenas).toEqual([]);
    expect(text(o2!.files, 'recursos/catalogo.json')).not.toContain('"s11"');
    expect(scanLeaks(o2!.files, inv, e2, review)).toEqual([]);
  });
});

/* ───────────────────────── Propiedad: ningún subconjunto aprobado filtra lo no aprobado ───────────────────────── */

describe('propiedad: para cualquier subconjunto aprobado, nada de lo no aprobado aparece en ningún archivo generado', () => {
  // Generador pseudoaleatorio determinista (mulberry32)
  const rng = (seed: number) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pool = inv.units.filter((u) => u.kind !== 'component' && !u.denied && u.problems.length === 0 && !u.deps.length);

  it('40 subconjuntos aleatorios de escenas, acontecimientos, puntos, símbolos, campeones, párrafos y recursos', () => {
    const r = rng(20261020);
    for (let i = 0; i < 40; i++) {
      const picked = pool.filter(() => r() < 0.15).map((u) => u.id);
      const ids = ['component:censos', ...(r() < 0.5 ? ['component:limites-actuales'] : []), 'scene:s02', ...picked];
      const l = ledgerOf([...new Set(ids)]);
      const { ev, out } = build(l);
      expect(ev.ok, ev.blockers.join('|')).toBe(true);
      const leaks = scanLeaks(out!.files, inv, ev, review);
      expect(leaks, `subconjunto ${i}`).toEqual([]);
      // contrapartida: todo lo aprobado y compilable ESTÁ (no se pierde en silencio)
      const story = json(out!.files, 'narrative/story.json');
      for (const id of ev.approved.keys()) if (id.startsWith('scene:')) expect(story.scenes.map((s: any) => s.id)).toContain(id.slice(6));
      const evs = json(out!.files, 'narrative/eventos.json');
      for (const id of ev.approved.keys()) if (id.startsWith('event:')) expect(Object.keys(evs.events)).toContain(id.slice(6));
    }
  });
});

/* ───────────────────────── El detector de fugas FUNCIONA (pruebas negativas) ───────────────────────── */

describe('el detector de fugas atrapa lo que un error de composición dejaría pasar', () => {
  const { out, ev } = build(ledgerOf(SAMPLE));
  const files = () => new Map([...out!.files].map(([k, v]) => [k, Buffer.from(v)]));
  const leaks = (f: Map<string, Buffer>) => scanLeaks(f, inv, ev, review);

  it('línea base limpia', () => expect(leaks(files())).toEqual([]));

  it('una escena no aprobada dentro del bundle (aunque estuviera «oculta») se detecta por su id y por su título', () => {
    const f = files();
    const s = json(f, 'narrative/story.json');
    s.scenes.push({ ...s.scenes[0], id: 's05', title: inv.byId.get('scene:s05')!.title, hidden: true });
    f.set('narrative/story.json', Buffer.from(JSON.stringify(s)));
    expect(leaks(f).join('\n')).toMatch(/scene:s05/);
  });

  it('un acontecimiento no aprobado en eventos.json se detecta; también si solo trae su título', () => {
    const f = files();
    const e = json(f, 'narrative/eventos.json');
    e.events['6C:mendoza-1561'] = { key: '6C:mendoza-1561' };
    f.set('narrative/eventos.json', Buffer.from(JSON.stringify(e)));
    expect(leaks(f).join('\n')).toMatch(/event:6C:mendoza-1561/);
    const f2 = files();
    const e2 = json(f2, 'narrative/eventos.json');
    e2.notas = [{ title: inv.byId.get('event:6D:h32-conquista')!.title }];
    f2.set('narrative/eventos.json', Buffer.from(JSON.stringify(e2)));
    expect(leaks(f2).join('\n')).toMatch(/h32-conquista/);
  });

  it('el prototipo de manchas, las correcciones y los archivos de revisión se detectan por nombre y por marcador', () => {
    for (const rel of NEVER_PUBLIC_FILES) {
      const f = files();
      f.set(rel, Buffer.from('{}'));
      expect(leaks(f).join('\n'), rel).toMatch(/nunca viaja/);
    }
    const f = files();
    const m = json(f, 'manifest.json');
    m.files.narrativeAreas = 'narrative/areas-originarias.json';
    f.set('manifest.json', Buffer.from(JSON.stringify(m)));
    expect(leaks(f).join('\n')).toMatch(/areas-originarias/);
  });

  it('un marcador de «no publicable» o de estado pendiente dentro de un archivo generado se detecta', () => {
    for (const marker of ['"publicable": false', '"publicationApproved": false', '"not_approved"', '"pending"', 'candidato_en_revision_humana', 'research/ampliacion-concurso']) {
      const f = files();
      f.set('narrative/story.json', Buffer.from(text(f, 'narrative/story.json').replace('"schemaVersion": 1', `"schemaVersion": 1, "x": ${JSON.stringify(marker).startsWith('"\\"') ? marker : JSON.stringify(marker)}`).replace(/"x": "(.*)"/, (_m, v) => `"x": "${v.replace(/\\"/g, '"').replace(/"/g, '\\"')}"`)));
      expect(leaks(f).length, marker).toBeGreaterThan(0);
    }
  });

  it('un recurso sin aprobación (su archivo o su ficha) o una imagen cualquiera se detectan', () => {
    const f = files();
    f.set('recursos/otra.jpg', Buffer.from('x'));
    expect(leaks(f).join('\n')).toMatch(/recurso sin aprobación: recursos\/otra\.jpg/);
    const { out: o2, ev: e2 } = build(ledgerOf(['component:censos', 'scene:s02']));
    const f2 = new Map(o2!.files);
    f2.set('recursos/colton-1855.jpg', review.bytes.get('recursos/colton-1855.jpg')!);
    expect(scanLeaks(f2, inv, e2, review).join('\n')).toMatch(/recurso sin aprobación/);
  });

  it('una decisión de revisión o una instrucción interna de 6I en la cámara se detectan', () => {
    const f = files();
    const g = json(f, 'narrative/camara.json');
    g.decisiones = [{ id: 'REV-s01' }];
    g.scenes.s02.instruccion = 'Resolver destinos uno por vez';
    f.set('narrative/camara.json', Buffer.from(JSON.stringify(g)));
    expect(leaks(f).length).toBeGreaterThan(0);
  });

  it('un punto de cámara no aprobado (p. ej. Santa Fe) referido desde un acontecimiento se detecta', () => {
    const f = files();
    const e = json(f, 'narrative/eventos.json');
    e.events['5D:constitucion-1853'].cobertura = { localizaciones: ['santa-fe'] };
    f.set('narrative/eventos.json', Buffer.from(JSON.stringify(e)));
    expect(leaks(f).join('\n')).toMatch(/point:santa-fe/);
  });
});

/* ───────────────────────── La aplicación con la compilación pública ───────────────────────── */

function mockMedia(wide = true) {
  window.matchMedia = ((q: string) => ({ matches: q.includes('prefers-reduced-motion') ? true : q.includes('min-width: 900px') ? wide : false, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as unknown as typeof window.matchMedia;
}
beforeEach(() => { window.history.replaceState(null, '', '#'); mockMedia(); });
afterEach(async () => {
  await new Promise((r) => setTimeout(r, 15));
  // @ts-expect-error se restablece el entorno de jsdom
  delete window.matchMedia;
});
const publicFiles = () => build(ledgerOf(SAMPLE)).out!.files;
const renderPublic = (hash: string, files = publicFiles()) => {
  const mem = memoryFetch(files);
  window.history.replaceState(null, '', hash || '#');
  return { ...render(<App dataBase={BASE} fetchImpl={mem.fn as never} />), mem };
};
const waitReady = async (c: HTMLElement) => {
  await waitFor(() => expect(c.querySelector('[data-ref="land"]')).not.toBeNull(), { timeout: 8000 });
  await waitFor(() => expect(screen.getByTestId('story-map').dataset.camera).toBe('framed'), { timeout: 8000 });
};

describe('la aplicación muestra la compilación pública: solo lo aprobado, sin rótulos ni controles de revisión', () => {
  it('carga y valida el paquete público; el recorrido tiene solo las 2 escenas aprobadas; una escena no aprobada no se puede abrir ni por enlace', async () => {
    const user = userEvent.setup();
    const { container } = renderPublic('#h=s02');
    await waitReady(container);
    expect(screen.getByTestId('hud')).toHaveAttribute('data-scene-id', 's02');
    expect(screen.getByTestId('rail').querySelectorAll('.sx-tick[data-entry-kind=scene]')).toHaveLength(2);
    // Una selección pública reducida cuenta sus capítulos visibles igual en HUD y regla.
    expect(screen.getByTestId('hud-kicker')).toHaveTextContent(/Capítulo 1 de 2/);
    await user.hover(screen.getByTestId('rail-cap-2'));
    expect(await screen.findByTestId('rail-tip')).toHaveTextContent(/Capítulo 1 de 2/);
    await user.unhover(screen.getByTestId('rail-cap-2'));
    await user.click(screen.getByTestId('nav-next'));
    expect(screen.getByTestId('hud')).toHaveAttribute('data-scene-id', 's11');
    expect(document.querySelectorAll('.sx-tick[data-entry-kind=census]')).toHaveLength(10); // sólo censos del componente aprobado además de las dos escenas
    // un enlace a una escena no aprobada cae en la portada
    window.history.replaceState(null, '', '#h=s05');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    expect(screen.queryByTestId('rail-s05')).toBeNull(); // la escena no existe en la compilación
    expect(document.body.textContent).not.toMatch(inv.byId.get('scene:s05')!.title);
  });

  it('6Q-D: la compilación pública no dibuja manchas, ni franja de evidencia indígena, ni esquema provisional; declara «presencia indígena sin áreas validadas»', async () => {
    const { container } = renderPublic('#h=s02');
    await waitReady(container);
    expect(container.querySelectorAll('.sx-area')).toHaveLength(0);
    expect(container.querySelector('[data-testid=story-indigenous]')).toBeNull();
    expect(screen.queryByTestId('indigenous-dock')).toBeNull();
    expect(screen.queryByTestId('provisional-badge')).toBeNull();
    expect(screen.queryByTestId('legend-areas')).toBeNull();
    expect(screen.queryByTestId('toggle-pueblos')).toBeNull();
    expect(container.querySelector('#sx-areas-mask')).toBeNull();
    expect(document.body.textContent).not.toMatch(/esquema visual provisional|sin validación territorial|prototipo interno/i);
    // presentación documentada sin geometrías especulativas: la leyenda lo dice y no afirma desaparición
    expect(screen.getByTestId('legend-indigenous')).toHaveTextContent(/presencia indígena:.*sin áreas validadas.*no significa que no existiera ni que desapareciera/is);
  });

  it('no aparece NINGÚN rótulo ni control de revisión: sin «en revisión», sin insignias, sin estados de revisión, sin prototipo de manchas', async () => {
    const user = userEvent.setup();
    const { container } = renderPublic('#h=s11');
    await waitReady(container);
    expect(screen.queryByTestId('build-status')).toBeNull();
    expect(screen.queryByTestId('hud-badge')).toBeNull();
    expect(screen.queryByTestId('toggle-pueblos')).toBeNull();
    expect(screen.queryByTestId('hud-pending')).toBeNull();
    await user.click(screen.getByTestId('open-context'));
    expect(await screen.findByTestId('scene-tab')).toBeInTheDocument();
    for (const id of ['scene-status', 'scene-gates-note', 'scene-review', 'scene-correction', 'scene-decisions', 'notes-geo-pending']) expect(screen.queryByTestId(id), id).toBeNull();
    const body = document.body.textContent ?? '';
    expect(body).not.toMatch(/en revisión|no aprobad|Prototipo|propuesta en revisión|6L|6I\b|6O|6G/i);
    expect(screen.getByTestId('drawer').querySelector('.sx-drawer__eyebrow')!.textContent).toBe('Contexto ampliado');
  });

  it('acontecimientos aprobados: se ven con su relato y sus fuentes, sin la maquinaria de 5D; el recurso aprobado se consulta como documento de época', async () => {
    const user = userEvent.setup();
    const { container } = renderPublic('#h=s11');
    await waitReady(container);
    expect(screen.getAllByTestId(/^chip-/).map((c) => c.getAttribute('data-testid'))).toEqual(['chip-5D:acuerdo-san-nicolas-1852', 'chip-5D:constitucion-1853']);
    await user.click(screen.getByTestId('chip-5D:acuerdo-san-nicolas-1852'));
    await user.click(screen.getByTestId('focus-ficha'));
    const card = await screen.findByTestId('record-card');
    expect(card.querySelector('[data-testid="record-state"]')).toBeNull();
    expect(card).toHaveTextContent(/Fuentes y notas documentales/);
    expect(card.textContent).not.toMatch(/Revisión: editorial|En revisión|Con ficha 5D/);
    // pestañas: sin «Período» (los períodos 5D no viajan) y con «Documentos»
    const tabs = screen.getAllByRole('tab').map((t) => t.textContent);
    expect(tabs).toContain('Documentos');
    expect(tabs).not.toContain('Período');
    await user.click(screen.getByRole('tab', { name: 'Documentos' }));
    const view = await screen.findByTestId('resources-view');
    expect(view.querySelector('img')!.getAttribute('src')).toMatch(/recursos\/colton-1855\.jpg$/);
    expect(view.textContent).not.toMatch(/clase [AB]|6O|en revisión|no aprobado/i);
    expect(view).toHaveTextContent(/representación de su autor, no una frontera verificada/i);
    expect(view).toHaveTextContent(/Derechos y atribución/);
  });

  it('«Campeones del mundo» sigue apagado por defecto y funciona con las unidades aprobadas', async () => {
    const user = userEvent.setup();
    const { container } = renderPublic('#h=s02');
    await waitReady(container);
    const sw = screen.getByTestId('champions-toggle');
    expect(sw).not.toBeChecked();
    expect(screen.queryByTestId('champions')).toBeNull();
    await user.click(sw);
    expect(screen.getByTestId('champions')).toBeInTheDocument();
    expect(screen.queryByTestId('champions-open')).toBeNull(); // 7T-E: el panel se abre solo
    expect(await screen.findByTestId('champions-view')).toBeInTheDocument();
    expect(screen.getByTestId('champions-view').textContent).not.toMatch(/en revisión|no aprobado/i);
  });

  it('los límites actuales solo se ofrecen si el autor aprobó ese componente; sin él ni se pide el archivo', async () => {
    const withIt = renderPublic('#h=s02');
    await waitReady(withIt.container);
    expect(screen.getByTestId('toggle-limites')).not.toBeDisabled();
    await waitFor(() => expect(withIt.mem.calls).toContain('geo/referencia/limites-provinciales-actuales.json'));
    withIt.unmount();
    const without = renderPublic('#h=s02', build(ledgerOf(SAMPLE.filter((x) => x !== 'component:limites-actuales'))).out!.files);
    await waitReady(without.container);
    expect(screen.queryByTestId('toggle-limites')).toBeNull();
    expect(without.mem.calls.some((c) => /referencia/.test(c))).toBe(false);
  });

  it('el camino a las escenas, eventos o puntos no aprobados no existe: ni siquiera se piden sus paquetes', async () => {
    const { container, mem } = renderPublic('#h=s02');
    await waitReady(container);
    expect(mem.calls.some((c) => /areas-originarias|correcciones/.test(c))).toBe(false);
    expect(mem.calls.every((c) => publicFiles().has(c) || c === 'geo/censos/1869.geojson')).toBe(true);
  });
});

describe('segunda barrera en la aplicación: un paquete «público» con restos de revisión no se muestra', () => {
  const load = (mut: (f: Map<string, Buffer>) => void) => {
    const f = new Map([...publicFiles()].map(([k, v]) => [k, Buffer.from(v)]));
    mut(f);
    return loadAtlasData(BASE, memoryFetch(f).fn as never);
  };
  const setJson = (f: Map<string, Buffer>, rel: string, fn: (o: any) => void) => { const o = JSON.parse(f.get(rel)!.toString('utf8')); fn(o); f.set(rel, Buffer.from(JSON.stringify(o))); };
  const codes = async (mut: (f: Map<string, Buffer>) => void) => load(mut).then(() => [] as string[], (e) => (e.issues ?? []).map((i: any) => i.code));

  it('el paquete compuesto es válido', async () => {
    const d = await load(() => {});
    expect(validatePublicBundle(d)).toEqual([]);
  });

  it('se rechaza: prototipo de manchas, correcciones, escena sin aprobación, retenido, decisiones, capa cultural encendida, imagen de símbolo, recurso sin aprobar', async () => {
    expect(await codes((f) => setJson(f, 'manifest.json', (m) => { m.files.narrativeAreas = 'narrative/areas-originarias.json'; f.set('narrative/areas-originarias.json', Buffer.from(JSON.stringify(review.areas))); }))).toContain('pub-areas');
    expect(await codes((f) => setJson(f, 'manifest.json', (m) => { m.files.narrativeCorrections = 'narrative/correcciones.json'; f.set('narrative/correcciones.json', Buffer.from(JSON.stringify(review.corrections))); }))).toContain('pub-corrections');
    expect(await codes((f) => setJson(f, 'narrative/story.json', (s) => { delete s.scenes[0].approval; }))).toContain('pub-approval');
    expect(await codes((f) => setJson(f, 'narrative/story.json', (s) => { s.scenes[0].review.publication = 'not_approved'; }))).toContain('pub-gates');
    expect(await codes((f) => setJson(f, 'narrative/eventos.json', (e) => { e.events['5D:constitucion-1853'].retained = true; }))).toContain('pub-retained');
    expect(await codes((f) => setJson(f, 'narrative/camara.json', (g) => { g.decisiones = [{ id: 'x' }]; }))).toContain('pub-decisions');
    expect(await codes((f) => setJson(f, 'narrative/eventos.json', (e) => { e.cultural.defaultEnabled = true; }))).toContain('pub-cultural');
    expect(await codes((f) => setJson(f, 'narrative/eventos.json', (e) => { e.simbolos[0].representaciones.push({ id: 'x', imagenDisponible: true }); }))).toContain('pub-image');
    expect(await codes((f) => setJson(f, 'recursos/catalogo.json', (r) => { r.recursos[0].review.publication = 'not_approved'; }))).toContain('pub-gates');
    expect(await codes((f) => setJson(f, 'manifest.json', (m) => { m.statement = ''; }))).toContain('pub-statement');
    expect(await codes((f) => setJson(f, 'narrative/eventos.json', (e) => { e.sceneEvents.s05 = ['6C:mendoza-1561']; }))).toEqual(expect.arrayContaining(['pub-scene-ref', 'pub-event-ref']));
  });

  it('la vista de revisión NO pasa por esta barrera (y sigue exigiendo «en revisión»): son dos regímenes distintos', async () => {
    const d = await loadAtlasData(BASE, (async (u: string) => {
      const rel = u.replace(/^.*\/data\//, '');
      const b = review.bytes.get(rel);
      return b ? { ok: true, status: 200, json: async () => JSON.parse(b.toString('utf8')) } : { ok: false, status: 404, json: async () => ({}) };
    }) as never);
    expect(d.manifest.build).toBe('review');
    expect(d.narrativeAreas).toBeDefined();
  });
});

/* ───────────────────────── Dos mundos separados: código y datos ───────────────────────── */

describe('separación revisión / pública en el código', () => {
  it('el prototipo de manchas y sus textos solo están tras la guarda de compilación (se eliminan del código público)', () => {
    const story = readFileSync(join(ROOT, 'src/story/Story.tsx'), 'utf8');
    expect(story).toMatch(/__BUILD_MODE__ === 'public' \? undefined : data\.narrativeAreas/);
    // 6Q-D: las manchas se activan solas en revisión, pero cada pieza visible (tarjeta, franja de evidencia, fila de leyenda) sigue tras la guarda estática
    expect(story).toMatch(/__BUILD_MODE__ !== 'public' && <IndigenousDock/);
    // F6B: se admite solo el modificador de disposición; la guarda de compilación y sitesDock siguen siendo obligatorios.
    // 7B-2: en la compilación pública solo se renderiza la capa de lugares (sin el dock del prototipo) y únicamente si el catálogo aprobado la trae
    expect(story).toMatch(/__BUILD_MODE__ === 'public' && sitesDock && \(\s*<aside className="sx-dock(?: sx-dock--sites)?"/);
    expect(story).toMatch(/__BUILD_MODE__ !== 'public' && areasOn \?/);
    expect(story).toMatch(/__BUILD_MODE__ !== 'public' && review && !censusEntry/);
    const map = readFileSync(join(ROOT, 'src/story/StoryMap.tsx'), 'utf8');
    expect(map).toMatch(/__BUILD_MODE__ !== 'public' && areaTip && areasOn/);
    expect(map).not.toMatch(/toggle-pueblos|onToggleAreas/); // ya no existe un interruptor del prototipo
    expect(readFileSync(join(ROOT, 'src/story/Drawer.tsx'), 'utf8')).toMatch(/__BUILD_MODE__ !== 'public'/);
  });

  it('vite.config: la compilación pública exige la carpeta de lo aprobado y fija su propio directorio de salida', () => {
    const cfg = readFileSync(join(ROOT, 'vite.config.ts'), 'utf8');
    expect(cfg).toMatch(/isPublic && !staging/);
    expect(cfg).toMatch(/publicDir: isPublic \? staging!/);
    expect(cfg).toMatch(/__BUILD_MODE__/);
  });

  it('package.json: «build» es la vista de revisión y «build:public» pasa por la compuerta', () => {
    const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
    expect(pkg.scripts['build:public']).toMatch(/publish\.mjs build/);
    expect(pkg.scripts['publish:check']).toMatch(/publish\.mjs check/);
    expect(pkg.scripts.build).not.toMatch(/--mode public/);
  });

  it('el CLI de revisión (inventario de unidades) imprime el hash exacto que el autor debe usar', () => {
    const out = execFileSync(process.execPath, ['scripts/review-report.mjs', '--stdout-units'], { cwd: ROOT, encoding: 'utf8' });
    expect(out).toContain(inv.byId.get('scene:s02')!.sha256);
  });
});

/** Tipos ya usados solo para anotar */
export type _Keep = [Evaluation];
