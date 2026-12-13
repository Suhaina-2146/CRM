import { Component, input } from '@angular/core';

@Component({
  selector: 'cf-kanban-column',
  template: `
    <section class="cf-kcol">
      <header class="cf-kcol__head">
        <div class="cf-kcol__title-row">
          <span class="cf-kcol__dot" [style.background]="color()"></span>
          <h3 class="cf-kcol__title">{{ title() }}</h3>
          <span class="cf-kcol__count cf-mono">{{ count() }}</span>
        </div>
        @if (totalLabel()) {
          <span class="cf-kcol__total cf-mono">{{ totalLabel() }}</span>
        }
      </header>
      <div class="cf-kcol__body">
        <ng-content />
      </div>
    </section>
  `,
  styles: `
    .cf-kcol {
      min-width: 280px;
      width: 280px;
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-card);
      display: flex;
      flex-direction: column;
      max-height: 100%;
    }

    .cf-kcol__head {
      padding: 12px 14px;
      border-bottom: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .cf-kcol__title-row {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .cf-kcol__dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .cf-kcol__title {
      font-size: var(--text-sm);
      font-weight: 600;
      color: var(--text-primary);
      flex: 1;
    }

    .cf-kcol__count {
      font-size: 11px;
      padding: 2px 7px;
      border-radius: var(--radius-pill);
      background: var(--neutral-soft);
      color: var(--text-secondary);
    }

    .cf-kcol__total {
      font-size: var(--text-xs);
      color: var(--text-muted);
    }

    .cf-kcol__body {
      padding: 10px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-height: 160px;
      overflow-y: auto;
    }
  `,
})
export class CfKanbanColumnComponent {
  readonly title = input.required<string>();
  readonly count = input(0);
  readonly totalLabel = input<string>('');
  readonly color = input<string>('var(--primary)');
}
