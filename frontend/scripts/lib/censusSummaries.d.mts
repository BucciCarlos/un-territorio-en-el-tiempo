export interface CensusSummaryDraft {
  year: number;
  periodId: string;
  geometrySha256: string;
  summary: string;
  summaryStatus: 'drafted';
  license: { name: string; status: 'pending' | 'verified' | 'restricted'; conditions?: string[] };
  evidence: Array<{ archivo: string; [key: string]: unknown }>;
}
export function indexCensusSummaries(document: unknown, years: readonly number[], geometryHashes: ReadonlyMap<number, string>): Map<string, CensusSummaryDraft>;
