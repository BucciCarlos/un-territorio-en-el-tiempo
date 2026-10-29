/**
 * E15-I — Extractor fiel de los textos finales de los informes de Argon (E14-R y E12-RC).
 * Lee los informes tal como están en el repositorio; no reescribe ni resume. Solo cita lo que el informe declara como «Texto final / definitivo».
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = join(HERE, '..', '..');
export const INFORME_E14 = join(ROOT, 'research', 'e14', 'INFORME-E14-R.md');
export const INFORME_E12 = join(ROOT, 'research', 'e12', 'INFORME-E12-RC.md');

/** Divide un informe en fichas «### Ficha N — [`id`](…)» (E14-R) o «## Ficha N — `id`» (E12-RC). */
function fichas(text) {
  const re = /^#{2,3} Ficha (\d+) — \[?`([^`]+)`/gm;
  const marks = [...text.matchAll(re)].map((m) => ({ n: Number(m[1]), id: m[2], at: m.index }));
  return marks.map((m, i) => ({ n: m.n, id: m.id, text: text.slice(m.at, marks[i + 1]?.at ?? text.length) }));
}

/** Campos «- **`campo`:** `valor`» y «- **`campo`:**\n  > valor» de un bloque. */
export function campos(block) {
  const out = {};
  for (const m of block.matchAll(/^- \*\*`([A-Za-z]+)`:\*\*\s*`([^\n]*)`[^\n]*$/gm)) out[m[1]] ??= m[2];
  for (const m of block.matchAll(/^- \*\*`([A-Za-z]+)`:\*\*\s*\n\s*> ([^\n]+)/gm)) out[m[1]] ??= m[2];
  return out;
}

/** E14-R: «#### 3. Texto final propuesto» → { title, summary, body, uncertaintyNote }. */
export function textosE14() {
  const out = {};
  for (const f of fichas(readFileSync(INFORME_E14, 'utf8'))) {
    const sec = f.text.split(/^#### 3\. Texto final propuesto/m)[1]?.split(/^#### 4\./m)[0];
    if (!sec) continue;
    out[f.id.replace(/\[|\]/g, '')] = campos(sec);
  }
  return out;
}

/** E12-RC: bloques ```json con la estructura nativa (h32, p1983, tres leyes) y los campos de la escena s13. */
export function textosE12() {
  const out = {};
  for (const f of fichas(readFileSync(INFORME_E12, 'utf8'))) {
    const sec = f.text.split(/^### 2\. Textos definitivos propuestos/m)[1]?.split(/^### 3\./m)[0];
    if (!sec) continue;
    const json = sec.match(/```json\n([\s\S]*?)\n```/);
    out[f.id] = { campos: campos(sec), json: json ? JSON.parse(json[1]) : null };
  }
  return out;
}

/** Referencias «- **`id`:** …» de «### 3. Referencias …» (texto íntegro por fuente). */
export function referenciasE12() {
  const out = {};
  for (const f of fichas(readFileSync(INFORME_E12, 'utf8'))) {
    const sec = f.text.split(/^### 3\. /m)[1]?.split(/^### 4\./m)[0] ?? '';
    out[f.id] = [...sec.matchAll(/^- \*\*`([^`]+)`[^\n]*$/gm)].map((m) => m[0]);
  }
  return out;
}
