import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { build, readInputs } from '../scripts/build-territorios-historicos.mjs';
import { publicPlaceProjection } from '../scripts/lib/publicPlaceProjection.mjs';
import { buildInventory, compose, defaultPaths, evaluate, loadReview, REQUIRED_SCOPES, scanLeaks } from '../scripts/lib/publication.mjs';
import { validatePlaces } from '../src/domain/places';
import { validateTerritorios } from '../src/domain/territorios';

const root = resolve(__dirname, '..'), paths = defaultPaths(root);
const read = (p: string) => JSON.parse(readFileSync(resolve(root, p), 'utf8'));
const raw = read('content/localizaciones.base.json');
const COMP = 'component:territorios-historicos', FILE = 'territorios/historicos.json';
const NUEVOS = ['lugar-barco-i', 'lugar-barco-iii', 'lugar-santiago-1553', 'lugar-ibatin', 'lugar-sede-san-luis', 'lugar-sede-catamarca', 'lugar-sede-parana'];
const ORGS = ['6S:E-RP1617', '6S:E-VRP', '6S:E-PLAN-MZA', '6S:E-PLAN-TUC', '6S:E-SL', '6S:E-LR', '6S:E-CAT', '6S:E-ER-FED'];
const RETENIDOS = ['scene:s13', 'event:6D:h32-conquista', 'event:6E:p1983', 'event:ret:ley-947-1878', 'event:ret:ley-14037-1951', 'event:ret:ley-23775-1990'];
function escenario(omit: string[] = []) {
  const review = loadReview(paths.data), inv = buildInventory(review);
  // Autorizaciones EXCLUSIVAMENTE de prueba, en memoria; nunca se escriben al registro real.
  const origen = read('content/aprobaciones.json');
  const ids = [...new Set([...origen.aprobaciones.map((a: any) => a.unidad), ...NUEVOS.map(id => `place:${id}`)])].filter(id => !omit.includes(id));
  const ledger = { declaracionPublica: 'Ensayo aislado de recuperación; no autoriza una publicación real.', aprobaciones: ids.map(id => {
    const u = inv.byId.get(id)!;
    return { unidad: id, sha256: u.sha256, aprobadoPor: 'Persona de prueba', fecha: '2026-10-31', alcance: Object.fromEntries((u.requiredScopes ?? REQUIRED_SCOPES[u.kind]!).map((s: string) => [s, true])), reconoce: [...u.acks] };
  }) };
  const ev = evaluate(inv, ledger);
  expect(ev.ok, ev.blockers.join(' | ')).toBe(true);
  const out = compose(review, inv, ev, ledger);
  return { review, inv, ledger, ev, out, terr: JSON.parse(out.files.get(FILE)!.toString()), places: JSON.parse(out.files.get('localizaciones/catalogo.json')!.toString()) };
}

describe('E20 recuperación etapa 1: versiones acotadas y dependencias', () => {
  it('conserva las hipótesis editoriales disputadas y selecciona solo región, desconocimiento y referencias actuales', () => {
    for (const id of NUEVOS.slice(0, 3)) {
      const original = raw.places.find((p: any) => p.id === id), before = JSON.stringify(original);
      const pub = publicPlaceProjection(original);
      expect(original.hypotheses.some((h: any) => h.status === 'en_disputa')).toBe(true);
      expect(pub.hypotheses.some((h: any) => h.kind === 'emplazamiento_desconocido')).toBe(true);
      expect(pub.hypotheses.some((h: any) => h.status === 'en_disputa')).toBe(false);
      expect(pub).not.toHaveProperty('publicationSelection');
      for (const ref of pub.references) expect(ref).toEqual(original.references.find((r: any) => r.id === ref.id));
      expect(JSON.stringify(original)).toBe(before);
    }
  });

  it('rechaza selecciones inexistentes, hipótesis puntuales y selecciones sobre lugares indígenas', () => {
    const p = structuredClone(raw.places[0]);
    p.publicationSelection.hypotheses = ['no-existe'];
    expect(() => publicPlaceProjection(p)).toThrow(/inexistente/);
    p.publicationSelection.hypotheses = ['hipotesis-ibatin-compartido'];
    expect(() => publicPlaceProjection(p)).toThrow(/solo admite/);
    p.publicationSelection.hypotheses = ['region-piedemonte'];
    p.hypotheses[0].coordinates = [-65, -27];
    expect(() => publicPlaceProjection(p)).toThrow(/sin coordenadas/);
    delete p.hypotheses[0].coordinates;
    p.layer = 'indigena';
    expect(() => publicPlaceProjection(p)).toThrow(/indígenas/);
  });

  it('independiza Ibatín sin cambiar el punto preexistente ni atribuirlo al Barco I', () => {
    const original = raw.places.find((p: any) => p.id === 'lugar-barco-i').references.find((r: any) => r.id === 'ref-ibatin');
    const ibatin = raw.places.find((p: any) => p.id === 'lugar-ibatin');
    expect(ibatin.references[0]).toEqual(original);
    expect(ibatin.hypotheses[0].regionDescription).toMatch(/no corresponde al Barco I/);
    const doc = read('public/data/territorios/historicos.json');
    expect(doc.asentamientos.find((a: any) => a.id === 'san-miguel-de-tucuman').ubicaciones[0].punto.procedencia.id).toBe('lugar-ibatin/ref-ibatin');
  });

  it('acota la ausencia de emplazamientos y documenta la sede Paraná sin confundirla con límites', () => {
    const barcoI = raw.places.find((p: any) => p.id === 'lugar-barco-i');
    const barcoIII = raw.places.find((p: any) => p.id === 'lugar-barco-iii');
    expect(barcoI.hypotheses.find((h: any) => h.id === 'sitio-desconocido').unknownReason).toBe('Las fuentes consultadas no permiten identificar el solar de El Barco I; las coordenadas anónimas o estimativas examinadas fueron descartadas.');
    for (const id of ['region-dulce', 'sitio-desconocido']) {
      const h = barcoIII.hypotheses.find((x: any) => x.id === id);
      expect(h.reasoning + (h.unknownReason ?? '')).toContain('Los estudios consultados no identifican restos atribuibles a El Barco III');
    }
    const { terr, places } = escenario();
    const fase = terr.organizaciones.find((o: any) => o.entidad === '6S:E-ER-FED').fasesSede[0];
    expect(fase.inicio.fecha).toBe('1854-03-24');
    expect(fase.fin.fecha).toBe('1858-09-29');
    expect(fase.nota).toMatch(/capital provisoria.*después.*1858/);
    expect(fase.respaldoHistorico.fuentesComplementarias).toEqual(['melo-provincias-1968', 'evento-6S:S42']);
    expect(places.sources['melo-provincias-1968'].nota).toMatch(/175–176/);
    const inputs = readInputs();
    delete inputs.catalogo.sources['melo-provincias-1968'];
    expect(build(inputs).errors.join(' ')).toMatch(/fuente complementaria no citada/);
  });

  it('prepara las ocho organizaciones y Cuyo; solo quedan los otros 23 registros sin versión aprobable', () => {
    const { doc, errors } = build(readInputs());
    expect(errors).toEqual([]);
    expect(doc).toEqual(read('public/data/territorios/historicos.json'));
    const inv = buildInventory(loadReview(paths.data)), u = inv.byId.get(COMP)!;
    expect(u.problems).toEqual([]);
    expect(u.content.sinVersionAprobable.registros).toHaveLength(23);
    expect(u.content.proyeccion.organizaciones.map((o: any) => o.entidad)).toEqual(expect.arrayContaining(ORGS));
    expect(u.content.proyeccion.conexiones.some((c: any) => c.id === 'dependencia-cuyo-1776')).toBe(true);
    const rp = doc.organizaciones.find((o: any) => o.entidad === '6S:E-RP1617').fasesSede[0];
    expect(rp.inicio).toEqual({ anio: 1617, precision: 'anio' });
    expect(rp.fin).toMatchObject({ anio: 1782, precision: 'anio' });
    expect(rp.fin).not.toHaveProperty('fecha');
  });

  it('exige concordancia de fecha, precisión, sede y entidad; no acepta fechas inventadas', () => {
    for (const change of ['fecha', 'precision', 'sede']) {
      const inputs = readInputs(), org = inputs.base.e19.organizaciones.find((o: any) => o.entidad === '6S:E-VRP');
      if (change === 'fecha') org.fasesSede[0].fin.fecha = '1810-05-26';
      if (change === 'precision') org.fasesSede[0].desde.precision = 'anio';
      if (change === 'sede') org.fasesSede[0].punto.id = 'cordoba';
      expect(build(inputs).errors.length, change).toBeGreaterThan(0);
    }
    const inputs = readInputs();
    inputs.base.e19.organizaciones.find((o: any) => o.entidad === '6S:E-SL').fasesSede[0].fin.limite = '2026-12-31';
    expect(build(inputs).errors.join(' ')).toMatch(/fin sin respaldo/);
  });

  it('compone solo en memoria 9 lugares, 16 ciudades, 25 organizaciones, 18 conexiones y una red', () => {
    const before = readFileSync(paths.ledger);
    const { review, inv, ev, out, terr, places } = escenario();
    expect(places.places).toHaveLength(9);
    expect(terr.asentamientos).toHaveLength(16);
    expect(terr.organizaciones).toHaveLength(25);
    expect(terr.conexiones).toHaveLength(18);
    expect(terr.redes).toHaveLength(1);
    expect(terr.asentamientos.map((a: any) => a.id)).toEqual(expect.arrayContaining(['barco-i', 'barco-iii', 'santiago-del-estero', 'san-miguel-de-tucuman']));
    expect(terr.conexiones.map((c: any) => c.id)).toEqual(expect.arrayContaining(['barco-i-ii', 'barco-ii-iii', 'barco-iii-santiago', 'traslado-san-miguel', 'dependencia-cuyo-1776']));
    expect(validatePlaces(places, 'public')).toEqual([]);
    expect(validateTerritorios(terr)).toEqual([]);
    expect(scanLeaks(out.files, inv, ev, review)).toEqual([]);
    expect(out.files.has('antes/editorial.json')).toBe(false);
    expect(JSON.parse(out.files.get('antes/regiones.json')!.toString()).regiones).toHaveLength(7);
    expect(RETENIDOS.some(id => ev.approved.has(id))).toBe(false);
    expect(readFileSync(paths.ledger)).toEqual(before);
  });

  it('sin aprobar Santiago desaparecen su red y vínculos dependientes; sin Virreinato no viaja la conexión de Cuyo', () => {
    const sinSantiago = escenario(['place:lugar-santiago-1553']);
    expect(sinSantiago.terr.asentamientos.some((a: any) => a.id === 'santiago-del-estero')).toBe(false);
    expect(sinSantiago.terr.redes).toEqual([]);
    expect(sinSantiago.terr.conexiones.some((c: any) => c.id === 'barco-iii-santiago')).toBe(false);
    const sinVirreinato = escenario(['event:6C:virreinato-1776']);
    expect(sinVirreinato.terr.organizaciones.some((o: any) => o.entidad === '6S:E-VRP')).toBe(false);
    expect(sinVirreinato.terr.conexiones.some((c: any) => c.id === 'dependencia-cuyo-1776')).toBe(false);
  });
});
