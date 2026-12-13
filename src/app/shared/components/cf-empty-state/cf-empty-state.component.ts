import { Component, input, output } from '@angular/core';
import { CfButtonComponent } from '../cf-button/cf-button.component';

@Component({
  selector: 'cf-empty-state',
  imports: [CfButtonComponent],
  template: `
    <div class="cf-empty">
      <div class="cf-empty__art" aria-hidden="true">
        <svg width="88" height="88" viewBox="0 0 88 88" fill="none">
          <circle cx="44" cy="44" r="40" stroke="var(--border-strong)" stroke-dasharray="4 4" />
          <circle cx="44" cy="44" r="26" fill="var(--primary-soft)" />
          <rect x="30" y="34" width="28" height="20" rx="5" stroke="var(--accent)" stroke-width="2" />
          <path d="M35 41H53M35 47H45" stroke="var(--primary)" stroke-width="2" stroke-linecap="round" />
        </svg>
      </div>
      <h3 class="cf-empty__title">{{ title() }}</h3>
      <p class="cf-empty__desc">{{ description() }}</p>
      @if (actionLabel()) {
        <cf-button
          variant="primary"
          size="sm"
          [icon]="actionIcon()"
          (clicked)="action.emit()"
        >
          {{ actionLabel() }}
        </cf-button>
      }
    </div>
  `,
  styles: `
    .cf-empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: var(--space-12) var(--space-6);
      gap: var(--space-3);
    }

    .cf-empty__title {
      font-size: var(--text-md);
      color: var(--text-primary);
    }

    .cf-empty__desc {
      max-width: 380px;
      font-size: var(--text-sm);
      color: var(--text-secondary);
    }
  `,
})
export class CfEmptyStateComponent {
  readonly title = input('Nothing here yet');
  readonly description = input('Create a new record or adjust your active filters.');
  readonly actionLabel = input<string>('');
  readonly actionIcon = input<string>('bi-plus-lg');
  readonly action = output<void>();
}
