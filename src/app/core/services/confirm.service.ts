import { Service, signal } from '@angular/core';

export type ConfirmTone = 'primary' | 'warning' | 'danger';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: ConfirmTone;
}

export interface ConfirmState extends Required<ConfirmOptions> {
  isOpen: boolean;
}

@Service()
export class ConfirmService {
  private resolver: ((result: boolean) => void) | null = null;

  private readonly _state = signal<ConfirmState>({
    isOpen: false,
    title: '',
    message: '',
    confirmLabel: 'Confirm',
    cancelLabel: 'Cancel',
    tone: 'primary',
  });

  readonly state = this._state.asReadonly();

  open(options: ConfirmOptions): Promise<boolean> {
    if (this.resolver) {
      this.resolver(false);
      this.resolver = null;
    }

    this._state.set({
      isOpen: true,
      title: options.title,
      message: options.message,
      confirmLabel: options.confirmLabel ?? 'Confirm',
      cancelLabel: options.cancelLabel ?? 'Cancel',
      tone: options.tone ?? 'primary',
    });

    return new Promise<boolean>((resolve) => {
      this.resolver = resolve;
    });
  }

  confirmDelete(label: string): Promise<boolean> {
    return this.open({
      title: `Delete ${label}?`,
      message: `Are you sure you want to permanently remove "${label}"? This action cannot be undone.`,
      confirmLabel: 'Delete',
      cancelLabel: 'Cancel',
      tone: 'danger',
    });
  }

  resolve(accepted: boolean): void {
    this._state.update((prev) => ({ ...prev, isOpen: false }));
    if (this.resolver) {
      const done = this.resolver;
      this.resolver = null;
      done(accepted);
    }
  }
}
