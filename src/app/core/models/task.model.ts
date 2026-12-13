import { PriorityLevel, TaskStatus } from '../constants/statuses';

export interface CrmTask {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: PriorityLevel;
  dueDate: string;
  completedAt?: string;
  assignedToId: string;
  assignedToName: string;
  relatedType?: 'customer' | 'lead' | 'ticket';
  relatedId?: string;
  relatedName?: string;
  createdAt: string;
  updatedAt: string;
}
