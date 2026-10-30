/**
 * E19 · tanda 2 · Traduce las aplicabilidades por grupo de H5 (1862-1913.json › aplicabilidadEspacial) y H6 (1914-2026.json ›
 * aplicabilidadPortadores) a `frontend/content/jurisdicciones.base.json › aplicabilidadEspacial.declaradas` y `.reutilizaciones`.
 * No edita las propuestas. Determinista e idempotente: reemplaza solo esas dos claves. Decisiones: research/e19/DECISIONES-INTEGRACION.md §3.
 *
 * Reglas de traducción (no se infiere nada que la propuesta no diga):
 *  - Solo tramos con modo `aplicable` o `aplicable_con_advertencia` (H5) o uso `referencia_condicionada` (H6). `no_aplicable`, `indeterminado`,
 *    `sustituido`, `referencia_con_respaldo_secundario` y los grupos derivados (`derivado_sin_geometria_nueva`) NO se adoptan (quedan como exclusiones).
 *  - El tramo se asigna al grupo que nombra su `forma` (H5): «1869-x» al grupo de 1869; «1895-x» al de 1895; «a + b» a ambos.
 *  - Un `hasta` 1913-12-31 de H5 es el fin de SU tramo de trabajo, no del uso: se marca `hastaFinDeTramo` (el generador lo continúa solo hasta la cota
 *    calculada por cambios documentados).
 *  - Chaco 1872-10-19…1884-10-15 «forma 1895-chaco (sustituye a 1869-chaco)»: H5 mide el MISMO contorno en ambos cortes (123.559 km², 95,6 % de
 *    vértices). Para no mezclar portadores se adopta como REUTILIZACIÓN del grupo homólogo 1869-chaco por el estado E-chaco-2 (certeza baja).
 * Uso: node research/e19/evidencia/integrar-aplicabilidad.mjs [--check]
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '../../..');
const BASE = resolve(ROOT, 'frontend/content/jurisdicciones.base.json');
const H5 = JSON.parse(readFileSync(resolve(ROOT, 'research/e19/propuestas/1862-1913.json'), 'utf8'));
const H6 = JSON.parse(readFileSync(resolve(ROOT, 'research/e19/propuestas/1914-2026.json'), 'utf8'));
const raw = readFileSync(BASE, 'utf8');
const jur = JSON.parse(raw);

/* grupo ↔ regla por corte (el grupo es `${corte}-${fila}`) */
const grupoDe = new Map();
for (const [corte, spec] of Object.entries(jur.cortes)) for (const r of spec.reglas) { grupoDe.set(r.id, `${corte}-${r.fila}`); grupoDe.set(`${corte}-${r.fila}`, `${corte}-${r.fila}`); }
const habilitado = (g) => !!jur.cortes[g.slice(0, 4)]?.habilitado;

const declaradas = new Map(); // grupo → tramos[]
const exclusiones = [];
const add = (grupo, t) => {
  if (!declaradas.has(grupo)) declaradas.set(grupo, []);
  const l = declaradas.get(grupo);
  if (!l.some((x) => x.desde === t.desde && x.hasta === t.hasta)) l.push(t); // un mismo tramo citado dos veces (p. ej. Capital 1895) se registra una vez
};
/* Un grupo que la propuesta trata y deja sin ningún tramo aceptado queda DECLARADO con lista vacía (solo su observación), nunca vuelve a la regla calculada. */
const mencionar = (grupo) => { if (grupo && !declaradas.has(grupo)) declaradas.set(grupo, []); };
const ACEPTA_H5 = new Set(['aplicable', 'aplicable_con_advertencia']);

for (const k of ['portador1869', 'portador1895']) {
  for (const g of H5.aplicabilidadEspacial[k]) {
    mencionar(grupoDe.get(g.grupo));
    g.tramos.forEach((t, i) => {
      const fundamento = { propuesta: '1862-1913', agente: 'H5', grupo: g.grupo, tramo: i, texto: String(t.fundamento ?? '').slice(0, 400) };
      if (!ACEPTA_H5.has(t.modo)) { exclusiones.push({ grupo: g.grupo, desde: t.desde, hasta: t.hasta, modo: t.modo, propuesta: '1862-1913' }); return; }
      const formas = String(t.forma ?? g.grupo).split('+').map((x) => x.trim().split(/[\s;(]/)[0]).filter(Boolean);
      for (const f of formas) {
        const destino = grupoDe.get(f);
        if (!destino || !habilitado(destino)) { exclusiones.push({ grupo: f, desde: t.desde, hasta: t.hasta, modo: 'forma_sin_grupo_habilitado', propuesta: '1862-1913' }); continue; }
        // Chaco 1872-10-19…1884-10-15: se registra para 1895-chaco (literal de H5) y además como reutilización homóloga (abajo).
        add(destino, { desde: t.desde, hasta: t.hasta, modo: t.modo, certezaEspacial: t.certezaEspacial, ...(t.hasta === '1913-12-31' ? { hastaFinDeTramo: true } : {}), fundamento });
      }
    });
  }
}
for (const p of H6.aplicabilidadPortadores) {
  if (p.portador === 'atribucion-1914') continue; // portador deshabilitado por decisión del autor (invariante cortes_habilitados): ver DECISIONES §3.4
  for (const g of p.grupos ?? []) {
    mencionar(grupoDe.get(g.grupo));
    (g.ventanas ?? []).forEach((v, i) => {
      if (v.uso !== 'referencia_condicionada' || v.tipo === 'derivado_sin_geometria_nueva') { exclusiones.push({ grupo: g.grupo, desde: v.desde, hasta: v.hasta, modo: v.tipo ?? v.uso, propuesta: '1914-2026' }); return; }
      const destino = grupoDe.get(g.grupo);
      if (!destino) { exclusiones.push({ grupo: g.grupo, desde: v.desde, hasta: v.hasta, modo: 'grupo_inexistente', propuesta: '1914-2026' }); return; }
      add(destino, { desde: v.desde, hasta: v.hasta, modo: 'aplicable_con_advertencia', certezaEspacial: v.certeza ?? 'media',
        fundamento: { propuesta: '1914-2026', agente: 'H6', grupo: g.grupo, tramo: i, texto: String(v.fundamento ?? '').slice(0, 400) } });
    });
  }
}
const ordenar = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const out = [...declaradas].sort(([a], [b]) => ordenar(a, b)).map(([grupo, tramos]) => ({ grupo, tramos: tramos.sort((a, b) => ordenar(a.desde, b.desde)) }));
const reutilizaciones = [{
  grupo: '1869-chaco', estado: 'E-chaco-2', homologo: '1895-chaco', desde: '1872-10-19', hasta: '1884-10-15', modo: 'aplicable_con_advertencia', certezaEspacial: 'baja',
  fundamento: { propuesta: '1862-1913', agente: 'H5', texto: 'H5 aplicabilidadEspacial › 1869-chaco tramo 1872-10-19…1884-10-15: «forma 1895-chaco (sustituye a 1869-chaco)»; mismo contorno en ambos cortes (123.559 km², 95,6 % de vértices). La Ley 576 no fija límites ni capital: certeza baja. Se reutiliza el homólogo de 1869 para no mezclar portadores.' },
}];
jur.aplicabilidadEspacial.declaradas = out;
jur.aplicabilidadEspacial.reutilizaciones = reutilizaciones;
jur.aplicabilidadEspacial.exclusionesDocumentadas = exclusiones.length;
// Las restricciones de la tanda 1 que H5 sustituye con tramos declarados (Chaco/Santiago 1869, Puna 1895) se retiran; la de la Capital 1895 se conserva.
jur.aplicabilidadEspacial.restricciones = jur.aplicabilidadEspacial.restricciones.filter((r) => r.limitacion === 'limites-capital');
const text = JSON.stringify(jur, null, 1); // misma convención que la base (sin salto final)
if (process.argv.includes('--check')) {
  if (text !== raw) { console.error('✗ jurisdicciones.base.json no coincide con la traducción de H5/H6'); process.exit(1); }
  console.log('✓ aplicabilidad declarada coincide');
} else {
  writeFileSync(BASE, text);
  console.log(`✓ ${out.length} grupos con tramos declarados, ${reutilizaciones.length} reutilización, ${exclusiones.length} tramos no adoptados`);
}
writeFileSync(resolve(HERE, 'aplicabilidad-exclusiones.json'), JSON.stringify(exclusiones, null, 1) + '\n');
