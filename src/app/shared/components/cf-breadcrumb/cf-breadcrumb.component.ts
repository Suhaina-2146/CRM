import { Component, computed, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map, startWith } from 'rxjs';

export interface CfBreadcrumbItem {
  label: string;
  route?: string;
}

@Component({
  selector: 'cf-breadcrumb',
  imports: [RouterLink],
  template: `
    <nav class="cf-breadcrumb" aria-label="Breadcrumb">
      <ol class="cf-breadcrumb__list">
        <li>
          <a routerLink="/dashboard" class="cf-breadcrumb__home" aria-label="Home">
            <i class="bi bi-house-door" aria-hidden="true"></i>
          </a>
        </li>
        @for (item of resolvedItems(); track item.label; let last = $last) {
          <li class="cf-breadcrumb__sep" aria-hidden="true">
            <i class="bi bi-chevron-right"></i>
          </li>
          <li>
            @if (!last && item.route) {
              <a [routerLink]="item.route" class="cf-breadcrumb__link">{{ item.label }}</a>
            } @else {
              <span class="cf-breadcrumb__current" aria-current="page">{{ item.label }}</span>
            }
          </li>
        }
      </ol>
    </nav>
  `,
  styles: `
    .cf-breadcrumb__list {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
      list-style: none;
      margin: 0;
      padding: 0;
      font-size: var(--text-xs);
    }

    .cf-breadcrumb__home,
    .cf-breadcrumb__link {
      color: var(--text-secondary);
      text-decoration: none;
    }

    .cf-breadcrumb__home:hover,
    .cf-breadcrumb__link:hover {
      color: var(--text-primary);
    }

    .cf-breadcrumb__sep {
      font-size: 10px;
      color: var(--text-muted);
    }

    .cf-breadcrumb__current {
      color: var(--text-primary);
      font-weight: 500;
    }
  `,
})
export class CfBreadcrumbComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly items = input<CfBreadcrumbItem[] | null>(null);

  private readonly routeItems = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      startWith(null),
      map(() => this.extractFromRoute(this.route.root)),
    ),
    { initialValue: [] as CfBreadcrumbItem[] },
  );

  protected readonly resolvedItems = computed(() => {
    const manual = this.items();
    return manual && manual.length > 0 ? manual : this.routeItems();
  });

  private extractFromRoute(route: ActivatedRoute | null | undefined, url = '', acc: CfBreadcrumbItem[] = []): CfBreadcrumbItem[] {
    if (!route?.children) return acc;
    for (const child of route.children) {
      const snap = child?.snapshot;
      const seg = snap?.url?.map((s) => s.path).join('/') ?? '';
      const nextUrl = seg ? `${url}/${seg}` : url;
      const title = snap?.data?.['title'] as string | undefined;
      if (title && !acc.some((b) => b.label === title)) {
        acc.push({ label: title, route: nextUrl || '/' });
      }
      this.extractFromRoute(child, nextUrl, acc);
    }
    return acc;
  }
}
