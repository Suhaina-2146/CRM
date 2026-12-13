import { UserRole } from './roles';

export interface NavChildItem {
  label: string;
  route: string;
  queryParams?: Record<string, string>;
}

export interface NavItem {
  id: string;
  label: string;
  icon: string;
  route: string;
  queryParams?: Record<string, string>;
  badgeKey?: 'tickets' | 'notifications' | 'tasks';
  children?: NavChildItem[];
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export function getNavSectionsForRole(role: UserRole | null): NavSection[] {
  if (role === 'admin') {
    return [
      {
        title: 'MAIN',
        items: [{ id: 'dashboard', label: 'Dashboard', icon: 'bi-grid-1x2', route: '/dashboard' }],
      },
      {
        title: 'CUSTOMER MANAGEMENT',
        items: [
          { id: 'customers', label: 'Customers', icon: 'bi-people', route: '/customers' },
          {
            id: 'leads',
            label: 'Leads',
            icon: 'bi-funnel',
            route: '/leads',
            children: [
              { label: 'Pipeline Board', route: '/leads', queryParams: { view: 'board' } },
              { label: 'Leads Table', route: '/leads', queryParams: { view: 'table' } },
            ],
          },
        ],
      },
      {
        title: 'OPERATIONS',
        items: [
          {
            id: 'tasks',
            label: 'Tasks & Follow-ups',
            icon: 'bi-check2-square',
            route: '/tasks',
            badgeKey: 'tasks',
            children: [
              { label: 'All Tasks', route: '/tasks', queryParams: { view: 'list' } },
              { label: 'Kanban Board', route: '/tasks', queryParams: { view: 'board' } },
              { label: 'Calendar', route: '/tasks', queryParams: { view: 'calendar' } },
            ],
          },
          { id: 'employees', label: 'Employees', icon: 'bi-person-badge', route: '/employees' },
        ],
      },
      {
        title: 'SUPPORT',
        items: [
          {
            id: 'tickets',
            label: 'Support Tickets',
            icon: 'bi-life-preserver',
            route: '/tickets',
            badgeKey: 'tickets',
          },
        ],
      },
      {
        title: 'ANALYTICS',
        items: [
          { id: 'reports', label: 'Reports', icon: 'bi-bar-chart-line', route: '/reports' },
          { id: 'activities', label: 'Activity Logs', icon: 'bi-clock-history', route: '/activities' },
        ],
      },
      {
        title: 'SYSTEM',
        items: [
          {
            id: 'notifications',
            label: 'Notifications',
            icon: 'bi-bell',
            route: '/notifications',
            badgeKey: 'notifications',
          },
          { id: 'settings', label: 'Settings', icon: 'bi-gear', route: '/settings' },
        ],
      },
    ];
  }

  if (role === 'employee') {
    return [
      {
        title: 'MAIN',
        items: [{ id: 'dashboard', label: 'Dashboard', icon: 'bi-grid-1x2', route: '/dashboard' }],
      },
      {
        title: 'CUSTOMER MANAGEMENT',
        items: [
          { id: 'customers', label: 'My Customers', icon: 'bi-people', route: '/customers' },
          {
            id: 'leads',
            label: 'My Leads',
            icon: 'bi-funnel',
            route: '/leads',
            children: [
              { label: 'Pipeline Board', route: '/leads', queryParams: { view: 'board' } },
              { label: 'Leads Table', route: '/leads', queryParams: { view: 'table' } },
            ],
          },
        ],
      },
      {
        title: 'OPERATIONS & SUPPORT',
        items: [
          {
            id: 'tasks',
            label: 'My Tasks',
            icon: 'bi-check2-square',
            route: '/tasks',
            badgeKey: 'tasks',
          },
          {
            id: 'tickets',
            label: 'Assigned Tickets',
            icon: 'bi-life-preserver',
            route: '/tickets',
            badgeKey: 'tickets',
          },
        ],
      },
      {
        title: 'ACCOUNT',
        items: [
          {
            id: 'notifications',
            label: 'Notifications',
            icon: 'bi-bell',
            route: '/notifications',
            badgeKey: 'notifications',
          },
          { id: 'profile', label: 'My Profile', icon: 'bi-person-circle', route: '/settings' },
        ],
      },
    ];
  }

  // Customer Portal Navigation
  return [
    {
      title: 'PORTAL',
      items: [
        { id: 'overview', label: 'Overview', icon: 'bi-house-door', route: '/portal' },
        { id: 'profile', label: 'My Profile', icon: 'bi-person', route: '/portal/settings' },
      ],
    },
    {
      title: 'INQUIRIES & SUPPORT',
      items: [
        { id: 'inquiries', label: 'My Inquiries', icon: 'bi-chat-square-text', route: '/portal/inquiries' },
        {
          id: 'submit-inquiry',
          label: 'Submit Inquiry',
          icon: 'bi-plus-circle',
          route: '/portal/inquiries',
          queryParams: { action: 'new' },
        },
        {
          id: 'tickets',
          label: 'My Support Tickets',
          icon: 'bi-life-preserver',
          route: '/portal/tickets',
          badgeKey: 'tickets',
        },
        {
          id: 'create-ticket',
          label: 'Create Ticket',
          icon: 'bi-ticket-perforated',
          route: '/portal/tickets',
          queryParams: { action: 'new' },
        },
      ],
    },
    {
      title: 'SYSTEM',
      items: [
        {
          id: 'notifications',
          label: 'Notifications',
          icon: 'bi-bell',
          route: '/portal/notifications',
          badgeKey: 'notifications',
        },
        { id: 'settings', label: 'Settings', icon: 'bi-gear', route: '/portal/settings' },
      ],
    },
  ];
}
