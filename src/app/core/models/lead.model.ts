import { LeadSource, LeadStage, PriorityLevel } from '../constants/statuses';

export interface Lead {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  source: LeadSource;
  stage: LeadStage;
  priority: PriorityLevel;
  expectedRevenue: number;
  followUpDate: string;
  assignedToId: string;
  assignedToName: string;
  notes?: string;
  convertedCustomerId?: string;
  createdAt: string;
  updatedAt: string;
}
