import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../shared/material.module';
import { AdminService } from '../../core/services/admin.service';
import { User } from '../../core/models/user.model';
import { Observable, of, startWith } from 'rxjs';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, MaterialModule],
  template: `
    <div class="container animate-in" *ngIf="stats$ | async as stats; else loading">
      <header class="dashboard-header">
        <div>
          <h1>Tableau de Bord <span class="text-gradient">Admin</span></h1>
          <p class="subtitle">Gestion du Centre de Transfusion de Bukavu</p>
        </div>
        <div class="header-actions">
          <button mat-button color="primary" routerLink="/donor/appointment">
            <mat-icon>calendar_today</mat-icon> PRENDRE RDV
          </button>
          <button mat-raised-button color="accent">
            <mat-icon>download</mat-icon> RAPPORT
          </button>
        </div>
      </header>
      
      <!-- Stats Cards -->
      <div class="stats-grid">
        <mat-card class="glass-card stat-card">
          <div class="stat-icon red"><mat-icon>volunteer_activism</mat-icon></div>
          <div class="stat-info">
             <h3>Total Donneurs</h3>
             <p class="stat-value">{{ stats.donors }}</p>
             <span class="trend up">↗ Actif</span>
          </div>
        </mat-card>

        <mat-card class="glass-card stat-card">
          <div class="stat-icon blue"><mat-icon>bloodtype</mat-icon></div>
          <div class="stat-info">
             <h3>Total Dons</h3>
             <p class="stat-value">{{ stats.donations }}</p>
             <span class="trend up">↗ Global</span>
          </div>
        </mat-card>

        <mat-card class="glass-card stat-card">
          <div class="stat-icon orange"><mat-icon>account_balance</mat-icon></div>
          <div class="stat-info">
             <h3>Total Centres</h3>
             <p class="stat-value">{{ stats.centers }}</p>
             <span class="trend">En service</span>
          </div>
        </mat-card>

        <mat-card class="glass-card stat-card">
          <div class="stat-icon green"><mat-icon>local_hospital</mat-icon></div>
          <div class="stat-info">
             <h3>Total Hôpitaux</h3>
             <p class="stat-value">{{ stats.hospitals }}</p>
             <span class="trend">Partenaires</span>
          </div>
        </mat-card>
      </div>

      <!-- Recent Activity Table -->
      <mat-card class="glass-card table-card">
        <mat-card-header>
           <mat-card-title>Activités Récentes</mat-card-title>
        </mat-card-header>
        
        <mat-card-content>
          <table mat-table [dataSource]="recentActivity" class="full-width-table">
            <ng-container matColumnDef="donor">
              <th mat-header-cell *matHeaderCellDef> Donneur </th>
              <td mat-cell *matCellDef="let d"> 
                <div class="user-cell">
                   <div class="avatar-sm">{{ d.donor.charAt(0) }}</div>
                   <div>
                      <span class="name">{{ d.donor }}</span>
                      <small>ID: {{ d.id }}</small>
                   </div>
                </div>
              </td>
            </ng-container>

            <ng-container matColumnDef="date">
              <th mat-header-cell *matHeaderCellDef> Date </th>
              <td mat-cell *matCellDef="let d"> {{ d.date }} </td>
            </ng-container>

            <ng-container matColumnDef="type">
              <th mat-header-cell *matHeaderCellDef> Groupe </th>
              <td mat-cell *matCellDef="let d"> <span class="blood-badge">{{ d.type }}</span> </td>
            </ng-container>

            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef> Statut </th>
              <td mat-cell *matCellDef="let d"> 
                <span class="status-chip" [ngClass]="d.status">{{ d.status | uppercase }}</span>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="['donor', 'date', 'type', 'status']"></tr>
            <tr mat-row *matRowDef="let row; columns: ['donor', 'date', 'type', 'status'];"></tr>
          </table>
        </mat-card-content>
      </mat-card>
    </div>

    <ng-template #loading>
       <div class="loading-container">
          <mat-spinner diameter="40"></mat-spinner>
          <p>Chargement des statistiques...</p>
       </div>
    </ng-template>
  `,
  styles: [`
    .dashboard-header { display: flex; justify-content: space-between; align-items: start; margin-bottom: 30px; }
    .header-actions { display: flex; gap: 10px; align-items: center; }
    .subtitle { color: var(--text-light); margin: 0; }
    
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin-bottom: 30px; }
    .stat-card { padding: 20px; display: flex; flex-direction: row; align-items: center; gap: 20px; }
    
    .stat-icon { width: 50px; height: 50px; border-radius: 12px; display: flex; align-items: center; justify-content: center; }
    .stat-icon.red { background: rgba(231, 76, 60, 0.1); color: #e74c3c; }
    .stat-icon.blue { background: rgba(52, 152, 219, 0.1); color: #3498db; }
    .stat-icon.orange { background: rgba(243, 156, 18, 0.1); color: #f39c12; }
    .stat-icon.green { background: rgba(46, 204, 113, 0.1); color: #2ecc71; }
    
    .stat-info h3 { font-size: 0.85rem; color: var(--text-light); margin: 0; text-transform: uppercase; }
    .stat-value { font-size: 1.5rem; font-weight: 800; margin: 5px 0; }
    .trend { font-size: 0.75rem; font-weight: bold; }
    .trend.up { color: #2ecc71; }
    .trend.down { color: #e74c3c; }

    .full-width-table { width: 100%; }
    .user-cell { display: flex; align-items: center; gap: 10px; }
    .avatar-sm { width: 32px; height: 32px; border-radius: 50%; background: #eee; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 0.8rem; }
    .name { font-weight: 600; display: block; }
    .user-cell small { font-size: 0.7rem; color: var(--text-light); }
    
    .blood-badge { background: #f5f5f5; padding: 4px 8px; border-radius: 6px; font-weight: bold; font-size: 0.8rem; }
    .status-chip { padding: 4px 10px; border-radius: 12px; font-size: 0.65rem; font-weight: bold; }
    .status-chip.verified { background: #e8f5e9; color: #2e7d32; }
    .status-chip.pending { background: #fff3e0; color: #ef6c00; }
  `]
})
export class AdminDashboardComponent {
  private adminService = inject(AdminService);
  
  stats$: Observable<{
    donors: number;
    donations: number;
    centers: number;
    hospitals: number;
  }> = this.adminService.getDashboardStats().pipe(
    startWith({ donors: 0, donations: 0, centers: 0, hospitals: 0 })
  );

  recentActivity = [
    { donor: 'Jean Dupont', id: 'MOP-123', date: 'Aujourd\'hui', type: 'A+', status: 'verified' },
    { donor: 'Marie Curie', id: 'MOP-456', date: 'Hier', type: 'O-', status: 'pending' },
    { donor: 'Luc Sossa', id: 'MOP-789', date: '2 fév', type: 'B+', status: 'verified' }
  ];
}
