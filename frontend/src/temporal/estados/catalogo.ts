import { fechaCatACotas, ordinal, validarRango } from './dates';
import type { CatalogoIndexado, CambioCat, EstadoCat, EstadosDoc, GeometriaCat, Plano } from './types';

const CLAVE = Symbol('indices-estados-H0');
export const comparar = (a: string, b: string) => a < b ? -1 : a > b ? 1 : 0;
export const copiar = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;
function congelar(value: unknown): void {
  if (value && typeof value === 'object') {
    Object.values(value).forEach(congelar);
    Object.freeze(value);
  }
}
function exigir(ok: unknown, mensaje: string): asserts ok {
  if (!ok) throw new Error(mensaje);
}
const lista = (v: unknown): v is string[] => Array.isArray(v) && v.every(x => typeof x === 'string');
const certezas = ['alta', 'media', 'baja', 'sin_dato'];
const planos = ['jurisdiccion_nominal', 'nacional_sin_organizacion', 'reclamacion', 'organizacion_interna', 'sin_atribucion'];
const POR_DEFECTO: Record<string, Plano> = {
  provincia: 'jurisdiccion_nominal', territorio_nacional: 'jurisdiccion_nominal', capital_federal: 'jurisdiccion_nominal',
  ciudad_autonoma: 'jurisdiccion_nominal', zona_militar: 'jurisdiccion_nominal', espacio_atribuido_por_norma: 'jurisdiccion_nominal',
  gobernacion: 'jurisdiccion_nominal', virreinato: 'jurisdiccion_nominal', intendencia: 'jurisdiccion_nominal', provincia_autonoma: 'jurisdiccion_nominal',
  espacio_nacional_sin_organizar: 'nacional_sin_organizacion', espacio_reclamado: 'reclamacion',
  sin_atribucion: 'sin_atribucion', sin_organizacion_estatal: 'sin_atribucion', parte_de_otra_entidad: 'organizacion_interna',
};
export interface RangoEstado {
  ciertoDesde: number | null; ciertoHasta: number | null;
  posibleDesde: number; posibleHasta: number;
}
export interface Indices {
  cambios: ReadonlyMap<string, CambioCat>;
  estados: ReadonlyMap<string, EstadoCat>;
  rangos: ReadonlyMap<string, RangoEstado>;
  grupos: ReadonlyMap<string, Array<{ estado: EstadoCat; geometria: GeometriaCat }>>;
  referenciasRetenidas: ReadonlySet<string>;
  restricciones: string[];
}
type Indexado = CatalogoIndexado & { [CLAVE]: Indices };

export function planoDe(doc: EstadosDoc, condicion: string): Plano {
  const plano = doc.vocabulario.condiciones[condicion]?.plano ?? POR_DEFECTO[condicion];
  if (!plano || !planos.includes(plano)) throw new Error(`Condición sin plano H0: ${condicion}`);
  return plano;
}

/** Los abiertos se limitan al alcance INCLUSIVO; null documental nunca acredita certeza. */
function rango(s: EstadoCat, cambios: ReadonlyMap<string, CambioCat>, doc: EstadosDoc): RangoEstado {
  const a = s.vigencia.desde, b = s.vigencia.hasta;
  const inicio = 'cambio' in a ? fechaCatACotas(cambios.get(a.cambio)!.fecha) : { lo: doc.alcance.desde, hi: doc.alcance.desde };
  const fin = 'cambio' in b ? fechaCatACotas(cambios.get(b.cambio)!.fecha) : null;
  return {
    ciertoDesde: inicio.hi === null ? null : ordinal(inicio.hi),
    ciertoHasta: fin === null ? ordinal(doc.alcance.hasta) : fin.lo === null ? null : ordinal(fin.lo) - 1,
    posibleDesde: inicio.lo === null ? ordinal(doc.alcance.desde) : ordinal(inicio.lo),
    posibleHasta: fin?.hi == null ? ordinal(doc.alcance.hasta) : ordinal(fin.hi) - 1,
  };
}

/** Valida el subconjunto de E1 consumido por H0; no genera ni corrige investigación. */
export function indexarCatalogo(doc: EstadosDoc): CatalogoIndexado {
  try {
    exigir(doc?.schemaVersion === 1 && doc.role === 'historical_states_catalog', 'schemaVersion/role inesperados');
    exigir(typeof doc.warning === 'string' && doc.warning.length, 'falta warning');
    validarRango(doc.alcance.desde, doc.alcance.hasta);
    for (const k of ['estados', 'cambios', 'conflictos'] as const) exigir(Array.isArray(doc[k]), `falta lista ${k}`);
    for (const k of ['entidades', 'portadores', 'normas', 'limitaciones'] as const) exigir(doc[k] && typeof doc[k] === 'object' && !Array.isArray(doc[k]), `falta objeto ${k}`);
    exigir(doc.vocabulario?.condiciones, 'falta vocabulario de condiciones');
    const unique = (items: Array<{ id: string }>, label: string) => {
      const ids = items.map(x => x.id);
      exigir(ids.every(id => typeof id === 'string' && id.length) && new Set(ids).size === ids.length, `${label}: id ausente o duplicado`);
    };
    unique(doc.cambios, 'cambios'); unique(doc.estados, 'estados'); unique(doc.conflictos, 'conflictos');
    const cambios = new Map(doc.cambios.map(c => [c.id, c]));
    const estadoIds = new Set(doc.estados.map(s => s.id));
    const conflictoIds = new Set(doc.conflictos.map(c => c.id));
    const validarFuentes = (fuentes: Array<{ ref: string }>) => {
      exigir(Array.isArray(fuentes), 'faltan fuentes');
      for (const f of fuentes) exigir(Object.hasOwn(doc.normas, f.ref), `norma inexistente: ${f.ref}`);
    };
    const derechos = (d: { publicable: false; bloqueos: string[] }) => exigir(d?.publicable === false && lista(d.bloqueos), 'derechos incompatibles con H0 (se exige publicable:false)');
    for (const n of Object.values(doc.normas)) exigir(typeof n.titulo === 'string' && (n.url_oficial === null || typeof n.url_oficial === 'string') && typeof n.textoOficialLeido === 'boolean' && typeof n.fichaOficialLeida === 'boolean', 'norma sin metadatos oficiales');
    for (const e of Object.values(doc.entidades)) exigir(typeof e.tipo === 'string' && typeof e.nombre === 'string', 'entidad sin tipo/nombre');
    for (const c of doc.cambios) {
      fechaCatACotas(c.fecha); validarFuentes(c.fuentes);
      exigir(typeof c.titulo === 'string' && lista(c.afecta) && c.afecta.every(id => Object.hasOwn(doc.entidades, id)), `cambio ${c.id}: entidad desconocida`);
      exigir(!c.conflicto || conflictoIds.has(c.conflicto), `conflicto inexistente en ${c.id}`);
      exigir(c.restricciones === undefined || lista(c.restricciones), `restricciones inválidas en ${c.id}`);
    }
    for (const [id, p] of Object.entries(doc.portadores)) {
      exigir(p.tipo === 'atribucion_censal' && Number.isInteger(p.corte) && typeof p.archivo === 'string' && p.naturaleza === 'retrospectiva_censal' && p.fronterasHistoricasAcreditadas === false && p.controlEfectivo === false, `portador incompatible: ${id}`);
      validarRango(p.fechaCorte.desde, p.fechaCorte.hasta); derechos(p.derechos);
    }
    for (const s of doc.estados) {
      exigir(Object.hasOwn(doc.entidades, s.entidad) && Object.hasOwn(doc.vocabulario.condiciones, s.condicion), `estado ${s.id}: entidad/condición desconocida`);
      exigir(typeof s.nombre === 'string' && typeof s.etiquetaCondicion === 'string', `estado ${s.id}: faltan rótulos`);
      planoDe(doc, s.condicion); validarFuentes(s.fuentes); derechos(s.derechos);
      exigir(['existencia', 'condicion', 'limites'].every(k => certezas.includes(s.certeza[k as keyof EstadoCat['certeza']])), `certezas inválidas en ${s.id}`);
      exigir(lista(s.limitaciones) && s.limitaciones.every(id => typeof doc.limitaciones[id] === 'string'), `limitaciones inexistentes en ${s.id}`);
      exigir(!s.dentroDe || Object.hasOwn(doc.entidades, s.dentroDe), `contenedor inexistente en ${s.id}`);
      for (const side of ['desde', 'hasta'] as const) {
        const ref = s.vigencia[side];
        exigir(ref && ('cambio' in ref ? cambios.has(ref.cambio) : ref.abierto === (side === 'desde' ? 'anterior_al_alcance' : 'vigente_al_cierre_del_alcance')), `vigencia ${side} inválida en ${s.id}`);
      }
      exigir(Array.isArray(s.geometria) && s.geometriaDisponible === (s.geometria.length > 0), `geometría incoherente en ${s.id}`);
      for (const g of s.geometria) {
        exigir(Object.hasOwn(doc.portadores, g.portador) && typeof g.grupo === 'string' && typeof g.regla === 'string' && g.uso === 'observacion' && g.naturaleza === 'retrospectiva_censal' && g.fronteraAcreditada === false && g.usoComoReferencia?.condicionada === true, `geometría incompatible en ${s.id}`);
        validarRango(g.observadaEn.desde, g.observadaEn.hasta);
        const w = g.usoComoReferencia.ventana;
        if (w.desde !== null) ordinal(w.desde); if (w.hasta !== null) ordinal(w.hasta);
        exigir(certezas.includes(g.certezaLimites) && lista(g.limitaciones) && g.limitaciones.every(id => typeof doc.limitaciones[id] === 'string'), `limitaciones/certeza de geometría inválidas en ${s.id}`);
        if (g.aplicabilidad !== undefined) {
          const a = g.aplicabilidad;
          exigir(a && a.version === 1 && a.noAcredita === 'frontera_historica' && a.observacion, `aplicabilidad inválida en ${s.id}/${g.grupo}`);
          validarRango(a.observacion.desde, a.observacion.hasta);
          exigir(a.observacion.desde === g.observadaEn.desde && a.observacion.hasta === g.observadaEn.hasta, `aplicabilidad de ${g.grupo}: la observación no coincide con el operativo`);
          if (a.declarada) {
            exigir(Array.isArray(a.tramos), `aplicabilidad de ${g.grupo}: declarada sin tramos`);
            for (const t of a.tramos!) { validarRango(t.desde, t.hasta); exigir(['aplicable', 'aplicable_con_advertencia'].includes(t.modo) && certezas.includes(t.certezaEspacial) && !!t.fundamento?.propuesta, `aplicabilidad de ${g.grupo}: tramo declarado inválido`); }
          } else if (a.referencia !== null) {
            validarRango(a.referencia.desde, a.referencia.hasta);
            // La referencia contiene a la observación: nunca la reemplaza ni la desplaza.
            exigir(a.referencia.desde <= a.observacion.desde && a.observacion.hasta <= a.referencia.hasta, `aplicabilidad de ${g.grupo}: la referencia no contiene la observación`);
          } else exigir(!!a.motivoSinReferencia?.tipo, `aplicabilidad de ${g.grupo}: sin referencia y sin motivo`);
        }
      }
      exigir(Array.isArray(s.control) || s.control?.estado === 'no_evaluado', `control inválido en ${s.id}`);
      if (Array.isArray(s.control)) for (const c of s.control) {
        exigir(typeof c.agente === 'string' && typeof c.tipo === 'string' && typeof c.ambito === 'string' && certezas.includes(c.certeza) && Array.isArray(c.fuentes), `control incompleto en ${s.id}`);
        if (c.desde !== 'inicio_estado') fechaCatACotas(c.desde);
        if (c.hasta !== 'fin_estado') fechaCatACotas(c.hasta);
        for (const f of c.fuentes) exigir(typeof f.evento === 'string' || (typeof f.ref === 'string' && Object.hasOwn(doc.normas, f.ref)), `control sin referencia en ${s.id}`);
      }
    }
    for (const c of doc.conflictos) exigir(['abierta', 'adoptada_provisional', 'resuelta'].includes(c.resolucion) && lista(c.afecta?.cambios) && lista(c.afecta?.estados) && c.afecta.cambios.every(id => cambios.has(id)) && c.afecta.estados.every(id => estadoIds.has(id)), `conflicto inválido: ${c.id}`);

    const snapshot = copiar(doc);
    congelar(snapshot);
    const indices: Indices = {
      cambios: new Map(snapshot.cambios.map(c => [c.id, c])), estados: new Map(snapshot.estados.map(s => [s.id, s])),
      rangos: new Map(), grupos: new Map(), referenciasRetenidas: new Set(), restricciones: [],
    };
    const rangos = new Map<string, RangoEstado>();
    const grupos = new Map<string, Array<{ estado: EstadoCat; geometria: GeometriaCat }>>();
    for (const s of snapshot.estados) {
      rangos.set(s.id, rango(s, indices.cambios, snapshot));
      for (const g of s.geometria) { const owners = grupos.get(g.portador) ?? []; owners.push({ estado: s, geometria: g }); grupos.set(g.portador, owners); }
    }
    const retenidos = snapshot.cambios.filter(c => c.restricciones?.length);
    const result: Indexado = { doc: snapshot, [CLAVE]: {
      ...indices, rangos, grupos, referenciasRetenidas: new Set(retenidos.flatMap(c => c.fuentes.map(f => f.ref))),
      restricciones: [...new Set(retenidos.flatMap(c => c.restricciones ?? []))].sort(comparar),
    } };
    return Object.freeze(result);
  } catch (e) {
    throw new Error(`Catálogo de estados incompatible con H0: ${e instanceof Error ? e.message : String(e)}`);
  }
}

export function indicesDe(cat: CatalogoIndexado): Indices {
  const indices = (cat as Indexado)[CLAVE];
  if (!indices) throw new Error('Se requiere un catálogo creado por indexarCatalogo');
  return indices;
}
