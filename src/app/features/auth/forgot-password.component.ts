import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CfButtonComponent, CfInputComponent } from '../../shared';

@Component({
  selector: 'cf-forgot-password',
  imports: [ReactiveFormsModule, RouterLink, CfButtonComponent, CfInputComponent],
  template: `
    <div class="auth-card cf-glass">
      @if (sent()) {
        <div class="auth-success">
          <div class="auth-mail-art" aria-hidden="true">
            <i class="bi bi-envelope-check-fill"></i>
          </div>
          <h2>Check your inbox</h2>
          <p>
            We sent a password reset link to <strong class="cf-mono">{{ sentEmail() }}</strong>.
            You can also jump directly to reset password in demo mode.
          </p>

          <div class="d-flex flex-column gap-2 w-100">
            <cf-button
              variant="secondary"
              [fullWidth]="true"
              [disabled]="cooldown() > 0"
              (clicked)="resend()"
            >
              @if (cooldown() > 0) {
                Resend in {{ cooldown() }}s
              } @else {
                Resend reset link
              }
            </cf-button>

            <a routerLink="/auth/reset-password" class="w-100">
              <cf-button variant="primary" [fullWidth]="true" icon="bi-key">
                Open Reset Password (Demo)
              </cf-button>
            </a>
          </div>
        </div>
      } @else {
        <header class="auth-card__head">
          <div class="auth-card__logo">
            <i class="bi bi-key-fill" aria-hidden="true"></i>
          </div>
          <h2>Forgot password?</h2>
          <p>Enter your work email and we'll send reset instructions</p>
        </header>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="auth-form" novalidate>
          <cf-input
            label="Work Email"
            type="email"
            placeholder="you@company.com"
            icon="bi-envelope"
            [required]="true"
            formControlName="email"
            [error]="emailError()"
          />

          <cf-button
            type="submit"
            variant="primary"
            size="lg"
            [fullWidth]="true"
            [loading]="submitting()"
          >
            Send reset link
          </cf-button>
        </form>
      }

      <p class="auth-switch mt-4">
        <a routerLink="/auth/login" class="auth-link">
          <i class="bi bi-arrow-left" aria-hidden="true"></i> Back to Sign in
        </a>
      </p>
    </div>
  `,
  styleUrl: './auth-pages.scss',
})
export class ForgotPasswordComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);

  private timer: ReturnType<typeof setInterval> | null = null;

  protected readonly submitting = signal(false);
  protected readonly sent = signal(false);
  protected readonly sentEmail = signal('');
  protected readonly cooldown = signal(0);

  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.timer) clearInterval(this.timer);
    });
  }

  protected emailError(): string {
    const ctrl = this.form.controls.email;
    if (!ctrl.touched && !ctrl.dirty) return '';
    if (ctrl.hasError('required')) return 'Email is required';
    if (ctrl.hasError('email')) return 'Enter a valid email address';
    return '';
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.sendReset(this.form.getRawValue().email);
  }

  protected resend(): void {
    if (this.cooldown() > 0) return;
    this.sendReset(this.sentEmail());
  }

  private sendReset(email: string): void {
    this.submitting.set(true);
    this.auth
      .forgotPassword(email)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.submitting.set(false);
          this.sent.set(true);
          this.sentEmail.set(email);
          this.startCountdown();
        },
      });
  }

  private startCountdown(): void {
    if (this.timer) clearInterval(this.timer);
    this.cooldown.set(30);
    this.timer = setInterval(() => {
      this.cooldown.update((c) => {
        if (c <= 1) {
          if (this.timer) clearInterval(this.timer);
          return 0;
        }
        return c - 1;
      });
    }, 1000);
  }
}
