/** E19-F6B: la evidencia fechada comparte ConsultaTemporal; cámara/escena no crean vigencia. */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from '../src/App';
import { EvidenceCardView, type EvidenceCard } from '../src/story/IndigenousInfo';
import { evidenciaEnConsulta, indigenousPlaces, sitePoint, sitesForConsulta } from '../src/domain/indigenous';
import type { PlacesPackage } from '../src/domain/places';
import { consultaDirecta } from '../src/temporal/consulta';
import { consultaDeSeleccion } from '../src/temporal/consulta';
import { diskFetch, readJSON } from './helpers';

const pkg = readJSON<PlacesPackage>('localizaciones/catalogo.json');
const lugar = (id: string) => pkg.places.find(p => p.id === `lugar-ind-${id}`)!;
const ids = (fecha: string) => sitesForConsulta(pkg, consultaDirecta(fecha)).active.map(p => p.id);
const misiones = ['lugar-ind-san-ignacio-mini', 'lugar-ind-santa-ana'];

describe('E19-F6B · cobertura de evidencia indígena, no duración de pueblos', () => {
  it('Tilcara tiene evidencia hasta 1536, sin convertir ese corte en abandono ni anticipar las misiones', () => {
    expect(ids('1516')).toEqual(['lugar-ind-pucara-tilcara']);
    expect(ids('1536')).toEqual(['lugar-ind-pucara-tilcara']);
    expect(ids('1537')).toEqual([]);
    expect(lugar('pucara-tilcara').indigenous!.periods.at(-1)!.meaning).toMatch(/no implica el fin/);
  });
  it('los siglos de construcción documentados activan las referencias misionales 1601–1800, sin inventar fundación ni abandono', () => {
    expect(ids('1600')).toEqual([]);
    expect(ids('1601')).toEqual(misiones);
    expect(ids('1784')).toEqual(misiones);
    expect(ids('1800')).toEqual(misiones);
    expect(ids('1801')).toEqual([]);
    expect(lugar('san-ignacio-mini').indigenous!.periods[0]!.meaning).toMatch(/no equivale a una fecha de fundación o abandono/);
  });
  it('el mismo período devuelve la misma evidencia con escenas, rangos narrativos y énfasis diferentes', () => {
    const a = consultaDirecta('1651', { sceneId: 's01', rangoNarrativo: { desde: 1, hasta: 1515 } });
    const b = consultaDirecta('1651', { sceneId: 's14', eventoId: 'otro', rangoNarrativo: { desde: 1869, hasta: 1880 } });
    expect(sitesForConsulta(pkg, a)).toEqual(sitesForConsulta(pkg, b));
    expect(sitesForConsulta(pkg, a).active.map(p => p.id)).toEqual(misiones);
  });
  it('una consulta que cruza períodos conserva las evidencias de cada tramo con sus períodos originales', () => {
    const s = sitesForConsulta(pkg, consultaDirecta('1536..1601'));
    expect(s.active.map(p => p.id)).toEqual([...misiones, 'lugar-ind-pucara-tilcara']);
    expect(s.active.find(p => p.id.includes('tilcara'))!.indigenous!.periods).toEqual(lugar('pucara-tilcara').indigenous!.periods);
  });
  it('BP calibrado y radiocarbónico no se convierten a CE ni activan 1516/2026; Antes conserva un índice documental explícito', () => {
    const arroyo = lugar('arroyo-seco-2');
    expect(evidenciaEnConsulta(arroyo, consultaDirecta('1516'))).toBe(false);
    expect(evidenciaEnConsulta(arroyo, consultaDirecta('2026'))).toBe(false);
    const sinFecha = consultaDeSeleccion(null, null, []);
    expect(sitesForConsulta(pkg, sinFecha).noPoint).toEqual([]);
    expect(sitesForConsulta(pkg, sinFecha, true).noPoint.map(p => p.id)).toEqual(['lugar-ind-arroyo-seco-2']);
    expect(sitesForConsulta(pkg, consultaDirecta('2026'), true).noPoint).toEqual([]);
  });
  it('sin período verificado no hay activación temporal ni persistencia por extremo desconocido', () => {
    for (const id of ['tastil', 'cueva-manos', 'llullaillaco']) {
      expect(evidenciaEnConsulta(lugar(id), consultaDirecta('1516..2026')), id).toBe(false);
      expect(sitesForConsulta(pkg, consultaDirecta('1651')).explorable.some(p => p.id === lugar(id).id)).toBe(true);
    }
    const incompleto = structuredClone(lugar('pucara-tilcara'));
    incompleto.indigenous!.periods = [{ ...incompleto.indigenous!.periods[0]!, end: null }];
    expect(evidenciaEnConsulta(incompleto, consultaDirecta('2026'))).toBe(false);
  });
  it('Quilmes histórico sigue sin punto, y el corte INAI de 2024 no acredita origen ni continuidad a 2026', () => {
    expect(sitesForConsulta(pkg, consultaDirecta('1651')).noPoint.map(p => p.id)).toEqual(['lugar-ind-quilmes-ciudad-antigua']);
    expect(sitesForConsulta(pkg, consultaDirecta('1668')).noPoint).toEqual([]);
    const en2024 = sitesForConsulta(pkg, consultaDirecta('2024'));
    expect(en2024.contemporary.map(p => p.id)).toEqual(['lugar-ind-quilmes-comunidad']);
    expect(en2024.summary?.indigenous?.aggregate?.datasetDate).toBe('2024-02-23');
    expect(sitesForConsulta(pkg, consultaDirecta('2024-02-22')).summary).toBeNull();
    expect(sitesForConsulta(pkg, consultaDirecta('2024-02-23')).summary?.id).toBe('lugar-ind-inai-resumen');
    expect(sitesForConsulta(pkg, consultaDirecta('2024-02-24')).summary).toBeNull();
    for (const fecha of ['2023', '2025', '2026']) {
      const fuera = sitesForConsulta(pkg, consultaDirecta(fecha));
      expect(fuera.contemporary, fecha).toEqual([]);
      expect(fuera.summary, fecha).toBeNull();
    }
  });
  it('una referencia accidental en un registro sin punto o retenido nunca lo vuelve localizable', () => {
    for (const id of ['arroyo-seco-2', 'quilmes-ciudad-antigua', 'quilmes-comunidad', 'inai-resumen']) {
      const p = structuredClone(lugar(id));
      p.references = structuredClone(lugar('pucara-tilcara').references);
      expect(sitePoint(p), id).toBeNull();
    }
  });
  it('los511 años conservan la cobertura de evidencia catalogada y no proyectan BP, hipótesis ni observaciones2024 hacia2026', () => {
    let consultas = 0;
    for (let y = 1516; y <= 2026; y++) {
      const s = sitesForConsulta(pkg, consultaDirecta(String(y)));
      const esperadas = y <= 1536 ? ['lugar-ind-pucara-tilcara'] : y >= 1601 && y <= 1800 ? misiones : [];
      expect(s.active.map(p => p.id), String(y)).toEqual(esperadas);
      expect(s.noPoint.map(p => p.id), String(y)).toEqual(y >= 1535 && y <= 1667 ? ['lugar-ind-quilmes-ciudad-antigua'] : []);
      expect(s.summary?.id ?? null, String(y)).toBe(y === 2024 ? 'lugar-ind-inai-resumen' : null);
      expect(s.contemporary.map(p => p.id), String(y)).toEqual(y === 2024 ? ['lugar-ind-quilmes-comunidad'] : []);
      for (const p of s.noPoint) expect(sitePoint(p)).toBeNull();
      consultas++;
    }
    expect(consultas).toBe(511);
  });
  it('el adaptador no solicita un catálogo completo ni completa registros excluidos en una proyección pública', () => {
    const publicado = { ...pkg, places: [lugar('pucara-tilcara')] };
    expect(sitesForConsulta(publicado, consultaDirecta('1516')).active.map(p => p.id)).toEqual(['lugar-ind-pucara-tilcara']);
    expect(sitesForConsulta(publicado, consultaDirecta('1651')).active).toEqual([]);
    expect(indigenousPlaces(undefined)).toEqual([]);
  });
});

beforeEach(() => {
  window.history.replaceState(null, '', '#');
  window.matchMedia = ((q: string) => ({ matches: q.includes('prefers-reduced-motion') || q.includes('min-width: 900px'), media: q, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })) as unknown as typeof window.matchMedia;
});
afterEach(() => {
  // @ts-expect-error restablecer jsdom
  delete window.matchMedia;
});
const montar = (hash: string) => { window.history.replaceState(null, '', hash); return render(<App dataBase="/data" fetchImpl={diskFetch()} />); };
const navegar = (hash: string) => { window.history.pushState(null, '', hash); fireEvent(window, new HashChangeEvent('hashchange')); };
const lista = () => within(screen.getByTestId('sites-scene-list')).getAllByRole('button').map(b => b.getAttribute('data-testid'));

describe('E19-F6B · integración de la consulta con el mapa', () => {
  it('la ficha narrativa sin período estructurado se distingue de una entidad históricamente vigente', () => {
    render(<EvidenceCardView card={{ id: 'ejemplo', people: 'Pueblo citado', title: 'Testimonio', region: 'Región documental', period: 'Período citado por la fuente', description: 'Evidencia textual', source: { label: 'Fuente' }, precision: 'Sin ubicación', warning: 'No acredita continuidad' } satisfies EvidenceCard} />);
    expect(screen.getByTestId('evidence-narrative-context')).toHaveTextContent(/no acredita la vigencia de un pueblo/);
    expect(screen.getByTestId('evidence-card')).toHaveTextContent('Período citado por la fuente');
  });
  it('la consulta directa reemplaza el contexto Antes: misiones1651, no Tilcara ni exploración de otras épocas', async () => {
    const user = userEvent.setup();
    montar('#h=s01&fecha=1651');
    await user.click(await screen.findByTestId('sites-toggle'));
    await waitFor(() => expect(lista()).toEqual([...misiones, 'lugar-ind-quilmes-ciudad-antigua'].map(id => `site-item-${id}`)));
    expect(screen.queryByTestId('sites-explore-switch')).toBeNull();
    expect(screen.queryByTestId('sites-inai')).toBeNull();
    expect(screen.getByTestId('sites-panel')).toHaveTextContent('Evidencia en esta consulta');
  });
  it('la evidencia y el interruptor persisten al cambiar la selección conservando la fecha, y salen al terminar la cobertura', async () => {
    const user = userEvent.setup();
    const { container } = montar('#h=s05&fecha=1651');
    await user.click(await screen.findByTestId('sites-toggle'));
    await user.click(screen.getByTestId('sites-layer-switch'));
    const esperada = lista();
    navegar('#p=corte-1869&fecha=1651');
    await waitFor(() => expect(screen.getByTestId('census-hud')).toBeInTheDocument());
    await waitFor(() => expect(lista()).toEqual(esperada));
    expect(screen.getByTestId('sites-layer-switch')).toBeChecked();
    expect(container.querySelector('[data-site-id="lugar-ind-pucara-tilcara"]')).toBeNull();
    navegar('#h=s05&fecha=1801');
    await waitFor(() => expect(screen.queryByTestId('sites-dock')).toBeNull());
    expect(container.querySelectorAll('.sx-site, .sx-sitecluster')).toHaveLength(0);
  });
  it('2026 no hereda automáticamente el corte INAI2024 y no aparecen comunidades en el mapa', async () => {
    const user = userEvent.setup();
    const { container } = montar('#h=s05&fecha=2024');
    await user.click(await screen.findByTestId('sites-toggle'));
    expect(screen.getByTestId('sites-inai')).toHaveTextContent('2024-02-23');
    navegar('#h=s05&fecha=2026');
    await waitFor(() => expect(screen.queryByTestId('sites-dock')).toBeNull());
    expect(container.querySelectorAll('.sx-site, .sx-prov-badge')).toHaveLength(0);
  });
});
