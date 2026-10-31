/** V3B: ejecución de la matriz F6 con salida aislada. El algoritmo de consultas se reutiliza sin cambios. */
/**
 * E19 · Matriz anual 1516–2026 (base de F6). Ejecuta la MISMA consulta temporal común del visor para cada año (período 1-I…31-XII) y escribe
 * `research/e19/evidencia/matriz-anual.json`: entidades/fases aplicables, ubicaciones, representaciones, transiciones internas del año y motivos de
 * ausencia. Sin énfasis de escena (consulta directa pura). Determinista.
 *
 * Uso (desde frontend/):  npx vite-node ../research/e19/evidencia/matriz-anual.ts            → escribe
 *                         npx vite-node ../research/e19/evidencia/matriz-anual.ts -- --check → compara sin escribir
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {continuityReferences} from '../../../../frontend/src/temporal/continuityReferences';
import { consultaPorAnio, RECORRIDO, CONSULTA_VERSION } from '../../../../frontend/src/temporal/consulta';
import { consultarTemporal, prepararDocumentos } from '../../../../frontend/src/temporal/estadoAtlas';
import { capasEnConsulta, type TerritoriosDoc } from '../../../../frontend/src/domain/territorios';
import { fechaCatACotas } from '../../../../frontend/src/temporal/estados/dates';

const HERE = dirname(fileURLToPath(import.meta.url));
const FRONT = resolve(HERE, '../../../../frontend');
const OUT = resolve(HERE, 'matriz-anual.json');
const json = (p: string) => JSON.parse(readFileSync(resolve(FRONT, p), 'utf8'));
const EST = json('public/data/estados/estados.json');
const TIE = json('public/data/estados/tiempos.json');
const TER = json('public/data/territorios/historicos.json') as TerritoriosDoc;
const docs = prepararDocumentos(EST, TIE);

const anios: unknown[] = [];
const resumen = { conAtribucion: 0, sinAtribucionDentroDelCatalogo: 0, fueraDelCatalogo: 0, conTransicionesInternas: 0, conCiudades: 0, sinNingunaRepresentacionEspacial: 0 };
for (let y = RECORRIDO.desde; y <= RECORRIDO.hasta; y++) {
  const c = consultaPorAnio(y);
  const f = { desde: c.fecha!.desde, hasta: c.fecha!.hasta };
  const v = consultarTemporal(c, null, docs, 'revision', 'parcial-v1');
  const p = v?.parcial ?? null;
  const rep = new Map((p?.entidades ?? []).map((e) => [e.entidad, e.representacion] as const));
  const capas = capasEnConsulta(TER, f, { sceneId: null, eventos: new Set(), entidades: new Set(), lugaresEnEscena: new Set(), puntosDeAcontecimiento: new Set(), atribucion: false, representacion: rep });
  // Transiciones documentadas del catálogo que tocan el año (con sus cotas tal como constan; nunca un día elegido).
  const cambios = EST.cambios.filter((x: any) => { const k = fechaCatACotas(x.fecha); return (k.lo ?? '0000') <= f.hasta && (k.hi ?? '9999') >= f.desde; })
    .map((x: any) => { const k = fechaCatACotas(x.fecha); return { cambio: x.id, desde: k.lo, hasta: k.hi, afecta: x.afecta }; });
  const ciudadesTrans = capas.ciudades.filter((x) => x.vigencia.estado === 'posible' && x.vigencia.motivo !== 'fin_desconocido').map((x) => ({ asentamiento: x.asentamiento, ubicacion: x.rotulo, fase: x.vigencia.fase, motivo: x.vigencia.motivo }));
  const sedesTrans = capas.organizaciones.filter((o) => o.estado === 'transicion').map((o) => ({ entidad: o.entidad, sede: o.sede, sedeEstado: o.sedeEstado }));
  // Extremos documentados del control: no se confunden con cambios de condición nominal ni se convierten en polígonos.
  const controlesTrans = (v?.control ?? []).flatMap(({ entidad, control }) =>
    ([['desde', control.desde], ['hasta', control.hasta]] as const).flatMap(([extremo, fecha]) => {
      if (typeof fecha === 'string') return [];
      const cotas = fechaCatACotas(fecha);
      if ((!cotas.lo && !cotas.hi) || (cotas.lo ?? '0000') > f.hasta || (cotas.hi ?? '9999') < f.desde) return [];
      return [{ entidad, agente: control.agente, tipo: control.tipo, ambito: control.ambito, extremo, fecha, cotas }];
    }));
  const fila = {
    anio: y,
    consulta: { desde: f.desde, hasta: f.hasta, semantica: c.fecha!.semantica },
    administrativo: v ? {
      catalogo: v.resultado.catalogo, geometria: v.resultado.consulta.geometria, portador: v.portador ? { corte: v.portador.corte, uso: v.portador.uso } : null,
      atribucion: p?.entidades.filter((e) => e.representacion === 'atribucion').map((e) => ({ entidad: e.entidad, grupo: e.grupo, uso: e.uso })) ?? [],
      sinAtribucion: p?.entidades.filter((e) => e.representacion !== 'atribucion').map((e) => ({ entidad: e.entidad, motivo: e.motivo, ...(e.tramos.length ? { tramos: e.tramos.map((t) => ({ desde: t.desde, hasta: t.hasta, corte: Number(t.portador.slice(-4)), uso: t.uso })) } : {}) })) ?? [],
      referenciasComplementarias: continuityReferences(v),
      entidades: v.entidades.map((e) => ({ entidad: e.entidad, vigencia: e.vigencia, estados: e.estados.map((s) => `${s.condicion}${s.vigencia === 'posible' ? '?' : ''}`) })),
      motivoSinDibujo: p?.motivoSinDibujo ?? null,
    } : { catalogo: 'sin_resultado' },
    transiciones: { cambiosDelCatalogo: cambios, ubicaciones: ciudadesTrans, sedes: sedesTrans, controles: controlesTrans },
    ciudades: capas.ciudades.map((x) => ({ asentamiento: x.asentamiento, identidad: x.identidad, ubicacion: x.rotulo, estado: x.estado, vigencia: x.vigencia.estado, continuidad: x.continuidad, clase: x.clase })),
    sedes: capas.organizaciones.map((o) => ({ entidad: o.entidad, sede: o.sede, estado: o.estado, sedeEstado: o.sedeEstado, ...(o.sedeEnTransicion ? { sedeEnTransicion: o.sedeEnTransicion } : {}) })),
    conexiones: capas.conexiones.map((x) => ({ id: x.id, tipo: x.tipo })),
    sinUbicar: capas.sinUbicar.map((x) => x.nombre),
    ausencias: Object.fromEntries([...capas.ausencias.reduce((m, a) => m.set(a.motivo, [...(m.get(a.motivo) ?? []), a.id]), new Map<string, string[]>())].sort()),
  };
  if (fila.administrativo && 'portador' in fila.administrativo && fila.administrativo.portador) resumen.conAtribucion++;
  else if (v?.resultado.catalogo === 'dentro_del_alcance') resumen.sinAtribucionDentroDelCatalogo++;
  else resumen.fueraDelCatalogo++;
  if (cambios.length || ciudadesTrans.length || sedesTrans.length || controlesTrans.length) resumen.conTransicionesInternas++;
  if (capas.ciudades.length) resumen.conCiudades++;
  if (!capas.ciudades.length && !capas.organizaciones.length && !(fila.administrativo as { portador?: unknown }).portador) resumen.sinNingunaRepresentacionEspacial++;
  anios.push(fila);
}
const out = JSON.stringify({
  schemaVersion: 1, role: 'e19_matriz_anual', consulta: CONSULTA_VERSION, contrato: 'parcial-v1',
  nota: 'Consulta directa por año (período 1-I…31-XII), sin énfasis de escena. «vigencia: posible» con continuidad «sin_clasificar» = fin no registrado (no «hasta hoy»). Las atribuciones son reconstrucciones censales retrospectivas por grupo, no fronteras. Fuera de 1862–1994 el catálogo administrativo no afirma nada.',
  insumos: ['frontend/public/data/estados/estados.json', 'frontend/public/data/estados/tiempos.json', 'frontend/public/data/territorios/historicos.json'],
  total: anios.length, resumen, anios,
}, null, 1) + '\n';
if (process.argv.includes('--check')) {
  if (!existsSync(OUT) || readFileSync(OUT, 'utf8') !== out) { console.error('✗ matriz-anual.json no coincide con lo que se generaría'); process.exit(1); }
  console.log(`✓ matriz anual coincide (${anios.length} años)`);
} else {
  writeFileSync(OUT, out);
  console.log(`✓ ${OUT} (${anios.length} años)`, JSON.stringify(resumen));
}
