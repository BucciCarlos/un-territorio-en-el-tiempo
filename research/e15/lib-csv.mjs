/** E15-I — Edición textual de CSV que conserva byte a byte las filas no tocadas (BOM, fin de línea, comillas). */
import { readFileSync, writeFileSync } from 'node:fs';

export function parseSpans(text) {
  const rows = [];
  let i = 0, start = 0, cells = [], cell = '', q = false;
  const push = (end) => { cells.push(cell); rows.push({ start, end, cells }); cells = []; cell = ''; };
  for (; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { cells.push(cell); cell = ''; }
    else if (c === '\n') { push(i); start = i + 1; }
    else if (c !== '\r') cell += c;
  }
  if (start < text.length) push(text.length);
  return rows;
}
const esc = (v) => (/[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v);

export function csvEditor(file) {
  let text = readFileSync(file, 'utf8');
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const head = parseSpans(text)[0].cells.map((h) => h.replace(/^﻿/, ''));
  const rows = () => parseSpans(text).slice(1);
  const colIdx = (name) => { const k = head.indexOf(name); if (k < 0) throw Error(`${file}: columna ${name} inexistente`); return k; };
  return {
    head,
    find: (id) => rows().find((r) => r.cells[0] === id),
    /** Reemplaza celdas de la fila `id` ({columna: valor}); el resto de la fila conserva sus celdas. */
    set(id, patch) {
      const r = rows().find((x) => x.cells[0] === id);
      if (!r) throw Error(`${file}: fila ${id} inexistente`);
      if (r.cells.length !== head.length) throw Error(`${file}: fila ${id} desalineada`);
      const cells = [...r.cells];
      for (const [k, v] of Object.entries(patch)) cells[colIdx(k)] = v;
      const original = text.slice(r.start, r.end);
      const cr = original.endsWith('\r') ? '\r' : '';
      text = text.slice(0, r.start) + cells.map(esc).join(',') + cr + text.slice(r.end);
    },
    /** Añade una fila al final (si ya existe, la reemplaza). */
    upsert(obj) {
      const cells = head.map((h) => obj[h] ?? '');
      if (rows().some((x) => x.cells[0] === cells[0])) return this.set(cells[0], obj);
      if (!text.endsWith('\n')) text += eol;
      text += cells.map(esc).join(',') + eol;
    },
    save() { writeFileSync(file, text); },
    text: () => text,
  };
}
