import { Component, inject, PLATFORM_ID, OnInit } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { switchMap, filter, take, timeout, finalize, catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { MaterialModule } from '../../shared/material.module';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, MaterialModule],
  template: `
    <div class="login-wrapper">
      <div class="glass-card login-container animate-in">
        <div class="brand-header">
           <div class="logo-sphere">🚀</div>
           <h2>UniBlood</h2>
           <p class="subtitle">Identité Numérique pour Donneurs de Sang<br><small>Universités de Bukavu</small></p>
        </div>
        
        <div *ngIf="errorMessage" class="error-message">
          <mat-icon inline>error</mat-icon> {{ errorMessage }}
        </div>

        <form (ngSubmit)="login()">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Adresse Email</mat-label>
            <input matInput type="email" [(ngModel)]="email" name="email" required placeholder="votre@email.edu">
            <mat-icon matPrefix>email</mat-icon>
          </mat-form-field>
          
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Mot de passe</mat-label>
            <input matInput [type]="showPassword ? 'text' : 'password'" [(ngModel)]="password" name="password" required>
            <mat-icon matPrefix>lock</mat-icon>
            <button mat-icon-button matSuffix (click)="showPassword = !showPassword" type="button">
              <mat-icon>{{ showPassword ? 'visibility' : 'visibility_off' }}</mat-icon>
            </button>
          </mat-form-field>

          <button mat-raised-button color="primary" class="full-width btn-lg" type="submit" [disabled]="!email || !password || isEmailLoading || isGoogleLoading">
            {{ isEmailLoading ? 'Connexion...' : "ACCÉDER À L'APPLICATION" }}
          </button>
          
          <div class="divider"><span>OU</span></div>

          <button mat-stroked-button class="full-width btn-google" type="button" (click)="loginWithGoogle()" [disabled]="isEmailLoading || isGoogleLoading">
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" style="width: 20px; margin-right: 10px;">
            <span>{{ isGoogleLoading ? 'Chargement...' : 'Continuer avec Google' }}</span>
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      min-height: 100vh;
    }

    .login-wrapper {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      padding: 20px;
    }

    .login-container {
      width: 100%;
      max-width: 400px;
      padding: 40px;
      text-align: center;
    }

    .brand-header {
      margin-bottom: 30px;
    }

    .logo-sphere {
      width: 60px;
      height: 60px;
      background: var(--bg-surface);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.8rem;
      margin: 0 auto 15px;
      box-shadow: var(--shadow-sm);
    }

    h2 {
      color: var(--text-main);
      margin: 0;
      font-weight: 800;
      letter-spacing: -0.5px;
    }

    .subtitle {
      color: var(--text-light);
      margin-top: 5px;
      font-size: 0.85rem;
      line-height: 1.4;
    }

    .full-width {
      width: 100%;
      margin-bottom: 10px;
    }
    
    .btn-lg {
      padding: 6px 16px; 
      font-size: 1rem;
      height: 48px;
    }

    .divider {
      margin: 20px 0;
      position: relative;
    }
    
    .divider::before {
      content: '';
      position: absolute;
      top: 50%;
      left: 0;
      right: 0;
      height: 1px;
      background: var(--glass-border);
    }

    .divider span {
      background: var(--bg-surface); /* Assuming light mode default, might need adjustment for dark mode if card is transparent */
      padding: 0 10px;
      color: var(--text-light);
      font-size: 0.75rem;
      font-weight: 700;
      position: relative;
    }
    
    /* Improved error message style */
    .error-message {
      display: flex;
      align-items: center;
      gap: 10px;
      background: #ffebee;
      color: #c62828;
      padding: 10px;
      border-radius: 4px;
      margin-bottom: 20px;
      font-size: 0.85rem;
      text-align: left;
    }

    .btn-google {
      border-color: var(--glass-border) !important;
      color: var(--text-main) !important;
      background: white; /* clearer for google button */
    }

  `]
})
export class LoginComponent implements OnInit {
  email = '';
  password = '';
  isEmailLoading = false;
  isGoogleLoading = false;
  errorMessage = '';
  showPassword = false;
  
  private authService = inject(AuthService);
  private router = inject(Router);
  private platformId = inject(PLATFORM_ID);

  constructor() {
    console.log('LoginComponent: Initialized');
  }

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.isGoogleLoading = true;
      this.authService.handleGoogleRedirect().pipe(
        finalize(() => this.isGoogleLoading = false)
      ).subscribe({
        next: (user) => {
          console.log('LoginComponent: Redirect handled');
          this.checkAuthAndNavigate(user);
        },
        error: (err) => {
          console.error('LoginComponent: Redirect error', err);
          this.errorMessage = 'Erreur lors de la connexion Google : ' + (err.code || 'Inconnue');
        }
      });
    }
  }

  private checkAuthAndNavigate(firebaseUser?: any) {
    if (!isPlatformBrowser(this.platformId)) return;
    
    if (firebaseUser) {
      const email = firebaseUser.email || '';
      if (email === 'admin@uniblood.com') {
        this.router.navigate(['/admin']);
        return;
      }
      this.router.navigate(['/donor']);
      return;
    }

    this.authService.user$.pipe(
      filter(state => !state.loading && !!state.profile),
      take(1),
      timeout(15000)
    ).subscribe({
      next: (state) => {
        const user = state.profile!;
        if (user.role === 'admin') this.router.navigate(['/admin']);
        else if (user.role === 'agent-center') this.router.navigate(['/center']);
        else if (user.role === 'agent-hospital') this.router.navigate(['/hospital']);
        else this.router.navigate(['/donor']);
      },
      error: (err) => {
        console.error('LoginComponent: Navigation error', err);
        // Fallback
        this.router.navigate(['/donor']);
      }
    });
  }

  login() {
    if (!this.email || !this.password) return;

    this.isEmailLoading = true;
    this.errorMessage = '';
    
    this.authService.login(this.email, this.password).subscribe({
      next: (user) => this.checkAuthAndNavigate(user),
      error: (err) => {
        // Auto-signup logic preserved
        if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found') {
           this.authService.register(this.email, this.password).pipe(
             finalize(() => this.isEmailLoading = false)
           ).subscribe({
             next: (user) => this.checkAuthAndNavigate(user),
             error: (regErr) => {
               this.errorMessage = this.mapError(regErr);
             }
           });
        } else {
           this.isEmailLoading = false;
           this.errorMessage = this.mapError(err);
        }
      }
    });
  }

  loginWithGoogle() {
    this.isGoogleLoading = true;
    this.errorMessage = '';
    // Redirect flow
    this.authService.loginWithGoogle().subscribe({
      error: () => {
        // Fallback to popup
        this.authService.loginWithGooglePopup().subscribe({
          next: (user) => this.checkAuthAndNavigate(user),
          error: (err) => {
             this.isGoogleLoading = false;
             this.errorMessage = this.mapError(err);
          }
        });
      }
    });
  }

  private mapError(err: any): string {
    if (err.code === 'auth/invalid-email') return 'Email invalide.';
    if (err.code === 'auth/wrong-password') return 'Mot de passe incorrect.';
    if (err.code === 'auth/email-already-in-use') return 'Email déjà utilisé.';
    if (err.code === 'auth/weak-password') return 'Mot de passe trop court.';
    return 'Erreur authentification.';
  }
}

