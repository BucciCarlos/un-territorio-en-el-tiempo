// @vitest-environment node
/**
 * E18-H · Actores de los acontecimientos 6S (E16-D2 §1).
 * `actors` es una lista explícita por acontecimiento (ACTORES_6S), nunca la autoridad de las entidades relacionadas:
 * la autoridad de una entidad ANTERIOR («Carlos III» en un acto de 1814) no es actor del acto. Las autoridades de origen
 * siguen en history.entities[].authority. Impide reintroducir actores anacrónicos.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ACTORES_6S, VIGENCIA_AUTORIDADES, normalizeHistory } from '../scripts/lib/history.mjs';

const ROOT = resolve(__dirname, '..');
type Ev = { pkg: string; actors?: string[]; sources?: Array<{ ref: string }>; history?: { start?: string; entities?: Array<{ authority?: string; start?: string; title?: string }> } };
const eventos = JSON.parse(readFileSync(resolve(ROOT, 'public/data/narrative/eventos.json'), 'utf8')) as { events: Record<string, Ev> };
const seis = Object.entries(eventos.events).filter(([, e]) => e.pkg === '6S' && /^6S:T\d+$/.test(Object.keys(eventos.events).find((k) => eventos.events[k] === e)!));
const year = (s?: string) => Number(String(s ?? '').slice(0, 4));

/** Las 12 listas aprobadas de E16-D2 §1, textuales. */
const D2: Record<string, string[]> = {
  T10: ['Carlos III', 'Corona'], T13: ['Segundo Triunvirato'], T14: ['Posadas; luego autoridades provinciales'], T15: ['Gervasio A. de Posadas'],
  T16: ['Cabildo y autoridades locales'], T17: ['Autoridades provinciales'], T21: ['Autoridades provinciales / cabildo'], T22: ['Autoridades provinciales / cabildo'],
  T19: ['Autoridades provinciales / cabildo'], T23: ['Autoridades provinciales / cabildo'], T25: ['Autoridades provinciales / cabildo'], T27: ['Autoridades provinciales / cabildo'],
};

describe('E18-H · actores 6S explícitos y no anacrónicos', () => {
  it('las doce listas de E16-D2 coinciden exactamente con las aprobadas, en la tabla y en eventos.json', () => {
    for (const [id, actors] of Object.entries(D2)) {
      expect(ACTORES_6S[id]?.origen, id).toBe('D2');
      expect(ACTORES_6S[id]!.actors, id).toEqual(actors);
      expect(eventos.events[`6S:${id}`]!.actors, id).toEqual(actors);
    }
    expect(Object.values(ACTORES_6S).filter((x: any) => x.origen === 'D2')).toHaveLength(12);
  });

  it('todo acontecimiento 6S publicado tiene exactamente los actores de la tabla; sin entrada no hay actores (T05 y T37)', () => {
    expect(seis.length).toBeGreaterThanOrEqual(27);
    for (const [key, e] of seis) expect(e.actors ?? [], key).toEqual(ACTORES_6S[key.slice(3)]?.actors ?? []);
    expect(eventos.events['6S:T05']!.actors).toEqual([]);
    expect(eventos.events['6S:T37']!.actors).toEqual([]);
  });

  it('la autoridad de una entidad antecedente no pasa a actors, pero sigue en history.entities[].authority', () => {
    const e = (id: string) => eventos.events[`6S:${id}`]!;
    for (const [id, antecedente] of [['T10', 'Felipe II'], ['T13', 'Carlos III'], ['T14', 'Carlos III'], ['T15', 'Carlos III'], ['T16', 'Carlos III'], ['T17', 'Carlos III'], ['T19', 'Segundo Triunvirato'], ['T21', 'Carlos III'], ['T22', 'Carlos III'], ['T23', 'Gervasio A. de Posadas'], ['T25', 'Gervasio A. de Posadas'], ['T27', 'Gervasio A. de Posadas'], ['T18', 'Segundo Triunvirato'], ['T20', 'Segundo Triunvirato']] as const) {
      expect(e(id).actors, `${id} no debe listar ${antecedente}`).not.toContain(antecedente);
      expect(e(id).history!.entities!.some((x) => x.authority === antecedente), `${id} conserva ${antecedente} en la entidad`).toBe(true);
    }
  });

  it('ningún actor con nombre propio queda fuera de su vigencia (anacronismos imposibles de reintroducir)', () => {
    for (const [key, e] of seis) {
      const y = year(e.history?.start);
      for (const a of e.actors ?? []) {
        const v = (VIGENCIA_AUTORIDADES as Record<string, [number, number]>)[a];
        if (v) expect(y >= v[0] && y <= v[1], `${key} (${y}): ${a} vigente ${v.join('–')}`).toBe(true);
      }
    }
  });

  it('una autoridad solo se incorpora si su entidad está activa en la fecha del acto (no hereda de entidades ya extinguidas ni futuras)', () => {
    for (const [key, e] of seis) {
      const y = year(e.history?.start);
      for (const a of e.actors ?? []) {
        const ents = (e.history?.entities ?? []).filter((x) => x.authority === a);
        // Cada actor debe corresponder a la autoridad de al menos una entidad del hecho que no nazca después del acto.
        expect(ents.length, `${key}: ${a} no corresponde a ninguna entidad del hecho`).toBeGreaterThan(0);
        expect(ents.some((x) => year(x.start) <= y), `${key}: ${a} pertenece solo a entidades posteriores`).toBe(true);
      }
    }
  });

  it('cada lista explícita declara su fundamento y cita al menos una fuente del propio acontecimiento', () => {
    for (const [id, t] of Object.entries(ACTORES_6S) as Array<[string, any]>) {
      expect(['D2', 'E18'], id).toContain(t.origen);
      expect(String(t.fundamento).length, id).toBeGreaterThan(20);
      expect(eventos.events[`6S:${id}`]!.sources!.length, id).toBeGreaterThan(0);
    }
  });

  it('los registros normalizados no derivan actores de la autoridad de las entidades', () => {
    const seisRec = normalizeHistory().records.filter((r: any) => r.pkg === '6S');
    for (const r of seisRec) expect(r.actors, r.origin).toEqual(ACTORES_6S[r.id]?.actors ?? []);
  });
});
