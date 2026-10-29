/**
 * Fechas de estado de las entradas de la cronología (R2-C · E3).
 *
 * Registra, para cada escena, censo, acontecimiento, hito cultural y el epílogo editorial, la fecha con la que el resolutor (E2) consultará el estado
 * territorial: una fecha ESTRUCTURADA, con su criterio, su fuente o justificación, su política de geometría y sus incertidumbres. Nunca se infiere de
 * `date.display`, de `dateLine` ni del orden de las escenas: la fecha de consulta es un dato editorial verificable.
 *
 * Funciones puras y deterministas. Contrato: H0 (CONTRATO-H0.md). Las adiciones respecto de H0 son solo campos opcionales de lectura:
 * `intervaloNarrativo` (dentro de `fechaNarrativa`), `conflicto`, `retenido`.
 */
import { createHash } from 'node:crypto';
import { fechaBounds } from './estados.mjs';
import { OTHER_TERMS, hasRestricted } from './restricted-terms.mjs';

export const CRITERIOS = ['dia_del_acontecimiento', 'inicio_del_acontecimiento', 'fecha_de_norma', 'corte_censal', 'inicio_de_la_escena', 'fin_de_la_escena', 'lectura_representativa'];
/**
 * Duración frente a incertidumbre (H1-FIX): un acontecimiento o una escena que DURAN varios días (batalla, ocupación, guerra) no son una fecha incierta.
 * El intervalo de una fecha de consulta solo expresa que NO se sabe qué día es, y declara su causa; la duración se conserva aparte (`duracion` del
 * acontecimiento, `intervaloNarrativo` de la escena) y la consulta apunta a un día documentado de esa duración, con un criterio que lo diga.
 */
export const CAUSAS_INCERTIDUMBRE = ['conflicto_documental', 'transcripcion_discrepante', 'fecha_no_verificada', 'operativo_censal'];
const CRITERIOS_DE_PUNTO = ['inicio_de_la_escena', 'fin_de_la_escena', 'inicio_del_acontecimiento'];
const RANGO_EN_TEXTO = /\d{4}-\d{2}-\d{2}\s*[–-]\s*\d{4}-\d{2}-\d{2}/;
const DURACION_EN_JUSTIFICACION = /\b(?:per[ií]odo|d[ií]as?)\s+(?:de|del|de la|finales|que cubre)\b/i;
export const MOTIVOS_SIN_ESTADO = ['prehispanico_sin_politica', 'epilogo_editorial', 'capa_cultural', 'escena_documental_sin_efecto_territorial'];
export const EPILOGOS = ['epilogo:malvinas-2026'];
const TIPOS_FECHA = ['dia', 'mes', 'anio', 'intervalo'];
const CERTEZAS = ['alta', 'media', 'baja', 'sin_dato'];
const MAX_INTERVALO_DIAS = 366;
const ISO = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/;
const SEGURO = { test: (text) => hasRestricted(text, OTHER_TERMS.seguro) };
const SEGURO_MAYUS = /\b(?:TODO|FIXME)\b/;

export const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
const days = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000) + 1;
const same = (a, b) => JSON.stringify([a.lo, a.hi]) === JSON.stringify([b.lo, b.hi]);
export const cotas = (f) => { const b = fechaBounds(f); return b.error ? null : { lo: b.lo, hi: b.hi }; };

/** Fecha estructurada de un acontecimiento: solo de campos estructurados (history.start o date en formato ISO), jamás del texto. */
export function fechaEstructuradaDeEvento(e) {
  const hs = e.history?.start;
  const d = e.date;
  const iso = typeof d === 'string' && ISO.test(d) ? d : null;
  const hh = typeof hs === 'string' && ISO.test(hs) ? hs : null;
  const s = iso ?? hh;
  if (!s) return null;
  if (iso && hh && !iso.startsWith(hh)) return { conflicto: `date (${iso}) y history.start (${hh}) no son compatibles` };
  const m = ISO.exec(s);
  return { tipo: m[3] ? 'dia' : m[2] ? 'mes' : 'anio', valor: s };
}

/** Ventana de la guerra de 1982, derivada de las evidencias de control del catálogo de estados (fuente única). */
export function ventanaDeGuerra(catalogo) {
  const f = [];
  for (const s of catalogo.estados ?? []) if (Array.isArray(s.control)) for (const k of s.control) if (k.tipo === 'administracion_de_facto' && k.desde?.valor && k.hasta?.valor) f.push([k.desde.valor, k.hasta.valor]);
  if (!f.length) return null;
  return { desde: f.map((x) => x[0]).sort()[0], hasta: f.map((x) => x[1]).sort().at(-1) };
}

/**
 * @param src  contenido de content/estados-tiempos.base.json
 * @param ctx  { story, eventos, viewer, jur, catalogo }
 */
export function validateTiempos(src, ctx) {
  const errors = [];
  const warnings = [];
  const err = (m) => errors.push(m);
  const { story, eventos, viewer, jur, catalogo } = ctx;
  if (src?.schemaVersion !== 1 || !src.entradas) return { errors: ['schemaVersion/entradas ausentes'], warnings, info: {} };
  const E = eventos.events;
  const SE = eventos.sceneEvents;
  const entradas = src.entradas;
  const war = ventanaDeGuerra(catalogo);
  if (!war) err('el catálogo de estados no declara la administración de facto de 1982: no se puede derivar la ventana de supresión');

  /* cobertura exacta */
  const esperadas = new Set([
    ...story.scenes.map((s) => `scene:${s.id}`),
    ...viewer.cortes.map((c) => `census:${c.periodId}`),
    ...Object.keys(E).map((k) => `event:${k}`),
    ...(eventos.cultural?.eventos ?? []).map((c) => `event:${c.key}`),
    ...EPILOGOS,
  ]);
  for (const k of esperadas) if (!entradas[k]) err(`falta la entrada ${k}`);
  for (const k of Object.keys(entradas)) if (!esperadas.has(k)) err(`entrada desconocida: ${k}`);
  const escenaPorId = new Map(story.scenes.map((s) => [s.id, s]));
  const retenidos = new Set(Object.entries(E).filter(([, e]) => e.retained || e.state === 'retenido').map(([k]) => `event:${k}`));
  const eventoDe = (k) => E[k.slice('event:'.length)];

  const info = { orden: [], revision: [], lecturas: 0 };
  /** El marcador (rótulo del hito en la regla) no puede contradecir los acontecimientos fechados de su escena. */
  const validarMarcador = (t, key, w) => {
    const m = t.marcador;
    if (!/^\d{4}(–\d{4})?$/.test(m.etiqueta ?? '')) { err(`${w}: etiqueta de marcador inválida (${m.etiqueta})`); return; }
    if (m.anio !== Number(m.etiqueta.slice(0, 4))) err(`${w}: marcador.anio debe ser el primer año de la etiqueta`);
    if (!key.startsWith('scene:')) return;
    const permitidos = new Set();
    const iv = t.intervaloNarrativo;
    if (iv) { permitidos.add(Number(iv.desde.slice(0, 4))); if (iv.hasta) permitidos.add(Number(iv.hasta.slice(0, 4))); }
    const cc = t.fechaDeEstado ? cotas(t.fechaDeEstado) : null;
    if (cc) { permitidos.add(Number(cc.lo.slice(0, 4))); permitidos.add(Number(cc.hi.slice(0, 4))); }
    if (!permitidos.has(m.anio)) err(`${w}: el año del marcador (${m.anio}) no pertenece a los años de la escena (${[...permitidos].join(', ')})`);
    let max = 0;
    for (const k of SE[key.slice(6)] ?? []) { const ee = E[k]; const est = ee ? fechaEstructuradaDeEvento(ee) : null; if (est && !est.conflicto) max = Math.max(max, Number(cotas({ ...est, certeza: 'alta' }).hi.slice(0, 4))); }
    if (max > m.anio && !String(m.reconoceEventosPosteriores?.motivo ?? '').trim()) err(`${w}: el marcador ${m.anio} es anterior a acontecimientos fechados de la escena (${max}); solo es válido si lo reconoce con «reconoceEventosPosteriores» y un motivo`);
  };
  const catConflictos = new Map((catalogo.conflictos ?? []).map((c) => [c.id, c]));

  for (const [key, t] of Object.entries(entradas)) {
    const w = `entrada ${key}`;
    if (!['escena', 'acontecimiento', 'censo', 'epilogo', 'cultural'].includes(t.tipo)) err(`${w}: tipo desconocido`);
    if (!['principal', 'malvinas', 'cultural'].includes(t.hilo)) err(`${w}: hilo desconocido`);
    if (key.startsWith('scene:') && t.tipo !== 'escena') err(`${w}: el tipo no corresponde al identificador`);
    if (key.startsWith('census:') && t.tipo !== 'censo') err(`${w}: el tipo no corresponde al identificador`);
    if (key.startsWith('epilogo:') && t.tipo !== 'epilogo') err(`${w}: el tipo no corresponde al identificador`);
    if (key.startsWith('scene:')) { const sc = escenaPorId.get(key.slice(6)); if (sc && ((sc.chapterId === 'cap-7') !== (t.hilo === 'malvinas'))) err(`${w}: el hilo no corresponde al capítulo`); }
    if (key.startsWith('event:')) {
      const ev = eventoDe(key);
      if (ev && ((key.startsWith('event:6E:')) !== (t.hilo === 'malvinas')) && t.tipo !== 'cultural') err(`${w}: el hilo no corresponde al acontecimiento`);
      if (ev && retenidos.has(key) !== (t.retenido === true)) err(`${w}: la marca «retenido» debe coincidir con la retención editorial del acontecimiento (no se levanta)`);
    } else if (t.retenido) err(`${w}: solo los acontecimientos pueden estar retenidos`);

    /* ── sin estado ── */
    if (t.modo === 'sin_estado') {
      if (!MOTIVOS_SIN_ESTADO.includes(t.motivo)) err(`${w}: motivo sin estado inválido`);
      for (const k of ['fechaDeEstado', 'criterio', 'geometria', 'fuente']) if (t[k] !== undefined) err(`${w}: una entrada sin estado no declara «${k}»`);
      if (t.motivo === 'epilogo_editorial' && t.tipo !== 'epilogo') err(`${w}: «epilogo_editorial» solo para epílogos`);
      if (t.tipo === 'epilogo' && t.motivo !== 'epilogo_editorial') err(`${w}: un epílogo es siempre «epilogo_editorial»: no crea ni hereda un estado territorial`);
      if (t.motivo === 'capa_cultural' && t.tipo !== 'cultural') err(`${w}: «capa_cultural» solo para hitos culturales`);
      if (t.tipo === 'cultural' && t.motivo !== 'capa_cultural') err(`${w}: un hito cultural es «capa_cultural»`);
      if (t.motivo === 'prehispanico_sin_politica' && !['scene:s01', 'event:6C:precolonial-diversity'].includes(key)) err(`${w}: «prehispanico_sin_politica» solo para lo anterior a la colonización`);
      if (t.motivo === 'escena_documental_sin_efecto_territorial' && t.tipo !== 'escena') err(`${w}: «escena_documental…» solo para escenas`);
      if (t.marcador) validarMarcador(t, key, w);
      if (t.tipo === 'epilogo' && !String(t.concepto ?? '').trim()) err(`${w}: el epílogo debe registrar su concepto editorial`);
      continue;
    }
    if (t.modo !== 'estado') { err(`${w}: modo inválido`); continue; }
    if (t.tipo === 'epilogo' || t.tipo === 'cultural') err(`${w}: un epílogo o un hito cultural no puede tener estado territorial`);
    if (t.marcador) validarMarcador(t, key, w);

    /* ── fecha ── */
    const f = t.fechaDeEstado;
    const b = f ? fechaBounds(f) : { error: 'falta fechaDeEstado' };
    if (b.error) { err(`${w}: ${b.error}`); continue; }
    if (!TIPOS_FECHA.includes(f.tipo)) err(`${w}: tipo de fecha no admitido para una consulta (${f.tipo})`);
    if (!CERTEZAS.includes(f.certeza)) err(`${w}: la fecha necesita certeza`);
    if (f.tipo === 'intervalo') {
      if (f.semantica !== 'incertidumbre') err(`${w}: un intervalo debe declarar semantica «incertidumbre» (el estado debe valer en todo el rango)`);
      if (days(f.desde, f.hasta) > MAX_INTERVALO_DIAS) err(`${w}: el intervalo supera ${MAX_INTERVALO_DIAS} días; una escena más larga necesita una lectura representativa, no un rango`);
    } else if (f.semantica) err(`${w}: solo un intervalo declara semantica`);
    const c = { lo: b.lo, hi: b.hi };

    /* ── duración ≠ incertidumbre ── */
    const iv0 = t.intervaloNarrativo;
    if (f.tipo === 'intervalo') {
      if (!CAUSAS_INCERTIDUMBRE.includes(t.incertidumbre?.causa)) err(`${w}: un intervalo de consulta expresa que no se sabe qué día es y declara su causa en «incertidumbre.causa» (${CAUSAS_INCERTIDUMBRE.join(', ')}); una duración se conserva en «duracion» o en el intervalo narrativo`);
      if (CRITERIOS_DE_PUNTO.includes(t.criterio)) err(`${w}: «${t.criterio}» apunta a un día documentado: no admite un intervalo (una duración no es una incertidumbre)`);
      if (iv0 && iv0.desde === f.desde && iv0.hasta === f.hasta) err(`${w}: el intervalo de consulta copia el intervalo narrativo de la escena: es una duración, no una incertidumbre`);
      if (t.duracion && t.duracion.desde === f.desde && t.duracion.hasta === f.hasta) err(`${w}: el intervalo de consulta copia la duración del acontecimiento: es una duración, no una incertidumbre`);
      if (DURACION_EN_JUSTIFICACION.test(t.justificacion ?? '') && t.incertidumbre?.causa !== 'operativo_censal') err(`${w}: la justificación describe una duración («período»/«días de…») y no una incertidumbre real`);
      if (t.incertidumbre?.causa === 'conflicto_documental' && !t.conflicto) err(`${w}: «conflicto_documental» exige el conflicto del catálogo en «conflicto»`);
      if (['operativo_censal', 'fecha_no_verificada'].includes(t.incertidumbre?.causa) !== (t.criterio === 'corte_censal')) err(`${w}: «operativo_censal» y «fecha_no_verificada» son solo de los cortes censales (y viceversa)`);
    } else if (t.incertidumbre) err(`${w}: «incertidumbre» solo acompaña a un intervalo`);
    if (t.duracion && t.criterio !== 'inicio_del_acontecimiento') err(`${w}: «duracion» solo se declara con el criterio «inicio_del_acontecimiento»`);

    /* ── criterio ── */
    if (!CRITERIOS.includes(t.criterio)) { err(`${w}: criterio desconocido`); continue; }
    if (!String(t.justificacion ?? '').trim()) err(`${w}: toda fecha de consulta se justifica`);
    if (SEGURO.test(`${t.justificacion ?? ''} ${t.motivoSuprimida ?? ''}`) || SEGURO_MAYUS.test(`${t.justificacion ?? ''} ${t.motivoSuprimida ?? ''}`)) err(`${w}: el texto justificativo contiene lenguaje interno o material no publicable`);
    const esEscena = key.startsWith('scene:');
    const esEvento = key.startsWith('event:');
    if (t.criterio === 'dia_del_acontecimiento') {
      if (esEscena) {
        if (!/^event:/.test(t.fuente ?? '')) err(`${w}: «dia_del_acontecimiento» exige fuente «event:<clave>»`);
        else {
          const k = t.fuente.slice(6);
          if (!(SE[key.slice(6)] ?? []).includes(k)) err(`${w}: el acontecimiento ${k} no pertenece a la escena`);
          const o = entradas[t.fuente];
          if (!o?.fechaDeEstado) err(`${w}: el acontecimiento ${k} no tiene fecha de estado`);
          else if (!same(cotas(o.fechaDeEstado), c)) err(`${w}: debe coincidir con la fecha del acontecimiento ${k}`);
        }
      } else if (esEvento) {
        const ev = eventoDe(key);
        const est = ev ? fechaEstructuradaDeEvento(ev) : null;
        if (est?.conflicto) err(`${w}: ${est.conflicto}`);
        else if (est) { if (!same(cotas({ ...est, certeza: 'alta' }), c)) err(`${w}: debe coincidir con la fecha estructurada del acontecimiento (${est.valor})`); }
        else {
          if (RANGO_EN_TEXTO.test(String(ev?.date ?? ''))) err(`${w}: el acontecimiento dura varios días («${ev.date}»): su consulta usa «inicio_del_acontecimiento» con su «duracion», no un día ni un intervalo de incertidumbre`);
          const anios = [...String(ev?.date ?? '').matchAll(/\b(\d{4})\b/g)].map((m) => Number(m[1]));
          if (!anios.length || !anios.some((y) => `${y}-01-01` <= c.hi && `${y}-12-31` >= c.lo)) err(`${w}: la fecha transcripta no concuerda con el año que declara el acontecimiento`);
        }
      } else err(`${w}: «dia_del_acontecimiento» solo en escenas y acontecimientos`);
    } else if (t.criterio === 'inicio_del_acontecimiento') {
      const d = t.duracion;
      const ev = esEvento ? eventoDe(key) : null;
      if (!esEvento || !ev) err(`${w}: «inicio_del_acontecimiento» es solo de acontecimientos`);
      else if (!d || !ISO.test(d.desde ?? '') || !ISO.test(d.hasta ?? '') || d.desde.length !== 10 || d.hasta.length !== 10 || d.desde >= d.hasta) err(`${w}: «inicio_del_acontecimiento» exige la «duracion» {desde, hasta} en días, con desde < hasta`);
      else {
        if (!String(ev.date ?? '').startsWith(`${d.desde} – ${d.hasta}`)) err(`${w}: la duración (${d.desde} – ${d.hasta}) debe ser la que declara el acontecimiento («${ev.date}»)`);
        if (f.tipo !== 'dia' || f.valor !== d.desde) err(`${w}: «inicio_del_acontecimiento» consulta el primer día documentado (${d.desde})`);
      }
    } else if (t.criterio === 'fecha_de_norma') {
      const n = jur.normas[t.fuente];
      if (!n) err(`${w}: «fecha_de_norma» exige una norma de la tabla de atribuciones en «fuente» (${t.fuente})`);
      else {
        const nf = n.fecha.length === 4 ? [`${n.fecha}-01-01`, `${n.fecha}-12-31`] : [n.fecha, n.fecha];
        if (nf[0] < c.lo || nf[1] > c.hi) err(`${w}: la fecha de consulta no incluye la fecha de la norma ${t.fuente} (${n.fecha})`);
      }
    } else if (t.criterio === 'corte_censal') {
      const m = /^census:(corte-(\d{4}))$/.exec(t.fuente ?? '');
      const cut = m ? viewer.cortes.find((x) => x.periodId === m[1]) : null;
      if (!cut) err(`${w}: «corte_censal» exige fuente «census:<corte>» existente`);
      else {
        const jc = jur.cortes[String(cut.year)];
        const esperado = jc ? { lo: jc.censo.desde, hi: jc.censo.hasta } : { lo: `${cut.year}-01-01`, hi: `${cut.year}-12-31` };
        if (!same(esperado, c)) err(`${w}: la fecha del censo debe salir de la tabla de atribuciones (${esperado.lo}…${esperado.hi}) y no es la que figura`);
        if (!jc && f.tipo !== 'anio') err(`${w}: sin fecha verificada, el censo se consulta por año completo`);
        if (jc && !jc.censo.verificada && (f.tipo !== 'intervalo' && f.tipo !== 'anio' || f.certeza === 'alta')) err(`${w}: la fecha del censo no está verificada y no puede declararse con certeza alta ni como día`);
      }
      if (!esEscena && !key.startsWith('census:')) err(`${w}: «corte_censal» solo en censos y escenas que terminan en un censo`);
    }

    /* ── escenas: intervalo narrativo ── */
    if (esEscena) {
      const iv = t.intervaloNarrativo;
      const sc = escenaPorId.get(key.slice(6));
      if (!iv || !ISO.test(iv.desde ?? '') || (iv.hasta !== null && !ISO.test(iv.hasta ?? ''))) err(`${w}: falta el intervalo narrativo estructurado`);
      else {
        if (iv.hasta !== null && iv.desde > iv.hasta) err(`${w}: intervalo narrativo invertido`);
        if (c.lo < iv.desde || (iv.hasta !== null && c.hi > iv.hasta)) err(`${w}: la fecha de consulta (${c.lo}…${c.hi}) queda fuera del intervalo narrativo (${iv.desde}…${iv.hasta ?? 'abierto'})`);
        if (t.criterio === 'inicio_de_la_escena' && c.lo !== iv.desde) err(`${w}: «inicio_de_la_escena» debe empezar donde empieza la escena (${iv.desde})`);
        if (t.criterio === 'fin_de_la_escena' && (iv.hasta === null || c.hi !== iv.hasta)) err(`${w}: «fin_de_la_escena» debe terminar donde termina la escena`);
        const arriba = [...String(sc?.date?.display ?? '').matchAll(/\b(\d{4})\b/g)].map((m) => Number(m[1]));
        if (arriba.length && (Number(iv.desde.slice(0, 4)) !== Math.min(...arriba) && !/^(?:\d{1,2}\b)/.test(sc.date.display))) warnings.push(`${w}: el intervalo narrativo no empieza en el primer año de «${sc.date.display}»`);
      }
      if (t.criterio === 'lectura_representativa') {
        info.lecturas++;
        if (!t.revision?.nivel || !String(t.revision?.motivo ?? '').trim()) err(`${w}: una lectura representativa exige «revision» (nivel y motivo) para la revisión del autor`);
      }
      if (t.revision) info.revision.push({ id: key, nivel: t.revision.nivel, criterio: t.criterio, fecha: f, motivo: t.revision.motivo, intervaloNarrativo: iv ?? null });
    } else if (t.intervaloNarrativo) err(`${w}: el intervalo narrativo es solo de las escenas`);

    /* ── conflictos ── */
    if (t.conflicto) {
      const cf = catConflictos.get(t.conflicto);
      if (!cf) err(`${w}: conflicto desconocido (${t.conflicto})`);
      else if (cf.resolucion === 'abierta' && cf.tema === 'fecha' && f.tipo !== 'intervalo') err(`${w}: hay un conflicto de fecha abierto (${t.conflicto}); la fecha de consulta debe ser un intervalo, no un día artificial`);
    }
    /* ── geometría y guerra de 1982 ── */
    if (!['permitida', 'suprimida'].includes(t.geometria)) err(`${w}: geometria inválida`);
    if (t.geometria === 'suprimida' && !String(t.motivoSuprimida ?? '').trim()) err(`${w}: la geometría suprimida declara su motivo`);
    if (t.geometria !== 'suprimida' && t.motivoSuprimida) err(`${w}: motivoSuprimida sin geometría suprimida`);
    if (war) {
      const toca = c.lo <= war.hasta && c.hi >= war.desde;
      if (toca && t.geometria !== 'suprimida') err(`${w}: la consulta (${c.lo}…${c.hi}) toca la guerra de 1982 (${war.desde}…${war.hasta}): la geometría debe quedar suprimida`);
      if (!toca && t.geometria === 'suprimida') err(`${w}: geometría suprimida fuera de la guerra de 1982`);
    }
  }

  /* orden narrativo: se informa, no se corrige */
  let prev = null;
  for (const id of story.sequence) {
    const t = entradas[`scene:${id}`];
    if (t?.modo !== 'estado') continue;
    const lo = cotas(t.fechaDeEstado)?.lo;
    if (prev && lo && lo < prev.lo) info.orden.push({ de: prev.id, a: id, desde: prev.lo, hasta: lo });
    if (lo) prev = { id, lo };
  }
  info.guerra = war;
  return { errors, warnings, info };
}

/* ───────────────────────── documento publicable ───────────────────────── */
export function buildTiemposDoc(src, ctx) {
  const { errors, info } = validateTiempos(src, ctx);
  if (errors.length) throw new Error('fechas de estado inválidas: ' + errors.join(' | '));
  const { story, eventos, viewer, inputs } = ctx;
  const E = eventos.events;
  const escena = new Map(story.scenes.map((s) => [s.id, s]));
  const narrativa = (key, t) => {
    if (key.startsWith('scene:')) { const s = escena.get(key.slice(6)); return { display: s.date.display, precision: s.date.precision, ...(t.intervaloNarrativo ? { desde: t.intervaloNarrativo.desde, hasta: t.intervaloNarrativo.hasta } : {}) }; }
    if (key.startsWith('census:')) { const c = viewer.cortes.find((x) => `census:${x.periodId}` === key); return { display: String(c.year), precision: 'year' }; }
    if (key.startsWith('event:')) {
      const ev = E[key.slice(6)] ?? eventos.cultural.eventos.find((c) => `event:${c.key}` === key);
      return ev ? { display: String(ev.date ?? ev.title), precision: ev.history?.precision ?? 'declarada' } : undefined;
    }
    return undefined;
  };
  const entradas = {};
  const counts = { entradas: 0, escenas: 0, censos: 0, acontecimientos: 0, culturales: 0, epilogos: 0, conEstado: 0, sinEstado: 0, geometriaSuprimida: 0, lecturasRepresentativas: 0, retenidos: 0, conConflicto: 0 };
  for (const key of Object.keys(src.entradas).sort()) {
    const t = src.entradas[key];
    counts.entradas++;
    if (key.startsWith('scene:')) counts.escenas++; else if (key.startsWith('census:')) counts.censos++; else if (key.startsWith('epilogo:')) counts.epilogos++; else if (t.tipo === 'cultural') counts.culturales++; else counts.acontecimientos++;
    const fn = narrativa(key, t);
    if (t.modo === 'sin_estado') {
      counts.sinEstado++;
      entradas[key] = { modo: 'sin_estado', tipo: t.tipo, hilo: t.hilo, motivo: t.motivo, ...(fn ? { fechaNarrativa: fn } : {}), ...(t.marcador ? { marcador: t.marcador } : {}) };
      continue;
    }
    counts.conEstado++;
    if (t.geometria === 'suprimida') counts.geometriaSuprimida++;
    if (t.criterio === 'lectura_representativa') counts.lecturasRepresentativas++;
    if (t.retenido) counts.retenidos++;
    if (t.conflicto) counts.conConflicto++;
    entradas[key] = {
      modo: 'estado', tipo: t.tipo, hilo: t.hilo,
      fechaDeEstado: t.fechaDeEstado, criterio: t.criterio, ...(t.fuente ? { fuente: t.fuente } : {}), ...(t.incertidumbre ? { incertidumbre: t.incertidumbre } : {}), ...(t.duracion ? { duracion: t.duracion } : {}), justificacion: t.justificacion,
      fechaNarrativa: fn, geometria: t.geometria, ...(t.motivoSuprimida ? { motivoSuprimida: t.motivoSuprimida } : {}),
      ...(t.marcador ? { marcador: t.marcador } : {}), ...(t.conflicto ? { conflicto: t.conflicto } : {}), ...(t.retenido ? { retenido: true } : {}),
    };
  }
  return {
    schemaVersion: 1, role: 'state_dates',
    label: 'Fechas de estado de las entradas de la cronología',
    contrato: 'H0',
    nota: 'La fecha de estado es la que consulta el resolutor; no sustituye la fecha histórica de la escena ni la de sus acontecimientos. Un intervalo expresa que el estado debe valer en todo el rango.',
    guerra1982: info.guerra,
    inputsSha256: inputs,
    counts,
    entradas,
  };
}

/** Listado para revisión humana: lecturas representativas y decisiones editoriales. No se publica. */
export function listaDeRevision(src, ctx) {
  const { info } = validateTiempos(src, ctx);
  const orden = { alto: 0, medio: 1, bajo: 2 };
  return { lecturas: info.revision.sort((a, b) => (orden[a.nivel] - orden[b.nivel]) || a.id.localeCompare(b.id)), ordenNoMonotono: info.orden };
}

export const stable = (obj) => JSON.stringify(obj) + '\n';
