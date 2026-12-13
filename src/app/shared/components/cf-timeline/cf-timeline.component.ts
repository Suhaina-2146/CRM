import { Component, input } from '@angular/core';
import { TimeAgoPipe } from '../../pipes/time-ago.pipe';

export interface CfTimelineEntry {
  id: string;
  title: string;
  description?: string;
  actor?: string;
  icon?: string;
  tone?: 'primary' | 'accent' | 'success' | 'warning' | 'danger' | 'info';
  timestamp: string;
  tag?: string;
}

@Component({
  selector: 'cf-timeline',
  imports: [TimeAgoPipe],
  template: `
    <ol class="cf-timeline">
      @for (entry of items(); track entry.id) {
        <li class="cf-timeline__item">
          <div [class]="'cf-timeline__node cf-timeline__node--' + (entry.tone ?? 'primary')">
            <i [class]="'bi ' + (entry.icon ?? 'bi-dot')" aria-hidden="true"></i>
          </div>
          <div class="cf-timeline__content">
            <div class="cf-timeline__top">
              <strong class="cf-timeline__title">{{ entry.title }}</strong>
              <span class="cf-timeline__time">{{ entry.timestamp | timeAgo }}</span>
            </div>
            @if (entry.description) {
              <p class="cf-timeline__desc">{{ entry.description }}</p>
            }
            @if (entry.actor || entry.tag) {
              <div class="cf-timeline__meta">
                @if (entry.actor) {
                  <span><i class="bi bi-person" aria-hidden="true"></i> {{ entry.actor }}</span>
                }
                @if (entry.tag) {
                  <span class="cf-timeline__tag">{{ entry.tag }}</span>
                }
              </div>
            }
          </div>
        </li>
      }
    </ol>
  `,
  styles: `
    .cf-timeline {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
    }

    .cf-timeline__item {
      position: relative;
      display: flex;
      gap: 14px;
      padding-bottom: 18px;
    }

    .cf-timeline__item:last-child {
      padding-bottom: 0;
    }

    .cf-timeline__item:not(:last-child)::before {
      content: '';
      position: absolute;
      left: 15px;
      top: 32px;
      bottom: 0;
      width: 1px;
      background: var(--border);
    }

    .cf-timeline__node {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      display: grid;
      place-items: center;
      font-size: 13px;
      flex-shrink: 0;
      border: 1px solid var(--border);
    }

    .cf-timeline__node--primary { background: var(--primary-soft); color: var(--primary); }
    .cf-timeline__node--accent { background: var(--accent-soft); color: var(--accent); }
    .cf-timeline__node--success { background: var(--success-soft); color: var(--success); }
    .cf-timeline__node--warning { background: var(--warning-soft); color: var(--warning); }
    .cf-timeline__node--danger { background: var(--danger-soft); color: var(--danger); }
    .cf-timeline__node--info { background: var(--info-soft); color: var(--info); }

    .cf-timeline__content {
      flex: 1;
      min-width: 0;
    }

    .cf-timeline__top {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
    }

    .cf-timeline__title {
      font-size: var(--text-sm);
      font-weight: 500;
      color: var(--text-primary);
    }

    .cf-timeline__time {
      font-size: 11.5px;
      color: var(--text-muted);
      white-space: nowrap;
    }

    .cf-timeline__desc {
      margin-top: 3px;
      font-size: var(--text-xs);
      color: var(--text-secondary);
    }

    .cf-timeline__meta {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-top: 6px;
      font-size: 11.5px;
      color: var(--text-muted);
    }

    .cf-timeline__tag {
      padding: 1px 7px;
      border-radius: var(--radius-pill);
      background: var(--neutral-soft);
      color: var(--text-secondary);
    }
  `,
})
export class CfTimelineComponent {
  readonly items = input.required<CfTimelineEntry[]>();
}
