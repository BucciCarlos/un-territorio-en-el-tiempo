import { AtlasLoadError } from '../data/loader';

export function LoadingScreen() {
  return (
    <div className="screen" role="status" aria-live="polite">
      <p className="screen__title">Cargando el atlas…</p>
    </div>
  );
}

export function ErrorScreen({ error, onRetry }: { error: Error; onRetry: () => void }) {
  const integrity = error instanceof AtlasLoadError && error.kind === 'integrity';
  return (
    <div className="screen screen--error" role="alert">
      <p className="screen__title">
        {integrity ? 'Los datos no pasaron la verificación de integridad' : 'No se pudieron cargar los datos del atlas'}
      </p>
      <p>{error.message}</p>
      {integrity && error instanceof AtlasLoadError && (
        <details open>
          <summary>{error.issues.length} problemas</summary>
          <ul className="issues">
            {error.issues.slice(0, 20).map((i, n) => (
              <li key={n}><code>{i.where}</code> — {i.message}</li>
            ))}
          </ul>
        </details>
      )}
      <button type="button" className="btn" onClick={onRetry}>Reintentar</button>
    </div>
  );
}
