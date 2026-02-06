import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { map, take, filter } from 'rxjs/operators';
import { of } from 'rxjs';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const platformId = inject(PLATFORM_ID);

  if (!isPlatformBrowser(platformId)) {
    return of(true); // Allow hydration to proceed to client
  }

  return authService.user$.pipe(
    filter(state => !state.loading),
    take(1),
    map(state => {
      console.log('AuthGuard: Assessment:', { hasProfile: !!state.profile, loading: state.loading });
      if (state.profile) {
        return true;
      }
      
      // If we are NOT loading and have NO profile, we check if we should wait or redirect.
      // But since we already filtered out !loading, if we are here and no profile,
      // it means the fetch finished and returned nothing.
      console.warn('AuthGuard: No profile found, redirecting to /auth');
      return router.createUrlTree(['/auth']);
    })
  );
};
