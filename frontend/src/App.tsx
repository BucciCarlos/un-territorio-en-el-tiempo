import { useAtlasData } from './state/hooks';
import type { AtlasData } from './domain/types';
import type { FetchLike } from './data/loader';
import { SvgDefs } from './components/SvgDefs';
import { ErrorScreen, LoadingScreen } from './components/StatusScreens';
import { layersForPeriod } from './state/selectors';
import { Story } from './story/Story';
export interface AppProps { dataBase: string; fetchImpl?: FetchLike }
export function App({ dataBase, fetchImpl }: AppProps) {
  const result = useAtlasData(dataBase, fetchImpl);
  return (
    <>
      <SvgDefs />
      <a className="skip" href="#map-region">Saltar al mapa</a>
      <a className="skip skip--2" href="#timeline">Saltar a la línea de tiempo</a>
      {result.status === 'loading' && <LoadingScreen />}
      {result.status === 'error' && <ErrorScreen error={result.error} onRetry={result.retry} />}
      {result.status === 'ready' && <Atlas data={result.data} dataBase={dataBase} fetchImpl={fetchImpl} />}
    </>
  );
}

/** Compatibilidad del contrato de datos; no selecciona un segundo visor. */
export function defaultPeriodId(data: AtlasData): string {
  return (data.periods.find((p) => layersForPeriod(data, p.id).some((l) => l.geometry)) ?? data.periods[0])?.id ?? '';
}
export function Atlas({ data, dataBase, fetchImpl }: { data: AtlasData; dataBase: string; fetchImpl?: FetchLike }) {
  return <Story data={data} dataBase={dataBase} fetchImpl={fetchImpl} />;
}
