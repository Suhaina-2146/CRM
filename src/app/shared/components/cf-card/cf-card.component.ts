import { Component, input } from '@angular/core';

@Component({
  selector: 'cf-card',
  template: `
    <section
      class="cf-card"
      [class.cf-card--hover]="hoverable()"
      [class.cf-card--glass]="glass()"
      [class.cf-card--flush]="padding() === 'none'"
      [class.cf-card--compact]="padding() === 'sm'"
    >
      @if (title() || subtitle()) {
        <header class="cf-card__header">
          <div>
            @if (title()) {
              <h3 class="cf-card__title">{{ title() }}</h3>
            }
            @if (subtitle()) {
              <p class="cf-card__subtitle">{{ subtitle() }}</p>
            }
          </div>
          <div class="cf-card__actions">
            <ng-content select="[card-actions]" />
          </div>
        </header>
      }
      <div class="cf-card__body">
        <ng-content />
      </div>
    </section>
  `,
  styles: `
    .cf-card {
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-card);
      box-shadow: var(--shadow-card);
      padding: var(--space-6);
      transition: transform var(--motion-fast), border-color var(--motion-fast),
        box-shadow var(--motion-fast);
    }

    .cf-card--compact {
      padding: var(--space-4);
    }

    .cf-card--flush {
      padding: 0;
    }

    .cf-card--glass {
      background: var(--glass-bg);
      backdrop-filter: var(--backdrop-blur);
      -webkit-backdrop-filter: var(--backdrop-blur);
      border-color: var(--glass-border);
    }

    .cf-card--hover:hover {
      transform: translateY(-2px);
      border-color: var(--border-strong);
    }

    .cf-card__header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--space-3);
      margin-bottom: var(--space-4);
    }

    .cf-card--flush .cf-card__header {
      padding: var(--space-4) var(--space-6) 0;
    }

    .cf-card__title {
      font-size: var(--text-md);
      font-weight: 600;
      color: var(--text-primary);
    }

    .cf-card__subtitle {
      font-size: var(--text-xs);
      color: var(--text-secondary);
      margin-top: 2px;
    }

    .cf-card__actions {
      display: flex;
      align-items: center;
      gap: var(--space-2);
    }
  `,
})
export class CfCardComponent {
  readonly title = input<string>('');
  readonly subtitle = input<string>('');
  readonly hoverable = input(false);
  readonly glass = input(false);
  readonly padding = input<'md' | 'sm' | 'none'>('md');
}
