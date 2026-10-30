/**
 * E19 · diferencias año a año entre la matriz de la tanda 1 (matriz-anual-tanda1.json) y la actual (matriz-anual.json).
 * Clasifica por año: nuevas, persistentes, transformadas (cambio de ubicación/estado/continuidad) y terminadas, para ciudades, sedes y formas
 * administrativas; y vacíos (años sin representación espacial) con su motivo. Escribe diff-matriz-tanda2.json y un resumen en consola.
 * Uso: node research/e19/evidencia/diff-matriz.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
const A = JSON.parse(readFileSync(resolve(HERE, 'matriz-anual-tanda1.json'), 'utf8'));
const B = JSON.parse(readFileSync(resolve(HERE, 'matriz-anual.json'), 'utf8'));
const llaves = (fila) => ({
  ciudades: new Map(fila.ciudades.map((c) => [`${c.asentamiento}@${c.ubicacion}`, `${c.estado}/${c.continuidad}`])),
  sedes: new Map(fila.sedes.map((s) => [`${s.entidad}@${s.sede}`, `${s.estado}${s.sedeEstado ? '/' + s.sedeEstado : ''}`])),
  formas: new Map((fila.administrativo.atribucion ?? []).map((x) => [x.entidad, `${x.grupo}/${x.uso}`])),
});
const comparar = (a, b) => {
  const out = { nuevas: [], terminadas: [], transformadas: [], persistentes: 0 };
  for (const [k, v] of b) if (!a.has(k)) out.nuevas.push(k); else if (a.get(k) !== v) out.transformadas.push(`${k}: ${a.get(k)} → ${v}`); else out.persistentes++;
  for (const k of a.keys()) if (!b.has(k)) out.terminadas.push(k);
  return out;
};
const anios = [];
const tot = { ciudades: { nuevas: 0, terminadas: 0, transformadas: 0 }, sedes: { nuevas: 0, terminadas: 0, transformadas: 0 }, formas: { nuevas: 0, terminadas: 0, transformadas: 0 }, aniosConCambios: 0, vaciosTanda1: 0, vaciosTanda2: 0 };
for (let i = 0; i < B.anios.length; i++) {
  const a = llaves(A.anios[i]), b = llaves(B.anios[i]);
  const d = { anio: B.anios[i].anio };
  let cambia = false;
  for (const k of ['ciudades', 'sedes', 'formas']) {
    const c = comparar(a[k], b[k]);
    if (c.nuevas.length || c.terminadas.length || c.transformadas.length) { d[k] = c; cambia = true; }
    tot[k].nuevas += c.nuevas.length; tot[k].terminadas += c.terminadas.length; tot[k].transformadas += c.transformadas.length;
  }
  const vacio = (f) => !f.ciudades.length && !f.sedes.length && !(f.administrativo.atribucion ?? []).length;
  if (vacio(A.anios[i])) tot.vaciosTanda1++;
  if (vacio(B.anios[i])) { tot.vaciosTanda2++; d.vacio = { motivos: Object.keys(B.anios[i].ausencias), sinUbicar: B.anios[i].sinUbicar }; cambia = true; }
  if (cambia) { tot.aniosConCambios++; anios.push(d); }
}
writeFileSync(resolve(HERE, 'diff-matriz-tanda2.json'), JSON.stringify({ desde: 'matriz-anual-tanda1.json', hasta: 'matriz-anual.json', totales: tot, anios }, null, 1) + '\n');
console.log(JSON.stringify(tot));
