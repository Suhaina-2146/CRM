import { Component, computed, input, model } from '@angular/core';

@Component({
  selector: 'cf-pagination',
  template: `
    <div class="cf-pagination">
      <div class="cf-pagination__info">
        <span>Showing <strong class="cf-mono">{{ startItem() }}–{{ endItem() }}</strong> of <strong class="cf-mono">{{ total() }}</strong></span>
        @if (showPageSize()) {
          <label class="cf-pagination__size">
            <span>Rows</span>
            <select [value]="pageSize()" (change)="onPageSizeChange($event)">
              @for (opt of pageSizeOptions(); track opt) {
                <option [value]="opt">{{ opt }}</option>
              }
            </select>
          </label>
        }
      </div>

      <div class="cf-pagination__controls">
        <button
          type="button"
          class="cf-page-btn"
          [disabled]="page() <= 1"
          aria-label="Previous page"
          (click)="goTo(page() - 1)"
        >
          <i class="bi bi-chevron-left"></i>
        </button>

        @for (p of visiblePages(); track p) {
          @if (p === -1) {
            <span class="cf-page-ellipsis">…</span>
          } @else {
            <button
              type="button"
              class="cf-page-btn cf-mono"
              [class.is-active]="p === page()"
              (click)="goTo(p)"
            >
              {{ p }}
            </button>
          }
        }

        <button
          type="button"
          class="cf-page-btn"
          [disabled]="page() >= totalPages()"
          aria-label="Next page"
          (click)="goTo(page() + 1)"
        >
          <i class="bi bi-chevron-right"></i>
        </button>
      </div>
    </div>
  `,
  styles: `
    .cf-pagination {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-3);
      padding-top: var(--space-4);
      font-size: var(--text-xs);
      color: var(--text-secondary);
    }

    .cf-pagination__info {
      display: flex;
      align-items: center;
      gap: var(--space-4);
    }

    .cf-pagination__size {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .cf-pagination__size select {
      height: 30px;
      padding: 0 8px;
      border-radius: var(--radius-control);
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      color: var(--text-primary);
    }

    .cf-pagination__controls {
      display: flex;
      align-items: center;
      gap: 4px;
    }

    .cf-page-btn {
      min-width: 30px;
      height: 30px;
      padding: 0 8px;
      border-radius: var(--radius-control);
      border: 1px solid var(--border);
      background: var(--bg-surface);
      color: var(--text-secondary);
      font-size: var(--text-xs);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: all var(--motion-fast);
    }

    .cf-page-btn:hover:not(:disabled) {
      border-color: var(--border-strong);
      color: var(--text-primary);
      background: var(--bg-hover);
    }

    .cf-page-btn.is-active {
      background: var(--gradient-brand);
      border-color: transparent;
      color: #FFFFFF;
      font-weight: 600;
    }

    .cf-page-btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    .cf-page-ellipsis {
      padding: 0 6px;
      color: var(--text-muted);
    }
  `,
})
export class CfPaginationComponent {
  readonly total = input(0);
  readonly page = model(1);
  readonly pageSize = model(10);
  readonly showPageSize = input(true);
  readonly pageSizeOptions = input<number[]>([10, 25, 50, 100]);

  protected readonly totalPages = computed(() =>
    Math.max(1, Math.ceil(this.total() / Math.max(1, this.pageSize()))),
  );

  protected readonly startItem = computed(() =>
    this.total() === 0 ? 0 : (this.page() - 1) * this.pageSize() + 1,
  );

  protected readonly endItem = computed(() =>
    Math.min(this.total(), this.page() * this.pageSize()),
  );

  protected readonly visiblePages = computed<number[]>(() => {
    const total = this.totalPages();
    const current = this.page();
    if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
    if (current <= 3) return [1, 2, 3, 4, -1, total];
    if (current >= total - 2) return [1, -1, total - 3, total - 2, total - 1, total];
    return [1, -1, current - 1, current, current + 1, -1, total];
  });

  protected goTo(next: number): void {
    const clamped = Math.max(1, Math.min(next, this.totalPages()));
    if (clamped !== this.page()) {
      this.page.set(clamped);
    }
  }

  protected onPageSizeChange(event: Event): void {
    const nextSize = Number((event.target as HTMLSelectElement).value) || 10;
    this.pageSize.set(nextSize);
    this.page.set(1);
  }
}
