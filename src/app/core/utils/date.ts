export function nowIso(): string {
  return new Date().toISOString();
}

export function addDays(dateInput: Date | string, days: number): Date {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : new Date(dateInput.getTime());
  d.setDate(d.getDate() + days);
  return d;
}

export function addHours(dateInput: Date | string, hours: number): Date {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : new Date(dateInput.getTime());
  d.setTime(d.getTime() + hours * 3600 * 1000);
  return d;
}

export function daysAgoIso(days: number, hourOffset = 10): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hourOffset, (days * 17) % 60, 0, 0);
  return d.toISOString();
}

export function daysFromNowIso(days: number, hourOffset = 11): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(hourOffset, (days * 13) % 60, 0, 0);
  return d.toISOString();
}

export function toDateOnlyString(dateInput: Date | string): string {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isPastDate(isoDate: string, referenceDate: Date = new Date()): boolean {
  const target = new Date(isoDate);
  return target.getTime() < referenceDate.getTime();
}

export function daysBetween(startIso: string, endIso: string): number {
  const start = new Date(startIso).getTime();
  const end = new Date(endIso).getTime();
  return Math.floor((end - start) / (1000 * 60 * 60 * 24));
}

export function formatDisplayDate(
  isoDate: string | undefined,
  format: 'DD/MM/YYYY' | 'DD MMM YYYY' | 'YYYY-MM-DD' = 'DD MMM YYYY',
): string {
  if (!isoDate) return '—';
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return '—';

  if (format === 'YYYY-MM-DD') {
    return toDateOnlyString(d);
  }
  if (format === 'DD/MM/YYYY') {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(d);
  }
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export function formatTimeAgo(isoDate: string): string {
  const date = new Date(isoDate);
  const diffMs = Date.now() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);

  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) return `${diffMonths}mo ago`;
  return `${Math.floor(diffMonths / 12)}y ago`;
}
