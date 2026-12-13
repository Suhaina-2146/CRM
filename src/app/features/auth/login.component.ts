import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ROLES, UserRole } from '../../core/constants/roles';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { CfButtonComponent, CfInputComponent } from '../../shared';

interface DemoQuickAccount {
  role: UserRole;
  label: string;
  email: string;
  icon: string;
}

@Component({
  selector: 'cf-login',
  imports: [ReactiveFormsModule, RouterLink, CfButtonComponent, CfInputComponent],
  template: `
    <div class="auth-card cf-glass" [class.is-shaking]="shaking()">
      <header class="auth-card__head">
        <div class="auth-card__logo">
          <i class="bi bi-diagram-3-fill" aria-hidden="true"></i>
        </div>
        <h2>Welcome back</h2>
        <p>Sign in to your ConnectFlow CRM workspace</p>
      </header>

      @if (errorMsg()) {
        <div class="auth-alert" role="alert">
          <i class="bi bi-exclamation-circle-fill" aria-hidden="true"></i>
          <span>{{ errorMsg() }}</span>
        </div>
      }

      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="auth-form" novalidate>
        <cf-input
          label="Work Email"
          type="email"
          placeholder="admin@connectflow.demo"
          icon="bi-envelope"
          autocomplete="email"
          [required]="true"
          formControlName="email"
          [error]="fieldError('email')"
        />

        <cf-input
          label="Password"
          type="password"
          placeholder="Enter your password"
          icon="bi-lock"
          autocomplete="current-password"
          [required]="true"
          formControlName="password"
          [error]="fieldError('password')"
        />

        <div class="auth-row">
          <label class="auth-check">
            <input type="checkbox" formControlName="rememberMe" />
            <span>Remember me</span>
          </label>
          <a routerLink="/auth/forgot-password" class="auth-link">Forgot password?</a>
        </div>

        <cf-button
          type="submit"
          variant="primary"
          size="lg"
          [fullWidth]="true"
          [loading]="submitting()"
        >
          Sign in
        </cf-button>
      </form>

      <div class="auth-divider"><span>or</span></div>

      <p class="auth-switch">
        New to ConnectFlow?
        <a routerLink="/auth/register" class="auth-link">Create an account</a>
      </p>
    </div>

    <!-- Demo Access Panel -->
    <section class="demo-panel cf-glass" aria-label="Demo access accounts">
      <div class="demo-panel__head">
        <span><i class="bi bi-stars" aria-hidden="true"></i> Demo mode: no real authentication</span>
        <span class="cf-mono">Demo@1234</span>
      </div>
      <div class="demo-chips">
        @for (acc of demoAccounts; track acc.role) {
          <button
            type="button"
            class="demo-chip"
            (click)="fillDemo(acc)"
          >
            <i [class]="'bi ' + acc.icon" aria-hidden="true"></i>
            <span>{{ acc.label }}</span>
          </button>
        }
      </div>
    </section>
  `,
  styleUrl: './auth-pages.scss',
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly submitting = signal(false);
  protected readonly errorMsg = signal<string | null>(null);
  protected readonly shaking = signal(false);

  protected readonly demoAccounts: DemoQuickAccount[] = [
    { role: 'admin', label: 'Admin', email: 'admin@connectflow.demo', icon: 'bi-shield-check' },
    { role: 'employee', label: 'Employee', email: 'employee@connectflow.demo', icon: 'bi-briefcase' },
    { role: 'customer', label: 'Customer', email: 'customer@connectflow.demo', icon: 'bi-person-badge' },
  ];

  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    rememberMe: [true],
  });

  protected fillDemo(acc: DemoQuickAccount): void {
    this.form.patchValue({
      email: acc.email,
      password: 'Demo@1234',
    });
    this.errorMsg.set(null);
  }

  protected fieldError(name: 'email' | 'password'): string {
    const ctrl = this.form.controls[name];
    if (!ctrl.touched && !ctrl.dirty) return '';
    if (ctrl.hasError('required')) return `${name === 'email' ? 'Email' : 'Password'} is required`;
    if (ctrl.hasError('email')) return 'Enter a valid email address';
    if (ctrl.hasError('minlength')) return 'Password must be at least 6 characters';
    return '';
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.triggerShake();
      return;
    }

    this.submitting.set(true);
    this.errorMsg.set(null);

    const { email, password, rememberMe } = this.form.getRawValue();
    this.auth
      .login({ email, password, rememberMe })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.submitting.set(false);
          this.toast.success(`Welcome back, ${res.user.name.split(' ')[0]}`, 'Signed in to ConnectFlow.');
          const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
          const target = returnUrl || ROLES[res.user.role].defaultRoute;
          void this.router.navigateByUrl(target);
        },
        error: (err: Error) => {
          this.submitting.set(false);
          this.errorMsg.set(err.message || 'Sign in failed.');
          this.triggerShake();
        },
      });
  }

  private triggerShake(): void {
    this.shaking.set(false);
    queueMicrotask(() => {
      this.shaking.set(true);
      setTimeout(() => this.shaking.set(false), 400);
    });
  }
}
