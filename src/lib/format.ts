import { LEGAL_ENTITIES } from '../data/brandConfig';
import type { EntityId, EntityScope } from '../types';

export function formatMoney(
  amountUsd: number,
  scope: EntityScope,
  useLocalCurrency = false,
  compact = false
): string {
  const isLocal = useLocalCurrency && scope !== 'ALL';
  if (isLocal) {
    const entity = LEGAL_ENTITIES[scope];
    const value = amountUsd * entity.usdRate;
    if (compact) {
      if (entity.currency === 'TZS') {
        if (Math.abs(value) >= 1_000_000_000) return `TZS ${(value / 1_000_000_000).toFixed(2)}B`;
        if (Math.abs(value) >= 1_000_000) return `TZS ${(value / 1_000_000).toFixed(1)}M`;
      }
      if (Math.abs(value) >= 1_000_000) return `${entity.currency} ${(value / 1_000_000).toFixed(2)}M`;
      if (Math.abs(value) >= 1_000) return `${entity.currency} ${(value / 1_000).toFixed(0)}K`;
    }
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: entity.currency,
      maximumFractionDigits: entity.currency === 'TZS' ? 0 : 0,
    }).format(value);
  }

  if (compact) {
    if (Math.abs(amountUsd) >= 1_000_000) return `$${(amountUsd / 1_000_000).toFixed(2)}M`;
    if (Math.abs(amountUsd) >= 1_000) return `$${(amountUsd / 1_000).toFixed(0)}K`;
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(amountUsd);
}

export function matchesEntity(entityId: EntityId, scope: EntityScope): boolean {
  return scope === 'ALL' || entityId === scope;
}

export function entityLabel(scope: EntityScope): string {
  if (scope === 'ALL') return 'Group Consolidated (TZ + UAE)';
  return LEGAL_ENTITIES[scope].name;
}

export function entityShortBadge(entityId: EntityId): string {
  return entityId === 'TZ' ? 'FN-TZ · Tanzania' : 'FN-UAE · Dubai';
}

export function exportToCsv(filename: string, rows: Record<string, string | number | boolean | undefined>[]): void {
  if (!rows.length) return;
  const headers = Object.keys(rows[0]);
  const escapeCell = (val: unknown) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csv = [headers.join(','), ...rows.map((r) => headers.map((h) => escapeCell(r[h])).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
