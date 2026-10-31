import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { buildScenes } from '../src/story/scenes';
import { loadRealData } from './helpers';
import { narrativeProcesses, processFrame } from '../src/story/mapa/narrativeProcesses';
import { layoutProcesses, NarrativeProcessLayer } from '../src/map/NarrativeProcessLayer';
import { capasEnConsulta, type TerritoriosDoc } from '../src/domain/territorios';
import { consultaDirecta } from '../src/temporal/consulta';
import { contextoDeEscena } from '../src/story/mapa/contexto';

const json = (p: string) => JSON.parse(readFileSync(resolve(__dirname, '../public/data', p), 'utf8'));
const doc: TerritoriosDoc = json('territorios/historicos.json');
const data = loadRealData();
const scenes = buildScenes(data.editorial!, data.narrative!, data.narrativeGeo, data.narrativeEvents, data.narrativeCorrections, data.resources);
// Los destinos históricos y las fechas se leen del mismo catálogo que usa el visor.
const scene = (id: string) => scenes.find((s) => s.id === id)!;
function plan(id: string, year: string, focusKey: string | null = null) {
  const s = scene(id);
  const historical = capasEnConsulta(doc, consultaDirecta(year).fecha!, contextoDeEscena(s, focusKey, { atribucion: false, representacion: new Map() }));
  return narrativeProcesses({ scene: s, focusKey, futuros: new Set(), doc, historical });
}

describe('V3 · procesos sobre la geografía, sin rutas o fronteras inventadas', () => {
  it('Solís tiene referencia regional y vector sin origen geográfico, sin ampliar sus datos históricos', () => {
    const p = plan('qc-solis', '1516');
    expect(p).toHaveLength(1);
    expect(p[0]).toMatchObject({ family: 'exploracion', regional: true, maritimeDirection: true });
    expect(p[0]!.precision).toContain('no itinerario documentado');
    expect(processFrame(p)).toMatchObject({ kind: 'point', ring: false, clase: 'region_aproximada' });
    expect(processFrame(p)).not.toHaveProperty('route');
    expect(plan('qc-santiago', '1553').some((x) => x.eventId === p[0]!.eventId)).toBe(false);
  });
  it('Barco conserva referencias regionales; la primitiva no traza caminos entre ellas', () => {
    for (const [id, y] of [['s03', '1550'], ['qc-barco-ii', '1551'], ['qc-barco-iii', '1552']]) {
      const p = plan(id!, y!);
      expect(p.length, id).toBeGreaterThan(0);
      expect(p.every((x) => x.regional && !x.maritimeDirection), id).toBe(true);
    }
    expect(doc.conexiones.filter((c) => c.tipo === 'traslado' && !c.dibujable)).toHaveLength(3);
  });
  it('Santiago y la sede virreinal consumen ubicaciones que resolvió E19', () => {
    expect(plan('qc-santiago', '1553').some((p) => p.family === 'fundacion' && !p.regional)).toBe(true);
    expect(plan('s05', '1776').some((p) => p.family === 'administracion' && p.precision.includes('Sede'))).toBe(true);
    // Un año anterior a la institución no genera una sede desde el extremo más reciente.
    expect(plan('s05', '1700').some((p) => p.id.includes('6S:E-VRP'))).toBe(false);
  });
  it('los acontecimientos sin destino 6I encuadran sus ubicaciones ya resueltas en vez de heredar otra región', () => {
    const ibatin = plan('qc-ibatin', '1565');
    expect(ibatin.some((p) => p.basis === 'asentamiento:san-miguel-de-tucuman')).toBe(true);
    expect(processFrame(ibatin)).not.toBeNull();
    const division = plan('qc-gobernaciones', '1617');
    const seat = division.find((p) => p.basis === 'organizacion:6S:E-RP1617')!;
    expect(seat).toBeTruthy();
    expect(processFrame(division)).toMatchObject({ center: seat.anchor, ring: false });
  });
  it('1812 conserva la clasificación de batalla, mientras 1817 no inventa una trayectoria ni Chacabuco', () => {
    const battle = plan('s07', '1812', '6D:h08-tucuman');
    expect(battle[0]).toMatchObject({ family: 'batalla', anchorId: 'tucuman', regional: false });
    const campaign = plan('s08', '1817', '6D:h19-andes');
    expect(campaign[0]).toMatchObject({ family: 'campana', anchorId: 'mendoza', maritimeDirection: false });
    expect(campaign.some((p) => /chacabuco/i.test(p.anchorId))).toBe(false);
  });
  it('el ancla se desplaza y escala junto con la proyección/cámara, el signo conserva su tamaño gráfico', () => {
    const p = plan('qc-solis', '1516');
    const a = layoutProcesses(p, ([lon, lat]) => [lon + 200, lat + 150], [], [0, 0, 1000, 800], false);
    const b = layoutProcesses(p, ([lon, lat]) => [(lon + 200) * 2 + 30, (lat + 150) * 2 - 10], [], [0, 0, 1000, 800], false);
    expect(a.marks).toHaveLength(1); expect(b.marks).toHaveLength(1);
    expect(b.marks[0]!.x).toBeCloseTo(a.marks[0]!.x * 2 + 30);
    expect(b.marks[0]!.y).toBeCloseTo(a.marks[0]!.y * 2 - 10);
    render(<svg><NarrativeProcessLayer marks={b.marks} /></svg>);
    expect(screen.getByTestId('illustrative-direction').getAttribute('data-esquema')).toBe('direccion-sin-origen-geografico');
    expect(screen.getByTestId('process-anchor').querySelector('circle,polygon,ellipse')).toBeNull();
  });
  it('una llamada tapada se retira sin retirar la marca de su plan semántico', () => {
    const p = plan('qc-solis', '1516');
    const layout = layoutProcesses(p, () => [80, 80], [[100, 0, 1000, 900]], [0, 0, 1000, 900], false);
    expect(layout.marks).toHaveLength(1);
    expect(layout.marks[0]!.label).toBeNull();
    expect(p).toHaveLength(1);
  });
  it('seleccionar otra familia no muta las ciudades ni las representaciones administrativas', () => {
    const s = scene('s07');
    const historical = capasEnConsulta(doc, consultaDirecta('1812').fecha!, contextoDeEscena(s, null, { atribucion: false, representacion: new Map() }));
    const before = JSON.stringify(historical);
    narrativeProcesses({ scene: s, focusKey: '6D:h08-tucuman', futuros: new Set(), doc, historical });
    expect(JSON.stringify(historical)).toBe(before);
  });
});
