/**
 * Reglas de verificación del contrato editorial v2 (PROPUESTA, Fase 5C). Complementan —no reemplazan— a
 * `validateAtlasData` (3A) y a `validateEditorial` (5D): solo agregan comprobaciones sobre los campos nuevos.
 * No «detectan» un dato histórico falso pero bien formado; hacen imposible publicar un hecho sin procedencia,
 * sin localizador, con fechas incoherentes, con consulta indígena inventada o promovido a «validado».
 */
import type { IntegrityIssue } from '../../../frontend/src/domain/validate';
import {
  ESTADOS_FECHA_V2,
  LECTURAS_V2,
  RANGO_LECTURA,
  toEditorialBeats,
  type EditorialEventV2,
  type Incidencia,
  type PeriodV2,
  type SourceLinkV2,
  type SourceV2,
} from './editorial.v2.types';

export interface EditorialV2Input {
  events: EditorialEventV2[];
  periods: PeriodV2[];
  sources: SourceV2[];
  /** Ids de fuentes ya existentes en el paquete de datos (p. ej. `conicet-deptos-censales`). */
  knownSourceIds?: string[];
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

const isoParts = (iso: string): { y: number; m?: number; d?: number } | null => {
  const m = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/.exec(iso);
  return m ? { y: Number(m[1]), m: m[2] ? Number(m[2]) : undefined, d: m[3] ? Number(m[3]) : undefined } : null;
};

function* strings(v: unknown, path = ''): Generator<[string, string]> {
  if (typeof v === 'string') yield [path, v];
  else if (Array.isArray(v)) for (const [i, x] of v.entries()) yield* strings(x, `${path}[${i}]`);
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) yield* strings(x, path ? `${path}.${k}` : k);
}

export function validateEditorialV2(input: EditorialV2Input): IntegrityIssue[] {
  const issues: IntegrityIssue[] = [];
  const err = (code: string, where: string, message: string) => issues.push({ severity: 'error', code, where, message });
  const sourceById = new Map(input.sources.map((s) => [s.id, s]));
  const known = new Set([...(input.knownSourceIds ?? []), ...sourceById.keys()]);

  for (const e of input.events) {
    const w = `event:${e.id}`;
    const ed = e.editorial;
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
        if (!f.fuente) err('v2-fecha-fuente', w, `La faceta ${faceta} no cita fuente.`);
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
    for (const l of ed.fuentes) {
      if (!e.sourceIds.includes(l.sourceId)) err('v2-fuentes', w, `El enlace a ${l.sourceId} no figura en sourceIds.`);
      if (!l.locator.trim() || !l.soporta.trim()) err('v2-fuentes', w, `El enlace a ${l.sourceId} no tiene localizador o no dice qué respalda.`);
      if (!LECTURAS_V2.includes(l.lectura)) err('v2-lectura', w, `Lectura fuera del vocabulario: ${l.lectura}.`);
      const s = sourceById.get(l.sourceId);
      if (!s) err('v2-fuentes', w, `Fuente inexistente: ${l.sourceId}.`);
      else if (s.editorial && RANGO_LECTURA[l.lectura] > RANGO_LECTURA[s.editorial.lectura]) {
        err('v2-lectura', w, `El enlace a ${l.sourceId} declara «${l.lectura}» pero la fuente declara «${s.editorial.lectura}».`);
      }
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
    if (ed.estado === 'condicionada' && bloqueantes.length === 0 && co.reservas.length === 0) err('v2-corroboracion', w, 'Condicionado sin incidencia bloqueante ni reservas.');
    for (const i of ed.incidencias) {
      for (const id of i.fuentes) if (!known.has(id)) err('v2-incidencia', w, `Fuente inexistente en la incidencia ${i.id}: ${id}.`);
      if (i.decision !== undefined && !/^D-\d{2}$/.test(i.decision)) err('v2-incidencia', w, `Referencia de decisión inválida: ${i.decision}.`);
    }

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

    /* Vocabulario y marcadores restringidos (sobre todo el registro) */
    for (const [path, text] of strings(e)) {
      if (RESTRICTED_IN_TEXT.test(text)) err('v2-restringido', w, `Marcador restringido en ${path}.`);
      const fuera = outsideQuotes(text);
      for (const { re, why } of FORBIDDEN_OUTSIDE_QUOTES) if (re.test(fuera)) err('v2-vocabulario', w, `${why} en ${path}.`);
    }
  }

  /* Períodos */
  const eventIds = new Set(input.events.map((e) => e.id));
  for (const p of input.periods) {
    const w = `period:${p.id}`;
    const n = p.narrativa;
    if (p.validation.status === 'validated') err('v2-validated', w, 'Un período editorial no puede figurar «validado».');
    if (!n) { err('v2-narrativa', w, 'Falta la narrativa estructurada.'); continue; }
    if (n.queMuestraLaFuente.parrafos.length === 0 || n.queNoPermiteConcluir.parrafos.length === 0) err('v2-narrativa', w, '«Qué muestra la fuente» y «qué no permite concluir» son obligatorias.');
    const secciones = [n.contexto, n.queMuestraLaFuente, n.queNoPermiteConcluir];
    const ids = new Set<string>();
    for (const s of secciones) {
      if (!s) continue;
      for (const l of s.fuentes) {
        ids.add(l.sourceId);
        if (!known.has(l.sourceId)) err('v2-fuentes', w, `Fuente inexistente: ${l.sourceId}.`);
        const src = sourceById.get(l.sourceId);
        if (src?.editorial && RANGO_LECTURA[l.lectura] > RANGO_LECTURA[src.editorial.lectura]) err('v2-lectura', w, `El enlace a ${l.sourceId} declara más lectura que la fuente.`);
      }
      if (s === n.contexto && s.parrafos.length > 0 && s.fuentes.length === 0) err('v2-narrativa', w, 'El contexto histórico exige fuentes.');
    }
    for (const id of ids) if (!p.sourceIds.includes(id)) err('v2-narrativa', w, `La fuente ${id} está en la narrativa pero no en sourceIds.`);
    if (p.narrative.contexto !== (n.contexto ? n.contexto.parrafos.join('\n\n') : null)) err('v2-narrativa', w, '`narrative.contexto` (4C) no coincide con `narrativa.contexto`.');
    if (p.narrative.queMuestraLaFuente !== n.queMuestraLaFuente.parrafos.join('\n\n')) err('v2-narrativa', w, '`narrative.queMuestraLaFuente` (4C) no coincide.');
    if (p.narrative.queNoPermiteConcluir !== n.queNoPermiteConcluir.parrafos.join('\n\n')) err('v2-narrativa', w, '`narrative.queNoPermiteConcluir` (4C) no coincide.');
    if (p.id.startsWith('corte-') && !/control/i.test(n.queNoPermiteConcluir.parrafos.join(' '))) err('v2-narrativa', w, 'Un corte censal debe aclarar que no muestra control efectivo.');
    for (const id of p.eventIds) if (!eventIds.has(id)) err('v2-periodo-evento', w, `Acontecimiento inexistente: ${id}.`);
    for (const [path, text] of strings(n)) {
      if (RESTRICTED_IN_TEXT.test(text)) err('v2-restringido', w, `Marcador restringido en ${path}.`);
      for (const { re, why } of FORBIDDEN_OUTSIDE_QUOTES) if (re.test(outsideQuotes(text))) err('v2-vocabulario', w, `${why} en ${path}.`);
    }
    const beats = toEditorialBeats(p);
    if (new Set(beats.map((b) => b.id)).size !== beats.length) err('v2-beats', w, 'Piezas editoriales con id repetido.');
    if (beats.some((b) => b.validation.status === 'validated')) err('v2-beats', w, 'Una pieza editorial no puede heredar «validado».');
  }

  /* Fuentes */
  for (const s of input.sources) {
    const w = `source:${s.id}`;
    if (!s.editorial) continue;
    if (!LECTURAS_V2.includes(s.editorial.lectura)) err('v2-lectura', w, `Lectura fuera del vocabulario: ${s.editorial.lectura}.`);
    if (s.editorial.usoEnAtlas !== 'solo_cita' && s.editorial.licenciaObra.status !== 'verified') err('v2-licencia', w, 'Reproducir texto o reutilizar datos exige licencia de la obra verificada.');
    if (!s.editorial.grupoIndependencia.trim()) err('v2-fuentes', w, 'Falta el grupo de independencia.');
  }
  return issues;
}
