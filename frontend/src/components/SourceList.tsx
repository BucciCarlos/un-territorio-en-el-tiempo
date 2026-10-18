import type { SourceReference } from '../domain/types';
import { EvidenceBadge } from './Badges';
import { Citation, useBibliography } from '../bibliography/Bibliography';

const isWeb = (url?: string) => !!url && /^https?:\/\//.test(url);

export function SourceCard({ source }: { source: SourceReference }) {
  const bibliography = useBibliography();
  const { license } = source;
  if (bibliography) {
    const alias = bibliography.model.byAlias.has(`general:${source.id}`) ? `general:${source.id}` : `editorial:${source.id}`;
    return <li className="source" data-source-id={source.id}><Citation alias={alias} />
      <p className="source__meta"><EvidenceBadge level={source.evidence} />{' '}<span className={`badge badge--${license.status === 'verified' ? 'ok' : license.status === 'restricted' ? 'bad' : 'warn'}`}>Licencia: {license.name}{license.status === 'pending' && ' (sin confirmar)'}{license.status === 'restricted' && ' (restringida)'}</span></p>
      {source.note && <p className="source__note">{source.note}</p>}
      {license.attribution && <p className="source__attr"><strong>Atribución:</strong> {license.attribution}</p>}
      {!!license.conditions?.length && <p className="muted">Condiciones: {license.conditions.join('; ')}.</p>}
    </li>;
  }
  return (
    <li className="source" data-source-id={source.id}>
      <p className="source__title">{source.title}</p>
      {source.author && <p className="muted">{source.author}</p>}
      <p className="source__meta">
        <EvidenceBadge level={source.evidence} />{' '}
        <span className={`badge badge--${license.status === 'verified' ? 'ok' : license.status === 'restricted' ? 'bad' : 'warn'}`}>
          Licencia: {license.name}
          {license.status === 'pending' && ' (sin confirmar)'}
          {license.status === 'restricted' && ' (restringida)'}
        </span>
      </p>
      {source.note && <p className="source__note">{source.note}</p>}
      {license.attribution && <p className="source__attr"><strong>Atribución:</strong> {license.attribution}</p>}
      {license.conditions && license.conditions.length > 0 && (
        <p className="muted">Condiciones: {license.conditions.join('; ')}.</p>
      )}
      <p className="muted">
        {isWeb(source.url) ? (
          <a href={source.url} target="_blank" rel="noreferrer noopener">
            Abrir fuente<span className="sr-only"> (se abre en una pestaña nueva)</span>
          </a>
        ) : source.url ? (
          <>Documento interno: <code>{source.url}</code></>
        ) : (
          'Sin enlace'
        )}
        {source.accessedOn && <> · consultada el {source.accessedOn}</>}
      </p>
    </li>
  );
}

export function SourceList({ sources, empty }: { sources: SourceReference[]; empty: string }) {
  if (sources.length === 0) return <p className="muted">{empty}</p>;
  return (
    <ul className="source-list">
      {sources.map((s) => (
        <SourceCard key={s.id} source={s} />
      ))}
    </ul>
  );
}
