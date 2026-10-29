/**
 * E17 — Derechos autorizados por el autor (decisiones E16-C transmitidas en el encargo E17):
 *   · Textos propios del proyecto: CC BY 4.0 «en la medida en que el proyecto pueda conceder esos derechos», responsable editorial
 *     Carlos Matías Bucci, con declaración de asistencia de herramientas de IA y exclusión expresa de materiales de terceros.
 *   · La cartografía CONICET (clase D) queda bloqueada: falta la fecha documentada de la decisión del autor.
 * NO toca `validation.status` (11 revisiones pendientes: requieren aceptación individual del autor), ni licencias de terceros, ni
 * `aprobaciones.json`. Solo cambia licencias cuyo nombre declara que son textos del proyecto o la licencia CONICET pendiente.
 * Idempotente. `--check` no escribe y falla si queda algo por aplicar.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
const FE = join(ROOT, 'frontend');
const CHECK = process.argv.includes('--check');
const RESPONSABLE = 'Carlos Matías Bucci';
const OBRA = '«Un territorio en el tiempo: cómo se formó la Argentina»';
const propio = (extra = []) => ({
  name: 'CC BY 4.0 — texto propio del proyecto',
  status: 'verified',
  url: 'https://creativecommons.org/licenses/by/4.0/',
  attribution: `${RESPONSABLE} (responsable editorial), ${OBRA}`,
  conditions: [
    'Se concede en la medida en que el proyecto puede conceder esos derechos sobre sus textos propios.',
    `Texto elaborado con asistencia de herramientas de inteligencia artificial, bajo revisión y responsabilidad editorial de ${RESPONSABLE}.`,
    'La licencia no se extiende a la cartografía, los datos, las fotografías ni los documentos de terceros, que conservan sus propias licencias.',
    ...extra,
  ],
});
const CONICET = {
  name: 'CC BY 2.5 Argentina (Gonzalo Martín Rodríguez, CEUR-CONICET)',
  status: 'verified',
  url: 'https://creativecommons.org/licenses/by/2.5/ar/',
};
const PROPIO_RE = /^(Texto del proyecto|Textos de la ranura del proyecto|Texto de síntesis del proyecto)/;
const CONICET_RE = /^CC BY 2\.5 AR declarada en el registro/;
const pendientes = [];
const cambios = [];

function file(rel, mutate, { indent = 2 } = {}) {
  const p = join(FE, rel);
  const raw = readFileSync(p, 'utf8');
  const j = JSON.parse(raw);
  const rt = JSON.stringify(j, null, indent) + (raw.endsWith('\n') ? '\n' : '');
  if (rt !== raw) throw Error(`${rel}: formato no reproducible; no se reescribe`);
  mutate(j);
  const out = JSON.stringify(j, null, indent) + (raw.endsWith('\n') ? '\n' : '');
  if (out !== raw) { if (CHECK) pendientes.push(rel); else { writeFileSync(p, out); cambios.push(rel); } }
}
const keepConditions = (lic, re) => (lic.conditions ?? []).filter((c) => re.test(c));

file('content/periods.base.json', (a) => { for (const x of a) if (x.license?.status === 'pending' && PROPIO_RE.test(x.license.name)) x.license = propio(); });
file('content/layers.base.json', (a) => { for (const x of a) if (x.license?.status === 'pending' && PROPIO_RE.test(x.license.name)) x.license = propio(keepConditions(x.license, /^No hay geometría incorporada/)); });
file('content/censos-resumenes.base.json', (c) => { for (const x of c.cortes) if (x.license?.status === 'pending' && PROPIO_RE.test(x.license.name)) x.license = propio(keepConditions(x.license, /^La licencia declarada de la cartografía/)); });
// Clase D (cartografía CONICET: jurisdicciones, límite provincial de referencia y portadores de estados): BLOQUEADA.
// El contrato de jurisdicciones exige `decision {por, fecha}` del autor para una licencia «verified»; la fecha de la decisión E16-C no consta
// en ningún documento disponible y no se inventa. Se conserva `pending` (ver INFORME-E17).
if (CHECK) { if (pendientes.length) { console.error('✗ falta aplicar: ' + pendientes.join(', ')); process.exit(1); } console.log('✓ derechos E17 aplicados'); }
else console.log(cambios.length ? '✓ actualizados: ' + cambios.join(', ') : '✓ nada que cambiar');
