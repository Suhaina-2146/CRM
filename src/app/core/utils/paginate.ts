import { PaginatedResult } from '../models/api.model';

export function paginateItems<T>(
  items: readonly T[],
  page = 1,
  limit = 10,
): PaginatedResult<T> {
  const safeLimit = Math.max(1, limit);
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const safePage = Math.max(1, Math.min(page, totalPages));
  const startIndex = (safePage - 1) * safeLimit;
  const paged = items.slice(startIndex, startIndex + safeLimit);

  return {
    items: paged,
    total,
    page: safePage,
    limit: safeLimit,
    totalPages,
  };
}
