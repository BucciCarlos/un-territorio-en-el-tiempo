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
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DATA = join(ROOT, 'public/data');
const BASE = join(ROOT, 'content/territorios-historicos.base.json');
const OUT = join(DATA, 'territorios/historicos.json');

const read = (p) => JSON.parse(readFileSync(p, 'utf8'));

/** Construye el documento a partir de la base y los insumos (función pura; devuelve también los errores de contrato). */
export function build({ base, eventos, camara, catalogo, estados, propuestas = null, editorial = null }) {
  const errors = [];
  const fail = (msg) => errors.push(msg);
  const e19 = base.e19 ?? null;
  /* E19 · cita de una propuesta histórica: el registro debe existir en la propuesta y mencionar el valor citado (si las propuestas están disponibles). */
  const textoPropuesta = new Map(Object.entries(propuestas ?? {}).map(([k, v]) => [k, JSON.stringify(v)]));
  function citar(segun, valor, ctx) {
    if (!segun?.propuesta) { fail(`${ctx}: valor E19 sin propuesta citada`); return; }
    if (segun.propuesta === 'E19-VR' || !propuestas) return;
    const t = textoPropuesta.get(segun.propuesta);
    if (!t) { fail(`${ctx}: propuesta inexistente ${segun.propuesta}`); return; }
    if (segun.registro && !t.includes(`"${segun.registro}"`) && !t.includes(segun.registro)) fail(`${ctx}: la propuesta ${segun.propuesta} no contiene el registro ${segun.registro}`);
    if (valor !== undefined && valor !== null && !t.includes(String(valor))) fail(`${ctx}: la propuesta ${segun.propuesta} no menciona «${valor}»`);
  }
  const textoSegun = (g) => g.evento
    ? `${g.evento} › ${g.entidad ? `entidad:${g.entidad} › ` : ''}${g.campo}`
    : `${g.propuesta} › ${g.registro ?? ''}${g.campo ? ` › ${g.campo}` : ''}`;
  const fechaE19 = (f, ctx) => {
    if (!f) return null;
    citar(f.segun, f.fecha ?? f.anio, ctx);
    return { anio: f.anio, ...(f.motivo ? { motivo: f.motivo === 'traslado' ? 'traslado' : 'abandono' } : {}), precision: f.precision, segun: textoSegun(f.segun),
      valorCitado: f.fecha ?? (f.hastaFecha ? `${f.anio}-${f.hastaFecha.slice(0, 4)}` : String(f.anio)) };
  };
  /* Extremo tipado de E19 → forma publicada (el dominio lo traduce a `Extremo`). */
  const extremoE19 = (x, ctx) => {
    if (!x) return null;
    if (x.tipo === 'continuidad_documentada') { citar(x.segun, null, ctx); return { tipo: x.tipo, constatacion: x.constatacion, segun: textoSegun(x.segun), ...(x.nota ? { nota: x.nota } : {}) }; }
    if (x.tipo === 'fuera_del_alcance_verificado') return { tipo: x.tipo, limite: x.limite, segun: typeof x.segun === 'string' ? x.segun : textoSegun(x.segun) };
    if (x.tipo === 'desconocido') return { tipo: x.tipo, motivo: x.motivo ?? 'sin dato' };
    return { tipo: 'documentado', anio: x.anio, ...(x.fecha ? { fecha: x.fecha } : {}), ...(x.hastaFecha ? { hastaFecha: x.hastaFecha } : {}), precision: x.precision ?? 'anio', ...(x.motivo ? { motivo: x.motivo } : {}), ...(x.nota ? { nota: x.nota } : {}) };
  };
  const events = eventos.events;
  const nombreSede = (nombre) => nombre?.split(' — ')[0].replace(/^Ciudad de /, '');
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
    if (spec === 'date') return { valor: e.date, estructurado: true };
    const entityField = /^entidad:(.+):(start|end)$/.exec(spec);
    if (entityField) {
      const entity = (h.entities ?? []).find(x => x.id === entityField[1]);
      if (!entity) fail(`${evKey}: entidad citada inexistente ${entityField[1]}`);
      return { valor: entity?.[entityField[2]], estructurado: true };
    }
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
    if (p.fuente === 'e19') {
      const q = e19?.puntos?.[p.id];
      if (!q) { fail(`${ctx}: punto E19 inexistente: ${p.id}`); return null; }
      if (q.registro.startsWith('georef:')) citar({ propuesta: q.segun.propuesta, registro: q.registro }, String(q.lon), ctx);
      if (q.clase !== 'referencia_contemporanea' && q.clase !== 'region_documentada') fail(`${ctx}: un punto E19 solo puede ser referencia contemporánea o región`);
      return {
        lon: q.lon, lat: q.lat, clase: q.clase,
        procedencia: { archivo: q.registro.startsWith('georef:') ? 'georef:INDEC' : 'geo/jurisdicciones/1869.json', id: q.registro },
        nombreRegistro: q.nombre, evidencia: `Consulta ${q.consulta}; ${textoSegun(q.segun)}`, licencia: q.licencia, advertenciaRegistro: q.advertencia,
        ...(q.descripcionDocumental ? { descripcionDocumental: q.descripcionDocumental } : {}),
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
  /* ── E19 · ajustes de asentamientos existentes y ciudades nuevas de las propuestas ── */
  for (const [id, aj] of Object.entries(e19?.ajustesAsentamientos ?? {})) {
    const a = asentamientos.find((x) => x.id === id);
    if (!a) { fail(`ajuste E19 de un asentamiento inexistente: ${id}`); continue; }
    if (aj.agregarUbicacion) {
      const p = punto({ fuente: 'e19', id: aj.agregarUbicacion.punto }, `asentamiento ${id} (E19)`);
      const e = events[a.origen.evento];
      a.ubicaciones.push({ rotulo: aj.agregarUbicacion.rotulo, desde: { anio: a.vigencia.desde, segun: `${a.origen.evento} › start`, valorCitado: String(e?.history?.start ?? a.vigencia.desde) }, hasta: null, punto: p });
      a.representacion = 'punto_de_referencia';
      delete a.sinPunto;
    }
    if (aj.finUltima) a.ubicaciones[a.ubicaciones.length - 1].fin = extremoE19(aj.finUltima, `asentamiento ${id}.fin`);
    if (aj.identidad) { a.identidad = aj.identidad; a.continuidadIdentidad = aj.continuidadIdentidad ?? 'documentada'; }
    if (aj.finSinPunto) {
      const f = fechaE19(aj.finSinPunto, `asentamiento ${id}.finSinPunto`);
      a.vigencia.hasta = f.anio; a.vigencia.fin = f.motivo ?? 'abandono'; a.vigencia.finPrecision = aj.finSinPunto.precision; a.vigencia.segunFin = f.segun;
    }
  }
  for (const n of e19?.asentamientos ?? []) {
    const ctx = `asentamiento E19 ${n.id}`;
    if (asentamientos.some((x) => x.id === n.id)) { fail(`${ctx}: id duplicado`); continue; }
    const ubic = n.ubicaciones.map((u, i) => {
      const desde = fechaE19(u.desde, `${ctx}[${i}].desde`);
      const finD = u.fin?.tipo === 'documentado' ? fechaE19(u.fin, `${ctx}[${i}].fin`) : null;
      return { rotulo: u.rotulo, desde, hasta: finD ? { anio: finD.anio, motivo: finD.motivo ?? 'abandono', segun: finD.segun, valorCitado: finD.valorCitado } : null, fin: extremoE19(u.fin, `${ctx}[${i}].fin`), punto: punto({ fuente: 'e19', id: u.punto }, ctx) };
    });
    const vsp = n.vigenciaSinPunto ? { desde: fechaE19(n.vigenciaSinPunto.desde, `${ctx}.desde`), fin: extremoE19(n.vigenciaSinPunto.fin, `${ctx}.fin`) } : null;
    if (vsp?.fin?.tipo === 'documentado') citar(n.vigenciaSinPunto.fin.segun, n.vigenciaSinPunto.fin.fecha ?? n.vigenciaSinPunto.fin.anio, `${ctx}.fin`);
    const region = ubic.some((u) => u.punto?.clase === 'region_documentada');
    const first = ubic[0]?.desde ?? vsp?.desde;
    const finDoc = ubic.length ? ubic[ubic.length - 1].hasta : vsp?.fin?.tipo === 'documentado' ? vsp.fin : null;
    asentamientos.push({
      id: n.id, nombre: n.nombre, nombreFundacional: null, naturaleza: n.naturaleza, prioridad: n.prioridad,
      origen: { propuesta: n.origen.propuesta, registro: n.origen.registro, tipo: 'propuesta_e19', fecha: first?.valorCitado ?? null },
      grado: region ? 'B' : 'C', representacion: !ubic.length ? 'sin_representacion' : region ? 'etiqueta_regional' : 'punto_de_referencia', exacta: false,
      vigencia: { desde: first?.anio ?? null, hasta: finDoc?.anio ?? null, fin: finDoc ? (finDoc.motivo === 'traslado' ? 'traslado' : 'abandono') : null },
      certeza: n.certeza, ubicaciones: ubic, fuentes: n.fuentes,
      ...(n.sinPunto ? { sinPunto: n.sinPunto } : {}), ...(vsp ? { vigenciaSinPunto: vsp } : {}),
      advertencia: n.advertencia,
    });
  }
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
  const e19Orgs = e19?.organizaciones ?? [];
  const e19Agregadas6S = new Set(e19Orgs.filter((o) => o.accion === 'agregar' && o.entidad.startsWith('6S:')).map((o) => o.entidad));
  const represented = new Set([...base.organizaciones.map((o) => o.entidad), ...e19Agregadas6S]);
  const unplaced = new Set(base.organizacionesSinUbicar.map((o) => o.entidad).filter((id) => !e19Agregadas6S.has(id)));
  for (const id of entities.keys()) if (!represented.has(id) && !unplaced.has(id)) fail(`entidad ${id} (${entities.get(id).title}) sin decisión de representación`);
  for (const id of represented) if (unplaced.has(id)) fail(`entidad ${id} representada y sin ubicar a la vez`);
  for (const id of [...represented, ...unplaced]) if (!entities.has(id)) fail(`entidad inexistente en eventos.json: ${id}`);

  /* E19 · enlace explícito con la entidad del catálogo de estados (misma provincia) y cambios documentados que la afectan: la sede registrada
     (sin fechas propias) solo se sostiene hasta el primer cambio documentado posterior a su inicio; la continuidad de la entidad la documenta el
     catálogo dentro de su alcance, no un «hasta hoy». La sustitución de la sede por una atribución se decide POR ENTIDAD en el visor. */
  const enlaceEstados = (o, ctx) => {
    if (o.entidadEstados === undefined) return {};
    if (!Object.hasOwn(estados.entidades ?? {}, o.entidadEstados)) { fail(`${ctx}: entidadEstados desconocida (${o.entidadEstados})`); return {}; }
    const cambios = (estados.cambios ?? []).filter((c) => (c.afecta ?? []).includes(o.entidadEstados)).map((c) => {
      const f = c.fecha;
      const lo = f.tipo === 'intervalo' ? f.desde : f.tipo === 'dia' ? f.valor : f.tipo === 'anio' ? `${f.valor}-01-01` : f.tipo === 'mes' ? `${f.valor}-01` : null;
      const hi = f.tipo === 'intervalo' ? f.hasta : f.tipo === 'dia' ? f.valor : f.tipo === 'anio' ? `${f.valor}-12-31` : null;
      return { cambio: c.id, lo, hi };
    }).sort((a, b) => String(a.lo).localeCompare(String(b.lo)) || a.cambio.localeCompare(b.cambio));
    const vigenteAlCierre = (estados.estados ?? []).some((s) => s.entidad === o.entidadEstados && s.vigencia?.hasta?.abierto === 'vigente_al_cierre_del_alcance');
    return { entidadEstados: o.entidadEstados, catalogo: { cambios, vigenteAlCierre, alcance: { desde: estados.alcance.desde, hasta: estados.alcance.hasta } } };
  };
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
    const enlace = enlaceEstados(o, ctx);
    return {
      entidad: o.entidad, nombre: en.title, rotulo: o.rotulo, tipo: en.type, nivel: o.nivel, prioridad: o.prioridad,
      grado: 'C', representacion: 'etiqueta_en_sede', exacta: false,
      sede: { texto: en.seat, punto: punto(o.sede.punto, ctx), ...(o.sede.nota ? { nota: o.sede.nota } : {}) },
      vigencia: { desde, hasta, regla: o.vigencia, inicioRegistrado: en.start ?? '', finRegistrado: en.end ?? '', ...(o.motivoVigencia ? { motivo: o.motivoVigencia } : {}) },
      ...(o.sustituye ? { sustituye: o.sustituye } : {}),
      ...enlace,
      reclamo: en.claim ?? null, certeza: 'sede_documentada_sin_limites',
      fuentes: en.sourceIds ?? [], limitaciones: en.limitations ?? '', eventos: refsByEntity.get(o.entidad) ?? [],
      advertencia: 'Sin límites trazados: el rótulo y el halo marcan la sede documentada, no la extensión ni el control efectivo.',
    };
  });
  /* ── E19 · sedes por fases (y organizaciones nuevas) ── */
  const fasesDe = (o, ctx) => (o.fasesSede ?? []).map((f, i) => {
    const p = punto(f.punto, `${ctx}.fasesSede[${i}]`);
    let respaldoHistorico;
    if (f.segun?.evento && f.segun.campo === 'sede_con_extremos_citados') {
      const entidad = events[f.segun.evento]?.history?.entities?.find(e => e.id === f.segun.entidad);
      const nombre = nombreSede(p?.nombreRegistro);
      const validar = (extremo, etiqueta) => {
        const ref = extremo?.segun;
        if (!ref?.evento || !ref.campo) { fail(`${ctx}: ${etiqueta} sin cita de acontecimiento`); return null; }
        const { valor } = campo(ref.evento, ref.campo);
        const raw = String(valor ?? '').trim();
        const meses = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
        const literal = /^(\d{1,2}) de ([a-z]+) de (\d{4})$/i.exec(raw);
        const iso = literal && meses.includes(literal[2].toLowerCase())
          ? `${literal[3]}-${String(meses.indexOf(literal[2].toLowerCase()) + 1).padStart(2, '0')}-${literal[1].padStart(2, '0')}` : raw;
        const esperado = extremo.fecha ?? String(extremo.anio);
        if (!/^\d{4}(?:-\d{2}-\d{2})?$/.test(iso) || iso !== esperado || extremo.anio !== Number(iso.slice(0,4))
          || extremo.precision !== (iso.length === 4 ? 'anio' : 'dia')) fail(`${ctx}: ${etiqueta} no coincide con la precisión y el valor del campo citado`);
        return { segun: ref, valor: raw };
      };
      // Variante nominal de la misma ciudad en las fichas institucionales; no aproxima coordenadas.
      const sede = nombreSede(entidad?.seat)?.replace('San Miguel del Tucumán', 'San Miguel de Tucumán');
      if (!entidad || entidad.id !== o.entidad || nombre !== sede) fail(`${ctx}: sede o entidad no coincide con el acontecimiento citado`);
      const inicio = validar(f.desde, 'inicio');
      let fin;
      if (f.fin?.tipo === 'documentado') fin = validar(f.fin, 'fin');
      else if (f.fin?.tipo === 'fuera_del_alcance_verificado' && f.fin.segun === 'alcance del catálogo de estados'
        && f.fin.limite === estados.alcance?.hasta && !entidad?.end) fin = { segun: f.fin.segun, limite: f.fin.limite };
      else fail(`${ctx}: fin sin respaldo documental o alcance explícito`);
      const fuentesComplementarias = f.fuentesComplementarias ?? [];
      if (fuentesComplementarias.length) {
        const lugar = catalogo.places?.find(x => x.id === f.punto?.lugar);
        const citadas = new Set((lugar?.hypotheses ?? []).flatMap(h => (h.sources ?? []).map(s => s.ref)));
        for (const ref of fuentesComplementarias) if (!catalogo.sources?.[ref]?.url || !citadas.has(ref)) fail(`${ctx}: fuente complementaria no citada en el lugar de la sede: ${ref}`);
      }
      respaldoHistorico = { segun: f.segun, sede: entidad?.seat, inicio, fin, fuentes: entidad?.sourceIds, limitaciones: entidad?.limitations,
        ...(fuentesComplementarias.length ? { fuentesComplementarias } : {}) };
    } else if (f.segun?.evento) {
      const entidad = events[f.segun.evento]?.history?.entities?.find((e) => e.id === f.segun.entidad);
      const nombre = nombreSede(camara.points[f.punto.id]?.name);
      if (!entidad || f.segun.entidad !== o.entidad || f.segun.campo !== 'sede_inicio_fin'
        || f.punto.fuente !== 'camara' || nombre !== entidad.seat
        || (f.desde.fecha ?? String(f.desde.anio)) !== entidad.start
        || f.fin?.tipo !== 'documentado' || (f.fin.fecha ?? String(f.fin.anio)) !== entidad.end
        || f.desde.anio !== Number(entidad.start.slice(0, 4)) || f.fin.anio !== Number(entidad.end.slice(0, 4))) {
        fail(`${ctx}: la fase no coincide con sede, inicio y fin de la entidad citada`);
      } else respaldoHistorico = { segun: f.segun, sede: entidad.seat, inicio: entidad.start, fin: entidad.end, fuentes: entidad.sourceIds, limitaciones: entidad.limitations };
    } else citar(f.segun, null, `${ctx}.fasesSede[${i}]`);
    if (!['documentada', 'posible', 'proyectada'].includes(f.estado)) fail(`${ctx}: estado de sede inválido ${f.estado}`);
    return { punto: p, inicio: { anio: f.desde.anio, ...(f.desde.fecha ? { fecha: f.desde.fecha } : {}), precision: f.desde.precision }, fin: extremoE19(f.fin, `${ctx}.fasesSede[${i}].fin`), estado: f.estado, segun: textoSegun(f.segun), ...(respaldoHistorico ? { respaldoHistorico } : {}), ...(f.nota ? { nota: f.nota } : {}) };
  });
  const vigE19 = (v) => v && ({ ...(v.inicio ? { inicio: { anio: v.inicio.anio, ...(v.inicio.fecha ? { fecha: v.inicio.fecha } : {}), precision: v.inicio.precision } } : {}), ...(v.fin ? { fin: extremoE19(v.fin, 'vigencia') } : {}) });
  for (const x of e19Orgs) {
    const ctx = `organización E19 ${x.entidad}`;
    if (x.entidadEstados !== undefined && !Object.hasOwn(estados.entidades ?? {}, x.entidadEstados)) fail(`${ctx}: entidadEstados desconocida (${x.entidadEstados})`);
    const fases = fasesDe(x, ctx);
    if (!fases.length || !fases[0].punto) { fail(`${ctx}: sin sede con punto`); continue; }
    if (x.accion === 'ajustar') {
      const o = organizaciones.find((y) => y.entidad === x.entidad);
      if (!o) { fail(`${ctx}: organización a ajustar inexistente`); continue; }
      o.fasesSede = fases;
      if (x.vigencia) {
        const v = vigE19(x.vigencia);
        o.vigencia = { ...o.vigencia, regla: x.vigencia.regla ?? o.vigencia.regla, ...(v.inicio ? { desde: v.inicio.anio, inicio: v.inicio } : {}), ...(v.fin ? { fin: v.fin, ...(v.fin.tipo === 'documentado' ? { hasta: v.fin.anio } : {}) } : {}) };
      }
      continue;
    }
    const en = entities.get(x.entidad);
    if (x.entidad.startsWith('6S:') && !en) { fail(`${ctx}: entidad 6S inexistente en eventos.json`); continue; }
    const enlace = x.entidadEstados ? enlaceEstados({ entidadEstados: x.entidadEstados }, ctx) : {};
    const v = vigE19(x.vigencia) ?? {};
    organizaciones.push({
      entidad: x.entidad, nombre: en?.title ?? x.rotulo, rotulo: x.rotulo, tipo: en?.type ?? x.nivel, nivel: x.nivel, prioridad: x.prioridad,
      grado: 'C', representacion: 'etiqueta_en_sede', exacta: false,
      sede: { texto: fases[0].punto.nombreRegistro ?? '', punto: fases[0].punto },
      vigencia: { desde: v.inicio?.anio ?? null, hasta: v.fin?.tipo === 'documentado' ? v.fin.anio : null, regla: x.vigencia.regla, ...(v.inicio ? { inicio: v.inicio } : {}), ...(v.fin ? { fin: v.fin } : {}) },
      ...enlace, fasesSede: fases,
      reclamo: en?.claim ?? null, certeza: 'sede_documentada_sin_limites',
      fuentes: en?.sourceIds?.length ? en.sourceIds : [...new Set(fases.map((f) => f.segun))], limitaciones: en?.limitations ?? '', eventos: refsByEntity.get(x.entidad) ?? [],
      advertencia: 'Sin límites trazados: el aro marca la sede (documentada o posible), no la extensión ni el control efectivo.',
    });
  }
  for (const o of organizaciones) if (!o.fuentes.length) fail(`organización ${o.entidad}: sin fuentes`);
  const orgById = new Map(organizaciones.map((o) => [o.entidad, o]));
  const sinUbicar = base.organizacionesSinUbicar.filter((o) => !e19Agregadas6S.has(o.entidad)).map((o) => {
    const en = entities.get(o.entidad) ?? {};
    return { entidad: o.entidad, nombre: en.title, tipo: en.type, sede: en.seat ?? '', desde: years(en.start)[0] ?? null, hasta: years(en.end)[0] ?? null, motivo: o.motivo, detalle: o.detalle, fuentes: en.sourceIds ?? [], eventos: refsByEntity.get(o.entidad) ?? [], ...enlaceEstados(o, `organización sin ubicar ${o.entidad}`) };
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

  /* ── E19 · acontecimientos clasificados por dato y esquemas de dirección ── */
  const acontecimientosVisuales = (e19?.acontecimientosVisuales ?? []).map((a) => {
    const ctx = `acontecimiento visual ${a.evento}`;
    if (!events[a.evento]) fail(`${ctx}: acontecimiento inexistente`);
    if (!camara.points[a.ancla]) fail(`${ctx}: ancla inexistente en camara.json (${a.ancla})`);
    if (a.esCampoDeBatalla !== false) fail(`${ctx}: el punto de referencia no puede declararse campo de batalla`);
    const e = events[a.evento];
    const referencia = a.segun?.campo === 'cobertura.localizaciones'
      ? e?.cobertura?.localizaciones?.includes(a.ancla)
      : a.segun?.campo === 'history.entities.seat' && e?.history?.entities?.some((x) => x.seat === nombreSede(camara.points[a.ancla]?.name));
    const fichaEditorial = e?.pkg === '5D' && e.editorialId === e.id ? e.editorialId : null;
    if (fichaEditorial && !editorial?.find((f) => f.id === fichaEditorial && f.sourceIds?.length)) fail(`${ctx}: ficha editorial inexistente o sin fuentes`);
    if (a.segun?.evento !== a.evento || !referencia || !e?.date || (!e?.sources?.length && !fichaEditorial)
      || a.decisionVisual?.naturaleza !== 'simbolo_y_ancla_contextual' || a.decisionVisual?.noReconstruyeUbicacionExacta !== true) {
      fail(`${ctx}: falta respaldo del acontecimiento/ancla o separación de la decisión visual`);
    }
    return { evento: a.evento, codigo: a.codigo, tipo: a.tipo, ancla: a.ancla, esCampoDeBatalla: false, advertencia: a.advertencia, segun: textoSegun(a.segun),
      respaldoHistorico: { segun: a.segun, fechaRegistrada: e?.date, ...(fichaEditorial ? { fichaEditorial } : { fuentes: e?.sources?.map((s) => s.ref) }), claseAncla: e?.cobertura?.clase ?? 'referencia_contextual' }, decisionVisual: a.decisionVisual };
  });
  const expediciones = (e19?.expediciones ?? []).map((x) => {
    const evs = Object.entries(events).filter(([, e]) => (e.history?.expeditions ?? []).some((y) => y.id === x.id)).map(([k]) => k);
    if (!evs.length) fail(`esquema ${x.id}: ninguna expedición registrada con ese id`);
    if (evs.some((k) => (events[k].history.expeditions.find((y) => y.id === x.id)?.route ?? 'none') !== 'none')) fail(`esquema ${x.id}: la expedición declara ruta; un esquema de dirección exige route: none`);
    if (x.segun?.evento !== evs[0] || x.segun?.campo !== `expedicion:${x.id}`
      || JSON.stringify(x.respaldoHistorico?.eventos) !== JSON.stringify(evs)
      || JSON.stringify(x.respaldoHistorico?.campos) !== JSON.stringify(['origin', 'region', 'period', 'route'])
      || x.decisionVisual?.naturaleza !== 'direccion_esquematica_sin_itinerario' || x.decisionVisual?.noReconstruyeRuta !== true) fail(`esquema ${x.id}: respaldo documental o decisión esquemática incompletos`);
    const respaldoHistorico = evs.map((k) => {
      const dato = events[k].history.expeditions.find((y) => y.id === x.id);
      if (['origin', 'region', 'period'].some((f) => !String(dato[f] ?? '').trim()) || !dato.sourceIds?.length) fail(`esquema ${x.id}: falta origen, región, período o fuentes en ${k}`);
      return { segun: { evento: k, campo: `expedicion:${x.id}:origin,region,period,route` }, origin: dato.origin, region: dato.region, period: dato.period, itinerarioRegistrado: dato.route, fuentes: dato.sourceIds, limitaciones: dato.limitations };
    });
    return { id: x.id, eventos: evs, texto: x.texto, advertencia: x.advertencia, tipo: x.tipo, segun: textoSegun(x.segun), respaldoHistorico, decisionVisual: x.decisionVisual };
  });

  const doc = {
    schemaVersion: 1,
    role: 'historical_territories_layers',
    status: 'revision_local',
    publicable: false,
    publicationApproved: false,
    label: base.label,
    warning: base.warning,
    generadoDe: { base: 'content/territorios-historicos.base.json', insumos: ['narrative/eventos.json', 'editorial/events.json', 'narrative/camara.json', 'localizaciones/catalogo.json', 'estados/estados.json'], generador: 'scripts/build-territorios-historicos.mjs' },
    principios: base.principios,
    traspasoAEstados: base.traspasoAEstados,
    recursosExistentes: base.recursosExistentes,
    asentamientos, organizaciones, organizacionesSinUbicar: sinUbicar, redes, conexiones, secuencias, acontecimientosVisuales, expediciones,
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
    editorial: read(join(DATA, 'editorial/events.json')),
    camara: read(join(DATA, 'narrative/camara.json')),
    catalogo: read(join(DATA, 'localizaciones/catalogo.json')),
    estados: read(join(DATA, 'estados/estados.json')),
    propuestas: leerPropuestas(),
  };
}
/** Propuestas históricas E19 (solo lectura) para comprobar las citas de la base; si la carpeta no está, la comprobación se omite. */
function leerPropuestas() {
  const dir = resolve(ROOT, '../research/e19/propuestas');
  if (!existsSync(dir)) return null;
  return Object.fromEntries(['1516-1600', '1601-1775', '1776-1809', '1810-1861', '1862-1913', '1914-2026'].filter((t) => existsSync(join(dir, `${t}.json`))).map((t) => [t, read(join(dir, `${t}.json`))]));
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
