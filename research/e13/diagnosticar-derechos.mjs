#!/usr/bin/env node
/**
 * E13-TC · diagnóstico individual de las incidencias de derechos/«pending» que bloquean los componentes de datos.
 * SOLO LEE: no cambia ningún estado de licencia ni de validación. Escribe evidencia/derechos-pendientes.json (`--check` verifica que sigue vigente).
 * Cada incidencia sale del validador real (`componentDependencies`); la clasificación es por regla explícita sobre el archivo y el registro.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildInventory, defaultPaths, loadReview, REVIEW_MARKERS } from '../../frontend/scripts/lib/publication.mjs';
import { componentDependencies } from '../../frontend/scripts/lib/publicationDependencies.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../..');
const paths = defaultPaths(join(ROOT, 'frontend'));
const review = loadReview(paths.data);
const inv = buildInventory(review);

const CAT = {
  texto_censal: 'Texto de síntesis elaborado para el proyecto (cortes censales)',
  texto_auxiliar: 'Texto elaborado para el proyecto (períodos auxiliares, sin geometría)',
  ranura: 'Ranura auxiliar sin geometría incorporada (texto de la ranura)',
  conicet: 'Cartografía CONICET (CC BY 2.5 AR) derivada por el atlas: campo de licencia aún «pending»',
  marcador: 'Marcador de revisión del validador (`"pending"`) sobre el archivo completo',
};
const FIX = {
  texto_censal: { origen: 'frontend/content/censos-resumenes.base.json (campo license de cada corte) → npm run sync / regeneración de periods.json', decision: 'Elegir modalidad de derechos de cada texto (o declarar excepciones) con persona y fecha — E10-D03; y revisar los cuatro textos de E11-F antes de fijar su hash.' },
  texto_auxiliar: { origen: 'frontend/content/periods.base.json (license de precolonial, colonizacion-temprana, virreinato, independencia, actualidad)', decision: 'Misma decisión de derechos de los textos del proyecto (E10-D03) y revisión del registro (E10-D04).' },
  ranura: { origen: 'frontend/content/layers.base.json (license de las cinco ranuras)', decision: 'Ratificar los derechos del texto de la ranura (E10-D03/D04). No hay cartografía de terceros por conseguir: lo dice la propia condición del registro.' },
  conicet: { origen: 'scripts/build-provincial-reference.mjs:78 (límites actuales), frontend/content/jurisdicciones.base.json (jurisdicciones; los portadores de estados copian esa licencia)', decision: 'Autorizar expresamente la actualización del campo tras aceptar el fundamento y la atribución de E10-D01 (el propio D01 lo exige como paso posterior). Reserva de terceros (INDEC/IGN/IPUMS) se conserva.' },
  marcador: { origen: 'se limpia solo cuando desaparece el último valor "pending" del archivo (licencias Y estados de validación)', decision: 'Ninguna propia: depende de las demás filas.' },
};

const records = (file) => { try { return review.json(file); } catch { return null; } };
const idOf = (file, where) => { const m = where.match(/^(layers|periods)\.json\[(\d+)\]/); return m ? records(`${m[1]}.json`)?.[Number(m[2])]?.id ?? null : null; };

const out = [];
for (const unit of inv.units.filter((u) => u.kind === 'component')) {
  const { problems } = componentDependencies(review, unit, inv.units, REVIEW_MARKERS);
  for (const p of problems) {
    const m = p.match(/^(.*?)(?:\[(\d+)\])?(\.[A-Za-z.\-0-9]+)?: (.*)$/);
    const file = p.split(/[:\[]/)[0].replace(/\.license$/, '');
    const isMarker = p.includes('marcador de contenido');
    const registro = isMarker ? null : idOf(file, p) ?? (p.match(/atribucion-\d+/)?.[0] ?? (file.startsWith('geo/jurisdicciones/') ? file.slice(-9, -5) : file.includes('limites') ? 'limites-provinciales-actuales' : null));
    let cat;
    if (isMarker) cat = 'marcador';
    else if (/^periods\.json/.test(p)) cat = String(registro).startsWith('corte-') ? 'texto_censal' : 'texto_auxiliar';
    else if (/^layers\.json/.test(p)) cat = 'ranura';
    else cat = 'conicet';
    out.push({ componente: unit.id, archivo: file, detalle: p, registro, categoria: cat, descripcionCategoria: CAT[cat], origenEditable: FIX[cat].origen, decisionHumanaFaltante: FIX[cat].decision });
  }
}

// Estados de validación «pending» que NO son licencias pero hacen saltar el mismo marcador (la clasificación anterior no los ve).
const validacion = [];
for (const f of ['layers.json', 'periods.json']) for (const r of records(f)) if (r.validation?.status === 'pending') validacion.push({ archivo: f, registro: r.id, licencia: r.license?.status ?? null });

const resumen = {};
for (const x of out) { resumen[x.componente] ??= {}; resumen[x.componente][x.categoria] = (resumen[x.componente][x.categoria] ?? 0) + 1; }
const doc = {
  generadoPor: 'research/e13/diagnosticar-derechos.mjs',
  nota: 'Diagnóstico de solo lectura. Ningún estado de licencia o validación fue modificado ni se declara «verified» por conveniencia.',
  totalIncidencias: out.length, resumen, incidencias: out,
  validacionPendienteQueMantieneElMarcador: validacion,
};
const text = JSON.stringify(doc, null, 2) + '\n';
const target = join(HERE, 'evidencia/derechos-pendientes.json');
if (process.argv.includes('--check')) {
  if (readFileSync(target, 'utf8') !== text) throw new Error('evidencia/derechos-pendientes.json no coincide con el estado actual: ejecutar sin --check y revisar');
  console.log(`Vigente: ${out.length} incidencias`, JSON.stringify(resumen));
} else {
  mkdirSync(join(HERE, 'evidencia'), { recursive: true });
  writeFileSync(target, text);
  console.log(`Escrito: ${out.length} incidencias`, JSON.stringify(resumen), '| validación pending:', validacion.length);
}
