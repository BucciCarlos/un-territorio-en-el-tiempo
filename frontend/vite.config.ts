/// <reference types="vitest" />
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { territorialPreviewPlugin } from './territorialPreviewPlugin';
import { antesEditorialPlugin } from './antesEditorialPlugin';

/**
 * Dos compilaciones con propósitos distintos (Fase 6P):
 *  · `vite build` (modo por defecto) = VISTA LOCAL DE REVISIÓN: publica `public/` completo (contenido provisional, claramente rotulado).
 *  · `vite build --mode public` = COMPILACIÓN PÚBLICA: solo se puede lanzar desde `npm run build:public` (scripts/publish.mjs), que
 *    primero verifica las aprobaciones del autor y arma una carpeta con SOLO lo aprobado (PUBLIC_STAGING). Lanzarla a mano, sin esa
 *    carpeta, falla a propósito: de lo contrario copiaría `public/` (el contenido de revisión) a un bundle «público».
 */
export default defineConfig(({ mode, command }) => {
  if (mode === 'presentacion' && command !== 'serve') throw new Error('La presentación es exclusivamente local: usar npm run presentacion; no admite compilación ni publicación.');
  const isPublic = mode === 'public';
  const staging = process.env.PUBLIC_STAGING;
  if (isPublic && !staging) {
    throw new Error('La compilación pública solo se genera con «npm run build:public»: verifica las aprobaciones del autor y arma el paquete con lo aprobado. No se admite «vite build --mode public» directo.');
  }
  const preview = command === 'serve' && !isPublic && mode !== 'test' ? territorialPreviewPlugin(__dirname,
    process.env.TERRITORIAL_PREVIEW_FILE ?? loadEnv(mode, __dirname, 'TERRITORIAL_PREVIEW_FILE').TERRITORIAL_PREVIEW_FILE) : null;
  return {
    // base relativa: la publicación estática puede vivir en cualquier subruta.
    base: './',
    ...(mode === 'presentacion' ? { server: { host: '127.0.0.1', port: 4416, strictPort: true } } : {}),
    plugins: [react(), ...(preview ? [preview] : []), ...(isPublic ? [] : [antesEditorialPlugin(__dirname)])],
    publicDir: isPublic ? staging! : 'public',
    define: { __BUILD_MODE__: JSON.stringify(isPublic ? 'public' : 'review'), __TERRITORIAL_PREVIEW__: JSON.stringify(!!preview) },
    build: { sourcemap: false, target: 'es2020', outDir: isPublic ? (process.env.PUBLIC_OUT ?? 'dist-public') : 'dist', emptyOutDir: true },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: ['./tests/setup.ts'],
      css: false,
    },
  };
});
