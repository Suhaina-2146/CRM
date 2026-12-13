import { Component, input, model } from '@angular/core';

export interface CfTabItem {
  id: string;
  label: string;
  icon?: string;
  badge?: string | number;
}

@Component({
  selector: 'cf-tabs',
  template: `
    <div [class]="'cf-tabs cf-tabs--' + variant()" role="tablist">
      @for (tab of items(); track tab.id) {
        <button
          type="button"
          role="tab"
          class="cf-tab"
          [class.is-active]="activeTab() === tab.id"
          [attr.aria-selected]="activeTab() === tab.id"
          (click)="activeTab.set(tab.id)"
        >
          @if (tab.icon) {
            <i [class]="'bi ' + tab.icon" aria-hidden="true"></i>
          }
          <span>{{ tab.label }}</span>
          @if (tab.badge !== undefined && tab.badge !== null && tab.badge !== '') {
            <span class="cf-tab__badge cf-mono">{{ tab.badge }}</span>
          }
        </button>
      }
    </div>
  `,
  styles: `
    .cf-tabs {
      display: flex;
      align-items: center;
      gap: 4px;
      overflow-x: auto;
    }

    .cf-tabs--underline {
      border-bottom: 1px solid var(--border);
      gap: 8px;
    }

    .cf-tabs--pills {
      display: inline-flex;
      padding: 4px;
      border-radius: var(--radius-card);
      background: var(--bg-surface);
      border: 1px solid var(--border);
    }

    .cf-tab {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 14px;
      border: 0;
      background: transparent;
      color: var(--text-secondary);
      font-size: var(--text-sm);
      font-weight: 500;
      white-space: nowrap;
      border-radius: var(--radius-control);
      transition: color var(--motion-fast), background-color var(--motion-fast);
    }

    .cf-tabs--underline .cf-tab {
      border-radius: 0;
      padding: 10px 4px;
      margin-right: 12px;
      border-bottom: 2px solid transparent;
    }

    .cf-tab:hover {
      color: var(--text-primary);
    }

    .cf-tabs--pills .cf-tab.is-active {
      background: var(--primary-soft);
      color: var(--accent);
    }

    .cf-tabs--underline .cf-tab.is-active {
      color: var(--text-primary);
      border-bottom-color: var(--accent);
    }

    .cf-tab__badge {
      padding: 1px 6px;
      border-radius: var(--radius-pill);
      font-size: 11px;
      background: var(--neutral-soft);
      color: var(--text-secondary);
    }

    .cf-tab.is-active .cf-tab__badge {
      background: var(--accent-soft);
      color: var(--accent);
    }
  `,
})
export class CfTabsComponent {
  readonly items = input.required<CfTabItem[]>();
  readonly activeTab = model<string>('');
  readonly variant = input<'underline' | 'pills'>('underline');
}
