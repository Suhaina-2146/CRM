import { A11yModule } from '@angular/cdk/a11y';
import { Component, computed, effect, inject, model, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { MockDataService } from '../../../mock/mock-data.service';

export interface PaletteEntry {
  id: string;
  group: 'Customers' | 'Leads' | 'Tasks' | 'Tickets' | 'Navigation';
  title: string;
  subtitle: string;
  icon: string;
  route: string;
  queryParams?: Record<string, string>;
}

@Component({
  selector: 'cf-command-palette',
  imports: [A11yModule],
  host: {
    '(document:keydown)': 'onDocumentKey($event)',
  },
  template: `
    @if (open()) {
      <div class="cf-cmd-backdrop" (click)="close()">
        <div
          class="cf-cmd cf-glass"
          role="dialog"
          aria-modal="true"
          aria-label="Global command palette"
          cdkTrapFocus
          [cdkTrapFocusAutoCapture]="true"
          (click)="$event.stopPropagation()"
        >
          <div class="cf-cmd__search">
            <i class="bi bi-search" aria-hidden="true"></i>
            <input
              type="text"
              placeholder="Search customers, leads, tasks, tickets, or jump to a page…"
              [value]="query()"
              (input)="onQuery($event)"
              (keydown)="onInputKey($event)"
              autofocus
            />
            <kbd class="cf-cmd__esc">ESC</kbd>
          </div>

          <div class="cf-cmd__body">
            @if (groupedResults().length === 0) {
              <div class="cf-cmd__empty">
                <i class="bi bi-search" aria-hidden="true"></i>
                <p>No matching records or commands for "{{ query() }}"</p>
              </div>
            } @else {
              @for (grp of groupedResults(); track grp.group) {
                <div class="cf-cmd__group">
                  <div class="cf-cmd__group-title">{{ grp.group }}</div>
                  @for (item of grp.items; track item.id) {
                    <button
                      type="button"
                      class="cf-cmd__item"
                      [class.is-active]="flatItems()[activeIndex()]?.id === item.id"
                      (mouseenter)="setActiveById(item.id)"
                      (click)="execute(item)"
                    >
                      <span class="cf-cmd__item-icon">
                        <i [class]="'bi ' + item.icon" aria-hidden="true"></i>
                      </span>
                      <span class="cf-cmd__item-text">
                        <strong>{{ item.title }}</strong>
                        <span>{{ item.subtitle }}</span>
                      </span>
                      <span class="cf-cmd__item-id cf-mono">{{ item.id }}</span>
                    </button>
                  }
                </div>
              }
            }
          </div>

          <footer class="cf-cmd__foot">
            <span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span>
            <span><kbd>Enter</kbd> Open</span>
            <span><kbd>Esc</kbd> Close</span>
          </footer>
        </div>
      </div>
    }
  `,
  styleUrl: './cf-command-palette.component.scss',
})
export class CfCommandPaletteComponent {
  private readonly router = inject(Router);
  private readonly mock = inject(MockDataService);
  private readonly auth = inject(AuthService);

  readonly open = model(false);
  protected readonly query = signal('');
  protected readonly activeIndex = signal(0);

  constructor() {
    effect(() => {
      if (this.open()) {
        this.query.set('');
        this.activeIndex.set(0);
      }
    });
  }

  private readonly allEntries = computed<PaletteEntry[]>(() => {
    const role = this.auth.userRole();
    const isPortal = role === 'customer';

    const navEntries: PaletteEntry[] = isPortal
      ? [
          { id: 'NAV-PORTAL', group: 'Navigation', title: 'Portal Overview', subtitle: 'Customer summary', icon: 'bi-house-door', route: '/portal' },
          { id: 'NAV-INQ', group: 'Navigation', title: 'My Inquiries', subtitle: 'Track and submit inquiries', icon: 'bi-chat-square-text', route: '/portal/inquiries' },
          { id: 'NAV-PTKT', group: 'Navigation', title: 'My Support Tickets', subtitle: 'View ticket replies', icon: 'bi-life-preserver', route: '/portal/tickets' },
          { id: 'NAV-PSET', group: 'Navigation', title: 'Account Settings', subtitle: 'Profile & theme', icon: 'bi-gear', route: '/portal/settings' },
        ]
      : [
          { id: 'NAV-DASH', group: 'Navigation', title: 'Dashboard', subtitle: 'KPIs & charts overview', icon: 'bi-grid-1x2', route: '/dashboard' },
          { id: 'NAV-CUST', group: 'Navigation', title: 'Customers', subtitle: 'Customer directory', icon: 'bi-people', route: '/customers' },
          { id: 'NAV-LEAD', group: 'Navigation', title: 'Leads Pipeline', subtitle: 'Kanban & table view', icon: 'bi-funnel', route: '/leads' },
          { id: 'NAV-TASK', group: 'Navigation', title: 'Tasks & Follow-ups', subtitle: 'List, board & calendar', icon: 'bi-check2-square', route: '/tasks' },
          { id: 'NAV-TKT', group: 'Navigation', title: 'Support Tickets', subtitle: 'SLA & conversations', icon: 'bi-life-preserver', route: '/tickets' },
          ...(role === 'admin'
            ? [
                { id: 'NAV-EMP', group: 'Navigation' as const, title: 'Employees', subtitle: 'Team directory & performance', icon: 'bi-person-badge', route: '/employees' },
                { id: 'NAV-REP', group: 'Navigation' as const, title: 'Reports', subtitle: 'Analytics & CSV exports', icon: 'bi-bar-chart-line', route: '/reports' },
                { id: 'NAV-ACT', group: 'Navigation' as const, title: 'Activity Logs', subtitle: 'System audit timeline', icon: 'bi-clock-history', route: '/activities' },
              ]
            : []),
          { id: 'NAV-SET', group: 'Navigation', title: 'Settings', subtitle: 'Profile, appearance & access', icon: 'bi-gear', route: '/settings' },
        ];

    if (isPortal) {
      const custId = this.auth.currentUser()?.customerId;
      const tickets = this.mock
        .getCollection('tickets')
        .filter((t) => !custId || t.customerId === custId)
        .slice(0, 12)
        .map<PaletteEntry>((t) => ({
          id: t.id,
          group: 'Tickets',
          title: t.subject,
          subtitle: `${t.status} · ${t.priority}`,
          icon: 'bi-life-preserver',
          route: '/portal/tickets',
          queryParams: { ticketId: t.id },
        }));
      return [...navEntries, ...tickets];
    }

    const customers = this.mock
      .getCollection('customers')
      .slice(0, 20)
      .map<PaletteEntry>((c) => ({
        id: c.id,
        group: 'Customers',
        title: c.name,
        subtitle: `${c.company} · ${c.status}`,
        icon: 'bi-building',
        route: '/customers',
        queryParams: { selected: c.id },
      }));

    const leads = this.mock
      .getCollection('leads')
      .slice(0, 20)
      .map<PaletteEntry>((l) => ({
        id: l.id,
        group: 'Leads',
        title: `${l.name} (${l.company})`,
        subtitle: `${l.stage} · $${l.expectedRevenue.toLocaleString()}`,
        icon: 'bi-lightning-charge',
        route: '/leads',
        queryParams: { selected: l.id },
      }));

    const tasks = this.mock
      .getCollection('tasks')
      .slice(0, 20)
      .map<PaletteEntry>((t) => ({
        id: t.id,
        group: 'Tasks',
        title: t.title,
        subtitle: `${t.status} · ${t.priority}`,
        icon: 'bi-check2-circle',
        route: '/tasks',
        queryParams: { selected: t.id },
      }));

    const tickets = this.mock
      .getCollection('tickets')
      .slice(0, 20)
      .map<PaletteEntry>((t) => ({
        id: t.id,
        group: 'Tickets',
        title: t.subject,
        subtitle: `${t.customerName} · ${t.status}`,
        icon: 'bi-life-preserver',
        route: '/tickets',
        queryParams: { selected: t.id },
      }));

    return [...navEntries, ...customers, ...leads, ...tasks, ...tickets];
  });

  protected readonly groupedResults = computed(() => {
    const q = this.query().trim().toLowerCase();
    const groupsOrder: PaletteEntry['group'][] = ['Customers', 'Leads', 'Tasks', 'Tickets', 'Navigation'];
    const entries = this.allEntries();

    const filtered = q
      ? entries.filter(
          (e) =>
            e.title.toLowerCase().includes(q) ||
            e.subtitle.toLowerCase().includes(q) ||
            e.id.toLowerCase().includes(q),
        )
      : entries;

    return groupsOrder
      .map((group) => ({
        group,
        items: filtered.filter((e) => e.group === group).slice(0, q ? 5 : 4),
      }))
      .filter((g) => g.items.length > 0);
  });

  protected readonly flatItems = computed(() =>
    this.groupedResults().flatMap((g) => g.items),
  );

  protected onDocumentKey(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.open.update((v) => !v);
    } else if (event.key === 'Escape' && this.open()) {
      event.preventDefault();
      this.close();
    }
  }

  protected onQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
    this.activeIndex.set(0);
  }

  protected onInputKey(event: KeyboardEvent): void {
    const items = this.flatItems();
    if (items.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.activeIndex.update((i) => (i + 1) % items.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.activeIndex.update((i) => (i - 1 + items.length) % items.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const target = items[this.activeIndex()];
      if (target) this.execute(target);
    }
  }

  protected setActiveById(id: string): void {
    const idx = this.flatItems().findIndex((i) => i.id === id);
    if (idx !== -1) this.activeIndex.set(idx);
  }

  protected execute(item: PaletteEntry): void {
    this.close();
    void this.router.navigate([item.route], { queryParams: item.queryParams ?? undefined });
  }

  protected close(): void {
    this.open.set(false);
  }
}
