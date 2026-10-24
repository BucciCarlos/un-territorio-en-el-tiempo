/**
 * Fase 7D-S2 — atribución breve + créditos completos a un botón de distancia, sin ocupar el mapa.
 * jsdom no calcula disposición: se cubre el contenido (breve y completo), el acceso (botón → cajón) y las reglas de CSS.
 * Las medidas reales por viewport están en research/fase-7d-s2/INFORME-7D-S2.md.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { buildScenes } from '../src/story/scenes';
import { diskFetch, loadRealData } from './helpers';

const css = readFileSync(resolve(__dirname, '..', 'src/styles/story.css'), 'utf8');
const BASE = '/data';
const data = loadRealData();
const scenes = buildScenes(data.editorial!, data.narrative!, data.narrativeGeo, data.narrativeEvents, data.narrativeCorrections, data.resources);

function mockMedia({ wide = true } = {}) {
  window.matchMedia = ((q: string) => ({
    matches: q.includes('prefers-reduced-motion') ? true : q.includes('min-width: 900px') ? wide : false,
    media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}
beforeEach(() => { window.history.replaceState(null, '', '#'); mockMedia({ wide: false }); });
afterEach(async () => {
  await new Promise((r) => setTimeout(r, 15));
  // @ts-expect-error se restablece el entorno de jsdom
  delete window.matchMedia;
});
const renderApp = (hash: string) => {
  window.history.replaceState(null, '', hash);
  return render(<App dataBase={BASE} fetchImpl={diskFetch()} />);
};

describe('7D-S2 · atribución breve en la escena', () => {
  it('la línea breve conserva autoría, licencia y mención de cambios; en escenas con lugares suma GeoNames/Georef (CC BY 4.0) y OpenStreetMap (ODbL)', async () => {
    renderApp('#h=s06');
    const attr = await screen.findByTestId('map-attribution', {}, { timeout: 8000 });
    await waitFor(() => expect(attr.textContent).toMatch(/CC BY 2\.5 AR/), { timeout: 8000 });
    expect(attr.textContent).toMatch(/Gonzalo M\. Rodríguez \(CEUR-CONICET\) · CC BY 2\.5 AR · con cambios/);
    expect(screen.getByTestId('attr-places').textContent).toMatch(/Georef y GeoNames \(CC BY 4\.0\), OpenStreetMap \(ODbL\)/);
  });

  it('la línea breve es breve: no repite la descripción de los cambios ni Wikidata (eso vive en el cajón) y la base física se nombra aparte', async () => {
    renderApp('#h=s06');
    const attr = await screen.findByTestId('map-attribution', {}, { timeout: 8000 });
    await waitFor(() => expect(attr.textContent).toMatch(/CC BY/), { timeout: 8000 });
    expect(attr.textContent).not.toMatch(/Wikidata/);
    expect(attr.textContent).not.toMatch(/fundidas y derivadas/);
    expect(screen.getByTestId('attr-geobase').textContent).toMatch(/Natural Earth \(dominio público\)/);
    expect(screen.getByTestId('attr-geobase')).toHaveClass('sx-attr__ne');
    expect(attr.textContent!.length).toBeLessThan(330);
  });

  it('el control de créditos es un botón dentro de la atribución, con nombre accesible y etiqueta visible', async () => {
    renderApp('#h=s10');
    const btn = await screen.findByTestId('attr-more', {}, { timeout: 8000 });
    expect(btn.tagName).toBe('BUTTON');
    expect(screen.getByTestId('map-attribution')).toContainElement(btn);
    expect(btn).toHaveAttribute('aria-label', expect.stringMatching(/atribución completa, licencias y cambios/));
    expect(btn.textContent).toMatch(/©.*Créditos/);
  });
});

describe('7D-S2 · créditos completos y regreso a la escena', () => {
  it('el botón abre el cajón en «Mapa y límites» con TODOS los créditos: censo (CC BY 2.5 AR), Natural Earth y lugares (Georef, GeoNames, OSM, Wikidata)', async () => {
    const user = userEvent.setup();
    renderApp('#h=s06');
    const btn = await screen.findByTestId('attr-more', {}, { timeout: 8000 });
    const hash = window.location.hash;
    await user.click(btn);
    const drawer = await screen.findByTestId('drawer');
    await waitFor(() => expect(drawer).toHaveAttribute('data-open', 'true'));
    const attribution = await screen.findByTestId('notes-attribution');
    expect(attribution.textContent).toMatch(/CC BY 2\.5 AR/);
    expect(attribution.textContent).toMatch(/cambios respecto del original/);
    expect(screen.getByTestId('notes-geobase').textContent).toMatch(/Natural Earth/);
    const places = screen.getByTestId('notes-places-credits');
    for (const needle of [/Georef/, /GeoNames \(CC BY 4\.0\)/, /OpenStreetMap \(ODbL/, /Wikidata \(CC0\)/]) expect(places.textContent).toMatch(needle);
    // volver a la escena: el cajón se cierra y la escena (hash) no cambia
    await user.click(within(drawer).getByRole('button', { name: /Cerrar/ }));
    await waitFor(() => expect(drawer).toHaveAttribute('data-open', 'false'));
    expect(window.location.hash).toBe(hash);
  });

  it('en una escena sin ningún punto de lugar no se muestra el bloque de lugares (no se atribuye lo que no se usa)', async () => {
    const user = userEvent.setup();
    const plain = scenes.find((sc) => !sc.excluded && sc.frame.kind !== 'point' && !sc.events.some((e) => e.frame?.kind === 'point'));
    expect(plain).toBeTruthy();
    renderApp(`#h=${plain!.id}`);
    await user.click(await screen.findByTestId('attr-more', {}, { timeout: 8000 }));
    await screen.findByTestId('notes-attribution');
    expect(screen.queryByTestId('notes-places-credits')).toBeNull();
  });
});

describe('7D-S2 · reglas de CSS', () => {
  it('el botón de créditos mide 44×44, es redondo y no suma altura: en pantallas apiladas sube a la franja de la leyenda', () => {
    const more = css.match(/\.sx-attr__more \{[^}]*\}/)?.[0] ?? '';
    expect(more).toMatch(/width: 44px/);
    expect(more).toMatch(/height: 44px/);
    expect(css).toMatch(/\.sx\[data-wide="false"\] \.sx-attr__more \{ bottom: calc\(var\(--rail-h\) - 8px\); \}/);
  });

  it('la atribución sigue sin recortes ni scroll interno, y el texto de pantallas anchas deja lugar al botón', () => {
    const attr = css.match(/\.sx-attr \{[^}]*\}/)?.[0] ?? '';
    expect(attr).not.toMatch(/overflow:\s*hidden|text-overflow|nowrap/);
    expect(css).toMatch(/\.sx\[data-wide="true"\] \.sx-attr \{ padding-right: 56px; \}/);
  });

  it('en 320 px la leyenda cede el ancho del botón para no taparse con él', () => {
    const block = css.match(/@media \(max-width: 360px\) \{[^}]*\.sx-legend[^}]*\}[^}]*\}/)?.[0] ?? '';
    expect(block).toMatch(/padding-right: 52px/);
  });
});
