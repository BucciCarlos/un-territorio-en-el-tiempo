import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { validateAtlasData, validateCensusFeatures, validateLayerGeoJSON } from '../src/domain/validate';
import { HISTORICAL_CATEGORIES } from '../src/domain/types';
import { CENSUS_FLAGS } from '../src/domain/census';
import { CENSUS_YEARS, DATA_DIR, loadRealData, readCensusGeo, readJSON, walk } from './helpers';
import { relative } from 'node:path';
import { reviewMarkerText } from '../scripts/lib/review-markers.mjs';
import { OTHER_TERMS, restrictedHits } from '../scripts/lib/restricted-terms.mjs';

const data = loadRealData();
const censusLayers = data.layers.filter((l) => l.category === 'census_division_reconstruction');
const sha = (f: string) => createHash('sha256').update(readFileSync(f)).digest('hex');

describe('integridad del paquete de datos publicable', () => {
  it('pasa la verificación sin errores', () => {
    const issues = validateAtlasData(data);
    expect(issues.filter((i) => i.severity === 'error')).toEqual([]);
  });

  it('todo registro conserva período, categoría, fuente, licencia e incertidumbre', () => {
    for (const r of [...data.layers, ...data.events, ...data.regions]) {
      expect(r.periodIds.length, r.id).toBeGreaterThan(0);
      expect(r.category, r.id).toBeTruthy();
      expect(r.license?.name, r.id).toBeTruthy();
      expect(r.uncertainty?.level, r.id).toBeTruthy();
      expect(r.validation?.status, r.id).toBeTruthy();
      expect(Array.isArray(r.sourceIds), r.id).toBe(true);
    }
    for (const p of data.periods) {
      expect(p.license?.name, p.id).toBeTruthy();
      expect(p.uncertainty?.level, p.id).toBeTruthy();
      expect(p.categories.length, p.id).toBeGreaterThan(0);
      expect(p.sourceIds.length, p.id).toBeGreaterThan(0);
    }
  });

  it('las categorías históricas son capas separadas (sin propiedad única «territorio»)', () => {
    expect(HISTORICAL_CATEGORIES).toHaveLength(6);
    const cats = new Set(data.layers.filter((l) => l.role === 'historical').map((l) => l.category));
    expect([...cats].sort()).toEqual([...HISTORICAL_CATEGORIES].sort());
    for (const f of ['periods.json', 'layers.json', 'sources.json', 'manifest.json']) {
      expect(readFileSync(`${DATA_DIR}/${f}`, 'utf8')).not.toMatch(/"territor(y|io)"\s*:/);
    }
  });
});

describe('los diez cortes censales integrados', () => {
  it('hay exactamente diez capas censales, una por corte, y diez períodos snapshot', () => {
    expect(censusLayers.map((l) => l.id).sort()).toEqual(CENSUS_YEARS.map((y) => `division-censal-${y}`).sort());
    const cuts = data.periods.filter((p) => p.kind === 'snapshot');
    expect(cuts.map((p) => p.id)).toEqual(CENSUS_YEARS.map((y) => `corte-${y}`));
    for (const y of CENSUS_YEARS) {
      const p = data.periods.find((x) => x.id === `corte-${y}`)!;
      expect(p.layerIds).toContain(`division-censal-${y}`);
      expect(p.categories).toContain('census_division_reconstruction');
      expect(p.layerIds.filter((id) => id.startsWith('division-censal-'))).toHaveLength(1);
    }
  });

  it('los períodos anteriores a 1869 se conservan como narrativos, sin geometrías', () => {
    for (const id of ['precolonial', 'colonizacion-temprana', 'virreinato', 'independencia']) {
      const p = data.periods.find((x) => x.id === id)!;
      expect(p.kind).toBe('span');
      expect(p.layerIds.map((l) => data.layers.find((x) => x.id === l)!).every((l) => l.geometry === null)).toBe(true);
      expect(p.summary?.trim().length).toBeGreaterThan(0);
      expect(p.summaryStatus).toBe(['precolonial', 'colonizacion-temprana', 'virreinato', 'independencia'].includes(id) ? 'validated' : 'drafted');
    }
    expect(data.periods.map((p) => p.id)).toEqual([
      'precolonial', 'colonizacion-temprana', 'virreinato', 'independencia',
      ...CENSUS_YEARS.map((y) => `corte-${y}`), 'actualidad',
    ]);
  });

  it('las reconstrucciones censales NO se clasifican como jurisdicción administrativa', () => {
    for (const l of censusLayers) {
      expect(l.category).toBe('census_division_reconstruction');
      expect(l.derivation).toBe('retrospective_reconstruction');
      expect(l.uncertainty.kinds).toContain('retrospective_reconstruction');
    }
    // la ranura de jurisdicción formal sigue vacía
    const slot = data.layers.find((l) => l.id === 'jurisdicciones-administrativas')!;
    expect(slot.geometry).toBeNull();
    expect(slot.dataStatus).toBe('no_data');
  });

  it('nada se eleva a «validado» sin revisión humana', () => {
    for (const l of data.layers) {
      expect(l.dataStatus, l.id).not.toBe('validated');
      expect(l.validation.status, l.id).not.toBe('validated');
    }
    for (const l of censusLayers) {
      expect(l.dataStatus).toBe('pending_validation');
      expect(l.validation.status).toBe('in_review');
      expect(l.validation.reviewedBy).toMatch(/falta revisión histórica humana/i);
    }
    for (const p of data.periods) {
      if (['precolonial', 'colonizacion-temprana', 'virreinato', 'independencia', 'actualidad'].includes(p.id)) {
        expect(p.validation.status, p.id).toBe('validated');
        expect(p.validation.reviewedBy).toBe('Autor del atlas');
        expect(p.validation.reviewedOn).toBe('2026-10-31');
      } else expect(p.validation.status, p.id).not.toBe('validated');
    }
    expect(data.manifest.completeness).toBe('partial');
  });

  it('cada GeoJSON cumple el contrato de capa y el de unidades censales, y coincide con los metadatos', () => {
    for (const l of censusLayers) {
      const year = Number(l.id.slice(-4));
      const fc = readCensusGeo(year);
      const cut = data.census!.cortes.find((c) => c.layerId === l.id)!;
      expect(validateLayerGeoJSON(l, fc, data).filter((i) => i.severity === 'error'), l.id).toEqual([]);
      expect(validateCensusFeatures(l, fc), l.id).toEqual([]);
      expect(fc.features).toHaveLength(cut.entities);
      expect(new Set(fc.features.map((f) => f.properties!.id)).size).toBe(cut.entities);
      expect(fc.features.every((f) => f.properties!.anio === year)).toBe(true);
    }
  });

  it('los ids son únicos en toda la serie y no hay campos de superficie/control inventados', () => {
    const all = CENSUS_YEARS.flatMap((y) => readCensusGeo(y).features.map((f) => f.properties!));
    expect(new Set(all.map((p) => p.id)).size).toBe(all.length);
    expect(all.length).toBe(4770);
    const keys = new Set(all.flatMap((p) => Object.keys(p)));
    expect([...keys].sort()).toEqual(
      ['anio', 'flags', 'id', 'link_original', 'marco', 'nombre', 'prov_cod', 'prov_nombre_actual', 'terr1947', 'tipo_unidad'],
    );
    for (const p of all) for (const f of p.flags) expect(CENSUS_FLAGS).toContain(f);
  });

  it('casos de borde de la fuente se conservan tal cual y se declaran', () => {
    const f1947 = readCensusGeo(1947).features.map((f) => f.properties!);
    expect(f1947).toHaveLength(482);
    expect(f1947.some((p) => p.nombre === 'Montecarlo')).toBe(false);
    const cut = data.census!.cortes.find((c) => c.year === 1947)!;
    expect(cut.limitacionesTecnicas.excluidas.map((u) => u.DEPTO)).toEqual(['Montecarlo']);
    expect(cut.advertencias).toContain('UNIDAD_EXCLUIDA');

    const f1869 = readCensusGeo(1869).features.map((f) => f.properties!);
    const malvinas = f1869.find((p) => p.nombre === 'Islas Malvinas')!;
    expect(malvinas.link_original).toBe('');
    expect(malvinas.flags).toContain('id_derivado');
    expect(malvinas.marco).toBe('insular_o_antartico');
    const patagonia = f1869.find((p) => p.prov_cod === '99')!;
    expect(patagonia.prov_nombre_actual).toBeNull();

    const f1914 = readCensusGeo(1914).features.map((f) => f.properties!).filter((p) => p.nombre === 'Graneros');
    expect(f1914.length).toBe(2);
    expect(new Set(f1914.map((p) => p.id)).size).toBe(2);
    expect(readCensusGeo(1895).features.some((f) => String(f.properties!.nombre).endsWith('?'))).toBe(true);
  });
});

describe('sincronización y trazabilidad', () => {
  const sync = readJSON<any>('census/SYNC.json');
  const integrity = readJSON<any>('census/integrity.json');

  it('los archivos publicados coinciden con SYNC.json (sha256, tamaño, conteos)', () => {
    for (const f of sync.copiedVerbatim) {
      const path = `${DATA_DIR}/${f.published}`;
      expect(existsSync(path), f.published).toBe(true);
      expect(sha(path), f.published).toBe(f.sha256);
      expect(readFileSync(path).length, f.published).toBe(f.bytes);
      if (f.features !== undefined) expect(readCensusGeo(Number(f.published.match(/(\d{4})/)![1])).features.length).toBe(f.features);
    }
    expect(sync.totals.features).toBe(4770);
  });

  it('los hashes de los GeoJSON coinciden con el integrity.json del paquete 3B', () => {
    for (const y of CENSUS_YEARS) {
      const e = integrity.files.find((x: any) => x.path === `layers/${y}.geojson`);
      expect(sha(`${DATA_DIR}/geo/censos/${y}.geojson`)).toBe(e.sha256);
      expect(e.features).toBe(readCensusGeo(y).features.length);
    }
  });

  it('el contenido publicable es solo el autorizado', () => {
    const files = walk(DATA_DIR).map((f) => f.slice(DATA_DIR.length + 1)).sort();
    expect(files).toEqual([
      // ANTES: solo la vista de regiones aprobada visualmente; el editorial vive en revision-local/ y no se publica.
      'antes/regiones.json',
      'census/SYNC.json', 'census/integrity.json', 'census/viewer-metadata.json',
      'events.json', 'geo/README.md', ...CENSUS_YEARS.map((y) => `geo/censos/${y}.geojson`),
      'layers.json', 'manifest.json', 'periods.json', 'regions.json', 'sources.json',
      'editorial/README.json', 'editorial/events.json', 'editorial/excluded.json', 'editorial/periods.json', 'editorial/sources.json', 'editorial/threads.json',
      // Fase 6H: estructura narrativa 6G (propuesta en revisión) y límites provinciales actuales de referencia (derivados de la base 2010)
      'narrative/story.json', 'narrative/camara.json', 'narrative/eventos.json', 'narrative/areas-originarias.json', 'narrative/correcciones.json', 'recursos/catalogo.json', 'recursos/colton-1855.jpg', 'geo/referencia/limites-provinciales-actuales.json',
      // Fase 7A: base geográfica física de Sudamérica (Natural Earth, dominio público; sin fronteras políticas)
      'geo/base/base-fisica-sudamerica.json',
      // Fase 7B-1: localizaciones históricas de Ciudad del Barco y Santiago del Estero (en revisión local; sin coordenadas coloniales)
      'localizaciones/catalogo.json',
      // R2-B1: atribución administrativa por corte (unidades censales agrupadas; sin fronteras de época) y matriz de estatus (sin geometría)
      ...[1869, 1895, 1947, 1960, 1991].map((y) => `geo/jurisdicciones/${y}.json`), 'jurisdicciones/matriz-estatus.json',
      // R2-C/E1: catálogo de estados históricos (bloqueado para publicación)
      'estados/estados.json',
      // R2-C/E3: fechas estructuradas de la cronología (bloqueado para publicación junto con el catálogo)
      'estados/tiempos.json',
      // R2-C/E8-I: texto del epílogo y catálogo de fichas de símbolos con sus cuatro imágenes de investigación (derechos por archivo; la compuerta distribuye solo lo aprobado)
      'epilogo/epilogo.json', 'simbolos/catalogo.json',
      'simbolos/assets/andes-replica.webp', 'simbolos/assets/buenos-aires-1997.svg', 'simbolos/assets/macha-sucre.webp', 'simbolos/assets/naval-1785.svg',
      // E18: capas territoriales históricas del mapa (vista de revisión; sin componente aprobable, no viaja a la compilación pública)
      'territorios/historicos.json',
    ].sort());
  });
});

describe('ausencia de datos ficticios y de material restringido', () => {
  it('no hay acontecimientos ni regiones (los acontecimientos son de la Fase 4C)', () => {
    expect(data.events).toHaveLength(0);
    expect(data.regions).toHaveLength(0);
  });

  it('ningún texto de metadatos incluye coordenadas ni propiedades de superficie', () => {
    const raw = ['periods.json', 'layers.json', 'events.json', 'regions.json'].map((f) => readFileSync(`${DATA_DIR}/${f}`, 'utf8')).join('\n');
    expect(raw).not.toMatch(/"coordinates"/);
    expect(raw).not.toMatch(/"(lat|lon|lng|latitude|longitude)"/i);
    for (const y of CENSUS_YEARS) expect(readFileSync(`${DATA_DIR}/geo/censos/${y}.geojson`, 'utf8')).not.toMatch(/"(area|area_km2|superficie)"/i);
  });

  it('no incorpora material restringido; distingue los términos NC de las obras solo citadas', () => {
    // SYNC.json enumera lo EXCLUIDO (trazabilidad); no es material incorporado.
    const layerInputs = new Set(data.layers.flatMap((l) => [...l.sourceIds, ...(l.candidateSourceIds ?? [])]));
    for (const f of walk(DATA_DIR).filter((x) => /\.(json|geojson)$/i.test(x) && !x.endsWith('census/SYNC.json') && !x.endsWith('editorial/sources.json'))) {
      const txt = reviewMarkerText(relative(DATA_DIR, f), readFileSync(f, 'utf8'), layerInputs);
      // E17-B: «ANIDA» como término propio (no «Humanidades», «anidado»…); el resto de términos sin cambios.
      expect(restrictedHits(txt, OTHER_TERMS.datos), f).toEqual([]);
    }
    for (const s of data.sources) expect(s.license.status, s.id).not.toBe('restricted');
    // Fuentes bibliográficas del paquete editorial: se CITAN (no se reproducen). Si el registro declara una licencia NC, debe constar «solo se cita».
    const edSources = JSON.parse(readFileSync(`${DATA_DIR}/editorial/sources.json`, 'utf8')) as Array<{ id: string; license: { name: string; status: string; conditions?: string[] } }>;
    for (const s of edSources) {
      expect(restrictedHits(JSON.stringify(s), OTHER_TERMS.fuentesEditoriales), s.id).toEqual([]);
      expect(s.license.status, s.id).not.toBe('restricted');
      if (/by-nc/i.test(s.license.name)) expect((s.license.conditions ?? []).join(' '), s.id).toMatch(/solo se cita/i);
    }
  });

  it('la excepción bibliográfica no oculta recursos restringidos ni marcadores fuera de sus dos campos', () => {
    const base = { fuentes: { cita: { title: 'Obra', author: 'Autora', url: 'https://example.org/obra', licencia: 'CC BY-NC-ND 4.0; sin reproducir texto o imágenes', cautela: 'Condiciones NC-ND' } } };
    expect(reviewMarkerText('narrative/eventos.json', JSON.stringify(base))).not.toMatch(/by-nc|nc-nd/i);
    for (const payload of [
      { ...base, events: { e: { summary: 'CC BY-NC-ND 4.0' } } },
      { ...base, assets: [{ license: 'CC BY-NC-ND 4.0' }] },
      { fuentes: { cita: { ...base.fuentes.cita, licencia: 'CC BY-NC-ND 4.0' } } },
      { fuentes: { cita: { ...base.fuentes.cita, licencia: base.fuentes.cita.licencia + '; IPUMS' } } },
    ]) expect(reviewMarkerText('narrative/eventos.json', JSON.stringify(payload))).toMatch(/by-nc|nc-nd|ipums/i);
    expect(reviewMarkerText('otro.json', JSON.stringify(base))).toMatch(/by-nc/i);
  });

  it('sources.json: solo la obra bibliográfica citada y no incorporada neutraliza su licencia NC; todo lo demás sigue detectado', () => {
    const cited = { id: 'obra-citada', kind: 'bibliographic', title: 'Obra', url: 'https://example.org/obra', license: { name: 'CC BY-NC-SA 4.0', status: 'verified', url: 'https://creativecommons.org/licenses/by-nc-sa/4.0/', conditions: ['Solo se cita; no se incorpora el PDF.'] } };
    const hits = (sources: unknown[], ...rest: [Set<string>?]) => restrictedHits(reviewMarkerText('sources.json', JSON.stringify(sources), rest.length ? rest[0] : new Set()), OTHER_TERMS.datos);
    expect(hits([cited])).toEqual([]);
    // Los registros reales Trujillo y Marschoff se aceptan por sus condiciones, no por nombre.
    const real = readJSON('sources.json') as Array<{ id: string }>;
    for (const id of ['trujillo-habsburgo-2017', 'marschoff-sociedad-virreinal-2014']) expect(real.some((s) => s.id === id), id).toBe(true);
    expect(restrictedHits(reviewMarkerText('sources.json', JSON.stringify(real), new Set(data.layers.flatMap((l) => [...l.sourceIds, ...(l.candidateSourceIds ?? [])]))), OTHER_TERMS.datos)).toEqual([]);
    // Sin conjunto de insumos no hay excepción.
    expect(hits([cited], undefined)).not.toEqual([]);
    // Insumo de una capa (fuente o candidata), tipo distinto, URL no https, condiciones ausentes o texto ajeno: siguen bloqueados.
    expect(hits([cited], new Set(['obra-citada']))).not.toEqual([]);
    expect(hits([{ ...cited, kind: 'cartographic' }])).not.toEqual([]);
    expect(hits([{ ...cited, kind: 'institutional' }])).not.toEqual([]);
    expect(hits([{ ...cited, url: 'http://example.org/obra' }])).not.toEqual([]);
    expect(hits([{ ...cited, license: { ...cited.license, conditions: ['Se redistribuye el mapa.'] } }])).not.toEqual([]);
    expect(hits([{ ...cited, license: { ...cited.license, conditions: ['Solo se cita; no se incorpora el PDF.', 'Incluye CC BY-NC-ND'] } }])).not.toEqual([]);
    expect(hits([{ ...cited, note: 'CC BY-NC-ND' }])).not.toEqual([]);
    expect(hits([{ ...cited, title: 'Mapa NC-ND' }])).not.toEqual([]);
    expect(hits([{ ...cited, license: { ...cited.license, status: 'restricted' } }])).not.toEqual([]);
    expect(hits([{ ...cited, id: 'anida-capa' }])).toEqual(['anida']);
    expect(hits([cited, { ...cited, id: 'otra', kind: 'cartographic' }])).not.toEqual([]);
    expect(reviewMarkerText('layers.json', JSON.stringify([cited]), new Set())).toMatch(/by-nc/i);
  });

  it('las fuentes en evaluación no figuran como incorporadas', () => {
    for (const l of data.layers) for (const id of l.candidateSourceIds ?? []) expect(l.sourceIds).not.toContain(id);
  });

  it('no hay datos sintéticos en el paquete publicable', () => {
    expect(data.sources.some((s) => s.synthetic)).toBe(false);
    expect(JSON.stringify(data)).not.toMatch(/"test-|sintétic/i);
  });

  it('la atribución exigida por CC BY 2.5 AR está en la fuente, las capas y los cortes', () => {
    const src = data.sources.find((s) => s.id === 'conicet-deptos-censales')!;
    expect(src.license.name).toBe('CC BY 2.5 Argentina (CC BY 2.5 AR)');
    expect(src.license.attribution).toMatch(/Rodríguez/);
    for (const c of data.census!.cortes) {
      expect(c.licencia.atribucion).toMatch(/CC BY 2\.5 AR/);
      expect(c.licencia.url).toMatch(/creativecommons\.org\/licenses\/by\/2\.5\/ar/);
    }
  });
});
