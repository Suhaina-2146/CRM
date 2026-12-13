import { Component, computed, input } from '@angular/core';
import { CountUpDirective } from '../../directives/count-up.directive';

@Component({
  selector: 'cf-stat-card',
  imports: [CountUpDirective],
  template: `
    <article class="cf-stat">
      <div class="cf-stat__top">
        <span class="cf-stat__label">{{ label() }}</span>
        <span [class]="'cf-stat__icon cf-stat__icon--' + tone()">
          <i [class]="'bi ' + icon()" aria-hidden="true"></i>
        </span>
      </div>

      <div class="cf-stat__mid">
        <div class="cf-stat__value cf-mono">
          @if (numericValue() !== null) {
            <span [cfCountUp]="numericValue()!" [prefix]="prefix()" [suffix]="suffix()"></span>
          } @else {
            <span>{{ value() }}</span>
          }
        </div>
        @if (sparkline().length > 1) {
          <svg
            class="cf-stat__spark"
            viewBox="0 0 90 28"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <polyline
              fill="none"
              [attr.stroke]="sparkColor()"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              [attr.points]="sparkPoints()"
            />
          </svg>
        }
      </div>

      <div class="cf-stat__foot">
        @if (trend() !== null) {
          <span
            class="cf-stat__trend"
            [class.is-up]="trend()! >= 0"
            [class.is-down]="trend()! < 0"
          >
            <i
              [class]="trend()! >= 0 ? 'bi bi-arrow-up-right' : 'bi bi-arrow-down-right'"
              aria-hidden="true"
            ></i>
            <span class="cf-mono">{{ MathAbs(trend()!) }}%</span>
          </span>
          <span class="cf-stat__period">{{ periodLabel() }}</span>
        } @else if (helper()) {
          <span class="cf-stat__period">{{ helper() }}</span>
        }
      </div>
    </article>
  `,
  styles: `
    .cf-stat {
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-card);
      box-shadow: var(--shadow-card);
      padding: var(--space-4) var(--space-6);
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      transition: transform var(--motion-fast), border-color var(--motion-fast);
    }

    .cf-stat:hover {
      transform: translateY(-2px);
      border-color: var(--border-strong);
    }

    .cf-stat__top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-2);
    }

    .cf-stat__label {
      font-size: var(--text-xs);
      font-weight: 500;
      color: var(--text-secondary);
    }

    .cf-stat__icon {
      width: 34px;
      height: 34px;
      border-radius: var(--radius-control);
      display: grid;
      place-items: center;
      font-size: 15px;
    }

    .cf-stat__icon--primary { background: var(--primary-soft); color: var(--primary); }
    .cf-stat__icon--accent { background: var(--accent-soft); color: var(--accent); }
    .cf-stat__icon--success { background: var(--success-soft); color: var(--success); }
    .cf-stat__icon--warning { background: var(--warning-soft); color: var(--warning); }
    .cf-stat__icon--danger { background: var(--danger-soft); color: var(--danger); }
    .cf-stat__icon--info { background: var(--info-soft); color: var(--info); }

    .cf-stat__mid {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: var(--space-3);
    }

    .cf-stat__value {
      font-size: var(--text-xl);
      font-weight: 700;
      line-height: 1.15;
      color: var(--text-primary);
    }

    .cf-stat__spark {
      width: 84px;
      height: 28px;
      flex-shrink: 0;
    }

    .cf-stat__foot {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: var(--text-xs);
    }

    .cf-stat__trend {
      display: inline-flex;
      align-items: center;
      gap: 3px;
      font-weight: 600;
    }

    .cf-stat__trend.is-up { color: var(--success); }
    .cf-stat__trend.is-down { color: var(--danger); }

    .cf-stat__period {
      color: var(--text-muted);
    }
  `,
})
export class CfStatCardComponent {
  readonly label = input.required<string>();
  readonly value = input<string | number>(0);
  readonly numericValue = input<number | null>(null);
  readonly prefix = input('');
  readonly suffix = input('');
  readonly icon = input('bi-graph-up');
  readonly tone = input<'primary' | 'accent' | 'success' | 'warning' | 'danger' | 'info'>('primary');
  readonly trend = input<number | null>(null);
  readonly periodLabel = input('vs previous period');
  readonly helper = input<string>('');
  readonly sparkline = input<number[]>([]);

  protected readonly MathAbs = Math.abs;

  protected readonly sparkColor = computed(() => {
    switch (this.tone()) {
      case 'success':
        return 'var(--success)';
      case 'warning':
        return 'var(--warning)';
      case 'danger':
        return 'var(--danger)';
      case 'accent':
        return 'var(--accent)';
      case 'info':
        return 'var(--info)';
      default:
        return 'var(--primary)';
    }
  });

  protected readonly sparkPoints = computed(() => {
    const data = this.sparkline();
    if (data.length < 2) return '';
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    return data
      .map((v, i) => {
        const x = (i / (data.length - 1)) * 88 + 1;
        const y = 25 - ((v - min) / range) * 22;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  });
}
