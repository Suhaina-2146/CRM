import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { PRIORITY_LEVELS, PriorityLevel, TASK_STATUSES, TaskStatus } from '../../core/constants/statuses';
import { CrmTask } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { CrmDataStore } from '../../core/services/crm-data.store';
import { ToastService } from '../../core/services/toast.service';
import { formatDisplayDate } from '../../core/utils/date';
import {
  CfAvatarComponent,
  CfBadgeComponent,
  CfButtonComponent,
  CfCalendarComponent,
  CfCalendarItem,
  CfCardComponent,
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
  CfTabsComponent,
  CfTabItem,
} from '../../shared';

@Component({
  selector: 'cf-tasks',
  imports: [
    DragDropModule,
    FormsModule,
    ReactiveFormsModule,
    CfAvatarComponent,
    CfBadgeComponent,
    CfButtonComponent,
    CfCalendarComponent,
    CfCardComponent,
    CfDatepickerComponent,
    CfInputComponent,
    CfKanbanCardComponent,
    CfKanbanColumnComponent,
    CfModalComponent,
    CfPageHeaderComponent,
    CfSearchBarComponent,
    CfSelectComponent,
    CfStatCardComponent,
    CfTabsComponent,
  ],
  template: `
    <cf-page-header
      title="Tasks & Follow-ups"
      description="Organize follow-ups across List, Kanban Board, and interactive Calendar views."
    >
      <div page-actions class="d-flex align-items-center gap-2 flex-wrap">
        <div class="view-toggle" role="group" aria-label="Task view mode">
          <button type="button" [class.is-active]="viewMode() === 'list'" (click)="viewMode.set('list')">
            <i class="bi bi-list-task"></i> List
          </button>
          <button type="button" [class.is-active]="viewMode() === 'board'" (click)="viewMode.set('board')">
            <i class="bi bi-kanban"></i> Board
          </button>
          <button type="button" [class.is-active]="viewMode() === 'calendar'" (click)="viewMode.set('calendar')">
            <i class="bi bi-calendar3"></i> Calendar
          </button>
        </div>

        <cf-button variant="primary" icon="bi-plus-lg" (clicked)="openCreate()">New Task</cf-button>
      </div>

      <div page-filters class="w-100 d-flex flex-wrap align-items-center justify-content-between gap-3">
        <cf-tabs [items]="scopeTabs" [(activeTab)]="scope" variant="pills" />
        <div style="width: 260px; max-width: 100%;">
          <cf-search-bar [(query)]="search" [compact]="true" placeholder="Search tasks..." />
        </div>
      </div>
    </cf-page-header>

    <!-- Overdue Alert Banner -->
    @if (overdueCount() > 0) {
      <div class="overdue-banner mb-4" role="status">
        <i class="bi bi-exclamation-triangle-fill" aria-hidden="true"></i>
        <span>
          <strong class="cf-mono">{{ overdueCount() }}</strong> task(s) are past their due date and require immediate follow-up.
        </span>
      </div>
    }

    <!-- Task Dashboard Stats -->
    <div class="row g-3 mb-4">
      <div class="col-6 col-xl-3">
        <cf-stat-card label="Pending" [numericValue]="pendingCount()" icon="bi-hourglass-split" tone="warning" />
      </div>
      <div class="col-6 col-xl-3">
        <cf-stat-card label="In Progress" [numericValue]="inProgressCount()" icon="bi-arrow-repeat" tone="primary" />
      </div>
      <div class="col-6 col-xl-3">
        <cf-stat-card label="Completed" [numericValue]="completedCount()" icon="bi-check2-circle" tone="success" />
      </div>
      <div class="col-6 col-xl-3">
        <cf-stat-card label="Completion Rate" [numericValue]="completionRate()" suffix="%" icon="bi-pie-chart" tone="accent" />
      </div>
    </div>

    @if (viewMode() === 'list') {
      <cf-card padding="none">
        <div class="task-list">
          @for (task of filteredTasks(); track task.id) {
            <div class="task-item" [class.is-done]="task.status === 'Completed'" (click)="selectedTask.set(task)">
              <label class="task-item__left" (click)="$event.stopPropagation()">
                <input
                  type="checkbox"
                  [checked]="task.status === 'Completed'"
                  (change)="toggleDone(task)"
                />
              </label>

              <div class="task-item__main">
                <div class="d-flex align-items-center gap-2 flex-wrap">
                  <strong [class.is-struck]="task.status === 'Completed'">{{ task.title }}</strong>
                  @if (isOverdue(task)) {
                    <cf-badge label="Overdue" tone="danger" size="sm" />
                  }
                </div>
                <span class="task-item__sub">
                  <span class="cf-mono">{{ task.id }}</span>
                  @if (task.relatedName) {
                    · {{ task.relatedName }}
                  }
                </span>
              </div>

              <div class="task-item__right" (click)="$event.stopPropagation()">
                <cf-badge [label]="task.priority" size="sm" />
                <span class="task-item__due cf-mono" [class.is-overdue]="isOverdue(task)">
                  {{ shortDate(task.dueDate) }}
                </span>
                <cf-avatar [name]="task.assignedToName" size="xs" />
                <select class="inline-status" [value]="task.status" (change)="changeStatus(task, $event)">
                  @for (st of statuses; track st) {
                    <option [value]="st">{{ st }}</option>
                  }
                </select>
                <cf-button variant="ghost" size="sm" icon="bi-pencil" ariaLabel="Edit task" (clicked)="openEdit(task)" />
                <cf-button variant="ghost" size="sm" icon="bi-trash3" ariaLabel="Delete task" (clicked)="deleteTask(task)" />
              </div>
            </div>
          } @empty {
            <p class="p-4 text-center" style="color: var(--text-muted);">No tasks match your active filter.</p>
          }
        </div>
      </cf-card>
    } @else if (viewMode() === 'board') {
      <div class="task-board" cdkDropListGroup>
        @for (col of boardColumns(); track col.status) {
          <cf-kanban-column [title]="col.status" [count]="col.items.length" [color]="col.color">
            <div
              class="task-drop"
              cdkDropList
              [cdkDropListData]="col.items"
              (cdkDropListDropped)="onBoardDrop($event, col.status)"
            >
              @for (t of col.items; track t.id) {
                <div cdkDrag [cdkDragData]="t">
                  <cf-kanban-card
                    [title]="t.title"
                    [subtitle]="t.relatedName ?? 'General Task'"
                    [dueLabel]="shortDate(t.dueDate)"
                    [overdue]="isOverdue(t)"
                    [assignee]="t.assignedToName"
                    [priority]="t.priority"
                    (clicked)="selectedTask.set(t)"
                  />
                </div>
              }
            </div>
          </cf-kanban-column>
        }
      </div>
    } @else {
      <cf-calendar
        [items]="calendarItems()"
        (itemClicked)="onCalendarItemClick($event)"
        (dayClicked)="openCreate($event)"
      />
    }

    <!-- Create / Edit Task Modal -->
    <cf-modal
      [open]="formOpen()"
      [title]="editingId() ? 'Edit Task' : 'Create Task'"
      size="md"
      (closed)="formOpen.set(false)"
    >
      <form [formGroup]="form" class="row g-3" (ngSubmit)="saveTask()">
        <div class="col-12">
          <cf-input label="Task Title" placeholder="Follow up with Vortex Systems" [required]="true" formControlName="title" />
        </div>
        <div class="col-12 col-md-6">
          <cf-select label="Priority" [options]="priorityOptions" formControlName="priority" />
        </div>
        <div class="col-12 col-md-6">
          <cf-select label="Status" [options]="statusOptions" formControlName="status" />
        </div>
        <div class="col-12 col-md-6">
          <cf-datepicker label="Due Date" formControlName="dueDate" />
        </div>
        <div class="col-12 col-md-6">
          <cf-select label="Assignee" [options]="employeeOptions()" [searchable]="true" formControlName="assignedToId" />
        </div>
        <div class="col-12">
          <cf-select label="Related Customer" [options]="customerOptions()" [searchable]="true" formControlName="relatedId" />
        </div>
        <div class="col-12">
          <cf-input label="Description" placeholder="Checklist or context..." formControlName="description" />
        </div>
      </form>
      <div modal-footer class="d-flex gap-2">
        <cf-button variant="secondary" (clicked)="formOpen.set(false)">Cancel</cf-button>
        <cf-button variant="primary" (clicked)="saveTask()">{{ editingId() ? 'Save Task' : 'Create Task' }}</cf-button>
      </div>
    </cf-modal>

    <!-- Task Detail Modal -->
    @if (selectedTask(); as task) {
      <cf-modal
        [open]="!!selectedTask()"
        [title]="task.title"
        [subtitle]="task.id + ' · Assigned to ' + task.assignedToName"
        size="md"
        (closed)="selectedTask.set(null)"
      >
        <div class="d-flex flex-wrap gap-2 mb-3">
          <cf-badge [label]="task.status" />
          <cf-badge [label]="task.priority" [dot]="false" />
          @if (isOverdue(task)) {
            <cf-badge label="Overdue" tone="danger" />
          }
        </div>
        <p class="mb-3" style="color: var(--text-secondary); font-size: var(--text-sm);">
          {{ task.description || 'No description added.' }}
        </p>
        <div class="d-flex justify-content-between pt-3" style="border-top: 1px solid var(--border); font-size: var(--text-xs); color: var(--text-muted);">
          <span>Related: <strong>{{ task.relatedName || '—' }}</strong></span>
          <span>Due: <strong class="cf-mono">{{ shortDate(task.dueDate) }}</strong></span>
        </div>
        <div modal-footer class="d-flex gap-2">
          <cf-button variant="secondary" (clicked)="editFromDetail(task)">Edit</cf-button>
          <cf-button variant="primary" (clicked)="toggleAndClose(task)">
            {{ task.status === 'Completed' ? 'Reopen Task' : 'Mark Completed' }}
          </cf-button>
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

    .overdue-banner {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 16px;
      border-radius: var(--radius-card);
      background: var(--danger-soft);
      border: 1px solid rgba(244, 63, 94, 0.28);
      color: var(--danger);
      font-size: var(--text-sm);
    }

    .task-list {
      display: flex;
      flex-direction: column;
    }

    .task-item {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 13px 16px;
      border-bottom: 1px solid var(--border);
      cursor: pointer;
      transition: background-color var(--motion-fast);
    }

    .task-item:hover {
      background: var(--bg-hover);
    }

    .task-item__left input {
      accent-color: var(--primary);
      width: 16px;
      height: 16px;
      cursor: pointer;
    }

    .task-item__main {
      flex: 1;
      min-width: 220px;
    }

    .task-item__main strong {
      font-size: var(--text-sm);
      color: var(--text-primary);
    }

    .task-item__main strong.is-struck {
      text-decoration: line-through;
      color: var(--text-muted);
    }

    .task-item__sub {
      display: block;
      font-size: 11.5px;
      color: var(--text-secondary);
      margin-top: 2px;
    }

    .task-item__right {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
    }

    .task-item__due {
      font-size: var(--text-xs);
      color: var(--text-secondary);
    }

    .task-item__due.is-overdue {
      color: var(--danger);
      font-weight: 600;
    }

    .inline-status {
      height: 28px;
      padding: 0 8px;
      border-radius: 6px;
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      color: var(--text-primary);
      font-size: var(--text-xs);
    }

    .task-board {
      display: flex;
      gap: 16px;
      overflow-x: auto;
      padding-bottom: 12px;
    }

    .task-drop {
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-height: 240px;
    }
  `,
})
export class TasksComponent {
  private readonly store = inject(CrmDataStore);
  private readonly auth = inject(AuthService);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);

  protected readonly statuses = TASK_STATUSES;
  protected readonly scope = signal<'all' | 'mine'>('all');
  protected readonly viewMode = signal<'list' | 'board' | 'calendar'>('list');
  protected readonly search = signal('');
  protected readonly formOpen = signal(false);
  protected readonly editingId = signal<string | null>(null);
  protected readonly selectedTask = signal<CrmTask | null>(null);

  protected readonly scopeTabs: CfTabItem[] = [
    { id: 'all', label: 'All Tasks', icon: 'bi-layers' },
    { id: 'mine', label: 'My Tasks', icon: 'bi-person-check' },
  ];

  protected readonly priorityOptions: CfSelectOption<PriorityLevel>[] = PRIORITY_LEVELS.map((p) => ({
    label: p,
    value: p,
  }));
  protected readonly statusOptions: CfSelectOption<TaskStatus>[] = TASK_STATUSES.map((s) => ({
    label: s,
    value: s,
  }));

  protected readonly employeeOptions = computed<CfSelectOption[]>(() =>
    this.store.employees().map((e) => ({ label: e.name, value: e.id })),
  );
  protected readonly customerOptions = computed<CfSelectOption[]>(() => [
    { label: 'None', value: '' },
    ...this.store.customers().map((c) => ({ label: `${c.name} (${c.company})`, value: c.id })),
  ]);

  protected readonly form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    priority: ['Medium' as PriorityLevel],
    status: ['Pending' as TaskStatus],
    dueDate: [new Date().toISOString().slice(0, 10)],
    assignedToId: ['EMP-0001'],
    relatedId: [''],
    description: [''],
  });

  private readonly qp = toSignal(this.route.queryParamMap);

  constructor() {
    effect(() => {
      const p = this.qp();
      if (!p) return;
      const v = p.get('view');
      if (v === 'list' || v === 'board' || v === 'calendar') {
        this.viewMode.set(v);
      }
      if (p.get('action') === 'new') {
        this.openCreate();
        void this.router.navigate([], { relativeTo: this.route, queryParams: {}, replaceUrl: true });
      }
      const sel = p.get('selected');
      if (sel) {
        const found = this.store.scopedTasks().find((t) => t.id === sel);
        if (found) this.selectedTask.set(found);
      }
    });
  }

  protected readonly filteredTasks = computed(() => {
    const q = this.search().trim().toLowerCase();
    const myEmp = this.auth.currentUser()?.employeeId;
    return this.store.scopedTasks().filter((t) => {
      if (this.scope() === 'mine' && myEmp && t.assignedToId !== myEmp) return false;
      if (!q) return true;
      return (
        t.title.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q) ||
        (t.relatedName?.toLowerCase().includes(q) ?? false)
      );
    });
  });

  protected readonly pendingCount = computed(
    () => this.filteredTasks().filter((t) => t.status === 'Pending').length,
  );
  protected readonly inProgressCount = computed(
    () => this.filteredTasks().filter((t) => t.status === 'In Progress').length,
  );
  protected readonly completedCount = computed(
    () => this.filteredTasks().filter((t) => t.status === 'Completed').length,
  );
  protected readonly overdueCount = computed(
    () => this.filteredTasks().filter((t) => this.isOverdue(t)).length,
  );
  protected readonly completionRate = computed(() => {
    const total = this.filteredTasks().length;
    return total === 0 ? 0 : Math.round((this.completedCount() / total) * 100);
  });

  protected readonly boardColumns = computed(() => {
    const colorMap: Record<TaskStatus, string> = {
      Pending: '#F59E0B',
      'In Progress': '#3B6FFF',
      Completed: '#10B981',
    };
    return TASK_STATUSES.map((status) => ({
      status,
      color: colorMap[status],
      items: this.filteredTasks().filter((t) => t.status === status),
    }));
  });

  protected readonly calendarItems = computed<CfCalendarItem[]>(() =>
    this.filteredTasks().map((t) => ({
      id: t.id,
      title: t.title,
      date: t.dueDate,
      priority: t.priority,
      completed: t.status === 'Completed',
    })),
  );

  protected isOverdue(t: CrmTask): boolean {
    return t.status !== 'Completed' && new Date(t.dueDate).getTime() < Date.now();
  }

  protected shortDate(iso: string): string {
    return formatDisplayDate(iso, 'DD MMM YYYY').slice(0, 6);
  }

  protected toggleDone(task: CrmTask): void {
    const updated = this.store.toggleTaskComplete(task.id);
    if (updated) {
      this.toast.success(updated.status === 'Completed' ? 'Task completed' : 'Task reopened', updated.title);
    }
  }

  protected toggleAndClose(task: CrmTask): void {
    this.toggleDone(task);
    this.selectedTask.set(null);
  }

  protected changeStatus(task: CrmTask, event: Event): void {
    const status = (event.target as HTMLSelectElement).value as TaskStatus;
    this.store.setTaskStatus(task.id, status);
    this.toast.info('Status updated', `${task.title} -> ${status}`);
  }

  protected onBoardDrop(event: CdkDragDrop<CrmTask[]>, targetStatus: TaskStatus): void {
    const task = event.item.data as CrmTask;
    if (!task || task.status === targetStatus) return;
    this.store.setTaskStatus(task.id, targetStatus);
    this.toast.success('Task moved', `${task.title} -> ${targetStatus}`);
  }

  protected onCalendarItemClick(item: CfCalendarItem): void {
    const found = this.store.tasks().find((t) => t.id === item.id);
    if (found) this.selectedTask.set(found);
  }

  protected openCreate(prefillDate?: string): void {
    this.editingId.set(null);
    this.form.reset({
      title: '',
      priority: 'Medium',
      status: 'Pending',
      dueDate: prefillDate || new Date().toISOString().slice(0, 10),
      assignedToId: this.auth.currentUser()?.employeeId ?? this.store.employees()[0]?.id ?? 'EMP-0001',
      relatedId: '',
      description: '',
    });
    this.formOpen.set(true);
  }

  protected openEdit(task: CrmTask): void {
    this.editingId.set(task.id);
    this.form.reset({
      title: task.title,
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate.slice(0, 10),
      assignedToId: task.assignedToId,
      relatedId: task.relatedId ?? '',
      description: task.description ?? '',
    });
    this.formOpen.set(true);
  }

  protected editFromDetail(task: CrmTask): void {
    this.selectedTask.set(null);
    this.openEdit(task);
  }

  protected saveTask(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const emp = this.store.employees().find((e) => e.id === v.assignedToId);
    const cust = this.store.customers().find((c) => c.id === v.relatedId);

    if (this.editingId()) {
      this.store.updateTask(this.editingId()!, {
        title: v.title,
        priority: v.priority,
        status: v.status,
        dueDate: v.dueDate,
        assignedToId: v.assignedToId,
        assignedToName: emp?.name ?? 'Aisha Khan',
        relatedId: cust?.id,
        relatedName: cust?.name,
        relatedType: cust ? 'customer' : undefined,
        description: v.description,
      });
      this.toast.success('Task updated', v.title);
    } else {
      this.store.createTask({
        title: v.title,
        priority: v.priority,
        status: v.status,
        dueDate: v.dueDate,
        assignedToId: v.assignedToId,
        assignedToName: emp?.name ?? 'Aisha Khan',
        relatedId: cust?.id,
        relatedName: cust?.name,
        relatedType: cust ? 'customer' : undefined,
        description: v.description,
      });
      this.toast.success('Task created', v.title);
    }
    this.formOpen.set(false);
  }

  protected async deleteTask(task: CrmTask): Promise<void> {
    if (await this.confirm.confirmDelete(task.title)) {
      this.store.deleteTask(task.id);
      this.toast.success('Task deleted', task.title);
    }
  }
}
