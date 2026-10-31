/** Recuperación de procedencia: aprobable no significa aprobado. Sin permisos sintéticos en disco. */
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { build, readInputs } from '../scripts/build-territorios-historicos.mjs';
import { buildInventory, loadReview } from '../scripts/lib/publication.mjs';
import { filtrarTerritorios } from '../scripts/lib/estadosPublico.mjs';
import { validateTerritorios } from '../src/domain/territorios';

const inputs = () => structuredClone(readInputs());
const root = resolve(__dirname, '..');
const orgs = ['6S:E-I-CBA', '6S:E-I-SALTA'];
const enlaces = ['separacion-cuyo-1813', 'division-tucuman-1814'];
const { doc, errors } = build(inputs());

describe('E20: recuperación focalizada de 30 registros territoriales', () => {
  it('regenera sin errores y conserva el contrato sin rutas ni geometrías nuevas', () => {
    expect(errors).toEqual([]);
    expect(validateTerritorios(doc)).toEqual([]);
    expect(JSON.parse(readFileSync(resolve(root, 'public/data/territorios/historicos.json'), 'utf8'))).toEqual(doc);
  });

  it('conserva íntegramente datos, fechas, advertencias y los otros 51 registros del checkpoint 47e1f28', () => {
    const semantic = structuredClone(doc) as any;
    delete semantic.generadoDe;
    for (const a of [...semantic.acontecimientosVisuales, ...semantic.expediciones]) {
      delete a.segun; delete a.respaldoHistorico; delete a.decisionVisual;
    }
    for (const o of semantic.organizaciones.filter((o: any) => orgs.includes(o.entidad))) {
      for (const f of o.fasesSede) { delete f.segun; delete f.respaldoHistorico; }
    }
    // Hash previo a esta intervención; únicamente se retira la procedencia de los 28 registros adaptados.
    expect(createHash('sha256').update(JSON.stringify(semantic)).digest('hex'))
      .toBe('44504da0ab91b9892ac0ff39a2fe2f97cecb41866bf867866b018b70e676f1cc');
  });

  it('vincula los 21 símbolos con su acontecimiento y ancla, separando la elección gráfica del respaldo histórico', () => {
    expect(doc.acontecimientosVisuales).toHaveLength(21);
    for (const a of doc.acontecimientosVisuales) {
      const e = inputs().eventos.events[a.evento];
      expect(a.respaldoHistorico.segun.evento).toBe(a.evento);
      expect(a.respaldoHistorico.fechaRegistrada).toBe(e.date);
      expect(a.decisionVisual.noReconstruyeUbicacionExacta).toBe(true);
      expect(a.esCampoDeBatalla).toBe(false);
      expect(a.advertencia.length).toBeGreaterThan(0);
    }
  });

  it.each(['ancla', 'evento', 'ficha'])('rechaza respaldo visual alterado: %s', (caso) => {
    const i = inputs();
    if (caso === 'ancla') i.base.e19.acontecimientosVisuales[0].ancla = 'salta';
    if (caso === 'evento') i.base.e19.acontecimientosVisuales[0].segun.evento = 'inexistente';
    if (caso === 'ficha') i.editorial = [];
    expect(build(i).errors.join(' ')).toMatch(/respaldo|ficha editorial/);
  });

  it('las cinco expediciones copian origen, región y período documentados sin convertirlos en itinerarios', () => {
    expect(doc.expediciones).toHaveLength(5);
    for (const x of doc.expediciones) for (const r of x.respaldoHistorico) {
      const source = inputs().eventos.events[r.segun.evento].history.expeditions.find((e: any) => e.id === x.id);
      expect([r.origin, r.region, r.period, r.itinerarioRegistrado]).toEqual([source.origin, source.region, source.period, 'none']);
      expect(x.decisionVisual.noReconstruyeRuta).toBe(true);
    }
  });

  it.each(['route', 'origin', 'region', 'period'])('rechaza la expedición cuando pierde la precondición documental %s', (field) => {
    const i = inputs();
    i.eventos.events['6R:solis-estuario-1516'].history.expeditions[0][field] = field === 'route' ? 'inventada' : '';
    expect(build(i).errors.join(' ')).toMatch(/ruta|origen, región, período/);
  });

  it.each(orgs)('%s coincide con sede e inicio/fin de la entidad de T10', (id) => {
    const f = doc.organizaciones.find((o: any) => o.entidad === id)!.fasesSede[0];
    const source = inputs().eventos.events['6S:T10'].history.entities.find((e: any) => e.id === id);
    expect(f.respaldoHistorico).toMatchObject({ sede: source.seat, inicio: source.start, fin: source.end });
    for (const field of ['seat', 'start', 'end']) {
      const i = inputs();
      i.eventos.events['6S:T10'].history.entities.find((e: any) => e.id === id)[field] = 'incompatible';
      expect(build(i).errors.join(' ')).toMatch(/fase no coincide|inconsistente|contradict/);
    }
  });

  it('recupera exactamente 21+5+2+2, mantiene 51 excluidos y exige aprobar cada dependencia', () => {
    const inv = buildInventory(loadReview(resolve(root, 'public/data')));
    const component = inv.byId.get('component:territorios-historicos')!;
    expect(component.problems).toEqual([]);
    const { proyeccion, dependencias, sinVersionAprobable } = component.content;
    expect(sinVersionAprobable.registros).toHaveLength(51);
    expect(proyeccion.acontecimientosVisuales).toHaveLength(21);
    expect(proyeccion.expediciones).toHaveLength(5);
    for (const id of orgs) expect(proyeccion.organizaciones.some((o: any) => o.entidad === id)).toBe(true);
    for (const id of enlaces) expect(proyeccion.conexiones.some((c: any) => c.id === id)).toBe(true);
    expect(sinVersionAprobable.cantidades).toMatchObject({ asentamientos: 20, organizaciones: 22, conexiones: 9 });
    for (const a of proyeccion.acontecimientosVisuales) {
      expect(dependencias[`visual:${a.evento}`].todas).toEqual([`event:${a.evento}`, `point:${a.ancla}`].sort());
    }
    const noApprovals = filtrarTerritorios(proyeccion, dependencias, () => false).doc;
    expect(noApprovals.acontecimientosVisuales).toEqual([]);
    expect(noApprovals.expediciones).toEqual([]);
    for (const id of enlaces) {
      const edge = proyeccion.conexiones.find((c: any) => c.id === id);
      expect(edge.relacion.id).toBeTruthy();
      // Aunque las demás unidades fueran aprobadas, denegar T10 retira sus organizaciones y los enlaces dependientes.
      const denied = filtrarTerritorios(proyeccion, dependencias, (k: string) => k !== 'event:6S:T10').doc;
      expect(denied.conexiones.some((c: any) => c.id === id)).toBe(false);
    }
    const approvals = JSON.parse(readFileSync(resolve(root, 'content/aprobaciones.json'), 'utf8'));
    expect(approvals.aprobaciones).toEqual([]);
  });
});
