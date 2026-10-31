/** Evidencia F6B reproducible: no genera datos históricos ni modifica aprobaciones. Ejecutar desde cualquier cwd con --check o sin argumentos. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { buildInventory, defaultPaths, evaluate, loadReview } from '../../../../frontend/scripts/lib/publication.mjs';
import { dependenciasTerritoriales } from '../../../../frontend/scripts/lib/publicationDependencies.mjs';
import { universoTerritorios, retencionesDeBytes } from '../../../../frontend/scripts/lib/estadosPublico.mjs';
const root = fileURLToPath(new URL('../../../../frontend/', import.meta.url));
const paths = defaultPaths(root), review = loadReview(paths.data), inv = buildInventory(review);
const comp = inv.byId.get('component:territorios-historicos');
const ledger = JSON.parse(readFileSync(paths.ledger, 'utf8')), evaluated = evaluate(inv, ledger);
const source = review.bytes.get('territorios/historicos.json'), raw = JSON.parse(source);
const deps = dependenciasTerritoriales(raw, review).registros;
const aprobable = (id) => inv.byId.has(id) && !inv.byId.get(id).denied;
const ret = retencionesDeBytes(review.sourceBytes?.get('estados/estados.json') ?? review.bytes.get('estados/estados.json'), review.sourceBytes?.get('estados/tiempos.json') ?? review.bytes.get('estados/tiempos.json'));
const legacy = structuredClone(raw); delete legacy.acontecimientosVisuales; delete legacy.expediciones;
const antes = universoTerritorios(legacy, ret, (d) => dependenciasTerritoriales(d, review), aprobable);
const fuera = new Map(comp.content.sinVersionAprobable.registros.map((r) => [r.registro, r.motivos]));
const registro = Object.entries(deps).map(([id, d]) => {
  const motivos = fuera.get(id) ?? [];
  const referencias = [...new Set([...d.todas, ...d.alguna, ...d.referencias])].sort().map((id) => {
    const u = inv.byId.get(id);
    return { id, sha256: u?.sha256 ?? null, existe: !!u, retenida: !!u?.denied, problemas: u?.problems ?? ['unidad ausente'], aprobada: evaluated.approved.has(id) };
  });
  return { id, estado: motivos.length ? 'excluido_hasta_integrar_procedencia_o_dependencias' : 'tecnicamente_preparado_pendiente_aprobacion', motivos, dependencias: { todas: d.todas, alguna: d.alguna, requiereAlguna: d.requiereAlguna, referencias: d.referencias }, unidades: referencias, derechosPendientesEnDependencias: referencias.filter((r) => r.problemas.some((p) => /licencia|derecho/i.test(p))).map((r) => r.id) };
});
const out = {
  version: 'E19-F6B', comando: 'node research/e19/evidencia/f6b/publicacion-inventario.mjs --check',
  fuente: { archivo: 'frontend/public/data/territorios/historicos.json', sha256: createHash('sha256').update(source).digest('hex') },
  unidades: inv.units.length, aprobacionesReales: ledger.aprobaciones.length, publicacionRealHabilitada: evaluated.ok,
  retenciones: inv.units.filter((u) => u.denied).map((u) => ({ id: u.id, sha256: u.sha256 })),
  componente: { id: comp.id, sha256: comp.sha256, problemas: comp.problems, alcances: comp.requiredScopes, reconocimientos: comp.acks },
  discrepanciaInformeF5: { informeAnterior: 49, arbolRecuperadoReproducido: antes.sinVersionAprobable.registros.length, desglose: antes.sinVersionAprobable.cantidades, nota: '55 registros con clave individual; la red omitida es derivada, no un registro editorial adicional. El 49 del informe describía un árbol anterior.' },
  proyeccionF6B: { camposSinProyeccion: comp.content.sinProyeccion, registrosExcluidos: fuera.size, omitidosPorLista: comp.content.sinVersionAprobable.cantidades, diferencia: 'Se declaran técnicamente acontecimientosVisuales y expediciones; sus 26 registros reales aún citan propuestas sin unidad editorial aprobable. No se sustituyen ni se autorizan sus procedencias.' },
  excluidosIntencionalmente: ['status', 'publicable', 'publicationApproved', 'generadoDe', 'principios', 'recursosExistentes', 'datos de registros con dependencias no aprobables o no aprobadas'],
  restriccionesHistoricas: ['No publicar la referencia de ciudad como campo de batalla.', 'Esquemas de expedición sin trayectorias, coordenadas ni rutas inventadas.', 'No truncar fines ni eliminar citas temporales para hacer un registro publicable.', 'Se preservan las seis retenciones.'],
  registros: registro,
};
const json = JSON.stringify(out, null, 2) + '\n';
const md = `# E19-F6B — Proyección pública territorial\n\nEsta evidencia se deriva del árbol actual. Reproducir: \`${out.comando}\`. No modifica datos históricos, derechos, retenciones ni aprobaciones.\n\n## Resultado\n\n- ${out.unidades} unidades, ${out.aprobacionesReales} aprobaciones reales; publicación real bloqueada legítimamente.\n- 55 exclusiones individuales recuperadas frente a 49 en el informe F5: 20 asentamientos, 24 organizaciones y 11 vínculos. Una red adicional se omite por no quedar sus vínculos; no es otra unidad editorial.\n- Infraestructura ahora preparada para metadatos visuales y expediciones. Las 21 representaciones visuales y 5 expediciones reales siguen excluidas por procedencias a propuestas no integradas en unidades aprobables. Son restricciones de integración documental/editorial, no fallos de filtrado.\n- Total actual: ${fuera.size} exclusiones individuales. No hay campos superiores nuevos sin proyección.\n- El componente cambia de hash porque su contenido aprobable describe estos filtros y exclusiones; no autoriza ningún registro automáticamente.\n\n## Preparación, derechos y límites\n\nLos registros técnicamente preparados requieren su aprobación de componente y todas las dependencias vigentes, ligadas a ID y SHA-256. Los que enlazan component:estados conservan además el bloqueo de derechos de ese componente. Los puntos Georef incrustados, fechas citadas a propuestas y orígenes sin acontecimiento aprobable requieren integración editorial de procedencia: este encargo no fabrica fuentes ni decide derechos. La existencia de una cita no sustituye aprobación. Los motivos y estados de cada dependencia constan en el JSON adjunto, incluidos problemas de licencias.\n\nLos campos de revisión y toda información retenida quedan excluidos intencionalmente. Una expedición requiere todos sus acontecimientos; una visualización requiere su acontecimiento, la cita y el ancla. Un registro incompleto se omite entero: nunca se recorta su fin ni se convierte una referencia urbana en campo de batalla. La comprobación independiente de fugas recalcula todas las dependencias sobre los bytes publicados.\n\n## Inventario individual\n\n| Registro | Estado | Motivos de exclusión |\n|---|---|---|\n${registro.map((r) => `| ${r.id} | ${r.estado} | ${r.motivos.join('; ').replaceAll('|', '\\|') || 'Solo puede viajar con las aprobaciones y derechos de sus dependencias.'} |`).join('\n')}\n\n## Pruebas\n\nPruebas reproducibles en frontend/tests/e19-f6b-publicacion.test.ts: publicación de documento solo visual, dependencias evento/ancla, múltiples acontecimientos obligatorios, prudencia de campo/ruta, procedencia desconocida, ausencia de respaldo, seis retenciones y reinserción maliciosa, rechazo de aprobación con hash viejo. Aprobaciones y adaptación de procedencia existen solo en memoria. Los ensayos anteriores e19-publico-territorios y e19-publico-visor se conservan. Los resultados ejecutados se incorporan al informe AGENTE-F6B; este inventario no se presenta como validación de navegador.\n`;
for (const [name, data] of [['publicacion-inventario.json', json], ['publicacion-inventario.md', md]]) {
  const path = fileURLToPath(new URL(name, import.meta.url));
  if (process.argv.includes('--check')) { if (readFileSync(path, 'utf8') !== data) throw new Error(`${name}: evidencia desactualizada`); }
  else writeFileSync(path, data);
}
console.log(JSON.stringify({ unidades: out.unidades, antes: out.discrepanciaInformeF5.arbolRecuperadoReproducido, excluidos: fuera.size, registros: registro.length, componenteSha256: comp.sha256, camposSinProyeccion: comp.content.sinProyeccion }));
