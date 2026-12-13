import { NgTemplateOutlet } from '@angular/common';
import { Component, TemplateRef, computed, input, model, output } from '@angular/core';
import { CfBadgeComponent } from '../cf-badge/cf-badge.component';
import { CfButtonComponent } from '../cf-button/cf-button.component';
import { CfEmptyStateComponent } from '../cf-empty-state/cf-empty-state.component';
import { CfPaginationComponent } from '../cf-pagination/cf-pagination.component';
import { CfSkeletonComponent } from '../cf-skeleton/cf-skeleton.component';

export interface CfTableColumn<T = Record<string, unknown>> {
  key: string;
  label: string;
  sortable?: boolean;
  mono?: boolean;
  type?: 'text' | 'badge' | 'date' | 'currency' | 'custom';
  width?: string;
  align?: 'left' | 'right' | 'center';
  cellTemplate?: TemplateRef<{ $implicit: T; row: T }>;
}

export interface CfTableSort {
  field: string;
  direction: 'asc' | 'desc';
}

@Component({
  selector: 'cf-data-table',
  imports: [
    NgTemplateOutlet,
    CfBadgeComponent,
    CfButtonComponent,
    CfEmptyStateComponent,
    CfPaginationComponent,
    CfSkeletonComponent,
  ],
  template: `
    <div class="cf-table-card">
      <div class="cf-table-toolbar">
        <div class="cf-table-toolbar__left">
          @if (selectedIds().length > 0) {
            <div class="cf-table-bulk">
              <span class="cf-mono">{{ selectedIds().length }} selected</span>
              <ng-content select="[bulk-actions]" />
            </div>
          } @else {
            <ng-content select="[table-toolbar-left]" />
          }
        </div>

        <div class="cf-table-toolbar__right">
          <ng-content select="[table-toolbar-right]" />
          <div class="cf-density" role="group" aria-label="Table density">
            <button
              type="button"
              [class.is-active]="density() === 'comfortable'"
              title="Comfortable rows"
              aria-label="Comfortable row density"
              (click)="density.set('comfortable')"
            >
              <i class="bi bi-view-stacked"></i>
            </button>
            <button
              type="button"
              [class.is-active]="density() === 'compact'"
              title="Compact rows"
              aria-label="Compact row density"
              (click)="density.set('compact')"
            >
              <i class="bi bi-list"></i>
            </button>
          </div>
        </div>
      </div>

      @if (loading()) {
        <div class="cf-table-state">
          <cf-skeleton variant="table-row" [count]="5" />
        </div>
      } @else if (error()) {
        <div class="cf-table-state cf-table-error">
          <i class="bi bi-exclamation-octagon" aria-hidden="true"></i>
          <h3>Unable to load records</h3>
          <p>{{ error() }}</p>
          <cf-button variant="secondary" size="sm" icon="bi-arrow-clockwise" (clicked)="retry.emit()">
            Retry
          </cf-button>
        </div>
      } @else if (rows().length === 0) {
        <cf-empty-state
          [title]="emptyTitle()"
          [description]="emptyDescription()"
          [actionLabel]="emptyActionLabel()"
          (action)="emptyAction.emit()"
        />
      } @else {
        <!-- Desktop Table -->
        <div class="cf-table-scroll">
          <table [class]="'cf-table cf-table--' + density()">
            <thead>
              <tr>
                @if (selectable()) {
                  <th class="cf-table__check">
                    <input
                      type="checkbox"
                      aria-label="Select all rows"
                      [checked]="allSelected()"
                      (change)="toggleAll($event)"
                    />
                  </th>
                }
                @for (col of columns(); track col.key) {
                  <th
                    [style.width]="col.width || null"
                    [style.text-align]="col.align || 'left'"
                    [class.is-sortable]="!!col.sortable"
                    (click)="col.sortable ? toggleSort(col.key) : null"
                  >
                    <span class="cf-table__th">
                      <span>{{ col.label }}</span>
                      @if (col.sortable) {
                        <i
                          [class]="
                            sort().field === col.key
                              ? sort().direction === 'asc'
                                ? 'bi bi-sort-up is-sorted'
                                : 'bi bi-sort-down is-sorted'
                              : 'bi bi-arrow-down-up'
                          "
                          aria-hidden="true"
                        ></i>
                      }
                    </span>
                  </th>
                }
                @if (rowActionsTemplate()) {
                  <th class="cf-table__actions-col">Actions</th>
                }
              </tr>
            </thead>
            <tbody>
              @for (row of rows(); track trackRow(row)) {
                <tr
                  [class.is-selected]="isSelected(row)"
                  (click)="rowClick.emit(row)"
                >
                  @if (selectable()) {
                    <td class="cf-table__check" (click)="$event.stopPropagation()">
                      <input
                        type="checkbox"
                        [attr.aria-label]="'Select row ' + trackRow(row)"
                        [checked]="isSelected(row)"
                        (change)="toggleRow(row)"
                      />
                    </td>
                  }
                  @for (col of columns(); track col.key) {
                    <td
                      [style.text-align]="col.align || 'left'"
                      [class.cf-mono]="!!col.mono || col.type === 'currency'"
                    >
                      @if (col.cellTemplate) {
                        <ng-container
                          [ngTemplateOutlet]="col.cellTemplate"
                          [ngTemplateOutletContext]="{ $implicit: row, row: row }"
                        />
                      } @else if (col.type === 'badge') {
                        <cf-badge [label]="cellString(row, col.key)" size="sm" />
                      } @else if (col.type === 'currency') {
                        {{ formatCurrency(cellValue(row, col.key)) }}
                      } @else if (col.type === 'date') {
                        {{ formatDate(cellString(row, col.key)) }}
                      } @else {
                        {{ cellString(row, col.key) }}
                      }
                    </td>
                  }
                  @if (rowActionsTemplate()) {
                    <td class="cf-table__actions-col" (click)="$event.stopPropagation()">
                      <ng-container
                        [ngTemplateOutlet]="rowActionsTemplate()!"
                        [ngTemplateOutletContext]="{ $implicit: row, row: row }"
                      />
                    </td>
                  }
                </tr>
              }
            </tbody>
          </table>
        </div>

        <!-- Mobile Card List (<768px) -->
        <div class="cf-table-mobile">
          @for (row of rows(); track trackRow(row)) {
            <article class="cf-mobile-card" (click)="rowClick.emit(row)">
              @for (col of columns(); track col.key) {
                <div class="cf-mobile-card__row">
                  <span class="cf-mobile-card__label">{{ col.label }}</span>
                  <span class="cf-mobile-card__val" [class.cf-mono]="!!col.mono">
                    @if (col.cellTemplate) {
                      <ng-container
                        [ngTemplateOutlet]="col.cellTemplate"
                        [ngTemplateOutletContext]="{ $implicit: row, row: row }"
                      />
                    } @else if (col.type === 'badge') {
                      <cf-badge [label]="cellString(row, col.key)" size="sm" />
                    } @else if (col.type === 'currency') {
                      {{ formatCurrency(cellValue(row, col.key)) }}
                    } @else if (col.type === 'date') {
                      {{ formatDate(cellString(row, col.key)) }}
                    } @else {
                      {{ cellString(row, col.key) }}
                    }
                  </span>
                </div>
              }
              @if (rowActionsTemplate()) {
                <div class="cf-mobile-card__actions" (click)="$event.stopPropagation()">
                  <ng-container
                    [ngTemplateOutlet]="rowActionsTemplate()!"
                    [ngTemplateOutletContext]="{ $implicit: row, row: row }"
                  />
                </div>
              }
            </article>
          }
        </div>

        @if (total() > 0) {
          <div class="cf-table-foot">
            <cf-pagination
              [total]="total()"
              [(page)]="page"
              [(pageSize)]="pageSize"
            />
          </div>
        }
      }
    </div>
  `,
  styles: `
    .cf-table-card {
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-card);
      box-shadow: var(--shadow-card);
      overflow: hidden;
    }

    .cf-table-toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-3);
      padding: 12px 16px;
      border-bottom: 1px solid var(--border);
    }

    .cf-table-toolbar__left,
    .cf-table-toolbar__right {
      display: flex;
      align-items: center;
      gap: var(--space-2);
    }

    .cf-table-bulk {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 4px 10px;
      border-radius: var(--radius-control);
      background: var(--primary-soft);
      color: var(--accent);
      font-size: var(--text-xs);
      font-weight: 600;
    }

    .cf-density {
      display: inline-flex;
      border: 1px solid var(--border);
      border-radius: var(--radius-control);
      overflow: hidden;
    }

    .cf-density button {
      width: 30px;
      height: 30px;
      border: 0;
      background: transparent;
      color: var(--text-muted);
      display: grid;
      place-items: center;
    }

    .cf-density button.is-active {
      background: var(--primary-soft);
      color: var(--accent);
    }

    .cf-table-scroll {
      overflow-x: auto;
      max-height: 620px;
    }

    .cf-table {
      width: 100%;
      border-collapse: collapse;
      font-size: var(--text-sm);
    }

    .cf-table thead th {
      position: sticky;
      top: 0;
      z-index: 2;
      background: var(--bg-elevated);
      border-bottom: 1px solid var(--border);
      padding: 11px 14px;
      font-size: var(--text-xs);
      font-weight: 600;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 0.04em;
      white-space: nowrap;
    }

    .cf-table thead th.is-sortable {
      cursor: pointer;
      user-select: none;
    }

    .cf-table__th {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .cf-table__th i {
      font-size: 11px;
      opacity: 0.55;
    }

    .cf-table__th i.is-sorted {
      opacity: 1;
      color: var(--accent);
    }

    .cf-table tbody td {
      padding: 13px 14px;
      border-bottom: 1px solid var(--border);
      color: var(--text-primary);
      vertical-align: middle;
    }

    .cf-table--compact tbody td {
      padding: 8px 14px;
      font-size: var(--text-xs);
    }

    .cf-table tbody tr {
      cursor: pointer;
      transition: background-color var(--motion-fast);
    }

    .cf-table tbody tr:hover {
      background: var(--bg-hover);
    }

    .cf-table tbody tr.is-selected {
      background: var(--primary-soft);
    }

    .cf-table__check {
      width: 40px;
      text-align: center;
    }

    .cf-table__actions-col {
      width: 110px;
      text-align: right;
    }

    .cf-table-state {
      padding: var(--space-6);
    }

    .cf-table-error {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 8px;
      padding: var(--space-12);
      color: var(--text-secondary);
    }

    .cf-table-error i {
      font-size: 28px;
      color: var(--danger);
    }

    .cf-table-foot {
      padding: 0 16px 14px;
    }

    .cf-table-mobile {
      display: none;
    }

    @media (max-width: 767px) {
      .cf-table-scroll {
        display: none;
      }

      .cf-table-mobile {
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding: 12px;
      }

      .cf-mobile-card {
        border: 1px solid var(--border);
        border-radius: var(--radius-card);
        background: var(--bg-elevated);
        padding: 12px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .cf-mobile-card__row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        font-size: var(--text-xs);
      }

      .cf-mobile-card__label {
        color: var(--text-muted);
      }

      .cf-mobile-card__actions {
        display: flex;
        justify-content: flex-end;
        padding-top: 6px;
        border-top: 1px solid var(--border);
      }
    }
  `,
})
export class CfDataTableComponent<T extends { id: string }> {
  readonly columns = input.required<CfTableColumn<T>[]>();
  readonly rows = input<T[]>([]);
  readonly total = input(0);
  readonly page = model(1);
  readonly pageSize = model(10);
  readonly density = model<'comfortable' | 'compact'>('comfortable');
  readonly sort = model<CfTableSort>({ field: '', direction: 'asc' });
  readonly selectedIds = model<string[]>([]);

  readonly selectable = input(true);
  readonly loading = input(false);
  readonly error = input<string | null>(null);
  readonly emptyTitle = input('No records found');
  readonly emptyDescription = input('Try changing your search or filters, or create a new record.');
  readonly emptyActionLabel = input<string>('');
  readonly rowActionsTemplate = input<TemplateRef<{ $implicit: T; row: T }> | null>(null);

  readonly rowClick = output<T>();
  readonly retry = output<void>();
  readonly emptyAction = output<void>();

  protected readonly allSelected = computed(() => {
    const list = this.rows();
    const sel = this.selectedIds();
    return list.length > 0 && list.every((r) => sel.includes(r.id));
  });

  protected trackRow(row: T): string {
    return row.id;
  }

  protected isSelected(row: T): boolean {
    return this.selectedIds().includes(row.id);
  }

  protected toggleAll(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.selectedIds.set(checked ? this.rows().map((r) => r.id) : []);
  }

  protected toggleRow(row: T): void {
    this.selectedIds.update((prev) =>
      prev.includes(row.id) ? prev.filter((id) => id !== row.id) : [...prev, row.id],
    );
  }

  protected toggleSort(field: string): void {
    const cur = this.sort();
    const next: CfTableSort =
      cur.field === field
        ? { field, direction: cur.direction === 'asc' ? 'desc' : 'asc' }
        : { field, direction: 'asc' };
    this.sort.set(next);
  }

  protected cellValue(row: T, key: string): unknown {
    return (row as Record<string, unknown>)[key];
  }

  protected cellString(row: T, key: string): string {
    const v = this.cellValue(row, key);
    return v == null ? '—' : String(v);
  }

  protected formatCurrency(val: unknown): string {
    const num = Number(val ?? 0);
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    }).format(Number.isFinite(num) ? num : 0);
  }

  protected formatDate(val: string): string {
    if (!val || val === '—') return '—';
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return val;
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    }).format(d);
  }
}
