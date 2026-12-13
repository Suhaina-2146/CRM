import { Component, computed, inject, input, output, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ROLES } from '../../../core/constants/roles';
import { AppNotification } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ThemeService } from '../../../core/services/theme.service';
import {
  CfAvatarComponent,
  CfBreadcrumbComponent,
  CfButtonComponent,
  CfDropdownComponent,
  CfDropdownItem,
  ClickOutsideDirective,
  TimeAgoPipe,
} from '../../../shared';

@Component({
  selector: 'cf-topbar',
  imports: [
    RouterLink,
    CfAvatarComponent,
    CfBreadcrumbComponent,
    CfButtonComponent,
    CfDropdownComponent,
    ClickOutsideDirective,
    TimeAgoPipe,
  ],
  template: `
    <header class="cf-topbar cf-glass">
      <div class="cf-topbar__left">
        <button
          type="button"
          class="cf-topbar__toggle d-none d-lg-grid"
          [attr.aria-label]="sidebarCollapsed() ? 'Expand sidebar' : 'Collapse sidebar'"
          (click)="toggleSidebar.emit()"
        >
          <i [class]="sidebarCollapsed() ? 'bi bi-layout-sidebar-inset' : 'bi bi-layout-sidebar'" aria-hidden="true"></i>
        </button>

        <button
          type="button"
          class="cf-topbar__toggle d-grid d-lg-none"
          aria-label="Open navigation menu"
          (click)="toggleMobileMenu.emit()"
        >
          <i class="bi bi-list" aria-hidden="true"></i>
        </button>

        <div class="cf-topbar__crumb d-none d-sm-block">
          <cf-breadcrumb />
        </div>
      </div>

      <div class="cf-topbar__right">
        <!-- Global Command Palette Search Trigger -->
        <button
          type="button"
          class="cf-cmd-trigger"
          aria-label="Open global search"
          (click)="openSearch.emit()"
        >
          <i class="bi bi-search" aria-hidden="true"></i>
          <span class="d-none d-md-inline">Search…</span>
          <kbd class="cf-mono d-none d-md-inline">Ctrl+K</kbd>
        </button>

        <!-- + Quick Create -->
        <cf-dropdown
          [items]="quickCreateItems()"
          align="right"
          (itemSelected)="onQuickCreate($event)"
        >
          <div dropdown-trigger>
            <cf-button variant="primary" size="sm" icon="bi-plus-lg">
              <span class="d-none d-sm-inline">Quick create</span>
            </cf-button>
          </div>
        </cf-dropdown>

        <!-- Notifications Bell + Dropdown -->
        <div class="cf-notif-wrap" (cfClickOutside)="notifOpen.set(false)">
          <button
            type="button"
            class="cf-icon-btn"
            aria-label="Notifications"
            [attr.aria-expanded]="notifOpen()"
            (click)="notifOpen.set(!notifOpen())"
          >
            <i class="bi bi-bell" aria-hidden="true"></i>
            @if (notifications.unreadCount() > 0) {
              <span class="cf-notif-badge cf-mono">{{ notifications.unreadCount() }}</span>
            }
          </button>

          @if (notifOpen()) {
            <div class="cf-notif-panel cf-glass" role="dialog" aria-label="Recent notifications">
              <header class="cf-notif-panel__head">
                <div>
                  <strong>Notifications</strong>
                  <span class="cf-mono">{{ notifications.unreadCount() }} unread</span>
                </div>
                <button
                  type="button"
                  class="cf-notif-mark-all"
                  (click)="notifications.markAllAsRead()"
                >
                  Mark all read
                </button>
              </header>

              <div class="cf-notif-list">
                @for (item of notifications.latestFive(); track item.id) {
                  <button
                    type="button"
                    class="cf-notif-item"
                    [class.is-unread]="!item.read"
                    (click)="openNotification(item)"
                  >
                    <span class="cf-notif-item__dot" aria-hidden="true"></span>
                    <span class="cf-notif-item__body">
                      <strong>{{ item.title }}</strong>
                      <span>{{ item.message }}</span>
                      <time>{{ item.createdAt | timeAgo }}</time>
                    </span>
                  </button>
                } @empty {
                  <div class="cf-notif-empty">You are all caught up!</div>
                }
              </div>

              <footer class="cf-notif-panel__foot">
                <a
                  [routerLink]="portalMode() ? '/portal/notifications' : '/notifications'"
                  (click)="notifOpen.set(false)"
                >
                  View all notifications <i class="bi bi-arrow-right" aria-hidden="true"></i>
                </a>
              </footer>
            </div>
          }
        </div>

        <!-- Theme Toggle -->
        <button
          type="button"
          class="cf-icon-btn cf-theme-toggle"
          [attr.aria-label]="theme.isDark() ? 'Switch to light theme' : 'Switch to dark theme'"
          (click)="theme.toggleTheme()"
        >
          <i [class]="theme.isDark() ? 'bi bi-sun' : 'bi bi-moon-stars'" aria-hidden="true"></i>
        </button>

        <!-- Profile Menu -->
        @if (auth.currentUser(); as user) {
          <cf-dropdown [items]="profileItems()" align="right" (itemSelected)="onProfileSelect($event)">
            <button type="button" dropdown-trigger class="cf-profile-btn">
              <cf-avatar [name]="user.name" [color]="user.avatarColor" size="sm" status="online" />
              <span class="cf-profile-btn__meta d-none d-xl-flex">
                <strong>{{ user.name }}</strong>
                <span>{{ roleLabel() }}</span>
              </span>
              <i class="bi bi-chevron-down d-none d-xl-inline" aria-hidden="true"></i>
            </button>
          </cf-dropdown>
        }
      </div>
    </header>
  `,
  styleUrl: './cf-topbar.component.scss',
})
export class CfTopbarComponent {
  protected readonly auth = inject(AuthService);
  protected readonly theme = inject(ThemeService);
  protected readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);

  readonly sidebarCollapsed = input(false);
  readonly portalMode = input(false);
  readonly toggleSidebar = output<void>();
  readonly toggleMobileMenu = output<void>();
  readonly openSearch = output<void>();

  protected readonly notifOpen = signal(false);

  protected readonly roleLabel = computed(() => {
    const role = this.auth.userRole();
    return role ? ROLES[role].label : '';
  });

  protected readonly quickCreateItems = computed<CfDropdownItem[]>(() => {
    if (this.portalMode()) {
      return [
        { id: 'portal-inquiry', label: 'Submit Inquiry', icon: 'bi-chat-square-text' },
        { id: 'portal-ticket', label: 'Create Support Ticket', icon: 'bi-life-preserver' },
      ];
    }
    return [
      { id: 'new-customer', label: 'New Customer', icon: 'bi-person-plus' },
      { id: 'new-lead', label: 'New Lead', icon: 'bi-funnel' },
      { id: 'new-task', label: 'New Task', icon: 'bi-check2-square' },
      { id: 'new-ticket', label: 'New Ticket', icon: 'bi-life-preserver' },
    ];
  });

  protected readonly profileItems = computed<CfDropdownItem[]>(() => {
    const settingsRoute = this.portalMode() ? '/portal/settings' : '/settings';
    return [
      { id: 'profile', label: 'My Profile', icon: 'bi-person' },
      { id: 'settings', label: 'Settings', icon: 'bi-gear', disabled: !settingsRoute },
      { id: 'uikit', label: 'UI Kit Showcase', icon: 'bi-grid' },
      { id: 'div', label: '', divider: true },
      { id: 'logout', label: 'Logout', icon: 'bi-box-arrow-right', danger: true },
    ];
  });

  protected onQuickCreate(item: CfDropdownItem): void {
    const routeMap: Record<string, string> = {
      'new-customer': '/customers',
      'new-lead': '/leads',
      'new-task': '/tasks',
      'new-ticket': '/tickets',
      'portal-inquiry': '/portal/inquiries',
      'portal-ticket': '/portal/tickets',
    };
    const route = routeMap[item.id];
    if (route) {
      void this.router.navigate([route], { queryParams: { action: 'new' } });
    }
  }

  protected openNotification(item: AppNotification): void {
    this.notifications.markAsRead(item.id);
    this.notifOpen.set(false);
    const target = item.route ?? (this.portalMode() ? '/portal/notifications' : '/notifications');
    void this.router.navigateByUrl(target);
  }

  protected onProfileSelect(item: CfDropdownItem): void {
    if (item.id === 'logout') {
      this.auth.logout();
      return;
    }
    if (item.id === 'uikit') {
      void this.router.navigateByUrl('/ui-kit');
      return;
    }
    const target = this.portalMode() ? '/portal/settings' : '/settings';
    void this.router.navigateByUrl(target);
  }
}
