import {HttpErrorResponse, HttpInterceptorFn} from '@angular/common/http';
import {inject} from '@angular/core';
import {Router} from '@angular/router';
import {catchError, throwError} from 'rxjs';
import {AuthStore} from './auth';

export const API_BASE_URL = 'http://localhost:8080/api';

export const apiAuthInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthStore);
  const router = inject(Router);

  const isAuthEndpoint =
    req.url.includes('/api/auth/login') || req.url.includes('/api/auth/register');
  const isApiCall = req.url.startsWith(API_BASE_URL);
  const token = auth.token();

  const authReq =
    isApiCall && !isAuthEndpoint && token
      ? req.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`,
          },
        })
      : req;

  return next(authReq).pipe(
    catchError((err: unknown) => {
      if (
        err instanceof HttpErrorResponse &&
        err.status === 401 &&
        isApiCall &&
        !isAuthEndpoint
      ) {
        auth.clearSession();
        void router.navigate(['/auth']);
      }
      return throwError(() => err);
    }),
  );
};
