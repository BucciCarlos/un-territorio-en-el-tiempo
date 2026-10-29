// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { SOBRE_ESTE_ATLAS, SOBRE_ESTE_ATLAS_TEXT } from '../src/story/sobreEsteAtlas';
import { SobreEsteAtlasButton } from '../src/story/SobreEsteAtlas';
import { Cover } from '../src/story/Cover';

/** Texto aprobado por el autor (E18). Copia literal e independiente: si el módulo de UI cambia una coma, esta prueba falla. */
const APROBADO = `Sobre este atlas

«Un territorio en el tiempo: cómo se formó la Argentina» es un atlas histórico interactivo de divulgación y uso educativo. Explora cambios territoriales, políticos y administrativos a través de acontecimientos, documentos y representaciones cartográficas.

Los mapas son reconstrucciones e interpretaciones sustentadas en fuentes de distinto alcance. Los límites históricos no deben confundirse con las divisiones actuales, y las jurisdicciones declaradas por los Estados no implican necesariamente ocupación ni control efectivo de los territorios. Los cortes censales y las localizaciones aproximadas tienen limitaciones propias.

La historia de los pueblos indígenas no comienza con la colonización ni termina con la expansión estatal. Sus territorios, organizaciones y experiencias no pueden reducirse a las categorías administrativas o representaciones cartográficas utilizadas aquí.

Las fuentes, atribuciones e incertidumbres deben interpretarse conforme a las referencias y reservas disponibles en cada sección. El atlas es revisable y podrá incorporar nuevas evidencias, perspectivas y correcciones.

Dirección, edición y curaduría: Carlos Matías Bucci. Elaboración asistida por herramientas de inteligencia artificial.

Los textos originales del proyecto se ofrecen bajo Creative Commons Atribución 4.0 Internacional (CC BY 4.0), en la medida en que el proyecto pueda conceder esos derechos. Los mapas, datos, fotografías y demás materiales de terceros conservan las licencias y condiciones indicadas en sus respectivos créditos.`;

describe('E18 · «Sobre este atlas»', () => {
  it('el módulo de datos coincide literalmente con el texto aprobado', () => {
    expect(SOBRE_ESTE_ATLAS_TEXT).toBe(APROBADO);
    expect(SOBRE_ESTE_ATLAS.title).toBe('Sobre este atlas');
    expect(SOBRE_ESTE_ATLAS.paragraphs).toHaveLength(6);
  });

  it('el diálogo muestra título y los seis párrafos, con rol de diálogo modal, y devuelve el foco al cerrar', async () => {
    render(<SobreEsteAtlasButton testid="x" />);
    const opener = screen.getByTestId('x');
    fireEvent.click(opener);
    const dialog = screen.getByRole('dialog', { name: 'Sobre este atlas' });
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    const shown = [dialog.querySelector('h2')!.textContent, ...[...dialog.querySelectorAll('.sx-about__p')].map((p) => p.textContent)].join('\n\n');
    expect(shown).toBe(APROBADO);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
    await new Promise((r) => requestAnimationFrame(() => r(null)));
    expect(document.activeElement).toBe(opener);
    cleanup();
  });

  it('la portada ofrece el acceso en las dos modalidades (revisión y pública)', () => {
    for (const review of [true, false]) {
      render(<Cover chapters={6} scenes={41} steps={10} onStart={() => {}} onCensos={() => {}} review={review} />);
      expect(screen.getByTestId('cover-about').textContent).toBe('Sobre este atlas');
      cleanup();
    }
  });
});
