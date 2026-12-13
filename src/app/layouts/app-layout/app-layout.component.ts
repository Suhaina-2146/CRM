import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CF_CONSTANTS } from '../../core/constants/app.constants';
import { StorageService } from '../../core/services/storage.service';
import { CfCommandPaletteComponent } from '../components/command-palette/cf-command-palette.component';
import { CfSidebarComponent } from '../components/sidebar/cf-sidebar.component';
import { CfTopbarComponent } from '../components/topbar/cf-topbar.component';

@Component({
  selector: 'cf-app-layout',
  imports: [RouterOutlet, CfSidebarComponent, CfTopbarComponent, CfCommandPaletteComponent],
  template: `
    <div class="cf-shell-bg cf-app-shell" [class.is-collapsed]="sidebarCollapsed()">
      <cf-sidebar
        [collapsed]="sidebarCollapsed()"
        [(mobileOpen)]="mobileMenuOpen"
      />

      <div class="cf-app-shell__main">
        <cf-topbar
          [sidebarCollapsed]="sidebarCollapsed()"
          (toggleSidebar)="toggleSidebar()"
          (toggleMobileMenu)="mobileMenuOpen.set(true)"
          (openSearch)="commandOpen.set(true)"
        />

        <main class="cf-app-shell__content">
          <div class="container-fluid px-3 px-md-4 py-4">
            <router-outlet />
          </div>
        </main>
      </div>

      <cf-command-palette [(open)]="commandOpen" />
    </div>
  `,
  styles: `
    .cf-app-shell {
      min-height: 100vh;
      display: flex;
    }

    .cf-app-shell__main {
      flex: 1;
      min-width: 0;
      margin-left: var(--sidebar-width);
      display: flex;
      flex-direction: column;
      transition: margin-left var(--motion-panel);
    }

    .cf-app-shell.is-collapsed .cf-app-shell__main {
      margin-left: var(--sidebar-collapsed);
    }

    .cf-app-shell__content {
      flex: 1;
      animation: cf-fade-in 200ms var(--ease-out);
    }

    @media (max-width: 991px) {
      .cf-app-shell__main,
      .cf-app-shell.is-collapsed .cf-app-shell__main {
        margin-left: 0;
      }
    }
  `,
})
export class AppLayoutComponent {
  private readonly storage = inject(StorageService);

  protected readonly sidebarCollapsed = signal<boolean>(
    this.storage.get<boolean>(CF_CONSTANTS.SIDEBAR_KEY) ?? false,
  );
  protected readonly mobileMenuOpen = signal(false);
  protected readonly commandOpen = signal(false);

  protected toggleSidebar(): void {
    this.sidebarCollapsed.update((v) => {
      const next = !v;
      this.storage.set(CF_CONSTANTS.SIDEBAR_KEY, next);
      return next;
    });
  }
}
