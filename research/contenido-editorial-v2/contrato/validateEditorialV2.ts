/**
 * Reglas de verificación del contrato editorial v2 (consolidación 5H). Complementan —no reemplazan— a `validateAtlasData`
 * (3A) y a `validateEditorial` (5D). No «detectan» un dato histórico falso pero bien formado: hacen imposible publicar un
 * hecho sin procedencia, sin localizador, con fechas incoherentes, con una corrección de la Fase 5C deshecha, con una
 * consulta o una revisión inventadas, o declarado «validado» por superar pruebas automáticas.
 */
import type { IntegrityIssue } from '../../../frontend/src/domain/validate';
import {
  ESTADOS_FECHA_V2,
  LECTURAS_V2,
  RANGO_LECTURA,
  USO_VALORES_V2,
  toEditorialBeats,
  type EditorialEventV2,
  type Incidencia,
  type PeriodV2,
  type SourceLinkV2,
  type SourceV2,
} from './editorial.v2.types';

export interface Reference4C {
  /** `events.review.json` de la Fase 4C (solo lectura). */
  events: Array<{ id: string; editorial: { estado: string; fuentes: Array<{ sourceId: string; locator: string }> } }>;
}
export interface ExcludedV2 {
  conditioned: Array<{ id: string }>;
}
export interface EditorialV2Input {
  events: EditorialEventV2[];
  periods: PeriodV2[];
  sources: SourceV2[];
  excluded?: ExcludedV2;
  reference4c?: Reference4C;
  /** Ids de fuentes ya existentes en el paquete de datos (p. ej. `conicet-deptos-censales`). */
  knownSourceIds?: string[];
  /** Ids de acontecimientos que deben seguir retenidos (Salinas Grandes). */
  retainedEventIds?: string[];
}

/** Elimina lo que está entre comillas angulares: lo citado no se somete al vocabulario. */
export const outsideQuotes = (s: string): string => s.replace(/«[^»]*»/g, '');

export const FORBIDDEN_OUTSIDE_QUOTES: ReadonlyArray<{ re: RegExp; why: string }> = [
  { re: /\bvac[ií][oa]s?\b/i, why: '«vacío» aplicado a un espacio' },
  { re: /\bdesiert[oa]s?\b/i, why: '«desierto» fuera de una cita de época' },
  { re: /\bindios?\s+b[aá]rbaros?\b/i, why: '«indios bárbaros» fuera de una cita de época' },
  { re: /\bmataco/i, why: '«mataco» (término que los hablantes consideran despectivo) fuera de una cita' },
];
/** Marcadores que el validador 3A rechaza como fuente: no deben aparecer ni en los textos (se escribe «capas del IGN»). */
export const RESTRICTED_IN_TEXT = /\banida\b|\bby-nc-nd\b/i;

/** Afirmaciones que la Fase 5C DESCARTÓ: no pueden volver a aparecer (ni siquiera entre comillas, salvo donde se indica). */
export const DISCARDED_CLAIMS: ReadonlyArray<{ re: RegExp; why: string }> = [
  { re: /«remover»|haber\s+removido\s+antes|remover\s+(antes\s+)?a\s+los|removi\w*\s+(antes\s+)?a\s+los\s+(pueblos|«?indios)/i, why: 'E-03: «remover» no es palabra de la Ley 947 (dice «sometimiento o desalojo»)' },
  { re: /(sancionad[ao]|sanci[oó]n|dada)\s+(de\s+la\s+ley\s+)?(el|del)\s+5\s+de\s+octubre\s+de\s+1878/i, why: 'E-04: el 5 de octubre de 1878 no es una fecha de sanción firme' },
  { re: /(sancion\w+|sanci[oó]n)\s+(de\s+la\s+ley\s+)?(el|del)\s+21\s+de\s+julio\s+de\s+1951/i, why: 'E-07: la sanción de la Ley 14.037 fue el 20 de julio (no el 21)' },
  { re: /la\s+ley\s+(les\s+|le\s+)?(asign|dio|puso|otorg|impuso|llam|denomin)\w*\s+(el\s+|los\s+)?(nombres?|denominaci)/i, why: 'E-06: la Ley 14.037 no dio nombre a las provincias (el artículo se retiró)' },
  { re: /nombres?\s+[^.]{0,60}adoptados\s+por\s+(las\s+)?primeras\s+constituciones/i, why: 'E-06: afirmación de 4C sin verificar para La Pampa' },
  { re: /texto\s+consolidado\s+describe\s+un\s+territorio|la\s+nueva\s+provincia\s+tendr[aá]\s+los\s+siguientes\s+l[ií]mites|paralelo\s+52[º°]\s*30/i, why: 'E-01: el párrafo de límites del art. 1 de la Ley 23.775 fue observado y no es disposición de la ley' },
  { re: /promulgad[ao]\s+(el\s+)?10\s+de\s+mayo\s+de\s+1990\s+(por|mediante)\s+(el\s+)?decreto\s+905/i, why: 'E-02: la promulgación fue parcial' },
  { re: /(Real\s+C[eé]dula\s+del\s+5\s+de\s+agosto\s+de\s+1783)(?![^.]{0,80}(Real\s+Orden|otras\s+fuentes|algunas\s+fuentes))/i, why: 'E-08: el acto de 1783 es una Real Orden (algunas fuentes lo llaman Real Cédula) y debe decirlo' },
];

const isoParts = (iso: string): { y: number; m?: number; d?: number } | null => {
  const m = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(iso);
  return m ? { y: Number(m[1]), m: m[2] ? Number(m[2]) : undefined, d: m[3] ? Number(m[3]) : undefined } : null;
};

function* strings(v: unknown, path = ''): Generator<[string, string]> {
  if (typeof v === 'string') yield [path, v];
  else if (Array.isArray(v)) for (const [i, x] of v.entries()) yield* strings(x, `${path}[${i}]`);
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) yield* strings(x, path ? `${path}.${k}` : k);
}
function* keys(v: unknown, path = ''): Generator<[string, string, unknown]> {
  if (Array.isArray(v)) for (const [i, x] of v.entries()) yield* keys(x, `${path}[${i}]`);
  else if (v && typeof v === 'object') {
    for (const [k, x] of Object.entries(v)) {
      yield [path ? `${path}.${k}` : k, k, x];
      yield* keys(x, path ? `${path}.${k}` : k);
    }
  }
}

const NC_ND = /\bnd\b|nc-nd|sin\s+obras?\s+derivadas?/i;
const RESTRICTIVE = /\bnc\b|\bnd\b|nc-nd|nc-sa|no\s*comercial|sin\s+obras?\s+derivadas?|derechos\s+reservados/i;
const SEARCHABLE_3A = /anida|\bby-nc-nd\b|\bnc-nd\b|sin\s+obras?\s+derivadas?|no\s*derivatives?/i;

export function validateEditorialV2(input: EditorialV2Input): IntegrityIssue[] {
  const issues: IntegrityIssue[] = [];
  const err = (code: string, where: string, message: string) => issues.push({ severity: 'error', code, where, message });
  const sourceById = new Map(input.sources.map((s) => [s.id, s]));
  const known = new Set([...(input.knownSourceIds ?? []), ...sourceById.keys()]);
  const retained = new Set(input.retainedEventIds ?? []);
  const ref4c = new Map((input.reference4c?.events ?? []).map((e) => [e.id, e]));
  const idsSeen = new Set<string>();

  const checkLink = (w: string, l: SourceLinkV2, allowed?: string[]) => {
    if (!l.locator?.trim() || !l.soporta?.trim()) err('v2-fuentes', w, `El enlace a ${l.sourceId} no tiene localizador o no dice qué respalda.`);
    if (!LECTURAS_V2.includes(l.lectura)) err('v2-lectura', w, `Lectura fuera del vocabulario: ${l.lectura}.`);
    if (allowed && !allowed.includes(l.sourceId)) err('v2-fuentes', w, `El enlace a ${l.sourceId} no figura en sourceIds.`);
    const s = sourceById.get(l.sourceId);
    if (!s && !known.has(l.sourceId)) err('v2-fuentes', w, `Fuente inexistente: ${l.sourceId}.`);
    else if (s?.editorial && RANGO_LECTURA[l.lectura] > RANGO_LECTURA[s.editorial.lectura]) {
      err('v2-lectura', w, `El enlace a ${l.sourceId} declara «${l.lectura}» pero la fuente declara «${s.editorial.lectura}».`);
    }
    if (s?.editorial && NC_ND.test(s.editorial.licenciaObra.name) && (l.rol === 'texto_primario' || l.rol === 'apoyo_academico')) {
      err('v2-nd-respaldo', w, `La obra ${l.sourceId} (licencia NC-ND) solo puede figurar como contexto o contraste, no como respaldo de un hecho.`);
    }
  };

  /* ─── Acontecimientos ─── */
  for (const e of input.events) {
    const w = `event:${e.id}`;
    const ed = e.editorial;
    if (idsSeen.has(e.id)) err('v2-id', w, 'Id repetido.');
    idsSeen.add(e.id);
    if (retained.has(e.id)) err('v2-retenido', w, 'Un acontecimiento retenido no puede figurar entre los acontecimientos.');
    if (e.validation.status === 'validated') err('v2-validated', w, 'Un acontecimiento editorial no puede figurar «validado» sin revisión humana registrada.');

    /* Fechas */
    const facetas: Array<{ faceta: string; f: (typeof ed.fechas)[string] }> = [
      ...Object.entries(ed.fechas).map(([faceta, f]) => ({ faceta, f })),
      ...(ed.hitos ?? []).map((h) => ({ faceta: h.faceta, f: h })),
    ];
    const seen = new Set<string>();
    for (const { faceta, f } of facetas) {
      const k = `${faceta}|${f.hito ?? ''}`;
      if (seen.has(k)) err('v2-fecha-duplicada', w, `Faceta repetida sin hito distinto: ${faceta}${f.hito ? ` / ${f.hito}` : ''}.`);
      seen.add(k);
      if (!ESTADOS_FECHA_V2.includes(f.estado)) err('v2-fecha-estado', w, `Estado de fecha fuera del vocabulario: ${f.estado}.`);
      if (f.estado === 'no_encontrada' || f.estado === 'no_aplica') {
        if (f.fecha !== null) err('v2-fecha-estado', w, `La faceta ${faceta} está «${f.estado}» pero trae fecha.`);
      } else {
        if (f.fecha === null) err('v2-fecha-estado', w, `La faceta ${faceta} no tiene fecha: debe ser «no_encontrada» o «no_aplica».`);
        if (!f.fuente && f.estado !== 'solo_secundaria') err('v2-fecha-fuente', w, `La faceta ${faceta} no cita fuente.`);
        if (f.estado === 'solo_secundaria' && !f.nota?.trim()) err('v2-fecha-fuente', w, `La faceta ${faceta} solo tiene respaldo secundario no registrado: debe explicarlo en la nota.`);
      }
      if (f.fuente && !known.has(f.fuente)) err('v2-fecha-fuente', w, `Fuente de fecha inexistente: ${f.fuente}.`);
      if (f.fecha !== null && f.fecha !== undefined && faceta !== 'intervalo' && !isoParts(f.fecha)) err('v2-fecha-formato', w, `Fecha no ISO parcial: ${f.fecha}.`);
      if (f.estado === 'discrepancia_entre_fuentes') {
        if ((f.alternativas?.length ?? 0) < 2) err('v2-fecha-alternativas', w, 'Una discrepancia exige al menos dos alternativas con su fuente.');
        for (const a of f.alternativas ?? []) {
          if (!known.has(a.fuente)) err('v2-fecha-fuente', w, `Fuente de alternativa inexistente: ${a.fuente}.`);
          if (!a.base.trim()) err('v2-fecha-alternativas', w, 'Cada alternativa debe indicar su fundamento.');
        }
      } else if (f.alternativas?.length) {
        err('v2-fecha-alternativas', w, 'Solo una faceta en discrepancia lleva alternativas.');
      }
    }
    const acto = ed.fechas.acto;
    if (!acto) err('v2-acto', w, 'Falta la faceta «acto».');
    else if (acto.fecha) {
      const p = isoParts(acto.fecha);
      if (p && p.y !== e.actDate.year) err('v2-acto', w, `El año de la faceta «acto» (${p.y}) no coincide con actDate (${e.actDate.year}).`);
      if (p?.m !== undefined && e.actDate.month !== undefined && p.m !== e.actDate.month) err('v2-acto', w, 'El mes de «acto» no coincide con actDate.');
      if (p?.d !== undefined && e.actDate.day !== undefined && p.d !== e.actDate.day) err('v2-acto', w, 'El día de «acto» no coincide con actDate.');
      if (e.actDate.day !== undefined && p?.d === undefined) err('v2-acto', w, 'actDate tiene día pero la faceta «acto» no: una fecha menos precisa no puede mostrarse con más precisión.');
    }
    const iv = ed.fechas.intervalo;
    if (iv) {
      const m = /^(\d{4})\/(\d{4})$/.exec(iv.fecha ?? '');
      if (!m) err('v2-intervalo', w, 'El intervalo debe ser AAAA/AAAA.');
      else if (Number(m[1]) > Number(m[2])) err('v2-intervalo', w, 'El intervalo termina antes de empezar.');
      if (iv.extremos === 'divergentes' && ((iv.alternativas?.length ?? 0) < 2 || !ed.incidencias.some((i) => i.tipo === 'discrepancia_de_fechas'))) {
        err('v2-intervalo', w, 'Un intervalo con extremos divergentes exige dos alternativas y una incidencia de discrepancia de fechas.');
      }
    }

    /* Fuentes y localizadores */
    const linkedIds = new Set(ed.fuentes.map((l) => l.sourceId));
    for (const id of e.sourceIds) if (!linkedIds.has(id)) err('v2-fuentes', w, `La fuente ${id} figura en sourceIds pero ningún enlace con localizador la respalda.`);
    for (const l of ed.fuentes) checkLink(w, l, e.sourceIds);
    for (const id of [ed.fuentePrincipal.sourceId]) if (!linkedIds.has(id)) err('v2-fuentes', w, `La fuente principal ${id} no tiene enlace.`);

    /* Consecuencias: solo con fuente */
    for (const [i, c] of (ed.consecuencias ?? []).entries()) {
      const ww = `${w}:consecuencia[${i}]`;
      if (!c.texto.trim()) err('v2-consecuencia', ww, 'Consecuencia vacía.');
      if (c.fuentes.length === 0) err('v2-consecuencia', ww, 'Una consecuencia sin fuente no se registra.');
      for (const l of c.fuentes) checkLink(ww, l, e.sourceIds);
      if (!['politica', 'territorial', 'indigena'].includes(c.tipo)) err('v2-consecuencia', ww, `Tipo fuera del vocabulario: ${c.tipo}.`);
    }

    /* Corroboración */
    const co = ed.corroboracion;
    if ((ed.estado === 'solida') !== (co.grado === 'corroborado')) err('v2-corroboracion', w, 'El estado y el grado de corroboración no coinciden.');
    if (co.grado === 'condicionado' && co.reservas.length === 0) err('v2-corroboracion', w, 'Un hecho condicionado debe declarar sus reservas.');
    const bloqueantes = ed.incidencias.filter((i: Incidencia) => i.bloqueaCorroboracion && i.estado !== 'aparente_resuelta');
    if (co.grado === 'corroborado') {
      const primario = ed.fuentes.some((l) => l.rol === 'texto_primario' && (l.lectura === 'texto_completo' || l.lectura === 'parcial'));
      const grupos = new Set(
        ed.fuentes
          .filter((l) => l.rol === 'apoyo_academico' && (l.lectura === 'texto_completo' || l.lectura === 'parcial'))
          .map((l) => sourceById.get(l.sourceId)?.editorial?.grupoIndependencia ?? `?${l.sourceId}`),
      );
      if (!primario && grupos.size < 2) err('v2-corroboracion', w, 'Corroborado exige un texto primario leído o dos grupos de investigación independientes con lectura de los pasajes.');
      if (bloqueantes.length > 0) err('v2-corroboracion', w, `Corroborado con incidencias que lo bloquean: ${bloqueantes.map((i) => i.id).join(', ')}.`);
    }
    for (const i of ed.incidencias) {
      for (const id of i.fuentes) if (!known.has(id)) err('v2-incidencia', w, `Fuente inexistente en la incidencia ${i.id}: ${id}.`);
      if (i.decision !== undefined && !/^D-\d{2}$/.test(i.decision)) err('v2-incidencia', w, `Referencia de decisión inválida: ${i.decision}.`);
    }

    /* Estado editorial: cinco cosas distintas */
    const ee = e.editorial.estadoEditorial;
    if ((ee.corroboracionDocumental === 'corroborada') !== (co.grado === 'corroborado')) err('v2-estado-editorial', w, 'corroboracionDocumental no coincide con corroboracion.grado.');
    if ((ee.revisionEditorialHumana !== 'pendiente' && !ee.registros?.revisionEditorialHumana) || (ee.revisionHistoricaEspecializada !== 'pendiente' && !ee.registros?.revisionHistoricaEspecializada)) {
      err('v2-estado-editorial', w, 'Una revisión no pendiente exige su registro (quién, cuándo, referencia): superar pruebas automáticas no es una revisión.');
    }
    if (ee.publicacion !== 'no_publicado') err('v2-estado-editorial', w, 'En 5H ningún registro está publicado.');
    if ((e.cartographicRelation.status === 'none') !== (ee.autorizacionCartografica === 'sin_cartografia')) err('v2-estado-editorial', w, 'autorizacionCartografica no coincide con cartographicRelation.');
    if (ee.autorizacionDerechos === 'autorizada') err('v2-estado-editorial', w, 'Los derechos no están autorizados: requiere revisión jurídica registrada.');
    if (e.editorial.candidatoProvisional !== (ed.trazabilidad.estadoEn4C === 'condicionada' && ed.estado === 'solida')) err('v2-estado-editorial', w, 'candidatoProvisional debe ser true solo para los acontecimientos que eran condicionados en 4C y 5C/5H promovió a candidatos provisionales.');

    /* Trazabilidad con 4C */
    const tr = ed.trazabilidad;
    const kept = new Set(tr.fuentes4CConservadas.map((x) => `${x.sourceId}|${x.locator}`));
    for (const x of tr.fuentes4CConservadas) if (!ed.fuentes.some((l) => l.sourceId === x.sourceId && l.locator === x.locator)) err('v2-trazabilidad', w, `Se declara conservado el enlace ${x.sourceId} «${x.locator}» pero no está en fuentes.`);
    for (const x of tr.fuentes4CRetiradas) if (!x.motivo.trim()) err('v2-trazabilidad', w, 'Un enlace de 4C retirado debe tener motivo.');
    if (tr.idEn4C) {
      const r = ref4c.get(tr.idEn4C);
      if (input.reference4c && !r) err('v2-trazabilidad', w, `El id de 4C ${tr.idEn4C} no existe en el paquete original.`);
      if (r) {
        const all = new Set(r.editorial.fuentes.map((x) => `${x.sourceId}|${x.locator}`));
        const declared = new Set([...kept, ...tr.fuentes4CRetiradas.map((x) => `${x.sourceId}|${x.locator}`)]);
        for (const a of all) if (!declared.has(a)) err('v2-trazabilidad', w, `El enlace de 4C «${a}» no está ni conservado ni retirado con motivo.`);
        for (const d of declared) if (!all.has(d)) err('v2-trazabilidad', w, `Se declara un enlace de 4C que no existe en el original: «${d}».`);
        if (r.editorial.estado !== tr.estadoEn4C) err('v2-trazabilidad', w, 'estadoEn4C no coincide con el original.');
      }
    } else err('v2-trazabilidad', w, 'Todo acontecimiento de este paquete existía en 4C: falta idEn4C.');

    /* Sensibilidad */
    const sn = ed.sensibilidad;
    if (sn.consulta.estado === 'realizada' && !sn.consulta.registro) err('v2-consulta', w, 'No se puede dar por realizada una consulta sin registro (quién, cuándo, referencia).');
    if (sn.contenidoIndigena) {
      const hayVoz = ed.fuentes.some((l) => l.rol === 'autoria_indigena' || l.rol === 'autoria_indigena_mediada');
      if (!hayVoz && !ed.incidencias.some((i) => i.tipo === 'falta_de_fuente')) err('v2-voz', w, 'Contenido indígena sin fuente de autoría indígena: debe registrar la incidencia «falta_de_fuente».');
      if (sn.consulta.estado !== 'realizada' && e.validation.status === 'validated') err('v2-consulta', w, 'Contenido indígena no puede estar validado sin consulta realizada.');
    }

    /* Incertidumbre */
    for (const d of ed.detalleIncertidumbre) {
      if (d.tipo === 'discrepancia_de_fechas' && !ed.incidencias.some((i) => i.tipo === 'discrepancia_de_fechas')) err('v2-incertidumbre', w, 'Discrepancia de fechas sin incidencia registrada.');
      if (d.tipo === 'lectura_limitada' && !ed.fuentes.some((l: SourceLinkV2) => l.lectura !== 'texto_completo')) err('v2-incertidumbre', w, 'Lectura limitada declarada pero todos los enlaces son de texto completo.');
    }
    if (e.uncertainty.kinds.includes('conflicting_sources') && (e.uncertainty.conflictingSourceIds?.length ?? 0) < 2) err('v2-incertidumbre', w, '«Fuentes contradictorias» exige dos fuentes en conflicto.');

    /* Ubicación */
    if (ed.ubicacion.coordenadas !== null) err('v2-ubicacion', w, 'Ningún acontecimiento editorial lleva coordenadas.');
    if (e.location.status !== 'unlocated') err('v2-ubicacion', w, 'El acontecimiento debe estar sin ubicar hasta que haya fuente de coordenadas con licencia verificada.');
    for (const l of ed.ubicacion.lugares ?? []) {
      if (l.coordenadasPendientes !== true) err('v2-ubicacion', w, `El lugar «${l.nombre}» debe declarar coordenadasPendientes = true.`);
      if ('coordenadas' in l || 'coordinates' in l) err('v2-ubicacion', w, `El lugar «${l.nombre}» no puede traer coordenadas.`);
    }
    if (e.cartographicRelation.status !== 'none') err('v2-relacion', w, 'No se admite relación con geometrías en este paquete.');

    /* Vocabulario, marcadores y afirmaciones descartadas */
    for (const [path, text] of strings(e)) {
      if (RESTRICTED_IN_TEXT.test(text)) err('v2-restringido', w, `Marcador restringido en ${path}.`);
      const fuera = outsideQuotes(text);
      for (const { re, why } of FORBIDDEN_OUTSIDE_QUOTES) if (re.test(fuera)) err('v2-vocabulario', w, `${why} en ${path}.`);
      if (!path.startsWith('editorial.trazabilidad')) for (const { re, why } of DISCARDED_CLAIMS) if (re.test(text)) err('v2-descartada', w, `${why} (en ${path}).`);
    }
  }

  /* ─── Reglas críticas por acontecimiento (correcciones de la Fase 5C) ─── */
  const ev = (id: string) => input.events.find((x) => x.id === id);
  const critical = (id: string, fn: (e: EditorialEventV2, w: string) => void) => { const e = ev(id); if (e) fn(e, `event:${id}`); };
  critical('alzamiento-diaguita-1630', (e, w) => {
    const iv = e.editorial.fechas.intervalo;
    const fechas = new Set((iv?.alternativas ?? []).map((a) => a.fecha));
    if (!iv || iv.extremos !== 'divergentes' || !['1630/1637', '1630/1640', '1630/1643'].every((x) => fechas.has(x))) err('v2-5c-alzamiento', w, 'El cierre debe registrarse como extremos divergentes con 1637, 1640 y 1643, sin fecha única.');
    if (e.actDate.year !== 1630 || !/var[ií]a|var[ií]an/i.test(e.actDate.label)) err('v2-5c-alzamiento', w, 'La etiqueta de actDate debe decir que el cierre varía según los autores.');
    if (!e.editorial.incidencias.some((i) => i.id === 'diaguita-voz' && i.tipo === 'falta_de_fuente') || e.editorial.sensibilidad.consulta.estado !== 'no_iniciada') err('v2-5c-alzamiento', w, 'Falta registrar la ausencia de voz indígena y que no hubo consulta.');
    if (!/coloni/i.test(e.editorial.explicacionAmpliada) || !/gobernador/i.test(e.editorial.explicacionAmpliada)) err('v2-5c-alzamiento', w, 'La explicación debe documentar el sesgo de las fuentes coloniales.');
  });
  critical('ley-947-1878', (e, w) => {
    const a = e.editorial.fechas.acto;
    if (e.actDate.day !== undefined || a?.estado !== 'discrepancia_entre_fuentes' || a.fecha !== '1878-10') err('v2-5c-ley947', w, 'La fecha debe ser «octubre de 1878» con la discrepancia 4/5 registrada.');
    const al = new Set((a?.alternativas ?? []).map((x) => x.fecha));
    if (!al.has('1878-10-04') || !al.has('1878-10-05')) err('v2-5c-ley947', w, 'Deben conservarse las alternativas 4 y 5 de octubre.');
  });
  critical('ley-14037-1951', (e, w) => {
    const f = e.editorial.fechas;
    if (f.acto?.fecha !== '1951-07-20' || f.promulgacion?.fecha !== '1951-08-08' || !(e.editorial.hitos ?? []).some((h) => h.faceta === 'implementacion' && h.fecha === '1953-06-04')) err('v2-5c-ley14037', w, 'Deben distinguirse sanción (1951-07-20), promulgación (1951-08-08) e implementación (asunción 1953-06-04).');
    if (!/retir/i.test(e.editorial.explicacionAmpliada) || !/no\s+(estaban|ten[ií]a|dio)/i.test(e.editorial.explicacionAmpliada)) err('v2-5c-ley14037', w, 'Debe decir que los nombres no estaban en la ley y que el artículo se retiró.');
  });
  critical('ley-23775-1990', (e, w) => {
    const p = e.editorial.fechas.promulgacion;
    if (!p || !/parcial/i.test(`${p.hito ?? ''} ${p.nota ?? ''}`) || !e.editorial.incidencias.some((i) => i.id === 'ley23775-veto')) err('v2-5c-ley23775', w, 'Debe registrar la promulgación parcial y la incidencia del párrafo observado.');
    if (!/observ/i.test(e.editorial.explicacionAmpliada) || !/no es parte de la ley/i.test(e.editorial.explicacionAmpliada)) err('v2-5c-ley23775', w, 'Debe decir que el párrafo de límites fue observado y no es parte de la ley.');
  });
  critical('ordenanza-intendentes-1782', (e, w) => {
    const hs = e.editorial.hitos ?? [];
    if (e.editorial.fechas.acto?.fecha !== '1782-01-28' || !hs.some((h) => h.fecha === '1783-08-05') || !/Real Orden/.test(e.editorial.explicacionAmpliada)) err('v2-5c-ordenanza', w, 'Debe distinguir la Ordenanza de 1782 de la Real Orden de 1783.');
  });
  critical('pacto-flores-1859', (e, w) => {
    const a = e.editorial.fechas.acto;
    const al = new Set((a?.alternativas ?? []).map((x) => x.fecha));
    if (a?.estado !== 'discrepancia_entre_fuentes' || a.fecha !== '1859-11' || !al.has('1859-11-10') || !al.has('1859-11-11') || e.actDate.day !== undefined) err('v2-5c-flores', w, 'La discrepancia entre el 10 y el 11 de noviembre no puede resolverse arbitrariamente.');
    if (!e.editorial.incidencias.some((i) => i.id === 'flores-fecha' && i.estado !== 'aparente_resuelta')) err('v2-5c-flores', w, 'La discrepancia debe seguir registrada como no resuelta.');
  });
  for (const id of retained) if (input.excluded && !input.excluded.conditioned.some((c) => c.id === id)) err('v2-retenido', `excluded:${id}`, 'El acontecimiento retenido debe figurar en excluded.conditioned.');

  /* ─── Períodos ─── */
  const eventIds = new Set(input.events.map((e) => e.id));
  for (const p of input.periods) {
    const w = `period:${p.id}`;
    const n = p.narrativa;
    if (p.validation.status === 'validated') err('v2-validated', w, 'Un período editorial no puede figurar «validado».');
    if (p.estadoEditorial.revisionEditorialHumana !== 'pendiente' || p.estadoEditorial.revisionHistoricaEspecializada !== 'pendiente') err('v2-estado-editorial', w, 'Una revisión no pendiente exige su registro.');
    if (p.estadoEditorial.publicacion !== 'no_publicado') err('v2-estado-editorial', w, 'En 5H ningún registro está publicado.');
    if (!n) { err('v2-narrativa', w, 'Falta la narrativa estructurada.'); continue; }
    if (n.queMuestraLaFuente.parrafos.length === 0 || n.queNoPermiteConcluir.parrafos.length === 0) err('v2-narrativa', w, '«Qué muestra la fuente» y «qué no permite concluir» son obligatorias.');
    if (n.contexto === null && !p.estadoEditorial.textoPendiente) err('v2-narrativa', w, 'Un contexto sin redactar debe declarar `textoPendiente`.');
    if (n.contexto !== null && p.estadoEditorial.textoPendiente) err('v2-narrativa', w, '`textoPendiente` es verdadero pero hay contexto.');
    const secciones = [n.contexto, n.queMuestraLaFuente, n.queNoPermiteConcluir];
    const ids = new Set<string>();
    for (const s of secciones) {
      if (!s) continue;
      for (const l of s.fuentes) {
        ids.add(l.sourceId);
        checkLink(w, l);
      }
      for (const l of (s.retenidos ?? []).flatMap((r) => r.fuentes)) checkLink(w, l); // las fuentes de lo retenido no se muestran: no van en sourceIds
      if (s === n.contexto && s.parrafos.length > 0 && s.fuentes.length === 0) err('v2-narrativa', w, 'El contexto histórico exige fuentes.');
      for (const r of s.retenidos ?? []) {
        if (!retained.has(r.eventoId)) err('v2-retenido', w, `El párrafo retenido remite a ${r.eventoId}, que no es un acontecimiento retenido.`);
        if (!p.eventosRetenidos.includes(r.eventoId)) err('v2-retenido', w, `eventosRetenidos no lista ${r.eventoId}.`);
        if (s.parrafos.includes(r.parrafo)) err('v2-retenido', w, 'Un párrafo retenido no puede figurar también entre los párrafos mostrables.');
      }
    }
    for (const id of ids) if (!p.sourceIds.includes(id)) err('v2-narrativa', w, `La fuente ${id} está en la narrativa pero no en sourceIds.`);
    if (p.narrative.contexto !== (n.contexto ? n.contexto.parrafos.join('\n\n') : null)) err('v2-narrativa', w, '`narrative.contexto` (4C) no coincide con `narrativa.contexto`.');
    if (p.narrative.queMuestraLaFuente !== n.queMuestraLaFuente.parrafos.join('\n\n')) err('v2-narrativa', w, '`narrative.queMuestraLaFuente` (4C) no coincide.');
    if (p.narrative.queNoPermiteConcluir !== n.queNoPermiteConcluir.parrafos.join('\n\n')) err('v2-narrativa', w, '`narrative.queNoPermiteConcluir` (4C) no coincide.');
    if (p.id.startsWith('corte-') && !/control/i.test(n.queNoPermiteConcluir.parrafos.join(' '))) err('v2-narrativa', w, 'Un corte censal debe aclarar que no muestra control efectivo.');
    for (const id of p.eventIds) {
      if (!eventIds.has(id)) err('v2-periodo-evento', w, `Acontecimiento inexistente: ${id}.`);
      if (retained.has(id)) err('v2-retenido', w, `El período lista el acontecimiento retenido ${id}.`);
    }
    for (const [path, text] of strings({ narrativa: { ...n, contexto: n.contexto && { ...n.contexto, retenidos: undefined } }, narrative: p.narrative })) {
      if (RESTRICTED_IN_TEXT.test(text)) err('v2-restringido', w, `Marcador restringido en ${path}.`);
      for (const { re, why } of FORBIDDEN_OUTSIDE_QUOTES) if (re.test(outsideQuotes(text))) err('v2-vocabulario', w, `${why} en ${path}.`);
      for (const { re, why } of DISCARDED_CLAIMS) if (re.test(text)) err('v2-descartada', w, `${why} (en ${path}).`);
    }
    /* Texto «legacy» consumido por la integración 5D: no debe cortar abreviaturas ni nombrar hechos retenidos. */
    for (const text of [p.narrative.contexto ?? '', p.narrative.queMuestraLaFuente, p.narrative.queNoPermiteConcluir]) {
      if (/\bart\.\s|\barts\.\s/.test(text)) err('v2-legacy', w, 'El texto contiene «art.»/«arts.» seguido de espacio: un divisor de oraciones lo cortaría (se escribe «artículo»).');
      if (/Salinas Grandes|Calfucur/.test(text) && retained.size > 0) err('v2-retenido', w, 'El texto mostrable nombra un hecho retenido.');
    }
    const beats = toEditorialBeats(p);
    if (new Set(beats.map((b) => b.id)).size !== beats.length) err('v2-beats', w, 'Piezas editoriales con id repetido.');
    if (beats.some((b) => b.validation.status === 'validated')) err('v2-beats', w, 'Una pieza editorial no puede heredar «validado».');
  }

  /* ─── Fuentes ─── */
  const used = new Set<string>();
  for (const e of input.events) for (const id of e.sourceIds) used.add(id);
  for (const p of input.periods) for (const id of p.sourceIds) used.add(id);
  for (const s of input.sources) {
    const w = `source:${s.id}`;
    if (!s.editorial) { err('v2-fuentes', w, 'Fuente sin bloque editorial v2.'); continue; }
    const ed = s.editorial;
    if (!LECTURAS_V2.includes(ed.lectura)) err('v2-lectura', w, `Lectura fuera del vocabulario: ${ed.lectura}.`);
    if (!ed.grupoIndependencia.trim()) err('v2-fuentes', w, 'Falta el grupo de independencia.');
    for (const [k, v] of Object.entries(ed.usos)) if (!USO_VALORES_V2.includes(v)) err('v2-usos', w, `Valor de uso inválido en ${k}: ${v}.`);
    if (ed.usos.referenciaBibliografica !== 'si') err('v2-usos', w, 'Toda fuente registrada es, como mínimo, una referencia bibliográfica.');
    const restrictiva = RESTRICTIVE.test(ed.licenciaObra.name) || ed.licenciaObra.status !== 'verified';
    if (restrictiva && ed.usos.reproduccionTextoProtegido !== 'no') err('v2-usos', w, 'Una obra con licencia restrictiva o sin licencia verificada no puede reproducirse (uso D).');
    if (ed.usos.transformacionRedistribucionCartografia !== 'no' && ed.usos.transformacionRedistribucionCartografia !== 'no_aplica') err('v2-usos', w, 'Ningún uso E (transformar o redistribuir mapas o imágenes) está autorizado en 5H.');
    if (NC_ND.test(ed.licenciaObra.name)) {
      if (!ed.revisionJuridica.necesaria || !ed.revisionJuridica.motivo) err('v2-licencia-nd', w, 'Una obra NC-ND debe documentarse para revisión jurídica.');
      if (ed.usos.informacionFactual !== 'si' && ed.usos.informacionFactual !== 'pendiente_revision_juridica') err('v2-usos', w, 'La licencia ND no impide referenciar ni usar información factual.');
    }
    if (ed.usos.citaTextualBreve !== 'no' && ed.usos.citaTextualBreve !== 'no_aplica' && restrictiva && !ed.revisionJuridica.necesaria) err('v2-licencia-nd', w, 'Cita breve de una obra restrictiva: debe figurar para revisión jurídica.');
    /* Compatibilidad con los validadores del frontend: la licencia de USO del registro no debe contener marcadores restringidos. */
    if (SEARCHABLE_3A.test(`${s.id} ${s.title} ${s.url ?? ''} ${s.license.name}`) || s.license.status === 'restricted') err('v2-compat-3a', w, 'La licencia de uso, el id, el título o la URL contienen un marcador restringido: la licencia de la obra va en editorial.licenciaObra.');
    if (ed.trazabilidad?.sustituidaPor && ed.trazabilidad.sustituidaPor.some((id) => !known.has(id))) err('v2-trazabilidad', w, 'sustituidaPor remite a una fuente inexistente.');
    if (!used.has(s.id) && !ed.trazabilidad) err('v2-fuentes', w, 'Fuente no usada y sin trazabilidad que explique por qué está.');
  }

  /* ─── Sin coordenadas inventadas ni polígonos fabricados (todo el paquete) ─── */
  for (const [where, obj] of [['events', input.events], ['periods', input.periods], ['sources', input.sources], ['excluded', input.excluded ?? {}]] as const) {
    for (const [path, k, v] of keys(obj)) {
      if ((k === 'coordinates' || k === 'geometry' || k === 'features' || k === 'bbox') ) err('v2-geometria', `${where}:${path}`, 'El paquete editorial no contiene geometrías ni coordenadas.');
      if (k === 'coordenadas' && v !== null) err('v2-geometria', `${where}:${path}`, 'coordenadas debe ser null.');
      if (k === 'type' && typeof v === 'string' && /^(Feature|FeatureCollection|Polygon|MultiPolygon|Point|LineString)$/.test(v)) err('v2-geometria', `${where}:${path}`, 'Objeto GeoJSON en el paquete editorial.');
    }
  }
  return issues;
}
