/** F6B: infraestructura visual pública; las autorizaciones de estos ensayos existen SOLO en memoria. */
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildInventory, compose, defaultPaths, evaluate, REQUIRED_SCOPES, scanLeaks, type Inventory, type Review } from '../scripts/lib/publication.mjs';
import { validateTerritorios } from '../src/domain/territorios';
import { syntheticReview } from './publicationFixture';

const paths = defaultPaths(resolve(__dirname, '..'));
const COMP = 'component:territorios-historicos';
const FILE = 'territorios/historicos.json';
const BASE = ['component:censos', 'scene:s02', COMP];
function fixture(edit?: (d: any) => void): Review {
  const review = syntheticReview(paths.data);
  const raw = JSON.parse(review.bytes.get(FILE)!.toString());
  const visual = structuredClone(raw.acontecimientosVisuales.find((v: any) => v.evento === '6D:h08-tucuman'));
  const expedition = structuredClone(raw.expediciones.find((e: any) => e.id === 'solis-1516'));
  // La adaptación de procedencia se limita al fixture. No hace publicables los datos reales citados desde propuestas.
  visual.segun = '6D:h08-tucuman › start';
  expedition.segun = '6R:solis-estuario-1516 › start';
  const doc = { ...raw, asentamientos: [], organizaciones: [], organizacionesSinUbicar: [], conexiones: [], redes: [], secuencias: [], acontecimientosVisuales: [visual], expediciones: [expedition] };
  edit?.(doc);
  review.bytes.set(FILE, Buffer.from(JSON.stringify(doc)));
  return review;
}
function ledger(inv: Inventory, ids: string[]) {
  return { declaracionPublica: 'Ensayo sintético F6B; no autoriza contenido real.', aprobaciones: ids.map((id) => {
    const u = inv.byId.get(id)!;
    return { unidad: id, sha256: u.sha256, aprobadoPor: 'Persona de prueba', fecha: '2026-10-30', alcance: Object.fromEntries((u.requiredScopes ?? REQUIRED_SCOPES[u.kind]!).map((s: string) => [s, true])), reconoce: [...u.acks] };
  }) };
}
function project(ids: string[], review = fixture()) {
  const inv = buildInventory(review), approvals = ledger(inv, ids), ev = evaluate(inv, approvals);
  expect(ev.ok, ev.blockers.join(' | ')).toBe(true);
  const out = compose(review, inv, ev, approvals, { generatedOn: '2026-10-30' });
  expect(scanLeaks(out.files, inv, ev, review)).toEqual([]);
  return { inv, ev, out, review, doc: out.files.has(FILE) ? JSON.parse(out.files.get(FILE)!.toString()) : null };
}
const VISUAL = ['event:6D:h08-tucuman', 'point:tucuman'];
const SOLIS = ['event:6R:solis-estuario-1516'];

describe('F6B: metadatos visuales y expediciones con proyección técnica filtrada', () => {
  it('declara por registro el acontecimiento, ancla y cita; permite documentos con solo representaciones visuales', () => {
    const { inv, doc } = project([...BASE, ...VISUAL, ...SOLIS]);
    expect(inv.byId.get(COMP)!.content.dependencias['visual:6D:h08-tucuman'].todas).toEqual([...VISUAL].sort());
    expect(inv.byId.get(COMP)!.content.dependencias['expedicion:solis-1516'].todas).toEqual(SOLIS);
    expect(doc.acontecimientosVisuales).toHaveLength(1);
    expect(doc.expediciones).toHaveLength(1);
    expect(validateTerritorios(doc)).toEqual([]);
  });
  it('aprobar el componente o solo el acontecimiento no basta para publicar el ancla', () => {
    expect(project(BASE).doc).toBeNull();
    expect(project([...BASE, 'event:6D:h08-tucuman']).doc).toBeNull();
    const { doc } = project([...BASE, ...SOLIS]);
    expect(doc.acontecimientosVisuales).toEqual([]);
    expect(doc.expediciones).toHaveLength(1);
    expect(JSON.stringify(doc)).not.toContain('6D:h08-tucuman');
  });
  it('conserva los metadatos prudentes exactamente: ciudad de referencia no es campo de batalla; esquema no añade ruta', () => {
    const review = fixture();
    const raw = JSON.parse(review.bytes.get(FILE)!.toString());
    const { doc } = project([...BASE, ...VISUAL, ...SOLIS], review);
    expect(doc.acontecimientosVisuales).toEqual(raw.acontecimientosVisuales);
    expect(doc.expediciones).toEqual(raw.expediciones);
    expect(doc.acontecimientosVisuales[0].esCampoDeBatalla).toBe(false);
    expect(doc.expediciones[0]).not.toHaveProperty('geometry');
    expect(doc.expediciones[0]).not.toHaveProperty('route');
  });
  it('una expedición que cita varios acontecimientos exige todos y se omite entera al faltar uno', () => {
    const review = fixture((d) => { d.expediciones[0].eventos.push('6R:magallanes-san-julian-1520'); });
    expect(project([...BASE, ...VISUAL, ...SOLIS], review).doc.expediciones).toEqual([]);
    expect(project([...BASE, ...VISUAL, ...SOLIS, 'event:6R:magallanes-san-julian-1520'], review).doc.expediciones[0].eventos).toHaveLength(2);
  });
  it('citas a propuestas, anclas inexistentes y ausencia de respaldo permanecen excluidas con motivos', () => {
    for (const edit of [
      (d: any) => { d.acontecimientosVisuales[0].segun = '1810-1861 › evidencia'; },
      (d: any) => { d.acontecimientosVisuales[0].ancla = 'no-existe'; },
      (d: any) => { delete d.acontecimientosVisuales[0].evento; },
    ]) {
      const { content } = buildInventory(fixture(edit)).byId.get(COMP)!;
      expect(content.proyeccion.acontecimientosVisuales).toEqual([]);
      expect(content.sinVersionAprobable.registros.some((r: any) => r.registro.startsWith('visual:') && r.motivos.length)).toBe(true);
    }
    const { content } = buildInventory(fixture((d) => { d.expediciones[0].eventos = []; })).byId.get(COMP)!;
    expect(content.proyeccion.expediciones).toEqual([]);
  });
  it('una cita retenida excluye todo el esquema y scanLeaks detecta su reinserción', () => {
    const review = fixture((d) => { d.expediciones[0].eventos.push('6E:p1983'); });
    const { inv, ev, out, doc } = project([...BASE, ...VISUAL, ...SOLIS], review);
    expect(doc.expediciones).toEqual([]);
    expect(inv.byId.get(COMP)!.content.sinVersionAprobable.registros.find((r: any) => r.registro === 'expedicion:solis-1516').motivos.join(' ')).toContain('6E:p1983');
    const injected = JSON.parse(out.files.get(FILE)!.toString());
    injected.expediciones = JSON.parse(review.bytes.get(FILE)!.toString()).expediciones;
    const files = new Map(out.files); files.set(FILE, Buffer.from(JSON.stringify(injected)));
    expect(scanLeaks(files, inv, ev, review).join(' ')).toMatch(/retenid|no aprobad|proyección/);
  });
  it('dependencias y componente continúan ligados a su hash: una aprobación anterior no autoriza metadatos nuevos', () => {
    const review = fixture(), inv = buildInventory(review), approvals = ledger(inv, [...BASE, ...VISUAL, ...SOLIS]);
    const raw = JSON.parse(review.bytes.get(FILE)!.toString());
    raw.acontecimientosVisuales[0].advertencia += ' Aclaración de prueba.';
    review.bytes.set(FILE, Buffer.from(JSON.stringify(raw)));
    const updated = buildInventory(review), ev = evaluate(updated, approvals);
    expect(updated.byId.get(COMP)!.sha256).not.toBe(inv.byId.get(COMP)!.sha256);
    expect(ev.approved.has(COMP)).toBe(false);
    expect(ev.rejected.find((r) => r.id === COMP)?.reason).toMatch(/no es la actual/);
  });
});
