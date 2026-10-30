/**
 * E19 · apoyo de las pruebas `e19-historia-*`: resuelve una fecha con la MISMA consulta común del visor (capa administrativa con contrato
 * parcial-v1 + capa histórica) y la resume en conjuntos comparables. Las expectativas se escriben a partir de las propuestas H1–H6
 * (`research/e19/propuestas/*.json › expectativasPrueba`), no de esta salida.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { capasEnConsulta, type TerritoriosDoc } from '../src/domain/territorios';
import { consultaDirecta } from '../src/temporal/consulta';
import { consultarTemporal, prepararDocumentos } from '../src/temporal/estadoAtlas';

const ROOT = resolve(__dirname, '..');
const json = (p: string) => JSON.parse(readFileSync(resolve(ROOT, p), 'utf8'));
export const DOC = json('public/data/territorios/historicos.json') as TerritoriosDoc;
export const EST = json('public/data/estados/estados.json');
export const TIE = json('public/data/estados/tiempos.json');
const docs = prepararDocumentos(EST, TIE);
export const propuesta = (t: string) => JSON.parse(readFileSync(resolve(ROOT, `../research/e19/propuestas/${t}.json`), 'utf8'));

export interface Resumen {
  fecha: string;
  /** identidad urbana → rótulos de sus ubicaciones activas con su estado (vigente/transicion) */
  ciudades: Map<string, string[]>;
  ciudad: (id: string) => string[];
  sedes: Map<string, string[]>;         // entidad → estados de sede (documentada/posible/proyectada)
  sinUbicar: string[];
  atribucion: Set<string>;              // entidades con forma dibujada
  grupos: string[];                     // grupos dibujados
  motivo: (entidad: string) => string | undefined;
  estadoEntidad: (entidad: string) => 'cierta' | 'posible' | undefined;
  condicion: (entidad: string) => string[];
  portador: { corte: number; uso: string } | null;
  conexiones: string[];
}
export function en(fecha: string, sceneId: string | null = null): Resumen {
  const c = consultaDirecta(fecha, { sceneId });
  const v = consultarTemporal(c, null, docs, 'revision', 'parcial-v1');
  const p = v?.parcial ?? null;
  const rep = new Map((p?.entidades ?? []).map((e) => [e.entidad, e.representacion] as const));
  const capas = capasEnConsulta(DOC, { desde: c.fecha!.desde, hasta: c.fecha!.hasta }, { sceneId, eventos: new Set(), entidades: new Set(), lugaresEnEscena: new Set(), puntosDeAcontecimiento: new Set(), atribucion: false, representacion: rep });
  const ciudades = new Map<string, string[]>();
  for (const x of capas.ciudades) ciudades.set(x.identidad, [...(ciudades.get(x.identidad) ?? []), `${x.rotulo}:${x.estado}`]);
  const sedes = new Map<string, string[]>();
  for (const o of capas.organizaciones) sedes.set(o.entidad, [...(sedes.get(o.entidad) ?? []), o.sedeEstado + (o.estado === 'transicion' ? ':transicion' : '')]);
  const ent = new Map((v?.resultado.entidades ?? []).map((e) => [e.entidad, e] as const));
  return {
    fecha, ciudades, ciudad: (id) => ciudades.get(id) ?? [], sedes, sinUbicar: capas.sinUbicar.map((s) => s.nombre),
    atribucion: new Set(p?.entidades.filter((e) => e.representacion === 'atribucion').map((e) => e.entidad) ?? []), grupos: p?.grupos ?? [],
    motivo: (e) => p?.entidades.find((x) => x.entidad === e)?.motivo,
    estadoEntidad: (e) => ent.get(e)?.vigencia, condicion: (e) => ent.get(e)?.estados.map((s) => `${s.condicion}${s.vigencia === 'posible' ? '?' : ''}`) ?? [],
    portador: v?.portador ? { corte: v.portador.corte, uso: v.portador.uso } : null,
    conexiones: capas.conexiones.map((x) => x.id),
  };
}
/** Una expectativa de la propuesta se registra con su índice: o se verifica en el motor, o se declara qué parte no es verificable aquí y por qué. */
export type Cobertura = { i: number; verifica: () => void } | { i: number; noVerificable: string };
