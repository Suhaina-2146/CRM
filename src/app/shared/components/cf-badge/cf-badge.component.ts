import { Component, computed, input } from '@angular/core';
import { BadgeTone, STATUS_TONE_MAP } from '../../../core/constants/statuses';

@Component({
  selector: 'cf-badge',
  template: `
    <span [class]="'cf-badge cf-badge--' + resolvedTone() + ' cf-badge--' + size()">
      @if (dot()) {
        <span class="cf-badge__dot" aria-hidden="true"></span>
      }
      @if (icon()) {
        <i [class]="'bi ' + icon()" aria-hidden="true"></i>
      }
      <ng-content>{{ label() }}</ng-content>
    </span>
  `,
  styles: `
    .cf-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      border-radius: var(--radius-pill);
      font-weight: 500;
      line-height: 1;
      white-space: nowrap;
      border: 1px solid transparent;
    }

    .cf-badge--sm {
      padding: 4px 8px;
      font-size: 11.5px;
    }

    .cf-badge--md {
      padding: 5px 10px;
      font-size: var(--text-xs);
    }

    .cf-badge__dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: currentColor;
      flex-shrink: 0;
    }

    .cf-badge--primary {
      background: var(--primary-soft);
      color: var(--primary-hover);
      border-color: rgba(59, 111, 255, 0.22);
    }

    .cf-badge--accent {
      background: var(--accent-soft);
      color: var(--accent);
      border-color: rgba(34, 211, 238, 0.22);
    }

    .cf-badge--success {
      background: var(--success-soft);
      color: var(--success);
      border-color: rgba(16, 185, 129, 0.22);
    }

    .cf-badge--warning {
      background: var(--warning-soft);
      color: var(--warning);
      border-color: rgba(245, 158, 11, 0.24);
    }

    .cf-badge--danger {
      background: var(--danger-soft);
      color: var(--danger);
      border-color: rgba(244, 63, 94, 0.24);
    }

    .cf-badge--info {
      background: var(--info-soft);
      color: var(--info);
      border-color: rgba(139, 92, 246, 0.24);
    }

    .cf-badge--neutral {
      background: var(--neutral-soft);
      color: var(--text-secondary);
      border-color: var(--border);
    }
  `,
})
export class CfBadgeComponent {
  readonly label = input<string>('');
  readonly tone = input<BadgeTone | 'auto'>('auto');
  readonly size = input<'sm' | 'md'>('md');
  readonly dot = input(true);
  readonly icon = input<string>('');

  protected readonly resolvedTone = computed<BadgeTone>(() => {
    const explicit = this.tone();
    if (explicit !== 'auto') return explicit;
    return STATUS_TONE_MAP[this.label()] ?? 'neutral';
  });
}
