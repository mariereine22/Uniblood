import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../shared/material.module';
import { AdminService } from '../../core/services/admin.service';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-hospital-list',
  standalone: true,
  imports: [CommonModule, MaterialModule],
  template: `
    <div class="container animate-in">
      <header class="page-header">
        <h1>Gestion des <span class="text-gradient">Hôpitaux</span></h1>
        <button mat-raised-button color="primary">
          <mat-icon>add_location_alt</mat-icon> AJOUTER HÔPITAL
        </button>
      </header>

      <mat-card class="glass-card table-card">
        <mat-card-content>
          <table mat-table [dataSource]="(hospitals$ | async) || []" class="full-width-table">
            <ng-container matColumnDef="name">
              <th mat-header-cell *matHeaderCellDef>Nom de l'Hôpital</th>
              <td mat-cell *matCellDef="let h">{{ h.name }}</td>
            </ng-container>

            <ng-container matColumnDef="partner">
              <th mat-header-cell *matHeaderCellDef>Partenaire</th>
              <td mat-cell *matCellDef="let h">
                 <mat-chip [style.background-color]="h.partner ? '#e3f2fd' : '#fafafa'">
                    {{ h.partner ? 'OUI' : 'NON' }}
                 </mat-chip>
              </td>
            </ng-container>

            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef>Actions</th>
              <td mat-cell *matCellDef="let h">
                <button mat-icon-button color="primary"><mat-icon>edit</mat-icon></button>
                <button mat-icon-button color="warn"><mat-icon>delete</mat-icon></button>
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
  `]
})
export class HospitalListComponent {
  private adminService = inject(AdminService);
  displayedColumns = ['name', 'partner', 'actions'];
  hospitals$: Observable<any[]> = this.adminService.getEntities('hospitals');
}
