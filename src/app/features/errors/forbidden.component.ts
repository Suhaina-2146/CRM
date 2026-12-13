import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CfButtonComponent } from '../../shared';

@Component({
  selector: 'cf-forbidden',
  imports: [RouterLink, CfButtonComponent],
  template: `
    <div class="cf-shell-bg err-page">
      <div class="err-card cf-glass">
        <span class="err-code cf-mono">403</span>
        <h1>Access restricted</h1>
        <p>
          Your current role doesn't have permission to open this module. Return to your workspace
          or switch demo accounts to preview other roles.
        </p>
        <div class="d-flex justify-content-center gap-2 flex-wrap">
          <a [routerLink]="auth.defaultRoute()">
            <cf-button variant="primary" icon="bi-arrow-left">Back to Workspace</cf-button>
          </a>
          <a routerLink="/auth/login">
            <cf-button variant="secondary">Switch Account</cf-button>
          </a>
        </div>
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
export class ForbiddenComponent {
  protected readonly auth = inject(AuthService);
}
