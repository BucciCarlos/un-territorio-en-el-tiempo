import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { useState } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AntesMapReferences, AntesPanel, useAntes, numerarPueblos, type AntesRegion } from '../src/story/Antes';
import { proyectarAntes, proyectarAntesEditorial } from '../scripts/lib/antes.mjs';
import { buildInventory, compose, defaultPaths, evaluate, REQUIRED_SCOPES, scanLeaks, type Inventory } from '../scripts/lib/publication.mjs';
import { syntheticReview } from './publicationFixture';
import { loadRealData } from './helpers';
import { buildScenes } from '../src/story/scenes';
import { buildUnifiedTimeline, resolveTemporalHash } from '../src/temporal/navigation';

const root = resolve(__dirname, '..');
const read = (p: string) => JSON.parse(readFileSync(resolve(root, p), 'utf8'));
const base = read('content/antes.base.json');
const camera = read('public/data/narrative/camara.json');
const generated = read('public/data/antes/regiones.json');
const editorial = read('revision-local/antes/editorial.json');
const FILE = 'antes/regiones.json', COMP = 'component:antes-regiones';

function ledger(inv: Inventory, ids: string[]) {
  return { declaracionPublica: 'Ensayo sintético, sin autorización real.', aprobaciones: ids.map(id => {
    const u = inv.byId.get(id)!;
    return { unidad: id, sha256: u.sha256, aprobadoPor: 'Persona de prueba', fecha: '2026-10-31', alcance: Object.fromEntries((u.requiredScopes ?? REQUIRED_SCOPES[u.kind]!).map((s: string) => [s, true])), reconoce: [...u.acks] };
  }) };
}

function InteractiveAntes() {
  const [id, setId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const select = (value: string) => { setId(value); setOpen(true); };
  return <>
    <button type="button">Fuera del panel</button>
    <svg><AntesMapReferences regiones={editorial.regiones} conjuntos={editorial.conjuntos} selected={id} onSelect={select} at={([lon, lat]) => [lon, lat]} /></svg>
    <AntesPanel regiones={editorial.regiones} conjuntos={editorial.conjuntos} editorial selected={id} onSelect={select} open={open} onOpenChange={setOpen} />
  </>;
}

describe('E20: ANTES', () => {
  it('prepara veinte síntesis nominales y tres contextos; conserva las veinte fichas extensas exclusivamente editoriales', () => {
    expect(base.propuestas).toHaveLength(20);
    expect(base.propuestas.every((p: any) => p.revision === 'pendiente')).toBe(true);
    expect(proyectarAntes(base, camera)).toEqual(generated);
    expect(proyectarAntesEditorial(base, camera)).toEqual(editorial);
    expect(editorial.conjuntos).toHaveLength(8);
    expect(editorial.regiones.filter((r: AntesRegion) => r.tipo === 'pueblo')).toHaveLength(20);
    expect(generated.regiones.map((r: AntesRegion) => r.id)).toEqual(['quebrada', 'sierras', 'beagle', ...Array.from({ length: 20 }, (_, i) => `propuesta-${String(i + 1).padStart(2, '0')}`)]);
    expect(generated.conjuntos).toHaveLength(8);
    expect(generated.conjuntos.every((g: any) => g.fuentes.length > 0 && /no es una delimitación/.test(g.nota))).toBe(true);
    expect(generated).not.toHaveProperty('publicable');
    expect(editorial.publicable).toBe(false);
    for (const r of generated.regiones) {
      expect(r.coordenadas).toEqual([camera.points[r.ancla].lon, camera.points[r.ancla].lat]);
      expect(r.fuentes[0].url).toMatch(/^https:\/\//);
    }
    for (const p of base.propuestas.filter((p: any) => !p.publica)) expect(JSON.stringify(generated)).not.toContain(p.id);
    // Una mención a la licencia editorial de una fuente no es una ficha editorial interna.
    expect(JSON.stringify(generated)).not.toMatch(/"(?:bibliografia|actividades|editorial)"\s*:|"pendiente"/);
    const altered = structuredClone(base);
    altered.regiones[0].estado = 'pendiente';
    altered.regiones[1].geografia = 'sin_verificar';
    expect(proyectarAntes(altered, camera).regiones).toHaveLength(21);
    expect(proyectarAntes(altered, camera).regiones.some(r => ['quebrada', 'sierras'].includes(r.id))).toBe(false);
    altered.propuestas[2].publica.estado = 'pendiente';
    expect(proyectarAntes(altered, camera).regiones.some(r => r.id === 'propuesta-03')).toBe(false);
  });

  it('conserva los números originales aunque una proyección omita referencias y permite abrir las veinte candidatas', () => {
    const parcial = generated.regiones.filter((r: AntesRegion) => ['propuesta-03', 'propuesta-18', 'propuesta-19', 'propuesta-20'].includes(r.id));
    expect([...numerarPueblos(parcial).values()]).toEqual([3, 18, 19, 20]);
    function Publicas() {
      const [id, setId] = useState<string | null>(null), [open, setOpen] = useState(false);
      const select = (v: string) => { setId(v); setOpen(true); };
      return <><svg><AntesMapReferences regiones={generated.regiones} conjuntos={generated.conjuntos} selected={id} onSelect={select} at={([a,b]) => [a,b]} /></svg>
        <AntesPanel regiones={generated.regiones} conjuntos={generated.conjuntos} selected={id} onSelect={select} open={open} onOpenChange={setOpen} /></>;
    }
    render(<Publicas />);
    for (let n = 1; n <= 20; n++) {
      const id = `propuesta-${String(n).padStart(2, '0')}`;
      const marker = screen.getByTestId(`antes-mapa-${id}`);
      expect(marker).toHaveAttribute('data-numero', String(n));
      fireEvent.click(marker);
      expect(screen.getByTestId('antes-ficha')).toHaveTextContent(generated.regiones.find((r: AntesRegion) => r.id === id).texto);
      expect(screen.getByTestId('antes-ficha').compareDocumentPosition(screen.getByTestId('antes-lista')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(screen.getByTestId('antes-lista').querySelectorAll('li')).toHaveLength(20);
      fireEvent.click(screen.getByRole('button', { name: 'Cerrar Explorar regiones' }));
      expect(screen.queryByTestId('antes-panel')).not.toBeInTheDocument();
    }
  });

  it('permite elegir regiones y leer una ficha, fuentes y reservas', () => {
    render(<InteractiveAntes />);
    expect(screen.queryByTestId('antes-panel')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Explorar regiones' }));
    fireEvent.change(screen.getByRole('combobox', { name: 'Referencia' }), { target: { value: 'quebrada' } });
    expect(screen.getByTestId('antes-ficha')).toHaveTextContent('700–1535');
    expect(screen.getByRole('link', { name: /Nielsen/ })).toHaveAttribute('href', 'https://sedici.unlp.edu.ar/handle/10915/25024');
    fireEvent.change(screen.getByRole('combobox', { name: 'Referencia' }), { target: { value: 'beagle' } });
    expect(screen.getByTestId('antes-ficha')).toHaveTextContent('no permite atribuir automáticamente');
    expect(screen.getByText(/No se realizó una consulta comunitaria/)).toBeInTheDocument();
  });

  it('cierra con el mismo control, X, clic afuera y ESC, y reabre desde el mapa conservando la ficha', () => {
    render(<InteractiveAntes />);
    const toggle = screen.getByRole('button', { name: 'Explorar regiones' });
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(toggle);
    expect(screen.queryByTestId('antes-panel')).not.toBeInTheDocument();
    fireEvent.keyDown(screen.getByTestId('antes-mapa-propuesta-10'), { key: 'Enter' });
    expect(screen.getByTestId('antes-ficha')).toHaveTextContent('Comechingones');
    fireEvent.click(screen.getByRole('button', { name: 'Cerrar Explorar regiones' }));
    expect(screen.queryByTestId('antes-panel')).not.toBeInTheDocument();
    expect(toggle).toHaveFocus();
    fireEvent.click(toggle);
    fireEvent.pointerDown(screen.getByRole('combobox', { name: 'Referencia' }));
    expect(screen.getByTestId('antes-panel')).toBeInTheDocument();
    fireEvent.pointerDown(screen.getByTestId('antes-mapa-propuesta-20'));
    expect(screen.getByTestId('antes-panel')).toBeInTheDocument();
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Fuera del panel' }));
    expect(screen.queryByTestId('antes-panel')).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId('antes-mapa-propuesta-20'));
    expect(screen.getByTestId('antes-ficha')).toHaveTextContent('Yámana');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByTestId('antes-panel')).not.toBeInTheDocument();
    expect(toggle).toHaveFocus();
  });

  it('mantiene los resplandores como énfasis visual sin geometría territorial y acompaña el desplazamiento del mapa', () => {
    const onSelect = vi.fn();
    const props = { regiones: editorial.regiones, conjuntos: editorial.conjuntos, selected: null, onSelect };
    const view = render(<svg><AntesMapReferences {...props} at={() => [100, 200]} /></svg>);
    const glows = screen.getByTestId('antes-resplandores');
    expect(glows).toHaveAttribute('pointer-events', 'none');
    expect(glows).toHaveAttribute('data-representacion', 'enfasis-visual-sin-extension-territorial');
    const first = glows.querySelector('ellipse')!;
    const radius = first.getAttribute('rx');
    expect(glows.querySelectorAll('ellipse')).toHaveLength(8);
    expect(glows.querySelector('polygon, path')).toBeNull();
    expect(first).not.toHaveAttribute('stroke');
    view.rerender(<svg><AntesMapReferences {...props} at={() => [320, 250]} /></svg>);
    // El halo sigue al punto geográfico proyectado, no a una etiqueta: su centro se mueve con el mapa.
    expect(first).toHaveAttribute('cx', '320');
    expect(first).toHaveAttribute('rx', radius);
    expect(screen.getByTestId('antes-mapa-propuesta-02')).toHaveTextContent('Omaguacas');
    expect(screen.getByTestId('antes-mapa-propuesta-20')).toHaveTextContent('Yámana');
  });

  it('no solicita ni muestra datos si el manifiesto público no declara el componente', async () => {
    const fetcher = vi.fn(async () => ({ ok: true, status: 200, json: async () => generated }));
    function Probe({ file }: { file: string | null }) { return <span data-testid="count">{useAntes(true, '/data/', file, fetcher).regiones.length}</span>; }
    const view = render(<Probe file={null} />);
    expect(fetcher).not.toHaveBeenCalled();
    view.rerender(<Probe file={FILE} />);
    await waitFor(() => expect(screen.getByTestId('count')).toHaveTextContent(String(generated.regiones.length)));
    expect(fetcher).toHaveBeenCalledWith('/data/antes/regiones.json', expect.anything());
    view.rerender(<Probe file={null} />);
    await waitFor(() => expect(screen.getByTestId('count')).toHaveTextContent('0'));
  });

  it('mantiene un solo punto temporal s01 y su enlace directo', () => {
    const d = loadRealData();
    const scenes = buildScenes(d.editorial!, d.narrative!, d.narrativeGeo, d.narrativeEvents, d.narrativeCorrections, d.resources, d.places);
    const timeline = buildUnifiedTimeline(scenes, d);
    expect(timeline.filter(e => e.kind === 'scene' && e.sceneId === 's01')).toHaveLength(1);
    expect(resolveTemporalHash('#h=s01', timeline, scenes)).toMatchObject({ kind: 'scene', sceneId: 's01' });
  });

  it('exige aprobación por hash de ANTES y puntos, excluye pendientes y rechaza cambios inyectados', () => {
    const review = syntheticReview(defaultPaths(root).data);
    const inv = buildInventory(review), unit = inv.byId.get(COMP)!;
    expect(unit.problems).toEqual([]);
    expect(unit.deps).toEqual(expect.arrayContaining(['scene:s01', 'point:jujuy', 'point:cordoba', 'point:ushuaia']));
    const ids = [...new Set(['component:censos', ...unit.deps])];
    const no = ledger(inv, ids), noEv = evaluate(inv, no);
    expect(noEv.ok, noEv.blockers.join(' | ')).toBe(true);
    expect(compose(review, inv, noEv, no).files.has(FILE)).toBe(false);
    const missing = ledger(inv, [...ids.filter(id => id !== 'point:ushuaia'), COMP]);
    expect(evaluate(inv, missing).approved.has(COMP)).toBe(false);
    const yes = ledger(inv, [...ids, COMP]), ev = evaluate(inv, yes);
    expect(ev.ok, ev.blockers.join(' | ')).toBe(true);
    const out = compose(review, inv, ev, yes);
    expect(JSON.parse(out.files.get('manifest.json')!.toString()).files.antes).toBe(FILE);
    expect(JSON.parse(out.files.get(FILE)!.toString())).toEqual(generated);
    expect(out.files.has('antes/editorial.json')).toBe(false);
    const injected = new Map(out.files); injected.set('antes/editorial.json', readFileSync(resolve(root, 'revision-local/antes/editorial.json')));
    expect(scanLeaks(injected, inv, ev, review).join(' ')).toMatch(/nunca viaja/);
    expect(scanLeaks(out.files, inv, ev, review)).toEqual([]);
    const badManifest = new Map(out.files);
    const manifest = JSON.parse(badManifest.get('manifest.json')!.toString());
    delete manifest.files.antes;
    badManifest.set('manifest.json', Buffer.from(JSON.stringify(manifest)));
    expect(scanLeaks(badManifest, inv, ev, review).join(' ')).toMatch(/ANTES no está declarado/);
    const changed = structuredClone(generated); changed.regiones.push(base.propuestas[0]);
    review.bytes.set(FILE, Buffer.from(JSON.stringify(changed)));
    const modified = buildInventory(review);
    expect(modified.byId.get(COMP)!.problems.join(' ')).toMatch(/proyección/);
    expect(evaluate(modified, yes).approved.has(COMP)).toBe(false);
  });
});
