/**
 * E17-B · Detección de «ANIDA» (material cartográfico restringido) como término propio, sin falsos positivos
 * («Humanidades», «anidado»…) y sin perder variantes codificadas. Los demás términos conservan su comportamiento.
 */
import { describe, expect, it } from 'vitest';
import { OTHER_FILENAME_TERMS, OTHER_TERMS, hasAnida, hasRestricted, normalizeForRestricted, restrictedHits } from '../scripts/lib/restricted-terms.mjs';
import { reviewMarkerText } from '../scripts/lib/review-markers.mjs';

describe('E17-B · hasAnida: positivos', () => {
  const POSITIVOS = [
    'ANIDA', 'anida', 'Anida', 'AnIdA', 'capa ANIDA 18', 'anida-capa-18', 'ANIDA_2020', 'ANIDA-2020', 'anida.zip', 'ANIDA.ZIP',
    '/datos/anida/x.shp', 'https://x.org/anida/capa.geojson', 'mapa esquemático de ANIDA', '{"id":"anida-capa-18"}', 'capas ANIDA',
    '%41NIDA', '%61nida', '%41%4e%49%44%41', 'https://x.org/%61nida.zip', '%2541NIDA', '&#65;NIDA', '&#x41;nida', '&#97;nida;', 'anida&amp;',
    '\\u0041NIDA', '\\u0061nida', 'ａｎｉｄａ', 'an​ida', 'an­ida', 'Ánida',
    'capaANIDA', 'layerAnida', 'layerAnidaCapa', 'ANIDAcapa', 'A.N.I.D.A', 'A N I D A', 'a-n-i-d-a',
  ];
  for (const t of POSITIVOS) it(`detecta ${JSON.stringify(t)}`, () => expect(hasAnida(t)).toBe(true));
});

describe('E17-B · hasAnida: negativos (falsos positivos del antiguo /anida/i)', () => {
  const NEGATIVOS = [
    'Humanidades', 'HUMANIDADES', 'humanidades', 'Facultad de Humanidades y Ciencias', 'noticiashumanidades',
    'https://www.argentina.gob.ar/noticiashumanidades/x', 'https://example.org/noticias/humanidades/2024', 'anidado', 'anidados', 'Anidada', 'anidadas',
    'ANIDADO', 'polígonos anidados sin hueco', 'comunidades', 'urbanidad', 'sanidad', '%48umanidades', '&#72;umanidades',
    'https://example.org/%68umanidades', 'poligonosAnidadosSinHueco', 'anidamiento',
  ];
  for (const t of NEGATIVOS) it(`no marca ${JSON.stringify(t)}`, () => expect(hasAnida(t)).toBe(false));

  it('el texto vacío o nulo no se marca', () => {
    expect(hasAnida('')).toBe(false);
    expect(hasAnida(undefined as unknown as string)).toBe(false);
  });
});

describe('E17-B · normalización y resto de términos', () => {
  it('normaliza porcentaje, entidades, escapes JSON, NFKC, invisibles y diacríticos', () => {
    expect(normalizeForRestricted('%41NIDA')).toBe('ANIDA');
    expect(normalizeForRestricted('%2541NIDA')).toBe('ANIDA');
    expect(normalizeForRestricted('&#65;&#x4E;IDA')).toBe('ANIDA');
    expect(normalizeForRestricted('\\u0041NIDA')).toBe('ANIDA');
    expect(normalizeForRestricted('ａｎｉｄａ')).toBe('anida');
    expect(normalizeForRestricted('a​n­ida')).toBe('anida');
    expect(normalizeForRestricted('%E0%80')).toBeTypeOf('string'); // UTF-8 inválido: no lanza
  });

  it('conserva el comportamiento de los demás términos (sin normalizar)', () => {
    for (const t of ['CC BY-NC-ND 4.0', 'nc-nd', 'by-nc', 'IPUMS', 'indec_2022', 'departamentos_2022']) expect(hasRestricted(t, OTHER_TERMS.datos), t).toBe(true);
    expect(hasRestricted('by-nc', OTHER_TERMS.fuentesEditoriales)).toBe(false);
    expect(hasRestricted('{"synthetic"', OTHER_TERMS.distContenido)).toBe(true);
    expect(hasRestricted('synthetic', OTHER_TERMS.sync)).toBe(true);
    expect(hasRestricted('"sintético', OTHER_TERMS.sync)).toBe(true);
    expect(hasRestricted('by-nc', OTHER_TERMS.estados)).toBe(true);
    for (const t of ['research/x', 'ampliacion-concurso', 'R2-A', 'pendiente de revisión']) expect(hasRestricted(t, OTHER_TERMS.seguro), t).toBe(true);
    expect(hasRestricted('Humanidades y anidados; comunidades', OTHER_TERMS.datos)).toBe(false);
    expect(restrictedHits('ANIDA e IPUMS', OTHER_TERMS.datos)).toEqual(['anida', 'ipums']);
    expect(restrictedHits('texto limpio', OTHER_TERMS.datos)).toEqual([]);
  });

  it('el nombre de archivo se controla: anida.zip sí; noticiashumanidades.json no', () => {
    const sospechoso = (f: string) => OTHER_FILENAME_TERMS.test(f) || hasAnida(f);
    for (const f of ['data/anida.zip', 'data/anida-capa-18.json', 'data/ANIDA_2020.shp', 'data/ipums/x.json', 'assets/original.js']) expect(sospechoso(f), f).toBe(true);
    for (const f of ['data/noticiashumanidades.json', 'data/geo/censos/1869.geojson', 'assets/index-abc123.js']) expect(sospechoso(f), f).toBe(false);
  });

  it('la excepción NC de review-markers no cambia (una licencia NC citada no es un recurso incorporado)', () => {
    const base = { fuentes: { cita: { title: 'Obra', author: 'Autora', url: 'https://example.org/obra', licencia: 'CC BY-NC-ND 4.0; sin reproducir texto', cautela: 'NC-ND' } } };
    expect(hasRestricted(reviewMarkerText('narrative/eventos.json', JSON.stringify(base)), OTHER_TERMS.datos)).toBe(false);
    expect(hasRestricted(reviewMarkerText('otro.json', JSON.stringify(base)), OTHER_TERMS.datos)).toBe(true);
  });
});
