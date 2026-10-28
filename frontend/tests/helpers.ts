import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { FeatureCollection } from 'geojson';
import type { AtlasData } from '../src/domain/types';

export const DATA_DIR = resolve(__dirname, '../public/data');

export const readJSON = <T>(rel: string): T => JSON.parse(readFileSync(join(DATA_DIR, rel), 'utf8')) as T;

/** Carga el paquete de datos REAL (el que se publica) desde disco. */
export function loadRealData(): AtlasData {
  const manifest = readJSON<AtlasData['manifest']>('manifest.json');
  return {
    manifest,
    periods: readJSON(manifest.files.periods),
    layers: readJSON(manifest.files.layers),
    events: readJSON(manifest.files.events),
    regions: readJSON(manifest.files.regions),
    sources: readJSON(manifest.files.sources),
    census: manifest.files.census ? readJSON(manifest.files.census.viewerMetadata) : undefined,
    editorial: manifest.files.editorial
      ? {
          events: readJSON(manifest.files.editorial.events),
          periods: readJSON(manifest.files.editorial.periods),
          sources: readJSON(manifest.files.editorial.sources),
          excluded: readJSON(manifest.files.editorial.excluded),
          threads: readJSON(manifest.files.editorial.threads),
        }
      : undefined,
    narrative: manifest.files.narrative ? readJSON(manifest.files.narrative) : undefined,
    narrativeGeo: manifest.files.narrativeCamera ? readJSON(manifest.files.narrativeCamera) : undefined,
    narrativeEvents: manifest.files.narrativeEvents ? readJSON(manifest.files.narrativeEvents) : undefined,
    narrativeAreas: manifest.files.narrativeAreas ? readJSON(manifest.files.narrativeAreas) : undefined,
    narrativeCorrections: manifest.files.narrativeCorrections ? readJSON(manifest.files.narrativeCorrections) : undefined,
    resources: manifest.files.resources ? readJSON(manifest.files.resources) : undefined,
    epilogue: manifest.files.epilogue ? readJSON(manifest.files.epilogue) : undefined,
    symbols: manifest.files.symbols ? readJSON(manifest.files.symbols) : undefined,
  };
}

export function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

/** fetch que sirve el directorio public/data desde disco, con sobrescrituras opcionales. */
export function diskFetch(overrides: Record<string, unknown> = {}) {
  return async (url: string) => {
    const rel = url.replace(/^.*\/data\//, '');
    if (rel in overrides) {
      return { ok: true, status: 200, json: async () => structuredClone(overrides[rel]) };
    }
    try {
      const body = JSON.parse(readFileSync(join(DATA_DIR, rel), 'utf8'));
      return { ok: true, status: 200, json: async () => body };
    } catch {
      return { ok: false, status: 404, json: async () => ({}) };
    }
  };
}

export const CENSUS_YEARS = [1869, 1895, 1914, 1947, 1960, 1970, 1980, 1991, 2001, 2010] as const;

export const readCensusGeo = (year: number): FeatureCollection =>
  JSON.parse(readFileSync(join(DATA_DIR, `geo/censos/${year}.geojson`), 'utf8')) as FeatureCollection;

/** Un fetch con respuestas controlables (para probar carreras y fallos). */
export function controlledFetch(base = diskFetch()) {
  const pending = new Map<string, Array<(r: unknown) => void>>();
  const held = new Set<string>();
  const failing = new Set<string>();
  const calls: string[] = [];
  const fn = async (url: string, init?: { signal?: AbortSignal }) => {
    const rel = url.replace(/^.*\/data\//, '');
    calls.push(rel);
    if (failing.has(rel)) return { ok: false, status: 503, json: async () => ({}) };
    if (held.has(rel)) {
      return new Promise<any>((resolve, reject) => {
        init?.signal?.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' })));
        const list = pending.get(rel) ?? [];
        list.push(() => resolve(base(url)));
        pending.set(rel, list);
      });
    }
    return base(url);
  };
  return {
    fn,
    calls,
    hold: (rel: string) => held.add(rel),
    fail: (rel: string) => failing.add(rel),
    unfail: (rel: string) => failing.delete(rel),
    release: (rel: string) => {
      held.delete(rel);
      (pending.get(rel) ?? []).forEach((r) => r(undefined));
      pending.delete(rel);
    },
  };
}

/** fetch que sirve un paquete de datos EN MEMORIA (p. ej. la compilación pública compuesta por el control de publicación) y registra las peticiones. */
export function memoryFetch(files: Map<string, Buffer>) {
  const calls: string[] = [];
  const fn = async (url: string) => {
    const rel = url.replace(/^.*\/data\//, '');
    calls.push(rel);
    const buf = files.get(rel);
    if (!buf) return { ok: false, status: 404, json: async () => ({}) };
    return { ok: true, status: 200, json: async () => JSON.parse(buf.toString('utf8')) };
  };
  return { fn, calls };
}
