import { Component, TemplateRef, computed, inject, signal, viewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { EmployeeStatus } from '../../core/constants/statuses';
import { Employee } from '../../core/models';
import { ConfirmService } from '../../core/services/confirm.service';
import { CrmDataStore } from '../../core/services/crm-data.store';
import { ToastService } from '../../core/services/toast.service';
import {
  CfAvatarComponent,
  CfBadgeComponent,
  CfButtonComponent,
  CfCardComponent,
  CfDataTableComponent,
  CfInputComponent,
  CfModalComponent,
  CfPageHeaderComponent,
  CfSearchBarComponent,
  CfSelectComponent,
  CfSelectOption,
  CfTableColumn,
} from '../../shared';

@Component({
  selector: 'cf-employees',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    CfAvatarComponent,
    CfBadgeComponent,
    CfButtonComponent,
    CfCardComponent,
    CfDataTableComponent,
    CfInputComponent,
    CfModalComponent,
    CfPageHeaderComponent,
    CfSearchBarComponent,
    CfSelectComponent,
  ],
  template: `
    <cf-page-header
      title="Employees"
      description="Manage internal team members, workload capacity, and monthly revenue performance."
    >
      <div page-actions class="d-flex align-items-center gap-2 flex-wrap">
        <div class="view-toggle" role="group" aria-label="Directory layout">
          <button type="button" [class.is-active]="viewMode() === 'grid'" (click)="viewMode.set('grid')">
            <i class="bi bi-grid"></i> Cards
          </button>
          <button type="button" [class.is-active]="viewMode() === 'table'" (click)="viewMode.set('table')">
            <i class="bi bi-table"></i> Table
          </button>
        </div>

        <cf-button variant="primary" icon="bi-person-plus" (clicked)="openCreate()">Add Employee</cf-button>
      </div>

      <div page-filters style="width: 280px; max-width: 100%;">
        <cf-search-bar [(query)]="search" [compact]="true" placeholder="Search name, department..." />
      </div>
    </cf-page-header>

    @if (viewMode() === 'grid') {
      <div class="row g-4">
        @for (emp of filtered(); track emp.id) {
          <div class="col-12 col-md-6 col-xl-4">
            <cf-card [hoverable]="true">
              <div class="d-flex align-items-start justify-content-between gap-2 mb-3">
                <a [routerLink]="['/employees', emp.id]" class="d-flex align-items-center gap-3 text-decoration-none">
                  <cf-avatar [name]="emp.name" [color]="emp.avatarColor" size="lg" [status]="emp.status === 'Active' ? 'online' : 'away'" />
                  <div>
                    <strong class="d-block" style="color: var(--text-primary);">{{ emp.name }}</strong>
                    <span class="d-block" style="font-size: var(--text-xs); color: var(--text-secondary);">
                      {{ emp.designation }}
                    </span>
                    <span class="cf-mono" style="font-size: 11px; color: var(--text-muted);">{{ emp.id }} · {{ emp.department }}</span>
                  </div>
                </a>
                <cf-badge [label]="emp.status" size="sm" />
              </div>

              <div class="workload-row mb-3">
                <div class="d-flex justify-content-between mb-1" style="font-size: 11.5px;">
                  <span style="color: var(--text-secondary);">Workload</span>
                  <strong class="cf-mono">{{ emp.workloadPercent }}%</strong>
                </div>
                <div class="workload-bar">
                  <div
                    class="workload-bar__fill"
                    [style.width.%]="emp.workloadPercent"
                    [class.is-high]="emp.workloadPercent >= 80"
                  ></div>
                </div>
              </div>

              <div class="emp-stats">
                <div><span>Conv. Rate</span><strong class="cf-mono">{{ emp.conversionRate }}%</strong></div>
                <div><span>Resolved</span><strong class="cf-mono">{{ emp.ticketsResolved }}</strong></div>
                <div><span>Achieved</span><strong class="cf-mono">\${{ (emp.monthlyAchieved / 1000).toFixed(0) }}K</strong></div>
              </div>

              <div class="d-flex justify-content-end gap-2 mt-3 pt-3" style="border-top: 1px solid var(--border);">
                <a [routerLink]="['/employees', emp.id]">
                  <cf-button variant="secondary" size="sm" icon="bi-bar-chart">Performance</cf-button>
                </a>
                <cf-button variant="ghost" size="sm" icon="bi-pencil" ariaLabel="Edit employee" (clicked)="openEdit(emp)" />
                <cf-button variant="ghost" size="sm" icon="bi-trash3" ariaLabel="Delete employee" (clicked)="remove(emp)" />
              </div>
            </cf-card>
          </div>
        }
      </div>
    } @else {
      <ng-template #empNameCell let-row>
        <div class="d-flex align-items-center gap-2">
          <cf-avatar [name]="row.name" [color]="row.avatarColor" size="sm" />
          <div>
            <strong class="d-block">{{ row.name }}</strong>
            <span style="font-size: 11.5px; color: var(--text-secondary);">{{ row.email }}</span>
          </div>
        </div>
      </ng-template>

      <ng-template #workloadCell let-row>
        <div style="min-width: 110px;">
          <span class="cf-mono" style="font-size: 11px;">{{ row.workloadPercent }}%</span>
          <div class="workload-bar mt-1">
            <div class="workload-bar__fill" [style.width.%]="row.workloadPercent"></div>
          </div>
        </div>
      </ng-template>

      <ng-template #empActions let-row>
        <div class="d-flex justify-content-end gap-1">
          <cf-button variant="ghost" size="sm" icon="bi-pencil" (clicked)="openEdit(row)" />
          <cf-button variant="ghost" size="sm" icon="bi-trash3" (clicked)="remove(row)" />
        </div>
      </ng-template>

      <cf-data-table
        [columns]="columns()"
        [rows]="filtered()"
        [total]="filtered().length"
        [selectable]="false"
        [rowActionsTemplate]="empActions"
        (rowClick)="openDetail($event)"
      />
    }

    <cf-modal
      [open]="formOpen()"
      [title]="editingId() ? 'Edit Employee' : 'Add Employee'"
      size="md"
      (closed)="formOpen.set(false)"
    >
      <form [formGroup]="form" class="row g-3" (ngSubmit)="save()">
        <div class="col-12 col-md-6">
          <cf-input label="Full Name" placeholder="Priya Sharma" [required]="true" formControlName="name" />
        </div>
        <div class="col-12 col-md-6">
          <cf-input label="Email" type="email" placeholder="priya@connectflow.demo" [required]="true" formControlName="email" />
        </div>
        <div class="col-12 col-md-6">
          <cf-input label="Phone" placeholder="+1 (555) 210-1200" formControlName="phone" />
        </div>
        <div class="col-12 col-md-6">
          <cf-input label="Designation" placeholder="Account Executive" [required]="true" formControlName="designation" />
        </div>
        <div class="col-12 col-md-4">
          <cf-select label="Department" [options]="departmentOptions" formControlName="department" />
        </div>
        <div class="col-12 col-md-4">
          <cf-select label="Status" [options]="statusOptions" formControlName="status" />
        </div>
        <div class="col-12 col-md-4">
          <cf-input label="Monthly Target ($)" type="number" formControlName="monthlyTarget" />
        </div>
      </form>
      <div modal-footer class="d-flex gap-2">
        <cf-button variant="secondary" (clicked)="formOpen.set(false)">Cancel</cf-button>
        <cf-button variant="primary" (clicked)="save()">{{ editingId() ? 'Save Changes' : 'Add Employee' }}</cf-button>
      </div>
    </cf-modal>
  `,
  styles: `
    .view-toggle {
      display: inline-flex;
      padding: 3px;
      border-radius: var(--radius-control);
      background: var(--bg-surface);
      border: 1px solid var(--border);
    }

    .view-toggle button {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      height: 30px;
      padding: 0 11px;
      border: 0;
      border-radius: 6px;
      background: transparent;
      color: var(--text-secondary);
      font-size: var(--text-xs);
    }

    .view-toggle button.is-active {
      background: var(--primary-soft);
      color: var(--accent);
      font-weight: 600;
    }

    .workload-bar {
      height: 6px;
      border-radius: var(--radius-pill);
      background: var(--neutral-soft);
      overflow: hidden;
    }

    .workload-bar__fill {
      height: 100%;
      border-radius: var(--radius-pill);
      background: var(--gradient-brand);
    }

    .workload-bar__fill.is-high {
      background: var(--warning);
    }

    .emp-stats {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
      padding: 10px;
      border-radius: var(--radius-control);
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      text-align: center;
    }

    .emp-stats span {
      display: block;
      font-size: 11px;
      color: var(--text-muted);
    }

    .emp-stats strong {
      font-size: var(--text-xs);
      color: var(--text-primary);
    }
  `,
})
export class EmployeesComponent {
  private readonly store = inject(CrmDataStore);
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);

  private readonly nameTpl = viewChild<TemplateRef<{ $implicit: Employee; row: Employee }>>('empNameCell');
  private readonly workloadTpl = viewChild<TemplateRef<{ $implicit: Employee; row: Employee }>>('workloadCell');

  protected readonly viewMode = signal<'grid' | 'table'>('grid');
  protected readonly search = signal('');
  protected readonly formOpen = signal(false);
  protected readonly editingId = signal<string | null>(null);

  protected readonly departmentOptions: CfSelectOption<Employee['department']>[] = [
    { label: 'Sales', value: 'Sales' },
    { label: 'Customer Success', value: 'Customer Success' },
    { label: 'Support', value: 'Support' },
    { label: 'Operations', value: 'Operations' },
  ];

  protected readonly statusOptions: CfSelectOption<EmployeeStatus>[] = [
    { label: 'Active', value: 'Active' },
    { label: 'On Leave', value: 'On Leave' },
    { label: 'Inactive', value: 'Inactive' },
  ];

  protected readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['+1 (555) 210-1200'],
    designation: ['Account Executive', Validators.required],
    department: ['Sales' as Employee['department']],
    status: ['Active' as EmployeeStatus],
    monthlyTarget: [90000],
  });

  protected readonly filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    if (!q) return this.store.employees();
    return this.store.employees().filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.department.toLowerCase().includes(q) ||
        e.designation.toLowerCase().includes(q),
    );
  });

  protected readonly columns = computed<CfTableColumn<Employee>[]>(() => [
    { key: 'id', label: 'ID', mono: true, width: '100px' },
    { key: 'name', label: 'Employee', cellTemplate: this.nameTpl() },
    { key: 'department', label: 'Department' },
    { key: 'designation', label: 'Role' },
    { key: 'workloadPercent', label: 'Workload', cellTemplate: this.workloadTpl() },
    { key: 'status', label: 'Status', type: 'badge' },
  ]);

  protected openDetail(emp: Employee): void {
    void this.router.navigate(['/employees', emp.id]);
  }

  protected openCreate(): void {
    this.editingId.set(null);
    this.form.reset({
      name: '',
      email: '',
      phone: '+1 (555) 210-1200',
      designation: 'Account Executive',
      department: 'Sales',
      status: 'Active',
      monthlyTarget: 90000,
    });
    this.formOpen.set(true);
  }

  protected openEdit(emp: Employee): void {
    this.editingId.set(emp.id);
    this.form.reset({
      name: emp.name,
      email: emp.email,
      phone: emp.phone,
      designation: emp.designation,
      department: emp.department,
      status: emp.status,
      monthlyTarget: emp.monthlyTarget,
    });
    this.formOpen.set(true);
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    if (this.editingId()) {
      this.store.updateEmployee(this.editingId()!, {
        ...v,
        monthlyTarget: Number(v.monthlyTarget) || 0,
      });
      this.toast.success('Employee updated', v.name);
    } else {
      this.store.createEmployee({
        ...v,
        monthlyTarget: Number(v.monthlyTarget) || 0,
        monthlyAchieved: 0,
        workloadPercent: 50,
        conversionRate: 20,
        ticketsResolved: 0,
        avatarColor: '#3B6FFF',
        joinedAt: new Date().toISOString(),
      });
      this.toast.success('Employee added', v.name);
    }
    this.formOpen.set(false);
  }

  protected async remove(emp: Employee): Promise<void> {
    if (await this.confirm.confirmDelete(emp.name)) {
      this.store.deleteEmployee(emp.id);
      this.toast.success('Removed', `${emp.name} deleted.`);
    }
  }
}
