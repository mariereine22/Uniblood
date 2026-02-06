import { Injectable, inject, EnvironmentInjector, runInInjectionContext, PLATFORM_ID } from '@angular/core';
import { Auth, authState, signInWithEmailAndPassword, signOut, User, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, createUserWithEmailAndPassword } from '@angular/fire/auth';
import { Observable, from, of, timer, throwError } from 'rxjs';
import { switchMap, map, take, shareReplay, filter, timeout, finalize, startWith, catchError, tap } from 'rxjs/operators';
import { FirestoreService } from './firestore.service';
import { User as AppUser } from '../models/user.model';
import { isPlatformBrowser } from '@angular/common';

export interface AuthState {
  profile: AppUser | null;
  loading: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private auth: Auth = inject(Auth);
  private firestoreService: FirestoreService = inject(FirestoreService);
  private injector = inject(EnvironmentInjector);
  private platformId = inject(PLATFORM_ID);

  user$: Observable<AuthState>;

  constructor() {
    this.user$ = runInInjectionContext(this.injector, () => {
      const authBase$ = authState(this.auth);
      // On server, authState MUST be a one-time thing to allow stability
      const stableAuth$ = isPlatformBrowser(this.platformId) ? authBase$ : authBase$.pipe(take(1));

      return stableAuth$.pipe(
        switchMap(user => {
          console.log('AuthService: User state changed:', user ? `UID: ${user.uid}` : 'Anonymous');
          if (user) {
            let profile$ = this.firestoreService.getDocument<AppUser>('users', user.uid);
            
            // Critical for SSR stabilization
            if (!isPlatformBrowser(this.platformId)) {
              profile$ = profile$.pipe(take(1));
            }

            return profile$.pipe(
              timeout(10000), // Increased to 10s for slower connections
              map(profile => ({ profile: profile ?? null, loading: false } as AuthState)),
              catchError(err => {
                if (err.name === 'TimeoutError') {
                  console.warn('AuthService: Profile fetch timed out, will use fallback.');
                } else {
                  console.error('AuthService: Profile fetch error:', err);
                }
                // Fallback will be handled by the switchMap below if needed, 
                // but let's emit a state to at least stop the loading spinner
                return of({ profile: null, loading: false } as AuthState);
              }),
              switchMap(state => {
                // FALLBACK: If profile is missing in browser, wait a bit then check again or provide default
                if (!state.profile && isPlatformBrowser(this.platformId)) {
                  // If we timed out or have no profile, we provide a virtual one
                  console.warn('AuthService: Profile missing or timed out, providing virtual donor.');
                  const virtual: AppUser = {
                    uid: user.uid,
                    email: user.email || '',
                    displayName: user.displayName || user.email?.split('@')[0] || 'Utilisateur',
                    role: 'donor',
                    createdAt: new Date()
                  };
                  return of({ profile: virtual, loading: false } as AuthState);
                }
                return of(state);
              })
            );
          }
          return of({ profile: null, loading: false } as AuthState);
        }),
        startWith({ profile: null, loading: true } as AuthState),
        shareReplay(1)
      );
    });
  }

  login(email: string, password: string): Observable<User> {
    console.log('AuthService: login attempt for', email);
    return from(signInWithEmailAndPassword(this.auth, email, password)).pipe(
      map(credential => credential.user),
      tap(user => {
        // Run profile check in background - don't block the return
        runInInjectionContext(this.injector, () => {
          this.firestoreService.getDocumentOnce<AppUser>('users', user.uid).subscribe(doc => {
            if (!doc) {
              const newUser: AppUser = {
                uid: user.uid,
                email: email,
                displayName: email.split('@')[0],
                role: email === 'admin@uniblood.com' ? 'admin' : 
                      email === 'center@uniblood.com' ? 'agent-center' :
                      email === 'hospital@uniblood.com' ? 'agent-hospital' : 'donor',
                createdAt: new Date()
              };
              this.firestoreService.setDocument('users', user.uid, newUser).subscribe();
            }
          });
        });
      }),
      catchError(err => {
        console.error('AuthService: login error', err.code, err.message);
        throw err;
      })
    );
  }

  register(email: string, password: string): Observable<User> {
    console.log('AuthService: registration attempt for', email);
    return from(createUserWithEmailAndPassword(this.auth, email, password)).pipe(
      map(credential => credential.user),
      tap(user => {
        runInInjectionContext(this.injector, () => {
          const newUser: AppUser = {
            uid: user.uid,
            email: email,
            displayName: email.split('@')[0],
            role: email === 'admin@uniblood.com' ? 'admin' : 
                  email === 'center@uniblood.com' ? 'agent-center' :
                  email === 'hospital@uniblood.com' ? 'agent-hospital' : 'donor',
            createdAt: new Date()
          };
          this.firestoreService.setDocument('users', user.uid, newUser).subscribe();
        });
      }),
      catchError(err => {
        console.error('AuthService: registration error', err.code, err.message);
        throw err;
      })
    );
  }

  loginWithGoogle(): Observable<void> {
    const provider = new GoogleAuthProvider();
    console.log('AuthService: signInWithRedirect starting...');
    return from(signInWithRedirect(this.auth, provider)).pipe(
      catchError(err => {
        console.error('AuthService: Redirect error', err);
        return throwError(() => err);
      })
    );
  }

  loginWithGooglePopup(): Observable<User> {
    const provider = new GoogleAuthProvider();
    console.log('AuthService: signInWithPopup starting...');
    return from(signInWithPopup(this.auth, provider)).pipe(
      switchMap(result => this.handleUserCredential(result).pipe(map(() => result.user))),
      catchError(err => {
        console.error('AuthService: Popup error', err);
        return throwError(() => err);
      })
    );
  }

  handleGoogleRedirect(): Observable<User | null> {
    return from(getRedirectResult(this.auth)).pipe(
      switchMap(userCredential => {
        if (!userCredential) return of(null);
        return this.handleUserCredential(userCredential).pipe(map(() => userCredential.user));
      }),
      catchError(err => {
        console.error('AuthService: handleGoogleRedirect error', err);
        return throwError(() => err);
      })
    );
  }

  private handleUserCredential(userCredential: any): Observable<void> {
    return runInInjectionContext(this.injector, () => {
      const user = userCredential.user;
      console.log('AuthService: Processing credential for', user.uid);
      return this.firestoreService.getDocumentOnce<AppUser>('users', user.uid).pipe(
        switchMap(userDoc => {
          if (!userDoc) {
            const newUser: AppUser = {
              uid: user.uid,
              email: user.email || '',
              displayName: user.displayName || 'Donneur',
              role: 'donor',
              createdAt: new Date()
            };
            return this.firestoreService.setDocument('users', user.uid, newUser);
          }
          return of(void 0);
        })
      );
    });
  }

  logout(): Observable<void> {
    return from(signOut(this.auth));
  }
}
