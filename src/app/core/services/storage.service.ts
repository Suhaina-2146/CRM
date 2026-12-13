import { Service } from '@angular/core';
import { CF_CONSTANTS } from '../constants/app.constants';

export type StorageArea = 'local' | 'session';

@Service()
export class StorageService {
  get<T>(key: string, area: StorageArea = 'local'): T | null {
    try {
      const store = this.getStore(area);
      const raw = store?.getItem(key);
      if (raw === null || raw === undefined) return null;
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }

  set<T>(key: string, value: T, area: StorageArea = 'local'): boolean {
    try {
      const store = this.getStore(area);
      if (!store) return false;
      store.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  remove(key: string, area: StorageArea = 'local'): void {
    try {
      this.getStore(area)?.removeItem(key);
    } catch {
      // Ignore restricted storage environments
    }
  }

  has(key: string, area: StorageArea = 'local'): boolean {
    try {
      return this.getStore(area)?.getItem(key) !== null;
    } catch {
      return false;
    }
  }

  clearByPrefix(prefix: string = CF_CONSTANTS.STORAGE_PREFIX, area: StorageArea = 'local'): void {
    try {
      const store = this.getStore(area);
      if (!store) return;
      const toRemove: string[] = [];
      for (let i = 0; i < store.length; i++) {
        const k = store.key(i);
        if (k && k.startsWith(prefix)) toRemove.push(k);
      }
      for (const k of toRemove) {
        store.removeItem(k);
      }
    } catch {
      // Ignore storage errors
    }
  }

  private getStore(area: StorageArea): Storage | null {
    if (typeof window === 'undefined') return null;
    return area === 'session' ? window.sessionStorage : window.localStorage;
  }
}
