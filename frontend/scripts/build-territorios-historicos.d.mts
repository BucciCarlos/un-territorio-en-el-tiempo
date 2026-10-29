export interface TerritoriosInputs { base: any; eventos: any; camara: any; catalogo: any; estados: any }
export function build(inputs: TerritoriosInputs): { doc: any; errors: string[] };
export function readInputs(): TerritoriosInputs;
