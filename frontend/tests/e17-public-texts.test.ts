// @vitest-environment node
/**
 * E17 · textos internos en el paquete público.
 *  · El control `scripts/check-public-texts.mjs` reconoce las frases internas de revisión (y no confunde advertencias históricas legítimas).
 *  · Una compilación REAL en modo público (a una carpeta temporal, con un paquete de datos vacío) no contiene esas frases como cadenas del JS ni del CSS.
 *    No toca `public/`, `dist/` ni `dist-public/`, y no reemplaza a `publish:check` ni a `scanLeaks`.
 */
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { build } from 'vite';
import { afterAll, describe, expect, it } from 'vitest';
import { FORBIDDEN_PATTERNS, scanDir, scanText } from '../scripts/check-public-texts.mjs';

const ROOT = resolve(__dirname, '..');
const labels = (t: string) => scanText(t).map((h) => h.label);

describe('E17 · el control reconoce las frases internas de revisión', () => {
  it.each([
    ['Fase 6G', 'fase interna'],
    ['Período 5D: etapa 3', 'período 5D'],
    ['Vista local de revisión · contenido provisional', 'vista local de revisión'],
    ['mientras persista el bloqueo editorial registrado', 'bloqueo editorial'],
    ['Propuesta en revisión histórica: nada está aprobado para publicar.', 'nada está aprobado'],
    ['Escena excluida de la propuesta', 'escena excluida (aviso de revisión)'],
    ['Borrador pendiente · no aprobada', 'borrador pendiente (aviso de revisión)'],
    ['Información de revisión · no forma parte de la narración', 'información de revisión'],
    ['Corrección propuesta por 6L (en revisión, no aprobada).', 'corrección propuesta por 6L'],
    ['Qué falta para contar y mapear esta etapa', 'qué falta para contar'],
    ['research/ampliacion-concurso/6C', 'ruta del repositorio'],
  ])('«%s» se detecta', (text, label) => {
    expect(labels(text)).toContain(label);
  });

  it('las advertencias históricas legítimas (incertidumbre, precisión, fuentes, licencias) NO se marcan', () => {
    for (const ok of [
      'La referencia actual orienta; no es el emplazamiento histórico.',
      'Precisión: región aproximada; sin límites ni posiciones dibujadas.',
      'Fuente con licencia CC BY 4.0, con cambios.',
      'Fecha incierta: 1527; día no fijado.',
      'Un destino de cámara no es un marcador del acontecimiento.',
      'Las divisiones censales no son las provincias ni las jurisdicciones de cada época.',
      'Esta etapa no tiene un relato propio en esta edición: no se muestra historia sin respaldo.',
    ]) expect(scanText(ok), ok).toEqual([]);
    expect(FORBIDDEN_PATTERNS.length).toBeGreaterThan(8);
  });
});

describe('E17 · la compilación pública no contiene textos internos de la interfaz', () => {
  const out = mkdtempSync(join(tmpdir(), 'e17-public-out-'));
  const staging = mkdtempSync(join(tmpdir(), 'e17-public-stg-'));
  afterAll(() => { rmSync(out, { recursive: true, force: true }); rmSync(staging, { recursive: true, force: true }); });

  it('el bundle de producción (modo public, paquete vacío, carpeta temporal) pasa el control', async () => {
    mkdirSync(staging, { recursive: true });
    const nodeEnv = process.env.NODE_ENV;
    process.env.PUBLIC_STAGING = staging;
    process.env.PUBLIC_OUT = out;
    process.env.NODE_ENV = 'production'; // como en `vite build`: sin las advertencias de desarrollo de React
    try {
      await build({ root: ROOT, configFile: resolve(ROOT, 'vite.config.ts'), mode: 'public', logLevel: 'silent', build: { outDir: out, emptyOutDir: true, write: true, minify: true } });
    } finally {
      delete process.env.PUBLIC_STAGING;
      delete process.env.PUBLIC_OUT;
      process.env.NODE_ENV = nodeEnv;
    }
    const { forbidden } = scanDir(out);
    expect(forbidden, JSON.stringify(forbidden, null, 1)).toEqual([]);
  }, 180_000);
});
