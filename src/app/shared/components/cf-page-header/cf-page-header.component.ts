import { Component, input } from '@angular/core';

@Component({
  selector: 'cf-page-header',
  template: `
    <header class="cf-page-head">
      <div class="cf-page-head__row">
        <div>
          <h1 class="cf-page-head__title">{{ title() }}</h1>
          @if (description()) {
            <p class="cf-page-head__desc">{{ description() }}</p>
          }
        </div>
        <div class="cf-page-head__actions">
          <ng-content select="[page-actions]" />
        </div>
      </div>
      <div class="cf-page-head__filters">
        <ng-content select="[page-filters]" />
      </div>
    </header>
  `,
  styles: `
    .cf-page-head {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
      margin-bottom: var(--space-6);
    }

    .cf-page-head__row {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--space-4);
    }

    .cf-page-head__title {
      font-size: var(--text-xl);
      font-weight: 700;
      color: var(--text-primary);
    }

    .cf-page-head__desc {
      margin-top: 4px;
      font-size: var(--text-sm);
      color: var(--text-secondary);
    }

    .cf-page-head__actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--space-2);
    }

    .cf-page-head__filters:empty {
      display: none;
    }

    .cf-page-head__filters {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--space-3);
    }
  `,
})
export class CfPageHeaderComponent {
  readonly title = input.required<string>();
  readonly description = input<string>('');
}
