/**
 * E15-I — Resumen de las 16 unidades modificadas para revisión humana: ID, hash completo, estado técnico, texto final, fuentes y cambios
 * frente a HEAD (textos anteriores). Solo lectura: no escribe nada fuera de research/e15/RESUMEN-16-UNIDADES.md ni toca aprobaciones.
 *   node research/e15/generar-resumen.mjs          escribe el resumen
 *   node research/e15/generar-resumen.mjs --json   además escribe evidencia/hashes-16-unidades.json
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './lib-informes.mjs';

const { loadReview, buildInventory, defaultPaths } = await import(join(ROOT, 'frontend', 'scripts', 'lib', 'publication.mjs'));
const review = loadReview(defaultPaths(join(ROOT, 'frontend')).data);
const inv = buildInventory(review);
const byId = inv.byId ?? new Map(inv.units.map((u) => [u.id, u]));

const IDS = [
  ['E12-RC', 'scene:s13'], ['E12-RC', 'event:6D:h32-conquista'], ['E12-RC', 'event:6E:p1983'], ['E12-RC', 'event:ret:ley-947-1878'], ['E12-RC', 'event:ret:ley-14037-1951'], ['E12-RC', 'event:ret:ley-23775-1990'],
  ['E14-R', 'event:6C:virreinato-1776'], ['E14-R', 'event:6D:h04-mayo'], ['E14-R', 'event:5D:pacto-flores-1859'], ['E14-R', 'event:6D:h28-dos-organizaciones'], ['E14-R', 'event:6S:T31'], ['E14-R', 'event:6S:T34'],
  ['E14-R', 'place:lugar-barco-i'], ['E14-R', 'place:lugar-barco-ii'], ['E14-R', 'place:lugar-barco-iii'], ['E14-R', 'place:lugar-santiago-1553'],
];
const git = (p) => { try { return JSON.parse(execFileSync('git', ['show', `HEAD:${p}`], { cwd: ROOT, maxBuffer: 1 << 28 }).toString()); } catch { return null; } };
const oldEvents = git('frontend/public/data/narrative/eventos.json');
const oldStory = git('frontend/public/data/narrative/story.json');
const oldPlaces = git('frontend/public/data/localizaciones/catalogo.json');
const q = (s) => (s == null || s === '' ? '—' : String(s));
const quote = (s) => q(s).split('\n').map((l) => '> ' + l).join('\n');

function textoActual(u) {
  const c = u.content;
  if (u.kind === 'scene') { const t = c.textoRetenido ?? c.text; return [['Título', t.title], ['Período', t.date?.display], ['Lead', t.lead], ['Comprensión', t.comprehension], ['Desarrollo', t.expand], ['Mapa (evidencia)', t.map?.evidence]]; }
  if (u.kind === 'place') {
    const p = c.place;
    return [['Título', p.title], ...p.hypotheses.flatMap((h) => [[`Hipótesis «${h.name}» (${h.status})`, h.reasoning ?? h.unknownReason], [' · evidencia', h.evidence], [' · advertencia', h.warning]]), ['Pendiente', (p.pending ?? []).join(' | ')]];
  }
  const r = c.record;
  const out = [['Título', r.title], ['Fecha', r.date], ['Resumen', r.summary], ['Contexto', r.context], ['Consecuencia', r.consequence], ['Reservas', (r.reservas ?? []).join(' | ')], ['Actores', (r.actors ?? []).join('; ')]];
  if (c.ficha) out.push(['Ficha 5D · resumen', c.ficha.summary], ['Ficha 5D · explicación ampliada', c.ficha.editorial?.explicacionAmpliada], ['Ficha 5D · incertidumbre', c.ficha.uncertainty?.note]);
  if (r.fichaPropuesta) out.push(['FICHA PROPUESTA (bajo retención) · título', r.fichaPropuesta.ficha.title], ['· fecha del acto', r.fichaPropuesta.ficha.actDate?.label], ['· resumen', r.fichaPropuesta.ficha.summary], ['· explicación ampliada', r.fichaPropuesta.ficha.editorial?.explicacionAmpliada]);
  return out;
}
function textoAnterior(u) {
  if (u.kind === 'scene') { const s = oldStory?.scenes.find((x) => x.id === u.sceneId); return s ? [['Título', s.title], ['Período', s.date?.display], ['Lead', s.lead], ['Desarrollo', s.expand], ['Mapa (evidencia)', s.map?.evidence]] : []; }
  if (u.kind === 'place') { const p = oldPlaces?.places.find((x) => x.id === u.content.place.id); return p ? p.hypotheses.map((h) => [`«${h.name}»`, h.reasoning ?? h.unknownReason]) : []; }
  const r = oldEvents?.events[u.id.slice(6)];
  return r ? [['Título', r.title], ['Fecha', r.date], ['Resumen', r.summary], ['Consecuencia', r.consequence], ['Reservas', (r.reservas ?? []).join(' | ')]] : [];
}
function fuentes(u) {
  if (u.kind === 'place') return Object.entries(u.content.sources).map(([k, s]) => `- \`${k}\` — ${s?.cita ?? '(sin ficha)'} ${s?.url ? `<${s.url}>` : '(sin enlace público)'}`);
  const list = (u.content.sources ?? []).map((s) => `- \`${s.ref}\` — ${s.ficha?.title ?? s.ficha?.titulo ?? '(sin ficha)'} ${s.ficha?.url ? `<${s.ficha.url}>` : ''}${s.locators?.length ? ` · ${s.locators.join('; ').slice(0, 160)}` : ''}`);
  const f = (u.content.fichaSources ?? []).map((s) => `- \`editorial:${s.id}\` — ${s.title} ${s.url ? `<${s.url}>` : ''}`);
  return [...list, ...f];
}

let md = `# E15-I — Resumen de las 16 unidades modificadas (para revisión humana)\n\nGenerado por \`node research/e15/generar-resumen.mjs\` a partir del inventario real (\`buildInventory\`). **Ninguna unidad está aprobada**; \`content/aprobaciones.json\` no se modificó. Los hashes son el SHA-256 completo vigente y cualquier cambio de texto los invalida.\n\n| # | Origen | ID | Estado técnico | SHA-256 completo |\n|---|---|---|---|---|\n`;
IDS.forEach(([o, id], i) => { const u = byId.get(id); md += `| ${i + 1} | ${o} | \`${id}\` | ${u.denied ? 'RETENIDA (denegada)' : u.problems.length ? 'con problemas' : 'sin problemas técnicos'} | \`${u.sha256}\` |\n`; });
const json = [];
IDS.forEach(([o, id], i) => {
  const u = byId.get(id);
  md += `\n---\n\n## ${i + 1}. \`${id}\` (${o})\n\n- **SHA-256:** \`${u.sha256}\`\n- **Título vigente:** ${u.title}\n- **Retención / denegación:** ${u.denied ?? 'ninguna'}\n- **Problemas técnicos:** ${u.problems.length ? u.problems.join(' | ') : 'ninguno'}\n- **Dependencias:** ${u.deps.length ? u.deps.join(', ') : 'ninguna'}\n- **Reconocimientos expresos requeridos:** ${u.acks.length ? u.acks.join(', ') : 'ninguno'}\n- **Advertencias:** ${u.warnings.length ? u.warnings.join(' | ') : 'ninguna'}\n\n### Contenido final\n\n`;
  for (const [k, v] of textoActual(u)) if (v) md += `**${k}.**\n${quote(v)}\n\n`;
  md += `### Contenido anterior (HEAD)\n\n`;
  const ant = textoAnterior(u);
  if (!ant.length) md += '_Sin registro previo equivalente._\n\n';
  for (const [k, v] of ant) if (v) md += `**${k}.**\n${quote(v)}\n\n`;
  md += `### Fuentes\n\n${fuentes(u).join('\n') || '_Sin fuentes propias en la unidad._'}\n`;
  json.push({ id, origen: o, sha256: u.sha256, denegada: !!u.denied, problemas: u.problems, dependencias: u.deps, reconocimientos: u.acks });
});
writeFileSync(join(ROOT, 'research', 'e15', 'RESUMEN-16-UNIDADES.md'), md + '\n');
if (process.argv.includes('--json')) { mkdirSync(join(ROOT, 'research', 'e15', 'evidencia'), { recursive: true }); writeFileSync(join(ROOT, 'research', 'e15', 'evidencia', 'hashes-16-unidades.json'), JSON.stringify(json, null, 2) + '\n'); }
console.log(`✓ RESUMEN-16-UNIDADES.md (${md.length} caracteres)`);
