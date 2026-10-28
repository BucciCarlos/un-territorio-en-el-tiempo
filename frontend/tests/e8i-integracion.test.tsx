/**
 * R2-C / E8-I — integración final de símbolos históricos y epílogo en el circuito de aprobación.
 * Datos REALES del paquete de revisión (con la fixture sintética de metadatos de la fase 7P-B). Las aprobaciones son SINTÉTICAS y solo viven en memoria:
 * nunca se escribe `content/aprobaciones.json`. Lo central son los casos negativos: lo no aprobado no existe en el paquete público.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { loadAtlasData } from '../src/data/loader';
import { validatePublicBundle } from '../src/domain/validatePublic';
import { validateSymbolCatalog } from '../src/symbols/catalog';
import { symbolsForScene } from '../src/symbols/catalog';
import type { SymbolCatalog } from '../src/symbols/model';
import { buildScenes } from '../src/story/scenes';
import { buildUnifiedTimeline } from '../src/temporal/navigation';
import {
  REQUIRED_SCOPES, buildInventory, compose, defaultPaths, evaluate, parseLedger, scanLeaks,
  type Inventory, type Ledger, type Review,
} from '../scripts/lib/publication.mjs';
import { diskFetch, loadRealData, memoryFetch } from './helpers';
import { syntheticReview } from './publicationFixture';

const ROOT = resolve(__dirname, '..');
const paths = defaultPaths(ROOT);
const BASE = 'http://test.local/data/';
const review: Review = syntheticReview(paths.data);
const inv: Inventory = buildInventory(review);
const real = loadRealData();
const EPILOGUE_TEXT: string[] = real.epilogue!.paragraphs;

const approve = (i: Inventory, id: string, extra: Record<string, unknown> = {}) => {
  const u = i.byId.get(id)!;
  return {
    unidad: id, sha256: u.sha256, alcance: Object.fromEntries(REQUIRED_SCOPES[u.kind]!.map((s) => [s, true])),
    aprobadoPor: 'Persona de prueba', fecha: '2026-10-20', reconoce: [...u.acks], version: 'prueba', ...extra,
  };
};
const ledgerOf = (ids: string[], i: Inventory = inv): Ledger => ({ declaracionPublica: 'Compilación de PRUEBA con unidades sintéticas; no es contenido aprobado por el autor.', aprobaciones: ids.map((id) => approve(i, id)) });
/** Base sintética mínima: censos + las dos escenas y los acontecimientos donde se colocan las fichas. */
const BASE_IDS = ['component:censos', 'scene:s07', 'scene:s08', 'event:6D:h19-andes', 'event:6F:bandera-belgrano-rosario-1812', 'event:6F:sello-asamblea-1813'];
const CARDS = ['symbolcard:rosario-1812', 'symbolcard:sello-1813', 'symbolcard:macha-sucre', 'symbolcard:andes-1817'];
function build(ids: string[], r: Review = review) {
  const i = r === review ? inv : buildInventory(r);
  const ledger = ledgerOf(ids, i);
  const ev = evaluate(i, ledger);
  const out = ev.ok ? compose(r, i, ev, ledger, { generatedOn: '2026-10-20' }) : null;
  return { ev, out, i, ledger };
}
const json = (files: Map<string, Buffer>, rel: string) => JSON.parse(files.get(rel)!.toString('utf8'));
const allText = (files: Map<string, Buffer>) => [...files].filter(([rel]) => /\.(json|geojson|md|txt)$/.test(rel)).map(([, b]) => b.toString('utf8')).join('\n');
/** Copia de la revisión con un archivo cambiado (la unidad cambia de hash, como al editar el contenido real). */
function mutated(rel: string, fn: (o: any) => void): Review {
  const clone: Review = { ...review, bytes: new Map(review.bytes) };
  const o = JSON.parse(review.bytes.get(rel)!.toString('utf8'));
  fn(o);
  clone.bytes.set(rel, Buffer.from(JSON.stringify(o)));
  if (rel === 'epilogo/epilogo.json') clone.epilogue = o;
  if (rel === 'simbolos/catalogo.json') clone.symbols = o;
  return clone;
}

describe('inventario: el epílogo y las fichas conectadas son unidades aprobables; las demás no', () => {
  it('hay una unidad del epílogo y cuatro fichas, con los cuatro alcances y reconocimientos expresos', () => {
    expect(inv.units.filter((u) => u.kind === 'epilogue').map((u) => u.id)).toEqual(['epilogue:main']);
    expect(inv.units.filter((u) => u.kind === 'symbolcard').map((u) => u.id).sort()).toEqual([...CARDS].sort());
    expect(REQUIRED_SCOPES.epilogue).toEqual(['editorial', 'historico', 'derechos', 'publicacion']);
    expect(REQUIRED_SCOPES.symbolcard).toEqual(['editorial', 'historico', 'derechos', 'publicacion']);
    expect(inv.byId.get('epilogue:main')!.acks).toEqual(['epilogo:texto-leido-por-el-autor']);
    expect(inv.byId.get('symbolcard:andes-1817')!.acks).toEqual(expect.arrayContaining(['simbolo:reservas-historicas', 'licencia:CC-BY-2.5', 'simbolo:replica-no-original']));
    expect(inv.byId.get('symbolcard:macha-sucre')!.acks).toEqual(expect.arrayContaining(['licencia:CC-BY-SA-3.0', 'simbolo:comparacion-no-acredita-uso']));
    expect(inv.byId.get('symbolcard:rosario-1812')!.acks).toEqual(['simbolo:reservas-historicas']);
    for (const id of ['epilogue:main', ...CARDS]) expect(inv.byId.get(id)!.problems, id).toEqual([]);
  });
  it('los símbolos sin colocación (Libertad Civil, Obligado, pabellón naval, Buenos Aires 1997) no son unidades: no hay forma de aprobarlos ni distribuirlos', () => {
    for (const id of ['libertad-civil-1813', 'obligado-1845', 'naval-1785', 'buenos-aires-1997']) {
      expect(inv.byId.has(`symbolcard:${id}`), id).toBe(false);
      const sym = real.symbols!.symbols.find((s) => s.id === id)!;
      expect(sym.placements, id).toEqual([]);
      expect(sym.connectionNote, id).toMatch(/Sin conexión/);
    }
    expect(inv.units.some((u) => u.fileOf?.path.endsWith('naval-1785.svg') || u.fileOf?.path.endsWith('buenos-aires-1997.svg'))).toBe(false);
  });
  it('el registro real de aprobaciones sigue vacío: nada de esto está aprobado y la compuerta sigue bloqueada', () => {
    const { ledger } = parseLedger(readFileSync(paths.ledger, 'utf8'));
    expect(ledger.aprobaciones).toEqual([]);
    const ev = evaluate(buildInventory(syntheticReview(paths.data)), ledger);
    expect(ev.ok).toBe(false);
    expect(ev.approved.size).toBe(0);
    expect(ev.blockers.join(' ')).toMatch(/registro de aprobaciones está vacío/);
  });
});

describe('epílogo: solo viaja con una aprobación humana vigente sobre su texto exacto', () => {
  it('sin aprobación no hay archivo, ni declaración en el manifiesto, ni una sola frase del texto en ningún archivo', () => {
    const { ev, out } = build(BASE_IDS);
    expect(ev.ok).toBe(true);
    const files = out!.files;
    expect(files.has('epilogo/epilogo.json')).toBe(false);
    expect(json(files, 'manifest.json').files.epilogue).toBeUndefined();
    const text = allText(files);
    for (const p of [...EPILOGUE_TEXT, real.epilogue!.title]) expect(text).not.toContain(p);
    expect(scanLeaks(files, inv, ev, review)).toEqual([]);
  });
  it('con aprobación viaja exactamente el texto aprobado, con su registro, y el manifiesto lo declara', () => {
    const { ev, out } = build([...BASE_IDS, 'epilogue:main']);
    const files = out!.files;
    const pub = json(files, 'epilogo/epilogo.json');
    expect(pub).toMatchObject({ status: 'compilacion_publica', publicationApproved: true, id: 'epilogo:malvinas-2026', year: 2026, title: 'El recorrido continúa' });
    expect(pub.paragraphs).toEqual(EPILOGUE_TEXT);
    expect(pub.approval).toEqual({ sha256: inv.byId.get('epilogue:main')!.sha256, fecha: '2026-10-20' });
    expect(pub.note).toBeUndefined();
    expect(pub.publicable).toBeUndefined();
    expect(json(files, 'manifest.json').files.epilogue).toBe('epilogo/epilogo.json');
    expect(scanLeaks(files, inv, ev, review)).toEqual([]);
  });
  it.each([
    ['alcance incompleto', { alcance: { editorial: true, historico: true, derechos: true } }, /alcance incompleto: falta publicacion/],
    ['sin reconocer la lectura del autor', { reconoce: [] }, /falta reconocer expresamente: epilogo:texto-leido-por-el-autor/],
    ['sin quién aprueba', { aprobadoPor: '' }, /falta quién aprueba/],
    ['hash de otra versión', { sha256: '0'.repeat(64) }, /no es la actual/],
  ])('una aprobación con %s se rechaza y el texto no viaja', (_n, patch, why) => {
    const ledger: Ledger = { ...ledgerOf(BASE_IDS), aprobaciones: [...ledgerOf(BASE_IDS).aprobaciones, approve(inv, 'epilogue:main', patch)] };
    const ev = evaluate(inv, ledger);
    expect(ev.ok).toBe(false);
    expect(ev.rejected.find((r) => r.id === 'epilogue:main')!.reason).toMatch(why);
  });
  it('si el texto cambia después de aprobarlo, la aprobación deja de valer (hay que revisar de nuevo)', () => {
    const old = ledgerOf([...BASE_IDS, 'epilogue:main']);
    const edited = mutated('epilogo/epilogo.json', (o) => { o.paragraphs[3] = 'Es un proyecto abierto, ampliado con una frase que el autor no aprobó.'; });
    const ev = evaluate(buildInventory(edited), old);
    expect(ev.ok).toBe(false);
    expect(ev.rejected.find((r) => r.id === 'epilogue:main')!.reason).toMatch(/el contenido cambió/);
  });
  it('un texto con problemas (identificador ajeno, geometría, párrafo vacío, fecha distinta) no es aprobable', () => {
    for (const [mut, why] of [
      [(o: any) => { o.id = 'epilogo:otro'; }, /identificador/], [(o: any) => { o.year = 2025; }, /2026/],
      [(o: any) => { o.paragraphs[0] = '  '; }, /párrafos/], [(o: any) => { o.geometry = { coordinates: [0, 0] }; }, /geometría/],
    ] as const) {
      const r = mutated('epilogo/epilogo.json', mut);
      const i = buildInventory(r);
      expect(i.byId.get('epilogue:main')!.problems.join(' ')).toMatch(why);
      const ev = evaluate(i, ledgerOf([...BASE_IDS, 'epilogue:main'], i));
      expect(ev.ok).toBe(false);
    }
  });
  it('el escaneo detecta el texto no aprobado aunque otro archivo lo arrastre, y un texto publicado que no es el aprobado', () => {
    const { ev, out } = build(BASE_IDS);
    const leaky = new Map(out!.files);
    const story = json(leaky, 'narrative/story.json');
    story.scenes[0].lead = `${story.scenes[0].lead} ${EPILOGUE_TEXT[1]}`;
    leaky.set('narrative/story.json', Buffer.from(JSON.stringify(story)));
    expect(scanLeaks(leaky, inv, ev, review).join('\n')).toMatch(/aparece texto del epílogo no aprobado/);
    const noApproval = new Map(out!.files).set('epilogo/epilogo.json', Buffer.from(JSON.stringify({ ...real.epilogue, status: 'compilacion_publica' })));
    expect(scanLeaks(noApproval, inv, ev, review).join('\n')).toMatch(/viaja sin una aprobación vigente/);
    const approved = build([...BASE_IDS, 'epilogue:main']);
    const forged = new Map(approved.out!.files);
    forged.set('epilogo/epilogo.json', Buffer.from(JSON.stringify({ ...json(forged, 'epilogo/epilogo.json'), paragraphs: [...EPILOGUE_TEXT.slice(0, 3), 'Otro cierre.'] })));
    expect(scanLeaks(forged, inv, approved.ev, review).join('\n')).toMatch(/no es el aprobado/);
  });
});

describe('fichas de símbolos: solo las aprobadas, con su imagen, créditos y licencias', () => {
  it('sin aprobar ninguna: ni catálogo, ni imágenes, ni nombres, ni declaración en el manifiesto', () => {
    const { ev, out } = build(BASE_IDS);
    const files = out!.files;
    expect([...files.keys()].filter((k) => k.startsWith('simbolos/'))).toEqual([]);
    expect(json(files, 'manifest.json').files.symbols).toBeUndefined();
    const text = allText(files);
    for (const s of real.symbols!.symbols) { expect(text).not.toContain(s.name); expect(text).not.toContain(`"${s.id}"`); }
    expect(scanLeaks(files, inv, ev, review)).toEqual([]);
  });
  it('aprobar Andes distribuye solo su ficha, su imagen y las fuentes que cita; nada de Macha, naval ni Buenos Aires', () => {
    const { ev, out } = build([...BASE_IDS, 'symbolcard:andes-1817']);
    const files = out!.files;
    expect([...files.keys()].filter((k) => k.startsWith('simbolos/')).sort()).toEqual(['simbolos/assets/andes-replica.webp', 'simbolos/catalogo.json']);
    const cat = json(files, 'simbolos/catalogo.json') as SymbolCatalog;
    expect(cat.publication).toBe('approved-subset');
    expect(cat.symbols.map((s) => s.id)).toEqual(['andes-1817']);
    expect(cat.assets.map((a) => a.id)).toEqual(['andes-replica']);
    expect(cat.symbols[0]).toMatchObject({ publication: 'approved', approval: { sha256: inv.byId.get('symbolcard:andes-1817')!.sha256, fecha: '2026-10-20' } });
    expect(cat.symbols[0]!.proposal).toBeUndefined();
    expect(cat.symbols[0]!.connectionNote).toBeUndefined();
    expect(cat.assets[0]).toMatchObject({ license: 'CC-BY-2.5', licenseUrl: 'https://creativecommons.org/licenses/by/2.5/', author: expect.stringContaining('ALE!') });
    expect(validateSymbolCatalog(cat, 'public')).toEqual([]);
    expect(Buffer.compare(files.get('simbolos/assets/andes-replica.webp')!, review.bytes.get('simbolos/assets/andes-replica.webp')!)).toBe(0);
    const text = allText(files);
    expect(text).not.toContain('"not-approved"');
    for (const other of real.symbols!.symbols.filter((x) => x.id !== 'andes-1817')) { expect(text, other.name).not.toContain(other.name); expect(text, other.id).not.toContain(`"${other.id}"`); }
    for (const file of ['macha-sucre.webp', 'naval-1785.svg', 'buenos-aires-1997.svg']) expect(text, file).not.toContain(file);
    expect(json(files, 'manifest.json').files.symbols).toBe('simbolos/catalogo.json');
    expect(scanLeaks(files, inv, ev, review)).toEqual([]);
  });
  it('las cuatro fichas conectadas viajan con la imagen solo de las que la tienen; la CC BY-SA de Macha conserva autoría, licencia y la condición de cambios', () => {
    const { ev, out } = build([...BASE_IDS, ...CARDS, 'epilogue:main']);
    const files = out!.files;
    expect([...files.keys()].filter((k) => k.startsWith('simbolos/assets/')).sort()).toEqual(['simbolos/assets/andes-replica.webp', 'simbolos/assets/macha-sucre.webp']);
    const cat = json(files, 'simbolos/catalogo.json') as SymbolCatalog;
    expect(cat.symbols.map((s) => s.id).sort()).toEqual(['andes-1817', 'macha-sucre', 'rosario-1812', 'sello-1813']);
    const macha = cat.assets.find((a) => a.id === 'macha-sucre')!;
    expect(macha).toMatchObject({ license: 'CC-BY-SA-3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/' });
    expect(macha.author).toMatch(/Nsimean/);
    expect(macha.changes).toMatch(/reduj|convirti|WebP/i);
    expect(cat.symbols.find((s) => s.id === 'macha-sucre')!.placements[0]).toMatchObject({ sceneId: 's07', intent: 'documentary-comparison', afterEvent: '6F:bandera-belgrano-rosario-1812' });
    expect(cat.assets.every((a) => a.rights.status === 'verified' && a.generation === 'sourced-not-ai' && !a.restriction)).toBe(true);
    expect(scanLeaks(files, inv, ev, review)).toEqual([]);
    expect(out!.record.extras).toEqual({ epilogo: true, fichasDeSimbolos: 4 });
  });
  it('una ficha aprobada sin sus escenas y acontecimientos aprobados no entra: no hay ficha sin su contexto', () => {
    const ledger = ledgerOf(['component:censos', 'scene:s08', 'symbolcard:andes-1817']);
    const ev = evaluate(inv, ledger);
    expect(ev.ok).toBe(false);
    expect(ev.dropped.find((d) => d.id === 'symbolcard:andes-1817')!.reason).toMatch(/event:6D:h19-andes/);
    const noScene = evaluate(inv, ledgerOf(['component:censos', 'scene:s07', 'event:6D:h19-andes', 'symbolcard:andes-1817']));
    expect(noScene.dropped.find((d) => d.id === 'symbolcard:andes-1817')!.reason).toMatch(/scene:s08/);
  });
  it.each([
    ['sin reconocer que es una réplica', 'symbolcard:andes-1817', { reconoce: ['simbolo:reservas-historicas', 'licencia:CC-BY-2.5'] }, /simbolo:replica-no-original/],
    ['sin reconocer la licencia ShareAlike', 'symbolcard:macha-sucre', { reconoce: ['simbolo:reservas-historicas', 'simbolo:comparacion-no-acredita-uso'] }, /licencia:CC-BY-SA-3\.0/],
    ['sin reconocer que Macha es solo una comparación', 'symbolcard:macha-sucre', { reconoce: ['simbolo:reservas-historicas', 'licencia:CC-BY-SA-3.0'] }, /simbolo:comparacion-no-acredita-uso/],
    ['sin alcance de derechos', 'symbolcard:andes-1817', { alcance: { editorial: true, historico: true, publicacion: true } }, /falta derechos/],
  ])('la aprobación de una ficha %s se rechaza', (_n, id, patch, why) => {
    const ledger: Ledger = { ...ledgerOf(BASE_IDS), aprobaciones: [...ledgerOf(BASE_IDS).aprobaciones, approve(inv, id, patch)] };
    const ev = evaluate(inv, ledger);
    expect(ev.rejected.find((r) => r.id === id)!.reason).toMatch(why);
  });
  it.each([
    ['el archivo de la imagen cambió', () => { const r: Review = { ...review, bytes: new Map(review.bytes) }; r.bytes.set('simbolos/assets/andes-replica.webp', Buffer.from('otro archivo')); return r; }, 'symbolcard:andes-1817', /no coincide con el hash/],
    ['los derechos del archivo no están verificados', () => mutated('simbolos/catalogo.json', (o) => { o.assets.find((a: any) => a.id === 'andes-replica').rights.status = 'pending'; }), 'symbolcard:andes-1817', /expediente de derechos/],
    ['la licencia no coincide con su enlace', () => mutated('simbolos/catalogo.json', (o) => { o.assets.find((a: any) => a.id === 'macha-sucre').licenseUrl = 'https://example.org/terminos'; }), 'symbolcard:macha-sucre', /expediente de derechos/],
    ['la imagen se declara generada por IA', () => mutated('simbolos/catalogo.json', (o) => { o.assets.find((a: any) => a.id === 'andes-replica').generation = 'ai-generated'; }), 'symbolcard:andes-1817', /expediente de derechos/],
    ['falta la autoría', () => mutated('simbolos/catalogo.json', (o) => { o.assets.find((a: any) => a.id === 'andes-replica').author = ''; }), 'symbolcard:andes-1817', /expediente de derechos/],
    ['hay una restricción vigente sobre el archivo', () => mutated('simbolos/catalogo.json', (o) => { o.assets.find((a: any) => a.id === 'andes-replica').restriction = { kind: 'superseded-on-commons', checkedOn: '2026-10-26', note: 'sustituido' }; }), 'symbolcard:andes-1817', /restricción vigente/],
    ['la fecha de la colocación sale de la ventana documentada', () => mutated('simbolos/catalogo.json', (o) => { o.symbols.find((s: any) => s.id === 'andes-1817').placements[0].date = '1817-02-12'; }), 'symbolcard:andes-1817', /fuera de la ventana/],
    ['se coloca en una escena a la que no pertenece su acontecimiento', () => mutated('simbolos/catalogo.json', (o) => { o.symbols.find((s: any) => s.id === 'andes-1817').placements[0].sceneId = 's11'; }), 'symbolcard:andes-1817', /no pertenece a la escena s11/],
    ['se asocia a un acontecimiento sin asociación documentada', () => mutated('simbolos/catalogo.json', (o) => { o.symbols.find((s: any) => s.id === 'andes-1817').placements[0].targetId = '6D:h20-maipu'; }), 'symbolcard:andes-1817', /ninguna asociación/],
    ['Macha se presenta como contexto en lugar de comparación', () => mutated('simbolos/catalogo.json', (o) => { const p = o.symbols.find((s: any) => s.id === 'macha-sucre').placements[0]; p.intent = 'documentary-context'; }), 'symbolcard:macha-sucre', /ninguna asociación/],
  ])('no es aprobable una ficha si %s', (_n, make, id, why) => {
    const r = (make as () => Review)();
    const i = buildInventory(r);
    expect(i.byId.get(id)!.problems.join(' | ')).toMatch(why as RegExp);
    const ev = evaluate(i, ledgerOf([...BASE_IDS, id], i));
    expect(ev.ok).toBe(false);
  });
  it('Buenos Aires 1997 no se puede conectar ni por error: el archivo figura como sustituido en Commons', () => {
    const r = mutated('simbolos/catalogo.json', (o) => {
      o.symbols.find((s: any) => s.id === 'buenos-aires-1997').placements = [{ sceneId: 's11', kind: 'document', targetId: 'buenos-aires-1997', date: '1997-09-26' }];
    });
    const i = buildInventory(r);
    const card = i.byId.get('symbolcard:buenos-aires-1997')!;
    expect(card.problems.join(' | ')).toMatch(/restricción vigente \(superseded-on-commons\)/);
    expect(evaluate(i, ledgerOf([...BASE_IDS, 'scene:s11', 'symbolcard:buenos-aires-1997'], i)).ok).toBe(false);
  });
  it('el escaneo detecta una imagen o una ficha sin aprobación aunque otro paso las haya copiado', () => {
    const { ev, out } = build([...BASE_IDS, 'symbolcard:andes-1817']);
    const f1 = new Map(out!.files).set('simbolos/assets/naval-1785.svg', review.bytes.get('simbolos/assets/naval-1785.svg')!);
    expect(scanLeaks(f1, inv, ev, review).join('\n')).toMatch(/archivo de símbolo sin aprobación: simbolos\/assets\/naval-1785\.svg/);
    const cat = json(out!.files, 'simbolos/catalogo.json');
    const macha = review.symbols.symbols.find((s: any) => s.id === 'macha-sucre');
    cat.symbols.push({ ...macha, publication: 'approved', approval: { sha256: 'a'.repeat(64), fecha: '2026-10-20' } });
    const f2 = new Map(out!.files).set('simbolos/catalogo.json', Buffer.from(JSON.stringify(cat)));
    expect(scanLeaks(f2, inv, ev, review).join('\n')).toMatch(/la ficha macha-sucre viaja sin aprobación/);
    const f3 = new Map(out!.files);
    const tampered = json(f3, 'simbolos/catalogo.json');
    tampered.assets[0].sha256 = 'b'.repeat(64);
    f3.set('simbolos/catalogo.json', Buffer.from(JSON.stringify(tampered)));
    expect(scanLeaks(f3, inv, ev, review).join('\n')).toMatch(/hash distinto del catálogo/);
  });
});

describe('visor: edición pública sintética', () => {
  const load = (files: Map<string, Buffer>, mut?: (f: Map<string, Buffer>) => void) => {
    const f = new Map([...files].map(([k, v]) => [k, Buffer.from(v)]));
    mut?.(f);
    return loadAtlasData(BASE, memoryFetch(f).fn as never);
  };
  const full = () => build([...BASE_IDS, ...CARDS, 'epilogue:main']).out!.files;
  const bare = () => build(BASE_IDS).out!.files;

  it('el paquete aprobado carga, valida y trae epílogo y fichas; sin aprobar, el recorrido no tiene epílogo ni fichas', async () => {
    const d = await load(full());
    expect(validatePublicBundle(d)).toEqual([]);
    expect(d.epilogue!.title).toBe('El recorrido continúa');
    expect(d.symbols!.symbols).toHaveLength(4);
    const scenes = buildScenes(d.editorial!, d.narrative!, d.narrativeGeo, d.narrativeEvents, d.narrativeCorrections, d.resources, d.places);
    expect(buildUnifiedTimeline(scenes, d).at(-1)!.kind).toBe('epilogue');
    const b = await load(bare());
    expect(b.epilogue).toBeUndefined();
    expect(b.symbols).toBeUndefined();
    expect(buildUnifiedTimeline(buildScenes(b.editorial!, b.narrative!, b.narrativeGeo, b.narrativeEvents, b.narrativeCorrections, b.resources, b.places), b).some((e) => e.kind === 'epilogue')).toBe(false);
  });
  it('el cargador rechaza una edición pública cuyo epílogo o fichas no traen su registro de aprobación', async () => {
    const codes = (mut: (f: Map<string, Buffer>) => void) => load(full(), mut).then(() => [] as string[], (e) => (e.issues ?? []).map((i: any) => i.code));
    const edit = (f: Map<string, Buffer>, rel: string, fn: (o: any) => void) => { const o = JSON.parse(f.get(rel)!.toString('utf8')); fn(o); f.set(rel, Buffer.from(JSON.stringify(o))); };
    expect(await codes((f) => edit(f, 'epilogo/epilogo.json', (o) => { delete o.approval; }))).toContain('epilogue');
    expect(await codes((f) => edit(f, 'epilogo/epilogo.json', (o) => { o.status = 'propuesta_en_revision_humana'; o.publicationApproved = false; }))).toContain('epilogue');
    expect(await codes((f) => edit(f, 'simbolos/catalogo.json', (o) => { delete o.symbols[0].approval; }))).toContain('symbols');
    expect(await codes((f) => edit(f, 'simbolos/catalogo.json', (o) => { o.publication = 'not-approved'; }))).toContain('symbols');
    expect(await codes((f) => edit(f, 'simbolos/catalogo.json', (o) => { o.symbols[0].proposal = { sceneIds: [], note: 'interna' }; }))).toContain('pub-symbol-review');
    expect(await codes((f) => edit(f, 'simbolos/catalogo.json', (o) => { o.symbols[0].placements[0].sceneId = 's11'; }))).toContain('pub-symbol-scene');
  });

  describe('interfaz', () => {
    beforeEach(() => {
      window.matchMedia = ((q: string) => ({ matches: q.includes('prefers-reduced-motion') ? true : q.includes('min-width: 900px'), media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as unknown as typeof window.matchMedia;
    });
    afterEach(async () => { await new Promise((r) => setTimeout(r, 15)); delete (window as { matchMedia?: unknown }).matchMedia; });
    const open = (hash: string, files?: Map<string, Buffer>) => {
      window.history.replaceState(null, '', hash);
      return render(<App dataBase={BASE} fetchImpl={(files ? memoryFetch(files).fn : diskFetch()) as never} />);
    };

    it('pública con aprobación: #epilogo muestra el texto aprobado y la escena s08 muestra la ficha de Andes con su imagen bajo simbolos/assets', async () => {
      const user = userEvent.setup();
      const files = full();
      const first = open('#epilogo', files);
      const ep = await screen.findByTestId('epilogue');
      expect(within(ep).getByRole('heading', { level: 1 })).toHaveTextContent('El recorrido continúa');
      EPILOGUE_TEXT.forEach((p, i) => expect(screen.getByTestId(`epilogue-p${i + 1}`)).toHaveTextContent(p));
      first.unmount();
      open('#h=s08', files);
      await screen.findByTestId('hud');
      await user.click(screen.getByTestId('open-symbols'));
      const card = await screen.findByTestId('symbol-card-andes-1817');
      expect(within(card).getByText(/Símbolos y documentos$/)).toBeVisible(); // sin «en revisión» en la edición pública
      expect(within(card).getByRole('img')).toHaveAttribute('src', `${BASE}simbolos/assets/andes-replica.webp`);
      expect(within(card).getByText('Fotografía de una réplica; no es la bandera original de 1817')).toBeVisible();
      expect(within(card).getByRole('link', { name: 'CC-BY-2.5' })).toHaveAttribute('href', 'https://creativecommons.org/licenses/by/2.5/');
    }, 30000);
    it('pública sin aprobación: #epilogo vuelve a la portada, la regla no tiene epílogo y la escena no ofrece fichas', async () => {
      const user = userEvent.setup();
      const files = bare();
      const first = open('#epilogo', files);
      expect(await screen.findByTestId('cover')).toBeInTheDocument();
      expect(screen.queryByTestId('epilogue')).toBeNull();
      expect(screen.getByTestId('rail').querySelector('[data-entry-kind="epilogue"]')).toBeNull();
      first.unmount();
      open('#h=s08', files);
      await screen.findByTestId('hud');
      await user.click(screen.getByTestId('open-symbols'));
      await screen.findByTestId('symbols-view');
      expect(screen.queryByTestId('scene-symbol-cards')).toBeNull();
      expect(screen.queryByTestId('symbol-card-andes-1817')).toBeNull();
    }, 30000);
    it('revisión, s07: Rosario y sello como referencias sin imagen y Macha como comparación explícita, después de Rosario; nada de Libertad Civil', async () => {
      const user = userEvent.setup();
      open('#h=s07');
      await screen.findByTestId('hud');
      await user.click(screen.getByTestId('open-symbols'));
      const cards = await screen.findByTestId('scene-symbol-cards');
      const ids = [...cards.querySelectorAll('[data-symbol-id]')].map((e) => e.getAttribute('data-symbol-id'));
      expect(ids).toEqual(['rosario-1812', 'sello-1813', 'macha-sucre']);
      expect(within(screen.getByTestId('symbol-card-rosario-1812')).queryByRole('img')).toBeNull();
      expect(within(screen.getByTestId('symbol-card-sello-1813')).queryByRole('img')).toBeNull();
      const macha = screen.getByTestId('symbol-card-macha-sucre');
      expect(within(macha).getByTestId('symbol-comparison')).toHaveTextContent(/objeto distinto y no acredita el uso de esta pieza en la fecha del relato/);
      expect(macha).toHaveTextContent(/No demuestra que sea la bandera izada en Rosario en 1812/);
      expect(within(macha).getByRole('link', { name: 'CC-BY-SA-3.0' })).toHaveAttribute('href', 'https://creativecommons.org/licenses/by-sa/3.0/');
      expect(within(macha).getByRole('img')).toHaveAttribute('src', `${BASE}simbolos/assets/macha-sucre.webp`);
      expect(cards).not.toHaveTextContent(/Libertad Civil/);
    });
    it('revisión, s08: Andes con la réplica identificada; en la revisión se rotula «en revisión»', async () => {
      const user = userEvent.setup();
      open('#h=s08');
      await screen.findByTestId('hud');
      await user.click(screen.getByTestId('open-symbols'));
      const card = await screen.findByTestId('symbol-card-andes-1817');
      expect(card).toHaveTextContent('Símbolos y documentos · en revisión');
      expect(card).toHaveTextContent(/fotografía de una réplica en la Catedral de Buenos Aires; no es el textil original/);
      expect(card).toHaveTextContent(/no es la bandera original de 1817/);
      await waitFor(() => expect(within(card).getByRole('img')).toHaveAttribute('alt', expect.stringMatching(/réplica.*Catedral/i)));
    });
  });
});

describe('pertinencia: ninguna ficha por cercanía cronológica', () => {
  const scenes = buildScenes(real.editorial!, real.narrative!, real.narrativeGeo, real.narrativeEvents, real.narrativeCorrections, real.resources, real.places);
  it('exactamente las cuatro colocaciones previstas, solo en s07 y s08; en las otras 52 escenas no se ofrece ninguna ficha', () => {
    const found = scenes.flatMap((s) => symbolsForScene(real.symbols, s.id).map((c) => `${s.id}:${c.symbol.id}`));
    expect(found.sort()).toEqual(['s07:macha-sucre', 's07:rosario-1812', 's07:sello-1813', 's08:andes-1817']);
    expect(scenes.filter((s) => !['s07', 's08'].includes(s.id)).every((s) => symbolsForScene(real.symbols, s.id).length === 0)).toBe(true);
  });
  it('cada colocación coincide con el día del acontecimiento o la ventana del documento, y el acontecimiento pertenece a la escena', () => {
    for (const sym of real.symbols!.symbols) for (const pl of sym.placements) {
      const scene = scenes.find((s) => s.id === pl.sceneId)!;
      if (pl.kind === 'event') {
        const ev = scene.events.find((e) => e.key === pl.targetId)!;
        expect(ev, `${sym.id}/${pl.targetId}`).toBeDefined();
        // la ficha conserva el día de su asociación; el acontecimiento conserva su propia fecha (Andes: «1817»)
        expect(ev.date.startsWith(pl.date.slice(0, 4)), sym.id).toBe(true);
      }
      expect(scene.dateLine.slice(0, 4) <= pl.date.slice(0, 4), sym.id).toBe(true);
    }
  });
  it('un símbolo con fecha del relato de otro año, o de otro acontecimiento, no se ofrece (Andes no se propaga a Cuyo, Mendoza 1992 ni años vecinos)', () => {
    const cat = real.symbols!;
    const andes = cat.symbols.find((s) => s.id === 'andes-1817')!;
    for (const bad of [{ ...andes.placements[0]!, date: '1992-01-05' }, { ...andes.placements[0]!, targetId: 'cuyo' }, { ...andes.placements[0]!, date: '1817-01-06' }]) {
      const alt: SymbolCatalog = { ...cat, symbols: cat.symbols.map((s) => (s.id === 'andes-1817' ? { ...s, placements: [bad] } : s)) };
      expect(symbolsForScene(alt, 's08')).toEqual([]);
      expect(validateSymbolCatalog(alt).join(' ')).toMatch(/Colocación inválida|ninguna asociación|ventana/);
    }
  });
  it('el pabellón de 1785 y la bandera de Buenos Aires de 1997 nunca se ofrecen, ni para el virreinato ni para el Estado de Buenos Aires', () => {
    const cat = real.symbols!;
    expect(cat.symbols.filter((s) => ['naval-1785', 'buenos-aires-1997'].includes(s.id)).every((s) => s.placements.length === 0)).toBe(true);
    for (const sid of ['s05', 's11', 's12']) expect(symbolsForScene(cat, sid).map((c) => c.symbol.id)).toEqual([]);
  });
  it('el catálogo de investigación sigue completo (ocho fichas) y sin aprobar, con sus reservas y con la restricción de Commons registrada', () => {
    const cat = real.symbols!;
    expect(cat.symbols).toHaveLength(8);
    expect(cat.publication).toBe('not-approved');
    expect(cat.symbols.every((s) => s.publication === 'not-approved' && !s.approval)).toBe(true);
    expect(validateSymbolCatalog(cat)).toEqual([]);
    expect(cat.assets.find((a) => a.id === 'buenos-aires-1997')!.restriction).toMatchObject({ kind: 'superseded-on-commons', replacement: 'Bandera de la Provincia de Buenos Aires.svg', checkedOn: '2026-10-26' });
  });
});
