import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ChartConfiguration } from 'chart.js';
import { PRIORITY_LEVELS, PriorityLevel } from '../../core/constants/statuses';
import { Ticket } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { CrmDataStore } from '../../core/services/crm-data.store';
import { ToastService } from '../../core/services/toast.service';
import {
  CfButtonComponent,
  CfCardComponent,
  CfChartWrapperComponent,
  CfDataTableComponent,
  CfInputComponent,
  CfModalComponent,
  CfPageHeaderComponent,
  CfSearchBarComponent,
  CfSelectComponent,
  CfSelectOption,
  CfStatCardComponent,
  CfTableColumn,
  CfTabsComponent,
  CfTabItem,
} from '../../shared';

@Component({
  selector: 'cf-tickets',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    CfButtonComponent,
    CfCardComponent,
    CfChartWrapperComponent,
    CfDataTableComponent,
    CfInputComponent,
    CfModalComponent,
    CfPageHeaderComponent,
    CfSearchBarComponent,
    CfSelectComponent,
    CfStatCardComponent,
    CfTabsComponent,
  ],
  template: `
    <cf-page-header
      [title]="isPortal() ? 'My Support Tickets' : 'Support Tickets'"
      description="Track SLA response targets, triage priorities, and collaborate in threaded ticket conversations."
    >
      <div page-actions>
        <cf-button variant="primary" icon="bi-plus-lg" (clicked)="openCreate()">Create Ticket</cf-button>
      </div>

      <div page-filters class="w-100 d-flex flex-wrap align-items-center justify-content-between gap-3">
        <cf-tabs [items]="statusTabs()" [(activeTab)]="statusTab" variant="pills" />
        <div class="d-flex flex-wrap gap-2">
          <div style="width: 240px;">
            <cf-search-bar [(query)]="search" [compact]="true" placeholder="Search ticket ID, subject..." />
          </div>
          <div style="width: 150px;">
            <cf-select
              [options]="priorityFilterOptions"
              [ngModel]="priorityFilter()"
              (ngModelChange)="priorityFilter.set($event ?? 'ALL')"
            />
          </div>
        </div>
      </div>
    </cf-page-header>

    <!-- Support Dashboard Stats + SLA Chart -->
    <div class="row g-3 mb-4">
      <div class="col-6 col-xl-2">
        <cf-stat-card label="Open" [numericValue]="openCount()" icon="bi-exclamation-circle" tone="danger" />
      </div>
      <div class="col-6 col-xl-2">
        <cf-stat-card label="In Progress" [numericValue]="progressCount()" icon="bi-arrow-repeat" tone="primary" />
      </div>
      <div class="col-6 col-xl-2">
        <cf-stat-card label="Resolved" [numericValue]="resolvedCount()" icon="bi-check2-circle" tone="success" />
      </div>
      <div class="col-6 col-xl-2">
        <cf-stat-card label="Avg Response" value="18m" icon="bi-stopwatch" tone="accent" helper="SLA target met" />
      </div>
      <div class="col-12 col-xl-4">
        <cf-card title="SLA Compliance by Priority" padding="sm">
          <cf-chart-wrapper type="bar" [data]="slaChart()" height="108px" />
        </cf-card>
      </div>
    </div>

    <cf-data-table
      [columns]="columns"
      [rows]="paged()"
      [total]="filtered().length"
      [(page)]="page"
      [(pageSize)]="pageSize"
      [selectable]="false"
      emptyActionLabel="Create Ticket"
      (rowClick)="openTicket($event)"
      (emptyAction)="openCreate()"
    />

    <!-- Create Ticket Modal -->
    <cf-modal [open]="createOpen()" title="Create Support Ticket" size="md" (closed)="createOpen.set(false)">
      <form [formGroup]="form" class="row g-3" (ngSubmit)="saveTicket()">
        <div class="col-12">
          <cf-input label="Subject" placeholder="Describe the issue briefly" [required]="true" formControlName="subject" />
        </div>
        @if (!isPortal()) {
          <div class="col-12 col-md-6">
            <cf-select label="Customer" [options]="customerOptions()" [searchable]="true" formControlName="customerId" />
          </div>
          <div class="col-12 col-md-6">
            <cf-select label="Assign Agent" [options]="employeeOptions()" [searchable]="true" formControlName="assignedToId" />
          </div>
        }
        <div class="col-12 col-md-6">
          <cf-select label="Category" [options]="categoryOptions" formControlName="category" />
        </div>
        <div class="col-12 col-md-6">
          <cf-select label="Priority" [options]="priorityOptions" formControlName="priority" />
        </div>
        <div class="col-12">
          <cf-input label="Description" placeholder="Steps to reproduce or workspace details..." [required]="true" formControlName="description" />
        </div>
      </form>
      <div modal-footer class="d-flex gap-2">
        <cf-button variant="secondary" (clicked)="createOpen.set(false)">Cancel</cf-button>
        <cf-button variant="primary" (clicked)="saveTicket()">Submit Ticket</cf-button>
      </div>
    </cf-modal>
  `,
})
export class TicketsComponent {
  private readonly store = inject(CrmDataStore);
  private readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  protected readonly statusTab = signal('all');
  protected readonly search = signal('');
  protected readonly priorityFilter = signal('ALL');
  protected readonly page = signal(1);
  protected readonly pageSize = signal(10);
  protected readonly createOpen = signal(false);

  protected readonly isPortal = computed(() => this.auth.userRole() === 'customer');

  protected readonly categoryOptions: CfSelectOption<Ticket['category']>[] = [
    { label: 'Technical', value: 'Technical' },
    { label: 'Billing', value: 'Billing' },
    { label: 'Onboarding', value: 'Onboarding' },
    { label: 'Account', value: 'Account' },
    { label: 'Feature Request', value: 'Feature Request' },
  ];

  protected readonly priorityOptions: CfSelectOption<PriorityLevel>[] = PRIORITY_LEVELS.map((p) => ({
    label: p,
    value: p,
  }));

  protected readonly priorityFilterOptions: CfSelectOption[] = [
    { label: 'All Priorities', value: 'ALL' },
    ...this.priorityOptions,
  ];

  protected readonly customerOptions = computed<CfSelectOption[]>(() =>
    this.store.customers().map((c) => ({ label: `${c.name} (${c.company})`, value: c.id })),
  );

  protected readonly employeeOptions = computed<CfSelectOption[]>(() =>
    this.store.employees().map((e) => ({ label: e.name, value: e.id })),
  );

  protected readonly form = this.fb.nonNullable.group({
    subject: ['', Validators.required],
    description: ['', Validators.required],
    category: ['Technical' as Ticket['category']],
    priority: ['Medium' as PriorityLevel],
    customerId: ['CUST-0001'],
    assignedToId: ['EMP-0001'],
  });

  protected readonly columns: CfTableColumn<Ticket>[] = [
    { key: 'id', label: 'Ticket ID', mono: true, sortable: true, width: '115px' },
    { key: 'subject', label: 'Subject', sortable: true },
    { key: 'customerName', label: 'Customer', sortable: true },
    { key: 'category', label: 'Category' },
    { key: 'priority', label: 'Priority', type: 'badge' },
    { key: 'status', label: 'Status', type: 'badge' },
    { key: 'assignedToName', label: 'Assignee' },
    { key: 'updatedAt', label: 'Updated', type: 'date' },
  ];

  private readonly qp = toSignal(this.route.queryParamMap);

  constructor() {
    effect(() => {
      const p = this.qp();
      if (!p) return;
      if (p.get('action') === 'new') {
        this.openCreate();
        void this.router.navigate([], { relativeTo: this.route, queryParams: {}, replaceUrl: true });
      }
      const id = p.get('ticketId') ?? p.get('selected');
      if (id) {
        const base = this.isPortal() ? '/portal/tickets' : '/tickets';
        void this.router.navigate([base, id]);
      }
    });
  }

  protected readonly openCount = computed(
    () => this.store.scopedTickets().filter((t) => t.status === 'Open').length,
  );
  protected readonly progressCount = computed(
    () => this.store.scopedTickets().filter((t) => t.status === 'In Progress').length,
  );
  protected readonly resolvedCount = computed(
    () => this.store.scopedTickets().filter((t) => t.status === 'Resolved').length,
  );

  protected readonly statusTabs = computed<CfTabItem[]>(() => [
    { id: 'all', label: 'All', badge: this.store.scopedTickets().length },
    { id: 'Open', label: 'Open', badge: this.openCount() },
    { id: 'In Progress', label: 'In Progress', badge: this.progressCount() },
    { id: 'Resolved', label: 'Resolved', badge: this.resolvedCount() },
  ]);

  protected readonly filtered = computed(() => {
    const tab = this.statusTab();
    const q = this.search().trim().toLowerCase();
    const prio = this.priorityFilter();
    return this.store.scopedTickets().filter((t) => {
      if (tab !== 'all' && t.status !== tab) return false;
      if (prio !== 'ALL' && t.priority !== prio) return false;
      if (!q) return true;
      return (
        t.id.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.customerName.toLowerCase().includes(q)
      );
    });
  });

  protected readonly paged = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.filtered().slice(start, start + this.pageSize());
  });

  protected readonly slaChart = computed<ChartConfiguration['data']>(() => ({
    labels: PRIORITY_LEVELS,
    datasets: [
      {
        label: 'Within SLA %',
        data: [98, 95, 91, 86],
        backgroundColor: ['#10B981', '#22D3EE', '#F59E0B', '#F43F5E'],
        borderRadius: 4,
      },
    ],
  }));

  protected openCreate(): void {
    this.form.reset({
      subject: '',
      description: '',
      category: 'Technical',
      priority: 'Medium',
      customerId: this.auth.currentUser()?.customerId ?? this.store.customers()[0]?.id ?? 'CUST-0001',
      assignedToId: this.store.employees()[0]?.id ?? 'EMP-0001',
    });
    this.createOpen.set(true);
  }

  protected saveTicket(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const cust = this.store.customers().find((c) => c.id === v.customerId);
    const emp = this.store.employees().find((e) => e.id === v.assignedToId);

    const ticket = this.store.createTicket({
      subject: v.subject,
      description: v.description,
      category: v.category,
      priority: v.priority,
      customerId: cust?.id ?? this.auth.currentUser()?.customerId ?? 'CUST-0001',
      customerName: cust?.name ?? this.auth.currentUser()?.name ?? 'Customer',
      assignedToId: emp?.id ?? 'EMP-0001',
      assignedToName: emp?.name ?? 'Aisha Khan',
    });
    this.createOpen.set(false);
    this.toast.success('Ticket created', `${ticket.id} opened.`);
    this.openTicket(ticket);
  }

  protected openTicket(t: Ticket): void {
    const base = this.isPortal() ? '/portal/tickets' : '/tickets';
    void this.router.navigate([base, t.id]);
  }
}
