import { UserRole } from '../constants/roles';

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  phone: string;
  avatarColor: string;
  avatarUrl?: string;
  department?: string;
  designation?: string;
  employeeId?: string;
  customerId?: string;
  active: boolean;
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type AuthUser = Omit<User, 'password'>;
