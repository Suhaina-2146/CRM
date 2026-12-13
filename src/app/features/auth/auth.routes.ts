import { Routes } from '@angular/router';

export const AUTH_ROUTES: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./login.component').then((m) => m.LoginComponent),
    data: { title: 'Sign In', authMode: 'split' },
  },
  {
    path: 'register',
    loadComponent: () => import('./register.component').then((m) => m.RegisterComponent),
    data: { title: 'Create Account', authMode: 'split' },
  },
  {
    path: 'forgot-password',
    loadComponent: () =>
      import('./forgot-password.component').then((m) => m.ForgotPasswordComponent),
    data: { title: 'Forgot Password', authMode: 'centered' },
  },
  {
    path: 'reset-password',
    loadComponent: () =>
      import('./reset-password.component').then((m) => m.ResetPasswordComponent),
    data: { title: 'Reset Password', authMode: 'centered' },
  },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
];
