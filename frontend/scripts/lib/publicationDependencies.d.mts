import type { Review, Unit } from './publication.mjs';

export function componentDependencies(
  review: Pick<Review, 'bytes' | 'json'>,
  unit: { id: string; componentFiles: string[] },
  units: Unit[],
  markers: RegExp[],
): { problems: string[]; deps: string[] };

export function dependenciasTerritoriales(doc: any, review?: Review): {
  registros: Record<string, { todas: string[]; alguna: string[]; requiereAlguna: boolean; referencias: string[]; noAprobable: string[] }>;
  problems: string[];
};
