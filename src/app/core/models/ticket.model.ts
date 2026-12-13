import { PriorityLevel, TicketStatus } from '../constants/statuses';

export interface TicketMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: 'customer' | 'agent';
  body: string;
  isInternalNote: boolean;
  createdAt: string;
}

export interface Ticket {
  id: string;
  subject: string;
  description: string;
  category: 'Billing' | 'Technical' | 'Onboarding' | 'Account' | 'Feature Request';
  status: TicketStatus;
  priority: PriorityLevel;
  customerId: string;
  customerName: string;
  assignedToId?: string;
  assignedToName?: string;
  resolutionNotes?: string;
  slaTargetHours: number;
  messages: TicketMessage[];
  createdAt: string;
  updatedAt: string;
}
