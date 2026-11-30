import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard: CanActivateFn = async (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  try {
    return (await auth.requireAuthentication(state.url)) ? true : false;
  } catch (error: unknown) {
    console.error('NextID authentication could not be initialized.', error);
    return router.createUrlTree(['/'], {
      queryParams: { reason: 'nextid-unavailable' }
    });
  }
};
