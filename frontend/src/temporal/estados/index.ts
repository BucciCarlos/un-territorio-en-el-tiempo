// Las declaraciones de H0 viven intactas en types.ts; los valores se exportan desde su implementación.
export type * from './types';
export { ProxyParcialNoHabilitado } from './types';
export { indexarCatalogo } from './catalogo';
export { fechaCatACotas, fechaEstadoAConsulta, temporalDateACotas, cotasATemporalDate } from './dates';
export { resolverEstado, consultaDeEntrada } from './resolver';
