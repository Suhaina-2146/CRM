import { Component, computed, input, model, output, signal } from '@angular/core';
import { CfButtonComponent } from '../cf-button/cf-button.component';

export interface CfCalendarItem {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD or ISO
  timeLabel?: string;
  priority?: 'Low' | 'Medium' | 'High' | 'Urgent';
  completed?: boolean;
}

export type CfCalendarView = 'month' | 'week' | 'day';

interface CalendarDayCell {
  iso: string;
  date: Date;
  dayNumber: number;
  inCurrentMonth: boolean;
  isToday: boolean;
  items: CfCalendarItem[];
}

@Component({
  selector: 'cf-calendar',
  imports: [CfButtonComponent],
  template: `
    <div class="cf-cal">
      <div class="cf-cal__toolbar">
        <div class="cf-cal__nav">
          <cf-button variant="icon" size="sm" icon="bi-chevron-left" ariaLabel="Previous period" (clicked)="shift(-1)" />
          <cf-button variant="secondary" size="sm" (clicked)="goToday()">Today</cf-button>
          <cf-button variant="icon" size="sm" icon="bi-chevron-right" ariaLabel="Next period" (clicked)="shift(1)" />
          <h3 class="cf-cal__title">{{ headerTitle() }}</h3>
        </div>

        <div class="cf-cal__views" role="group" aria-label="Calendar view mode">
          @for (mode of viewModes; track mode) {
            <button
              type="button"
              class="cf-cal__view-btn"
              [class.is-active]="view() === mode"
              (click)="view.set(mode)"
            >
              {{ mode }}
            </button>
          }
        </div>
      </div>

      @if (view() === 'month') {
        <div class="cf-cal__weekdays">
          @for (wd of weekdays; track wd) {
            <div>{{ wd }}</div>
          }
        </div>
        <div class="cf-cal__month-grid">
          @for (cell of monthCells(); track cell.iso) {
            <div
              class="cf-cal__cell"
              [class.is-outside]="!cell.inCurrentMonth"
              [class.is-today]="cell.isToday"
              (click)="dayClicked.emit(cell.iso)"
            >
              <div class="cf-cal__cell-head">
                <span class="cf-cal__day-num cf-mono">{{ cell.dayNumber }}</span>
              </div>
              <div class="cf-cal__events">
                @for (item of cell.items.slice(0, 3); track item.id) {
                  <button
                    type="button"
                    [class]="'cf-cal__chip cf-cal__chip--' + (item.priority ?? 'Medium').toLowerCase()"
                    [class.is-done]="!!item.completed"
                    (click)="onItemClick($event, item)"
                  >
                    {{ item.title }}
                  </button>
                }
                @if (cell.items.length > 3) {
                  <span class="cf-cal__more cf-mono">+{{ cell.items.length - 3 }} more</span>
                }
              </div>
            </div>
          }
        </div>
      } @else if (view() === 'week') {
        <div class="cf-cal__week-grid">
          @for (cell of weekCells(); track cell.iso) {
            <div class="cf-cal__week-col" [class.is-today]="cell.isToday" (click)="dayClicked.emit(cell.iso)">
              <header class="cf-cal__week-head">
                <span>{{ weekdayLabel(cell.date) }}</span>
                <strong class="cf-mono">{{ cell.dayNumber }}</strong>
              </header>
              <div class="cf-cal__events">
                @for (item of cell.items; track item.id) {
                  <button
                    type="button"
                    [class]="'cf-cal__chip cf-cal__chip--' + (item.priority ?? 'Medium').toLowerCase()"
                    [class.is-done]="!!item.completed"
                    (click)="onItemClick($event, item)"
                  >
                    @if (item.timeLabel) {
                      <span class="cf-mono">{{ item.timeLabel }}</span>
                    }
                    <span>{{ item.title }}</span>
                  </button>
                } @empty {
                  <span class="cf-cal__empty-day">No tasks</span>
                }
              </div>
            </div>
          }
        </div>
      } @else {
        <div class="cf-cal__day-view" (click)="dayClicked.emit(activeIso())">
          <div class="cf-cal__events">
            @for (item of dayItems(); track item.id) {
              <button
                type="button"
                [class]="'cf-cal__chip cf-cal__chip--lg cf-cal__chip--' + (item.priority ?? 'Medium').toLowerCase()"
                [class.is-done]="!!item.completed"
                (click)="onItemClick($event, item)"
              >
                <span>{{ item.title }}</span>
                @if (item.priority) {
                  <span class="cf-cal__prio-tag">{{ item.priority }}</span>
                }
              </button>
            } @empty {
              <p class="cf-cal__empty-day">No scheduled tasks for this day. Click anywhere to add one.</p>
            }
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    .cf-cal {
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-radius: var(--radius-card);
      overflow: hidden;
    }

    .cf-cal__toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-3);
      padding: var(--space-4);
      border-bottom: 1px solid var(--border);
    }

    .cf-cal__nav {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .cf-cal__title {
      font-size: var(--text-md);
      margin-left: 8px;
    }

    .cf-cal__views {
      display: inline-flex;
      padding: 3px;
      border-radius: var(--radius-control);
      background: var(--bg-base);
      border: 1px solid var(--border);
    }

    .cf-cal__view-btn {
      padding: 5px 12px;
      border: 0;
      border-radius: 6px;
      background: transparent;
      color: var(--text-secondary);
      font-size: var(--text-xs);
      text-transform: capitalize;
    }

    .cf-cal__view-btn.is-active {
      background: var(--primary-soft);
      color: var(--accent);
      font-weight: 600;
    }

    .cf-cal__weekdays {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      border-bottom: 1px solid var(--border);
      background: var(--bg-elevated);
      text-align: center;
      font-size: 11px;
      font-weight: 600;
      color: var(--text-muted);
      padding: 8px 0;
    }

    .cf-cal__month-grid {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
    }

    .cf-cal__cell {
      min-height: 110px;
      padding: 8px;
      border-right: 1px solid var(--border);
      border-bottom: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      gap: 6px;
      cursor: pointer;
      transition: background-color var(--motion-fast);
    }

    .cf-cal__cell:nth-child(7n) {
      border-right: 0;
    }

    .cf-cal__cell:hover {
      background: var(--bg-hover);
    }

    .cf-cal__cell.is-outside {
      opacity: 0.45;
    }

    .cf-cal__cell.is-today .cf-cal__day-num {
      background: var(--gradient-brand);
      color: #FFFFFF;
      border-radius: var(--radius-pill);
      padding: 2px 7px;
    }

    .cf-cal__day-num {
      font-size: var(--text-xs);
      color: var(--text-secondary);
    }

    .cf-cal__events {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .cf-cal__chip {
      width: 100%;
      border: 0;
      border-radius: 6px;
      padding: 4px 7px;
      font-size: 11.5px;
      text-align: left;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      border-left: 3px solid currentColor;
    }

    .cf-cal__chip--lg {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 12px;
      font-size: var(--text-sm);
    }

    .cf-cal__chip.is-done {
      opacity: 0.6;
      text-decoration: line-through;
    }

    .cf-cal__chip--low { background: var(--neutral-soft); color: var(--text-secondary); }
    .cf-cal__chip--medium { background: var(--accent-soft); color: var(--accent); }
    .cf-cal__chip--high { background: var(--warning-soft); color: var(--warning); }
    .cf-cal__chip--urgent { background: var(--danger-soft); color: var(--danger); }

    .cf-cal__more {
      font-size: 11px;
      color: var(--text-muted);
      padding-left: 4px;
    }

    .cf-cal__week-grid {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      min-height: 280px;
    }

    .cf-cal__week-col {
      padding: 10px;
      border-right: 1px solid var(--border);
      cursor: pointer;
    }

    .cf-cal__week-col:last-child {
      border-right: 0;
    }

    .cf-cal__week-col.is-today {
      background: var(--primary-soft);
    }

    .cf-cal__week-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 10px;
      font-size: var(--text-xs);
      color: var(--text-secondary);
    }

    .cf-cal__day-view {
      padding: var(--space-4);
      min-height: 240px;
      cursor: pointer;
    }

    .cf-cal__empty-day {
      font-size: var(--text-xs);
      color: var(--text-muted);
    }

    .cf-cal__prio-tag {
      font-size: 11px;
      font-weight: 600;
    }

    @media (max-width: 767px) {
      .cf-cal__week-grid {
        grid-template-columns: 1fr;
      }
      .cf-cal__cell {
        min-height: 74px;
      }
    }
  `,
})
export class CfCalendarComponent {
  readonly items = input<CfCalendarItem[]>([]);
  readonly view = model<CfCalendarView>('month');
  readonly itemClicked = output<CfCalendarItem>();
  readonly dayClicked = output<string>();

  protected readonly viewModes: CfCalendarView[] = ['month', 'week', 'day'];
  protected readonly weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  protected readonly anchorDate = signal(new Date());

  protected readonly activeIso = computed(() => this.toIso(this.anchorDate()));

  protected readonly headerTitle = computed(() => {
    const d = this.anchorDate();
    if (this.view() === 'day') {
      return new Intl.DateTimeFormat('en-US', {
        weekday: 'short',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }).format(d);
    }
    return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(d);
  });

  protected readonly monthCells = computed<CalendarDayCell[]>(() => {
    const ref = this.anchorDate();
    const year = ref.getFullYear();
    const month = ref.getMonth();
    const first = new Date(year, month, 1);
    const start = new Date(year, month, 1 - first.getDay());
    return this.buildCells(start, 42, month);
  });

  protected readonly weekCells = computed<CalendarDayCell[]>(() => {
    const ref = this.anchorDate();
    const start = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate() - ref.getDay());
    return this.buildCells(start, 7, ref.getMonth());
  });

  protected readonly dayItems = computed(() => {
    const iso = this.activeIso();
    return this.items().filter((i) => i.date.slice(0, 10) === iso);
  });

  protected shift(dir: number): void {
    const d = new Date(this.anchorDate());
    if (this.view() === 'month') d.setMonth(d.getMonth() + dir);
    else if (this.view() === 'week') d.setDate(d.getDate() + dir * 7);
    else d.setDate(d.getDate() + dir);
    this.anchorDate.set(d);
  }

  protected goToday(): void {
    this.anchorDate.set(new Date());
  }

  protected weekdayLabel(date: Date): string {
    return new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(date);
  }

  protected onItemClick(event: Event, item: CfCalendarItem): void {
    event.stopPropagation();
    this.itemClicked.emit(item);
  }

  private buildCells(start: Date, count: number, currentMonth: number): CalendarDayCell[] {
    const todayIso = this.toIso(new Date());
    const allItems = this.items();

    return Array.from({ length: count }, (_, idx) => {
      const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + idx);
      const iso = this.toIso(date);
      return {
        iso,
        date,
        dayNumber: date.getDate(),
        inCurrentMonth: date.getMonth() === currentMonth,
        isToday: iso === todayIso,
        items: allItems.filter((item) => item.date.slice(0, 10) === iso),
      };
    });
  }

  private toIso(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}
