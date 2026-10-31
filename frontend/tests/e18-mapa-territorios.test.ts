/**
 * E18 · Capas territoriales históricas: generador (con --check), contrato y reglas de vigencia sobre los datos REALES.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { build, readInputs } from '../scripts/build-territorios-historicos.mjs';
import { capasEnFecha, validateTerritorios, type CapasHistoricas, type TerritoriosDoc } from '../src/domain/territorios';
import { buildScenes } from '../src/story/scenes';
import { buildUnifiedTimeline } from '../src/temporal/navigation';
import { contextoDeEscena, rangoDeSeleccion } from '../src/story/mapa/contexto';
import { loadRealData } from './helpers';

const ROOT = resolve(__dirname, '..');
const doc = JSON.parse(readFileSync(resolve(ROOT, 'public/data/territorios/historicos.json'), 'utf8')) as TerritoriosDoc;
const data = loadRealData();
const places = JSON.parse(readFileSync(resolve(ROOT, 'public/data/localizaciones/catalogo.json'), 'utf8')) as { places: Array<{ id: string; sceneIds: string[] }> };
const scenes = buildScenes(data.editorial!, data.narrative!, data.narrativeGeo, data.narrativeEvents, data.narrativeCorrections, data.resources);
const entries = buildUnifiedTimeline(scenes, data);
const clone = <T,>(x: T): T => structuredClone(x);

/** Capas que vería el mapa en una escena (o en un corte censal), con el mismo cálculo que la aplicación. */
function capas(id: string, opts: { atribucion?: boolean; focus?: string } = {}): CapasHistoricas {
  const entry = entries.find((e) => (e.kind === 'scene' && e.sceneId === id) || (e.kind === 'census' && e.periodId === id))!;
  const scene = entry.kind === 'scene' ? scenes.find((s) => s.id === id)! : null;
  const lugares = scene ? places.places.filter((p) => p.sceneIds.includes(scene.id)).map((p) => p.id) : [];
  const ctx = contextoDeEscena(scene, opts.focus ?? null, { lugaresEnEscena: lugares, puntosDeAcontecimiento: [], atribucion: !!opts.atribucion });
  return capasEnFecha(doc, rangoDeSeleccion(entry, entries), ctx);
}
const cities = (c: CapasHistoricas) => c.ciudades.map((x) => `${x.asentamiento}:${x.estado}`);
const ids = (c: CapasHistoricas) => c.ciudades.map((x) => x.asentamiento);

describe('E18 · generador y contrato', () => {
  it('el archivo publicado coincide con lo que genera la base (equivale a --check) y cumple el contrato', () => {
    const { doc: built, errors } = build(readInputs());
    expect(errors).toEqual([]);
    expect(JSON.stringify(built, null, 2) + '\n').toBe(readFileSync(resolve(ROOT, 'public/data/territorios/historicos.json'), 'utf8'));
    expect(validateTerritorios(doc)).toEqual([]);
  });

  it('cada recurso nuevo declara vigencia, representación, fuentes, certeza y advertencia; ninguno trae polígono ni itinerario', () => {
    for (const r of [...doc.asentamientos, ...doc.organizaciones, ...doc.conexiones]) {
      expect(r.fuentes.length, JSON.stringify(r).slice(0, 80)).toBeGreaterThan(0);
      expect(r.advertencia).toBeTruthy();
      expect(r.certeza).toBeTruthy();
      expect(r.exacta).toBe(false);
      expect(['B', 'C']).toContain(r.grado);
    }
    expect(JSON.stringify(doc)).not.toMatch(/"(Polygon|MultiPolygon|LineString|coordinates|ruta|route)"/);
    for (const c of doc.conexiones) expect(c.itinerario).toBe('desconocido');
    // Ninguna organización usa una provincia ACTUAL como jurisdicción de época: todas son entidades 6S registradas en eventos.json.
    // E19 tanda 2: además, sedes de jurisdicciones del catálogo 1862–1994 («E19:sede-*»), siempre enlazadas a una entidad del catálogo de estados.
    const ent = JSON.parse(readFileSync(resolve(ROOT, 'public/data/estados/estados.json'), 'utf8')).entidades;
    for (const o of doc.organizaciones) if (!/^6S:E-/.test(o.entidad)) { expect(o.entidad).toMatch(/^E19:sede-/); expect(Object.keys(ent)).toContain(o.entidadEstados); }
  });

  it('no inventa coordenadas: cada punto es un registro de camara.json o del catálogo, con su clase (referencia ≠ emplazamiento)', () => {
    const cam = JSON.parse(readFileSync(resolve(ROOT, 'public/data/narrative/camara.json'), 'utf8')).points;
    for (const a of doc.asentamientos) for (const u of a.ubicaciones) {
      const p = u.punto!;
      if (p.procedencia.archivo === 'narrative/camara.json') {
        expect([p.lon, p.lat]).toEqual([cam[p.procedencia.id].lon, cam[p.procedencia.id].lat]);
        expect(p.clase).toBe(cam[p.procedencia.id].clase === 'emplazamiento_comprobado' ? 'emplazamiento_comprobado' : 'referencia_contemporanea');
      } else if (p.procedencia.archivo === 'georef:INDEC' || p.procedencia.archivo === 'geo/jurisdicciones/1869.json') {
        // E19 tanda 2: puntos adoptados de las propuestas (Georef, clase referencia contemporánea) o el rótulo de un grupo censal (región); el
        // generador comprueba que la propuesta cite ese registro y esas coordenadas.
        const q = Object.values<any>((JSON.parse(readFileSync(resolve(ROOT, 'content/territorios-historicos.base.json'), 'utf8')).e19.puntos)).find((x) => x.registro === p.procedencia.id);
        expect([p.lon, p.lat]).toEqual([q.lon, q.lat]);
        expect(['referencia_contemporanea', 'region_documentada']).toContain(p.clase);
      } else expect(p.procedencia.archivo).toBe('localizaciones/catalogo.json');
    }
    // E19 tanda 2: La Rioja recibe el centroide Georef 46014010 como referencia contemporánea (decisión documentada).
    expect(doc.asentamientos.find((a) => a.id === 'la-rioja')!.ubicaciones[0]!.punto!.procedencia.id).toBe('lugar-la-rioja/ref-la-rioja');
  });

  it('el generador rechaza años que no coinciden con el dato citado, puntos inexistentes, sedes distintas y entidades sin decisión', () => {
    const inputs = readInputs();
    const mut = (f: (b: any) => void) => { const i = clone(inputs); f(i.base); return build(i).errors.join(' | '); };
    expect(mut((b) => { b.asentamientos.find((a: any) => a.id === 'cordoba').ubicaciones[0].desde.anio = 1570; })).toMatch(/1570 no coincide/);
    expect(mut((b) => { b.asentamientos.find((a: any) => a.id === 'cordoba').ubicaciones[0].punto.id = 'cordoba-inventada'; })).toMatch(/punto inexistente/);
    expect(mut((b) => { b.asentamientos.find((a: any) => a.id === 'cordoba').ubicaciones[0].punto = { fuente: 'camara', id: 'patagonia' }; })).toMatch(/región aproximada/);
    expect(mut((b) => { b.organizaciones.find((o: any) => o.entidad === '6S:E-I-CBA').sede.coincide = 'Santiago del Estero'; })).toMatch(/no coincide con la registrada/);
    expect(mut((b) => { b.organizacionesSinUbicar = b.organizacionesSinUbicar.filter((o: any) => o.entidad !== '6S:E-PERU'); })).toMatch(/E-PERU .*sin decisión/); // E19: E-LR ya está representada
    expect(mut((b) => { b.e19.puntos['la-rioja'].lon = -66.9; })).toMatch(/no menciona/); // E19: una coordenada que la propuesta no cita se rechaza
    expect(mut((b) => { b.conexiones.find((c: any) => c.id === 'separacion-cuyo-1813').destino.organizacion = '6S:E-SJ'; })).toMatch(/no coinciden con la relación/);
  });

  it('el validador rechaza geometrías sin fuente, aproximaciones exactas, áreas sin descripción documental, puntos sin procedencia e itinerarios', () => {
    const v = (f: (d: any) => void) => { const d = clone(doc) as any; f(d); return validateTerritorios(d).join(' | '); };
    expect(v((d) => { d.organizaciones[0].geometria = { type: 'Polygon', coordinates: [] }; })).toMatch(/geometría o itinerario sin fuente/);
    expect(v((d) => { d.organizaciones[0].exacta = true; })).toMatch(/no puede declararse exacta/);
    expect(v((d) => { d.organizaciones[0].grado = 'B'; d.organizaciones[0].representacion = 'area_aproximada'; })).toMatch(/área aproximada sin descripción documental/);
    expect(v((d) => { d.organizaciones[0].representacion = 'delimitacion_reconstruida'; })).toMatch(/grado C con representación/);
    expect(v((d) => { d.asentamientos.find((a: any) => a.id === 'cordoba').ubicaciones[0].punto.procedencia = { archivo: 'inventado.json', id: 'x' }; })).toMatch(/sin procedencia/);
    expect(v((d) => { d.conexiones[0].itinerario = [[-64, -27], [-64, -31]]; })).toMatch(/no lleva itinerario/);
    expect(v((d) => { d.organizaciones[0].fuentes = []; })).toMatch(/sin fuente/);
  });
});

describe('E18 · vigencia de las capas en cada escena', () => {
  it('etapa precolonial: nada de época (ni ciudades, ni organizaciones, ni vínculos)', () => {
    const c = capas('s01');
    expect([c.ciudades, c.organizaciones, c.conexiones]).toEqual([[], [], []]);
  });

  it('ninguna ciudad aparece antes de su fundación y ningún vínculo antes de su fecha, en ninguna escena ni corte (retroceder no deja futuros)', () => {
    for (const e of entries) {
      if (e.kind !== 'scene' && e.kind !== 'census') continue;
      const id = e.kind === 'scene' ? e.sceneId : e.periodId;
      const r = rangoDeSeleccion(e, entries);
      const c = capas(id);
      if (!r) { expect(c.ciudades).toEqual([]); continue; }
      for (const x of c.ciudades) expect(x.desde, `${id}: ${x.asentamiento}`).toBeLessThanOrEqual(r.hasta);
      for (const x of c.conexiones) expect(Number(x.anio.slice(0, 4)), `${id}: ${x.id}`).toBeLessThanOrEqual(r.hasta);
    }
  });

  it('las ciudades fundadas persisten después (Santiago, Córdoba, Mendoza, Buenos Aires, Santa Fe) y Sancti Spíritu no sobrevive a 1529', () => {
    expect(ids(capas('s04'))).toEqual(expect.arrayContaining(['santiago-del-estero', 'mendoza', 'san-juan']));
    expect(ids(capas('s04'))).not.toContain('cordoba');
    expect(ids(capas('s04'))).not.toContain('sancti-spiritu');
    for (const id of ['s05', 's06', 'qc-autonomias', 's11', 's14', 's16', 'corte-1869']) {
      expect(ids(capas(id)), id).toEqual(expect.arrayContaining(['santiago-del-estero', 'cordoba', 'mendoza', 'buenos-aires', 'santa-fe', 'salta']));
    }
    expect(cities(capas('s02'))).toContain('sancti-spiritu:vigente');
    expect(cities(capas('qc-caboto'))).toContain('sancti-spiritu:transicion'); // 1526–1530: abandonado dentro del intervalo
  });

  it('El Barco I, II y III no quedan activos tras sus traslados: atenuados solo dentro de su secuencia y nunca después de 1553', () => {
    expect(cities(capas('qc-barco-ii'))).toContain('barco-i:transicion');
    expect(cities(capas('qc-santiago'))).toEqual(expect.arrayContaining(['barco-i:antecedente', 'barco-ii:antecedente', 'barco-iii:transicion']));
    expect(ids(capas('qc-santiago'))).not.toContain('santiago-del-estero'); // lo dibuja la capa de localizaciones, con el debate de 1553
    for (const e of entries) {
      if (e.kind !== 'scene' || ['s03', 'qc-barco-ii', 'qc-barco-iii', 'qc-santiago'].includes(e.sceneId)) continue;
      expect(ids(capas(e.sceneId)).filter((x) => x.startsWith('barco')), e.sceneId).toEqual([]);
    }
  });

  it('traslados con vigencia: Santa Fe (Cayastá → actual, 1651–1660) e Ibatín → La Toma (1685), con su arco esquemático solo en su escena', () => {
    const sf = capas('qc-santa-fe-traslado');
    expect(sf.ciudades.filter((c) => c.asentamiento === 'santa-fe').map((c) => `${c.rotulo}:${c.estado}`)).toEqual(['Santa Fe la Vieja:transicion', 'Santa Fe:vigente']);
    expect(sf.conexiones.map((c) => c.id)).toContain('traslado-santa-fe');
    expect(capas('s05').ciudades.filter((c) => c.asentamiento === 'santa-fe').map((c) => c.rotulo)).toEqual(['Santa Fe']);
    expect(capas('qc-cordoba').conexiones.map((c) => c.id)).not.toContain('traslado-santa-fe'); // el acontecimiento de 1573 la registra, pero es futura
    expect(capas('qc-cordoba').ciudades.find((c) => c.asentamiento === 'san-miguel-de-tucuman')!.rotulo).toBe('San Miguel (Ibatín)');
    expect(capas('s05').ciudades.find((c) => c.asentamiento === 'san-miguel-de-tucuman')!.rotulo).toBe('San Miguel de Tucumán');
    expect(capas('qc-ibatin-traslado').conexiones.map((c) => c.id)).toContain('traslado-san-miguel');
  });

  // E19 tanda 2: La Rioja tiene punto de referencia contemporánea (Georef): su vínculo de red se dibuja como los demás (nodo vigente desde 1591).
  it('red de ciudades del Tucumán (Santiago «Madre de Ciudades»): vínculos sin expedición, solo en su ventana; La Rioja con su referencia actual', () => {
    const r = capas('qc-red-norte');
    const red = r.conexiones.filter((c) => c.tipo === 'vinculo_red');
    expect(red.map((c) => c.id).sort()).toEqual(['red-tucuman-cordoba', 'red-tucuman-ibatin', 'red-tucuman-jujuy', 'red-tucuman-la-rioja', 'red-tucuman-salta']);
    expect(red.every((c) => c.rotuloOrigen === 'Santiago del Estero')).toBe(true);
    expect(red.find((c) => c.id === 'red-tucuman-salta')!.enfasis).toBe('escena');
    expect(red.find((c) => c.id === 'red-tucuman-cordoba')!.enfasis).toBe('red');
    expect(doc.conexiones.filter((c) => c.tipo === 'vinculo_red').every((c) => /no prueba que la expedición/.test(c.advertencia))).toBe(true);
    expect(r.sinUbicar.map((s) => s.nombre).join(' ')).not.toMatch(/La Rioja/);
    expect(capas('s04').conexiones).toEqual([]);
    expect(capas('qc-gobernaciones').conexiones.filter((c) => c.tipo === 'vinculo_red')).toEqual([]);
    // la secuencia del Barco no se dibuja como trayecto (sitios desconocidos)
    expect(capas('qc-santiago').conexiones).toEqual([]);
  });

  it('organizaciones de época: solo en su vigencia, ancladas en su sede; las sin fin registrado solo donde la escena las nombra', () => {
    const rev = capas('qc-provincias-revolucion').organizaciones.map((o) => o.entidad);
    expect(rev).toEqual(expect.arrayContaining(['6S:E-I-CBA', '6S:E-CUYO1813', '6S:E-I-BA', '6S:E-CORR', '6S:E-TUC1814']));
    expect(capas('s11').organizaciones.map((o) => o.entidad)).not.toContain('6S:E-I-CBA'); // extinguida en 1820
    expect(capas('s05').organizaciones.map((o) => o.entidad)).toContain('6S:E-VRP'); // la escena lo nombra
    // E19 tanda 2: el Virreinato está documentado desde 1776-08-01 (fin desconocido) y su SEDE en Buenos Aires hasta 1810-05-25 (H3/H4): se muestra
    // en toda escena cuya fecha cae en esa fase de sede, nombrada o no; después la sede es desconocida y no se extiende.
    for (const sc of scenes) {
      const entry = entries.find((e) => e.kind === 'scene' && e.sceneId === sc.id)!;
      const r = rangoDeSeleccion(entry, entries); // este ayudante consulta el período de años de la escena (forma legada)
      const shown = capas(sc.id).organizaciones.some((o) => o.entidad === '6S:E-VRP');
      if (shown) expect(!!r && r.desde <= 1810 && r.hasta >= 1776, sc.id).toBe(true);
    }
    // E19: s07 consulta 1812 (su fecha de estado); el período 1810–1815 del ayudante legado incluye el cierre de la sede en 1810 (transición).
    expect(capasEnFecha(doc, { desde: 1812, hasta: 1812 }, contextoDeEscena(scenes.find((x) => x.id === 's07')!, null, { atribucion: false })).organizaciones.map((o) => o.entidad)).not.toContain('6S:E-VRP');
    // E19 tanda 2: la Gobernación del Tucumán tiene sede POSIBLE en Santiago (fase 1563–c. 1700, fuente terciaria): aro punteado, nunca documentada.
    expect(capas('qc-red-norte').organizaciones.filter((o) => o.entidad === '6S:E-TUC-COL').map((o) => o.sedeEstado)).toEqual(['posible']);
    expect(capas('qc-estados').organizaciones.map((o) => o.entidad)).toContain('6S:E-BA-EST');
    expect(capas('qc-estados').organizaciones.map((o) => o.entidad)).not.toContain('6S:E-BA'); // la fase la sustituye
    expect(capas('s11').organizaciones.map((o) => o.entidad)).toEqual(expect.arrayContaining(['6S:E-BA', '6S:E-BA-EST'])); // 1831–1853: ambas
    expect(capas('qc-intendencias').organizaciones.filter((o) => o.plan).map((o) => o.entidad).sort()).toEqual(['6S:E-PLAN-MZA', '6S:E-PLAN-TUC']);
  });

  it('desde 1862 (o con atribución reconstruida dibujada) las sedes ceden su lugar a la delimitación de grado A', () => {
    for (const id of ['qc-antes-censo', 's14', 's16', 'corte-1869']) {
      const c = capas(id);
      expect(c.organizaciones, id).toEqual([]);
      expect(c.cedidaAEstados).toBe(true);
    }
    expect(capas('qc-autonomias', { atribucion: true }).organizaciones).toEqual([]);
    expect(capas('qc-autonomias').organizaciones.length).toBeGreaterThan(0);
  });

  it('Malvinas: el hilo no recibe organizaciones continentales por error ni vínculos', () => {
    for (const id of ['s18', 'malvinas-02', 's19', 'malvinas-07', 's20']) {
      const c = capas(id);
      expect(c.conexiones, id).toEqual([]);
    }
  });

  it('el resultado depende solo de la selección: calcular en cualquier orden da lo mismo', () => {
    const order = ['s05', 's02', 'qc-red-norte', 's04', 'corte-1869', 's04', 's05'];
    const first = new Map<string, string>();
    for (const id of order) {
      const j = JSON.stringify(capas(id));
      if (first.has(id)) expect(j).toBe(first.get(id));
      else first.set(id, j);
    }
  });
});
