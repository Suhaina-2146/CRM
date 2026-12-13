export type UserRole = 'admin' | 'employee' | 'customer';

export interface RoleMeta {
  key: UserRole;
  label: string;
  description: string;
  defaultRoute: string;
}

export const ROLES: Record<UserRole, RoleMeta> = {
  admin: {
    key: 'admin',
    label: 'Admin',
    description: 'Full access across CRM modules, team management, reports, and system settings.',
    defaultRoute: '/dashboard',
  },
  employee: {
    key: 'employee',
    label: 'Employee',
    description: 'Manage assigned customers, leads, tasks, and support tickets.',
    defaultRoute: '/dashboard',
  },
  customer: {
    key: 'customer',
    label: 'Customer',
    description: 'Self-service portal access to profile, inquiries, and support tickets.',
    defaultRoute: '/portal',
  },
};

export const ROLE_LIST: RoleMeta[] = Object.values(ROLES);
