// @vitest-environment node
/**
 * E18-P · el control `scripts/check-public-texts.mjs` también reconoce frases internas en CAMPOS DE DATOS y contenido retenido,
 * sin marcar advertencias históricas legítimas; y la interfaz pública omite las marcas internas de los datos (`cleanLocator`, `cleanRights`).
 */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it } from 'vitest';
import { DATA_PATTERNS, FORBIDDEN_PATTERNS, RETAINED_PATTERNS, scanData, scanDir, scanText } from '../scripts/check-public-texts.mjs';
import { cleanLocator, cleanLocators, cleanRights } from '../src/story/publicText';

const dataLabels = (t: string) => scanText(t, DATA_PATTERNS).map((h) => h.label);

describe('E18 · frases internas en campos de datos (positivas)', () => {
  it.each([
    ['Referencia candidata según 6I; no representa límites ni posiciones históricas.', 'según 6I'],
    ['Heredar el guion 6E escenas 1–3. Presentar la posición argentina y la británica con atribución explícita.', 'Heredar el guion'],
    ['Mostrar intervalos 1806 y 1807; distinguir la rendición de 1806 de la defensa urbana de 1807.', 'Mostrar intervalos'],
    ['Distinguir acto de 1820 de creación de 1829; revisar el alcance de documentos de archivo.', 'verbo en infinitivo'],
    ['Candidato heredado 6C; no verificado independientemente por 6R', 'candidato heredado'],
    ['6C candidato preservado; Carmignani p. 27', 'candidato heredado'],
    ['Tratado del Pilar, copia GCBA heredada de 5H', 'registro o ficha'],
    ['registro 5H leido no nuevo cotejo', 'registro o ficha'],
    ['Resumen oficial en extracto, no resolución íntegra cotejada; completar antes de publicar.', 'completar antes de publicar'],
    ['5G identifica problemas en geometrías abiertas pre-1884; no reutilizar polígonos.', 'completar antes de publicar'],
    ['Actas, distritos y vigencias precisas pendientes; no animar fusión territorial.', 'animar'],
    ['1527; día no fijado en esta propuesta', 'estado de revisión'],
    ['Noviembre de 1859; día en revisión', 'estado de revisión'],
    ['3–4 de abril de 1982; precisión pendiente', 'estado de revisión'],
    ['Ver fuentes y acontecimientos asociados', 'pista de navegación'],
    ['organizacion_institucional_por_corroborar', 'enumeración técnica'],
    ['Redacción propia en paráfrasis. Licencia de publicación del proyecto pendiente.', 'licencia del proyecto'],
    ['Fundadores y cabildos de ciudades nombrados en los registros 6C', 'paquete de investigación'],
    ['Compilación de PRUEBA con unidades sintéticas; no es un contenido aprobado por el autor.', 'prueba (fixture)'],
  ])('«%s» se detecta', (text) => {
    expect(dataLabels(text), text).not.toEqual([]);
  });
});

describe('E18 · advertencias históricas legítimas en datos (negativas): no se marcan', () => {
  it.each([
    'Dependencia de Audiencia de Charcas no equivale a ocupación efectiva de todos los valles.',
    'No permite afirmar que existiera un Estado argentino ni que las tres provincias fueran «la Nación».',
    'La localización de la ciudad colonial no debe inferirse de la capital actual.',
    'Sitio puntual pendiente de excavación; la ubicación actual no es el emplazamiento histórico.',
    'Fecha de 25 de julio tradicional, no verificada en las fuentes consultadas.',
    'Precisión: región aproximada; sin límites ni posiciones dibujadas.',
    'Hipótesis: el asentamiento estuvo en el piedemonte; la fuente no entrega coordenadas.',
    'El acuerdo debe distinguirse de la demarcación y de las controversias posteriores.',
    'Las divisiones censales son reconstrucciones retrospectivas; no son las jurisdicciones de cada época.',
    'Cédula original y aplicación pendientes; no interpolar año con polígonos actuales.',
    'Licencia no identificada; no reutilizar planos/fotos.',
    'Atribución obligatoria; Trasladar el aviso de no oficialidad del autor.',
    'Carmignani pp. 22–27; Rossi y Banzato pp. 44–45.',
    'Según Carmignani (p. 27), la ciudad se mudó dos veces.',
    'Ley 14.037 (1951), artículo 1.º',
    'Mostrar el mapa de 1855 como una representación de su autor, no como una frontera verificada.',
    'Los hechos de 1806 y 1807 son episodios distintos.',
  ])('«%s» no se marca', (text) => {
    expect(dataLabels(text), text).toEqual([]);
  });

  it('scanData informa la ruta del campo', () => {
    const hits = scanData({ scenes: [{ id: 's06', map: { evidence: 'Referencia candidata según 6I; x' } }] });
    expect(hits).toHaveLength(1);
    expect(hits[0]!.path).toBe('scenes[0].map.evidence');
    expect(scanData({ scenes: [{ map: { evidence: 'Región aproximada; sin límites.' } }] })).toEqual([]);
  });
});

describe('E18 · cadenas de interfaz que solo existen en revisión', () => {
  it.each([
    ['Alcance de esta versión de revisión', 'alcance de la versión de revisión'],
    ['Candidatos excluidos', 'lista de exclusiones de la revisión'],
    ['Acontecimientos condicionados (3)', 'lista de exclusiones de la revisión'],
    ['(declarada en la fuente; correspondencia del paquete 3B y versión remota pendientes)', 'paquete interno 3B'],
    ['Las licencias de los textos del proyecto están por definir', 'licencia del proyecto por definir (revisión)'],
    ['en revisión local, sin aprobar', 'estado editorial local'],
    ['Sin fuentes registradas en el paquete.', 'paquete (jerga de datos) en un aviso al lector'],
  ])('«%s» se detecta como texto de interfaz', (text, label) => {
    expect(scanText(text).map((h) => h.label)).toContain(label);
  });
  it('lo que sí es público no se marca', () => {
    for (const ok of ['Sobre este atlas', 'Alcance', 'Las fuentes se citan, no se reproducen.', 'Sin fuentes registradas.', '(declarada por la fuente)']) expect(scanText(ok), ok).toEqual([]);
    expect(FORBIDDEN_PATTERNS.length).toBeGreaterThan(14);
  });
});

describe('E18 · contenido retenido', () => {
  it.each([
    ['{"id":"s13","title":"x"}'],
    ['{"scenes":{"s13":{"grupo":"C"}}}'],
    ['{"unidad":"scene:s13"}'],
    ['{"id":"6D:h32-conquista"}'],
    ['{"id":"6E:p1983"}'],
    ['{"id":"ret:ley-947-1878"}'],
    ['{"id":"ret:ley-14037-1951"}'],
    ['{"id":"ret:ley-23775-1990"}'],
    ['{"textoRetenido":"x"}'],
    ['{"fichaPropuesta":{}}'],
  ])('%s se detecta', (text) => {
    expect(scanText(text, RETAINED_PATTERNS)).not.toEqual([]);
  });
  it('las normas de las jurisdicciones (que no son el acontecimiento retenido) y otras escenas no se marcan', () => {
    for (const ok of ['{"normas":[{"ref":"ley-14037-1951","relacion":"constitutiva"}]}', '{"id":"s130"}', '{"id":"s03"}', '{"id":"qc-s13x"}', '"Ley 947 de 1878"', '{"id":"6E:p1982"}']) expect(scanText(ok, RETAINED_PATTERNS), ok).toEqual([]);
  });

  const root = mkdtempSync(join(tmpdir(), 'e18-scan-'));
  afterAll(() => rmSync(root, { recursive: true, force: true }));
  it('scanDir separa interfaz, datos y retenidos; el código con "s13" es solo aviso', () => {
    mkdirSync(join(root, 'data/narrative'), { recursive: true });
    mkdirSync(join(root, 'assets'));
    writeFileSync(join(root, 'data/narrative/story.json'), JSON.stringify({ scenes: [{ id: 's02', map: { evidence: 'Referencia candidata según 6I' } }, { id: 's13' }] }));
    writeFileSync(join(root, 'assets/app.js'), 'const m="s13 debe permanecer excluida";const a={"s13":1};');
    const r = scanDir(root);
    expect(r.dataIssues.map((h) => h.path)).toEqual(['scenes[0].map.evidence']);
    expect(r.retained.map((h) => h.label)).toEqual(['escena retenida s13']);
    expect(r.forbidden).toEqual([]);
    expect(r.warnings.some((w) => /retenido \(cadena de código\)/.test(w.label))).toBe(true);
  });
});

describe('E18 · la interfaz pública omite las marcas internas de los datos', () => {
  it('cleanLocator conserva páginas y descarta solo los segmentos internos (edición pública)', () => {
    expect(cleanLocator('6C candidato preservado; Carmignani p. 27; Rossi-Banzato p. 44', true)).toBe('Carmignani p. 27; Rossi-Banzato p. 44');
    expect(cleanLocator('Candidato heredado 6C; no verificado independientemente por 6R', true)).toBeNull();
    expect(cleanLocator('Ver fuentes y acontecimientos asociados', true)).toBeNull();
    expect(cleanLocator('organizacion_institucional_por_corroborar', true)).toBeNull();
    expect(cleanLocator('Carmignani p. 27', true)).toBe('Carmignani p. 27');
    expect(cleanLocator('Contenido, PDF p. 5; Cuadro 1 p. 2 (PDF p. 49)', true)).toBe('Contenido, PDF p. 5; Cuadro 1 p. 2 (PDF p. 49)');
    expect(cleanLocators(['Ver fuentes y acontecimientos asociados', 'Art. 1'], true)).toEqual(['Art. 1']);
  });
  it('en revisión los localizadores se muestran sin cambios (son parte de lo que se revisa)', () => {
    expect(cleanLocator('Candidato heredado 6C; no verificado', false)).toBe('Candidato heredado 6C; no verificado');
  });
  it('cleanRights omite la nota interna de licencia pendiente, no las reservas sobre obras de terceros', () => {
    expect(cleanRights('Redacción propia en paráfrasis; referencia bibliográfica, sin reproducción de imágenes ni extensas citas. Licencia de publicación del proyecto pendiente.', true)).toBe('Redacción propia en paráfrasis; referencia bibliográfica, sin reproducción de imágenes ni extensas citas.');
    expect(cleanRights('Hechos y metadatos; sin imágenes ni audio. Derechos de las obras citadas por verificar.', true)).toBe('Hechos y metadatos; sin imágenes ni audio. Derechos de las obras citadas por verificar.');
    expect(cleanRights('Licencia de publicación del proyecto pendiente.', true)).toBe('');
    expect(cleanRights('x. Licencia de publicación del proyecto pendiente.', false)).toBe('x. Licencia de publicación del proyecto pendiente.');
  });
});

describe('E18 · «Lectura» de una fuente en la edición pública', () => {
  it('se omite si nombra una fase interna y se conserva si no', async () => {
    const { cleanLectura } = await import('../src/story/publicText');
    expect(cleanLectura('registro_5H_leido_no_nuevo_cotejo', true)).toBeNull();
    expect(cleanLectura('ficha 5H leida no nuevo cotejo', true)).toBeNull();
    expect(cleanLectura('texto_integro', true)).toBe('texto_integro');
    expect(cleanLectura('registro_5H_leido_no_nuevo_cotejo', false)).toBe('registro_5H_leido_no_nuevo_cotejo');
    expect(cleanLectura(undefined, true)).toBeNull();
  });
});
