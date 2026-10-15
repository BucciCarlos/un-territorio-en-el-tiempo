#!/usr/bin/env node
/**
 * Servidor estático mínimo para dist/ con gzip (solo Node estándar).
 * `vite preview` no comprime; un hosting real sí. Se usa para medir tiempos de carga realistas.
 *   node scripts/serve-dist.mjs [puerto=4173] [carpeta=dist]   (p. ej. dist-public para revisar la compilación pública)
 */
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { dirname, extname, join, normalize, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createGzip } from 'node:zlib';

const DIST = process.argv[3] ? resolve(process.argv[3]) : resolve(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const PORT = Number(process.argv[2] ?? 4173);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.geojson': 'application/geo+json', '.md': 'text/markdown', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png' };

createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://x');
  let rel = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '');
  if (rel.endsWith('/')) rel += 'index.html';
  const file = join(DIST, rel);
  if (!file.startsWith(DIST) || !existsSync(file) || !statSync(file).isFile()) {
    res.writeHead(404).end('no encontrado');
    return;
  }
  const type = TYPES[extname(file)] ?? 'application/octet-stream';
  const gz = /gzip/.test(String(req.headers['accept-encoding'])) && /json|javascript|css|html|markdown/.test(type + extname(file));
  res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache', ...(gz ? { 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding' } : {}) });
  const s = createReadStream(file);
  (gz ? s.pipe(createGzip()) : s).pipe(res);
}).listen(PORT, () => console.log(`${DIST} en http://localhost:${PORT} (gzip activado)`));
