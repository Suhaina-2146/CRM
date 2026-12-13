import { EmployeeStatus } from '../constants/statuses';

export interface Employee {
  id: string;
  userId: string;
  name: string;
  email: string;
  phone: string;
  department: 'Sales' | 'Customer Success' | 'Support' | 'Operations';
  designation: string;
  status: EmployeeStatus;
  workloadPercent: number;
  monthlyTarget: number;
  monthlyAchieved: number;
  conversionRate: number;
  ticketsResolved: number;
  avatarColor: string;
  joinedAt: string;
  createdAt: string;
  updatedAt: string;
}
