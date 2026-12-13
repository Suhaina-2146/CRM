import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const auth = inject(AuthService);
  const toast = inject(ToastService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        auth.logout();
        toast.warning('Session expired', 'Please sign in again.');
      } else if (error.status === 403) {
        void router.navigateByUrl('/403');
      } else if (error.status >= 500) {
        toast.danger('Server error', error.message || 'An unexpected error occurred.');
      }
      return throwError(() => error);
    }),
  );
};
