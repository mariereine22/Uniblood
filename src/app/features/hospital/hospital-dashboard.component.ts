import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../shared/material.module';
import { RouterModule } from '@angular/router';
import { of } from 'rxjs';

@Component({
  selector: 'app-hospital-dashboard',
  standalone: true,
  imports: [CommonModule, MaterialModule, RouterModule],
  template: `
    <div class="container animate-in">
       <header class="page-header">
         <div>
           <h1>Espace <span class="text-gradient">Médical / Hôpital</span></h1>
           <p class="subtitle">Vérification des avantages donneurs</p>
         </div>
         <button mat-raised-button color="accent" routerLink="/hospital/scan">
           <mat-icon>qr_code_scanner</mat-icon> NOUVEAU SCAN
         </button>
       </header>

       <div class="stats-grid">
         <mat-card class="glass-card stat-card">
           <div class="stat-info">
             <small>Vérifications Jour</small>
             <p class="val">18</p>
           </div>
         </mat-card>
         <mat-card class="glass-card stat-card">
           <div class="stat-info">
             <small>Avantages Accordés</small>
             <p class="val success">15</p>
           </div>
         </mat-card>
         <mat-card class="glass-card stat-card">
           <div class="stat-info">
             <small>Refusés/Expirés</small>
             <p class="val error">3</p>
           </div>
         </mat-card>
       </div>

       <mat-card class="glass-card table-card">
         <mat-card-header><mat-card-title>Historique des Vérifications</mat-card-title></mat-card-header>
         <mat-card-content>
            <table mat-table [dataSource]="recentScans$" class="full-width-table">
               <tr mat-header-row *matHeaderRowDef="columns"></tr>
               <tr mat-row *matRowDef="let row; columns: columns;"></tr>
               
               <ng-container matColumnDef="date">
                 <th mat-header-cell *matHeaderCellDef>Date</th>
                 <td mat-cell *matCellDef="let s">{{ s.date }}</td>
               </ng-container>
               <ng-container matColumnDef="donor">
                 <th mat-header-cell *matHeaderCellDef>Donneur</th>
                 <td mat-cell *matCellDef="let s">{{ s.donor }}</td>
               </ng-container>
               <ng-container matColumnDef="result">
                 <th mat-header-cell *matHeaderCellDef>Résultat</th>
                 <td mat-cell *matCellDef="let s">
                    <mat-chip [style.background-color]="s.valid ? '#e8f5e9' : '#ffebee'"
                              [style.color]="s.valid ? '#2e7d32' : '#c62828'">
                       {{ s.valid ? 'VALIDE' : 'INVALIDE' }}
                    </mat-chip>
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
    .val { font-size: 2rem; font-weight: 800; margin: 5px 0; }
    .val.success { color: #2e7d32; }
    .val.error { color: #c62828; }
    .full-width-table { width: 100%; }
  `]
})
export class HospitalDashboardComponent {
  columns = ['date', 'donor', 'result'];
  recentScans$ = of([
    { date: 'Aujourd\'hui 10:30', donor: 'John Doe', valid: true },
    { date: 'Hier 16:45', donor: 'Alice Smith', valid: true },
    { date: 'Hier 11:15', donor: 'Inconnu', valid: false }
  ]);
}
