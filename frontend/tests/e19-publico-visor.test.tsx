/**
 * E19-F5 · Visor público con la proyección territorial: el mismo motor (`capasEnConsulta`) sobre los datos distribuidos; sin el componente aprobado
 * el visor NO pide ningún archivo de revisión; caso 1776 (s05): ni Gaboto (Sancti Spíritu) ni Santa Fe la Vieja como asentamientos activos, con y
 * sin la capa. Paquetes compuestos en memoria con registros sintéticos (el registro real no se toca).
 */
import { resolve } from 'node:path';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { buildInventory, compose, defaultPaths, evaluate, REQUIRED_SCOPES } from '../scripts/lib/publication.mjs';
import { memoryFetch } from './helpers';
import { syntheticReview } from './publicationFixture';

const paths = defaultPaths(resolve(__dirname, '..'));
const COMP = 'component:territorios-historicos';
function mockMedia() {
  window.matchMedia = ((q: string) => ({ matches: q.includes('prefers-reduced-motion') ? true : q.includes('min-width: 900px'), media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as unknown as typeof window.matchMedia;
}
beforeEach(() => { window.history.replaceState(null, '', '#'); mockMedia(); });
afterEach(async () => { cleanup(); await new Promise((r) => setTimeout(r, 15)); delete (window as { matchMedia?: unknown }).matchMedia; });

const UNIDADES_1776 = [
  'component:censos', 'scene:s02', 'scene:s04', 'scene:s05',
  'event:6C:sancti-spiritu-1527', 'point:gaboto', 'event:6C:santa-fe-1573', 'event:6R:santa-fe-old-to-current', 'point:santa-fe', 'point:santa-fe-vieja',
  'event:6C:virreinato-1776', 'point:buenos-aires', 'point:mendoza',
];
/** Fixture SOLO de prueba (en memoria; misma que e19-publico-territorios): Santa Fe en su forma E18, citada solo por acontecimientos del
 *  inventario, para que la proyección pueda incluirla. Los datos reales de la tanda 2 (continuidad desde propuestas) no tienen versión aprobable. */
const formaE18 = (review: any) => {
  const d = JSON.parse(review.bytes.get('territorios/historicos.json').toString('utf8'));
  for (const u of d.asentamientos.find((a: any) => a.id === 'santa-fe').ubicaciones) delete u.fin;
  review.bytes.set('territorios/historicos.json', Buffer.from(JSON.stringify(d)));
};
function paquete(ids: string[], { e18 = true } = {}) {
  const review = syntheticReview(paths.data);
  if (e18) formaE18(review);
  const inv = buildInventory(review);
  const ledger = { declaracionPublica: 'Compilación de prueba (fixtures sintéticas).', aprobaciones: ids.map((id) => { const u = inv.byId.get(id)!; return { unidad: id, sha256: u.sha256, aprobadoPor: 'Persona de prueba', fecha: '2026-10-29', alcance: Object.fromEntries((u.requiredScopes ?? REQUIRED_SCOPES[u.kind as keyof typeof REQUIRED_SCOPES]!).map((s: string) => [s, true])), reconoce: [...u.acks] }; }) };
  const ev = evaluate(inv, ledger);
  expect(ev.ok, ev.blockers.join(' | ')).toBe(true);
  return compose(review, inv, ev, ledger, { generatedOn: '2026-10-29' }).files;
}
const open = async (hash: string, files: Map<string, Buffer>) => {
  const mem = memoryFetch(files);
  window.history.replaceState(null, '', hash);
  const r = render(<App dataBase="/data" fetchImpl={mem.fn as never} />);
  await screen.findByTestId('hud', {}, { timeout: 8000 });
  await new Promise((res) => setTimeout(res, 250));
  return { mem, container: r.container };
};
const go = (hash: string) => act(() => { window.history.replaceState(null, '', hash); window.dispatchEvent(new PopStateEvent('popstate')); });
const activos = (c: HTMLElement) => ({
  // marcas (las de la capa de rótulos no llevan testid; los rótulos se comprueban aparte)
  hist: [...c.querySelectorAll('[data-testid^="hcity-"]')].map((e) => `${e.getAttribute('data-asentamiento')}:${e.getAttribute('data-testid')?.split(':').pop()}:${e.getAttribute('data-state')}`),
  escena: [...c.querySelectorAll('[data-testid^="settlement-"]')].map((e) => e.getAttribute('data-testid')!.slice(11)),
  rotulos: [...c.querySelectorAll('.sx-hcity__label, .sx-city text')].map((e) => e.textContent ?? ''),
});

describe('sin el componente territorial aprobado', () => {
  it('el visor público no pide ningún archivo de revisión (ni la capa territorial) y en 1776 no muestra Gaboto ni Santa Fe la Vieja, tampoco tras pasar por s02', async () => {
    const files = paquete(UNIDADES_1776);
    expect(files.has('territorios/historicos.json')).toBe(false);
    const { mem, container } = await open('#h=s05', files);
    let a = activos(container);
    expect(a.hist).toEqual([]);
    expect(a.escena.filter((p) => /gaboto|santa-fe-vieja/.test(p))).toEqual([]);
    expect(a.rotulos.filter((t) => /Sancti|Gaboto|Santa Fe la Vieja|Cayastá/.test(t))).toEqual([]);
    go('#h=s02'); await waitFor(() => expect(screen.getByTestId('hud').dataset.sceneId).toBe('s02'));
    go('#h=s05'); await waitFor(() => expect(screen.getByTestId('hud').dataset.sceneId).toBe('s05'));
    await new Promise((res) => setTimeout(res, 200));
    a = activos(container);
    expect(a.escena.filter((p) => /gaboto|santa-fe-vieja/.test(p))).toEqual([]);
    expect(a.rotulos.filter((t) => /Sancti|Gaboto|Santa Fe la Vieja|Cayastá/.test(t))).toEqual([]);
    expect(mem.calls.some((c) => c.startsWith('territorios/'))).toBe(false);
    expect(mem.calls.filter((c) => !files.has(c))).toEqual([]); // ninguna solicitud a un archivo que no viaja
  });
});

describe('con el componente territorial aprobado (y sus dependencias)', () => {
  it('1776 (s05): Santa Fe en su ubicación actual; Sancti Spíritu y Santa Fe la Vieja NO activos; se pide solo la proyección declarada', async () => {
    const files = paquete([...UNIDADES_1776, COMP]);
    const { mem, container } = await open('#h=s05', files);
    await waitFor(() => expect(container.querySelector('[data-asentamiento="santa-fe"]')).not.toBeNull(), { timeout: 8000 });
    const a = activos(container);
    expect(a.hist.filter((x) => x.startsWith('sancti-spiritu'))).toEqual([]);
    expect(a.hist.filter((x) => x.startsWith('santa-fe:'))).toEqual(['santa-fe:1:vigente']); // ubicación 0 = Santa Fe la Vieja: ausente
    expect(a.escena.filter((p) => /gaboto|santa-fe-vieja/.test(p))).toEqual([]);
    expect(a.rotulos.filter((t) => /Sancti|Gaboto|Santa Fe la Vieja|Cayastá/.test(t))).toEqual([]);
    expect(mem.calls.filter((c) => c === 'territorios/historicos.json')).toHaveLength(1);
    expect(mem.calls.filter((c) => !files.has(c))).toEqual([]);
  });
  it('con los datos reales (sin fixture) tampoco aparecen Gaboto ni Santa Fe la Vieja en 1776, y Santa Fe solo si su registro tiene versión aprobable', async () => {
    const files = paquete([...UNIDADES_1776, COMP], { e18: false });
    const { container } = await open('#h=s05', files);
    const a = activos(container);
    expect(a.hist.filter((x) => x.startsWith('sancti-spiritu') || x.startsWith('santa-fe:0'))).toEqual([]);
    expect(a.escena.filter((p) => /gaboto|santa-fe-vieja/.test(p))).toEqual([]);
    expect(a.rotulos.filter((t) => /Sancti|Gaboto|Santa Fe la Vieja|Cayastá/.test(t))).toEqual([]);
    const doc = files.get('territorios/historicos.json');
    const conSantaFe = !!doc && JSON.parse(doc.toString()).asentamientos.some((x: any) => x.id === 'santa-fe');
    expect(a.hist.some((x) => x.startsWith('santa-fe:1'))).toBe(conSantaFe);
  });
  it('s02 (1527): Sancti Spíritu sí aparece en su vigencia: la proyección no oculta lo aprobado', async () => {
    const files = paquete([...UNIDADES_1776, COMP]);
    const { container } = await open('#h=s02', files);
    await waitFor(() => expect(container.querySelector('[data-asentamiento="sancti-spiritu"]')).not.toBeNull(), { timeout: 8000 });
    expect(container.querySelector('[data-asentamiento="santa-fe"]')).toBeNull(); // futura en 1527
  });
});
