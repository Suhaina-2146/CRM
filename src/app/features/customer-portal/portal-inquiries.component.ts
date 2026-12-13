import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CustomerInquiry, InquiryStatus } from '../../core/models';
import { CrmDataStore } from '../../core/services/crm-data.store';
import { ToastService } from '../../core/services/toast.service';
import { formatDisplayDate } from '../../core/utils/date';
import {
  CfBadgeComponent,
  CfButtonComponent,
  CfCardComponent,
  CfEmptyStateComponent,
  CfInputComponent,
  CfModalComponent,
  CfPageHeaderComponent,
  CfSelectComponent,
  CfSelectOption,
} from '../../shared';

const INQUIRY_STEPS: InquiryStatus[] = ['Submitted', 'Reviewing', 'Proposal', 'Active'];

@Component({
  selector: 'cf-portal-inquiries',
  imports: [
    ReactiveFormsModule,
    CfBadgeComponent,
    CfButtonComponent,
    CfCardComponent,
    CfEmptyStateComponent,
    CfInputComponent,
    CfModalComponent,
    CfPageHeaderComponent,
    CfSelectComponent,
  ],
  template: `
    <cf-page-header
      title="My Inquiries"
      description="Submit commercial upgrade or seat requests and track onboarding milestones."
    >
      <div page-actions>
        <cf-button variant="primary" icon="bi-plus-lg" (clicked)="openCreate()">
          Submit Inquiry
        </cf-button>
      </div>
    </cf-page-header>

    @if (activeInquiry(); as current) {
      <cf-card
        [title]="current.subject"
        [subtitle]="current.id + ' · ' + current.category + ' · ' + current.estimatedSeats + ' seats'"
        class="mb-4 d-block"
      >
        <div card-actions>
          <cf-badge [label]="current.status" tone="accent" />
        </div>
        <div class="inq-stepper">
          @for (st of steps; track st; let idx = $index) {
            <div
              class="inq-step"
              [class.is-done]="idx < stepIndex(current.status)"
              [class.is-active]="idx === stepIndex(current.status)"
            >
              <span class="inq-step__dot cf-mono">
                @if (idx < stepIndex(current.status)) {
                  <i class="bi bi-check-lg"></i>
                } @else {
                  {{ idx + 1 }}
                }
              </span>
              <strong>{{ st }}</strong>
            </div>
          }
        </div>
        <p class="mt-3" style="color: var(--text-secondary); font-size: var(--text-sm);">
          {{ current.message }}
        </p>
      </cf-card>
    }

    <div class="row g-3">
      @for (inq of store.scopedInquiries(); track inq.id) {
        <div class="col-12 col-md-6">
          <cf-card [hoverable]="true">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
              <div>
                <span class="cf-mono" style="font-size: 11px; color: var(--text-muted);">{{ inq.id }}</span>
                <h3 class="mt-1" style="font-size: var(--text-md);">{{ inq.subject }}</h3>
              </div>
              <cf-badge [label]="inq.status" tone="accent" size="sm" />
            </div>
            <p style="font-size: var(--text-xs); color: var(--text-secondary);">{{ inq.message }}</p>
            <div class="d-flex justify-content-between align-items-center mt-3 pt-2" style="border-top: 1px solid var(--border); font-size: 11.5px; color: var(--text-muted);">
              <span>{{ inq.category }} · <span class="cf-mono">{{ inq.estimatedSeats }}</span> seats</span>
              <span>{{ fmtDate(inq.createdAt) }}</span>
            </div>
            <div class="mt-2 d-flex justify-content-end">
              <cf-button variant="ghost" size="sm" (clicked)="selectedId.set(inq.id)">
                Track Progress
              </cf-button>
            </div>
          </cf-card>
        </div>
      } @empty {
        <div class="col-12">
          <cf-card>
            <cf-empty-state
              title="No inquiries yet"
              description="Submit an inquiry to request additional seats, integrations, or enterprise quotes."
              actionLabel="Submit Inquiry"
              (action)="openCreate()"
            />
          </cf-card>
        </div>
      }
    </div>

    <cf-modal
      [open]="modalOpen()"
      title="Submit Commercial Inquiry"
      subtitle="Routed directly to your ConnectFlow account manager"
      size="md"
      (closed)="modalOpen.set(false)"
    >
      <form [formGroup]="form" class="row g-3" (ngSubmit)="submit()">
        <div class="col-12">
          <cf-input label="Subject" placeholder="Add 15 seats for Europe team" [required]="true" formControlName="subject" />
        </div>
        <div class="col-12 col-md-6">
          <cf-select label="Category" [options]="categoryOptions" formControlName="category" />
        </div>
        <div class="col-12 col-md-6">
          <cf-input label="Estimated Seats" type="number" formControlName="estimatedSeats" />
        </div>
        <div class="col-12">
          <cf-input label="Message / Requirements" placeholder="Timeline, regions, or integration notes..." [required]="true" formControlName="message" />
        </div>
      </form>
      <div modal-footer class="d-flex gap-2">
        <cf-button variant="secondary" (clicked)="modalOpen.set(false)">Cancel</cf-button>
        <cf-button variant="primary" icon="bi-send" (clicked)="submit()">Submit Inquiry</cf-button>
      </div>
    </cf-modal>
  `,
  styles: `
    .inq-stepper {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
    }

    .inq-step {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      border-radius: var(--radius-control);
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      font-size: var(--text-xs);
    }

    .inq-step.is-done {
      border-color: rgba(16, 185, 129, 0.35);
    }

    .inq-step.is-active {
      border-color: var(--accent);
      background: var(--primary-soft);
    }

    .inq-step__dot {
      width: 24px;
      height: 24px;
      border-radius: 50%;
      background: var(--neutral-soft);
      display: grid;
      place-items: center;
      font-size: 11px;
    }

    .inq-step.is-done .inq-step__dot {
      background: var(--success-soft);
      color: var(--success);
    }

    .inq-step.is-active .inq-step__dot {
      background: var(--gradient-brand);
      color: #FFFFFF;
    }

    @media (max-width: 767px) {
      .inq-stepper {
        grid-template-columns: repeat(2, 1fr);
      }
    }
  `,
})
export class PortalInquiriesComponent {
  protected readonly store = inject(CrmDataStore);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  protected readonly steps = INQUIRY_STEPS;
  protected readonly modalOpen = signal(false);
  protected readonly selectedId = signal<string | null>(null);

  protected readonly categoryOptions: CfSelectOption<CustomerInquiry['category']>[] = [
    { label: 'Additional Seats', value: 'Additional Seats' },
    { label: 'Upgrade', value: 'Upgrade' },
    { label: 'Custom Integration', value: 'Custom Integration' },
    { label: 'Billing Quote', value: 'Billing Quote' },
    { label: 'Renewal', value: 'Renewal' },
  ];

  protected readonly form = this.fb.nonNullable.group({
    subject: ['', Validators.required],
    category: ['Additional Seats' as CustomerInquiry['category']],
    estimatedSeats: [10],
    message: ['', Validators.required],
  });

  protected readonly activeInquiry = computed(() => {
    const list = this.store.scopedInquiries();
    const id = this.selectedId();
    return (id ? list.find((i) => i.id === id) : list[0]) ?? null;
  });

  private readonly qp = toSignal(this.route.queryParamMap);

  constructor() {
    effect(() => {
      const p = this.qp();
      if (p?.get('action') === 'new') {
        this.openCreate();
        void this.router.navigate([], { relativeTo: this.route, queryParams: {}, replaceUrl: true });
      }
    });
  }

  protected stepIndex(status: InquiryStatus): number {
    return Math.max(0, INQUIRY_STEPS.indexOf(status));
  }

  protected openCreate(): void {
    this.form.reset({
      subject: '',
      category: 'Additional Seats',
      estimatedSeats: 10,
      message: '',
    });
    this.modalOpen.set(true);
  }

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const created = this.store.createInquiry({
      subject: v.subject,
      category: v.category,
      estimatedSeats: Number(v.estimatedSeats) || 1,
      message: v.message,
    });
    this.selectedId.set(created.id);
    this.modalOpen.set(false);
    this.toast.success('Inquiry submitted', `${created.id} sent to your account manager.`);
  }

  protected fmtDate(iso: string): string {
    return formatDisplayDate(iso, 'DD MMM YYYY');
  }
}
