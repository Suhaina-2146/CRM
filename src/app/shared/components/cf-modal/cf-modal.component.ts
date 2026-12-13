import { A11yModule } from '@angular/cdk/a11y';
import { Component, input, output } from '@angular/core';

@Component({
  selector: 'cf-modal',
  imports: [A11yModule],
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
  template: `
    @if (open()) {
      <div class="cf-modal-backdrop" (click)="onBackdropClick()">
        <div
          [class]="'cf-modal cf-glass cf-modal--' + size()"
          role="dialog"
          aria-modal="true"
          [attr.aria-label]="title() || 'Dialog'"
          cdkTrapFocus
          [cdkTrapFocusAutoCapture]="true"
          (click)="$event.stopPropagation()"
        >
          @if (title() || closable()) {
            <header class="cf-modal__head">
              <div>
                @if (title()) {
                  <h2 class="cf-modal__title">{{ title() }}</h2>
                }
                @if (subtitle()) {
                  <p class="cf-modal__sub">{{ subtitle() }}</p>
                }
              </div>
              @if (closable()) {
                <button
                  type="button"
                  class="cf-modal__close"
                  aria-label="Close modal"
                  (click)="closed.emit()"
                >
                  <i class="bi bi-x-lg" aria-hidden="true"></i>
                </button>
              }
            </header>
          }

          <div class="cf-modal__body">
            <ng-content />
          </div>

          <footer class="cf-modal__foot">
            <ng-content select="[modal-footer]" />
          </footer>
        </div>
      </div>
    }
  `,
  styles: `
    .cf-modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: var(--z-modal);
      background: var(--backdrop-scrim);
      display: grid;
      place-items: center;
      padding: var(--space-4);
      animation: cf-fade-in 150ms var(--ease-out);
    }

    .cf-modal {
      width: 100%;
      max-height: calc(100vh - 32px);
      border-radius: var(--radius-panel);
      box-shadow: var(--shadow-elevated);
      display: flex;
      flex-direction: column;
      overflow: hidden;
      animation: cf-modal-in var(--motion-panel);
    }

    .cf-modal--sm { max-width: 420px; }
    .cf-modal--md { max-width: 560px; }
    .cf-modal--lg { max-width: 760px; }
    .cf-modal--xl { max-width: 960px; }

    .cf-modal__head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--space-4);
      padding: var(--space-4) var(--space-6);
      border-bottom: 1px solid var(--border);
    }

    .cf-modal__title {
      font-size: var(--text-lg);
      color: var(--text-primary);
    }

    .cf-modal__sub {
      font-size: var(--text-xs);
      color: var(--text-secondary);
      margin-top: 2px;
    }

    .cf-modal__close {
      width: 32px;
      height: 32px;
      border-radius: var(--radius-control);
      border: 1px solid var(--border);
      background: transparent;
      color: var(--text-secondary);
      display: grid;
      place-items: center;
    }

    .cf-modal__close:hover {
      background: var(--bg-hover);
      color: var(--text-primary);
    }

    .cf-modal__body {
      padding: var(--space-6);
      overflow-y: auto;
      flex: 1;
    }

    .cf-modal__foot:empty {
      display: none;
    }

    .cf-modal__foot {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: var(--space-2);
      padding: var(--space-4) var(--space-6);
      border-top: 1px solid var(--border);
    }

    @keyframes cf-modal-in {
      from { opacity: 0; transform: scale(0.97) translateY(8px); }
      to { opacity: 1; transform: scale(1) translateY(0); }
    }
  `,
})
export class CfModalComponent {
  readonly open = input(false);
  readonly title = input<string>('');
  readonly subtitle = input<string>('');
  readonly size = input<'sm' | 'md' | 'lg' | 'xl'>('md');
  readonly closable = input(true);
  readonly closeOnBackdrop = input(true);
  readonly closed = output<void>();

  protected onBackdropClick(): void {
    if (this.closable() && this.closeOnBackdrop()) {
      this.closed.emit();
    }
  }

  protected onEscape(): void {
    if (this.open() && this.closable()) {
      this.closed.emit();
    }
  }
}
