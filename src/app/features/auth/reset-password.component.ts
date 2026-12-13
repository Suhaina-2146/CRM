import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { CfButtonComponent, CfInputComponent } from '../../shared';
import { PasswordStrengthComponent } from './password-strength.component';

function matchPasswords(group: AbstractControl): ValidationErrors | null {
  const pw = group.get('password')?.value as string | undefined;
  const cf = group.get('confirmPassword')?.value as string | undefined;
  if (!pw || !cf) return null;
  return pw === cf ? null : { mismatch: true };
}

@Component({
  selector: 'cf-reset-password',
  imports: [ReactiveFormsModule, RouterLink, CfButtonComponent, CfInputComponent, PasswordStrengthComponent],
  template: `
    <div class="auth-card cf-glass">
      @if (updated()) {
        <div class="auth-success">
          <div class="auth-success__icon" aria-hidden="true">
            <i class="bi bi-check-lg"></i>
          </div>
          <h2>Password updated</h2>
          <p>Your password has been reset cleanly. Redirecting to sign in…</p>
          <a routerLink="/auth/login" class="w-100">
            <cf-button variant="primary" [fullWidth]="true">Go to Sign in</cf-button>
          </a>
        </div>
      } @else {
        <header class="auth-card__head">
          <div class="auth-card__logo">
            <i class="bi bi-shield-lock-fill" aria-hidden="true"></i>
          </div>
          <h2>Reset password</h2>
          <p>Choose a strong new password for your ConnectFlow account</p>
        </header>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="auth-form" novalidate>
          <cf-input
            label="New Password"
            type="password"
            placeholder="Enter new password"
            icon="bi-lock"
            [required]="true"
            formControlName="password"
            [error]="pwError()"
          />

          <cf-password-strength [password]="passwordText()" />

          <cf-input
            label="Confirm New Password"
            type="password"
            placeholder="Re-enter new password"
            icon="bi-shield-check"
            [required]="true"
            formControlName="confirmPassword"
            [error]="confirmError()"
          />

          <cf-button
            type="submit"
            variant="primary"
            size="lg"
            [fullWidth]="true"
            [loading]="submitting()"
          >
            Update password
          </cf-button>
        </form>

        <p class="auth-switch mt-4">
          <a routerLink="/auth/login" class="auth-link">Back to Sign in</a>
        </p>
      }
    </div>
  `,
  styleUrl: './auth-pages.scss',
})
export class ResetPasswordComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly submitting = signal(false);
  protected readonly updated = signal(false);

  protected readonly form = this.fb.nonNullable.group(
    {
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
    },
    { validators: matchPasswords },
  );

  private readonly pwChanges = toSignal(this.form.controls.password.valueChanges, { initialValue: '' });
  protected readonly passwordText = computed(() => this.pwChanges());

  protected pwError(): string {
    const ctrl = this.form.controls.password;
    if (!ctrl.touched && !ctrl.dirty) return '';
    if (ctrl.hasError('required')) return 'Password is required';
    if (ctrl.hasError('minlength')) return 'Minimum 8 characters required';
    return '';
  }

  protected confirmError(): string {
    const ctrl = this.form.controls.confirmPassword;
    if (!ctrl.touched && !ctrl.dirty) return '';
    if (ctrl.hasError('required')) return 'Confirm your password';
    if (this.form.hasError('mismatch')) return 'Passwords do not match';
    return '';
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.auth
      .resetPassword(this.form.getRawValue().password)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.submitting.set(false);
          this.updated.set(true);
          this.toast.success('Password updated', 'You may now sign in.');
          setTimeout(() => void this.router.navigateByUrl('/auth/login'), 1800);
        },
      });
  }
}
