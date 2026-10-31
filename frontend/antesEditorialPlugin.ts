import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';

/**
 * Editorial de «ANTES» (fichas en revisión, fuentes y notas internas): vive FUERA de public/ para que ninguna compilación
 * de datos lo copie. Solo se sirve en la vista local (desarrollo y build de revisión, nunca en la compilación pública).
 */
export function antesEditorialPlugin(root: string): Plugin {
  const file = resolve(root, 'revision-local/antes/editorial.json');
  const url = '/data/antes/editorial.json';
  return {
    name: 'antes-editorial-local-only',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.split('?')[0] !== url) return next();
        if (req.method !== 'GET' || !existsSync(file)) { res.statusCode = 404; res.end(); return; }
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Cache-Control', 'no-store');
        res.end(readFileSync(file, 'utf8'));
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: url.slice(1), source: readFileSync(file, 'utf8') });
    },
  };
}
