import { Component, inject } from '@angular/core';
import { ConfirmService } from '../../../core/services/confirm.service';
import { CfButtonComponent } from '../cf-button/cf-button.component';
import { CfModalComponent } from '../cf-modal/cf-modal.component';

@Component({
  selector: 'cf-confirm-dialog',
  imports: [CfModalComponent, CfButtonComponent],
  template: `
    <cf-modal
      [open]="confirm.state().isOpen"
      size="sm"
      [closable]="true"
      (closed)="confirm.resolve(false)"
    >
      <div class="cf-confirm">
        <div [class]="'cf-confirm__icon cf-confirm__icon--' + confirm.state().tone">
          <i
            [class]="
              confirm.state().tone === 'danger'
                ? 'bi bi-exclamation-triangle'
                : confirm.state().tone === 'warning'
                  ? 'bi bi-exclamation-circle'
                  : 'bi bi-question-circle'
            "
            aria-hidden="true"
          ></i>
        </div>
        <h3 class="cf-confirm__title">{{ confirm.state().title }}</h3>
        <p class="cf-confirm__message">{{ confirm.state().message }}</p>
      </div>
      <div modal-footer class="cf-confirm__actions">
        <cf-button variant="secondary" (clicked)="confirm.resolve(false)">
          {{ confirm.state().cancelLabel }}
        </cf-button>
        <cf-button
          [variant]="confirm.state().tone === 'danger' ? 'danger' : 'primary'"
          (clicked)="confirm.resolve(true)"
        >
          {{ confirm.state().confirmLabel }}
        </cf-button>
      </div>
    </cf-modal>
  `,
  styles: `
    .cf-confirm {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: var(--space-3);
    }

    .cf-confirm__icon {
      width: 48px;
      height: 48px;
      border-radius: var(--radius-pill);
      display: grid;
      place-items: center;
      font-size: 22px;
    }

    .cf-confirm__icon--primary {
      background: var(--primary-soft);
      color: var(--primary);
    }

    .cf-confirm__icon--warning {
      background: var(--warning-soft);
      color: var(--warning);
    }

    .cf-confirm__icon--danger {
      background: var(--danger-soft);
      color: var(--danger);
    }

    .cf-confirm__title {
      font-size: var(--text-lg);
      color: var(--text-primary);
    }

    .cf-confirm__message {
      font-size: var(--text-sm);
      color: var(--text-secondary);
    }

    .cf-confirm__actions {
      display: flex;
      gap: var(--space-2);
    }
  `,
})
export class CfConfirmDialogComponent {
  protected readonly confirm = inject(ConfirmService);
}
