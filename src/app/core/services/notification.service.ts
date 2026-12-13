import { Service, computed, inject, signal } from '@angular/core';
import { NotificationCategory } from '../constants/statuses';
import { AppNotification } from '../models';
import { nowIso } from '../utils/date';
import { generatePrefixedId } from '../utils/id';
import { MockDataService } from '../../mock/mock-data.service';

@Service()
export class NotificationService {
  private readonly mock = inject(MockDataService);

  private readonly _items = signal<AppNotification[]>(this.mock.getCollection('notifications'));

  readonly notifications = this._items.asReadonly();
  readonly unreadCount = computed(() => this._items().filter((n) => !n.read).length);
  readonly latestFive = computed(() => this._items().slice(0, 5));

  refresh(): void {
    this._items.set(this.mock.getCollection('notifications'));
  }

  markAsRead(id: string): void {
    const next = this._items().map((n) => (n.id === id ? { ...n, read: true } : n));
    this._items.set(next);
    this.mock.setCollection('notifications', next);
  }

  markAllAsRead(): void {
    const next = this._items().map((n) => ({ ...n, read: true }));
    this._items.set(next);
    this.mock.setCollection('notifications', next);
  }

  remove(id: string): void {
    const next = this._items().filter((n) => n.id !== id);
    this._items.set(next);
    this.mock.setCollection('notifications', next);
  }

  push(category: NotificationCategory, title: string, message: string, route?: string): void {
    const current = this._items();
    const created: AppNotification = {
      id: generatePrefixedId(
        'NTF',
        current.map((n) => n.id),
      ),
      category,
      title,
      message,
      read: false,
      route,
      createdAt: nowIso(),
    };
    const next = [created, ...current];
    this._items.set(next);
    this.mock.setCollection('notifications', next);
  }
}
