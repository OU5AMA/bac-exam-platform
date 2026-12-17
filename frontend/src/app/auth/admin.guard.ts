import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';

import { AuthService } from './auth.service';

export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const destination = (roles: string[]) => roles.includes('ADMIN') ? true : router.parseUrl('/dashboard');

  const user = auth.currentUser();
  if (user) return destination(user.roles);

  return auth.me().pipe(
    map((currentUser) => destination(currentUser.roles)),
    catchError(() => of(router.parseUrl('/sign-in'))),
  );
};
