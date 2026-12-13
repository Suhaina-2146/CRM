import { Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PRIORITY_LEVELS, PriorityLevel, TICKET_STATUSES, TicketStatus } from '../../core/constants/statuses';
import { AuthService } from '../../core/services/auth.service';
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
  CfSelectComponent,
  CfSelectOption,
  CfTimelineComponent,
  CfTimelineEntry,
  TimeAgoPipe,
} from '../../shared';

@Component({
  selector: 'cf-ticket-detail',
  imports: [
    FormsModule,
    RouterLink,
    CfAvatarComponent,
    CfBadgeComponent,
    CfButtonComponent,
    CfCardComponent,
    CfEmptyStateComponent,
    CfSelectComponent,
    CfTimelineComponent,
    TimeAgoPipe,
  ],
  template: `
    @if (ticket(); as t) {
      <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div>
          <div class="d-flex align-items-center gap-2 flex-wrap">
            <span class="cf-mono ticket-id">{{ t.id }}</span>
            <cf-badge [label]="t.status" />
            <cf-badge [label]="t.priority" [dot]="false" />
          </div>
          <h1 class="mt-2" style="font-size: var(--text-xl);">{{ t.subject }}</h1>
        </div>

        <div class="d-flex gap-2 flex-wrap">
          <a [routerLink]="isPortal() ? '/portal/tickets' : '/tickets'">
            <cf-button variant="secondary" size="sm" icon="bi-arrow-left">Back to Tickets</cf-button>
          </a>
          @if (!isPortal() && t.status !== 'Resolved') {
            <cf-button variant="primary" size="sm" icon="bi-check2-circle" (clicked)="markResolved(t.id)">
              Mark as Resolved
            </cf-button>
          }
        </div>
      </div>

      <div class="row g-4">
        <!-- Left/Main Conversation Thread -->
        <div class="col-12 col-lg-8">
          <cf-card title="Conversation Thread" subtitle="Real-time customer & agent correspondence">
            <div class="chat-thread">
              @for (msg of visibleMessages(); track msg.id) {
                <div
                  class="chat-msg"
                  [class.is-agent]="msg.senderRole === 'agent'"
                  [class.is-internal]="msg.isInternalNote"
                >
                  <div class="chat-msg__head">
                    <div class="d-flex align-items-center gap-2">
                      <cf-avatar [name]="msg.senderName" size="xs" />
                      <strong>{{ msg.senderName }}</strong>
                      @if (msg.isInternalNote) {
                        <cf-badge label="Internal Note" tone="warning" size="sm" [dot]="false" />
                      }
                    </div>
                    <time>{{ msg.createdAt | timeAgo }}</time>
                  </div>
                  <p class="chat-msg__body">{{ msg.body }}</p>
                </div>
              }
            </div>

            <!-- Composer -->
            <div class="chat-composer mt-4">
              @if (!isPortal()) {
                <div class="d-flex align-items-center justify-content-between mb-2">
                  <label class="internal-toggle">
                    <input
                      type="checkbox"
                      [ngModel]="internalNote()"
                      (ngModelChange)="internalNote.set($event)"
                    />
                    <span><i class="bi bi-lock"></i> Internal note (hidden from customer)</span>
                  </label>
                  <button type="button" class="attach-btn" (click)="attachPlaceholder()">
                    <i class="bi bi-paperclip"></i> Attach file
                  </button>
                </div>
              }
              <textarea
                rows="3"
                class="composer-box"
                [placeholder]="internalNote() ? 'Add an internal team note...' : 'Write a reply...'"
                [ngModel]="replyText()"
                (ngModelChange)="replyText.set($event)"
              ></textarea>
              <div class="d-flex justify-content-end mt-2">
                <cf-button variant="primary" size="sm" icon="bi-send" (clicked)="sendReply(t.id)">
                  {{ internalNote() ? 'Add Internal Note' : 'Send Reply' }}
                </cf-button>
              </div>
            </div>
          </cf-card>
        </div>

        <!-- Right Metadata & SLA Panel -->
        <div class="col-12 col-lg-4 d-flex flex-column gap-4">
          <cf-card title="Ticket Controls">
            <div class="d-flex flex-column gap-3">
              @if (!isPortal()) {
                <cf-select
                  label="Status"
                  [options]="statusOptions"
                  [ngModel]="t.status"
                  (ngModelChange)="updateStatus(t.id, $event)"
                />
                <cf-select
                  label="Priority"
                  [options]="priorityOptions"
                  [ngModel]="t.priority"
                  (ngModelChange)="updatePriority(t.id, $event)"
                />
                <cf-select
                  label="Assignee"
                  [options]="employeeOptions()"
                  [searchable]="true"
                  [ngModel]="t.assignedToId ?? ''"
                  (ngModelChange)="updateAssignee(t.id, $event)"
                />
              }

              <div class="meta-box">
                <div><span>Customer</span><strong>{{ t.customerName }}</strong></div>
                <div><span>Category</span><strong>{{ t.category }}</strong></div>
                <div><span>SLA Target</span><strong class="cf-mono">{{ t.slaTargetHours }}h</strong></div>
                <div><span>Created</span><strong>{{ fmtDate(t.createdAt) }}</strong></div>
                <div><span>Updated</span><strong>{{ fmtDate(t.updatedAt) }}</strong></div>
              </div>

              @if (!isPortal()) {
                <div>
                  <label class="res-label">Resolution Notes</label>
                  <textarea
                    rows="2"
                    class="composer-box"
                    placeholder="Document root cause or resolution..."
                    [ngModel]="resolutionNotes() || t.resolutionNotes || ''"
                    (ngModelChange)="resolutionNotes.set($event)"
                  ></textarea>
                </div>
              } @else if (t.resolutionNotes) {
                <div class="meta-box">
                  <div><span>Resolution Summary</span><strong>{{ t.resolutionNotes }}</strong></div>
                </div>
              }
            </div>
          </cf-card>

          <cf-card title="Ticket History">
            <cf-timeline [items]="historyItems()" />
          </cf-card>
        </div>
      </div>
    } @else {
      <cf-empty-state title="Ticket not found" actionLabel="Back to Tickets" (action)="goBack()" />
    }
  `,
  styles: `
    .ticket-id {
      font-size: var(--text-xs);
      padding: 3px 9px;
      border-radius: var(--radius-pill);
      background: var(--primary-soft);
      color: var(--accent);
    }

    .chat-thread {
      display: flex;
      flex-direction: column;
      gap: 12px;
      max-height: 460px;
      overflow-y: auto;
      padding-right: 4px;
    }

    .chat-msg {
      padding: 12px 14px;
      border-radius: var(--radius-card);
      background: var(--bg-elevated);
      border: 1px solid var(--border);
    }

    .chat-msg.is-agent {
      background: var(--primary-soft);
      border-color: rgba(59, 111, 255, 0.22);
    }

    .chat-msg.is-internal {
      background: var(--warning-soft);
      border-color: rgba(245, 158, 11, 0.3);
    }

    .chat-msg__head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 6px;
      font-size: var(--text-xs);
    }

    .chat-msg__head time {
      color: var(--text-muted);
      font-size: 11px;
    }

    .chat-msg__body {
      font-size: var(--text-sm);
      color: var(--text-primary);
      white-space: pre-wrap;
    }

    .chat-composer {
      padding-top: 14px;
      border-top: 1px solid var(--border);
    }

    .internal-toggle {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: var(--text-xs);
      color: var(--warning);
      cursor: pointer;
    }

    .attach-btn {
      border: 0;
      background: transparent;
      color: var(--text-secondary);
      font-size: var(--text-xs);
    }

    .composer-box {
      width: 100%;
      padding: 10px 12px;
      border-radius: var(--radius-control);
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      color: var(--text-primary);
      font-size: var(--text-sm);
      resize: vertical;
    }

    .composer-box:focus {
      outline: none;
      border-color: var(--primary);
      box-shadow: var(--focus-ring);
    }

    .meta-box {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
      padding: 12px;
      border-radius: var(--radius-control);
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      font-size: var(--text-xs);
    }

    .meta-box span,
    .res-label {
      display: block;
      font-size: 11px;
      color: var(--text-muted);
      margin-bottom: 2px;
    }
  `,
})
export class TicketDetailComponent {
  private readonly store = inject(CrmDataStore);
  private readonly auth = inject(AuthService);
  private readonly confirm = inject(ConfirmService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly id = input<string>('');
  protected readonly replyText = signal('');
  protected readonly internalNote = signal(false);
  protected readonly resolutionNotes = signal('');

  protected readonly isPortal = computed(() => this.auth.userRole() === 'customer');

  protected readonly ticket = computed(() =>
    this.store.tickets().find((t) => t.id === this.id()),
  );

  protected readonly visibleMessages = computed(() => {
    const t = this.ticket();
    if (!t) return [];
    return this.isPortal() ? t.messages.filter((m) => !m.isInternalNote) : t.messages;
  });

  protected readonly statusOptions: CfSelectOption<TicketStatus>[] = TICKET_STATUSES.map((s) => ({
    label: s,
    value: s,
  }));
  protected readonly priorityOptions: CfSelectOption<PriorityLevel>[] = PRIORITY_LEVELS.map((p) => ({
    label: p,
    value: p,
  }));
  protected readonly employeeOptions = computed<CfSelectOption[]>(() =>
    this.store.employees().map((e) => ({ label: e.name, value: e.id })),
  );

  protected readonly historyItems = computed<CfTimelineEntry[]>(() => {
    const t = this.ticket();
    if (!t) return [];
    return [
      {
        id: 'created',
        title: 'Ticket Opened',
        description: `Created by ${t.customerName}`,
        icon: 'bi-ticket-perforated',
        tone: 'primary',
        timestamp: t.createdAt,
      },
      ...t.messages.slice(-3).map((m) => ({
        id: m.id,
        title: m.isInternalNote ? 'Internal Note' : `${m.senderName} replied`,
        description: m.body.slice(0, 80),
        icon: m.isInternalNote ? 'bi-lock' : 'bi-chat-dots',
        tone: (m.isInternalNote ? 'warning' : 'accent') as 'warning' | 'accent',
        timestamp: m.createdAt,
      })),
    ];
  });

  protected sendReply(ticketId: string): void {
    const body = this.replyText().trim();
    if (!body) return;
    this.store.replyToTicket(ticketId, body, this.internalNote());
    this.replyText.set('');
    this.internalNote.set(false);
    this.toast.success('Reply posted', 'Conversation updated.');
  }

  protected attachPlaceholder(): void {
    this.toast.info('Attachment ready', 'File attachments are mocked in frontend-only mode.');
  }

  protected updateStatus(id: string, status: TicketStatus | null): void {
    if (!status) return;
    this.store.updateTicket(id, { status });
    this.toast.info('Status updated', `Ticket marked ${status}.`);
  }

  protected updatePriority(id: string, priority: PriorityLevel | null): void {
    if (!priority) return;
    this.store.updateTicket(id, { priority });
    this.toast.info('Priority updated', `Priority set to ${priority}.`);
  }

  protected updateAssignee(id: string, empId: string | null): void {
    if (!empId) return;
    const emp = this.store.employees().find((e) => e.id === empId);
    if (!emp) return;
    this.store.updateTicket(id, { assignedToId: emp.id, assignedToName: emp.name });
    this.toast.success('Reassigned', `Assigned to ${emp.name}.`);
  }

  protected async markResolved(id: string): Promise<void> {
    const ok = await this.confirm.open({
      title: 'Mark ticket as resolved?',
      message: 'This will notify the customer and close the active SLA timer.',
      confirmLabel: 'Mark Resolved',
      tone: 'primary',
    });
    if (!ok) return;
    this.store.resolveTicket(id, this.resolutionNotes() || 'Resolved by support team.');
    this.toast.success('Ticket resolved', `${id} marked as Resolved.`);
  }

  protected fmtDate(iso: string): string {
    return formatDisplayDate(iso, 'DD MMM YYYY');
  }

  protected goBack(): void {
    void this.router.navigateByUrl(this.isPortal() ? '/portal/tickets' : '/tickets');
  }
}
