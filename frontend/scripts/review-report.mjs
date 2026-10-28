#!/usr/bin/env node
/**
 * Informe de REVISIÓN HUMANA (Fase 6P) → docs/revision/{index.html, unidades.csv, unidades.json}
 *
 * Reúne en una vista clara, para que el AUTOR revise y decida, todo lo que hoy está en la vista local de revisión:
 *   las escenas disponibles · los textos corregidos por 6L (antes y después) · las fuentes y sus alcances · las localizaciones y su precisión ·
 *   los acontecimientos secundarios · los recursos cartográficos y sus derechos · las exclusiones y los problemas pendientes.
 *
 * NO convierte ninguna decisión técnica en una aprobación histórica, editorial o jurídica: el informe solo muestra el estado técnico
 * («aprobable», «con problemas», «excluida sin remedio») y la planilla de decisión sale con las columnas del autor VACÍAS.
 * Nada de esto se publica ni forma parte de ningún bundle.
 *
 *   node scripts/review-report.mjs              escribe docs/revision/
 *   node scripts/review-report.mjs --stdout-units   imprime «id<TAB>tipo<TAB>sha256<TAB>título» (para escribir el registro de aprobaciones)
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { REQUIRED_SCOPES, buildInventory, defaultPaths, evaluate, loadReview, readLedgerFile } from './lib/publication.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = process.env.REVIEW_OUT ? resolve(process.env.REVIEW_OUT) : join(ROOT, 'docs', 'revision');
const paths = defaultPaths(ROOT);
const review = loadReview(paths.data);
const inv = buildInventory(review);
const { ledger } = readLedgerFile(paths.ledger);
const ev = evaluate(inv, ledger);

if (process.argv.includes('--stdout-units')) {
  for (const u of inv.units) console.log([u.id, u.kind, u.sha256, u.title].join('\t'));
  process.exit(0);
}

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const csvCell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
const status = (u) => (u.denied ? 'excluida_sin_remedio' : u.problems.length ? 'con_problemas' : u.acks.length || u.warnings.length ? 'aprobable_con_reconocimientos' : 'aprobable');
const STATUS_LABEL = { excluida_sin_remedio: 'Excluida (sin versión aprobable)', con_problemas: 'Con problemas pendientes', aprobable_con_reconocimientos: 'Aprobable, con reconocimientos', aprobable: 'Aprobable' };

/* ───────── Tablas de apoyo ───────── */
const corr = review.corrections;
const story = review.story;
const sceneOrig = Object.fromEntries(story.scenes.map((s) => [s.id, s]));
const pointUse = {};
for (const [sid, g] of Object.entries(review.camera.scenes)) for (const p of new Set([g.principal, ...(g.candidatos ?? []), ...(g.conjunto ?? [])].filter(Boolean))) (pointUse[p] ??= new Set()).add(`escena ${sid}`);
for (const [k, rec] of Object.entries(review.events.events)) for (const p of rec.cobertura?.localizaciones ?? []) (pointUse[p] ??= new Set()).add(`evento ${k}`);
const sourceUse = {};
for (const [k, rec] of Object.entries(review.events.events)) for (const r of rec.sources ?? []) (sourceUse[r.ref] ??= new Set()).add(k);
for (const l of review.events.lecturas) for (const p of l.paragraphs) for (const r of p.sources ?? []) (sourceUse[r.ref] ??= new Set()).add(`${l.id}/${p.id}`);
const cand6O = (() => {
  const text = readFileSync(join(ROOT, '..', 'research', 'ampliacion-concurso', '6O-fuentes-alternativas', 'fuentes-candidatas.csv'), 'utf8');
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (c !== '\r') cell += c;
  }
  const [head, ...body] = rows;
  head[0] = head[0].replace(/^﻿/, '');
  return body.filter((r) => r.length > 1).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
})();
const INCORPORADOS = { O04: 'Incorporado como documento de época consultable (solo vista de revisión; el archivo original se verifica por SHA-256).', O08: 'Incorporado como ficha de evidencia SIN ubicación en el mapa (la fuente no trae coordenadas ni polígono).' };
const WHY_NOT = {
  A: 'Clase A pero no seleccionado en esta fase.',
  B: 'Clase B: requiere trabajo cartográfico (georreferenciación/reconstrucción) y revisión antes de poder usarse; no se incorporó.',
  C: 'Clase C: el permiso para la integración prevista no quedó cerrado; NO se usa como material cartográfico publicable.',
  D: 'Clase D: uso descartado por identificación, fuente, precisión o mezcla temporal insuficientes; NO se usa.',
};

/* ───────── Planilla (CSV) y JSON de unidades ───────── */
const rows = inv.units.map((u) => ({
  id: u.id, tipo: u.kind, titulo: u.title, sha256: u.sha256, estado_tecnico: status(u),
  excluida_porque: u.denied ?? '', problemas: u.problems.join(' | '), reconocimientos_requeridos: u.acks.join(' | '), advertencias: u.warnings.join(' | '),
  alcances_requeridos: REQUIRED_SCOPES[u.kind].join(' + '), depende_de: u.deps.join(' | '),
  decision: '', responsable: '', fecha: '', notas: '',
}));
const head = Object.keys(rows[0]);
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, 'unidades.csv'), '﻿' + [head.join(','), ...rows.map((r) => head.map((h) => csvCell(r[h])).join(','))].join('\n') + '\n');
writeFileSync(join(OUT, 'unidades.json'), JSON.stringify({ generado: 'por scripts/review-report.mjs; no es una aprobación', unidades: rows }, null, 2) + '\n');

/* ───────── HTML ───────── */
const counts = Object.fromEntries(['aprobable', 'aprobable_con_reconocimientos', 'con_problemas', 'excluida_sin_remedio'].map((s) => [s, inv.units.filter((u) => status(u) === s).length]));
const byKind = (k) => inv.units.filter((u) => u.kind === k);
const badge = (u) => `<span class="b b--${status(u)}">${esc(STATUS_LABEL[status(u)])}</span>`;
const hash = (u) => `<code class="h" title="${u.sha256}">${u.sha256.slice(0, 16)}…</code>`;
const ul = (xs) => (xs.length ? `<ul>${xs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '');
const sceneRows = byKind('scene').map((u) => {
  const id = u.sceneId;
  const o = sceneOrig[id];
  const c = corr.scenes[id];
  const g = review.camera.scenes[id];
  const principal = g?.principal ? review.camera.points[g.principal] : null;
  const t = u.content.text;
  const changed = c?.propuesto ? ['title', 'date', 'lead', 'expand', 'comprehension'].filter((k) => JSON.stringify(k === 'date' ? c.propuesto.date : c.propuesto[k]) !== JSON.stringify(k === 'date' ? o.date : o[k])) : [];
  return `<details class="card" id="${esc(id)}"><summary><strong>${esc(id)}</strong> · ${esc(t?.title ?? o.title)} <span class="muted">${esc(t?.date?.display ?? o.date.display)}</span> ${badge(u)} ${c ? `<span class="b b--g${c.grupo}">6L grupo ${c.grupo}</span>` : ''}</summary>
  <p class="muted">Capítulo: ${esc(u.content.chapter.title)} · ${u.content.eventKeys.length} acontecimientos · lecturas: ${u.content.readings.length} · recursos: ${u.content.resources.join(', ') || '—'} · hash ${hash(u)}</p>
  ${u.denied ? `<p class="warn"><strong>Excluida:</strong> ${esc(u.denied)}</p>` : ''}
  ${c?.problema ? `<p class="warn"><strong>Problema señalado por 6L/6K:</strong> ${esc(c.problema)}</p>` : ''}
  ${u.content.cameraContext ? `<p class="muted"><strong>Encuadre contextual incluido en el hash:</strong> ${esc(JSON.stringify(u.content.cameraContext))}. El punto necesita aprobación independiente.</p>` : ''}
  <h4>Texto efectivo (6G/6L y ampliación 6Q-C)</h4>
  ${t ? `<p><strong>Lead.</strong> ${esc(t.lead)}</p><p><strong>Qué comprender.</strong> ${esc(t.comprehension)}</p><p><strong>Ampliación.</strong> ${esc(t.expand)}</p>${ul(t.protagonists)}<p class="muted"><strong>Mapa — evidencia:</strong> ${esc(t.map.evidence)} · <strong>precisión:</strong> ${esc(t.map.precision)} · <strong>cámara:</strong> ${esc(t.map.camera)}</p>` : '<p class="warn">Sin texto: 6L no redactó una sustitución para esta escena.</p>'}
  ${changed.length ? `<h4>Qué cambió 6L (${changed.join(', ')})</h4><div class="wrap"><table class="t"><tr><th>Campo</th><th>6G (antes)</th><th>6L (propuesto)</th></tr>${changed.map((k) => `<tr><td>${k}</td><td>${esc(k === 'date' ? o.date.display : o[k])}</td><td>${esc(k === 'date' ? c.propuesto.date.display : c.propuesto[k])}</td></tr>`).join('')}</table></div>` : '<p class="muted">6L no cambió el texto de esta escena.</p>'}
  <h4>Localización</h4>
  <p>${g ? `Clase <strong>${esc(g.clase)}</strong> · modo ${esc(g.modo)} · destino principal: ${principal ? `${esc(principal.name)} (${esc(principal.precision)}, error ${principal.errorMetros ?? 'no certificado'})` : '<em>ninguno (vista general)</em>'}` : 'Sin destino.'}</p>
  ${u.acks.length ? `<p><strong>Reconocimientos requeridos para aprobarla:</strong> ${u.acks.map((a) => `<code>${esc(a)}</code>`).join(' ')}</p>` : ''}
  ${u.warnings.length ? `<h4>Advertencias</h4>${ul(u.warnings)}` : ''}
  </details>`;
}).join('\n');

const eventRows = byKind('event').map((u) => {
  const r = u.content.record;
  const cov = r.cobertura;
  return `<tr class="s-${status(u)}"><td><code>${esc(u.id.slice(6))}</code></td><td>${esc(u.title)}</td><td>${esc(u.content.correccion6L?.date ?? r.date)}</td><td>${esc(r.state)}</td>
  <td>${(() => { const sc = Object.entries(review.events.sceneEvents).filter(([, ks]) => ks.includes(r.key)).map(([s]) => s); return esc(sc.join(', ') || '—'); })()}</td>
  <td>${esc(cov ? `${cov.clase}${cov.localizaciones?.length ? ': ' + cov.localizaciones.join(', ') : ''}` : '—')}</td>
  <td>${(r.sources ?? []).length}</td><td>${badge(u)}${u.denied ? `<br><span class="muted">${esc(u.denied)}</span>` : ''}${u.problems.length ? `<br><span class="muted">${esc(u.problems.join('; '))}</span>` : ''}${u.acks.length ? `<br><span class="muted">reconoce: ${esc(u.acks.join(', '))}</span>` : ''}</td><td>${hash(u)}</td></tr>`;
}).join('\n');
const childRows = byKind('child').map((u) => `<tr><td><code>${esc(u.id.slice(6))}</code></td><td>${esc(u.title)}</td><td>${esc(u.content.child.date)}</td><td>${esc(u.content.child.state)}</td><td>${badge(u)}</td><td>${hash(u)}</td></tr>`).join('\n');
const otherRows = [...byKind('symbol'), ...byKind('cultural'), ...byKind('paragraph')].map((u) => `<tr><td><code>${esc(u.id)}</code></td><td>${esc(u.title)}</td><td>${badge(u)}${u.problems.length ? `<br><span class="muted">${esc(u.problems.join('; '))}</span>` : ''}</td><td>${hash(u)}</td></tr>`).join('\n');

const sourceRows = Object.entries(review.events.fuentes).sort(([a], [b]) => a.localeCompare(b)).map(([ref, s]) => `<tr class="${s.malformed || s.missing ? 's-con_problemas' : ''}"><td><code>${esc(ref)}</code></td><td>${esc(s.title ?? '(ficha desalineada)')}</td><td>${esc(s.author ?? '')}</td><td>${esc(s.lectura ?? '')}</td><td>${esc(s.licencia ?? '')}</td><td>${esc(s.cautela ?? '')}</td><td>${s.malformed ? '<span class="b b--con_problemas">ficha desalineada</span>' : s.missing ? '<span class="b b--con_problemas">ausente</span>' : ''}</td><td>${(sourceUse[ref]?.size ?? 0)}</td></tr>`).join('\n');

const pointRows = byKind('point').map((u) => { const p = u.content; return `<tr><td><code>${esc(p.id)}</code></td><td>${esc(p.name)}</td><td>${esc(p.clase)}</td><td>${esc(p.precision)} · ${esc(p.metodo)} · confianza ${esc(p.confianza)} · error ${p.errorMetros ?? 'no certificado'}</td><td>${esc(p.licencia)} — ${esc(p.atribucion)}</td><td>${esc(p.justificacion)}</td><td>${esc([...(pointUse[p.id] ?? [])].slice(0, 8).join(', ') || '—')}</td><td>${hash(u)}</td></tr>`; }).join('\n');
const decisionRows = review.camera.decisiones.map((d) => `<tr><td><code>${esc(d.id)}</code></td><td>${esc(d.prioridad)}</td><td>${esc(d.escena)}</td><td>${esc(d.hallazgo)}</td><td>${esc(d.decisionPropuesta)}</td><td>${d.bloqueaPublicacion ? 'bloquea' : ''} · ${esc(d.estado)}</td></tr>`).join('\n');

const resourceRows = byKind('resource').map((u) => { const r = u.content; return `<details class="card" id="${esc(u.id)}"><summary><strong>${esc(r.titulo)}</strong> ${badge(u)} <span class="b">6O clase ${esc(r.clase6O)}</span></summary>
  <p class="muted">${esc(r.autoria)} · ${esc(r.fecha)} · escenas: ${esc(r.escenas.join(', '))} · hash ${hash(u)}</p>
  <p>${esc(r.explicacion)}</p>${r.ubicacion ? `<p class="warn"><strong>Sin ubicación en el mapa.</strong> ${esc(r.ubicacion.motivo)}</p>` : ''}
  <h4>Qué no es</h4>${ul(r.limites)}
  <h4>Derechos</h4><p>${esc(r.derechos.estado)}. Atribución sugerida: ${esc(r.derechos.sugerencia)} Alcance: ${esc(r.derechos.alcance)}</p>
  ${r.archivo ? `<p class="muted">Archivo: ${esc(r.archivo.path)} · ${(r.archivo.bytes / 1048576).toFixed(1)} MiB · ${r.archivo.ancho}×${r.archivo.alto} · SHA-256 <code>${esc(r.archivo.sha256)}</code></p>` : ''}
  </details>`; }).join('\n');
const candRows = cand6O.map((c) => `<tr><td><code>${esc(c.id)}</code></td><td>${esc(c.clase)}</td><td>${esc(c.titulo)}</td><td>${esc(c.licencia_estado)}</td><td>${esc(INCORPORADOS[c.id] ?? WHY_NOT[c.clase])}</td></tr>`).join('\n');
const componentRows = byKind('component').map((u) => `<tr><td><code>${esc(u.id)}</code></td><td>${esc(u.title)}</td><td>${u.componentFiles.length} archivos</td><td>${esc(u.content.rights)}</td><td>${badge(u)}</td><td>${hash(u)}</td></tr>`).join('\n');

const epilogueCards = byKind('epilogue').map((u) => `<details class="card" id="${esc(u.id)}" open><summary><strong>El recorrido continúa</strong> · epílogo ${badge(u)} · hash ${hash(u)}</summary>
  <p class="muted">Identificador ${esc(u.content.id)} · fecha ${esc(String(u.content.year))} · sin geometría ni estado territorial · alcances: ${esc(REQUIRED_SCOPES.epilogue.join(' + '))} · reconocimiento requerido: ${esc(u.acks.join(', '))}</p>
  <h4>${esc(u.content.kicker)} · ${esc(String(u.content.year))}</h4><h3>${esc(u.content.title)}</h3>${u.content.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}${ul(u.problems)}${ul(u.warnings)}</details>`).join('') || '<p class="muted">Sin epílogo.</p>';
const symbolCards = byKind('symbolcard').map((u) => { const { symbol: sy, asset: a } = u.content; return `<details class="card" id="${esc(u.id)}"><summary><strong>${esc(sy.name)}</strong> ${badge(u)} <span class="muted">${esc(sy.period.label)}</span> · hash ${hash(u)}</summary>
  <p>${esc(sy.context)}</p>${ul(sy.warnings)}
  <p class="muted">Se ofrece en: ${sy.placements.map((p) => esc(`${p.sceneId} · ${p.kind === 'event' ? 'acontecimiento ' + p.targetId : 'documento ' + p.targetId} · ${p.date}${p.intent === 'documentary-comparison' ? ' · comparación documental' : ''}`)).join('; ')}</p>
  ${a ? `<p><strong>Imagen:</strong> ${esc(a.representationLabel)} (${esc(a.representationDate)}). Autoría: ${esc(a.author)}. Licencia: <a href="${esc(a.licenseUrl)}">${esc(a.license)}</a>. <a href="${esc(a.pageUrl)}">Ficha del archivo</a>. Cambios: ${esc(a.changes)} Archivo ${esc(a.file)} · ${a.bytes} bytes · sha256 ${esc(a.sha256.slice(0, 16))}…</p>` : '<p><strong>Sin imagen incorporada:</strong> ' + esc(sy.referenceOnlyReason ?? '') + '</p>'}
  <p class="muted">Alcances: ${esc(REQUIRED_SCOPES.symbolcard.join(' + '))} · reconocimientos requeridos: ${esc(u.acks.join(', '))} · depende de: ${esc(u.deps.join(', '))}</p>${ul(u.problems)}${ul(u.warnings)}</details>`; }).join('') || '<p class="muted">Sin fichas conectadas.</p>';
const unconnectedRows = (review.symbols?.symbols ?? []).filter((x) => !(x.placements ?? []).length).map((x) => `<tr><td>${esc(x.id)}</td><td>${esc(x.name)}</td><td>${esc(x.connectionNote ?? '')}${x.assetId && review.symbols.assets.find((a) => a.id === x.assetId)?.restriction ? ' ' + esc(review.symbols.assets.find((a) => a.id === x.assetId).restriction.note) : ''}</td></tr>`).join('');
const placeRows = byKind('place').map((u) => { const pl = u.content.place; return `<details class="card" id="${esc(u.id)}"><summary><strong>${esc(pl.title)}</strong> ${badge(u)} <span class="muted">${esc(pl.interval.label)}</span></summary>
  <p class="muted">Escenas: ${esc(pl.sceneIds.join(', '))} · hash ${hash(u)} · encuadre: ayuda de navegación (centro ${esc(pl.view?.center.join(', '))}, radio ${pl.view?.radiusDeg}°)</p>
  <h4>Hipótesis</h4>${ul(pl.hypotheses.map((h) => `${h.name} — ${h.kind.replace(/_/g, ' ')}, ${h.status}. ${h.precision}`))}
  <h4>Referencias de hoy (no son el sitio histórico)</h4>${ul(pl.references.map((r) => `${r.name} (${r.coordinates.join(', ')}) — ${r.precision} ${r.warning}`))}
  ${u.problems.length ? `<h4>Problemas pendientes</h4>${ul(u.problems)}` : ''}${u.acks.length ? `<p><strong>Reconocimientos requeridos:</strong> ${u.acks.map((a) => `<code>${esc(a)}</code>`).join(' ')}</p>` : ''}${u.warnings.length ? `<h4>Advertencias</h4>${ul(u.warnings)}` : ''}
  </details>`; }).join('\n');

const blockers = ev.blockers.map((b) => `<li>${esc(b)}</li>`).join('');
const pendientes = [
  ['s13 excluida', '6L la mantiene excluida de toda propuesta pública (grupo C) y no redactó una sustitución: no hay una versión aprobable.'],
  ['4 escenas pendientes (6L grupo B)', 's01, s05, s15 y s18: el texto es un borrador para discutir; aprobarlas exige reconocer «6L:pendiente».'],
  ['Chips del grupo C y retenidos', '6D:h32-conquista, 6E:p1983 y ret:ley-947-1878 (grupo C); ret:ley-947-1878, ret:ley-14037-1951 y ret:ley-23775-1990 son retenidos de 5D: sin versión aprobable.'],
  [`${inv.units.filter((u) => u.kind === 'event' && u.problems.length).length} acontecimientos y ${inv.units.filter((u) => u.kind === 'paragraph' && u.problems.length).length} párrafos con problemas bibliográficos`, 'E9-D reparó S04/S06/S10/S14 y Morales; E10 reparó la delimitación de S19–S22. Esas cuatro siguen siendo informes internos, no bibliografía pública. S47 sigue siendo una remisión sin ficha pública utilizable. Consultar los problemas actuales por unidad.'],
  ['Decisiones humanas de 6I', 'Al aprobar una escena el autor debe revisar y reconocer expresamente las decisiones globales y particulares que aparecen en esa unidad (reconoce: 6I:REV-…). Reconocerlas no subsana derechos o fuentes pendientes.'],
  ['Prototipo de manchas de pueblos', 'Sin respaldo documental: solo vista local de revisión; excluido de toda compilación pública (no se retira por la presencia colonial ni representa a ningún pueblo).'],
  ['Jurisdicciones y fronteras de época', 'E1–E5 resuelven estados y atribuciones sobre reconstrucciones censales retrospectivas, con sus fechas, reservas y componentes independientes. Los documentos IGN se consultan solo en desarrollo desde un archivo privado externo; no forman parte de la publicación. La capa provisional de 1884 sigue excluida.'],
  ['Georef (geometría provincial)', 'No integrado: licencia/sublicencia IGN→Georef sin confirmar y problemas de geometría (5G).'],
  ['Derechos y cesión', 'Revisar por componente con las bases del concurso y la versión final exacta (6L). Ningún certificado jurídico se emite aquí.'],
];

const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Revisión humana — Un territorio en el tiempo</title>
<style>
:root{--ink:#1c2a33;--soft:#46555e;--bg:#f6f1e3;--card:#fffdf6;--line:#cfc4a6;--gold:#8a5a00;--warn:#8a3b12;--ok:#1f6a3a}
@media (prefers-color-scheme:dark){:root{--ink:#ece6d2;--soft:#b3bec0;--bg:#0c1520;--card:#101d2b;--line:#2c3e50;--gold:#e6c477;--warn:#f0a77c;--ok:#7ccd9b}}
*{box-sizing:border-box}body{margin:0;font:16px/1.5 system-ui,sans-serif;background:var(--bg);color:var(--ink)}
header,main{max-width:1180px;margin:0 auto;padding:1rem}h1{font-size:1.6rem;margin:.2rem 0}h2{margin:2rem 0 .6rem;border-bottom:2px solid var(--line);padding-bottom:.2rem}h4{margin:.8rem 0 .2rem}
nav{display:flex;flex-wrap:wrap;gap:.4rem .8rem}nav a{margin:0}.muted{color:var(--soft);font-size:.9rem}.warn{color:var(--warn)}code{font:0.85rem ui-monospace,monospace;overflow-wrap:anywhere}.h{color:var(--soft)}
pre{white-space:pre-wrap;overflow-wrap:anywhere}
.card{background:var(--card);border:1px solid var(--line);margin:.4rem 0;padding:.4rem .8rem}summary{cursor:pointer}
.t{border-collapse:collapse;width:100%;font-size:.88rem}.t th,.t td{border:1px solid var(--line);padding:.25rem .4rem;vertical-align:top;text-align:left}.t th{background:var(--card)}
.b{display:inline-block;padding:0 .4rem;border:1px solid var(--line);border-radius:3px;font-size:.78rem;margin-left:.2rem}.b--aprobable{color:var(--ok)}.b--con_problemas,.b--excluida_sin_remedio{color:var(--warn);font-weight:600}.b--gB{color:var(--gold)}.b--gC{color:var(--warn)}
.s-con_problemas td,.s-excluida_sin_remedio td{background:rgba(190,80,30,.07)}
.box{border-left:4px solid var(--warn);background:var(--card);padding:.5rem .9rem;margin:.6rem 0}.tools{margin:.6rem 0}input[type=search]{padding:.4rem;min-width:18rem}
.wrap{overflow-x:auto}
</style></head><body>
<header>
<h1>Revisión humana — Un territorio en el tiempo</h1>
<p class="muted">Vista de revisión local: <strong>nada de lo que figura aquí está aprobado ni es publicable</strong>. «Aprobable» significa solo que técnicamente no tiene un impedimento: la aprobación es una decisión del autor, por unidad y sobre su versión exacta (hash), que se registra en <code>content/aprobaciones.json</code>. Este informe no es parte de ningún bundle.</p>
<nav><a href="#resumen">Resumen</a><a href="#escenas">Escenas</a><a href="#eventos">Acontecimientos</a><a href="#fuentes">Fuentes</a><a href="#lugares">Localizaciones</a><a href="#recursos">Recursos y derechos</a><a href="#pendientes">Exclusiones y pendientes</a><a href="#como">Cómo aprobar</a></nav>
</header>
<main>
<h2 id="resumen">Resumen</h2>
<div class="box"><p><strong>La compilación pública está ${ev.ok ? 'habilitada' : 'BLOQUEADA'}.</strong> ${ev.ok ? '' : 'Qué falta:'}</p>${ev.ok ? '' : `<ul>${blockers}</ul>`}</div>
<p>${inv.units.length} unidades revisables: <strong>${counts.aprobable}</strong> aprobables sin reconocimientos · <strong>${counts.aprobable_con_reconocimientos}</strong> aprobables con reconocimientos (decisiones 6I, borradores 6L, estados condicionados) · <strong>${counts.con_problemas}</strong> con problemas pendientes · <strong>${counts.excluida_sin_remedio}</strong> excluidas sin versión aprobable. Aprobadas por el autor hasta hoy: <strong>${ev.approved.size}</strong>.</p>
<div class="wrap"><table class="t"><tr><th>Tipo</th><th>Total</th><th>Aprobables</th><th>Con problemas</th><th>Excluidas</th></tr>
${Object.keys(REQUIRED_SCOPES).map((k) => `<tr><td>${k}</td><td>${byKind(k).length}</td><td>${byKind(k).filter((u) => !u.denied && !u.problems.length).length}</td><td>${byKind(k).filter((u) => u.problems.length).length}</td><td>${byKind(k).filter((u) => u.denied).length}</td></tr>`).join('')}</table></div>

<h2 id="escenas">Las ${byKind('scene').length} escenas (texto efectivo y revisiones)</h2>
<div class="tools"><input type="search" id="q" placeholder="Filtrar escenas por id o título…" aria-label="Filtrar escenas"></div>
<div id="scenes">${sceneRows}</div>

<h2 id="eventos">Acontecimientos (${byKind('event').length}) y episodios hijos (${byKind('child').length})</h2>
<p class="muted">«estado» es el estado de certeza de la investigación de origen: <em>no es una aprobación</em>. Los acontecimientos con una ficha de fuente desalineada no se pueden aprobar hasta resolverla.</p>
<div class="wrap"><table class="t"><tr><th>Clave</th><th>Título</th><th>Fecha</th><th>Estado</th><th>Escenas</th><th>Localización (6I)</th><th>Fuentes</th><th>Estado técnico</th><th>Hash</th></tr>${eventRows}</table></div>
<h3>Detalle documental 6R/6S incluido en los hashes</h3>
<p>Entidades, relaciones, expediciones, precisiones y reservas pertenecen a la unidad del acontecimiento. La aprobación de una escena no los aprueba. El inventario conserva cero decisiones humanas concedidas por esta integración.</p>
${byKind('event').filter(u => u.content.record.history).map(u => `<details class="card"><summary>${esc(u.id)} · ${esc(u.title)} ${badge(u)}</summary><pre>${esc(JSON.stringify(u.content, null, 2))}</pre></details>`).join('')}
<h3>Episodios hijos</h3><div class="wrap"><table class="t"><tr><th>Id</th><th>Título</th><th>Fecha</th><th>Estado</th><th>Estado técnico</th><th>Hash</th></tr>${childRows}</table></div>
<h3>Símbolos, campeones y párrafos de lectura</h3><div class="wrap"><table class="t"><tr><th>Id</th><th>Título</th><th>Estado técnico</th><th>Hash</th></tr>${otherRows}</table></div>

<h2 id="fuentes">Fuentes y sus alcances (${Object.keys(review.events.fuentes).length})</h2>
<p class="muted">«Lectura» dice qué se leyó realmente de cada fuente (no toda fuente se leyó completa). La licencia es la declarada en la ficha de origen; citar no equivale a reproducir.</p>
<div class="wrap"><table class="t"><tr><th>Ref.</th><th>Título</th><th>Autoría</th><th>Lectura</th><th>Licencia / derechos</th><th>Cautela</th><th>Ficha</th><th>Usos</th></tr>${sourceRows}</table></div>

<h2 id="lugares">Localizaciones y su precisión (36 puntos de cámara)</h2>
<p class="muted">Ningún punto es un marcador de acontecimiento: orientan la cámara. Una ciudad actual no es el sitio histórico; una región aproximada no es un territorio.</p>
<div class="wrap"><table class="t"><tr><th>Id</th><th>Nombre</th><th>Clase</th><th>Precisión y método</th><th>Licencia y atribución</th><th>Justificación</th><th>Usos</th><th>Hash</th></tr>${pointRows}</table></div>
<h3>Decisiones humanas de 6I (36, todas pendientes y bloqueantes)</h3>
<div class="wrap"><table class="t"><tr><th>Id</th><th>Prior.</th><th>Escena</th><th>Hallazgo</th><th>Decisión propuesta (no aplicada)</th><th>Estado</th></tr>${decisionRows}</table></div>

<h2 id="localizaciones">Localizaciones históricas (7B-1: ${byKind('place').length} lugares)</h2>
<p class="muted">Hipótesis con fuentes, licencias e incertidumbres, y referencias de hoy aparte. Cada lugar se aprueba por separado y exige reconocer sus hipótesis en disputa y lo pendiente.</p>
${placeRows || '<p class="muted">Sin localizaciones.</p>'}
<h2 id="epilogo-simbolos">Epílogo y fichas de símbolos (E8-I)</h2>
<p class="muted">El texto del epílogo y cada ficha de símbolo son unidades que se aprueban por separado, sobre su versión exacta (hash). Un texto o ficha sin aprobación no existe en la compilación pública: ni como archivo, ni en el manifiesto, ni en el código. Las fichas sin colocación en una escena quedan en el catálogo de investigación y no son aprobables.</p>
${epilogueCards}
<h3>Fichas conectadas a una escena</h3>
${symbolCards}
<h3>Fichas de investigación sin conexión (no aprobables)</h3>
<div class="wrap"><table class="t"><tr><th>Id</th><th>Nombre</th><th>Por qué no se conecta</th></tr>${unconnectedRows}</table></div>
<h2 id="recursos">Recursos cartográficos y derechos</h2>
<h3>Recursos de 6O incorporados a la vista local</h3>${resourceRows}
<h3>Los 19 candidatos evaluados por 6O</h3>
<div class="wrap"><table class="t"><tr><th>Id</th><th>Clase</th><th>Recurso</th><th>Licencia (estado)</th><th>Decisión en esta fase</th></tr>${candRows}</table></div>
<h3>Componentes cartográficos y de datos (se aprueban enteros)</h3>
<div class="wrap"><table class="t"><tr><th>Id</th><th>Qué es</th><th>Archivos</th><th>Derechos</th><th>Estado técnico</th><th>Hash</th></tr>${componentRows}</table></div>
<p class="muted">Tipografía Cormorant Garamond (SIL OFL 1.1), incluida en el bundle como recurso del código. Lugares: Servicio Georef y GeoNames (CC BY 4.0), OpenStreetMap (ODbL). El mapa no se generó con inteligencia artificial.</p>

<h2 id="pendientes">Exclusiones y problemas pendientes</h2>
<div class="wrap"><table class="t"><tr><th>Tema</th><th>Detalle</th></tr>${pendientes.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</table></div>

<h2 id="como">Cómo aprobar (decisión del autor)</h2>
<ol>
<li>Revisá este informe y <code>unidades.csv</code> (la planilla trae sus columnas de decisión vacías).</li>
<li>Para cada unidad que apruebes, agregá una entrada a <code>content/aprobaciones.json</code>: <code>{ "unidad": "scene:s02", "sha256": "&lt;hash exacto&gt;", "alcance": { "editorial": true, "historico": true, "derechos": true, "publicacion": true }, "aprobadoPor": "…", "fecha": "AAAA-MM-DD", "reconoce": [ "6I:REV-s02" ] }</code>. Los alcances requeridos por tipo: ${Object.entries(REQUIRED_SCOPES).map(([k, v]) => `${k}: ${v.join('+')}`).join(' · ')}.</li>
<li>Escribí también la <code>declaracionPublica</code> (el texto de alcance que acompañará a la compilación).</li>
<li><code>npm run publish:check</code> evalúa el registro y dice qué falta; <code>npm run build:public</code> compone únicamente lo aprobado y exige los mínimos técnicos. Esos mínimos permiten un subconjunto: para este atlas hay que comprobar además la cobertura completa de las 303 unidades, las 54 escenas, diez censos, evolución territorial, fichas y epílogo. Si cambia el contenido de una unidad, su hash cambia y debe aprobarse de nuevo.</li>
</ol>
</main>
<script>
const q=document.getElementById('q');q&&q.addEventListener('input',()=>{const t=q.value.toLowerCase();document.querySelectorAll('#scenes details').forEach(d=>{d.style.display=d.textContent.toLowerCase().includes(t)?'':'none'})});
</script>
</body></html>
`;
writeFileSync(join(OUT, 'index.html'), html.replace(/[ \t]+$/gm, ''));
console.log(`✓ Informe de revisión en docs/revision/: index.html (${(html.length / 1024).toFixed(0)} KiB), unidades.csv y unidades.json — ${inv.units.length} unidades; aprobadas por el autor: ${ev.approved.size}; compilación pública ${ev.ok ? 'habilitada' : 'BLOQUEADA'}.`);
if (!existsSync(join(OUT, 'index.html'))) process.exit(1);
