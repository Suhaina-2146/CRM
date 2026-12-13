import { Component, computed, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { ClickOutsideDirective } from '../../directives/click-outside.directive';

export interface CfSelectOption<T = string> {
  label: string;
  value: T;
  icon?: string;
  disabled?: boolean;
}

@Component({
  selector: 'cf-select',
  imports: [ClickOutsideDirective],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CfSelectComponent),
      multi: true,
    },
  ],
  template: `
    <div class="cf-select-field" (cfClickOutside)="close()">
      @if (label()) {
        <label class="cf-select-field__label">
          {{ label() }}
          @if (required()) {
            <span class="cf-select-field__req" aria-hidden="true">*</span>
          }
        </label>
      }

      <button
        type="button"
        class="cf-select-trigger"
        [class.cf-select-trigger--open]="open()"
        [class.cf-select-trigger--error]="!!error()"
        [disabled]="disabled()"
        [attr.aria-expanded]="open()"
        aria-haspopup="listbox"
        (click)="toggle()"
      >
        <span class="cf-select-trigger__text" [class.is-placeholder]="!selectedOption()">
          @if (selectedOption()?.icon) {
            <i [class]="'bi ' + selectedOption()?.icon" aria-hidden="true"></i>
          }
          {{ selectedOption()?.label ?? placeholder() }}
        </span>
        <i class="bi bi-chevron-down cf-select-trigger__caret" aria-hidden="true"></i>
      </button>

      @if (open()) {
        <div class="cf-select-menu cf-glass" role="listbox">
          @if (searchable()) {
            <div class="cf-select-search">
              <i class="bi bi-search" aria-hidden="true"></i>
              <input
                type="text"
                placeholder="Search options..."
                [value]="searchTerm()"
                (input)="searchTerm.set($any($event.target).value)"
              />
            </div>
          }
          <div class="cf-select-options">
            @for (opt of filteredOptions(); track opt.value) {
              <button
                type="button"
                role="option"
                class="cf-select-option"
                [class.is-selected]="opt.value === value()"
                [disabled]="!!opt.disabled"
                [attr.aria-selected]="opt.value === value()"
                (click)="selectOption(opt)"
              >
                <span class="cf-select-option__left">
                  @if (opt.icon) {
                    <i [class]="'bi ' + opt.icon" aria-hidden="true"></i>
                  }
                  <span>{{ opt.label }}</span>
                </span>
                @if (opt.value === value()) {
                  <i class="bi bi-check2" aria-hidden="true"></i>
                }
              </button>
            } @empty {
              <div class="cf-select-empty">No matching options</div>
            }
          </div>
        </div>
      }

      @if (error()) {
        <p class="cf-select-field__error" role="alert">{{ error() }}</p>
      } @else if (helperText()) {
        <p class="cf-select-field__hint">{{ helperText() }}</p>
      }
    </div>
  `,
  styles: `
    .cf-select-field {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 6px;
      width: 100%;
    }

    .cf-select-field__label {
      font-size: var(--text-xs);
      font-weight: 500;
      color: var(--text-secondary);
    }

    .cf-select-field__req {
      color: var(--danger);
      margin-left: 2px;
    }

    .cf-select-trigger {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      width: 100%;
      height: 40px;
      padding: 0 12px;
      border-radius: var(--radius-control);
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      color: var(--text-primary);
      font-size: var(--text-sm);
      text-align: left;
      transition: border-color var(--motion-fast), box-shadow var(--motion-fast);
    }

    .cf-select-trigger:hover:not(:disabled) {
      border-color: var(--border-strong);
    }

    .cf-select-trigger--open {
      border-color: var(--primary);
      box-shadow: var(--focus-ring);
    }

    .cf-select-trigger--error {
      border-color: var(--danger);
    }

    .cf-select-trigger:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .cf-select-trigger__text {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .cf-select-trigger__text.is-placeholder {
      color: var(--text-muted);
    }

    .cf-select-trigger__caret {
      font-size: 12px;
      color: var(--text-muted);
      transition: transform var(--motion-fast);
    }

    .cf-select-trigger--open .cf-select-trigger__caret {
      transform: rotate(180deg);
    }

    .cf-select-menu {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      right: 0;
      z-index: var(--z-dropdown);
      border-radius: var(--radius-card);
      box-shadow: var(--shadow-elevated);
      padding: 6px;
      animation: cf-fade-in 150ms var(--ease-out);
    }

    .cf-select-search {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 10px;
      margin-bottom: 6px;
      border-radius: var(--radius-control);
      background: var(--bg-base);
      border: 1px solid var(--border);
      color: var(--text-muted);
    }

    .cf-select-search input {
      flex: 1;
      border: 0;
      outline: none;
      background: transparent;
      color: var(--text-primary);
      font-size: var(--text-xs);
    }

    .cf-select-options {
      max-height: 220px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .cf-select-option {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      padding: 8px 10px;
      border: 0;
      border-radius: var(--radius-control);
      background: transparent;
      color: var(--text-primary);
      font-size: var(--text-sm);
      text-align: left;
      transition: background-color var(--motion-fast);
    }

    .cf-select-option:hover:not(:disabled) {
      background: var(--bg-hover);
    }

    .cf-select-option.is-selected {
      background: var(--primary-soft);
      color: var(--accent);
      font-weight: 500;
    }

    .cf-select-option:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    .cf-select-option__left {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    .cf-select-empty {
      padding: 12px;
      text-align: center;
      font-size: var(--text-xs);
      color: var(--text-muted);
    }

    .cf-select-field__error {
      font-size: var(--text-xs);
      color: var(--danger);
    }

    .cf-select-field__hint {
      font-size: var(--text-xs);
      color: var(--text-muted);
    }
  `,
})
export class CfSelectComponent<T = string> implements ControlValueAccessor {
  readonly label = input<string>('');
  readonly placeholder = input<string>('Select an option');
  readonly options = input<CfSelectOption<T>[]>([]);
  readonly searchable = input(false);
  readonly required = input(false);
  readonly error = input<string>('');
  readonly helperText = input<string>('');

  protected readonly value = signal<T | null>(null);
  protected readonly disabled = signal(false);
  protected readonly open = signal(false);
  protected readonly searchTerm = signal('');

  protected readonly selectedOption = computed(() =>
    this.options().find((o) => o.value === this.value()),
  );

  protected readonly filteredOptions = computed(() => {
    const q = this.searchTerm().trim().toLowerCase();
    if (!q) return this.options();
    return this.options().filter((o) => o.label.toLowerCase().includes(q));
  });

  private onChange: (val: T | null) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(val: T | null): void {
    this.value.set(val ?? null);
  }

  registerOnChange(fn: (val: T | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  protected toggle(): void {
    if (this.disabled()) return;
    this.open.update((v) => !v);
    if (!this.open()) this.onTouched();
  }

  protected close(): void {
    if (this.open()) {
      this.open.set(false);
      this.searchTerm.set('');
      this.onTouched();
    }
  }

  protected selectOption(opt: CfSelectOption<T>): void {
    if (opt.disabled) return;
    this.value.set(opt.value);
    this.onChange(opt.value);
    this.close();
  }
}
