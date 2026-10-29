/**
 * E17 · la interfaz con la compilación PÚBLICA (paquete sintético de prueba, aprobaciones ficticias): sin textos de la maquinaria de revisión,
 * con contadores calculados sobre las escenas presentes y sin accesos a lo que no viaja (Malvinas). No aprueba nada ni toca el registro real.
 */
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { REQUIRED_SCOPES, buildInventory, compose, defaultPaths, evaluate, type Inventory, type Ledger, type Review } from '../scripts/lib/publication.mjs';
import { scanText } from '../scripts/check-public-texts.mjs';
import { memoryFetch } from './helpers';
import { syntheticReview as loadReview } from './publicationFixture';

const ROOT = resolve(__dirname, '..');
const paths = defaultPaths(ROOT);
const review: Review = loadReview(paths.data);
const inv: Inventory = buildInventory(review);
const BASE = 'http://test.local/data/';

const approve = (id: string) => {
  const u = inv.byId.get(id)!;
  return { unidad: id, sha256: u.sha256, alcance: Object.fromEntries(REQUIRED_SCOPES[u.kind]!.map((s) => [s, true])), aprobadoPor: 'Persona de prueba', fecha: '2026-10-20', reconoce: [...u.acks], version: 'prueba' };
};
const SAMPLE = [
  'component:censos', 'component:limites-actuales', 'scene:s02', 'scene:s11',
  'event:5D:acuerdo-san-nicolas-1852', 'event:5D:constitucion-1853', 'point:gaboto', 'resource:colton-1855',
  'cultural:6F:mundial-futbol-argentina-1978', 'cultural:6F:mundial-futbol-mexico-1986', 'cultural:6F:mundial-futbol-qatar-2022', 'symbol:bandera-nacional',
];
const ledger: Ledger = { declaracionPublica: 'Compilación de prueba con unidades aprobadas.', aprobaciones: SAMPLE.map(approve) };
const files = () => {
  const ev = evaluate(inv, ledger);
  if (!ev.ok) throw new Error('el paquete sintético debe evaluarse bien');
  return compose(review, inv, ev, ledger, { generatedOn: '2026-10-20' }).files;
};

function mockMedia(wide = true) {
  window.matchMedia = ((q: string) => ({ matches: q.includes('prefers-reduced-motion') ? true : q.includes('min-width: 900px') ? wide : false, media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as unknown as typeof window.matchMedia;
}
beforeEach(() => { window.history.replaceState(null, '', '#'); mockMedia(); });
afterEach(async () => {
  await new Promise((r) => setTimeout(r, 15));
  // @ts-expect-error se restablece el entorno de jsdom
  delete window.matchMedia;
});
const renderPublic = (hash: string) => {
  window.history.replaceState(null, '', hash || '#');
  return render(<App dataBase={BASE} fetchImpl={memoryFetch(files()).fn as never} />);
};

describe('E17 · compilación pública: sin la maquinaria de revisión', () => {
  it('portada: cuenta las escenas presentes, no muestra rótulos de revisión ni acceso a un hilo de Malvinas que no viaja', async () => {
    renderPublic('#');
    const cover = await screen.findByTestId('cover');
    expect(cover).toHaveTextContent(/2 capítulos cronológicos · 2 escenas/);
    expect(cover).not.toHaveTextContent(/Malvinas|revisión|provisional|aprobado/i);
    expect(screen.queryByTestId('cover-review')).toBeNull();
    expect(screen.queryByTestId('cover-malvinas')).toBeNull();
    expect(screen.queryByTestId('malvinas-access')).toBeNull();
    expect(screen.queryByTestId('build-status')).toBeNull();
    expect(scanText(document.body.textContent ?? '')).toEqual([]);
  });

  it('escena: numeración sobre lo presente («Escena 1 de 2»), sin insignias ni avisos de revisión, y ningún texto interno en la escena ni en sus paneles', async () => {
    const user = userEvent.setup();
    const { container } = renderPublic('#h=s02');
    await waitFor(() => expect(container.querySelector('[data-ref="land"]')).not.toBeNull(), { timeout: 8000 });
    expect(screen.getByTestId('hud-kicker')).toHaveTextContent(/Capítulo 1 de 2.*Escena 1 de 2/);
    for (const id of ['hud-badge', 'hud-review-state', 'hud-pending', 'build-status']) expect(screen.queryByTestId(id), id).toBeNull();
    expect(scanText(document.body.textContent ?? '')).toEqual([]);
    await user.click(screen.getByTestId('open-context'));
    const panel = await screen.findByTestId('drawer-panel');
    const tabs = screen.getAllByRole('tab').map((t) => t.textContent!);
    expect(tabs).toEqual(expect.arrayContaining(['Escena', 'Fuentes', 'Mapa y límites']));
    for (const tab of tabs) {
      await user.click(screen.getByRole('tab', { name: tab }));
      expect(scanText(panel.textContent ?? ''), tab).toEqual([]);
      const m = /.{0,60}(en revisión|no aprobad|no validado|prototipo|Qué falta para contar|\b[5-7][A-Z]\b).{0,60}/i.exec(panel.textContent ?? '');
      expect(m?.[0] ?? null, tab).toBeNull();
    }
  });
});
