import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../shared/material.module';
import { AdminService } from '../../core/services/admin.service';
import { Donor } from '../../core/models/user.model';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-donor-list',
  standalone: true,
  imports: [CommonModule, MaterialModule],
  template: `
    <div class="container animate-in">
      <header class="page-header">
        <h1>Gestion des <span class="text-gradient">Donneurs</span></h1>
        <button mat-raised-button color="primary">
          <mat-icon>person_add</mat-icon> AJOUTER
        </button>
      </header>

      <mat-card class="glass-card table-card">
        <mat-card-content>
          <table mat-table [dataSource]="(donors$ | async) || []" class="full-width-table">
            <ng-container matColumnDef="name">
              <th mat-header-cell *matHeaderCellDef>Nom complet</th>
              <td mat-cell *matCellDef="let d">{{ d.displayName }}</td>
            </ng-container>

            <ng-container matColumnDef="email">
              <th mat-header-cell *matHeaderCellDef>Email</th>
              <td mat-cell *matCellDef="let d">{{ d.email }}</td>
            </ng-container>

            <ng-container matColumnDef="mosipId">
              <th mat-header-cell *matHeaderCellDef>MOSIP ID</th>
              <td mat-cell *matCellDef="let d"><code>{{ d.mosipId || 'N/A' }}</code></td>
            </ng-container>

            <ng-container matColumnDef="university">
              <th mat-header-cell *matHeaderCellDef>Université</th>
              <td mat-cell *matCellDef="let d">{{ d.university || 'Externe' }}</td>
            </ng-container>

            <ng-container matColumnDef="status">
              <th mat-header-cell *matHeaderCellDef>Statut</th>
              <td mat-cell *matCellDef="let d">
                <span class="status-chip active">Actif</span>
              </td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef>Actions</th>
              <td mat-cell *matCellDef="let d">
                <button mat-icon-button color="primary" matTooltip="Voir détails">
                  <mat-icon>visibility</mat-icon>
                </button>
                <button mat-icon-button color="warn" matTooltip="Désactiver">
                  <mat-icon>block</mat-icon>
                </button>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
            <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
          </table>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .container { padding: 30px; }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px; }
    .full-width-table { width: 100%; }
    .status-chip { padding: 4px 10px; border-radius: 12px; font-size: 0.75rem; font-weight: bold; }
    .status-chip.active { background: #e8f5e9; color: #2e7d32; }
  `]
})
export class DonorListComponent {
  private adminService = inject(AdminService);
  displayedColumns = ['name', 'email', 'mosipId', 'university', 'status', 'actions'];
  donors$: Observable<Donor[]> = this.adminService.getAllDonors();
}
