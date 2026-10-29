#!/usr/bin/env node
/**
 * E17 · Control de TEXTOS INTERNOS en el paquete público.
 *
 * Recorre una carpeta compilada (por defecto `dist-public/`) y busca, en el JS, HTML y CSS, frases de la maquinaria de revisión que NO deben llegar al lector:
 * nombres de fases internas, «Vista local de revisión», «bloqueo editorial», avisos de revisión, rutas del repositorio, etc.
 * No cambia nada ni escribe archivos. No reemplaza a `publish:check`, `scanLeaks` ni a `inspect:public`: es un control adicional, solo de lectura.
 *
 *   node scripts/check-public-texts.mjs [carpeta] [--solo-interfaz]   # código 1 si encuentra frases internas (interfaz, datos o retenidas)
 *
 * E18 amplía el control en tres frentes:
 *   · UI: más cadenas de la interfaz que solo existen en revisión («Candidatos excluidos», «paquete 3B», «Sin fuentes registradas en el paquete», …).
 *   · DATOS (`DATA_PATTERNS` y `scanData`): frases de la maquinaria de revisión que viajan en campos de datos del paquete (`public/data/**.json` de la compilación):
 *     «según 6I», instrucciones de redacción («Heredar el guion 6E…», «Mostrar intervalos…»), notas internas de fuentes («Candidato heredado 6C»),
 *     avisos al equipo («completar antes de publicar», «no animar fusión territorial»), estados internos en fechas («día en revisión»), enumeraciones técnicas, etc.
 *     Reconoce la FORMA de la frase interna, no el tema histórico: «no equivale a ocupación efectiva», «no hay geometría verificada», «fecha incierta» o
 *     «no permite afirmar…» son advertencias legítimas y NO se marcan.
 *   · RETENCIONES (`RETAINED_PATTERNS`): ningún identificador ni campo del contenido retenido (s13, h32, p1983, leyes `ret:`, `textoRetenido`, `fichaPropuesta`)
 *     puede estar en una compilación pública, ni en datos ni en el código.
 *
 * Las advertencias (`WARN_PATTERNS`) son mensajes de los validadores y marcadores técnicos que existen en el código pero no se muestran como texto de la interfaz
 * (p. ej. «not_approved» en un mensaje de error de validación): se informan, no hacen fallar el control.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Frases internas que el lector público nunca debe ver (ni como cadenas del paquete). */
export const FORBIDDEN_PATTERNS = [
  ['fase interna', /\bFase \d[A-Z]?\b/],
  ['período 5D', /Per[ií]odo 5D/],
  ['vista local de revisión', /Vista local de revisi[oó]n/i],
  ['bloqueo editorial', /bloqueo editorial/i],
  ['nada está aprobado', /nada est[aá] aprobado para publicar/i],
  ['escena excluida (aviso de revisión)', /excluida de la propuesta/i],
  ['borrador pendiente (aviso de revisión)', /Borrador pendiente/i],
  ['propuesta en revisión (aviso de revisión)', /Propuesta en revisi[oó]n/i],
  ['información de revisión', /Informaci[oó]n de revisi[oó]n|Aviso de revisi[oó]n/],
  ['corrección propuesta por 6L', /Correcci[oó]n propuesta por 6L|Texto corregido ·/],
  ['recurso de 6O', /Recurso de 6O/],
  ['qué falta para contar', /Qu[eé] falta para contar y mapear/],
  ['revisión humana pendiente (panel)', /Revisi[oó]n humana pendiente/],
  ['alcance de la versión de revisión', /Alcance de esta versi[oó]n de revisi[oó]n/],
  ['lista de exclusiones de la revisión', /Acontecimientos condicionados \(|Candidatos excluidos/],
  ['paquete interno 3B', /paquete 3B/],
  ['licencia del proyecto por definir (revisión)', /licencias de los textos del proyecto est[aá]n por definir/i],
  ['estado editorial local', /en revisi[oó]n local, sin aprobar/i],
  ['paquete (jerga de datos) en un aviso al lector', /Sin fuentes registradas en el paquete|cat[aá]logo del paquete/],
  ['paquetes internos 5D/6x (rótulo)', /Paquete editorial 5D|\(6[C-F]\)/],
  ['ruta del repositorio', /\b(?:research|frontend\/(?:src|scripts|content|tests))\//],
];

/** Marcadores técnicos y mensajes de validación: presentes en el código, no son texto de interfaz. Se informan. */
export const WARN_PATTERNS = [
  ['marcador not_approved', /not_approved/],
  ['marcador unresolved:', /unresolved:/],
  ['código de fase en una cadena', /["'`][^"'`\n]{0,60}\b6[A-Z]\b[^"'`\n]{0,60}["'`]/],
];

/** Devuelve las coincidencias de un texto (para pruebas y para el recorrido de carpetas). */
export function scanText(text, patterns = FORBIDDEN_PATTERNS) {
  const hits = [];
  for (const [label, re] of patterns) {
    const m = re.exec(text);
    if (m) hits.push({ label, match: m[0].slice(0, 120) });
  }
  return hits;
}

/**
 * Frases de la maquinaria de revisión dentro de CAMPOS DE DATOS. Cada una reconoce la forma de la frase interna, no un tema histórico.
 * Se aplican a cada cadena de los JSON de la compilación (ver `scanData`).
 */
export const DATA_PATTERNS = [
  ['referencia a una fase de la investigación en un texto (p. ej. «según 6I»)', /\b(?:seg[uú]n|de|por|en|heredad[oa]s? de|del guion|guion) (?:las? )?(?:fases? )?[567][A-Z]\b(?!-)/],
  ['instrucción de redacción (Heredar el guion…)', /\bHeredar (?:el |la |las |los )?(?:guion|escenas?|reserva)\b/i],
  ['instrucción de redacción (Mostrar intervalos / fuente y localizador)', /(?:^|[.;]\s+)Mostrar (?:intervalos|fuente y localizador|reclamo, administraci[oó]n)/],
  ['instrucción de redacción al equipo (verbo en infinitivo al comienzo)', /(?:^|[.;]\s+)(?:Distinguir|Presentar|Contrastar|Separar|Completar|Anotar) (?:el |la |los |las |un |una |acto|reclamo|declaraci|alternativa|escenas?\b|la posici)/],
  ['instrucción de producción al equipo (animar / reutilizar polígonos)', /\b[Nn]o animar |\b[Nn]o reutilizar pol[ií]gonos/],
  ['nota interna de fuente (candidato heredado / preservado)', /Candidato heredado [56][A-Z]|[56][A-Z] candidato preservado|candidato preservado/],
  ['nota interna de fuente (registro o ficha leída sin cotejo)', /(?:registro|ficha) [56][A-Z] le[ií]d[oa] no nuevo cotejo|heredada? de [56][A-Z]\b/i],
  ['aviso al equipo (completar antes de publicar / no reutilizar polígonos)', /completar antes de publicar|no reutilizar pol[ií]gonos|[56][A-Z] identifica problemas/i],
  ['estado de revisión en una fecha o localizador', /d[ií]a en revisi[oó]n|precisi[oó]n pendiente|d[ií]a no fijado en esta propuesta/],
  ['pista de navegación interna usada como dato', /Ver fuentes y acontecimientos asociados/],
  ['valor de enumeración técnica (snake_case) como texto', /\b[a-z]{3,}_(?:[a-z]{2,}_)*por_[a-z]{4,}\b/],
  ['licencia del proyecto marcada como pendiente', /Licencia de publicaci[oó]n del proyecto pendiente/],
  ['referencia al paquete de investigación como destino', /\bregistros? [56][A-Z]\b|\bcampos? pendientes? de cotejo\b/],
  ['declaración o texto de prueba (fixture)', /Compilaci[oó]n de PRUEBA|unidades sint[eé]ticas|solo fixture|Fuente sint[eé]tica de prueba/],
];

/** Contenido retenido: no puede viajar en ninguna compilación pública (ni como dato, ni como clave, ni en el código). */
export const RETAINED_PATTERNS = [
  ['escena retenida s13', /"id"\s*:\s*"s13"|"s13"\s*:|\bscene:s13\b|#h=s13\b/],
  ['hito retenido h32 (conquista)', /h32-conquista/],
  ['hito retenido p1983', /6E:p1983|"p1983"/],
  ['acontecimiento retenido (identificador ret:)', /\bret:ley-\d/],
  ['campo de texto retenido', /"(?:textoRetenido|fichaPropuesta)"/],
];

/** Recorre un valor JSON y devuelve las frases internas de sus cadenas, con su ruta. Para pruebas y para `scanDir`. */
export function scanData(value, patterns = DATA_PATTERNS, path = '') {
  const hits = [];
  if (typeof value === 'string') {
    for (const [label, re] of patterns) {
      const m = re.exec(value);
      if (m) hits.push({ label, match: value.slice(Math.max(0, m.index - 20), m.index + m[0].length + 40).replace(/\s+/g, ' '), path });
    }
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => hits.push(...scanData(v, patterns, `${path}[${i}]`)));
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) hits.push(...scanData(v, patterns, path ? `${path}.${k}` : k));
  }
  return hits;
}

const walk = (d) => readdirSync(d).flatMap((n) => (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));

/** Recorre una carpeta compilada y devuelve { forbidden, warnings, dataIssues, retained } por archivo de texto. */
export function scanDir(dir) {
  const forbidden = [];
  const warnings = [];
  const dataIssues = [];
  const retained = [];
  for (const f of walk(dir)) {
    if (!/\.(?:js|mjs|css|html|json|geojson)$/.test(f)) continue;
    const rel = relative(dir, f).replaceAll('\\', '/');
    const text = readFileSync(f, 'utf8');
    const isJson = /\.(?:json|geojson)$/.test(f);
    // En los datos, un identificador retenido es un incumplimiento; en el código (JS) puede ser la cadena de un validador que no se muestra: aviso.
    for (const h of scanText(text, RETAINED_PATTERNS)) (isJson ? retained : warnings).push({ file: rel, ...h, ...(isJson ? {} : { label: `retenido (cadena de código): ${h.label}` }) });
    if (isJson) {
      let json;
      try { json = JSON.parse(text); } catch { continue; }
      for (const h of scanData(json)) dataIssues.push({ file: rel, ...h });
      continue;
    }
    for (const h of scanText(text)) forbidden.push({ file: rel, ...h });
    for (const h of scanText(text, WARN_PATTERNS)) warnings.push({ file: rel, ...h });
  }
  return { forbidden, warnings, dataIssues, retained };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = resolve(process.argv[2] ?? join(fileURLToPath(import.meta.url), '..', '..', 'dist-public'));
  if (!existsSync(dir)) {
    console.error(`✗ No existe ${dir}. Compilar primero la edición pública o indicar la carpeta.`);
    process.exit(1);
  }
  const uiOnly = process.argv.includes('--solo-interfaz');
  const { forbidden, warnings, dataIssues, retained } = scanDir(dir);
  for (const w of warnings) console.log(`  aviso  ${w.file}: ${w.label} → ${w.match}`);
  for (const f of forbidden) console.error(`✗ ${f.file}: ${f.label} → «${f.match}»`);
  for (const f of retained) console.error(`✗ RETENIDO ${f.file}: ${f.label} → «${f.match}»`);
  const data = uiOnly ? [] : dataIssues;
  for (const f of data) console.error(`✗ dato ${f.file} ${f.path}: ${f.label} → «${f.match}»`);
  const total = forbidden.length + retained.length + data.length;
  if (total) {
    console.error(`✗ ${forbidden.length} texto(s) de interfaz, ${data.length} de datos y ${retained.length} de contenido retenido en el paquete público.`);
    process.exit(1);
  }
  console.log(`✓ Sin textos internos de revisión ni contenido retenido en ${dir} (${warnings.length} aviso(s) de marcadores técnicos${uiOnly ? '; datos no revisados (--solo-interfaz)' : ''}).`);
}
