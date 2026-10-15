import type { NarrativePackage } from './narrative';
import type { ResourcesPackage } from './resources';
import type { IntegrityIssue } from './validate';

/**
 * Verificación de los recursos de 6O en la vista local de revisión. Impide: declararlos publicables o aprobados, incorporar recursos de
 * clase C o D, traer coordenadas o geometrías (un facsímil no se convierte en frontera ni una ficha arqueológica en región), ubicar una
 * evidencia sin coordenadas respaldadas, o aprobar una revisión sin registro humano.
 */
export function validateResources(r: ResourcesPackage, n?: NarrativePackage): IntegrityIssue[] {
  const issues: IntegrityIssue[] = [];
  const err = (code: string, where: string, message: string) => issues.push({ severity: 'error', code, where, message });
  if (r.publicable !== false || r.publicationApproved !== false) err('res-published', 'recursos', 'Los recursos no pueden declararse publicables ni aprobados.');
  if (/"(coordinates|polygons?|geometry|geometries|LineString|Polygon|lat|lon|latitude|longitude)"/i.test(JSON.stringify(r))) err('res-geometry', 'recursos', 'Los recursos no admiten coordenadas ni geometrías.');
  const ids = new Set<string>();
  for (const x of r.recursos) {
    const w = `resource:${x.id}`;
    if (ids.has(x.id)) err('res-id', w, 'Id repetido.');
    ids.add(x.id);
    if (!['A', 'B'].includes(x.clase6O ?? '')) err('res-class', w, 'Solo se incorporan recursos de clase A o B de 6O; nunca C ni D.');
    if (x.review.publication !== 'not_approved' || Object.entries(x.review).some(([k, v]) => k !== 'publication' && v === 'approved')) err('res-approved', w, 'Un recurso no puede figurar aprobado sin registro humano.');
    if (!x.derechos?.estado?.trim() || !x.derechos?.alcance?.trim() || !x.fuente?.url) err('res-rights', w, 'Todo recurso declara sus derechos, su alcance y su fuente.');
    if (x.limites.length === 0 || !x.explicacion.trim()) err('res-explain', w, 'Todo recurso explica qué es y qué no es.');
    if (x.tipo === 'facsimil' && (!x.archivo || !/^[0-9a-f]{64}$/.test(x.archivo.sha256))) err('res-file', w, 'Un facsímil necesita su archivo original con su SHA-256.');
    if (x.tipo === 'ficha_evidencia' && (x.archivo || x.ubicacion?.enMapa !== false)) err('res-location', w, 'Una ficha de evidencia sin coordenadas respaldadas no tiene archivo ni se ubica en el mapa.');
    for (const sid of x.escenas) if (n && !n.scenes.some((s) => s.id === sid)) err('res-scene', w, `Escena inexistente: ${sid}.`);
  }
  return issues;
}
