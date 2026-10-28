import { useEffect, useId, useState } from 'react';
import { isRenderableAsset, symbolForContext } from './catalog';
import { ASSET_DIR } from './rules.mjs';
import type { SymbolCatalog, SymbolContext } from './model';
import './symbols.css';

export interface HistoricalSymbolCardProps {
  catalog: SymbolCatalog;
  symbolId: string;
  context: SymbolContext;
  /** Carpeta de datos (con barra final) de la que cuelga `simbolos/assets/`. */
  dataBase: string;
}

/** URL de un archivo de imagen del catálogo, siempre bajo `simbolos/assets/` (nunca una ruta arbitraria del catálogo). */
export const assetUrl = (dataBase: string, file: string) => `${dataBase.replace(/\/?$/, '/')}${ASSET_DIR}${encodeURIComponent(file)}`;

/** Ficha documental independiente. No agrega marcadores al mapa ni concede aprobación: muestra lo que el catálogo cargado ofrece para ese contexto fechado. */
export function HistoricalSymbolCard({ catalog, symbolId, context, dataBase }: HistoricalSymbolCardProps) {
  const headingId = useId();
  const symbol = symbolForContext(symbolId, context, catalog);
  const asset = catalog.assets.find(candidate => candidate.id === symbol?.assetId);
  const eligible = asset && isRenderableAsset(asset) ? asset : null;
  const [failedId, setFailedId] = useState<string | null>(null);
  useEffect(() => { setFailedId(null); }, [eligible?.id]);
  if (!symbol) return null;
  const inReview = catalog.publication === 'not-approved';
  const imageFailed = failedId === eligible?.id;
  const sources = catalog.sources.filter(source => symbol.sourceIds.includes(source.id));
  const isComparison = context.intent === 'documentary-comparison';
  return (
    <article className="e8-symbol" aria-labelledby={headingId} data-symbol-id={symbol.id} data-testid={`symbol-card-${symbol.id}`}>
      <header className="e8-symbol__header">
        <p className="e8-symbol__eyebrow">{inReview ? 'Símbolos y documentos · en revisión' : 'Símbolos y documentos'}</p>
        <h3 id={headingId}>{symbol.name}</h3>
        <p className="e8-symbol__entity">{symbol.entity}</p>
        <p className="e8-symbol__period">{symbol.period.label}</p>
      </header>
      {isComparison && <p className="e8-symbol__comparison" data-testid="symbol-comparison">Comparación documental: es un objeto distinto y no acredita el uso de esta pieza en la fecha del relato.</p>}
      <div className="e8-symbol__body">
        {eligible ? (
          <figure className="e8-symbol__figure">
            {!imageFailed ? <a href={eligible.pageUrl} className="e8-symbol__image-link" aria-label={`Consultar la ficha de imagen: ${symbol.name}`}>
              <img src={assetUrl(dataBase, eligible.file)} alt={eligible.alt} width={eligible.width} height={eligible.height} loading="lazy" decoding="async" onError={() => setFailedId(eligible.id)} />
            </a> : <p className="e8-symbol__image-status" role="status">La imagen no está disponible. Se conserva su referencia y atribución.</p>}
            <figcaption>
              <strong>{eligible.representationLabel}</strong>
              <span>{eligible.representationDate}</span>
              <span>{eligible.author} · <a href={eligible.licenseUrl} rel="license noopener">{eligible.license}</a></span>
              <a href={eligible.pageUrl}>Fuente y ficha de la imagen</a>
            </figcaption>
          </figure>
        ) : <div className="e8-symbol__reference"><strong>Referencia documental, sin imagen incorporada</strong><p>{symbol.referenceOnlyReason ?? 'La imagen no tiene derechos verificados para su incorporación.'}</p></div>}
        <div className="e8-symbol__reading">
          <p>{symbol.context}</p>
          <ul className="e8-symbol__warnings">{symbol.warnings.map(warning => <li key={warning}>{warning}</li>)}</ul>
          <details>
            <summary>Procedencia, contexto y condiciones</summary>
            <p>{symbol.period.basis}</p>
            {eligible && <><p>{eligible.repository}</p><p>{eligible.authenticity}</p><p>{eligible.changes}</p>
              <p>{eligible.rights.statement}</p><p>Comprobación del recurso: <time dateTime={eligible.checkedOn}>{eligible.checkedOn}</time>. <a href={eligible.permalink}>Versión de la ficha consultada</a>.</p></>}
            <ul>{sources.map(source => <li key={source.id}><a href={source.url}>{source.title}</a> · {source.institution}</li>)}</ul>
          </details>
        </div>
      </div>
    </article>
  );
}
