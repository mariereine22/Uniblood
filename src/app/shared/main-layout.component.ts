import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterModule } from '@angular/router';
import { NavbarComponent } from './navbar.component';
import { MaterialModule } from './material.module';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, NavbarComponent, MaterialModule, RouterModule],
  template: `
    <mat-sidenav-container class="sidenav-container">
      <mat-sidenav #sidenav mode="side" opened class="sidenav glass-card" *ngIf="user$ | async as state">
        <div class="sidebar-header" *ngIf="state.profile as user">
           <div class="logo-box">
             <mat-icon>bloodtype</mat-icon>
             <span>UniBlood</span>
           </div>
           <p class="role-badge">{{ user.role | uppercase }}</p>
        </div>
        
        <mat-nav-list *ngIf="user$ | async as state">
          <ng-container *ngIf="state.profile as user">
            <!-- ADMIN MENU -->
            <ng-container *ngIf="user.role === 'admin'">
              <div class="menu-group">ADMINISTRATION</div>
              <a mat-list-item routerLink="/admin" routerLinkActive="active-link">
                <mat-icon matListItemIcon>dashboard</mat-icon>
                <span matListItemTitle>Dashboard</span>
              </a>
              <a mat-list-item routerLink="/admin/donors" routerLinkActive="active-link">
                <mat-icon matListItemIcon>people</mat-icon>
                <span matListItemTitle>Donneurs</span>
              </a>
              <a mat-list-item routerLink="/admin/centers" routerLinkActive="active-link">
                <mat-icon matListItemIcon>account_balance</mat-icon>
                <span matListItemTitle>Centres</span>
              </a>
              <a mat-list-item routerLink="/admin/hospitals" routerLinkActive="active-link">
                <mat-icon matListItemIcon>local_hospital</mat-icon>
                <span matListItemTitle>Hôpitaux</span>
              </a>
               <a mat-list-item routerLink="/admin/agents" routerLinkActive="active-link">
                <mat-icon matListItemIcon>badge</mat-icon>
                <span matListItemTitle>Agents</span>
              </a>
            </ng-container>

            <!-- DONOR MENU -->
            <ng-container *ngIf="user.role === 'donor' || user.role === 'admin'">
              <div class="menu-group">DONNEUR</div>
              <a mat-list-item routerLink="/donor" [routerLinkActiveOptions]="{exact: true}" routerLinkActive="active-link">
                <mat-icon matListItemIcon>volunteer_activism</mat-icon>
                <span matListItemTitle>Mon Espace</span>
              </a>
              <a mat-list-item routerLink="/donor/appointment" routerLinkActive="active-link">
                <mat-icon matListItemIcon>calendar_today</mat-icon>
                <span matListItemTitle>Prendre RDV</span>
              </a>
              <!-- More donor links will be added -->
            </ng-container>

            <!-- CENTER MENU -->
            <ng-container *ngIf="user.role === 'agent-center'">
              <div class="menu-group">CENTRE</div>
              <a mat-list-item routerLink="/center" [routerLinkActiveOptions]="{exact: true}" routerLinkActive="active-link">
                <mat-icon matListItemIcon>dashboard</mat-icon>
                <span matListItemTitle>Dashboard</span>
              </a>
              <a mat-list-item routerLink="/center/search" routerLinkActive="active-link">
                <mat-icon matListItemIcon>person_search</mat-icon>
                <span matListItemTitle>Rechercher</span>
              </a>
            </ng-container>

            <!-- HOSPITAL MENU -->
            <ng-container *ngIf="user.role === 'agent-hospital'">
              <div class="menu-group">HÔPITAL</div>
              <a mat-list-item routerLink="/hospital" [routerLinkActiveOptions]="{exact: true}" routerLinkActive="active-link">
                <mat-icon matListItemIcon>dashboard</mat-icon>
                <span matListItemTitle>Dashboard</span>
              </a>
              <a mat-list-item routerLink="/hospital/scan" routerLinkActive="active-link">
                <mat-icon matListItemIcon>qr_code_scanner</mat-icon>
                <span matListItemTitle>Scanner QR</span>
              </a>
            </ng-container>
            
            <mat-divider></mat-divider>
            
            <a mat-list-item routerLink="/profile" routerLinkActive="active-link">
              <mat-icon matListItemIcon>person</mat-icon>
              <span matListItemTitle>Mon Profil</span>
            </a>
          </ng-container>
        </mat-nav-list>
      </mat-sidenav>

      <mat-sidenav-content>
        <app-navbar></app-navbar>
        <main class="content-area">
          <router-outlet></router-outlet>
        </main>
        <footer class="footer">
          <p>&copy; 2026 UniBlood Bukavu. <small>Propulsé par MOSIP Digital Identity</small></p>
        </footer>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: [`
    .sidenav-container { height: 100vh; }
    .sidenav { width: 260px; border-right: 1px solid rgba(0,0,0,0.05); }
    
    .sidebar-header { padding: 25px; text-align: center; }
    .logo-box { display: flex; align-items: center; justify-content: center; gap: 10px; color: var(--primary-color); font-weight: 800; font-size: 1.4rem; margin-bottom: 5px; }
    .role-badge { font-size: 0.65rem; background: #eee; padding: 2px 8px; border-radius: 10px; display: inline-block; font-weight: bold; color: #666; }
    
    .menu-group { padding: 20px 25px 5px; font-size: 0.7rem; font-weight: 800; color: #999; letter-spacing: 1px; }
    .active-link { background: rgba(231, 76, 60, 0.08); color: var(--primary-color) !important; border-right: 4px solid var(--primary-color); }
    
    .content-area { min-height: calc(100vh - 120px); }
    .footer { text-align: center; padding: 20px; color: var(--text-light); font-size: 0.8rem; border-top: 1px solid #f0f0f0; }
  `]
})
export class MainLayoutComponent {
  private authService = inject(AuthService);
  user$ = this.authService.user$;
}
