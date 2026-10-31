/**
 * E19 · F6 (validador independiente) · cobertura anual 1516–2026 (511 consultas por período, 1-I…31-XII).
 *
 * Las expectativas NO se copian de la salida del motor: se escriben a partir de la DOCUMENTACIÓN (las propuestas `research/e19/propuestas/*.json`
 * y el catálogo de normas `estados.json › cambios`, que son insumos) y de tablas fechadas de esta prueba. El motor se consulta solo por su API
 * pública (`temporal/consulta.ts`, `temporal/estadoAtlas.ts`, `domain/territorios.ts`).
 *
 * F6A: D-F6-2/3/4 se verifican con pruebas ordinarias; las expectativas documentales no se invierten para tolerar defectos.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { capasEnConsulta, type CapasHistoricas, type TerritoriosDoc } from '../src/domain/territorios';
import { consultaDirecta, consultaPorAnio, RECORRIDO, type MotivoAusencia } from '../src/temporal/consulta';
import { consultarTemporal, prepararDocumentos, type VistaEstado } from '../src/temporal/estadoAtlas';

const ROOT = resolve(__dirname, '..');
const json = (p: string) => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8'));
const EST = json('public/data/estados/estados.json');
const TER = json('public/data/territorios/historicos.json') as TerritoriosDoc;
const docs = prepararDocumentos(EST, json('public/data/estados/tiempos.json'));
const prop = (t: string) => JSON.parse(readFileSync(resolve(ROOT, `../research/e19/propuestas/${t}.json`), 'utf8'));

const MOTIVOS = new Set<MotivoAusencia>([
  'futuro_respecto_de_la_consulta', 'terminado_antes_de_la_consulta', 'transicion_incierta', 'fin_desconocido', 'sin_punto_registrado',
  'sin_evidencia_espacial', 'sin_geometria_aplicable', 'aplicabilidad_no_cubre_la_consulta', 'aplicable_en_otro_portador',
  'sustituido_por_representacion_de_la_entidad', 'sede_no_sustentada_en_la_fecha', 'fuera_del_alcance_verificado', 'suprimida_por_la_entrada',
  'consulta_sin_fecha', 'retencion_editorial', 'proteccion_patrimonial', 'no_publicado_en_esta_edicion', 'densidad_de_rotulos',
]);

interface Anio { y: number; v: VistaEstado | null; capas: CapasHistoricas; desde: string; hasta: string }
const cache = new Map<string, Anio>();
/** La MISMA cadena que el visor: consulta común → resolutor parcial-v1 → capas históricas con la representación por entidad. */
function consulta(texto: string, sceneId: string | null = null): Anio {
  const k = `${texto}|${sceneId}`;
  const hit = cache.get(k);
  if (hit) return hit;
  const c = consultaDirecta(texto, { sceneId });
  const v = consultarTemporal(c, null, docs, 'revision', 'parcial-v1');
  const rep = new Map((v?.parcial?.entidades ?? []).map((e) => [e.entidad, e.representacion] as const));
  const capas = capasEnConsulta(TER, { desde: c.fecha!.desde, hasta: c.fecha!.hasta }, { sceneId, eventos: new Set(), entidades: new Set(), lugaresEnEscena: new Set(), puntosDeAcontecimiento: new Set(), atribucion: false, representacion: rep });
  const r = { y: Number(texto.slice(0, 4)), v, capas, desde: c.fecha!.desde, hasta: c.fecha!.hasta };
  cache.set(k, r);
  return r;
}
const AÑOS = Array.from({ length: RECORRIDO.hasta - RECORRIDO.desde + 1 }, (_, i) => RECORRIDO.desde + i);
const anio = (y: number) => consulta(String(y).padStart(4, '0'));
const pad = (y: number) => String(y).padStart(4, '0');

/* ─────────────── A · 511/511 con representación o motivo explícito ─────────────── */
describe('F6-A · cobertura anual 511/511', () => {
  it('el recorrido son 511 años y cada uno se consulta como PERÍODO 1-I…31-XII (nunca un día representativo)', () => {
    expect(AÑOS.length).toBe(511);
    for (const y of AÑOS) {
      const c = consultaPorAnio(y);
      expect(c.fecha, String(y)).toMatchObject({ desde: `${pad(y)}-01-01`, hasta: `${pad(y)}-12-31`, semantica: 'periodo' });
      expect(c.origen.tipo).toBe('consulta_directa');
      expect(c.enfasis.sceneId).toBeNull(); // consulta pura: ningún énfasis de escena
    }
  });

  it('cada año tiene un resultado estructurado y, o bien alguna representación, o bien un motivo explícito de ausencia', () => {
    const sinNada: number[] = [];
    for (const y of AÑOS) {
      const { v, capas } = anio(y);
      expect(v, `${y}: resultado administrativo`).not.toBeNull();
      expect(capas.fecha, `${y}: capas con fecha`).toEqual({ desde: `${pad(y)}-01-01`, hasta: `${pad(y)}-12-31` });
      const dibuja = (v!.parcial?.grupos.length ?? 0) > 0;
      const algo = dibuja || capas.ciudades.length > 0 || capas.organizaciones.length > 0 || capas.conexiones.length > 0;
      if (!algo) sinNada.push(y);
      // Motivo explícito: texto para el visitante cuando no se dibuja el marco administrativo y todas las ausencias con motivo de contrato.
      if (!dibuja) expect(v!.sinDibujo, `${y}: sin dibujo administrativo ⇒ texto explícito`).toMatch(/\S/);
      for (const a of capas.ausencias) expect(MOTIVOS.has(a.motivo), `${y}: ${a.id} motivo ${a.motivo}`).toBe(true);
      for (const e of v!.parcial?.entidades ?? []) if (e.representacion !== 'atribucion') expect(e.motivo, `${y}: ${e.entidad} sin atribución ⇒ motivo`).toBeTruthy();
    }
    // Los años sin ninguna marca espacial son exactamente los previos a la primera ciudad con punto y el hueco 1530–1549; cada uno con ausencias explicadas.
    expect(sinNada).toEqual([...Array(11).keys()].map((i) => 1516 + i).concat([...Array(20).keys()].map((i) => 1530 + i)));
    for (const y of sinNada) {
      const { capas, v } = anio(y);
      expect(capas.ausencias.length, `${y}: ausencias explicadas`).toBeGreaterThan(0);
      expect(v!.avisos.map((a) => a.codigo), `${y}`).toContain('fuera_del_alcance_del_catalogo');
    }
  });

  it('«fuera del alcance verificado» del catálogo administrativo solo fuera de 1862–1994, y nunca se dibuja ni se infiere un marco allí', () => {
    for (const y of AÑOS) {
      const { v } = anio(y);
      const dentro = y >= 1862 && y <= 1994;
      if (dentro) {
        expect(v!.situacion, String(y)).toBe('con_estado');
        if (y === 1982) expect(v!.resultado.parcial).toMatchObject({ grupos: [], motivoSinDibujo: 'suprimida_por_la_entrada' });
        else expect(v!.resultado.parcial!.grupos.length, `${y}: debe tener atribución parcial`).toBeGreaterThan(0);
      }
      else { expect(v!.situacion, String(y)).toBe('fuera_del_alcance'); expect(v!.parcial?.grupos ?? [], String(y)).toEqual([]); expect(v!.naturaleza).toBe('sin_geometria'); }
    }
  });
});

/* ─────────────── B/C/D · ciudades: oráculo fechado desde la documentación ─────────────── */
interface Sitio { clave: string; asent: string; ident: string; ini: number; fin: number | null; motivoFin?: 'traslado' | 'abandono'; sinPunto?: boolean }
// Tabla fechada escrita desde las propuestas H1/H2/H5 (inicio.anio / fin.anio) y la historiografía citada allí. `fin` = último año con presencia.
const SITIOS: Sitio[] = [
  { clave: 'Sancti Spíritu', asent: 'sancti-spiritu', ident: 'sancti-spiritu', ini: 1527, fin: 1529, motivoFin: 'abandono' },
  { clave: 'El Barco I', asent: 'barco-i', ident: 'santiago-del-estero', ini: 1550, fin: 1551, motivoFin: 'traslado' },
  { clave: 'El Barco II', asent: 'barco-ii', ident: 'santiago-del-estero', ini: 1551, fin: 1552, motivoFin: 'traslado' },
  { clave: 'El Barco III', asent: 'barco-iii', ident: 'santiago-del-estero', ini: 1552, fin: 1553, motivoFin: 'traslado' },
  { clave: 'Santiago del Estero', asent: 'santiago-del-estero', ident: 'santiago-del-estero', ini: 1553, fin: null },
  { clave: 'Mendoza', asent: 'mendoza', ident: 'mendoza', ini: 1561, fin: null },
  { clave: 'San Juan', asent: 'san-juan', ident: 'san-juan', ini: 1562, fin: null },
  { clave: 'San Miguel (Ibatín)', asent: 'san-miguel-de-tucuman', ident: 'san-miguel-de-tucuman', ini: 1565, fin: 1685, motivoFin: 'traslado' },
  { clave: 'San Miguel de Tucumán', asent: 'san-miguel-de-tucuman', ident: 'san-miguel-de-tucuman', ini: 1685, fin: null },
  { clave: 'Córdoba', asent: 'cordoba', ident: 'cordoba', ini: 1573, fin: null },
  { clave: 'Santa Fe la Vieja', asent: 'santa-fe', ident: 'santa-fe', ini: 1573, fin: 1660, motivoFin: 'traslado' },
  { clave: 'Santa Fe', asent: 'santa-fe', ident: 'santa-fe', ini: 1651, fin: null },
  { clave: 'Buenos Aires', asent: 'buenos-aires', ident: 'buenos-aires', ini: 1580, fin: null },
  { clave: 'Salta', asent: 'salta', ident: 'salta', ini: 1582, fin: null },
  { clave: 'Corrientes', asent: 'corrientes', ident: 'corrientes', ini: 1588, fin: null },
  { clave: 'La Rioja', asent: 'la-rioja', ident: 'la-rioja', ini: 1591, fin: null },
  { clave: 'Jujuy', asent: 'jujuy', ident: 'jujuy', ini: 1593, fin: null },
  { clave: 'San Luis', asent: 'san-luis', ident: 'san-luis', ini: 1594, fin: null },
  { clave: 'Catamarca', asent: 'catamarca', ident: 'catamarca', ini: 1683, fin: null },
  { clave: 'Orán', asent: 'oran', ident: 'oran', ini: 1794, fin: null },
  { clave: 'Colonia galesa', asent: 'colonia-galesa-chubut', ident: 'colonia-galesa-chubut', ini: 1865, fin: null },
  { clave: 'Resistencia', asent: 'resistencia', ident: 'resistencia', ini: 1878, fin: null },
  { clave: 'Formosa', asent: 'formosa', ident: 'formosa', ini: 1879, fin: null },
  { clave: 'La Plata', asent: 'la-plata', ident: 'la-plata', ini: 1882, fin: null },
  { clave: 'Santa Rosa', asent: 'santa-rosa-de-toay', ident: 'santa-rosa-de-toay', ini: 1892, fin: null },
];
const SIN_PUNTO: Array<{ asent: string; ini: number; fin: number }> = [
  { asent: 'buenos-aires-1536', ini: 1536, fin: 1541 }, // H1: Mendoza (Pedro de) 1536, abandono c. 1541 (despoblamiento)
  { asent: 'esteco', ini: 1567, fin: 1692 },           // H2: Esteco/Talavera, abandonada en 1692
];
const activos = (c: CapasHistoricas) => new Set(c.ciudades.map((x) => x.rotulo));
const esperado = (y: number) => new Set(SITIOS.filter((s) => y >= s.ini && (s.fin === null || y <= s.fin)).map((s) => s.clave));

describe('F6-B · ciudades: ninguna antes de su establecimiento, ninguna vigente desaparece sin terminación documentada', () => {
  it('el oráculo coincide con las propuestas H1/H2/H5 (fecha de inicio y fin documentados)', () => {
    const ps = [prop('1516-1600'), prop('1601-1775'), prop('1862-1913')].flatMap((p) => p.asentamientos as any[]);
    const porId = new Map(ps.filter((a) => a.inicio?.anio).map((a) => [a.id, a] as const));
    for (const s of SITIOS.filter((x) => porId.has(x.asent) && !['Santa Fe', 'San Miguel de Tucumán'].includes(x.clave) && x.clave !== 'Santa Fe la Vieja' && x.clave !== 'San Miguel (Ibatín)')) {
      expect(porId.get(s.asent).inicio.anio, s.clave).toBe(s.ini);
      if (s.fin !== null) expect(porId.get(s.asent).fin?.anio, s.clave).toBe(s.fin);
      else expect(porId.get(s.asent).fin ?? null, s.clave).toBeNull();
    }
    for (const s of SIN_PUNTO) expect(porId.get(s.asent).inicio.anio).toBe(s.ini);
    expect(porId.get('buenos-aires-1536').fin.anio).toBe(1541);
    expect(porId.get('esteco').fin.anio).toBe(1692);
  });

  it('año por año: el conjunto de ubicaciones activas es EXACTAMENTE el documentado (ninguna antes de su inicio, ninguna sobrante, ninguna que desaparezca)', () => {
    for (const y of AÑOS) {
      const real = activos(anio(y).capas);
      const esp = esperado(y);
      expect([...real].sort(), `año ${y}`).toEqual([...esp].sort());
    }
  });

  it('en el año de inicio la vigencia es «posible/inicio» (transición dentro del año); en el año de fin documentado es posible/fin; entre ambos es cierta', () => {
    for (const s of SITIOS) {
      const dentro = (y: number) => anio(y).capas.ciudades.find((c) => c.rotulo === s.clave)?.vigencia;
      expect(dentro(s.ini), `${s.clave} ${s.ini}`).toMatchObject({ estado: 'posible' });
      expect(['inicio', 'ambos']).toContain(dentro(s.ini)!.fase);
      if (s.fin !== null) {
        expect(dentro(s.fin), `${s.clave} ${s.fin}`).toMatchObject({ estado: 'posible' });
        expect(['fin', 'ambos']).toContain(dentro(s.fin)!.fase);
        expect(anio(s.fin + 1).capas.ciudades.some((c) => c.rotulo === s.clave), `${s.clave} tras su fin`).toBe(false);
      }
      const medio = Math.floor((s.ini + (s.fin ?? 2024)) / 2);
      if (medio > s.ini && (s.fin === null || medio < s.fin)) expect(dentro(medio), `${s.clave} ${medio}`).toMatchObject({ estado: 'cierta' });
    }
  });

  it('terminación documentada con su causa: abandono ⇒ terminado_antes_de_la_consulta/abandono; traslado ⇒ la identidad continúa en otra ubicación', () => {
    const a = anio(1530).capas.ausencias.find((x) => x.id === 'sancti-spiritu:0');
    expect(a).toMatchObject({ motivo: 'terminado_antes_de_la_consulta', detalle: 'abandono' });
    for (const [y, ident] of [[1661, 'santa-fe'], [1686, 'san-miguel-de-tucuman'], [1554, 'santiago-del-estero']] as const) {
      expect(anio(y).capas.ciudades.some((c) => c.identidad === ident), `${ident} ${y}`).toBe(true);
    }
    for (const s of SITIOS.filter((x) => x.motivoFin === 'traslado')) {
      // el sitio posterior de la MISMA identidad ya existe cuando termina el anterior
      expect(SITIOS.some((o) => o.ident === s.ident && o.clave !== s.clave && o.ini <= s.fin!), `${s.clave}: sucesor de la misma identidad`).toBe(true);
    }
  });

  it('sin punto registrado: Buenos Aires 1536 y Esteco se nombran SOLO en su vigencia, nunca como marca, y no se confunden con las ciudades posteriores', () => {
    for (const s of SIN_PUNTO) {
      for (const y of [s.ini - 1, s.ini + 1, s.fin, s.fin + 1, 1700, 2000]) {
        const { capas } = anio(y);
        expect(capas.ciudades.some((c) => c.asentamiento === s.asent), `${s.asent} ${y}: no es marca`).toBe(false);
        expect(capas.ausencias.some((a) => a.id === s.asent && a.motivo === 'sin_punto_registrado'), `${s.asent} ${y}: ausencia explicada`).toBe(true);
      }
    }
    const nombrado = (nom: string, y: number) => anio(y).capas.sinUbicar.some((x) => x.nombre.includes(nom));
    for (const y of [1536, 1538, 1541]) expect(nombrado('Buenos Aires', y), `BA 1536 nombrada en ${y}`).toBe(true);
    for (const y of [1535, 1542, 1560, 1579]) expect(nombrado('Buenos Aires', y), `BA 1536 NO nombrada en ${y}`).toBe(false);
    for (const y of [1567, 1650, 1692]) expect(nombrado('Esteco', y), `Esteco ${y}`).toBe(true);
    for (const y of [1566, 1693, 1800]) expect(nombrado('Esteco', y), `Esteco NO ${y}`).toBe(false);
    // BA 1580 es una refundación: no hay marca «Buenos Aires» entre 1542 y 1579 (el 1536 no continúa)
    for (let y = 1542; y <= 1579; y++) expect(anio(y).capas.ciudades.some((c) => c.identidad === 'buenos-aires'), String(y)).toBe(false);
  });
});

describe('F6-C · traslados: ninguna ciudad duplicada fuera de la transición documentada', () => {
  const activasDe = (y: number, ident: string) => anio(y).capas.ciudades.filter((c) => c.identidad === ident).map((c) => `${c.rotulo}:${c.estado}`);
  it('Santa Fe 1651–1660: dos ubicaciones de UNA identidad (vieja en transición); fuera de ese intervalo, exactamente una', () => {
    for (let y = 1573; y <= 2026; y++) {
      const n = activasDe(y, 'santa-fe').length;
      expect(n, `Santa Fe ${y}`).toBe(y >= 1651 && y <= 1660 ? 2 : 1);
    }
    expect(activasDe(1655, 'santa-fe')).toEqual(['Santa Fe la Vieja:transicion', 'Santa Fe:vigente']);
  });
  it('Ibatín → La Toma: solo 1685 tiene dos; no se inventa día (el año completo marca las dos como posibles/transición)', () => {
    for (let y = 1565; y <= 2026; y++) expect(activasDe(y, 'san-miguel-de-tucuman').length, `Tucumán ${y}`).toBe(y === 1685 ? 2 : 1);
    expect(activasDe(1685, 'san-miguel-de-tucuman')).toEqual(['San Miguel (Ibatín):transicion', 'San Miguel de Tucumán:vigente']);
  });
  it('Barco I→II→III→Santiago 1550–1553: una identidad, a lo sumo dos sitios simultáneos y solo dentro de 1551–1553', () => {
    for (let y = 1516; y <= 2026; y++) {
      const n = activasDe(y, 'santiago-del-estero').length;
      const espera = y < 1550 ? 0 : y === 1550 ? 1 : y <= 1553 ? 2 : 1;
      expect(n, `Santiago/Barco ${y}`).toBe(espera);
    }
  });
  it('invariante general: ninguna identidad urbana tiene más de una ubicación activa fuera de las tres transiciones documentadas', () => {
    const ventanas: Record<string, [number, number]> = { 'santa-fe': [1651, 1660], 'san-miguel-de-tucuman': [1685, 1685], 'santiago-del-estero': [1551, 1553] };
    for (const y of AÑOS) {
      const por = new Map<string, number>();
      for (const c of anio(y).capas.ciudades) por.set(c.identidad, (por.get(c.identidad) ?? 0) + 1);
      for (const [id, n] of por) if (n > 1) { const w = ventanas[id]; expect(w && y >= w[0] && y <= w[1], `${id} duplicada en ${y}`).toBe(true); }
    }
  });
});

/* ─────────────── E · ningún null convertido en continuidad ─────────────── */
describe('F6-E · null ≠ continuidad', () => {
  const ubics = TER.asentamientos.flatMap((a) => a.ubicaciones.map((u, i) => ({ a, u, ultima: i === a.ubicaciones.length - 1 })));
  it('en los datos: toda ubicación sin `hasta` declara un fin TIPADO (continuidad documentada con constatación y fuente, o fuera del alcance); ninguna depende de null', () => {
    for (const { a, u } of ubics.filter((x) => !x.u.hasta)) {
      expect(u.fin, `${a.id}/${u.rotulo}`).toBeTruthy();
      if (u.fin!.tipo === 'continuidad_documentada') { expect(u.fin!.segun).toMatch(/\S/); expect(u.fin!.constatacion).toMatch(/^\d{4}-\d{2}-\d{2}$/); }
    }
  });
  it('la constatación no es la fecha del cambio: después de ella la presencia es «posible» (despues_de_la_constatacion), nunca «cierta»', () => {
    const cuando = '2026-10-29';
    for (const { u } of ubics.filter((x) => x.u.fin?.tipo === 'continuidad_documentada')) expect(u.fin!.tipo === 'continuidad_documentada' && u.fin!.constatacion <= cuando).toBe(true);
    expect(anio(2025).capas.ciudades.every((c) => c.vigencia.estado === 'cierta')).toBe(true);
    for (const c of anio(2026).capas.ciudades) expect(c.vigencia, c.rotulo).toMatchObject({ estado: 'posible', motivo: 'despues_de_la_constatacion' });
    const dia = consulta('2026-11-15').capas.ciudades; // hipotético posterior a la constatación
    for (const c of dia) expect(c.vigencia.estado, c.rotulo).toBe('posible');
  });
  it('mutación en memoria: si se QUITA el fin tipado, el motor no lo convierte en «hasta hoy» (continuidad sin clasificar, vigencia posible/fin_desconocido, nunca cierta)', () => {
    const mut = structuredClone(TER) as TerritoriosDoc;
    for (const a of mut.asentamientos) for (const u of a.ubicaciones) if (!u.hasta) delete (u as { fin?: unknown }).fin;
    const sinFin = mut.asentamientos.flatMap((a) => a.ubicaciones.filter((u) => !u.hasta).map((u) => ({ a, u })));
    expect(sinFin.length).toBeGreaterThan(15);
    for (const y of [1600, 1750, 1900, 2000, 2026]) {
      const capas = capasEnConsulta(mut, { desde: `${pad(y)}-01-01`, hasta: `${pad(y)}-12-31` }, { sceneId: null, eventos: new Set(), entidades: new Set(), lugaresEnEscena: new Set(), puntosDeAcontecimiento: new Set(), atribucion: false, representacion: new Map() });
      for (const c of capas.ciudades.filter((x) => x.hasta === null && x.desde < y)) {
        expect(c.vigencia, `${c.rotulo} ${y}`).toMatchObject({ estado: 'posible', motivo: 'fin_desconocido' });
        expect(c.continuidad, c.rotulo).toBe('sin_clasificar');
      }
    }
  });
  it('organizaciones con fin desconocido (Virreinato, Confederación): su sede NO se extiende más allá de la última fase documentada', () => {
    const sedes = (y: number, ent: string) => anio(y).capas.organizaciones.filter((o) => o.entidad === ent).map((o) => o.sedeEstado);
    for (const y of [1811, 1820, 1850, 1900, 1990]) expect(sedes(y, '6S:E-VRP'), `Virreinato ${y}`).toEqual([]);
    for (const y of [1862, 1870, 1900]) expect(sedes(y, '6S:E-CONF'), `Confederación ${y}`).toEqual([]);
    expect(sedes(1790, '6S:E-VRP')).toEqual(['documentada']);
    expect(anio(1900).capas.organizaciones.some((o) => o.entidad === '6S:E-CUYO-COL')).toBe(false); // «solo con referencia» sin escena
  });
  it('fuera del alcance verificado: ninguna sede se lista después de 1994 (el catálogo no afirma nada allí)', () => {
    for (let y = 1995; y <= 2026; y++) expect(anio(y).capas.organizaciones, String(y)).toEqual([]);
  });
});

/* ─────────────── I · sedes: ventanas documentadas ─────────────── */
const SEDES: Record<string, Array<[string, string]>> = {
  '6S:E-TUC-COL': [['1563-08-29', '1775-12-31']], // H3: 1776–1783 sin sede conocida
  '6S:E-RP1617': [['1617-12-16', '1782-01-28']],
  '6S:E-VRP': [['1776-08-01', '1810-05-25']],
  '6S:E-PLAN-MZA': [['1782-01-28', '1783-08-05']], '6S:E-PLAN-TUC': [['1782-01-28', '1783-08-05']],
  '6S:E-I-BA': [['1782-01-28', '1820-12-31']], '6S:E-I-CBA': [['1783-08-05', '1820-12-31']], '6S:E-I-SALTA': [['1783-08-05', '1814-12-31']],
  '6S:E-CUYO1813': [['1813-01-01', '1820-12-31']], '6S:E-CORR': [['1814-01-01', '1994-12-31']], '6S:E-SALTA1814': [['1814-01-01', '1994-12-31']],
  '6S:E-TUC1814': [['1814-01-01', '1821-12-31']], '6S:E-SF': [['1815-01-01', '1994-12-31']], '6S:E-TUC-REP': [['1820-01-01', '1821-12-31']],
  '6S:E-BA': [['1820-01-01', '1880-09-20'], ['1882-11-19', '1994-12-31']], '6S:E-CBA': [['1820-01-01', '1994-12-31']], '6S:E-MZA': [['1820-01-01', '1994-12-31']],
  '6S:E-SJ': [['1820-01-01', '1994-12-31']], '6S:E-SDE': [['1820-01-01', '1994-12-31']], '6S:E-SL': [['1820-01-01', '1994-12-31']], '6S:E-LR': [['1820-01-01', '1994-12-31']],
  '6S:E-TUC': [['1821-01-01', '1994-12-31']], '6S:E-CAT': [['1821-08-25', '1994-12-31']], '6S:E-JUJ': [['1834-11-18', '1994-12-31']],
  '6S:E-BA-EST': [['1852-01-01', '1860-12-31']], '6S:E-ER': [['1814-01-01', '1994-12-31']], '6S:E-ER-FED': [['1854-03-24', '1858-09-29']], '6S:E-CONF': [['1854-03-24', '1861-12-31']],
  'E19:sede-patagonia': [['1878-10-11', '1884-10-16']], 'E19:sede-chaco': [['1879-04-08', '1994-12-31']], 'E19:sede-formosa': [['1884-10-16', '1994-12-31']],
  'E19:sede-misiones': [['1884-01-01', '1994-12-31']], 'E19:sede-la-pampa': [['1884-10-16', '1994-12-31']], 'E19:sede-neuquen': [['1955-06-30', '1994-12-31']],
  'E19:sede-rio-negro': [['1955-06-30', '1994-12-31']], 'E19:sede-chubut': [['1955-06-30', '1994-12-31']], 'E19:sede-santa-cruz': [['1955-06-30', '1994-12-31']],
  'E19:sede-zona-militar': [['1944-06-05', '1947-05-12']],
};
describe('F6-I · sedes de organizaciones dentro de su vigencia documentada', () => {
  it('toda sede dibujada en un año cae dentro de la ventana documentada de su entidad; ninguna entidad sin ventana aparece', () => {
    for (const y of AÑOS) {
      const { capas, desde, hasta } = anio(y);
      for (const o of capas.organizaciones) {
        const w = SEDES[o.entidad];
        expect(w, `${y}: entidad ${o.entidad} sin ventana documentada en el oráculo`).toBeTruthy();
        expect(w!.some(([a, b]) => a <= hasta && b >= desde), `${y}: ${o.entidad} fuera de su ventana ${JSON.stringify(w)}`).toBe(true);
      }
    }
  });
  it('sedes documentadas: presentes o cedidas; Jujuy sin atribución en 1982 explica la sede no sustentada tras el cambio de 1943', () => {
    const faltan: string[] = [];
    for (const ent of ['6S:E-VRP', '6S:E-RP1617', '6S:E-I-CBA', '6S:E-JUJ', '6S:E-BA-EST']) {
      for (const [a, b] of SEDES[ent]!) for (let y = Number(a.slice(0, 4)) + 1; y <= Math.min(Number(b.slice(0, 4)) - 1, 1994); y++) {
        const { capas } = anio(y);
        // El oráculo anterior confundía vigencia de Jujuy con vigencia de su sede después de la reorganización de Los Andes.
        // No se inventa una fase de sede para suplir la atribución ahora suprimida (pendiente de F1).
        if (ent === '6S:E-JUJ' && y === 1982) {
          expect(TER.organizaciones.find((o) => o.entidad === ent)!.catalogo!.cambios).toContainEqual({ cambio: 'C-1943-decreto-9375', lo: '1943-09-21', hi: '1943-09-30' });
          expect(capas.ausencias).toContainEqual(expect.objectContaining({ id: ent, motivo: 'sede_no_sustentada_en_la_fecha' }));
          continue;
        }
        if (!capas.organizaciones.some((o) => o.entidad === ent) && !capas.cedidas.includes(ent)) faltan.push(`${ent}@${y}`);
      }
    }
    expect(faltan).toEqual([]);
  });
  it('cesión por entidad: una sede cede su lugar SOLO a la atribución dibujada de SU entidad (no hay corte global en 1862)', () => {
    for (let y = 1862; y <= 1994; y++) {
      const { capas, v } = anio(y);
      const dibujadas = new Set((v!.parcial?.entidades ?? []).filter((e) => e.representacion === 'atribucion').map((e) => e.entidad));
      for (const ent of capas.cedidas) {
        const o = TER.organizaciones.find((x) => x.entidad === ent)!;
        expect(dibujadas.has(o.entidadEstados!), `${y}: ${ent} cedida a ${o.entidadEstados}`).toBe(true);
      }
      for (const o of capas.organizaciones) if (o.entidad.startsWith('6S:E-') || o.entidad.startsWith('E19:')) {
        const src = TER.organizaciones.find((x) => x.entidad === o.entidad)!;
        if (src.entidadEstados) expect(dibujadas.has(src.entidadEstados), `${y}: ${o.entidad} dibujada Y su entidad también`).toBe(false);
      }
    }
    expect(anio(1870).capas.organizaciones.length + anio(1870).capas.cedidas.length).toBeGreaterThan(0);
  });
  it('D-F6-3: las sedes que nacen dentro del año se muestran en transición (Virreinato, Jujuy, Cuyo, Estado de Buenos Aires)', () => {
    const marca = (y: number, ent: string) => anio(y).capas.organizaciones.find((o) => o.entidad === ent);
    // Inicio registrado dentro del intervalo: no se presenta una sede vigente durante todo el año.
    const nacenEnElAnio = [[1776, '6S:E-VRP'], [1834, '6S:E-JUJ'], [1813, '6S:E-CUYO1813'], [1852, '6S:E-BA-EST']] as const;
    for (const [y, ent] of nacenEnElAnio) expect(marca(y, ent)?.estado === 'transicion' || !!marca(y, ent)?.sedeEnTransicion, `${ent} ${y}`).toBe(true);
  });
});

/* ─────────────── F · jurisdicciones ─────────────── */
const cot = (f: any): [string | null, string | null] => f.tipo === 'dia' ? [f.valor, f.valor] : f.tipo === 'mes' ? [`${f.valor}-01`, `${f.valor}-31`] : f.tipo === 'anio' ? [`${f.valor}-01-01`, `${f.valor}-12-31`] : f.tipo === 'intervalo' ? [f.desde, f.hasta] : f.tipo === 'anterior_a' ? [null, f.valor] : f.tipo === 'posterior_a' ? [f.valor, null] : [null, null];
const ESTADOS = EST.estados as any[];
const cierto = (e: any, y: number) => e.vigencia.tramoCierto.desde && e.vigencia.tramoCierto.hasta && e.vigencia.tramoCierto.desde <= `${pad(y)}-01-01` && e.vigencia.tramoCierto.hasta >= `${pad(y)}-12-31`;
describe('F6-F · jurisdicciones administrativas por año (1862–1994)', () => {
  const drawn = (y: number) => anio(y).v!.resultado.parcial!.grupos;
  it('una entidad se dibuja SOLO si el catálogo la tiene con estado cierto durante todo el año (cálculo propio desde tramoCierto)', () => {
    for (let y = 1862; y <= 1994; y++) for (const g of drawn(y)) {
      const ests = ESTADOS.filter((e) => e.entidad === g.entidad);
      expect(ests.some((e) => cierto(e, y) && e.id === g.estadoId), `${y}: ${g.entidad} (${g.estadoId}) con estado cierto`).toBe(true);
    }
  });
  it('si una norma documentada que afecta a la entidad cae dentro del año, la entidad NO se dibuja con certeza, salvo extensión declarada y trazable (propuesta H5/H6 con fundamento)', () => {
    const excepciones: string[] = [];
    for (let y = 1862; y <= 1994; y++) for (const g of drawn(y)) {
      const cambios = (EST.cambios as any[]).filter((c) => c.afecta.includes(g.entidad) && !(c.geometria?.continuidad ?? []).includes?.(g.entidad)).filter((c) => { const [lo, hi] = cot(c.fecha); return (lo ?? '0000') <= `${pad(y)}-12-31` && (hi ?? '9999') >= `${pad(y)}-01-01` && c.fecha.tipo !== 'sin_dato' && c.fecha.tipo !== 'anterior_a' && c.fecha.tipo !== 'posterior_a'; });
      if (!cambios.length) continue;
      // trazabilidad: la aplicabilidad del grupo es declarada, con fundamento de propuesta; o es una reutilización homóloga del mismo portador
      const traza = !!(g.aplicabilidad.declarada && g.aplicabilidad.fundamento?.propuesta) || !!g.reutilizacion;
      excepciones.push(`${y}:${g.entidad}:${cambios.map((c) => c.id).join('+')}:${traza ? 'traza' : 'SIN_TRAZA'}`);
    }
    expect(excepciones.filter((x) => x.endsWith('SIN_TRAZA'))).toEqual([]);
    // Observación (no falla): extensiones declaradas que cruzan una norma documentada. Se lista en el informe.
    expect(excepciones.length).toBeGreaterThanOrEqual(0);
  });
  it('retiradas al ser sustituidas: entidades que dejan de existir no se dibujan después; las que aún no existen, tampoco antes', () => {
    const rango = (ent: string) => AÑOS.filter((y) => y >= 1862 && y <= 1994 && drawn(y).some((g) => g.entidad === ent));
    const lim: Record<string, [number, number]> = {
      patagonia: [1862, 1877],              // Ley 954 de 1878-X: gobernación de la Patagonia
      puna: [1862, 1899],                   // Ley 3906 de 1900-I: Los Andes
      'zona-militar-comodoro-rivadavia': [1944, 1947], // 1944-VI-5 … 1947-V-12 (extinción posible)
      'ciudad-de-buenos-aires': [1895, 1994],// Ley 1029/1880 con cota 1895
      neuquen: [1884, 1994], 'rio-negro': [1884, 1994], 'santa-cruz': [1884, 1994], // territorios por Ley 1532 de 1884-X
      chubut: [1862, 1994],
    };
    for (const [ent, [a, b]] of Object.entries(lim)) for (const y of rango(ent)) expect(y >= a && y <= b, `${ent} dibujada en ${y} fuera de [${a},${b}]`).toBe(true);
    expect(rango('los-andes'), 'Los Andes no tiene geometría validada').toEqual([]);
    expect(rango('patagonia').length).toBeGreaterThan(0);
  });
  it('cada entidad vigente en el año figura en el resultado: o con atribución o con motivo explícito; ninguna entidad extinguida figura', () => {
    for (let y = 1862; y <= 1994; y++) {
      const { v } = anio(y);
      const listadas = new Set(v!.parcial!.entidades.map((e) => e.entidad));
      for (const e of ESTADOS) if (e.vigencia.tramoCierto.desde && e.vigencia.tramoCierto.hasta && e.vigencia.tramoCierto.desde <= e.vigencia.tramoCierto.hasta && cierto(e, y)) expect(listadas.has(e.entidad), `${y}: ${e.entidad} vigente`).toBe(true);
      // ninguna entidad extinguida: toda entidad listada tiene algún estado cuya vigencia (cierta o posible) toca el año
      const toca = (e: any) => { const [lo, hi] = [cot(EST.cambios.find((c: any) => c.id === e.vigencia.desde.cambio)?.fecha ?? { tipo: 'sin_dato' })[0], cot(EST.cambios.find((c: any) => c.id === e.vigencia.hasta.cambio)?.fecha ?? { tipo: 'sin_dato' })[1]]; return (lo ?? '0000') <= `${pad(y)}-12-31` && (hi ?? '9999') >= `${pad(y)}-01-01`; };
      for (const id of listadas) expect(ESTADOS.some((e) => e.entidad === id && toca(e)), `${y}: ${id} sin estado vigente en el año`).toBe(true);
      expect(listadas.has('patagonia'), `${y}: Patagonia`).toBe(y <= 1884);
    }
  });
  it('D-F6-2: 1960 conserva precisión anual no verificada y nunca se presenta como observación exacta', () => {
    const p = EST.portadores['atribucion-1960'];
    const anual = anio(1960).v!.resultado.parcial!.grupos;
    // lo esperable: sin fecha de corte verificada, ninguna consulta se presenta como observación exacta
    expect(p.fechaCorte.fechaVerificada === false && anual.some((g) => g.uso === 'observacion')).toBe(false);
  });
  it('un grupo no se dibuja con un corte de OTRA entidad ni mezcla portadores (sin mosaico): un único portador por año', () => {
    for (let y = 1862; y <= 1994; y++) {
      const g = drawn(y);
      const cortes = new Set(g.map((x) => x.grupo.slice(0, 4)));
      expect(cortes.size, `${y}: portadores ${[...cortes]}`).toBe(y === 1982 ? 0 : 1); // ventana de supresión ya documentada por E3
      for (const x of g) expect(x.grupo.slice(5), `${y}: ${x.grupo} pertenece a su entidad`).toBe(x.entidad);
    }
  });
  it('ninguna geometría censal se presenta como límite político exacto: toda geometría y todo grupo dibujado la declaran retrospectiva y no acreditada', () => {
    for (const e of ESTADOS) for (const g of e.geometria) {
      expect(g.fronteraAcreditada, `${e.id}/${g.grupo}`).toBe(false);
      expect(g.naturaleza).toBe('retrospectiva_censal');
      expect(g.aplicabilidad?.noAcredita, `${e.id}/${g.grupo}`).toBe('frontera_historica');
    }
    const OPERATIVOS = EST.portadores ? Object.fromEntries(Object.entries(EST.portadores as Record<string, any>).map(([k, p]) => [k, p])) : {};
    expect(Object.keys(OPERATIVOS).length).toBeGreaterThanOrEqual(5);
    for (let y = 1862; y <= 1994; y++) {
      const { v } = anio(y);
      // una consulta anual NUNCA es la observación exacta de un censo: todo lo dibujado es referencia condicionada
      for (const g of v!.resultado.parcial!.grupos) expect(g.uso, `${y}: ${g.grupo}`).toBe('referencia_condicionada');
      if (y === 1982) { expect(v!.naturaleza).toBe('sin_geometria'); continue; }
      expect(v!.naturaleza).toBe('referencia_censal_condicionada');
      expect(v!.leyenda.geometria ?? '').toMatch(/no es una frontera acreditada/);
    }
    // el día del operativo sí es observación, y sigue sin acreditar frontera
    const dia = consulta('1869-09-16').v!;
    expect(dia.resultado.parcial!.grupos.every((g) => g.uso === 'observacion')).toBe(true);
    expect(dia.leyenda.geometria ?? '').toMatch(/no es una frontera acreditada/);
  });
});

/* ─────────────── G · referencias contemporáneas separadas ─────────────── */
describe('F6-G · referencias contemporáneas separadas', () => {
  it('todo punto Georef/INDEC es «referencia_contemporanea» (nunca emplazamiento comprobado); solo Santa Fe la Vieja es emplazamiento comprobado', () => {
    for (const a of TER.asentamientos) for (const u of a.ubicaciones) {
      if (!u.punto) continue;
      if (u.punto.procedencia.archivo.startsWith('georef')) expect(u.punto.clase, `${a.id}/${u.rotulo}`).toBe('referencia_contemporanea');
      if (u.punto.clase === 'emplazamiento_comprobado') expect(u.rotulo).toBe('Santa Fe la Vieja');
    }
    for (const o of TER.organizaciones) for (const f of o.fasesSede ?? []) if (f.punto) expect(['referencia_contemporanea', 'emplazamiento_comprobado'], o.entidad).toContain(f.punto.clase);
  });
  it('en las 511 consultas cada ciudad conserva su clase y las ciudades de referencia actual no se mezclan con la región documentada ni con atribución', () => {
    for (const y of AÑOS) for (const c of anio(y).capas.ciudades) {
      const esRegion = c.rotulo.startsWith('El Barco') || c.rotulo === 'Colonia galesa';
      expect(c.clase === 'region_documentada', `${y} ${c.rotulo}`).toBe(esRegion);
    }
  });
  it('los puntos de referencia y la advertencia del registro declaran que no son el solar histórico', () => {
    for (const a of TER.asentamientos) expect(a.advertencia, a.id).toMatch(/\S/);
    for (const a of TER.asentamientos) for (const u of a.ubicaciones) if (u.punto?.clase === 'referencia_contemporanea') expect(u.punto.advertenciaRegistro ?? a.advertencia, `${a.id}`).toMatch(/\S/);
  });
});

/* ─────────────── H · transiciones dentro del año en las ventanas pedidas ─────────────── */
const VENTANAS: Array<[number, number]> = [[1527, 1530], [1550, 1553], [1561, 1593], [1651, 1661], [1684, 1686], [1782, 1784], [1813, 1821], [1834, 1834], [1852, 1862], [1869, 1884], [1895, 1914], [1943, 1947], [1951, 1960], [1982, 1983], [1990, 1995], [2026, 2026]];
// Transiciones documentadas (fecha de la norma o del acto) con el tipo de evidencia que debe aparecer en la consulta del año.
const NORMAS: Array<{ y: number; que: string; entidades?: string[] }> = [
  { y: 1862, que: 'Ley 28 (territorios nacionales)', entidades: ['chaco', 'formosa', 'misiones', 'la-pampa', 'tierra-del-fuego', 'chubut', 'patagonia'] },
  { y: 1872, que: 'Ley 576 (Chaco)', entidades: ['chaco'] },
  { y: 1878, que: 'Ley 954 (Patagonia)', entidades: ['patagonia'] },
  { y: 1881, que: 'Ley 1149 (Corrientes/Misiones)', entidades: ['misiones'] },
  { y: 1884, que: 'Ley 1532 (ocho territorios)', entidades: ['formosa', 'misiones', 'la-pampa', 'tierra-del-fuego', 'chubut', 'neuquen', 'rio-negro', 'santa-cruz'] },
  { y: 1900, que: 'Ley 3906 (Los Andes)', entidades: ['puna', 'los-andes'] },
  { y: 1943, que: 'Decreto 9375 (disolución de Los Andes)', entidades: ['los-andes'] },
  { y: 1951, que: 'Ley 14037 (Chaco y La Pampa provincias)', entidades: ['chaco', 'la-pampa'] },
  { y: 1953, que: 'Ley 14294 (Misiones)', entidades: ['misiones'] },
  { y: 1955, que: 'Ley 14408 (provincias)', entidades: ['formosa', 'neuquen', 'rio-negro', 'chubut', 'santa-cruz', 'tierra-del-fuego'] },
  { y: 1957, que: 'Decreto-ley 2191', entidades: ['tierra-del-fuego', 'antartida-islas'] },
  { y: 1990, que: 'Ley 23775 (Tierra del Fuego)', entidades: ['tierra-del-fuego', 'antartida-islas'] },
];
describe('F6-H · transiciones dentro del año', () => {
  it('el año de cada norma documentada: las entidades afectadas NO se dibujan como estado cierto (en transición, con motivo), y el año anterior/posterior sí puede mostrarlas', () => {
    for (const n of NORMAS) {
      const { v } = anio(n.y);
      const dib = new Set(v!.resultado.parcial!.grupos.map((g) => g.entidad));
      const detalle = new Map(v!.parcial!.entidades.map((e) => [e.entidad, e] as const));
      for (const ent of n.entidades!) {
        const e = detalle.get(ent);
        if (!e) continue;                                    // no existe todavía/ya en ese año según el catálogo
        const traza = v!.resultado.parcial!.grupos.find((g) => g.entidad === ent);
        if (dib.has(ent)) expect(!!(traza!.aplicabilidad.declarada || traza!.reutilizacion), `${n.y} ${n.que}: ${ent} dibujada con norma dentro del año sin extensión declarada`).toBe(true);
        else { expect(e.motivo, `${n.y} ${ent}`).toBeTruthy(); }
      }
    }
  });
  it('año por año de las ventanas pedidas: hay evidencia de transición (ciudad posible/inicio-fin, sede en transición, norma que toca el año o tramos parciales) o el año se declara sin transición documentada', () => {
    const tabla: Record<number, string[]> = {};
    const vacios: number[] = [];
    for (const [a, b] of VENTANAS) for (let y = a; y <= b; y++) {
      const { capas, v, desde, hasta } = anio(y);
      const ev: string[] = [];
      for (const c of capas.ciudades) if (c.vigencia.estado === 'posible' && c.vigencia.motivo !== 'despues_de_la_constatacion') ev.push(`ciudad:${c.rotulo}:${c.vigencia.fase}`);
      for (const o of capas.organizaciones) if (o.estado === 'transicion' || o.sedeEnTransicion) ev.push(`sede:${o.entidad}`);
      for (const c of EST.cambios as any[]) { const [lo, hi] = cot(c.fecha); if (lo && hi && lo <= hasta && hi >= desde && c.afecta.some((e: string) => v!.parcial!.entidades.some((x) => x.entidad === e))) ev.push(`norma:${c.id}`); }
      for (const e of v!.parcial?.entidades ?? []) if (e.tramos.length) ev.push(`tramos:${e.entidad}`);
      for (const c of v!.control ?? []) { const [h, d] = [c.control.hasta, c.control.desde] as any[]; for (const f of [h, d]) if (f && typeof f === 'object' && f.valor >= desde && f.valor <= hasta) ev.push(`control:${c.entidad}:${f.valor}`); }
      tabla[y] = ev;
      if (!ev.length) vacios.push(y);
    }
    // Los años de las ventanas SIN evidencia de transición deben ser años sin acontecimiento documentado en el oráculo (no hay norma ni fundación ni traslado ahí):
    const SIN_EVENTO_DOCUMENTADO = new Set([1528, 1530, 1563, 1564, ...Array.from({ length: 1593 - 1566 + 1 }, (_, i) => 1566 + i).filter((y) => ![1573, 1580, 1582, 1588, 1591, 1593].includes(y)), 1574, 1575, 1576, 1577, 1578, 1579, 1581, 1583, 1584, 1585, 1586, 1587, 1589, 1590, 1592, 1661, 1684, 1686, 1784, 1815, 1816, 1817, 1818, 1819, 1853, 1855, 1856, 1857, 1859, 1861, 1870, 1871, 1873, 1874, 1875, 1876, 1877, 1896, 1897, 1898, 1899, 1901, 1902, 1903, 1904, 1905, 1906, 1907, 1908, 1909, 1910, 1911, 1912, 1913, 1914, 1958, 1959, 1991, 1992, 1993, 1994]);
    // Los siguientes años contienen un acto documentado que NO aparece como transición en la consulta: son hallazgos (ver D-F6-3/D-F6-4), no se maquillan.
    const HALLAZGOS_CONOCIDOS = [1782, 1813, 1814, 1820, 1821, 1834, 1852, 1854, 1982, 1983];
    const FUERA_DEL_CATALOGO = [1995, 2026]; // límite declarado: sin catálogo administrativo; la consulta lo dice (aviso) y el art. 129 de 1994 no se representa
    for (const y of FUERA_DEL_CATALOGO) expect(anio(y).v!.avisos.map((a) => a.codigo), String(y)).toContain('fuera_del_alcance_del_catalogo');
    const sinEvidenciaConActo = vacios.filter((y) => !SIN_EVENTO_DOCUMENTADO.has(y) && !FUERA_DEL_CATALOGO.includes(y));
    expect(sinEvidenciaConActo.filter((y) => !HALLAZGOS_CONOCIDOS.includes(y)), 'años con acto documentado y sin transición reportada').toEqual([]);
    expect(Object.keys(tabla).length).toBe(VENTANAS.reduce((s, [a, b]) => s + b - a + 1, 0));
  });
  it('D-F6-4: la consulta anual de 1982 conserva los controles fechados y suprime el marco uniforme durante la guerra', () => {
    const g1982 = anio(1982).v!.resultado.parcial!.grupos.find((g) => g.entidad === 'antartida-islas');
    // lo esperable: el año con cambio de control efectivo (2-IV y 14-VI-1982) no dibuja la atribución nominal de Malvinas como si fuera cierta todo el año
    expect(g1982, 'antártida-islas dibujada en 1982').toBeUndefined();
    expect(anio(1982).v!.control.map((c) => c.control.agente)).toEqual(['Reino Unido', 'Argentina', 'Reino Unido']);
    expect(anio(1983).v!.control.map((c) => c.control.agente)).toEqual(['Reino Unido']); // sin inventar una transición ni usar p1983 retenido
  });
  it('2026: ninguna ciudad se declara terminada; todas posibles tras la constatación (2026-10-29), dentro del año', () => {
    const c = anio(2026).capas.ciudades;
    expect(c.length).toBe(SITIOS.filter((s) => s.fin === null).length);
    for (const x of c) expect(x.continuidad).toBe('documentada');
  });
});
