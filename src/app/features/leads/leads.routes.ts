import { Routes } from '@angular/router';

export const LEADS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./leads.component').then((m) => m.LeadsComponent),
    data: { title: 'Leads Pipeline' },
  },
];
