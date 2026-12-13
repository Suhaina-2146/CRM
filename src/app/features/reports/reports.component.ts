import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ChartConfiguration, ChartType } from 'chart.js';
import { LEAD_STAGES, PRIORITY_LEVELS } from '../../core/constants/statuses';
import { CrmDataStore } from '../../core/services/crm-data.store';
import { CsvService } from '../../core/services/csv.service';
import { ToastService } from '../../core/services/toast.service';
import {
  CfButtonComponent,
  CfCardComponent,
  CfChartWrapperComponent,
  CfDataTableComponent,
  CfPageHeaderComponent,
  CfSelectComponent,
  CfSelectOption,
  CfStatCardComponent,
  CfTableColumn,
  CfTabsComponent,
  CfTabItem,
} from '../../shared';

interface ReportRow {
  id: string;
  label: string;
  metricA: string;
  metricB: string;
  metricC: string;
}

@Component({
  selector: 'cf-reports',
  imports: [
    FormsModule,
    CfButtonComponent,
    CfCardComponent,
    CfChartWrapperComponent,
    CfDataTableComponent,
    CfPageHeaderComponent,
    CfSelectComponent,
    CfStatCardComponent,
    CfTabsComponent,
  ],
  template: `
    <cf-page-header
      title="Reports & Analytics"
      description="Cross-module intelligence with interactive charts, filtered tables, and CSV export."
    >
      <div page-actions class="d-flex align-items-center gap-2 flex-wrap">
        <div style="width: 150px;">
          <cf-select [options]="rangeOptions" [ngModel]="range()" (ngModelChange)="range.set($event ?? 'all')" />
        </div>
        <cf-button variant="primary" icon="bi-download" (clicked)="exportCsv()">Export CSV</cf-button>
      </div>

      <div page-filters class="w-100">
        <cf-tabs [items]="reportTabs" [(activeTab)]="activeTab" variant="underline" />
      </div>
    </cf-page-header>

    <!-- Summary Cards -->
    <div class="row g-3 mb-4">
      @for (stat of summaryStats(); track stat.label) {
        <div class="col-6 col-xl-3">
          <cf-stat-card
            [label]="stat.label"
            [value]="stat.value"
            [icon]="stat.icon"
            [tone]="stat.tone"
          />
        </div>
      }
    </div>

    <!-- Chart + Executive Summary -->
    <div class="row g-4 mb-4">
      <div class="col-12 col-lg-8">
        <cf-card [title]="chartTitle()" subtitle="Live aggregated breakdown from workspace records">
          <cf-chart-wrapper [type]="chartType()" [data]="chartData()" height="270px" />
        </cf-card>
      </div>
      <div class="col-12 col-lg-4">
        <cf-card title="Executive Summary" subtitle="Automated analytical takeaway">
          <p style="color: var(--text-secondary); font-size: var(--text-sm); line-height: 1.65;">
            {{ executiveSummary() }}
          </p>
        </cf-card>
      </div>
    </div>

    <!-- Report Table -->
    <cf-data-table
      [columns]="tableColumns()"
      [rows]="tableRows()"
      [total]="tableRows().length"
      [selectable]="false"
    />
  `,
})
export class ReportsComponent {
  private readonly store = inject(CrmDataStore);
  private readonly csv = inject(CsvService);
  private readonly toast = inject(ToastService);

  protected readonly activeTab = signal('customer');
  protected readonly range = signal<'7d' | '30d' | '90d' | 'all'>('all');

  protected readonly reportTabs: CfTabItem[] = [
    { id: 'customer', label: 'Customer', icon: 'bi-people' },
    { id: 'lead', label: 'Lead', icon: 'bi-funnel' },
    { id: 'conversion', label: 'Conversion', icon: 'bi-graph-up-arrow' },
    { id: 'employee', label: 'Employee Performance', icon: 'bi-person-badge' },
    { id: 'task', label: 'Task', icon: 'bi-check2-square' },
    { id: 'support', label: 'Support', icon: 'bi-life-preserver' },
  ];

  protected readonly rangeOptions: CfSelectOption<'7d' | '30d' | '90d' | 'all'>[] = [
    { label: 'Last 7 days', value: '7d' },
    { label: 'Last 30 days', value: '30d' },
    { label: 'Last 90 days', value: '90d' },
    { label: 'All time', value: 'all' },
  ];

  private inRange(iso: string): boolean {
    const r = this.range();
    if (r === 'all') return true;
    const days = r === '7d' ? 7 : r === '30d' ? 30 : 90;
    return Date.now() - new Date(iso).getTime() <= days * 86400000;
  }

  protected readonly chartTitle = computed(() => {
    const found = this.reportTabs.find((t) => t.id === this.activeTab());
    return `${found?.label ?? 'Workspace'} Breakdown`;
  });

  protected readonly chartType = computed<ChartType>(() => {
    const t = this.activeTab();
    if (t === 'task' || t === 'support') return 'doughnut';
    if (t === 'conversion') return 'line';
    return 'bar';
  });

  protected readonly summaryStats = computed(() => {
    const customers = this.store.customers().filter((c) => this.inRange(c.createdAt));
    const leads = this.store.leads().filter((l) => this.inRange(l.createdAt));
    const tasks = this.store.tasks().filter((t) => this.inRange(t.createdAt));
    const tickets = this.store.tickets().filter((t) => this.inRange(t.createdAt));
    const tab = this.activeTab();

    if (tab === 'customer') {
      const arr = customers.reduce((s, c) => s + c.annualRevenue, 0);
      return [
        { label: 'Total Customers', value: customers.length, icon: 'bi-people', tone: 'primary' as const },
        { label: 'Active', value: customers.filter((c) => c.status === 'Active').length, icon: 'bi-check-circle', tone: 'success' as const },
        { label: 'Prospects', value: customers.filter((c) => c.status === 'Prospect').length, icon: 'bi-stars', tone: 'accent' as const },
        { label: 'Total ARR', value: `$${arr.toLocaleString()}`, icon: 'bi-currency-dollar', tone: 'info' as const },
      ];
    }
    if (tab === 'lead' || tab === 'conversion') {
      const converted = leads.filter((l) => l.stage === 'Converted').length;
      const rate = leads.length ? Math.round((converted / leads.length) * 100) : 0;
      const value = leads.reduce((s, l) => s + l.expectedRevenue, 0);
      return [
        { label: 'Total Leads', value: leads.length, icon: 'bi-funnel', tone: 'primary' as const },
        { label: 'Converted', value: converted, icon: 'bi-check2-circle', tone: 'success' as const },
        { label: 'Conversion Rate', value: `${rate}%`, icon: 'bi-percent', tone: 'accent' as const },
        { label: 'Pipeline Value', value: `$${value.toLocaleString()}`, icon: 'bi-cash-stack', tone: 'warning' as const },
      ];
    }
    if (tab === 'employee') {
      const emps = this.store.employees();
      const totalAch = emps.reduce((s, e) => s + e.monthlyAchieved, 0);
      return [
        { label: 'Team Members', value: emps.length, icon: 'bi-person-badge', tone: 'primary' as const },
        { label: 'Active Staff', value: emps.filter((e) => e.status === 'Active').length, icon: 'bi-check-circle', tone: 'success' as const },
        { label: 'Monthly Achieved', value: `$${totalAch.toLocaleString()}`, icon: 'bi-graph-up', tone: 'accent' as const },
        { label: 'Tickets Resolved', value: emps.reduce((s, e) => s + e.ticketsResolved, 0), icon: 'bi-life-preserver', tone: 'info' as const },
      ];
    }
    if (tab === 'task') {
      const done = tasks.filter((t) => t.status === 'Completed').length;
      return [
        { label: 'Total Tasks', value: tasks.length, icon: 'bi-list-check', tone: 'primary' as const },
        { label: 'Completed', value: done, icon: 'bi-check2-all', tone: 'success' as const },
        { label: 'Pending', value: tasks.filter((t) => t.status === 'Pending').length, icon: 'bi-hourglass', tone: 'warning' as const },
        { label: 'Completion %', value: `${tasks.length ? Math.round((done / tasks.length) * 100) : 0}%`, icon: 'bi-pie-chart', tone: 'accent' as const },
      ];
    }
    return [
      { label: 'Total Tickets', value: tickets.length, icon: 'bi-ticket', tone: 'primary' as const },
      { label: 'Open', value: tickets.filter((t) => t.status === 'Open').length, icon: 'bi-exclamation-circle', tone: 'danger' as const },
      { label: 'In Progress', value: tickets.filter((t) => t.status === 'In Progress').length, icon: 'bi-arrow-repeat', tone: 'warning' as const },
      { label: 'Resolved', value: tickets.filter((t) => t.status === 'Resolved').length, icon: 'bi-check2-circle', tone: 'success' as const },
    ];
  });

  protected readonly chartData = computed<ChartConfiguration['data']>(() => {
    const tab = this.activeTab();
    if (tab === 'customer') {
      const regions = new Map<string, number>();
      for (const c of this.store.customers().filter((x) => this.inRange(x.createdAt))) {
        regions.set(c.region, (regions.get(c.region) ?? 0) + 1);
      }
      return {
        labels: [...regions.keys()],
        datasets: [{ label: 'Customers', data: [...regions.values()], backgroundColor: '#3B6FFF', borderRadius: 6 }],
      };
    }
    if (tab === 'lead') {
      const leads = this.store.leads().filter((x) => this.inRange(x.createdAt));
      return {
        labels: LEAD_STAGES,
        datasets: [{ label: 'Leads', data: LEAD_STAGES.map((s) => leads.filter((l) => l.stage === s).length), backgroundColor: '#22D3EE', borderRadius: 6 }],
      };
    }
    if (tab === 'conversion') {
      return {
        labels: ['New -> Contacted', 'Contacted -> Interested', 'Interested -> Negotiation', 'Negotiation -> Converted'],
        datasets: [{ label: 'Stage Conversion %', data: [78, 62, 49, 34], borderColor: '#10B981', backgroundColor: 'rgba(16, 185, 129, 0.16)', fill: true, tension: 0.3 }],
      };
    }
    if (tab === 'employee') {
      const emps = this.store.employees().slice(0, 8);
      return {
        labels: emps.map((e) => e.name.split(' ')[0]),
        datasets: [{ label: 'Monthly Revenue ($K)', data: emps.map((e) => Math.round(e.monthlyAchieved / 1000)), backgroundColor: '#8B5CF6', borderRadius: 6 }],
      };
    }
    if (tab === 'task') {
      const tasks = this.store.tasks().filter((x) => this.inRange(x.createdAt));
      return {
        labels: ['Pending', 'In Progress', 'Completed'],
        datasets: [{ data: ['Pending', 'In Progress', 'Completed'].map((s) => tasks.filter((t) => t.status === s).length), backgroundColor: ['#F59E0B', '#3B6FFF', '#10B981'], borderWidth: 0 }],
      };
    }
    const tickets = this.store.tickets().filter((x) => this.inRange(x.createdAt));
    return {
      labels: PRIORITY_LEVELS,
      datasets: [{ data: PRIORITY_LEVELS.map((p) => tickets.filter((t) => t.priority === p).length), backgroundColor: ['#64748B', '#22D3EE', '#F59E0B', '#F43F5E'], borderWidth: 0 }],
    };
  });

  protected readonly executiveSummary = computed(() => {
    const stats = this.summaryStats();
    return `In the selected "${this.range()}" window for ${this.chartTitle()}, ConnectFlow recorded ${stats[0].value} primary items with ${stats[1].value} in ${stats[1].label.toLowerCase()}. Key throughput indicator (${stats[2].label}) currently stands at ${stats[2].value}, alongside ${stats[3].label.toLowerCase()} of ${stats[3].value}.`;
  });

  protected readonly tableColumns = computed<CfTableColumn<ReportRow>[]>(() => [
    { key: 'id', label: 'Code', mono: true, width: '110px' },
    { key: 'label', label: 'Segment / Entity', sortable: true },
    { key: 'metricA', label: 'Primary Metric', mono: true, sortable: true },
    { key: 'metricB', label: 'Secondary', mono: true, sortable: true },
    { key: 'metricC', label: 'Status / Notes', sortable: true },
  ]);

  protected readonly tableRows = computed<ReportRow[]>(() => {
    const tab = this.activeTab();
    if (tab === 'customer') {
      return this.store.customers().slice(0, 15).map((c) => ({
        id: c.id,
        label: `${c.name} (${c.company})`,
        metricA: `$${c.annualRevenue.toLocaleString()}`,
        metricB: c.region,
        metricC: c.status,
      }));
    }
    if (tab === 'lead' || tab === 'conversion') {
      return this.store.leads().slice(0, 15).map((l) => ({
        id: l.id,
        label: `${l.name} — ${l.company}`,
        metricA: `$${l.expectedRevenue.toLocaleString()}`,
        metricB: l.source,
        metricC: l.stage,
      }));
    }
    if (tab === 'employee') {
      return this.store.employees().map((e) => ({
        id: e.id,
        label: e.name,
        metricA: `$${e.monthlyAchieved.toLocaleString()}`,
        metricB: `${e.conversionRate}% conv.`,
        metricC: `${e.ticketsResolved} tickets`,
      }));
    }
    if (tab === 'task') {
      return this.store.tasks().slice(0, 15).map((t) => ({
        id: t.id,
        label: t.title,
        metricA: t.priority,
        metricB: t.assignedToName,
        metricC: t.status,
      }));
    }
    return this.store.tickets().slice(0, 15).map((t) => ({
      id: t.id,
      label: t.subject,
      metricA: t.priority,
      metricB: t.customerName,
      metricC: t.status,
    }));
  });

  protected exportCsv(): void {
    this.csv.exportRows(`connectflow-report-${this.activeTab()}.csv`, this.tableRows());
    this.toast.success('Report exported', `Downloaded ${this.activeTab()} report CSV.`);
  }
}
