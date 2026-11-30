import { inject } from '@angular/core';
import { CanActivateChildFn, CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

const checkPermission = async (permission?: string) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!(await auth.initialize())) {
    return false;
  }

  return auth.hasPermission(permission) ? true : router.createUrlTree(['/home/403']);
};

export const permissionGuard: CanActivateFn = (route) => checkPermission(route.data['permission'] as string | undefined);

export const permissionChildGuard: CanActivateChildFn = (route) =>
  checkPermission(route.data['permission'] as string | undefined);
