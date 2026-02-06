import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router, CanActivateFn, ActivatedRouteSnapshot } from '@angular/router';
import { AuthService, AuthState } from '../services/auth.service';
import { map, take, filter } from 'rxjs/operators';
import { UserRole } from '../models/user.model';
import { of } from 'rxjs';

export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);
  const expectedRoles: UserRole[] = route.data['roles'] || [];

  if (!isPlatformBrowser(platformId)) {
    return of(true);
  }

  return authService.user$.pipe(
    filter(state => !state.loading),
    take(1),
    map(state => {
      const user = state.profile;
      console.log('RoleGuard: Decision for', { role: user?.role, expected: expectedRoles });

      if (!user) {
        console.warn('RoleGuard: No user found, back to login');
        return router.createUrlTree(['/auth/login']);
      }

      if (expectedRoles.length === 0 || expectedRoles.includes(user.role)) {
        return true;
      }

      console.warn('RoleGuard: Role mismatch, redirecting to home dashboard');
      if (user.role === 'admin') return router.createUrlTree(['/admin']);
      if (user.role === 'agent-center') return router.createUrlTree(['/center']);
      if (user.role === 'agent-hospital') return router.createUrlTree(['/hospital']);
      return router.createUrlTree(['/donor']);
    })
  );
};
