#!/usr/bin/env node
/**
 * Verifica la base geográfica física (Fase 7A) SIN red ni Python: que public/data/geo/base/base-fisica-sudamerica.json cumpla su contrato
 * (src/domain/geoBase.ts), que su procedencia coincida con el registro content/base-geografica.fuentes.json (fuente, URL, versión, SHA-256 del
 * recurso original, licencia, proceso) y que no traiga fronteras, embalses ni territorios en disputa nombrados.
 * La regeneración completa desde Natural Earth (descarga + verificación de hashes) es:
 *   python scripts/geo-base/build_base_fisica.py --download <carpeta_vacía> [--check]
 */
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSync } from 'esbuild';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const FILE = join(ROOT, 'public/data/geo/base/base-fisica-sudamerica.json');
const REG = join(ROOT, 'content/base-geografica.fuentes.json');
const problems = [];
const bad = (m) => problems.push(m);

const bundle = buildSync({ stdin: { contents: "export * from './src/domain/geoBase.ts';", resolveDir: ROOT, loader: 'ts' }, bundle: true, write: false, format: 'esm', platform: 'node' }).outputFiles[0].text;
const { validateGeoBase } = await import('data:text/javascript;base64,' + Buffer.from(bundle).toString('base64'));

const raw = readFileSync(FILE, 'utf8');
const base = JSON.parse(raw);
const reg = JSON.parse(readFileSync(REG, 'utf8'));
for (const m of validateGeoBase(base)) bad(`contrato: ${m}`);

if (reg.estadoEditorial !== 'en_revision_local') bad('registro: el estado editorial debe ser «en_revision_local» mientras el autor no apruebe el componente');
if (base.fuentes.length !== reg.recursos.length) bad(`procedencia: ${base.fuentes.length} fuentes en el archivo y ${reg.recursos.length} en el registro`);
for (const r of reg.recursos) {
  const f = base.fuentes.find((x) => x.id === r.id);
  if (!f) { bad(`procedencia: falta ${r.id} en el archivo`); continue; }
  for (const k of ['capa', 'urlDescarga', 'urlFicha', 'versionNaturalEarth', 'sha256Zip', 'sha256Shp', 'uso', 'cautela']) if (f[k] !== r[k]) bad(`procedencia: ${r.id}.${k} difiere entre el archivo y el registro`);
  if (!r.descargadoEl) bad(`registro: ${r.id} sin fecha de descarga`);
}
for (const k of ['licencia', 'proceso']) if (JSON.stringify(base[k]) !== JSON.stringify(reg[k])) bad(`procedencia: «${k}» difiere entre el archivo y el registro`);
if (base.atribucion !== reg.atribucion || base.warning !== reg.advertencia || base.label !== reg.etiqueta) bad('procedencia: etiqueta, advertencia o atribución difieren del registro');
if (!/dominio público/i.test(base.licencia.nombre) || base.licencia.url !== 'https://www.naturalearthdata.com/about/terms-of-use/') bad('licencia: debe ser la declaración de dominio público de Natural Earth con su URL de términos');
const c = base.conteos;
const vt = base.tierra.reduce((n, r) => n + r.length, 0);
const vr = base.rios.reduce((n, r) => n + r.linea.length, 0);
if (c.anillosTierra !== base.tierra.length || c.lagos !== base.lagos.length || c.rios !== base.rios.length || c.verticesTierra !== vt || c.verticesRios !== vr || c.referencias !== base.referencias.length) bad('conteos: no coinciden con el contenido');
const data = JSON.stringify({ tierra: base.tierra, lagos: base.lagos, rios: base.rios, referencias: base.referencias });
if (/reservoir|embalse|falkland|malvinas|georgia|sandwich|admin_[01]|"iso_a|"sovereignt/i.test(data)) bad('datos: aparecen embalses, territorios en disputa nombrados o campos administrativos');
if (raw.length > 450 * 1024) bad(`tamaño: ${(raw.length / 1024).toFixed(0)} KiB supera el presupuesto de 450 KiB`);

if (problems.length) {
  console.error('✗ La base geográfica física NO pasa la verificación:\n' + problems.map((p) => '  - ' + p).join('\n'));
  process.exit(1);
}
console.log(`✓ base geográfica física coherente: ${(raw.length / 1024).toFixed(0)} KiB · ${c.anillosTierra} anillos de tierra (${c.verticesTierra} vértices) · ${c.lagos} lagos · ${c.rios} ríos (${c.verticesRios} vértices) · ${c.referencias} rótulos · ${base.fuentes.length} recursos de Natural Earth con SHA-256 y versión`);
