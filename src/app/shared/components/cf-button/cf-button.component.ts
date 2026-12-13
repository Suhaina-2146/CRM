import { Component, input, output } from '@angular/core';

export type CfButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'icon';
export type CfButtonSize = 'sm' | 'md' | 'lg';

@Component({
  selector: 'cf-button',
  template: `
    <button
      [type]="type()"
      [disabled]="disabled() || loading()"
      [attr.aria-label]="ariaLabel() || null"
      [attr.aria-busy]="loading()"
      class="cf-btn"
      [class]="'cf-btn cf-btn--' + variant() + ' cf-btn--' + size()"
      [class.cf-btn--block]="fullWidth()"
      (click)="handleClick($event)"
    >
      @if (loading()) {
        <span class="cf-btn__spinner" aria-hidden="true"></span>
      } @else if (icon()) {
        <i [class]="'bi ' + icon()" aria-hidden="true"></i>
      }
      <span [class.cf-btn__content]="variant() !== 'icon'"><ng-content /></span>
      @if (!loading() && iconRight()) {
        <i [class]="'bi ' + iconRight()" aria-hidden="true"></i>
      }
    </button>
  `,
  styles: `
    .cf-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      font-family: var(--font-body);
      font-weight: 500;
      border-radius: var(--radius-control);
      border: 1px solid transparent;
      transition: transform var(--motion-fast), background-color var(--motion-fast),
        border-color var(--motion-fast), box-shadow var(--motion-fast), opacity var(--motion-fast);
      white-space: nowrap;
      user-select: none;
    }

    .cf-btn:active:not(:disabled) {
      transform: scale(0.975);
    }

    .cf-btn:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }

    .cf-btn--sm {
      height: 32px;
      padding: 0 12px;
      font-size: var(--text-xs);
    }

    .cf-btn--md {
      height: 38px;
      padding: 0 16px;
      font-size: var(--text-sm);
    }

    .cf-btn--lg {
      height: 44px;
      padding: 0 20px;
      font-size: var(--text-base);
    }

    .cf-btn--block {
      width: 100%;
    }

    .cf-btn--primary {
      background: var(--gradient-brand);
      color: #FFFFFF;
      box-shadow: 0 4px 14px rgba(59, 111, 255, 0.28);
    }

    .cf-btn--primary:hover:not(:disabled) {
      filter: brightness(1.07);
      box-shadow: 0 6px 18px rgba(59, 111, 255, 0.36);
    }

    .cf-btn--secondary {
      background: var(--bg-elevated);
      border-color: var(--border-strong);
      color: var(--text-primary);
    }

    .cf-btn--secondary:hover:not(:disabled) {
      background: var(--bg-hover);
      border-color: var(--primary);
    }

    .cf-btn--ghost {
      background: transparent;
      color: var(--text-secondary);
    }

    .cf-btn--ghost:hover:not(:disabled) {
      background: var(--bg-hover);
      color: var(--text-primary);
    }

    .cf-btn--danger {
      background: var(--danger);
      color: #FFFFFF;
    }

    .cf-btn--danger:hover:not(:disabled) {
      filter: brightness(1.08);
    }

    .cf-btn--icon {
      width: 36px;
      height: 36px;
      padding: 0;
      background: transparent;
      border-color: var(--border);
      color: var(--text-secondary);
    }

    .cf-btn--icon.cf-btn--sm {
      width: 30px;
      height: 30px;
    }

    .cf-btn--icon.cf-btn--lg {
      width: 42px;
      height: 42px;
    }

    .cf-btn--icon:hover:not(:disabled) {
      background: var(--bg-hover);
      color: var(--text-primary);
      border-color: var(--border-strong);
    }

    .cf-btn__spinner {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      border: 2px solid currentColor;
      border-right-color: transparent;
      animation: cf-spin 0.65s linear infinite;
    }

    @keyframes cf-spin {
      to { transform: rotate(360deg); }
    }
  `,
})
export class CfButtonComponent {
  readonly variant = input<CfButtonVariant>('primary');
  readonly size = input<CfButtonSize>('md');
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly icon = input<string>('');
  readonly iconRight = input<string>('');
  readonly loading = input(false);
  readonly disabled = input(false);
  readonly fullWidth = input(false);
  readonly ariaLabel = input<string>('');
  readonly clicked = output<MouseEvent>();

  protected handleClick(event: MouseEvent): void {
    if (!this.disabled() && !this.loading()) {
      this.clicked.emit(event);
    }
  }
}
