import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AppNotification } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { ToastService } from '../../core/services/toast.service';
import {
  CfBadgeComponent,
  CfButtonComponent,
  CfCardComponent,
  CfEmptyStateComponent,
  CfPageHeaderComponent,
  CfTabsComponent,
  CfTabItem,
  TimeAgoPipe,
} from '../../shared';

@Component({
  selector: 'cf-notifications',
  imports: [
    CfBadgeComponent,
    CfButtonComponent,
    CfCardComponent,
    CfEmptyStateComponent,
    CfPageHeaderComponent,
    CfTabsComponent,
    TimeAgoPipe,
  ],
  template: `
    <cf-page-header
      title="Notification Center"
      description="Stay on top of lead handoffs, task due reminders, ticket replies, and system alerts."
    >
      <div page-actions>
        <cf-button variant="secondary" size="sm" icon="bi-check2-all" (clicked)="markAll()">
          Mark All as Read
        </cf-button>
      </div>
      <div page-filters class="w-100">
        <cf-tabs [items]="tabs()" [(activeTab)]="activeCategory" variant="pills" />
      </div>
    </cf-page-header>

    <cf-card padding="none">
      <div class="notif-list">
        @for (item of filtered(); track item.id) {
          <div class="notif-row" [class.is-unread]="!item.read" (click)="openItem(item)">
            <span class="notif-row__dot" aria-hidden="true"></span>
            <div class="notif-row__body">
              <div class="d-flex align-items-center gap-2 flex-wrap">
                <strong>{{ item.title }}</strong>
                <cf-badge [label]="item.category" tone="accent" size="sm" [dot]="false" />
                <span class="notif-row__time">{{ item.createdAt | timeAgo }}</span>
              </div>
              <p>{{ item.message }}</p>
            </div>
            <div class="d-flex gap-1" (click)="$event.stopPropagation()">
              @if (!item.read) {
                <cf-button variant="ghost" size="sm" icon="bi-check2" ariaLabel="Mark as read" (clicked)="notif.markAsRead(item.id)" />
              }
              <cf-button variant="ghost" size="sm" icon="bi-trash3" ariaLabel="Delete notification" (clicked)="notif.remove(item.id)" />
            </div>
          </div>
        } @empty {
          <cf-empty-state title="No notifications" description="No alerts in this category right now." />
        }
      </div>
    </cf-card>
  `,
  styles: `
    .notif-list {
      display: flex;
      flex-direction: column;
    }

    .notif-row {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 14px 18px;
      border-bottom: 1px solid var(--border);
      cursor: pointer;
      transition: background-color var(--motion-fast);
    }

    .notif-row:hover {
      background: var(--bg-hover);
    }

    .notif-row.is-unread {
      background: var(--primary-soft);
    }

    .notif-row__dot {
      width: 9px;
      height: 9px;
      border-radius: 50%;
      flex-shrink: 0;
      background: transparent;
    }

    .notif-row.is-unread .notif-row__dot {
      background: var(--accent);
    }

    .notif-row__body {
      flex: 1;
      min-width: 0;
    }

    .notif-row__body strong {
      font-size: var(--text-sm);
      color: var(--text-primary);
    }

    .notif-row__body p {
      margin-top: 3px;
      font-size: var(--text-xs);
      color: var(--text-secondary);
    }

    .notif-row__time {
      font-size: 11px;
      color: var(--text-muted);
    }
  `,
})
export class NotificationsComponent {
  protected readonly notif = inject(NotificationService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  protected readonly activeCategory = signal('All');

  protected readonly tabs = computed<CfTabItem[]>(() => {
    const all = this.notif.notifications();
    return [
      { id: 'All', label: 'All', badge: all.length },
      { id: 'Leads', label: 'Leads', badge: all.filter((n) => n.category === 'Leads').length },
      { id: 'Tasks', label: 'Tasks', badge: all.filter((n) => n.category === 'Tasks').length },
      { id: 'Tickets', label: 'Tickets', badge: all.filter((n) => n.category === 'Tickets').length },
      { id: 'System', label: 'System', badge: all.filter((n) => n.category === 'System').length },
    ];
  });

  protected readonly filtered = computed(() => {
    const cat = this.activeCategory();
    const list = this.notif.notifications();
    return cat === 'All' ? list : list.filter((n) => n.category === cat);
  });

  protected openItem(item: AppNotification): void {
    this.notif.markAsRead(item.id);
    if (item.route) {
      const target =
        this.auth.userRole() === 'customer' && !item.route.startsWith('/portal')
          ? '/portal/tickets'
          : item.route;
      void this.router.navigateByUrl(target);
    }
  }

  protected markAll(): void {
    this.notif.markAllAsRead();
    this.toast.success('All caught up', 'All notifications marked as read.');
  }
}
