import { DestroyRef, Directive, inject, input, output } from '@angular/core';

@Directive({
  selector: '[cfDebounceInput]',
  host: {
    '(input)': 'onInput($event)',
  },
})
export class DebounceInputDirective {
  private readonly destroyRef = inject(DestroyRef);
  private timer: ReturnType<typeof setTimeout> | null = null;

  readonly debounceMs = input(250);
  readonly cfDebounceInput = output<string>();

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.timer) clearTimeout(this.timer);
    });
  }

  protected onInput(event: Event): void {
    const value = (event.target as HTMLInputElement | null)?.value ?? '';
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.cfDebounceInput.emit(value);
    }, this.debounceMs());
  }
}
