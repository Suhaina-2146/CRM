import { Component, TemplateRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CustomerStatus } from '../../core/constants/statuses';
import { Customer } from '../../core/models';
import { ConfirmService } from '../../core/services/confirm.service';
import { CrmDataStore } from '../../core/services/crm-data.store';
import { CsvService } from '../../core/services/csv.service';
import { ToastService } from '../../core/services/toast.service';
import { sortItems } from '../../core/utils/sort-filter';
import {
  CfAvatarComponent,
  CfButtonComponent,
  CfDataTableComponent,
  CfDatepickerComponent,
  CfDropdownComponent,
  CfDropdownItem,
  CfInputComponent,
  CfModalComponent,
  CfPageHeaderComponent,
  CfSearchBarComponent,
  CfSelectComponent,
  CfSelectOption,
  CfStatCardComponent,
  CfTableColumn,
  CfTableSort,
} from '../../shared';

@Component({
  selector: 'cf-customers-list',
  imports: [
    FormsModule,
    ReactiveFormsModule,
    CfAvatarComponent,
    CfButtonComponent,
    CfDataTableComponent,
    CfDatepickerComponent,
    CfDropdownComponent,
    CfInputComponent,
    CfModalComponent,
    CfPageHeaderComponent,
    CfSearchBarComponent,
    CfSelectComponent,
    CfStatCardComponent,
  ],
  template: `
    <cf-page-header
      title="Customers"
      description="Manage customer accounts, ownership assignments, communication logs, and annual revenue."
    >
      <div page-actions class="d-flex gap-2 flex-wrap">
        <cf-button variant="secondary" icon="bi-funnel" (clicked)="showFilters.set(!showFilters())">
          Filters
        </cf-button>
        <cf-button variant="secondary" icon="bi-download" (clicked)="exportCsv()">
          Export CSV
        </cf-button>
        <cf-button variant="primary" icon="bi-plus-lg" (clicked)="openCreate()">
          Add Customer
        </cf-button>
      </div>
    </cf-page-header>

    <!-- Overview Stat Cards -->
    <div class="row g-3 mb-4">
      <div class="col-6 col-xl-3">
        <cf-stat-card label="Total Customers" [numericValue]="filtered().length" icon="bi-people" tone="primary" />
      </div>
      <div class="col-6 col-xl-3">
        <cf-stat-card label="Active Accounts" [numericValue]="activeCount()" icon="bi-check-circle" tone="success" />
      </div>
      <div class="col-6 col-xl-3">
        <cf-stat-card label="Prospects" [numericValue]="prospectCount()" icon="bi-stars" tone="accent" />
      </div>
      <div class="col-6 col-xl-3">
        <cf-stat-card label="Total ARR" [numericValue]="totalRevenue()" prefix="$" icon="bi-currency-dollar" tone="info" />
      </div>
    </div>

    <!-- Filter Drawer / Panel -->
    @if (showFilters()) {
      <section class="cf-glass filter-panel mb-4">
        <div class="row g-3 align-items-end">
          <div class="col-12 col-sm-6 col-lg-3">
            <cf-select
              label="Status"
              [options]="statusFilterOptions"
              [ngModel]="statusFilter()"
              (ngModelChange)="statusFilter.set($event ?? 'ALL'); page.set(1)"
            />
          </div>
          <div class="col-12 col-sm-6 col-lg-3">
            <cf-select
              label="Assigned Employee"
              [options]="ownerFilterOptions()"
              [searchable]="true"
              [ngModel]="ownerFilter()"
              (ngModelChange)="ownerFilter.set($event ?? 'ALL'); page.set(1)"
            />
          </div>
          <div class="col-12 col-sm-6 col-lg-2">
            <cf-datepicker
              label="Created From"
              [ngModel]="dateFrom()"
              (ngModelChange)="dateFrom.set($event); page.set(1)"
            />
          </div>
          <div class="col-12 col-sm-6 col-lg-2">
            <cf-datepicker
              label="Created To"
              [ngModel]="dateTo()"
              (ngModelChange)="dateTo.set($event); page.set(1)"
            />
          </div>
          <div class="col-12 col-lg-2 d-flex justify-content-end">
            <cf-button variant="ghost" size="sm" icon="bi-x-circle" (clicked)="clearFilters()">
              Reset Filters
            </cf-button>
          </div>
        </div>
      </section>
    }

    <!-- Custom Cell Templates -->
    <ng-template #customerCell let-row>
      <div class="d-flex align-items-center gap-2">
        <cf-avatar [name]="row.name" size="sm" />
        <div>
          <strong class="d-block" style="font-size: var(--text-sm);">{{ row.name }}</strong>
          <span style="font-size: 11.5px; color: var(--text-secondary);">{{ row.email }}</span>
        </div>
      </div>
    </ng-template>

    <ng-template #ownerCell let-row>
      <div class="d-flex align-items-center gap-2">
        <cf-avatar [name]="row.assignedToName" size="xs" />
        <span style="font-size: var(--text-xs);">{{ row.assignedToName }}</span>
      </div>
    </ng-template>

    <ng-template #actionsCell let-row>
      <cf-dropdown
        [items]="rowActionItems"
        align="right"
        (itemSelected)="onRowAction($event, row)"
      >
        <cf-button dropdown-trigger variant="icon" size="sm" icon="bi-three-dots-vertical" ariaLabel="Customer actions" />
      </cf-dropdown>
    </ng-template>

    <!-- Data Table -->
    <cf-data-table
      [columns]="columns()"
      [rows]="pagedRows()"
      [total]="filtered().length"
      [(page)]="page"
      [(pageSize)]="pageSize"
      [(sort)]="sort"
      [(selectedIds)]="selectedIds"
      [rowActionsTemplate]="actionsCell"
      emptyActionLabel="Add Customer"
      (rowClick)="openDetail($event)"
      (emptyAction)="openCreate()"
    >
      <div table-toolbar-left style="min-width: 260px;">
        <cf-search-bar
          [(query)]="search"
          [compact]="true"
          placeholder="Search name, email, company, ID..."
        />
      </div>

      <div bulk-actions class="d-flex align-items-center gap-2">
        <cf-button variant="ghost" size="sm" icon="bi-person-plus" (clicked)="openBulkAssign()">
          Assign
        </cf-button>
        <cf-button variant="ghost" size="sm" icon="bi-download" (clicked)="exportSelected()">
          Export
        </cf-button>
        <cf-button variant="danger" size="sm" icon="bi-trash3" (clicked)="bulkDelete()">
          Delete
        </cf-button>
      </div>
    </cf-data-table>

    <!-- Add / Edit Customer Modal -->
    <cf-modal
      [open]="formModalOpen()"
      [title]="editingId() ? 'Edit Customer' : 'New Customer'"
      subtitle="All changes persist automatically to workspace storage"
      size="lg"
      (closed)="formModalOpen.set(false)"
    >
      <form [formGroup]="form" class="row g-3" (ngSubmit)="saveCustomer()">
        <div class="col-12 col-md-6">
          <cf-input label="Full Name" placeholder="Maya Lin" icon="bi-person" [required]="true" formControlName="name" [error]="err('name')" />
        </div>
        <div class="col-12 col-md-6">
          <cf-input label="Email" type="email" placeholder="maya@company.com" icon="bi-envelope" [required]="true" formControlName="email" [error]="err('email')" />
        </div>
        <div class="col-12 col-md-6">
          <cf-input label="Phone" placeholder="+1 (555) 210-8812" icon="bi-telephone" [required]="true" formControlName="phone" [error]="err('phone')" />
        </div>
        <div class="col-12 col-md-6">
          <cf-input label="Company" placeholder="Nebula Cloud" icon="bi-building" [required]="true" formControlName="company" [error]="err('company')" />
        </div>
        <div class="col-12 col-md-4">
          <cf-input label="Industry" placeholder="SaaS & Cloud" formControlName="industry" />
        </div>
        <div class="col-12 col-md-4">
          <cf-input label="Region" placeholder="North America" formControlName="region" />
        </div>
        <div class="col-12 col-md-4">
          <cf-input label="Annual Revenue ($)" type="number" formControlName="annualRevenue" />
        </div>
        <div class="col-12 col-md-6">
          <cf-select label="Status" [options]="statusOptions" formControlName="status" />
        </div>
        <div class="col-12 col-md-6">
          <cf-select label="Assigned Owner" [options]="employeeOptions()" [searchable]="true" formControlName="assignedToId" />
        </div>
        <div class="col-12">
          <cf-input label="Notes" placeholder="Account context or renewal timeline..." formControlName="notes" />
        </div>
      </form>
      <div modal-footer class="d-flex gap-2">
        <cf-button variant="secondary" (clicked)="formModalOpen.set(false)">Cancel</cf-button>
        <cf-button variant="primary" icon="bi-check2" (clicked)="saveCustomer()">
          {{ editingId() ? 'Save Changes' : 'Create Customer' }}
        </cf-button>
      </div>
    </cf-modal>

    <!-- Assign Owner Modal -->
    <cf-modal
      [open]="assignModalOpen()"
      title="Assign Owner"
      [subtitle]="assignTargetIds().length + ' customer record(s) selected'"
      size="sm"
      (closed)="assignModalOpen.set(false)"
    >
      <cf-select
        label="Select Employee"
        [options]="employeeOptions()"
        [searchable]="true"
        [ngModel]="assignEmployeeId()"
        (ngModelChange)="assignEmployeeId.set($event ?? '')"
      />
      <div modal-footer class="d-flex gap-2">
        <cf-button variant="secondary" (clicked)="assignModalOpen.set(false)">Cancel</cf-button>
        <cf-button variant="primary" (clicked)="confirmAssign()">Assign</cf-button>
      </div>
    </cf-modal>

    <!-- Log Contact Modal -->
    <cf-modal
      [open]="contactModalOpen()"
      title="Log Customer Communication"
      [subtitle]="contactTarget()?.name + ' · ' + contactTarget()?.email"
      size="md"
      (closed)="contactModalOpen.set(false)"
    >
      <div class="d-flex flex-column gap-3">
        <cf-select
          label="Channel"
          [options]="channelOptions"
          [ngModel]="contactChannel()"
          (ngModelChange)="contactChannel.set($event ?? 'Email')"
        />
        <cf-input
          label="Subject"
          placeholder="Quarterly check-in or renewal discussion"
          [ngModel]="contactSubject()"
          (ngModelChange)="contactSubject.set($event)"
        />
        <cf-input
          label="Summary"
          placeholder="Key takeaways and next follow-up steps"
          [ngModel]="contactSummary()"
          (ngModelChange)="contactSummary.set($event)"
        />
      </div>
      <div modal-footer class="d-flex gap-2">
        <cf-button variant="secondary" (clicked)="contactModalOpen.set(false)">Cancel</cf-button>
        <cf-button variant="primary" icon="bi-send" (clicked)="submitContactLog()">Log Touchpoint</cf-button>
      </div>
    </cf-modal>
  `,
  styles: `
    .filter-panel {
      padding: 16px;
      border-radius: var(--radius-card);
    }
  `,
})
export class CustomersListComponent {
  private readonly store = inject(CrmDataStore);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);
  private readonly csv = inject(CsvService);

  private readonly customerTpl = viewChild<TemplateRef<{ $implicit: Customer; row: Customer }>>('customerCell');
  private readonly ownerTpl = viewChild<TemplateRef<{ $implicit: Customer; row: Customer }>>('ownerCell');

  protected readonly search = signal('');
  protected readonly showFilters = signal(false);
  protected readonly statusFilter = signal<string>('ALL');
  protected readonly ownerFilter = signal<string>('ALL');
  protected readonly dateFrom = signal('');
  protected readonly dateTo = signal('');
  protected readonly page = signal(1);
  protected readonly pageSize = signal(10);
  protected readonly sort = signal<CfTableSort>({ field: 'createdAt', direction: 'desc' });
  protected readonly selectedIds = signal<string[]>([]);

  protected readonly formModalOpen = signal(false);
  protected readonly editingId = signal<string | null>(null);

  protected readonly assignModalOpen = signal(false);
  protected readonly assignTargetIds = signal<string[]>([]);
  protected readonly assignEmployeeId = signal('');

  protected readonly contactModalOpen = signal(false);
  protected readonly contactTarget = signal<Customer | null>(null);
  protected readonly contactChannel = signal('Email');
  protected readonly contactSubject = signal('');
  protected readonly contactSummary = signal('');

  protected readonly statusOptions: CfSelectOption<CustomerStatus>[] = [
    { label: 'Active', value: 'Active' },
    { label: 'Prospect', value: 'Prospect' },
    { label: 'Inactive', value: 'Inactive' },
    { label: 'Churned', value: 'Churned' },
  ];

  protected readonly statusFilterOptions: CfSelectOption[] = [
    { label: 'All Statuses', value: 'ALL' },
    ...this.statusOptions,
  ];

  protected readonly channelOptions: CfSelectOption[] = [
    { label: 'Email', value: 'Email', icon: 'bi-envelope' },
    { label: 'Phone Call', value: 'Call', icon: 'bi-telephone' },
    { label: 'Meeting', value: 'Meeting', icon: 'bi-camera-video' },
  ];

  protected readonly rowActionItems: CfDropdownItem[] = [
    { id: 'view', label: 'View profile', icon: 'bi-eye' },
    { id: 'edit', label: 'Edit customer', icon: 'bi-pencil' },
    { id: 'assign', label: 'Assign owner', icon: 'bi-person-plus' },
    { id: 'contact', label: 'Log contact', icon: 'bi-chat-dots' },
    { id: 'div', label: '', divider: true },
    { id: 'delete', label: 'Delete', icon: 'bi-trash3', danger: true },
  ];

  protected readonly employeeOptions = computed<CfSelectOption[]>(() =>
    this.store.employees().map((e) => ({ label: e.name, value: e.id })),
  );

  protected readonly ownerFilterOptions = computed<CfSelectOption[]>(() => [
    { label: 'All Owners', value: 'ALL' },
    ...this.employeeOptions(),
  ]);

  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    company: ['', Validators.required],
    industry: ['SaaS & Cloud'],
    region: ['North America'],
    annualRevenue: [50000],
    status: ['Active' as CustomerStatus],
    assignedToId: ['EMP-0001'],
    notes: [''],
  });

  private readonly queryParams = toSignal(this.route.queryParamMap);

  constructor() {
    effect(() => {
      const qp = this.queryParams();
      if (!qp) return;
      if (qp.get('action') === 'new') {
        this.openCreate();
        void this.router.navigate([], { relativeTo: this.route, queryParams: {}, replaceUrl: true });
      } else if (qp.get('selected')) {
        const id = qp.get('selected')!;
        void this.router.navigate(['/customers', id]);
      }
    });
  }

  protected readonly columns = computed<CfTableColumn<Customer>[]>(() => [
    { key: 'id', label: 'ID', mono: true, sortable: true, width: '112px' },
    { key: 'name', label: 'Customer', sortable: true, cellTemplate: this.customerTpl() },
    { key: 'phone', label: 'Phone', mono: true },
    { key: 'company', label: 'Company', sortable: true },
    { key: 'assignedToName', label: 'Owner', sortable: true, cellTemplate: this.ownerTpl() },
    { key: 'annualRevenue', label: 'ARR', type: 'currency', sortable: true, align: 'right' },
    { key: 'status', label: 'Status', type: 'badge', sortable: true },
    { key: 'createdAt', label: 'Added', type: 'date', sortable: true },
  ]);

  protected readonly filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    const st = this.statusFilter();
    const owner = this.ownerFilter();
    const from = this.dateFrom();
    const to = this.dateTo();

    const list = this.store.scopedCustomers().filter((c) => {
      if (st !== 'ALL' && c.status !== st) return false;
      if (owner !== 'ALL' && c.assignedToId !== owner) return false;
      if (from && c.createdAt.slice(0, 10) < from) return false;
      if (to && c.createdAt.slice(0, 10) > to) return false;
      if (!q) return true;
      return (
        c.id.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.company.toLowerCase().includes(q)
      );
    });

    const s = this.sort();
    return sortItems(list, s.field || 'createdAt', s.direction);
  });

  protected readonly pagedRows = computed(() => {
    const start = (this.page() - 1) * this.pageSize();
    return this.filtered().slice(start, start + this.pageSize());
  });

  protected readonly activeCount = computed(
    () => this.filtered().filter((c) => c.status === 'Active').length,
  );
  protected readonly prospectCount = computed(
    () => this.filtered().filter((c) => c.status === 'Prospect').length,
  );
  protected readonly totalRevenue = computed(() =>
    this.filtered().reduce((sum, c) => sum + c.annualRevenue, 0),
  );

  protected clearFilters(): void {
    this.statusFilter.set('ALL');
    this.ownerFilter.set('ALL');
    this.dateFrom.set('');
    this.dateTo.set('');
    this.search.set('');
    this.page.set(1);
  }

  protected openCreate(): void {
    this.editingId.set(null);
    const defaultOwner = this.store.employees()[0]?.id ?? 'EMP-0001';
    this.form.reset({
      name: '',
      email: '',
      phone: '',
      company: '',
      industry: 'SaaS & Cloud',
      region: 'North America',
      annualRevenue: 50000,
      status: 'Active',
      assignedToId: defaultOwner,
      notes: '',
    });
    this.formModalOpen.set(true);
  }

  protected openEdit(c: Customer): void {
    this.editingId.set(c.id);
    this.form.reset({
      name: c.name,
      email: c.email,
      phone: c.phone,
      company: c.company,
      industry: c.industry,
      region: c.region,
      annualRevenue: c.annualRevenue,
      status: c.status,
      assignedToId: c.assignedToId,
      notes: c.notes ?? '',
    });
    this.formModalOpen.set(true);
  }

  protected saveCustomer(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();
    const emp = this.store.employees().find((e) => e.id === v.assignedToId);
    const assignedToName = emp?.name ?? 'Aisha Khan';

    if (this.editingId()) {
      this.store.updateCustomer(this.editingId()!, {
        ...v,
        annualRevenue: Number(v.annualRevenue) || 0,
        assignedToName,
      });
      this.toast.success('Customer updated', `${v.name} saved.`);
    } else {
      this.store.createCustomer({
        ...v,
        annualRevenue: Number(v.annualRevenue) || 0,
        assignedToName,
        tags: [v.industry],
      });
      this.toast.success('Customer added', `${v.name} created.`);
    }
    this.formModalOpen.set(false);
  }

  protected err(field: 'name' | 'email' | 'phone' | 'company'): string {
    const c = this.form.controls[field];
    if (!c.touched) return '';
    if (c.hasError('required')) return 'Required';
    if (c.hasError('email')) return 'Invalid email';
    return '';
  }

  protected openDetail(c: Customer): void {
    void this.router.navigate(['/customers', c.id]);
  }

  protected onRowAction(item: CfDropdownItem, row: Customer): void {
    if (item.id === 'view') this.openDetail(row);
    else if (item.id === 'edit') this.openEdit(row);
    else if (item.id === 'assign') {
      this.assignTargetIds.set([row.id]);
      this.assignEmployeeId.set(row.assignedToId);
      this.assignModalOpen.set(true);
    } else if (item.id === 'contact') {
      this.contactTarget.set(row);
      this.contactSubject.set('');
      this.contactSummary.set('');
      this.contactModalOpen.set(true);
    } else if (item.id === 'delete') {
      void this.deleteOne(row);
    }
  }

  protected openBulkAssign(): void {
    this.assignTargetIds.set(this.selectedIds());
    this.assignEmployeeId.set(this.store.employees()[0]?.id ?? '');
    this.assignModalOpen.set(true);
  }

  protected confirmAssign(): void {
    const emp = this.store.employees().find((e) => e.id === this.assignEmployeeId());
    if (!emp) return;
    this.store.bulkAssignCustomers(this.assignTargetIds(), emp.id, emp.name);
    this.toast.success('Owner assigned', `Updated ${this.assignTargetIds().length} customer(s).`);
    this.assignModalOpen.set(false);
    this.selectedIds.set([]);
  }

  protected submitContactLog(): void {
    const target = this.contactTarget();
    if (!target || !this.contactSubject().trim()) {
      this.toast.warning('Subject required', 'Enter a subject for the communication log.');
      return;
    }
    this.store.updateCustomer(target.id, { lastContactedAt: new Date().toISOString() });
    this.store.logActivity(
      'customer_updated',
      'Customers',
      target.id,
      target.company,
      `${this.contactChannel()}: ${this.contactSubject()} — ${this.contactSummary() || 'Logged touchpoint'}`,
    );
    this.toast.success('Communication logged', `Recorded ${this.contactChannel()} with ${target.name}.`);
    this.contactModalOpen.set(false);
  }

  protected async deleteOne(row: Customer): Promise<void> {
    if (await this.confirm.confirmDelete(row.name)) {
      this.store.deleteCustomer(row.id);
      this.toast.success('Customer deleted', `${row.name} removed.`);
    }
  }

  protected async bulkDelete(): Promise<void> {
    const ids = this.selectedIds();
    if (ids.length === 0) return;
    if (await this.confirm.confirmDelete(`${ids.length} selected customers`)) {
      this.store.bulkDeleteCustomers(ids);
      this.selectedIds.set([]);
      this.toast.success('Deleted', `Removed ${ids.length} customer records.`);
    }
  }

  protected exportCsv(): void {
    this.csv.exportRows('connectflow-customers.csv', this.filtered());
    this.toast.success('CSV exported', `Exported ${this.filtered().length} customers.`);
  }

  protected exportSelected(): void {
    const set = new Set(this.selectedIds());
    const rows = this.filtered().filter((c) => set.has(c.id));
    this.csv.exportRows('connectflow-customers-selected.csv', rows);
    this.toast.success('CSV exported', `Exported ${rows.length} selected customers.`);
  }
}
