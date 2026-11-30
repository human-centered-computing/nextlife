import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { from, switchMap } from 'rxjs';
import { AuthService } from './auth.service';
import { APP_CONFIG } from '../config/app-config';

export const authTokenInterceptor: HttpInterceptorFn = (request, next) => {
  const config = inject(APP_CONFIG);
  const url = new URL(request.url, window.location.origin);
  const api = new URL(config.apiBaseUrl, window.location.origin);
  if (url.origin !== api.origin || !(url.pathname === api.pathname || url.pathname.startsWith(api.pathname.replace(/\/$/, '') + '/'))) return next(request);
  const auth = inject(AuthService);

  return from(auth.getAccessToken()).pipe(
    switchMap((token) => {
      if (!token) {
        return next(request);
      }

      return next(
        request.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`
          }
        })
      );
    })
  );
};
