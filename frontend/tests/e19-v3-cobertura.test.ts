/** Cobertura V3: identidades reales, asociaciones narrativas y límites de la evidencia.
 * Importar el generador no escribe informes ni toca los datos del producto. */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildInventory, loadReview } from '../scripts/lib/publication.mjs';
import { layoutProcesses } from '../src/map/NarrativeProcessLayer';
import { buildV3Matrix, serializeV3Matrix } from '../../research/e19/evidencia/v3/matriz';

const ROOT = resolve(__dirname, '../..');
const data = resolve(ROOT, 'frontend/public/data');
const review = loadReview(data);
const inventory = buildInventory(review);
const matrix = buildV3Matrix({ observaciones: [] });
const rows = new Map(matrix.filas.map((r) => [r.id, r]));
const plans = new Map(matrix.planes.map((p) => [p.id, p]));
const SIX = ['scene:s13', 'event:ret:ley-947-1878', 'event:ret:ley-14037-1951',
  'event:ret:ley-23775-1990', 'event:6D:h32-conquista', 'event:6E:p1983'];

describe('V3 · matriz exhaustiva sobre unidades y asociaciones documentales', () => {
  it('cubre exactamente 303 originales + componente E19: 54 escenas,144 acontecimientos,7 hijos y los otros recursos', () => {
    const original = JSON.parse(readFileSync(resolve(ROOT, 'research/e19/evidencia/f6b/cobertura-303.json'), 'utf8'));
    expect(matrix.resumen.originales).toBe(303);
    expect(matrix.filas).toHaveLength(304);
    expect(new Set(matrix.filas.map((r) => r.id)).size).toBe(304);
    expect(matrix.filas.filter((r) => r.original).map((r) => r.id).sort()).toEqual(original.unidades.map((r: { id: string }) => r.id).sort());
    expect(matrix.filas.map((r) => r.id).sort()).toEqual(inventory.units.map((u) => u.id).sort());
    expect(matrix.resumen.clases).toMatchObject({ scene: 54, event: 144, child: 7 });
    expect(rows.get('component:territorios-historicos')?.original).toBe(false);
    for (const u of inventory.units) expect(rows.get(u.id)?.hashEditorial, u.id).toBe(u.sha256);
  });

  it('asocia cada escena con sceneEvents real y cada acontecimiento con todas sus escenas, sin leer un campo eventKeys inexistente', () => {
    for (const s of review.story.scenes) {
      expect(rows.get(`scene:${s.id}`)?.acontecimientosAsociados, s.id).toEqual(review.events.sceneEvents[s.id]);
      expect(rows.get(`scene:${s.id}`)?.acontecimientosAsociados.length, s.id).toBeGreaterThan(0);
    }
    for (const key of Object.keys(review.events.events)) {
      const expected = review.story.scenes.filter((s: { id: string }) => review.events.sceneEvents[s.id]?.includes(key)).map((s: { id: string }) => s.id);
      expect(rows.get(`event:${key}`)?.escenasAsociadas, key).toEqual(expected);
    }
    // Existe en el catálogo documental, pero no tiene escena: no certificar una integración inventada.
    expect(matrix.resumen.acontecimientosSinAsociacion).toEqual(['6C:intendencias-1782-1784']);
    expect(rows.get('event:6C:intendencias-1782-1784')).toMatchObject({ estado: 'pendiente_por_informacion_insuficiente', seleccionesComprobadas: [], procesosDevueltos: [] });
  });

  it('conserva seis retenciones y nunca devuelve un proceso nuevo para sus acontecimientos ni para la escena excluida', () => {
    expect(matrix.resumen.retenciones.slice().sort()).toEqual(SIX.slice().sort());
    for (const id of SIX) expect(rows.get(id), id).toMatchObject({ estado: 'retenido_o_restringido', procesosDevueltos: [], publicacion: { retenido: true, aprobadoAutomaticamente: false } });
    const forbidden = new Set(SIX.filter((id) => id.startsWith('event:')).map((id) => id.slice(6)));
    expect(plans.get('scene:s13')?.procesos).toEqual([]);
    for (const p of matrix.planes) {
      for (const process of p.procesos) {
        expect(forbidden.has(process.eventId), `${p.id}/${process.eventId}`).toBe(false);
        expect(p.futuros, `${p.id}/${process.eventId}`).not.toContain(process.eventId);
      }
    }
    expect(matrix.filas.every((r) => r.publicacion.aprobadoAutomaticamente === false)).toBe(true);
  });
});

describe('V3 · la cobertura distingue precisión, contexto y acontecimientos', () => {
  it('1516 integra referencia regional y dirección marítima, sin ciudad, itinerario ni fecha diaria inventada', () => {
    const p = plans.get('scene:qc-solis')!;
    expect(p.consulta.fecha).toMatchObject({ desde: '1516-01-01', hasta: '1516-12-31', semantica: 'incertidumbre' });
    expect(p.contexto.ciudades).toEqual([]);
    expect(p.procesos).toHaveLength(1);
    expect(p.procesos[0]).toMatchObject({ eventId: '6R:solis-estuario-1516', family: 'exploracion', regional: true, maritimeDirection: true, anchorId: 'referencia-fisica-estuario' });
    expect(p.procesos[0]?.precision).toMatch(/no itinerario documentado/);
    expect(rows.get('scene:qc-solis')?.estado).toBe('representacion_esquematica_implementada');
    expect(matrix.expediciones).toHaveLength(8);
    expect(matrix.expediciones.every((e) => e.recorrido === 'none')).toBe(true);
  });

  it('1553 enlaza el asiento previo con Santiago, sin convertir su referencia actual en sitio fundacional', () => {
    const p = plans.get('scene:qc-santiago')!;
    expect(p.contexto.ciudades.some((c) => c.id === 'santiago-del-estero')).toBe(false);
    const process = p.procesos.find((x) => x.sequenceSeat?.id === 'santiago-del-estero');
    expect(process).toMatchObject({ family: 'fundacion', regional: false, maritimeDirection: false });
    expect(process?.precision).toMatch(/no sitio fundacional/i);
    expect(p.contexto.conexiones.some((c) => c.id.startsWith('barco-'))).toBe(false);
  });

  it('1776 utiliza su fecha de estado y mantiene ciudades anteriores, retirando los asientos abandonados', () => {
    const p = plans.get('scene:s05')!;
    expect(p.consulta.fecha).toMatchObject({ desde: '1776-08-01', hasta: '1776-08-01' });
    expect(p.contexto.ciudades.map((c) => c.id)).toContain('santa-fe');
    expect(p.contexto.ciudades.map((c) => c.id)).toContain('santiago-del-estero');
    expect(p.contexto.ciudades.map((c) => c.id)).not.toContain('sancti-spiritu');
    expect(p.procesos.some((x) => x.family === 'administracion')).toBe(true);
    expect(p.procesos.every((x) => !x.precision.includes('frontera exacta'))).toBe(true);
  });

  it('Tucumán 1812 conserva la identidad urbana debajo del acontecimiento contextual, sin convertirlo en campo localizado', () => {
    const p = plans.get('event:6D:h08-tucuman@s07')!;
    expect(p.consulta.fecha).toMatchObject({ desde: '1812-09-24', hasta: '1812-09-24' });
    expect(p.contexto.ciudades.map((c) => c.id)).toContain('san-miguel-de-tucuman');
    expect(p.procesos).toHaveLength(1);
    expect(p.procesos[0]).toMatchObject({ eventId: '6D:h08-tucuman', family: 'batalla', anchorId: 'tucuman', regional: false });
    expect(p.procesos[0]?.precision).toMatch(/no sitio exacto/);
    expect(rows.get('child:6D:h08-tucuman:b-tucuman')?.procesosDevueltos).toEqual(rows.get('event:6D:h08-tucuman')?.procesosDevueltos);
  });

  it('Chacabuco, Cancha Rayada y Belgrano no heredan las coordenadas de Mendoza, Maipú o una cámara marítima', () => {
    for (const id of ['child:6D:h19-andes:b-chacabuco', 'child:6D:h20-maipu:b-cancha-rayada', 'event:6E:g0502']) {
      expect(rows.get(id), id).toMatchObject({ estado: 'sin_representacion_espacial_justificada', procesosDevueltos: [] });
    }
    expect(rows.get('child:6D:h20-maipu:b-maipu')?.procesosDevueltos.length).toBeGreaterThan(0);
  });
});

describe('V3 · evidencia reproducible, sin convertir planes en inspección visual', () => {
  it('cada una de las304 filas tiene decisión, datos, límites y evidencia; ninguna consulta programática se etiqueta como inspección', () => {
    for (const r of matrix.filas) {
      expect(r.id).toBeTruthy(); expect(r.estado).toBeTruthy(); expect(r.justificacion).toBeTruthy();
      expect(r.familiaVisual.length).toBeGreaterThan(0); expect(r.tipoRepresentacion.length).toBeGreaterThan(0);
      expect(r.datosUtilizados.length).toBeGreaterThan(0);
      expect(r.componentes.length).toBeGreaterThan(0); expect(r.certezaEspacial.length).toBeGreaterThan(0);
      expect(r.limitaciones.length).toBeGreaterThan(0);
      expect(r.evidencia.inspeccionVisualDeclarada).toBe(false);
      expect(r.evidencia.inspeccionManualDeclarada).toBe(false);
    }
    expect(matrix.resumen.inspeccionesVisualesDeclaradas).toBe(0);
    expect(matrix.resumen.inspeccionesManualesDeclaradas).toBe(0);
  });

  it('rechaza como inspección una captura ausente, aun cuando la observación afirme haberla revisado', () => {
    const observed = buildV3Matrix({ observaciones: [{ id: 'scene:qc-solis', viewport: { width: 1366, height: 768 },
      captura: 'research/e19/evidencia/v3/no-existe.png', inspeccionada: true, revisadaManualmente: true,
      objetosDibujados: ['6R:solis-estuario-1516:estuario'], observacion: 'Caso negativo: no existe la captura.' }] });
    const row = observed.filas.find((r) => r.id === 'scene:qc-solis')!;
    expect(row.evidencia.inspeccionVisualDeclarada).toBe(false);
    expect(row.evidencia.inspeccionManualDeclarada).toBe(false);
    expect(row.evidencia.observaciones[0]).toMatchObject({ evidenciaValida: false, capturaSHA256: null });
  });

  it('JSON y CSV son deterministas y la evidencia guardada corresponde a los datos/código vigentes', () => {
    const generated = buildV3Matrix({observaciones: []});
    const output = serializeV3Matrix(generated);
    expect(output).toEqual(serializeV3Matrix(buildV3Matrix({observaciones: []})));
    expect(output.json).toBe(readFileSync(resolve(ROOT, 'research/e19/evidencia/consolidacion/matriz.json'), 'utf8'));
    expect(output.csv).toBe(readFileSync(resolve(ROOT, 'research/e19/evidencia/consolidacion/matriz.csv'), 'utf8'));
    expect(output.csv.trim().split('\n')).toHaveLength(305);
    expect(generated.insumos.every((i) => /^[a-f0-9]{64}$/.test(i.sha256))).toBe(true);
  });
});

describe('V3 · la dirección ilustrativa respeta el espacio libre del mapa', () => {
  const process = plans.get('scene:qc-solis')!.procesos;

  it('mantiene el vector cuando su extensión gráfica cabe en el mapa y está libre de controles', () => {
    const result = layoutProcesses(process, () => [400, 300], [], [0, 0, 1000, 800], false);
    expect(result.marks).toHaveLength(1);
    expect(result.marks[0]?.showDirection).toBe(true);
  });

  it('un ancla libre no autoriza que el vector atraviese un control situado más al este', () => {
    // La región de24px cabe hasta x424; el control comienza enx430 y ocupa el
    // espacio marítimo donde se dibujaría el vector. El proceso sigue presente.
    const result = layoutProcesses(process, () => [400, 300], [[430, 260, 580, 310]], [0, 0, 1000, 800], false);
    expect(result.marks).toHaveLength(1);
    expect(result.marks[0]?.showDirection).toBe(false);
    expect(result.marks[0]?.process.eventId).toBe('6R:solis-estuario-1516');
  });

  it('retira el vector que saldría del marco, conservando la referencia regional que todavía cabe', () => {
    // El signo regional cabe enx710±24; la dirección llegaría hasta x845,
    // fuera del mapa útil, cuyo extremo derecho es800.
    const result = layoutProcesses(process, () => [710, 300], [], [0, 0, 800, 600], false);
    expect(result.marks).toHaveLength(1);
    expect(result.marks[0]?.showDirection).toBe(false);
    expect(result.marks[0]?.process.regional).toBe(true);
  });
});
