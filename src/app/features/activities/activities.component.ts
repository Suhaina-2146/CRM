import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Activity } from '../../core/models';
import { CrmDataStore } from '../../core/services/crm-data.store';
import { formatDisplayDate } from '../../core/utils/date';
import {
  CfButtonComponent,
  CfCardComponent,
  CfDatepickerComponent,
  CfPageHeaderComponent,
  CfSelectComponent,
  CfSelectOption,
  CfTimelineComponent,
  CfTimelineEntry,
} from '../../shared';

@Component({
  selector: 'cf-activities',
  imports: [
    FormsModule,
    CfButtonComponent,
    CfCardComponent,
    CfDatepickerComponent,
    CfPageHeaderComponent,
    CfSelectComponent,
    CfTimelineComponent,
  ],
  template: `
    <cf-page-header
      title="Activity Logs"
      description="Chronological audit trail grouped by day across customers, leads, tasks, and support."
    >
      <div page-filters class="w-100 row g-3 align-items-end">
        <div class="col-12 col-sm-6 col-lg-3">
          <cf-select label="User" [options]="actorOptions()" [searchable]="true" [ngModel]="actorFilter()" (ngModelChange)="actorFilter.set($event ?? 'ALL')" />
        </div>
        <div class="col-12 col-sm-6 col-lg-3">
          <cf-select label="Module" [options]="moduleOptions" [ngModel]="moduleFilter()" (ngModelChange)="moduleFilter.set($event ?? 'ALL')" />
        </div>
        <div class="col-12 col-sm-6 col-lg-3">
          <cf-select label="Activity Type" [options]="typeOptions" [ngModel]="typeFilter()" (ngModelChange)="typeFilter.set($event ?? 'ALL')" />
        </div>
        <div class="col-12 col-sm-6 col-lg-3">
          <cf-datepicker label="From Date" [ngModel]="dateFrom()" (ngModelChange)="dateFrom.set($event)" />
        </div>
      </div>
    </cf-page-header>

    <div class="d-flex flex-column gap-4">
      @for (group of groupedDays(); track group.day) {
        <cf-card [title]="group.day" [subtitle]="group.entries.length + ' recorded events'">
          <cf-timeline [items]="group.entries" />
        </cf-card>
      } @empty {
        <cf-card>
          <p class="text-center py-4" style="color: var(--text-muted);">No activity logs match these filters.</p>
        </cf-card>
      }
    </div>

    @if (visibleLimit() < filtered().length) {
      <div class="d-flex justify-content-center mt-4">
        <cf-button variant="secondary" icon="bi-arrow-down-circle" (clicked)="loadMore()">
          Load More ({{ filtered().length - visibleLimit() }} remaining)
        </cf-button>
      </div>
    }
  `,
})
export class ActivitiesComponent {
  private readonly store = inject(CrmDataStore);

  protected readonly actorFilter = signal('ALL');
  protected readonly moduleFilter = signal('ALL');
  protected readonly typeFilter = signal('ALL');
  protected readonly dateFrom = signal('');
  protected readonly visibleLimit = signal(25);

  protected readonly actorOptions = computed<CfSelectOption[]>(() => [
    { label: 'All Users', value: 'ALL' },
    ...this.store.employees().map((e) => ({ label: e.name, value: e.name })),
  ]);

  protected readonly moduleOptions: CfSelectOption[] = [
    { label: 'All Modules', value: 'ALL' },
    { label: 'Customers', value: 'Customers' },
    { label: 'Leads', value: 'Leads' },
    { label: 'Tasks', value: 'Tasks' },
    { label: 'Tickets', value: 'Tickets' },
    { label: 'Employees', value: 'Employees' },
  ];

  protected readonly typeOptions: CfSelectOption[] = [
    { label: 'All Types', value: 'ALL' },
    { label: 'Customer Created', value: 'customer_created' },
    { label: 'Customer Updated', value: 'customer_updated' },
    { label: 'Lead Created', value: 'lead_created' },
    { label: 'Lead Converted', value: 'lead_converted' },
    { label: 'Task Assigned', value: 'task_assigned' },
    { label: 'Task Completed', value: 'task_completed' },
    { label: 'Ticket Created', value: 'ticket_created' },
    { label: 'Ticket Resolved', value: 'ticket_resolved' },
  ];

  protected readonly filtered = computed(() => {
    const actor = this.actorFilter();
    const mod = this.moduleFilter();
    const type = this.typeFilter();
    const from = this.dateFrom();

    return this.store.activities().filter((a) => {
      if (actor !== 'ALL' && a.actorName !== actor) return false;
      if (mod !== 'ALL' && a.module !== mod) return false;
      if (type !== 'ALL' && a.type !== type) return false;
      if (from && a.createdAt.slice(0, 10) < from) return false;
      return true;
    });
  });

  protected readonly groupedDays = computed(() => {
    const slice = this.filtered().slice(0, this.visibleLimit());
    const map = new Map<string, CfTimelineEntry[]>();

    for (const act of slice) {
      const label = this.dayHeading(act.createdAt);
      const list = map.get(label) ?? [];
      list.push(this.toTimeline(act));
      map.set(label, list);
    }

    return [...map.entries()].map(([day, entries]) => ({ day, entries }));
  });

  protected loadMore(): void {
    this.visibleLimit.update((n) => n + 25);
  }

  private dayHeading(iso: string): string {
    const d = iso.slice(0, 10);
    const today = new Date().toISOString().slice(0, 10);
    const yest = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    if (d === today) return 'Today';
    if (d === yest) return 'Yesterday';
    return formatDisplayDate(iso, 'DD MMM YYYY');
  }

  private toTimeline(a: Activity): CfTimelineEntry {
    const iconMap: Record<Activity['module'], string> = {
      Customers: 'bi-people',
      Leads: 'bi-funnel',
      Tasks: 'bi-check2-square',
      Tickets: 'bi-life-preserver',
      Employees: 'bi-person-badge',
      System: 'bi-gear',
    };
    const toneMap: Record<Activity['module'], CfTimelineEntry['tone']> = {
      Customers: 'primary',
      Leads: 'accent',
      Tasks: 'success',
      Tickets: 'warning',
      Employees: 'info',
      System: 'primary',
    };

    return {
      id: a.id,
      title: a.targetLabel,
      description: a.description,
      actor: a.actorName,
      icon: iconMap[a.module],
      tone: toneMap[a.module],
      timestamp: a.createdAt,
      tag: a.module,
    };
  }
}
