import { Component, computed, forwardRef, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { ClickOutsideDirective } from '../../directives/click-outside.directive';

interface PickerDay {
  date: Date;
  iso: string;
  label: number;
  inMonth: boolean;
  isToday: boolean;
}

@Component({
  selector: 'cf-datepicker',
  imports: [ClickOutsideDirective],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CfDatepickerComponent),
      multi: true,
    },
  ],
  template: `
    <div class="cf-dp" (cfClickOutside)="open.set(false)">
      @if (label()) {
        <label class="cf-dp__label">{{ label() }}</label>
      }
      <button
        type="button"
        class="cf-dp__trigger"
        [class.is-open]="open()"
        [class.is-error]="!!error()"
        [disabled]="disabled()"
        (click)="open.set(!open())"
      >
        <span class="cf-dp__val" [class.is-placeholder]="!value()">
          <i class="bi bi-calendar3" aria-hidden="true"></i>
          <span>{{ displayValue() }}</span>
        </span>
        @if (value() && clearable()) {
          <span
            role="button"
            tabindex="0"
            class="cf-dp__clear"
            aria-label="Clear date"
            (click)="clearDate($event)"
            (keydown.enter)="clearDate($event)"
          >
            <i class="bi bi-x" aria-hidden="true"></i>
          </span>
        }
      </button>

      @if (open()) {
        <div class="cf-dp__popover cf-glass" role="dialog" aria-label="Choose date">
          <div class="cf-dp__head">
            <button type="button" class="cf-dp__nav" aria-label="Previous month" (click)="shiftMonth(-1)">
              <i class="bi bi-chevron-left"></i>
            </button>
            <strong>{{ monthTitle() }}</strong>
            <button type="button" class="cf-dp__nav" aria-label="Next month" (click)="shiftMonth(1)">
              <i class="bi bi-chevron-right"></i>
            </button>
          </div>

          <div class="cf-dp__weekdays">
            @for (wd of weekdays; track wd) {
              <span>{{ wd }}</span>
            }
          </div>

          <div class="cf-dp__grid">
            @for (day of days(); track day.iso) {
              <button
                type="button"
                class="cf-dp__day"
                [class.is-outside]="!day.inMonth"
                [class.is-today]="day.isToday"
                [class.is-selected]="day.iso === value()"
                (click)="selectDay(day)"
              >
                {{ day.label }}
              </button>
            }
          </div>

          <div class="cf-dp__presets">
            <button type="button" (click)="selectPreset(0)">Today</button>
            <button type="button" (click)="selectPreset(3)">+3 Days</button>
            <button type="button" (click)="selectPreset(7)">+7 Days</button>
          </div>
        </div>
      }

      @if (error()) {
        <p class="cf-dp__error" role="alert">{{ error() }}</p>
      }
    </div>
  `,
  styles: `
    .cf-dp {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 6px;
      width: 100%;
    }

    .cf-dp__label {
      font-size: var(--text-xs);
      font-weight: 500;
      color: var(--text-secondary);
    }

    .cf-dp__trigger {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 40px;
      padding: 0 12px;
      border-radius: var(--radius-control);
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      color: var(--text-primary);
      font-size: var(--text-sm);
      transition: border-color var(--motion-fast), box-shadow var(--motion-fast);
    }

    .cf-dp__trigger:hover:not(:disabled) {
      border-color: var(--border-strong);
    }

    .cf-dp__trigger.is-open {
      border-color: var(--primary);
      box-shadow: var(--focus-ring);
    }

    .cf-dp__trigger.is-error {
      border-color: var(--danger);
    }

    .cf-dp__val {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    .cf-dp__val.is-placeholder {
      color: var(--text-muted);
    }

    .cf-dp__clear {
      display: inline-flex;
      color: var(--text-muted);
      padding: 2px;
    }

    .cf-dp__clear:hover {
      color: var(--text-primary);
    }

    .cf-dp__popover {
      position: absolute;
      top: calc(100% + 6px);
      left: 0;
      width: 284px;
      z-index: var(--z-dropdown);
      border-radius: var(--radius-panel);
      padding: 12px;
      box-shadow: var(--shadow-elevated);
      animation: cf-fade-in 150ms var(--ease-out);
    }

    .cf-dp__head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 10px;
      font-size: var(--text-sm);
    }

    .cf-dp__nav {
      width: 28px;
      height: 28px;
      border-radius: var(--radius-control);
      border: 1px solid var(--border);
      background: transparent;
      color: var(--text-secondary);
      display: grid;
      place-items: center;
    }

    .cf-dp__nav:hover {
      background: var(--bg-hover);
      color: var(--text-primary);
    }

    .cf-dp__weekdays {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      text-align: center;
      font-size: 11px;
      color: var(--text-muted);
      margin-bottom: 6px;
    }

    .cf-dp__grid {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 2px;
    }

    .cf-dp__day {
      height: 32px;
      border: 0;
      border-radius: var(--radius-control);
      background: transparent;
      color: var(--text-primary);
      font-size: var(--text-xs);
      display: grid;
      place-items: center;
    }

    .cf-dp__day:hover {
      background: var(--bg-hover);
    }

    .cf-dp__day.is-outside {
      color: var(--text-muted);
      opacity: 0.55;
    }

    .cf-dp__day.is-today {
      border: 1px solid var(--accent);
    }

    .cf-dp__day.is-selected {
      background: var(--gradient-brand);
      color: #FFFFFF;
      font-weight: 600;
    }

    .cf-dp__presets {
      display: flex;
      gap: 6px;
      margin-top: 10px;
      padding-top: 8px;
      border-top: 1px solid var(--border);
    }

    .cf-dp__presets button {
      flex: 1;
      padding: 5px;
      font-size: 11.5px;
      border-radius: 6px;
      border: 1px solid var(--border);
      background: transparent;
      color: var(--text-secondary);
    }

    .cf-dp__presets button:hover {
      background: var(--bg-hover);
      color: var(--text-primary);
    }

    .cf-dp__error {
      font-size: var(--text-xs);
      color: var(--danger);
    }
  `,
})
export class CfDatepickerComponent implements ControlValueAccessor {
  readonly label = input<string>('');
  readonly placeholder = input<string>('Select date');
  readonly clearable = input(true);
  readonly error = input<string>('');

  protected readonly weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  protected readonly open = signal(false);
  protected readonly disabled = signal(false);
  protected readonly value = signal<string>('');
  protected readonly viewMonth = signal<Date>(new Date());

  protected readonly displayValue = computed(() => {
    const val = this.value();
    if (!val) return this.placeholder();
    const d = new Date(`${val}T00:00:00`);
    if (Number.isNaN(d.getTime())) return val;
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    }).format(d);
  });

  protected readonly monthTitle = computed(() =>
    new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(this.viewMonth()),
  );

  protected readonly days = computed<PickerDay[]>(() => {
    const ref = this.viewMonth();
    const year = ref.getFullYear();
    const month = ref.getMonth();
    const first = new Date(year, month, 1);
    const startOffset = first.getDay();
    const gridStart = new Date(year, month, 1 - startOffset);
    const todayIso = this.toIso(new Date());

    return Array.from({ length: 42 }, (_, idx) => {
      const date = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + idx);
      const iso = this.toIso(date);
      return {
        date,
        iso,
        label: date.getDate(),
        inMonth: date.getMonth() === month,
        isToday: iso === todayIso,
      };
    });
  });

  private onChange: (val: string) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(val: string | null | undefined): void {
    const normalized = val ? String(val).slice(0, 10) : '';
    this.value.set(normalized);
    if (normalized) {
      const parsed = new Date(`${normalized}T00:00:00`);
      if (!Number.isNaN(parsed.getTime())) this.viewMonth.set(parsed);
    }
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

  protected shiftMonth(delta: number): void {
    const cur = this.viewMonth();
    this.viewMonth.set(new Date(cur.getFullYear(), cur.getMonth() + delta, 1));
  }

  protected selectDay(day: PickerDay): void {
    this.value.set(day.iso);
    this.onChange(day.iso);
    this.onTouched();
    this.open.set(false);
  }

  protected selectPreset(daysOffset: number): void {
    const d = new Date();
    d.setDate(d.getDate() + daysOffset);
    const iso = this.toIso(d);
    this.value.set(iso);
    this.viewMonth.set(d);
    this.onChange(iso);
    this.onTouched();
    this.open.set(false);
  }

  protected clearDate(event: Event): void {
    event.stopPropagation();
    this.value.set('');
    this.onChange('');
    this.onTouched();
  }

  private toIso(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}
