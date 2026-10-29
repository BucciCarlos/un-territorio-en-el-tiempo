// @vitest-environment node
/**
 * E17-B · Propagación de actores (6S). `record.actors` no puede derivarse de `history.entities[].authority`:
 * la autoridad de una entidad antecedente (p. ej. «Carlos I» en un hecho de 1810+) no es actor del acontecimiento.
 * E18-H: las listas explícitas por acontecimiento (decisión E16-D2) viven en ACTORES_6S; sin entrada no hay actores.
 * (Este archivo pasó de «27 acontecimientos sin actores» a «solo los de ACTORES_6S»; el detalle está en e18-historia-actores.test.ts.)
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ACTORES_6S, normalizeHistory } from '../scripts/lib/history.mjs';

const ROOT = resolve(__dirname, '..');
const eventos = JSON.parse(readFileSync(resolve(ROOT, 'public/data/narrative/eventos.json'), 'utf8')) as {
  events: Record<string, { pkg: string; actors?: string[]; history?: { entities?: Array<{ authority?: string }> } }>;
};

describe('E17-B · actores no derivados de autoridades de entidades', () => {
  it('ningún acontecimiento publicado en eventos.json lista como actor la autoridad de sus entidades históricas', () => {
    const offenders: string[] = [];
    for (const [key, e] of Object.entries(eventos.events)) {
      const authorities = new Set((e.history?.entities ?? []).map((x) => x.authority).filter(Boolean));
      // Coincidir con una autoridad solo es válido si la lista es explícita (ACTORES_6S) y no una propagación.
      const explicit = new Set(ACTORES_6S[key.replace(/^6S:/, '')]?.actors ?? []);
      for (const a of e.actors ?? []) if (authorities.has(a) && !explicit.has(a)) offenders.push(`${key}: ${a}`);
    }
    expect(offenders).toEqual([]);
  });

  it('los registros 6S normalizados conservan history.entities[].authority intacta y no derivan actores de ella', () => {
    const six = normalizeHistory().records.filter((r: any) => r.pkg === '6S');
    expect(six.length).toBeGreaterThan(20);
    let conAutoridad = 0;
    for (const r of six) {
      const authorities = r.history.entities.map((e: { authority?: string }) => e.authority).filter(Boolean);
      conAutoridad += authorities.length ? 1 : 0;
      expect(r.actors, r.origin).toEqual(ACTORES_6S[r.id]?.actors ?? []);
    }
    // La autoridad sigue disponible como dato de la entidad (no se pierde, solo deja de atribuirse como actor).
    expect(conAutoridad).toBeGreaterThan(20);
  });

  it('el hecho 6S publicado conserva la autoridad en la entidad; sus actores son solo los de la lista explícita', () => {
    const t10 = eventos.events['6S:T10']!;
    expect(t10.actors).toEqual(['Carlos III', 'Corona']);
    expect(t10.history!.entities!.some((e) => e.authority === 'Felipe II')).toBe(true);
    expect(t10.actors).not.toContain('Felipe II');
    for (const [key, e] of Object.entries(eventos.events)) if (e.pkg === '6S') expect(e.actors ?? [], key).toEqual(ACTORES_6S[key.slice(3)]?.actors ?? []);
  });

  it('un registro de otro origen conserva sus actores propios (6R: fundadores/expedicionarios)', () => {
    const r = normalizeHistory().records.filter((x: any) => x.pkg === '6R' && x.actors?.length);
    expect(r.length).toBeGreaterThan(5);
  });
});
