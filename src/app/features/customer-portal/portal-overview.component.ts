import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CrmDataStore } from '../../core/services/crm-data.store';
import {
  CfBadgeComponent,
  CfButtonComponent,
  CfCardComponent,
  CfTimelineComponent,
  CfTimelineEntry,
} from '../../shared';

@Component({
  selector: 'cf-portal-overview',
  imports: [RouterLink, CfBadgeComponent, CfButtonComponent, CfCardComponent, CfTimelineComponent],
  template: `
    <!-- Welcome Banner -->
    <section class="portal-banner mb-4">
      <div>
        <span class="portal-banner__eyebrow">Customer Workspace</span>
        <h1>Welcome back, {{ firstName() }}</h1>
        <p>
          Track your active inquiries, manage support conversations, and keep your account profile
          up to date.
        </p>
      </div>
      <div class="d-flex flex-wrap gap-2">
        <a [routerLink]="['/portal/inquiries']" [queryParams]="{ action: 'new' }">
          <cf-button variant="secondary" icon="bi-chat-square-text">Submit Inquiry</cf-button>
        </a>
        <a [routerLink]="['/portal/tickets']" [queryParams]="{ action: 'new' }">
          <cf-button variant="primary" icon="bi-plus-lg">Create Ticket</cf-button>
        </a>
      </div>
    </section>

    <div class="row g-4 mb-4">
      <!-- Profile Completeness Ring -->
      <div class="col-12 col-lg-4">
        <cf-card title="Profile Completeness" subtitle="Keep contact details current for faster SLA routing">
          <div class="ring-card">
            <div class="ring-svg-wrap">
              <svg width="112" height="112" viewBox="0 0 112 112">
                <circle
                  cx="56"
                  cy="56"
                  r="46"
                  fill="none"
                  stroke="var(--border-strong)"
                  stroke-width="8"
                />
                <circle
                  cx="56"
                  cy="56"
                  r="46"
                  fill="none"
                  stroke="url(#portalRingGrad)"
                  stroke-width="8"
                  stroke-linecap="round"
                  [attr.stroke-dasharray]="circumference"
                  [attr.stroke-dashoffset]="dashOffset()"
                  transform="rotate(-90 56 56)"
                />
                <defs>
                  <linearGradient id="portalRingGrad" x1="0" y1="0" x2="112" y2="112" gradientUnits="userSpaceOnUse">
                    <stop stop-color="#3B6FFF" />
                    <stop offset="1" stop-color="#22D3EE" />
                  </linearGradient>
                </defs>
              </svg>
              <strong class="ring-pct cf-mono">{{ completeness() }}%</strong>
            </div>

            <div class="ring-meta">
              <p>{{ auth.currentUser()?.name }}</p>
              <span>{{ auth.currentUser()?.email }}</span>
              <a routerLink="/portal/settings" class="mt-2 d-inline-block">
                <cf-button variant="secondary" size="sm" icon="bi-pencil">Update Profile</cf-button>
              </a>
            </div>
          </div>
        </cf-card>
      </div>

      <!-- Inquiry Status Stepper -->
      <div class="col-12 col-lg-8">
        <cf-card title="Inquiry Status Tracker" subtitle="Current onboarding & commercial request milestone">
          <a card-actions routerLink="/portal/inquiries" class="portal-link">All inquiries</a>
          <div class="stepper">
            @for (step of inquirySteps; track step.label; let idx = $index) {
              <div
                class="step"
                [class.is-done]="idx < currentInquiryIndex()"
                [class.is-active]="idx === currentInquiryIndex()"
              >
                <div class="step__dot cf-mono">
                  @if (idx < currentInquiryIndex()) {
                    <i class="bi bi-check-lg" aria-hidden="true"></i>
                  } @else {
                    {{ idx + 1 }}
                  }
                </div>
                <div class="step__text">
                  <strong>{{ step.label }}</strong>
                  <span>{{ step.hint }}</span>
                </div>
              </div>
            }
          </div>
        </cf-card>
      </div>
    </div>

    <div class="row g-4">
      <!-- Active Tickets -->
      <div class="col-12 col-lg-6">
        <cf-card title="My Active Support Tickets" subtitle="Live status from ConnectFlow support desk">
          <a card-actions routerLink="/portal/tickets" class="portal-link">Open tickets</a>
          <div class="ticket-list">
            @for (t of activeTickets(); track t.id) {
              <a [routerLink]="['/portal/tickets']" [queryParams]="{ ticketId: t.id }" class="ticket-row">
                <div>
                  <strong>{{ t.subject }}</strong>
                  <span><span class="cf-mono">{{ t.id }}</span> · {{ t.category }}</span>
                </div>
                <div class="d-flex align-items-center gap-2">
                  <cf-badge [label]="t.priority" size="sm" [dot]="false" />
                  <cf-badge [label]="t.status" size="sm" />
                </div>
              </a>
            } @empty {
              <p class="portal-empty">You have no open support tickets right now.</p>
            }
          </div>
        </cf-card>
      </div>

      <!-- Recent Activity -->
      <div class="col-12 col-lg-6">
        <cf-card title="Recent Account Activity" subtitle="Updates across your tickets and inquiries">
          <cf-timeline [items]="recentActivity()" />
        </cf-card>
      </div>
    </div>
  `,
  styles: `
    .portal-banner {
      padding: 26px 28px;
      border-radius: var(--radius-panel);
      background: linear-gradient(135deg, rgba(59, 111, 255, 0.16), rgba(34, 211, 238, 0.08));
      border: 1px solid var(--border-strong);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 18px;
    }

    .portal-banner__eyebrow {
      display: inline-block;
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--accent);
      margin-bottom: 4px;
    }

    .portal-banner h1 {
      font-size: var(--text-xl);
      font-weight: 700;
    }

    .portal-banner p {
      margin-top: 4px;
      font-size: var(--text-sm);
      color: var(--text-secondary);
      max-width: 540px;
    }

    .ring-card {
      display: flex;
      align-items: center;
      gap: 20px;
    }

    .ring-svg-wrap {
      position: relative;
      width: 112px;
      height: 112px;
      flex-shrink: 0;
    }

    .ring-pct {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      font-size: 20px;
      color: var(--text-primary);
    }

    .ring-meta p {
      font-weight: 600;
      color: var(--text-primary);
    }

    .ring-meta span {
      display: block;
      font-size: var(--text-xs);
      color: var(--text-secondary);
    }

    .stepper {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
      padding-top: 8px;
    }

    .step {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 12px;
      border-radius: var(--radius-card);
      border: 1px solid var(--border);
      background: var(--bg-elevated);
    }

    .step.is-done {
      border-color: rgba(16, 185, 129, 0.35);
    }

    .step.is-active {
      border-color: var(--accent);
      background: var(--primary-soft);
    }

    .step__dot {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      background: var(--neutral-soft);
      color: var(--text-secondary);
      display: grid;
      place-items: center;
      font-size: 12px;
      font-weight: 600;
    }

    .step.is-done .step__dot {
      background: var(--success-soft);
      color: var(--success);
    }

    .step.is-active .step__dot {
      background: var(--gradient-brand);
      color: #FFFFFF;
    }

    .step__text strong {
      display: block;
      font-size: var(--text-xs);
      color: var(--text-primary);
    }

    .step__text span {
      font-size: 11px;
      color: var(--text-secondary);
    }

    .portal-link {
      font-size: var(--text-xs);
      color: var(--accent);
      font-weight: 500;
    }

    .ticket-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .ticket-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      padding: 10px 12px;
      border-radius: var(--radius-control);
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      text-decoration: none;
    }

    .ticket-row strong {
      display: block;
      font-size: var(--text-xs);
      color: var(--text-primary);
    }

    .ticket-row span {
      font-size: 11.5px;
      color: var(--text-secondary);
    }

    .portal-empty {
      padding: 20px;
      text-align: center;
      font-size: var(--text-xs);
      color: var(--text-muted);
    }

    @media (max-width: 767px) {
      .stepper {
        grid-template-columns: repeat(2, 1fr);
      }
    }
  `,
})
export class PortalOverviewComponent {
  protected readonly auth = inject(AuthService);
  private readonly store = inject(CrmDataStore);

  protected readonly circumference = 2 * Math.PI * 46;

  protected readonly inquirySteps = [
    { label: 'Submitted', hint: 'Inquiry logged' },
    { label: 'Reviewing', hint: 'Account manager assigned' },
    { label: 'Proposal', hint: 'Pricing & SLA shared' },
    { label: 'Active', hint: 'Workspace provisioned' },
  ];

  protected readonly currentInquiryIndex = computed(() => {
    const latest = this.store.scopedInquiries()[0];
    if (!latest) return 0;
    const idx = this.inquirySteps.findIndex((s) => s.label === latest.status);
    return idx === -1 ? 0 : idx;
  });

  protected readonly firstName = computed(
    () => (this.auth.currentUser()?.name ?? 'Customer').split(' ')[0],
  );

  protected readonly completeness = computed(() => {
    const u = this.auth.currentUser();
    if (!u) return 0;
    const checks = [u.name, u.email, u.phone, u.designation, u.department];
    const filled = checks.filter((v) => !!v && v.trim().length > 0).length;
    return Math.round((filled / checks.length) * 100);
  });

  protected readonly dashOffset = computed(
    () => this.circumference * (1 - this.completeness() / 100),
  );

  protected readonly activeTickets = computed(() =>
    this.store
      .scopedTickets()
      .filter((t) => t.status !== 'Resolved')
      .slice(0, 5),
  );

  protected readonly recentActivity = computed<CfTimelineEntry[]>(() => {
    const tickets = this.store.scopedTickets().slice(0, 4);
    return tickets.map((t) => ({
      id: t.id,
      title: t.subject,
      description: `Status: ${t.status} · Assigned to ${t.assignedToName ?? 'Support Team'}`,
      icon: 'bi-life-preserver',
      tone: t.status === 'Resolved' ? 'success' : 'accent',
      timestamp: t.updatedAt,
      tag: t.id,
    }));
  });
}
