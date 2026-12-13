import { Component, input, output, signal } from '@angular/core';
import { ClickOutsideDirective } from '../../directives/click-outside.directive';

export interface CfDropdownItem {
  id: string;
  label: string;
  icon?: string;
  danger?: boolean;
  divider?: boolean;
  disabled?: boolean;
}

@Component({
  selector: 'cf-dropdown',
  imports: [ClickOutsideDirective],
  host: {
    '(keydown.escape)': 'open.set(false)',
  },
  template: `
    <div class="cf-dropdown" (cfClickOutside)="open.set(false)">
      <div class="cf-dropdown__trigger" (click)="toggle()">
        <ng-content select="[dropdown-trigger]">
          <button type="button" class="cf-dropdown__default-btn" [attr.aria-expanded]="open()">
            <span>{{ label() }}</span>
            <i class="bi bi-chevron-down" aria-hidden="true"></i>
          </button>
        </ng-content>
      </div>

      @if (open()) {
        <div
          [class]="'cf-dropdown__menu cf-glass cf-dropdown__menu--' + align()"
          role="menu"
        >
          @if (items().length > 0) {
            @for (item of items(); track item.id) {
              @if (item.divider) {
                <div class="cf-dropdown__divider" role="separator"></div>
              } @else {
                <button
                  type="button"
                  role="menuitem"
                  class="cf-dropdown__item"
                  [class.is-danger]="!!item.danger"
                  [disabled]="!!item.disabled"
                  (click)="onSelect(item)"
                >
                  @if (item.icon) {
                    <i [class]="'bi ' + item.icon" aria-hidden="true"></i>
                  }
                  <span>{{ item.label }}</span>
                </button>
              }
            }
          } @else {
            <ng-content select="[dropdown-menu]" />
          }
        </div>
      }
    </div>
  `,
  styles: `
    .cf-dropdown {
      position: relative;
      display: inline-flex;
    }

    .cf-dropdown__default-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      height: 36px;
      padding: 0 12px;
      border-radius: var(--radius-control);
      border: 1px solid var(--border);
      background: var(--bg-elevated);
      color: var(--text-primary);
      font-size: var(--text-sm);
    }

    .cf-dropdown__menu {
      position: absolute;
      top: calc(100% + 6px);
      min-width: 196px;
      padding: 6px;
      border-radius: var(--radius-card);
      box-shadow: var(--shadow-elevated);
      z-index: var(--z-dropdown);
      display: flex;
      flex-direction: column;
      gap: 2px;
      animation: cf-fade-in 150ms var(--ease-out);
    }

    .cf-dropdown__menu--left { left: 0; }
    .cf-dropdown__menu--right { right: 0; }

    .cf-dropdown__item {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 100%;
      padding: 8px 10px;
      border: 0;
      border-radius: var(--radius-control);
      background: transparent;
      color: var(--text-primary);
      font-size: var(--text-sm);
      text-align: left;
    }

    .cf-dropdown__item:hover:not(:disabled) {
      background: var(--bg-hover);
    }

    .cf-dropdown__item.is-danger {
      color: var(--danger);
    }

    .cf-dropdown__item:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    .cf-dropdown__divider {
      height: 1px;
      background: var(--border);
      margin: 4px 2px;
    }
  `,
})
export class CfDropdownComponent {
  readonly label = input('Actions');
  readonly items = input<CfDropdownItem[]>([]);
  readonly align = input<'left' | 'right'>('right');
  readonly itemSelected = output<CfDropdownItem>();

  protected readonly open = signal(false);

  protected toggle(): void {
    this.open.update((v) => !v);
  }

  protected onSelect(item: CfDropdownItem): void {
    if (item.disabled) return;
    this.itemSelected.emit(item);
    this.open.set(false);
  }

  close(): void {
    this.open.set(false);
  }
}
