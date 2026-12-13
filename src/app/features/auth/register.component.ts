import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { CfButtonComponent, CfInputComponent, CfSelectComponent, CfSelectOption } from '../../shared';
import { PasswordStrengthComponent } from './password-strength.component';

function passwordsMatchValidator(group: AbstractControl): ValidationErrors | null {
  const pw = group.get('password')?.value as string | undefined;
  const confirm = group.get('confirmPassword')?.value as string | undefined;
  if (!pw || !confirm) return null;
  return pw === confirm ? null : { mismatch: true };
}

@Component({
  selector: 'cf-register',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    CfButtonComponent,
    CfInputComponent,
    CfSelectComponent,
    PasswordStrengthComponent,
  ],
  template: `
    <div class="auth-card cf-glass" [class.is-shaking]="shaking()">
      @if (created()) {
        <div class="auth-success">
          <div class="auth-success__icon" aria-hidden="true">
            <i class="bi bi-check-lg"></i>
          </div>
          <h2>Account created</h2>
          <p>
            Your customer portal account is ready. Sign in using your registered email to track
            inquiries and support tickets.
          </p>
          <a routerLink="/auth/login" class="w-100">
            <cf-button variant="primary" size="lg" [fullWidth]="true" icon="bi-box-arrow-in-right">
              Continue to Sign in
            </cf-button>
          </a>
        </div>
      } @else {
        <header class="auth-card__head">
          <div class="auth-card__logo">
            <i class="bi bi-diagram-3-fill" aria-hidden="true"></i>
          </div>
          <h2>Create your account</h2>
          <p>Sign up for the ConnectFlow Customer Portal</p>
        </header>

        @if (errorMsg()) {
          <div class="auth-alert" role="alert">
            <i class="bi bi-exclamation-circle-fill" aria-hidden="true"></i>
            <span>{{ errorMsg() }}</span>
          </div>
        }

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="auth-form" novalidate>
          <cf-input
            label="Full Name"
            placeholder="Maya Lin"
            icon="bi-person"
            [required]="true"
            formControlName="name"
            [error]="fieldError('name')"
          />

          <cf-input
            label="Work Email"
            type="email"
            placeholder="maya@company.com"
            icon="bi-envelope"
            [required]="true"
            formControlName="email"
            [error]="fieldError('email')"
          />

          <div class="phone-row">
            <cf-select
              label="Code"
              [options]="countryCodes"
              formControlName="countryCode"
            />
            <cf-input
              label="Phone Number"
              type="tel"
              placeholder="555 240 8890"
              icon="bi-telephone"
              [required]="true"
              formControlName="phone"
              [error]="fieldError('phone')"
            />
          </div>

          <cf-input
            label="Password"
            type="password"
            placeholder="Create a strong password"
            icon="bi-lock"
            [required]="true"
            formControlName="password"
            [error]="fieldError('password')"
          />

          <cf-password-strength [password]="passwordText()" />

          <cf-input
            label="Confirm Password"
            type="password"
            placeholder="Re-enter password"
            icon="bi-shield-lock"
            [required]="true"
            formControlName="confirmPassword"
            [error]="confirmError()"
          />

          <label class="auth-check">
            <input type="checkbox" formControlName="acceptTerms" />
            <span>I agree to the Terms of Service and Privacy Policy</span>
          </label>
          @if (form.controls.acceptTerms.touched && form.controls.acceptTerms.invalid) {
            <p class="auth-inline-err">Please accept the terms to continue.</p>
          }

          <cf-button
            type="submit"
            variant="primary"
            size="lg"
            [fullWidth]="true"
            [loading]="submitting()"
          >
            Create account
          </cf-button>
        </form>

        <div class="auth-divider"><span>or</span></div>

        <p class="auth-switch">
          Already have an account?
          <a routerLink="/auth/login" class="auth-link">Sign in</a>
        </p>
      }
    </div>
  `,
  styleUrl: './auth-pages.scss',
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly submitting = signal(false);
  protected readonly created = signal(false);
  protected readonly errorMsg = signal<string | null>(null);
  protected readonly shaking = signal(false);

  protected readonly countryCodes: CfSelectOption[] = [
    { label: '+1 (US)', value: '+1' },
    { label: '+91 (IN)', value: '+91' },
    { label: '+44 (UK)', value: '+44' },
    { label: '+65 (SG)', value: '+65' },
    { label: '+971 (AE)', value: '+971' },
  ];

  protected readonly form = this.fb.nonNullable.group(
    {
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      countryCode: ['+1', Validators.required],
      phone: ['', [Validators.required, Validators.minLength(7)]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
      acceptTerms: [false, Validators.requiredTrue],
    },
    { validators: passwordsMatchValidator },
  );

  private readonly pwChanges = toSignal(this.form.controls.password.valueChanges, { initialValue: '' });
  protected readonly passwordText = computed(() => this.pwChanges());

  protected fieldError(name: 'name' | 'email' | 'phone' | 'password'): string {
    const ctrl = this.form.controls[name];
    if (!ctrl.touched && !ctrl.dirty) return '';
    if (ctrl.hasError('required')) return 'This field is required';
    if (ctrl.hasError('email')) return 'Enter a valid email address';
    if (ctrl.hasError('minlength')) {
      return name === 'password' ? 'Minimum 8 characters required' : 'Value is too short';
    }
    return '';
  }

  protected confirmError(): string {
    const ctrl = this.form.controls.confirmPassword;
    if (!ctrl.touched && !ctrl.dirty) return '';
    if (ctrl.hasError('required')) return 'Please confirm your password';
    if (this.form.hasError('mismatch')) return 'Passwords do not match';
    return '';
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.shaking.set(false);
      queueMicrotask(() => {
        this.shaking.set(true);
        setTimeout(() => this.shaking.set(false), 400);
      });
      return;
    }

    this.submitting.set(true);
    this.errorMsg.set(null);

    const v = this.form.getRawValue();
    this.auth
      .register({
        name: v.name,
        email: v.email,
        phone: `${v.countryCode} ${v.phone}`,
        password: v.password,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.submitting.set(false);
          this.created.set(true);
          this.toast.success('Registration complete', 'You can now sign in with your new account.');
        },
        error: (err: Error) => {
          this.submitting.set(false);
          this.errorMsg.set(err.message || 'Unable to register.');
        },
      });
  }
}
