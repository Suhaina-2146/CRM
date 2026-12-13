import { Component, computed, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ConfirmService } from '../../core/services/confirm.service';
import { CrmDataStore } from '../../core/services/crm-data.store';
import { ToastService } from '../../core/services/toast.service';
import { formatDisplayDate } from '../../core/utils/date';
import {
  CfAvatarComponent,
  CfBadgeComponent,
  CfButtonComponent,
  CfCardComponent,
  CfEmptyStateComponent,
  CfTabItem,
  CfTabsComponent,
  CfTimelineComponent,
  CfTimelineEntry,
} from '../../shared';

@Component({
  selector: 'cf-customer-detail',
  imports: [
    RouterLink,
    CfAvatarComponent,
    CfBadgeComponent,
    CfButtonComponent,
    CfCardComponent,
    CfEmptyStateComponent,
    CfTabsComponent,
    CfTimelineComponent,
  ],
  template: `
    @if (customer(); as cust) {
      <!-- Hero Header -->
      <section class="cf-glass cust-hero mb-4">
        <div class="d-flex align-items-center gap-3 flex-wrap">
          <cf-avatar [name]="cust.name" size="xl" status="online" />
          <div>
            <div class="d-flex align-items-center gap-2 flex-wrap">
              <h1>{{ cust.name }}</h1>
              <cf-badge [label]="cust.status" />
              <span class="cf-mono cust-id">{{ cust.id }}</span>
            </div>
            <p class="cust-hero__sub">{{ cust.company }} · {{ cust.industry }} · {{ cust.region }}</p>
          </div>
        </div>

        <div class="d-flex align-items-center gap-2 flex-wrap">
          <cf-button variant="secondary" size="sm" icon="bi-telephone" (clicked)="logCall(cust.name, cust.id, cust.company)">
            Call
          </cf-button>
          <cf-button variant="secondary" size="sm" icon="bi-envelope" (clicked)="logEmail(cust.name, cust.id, cust.company)">
            Email
          </cf-button>
          <a routerLink="/customers">
            <cf-button variant="secondary" size="sm" icon="bi-arrow-left">Back</cf-button>
          </a>
          <cf-button variant="danger" size="sm" icon="bi-trash3" (clicked)="removeCustomer(cust.id, cust.name)">
            Delete
          </cf-button>
        </div>
      </section>

      <div class="mb-4">
        <cf-tabs [items]="tabs()" [(activeTab)]="activeTab" variant="underline" />
      </div>

      @switch (activeTab()) {
        @case ('overview') {
          <div class="row g-4">
            <div class="col-12 col-lg-7">
              <cf-card title="Account Summary" subtitle="Commercial profile and notes">
                <div class="info-grid">
                  <div><span>Customer ID</span><strong class="cf-mono">{{ cust.id }}</strong></div>
                  <div><span>Annual Revenue</span><strong class="cf-mono">\${{ cust.annualRevenue.toLocaleString() }}</strong></div>
                  <div><span>Account Owner</span><strong>{{ cust.assignedToName }}</strong></div>
                  <div><span>Created Date</span><strong>{{ fmtDate(cust.createdAt) }}</strong></div>
                </div>
                <div class="mt-4">
                  <span class="info-label">Notes</span>
                  <p class="mt-1" style="color: var(--text-secondary);">{{ cust.notes || 'No notes recorded yet.' }}</p>
                </div>
              </cf-card>
            </div>
            <div class="col-12 col-lg-5">
              <cf-card title="Recent Activity" subtitle="Latest touchpoints">
                <cf-timeline [items]="timeline()" />
              </cf-card>
            </div>
          </div>
        }
        @case ('contact') {
          <cf-card title="Contact Information" subtitle="Direct communication endpoints">
            <div class="info-grid">
              <div><span>Full Name</span><strong>{{ cust.name }}</strong></div>
              <div><span>Email</span><strong class="cf-mono">{{ cust.email }}</strong></div>
              <div><span>Phone</span><strong class="cf-mono">{{ cust.phone }}</strong></div>
              <div><span>Last Contacted</span><strong>{{ fmtDate(cust.lastContactedAt) }}</strong></div>
            </div>
          </cf-card>
        }
        @case ('company') {
          <cf-card title="Company Details" subtitle="Organization metadata">
            <div class="info-grid">
              <div><span>Company Name</span><strong>{{ cust.company }}</strong></div>
              <div><span>Industry</span><strong>{{ cust.industry }}</strong></div>
              <div><span>Region</span><strong>{{ cust.region }}</strong></div>
              <div><span>Website</span><strong>{{ cust.website || '—' }}</strong></div>
            </div>
          </cf-card>
        }
        @case ('leads') {
          <cf-card title="Related Leads" subtitle="Leads linked to this company or converted to this customer">
            <div class="rel-list">
              @for (l of relatedLeads(); track l.id) {
                <div class="rel-row">
                  <div>
                    <strong>{{ l.name }} — {{ l.company }}</strong>
                    <span>{{ l.source }} · <span class="cf-mono">\${{ l.expectedRevenue.toLocaleString() }}</span></span>
                  </div>
                  <cf-badge [label]="l.stage" size="sm" />
                </div>
              } @empty {
                <cf-empty-state title="No related leads" description="No pipeline leads linked to this account yet." />
              }
            </div>
          </cf-card>
        }
        @case ('tasks') {
          <cf-card title="Tasks & Follow-ups" subtitle="Action items tied to this customer">
            <div class="rel-list">
              @for (t of relatedTasks(); track t.id) {
                <div class="rel-row">
                  <div>
                    <strong>{{ t.title }}</strong>
                    <span>Due {{ fmtDate(t.dueDate) }} · {{ t.assignedToName }}</span>
                  </div>
                  <div class="d-flex gap-2">
                    <cf-badge [label]="t.priority" size="sm" [dot]="false" />
                    <cf-badge [label]="t.status" size="sm" />
                  </div>
                </div>
              } @empty {
                <cf-empty-state title="No tasks yet" description="No tasks are currently attached to this customer." />
              }
            </div>
          </cf-card>
        }
        @case ('tickets') {
          <cf-card title="Support Tickets" subtitle="Customer support history">
            <div class="rel-list">
              @for (tk of relatedTickets(); track tk.id) {
                <a [routerLink]="['/tickets', tk.id]" class="rel-row">
                  <div>
                    <strong>{{ tk.subject }}</strong>
                    <span><span class="cf-mono">{{ tk.id }}</span> · {{ tk.category }}</span>
                  </div>
                  <div class="d-flex gap-2">
                    <cf-badge [label]="tk.priority" size="sm" [dot]="false" />
                    <cf-badge [label]="tk.status" size="sm" />
                  </div>
                </a>
              } @empty {
                <cf-empty-state title="No support tickets" description="This customer has zero support tickets logged." />
              }
            </div>
          </cf-card>
        }
        @case ('activity') {
          <cf-card title="Full Activity Timeline" subtitle="Audit trail for this account">
            <cf-timeline [items]="timeline()" />
          </cf-card>
        }
      }
    } @else {
      <cf-empty-state
        title="Customer not found"
        description="The requested customer record does not exist."
        actionLabel="Back to Customers"
        (action)="goBack()"
      />
    }
  `,
  styles: `
    .cust-hero {
      padding: 22px 24px;
      border-radius: var(--radius-panel);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }

    .cust-hero h1 {
      font-size: var(--text-xl);
    }

    .cust-id {
      font-size: var(--text-xs);
      color: var(--text-muted);
      padding: 2px 8px;
      border-radius: var(--radius-pill);
      border: 1px solid var(--border);
    }

    .cust-hero__sub {
      margin-top: 4px;
      color: var(--text-secondary);
      font-size: var(--text-sm);
    }

    .info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 16px;
    }

    .info-grid span,
    .info-label {
      display: block;
      font-size: var(--text-xs);
      color: var(--text-muted);
      margin-bottom: 3px;
    }

    .info-grid strong {
      color: var(--text-primary);
      font-size: var(--text-sm);
    }

    .rel-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .rel-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 12px 14px;
      border-radius: var(--radius-control);
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      text-decoration: none;
    }

    .rel-row strong {
      display: block;
      font-size: var(--text-sm);
      color: var(--text-primary);
    }

    .rel-row span {
      font-size: var(--text-xs);
      color: var(--text-secondary);
    }
  `,
})
export class CustomerDetailComponent {
  private readonly store = inject(CrmDataStore);
  private readonly router = inject(Router);
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);

  readonly id = input<string>('');
  protected readonly activeTab = signal('overview');

  protected readonly customer = computed(() =>
    this.store.customers().find((c) => c.id === this.id()),
  );

  protected readonly relatedLeads = computed(() => {
    const c = this.customer();
    if (!c) return [];
    return this.store.leads().filter(
      (l) => l.convertedCustomerId === c.id || l.company.toLowerCase().includes(c.company.toLowerCase()),
    );
  });

  protected readonly relatedTasks = computed(() =>
    this.store.tasks().filter((t) => t.relatedId === this.id()),
  );

  protected readonly relatedTickets = computed(() =>
    this.store.tickets().filter((t) => t.customerId === this.id()),
  );

  protected readonly timeline = computed<CfTimelineEntry[]>(() => {
    const c = this.customer();
    if (!c) return [];
    return this.store
      .activities()
      .filter((a) => a.targetId === c.id || a.targetLabel === c.company)
      .slice(0, 10)
      .map((a) => ({
        id: a.id,
        title: a.targetLabel,
        description: a.description,
        actor: a.actorName,
        icon: 'bi-activity',
        tone: 'accent',
        timestamp: a.createdAt,
        tag: a.module,
      }));
  });

  protected readonly tabs = computed<CfTabItem[]>(() => [
    { id: 'overview', label: 'Overview', icon: 'bi-grid' },
    { id: 'contact', label: 'Contact Info', icon: 'bi-person-lines-fill' },
    { id: 'company', label: 'Company Info', icon: 'bi-building' },
    { id: 'leads', label: 'Related Leads', icon: 'bi-funnel', badge: this.relatedLeads().length },
    { id: 'tasks', label: 'Tasks', icon: 'bi-check2-square', badge: this.relatedTasks().length },
    { id: 'tickets', label: 'Support Tickets', icon: 'bi-life-preserver', badge: this.relatedTickets().length },
    { id: 'activity', label: 'Activity Timeline', icon: 'bi-clock-history' },
  ]);

  protected fmtDate(iso?: string): string {
    return formatDisplayDate(iso, 'DD MMM YYYY');
  }

  protected logCall(name: string, id: string, company: string): void {
    this.store.updateCustomer(id, { lastContactedAt: new Date().toISOString() });
    this.store.logActivity('customer_updated', 'Customers', id, company, `Logged phone call with ${name}`);
    this.toast.success('Call logged', `Recorded call with ${name}.`);
  }

  protected logEmail(name: string, id: string, company: string): void {
    this.store.updateCustomer(id, { lastContactedAt: new Date().toISOString() });
    this.store.logActivity('customer_updated', 'Customers', id, company, `Sent follow-up email to ${name}`);
    this.toast.success('Email logged', `Recorded email touchpoint with ${name}.`);
  }

  protected async removeCustomer(id: string, name: string): Promise<void> {
    if (await this.confirm.confirmDelete(name)) {
      this.store.deleteCustomer(id);
      this.toast.success('Deleted', `${name} removed.`);
      void this.router.navigateByUrl('/customers');
    }
  }

  protected goBack(): void {
    void this.router.navigateByUrl('/customers');
  }
}
