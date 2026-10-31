/**
 * Verificación de integridad del paquete de datos.
 *
 * No «detecta» datos inventados (no puede), pero hace imposible publicar un
 * registro sin procedencia y bloquea tres cosas por construcción:
 *  - material de licencia restringida (p. ej. capas ANIDA, CC BY-NC-ND);
 *  - registros marcados como validados sin fuentes de evidencia publicable;
 *  - datos sintéticos (solo permitidos en tests, con `allowSynthetic`).
 */
import type { FeatureCollection } from 'geojson';
import { isEmptyLayerSlot } from '../../scripts/lib/empty-layer-slot.mjs';
import { EVIDENCE_META } from './visualContract';
import { CENSUS_FLAGS, ESSENTIAL_WARNINGS } from './census';
import {
  HISTORICAL_CATEGORIES,
  type AtlasData,
  type HistoricalLayer,
  type LicenseInfo,
  type Provenance,
  type SourceReference,
  type Uncertainty,
} from './types';

export type IssueSeverity = 'error' | 'warning';

export interface IntegrityIssue {
  severity: IssueSeverity;
  code: string;
  where: string;
  message: string;
}

export interface ValidateOptions {
  /** Solo para fixtures de test. Los datos publicables nunca deben tener `synthetic`. */
  allowSynthetic?: boolean;
}

/**
 * Patrones de material cuya reutilización está prohibida en el frontend
 * publicable. Se comparan contra id, título, URL y nombre de licencia.
 */
export const RESTRICTED_PATTERNS: readonly RegExp[] = [
  /anida/i,
  /\bby-nc-nd\b/i,
  /\bnc-nd\b/i,
  /sin\s+obras?\s+derivadas?/i,
  /no\s*derivatives?/i,
];

const hasRestrictedMarker = (...texts: Array<string | undefined>): boolean =>
  texts.some((t) => t !== undefined && RESTRICTED_PATTERNS.some((re) => re.test(t)));

export const isPublishableEvidence = (s: SourceReference): boolean =>
  EVIDENCE_META[s.evidence].publishable;

const dupes = (ids: string[]): string[] => ids.filter((id, i) => ids.indexOf(id) !== i);

export function validateAtlasData(data: AtlasData, opts: ValidateOptions = {}): IntegrityIssue[] {
  const issues: IntegrityIssue[] = [];
  const err = (code: string, where: string, message: string) =>
    issues.push({ severity: 'error', code, where, message });
  const warn = (code: string, where: string, message: string) =>
    issues.push({ severity: 'warning', code, where, message });

  const periodIds = new Set(data.periods.map((p) => p.id));
  const layerIds = new Set(data.layers.map((l) => l.id));
  const sourceById = new Map(data.sources.map((s) => [s.id, s]));

  /* Unicidad */
  for (const [name, list] of [
    ['periods', data.periods.map((x) => x.id)],
    ['layers', data.layers.map((x) => x.id)],
    ['events', data.events.map((x) => x.id)],
    ['regions', data.regions.map((x) => x.id)],
    ['sources', data.sources.map((x) => x.id)],
  ] as const) {
    for (const d of dupes([...list])) err('duplicate-id', name, `id repetido: ${d}`);
  }

  /* Manifest */
  if (!data.manifest.statement.trim()) {
    err('manifest-statement', 'manifest', 'Falta la declaración de completitud.');
  }
  if (
    data.manifest.completeness === 'complete' &&
    data.layers.some((l) => l.dataStatus !== 'validated')
  ) {
    err(
      'false-completeness',
      'manifest',
      'El manifiesto declara el atlas «completo» pero hay capas sin validar.',
    );
  }

  /* Fuentes */
  for (const s of data.sources) {
    const where = `sources/${s.id}`;
    if (!s.title.trim()) err('source-title', where, 'La fuente no tiene título.');
    if (!s.license?.name) err('source-license', where, 'La fuente no declara licencia.');
    if (s.synthetic && !opts.allowSynthetic) {
      err('synthetic-data', where, 'Dato sintético en un paquete publicable.');
    }
    if (hasRestrictedMarker(s.id, s.title, s.url, s.license?.name) || s.license?.status === 'restricted') {
      err('restricted-source', where, 'Fuente de licencia restringida: no puede usarse en el frontend publicable.');
    }
    if (s.license?.status === 'none_declared') {
      // Sin licencia declarada: solo referencia externa citada y enlazada, nunca insumo de una capa ni material redistribuido.
      const conditions = (s.license.conditions ?? []).join(' ');
      const usedByLayer = data.layers.some((l) => l.sourceIds.includes(s.id) || (l.candidateSourceIds ?? []).includes(s.id));
      if (usedByLayer) err('none-declared-used-as-input', where, 'Fuente sin licencia declarada usada por una capa: solo puede citarse.');
      if (!/^https:\/\//.test(s.url ?? '') || !/solo se cita/i.test(conditions) || !/no se incorpora/i.test(conditions)) {
        err('none-declared-not-reference', where, 'Una fuente sin licencia declarada exige URL https y las condiciones «solo se cita» y «no se incorpora».');
      }
    }
    if (s.license?.status === 'verified' && !s.license.url && !s.url) {
      warn('license-no-url', where, 'Licencia verificada sin URL de respaldo.');
    }
  }

  /* Procedencia común */
  const checkProvenance = (where: string, r: Provenance, requireSources: boolean, isLayer = false) => {
    if (r.validation.status === 'not_applicable' && (!isLayer || !isEmptyLayerSlot(r))) {
      err('validation-not-applicable', where, '«No aplicable» solo corresponde a una ranura sin geometría, sin derivación y con dataStatus «no_data».');
    }
    if (r.periodIds.length === 0) err('no-period', where, 'Sin período.');
    for (const id of r.periodIds) {
      if (!periodIds.has(id)) err('unknown-period', where, `Período inexistente: ${id}`);
    }
    if (!HISTORICAL_CATEGORIES.includes(r.category)) {
      err('bad-category', where, `Categoría inválida: ${String(r.category)}`);
    }
    checkLicense(where, r.license);
    checkUncertainty(where, r.uncertainty);
    for (const id of r.sourceIds) {
      if (!sourceById.has(id)) err('unknown-source', where, `Fuente inexistente: ${id}`);
    }
    if (requireSources && r.sourceIds.length === 0) {
      err('no-source', where, 'Un registro con datos debe citar al menos una fuente.');
    }
    if (r.validation.status === 'validated') {
      const srcs = r.sourceIds.map((id) => sourceById.get(id)).filter((s): s is SourceReference => !!s);
      if (!srcs.some(isPublishableEvidence)) {
        err('validated-without-evidence', where, 'Marcado «validado» sin fuente de evidencia primaria o académica.');
      }
      if (r.license.status !== 'verified') {
        err('validated-without-license', where, 'Marcado «validado» sin licencia verificada.');
      }
    }
    if (hasRestrictedMarker(r.license.name) || r.license.status === 'restricted') {
      err('restricted-license', where, 'Licencia restringida en un registro publicable.');
    }
  };

  const checkLicense = (where: string, l: LicenseInfo) => {
    if (!l || !l.name.trim()) err('no-license', where, 'Sin licencia declarada.');
    if (l?.status === 'none_declared') err('none-declared-on-record', where, '«none_declared» solo describe una fuente externa citada; un registro, capa o recurso publicable exige licencia verificada.');
  };

  const checkUncertainty = (where: string, u: Uncertainty) => {
    if (!u) return err('no-uncertainty', where, 'Sin incertidumbre declarada.');
    if (u.level !== 'low' && !u.note?.trim()) {
      err('uncertainty-note', where, 'Incertidumbre no baja sin nota explicativa.');
    }
    for (const id of u.conflictingSourceIds ?? []) {
      if (!sourceById.has(id)) err('unknown-source', where, `Fuente en conflicto inexistente: ${id}`);
    }
    if (u.kinds.includes('conflicting_sources') && (u.conflictingSourceIds?.length ?? 0) < 2) {
      err('conflict-sources', where, '«Fuentes contradictorias» exige al menos dos fuentes en conflicto.');
    }
  };

  /* Períodos */
  let lastStart = -Infinity;
  for (const p of data.periods) {
    const where = `periods/${p.id}`;
    if (p.validation.status === 'not_applicable') {
      err('validation-not-applicable', where, 'Un período no es una ranura cartográfica vacía: su validación sí corresponde.');
    }
    if (!p.title.trim()) err('period-title', where, 'Período sin título.');
    checkLicense(where, p.license);
    checkUncertainty(where, p.uncertainty);
    for (const id of p.sourceIds) {
      if (!sourceById.has(id)) err('unknown-source', where, `Fuente inexistente: ${id}`);
    }
    for (const id of p.layerIds) {
      if (!layerIds.has(id)) err('unknown-layer', where, `Capa inexistente: ${id}`);
      else if (!data.layers.find((l) => l.id === id)?.periodIds.includes(p.id)) {
        err('layer-period-mismatch', where, `La capa ${id} no declara este período.`);
      }
    }
    if (p.summary === null && p.summaryStatus !== 'pending') {
      err('summary-status', where, 'Resumen vacío con estado distinto de «pending».');
    }
    if (p.summary !== null && !p.summary.trim()) err('summary-empty', where, 'Resumen vacío.');
    if (p.summaryStatus === 'validated' && p.validation.status !== 'validated') {
      err('summary-validation', where, 'Texto validado dentro de un período no validado.');
    }
    if (p.summary !== null && p.sourceIds.length === 0) {
      err('summary-no-source', where, 'Un resumen redactado exige fuentes.');
    }
    if (p.start.year !== null) {
      if (p.start.year < lastStart) err('period-order', where, 'Períodos fuera de orden cronológico.');
      lastStart = p.start.year;
    }
  }
  for (const l of data.layers) {
    for (const pid of l.periodIds) {
      const p = data.periods.find((x) => x.id === pid);
      if (p && !p.layerIds.includes(l.id)) {
        err('layer-period-mismatch', `layers/${l.id}`, `El período ${pid} no lista esta capa.`);
      }
    }
  }

  /* Capas */
  for (const l of data.layers) {
    const where = `layers/${l.id}`;
    checkProvenance(where, l, l.dataStatus === 'validated' || l.geometry !== null, true);
    if (!l.represents.trim() || !l.doesNotRepresent.trim()) {
      err('layer-scope', where, 'La capa debe declarar qué representa y qué no.');
    }
    if ((l.geometry === null) !== (l.derivation === 'none')) {
      err('layer-derivation', where, 'derivation «none» si y solo si no hay geometría.');
    }
    if (l.geometry === null && l.dataStatus === 'validated') {
      err('layer-status', where, 'Capa validada sin geometría.');
    }
    if (l.geometry !== null && l.dataStatus === 'no_data') {
      err('layer-status', where, 'Capa con geometría marcada «sin datos».');
    }
    if (l.dataStatus === 'validated' && l.validation.status !== 'validated') {
      err('layer-status', where, 'dataStatus «validated» con validación no completada.');
    }
    if (l.role === 'contemporary_reference') {
      if (l.geometry && l.derivation !== 'contemporary_reference') {
        err('reference-derivation', where, 'Una referencia contemporánea con geometría debe declarar derivation «contemporary_reference».');
      }
      if (l.defaultVisible) {
        err('reference-default', where, 'La referencia contemporánea no puede estar visible por defecto.');
      }
      if (l.geometry && !l.geometry.dataDate) {
        err('reference-date', where, 'La referencia contemporánea debe indicar la fecha de los datos originales.');
      }
      if (l.geometry && !l.license.attribution) {
        err('reference-attribution', where, 'La referencia contemporánea debe incluir atribución.');
      }
    } else if (l.derivation === 'contemporary_reference') {
      err('reference-role', where, 'Una capa histórica no puede derivar de cartografía contemporánea.');
    }
    if (l.category === 'census_division_reconstruction') {
      if (l.derivation !== 'retrospective_reconstruction') {
        err('census-derivation', where, 'Una división censal debe declarar derivation «retrospective_reconstruction».');
      }
      if (!l.uncertainty.kinds.includes('retrospective_reconstruction')) {
        err('census-uncertainty', where, 'Una división censal debe declarar la incertidumbre «reconstrucción retrospectiva».');
      }
      if (l.role !== 'historical') err('census-role', where, 'Una división censal no es una referencia contemporánea.');
      if (l.dataStatus === 'validated' && !(l.validation.reviewedBy?.trim() && l.validation.reviewedOn)) {
        err('census-validated-without-review', where, 'No puede pasar a «validado» sin revisión humana registrada (reviewedBy y reviewedOn).');
      }
    }
    for (const id of l.candidateSourceIds ?? []) {
      if (!sourceById.has(id)) err('unknown-source', where, `Fuente candidata inexistente: ${id}`);
      if (l.sourceIds.includes(id)) err('candidate-duplicated', where, `La fuente ${id} figura como incorporada y como candidata.`);
    }
    if (l.geometry) {
      if (hasRestrictedMarker(l.geometry.href)) {
        err('restricted-geometry', where, 'La ruta de la geometría remite a material restringido.');
      }
      for (const id of l.sourceIds) {
        const s = sourceById.get(id);
        if (s && s.license.status !== 'verified') {
          err('geometry-unverified-license', where, `La fuente ${id} no tiene licencia verificada.`);
        }
      }
    }
    if (l.defaultVisible && l.dataStatus === 'no_data' && l.role === 'contemporary_reference') {
      err('reference-default', where, 'Referencia sin datos visible por defecto.');
    }
  }

  /* Regiones */
  for (const r of data.regions) {
    const where = `regions/${r.id}`;
    checkProvenance(where, r, true);
    const layer = data.layers.find((l) => l.id === r.layerId);
    if (!layer) err('unknown-layer', where, `Capa inexistente: ${r.layerId}`);
    else if (layer.category !== r.category) {
      err('category-mix', where, 'La región mezcla una categoría distinta de la de su capa.');
    }
    if (!r.name.trim()) err('region-name', where, 'Región sin nombre.');
  }

  /* Acontecimientos */
  for (const e of data.events) {
    const where = `events/${e.id}`;
    checkProvenance(where, e, true);
    if (e.category !== 'point_event') err('event-category', where, 'Un acontecimiento debe ser «point_event».');
    if (!e.title.trim()) err('event-title', where, 'Acontecimiento sin título.');
    if (e.actDate.year === null) err('event-date', where, 'Acontecimiento sin año: no se inventan fechas.');
    if (e.location.status === 'documented') {
      const [lon, lat] = e.location.coordinates;
      if (!(lon >= -180 && lon <= 180 && lat >= -90 && lat <= 90)) {
        err('event-coords', where, 'Coordenadas fuera de rango.');
      }
      if (e.location.locationSourceIds.length === 0) {
        err('event-location-source', where, 'Ubicación sin fuente propia.');
      }
      for (const id of e.location.locationSourceIds) {
        if (!sourceById.has(id)) err('unknown-source', where, `Fuente de ubicación inexistente: ${id}`);
      }
    }
  }

  /* Metadatos de los cortes censales */
  if (data.census) {
    const catalog = data.census.advertencias;
    const years = new Set<number>();
    for (const c of data.census.cortes) {
      const where = `census/${c.year}`;
      if (years.has(c.year)) err('duplicate-id', where, 'Corte repetido.');
      years.add(c.year);
      const layer = data.layers.find((l) => l.id === c.layerId);
      if (!layer) err('unknown-layer', where, `Capa inexistente: ${c.layerId}`);
      else if (layer.category !== 'census_division_reconstruction') err('census-category', where, 'La capa del corte no es una división censal.');
      if (!periodIds.has(c.periodId)) err('unknown-period', where, `Período inexistente: ${c.periodId}`);
      if (!c.etiquetaCorta.trim()) err('census-label', where, 'Falta el rótulo corto obligatorio.');
      if (!c.licencia.atribucion.trim()) err('census-attribution', where, 'Falta la atribución.');
      if (!sourceById.has(c.fuente.id)) err('unknown-source', where, `Fuente inexistente: ${c.fuente.id}`);
      for (const w of c.advertencias) {
        if (!catalog[w]) err('census-warning', where, `Advertencia fuera del catálogo: ${w}`);
      }
      for (const w of ESSENTIAL_WARNINGS) {
        if (!c.advertencias.includes(w)) err('census-warning', where, `Falta la advertencia esencial ${w}.`);
      }
    }
    for (const l of data.layers.filter((x) => x.category === 'census_division_reconstruction')) {
      if (!data.census.cortes.some((c) => c.layerId === l.id)) {
        err('census-meta', `layers/${l.id}`, 'La capa censal no tiene metadatos de corte.');
      }
    }
  }

  return issues;
}

/** Verifica que cada Feature de un corte censal traiga las propiedades del contrato (y ninguna de superficie, control, etc.). */
export function validateCensusFeatures(layer: HistoricalLayer, fc: FeatureCollection): IntegrityIssue[] {
  const issues: IntegrityIssue[] = [];
  const where = `geo/${layer.id}`;
  const err = (code: string, message: string) => issues.push({ severity: 'error', code, where, message });
  const forbidden = ['area', 'area_km2', 'superficie', 'control', 'ocupacion', 'cambio'];
  for (const [i, f] of fc.features.entries()) {
    const p = (f.properties ?? {}) as Record<string, unknown>;
    if (typeof p.nombre !== 'string' || !p.nombre.trim()) err('census-properties', `Feature ${i}: sin nombre`);
    if (typeof p.prov_cod !== 'string') err('census-properties', `Feature ${i}: sin prov_cod`);
    if (p.marco !== 'continental_o_proximo' && p.marco !== 'insular_o_antartico') err('census-properties', `Feature ${i}: marco inválido`);
    if (!Array.isArray(p.flags) || p.flags.some((x) => !CENSUS_FLAGS.includes(x as never))) err('census-properties', `Feature ${i}: flags fuera de vocabulario`);
    for (const k of forbidden) if (k in p) err('census-properties', `Feature ${i}: propiedad no contemplada «${k}»`);
  }
  return issues;
}

/** Verifica un GeoJSON de capa contra su contrato. */
export function validateLayerGeoJSON(
  layer: HistoricalLayer,
  fc: FeatureCollection,
  data?: Pick<AtlasData, 'regions'>,
): IntegrityIssue[] {
  const issues: IntegrityIssue[] = [];
  const where = `geo/${layer.id}`;
  const err = (code: string, message: string) => issues.push({ severity: 'error', code, where, message });

  if (fc.type !== 'FeatureCollection') err('geo-type', 'No es una FeatureCollection.');
  if (!layer.geometry) {
    err('geo-no-contract', 'La capa no declara geometría pero hay un GeoJSON.');
    return issues;
  }
  const expected = layer.geometry.kind;
  const okTypes: Record<string, string[]> = {
    polygon: ['Polygon', 'MultiPolygon'],
    line: ['LineString', 'MultiLineString'],
    point: ['Point', 'MultiPoint'],
  };
  const ids = new Set<string>();
  const inRange = (c: unknown): boolean =>
    Array.isArray(c)
      ? typeof c[0] === 'number'
        ? c[0] >= -180 && c[0] <= 180 && (c[1] as number) >= -90 && (c[1] as number) <= 90
        : c.every(inRange)
      : false;

  for (const [i, f] of fc.features.entries()) {
    const id = f.properties?.id as unknown;
    if (typeof id !== 'string' || !id) err('feature-id', `Feature ${i} sin properties.id`);
    else if (ids.has(id)) err('feature-id', `properties.id repetido: ${id}`);
    else ids.add(id);
    if (!f.geometry) err('feature-geometry', `Feature ${i} sin geometría`);
    else if (!okTypes[expected]?.includes(f.geometry.type)) {
      err('feature-kind', `Feature ${i}: ${f.geometry.type} no coincide con «${expected}»`);
    } else if (f.geometry.type !== 'GeometryCollection' && !inRange(f.geometry.coordinates)) {
      err('feature-coords', `Feature ${i}: coordenadas fuera de rango WGS84`);
    }
  }
  if (layer.dataStatus === 'validated' && data) {
    const regionFeatureIds = new Set(data.regions.filter((r) => r.layerId === layer.id).map((r) => r.featureId));
    for (const id of ids) {
      if (!regionFeatureIds.has(id)) err('feature-region', `El feature ${id} no tiene un registro de región con fuente`);
    }
  }
  return issues;
}

export const hasErrors = (issues: IntegrityIssue[]) => issues.some((i) => i.severity === 'error');
