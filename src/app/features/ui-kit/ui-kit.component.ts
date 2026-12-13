import { Component, computed, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ChartConfiguration } from 'chart.js';
import { ConfirmService } from '../../core/services/confirm.service';
import { ThemeService } from '../../core/services/theme.service';
import { ToastService } from '../../core/services/toast.service';
import {
  CfAvatarComponent,
  CfBadgeComponent,
  CfBreadcrumbComponent,
  CfBreadcrumbItem,
  CfButtonComponent,
  CfCalendarComponent,
  CfCalendarItem,
  CfCardComponent,
  CfChartWrapperComponent,
  CfDataTableComponent,
  CfDatepickerComponent,
  CfDropdownComponent,
  CfDropdownItem,
  CfInputComponent,
  CfKanbanCardComponent,
  CfKanbanColumnComponent,
  CfModalComponent,
  CfPageHeaderComponent,
  CfSearchBarComponent,
  CfSelectComponent,
  CfSelectOption,
  CfSkeletonComponent,
  CfStatCardComponent,
  CfTableColumn,
  CfTabsComponent,
  CfTabItem,
  CfTimelineComponent,
  CfTimelineEntry,
} from '../../shared';

interface DemoAccountRow {
  id: string;
  name: string;
  company: string;
  stage: string;
  value: number;
  updatedAt: string;
}

@Component({
  selector: 'cf-ui-kit',
  imports: [
    ReactiveFormsModule,
    CfAvatarComponent,
    CfBadgeComponent,
    CfBreadcrumbComponent,
    CfButtonComponent,
    CfCalendarComponent,
    CfCardComponent,
    CfChartWrapperComponent,
    CfDataTableComponent,
    CfDatepickerComponent,
    CfDropdownComponent,
    CfInputComponent,
    CfKanbanCardComponent,
    CfKanbanColumnComponent,
    CfModalComponent,
    CfPageHeaderComponent,
    CfSearchBarComponent,
    CfSelectComponent,
    CfSkeletonComponent,
    CfStatCardComponent,
    CfTabsComponent,
    CfTimelineComponent,
  ],
  template: `
    <div class="cf-shell-bg ui-kit-page">
      <div class="container-xl py-4">
        <div class="mb-3">
          <cf-breadcrumb [items]="breadcrumbs" />
        </div>

        <cf-page-header
          title="ConnectFlow Design System & UI Kit"
          description="Phase 1 foundation: dark-first tokens, glassmorphism surfaces, Bootstrap grid utilities, and 24 reusable cf-* components."
        >
          <div page-actions class="d-flex align-items-center gap-2 flex-wrap">
            <cf-button
              variant="secondary"
              [icon]="theme.isDark() ? 'bi-sun' : 'bi-moon-stars'"
              (clicked)="theme.toggleTheme()"
            >
              {{ theme.isDark() ? 'Light Mode' : 'Dark Mode' }}
            </cf-button>
            <cf-button variant="secondary" icon="bi-bell" (clicked)="fireToast()">
              Trigger Toast
            </cf-button>
            <cf-button variant="secondary" icon="bi-shield-check" (clicked)="fireConfirm()">
              Confirm Dialog
            </cf-button>
            <cf-button variant="primary" icon="bi-window-stack" (clicked)="modalOpen.set(true)">
              Open Glass Modal
            </cf-button>
          </div>
        </cf-page-header>

        <div class="mb-4">
          <cf-tabs [items]="sectionTabs" [(activeTab)]="activeTab" variant="pills" />
        </div>

        @if (activeTab() === 'overview') {
          <!-- Stat Cards -->
          <div class="row g-3 mb-4">
            <div class="col-12 col-sm-6 col-xl-3">
              <cf-stat-card
                label="Total Customers"
                [numericValue]="1284"
                icon="bi-people"
                tone="primary"
                [trend]="14.2"
                [sparkline]="[42, 48, 45, 58, 63, 74, 88]"
              />
            </div>
            <div class="col-12 col-sm-6 col-xl-3">
              <cf-stat-card
                label="Pipeline Value"
                [numericValue]="482500"
                prefix="$"
                icon="bi-lightning-charge"
                tone="accent"
                [trend]="24.8"
                [sparkline]="[120, 140, 138, 175, 210, 240, 290]"
              />
            </div>
            <div class="col-12 col-sm-6 col-xl-3">
              <cf-stat-card
                label="Conversion Rate"
                [numericValue]="31"
                suffix="%"
                icon="bi-graph-up-arrow"
                tone="success"
                [trend]="4.5"
                [sparkline]="[22, 24, 23, 27, 29, 30, 31]"
              />
            </div>
            <div class="col-12 col-sm-6 col-xl-3">
              <cf-stat-card
                label="Open Tickets"
                [numericValue]="19"
                icon="bi-life-preserver"
                tone="warning"
                [trend]="-8.1"
                [sparkline]="[32, 28, 30, 26, 22, 21, 19]"
              />
            </div>
          </div>

          <!-- Buttons, Badges, Avatars & Dropdown -->
          <div class="row g-4 mb-4">
            <div class="col-12 col-lg-6">
              <cf-card title="Buttons, Badges & Avatars" subtitle="Signature brand gradient & semantic status pills" [hoverable]="true">
                <div class="d-flex flex-wrap gap-2 mb-4">
                  <cf-button variant="primary" icon="bi-plus-lg">Primary CTA</cf-button>
                  <cf-button variant="secondary" icon="bi-sliders">Secondary</cf-button>
                  <cf-button variant="ghost">Ghost</cf-button>
                  <cf-button variant="danger" icon="bi-trash3">Delete</cf-button>
                  <cf-button variant="primary" [loading]="true">Saving</cf-button>
                  <cf-button variant="icon" icon="bi-three-dots-vertical" ariaLabel="More options" />
                  <cf-dropdown label="Menu" [items]="dropdownItems" (itemSelected)="onDropdownSelect($event)" />
                </div>

                <div class="d-flex flex-wrap gap-2 mb-4">
                  <cf-badge label="Active" />
                  <cf-badge label="Negotiation" />
                  <cf-badge label="Converted" />
                  <cf-badge label="Urgent" />
                  <cf-badge label="Interested" />
                  <cf-badge label="Low" />
                </div>

                <div class="d-flex align-items-center gap-3 flex-wrap">
                  <cf-avatar name="Aisha Khan" size="sm" status="online" />
                  <cf-avatar name="Rohan Mehta" size="md" status="away" />
                  <cf-avatar name="Elena Vance" size="lg" status="busy" />
                  <cf-avatar name="Marcus Chen" size="xl" status="offline" />
                </div>
              </cf-card>
            </div>

            <!-- Form Controls -->
            <div class="col-12 col-lg-6">
              <cf-card title="Form Controls & Search" subtitle="Reactive-form compatible inputs with validation and glass popovers">
                <div class="row g-3">
                  <div class="col-12 col-md-6">
                    <cf-input
                      label="Full Name"
                      placeholder="Aisha Khan"
                      icon="bi-person"
                      [required]="true"
                      [formControl]="nameCtrl"
                      helperText="Used across workspace mentions"
                    />
                  </div>
                  <div class="col-12 col-md-6">
                    <cf-input
                      label="Password"
                      type="password"
                      placeholder="Enter password"
                      icon="bi-lock"
                      [formControl]="passCtrl"
                    />
                  </div>
                  <div class="col-12 col-md-6">
                    <cf-select
                      label="Lead Stage"
                      [options]="stageOptions"
                      [searchable]="true"
                      [formControl]="stageCtrl"
                    />
                  </div>
                  <div class="col-12 col-md-6">
                    <cf-datepicker label="Follow-up Date" [formControl]="dateCtrl" />
                  </div>
                  <div class="col-12">
                    <cf-search-bar
                      [(query)]="searchQuery"
                      placeholder="Search customers, leads, or tickets..."
                      shortcutHint="Ctrl+K"
                    />
                  </div>
                </div>
              </cf-card>
            </div>
          </div>

          <!-- Chart + Timeline -->
          <div class="row g-4 mb-4">
            <div class="col-12 col-lg-7">
              <cf-card title="Theme-Aware Chart.js Wrapper" subtitle="Adapts gridlines, ticks, and tooltips to Dark / Light theme">
                <cf-chart-wrapper type="line" [data]="chartData" height="240px" />
              </cf-card>
            </div>
            <div class="col-12 col-lg-5">
              <cf-card title="Activity Timeline" subtitle="Chronological feed with semantic event nodes">
                <cf-timeline [items]="timelineItems" />
              </cf-card>
            </div>
          </div>
        }

        @if (activeTab() === 'table') {
          <div class="d-flex gap-2 mb-3 flex-wrap">
            <cf-button variant="secondary" size="sm" (clicked)="tableState.set('ready')">Ready Data</cf-button>
            <cf-button variant="secondary" size="sm" (clicked)="tableState.set('loading')">Skeleton State</cf-button>
            <cf-button variant="secondary" size="sm" (clicked)="tableState.set('empty')">Empty State</cf-button>
            <cf-button variant="secondary" size="sm" (clicked)="tableState.set('error')">Error State</cf-button>
          </div>

          <cf-data-table
            [columns]="tableColumns"
            [rows]="visibleRows()"
            [total]="tableState() === 'ready' ? filteredRows().length : 0"
            [(page)]="tablePage"
            [(pageSize)]="tablePageSize"
            [(selectedIds)]="selectedIds"
            [loading]="tableState() === 'loading'"
            [error]="tableState() === 'error' ? 'Network timeout reaching ConnectFlow mock gateway.' : null"
            emptyActionLabel="Reset Demo Filter"
            (retry)="tableState.set('ready')"
            (emptyAction)="tableState.set('ready')"
          >
            <div table-toolbar-left style="min-width: 240px;">
              <cf-search-bar [(query)]="searchQuery" [compact]="true" placeholder="Filter rows..." />
            </div>
            <div bulk-actions class="d-flex gap-2">
              <cf-button variant="ghost" size="sm" icon="bi-download" (clicked)="fireToast()">Export</cf-button>
            </div>
          </cf-data-table>
        }

        @if (activeTab() === 'workspace') {
          <div class="row g-4">
            <div class="col-12 col-xl-4">
              <cf-kanban-column title="Negotiation" [count]="2" totalLabel="$134,000" color="var(--warning)">
                <cf-kanban-card
                  title="Vortex Systems — Enterprise Rollout"
                  subtitle="Vortex Systems Inc."
                  metaText="$84,000"
                  dueLabel="Today"
                  [overdue]="true"
                  assignee="Aisha Khan"
                  priority="Urgent"
                  sourceIcon="bi-linkedin"
                />
                <cf-kanban-card
                  title="Apex Logistics — Multi-Region"
                  subtitle="Apex Global"
                  metaText="$50,000"
                  dueLabel="In 3d"
                  assignee="Rohan Mehta"
                  priority="High"
                  sourceIcon="bi-globe"
                />
              </cf-kanban-column>

              <div class="mt-4">
                <cf-card title="Skeleton Loaders" padding="sm">
                  <cf-skeleton variant="text" [count]="3" />
                </cf-card>
              </div>
            </div>
            <div class="col-12 col-xl-8">
              <cf-calendar [items]="calendarItems" (itemClicked)="onCalendarItem($event)" />
            </div>
          </div>
        }
      </div>

      <cf-modal
        [open]="modalOpen()"
        title="Glassmorphic Command Modal"
        subtitle="Focus-trapped via @angular/cdk/a11y with Escape & backdrop dismissal"
        (closed)="modalOpen.set(false)"
      >
        <p class="mb-3" style="color: var(--text-secondary);">
          Every modal and dropdown in ConnectFlow uses <code>backdrop-filter: blur(16px)</code> with
          layered surface opacity and cyan focus rings for WCAG AA keyboard navigation.
        </p>
        <cf-input label="Quick Note" placeholder="Type something and press Tab..." icon="bi-pencil" />
        <div modal-footer class="d-flex gap-2">
          <cf-button variant="secondary" (clicked)="modalOpen.set(false)">Close</cf-button>
          <cf-button variant="primary" (clicked)="saveModal()">Save Changes</cf-button>
        </div>
      </cf-modal>
    </div>
  `,
  styles: `
    .ui-kit-page {
      min-height: 100vh;
    }
  `,
})
export class UiKitComponent {
  protected readonly theme = inject(ThemeService);
  private readonly toast = inject(ToastService);
  private readonly confirm = inject(ConfirmService);

  protected readonly activeTab = signal('overview');
  protected readonly modalOpen = signal(false);
  protected readonly searchQuery = signal('');
  protected readonly tableState = signal<'ready' | 'loading' | 'empty' | 'error'>('ready');
  protected readonly tablePage = signal(1);
  protected readonly tablePageSize = signal(5);
  protected readonly selectedIds = signal<string[]>([]);

  protected readonly nameCtrl = new FormControl('Aisha Khan', { nonNullable: true });
  protected readonly passCtrl = new FormControl('Demo@1234', { nonNullable: true });
  protected readonly stageCtrl = new FormControl('Interested', { nonNullable: true });
  protected readonly dateCtrl = new FormControl(new Date().toISOString().slice(0, 10), {
    nonNullable: true,
  });

  protected readonly breadcrumbs: CfBreadcrumbItem[] = [
    { label: 'Design System' },
    { label: 'UI Kit' },
  ];

  protected readonly sectionTabs: CfTabItem[] = [
    { id: 'overview', label: 'Core & Forms', icon: 'bi-grid-1x2', badge: 18 },
    { id: 'table', label: 'Data Table', icon: 'bi-table', badge: 6 },
    { id: 'workspace', label: 'Kanban & Calendar', icon: 'bi-kanban' },
  ];

  protected readonly stageOptions: CfSelectOption[] = [
    { label: 'New', value: 'New', icon: 'bi-stars' },
    { label: 'Contacted', value: 'Contacted', icon: 'bi-telephone' },
    { label: 'Interested', value: 'Interested', icon: 'bi-lightning' },
    { label: 'Negotiation', value: 'Negotiation', icon: 'bi-briefcase' },
    { label: 'Converted', value: 'Converted', icon: 'bi-check-circle' },
  ];

  protected readonly dropdownItems: CfDropdownItem[] = [
    { id: 'view', label: 'View details', icon: 'bi-eye' },
    { id: 'assign', label: 'Assign owner', icon: 'bi-person-plus' },
    { id: 'div', label: '', divider: true },
    { id: 'delete', label: 'Remove record', icon: 'bi-trash3', danger: true },
  ];

  protected readonly chartData: ChartConfiguration['data'] = {
    labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    datasets: [
      {
        label: 'Pipeline ($K)',
        data: [142, 168, 195, 224, 268, 312],
        borderColor: '#3B6FFF',
        backgroundColor: 'rgba(34, 211, 238, 0.14)',
        fill: true,
        tension: 0.35,
        pointRadius: 4,
      },
    ],
  };

  protected readonly timelineItems: CfTimelineEntry[] = [
    {
      id: '1',
      title: 'Lead converted to Customer',
      description: 'Vortex Systems upgraded to annual Enterprise seat tier.',
      actor: 'Aisha Khan',
      icon: 'bi-check2-circle',
      tone: 'success',
      timestamp: new Date(Date.now() - 1000 * 60 * 35).toISOString(),
      tag: 'Leads',
    },
    {
      id: '2',
      title: 'SLA Ticket Escalated',
      description: 'SSO SAML assertion ticket assigned to Senior Support.',
      actor: 'Rohan Mehta',
      icon: 'bi-life-preserver',
      tone: 'warning',
      timestamp: new Date(Date.now() - 1000 * 60 * 140).toISOString(),
      tag: 'Tickets',
    },
    {
      id: '3',
      title: 'Follow-up Demo Scheduled',
      description: 'Technical architecture walkthrough booked for Thursday.',
      actor: 'Elena Vance',
      icon: 'bi-calendar-event',
      tone: 'accent',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
      tag: 'Tasks',
    },
  ];

  protected readonly tableColumns: CfTableColumn<DemoAccountRow>[] = [
    { key: 'id', label: 'ID', mono: true, sortable: true, width: '110px' },
    { key: 'name', label: 'Customer', sortable: true },
    { key: 'company', label: 'Company', sortable: true },
    { key: 'stage', label: 'Status', type: 'badge', sortable: true },
    { key: 'value', label: 'ARR', type: 'currency', sortable: true, align: 'right' },
    { key: 'updatedAt', label: 'Updated', type: 'date', sortable: true },
  ];

  private readonly sampleRows: DemoAccountRow[] = [
    { id: 'CF-1041', name: 'Aarav Patel', company: 'Vortex Systems', stage: 'Active', value: 84000, updatedAt: '2026-12-10' },
    { id: 'CF-1042', name: 'Maya Lin', company: 'Nebula Cloud', stage: 'Negotiation', value: 120000, updatedAt: '2026-12-11' },
    { id: 'CF-1043', name: 'Kabir Nair', company: 'Orbit Freight', stage: 'Prospect', value: 42000, updatedAt: '2026-12-09' },
    { id: 'CF-1044', name: 'Sofia Alvarez', company: 'Pulse Health', stage: 'Converted', value: 65000, updatedAt: '2026-12-08' },
    { id: 'CF-1045', name: 'Liam Brooks', company: 'Veritas AI', stage: 'Active', value: 98000, updatedAt: '2026-12-12' },
    { id: 'CF-1046', name: 'Neha Kulkarni', company: 'Indus FinTech', stage: 'Inactive', value: 18500, updatedAt: '2026-11-29' },
  ];

  protected readonly filteredRows = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    if (!q) return this.sampleRows;
    return this.sampleRows.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.company.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q),
    );
  });

  protected readonly visibleRows = computed(() => {
    if (this.tableState() !== 'ready') return [];
    const start = (this.tablePage() - 1) * this.tablePageSize();
    return this.filteredRows().slice(start, start + this.tablePageSize());
  });

  protected readonly calendarItems: CfCalendarItem[] = [
    {
      id: 't1',
      title: 'Enterprise Demo — Vortex',
      date: new Date().toISOString().slice(0, 10),
      timeLabel: '11:00',
      priority: 'High',
    },
    {
      id: 't2',
      title: 'Renewal Check-in — Nebula',
      date: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
      timeLabel: '14:30',
      priority: 'Medium',
    },
    {
      id: 't3',
      title: 'Urgent Security Review',
      date: new Date(Date.now() + 86400000 * 4).toISOString().slice(0, 10),
      timeLabel: '16:00',
      priority: 'Urgent',
    },
  ];

  protected fireToast(): void {
    this.toast.success('Action completed', 'ConnectFlow toast stack updated cleanly.');
  }

  protected async fireConfirm(): Promise<void> {
    const accepted = await this.confirm.confirmDelete('Sample Deal CF-1041');
    if (accepted) {
      this.toast.warning('Confirmed', 'Delete action confirmed via ConfirmService.');
    }
  }

  protected onDropdownSelect(item: CfDropdownItem): void {
    this.toast.info('Menu Action', `Selected "${item.label}".`);
  }

  protected onCalendarItem(item: CfCalendarItem): void {
    this.toast.info('Scheduled Task', `${item.title} (${item.date})`);
  }

  protected saveModal(): void {
    this.modalOpen.set(false);
    this.toast.success('Saved', 'Modal changes persisted.');
  }
}
