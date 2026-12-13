import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { AppLayoutComponent } from './layouts/app-layout/app-layout.component';
import { AuthLayoutComponent } from './layouts/auth-layout/auth-layout.component';
import { PortalLayoutComponent } from './layouts/portal-layout/portal-layout.component';

export const routes: Routes = [
  // Public Auth Routes
  {
    path: 'auth',
    component: AuthLayoutComponent,
    canActivate: [guestGuard],
    loadChildren: () => import('./features/auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },

  // Protected Internal CRM Routes (Admin & Employee)
  {
    path: '',
    component: AppLayoutComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['admin', 'employee'] },
    children: [
      {
        path: 'dashboard',
        loadChildren: () =>
          import('./features/dashboard/dashboard.routes').then((m) => m.DASHBOARD_ROUTES),
      },
      {
        path: 'customers',
        loadChildren: () =>
          import('./features/customers/customers.routes').then((m) => m.CUSTOMERS_ROUTES),
      },
      {
        path: 'leads',
        loadChildren: () =>
          import('./features/leads/leads.routes').then((m) => m.LEADS_ROUTES),
      },
      {
        path: 'tasks',
        loadChildren: () =>
          import('./features/tasks/tasks.routes').then((m) => m.TASKS_ROUTES),
      },
      {
        path: 'employees',
        canActivate: [roleGuard],
        data: { roles: ['admin'] },
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/employees/employees.component').then((m) => m.EmployeesComponent),
            data: { title: 'Employees' },
          },
          {
            path: ':id',
            loadComponent: () =>
              import('./features/employees/employee-detail.component').then(
                (m) => m.EmployeeDetailComponent,
              ),
            data: { title: 'Employee Performance' },
          },
        ],
      },
      {
        path: 'tickets',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/tickets/tickets.component').then((m) => m.TicketsComponent),
            data: { title: 'Support Tickets' },
          },
          {
            path: ':id',
            loadComponent: () =>
              import('./features/tickets/ticket-detail.component').then(
                (m) => m.TicketDetailComponent,
              ),
            data: { title: 'Ticket Conversation' },
          },
        ],
      },
      {
        path: 'reports',
        canActivate: [roleGuard],
        data: { roles: ['admin'], title: 'Reports & Analytics' },
        loadComponent: () =>
          import('./features/reports/reports.component').then((m) => m.ReportsComponent),
      },
      {
        path: 'activities',
        canActivate: [roleGuard],
        data: { roles: ['admin'], title: 'Activity Logs' },
        loadComponent: () =>
          import('./features/activities/activities.component').then((m) => m.ActivitiesComponent),
      },
      {
        path: 'notifications',
        loadComponent: () =>
          import('./features/notifications/notifications.component').then(
            (m) => m.NotificationsComponent,
          ),
        data: { title: 'Notifications' },
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./features/settings/settings.component').then((m) => m.SettingsComponent),
        data: { title: 'Account & Settings' },
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },

  // Customer Portal Routes (Customer role only)
  {
    path: 'portal',
    component: PortalLayoutComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['customer'] },
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/customer-portal/portal-overview.component').then(
            (m) => m.PortalOverviewComponent,
          ),
        data: { title: 'Customer Portal Overview' },
      },
      {
        path: 'inquiries',
        loadComponent: () =>
          import('./features/customer-portal/portal-inquiries.component').then(
            (m) => m.PortalInquiriesComponent,
          ),
        data: { title: 'My Inquiries' },
      },
      {
        path: 'tickets',
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/tickets/tickets.component').then((m) => m.TicketsComponent),
            data: { title: 'My Support Tickets' },
          },
          {
            path: ':id',
            loadComponent: () =>
              import('./features/tickets/ticket-detail.component').then(
                (m) => m.TicketDetailComponent,
              ),
            data: { title: 'Ticket Conversation' },
          },
        ],
      },
      {
        path: 'notifications',
        loadComponent: () =>
          import('./features/notifications/notifications.component').then(
            (m) => m.NotificationsComponent,
          ),
        data: { title: 'Notifications' },
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./features/settings/settings.component').then((m) => m.SettingsComponent),
        data: { title: 'Settings' },
      },
    ],
  },

  // Design System Showcase
  {
    path: 'ui-kit',
    loadComponent: () =>
      import('./features/ui-kit/ui-kit.component').then((m) => m.UiKitComponent),
    data: { title: 'UI Kit' },
  },

  // Error Routes
  {
    path: '403',
    loadComponent: () =>
      import('./features/errors/forbidden.component').then((m) => m.ForbiddenComponent),
    data: { title: '403 Access Restricted' },
  },
  {
    path: '404',
    loadComponent: () =>
      import('./features/errors/not-found.component').then((m) => m.NotFoundComponent),
    data: { title: '404 Not Found' },
  },
  { path: '**', redirectTo: '404' },
];
