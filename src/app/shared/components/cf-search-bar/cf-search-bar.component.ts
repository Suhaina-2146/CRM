import { Component, input, model, output } from '@angular/core';
import { DebounceInputDirective } from '../../directives/debounce-input.directive';

@Component({
  selector: 'cf-search-bar',
  imports: [DebounceInputDirective],
  template: `
    <div class="cf-search" [class.cf-search--compact]="compact()">
      <i class="bi bi-search cf-search__icon" aria-hidden="true"></i>
      <input
        type="search"
        class="cf-search__input"
        [value]="query()"
        [placeholder]="placeholder()"
        [attr.aria-label]="placeholder()"
        cfDebounceInput
        [debounceMs]="debounceMs()"
        (cfDebounceInput)="onSearch($event)"
      />
      @if (query()) {
        <button
          type="button"
          class="cf-search__clear"
          aria-label="Clear search"
          (click)="clear()"
        >
          <i class="bi bi-x-lg" aria-hidden="true"></i>
        </button>
      } @else if (shortcutHint()) {
        <kbd class="cf-search__kbd">{{ shortcutHint() }}</kbd>
      }
    </div>
  `,
  styles: `
    .cf-search {
      display: flex;
      align-items: center;
      gap: 8px;
      height: 38px;
      padding: 0 12px;
      border-radius: var(--radius-control);
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      transition: border-color var(--motion-fast), box-shadow var(--motion-fast);
      width: 100%;
    }

    .cf-search--compact {
      height: 34px;
    }

    .cf-search:focus-within {
      border-color: var(--primary);
      box-shadow: var(--focus-ring);
    }

    .cf-search__icon {
      color: var(--text-muted);
      font-size: 14px;
    }

    .cf-search__input {
      flex: 1;
      min-width: 0;
      border: 0;
      outline: none;
      background: transparent;
      color: var(--text-primary);
      font-size: var(--text-sm);
    }

    .cf-search__input::placeholder {
      color: var(--text-muted);
    }

    .cf-search__clear {
      border: 0;
      background: transparent;
      color: var(--text-muted);
      display: inline-flex;
      padding: 2px;
    }

    .cf-search__clear:hover {
      color: var(--text-primary);
    }

    .cf-search__kbd {
      font-family: var(--font-mono);
      font-size: 11px;
      padding: 2px 6px;
      border-radius: 5px;
      border: 1px solid var(--border-strong);
      color: var(--text-muted);
      background: var(--bg-surface);
    }
  `,
})
export class CfSearchBarComponent {
  readonly query = model<string>('');
  readonly placeholder = input<string>('Search...');
  readonly debounceMs = input(250);
  readonly shortcutHint = input<string>('');
  readonly compact = input(false);
  readonly searchChange = output<string>();

  protected onSearch(value: string): void {
    this.query.set(value);
    this.searchChange.emit(value);
  }

  protected clear(): void {
    this.query.set('');
    this.searchChange.emit('');
  }
}
