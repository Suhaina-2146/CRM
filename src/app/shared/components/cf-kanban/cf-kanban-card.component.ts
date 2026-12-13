import { Component, input, output } from '@angular/core';
import { CfAvatarComponent } from '../cf-avatar/cf-avatar.component';

@Component({
  selector: 'cf-kanban-card',
  imports: [CfAvatarComponent],
  template: `
    <article
      class="cf-kcard"
      tabindex="0"
      (click)="clicked.emit()"
      (keydown.enter)="clicked.emit()"
    >
      <div class="cf-kcard__top">
        <span class="cf-kcard__title">{{ title() }}</span>
        @if (priority()) {
          <span
            [class]="'cf-kcard__prio cf-kcard__prio--' + priority()!.toLowerCase()"
            [attr.title]="'Priority: ' + priority()"
          ></span>
        }
      </div>

      @if (subtitle()) {
        <p class="cf-kcard__sub">{{ subtitle() }}</p>
      }

      @if (metaText()) {
        <div class="cf-kcard__value cf-mono">{{ metaText() }}</div>
      }

      <div class="cf-kcard__foot">
        <div class="cf-kcard__chips">
          @if (dueLabel()) {
            <span class="cf-kcard__due" [class.is-overdue]="overdue()">
              <i class="bi bi-clock" aria-hidden="true"></i>
              {{ dueLabel() }}
            </span>
          }
          @if (sourceIcon()) {
            <span class="cf-kcard__source">
              <i [class]="'bi ' + sourceIcon()" aria-hidden="true"></i>
            </span>
          }
        </div>
        @if (assignee()) {
          <cf-avatar [name]="assignee()!" size="xs" />
        }
      </div>
    </article>
  `,
  styles: `
    .cf-kcard {
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      border-radius: var(--radius-card);
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      cursor: grab;
      transition: transform var(--motion-fast), border-color var(--motion-fast),
        box-shadow var(--motion-fast);
    }

    .cf-kcard:hover {
      transform: translateY(-2px);
      border-color: var(--border-strong);
      box-shadow: var(--shadow-card);
    }

    .cf-kcard:active {
      cursor: grabbing;
    }

    .cf-kcard__top {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 8px;
    }

    .cf-kcard__title {
      font-size: var(--text-sm);
      font-weight: 600;
      color: var(--text-primary);
    }

    .cf-kcard__prio {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      margin-top: 5px;
      flex-shrink: 0;
    }

    .cf-kcard__prio--low { background: var(--text-muted); }
    .cf-kcard__prio--medium { background: var(--accent); }
    .cf-kcard__prio--high { background: var(--warning); }
    .cf-kcard__prio--urgent { background: var(--danger); }

    .cf-kcard__sub {
      font-size: var(--text-xs);
      color: var(--text-secondary);
    }

    .cf-kcard__value {
      font-size: var(--text-sm);
      font-weight: 600;
      color: var(--accent);
    }

    .cf-kcard__foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-top: 4px;
    }

    .cf-kcard__chips {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .cf-kcard__due {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 11px;
      padding: 2px 7px;
      border-radius: var(--radius-pill);
      background: var(--neutral-soft);
      color: var(--text-secondary);
    }

    .cf-kcard__due.is-overdue {
      background: var(--danger-soft);
      color: var(--danger);
    }

    .cf-kcard__source {
      font-size: 12px;
      color: var(--text-muted);
    }
  `,
})
export class CfKanbanCardComponent {
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
  readonly metaText = input<string>('');
  readonly dueLabel = input<string>('');
  readonly overdue = input(false);
  readonly assignee = input<string>('');
  readonly priority = input<string>('');
  readonly sourceIcon = input<string>('');
  readonly clicked = output<void>();
}
