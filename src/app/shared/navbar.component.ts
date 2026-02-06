import { Component, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { Observable } from 'rxjs';
import { User } from '../core/models/user.model';

import { MaterialModule } from './material.module';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule, MaterialModule],
  template: `
    <mat-toolbar color="primary" class="navbar-mat">
      <span class="spacer"></span>

      <div class="nav-links" *ngIf="user$ | async as state">
        <ng-container *ngIf="!state.loading && state.profile as user">
          <div class="user-greeting">Bonjour, <strong>{{ user.displayName || 'Utilisateur' }}</strong></div>

          <button mat-icon-button [matMenuTriggerFor]="userMenu">
            <mat-icon>account_circle</mat-icon>
          </button>
          
          <mat-menu #userMenu="matMenu">
            <div class="menu-header">
              <strong>{{ user.displayName }}</strong>
              <small>{{ user.email }}</small>
            </div>
            <mat-divider></mat-divider>
            <button mat-menu-item routerLink="/profile">
              <mat-icon>settings</mat-icon>
              <span>Mon Profil</span>
            </button>
            <button mat-menu-item (click)="logout()">
              <mat-icon>logout</mat-icon>
              <span>Déconnexion</span>
            </button>
          </mat-menu>
        </ng-container>
      </div>

      <button mat-icon-button (click)="toggleTheme()">
        <mat-icon>{{ isDarkMode ? 'light_mode' : 'dark_mode' }}</mat-icon>
      </button>
    </mat-toolbar>
  `,
  styles: [`
    .navbar-mat { background: transparent !important; color: var(--text-main); box-shadow: none !important; }
    .spacer { flex: 1 1 auto; }
    .nav-links { display: flex; align-items: center; gap: 15px; }
    .user-greeting { font-size: 0.9rem; color: var(--text-light); }
    .menu-header { padding: 15px; display: flex; flex-direction: column; }
    .menu-header small { color: gray; font-size: 0.8rem; }
  `]
})
export class NavbarComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  user$ = this.authService.user$;
  
  isMenuOpen = false;
  isDarkMode = false;
  private platformId = inject(PLATFORM_ID);

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      this.isDarkMode = localStorage.getItem('theme') === 'dark';
      this.applyTheme();
    }
  }

  toggleTheme() {
    this.isDarkMode = !this.isDarkMode;
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('theme', this.isDarkMode ? 'dark' : 'light');
    }
    this.applyTheme();
  }

  private applyTheme() {
    if (this.isDarkMode) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }

  logout() {
    this.authService.logout().subscribe(() => {
      this.router.navigate(['/auth/login']);
    });
  }
}

