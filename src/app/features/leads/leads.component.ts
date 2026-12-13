import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { Component, TemplateRef, computed, effect, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LEAD_STAGES, LeadSource, LeadStage, PRIORITY_LEVELS, PriorityLevel } from '../../core/constants/statuses';
import { Lead } from '../../core/models';
import { ConfirmService } from '../../core/services/confirm.service';
import { CrmDataStore } from '../../core/services/crm-data.store';
import { ToastService } from '../../core/services/toast.service';
import { formatDisplayDate } from '../../core/utils/date';
import {
  CfBadgeComponent,
  CfButtonComponent,
  CfDataTableComponent,
  CfDatepickerComponent,
  CfInputComponent,
  CfKanbanCardComponent,
  CfKanbanColumnComponent,
  CfModalComponent,
  CfPageHeaderComponent,
  CfSearchBarComponent,
  CfSelectComponent,
  CfSelectOption,
  CfStatCardComponent,
  CfTableColumn,
  CfTableSort,
  CfTimelineComponent,
  CfTimelineEntry,
} from '../../shared';

const STAGE_COLOR: Record<LeadStage, string> = {
  New: '#3B6FFF',
  Contacted: '#22D3EE',
  Interested: '#8B5CF6',
  Negotiation: '#F59E0B',
  Converted: '#10B981',
  Lost: '#F43F5E',
};

const SOURCE_ICON: Record<LeadSource, string> = {
  Website: 'bi-globe',
  Referral: 'bi-people',
  LinkedIn: 'bi-linkedin',
  Inbound: 'bi-telephone-inbound',
  Event: 'bi-calendar-event',
  Partner: 'bi-diagram-3',
};

@Component({
  selector: 'cf-leads',
  imports: [
    DragDropModule,
    FormsModule,
    ReactiveFormsModule,
    CfBadgeComponent,
    CfButtonComponent,
    CfDataTableComponent,
    CfDatepickerComponent,
    CfInputComponent,
    CfKanbanCardComponent,
    CfKanbanColumnComponent,
    CfModalComponent,
    CfPageHeaderComponent,
    CfSearchBarComponent,
    CfSelectComponent,
    CfStatCardComponent,
    CfTimelineComponent,
  ],
  template: `
    <cf-page-header
      title="Leads & Pipeline"
      description="Track inbound prospects across 6 stages, drag cards to update status, and convert qualified leads."
    >
      <div page-actions class="d-flex align-items-center gap-2 flex-wrap">
        <div class="view-toggle" role="group" aria-label="Leads view switcher">
          <button type="button" [class.is-active]="viewMode() === 'board'" (click)="viewMode.set('board')">
            <i class="bi bi-kanban"></i> Kanban
          </button>
          <button type="button" [class.is-active]="viewMode() === 'table'" (click)="viewMode.set('table')">
            <i class="bi bi-table"></i> Table
          </button>
        </div>

        <cf-button variant="primary" icon="bi-plus-lg" (clicked)="openCreate()">Add Lead</cf-button>
      </div>

      <div page-filters class="w-100 d-flex flex-wrap gap-3 align-items-center">
        <div style="width: 280px; max-width: 100%;">
          <cf-search-bar [(query)]="search" [compact]="true" placeholder="Search leads, companies..." />
        </div>
        <div style="width: 180px;">
          <cf-select
            [options]="sourceFilterOptions"
            [ngModel]="sourceFilter()"
            (ngModelChange)="sourceFilter.set($event ?? 'ALL')"
          />
        </div>
      </div>
    </cf-page-header>

    <!-- 4 Lead Stats -->
    <div class="row g-3 mb-4">
      <div class="col-6 col-xl-3">
        <cf-stat-card label="Total Leads" [numericValue]="filtered().length" icon="bi-funnel" tone="primary" />
      </div>
      <div class="col-6 col-xl-3">
        <cf-stat-card label="Conversion Rate" [numericValue]="conversionRate()" suffix="%" icon="bi-graph-up-arrow" tone="success" />
      </div>
      <div class="col-6 col-xl-3">
        <cf-stat-card label="Pipeline Value" [numericValue]="pipelineValue()" prefix="$" icon="bi-currency-dollar" tone="accent" />
      </div>
      <div class="col-6 col-xl-3">
        <cf-stat-card label="Converted" [numericValue]="convertedCount()" icon="bi-check2-circle" tone="info" />
      </div>
    </div>

    @if (viewMode() === 'board') {
      <div class="kanban-scroll" cdkDropListGroup>
        @for (col of columnsData(); track col.stage) {
          <cf-kanban-column
            [title]="col.stage"
            [count]="col.items.length"
            [totalLabel]="'$' + col.totalRevenue.toLocaleString()"
            [color]="col.color"
          >
            <div
              class="kanban-drop"
              cdkDropList
              [cdkDropListData]="col.items"
              [id]="'lead-col-' + col.stage"
              (cdkDropListDropped)="onDrop($event, col.stage)"
            >
              @for (lead of col.items; track lead.id) {
                <div cdkDrag [cdkDragData]="lead" class="kanban-drag-item">
                  <cf-kanban-card
                    [title]="lead.name"
                    [subtitle]="lead.company"
                    [metaText]="'$' + lead.expectedRevenue.toLocaleString()"
                    [dueLabel]="shortDate(lead.followUpDate)"
                    [overdue]="isOverdue(lead.followUpDate) && lead.stage !== 'Converted'"
                    [assignee]="lead.assignedToName"
                    [priority]="lead.priority"
                    [sourceIcon]="sourceIcon(lead.source)"
                    (clicked)="openDetail(lead)"
                  />
                </div>
              }
            </div>
          </cf-kanban-column>
        }
      </div>
    } @else {
      <ng-template #stageCell let-row>
        <select
          class="inline-stage-select"
          [value]="row.stage"
          (click)="$event.stopPropagation()"
          (change)="inlineStageChange(row, $event)"
        >
          @for (st of stages; track st) {
            <option [value]="st">{{ st }}</option>
          }
        </select>
      </ng-template>

      <ng-template #leadActions let-row>
        <div class="d-flex justify-content-end gap-1">
          @if (row.stage !== 'Converted') {
            <cf-button
              variant="ghost"
              size="sm"
              icon="bi-person-check"
              ariaLabel="Convert to customer"
              (clicked)="convertLead(row)"
            />
          }
          <cf-button variant="ghost" size="sm" icon="bi-pencil" ariaLabel="Edit lead" (clicked)="openEdit(row)" />
          <cf-button variant="ghost" size="sm" icon="bi-trash3" ariaLabel="Delete lead" (clicked)="deleteLead(row)" />
        </div>
      </ng-template>

      <cf-data-table
        [columns]="tableColumns()"
        [rows]="pagedLeads()"
        [total]="filtered().length"
        [(page)]="page"
        [(pageSize)]="pageSize"
        [(sort)]="sort"
        [selectable]="false"
        [rowActionsTemplate]="leadActions"
        emptyActionLabel="Add Lead"
        (rowClick)="openDetail($event)"
        (emptyAction)="openCreate()"
      />
    }

    <!-- Add / Edit Lead Modal -->
    <cf-modal
      [open]="formOpen()"
      [title]="editingId() ? 'Edit Lead' : 'New Lead'"
      size="lg"
      (closed)="formOpen.set(false)"
    >
      <form [formGroup]="form" class="row g-3" (ngSubmit)="saveLead()">
        <div class="col-12 col-md-6">
          <cf-input label="Lead Name" placeholder="Jordan Taylor" icon="bi-person" [required]="true" formControlName="name" />
        </div>
        <div class="col-12 col-md-6">
          <cf-input label="Company" placeholder="Apex Systems" icon="bi-building" [required]="true" formControlName="company" />
        </div>
        <div class="col-12 col-md-6">
          <cf-input label="Email" type="email" placeholder="jordan@apex.io" icon="bi-envelope" [required]="true" formControlName="email" />
        </div>
        <div class="col-12 col-md-6">
          <cf-input label="Phone" placeholder="+1 (555) 710-4400" icon="bi-telephone" formControlName="phone" />
        </div>
        <div class="col-12 col-md-4">
          <cf-select label="Source" [options]="sourceOptions" formControlName="source" />
        </div>
        <div class="col-12 col-md-4">
          <cf-select label="Stage" [options]="stageOptions" formControlName="stage" />
        </div>
        <div class="col-12 col-md-4">
          <cf-select label="Priority" [options]="priorityOptions" formControlName="priority" />
        </div>
        <div class="col-12 col-md-4">
          <cf-input label="Expected Revenue ($)" type="number" formControlName="expectedRevenue" />
        </div>
        <div class="col-12 col-md-4">
          <cf-datepicker label="Follow-up Date" formControlName="followUpDate" />
        </div>
        <div class="col-12 col-md-4">
          <cf-select label="Owner" [options]="employeeOptions()" [searchable]="true" formControlName="assignedToId" />
        </div>
        <div class="col-12">
          <cf-input label="Notes" placeholder="Discovery call notes or key requirements..." formControlName="notes" />
        </div>
      </form>
      <div modal-footer class="d-flex gap-2">
        <cf-button variant="secondary" (clicked)="formOpen.set(false)">Cancel</cf-button>
        <cf-button variant="primary" (clicked)="saveLead()">{{ editingId() ? 'Save Lead' : 'Create Lead' }}</cf-button>
      </div>
    </cf-modal>

    <!-- Lead Detail Modal (with Convert to Customer) -->
    @if (selectedLead(); as lead) {
      <cf-modal
        [open]="!!selectedLead()"
        [title]="lead.name + ' · ' + lead.company"
        [subtitle]="lead.id + ' · ' + lead.source"
        size="lg"
        (closed)="selectedLead.set(null)"
      >
        <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
          <div class="d-flex align-items-center gap-2">
            <cf-badge [label]="lead.stage" />
            <cf-badge [label]="lead.priority" [dot]="false" />
            <span class="cf-mono" style="color: var(--accent); font-weight: 600;">
              \${{ lead.expectedRevenue.toLocaleString() }}
            </span>
          </div>
          <div class="d-flex gap-2">
            <cf-button variant="secondary" size="sm" icon="bi-pencil" (clicked)="editFromDetail(lead)">
              Edit
            </cf-button>
            @if (lead.stage !== 'Converted') {
              <cf-button variant="primary" size="sm" icon="bi-person-check" (clicked)="convertLead(lead)">
                Convert to Customer
              </cf-button>
            }
          </div>
        </div>

        <div class="lead-detail-grid mb-4">
          <div><span>Email</span><strong class="cf-mono">{{ lead.email }}</strong></div>
          <div><span>Phone</span><strong class="cf-mono">{{ lead.phone }}</strong></div>
          <div><span>Follow-up</span><strong>{{ shortDate(lead.followUpDate) }}</strong></div>
          <div><span>Assigned To</span><strong>{{ lead.assignedToName }}</strong></div>
        </div>

        <div class="mb-4">
          <span class="detail-label">Notes</span>
          <p class="mt-1" style="color: var(--text-secondary); font-size: var(--text-sm);">
            {{ lead.notes || 'No notes recorded.' }}
          </p>
        </div>

        <div>
          <span class="detail-label mb-2">Lead Activity</span>
          <cf-timeline [items]="leadTimeline(lead)" />
        </div>
      </cf-modal>
    }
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
      padding: 0 12px;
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

    .kanban-scroll {
      display: flex;
      gap: 14px;
      overflow-x: auto;
      padding-bottom: 14px;
      scroll-snap-type: x proximity;
    }

    .kanban-scroll > * {
      scroll-snap-align: start;
    }

    .kanban-drop {
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-height: 220px;
    }

    .cdk-drag-preview {
      opacity: 0.92;
      box-shadow: var(--shadow-elevated);
      border-radius: var(--radius-card);
    }

    .cdk-drag-placeholder {
      opacity: 0.3;
    }

    .inline-stage-select {
      height: 28px;
      padding: 0 8px;
      border-radius: 6px;
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      color: var(--text-primary);
      font-size: var(--text-xs);
    }

    .lead-detail-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      gap: 12px;
      padding: 14px;
      border-radius: var(--radius-card);
      background: var(--bg-elevated);
      border: 1px solid var(--border);
    }

    .lead-detail-grid span,
    .detail-label {
      display: block;
      font-size: var(--text-xs);
      color: var(--text-muted);
    }

    .lead-detail-grid strong {
      font-size: var(--text-xs);
      color: var(--text-primary);
    }
  `,
})
export class LeadsComponent {
  private readonly store = inject(CrmDataStore);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);

  private readonly stageTpl = viewChild<TemplateRef<{ $implicit: Lead; row: Lead }>>('stageCell');

  protected readonly stages = LEAD_STAGES;
  protected readonly viewMode = signal<'board' | 'table'>('board');
  protected readonly search = signal('');
  protected readonly sourceFilter = signal('ALL');
  protected readonly page = signal(1);
  protected readonly pageSize = signal(10);
  protected readonly sort = signal<CfTableSort>({ field: 'createdAt', direction: 'desc' });

  protected readonly formOpen = signal(false);
  protected readonly editingId = signal<string | null>(null);
  protected readonly selectedLead = signal<Lead | null>(null);

  protected readonly stageOptions: CfSelectOption<LeadStage>[] = LEAD_STAGES.map((s) => ({ label: s, value: s }));
  protected readonly sourceOptions: CfSelectOption<LeadSource>[] = [
    { label: 'Website', value: 'Website' },
    { label: 'Referral', value: 'Referral' },
    { label: 'LinkedIn', value: 'LinkedIn' },
    { label: 'Inbound', value: 'Inbound' },
    { label: 'Event', value: 'Event' },
    { label: 'Partner', value: 'Partner' },
  ];
  protected readonly sourceFilterOptions: CfSelectOption[] = [
    { label: 'All Sources', value: 'ALL' },
    ...this.sourceOptions,
  ];
  protected readonly priorityOptions: CfSelectOption<PriorityLevel>[] = PRIORITY_LEVELS.map((p) => ({
    label: p,
    value: p,
  }));

  protected readonly employeeOptions = computed<CfSelectOption[]>(() =>
    this.store.employees().map((e) => ({ label: e.name, value: e.id })),
  );

  protected readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    company: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: ['+1 (555) 700-1000'],
    source: ['Website' as LeadSource],
    stage: ['New' as LeadStage],
    priority: ['Medium' as PriorityLevel],
    expectedRevenue: [35000],
    followUpDate: [new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10)],
    assignedToId: ['EMP-0001'],
    notes: [''],
  });

  private readonly qp = toSignal(this.route.queryParamMap);

  constructor() {
    effect(() => {
      const params = this.qp();
      if (!params) return;
      const view = params.get('view');
      if (view === 'table' || view === 'board') {
        this.viewMode.set(view);
      }
      if (params.get('action') === 'new') {
        this.openCreate();
        void this.router.navigate([], { relativeTo: this.route, queryParams: {}, replaceUrl: true });
      }
      const sel = params.get('selected');
      if (sel) {
        const match = this.store.scopedLeads().find((l) => l.id === sel);
        if (match) this.selectedLead.set(match);
      }
    });
  }

  protected readonly filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    const src = this.sourceFilter();
    return this.store.scopedLeads().filter((l) => {
      if (src !== 'ALL' && l.source !== src) return false;
      if (!q) return true;
      return (
        l.name.toLowerCase().includes(q) ||
        l.company.toLowerCase().includes(q) ||
        l.id.toLowerCase().includes(q)
      );
    });
  });

  protected readonly columnsData = computed(() => {
    const list = this.filtered();
    return LEAD_STAGES.map((stage) => {
      const items = list.filter((l) => l.stage === stage);
      return {
        stage,
        items,
        totalRevenue: items.reduce((s, l) => s + l.expectedRevenue, 0),
        color: STAGE_COLOR[stage],
      };
    });
  });

  protected readonly convertedCount = computed(
    () => this.filtered().filter((l) => l.stage === 'Converted').length,
  );

  protected readonly conversionRate = computed(() => {
    const total = this.filtered().length;
    return total === 0 ? 0 : Math.round((this.convertedCount() / total) * 100);
  });

  protected readonly pipelineValue = computed(() =>
    this.filtered()
      .filter((l) => l.stage !== 'Lost')
      .reduce((sum, l) => sum + l.expectedRevenue, 0),
  );

  protected readonly tableColumns = computed<CfTableColumn<Lead>[]>(() => [
    { key: 'id', label: 'ID', mono: true, sortable: true, width: '110px' },
    { key: 'name', label: 'Lead', sortable: true },
    { key: 'company', label: 'Company', sortable: true },
    { key: 'source', label: 'Source', sortable: true },
    { key: 'stage', label: 'Stage', cellTemplate: this.stageTpl() },
    { key: 'priority', label: 'Priority', type: 'badge' },
    { key: 'expectedRevenue', label: 'Expected', type: 'currency', sortable: true, align: 'right' },
    { key: 'followUpDate', label: 'Follow-up', type: 'date', sortable: true },
  ]);

  protected readonly pagedLeads = computed(() => {
    const s = this.sort();
    const list = [...this.filtered()].sort((a, b) => {
      const va = String((a as unknown as Record<string, unknown>)[s.field] ?? '');
      const vb = String((b as unknown as Record<string, unknown>)[s.field] ?? '');
      return s.direction === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
    });
    const start = (this.page() - 1) * this.pageSize();
    return list.slice(start, start + this.pageSize());
  });

  protected onDrop(event: CdkDragDrop<Lead[]>, targetStage: LeadStage): void {
    const lead = event.item.data as Lead;
    if (!lead || lead.stage === targetStage) return;
    this.store.moveLeadStage(lead.id, targetStage);
    this.toast.success('Stage updated', `${lead.name} moved to ${targetStage}.`);
  }

  protected inlineStageChange(lead: Lead, event: Event): void {
    const next = (event.target as HTMLSelectElement).value as LeadStage;
    this.store.moveLeadStage(lead.id, next);
    this.toast.success('Stage updated', `${lead.name} -> ${next}`);
  }

  protected openCreate(): void {
    this.editingId.set(null);
    this.form.reset({
      name: '',
      company: '',
      email: '',
      phone: '+1 (555) 700-1000',
      source: 'Website',
      stage: 'New',
      priority: 'Medium',
      expectedRevenue: 35000,
      followUpDate: new Date(Date.now() + 86400000 * 3).toISOString().slice(0, 10),
      assignedToId: this.store.employees()[0]?.id ?? 'EMP-0001',
      notes: '',
    });
    this.formOpen.set(true);
  }

  protected openEdit(lead: Lead): void {
    this.editingId.set(lead.id);
    this.form.reset({
      name: lead.name,
      company: lead.company,
      email: lead.email,
      phone: lead.phone,
      source: lead.source,
      stage: lead.stage,
      priority: lead.priority,
      expectedRevenue: lead.expectedRevenue,
      followUpDate: lead.followUpDate.slice(0, 10),
      assignedToId: lead.assignedToId,
      notes: lead.notes ?? '',
    });
    this.formOpen.set(true);
  }

  protected editFromDetail(lead: Lead): void {
    this.selectedLead.set(null);
    this.openEdit(lead);
  }

  protected saveLead(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const owner = this.store.employees().find((e) => e.id === v.assignedToId);
    const assignedToName = owner?.name ?? 'Aisha Khan';

    if (this.editingId()) {
      this.store.updateLead(this.editingId()!, {
        ...v,
        expectedRevenue: Number(v.expectedRevenue) || 0,
        assignedToName,
      });
      this.toast.success('Lead updated', `${v.name} saved.`);
    } else {
      this.store.createLead({
        ...v,
        expectedRevenue: Number(v.expectedRevenue) || 0,
        assignedToName,
      });
      this.toast.success('Lead created', `${v.name} added to pipeline.`);
    }
    this.formOpen.set(false);
  }

  protected openDetail(lead: Lead): void {
    this.selectedLead.set(lead);
  }

  protected async convertLead(lead: Lead): Promise<void> {
    const ok = await this.confirm.open({
      title: `Convert ${lead.name} to Customer?`,
      message: `This will create an active customer profile for "${lead.company}" and move this lead to Converted.`,
      confirmLabel: 'Convert Lead',
      tone: 'primary',
    });
    if (!ok) return;
    const customer = this.store.convertLeadToCustomer(lead.id);
    this.selectedLead.set(null);
    if (customer) {
      this.toast.success('Lead converted!', `Customer ${customer.id} (${customer.company}) created.`);
    }
  }

  protected async deleteLead(lead: Lead): Promise<void> {
    if (await this.confirm.confirmDelete(lead.name)) {
      this.store.deleteLead(lead.id);
      this.toast.success('Lead deleted', `${lead.name} removed.`);
    }
  }

  protected leadTimeline(lead: Lead): CfTimelineEntry[] {
    const items = this.store
      .activities()
      .filter((a) => a.targetId === lead.id || a.targetLabel === lead.company)
      .slice(0, 5);
    if (items.length === 0) {
      return [
        {
          id: 'init',
          title: 'Lead captured',
          description: `Source: ${lead.source}`,
          actor: lead.assignedToName,
          icon: 'bi-funnel',
          tone: 'accent',
          timestamp: lead.createdAt,
        },
      ];
    }
    return items.map((a) => ({
      id: a.id,
      title: a.targetLabel,
      description: a.description,
      actor: a.actorName,
      icon: 'bi-lightning-charge',
      tone: 'primary',
      timestamp: a.createdAt,
    }));
  }

  protected sourceIcon(src: LeadSource): string {
    return SOURCE_ICON[src] ?? 'bi-globe';
  }

  protected isOverdue(iso: string): boolean {
    return new Date(iso).getTime() < Date.now();
  }

  protected shortDate(iso: string): string {
    return formatDisplayDate(iso, 'DD MMM YYYY').slice(0, 6);
  }
}
