#!/usr/bin/env node
/**
 * E13-T · prepara, SIN decidir nada, la presentación de los cuatro textos censales que cambiaron con E11-F.
 *   Texto anterior = el que guarda la evidencia histórica de E9-D (solo lectura).
 *   Texto nuevo    = el que hoy está en frontend/public/data/periods.json.
 * Escribe evidencia/textos-e11f-para-revision.json y evidencia/textos-revisados-e11f.PLANTILLA.json (decisión del autor vacía).
 * No toca E9-D, ni el generador de E10, ni content/aprobaciones.json. `--check` verifica que lo escrito sigue vigente.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashOf } from '../../frontend/scripts/lib/publication.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../..');
const IDS = ['corte-1869', 'corte-1895', 'corte-1960', 'corte-1970'];
const read = (rel) => JSON.parse(readFileSync(join(ROOT, rel), 'utf8'));
const own = read('research/e9-d/evidencia/textos-propios-examinados.json');
const periods = read('frontend/public/data/periods.json');

const sentences = (t) => t.split(/(?<=[.»)])\s+(?=[A-ZÁÉÍÓÚ«])/);
const rows = IDS.map((id) => {
  const h = own.find((x) => x.id === id);
  const cur = periods.find((x) => x.id === id);
  const nuevo = Object.fromEntries(Object.keys(h.camposTextuales).map((k) => [k, k.split('.').reduce((v, key) => v?.[key], cur)]));
  const viejo = h.camposTextuales;
  if (hashOf(viejo) !== h.sha256ObjetoTextual) throw new Error(`${id}: la evidencia E9-D no reproduce su propio hash`);
  const campos = Object.keys(viejo).filter((k) => viejo[k] !== nuevo[k]);
  const a = new Set(sentences(viejo.summary)), b = new Set(sentences(nuevo.summary));
  return {
    id, fichaE7P2B: h.fichaE7P2B, archivoPublicado: h.archivoPublicado, insumoEditable: h.insumoEditable,
    camposModificados: campos,
    textoAnterior: viejo, hashTextualAnterior: hashOf(viejo),
    textoNuevo: nuevo, hashTextualActual: hashOf(nuevo),
    oracionesRetiradas: sentences(viejo.summary).filter((s) => !b.has(s)),
    oracionesIncorporadas: sentences(nuevo.summary).filter((s) => !a.has(s)),
  };
});

const review = { generadoPor: 'research/e13/preparar-textos-e11f.mjs', nota: 'Presentación para revisión del autor. No es aprobación ni decisión de derechos; no sustituye el hash de component:censos.', textos: rows };
const plantilla = rows.map((r) => ({
  id: r.id, fichaE7P2B: r.fichaE7P2B, archivoPublicado: r.archivoPublicado, insumoEditable: r.insumoEditable,
  camposTextuales: r.textoNuevo, sha256ObjetoTextual: r.hashTextualActual,
  reemplazaA: { archivo: 'research/e9-d/evidencia/textos-propios-examinados.json', sha256ObjetoTextual: r.hashTextualAnterior },
  motivo: 'E11-F: Martín García corregida localmente; D.E.21 sin forma dibujada. Solo cambia `summary`.',
  decisionAutor: { persona: null, fecha: null, decision: null, texto: null, valoresAdmitidosDeDecision: ['acepto-nueva-version'] },
}));
const files = {
  'evidencia/textos-e11f-para-revision.json': JSON.stringify(review, null, 2) + '\n',
  'evidencia/textos-revisados-e11f.PLANTILLA.json': JSON.stringify(plantilla, null, 2) + '\n',
};

if (process.argv.includes('--check')) {
  for (const [rel, text] of Object.entries(files)) if (readFileSync(join(HERE, rel), 'utf8') !== text) throw new Error(`${rel} no coincide con los textos actuales: ejecutar sin --check y revisar`);
  console.log(`Vigente: ${rows.length} textos; ${rows.map((r) => `${r.id} ${r.hashTextualAnterior.slice(0, 8)}→${r.hashTextualActual.slice(0, 8)}`).join(', ')}`);
} else {
  mkdirSync(join(HERE, 'evidencia'), { recursive: true });
  for (const [rel, text] of Object.entries(files)) writeFileSync(join(HERE, rel), text);
  console.log(`Escritos ${Object.keys(files).length} archivos; ${rows.map((r) => `${r.id} ${r.hashTextualAnterior.slice(0, 8)}→${r.hashTextualActual.slice(0, 8)}`).join(', ')}`);
}
