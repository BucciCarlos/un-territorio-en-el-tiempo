/**
 * E18 · Declaración pública «Sobre este atlas» (texto aprobado por el autor).
 *
 * Único módulo de datos de UI con este texto: la interfaz (portada, cajón de contexto y cierre) lo lee de acá y no lo reescribe.
 * Se muestra tal cual, en las modalidades de revisión y pública. No es el campo `declaracionPublica` de `content/aprobaciones.json`
 * (ese registro lo completa el autor con este mismo texto); `tests/e18-publico-sobre.test.tsx` verifica que coincide literalmente.
 */
export const SOBRE_ESTE_ATLAS = {
  title: 'Sobre este atlas',
  paragraphs: [
    '«Un territorio en el tiempo: cómo se formó la Argentina» es un atlas histórico interactivo de divulgación y uso educativo. Explora cambios territoriales, políticos y administrativos a través de acontecimientos, documentos y representaciones cartográficas.',
    'Los mapas son reconstrucciones e interpretaciones sustentadas en fuentes de distinto alcance. Los límites históricos no deben confundirse con las divisiones actuales, y las jurisdicciones declaradas por los Estados no implican necesariamente ocupación ni control efectivo de los territorios. Los cortes censales y las localizaciones aproximadas tienen limitaciones propias.',
    'La historia de los pueblos indígenas no comienza con la colonización ni termina con la expansión estatal. Sus territorios, organizaciones y experiencias no pueden reducirse a las categorías administrativas o representaciones cartográficas utilizadas aquí.',
    'Las fuentes, atribuciones e incertidumbres deben interpretarse conforme a las referencias y reservas disponibles en cada sección. El atlas es revisable y podrá incorporar nuevas evidencias, perspectivas y correcciones.',
    'Dirección, edición y curaduría: Carlos Matías Bucci. Elaboración asistida por herramientas de inteligencia artificial.',
    'Los textos originales del proyecto se ofrecen bajo Creative Commons Atribución 4.0 Internacional (CC BY 4.0), en la medida en que el proyecto pueda conceder esos derechos. Los mapas, datos, fotografías y demás materiales de terceros conservan las licencias y condiciones indicadas en sus respectivos créditos.',
  ],
} as const;

/** El texto completo, con un párrafo por línea en blanco (para compararlo con el aprobado). */
export const SOBRE_ESTE_ATLAS_TEXT = `${SOBRE_ESTE_ATLAS.title}\n\n${SOBRE_ESTE_ATLAS.paragraphs.join('\n\n')}`;
