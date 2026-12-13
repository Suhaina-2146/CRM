import { Component, computed, inject, input } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ChartConfiguration } from 'chart.js';
import { CrmDataStore } from '../../core/services/crm-data.store';
import {
  CfAvatarComponent,
  CfBadgeComponent,
  CfButtonComponent,
  CfCardComponent,
  CfChartWrapperComponent,
  CfEmptyStateComponent,
} from '../../shared';

@Component({
  selector: 'cf-employee-detail',
  imports: [
    RouterLink,
    CfAvatarComponent,
    CfBadgeComponent,
    CfButtonComponent,
    CfCardComponent,
    CfChartWrapperComponent,
    CfEmptyStateComponent,
  ],
  template: `
    @if (employee(); as emp) {
      <section class="cf-glass emp-hero mb-4">
        <div class="d-flex align-items-center gap-3 flex-wrap">
          <cf-avatar [name]="emp.name" [color]="emp.avatarColor" size="xl" status="online" />
          <div>
            <div class="d-flex align-items-center gap-2 flex-wrap">
              <h1>{{ emp.name }}</h1>
              <cf-badge [label]="emp.status" />
              <span class="cf-mono emp-id">{{ emp.id }}</span>
            </div>
            <p style="color: var(--text-secondary); font-size: var(--text-sm); margin-top: 4px;">
              {{ emp.designation }} · {{ emp.department }} · {{ emp.email }}
            </p>
          </div>
        </div>
        <a routerLink="/employees">
          <cf-button variant="secondary" size="sm" icon="bi-arrow-left">Back to Directory</cf-button>
        </a>
      </section>

      <!-- Performance Summary Row -->
      <div class="row g-4 mb-4">
        <div class="col-12 col-lg-4">
          <cf-card title="Performance Score" subtitle="Target attainment & conversion health">
            <div class="radial-wrap">
              <div class="radial-svg">
                <svg width="116" height="116" viewBox="0 0 116 116">
                  <circle cx="58" cy="58" r="48" fill="none" stroke="var(--border-strong)" stroke-width="8" />
                  <circle
                    cx="58"
                    cy="58"
                    r="48"
                    fill="none"
                    stroke="url(#empGrad)"
                    stroke-width="8"
                    stroke-linecap="round"
                    [attr.stroke-dasharray]="circ"
                    [attr.stroke-dashoffset]="dashOffset()"
                    transform="rotate(-90 58 58)"
                  />
                  <defs>
                    <linearGradient id="empGrad" x1="0" y1="0" x2="116" y2="116" gradientUnits="userSpaceOnUse">
                      <stop stop-color="#3B6FFF" />
                      <stop offset="1" stop-color="#22D3EE" />
                    </linearGradient>
                  </defs>
                </svg>
                <strong class="radial-val cf-mono">{{ attainment() }}%</strong>
              </div>
              <div class="radial-meta">
                <div><span>Conversion Rate</span><strong class="cf-mono">{{ emp.conversionRate }}%</strong></div>
                <div><span>Tickets Resolved</span><strong class="cf-mono">{{ emp.ticketsResolved }}</strong></div>
                <div><span>Completed Tasks</span><strong class="cf-mono">{{ completedTasks() }} / {{ assignedTasks().length }}</strong></div>
              </div>
            </div>
          </cf-card>
        </div>

        <div class="col-12 col-lg-8">
          <cf-card title="Monthly Revenue Attainment ($K)" subtitle="Actual achieved vs quota">
            <cf-chart-wrapper type="bar" [data]="monthlyChart()" height="210px" />
          </cf-card>
        </div>
      </div>

      <div class="row g-4">
        <div class="col-12 col-lg-4">
          <cf-card title="Assigned Customers" [subtitle]="assignedCustomers().length + ' accounts'">
            <div class="sub-list">
              @for (c of assignedCustomers().slice(0, 6); track c.id) {
                <a [routerLink]="['/customers', c.id]" class="sub-row">
                  <div><strong>{{ c.name }}</strong><span>{{ c.company }}</span></div>
                  <cf-badge [label]="c.status" size="sm" />
                </a>
              } @empty {
                <p class="empty-msg">No customers assigned.</p>
              }
            </div>
          </cf-card>
        </div>

        <div class="col-12 col-lg-4">
          <cf-card title="Assigned Leads" [subtitle]="assignedLeads().length + ' prospects'">
            <div class="sub-list">
              @for (l of assignedLeads().slice(0, 6); track l.id) {
                <div class="sub-row">
                  <div><strong>{{ l.name }}</strong><span>{{ l.company }}</span></div>
                  <cf-badge [label]="l.stage" size="sm" />
                </div>
              } @empty {
                <p class="empty-msg">No leads assigned.</p>
              }
            </div>
          </cf-card>
        </div>

        <div class="col-12 col-lg-4">
          <cf-card title="Assigned Tasks" [subtitle]="completedTasks() + ' completed · ' + pendingTasks() + ' open'">
            <div class="sub-list">
              @for (t of assignedTasks().slice(0, 6); track t.id) {
                <div class="sub-row">
                  <div><strong>{{ t.title }}</strong><span>{{ t.priority }}</span></div>
                  <cf-badge [label]="t.status" size="sm" />
                </div>
              } @empty {
                <p class="empty-msg">No tasks assigned.</p>
              }
            </div>
          </cf-card>
        </div>
      </div>
    } @else {
      <cf-empty-state title="Employee not found" actionLabel="Back to Directory" (action)="goBack()" />
    }
  `,
  styles: `
    .emp-hero {
      padding: 22px 24px;
      border-radius: var(--radius-panel);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }

    .emp-id {
      font-size: var(--text-xs);
      color: var(--text-muted);
      padding: 2px 8px;
      border-radius: var(--radius-pill);
      border: 1px solid var(--border);
    }

    .radial-wrap {
      display: flex;
      align-items: center;
      gap: 20px;
    }

    .radial-svg {
      position: relative;
      width: 116px;
      height: 116px;
      flex-shrink: 0;
    }

    .radial-val {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      font-size: 20px;
    }

    .radial-meta {
      display: flex;
      flex-direction: column;
      gap: 8px;
      font-size: var(--text-xs);
    }

    .radial-meta span {
      display: block;
      color: var(--text-muted);
    }

    .sub-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .sub-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 9px 11px;
      border-radius: var(--radius-control);
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      text-decoration: none;
    }

    .sub-row strong {
      display: block;
      font-size: var(--text-xs);
      color: var(--text-primary);
    }

    .sub-row span {
      font-size: 11px;
      color: var(--text-secondary);
    }

    .empty-msg {
      padding: 16px;
      text-align: center;
      font-size: var(--text-xs);
      color: var(--text-muted);
    }
  `,
})
export class EmployeeDetailComponent {
  private readonly store = inject(CrmDataStore);
  private readonly router = inject(Router);

  readonly id = input<string>('');
  protected readonly circ = 2 * Math.PI * 48;

  protected readonly employee = computed(() =>
    this.store.employees().find((e) => e.id === this.id()),
  );

  protected readonly assignedCustomers = computed(() =>
    this.store.customers().filter((c) => c.assignedToId === this.id()),
  );
  protected readonly assignedLeads = computed(() =>
    this.store.leads().filter((l) => l.assignedToId === this.id()),
  );
  protected readonly assignedTasks = computed(() =>
    this.store.tasks().filter((t) => t.assignedToId === this.id()),
  );
  protected readonly completedTasks = computed(
    () => this.assignedTasks().filter((t) => t.status === 'Completed').length,
  );
  protected readonly pendingTasks = computed(
    () => this.assignedTasks().filter((t) => t.status !== 'Completed').length,
  );

  protected readonly attainment = computed(() => {
    const e = this.employee();
    if (!e || !e.monthlyTarget) return 85;
    return Math.min(100, Math.round((e.monthlyAchieved / e.monthlyTarget) * 100));
  });

  protected readonly dashOffset = computed(() => this.circ * (1 - this.attainment() / 100));

  protected readonly monthlyChart = computed<ChartConfiguration['data']>(() => {
    const e = this.employee();
    const base = Math.round((e?.monthlyAchieved ?? 60000) / 1000);
    return {
      labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      datasets: [
        {
          label: 'Revenue ($K)',
          data: [Math.round(base * 0.72), Math.round(base * 0.8), Math.round(base * 0.88), Math.round(base * 0.92), Math.round(base * 0.95), base],
          backgroundColor: '#3B6FFF',
          borderRadius: 6,
        },
      ],
    };
  });

  protected goBack(): void {
    void this.router.navigateByUrl('/employees');
  }
}
