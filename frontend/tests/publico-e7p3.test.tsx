/**
 * R2-C / E7-P3 · ruta pública del atlas completo: proyección pública del catálogo de estados y de las fechas, componente aprobable SOLO con la licencia resuelta,
 * visor público con paridad funcional y ausencia física de lo no autorizado. Se prueba con fixtures sintéticas: la licencia resuelta se simula EN MEMORIA y no hay
 * aprobaciones reales (el registro `content/aprobaciones.json` no se toca y el build público real sigue bloqueado).
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { prepararDocumentos, consultarEntrada, sinGeometriaDisponible, type VistaEstado } from '../src/temporal/estadoAtlas';
import { buildInventory, compose, defaultPaths, evaluate, loadReview, REQUIRED_SCOPES, scanLeaks } from '../scripts/lib/publication.mjs';
import { proyectarBytes, verificarProyeccion, retenciones, patronRestringido } from '../scripts/lib/estadosPublico.mjs';
import { memoryFetch } from './helpers';
import { syntheticReview } from './publicationFixture';

const ROOT = resolve(__dirname, '..');
const paths = defaultPaths(ROOT);
const RAW_E = readFileSync(resolve(ROOT, 'public/data/estados/estados.json'));
const RAW_T = readFileSync(resolve(ROOT, 'public/data/estados/tiempos.json'));
const BASE = '/data';

function mockMedia(wide = true) {
  window.matchMedia = ((q: string) => ({ matches: q.includes('prefers-reduced-motion') ? true : q.includes('min-width: 900px') ? wide : false, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as unknown as typeof window.matchMedia;
}
beforeEach(() => { window.history.replaceState(null, '', '#'); mockMedia(); });
afterEach(async () => { cleanup(); await new Promise((r) => setTimeout(r, 15)); delete (window as { matchMedia?: unknown }).matchMedia; });

const approve = (inv: any, ids: string[]) => ({
  declaracionPublica: 'Compilación de prueba (fixtures sintéticas).',
  aprobaciones: ids.map((id) => { const u = inv.byId.get(id); return { unidad: id, sha256: u.sha256, aprobadoPor: 'Persona de prueba', fecha: '2026-10-26', alcance: Object.fromEntries(REQUIRED_SCOPES[u.kind as keyof typeof REQUIRED_SCOPES]!.map((s: string) => [s, true])), reconoce: [...u.acks] }; }),
});
/** Simula, solo en memoria, que el autor resolvió la licencia del insumo censal. No modifica ningún archivo. */
const resolverLicencias = (review: any) => {
  for (const f of review.files.filter((x: string) => /^(estados\/estados\.json|geo\/jurisdicciones\/)/.test(x))) review.bytes.set(f, Buffer.from(review.bytes.get(f).toString('utf8').replace(/"status"\s*:\s*"pending"/g, '"status":"verified"')));
};
const ESCENAS = ['qc-antes-censo', 's14', 's01', 's12', 's18', 's20', 'malvinas-01', 'malvinas-07', 'malvinas-09'].map((s) => `scene:${s}`);
function compilar(extra: string[] = [], opts: { sinEstados?: boolean; sinJurisdicciones?: boolean } = {}) {
  const review = syntheticReview(paths.data);
  resolverLicencias(review);
  const inv = buildInventory(review);
  const ids = ['component:censos', ...(opts.sinJurisdicciones ? [] : ['component:jurisdicciones']), ...(opts.sinEstados ? [] : ['component:estados']), ...ESCENAS, ...extra];
  const ledger = approve(inv, ids);
  const ev = evaluate(inv, ledger);
  expect(ev.ok, ev.blockers.join(' | ')).toBe(true);
  const out = compose(review, inv, ev, ledger, { generatedOn: '2026-10-26' });
  return { review, inv, ev, ledger, out };
}
const open = async (hash: string, files: Map<string, Buffer>) => {
  const mem = memoryFetch(files);
  window.history.replaceState(null, '', hash);
  render(<App dataBase={BASE} fetchImpl={mem.fn as never} />);
  await screen.findByTestId(hash.startsWith('#p=') ? 'census-hud' : 'hud', {}, { timeout: 8000 });
  return mem;
};
const go = (hash: string) => act(() => { window.history.replaceState(null, '', hash); window.dispatchEvent(new PopStateEvent('popstate')); });

describe('proyección pública', () => {
  const p = proyectarBytes(RAW_E, RAW_T);
  const E = JSON.parse(p.estados.toString()); const T = JSON.parse(p.tiempos.toString());
  it('es determinista, se verifica a sí misma y es una función pura de los bytes de revisión', () => {
    const q = proyectarBytes(RAW_E, RAW_T);
    expect(q.estados.equals(p.estados) && q.tiempos.equals(p.tiempos)).toBe(true);
    expect(verificarProyeccion(p.estados, p.tiempos)).toEqual([]);
    expect(RAW_E.toString()).toMatch(/"publicable": ?false/); // el documento de revisión no se tocó
  });
  it('quita las marcas de revisión y el rastro de lo retenido, y conserva la licencia pendiente (no esconde un bloqueo de derechos)', () => {
    const txt = p.estados.toString() + p.tiempos.toString();
    expect(txt).not.toMatch(/"(derechos|restricciones|principios|revision|retenido|inputsSha256)"\s*:/);
    expect(txt).not.toMatch(/14\.?037|23\.?775|ley-947|decreto-905|905\/1990|ret:ley/i);
    expect(E.proyeccionPublica.version).toBe(1);
    expect(Object.values<any>(E.portadores).every((x) => x.license.status === 'pending')).toBe(true);
    expect(Object.keys(T.entradas).some((k) => k.startsWith('event:ret:'))).toBe(false);
    expect(p.retenciones.eventos).toEqual(['ret:ley-14037-1951', 'ret:ley-23775-1990', 'ret:ley-947-1878']);
  });
  it('no cambia estados, fechas, certezas, vigencias ni cantidad de entidades', () => {
    const raw = JSON.parse(RAW_E.toString());
    expect(E.estados).toHaveLength(raw.estados.length);
    expect(E.cambios).toHaveLength(raw.cambios.length);
    expect(E.conflictos).toHaveLength(raw.conflictos.length);
    for (const [i, s] of raw.estados.entries()) {
      expect(E.estados[i].vigencia.tramoCierto).toEqual(s.vigencia.tramoCierto);
      expect(E.estados[i].certeza).toEqual(s.certeza);
      expect(E.estados[i].condicion).toBe(s.condicion);
    }
    const rawT = JSON.parse(RAW_T.toString());
    for (const [k, t] of Object.entries<any>(T.entradas)) { expect(t.fechaDeEstado ?? null).toEqual(rawT.entradas[k].fechaDeEstado ?? null); expect(t.geometria).toBe(rawT.entradas[k].geometria); expect(t.modo).toBe(rawT.entradas[k].modo); }
  });
  it('PARIDAD: para las entradas que viajan, el motor da el mismo estado con el documento proyectado que con el de revisión (fecha, portador, grupos, entidades, vigencias, planos)', () => {
    const rev = prepararDocumentos(JSON.parse(RAW_E.toString()), JSON.parse(RAW_T.toString()));
    const pub = prepararDocumentos(E, T);
    expect(pub.proyectada).toBe(true); expect(rev.proyectada).toBe(false);
    const sig = (v: VistaEstado) => JSON.stringify({ s: v.situacion, f: v.fecha, n: v.naturaleza, p: v.portador?.id, g: v.resultado.marco.grupos.map((g) => g.grupo), e: v.entidades.map((e) => [e.entidad, e.vigencia, e.estados.map((x) => [x.condicion, x.plano, x.vigencia])]), c: v.control.map((c) => [c.entidad, c.control.agente, c.control.ambito]) });
    let n = 0;
    for (const id of Object.keys(T.entradas)) { n++; expect(sig(consultarEntrada(id, undefined, pub, 'publica')!), id).toBe(sig(consultarEntrada(id, undefined, rev, 'revision')!)); }
    expect(n).toBe(209);
  });
  it('FAIL-CLOSED: una clave que nombre una norma retenida, o bytes que recuperen una marca, se rechazan', () => {
    const raw = JSON.parse(RAW_E.toString()); raw.limitaciones['ley-14037-extra'] = 'x';
    expect(() => proyectarBytes(Buffer.from(JSON.stringify(raw)), RAW_T)).not.toThrow(); // la clave se renombra
    const malo = JSON.parse(RAW_E.toString()); malo.estados[0].nombre = 'Ley 14.037';
    expect(proyectarBytes(Buffer.from(JSON.stringify(malo)), RAW_T).estados.toString()).not.toMatch(/14\.037/);
    const manip = Buffer.from(p.estados.toString().replace('"entidades"', '"derechos": {"publicable": false}, "entidades"'));
    expect(verificarProyeccion(manip, p.tiempos).join(' ')).toMatch(/derechos/);
    expect(verificarProyeccion(RAW_E, RAW_T).join(' ')).toMatch(/no es una proyección pública/);
    const pat = patronRestringido(retenciones(JSON.parse(RAW_E.toString()), JSON.parse(RAW_T.toString())));
    expect(pat.test('Ley 23.775')).toBe(true);
  });
  it('una proyección ya proyectada no se vuelve a proyectar (idempotencia al recargar un paquete público)', () => {
    expect(() => proyectarBytes(p.estados, p.tiempos)).toThrow(/ya es una proyección/);
  });
});

describe('compuerta: denegación por defecto y hashes', () => {
  it('con los archivos reales el componente de estados sigue BLOQUEADO y el único problema es la licencia pendiente del insumo censal', () => {
    const inv = buildInventory(loadReview(paths.data));
    const u = inv.byId.get('component:estados')!;
    expect(u.problems.every((x: string) => /licencia pendiente|"pending"/.test(x))).toBe(true);
    expect(u.problems.length).toBeGreaterThan(0);
    const ev = evaluate(inv, approve(inv, ['component:estados']));
    expect(ev.approved.has('component:estados')).toBe(false);
    expect(ev.ok).toBe(false);
  });
  it('el registro real de aprobaciones sigue vacío (no se registra ninguna aprobación automática)', () => {
    const ledger = JSON.parse(readFileSync(resolve(ROOT, 'content/aprobaciones.json'), 'utf8'));
    expect(ledger.aprobaciones).toEqual([]);
    expect(ledger.declaracionPublica).toBe('');
  });
  it('con la licencia resuelta (simulada) el componente es aprobable por hash; cambiar un solo byte lo invalida; aprobar el padre no aprueba hijos', () => {
    const { review, inv, ev, out } = compilar();
    expect(ev.approved.has('component:estados')).toBe(true);
    expect(scanLeaks(out.files, inv, ev, review)).toEqual([]);
    const tampered = new Map(out.files);
    tampered.set('estados/estados.json', Buffer.from(out.files.get('estados/estados.json')!.toString().replace('"Argentina"', '"Argentinas"')));
    expect(scanLeaks(tampered, inv, ev, review).join(' ')).toMatch(/hash distinto del aprobado/);
    expect(ev.approved.has('scene:s11')).toBe(false); // aprobar escenas no aprueba las demás
  });
  it('la compilación rechaza copiar el documento de revisión en lugar de la proyección', () => {
    const { review, inv, ev, out } = compilar();
    const malo = new Map(out.files); malo.set('estados/estados.json', RAW_E);
    expect(scanLeaks(malo, inv, ev, review).join(' ')).toMatch(/no es una proyección pública|hash distinto/);
  });
  it('el catálogo y las fechas viajan juntos: uno solo se rechaza', () => {
    const { review, inv, ev, out } = compilar();
    const solo = new Map(out.files); solo.delete('estados/tiempos.json');
    expect(scanLeaks(solo, inv, ev, review).join(' ')).toMatch(/viajan juntos/);
  });
});

describe('paquete público: ausencia física de lo no autorizado', () => {
  it('sin el componente de estados aprobado no viaja ningún archivo de estados ni el manifiesto lo declara', () => {
    const { out } = compilar([], { sinEstados: true });
    expect([...out.files.keys()].some((f) => f.startsWith('estados/'))).toBe(false);
    expect(JSON.parse(out.files.get('manifest.json')!.toString()).files.estados).toBeUndefined();
  });
  it('con él, el manifiesto declara exactamente los dos documentos proyectados y nada de investigación (IGN 7T, ANIDA, research, piloto territorial) viaja', () => {
    const { out } = compilar();
    expect(JSON.parse(out.files.get('manifest.json')!.toString()).files.estados).toEqual({ catalogo: 'estados/estados.json', tiempos: 'estados/tiempos.json' });
    const nombres = [...out.files.keys()];
    expect(nombres.filter((f) => /ign|anida|7t|preview|research|territorial|colton|\.(csv|md)$/i.test(f) && f !== 'geo/README.md')).toEqual([]);
    for (const [f, b] of out.files) if (/\.(json|geojson)$/.test(f) && !f.startsWith('census/') && !f.startsWith('geo/censos/') && !f.startsWith('geo/jurisdicciones/') && !f.startsWith('geo/base/') && !f.startsWith('geo/referencia/')) {
      expect(b.toString(), f).not.toMatch(/anida|nc-nd|ign-referencia|ign-jurisdicciones|__territorial-preview|fechaTerritorial|research\/|ampliacion-concurso/i);
    }
  });
  it('los hechos con retención editorial no están en ningún archivo público (ni sus normas, ni sus títulos, ni sus claves)', () => {
    const { out } = compilar();
    for (const [f, b] of out.files) if (/\.json$/.test(f) && !f.startsWith('geo/')) expect(b.toString(), f).not.toMatch(/ret:ley-|ley-14037|ley-23775|ley-947|14\.037|23\.775/i);
  });
});

describe('visor público: paridad funcional con la revisión', () => {
  it('escena con marco: estado consultado en el HUD, reconstrucción como observación, leyenda y panel con los planos separados; sin controles de investigación', async () => {
    const { out } = compilar();
    const mem = await open('#h=qc-antes-censo', out.files);
    const capa = await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    expect(capa.dataset.corte).toBe('1869'); expect(capa.dataset.uso).toBe('observacion_exacta');
    expect(screen.getByTestId('hud-estado').textContent).toMatch(/reconstrucción del censo de 1869/);
    expect(screen.getByTestId('legend-estado').textContent).toMatch(/levantado en la fecha consultada/);
    expect(screen.queryByTestId('docref')).toBeNull();
    expect(screen.queryByTestId('territorial-layer')).toBeNull();
    await userEvent.setup().click(screen.getByTestId('open-context'));
    await userEvent.setup().click(screen.getByRole('tab', { name: 'Mapa y límites' }));
    const panel = await screen.findByTestId('estado-territorial');
    expect(panel.querySelector('[data-testid=estado-sin-organizar]')!.textContent).toMatch(/Espacio declarado nacional, sin organización \(7\)/);
    expect(panel.textContent).not.toMatch(/14\.037|23\.775|retenci|R2-|publicable/i);
    expect(mem.calls.filter((c) => c === 'estados/estados.json')).toHaveLength(1);
    expect(mem.calls.filter((c) => c === 'estados/tiempos.json')).toHaveLength(1);
    expect(mem.calls.every((c) => !/research|ign|anida|preview/i.test(c))).toBe(true);
  });
  /* E19 (cambio intencional, contrato parcial-v1 compartido por revisión y público): s14 ya no queda en blanco; los territorios de la Ley 1532 en
     transición siguen sin dibujarse y las jurisdicciones independientes conservan la referencia condicionada de 1895. */
  it('escena con fecha incierta (s14): informa la fecha incierta, dibuja solo lo aplicable (sin los territorios en transición) y conserva su advertencia', async () => {
    const { out } = compilar();
    await open('#h=s14', out.files);
    await waitFor(() => expect(screen.getByTestId('legend-estado')).toBeInTheDocument());
    const l = await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    expect(l.dataset.contrato).toBe('parcial-v1');
    // E19 tanda 2 (aplicabilidad declarada por H5): las formas de 1869 valen hasta 1884-10-15 y las de 1895 desde 1884-10-16; en la consulta incierta
    // 1–16-X-1884 solo cubren todo el intervalo las de 1869 de Buenos Aires, Salta y Malvinas. Invariante: ningún territorio en transición dibujado.
    expect(l.dataset.corte).toBe('1869');
    const grupos = [...l.querySelectorAll('[data-group]')].map((e) => (e as HTMLElement).dataset.group!);
    for (const t of ['formosa', 'misiones', 'la-pampa', 'chubut', 'tierra-del-fuego', 'neuquen', 'rio-negro', 'santa-cruz', 'patagonia']) expect(grupos.some((g) => g.endsWith(`-${t}`))).toBe(false);
    expect(screen.getByTestId('legend-estado').textContent).toMatch(/fecha incierta/);
  });
  it('entradas sin estado (s01) no consultan ni heredan; el orden no cronológico (1869 → malvinas-07 → 1960 → s01) siempre dibuja solo su portador', async () => {
    const { out } = compilar();
    await open('#h=s01', out.files);
    await new Promise((r) => setTimeout(r, 200));
    expect(screen.queryByTestId('hud-estado')).toBeNull();
    go('#p=corte-1869'); await waitFor(() => expect(screen.getByTestId('attribution-layer').dataset.corte).toBe('1869'));
    go('#h=malvinas-07'); await waitFor(() => expect(screen.queryByTestId('attribution-layer')).toBeNull()); // E19 tanda 2: escena sin geometría
    go('#p=corte-1960'); await waitFor(() => expect(screen.getByTestId('attribution-layer').dataset.corte).toBe('1960'));
    go('#h=s01'); await waitFor(() => expect(screen.queryByTestId('attribution-layer')).toBeNull());
  });
  it('los diez cortes censales: los cinco con portador propio lo dibujan, 1970 y 1980 usan la referencia condicionada de 1960 y 1914/2001/2010 informan sin dibujar', { timeout: 90000 }, async () => {
    const { out } = compilar();
    await open('#p=corte-1869', out.files);
    const esperado: Record<number, [string | null, string | null]> = { 1895: ['1895', 'observacion_exacta'], 1947: ['1947', 'observacion_exacta'], 1960: ['1960', 'referencia_condicionada'] /* operativo sin fecha verificada */, 1970: ['1960', 'referencia_condicionada'], 1980: ['1960', 'referencia_condicionada'], 1991: ['1991', 'observacion_exacta'], 1914: ['1895', 'referencia_condicionada'] /* E19: parcial, Los Andes sin geometría */, 2001: [null, null], 2010: [null, null] };
    for (const [y, [corte, uso]] of Object.entries(esperado)) {
      go(`#p=corte-${y}`);
      if (corte) await waitFor(() => { const c = screen.getByTestId('attribution-layer'); expect(c.dataset.corte).toBe(corte); expect(c.dataset.uso).toBe(uso); }, { timeout: 8000 });
      else { await waitFor(() => expect(screen.getByTestId('legend-estado')).toBeInTheDocument(), { timeout: 8000 }); expect(screen.queryByTestId('attribution-layer')).toBeNull(); }
    }
  });
  it('si el componente de atribución NO está aprobado, el estado se informa sin dibujar y sin afirmar que se dibuja', async () => {
    const { out } = compilar([], { sinJurisdicciones: true });
    const mem = await open('#h=qc-antes-censo', out.files);
    await waitFor(() => expect(screen.getByTestId('legend-estado')).toBeInTheDocument());
    await new Promise((r) => setTimeout(r, 200));
    expect(screen.queryByTestId('attribution-layer')).toBeNull();
    expect(screen.getByTestId('hud-estado').textContent).toMatch(/sin mapa político/);
    expect(screen.getByTestId('legend-estado').textContent).toMatch(/no forma parte de esta edición/);
    expect(mem.calls.some((c) => c.startsWith('geo/jurisdicciones/'))).toBe(false);
  });
  it('sin el componente de estados aprobado el visor no pide ni resuelve estados (comportamiento previo: solo atribuciones de los cortes)', async () => {
    const { out } = compilar([], { sinEstados: true });
    const mem = await open('#p=corte-1947', out.files);
    await screen.findByTestId('attribution-layer', {}, { timeout: 8000 });
    expect(mem.calls.some((c) => c.startsWith('estados/'))).toBe(false);
    expect(screen.queryByTestId('hud-estado')).toBeNull();
  });
  it('Malvinas 1982 mantiene la supresión insular y el contexto continental también en público', async () => {
    const { out } = compilar();
    await open('#h=malvinas-07', out.files);
    await waitFor(() => expect(screen.getByTestId('legend-estado')).toBeInTheDocument());
    const continental=await screen.findByTestId('attribution-layer');
    expect(continental.querySelector('[data-group="1960-cordoba"]')).not.toBeNull();
    expect(continental.querySelector('[data-group="1960-antartida-islas"]')).toBeNull();
    await userEvent.setup().click(screen.getByTestId('open-context'));
    await userEvent.setup().click(screen.getByRole('tab', { name: 'Mapa y límites' }));
    const panel = await screen.findByTestId('estado-territorial');
    expect(panel.querySelector('[data-testid=estado-control]')!.textContent).toMatch(/Argentina: administración de hecho/);
  });
  it('un documento sin proyectar en una compilación pública conserva la respuesta vacía de E2 (defensa en profundidad)', () => {
    const docs = prepararDocumentos(JSON.parse(RAW_E.toString()), JSON.parse(RAW_T.toString()));
    const v = consultarEntrada('census:corte-1869', undefined, docs, 'publica')!;
    expect(v.entidades).toEqual([]); expect(v.portador).toBeNull();
    expect(sinGeometriaDisponible(null)).toBeNull();
  });
});

describe('equilibrio revisión/público: nada se fuerza', () => {
  it('con el registro real vacío, el build público real sigue bloqueado y no se escribe nada', () => {
    const inv = buildInventory(loadReview(paths.data));
    const ev = evaluate(inv, JSON.parse(readFileSync(resolve(ROOT, 'content/aprobaciones.json'), 'utf8')));
    expect(ev.ok).toBe(false);
    expect(() => compose(loadReview(paths.data), inv, ev, { aprobaciones: [], declaracionPublica: '' })).toThrow(/bloqueada/i);
  });
});
