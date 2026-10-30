/**
 * E19 · pilotos A (Sancti Spíritu 1527–1530), B (Santa Fe 1650–1661, Ibatín/La Toma 1684–1686), C (1812: ciudad + batalla), E (Solís 1516) y caso
 * 1776, sobre la capa E18 consultada con la MISMA fecha que el resolutor. Datos reales; sin coordenadas, fechas ni rutas nuevas.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { capasEnConsulta, type CapasHistoricas, type TerritoriosDoc } from '../src/domain/territorios';
import { buildScenes } from '../src/story/scenes';
import { buildUnifiedTimeline } from '../src/temporal/navigation';
import { acontecimientosFuturos, contextoDeEscena, fechaDeConsulta, inicioDeAcontecimiento } from '../src/story/mapa/contexto';
import { esquemaDeDireccion } from '../src/story/mapa/EsquemaDireccion';
import { consultaDeSeleccion, consultaDirecta } from '../src/temporal/consulta';
import { HALO_R, HALO_R_COMPACT, layoutHistorical } from '../src/map/historicalLayout';
import { loadRealData } from './helpers';

const ROOT = resolve(__dirname, '..');
const json = (p: string) => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8'));
const doc = json('public/data/territorios/historicos.json') as TerritoriosDoc;
const TIE = json('public/data/estados/tiempos.json');
const data = loadRealData();
const scenes = buildScenes(data.editorial!, data.narrative!, data.narrativeGeo, data.narrativeEvents, data.narrativeCorrections, data.resources);
const entries = buildUnifiedTimeline(scenes, data);
const scene = (id: string) => scenes.find((s) => s.id === id)!;
const entry = (id: string) => entries.find((e) => e.kind === 'scene' && e.sceneId === id)!;

/** Capas en una fecha directa (año, mes o día) con la escena como énfasis. */
function en(fecha: string, sceneId: string | null = null, representacion = new Map<string, 'atribucion' | 'sin_atribucion_dibujada'>()): CapasHistoricas {
  const c = consultaDirecta(fecha, { sceneId });
  const sc = sceneId ? scene(sceneId) : null;
  const futuros = acontecimientosFuturos(sc, fechaDeConsulta(c), TIE, null);
  return capasEnConsulta(doc, fechaDeConsulta(c), contextoDeEscena(sc, null, { atribucion: false, futuros, representacion }));
}
const ubic = (c: CapasHistoricas, a: string) => c.ciudades.filter((x) => x.asentamiento === a).map((x) => `${x.rotulo}:${x.estado}`);

describe('piloto A · Sancti Spíritu 1527–1530 (establecimiento y abandono documentados)', () => {
  it('no existe antes; aparece en 1527 (mes citado 1527-05); vigente en 1528; en transición en 1529 (abandono); ausente desde 1530 con motivo', () => {
    expect(ubic(en('1526'), 'sancti-spiritu')).toEqual([]);
    expect(en('1526').ausencias).toContainEqual(expect.objectContaining({ id: 'sancti-spiritu:0', motivo: 'futuro_respecto_de_la_consulta' }));
    expect(ubic(en('1527'), 'sancti-spiritu')).toEqual(['Sancti Spíritu:vigente']);
    expect(en('1527').ciudades.find((x) => x.asentamiento === 'sancti-spiritu')!.vigencia).toMatchObject({ estado: 'posible', fase: 'inicio' });
    expect(en('1528').ciudades.find((x) => x.asentamiento === 'sancti-spiritu')!.vigencia.estado).toBe('cierta');
    expect(ubic(en('1529'), 'sancti-spiritu')).toEqual(['Sancti Spíritu:transicion']);
    expect(ubic(en('1530'), 'sancti-spiritu')).toEqual([]);
    expect(en('1530').ausencias).toContainEqual(expect.objectContaining({ id: 'sancti-spiritu:0', motivo: 'terminado_antes_de_la_consulta', detalle: 'abandono' }));
  });
  it('la escena s02 consulta mayo de 1527 (su fecha de estado), no su rango narrativo', () => {
    expect(consultaDeSeleccion(entry('s02'), TIE, entries).fecha).toMatchObject({ desde: '1527-05-01', hasta: '1527-05-31' });
  });
});

describe('piloto B · una identidad urbana con dos ubicaciones durante el traslado', () => {
  it('Santa Fe 1650–1661: antes solo Cayastá; durante 1651–1660 coexisten las dos ubicaciones de UNA ciudad; en 1660 el asiento viejo está en transición; en 1661 solo el actual', () => {
    expect(ubic(en('1650'), 'santa-fe')).toEqual(['Santa Fe la Vieja:vigente']);
    expect(ubic(en('1651'), 'santa-fe')).toEqual(['Santa Fe la Vieja:transicion', 'Santa Fe:vigente']);
    expect(ubic(en('1655'), 'santa-fe')).toEqual(['Santa Fe la Vieja:transicion', 'Santa Fe:vigente']);
    expect(ubic(en('1660'), 'santa-fe')).toEqual(['Santa Fe la Vieja:transicion', 'Santa Fe:vigente']);
    expect(ubic(en('1661'), 'santa-fe')).toEqual(['Santa Fe:vigente']);
    // una sola identidad: las dos marcas comparten `asentamiento`; ninguna otra ciudad se cuenta por el traslado
    expect(new Set(en('1655').ciudades.filter((x) => x.rotulo.startsWith('Santa Fe')).map((x) => x.asentamiento))).toEqual(new Set(['santa-fe']));
  });
  it('el arco de traslado (TR) es esquemático y solo aparece con el énfasis del traslado y dentro de su intervalo', () => {
    expect(en('1655', 'qc-santa-fe-traslado').conexiones.map((c) => c.id)).toContain('traslado-santa-fe');
    expect(en('1661', 'qc-santa-fe-traslado').conexiones.map((c) => c.id)).not.toContain('traslado-santa-fe');
    expect(en('1655').conexiones.map((c) => c.id)).not.toContain('traslado-santa-fe');
  });
  it('Ibatín → La Toma 1684–1686: sin día inventado; en 1685 ambas (Ibatín en transición), en 1686 solo la nueva', () => {
    expect(ubic(en('1684'), 'san-miguel-de-tucuman')).toEqual(['San Miguel (Ibatín):vigente']);
    expect(ubic(en('1685'), 'san-miguel-de-tucuman')).toEqual(['San Miguel (Ibatín):transicion', 'San Miguel de Tucumán:vigente']);
    expect(ubic(en('1686'), 'san-miguel-de-tucuman')).toEqual(['San Miguel de Tucumán:vigente']);
    expect(en('1685', 'qc-ibatin-traslado').conexiones.map((c) => c.id)).toContain('traslado-san-miguel');
  });
});

describe('piloto C · 1812: ciudad y batalla superpuestas', () => {
  it('la escena s07 consulta 1812: los acontecimientos de 1813 no se muestran como ocurridos; los de 1812 sí', () => {
    const c = consultaDeSeleccion(entry('s07'), TIE, entries);
    expect(c.fecha).toMatchObject({ desde: '1812-01-01', hasta: '1812-12-31' });
    const fut = acontecimientosFuturos(scene('s07'), fechaDeConsulta(c), TIE, null);
    for (const k of ['6D:h10-san-lorenzo', '6D:h11-salta', '6F:sello-asamblea-1813', '6F:himno-asamblea-1813']) expect(fut.has(k), k).toBe(true);
    for (const k of ['6D:h07-exodo', '6D:h08-tucuman', '6F:bandera-belgrano-rosario-1812']) expect(fut.has(k), k).toBe(false);
    expect(inicioDeAcontecimiento('6D:h08-tucuman', undefined, TIE)).toBe('1812-09-24');
  });
  it('al enfocar la batalla de Tucumán la ciudad persiste debajo (sin rótulo duplicado): el punto urbano no se presenta como campo de batalla', () => {
    const c = consultaDeSeleccion(entries.find((e) => e.kind === 'scene' && e.sceneId === 's07')!, TIE, entries, { fechaDirecta: '1812-09-24' });
    const ctx = contextoDeEscena(scene('s07'), '6D:h08-tucuman', { atribucion: false, puntosDeAcontecimiento: ['tucuman'] });
    const capas = capasEnConsulta(doc, fechaDeConsulta(c), ctx);
    const tuc = capas.ciudades.find((x) => x.asentamiento === 'san-miguel-de-tucuman')!;
    expect(tuc).toMatchObject({ rotulo: 'San Miguel de Tucumán', bajoAcontecimiento: true, puntoId: 'tucuman' });
    expect(tuc.clase).toBe('referencia_contemporanea');
  });
});

describe('caso 1776 · ninguna referencia heredada activa', () => {
  it('s05 (1-VIII-1776): sin Sancti Spíritu (abandonado en 1529) ni Santa Fe la Vieja (trasladada 1651–1660); Santa Fe en su ubicación aplicable', () => {
    const c = consultaDeSeleccion(entry('s05'), TIE, entries);
    const capas = capasEnConsulta(doc, fechaDeConsulta(c), contextoDeEscena(scene('s05'), null, { atribucion: false, futuros: acontecimientosFuturos(scene('s05'), fechaDeConsulta(c), TIE, null) }));
    expect(capas.ciudades.map((x) => x.puntoId)).not.toContain('gaboto');
    expect(capas.ciudades.map((x) => x.puntoId)).not.toContain('santa-fe-vieja');
    expect(ubic(capas, 'santa-fe')).toEqual(['Santa Fe:vigente']);
    expect(capas.ausencias).toEqual(expect.arrayContaining([
      expect.objectContaining({ id: 'sancti-spiritu:0', motivo: 'terminado_antes_de_la_consulta' }),
      expect.objectContaining({ id: 'santa-fe:0', motivo: 'terminado_antes_de_la_consulta', detalle: 'traslado' }),
    ]));
    // E19 tanda 2: la continuidad de Córdoba es «documentada» (H1, constatación Georef 2026-10-29), no «hasta hoy» por un null
    expect(capas.ciudades.find((x) => x.asentamiento === 'cordoba')).toMatchObject({ continuidad: 'documentada', vigencia: { estado: 'cierta' } });
  });
});

describe('piloto E · Solís 1516: contexto marítimo y dirección general sin ruta', () => {
  it('esquema «Atlántico → Estuario del Río de Solís/Plata», con la reserva de la salida; ninguna ciudad colonial existe', () => {
    // E19 tanda 2: el esquema viene POR DATO (H1 › expediciones › esquemaDireccion), no de una tabla en código.
    const e = esquemaDeDireccion(scene('qc-solis'), null, new Set(), doc.expediciones);
    expect(e).toMatchObject({ id: 'solis-1516' });
    expect(e!.texto).toMatch(/Atlántico → estuario del Plata · dirección general, no itinerario/);
    expect(e!.advertencia).toMatch(/No fija desembarco/);
    expect(en('1516', 'qc-solis').ciudades).toEqual([]);
  });
  it('solo expediciones clasificadas por ID en E19-VR: Núñez del Prado (Barco) y Aguirre no reciben flecha', () => {
    expect(esquemaDeDireccion(scene('s03'), null, new Set(), doc.expediciones)).toBeNull();
    expect(esquemaDeDireccion(scene('qc-santiago'), null, new Set(), doc.expediciones)?.id ?? null).toBeNull();
  });
});

describe('sedes por entidad (sin corte global en 1862)', () => {
  it('1874: la sede de Córdoba cede SOLO a la atribución de su propia entidad; Santa Fe, Salta y Corrientes conservan su sede', () => {
    const rep = new Map<string, 'atribucion' | 'sin_atribucion_dibujada'>([['cordoba', 'atribucion'], ['santa-fe', 'sin_atribucion_dibujada'], ['salta', 'sin_atribucion_dibujada'], ['corrientes', 'sin_atribucion_dibujada']]);
    const c = en('1874', null, rep);
    const orgs = c.organizaciones.map((o) => o.entidad);
    expect(orgs).not.toContain('6S:E-CBA');
    expect(orgs).toEqual(expect.arrayContaining(['6S:E-SF', '6S:E-SALTA1814', '6S:E-CORR']));
    expect(c.cedidas).toEqual(['6S:E-CBA']);
    expect(c.ausencias).toContainEqual(expect.objectContaining({ id: '6S:E-CBA', motivo: 'sustituido_por_representacion_de_la_entidad' }));
  });
  it('la sede de la Provincia de Buenos Aires queda en transición desde la Ley 1029 y deja de sostenerse después de su cota (1895)', () => {
    expect(en('1879').organizaciones.find((o) => o.entidad === '6S:E-BA')).toMatchObject({ estado: 'vigente' });
    expect(en('1880-09-20').organizaciones.find((o) => o.entidad === '6S:E-BA')).toMatchObject({ estado: 'transicion', sede: 'buenos-aires' });
    // E19 tanda 2: después de la cota de 1895 ya no hay sede documentada en Buenos Aires; La Plata (H5) solo como sede POSIBLE.
    expect(en('1896').organizaciones.filter((o) => o.entidad === '6S:E-BA').map((o) => [o.sede, o.sedeEstado])).toEqual([['georef:06441030', 'posible']]);
  });
  it('fuera del alcance verificado del catálogo (después de 1994) ninguna provincia se afirma por «continuidad»', () => {
    const c = en('2026');
    expect(c.organizaciones).toEqual([]);
    expect(c.ausencias.filter((a) => a.motivo === 'fuera_del_alcance_verificado').length).toBeGreaterThan(5);
  });
  it('el aro de sede es de tamaño fijo en pantalla y pequeño (6–9 px), nunca un halo de área', () => {
    expect(HALO_R).toBeLessThanOrEqual(9); expect(HALO_R).toBeGreaterThanOrEqual(6); expect(HALO_R_COMPACT).toBeGreaterThanOrEqual(4);
    const capas = en('1825');
    const l = layoutHistorical({ capas, at: ([lon, lat]) => [(lon + 75) * 20, (-lat - 20) * 20], boxes: [], obstacles: [], view: { left: 0, top: 0, right: 2000, bottom: 2000 }, compact: false });
    expect(l.seats.length).toBeGreaterThan(3);
    for (const s of l.seats) expect(s.r).toBeLessThanOrEqual(9);
  });
});
