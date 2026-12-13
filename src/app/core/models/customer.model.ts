import { CustomerStatus } from '../constants/statuses';

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  industry: string;
  region: string;
  website?: string;
  address?: string;
  status: CustomerStatus;
  annualRevenue: number;
  assignedToId: string;
  assignedToName: string;
  tags: string[];
  notes?: string;
  lastContactedAt?: string;
  createdAt: string;
  updatedAt: string;
}
