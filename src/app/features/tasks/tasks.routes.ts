import { Routes } from '@angular/router';

export const TASKS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./tasks.component').then((m) => m.TasksComponent),
    data: { title: 'Tasks & Follow-ups' },
  },
];
