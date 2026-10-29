#!/usr/bin/env node
/**
 * E18 · Capas territoriales históricas del mapa.
 *
 *   node scripts/build-territorios-historicos.mjs           # escribe public/data/territorios/historicos.json
 *   node scripts/build-territorios-historicos.mjs --check   # falla (código 1) si el archivo publicado no coincide con lo que se generaría
 *
 * Entrada editable: content/territorios-historicos.base.json (decisiones de representación). Insumos de SOLO LECTURA:
 * narrative/eventos.json (fechas, entidades, relaciones, conexiones), narrative/camara.json y localizaciones/catalogo.json (puntos con procedencia)
 * y estados/estados.json (alcance del catálogo de estados).
 *
 * El generador no crea coordenadas ni fechas: copia las de los insumos y RECHAZA
 *  · un año que no coincida con el campo citado (`segun`);
 *  · un punto que no exista en camara.json o en el catálogo, o un punto regional usado como ciudad;
 *  · una sede que no coincida con la sede registrada de la entidad;
 *  · una entidad de eventos.json que no esté ni representada ni explicada (completitud);
 *  · un vínculo cuyo dato no esté en el acontecimiento citado o cuyos extremos no coincidan con la relación;
 *  · cualquier geometría poligonal o itinerario.
 * El archivo resultante es de la vista de revisión: no pertenece a ningún componente aprobable y no viaja a la compilación pública.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DATA = join(ROOT, 'public/data');
const BASE = join(ROOT, 'content/territorios-historicos.base.json');
const OUT = join(DATA, 'territorios/historicos.json');

const read = (p) => JSON.parse(readFileSync(p, 'utf8'));

/** Construye el documento a partir de la base y los insumos (función pura; devuelve también los errores de contrato). */
export function build({ base, eventos, camara, catalogo, estados }) {
  const errors = [];
  const fail = (msg) => errors.push(msg);
  const events = eventos.events;
  const ev = (key) => {
    const e = events[key];
    if (!e) fail(`acontecimiento inexistente: ${key}`);
    return e;
  };
  const years = (s) => [...String(s ?? '').matchAll(/(?<!\d)(\d{4})(?!\d)/g)].map((m) => Number(m[1]));

  /* ── Campos citados ── */
  function campo(evKey, spec) {
    const e = ev(evKey);
    if (!e) return { valor: null, estructurado: false };
    const h = e.history ?? {};
    if (spec === 'start') return { valor: h.start, estructurado: true };
    if (spec === 'end') return { valor: h.end, estructurado: true };
    if (spec === 'summary') return { valor: e.summary, estructurado: false };
    let m = /^relacion:(.+)$/.exec(spec);
    if (m) {
      const r = (h.relations ?? []).find((x) => x.id === m[1]);
      if (!r) fail(`${evKey}: no registra la relación ${m[1]}`);
      return { valor: r?.date, estructurado: true, relacion: r };
    }
    m = /^expedicion:([^:]+):(\w+)$/.exec(spec);
    if (m) {
      const x = (h.expeditions ?? []).find((y) => y.id === m[1]);
      if (!x) fail(`${evKey}: no registra la expedición ${m[1]}`);
      return { valor: x?.[m[2]], estructurado: false };
    }
    m = /^conexion:(.+)$/.exec(spec);
    if (m) {
      const c = (h.connections ?? []).find((y) => y.destination === m[1]);
      if (!c) fail(`${evKey}: no registra la conexión con destino «${m[1]}»`);
      return { valor: c?.date, estructurado: true, conexion: c };
    }
    fail(`${evKey}: campo no reconocido «${spec}»`);
    return { valor: null, estructurado: false };
  }
  function anio(ref, ctx) {
    if (!ref) return null;
    const { valor, estructurado } = campo(ref.segun.evento, ref.segun.campo);
    const ys = years(valor);
    if (estructurado) {
      const esperado = ref.segun.extremo === 'fin' ? ys[ys.length - 1] : ys[0];
      if (esperado !== ref.anio) fail(`${ctx}: el año ${ref.anio} no coincide con ${ref.segun.evento} › ${ref.segun.campo} («${valor}»)`);
    } else if (!ys.includes(ref.anio)) fail(`${ctx}: el texto citado (${ref.segun.evento} › ${ref.segun.campo}) no menciona ${ref.anio}`);
    return { anio: ref.anio, ...(ref.motivo ? { motivo: ref.motivo } : {}), segun: `${ref.segun.evento} › ${ref.segun.campo}${ref.segun.extremo ? ` (${ref.segun.extremo})` : ''}`, valorCitado: String(valor ?? '') };
  }

  /* ── Puntos: solo registros existentes, con su clase ── */
  const places = new Map(catalogo.places.map((p) => [p.id, p]));
  function punto(p, ctx) {
    if (p.fuente === 'camara') {
      const q = camara.points[p.id];
      if (!q) { fail(`${ctx}: punto inexistente en camara.json: ${p.id}`); return null; }
      if (q.clase === 'region_aproximada') { fail(`${ctx}: ${p.id} es una región aproximada, no un punto de ciudad`); return null; }
      return {
        lon: q.lon, lat: q.lat,
        clase: q.clase === 'emplazamiento_comprobado' ? 'emplazamiento_comprobado' : 'referencia_contemporanea',
        procedencia: { archivo: 'narrative/camara.json', id: p.id },
        nombreRegistro: q.name, precision: q.precision, confianza: q.confianza, evidencia: q.justificacion,
        licencia: q.licencia, atribucion: q.atribucion,
      };
    }
    if (p.fuente === 'catalogo') {
      const r = places.get(p.lugar)?.references?.find((x) => x.id === p.referencia);
      if (!r) { fail(`${ctx}: referencia inexistente en el catálogo: ${p.lugar}/${p.referencia}`); return null; }
      return {
        lon: r.coordinates[0], lat: r.coordinates[1],
        clase: r.kind === 'referencia_contemporanea' ? 'referencia_contemporanea' : r.kind,
        procedencia: { archivo: 'localizaciones/catalogo.json', id: `${p.lugar}/${p.referencia}` },
        nombreRegistro: r.name, precision: r.precision, evidencia: r.evidence, advertenciaRegistro: r.warning, licencia: r.licencia,
      };
    }
    if (p.fuente === 'catalogo-vista') {
      const pl = places.get(p.lugar);
      if (!pl?.view?.center) { fail(`${ctx}: el lugar ${p.lugar} no tiene encuadre regional`); return null; }
      const doc = (pl.hypotheses ?? []).find((h) => h.kind === 'region_aproximada' && h.status === 'documentada');
      if (!doc?.regionDescription) { fail(`${ctx}: el lugar ${p.lugar} no tiene una región documentada con descripción`); return null; }
      return {
        lon: pl.view.center[0], lat: pl.view.center[1], clase: 'region_documentada',
        procedencia: { archivo: 'localizaciones/catalogo.json', id: `${p.lugar}/view` },
        nombreRegistro: pl.view.title, precision: pl.view.sub, evidencia: pl.view.note,
        descripcionDocumental: doc.regionDescription, fuentesRegion: (doc.sources ?? []).map((s) => s.ref ?? s.id ?? String(s)),
      };
    }
    fail(`${ctx}: fuente de punto no reconocida: ${p.fuente}`);
    return null;
  }

  /* ── Asentamientos ── */
  const sourceRefs = (e) => [...new Set([...(e?.sources ?? []).map((s) => s.ref), ...(e?.history?.fromResearch ?? [])])];
  const asentamientos = base.asentamientos.map((a) => {
    const e = ev(a.origen.evento);
    const ubic = a.ubicaciones.map((u, i) => {
      const ctx = `asentamiento ${a.id}[${i}]`;
      const p = punto(u.punto, ctx);
      const desde = anio(u.desde, `${ctx}.desde`);
      const hasta = anio(u.hasta, `${ctx}.hasta`);
      if (desde && hasta && hasta.anio < desde.anio) fail(`${ctx}: termina antes de empezar`);
      return { rotulo: u.rotulo, desde, hasta, punto: p };
    });
    if (!ubic.length && !a.sinPunto) fail(`asentamiento ${a.id}: sin ubicaciones ni explicación (sinPunto)`);
    const region = ubic.some((u) => u.punto?.clase === 'region_documentada');
    const last = ubic[ubic.length - 1];
    return {
      id: a.id, nombre: a.nombre, nombreFundacional: e?.title ?? null, naturaleza: a.naturaleza, prioridad: a.prioridad,
      ...(a.secuencia ? { secuencia: a.secuencia } : {}), ...(a.lugarCatalogo ? { lugarCatalogo: a.lugarCatalogo } : {}),
      origen: { evento: a.origen.evento, tipo: a.origen.tipo, fecha: e?.date ?? null },
      grado: region ? 'B' : 'C',
      representacion: !ubic.length ? 'sin_representacion' : region ? 'etiqueta_regional' : 'punto_de_referencia',
      exacta: false,
      vigencia: {
        desde: ubic[0]?.desde?.anio ?? Math.min(...years(e?.history?.start)),
        hasta: last?.hasta?.anio ?? null,
        fin: last?.hasta?.motivo ?? null,
      },
      certeza: region ? 'baja' : ubic.some((u) => u.punto?.clase === 'emplazamiento_comprobado') ? 'alta_en_identidad_del_sitio' : 'media',
      ubicaciones: ubic,
      fuentes: sourceRefs(e),
      ...(a.sinPunto ? { sinPunto: a.sinPunto } : {}),
      advertencia: a.advertencia,
    };
  });
  const asentById = new Map(asentamientos.map((a) => [a.id, a]));

  /* ── Organizaciones de época: solo sedes documentadas, nunca polígonos ── */
  const entities = new Map();
  const refsByEntity = new Map();
  for (const [k, e] of Object.entries(events)) {
    for (const en of e.history?.entities ?? []) {
      const prev = entities.get(en.id);
      if (prev && (prev.start !== en.start || prev.end !== en.end || prev.seat !== en.seat)) fail(`entidad ${en.id}: fechas o sede distintas entre acontecimientos`);
      if (!prev) entities.set(en.id, en);
      refsByEntity.set(en.id, [...(refsByEntity.get(en.id) ?? []), k]);
    }
  }
  const represented = new Set(base.organizaciones.map((o) => o.entidad));
  const unplaced = new Set(base.organizacionesSinUbicar.map((o) => o.entidad));
  for (const id of entities.keys()) if (!represented.has(id) && !unplaced.has(id)) fail(`entidad ${id} (${entities.get(id).title}) sin decisión de representación`);
  for (const id of represented) if (unplaced.has(id)) fail(`entidad ${id} representada y sin ubicar a la vez`);
  for (const id of [...represented, ...unplaced]) if (!entities.has(id)) fail(`entidad inexistente en eventos.json: ${id}`);

  const organizaciones = base.organizaciones.map((o) => {
    const en = entities.get(o.entidad) ?? {};
    const ctx = `organización ${o.entidad}`;
    if (!String(en.seat ?? '').includes(o.sede.coincide)) fail(`${ctx}: la sede «${o.sede.coincide}» no coincide con la registrada («${en.seat}»)`);
    const desde = years(en.start)[0] ?? null;
    const hasta = years(en.end)[0] ?? null;
    if (o.vigencia === 'documentada' && (desde === null || hasta === null)) fail(`${ctx}: vigencia «documentada» exige inicio y fin registrados`);
    if (o.vigencia === 'continua' && (desde === null || hasta !== null)) fail(`${ctx}: vigencia «continua» exige inicio registrado y sin fin`);
    if (!['documentada', 'continua', 'solo_con_referencia'].includes(o.vigencia)) fail(`${ctx}: regla de vigencia desconocida`);
    if (o.vigencia !== 'documentada' && !o.motivoVigencia) fail(`${ctx}: falta motivoVigencia`);
    if (o.sustituye && !represented.has(o.sustituye)) fail(`${ctx}: sustituye a una organización no representada`);
    return {
      entidad: o.entidad, nombre: en.title, rotulo: o.rotulo, tipo: en.type, nivel: o.nivel, prioridad: o.prioridad,
      grado: 'C', representacion: 'etiqueta_en_sede', exacta: false,
      sede: { texto: en.seat, punto: punto(o.sede.punto, ctx), ...(o.sede.nota ? { nota: o.sede.nota } : {}) },
      vigencia: { desde, hasta, regla: o.vigencia, inicioRegistrado: en.start ?? '', finRegistrado: en.end ?? '', ...(o.motivoVigencia ? { motivo: o.motivoVigencia } : {}) },
      ...(o.sustituye ? { sustituye: o.sustituye } : {}),
      reclamo: en.claim ?? null, certeza: 'sede_documentada_sin_limites',
      fuentes: en.sourceIds ?? [], limitaciones: en.limitations ?? '', eventos: refsByEntity.get(o.entidad) ?? [],
      advertencia: 'Sin límites trazados: el rótulo y el halo marcan la sede documentada, no la extensión ni el control efectivo.',
    };
  });
  for (const o of organizaciones) if (!o.fuentes.length) fail(`organización ${o.entidad}: sin fuentes`);
  const orgById = new Map(organizaciones.map((o) => [o.entidad, o]));
  const sinUbicar = base.organizacionesSinUbicar.map((o) => {
    const en = entities.get(o.entidad) ?? {};
    return { entidad: o.entidad, nombre: en.title, tipo: en.type, sede: en.seat ?? '', desde: years(en.start)[0] ?? null, hasta: years(en.end)[0] ?? null, motivo: o.motivo, detalle: o.detalle, fuentes: en.sourceIds ?? [], eventos: refsByEntity.get(o.entidad) ?? [] };
  });

  /* ── Vínculos esquemáticos: relación documentada, sin itinerario ── */
  const eventsWith = (pred) => Object.entries(events).filter(([, e]) => pred(e)).map(([k]) => k);
  const conexiones = base.conexiones.map((c) => {
    const ctx = `vínculo ${c.id}`;
    const dato = campo(c.evento, c.dato);
    const ys = years(dato.valor);
    const desde = ys[0] ?? null;
    const hasta = ys[ys.length - 1] ?? null;
    if (desde === null) fail(`${ctx}: el dato citado no tiene fecha`);
    const extremo = (x, rol) => {
      if (x.asentamiento) {
        const a = asentById.get(x.asentamiento);
        if (!a) { fail(`${ctx}: asentamiento inexistente ${x.asentamiento}`); return null; }
        const u = x.ubicacion !== undefined ? a.ubicaciones[x.ubicacion]
          : a.ubicaciones.find((v) => (v.desde?.anio ?? -Infinity) <= (rol === 'origen' ? desde : hasta) && (v.hasta === null || v.hasta.anio >= (rol === 'origen' ? desde : hasta)));
        return { asentamiento: a.id, rotulo: u?.rotulo ?? a.nombre, punto: u?.punto ?? null };
      }
      const o = orgById.get(x.organizacion);
      if (!o) { fail(`${ctx}: organización no representada ${x.organizacion}`); return null; }
      return { organizacion: o.entidad, rotulo: o.rotulo, punto: o.sede.punto };
    };
    const origen = extremo(c.origen, 'origen');
    const destino = extremo(c.destino, 'destino');
    if (dato.relacion && c.origen.organizacion) {
      const fromIds = dato.relacion.from.map((x) => x.id);
      const toIds = dato.relacion.to.map((x) => x.id);
      if (!fromIds.includes(c.origen.organizacion) || !toIds.includes(c.destino.organizacion)) fail(`${ctx}: los extremos no coinciden con la relación ${dato.relacion.id}`);
    }
    if (dato.relacion && dato.relacion.spatialOperation !== 'none') fail(`${ctx}: la relación declara una operación espacial`);
    if (dato.conexion && dato.conexion.origin !== 'Santiago del Estero') fail(`${ctx}: la conexión no parte de Santiago del Estero`);
    const motivoNo = c.noDibujar ?? (!origen?.punto || !destino?.punto ? 'Un extremo no tiene punto registrado: el vínculo se nombra en la leyenda, no se dibuja.' : origen.punto.clase === 'region_documentada' || destino.punto.clase === 'region_documentada' ? 'Un extremo es una región con sitio desconocido.' : null);
    const relId = dato.relacion?.id;
    return {
      id: c.id, tipo: c.tipo, ...(c.red ? { red: c.red } : {}), evento: c.evento,
      eventos: relId ? eventsWith((e) => (e.history?.relations ?? []).some((r) => r.id === relId)) : [c.evento],
      fecha: { desde, hasta, texto: String(dato.valor ?? '') },
      origen, destino,
      grado: 'C', representacion: 'arco_esquematico', itinerario: 'desconocido', exacta: false,
      dibujable: !motivoNo, ...(motivoNo ? { motivoNoDibujable: motivoNo } : {}),
      ...(dato.relacion ? { relacion: { id: relId, tipo: dato.relacion.type, origenContinua: dato.relacion.originContinues, descripcion: dato.relacion.description ?? '' } } : {}),
      ...(dato.conexion ? { conexion: { tipo: dato.conexion.type, directa: dato.conexion.direct, origenExpedicion: dato.conexion.expeditionOrigin, actores: dato.conexion.actors ?? [], nota: dato.conexion.note ?? '' } } : {}),
      certeza: dato.conexion ? 'vinculo_regional_no_expedicion' : 'relacion_documentada_sin_itinerario',
      fuentes: (dato.relacion ?? dato.conexion)?.sourceIds ?? [],
      advertencia: dato.conexion
        ? 'Vínculo institucional y regional: la pertenencia a la red no prueba que la expedición fundadora partiera de Santiago del Estero. No es una ruta.'
        : 'Relación documentada entre dos lugares; el arco es esquemático: no representa un itinerario ni un recorrido.',
    };
  });
  for (const c of conexiones) if (!c.fuentes.length) fail(`vínculo ${c.id}: sin fuentes`);
  const redes = base.redes.map((r) => {
    const cs = conexiones.filter((c) => c.red === r.id);
    return { id: r.id, nombre: r.nombre, rotulo: r.rotulo, nota: r.nota, ventana: { desde: Math.min(...cs.map((c) => c.fecha.desde)), hasta: Math.max(...cs.map((c) => c.fecha.hasta)), segun: 'primera y última fecha de los vínculos registrados de la red' } };
  });

  /* ── Secuencias de traslado del catálogo (para mostrar asientos anteriores atenuados SOLO dentro de su secuencia) ── */
  const seq = new Map();
  for (const p of catalogo.places) if (p.sequence) seq.set(p.sequence.id, [...(seq.get(p.sequence.id) ?? []), { orden: p.sequence.order, lugar: p.id, escenas: p.sceneIds }]);
  const secuencias = [...seq.entries()].map(([id, ms]) => ({ id, miembros: ms.sort((a, b) => a.orden - b.orden), escenas: ms.flatMap((m) => m.escenas) }));
  for (const a of asentamientos) if (a.secuencia && !seq.has(a.secuencia)) fail(`asentamiento ${a.id}: secuencia inexistente ${a.secuencia}`);

  if (estados.alcance?.desde?.slice(0, 4) !== String(base.traspasoAEstados.anio)) fail(`traspasoAEstados (${base.traspasoAEstados.anio}) no coincide con el alcance del catálogo de estados (${estados.alcance?.desde})`);

  // Ningún recurso nuevo lleva geometría poligonal ni itinerario.
  const txt = JSON.stringify({ asentamientos, organizaciones, conexiones });
  if (/"(Polygon|MultiPolygon|LineString|coordinates|ruta|route)"/.test(txt)) fail('un recurso nuevo contiene geometría poligonal o un itinerario');

  const doc = {
    schemaVersion: 1,
    role: 'historical_territories_layers',
    status: 'revision_local',
    publicable: false,
    publicationApproved: false,
    label: base.label,
    warning: base.warning,
    generadoDe: { base: 'content/territorios-historicos.base.json', insumos: ['narrative/eventos.json', 'narrative/camara.json', 'localizaciones/catalogo.json', 'estados/estados.json'], generador: 'scripts/build-territorios-historicos.mjs' },
    principios: base.principios,
    traspasoAEstados: base.traspasoAEstados,
    recursosExistentes: base.recursosExistentes,
    asentamientos, organizaciones, organizacionesSinUbicar: sinUbicar, redes, conexiones, secuencias,
    counts: {
      asentamientos: asentamientos.length, asentamientosDibujables: asentamientos.filter((a) => a.ubicaciones.length).length,
      organizaciones: organizaciones.length, organizacionesSinUbicar: sinUbicar.length,
      conexiones: conexiones.length, conexionesDibujables: conexiones.filter((c) => c.dibujable).length,
    },
  };
  return { doc, errors };
}

/** Lee la base y los insumos del disco. */
export function readInputs() {
  return {
    base: read(BASE),
    eventos: read(join(DATA, 'narrative/eventos.json')),
    camara: read(join(DATA, 'narrative/camara.json')),
    catalogo: read(join(DATA, 'localizaciones/catalogo.json')),
    estados: read(join(DATA, 'estados/estados.json')),
  };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const { doc, errors } = build(readInputs());
  if (errors.length) {
    console.error(`territorios históricos: ${errors.length} error(es)\n- ` + errors.join('\n- '));
    process.exit(1);
  }
  const text = JSON.stringify(doc, null, 2) + '\n';
  if (process.argv.includes('--check')) {
    let cur = '';
    try { cur = readFileSync(OUT, 'utf8'); } catch { /* ausente */ }
    if (cur !== text) {
      console.error('public/data/territorios/historicos.json no coincide con lo que generaría content/territorios-historicos.base.json (ejecutar npm run territorios).');
      process.exit(1);
    }
    console.log(`territorios históricos: OK (${doc.counts.asentamientos} asentamientos, ${doc.counts.organizaciones} organizaciones, ${doc.counts.conexiones} vínculos)`);
  } else {
    mkdirSync(dirname(OUT), { recursive: true });
    writeFileSync(OUT, text);
    console.log(`escrito ${OUT.replace(ROOT + '/', '')}: ${JSON.stringify(doc.counts)}`);
  }
}
