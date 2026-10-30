// Las declaraciones de H0 viven intactas en types.ts; los valores se exportan desde su implementación.
export type * from './types';
export { ContratoParcialDesconocido, ProxyParcialNoHabilitado } from './types';
export { indexarCatalogo } from './catalogo';
export { fechaCatACotas, fechaEstadoAConsulta, temporalDateACotas, cotasATemporalDate } from './dates';
export { resolverEstado, consultaDeEntrada, CONDICIONES_PARCIAL_V1 } from './resolver';
