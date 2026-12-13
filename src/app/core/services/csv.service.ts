import { Service } from '@angular/core';

@Service()
export class CsvService {
  exportRows<T extends object>(filename: string, rows: readonly T[], headers?: { key: keyof T & string; label: string }[]): void {
    if (rows.length === 0) return;

    const cols =
      headers ??
      (Object.keys(rows[0]) as (keyof T & string)[]).map((key) => ({
        key,
        label: key,
      }));

    const headerLine = cols.map((c) => this.escapeCell(c.label)).join(',');
    const bodyLines = rows.map((row) =>
      cols.map((c) => this.escapeCell(this.formatVal(row[c.key]))).join(','),
    );

    const csv = [headerLine, ...bodyLines].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  private formatVal(val: unknown): string {
    if (val == null) return '';
    if (Array.isArray(val)) return val.join('; ');
    if (typeof val === 'object') return JSON.stringify(val);
    return String(val);
  }

  private escapeCell(val: string): string {
    const needsQuotes = /[",\r\n]/.test(val);
    const escaped = val.replace(/"/g, '""');
    return needsQuotes ? `"${escaped}"` : escaped;
  }
}
