#!/usr/bin/env node
/**
 * Recursos históricos de 6O incorporados SOLO a la vista local de revisión (Fase 6P) → public/data/recursos/
 *
 * Lee (solo lectura) `research/ampliacion-concurso/6O-fuentes-alternativas` y deja:
 *   · colton-1855.jpg  — el archivo ORIGINAL de la lámina Colton 1855 (copia byte a byte; se comprueba su SHA-256 contra el manifiesto de 6O
 *                        y su SHA-1 contra la respuesta de la API de Commons). Se consulta como DOCUMENTO DE ÉPOCA: no se georreferencia
 *                        ni se convierten sus líneas en geometrías.
 *   · catalogo.json   — ficha del documento y la ficha de evidencia de Aguadita (SIN ubicación en el mapa: 6O no entrega coordenadas ni
 *                        polígono y no se inventan).
 *
 * Reglas (se verifican; el script falla si no se cumplen):
 *   · Solo se incorporan recursos de clase A (uso documental) o B con evidencia sin geometría (Aguadita); nunca C ni D.
 *   · Todo recurso sigue publicable=false y con revisión pendiente: «A» o «B» es un resultado de investigación, no una aprobación.
 *   · Ninguna coordenada en el catálogo; ninguna georreferenciación.
 *   · La compilación pública NO incluye estos archivos salvo que el autor apruebe cada recurso (ver scripts/publish.mjs).
 * Determinista. `--check` verifica que lo publicado coincide con lo que se generaría.
 */
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const RES = resolve(ROOT, '..', 'research', 'ampliacion-concurso', '6O-fuentes-alternativas');
const OUT = join(ROOT, 'public', 'data', 'recursos');
const CHECK = process.argv.includes('--check');
const fail = (m) => { console.error('✗ ' + m); process.exit(1); };
const stable = (o) => JSON.stringify(o, null, 2) + '\n';
const rj = (...p) => JSON.parse(readFileSync(join(RES, ...p), 'utf8'));
const shaOf = (buf, alg = 'sha256') => createHash(alg).update(buf).digest('hex');

/* ── Entradas de 6O ── */
const csvText = readFileSync(join(RES, 'fuentes-candidatas.csv'), 'utf8');
function parseCsv(text) {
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
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows;
  head[0] = head[0].replace(/^﻿/, '');
  return body.filter((r) => r.length > 1).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}
const cand = Object.fromEntries(parseCsv(csvText).map((r) => [r.id, r]));
const summary = rj('resumen-candidatos.json');
const manifest = rj('evidencias', 'manifest-sha256.json');
const commons5 = rj('evidencias', 'commons-5.json');
const zenodo = rj('evidencias', 'aguadita-zenodo.json');

/* ── Colton 1855 (O04) ── */
const o04 = cand.O04;
if (!o04 || o04.clase !== 'A') fail('6O: O04 (Colton) debe seguir clasificado A como facsímil documental.');
const coltonPath = join(RES, 'evidencias', 'colton-1855-original.jpg');
const coltonBuf = readFileSync(coltonPath);
const entry = manifest.find((m) => m.archivo === 'colton-1855-original.jpg');
if (!entry || shaOf(coltonBuf) !== entry.sha256 || coltonBuf.length !== entry.bytes) fail('El original de Colton no coincide con el SHA-256 del manifiesto de 6O.');
const info = Object.values(commons5.query.pages)[0].imageinfo[0];
if (shaOf(coltonBuf, 'sha1') !== info.sha1 || coltonBuf.length !== info.size) fail('El original de Colton no coincide con el SHA-1 / tamaño de la API de Commons.');

/* ── Aguadita (O08): sin coordenadas en la fuente ── */
const o08 = cand.O08;
if (!o08 || o08.clase !== 'B') fail('6O: O08 (Aguadita) debe seguir clasificado B.');
if (!/CC.?BY/i.test(String(zenodo.metadata?.license?.id ?? zenodo.metadata?.license ?? '') + o08.licencia_estado)) fail('Aguadita: se esperaba licencia CC BY 4.0 declarada en 6O.');
const aguaditaTxt = readFileSync(join(RES, 'evidencias', 'aguadita.txt'), 'utf8');
// Comprobación honesta: el texto del artículo no trae coordenadas geográficas (grados decimales, UTM o POSGAR); por eso NO se ubica en el mapa.
const hasCoords = /-?\d{2}[.,]\d{3,}\s*°?\s*[SW]|\b[SW]\s*\d{2}°|\bUTM\b|\bPOSGAR\b|\bWGS\s*84\b/i.test(aguaditaTxt);
if (hasCoords) fail('El texto de Aguadita parece traer coordenadas: revisar a mano antes de decidir si se representa un sitio (no se hace automáticamente).');

const notC = Object.values(cand).filter((c) => c.clase === 'C' || c.clase === 'D').map((c) => c.id);
const incorporados = ['O04', 'O08'];
if (incorporados.some((id) => notC.includes(id))) fail('Un recurso C/D no puede incorporarse.');

const out = {
  schemaVersion: 1,
  status: 'recursos_en_revision_local',
  publicable: false,
  publicationApproved: false,
  note: 'Generado por scripts/build-resources.mjs desde research/ampliacion-concurso/6O-fuentes-alternativas. No editar a mano. Solo vista local de revisión: la compilación pública no incluye ningún recurso sin aprobación del autor. La clase A/B de 6O es un resultado de investigación, NO una aprobación editorial, histórica ni jurídica.',
  source: 'research/ampliacion-concurso/6O-fuentes-alternativas',
  inputsSha256: {
    'fuentes-candidatas.csv': shaOf(readFileSync(join(RES, 'fuentes-candidatas.csv'))),
    'evidencias/manifest-sha256.json': shaOf(readFileSync(join(RES, 'evidencias', 'manifest-sha256.json'))),
    'evidencias/colton-1855-original.jpg': entry.sha256,
    'evidencias/aguadita-zenodo.json': shaOf(readFileSync(join(RES, 'evidencias', 'aguadita-zenodo.json'))),
  },
  counts: { evaluados6O: summary.total, clases6O: summary.clases, incorporados: incorporados.length, descartadosCoD: notC.length },
  recursos: [
    {
      id: 'colton-1855',
      origen6O: 'O04',
      clase6O: 'A',
      tipo: 'facsimil',
      titulo: 'Argentine Republic, Chili, Uruguay and Paraguay (Colton, 1855)',
      autoria: 'J. H. Colton; publicado en G. W. Colton, Colton\'s Atlas of the World, vol. 1 (Nueva York, 1855), lámina 62',
      fecha: '1855',
      escenas: ['s11'],
      archivo: { path: 'colton-1855.jpg', bytes: coltonBuf.length, sha256: entry.sha256, sha1Commons: info.sha1, ancho: info.width, alto: info.height, tipo: 'image/jpeg' },
      uso: 'documento_de_epoca_consultable',
      explicacion:
        'Facsímil de un mapa estadounidense de 1855. Muestra cómo representaba ese cartógrafo la región: sus colores, nombres y líneas son LA REPRESENTACIÓN DE SU AUTOR, no una frontera verificada ni una prueba de control efectivo. Una misma representación nacional aparece sin distinguir con claridad la situación institucional de Buenos Aires: no sirve como prueba única del Estado de Buenos Aires ni de la Confederación. Sus rótulos sobre pueblos indígenas son lenguaje de la época y de su autor, no una descripción de esos pueblos ni de su territorio.',
      limites: [
        'No se georreferencia ni se superpone al mapa actual; sus líneas no se convierten en geometrías.',
        'No es fuente única de fronteras ni de jurisdicciones; el color no demuestra control.',
        'El error de posición del grabado no está medido.',
        'Es posterior al intervalo de la escena (1831–1853): se ofrece como documento de época próximo, no como ilustración de un año de la escena.',
        'Los rótulos del mapa son del autor y de su época; requieren lectura crítica.',
      ],
      derechos: {
        estado: 'Dominio público declarado individualmente en Wikimedia Commons (PD-Art / PD-old-auto-expired; autor fallecido en 1893; marca de dominio público)',
        escaneo: 'Escaneo aportado por Geographicus Rare Antique Maps a Wikimedia Commons',
        url: o04.url_derechos,
        atribucionRequerida: false,
        sugerencia: 'Citar autor, obra, escaneo (Geographicus vía Wikimedia Commons) y la URL de la ficha.',
        alcance: 'Solo este archivo individual. Una declaración de dominio público es una declaración, no una licencia concedida; la revisión jurídica y la cesión por componente siguen pendientes.',
      },
      fuente: { url: o04.url_original, consulta: o04.fecha_consulta, evidencia: 'commons-5.json; colton-1855-original.jpg (SHA-256 y SHA-1 cotejados)' },
      revisionPendiente: ['editorial', 'historica', 'derechos', 'publicacion'],
      review: { editorial: 'pending', historical: 'pending', rights: 'pending', publication: 'not_approved' },
    },
    {
      id: 'aguadita',
      origen6O: 'O08',
      clase6O: 'B',
      tipo: 'ficha_evidencia',
      titulo: 'Aguadita: asentamiento agrícola en el río Luracatao (valle Calchaquí central, Salta)',
      autoria: 'M. Sprovieri y D. Rampa, «Nuevos aportes sobre el asentamiento agrícola Aguadita», Fragmentos del Pasado 8 (2023), pp. 13–26',
      fecha: 'Ocupación material predominante del período Tardío (900–1450 d. C.); indicios anteriores y posible época inka',
      escenas: ['s01'],
      archivo: null,
      ubicacion: {
        enMapa: false,
        motivo: 'La fuente describe el sitio como un asentamiento de unas 15 hectáreas en el tramo inferior del río Luracatao (valle Calchaquí central, Salta), pero no entrega coordenadas, polígono ni precisión geodésica verificados, y 6O no encontró un archivo GIS. No se ubica en el mapa: ubicarlo exigiría inventar una coordenada.',
        superficieDescrita: '15 hectáreas (cifra de la fuente; no se convierte en un radio de presencia)',
      },
      uso: 'ficha_de_evidencia_arqueologica',
      explicacion:
        'Evidencia arqueológica de un asentamiento agrícola con muros de piedra, reconocido por prospección y recolecciones de superficie. Sirve como ejemplo localizado y fechado de ocupación en el valle; NO permite atribuirle por sí sola una identidad étnica, una autonomía política ni el control de todos los valles, ni dibujar una región indígena.',
      limites: [
        'Sin coordenadas ni polígono: no tiene marcador ni área en el mapa.',
        'No se amplía a una región ni a una «zona de presencia» sin evidencia adicional y revisión especializada y de las comunidades pertinentes.',
        'La figura 2 usa una imagen satelital de Google Earth y la figura 3 requiere inventario de componentes: no se reproduce ninguna figura.',
        'El número del volumen se rotula 2023, aunque su portada da aceptación en enero de 2024; se registran ambas fechas.',
      ],
      derechos: {
        estado: 'CC BY 4.0 en el depósito de Zenodo (aporte original del artículo)',
        escaneo: null,
        url: o08.url_derechos,
        atribucionRequerida: true,
        sugerencia: 'Atribuir a Sprovieri y Rampa, Fragmentos del Pasado 8, vía Zenodo (DOI 10.5281/zenodo.13285470), indicando cambios si se resume o traduce.',
        alcance: 'Cubre el aporte original; no cubre figuras ni fondos de terceros (Google Earth). Solo se usa un resumen propio con cita; no se copian figuras.',
      },
      fuente: { url: o08.url_original, consulta: o08.fecha_consulta, evidencia: 'aguadita-zenodo.json; aguadita.pdf (MD5 cotejado con el depósito)' },
      revisionPendiente: ['editorial', 'historica', 'derechos', 'publicacion'],
      review: { editorial: 'pending', historical: 'pending', rights: 'pending', publication: 'not_approved' },
    },
  ],
};
if (/"coordinates"|"lat"|"lon"|"latitude"|"longitude"/i.test(JSON.stringify(out))) fail('El catálogo de recursos no admite coordenadas.');

if (CHECK) {
  const p = join(OUT, 'catalogo.json');
  const img = join(OUT, 'colton-1855.jpg');
  if (!existsSync(p) || readFileSync(p, 'utf8') !== stable(out)) fail('public/data/recursos/catalogo.json no coincide con 6O. Ejecutar: npm run resources');
  if (!existsSync(img) || shaOf(readFileSync(img)) !== entry.sha256) fail('public/data/recursos/colton-1855.jpg no coincide con el original de 6O. Ejecutar: npm run resources');
  console.log(`✓ recursos coinciden con 6O (Colton 1855: ${(statSync(img).size / 1048576).toFixed(1)} MiB, SHA-256 ${entry.sha256.slice(0, 12)}…; Aguadita: ficha sin ubicación; nada aprobado)`);
} else {
  mkdirSync(OUT, { recursive: true });
  copyFileSync(coltonPath, join(OUT, 'colton-1855.jpg'));
  writeFileSync(join(OUT, 'catalogo.json'), stable(out));
  console.log(`✓ 2 recursos de 6O para revisión local (de ${summary.total} evaluados; ${notC.length} C/D descartados): Colton 1855 (facsímil original verificado) y ficha de Aguadita (sin ubicación en el mapa).`);
}
