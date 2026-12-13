import { Component, computed, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'cf-input',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CfInputComponent),
      multi: true,
    },
  ],
  template: `
    <div class="cf-field">
      @if (label()) {
        <label [for]="inputId()" class="cf-field__label">
          {{ label() }}
          @if (required()) {
            <span class="cf-field__req" aria-hidden="true">*</span>
          }
        </label>
      }
      <div
        class="cf-input-wrap"
        [class.cf-input-wrap--error]="!!error()"
        [class.cf-input-wrap--disabled]="disabled()"
      >
        @if (icon()) {
          <i [class]="'bi ' + icon() + ' cf-input-wrap__icon'" aria-hidden="true"></i>
        }
        <input
          [id]="inputId()"
          [type]="resolvedType()"
          [value]="value()"
          [placeholder]="placeholder()"
          [disabled]="disabled()"
          [readonly]="readonly()"
          [autocomplete]="autocomplete()"
          [class.cf-mono]="mono()"
          class="cf-input-wrap__control"
          (input)="onInput($event)"
          (blur)="handleBlur()"
        />
        @if (type() === 'password') {
          <button
            type="button"
            class="cf-input-wrap__toggle"
            [attr.aria-label]="showPassword() ? 'Hide password' : 'Show password'"
            (click)="showPassword.set(!showPassword())"
          >
            <i [class]="showPassword() ? 'bi bi-eye-slash' : 'bi bi-eye'" aria-hidden="true"></i>
          </button>
        } @else if (iconRight()) {
          <i [class]="'bi ' + iconRight() + ' cf-input-wrap__icon-right'" aria-hidden="true"></i>
        }
      </div>
      @if (error()) {
        <p class="cf-field__error" role="alert">{{ error() }}</p>
      } @else if (helperText()) {
        <p class="cf-field__hint">{{ helperText() }}</p>
      }
    </div>
  `,
  styles: `
    .cf-field {
      display: flex;
      flex-direction: column;
      gap: 6px;
      width: 100%;
    }

    .cf-field__label {
      font-size: var(--text-xs);
      font-weight: 500;
      color: var(--text-secondary);
    }

    .cf-field__req {
      color: var(--danger);
      margin-left: 2px;
    }

    .cf-input-wrap {
      display: flex;
      align-items: center;
      gap: 8px;
      height: 40px;
      padding: 0 12px;
      border-radius: var(--radius-control);
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      transition: border-color var(--motion-fast), box-shadow var(--motion-fast);
    }

    .cf-input-wrap:hover:not(.cf-input-wrap--disabled) {
      border-color: var(--border-strong);
    }

    .cf-input-wrap:focus-within {
      border-color: var(--primary);
      box-shadow: var(--focus-ring);
    }

    .cf-input-wrap--error {
      border-color: var(--danger);
    }

    .cf-input-wrap--disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .cf-input-wrap__icon,
    .cf-input-wrap__icon-right {
      color: var(--text-muted);
      font-size: 15px;
      flex-shrink: 0;
    }

    .cf-input-wrap__control {
      flex: 1;
      min-width: 0;
      border: 0;
      outline: none;
      background: transparent;
      color: var(--text-primary);
      font-size: var(--text-sm);
    }

    .cf-input-wrap__control::placeholder {
      color: var(--text-muted);
    }

    .cf-input-wrap__toggle {
      border: 0;
      background: transparent;
      color: var(--text-secondary);
      padding: 2px 4px;
      border-radius: 4px;
      display: inline-flex;
      align-items: center;
    }

    .cf-input-wrap__toggle:hover {
      color: var(--text-primary);
    }

    .cf-field__error {
      font-size: var(--text-xs);
      color: var(--danger);
    }

    .cf-field__hint {
      font-size: var(--text-xs);
      color: var(--text-muted);
    }
  `,
})
export class CfInputComponent implements ControlValueAccessor {
  private static nextId = 0;
  private readonly uid = `cf-input-${++CfInputComponent.nextId}`;

  readonly label = input<string>('');
  readonly placeholder = input<string>('');
  readonly type = input<'text' | 'email' | 'password' | 'number' | 'tel' | 'url'>('text');
  readonly icon = input<string>('');
  readonly iconRight = input<string>('');
  readonly error = input<string>('');
  readonly helperText = input<string>('');
  readonly required = input(false);
  readonly readonly = input(false);
  readonly mono = input(false);
  readonly autocomplete = input<string>('off');
  readonly id = input<string>('');

  protected readonly value = signal<string>('');
  protected readonly disabled = signal(false);
  protected readonly showPassword = signal(false);

  protected readonly inputId = computed(() => this.id() || this.uid);
  protected readonly resolvedType = computed(() => {
    if (this.type() === 'password' && this.showPassword()) return 'text';
    return this.type();
  });

  private onChange: (val: string) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(val: string | number | null | undefined): void {
    this.value.set(val == null ? '' : String(val));
  }

  registerOnChange(fn: (val: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled.set(isDisabled);
  }

  protected onInput(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.value.set(val);
    this.onChange(val);
  }

  protected handleBlur(): void {
    this.onTouched();
  }
}
