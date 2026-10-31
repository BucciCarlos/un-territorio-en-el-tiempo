import type { EvidenceLevel, LayerDataStatus, UncertaintyLevel, ValidationStatus } from '../domain/types';
import {
  DATA_STATUS_LABEL,
  EVIDENCE_META,
  UNCERTAINTY_LEVEL_LABEL,
  VALIDATION_LABEL,
} from '../domain/visualContract';

export function StatusBadge({ status }: { status: LayerDataStatus }) {
  const tone = status === 'validated' ? 'ok' : status === 'blocked_license' ? 'bad' : 'warn';
  return (
    <span className={`badge badge--${tone}`} data-status={status}>
      <span aria-hidden="true">{status === 'validated' ? '✓' : status === 'blocked_license' ? '⊘' : '◌'}</span>{' '}
      {DATA_STATUS_LABEL[status]}
    </span>
  );
}

export function ValidationBadge({ status }: { status: ValidationStatus }) {
  const tone = status === 'validated' ? 'ok' : status === 'not_applicable' ? 'neutral' : 'warn';
  return (
    <span className={`badge badge--${tone}`} data-validation={status}>
      {VALIDATION_LABEL[status]}
    </span>
  );
}

export function CertaintyBadge({ level }: { level: UncertaintyLevel }) {
  return <span className={`badge badge--neutral badge--cert-${level}`}>{UNCERTAINTY_LEVEL_LABEL[level]}</span>;
}

export function EvidenceBadge({ level }: { level: EvidenceLevel }) {
  const m = EVIDENCE_META[level];
  return (
    <span className="badge badge--neutral" title={m.description}>
      Evidencia {m.code}: {m.label}
    </span>
  );
}
