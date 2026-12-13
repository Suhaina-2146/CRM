import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CfButtonComponent } from '../../shared';

@Component({
  selector: 'cf-not-found',
  imports: [RouterLink, CfButtonComponent],
  template: `
    <div class="cf-shell-bg err-page">
      <div class="err-card cf-glass">
        <span class="err-code cf-mono">404</span>
        <h1>Page not found</h1>
        <p>The page you requested doesn't exist or has been moved inside ConnectFlow CRM.</p>
        <a [routerLink]="auth.isAuthenticated() ? auth.defaultRoute() : '/auth/login'">
          <cf-button variant="primary" icon="bi-house-door">
            {{ auth.isAuthenticated() ? 'Go to Dashboard' : 'Go to Sign in' }}
          </cf-button>
        </a>
      </div>
    </div>
  `,
  styles: `
    .err-page {
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 24px;
    }

    .err-card {
      max-width: 460px;
      width: 100%;
      padding: 40px 32px;
      border-radius: var(--radius-panel);
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 14px;
      box-shadow: var(--shadow-elevated);
    }

    .err-code {
      font-size: 52px;
      font-weight: 700;
      background: var(--gradient-brand);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      line-height: 1;
    }

    p {
      color: var(--text-secondary);
      font-size: var(--text-sm);
    }
  `,
})
export class NotFoundComponent {
  protected readonly auth = inject(AuthService);
}
