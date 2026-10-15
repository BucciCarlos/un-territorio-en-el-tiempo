/**
 * Construcción del recorrido narrativo a partir del PAQUETE DE DATOS (no de textos históricos propios).
 *
 * Fase 5A: el recorrido se organiza por la naturaleza y la disponibilidad de la evidencia cartográfica:
 *   0. Cómo leer el mapa (qué NO dicen las divisiones censales; textos del catálogo de advertencias).
 *   I. Los diez cortes censales (cifras y advertencias específicas de cada corte).
 *   II. Los períodos sin cartografía verificada (por qué no hay mapa).
 *   III. Cómo revisar el atlas (fuentes, licencia, estado de revisión).
 * No se afirma ningún hecho histórico: todo texto sale del paquete de datos o describe el propio atlas.
 */
import type { CensusCutMeta } from '../domain/census';
import type { AtlasData, HistoricalPeriod } from '../domain/types';
import { APPROVED_EDITORIAL_BEATS, type EditorialBeat } from './editorial';

export type StepKind = 'reading' | 'cut' | 'absence' | 'method' | 'periodo' | 'hito' | 'hilo' | 'puerta';
export type StepAction = 'units' | 'warnings' | 'sources' | 'layers' | 'ficha' | 'pending' | 'censos' | 'historia';

export interface NarrativeStep {
  id: string;
  kind: StepKind;
  /** Período que muestra el mapa mientras el paso está activo; `null` = no cambia el período elegido. */
  periodId: string | null;
  kicker: string;
  heading: string;
  /** Cifra o rótulo grande (p. ej. el año del corte). */
  display?: string;
  lead?: string;
  paragraphs: string[];
  facts: Array<{ label: string; value: string }>;
  /** Advertencias y matices propios del paso, con el texto del catálogo del paquete. */
  notes: Array<{ title: string; text: string }>;
  actions: Array<{ id: StepAction; label: string }>;
  /** Parada de la línea histórica que el mapa muestra mientras el paso está activo (modo historia). */
  stopId?: string | null;
  /** Rótulo de estado visible («En revisión · no validado», «Pendiente de fuentes»). */
  badge?: string;
  /** Piezas editoriales aprobadas (4C) asociadas a este paso. Vacío en la Fase 5A. */
  editorial: EditorialBeat[];
  /** El paso aguarda relato editorial aprobado. */
  editorialPending: boolean;
}

export interface NarrativeChapter {
  id: string;
  numeral: string;
  title: string;
  intro?: string;
  steps: NarrativeStep[];
}

const fmt = (n: number) => n.toLocaleString('es-AR');

/** Códigos de advertencia presentes en TODOS los cortes: se explican una vez, no en cada paso. */
export function commonWarnings(cuts: CensusCutMeta[]): Set<string> {
  if (cuts.length === 0) return new Set();
  return new Set(cuts[0]!.advertencias.filter((code) => cuts.every((c) => c.advertencias.includes(code))));
}

const READ_CODES = ['ESTADISTICA_NO_JURISDICCION', 'NO_CONTROL_EFECTIVO', 'NO_TERRITORIO_INDIGENA', 'NO_FRONTERA_DE_EPOCA'] as const;

export function buildNarrative(
  data: AtlasData,
  beats: readonly EditorialBeat[] = APPROVED_EDITORIAL_BEATS,
  opts: { absence?: boolean } = {},
): NarrativeChapter[] {
  const catalog = data.census?.advertencias ?? {};
  const cuts = [...(data.census?.cortes ?? [])].sort((a, b) => a.year - b.year);
  const common = commonWarnings(cuts);
  const cutByPeriod = new Map(cuts.map((c) => [c.periodId, c]));
  const beatsFor = (periodId: string | null) => (periodId ? beats.filter((b) => b.periodId === periodId) : []);
  const chapters: NarrativeChapter[] = [];

  /* 0 · Cómo leer el mapa */
  if (cuts.length > 0) {
    const nots = READ_CODES.flatMap((code) => (catalog[code] ? [{ title: catalog[code]!.titulo, text: catalog[code]!.texto }] : []));
    chapters.push({
      id: 'leer',
      numeral: '',
      title: 'Cómo leer este mapa',
      steps: [
        {
          id: 'leer-mapa',
          kind: 'reading',
          periodId: null,
          kicker: 'Antes de seguir',
          heading: 'Lo que estás viendo',
          lead:
            'Cada mancha es una división estadística de un censo, reconstruida después sobre el contorno actual del país.',
          paragraphs: [
            catalog.RECONSTRUCCION_RETROSPECTIVA?.texto ??
              'Las divisiones se reconstruyeron retrospectivamente: no son límites de la época.',
          ],
          facts: [],
          notes: nots,
          actions: [{ id: 'warnings', label: 'Todas las advertencias del corte' }],
          editorial: [],
          editorialPending: false,
        },
      ],
    });
  }

  /* I · Los cortes censales */
  const cutSteps: NarrativeStep[] = [];
  cuts.forEach((cut, i) => {
    const prev = cuts[i - 1];
    const facts: NarrativeStep['facts'] = [{ label: 'Unidades censales', value: fmt(cut.entities) }];
    const paragraphs = [cut.tipoDivision];
    if (prev) {
      const d = cut.entities - prev.entities;
      const sign = d > 0 ? '+' : d < 0 ? '−' : '±';
      facts.push({ label: `Respecto de ${prev.year}`, value: `${sign}${fmt(Math.abs(d))} unidades` });
      paragraphs.push('Que haya más o menos unidades no mide territorio: cambian los criterios con que cada censo tabuló.');
    }
    const notes = cut.advertencias
      .filter((code) => !common.has(code) && catalog[code])
      .map((code) => ({ title: catalog[code]!.titulo, text: catalog[code]!.texto }));
    cutSteps.push({
      id: `corte-${cut.year}`,
      kind: 'cut',
      periodId: cut.periodId,
      kicker: `Corte ${i + 1} de ${cuts.length}`,
      heading: `Corte censal ${cut.year}`,
      display: String(cut.year),
      lead: cut.tituloVisible,
      paragraphs,
      facts,
      notes,
      actions: [
        { id: 'units', label: `Explorar las ${fmt(cut.entities)} unidades` },
        { id: 'warnings', label: 'Advertencias y fuente' },
      ],
      editorial: beatsFor(cut.periodId),
      editorialPending: false,
    });
  });
  if (cutSteps.length > 0) {
    const first = cuts[0]!;
    const last = cuts[cuts.length - 1]!;
    chapters.push({
      id: 'cortes',
      numeral: 'I',
      title: `${cuts.length === 10 ? 'Diez' : cuts.length} cortes censales`,
      intro: `Entre ${first.year} y ${last.year}, el paquete de datos trae ${cuts.length} cortes. Son fotografías en fechas de relevamiento, no una película: el atlas no interpola fronteras entre un corte y otro.`,
      steps: cutSteps,
    });
  }

  /* II · Períodos sin cartografía verificada */
  const absent: HistoricalPeriod[] = data.periods.filter((p) => !cutByPeriod.has(p.id) && p.kind !== 'snapshot');
  if (absent.length > 0 && opts.absence !== false) {
    chapters.push({
      id: 'sin-mapa',
      numeral: 'II',
      title: 'Lo que todavía no tiene mapa',
      intro:
        'El atlas no dibuja lo que no puede respaldar. Para estos períodos el mapa queda con su retícula, y acá se explica por qué.',
      steps: absent.map((p) => ({
        id: `sinmapa-${p.id}`,
        kind: 'absence' as const,
        periodId: p.id,
        kicker: p.kind === 'present' ? 'Presente' : 'Período general',
        heading: p.title,
        display: p.shortLabel,
        lead: 'Sin cartografía verificada',
        paragraphs: [p.coverageNote],
        facts: [],
        notes: [],
        actions: [],
        editorial: beatsFor(p.id),
        editorialPending: p.summary === null,
      })),
    });
  }

  /* III · Cómo revisar */
  const credit = cuts[0];
  chapters.push({
    id: 'revision',
    numeral: 'III',
    title: 'Cómo revisar este atlas',
    steps: [
      {
        id: 'revision-estado',
        kind: 'method',
        periodId: null,
        kicker: 'Estado de la revisión',
        heading: 'Nada está validado todavía',
        lead: 'Las geometrías pasaron controles técnicos automáticos; falta la revisión histórica humana.',
        paragraphs: [data.manifest.statement],
        facts: credit
          ? [
              { label: 'Fuente de los cortes', value: credit.fuente.autor },
              { label: 'Licencia', value: credit.licencia.nombre },
            ]
          : [],
        notes: [],
        actions: [
          { id: 'sources', label: 'Fuentes, licencia y cambios' },
          { id: 'layers', label: 'Capas y leyenda' },
        ],
        editorial: [],
        editorialPending: false,
      },
    ],
  });

  return chapters;
}

/** Pasos en orden de lectura. */
export const flattenSteps = (chapters: NarrativeChapter[]): NarrativeStep[] => chapters.flatMap((c) => c.steps);

/** Paso del recorrido que corresponde a un período (el primero que lo muestra). */
export const stepForPeriod = (chapters: NarrativeChapter[], periodId: string): NarrativeStep | undefined =>
  flattenSteps(chapters).find((s) => s.periodId === periodId);
