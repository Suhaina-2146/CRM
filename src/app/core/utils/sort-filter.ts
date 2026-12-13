import { SortDirection } from '../models/api.model';

export function sortItems<T>(
  items: readonly T[],
  field: string | undefined,
  direction: SortDirection = 'asc',
): T[] {
  if (!field) return [...items];

  const multiplier = direction === 'asc' ? 1 : -1;
  return [...items].sort((a, b) => {
    const valA = getNestedValue(a, field);
    const valB = getNestedValue(b, field);

    if (valA == null && valB == null) return 0;
    if (valA == null) return 1;
    if (valB == null) return -1;

    if (typeof valA === 'number' && typeof valB === 'number') {
      return (valA - valB) * multiplier;
    }

    if (typeof valA === 'boolean' && typeof valB === 'boolean') {
      return (Number(valA) - Number(valB)) * multiplier;
    }

    const strA = String(valA).toLowerCase();
    const strB = String(valB).toLowerCase();
    return strA.localeCompare(strB) * multiplier;
  });
}

export function filterBySearch<T>(
  items: readonly T[],
  search: string | undefined,
  fields?: (keyof T & string)[],
): T[] {
  const term = search?.trim().toLowerCase();
  if (!term) return [...items];

  return items.filter((item) => {
    const keys = fields ?? (Object.keys(item as object) as (keyof T & string)[]);
    return keys.some((key) => {
      const value = (item as Record<string, unknown>)[key];
      if (value == null) return false;
      if (Array.isArray(value)) {
        return value.some((v) => String(v).toLowerCase().includes(term));
      }
      if (typeof value === 'object') return false;
      return String(value).toLowerCase().includes(term);
    });
  });
}

export function applyFieldFilters<T>(
  items: readonly T[],
  filters: Record<string, string | number | boolean | string[] | undefined> | undefined,
): T[] {
  if (!filters) return [...items];

  return items.filter((item) =>
    Object.entries(filters).every(([key, expected]) => {
      if (expected === undefined || expected === '' || expected === 'ALL') return true;

      if (key === 'dateFrom') {
        const createdAt = String(getNestedValue(item, 'createdAt') ?? '');
        return createdAt >= String(expected);
      }
      if (key === 'dateTo') {
        const createdAt = String(getNestedValue(item, 'createdAt') ?? '');
        return createdAt.slice(0, 10) <= String(expected);
      }

      const actual = getNestedValue(item, key);
      if (Array.isArray(expected)) {
        if (expected.length === 0) return true;
        return expected.includes(String(actual));
      }
      return actual === expected || String(actual) === String(expected);
    }),
  );
}

function getNestedValue(obj: unknown, path: string): unknown {
  if (obj == null || typeof obj !== 'object') return undefined;
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc != null && typeof acc === 'object' && key in (acc as Record<string, unknown>)) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
}
