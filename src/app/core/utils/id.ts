export function generatePrefixedId(prefix: string, existingIds: string[], pad = 4): string {
  let max = 0;
  for (const id of existingIds) {
    if (!id.startsWith(`${prefix}-`)) continue;
    const num = Number.parseInt(id.slice(prefix.length + 1), 10);
    if (!Number.isNaN(num) && num > max) max = num;
  }
  return `${prefix}-${String(max + 1).padStart(pad, '0')}`;
}

export function generateShortId(prefix = 'CF'): string {
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  const ts = Date.now().toString(36).slice(-4).toUpperCase();
  return `${prefix}-${ts}${rand}`;
}
