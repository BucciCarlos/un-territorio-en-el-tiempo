/// <reference types="vitest" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Dos compilaciones con propósitos distintos (Fase 6P):
 *  · `vite build` (modo por defecto) = VISTA LOCAL DE REVISIÓN: publica `public/` completo (contenido provisional, claramente rotulado).
 *  · `vite build --mode public` = COMPILACIÓN PÚBLICA: solo se puede lanzar desde `npm run build:public` (scripts/publish.mjs), que
 *    primero verifica las aprobaciones del autor y arma una carpeta con SOLO lo aprobado (PUBLIC_STAGING). Lanzarla a mano, sin esa
 *    carpeta, falla a propósito: de lo contrario copiaría `public/` (el contenido de revisión) a un bundle «público».
 */
export default defineConfig(({ mode }) => {
  const isPublic = mode === 'public';
  const staging = process.env.PUBLIC_STAGING;
  if (isPublic && !staging) {
    throw new Error('La compilación pública solo se genera con «npm run build:public»: verifica las aprobaciones del autor y arma el paquete con lo aprobado. No se admite «vite build --mode public» directo.');
  }
  return {
    // base relativa: la publicación estática puede vivir en cualquier subruta.
    base: './',
    plugins: [react()],
    publicDir: isPublic ? staging! : 'public',
    define: { __BUILD_MODE__: JSON.stringify(isPublic ? 'public' : 'review') },
    build: { sourcemap: false, target: 'es2020', outDir: isPublic ? (process.env.PUBLIC_OUT ?? 'dist-public') : 'dist', emptyOutDir: true },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: ['./tests/setup.ts'],
      css: false,
    },
  };
});
