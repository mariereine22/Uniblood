import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../shared/material.module';
import { RouterModule } from '@angular/router';
import { of, switchMap, map } from 'rxjs';
import { CenterService } from '../../core/services/center.service';
import { AuthService } from '../../core/services/auth.service';
import { Agent } from '../../core/models/user.model';

@Component({
  selector: 'app-center-dashboard',
  standalone: true,
  imports: [CommonModule, MaterialModule, RouterModule],
  template: `
    <div class="container animate-in">
       <header class="page-header">
         <div>
           <h1>Tableau de Bord <span class="text-gradient">Agent Centre</span></h1>
           <p class="subtitle">Centre de Transfusion UCB - Bukavu</p>
         </div>
         <button mat-raised-button color="primary" routerLink="/center-search">
           <mat-icon>person_search</mat-icon> RECHERCHER DONNEUR
         </button>
       </header>

       <div class="stats-grid" *ngIf="vm$ | async as vm">
         <mat-card class="glass-card stat-card">
           <div class="stat-info">
             <small>Dons Aujourd'hui</small>
             <p class="val">{{ vm.stats.todayCount }}</p>
           </div>
         </mat-card>
         <mat-card class="glass-card stat-card">
           <div class="stat-info">
             <small>Dons Semaine</small>
             <p class="val">{{ vm.stats.weekCount }}</p>
           </div>
         </mat-card>
         <mat-card class="glass-card stat-card">
           <div class="stat-info">
             <small>Total Donneurs</small>
             <p class="val">{{ vm.stats.totalDonors }}</p>
           </div>
         </mat-card>
       </div>

       <mat-card class="glass-card table-card">
         <mat-card-header><mat-card-title>Derniers Dons Enregistrés</mat-card-title></mat-card-header>
         <mat-card-content>
            <table mat-table [dataSource]="recentDonations$" class="full-width-table">
               <tr mat-header-row *matHeaderRowDef="columns"></tr>
               <tr mat-row *matRowDef="let row; columns: columns;"></tr>
               
               <ng-container matColumnDef="donor">
                 <th mat-header-cell *matHeaderCellDef>Donneur</th>
                 <td mat-cell *matCellDef="let d">{{ d.donorName }}</td>
               </ng-container>
               <ng-container matColumnDef="time">
                 <th mat-header-cell *matHeaderCellDef>Heure</th>
                 <td mat-cell *matCellDef="let d">{{ d.time }}</td>
               </ng-container>
               <ng-container matColumnDef="proof">
                 <th mat-header-cell *matHeaderCellDef>Preuve</th>
                 <td mat-cell *matCellDef="let d">
                    <mat-chip class="proof-chip">GÉNÉRÉE</mat-chip>
                 </td>
               </ng-container>
            </table>
         </mat-card-content>
       </mat-card>
    </div>
  `,
  styles: [`
    .container { padding: 30px; }
    .page-header { display: flex; justify-content: space-between; align-items: start; margin-bottom: 30px; }
    .subtitle { color: var(--text-light); }
    .stats-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 30px; }
    .stat-card { text-align: center; padding: 20px; }
    .stat-card .val { font-size: 2rem; font-weight: 800; color: var(--primary-color); margin: 5px 0; }
    .full-width-table { width: 100%; }
    .proof-chip { background: #e8f5e9; color: #2e7d32; font-size: 0.7rem; font-weight: bold; }
  `]
})
export class CenterDashboardComponent {
  private centerService = inject(CenterService);
  private authService = inject(AuthService);

  columns = ['donor', 'time', 'proof'];

  vm$ = this.authService.user$.pipe(
    switchMap(state => {
      const agent = state.profile as Agent;
      const centerId = agent?.centerId || 'default-center';
      
      return this.centerService.getCenterStats(centerId).pipe(
        map(stats => ({
          stats,
          recentDonations: [] // We could add a getRecentDonations call here too
        }))
      );
    })
  );

  recentDonations$ = this.authService.user$.pipe(
    switchMap(state => {
       const agent = state.profile as Agent;
       const centerId = agent?.centerId || 'default-center';
       return this.centerService.getRecentDonations(centerId).pipe(
         map(dons => dons.map(d => ({
           donorName: 'Donneur ' + d.donorId.substring(0, 5),
           time: (d.date as any).toDate ? (d.date as any).toDate().toLocaleTimeString() : new Date(d.date).toLocaleTimeString(),
           proof: true
         })))
       );
    })
  );
}
