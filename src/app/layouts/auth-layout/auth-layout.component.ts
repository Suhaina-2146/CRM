import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'cf-auth-layout',
  imports: [RouterOutlet],
  template: `
    <div class="auth-shell" [class.auth-shell--centered]="isCentered()">
      <!-- Top-right utility -->
      <button
        type="button"
        class="auth-theme-btn cf-glass"
        [attr.aria-label]="theme.isDark() ? 'Switch to light mode' : 'Switch to dark mode'"
        (click)="theme.toggleTheme()"
      >
        <i [class]="theme.isDark() ? 'bi bi-sun' : 'bi bi-moon-stars'" aria-hidden="true"></i>
      </button>

      @if (!isCentered()) {
        <!-- Left 55% Constellation Visual -->
        <aside class="auth-visual" aria-hidden="true">
          <div class="auth-orb auth-orb--blue"></div>
          <div class="auth-orb auth-orb--cyan"></div>

          <!-- Animated SVG Customer Constellation -->
          <svg class="auth-constellation" viewBox="0 0 640 520" fill="none" preserveAspectRatio="xMidYMid slice">
            <g class="constellation-lines" stroke="url(#cfLineGrad)" stroke-opacity="0.32" stroke-width="1.2">
              <line x1="90" y1="120" x2="220" y2="85" />
              <line x1="220" y1="85" x2="360" y2="165" />
              <line x1="360" y1="165" x2="520" y2="110" />
              <line x1="220" y1="85" x2="180" y2="255" />
              <line x1="180" y1="255" x2="360" y2="165" />
              <line x1="180" y1="255" x2="310" y2="355" />
              <line x1="360" y1="165" x2="470" y2="305" />
              <line x1="310" y1="355" x2="470" y2="305" />
              <line x1="90" y1="120" x2="115" y2="335" />
              <line x1="115" y1="335" x2="310" y2="355" />
              <line x1="470" y1="305" x2="560" y2="420" />
              <line x1="310" y1="355" x2="230" y2="455" />
            </g>

            <g class="constellation-nodes">
              <circle cx="90" cy="120" r="4" fill="#3B6FFF" />
              <circle cx="220" cy="85" r="5.5" fill="#22D3EE" />
              <circle cx="360" cy="165" r="6" fill="#3B6FFF" />
              <circle cx="520" cy="110" r="4" fill="#22D3EE" />
              <circle cx="180" cy="255" r="5" fill="#22D3EE" />
              <circle cx="310" cy="355" r="5.5" fill="#3B6FFF" />
              <circle cx="470" cy="305" r="4.5" fill="#22D3EE" />
              <circle cx="115" cy="335" r="4" fill="#3B6FFF" />
              <circle cx="560" cy="420" r="4" fill="#3B6FFF" />
              <circle cx="230" cy="455" r="4.5" fill="#22D3EE" />
            </g>

            <defs>
              <linearGradient id="cfLineGrad" x1="0" y1="0" x2="640" y2="520" gradientUnits="userSpaceOnUse">
                <stop stop-color="#3B6FFF" />
                <stop offset="1" stop-color="#22D3EE" />
              </linearGradient>
            </defs>
          </svg>

          <div class="auth-visual__content">
            <div class="auth-brand">
              <span class="auth-brand__mark">
                <i class="bi bi-diagram-3-fill"></i>
              </span>
              <span class="auth-brand__name">ConnectFlow</span>
            </div>

            <div class="auth-hero">
              <h1>Every customer.<br />One flow.</h1>
              <p>
                Unified pipeline velocity, customer intelligence, and SLA-backed support in a
                single command workspace.
              </p>
            </div>

            <div class="auth-floats">
              <div class="float-chip float-chip--1 cf-glass">
                <span class="float-chip__icon is-success"><i class="bi bi-graph-up-arrow"></i></span>
                <div>
                  <strong class="cf-mono">+24% conversion</strong>
                  <span>Last 30 days</span>
                </div>
              </div>

              <div class="float-chip float-chip--2 cf-glass">
                <span class="float-chip__icon is-primary"><i class="bi bi-lightning-charge-fill"></i></span>
                <div>
                  <strong class="cf-mono">128 active leads</strong>
                  <span>$1.42M pipeline</span>
                </div>
              </div>

              <div class="float-chip float-chip--3 cf-glass">
                <span class="float-chip__icon is-accent"><i class="bi bi-check2-circle"></i></span>
                <div>
                  <strong class="cf-mono">Ticket resolved</strong>
                  <span>14m avg response</span>
                </div>
              </div>
            </div>
          </div>
        </aside>
      } @else {
        <div class="auth-centered-bg" aria-hidden="true">
          <div class="auth-orb auth-orb--blue"></div>
          <div class="auth-orb auth-orb--cyan"></div>
        </div>
      }

      <!-- Right 45% (or Centered) Form Panel -->
      <main class="auth-stage">
        <div class="auth-stage__inner">
          <router-outlet />
        </div>
      </main>
    </div>
  `,
  styleUrl: './auth-layout.component.scss',
})
export class AuthLayoutComponent {
  protected readonly theme = inject(ThemeService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  private readonly authMode = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      startWith(null),
      map(() => {
        let cur: ActivatedRoute | null = this.route;
        while (cur?.firstChild) cur = cur.firstChild;
        const fromData = cur?.snapshot?.data?.['authMode'] as string | undefined;
        if (fromData) return fromData;
        const url = this.router.url;
        return url.includes('forgot-password') || url.includes('reset-password')
          ? 'centered'
          : 'split';
      }),
    ),
    { initialValue: 'split' },
  );

  protected readonly isCentered = computed(() => this.authMode() === 'centered');
}
