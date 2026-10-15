import { describe, expect, it } from 'vitest';
import { hasErrors, validateAtlasData, validateLayerGeoJSON } from '../src/domain/validate';
import {
  CATEGORY_VISUALS,
  DATA_STATUS_LABEL,
  EVIDENCE_META,
  UNCERTAINTY_VISUALS,
} from '../src/domain/visualContract';
import { HISTORICAL_CATEGORIES } from '../src/domain/types';
import type { AtlasData } from '../src/domain/types';
import { loadRealData } from './helpers';
import { syntheticData, syntheticEvent, syntheticGeo } from './fixtures/synthetic';

const codes = (d: AtlasData, opts = {}) => validateAtlasData(d, opts).filter((i) => i.severity === 'error').map((i) => i.code);

describe('contrato de visualización', () => {
  it('cada categoría tiene una codificación propia (color, trama, trazo, forma)', () => {
    const sig = HISTORICAL_CATEGORIES.map((c) => {
      const v = CATEGORY_VISUALS[c];
      return `${v.pattern}|${v.strokeDasharray}|${v.glyph}`;
    });
    expect(new Set(sig).size).toBe(HISTORICAL_CATEGORIES.length);
    expect(new Set(HISTORICAL_CATEGORIES.map((c) => CATEGORY_VISUALS[c].colorVar)).size).toBe(HISTORICAL_CATEGORIES.length);
  });

  it('cada incertidumbre, nivel de evidencia y estado de datos tiene leyenda legible', () => {
    for (const v of Object.values(UNCERTAINTY_VISUALS)) {
      expect(v.label && v.description && v.encoding).toBeTruthy();
    }
    expect(Object.keys(EVIDENCE_META)).toHaveLength(5);
    expect(DATA_STATUS_LABEL.pending_validation).toBe('Cartografía pendiente de validación');
  });

  it('solo la evidencia primaria y académica es publicable', () => {
    expect(EVIDENCE_META.primary_document.publishable).toBe(true);
    expect(EVIDENCE_META.academic.publishable).toBe(true);
    for (const k of ['secondary', 'institutional', 'unverified'] as const) {
      expect(EVIDENCE_META[k].publishable).toBe(false);
    }
  });
});

describe('validador de integridad', () => {
  it('acepta el paquete real', () => {
    expect(codes(loadRealData())).toEqual([]);
  });

  it('acepta el paquete sintético solo con allowSynthetic', () => {
    expect(codes(syntheticData(), { allowSynthetic: true })).toEqual([]);
    expect(codes(syntheticData())).toContain('synthetic-data');
  });

  it('rechaza un registro sin fuente, período, licencia o incertidumbre', () => {
    const d = syntheticData();
    d.events = [syntheticEvent({ sourceIds: [], periodIds: [] })];
    expect(codes(d, { allowSynthetic: true })).toEqual(expect.arrayContaining(['no-source', 'no-period']));

    const d2 = syntheticData();
    d2.events = [syntheticEvent({ license: { name: '', status: 'pending' } })];
    expect(codes(d2, { allowSynthetic: true })).toContain('no-license');

    const d3 = syntheticData();
    d3.events = [syntheticEvent({ uncertainty: { level: 'high', kinds: [] } })];
    expect(codes(d3, { allowSynthetic: true })).toContain('uncertainty-note');
  });

  it('rechaza «fuentes contradictorias» con menos de dos fuentes', () => {
    const d = syntheticData();
    d.events = [syntheticEvent({ uncertainty: { level: 'medium', kinds: ['conflicting_sources'], note: 'x', conflictingSourceIds: ['test-source'] } })];
    expect(codes(d, { allowSynthetic: true })).toContain('conflict-sources');
  });

  it('rechaza «validado» sin evidencia publicable o sin licencia verificada', () => {
    const d = syntheticData();
    d.sources = d.sources.map((s) => (s.id === 'test-source' ? { ...s, evidence: 'secondary' as const } : s));
    d.events = [syntheticEvent({ validation: { status: 'validated' } })];
    expect(codes(d, { allowSynthetic: true })).toContain('validated-without-evidence');

    const d2 = syntheticData();
    d2.events = [syntheticEvent({ validation: { status: 'validated' }, license: { name: 'x', status: 'pending' } })];
    expect(codes(d2, { allowSynthetic: true })).toContain('validated-without-license');
  });

  it('rechaza acontecimientos sin año, con coordenadas fuera de rango o sin fuente de ubicación', () => {
    const d = syntheticData();
    d.events = [
      syntheticEvent({ id: 'a', actDate: { year: null, precision: 'unknown', label: '?' } }),
      syntheticEvent({ id: 'b', location: { status: 'documented', coordinates: [-62, -143], precision: 'exact', placeName: 'x', locationSourceIds: ['test-source'] } }),
      syntheticEvent({ id: 'c', location: { status: 'documented', coordinates: [-62, -43], precision: 'exact', placeName: 'x', locationSourceIds: [] } }),
    ];
    expect(codes(d, { allowSynthetic: true })).toEqual(expect.arrayContaining(['event-date', 'event-coords', 'event-location-source']));
  });

  it('bloquea fuentes de licencia restringida (ANIDA, CC BY-NC-ND)', () => {
    for (const bad of [
      { id: 'anida-capa-18', title: 'Capa', license: { name: 'sin datos', status: 'pending' as const } },
      { id: 'x', title: 'Mapa X', license: { name: 'CC BY-NC-ND 4.0', status: 'verified' as const, url: 'https://a.test' } },
      { id: 'y', title: 'Mapa Y', license: { name: 'Propia', status: 'restricted' as const } },
    ]) {
      const d = loadRealData();
      d.sources.push({ kind: 'cartographic', evidence: 'institutional', ...bad });
      expect(codes(d), bad.id).toContain('restricted-source');
    }
  });

  it('no deja marcar el atlas «completo» con capas sin validar', () => {
    const d = loadRealData();
    d.manifest.completeness = 'complete';
    expect(codes(d)).toContain('false-completeness');
  });

  it('la referencia contemporánea no puede ser frontera histórica ni estar visible por defecto', () => {
    const d = syntheticData();
    d.layers = d.layers.map((l) => (l.id === 'referencia-contemporanea' ? { ...l, defaultVisible: true } : l));
    expect(codes(d, { allowSynthetic: true })).toContain('reference-default');

    const d2 = syntheticData();
    d2.layers = d2.layers.map((l) => (l.id === 'acontecimientos' ? { ...l, derivation: 'contemporary_reference' as const, geometry: { href: 'geo/x.geojson', kind: 'point' as const }, dataStatus: 'pending_validation' as const, sourceIds: ['test-source'] } : l));
    expect(codes(d2, { allowSynthetic: true })).toContain('reference-role');
  });

  it('una región no puede mezclar la categoría de su capa', () => {
    const d = syntheticData();
    d.regions = [{
      id: 'test-region', name: 'R', layerId: 'jurisdicciones-administrativas', featureId: 'test-feature',
      periodIds: ['corte-1869'], category: 'territorial_control', sourceIds: ['test-source'],
      license: { name: 'x', status: 'pending' }, uncertainty: { level: 'low', kinds: [] }, validation: { status: 'pending' },
    }];
    expect(codes(d, { allowSynthetic: true })).toContain('category-mix');
  });

  it('detecta ids duplicados y referencias rotas', () => {
    const d = syntheticData();
    d.periods.push({ ...d.periods[0]! });
    d.events = [syntheticEvent({ periodIds: ['no-existe'], sourceIds: ['tampoco'] })];
    expect(codes(d, { allowSynthetic: true })).toEqual(expect.arrayContaining(['duplicate-id', 'unknown-period', 'unknown-source']));
  });
});

describe('reglas de las divisiones censales reconstruidas', () => {
  const withCensus = (mut: (d: AtlasData) => void) => {
    const d = loadRealData();
    mut(d);
    return codes(d);
  };
  const layerOf = (d: AtlasData) => d.layers.find((l) => l.id === 'division-censal-1869')!;

  it('el paquete real cumple todas las reglas censales', () => {
    expect(codes(loadRealData())).toEqual([]);
  });

  it('es una categoría propia, distinta de la jurisdicción administrativa, con su leyenda', () => {
    expect(HISTORICAL_CATEGORIES).toContain('census_division_reconstruction');
    expect(HISTORICAL_CATEGORIES).toContain('administrative_jurisdiction');
    expect(CATEGORY_VISUALS.census_division_reconstruction.label).not.toBe(CATEGORY_VISUALS.administrative_jurisdiction.label);
    expect(CATEGORY_VISUALS.census_division_reconstruction.natureNote).toMatch(/No es jurisdicción formal, control efectivo, frontera de época ni territorio indígena/);
  });

  it('exige derivación retrospectiva e incertidumbre de reconstrucción', () => {
    expect(withCensus((d) => (layerOf(d).derivation = 'period_map'))).toContain('census-derivation');
    expect(withCensus((d) => (layerOf(d).uncertainty = { level: 'high', kinds: ['approximate_boundary'], note: 'x' }))).toContain('census-uncertainty');
  });

  it('no se puede pasar a «validado» sin revisión humana registrada, aunque la fuente sea publicable', () => {
    const c = withCensus((d) => {
      const l = layerOf(d);
      l.dataStatus = 'validated';
      l.validation = { status: 'validated' };
    });
    expect(c).toContain('census-validated-without-review');
    const ok = withCensus((d) => {
      const l = layerOf(d);
      l.dataStatus = 'validated';
      l.validation = { status: 'validated', reviewedBy: 'Revisión histórica (rol)', reviewedOn: '2026-11-01' };
    });
    expect(ok).not.toContain('census-validated-without-review');
  });

  it('exige las advertencias esenciales, el rótulo corto y la atribución en cada corte', () => {
    expect(withCensus((d) => (d.census!.cortes[0]!.advertencias = d.census!.cortes[0]!.advertencias.filter((w) => w !== 'NO_TERRITORIO_INDIGENA')))).toContain('census-warning');
    expect(withCensus((d) => (d.census!.cortes[2]!.etiquetaCorta = ' '))).toContain('census-label');
    expect(withCensus((d) => (d.census!.cortes[3]!.licencia.atribucion = ''))).toContain('census-attribution');
    expect(withCensus((d) => d.census!.cortes[1]!.advertencias.push('CODIGO_INEXISTENTE'))).toContain('census-warning');
  });

  it('cada capa censal debe tener sus metadatos de corte', () => {
    expect(withCensus((d) => (d.census!.cortes = d.census!.cortes.slice(1)))).toContain('census-meta');
  });
});

describe('contrato de GeoJSON de capa', () => {
  const layer = () => syntheticData().layers.find((l) => l.id === 'jurisdicciones-administrativas')!;

  it('acepta una geometría coherente', () => {
    expect(hasErrors(validateLayerGeoJSON(layer(), syntheticGeo))).toBe(false);
  });

  it('rechaza features sin id, tipo equivocado o coordenadas fuera de WGS84', () => {
    const bad = structuredClone(syntheticGeo);
    bad.features[0]!.properties = {};
    expect(validateLayerGeoJSON(layer(), bad).map((i) => i.code)).toContain('feature-id');

    const wrongKind = structuredClone(syntheticGeo);
    wrongKind.features[0]!.geometry = { type: 'Point', coordinates: [-60, -40] };
    expect(validateLayerGeoJSON(layer(), wrongKind).map((i) => i.code)).toContain('feature-kind');

    const projected = structuredClone(syntheticGeo);
    projected.features[0]!.geometry = { type: 'Polygon', coordinates: [[[4300000, 5100000], [4400000, 5100000], [4400000, 5200000], [4300000, 5100000]]] };
    expect(validateLayerGeoJSON(layer(), projected).map((i) => i.code)).toContain('feature-coords');
  });

  it('una capa validada exige un registro de región con fuente por cada feature', () => {
    const l = { ...layer(), dataStatus: 'validated' as const };
    expect(validateLayerGeoJSON(l, syntheticGeo, { regions: [] }).map((i) => i.code)).toContain('feature-region');
  });
});
