import { readFileSync, realpathSync } from 'node:fs';
import { isAbsolute, relative, resolve } from 'node:path';
import type { Plugin } from 'vite';

/** No copia datos ni genera assets: solo sirve un archivo externo opt-in en Vite dev. */
export function territorialPreviewPlugin(root: string, file: string | undefined): Plugin | null {
  if (!file) return null;
  if (!isAbsolute(file)) throw new Error('TERRITORIAL_PREVIEW_FILE debe ser una ruta absoluta externa al repositorio.');
  const path = realpathSync(file);
  const rel = relative(realpathSync(resolve(root, '..')), path);
  if (!rel.startsWith('../') && rel !== '..' && !isAbsolute(rel)) throw new Error('El piloto territorial debe estar fuera del repositorio, nunca en public/.');
  return {
    name: 'territorial-preview-local-only', apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url?.split('?')[0] !== '/__territorial-preview') return next();
        if (req.method !== 'GET') { res.statusCode = 405; res.end(); return; }
        try {
          if (realpathSync(file) !== path) throw new Error('Cambió el archivo externo.');
          const body = readFileSync(path, 'utf8');
          JSON.parse(body);
          res.setHeader('Content-Type', 'application/json');
          res.setHeader('Cache-Control', 'no-store');
          res.end(body);
        } catch { res.statusCode = 422; res.end('Piloto territorial externo no disponible.'); }
      });
    },
  };
}
