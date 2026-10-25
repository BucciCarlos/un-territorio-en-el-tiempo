import type { CensusUnitProperties } from '../domain/census';
export type CensusIndicator = 'division' | 'province' | 'marco' | 'flags';
export const CENSUS_INDICATORS: Record<CensusIndicator, string> = { division: 'Divisiones del corte', province: 'Provincia actual (referencia)', marco: 'Marco geográfico de la base', flags: 'Advertencias de la unidad' };
/** Azul acero claro, el mismo de los ríos del mapa base: las unidades censales se leen como una capa tenue sobre el territorio azul (no como otro mapa). */
export const CENSUS_BLUE = '#8fb8cf';
export function censusClass(p: CensusUnitProperties, indicator: CensusIndicator): { label: string; color: string } {
  if (indicator === 'province') return { label: p.prov_nombre_actual ?? `Código ${p.prov_cod} (convención de la fuente)`, color: `hsl(${(Number(p.prov_cod) * 137.508) % 360} 28% 67%)` };
  if (indicator === 'marco') return p.marco === 'insular_o_antartico' ? { label: 'Insular o antártico', color: '#8eafcb' } : { label: 'Continental o próximo', color: CENSUS_BLUE };
  if (indicator === 'flags') return p.flags.length ? { label: 'Con advertencias', color: '#d5a788' } : { label: 'Sin flags declarados', color: '#7fb4ad' };
  return { label: 'Unidad estadística reconstruida', color: CENSUS_BLUE };
}
