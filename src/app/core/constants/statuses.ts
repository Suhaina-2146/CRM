export type BadgeTone = 'primary' | 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export type CustomerStatus = 'Active' | 'Prospect' | 'Inactive' | 'Churned';
export type LeadStage = 'New' | 'Contacted' | 'Interested' | 'Negotiation' | 'Converted' | 'Lost';
export type LeadSource = 'Website' | 'Referral' | 'LinkedIn' | 'Inbound' | 'Event' | 'Partner';
export type PriorityLevel = 'Low' | 'Medium' | 'High' | 'Urgent';
export type TaskStatus = 'Pending' | 'In Progress' | 'Completed';
export type TicketStatus = 'Open' | 'In Progress' | 'Resolved';
export type EmployeeStatus = 'Active' | 'On Leave' | 'Inactive';
export type NotificationCategory = 'Leads' | 'Tasks' | 'Tickets' | 'System';

export const LEAD_STAGES: LeadStage[] = [
  'New',
  'Contacted',
  'Interested',
  'Negotiation',
  'Converted',
  'Lost',
];

export const TASK_STATUSES: TaskStatus[] = ['Pending', 'In Progress', 'Completed'];
export const TICKET_STATUSES: TicketStatus[] = ['Open', 'In Progress', 'Resolved'];
export const PRIORITY_LEVELS: PriorityLevel[] = ['Low', 'Medium', 'High', 'Urgent'];

export const STATUS_TONE_MAP: Record<string, BadgeTone> = {
  Active: 'success',
  Prospect: 'primary',
  Inactive: 'neutral',
  Churned: 'danger',
  'On Leave': 'warning',

  New: 'primary',
  Contacted: 'accent',
  Interested: 'info',
  Negotiation: 'warning',
  Converted: 'success',
  Lost: 'danger',

  Pending: 'warning',
  'In Progress': 'primary',
  Completed: 'success',
  Overdue: 'danger',

  Open: 'danger',
  Resolved: 'success',

  Low: 'neutral',
  Medium: 'accent',
  High: 'warning',
  Urgent: 'danger',
};
