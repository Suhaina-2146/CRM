import { Directive, ElementRef, effect, inject, input } from '@angular/core';

@Directive({
  selector: '[cfCountUp]',
})
export class CountUpDirective {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly target = input.required<number>({ alias: 'cfCountUp' });
  readonly prefix = input('');
  readonly suffix = input('');
  readonly durationMs = input(550);

  constructor() {
    effect(() => {
      const end = this.target();
      const pre = this.prefix();
      const suf = this.suffix();
      const dur = this.durationMs();

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReduced || dur <= 0) {
        this.el.nativeElement.textContent = `${pre}${end.toLocaleString()}${suf}`;
        return;
      }

      const start = performance.now();
      const step = (now: number) => {
        const progress = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(end * eased);
        this.el.nativeElement.textContent = `${pre}${current.toLocaleString()}${suf}`;
        if (progress < 1) {
          requestAnimationFrame(step);
        }
      };
      requestAnimationFrame(step);
    });
  }
}
