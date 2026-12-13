import { Component, input } from '@angular/core';

@Component({
  selector: 'cf-skeleton',
  template: `
    @for (idx of rows(); track idx) {
      <div
        [class]="'cf-skeleton cf-skeleton--' + variant()"
        [style.width]="width()"
        [style.height]="height()"
        aria-hidden="true"
      ></div>
    }
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      gap: 10px;
      width: 100%;
    }

    .cf-skeleton {
      border-radius: var(--radius-control);
      background: linear-gradient(
        90deg,
        var(--bg-elevated) 25%,
        var(--bg-hover) 50%,
        var(--bg-elevated) 75%
      );
      background-size: 200% 100%;
      animation: cf-shimmer 1.5s infinite linear;
    }

    .cf-skeleton--text {
      height: 14px;
      border-radius: 6px;
    }

    .cf-skeleton--circle {
      width: 40px;
      height: 40px;
      border-radius: 50%;
    }

    .cf-skeleton--card {
      height: 112px;
      border-radius: var(--radius-card);
    }

    .cf-skeleton--table-row {
      height: 46px;
      border-radius: var(--radius-control);
    }
  `,
})
export class CfSkeletonComponent {
  readonly variant = input<'text' | 'circle' | 'rect' | 'card' | 'table-row'>('text');
  readonly width = input<string>('100%');
  readonly height = input<string>('');
  readonly count = input(1);

  protected rows(): number[] {
    return Array.from({ length: Math.max(1, this.count()) }, (_, i) => i);
  }
}
