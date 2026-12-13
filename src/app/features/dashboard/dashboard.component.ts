import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ChartConfiguration } from 'chart.js';
import { LEAD_STAGES } from '../../core/constants/statuses';
import { CrmTask } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { CrmDataStore } from '../../core/services/crm-data.store';
import { CsvService } from '../../core/services/csv.service';
import { ToastService } from '../../core/services/toast.service';
import { formatDisplayDate } from '../../core/utils/date';
import {
  CfAvatarComponent,
  CfBadgeComponent,
  CfButtonComponent,
  CfCardComponent,
  CfChartWrapperComponent,
  CfDatepickerComponent,
  CfStatCardComponent,
  CfTimelineComponent,
  CfTimelineEntry,
} from '../../shared';

type DatePreset = 'today' | '7d' | '30d' | '90d' | 'custom';

@Component({
  selector: 'cf-dashboard',
  imports: [
    FormsModule,
    RouterLink,
    CfAvatarComponent,
    CfBadgeComponent,
    CfButtonComponent,
    CfCardComponent,
    CfChartWrapperComponent,
    CfDatepickerComponent,
    CfStatCardComponent,
    CfTimelineComponent,
  ],
  template: `
    <!-- Greeting & Controls Row -->
    <section class="dash-hero">
      <div>
        <h1 class="dash-hero__title">{{ greetingText() }}, {{ firstName() }}</h1>
        <p class="dash-hero__sub">
          @if (store.isEmployeeScope()) {
            Personal workspace metrics scoped to your assigned customers, leads, tasks, and tickets.
          } @else {
            Real-time organization overview across revenue pipeline, customer growth, and support SLA.
          }
        </p>
      </div>

      <div class="dash-hero__controls">
        <div class="dash-presets" role="group" aria-label="Date range filter">
          @for (p of datePresets; track p.id) {
            <button
              type="button"
              class="dash-preset-btn"
              [class.is-active]="datePreset() === p.id"
              (click)="datePreset.set(p.id)"
            >
              {{ p.label }}
            </button>
          }
        </div>

        <cf-button
          variant="secondary"
          size="sm"
          icon="bi-arrow-clockwise"
          [class.is-spinning]="refreshing()"
          (clicked)="refreshDashboard()"
        >
          Refresh
        </cf-button>

        <cf-button variant="primary" size="sm" icon="bi-download" (clicked)="exportSummary()">
          Export
        </cf-button>
      </div>
    </section>

    @if (datePreset() === 'custom') {
      <div class="dash-custom-range cf-glass mb-4">
        <div class="dash-custom-range__field">
          <cf-datepicker label="From" [ngModel]="customFrom()" (ngModelChange)="customFrom.set($event)" />
        </div>
        <div class="dash-custom-range__field">
          <cf-datepicker label="To" [ngModel]="customTo()" (ngModelChange)="customTo.set($event)" />
        </div>
      </div>
    }

    <!-- Shortcuts Row -->
    <section class="dash-shortcuts mb-4" aria-label="Quick shortcuts">
      <a [routerLink]="['/customers']" [queryParams]="{ action: 'new' }" class="shortcut-pill">
        <i class="bi bi-person-plus" aria-hidden="true"></i>
        <span>Add Customer</span>
      </a>
      <a [routerLink]="['/leads']" [queryParams]="{ action: 'new' }" class="shortcut-pill">
        <i class="bi bi-funnel" aria-hidden="true"></i>
        <span>Add Lead</span>
      </a>
      <a [routerLink]="['/tasks']" [queryParams]="{ action: 'new' }" class="shortcut-pill">
        <i class="bi bi-check2-square" aria-hidden="true"></i>
        <span>Create Task</span>
      </a>
      <a [routerLink]="['/tickets']" [queryParams]="{ action: 'new' }" class="shortcut-pill">
        <i class="bi bi-life-preserver" aria-hidden="true"></i>
        <span>New Ticket</span>
      </a>
      @if (!store.isEmployeeScope()) {
        <a routerLink="/reports" class="shortcut-pill">
          <i class="bi bi-bar-chart-line" aria-hidden="true"></i>
          <span>View Reports</span>
        </a>
      }
    </section>

    <!-- 6 Stat Cards -->
    <section class="row g-3 mb-4" aria-label="Key metrics">
      <div class="col-12 col-sm-6 col-lg-4 col-xl-2">
        <cf-stat-card
          [label]="store.isEmployeeScope() ? 'My Customers' : 'Total Customers'"
          [numericValue]="filteredCustomers().length"
          icon="bi-people"
          tone="primary"
          [trend]="12.4"
          [sparkline]="[18, 22, 25, 29, 34, 39, filteredCustomers().length || 1]"
        />
      </div>

      <div class="col-12 col-sm-6 col-lg-4 col-xl-2">
        @if (store.isEmployeeScope()) {
          <cf-stat-card
            label="My Pipeline"
            [numericValue]="pipelineValue()"
            prefix="$"
            icon="bi-currency-dollar"
            tone="accent"
            [trend]="18.6"
            [sparkline]="[40, 52, 60, 74, 88, 105, 120]"
          />
        } @else {
          <cf-stat-card
            label="Total Employees"
            [numericValue]="store.employees().length"
            icon="bi-person-badge"
            tone="info"
            [trend]="8.3"
            [sparkline]="[8, 9, 10, 10, 11, 12, store.employees().length]"
          />
        }
      </div>

      <div class="col-12 col-sm-6 col-lg-4 col-xl-2">
        <cf-stat-card
          [label]="store.isEmployeeScope() ? 'My Leads' : 'Total Leads'"
          [numericValue]="filteredLeads().length"
          icon="bi-funnel"
          tone="accent"
          [trend]="19.2"
          [sparkline]="[25, 31, 36, 44, 52, 59, filteredLeads().length || 1]"
        />
      </div>

      <div class="col-12 col-sm-6 col-lg-4 col-xl-2">
        <cf-stat-card
          label="Active Leads"
          [numericValue]="activeLeadsCount()"
          icon="bi-lightning-charge"
          tone="success"
          [trend]="9.7"
          [sparkline]="[14, 18, 21, 24, 29, 34, activeLeadsCount() || 1]"
        />
      </div>

      <div class="col-12 col-sm-6 col-lg-4 col-xl-2">
        <cf-stat-card
          label="Pending Tasks"
          [numericValue]="pendingTasksCount()"
          icon="bi-check2-square"
          tone="warning"
          [trend]="-5.4"
          [sparkline]="[42, 39, 36, 35, 33, 30, pendingTasksCount() || 1]"
        />
      </div>

      <div class="col-12 col-sm-6 col-lg-4 col-xl-2">
        <cf-stat-card
          label="Open Tickets"
          [numericValue]="openTicketsCount()"
          icon="bi-life-preserver"
          tone="danger"
          [trend]="-11.2"
          [sparkline]="[24, 22, 19, 20, 17, 16, openTicketsCount() || 1]"
        />
      </div>
    </section>

    <!-- 5 Charts Grid -->
    <section class="row g-4 mb-4">
      <div class="col-12 col-lg-8">
        <cf-card title="Customer Growth" subtitle="Cumulative customer acquisition velocity">
          <cf-chart-wrapper type="line" [data]="customerGrowthChart()" height="260px" />
        </cf-card>
      </div>

      <div class="col-12 col-lg-4">
        <cf-card title="Task Completion" subtitle="Completed vs active workload">
          <div class="donut-wrap">
            <cf-chart-wrapper
              type="doughnut"
              [data]="taskCompletionChart()"
              [options]="donutOptions"
              height="260px"
            />
            <div class="donut-center">
              <strong class="cf-mono">{{ taskCompletionPercent() }}%</strong>
              <span>Completed</span>
            </div>
          </div>
        </cf-card>
      </div>

      <div class="col-12 col-lg-5">
        <cf-card title="Lead Conversion Pipeline" subtitle="Volume across all 6 stages">
          <cf-chart-wrapper type="bar" [data]="leadConversionChart()" height="250px" />
        </cf-card>
      </div>

      <div class="col-12 col-lg-4">
        <cf-card title="Employee Performance" subtitle="Monthly achieved revenue ($K)">
          <cf-chart-wrapper
            type="bar"
            [data]="employeePerfChart()"
            [options]="horizontalBarOptions"
            height="250px"
          />
        </cf-card>
      </div>

      <div class="col-12 col-lg-3">
        <cf-card title="Customer Distribution" subtitle="Breakdown by industry">
          <cf-chart-wrapper type="pie" [data]="industryPieChart()" height="250px" />
        </cf-card>
      </div>
    </section>

    <!-- 6 Widgets Grid -->
    <section class="row g-4">
      <!-- Pending Tasks (Checkable) -->
      <div class="col-12 col-lg-6 col-xl-4">
        <cf-card title="Pending Tasks" subtitle="Check off items to update completion metrics">
          <a card-actions routerLink="/tasks" class="widget-link">All tasks</a>
          <div class="widget-list">
            @for (task of pendingTaskRows(); track task.id) {
              <div class="task-row">
                <label class="task-row__check">
                  <input
                    type="checkbox"
                    [checked]="task.status === 'Completed'"
                    (change)="toggleTask(task)"
                  />
                  <span>{{ task.title }}</span>
                </label>
                <div class="task-row__meta">
                  <cf-badge [label]="task.priority" size="sm" />
                  <span class="cf-mono" [class.is-overdue]="isOverdue(task.dueDate)">
                    {{ formatShortDate(task.dueDate) }}
                  </span>
                </div>
              </div>
            } @empty {
              <p class="widget-empty">All pending tasks completed!</p>
            }
          </div>
        </cf-card>
      </div>

      <!-- Upcoming Follow-ups -->
      <div class="col-12 col-lg-6 col-xl-4">
        <cf-card title="Upcoming Follow-ups" subtitle="Scheduled lead outreach">
          <a card-actions routerLink="/leads" class="widget-link">Pipeline</a>
          <div class="widget-list">
            @for (lead of upcomingFollowUps(); track lead.id) {
              <a [routerLink]="['/leads']" [queryParams]="{ selected: lead.id }" class="widget-row">
                <div>
                  <strong>{{ lead.name }}</strong>
                  <span>{{ lead.company }} · {{ lead.stage }}</span>
                </div>
                <cf-badge
                  [label]="isOverdue(lead.followUpDate) ? 'Overdue' : formatShortDate(lead.followUpDate)"
                  [tone]="isOverdue(lead.followUpDate) ? 'danger' : 'accent'"
                  size="sm"
                />
              </a>
            } @empty {
              <p class="widget-empty">No upcoming follow-ups scheduled.</p>
            }
          </div>
        </cf-card>
      </div>

      <!-- Recent Activities -->
      <div class="col-12 col-lg-6 col-xl-4">
        <cf-card title="Recent Activities" subtitle="Latest workspace events">
          @if (!store.isEmployeeScope()) {
            <a card-actions routerLink="/activities" class="widget-link">Full log</a>
          }
          <cf-timeline [items]="recentTimeline()" />
        </cf-card>
      </div>

      <!-- Recent Customers -->
      <div class="col-12 col-lg-6 col-xl-4">
        <cf-card title="Recent Customers" subtitle="Newly added accounts">
          <a card-actions routerLink="/customers" class="widget-link">Directory</a>
          <div class="widget-list">
            @for (c of recentCustomers(); track c.id) {
              <a [routerLink]="['/customers']" [queryParams]="{ selected: c.id }" class="widget-row">
                <div class="d-flex align-items-center gap-2 min-w-0">
                  <cf-avatar [name]="c.name" size="sm" />
                  <div class="min-w-0">
                    <strong class="text-truncate d-block">{{ c.name }}</strong>
                    <span class="text-truncate d-block">{{ c.company }}</span>
                  </div>
                </div>
                <cf-badge [label]="c.status" size="sm" />
              </a>
            }
          </div>
        </cf-card>
      </div>

      <!-- Latest Leads -->
      <div class="col-12 col-lg-6 col-xl-4">
        <cf-card title="Latest Leads" subtitle="Newest pipeline prospects">
          <a card-actions routerLink="/leads" class="widget-link">View board</a>
          <div class="widget-list">
            @for (l of latestLeads(); track l.id) {
              <a [routerLink]="['/leads']" [queryParams]="{ selected: l.id }" class="widget-row">
                <div>
                  <strong>{{ l.name }}</strong>
                  <span>{{ l.company }} · <span class="cf-mono">\${{ l.expectedRevenue.toLocaleString() }}</span></span>
                </div>
                <cf-badge [label]="l.stage" size="sm" />
              </a>
            }
          </div>
        </cf-card>
      </div>

      <!-- Recent Support Tickets -->
      <div class="col-12 col-lg-6 col-xl-4">
        <cf-card title="Recent Support Tickets" subtitle="Customer issues & SLA status">
          <a card-actions routerLink="/tickets" class="widget-link">Support desk</a>
          <div class="widget-list">
            @for (t of recentTickets(); track t.id) {
              <a [routerLink]="['/tickets']" [queryParams]="{ selected: t.id }" class="widget-row">
                <div class="min-w-0">
                  <strong class="text-truncate d-block">{{ t.subject }}</strong>
                  <span><span class="cf-mono">{{ t.id }}</span> · {{ t.customerName }}</span>
                </div>
                <div class="d-flex align-items-center gap-1 flex-shrink-0">
                  <cf-badge [label]="t.priority" size="sm" [dot]="false" />
                  <cf-badge [label]="t.status" size="sm" />
                </div>
              </a>
            }
          </div>
        </cf-card>
      </div>
    </section>
  `,
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  protected readonly store = inject(CrmDataStore);
  private readonly auth = inject(AuthService);
  private readonly csv = inject(CsvService);
  private readonly toast = inject(ToastService);

  protected readonly datePreset = signal<DatePreset>('90d');
  protected readonly customFrom = signal(new Date(Date.now() - 86400000 * 30).toISOString().slice(0, 10));
  protected readonly customTo = signal(new Date().toISOString().slice(0, 10));
  protected readonly refreshing = signal(false);

  protected readonly datePresets: Array<{ id: DatePreset; label: string }> = [
    { id: 'today', label: 'Today' },
    { id: '7d', label: '7D' },
    { id: '30d', label: '30D' },
    { id: '90d', label: '90D' },
    { id: 'custom', label: 'Custom' },
  ];

  protected readonly firstName = computed(() => {
    const name = this.auth.currentUser()?.name ?? 'there';
    return name.split(' ')[0];
  });

  protected readonly greetingText = computed(() => {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good morning';
    if (hr < 17) return 'Good afternoon';
    return 'Good evening';
  });

  private readonly dateBounds = computed(() => {
    const preset = this.datePreset();
    const now = new Date();
    const to = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    if (preset === 'custom') {
      const f = new Date(`${this.customFrom()}T00:00:00`);
      const t = new Date(`${this.customTo()}T23:59:59`);
      return { from: Number.isNaN(f.getTime()) ? new Date(0) : f, to: Number.isNaN(t.getTime()) ? to : t };
    }
    const daysMap: Record<Exclude<DatePreset, 'custom'>, number> = {
      today: 0,
      '7d': 7,
      '30d': 30,
      '90d': 365,
    };
    const from = new Date(now);
    from.setDate(from.getDate() - daysMap[preset]);
    from.setHours(0, 0, 0, 0);
    return { from, to };
  });

  private inRange(iso: string): boolean {
    const { from, to } = this.dateBounds();
    const t = new Date(iso).getTime();
    return t >= from.getTime() && t <= to.getTime();
  }

  protected readonly filteredCustomers = computed(() =>
    this.store.scopedCustomers().filter((c) => this.inRange(c.createdAt)),
  );

  protected readonly filteredLeads = computed(() =>
    this.store.scopedLeads().filter((l) => this.inRange(l.createdAt)),
  );

  protected readonly filteredTasks = computed(() =>
    this.store.scopedTasks().filter((t) => this.inRange(t.createdAt)),
  );

  protected readonly filteredTickets = computed(() =>
    this.store.scopedTickets().filter((t) => this.inRange(t.createdAt)),
  );

  protected readonly activeLeadsCount = computed(
    () => this.filteredLeads().filter((l) => l.stage !== 'Converted' && l.stage !== 'Lost').length,
  );

  protected readonly pipelineValue = computed(() =>
    this.filteredLeads()
      .filter((l) => l.stage !== 'Lost')
      .reduce((sum, l) => sum + l.expectedRevenue, 0),
  );

  protected readonly pendingTasksCount = computed(
    () => this.filteredTasks().filter((t) => t.status !== 'Completed').length,
  );

  protected readonly openTicketsCount = computed(
    () => this.filteredTickets().filter((t) => t.status !== 'Resolved').length,
  );

  protected readonly taskCompletionPercent = computed(() => {
    const list = this.store.scopedTasks();
    if (list.length === 0) return 0;
    const done = list.filter((t) => t.status === 'Completed').length;
    return Math.round((done / list.length) * 100);
  });

  protected readonly customerGrowthChart = computed<ChartConfiguration['data']>(() => {
    const list = this.store.scopedCustomers();
    const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const base = Math.max(4, Math.floor(list.length * 0.45));
    const points = months.map((_, i) => Math.min(list.length, base + Math.round(((list.length - base) * (i + 1)) / 6)));

    return {
      labels: months,
      datasets: [
        {
          label: 'Total Customers',
          data: points,
          borderColor: '#3B6FFF',
          backgroundColor: 'rgba(34, 211, 238, 0.16)',
          fill: true,
          tension: 0.35,
          pointRadius: 4,
          pointBackgroundColor: '#22D3EE',
        },
      ],
    };
  });

  protected readonly leadConversionChart = computed<ChartConfiguration['data']>(() => {
    const leads = this.filteredLeads();
    const counts = LEAD_STAGES.map((stage) => leads.filter((l) => l.stage === stage).length);
    return {
      labels: LEAD_STAGES,
      datasets: [
        {
          label: 'Leads',
          data: counts,
          backgroundColor: ['#3B6FFF', '#22D3EE', '#8B5CF6', '#F59E0B', '#10B981', '#F43F5E'],
          borderRadius: 6,
        },
      ],
    };
  });

  protected readonly employeePerfChart = computed<ChartConfiguration['data']>(() => {
    const top = [...this.store.employees()]
      .sort((a, b) => b.monthlyAchieved - a.monthlyAchieved)
      .slice(0, 6);
    return {
      labels: top.map((e) => e.name.split(' ')[0]),
      datasets: [
        {
          label: 'Achieved ($K)',
          data: top.map((e) => Math.round(e.monthlyAchieved / 1000)),
          backgroundColor: '#3B6FFF',
          borderRadius: 6,
        },
        {
          label: 'Target ($K)',
          data: top.map((e) => Math.round(e.monthlyTarget / 1000)),
          backgroundColor: 'rgba(34, 211, 238, 0.35)',
          borderRadius: 6,
        },
      ],
    };
  });

  protected readonly taskCompletionChart = computed<ChartConfiguration['data']>(() => {
    const tasks = this.store.scopedTasks();
    const done = tasks.filter((t) => t.status === 'Completed').length;
    const progress = tasks.filter((t) => t.status === 'In Progress').length;
    const pending = tasks.filter((t) => t.status === 'Pending').length;
    return {
      labels: ['Completed', 'In Progress', 'Pending'],
      datasets: [
        {
          data: [done, progress, pending],
          backgroundColor: ['#10B981', '#3B6FFF', '#F59E0B'],
          borderWidth: 0,
        },
      ],
    };
  });

  protected readonly industryPieChart = computed<ChartConfiguration['data']>(() => {
    const map = new Map<string, number>();
    for (const c of this.filteredCustomers()) {
      map.set(c.industry, (map.get(c.industry) ?? 0) + 1);
    }
    const entries = [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
    return {
      labels: entries.map(([k]) => k),
      datasets: [
        {
          data: entries.map(([, v]) => v),
          backgroundColor: ['#3B6FFF', '#22D3EE', '#10B981', '#8B5CF6', '#F59E0B'],
          borderWidth: 0,
        },
      ],
    };
  });

  protected readonly donutOptions: ChartConfiguration['options'] = {
    cutout: '72%' as never,
  } as ChartConfiguration['options'];

  protected readonly horizontalBarOptions: ChartConfiguration['options'] = {
    indexAxis: 'y',
  };

  protected readonly pendingTaskRows = computed(() =>
    this.store
      .scopedTasks()
      .filter((t) => t.status !== 'Completed')
      .slice(0, 6),
  );

  protected readonly upcomingFollowUps = computed(() =>
    [...this.store.scopedLeads()]
      .filter((l) => l.stage !== 'Converted' && l.stage !== 'Lost')
      .sort((a, b) => a.followUpDate.localeCompare(b.followUpDate))
      .slice(0, 5),
  );

  protected readonly recentCustomers = computed(() =>
    [...this.store.scopedCustomers()]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 5),
  );

  protected readonly latestLeads = computed(() =>
    [...this.store.scopedLeads()]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 5),
  );

  protected readonly recentTickets = computed(() =>
    [...this.store.scopedTickets()]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 5),
  );

  protected readonly recentTimeline = computed<CfTimelineEntry[]>(() =>
    this.store
      .activities()
      .slice(0, 5)
      .map((a) => ({
        id: a.id,
        title: a.targetLabel,
        description: a.description,
        actor: a.actorName,
        icon: a.module === 'Leads' ? 'bi-funnel' : a.module === 'Tickets' ? 'bi-life-preserver' : 'bi-check2-circle',
        tone: a.module === 'Leads' ? 'accent' : a.module === 'Tickets' ? 'warning' : 'success',
        timestamp: a.createdAt,
        tag: a.module,
      })),
  );

  protected toggleTask(task: CrmTask): void {
    const updated = this.store.toggleTaskComplete(task.id);
    if (updated) {
      this.toast.success(
        updated.status === 'Completed' ? 'Task completed' : 'Task reopened',
        updated.title,
      );
    }
  }

  protected refreshDashboard(): void {
    this.refreshing.set(true);
    setTimeout(() => {
      this.store.refreshAll();
      this.refreshing.set(false);
      this.toast.info('Dashboard refreshed', 'Latest telemetry loaded.');
    }, 350);
  }

  protected exportSummary(): void {
    this.csv.exportRows('connectflow-dashboard-summary.csv', [
      { metric: 'Customers', value: this.filteredCustomers().length },
      { metric: 'Leads', value: this.filteredLeads().length },
      { metric: 'Active Leads', value: this.activeLeadsCount() },
      { metric: 'Pipeline Value', value: this.pipelineValue() },
      { metric: 'Pending Tasks', value: this.pendingTasksCount() },
      { metric: 'Open Tickets', value: this.openTicketsCount() },
      { metric: 'Task Completion %', value: this.taskCompletionPercent() },
    ]);
    this.toast.success('Export ready', 'Downloaded connectflow-dashboard-summary.csv');
  }

  protected isOverdue(iso: string): boolean {
    return new Date(iso).getTime() < Date.now();
  }

  protected formatShortDate(iso: string): string {
    return formatDisplayDate(iso, 'DD MMM YYYY').slice(0, 6);
  }
}
