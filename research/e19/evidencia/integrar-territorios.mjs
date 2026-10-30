/**
 * E19 · tanda 2 · Integra en `frontend/content/territorios-historicos.base.json › e19` lo ADOPTADO de las seis propuestas H1–H6 (puntos de
 * referencia contemporánea, ciudades y ubicaciones con extremos tipados, sedes por fases, acontecimientos BT y esquemas FC por dato).
 * No edita las propuestas; copia sus valores (coordenadas, fechas, precisión, fuentes) y deja la cita `segun: { propuesta, registro, campo }`, que el
 * generador `build-territorios-historicos.mjs` vuelve a comprobar contra la propuesta. Decisiones (sí/no y por qué): research/e19/DECISIONES-INTEGRACION.md.
 * Uso: node research/e19/evidencia/integrar-territorios.mjs [--check]
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../../..');
const BASE = resolve(ROOT, 'frontend/content/territorios-historicos.base.json');
const P = Object.fromEntries(['1516-1600', '1601-1775', '1776-1809', '1810-1861', '1862-1913', '1914-2026']
  .map((t) => [t, JSON.parse(readFileSync(resolve(ROOT, `research/e19/propuestas/${t}.json`), 'utf8'))]));
const raw = readFileSync(BASE, 'utf8');
const base = JSON.parse(raw);

/* ── utilidades ── */
function buscarPunto(registro) { // primera aparición del registro (georef:…) con coordenadas en cualquier propuesta
  for (const [t, d] of Object.entries(P)) {
    let hit = null;
    const walk = (x) => { if (hit || !x || typeof x !== 'object') return; if (x.procedencia === registro && Number.isFinite(x.lon ?? x.longitud)) { hit = x; return; } Object.values(x).forEach(walk); };
    walk(d);
    if (hit) return { propuesta: t, lon: hit.lon ?? hit.longitud, lat: hit.lat ?? hit.latitud, advertencia: hit.advertencia ?? null };
  }
  throw new Error(`registro sin coordenadas en las propuestas: ${registro}`);
}
const asent = (t, id) => { const a = (P[t].asentamientos ?? []).find((x) => x.id === id); if (!a) throw new Error(`${t}: asentamiento ${id}`); return a; };
const fuentesDe = (a) => (a.fuentes ?? []).map((f) => (typeof f === 'string' ? f : `${f.ref}${f.lectura ? ` (${f.lectura})` : ''}`));

/* ── 1 · puntos de referencia contemporánea adoptados (Georef, INDEC, CC BY 4.0). Nunca solar: clase referencia_contemporanea. ── */
const GEOREF = {
  'la-rioja': 'georef:46014010', 'san-luis': 'georef:74056150', catamarca: 'georef:10049030', oran: 'georef:66126070',
  parana: 'georef:30084160', 'concepcion-del-uruguay': 'georef:30098040', 'la-plata': 'georef:06441030', resistencia: 'georef:22140060',
  formosa: 'georef:34014020', 'santa-rosa': 'georef:42021020', posadas: 'georef:54028030', viedma: 'georef:62007090',
  'general-acha': 'georef:42154040', neuquen: 'georef:58035070', rawson: 'georef:26077030', 'rio-gallegos': 'georef:78021040',
  'comodoro-rivadavia': 'georef:26021030',
};
const NOMBRES = { 'la-rioja': 'La Rioja', 'san-luis': 'San Luis', catamarca: 'San Fernando del Valle de Catamarca', oran: 'San Ramón de la Nueva Orán', parana: 'Paraná', 'concepcion-del-uruguay': 'Concepción del Uruguay', 'la-plata': 'La Plata', resistencia: 'Resistencia', formosa: 'Formosa', 'santa-rosa': 'Santa Rosa', posadas: 'Posadas', viedma: 'Viedma', 'general-acha': 'General Acha', neuquen: 'Neuquén', rawson: 'Rawson', 'rio-gallegos': 'Río Gallegos', 'comodoro-rivadavia': 'Comodoro Rivadavia' };
const puntos = {};
for (const [id, registro] of Object.entries(GEOREF)) {
  const p = buscarPunto(registro);
  puntos[id] = { nombre: NOMBRES[id], lon: p.lon, lat: p.lat, registro, clase: 'referencia_contemporanea', licencia: 'CC BY 4.0 (Servicio Georef, INDEC)', consulta: '2026-10-29',
    advertencia: `Centroide oficial actual de ${NOMBRES[id]} (Georef): referencia contemporánea; no es el solar fundacional ni la ubicación exacta de una sede.`, segun: { propuesta: p.propuesta, registro } };
}
// Colonia galesa: punto de rotulación existente del grupo 1869-chubut (región; no núcleo urbano).
const g1869 = JSON.parse(readFileSync(resolve(ROOT, 'frontend/public/data/geo/jurisdicciones/1869.json'), 'utf8')).features.find((f) => f.properties.id === '1869-chubut');
puntos['colonia-galesa'] = { nombre: 'Colonia galesa del Chubut', lon: g1869.properties.rotuloEn[0], lat: g1869.properties.rotuloEn[1], registro: 'geo/jurisdicciones/1869.json#1869-chubut.rotuloEn',
  clase: 'region_documentada', descripcionDocumental: 'Colonia galesa de 1865 en el valle inferior del Chubut, dentro del espacio patagónico, sin estatus jurisdiccional propio comprobado (limitación «colonia-chubut» de la tabla de atribuciones).',
  licencia: 'Elaboración del proyecto sobre la base censal (CC BY 2.5 AR declarada)', consulta: '2026-10-29', advertencia: 'Punto de rotulación de un grupo censal: marca la región de la colonia, no un núcleo urbano.', segun: { propuesta: '1862-1913', registro: 'colonia-galesa-chubut' } };

/* ── 2 · ciudades ── */
const fecha = (x, propuesta, registro, campo) => x && ({ anio: x.anio, ...(x.fecha ? { fecha: x.fecha } : {}), precision: x.precision, ...(x.motivo ? { motivo: x.motivo } : {}), segun: { propuesta, registro, campo } });
// Continuidad documentada: la propuesta declara `finEstado: continuidad_documentada` y la localidad actual consta en Georef (constatación: consulta 2026-10-29).
const continuidad = (propuesta, registro) => ({ tipo: 'continuidad_documentada', constatacion: '2026-10-29', segun: { propuesta, registro, campo: 'finEstado' }, nota: 'Continuidad de la identidad urbana declarada por la propuesta; la constatación es la consulta de la localidad actual (Georef). No acredita el sitio ni una continuidad material.' });
const ajustesAsentamientos = {};
for (const id of ['santiago-del-estero', 'mendoza', 'san-juan', 'san-miguel-de-tucuman', 'cordoba', 'santa-fe', 'buenos-aires', 'salta', 'corrientes', 'jujuy', 'la-rioja']) {
  const a = asent('1516-1600', id);
  if (a.finEstado !== 'continuidad_documentada') throw new Error(`${id}: H1 no declara continuidad documentada`);
  ajustesAsentamientos[id] = { finUltima: continuidad('1516-1600', id) };
}
ajustesAsentamientos['la-rioja'].agregarUbicacion = { rotulo: 'La Rioja', punto: 'la-rioja', desdeDeVigencia: true };
for (const b of ['barco-i', 'barco-ii', 'barco-iii']) ajustesAsentamientos[b] = { identidad: 'santiago-del-estero', continuidadIdentidad: 'debatida', segun: { propuesta: '1516-1600', registro: 'secuencias', campo: 'Barco I/II/III → Santiago' } };
ajustesAsentamientos['santiago-del-estero'].identidad = 'santiago-del-estero';
ajustesAsentamientos['santiago-del-estero'].continuidadIdentidad = 'debatida';
{ const a = asent('1516-1600', 'buenos-aires-1536'); ajustesAsentamientos['buenos-aires-1536'] = { finSinPunto: fecha(a.fin, '1516-1600', 'buenos-aires-1536', 'fin') }; }

const nuevos = [];
const nuevo = (propuesta, id, extra) => {
  const a = asent(propuesta, id);
  const ini = fecha(a.inicio, propuesta, id, 'inicio');
  const fin = a.fin ? { tipo: 'documentado', ...fecha(a.fin, propuesta, id, 'fin') } : a.finEstado === 'continuidad_documentada' || a.continuaHoy ? continuidad(propuesta, id) : { tipo: 'desconocido', motivo: `finEstado «${a.finEstado ?? 'sin dato'}» en la propuesta`, segun: { propuesta, registro: id, campo: 'finEstado' } };
  nuevos.push({ id: extra.id ?? id, nombre: extra.nombre, naturaleza: extra.naturaleza ?? 'ciudad', prioridad: extra.prioridad ?? 3, certeza: a.certeza ?? 'baja', fuentes: fuentesDe(a),
    origen: { propuesta, registro: id }, ubicaciones: extra.punto ? [{ rotulo: extra.rotulo ?? extra.nombre, desde: ini, fin, punto: extra.punto }] : [],
    ...(extra.punto ? {} : { sinPunto: extra.sinPunto, vigenciaSinPunto: { desde: ini, fin } }),
    advertencia: extra.advertencia ?? 'Punto de la localidad actual (referencia contemporánea), no el sitio fundacional.' });
};
nuevo('1516-1600', 'san-luis', { nombre: 'San Luis', punto: 'san-luis', advertencia: 'Año probable (1594, «aprox.» en la propuesta): no se convierte en día. Punto de la localidad actual.' });
nuevo('1601-1775', 'catamarca', { nombre: 'Catamarca', rotulo: 'Catamarca', punto: 'catamarca', advertencia: 'Año 1683; el 5-VII es un refinamiento conmemorativo sin acta consultada. Punto de la localidad actual.' });
nuevo('1601-1775', 'esteco', { nombre: 'Esteco', naturaleza: 'ciudad', sinPunto: 'Sin punto registrado ni sitio verificado: se nombra, no se ubica (H2).', advertencia: 'Ciudad efímera: 1567 según 6C (1566 en otras fuentes, no resuelto); destruida por el terremoto del 13-IX-1692.' });
nuevo('1776-1809', 'san-ramon-de-la-nueva-oran', { id: 'oran', nombre: 'San Ramón de la Nueva Orán', rotulo: 'Orán', punto: 'oran', prioridad: 4, advertencia: 'Año 1794 (día reportado sin cotejo). Punto de la localidad actual.' });
nuevo('1862-1913', 'la-plata', { nombre: 'La Plata', punto: 'la-plata', advertencia: 'Fundada el 19-XI-1882 (fuente secundaria). Punto de la localidad actual.' });
nuevo('1862-1913', 'resistencia', { nombre: 'Resistencia', punto: 'resistencia', prioridad: 4, advertencia: 'Inicio 2-II-1878 según fuente secundaria (certeza baja). Punto de la localidad actual.' });
nuevo('1862-1913', 'formosa', { nombre: 'Formosa', punto: 'formosa', prioridad: 4, advertencia: 'Inicio 8-IV-1879 según fuente secundaria (certeza baja). Punto de la localidad actual.' });
nuevo('1862-1913', 'santa-rosa-de-toay', { nombre: 'Santa Rosa', punto: 'santa-rosa', prioridad: 4, advertencia: 'Inicio 22-IV-1892 según fuente secundaria (certeza baja). Punto de la localidad actual.' });
nuevo('1862-1913', 'colonia-galesa-chubut', { nombre: 'Colonia galesa del Chubut', naturaleza: 'colonia', rotulo: 'Colonia galesa', punto: 'colonia-galesa', prioridad: 4, advertencia: 'Región de la colonia (1865), no un núcleo urbano ni una jurisdicción.' });

/* ── 3 · sedes por fases ── */
const S = (punto, desde, fin, estado, propuesta, registro, extra = {}) => ({ punto, desde, fin, estado, segun: { propuesta, registro, campo: 'sede' }, ...extra });
const doc = (x, precision) => ({ tipo: 'documentado', ...(x.length === 10 ? { fecha: x, anio: Number(x.slice(0, 4)) } : { anio: Number(x) }), precision: precision ?? (x.length === 10 ? 'dia' : 'anio') });
const ini = (x, precision) => ({ ...(x.length === 10 ? { fecha: x, anio: Number(x.slice(0, 4)) } : { anio: Number(x) }), precision: precision ?? (x.length === 10 ? 'dia' : 'anio') });
const FUERA = { tipo: 'fuera_del_alcance_verificado', limite: '1994-12-31', segun: 'alcance del catálogo de estados' };
const organizaciones = [
  { entidad: '6S:E-VRP', accion: 'ajustar', vigencia: { regla: 'documentada_fin_desconocido', inicio: ini('1776-08-01'), fin: { tipo: 'desconocido', motivo: 'La Revolución no extingue a la vez todas las dependencias (H4 #1)' } },
    fasesSede: [S({ fuente: 'camara', id: 'buenos-aires' }, ini('1776-08-01'), doc('1810-05-25'), 'documentada', '1810-1861', '6S:E-VRP')] },
  { entidad: '6S:E-TUC-COL', accion: 'ajustar', vigencia: { regla: 'documentada', inicio: ini('1563-08-29'), fin: doc('1783-08-05') },
    fasesSede: [
      S({ fuente: 'camara', id: 'santiago' }, ini('1563-08-29'), { tipo: 'documentado', anio: 1700, precision: 'aprox', nota: '«c. 1700» (fuente terciaria): extremo aproximado, no fecha' }, 'posible', '1601-1775', '6S:E-TUC-COL'),
      S({ fuente: 'camara', id: 'salta' }, ini('1700', 'aprox'), { tipo: 'fuera_del_alcance_verificado', limite: '1775-12-31', segun: 'H3: sede desconocida en 1776–1783; no extender Santiago ni Salta' }, 'posible', '1601-1775', '6S:E-TUC-COL'),
    ] },
  { entidad: '6S:E-RP1617', accion: 'ajustar', vigencia: { regla: 'documentada', inicio: ini('1617-12-16'), fin: doc('1782-01-28') },
    fasesSede: [S({ fuente: 'camara', id: 'buenos-aires' }, ini('1617-12-16'), doc('1782-01-28'), 'documentada', '1776-1809', '6S:E-RP1617')] },
  // Planes de 1782 e intendencias de 1783 con sus fechas de norma (H3): ninguna aparece antes de su acto.
  ...[['6S:E-PLAN-MZA', 'mendoza'], ['6S:E-PLAN-TUC', 'tucuman']].map(([ent, pt]) => ({ entidad: ent, accion: 'ajustar', vigencia: { regla: 'documentada', inicio: ini('1782-01-28'), fin: doc('1783-08-05') },
    fasesSede: [S({ fuente: 'camara', id: pt }, ini('1782-01-28'), doc('1783-08-05'), 'proyectada', '1776-1809', ent)] })),
  { entidad: '6S:E-I-CBA', accion: 'ajustar', vigencia: { regla: 'documentada', inicio: ini('1783-08-05'), fin: doc('1820') },
    fasesSede: [S({ fuente: 'camara', id: 'cordoba' }, ini('1783-08-05'), doc('1820'), 'documentada', '1776-1809', '6S:E-I-CBA')] },
  { entidad: '6S:E-I-SALTA', accion: 'ajustar', vigencia: { regla: 'documentada', inicio: ini('1783-08-05'), fin: { ...doc('1814-10-08'), motivo: 'traslado', nota: 'Transformación en Provincia de Salta con la misma sede (H4 decisión #3)' } },
    fasesSede: [S({ fuente: 'camara', id: 'salta' }, ini('1783-08-05'), doc('1814-10-08'), 'documentada', '1776-1809', '6S:E-I-SALTA')] },
  { entidad: '6S:E-BA', accion: 'ajustar',
    fasesSede: [
      S({ fuente: 'camara', id: 'buenos-aires' }, ini('1820'), { tipo: 'documentado', fecha: '1880-09-20', anio: 1880, hastaFecha: '1895-05-10', precision: 'intervalo', nota: 'Ley 1029: la cesión de la Legislatura no tiene fecha leída; cota superior del catálogo 1895-05-10' }, 'documentada', '1862-1913', 'buenos-aires'),
      S({ fuente: 'e19', id: 'la-plata' }, ini('1882-11-19'), FUERA, 'posible', '1862-1913', 'buenos-aires', { nota: 'Candidata (fuente secundaria): traslado de los poderes sin verificar' }),
    ] },
  { entidad: '6S:E-SL', accion: 'agregar', entidadEstados: 'san-luis', rotulo: 'Provincia de San Luis', nivel: 'provincia', prioridad: 3, vigencia: { regla: 'continua', inicio: ini('1820-02-26') },
    fasesSede: [S({ fuente: 'e19', id: 'san-luis' }, ini('1820-02-26'), FUERA, 'documentada', '1810-1861', '6S:E-SL')] },
  { entidad: '6S:E-LR', accion: 'agregar', entidadEstados: 'la-rioja', rotulo: 'Provincia de La Rioja', nivel: 'provincia', prioridad: 3, vigencia: { regla: 'continua', inicio: ini('1820-03-01') },
    fasesSede: [S({ fuente: 'e19', id: 'la-rioja' }, ini('1820-03-01'), FUERA, 'documentada', '1810-1861', '6S:E-LR')] },
  { entidad: '6S:E-CAT', accion: 'agregar', entidadEstados: 'catamarca', rotulo: 'Provincia de Catamarca', nivel: 'provincia', prioridad: 3, vigencia: { regla: 'continua', inicio: ini('1821-08-25') },
    fasesSede: [S({ fuente: 'e19', id: 'catamarca' }, ini('1821-08-25'), FUERA, 'documentada', '1810-1861', '6S:E-CAT')] },
  { entidad: '6S:E-ER', accion: 'agregar', entidadEstados: 'entre-rios', rotulo: 'Provincia de Entre Ríos', nivel: 'provincia', prioridad: 3, vigencia: { regla: 'continua', inicio: ini('1814-09-10') },
    fasesSede: [
      S({ fuente: 'e19', id: 'concepcion-del-uruguay' }, ini('1814-09-10'), doc('1854-03-24'), 'posible', '1810-1861', '6S:E-ER', { nota: 'Sede «según el decreto» de 1814; su continuidad 1814–1854 no está verificada (H4)' }),
      S({ fuente: 'e19', id: 'concepcion-del-uruguay' }, ini('1860'), doc('1883'), 'posible', '1862-1913', 'entre-rios', { nota: 'Candidata (fuente secundaria)' }),
      S({ fuente: 'e19', id: 'parana' }, ini('1883'), FUERA, 'posible', '1862-1913', 'entre-rios', { nota: 'Candidata (fuente secundaria)' }),
    ] },
  { entidad: '6S:E-ER-FED', accion: 'agregar', rotulo: 'Entre Ríos federalizada', nivel: 'estado', prioridad: 2, vigencia: { regla: 'documentada', inicio: ini('1854-03-24'), fin: doc('1858-09-29') },
    fasesSede: [S({ fuente: 'e19', id: 'parana' }, ini('1854-03-24'), doc('1858-09-29'), 'documentada', '1810-1861', '6S:E-ER-FED')] },
  { entidad: '6S:E-CONF', accion: 'agregar', rotulo: 'Confederación Argentina', nivel: 'estado', prioridad: 1, vigencia: { regla: 'documentada_fin_desconocido', inicio: ini('1831-01-04'), fin: { tipo: 'desconocido', motivo: 'cierre abierto hasta 1862 (H4)' } },
    fasesSede: [S({ fuente: 'e19', id: 'parana' }, ini('1854-03-24'), { tipo: 'documentado', anio: 1861, precision: 'anio', nota: 'fin incierto (H4)' }, 'documentada', '1810-1861', '6S:E-CONF', { nota: 'Sin capital en la fase pactada 1831–1853' })] },
  // Sedes de jurisdicciones del catálogo 1862–1994 (entidadEstados): candidatas ⇒ «posible»; capitales por norma (Ley 14.408 art. 2) ⇒ «documentada».
  { entidad: 'E19:sede-patagonia', accion: 'agregar', entidadEstados: 'patagonia', rotulo: 'Gobernación de la Patagonia', nivel: 'territorio', prioridad: 2, vigencia: { regla: 'por_fases_de_sede' },
    fasesSede: [S({ fuente: 'e19', id: 'viedma' }, ini('1878-10-11'), doc('1884-10-16'), 'posible', '1862-1913', 'patagonia', { nota: 'Mercedes de Patagones (Viedma desde 1879-07-04), candidata con fuentes secundarias' })] },
  { entidad: 'E19:sede-chaco', accion: 'agregar', entidadEstados: 'chaco', rotulo: 'Territorio del Chaco', nivel: 'territorio', prioridad: 3, vigencia: { regla: 'por_fases_de_sede' },
    fasesSede: [
      S({ fuente: 'e19', id: 'formosa' }, ini('1879-04-08'), doc('1884-10-16'), 'posible', '1862-1913', 'chaco'),
      S({ fuente: 'e19', id: 'resistencia' }, ini('1884-11-25'), FUERA, 'posible', '1862-1913', 'chaco'),
    ] },
  { entidad: 'E19:sede-formosa', accion: 'agregar', entidadEstados: 'formosa', rotulo: 'Formosa', nivel: 'territorio', prioridad: 3, vigencia: { regla: 'por_fases_de_sede' },
    fasesSede: [S({ fuente: 'e19', id: 'formosa' }, ini('1884-10-16'), doc('1955-06-30'), 'posible', '1862-1913', 'formosa'), S({ fuente: 'e19', id: 'formosa' }, ini('1955-06-30'), FUERA, 'documentada', '1914-2026', 'E-formosa')] },
  { entidad: 'E19:sede-misiones', accion: 'agregar', entidadEstados: 'misiones', rotulo: 'Misiones', nivel: 'territorio', prioridad: 3, vigencia: { regla: 'por_fases_de_sede' },
    fasesSede: [S({ fuente: 'e19', id: 'posadas' }, ini('1884'), FUERA, 'posible', '1862-1913', 'misiones')] },
  { entidad: 'E19:sede-la-pampa', accion: 'agregar', entidadEstados: 'la-pampa', rotulo: 'La Pampa', nivel: 'territorio', prioridad: 3, vigencia: { regla: 'por_fases_de_sede' },
    fasesSede: [S({ fuente: 'e19', id: 'general-acha' }, ini('1884-10-16'), doc('1900'), 'posible', '1862-1913', 'la-pampa'), S({ fuente: 'e19', id: 'santa-rosa' }, ini('1900'), FUERA, 'posible', '1862-1913', 'la-pampa')] },
  ...[['neuquen', 'neuquen', 'Neuquén', 'E-neuquen'], ['rio-negro', 'viedma', 'Río Negro', 'E-rio-negro'], ['chubut', 'rawson', 'Chubut', 'E-chubut'], ['santa-cruz', 'rio-gallegos', 'Santa Cruz', 'E-santa-cruz']].map(([ent, pt, rot, reg]) => (
    { entidad: `E19:sede-${ent}`, accion: 'agregar', entidadEstados: ent, rotulo: rot, nivel: 'provincia', prioridad: 3, vigencia: { regla: 'por_fases_de_sede' },
      fasesSede: [S({ fuente: 'e19', id: pt }, ini('1955-06-30'), FUERA, 'documentada', '1914-2026', reg, { nota: 'Capital provisional por la Ley 14.408 art. 2' })] })),
  { entidad: 'E19:sede-zona-militar', accion: 'agregar', entidadEstados: 'zona-militar-comodoro-rivadavia', rotulo: 'Zona Militar de Comodoro Rivadavia', nivel: 'territorio', prioridad: 3, vigencia: { regla: 'por_fases_de_sede' },
    fasesSede: [S({ fuente: 'e19', id: 'comodoro-rivadavia' }, ini('1944-06-05'), doc('1947-05-12'), 'posible', '1914-2026', 'E-zona-militar-comodoro-rivadavia', { nota: 'Sede inferida del nombre (certeza media)' })] },
];

/* ── 4 · acontecimientos por dato (H4) y Goose Green (E19-VR) ── */
const CODIGO = { batalla: 'BT', institucional: 'IN', simbolico: 'IN', retirada: 'AC', campana: 'AC' };
const EVENTOS = JSON.parse(readFileSync(resolve(ROOT, 'frontend/public/data/narrative/eventos.json'), 'utf8')).events;
// Solo acontecimientos que existen en eventos.json (H4 «6E:malvinas-1829-1833» agrupa dos hechos y no es una clave: no se adopta).
const acontecimientosVisuales = P['1810-1861'].acontecimientos.filter((a) => a.ancla?.idCamara && CODIGO[a.tipo] && Object.hasOwn(EVENTOS, a.id))
  .map((a) => ({ evento: a.id, codigo: CODIGO[a.tipo], tipo: a.tipo, ancla: a.ancla.idCamara, esCampoDeBatalla: false, clase: a.ancla.clase, advertencia: a.ancla.advertencia, segun: { propuesta: '1810-1861', registro: a.id, campo: 'acontecimientos' } }))
  .filter((a) => a.ancla !== null);
acontecimientosVisuales.push({ evento: '6E:g0528', codigo: 'BT', tipo: 'batalla', ancla: 'goose-green', esCampoDeBatalla: false, clase: 'referencia_contextual', advertencia: 'Referencia de la localidad; un episodio; el campo de combate no está localizado.', segun: { propuesta: 'E19-VR', registro: 'event:6E:g0528', campo: '§6.2' } });

/* ── 5 · esquemas de dirección por dato (H1) ── */
const expediciones = P['1516-1600'].expediciones.filter((e) => e.esquemaDireccion).map((e) => ({ id: e.id, texto: e.esquemaDireccion.texto, advertencia: e.esquemaDireccion.advertencia ?? '', tipo: e.esquemaDireccion.tipo, segun: { propuesta: '1516-1600', registro: e.id, campo: 'esquemaDireccion' } }));

base.e19 = {
  nota: 'Integración E19 (tanda 2) de las propuestas H1–H6: generada por research/e19/evidencia/integrar-territorios.mjs. Cada valor cita su propuesta; el generador lo vuelve a comprobar.',
  puntos, ajustesAsentamientos, asentamientos: nuevos, organizaciones, acontecimientosVisuales, expediciones,
};
// Se conserva el formato hecho a mano de la base: se reemplaza (o se agrega) solo la clave final «e19».
const sinE19 = raw.includes('\n  "e19": ') ? raw.slice(0, raw.indexOf(',\n  "e19": ')) + '\n}\n' : raw;
const cuerpo = JSON.stringify(base.e19, null, 2).split('\n').map((l, i) => (i ? '  ' + l : l)).join('\n');
const text = sinE19.replace(/\n}\n?$/, `,\n  "e19": ${cuerpo}\n}\n`);
if (JSON.stringify(JSON.parse(text)) !== JSON.stringify(base)) throw new Error('la inserción textual no reproduce el documento');
if (process.argv.includes('--check')) {
  if (text !== raw) { console.error('✗ territorios-historicos.base.json › e19 no coincide con la integración'); process.exit(1); }
  console.log('✓ integración territorial coincide');
} else {
  writeFileSync(BASE, text);
  console.log(`✓ e19: ${Object.keys(puntos).length} puntos, ${nuevos.length} asentamientos, ${organizaciones.length} organizaciones, ${acontecimientosVisuales.length} acontecimientos, ${expediciones.length} esquemas`);
}
