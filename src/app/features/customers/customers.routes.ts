import { Routes } from '@angular/router';

export const CUSTOMERS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./customers-list.component').then((m) => m.CustomersListComponent),
    data: { title: 'Customers' },
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./customer-detail.component').then((m) => m.CustomerDetailComponent),
    data: { title: 'Customer Profile' },
  },
];
