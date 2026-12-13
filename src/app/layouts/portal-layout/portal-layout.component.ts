import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CfCommandPaletteComponent } from '../components/command-palette/cf-command-palette.component';
import { CfSidebarComponent } from '../components/sidebar/cf-sidebar.component';
import { CfTopbarComponent } from '../components/topbar/cf-topbar.component';

@Component({
  selector: 'cf-portal-layout',
  imports: [RouterOutlet, CfSidebarComponent, CfTopbarComponent, CfCommandPaletteComponent],
  template: `
    <div class="cf-shell-bg cf-portal-shell" [class.is-collapsed]="sidebarCollapsed()">
      <cf-sidebar
        [collapsed]="sidebarCollapsed()"
        [portalMode]="true"
        [(mobileOpen)]="mobileMenuOpen"
      />

      <div class="cf-portal-shell__main">
        <cf-topbar
          [sidebarCollapsed]="sidebarCollapsed()"
          [portalMode]="true"
          (toggleSidebar)="sidebarCollapsed.set(!sidebarCollapsed())"
          (toggleMobileMenu)="mobileMenuOpen.set(true)"
          (openSearch)="commandOpen.set(true)"
        />

        <main class="cf-portal-shell__content">
          <div class="container-xl px-3 px-md-4 py-4">
            <router-outlet />
          </div>
        </main>
      </div>

      <cf-command-palette [(open)]="commandOpen" />
    </div>
  `,
  styles: `
    .cf-portal-shell {
      min-height: 100vh;
      display: flex;
    }

    .cf-portal-shell__main {
      flex: 1;
      min-width: 0;
      margin-left: var(--sidebar-width);
      display: flex;
      flex-direction: column;
      transition: margin-left var(--motion-panel);
    }

    .cf-portal-shell.is-collapsed .cf-portal-shell__main {
      margin-left: var(--sidebar-collapsed);
    }

    .cf-portal-shell__content {
      flex: 1;
      animation: cf-fade-in 200ms var(--ease-out);
    }

    @media (max-width: 991px) {
      .cf-portal-shell__main,
      .cf-portal-shell.is-collapsed .cf-portal-shell__main {
        margin-left: 0;
      }
    }
  `,
})
export class PortalLayoutComponent {
  protected readonly sidebarCollapsed = signal(false);
  protected readonly mobileMenuOpen = signal(false);
  protected readonly commandOpen = signal(false);
}
