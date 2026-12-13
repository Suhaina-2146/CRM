import { Service, signal } from '@angular/core';
import { generateShortId } from '../utils/id';

export type ToastType = 'success' | 'warning' | 'danger' | 'info';

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  durationMs: number;
}

export interface ToastOptions {
  type?: ToastType;
  title: string;
  message?: string;
  durationMs?: number;
}

@Service()
export class ToastService {
  private readonly _toasts = signal<ToastItem[]>([]);
  private readonly timers = new Map<string, ReturnType<typeof setTimeout>>();

  readonly toasts = this._toasts.asReadonly();

  show(options: ToastOptions): string {
    const id = generateShortId('TST');
    const durationMs = options.durationMs ?? 4000;
    const item: ToastItem = {
      id,
      type: options.type ?? 'info',
      title: options.title,
      message: options.message,
      durationMs,
    };

    this._toasts.update((prev) => [...prev.slice(-4), item]);

    if (durationMs > 0) {
      const timer = setTimeout(() => this.dismiss(id), durationMs);
      this.timers.set(id, timer);
    }

    return id;
  }

  success(title: string, message?: string): string {
    return this.show({ type: 'success', title, message });
  }

  warning(title: string, message?: string): string {
    return this.show({ type: 'warning', title, message });
  }

  danger(title: string, message?: string): string {
    return this.show({ type: 'danger', title, message });
  }

  info(title: string, message?: string): string {
    return this.show({ type: 'info', title, message });
  }

  dismiss(id: string): void {
    const t = this.timers.get(id);
    if (t) {
      clearTimeout(t);
      this.timers.delete(id);
    }
    this._toasts.update((prev) => prev.filter((item) => item.id !== id));
  }
}
