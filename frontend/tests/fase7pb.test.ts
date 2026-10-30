import { cpSync, mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { describe, expect, it } from 'vitest';
import { buildInventory, compose, defaultPaths, evaluate, loadReview, REQUIRED_SCOPES, scanLeaks, sha256, type Inventory, type Review } from '../scripts/lib/publication.mjs';
import { syntheticReview } from './publicationFixture';

const ROOT = resolve(__dirname, '..');
const DATA = defaultPaths(ROOT).data;
const GLOBALS = ['REV-csv6c', 'REV-licencias', 'REV-gates', 'REV-cartografia', 'REV-fuentes6d', 'REV-sinfuentecoordenada'];
const put = (r: Review, path: string, data: any) => r.bytes.set(path, Buffer.from(JSON.stringify(data)));
const ledger = (i: Inventory, ids = ['component:censos', 'scene:s02']) => ({
  declaracionPublica: 'PRUEBA SINTÉTICA AISLADA. Sin autorización de publicación.',
  aprobaciones: ids.map((id) => { const u = i.byId.get(id)!; return { unidad: id, sha256: u.sha256, aprobadoPor: 'Persona ficticia de prueba', fecha: '2026-10-16', alcance: Object.fromEntries(REQUIRED_SCOPES[u.kind]!.map((s) => [s, true])), reconoce: [...u.acks] }; }),
});
const check = (r: Review) => { const i = buildInventory(r); const l = ledger(i); return { i, l, e: evaluate(i, l) }; };
const problems = (r: Review) => buildInventory(r).byId.get('component:censos')!.problems.join('\n');

describe('7P-B · dependencias censales efectivas, sin excepciones para archivos verbatim', () => {
  it('el caso real antes omitido se rechaza incluso con reconocimientos y aprobaciones sintéticas completos', () => {
    const r = loadReview(DATA); const { i, l, e } = check(r);
    expect(i.units.filter((u) => u.kind !== 'epilogue' && u.kind !== 'symbolcard' && u.id !== 'component:territorios-historicos' /* E19: unidad nueva enumerada aparte */)).toHaveLength(298); // E8-I suma el epílogo y las fichas de símbolos (unidades propias)
    expect(problems(r)).not.toMatch(/informe-fase1-periodos|informe-fase2b-recomendacion/);
    expect(problems(r)).toMatch(/licencia pendiente|marcador de contenido de revisión/); // E17: quedan las revisiones pendientes
    expect(e.ok).toBe(false);
    expect(() => compose(r, i, { ...e, ok: true }, l)).toThrow(/bloqueada/);
  });
  it('referencias por ID y documento local cubierto por la misma aprobación son válidas en un fixture', () => {
    const r = syntheticReview(DATA); const sources = r.json('sources.json');
    sources[0].url = 'census/viewer-metadata.json'; put(r, 'sources.json', sources);
    const { i, l, e } = check(r); expect(e.blockers).toEqual([]);
    const out = compose(r, i, e, l); expect(scanLeaks(out.files, i, e, r)).toEqual([]);
    for (const path of r.files.filter((f) => f.endsWith('.geojson'))) expect(sha256(r.bytes.get(path)!)).toBe(sha256(loadReview(DATA).bytes.get(path)!));
  });
  it.each(['sourceIds', 'layerIds', 'periodIds'])('rechaza %s sin destino', (key) => {
    const r = syntheticReview(DATA); const layers = r.json('layers.json'); layers[0][key] = ['no-existe']; put(r, 'layers.json', layers);
    expect(problems(r)).toMatch(new RegExp(`${key}: referencia sin ficha no-existe`)); expect(check(r).e.ok).toBe(false);
  });
  it.each(['https://', 'research/interno.md', '../oculto.json', '%2e%2e/oculto.json', 'javascript:alert(1)', 'census/no-existe.json'])('rechaza URL interna o inválida %s', (url) => {
    const r = syntheticReview(DATA); const sources = r.json('sources.json'); sources[0].url = url; put(r, 'sources.json', sources);
    expect(check(r).e.ok).toBe(false);
  });
  it.each(['CC BY-NC 4.0', 'CC BY-ND 4.0'])('rechaza licencia incompatible %s aunque se declare verificada', (name) => {
    const r = syntheticReview(DATA); const sources = r.json('sources.json'); sources.find((s: any) => s.id === 'conicet-deptos-censales').license = { name, status: 'verified' }; put(r, 'sources.json', sources);
    expect(problems(r)).toMatch(/licencia incompatible/); expect(check(r).e.ok).toBe(false);
  });
  it('no confunde citar una obra NC con redistribuir sus mapas o datos', () => {
    const r = syntheticReview(DATA); const sources = r.json('sources.json');
    // La cita no depende de la posición ni del tipo de las fuentes reales.
    sources.push({ id: 'cita-nc-sintetica', kind: 'bibliographic', title: 'Obra citada de prueba', url: 'https://example.org/cita-nc', license: { name: 'CC BY-NC 4.0', status: 'verified' } });
    put(r, 'sources.json', sources);
    const periods = r.json('periods.json'); periods[0].sourceIds.push('cita-nc-sintetica'); put(r, 'periods.json', periods);
    expect(check(r).e.ok).toBe(true); // Solo ficha bibliográfica sintética; no se incorpora la obra.
  });
  it('sigue rechazando un informe interno aunque tenga una URL pública sintética', () => {
    const r = syntheticReview(DATA); const sources = r.json('sources.json');
    sources[0].kind = 'internal_report'; sources[0].url = 'https://example.org/informe'; put(r, 'sources.json', sources);
    expect(problems(r)).toMatch(/informe interno no sustituye una fuente pública/);
    expect(check(r).e.ok).toBe(false);
  });
  it('rechaza fuentes sin licencia, URL, ficha o con IDs repetidos y archivos JSON inválidos', () => {
    for (const mutation of [
      (s: any[]) => { delete s[0].license; }, (s: any[]) => { delete s[0].url; },
      (s: any[]) => { s.shift(); }, (s: any[]) => { s[1].id = s[0].id; },
    ]) { const r = syntheticReview(DATA); const sources = r.json('sources.json'); mutation(sources); put(r, 'sources.json', sources); expect(check(r).e.ok).toBe(false); }
    const r = syntheticReview(DATA); r.bytes.set('sources.json', Buffer.from('{')); expect(problems(r)).toMatch(/JSON inválido/);
  });
  it('un archivo presente sin propietario editorial tampoco sirve de dependencia', () => {
    const r = syntheticReview(DATA); r.bytes.set('informe.json', Buffer.from('{}')); r.files.push('informe.json');
    const sources = r.json('sources.json'); sources[0].url = 'informe.json'; put(r, 'sources.json', sources);
    expect(problems(r)).toMatch(/sin unidad editorial/);
  });
  it('una dependencia de otro componente necesita su propia aprobación, vigente y no excluida', () => {
    const r = syntheticReview(DATA); const sources = r.json('sources.json'); sources[0].url = 'geo/base/base-fisica-sudamerica.json'; put(r, 'sources.json', sources);
    const { i, e } = check(r); expect(i.byId.get('component:censos')!.deps).toContain('component:base-geografica');
    expect(e.dropped.map((x) => x.id)).toContain('component:censos');
    const l = ledger(i, ['component:censos', 'scene:s02', 'component:base-geografica']); expect(evaluate(i, l).ok).toBe(true);
    l.aprobaciones[2]!.sha256 = '0'.repeat(64); expect(evaluate(i, l).ok).toBe(false);
    sources[0].url = 'recursos/colton-1855.jpg'; put(r, 'sources.json', sources);
    r.resources.recursos.find((x: any) => x.id === 'colton-1855').clase6O = 'C'; // Exclusión sintética aislada.
    const excluded = buildInventory(r);
    const blocked = evaluate(excluded, ledger(excluded, ['component:censos', 'scene:s02', 'resource:colton-1855']));
    expect(blocked.rejected.find((x) => x.id === 'resource:colton-1855')!.reason).toMatch(/exclusión vigente/);
    expect(blocked.dropped.map((x) => x.id)).toContain('component:censos');
  });
  it('no se puede ocultar una referencia documental en propiedades de un GeoJSON', () => {
    const r = syntheticReview(DATA); const geo = r.json('geo/censos/1869.geojson');
    geo.features[0].properties.sourceIds = ['fuente-ausente-en-feature']; put(r, 'geo/censos/1869.geojson', geo);
    expect(problems(r)).toMatch(/fuente-ausente-en-feature/); expect(check(r).e.ok).toBe(false);
  });
  it('completar la ficha de una obra no hace verificables las otras fichas incompletas del Barco', () => {
    // E18-H (E16-D1): Fortuny, Christensen y Castiglione ya tienen ficha pública; la regresión se reintroduce de forma sintética
    // (se les quita el enlace) para seguir probando que completar una ficha no completa las demás.
    const r = syntheticReview(DATA);
    for (const id of ['fortuny-1966', 'castiglione-2012']) r.places.sources[id].url = '';
    expect(buildInventory(r).byId.get('place:lugar-barco-ii')!.problems.join(' ')).toMatch(/fortuny-1966/);
    r.places.sources['fortuny-1966'].url = 'https://example.org/synthetic-fortuny';
    const i = buildInventory(r);
    expect(i.byId.get('place:lugar-barco-ii')!.problems).toEqual([]);
    expect(i.byId.get('place:lugar-barco-iii')!.problems.join(' ')).toMatch(/sin documento público/);
  });
  it('el escáner detecta marcadores y alteraciones en los archivos copiados, y el compositor rechaza inventarios viejos', () => {
    const r = syntheticReview(DATA); const { i, l, e } = check(r); const out = compose(r, i, e, l);
    const sources = r.json('sources.json'); sources[0].url = 'research/oculto.md';
    out.files.set('sources.json', Buffer.from(JSON.stringify(sources)));
    expect(scanLeaks(out.files, i, e, r).join('\n')).toMatch(/hash distinto|research/);
    put(r, 'sources.json', sources); expect(() => compose(r, i, e, l)).toThrow(/bloqueada/);
  });
});

describe('7P-B · las seis decisiones globales de 6I tienen propietario y hash', () => {
  it.each(GLOBALS)('%s no puede omitirse en el reconocimiento de una escena', (id) => {
    const r = syntheticReview(DATA); const { i, l } = check(r);
    l.aprobaciones[1]!.reconoce = l.aprobaciones[1]!.reconoce.filter((x) => x !== `6I:${id}`);
    expect(evaluate(i, l).rejected.find((x) => x.id === 'scene:s02')!.reason).toContain(id);
  });
  it('todas las escenas incluyen las seis, no crea unidades duplicadas y cambiar la decisión invalida el hash', () => {
    const r = syntheticReview(DATA); const { i, l } = check(r);
    for (const u of i.units.filter((u) => u.kind === 'scene')) for (const id of GLOBALS) expect(u.acks).toContain(`6I:${id}`);
    r.camera.decisiones.find((d: any) => d.id === GLOBALS[0]).hallazgo += ' Cambio de revisión';
    const changed = buildInventory(r); expect(changed.units.filter((u) => u.kind !== 'epilogue' && u.kind !== 'symbolcard' && u.id !== 'component:territorios-historicos' /* E19: unidad nueva enumerada aparte */)).toHaveLength(298);
    expect(evaluate(changed, l).rejected.map((x) => x.id)).toContain('scene:s02');
  });
  it('quitar una decisión o duplicarla bloquea las escenas', () => {
    for (const duplicate of [false, true]) {
      const r = syntheticReview(DATA); const d = r.camera.decisiones.find((d: any) => d.id === GLOBALS[0]);
      r.camera.decisiones = r.camera.decisiones.filter((d: any) => d.id !== GLOBALS[0]);
      if (duplicate) r.camera.decisiones.push(d, d);
      expect(check(r).e.ok).toBe(false);
    }
  });
  it('el Pilar usa el documento público cotejado, conserva texto y permanece sin aprobar', () => {
    const r = loadReview(DATA); const i = buildInventory(r); const u = i.byId.get('paragraph:ind-12:ind-12-1')!;
    expect(u.problems).toEqual([]); expect(JSON.stringify(u.content)).toContain('art. 6, p. 3');
    expect(JSON.stringify(u.content)).not.toContain('pilar.txt');
    expect(evaluate(i, { declaracionPublica: '', aprobaciones: [] }).approved.size).toBe(0);
  });
});

it('7P-B · Vite público e inspector reales en copia temporal sintética; adulteraciones bloqueadas y ledger real intacto', () => {
  const before = readFileSync(defaultPaths(ROOT).ledger); const tmp = mkdtempSync(join(tmpdir(), '7pb-public-'));
  try {
    for (const name of ['src', 'scripts', 'public', 'index.html', 'vite.config.ts', 'territorialPreviewPlugin.ts', 'package.json', 'tsconfig.json']) cpSync(join(ROOT, name), join(tmp, name), { recursive: true });
    symlinkSync(join(ROOT, 'node_modules'), join(tmp, 'node_modules'), 'dir');
    const r = syntheticReview(DATA);
    for (const [path, bytes] of r.bytes) writeFileSync(join(tmp, 'public/data', path), bytes);
    const i = buildInventory(r); const l = ledger(i); mkdirSync(join(tmp, 'content')); writeFileSync(join(tmp, 'content/aprobaciones.json'), JSON.stringify(l));
    const run = (script: string, args: string[]) => spawnSync(process.execPath, [script, ...args], { cwd: tmp, encoding: 'utf8', timeout: 60000 });
    const build = run('scripts/publish.mjs', ['build']); expect(build.status, build.stdout + build.stderr).toBe(0);
    const sourcePath = join(tmp, 'dist-public/data/sources.json'); const sources = JSON.parse(readFileSync(sourcePath, 'utf8')); sources[0].url = 'research/omitida.md'; writeFileSync(sourcePath, JSON.stringify(sources));
    const inspect = run('scripts/inspect-public.mjs', []); expect(inspect.status).toBe(1); expect(inspect.stdout + inspect.stderr).toMatch(/hash distinto|research/);
    const realSources = loadReview(DATA).json('sources.json');
    // La bibliografía real ya no contiene los informes preliminares. El negativo
    // CLI debe introducir explícitamente un informe interno, sin depender de eso.
    realSources.push({ id: 'informe-interno-cli-fixture', kind: 'internal_report', title: 'Informe interno sintético', url: 'research/omitida.md', license: { name: 'Sin permiso sintético', status: 'pending' } });
    writeFileSync(join(tmp, 'public/data/sources.json'), JSON.stringify(realSources));
    const current = loadReview(join(tmp, 'public/data')); writeFileSync(join(tmp, 'content/aprobaciones.json'), JSON.stringify(ledger(buildInventory(current))));
    const denied = run('scripts/publish.mjs', ['check']); expect(denied.status).toBe(1); expect(denied.stdout).toMatch(/informe-interno-cli-fixture/);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
  expect(readFileSync(defaultPaths(ROOT).ledger)).toEqual(before);
}, 90000);
