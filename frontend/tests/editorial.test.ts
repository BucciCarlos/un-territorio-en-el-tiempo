import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { validateEditorial } from '../src/domain/validateEditorial';
import { hasErrors } from '../src/domain/validate';
import { buildStops } from '../src/history/model';
import { loadRealData } from './helpers';

const data = loadRealData();
const ed = () => structuredClone(data.editorial!);
const codes = (e: ReturnType<typeof ed>) => validateEditorial(e, data).map((i) => i.code);

describe('paquete editorial provisional (Fase 5D)', () => {
  it('el paquete real pasa el validador y es provisional: 10 sólidos, 5 condicionados retenidos, nada validado', () => {
    const e = ed();
    expect(validateEditorial(e, data)).toEqual([]);
    expect(e.events).toHaveLength(10);
    expect(e.excluded.conditioned).toHaveLength(5);
    for (const ev of e.events) {
      expect(ev.editorial.estado).toBe('solida');
      expect(ev.validation.status).toBe('pending');
      expect(ev.reviewStatus).toBe('en_revision');
      expect(ev.location.status).toBe('unlocated');
      expect(ev.cartographicRelation.status).toBe('none');
    }
    for (const p of e.periods) expect(p.validation.status).toBe('pending');
    expect(e.events.map((x) => x.id)).not.toEqual(expect.arrayContaining(e.excluded.conditioned.map((c) => c.id)));
  });

  it('no hay coordenadas ni geometrías inventadas en el paquete editorial', () => {
    const raw = JSON.stringify(data.editorial);
    expect(raw).not.toMatch(/"coordinates":\s*\[/);
    expect(raw).not.toMatch(/"(lat|lon|lng|latitude|longitude)"/i);
    expect(raw).not.toMatch(/"coordenadas":\s*\[/);
  });

  it('los hechos condicionados no se cuelan en los textos mostrados (hitos, períodos, hilos)', () => {
    // Las listas «qué falta» (pending) pueden nombrar normas aún sin verificar como PENDIENTES; no se presentan como hechos.
    const shown = JSON.stringify([data.editorial!.events, data.editorial!.periods, data.editorial!.threads], (k, v) => (k === 'pending' ? undefined : v));
    expect(shown).not.toMatch(/Alzamiento Diaguita|Salinas Grandes|Calfucurá|Ley 947|14\.037|23\.775/);
  });

  it('el validador rechaza: validar sin revisión, mostrar un condicionado, inventar ubicación, citar fuentes inexistentes y fechar un hilo sin fuentes', () => {
    let e = ed();
    e.events[0]!.validation = { status: 'validated' };
    expect(codes(e)).toContain('ed-validated');
    e = ed();
    (e.events[0]!.editorial as any).estado = 'condicionada';
    expect(codes(e)).toContain('ed-estado');
    e = ed();
    e.events[0]!.location = { status: 'documented', coordinates: [-58, -34], precision: 'exact', placeName: 'x', locationSourceIds: [] } as any;
    expect(codes(e)).toContain('ed-location');
    e = ed();
    e.events[0]!.sourceIds = ['no-existe'];
    expect(codes(e)).toContain('ed-source');
    e = ed();
    (e.threads[0]!.steps[0] as any).needs = 'El 2 de abril de 1982 ocurrió algo';
    expect(codes(e)).toContain('ed-thread-date');
    e = ed();
    e.excluded.conditioned.push({ id: e.events[0]!.id, title: 'x', date: 'x', motivo: 'x' });
    expect(codes(e)).toContain('ed-excluded');
    e = ed();
    e.periods[0]!.cartography = { status: 'con_cartografia' as any, note: 'x' };
    expect(codes(e)).toContain('ed-cartography');
    e = ed();
    e.events[0]!.cartographicRelation = { status: 'documented', layerId: 'no-existe', featureIds: ['x'], sourceId: 'no-existe', basis: 'x' };
    expect(hasErrors(validateEditorial(e, data))).toBe(true);
  });

  it('la regla histórica: 7 grandes períodos, 10 hitos en orden cronológico dentro de su período y el hilo de Malvinas al final', () => {
    const stops = buildStops(data.editorial!);
    expect(stops.filter((s) => s.kind === 'period')).toHaveLength(7);
    expect(stops.filter((s) => s.kind === 'event')).toHaveLength(10);
    expect(stops.at(-1)!.id).toBe('malvinas');
    const years = stops.filter((s) => s.kind === 'event').map((s) => s.year!);
    expect(years).toEqual([...years].sort((a, b) => a - b));
    expect(stops[0]!.id).toBe('gp-1'); // la historia no empieza en 1869
  });

  it('el paquete publicado coincide con lo que generaría la Fase 4C (scripts/build-editorial.mjs --check)', () => {
    const out = execFileSync('node', ['scripts/build-editorial.mjs', '--check'], { cwd: resolve(__dirname, '..'), encoding: 'utf8' });
    expect(out).toMatch(/coincide con 4C/);
  });
});
