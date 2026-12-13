import { Component, computed, inject, input, model, output, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { NavItem, getNavSectionsForRole } from '../../../core/constants/navigation';
import { ROLES, UserRole } from '../../../core/constants/roles';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { ThemeService } from '../../../core/services/theme.service';
import { MockDataService } from '../../../mock/mock-data.service';
import { CfAvatarComponent, CfBadgeComponent, ClickOutsideDirective } from '../../../shared';

@Component({
  selector: 'cf-sidebar',
  imports: [
    RouterLink,
    RouterLinkActive,
    CfAvatarComponent,
    CfBadgeComponent,
    ClickOutsideDirective,
  ],
  template: `
    @if (mobileOpen()) {
      <div class="cf-sidebar-scrim" (click)="mobileOpen.set(false)" aria-hidden="true"></div>
    }

    <aside
      class="cf-sidebar"
      [class.is-collapsed]="collapsed()"
      [class.is-mobile-open]="mobileOpen()"
      [class.is-portal]="portalMode()"
      aria-label="Primary navigation"
    >
      <!-- Brand Header -->
      <div class="cf-sidebar__brand">
        <a [routerLink]="auth.defaultRoute()" class="cf-brand-link" (click)="closeMobile()">
          <span class="cf-brand-mark">
            <i class="bi bi-diagram-3-fill" aria-hidden="true"></i>
          </span>
          @if (!collapsed()) {
            <span class="cf-brand-text">
              <strong>ConnectFlow</strong>
              <span>{{ portalMode() ? 'Portal' : 'CRM' }}</span>
            </span>
          }
        </a>

        <button
          type="button"
          class="cf-sidebar__mobile-close"
          aria-label="Close navigation menu"
          (click)="mobileOpen.set(false)"
        >
          <i class="bi bi-x-lg" aria-hidden="true"></i>
        </button>
      </div>

      <!-- Navigation Sections -->
      <nav class="cf-sidebar__nav">
        @for (section of sections(); track section.title) {
          <div class="cf-nav-section">
            @if (!collapsed()) {
              <div class="cf-nav-section__title">{{ section.title }}</div>
            } @else {
              <div class="cf-nav-section__rule" aria-hidden="true"></div>
            }

            @for (item of section.items; track item.id) {
              @if (item.children && item.children.length > 0 && !collapsed()) {
                <div class="cf-nav-group">
                  <button
                    type="button"
                    class="cf-nav-item cf-nav-item--group"
                    [class.is-active]="isRouteActive(item.route)"
                    [attr.aria-expanded]="isGroupOpen(item.id)"
                    (click)="toggleGroup(item.id)"
                  >
                    <span class="cf-nav-item__bar" aria-hidden="true"></span>
                    <i [class]="'bi ' + item.icon + ' cf-nav-item__icon'" aria-hidden="true"></i>
                    <span class="cf-nav-item__label">{{ item.label }}</span>
                    @if (badgeCount(item.badgeKey) > 0) {
                      <span class="cf-nav-item__badge cf-mono">{{ badgeCount(item.badgeKey) }}</span>
                    }
                    <i
                      class="bi bi-chevron-down cf-nav-item__chev"
                      [class.is-open]="isGroupOpen(item.id)"
                      aria-hidden="true"
                    ></i>
                  </button>

                  @if (isGroupOpen(item.id)) {
                    <div class="cf-nav-sub">
                      @for (child of item.children; track child.label) {
                        <a
                          [routerLink]="child.route"
                          [queryParams]="child.queryParams ?? null"
                          routerLinkActive="is-active"
                          class="cf-nav-sub__link"
                          (click)="closeMobile()"
                        >
                          <span class="cf-nav-sub__dot" aria-hidden="true"></span>
                          <span>{{ child.label }}</span>
                        </a>
                      }
                    </div>
                  }
                </div>
              } @else {
                <a
                  [routerLink]="item.route"
                  [queryParams]="item.queryParams ?? null"
                  routerLinkActive="is-active"
                  [routerLinkActiveOptions]="{ exact: !!item.queryParams || item.route === '/portal' || item.route === '/dashboard' }"
                  class="cf-nav-item"
                  [attr.title]="collapsed() ? item.label : null"
                  [attr.aria-label]="item.label"
                  (click)="closeMobile()"
                >
                  <span class="cf-nav-item__bar" aria-hidden="true"></span>
                  <i [class]="'bi ' + item.icon + ' cf-nav-item__icon'" aria-hidden="true"></i>
                  @if (!collapsed()) {
                    <span class="cf-nav-item__label">{{ item.label }}</span>
                    @if (badgeCount(item.badgeKey) > 0) {
                      <span class="cf-nav-item__badge cf-mono">{{ badgeCount(item.badgeKey) }}</span>
                    }
                  }
                </a>
              }
            }
          </div>
        }
      </nav>

      <!-- Bottom User Card + Menu -->
      @if (auth.currentUser(); as user) {
        <div class="cf-sidebar__footer" (cfClickOutside)="userMenuOpen.set(false)">
          @if (userMenuOpen()) {
            <div class="cf-user-menu cf-glass" role="menu">
              <a [routerLink]="portalMode() ? '/portal/settings' : '/settings'" class="cf-user-menu__item" (click)="closeAllMenus()">
                <i class="bi bi-person" aria-hidden="true"></i>
                <span>My Profile</span>
              </a>
              <a [routerLink]="portalMode() ? '/portal/settings' : '/settings'" class="cf-user-menu__item" (click)="closeAllMenus()">
                <i class="bi bi-gear" aria-hidden="true"></i>
                <span>Settings</span>
              </a>
              <button type="button" class="cf-user-menu__item" (click)="theme.toggleTheme()">
                <i [class]="theme.isDark() ? 'bi bi-sun' : 'bi bi-moon-stars'" aria-hidden="true"></i>
                <span>{{ theme.isDark() ? 'Light Theme' : 'Dark Theme' }}</span>
              </button>
              <div class="cf-user-menu__divider"></div>
              <div class="cf-user-menu__roles">
                <span>Switch demo role</span>
                <div class="cf-role-pills">
                  @for (r of demoRoles; track r) {
                    <button
                      type="button"
                      [class.is-current]="user.role === r"
                      (click)="switchRole(r)"
                    >
                      {{ roleLabel(r) }}
                    </button>
                  }
                </div>
              </div>
              <div class="cf-user-menu__divider"></div>
              <button type="button" class="cf-user-menu__item is-danger" (click)="auth.logout()">
                <i class="bi bi-box-arrow-right" aria-hidden="true"></i>
                <span>Logout</span>
              </button>
            </div>
          }

          <button
            type="button"
            class="cf-user-card"
            [attr.aria-expanded]="userMenuOpen()"
            (click)="userMenuOpen.set(!userMenuOpen())"
          >
            <cf-avatar [name]="user.name" [color]="user.avatarColor" size="sm" status="online" />
            @if (!collapsed()) {
              <div class="cf-user-card__info">
                <strong>{{ user.name }}</strong>
                <cf-badge [label]="roleLabel(user.role)" tone="accent" size="sm" [dot]="false" />
              </div>
              <i class="bi bi-three-dots-vertical cf-user-card__more" aria-hidden="true"></i>
            }
          </button>
        </div>
      }
    </aside>
  `,
  styleUrl: './cf-sidebar.component.scss',
})
export class CfSidebarComponent {
  protected readonly auth = inject(AuthService);
  protected readonly theme = inject(ThemeService);
  private readonly notifications = inject(NotificationService);
  private readonly mock = inject(MockDataService);
  private readonly router = inject(Router);

  readonly collapsed = input(false);
  readonly portalMode = input(false);
  readonly mobileOpen = model(false);
  readonly toggleCollapse = output<void>();

  protected readonly userMenuOpen = signal(false);
  private readonly expandedGroups = signal<Record<string, boolean>>({ leads: false, tasks: false });
  protected readonly demoRoles: UserRole[] = ['admin', 'employee', 'customer'];

  protected readonly sections = computed(() => getNavSectionsForRole(this.auth.userRole()));

  protected readonly openTicketsCount = computed(
    () => this.mock.getCollection('tickets').filter((t) => t.status !== 'Resolved').length,
  );

  protected readonly pendingTasksCount = computed(
    () => this.mock.getCollection('tasks').filter((t) => t.status !== 'Completed').length,
  );

  protected badgeCount(key?: NavItem['badgeKey']): number {
    if (!key) return 0;
    if (key === 'notifications') return this.notifications.unreadCount();
    if (key === 'tickets') return this.openTicketsCount();
    if (key === 'tasks') return this.pendingTasksCount();
    return 0;
  }

  protected isGroupOpen(id: string): boolean {
    return !!this.expandedGroups()[id];
  }

  protected toggleGroup(id: string): void {
    this.expandedGroups.update((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  protected isRouteActive(route: string): boolean {
    return this.router.url.startsWith(route);
  }

  protected roleLabel(role: UserRole): string {
    return ROLES[role].label;
  }

  protected switchRole(role: UserRole): void {
    this.userMenuOpen.set(false);
    this.closeMobile();
    this.auth.switchDemoRole(role).subscribe();
  }

  protected closeMobile(): void {
    this.mobileOpen.set(false);
  }

  protected closeAllMenus(): void {
    this.userMenuOpen.set(false);
    this.closeMobile();
  }
}
