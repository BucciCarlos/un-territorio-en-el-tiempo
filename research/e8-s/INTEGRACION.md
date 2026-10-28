# E8-S — Subsistema independiente de símbolos

La entrega recupera primero `B-banderas.md` del Agente B (25/10/2026), restaurado en MIGRACIÓN-04, y la fase 6F. No modifica el relato ni conecta automáticamente imágenes al atlas.

## Archivos y API

- `frontend/src/symbols/catalog.json`: ocho fichas, cuatro imágenes, siete fuentes institucionales; metadatos del objeto separados de los del archivo gráfico.
- `catalog.ts`: validación y selección por un acontecimiento o documento fechado. Reutiliza `parseDate`, `validDate` y `relationToInterval` del motor temporal existente, sin modificarlo.
- `HistoricalSymbolCard.tsx` y `symbols.css`: tarjeta React con estilo y clases propios, fuente, licencia, autor, naturaleza y reservas visibles. Las imágenes se cargan a pedido, con dimensiones, texto alternativo y recuperación ante fallos.
- `assets.review.ts`: URLs locales de las cuatro imágenes. Se importa exclusivamente desde la rama de revisión. La rama de compilación pública no debe incluir ese módulo ni sus imágenes.
- `frontend/tests/e8s-symbols.test.tsx`: cronología, entidad, derechos, integridad, accesibilidad y estados de la tarjeta.

Ejemplo para el acontecimiento existente de la campaña de los Andes:

```tsx
import { HistoricalSymbolCard } from '../symbols/HistoricalSymbolCard';
import { parseDate } from '../temporal/time';

<HistoricalSymbolCard
  symbolId="andes-1817"
  context={{ kind: 'event', targetId: '6D:h19-andes', date: parseDate('1817-01-05') }}
/>
```

La tarjeta es documental: el encabezado y el pie identifican la fotografía de una réplica. La fecha específica corresponde a la jura acreditada por la fuente. El acontecimiento de campaña conserva su fecha original, 1817, en el relato: el año por sí solo no selecciona esta imagen. El futuro panel debe ofrecer expresamente esta referencia a la jura, sin afinar artificialmente la fecha del acontecimiento. No representa una bandera territorial de Cuyo.

Los contextos de tipo `document` identifican fichas de este catálogo; no son nuevos acontecimientos del relato. Por ejemplo, el documento `naval-1785` requiere `parseDate('1785-05-28')`, y `buenos-aires-1997` usa `parseDate('1997-09-26')`, fecha de publicación de la ley, como referencia documental. Esto no fecha la primera ceremonia ni afirma vigencia efectiva desde la sanción. Un rango amplio que solo intersecta el período no basta. Una fecha desconocida no selecciona un símbolo.

Macha requiere además `intent: 'documentary-comparison'` y `targetId: 'macha-sucre'`. Su ventana de comparación es el día de Rosario, para permitir una ficha que contraste las evidencias; no fecha el textil ni lo identifica con la bandera izada allí. La advertencia de comparación es persistente. Sin esa intención explícita no se muestra.

## Puntos de conexión propuestos

| Ficha | Contexto existente o propuesto | Condición |
|---|---|---|
| Rosario 1812 | `6F:bandera-belgrano-rosario-1812`, escena `s07` | Solo 27/02/1812; ficha sin imagen |
| Sello 1813 | `6F:sello-asamblea-1813`, escena `s07` | Solo 12/03/1813; sin usar un escudo moderno como facsímil |
| Andes | Referencia a la jura, junto a `6D:h19-andes`, escena `s08` | 05/01/1817; fotografía de réplica, no bandera provincial en 1817 |
| Libertad Civil | Ficha documental propuesta en `s07` | Entrega 25/05/1813; falta decidir su vínculo narrativo específico |
| Macha, Sucre | Comparación documental propuesta en `s07` | No hereda el identificador del acontecimiento de Rosario ni acredita uso en esa fecha |
| Obligado | Ficha de objeto propuesta en `s11` | Contexto de 1845; no se añadió un nuevo acontecimiento |
| Pabellón naval 1785 | Ficha naval documental | Uso local no probado; no hay asociación automática con una escena |
| Buenos Aires 1997 | Ficha provincial contemporánea | Pendiente de acordar un contexto narrativo de 1997; nunca Estado de Buenos Aires 1852–1861 |

No usar `proposal.sceneIds` como asignación automática: son propuestas para revisión, no asociaciones de uso. El selector exige el identificador completo del episodio o documento y la fecha. Ninguna bandera se propaga a los polígonos, censos o entidades por su sola semejanza.

## Conexión pendiente con Claude

Después de revisar ambas entregas, el responsable de la superficie narrativa podrá montar la tarjeta en una ficha o panel y pasar el contexto fechado del acontecimiento. Primero debe acordarse el lugar y la revisión editorial. Esta entrega no modifica `Story`, `StoryMap`, `Rail`, el epílogo, sus estilos compartidos ni sus adaptadores.

Los contratos actuales de `SymbolRecord`, `build-events.mjs` y `validatePublic.ts` conservan `imagenDisponible: false`. Esta entrega mantiene ese contrato. No asignarles imágenes del catálogo ni cambiar ese indicador para conectarlas. La futura proyección pública necesita una decisión y contrato revisados, con aprobación humana por recurso. La tarjeta devuelve vacío en compilación pública y para `audience="public"`; una licencia reutilizable no equivale a aprobación editorial.

## Revisión y reproducción

La fixture local ignorada `frontend/e8s-review.local/` permite revisar las tarjetas con el Vite ya activo en `http://127.0.0.1:5199/e8s-review.local/index.html`. Es material de comprobación local, sin enlace desde la aplicación y sin entrada en la compilación del atlas. No requiere detener ni reiniciar 5199.

Pruebas focales:

```sh
cd frontend
npm run typecheck
node node_modules/vitest/vitest.mjs run tests/e8s-symbols.test.tsx --no-cache --minWorkers=1 --maxWorkers=1
```

Los originales descargados y las fichas de licencia consultadas se conservan fuera del checkout, en el archivo privado E8-S. Los hashes de originales y versiones incorporadas están en `catalog.json`; `FUENTES-Y-DERECHOS.md` registra el criterio de curaduría. Las dos fotos se redujeron proporcionalmente y se convirtieron a WebP; no hubo recorte, retoque, corrección de color ni generación mediante IA. Los SVG se conservaron byte por byte.
