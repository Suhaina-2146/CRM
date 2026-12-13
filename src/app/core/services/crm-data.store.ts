import { Service, computed, inject, signal } from '@angular/core';
import { MockDataService } from '../../mock/mock-data.service';
import { UserRole } from '../constants/roles';
import { LeadStage, PriorityLevel, TaskStatus, TicketStatus } from '../constants/statuses';
import {
  Activity,
  ActivityType,
  CrmTask,
  Customer,
  CustomerInquiry,
  Employee,
  Lead,
  Ticket,
  TicketMessage,
  User,
} from '../models';
import { nowIso } from '../utils/date';
import { generatePrefixedId } from '../utils/id';
import { AuthService } from './auth.service';
import { NotificationService } from './notification.service';

@Service()
export class CrmDataStore {
  private readonly mock = inject(MockDataService);
  private readonly auth = inject(AuthService);
  private readonly notifications = inject(NotificationService);

  private readonly _customers = signal<Customer[]>(this.mock.getCollection('customers'));
  private readonly _leads = signal<Lead[]>(this.mock.getCollection('leads'));
  private readonly _tasks = signal<CrmTask[]>(this.mock.getCollection('tasks'));
  private readonly _employees = signal<Employee[]>(this.mock.getCollection('employees'));
  private readonly _tickets = signal<Ticket[]>(this.mock.getCollection('tickets'));
  private readonly _activities = signal<Activity[]>(this.mock.getCollection('activities'));
  private readonly _users = signal<User[]>(this.mock.getCollection('users'));
  private readonly _inquiries = signal<CustomerInquiry[]>(this.mock.getCollection('inquiries'));

  readonly customers = this._customers.asReadonly();
  readonly leads = this._leads.asReadonly();
  readonly tasks = this._tasks.asReadonly();
  readonly employees = this._employees.asReadonly();
  readonly tickets = this._tickets.asReadonly();
  readonly activities = this._activities.asReadonly();
  readonly users = this._users.asReadonly();
  readonly inquiries = this._inquiries.asReadonly();

  readonly scopedInquiries = computed(() => {
    const list = this._inquiries();
    const custId = this.auth.currentUser()?.customerId;
    if (this.auth.userRole() === 'customer' && custId) {
      return list.filter((i) => i.customerId === custId);
    }
    return list;
  });

  readonly isEmployeeScope = computed(() => this.auth.userRole() === 'employee');
  readonly activeEmployeeId = computed(() => this.auth.currentUser()?.employeeId ?? '');

  readonly scopedCustomers = computed(() => {
    const list = this._customers();
    if (!this.isEmployeeScope()) return list;
    const empId = this.activeEmployeeId();
    return list.filter((c) => c.assignedToId === empId);
  });

  readonly scopedLeads = computed(() => {
    const list = this._leads();
    if (!this.isEmployeeScope()) return list;
    const empId = this.activeEmployeeId();
    return list.filter((l) => l.assignedToId === empId);
  });

  readonly scopedTasks = computed(() => {
    const list = this._tasks();
    if (!this.isEmployeeScope()) return list;
    const empId = this.activeEmployeeId();
    return list.filter((t) => t.assignedToId === empId);
  });

  readonly scopedTickets = computed(() => {
    const list = this._tickets();
    if (this.auth.userRole() === 'customer') {
      const custId = this.auth.currentUser()?.customerId;
      return custId ? list.filter((t) => t.customerId === custId) : list;
    }
    if (this.isEmployeeScope()) {
      const empId = this.activeEmployeeId();
      return list.filter((t) => t.assignedToId === empId);
    }
    return list;
  });

  refreshAll(): void {
    this._customers.set(this.mock.getCollection('customers'));
    this._leads.set(this.mock.getCollection('leads'));
    this._tasks.set(this.mock.getCollection('tasks'));
    this._employees.set(this.mock.getCollection('employees'));
    this._tickets.set(this.mock.getCollection('tickets'));
    this._activities.set(this.mock.getCollection('activities'));
    this._users.set(this.mock.getCollection('users'));
    this._inquiries.set(this.mock.getCollection('inquiries'));
    this.notifications.refresh();
  }

  resetDemoData(): void {
    this.mock.resetDemoData();
    this.refreshAll();
  }

  // ── CUSTOMERS ──────────────────────────────────────────────────────────────
  createCustomer(payload: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>): Customer {
    const current = this._customers();
    const ts = nowIso();
    const created: Customer = {
      ...payload,
      id: generatePrefixedId(
        'CUST',
        current.map((c) => c.id),
      ),
      createdAt: ts,
      updatedAt: ts,
    };
    const next = [created, ...current];
    this._customers.set(next);
    this.mock.setCollection('customers', next);
    this.logActivity(
      'customer_created',
      'Customers',
      created.id,
      created.company,
      `Created customer ${created.name} (${created.company})`,
    );
    return created;
  }

  updateCustomer(id: string, patch: Partial<Customer>): Customer | null {
    const current = this._customers();
    const idx = current.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    const updated: Customer = { ...current[idx], ...patch, id, updatedAt: nowIso() };
    const next = [...current];
    next[idx] = updated;
    this._customers.set(next);
    this.mock.setCollection('customers', next);
    this.logActivity(
      'customer_updated',
      'Customers',
      updated.id,
      updated.company,
      `Updated customer profile for ${updated.name}`,
    );
    return updated;
  }

  deleteCustomer(id: string): void {
    const target = this._customers().find((c) => c.id === id);
    const next = this._customers().filter((c) => c.id !== id);
    this._customers.set(next);
    this.mock.setCollection('customers', next);
    if (target) {
      this.logActivity(
        'customer_updated',
        'Customers',
        id,
        target.company,
        `Removed customer ${target.name}`,
      );
    }
  }

  bulkDeleteCustomers(ids: string[]): void {
    const set = new Set(ids);
    const next = this._customers().filter((c) => !set.has(c.id));
    this._customers.set(next);
    this.mock.setCollection('customers', next);
    this.logActivity(
      'customer_updated',
      'Customers',
      ids[0] ?? 'BULK',
      `${ids.length} customers`,
      `Bulk deleted ${ids.length} customer records`,
    );
  }

  bulkAssignCustomers(ids: string[], employeeId: string, employeeName: string): void {
    const set = new Set(ids);
    const ts = nowIso();
    const next = this._customers().map((c) =>
      set.has(c.id)
        ? { ...c, assignedToId: employeeId, assignedToName: employeeName, updatedAt: ts }
        : c,
    );
    this._customers.set(next);
    this.mock.setCollection('customers', next);
    this.logActivity(
      'customer_updated',
      'Customers',
      employeeId,
      employeeName,
      `Assigned ${ids.length} customers to ${employeeName}`,
    );
  }

  // ── LEADS ──────────────────────────────────────────────────────────────────
  createLead(payload: Omit<Lead, 'id' | 'createdAt' | 'updatedAt'>): Lead {
    const current = this._leads();
    const ts = nowIso();
    const created: Lead = {
      ...payload,
      id: generatePrefixedId(
        'LEAD',
        current.map((l) => l.id),
      ),
      createdAt: ts,
      updatedAt: ts,
    };
    const next = [created, ...current];
    this._leads.set(next);
    this.mock.setCollection('leads', next);
    this.logActivity(
      'lead_created',
      'Leads',
      created.id,
      created.company,
      `Added lead ${created.name} (${created.company})`,
    );
    this.notifications.push('Leads', 'New Lead Created', `${created.name} · ${created.company}`, '/leads');
    return created;
  }

  updateLead(id: string, patch: Partial<Lead>): Lead | null {
    const current = this._leads();
    const idx = current.findIndex((l) => l.id === id);
    if (idx === -1) return null;
    const updated: Lead = { ...current[idx], ...patch, id, updatedAt: nowIso() };
    const next = [...current];
    next[idx] = updated;
    this._leads.set(next);
    this.mock.setCollection('leads', next);
    return updated;
  }

  moveLeadStage(id: string, stage: LeadStage): Lead | null {
    const updated = this.updateLead(id, { stage });
    if (updated) {
      this.logActivity(
        stage === 'Converted' ? 'lead_converted' : 'lead_created',
        'Leads',
        updated.id,
        updated.company,
        `Moved lead ${updated.name} to stage "${stage}"`,
      );
    }
    return updated;
  }

  convertLeadToCustomer(leadId: string): Customer | null {
    const lead = this._leads().find((l) => l.id === leadId);
    if (!lead) return null;

    const customer = this.createCustomer({
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      company: lead.company,
      industry: 'Technology',
      region: 'North America',
      status: 'Active',
      annualRevenue: lead.expectedRevenue,
      assignedToId: lead.assignedToId,
      assignedToName: lead.assignedToName,
      tags: ['Converted Lead', lead.source],
      notes: lead.notes,
      lastContactedAt: nowIso(),
    });

    this.updateLead(leadId, { stage: 'Converted', convertedCustomerId: customer.id });
    this.logActivity(
      'lead_converted',
      'Leads',
      lead.id,
      lead.company,
      `Converted lead ${lead.name} into customer ${customer.id}`,
    );
    this.notifications.push(
      'Leads',
      'Lead Converted',
      `${lead.name} (${lead.company}) is now a Customer`,
      `/customers/${customer.id}`,
    );
    return customer;
  }

  deleteLead(id: string): void {
    const next = this._leads().filter((l) => l.id !== id);
    this._leads.set(next);
    this.mock.setCollection('leads', next);
  }

  // ── TASKS ──────────────────────────────────────────────────────────────────
  createTask(payload: Omit<CrmTask, 'id' | 'createdAt' | 'updatedAt'>): CrmTask {
    const current = this._tasks();
    const ts = nowIso();
    const created: CrmTask = {
      ...payload,
      id: generatePrefixedId(
        'TASK',
        current.map((t) => t.id),
      ),
      createdAt: ts,
      updatedAt: ts,
    };
    const next = [created, ...current];
    this._tasks.set(next);
    this.mock.setCollection('tasks', next);
    this.logActivity(
      'task_assigned',
      'Tasks',
      created.id,
      created.title,
      `Assigned task "${created.title}" to ${created.assignedToName}`,
    );
    this.notifications.push('Tasks', 'Task Assigned', created.title, '/tasks');
    return created;
  }

  updateTask(id: string, patch: Partial<CrmTask>): CrmTask | null {
    const current = this._tasks();
    const idx = current.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    const prev = current[idx];
    const nextStatus = patch.status ?? prev.status;
    const ts = nowIso();
    const updated: CrmTask = {
      ...prev,
      ...patch,
      id,
      completedAt: nextStatus === 'Completed' ? prev.completedAt ?? ts : undefined,
      updatedAt: ts,
    };
    const next = [...current];
    next[idx] = updated;
    this._tasks.set(next);
    this.mock.setCollection('tasks', next);
    return updated;
  }

  setTaskStatus(id: string, status: TaskStatus): CrmTask | null {
    const updated = this.updateTask(id, { status });
    if (updated && status === 'Completed') {
      this.logActivity('task_completed', 'Tasks', updated.id, updated.title, `Completed "${updated.title}"`);
    }
    return updated;
  }

  toggleTaskComplete(taskId: string): CrmTask | null {
    const existing = this._tasks().find((t) => t.id === taskId);
    if (!existing) return null;
    const nextStatus: TaskStatus = existing.status === 'Completed' ? 'Pending' : 'Completed';
    return this.setTaskStatus(taskId, nextStatus);
  }

  deleteTask(id: string): void {
    const next = this._tasks().filter((t) => t.id !== id);
    this._tasks.set(next);
    this.mock.setCollection('tasks', next);
  }

  // ── EMPLOYEES ──────────────────────────────────────────────────────────────
  createEmployee(payload: Omit<Employee, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Employee {
    const current = this._employees();
    const ts = nowIso();
    const id = generatePrefixedId(
      'EMP',
      current.map((e) => e.id),
    );
    const created: Employee = {
      ...payload,
      id,
      userId: `USR-${id.slice(4)}`,
      createdAt: ts,
      updatedAt: ts,
    };
    const next = [created, ...current];
    this._employees.set(next);
    this.mock.setCollection('employees', next);
    this.logActivity('employee_added', 'Employees', created.id, created.name, `Added employee ${created.name}`);
    return created;
  }

  updateEmployee(id: string, patch: Partial<Employee>): Employee | null {
    const current = this._employees();
    const idx = current.findIndex((e) => e.id === id);
    if (idx === -1) return null;
    const updated: Employee = { ...current[idx], ...patch, id, updatedAt: nowIso() };
    const next = [...current];
    next[idx] = updated;
    this._employees.set(next);
    this.mock.setCollection('employees', next);
    return updated;
  }

  deleteEmployee(id: string): void {
    const next = this._employees().filter((e) => e.id !== id);
    this._employees.set(next);
    this.mock.setCollection('employees', next);
  }

  // ── TICKETS ────────────────────────────────────────────────────────────────
  createTicket(payload: {
    subject: string;
    description: string;
    category: Ticket['category'];
    priority: PriorityLevel;
    customerId: string;
    customerName: string;
    assignedToId?: string;
    assignedToName?: string;
  }): Ticket {
    const current = this._tickets();
    const ts = nowIso();
    const id = generatePrefixedId(
      'TKT',
      current.map((t) => t.id),
    );
    const user = this.auth.currentUser();
    const created: Ticket = {
      id,
      subject: payload.subject,
      description: payload.description,
      category: payload.category,
      status: 'Open',
      priority: payload.priority,
      customerId: payload.customerId,
      customerName: payload.customerName,
      assignedToId: payload.assignedToId,
      assignedToName: payload.assignedToName,
      slaTargetHours: payload.priority === 'Urgent' ? 4 : payload.priority === 'High' ? 8 : 24,
      messages: [
        {
          id: `MSG-${Date.now()}`,
          senderId: user?.id ?? payload.customerId,
          senderName: user?.name ?? payload.customerName,
          senderRole: user?.role === 'customer' ? 'customer' : 'agent',
          body: payload.description,
          isInternalNote: false,
          createdAt: ts,
        },
      ],
      createdAt: ts,
      updatedAt: ts,
    };
    const next = [created, ...current];
    this._tickets.set(next);
    this.mock.setCollection('tickets', next);
    this.logActivity('ticket_created', 'Tickets', created.id, created.subject, `Opened ticket ${created.id}: ${created.subject}`);
    this.notifications.push('Tickets', 'New Support Ticket', `${created.id}: ${created.subject}`, `/tickets/${created.id}`);
    return created;
  }

  updateTicket(id: string, patch: Partial<Ticket>): Ticket | null {
    const current = this._tickets();
    const idx = current.findIndex((t) => t.id === id);
    if (idx === -1) return null;
    const updated: Ticket = { ...current[idx], ...patch, id, updatedAt: nowIso() };
    const next = [...current];
    next[idx] = updated;
    this._tickets.set(next);
    this.mock.setCollection('tickets', next);
    return updated;
  }

  replyToTicket(id: string, body: string, isInternalNote: boolean): Ticket | null {
    const ticket = this._tickets().find((t) => t.id === id);
    if (!ticket) return null;
    const user = this.auth.currentUser();
    const msg: TicketMessage = {
      id: `MSG-${Date.now()}`,
      senderId: user?.id ?? 'USR',
      senderName: user?.name ?? 'User',
      senderRole: user?.role === 'customer' ? 'customer' : 'agent',
      body,
      isInternalNote,
      createdAt: nowIso(),
    };
    const nextStatus: TicketStatus =
      ticket.status === 'Open' && user?.role !== 'customer' ? 'In Progress' : ticket.status;
    return this.updateTicket(id, {
      status: nextStatus,
      messages: [...ticket.messages, msg],
    });
  }

  resolveTicket(id: string, resolutionNotes: string): Ticket | null {
    const updated = this.updateTicket(id, { status: 'Resolved', resolutionNotes });
    if (updated) {
      this.logActivity(
        'ticket_resolved',
        'Tickets',
        updated.id,
        updated.subject,
        `Resolved ticket ${updated.id}`,
      );
      this.notifications.push('Tickets', 'Ticket Resolved', `${updated.id} marked resolved`, `/tickets/${updated.id}`);
    }
    return updated;
  }

  // ── PORTAL INQUIRIES ───────────────────────────────────────────────────────
  createInquiry(payload: {
    subject: string;
    category: CustomerInquiry['category'];
    estimatedSeats: number;
    message: string;
  }): CustomerInquiry {
    const current = this._inquiries();
    const ts = nowIso();
    const user = this.auth.currentUser();
    const created: CustomerInquiry = {
      id: generatePrefixedId(
        'INQ',
        current.map((i) => i.id),
      ),
      customerId: user?.customerId ?? 'CUST-0001',
      customerName: user?.name ?? 'Customer',
      subject: payload.subject,
      category: payload.category,
      status: 'Submitted',
      estimatedSeats: payload.estimatedSeats,
      message: payload.message,
      createdAt: ts,
      updatedAt: ts,
    };
    const next = [created, ...current];
    this._inquiries.set(next);
    this.mock.setCollection('inquiries', next);
    this.logActivity('lead_created', 'Customers', created.id, created.subject, `Submitted inquiry ${created.id}: ${created.subject}`);
    this.notifications.push('Leads', 'Portal Inquiry Submitted', created.subject, '/portal/inquiries');
    return created;
  }

  // ── USERS (Admin User Management) ──────────────────────────────────────────
  updateUserRoleAndStatus(userId: string, role: UserRole, active: boolean): void {
    const next = this._users().map((u) =>
      u.id === userId ? { ...u, role, active, updatedAt: nowIso() } : u,
    );
    this._users.set(next);
    this.mock.setCollection('users', next);
  }

  // ── ACTIVITY LOGGER ────────────────────────────────────────────────────────
  logActivity(
    type: ActivityType,
    module: Activity['module'],
    targetId: string,
    targetLabel: string,
    description: string,
  ): void {
    const user = this.auth.currentUser();
    const current = this._activities();
    const entry: Activity = {
      id: generatePrefixedId(
        'ACT',
        current.map((a) => a.id),
        5,
      ),
      type,
      module,
      actorId: user?.id ?? 'SYSTEM',
      actorName: user?.name ?? 'System',
      targetId,
      targetLabel,
      description,
      createdAt: nowIso(),
    };
    const next = [entry, ...current];
    this._activities.set(next);
    this.mock.setCollection('activities', next);
  }
}
