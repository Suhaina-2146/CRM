import { HttpClient, HttpParams } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ListQuery, PaginatedResult } from '../models';
import { nowIso } from '../utils/date';
import { generatePrefixedId } from '../utils/id';
import { paginateItems } from '../utils/paginate';
import { applyFieldFilters, filterBySearch, sortItems } from '../utils/sort-filter';
import { MockCollection, MockDataService } from '../../mock/mock-data.service';
import { ConnectFlowSeedBundle } from '../../mock/seed-data';

const COLLECTION_PREFIX: Record<MockCollection, string> = {
  users: 'USR',
  employees: 'EMP',
  customers: 'CUST',
  leads: 'LEAD',
  tasks: 'TASK',
  tickets: 'TKT',
  activities: 'ACT',
  notifications: 'NTF',
  inquiries: 'INQ',
};

@Service()
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly mock = inject(MockDataService);

  list<K extends MockCollection>(
    collection: K,
    query: ListQuery = {},
  ): Observable<PaginatedResult<ConnectFlowSeedBundle[K][number]>> {
    if (!environment.useMock) {
      let params = new HttpParams();
      if (query.search) params = params.set('search', query.search);
      if (query.page) params = params.set('page', query.page);
      if (query.limit) params = params.set('limit', query.limit);
      if (query.sort) params = params.set('sort', query.sort);
      if (query.order) params = params.set('order', query.order);
      return this.http.get<PaginatedResult<ConnectFlowSeedBundle[K][number]>>(
        `${environment.apiBaseUrl}/${collection}`,
        { params },
      );
    }

    const raw = this.mock.getCollection(collection) as ConnectFlowSeedBundle[K][number][];
    const searched = filterBySearch(raw, query.search);
    const filtered = applyFieldFilters(searched, query.filters);
    const sorted = sortItems(filtered, query.sort ?? 'createdAt', query.order ?? 'desc');
    const page = paginateItems(sorted, query.page ?? 1, query.limit ?? (raw.length || 10));
    return of(page).pipe(delay(160));
  }

  get<K extends MockCollection>(
    collection: K,
    id: string,
  ): Observable<ConnectFlowSeedBundle[K][number]> {
    if (!environment.useMock) {
      return this.http.get<ConnectFlowSeedBundle[K][number]>(
        `${environment.apiBaseUrl}/${collection}/${id}`,
      );
    }

    const items = this.mock.getCollection(collection) as ConnectFlowSeedBundle[K][number][];
    const found = items.find((item) => item.id === id);
    if (!found) {
      return throwError(() => ({ status: 404, message: `Record ${id} not found` })).pipe(delay(120));
    }
    return of(structuredClone(found)).pipe(delay(140));
  }

  create<K extends MockCollection>(
    collection: K,
    payload: Omit<ConnectFlowSeedBundle[K][number], 'id' | 'createdAt' | 'updatedAt'>,
  ): Observable<ConnectFlowSeedBundle[K][number]> {
    if (!environment.useMock) {
      return this.http.post<ConnectFlowSeedBundle[K][number]>(
        `${environment.apiBaseUrl}/${collection}`,
        payload,
      );
    }

    const items = this.mock.getCollection(collection) as ConnectFlowSeedBundle[K][number][];
    const ts = nowIso();
    const id = generatePrefixedId(
      COLLECTION_PREFIX[collection],
      items.map((x) => x.id),
    );
    const record = {
      ...payload,
      id,
      createdAt: ts,
      updatedAt: ts,
    } as ConnectFlowSeedBundle[K][number];

    this.mock.setCollection(collection, [record, ...items] as ConnectFlowSeedBundle[K]);
    return of(structuredClone(record)).pipe(delay(180));
  }

  update<K extends MockCollection>(
    collection: K,
    id: string,
    patch: Partial<ConnectFlowSeedBundle[K][number]>,
  ): Observable<ConnectFlowSeedBundle[K][number]> {
    if (!environment.useMock) {
      return this.http.patch<ConnectFlowSeedBundle[K][number]>(
        `${environment.apiBaseUrl}/${collection}/${id}`,
        patch,
      );
    }

    const items = this.mock.getCollection(collection) as ConnectFlowSeedBundle[K][number][];
    const idx = items.findIndex((x) => x.id === id);
    if (idx === -1) {
      return throwError(() => ({ status: 404, message: `Record ${id} not found` })).pipe(delay(120));
    }
    const updated = { ...items[idx], ...patch, id, updatedAt: nowIso() } as ConnectFlowSeedBundle[K][number];
    const next = [...items];
    next[idx] = updated;
    this.mock.setCollection(collection, next as ConnectFlowSeedBundle[K]);
    return of(structuredClone(updated)).pipe(delay(160));
  }

  remove<K extends MockCollection>(
    collection: K,
    id: string,
  ): Observable<{ id: string; deleted: boolean }> {
    if (!environment.useMock) {
      return this.http.delete<{ id: string; deleted: boolean }>(
        `${environment.apiBaseUrl}/${collection}/${id}`,
      );
    }

    const items = this.mock.getCollection(collection) as ConnectFlowSeedBundle[K][number][];
    const next = items.filter((x) => x.id !== id);
    this.mock.setCollection(collection, next as ConnectFlowSeedBundle[K]);
    return of({ id, deleted: true }).pipe(delay(150));
  }
}
