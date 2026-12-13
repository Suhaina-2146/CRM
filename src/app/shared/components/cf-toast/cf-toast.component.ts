import { Component, inject } from '@angular/core';
import { ToastService, ToastType } from '../../../core/services/toast.service';

@Component({
  selector: 'cf-toast',
  template: `
    @if (toast.toasts().length > 0) {
      <div class="cf-toast-stack" aria-live="polite" aria-atomic="true">
        @for (item of toast.toasts(); track item.id) {
          <div [class]="'cf-toast cf-glass cf-toast--' + item.type" role="status">
            <span class="cf-toast__icon" aria-hidden="true">
              <i [class]="'bi ' + iconFor(item.type)"></i>
            </span>
            <div class="cf-toast__body">
              <strong class="cf-toast__title">{{ item.title }}</strong>
              @if (item.message) {
                <p class="cf-toast__msg">{{ item.message }}</p>
              }
            </div>
            <button
              type="button"
              class="cf-toast__close"
              aria-label="Dismiss notification"
              (click)="toast.dismiss(item.id)"
            >
              <i class="bi bi-x" aria-hidden="true"></i>
            </button>
          </div>
        }
      </div>
    }
  `,
  styles: `
    .cf-toast-stack {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: var(--z-toast);
      display: flex;
      flex-direction: column;
      gap: 10px;
      width: min(380px, calc(100vw - 32px));
    }

    .cf-toast {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 12px 14px;
      border-radius: var(--radius-card);
      box-shadow: var(--shadow-elevated);
      border-left: 3px solid var(--info);
      animation: cf-toast-in 200ms var(--ease-out);
    }

    .cf-toast--success { border-left-color: var(--success); }
    .cf-toast--warning { border-left-color: var(--warning); }
    .cf-toast--danger { border-left-color: var(--danger); }
    .cf-toast--info { border-left-color: var(--accent); }

    .cf-toast__icon {
      font-size: 16px;
      margin-top: 1px;
    }

    .cf-toast--success .cf-toast__icon { color: var(--success); }
    .cf-toast--warning .cf-toast__icon { color: var(--warning); }
    .cf-toast--danger .cf-toast__icon { color: var(--danger); }
    .cf-toast--info .cf-toast__icon { color: var(--accent); }

    .cf-toast__body {
      flex: 1;
      min-width: 0;
    }

    .cf-toast__title {
      display: block;
      font-size: var(--text-sm);
      font-weight: 600;
      color: var(--text-primary);
    }

    .cf-toast__msg {
      font-size: var(--text-xs);
      color: var(--text-secondary);
      margin-top: 2px;
    }

    .cf-toast__close {
      border: 0;
      background: transparent;
      color: var(--text-muted);
      font-size: 16px;
      padding: 0 2px;
      line-height: 1;
    }

    .cf-toast__close:hover {
      color: var(--text-primary);
    }

    @keyframes cf-toast-in {
      from { opacity: 0; transform: translateX(16px); }
      to { opacity: 1; transform: translateX(0); }
    }
  `,
})
export class CfToastComponent {
  protected readonly toast = inject(ToastService);

  protected iconFor(type: ToastType): string {
    switch (type) {
      case 'success':
        return 'bi-check-circle-fill';
      case 'warning':
        return 'bi-exclamation-triangle-fill';
      case 'danger':
        return 'bi-x-circle-fill';
      default:
        return 'bi-info-circle-fill';
    }
  }
}
