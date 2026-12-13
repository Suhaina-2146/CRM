export type ActivityType =
  | 'customer_created'
  | 'customer_updated'
  | 'lead_created'
  | 'lead_converted'
  | 'task_assigned'
  | 'task_completed'
  | 'ticket_created'
  | 'ticket_resolved'
  | 'employee_added';

export interface Activity {
  id: string;
  type: ActivityType;
  module: 'Customers' | 'Leads' | 'Tasks' | 'Tickets' | 'Employees' | 'System';
  actorId: string;
  actorName: string;
  targetId: string;
  targetLabel: string;
  description: string;
  createdAt: string;
}
