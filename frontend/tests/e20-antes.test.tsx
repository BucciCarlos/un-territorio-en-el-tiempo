import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { useState } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AntesPanel, useAntes, type AntesRegion } from '../src/story/Antes';
import { proyectarAntes } from '../scripts/lib/antes.mjs';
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
const FILE = 'antes/regiones.json', COMP = 'component:antes-regiones';

function ledger(inv: Inventory, ids: string[]) {
  return { declaracionPublica: 'Ensayo sintético, sin autorización real.', aprobaciones: ids.map(id => {
    const u = inv.byId.get(id)!;
    return { unidad: id, sha256: u.sha256, aprobadoPor: 'Persona de prueba', fecha: '2026-10-31', alcance: Object.fromEntries((u.requiredScopes ?? REQUIRED_SCOPES[u.kind]!).map((s: string) => [s, true])), reconoce: [...u.acks] };
  }) };
}

describe('E20: ANTES', () => {
  it('proyecta solo tres fichas regionales sustentadas y conserva veinte propuestas privadas', () => {
    expect(base.propuestas).toHaveLength(20);
    expect(base.propuestas.every((p: any) => p.revision === 'pendiente')).toBe(true);
    expect(proyectarAntes(base, camera)).toEqual(generated);
    expect(generated.regiones.map((r: AntesRegion) => r.id)).toEqual(['quebrada', 'sierras', 'beagle']);
    for (const r of generated.regiones) {
      expect(r.coordenadas).toEqual([camera.points[r.ancla].lon, camera.points[r.ancla].lat]);
      expect(r.fuentes[0].url).toMatch(/^https:\/\//);
    }
    for (const p of base.propuestas) expect(JSON.stringify(generated)).not.toContain(p.id);
    const altered = structuredClone(base);
    altered.regiones[0].estado = 'pendiente';
    altered.regiones[1].geografia = 'sin_verificar';
    expect(proyectarAntes(altered, camera).regiones.map(r => r.id)).toEqual(['beagle']);
  });

  it('permite elegir regiones y leer una ficha, fuentes y reservas', () => {
    function Panel() { const [id, setId] = useState<string | null>(null); return <AntesPanel regiones={generated.regiones} selected={id} onSelect={setId} />; }
    render(<Panel />);
    fireEvent.click(screen.getByRole('button', { name: 'Quebrada de Humahuaca' }));
    expect(screen.getByTestId('antes-ficha')).toHaveTextContent('700–1535');
    expect(screen.getByRole('link', { name: /Nielsen/ })).toHaveAttribute('href', 'https://sedici.unlp.edu.ar/handle/10915/25024');
    fireEvent.click(screen.getByRole('button', { name: 'Canal Beagle' }));
    expect(screen.getByTestId('antes-ficha')).toHaveTextContent('no permite atribuir automáticamente');
    expect(screen.getByText(/No se realizó una consulta comunitaria/)).toBeInTheDocument();
  });

  it('no solicita ni muestra datos si el manifiesto público no declara el componente', async () => {
    const fetcher = vi.fn(async () => ({ ok: true, status: 200, json: async () => generated }));
    function Probe({ file }: { file: string | null }) { return <span data-testid="count">{useAntes(true, '/data/', file, fetcher).length}</span>; }
    const view = render(<Probe file={null} />);
    expect(fetcher).not.toHaveBeenCalled();
    view.rerender(<Probe file={FILE} />);
    await waitFor(() => expect(screen.getByTestId('count')).toHaveTextContent('3'));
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
    const ids = ['component:censos', 'scene:s01', 'point:jujuy', 'point:cordoba', 'point:ushuaia'];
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
